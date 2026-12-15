// Exercise the laundry and school wings against a strict Web Audio clock.
import assert from 'node:assert/strict'
import {makeAudio} from './dist/sound.js'
import {roomDecay} from './dist/reverb.js'
import {walker} from './test-choreography.mjs'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {plan} from './dist/plan.js'
let clock,sources=[],params=[]
const ok=(...args)=>{for(const n of args)assert(Number.isFinite(n))}
class Param{
 constructor(){this.value=0}
 setValueAtTime(v,t){ok(v,t);this.value=v}
 setTargetAtTime(v,t,k){ok(v,t,k);params.push([v,t,k]);this.value=v}
 exponentialRampToValueAtTime(v,t){ok(v,t);assert(v>0);this.value=v}
 linearRampToValueAtTime(v,t){ok(v,t);this.value=v}
 cancelScheduledValues(t){ok(t)}
}
class Node {
 constructor(){for(let k of 'delayTime frequency Q pan gain threshold knee ratio attack release detune'.split(' '))this[k]=new Param()}
 connect(dest){assert(dest);return dest}
 setPeriodicWave(){}
 start(t){ok(t);assert(!this.started);this.started=true;this.t=t;sources.push(this)}
 stop(t){ok(t);assert(this.started);assert(t>this.t);assert(!this.stopped);this.stopped=true}
}
class Context{
 constructor(){clock=this;this.sampleRate=44100;this.currentTime=0;this.destination=new Node()}
 createBuffer(c,l){let d=Array.from({length:c},()=>new Float32Array(l));return {getChannelData:i=>d[i]}}
 resume(){}
 suspend(){}
}
for(let n of 'Gain Delay BiquadFilter StereoPanner Oscillator Convolver BufferSource DynamicsCompressor PeriodicWave'.split(' '))Context.prototype['create'+n]=()=>new Node()
global.window={AudioContext:Context}
for(const seed of [0,2592,333777]){
  const audio=makeAudio(seed)
  const {first,choose}=opening(new URLSearchParams({seed,start:'laundry'}),{})
  const section=itinerary(seed,first,choose,{layout:'original'}),rooms=[]
  for(let id=first-1;id<=first+5;id++){
    const prev=rooms.at(-1)
    rooms.push(plan({seed,id,entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0,choose:section(id)}))
  }
  // On the first take unmute a second into the spin. The walk to the
  // drum can be shorter when the two entry doors line up.
  let enabled=seed===0?Infinity:0
  const w=walker(seed,(key,data)=>{if(clock.currentTime>=enabled)audio.event(key,data)},first)
  const baseline=sources.filter(x=>!x.stopped).length
  let motors=0,ended=false
  // Returning through the finishing bays can involve several extra
  // cross-aisles on each visit. Keep the original cap on the old walk.
  const limit=rooms.some(r=>r.custom?.annex)?410:230
  for(let i=0;i<60*limit;i++){
    clock.currentTime=i/60
    const f=w.advance(1/60,rooms)
    if(enabled===Infinity&&f.drum&&f.encounter>=1)enabled=clock.currentTime
    if(clock.currentTime===enabled)audio.active(true)
    if(clock.currentTime>=enabled)audio.modulate(f,rooms)
    if(f.id===first+5){ended=true;break}
    if(clock.currentTime<enabled||f.kind!=='laundry'||f.y<.35)continue
    const live=sources.filter(x=>!x.stopped).length
    if(f.drum&&f.encounter>1.5&&f.encounter<1.6){
      assert.ok(live===baseline+5)
      motors|=f.id===first?1:2
    }
    if(f.encounter>7||!f.drum)assert.equal(live,baseline,'unexpected running source')
  }
  assert.ok(ended)
  assert.equal(motors,3)
  // Test the actual sends. The tiled room calibration now maps the
  // raw wall and long return through the measured two-kernel decay.
  const decay=roomDecay(.56,.204,.93)
  for(const [v,lag] of [[.57,.14],[decay.room,.69],[decay.hall,.98]]){
    assert(params.some(([p,t,k])=>Math.abs(p-v)<1e-6&&lag===k),[seed,v,lag])
  }
  audio.active(false)
  console.log({seed,enabled,nodes:sources.length,automation:params.length})
  params=[];sources=[]
}
for(const seed of [0,2592,59101]){
 const audio=makeAudio(seed)
 const {first,choose}=opening(new URLSearchParams({seed,start:'school'}),{})
 const next=itinerary(seed,first,choose,{layout:'original'}),rooms=[]
 for(let id=first-1;id<=first+4;id++){
   const prev=rooms.at(-1)
   rooms.push(plan({seed,id,choose:next(id),entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}))
 }
 const baseline=sources.filter(x=>!x.stopped).length
 const calls=[]
 const w=walker(seed,(key,data)=>{
   if(key==='route')calls.push(data.kind)
   audio.event(key,data)
 },first)
 audio.active(true)
 for(let i=0;i<60*143;i++){
   clock.currentTime=i/60
   const f=w.advance(1/60,rooms)
   audio.modulate(f,rooms)
 }
 assert.deepEqual(calls.filter(k=>k.startsWith('page')),['page','pageOpen','pageEnd','pageReply'])
 assert.equal(sources.filter(x=>!x.stopped).length,baseline)
 assert(params.some(([v,t,l])=>l===.065&&v>.03))
 assert(params.some(([v,t,l])=>l===.065&&v<.01))
 console.log({seed,baseline,sources:sources.length,params:params.length,calls})
 params=[];sources=[]
}

// The pair of clocks, two plumbing sounds, directory and overhead drawers
// also use the spatial playback graph. Exercise the cues at walking speed.
for(const [start,seed,required] of [['house',2592,['vcr','oven','drain','mirror','unplugged']],
 ['forks',845,['choosePath']],['offices',15,['ceiling']]]){
 const controls=start==='offices'?{density:1,decoherence:1,mixedness:1}:{layout:'original'}
 const audio=makeAudio(seed)
 const {first,choose}=opening(new URLSearchParams({seed,start}),{})
 const next=itinerary(seed,first,choose,controls),rooms=[],calls=[]
 for(let id=first-1;id<=first+5;id++){
   const prev=rooms.at(-1)
   rooms.push(plan({seed,id,choose:next(id),part:next.part(id),controls,
     entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}))
 }
 const baseline=sources.filter(x=>!x.stopped).length
 const w=walker(seed,(key,data)=>{
   if(key==='route'&&required.includes(data.kind)){
     assert(Number.isInteger(data.variant)&&data.variant>=0&&data.variant<128)
     calls.push(data.kind)
   }
   audio.event(key,data)
 },first)
 audio.active(true)
 for(let i=0;i<60*121;i++){
   clock.currentTime=i/60
   const frame=w.advance(1/60,rooms)
   audio.modulate(frame,rooms)
   if(frame.id>=first+(start==='house'?3:1))break
 }
 assert.equal(sources.filter(x=>!x.stopped).length,baseline)
 assert.deepEqual([...new Set(calls)],required)
 console.log({start,calls})
 audio.active(false)
 sources=[];params=[]
}
