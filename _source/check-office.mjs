import assert from 'node:assert/strict'
import {deskTelephone,officeStation,unpluggedJack} from './dist/office.js'
import {signPainter} from './dist/lettering.js'
let meshes=0,vertices=0
function measure(draw){
  const pos=[],materials=[],ids=[],decals=[],codes={}
  const low=[Infinity,Infinity,Infinity],high=low.map(x=>-x)
  let probes=0,energy=0,reach=0
  function unit(n){
    assert(Math.abs(Math.hypot(...n)-1)<1e-5,'normal '+n)
  }
  function vert(p,n,m,u,v,l){
    assert([...p,m,u,v,...l].every(Number.isFinite))
    unit(n)
    if(m!==15){
      assert(l.every(x=>x>=0))
      if(m!==129&&m!==21&&m!==51)assert(l.banks?.length===4&&l.banks.every(x=>x>=0&&x<=1))
      for(let j=0;j<3;j++){
        low[j]=Math.min(low[j],p[j]);high[j]=Math.max(high[j],p[j])
      }
      reach=Math.max(reach,Math.hypot(p[0],p[1]))
    }
    energy+=l[1]
    codes[m]=(codes[m]||0)+1
    pos.push(...p)
    materials.push(m)
    return pos.length/3-1
  }
  function quad(a,b,c,d){ids.push(a,b,c,b,d,c)}
  function face(p,u,v,n,m,step,l){
    assert(Math.hypot(...u)<=step&&Math.hypot(...v)<=step)
    let id
    for(let i=0;i<4;i++)id=vert(p.map((q,k)=>q+u[k]*(i%2)+v[k]*(i>>1)),n,m,i%2,i>>1,l)
    quad(id-3,id-2,id-1,id)
  }
  function light(x,y,z,n){
    unit(n)
    probes++
    const l=[.51+.114*n[0],.613+.203*n[1],.615+.186*n[2]]
    l.banks=[.057,.44,.03,.35]
    return l
  }
  const api={light,vert,quad,face,at:p=>p,dir:n=>n,letter:signPainter({light,vert,decals})}
  draw(api)
  const count=pos.length/3
  for(const a of [ids,decals])assert(a.every(i=>Number.isInteger(i)&&i>=0&&i<count))
  for(let i=0;i<ids.length;i+=3){
    assert.equal(materials[ids[i]],materials[ids[i+1]],'mixed triangle')
    assert.equal(materials[ids[i]],materials[ids[i+2]],'mixed triangle')
  }
  vertices+=count
  meshes++
  return {low,high,reach,codes,count,probes,energy,pos}
}

import {build} from './dist/build.js'
import {plan} from './dist/plan.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {fullLens} from './test-telephoto.mjs'
import {readControls} from './dist/profile.js'
import {finishMask,selectFinishes} from './dist/palette.js'
import {rays,dot,sub} from './mesh-rays.mjs'

for(const detail of [false,true])for(const hung of [false,true]){
  const draw=api=>deskTelephone(api,{hung,detail,onHook:!hung})
  const q=measure(draw)
  assert.deepEqual(q,measure(draw))
  assert.equal(q.codes[423],8)
  assert.equal(q.codes[428],4)
  assert.equal(q.codes[51]||0,hung?0:4)
  assert(q.reach<.332&&q.count<5400)
  assert(q.low[2]>=(hung?.403:.809)&&q.high[2]<=1.002)
}
const lead=measure(api=>unpluggedJack(api,0,0))
assert(lead.low[2]>=0&&lead.high[2]<.825&&lead.count<2900)
assert(lead.low[0]>.06&&lead.high[0]<.697)
assert(lead.low[1]>-.546&&lead.high[1]<.268)
for(const level of [0,1,2])for(const lit of [false,true])for(const shade of [0,.24,.5,.75,1]){
  const options={level,shade,lit,disorder:1}
  const run=age=>measure(api=>officeStation(api,0,0,0,0,{...options,age}))
  const q=run(0),aged=run(1)
  assert.deepEqual(q.pos,aged.pos)
  assert(aged.energy<q.energy&&q.codes[424]>24&&q.codes[427]>=40)
  assert.equal(q.codes[426],level?101*4:132)
  assert.equal(q.codes[21]||0,lit?8:0)
  assert(q.count<=[780,1420,3600][level])
  assert(q.low[0]>-.27&&q.high[0]<.392)
  assert(q.low[1]>-.25&&q.high[1]<.409)
  assert(q.low[2]>-.0001&&q.high[2]<.492)
}

function deck(start,seed,suffix=''){
  const query=new URLSearchParams('start='+start+'&seed='+seed+'&'+suffix)
  const controls=readControls(query)
  const {first,choose}=opening(query,{})
  const select=itinerary(seed,first,choose,controls)
  const rooms=[]
  let spec
  for(let id=first-1;id<=first+1;id++){
    const prev=rooms.at(-1),q={id,seed,choose:select(id),entry:prev?.exit||0,last:prev?.kind,
      chairCount:prev?.chairCount||0,controls,part:select.part(id)}
    rooms.push(plan(q))
    if(id===first)spec=q
  }
  return {first,spec,rooms}
}

