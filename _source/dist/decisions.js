import {consider} from './attention.js'
import {editStops,asideCue} from './scenarios.js'
import {locationDirector} from './on-location.js'
import {timeActivities,noticeActivity} from './activity.js'
import {backgroundScene} from './background.js'
import {bathCue,bathTimes} from './learner-story.js'
import {classTimes,schoolLook} from './class-story.js'
import {passageCue} from './flight.js'
import {flatDirection,flatTimes} from './enfilade-story.js'
import {attendLift,attendBoxes} from './palier.js'
import {overflowDirection,overflowTimes} from './overflow.js'
import {promenadeDirection,promenadeTimes} from './promenade.js'
import {cinemaTimes,cinemaCue} from './cinema.js'
import {showroomCue} from './showroom.js'
import {cloakLook} from './cloakroom.js'
import {surveyCue} from './survey.js'
import {at,clamp,random} from './plan.js'
import {mallDirection} from './mall.js'
import {libraryDirection} from './library.js'
import {counterLook,counterpartLook,municipalGlance} from './civic-look.js'
import {banquetCue,serviceTimes} from './banquet.js'
import {reach} from './gaze.js'

const ease=x=>(x=clamp(x,0,1),x*x*(3-2*x))
const pulse=(a,x,y,f)=>ease((a-x)/f)*ease((y-a)/f)
// Project a cue onto a segment, in travel order. On a loop the operator
// can pass a doorway twice before actually investigating it.
function locate(room,p,min){
  if(p.s!=null)return p
  let best=Infinity,s=0
  for(let i=1;i<room.path.length;i++){
    const a=room.path[i-1],b=room.path[i],d=b.s-a.s
    if(b.s<min)continue
    const u=clamp(((p.x-a.x)*(b.x-a.x)+(p.y-a.y)*(b.y-a.y))/d,Math.max(0,min-a.s),d)
    const gap=Math.hypot(p.x-a.x-(b.x-a.x)*u/d,p.y-a.y-(b.y-a.y)*u/d)
    if(gap<best){best=gap;s=a.s+u}
  }
  return {...p,s}
}
function score(room,r){
  const c=room.custom,e=room.entry
  const scene=(type,x,y,atX,atY,z)=>[{type,x,y,atX,atY,z}]
  if(room.inversion)return [room.inversion]
  if(room.branch)return [room.branch]
  switch(room.kind){
    case 'lobby':return [{type:'footsteps',s:13.12,atX:-1.22,atY:8.32,z:1.47,sign:-1}]
    case 'pool':{
      const p=c.waterCue
      const stops=c.learner?c.stops.slice():scene('water',p.stopX,p.stopY,p.x,p.y,p.z)
      if(c.receiver){
        const {stopX,stopY,x,y,z}=c.receiver
        stops.push({type:'poolLine',x:stopX,y:stopY,atX:x,atY:y,z,sign:c.court.side})
      }
      if(c.heardPage)stops.unshift({type:'answer',x:e,y:2.13,atX:e,atY:-4.19,z:1.75,sign:-c.sign})
      return stops
    }
    case 'school':return c.damp?c.stops.slice(0,1):c.stops
    case 'house':return c.returning?c.stops.slice(1):c.stops
    case 'stairs':return c.stops
    default:return c?.stops||[]
  }
}
// Seconds at the landmark and arc distance over which to keep it in sight
// while leaving. Reversals occur on the actual return leg.
const actions={
  irrigation:[5.93,.74],moonFlower:[6.75,.69],ventilator:[5.22,.63],
  houseBall:[3.92,.74],pinsetter:[6.24,.63],lastFrame:[4.61,.64],
  ...serviceTimes,...cinemaTimes,...promenadeTimes,...classTimes,...flatTimes,...overflowTimes,...bathTimes,
  claim:[7.5,1.08],leftCase:[3.74,.81],
  swingCard:[5.65,3.97],partCurtain:[7.36,5.72],untuck:[6.53,.81],pickup:[3.7,.88],
  measure:[3.54,.8],miniature:[10.72,.72],prediction:[4.42,.82],
  passport:[4.69,.86],precinct:[4.85,.94],develop:[6.91,1.14],
  bookDrop:[5.61,.91],readingLight:[4.66,1.14],dateDue:[6.05,1.32],lateEdition:[6.21,1.17],
  ticket:[5.88,1.56],call:[4.27,.93],counterpart:[4.12,.87],recheck:[4.14,.42],
  folio:[3.92,.94],enfilade:[7.08,1.41],reprise:[4.94,.76],palier:[6.46,1.083],
  family:[3.85,.99],drain:[4.12,.89],choosePath:[2.78,.44],ceiling:[3.39,.51],
  answer:[3.92,.1],spin:[5.51,.64],recognise:[5.21,.58],
  dispatch:[4.57,1.06],delivery:[4.37,.64],watchdesk:[3.02,.52],
  barred:[3.48,2.38],junction:[1.37,.52],ring:[1.27,1.37],phone:[3.92,1.51],callback:[2.23,.56],extension:[3.8,.89],
  footsteps:[2.13,.37],arch:[2.37,1.24],machine:[2.18,1.11],crush:[.71,1.01],
  projector:[1.26,2.87],screen:[2.61,.62],bolt:[3.19,.74],inside:[4.29,.81],water:[3.94,1.3],poolLine:[4.18,.88],
  recognize:[1.71,.69],distant:[1.67,.88],board:[4.45,.76],release:[2.85,.78],apron:[1.86,.51],duplicate:[3.68,.64],ascent:[4.18,1.1],
  awayCup:[3.398,.96],schoolBell:[2.26,.69],gym:[5.95,1.8],echoBell:[2.78,.42],atrium:[4.72,1.1],vista:[3.51,.91],
  ramp:[6.47,1.06],surveillance:[3.84,.77],camera:[2.44,.75]
}
// Start partway into a safe approach, facing the travel direction.
// Distances here are along the curved path, not along the room's Y axis.
export function entryDistance(room,firstStop){
  const r=random(room.seed^Math.imul(room.id+1,0x2149d7))
  const {kind}=room
  if(Number.isFinite(room.custom?.intro))return room.custom.intro
  if(kind==='promenade')return 3.691+1.182*r()
  if(kind==='below')return .54+r()*1.04
  if(kind==='witness')return .7+r()*1.36
  if(kind==='narrow')return .58+r()*.71
  // Leave time to orient before the first sound. The office and theater
  // doors have a long vestibule that looks identical on either side.
  const approach={glasshouse:12.51,bowling:8.6,classrooms:9.11,enfilade:4.69,overflow:13.12,cinema:7.72,showroom:7.12,banquet:9.11,cloakroom:6.62,survey:6.7,mall:11.42,library:8.2,municipal:10,salon:7.5,bathroom:13.6,house:12,forks:16,laundry:7.6,sorting:9.6,school:9.1,atrium:8.8,ramp:16.55,cubicles:9.1,assembly:room.custom?.cctv?6.7:4.19,concourse:5.76,arcade:6.12,
    shutter:8.6,pool:7.6,stairs:10.55,hotel:3.58,undercroft:2.6}
  const setback=approach[kind]
  const limit=Math.min(firstStop??room.length,room.cable?.s??Infinity,room.roomOdd?.s??Infinity)
  const start=room.custom?.learner?Math.min(limit-1,2.85+r()*1.23):Math.max(.48,setback&&firstStop!=null?firstStop-setback-r()*2.2:
    Math.min(limit-3.4,room.length*.6))
  // For a scripted encounter, stay close to its planned approach.
  // In the maze prefer a glimpse of a landmark or a long, open vista.
  let best=start,score=-Infinity
  const samples=17
  // A return corridor can turn almost immediately after a classroom
  // entrance. Look forward along the approach, stopping before the cue.
  const forward=kind==='classrooms'
  for(let i=0;;i++){
    const s=forward?.48+Math.max(0,limit-2.94)*i/samples:setback?Math.max(.48,start-i*.68):.48+(start-.48)*(i===0?0:(i+r())/samples)
    const [x,y]=at(room,s),a=at(room,s-.34),b=at(room,s+1.53)
    const heading=Math.atan2(b[0]-a[0],b[1]-a[1])
    // A single ray can skim a corner and disappear with the first step.
    const ray=offset=>reach(room,x,y,heading+offset)
    const clear=Math.min(ray(0),ray(-.085),ray(.085))
    let value=clear
    if(!setback&&clear>4){
      const flank=dir=>Math.min(10,ray(dir))
      value=Math.min(clear,11)+.34*(flank(-.32)+flank(.32))+r()*2.4
      for(const p of room.props){
        const dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy)
        if(d<2.8||d>10||dx*Math.sin(heading)+dy*Math.cos(heading)<.85*d)continue
        if(reach(room,x,y,Math.atan2(dx,dy),1.2)+.18<d)continue
        value+=9-.38*Math.abs(d-5)
        break
      }
    }
    if(value>score){best=s;score=value}
    if(forward?(clear>5.5||i===samples):setback?(clear>5.5||s===.48):i+1>=samples)break
  }
  return best
}
export function decisions(room,send,mild,take,varyTiming=false,attention){
  if(room.custom?.show)return locationDirector(room,send,mild,locate,attention)
  const r=random(room.seed^Math.imul(room.id+43,0x5698b))
  let page=0
  let min=.7,active=null,last=null,ring=-1,screen=-1,water=-1,mark=null
  room.imprint=null
  room.signalTime=null
  if(room.custom?.learner)room.custom.keyTime=room.custom.returnTime=null
  let queue=score(room,r).map(p=>{
    const q=locate(room,p,min)
    min=q.s+1.6
    const [hold,back]=actions[p.type]
    return {...q,hold:hold+(p.submerged?2.16:0)+(room.kind==='municipal'&&p.linger||0)-(p.device==='mirror'?1.44:0)+(p.scene==='lift'&&room.custom.wrongWay?2.54:0)+(.27*r())+(mild?.38:0),back,sign:p.sign||room.custom?.sign||1}
  })
  // The first ring comes from out of sight. They hear it again behind
  // them after following the cable to its disconnected end.
  if(room.kind==='cubicles'&&!room.custom.passBy){
    const index=queue.findIndex(q=>q.type==='phone'),phone=queue[index]
    if(phone&&(room.id===2||r()<.72))queue.splice(index+1,0,
      {...phone,s:phone.s+3.99,type:'callback',hold:2.07+(mild?.69:0),back:.68})
  }
  const marks=queue.map(q=>q.s)
  queue=editStops(room,queue,take)
  room.background=varyTiming?backgroundScene(room,queue,mild):undefined
  if(varyTiming)timeActivities(room,queue)
  let subject
  function frame(s,t,flee){
    subject=null
    if(flee){
      if(ring>=0){ring=-1;send('route',{kind:'silence',id:room.id})}
      const skip=q=>{
        if(q.type==='phone'&&queue[0]?.type==='callback')queue.shift()
        // A run can end between two related stops. Once released, the
        // floating key can still reach the window. An unreleased key
        // must never jump from the pool floor to the surface on return.
        if(q.t!=null)return
        if(q.type==='water')queue=queue.filter(p=>p.type!=='poolReturn')
        if(q.type==='gym')queue=queue.filter(p=>p.type!=='echoBell')
      }
      if(active&&!passageCue(active)){skip(active);active=null}
      if(last&&!passageCue(last))last=null
      // A missed item is behind us for good. A stop further down the
      // corridor remains available if the run has finished by then.
      while(queue.length&&queue[0].s<s+5.25&&!passageCue(queue[0]))skip(queue.shift())
    }
    const p=flee&&!passageCue(queue[0])?null:queue[0],distance=p?p.s-s:Infinity
    if(attention&&p&&!active&&distance<Math.max(5.36,p.activity?.lead??0))
      consider(p,t,attention,passageCue(p)||room.branch&&p.type==='footsteps',queue[1])
    if((p?.type==='ring'||p?.type==='distant')&&ring<0&&distance<5.24){
      ring=t
      send('route',{kind:'ring',sign:p.sign,x:p.atX,y:p.atY,id:room.id})
    }
    if(p&&!active&&distance<(p.activity?.lead??.028)){
      active=queue.shift()
      const {atX:x,atY:y,type:kind,sign}=active
      active.t=t
      if(room.kind==='school'&&['gym','scoreFault','emptyNet'].includes(kind))room.custom.courtAction={kind,t}
      if(active.machine)room.custom.started[kind]=t
      if(active.signal)room.signalTime=t
      if(active.aside){
        if(kind==='palmGlass'||kind==='wetSteps')room.imprint={x,y,z:active.theta??active.z,t}
        send('route',{kind,sign,x,y,z:active.z,id:room.id,theta:active.theta})
        if(!active.fault&&!active.activity)send('motor',{duration:.69})
      }else{
        if(kind==='callback')ring=t
        if(kind==='extension'||kind==='projector')mark=t
        if(kind==='phone')ring=-1
        if(kind==='screen'||kind==='release')screen=t
        if(kind==='water'){
          water=mark=t
          if(room.custom.learner)room.custom.keyTime=t
        }
        if(kind==='poolReturn')room.custom.returnTime=t
        if(kind==='poolLine')mark=t-96
        if(kind==='awayCup')mark=t-384
        if(room.kind==='pool'&&bathTimes[kind])mark=t-bathTimes[kind][2]
        if(kind==='drain'){
          mark=t
          room.custom.ball={x:(room.profile.seed+Math.floor(active.s*63))&127,y:active.device==='mirror'?1:0}
        }
        if(['swingCard','miniature','claim','ticket','enfilade','spin','recognise','inside','board','dispatch','delivery','surveillance','gym','ramp','atrium','ascent'].includes(kind))mark=t
        // Reset the second movement only once the operator is safely
        // through. Allow the synthetic time origin to precede the tape.
        if(kind==='family'&&active.device==='vcr')mark=t
        if(room.kind==='enfilade')mark=t-120*active.slot
        if(room.kind==='promenade')mark=t-active.mark
        if(room.kind==='classrooms')mark=t-active.stage*192
        if(room.kind==='cinema')mark=t-cinemaTimes[kind][2]
        if(room.kind==='overflow')mark=t-overflowTimes[kind][2]
        if(kind==='partCurtain')mark=t-24
        if(kind==='untuck')mark=t-48
        if(kind==='prediction')mark=t-30
        if(kind==='folio')mark=t-100
        if(kind==='reprise')mark=t-20
        if(kind==='palier')mark=t-active.start
        if(room.kind==='banquet')mark=t-serviceTimes[kind][2]
        if(kind==='passport')mark=t
        if(kind==='precinct')mark=t-96
        if(kind==='develop')mark=t-192
        if(kind==='call'&&room.kind==='municipal'&&room.custom.service)mark=t-96
        if(kind==='bookDrop')mark=t
        if(kind==='readingLight')mark=t-96
        if(kind==='dateDue')mark=t-192
        if(kind==='lateEdition')mark=t-288
        if(kind==='echoBell')send('route',{kind:'lastBell',sign,id:room.id,...room.custom.bell})
        if(kind==='ascent')send('route',{kind:active.scene,x,y,z:active.z,id:room.id,sign})
        if(kind==='barred'||kind==='bolt'){
          send('route',{kind:'sleeve',sign,id:room.id})
        }else if(!['answer','watchdesk','apron','duplicate','ascent','ring','distant','recognize'].includes(kind)){
          send('route',{kind:kind==='family'?(room.custom.returning?'unplugged':active.device):active.device==='mirror'?'mirror':kind,sign,x,y,z:active.z,id:room.id,
            board:kind==='ticket'?room.custom.board:undefined,
            variant:['family','drain','ceiling','choosePath'].includes(kind)?(room.profile.seed+Math.floor(active.s*63))&127:0})
        }
        if(!flee&&!active.activity&&(room.kind==='enfilade'||room.kind==='classrooms'&&active.zoom>.45||room.kind==='overflow'||room.kind==='promenade'||room.kind==='cinema'||room.kind==='banquet'||['counterpart','swingCard','partCurtain','untuck','pickup','measure','miniature','prediction','claim','leftCase','passport','precinct','develop','bookDrop','readingLight','dateDue','lateEdition','ticket','call','recheck','folio','enfilade','reprise','palier','family','drain','ceiling','spin','recognise','dispatch','delivery','watchdesk','extension','arch','duplicate','board','ring','ascent','recognize','distant','surveillance','camera','awayCup','gym','ramp','atrium'].includes(kind)))send('motor',{duration:.61})
      }
    }
    const a=active?t-active.t:0
    if(active&&(a>active.hold||active.activity?.passing&&s>active.activity.clear)){
      if(active.type==='callback')ring=-1
      if(active.type==='distant'){
        ring=-1;send('route',{kind:'silence',id:room.id})
      }
      last=active;active=null
      last.depart=t
    }
    const away=last?t-last.depart:Infinity
    const escaping=last&&['distant','recognize','callback','footsteps','barred','screen','bolt','camera','gym','schoolBell','echoBell'].includes(last.type)
    let rush=escaping?pulse(away,last.type==='callback'?.03:last.type==='footsteps'?.66:1.75,6.6,1.36):0
    if(last?.type==='barred')rush*=.68
    if(last?.type==='bolt'&&room.kind==='hotel'){
      // Get clear of the rattling lock. Slow down as soon as the front
      // desk comes into view through the opening.
      rush*=.79*(1-ease((at(room,s)[1]-9.5)/2.45))
    }
    if(last?.type==='schoolBell')rush*=.28
    if(last?.type==='echoBell')rush=pulse(away,0,5.48,.96)
    if(last?.type==='gym')rush*=.69
    if(last?.type==='inside')rush=.73*pulse(away,.075,4.89,.83)
    if(last?.type==='spin')rush=.58*pulse(away,.27,4.27,1.12)
    if(last?.type==='recognise')rush=.59*pulse(at(room,s)[1],10.56,16.84,1.65)
    if(last?.scene==='lift'&&room.custom.wrongWay)rush=.48*pulse(away,.27,3.98,1.24)
    if(last?.type==='board')rush=.47*pulse(away,.37,3.55,.97)
    if(last?.type==='release')rush=.32*pulse(away,.24,2.65,.78)
    if(last?.type==='duplicate')rush=.61*pulse(away,.18,5.24,.94)
    if(last?.type==='delivery')rush=.48*pulse(away,.34,4.9,1.1)
    // Neither entering a passing glance nor letting it go should
    // launch the startled departure from the stationary version.
    if(active?.activity||last?.activity)rush=0
    const opening=room.id===0
    const nearby=!!active||distance<(opening?.37:4.7)||away<3.41
    const out={nearby,rush,encounter:mark==null?-1:t-mark,touch:-1,ringTime:ring<0||active?.type==='callback'&&a>1.06?-1:t-ring,screenTime:screen<0?-1:t-screen,waterTime:water<0?-1:t-water,
      brake:active?0:distance===Infinity?Infinity:Math.max(.19,Math.sqrt(Math.max(0,distance)*3.75)),
      hold:!!active,limit:active?0:distance,
      exclusive:opening?t>15.88:!!room.custom?.stops||nearby||room.sight||room.kind==='below'||away<6.9}
    if(active?.activity){
      subject=active
      if(active.unnoticed){
        // Keep the machine running, including audio and render timestamps.
        // Leave the operator free to round the bend at walking speed.
        out.underway=active.type
        out.brake=out.limit=Infinity
        out.hold=false
        if(active.fault&&a===0)out.fault=active.fault
        if(active.aside)out.aside={age:a,x:active.atX,y:active.atY,z:active.z,sign:active.sign,theta:active.theta,unseen:active.type}
        if(active.reply&&a>=1.8&&!active.heard){
          active.heard=true
          send('route',{kind:active.type==='shortWhistle'?'soleAnswer':'answerKnock',...active.reply,id:room.id,sign:-active.sign})
        }
        return out
      }
      return noticeActivity(room,active,s,a,out,mild,send)
    }
    const q=subject=active||(last&&!last.activity&&s<last.s+last.back?last:distance<4.7&&!p?.activity?p:null)
    if(flee&&!passageCue(q)&&room.kind!=='school')return {...out,exclusive:true}
    if(q?.aside&&!flee)return asideCue(q,s,t,active,out,mild,send,room)
    if(room.kind==='municipal'&&last&&!active){
      const look=municipalGlance(room.custom,last.type,away,distance,mild,out)
      if(look)return look
    }
    if(room.kind==='pool'&&room.custom.learner&&q?.type!=='answer')return bathCue(room,s,at(room,s),out,q,active,t,mild)
    if(room.kind==='pool'&&!active){
      const c=room.custom,[x,y]=at(room,s)
      const glanceEnd=c.heardPage?1.32:2.2
      if(!last&&c.notice&&y<glanceEnd){
        const w=.794*pulse(y,-.92,glanceEnd,c.heardPage?.58:.94)
        return {...out,type:'case',atX:c.notice.x,atY:c.notice.y,Z:1.62,
          weight:w,zoom:0,lean:0,kick:0,lower:0,sign:-c.sign}
      }
      // Finish the look across the cove before the bend to inspect
      // the duplicate. Their signed distances share the last straight.
      const coveEnd=c.receiver?c.receiver.stopY-4.064:21.66
      if(c.island&&last?.type==='water'&&c.island.a>c.bend&&y>c.bend+1.39&&y<coveEnd){
        const w=.72*pulse(y,c.bend+1.39,coveEnd,1.52)
        return {...out,type:'cove',atX:c.island.x,atY:c.island.b-.81,Z:.63,
          weight:w,zoom:.17*w,lean:0,kick:0,lower:0,sign:c.island.dir}
      }
      const nearCourt=room.depth-6.89,farCourt=room.depth-3.37
      if(c.court&&!c.receiver&&y>nearCourt&&y<farCourt){
        const w=.83*pulse(y,nearCourt,farCourt,1.12)
        return {...out,type:'changing',atX:c.B-c.court.side*1.41,atY:c.court.y+.36,Z:1.38,
          weight:w,zoom:.21*w,lean:0,kick:0,lower:0,sign:-c.court.side}
      }
    }
    if(room.kind==='house'&&room.custom.returning&&!q){
      // Only the second entrance passes the phone while it is rewinding.
      // Keep walking. The first visit is reserved for the video deck.
      const home=room.custom,bell=home.answer,[,y]=at(room,s)
      if(bell){
        if(bell.triggerAt==null&&y>=bell.triggerY)bell.triggerAt=t
        if(bell.triggerAt!=null){
          const age=t-bell.triggerAt,weight=pulse(age,.47,3.126,mild?.889:.627)
          // Lead the walking turn by a fraction of a stride. The dial
          // remains in the viewfinder as the motor runs the lens in.
          if(weight>0){
            const pass=pulse(age,.679,2.785,.723)
            const focus=pulse(age,.83,2.47,.677)
            return {...out,type:'messages',weight,zoom:(mild?2.459:4.578)*focus,
              atX:bell.x,atY:bell.y-.326*pass,Z:bell.z-.057,lean:.203*pass,
              sidetrack:-home.side*.359*weight,kick:0,lower:0,hush:.67*weight,sign:-home.side}
          }
        }
      }else if(home.density>.055){
        const weight=pulse(y-home.start,-.21,3.38,1.42)
        if(weight>0)return {...out,type:'magazine',weight,zoom:.14*weight,
          atX:home.c+home.side*1.711,atY:home.start+2.487,Z:.734,
          lean:0,kick:0,lower:0,hush:.35*weight,sign:home.side}
      }
    }
    if(room.kind==='school'&&room.custom.pageLive){
      const c=room.custom,[x,y]=at(room,s)
      const [court,hall]=c.pages
      const play=(kind,p)=>{
        send('route',{kind,id:room.id,x:p.x,y:p.y-.516,z:p.z-.067,sign:c.sign})
        page++
      }
      const gate=c.campus?.type==='stands'?c.campus.start.y-10.34:c.campus?.A??16
      if(!page&&y>Math.max(2.18,gate-5.22))play('page',court)
      if(page===1&&y>Math.max(6.42,gate-1.73))play('pageOpen',court)
      const along=(x-hall.x)*c.sign
      if(page===2&&y>(c.campus?55.27:50.28)&&along> -4.46)play('pageEnd',hall)
      if(page===3&&y>59.68)play('pageReply',hall)
      if(flee)return {...out,exclusive:true}
      // Let the image catch up with the chime. There is just time to
      // find the horn above the seats before the ball attracts attention.
      const glance=(p,w,zoom)=>({...out,type:'listen',weight:w,zoom:zoom*w,
        atX:p.x,atY:p.y-.516,Z:p.z-.067,lean:0,kick:0,lower:0,hush:.49*w,sign:c.sign})
      if(c.campus){
        const approach=c.campus.type==='stands'?Math.abs(x-court.x)<2.15:c.campus.type==='end'&&!c.campus.split
        if(!q&&approach&&y>gate+.22&&y<gate+5.52)
          return glance(court,pulse(y,gate+.22,gate+5.52,1.87),.81)
        if(!q&&page===3&&y>55.48&&y<58.81&&Math.abs(along)<2.15)
          return glance(hall,pulse(y,55.48,58.81,1.22),.38)
      }else if(y>16.22&&y<21.52)return glance(court,pulse(y,16.22,21.52,1.87),1.02)
      else if(page===3&&y<52.44&&along> -4.41&&along<1.6){
        const w=pulse(along,-4.41,1.28,1.58)
        return glance(hall,w,.38)
      }
    }
    if(flee&&room.kind==='school')return {...out,exclusive:true}
    if(room.kind==='school'&&!q&&room.custom.crossing?.cabinet){
      const p=room.custom.crossing.cabinet,[x,y]=at(room,s)
      const u=p.dx*(x-p.x)+p.dy*(y-p.y),v=p.dx*(y-p.y)-p.dy*(x-p.x)
      const weight=pulse(u,-1.78,1.248,.947)*ease((1.024-Math.abs(v))/.61)
      if(weight>.003)return {...out,type:'glimpse',weight:.841*weight,zoom:.411*weight,
        atX:p.atX,atY:p.atY,Z:p.z,lean:.041*weight,kick:0,lower:0,hush:.18*weight,sign:p.sign}
    }
    if(room.kind==='hotel'&&!active&&last?.type==='bolt'){
      const c=room.custom,[x,y]=at(room,s)
      // Let the gap in the partition clear the view before looking
      // over the service bell at the wall of unclaimed keys.
      if(y>11.93&&y<c.lobbyEnd-3.5){
        const w=.895*pulse(y,11.93,c.lobbyEnd-3.5,1.49)
        return {...out,type:'clocks',atX:c.front,atY:c.lobbyEnd-.49,Z:1.597+.19*Math.sin(y*2.08),
          weight:w,zoom:.217*w,lean:0,kick:0,lower:0,sign:c.sign}
      }
    }
    if(room.kind==='concourse'){
      // Briefly register the luggage before the call. On the way out,
      // find the next gate as the body turns across each lounge.
      const c=room.custom,[x,y]=at(room,s)
      const bag=c.cases[0]
      if(!last&&!active&&y<10.75){
        const w=.85*pulse(y,6.12,10.75,1.51)
        if(w>0)return {...out,type:'tag',weight:w,atX:bag.x,atY:bag.y,Z:.58,
          lean:0,kick:0,zoom:.14*w,lower:0,sign:-c.dir}
      }
      if(!active&&(last?.type==='board'||last?.type==='duplicate')){
        const second=last.type==='duplicate',g=second?c.A:c.B
        const localY=y-(second?28.8:0),dx=Math.abs(x-g)
        if(localY>14.1&&localY<17.45){
          const w=ease((localY-14.1)/1.61)*(second?ease((17.45-localY)/.83):1)
          return {...out,type:'findGate',weight:w,atX:g,atY:18.58+(second?28.8:0),
            Z:1.61+.62*ease(dx/1.94),lean:0,kick:0,zoom:0,lower:0,sign:second?-c.dir:c.dir}
        }
      }
    }
    if(room.kind==='laundry'&&room.custom.slingAt!=null&&!active&&!room.custom.silent){
      const bag=room.custom.annex.conveyor,[x,y]=at(room,s)
      const bay=room.custom.annex.bays[bag.bay],gap=s-room.custom.slingAt
      if(y>bay.A-.19&&y<bag.y-.16&&Math.abs(gap)<1.717){
        const w=(mild?.479:.756)*pulse(gap,-1.717,1.717,1.397)*pulse(y,bay.A-.19,bag.y-.16,.863)
        const drift=1.17*(ease((Math.sin(t*.3141593)+.534)/1.068)-.5)
        return {...out,type:'conveyor',atX:bag.x+drift,atY:bag.y,Z:bag.z-.591*bag.length,
          weight:w,zoom:0,lean:.031*w,kick:0,lower:0,sign:x>bag.x?-1:1}
      }
    }
    if(room.kind==='laundry'&&last?.type==='recognise'){
      const c=room.custom,[x,y]=at(room,s)
      // Let the jamb clear the glass before checking the load once
      // from the protected side. Release before reaching the drain.
      if(y>7.16&&y<10.21){
        const w=.99*pulse(y,7.16,10.21,1.14)
        return {...out,type:'throughGlass',atX:c.source[0],atY:c.source[1],Z:1.04,
          weight:w,zoom:.24*w,lean:0,kick:0,lower:.086*w,sign:c.sign}
      }
    }
    if(room.kind==='overflow')return overflowDirection(room,s,at(room,s),out,q,active,t,mild)
    if(room.kind==='enfilade')return flatDirection(out,room.custom,s,q,active,t,mild)
    if(room.kind==='promenade')return promenadeDirection(room,s,at(room,s),out,q,active,t,mild)
    if(room.kind==='mall')return mallDirection(room,s,at(room,s),out,q,active,t,mild)
    if(room.kind==='classrooms')return schoolLook(room,s,at(room,s),out,q,active,t,mild)
    if(room.kind==='library')return libraryDirection(room,s,at(room,s),out,q,active,t,mild)
    if(!q&&room.kind==='salon'&&room.custom.landings?.mail){
      return attendBoxes(out,room.custom.landings,at(room,s))
    }
    if(!q)return out
    const {type,sign}=q
    let {atX,atY}=q
    const arriving=q===p&&!active,leaving=q===last
    const back=Math.max(0,s-q.s),d=q.s-s
    let weight=arriving?ease((4.7-d)/3.32):leaving?1-ease((back/q.back-.48)/.52):1
    let lean=0,kick=0,zoom=0,lower=0,Z=q.z
    const age=arriving?-1:t-q.t
    if((type==='ring'||type==='distant')&&arriving)weight*=ease((4.36-d)/2.51)
    if(room.kind==='cloakroom')return {...out,...cloakLook(room.custom,type,age),type,sign,weight}
    if(room.kind==='cinema')return {...out,...cinemaCue(room.custom,type,age,weight,arriving,leaving,q.hold,mild,d),sign,type}
    if(room.kind==='showroom')return {...out,...showroomCue(room.custom,type,age,weight,arriving,leaving,q.hold,mild,d),sign,type}
    if(room.kind==='survey')return {...out,...surveyCue(room.custom,type,age,weight,arriving,leaving,q.hold,mild,d),sign,type}
    if(room.kind==='banquet'){
      return banquetCue(out,room.custom,q,age,d,weight,mild)
    }
    if(type==='palier')return attendLift(out,q,age,d,weight,mild)
    if(type==='ticket'){
      const c=room.custom
      if(arriving)weight*=ease((3.45-d)/2.46)
      // No hands in frame. A slight move into the slot, then the motor
      // stops. The lens searches above it, half a beat after the chime.
      const bend=pulse(age,.02,3.98,.86)
      // Glance to the key before following the first edge of the paper.
      const key=pulse(age,-.253,1.581,.696)
      atX+=c.issuer.key*.543*key
      Z+=.019*key
      lower=.193*bend
      lean=.109*bend
      zoom=1.09*pulse(age,.64,3.55,.97)+.72*pulse(age,4.14,5.97,.56)
      const board=ease((age-3.43)/.66)
      atX+=(c.board.x-atX)*board
      atY+=(c.board.y-.15-atY)*board
      Z+=(c.board.z-Z)*board
      out.hush=.83*pulse(age,.34,5.81,.58)
      kick=.036*pulse(age,3.48,3.88,.18)
    }else if(type==='call'){
      if(room.custom.service)return {...out,...counterLook(room.custom,q,age,mild),type,sign,weight}
      const copy=room.custom.copy
      const spot=ease((age-1.42)/.73)
      atX+=(copy.x-atX)*spot
      atY+=(copy.y-atY)*spot
      Z+=(copy.z-Z)*spot
      lean=.23*pulse(age,.27,4.32,.81)
      zoom=.21*pulse(age,.05,1.82,.64)+1.8*pulse(age,1.98,4.22,.81)
      out.hush=.82*pulse(age,.19,4.18,.57)
    }else if(type==='counterpart'){
      return {...out,...counterpartLook(room.custom,q,age,mild),type,sign,weight}
    }else if(type==='recheck'){
      // The opposite face offers a second reading of the same number.
      weight=active?pulse(age,.04,q.hold-.09,mild?1.67:1.28):0
      zoom=1.21*pulse(age,1.42,3.55,.66)
      out.hush=.69*weight
    }else if(type==='folio'){
      const read=pulse(age,-.03,3.54,.99)
      const pass=pulse(age,1.19,3.51,.94)
      atX+=.074*read-.137*pass
      Z+=.104*pulse(age,1.43,2.38,.42)
      lower=.173*read
      zoom=1.36*read+.31*pulse(age,2.16,3.51,.62)
      out.hush=.84*read
    }else if(type==='enfilade'){
      const c=room.custom
      const first=pulse(age,.24,2.38,.66),second=pulse(age,1.91,3.98,.72)
      atX+=sign*c.pitch*(first-second)*.88
      Z-=.29*(first+second)+.37*pulse(age,3.41,5.29,.83)
      zoom=.28*pulse(age,.52,1.95,.49)+.44*pulse(age,3.79,6.52,.88)
      out.hush=.73*pulse(age,.23,6.78,1.)
      kick=.028*(first-second)
    }else if(type==='reprise'){
      weight=active?pulse(age,-.17,q.hold-.05,mild?1.49:1.19):0
      // Read the flanking leaves peripherally. The last two latch
      // clicks come from the pair through which we have just walked.
      atX+=sign*.79*(pulse(age,.51,1.98,.58)-pulse(age,1.71,2.93,.53))
      Z-=.244*pulse(age,2.38,4.41,.63)
      zoom=.38*pulse(age,2.63,4.42,.61)
      out.hush=.83*weight
    }else if(type==='family'){
      const oven=q.device==='oven'
      weight*=arriving?ease((3.11-d)/2.34):1
      zoom=(oven?1.67:.49)*pulse(age,.36,3.51,.94)
      if(oven){
        const read=pulse(age,.57,3.43,.93)
        atX-=read*.087
        Z-=.044*read
        if(room.custom.returning){
          // The cord crosses the tray in the second kitchen.
          const plug=pulse(age,1.66,3.26,.59)
          atX+=plug*(room.custom.side*.35-.03)
          Z-=.171*plug
          out.hush=.87*plug
        }
      }
      lower=.09*pulse(age,.02,3.05,.78)
      if(!oven){
        const follow=pulse(age,.047,3.76,.862)
        atX-=.017*follow
        Z-=.537*follow
        zoom=.41*pulse(age,.02,3.68,.67)+1.62*pulse(age,.29,3.43,.93)
        lower+=.226*pulse(age,.021,3.62,.939)
      }
      kick=(oven?.038:-.027)*pulse(age,1.46,1.91,.197)
      out.hush=.74*pulse(age,.15,3.49,.62)
    }else if(type==='drain'){
      if(arriving)weight*=ease((2.61-d)/1.92)
      if(q.device==='mirror'){
        if(arriving)weight*=ease((.88-d)/.67)
        if(leaving)weight*=1-ease(back/.72)
        Z-=.59*ease((age-1.42)/.92)
        zoom=.04*pulse(age,.02,2.38,.71)
        out.hush=.71*weight
      }else{
      zoom=.42*pulse(age,.41,3.8,.72)
      lower=.118*pulse(age,.27,3.4,.74)
      lean=.09*pulse(age,.29,3.11,.88)
      Z-=.22*pulse(age,1.32,3.48,.71)
      out.hush=.86*pulse(age,.11,3.72,.69)
      }
    }else if(type==='choosePath'){
      if(arriving)weight*=ease((2.92-d)/2.51)
      if(q.otherX!=null){
        const [px,py]=at(room,s)
        const angle=Math.atan2(q.otherX-px,atY-py)
        if(reach(room,px,py,angle,1.88,36)>=Math.hypot(q.otherX-px,atY-py)-.15)
          atX+=(q.otherX-atX)*pulse(age,.01,1.73,.78)
      }
      zoom=.32*pulse(age,1.48,2.77,.52)
    }else if(type==='ceiling'){
      weight*=arriving?ease((3-d)/2.5):1
      zoom=.47*pulse(age,.33,3.19,.67)
      out.hush=.88*pulse(age,.11,3.04,.64)
    }else if(type==='answer'){
      // The sound is behind the shoulder. Keep turning on the same side
      // of the doorway, even if a small sway takes yaw through pi.
      const turn=mild?1.52:1.16
      weight=active?pulse(age,.04,q.hold-.19,turn):0
      Z=1.64
      out.hush=.83*weight
      zoom=.19*pulse(age,1.53,2.68,.46)
    }else if(type==='spin'||type==='recognise'){
      const far=type==='recognise'
      const flinch=pulse(age,4.39,5.18,.34)
      // Inspect the amber pilot after the brake clicks. The load
      // shifts again under its own weight just as the lens backs off.
      const pilot=far?0:pulse(age,2.43,4.5,.74)
      atX+=.5656*pilot; Z+=.6804*pilot
      zoom=far?1.95*pulse(age,.13,4.99,.85):.64*pulse(age,.16,4.84,.77)+.31*pilot
      lower=far?.13*pulse(age,.04,4.37,.66):.31*pulse(age,.06,3.98,.83)
      lean=(far?.08:.19)*pulse(age,.18,4.2,.92)-.17*flinch
      out.hush=.87*pulse(age,.59,4.72,.63)
      kick=-(far?.036:.069)*pulse(age,4.39,4.72,.125)
    }else if(type==='footsteps'){
      if(!opening){
        if(arriving||active){
          out.returnBranch=true
          out.lookX=q.x+(q.x-atX);out.lookY=q.y+(q.y-atY)
          out.prepare=active?1:ease((2.26-d)/1.07)
        }
      }
      if(arriving&&opening)return out
      // An answering footstep from behind. Stop, recoil from the receiver,
      // check the route just taken, then get moving before looking ahead.
      weight=leaving||arriving?0:opening?pulse(a,.1,q.hold-.21,.3):ease((a-.08)/.52)
      if(active&&opening)out.reverse=-1.52*pulse(a,.01,.98,.3)
      if(active)out.hush=.8*pulse(a,.49,2.1,.42)
      kick=.11*pulse(age,.18,.47,.12)
    }else if(type==='barred'||type==='bolt'){
      // See the hardware first. Free the left hand by bracing the
      // camcorder at the right shoulder, pointed up at the wired pane
      // or the room number. The second tug is shorter and harder.
      const bar=type==='barred',side=bar?1:Math.sign(atX-(room.custom.inlet??room.entry))
      const reachAt=mild?1.39:1.16,contact=age-reachAt
      const brace=pulse(age,.13,reachAt+1.93,.59)
      const shove=pulse(contact,-.09,.39,.135)+.81*pulse(contact,.46,.91,.128)
      if(active&&contact>=0){
        if(!q.tried){
          q.tried=true
          send('route',{kind:type,sign:side,x:atX,y:atY,id:room.id})
        }
        out.touch=contact
      }
      out.brace=brace
      out.contactX=atX;out.contactY=atY
      // Keep pressure on the door between attempts. The small sideways
      // shoulder shift separates the lens from the reach of the free hand.
      out.shoulder=.119*brace
      lean=(bar?.107:.149)*brace+(bar?.078:.096)*shove
      lower=-.089*brace+.024*shove
      out.bank=-.096*brace+.062*shove
      out.lift=bar?.319:.359
      out.stumble=.027*shove
      out.hush=.56*brace
      if(bar){
        Z=1.103+1.25*ease((d-.77)/2.45)
        atX+=.391*brace
      }else atY+=.321*side*brace
      if(bar&&arriving)out.rush=.35*ease((d-2)/2)
    }else if(type==='inside'){
      if(arriving)weight*=ease((2.1-d)/1.78)
      if(active&&!q.lens){q.lens=true;send('motor',{duration:.43})}
      // Start on the familiar numerals, dip to the undercut as a
      // floorboard complains, and check the peephole after the switch.
      const dip=ease((age-.79)/.78)*(1-ease((age-2.85)/.89))
      Z-=1.725*dip+.274*ease((age-3.28)/.67)
      atX-=.138*sign*dip
      lower=.142*dip
      lean=-.117*pulse(age,2.54,4.21,.56)
      zoom=.82*pulse(age,.01,1.16,.41)+.28*pulse(age,1.46,2.92,.47)
      kick=.072*pulse(age,2.56,2.92,.127)
      out.hush=.88*weight
      if(leaving)weight*=1-ease(back/.5)
    }else if(type==='extension'){
      // Extension 402 was disconnected at the other end of the aisle.
      // Notice the change just after the relay closes, then pull away.
      if(arriving)weight*=ease((2.72-d)/1.78)
      if(leaving)weight*=1-ease(back/.86)
      const read=pulse(age,.02,3.54,.764)
      lower=.221*read
      lean=.091*read
      zoom=(mild?1.31:1.75)*pulse(age,.18,3.47,.736)
      atY-=room.custom.extension.side*.055*read
      Z+=.052*read
      kick=-.015*pulse(age,1.52,1.85,.151)
      out.hush=.81*weight
    }else if(type==='callback'){
      weight=active?pulse(a,.12,q.hold-.11,.47):0
      kick=-.086*pulse(age,.1,.48,.16)
      out.hush=weight*.76
    }else if(type==='phone'){
      const trace=pulse(age,.91,3.8,.78)
      atX+=.424*trace;atY-=.31*trace
      Z-=.88*trace
      lean=.26*pulse(age,0,3.91,.73)
      lower=.25*pulse(age,0,3.91,.61)+.31*trace
      zoom=.87*pulse(age,1.56,3.3,.51)
      out.sidetrack=.18*trace
      kick=-.041*pulse(age,.12,.48,.18)
    }else if(type==='poolLine'){
      // In the wiped enclosure of the earpiece, find the splash again.
      // Let the arch clear before committing to the far side of the court.
      if(arriving&&d>1.17){
        const p=room.custom.duplicate,w=pulse(d,1.17,3.91,.891)
        return {...out,type:'float',atX:p.x,atY:p.y,Z:p.z,weight:w,
          zoom:.594*w,lean:0,kick:0,lower:.19*w,sign:-sign}
      }
      if(arriving)weight*=ease((1.17-d)/1.124)
      kick=.026*pulse(age,.21,.56,.14)
      lean=.14*pulse(age,.21,4.01,.71)
      lower=.09*pulse(age,.46,3.8,.66)
      zoom=.21*pulse(age,.12,3.97,.41)+1.08*pulse(age,.98,3.46,.74)
      out.hush=.83*pulse(age,.11,3.97,.47)
    }else if(type==='water'){
      // Follow the first ring out, then find the second disturbance.
      const track=ease((age-1.54)/.66)
      atX+=room.custom.sign*.69*track
      atY-=.55*track
      lower=.42*pulse(age,.18,3.8,.78)
      zoom=.46*pulse(age,.45,3.43,.67)
      const board=room.custom.board
      if(board){
        const read=ease((age-1.92)/.75)
        atX+=(board.x-.15*room.custom.sign-atX)*read
        atY+=(board.y+.08-atY)*read
        zoom+=.962*pulse(age,1.92,3.76,.704)
      }
      kick=.068*pulse(age,.21,.56,.14)
      out.hush=.66*pulse(age,.18,3.4,.74)
    }else if(type==='dispatch'||type==='delivery'){
      const high=type==='dispatch'
      if(arriving)weight*=ease(((high?2.45:3.85)-d)/1.82)
      if(leaving)weight*=1-ease(back/q.back)
      zoom=(high?1.46:.54)*pulse(age,.41,3.93,.89)
      kick=(high?-.058:-.137)*pulse(age,3.29,3.67,.17)
      Z-=(high?.43:.286)*pulse(age,1.4,3.45,.82)
      out.hush=.71*pulse(age,.27,3.42,.84)
    }else if(type==='watchdesk'){
      // Identify the viewing window from the other side of the glass.
      weight=active?ease(age/.88)*(1-ease((age-2.04)/.91)):0
      zoom=1.42*pulse(age,.82,2.6,.64)
      out.hush=.81*weight
    }else if(type==='gym'){
      const {ball,bleachers,score,sign:dir}=room.custom
      const u=clamp((age-.52)/3.2,0,1)
      atX=ball.x-4.8*dir*u*(2-u)
      if(active&&age>=3.98&&!q.heard){
        q.heard=true
        send('route',{kind:'bleachers',x:bleachers.x,y:bleachers.y,id:room.id,sign})
      }
      const hear=ease((age-3.98)/.5)
      atX+=(bleachers.x-atX)*hear
      atY+=(bleachers.y-atY)*hear
      Z+=(bleachers.z-Z)*hear
      const clock=ease((age-4.46)/.6)
      if(score)atX+=(score.x-atX)*clock
      Z+=((score?.z??5.15)-Z)*clock
      atY+=((score?.y??41.59)-atY)*clock
      zoom=.69*pulse(age,.12,3.96,.68)
      out.hush=.82*pulse(age,.14,4.24,.48)
      kick=.072*pulse(age,4.02,4.37,.13)
      lower=.114*pulse(age,.37,4.16,.85)
    }else if(type==='awayCup'){
      if(arriving)weight*=ease((3.149-d)/2.481)
      const watch=pulse(age,.157,3.187,.763)
      zoom=1.754*watch
      lower=.211*watch
      Z+=.052*(1.-watch)
      out.hush=.753*pulse(age,.143,3.013,.692)
    }else if(type==='echoBell'){
      weight=active?ease((age-.05)/.64)*(1-ease((age-2.12)/.65)):0
      zoom=.63*pulse(age,.78,2.38,.61)
      out.hush=.83*weight
      if(leaving)out.rush=ease(back/.34)
    }else if(type==='schoolBell'){
      if(arriving)weight*=ease((2.72-d)/2.36)
      kick=.11*pulse(age,.21,.63,.17)
      out.hush=.66*pulse(age,.24,2.1,.38)
    }else if(type==='atrium'){
      const lift=ease((age-.04)/2.77)
      Z=-4.15+5.4*lift
      zoom=(.57+.56*lift)*pulse(age,.04,4.19,.67)
      kick=-.031*pulse(age,2.84,3.2,.15)
      out.hush=.78*pulse(age,.11,4.2,.8)
    }else if(type==='vista'){
      Z=1.5-22*pulse(age,-.08,1.78,.85)+26*pulse(age,1.37,3.52,.88)
      out.hush=.71*weight
    }else if(type==='ramp'){
      if(arriving)weight*=ease((2.5-d)/2.03)
      const pan=ease((age-.18)/2.16)
      atX+=sign*(-3.71+4.62*pan)*ease((age+.36)/.93)
      Z+=.168*pulse(age,2.81,4.36,.63)-.102*pulse(age,4.12,5.8,.47)
      zoom=(.69+.94*ease((age-2.58)/1.07))*pulse(age,.36,6.12,.91)
      kick=-.031*pulse(age,3.28,3.66,.14)+.024*pulse(age,4.36,4.76,.17)
      out.hush=.831*pulse(age,.39,5.98,.82)
    }else if(type==='surveillance'){
      zoom=1.26*pulse(age,.16,3.32,.82)
      out.hush=.67*pulse(age,.4,3.3,.71)
      kick=-.048*pulse(age,2.74,3.04,.12)
    }else if(type==='camera'){
      if(arriving)weight*=ease((1.84-d)/1.46)
      zoom=.72*pulse(age,.23,2.3,.7)
    }else if(type==='ascent'){
      const lift=q.scene==='lift'
      zoom=(lift?.42:1.04)*pulse(age,.13,3.86,.8)
      kick=(lift?-.103:.058)*pulse(age,2.94,3.31,.153)
      lower=(lift?.13:.075)*pulse(age,.83,3.11,.82)
      out.hush=.66*pulse(age,.24,3.62,.76)
      if(lift){
        // A lit up button on the approach. Dip through the opening to
        // read the matching cab number, then recoil on the second latch.
        const cab=pulse(age,.79,3.03,.59)
        atY+=1.48*cab
        Z+=.289*cab
        if(room.custom.wrongWay){
          if(active&&age>3.44&&!q.departure){
            q.departure=true
            send('route',{kind:'counterweight',x:q.atX,y:q.atY,z:q.z+.95,id:room.id,sign})
            send('motor',{duration:.93})
          }
          // The motor starts. Wait for the operator to catch up with it.
          const check=pulse(age,3.63,6.69,.86)
          atY-=.239*check
          Z+=1.12*check
          zoom+=1.33*pulse(age,4.02,6.56,.84)
          out.hush+=.83*pulse(age,3.53,6.65,.53)
        }
      }
    }else if(type==='projector'){
      const watch=pulse(age,.02,1.29,.463)
      zoom=.832*watch
      Z+=.106+.119*watch
      lower=.091*watch
      out.hush=.642*watch
      if(leaving){
        atY+=11.41*ease((back-.443)/2.19)
        Z+=.087*ease((back-.164)/.862)
      }
    }else if(type==='screen'){
      kick=-.12*pulse(age,.54,.96,.16)
      out.dropOut=.24*pulse(age,.48,.95,.18)
    }else if(type==='junction'){
      weight*=ease((2.3-d)/1.77)
      lower=.17*weight
    }else if(type==='machine')out.hush=.44*weight
    if(type==='board'){
      zoom=.415*pulse(age,.02,4.4,.69)
      out.hush=.48*weight
    }else if(type==='release'){
      if(arriving)weight*=ease((3.36-d)/2.13)
      Z-=.33*pulse(age,.52,3.17,.92)
      kick=-.061*pulse(age,.44,.95,.16)
    }else if(type==='apron'){
      if(arriving)weight*=ease((1.45-d)/1.45)
      if(leaving)weight=0
      weight*=1-ease((age-1.11)/.78)
    }else if(type==='duplicate'){
      // Read the board again, then pick out the claim tag on the case.
      const recognition=ease((age-.52)/1.32)*(1-ease((age-2.94)/.76))
      atX+=(q.caseX-atX)*recognition
      atY+=(q.caseY-atY)*recognition
      Z+=(.54-Z)*recognition
      zoom=.75*pulse(age,1.41,3.08,.55)
      out.hush=.8*weight
    }
    if(['arch','ring','recognize','distant'].includes(type))zoom=(type==='recognize'?1.82:type==='ring'?.68:1.04)*pulse(age,.04,q.hold,.6)
    return {...out,weight,atX,atY,Z,lean,kick,zoom,lower,sign,type,
      retreat:leaving&&(type==='barred'||type==='phone')&&weight>.38}
  }
  function direct(s,t,flee=false){
    const out=frame(s,t,flee)
    if(!attention||!out.type)return out
    if(subject?.type===out.type){
      if(subject.unnoticed){
        // The door has to open. Keep facing the route while it does.
        out.zoom=0
        out.weight*=.2
        out.lean*=.22
        out.lower*=.22
        out.kick=0
      }
      return out
    }
    // Passing looks that have no entry in the stop list (a clock seen
    // through glass, another speaker, a handwritten number on a case).
    if(attention.glance(t,room.id+'/'+out.type,out.type==='messages'?.9:.26))return out
    out.type=undefined
    out.pace=1
    out.hush=0
    return out
  }
  direct.marks=[...new Set([...marks,...queue.map(q=>q.s)])].sort((a,b)=>a-b)
  direct.firstStop=direct.marks[0]
  return direct
}
