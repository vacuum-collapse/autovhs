import assert from 'node:assert/strict'
import {makeOfficeSound,trainingTake,officeFoley} from './dist/office-audio.js'
import {bench} from './art/audio/bench.mjs'
import {build} from './dist/build.js'
import {itinerary} from './dist/itinerary.js'
import {opening} from './dist/opening.js'
import {sectionSpec} from './dist/cue.js'
import {readControls} from './dist/profile.js'
import {transmission} from './dist/acoustic.js'

const rate=24000
const rms=a=>Math.sqrt(a.reduce((n,x)=>n+x*x,0)/a.length)
let presses=0,stops=0,boards=0,joins=0,walks=0
for(const seed of [0,1,6,2592,451199,0xffffffff]){
  const render=trainingTake(seed)
  let data,pieces=0
  while(!data){data=render(0);pieces++}
  assert(pieces>100&&pieces<=112)
  assert.deepEqual(data,trainingTake(seed)())
  assert.equal(data.length,rate*3.54)
  assert(data.every(n=>Math.abs(n)<.1191))
  assert(rms(data)>.004&&rms(data)<.013)
  assert(data[0]===0)
  assert(rms(data.subarray(-60))<.001)
  assert(rms(data.subarray(rate*.35,rate*.55))>1.3*rms(data.subarray(rate*1.14,rate*1.27)))
}

function appliance(kind,normal){
  const events=[],playing=new Set(),ends=[]
  const standard=makeOfficeSound({
    prepareClip(d){d.clip={duration:d.span}},
    route(d,t){
      events.push({...d,t})
      if(d.kind==='training'){
        assert(d.clip&&d.offset>=0&&d.offset<d.span)
        playing.add(d)
      }else{
        const calls=[]
        const end=officeFoley(d,t,{},{
          ring:(...args)=>calls.push(args),
          rush:(...args)=>{
            const offset=args[9]
            assert(offset>=0&&offset<4)
            calls.push(args)
          }
        })
        assert(calls.length>=3&&calls.every(a=>a[0]>=t&&a[0]<end))
        presses++
      }
    },
    stop(q,t){assert(playing.delete(q));ends.push(t);stops++},
    playing
  })
  const board={kind,normal,x:2,y:5,z:1.174,at:4.7}
  const room={id:13,mesh:{recording:board},profile:{seed:0x729ba5}}
  return {
    step(a,t,resume=false){
      standard(room,{id:room.id,t,progress:board.at+a},t,resume)
    },events,ends
  }
}
for(const kind of ['terminal','lesson','unchecked']){
  for(const fps of [20,24,30,72])for(const speed of [.69,1.28,3.54]){
    const {events,step,ends}=appliance(kind)
    for(let i=0;i<20*fps;i++)step(-3+i*speed/fps,i/fps)
    const expected=kind==='lesson'?['tapeCatch','syncWipe','training','headSlip']:
      kind==='terminal'?['diskSeek','registerKey']:[]
    assert.deepEqual(events.map(q=>q.kind),expected)
    for(const d of events){
      const mark={diskSeek:-.316,registerKey:0,tapeCatch:0,syncWipe:0,training:.24,headSlip:4}[d.kind]
      const late=d.t-.006-(3+mark)/speed
      assert(late>=-1e-6&&late<1/fps+.0001)
      assert.equal(d.x,2)
      assert.equal(d.y,5)
    }
    assert.equal(ends.length,kind==='lesson'?1:0)
    boards++
  }
}
{
  // Start late, stand still, mute through a second of speech, then
  // miss the slip completely. A returning listener hears no extra clicks.
  const {events,step}=appliance('lesson')
  step(.61,10)
  step(.61,10.05)
  step(.61,11.05,true)
  step(.61,11.08)
  step(.61,14.07,true)
  step(4.5,15.07,true)
  assert.deepEqual(events.map(q=>q.kind),['training','training'])
  assert(events[0].offset>.3)
  assert(Math.abs(events[1].offset-events[0].offset-1)<1e-5)
  joins+=events.length
}
{
  const {events,step}=appliance('terminal')
  step(-2.01,0)
  step(.12,2,true)
  step(.02,3)
  assert.equal(events.length,0)
}

for(const [u,v] of [[1,0],[0,-1],[-.6,.8],[0,1]]){
  const lesson=appliance('lesson',[u,v])
  const desk=appliance('terminal',[u,v])
  for(const a of [-.6,-.315,0,.24,4]){
    lesson.step(a,a+1)
    desk.step(a,a+1)
  }
  const [deck,hiss,speaker]=lesson.events
  const [seek,key]=desk.events
  const near=(a,b)=>assert(Math.abs(a-b)<1e-8)
  const offset=(p,side,front,h)=>{
    near(-(p.x-2)*v+(p.y-5)*u,side)
    near((p.x-2)*u+(p.y-5)*v,front)
    near(p.z-1.174,h)
  }
  offset(speaker,.248,-.0018,.042)
  offset(hiss,.248,-.0018,.042)
  offset(deck,-.058,-.109,-.597)
  offset(key,.068,.157,-.312)
  offset(seek,.065,-.109,-.27)
}

const opts='layout=linked&density=1&weirdness=1&clutter=.94&zoom=1'
for(const [start,seed,kind] of [['offices',1,'terminal'],['columns',6,'lesson']]){
  const query=new URLSearchParams(opts)
  query.set('start',start);query.set('seed',seed)
  const {first,choose}=opening(query,{})
  const controls=readControls(query)
  const rooms=itinerary(seed,first,choose,controls)
  const b=bench(start,seed,opts)
  const room=build(sectionSpec(b.rooms[0],first,rooms,seed,controls))
  const p=room.lots?.recording
  assert.equal(p?.kind,kind,'requires the office bulletin placement')
  assert(Math.abs(Math.hypot(...p.normal)-1)<1e-6)
  b.room.mesh={recording:p}
  let passed=false,last=0,pose
  for(let i=0;i<72*105;i++){
    const f=b.step(last>p.at-4.6)
    if(f.id!==first)break
    last=f.progress
    if(!passed&&last>=p.at){
      passed=true
      pose=f
    }
    if(last>p.at+4.4)break
  }
  assert(passed)
  const path=transmission({...p,id:room.id},pose,b.rooms)
  assert(path.gain>.2&&path.distance<6.2)
  const clips=b.clips.filter(q=>q.buffer.duration===3.54)
  assert.equal(clips.length,kind==='lesson'?1:0)
  if(clips.length){
    const age=clips[0].frame.progress-p.at
    assert(age>=.24&&age<.41)
    const data=clips[0].buffer.getChannelData(0)
    assert(rms(data)>.004)
  }
  assert.equal(b.clock.active,b.steady)
  console.log(start,seed,kind,'mark',+pose.t.toFixed(3),'distance',+path.distance.toFixed(2))
  walks++
}
console.log({boards,presses,stops,joins,walks})
