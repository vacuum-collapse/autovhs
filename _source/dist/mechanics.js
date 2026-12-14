import {marketCues,marketMotion,marketDrive} from './promenade-audio.js'
import {overflowCues,overflowDrive} from './overflow-audio.js'
import {poolCues,poolMotion,poolDrive} from './pool-audio.js'
import {theatreCues,theatreMotion,theatreDrive} from './cinema-audio.js'
import {houseCues,tapeMotion,domesticDrive} from './house-audio.js'
import {shaftCue,shaftDrive,shaftSource} from './overlook.js'
import {folioArc} from './salon-registre.js'
import {cageCues,cageMotion,cageDrive} from './palier-audio.js'
import {mallCues,kioskDrive} from './mall-audio.js'
import {displayCues,displayMotion,displayDrive} from './showroom-audio.js'
import {serviceCues,serviceMotion,serviceDrive} from './catering.js'
import {civicService,civicMotion,civicDrive} from './civic-audio.js'
import {surveyDolly} from './survey.js'
import {editionPoint,editionDrive} from './stacks-audio.js'
import {railTravel} from './cloakroom.js'
import {localSound} from './partition-sound.js'

// Fixed sources for mechanical encounters. The event clock belongs to the
// moving geometry. A late unmute can join a running motor or a door in
// mid-swing without first hearing all the overdue impacts.
const clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const tau=Math.PI*2

