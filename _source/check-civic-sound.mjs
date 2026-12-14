// Test the service ages against the same metre and second measurements
// used by civic-service.js. Include the optional crossing to the old desk.
import assert from 'node:assert/strict'
import {opening} from './dist/opening.js'
import {plan} from './dist/plan.js'
import {itinerary} from './dist/itinerary.js'
import {transmission,chamberMix,reflections} from './dist/acoustic.js'
import {footSurface} from './dist/field.js'
import {mechanicalCues,mechanism,movingMechanism} from './dist/mechanics.js'
import {slatTime} from './dist/civic-audio.js'
import {routeFoley} from './dist/incidents.js'

function town(seed,controls={}){
  const {first,choose}=opening(new URLSearchParams({seed,start:'municipal'}),{})
  const story=itinerary(seed,first,choose,controls)
  const room=(id,r)=>plan({seed,id,entry:r?.exit??0,last:r?.kind,controls,
    choose:story(id),part:story.part(id),chairCount:r?.chairCount??0})
  return room(first,room(first-1))
}
const close=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} vs ${b}`)
const rate=24000
function rms(pcm,at,span){
  const first=Math.round(at*rate),end=Math.round((at+span)*rate)
  let power=0
  for(let i=first;i<end;i++)power+=pcm[i]**2
  return Math.sqrt(power/(end-first))
}
const rooms=new Set(),modes=new Set(),counterparts=new Set(),floors=new Set()
let bays=0,services=0,silent=0
const starts=[2592,3,4,11,13,31,127,130]
for(const [i,seed] of [...starts,...Array.from({length:48},(_,i)=>i)].entries()){
  const extreme=i>=starts.length
  const p={material:['tile','wood','paint','yellow'][seed%4],complexity:seed%2,
    density:seed%3===1?0:1,wear:(seed%5)/4,cleanliness:seed%2,weirdness:seed%4===1?0:1}
  const r=town(seed,extreme?p:{}),c=r.custom
  const f={id:r.id,kind:r.kind,x:c.centerX,y:c.centerY,z:1.55,yaw:0,encounter:-1}
  const roof=q=>q.z+.5*(reflections(q,r)[4].delay*343-.12)
  const queue=mechanicalCues(r)
  assert.equal(r.kind,'municipal')
  rooms.add(c.lineage)
  floors.add(footSurface(r,f))
  assert.deepEqual(queue,mechanicalCues(structuredClone(r)))
  assert.deepEqual(queue.slice(0,4).map(q=>q.kind),['contactSwitch','feed','ticketBlade','queueTone'])
  close(roof(f),c.top)
  for(const b of c.bays){
    const sn=Math.sin(b.angle),cs=Math.cos(b.angle)
    const v=(b.start+(b.portal?b.end:b.counter))/2
    const width=b.inner+(b.outer-b.inner)*(v-b.start)/(b.end-b.start)
    const on=u=>({...f,x:f.x+sn*v+cs*u,y:f.y+cs*v-sn*u})
    const tall=roof(on(0)),low=roof(on(width*.46))
    if(c.gallery){
      close(tall,c.gallery);close(low,c.gallery)
      assert(chamberMix(on(0),r).tail<chamberMix(f,r).tail)
    }else if(c.family){
      assert(tall>low&&low>3.32)
    }else close(tall,c.height)
    bays++
  }
  if(c.trace?.visit){
    assert(c.stops.some(s=>s.type==='counterpart'))
    const records=[]
    const note=(t,f,g,v)=>records.push([t,f,g,v])
    routeFoley('counterpart',0,{},{
      ring:note,rush:(t,f,g,Q,v)=>note(t,f,g,v),uni:(a,b)=>(a+b)*.5
    },c.trace.kind)
    assert(records.length>=4)
    for(const [t,f,g,v] of records)assert(t>1&&t<2&&v>0&&v<.1&&f>0&&g>0)
    counterparts.add(c.trace.kind)
  }
  if(!c.service){
    silent++
    assert.equal(queue.length,4)
    if(c.trace?.visit)assert.equal(c.trace.kind,'ledger')
    if(seed===130)assert(c.trace?.visit)
    continue
  }
  services++
  const a=c.service,q=queue[4]
  const at=t=>movingMechanism(q,c,t+96)
  assert.equal(queue.length,5)
  for(const k of ['x','y','z'])close(at(0)[k],a.source[k])
  const desk=c.stops.find(s=>s.type==='call')
  const sight=transmission(q,{...f,x:desk.x,y:desk.y},[r])
  assert.equal(sight.glass>0,a.kind==='shutter')
  if(a.kind==='shutter'){
    close(q.at,96.53)
    close(at(2.64).z,a.source.z)
    for(let i=0;i<23;i++){
      const u=(slatTime(i)-.53)/2.11
      assert(u>0&&u<1)
      close(2.34-.052*i+1.196*u*u*(3-2*u),2.344)
    }
  }else{
    const tube=a.kind==='tube',land=tube?1.61:1.337
    const first=tube?.186:.146,next=tube?.094:.069
    close(q.at,tube?96.43:96.9)
    close(at(tube?.94:1.04).z,a.source.z)
    close(at(land).z,a.z)
    close(at(land+first*.5).z,a.z+.25*(tube?.142:.104))
    close(at(land+first).z,a.z)
    close(at(land+first+next*.5).z,a.z+.25*(tube?.031:.023))
    close(at(land+first+next).z,a.z)
    close(at(3.52).z,a.reverse?a.source.z:a.z)
  }
  const mode=a.kind+(a.reverse?'-return':'')
  if(modes.has(mode))continue
  modes.add(mode)
  const pcm=mechanism(q)(),render=mechanism(q)
  let partial
  do{partial=render(.077)}while(!partial)
  assert.deepEqual(partial,pcm)
  assert.notDeepEqual(mechanism({...q,variant:q.variant^0x545e8})(),pcm)
  assert(pcm.every(x=>Number.isFinite(x)&&Math.abs(x)<.160001))
  const level=rms(pcm,0,q.span)
  assert(level>.004&&level<.024,level)
  const offset=q.at-96
  if(a.kind==='tube'){
    assert(rms(pcm,1.61-offset,.044)>rms(pcm,1.935-offset,.062)*10)
    if(a.reverse)assert(rms(pcm,3.519-offset,.031)>.004)
  }else if(a.kind==='shutter'){
    for(let i=0;i<23;i++)assert(rms(pcm,slatTime(i)-offset,.014)>.001)
    assert(rms(pcm,2.72-offset,.023)>.003)
  }else{
    for(const t of [1.337,1.483,1.552])assert(rms(pcm,t-offset,.023)>.002)
  }
}
assert.deepEqual([...rooms].sort(),['baths','rates','records','registry'])
assert.deepEqual([...modes].sort(),['key','shutter','tube','tube-return'])
assert.deepEqual([...counterparts].sort(),['ledger','stacks','turnstile','wicket'])
assert.equal(floors.size,5)
console.log({bays,services,silent,operations:modes.size,detours:counterparts.size})
