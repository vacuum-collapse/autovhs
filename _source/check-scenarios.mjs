// Exercise the normal seeded player. Check what reaches the lens and
// loudspeakers, including rooms that have a bespoke director.
import assert from 'node:assert/strict'
import {location} from './test-opening.mjs'
import {rays} from './mesh-rays.mjs'
import {build} from './dist/build.js'
import {entrances} from './dist/opening.js'
import {walker} from './dist/walker.js'
import {decisions} from './dist/decisions.js'
import {takes} from './dist/scenarios.js'
import {readControls} from './dist/profile.js'
import {routeFoley} from './dist/incidents.js'
import {reach} from './dist/gaze.js'

const samples=+process.argv[2]||24
let frames=0,walks=0,visited=0,responded=0
const sounds=new Set(['soleAnswer','answerKnock'])
const cast=new Map()
function walk(start,seed,controls={panic:0},hz=24,shot){
  const {first,room,rooms,spec}=location(start,seed,controls)
  const calls=[],checks=[],active=new Set(),times=[]
  const op=walker(seed,(key,data)=>{
    if(key==='route')calls.push(data.kind)
    if(key==='incident'&&start==='jump'&&['droppedKeys','shoeSprint'].includes(data.kind))calls.push(data.kind)
  },first,false,undefined,controls.sequence)
  let exited=false,prior,second=false
  for(let i=0;i<300*hz;i++){
    const f=op.advance(1/hz,rooms)
    if(f.id!==first){exited=true;break}
    frames++
    assert(Number.isFinite(f.x+f.y+f.z+f.yaw+f.pitch+f.zoom+f.speed))
    if(i%hz===0)checks.push([f.action,f.x,f.y,f.yaw,f.pitch,f.zoom,f.t])
    if(f.hiding==='recheck'&&f.shade[2]>.5&&f.peeking>.5){
      const [x,y]=f.shade
      assert.equal(x,room.sight.x)
      const d=Math.hypot(x-f.x,y-f.y)
      if(reach(room,f.x,f.y,Math.atan2(x-f.x,y-f.y),f.z)>=d-.2)second=true
    }
    if(f.aside){
      assert(Number.isFinite(f.aside.x+f.aside.y+f.aside.z+f.aside.age))
      if(shot&&f.action===shot.kind&&f.aside.age>=shot.age){
        const {sin,cos,hypot}=Math
        const {x,y,z}=f.aside,dx=x-f.x,dy=y-f.y,dz=z-f.z
        const dot=(cos(f.pitch)*(sin(f.yaw)*dx+cos(f.yaw)*dy)+sin(f.pitch)*dz)/hypot(dx,dy,dz)
        const ray=rays(build({...spec,exportMesh:true,trace:false,compact:false}))
        const hit=ray([f.x,f.y,f.z],[x,y,z])
        assert(dot>.97&&(!hit||hit.t>.95),JSON.stringify({seed,shot,dot,hit}))
        shot=null
      }
      const activity=f.aside.unseen||f.action
      if(!active.has(activity)){
        assert(calls.includes(activity))
        sounds.add(activity)
        active.add(activity)
        times.push([activity,f.t])
      }
    }
    if(prior&&!f.jumpPhase){
      const step=Math.hypot(f.x-prior.x,f.y-prior.y,f.z-prior.z)
      if(step*hz>9)assert.fail(JSON.stringify({start,seed,t:f.t,step,from:prior.action,to:f.action}))
    }
    prior=f
  }
  assert(exited,JSON.stringify({seed,start}))
  assert(!shot,JSON.stringify({seed,shot}))
  if(start==='hide'&&calls.includes('heelPair')){
    assert(second,'no view of the returning light change behind the glass')
    responded++
  }else if(start==='hide')assert(!second,'unexpected return at the glass')
  if(start==='school'){
    const key=['gym','emptyNet','shortWhistle','scoreFault'].filter(t=>calls.includes(t))
    assert(key.length<=1)
    if(calls.includes('echoBell'))assert(calls.includes('gym'))
    if(calls.includes('shortWhistle')&&!controls.panic)assert(calls.includes('soleAnswer'))
    const action=room.custom.courtAction?.kind
    if(action)assert(calls.includes(action))
    if(!calls.includes('gym'))assert.notEqual(action,'gym')
    if(!cast.has(key[0]||'quiet'))cast.set(key[0]||'quiet',new Set())
    cast.get(key[0]||'quiet').add(calls.includes('page'))
  }
  if(room.imprint)assert(active.has('palmGlass')||active.has('wetSteps'))
  if(active.has('palmGlass'))assert(!calls.includes('water')&&!room.custom.keyTime)
  if(calls.includes('poolReturn'))assert(room.custom.returnTime>room.custom.keyTime)
  walks++
  return {calls,checks,times,imprint:room.imprint,started:room.custom?.started}
}

