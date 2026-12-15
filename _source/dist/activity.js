import {at,clamp,random} from './plan.js'
import {reach} from './gaze.js'
import {ground} from './levels.js'
import {passageCue} from './flight.js'

// Give the equipment a head start, measured along the actual walk in
// metres. Once tripped it runs on tape time, even if the camera turns
// away. The second number is how long the operator takes to notice.
// A pass keeps the feet moving. A catch can lose the last few strides
// to a pause, but only for the time left on the original clock.
const pass=(lead,delay,zoom=0)=>({lead,delay,zoom,passing:true})
const catchUp=(lead,delay,zoom)=>({lead,delay,zoom,passing:false})
const directions={
  irrigation:pass(4.86,1.27),moonFlower:catchUp(5.12,2.38,1.27),ventilator:pass(4.4,1.68),
  houseBall:pass(3.63,.93),pinsetter:catchUp(3.92,1.23,1.36),lastFrame:pass(3.38,1.29),
  gym:pass(6.78,1.63),scoreFault:catchUp(5.28,1.57,1.19),emptyNet:catchUp(3.36,1.54,1.31),
  atrium:catchUp(3.79,1.08,.72),ramp:catchUp(4.61,1.55,1.03),inside:pass(4.31,1.47),
  dispatch:catchUp(4.16,1.37,.91),delivery:pass(4.77,1.53),board:catchUp(3.64,1.03,.72),
  spin:catchUp(4.69,1.81,.44),drain:pass(3.92,1.61),extension:catchUp(3.51,1.48,.61),
  water:catchUp(3.71,1.19,.47),poolTap:pass(4.36,1.41),poolLock:pass(4.08,1.22),
  swingCard:pass(3.82,1.71),partCurtain:catchUp(5.32,1.73,.39),untuck:pass(4.11,1.53),
  bookDrop:catchUp(4.46,2.26,.68),readingLight:pass(4.73,1.41),dateDue:catchUp(3.87,1.61,1.09),
  tipUp:catchUp(4.95,1.68,.38),leader:catchUp(4.19,1.16,.2),
  lastBus:pass(6.21,2.32),halfDay:pass(5.66,1.78),townClock:catchUp(4.88,2.32,.82),
  serviceLift:catchUp(5.29,1.81,.54),coveredCourse:catchUp(5.04,1.74,.5),
  claim:catchUp(6.14,2.48,.84),ticket:catchUp(4.35,1.58,.78),folio:catchUp(3.37,1.26,.68),
  prediction:pass(3.64,1.57),precinct:pass(4.41,1.42),develop:catchUp(4.04,2.02,.92),
  flatSash:pass(3.85,1.4),flatPile:pass(4.18,1.48),flatTV:pass(4.27,1.23),
  classClock:pass(4.6,1.54),classChalk:catchUp(3.58,1.42,.49),classWater:pass(3.81,1.19),
  classAbacus:catchUp(4.11,1.38,.68),classKey:pass(3.76,1.29),
  wetSteps:pass(3.42,1.48),palmGlass:catchUp(2.94,1.43,.93)
}

// Keep the choice off the layout, sound and camera random streams.
// Interlocked doors, linked replies and the second sighting of the
// locker tag always retain their own sequence.
export function timeActivities(room,queue){
  const draw=random(room.seed^Math.imul(room.id+71,0x68bc21eb))
  for(const [i,q] of queue.entries()){
    const chance=draw(),variation=draw()
    if(q.reply||q.signal||q.device==='mirror'||q.submerged||passageCue(q))continue
    const sound=q.aside&&!q.machine&&!directions[q.type]
    const timing=sound?pass(3.6,1.07):directions[q.type]
    if(!timing||chance>(sound?.78:.62))continue
    // At most one operator decision at a time. Leave the next cue room
    // for a normal approach, especially at a door or the head of stairs.
    const clear=(queue[i+1]?.s??room.length)-2.15
    const available=q.s-(queue[i-1]?.s??0)
    if(available<1.82||clear<q.s+.24)continue
    const lead=Math.min(available-.39,timing.lead*(.91+.18*variation))
    q.activity={...timing,lead,clear,delay:timing.delay+.36*(variation-.5),
      overlook:sound&&!q.fault&&variation<.4}
  }
}

