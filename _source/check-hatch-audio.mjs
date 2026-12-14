import assert from 'node:assert/strict'
import {bench} from './art/audio/bench.mjs'
import {plan} from './dist/plan.js'
import {transmission,reflections} from './dist/acoustic.js'
import {leaseAudio} from './dist/lease-audio.js'
import {mechanism,movingMechanism} from './dist/mechanics.js'

const directions=new Set()
let count=0,returns=0,rendered=0
for(let seed=0;seed<64;seed++){
  const room=plan({id:13,seed,compact:true,trace:true,choose:'reception',entry:0,controls:{
    layout:'linked',weirdness:1,wear:seed%2,complexity:(seed%5)/4}})
  const h=room.lease.shutter
  if(!h)continue
  count++
  if(h.revisit)returns++
  const [q]=leaseAudio.cues(room)
  assert.deepEqual(q,leaseAudio.cues(structuredClone(room))[0])
  const a=h.vertical?'x':'y',b=h.vertical?'y':'x'
  directions.add(a+h.side)
  const at=t=>movingMechanism(q,room.lease,t)
  const first=at(-1),last=at(h.span)
  assert.equal(first[a],last[a])
  assert(Math.abs(first[b]-last[b]-h.side*h.travel)<1e-8)
  assert(Math.abs(at(h.span*.5)[b]-h[b])<1e-8)
  const delay=Math.PI/112
  assert(Math.abs(at(h.span+delay)[b]-last[b]-h.side*.0067*Math.exp(-18*delay))<1e-8)
  // Trace the same ray through the open half and the two parked panes.
  // Limit both endpoints to the aperture so a second wall cannot affect it.
  const source={...last,id:room.id,[a]:last[a]+.46}
  const f={...last,id:room.id,[a]:last[a]-.46,yaw:0,hatchTime:-1}
  const p=transmission(source,f,[room])
  assert.equal(p.glass,0)
  const shut={...f,hatchTime:h.span}
  const l=transmission(source,shut,[room])
  assert(l.glass>.58&&l.gain<p.gain*.81&&l.hz<p.hz*.6)
  const double=transmission({...source,[b]:first[b]},{...f,[b]:first[b]},[room])
  assert(double.glass>l.glass)
  const tap=h.vertical?0:2
  assert(reflections(f,room)[tap].delay>reflections(shut,room)[tap].delay)
  if(rendered++<5){
    const pcm=mechanism(q)(),tick=mechanism(q)
    let pieces
    do pieces=tick(0);while(!pieces)
    assert.deepEqual(pieces,pcm)
    const peak=(lo,hi)=>pcm.slice(24000*lo,24000*hi).reduce((a,v)=>Math.max(a,Math.abs(v)),0)
    const hit=peak(h.span,h.span+.039)
    assert(hit>.075&&hit<.161&&peak(.01,h.span*.91)>.004)
    assert(peak(h.span+.191,q.span)<hit*.1)
  }
}
console.log({windows:count,returns,directions:[...directions]})
assert(directions.size===4&&count>20&&returns>4)
// Rejoin a slide already in progress, pause one for a frame, and
// re-enable after it is finished. No stale rattle on the return visit.
for(const [seed,mode] of [[35,'normal'],[2443,'resume'],[146,'late'],[2592,'past']]){
  const {step,clock,steady,clips,room}=bench('reception',seed,'layout=linked')
  const h=room.lease.shutter
  assert(h)
  let f
  for(let i=0;i<72*128;i++){
    const t=f?.hatchTime??-1
    const skip=mode==='late'&&t<.22||mode==='past'&&t<h.span+.43||mode==='resume'&&t>=.21&&t<.68
    f=step(!skip)
    if(f.id!==room.id||f.hatchTime>h.span+1.12)break
  }
  assert.equal(clips.length,mode==='resume'?2:mode==='past'?0:1)
  for(const {frame,delay,offset} of clips)
    assert(Math.abs(frame.hatchTime+delay-offset)<1e-7)
  if(mode==='resume')assert(clips[1].offset>.68&&clips[0].buffer===clips[1].buffer)
  if(mode==='late')assert(clips[0].offset>.22)
  assert.equal(clock.active,steady)
  console.log({seed,mode,offsets:clips.map(q=>q.offset)})
}