export function mechanicalCues(room){
  if(room.kind==='promenade')return marketCues(room)
  if(room.kind==='overflow')return overflowCues(room)
  if(room.kind==='pool')return poolCues(room)
  if(room.kind==='cinema')return theatreCues(room)
  if(room.kind==='house'&&room.custom?.home)return houseCues(room)
  if(room.kind==='ramp'||room.kind==='atrium')return [shaftCue(room)]
  if(room.kind==='mall')return mallCues(room)
  if(localSound(room.kind))return localSound(room.kind).cues?.(room)??[]
  if(room.kind==='showroom')return displayCues(room)
  if(room.kind==='banquet')return serviceCues(room)
  const c=room.custom,key=room.profile?.seed??room.seed
  const queue=[]
  function cue(at,kind,point,variant,level,span=0,arc=0){
    queue.push({...point,at,kind,variant,id:room.id,level,span,arc,mechanical:true})
  }
  if(room.kind==='school'){
    if(!c.damp)cue(.52,'courtRoll',{...c.ball,z:.067},key,.89,3.2,-c.sign)
    if(c.crossing?.away)cue(385.13064527,'medal',c.crossing.away,key,.76,1.016)
  }else if(room.kind==='municipal'){
    // Illuminated switch, thermal paper feed, blade and overhead chime.
    cue(.55,'contactSwitch',c.dispenser,key,1)
    cue(.8,'feed',c.dispenser,key,1,1.65)
    cue(2.49,'ticketBlade',c.dispenser,key,1)
    cue(3.28,'queueTone',c.board,key,1)
    if(c.service)queue.push(civicService(room))
  }else if(room.kind==='library'){
    const {drop,lamp,ledger}=c
    const tray={...drop,y:drop.y-.359,z:drop.z-.063}
    cue(.41,'returnLatch',drop,key,.95)
    cue(.74,'flapLift',drop,key,.77)
    cue(1.19,'binding',drop,key,.81,1.09)
    cue(2.31,'felt',tray,key,.87)
    cue(2.49,'flapReturn',drop,key,.74)
    cue(3.24,'flapStop',drop,key,.91)
    cue(96.84,'chainSwitch',lamp,key,1.22)
    cue(96.95,'lampStart',lamp,key,.98)
    cue(97.74,'pageBelow',{...lamp,z:c.branch?lamp.z-.316:.78},key,.83)
    cue(193.12,'pageTurn',{...ledger,x:ledger.x+.12},key,.83,1.82)
    cue(195.68,'brassStamp',{x:ledger.x+.51,y:ledger.y+.13,z:ledger.z+.063},key,.67)
    if(c.turn&&c.paper)cue(288.846,'lateSheet',c.paper,key,.94,2.658)
  }else if(room.kind==='cloakroom'){
    const wear=room.profile?.wear??.46
    const hook=(number,age,z=2.31)=>{
      const slot=c.slots[(c.slots.length+c.sign*number)%c.slots.length]
      const theta=slot.a+c.sign*railTravel(age)
      return {x:c.x+c.radius*Math.sin(theta),y:c.y-c.radius*Math.cos(theta),z}
    }
    cue(.64,'rackSwitch',c.rail,key,.9)
    cue(.84,'chain',{...c.rail,radius:c.radius},key,.78+.29*wear,4.34,railTravel(5.18))
    for(const [at,n] of [[2.43,2],[3.15,1],[3.89,0]]){
      const k=key^Math.imul(n+13,824751)
      cue(at,'carrier',hook(n,at),k,(.61+.28*wear)*(n===1?.79:.95))
    }
    cue(5.18,'rackBrake',c.rail,key,.9)
    cue(5.37,'hanger',hook(0,5.37,2.218),key,.82)
    cue(6.17,'hanger',hook(0,6.17,2.218),key,.43)
  }else if(room.kind==='survey'){
    // The pilot powers the little camera. A quarter minute later the
    // building repeats the model's relay fault at its own scale.
    cue(1.32,'pilotOn',c.dollyStart,key,.67)
    cue(2.46,'dolly',{...c.dollyStart,z:c.dollyStart.z-.148},key,.73,3.2)
    cue(6.32,'modelTrip',c.miniLamp,key,.69)
    cue(6.85,'pilotOff',c.dollyEnd,key,.58)
    cue(31.64,'wallTrip',c.lamp,key,1.19)
  }else if(room.kind==='salon'){
    // Each pin has its own resonances and spots where the leaf binds.
    // Reversing travel passes the same spots in the opposite order.
    for(const [i,[start,end,angle,shut,seat]] of c.motions.entries()){
      const seed=key^Math.imul(i+1,0x346d6e15)
      const side=c.sign*(i%2?-1:1)
      const bank=c.c+c.sign*c.pitch*(i<2?1:i<4?-1:0)
      const pin={x:bank+side*.896,y:c.hinge,z:i%3===0?2.16:.51}
      const latch={x:bank+side*.057,y:c.hinge,z:1.04}
      const wear=.71+.72*(room.profile?.wear??.4)
      // Each spindle first compresses the spring. At its lighter return
      // the lock has already travelled with the leaf about the hinge pin.
      const turn=angle*smooth(.539/(end-start)),co=Math.cos(turn),si=Math.sin(turn)
      const spindle={x:bank+side*.076,y:c.hinge-.028,z:1.006}
      const far={x:pin.x-side*(.82*co+.028*si),y:c.hinge+.82*si-.028*co,z:spindle.z}
      cue(start-.091,i%2?'leverFollower':'lever',spindle,seed,i%2?.243:.44)
      cue(start+.539,'leverReturn',far,seed,i%2?.169:.316)
      const v=wear*(.34+.42*angle)*(i%2?.66:.97)
      cue(start,'hinge',pin,seed,v,end-start,angle)
      cue(20+shut,'hinge',pin,seed,v*.68,seat-shut,-angle)
      cue(20+seat,'seat',latch,seed,(i%2&&i!==5?.52:.93)*(.57+.27*angle))
      if(i===4)cue(start+.73,'floorDrag',{x:bank+.31*side,y:c.hinge+.62,z:.055},seed,.87)
    }
  }
  if(room.kind==='salon'){
    if(c.landings)cageCues(room,queue)
    const page=c.stops.find(q=>q.type==='folio')
    if(page){
      // The visitor's register has its own mark before the first
      // threshold. The door clock restarts at zero after it.
      const visit=c.landings?.before?1:0
      for(const q of queue){
        q.visit??=0
        q.mark??=0
        if(q.visit>=visit)q.visit++
      }
      cue(100.62,'folioPage',{x:page.atX,y:page.atY,z:page.z,visit,mark:100},key,.518,2.067)
    }
    if(c.landings||page)return queue.sort((a,b)=>a.visit-b.visit||a.at-b.at)
  }
  return queue.sort((a,b)=>a.at-b.at)
}

