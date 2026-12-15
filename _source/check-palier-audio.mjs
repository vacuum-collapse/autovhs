import assert from 'node:assert/strict'
import {bench} from './art/audio/bench.mjs'
import {mechanicalCues,movingMechanism,mechanism} from './dist/mechanics.js'
import {carMotion,gateMotion} from './dist/palier.js'
import {palierStep} from './dist/palier-audio.js'
import {chamberMix,reflections,transmission} from './dist/acoustic.js'
import {footSurface,roomField} from './dist/field.js'

const params='layout=original&panic=0&drift=1&zoom=1'
const near=(x,y)=>assert(Math.abs(x-y)<1e-5,`${x} vs ${y}`)
const db=(wave,at,span)=>{
  const region=wave.subarray(Math.floor(at*24000),Math.floor((at+span)*24000))
  return 10*Math.log10(region.reduce((a,x)=>a+x*x,0)/region.length)
}
const shapes=new Set(),types=new Set()
let flights=0,steps=0,visits=0,posed=0,returns=0,joins=0,stationary=0
for(const seed of [2587,2599,2590,2591,4194304,0,3571908897,2592]){
  const b=bench('salon',seed,params),r=b.room,c=r.custom,h=c.landings,q=mechanicalCues(r)
  assert.equal(q.filter(s=>s.kind==='hinge').length,12)
  const office={id:r.id,kind:r.kind,x:c.c,y:c.hinge-4.48,z:1.55,yaw:0,encounter:-1}
  assert.equal(footSurface(r,office),'oak')
  if(!h){
    assert(q.every(s=>s.visit==null))
    continue
  }
  flights+=h.stair.length
  shapes.add([h.before,h.twins].join())
  assert.equal(q.filter(s=>s.kind==='guideWheel').length,h.lifts.filter(p=>p.moving).length)
  if(h.lifts[1]&&!h.lifts[1].moving)stationary++
  const f={...office,x:h.cue.x,y:h.cue.y,z:h.base+1.436,encounter:h.cue.start+.48}
  const foyer={...f,x:h.port,y:(h.second+h.end)*.5,z:1.47}
  const cab=h.lifts[0]
  assert.equal(footSurface(r,f),'stone')
  assert.equal(footSurface(r,foyer),'stone')
  const a=chamberMix(f,r),inside=chamberMix(office,r)
  assert(a.tail>inside.tail+.078&&a.space>inside.space)
  assert(chamberMix(foyer,r).tail<a.tail-.077)
  const ceiling=reflections(f,r).at(-1)
  near(ceiling.delay*343,2*(h.height-f.z)+.12)
  assert(Object.values(roomField(f,b.rooms)).every(Number.isFinite))
  const closed={...f,x:cab.x,y:cab.y-.83},open={...closed,encounter:h.cue.start+5.416}
  const gate=reflections(closed,r)[2],mirror=reflections(open,r)[2]
  near(gate.delay*343,2*(.83-.067)+.12)
  near(mirror.delay*343,2*(.83+1.445)+.12)
  assert(mirror.delay>gate.delay+.008)
  returns++
  const contacts=(s,i,offset=0)=>{
    let n=0
    const contact=(...args)=>{assert(args.slice(0,6).every(Number.isFinite));n++}
    palierStep(h,{x:s.x+offset,progress:s.marks[i]},0,.81,.09,{ring:contact,rush:contact})
    return n
  }
  for(const s of h.stair)for(let i=0;i<s.marks.length;i++){
    assert.equal(contacts(s,i),3)
    assert.equal(contacts(s,i,1.3),0)
    steps++
  }
  for(const [j,z] of q.entries()){
    if(j){
      const last=q[j-1]
      assert(z.visit>last.visit||z.visit===last.visit&&z.at>=last.at)
    }
    assert.equal(z.visit,z.lift?(h.before?0:1):(h.before?1:0))
    assert.equal(z.mark,z.lift?h.cue.start:0)
    if(!z.lift)continue
    types.add(z.kind)
    const p=movingMechanism(z,c,z.at)??z
    near(p.x,z.x);near(p.y,z.y);near(p.z,z.z)
    const source=t=>movingMechanism(z,c,z.mark+t)
    if(z.kind==='guideWheel')for(const t of [.281,1.072,2.77,3.98,4.27,4.319]){
      near(source(t).z,h.base+.314+carMotion(t,!!z.car))
      const path=transmission({...z,...source(t)},{...f,encounter:z.mark+t},b.rooms)
      assert(path.gain>0&&path.hz>320&&Math.abs(path.pan)<.8)
    }
    if(z.kind==='trellis')for(const t of [3.1,3.689,4.642,4.794,4.99]){
      near(source(t).x-z.x,gateMotion(t))
      near(source(t).y,z.y)
    }
    if(seed!==2599)continue
    const wave=mechanism(z)(Infinity),tick=mechanism(z)
    let sliced,count=0
    while(!(sliced=tick(0)))assert(++count<4096)
    assert.deepEqual(wave,sliced)
    assert(wave.every(x=>Number.isFinite(x)&&Math.abs(x)<.161))
    assert(db(wave,0,z.span)>-58)
    if(z.kind==='cageDial')for(const seat of [.861,1.462,2.073]){
      const t=seat-z.at+z.mark
      assert(db(wave,t,.025)>db(wave,t+.074,.023)+10)
    }
    if(z.kind==='guideWheel'){
      const t=(z.car?4.292:2.742)-z.at+z.mark
      assert(db(wave,t,.047)>db(wave,t-.14,.052)+6)
    }
  }
  if(seed!==2599&&seed!==2590)continue
  let frame,prior
  do{
    frame=b.step(true,1/24)
    if(frame.id!==r.id)break
    const mix=chamberMix(frame,r)
    if(prior)assert(Math.abs(mix.tail-prior.tail)<.029)
    prior=mix
    assert(reflections(frame,r).every(a=>a.delay>0&&a.delay<.14&&Number.isFinite(a.pan+a.level)))
    posed++
  }while(frame.t<132)
  assert.notEqual(frame.id,r.id)
  const cues=q.filter(z=>z.span)
  assert.equal(b.clips.length,cues.length)
  for(const [i,{frame,delay,offset}] of b.clips.entries()){
    near(frame.encounter+delay-offset,cues[i].at)
    visits++
  }
}
assert.equal(shapes.size,4)
assert.equal(types.size,4)
assert(stationary>0)
for(const seed of [2599,2590]){
  const b=bench('salon',seed,params),r=b.room
  let f,hit=false
  const mark=r.custom.landings.cue.start
  for(let i=0;i<1800;i++){
    f=b.step(false,1/24)
    if(f.action==='palier'&&f.encounter>=mark+3.33){hit=true;break}
  }
  assert(hit)
  for(let i=0;i<171;i++)f=b.step(true,1/72)
  const times=b.clips.map(p=>p.frame.encounter+p.delay-p.offset)
  assert(times.length&&times.every(t=>t>=mark+.98&&t<mark+3.04))
  assert(times.some(t=>Math.abs(t-mark-3.026)<1e-5))
  assert(b.clips.every(c=>c.offset>.24))
  joins++
}
console.log({profiles:shapes.size,types:types.size,stationary,flights,steps,returns,posed,visits,joins})
