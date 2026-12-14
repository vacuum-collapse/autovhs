import {clamp} from './plan.js'

// The old two-metre cells define which lamps enter the bake and in
// what order. Keep both exactly. For each lamp, also rule out walls
// and furniture outside the rectangle swept from this cell to it.
export function lightGrid(width,depth,emitters,partitions,blocks,props){
  // Furniture, vents, pendants and fixtures have different object shapes.
  // Read only the fields used by the hot inner loops, in one fixed order.
  const sources=emitters.map(p=>({x:p.x,y:p.y,z:p.z,w:p.w,h:p.h,
    r:p.r,g:p.g,b:p.b,energy:p.energy,circuit:p.circuit,practical:p.practical,
    beam:p.beam,raster:p.raster,span:.45*p.w+.55*p.h,source:p}))
  const walls=partitions.map(a=>({x:a.x,X:a.X,y:a.y,Y:a.Y,drum:!!a.drum,
    cx:(a.x+a.X)*.5,cy:(a.y+a.Y)*.5,r:(a.X-a.x)*.5,
    left:a.x-.52,right:a.X+.52,bottom:a.y-.52,top:a.Y+.52}))
  const half=Math.min(width,115)
  const columns=Math.ceil(half)+2,rows=Math.ceil(depth*.5)+3
  const cells=new Array(columns*rows)
  const floor=props.filter(p=>!p.upside)
  // Bounds of each *rotated* blocker. The half-width of a soft edge
  // is expanded separately for every source below.
  for(const b of blocks){
    const w=Math.abs(b.c)*b.w+Math.abs(b.v)*b.d
    const d=Math.abs(b.v)*b.w+Math.abs(b.c)*b.d
    b.left=b.cx-w;b.right=b.cx+w;b.low=b.cy-d;b.high=b.cy+d
  }
  function populate(i,j){
    const x=i*2-half-1,y=j*2-1
    // A vertex on an apron outside the room is clamped to the last
    // cell. Its open side is unbounded, including in very wide wings.
    const l=i?x-1.00001:-Infinity,r=i<columns-1?x+1.00001:Infinity
    const b=j?y-1.00001:-Infinity,t=j<rows-1?y+1.00001:Infinity
    const edges=walls.filter(a=>a.x<x+8&&a.X>x-8&&a.y<y+8&&a.Y>y-8)
    // The corner term starts at squared distance 3.5. Floor contacts
    // use squared distance 2, both measured from the offset vertex.
    const near=edges.filter(a=>a.drum||a.X>=l-1.88&&a.x<=r+1.88&&a.Y>=b-1.88&&a.y<=t+1.88)
    const feet=floor.filter(p=>p.x>=l-1.42&&p.x<=r+1.42&&p.y>=b-1.42&&p.y<=t+1.42)
    const lamps=[]
    for(const p of sources){
      if(!((p.x-x)**2+(p.y-y)**2<72))continue
      const x0=Math.min(l,p.x),x1=Math.max(r,p.x),y0=Math.min(b,p.y),y1=Math.max(t,p.y)
      const partitions=edges.filter(a=>x1>=a.left&&x0<=a.right&&y1>=a.bottom&&y0<=a.top)
      // mask() expands two local axes by at most this span. At 45°
      // the world-space expansion is sqrt(2) times the local one.
      const pad=(.054+Math.max(0,p.span))*1.415+.0001
      const solids=blocks.filter(a=>x1+pad>=a.left&&x0-pad<=a.right&&y1+pad>=a.low&&y0-pad<=a.high)
      lamps.push({p,partitions,solids})
    }
    return {lamps,near,feet}
  }
  return (x,y)=>{
    const i=Math.max(0,Math.min(columns-1,Math.floor((x+half+2)*.5)))
    const j=Math.max(0,Math.min(rows-1,Math.floor((y+2)*.5)))
    const k=j*columns+i
    return cells[k]??=populate(i,j)
  }
}

// Sample an area emitter through an occluder's local slab. The size of
// the source and distance to the blocker determine the penumbra width.
export function solidCover(x,y,z,X,Y,Z,p,candidates){
  if(Z<=.02)return 1
  let visible=1
  for(let index=0;index<candidates.length;index++){
    const b=candidates[index]
    if(z>=b.Z||z+Z<b.z)continue
    const dx=x-b.cx,dy=y-b.cy
    if(Math.abs(dx)>Math.abs(X)+b.w+b.d+1||Math.abs(dy)>Math.abs(Y)+b.w+b.d+1)continue
    const lo=Math.max(0,(b.z-z)/Z),hi=Math.min(1,(b.Z-z)/Z)
    const u=dx*b.c-dy*b.v,v=dy*b.c+dx*b.v,a=X*b.c-Y*b.v,c=Y*b.c+X*b.v
    const k=clamp(-(u*a+v*c)/(.00001+a*a+c*c),lo,hi)
    const gap=Math.max(Math.abs(u+k*a)-b.w,Math.abs(v+k*c)-b.d)
    const span=.054+p.span*k
    if(gap<span)visible=Math.min(visible,clamp(.5+.5*gap/span,.04,1))
  }
  return visible
}

// Intersect a beam with wall slabs and round columns. Outside the
// soft transition band the cubic evaluates exactly to one or zero.
export function partitionCover(x,y,X,Y,dd,p,partitions){
  let cover=1
  const ax=1/(X||.00001),ay=1/(Y||.00001)
  const span=Math.abs(X)*p.h+Math.abs(Y)*p.w,area=.0001+Math.abs(X*Y)
  for(let index=0;index<partitions.length;index++){
    const a=partitions[index]
    if(x<a.left&&p.x<a.left||x>a.right&&p.x>a.right||y<a.bottom&&p.y<a.bottom||y>a.top&&p.y>a.top)continue
    if(a.drum){
      const ux=x-a.cx,uy=y-a.cy
      const t=(-(ux*X+uy*Y))/dd
      if(t<=0||t>=1)continue
      const D=Math.sqrt((ux+t*X)**2+(uy+t*Y)**2)-a.r
      const pen=.02+t*.5*(p.h+p.w)
      if(D>=pen)continue
      const vis=clamp(.5+.5*D/pen,0,1)
      cover=Math.min(cover,vis*vis*(3-2*vis))
      if(cover<.0005)break
      continue
    }
    const i0=(a.x-x)*ax,i1=(a.X-x)*ax,j0=(a.y-y)*ay,j1=(a.Y-y)*ay
    const start=Math.max(Math.min(i0,i1),Math.min(j0,j1),0)
    const end=Math.min(Math.max(i0,i1),Math.max(j0,j1),1)
    if(end<.0005||start>1)continue
    const softness=Math.max(.006,start*span/area)
    if(start-end>=softness)continue
    if(end-start>=softness){cover=0;break}
    const blocked=clamp(.5+.5*(start-end)/softness,0,1)
    cover=Math.min(cover,blocked*blocked*(3-2*blocked))
    if(cover<.0005)break
  }
  return cover
}