assert.deepEqual(readControls(new URLSearchParams('sequence=full')),{sequence:'full'})
assert.deepEqual(readControls(new URLSearchParams('sequence=bogus')),{})
for(const start of entrances){
  const seen=new Set()
  for(let seed=0;seed<samples;seed++){
    const {calls}=walk(start,seed)
    seen.add(calls.join(' '))
  }
  console.log(start,seen.size)
  assert(seen.size>=2,'same events at '+start)
  visited++
}
assert.equal(visited,entrances.length)
assert(responded>0)
assert.equal(cast.size,5)
assert([...cast.values()].some(p=>p.size===2),'speaker and court always coupled')
// Both sides of the hall, with practice nets between the camera and
// the court. On take 6 we only catch the second impact.
for(const [kind,age,seeds] of [['emptyNet',1.75,[0,50]],['emptyNet',2.76,[6]],['scoreFault',3.34,[42,62,9]]]){
  for(const seed of seeds)walk('school',seed,{panic:0,drift:1,zoom:1},72,{kind,age})
}
// When the operator spends this opportunity on the speaker or keeps
// walking, the score still changes, with no second camera stop.
for(const seed of [1,13]){
  const shot=walk('school',seed,{panic:0,drift:1,zoom:1},72)
  assert(shot.calls.includes('scoreFault'))
  assert(!shot.checks.some(([action])=>action==='scoreFault'))
}
// End the run just before the second half of a linked encounter.
// The follow-up can only fire when the first event already happened.
for(const [start,seed,firstCue,reply] of [['school',4,'gym','echoBell'],['pool',31,'water','poolReturn']]){
  for(const began of [false,true]){
    const {room}=location(start,seed),heard=[]
    const direct=decisions(room,(k,a)=>{if(k==='route')heard.push(a.kind)},false)
    const [,a,b]=direct.marks
    direct(a-6,1,true)
    if(began)direct(a,4)
    direct(a+.2,5,true)
    direct(b,28)
    assert.equal(heard.includes(firstCue),began)
    assert.equal(heard.includes(reply),began)
  }
}
// Rebuilding a seeded tape has the same stops, timing, marks and view.
// A scramble can skip something that is still in the room geometry.
for(const [start,seed] of [['school',1],['pool',6],['bowling',1],['glasshouse',2],['narrow',2]]){
  const steady={panic:0,drift:1,zoom:1}
  const a=walk(start,seed,steady,72)
  assert.deepEqual(walk(start,seed,steady,72),a)
  assert(a.times.length,start)
  const [type,t]=a.times[0]
  const skipped=walk(start,seed,{...steady,panic:1,runAt:t-1.6},72)
  assert(!skipped.calls.includes(type))
  const interrupted=walk(start,seed,{...steady,panic:1,runAt:t+.318},72)
  assert.equal(interrupted.calls.filter(s=>s===type).length,1)
  if(a.started)assert.deepEqual(Object.keys(interrupted.started),[type])
}
for(const start of ['school','pool','cinema','laundry']){
  const {first,room}=location(start,21)
  assert.equal(takes(21,first,'full')(room),null)
  const choose=takes(917,first)
  let previous
  for(let i=0;i<128;i++){
    const style=choose({...room,id:first+i})?.style||'original'
    assert.notEqual(style,previous)
    previous=style
  }
}
assert.equal(takes(1,0)({kind:'islands',id:13,profile:{classic:true}}),null)
for(const sound of ['wetSteps','palmGlass','houseBall','moonFlower','scoreFault','shortWhistle','emptyNet'])assert(sounds.has(sound),sound)
for(const name of sounds){
  let count=0
  const note=(t,f,end,...args)=>{
    assert(t>=10&&t<17&&f>0&&end>0&&[t,f,end,...args].every(Number.isFinite),name)
    count++
  }
  routeFoley(name,10,0,{ring:note,rush:note,uni:(a,b)=>(a+b)*.5})
  assert(count>1,name)
}
console.log({visited,walks,frames,sounds:sounds.size,responded,cast})
