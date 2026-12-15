// Run node check-flight-clearance.mjs, optionally with one or more opening names.
// The forced director sweep lasts the whole room, including unusually long
// sections. A second pass uses the actual tape clock, gait and wall offsets.
import assert from 'node:assert/strict'
import {opening,entrances} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {sectionSpec} from './dist/cue.js'
import {lightPlan} from './dist/fittings.js'
import {readControls} from './dist/profile.js'
import {walker} from './dist/walker.js'
import {decisions} from './dist/decisions.js'
import {ticksPerSecond} from './dist/transport.js'
import {salonAngle} from './dist/salon.js'
import {climb} from './dist/stairs.js'
import {apartmentHeight} from './dist/enfilade-level.js'
import {mallHeight} from './dist/mall.js'
import {libraryHeight} from './dist/library.js'
import {cinemaHeight} from './dist/cinema.js'
import {poolHeight} from './dist/pool.js'
import {sortingHeight} from './dist/sorting.js'
import {rampHeight} from './dist/ramp.js'

const {abs,cos,min,max,hypot}=Math
const n=x=>Math.round(x*1000)/1000
const step=(a,b,t)=>{const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)}
const dt=1/ticksPerSecond
const floor={stairs:climb,mall:mallHeight,library:libraryHeight,pool:poolHeight,
  cinema:cinemaHeight,sorting:sortingHeight,ramp:rampHeight,enfilade:(r,x,y,s)=>apartmentHeight(r,s)}
const physical=new Set(['barred','release','foldingRoom','enfilade','flatGate','flatRibbon'])
const selected=new Set(process.argv.slice(2))
const enabled=name=>entrances.includes(name)&&(!selected.size||selected.has(name))
for(const name of selected)assert(entrances.includes(name),name)
let walks=0,frames=0,flight=0,steps=0,interrupted=0,skipped=0,passes=0,doors=0,cancels=0
let wallGap=Infinity,doorGap=Infinity,stockGap=Infinity,headroom=Infinity,jolt=0
const required=new Set()
function survey(name,seed,runAt,mild,extra=''){
  globalThis.matchMedia=()=>({matches:mild})
  const q=new URLSearchParams(extra)
  q.set('seed',seed);q.set('start',name);q.set('zoom',1);q.set('drift',1)
  q.set('panic',runAt==null?0:1)
  if(runAt!=null)q.set('runAt',runAt)
  const controls=readControls(q),{first,choose}=opening(q,{})
  const next=itinerary(seed,first,choose,controls)
  const get=prev=>lightPlan(sectionSpec(prev,first,next,seed,controls)).room
  const p=get(null),room=first?get(p):p
  assert.equal(room.profile.runAt,runAt??undefined)
  assert.equal(room.profile.panic,runAt==null?0:1)
  return {room,first,rooms:first?[p,room,get(room)]:[room,get(room)]}
}

