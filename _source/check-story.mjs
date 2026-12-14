// Run with node check-story.mjs [seed …]. Exercises the real simulation and
// sound dispatch without a renderer or an audio device.
import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {fullLens} from './test-telephoto.mjs'
import {reach} from './dist/gaze.js'

const chapters=['lobby','shutter','cubicles','witness','below','hotel','assembly',
  'narrow','pool','arcade','stairs','undercroft','concourse']
const stops={
  shutter:['barred','junction'],cubicles:['ring','phone'],assembly:['projector','screen'],
  arcade:['arch'],undercroft:['crush','machine']
}
const otherStops={lobby:'footsteps',hotel:'bolt',pool:'water',stairs:'ascent',concourse:'board'}
const jumpSounds=['approach','scuff','scramble','push','grab','slip','fall','impact','bounce','stir','rise']
const phases=['approach','edge','retreat','charge','flight','catch','drop','floor','stir','rise','stagger','stairs','exit']
const angle=x=>Math.atan2(Math.sin(x),Math.cos(x))
const min=(rows,key)=>rows.reduce((n,row)=>Math.min(n,row[key]),Infinity)
const max=(rows,key)=>rows.reduce((n,row)=>Math.max(n,row[key]),-Infinity)
const duration=rows=>rows.length?rows.at(-1).t-rows[0].t:0
const metrics={runs:0,rooms:0,frames:0,jumps:0,contacts:0,hides:0}

function checkStops(room,rows,events,label){
  const wanted=stops[room.kind]
  const cues=events.filter(e=>e.type==='route'&&wanted.includes(e.kind))
  assert.deepEqual(cues.map(e=>e.kind),wanted,label+' route cues')
  for(const name of wanted){
    const target=room.custom.stops.find(s=>s.type===name)
    const stop=rows.filter(f=>f.action===name)
    assert.ok(stop.length,label+' missing action '+name)
    assert.ok(stop.some(f=>Math.hypot(f.x-target.x,f.y-target.y)<.9),label+' missed landmark '+name)
    if(name==='barred'||name==='phone'){
      assert.ok(stop.filter(f=>f.speed<.25).length>10,label+' failed to stop for '+name)
      assert.ok(stop.some(f=>{
        const yaw=Math.atan2(target.atX-f.x,target.atY-f.y)
        return Math.abs(angle(f.yaw-yaw))<.38&&f.pitch<-.12
      }),label+' handled '+name+' while looking away')
      metrics.contacts++
    }
  }
  if(room.kind==='cubicles'&&room.id===2){
    const cue=name=>events.find(e=>e.type==='route'&&e.kind===name)?.t
    assert.ok(cue('phone')-cue('ring')>6,label+' should hear ring before reaching phone')
    assert.ok(cue('callback')>cue('phone')+5,label+' should be leaving on last ring')
    const cable=rows.filter(f=>f.t>cue('phone')&&f.t<cue('callback'))
    assert.ok(cable.some(f=>f.pitch<-.71&&f.zoom>1.3),label+' disconnected plug never inspected')
    const subject=room.custom.phone
    const seesPhone=f=>Math.abs(angle(f.yaw-Math.atan2(subject.x-f.x,subject.y-f.y)))<.34
    assert.ok(rows.some(f=>f.t>cue('callback')+.4&&f.t<cue('callback')+2.3&&seesPhone(f)),label+' ignored last ring')
  }
  if(room.kind==='shutter'||room.kind==='cubicles'){
    // Path progress still increases as the operator retraces an aisle.
    const action=room.kind==='shutter'?'barred':'phone'
    const stop=rows.find(f=>f.action===action&&f.speed<.25)
    const back=rows.filter(f=>f.t>stop.t&&f.progress>stop.progress)
    assert.ok(stop.y-min(back,'y')>(action==='barred'?6:3.65),label+' failed to turn back from '+action)
  }
}

