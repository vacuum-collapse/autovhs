import {continuousNoise} from './dist/room-tone.js'
import {shoes,shoePressure} from './dist/footsteps.js'
import {tapeProfile} from './dist/tape-audio.js'
// The same directivity, power banks and motor logic drive the phone and
// desktop builds. This check is entirely offline and needs no audio device.
import assert from 'node:assert/strict'
import {roomField,footSurface} from './dist/field.js'
import {transmission} from './dist/acoustic.js'
import {lensDrive} from './dist/recorder.js'
import {makeAudio} from './dist/sound.js'
import {plan,random} from './dist/plan.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {walker} from './dist/walker.js'

const f={id:1,kind:'columns',x:0,y:5,z:1.55,yaw:0,roll:0,pitch:0,t:0,zoom:1,
  lit:1,stress:0,run:0,hush:0,blink:0,blackout:0,duck:0,power:[1,1,1,1]}
const lamp={x:1,y:5,z:2.7,circuit:2,energy:1,type:'light'}
const vent={...lamp,x:-1,energy:0,type:'vent'}
const room={id:1,kind:'columns',depth:20,walls:[],lights:[lamp,vent]}
for(const [material,floor] of [['yellow','carpet'],['wood','oak'],['tile','tile'],['paint','tile']]){
  assert.equal(footSurface({...room,profile:{material}}),floor)
}
for(const [floorIndex,surface] of ['stone','tile','oak','resin','linoleum'].entries()){
  assert.equal(footSurface({...room,kind:'municipal',custom:{floorIndex}}),surface)
}
const direct=(frame,r=room)=>roomField(frame,[r])
// A lit pendant and a long twin share the court's 6.37 m datum.
for(const w of [.302,.82]){
  const live={...lamp,practical:true,w,y:28,z:6.37}
  const gym={...room,kind:'school',custom:{sign:1,turn:5},depth:60,emitters:[live]}
  const p={...f,kind:'school',y:28}
  assert(direct(p,gym).lamp>0)
  assert.equal(direct(p,{...gym,emitters:[{...live,energy:0}]}).lamp,0)
}
const a=direct(f),back=direct({...f,yaw:Math.PI})
assert(a.lampPan>.33&&a.ventPan<-.33&&a.lamp>.3&&a.draft>.3)
assert(Math.abs(a.lampPan+back.lampPan)<1e-7)
assert(Math.abs(a.ventPan+back.ventPan)<1e-7)
assert.equal(a.lamp,back.lamp)
const dark=direct({...f,power:[1,1,0,1]})
assert.equal(dark.lamp,0)
assert.equal(dark.draft,a.draft)
const silent=direct({...f,y:17})
assert.equal(silent.draft+silent.lamp,0)
const plugged=direct(f,{...room,walls:[{x:-.54,X:-.45,y:4,Y:6,z:0,Z:3}]})
assert(plugged.draft<a.draft*.66)
assert.equal(a.lamp,plugged.lamp)
assert(direct(f,{...room,profile:{wear:1,age:1}}).rough>
  direct(f,{...room,profile:{wear:0,age:0}}).rough)
