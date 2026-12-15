// Compare the worker's acceleration structure with independent, unbinned
// Moller-Trumbore intersections. Then exercise the lighting cache itself.
import {rayGrid,traceLighting} from './dist/ray-field.js'
import {random} from './dist/plan.js'
import {build} from './dist/build.js'
import {readControls} from './dist/profile.js'
import assert from 'node:assert/strict'
import {rays} from './mesh-rays.mjs'
const rand=random(0xe6947112)
const vertices=[],indices=[]
function triangle(a,b,c,material=20){
  for(const p of [a,b,c]){
    indices.push(vertices.length/12)
    vertices.push(...p,0,0,1,material,0,0,.8,.2,.05)
  }
}
function scene(){
  return {v:new Float32Array(vertices),i:new Uint32Array(indices),opaque:indices.length,emitters:[],depth:4}
}
const unit=v=>v.map(t=>t/Math.hypot(...v))
const plus=(a,b)=>a.map((v,j)=>v+b[j])
const delta=()=>[rand()-.5,rand()-.5,rand()-.5]
// Non-axis-aligned faces on either side of the origin.
for(let j=0;j<320;j++){
  const p=delta().map(t=>t*4)
  triangle(p,plus(p,delta()),plus(p,delta()))
}
let mesh=scene()
const dense=rayGrid(mesh,.0000001),full=rays(mesh)
let hits=0,probes=0
for(let j=0;j<3500;j++){
  let a=delta().map(x=>x*3.97)
  const d=j%9===0?[0,j%2?-1:1,0]:unit(delta()),L=rand()*6+.1
  const b=plus(a,d.map(x=>L*x))
  const hit=full(a,b)
  if(hit&&hit.t*L<=.0051)continue
  const t=dense.trace(...a,...d,L)
  assert(Math.abs(t-L*(hit?.t??1))<.00005,'grid miss on '+j)
  if(hit){assert(dense.face()>=0);hits++}
  else assert.equal(dense.face(),-1)
  probes++
}
assert(hits>750&&probes>3400)
// Two coplanar slats leave an eight millimetre gap inside a single cell.
vertices.length=indices.length=0
function panel(x,X,z,mat=20){
  const a=[x,0,z],b=[X,0,z],c=[x,2,z],d=[X,2,z]
  triangle(a,b,c,mat);triangle(b,c,d,mat)
}
panel(0,2,0)
panel(0,.996,1);panel(1.004,2,1)
panel(0,2,.75,348) // animated curtain
panel(0,2,.72,21)  // light source
// A moving net, pinsetter, ball, dew and opening petals must not
// leave their original silhouettes in the baked floor lighting.
for(const m of [796,797,798,799,901,902,903,905,914,915,916,917,920])panel(0,2,.64,m)
mesh=scene()
const g=rayGrid(mesh)
assert.equal(g.size,6)
assert.equal(g.trace(1,1,.05,0,0,1,2),2)
for(const x of [.994,1.006])assert(Math.abs(g.trace(x,1,.05,0,0,1,2)-.95)<1e-6)
assert.equal(g.trace(.4,1,.13,0,1,0,2),2)
assert.equal(g.trace(.5,1,.05,0,0,1,.1),.1)
assert.equal(g.trace(1,1,0,0,0,1,2),2)
assert.equal(g.trace(10,6,9,0,0,1,2),2)
assert.equal(readControls(new URLSearchParams('rays=-5')).rays,0)
assert.equal(readControls(new URLSearchParams('rays=1.5')).rays,1)
// A coloured shelf casts a shadow and returns a warmer spectrum.
vertices.length=indices.length=0
for(let x=0;x<2;x+=.125)panel(x,x+.125,0)
panel(0,1,.3)
const shelf=scene()
shelf.emitters.push({x:.45,y:1,z:1.75,energy:1,w:.18,h:.18})
const before=shelf.v.slice(),report={}
traceLighting(shelf,0)
assert.deepEqual(before,shelf.v)
traceLighting(shelf,.8,report)
assert(report.returns>0&&report.stops>0)
const rel=(k,c)=>shelf.v[k*12+9+c]/before[k*12+9+c]
assert(rel(8,1)<rel(92,1))
assert(rel(8,0)>rel(8,2))
console.log('Triangle test',probes,hits,'aperture, motion mask, shadow and diffuse colour passed')
for(const [kind,seed] of [['house',2592],['showroom',1996],['offices',15],['school',2592],['salon',0],['library',2592]]){
  const spec={choose:kind,id:13,seed,controls:{clutter:1,cleanliness:0,ornament:1}}
  const room=build(spec)
  const a=room.v.slice(),report={}
  traceLighting(room,.58,report)
  const b=room.v
  assert(report.rays>10000&&report.stops&&report.returns&&report.loss>0&&report.loss<.24,kind)
  assert(report.megabytes<68)
  let changed=0
  for(let k=0;k<a.length;k++){
    if(a[k]===b[k])continue
    changed++
    assert(k%12>=9&&Number.isFinite(b[k]))
    const gain=b[k]/a[k]
    assert(gain>=.47&&gain<=1.17,'lighting gain '+gain)
  }
  assert(changed>6000)
  if(kind==='house'||kind==='showroom'){
    const second=build({...spec,controls:{...spec.controls,rays:.58}})
    assert.deepEqual(second.v,b)
    assert.deepEqual(second.i,room.i)
    assert.deepEqual(second.banks,room.banks)
    assert.deepEqual(second.path,room.path)
  }
  console.log(kind,'probes',report.probes,'rays',report.rays,'returned',report.returns,'vertices',report.changed,'loss',report.loss.toFixed(5))
}
