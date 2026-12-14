// node check-light-grid.mjs
// Test the conservative lists against the original per-vertex candidates.
// Include clamped aprons, round columns, deep offsets, oblique blockers,
// small desks and a few light sources wider than a metre.
import {lightGrid,partitionCover,solidCover} from './dist/light-grid.js'
import {rayGrid} from './dist/ray-field.js'
import {random,clamp} from './dist/plan.js'
import assert from 'node:assert/strict'
const rng=random(0xd9178c1d),range=(a,b)=>a+(b-a)*rng()
let checked=0,wallsSeen=0,solidsSeen=0,nearby=0,beams=0
function wallCover(x,y,p,edges){
  const X=p.x-x,Y=p.y-y,dd=X*X+Y*Y
  let cover=1
  if(dd>.08){
    const ax=1/(X||.00001),ay=1/(Y||.00001)
    for(const a of edges){
      if(x<a.x-.52&&p.x<a.x-.52||x>a.X+.52&&p.x>a.X+.52||y<a.y-.52&&p.y<a.y-.52||y>a.Y+.52&&p.y>a.Y+.52)continue
      if(a.drum){
        const ux=x-(a.x+a.X)*.5,uy=y-(a.y+a.Y)*.5
        const t=(-(ux*X+uy*Y))/dd
        if(t<=0||t>=1)continue
        const D=Math.sqrt((ux+t*X)**2+(uy+t*Y)**2)-(a.X-a.x)*.5
        const pen=.02+t*.5*(p.h+p.w)
        if(D>=pen)continue
        const vis=clamp(.5+.5*D/pen,0,1)
        cover=Math.min(cover,vis*vis*(3-2*vis))
        if(cover<.0005)break
        continue
      }
      let i0=(a.x-x)*ax,i1=(a.X-x)*ax,j0=(a.y-y)*ay,j1=(a.Y-y)*ay
      let start=Math.max(Math.min(i0,i1),Math.min(j0,j1),0)
      let end=Math.min(Math.max(i0,i1),Math.max(j0,j1),1)
      if(end<.0005||start>1)continue
      const softness=Math.max(.006,start*(Math.abs(X)*p.h+Math.abs(Y)*p.w)/(.0001+Math.abs(X*Y)))
      const blocked=clamp(.5+.5*(start-end)/softness,0,1)
      cover=Math.min(cover,blocked*blocked*(3-2*blocked))
      if(cover<.0005)break
    }
  }
  return cover
}
function blocksRay(x,y,z,p,b){
  const X=p.x-x,Y=p.y-y,Z=p.z-z
  if(Z<=.02||z>=b.Z||z+Z<b.z)return false
  const dx=x-b.cx,dy=y-b.cy
  if(Math.abs(dx)>Math.abs(X)+b.w+b.d+1||Math.abs(dy)>Math.abs(Y)+b.w+b.d+1)return false
  const u=dx*b.c-dy*b.v,v=dy*b.c+dx*b.v,a=X*b.c-Y*b.v,c=Y*b.c+X*b.v
  const lo=Math.max(0,(b.z-z)/Z),hi=Math.min(1,(b.Z-z)/Z)
  const k=clamp(-(u*a+v*c)/(.00001+a*a+c*c),lo,hi)
  const gap=Math.max(Math.abs(u+k*a)-b.w,Math.abs(v+k*c)-b.d)
  return gap<.054+(.45*p.w+.55*p.h)*k
}
for(const [width,depth] of [[12,28.8],[11.3,36.73],[1221,54],[18.79,19.94]]){
  const half=Math.min(width,115)
  const lamps=Array.from({length:91},()=>({x:range(-half,half),y:range(-.2,depth),z:range(.2,3.8),
    w:range(.03,1.3),h:range(.03,1.3)}))
  const props=Array.from({length:81},(_,i)=>({x:range(-half,half),y:range(0,depth),upside:!(i%5)}))
  const blocks=Array.from({length:101},()=>{
    const a=range(-Math.PI,Math.PI)
    return {cx:range(-half,half),cy:range(0,depth),w:range(.015,1.33),d:range(.02,2.1),
      c:Math.cos(a),v:Math.sin(a),z:range(-1,.11),Z:range(.14,2.71)}
  })
  const walls=Array.from({length:61},(_,i)=>{
    const x=range(-half,half),y=range(-.5,depth)
    return {x,y,X:x+range(.08,5),Y:y+range(.08,5),drum:i%8===0}
  })
  const grid=lightGrid(width,depth,lamps,walls,blocks,props)
  for(let n=0;n<2800;n++){
    const x=n%13===1?-width-1:n%13===2?width+1:range(-half,half)
    const y=n%17===2?-.02:n%17===1?depth+4.1:range(0,depth)
    const z=range(-1,2.1),cell=grid(x,y)
    const i=clamp(Math.floor((x+half+2)*.5),0,Math.ceil(half)+1)
    const j=clamp(Math.floor((y+2)*.5),0,Math.ceil(depth*.5)+2)
    const u=i*2-half-1,v=j*2-1
    const sources=lamps.filter(p=>(p.x-u)**2+(p.y-v)**2<72)
    assert.equal(sources.length,cell.lamps.length)
    const edges=walls.filter(a=>a.x<u+8&&a.X>u-8&&a.y<v+8&&a.Y>v-8)
    for(const a of edges){
      const dx=Math.max(a.x-x,x-a.X,0),dy=Math.max(a.y-y,y-a.Y,0)
      if(!a.drum&&dx*dx+dy*dy>=3.5)continue
      assert(cell.near.some(b=>a.x===b.x&&a.y===b.y));nearby++
    }
    for(const p of props)if(!p.upside&&(p.x-x)**2+(p.y-y)**2<2)assert(cell.feet.includes(p))
    for(const [index,p] of sources.entries()){
      const q=cell.lamps[index]
      assert.equal(q.p.source,p)
      const X=p.x-x,Y=p.y-y,Z=p.z-z,dd=X*X+Y*Y
      if(dd>46)continue
      if(dd>.08)assert.equal(partitionCover(x,y,X,Y,dd,q.p,q.partitions),wallCover(x,y,p,edges))
      assert.equal(solidCover(x,y,z,X,Y,Z,q.p,q.solids),solidCover(x,y,z,X,Y,Z,q.p,blocks))
      for(const a of edges){
        if(x<a.x-.52&&p.x<a.x-.52||x>a.X+.52&&p.x>a.X+.52||y<a.y-.52&&p.y<a.y-.52||y>a.Y+.52&&p.y>a.Y+.52)continue
        assert(q.partitions.some(b=>a.x===b.x&&a.y===b.y));wallsSeen++
      }
      for(const b of blocks)if(blocksRay(x,y,z,p,b)){
        assert(q.solids.includes(b));solidsSeen++
      }
      beams++
    }
    checked++
  }
}
assert(wallsSeen>5000&&solidsSeen>1000&&nearby>5000)
// Opposite winding at equal distance must keep the original first hit.
// A small but exact tilt must still use the full plane equation.
let axisTests=0
for(let axis=0;axis<3;axis++){
  const xyz=(d,u=0,v=0)=>axis===0?[d,u,v]:axis===1?[v,d,u]:[u,v,d]
  const vertices=[],indices=[]
  function panel(d,tilt=0){
    const a=xyz(d,-.125,-.125),b=xyz(d+tilt,.375,-.125),c=xyz(d,-.125,.375)
    for(const p of [a,b,c,c,b,a]){
      indices.push(vertices.length/12)
      vertices.push(...p,0,0,1,17,0,0,1,1,1)
    }
  }
  const make=()=>rayGrid({v:new Float32Array(vertices),i:new Uint32Array(indices),opaque:indices.length})
  panel(-.25);panel(.25)
  const grid=make()
  for(const direction of [-1,1])for(const any of [true,false]){
    assert.equal(grid.trace(...xyz(0),...xyz(direction),.8,any),.25)
    assert.equal(grid.face(),direction===1?9:3)
    assert.equal(grid.trace(...xyz(0),...xyz(direction),.25,any),.25)
    assert.equal(grid.face(),-1)
    assert.equal(grid.trace(...xyz(.2499*direction),...xyz(direction),.8,any),.8)
    assert.equal(grid.trace(...xyz(0),...xyz(-0,direction),.8,any),.8)
    axisTests+=6
  }
  vertices.length=indices.length=0
  panel(.25,1/16384)
  assert.equal(make().trace(...xyz(0),...xyz(1),.8),.25+1/65536)
  axisTests++
}
console.log({checked,beams,wallsSeen,solidsSeen,nearby,axisTests})
