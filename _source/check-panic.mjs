import assert from 'node:assert/strict'
import {flightClock,passageCue} from './dist/flight.js'
import {walker} from './dist/walker.js'
import {opening} from './dist/opening.js'
import {sectionSpec,cuePosition} from './dist/cue.js'
import {itinerary} from './dist/itinerary.js'
import {lightPlan} from './dist/fittings.js'
import {transport} from './dist/transport.js'
import {readControls} from './dist/profile.js'
import {flightLine} from './dist/flight-path.js'
import {at,plan,classicRooms} from './dist/plan.js'

const {abs,min,max,hypot}=Math
const make=s=>readControls(new URLSearchParams(s))
assert.deepEqual(make('runAt=-8&panic=.23'),{panic:.23,runAt:0})
assert.deepEqual(make('runAt=601&panic=0'),{panic:0,runAt:600})
assert.deepEqual(make('runAt=bad&panic=invalid'),{})
assert.deepEqual(make('runAt=&panic=6'),{panic:1})

// Uniform tape clock, independent of room progression or picture cadence.
let seconds=0,count=0,glances=0,checks=0
for(let seed=0;seed<64;seed++){
  const live=flightClock(seed),silent=flightClock(seed)
  let start,finish,prev,looking=false
  for(let i=0;i<1800*4;i++){
    const t=i*.25,f=live.move(t,{})
    assert.equal(silent.move(t,{panic:0,runAt:5}),null)
    if(!f){prev=undefined;continue}
    if(!prev){
      if(finish==null)assert(t>=169&&t<=377.25)
      else assert(t-finish>=306&&t-finish<=552)
      count++
      start=t-f.age
      finish=start+f.span
      seconds+=f.span
      assert(f.span>=51.4&&f.span<=68.2)
      looking=false
    }
    if(abs(f.scan)>.18&&!looking)glances++
    if(abs(f.scan)>1.24&&abs(prev?.scan||0)<=1.24)checks++
    prev=f
    looking=abs(f.scan)>.18
    assert(f.amount>=0&&f.amount<=1&&f.pace>2.7&&f.pace<5)
  }
}
assert(seconds/count>57&&seconds/count<63)
assert(glances/count>8&&glances/count<21&&checks/count>1)
console.log('automatic',{count,seconds,glances,checks})

let offset=0,pushCount=0,probeCount=0,minWall=10
const sides=new Set(),finishes=new Set()
for(let n=0;n<180; n++){
  const seed=Math.imul(n+1,0x183bc71)>>>0
  const room=plan({id:13,seed,choose:classicRooms[n%classicRooms.length],
    controls:{density:n%2,complexity:n%3?.88:.21,layout:n%4<2?'linked':'original'}})
  const flight=flightLine(room)
  assert(flight,room.kind)
  // Contact positions must be real wall planes, with clearance along the
  // wall on both sides. A sill or a suspended fixture cannot take a palm.
  let previous=-20
  for(const p of flight.pushes){
    const [x,y]=flight(room,p.s),d=hypot(x-p.x,y-p.y)
    assert(d>=.469&&d<=.656)
    assert(p.s-previous>=7.82)
    previous=p.s
    const face=room.walls.find(a=>p.z>a.z&&p.z<a.Z&&(
      ((abs(a.x-p.x)<.001||abs(a.X-p.x)<.001)&&p.y>=a.y+.38&&p.y<=a.Y-.38)||
      ((abs(a.y-p.y)<.001||abs(a.Y-p.y)<.001)&&p.x>=a.x+.38&&p.x<=a.X-.38)))
    assert(face,'unsupported push')
    const [u,v]=flight(room,p.s+1.79)
    assert(hypot(u-p.x,v-p.y)>1.13)
    sides.add(p.side);finishes.add(p.material);pushCount++
  }
  for(let s=0;s<room.length;s+=.126){
    const [x,y]=flight(room,s),[a,b]=at(room,s)
    offset=max(offset,hypot(x-a,y-b))
    for(const o of room.walls){
      if(o.z>=1.519||o.Z<=.1)continue
      const d=hypot(max(o.x-x,x-o.X,0),max(o.y-y,y-o.Y,0))
      minWall=min(minWall,d)
      assert(d>.336,JSON.stringify({seed,kind:room.kind,s,x,y,o,d}))
    }
    probeCount++
  }
}
assert(offset>1&&pushCount>30&&sides.size===2)
console.log('lines',{probeCount,pushCount,offset,minWall,sides,finishes})

