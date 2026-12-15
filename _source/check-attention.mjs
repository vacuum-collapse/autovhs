// Exercise the real director and route clock across room changes. Inspections
// include sounds and silent head turns as well as requests to use the lens.
import assert from 'node:assert/strict'
import {entrances,opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {sectionSpec} from './dist/cue.js'
import {walker} from './dist/walker.js'
import {lightPlan} from './dist/fittings.js'
import {inspectionClock} from './dist/attention.js'
const seconds=+process.argv[2]||180,hz=+process.argv[3]||24
const close=(times,label)=>{
  for(let i=2;i<times.length;i++)assert(times[i]-times[i-2]>60,label+' '+JSON.stringify(times))
}
for(let seed=0;seed<64;seed++){
  const clock=inspectionClock(seed),marks=[]
  for(let i=0;i<60*20*8;i++){
    const t=i/8
    if(clock.take(t,'light'))marks.push(t)
    assert.equal(clock.glance(t,'room'+Math.floor(t)),false)
    if(i===4799)clock.rest(t,38)
  }
  close(marks,'clock')
  assert(marks.length>=22&&marks.length<=34)
}
let inspections=0,pulls=0,ambient=0,transits=0,actionless=0,ticks=0,visits=0
function journey(start,seed,controls,shuffle){
  const {first,choose}=opening(new URLSearchParams({seed,start}),{})
  const story=itinerary(seed,first,choose,controls),rooms=[]
  const times=[],motors=[],closeups=[],calls=[],turns=[]
  let t=0,id=first,tight=false
  const w=walker(seed,(key,d)=>{
    if(key==='motor')motors.push(t)
    if(key==='route'&&d.background)ambient++
  },first,shuffle)
  for(let i=0;i<seconds*hz;i++){
    while(rooms.length&&rooms[0].id<id-2)rooms.shift()
    while(!rooms.length||rooms.at(-1).id<id+2){
      const spec=sectionSpec(rooms.at(-1),first,story,seed,controls)
      rooms.push(lightPlan(spec).room)
    }
    const f=w.advance(1/hz,rooms)
    t=f.t
    if(f.id!==id){visits++;id=f.id}
    if(f.inspection){
      times.push(t)
      calls.push(f.inspection)
    }
    if(f.aside?.unseen)transits++
    if(!f.action)actionless++
    ticks++
    if(f.zoom>1.17&&!tight){tight=true;closeups.push(t)}
    if(f.zoom<1.091)tight=false
    assert(Number.isFinite(f.zoom+f.x+f.y+f.z+f.pitch+f.yaw+f.speed))
    if(i%hz===0)turns.push([f.id,f.x,f.y,f.yaw,f.pitch,f.speed])
  }
  const label=start+'/'+seed+' '+JSON.stringify({times,calls})
  close(times,label+' inspections')
  close(motors,label+' motor')
  close(closeups,label+' closeups')
  if(!controls.zoom)assert(!motors.length&&!closeups.length)
  inspections+=times.length
  pulls+=closeups.length
  return {times,calls,turns}
}
const limit=+process.argv[4]||entrances.length
for(let i=0;i<limit;i++){
  const start=entrances[i%entrances.length],seed=931*i+162
  const controls={panic:0,zoom:i%2?1:.24}
  const a=journey(start,seed,controls,i%3===0)
  if(i%6===0){
    // Changing the rocker cannot alter an inspection, a footfall, or
    // the next set of rooms. This also retests reconstruction on seek.
    const b=journey(start,seed,{...controls,zoom:0},i%3===0)
    assert.deepEqual(a,b)
  }
}
const minutes=ticks/hz/60
console.log({minutes,visits,inspections,pulls,ambient,transits,
  perMinute:inspections/minutes,walking:actionless/ticks})
assert(inspections/minutes>.54&&inspections/minutes<1.95)
assert(actionless>ticks*.64)
if(limit>=entrances.length)assert(transits&&ambient&&visits>=limit&&pulls>3)
