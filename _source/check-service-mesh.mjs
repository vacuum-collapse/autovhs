// Run node check-service-mesh.mjs for the assembled routes and machinery.
// Use opaque floor, rail and prop triangles, including small meshes the
// survey and baked light field never treat as full obstructions.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {ground} from './dist/levels.js'
import {at} from './dist/plan.js'
import {flightLine} from './dist/flight-path.js'
import {rayGrid} from './dist/ray-field.js'
import {rays} from './mesh-rays.mjs'

const examples=[
  ['shutter',1,1,-5.7,2],['shutter',1,12,5.9,1],
  ['arcade',9,0,-8.5,5],['arcade',9,4,1.28,5],
  ['stairs',10,2,-.82,1],['stairs',10,9,-.82,1,0],
  ['undercroft',11,0,-8.5,4],['undercroft',11,5,5.9,3,0],
  ['ramp',13,0,-8.5,1],['ramp',13,4,1.28,2],
  ['sorting',13,0,-8.5,6],['sorting',13,1,-5.7,7],
  ['sorting',13,2,-.82,7],['sorting',13,3,0,8]
]
// Conservative excursions in world axes for each articulated part. Include
// rebound, the full sweep of the long hand and travel of the receipt.
const travel=[null,[0,0,1.003],[0,0,1.306],[0,.152,.152],[0,.152,.152],
  [.634,0,.634],[0,1.47,0],[.909,0,.909],[0,0,.29]]
const events=[null,'boltDrop','chainSet','motorCut','motorCut','chainSet','wheelSkip','wheelSkip','paperFeed']
let poses=0,refs=0,vertices=0
function movement(room,mode,tag){
  const {v,i,runs,custom:{background}}=room
  assert.equal(background?.kind,events[mode],tag)
  const {receivers}=rayGrid(room)
  const points=[]
  for(let k=0;k<runs.length;k+=8)for(let j=runs[k];j<runs[k+1];j++){
    const a=12*i[j],m=v[a+6]
    if(m!==851&&m!==854)continue
    refs++
    assert.equal(v[a+7],mode,tag)
    assert.equal(receivers[i[j]],0,tag+' moving part in the bake')
    for(let d=0;d<3;d++)
      assert(Math.abs(v[a+d]-runs[k+2+d])+travel[mode][d]<=runs[k+5+d]+1e-6,tag+' clipped travel')
  }
  for(let a=0;a<v.length;a+=12)if(v[a+6]===851){
    const len=Math.hypot(v[a+3],v[a+4],v[a+5])
    assert(Math.abs(len-1)<.001,tag+' normal')
    if(mode===6){
      const table=room.custom.site.outfeed
      assert.equal(v[a+8],table.direction,tag+' roller drive')
      for(const y of [v[a+1],v[a+1]+1.47*table.direction])
        assert(Math.abs(y-table.y)<1.344,tag+' parcel beyond end stop')
    }
    if(mode===8)assert(v[a+8]>=0&&v[a+8]<=.291,tag+' paper travel')
    points.push([v[a],v[a+1],v[a+2]])
    vertices++
  }
  assert(points.length>=8)
  return points
}

function visible(room,hit,points){
  // The lens may pan away. There must still be a view of one of the
  // moving parts through the built walls from the same passage.
  for(const advance of [1.01,2.14,.32,3.55,5.36,-.87]){
    const s=room.custom.background.trigger+advance
    if(s<0||s>=room.length)continue
    const [x,y]=at(room,s),z=ground(room,x,y,s)+1.563
    const eye=[x,y,z]
    for(let j=0;j<points.length;j+=Math.ceil(points.length/12)){
      const target=points[j].map((p,i)=>p+.011*(p-eye[i]))
      if(hit(eye,target)?.m===851)return true
    }
  }
  return false
}

function check([choose,id,seed,entry,mode,odd=1]){
  const controls={density:1,clutter:1,drift:1,complexity:1,panic:1,runAt:0,
    weirdness:odd,decoherence:odd,mixedness:1}
  const room=build({choose,id,seed,entry,controls})
  const tag=choose+' '+seed+' '+entry
  const points=movement(room,mode,tag)
  const hit=rays(room)
  assert(visible(room,hit,points),tag+' mechanism out of sight')
  const line=flightLine(room)||at
  const low=room.ceiling
  for(let s=.257;s<room.length-.23;s+=.462){
    const [X,Y]=line(room,s)
    for(const [x,y] of [[X,Y],[X-.178,Y],[X+.178,Y],[X,Y-.178],[X,Y+.178]]){
      const h=ground(room,x,y,s)
      const head=low&&y>low.y-.24&&y<low.Y+.24?1.416:1.817
      const floor=hit([x,y,h+head],[x,y,h-.131])
      if(!floor||Math.abs(head-(head+.131)*floor.t)>.128){
        assert.fail(tag+' footing '+JSON.stringify({s,x,y,h,head,floor}))
      }
      poses++
    }
  }
}
for(const example of examples)check(example)
console.log({examples:examples.length,poses,refs,vertices})