// The motion is a function of encounter time. Seeking into a slide or
// turn immediately uses the current position, including the final bounce.
export function movingMechanism(source,c,age){
  if(source.market)return marketMotion(source,c,age)
  if(source.bath)return poolMotion(source,c,age)
  if(source.theatre)return theatreMotion(source,c,age)
  if(source.kind==='loadTape')return tapeMotion(source,c,age)
  if(source.shaft)return shaftSource(source,{encounter:age},c)
  if(source.display)return displayMotion(source,c,age)
  if(source.partition)return localSound(source.partition).motion?.(source,c,age)
  if(source.kind==='courtRoll')return ballAt(c,age)
  if(source.service)return serviceMotion(source,c,age)
  if(source.lift)return cageMotion(source,c,age)
  if(source.civic)return civicMotion(source,c,age)
  if(source.kind==='dolly'){
    const p=surveyDolly(c,age)
    return {x:p.x,y:p.y,z:p.z-.148}
  }
  if(source.kind==='folioPage'){
    const [dx,dz]=folioArc(age-source.mark)
    const page=c.stops.find(q=>q.type==='folio')
    return {x:page.atX+dx,y:page.atY+.338*(.5-.46),z:page.z+dz}
  }
  if(source.kind==='binding'){
    const u=clamp((age-1.19)/1.09)
    const t=Math.max(0,age-2.28),settle=Math.sin(38*t)*Math.exp(-15*t)
    const travel=.359*(.593*u*u+.407*u*(2-u))
    const {x,y,z}=c.drop
    return {x,y:y-travel+.007*settle,z:z-.063*u+.0031*settle}
  }
  if(source.kind==='lateSheet')return editionPoint(c.paper,age-288)
  if(source.kind==='pageTurn'){
    const u=smooth((age-193.12)/1.82)
    const theta=3.116*u+.286*Math.sin(Math.PI*u)
    const {x,y,z}=c.ledger
    return {x:x+.12*Math.cos(theta),y,z:z+.12*Math.sin(theta)}
  }
}

