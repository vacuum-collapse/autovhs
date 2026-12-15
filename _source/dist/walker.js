import {ground} from './levels.js'
import {takes,fixedTake} from './scenarios.js'
import {advanceBackground} from './background.js'
import {motionMeter} from './shutter.js'
import {flightClock} from './flight.js'
import {flightLine} from './flight-path.js'
import {inspectionClock} from './attention.js'
import {operatorLens} from './zoom.js'
import {strideLine,movingAim} from './stride.js'
import {walkingLine} from './footpath.js'
import {laundryRoute} from './laundry.js'
import {checkTread} from './enfilade-level.js'
import {rasterGain} from './enfilade-tube.js'
import {reactions,audioScenes} from './incidents.js'
import {plunge} from './plunge.js'
import {witness} from './witness.js'
import {decisions,entryDistance} from './decisions.js'
import {targets,reach} from './gaze.js'
import {clamp,at,random,roundPath} from './plan.js'
const {cos,sin,PI,floor}=Math
export const disturbances=['inspection','tapeJam','doubleLook','ballast','seeking','secondWind']
const bankOf=l=>l.circuit??Math.floor(l.y/4.8)%4
const sCurve=x=>(x=clamp(x,0,1),x*x*(3-2*x))
const pulse=(t,a,b,fade=1)=>sCurve((t-a)/fade)*sCurve((b-t)/fade)
const approach=(a,b,k,dt)=>a+(b-a)*(-Math.expm1(-k*dt))
const angle=a=>Math.atan2(sin(a),cos(a))
const reduced=()=>typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches

