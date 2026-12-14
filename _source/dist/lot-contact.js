// Gravity runs once in the builder. Work in a bay-local frame so the
// contact tolerance is identical on each side of the kilometre mark.
// A support is a solid part (rail, foot, drawer), never a whole chair's
// outer bounding rectangle. Rotations use the renderer's column basis.
import {lotBasis} from './lot-basis.js'
const {identity,cross,dot,rotate,minus,plus,scale}=lotBasis
const {abs,min,max}=Math
const eps=1e-8,contact=.000124
const extent=(u,v,w,h)=>abs(u)*h[0]+abs(v)*h[1]+abs(w)*h[2]
function reach(box,n){
  const [a,b,c]=box.axes
  return extent(dot(a,n),dot(b,n),dot(c,n),box.h)
}
function makeBox(o,h,axes,level){
  const [a,b,c]=axes
  const dx=extent(a[0],b[0],c[0],h),dy=extent(a[1],b[1],c[1],h),dz=extent(a[2],b[2],c[2],h)
  return {o,h,axes,level,x:o[0]-dx,X:o[0]+dx,y:o[1]-dy,Y:o[1]+dy,z:o[2]-dz,Z:o[2]+dz}
}
// The supplied anchor is the centre of the model's unrotated envelope.
// Use the rotated centre of mass separately in the tipping test.
export function lotBody(item,x,y,axes=identity){
  const h=item.size.map(v=>v*.5)
  const level=axes.some(a=>abs(a[2])>1-1e-12)
  const body=makeBox([x,y,0],h,axes,level)
  const origin=minus(body.o,scale(axes[2],h[2]))
  body.origin=origin
  body.item=item
  body.com=plus(origin,rotate(axes,item.com||[0,0,h[2]]))
  body.cells=[]
  body.z=Infinity;body.Z=-Infinity
  for(const [a,b,c,u,v,w] of item.cells){
    const box=makeBox(plus(origin,rotate(axes,[a,b,c])),[u*.5,v*.5,w*.5],axes,level)
    body.cells.push(box)
    body.z=min(body.z,box.z);body.Z=max(body.Z,box.Z)
  }
  return body
}
function up(box,z){
  box.z+=z;box.Z+=z;box.o[2]+=z
}
function lift(body,z){
  up(body,z)
  body.origin[2]+=z;body.com[2]+=z
  for(const box of body.cells)up(box,z)
}
const near=(a,b)=>a.x<b.X-eps&&a.X>b.x+eps&&a.y<b.Y-eps&&a.Y>b.y+eps

// For horizontal bearing faces the vertical interval is known. The four
// planar separating axes are sufficient, even after a quarter turn.
function across(a,b,x,y){
  for(let i=0;i<3;i++){
    const n=a.axes[i]
    if(abs(n[2])<.5&&abs(x*n[0]+y*n[1])>=a.h[i]+reach(b,n)-eps)return false
  }
  return true
}
function planar(a,b){
  const x=b.o[0]-a.o[0],y=b.o[1]-a.o[1]
  return across(a,b,x,y)&&across(b,a,x,y)
}

// Intersect the permitted interval of vertical translations on all
// fifteen separating axes. The upper endpoint is the first impact from
// above. Axis length cancels, including on the nine edge cross products.
function sweep(a,b,normal){
  let lo=-Infinity,hi=Infinity
  const d=minus(b.o,a.o)
  for(let i=0;i<15;i++){
    const n=i<3?a.axes[i]:i<6?b.axes[i-3]:cross(a.axes[Math.floor((i-6)/3)],b.axes[i%3])
    const n2=dot(n,n)
    if(n2<1e-16)continue
    const sum=reach(a,n)+reach(b,n),gap=dot(n,d)
    if(abs(n[2])<eps){
      if(abs(gap)>=sum-eps*Math.sqrt(n2))return -Infinity
      continue
    }
    const k=gap/n[2],e=sum/abs(n[2])
    lo=max(lo,k-e)
    if(k+e<hi){
      hi=k+e
      if(normal)normal[0]=abs(n[2])/Math.sqrt(n2)
    }
    if(lo>=hi-eps)return -Infinity
  }
  return hi
}

export function lotIntersection(a,b,tolerance=contact){
  if(!near(a,b)||a.z>=b.Z-tolerance||a.Z<=b.z+tolerance)return false
  for(const p of a.cells)for(const q of b.cells){
    if(!near(p,q)||p.z>=q.Z-tolerance||p.Z<=q.z+tolerance)continue
    if(p.level&&q.level){
      if(planar(p,q))return true
    }else if(sweep(p,q)>tolerance&&sweep(q,p)>tolerance)return true
  }
  return false
}