// Play and seek through the same multi-room sprint. Irregular display
// cadence must not change a landing, a glance, an impact or the recovery.
function tape(name,seed,query){
  const controls=make(query)
  const {first,choose}=opening(new URLSearchParams({seed,start:name}),{})
  const story=itinerary(seed,first,choose,controls)
  const sounds=[]
  const w=walker(seed,(key,data)=>sounds.push([key,data?.kind]),first)
  const request=a=>sectionSpec(a,first,story,seed,controls)
  const fill=(rooms,id)=>{
    while(rooms.length&&rooms[0].id<id-2)rooms.shift()
    while(!rooms.length||rooms.at(-1).id<id+2)rooms.push(lightPlan(request(rooms.at(-1))).room)
  }
  return {first,w,sounds,request,fill}
}
const seed=16,name='switchback',query='layout=original&panic=1&zoom=1'
const {w,first,fill,sounds}=tape(name,seed,query)
const rooms=[],contacts=[],passages=new Set(),pictures=new Map(),lateral=[]
let f,sprint=0,metres=0,peak=0,onset,ending,prior,side=0,cross=0
for(let i=1;i<=72*72;i++){
  fill(rooms,f?.id??first)
  prior=f
  f=w.advance(1/72,rooms)
  if(i%72===0)pictures.set(i/72,f)
  if(f.panicAge<0)continue
  if(onset==null)onset=f.t
  ending=f.t
  if(f.panicAge>1.3)assert(abs(f.zoom-1)<.01)
  if(f.action)assert(passageCue({type:f.action}),f.action)
  if(f.speed>3)sprint++
  if(f.pushTime===0){
    contacts.push([f.t,f.pushSide])
    assert(hypot(f.x-f.pushX,f.y-f.pushY)<=.727)
    assert(f.pushZ>=1.074&&f.pushZ<1.39)
  }
  if(f.id===prior.id)assert(hypot(f.x-prior.x,f.y-prior.y,f.z-prior.z)<.13)
  passages.add(f.id)
  metres+=f.speed/72
  peak=max(peak,f.speed)
  if(f.kind===name){
    const a=rooms.find(w=>w.id===f.id)
    const [x,y]=at(a,f.progress),[u,v]=at(a,f.progress+.2)
    const d=((f.x-x)*(v-y)-(f.y-y)*(u-x))/.2
    if(abs(d)>.34){
      if(side&&Math.sign(d)!==side)cross++
      side=Math.sign(d)
    }
    lateral.push(d)
  }
}
assert(abs(onset-5)<.015&&ending-onset>51&&ending-onset<68.2)
assert(sprint>25*72&&metres>142&&peak>4&&peak<5)
assert(contacts.length>=3&&new Set(contacts.map(q=>q[1])).size===2&&cross>=3)
assert(passages.size>=2&&f.panicAge<0)
console.log('take',{onset,ending,peak,metres,contacts,cross,passages:passages.size})

const replay=tape(name,seed,query)
const replayRooms=[],advance=transport(replay.w)
let latest
for(let second=1;second<=72;second++){
  for(const dt of [3,1,7,5,2,4,3,6,3,2,7,8,7,4,7,3]){
    replay.fill(replayRooms,latest?.id??replay.first)
    latest=advance(dt/72,replayRooms,latest).latest
  }
  assert.deepEqual(latest,pictures.get(second))
}
assert.deepEqual(sounds,replay.sounds)
for(const bookmark of [11,37,62]){
  const sk=tape(name,seed,query)
  const tick=cuePosition(bookmark,sk.first,sk.w,sk.request)
  let answer
  do{answer=tick()}while(!answer.done)
  assert.deepEqual(answer.frame,pictures.get(bookmark))
}
console.log('72 s of identical live playback and three bookmarks')