assert(direct(f,{...room,profile:{density:0}}).air>direct(f,{...room,profile:{density:1}}).air)
assert(direct(f,{...room,profile:{material:'tile'}}).earlyHz>a.earlyHz)
// A fitting has one continuous position as either the camera or the
// fitting's room changes sides of the streaming threshold.
const next={...room,id:2,lights:[{...lamp,y:1},{...vent,y:1}]}
const before=roomField({...f,y:19.999},[room,next])
const after=roomField({...f,id:2,y:.001},[room,next])
for(const k of ['lamp','draft','lampPan','ventPan'])assert(Math.abs(before[k]-after[k])<.003)
const high={x:0,y:5,z:3.74,id:f.id}
const path=(p)=>transmission(high,{...f,...p},[room])
assert(path({roll:1.12}).pan>.6)
assert(path({pitch:1.11}).hz>1.91*path({pitch:-1.11}).hz)
assert(Math.abs(path({x:.011}).pan-path({x:-.011}).pan)<.01)
const motor=lensDrive()
assert.equal(motor({zoom:3},0).whirr,0)
assert.equal(motor({zoom:1},.05,true).whirr,0)
let clutches=0
for(let i=2;i<40;i++){
  const m=motor({zoom:i<20?1+i*.047:1+19*.047},i*.05)
  if(m.clutch)clutches++
  if(i<20)assert(m.whirr>0)
  if(i>24)assert.equal(m.whirr,0)
}
assert.equal(clutches,2)
assert.equal(motor({zoom:1},3).clutch,0,'no catch-up click')
motor({turn:-3},3.05)
assert.equal(motor({turn:0},3.1).shift,-1)
motor({turn:2.1},3.15)
assert.equal(motor({turn:0},3.2).shift,0)

// Rack focus without moving either zoom group. Hitting a stop, seeking
// and switching direction in a real pull give different shell sounds.
for(const dt of [1/72,1/24,.079,.139]){
  const fixed=lensDrive()
  for(let i=0;i<244;i++){
    const m=fixed({zoom:i<125?1:3.71,focus:i%2},i*dt,i===125)
    assert.equal(m.clutch+m.whirr+m.hunting,0)
  }
  const moving=lensDrive(),n=Math.ceil(1/dt)
  const pulls=[]
  for(let i=0;i<=3*n;i++){
    const q=moving({zoom:Math.exp(dt*Math.max(0,Math.min(i,2*n-i)))},i*dt)
    if(q.clutch)pulls.push(q.clutch)
  }
  assert.deepEqual(pulls,[1,.61,.37])
}

let tests=0,turns=0
for(const start of ['cinema','mall','showroom','banquet','library','cloakroom','survey','columns','municipal','salon','school','stairs','pool','laundry','ramp','house','hotel','bathroom','atrium']){
  for(const seed of [0,2592,3571908897]){
    const controls={zoom:seed===0?0:undefined,density:seed%2,lighting:seed%2,wear:seed%2,complexity:seed%2}
    const {first,choose}=opening(new URLSearchParams({seed,start}),{})
    const route=itinerary(seed,first,choose,controls),rooms=[]
    for(let id=first-1;id<=first+1;id++){
      const prev=rooms.at(-1)
      rooms.push(plan({seed,id,choose:route(id),part:route.part(id),controls,
        entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}))
    }
    const w=walker(seed,()=>{},first),drive=lensDrive()
    for(let i=0;i<60*110;i++){
      const v=w.advance(1/60,rooms)
      if(v.id!==first)break
      if(i%5)continue
      const a=roomField(v,rooms),b=drive(v,v.t)
      if(v.zoom===1&&controls.zoom===0)assert.equal(b.whirr+b.clutch,0)
      for(const x of [...Object.values(a),...Object.values(b)])assert(Number.isFinite(x))
      assert(Math.abs(a.lampPan)<.8&&Math.abs(a.ventPan)<.8)
      for(const x of [a.rough,a.lamp,a.draft,a.rotor,a.live,b.whirr,b.hunting,b.strain,b.contact])
        assert(x>=0&&x<=1)
      assert(a.earlyHz>1400&&a.earlyHz<6000)
      if(b.shift)turns++
      tests++
    }
  }
}
assert(turns>12)

