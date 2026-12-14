// A placement domain may be a clear corner in a sitting room or an
// entire bay on the sale floor. Convex edges are strict keep-in planes.
import {lotSupported} from './lot-skin.js'
import {lotBasis} from './lot-basis.js'
import {lotBody,lotDrop,lotStable} from './lot-contact.js'
const {identity,spin,combine,rotate}=lotBasis
const {abs,min,max,sqrt,hypot}=Math
function footprint(points){
  const planes=[]
  const x=points.reduce((s,p)=>s+p[0],0)/points.length
  const y=points.reduce((s,p)=>s+p[1],0)/points.length
  for(let i=0;i<points.length;i++){
    const [a,b]=points[i],[c,d]=points[(i+1)%points.length]
    let nx=b-d,ny=c-a
    const len=hypot(nx,ny)
    if(len<1e-8)continue
    if((x-a)*nx+(y-b)*ny<0){nx=-nx;ny=-ny}
    planes.push([nx/len,ny/len,(nx*a+ny*b)/len])
  }
  return planes
}
function inside({axes,h,o},planes){
  for(const [x,y,t] of planes){
    let edge=x*o[0]+y*o[1]-t
    for(let i=0;i<3;i++)edge-=abs(x*axes[i][0]+y*axes[i][1])*h[i]
    if(edge<-.00001)return false
  }
  return true
}
export function lotRect(x,y,w,d){
  return [[x-w/2,y-d/2],[x+w/2,y-d/2],[x+w/2,y+d/2],[x-w/2,y+d/2]]
}

// Find a gravity minimum if a piece first lands on just one arm or on
// an off-centre edge. Rotate about a local horizontal principal axis,
// re-sweep against every existing solid, bracket the first turning point
// and refine until both contacts agree to much less than a millimetre.
// The final pose must still pass the full reaction and tipping tests.
function tip(q,stack,test){
  const {item,axes,com,h}=q
  const n=q.bearing.length
  if(!n||!q.level)return null
  let dx=com[0],dy=com[1]
  for(const p of q.bearing){dx-=p.x/n;dy-=p.y/n}
  if(hypot(dx,dy)<.009)return null
  const horizontal=axes.filter(a=>abs(a[2])<.001)
  let axis=horizontal[0],toward=axis[0]*dx+axis[1]*dy
  const k=horizontal[1][0]*dx+horizontal[1][1]*dy
  if(abs(k)>abs(toward)){axis=horizontal[1];toward=k}
  const yaw=Math.atan2(axis[1],axis[0])
  const A=spin([0,0,yaw]),B=combine(spin([0,0,-yaw]),axes)
  const G=item.com?[item.com[0],item.com[1],item.com[2]-h[2]]:[0,0,0]
  function tilt(theta,record=false){
    const R=combine(A,combine(spin([0,Math.sign(toward)*theta,0]),B))
    const c=rotate(R,G)
    const next=lotBody(item,com[0]-c[0],com[1]-c[1],R)
    if(!test(next))return null
    return lotDrop(next,stack,record)
  }
  const energy=angle=>tilt(angle)?.com[2]??Infinity
  const step=.143
  let e=com[2],lo=0,hi=0
  for(let i=1;i<=9;i++){
    const f=energy(step*i)
    if(f>e){
      lo=max(0,step*(i-2));hi=i*step
      break
    }
    e=f
  }
  if(!hi)return null
  const a=(sqrt(5)-1)*.5
  let l=hi-a*(hi-lo),r=lo+a*(hi-lo),L=energy(l),R=energy(r)
  for(let i=0;i<20;i++){
    if(L<R){hi=r;r=l;R=L;l=hi-a*(hi-lo);L=energy(l)}
    else{lo=l;l=r;L=R;r=lo+a*(hi-lo);R=energy(r)}
  }
  if(hi<.026||min(L,R)>com[2]-.0015)return null
  return tilt((lo+hi)*.5,true)
}

export function lotBed({polygon,height=2.49,blocked=[],check}){
  const planes=footprint(polygon),stack=[]
  const legal=q=>{
    if(!inside(q,planes))return false
    for(const [x,y,X,Y] of blocked)if(q.x<X&&q.X>x&&q.y<Y&&q.Y>y)return false
    return !check||check(q)
  }
  function tryPose(body,ceiling){
    if(body.Z>min(ceiling,height)||body.bearing.length<3)return false
    stack.push(body)
    if(lotStable(stack)&&lotSupported(body))return true
    stack.pop()
    return false
  }
  function drop(item,x,y,rotation=identity,tumble=false,ceiling=height){
    if(!item)return null
    const q=lotBody(item,x,y,rotation)
    if(!legal(q))return null
    lotDrop(q,stack)
    if(tryPose(q,ceiling))return q
    if(!tumble||q.Z>min(ceiling,height)+.41)return null
    const rested=tip(q,stack,legal)
    if(rested&&tryPose(rested,ceiling))return rested
    return null
  }
  return {drop,stack}
}
