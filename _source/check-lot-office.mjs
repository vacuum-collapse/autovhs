import assert from 'node:assert/strict'
import {lotModel,lotColor} from './dist/lot-kit.js'
import {officeLots} from './dist/lot-office.js'

const ids=new Set(),triangles={}
let samples=0,probes=0,floor=0,contacts=0,vertices=0
let maxGap=0,penetration=0,highGap=0
const sub=(a,b)=>a.map((v,i)=>v-b[i])
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const dot=([x,y,z],[a,b,c])=>x*a+y*b+z*c
const axes=[[1,0,0],[0,1,0],[0,0,1],[-1,0,0],[0,-1,0],[0,0,-1]]
function position(v,i,k=0){
  const n=i*12+k
  return [v[n],v[n+1],v[n+2]]
}
function corner(v,[x,y,z]){
  let s=-Infinity
  for(let i=0;i<v.length;i+=12)s=Math.max(s,v[i]*x+v[i+1]*y+v[i+2]*z)
  return s
}
function support(c,[x,y,z]){
  return c[0]*x+c[1]*y+c[2]*z+
    .5*(c[3]*Math.abs(x)+c[4]*Math.abs(y)+c[5]*Math.abs(z))
}
const outside=(p,c)=>Math.max(...p.map((x,j)=>Math.abs(x-c[j])-.5*c[j+3]))
for(const item of officeLots){
  const {id,mass,colors,size,com,cells}=item
  assert(!ids.has(id)&&/^[a-z-]+$/.test(id))
  ids.add(id)
  assert(mass>0&&mass<100&&colors.length>=4&&colors.every(x=>lotColor(x).length===3))
  assert(com[2]>0&&com[2]<size[2]&&cells.length>0&&cells.length<=10)
  assert(cells.every(c=>c.length===6&&c.every(Number.isFinite)&&c.slice(3).every(x=>x>0)))
  triangles[id]=[]
  for(let lod=0;lod<3;lod++){
    const tag=id+' level '+lod
    const model=lotModel(item,lod)
    assert.deepEqual(model,lotModel(item,lod),tag+' repeatability')
    const {vertices:v,indices:t}=model
    assert(v instanceof Float32Array&&t instanceof Uint16Array&&v.length%12===0)
    assert(t.length%3===0&&t.length/3<=[1100,320,96][lod],tag+' budget')
    triangles[id].push(t.length/3)
    const feet=[],inks=new Set()
    for(let i=0;i<v.length;i+=12){
      const p=position(v,i/12),n=position(v,i/12,3)
      assert(p.every(Number.isFinite)&&Math.abs(Math.hypot(...n)-1)<1e-5,tag+' vertex')
      assert(v.subarray(i+6,i+9).every(x=>x>=0&&x<=1),tag+' albedo')
      assert(Number.isInteger(v[i+9])&&v[i+9]>=0,tag+' finish')
      assert(v[i+10]>=0&&v[i+10]<=1&&v[i+11]>0&&v[i+11]<=1,tag+' lighting')
      inks.add(v[i+10])
      assert(cells.some(c=>outside(p,c)<.024),tag+' unsheltered vertex '+p)
      if(p[2]<.00001)feet.push(p)
      vertices++
    }
    assert(inks.has(1),tag+' finish variation')
    for(let i=0;i<t.length;i+=3){
      const [a,b,c]=t.subarray(i,i+3)
      assert(Math.max(a,b,c)<v.length/12)
      const p=position(v,a)
      const n=cross(sub(position(v,b),p),sub(position(v,c),p))
      const q=position(v,a,3).map((w,j)=>w+v[b*12+3+j]+v[c*12+3+j])
      const area=Math.hypot(...n)
      assert(area>1e-10&&dot(n,q)>.1*area*Math.hypot(...q),tag+' reversed face '+i/3)
    }
    // A real patch of each shoe, rail, caster or plinth touches the
    // floor. The centre of mass projects inside their convex hull.
    for(const c of cells.filter(a=>a[2]-a[5]*.5<1e-6)){
      assert(feet.some(p=>outside(p,c)<.0025),tag+' empty foot '+c)
      floor++
    }
    for(let i=0;i<48;i++){
      const n=[Math.cos(i*Math.PI/24),Math.sin(i*Math.PI/24),0]
      assert(Math.max(...feet.map(p=>dot(p,n)))>dot(com,n)+.074,tag+' stability')
    }
    // All three representations must touch the same floor when placed
    // on any of the six principal faces.
    for(const [i,n] of axes.entries()){
      const target=[size[0]/2,size[1]/2,size[2],size[0]/2,size[1]/2,0][i]
      const bound=Math.max(...cells.map(c=>support(c,n)))
      assert(Math.abs(bound-target)<1e-6&&Math.abs(corner(v,n)-target)<1e-6,tag+' extent '+n)
      contacts++
    }
    // Sample oblique tumbles as well. Curved backs and tapered legs
    // have a bounded gap to the small set of boxes used by the solver.
    for(let i=0;i<384;i++){
      const z=1-(2*i+1)/384,u=Math.sqrt(1-z*z),phi=2.39996323*i
      const n=[u*Math.cos(phi),u*Math.sin(phi),z]
      const gap=Math.max(...cells.map(c=>support(c,n)))-corner(v,n)
      assert(gap>(lod?-.02:-.006)&&gap<(lod?.042:.032),tag+' support at '+n+' '+gap)
      maxGap=Math.max(maxGap,gap)
      penetration=Math.max(penetration,-gap)
      if(!lod)highGap=Math.max(highGap,gap)
      probes++
    }
    samples++
  }
}
assert.equal(ids.size,6)
console.log({samples,triangles,vertices,contacts,floor,probes,highGap,maxGap,penetration})