// Only the continuous score is optional. Its prepared vowel oscillators
// are easy to identify. An in-world counter chime remains in either mode.
let clock
class Param{
  constructor(){this.value=0}
  setValueAtTime(v,t){assert(Number.isFinite(v+t));this.value=v}
  setTargetAtTime(v,t,k){assert(k>0);this.setValueAtTime(v,t)}
  linearRampToValueAtTime(v,t){this.setValueAtTime(v,t)}
  exponentialRampToValueAtTime(v,t){assert(v>0);this.setValueAtTime(v,t)}
  cancelScheduledValues(){this.canceled=true}
}
class Node{
  constructor(){for(const k of 'playbackRate delayTime frequency Q pan gain threshold knee ratio attack release detune'.split(' '))this[k]=new Param()}
  connect(dest){assert(dest);this.dest=dest;return dest}
  disconnect(){this.dest=null}
  setPeriodicWave(){clock.vowels++}
  start(t,offset){
    clock.trace?.push({source:this,t})
    clock.alive++;clock.started++
    if(this.buffer&&offset!=null)clock.picks.push(offset)
  }
  stop(t){this.end=t;clock.alive--}
}
class Context{
  constructor(){
    clock=this
    this.sampleRate=44100;this.currentTime=0;this.destination=new Node()
    this.alive=0;this.started=0;this.vowels=0;this.picks=[]
  }
  createBuffer(c,l,sampleRate){const d=Array.from({length:c},()=>new Float32Array(l));return {sampleRate,getChannelData:i=>d[i]}}
  resume(){}
  suspend(){}
}
for(const n of 'Gain Delay BiquadFilter StereoPanner Oscillator Convolver BufferSource DynamicsCompressor WaveShaper PeriodicWave'.split(' '))
  Context.prototype['create'+n]=()=>new Node()
globalThis.window={AudioContext:Context}
function count(search){
  globalThis.location={search}
  const engine=makeAudio(2592),baseline=clock.alive
  engine.active(true)
  for(let i=0;i<60;i++){
    clock.currentTime=i*.05
    engine.modulate({...f,t:clock.currentTime},[room])
  }
  const old=clock.started
  engine.event('route',{...lamp,id:1,kind:'queueTone'})
  const chime=clock.started-old
  assert(chime>10)
  engine.event('step',{speed:1.41,side:1,run:0})
  assert.equal(clock.alive,baseline)
  engine.active(false)
  return {vowels:clock.vowels,chime,picks:clock.picks.slice(-5)}
}
const normal=count(''),quiet=count('?score=0')
assert.deepEqual(normal,count('?score=1'))
assert(normal.vowels>0&&quiet.vowels===0&&normal.chime===quiet.chime)
assert(normal.picks.length===5)
assert.deepEqual(normal.picks,quiet.picks)
console.log({tests,turns,voices:[normal.vowels,quiet.vowels],chime:quiet.chime,matchedOffsets:quiet.picks.length})

// The two inlet bands close before the two outlet bands open. Dry
// breaths retain their random noise offsets and source count at any
// viewing angle. Bending over changes perceived colour at the capsule.
function exertion(pitch){
  globalThis.location={search:'?score=0'}
  const a=makeAudio(1592),base=clock.alive
  a.active(true)
  let t=1
  const ends=[]
  for(let i=0;i<180;i++){
    const stress=(i%60)/59,interval=3.12-2.17*stress+.3*((i*7)%29)/29
    clock.currentTime=t
    a.modulate({...f,t,pitch,stress,run:i<60?0:stress},[room])
    clock.picks=[];clock.trace=[]
    a.event('breath',{stress,interval})
    const nodes=clock.trace,release=nodes[2].t
    assert(nodes.length>=4&&nodes.length<=7)
    for(const n of nodes.slice(0,2))assert(n.source.end<=release)
    for(const n of nodes.slice(2,4))assert(n.source.end<t+interval)
    assert.equal(clock.alive,base)
    ends.push([clock.picks,release-t,nodes[0].source.dest.frequency.value])
    t+=interval
  }
  a.active(false)
  return ends
}
const raised=exertion(.39),lowered=exertion(-.43)
assert.deepEqual(raised.map(a=>a[0]),lowered.map(a=>a[0]))
assert(lowered.every((a,i)=>a[2]<raised[i][2]))
assert(new Set(raised.map(a=>Math.round(a[1]*100))).size>70)

