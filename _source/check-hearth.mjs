// Run from the project root using node --expose-gc check-hearth.mjs.
// Probe the actual rendered surfaces in both orientations on both levels.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {finishMask,selectFinishes} from './dist/palette.js'
import {compress,halfBits} from './dist/payload.js'
import {rays} from './mesh-rays.mjs'
import {readFileSync} from 'node:fs'
import {isolated} from './offline-context.mjs'

import {plan} from './dist/plan.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
function spec(seed,start='salon',controls={}){
  controls={...controls,layout:'original'}
  const u=opening(new URLSearchParams({seed,start}),{})
  const next=itinerary(seed,u.first,u.choose,controls)
  const spec=id=>({id,seed,choose:next(id),part:next.part(id),controls})
  return {...spec(u.first),entry:plan(spec(u.first-1)).exit}
}
function centers(room){
  const c=room.custom
  if(room.kind==='salon')return [0,1].map(i=>({x:c.c-c.sign*c.half,y:c.hinge-c.run*(1-i)+c.L*.5,
    nx:c.sign,ny:0,z:0,key:room.id,clock:true,style:c.mantel}))
  return c.apartment.rooms.filter(q=>q.mantel).map(q=>{
    const a=q.mantel
    return {x:a.x-a.nx*a.d,y:a.y-a.ny*a.d,nx:a.nx,ny:a.ny,z:q.z,
      key:q.id,clock:q.density>.253&&q.damage<.68,style:c.apartment.home.sill}
  })
}

// An optional standalone HTML path compares worker geometry and lighting
// bytes against the installed ES modules for one scene from each family.
function offline(path){
  const html=readFileSync(path,'utf8')
  const src=JSON.parse(html.match(/^const offlineBuilder=(.*);$/m)[1])
  let posted
  const self={postMessage:(data,transfer)=>{posted=structuredClone(data,{transfer})}}
  isolated(src,{self,atob,Math,Float32Array,Uint32Array,Uint8Array})
  return request=>{
    posted=null
    self.onmessage({data:{...request,compact:true}})
    return posted
  }
}
const {max,hypot,sin,cos,PI:pi}=Math
const proof=process.argv[2]?offline(process.argv[2]):null
const copied=new Set()
let assigned=0,hearths=0,clocks=0,hits=0,raised=0,packed=0,peak=0,largest=0,peakFlat=0
const palettes=new Set()
function survey(room,a){
  const {v,i,opaque}=room
  const indices=[]
  const flat=room.kind==='enfilade',z=flat?.033:.037,h=flat?.747:.947
  const w=flat?.492:.609,s=flat?.731:1,top=flat?1.146:1.355
  const at=(u,d,z)=>[a.x-a.ny*u+a.nx*d,a.y+a.nx*u+a.ny*d,a.z+z]
  const eye=(u,H)=>at(u,.79,H)
  const back=(u,H)=>at(u,-.01,H)
  const context=room.kind+' '+room.id+' '+a.key+': '
  const extent=flat?.849:1.119
  let hand=0,stone=0,brick=0,casting=0
  for(let k=0;k<v.length;k+=12){
    const dx=v[k]-a.x,dy=v[k+1]-a.y,t=v[k+2]-a.z
    const u=-a.ny*dx+a.nx*dy,d=a.nx*dx+a.ny*dy
    const m=v[k+6],x=v[k+7],y=v[k+8]
    if(m<830||m>832||Math.abs(u)>1.21||d>1.41||d<-.09)continue
    assert(Math.abs(u)<=extent+.001&&t>=-.002&&t<top+.438&&d>-.023&&d<=(flat?.647:.661),
      context+'outside envelope '+[m,u,d,t])
    assigned++
    const norm=hypot(v[k+3],v[k+4],v[k+5])
    assert(norm>.997&&norm<1.002,context+'normal '+norm)
    if(m===830)stone++
    if(m===831)brick++
    if(m===832&&x>=-1.5)casting++
    if(m===832&&x< -1.5){
      const R=hypot(x+4,y)
      assert(R<.00001||Math.abs(R-1)<.00001)
      assert(Math.abs((x+4)*s*.116-u)<.000005)
      assert(Math.abs(y*s*.116+s*.238+top-t)<.000005)
      hand++
    }
  }
  assert(stone>166&&brick>=75&&casting>622,context+[stone,brick,casting])
  assert.equal(hand,a.clock?38:0,context+'clock coverage')
  for(let j=0;j<opaque;j+=3){
    const k=i[j]*12
    if(hypot(v[k]-a.x,v[k+1]-a.y)>1.84||v[k+2]>a.z+2.01)continue
    indices.push(i[j],i[j+1],i[j+2])
  }
  const fire=rays({v,i:indices,opaque:indices.length})
  const probe=(x,Z,m,l,r)=>{
    const hit=fire(eye(x,Z),back(x,Z))
    const d=.79-(hit?.t??1)*.8
    assert(hit&&hit.m===m&&d>=l&&d<=r,context+'probe '+[x,Z,m]+' got '+[hit?.m,d])
    hits++
  }
  // An opaque front can appear black in a dim room. The centre has to
  // be more than a quarter metre behind the front of the side cheeks.
  for(let j=-5;j<=5;j++){
    probe(.059*j*w,z+.542*h,832,.077,.171)
    probe(j*.038,z+h+.027,832,.398,.449)
    probe(j*.039,z+.198,832,.483,.532)
  }
  for(const side of [-1,1]){
    for(let i=0;i<5;i++){
      probe(side*w*.879,z+(.48+.064*i)*h,831,.226,.375)
      probe(side*(flat?.674:.832),.39+i*.079,830,.381,.541)
    }
  }
  if(a.clock){
    clocks++
    const Z=top+.238*s
    for(let i=0;i<12;i++){
      const angle=i*pi/6
      probe(.092*s*sin(angle),Z+.092*s*cos(angle),832,.32,.368)
    }
  }
  if(a.z>.1)raised++
  palettes.add(Math.floor(a.style*5))
  largest=max(largest,stone+brick+casting+hand)
  hearths++
}
const cases=[
  [2592,'salon',{}],
  [2563,'enfilade',{}],
  [2588,'enfilade',{}],
  [2594,'enfilade',{}],
  [2599,'enfilade',{}],
  [2587,'salon',{complexity:1,ornament:1,density:1,clutter:1}],
  [2582,'salon',{wear:1,cleanliness:0,density:0}]]