function checkScene(room,rows,events,label){
  const name=otherStops[room.kind]
  const stop=rows.filter(f=>f.action===name)
  assert.ok(stop.length&&min(stop,'speed')<.25,label+' no pause for '+name)
  if(name==='ascent'||name==='board'){
    assert.ok(max(stop,'zoom')>1.3,label+' missing zoom')
  }else{
    assert.equal(events.filter(e=>e.type==='route'&&e.kind===name).length,1,label+' cue '+name)
  }
  if(name==='footsteps'){
    let furthest=-Infinity,retrace=0
    for(const f of rows){
      furthest=Math.max(furthest,f.progress)
      retrace=Math.max(retrace,furthest-f.progress)
    }
    assert.ok(retrace>.4,label+' no recoil on hearing the footsteps')
  }
}

function checkWitness(room,rows,events,label){
  const sight=events.filter(e=>e.type==='incident'&&e.kind==='sight')
  assert.equal(sight.length,1,label+' sight cue')
  const covered=rows.filter(f=>f.hiding&&f.cover>.65)
  assert.ok(duration(covered)>2,label+' failed to hide')
  const concealed=f=>{
    const dx=room.sight.x-f.x,dy=room.sight.y-.2-f.y
    return reach(room,f.x,f.y,Math.atan2(dx,dy),f.z)<Math.hypot(dx,dy)-.5
  }
  assert.ok(covered.some(concealed),label+' no partition between camera and glass')
  assert.ok(rows.some(f=>f.shade[2]>.5&&!concealed(f)),label+' motion behind glass never visible')
  assert.ok(rows.some(f=>f.t>covered[0].t&&f.peeking>.5&&!concealed(f)),label+' never peeks out')
  assert.ok(rows.at(-1).y>room.sight.y&&!rows.at(-1).hiding,label+' did not pass the sighting')
  metrics.hides++
}

function checkJump(rows,events,label,mild){
  const by=phase=>rows.filter(f=>f.jumpPhase===phase)
  const cues=events.filter(e=>e.type==='jump')
  assert.deepEqual(cues.map(e=>e.kind),jumpSounds,label+' jump sounds')
  const sequence=rows.map(f=>f.jumpPhase).filter((p,i,a)=>p&&p!==a[i-1])
  assert.deepEqual(sequence,phases,label+' jump phases')
  const edge=by('edge'),back=by('retreat'),charge=by('charge')
  const air=by('flight'),catching=by('catch'),drop=by('drop'),floor=by('floor')
  const launch=air[0],impact=floor[0],push=charge.at(-1)
  for(const [name,phase] of [['push','flight'],['grab','catch'],['slip','drop'],['impact','floor'],['stir','stir'],['rise','rise']]){
    assert.ok(Math.abs(cues.find(c=>c.kind===name).t-by(phase)[0].t)<.035,label+' out of sync '+name)
  }
  assert.ok(duration(edge)>1.5&&min(edge,'speed')<.12&&min(edge,'pitch')<-.68,label+' skipped edge inspection')
  assert.ok(max(edge,'y')<6.4&&max(edge,'y')-min(back,'y')>3.5,label+' no run-up space')
  assert.ok(min(back,'progress')<max(edge,'progress')-3.5,label+' path did not reverse')
  assert.ok(max(charge,'run')>.9&&push.speed>4.5&&push.y<6.4&&launch.y<6.4,label+' bad takeoff')
  assert.ok(max(air,'z')>launch.z+.23&&max(air,'z')<2.6,label+' flight arc')
  assert.ok(duration(air)>.68&&duration(air)<.79&&air.at(-1).y>10,label+' short jump')
  assert.ok(duration(catching)>.5&&min(catching,'z')<0&&max(catching,'z')>0,label+' missed ledge catch')
  assert.ok(min(catching,'y')>9.9&&max(catching,'y')<10.31,label+' lip contact')
  assert.ok(duration(drop)<.8&&impact.z< -3.13,label+' soft landing')
  const speed=(drop.at(-2).z-drop.at(-1).z)/(drop.at(-1).t-drop.at(-2).t)
  assert.ok(speed>7,label+' slow descent')
  const rebound=floor.filter(f=>f.t-impact.t<.27)
  assert.ok(max(rebound,'z')>impact.z+.045,label+' no rebound')
  if(!mild)assert.ok(drop.some(f=>Math.abs(f.roll)>1.6),label+' no tumble')
  else assert.ok(drop.every(f=>Math.abs(f.roll)<.7),label+' excess roll in reduced motion')
  assert.ok(floor.every(f=>f.z> -3.36)&&max(floor,'sleep')>.98&&duration(floor)<9,label+' initial recovery')
  const stand=by('stagger')[0].t
  assert.ok(!events.some(e=>e.t>=launch.t&&e.t<stand&&['step','breath'].includes(e.type)),label+' walking sound while airborne or down')
  assert.ok(events.some(e=>e.type==='wheeze'&&e.t>impact.t),label+' no recovery breath')
  assert.ok(events.some(e=>e.type==='step'&&e.t>stand),label+' footsteps never resume')
  assert.ok(rows.every(f=>f.z>=0||f.z<-.66||f.y>17||f.y>6.4&&f.y<10.4),label+' slab intersection')
  assert.ok(max(by('stairs'),'z')>1.3&&rows.at(-1).z>1.35,label+' failed to climb back out')
  metrics.jumps++
}

