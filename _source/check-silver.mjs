import assert from 'node:assert/strict'
import {silverPlan} from './dist/silver.js'
import {plan} from './dist/plan.js'
import {itinerary} from './dist/itinerary.js'
import {opening} from './dist/opening.js'
import {walker} from './test-choreography.mjs'

function camera(frame,aspect=4/3){
  const {x,y,z,roll,yaw,pitch,zoom}=frame
  const a=Math.sin(yaw),b=Math.cos(yaw),c=Math.sin(pitch),d=Math.cos(pitch),e=Math.sin(roll),f=Math.cos(roll)
  const ly=zoom/Math.min(.99,Math.max(.567,.645/aspect))
  return {eye:[x,y,z],forward:[a*d,b*d,c],right:[b*f-a*c*e,-a*f-b*c*e,d*e],
    up:[-a*c*f-b*e,-b*c*f+a*e,d*f],lx:ly/aspect,ly}
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
let shots=0,corners=0,rolls=0,fixes=0
for(const seed of [0,1,16,2592,2578,845,4831,74947,4294967295]){
  const {choose,first}=opening(new URLSearchParams({seed,start:'bathroom'}),{})
  const route=itinerary(seed,first,choose),rooms=[]
  for(let id=first-1;id<=first+1;id++){
    const prev=rooms.at(-1)
    rooms.push(plan({seed,id,choose:route(id),entry:prev?.exit||0,last:prev?.kind,part:route.part(id)}))
  }
  const room=rooms[1]
  assert.equal(room.kind,'bathroom')
  const last=room.custom.mirrors.at(-1)
  let target=0
  const walk=walker(seed,(type,d)=>{if(type==='route'&&d.kind==='mirror')target=1},first)
  let hits=0
  for(let k=0;k<72*55;k++){
    const f=walk.advance(1/72,rooms)
    if(f.id!==first)break
    if(k%3)continue
    for(const aspect of [4/3,16/9,9/16]){
      const ray=camera(f,aspect)
      // Floating origins must preserve both the mirror and its crop.
      room.offset=0
      const plan=silverPlan([room],ray)
      room.offset=31.2
      const other=silverPlan([room],{...ray,eye:[f.x,f.y+room.offset,f.z]})
      room.offset=0
      shots++
      assert.equal(!!plan,!!other)
      if(!plan)continue
      const [x,y,side,alpha]=plan.surface
      assert(side*(f.x-x)>0&&alpha<=1&&alpha>0)
      for(let j=0;j<4;j++)assert(Math.abs(plan.aperture[j]-other.aperture[j])<1e-8)
      if(target&&Math.abs(last.point[1]-y)<.003&&alpha>.93)hits++
      const mirror=room.custom.mirrors.find(m=>m.point[1]===y)
      const [cx,cy,sx,sy]=plan.aperture
      assert([sx,sy,cx,cy].every(Number.isFinite)&&sx>0&&sy>0)
      for(const row of [-1,0,1])for(const col of [-1,0,1]){
        const v=[x-f.x,y-f.y+col*mirror.width*.5,mirror.point[2]-f.z+row*mirror.height*.5]
        const d=dot(ray.forward,v)
        if(d<=.03)continue
        const u=dot(ray.right,v)*ray.lx/d,t=dot(ray.up,v)*ray.ly/d
        if(Math.max(Math.abs(u),Math.abs(t))>1)continue
        assert(Math.abs(u-cx)*sx<=1&&Math.abs(t-cy)*sy<=1)
        const reflected=[x-v[0],y+col*mirror.width*.5+v[1],f.z+v[2]*2]
        const virtual=[2*x-reflected[0]-f.x,reflected[1]-f.y,reflected[2]-f.z]
        assert(Math.abs(u-dot(ray.right,virtual)*ray.lx/d*.5)<1e-8)
        assert(Math.abs(t-dot(ray.up,virtual)*ray.ly/d*.5)<1e-8)
        corners++
      }
      fixes++
    }
  }
  assert(hits>24,'no live mirror on seed '+seed)
  rolls++
}
console.log({rolls,shots,fixes,corners})
