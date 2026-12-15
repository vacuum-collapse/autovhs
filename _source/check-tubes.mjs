import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {build} from './dist/build.js'
import {placeDebris} from './dist/debris.js'
import {screenBulletin} from './dist/bulletin.js'
import {walker} from './dist/walker.js'
import {itinerary} from './dist/itinerary.js'
import {opening} from './dist/opening.js'
import {readControls} from './dist/profile.js'
import {sectionSpec} from './dist/cue.js'
import {collectLots} from './dist/lot-view.js'
import {monitorShot,officeAttention} from './dist/exposure.js'
import {localPanels} from './dist/zone-light.js'
const {abs,min,max,hypot}=Math
const call=()=>{}
function run(start,seed,controls,mesh=false){
  const {first,choose}=opening(new URLSearchParams({seed,start}),{})
  const story=itinerary(seed,first,choose,controls)
  const rooms=[]
  while(!rooms.length||rooms.at(-1).id<first+1){
    const req=sectionSpec(rooms.at(-1),first,story,seed,controls)
    const room=mesh&&req.id===first?build(req):plan(req)
    room.offset=0
    rooms.push(room)
  }
  const room=rooms[1]
  assert.equal(room.kind,start)
  const stations=[]
  placeDebris(room,call,q=>stations.push(q))
  const recording=screenBulletin(room,stations)
  const active=stations.flatMap(q=>q.seats).filter(a=>a.programme?.[1]>0)
  assert.equal(active.length,+!!recording)
  room.mesh={recording}
  if(mesh){
    const q=room.lots
    assert.deepEqual(q.recording,recording)
    assert.equal(q.stride,44)
    assert(q.tubes)
    const target=new Float32Array(q.stride*q.count)
    const result=collectLots(q.groups,target,[0,0,1.66],0,[],1,-1,0)
    assert.equal(result.floats,target.length)
    let marked=0,lit=0
    for(let i=0;i<target.length;i+=q.stride){
      if(target[i+41]>0)marked++
      if(target[i+31]>=4)lit++
      for(const j of [31,35]){
        const v=target[i+j]
        if(v)assert(v>=4&&v<20)
      }
    }
    assert.equal(marked,1)
    assert(target.every(Number.isFinite)&&lit>q.count*.1)
    console.log({start,seed,recording,lit,instances:q.count,models:q.groups.length})
  }
  return {room,rooms,recording,first}
}
// A dead diffuser cannot light the other side of a partition.
const source={x:1.6,y:1,z:2.66,energy:.71,w:.49,h:.225,circuit:2}
const field={emitters:[source],walls:[]}
const lamp=()=>localPanels(field,0,1,.6,1)
assert.equal(lamp().length,1)
field.walls.push({x:.701,y:-5,z:0,X:.916,Y:5,Z:2.76})
assert.equal(lamp().length,0)
field.walls[0].z=2.415
assert.equal(lamp().length,1)
source.energy=0
assert.equal(lamp().length,0)
const controls=readControls(new URLSearchParams('layout=linked&density=1&weirdness=1&clutter=.94&zoom=1'))
const marks=[['columns',6,'lesson'],['offices',1,'terminal']]
let most=0,largest=0,fields=0,hot=0,shows=0,pan=0,studies=0,worst
for(const [start,seed,kind] of marks){
  const {recording}=run(start,seed,controls,true)
  assert.equal(recording.kind,kind)
  assert.equal(run(start,seed,{...controls,weirdness:0}).recording,undefined)
}
for(const start of ['columns','offices','islands','gallery','reception']){
  for(let seed=0;seed<+(process.argv[2]||9);seed++){
    const {room,rooms,recording,first}=run(start,seed,controls)
    if(!recording)continue
    for(const setting of [.24,1]){
      const walk=walker(seed,call,first)
      room.profile.zoom=setting
      let previous,seen=false
      for(let i=0;i<72*241;i++){
        const f=walk.advance(1/72,rooms)
        if(f.id!==first||f.progress>recording.at+5)break
        if(f.progress<recording.at-3)continue
        // A monitor can never pull the view away from the simulated
        // travel direction, even with the zoom control at maximum.
        assert.equal(officeAttention(f,rooms),f)
        const feed=monitorShot(f,rooms)
        const study={...f,study:true}
        const camera=officeAttention(study,rooms)
        if(camera.zoom>f.zoom+.1)studies++
        for(const k of ['zoom','turn','tilt','focalRate','yaw','pitch'])assert(Number.isFinite(camera[k]))
        if(setting===.24)assert.equal(camera.zoom,f.zoom)
        if(f.panic>.5)assert.equal(camera.zoom,f.zoom)
        const manual=officeAttention({...study,yaw:f.yaw+.164},rooms)
        assert(abs(manual.yaw-camera.yaw-.164)<1e-8)
        pan++
        if(feed?.lesson){
          assert.equal(feed.feed,room)
          assert.equal(feed.feed,feed.receiver)
          assert.equal(recording.kind,'lesson')
          const q=feed.camera
          assert(hypot(q.lookX-q.x,q.lookY-q.y)>.088)
          seen=true;shows++
        }
        if(previous){
          const d=abs(Math.atan2(Math.sin(camera.yaw-previous.yaw),Math.cos(camera.yaw-previous.yaw)))
          if(d>most){most=d;worst={start,seed,setting,t:f.t,running:f.run}}
          largest=max(largest,abs(Math.log(camera.zoom/previous.zoom)))
        }
        fields++
        previous=camera
      }
      if(recording.kind==='lesson')assert(seen)
      hot++
    }
  }
}
console.log({fields,hot,shows,pan,most,largest,worst,studies})
assert(studies>0)
assert(most<.24&&largest<.165)
assert(shows>0&&pan>500)
