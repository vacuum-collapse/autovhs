import assert from 'node:assert/strict'
import {lotModel,lotColor} from './dist/lot-kit.js'
import {lotBody,lotDrop,lotStable,lotIntersection} from './dist/lot-contact.js'
import {lotBasis as b} from './dist/lot-basis.js'
import {loungeLots} from './dist/lot-lounge.js'

const ids=new Set(),triangles={}
let vertices=0,probes=0,drops=0,stacks=0,positive=0,negative=0,outside=0
const q=Math.PI*.5,poses=[[0,0],[2*q,0],[q,0],[-q,0],[0,q],[0,-q]]
const project=(v,x,y,z)=>v[0]*x+v[1]*y+v[2]*z
const extent=(p,c)=>Math.max(...p.map((x,i)=>Math.abs(x-c[i])-c[i+3]*.5))
const corners=(cells,x,y,z)=>Math.max(...cells.map(c=>project(c,x,y,z)+
  .5*(c[3]*Math.abs(x)+c[4]*Math.abs(y)+c[5]*Math.abs(z))))
function reach(v,x,y,z){
  let h=-Infinity
  for(let i=0;i<v.length;i+=12)h=Math.max(h,v[i]*x+v[i+1]*y+v[i+2]*z)
  return h
}

for(const item of loungeLots){
  const {id,mass,colors,com,cells,size}=item
  assert(!ids.has(id)&&/^[a-z-]+$/.test(id))
  ids.add(id)
  assert(mass>0&&colors.length>=4&&colors.every(x=>lotColor(x).length===3))
  assert(com[2]>0&&com[2]<size[2]&&cells.length>0&&cells.length<=(id==='bow-lounger'?13:10))
  assert(cells.every(c=>c.length===6&&c.every(Number.isFinite)&&c.slice(3).every(x=>x>0)))
  triangles[id]=[]
  const references=[]
  for(let lod=0;lod<3;lod++){
    const label=id+' LOD '+lod
    const model=lotModel(item,lod)
    assert.deepEqual(model,lotModel(item,lod),label+' repeatability')
    const {vertices:v,indices:t}=model
    assert(v instanceof Float32Array&&t instanceof Uint16Array&&v.length%12===0)
    assert(t.length%3===0&&t.length/3<=[1100,320,96][lod],label+' budget')
    references.push(v)
    triangles[id].push(t.length/3)
    const points=[],normals=[],feet=[]
    let dye=false
    for(let i=0;i<v.length;i+=12){
      const p=Array.from(v.subarray(i,i+3)),n=Array.from(v.subarray(i+3,i+6))
      points.push(p)
      normals.push(n)
      if(p[2]<1e-6)feet.push(p)
      assert(p.every(Number.isFinite)&&Math.abs(Math.hypot(...n)-1)<1e-5,label+' vertex')
      assert(v.subarray(i+6,i+9).every(x=>x>=0&&x<=1),label+' albedo')
      assert(Number.isInteger(v[i+9])&&v[i+9]>=0,label+' finish')
      assert(v[i+10]>=0&&v[i+10]<=1&&v[i+11]>0&&v[i+11]<=1,label+' lighting')
      if(v[i+10]===1)dye=true
      const gap=Math.min(...cells.map(c=>extent(p,c)))
      assert(gap<.024,label+' unsheltered vertex '+p)
      outside=Math.max(outside,gap)
      vertices++
    }
    assert(dye,label+' dye mask')
    for(let i=0;i<t.length;i+=3){
      const a=t[i],c=t[i+1],d=t[i+2]
      assert(Math.max(a,c,d)<points.length)
      const normal=b.cross(b.minus(points[c],points[a]),b.minus(points[d],points[a]))
      const mean=b.plus(normals[a],b.plus(normals[c],normals[d]))
      assert(Math.hypot(...normal)>1e-9&&b.dot(normal,mean)>0,label+' winding '+i/3)
    }
    for(const cell of cells.filter(c=>c[2]-.5*c[5]<1e-7)){
      assert(feet.some(p=>extent(p,cell)<.001),label+' empty footing')
    }
    // A soft edge is curved. Bound the separation and compression
    // of its collision boxes in non-principal approach directions.
    for(let j=0;j<1024;j++){
      const z=1-(2*j+1)/1024,r=Math.sqrt(1-z*z),phi=j*2.39996323
      const x=Math.cos(phi)*r,y=Math.sin(phi)*r
      const gap=corners(cells,x,y,z)-reach(v,x,y,z)
      assert(gap<.04&&gap>-.025,label+' support '+gap)
      positive=Math.max(positive,gap)
      negative=Math.min(negative,gap)
      probes++
    }
  }
  // Drop the exact colliders used in the worker. On any principal
  // face every mesh must touch the same floor and reach the same top.
  for(const [x,y] of poses)for(let k=0;k<6;k++){
    const basis=b.spin([x,y,.197+k*.73])
    const body=lotDrop(lotBody(item,0,0,basis),[])
    const up=basis.map(a=>a[2]),down=up.map(i=>-i)
    const full=size.reduce((t,s,i)=>t+Math.abs(up[i])*s,0)
    assert(Math.abs(body.z)<1e-7&&Math.abs(body.Z-full)<1e-7,id+' hull')
    for(const v of references){
      assert(Math.abs(body.origin[2]-reach(v,...down))<1e-6,id+' floating')
      assert(Math.abs(body.origin[2]+reach(v,...up)-full)<1e-6,id+' height')
    }
    if(!x&&!y)assert(lotStable([body]),id+' upright')
    if(x===2*q&&item.kind!=='cushion')assert(!lotStable([body]),id+' top-heavy')
    drops++
  }
}

// Two loose pillows must stack on the seat, clear the arms and stay
// stable as a unit when the whole arrangement is rotated.
const [settee,club,pad,scatter,futon,lounger]=loungeLots
// The inclined chair back is not a horizontal shelf. A hardback
// must not balance on a long ledge hidden inside the support boxes.
const back=lounger.cells.filter(c=>c[3]>.5&&c[2]>.451).sort((a,b)=>a[2]-b[2])
const front=c=>c[1]-.5*c[4]
for(let i=1;i<back.length;i++){
  const lower=back[i-1],upper=back[i]
  assert(upper[2]-upper[5]*.5<=lower[2]+lower[5]*.5,'gap in inclined back')
  assert(front(upper)-front(lower)<.049,'false ledge on chair back')
}
for(const seat of [settee,club,futon,lounger])for(let i=0;i<12;i++){
  const yaw=.273+i*.462,axes=b.spin([0,0,yaw])
  const base=lotDrop(lotBody(seat,0,0,axes),[])
  const add=(item,x,y,a,below)=>{
    const p=b.rotate(axes,[x,y,0])
    const part=lotDrop(lotBody(item,p[0],p[1],b.spin([0,0,yaw+a])),below)
    for(const other of below)assert(!lotIntersection(part,other),seat.id+' overlap')
    return part
  }
  const lower=add(seat===futon||seat===lounger?scatter:pad,0,-.161,0,[base])
  const upper=add(scatter,.019,-.154,.086,[base,lower])
  assert(lower.z>.4&&lower.z<.46,seat.id+' arm clearance')
  assert(Math.abs(lower.Z-upper.z)<1e-6,seat.id+' loose cushion')
  assert(lotStable([base,lower,upper]),seat.id+' unstable stack')
  stacks++
}

console.log({triangles,vertices,drops,stacks,probes,positive,negative,outside})
