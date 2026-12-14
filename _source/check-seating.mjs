import assert from 'node:assert/strict'
import {chairDesign,vintageChair} from './dist/chair.js'
import {finishMask,selectFinishes} from './dist/palette.js'
import {rays,sub} from './mesh-rays.mjs'
let count=0,vertices=0,contacts=0,traces=0,highest=0
const totals=new Map()
function measure(id,style,near,upside,state){
  const x=near?1.79:4.15,y=7.45
  const p={x,y,a:3.57,upside,variant:{style,width:state?.86:1,seed:state?4294967295:0,age:state}}
  const room={id,profile:{age:state,wear:state},path:[{x:0,y:0},{x:0,y:12}]}
  const {family,detail}=chairDesign(room,p)
  const tag=[id,style,family,detail,upside,state].join('/')
  assert.equal(detail,id===0?2:near||upside?1:0)
  const loc=(u,v,z)=>[u,v,upside?2.76-z:z]
  const points=[],indices=[],codes=new Set()
  let probes=0,low=Infinity,high=-Infinity,span=0
  function light(x,y,z,n){
    assert(Math.abs(Math.hypot(...n)-1)<1e-5)
    probes++
    const l=[.629+.31*n[0],.47+.217*n[1],.581+.21*n[2]]
    l.banks=[.021,.17,.312,.019]
    return Object.freeze(l)
  }
  function vert(q,n,m,u,v,l){
    assert(Math.abs(Math.hypot(...n)-1)<1e-5,tag)
    assert(l.every(x=>x>=0)&&l.banks.length===4&&l.banks.every(x=>x>=0&&x<=1),tag)
    assert(m>=510&&m<=519,tag)
    const z=upside?2.76-q[2]:q[2]
    low=Math.min(low,z);high=Math.max(high,z)
    span=Math.max(span,Math.hypot(q[0],q[1]))
    codes.add(m)
    points.push(...q,...n,m,u,v,...l)
    return points.length/12-1
  }
  const quad=(a,b,c,d)=>indices.push(a,b,c,b,d,c)
  vintageChair({room,p,loc,li:[.69,.67,.61],light,vert,quad})
  assert.equal(probes,6)
  assert(span<.399&&low>=0&&low<.01&&high>.76&&high<.995,tag+' bounds '+[span,low,high])
  const size=points.length/12
  const cap=detail===2?5750:detail?3250:2100
  assert(size<cap,tag+' '+size)
  if(id===0){
    assert.equal(family,'stack')
    for(const m of [510,511,514,515,516,517,518])assert(codes.has(m))
    assert(points[9]>points[10]*10,'lobby upholstery')
  }
  for(const s of [-1,1])for(const t of [-1,1]){
    const q=loc(s*.24,t*.25,0)
    let gap=Infinity
    for(let k=0;k<points.length;k+=12){
      if(Math.abs(points[k+2]-q[2])>.01)continue
      gap=Math.min(gap,Math.hypot(points[k]-q[0],points[k+1]-q[1]))
    }
    assert(gap<.043,tag+' foot detached from its shadow '+gap)
    contacts++
  }
  for(let k=0;k<indices.length;k+=3){
    const a=indices[k]*12,b=indices[k+1]*12,c=indices[k+2]*12
    assert(points[a+6]===points[b+6]&&points[b+6]===points[c+6],tag)
    const u=sub(points.slice(b,b+3),points.slice(a,a+3)),v=sub(points.slice(c,c+3),points.slice(a,a+3))
    const area=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])
    assert(area>1e-12,tag+' degenerate triangle '+[a,b,c,area])
  }
  const trace=rays({v:points,i:indices,opaque:indices.length})
  for(const s of [-1,0,1]){
    // The operator may see the seat from below on an inverted route.
    const hit=trace(loc(.132*s,.035,1.22),loc(.132*s,.035,.42))
    assert(hit&&hit.t>.873&&hit.t<1,tag+' seat '+JSON.stringify(hit))
    traces++
  }
  if(family==='shell')for(const x of [-.187,-.14,0,.14,.187])for(const y of [-.142,-.119,.119,.142]){
    const hit=trace(loc(x,y,.596),loc(x,y,.383))
    assert(hit?.m===519,tag+' visible frame on top '+[x,y,hit?.m])
    traces++
  }
  const key=family+' '+detail
  totals.set(key,Math.max(size,totals.get(key)||0))
  highest=Math.max(highest,high)
  vertices+=size;count++
  return points
}
for(const state of [0,1]){
  const red=measure(0,.66,true,false,state)
  assert.deepEqual(red,measure(0,.62,true,false,state))
  for(const style of [0,.193,.294,.34,.5,.534,.711,.789,.91,.929,1]){
    for(const near of [false,true])measure(13,style,near,false,state)
    measure(13,style,false,true,state)
  }
}
for(let m=510;m<=519;m++){
  const source=selectFinishes(finishMask([0,0,0,0,0,0,m]),'#version 300 es\n')
  assert(source.includes('NTW_OFFICE'))
}
console.log({count,vertices,contacts,traces,highest,peak:Object.fromEntries(totals)})
