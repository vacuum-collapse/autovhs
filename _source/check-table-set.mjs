// Run node check-table-set.mjs [--mesh]. Exercise all three portable
// sets on the original and the linked floor dimensions.
import assert from 'node:assert/strict'
import {tableSetPlan,tableSet,tableSetHulls} from './dist/table-set.js'
import {signPainter} from './dist/lettering.js'
const unit=a=>a.map(v=>v/Math.hypot(...a))
const cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X]
const diff=(a,b)=>a.map((v,i)=>v-b[i])
const upper=[0,0,1]
const collar=[380,381,382,383,385,386,387]
function sample(prop,room){
  const vertices=[],materials=[],decals=[],underside=[]
  const tag=prop.variant.seed+' / '+prop.a
  const C=Math.cos(prop.a),S=Math.sin(prop.a)
  const plan=tableSetPlan(room,prop),tv=plan.tv
  const D=Math.cos(tv.yaw),F=Math.sin(tv.yaw)
  const counts={}
  let minZ=20,maxZ=0,probes=0,tris=0,dist=0,height=0,pan=0,ghost=0
  let hash=0xd4e21219
  function vert(q,n,m,u,v,l){
    assert([...q,...n,...l,u,v,m].every(Number.isFinite),tag+' nonfinite '+m)
    assert(Math.abs(Math.hypot(...n)-1)<.001,tag+' normal '+m)
    if(l.banks)assert(l.banks.length===4&&l.banks.every(x=>x>=0&&x<=1))
    const dx=q[0]-prop.x,dy=q[1]-prop.y
    const x=C*dx-S*dy,y=C*dy+S*dx,z=q[2]
    minZ=Math.min(minZ,z)
    maxZ=Math.max(maxZ,z)
    if(m!==15)dist=Math.max(dist,Math.hypot(x,y))
    if(m===748){
      const U=D*(x-tv.centre[0])-F*(y-tv.centre[1])
      const V=D*(y-tv.centre[1])+F*(x-tv.centre[0])
      const W=z-plan.top-tv.z
      const a=2*(U-tv.x)/tv.width,b=2*W/tv.height
      assert(Math.abs(V+tv.lens-tv.bulge*a*a-tv.sag*b*b)<1e-8,tag+' curvature')
      assert.equal(tv.ghost,u>1.5)
      assert(0<=v&&v<=1)
      if(u>1.5)ghost++
      pan=Math.max(pan,Math.abs(a))
      height=Math.max(height,Math.abs(b))
    }
    if(collar.includes(m)){
      assert(z>plan.top-1e-7,tag+' unsupported '+m)
      assert(Math.hypot(x-plan.pot.x,y-plan.pot.y)<.42*plan.pot.scale+.00001)
    }
    for(const t of [...q,...l,m,u,v])hash=Math.imul(hash^Math.round(t*65536),0x1000193)>>>0
    counts[m]=(counts[m]||0)+1
    materials.push(m)
    return vertices.push(q)-1
  }
  function triangle(i,j,k){
    const a=vertices[i],b=vertices[j],c=vertices[k]
    assert(a&&b&&c,tag+' index')
    const m=materials[i]
    if(m>=748&&m<=751||m>=520&&m<=527){
      assert(Math.hypot(...cross(diff(b,a),diff(c,a)))>1e-12,tag+' zero area '+m)
    }
    if(m===749&&[a,b,c].every(p=>p[2]<=plan.top+.015))underside.push([a,b,c])
    tris++
  }
  function quad(a,b,c,d){triangle(a,b,c);triangle(b,d,c)}
  function face(p,u,v,n,m,scale,l){
    assert.equal(m,15)
    assert(l[0]<0&&l[1]>0&&Math.abs(l[2])<=1&&!l.banks)
    // Only the turned knobs, plant and cable coil use elliptical contacts.
    if(l[2]<0)assert([-.61,-.123,-.43,-.503].includes(l[2]))
    for(let i=0;i<4;i++)vert(p.map((q,j)=>q+u[j]*(i%2)+v[j]*(i>>1)),n,m,i%2,i>>1,l)
    tris+=2
  }
  function tube(a,b,r,m,c,k){
    const t=unit(diff(b,a)),u=unit(cross(Math.abs(t[2])>.94?[1,0,0]:upper,t)),v=cross(t,u)
    for(let i=0;i<=k;i++){
      const n=u.map((x,j)=>Math.cos(2*Math.PI*i/k)*x+Math.sin(2*Math.PI*i/k)*v[j])
      const id=vert(a.map((x,j)=>x+n[j]*r),n,m,i/k,0,c)
      vert(b.map((x,j)=>x+n[j]*r),n,m,i/k,1,c)
      if(i)quad(id-2,id-1,id,id+1)
    }
  }
  function light(x,y,z,n){
    probes++
    assert([x,y,z,...n].every(Number.isFinite))
    return Object.assign([.41,.349,.271],{banks:[.12,.154,.335,.16]})
  }
  const api={vert,quad,face,tube,light,letter:signPainter({light,vert,decals})}
  tableSet(room,api,prop)
  // Catch stranded rear pads on a tapered tube cover. Measure the
  // tray next to each pad, where the pad itself cannot hide a gap.
  function surfaces(x,y){
    const u=tv.centre[0]+x*D+y*F,v=tv.centre[1]+y*D-x*F
    const a=prop.x+C*u+S*v,b=prop.y+C*v-S*u
    const levels=[]
    for(const [p,q,r] of underside){
      const U=diff(q,p),V=diff(r,p),det=U[0]*V[1]-U[1]*V[0]
      if(Math.abs(det)<1e-10)continue
      const i=((a-p[0])*V[1]-(b-p[1])*V[0])/det
      const j=((b-p[1])*U[0]-(a-p[0])*U[1])/det
      if(i>=-1e-6&&j>=-1e-6&&i+j<1.000001)levels.push(p[2]+U[2]*i+V[2]*j-plan.top)
    }
    return levels
  }
  for(const s of [-1,1])for(const k of [-1,1]){
    const x=s*tv.w*.349,y=k*tv.d*.329
    const foot=surfaces(x,y),base=surfaces(x,y-k*.0165)
    assert(foot.some(h=>Math.abs(h)<.00001),tag+' hovering foot')
    assert(base.some(h=>h>.006&&h<=.01221),tag+' missing chassis')
  }
  assert(minZ>=-1e-7&&minZ<1e-7&&maxZ<1.38)
  assert(dist<.837,tag+' radius '+dist)
  assert(counts[748]>65&&counts[749]>221&&counts[750])
  assert(counts[385]||counts[386])
  assert.equal(!!counts[751],tv.dial)
  assert.equal(tv.ghost,ghost>0)
  assert(Math.abs(pan-1)<.00001&&Math.abs(height-1)<.00001)
  assert(decals.length%6===0&&decals.length>8)
  return {hash,vertices:vertices.length,triangles:tris+decals.length/3,probes,dist}
}
const fixtures=new Set(),meshes=[]
let nearest=Infinity,margin=Infinity,legacy=0
for(let seed=0;seed<8192;seed++){
  const variant={seed,width:.86+.14*((seed*43)%137)/136,fullness:(seed%4)/3,
    age:(seed%7)/6,style:(seed%12)/11}
  const prop={x:-.413,y:5.287,a:seed*1.95317,variant,type:'sideboard'}
  const profile={age:variant.age,clutter:variant.fullness,weirdness:(seed%6)/5,disorder:(seed%2)}
  const room={profile,path:[{x:0,y:0},{x:0,y:12}]}
  const plan=tableSetPlan(room,prop),t=plan.tv,p=plan.pot
  const [cabinet,shroud]=tableSetHulls(room,prop)
  const receiver=shroud[0]
  assert.equal(cabinet[6],plan.top)
  assert(shroud[5]>plan.top&&shroud[6]<plan.top+t.h)
  assert.equal(receiver.a,prop.a+t.yaw)
  const a=receiver.x-prop.x,b=receiver.y-prop.y
  assert(Math.abs(a*Math.cos(prop.a)-b*Math.sin(prop.a)-t.centre[0])<1e-10)
  assert(Math.abs(a*Math.sin(prop.a)+b*Math.cos(prop.a)-t.centre[1])<1e-10)
  const cos=Math.abs(Math.cos(t.yaw)),sin=Math.abs(Math.sin(t.yaw))
  const reach=plan.side*t.centre[0]+cos*t.w*.5+sin*(t.d*.5+.0134)
  const back=Math.abs(t.centre[1])+sin*t.w*.5+cos*(t.d*.5+.0134)
  nearest=Math.min(nearest,plan.side*p.x-.42*p.scale-reach)
  margin=Math.min(margin,.288-back,plan.half+.013-Math.abs(p.x)-.139*p.scale)
  assert.equal(2*plan.half,1.344*variant.width)
  assert(Math.abs(plan.top-(.55+.19*(((Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)+.043))<1e-12)
  legacy++
  if(plan.remote){
    const {x,y,angle}=plan.handset
    const a=Math.abs(Math.sin(angle)),b=Math.abs(Math.cos(angle))
    const dx=.0235*b+.071*a,dy=.071*b+.0235*a
    assert(.288+y>dy+.017&&Math.abs(x)+dx<plan.half-.019)
    assert(y+dy+.01<p.y-.139*p.scale&&Math.abs(x)-dx>.203)
  }
  if(t.dial)assert(!t.ghost&&!plan.remote)
  if(profile.weirdness===0)assert(!t.ghost)
  if(variant.fullness===0)assert(!plan.remote)
  if(!t.carry)assert(plan.cable)
  const id=[t.kind,+t.ghost,+plan.remote,+plan.cable,p.kind,plan.side].join('-')
  if(fixtures.has(id))continue
  fixtures.add(id)
  const near=sample(prop,room)
  const far=sample(prop,{...room,path:[{x:12,y:0},{x:12,y:12}]})
  assert.deepEqual(near,sample(prop,room))
  assert(near.vertices>far.vertices)
  assert(near.probes<=50&&far.probes<=50)
  assert(near.vertices<5900&&far.vertices<2450)
  meshes.push({id,close:near.vertices,far:far.vertices,triangles:near.triangles,
    lights:near.probes,radius:+near.dist.toFixed(3)})
}
console.table(meshes.filter(m=>m.id.endsWith('-spider-1')))
console.log({examples:meshes.length})
for(const field of ['close','far','triangles','lights','radius']){
  const values=meshes.map(m=>m[field])
  console.log(field,Math.min(...values),Math.max(...values))
}
console.log({legacy,nearest,margin})
assert(nearest>.0187&&margin>.008)
assert(fixtures.size>=42)
if(process.argv.includes('--mesh')){
  const {lightPlan}=await import('./dist/fittings.js')
  const {build}=await import('./dist/build.js')
  const {opening}=await import('./dist/opening.js')
  const {itinerary}=await import('./dist/itinerary.js')
  const {selectFinishes}=await import('./dist/palette.js')
  for(const [seed,controls] of [[9,{layout:'original',zoom:1}],[2,{layout:'linked',density:1,mixedness:1,decoherence:.4,clutter:.88,disorder:.83,ornament:.8}]]){
    const {first,choose}=opening(new URLSearchParams({seed,start:'reception'}),{})
    const next=itinerary(seed,first,choose,controls)
    const previous=lightPlan({id:first-1,seed,entry:0,choose:next(first-1),part:next.part(first-1),controls}).room
    const spec={id:first,seed,entry:previous.exit,choose:next(first),controls,
      last:previous.kind,chairCount:previous.chairCount||0,part:next.part(first)}
    const expected=lightPlan(spec).room
    const room=build(spec)
    assert.deepEqual(room.path,expected.path)
    assert.deepEqual(room.props,expected.props)
    assert.deepEqual(room.lights,expected.lights)
    assert.deepEqual(room.emitters,expected.emitters)
    const flags=selectFinishes(room.finishes,'#version 300 es\n')
    assert(flags.includes('NTW_OFFICE')&&flags.includes('NTW_PLANTS'))
    let display=0
    for(let i=0;i<room.v.length;i+=12)if(room.v[i+6]===748)display++
    assert(display>65)
    console.log({seed,display,vertices:room.v.length/12})
  }
}