const materialMask=m=>selectFinishes(finishMask([0,0,0,0,0,0,m]),'#version 300 es\n')
assert(!materialMask(0).includes('NTW_EQUIPMENT'))
for(let i=420;i<440;i++)assert(materialMask(i).includes('NTW_EQUIPMENT'))
assert.deepEqual(deck('cubicles',2592).spec,deck('phone',2592).spec)
let visits=0
for(let seed=0;seed<256;seed++){
  const first=plan({id:2,seed})
  assert.equal(first.kind,'cubicles')
  assert.deepEqual(first.custom.stops.map(q=>q.type),['ring','phone'])
  const late=plan({id:51,choose:'cubicles',seed})
  if(late.custom.extension){
    visits++
    assert(!late.custom.passBy)
    assert.equal(late.custom.stops.at(-1).type,'extension')
  }
}
assert(visits>18&&visits<70)
let walks=0,frames=0,peak=0,hits=0,clearance=Infinity
const sides=new Set()
function run(seed,mild,start,suffix='',meshed=false,approach=false){
  globalThis.matchMedia=()=>({matches:mild})
  const {first,spec,rooms}=deck(start,seed,suffix)
  const room=rooms[1],ext=start==='extension'
  assert.equal(room.kind,'cubicles')
  const label=[start,seed,mild,suffix].join(' ')
  const {extension,sign,stations}=room.custom
  let trace
  if(meshed){
    const geometry=build(spec)
    trace=rays(geometry)
    let count=0
    for(let i=6;i<geometry.v.length;i+=12){
      const m=geometry.v[i]
      if(m===424&&geometry.v[i+1]>=4)count++
    }
    assert.equal(count,ext?221:0)
    peak=Math.max(peak,geometry.v.length/12)
    assert(geometry.v.length/12<220000,label+' exceeded cubicle geometry budget')
  }
  const cue=[],time=[]
  let t=0
  const camera=fullLens(seed,(key,info)=>{
    if(key!=='route')return
    cue.push(info.kind)
    time.push(t)
  },first,approach)
  const stop=room.custom.stops.find(q=>q.type==='extension')
  if(ext){
    assert(extension&&!room.custom.passBy)
    const seat=stations.filter(q=>q.extension)
    assert.equal(seat.length,1)
    assert(seat[0].screen&&seat[0].lit&&seat[0].empty)
    assert.equal(seat[0].side*sign,extension.side)
    sides.add(extension.side)
  }
  let read=0,passed=false
  for(let frame=0;frame<72*126;frame++){
    t+=1/72
    const f=camera.advance(1/72,rooms)
    frames++
    if(f.id!==first){passed=true;break}
    if(!ext||f.action!=='extension')continue
    for(const seat of stations){
      const side=sign*seat.side
      const x=(f.x-room.custom.center-sign*seat.u)*side,y=Math.abs(f.y-seat.y)
      const table=Math.hypot(Math.max(-x-.041,x-.725,0),Math.max(y-seat.size*.5,0))
      const panel=Math.hypot(Math.max(-x-.041,x-1.48,0),Math.max(0,Math.abs(y-seat.size*.5)-.041))
      const chair=seat.empty?100:Math.hypot(x-1.075,y)-.416
      clearance=Math.min(clearance,table,panel,chair)
      assert(clearance>.27,label+' seat or partition clearance '+clearance)
    }
    if(f.speed>.16||f.encounter<.92||f.encounter>2.91)continue
    const eye=[f.x,f.y,f.z],goal=[stop.atX,stop.atY,stop.z],delta=sub(goal,eye)
    const look=[Math.cos(f.pitch)*Math.sin(f.yaw),Math.cos(f.pitch)*Math.cos(f.yaw),Math.sin(f.pitch)]
    assert(dot(delta,look)>.96*Math.hypot(...delta),label+' turned away from the screen')
    assert(f.zoom>1.16)
    if(trace&&read%24===0){
      const target=[goal[0]-.077*extension.side,goal[1],goal[2]]
      assert.equal(trace(eye,target)?.m,424,label+' monitor obstructed')
      hits++
    }
    read++
  }
  assert(passed,label+' never exited')
  assert.equal(cue.filter(k=>k==='extension').length,ext?1:0)
  if(ext){
    assert(read>=90,label+' insufficient held frames '+read)
    assert(cue.indexOf('phone')>cue.indexOf('ring')&&cue.indexOf('extension')>cue.indexOf('phone'))
  }else assert.deepEqual(cue,['ring','phone','callback'])
  if(seed===2592&&!suffix&&!mild&&!approach){
    const expected=ext?[11.99,23.89,34.14,42.74]:[11.63,23.60,33.69]
    assert.equal(time.length,expected.length)
    expected.forEach((v,i)=>assert(Math.abs(time[i]-v)<.04,label+' cue '+cue[i]+' at '+time[i]))
  }
  walks++
}
run(2592,false,'phone')
run(2592,false,'extension','',true)
run(35,false,'extension','density=1&clutter=1&age=1&wear=1&cleanliness=0&disorder=1',true)
run(196,false,'phone','density=1&clutter=1&complexity=1&decoherence=1',true)
for(const seed of [0,1,8,35,79,2592,11993,4294967295]){
  run(seed,true,'extension','cleanliness=1&clutter=0&age=0&wear=0')
  run(seed,false,'extension','density=1&disorder=1',false,true)
}
assert.equal(sides.size,2)
delete globalThis.matchMedia
console.log({meshes,vertices,walks,frames,visits,peak,hits,clearance})