// Each landmark owns its approach, stop and departure. Ambient reactions
// fill the unclaimed stretches without interrupting an encounter.
export function walker(seed,emit,startId=0,shuffle=false,zoomOverride,sequence){
  const chooseTake=takes(seed,startId,sequence)
  const recentBackground=new Map()
  const lens=operatorLens(seed,emit,zoomOverride),escapeClock=flightClock(seed)
  let route=strideLine(),gait=0
  let flee=false,launch=0,fastLine,carry=null,pose=null
  const clock=inspectionClock(seed)
  let attention
  const send=(key,data)=>{
    if(key!=='motor'||!flee&&(!attention||attention.wind(t)))lens.send(key,data)
  }
  const power=[1,1,1,1]
  const velocity=motionMeter()
  let hatchAt
  let liftSeen=false,drumMemory=0,assemblies=0,pageExit=-1
  let wetAt=-1e4,wetSection=-1,shoeAt=-1e4,soleCount=0
  let circuit=null,breakerAt=34+((seed>>>1)%21)
  let director,take,walkAt=at,section=-1,previousAim,previousPitch,escape=-100
  const r=random(seed^90277),rollSign=()=>r()>.5?1:-1
  let t=0,s=startId?.48:2.74,id=startId,yaw=.03,pitch=-.04,roll=-.025,z=1.54,speed=startId?1.29:.18,step=.56,last=0,dist=0
  let run=0,stress=.16,zoom=1,extraY=0,extraP=0,held=false,loose=1
  const seen=new Set()
  let lastSight=-1,fall=null,lensMotor=1,lastLens=0,hide=null,trip=null,tripAfter=115,prevTrip=-1
  let next=8.1,event=null,prevKind='',look=null,listen=11.54,breath=2.2,interval=2.87
  const mild=reduced()
  let lastOdd=-1,first=!startId,jitters=0,relax=1,panicBy=67+r()*13
  const deck=['flicker','steps','scrape','knocks','chase','quiet','wrong','relay','footfall',...audioScenes,...disturbances]
  const bag=[]
  function begin(room,x,y){
    let kind
    if(first)kind='flicker'
    else if(t<24&&prevKind==='flicker')kind='steps'
    else if(t>panicBy){kind=prevKind==='chase'||(prevKind!=='relay'&&r()<.52)?'relay':'chase'}
    else{
      if(!bag.length)bag.push(...deck)
      kind=bag.splice(floor(r()*bag.length),1)[0]
      if(t<panicBy-34&&(kind==='relay'||kind==='chase'))kind='wrong'
      if(prevKind===kind)kind='knocks'
    }
    const intense=['relay','chase'].includes(kind),sign=rollSign(),span=intense?10+5*r():kind==='flicker'?3.4:5.8+r()*4.6
    let lamp=room.lights.filter(p=>p.energy).sort((a,b)=>Math.hypot(a.x-x,a.y-y-2.8)-Math.hypot(b.x-x,b.y-y-2.8))[0]||{x,y}
    let [bx,by]=at(room,s+1.04),base=Math.atan2(bx-x,by-y)
    let target=targets(room,x,y,base,sign,intense||kind==='footfall'||kind==='steps')
    if(['flicker','ballast','fluorescentPop','relay'].includes(kind)){
      const choices=room.lights.filter(p=>p.energy&&Math.abs(angle(Math.atan2(p.x-x,p.y-y)-base))<1.26&&reach(room,x,y,Math.atan2(p.x-x,p.y-y))>Math.hypot(p.x-x,p.y-y))
      target=null
      if(choices.length)lamp=choices.sort((a,b)=>Math.abs(Math.hypot(x-a.x,y-a.y)-3.4)-Math.abs(Math.hypot(x-b.x,y-b.y)-3.4))[0]
    }
    if(target&&t>35&&!intense){
      const key={monitor:'tapeRewind',phone:'phoneRing',copier:'copierJam',fan:'deskFan',files:'cabinetSlam',desk:'typewriter',chair:'chairRoll',door:'closingDoor'}[target.source?.type]
      if(key&&r()<.32&&prevKind!==key)kind=key
    }
    if(['flicker','ballast','fluorescentPop','relay'].includes(kind)&&lamp?.energy){
      circuit={id:room.id,bank:bankOf(lamp),at:t,kind,sign:Math.sign(lamp.x-x)||sign}
    }
    look=null
    event={target,kind,start:t,span,sign,fx:lamp.x,fy:lamp.y,hit:false,echo:false}
    next=first?16.1:t+span+6+r()*16
    if(intense){panicBy=t+98+r()*89;next+=9}
    else if(!first)next=Math.min(next,panicBy)
    first=false;prevKind=kind
    send('incident',{kind,sign,span})
  }
  function advance(dt,rooms){
    let room=rooms.find(w=>w.id===id)
    lens.select(room.profile)
    t+=dt
    const flight=escapeClock.move(t,room.profile),wasFlee=flee
    // A real fall takes precedence. Let the clock run while recovering.
    flee=!!flight&&!hide&&!trip&&room.kind!=='below'
    if(flee&&!wasFlee)launch=t
    const urgency=flee?Math.min(flight.amount,sCurve((t-launch)/.938)):0
    if(flee){
      event=null;look=null;lensMotor=1;next=Math.max(next,t+4.4);panicBy=Math.max(panicBy,t+31)
      if(!wasFlee&&pose?.id===id)carry={...pose,t}
    }
    if(section!==id){
      // Keep explicitly choreographed takes available for playback.
      // All generated rooms share the same inspection clock.
      attention=sequence==='full'||seed===2592&&id-startId<3?null:clock
      take=chooseTake(room)
      fastLine=null
      route=strideLine()
      section=id
      hatchAt=undefined
      // Only a real walk through the footbath can carry water onto the court.
      // This reverse approach is possible on later rounds of the itinerary.
      if(room.kind==='school'){
        room.custom.damp=wetSection===id-1&&t-wetAt<57
        room.custom.pageLive=!room.custom.damp&&(take?take.style!=='quiet'&&take.roll()<.29:assemblies%3===0)
        if(!room.custom.damp)assemblies++
        room.custom.courtAction=null
        soleCount=0
      }
      if(room.kind==='pool')room.custom.heardPage=pageExit===id-1&&id>0
      if(room.kind==='laundry')laundryRoute(room,drumMemory,roundPath)
      if(room.custom?.focal?.scene==='lift'){
        room.custom.wrongWay=!liftSeen
        liftSeen=true
      }
      director=decisions(room,send,mild,take,!fixedTake(room,seed,startId,sequence),attention)
      // Several different office layouts can carry the same loose
      // printout. Leave quiet rooms between repeats, even on a seek.
      if(room.background){
        const key=room.background.kind
        if(id-(recentBackground.get(key)??-Infinity)<5)room.background=undefined
        else recentBackground.set(key,id)
      }
      walkAt=walkingLine(room,director.marks,mild)||at
      circuit=null;power.fill(1)
      if((shuffle||Number.isFinite(room.custom?.intro)||room.custom?.show||room.kind==='glasshouse'||room.kind==='bowling'||room.kind==='promenade'||room.kind==='overflow'||room.kind==='mall'||room.kind==='banquet'||room.kind==='library'||room.kind==='cloakroom'||room.kind==='municipal'||room.kind==='cinema'||room.kind==='showroom'||room.kind==='survey'||room.kind==='enfilade'||room.kind==='salon'||room.kind==='atrium'||room.kind==='ramp')&&id===startId&&id!==0){
        s=entryDistance(room,director.firstStop)
        const a=at(room,s-.34),b=at(room,s+1.53)
        yaw=Math.atan2(b[0]-a[0],b[1]-a[1])
      }
      if(room.kind==='school'){
        // Choose a powered fitting between the operator and the gym windows.
        const [u,v]=at(room,s+6.6)
        const l=room.lights.filter(p=>p.energy&&p.y<13.7)
          .sort((a,b)=>Math.hypot(u-a.x,v-a.y)-Math.hypot(u-b.x,v-b.y))[0]
        if(l)circuit={id,bank:bankOf(l),at:t+2.28,kind:'flicker',sign:room.custom.sign}
      }
      event=null;look=null;listen=Math.max(t+2.49,listen)
      if(id>0&&next<=t)next=t+5+r()*6
    }
    const oldYaw=yaw
    const [ox,oy]=at(room,s)
    advanceBackground(room.background,room,ox,oy,s,t,send)
    if(flee&&!fastLine)fastLine=flightLine(room)||at
    let cue=director(s,t,flee)
    if(cue.fault)circuit={id,bank:bankOf(cue.fault),at:t,kind:'relay',sign:cue.sign}
    if(flee&&cue.type)cue.zoom=0
    if(room.custom?.pageLive&&oy>59.68)pageExit=id
    // Remember the reversal only after it happened in front of us.
    // The builder can be two sections ahead of the live camera.
    if(room.kind==='laundry'&&cue.encounter>=5.1&&drumMemory===room.custom.visit){
      room.custom.drumAt=t-cue.encounter
      drumMemory++
    }
    // Through an open door, idle machines must already look idle.
    if(drumMemory>=2)for(const other of rooms)if(other.id>id&&other.kind==='laundry')other.custom.silent=true
    // In a long passage, a bank can fail even without a scripted stop.
    // Leave room for the original sound cue and its decay on both sides.
    if(!room.custom?.pageLive&&!(room.custom?.heardPage&&oy<5)&&room.kind!=='laundry'&&t>breakerAt&&!circuit&&!cue.nearby&&!cue.rush&&!event&&room.custom?.stops&&
       !room.sight&&!trip&&s<room.length-10&&cue.limit>12&&cue.encounter>10){
      breakerAt=t+43+((room.seed>>>4)%42)
      const [x,y]=at(room,s+5.23)
      const nearest=room.lights.filter(p=>p.energy&&Math.hypot(x-p.x,y-p.y)<3.27&&
        reach(room,ox,oy,Math.atan2(p.x-ox,p.y-oy))>Math.hypot(p.x-ox,p.y-oy))
        .sort((a,b)=>Math.hypot(x-a.x,y-a.y)-Math.hypot(x-b.x,y-b.y))[0]
      if(nearest)circuit={id,bank:bankOf(nearest),at:t,kind:'ballast',sign:Math.sign(nearest.x-ox)||1}
    }
    if(circuit&&circuit.id===room.id){
      const {bank,kind,at:start,sign}=circuit,age=t-start
      const ladder=kind==='relay',simple=kind==='flicker'
      const cut=(i,j,amplitude=1)=>{
        const edge=mild?.23:.024
        return amplitude*pulse(age,i,j,Math.min(edge,(j-i)*.37))
      }
      // A failed start, a longer outage, then a short weak restrike.
      // Events actuate switches. They never use the camera position.
      const one=simple?(mild?cut(.1,1.56,.74):cut(.02,.31)+cut(.78,1.59)+cut(1.81,1.97,.83)):
        ladder?cut(.12,6.6):cut(.12,3.8)+(!mild?cut(4.09,4.38,.83):0)
      for(let j=0;j<4;j++){
        const step=(j-bank+4)%4
        const loss=!step?one:ladder&&step<3?cut(.12+.81*step,6.6-.47*step):0
        const voltage=1-(mild?.69:1)*loss
        if((voltage<.76)!==(power[j]<.76))send('relay',{sign:step%2?-sign:sign,level:voltage<.76?.78:.4})
        power[j]=voltage
      }
      if(age>6.7)circuit=null
    }
    if(flee&&room.sight&&s>4.22)lastSight=id
    if(room.sight&&s>4.22&&!hide&&lastSight!==id){
      lastSight=id
      if(!attention||attention.take(t,'witness')){
        hide=witness(room,mild,send,take?.style);speed=0
      }
    }
    const hiding=hide?.(dt)
    if(hide&&!hiding){
      s+=hide.endOffset;hide=null;escape=t;next=t+16
    }
    const pit=room.kind==='below'
    const wet=room.kind==='pool'&&room.custom.wet.some(([l,b,h,f])=>ox>=l&&ox<=h&&oy>=b&&oy<=f)
    if(wet){wetAt=t;wetSection=id}
    if(pit&&!fall){
      attention?.rest(t,26)
      fall=plunge(room,mild,send,take?.style)
    }
    const jump=pit?fall(oy,dt,speed):null
    if(cue.exclusive){
      event=null
      if(cue.nearby||room.sight||pit||room.id===0)look=null
      if(section>0)next=Math.max(next,t+4.53)
    }
    // Don't start a second random head turn in the middle of a glance.
    // Scripted sounds and anything already happening are free to overlap.
    const wash=room.background
    if(wash?.kind==='washBack'&&wash.listen&&wash.t!=null)next=Math.max(next,wash.t+6.84)
    if(!flee&&t>=next&&!cue.exclusive&&!trip&&s<room.length-8){
      if(!attention||attention.take(t,'sound',.64))begin(room,ox,oy)
      else next=t+4.3+r()*7.2
    }
    let targetSpeed=1.26+.084*cos(t*.7)+.148*sin(t*.366)+.06*sin(t*1.41),panic=0,stop=0
    let twist=0,drop=0,blink=0,blackout=0,fx=0,fy=0,focus=0,dropOut=0,hush=0,follow=false,shy=0
    if(!startId&&t<6.2)targetSpeed*=.13+.39*sCurve(t/3)+.48*sCurve((t-4)/2.2)
    let lensEv=0,lostTime=0,shadeTime=0
    if(event){
      const {kind,start,sign,span}=event,a=t-start
      fx=event.fx;fy=event.fy
      if(a>span)event=null
      else if(reactions[kind]){
        const q=reactions[kind]
        twist=q.yaw*sign*pulse(a,.24,span-1,1.08);drop=q.pitch*pulse(a,.34,span-1.6,1.12)
        stop=q.hold*pulse(a,.13,span-2.1,1.24);panic=q.surge*pulse(a,span-3.1,span,1.23)

        if(kind==='tapeRewind')dropOut=.86*pulse(a,.5,2.4,.65)
        if(kind==='unansweredCall'||kind==='lostChoir')hush=pulse(a,.3,span-1,.7)
        if(kind==='phoneRing'||kind==='copierJam')lensEv=.77*pulse(a,1.11,4.32,.81)
      }else if(disturbances.includes(kind)){
        const q=pulse(a,0,span,.92),long=pulse(a,.12,span-1.76,.86)
        switch(kind){
          case 'inspection':lensEv=1.36*long;stop=.91*long;twist=sign*long;focus=pulse(a,.43,1.23,.37);break
          case 'tapeJam':dropOut=q;focus=pulse(a,.7,span-2,.82);drop=-.52*long;stop=long;break
          case 'doubleLook':twist=1.64*sign*(pulse(a,0,2.71,.86)+pulse(a,3,5.63,.93));stop=long;break
          case 'ballast':drop=.31*long;hush=long;stop=.92*long;break
          case 'seeking':lensEv=(.94+.54*sin(3.43*a))*long;focus=q*(.6+.47*cos(3.43*a));stop=.78*long;twist=.34*sign;break
          case 'secondWind':panic=.94*(pulse(a,0,2.64,.8)+pulse(a,3.54,span,.91));drop=-.27*pulse(a,2.31,4.71,.74);break
        }
      }else if(kind==='flicker'){

        stop=.86*pulse(a,.18,2.4,.66)
        drop=.205*pulse(a,.19,2.42,.84)
        const offset=angle(Math.atan2(fx-ox,fy-oy)-yaw)
        if(Math.abs(offset)<1.25&&reach(room,ox,oy,yaw+offset)>=Math.hypot(fx-ox,fy-oy))
          twist=offset*.69*pulse(a,.2,2.3,.77)
        focus=.7*pulse(a,.48,1.38,.29)
      }else if(kind==='steps'||kind==='footfall'){
        follow=a<2.66
        stop=pulse(a,1.73,span-1,.88)
        twist=sign*(kind==='steps'?2.63:1.64)*pulse(a,2.98,span-.54,1.15)
        drop=-.109*pulse(a,1.46,4.52,.98)
        if(a>2.91&&!event.echo){event.echo=true;send('extra',{sign})}
        shy=pulse(a,2.4,span-.1,1.4)
      }else if(kind==='chase'||kind==='relay'){
        stop=.94*pulse(a,0,2.12,.62)
        twist=sign*2.52*pulse(a,.16,2.66,.96)+sign*1.34*pulse(a,span*.7,span*.7+1.49,.53)
        panic=pulse(a,1.93,span,1.62)
        if(a>2&&!event.hit){event.hit=true;send('panic',{sign})}
        dropOut=.78*pulse(a,2.14,2.52,.16)
        drop=-.23*pulse(a,4.6,5.27,.24)
        focus=pulse(a,1.42,2.67,.43)
      }else if(kind==='quiet'){
        hush=pulse(a,0,span,.69)
        stop=.68*pulse(a,.3,span-.76,1.2)
        drop=.17*pulse(a,.55,span-.48,1.3)
      }else{
        const atWall=kind==='wrong'
        twist=sign*(atWall?1.32:1.92)*pulse(a,.34,span-1.21,1.15)
        stop=.98*pulse(a,.24,span-1.8,1.05)
        drop=(atWall?-.22:.07)*pulse(a,.9,span-1.19,1.61)
        shy=pulse(a,1.06,span-1,1.23)
        if(kind==='scrape')panic=.58*pulse(a,span-3.1,span,1.28)
      }
    }
    let cover=0,slip=0,tripping=0,rot=0,shade=[0,0,0,0],peeking=0
    if(hiding){
      ;({twist,drop,rot,hush,peeking,cover,shade}=hiding)
      stress=Math.max(stress,hiding.stress)
      stop=1
    }
    // A real floor lead must coincide with a sprint. Long cooldown and
    // a once-per-cable chance prevent repetitive falls.
    if(room.cable&&room.cable.s-s<.38&&room.cable.s>=s-.01&&prevTrip!==id){
      prevTrip=id
      if(!cue.nearby&&run>.6&&t>tripAfter&&r()<.38&&!mild){
        trip={start:t,sign:rollSign(),line:urgency};tripAfter=t+260
        send('incident',{kind:'fall',sign:trip.sign})
      }
    }
    if(trip){
      const a=t-trip.start
      if(a>=3.06)trip=null
      else{
        tripping=pulse(a,.02,3.01,.35)
        slip=sCurve(a/.63)*(1-sCurve((a-.94)/1.82))
        stop=.99*tripping;panic=0
        drop=-.75*slip+.073*sin(21*a)*Math.exp(-a*1.51)
        rot=trip.sign*(.86*slip+.14*sin(16*a)*Math.exp(-a*1.73))
        dropOut=pulse(a,.38,.76,.14);focus=slip*.85;twist=0
      }
    }
    let height=hiding?.height||0,sleep=0,wheeze=0
    if(jump){
      ;({sleep,wheeze,hush,dropOut,focus,blink,blackout,underTime:shadeTime}=jump)
      blackout=Math.max(blackout,blink*.48)
    }
    if(room.sight&&!hide){
      targetSpeed*=s<7?.67:1.04
      panic=pulse(t-escape,1.18,13.3,1.77)
    }
    if(room.custom?.stops){
      targetSpeed*=room.kind==='shutter'?1.31:room.kind==='hotel'?1:1.18
      if(room.kind==='cubicles'&&cue.ringTime>=0)targetSpeed*=sCurve((cue.ringTime-.29)/.93)*.42+.37
    }
    if(cue.pace!=null)targetSpeed*=cue.pace
    if(cue.type==='listen'&&oy>49){
      targetSpeed*=1-.56*cue.weight
      panic*=1-cue.weight
    }
    if(cue.type==='throughGlass')targetSpeed*=1-.61*cue.weight
    panic=Math.max(panic,cue.type==='listen'&&oy>49?0:cue.rush)
    if((cue.rush>.43||jump||hiding)&&panicBy<t+47)panicBy=t+83+((room.seed>>>1)%67)
    if(cue.type){
      hush=Math.max(hush,cue.hush||0)
      lensEv+=cue.zoom;dropOut+=cue.dropOut||0
      rot+=cue.kick*cue.sign+(cue.bank||0)
      shy=Math.max(shy,cue.weight*.58)
      if(cue.hold)stop=1
    }
    const odd=room.roomOdd
    const studyCeiling=odd&&!cue.nearby&&!flee&&!event&&!look&&run<.05&&odd.s-s<4.56&&odd.s-s>1.14&&
      (!attention||attention.glance(t,id+'/lintel',.79))
    if(studyCeiling)targetSpeed*=.49
    const under=room.ceiling
    let duck=under?pulse(oy,under.y-2.42,under.Y+1.93,1.81):0
    if(under?.x!=null)duck*=pulse(ox,under.x-.53,under.X+.53,.513)
    if(flee&&!trip)panic=Math.max(panic,urgency*(cue.hold?.15:1))
    run=approach(run,panic,3.8,dt)
    stress=approach(stress,Math.max(run,stop*.41,shy*.43,.08),run>stress?4:.215,dt)
    if(look&&look.power>.4)targetSpeed*=1-.88*pulse(t-look.t,0,look.dur,.93)
    const terraced=(room.kind==='enfilade'||room.kind==='salon')&&room.custom.steps?.length>0
    const galleryStair=room.kind==='pool'&&room.custom.learner
    const sloped=galleryStair||room.kind==='promenade'||terraced||room.kind==='cinema'||room.kind==='mall'||room.kind==='library'||room.kind==='stairs'||room.kind==='ramp'||room.kind==='sorting'
    let grade=0
    if(sloped){
      const a=at(room,s-.25),b=at(room,s+1.1)
      grade=(ground(room,...b,s+1.1)-ground(room,...a,s-.25))/1.35
      targetSpeed*=galleryStair?1-.367*sCurve((Math.abs(grade)-.111)/.273):terraced?1-.367*sCurve((Math.abs(grade)-.014)/.172):room.kind==='mall'?(Math.abs(grade)>.17?.56:.97):room.kind==='promenade'||room.kind==='library'||room.kind==='cinema'?(Math.abs(grade)>.17?.73:.97):room.kind==='sorting'?(Math.abs(grade)>.1?.77:1):room.kind==='stairs'?.89:1.04
      if(!terraced)drop+=clamp(grade*.76,-.38,.19)
    }
    let checkingWater=false
    if(!flee&&room.kind==='pool'&&!galleryStair&&!cue.type){
      // Check the water's edge from the walkway without standing still.
      const c=room.custom
      const bank=sCurve((oy-1.6)/1.8)*(1-sCurve((oy-6.1)/2.4))
      drop-=.253*bank
      twist+=.4*c.sign*bank
      // Only a passing check of the second pool. The wave can pass
      // behind the operator while they're watching the changing rooms.
      if(wash?.listen&&wash.kind==='washBack'&&wash.t!=null&&!event&&!look){
        const late=pulse(t-wash.t,1.11,wash.travel>0?6.48:4.83,1.16)
        checkingWater=late>0&&(!attention||attention.glance(t,id+'/wake',.56))
        if(checkingWater){
          drop-=late*.328
          twist-=late*.584*c.sign
        }
      }
    }
    if(wet)targetSpeed*=.73
    if(!flee&&room.custom?.damp&&t-shoeAt<2.1&&(!attention||attention.glance(t,id+'/sole',.45))){
      const notice=pulse(t-shoeAt,.12,2.1,.63)
      drop-=.49*notice;targetSpeed*=1-.56*notice;hush=Math.max(hush,notice*.72)
    }
    let want=(targetSpeed*(1-stop)+run*2.54)*(1-.44*duck)
    // Slow down before committing weight to a corner. At a T-junction
    // the eyes turn before the foot crosses the threshold.
    const [xa,ya]=at(room,s-.36),[xb,yb]=at(room,s+.43),[xc,yc]=at(room,s+1.67)
    const corner=angle(Math.atan2(xc-xb,yc-yb)-Math.atan2(xb-xa,yb-ya))
    let treadCap=Infinity
    if(flee&&!trip){
      const [xe,ye]=at(room,s+2.86)
      const turnAhead=Math.abs(angle(Math.atan2(xe-xc,ye-yc)-Math.atan2(xb-xa,yb-ya)))
      let fast=flight.pace*(1-.495*duck)*(wet?.72:1)
      if(sloped){
        // Begin braking a few strides before stairs. A foot can land on
        // each short tread, even at the crest and foot of the flight.
        const future=(ground(room,xe,ye,s+2.86)-ground(room,xc,yc,s+1.67))/1.19
        const rise=Math.max(Math.abs(grade),Math.abs(future))
        const gradeLimit=sCurve((rise-.035)/(terraced?.068:.095))
        fast+=((terraced?1.39:1.55)-fast)*gradeLimit
        if(Math.abs(grade)>(terraced?.067:.13))treadCap=terraced?1.51:1.64
      }
      fast*=1-.243*sCurve(turnAhead/1.49)
      want+=urgency*(fast-want)
    }
    want*=1-(.34+.112*run)*sCurve(Math.abs(corner)/1.31)
    const intention=Math.min(want,cue.brake)
    if(cue.retreat)want=Math.min(want,.61)
    if(!jump&&!hide&&!cue.hold){
      const cap=route.approach(room,s,walkAt,fastLine,yaw,mild)
      want=Math.min(want,cap)
      // On very tight turns the current pace can exceed the remaining
      // turning distance even after easing off the accelerator.
      speed=Math.min(speed,cap+.32)
    }
    if(hide||tripping>.58)want=0
    if(!rooms.find(w=>w.id===id+1))want*=sCurve((room.length-s-1.6)/3)
    speed=Math.min(cue.brake,treadCap,approach(speed,want,tripping>.5?11:want>speed?2.45:5.52,dt))
    let stride=hide?0:cue.hold?(cue.reverse||0)*dt:Math.min(cue.limit,speed*dt)
    if(jump){stride=jump.dy;run=jump.run;stress=jump.stress}
    speed=Math.abs(stride)/dt
    const retreat=!!cue.retreat||stride<0
    dist+=Math.abs(stride);s+=stride
    if(!jump||jump.grounded)step+=Math.abs(stride)/(retreat?.49:terraced&&Math.abs(grade)>.067?.351:room.kind==='mall'&&Math.abs(grade)>.13?room.custom.tread:jump?.phase==='stairs'||(galleryStair||room.kind==='promenade'||room.kind==='cinema'||room.kind==='library'||room.kind==='stairs'||room.kind==='sorting')&&Math.abs(grade)>.13?.34:.698+.39*run-.176*duck+.026*sin(t*1.13))
    if(floor(step)!==last){
      last=floor(step)
      let squeak=0
      if(room.custom?.damp&&oy>17.15&&oy<34&&last%2&&soleCount<4){
        if(!soleCount)shoeAt=t
        squeak=[1,.72,.39,.16][soleCount++]
      }
      send('step',{speed,run,squeak,reverse:retreat,side:last%2?1:-1,follow,wet,hard:['promenade','overflow','mall','banquet','library','cloakroom','municipal','salon','forks','bathroom','laundry','stairs','below','pool','concourse','school','atrium','ramp','sorting'].includes(room.kind)})
      jitters=(r()-.5)*(.012+.036*run)
    }
    if(t>breath&&sleep<.4&&(!jump||jump.grounded)){
      interval=3.12-2.17*stress+r()*.3
      breath=t+interval
      send('breath',{stress,interval})
    }
    if(s>=room.length){
      s-=room.length
      if(event){event.fy-=room.depth;fy-=room.depth}
      id++;room=rooms.find(w=>w.id===id)
      // The first pose in the next section must be independent of any
      // stamp, switch or ringing telephone left behind one step ago.
      cue={nearby:true,exclusive:true,encounter:-1,touch:-1,ringTime:-1,screenTime:-1,waterTime:-1}
      look=null;seen.clear();if(fall){fall=null;next=t+8}
      if(event)event.target=null
    }
    const hatch=room.lease?.shutter
    if(hatch&&id===section&&s>=hatch.trigger&&hatchAt===undefined)hatchAt=t
    const hatchTime=hatchAt!==undefined&&section===id?t-hatchAt:-1
    const lineWeight=trip?trip.line*(1-sCurve((t-trip.start-1.11)/1.93)):urgency
    const [cx,cy]=route.move(room,s,walkAt,fastLine,lineWeight*(mild?.57:1),stride)
    height+=ground(room,cx,cy,s)
    const {heading,travel,balance}=route.direction(room,s,walkAt,fastLine,speed)
    let scan=.047*sin(t*1.16)+.034*sin(t*1.45)+.063*sin(t*.52)
    let feature=0
    if(!flee&&!startId&&t<6.82){
      scan=.032+(.54+.24*sCurve((t-3.1)/2.2))*pulse(t,1.66,6.8,1.82)
      drop-=(.182+.052*sCurve((t-3.1)/2.54))*pulse(t,1.6,6.8,1.51)
      feature=pulse(t,1.7,6.6,1.3)
    }else{
      if(!flee&&!checkingWater&&!cue.nearby&&!room.custom?.stops&&(!cue.exclusive||id>0)&&t>listen&&run<.02&&!event&&!hide&&!trip&&!room.sight&&!pit){
        const p=targets(room,cx,cy,heading,0,false,seen)
        if(p&&(!attention||attention.take(t,p.source?.type||'look',.57))){
          if(p.source)seen.add(p.source)
          const zoomable=p.aim>3.32&&!p.opening
          const opening=room.id===0&&p.source?.type==='monitor'
          const zooming=opening||zoomable&&t-lastLens>12&&r()<.84
          look={t,dur:opening?4.52:zooming?4.71:2.63+r()*1.34,p,power:opening?1.52:zooming?clamp(.24*p.aim,.42,1.45):.06}
          if(opening)send('incident',{kind:'broadcast',sign:-1,span:4.52})
          if(zooming){lastLens=t;send('motor',{duration:.91})}
        }
        listen=t+(p?6.7+r()*5.28:1.6)
      }
      if(look){
        let life=t-look.t
        if(life>look.dur)look=null
        else{
          const p=look.p,dir=Math.atan2(p.x-cx,p.y-cy),d=Math.hypot(p.x-cx,p.y-cy)
          let a=angle(dir-heading)
          if(d<1.25||Math.abs(a)>1.83||reach(room,cx,cy,dir)+.33<d)look.dur=Math.min(look.dur,life+.72)
          feature=pulse(life,0,look.dur,1.09)*(1-stop)*(1-run)
          scan=scan*(1-.89*feature)+a*feature
          drop+=Math.atan2(p.z-z,d)*feature
          lensMotor=approach(lensMotor,1+look.power*pulse(life,.62,look.dur-.28,.97),5.18,dt)
          if(look.power>.4){focus+=pulse(life,.57,1.47,.38)*.86;shy=Math.max(shy,feature*.39)}
        }
      }
    }
    if(!look)lensMotor=approach(lensMotor,1,5,dt)
    if(event&&event.kind!=='flicker'&&!hide&&!trip&&Math.abs(twist)>.02){
      const g=event.target
      if(g){
        const d=Math.hypot(g.x-cx,g.y-cy),ang=Math.atan2(g.x-cx,g.y-cy)
        const weight=clamp(Math.abs(twist)/1.12,0,1)
        if(reach(room,cx,cy,ang)+.25>d&&d>1.3){
          if(event.side===undefined)event.side=Math.sign(angle(ang-heading))
          let destination=angle(ang-heading)
          if(Math.abs(destination)>2.72)destination=event.side*Math.abs(destination)
          twist=destination*weight
          drop+=Math.atan2(g.z-z,d)*weight*.63
        }else twist*=.14
      }else twist*=.13
    }
    if(studyCeiling&&!checkingWater&&!look){
      const o=room.roomOdd,distance=o.s-s
      if(distance<4.56&&distance>1.21&&reach(room,cx,cy,Math.atan2(o.x-cx,o.y-cy))>=Math.hypot(o.x-cx,o.y-cy)){
        const w=pulse(distance,1.21,4.56,1.12)
        scan=scan*(1-w)+angle(Math.atan2(o.x-cx,o.y-cy)-heading)*w
        drop+=.234*w
        if(lastOdd!==room.id){lastOdd=room.id;send('incident',{kind:'wrong',sign:Math.sign(scan)||1})}
      }
    }
    if(!flee&&hatch&&run<.2&&!cue.nearby&&!trip&&!hide&&!look&&!event){
      // A quick look at the counter on the way in, with a second
      // glance if the door has now shut. Never reach for the rocker.
      const here=hatch.revisit&&s>(hatch.trigger+hatch.returnAt)*.5?hatch.returnAt:hatch.approach
      if(Math.abs(s-here)<2.57){
        const dx=hatch.x-cx,dy=hatch.y-cy,theta=Math.atan2(dx,dy),delta=angle(theta-heading)
        const d=Math.hypot(dx,dy)
        const w=pulse(s,here-2.57,here+2.57,1.94)*sCurve((1.91-Math.abs(delta))/.782)
        if(w>0&&(!attention||attention.glance(t,id+'/hatch',.57))){
          scan+=w*.713*(delta-scan)
          drop+=w*.6*(Math.atan2(hatch.z-z,d)-drop)
        }
      }
    }
    if(!flee&&!cue.type&&room.large){
      // Anticipate each turn before the torso has rounded it.
      const [ax,ay]=at(room,s+4.9)
      const theta=Math.atan2(ax-cx,ay-cy)
      if(reach(room,cx,cy,theta,z+ground(room,cx,cy,s))>Math.hypot(ax-cx,ay-cy)-.28)
        scan+=clamp(angle(theta-heading),-.87,.87)*.56
    }
    if(!hide&&!cue.type&&reach(room,cx,cy,heading+scan+twist)<1.39){
      const p=at(room,s+2.86)
      const bend=angle(Math.atan2(p[0]-cx,p[1]-cy)-heading)
      scan=bend*.69;twist*=.14
    }
    if(pit||hiding)scan=0
    const scale=(mild?.29:1)*(1-.99*sleep)
    gait=approach(gait,clamp(speed/.92,0,1),11,dt)
    const foot=step*PI,walk=gait
    const sway=(.032+.027*run)*sin(foot-.59)*walk*scale
    const bob=(-.026-.052*run)*cos(foot*2-.45)*walk*scale
    const shift=.018*sin(t*1.39)
    // At a hairpin the look-ahead chord can reverse in a single tick.
    // Taper the shoulder offset before it can jump across the centreline.
    const lean=(sway+shift*(1-sleep))*balance
    let x=cx+cos(heading)*lean,y=cy-sin(heading)*lean
    const push=escapeClock.contact(t,room,fastLine,s,stride,x,y,run,flee&&speed>1.3&&room.id===section&&!cue.nearby&&!mild)
    let aim=heading+(scan*(1-.65*run)+twist)*(mild?.58:1)
    if(flee&&!cue.nearby&&!trip){
      let findWall=0
      if(!mild&&fastLine?.pushes&&section===id){
        for(const q of fastLine.pushes){
          const d=q.s-s
          if(d>3.32)break
          if(d>-.23)findWall=q.side*pulse(d,-.23,3.32,1.283)
        }
      }
      // A glance to the place where the palm is about to land. Let the
      // wall drift off the edge of frame as the torso recoils.
      const glance=flight.scan*(1-.82*Math.abs(findWall))+.536*findWall
      aim+=urgency*(glance+(push?.turn??0)+.105*sin(t*4.89))*(mild?.34:1)
      rot+=urgency*((push?.bank??0)+.051*sin(foot*.67))
      drop+=urgency*(flight.nod-.11*Math.abs(findWall)+(push?.drop??0)+.034*sin(t*5.77))
    }
    if(hiding){x+=hiding.dx;y+=hiding.dy}
    const footX=x,footY=y,footZ=height
    if(cue.type){
      x+=cue.sidetrack||0
      if(cue.returnBranch)aim+=cue.prepare*angle(Math.atan2(cue.lookX-x,cue.lookY-y)-aim)
      if(cue.shoulder){
        const normal=Math.atan2(cue.contactX-x,cue.contactY-y)
        x+=cue.shoulder*cos(normal);y-=cue.shoulder*sin(normal)
      }
      const theta=Math.atan2(cue.atX-x,cue.atY-y)
      const w=cue.weight
      const diff=angle(theta-aim)
      // Holding a turn through pi must still land on the doorway.
      // Mirroring an angular error can leave the lens on the wrong locker.
      const offset=cue.type==='answer'?(diff*cue.sign<0?diff+2*PI*cue.sign:diff):
        Math.abs(diff)>2.86?cue.sign*Math.abs(diff):diff
      aim+=w*offset
      x+=cue.lean*sin(theta);y+=cue.lean*cos(theta)
      height-=cue.lower
      const d=Math.hypot(cue.atX-x,cue.atY-y)
      drop+=w*(Math.atan2(cue.Z-z-height,d)+.04-drop)+cue.kick
    }
    pose=cue.type?{id,x:x-footX,y:y-footY,z:height-footZ}:null
    // Pull back from a crouch before leaving the disconnected phone or
    // the water's edge. Cancelling the shot must not move the feet.
    if(carry&&carry.id===id&&t-carry.t<.48&&flee&&!cue.type){
      const k=1-sCurve((t-carry.t)/.48)
      x+=k*carry.x;y+=k*carry.y;height+=k*carry.z
    }
    if((room.kind==='enfilade'||room.kind==='salon')&&!cue.hold&&room.custom.steps?.length){
      const look=checkTread(room,s,x,y)
      if(look){
        aim+=look.weight*angle(look.angle-aim)
        drop+=look.weight*(look.tilt-drop)
      }
    }
    if(!jump&&!hide&&!cue.hold){
      aim=movingAim(aim,travel,Math.max(speed,intention),run)
    }
    const maxTurn=(mild?2.16:4.08+urgency*2.7)*dt
    yaw+=clamp(angle(aim-yaw)*(1-Math.exp(-dt*(3.92+1.86*run+4.6*urgency))),-maxTurn,maxTurn)
    const turn=angle(yaw-oldYaw)/dt
    const tremor=.0018+.0067*stress
    const unrest=(cos(17.42*t)+sin(12.88*t)+.64*cos(23.41*t))*tremor
    const loosePitch=-.034-.058*run-.088*duck+drop*(mild&&cue.type?.29+.63*cue.weight:scale)+.019*sin(t*.74)+.014*sin(t*1.638)
    // Keep the reframing in reduced-motion mode too. Only the small
    // contact jolts scale down. A drag remains under the viewer's control.
    const pitched=cue.brace?loosePitch+cue.brace*(cue.lift+cue.stumble*scale-loosePitch):loosePitch
    pitch=approach(pitch,pitched,cue.brace?6.6:5.24,dt)
    roll=approach(roll,(mild?.29:1)*rot+(-.031*cos(t*.683)+.019*sin(t*1.042)+clamp(turn*.046,-.131,.131)+jitters)*scale,4.63,dt)
    z=approach(z,1.566-duck*(under?1.904-under.z:0)-shy*.124-1.19*slip,slip>0?11.2:6.74,dt)
    const request=lensMotor-1+lensEv+.79*peeking
    const subject=cue.subject||cue.type||event?.kind||look?.p?.source?.type||'walk'
    const focal=lens.target(t,flee?0:attention?attention.pull(t,request):request,.087*feature+.068*shy,run,subject)
    zoom=approach(zoom,flee?1:focal,flee?5.3:3.67,dt)
    if(!held){extraY=approach(extraY,0,3.2,dt);extraP=approach(extraP,0,3.6,dt)}
    let viewYaw=yaw+extraY+scale*(.016*sin(foot)*walk+unrest+.006*sin(4*t))
    let viewPitch=pitch*(1-.82*sleep)+extraP+scale*(.009*sin(t*2.79)+(.009+.027*run)*walk*cos(foot*2+.72)+.58*unrest)
    let viewRoll=roll+scale*((.013+.033*run)*walk*sin(foot+.6)+.002*cos(t*8.15))
    if(jump){
      const w=jump.weight
      x+=w*(jump.x-x)
      height+=w*(jump.z-z-bob-.009*sin(2.2*t)*(1-sleep))
      viewYaw+=w*angle(jump.yaw+extraY-viewYaw)
      viewPitch+=w*(jump.pitch+extraP-viewPitch)
      viewRoll+=w*(jump.roll-viewRoll)
    }
    const turnRate=angle(viewYaw-(previousAim??viewYaw))/dt
    const tilt=(viewPitch-(previousPitch??viewPitch))/dt
    viewYaw=(previousAim??viewYaw)+turnRate*dt
    previousAim=viewYaw;previousPitch=viewPitch
    let lit=0,hot=0
    const vertical=sin(viewPitch),horizontal=cos(viewPitch)
    const mx=sin(viewYaw)*horizontal,my=cos(viewYaw)*horizontal
    for(const l of room.emitters||room.lights)if(l.energy){
      const vx=l.x-x,vy=l.y-y
      const front=(vx*sin(viewYaw)+vy*cos(viewYaw))/Math.sqrt(vx*vx+vy*vy+1.6)
      const strength=l.raster!=null?rasterGain(l.raster,cue.encounter):l.practical?1:power[bankOf(l)]
      const watt=strength*l.energy
      lit+=watt*2.55*(1+.79*front)/(3.8+vx*vx+vy*vy)
      // Let a fitting entering the middle of a tight shot close the
      // mechanical iris. Look away and the darker passage takes time to lift.
      const dz=(l.z??2.72)-(z+height+bob),d2=vx*vx+vy*vy+dz*dz+.01
      const axis=(vx*mx+vy*my+vertical*dz)/Math.sqrt(d2)
      const focus=sCurve(1.-(1.-axis)*4.3*zoom*zoom)
      hot+=focus*watt*zoom*zoom/(1.3+d2)
    }
    const gain=clamp(1.52-.223*lit-.24*Math.min(1,hot),.768,1.52)+.236*blackout
    relax=approach(relax,gain,gain>relax?.77:2.16,dt)

    // A little correction from the wrists as the hull rolls. Only
    // the camera picks up the faster vibration in the vehicle deck.
    let engine=0
    if(room.kind==='ferry'&&!mild){
      const onBoard=sCurve(s/4)*sCurve((room.length-s)/4)
      const phase=t-(room.custom.show.start??t)
      viewRoll+=onBoard*(.008*sin(.873*phase)+.004*sin(1.37*phase))
      engine=.00118*onBoard*(1-.79*sCurve((y-17)/5))*sin(69.74*phase)
    }
    const viewZ=z+height+bob+.009*sin(2.2*t)*(1-sleep)+engine
    const motion=velocity(dt,id,room.depth,x,y,viewZ,viewRoll,zoom)
    return {x,y,...motion,study:sequence==='full',operatorYaw:viewYaw-extraY,operatorPitch:viewPitch-extraP,hatchTime,panic:urgency,panicAge:flee?flight.age:-1,pushTime:push?.age??-1,
      pushX:push?.x??0,pushY:push?.y??0,pushZ:push?.z??0,pushSide:push?.side??0,pushMaterial:push?.material??'wall',
      drum:room.kind==="laundry"&&!room.custom.silent?room.custom.source:null,progress:s,action:cue.type,underway:cue.underway,inspection:attention?.mark(t),aside:cue.aside,touch:cue.touch,contactX:cue.contactX,contactY:cue.contactY,ringTime:cue.ringTime,screenTime:cue.screenTime,waterTime:cue.waterTime,
      jumpPhase:jump?.phase,hiding:hiding?.phase,shade,tripping,cover,peeking,encounter:cue.encounter,lostTime,underTime:shadeTime,sleep,wet,wheeze,z:viewZ,yaw:viewYaw,pitch:clamp(viewPitch,-1.19,1.18),roll:viewRoll,turn:turnRate,tilt,t,id,dist,step,lit,speed,stress,run,hush,duck,power:power.slice(),blackout,blink,zoom,focus,dropOut,exposure:relax,kind:room.kind}
  }
  function drag(dx,dy,down,frozen=false){
    const y=extraY,p=extraP
    held=down
    extraY=clamp(y-dx,-3.18,3.18)
    extraP=clamp(p+dy,-1,1)
    // Looking around a frozen room costs no exposure time. Shift the
    // previous aim too, so pressing play cannot create a one-tick whip.
    if(frozen){
      if(previousAim!=null)previousAim+=extraY-y
      if(previousPitch!=null)previousPitch+=extraP-p
    }
    return [extraY-y,extraP-p]
  }
  return {advance,drag,aim:()=>[extraY,extraP]}
}