// Sample the director without the camera. Force passage, then let the
// operator settle again between two marks on the same stretch of floor.
function play(room,flee,tag){
  const events=[],holds=[]
  let t=0,s=0,held=false,running=false
  const h=1/25
  const cue=decisions(room,(key,v)=>{
    if(key==='route')events.push({t,s,kind:v.kind})
    if(running)assert.notEqual(key,'motor',tag+' zoom motor during flight')
  },false)
  for(;s<room.length&&t<300;t+=h){
    running=flee(s,t,cue.marks)
    const q=cue(s,t,running)
    if(q.hold&&!held)holds.push({s,t,type:q.type})
    if(running){
      if(q.type)assert(physical.has(q.type),tag+' optional '+q.type)
      assert(!q.hold||physical.has(q.type),tag+' hidden stop')
      assert.equal(q.ringTime,-1,tag+' receiver left ringing')
    }
    assert(q.limit>=-.001&&q.brake>=0,tag+' bad brake')
    s+=q.hold?(q.reverse||0)*h:min(q.limit,min(q.brake,running?4.3:1.55)*h)
    held=q.hold
  }
  assert(s>=room.length,tag+' stopped short')
  return {events,holds}
}
function queue(room,tag){
  if(room.kind==='school')room.custom.pageLive=true
  const normal=play(room,()=>false,tag)
  const forced=play(room,()=>true,tag)
  const wanted=normal.holds.filter(q=>physical.has(q.type))
  assert.deepEqual(forced.holds.map(q=>q.type),wanted.map(q=>q.type),tag+' wrong passage stops')
  skipped+=normal.holds.length-wanted.length
  for(const q of wanted)required.add(q.type)
  // Interrupt each live cue, including a door motor already in motion.
  for(const q of normal.holds){
    const t0=q.t+.21
    const midway=play(room,(s,t)=>t>=t0,tag)
    const actual=midway.holds.filter(v=>physical.has(v.type))
    assert.deepEqual(actual.map(v=>v.type),wanted.map(v=>v.type),tag+' interrupted '+q.type)
    cancels++
  }
  if(room.kind==='cubicles'){
    const phone=normal.holds.find(q=>q.type==='phone'),ring=normal.events.find(q=>q.kind==='ring')
    if(phone&&ring){
      const late=play(room,s=>s<phone.s-3.63,tag)
      assert(!late.holds.some(q=>q.type==='callback'),tag+' callback to a missed receiver')
      const silenced=play(room,(s,t)=>t>=ring.t+.29,tag)
      assert.equal(silenced.events.filter(q=>q.kind==='silence').length,1,tag+' ring cleanup')
    }
  }
  if(room.kind==='school'){
    const {events}=play(room,s=>s<room.length*.69,tag)
    const bells=events.filter(q=>q.kind.startsWith('page'))
    for(let i=1;i<bells.length;i++)assert(bells[i].t-bells[i-1].t>.4,tag+' queued pages played together')
  }
}