// A floor contact is just the lower feature. For any other pair, clip
// each of the twelve edges against the opposite solid and vice versa.
// This also gives point and line contacts between a tilted book and a
// sharp corner, where a horizontal rectangle intersection would fail.
function corners(box){
  if(box.corners)return box.corners
  const [a,b,c]=box.axes.map((n,i)=>scale(n,box.h[i]))
  const points=[]
  for(let i=0;i<8;i++){
    let p=i&1?plus(box.o,a):minus(box.o,a)
    p=i&2?plus(p,b):minus(p,b)
    points.push(i&4?plus(p,c):minus(p,c))
  }
  return box.corners=points
}
function splice(a,b,collect){
  const points=corners(a)
  const gap=minus(a.o,b.o)
  const centre=b.axes.map(n=>dot(gap,n))
  const matrix=a.axes.map((n,i)=>b.axes.map(t=>dot(t,n)*a.h[i]))
  for(let i=0;i<8;i++){
    const p=points[i]
    for(let k=0;k<3;k++){
      if(i&(1<<k))continue
      const q=points[i|(1<<k)]
      if(min(p[2],q[2])>b.Z+contact||max(p[2],q[2])<b.z-contact)continue
      let t0=0,t1=1
      for(let j=0;j<3;j++){
        const x=centre[j]+(i&1?1:-1)*matrix[0][j]+(i&2?1:-1)*matrix[1][j]+(i&4?1:-1)*matrix[2][j]
        const dx=2*matrix[k][j]
        if(abs(dx)<eps){
          if(abs(x)>b.h[j]+contact){t1=-1;break}
        }else{
          const middle=-x/dx,width=(b.h[j]+contact)/abs(dx)
          t0=max(t0,middle-width);t1=min(t1,middle+width)
          if(t0>t1)break
        }
      }
      if(t0<=t1){
        const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2]
        collect(p[0]+x*t0,p[1]+y*t0,p[2]+z*t0)
        if(t1>t0+eps)collect(p[0]+x*t1,p[1]+y*t1,p[2]+z*t1)
      }
    }
  }
}
const turn=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
function polygon(points){
  points.sort((a,b)=>a.x-b.x||a.y-b.y)
  if(points.length<3)return points
  const hull=[]
  for(let k=0;k<2;k++){
    let stop=hull.length
    for(const p of points){
      while(hull.length>stop+1&&turn(hull[hull.length-2],hull[hull.length-1],p)<1e-10)hull.pop()
      hull.push(p)
    }
    hull.pop()
    points.reverse()
  }
  return hull
}
export function lotDrop(body,stack,record=true){
  let first=-body.z
  const hits=[],normal=[1]
  for(const other of stack){
    if(!near(body,other)||other.Z-body.z<first-contact)continue
    for(const p of body.cells)for(const q of other.cells){
      if(!near(p,q)||q.Z-p.z<first-contact)continue
      let delta
      if(p.level&&q.level){
        if(!planar(p,q))continue
        delta=q.Z-p.z;normal[0]=1
      }else delta=sweep(p,q,record?normal:null)
      if(delta<first-contact)continue
      first=max(first,delta)
      if(record)hits.push({p,q,other,delta,vertical:normal[0]})
    }
  }
  lift(body,first)
  if(!record)return body
  const bearing=[]
  if(body.z<=contact)for(const cell of body.cells)if(cell.z<=contact){
    for(const p of corners(cell))if(p[2]<=contact)bearing.push({x:p[0],y:p[1],other:null})
  }
  for(const {p,q,other,delta,vertical} of hits){
    // At a shallow incline dry wood can carry the vertical reaction
    // inside its friction cone. Never let a vertical side carry weight.
    if(first-delta>contact||vertical<.895)continue
    const emit=(x,y,z)=>bearing.push({x,y,z,other})
    splice(p,q,emit);splice(q,p,emit)
  }
  body.bearing=polygon(bearing)
  return body
}

// Resolve vertical reactions from the last item down to the floor.
// Mean-value coordinates split a load across the convex contact polygon
// while preserving both moments. Adding a pile of books can invalidate
// an earlier chair even when the books themselves are comfortably flat.
function balance(body){
  const hull=body.bearing,n=hull.length
  if(n<3)return false
  const {load,mx,my}=body
  const x=mx/load,y=my/load
  const margin=.00124+min(.011,body.item.mass*.000196)
  let previous=hull[n-1],base=0
  for(let i=0;i<n;i++){
    const p=hull[i]
    const a=previous.x-x,b=previous.y-y,c=p.x-x,d=p.y-y
    const area=a*d-b*c
    if(area<=0||area*area<=margin*margin*((c-a)**2+(d-b)**2))return false
    p.r=Math.sqrt(c*c+d*d)
    p.half=area/max(1e-15,Math.sqrt(a*a+b*b)*p.r+a*c+b*d)
    previous=p
  }
  for(let i=0;i<n;i++){
    const p=hull[i]
    p.weight=(p.half+hull[(i+1)%n].half)/p.r
    base+=p.weight
  }
  for(const p of hull)if(p.other){
    const reaction=load*p.weight/base
    p.other.load+=reaction
    p.other.mx+=p.x*reaction;p.other.my+=p.y*reaction
  }
  return true
}
const capacities={lamp:0,tableLamp:0,clock:1.9,cushion:38,book:36,paper:13,file:21,box:44,crate:91,chair:112,sofa:212,desk:183,cabinet:165,armchair:139}
export function lotStable(stack){
  for(const body of stack){
    const w=body.item.mass
    body.load=w
    body.mx=body.com[0]*w;body.my=body.com[1]*w
  }
  for(let i=stack.length-1;i>=0;i--){
    const b=stack[i]
    if(b.load-b.item.mass>(b.item.capacity??capacities[b.item.kind]??58)+.0001||!balance(b))return false
  }
  return true
}
