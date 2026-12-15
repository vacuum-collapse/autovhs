import assert from 'node:assert/strict'
import {bench} from './art/audio/bench.mjs'
import {mechanicalCues,movingMechanism,mechanism} from './dist/mechanics.js'
import {poolMix,poolPrint} from './dist/pool-audio.js'
import {poolCeiling} from './dist/pool-plan.js'
import {footSurface,roomField} from './dist/field.js'
import {transmission,reflections} from './dist/acoustic.js'

const params='sequence=full&panic=0&drift=1&zoom=1'
const near=(x,y)=>assert(Math.abs(x-y)<1e-5,`${x} vs ${y}`)
const db=(wave,at,span)=>{
  const region=wave.subarray(Math.floor(at*24000),Math.floor((at+span)*24000))
  return 10*Math.log10(region.reduce((a,x)=>a+x*x,0)/region.length)
}
const shapes=new Set(),clips=new Map(),types=new Set()
let panes=0,steps=0,visits=0,posed=0,doors=0,joins=0
for(const seed of [31,18,16,0,3571908897,6,8,17,20,22,23,26,28,33,34]){
  const b=bench('pool',seed,params),r=b.room,c=r.custom
  assert(c.learner,seed)
  const g=c.tunnel,q=mechanicalCues(r)
  assert.equal(q[0].visit,0)
  assert.equal(q.filter(s=>s.kind==='cubicleLeaf').length,c.doorBank?.moving?c.doorBank.count:0)
  assert.equal(q.filter(s=>s.kind==='tapStream').length,c.tap?.live?1:0)
  shapes.add(c.roof.kind)
  const f={id:r.id,kind:r.kind,x:g.x,y:c.key.y,z:g.gz+1.236,yaw:-g.dir*Math.PI/2,encounter:-1}
  const top={...f,x:g.high,z:1.75,yaw:g.dir*Math.PI/2},below=poolMix(f,r)
  near(below.roof,g.zTop)
  assert(below.tail<poolMix(top,r).tail*.48)
  assert.equal(footSurface(r,f),'quarry')
  const s=q.find(d=>d.kind==='water')
  const through=transmission(s,f,b.rooms),over=transmission(s,top,b.rooms)
  assert(through.glass>.37&&through.loss<.19&&through.hz<over.hz*.65)
  const blind=transmission(s,{...f,y:Math.abs(g.A-f.y)>Math.abs(g.B-f.y)?g.A+.12:g.B-.12},b.rooms)
  assert(blind.loss>through.loss+.42&&blind.gain<through.gain*.7)
  const slab=transmission({...s,x:g.x,z:2.66,waterPath:false},f,b.rooms)
  assert(slab.loss>=1.18&&slab.gain<through.gain)
  for(const w of c.glass){
    const p={...f,y:w.y,z:(w.z+w.Z)*.5}
    const returns=reflections(p,r)
    const mirror=returns[g.dir===1?1:0]
    near(mirror.delay,(2*(g.gw*.5-.012)+.12)/343)
    const field=roomField(p,b.rooms)
    assert(Object.values(field).every(Number.isFinite))
    panes++
  }
  for(const end of [-1,1])for(let i=0;i<g.steps;i++){
    const p={...f,y:(end===1?g.a:g.b)+end*g.run*(i+.33)}
    let contacts=0
    const contact=(...args)=>{assert(args.slice(0,6).every(Number.isFinite));contacts++}
    poolPrint(0,p,c,.81,.09,{ring:contact,rush:contact})
    assert.equal(contacts,i===0||i===g.steps-1?3:1)
    steps++
  }
  for(const [j,z] of q.entries()){
    if(j)assert(z.visit>=q[j-1].visit)
    types.add(z.kind)
    const p=movingMechanism(z,c,z.at)??z
    near(p.x,z.x);near(p.y,z.y);near(p.z,z.z)
    if(z.kind==='cubicleLeaf'){
      const at=t=>movingMechanism(z,c,z.mark+.334*z.blade+t)
      const u=at(.953)
      assert((p.x-u.x)*c.doorBank.nx>.45)
      near(Math.hypot(u.x-p.x,u.y-p.axis),.686)
      doors++
    }
    if(z.kind==='keyReturn'||z.kind==='bathKey'){
      const at=t=>movingMechanism(z,c,z.mark+t)
      if(z.pane){
        near(Math.abs(at(2.62).x-g.edge),.061)
        assert(Math.abs(at(2.76).x-g.edge)>.088)
        near(Math.abs(at(2.62+Math.PI/8.8).x-g.edge),.061)
        assert(Math.abs(at(4).z-g.gz-1.31)<.012)
        assert(at(6).z>at(4).z)
      }else assert(at(1.82).z>-.05)
      near(at(11).z,-.034)
    }
    if(z.kind==='tapStem'){near(z.x,c.tap.x+.564*c.tap.nx);near(z.y,c.tap.y);near(z.z,.836)}
    if(z.kind==='tapStream'){
      const flight=Math.sqrt((.652-.042)*.203874)
      near(movingMechanism(z,c,z.mark+.47+flight*.5).z,.652-(.652-.042)*.25)
      near(movingMechanism(z,c,z.mark+.47+flight).z,.042)
    }
    if(seed!==31)continue
    const wave=mechanism(z)(Infinity)
    const tick=mechanism(z)
    let sliced,count=0
    while(!(sliced=tick(0)))assert(++count<4096)
    assert.deepEqual(wave,sliced)
    assert(wave.every(x=>Number.isFinite(x)&&Math.abs(x)<.161))
    assert(db(wave,0,z.span)>-59)
    if(z.kind==='cubicleLeaf')assert(db(wave,.64,.04)>db(wave,.696,.04)+5)
    clips.set(z.at,wave)
  }
  if(seed!==31&&seed!==18)continue
  let frame
  do{
    frame=b.step(true,1/24)
    if(frame.id!==r.id)break
    const mix=poolMix(frame,r)
    near(mix.roof,poolCeiling(r,frame.x,frame.y))
    assert(mix.roof>frame.z&&mix.tail>.026&&mix.space>0)
    assert(reflections(frame,r).every(a=>a.delay>0&&a.delay<.14&&Number.isFinite(a.pan+a.level)))
    posed++
  }while(frame.t<231)
  assert.notEqual(frame.id,r.id)
  assert.equal(b.clips.length,q.length)
  for(const [i,{frame,delay,offset,buffer}] of b.clips.entries()){
    const s=q[i]
    near((s.waterClock?frame.waterTime:frame.encounter)+delay-offset,s.at)
    if(seed===31)assert.deepEqual(buffer.getChannelData(0),clips.get(s.at))
    visits++
  }
}
assert.equal(shapes.size,3)
assert.equal(types.size,6)
// A visit by bookmark joins the already running water, leaves missed
// contacts behind and cannot arm any future stop on a lower clock.
for(const kind of ['poolTap','water','poolReturn','poolLock']){
  const b=bench('pool',31,params),r=b.room
  let f,hit=false
  for(let i=0;i<4600;i++){
    f=b.step(false,1/24)
    if(f.action===kind&&f.encounter>=0&&f.encounter%400>.47&&f.encounter%400<.6){hit=true;break}
  }
  assert(hit,kind)
  for(let i=0;i<74;i++)f=b.step(true,1/24)
  const mark={poolTap:800,water:0,poolReturn:1200,poolLock:400}[kind]
  const starts=b.clips.map(p=>p.frame.encounter+p.delay-p.offset)
  assert(starts.length>0&&starts.every(t=>t>=mark&&t<mark+4))
  assert(b.clips[0].offset>.013)
  joins++
}
console.log({profiles:shapes.size,types:types.size,panes,steps,doors,posed,visits,joins})
