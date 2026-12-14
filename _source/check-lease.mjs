// The new floor plate and its passage are related but separate.
// Verify every open edge is real, including rooms off the filmed route,
// then sweep the much less orderly path left by the camera operator.
import assert from 'node:assert/strict'
import {random,classicRooms,plan,at} from './dist/plan.js'
import {roomProfile,readControls} from './dist/profile.js'
import {newLease,leaseWalk,leaseSpaces} from './dist/lease.js'
import {walkingLine} from './dist/footpath.js'
import {walker} from './dist/walker.js'
import {decisions} from './dist/decisions.js'
import {build} from './dist/build.js'
import {sectionSpec} from './dist/cue.js'
import {itinerary} from './dist/itinerary.js'
import {opening} from './dist/opening.js'
const {abs,min,max,sqrt}=Math
const n=+(process.argv[2]||80)
const ranges={}
let doors=0,steps=0,revisits=0,back=0,joins=0,passages=0,clear=99,actor=99,drifted=0
let low=0,greatest=0,shots=0,peak=0
const check=(x,y,walls)=>{
  let min2=900
  for(const a of walls){
    if(a.z>1.514||a.Z<.064)continue
    const u=max(0,x-a.X,a.x-x),v=max(0,y-a.Y,a.y-y)
    min2=min(min2,u*u+v*v)
  }
  return sqrt(min2)
}
const opt=s=>readControls(new URLSearchParams(s))
assert.deepEqual(opt('layout=bogus'),{})
assert.deepEqual(opt('layout=original'),{layout:'original'})
assert.deepEqual(opt('layout=linked'),{layout:'linked'})
for(const kind of classicRooms){
  const paths=new Set(),depths=new Set()
  const counts={}
  for(let seed=0;seed<n;seed++){
    const entry=(seed%15-7)*1.285
    const controls={density:seed%3===0?0:1,complexity:seed%7/6,drift:1,weirdness:seed%2,layout:'linked'}
    const profile=roomProfile(seed,13,kind,{},controls)
    const r=random(profile.seed^0x2148d39b)
    const first=r()
    const plate=newLease({kind,r,entry,profile})
    const t=leaseWalk(plate,r),layout=leaseSpaces(plate,r)
    const {cells,nx,edges,depth,route}=plate
    const tag=kind+' '+seed+' '+entry
    const found=new Set([route[0]])
    for(const cell of found){
      for(const q of edges)if(q.open){
        if(cell===q.a)found.add(q.b)
        if(cell===q.b)found.add(q.a)
      }
    }
    assert.equal(found.size,cells.length,tag+' unconnected cell')
    depths.add(+depth.toFixed(2))
    paths.add(nx+':'+route.join('-'))
    for(let i=1;i<route.length;i++){
      const delta=route[i]-route[i-1]
      assert(abs(delta)===1||abs(delta)===nx,tag+' crossing')
      const from=min(route[i-1],route[i]),to=max(route[i-1],route[i])
      const door=edges.find(q=>q.a===from&&q.b===to)
      assert(door?.open&&door.walked,tag+' on path')
      assert(check(door.x,door.y,layout.walls)>.579,tag+' centre of opening')
      doors++
    }
    for(const d of edges)if(!d.full&&!d.open)assert(check(d.x,d.y,layout.walls)<.01,tag+' partition')
    assert(t[0].y===0&&t.at(-1).y===depth)
    if(route.length>new Set(route).size)revisits++
    if(route.some((a,i)=>i>0&&a===route[i-1]-nx))back++
    passages++
    if(seed>=Math.ceil(n/3))continue
    const req={choose:kind,id:13,seed,entry,controls}
    const room=plan(req)
    assert(room.lease,tag)
    assert.deepEqual(room.lease.route,route,tag)
    if(room.ceiling)low++
    if(!seed){
      const quiet=plan({...req,controls:{...controls,clutter:0,material:'wood',density:0,ornament:1}})
      assert.deepEqual(quiet.lease,room.lease)
      assert.equal(plan({...req,controls:{...controls,layout:'original'}}).lease,undefined)
    }
    const moved=walkingLine(room,decisions(room,()=>{},false).marks)
    let change=0
    for(let s=.07;s<room.length;s+=.126){
      const [x,y]=moved(room,s),[u,v]=at(room,s)
      const gap=check(x,y,room.walls)
      clear=min(clear,gap)
      assert(gap>.434,tag+' at '+s+' gap '+gap)
      change=max(change,Math.hypot(u-x,v-y));steps++
    }
    if(change>.186)drifted++
    if(first<.52+.39*profile.complexity&&seed%6===0){
      const mixed=plan({...req,controls:{...controls,layout:undefined}})
      assert.deepEqual(mixed.lease,room.lease)
    }
    greatest=max(greatest,room.length);joins++
  }
  assert(paths.size>n*.64,kind+' routes '+paths.size)
  assert(depths.size>min(4,n*.17),kind+' depth '+depths.size)
  ranges[kind]=[paths.size,depths.size]
}
assert(drifted>joins*.58&&back>.164*passages&&revisits>.08*passages&&low>0)
console.log({ranges,passages,doors,back,revisits,joins,clear,greatest,steps,drifted,low})
for(const [kind,seed] of [['reception',2592],['columns',4],['narrow',0],['offices',2],['blind',6],['switchback',19]]){
  const controls={layout:'linked',drift:1,complexity:.77,ornament:1}
  const {first,choose}=opening(new URLSearchParams({start:kind,seed}),{})
  const story=itinerary(seed,first,choose,controls)
  const rooms=[]
  while(!rooms.length||rooms.at(-1).id<first+1){
    const req=sectionSpec(rooms.at(-1),first,story,seed,controls)
    const room=req.id===first&&['reception','columns','narrow'].includes(kind)?build({...req,compact:false}):plan(req)
    rooms.push(room)
  }
  const a=rooms[1]
  assert(a.kind===kind&&a.lease)
  if(a.v){
    peak=max(peak,a.v.length/12)
    assert(a.v.every(Number.isFinite)&&a.i.every(i=>i<a.v.length/12))
    assert(a.v.length/12<362000)
  }
  const walk=walker(seed,()=>{},first)
  let f,last
  for(let i=0;i<72*241;i++){
    f=walk.advance(1/72,rooms)
    if(f.id>first)break
    for(const k of ['x','y','z','yaw','pitch','zoom'])assert(Number.isFinite(f[k]),kind+' '+k)
    const gap=check(f.x,f.y,a.walls)
    actor=min(actor,gap)
    assert(gap>.326,kind+' at '+f.t+' gap '+gap)
    const c=a.ceiling
    if(c&&f.y>=c.y&&f.y<=c.Y&&f.x>=c.x&&f.x<=c.X)assert(f.z<c.z-.102,'headroom at '+f.t)
    if(last)assert(Math.hypot(f.x-last.x,f.y-last.y)<.173)
    last=f;shots++
  }
  assert.equal(f.id,first+1,kind+' must cross')
}
console.log({shots,actor,peak})
