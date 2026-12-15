import {marketRain,marketFoley,marketStep} from './promenade-audio.js'
import {vesselSound,locationMix} from './location-audio.js'
import {crossingAt} from './on-location.js'
import {oilerPosition} from './background.js'
import {returningBall} from './bowling-motion.js'
import {sheetPosition} from './loose-sheet.js'
import {makeFootsteps} from './footsteps.js'
import {roomResponse,roomDecay} from './reverb.js'
import {makeOfficeSound,officeFoley} from './office-audio.js'
import {makeRoomTone} from './room-tone.js'
import {makeSling} from './linen-audio.js'
import {laundryDrive} from './drum-audio.js'
import {makeAisle,aisleHorn,lineRelay} from './overflow-audio.js'
import {makeApron,treadPlate} from './gate-audio.js'
import {tapePath} from './tape-audio.js'
import {houseClock} from './house-audio.js'
import {archiveStep} from './stacks-audio.js'
import {poolSpeaker,poolStep,poolPrint} from './pool-audio.js'
import {filmStrip} from './cinema-audio.js'
import {makeProjector} from './projector-audio.js'
import {sectionMix} from './overlook.js'
import {localSound} from './partition-sound.js'
import {palierStep} from './palier-audio.js'
import {mallFoley,treadStrike} from './mall-audio.js'
import {serviceFoley} from './catering.js'
import {roomField,footSurface} from './field.js'
import {makeRunner,walkingBreath,sleeveBrush} from './run-audio.js'
import {makeRecorder} from './recorder.js'
import {queueVisit,visitAge} from './cue-order.js'
import {mechanicalCues,mechanism,movingMechanism} from './mechanics.js'
import {transmission,hallMix,reflections,schoolMix,chamberMix} from './acoustic.js'
import {playScene,reactions,jumpFoley,routeFoley} from './incidents.js'
import {random,clamp} from './plan.js'

/* Original generative audio. Two different spaces for what the microphone
   hears in the office and the distant music that leaks through the walls. */
