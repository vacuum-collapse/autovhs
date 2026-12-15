// Start the operator facing the other way. The building must carry on
// at the same speed even when none of the action is on tape.
import assert from 'node:assert/strict'
import {location} from './test-opening.mjs'
import {walker} from './dist/walker.js'
import {classicRooms} from './dist/plan.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {sectionSpec,cuePosition} from './dist/cue.js'
import {backgroundState,dividerMotion,oilerPosition} from './dist/background.js'
import {sheetPosition} from './dist/loose-sheet.js'

const controls={panic:0,zoom:1},dt=1/72
const samples=[
  ['school',12,'divider'],['school',39,'divider'],
  ['atrium',4,'lateShift'],['atrium',0,'lateShift'],
  ['pool',10,'washBack'],['pool',13,'washBack'],
  ['bowling',0,'laneOiler'],['bowling',4,'laneOiler'],
  ['columns',15,'printout'],['narrow',8,'printout'],
  ['gates',0,'distantStorm'],['gates',6,'distantStorm']
]
let outside=0,overlap=0,frames=0
const near=(a,b)=>Math.abs(a-b)<1e-7
function record(start,seed,kind,turned){
  const {first,room,rooms}=location(start,seed,controls)
  let event,count=0,initial
  const op=walker(seed,(key,d)=>{
    if(key!=='route'||!d.background)return
    assert.equal(d.kind,kind)
    count++
    event={...d}
  },first)
  if(turned)op.drag(2.94,-.4,true)
  const snapshots=[]
  for(let i=0;i<72*80;i++){
    const f=op.advance(dt,rooms)
    if(f.id!==first)break
    const scene=room.background
    assert.equal(scene.kind,kind)
    assert.notEqual(f.action,kind)
    if(!event)continue
    frames++
    const age=f.t-event.t
    if(!initial){
      initial=f
      assert.equal(age,0)
      assert(f.speed>.57)
      if(!turned){
        if(f.action||f.underway)overlap++
        const bearing=Math.atan2(event.x-f.x,event.y-f.y)
        if(Math.cos(bearing-f.yaw)<.75)outside++
      }
    }
    if(i%12===0&&age<event.span){
      const state=backgroundState(scene,f.t,0)
      assert.equal(state[3],age)
      assert(state.every(Number.isFinite))
      const rebased=backgroundState(scene,f.t,-63)
      const translated=['printout','washBack','lateShift','distantStorm'].includes(kind)
      assert(near(rebased[1],state[1]-(translated?63:0)))
      snapshots.push([f.t,f.progress,...state])
    }
    // Nothing should restart on a late glance, or disappear when the
    // foreground director releases an unrelated stop.
    if(turned&&age>=2.2&&age<2.2+dt)op.drag(-2.94,.4,false)
  }
  assert.equal(count,1)
  assert(snapshots.length>24)
  return [event,snapshots]
}
for(const sample of samples){
  assert.deepEqual(record(...sample,true),record(...sample,false))
  const [name,seed]=sample
  const {first,room,rooms}=location(name,seed,{...controls,sequence:'full'})
  walker(seed,()=>{},first,false,1,'full').advance(dt,rooms)
  assert.equal(room.background,undefined)
}
assert(outside>=4&&overlap>=2)

// Two adjacent offices both have space for a loose page. A seek into
// the second office must remember that the first page already blew past.
{
  // Replay the original gallery route to test a specific adjacent pair.
  const seed=25,controls={panic:0,zoom:1,layout:'original'}
  const {first,choose}=opening(new URLSearchParams({seed,start:'columns'}),{})
  const story=itinerary(seed,first,choose,controls),heard=[]
  const op=walker(seed,(key,d)=>{
    if(key==='route'&&d.kind==='printout')heard.push(d.id)
  },first)
  const seek=cuePosition(166,first,op,prev=>sectionSpec(prev,first,story,seed,controls))
  let result
  do{result=seek()}while(!result.done)
  const {frame,window}=result
  const pair=window.map(r=>r.room).filter(r=>r.id===first+2||r.id===first+3)
  assert.equal(frame.id,first+3)
  assert(frame.progress>pair[1].looseSheet.trigger)
  assert.deepEqual(pair.map(r=>r.kind),['reception','blind'])
  assert(pair.every(r=>r.looseSheet))
  assert.equal(pair[0].background?.kind,'printout')
  assert.equal(pair[1].background,undefined)
  assert.deepEqual(heard,[first+2])
}

// Check the first sound on a moving approach. The action ID alone can
// also be present before the sound, while lining up a conventional stop.
let moving=0
for(const [start,seed,kind] of [
  ['school',4,'gym'],['school',6,'emptyNet'],['school',1,'scoreFault'],
  ['bowling',1,'houseBall'],['bowling',1,'lastFrame'],['glasshouse',2,'ventilator'],
  ['atrium',4,'atrium'],['gates',0,'board'],['pool',10,'water']
]){
  const {first,rooms}=location(start,seed,controls)
  let calls=0,departure,stopped=false,held=false
  const op=walker(seed,(key,d)=>{if(key==='route'&&d.kind===kind)calls++},first)
  for(let i=0;i<72*90;i++){
    const f=op.advance(dt,rooms)
    if(f.id!==first)break
    if(!calls)continue
    assert.equal(calls,1)
    if(!departure){
      departure=f
      assert(f.speed>.72,kind+' started at rest')
    }
    if((f.action||f.underway)!==kind)break
    if(f.t-departure.t<.82)assert(f.speed>.34,kind+' stopped on contact')
    if(f.speed<.05)stopped=true
    if(f.t-departure.t>=1.35&&f.progress-departure.progress>1)held=true
  }
  assert(departure&&held,kind)
  if(!stopped)moving++
}
assert(moving>=4)

// Mechanical travel bounds. No divider can hit the walker and the lane
// cleaner cannot overshoot the foul line or run back over the approach.
let last=Infinity,split=0
for(let i=0;i<1200;i++){
  const t=i*.01,[a,b,sway]=dividerMotion(t),x=oilerPosition(1,t)
  assert(6.162-Math.max(a,b)>2.44&&Math.abs(sway)<.08)
  split=Math.max(split,Math.abs(a-b))
  assert(x>.524&&x<=last+1e-7&&near(-x,oilerPosition(-1,t)))
  last=x
}
assert(split>1.3&&near(last,.53))

let sheets=0,unused=0
for(const start of classicRooms)for(let seed=0;seed<18;seed++){
  const {room}=location(start,seed,controls),site=room.looseSheet
  if(!site){unused++;continue}
  sheets++
  for(let t=0;t<5;t+=.05){
    const [x,y]=sheetPosition(site,t)
    for(const wall of room.walls){
      if(wall.z>.51)continue
      const d=Math.hypot(Math.max(0,wall.x-x,x-wall.X),Math.max(0,wall.y-y,y-wall.Y))
      assert(d>.263,JSON.stringify({start,seed,t,x,y,wall}))
    }
  }
}
assert(sheets>12&&unused>sheets)
console.log({backgrounds:samples.length,frames,outside,overlap,moving,sheets,unused})
