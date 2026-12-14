import assert from 'node:assert/strict'
import {opening} from './dist/opening.js'
import {sectionSpec} from './dist/cue.js'
import {itinerary} from './dist/itinerary.js'
import {lightPlan} from './dist/fittings.js'
import {transport,resolutionGovernor} from './dist/transport.js'
import {walker} from './dist/walker.js'
import {random} from './dist/plan.js'

function run(name,hz,seed){
  const {first,choose}=opening(new URLSearchParams({seed,start:name}),{})
  const route=itinerary(seed,first,choose),rooms=[],events=[],samples=[]
  const camera=walker(seed,(type,d)=>events.push([type,d?.kind,d?.sign,d?.side]),first)
  const advance=transport(camera),coin=random(818)
  let frame,picture
  function fill(){
    const id=frame?.id??first
    while(rooms.length&&rooms[0].id<id-2)rooms.shift()
    while(!rooms.length||rooms.at(-1).id<id+2)
      rooms.push(lightPlan(sectionSpec(rooms.at(-1),first,route,seed,{})).room)
  }
  fill()
  for(let second=1;second<=90;second++){
    let left=1
    while(left>1e-8){
      const dt=Math.min(left,hz?1/hz:.003+coin()**2*.106)
      const sample=advance(dt,rooms,frame)
      frame=sample.latest
      if(picture){
        const p=sample.picture
        assert(p.t>=picture.t-1e-7&&p.t<=frame.t+1e-7,'nonmonotonic display')
        assert(frame.t-p.t<.014&&p.id===frame.id,'invalid display phase')
        assert(Number.isFinite(p.x+p.y+p.z+p.roll+p.yaw+p.zoom+p.exposure+p.focus))
        if(p.id===picture.id){
          const step=Math.hypot(p.x-picture.x,p.y-picture.y,p.z-picture.z)
          assert(step<(dt+.018)*14,'bad interpolated step')
        }
      }
      picture=sample.picture
      fill();left-=dt
    }
    assert(Math.abs(frame.t-second)<1e-7)
    samples.push(frame)
  }
  return {events,samples}
}
for(const scene of ['school','municipal','jump','laundry']){
  const reference=run(scene,72,2592)
  for(const speed of [0,24,30,60,144,240]){
    const play=run(scene,speed,2592)
    assert.deepEqual(play.events,reference.events,scene+' '+speed+' Hz events')
    assert.deepEqual(play.samples,reference.samples,scene+' '+speed+' Hz pose')
  }
  console.log(scene,reference.events.length,'events and 90 poses match at six refresh schedules')
}
const governor=resolutionGovernor()
let s=1
for(let n=0;n<600;n++)s=governor(n%60===59?.115:1/60)
assert.equal(s,1,'infrequent compiler stalls')
for(let n=0;n<360;n++)s=governor(1/22)
assert.equal(s,.56)
for(let n=0;n<1200;n++)s=governor(1/30)
assert.equal(s,.56,'hold a stable intermediate speed')
for(let n=0;n<4200;n++)s=governor(1/60)
assert.equal(s,1,'recover resolution')
console.log('Overload, stable frame rate and recovery passed')