// Test moving apertures against the camera clock. These leaves are absent
// from room.walls. Subtract the weather seals, stops and handle projection.
function leaves(room,tag){
  const c=room.custom,gates=c?.apartment?.links.filter(q=>q.kind==='pair')||[]
  const fixed=['concourse','banquet'].includes(room.kind)||room.kind==='salon'&&!c.suite
  const crossed=new Set()
  function probe(key,d,f){
    assert(d>.28,`${tag} at ${n(f.t)}s, ${key} clearance ${n(d)} m`)
    doorGap=min(doorGap,d);passes++
    crossed.add(key)
  }
  function check(f){
    const {x,y,encounter:t}=f
    if(room.kind==='concourse'&&abs(y-18.713)<.4){
      probe('slide',1.332*step(.45,2.45,f.screenTime)-abs(x-c.B)-.028,f)
      assert(f.screenTime>=2.45,tag+' early gate crossing')
    }
    if(room.kind==='banquet'&&abs(y-21.6)<.64){
      const car=c.sign*(7.11-4.74*step(102.22,106.42,t))
      assert(abs(x-car)>.935,tag+' service cart')
    }
    if(room.kind==='banquet'&&y>34.24&&y<35.49){
      const a=1.469*step(200.89,205.72,t)
      probe('partition',3.36*(1-cos(a))-abs(x)-.096,f)
      assert(t>=205.72,tag+' folding partition moving in aisle')
    }
    if(room.kind==='salon'&&!c.suite&&y>c.hinge-.42&&y<c.hinge+1.12){
      const a=min(salonAngle(4,t),salonAngle(5,t))
      probe('salon',.896*(1-cos(a))-abs(x-c.c)-.125,f)
      assert(t>6.242&&t<20,tag+' salon door cycle')
    }
    for(const g of gates){
      const ahead=(x-g.x)*g.nx+(y-g.y)*g.ny,side=(x-g.x)*g.ny-(y-g.y)*g.nx
      if(ahead< -1.29||ahead>.159||abs(side)>g.width*.5)continue
      const age=t-120*g.slot
      assert(age>(g.sequence?5.831:4.074),tag+' crossed a closed apartment door')
      probe('pair '+g.id,g.width*.5-abs(side)-.131,f)
    }
  }
  return {check,done(){
    assert.equal(crossed.size,gates.length+Number(fixed),tag+' missed threshold')
    doors+=crossed.size
  }}
}
// Include the casework on the tighter variable routes. These footprints
// are used by the placement solver, so repeated or mirrored rooms still
// test their own chair positions.
function footprints(room){
  const c=room.custom
  if(room.kind==='classrooms')return c.visit.flatMap(id=>{
    const b=c.blocks[id]
    return [...b.cases,...b.furniture,...(b.booth?[b.booth]:[])].map(item=>item.area)
  })
  if(room.kind==='enfilade')return c.apartment.rooms.flatMap(b=>b.used)
    .filter(q=>q.type!=='clear').map(({rect:[x,y,X,Y]})=>({x,y,X,Y}))
  return c?.walkBlocks||[]
}
// The operator's hand stays below the lens while pulling on the shutter.
function latch(room,f){
  const dx=room.entry-f.x,dy=room.custom.dead-.252-f.y,dz=1.055-f.z
  const forward=Math.sin(f.yaw)*dx+Math.cos(f.yaw)*dy
  const side=Math.cos(f.yaw)*dx-Math.sin(f.yaw)*dy
  const d=forward*cos(f.pitch)+dz*Math.sin(f.pitch)
  const h=(dz*cos(f.pitch)-forward*Math.sin(f.pitch))*cos(f.roll)-side*Math.sin(f.roll)
  return d<=0||h*f.zoom/(d*.99)<-1.05
}
function walk(name,seed=2592,runAt=0,mild=false,extra='',expected){
  const tag=`${name} ${seed} runAt=${runAt}${mild?' reduced':''}`
  const {room,rooms,first}=survey(name,seed,runAt,mild,extra)
  if(runAt===0)queue(structuredClone(room),tag)
  const sweep=leaves(room,tag),events=[],phases=new Set(),treads=new Set()
  const op=walker(seed,(key,v)=>{if(key==='route')events.push(v.kind)},first)
  const level=floor[room.kind]
  const stock=footprints(room),low=room.ceiling
  let prev,f,peak=0,onset,contacts=0
  walks++
  for(let i=0;i<320*ticksPerSecond;i++){
    f=op.advance(dt,rooms)
    if(f.id!==first)break
    frames++
    const {x,y,z,t,progress:s,panic:p,panicAge:a}=f
    assert(Number.isFinite(x+y+z+t+s+f.roll+f.pitch+f.yaw+f.speed+f.zoom),tag+' pose')
    assert(p>=0&&p<=1&&(a===-1||a>=0),tag+' envelope')
    if(f.hiding||f.jumpPhase)phases.add(f.hiding||f.jumpPhase)
    if(a>=0&&onset==null){
      onset=t
      if(expected)assert.equal(prev?.action,expected,tag+' mistimed interruption')
    }
    if(a>=0&&f.action)assert(physical.has(f.action),tag+' lingered over '+f.action)
    if(p>.5){flight++;peak=max(peak,f.speed)}
    if(a>1)assert(abs(f.zoom-1)<.024,tag+' camera zoom during flight '+f.zoom)
    if(prev){
      const gap=hypot(x-prev.x,y-prev.y,z-prev.z)
      assert(gap<.185,`${tag} at ${n(t)}s, camera jumped ${n(gap)} m`)
      jolt=max(jolt,gap)
    }
    prev=f
    if(f.touch>=0&&f.touch<=.91){
      contacts++
      if(name==='door')assert(latch(room,f),tag+' exposed shutter contact')
    }
    if(level){
      const eye=z-level(room,x,y,s)
      assert(eye>.82&&eye<1.92,`${tag} at ${n(t)}s, eye above ground ${n(eye)} m`)
    }
    if(room.kind==='enfilade')for(const step of room.custom.steps)if(abs(s-step.s)<.097)treads.add(step.gateId)
    if(low&&y>low.y&&y<low.Y&&(low.x==null||x>low.x&&x<low.X)){
      headroom=min(headroom,low.z-z)
      assert(low.z-z>.13,tag+' head against ceiling')
    }
    for(const q of stock){
      const dx=max(0,q.x-x,x-q.X),dy=max(0,q.y-y,y-q.Y)
      if(dx>=stockGap||dy>=stockGap)continue
      stockGap=min(stockGap,hypot(dx,dy))
      assert(stockGap>.268,tag+' furniture clearance '+stockGap)
    }
    for(const b of room.walls){
      const dx=max(0,b.x-x,x-b.X),dy=max(0,b.y-y,y-b.Y)
      if(dx>=wallGap||dy>=wallGap)continue
      const d=hypot(dx,dy,max(0,b.z-z,z-b.Z))
      if(d<wallGap){
        assert(d>.13,`${tag} at ${n(t)}s, wall clearance ${n(d)} m`)
        wallGap=d
      }
    }
    sweep.check(f)
  }
  assert.equal(f.id,first+1,tag+' did not exit')
  if(name==='hide'&&runAt>0||name==='jump')assert(phases.size>=3,tag+' missed choreography')
  else if(runAt!=null){
    assert(abs(onset-runAt)<.11,tag+' wrong flight onset '+onset)
    assert(peak>2.05,tag+' never accelerated')
    if(runAt>0)interrupted++
  }else assert.equal(onset,undefined,tag+' disabled flight')
  if(name==='door'){
    assert.deepEqual(events.filter(k=>k==='sleeve'||k==='barred'),['sleeve','barred'],tag)
    assert(contacts>=58,tag+' lost latch contact')
  }
  if(room.kind==='enfilade'){
    assert.equal(treads.size,room.custom.steps.length,tag+' missed split level')
    steps+=treads.size
  }
  sweep.done()
}
for(const name of entrances)if(enabled(name))walk(name)
// Reverse the hinges, load a three-pair apartment sequence and take both
// flights of steps. Repeat with reduced motion and crowded floor plans.
for(const [name,seed,mild,extra] of [
  ['door',7,true],['salon',1,true,'layout=original'],['gates',3,true],['banquet',1,true],
  ['salon',1,true],['salon',20],['salon',24,true,'density=1&clutter=1'],
  ['stairs',1],['enfilade',2],['enfilade',10],['enfilade',99,true],
  ['enfilade',11],['enfilade',13,true],['enfilade',43,false,'density=1&clutter=1'],
  ['enfilade',73,true,'density=1&clutter=1'],
  ['classrooms',12,false,'density=1&weirdness=1&complexity=1&rubble=1&clutter=1&cleanliness=0'],
])if(enabled(name))walk(name,seed,0,mild,extra)
// Interrupt actual crouches, an out-of-sight ring, and doors already moving.
for(const [name,t,expected] of [
  ['hide',5],['phone',14,'ring'],['phone',25.15,'phone'],['pool',11.16,'water'],
  ['laundry',8.44,'spin'],['survey',14.3,'miniature'],['house',9.18,'family'],
  ['banquet',24.8,'serviceLift'],['salon',8.85,'enfilade'],['enfilade',14.74,'flatGate'],
  ['gates',19.85,'release'],['banquet',40.56,'foldingRoom'],['door',10.02,'barred'],['hotel',5.17,'bolt']
])if(enabled(name))walk(name,2592,t,false,'',expected)
if(!selected.size){
  walk('gates',2592,null)
  assert.deepEqual(required,physical)
  assert(steps>=2&&skipped>40&&passes>60)
}
console.log({walks,frames,flight,skipped,cancels,interrupted,steps,doors,passes,wallGap:n(wallGap),doorGap:n(doorGap),stockGap:n(stockGap),headroom:n(headroom),jolt:n(jolt)})
