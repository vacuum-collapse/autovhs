// Run with node check-cues.mjs [seconds] [start] [seed]. Compare full
// mesh generation to a fast seek and verify the continuation as well.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {opening} from './dist/opening.js'
import {walker} from './dist/walker.js'
import {itinerary} from './dist/itinerary.js'
import {readControls} from './dist/profile.js'
import {sectionSpec,cuePosition} from './dist/cue.js'

const seconds=Number(process.argv[2]||180)
const start=process.argv[3]||'municipal',number=process.argv[4]||2592
const input=new URLSearchParams(process.env.CONTROLS||'')
input.set('start',start);input.set('seed',String(number))
const {seed,first,choose}=opening(input,{})
const controls=readControls(input)
function player(){
  const route=itinerary(seed,first,choose,controls)
  const events=[]
  const camera=walker(seed,(type,d)=>events.push([type,d?.kind]),first,input.has('approach'))
  const task=prev=>sectionSpec(prev,first,route,seed,controls)
  return {camera,events,task}
}
const lite=player(),live=player(),A=[],startTime=performance.now()
const locate=cuePosition(seconds,first,lite.camera,lite.task)
let got=locate(),slices=1
while(!got.done){got=locate();slices++}
const seekTime=performance.now()-startTime
assert(got.window.length<=5)
let B=got.window.map(x=>x.room)
for(let i=0;i<got.window.length;i++){
  const {room,spec}=got.window[i]
  assert.equal(spec.id,room.id)
  assert.equal(room.phaseY,B[i].phaseY)
}
let current,sections=0
function prep(rooms,id,player){
  while(rooms.length&&rooms[0].id<id-2)rooms.shift()
  while(!rooms.length||rooms.at(-1).id<id+2){
    const prev=rooms.at(-1)
    const room=build(player.task(prev))
    sections++
    room.phaseY=prev?(prev.phaseY+prev.depth)%12000:0
    delete room.v;delete room.i;delete room.runs;delete room.banks
    rooms.push(room)
  }
  assert(rooms.length<=5)
}
prep(A,first,live)
do{
  current=live.camera.advance(1/72,A)
  if(current.id+2>A.at(-1).id)prep(A,current.id,live)
}while(current.t+.0001<seconds)
const streamTime=performance.now()-startTime-seekTime
const checkFrames=(a,b)=>{
  for(const key of ['t','id','x','y','z','yaw','pitch','roll','zoom','exposure','focus','encounter','dropOut','touch','blackout','dist','lostTime'])
    assert(Math.abs(a[key]-b[key])<.0000001,[a.t,key,a[key],b[key]])
  for(const key of ['power','action','kind','shade'])assert.deepEqual(a[key],b[key])
}
checkFrames(got.frame,current)
assert.deepEqual(lite.events,live.events)
assert.deepEqual(A.map(a=>[a.id,a.kind,a.phaseY]),B.map(b=>[b.id,b.kind,b.phaseY]))
for(let i=0;i<B.length;i++){
  for(const k of ['lights','emitters','path','stops','walls','props','chairCount'])assert.deepEqual(A[i][k],B[i][k],A[i].kind+' '+k)
}
const builds=sections
for(let step=0;step<72*45;step++){
  const next=live.camera.advance(1/72,A)
  const replay=lite.camera.advance(1/72,B)
  if(step%6===0)checkFrames(replay,next)
  if(next.id+2>A.at(-1).id){prep(A,next.id,live);prep(B,replay.id,lite)}
}
assert.deepEqual(lite.events,live.events)
console.log({seed,start,seconds:got.frame.t,kind:got.frame.kind,id:got.frame.id,slices,builds,retained:got.window.length,seekMs:Math.round(seekTime),streamMs:Math.round(streamTime),events:live.events.length})