// Dry, one-shot contact model at voice bandwidth. The printer excites
// small sheet-metal and ABS panels with a regular step train. A brass
// hinge emits aperiodic slip pulses. Neither is a looping recording.
// Each tick returns a PCM buffer on completion. Short slices during
// the approach keep the first contact off the critical animation path.
// Tests can omit the budget to finish the same deterministic render.
export function mechanism(cue,rate=24000){
  const blocks=synthesise(cue,rate)
  return function tick(budget=Infinity){
    const limit=budget===Infinity?Infinity:performance.now()+budget
    do{
      const block=blocks.next()
      if(block.done)return block.value
    }while(limit===Infinity||performance.now()<limit)
    return null
  }
}
// Keep numeric inner loops outside the generator. Each suspended block
// stores only one stage of progress, never a partial oscillator graph.
function* blocks(count,step,run){
  for(let i=0;i<count;i+=step){run(i,Math.min(i+step,count));yield}
}
// A leaf bends quietly between short, clustered fibre releases. Most
// of the energy comes from the leading edge and its trailing corner
// touching down separately. A bound volume keeps sliding between catches.
function* paperMotion(turn,n,rate,impulse,wave,rand,folio=false){
  const events=[]
  const packet=(time,width,count,level,grain)=>{for(let k=0;k<count;k++){
    const at=time+width*(rand()+rand()-1),span=grain*(.13+1.48*rand()**2)
    const start=Math.floor(clamp(at)*n),length=Math.ceil(rate*span)
    events.push({start,length,amp:level*(.17+.83*rand()**2),tone:143+432*rand()})
  }}
  if(folio){
    // Lifting one stiff page separates the fibres twice. The long
    // fluting wave starts when the free edge crosses the spine.
    const bend=(at,width,density,force,grain)=>
      packet((at-.62)*rate/n,width*rate/n,density,force,grain)
    bend(.721,.078,8,.047,.039)
    bend(.964,.061,7,.044,.035)
    bend(1.083,.048,11,.061,.039)
    bend(1.271,.089,8,.053,.041)
    bend(1.648,.207,17,.063,.071)
    bend(1.902,.074,11,.071,.074)
    bend(2.093,.052,8,.047,.048)
    bend(2.249,.055,9,.049,.042)
    bend(2.346,.036,7,.038,.029)
    bend(2.433,.029,17,.104,.063)
    bend(2.502,.032,11,.043,.049)
    bend(2.561,.018,5,.037,.023)
  }else if(turn){
    packet(.074,.05,12,.062,.032)
    packet(.192,.11,11,.049,.051)
    packet(.468,.289,31,.059,.137)
    packet(.538,.042,6,.062,.119)
    packet(.817,.075,9,.047,.061)
    packet(.902,.051,21,.158,.071)
    packet(.959,.025,7,.096,.033)
  }else{
    packet(.083,.084,11,.161,.032)
    packet(.318,.194,16,.077,.046)
    packet(.546,.033,6,.161,.064)
    packet(.768,.226,16,.098,.039)
    packet(.9,.057,11,.168,.037)
  }
  let prev=0,bearing=0
  yield* blocks(n,1024,(first,lastSample)=>{
    for(let i=first;i<lastSample;i++){
      const u=i/n,r=rand()-.5
      const contact=smooth(u/.031)*smooth((1-u)/.043)
      bearing+=.026*(r-bearing)
      const flex=4*u*(1-u)
      const rub=folio?.014*(.14+smooth((u-.26)/.28)*smooth((.916-u)/.21)):
        turn?.022*(.083+flex**3):.031*(.68+.54*u)
      impulse[i]=contact*rub*(r+.46*bearing)
      wave[i]=contact*rub*(r-prev)*(turn?.49:.51)
      prev=r
    }
  })
  yield* blocks(events.length,8,(first,lastEvent)=>{
    for(let k=first;k<lastEvent;k++){
      const {start,length,amp,tone}=events[k]
      const stop=Math.min(n,start+length)
      let last=0
      for(let i=start;i<stop;i++){
        const age=i-start,x=age/length,r=rand()-.5
        const load=amp*Math.min(1,.048*age,8*x)*(1-x)**1.39
        impulse[i]+=load*(r+.29*(r-last))*(folio?.69:1)
        wave[i]+=load*(.076*Math.sin(tau*tone*age/rate*(1-.39*x))+(folio?.54*r-.226*last:.47*r))
        last=r
      }
    }
  })
}
// The floor shader gives successive maple strips a different starting
// joint. Follow the same 79 mm strip all the way across the rolling path.
function floorPhase(y){
  const row=Math.floor((y-29)/.079),fract=x=>x-Math.floor(x)
  const x=fract(row*.1077),v=fract(51*.1089),z=fract(row*.0973)
  const d=x*(v+33.33)+v*(z+33.33)+z*(x+33.33)
  return fract((x+v+2*d)*(z+d))
}
export function ballAt(c,age){
  const u=clamp((age-.52)/3.2),travel=4.8*u*(2-u)
  return {x:c.ball.x-c.sign*travel,y:c.ball.y,z:.067}
}
function* rolling(cue,n,impulse,wave,rand){
  const seams=[.73,.41,.88,.57].map(x=>x*(.79+.42*rand()))
  const rubber=Float32Array.from({length:384},()=>rand()-.5)
  const offset=floorPhase(cue.y)
  // Two perpendicular grooves cross the contact patch each half turn.
  // The actual 120 mm radius gives just over six rotations in 4.8 m.
  let previous=0,body=0,grain=0
  yield* blocks(n,768,(start,end)=>{
    for(let i=start;i<end;i++){
      const u=i/n,run=4.8*u*(2-u),turn=run/(tau*.12),speed=1-u
      const x=cue.x+run*cue.arc
      const corner=Math.round(turn*4),edge=Math.abs(turn*4-corner)
      const lip=smooth(1-edge/.027)*seams[corner&3]
      const along=x*.564+offset
      const joint=smooth(1-Math.abs(along-Math.round(along))/.0031)
      const depth=lip+.31*joint
      const patch=turn*rubber.length,j=Math.floor(patch)
      const pebbles=rubber[j%384]*(1-patch+j)+rubber[(j+1)%384]*(patch-j)
      const r=rand()-.5
      grain+=.17*(r-grain)
      const load=smooth(u/.008)*smooth(speed/.055)*(.51+.49*Math.sqrt(speed))*(1-.23*lip)
      const force=load*((depth-previous)*(6.41-1.9*speed)+.064*pebbles+.062*grain)
      body+=.018*(force-body)
      impulse[i]=force
      wave[i]=body+load*(.049*grain+.015*r)
      previous=depth
    }
  })
}