for(const [seed,start,controls] of cases){
  const request=spec(seed,start,controls)
  const room=build(request),n=room.v.length/12
  console.log({seed,start,n})
  assert(room.i.length%3===0&&room.i.every(i=>i<n))
  const marker=start==='enfilade'?'NTW_FLAT':'NTW_SALON'
  assert(selectFinishes(finishMask(room.v),'#version 300 es\n').includes('#define '+marker))
  const anchors=centers(room)
  assert(anchors.length>0)
  for(const a of anchors)survey(room,a)
  const v=room.v
  compress(room)
  const f=new Float32Array(room.v.buffer),h=new Uint16Array(room.v.buffer)
  for(let k=0;k<n;k++){
    const m=v[k*12+6]
    if(m<830||m>832)continue
    assert.equal(h[k*16+15],halfBits(m))
    assert.equal(f[k*8+4],v[k*12+7])
    assert.equal(f[k*8+5],v[k*12+8])
    packed++
  }
  if(proof&&!copied.has(start)){
    const packedRoom=proof(request)
    assert(packedRoom.packed)
    for(const field of ['v','i','banks','runs']){
      const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)
      assert.equal(Buffer.compare(bytes(room[field]),bytes(packedRoom[field])),0,
        start+' standalone worker '+field)
    }
    copied.add(start)
  }
  if(start==='salon')peak=max(n,peak)
  else peakFlat=max(n,peakFlat)
  globalThis.gc?.()
}
assert.equal(assigned,packed)
if(proof)assert.equal(copied.size,2)
assert(hearths>18&&clocks>9&&raised>=3&&palettes.size===5)
assert(peak<321000&&peakFlat<640000&&largest<7300)
console.log({hearths,clocks,raised,hits,packed,palettes:palettes.size,peak,peakFlat,largest,copied:copied.size})