// A route can ask for a close-up and still keep the lens wide. Verify
// the complete Web Audio graph, including the recorder's direct path.
{
  globalThis.location={search:'?score=0'}
  const a=makeAudio(1530),base=clock.alive
  a.active(true)
  a.modulate(f,[room])
  clock.trace=[]
  for(let i=1;i<=16;i++){
    const t=clock.currentTime=i*.05
    if(i===1||i===15)a.event('motor',{duration:.61})
    a.modulate({...f,t,focus:i%2},[room])
  }
  assert.equal(clock.trace.length,0,'a motionless zoom made a sound')
  clock.currentTime=.85
  a.modulate({...f,t:.85,zoom:1.027},[room])
  assert.equal(clock.trace.length,4,'missing shell contact or gear clutch')
  assert.equal(clock.alive,base)
  a.active(false)
}

// Mute leaves the operator walking. Pause holds both clocks. The motor,
// breath and old ring must disappear only in the first case, and the
// very first sound after enabling must always make it through.
function resume(gap,answered=false){
  globalThis.location={search:'?score=0'}
  const audio=makeAudio(2592),baseline=clock.alive
  audio.active(true)
  audio.modulate(f,[room])
  const trace=[]
  clock.trace=trace
  audio.event('route',{...lamp,id:1,kind:'ring'})
  audio.event('breath',{interval:2.5,stress:.19})
  audio.event('step',{speed:1.41,side:1,run:0})
  audio.event('step',{speed:1.04,side:-1,run:0})
  audio.event('step',{speed:-.87,side:1,run:0,reverse:true})
  const prints=trace.filter(({source})=>source.buffer?.sampleRate===16000)
  assert.equal(prints.length,2)
  assert.notDeepEqual(prints[0].source.buffer.getChannelData(0),prints[1].source.buffer.getChannelData(0))
  const before=trace.length
  audio.event('motor',{duration:.61})
  assert.equal(trace.length,before)
  const envelope=({source})=>source.buffer&&source.loop?source.dest.dest.gain:source.dest.gain
  const envelopes=trace.map(envelope)
  assert(envelopes.length>50)
  audio.active(false)
  audio.active(true)
  trace.length=0
  clock.currentTime=.06
  audio.event('relay')
  const fresh=trace.map(envelope)
  trace.length=0
  for(let i=3;i<190;i++){
    clock.currentTime=i*.02
    const t=gap+clock.currentTime
    audio.modulate({...f,t,ringTime:answered?-1:t},[room])
  }
  assert(fresh.length>0&&fresh.every(p=>!p.canceled))
  for(const p of envelopes)assert.equal(!!p.canceled,gap>.22)
  const next=trace.find(d=>Math.abs(d.source.frequency.value-737.44)<.001)
  if(answered)assert(!next,'unheard pickup left the previous phone ringing')
  else assert(Math.abs(next.t-(3.028-gap%3))<1e-5,'cadence jumped on resume')
  assert.equal(clock.alive,baseline)
  audio.active(false)
}
resume(0)
resume(1.34)
resume(7.21)
resume(15,true)

