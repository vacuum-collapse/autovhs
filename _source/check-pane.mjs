// node check-pane.mjs
// Compare submitted runs against the actual oblique vertex projection.
// The virtual room can be elsewhere, at another height and at any yaw.
import assert from 'node:assert/strict'
import {silverPlan} from './dist/silver.js'
import {visibleRuns} from './dist/frustum.js'
let state=0x9e3779b9
const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
const signed=()=>2*random()-1
const axis=a=>[Math.cos(a),Math.sin(a)]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const flip=([x,y,z],[u,v])=>{
  const d=2*(x*u+y*v)
  return [x-u*d,y-v*d,z]
}
function camera(){
  const yaw=signed()*Math.PI,pitch=signed()*.47,roll=signed()*.27
  const a=Math.sin(yaw),b=Math.cos(yaw),c=Math.sin(pitch),d=Math.cos(pitch),e=Math.sin(roll),f=Math.cos(roll)
  const eye=[signed()*20,signed()*20,1+random()*3]
  return {id:3,eye,lx:.56+random()*2.2,ly:.75+random()*2.2,
    forward:[a*d,b*d,c],right:[b*f-a*c*e,-a*f-b*c*e,d*e],up:[-a*c*f-b*e,-b*c*f+a*e,d*f]}
}
let plans=0,borrowed=0,crt=0,points=0,inside=0,culled=0
for(let shotIndex=0;shotIndex<2100;shotIndex++){
  const shot=camera(),offset=signed()*74
  const [x,y,z]=shot.eye,[a,b,c]=shot.forward
  const normal=axis(Math.atan2(-b,-a)+signed()*.81)
  const d=.32+random()*4.2
  const point=[x+d*a+signed()*.63,y+d*b-offset+signed()*.63,z+d*c+signed()*.35]
  const borrow=shotIndex%2?{point:[signed()*14,signed()*28,random()*4],normal:axis(random()*6.28)}:null
  const coating=['silver','store','crt','smoke','crt','silver'][shotIndex%6]
  const mirror={point,normal,coating,borrow,width:.18+random()*2.24,height:.16+random()*1.67}
  const jitter=[signed()*.002,signed()*.003]
  const plan=silverPlan([{offset,id:3,custom:{mirrors:[mirror]}}],shot,2,Math.max(...jitter.map(Math.abs)))
  if(!plan)continue
  plans++
  if(plan.other)borrowed++
  if(coating==='crt')crt++
  const cam=plan.other||shot,glass=plan.other||plan
  const [sx,sy]=glass.surface,[nx,ny]=glass.axis
  const [cx,cy,kx,ky]=plan.aperture
  const eye=[plan.eyeX,plan.eyeY,cam.eye[2]]
  const run=new Float64Array(8)
  run[1]=3
  for(let i=0;i<96;i++){
    const u=i<6?(i%2?1:-1):signed()*(i%3?1:3)
    const v=i<6?(i%3-1):signed()*(i%3?1:3)
    const depth=.05+random()*64
    const px=(u/kx+cx-jitter[0])/shot.lx,py=(v/ky+cy-jitter[1])/shot.ly
    const view=cam.forward.map((t,j)=>depth*(t+px*cam.right[j]+py*cam.up[j]))
    const p=flip(view,glass.axis).map((t,j)=>eye[j]+t)
    // This is the scene vertex shader's backView path, including the
    // jitter applied before the centre is removed, then the clip test.
    const ray=p.map((t,j)=>t-cam.eye[j])
    const front=(p[0]-sx)*nx+(p[1]-sy)*ny
    ray[0]-=2*front*nx
    ray[1]-=2*front*ny
    const w=dot(ray,cam.forward)
    const q=(dot(ray,cam.right)*shot.lx/w+jitter[0]-cx)*kx
    const r=(dot(ray,cam.up)*shot.ly/w+jitter[1]-cy)*ky
    assert(Math.max(Math.abs(q-u),Math.abs(r-v))<1e-8)
    for(let j=0;j<3;j++){
      run[j+5]=random()*.83
      run[j+2]=p[j]+signed()*run[j+5]-(j===1?offset:0)
    }
    let keep=false
    visibleRuns(run,plan.planes,eye[0],eye[1]-offset,eye[2],false,()=>{keep=true},0,plan.behind)
    points++
    if(!keep)culled++
    if(front>.003&&Math.max(Math.abs(q),Math.abs(r))<=1.00000001){
      inside++
      assert(keep,'omitted a visible point in run '+i+', shot '+shotIndex)
    }
  }
}
assert(borrowed>460&&crt>270&&inside>36000&&culled>13000)
console.log({plans,borrowed,crt,points,inside,culled})
