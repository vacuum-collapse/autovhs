// Standalone stock can sit on any surface in generated offices. Exercise
// non-orthogonal viewpoints and dimensions as well as inverted piles.
import assert from 'node:assert/strict'
import {officeStock,officeSizes,officeBrief,settleContents} from './dist/contents.js'
import {recordsFixtures,recordsBay,recordsStock} from './dist/records.js'
import {classicRooms} from './dist/plan.js'
import {printUV,officeKinds} from './dist/printing.js'
import {signPainter} from './dist/lettering.js'
const up=[0,0,1]
const add=(a,b)=>a.map((v,i)=>v+b[i])
const sub=(a,b)=>a.map((v,i)=>v-b[i])
const scale=(a,s)=>a.map(v=>v*s)
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const unit=n=>Math.abs(dot(n,n)-1)<.01
const media=m=>m===600||m===601
function audit(origin,axes,fast=false){
  let n=0,probes=0,prints=0,digest=13697
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity]
  const ink=[]
  const light=(x,y,z,q)=>{
    probes++
    assert([x,y,z].every(Number.isFinite)&&unit(q))
    return Object.assign([.42,.51,.37],{banks:[.12,.13,.24,.31]})
  }
  function vert(p,q,m,u,v,l){
    if(fast)return n++
    assert([...p,...l,u,v,m].every(Number.isFinite)&&unit(q))
    if(media(m)){
      assert(u>0&&u<1&&v>0&&v<1&&l.banks?.length===4)
      prints++
      ink.push([u,v])
    }
    const a=sub(p,origin)
    if(m!==15)for(let k=0;k<3;k++){
      const t=dot(a,axes[k])
      min[k]=Math.min(min[k],t)
      max[k]=Math.max(max[k],t)
    }
    for(const t of [...p,m,u,v])digest=Math.imul(digest^Math.round(t*100000),16777619)>>>0
    return n++
  }
  function face(p,u,v,q,m,step,l){
    for(const a of [0,1])for(const b of [0,1])vert(add(p,add(scale(u,a),scale(v,b))),q,m,a,b,l)
  }
  function tube(p,q,r,m,col,k=8){
    const t=sub(q,p),length=Math.hypot(...t)
    assert(length>1e-6&&r>0&&Number.isFinite(r))
    const axis=scale(t,1/length)
    for(const c of [p,q])for(let i=0;i<3;i++){
      const pad=r*Math.sqrt(Math.max(0,1-dot(axes[i],axis)**2))
      const h=dot(sub(c,origin),axes[i])
      min[i]=Math.min(min[i],h-pad)
      max[i]=Math.max(max[i],h+pad)
    }
    n+=2*(1+k)
  }
  const quad=(...ids)=>assert(ids.length===4&&ids.every(i=>i>=0&&i<n))
  const letter=signPainter({vert,light,decals:[]})
  return {api:{light,vert,face,tube,quad,letter},bounds:()=>({min,max,n,probes,prints,digest,ink})}
}
const sizes=Object.keys(officeSizes)
const room={id:13,seed:2592,kind:'maze',profile:{family:34754,seed:64281,clutter:1,disorder:1,cleanliness:.28,age:.461,wear:.61,consistency:.71,material:'auto',ornament:.61}}
for(const name of classicRooms)assert(officeKinds.includes(name))
const peak={},errors={},origin=[1.82,-.71,1.121]
let examples=0,printed=0,expensive=0
for(const [i,kind] of sizes.entries())for(let j=0;j<12;j++){
  const a=i*.7+j*.339,tilt=j===1?Math.PI:j*.173
  const c=Math.cos(a),s=Math.sin(a),C=Math.cos(tilt),S=Math.sin(tilt)
  const axes=[[c,-s,0],[s*C,c*C,S],[-s*S,-c*S,C]]
  const [w,d,h]=officeSizes[kind].map((t,k)=>t*(.891+.061*((j+k)%4)))
  const item={kind,seed:i*17+j,x:origin[0],y:origin[1],z:origin[2],axes,w,d,h,shade:j%3===0?.011:0}
  const run=()=>{
    const check=audit(origin,axes)
    officeStock(room,check.api,[item])
    return check.bounds()
  }
  const {min,max,n,digest,prints,probes}=run()
  if(j===0)assert.equal(run().digest,digest)
  assert(n>0&&n<1150,kind+' vertices '+n)
  assert(probes>0&&probes<144)
  const expected=[w*.5,d*.5,h]
  const err=Math.max(-min[2],...max.map((v,k)=>v-expected[k]),-min[0]-expected[0],-min[1]-expected[1])
  errors[kind]=Math.max(errors[kind]||0,err)
  const hover=min[2]
  assert(hover<=.0018&&err<=.00185,kind+' bounds '+j)
  peak[kind]=Math.max(peak[kind]||0,n)
  expensive=Math.max(expensive,probes)
  printed+=prints
  examples++
}
const subjects=['transfer','memo','register','timecard']
for(const art of subjects){
  const axes=[[1,0,0],[0,1,0],up]
  const check=audit([0,0,0],axes)
  officeStock(room,check.api,[{kind:'form',x:0,y:0,seed:888,art}])
  const {ink}=check.bounds()
  assert.deepEqual(ink,[[0,1],[1,1],[0,0],[1,0]].map(([u,v])=>printUV(art,u,v)))
}
const jobs=['orders','registry','payroll','survey','dispatch','returns']
const unique=new Set()
for(const brief of jobs)for(let seed=0;seed<64;seed++){
  const prop={variant:{seed,brief}}
  assert.equal(officeBrief(room,prop),brief)
  assert.equal(officeBrief({...room,officeBrief:brief},{variant:{seed}}),brief)
  const contents=settleContents('desk',seed,1,.96,{brief})
  unique.add(contents.map(p=>p.art||p.kind).join(' '))
  assert(contents.length>=6)
}
assert(unique.size>231)
console.log({examples,printed,peak,expensive,jobs:unique.size})

const costs=[0,0,0],draws=[0,0,0],totals=[0,0,0]
let cases=0
for(let seed=0;seed<54;seed++){
  const options={x:origin[0],y:origin[1],z:origin[2],key:seed,w:[.82,.98,1.35][seed%3],
    levels:2+(seed%6),a:seed*.63,series:seed%5,timber:seed%2===0}
  const c=Math.cos(options.a),s=Math.sin(options.a),axes=[[c,-s,0],[s,c,0],up]
  const sample=recordsBay(room,options)
  assert.deepEqual(sample,recordsBay(room,options))
  const expected=recordsStock(sample,room.profile).total
  const counts=[]
  for(let lod=0;lod<3;lod++){
    const check=audit(origin,axes,seed%8!==0)
    const bay=recordsBay(room,{...options,lod})
    const result=recordsFixtures(room,check.api,[bay])
    assert.equal(result.count,expected)
    const {min,max,n,probes}=check.bounds()
    if(seed%8===0){
      assert(min[0]>=-.5*bay.w-.001&&max[0]<=.5*bay.w+.001)
      assert(min[1]>=-.14&&max[1]<=bay.d+.002)
      assert(min[2]>=-.001&&max[2]<=bay.h+.002)
    }
    costs[lod]=Math.max(costs[lod],n)
    draws[lod]=Math.max(draws[lod],probes)
    totals[lod]+=n
    counts.push(n)
    cases++
  }
  assert(counts[0]>counts[1]&&counts[1]>counts[2])
}
assert(costs[2]<350)
assert(totals[1]*1.65<totals[0]&&totals[2]*6<totals[0])
console.log({cases,peakVertices:costs,peakProbes:draws,totalVertices:totals})

