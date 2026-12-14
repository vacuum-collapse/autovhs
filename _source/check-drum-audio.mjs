import assert from 'node:assert/strict'
import {washer} from './dist/washer.js'
import {laundryDrive,washerClock,washerContacts,wetFold} from './dist/drum-audio.js'

// Sample the actual fascia and casting. Do not rely on the nominal centre
// of the room or assume that a side machine has a driven basket.
const x=1.56,y=12.48
const noop=()=>{}
function body(model,number){
  const kinds=new Map()
  let n=0
  function vert(p,normal,k){
    if(!kinds.has(k))kinds.set(k,[])
    kinds.get(k).push(p)
    return n++
  }
  washer({face:noop,box:noop,tube:noop,quad:noop,rounded:noop,decal:noop,light:()=>[1,1,1],vert},x,y,number,model)
  return kinds
}
const tau=2*Math.PI
const near=(a,b,tol=1e-8)=>assert(Math.abs(a-b)<tol,`${a} vs ${b}`)
const hardware=body(1,17),glass=hardware.get(104).at(-1),pilot=hardware.get(106).at(-1)
assert(hardware.has(863)&&!body(0,17).has(863))
assert.deepEqual(pilot,body(0,17).get(106).at(-1))
const side=body(1,16)
assert(side.has(861)&&!side.has(860)&&!side.has(106))
for(let k=855;k<=859;k++)assert(hardware.has(k)&&!side.has(k))
// Measure the three lifters from the central ridge of the vanes.
const ribs=hardware.get(860).slice(-72)
const angle=[0,1,2].map(i=>{
  const a=ribs[24*i+9],b=ribs[24*i+13]
  return Math.atan2(a[2]+b[2]-2*glass[2],a[0]+b[0]-2*x)/tau
})
const ease=(a,b,t)=>{
  const u=Math.min(1,Math.max(0,(t-a)/(b-a)))
  return u*u*(3-2*u)
}
let poses=0,contacts=0,reverse=0,peak=0
function collect(mark,key,step){
  const hits=[]
  for(let t=mark-7;t<mark+6;t+=step)
    washerContacts(t,t+step,mark,key,h=>hits.push(h))
  return hits
}
for(const [mark,key] of [[7.5,2592^13*13217],[70.916667,2592^15*13217],[43199.8,32773]]){
  for(let i=-504;i<432;i++){
    const t=i/72,a=Math.max(0,t),c=Math.min(.9,Math.max(0,a-1.5))
    const turn=Math.min(a,1.5)+c*(1-c/1.8)
    const theta=-5.277876*(mark+t-a+turn)+2.513274*ease(4.3,5.1,a)
    const w=washerClock(mark+t,t)
    near(-w.turns*tau,theta)
    near(w.pilot,1-ease(2.35,2.48,a)+ease(4.27,4.35,a)-ease(5.1,5.19,a))
    near(w.sag,ease(.55,2.38,a)-.51*ease(4.3,4.92,a)+.51*ease(5,5.73,a))
    near(5.277876*w.speed,5.277876*(1-c/.9)-2.513274*Math.max(0,6*(a-4.3)*(5.1-a)/.8**3))
    poses++
  }
  const whole=collect(mark,key,1600)
  assert(whole.length>2&&whole.length<20)
  for(const hz of [15,24,60,72,120]){
    const split=collect(mark,key,1/hz)
    assert.equal(split.length,whole.length)
    split.forEach((q,i)=>{
      assert.equal(q.key,whole[i].key)
      near(q.at,whole[i].at,.00001)
    })
  }
  for(const q of whole){
    const t=q.at-mark
    assert(t<2.4||t>4.3&&t<5.1)
    const d=angle[q.pocket]-washerClock(q.at,t).turns+.25
    assert(Math.abs(d-Math.round(d))<.049)
    const samples=new Float32Array(6608),again=samples.slice()
    wetFold(samples,q);wetFold(again,q)
    assert.deepEqual(samples,again)
    const k=Math.max(...samples.map(Math.abs))
    assert(k>.005&&k<.27)
    assert(Math.abs(samples.at(-1))<.0002)
    peak=Math.max(peak,k)
    if(q.sense<0)reverse++
    contacts++
  }
}
assert(reverse>0)
const off=washerClock(43199,2000)
near(off.pilot,0);near(off.speed,0);near(off.turns,0)

// Start in the middle of the stationary pause. No previous release or
// contact should be replayed. Keep the starter at its measured position.
function pass(start){
  const relays=[],traces=[],brakes=[],sustained=[],anchors=[]
  const source=()=>({start:noop,stop(){this.stopped=true}})
  const run=()=>{const p=source();sustained.push(p);return p}
  const gain=()=>({gain:{}}),mark=7.5
  const drive=laundryDrive({
    A:{
      createBuffer:(n,size,rate)=>{near(rate,16000);return {getChannelData:()=>new Float32Array(size)}},
      createBufferSource:()=>({start:t=>traces.push(t),stop:noop})
    },
    init:n=>n,gain,filter:()=>({frequency:{}}),pan:noop,transient:gain,
    noise:run,oscillator:run,
    position:q=>{if(!anchors.includes(q))anchors.push(q)},
    nudge:noop,smooth:noop,dry:{},routeFoley:(name,t)=>brakes.push([name,t]),
    effects:{uni:a=>a,rush:t=>relays.push(t),ring:noop},seed:2592
  })
  for(let i=0;i<=(6.75-start)*30;i++){
    const age=start+i/30
    drive({id:13,t:mark+age,encounter:age,drum:[x,y]},age+8,i===0)
  }
  drive({id:17,t:182,encounter:2000,drum:null},180,false)
  assert.equal(sustained.length,5)
  assert(sustained.every(q=>q.stopped))
  assert.equal(anchors.length,3)
  const [driveAt,cloth,lamp]=anchors
  near(driveAt.x,x);near(driveAt.z,glass[2])
  assert(Math.hypot(cloth.x-x,cloth.z-glass[2])<.323)
  assert(Math.abs(cloth.y-glass[1])<.015)
  const led=[lamp.x,lamp.y,lamp.z]
  led.forEach((v,i)=>near(v,pilot[i]))
  const expected=[2.39,4.31,5.134].filter(v=>v>=start)
  assert.equal(expected.length,relays.length)
  relays.forEach((t,i)=>near(t-8,expected[i]))
  const hits=collect(mark,2592^13*13217,99).filter(q=>q.at>=start+mark)
  assert.equal(traces.length,hits.length)
  traces.forEach((t,i)=>near(t-8,hits[i].at-mark,.00001))
  assert.deepEqual(brakes.map(q=>q[0]),start>2.21?['beltSlip','catch']:['beltSlip','beltSlip','catch'])
  return traces.length
}
console.log({poses,contacts,reverse,peak,normal:pass(-7),late:pass(3.3)})