// Compare both seeded room responses with the unrolled exponential
// formula. The first hiss sample checks that the next random draw still
// belongs to the recorder. Float32 rounding may differ by one ulp.
let samples=0
for(const rate of [44100,48000]){
  const buffers=[]
  window.AudioContext=class extends Context{
    constructor(){super();this.sampleRate=rate}
    createBuffer(c,n){
      const b=super.createBuffer(c,n)
      buffers.push(b)
      return b
    }
  }
  makeAudio(2592)
  const rng=random(2592^66741)
  for(const [secs,hz,start,kept] of [[.924,4200,.014,1.48],[5.18,2440,.043,5.18]]){
    const b=buffers.shift()
    for(let i=0;i<2;i++){
      const data=b.getChannelData(i)
      assert.equal(data.length,Math.floor(rate*secs))
      const expected=new Float32Array(data.length)
      let y=0,z=0
      for(let j=Math.floor(rate*start);j<data.length;j++){
        const t=j/rate-start
        y+=(rng()*2-1-y)*(1-Math.exp(-6.283*hz/rate))
        z+=(y-z)*(1-Math.exp(-6369/rate))
        const scatter=secs<kept?z+(y-z)*Math.exp(-2.127*t):y
        expected[j]=scatter*(1-Math.exp(-t*45))*Math.exp(-t*7.7/secs)
      }
      for(let j=data.length;j<Math.floor(rate*kept);j++)rng()
      for(let j=0;j<20;j++)expected[Math.floor((start+.002+.104*rng())*rate)]+=(2*rng()-1)*2.1
      for(let j=0;j<data.length;j++)assert(Math.abs(data[j]-expected[j])<=1e-7)
      samples+=data.length
    }
  }
  assert.equal(buffers.shift().getChannelData(0)[0],Math.fround(2*rng()-1))
}
window.AudioContext=Context
console.log({roomImpulseSamples:samples})

// Changing the transfer should not replace the camera or reset the
// operator. Only a magnetic dub needs modulation sources. Rapid returns
// from Direct share them until the bypass has finished fading.
{
  globalThis.location={search:'?score=0'}
  const a=makeAudio(2592),baseline=clock.alive
  a.active(true)
  function change(mode,d,t){
    clock.currentTime=t
    a.transfer(mode,d)
    a.modulate({...f,t},[room])
  }
  change('camera',1,0)
  assert.equal(clock.alive,baseline)
  change('copy',1,.1)
  assert.equal(clock.alive,baseline+6)
  for(let i=0;i<80;i++){
    const mode=['direct','potato','camera','copy'][i%4]
    change(mode,(i%7)/6,.2+i*.05)
    assert.equal(clock.alive,baseline+6)
  }
  change('potato',1,4.3)
  change('potato',0,4.4)
  change('potato',0,5.25)
  assert.equal(clock.alive,baseline)
  change('potato',1,5.36)
  assert.equal(clock.alive,baseline+6)
  change('direct',1,5.57)
  change('camera',1,6.45)
  assert.equal(clock.alive,baseline)
  a.active(false)
  const copy=tapeProfile('copy')
  assert.deepEqual(tapeProfile('potato',.34),copy)
  assert.equal(tapeProfile('camera').d,0)
  assert.equal(tapeProfile('direct').width,1)
  assert.equal(tapeProfile('potato',-1).d,0)
  assert.equal(tapeProfile('potato',2).d,1)
  console.log({switches:88,extraVoices:6,released:clock.alive===baseline})
}

