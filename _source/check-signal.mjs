// Sample both camera mounts and the wired door on the real seeded walks.
import assert from 'node:assert/strict'
import {location} from './test-opening.mjs'
import {walker} from './dist/walker.js'
import {monitorPower,monitorShot} from './dist/exposure.js'

// Only the lobby's closed-circuit feed trips its four banks.
const lobby=location('lobby',2592)
lobby.room.offset=0
const corridor=monitorShot({id:0,x:0,y:12,t:13},lobby.rooms).feed
assert.deepEqual(new Set(corridor.emitters.map(l=>l.circuit).filter(n=>n!=null)),new Set([0,1,2,3]))
for(const [i,t] of [12.9,13.07,13.47,13.87,14.31].entries()){
  assert.deepEqual(monitorPower(t),[0,1,2,3].map(n=>Number(n<4-i)))
}

for(const seed of [6,21,2592]){
  const {first,room,rooms}=location('security',seed)
  const mount=structuredClone(room.custom.cctv)
  const mark=room.custom.stops.find(q=>q.type==='surveillance')
  const op=walker(seed,()=>{},first)
  const yaw=c=>Math.atan2(c.lookX-c.x,c.lookY-c.y)
  let max=0,previous=mount,locked=false,dark=false
  for(let i=0;i<27*72;i++){
    const f=op.advance(1/72,rooms)
    const shot=monitorShot(f,rooms)
    if(!shot){
      if(seed===2592)assert(f.encounter>=2.82)
      else assert(f.t-room.signalTime>=4.06)
      dark=true
      break
    }
    const {camera,feed}=shot
    assert.equal(feed,room)
    if(room.signalTime==null){
      assert.deepEqual(camera,mount)
      continue
    }
    const age=f.t-room.signalTime
    assert.equal(camera.x,mount.x)
    assert.equal(camera.y,mount.y)
    assert.equal(camera.z,mount.z)
    assert(Math.abs(yaw(camera)-yaw(previous))*72<.94,'abrupt CCTV pan')
    assert(Math.abs((camera.zoom??1)-(previous.zoom??1))*72<.81,'abrupt CCTV zoom')
    max=Math.max(max,(yaw(camera)-yaw(mount))*room.custom.mirror)
    previous=camera
    if(age>3.37&&age<3.51){
      assert(Math.hypot(camera.lookX-mark.x,camera.lookY-mark.y,camera.lookZ-mark.z)<.001)
      assert(Math.hypot(f.x-mark.x,f.y-mark.y)<.2)
      assert(camera.zoom>1.45)
      locked=true
    }
  }
  assert.equal(locked,seed!==2592)
  assert(dark,'CCTV still rendering after the last line faded')
  if(locked)assert(max>.5)
  assert.deepEqual(room.custom.cctv,mount,'pan changed the installed camera')
}

// Neither the regular picture nor a bad splice needs a live second
// room once the entire projection is covered, including after a seek.
for(const seed of [6,2592]){
  const {first,room,rooms}=location('projection',seed)
  const op=walker(seed,()=>{},first)
  let live=false,dark=false
  for(let i=0;i<34*72;i++){
    const f=op.advance(1/72,rooms)
    const age=seed===6?(room.signalTime==null?-1:f.t-room.signalTime):f.screenTime
    const shot=monitorShot(f,rooms)
    if(age>=(seed===6?3.81:1.32)){
      assert.equal(shot,undefined)
      dark=true
      break
    }
    assert.equal(shot.feed.id,first+1)
    if(age>1)live=true
  }
  assert(live&&dark)
}

// A cut can leave the light alone after the operator ducks. A sound on
// the second peek is paired with an interruption from the other side.
for(const [seed,checks] of [[7,1],[2592,2],[4,3],[6,3]]){
  const {first,room,rooms}=location('hide',seed),peeks=[]
  const op=walker(seed,()=>{},first)
  let last=0
  for(let i=0;i<24*72;i++){
    const f=op.advance(1/72,rooms)
    const [x,y,amount,side]=f.shade
    assert(amount>=0&&amount<=1)
    assert(Math.abs(amount-last)*72<1.53,'light jumped')
    if(amount>.5&&last<=.5){
      assert.equal(x,room.sight.x)
      assert(Math.abs(y-room.sight.y)<.24)
      assert.equal(Math.abs(side),1)
      peeks.push(side)
    }
    last=amount
  }
  assert.equal(peeks.length,checks)
  if(checks===3)assert.equal(peeks[0],-peeks[2])
  assert.equal(last,0)
}
console.log('Monitor circuits, mirrored pan, empty mark and optional door movements passed.')
