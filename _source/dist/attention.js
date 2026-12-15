import {random} from './plan.js'

// One operator, even across a door, a seek or a new soundscape. Meter
// deliberate inspections on the tape clock. Equipment has its own clock
// and is free to start while the operator is busy, or to go unnoticed.
export function inspectionClock(seed){
  const draw=random(seed^0x73c1f87b)
  let next=0
  const firstWindow=draw()<.68?0:5+8*draw()
  let at=-Infinity,subject,passKey,passTime=-Infinity,attending=false
  let pulling=false,used=false,motor=false
  function ready(t){return t>=next}
  function take(t,name,chance=1){
    if(t<next||t<firstWindow&&chance<1||draw()>=chance)return false
    at=t
    subject=name
    // Allow several seconds between committing to an approach and
    // the actual stop. No burst when crossing two short rooms.
    next=t+35.5+13.8*draw()
    pulling=used=motor=false
    return true
  }
  // An unplanned glance can span several strides. Decide only once,
  // before beginning it, even if the next opportunity falls mid-stride.
  function glance(t,key,chance=.32){
    if(passKey!==key||t-passTime>.17){
      attending=take(t,key,chance)
      passKey=key
    }
    passTime=t
    return attending
  }
  // A scripted double take may inspect two things with one hand motion.
  // Limit it to one sustained lens pull, including on full zoom.
  function pull(t,request){
    if(t-at>17)return 0
    if(pulling&&request<.06)pulling=false
    if(!pulling&&used)return 0
    if(request>.157)pulling=used=true
    return request
  }
  function wind(t){
    if(motor||t-at>17)return false
    motor=true
    return true
  }
  return {ready,take,glance,pull,wind,mark:t=>t===at?subject:undefined,
    rest:(t,span)=>{next=Math.max(next,t+span)}}
}

const passing=new Set(['listen','glimpse','tag','clocks','case','cove','throughGlass','watchdesk',
  'choosePath','poolTap','choose','answer','inside','arch','ring','distant','schoolBell','steam'])
const main=new Set(['flatTV','emptyNet','scoreFault','gym','miniature','ticket','dateDue','water','foldingRoom',
  'bathNumber','bookDrop','flatAlbum','swingCard','prediction','messages','claim','develop','camera','surveillance',
  'pinsetter','houseBall','moonFlower','changeover','coveredCourse','classStage','spin','dispatch','firstDraw'])
export function importance(q){
  if(q.activity?.overlook)return 0
  if(passing.has(q.type))return .26
  if(q.aside&&!q.machine&&!q.signal&&!q.reply)return .39
  return main.has(q.type)?.94:.71
}

// A busy camera can walk straight past the event. Keep the same sound,
// relay, moving vertices and dependent later cues. A physical obstruction
// still controls how quickly the operator can cross its threshold.
export function consider(q,t,attention,structural,next){
  if(q.considered)return
  q.considered=true
  if(attention.take(t,q.type,importance(q)))return
  q.unnoticed=true
  if(structural)return
  q.activity={lead:q.activity?.lead??3.29,passing:true,overlook:true,delay:0,zoom:0,
    clear:Math.min(q.s+2.56,(next?.s??Infinity)-1.48)}
}