// Smoothing a filter on identical white samples would still produce a
// recognisable loop in a long empty room. Exercise the splice and rate
// histories twice and compare independent streams against one another.
{
  const path=key=>{
    const values=[]
    const s={playbackRate:{setTargetAtTime(v,t,k){
      assert(v>.92&&v<1.09&&k>0)
      values.push([v,t])
    }}}
    const tick=continuousNoise(s,key)
    for(let i=0;i<1440;i++)tick(i/24)
    assert(s.loopStart>0&&s.loopStart<.25&&s.loopEnd>4&&s.loopEnd<5.03)
    assert(values.length>130&&values.length<280)
    return {start:s.loopStart,end:s.loopEnd,values}
  }
  const paths=[0,491,1331,317732,1029343].map(key=>{
    const p=path(key)
    assert.deepEqual(p,path(key))
    return p
  })
  assert.equal(new Set(paths.map(p=>p.end)).size,paths.length)
  assert.equal(new Set(paths.map(p=>p.values[4][0])).size,paths.length)
}
{
  function feet(seed){
    const r=random(seed)
    return shoes(seed,(a,b)=>a+(b-a)*r())
  }
  const a=feet(813),b=feet(813)
  let peak=0
  const toe=[],heel=[],energy=[]
  for(let i=0;i<120;i++){
    const floor=['stone','tile','oak','carpet','concrete','tread'][i%6]
    const args=[{speed:[.11,.54,1.31,1.72,2.69,4.23,1.06][i%7],side:i%2?1:-1},
      {turn:(i%11-5)*.49},floor]
    const q=a(...args)
    assert.deepEqual(q,b(...args))
    const data=new Float32Array(q.count)
    shoePressure(data,q)
    assert(q.start>=0&&q.start<.031&&q.toe>0&&q.lift>q.toe)
    assert.equal(data[0],0)
    assert(Math.abs(data.at(-1))<.003)
    toe.push(q.toe);heel.push(q.heel)
    let e=0
    for(const s of data){e+=s*s;peak=Math.max(peak,Math.abs(s))}
    energy.push(e/q.count)
  }
  assert(Math.max(...toe)-Math.min(...toe)>.076)
  assert(Math.max(...heel)-Math.min(...heel)>.78)
  assert(peak>.03&&peak<.46)
  assert(Math.min(...energy)>1e-7)
  console.log({shoeContacts:energy.length,peak})
}

// Listener cells can reject remote slabs without changing the order
// of intersections. Check boundary cases and two paths straddling a
// room transition against a separate exhaustive segment test.
{
  const draw=random(34851),u=(a,b)=>a+draw()*(b-a)
  const blocks=()=>Array.from({length:217},()=>{
    const x=u(-24,24),y=u(0,39),z=u(-2.2,2.1)
    return {x,y,z,X:x+u(.01,2.75),Y:y+u(.02,2.14),Z:z+u(.2,4.6)}
  })
  const r={...room,id:1,depth:39,walls:blocks()}
  const s={...room,id:2,depth:39,walls:blocks()}
  const line=(from,to,offset,walls,prior=0)=>{
    let loss=prior
    const a=from.y-offset
    const u=to.x-from.x||1e-8,v=to.y-from.y||1e-8,w=to.z-from.z||1e-8
    for(const p of walls){
      const x=(p.x-from.x)/u,X=(p.X-from.x)/u
      const y=(p.y-a)/v,Y=(p.Y-a)/v
      const z=(p.z-from.z)/w,Z=(p.Z-from.z)/w
      const lo=Math.max(.001,Math.min(x,X),Math.min(y,Y),Math.min(z,Z))
      const hi=Math.min(.993,Math.max(x,X),Math.max(y,Y),Math.max(z,Z))
      if(lo<hi)loss+=.67
      if(loss>1.3)break
    }
    return loss
  }
  for(let i=0;i<4096;i++){
    const from={id:1,x:i%5?u(-22,22):6*(i%7-3),y:u(0,39),z:u(.1,2.6),yaw:u(-3,3)}
    const x=from.x+(i%3?u(-10.2,10.2):[0,-9.7,9.7,9.71,-11.24][i%5])
    const y=from.y+u(-8.01,8.94),z=i%2?from.z:u(.12,5.63)
    const id=y>r.depth?2:1,off=id===1?0:r.depth
    const to={x,y,z}
    const expected=line(from,to,off,id===1?r.walls:s.walls)
    const value=transmission({id,x,y:y-off,z},from,[r,s])
    assert.equal(value.loss,id===1?expected:line(from,to,0,r.walls,expected))
  }
  const panel={...r,walls:[{x:1.9,X:2.1,y:4,Y:6,z:0,Z:3}]}
  const source={x:2,y:5,z:1.54,id:f.id}
  assert(transmission(source,f,[panel]).loss>0)
  assert.equal(transmission({...source,mount:.16},f,[panel]).loss,0)
  panel.walls.push({...panel.walls[0],x:1.2,X:1.4})
  assert(transmission({...source,mount:.16},f,[panel]).loss>0)
}
