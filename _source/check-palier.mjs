import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {lightPlan} from './dist/fittings.js'
import {carMotion,gateMotion} from './dist/palier.js'
import {salonAngle} from './dist/salon.js'
import {walker} from './test-choreography.mjs'
import {opening} from './dist/opening.js'
import {readControls} from './dist/profile.js'
import {itinerary} from './dist/itinerary.js'
import {cuePosition,sectionSpec} from './dist/cue.js'
import {apartmentHeight} from './dist/enfilade-level.js'
import {reflectionPlan} from './dist/varnish.js'
const {abs,min,max,hypot,sin,cos}=Math
const n=+(process.env.PLANS||1704)
let variants=0,stages=0,starts=0,galleries=0,twins=0,raised=0,probes=0
const check=(condition,label,detail)=>{if(!condition)throw Error(label+' '+JSON.stringify(detail))}
const original=plan({id:13,seed:2592,choose:'salon'})
assert(!original.custom.landings)
assert.equal(original.depth,32.4)
for(let i=0;i<n;i++){
  const seed=(i*383+2591)%297149
  const p=plan({id:13,seed,entry:[-9,0,9,3,-6][i%5],choose:'salon',
    controls:{layout:'original',...(i%4===0?{complexity:1,ornament:1,density:1,drift:1}:i%4===1?{weirdness:1,drift:0,ornament:0,density:0}:{})}})
  const c=p.custom,a=c.landings,label=seed+' '+p.entry
  const pitch=3.24+.17*((c.hinge-14)%4.8-1.48)
  assert(abs(pitch-c.pitch)<1e-8)
  const actions=c.stops.map(q=>q.type)
  if(!a){
    if(actions[0]==='folio')actions.shift()
    assert.deepEqual(actions,['enfilade','reprise'])
    continue
  }
  assert.deepEqual(actions,a.before?['palier','enfilade','reprise']:['enfilade','reprise','palier'])
  variants++
  if(a.before)starts++
  if(a.lifts.length===2)twins++
  if(a.sideStair)galleries++
  assert(a.height>a.base+6.48&&a.otherHeight>a.base+3.36)
  for(const l of a.lifts){
    assert(l.x-.92>a.left&&l.x+.92<a.right)
    assert(abs(l.x-a.port)-a.gate>1.343)
  }

  if(a.stair.length){
    raised++
    // While the streaming worker is busy, coat selection cannot rely
    // on a previous or neighbouring room having a mesh yet.
    for(const mesh of [undefined,{waxed:true}]){
      const offset=216.1
      const deck=y=>reflectionPlan([{...p,offset,mesh}],offset+y,.74)
      assert.deepEqual(deck(a.cue.y),[2*a.base,.74])
      assert.equal(deck(a.start-.72)[0],0)
      assert.equal(deck(a.end+.19)[0],0)
      for(const q of a.stair){
        const y=q.y+(q.count-1)*q.tread*.5
        assert(abs(deck(y)[1])<.000001)
      }
    }
    for(const step of a.stair){
      assert.equal(step.marks.length,step.count)
      for(const s of step.marks){
        const [x,y]=at(p,s)
        assert(Number.isFinite(s))
        assert(abs(x-step.x)<.09)
        assert(abs((y-step.y)/step.tread-Math.round((y-step.y)/step.tread))<1e-7)
        stages++
      }
    }
    assert(abs(apartmentHeight(p,p.length))<1e-8)
  }
  for(let s=.01;s<p.length;s+=.103){
    const [x,y]=at(p,s)
    if(y<a.start||y>a.end)continue
    const floor=apartmentHeight(p,s)
    assert(floor>-.0002&&floor<a.base+.0002)
    if(abs(y-a.cue.y)<.2)assert(abs(floor-a.base)<1e-8)
    for(const b of p.walls){
      if(b.z>=floor+2||b.Z<=floor+.011)continue
      const d=hypot(max(0,b.x-x,x-b.X),max(0,b.y-y,y-b.Y))
      check(d>.642,label,{x,y,s,b,d})
    }
    probes++
  }
}
assert(variants>n*.257&&variants<n*.584&&twins&&galleries&&raised&&starts&&starts<variants)
for(let frame=0;frame<1728;frame++){
  const age=frame/168-1
  const car=carMotion(age),other=carMotion(age,true),gate=gateMotion(age)
  assert(car>=-.012&&car<3.121&&other>=0&&other<=3.133&&gate>=0&&gate<=.919)
  assert(gate<=0||abs(car)<.001)
  for(let j=0;j<6;j++){
    assert.equal(salonAngle(j,200+age),0)
    assert.equal(salonAngle(j,400+age),0)
  }
}
console.log({plans:n,variants,starts,twins,galleries,raised,stages,probes})