export function makeAudio(seed){
  const A=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})
  const rng=random(seed^66741),uni=(a,b)=>a+(b-a)*rng(),rate=A.sampleRate,coin=()=>rng()>.5?1:-1
  const scoreOn=new URLSearchParams(globalThis.location?.search||'').get('score')!=='0'
  // Camera handling has its own roll. Turning the camera cannot consume
  // a note from the existing score or change a subsequent footstep.
  const roll=random(seed^0x217bc541),physical=(a,b)=>a+(b-a)*roll()
  const init=(node,dest)=>{if(dest)node.connect(dest);return node}
  function gain(vol,dest){const g=init(A.createGain(),dest);g.gain.value=vol;return g}
  function filter(type,f,q,dest){
    const b=init(A.createBiquadFilter(),dest);b.type=type;b.frequency.value=f;b.Q.value=q;return b
  }
  function pan(x,dest){const b=init(A.createStereoPanner(),dest);b.pan.value=x;return b}
  function smooth(param,v,lag=.16){param.setTargetAtTime(v,A.currentTime,lag)}
  // Continue an existing exponential ramp if the new target would
  // sound identical. Always catch transitions to zero. A tap switching
  // delay lines explicitly invalidates the remembered delay.
  const targets=new WeakMap()
  function nudge(param,v,lag,band){
    const was=targets.get(param)
    if(was!==undefined&&(v===was||v!==0&&Math.abs(v-was)<band))return
    targets.set(param,v)
    smooth(param,v,lag)
  }
  const out=gain(0,A.destination),limiter=init(A.createDynamicsCompressor(),out)
  limiter.threshold.value=-19;limiter.knee.value=11;limiter.ratio.value=4.2;limiter.attack.value=.012;limiter.release.value=.46
  // Small stereo electrets, the high midrange lift of the grille and
  // the slow gain recovery of a camcorder after a nearby impact.
  const treble=filter('lowpass',9780,.61)
  const grille=filter('peaking',2570,.79,treble)
  grille.gain.value=1.38
  const master=filter('highpass',63,.64,grille)
  const dry=gain(.92,master),atmo=gain(1,master),choir=gain(.5,master),air=gain(.5,atmo)
  function roomIR(secs,hz,start,allocated=secs){
    const imp=A.createBuffer(2,Math.floor(rate*secs),rate)
    const rev=init(A.createConvolver(),master)
    rev.buffer=roomResponse(imp,rate,secs,hz,start,allocated,uni)
    return rev
  }
  const short=roomIR(.924,4200,.014,1.48),long=roomIR(5.18,2440,.043)
  const walls=gain(.39,short),vault=gain(.84,long)
  const lateAir=filter('lowpass',2720,-3.01,long)
  const tail=gain(.037,lateAir)
  dry.connect(gain(.83,walls));dry.connect(gain(.86,tail));choir.connect(vault)
  // In the covered bridge, glass and steel return the dry signal
  // before the long terminal echo. No feedback or persistent loop.
  const sides=gain(0),bridgeTone=filter('lowpass',3580,.63,sides)
  dry.connect(bridgeTone)
  for(const [side,lag,level] of [[-.72,.0083,.194],[.68,.0127,.145]]){
    const delay=init(A.createDelay(.04),pan(side,gain(level,master)))
    delay.delayTime.value=lag
    sides.connect(delay)
  }
  // Two banks per direction. A passing door edge changes the relevant
  // wall instantly. Crossfade between taps rather than pitch-sweeping
  // the entire room as a long delay line catches up.
  const early=filter('lowpass',3770,.44)
  dry.connect(early)
  const taps=Array.from({length:5},()=>{
    const ear=pan(0,master)
    const pair=[0,1].map(()=>{
      const volume=gain(0,ear),line=init(A.createDelay(.14),volume)
      early.connect(line)
      return {gain:volume.gain,time:line.delayTime}
    })
    return {pair,ear,index:0,last:-1}
  })
  function updateWalls(f){
    const room=scene.find(r=>r.id===f.id)
    if(!room)return
    const section=sectionMix(f,room)
    const paths=reflections(f,room,section)
    for(let i=0;i<taps.length;i++){
      const a=taps[i],p=paths[i]
      if(Math.abs(p.delay-a.last)>.0045){
        nudge(a.pair[a.index].gain,0,.016,0)
        a.index^=1
        targets.delete(a.pair[a.index].time)
        a.pair[a.index].time.cancelScheduledValues(A.currentTime)
        a.pair[a.index].time.setValueAtTime(p.delay,A.currentTime)
      }else nudge(a.pair[a.index].time,p.delay,.065,.000001)
      nudge(a.ear.pan,p.pan*.69,.081,.0011)
      nudge(a.pair[a.index].gain,p.level*.85,.033,.000038)
      a.last=p.delay
    }
    return section
  }
  const far=gain(.58,short);far.connect(gain(.3,master));far.connect(gain(.28,long))
  const hiss=A.createBuffer(1,Math.floor(rate*5.03),rate)
  const hf=hiss.getChannelData(0)
  for(let i=0;i<hf.length;i++)hf[i]=uni(-1,1)
  const tape=tapePath(A,treble,limiter,hiss,seed)
  function noise(dest){const n=init(A.createBufferSource(),dest);n.buffer=hiss;n.loop=true;return n}
  function oscillator(type,f,dest,at=A.currentTime,end){
    const o=init(A.createOscillator(),dest)
    if(typeof type==='string')o.type=type;else o.setPeriodicWave(type)
    o.frequency.value=f;o.start(at);if(end)o.stop(end)
    return o
  }
  function wobble(param,f,depth,at=A.currentTime,end){
    return oscillator('sine',f,gain(depth,param),at,end)
  }
  const glow=pan(0,atmo),ballast=gain(.41,glow)
  const pressure=makeRoomTone({seed,noise,filter,gain,pan,nudge,oscillator,air,master,ballast,uni})
  const undertow=gain(.4,master)
  for(const [f,v] of [[43.66,.038],[43.86,.028],[65.4,.025],[87.45,.017],[130.68,.0054]]){
    const g=gain(v,pan(uni(-.156,.156),undertow))
    const o=oscillator('sine',f,g)
    wobble(g.gain,uni(.026,.085),v*.42);wobble(o.detune,uni(.07,.12),3.7)
  }
  // A true pause holds the tape and the audio clock together. Mute
  // holds only Web Audio. Keep the gain envelopes for unplayed effects
  // until they finish, so a breath or relay cannot resume in a new room.
  const shortGains=new Map()
  let cutoff=null,sweep=0,lastMod=0
  function transient(dest,until){
    const g=gain(0,dest)
    if(until)shortGains.set(g.gain,until)
    return g
  }
  function contour(at,level,attack,decay,dest,slow=false,music=false){
    const g=transient(dest,music?0:at+attack+decay),v=g.gain
    v.setValueAtTime(.000001,at)
    if(slow)v.exponentialRampToValueAtTime(Math.max(.00002,level*.27),at+attack*.72)
    v.linearRampToValueAtTime(level,at+attack)
    v.exponentialRampToValueAtTime(.000001,at+attack+decay)
    return g
  }
  function rush(at,f,to,q,level,attack,decay,pos,dest=dry,offset){
    const b=filter('bandpass',f,q,contour(at,level,attack,decay,pan(pos,dest)))
    b.frequency.setValueAtTime(f,at);b.frequency.exponentialRampToValueAtTime(to,at+attack+decay*.48)
    const n=noise(b);n.start(at,offset??uni(0,4));n.stop(at+attack+decay+.05)
  }
  function ring(at,f,to,v,span,pos,dest=dry,attack=.005){
    const o=oscillator('sine',f,contour(at,v,attack,span,pan(pos,dest),false,dest===choir),at,at+span+attack+.03)
    o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(to,at+attack+span*.43)
  }
  const recorder=makeRecorder({noise,filter,gain,pan,oscillator,wobble,ring,rush,uni:physical,
    master,treble,atmo,ballast,early,glow,nudge})
  const near=gain(1,recorder.body)
  near.connect(gain(.17,dry))
  const runner=makeRunner({seed,A,init,pan,transient,near,body:recorder.body,rush,route})
  // Air passing through the mouth and nose rises, briefly steadies
  // and ebbs. It reaches the microphone from just behind the capsule.
  function flow(t,hz,end,q,vol,span,pos,out,shape){
    const g=transient(pan(pos,near),t+span)
    const b=filter('bandpass',hz,q,g),n=noise(b)
    const p=g.gain,crest=physical(.28,.47)
    const shoulder=physical(.53,.82),tail=physical(.29,.41)
    const peak=shape?(out?shape.release:shape.draw):crest
    b.frequency.setValueAtTime(hz,t)
    if(shape){
      const throat=hz<800
      const centre=Math.sqrt(hz*end)
      const curve=throat?1/shape.drift:shape.drift
      b.frequency.exponentialRampToValueAtTime(centre*curve,t+span*peak)
      b.frequency.exponentialRampToValueAtTime(centre/Math.sqrt(curve),t+span*.71)
      if(out)vol*=shape.leak
    }
    b.frequency.exponentialRampToValueAtTime(end,t+span*.84)
    p.setValueAtTime(0,t)
    p.linearRampToValueAtTime(vol*.33,t+span*(out?.09:.18))
    p.linearRampToValueAtTime(vol,t+span*peak)
    if(shape){
      // A throat constriction and a little remaining air through the
      // lips give a different envelope to each band of the release.
      const narrow=out?shape.pause:shape.shoulder
      const late=out?shape.tail:tail
      p.linearRampToValueAtTime(vol*narrow,t+span*(peak+.057))
      p.linearRampToValueAtTime(vol*shoulder,t+span*.612)
      p.linearRampToValueAtTime(vol*late*(hz<800?.81:.54),t+span*.789)
    }else{
      p.linearRampToValueAtTime(vol*shoulder,t+span*.59)
      p.linearRampToValueAtTime(vol*tail,t+span*.74)
    }
    p.linearRampToValueAtTime(0,t+span)
    n.start(t,uni(0,4));n.stop(t+span+.01)
  }
  function shoe(t,amp,pos,panic=0,dest=dry){
    const tone=uni(.91,1.12),d=uni(.83,1.12)
    rush(t,154*tone,63,1.34,.83*amp,.014,.39*d,pos,dest)
    ring(t,94*tone,49,.105*amp,.249*d,pos,dest,.009)
    rush(t,560*tone,178,1,.143*amp,.008,.28*d,pos,dest)
    rush(t+.037,250*tone,98,.87,.28*amp,.026,.29*d,pos,dest)
    rush(t+.064,1700,640,1.4,.061*amp,.046,.33*d,pos,dest)
    rush(t+.13,4010*tone,1444,1.46,.014*amp,.075,.27,pos,dest)
    if(panic>.4)rush(t+.064,64,146,.92,.72*panic,.016,.32,0,dry)
  }
  // A rubber sole progressively takes the weight. The heel edge
  // catches once, then two or three shallow ridges scrub the floor as
  // the toe lands. Drive one broadband source with a new pressure curve
  // on every step, preserving the original gait and distant footsteps.
  function plant(t,d,foot,amp,hard){
    const speed=clamp(Math.abs(d.speed),.27,3.8)
    const settle=physical(.045,.087)/(1+.17*speed)
    const lift=settle+physical(.096,.168)/(1+.11*speed)
    const stiff=physical(.81,1.14)*(d.side<0?.91:1.04)
    const hz=stiff*(hard?1590:1160)
    const weight=amp*(d.reverse?.72:1)*(hard?.155:.122)
    const g=transient(pan(foot*.93,dry),t+lift+.38)
    const b=filter('bandpass',hz,hard?.94:.73,g),n=noise(b)
    const p=g.gain
    const press=(a,v)=>p.linearRampToValueAtTime(weight*v,t+a)
    n.start(t,physical(0,4))
    p.setValueAtTime(0,t)
    press(.004,hard?.87:.42)
    press(.016,.052)
    b.frequency.setValueAtTime(hz,t)
    b.frequency.exponentialRampToValueAtTime(hz*.56,t+settle)
    press(settle,0)
    const ridges=2+(roll()<.48?1:0)
    for(let i=0;i<ridges;i++){
      const a=settle+.017*i
      press(a+.004,physical(.31,1.06)*(1-.18*i))
      press(a+.013,physical(.06,.17))
    }
    press(settle+.061,0)
    // The inside edge of the leading shoe sometimes drags as the
    // operator changes direction. Broadloom damps the high edge.
    const scuff=physical(.04,.44)*(d.side<0?1.31:.87)
    const width=physical(.043,.106)
    b.frequency.exponentialRampToValueAtTime(hz*1.56,t+lift)
    b.frequency.exponentialRampToValueAtTime(hz*.73,t+lift+width)
    press(lift,0)
    press(lift+width*.29,scuff)
    press(lift+width*.51,scuff*.57)
    press(lift+width*.67,scuff*.81)
    press(lift+width,0)
    n.stop(t+lift+width+.01)
  }
  const walk=makeFootsteps({A,init,transient,pan,dry,seed,uni})
  function knock(t,amp,pos){
    const a=uni(.86,1.08)
    rush(t,766,210,.61,.41*amp,.002,.17,pos,far)
    ring(t,171*a,127*a,.26*amp,.42,pos,far)
    ring(t,335*a,278*a,.142*amp,.26,pos,far)
    ring(t,561*a,559*a,.045*amp,.53,pos,far)
    rush(t+.008,154,95,1.3,1.34*amp,.01,.46,pos,far)
  }
  function relay(t,amt,pos){
    rush(t,3170,750,1.4,.19*amt,.0018,.104,pos)
    ring(t,554,381,.061*amt,.157,pos)
    rush(t+.026,440,270,.87,.37*amt,.003,.18,pos)
    ring(t+.025,176,168,.064*amt,.37,pos,far)
  }
  // The choir uses changing vowel spectra. Each voice drifts independently,
  // then swells toward a short release as if the tape were running backwards.
  function vowel(f,openness){
    const re=new Float32Array(49),im=new Float32Array(49)
    for(let j=1;j<49;j++){
      const peak=(p,w)=>Math.exp(-(((f*j-p)/w)**2))
      im[j]=(.19+peak(430+openness*286,152)*.96+peak(965+openness*165,212)*.58+peak(2516,194)*.21+peak(3210,280)*.14)/Math.pow(j,.98)
    }
    return A.createPeriodicWave(re,im)
  }
  const note=n=>174.614*Math.pow(2,n/12)
  function voice(at,n,span,vol,pos,reverse,audible=true){
    const f=note(n),shape=rng(),wave=audible&&vowel(f,shape)
    for(const dir of [-1,1]){
      const t=at+uni(0,.19),peak=reverse?.82:.33
      // Draw the same performance with the score disabled. Subsequent
      // shoe, switch and breath variants keep their random sequence.
      const det=dir*uni(2.1,7.61),rate=uni(4.21,5.02),swing=uni(2.2,6.43)
      const drift=uni(.17,.61),range=uni(3.21,7.54)
      if(!audible)continue
      const g=gain(.00001,pan(pos+.21*dir,choir)),p=g.gain
      p.setValueAtTime(.00001,t);p.linearRampToValueAtTime(vol*.33,t+span*peak*.45)
      p.linearRampToValueAtTime(vol,t+span*peak)
      p.exponentialRampToValueAtTime(.00001,t+span*1.14)
      const stop=t+span*1.15
      const o=oscillator(wave,f,g,t,stop)
      o.detune.setValueAtTime(det+(reverse?-22:11),t);o.detune.linearRampToValueAtTime(det,t+span*.45)
      o.detune.linearRampToValueAtTime(det+(reverse?-35:-6),t+span)
      wobble(o.detune,rate,swing,t,stop)
      wobble(o.detune,drift,range,t,stop)
    }
  }
  function bell(t,n,pos,amp){
    const f=note(n)
    for(const [harm,v,ttl] of [[1,.029,5.9],[2.003,.009,3.8],[3.017,.006,2.4],[4.206,.0019,1.7],[5.41,.0011,1.28]]){
      ring(t,harm*f,harm*f*.993,v*amp,ttl,pos,choir,.034)
    }
  }
  const chords=[[0,7,12,15],[-4,3,7,12],[-5,2,7,10],[-7,0,5,8],[-4,0,8,13],[-5,2,7,13],[-12,0,7,12]]
  const motifs=[[19,20,15,12],[12,7,8,5],[15,14,7,12],[7,8,3,0],[12,13,7,8]]
  let music=0.1,phrase=2.3,chord=0,steps=0,nextMod=0,nextDetail=9
  function score(t){
    if(t>=music){
      const shape=chords[chord],span=uni(6.6,10.48)
      for(let i=0;i<shape.length;i++)voice(t+.03+i*uni(.142,.41),shape[i],span*uni(.88,1.24),[.023,.018,.016,.011][i],(i-1.6)*.23,i===2||rng()>.44,scoreOn)
      music=t+span*uni(.62,.95)+(rng()>.8?7:0)
      chord=(chord+(rng()>.68?2:1))%chords.length
    }
    if(t>=phrase){
      const line=motifs[steps++%motifs.length],pos=uni(-.39,.39)
      let start=t+.02
      for(let i=0;i<line.length;i++){
        if(i>1&&rng()<.34)break
        const level=uni(.6,1.05)
        if(scoreOn)bell(start,line[i],pos+.07*i,level)
        start+=uni(1.2,2.31)
      }
      phrase=t+uni(15.6,30.5)
    }
    if(t>nextDetail){
      const pos=coin()*uni(.5,.91)
      ring(t+.02,560,443,.025,1.82,pos,far)
      rush(t+.02,1708,1025,1.4,.057,.003,.18,pos,far)
      nextDetail=t+uni(17,44)
    }
  }
  function held(t,hz,level,span,dest){
    const g=transient(dest,t+span)
    g.gain.setValueAtTime(0,t)
    g.gain.linearRampToValueAtTime(level,t+.011)
    g.gain.setValueAtTime(level,t+span-.012)
    g.gain.linearRampToValueAtTime(0,t+span)
    oscillator('sine',hz,g,t,t+span+.01)
  }
  const apron=makeApron({noise,filter,gain,pan,oscillator,wobble,atmo,nudge,transmission})
  const aisle=makeAisle({A,init,gain,filter,pan,nudge,dry,master,short,targets})
  const effects={ring,rush,knock,shoe,dry,far,uni,held}
  // Keep the receiver, projector and the other sources fixed in room space
  // as the camera turns, even when the operator retraces their steps.
  const playing=new Set()
  const projector=makeProjector({prepareClip,route,stop,playing})
  let scene=[]
  let listener=null,lastBreath=-10,landed=-20,sortingFloor=false,drive=null
  // The conveyor motor is audible through the glazing. The intervening
  // stair enclosure largely cuts it off. Only run this bed in this hall.
  function sortingTone(frame,t){
    const inside=frame.kind==='sorting'
    sortingFloor=inside&&frame.y>14&&frame.y<35&&Math.abs(frame.x)<14&&frame.z<0
    if(!inside){
      if(drive){
        smooth(drive.level.gain,0,.091)
        for(const source of drive.sources)source.stop(t+.8)
        drive=null
      }
      return
    }
    if(!drive){
      const ear=pan(0,atmo),level=gain(0,ear),tone=filter('lowpass',760,.58,level)
      const belt=noise(filter('bandpass',403,1.86,gain(.129,tone)))
      belt.start(t)
      const rotor=gain(.0047,tone)
      drive={level,tone,ear,sources:[belt,oscillator('sine',117.6,rotor),
        oscillator('sine',352.8,gain(.0023,tone)),wobble(rotor.gain,1.69,.0019)]}
    }
    const upstairs=frame.z>0&&frame.y<14&&Math.abs(frame.x)<14
    // The cage line is ahead at the window, shifts to one side on
    // the stairs, and passes behind the camera when it leaves the floor.
    const cart=scene.find(r=>r.id===frame.id)?.custom?.cart
    if(cart){
      const path=transmission({...cart,id:frame.id,z:-2.42},frame,scene)
      nudge(drive.ear.pan,path.pan*(sortingFloor?.67:upstairs?.39:.18),.17,.0014)
    }
    nudge(drive.level.gain,sortingFloor?1:upstairs?.49:.134,.37,.0002)
    nudge(drive.tone.frequency,sortingFloor?2180:upstairs?647:319,.21,1)
  }
  // Two short crossfades at the thresholds keep the door open to
  // the sounds of the larger room until the microphone has passed it.
  function bridgeMix(frame){
    return frame?.kind==='concourse'?clamp(Math.min(frame.y-18.47,33.65-frame.y)/1.17,0,1):0
  }
  function position(s,frame){
    if(!frame||s.id==null||!Number.isFinite(s.x)||!Number.isFinite(s.y))return
    if(s.clip&&s.id===frame.id){
      const room=scene.find(q=>q.id===s.id)
      const c=s.hatch?room?.lease:room?.custom
      const clock=s.hatch?frame.hatchTime:s.waterClock?frame.waterTime:frame.encounter
      const p=c&&movingMechanism(s,c,clock)
      if(p){s.x=p.x;s.y=p.y;s.z=p.z}
    }
    const path=transmission(s,frame,scene)
    const update=(param,value,lag,band)=>{
      if(s.placed)nudge(param,value,lag,band)
      else param.value=value
    }
    update(s.ear.pan,path.pan*(.69+.118/(1+.53*(path.distance||0))),.088,.0011)
    update(s.range.gain,s.level*path.gain,.082,.00039)
    update(s.tone.frequency,path.hz,.093,1.3)
    s.placed=true
  }
  const vessel=vesselSound({gain,noise,oscillator,wobble,filter,pan,nudge,smooth,atmo})
  const carrier=makeSling({pan,gain,filter,position,ring,rush,dry})
  const laundryTone=laundryDrive({A,init,gain,filter,pan,transient,noise,oscillator,
    position,nudge,smooth,dry,routeFoley,effects,seed})
  function stop(s,t,release=.013){
    s.gate.gain.setTargetAtTime(0,t,release)
    playing.delete(s)
  }
  function route(d,t,bank=effects){
    const kind=d.kind
    if(['lastBus','townClock','landingDoors','upperWalk','halfDay','directory'].includes(kind))return
    if(['contents','lotNumber','clearance','awayCup'].includes(kind))return
    if(['passport','precinct','develop'].includes(kind))return
    // The moving cassette and each actual monitor channel use the
    // encounter clock. Keep the unpowered return on its original cue.
    if(kind==='vcr'&&scene.find(r=>r.id===d.id)?.custom?.home)return
    if(['boxOffice','tipUp','leader','changeover','projector','screen'].includes(kind))return
    if(!d.mechanical&&(kind.startsWith('flat')||kind.startsWith('class')))return
    if(!d.mechanical&&['poolLine','water','poolLock','poolTap','poolReturn'].includes(kind))return
    if(['breakfast','serviceLift','foldingRoom','coveredCourse'].includes(kind))return
    if(['swingCard','partCurtain','untuck','pickup'].includes(kind))return
    if(kind==='call'&&scene.find(r=>r.id===d.id)?.custom?.service)return
    if(kind==='counterpart'){
      const trace=scene.find(r=>r.id===d.id)?.custom?.trace
      if(!trace?.visit)return
      d={...d,...trace.source,variant:trace.kind}
    }
    if(['bookDrop','readingLight','dateDue','claim','leftCase','measure','miniature','prediction','spin','recognise','enfilade','ticket','reprise','palier','folio'].includes(kind))return // synced to frame.encounter
    for(const s of playing){
      if((kind==='phone'||kind==='silence')&&s.kind==='ring')stop(s,t+.016,.005)
      if(kind===s.kind&&s.every)stop(s,t)
    }
    if(kind==='silence'||kind==='lateEdition')return
    const page=kind.startsWith('page')
    if(page){
      phrase=Math.max(phrase,t+4.4)
      nextDetail=Math.max(nextDetail,t+4.83)
    }
    const distant=!d.bath&&['choosePath','junction','arch','water','washBack','divider','footsteps','echoBell','gym','schoolBell','ramp','vista','atrium','bleachers','dispatch'].includes(kind)
    const fixed=['crush','footsteps','sleeve'].includes(kind)
    const every=kind==='ring'?3:0
    const level=d.mechanical||d.background?d.level:kind==='lastBell'?3.7:kind==='dispatch'?1.68:kind==='footsteps'?1.26:kind==='crush'?.86:['atrium','gym','ramp'].includes(kind)?1.46:1
    const ear=pan((d.sign||1)*(fixed?.25:.46),distant?far:dry)
    const range=gain(level,ear),tone=filter('lowpass',kind==='dispatch'?1330:6900,page?.67:.36,range),gate=gain(1,d.storage?aisleHorn(d.kind,filter,tone):d.earpiece?poolSpeaker(filter,tone):tone)
    if(d.storage&&['lotVoice','openMic','closeMic'].includes(kind)){
      ear.connect(gain(.521,short))
      ear.connect(gain(.957,long))
    }else if(d.storage){
      ear.connect(gain(kind==='caster'||kind==='looseChain'?.89:.39,long))
    }
    if(d.market&&['directoryTone','liftBell'].includes(kind))ear.connect(gain(.37,long))
    const s={...d,id:fixed?null:d.id,ear,range,tone,gate,every,level,cycle:1,next:t+every,start:t,
      end:t+(d.background?d.span:d.mechanical?(kind==='queueTone'?2.63:kind==='floorDrag'||kind==='lampStart'?1.84:.92):
        ['pinsetter','moonFlower','ventilator','irrigation','palmGlass','ramp'].includes(kind)?6.62:page&&kind!=='pageReply'?6:kind==='ring'?18:4.6)}
    playing.add(s)
    position(s,listener)
    if(d.clip){
      const o=init(A.createBufferSource(),gate)
      o.buffer=d.clip
      // An interrupted take may rejoin a motor already at speed.
      if(d.offset>.015){
        gate.gain.setValueAtTime(0,t)
        gate.gain.linearRampToValueAtTime(1,t+.02)
      }
      o.start(t,d.offset)
      s.end=t+d.span+.097-d.offset
      o.stop(s.end)
    }else if(d.office){
      s.end=officeFoley(d,t,gate,effects)
    }else if(d.partition){
      s.end=localSound(d.partition).foley(d,t,gate,effects)
    }else if(d.precinct){
      s.end=mallFoley(d,t,gate,effects)
    }else if(d.storage){
      s.end=lineRelay(d,t,gate,effects)
    }else if(d.market){
      s.end=marketFoley(d,t,gate,effects)
    }else if(d.service){
      s.end=serviceFoley(d,t,gate,effects)
    }else{
      const key=kind==='recheck'||kind==='call'?scene.find(q=>q.id===d.id)?.profile?.seed:d.variant
      routeFoley(kind,t,gate,bank,key??0)
    }
  }
  let devices=null,resync=false
  const officeSound=makeOfficeSound({prepareClip,route,stop,playing})
  function machinery(frame,t,resume){
    const room=scene.find(q=>q.id===frame.id)
    officeSound(room,frame,t,resume)
    if(!room||!localSound(room.kind)&&!['promenade','overflow','pool','cinema','house','atrium','ramp','showroom','school','municipal','salon','survey','cloakroom','library','banquet','mall'].includes(room.kind)){
      devices=null
      return
    }
    if(devices?.id!==room.id)devices={id:room.id,queue:mechanicalCues(room)}
    // The counter clears as the operator walks by on the return visit.
    // The earlier recorder and the later oven have separate clocks.
    if(room.kind==='promenade')marketRain(devices,room,frame,t,route)
    const stamp=room.custom?.answer?.triggerAt
    const age=room.kind==='house'&&room.custom.returning?
      (Number.isFinite(stamp)&&stamp>=0?frame.t-stamp:-1):frame.encounter
    if(room.kind==='house'&&room.custom.home){
      const step=houseClock(room,frame,devices.second)
      if(step){
        devices.second=step.variant
        route(step,t+Math.max(.006,step.variant-frame.t))
      }
    }
    // The escapement shares the wall clock in the view shader. It can
    // only be heard near the cabinet and never plays missed seconds.
    if(room.kind==='municipal'&&room.custom.clock){
      const second=Math.floor(frame.t+.067)
      if(devices.second!==second){
        devices.second=second
        const {x,y,z}=room.custom.board
        const reach=clamp(1-Math.hypot(frame.x-x,frame.y-y)/8.7,0,1)
        if(reach>0&&frame.t-second<.119)
          route({kind:'escapement',id:room.id,x,y,z:z+.958,variant:second,
            mechanical:true,level:.68*reach},t+Math.max(.006,second-frame.t))
      }
    }
    // Warm up one small dry sound at a time during the approach. At
    // most one room's clips are kept, regardless of the length of a walk.
    devices.pending=null
    const visit=queueVisit(devices.queue,age)
    let used=false
    for(const cue of devices.queue){
      const late=visitAge(cue,age,visit,frame.waterTime)-cue.at
      const expired=cue.film?(cue.copy?frame.y>room.custom.down.y+1.23:frame.y>room.custom.front+.84):late>(cue.span||.129)
      if(expired){
        // A scheduled source keeps its own reference until the tail
        // ends. The queue need not retain completed clips for rejoining.
        cue.heard=true;cue.tick=null;cue.clip=null
        continue
      }
      if(cue.heard)continue
      if(cue.span&&!cue.clip){
        if(!used){prepareClip(cue,1.31);used=true}
        if(!cue.clip){devices.pending??=cue;continue}
      }
      if(cue.film){
        const part=filmStrip(cue,frame,room.custom)
        if(part)route({...cue,offset:part.offset},t+part.delay)
        continue
      }
      if(late<-.071)continue
      cue.heard=true
      // Account for the scheduling margin when rejoining a contact.
      // Two doors starting together retain the same phase even if only
      // one buffer was complete before the first audible frame.
      const delay=Math.max(.006,-late)
      route({...cue,offset:Math.max(0,late+delay)},t+delay)
    }
  }
  function prepareClip(q,budget){
    // Identical devices across glass share a dry buffer when it is
    // still in the queue. Joining after the original is also safe.
    if(q.original?.clip){q.clip=q.original.clip;q.tick=null;return}
    const rate=24000
    q.tick??=mechanism(q,rate)
    const data=q.tick(budget)
    if(!data)return
    q.clip=A.createBuffer(1,data.length,rate)
    q.clip.getChannelData(0).set(data)
    q.tick=null
  }
  // A service hatch follows the walk, even while a separate encounter
  // is in progress. Never replay the start on a visit to the other side.
  let hatch
  function slideHatch(frame,t,resume){
    if(hatch?.id!==frame.id){
      const room=scene.find(q=>q.id===frame.id)
      hatch=room?.lease?.shutter?localSound('lease').cues(room)[0]:{id:frame.id}
    }
    const age=frame.hatchTime??-1
    if(!hatch.span)return
    if(age>=hatch.span){
      hatch.clip=null;hatch.tick=null
      return
    }
    if(!hatch.clip)prepareClip(hatch,1.31)
    if(age<0||!hatch.clip||hatch.heard&&!resume)return
    route({...hatch,offset:age+.006},t+.006)
    hatch.heard=true
  }
  function trackSources(frame,t){
    listener=frame
    for(const s of playing){
      if(t>=s.end||s.every&&s.id!=null&&s.id!==frame.id){
        stop(s,t,.15)
        continue
      }
      if(s.kind==='sisterShip')s.y=crossingAt(t-s.start)-7.62
      if(s.kind==='cabinBells')s.y=22.886+2.235*clamp(Math.floor((t-s.start-.284)/.604),0,4)
      if(s.kind==='weatherMap')s.y=18.133+s.sign*2.39*clamp(Math.floor((t-s.start-.5)/1.583)-1,-1,1)
      if(s.kind==='laneOiler')s.x=oilerPosition(s.sign,t-s.start)
      if(s.kind==='returnRoll'){
        s.origin??=[s.x,s.y]
        const d=returningBall(t-s.start)
        s.x=s.origin[0]-d*s.dx;s.y=s.origin[1]-d*s.dy
      }
      if(s.kind==='printout')[s.x,s.y]=sheetPosition(s.site,t-s.start)
      if(s.kind==='washBack')s.y=s.from+s.travel*clamp((t-s.start-.32)/4.92,0,1)
      if(s.kind==='wetSteps'){
        s.origin??=[s.x,s.y]
        const d=.574*clamp(Math.floor((t-s.start-.266)/.661),0,4)
        s.x=s.origin[0]+Math.sin(s.theta)*d
        s.y=s.origin[1]+Math.cos(s.theta)*d
      }
      if(s.kind==='houseBall'||s.kind==='irrigation'){
        const age=t-s.start
        if(s.kind==='houseBall'){
          const u=clamp((age-.73)/1.26,0,1)
          const d=.794*u*(1.22-.22*u)
          const ball=scene.find(r=>r.id===s.id)?.custom?.rolling
          s.x=ball?ball.x-ball.dx*d:s.sign*(-3.612-d)
          if(ball)s.y=ball.y-ball.dy*d
        }else s.y=8.49+6*clamp((age-.43)/2.69,0,1)
      }
      if(s.kind==='gym'&&s.id===frame.id){
        const u=clamp((frame.encounter-.52)/3.2,0,1)
        s.origin??=s.x
        s.x=s.origin+4.8*s.sign*u*(2-u)
      }
      position(s,frame)
      if(s.every&&t+.091>=s.next){
        routeFoley(s.kind,Math.max(t+.003,s.next),s.gate,effects,s.cycle++)
        s.next=Math.max(t,s.next)+s.every
      }
    }
  }
  function event(type,d={}){
    let t=A.currentTime+.012
    const p=(d.sign||1)*.72
    if(type==='route'){
      route(d,t)
    }else if(type==='jump'){
      if(d.kind==='impact')landed=t
      jumpFoley(d.kind,t,d.sign||1,effects)
    }else if(type==='motor'){
      // Preserve the original pad noise offset. The recorder applies
      // it only on a measured change in focal length.
      recorder.request(t,d.duration,uni(0,4))
    }else if(type==='impact'){
      rush(t,118,55,.63,1.3,.018,.77,.1)
      ring(t,95,37,.28,.46,-.08)
      rush(t,1020,350,2,.41,.003,.29,.26)
      knock(t+.094,.78,-.31)
      rush(t+.13,900,326,1.23,.31,.05,.79,.07)
      ring(t+.125,2912,2854,.014,7.23,0,dry,.23)
    }else if(type==='wheeze'){
      const v=d.level
      rush(t,1634,677,2.4,.257*v,.23,1.9,d.side*.21)
      rush(t,437,277,2.8,.29*v,.17,1.66,d.side*.21)
      ring(t+.08,417,374,.014*v,1.3,.1,dry,.19)
      rush(t+.54,1488,512,1.82,.14*v,.167,1.51,.1)
      ring(t+.43,204,137,.013*v,1.64,.07,dry,.23)
    }else if(type==='step'){
      const speed=Math.abs(d.speed),power=clamp(speed*.72,.21,1.43)
      const amp=power*uni(.84,1.03)*(d.side<0?.94:1.04)
      const side=d.side*uni(.061,.144),bridge=bridgeMix(listener)
      const here=scene.find(r=>r.id===listener?.id)
      const surface=footSurface(here,listener)
      const tread=surface==='tread',stone=surface==='stone',parquet=surface==='oak'
      const resilient=surface==='linoleum'||surface==='tile'||surface==='resin'
      const body=amp*(parquet?.83:stone?.83:tread?.81:resilient?.88:.93-.19*bridge)
      const print=!d.wet&&!d.reverse?walk(t,d,listener,surface,body,side,here):null
      const foot=print?.pan??side
      const contact=print?.trace
      const heel=amp*(print?.heel??1)*(contact?.54+.69*contact.strike:1)
      const tip=amp*(print?.tip??1)*(contact?.59+.811*contact.ball:1)
      const lead=contact?.land??0
      const toe=(print?.toe??.074)-lead
      // A brass stair edge and an answering step stay on the original
      // gait clock, even if the heel settles after the ball of the foot.
      const plantAt=t+(print?.start??0)
      t=plantAt+lead
      if(here?.kind==='salon'&&here.custom.landings&&!d.wet&&!d.reverse)
        palierStep(here.custom.landings,listener,plantAt,heel,foot,effects)
      if(here?.kind==='enfilade'&&here.custom.steps?.length&&!d.wet&&!d.reverse)
        localSound(here.kind).stairEdge(here.custom,listener,plantAt,heel,foot,effects)
      if(d.reverse){
        // A tentative toe-first step with a trailing sole.
        rush(t,375,141,1.2,.186*amp,.018,.28,foot)
        shoe(t+.047,.59*amp,foot)
        rush(t+.087,2265,601,.82,.078*amp,.039,.41,foot)
      }else if(d.wet)shoe(t,amp*.44,foot,d.run)
      else if(d.run>.4){
        const lift=contact?.57+.57*contact.strike:1
        const lag=contact?Math.min(0,toe)+print.press+.046*contact.ball:.064
        rush(t+lag,64,146*lift,.92,.72*d.run*lift,.016,.32,0,dry)
      }
      const soft=surface==='rubber'||surface==='carpet'
      if(d.reverse&&!d.wet)plant(t+physical(.003,.019),d,foot,amp,d.hard&&!soft||stone||tread||parquet||resilient||sortingFloor)
      if(d.squeak){
        // A damp rubber sole sticks to the sealed maple on each right step.
        const level=amp*d.squeak
        ring(t+.025,985,1550,.036*level,.088,foot,dry,.009)
        ring(t+.094,1520,768,.022*level,.075,foot,dry,.006)
        rush(t+.026,2784,1330,1.1,.083*level,.019,.167,foot)
      }
      if(here?.kind==='promenade'&&!d.wet&&!d.reverse)
        marketStep(here.custom,listener,plantAt,heel,foot,effects)
      if(!d.wet&&speed>1.82&&rng()<.66){
        // The camera strap brushes the sleeve when the arm swings.
        const curl=contact?((print.key>>>18)&127)/127:.5
        const slip=contact?.281+.54*print.slip+.381*contact.ball:1
        const at=contact?plantAt+.012+.097*curl:plantAt+.038
        if(print&&listener&&!listener.panic){
          const c=sleeveBrush(print.key,listener,d.side)
          rush(at,1277*c.skew,527*c.skew,1.08,.054*power*slip*c.low,c.rub,.417*c.span,-foot,near)
          rush(at+c.delay,3762*c.skew,1971*c.skew,1.26,.025*power*slip*c.high,c.edge,.182*c.span,-foot,near)
        }else{
          rush(at,1053,253,.64,.062*power*slip,.031+.044*curl,.37+.28*curl,-foot,near)
          rush(at+.046,3016,788,1.43,.029*power*slip,.022+.028*curl,.26+.16*curl,-foot,near)
        }
      }
      if(d.wet){
        poolStep(t,d,listener,here,amp,foot,effects)
      }else if(bridge>0){
        treadPlate(listener,t,amp,foot,effects)
        // A damped hollow plate beneath ribbed carpet, with a little
        // brush against the ridges as the weight comes off each sole.
        ring(t+.014,113,89,.039*heel*bridge,.427,foot,dry,.016)
        ring(t+.028,337,313,.011*heel*bridge,.27,-foot,dry,.009)
        for(let j=0;j<3;j++)
          rush(t+toe+.052+j*.019,1310-j*116,734,1.39,.044*amp*bridge,.007,.084,foot)
      }else if(tread){
        treadStrike(t,listener,here.custom,amp,foot,dry,effects)
      }else if(surface==='glass'){
        archiveStep(here.custom,listener,t,d.side,heel,tip,toe,foot,effects)
      }else if(surface==='vinyl'){
        // A thin finish bonded to the suspended gallery deck.
        rush(t+.003,1338,471,1.39,.083*heel,.005,.154,foot)
        ring(t+.013,163,126,.033*heel,.256,-foot)
        ring(t+toe,292,241,.012*tip,.109,foot)
      }else if(surface==='concrete'){
        // Dry aggregate has a shorter, less pitched tick than terrazzo.
        rush(t,physical(1478,2347),518,.91,.103*heel,.004,.127,foot)
        ring(t+.009,229,174,.023*heel,.128,foot)
        rush(t+toe+.006,714,321,1.42,.069*tip,.019,.118,-foot,dry,physical(0,4))
      }else if(surface==='quarry'){
        if(here?.kind==='pool')poolPrint(t,listener,here.custom,amp,foot,effects)
        rush(t+.002,2381,853,1.17,.11*heel,.004,.163,foot)
        ring(t+.008,421,349,.022*heel,.115,foot)
        ring(t+toe+.009,232,175,.017*tip,.156,foot)
      }else if(surface==='rubber'){
        const flights=scene.find(r=>r.id===listener.id).custom.flights
        const s=listener.y<flights[0].base?flights[0]:flights[1]
        const phase=(listener.y-s.base)/s.run
        // A little aluminium edge only on contact with a stair nosing.
        const edge=Math.max(0,1-Math.abs(phase-Math.round(phase))*4)
        rush(t,837,377,1.4,.088*heel,.009,.156,foot)
        ring(t+.014,183,137,.022*heel,.151,-foot)
        if(edge>.06)ring(t+.008,1301,1178,.012*amp*edge,.159,foot)
      }else if(surface==='carpet'&&d.hard){
        rush(t+.013,579,303,1.12,.061*heel,.023,.163,foot)
      }else if(stone){
        // A hard, bright heel on terrazzo and the forefoot landing
        // almost flat. The actual counter glazing supplies the echo.
        const sole=uni(.91,1.08)*(contact?.84+.31*contact.strike:1)
        const at=t+(contact?print.press*(.61-.49*contact.strike):.002)
        rush(at,2638*sole,938,1.12,.106*heel,.003,.138,foot)
        ring(at+.004,371*sole,267,.026*heel,.143,foot)
        rush(t+toe,1493*sole,548,.83,.071*tip,.008,.182,foot)
        ring(t+toe+.003,219*sole,190,.019*tip,.165,foot)
      }else if(resilient){
        // A thin finish bonded to the slab. The jute backing on the
        // yellow floor takes the bright edge off each strike.
        const edge=surface==='linoleum'?.45:surface==='resin'?.78:1
        const hz=physical(1760,2140)*(.67+.33*edge)
        rush(t+.004,hz,742,1.15,.105*heel*edge,.004,.161,foot)
        ring(t+.011,284*edge+57,209*edge+37,.026*heel,.162,foot)
        rush(t+toe+physical(-.003,.009),845,533,1.35,.071*tip,.014,.113,foot)
      }else if(parquet){
        // The short wooden blocks and the floor beneath them speak
        // separately. An occasional loose joint squeaks as weight lifts.
        const key=Math.floor(listener.x*2.7)+Math.floor(listener.y*1.35)*11
        const timber=print?.trace?.heel
        const size=timber?.89+.22*timber.texture:.92+.012*((key*387)&15)
        const load=timber?.play??0
        ring(t+.012,126*size,104,.039*heel,timber?.32+.21*load:.46,foot)
        ring(t+.016,247*size,238*size,.016*heel,timber?.231+.15*load:.331,foot)
        rush(t+.002,1322,676,1.5,.091*heel,.004,.106,foot)
        if((key&7)===2){
          const a=plantAt+(timber?print.lift:.16)
          const strength=amp*(timber?load*(.69+.67*timber.joint):1)
          rush(a,987*size,568,5.1,.108*strength,.043,.218,foot)
          ring(a+.014,596*size,437*size,.012*strength,.246,foot,dry,.04)
        }
      }else if(listener?.kind==='school'){
        // A short maple board mode under the rubber sole, with a much
        // brighter heel strike in the locker corridors.
        const wood=hallMix(listener.y,scene.find(q=>q.id===listener.id),listener.x)
        ring(t+.009,149,112,.036*heel*wood,.39,foot)
        ring(t+.017,304,298,.013*heel*wood,.3,-foot)
        rush(t+.004,1920,670,1.33,.106*heel*(1-.79*wood),.006,.169,-foot)
        ring(t+.02,371,307,.026*heel*(1-.73*wood),.193,foot)
      }else if(d.hard&&!(soft&&listener?.kind==='concourse')||sortingFloor||listener?.kind==='laundry'){rush(t,1860,550,1.25,.096*heel,.005,.173,-d.side*.19);ring(t,263,183,.027*heel,.14,.12)}

      if(d.follow)shoe(plantAt+.245,.78,-d.side*.48,0,far)
    }else if(type==='extra'){
      shoe(t,.94,p,0,far);shoe(t+.51,.99,p*.78,0,far)
    }else if(type==='breath'){
      if(t-lastBreath<.56)return
      lastBreath=t
      const strain=clamp(d.stress,0,1)
      // Coming off a run, hold a breath to listen to the medal or
      // read a changing line. Let the previous pant finish naturally.
      const cup=listener?.action==='awayCup'?listener.encounter-384:-1
      const level=cup>=0?.097+.87*clamp((cup-1.88)/.83,0,1):
        listener?.action==='extension'&&listener.encounter>=0?
          .061+.879*clamp((listener.encounter-1.31)/.91,0,1):1
      const i=d.interval,power0=uni(.83,1.11),pitch0=uni(.9,1.11)
      const at=t+i*uni(.366,.479),pos=uni(.018,.089)
      const work=runner.effort(listener,at,i)??walkingBreath(seed,listener,strain,i)
      const a=(.017+.044*strain+.094*strain**2)*level*power0*work.level
      const release=at+i*work.release,pitch=pitch0*work.pitch
      let draw=i*physical(.273,.344)*work.draw,exhale=i*physical(.324,.478)*work.out
      // Even at a fast cadence the previous flow must have ceased
      // before the operator draws air the other way.
      if(work.shape){
        draw=Math.min(draw,Math.max(.061,release-t-.023))
        exhale=Math.min(exhale,Math.max(.09,t+i-release-.033))
      }
      const inhale=a*work.inLevel,mouth=work.mouth,opening=work.opening
      flow(t,1117*pitch,1670*opening,1.12*mouth,inhale*.57,draw,pos,false,work.shape)
      flow(t+.023,526*pitch,370*mouth,1.35,inhale,draw*.86,-pos,false,work.shape)
      flow(release,1080*pitch,431*mouth,1.27*mouth,a*.82,exhale,-pos,true,work.shape)
      flow(release+.007,465*mouth,288,1.91,a*1.07,exhale*.91,pos,true,work.shape)
      if(strain>.48){
        const lip=work.lip,chest=work.chest
        rush(t+.031,2189,1031,2.1,a*.35*lip,.063,i*.54,-pos)
        if(work.shape){
          const {throat,constriction}=work.shape
          rush(release+.014,throat*1.127,throat*.884,8.3*constriction,.173*strain*level*chest,.084,i*.739,.053)
        }else rush(release+.02,227*pitch,132,5.6,.182*strain*level*chest,.09,i*.83,.067)
        if(rng()<.36)rush(release+.13,866,425,2.3,.093*strain*level*lip,.059,i*.55,-.03)
      }
    }else if(type==='relay'){relay(t,d.level??.91,p)}
    else if(type==='panic'){
      rush(t,592,73,.66,.23,.062,1.27,-.23)
      ring(t,57,38,.103,3.6,.0,far,.073)
    }else if(type==='incident'){
      if(reactions[d.kind]){
        playScene(d.kind,t,d.sign,{ring,rush,knock,relay,shoe,voice,bell,far,dry,choir,uni})
      }else if(d.kind==='broadcast'){
        ring(t+.68,331,313,.017,2.67,-.23,far,.47)
        rush(t+2.91,4521,1311,.87,.129,.026,.64,-.25)
        relay(t+3.23,.86,-.23)
      }else if(d.kind==='through'||d.kind==='fall'){
        rush(t,1418,213,.96,.36,.225,.81,-.18)
        rush(t+.06,140,51,.7,.56,.14,.65,.38)
        if(d.kind==='fall'){knock(t+.44,.9,.03);rush(t+.43,139,70,.85,1.09,.02,.46,.05);relay(t+.48,.53,.26)}
      }else if(d.kind==='sight'){
        // A closer bleeding off pressure, then the small catch in its
        // travel. Leave space for the footsteps beyond the partition.
        const k=d.pace??1
        rush(t+.08*k,806,304,1.5,.103,.38*k,2.07*k,p,far)
        ring(t+.37*k,373,409,.014,.96*k,p,far,.24*k)
        rush(t+1.38*k,1464,378,1.8,.086,.092*k,.72*k,p,far)
        ring(t+2.18*k,297,282,.024,.22,p,far)
      }else if(d.kind==='flicker'){

        rush(t+.16,2280,617,6,.053,.015,.52,p)
      }else if(d.kind==='knocks'||d.kind==='wrong'){
        knock(t,.74,p);knock(t+.286,.55,p);knock(t+1.04,.92,p*.56)
        if(d.kind==='wrong')knock(t+4.18,.92,-p)
      }else if(['scrape','chase','quiet'].includes(d.kind)){
        const time=t+(d.kind==='quiet'?2.9:0)
        rush(time,1325,247,6,.153,.51,2.16,-p,far)
        rush(time,416,770,4,.28,.7,1.87,p,far)
        ring(time,173,228,.078,2.71,-p,far,.42)
        ring(time,684,587,.027,2.52,p,far,.38)
        knock(time+1.18,.55,p)
      }else if(d.kind==='ballast'){
        relay(t,.67,p);rush(t+.1,472,143,3.15,.152,.27,2.41,p,far)
      }else if(['inspection','seeking'].includes(d.kind)){
        rush(t,1536,1113,8,.057,.27,1.73,.14)
      }else if(d.kind==='tapeJam'){
        rush(t,4458,1211,.77,.076,.031,2.42,.09)
        ring(t,377,88,.024,1.85,.01)
      }else if(d.kind==='doubleLook'){knock(t,.64,p);knock(t+3.09,.39,p)}
      else if(d.kind==='secondWind'){shoe(t+.11,1.12,-p,0,far);shoe(t+3.26,1.41,p,0,far)}
    }
  }
  function catchUp(frame,t,skipped){
    // Use the set captured on mute. A new footfall, phone or switch
    // can already be queued on the first frame after enabling sound.
    if(!cutoff)return
    const cancel=p=>{p.cancelScheduledValues(t);p.setValueAtTime(0,t)}
    for(const p of cutoff.gains)cancel(p)
    for(const s of cutoff.sources){
      if(!playing.has(s))continue
      const calling=s.kind==='ring'&&frame.ringTime>=0&&frame.action!=='callback'
      if(calling&&s.id===frame.id&&s.end>t+skipped){
        // Keep the cadence. The phone can also be lifted while muted.
        s.end-=skipped
        s.next-=skipped
        const missed=Math.max(0,Math.ceil((t-s.next)/s.every))
        s.next+=missed*s.every
        s.cycle+=missed
      }else{
        cancel(s.gate.gain)
        playing.delete(s)
      }
    }
  }
  // The earlier pressure and relay sequences were dispatched once at
  // a stop. A bookmark or a long mute can enter between contacts. The
  // encounter clock survives both, even when no AudioContext existed.
  function joinStop(f,now){
    // A machine can already be running when the microphone comes on.
    // If the operator has continued walking, its clock lives on the
    // event, with no associated camera action.
    const type=f.aside?.unseen??f.action
    const room=scene.find(r=>r.id===f.id),bg=room?.background
    // A turn or an unrelated foreground sound doesn't own this clock.
    if(room?.custom?.show)for(const d of room.custom.show.events){
      if(d.t!=null&&f.t-d.t<d.span)joinRoute(d,f.t-d.t,now)
    }
    if(bg?.t!=null&&f.t-bg.t<bg.span)joinRoute(bg,f.t-bg.t,now)
    if(!type)return
    if(!f.aside&&!['dispatch','delivery','board','release','extension','inside','drain',
      'surveillance','ascent','gym','ramp','atrium'].includes(type))return
    const c=room?.custom
    const cue=f.aside||c?.stops?.find(q=>q.type===type&&(type!=='drain'||
      (q.device==='mirror')===!!c.ball?.y))
    if(!cue)return
    let age=f.aside?.age??(type==='release'?f.screenTime:f.encounter)
    let {atX:x,atY:y,z}=cue,kind=type,variant=0
    if(f.aside)({x,y,z}=f.aside)
    else if(type==='drain'){
      if(!c.ball)return
      variant=c.ball.x
      if(c.ball.y)kind='mirror'
    }else if(type==='ascent'){
      kind=cue.scene
      if(kind==='lift'&&c.wrongWay&&age>3.44){
        kind='counterweight';age-=3.44;z+=.95
      }
    }else if(type==='gym'&&age>=3.98){
      kind='bleachers';age-=3.98
      x=c.bleachers.x;y=c.bleachers.y;z=undefined
    }
    if(!(age>=0&&age<(kind==='ramp'?5.72:f.aside?5.62:4.2)))return
    joinRoute({id:f.id,kind,x,y,z,theta:cue.theta,sign:cue.sign||c?.sign||1,variant},age,now)
  }
  function joinRoute(d,age,now){
    for(const s of playing)if(s.id===d.id&&s.kind===d.kind)return
    // Do not advance the score or step streams. Draw a noise offset
    // even for skipped contacts so a second mute keeps the same take.
    const draw=random(seed^Math.imul(d.id+29,0x39183)^d.kind.charCodeAt(0))
    const start=now+.012
    route(d,start-age,{
      uni:(a,b)=>a+(b-a)*draw(),
      ring(at,...args){if(at>=start)ring(at,...args)},
      rush(at,...args){
        const offset=4*draw()
        if(at>=start)rush(at,...args,offset)
      }
    })
  }
  function modulate(frame,rooms=[]){
    scene=rooms
    const t=A.currentTime
    if(frame.pushTime>=0)runner.pressure(frame,t)
    runner.prepare(frame)
    if(t<nextMod){
      // A seek can arrive one second before two long movements.
      // Use a fraction of a millisecond between acoustic updates.
      const pending=devices?.id===frame.id&&devices.pending
      if(hatch?.id===frame.id&&hatch.tick&&t>=(hatch.ready??0)){
        prepareClip(hatch,.48)
        hatch.ready=t+.009
      }
      if(pending&&!pending.clip&&t>=(devices.ready??0)){
        prepareClip(pending,.48)
        devices.ready=t+.009
      }
      return
    }
    nextMod=t+.037
    const {stress,run,lit,hush,blink,blackout,duck,kind}=frame
    const skipped=resync&&listener?frame.t-listener.t-(t-lastMod):0
    const joining=!listener||skipped>.22
    lastMod=t
    if(skipped>.22){
      // Muting a running tape suspends the audio clock only. Discard
      // stale contacts, but preserve timing on a true pause or hidden tab.
      catchUp(frame,t,skipped)
      if(devices)for(const cue of devices.queue){
        cue.heard=false
        if(cue.film)cue.next=undefined
      }
    }
    cutoff=null
    if(t>=sweep){
      for(const [p,end] of shortGains)if(end<t)shortGains.delete(p)
      sweep=t+.51
    }
    tape.sweep(t)
    const field=roomField(frame,rooms)
    const power=(1-.9*blackout)*(1-.96*blink)*(kind==='below'&&frame.z<0?.27:1)
    recorder.update(frame,t,field,power,resync)
    const section=updateWalls(frame)
    pressure(frame,field,section,t,resync)
    resync=false
    trackSources(frame,t)
    if(joining)joinStop(frame,t)
    machinery(frame,t,skipped>.22)
    slideHatch(frame,t,skipped>.22)
    sortingTone(frame,t)
    vessel(frame,t,kind==='ferry'?scene.find(r=>r.id===frame.id):null)
    aisle(frame,kind==='overflow'?scene.find(r=>r.id===frame.id):null,t,skipped>.22)
    apron(frame,kind==='concourse'?scene.find(r=>r.id===frame.id):null,t)
    projector(frame,t,kind==='assembly'?scene.find(r=>r.id===frame.id):null,skipped>.22)
    laundryTone(frame,t,skipped>.22)
    carrier(frame,t,kind==='laundry'?scene.find(r=>r.id===frame.id)?.custom:null)
    const sleep=frame.sleep||0,shock=Math.exp(-Math.max(t-landed,0)*1.3)
    const under=kind==='below'&&frame.z<0
    const civic=kind==='overflow'||kind==='showroom'||kind==='municipal'||kind==='salon'||kind==='survey'||kind==='cloakroom'
    const reading=localSound(kind)&&frame.action||kind==='library'&&['bookDrop','readingLight','dateDue','lateEdition'].includes(frame.action)
    const shopping=kind==='promenade'&&['lastBus','townClock','landingDoors','directory','halfDay'].includes(frame.action)||kind==='mall'&&['passport','precinct','develop'].includes(frame.action)
    const screening=kind==='cinema'&&['tipUp','leader','changeover'].includes(frame.action)
    const baths=kind==='pool'&&['water','poolLine','poolLock','poolTap','poolReturn'].includes(frame.action)
    const serving=kind==='banquet'&&['breakfast','serviceLift','foldingRoom','coveredCourse'].includes(frame.action)
    const blend=kind==='ferry'||kind==='studio'?locationMix(frame):kind==='overflow'?section:civic||kind==='mall'||kind==='library'||kind==='banquet'?chamberMix(frame,scene.find(q=>q.id===frame.id)):section||schoolMix(frame,rooms)
    const open=kind==='atrium'||kind==='ramp'||sortingFloor
    const tiled=kind==='laundry'||kind==='bathroom'
    const hard=kind==='forks'||kind==='pool'||kind==='concourse'||kind==='stairs'||under||open||tiled
    const space=kind==='house'?.12:kind==='forks'?.72:kind==='bathroom'?.32:tiled?.56:sortingFloor?.86:kind==='sorting'?.245:kind==='atrium'?.69:kind==='ramp'?.82:kind==='pool'?.91:kind==='concourse'?.79:under?.77:kind==='stairs'?.65:kind==='hotel'?.194:.31-duck*.21
    if(!field)smooth(ballast.gain,power*clamp(lit*.63,.085,1.1),.037)
    nudge(air.gain,(field?.air??1)*(.92-.32*duck)*(kind==='sorting'?(sortingFloor?1.11:.74):kind==='columns'?1.26:under?1.31:1),.45,.00041)
    nudge(atmo.gain,(1-.91*hush)*(1-.73*sleep)*(1-.89*shock),.18,.00041)
    const bridge=bridgeMix(frame)
    nudge(sides.gain,tiled?.57:bridge,.14,.00022)
    const reflect=hard||kind==='house'||kind==='hotel'?1:.71+.74*(field?.live??.39)
    const wet=blend?.space??(space*reflect-.51*bridge)
    const decay=blend?.tail??(hard?(kind==='pool'?.314:open?.24:.204-.175*bridge):.037)
    const shade=blend?.bright??field?.live??.5
    const response=roomDecay(wet,decay,shade,blend?.cell)
    nudge(walls.gain,response.room,blend?.15:bridge?.28:.69,.00027)
    nudge(tail.gain,response.hall,blend?.18:bridge?.41:.98,.000046)
    nudge(lateAir.frequency,response.high,.23,24)
    nudge(choir.gain,(baths||screening||civic||reading||serving||shopping?.29:1)*(1-.978*sleep)*(.715+.14*Math.sin(t*.194))*(1-.83*run)*(1-.89*hush)*(1-.94*shock),.32,.00062)
    nudge(undertow.gain,(.276+.821*stress)*(1-.32*hush)*(1-.72*sleep)*(1-.86*shock),.39,.00071)
    if(screening||civic||reading||serving||shopping||baths){
      // Leave space for the bell, the grille and the moving latches.
      phrase=Math.max(phrase,t+3.46)
      nextDetail=Math.max(nextDetail,t+4.1)
    }
    if(sleep<.5)score(t)
  }
  function active(play){
    if(play){resync=true;nextMod=0;A.resume();smooth(out.gain,.93,.12)}
    else{
      cutoff={gains:[...shortGains.keys()],sources:[...playing]}
      out.gain.cancelScheduledValues(A.currentTime);out.gain.value=0;A.suspend()
    }
  }
  return {event,active,modulate,transfer:tape.transfer}
}