// The brass medal strikes the narrow stem. Most energy goes into
// the two low modes of the bowl. The ribbon and a felt plinth damp
// both parts, leaving a short, brighter tick from the 49 mm disc.
function medalImpact(rate,impulse,wave,rand){
  const radius=.0245,thickness=.00413+.00032*rand()
  const plate=thickness*Math.sqrt(99e9/(12*8490*(1-.345**2)))
  const disc=5.25*plate/(tau*radius*radius)
  const modes=[[281,8,.35],[542,25,.33],[748,76,.48],[774,77,.37],
    [1431,91,.419],[2146,109,.44],[3291,126,.36],[disc,218,.461]]
  function hit(at,force){
    const first=Math.round(at*rate),width=Math.max(2,Math.round(rate*(.000166+.000058*rand())))
    for(let i=1;i<width;i++)
      impulse[first+i]+=force*Math.sin(Math.PI*i/width)**1.43
    // A rough edge chatters briefly after the first touch.
    const edge=first+Math.round(rate*(.0012+.0017*rand()))
    impulse[edge]+=.21*force
    impulse[edge+1]+=.14*force
    const grain=.248*force
    let ripple=0
    for(let i=1;i<rate*.058;i++){
      const n=(rand()-.5)*grain
      ripple+=.38*(n-ripple)
      impulse[first+i]+=n*Math.exp(-i/(rate*.0017))
      wave[first+i]+=(n-ripple)*Math.exp(-i/(rate*.021))
    }
  }
  hit(0,1)
  // The repeated fall starts at .374 rad and meets the same knuckle.
  const ledge=Math.cos(.2911785)
  hit(.71905122,Math.sqrt((ledge-Math.cos(.374))/(ledge-Math.cos(.736))))
  return modes
}