// Follow the exact path in normal playback, at a reduced cadence and
// while an unscripted run interrupts the vestibule. A door physically
// across the path must still open before the operator reaches it.
let walks=0,frames=0,cuts=0,flights=0
for(const seed of [2587,2590,2591,2593,2599,2600]){
  const {first,choose}=opening(new URLSearchParams({seed,start:'salon'}),{})
  for(const mode of [0,1,2]){
    const mild=mode===1,urgent=mode===2,hz=mode===1?38:72
    globalThis.matchMedia=()=>({matches:mild})
    const controls=readControls(new URLSearchParams(urgent?'drift=1&panic=1&runAt=1.08':'zoom=1&panic=0'))
    controls.layout='original'
    const next=itinerary(seed,first,choose,controls)
    const request=prev=>sectionSpec(prev,first,next,seed,controls)
    const rooms=[]
    for(let i=0;i<4;i++)rooms.push(lightPlan(request(rooms.at(-1))).room)
    const room=rooms[1],c=room.custom,a=c.landings
    assert(a)
    const marker=[]
    const walk=walker(seed,(key,info)=>{if(key==='route')marker.push(info.kind)},first)
    const seen=new Set()
    let last,low=100,peak=0,crossed=false,ended=false,stop=false
    const test=(f,q)=>{if(!q)throw Error('walk '+seed+' '+mode+' at '+f.t)}
    for(let i=0;i<94*hz;i++){
      const f=walk.advance(1/hz,rooms)
      const {x,y,z,progress:s,encounter}=f
      if(f.id!==first){ended=true;break}
      frames++
      test(f,Number.isFinite(f.pitch)&&Number.isFinite(f.yaw)&&Number.isFinite(z))
      if(last)test(f,hypot(last.x-x,last.y-y,last.z-z)<.194)
      last=f
      if(abs(y-c.hinge)<.761){
        crossed=true
        test(f,encounter>6.25&&encounter<19)
      }
      if(y<a.start||y>a.end)continue
      const floor=apartmentHeight(room,s)
      const eye=z-floor
      low=min(low,eye);peak=max(peak,eye)
      test(f,eye>1.113&&eye<2.017)
      if(y>a.middle-.338&&y<a.second+.374)test(f,abs(x-a.port)<a.gate-.376)
      if(f.panic>.5)flights++
      const age=encounter-a.cue.start
      if(age>.04&&age<6.369&&!urgent){
        test(f,abs(floor-a.base)<1e-6&&f.speed<.013)
        if(age>5.28){
          const l=a.lifts[0]
          const dx=l.x-x,dy=l.y-y
          const gaze=(sin(f.yaw)*dx+cos(f.yaw)*dy)/hypot(dx,dy)
          if(gaze>.953)stop=true
        }
      }
      if(mode!==0||age<0||age>6.14||![2587,2590].includes(seed))continue
      for(const clock of [1.587,4.217]){
        if(seen.has(clock)||age<clock)continue
        seen.add(clock)
        const seek=cuePosition(f.t,first,walker(seed,()=>{},first),request)
        let at
        do{at=seek()}while(!at.done)
        for(const k of ['x','y','z','yaw','pitch','lit','exposure','encounter','zoom'])test(f,abs(f[k]-at.frame[k])<1e-6)
        cuts++
      }
    }
    assert(crossed&&ended)
    if(!urgent){
      assert.deepEqual(marker,c.stops.map(q=>q.type))
      assert(stop)
    }
    walks++
  }
}
delete globalThis.matchMedia
assert(flights&&cuts===4)
console.log({walks,frames,cuts,flights})

