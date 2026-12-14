import assert from 'node:assert/strict'
import {bench} from './art/audio/bench.mjs'
import {makeRunner,palmPrint,catchBreath,runningBreath} from './dist/run-audio.js'

// Every contact is rendered locally at the same sample rate as the
// operator's shoes. The trailing cuff must not end on a discontinuity.
const rate=16000
const materials=['wall','rail','wood','concrete']
const measure=data=>{
  let energy=0,peak=0
  for(const a of data){energy+=a*a;peak=Math.max(peak,Math.abs(a))}
  assert(peak<.31&&peak>.023&&energy>.014)
  assert(Math.abs(data[0])+Math.abs(data.at(-1))<.001)
  return [peak,energy]
}
let prints=0
for(let i=0;i<64;i++){
  const key=Math.imul(i+1,771313)
  const render=material=>{
    const a=new Float32Array(.48*rate)
    palmPrint(a,key,material,i/63)
    measure(a)
    return a
  }
  const palms=materials.map(render)
  assert.deepEqual(palms[i%4],render(materials[i%4]))
  for(let n=0;n<4;n++)for(let j=0;j<n;j++)
    assert.notDeepEqual(palms[n],palms[j])
  prints+=palms.length
}
for(const late of [false,true]){
  const record=()=>{
    const a=new Float32Array(late?5408:4528)
    let blocks=0
    for(const _ of catchBreath(a,77117,2592,late))blocks++
    assert(blocks>32)
    measure(a)
    return a
  }
  assert.deepEqual(record(),record())
}
function tape(seed,fps,start=0){
  const palms=[],grabs=[],breaths=[]
  let stopped=0
  const A={
    createBuffer(channels,length,hz){
      assert.equal(channels,1);assert.equal(hz,rate)
      const pcm=new Float32Array(length)
      return {getChannelData:()=>pcm}
    },
    createBufferSource(){return {
      start(t){this.at=t;breaths.push({t,pcm:this.buffer.getChannelData(0)})},
      stop(t){assert(t>this.at);stopped++}
    }}
  }
  const audio=makeRunner({seed,A,init:v=>v,pan:v=>v,transient:()=>({gain:{}}),
    rush:(...args)=>grabs.push(args),route:(s,t)=>palms.push({...s,t})})
  const shapes=[]
  let next=start
  for(let i=0;i<62*fps;i++){
    const age=start+i/fps
    const id=13+Math.floor(age/19),slot=Math.floor(age/4)
    const f={t:age+5,id,panicAge:age,panic:1,run:1,speed:3.74,
      pushTime:age-4*slot,pushX:3*slot,pushY:7,pushZ:1.13,pushSide:slot%2?1:-1,
      pushMaterial:materials[slot%4]}
    audio.prepare(f)
    audio.pressure(f,i/fps)
    if(age+.000001>=next){
      shapes.push(audio.effort(f,i/fps+.39,1))
      next++
    }
  }
  for(const q of palms){
    assert(q.x>=0&&q.y===7&&q.z===1.13)
    assert.equal(q.offset,0)
    assert.equal(q.id,13+Math.floor((q.t+start)/19))
    measure(q.clip.getChannelData(0))
  }
  assert.equal(palms.length,16)
  assert.equal(grabs.length,2*palms.length)
  assert.equal(stopped,breaths.length)
  assert.equal(breaths.length,start?1:2)
  assert(shapes.every(a=>a.draw>.46&&a.inLevel>.14&&a.level>.31&&a.mouth>.58))
  assert(new Set(shapes.map(a=>a.pitch)).size>40)
  const t=77
  audio.prepare({t,panicAge:-1})
  assert.equal(audio.effort({t,panicAge:-1},t+.46,1),undefined)
  return {breaths,shapes}
}
for(const seed of [0,2592,3571908897]){
  const normal=tape(seed,24)
  assert.deepEqual(normal,tape(seed,60))
  const late=tape(seed,24,16)
  assert.deepEqual(normal.breaths[1].pcm,late.breaths[0].pcm)
  assert.deepEqual(runningBreath(seed,20,1),runningBreath(seed,20,1))
}
console.log({prints,materials:materials.length,minutes:9})

// Include the ordinary player clock and its exact hand positions in an
// early run. A push starts a single tracked impact and two sleeve sounds.
// The seed line is allowed to change. Check the contacts as they arrive.
let hands=0
for(const [start,seed,material] of [['switchback',16,'wood'],['reception',6,'auto'],['switchback',4,'tile'],['door',2592,'auto']]){
  const {step,room,clock,steady}=bench(start,seed,'layout=original&panic=1&material='+material)
  for(let i=0;i<38*72;i++){
    const n=clock.started
    const f=step()
    if(f.id!==room.id)break
    if(f.t<5)assert.equal(f.panicAge,-1)
    if(f.pushTime===0){
      assert(materials.includes(f.pushMaterial))
      assert(Math.abs(f.pushSide)===1)
      assert(Math.hypot(f.x-f.pushX,f.y-f.pushY)<=.7261)
      assert(clock.started>=n+3)
      hands++
    }
  }
  assert.equal(clock.active,steady)
}
assert(hands>1)
console.log({hands})
