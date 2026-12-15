import assert from 'node:assert/strict'
import {bench} from './art/audio/bench.mjs'
import {mechanicalCues,mechanism} from './dist/mechanics.js'
import {transmission,reflections} from './dist/acoustic.js'

const params='sequence=full&panic=0&drift=1&zoom=1'
const rate=24000
const near=(x,y)=>assert(Math.abs(x-y)<1e-8,`${x} vs ${y}`)
const db=(wave,t,d)=>{
  const left=Math.round(t*rate)
  const segment=wave.subarray(left,left+Math.round(d*rate))
  return 10*Math.log10(segment.reduce((v,s)=>v+s*s,0)/segment.length+1e-16)
}
const modes=new Set()
let medals=0,poses=0,panels=0,folds=0,nets=0,joins=0,walks=0
for(const seed of [0,7,17,23,28,2592,8,2,6]){
  const b=bench('school',seed,params),r=b.room,c=r.custom
  const p=c.crossing?.away,q=mechanicalCues(r)
  for(const d of c.crossing?.screens||[]){
    const id=r.id
    if(d.kind==='net'){
      // An open mesh leaves the direct path largely intact.
      const y=(d.y+d.Y)*.5
      const f={id,kind:'school',x:d.x-1.6,y,z:1.55,yaw:Math.PI*.5}
      const path=transmission({id,x:d.x+1.6,y,z:f.z},f,b.rooms)
      assert(path.loss<.02)
      nets++
    }
    if(d.kind==='divide')for(const [a,end,stack] of d.leaves){
      const y=(a+end)*.5
      const f={id,kind:'school',x:d.x-1.6,y,z:1.55,yaw:Math.PI*.5}
      const s={id,x:d.x+1.6,y,z:f.z}
      const through=transmission(s,f,b.rooms)
      const above=transmission({...s,z:d.h+.27},{...f,z:d.h+.27},b.rooms)
      near(through.loss,stack?.407:.201)
      near(above.loss,0)
      assert(through.hz<above.hz&&through.hz>above.hz*.41)
      const bare={...r,custom:{...c,crossing:null}}
      const warm=reflections(f,r)[0],hard=reflections(f,bare)[0]
      near(warm.delay,hard.delay)
      near(warm.level/hard.level,stack?.319:.53)
      if(stack)folds++
      else panels++
    }
  }
  const impact=q.find(s=>s.kind==='medal')
  if(!p){
    assert(!impact)
    if(seed===2592)assert.deepEqual(q.map(s=>s.kind),['courtRoll'])
    continue
  }
  assert.notEqual(seed,2592)
  medals++
  const origin=c.stops.find(s=>s.type==='awayCup')
  for(const a of ['x','y','z'])near(impact[a],p[a])
  near(origin.atX,p.x);near(origin.atY,p.y);near(origin.z,p.z)
  near(impact.at,384+1.13064527)
  const data=mechanism(impact)(),slices=mechanism(impact)
  let sliced
  do{sliced=slices(0)}while(!sliced)
  assert.deepEqual(data,sliced)
  assert(Math.max(...data)<.161&&Math.min(...data)>-.161)
  const first=db(data,0,.048),second=db(data,.71905122,.048)
  assert(first>-38&&first<-31)
  assert(first>second+4.5&&first<second+14)
  assert(db(data,.397,.09)<-90)
  assert(db(data,.098,.021)<first-14)
  modes.add(data[18])
  if(seed!==0&&seed!==7)continue
  let heard=false,completed=false
  const late=seed===7
  let live=!late
  for(let i=0;i<130*72;i++){
    const f=b.step(live)
    if(f.action==='awayCup'&&f.encounter>=384){
      if(f.encounter>385.47)live=true
      if(f.encounter>385.1&&f.encounter<385.9){
        const path=transmission(impact,f,b.rooms)
        assert(path.gain>.56&&path.hz>3850)
        poses++
      }
      heard=true
    }
    if(heard&&f.action!=='awayCup'){completed=true;break}
  }
  assert(heard&&completed)
  const event=b.routes.filter(r=>r.kind==='awayCup')
  assert.equal(event.length,1)
  near(event[0].x,p.x);near(event[0].y,p.y);near(event[0].z,p.z)
  const played=b.clips.filter(v=>v.frame.action==='awayCup')
  assert.equal(played.length,1)
  const take=played[0]
  assert.deepEqual(take.buffer.getChannelData(0),data)
  near(take.offset,take.frame.encounter+take.delay-impact.at)
  if(late){
    assert(take.offset>.32&&take.offset<.68)
    joins++
  }else assert(take.offset<.012)
  walks++
}
console.log({medals,poses,walks,joins,panels,folds,nets})
assert(medals>=4&&modes.size===medals)
assert.equal(walks,2)
assert.equal(joins,1)
assert(panels>0&&folds>0&&nets>0)