function* synthesise(cue,rate){
  const {kind,span,variant,arc}=cue
  const court=kind==='courtRoll'
  const motor=kind==='feed',dolly=kind==='dolly',chain=kind==='chain'
  const turn=kind==='pageTurn'||kind==='folioPage',binding=kind==='binding'
  let seed=variant|0
  const rand=()=>{
    seed=(Math.imul(seed,1664525)+1013904223)|0
    return (seed>>>0)/4294967296
  }
  const pitch=.88+.22*rand()
  const n=Math.ceil(rate*span),samples=n+Math.ceil(rate*.086)
  const impulse=new Float32Array(samples),wave=new Float32Array(samples)
  let phase=0,smoothNoise=0,last=0,medal
  const drive=cue.lift?cageDrive:cue.civic?civicDrive:cue.partition?localSound(cue.partition).drive:cue.market?marketDrive:cue.storage?overflowDrive:cue.bath?poolDrive:cue.theatre?theatreDrive:cue.domestic?domesticDrive:cue.shaft?shaftDrive:cue.precinct?kioskDrive:cue.display?displayDrive:cue.service?serviceDrive:null
  const contact=kind==='lateSheet'?editionDrive(cue,rate,impulse,wave,rand):drive&&drive(cue,n,rate,impulse,wave,rand)
  if(contact){
    yield* blocks(n,cue.kind==='lotVoice'?384:768,contact.emit)
  }else if(kind==='medal'){
    medal=medalImpact(rate,impulse,wave,rand)
  }else if(turn||binding){
    yield* paperMotion(turn,n,rate,impulse,wave,rand,kind==='folioPage')
  }else if(court){
    yield* rolling(cue,n,impulse,wave,rand)
  }else if(chain){
    // A half-inch roller chain advances by three garment pitches. The
    // gearbox's tooth noise follows transport speed. The AC winding
    // under load keeps its line frequency through the whole movement.
    const links=Math.abs(arc)*cue.radius/.0127
    let previousLink=0,hub=0,mesh=0,bracket=0
    const wobble=rand()*tau
    yield* blocks(n,768,(first,lastSample)=>{
      for(let i=first;i<lastSample;i++){
        const u=i/n,t=i/rate,s=smooth(u),velocity=4*u*(1-u)
        const power=smooth(t/.054)*smooth((span-t)/.107)
        const travel=s*links,link=Math.floor(travel)
        const strap=1+.21*Math.sin(tau*s*3+.69)+.12*Math.sin(tau*s*9)
        const r=rand()-.5
        smoothNoise+=.007*(r-smoothNoise)
        let knock=0
        if(link>previousLink){
          previousLink=link
          knock=(.27+.54*rand()+(link%13===0?.37:0))*strap
        }
        bracket+=.001*(strap-bracket)
        const friction=(.061*r+.033*(r-last))*bracket
        const load=power*Math.sqrt(velocity)
        impulse[i]=load*(knock+friction)
        mesh+=tau/rate*(337+32*velocity)*(1+smoothNoise*.27)
        hub+=tau/rate*(58.9-.83*velocity)*(1+smoothNoise*.051)
        const rotor=.096*Math.sin(tau*119.94*t+wobble)+.046*Math.sin(hub)+.018*Math.sin(4*hub)
        const cog=.016*Math.sin(mesh)+.009*Math.sin(2.003*mesh+bracket)
        wave[i]=power*rotor*(.76+.14*bracket)+load*(cog+.046*r)
        last=r
      }
    })
  }else if(dolly){
    // A three-wheel slider in a 1:8 model. The travel and wheel radii
    // are both measured on the full drawing, so the turn count survives
    // the change in scale. Each tyre has a slightly different flat.
    const turns=5.297/(.053*tau),offset=[rand(),rand(),rand()]
    const error=[1,.979+.042*rand(),.977+.046*rand()]
    const lastTurn=[0,0,0]
    let axle=0,gear=0
    yield* blocks(n,768,(first,lastSample)=>{
      for(let i=first;i<lastSample;i++){
        const u=i/n,s=smooth(u),velocity=4*u*(1-u),t=s*turns
        const r=rand()-.5
        smoothNoise+=.012*(r-smoothNoise)
        let contact=0
        for(let j=0;j<3;j++){
          const spin=Math.floor(t*error[j]+offset[j])
          if(spin!==lastTurn[j]){
            lastTurn[j]=spin
            contact+=.47/(j+1)*(.81+.43*rand())
          }
        }
        // The small front castor slews sideways through the two
        // bends. Its scrub is local, with a much drier timbre.
        const lean=1/(1+2014*(s-.041)**2)+1/(1+99*(s-.507)**2)
        const load=Math.sqrt(velocity)*(.54+.31*lean+.094*Math.sin(t*tau)+smoothNoise)
        const brush=.055*r+.037*(r-last)*(.29+lean)
        const grit=rand()<velocity*.00044?.13+.15*rand():0
        impulse[i]=load*(brush+contact+grit)
        axle+=tau/rate*(405+610*velocity+21*lean)*(1+smoothNoise*.28)
        gear+=tau/rate*(1360+211*velocity)*(1+smoothNoise*.34)
        wave[i]=load*(.027*Math.sin(axle)+.017*Math.sin(gear)+.023*(r-last))
        last=r
      }
    })
  }else if(motor){
    let step=0,threshold=1
    yield* blocks(n,768,(first,lastSample)=>{
      for(let i=first;i<lastSample;i++){
        const t=i/rate,u=i/n
        const torque=smooth(t/.029)*smooth((span-t)/.062)
        // Same 96 feed increments as the paper in the scene. The motor
        // chatters six times per line, with varying head pressure as the
        // number, separator rule and dark barcode pass under it.
        const progress=.64*u+.36*smooth(u)
        const velocity=.64+2.16*u*(1-u)
        const line=(progress*96)%1
        const ink=smooth((progress-.25)/.031)*smooth((.73-progress)/.02)
        const barcode=smooth((progress-.825)/.013)*smooth((.95-progress)/.027)
        const advance=torque*(1-.43*smooth((line-.7)/.255))
        const r=rand()-.5
        smoothNoise+=.031*(r-smoothNoise)
        phase+=velocity*576/n*(1+smoothNoise*.33)
        let tick=0
        if(phase>=threshold){
          phase-=threshold
          threshold=.88+.239*rand()
          tick=.47+.61*r+.22*ink+.53*barcode+(step++%6===0?.94:0)
        }
        const slip=.41+.68*smooth(line)+.64*progress
        const paper=.088*r+.046*(r-last)*slip
        impulse[i]=advance*(tick+paper)
        wave[i]=advance*(r-last)*.31*slip
        last=r
      }
    })
  }else{
    const patch=.12+.4*rand(),patch2=.61+.27*rand()
    // The less travelled leaves brush softly against their rebates.
    // Longer swings have enough angular travel to catch a worn groove.
    const short=Math.abs(arc)<.5
    const speed=(short?4+14*rand():7+26*rand())/rate,rub=.58+rand()*.59
    const pitchPin=pitch*(382+731*rand()),pinLoud=short?0:.057+rand()**3.8
    let size=.7,grain=0,pin=0,bind=0,drag=0
    yield* blocks(n,768,(first,lastSample)=>{
      for(let i=first;i<lastSample;i++){
        const u=i/n,velocity=4*u*(1-u)
        const path=arc<0?1-smooth(u):smooth(u)
        const a=path-patch,b=path-patch2
        const load=.054+.62/(1+290*a*a)+(short?.19:.39)/(1+180*b*b)
        const r=rand()-.5
        smoothNoise+=.008*(r-smoothNoise)
        grain+=.0013*(r-grain)
        phase+=speed*velocity*(.35+.59*Math.abs(arc))*(1+smoothNoise*4)/(load+.59)
        let slip=0
        if(phase>=size){
          phase-=size
          size=.24+rand()**2*1.87
          slip=.43+1.14*rand()
          bind=.62+.72*rand()
        }
        const drive=velocity*load*(1+grain*29)
        impulse[i]=drive*((short?.34:.53)*slip+rub*(.027*r+.035*(r-last)))
        // A loaded spot on the brass pin can sustain a short vibrating
        // squeak. Its pitch follows the contact force, not the door speed.
        drag+=.0019*(bind-drag)
        pin+=tau/rate*pitchPin*(1-.107*load+.047*(drag-1)+grain*.51+.018*Math.sin(path*287))
        if(!short&&load>.32){
          const sine=Math.sin(pin),harmonics=1+.78*Math.cos(pin)+.18*(3-4*sine*sine)
          wave[i]=drive*(.38*pinLoud)*smooth((load-.32)/.129)*drag*sine*harmonics
        }
        last=r
      }
    })
  }
  // Bank of second-order damped modes. The two examples differ in
  // material, decay time and excitation. All modes share the same impact
  // phase, so gaps in motion leave a short, natural ringing tail.
  // The door's modal frequencies are fixed even when it closes faster.
  // Don't inherit the phase of a duration-dependent excitation stream.
  seed=variant^0x678fd3a1
  const modes=contact?contact.modes:medal?medal:turn?
    [[394,4,.28],[912,4,.43],[1470,7,.64],[2386,4,.63],[3561,5,.54],[4893,4,.38]]:
    binding?
    [[267,4,.34],[393,4,.42],[674,5,.54],[1124,5,.56],[1690,6,.46],[2583,7,.39]]:
    court?
    [[83,4,.34],[143,4,.48],[194,10,.61],[367,8,.35],[793,7,.21],[1560,9,.14]]:
    chain?
    [[91,5,.42],[157,7,.38],[283,11,.52],[594,15,.47],[981,21,.51],[1651,28,.32],[2860,15,.19]]:
    dolly?
    [[315,8,.26],[629,7,.37],[1056,9,.51],[1652,8,.54],[3196,9,.48],[4715,17,.29]]:
    motor?
    [[173,7,.65],[281,9,.62],[494,9,.58],[1226,12,.49],[2052,6,.37],[3518,7,.33]]:
    [[112,6,.27],[182,8,.38],[316,15,.53],[718,23,.74],[1125,48,.65],[1824,25,.53],[2789,12,.29]]
  for(const [hz,q,amp] of modes){
    const w=hz*pitch*tau/rate*(.94+.12*rand()),decay=Math.exp(-.5*w/q)
    const a=2*decay*Math.cos(w),b=-decay*decay,k=amp*Math.sin(w)
    let prev=0,prior=0
    yield* blocks(samples,4096,(first,end)=>{
      let y=prev,z=prior
      for(let i=first;i<end;i++){
        const p=a*y+b*z+k*impulse[i]
        z=y;y=p;wave[i]+=p
      }
      prev=y;prior=z
    })
  }
  let peak=0,power=0,dc=0
  yield* blocks(samples,2048,(first,end)=>{
    let mean=dc,max=peak,sum=power
    for(let i=first;i<end;i++){
      const v=wave[i]+impulse[i]*(motor?.66:.43)
      mean+=(v-mean)*.025
      const x=v-mean
      wave[i]=x;sum+=x*x;max=Math.max(max,Math.abs(x))
    }
    dc=mean;peak=max;power=sum
  })
  const scale=Math.min(.16/Math.max(.0001,peak),(contact?contact.target:medal?.0046:turn?.0078:binding?.0125:court?.0145:chain?.021:dolly?.017:motor?.024:.025)/Math.sqrt(power/samples+1e-8))
  yield* blocks(samples,8192,(first,end)=>{
    for(let i=first;i<end;i++)wave[i]*=scale
  })
  return wave
}
