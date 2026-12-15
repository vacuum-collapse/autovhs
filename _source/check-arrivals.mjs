// An apartment landing only reaches the outside jambs. Sweep through the
// receiving wall just behind the turn, including the high transom.
import assert from 'node:assert/strict'
import {plan,classicRooms} from './dist/plan.js'
import {build} from './dist/build.js'
import {sectionSpec} from './dist/cue.js'
import {itinerary} from './dist/itinerary.js'
import {rays} from './mesh-rays.mjs'
let through=0,closed=0,plans=0
function inspect(r,half,h,mesh){
  const {entry:x,width,kind,seed,walls}=r
  function probe(a,z,open){
    const barrier=mesh?mesh([a,.32,z],[a,-.015,z]):
      walls.some(w=>w.y<=.06&&w.Y>.12&&w.x<=a&&w.X>=a&&w.z<=z&&w.Z>=z)
    assert.equal(!barrier,open,JSON.stringify({kind,seed,a,z,x,open}))
    if(open)through++
    else closed++
  }
  for(const z of [.064,1.55,2.071,2.688]){
    for(let a=-width+.143;a<width;a+=.296)
      if(Math.abs(a-x)>half+.02)probe(a,z,false)
    for(const d of [-.56,0,.56])probe(x+d,z,z<h)
  }
  probe(x,h+.017,false)
  probe(x,h-.061,true)
  plans++
}
// Exact shared take, which looks left along the rear wall at 129.8 s.
const controls={panic:0},next=itinerary(11,13,'salon',controls)
let spec,prev
for(let i=12;i<=17;i++){
  spec=sectionSpec(prev,13,next,11,controls)
  prev=plan(spec)
}
assert.equal(spec.last,'salon')
assert.equal(prev.kind,'gallery')
assert.ok(Math.abs(prev.entry-3.52733)<.001)
for(const [last,half,h] of [['salon',1.2,2.25],['enfilade',.9935,2.185]]){
  const room=build({...spec,last,compact:false,trace:false})
  inspect(room,half,h,rays(room))
  for(const choose of [...classicRooms,'house','bathroom','stairs','arcade','shutter','assembly','undercroft','cubicles']){
    for(const [seed,entry] of [[11,3.52733],[135,-4.861],[94,0],[255,5.2]])
      inspect(plan({id:17,seed,choose,entry,last}),half,h)
  }
}
console.log({plans,through,closed})
