import {readFilm} from './dist/stock.js'
// Fast forward an entire tape on the normal transport. This is a
// scheduling and source-lifetime check. For PCM use art/audio/study.mjs.
import assert from 'node:assert/strict'
import {makeAudio} from './dist/sound.js'
import {walker} from './dist/walker.js'
import {transport} from './dist/transport.js'
import {sectionSpec} from './dist/cue.js'
import {lightPlan} from './dist/fittings.js'
import {opening} from './dist/opening.js'
import {readControls} from './dist/profile.js'
import {itinerary} from './dist/itinerary.js'

const [,,span='900',start='municipal',number='2592']=process.argv
const seconds=Number(span)
assert(Number.isFinite(seconds)&&seconds>0)
const q=new URLSearchParams(process.env.CONTROLS||'')
q.set('seed',number);q.set('start',start)
const {seed,first,choose,name}=opening(q,{})
assert.equal(start,name)
const controls=readControls(q),next=itinerary(seed,first,choose,controls)
globalThis.location={search:'?'+q}
let clock,commands=0,live=0,started=0,stopped=0,clips=0,notes=0
let retiring=[],maxPending=0,maxLive=0
const check=v=>{if(!Number.isFinite(v))throw Error('Nonfinite parameter')}
class Param{
  constructor(){this.value=0}
  setValueAtTime(v,t){check(v);check(t);this.value=v;commands++}
  setTargetAtTime(v,t,k){if(!(k>0))throw Error('Time constant');this.setValueAtTime(v,t)}
  exponentialRampToValueAtTime(v,t){if(!(v>0))throw Error('Ramp');this.setValueAtTime(v,t)}
  linearRampToValueAtTime(v,t){this.setValueAtTime(v,t)}
  cancelScheduledValues(t){check(t)}
}
class Node{
  connect(target){if(!target)throw Error('Missing destination');return target}
  setPeriodicWave(){notes++}
  start(t,offset=0){
    check(t);check(offset)
    if(this.began!==undefined)throw Error('Source started twice')
    if(this.buffer&&this.buffer.sampleRate===24000){
      if(offset<0||offset>=this.buffer.duration)throw Error('Bad clip offset')
      clips++
    }
    this.began=t
    live++;started++
  }
  stop(t){
    check(t)
    if(!(t>this.began)||this.done)throw Error('Invalid stop')
    this.done=true
    retiring.push(t)
    live--;stopped++
  }
}
class Context{
  constructor(){clock=this;this.currentTime=0;this.sampleRate=48000;this.destination=new Node()}
  createBuffer(count,length,sampleRate){
    const c=Array.from({length:count},()=>new Float32Array(length))
    return {getChannelData:i=>c[i],length,sampleRate,duration:length/sampleRate}
  }
  resume(){}
  suspend(){}
}
for(const [kind,names] of Object.entries({
  Gain:['gain'],Delay:['delayTime'],BiquadFilter:['frequency','Q','gain'],StereoPanner:['pan'],
  Oscillator:['frequency','detune'],Convolver:[],BufferSource:['playbackRate'],PeriodicWave:[],
  DynamicsCompressor:['threshold','knee','ratio','attack','release']
}))Context.prototype['create'+kind]=()=>{
  const node=new Node()
  for(const field of names)node[field]=new Param()
  return node
}
globalThis.window={AudioContext:Context}
const audio=makeAudio(seed),film=readFilm(q)
audio.transfer(q.has('clean')?'direct':film.transfer,film.tapeAudio)
const baseline=live
let enabled=true,frame,unmutes=0,routeCount=0,nextMark=1800
const route=new Set(),rooms=[],visits=new Map(),heap=[]
const walk=walker(seed,(key,d)=>{
  if(key==='route'){route.add(d.kind);routeCount++}
  if(enabled)audio.event(key,d)
},first,q.has('approach'))
const advance=transport(walk)
function fill(id){
  while(rooms.length&&rooms[0].id<id-2)rooms.shift()
  while(!rooms.length||rooms.at(-1).id<id+2){
    const spec=sectionSpec(rooms.at(-1),first,next,seed,controls)
    const {room}=lightPlan(spec)
    rooms.push(room)
  }
  if(rooms.length>5)throw Error('Room window exceeded')
}
function measure(){
  globalThis.gc?.()
  const mb=process.memoryUsage().heapUsed/1048576
  heap.push(mb)
  console.log('seconds',Math.round(frame.t),'room',frame.id,'starts',started,'clips',clips,
    'peak pending',maxPending,'heap MiB',mb.toFixed(1))
}
fill(first)
audio.active(true)
for(let i=1;!frame||frame.t<seconds;i++){
  // Alternate a normal 24 Hz display with a few dropped frames. Mute
  // during a moving section at irregular intervals. Pausing advances
  // neither clock. Muting advances only the operator's clock.
  const dt=i%797===0?.104:1/24
  if(i%3017===0){enabled=false;audio.active(false)}
  if(!enabled&&i%3017===149){enabled=true;unmutes++;audio.active(true)}
  if(enabled&&i%7237===0){audio.active(false);audio.active(true)}
  if(enabled)clock.currentTime+=dt
  const old=frame?.id
  frame=advance(dt,rooms,frame).latest
  if(old!==frame.id){
    fill(frame.id)
    visits.set(frame.kind,(visits.get(frame.kind)||0)+1)
  }
  check(frame.t);check(frame.x);check(frame.y);check(frame.z)
  if(enabled){
    audio.modulate(frame,rooms)
    const apron=frame.kind==='concourse'&&frame.y>14&&frame.y<37?6:0
    const expected=baseline+apron+(frame.kind==='sorting'?4:0)+(frame.drum&&frame.encounter<5.94?5:0)
    if(live!==expected)throw Error('Live sources '+live+' expected '+expected+' at '+frame.kind+' '+frame.t)
    let n=0
    for(let j=0;j<retiring.length;j++)if(retiring[j]>clock.currentTime)retiring[n++]=retiring[j]
    retiring.length=n
    maxPending=Math.max(maxPending,n)
    maxLive=Math.max(maxLive,live)
    if(n>512)throw Error('Growing release queue')
  }
  if(frame.t>=nextMark){measure();nextMark+=1800}
}
audio.active(false)
if(!heap.length||seconds%1800)measure()
assert.equal(live,started-stopped)
assert(frame.id>=first+Math.max(0,Math.floor(seconds/145)-1),'No progress')
if(q.get('score')==='0')console.log('Story voices remaining',notes)
console.log({seed,start,seconds,rooms:frame.id-first+1,kinds:visits.size,routeCount,events:route.size,
  unmutes,baseline,maxLive,maxPending,started,stopped,commands,clips,heapRangeMiB:[Math.min(...heap),Math.max(...heap)]})
