import {measures} from './metrics.mjs'
import {readFilm} from '../../dist/stock.js'
// Render a short take with the player's actual synthesis and spatial model.
// Optional test dependency only. See AUDIO.md for a temporary installation.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const {OfflineAudioContext}=await import(process.env.AUDIO_ENGINE||'node-web-audio-api')
import {opening} from '../../dist/opening.js'
import {itinerary} from '../../dist/itinerary.js'
import {readControls} from '../../dist/profile.js'
import {walker} from '../../dist/walker.js'
import {transport} from '../../dist/transport.js'
import {cuePosition,sectionSpec} from '../../dist/cue.js'
import {lightPlan} from '../../dist/fittings.js'
import {makeAudio} from '../../dist/sound.js'

const [,,start='municipal',number='2592',span='16',file='/tmp/ntw-note.wav']=process.argv
const seconds=Number(span)
assert(Number.isFinite(seconds)&&seconds>0&&seconds<=120)
const rate=44100,frames=Math.ceil(rate*seconds)
const target=new OfflineAudioContext(2,frames,rate)
let now=0
// Intercept the wall clock and real-time transport commands. Audio
// buffers, connections, filters, gain, delays and panners are live nodes.
const engine=new Proxy(target,{
  get(context,key){
    if(key==='currentTime')return now
    if(key==='resume'||key==='suspend')return ()=>{}
    const v=context[key]
    return typeof v==='function'?v.bind(context):v
  }
})
globalThis.window={AudioContext:class{constructor(){return engine}}}
const q=new URLSearchParams(process.env.CONTROLS||'')
q.set('start',start);q.set('seed',number)
globalThis.location={search:'?'+q}
const {seed,first,choose,name}=opening(q,{})
assert.equal(start,name,'unknown opening')
const controls=readControls(q),next=itinerary(seed,first,choose,controls)
const audio=makeAudio(seed),film=readFilm(q)
audio.transfer(q.has('clean')?'direct':film.transfer,film.tapeAudio)
const bookmark=Math.max(0,Math.min(600,Number(q.get('at'))||0))
const events=[],rooms=[],steps=[]
const still=process.env.STILL==='1'
if(still)assert(bookmark>0,'Choose a quiet bookmark for a stationary take')
let seeking=bookmark>0,latest
const walk=walker(seed,(type,d)=>{
  if(seeking)return
  if(type==='step'&&Math.abs(d.speed)>.9)steps.push(now)
  if(type==='route'||type==='incident')events.push([+now.toFixed(2),d.kind])
  audio.event(type,d)
},first,q.has('approach'),undefined,controls.sequence)
// Reuse the player's light survey and fast bookmark path. Only the
// optional office demonstration needs the placements made in build().
const request=prev=>sectionSpec(prev,first,next,seed,controls)
const advance=transport(walk)
function prepare(id){
  while(!rooms.length||rooms.at(-1).id<id+2){
    const prev=rooms.at(-1),q=lightPlan(request(prev)).room
    q.phaseY=prev?(prev.phaseY+prev.depth)%12000:0
    rooms.push(q)
  }
  while(rooms.length&&rooms[0].id<id-2)rooms.shift()
}
if(seeking){
  const locate=cuePosition(bookmark,first,walk,request)
  let result
  do{result=locate()}while(!result.done)
  for(const entry of result.window)rooms.push(entry.room)
  latest=result.frame
  seeking=false
}else prepare(first)
if(process.env.OFFICE==='1'){
  const {build}=await import('../../dist/build.js')
  const id=latest?.id??first
  const room=rooms.find(q=>q.id===id)
  const survey=build(request(rooms.find(q=>q.id===id-1)))
  assert.equal(survey.id,id)
  room.mesh={recording:survey.lots?.recording}
  console.log('Selected screen',room.mesh.recording??'none')
}
audio.active(true)
// Schedule a second at a time. The backend can retire completed
// notes, contacts and automation as the walker advances. Register all
// barriers first, a few audio quanta before the next video frame.
const ticks=Math.ceil(seconds*60),pauses=[]
for(let i=60;i<ticks;i+=60)pauses.push(target.suspend(i/60-.009))
let render
for(let firstFrame=0;firstFrame<ticks;firstFrame+=60){
  const k=firstFrame/60
  for(let i=firstFrame;i<Math.min(firstFrame+60,ticks);i++){
    now=i/60
    latest=still?{...latest,t:bookmark+now,turn:0,tilt:0,speed:0,run:0}:
      advance(1/60,rooms,latest).latest
    if(latest.id>rooms.at(-1).id-2)prepare(latest.id)
    audio.modulate(latest,rooms)
  }
  if(k===0)render=target.startRendering()
  else await target.resume()
  if(pauses[k])await pauses[k]
}
console.log('Scheduled',start,seed,seconds,{bookmark,events})
const out=await render
const L=out.getChannelData(0),R=out.getChannelData(1)
const wav=Buffer.alloc(44+frames*4)
wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8)
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22)
wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*4,28);wav.writeUInt16LE(4,32)
wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(frames*4,40)
let peak=0,power=0,side=0
for(let i=0;i<frames;i++){
  const l=L[i],r=R[i]
  peak=Math.max(peak,Math.abs(l),Math.abs(r))
  assert(peak<1,'clipping or invalid sample')
  power+=l*l+r*r
  side+=(l-r)*(l-r)
  wav.writeInt16LE(Math.round(l*32767),44+4*i)
  wav.writeInt16LE(Math.round(r*32767),46+4*i)
}
const db=x=>(10*Math.log10(x)).toFixed(2)
assert(peak>.005,'unexpected silence')
console.log(file,db(peak*peak)+' dBFS peak',db(power/(2*frames))+' dBFS RMS',db(.5*side/power)+' dB side/total')
writeFileSync(file,wav)

if(process.env.MEASURE==='1')console.log(measures(L,R,rate,steps))