const ease=t=>(t=clamp(t,0,1),t*t*(3-2*t))
export function noticeActivity(room,q,s,age,out,mild,send){
  const {type,sign,activity}=q
  const {passing,clear,overlook,delay,zoom}=activity
  const remaining=Math.max(0,q.s-s)
  out.hold=!passing&&remaining<.028
  out.limit=passing?Infinity:remaining
  out.brake=passing?Infinity:out.hold?0:Math.max(.19,Math.sqrt(remaining*3.75))
  if(q.fault&&age===0)out.fault=q.fault
  if(q.aside)out.aside={age,x:q.atX,y:q.atY,z:q.z,sign,theta:q.theta}

  let {atX,atY,z:Z}=q
  const c=room.custom
  if(type==='gym'){
    const u=clamp((age-.52)/3.2,0,1)
    atX=c.ball.x+4.8*sign*u*(2-u)
    if(age>=3.98&&!q.heard){
      q.heard=true
      send('route',{kind:'bleachers',x:c.bleachers.x,y:c.bleachers.y,id:room.id,sign})
    }
    // Hear the catch in the bank and miss the change on the clock.
    const lift=ease((age-4.34)/.86)
    atX+=(c.bleachers.x-atX)*lift;atY+=(c.bleachers.y-atY)*lift
    Z+=(1.08-Z)*lift
  }else if(type==='houseBall'){
    const u=clamp((age-.73)/1.26,0,1)
    const d=.794*u*(1.22-.22*u),ball=c.rolling
    atX=ball?ball.x-ball.dx*d:sign*(-3.612-d)
    if(ball)atY=ball.y-ball.dy*d
    Z=.502
  }else if(type==='atrium'){
    Z+=5.4*ease((age-.04)/2.77)
  }else if(type==='ramp'){
    atX+=sign*(-3.71+4.62*ease((age-.18)/2.16))
  }else if(type==='irrigation'){
    atY=8.52+6*ease((age-.66)/2.71)
  }else if(type==='inside'){
    Z=.14
  }else if(type==='ticket'){
    const lift=ease((age-3.72)/.9)
    atX+=(c.board.x-atX)*lift;atY+=(c.board.y-atY)*lift;Z+=(c.board.z-Z)*lift
  }else if(type==='wetSteps'){
    const d=2.296*ease((age-.34)/3.18)
    atX+=d*Math.sin(q.theta);atY+=d*Math.cos(q.theta)
  }else if(type==='palmGlass'){
    atY+=sign*(.134-.296*ease((age-2.95)/.97))
  }else if(q.fault){
    atX=q.fault.x;atY=q.fault.y;Z=q.fault.z??q.floor+2.68
  }

  // Avoid staring at a wall during a blind approach. The wait counts
  // even when nothing can be seen. The operator may miss it altogether.
  const [x,y]=at(room,s)
  const d=Math.hypot(atX-x,atY-y)
  if(!overlook&&age>=delay&&activity.noticed==null&&
     reach(room,x,y,Math.atan2(atX-x,atY-y),ground(room,x,y,s)+1.46,d)+.41>d)activity.noticed=age
  const response=age-(activity.noticed??Infinity)
  const follow=ease(response/(mild?1.27:.79))*ease((q.hold-age)/(mild?1.21:.81))
  const glance=passing?follow*ease((clear-s)/1.44)*ease((d-.73)/1.06):follow
  const weight=glance*(passing?.76:1)
  const pull=zoom*weight*ease((response-.35)/.78)*ease((q.hold-age-.29)/.87)
  if(pull>.12&&!activity.motor){
    activity.motor=true
    send('motor',{duration:.61})
  }
  return {...out,type,atX,atY,Z,sign,weight,lean:0,kick:0,lower:0,
    pace:1-(passing?.29:.16)*weight,hush:.49*weight,zoom:pull*(mild?.56:1)}
}
