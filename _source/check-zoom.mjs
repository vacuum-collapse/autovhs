import assert from 'node:assert/strict'
import {itinerary} from './dist/itinerary.js'
import {opening} from './dist/opening.js'
import {walker} from './dist/walker.js'
import {lightPlan} from './dist/fittings.js'
import {sectionSpec} from './dist/cue.js'
import {readControls} from './dist/profile.js'
import {operatorLens} from './dist/zoom.js'

// Ask for a close-up at every doorway under the strongest possible
// provocation. Even a high-priority clue cannot reset the tape clock.
for(const seed of [0,5,21,2592,924037]){
  const calls=[]
  let t
  const lens=operatorLens(seed,k=>{if(k==='motor')calls.push(t)})
  for(t=0;t<120;t+=1/72){
    lens.select({zoom:.24})
    const request=(t%6<2)?1:0
    const z=lens.target(t,request,.07,0,'messages')
    assert(z>=1&&z<2.1)
  }
  assert.equal(calls.length,4)
  for(let i=1;i<calls.length;i++)assert(calls[i]-calls[i-1]>=33)
}

function take(start,seed,controls,seconds){
  const {first,choose}=opening(new URLSearchParams({seed,start}),{})
  const story=itinerary(seed,first,choose,controls)
  const rooms=[],events=[],motors=[],path=[],zooms=[]
  let frame,near=false,tight=0,peak=0
  const w=walker(seed,(key,data)=>{
    if(key==='motor')motors.push(frame?.t)
    if(key==='route'||key==='incident')events.push([data.kind,frame?.t])
  },first)
  for(let i=0;i<seconds*72;i++){
    const id=frame?.id??first
    while(rooms.length&&rooms[0].id<id-2)rooms.shift()
    while(!rooms.length||rooms.at(-1).id<id+2){
      const q=sectionSpec(rooms.at(-1),first,story,seed,controls)
      rooms.push(lightPlan(q).room)
    }
    const f=frame=w.advance(1/72,rooms)
    if(i%18===0)path.push([f.id,f.x,f.y,f.z,f.yaw,f.pitch,f.roll,f.action])
    if(controls.zoom===0)assert.equal(f.zoom,1)
    if(f.zoom>1.15){
      if(!near)zooms.push([f.action,f.t])
      near=true
      tight++
    }
    if(f.zoom<1.064)near=false
    if(f.action==='messages')peak=Math.max(peak,f.zoom)
  }
  return {path,events,motors,zooms,tight,peak}
}
let requests=0,actual=0
for(const [start,seed,seconds] of [['school',2592,125],['house',2592,99],['mall',2592,110]]){
  const takes=['zoom=1','','zoom=0'].map(s=>take(start,seed,readControls(new URLSearchParams(s)),seconds))
  const [all,usual,wide]=takes
  for(const sample of [usual,wide]){
    assert.deepEqual(sample.events,all.events)
    assert.deepEqual(sample.path,all.path)
  }
  assert.equal(wide.motors.length,0)
  assert.equal(wide.zooms.length,0)
  for(let i=1;i<usual.motors.length;i++)assert(usual.motors[i]-usual.motors[i-1]>=32.99)
  if(start==='house')assert(usual.peak>4,'the last call still deserves a look')
  requests+=all.zooms.length
  actual+=usual.zooms.length
  console.log(start,seed,takes.map(t=>[t.zooms.length,t.motors.length,t.tight]),usual.zooms)
}
assert(requests>=16&&actual>0&&actual<requests*.5)
console.log({requests,actual})