function run(seed,first,end,dt,mild=false){
  const context='seed '+seed+', start '+first+', '+(mild?'reduced':'standard')
  // Scene links load one preceding room with a fresh entry point, exactly
  // as the worker does. Replaying all prior rooms can mask bad entry poses.
  const rooms=[]
  for(let id=Math.max(first-1,0);id<=end+1;id++){
    const prev=rooms.at(-1)
    // This regression follows every scripted stop through the prologue.
    // check-flight-clearance exercises interrupted and skipped stops.
    const room=plan({seed,id,controls:{panic:0},entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0})
    if(id<chapters.length)assert.equal(room.kind,chapters[id],context+' unexpected section '+id)
    rooms.push(room)
  }
  let rows=[],events=[],time=0
  globalThis.matchMedia=()=>({matches:mild})
  const simulation=fullLens(seed,(type,d)=>events.push({type,kind:d?.kind,t:time}),first)
  let current=first,previous
  while(current<end){
    time+=dt
    assert.ok(time<120*(end-first),context+' stalled in room '+current)
    const f=simulation.advance(dt,rooms)
    const room=rooms.find(r=>r.id===current)
    const label=context+' '+room.kind+' at '+f.t.toFixed(2)+'s'
    assert.ok([f.x,f.y,f.z,f.yaw,f.pitch,f.roll,f.speed,f.t,f.progress].every(Number.isFinite),label+' invalid frame')
    if(previous){
      const dy=f.y-previous.y+(f.id!==current?room.depth:0)
      assert.ok(Math.hypot(f.x-previous.x,dy)<7*dt+.004,label+' discontinuous horizontal movement')
      assert.ok(Math.abs(f.z-previous.z)<9*dt+.004,label+' discontinuous vertical movement')
    }
    if(f.id!==current){
      assert.equal(f.id,current+1,label+' skipped section')
      assert.ok(rows.length,label+' missing first section')
      if(otherStops[room.kind])checkScene(room,rows,events,label)
      if(stops[room.kind])checkStops(room,rows,events,label)
      if(room.kind==='witness')checkWitness(room,rows,events,label)
      if(room.kind==='below')checkJump(rows,events,label,mild)
      metrics.rooms++
      rows=[];events=[];current=f.id
    }
    previous=f
    rows.push(f)
    metrics.frames++
  }
  metrics.runs++
}

const seeds=process.argv.length>2?process.argv.slice(2).map(Number):[2578,0xd4e70121,7]
const media=globalThis.matchMedia
try{
  for(const [i,seed] of seeds.entries()){
    run(seed,0,7,i%2?1/50:1/72)
    for(const id of [1,2,3,4,5,6,8,9,10,11,12])run(seed,id,id+1,1/90)
    run(seed,4,5,1/120,true)
  }
}finally{
  if(media===undefined)delete globalThis.matchMedia
  else globalThis.matchMedia=media
}
console.log('Story checks passed',metrics)
