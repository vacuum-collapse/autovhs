import {tipAngle,housePoint,cinemaCeiling} from './cinema.js'
import {portableDrive} from './projector-audio.js'

const pi=Math.PI,tau=2*pi
const unit=t=>Math.max(0,Math.min(1,t))
function ease(t,a,b){
  const u=unit((t-a)/(b-a))
  return u*u*(3-2*u)
}
export function theatreFloor(c,f){
  if(f?.y<5.201)return 'tile'
  return f?.y>=c.front?'linoleum':'carpet'
}
export function theatreMix(f,r){
  const c=r.custom,y=f.y
  const foyer=1-ease(y,4.87,5.74),stair=ease(y,c.front-1,c.front+.94)
  const open=ease(y,c.rear-1.11,c.rear+.84)*(1-stair)
  const gallery=c.circle?open*(1-ease(y,c.rear+2.25,c.rear+3.68)):0
  // The number of upholstered seats and the area of wool and drapes
  // stay independent of the height of the roof and the balcony.
  let seats=0
  for(const row of c.rows)seats+=2*row.count
  const d=c.front-c.rear,w=2*c.width,h=c.H+.5*c.drop
  const volume=w*d*h
  const absorption=.58*w*d+.59*w*h+.32*(w+2*d)*h+.62*seats
  const decay=unit((.161*volume/absorption-.53)/.81)
  return {space:.228+.137*foyer+.119*stair+open*(.031+.138*decay)-.074*gallery,
    tail:.033+.028*foyer+.041*stair+open*(.015+.043*decay)-.013*gallery,
    bright:.492+.341*foyer+.24*stair-.183*open,
    roof:cinemaCeiling(r,f.x,y)}
}
function draw(t,copy){
  const start=copy?124.64:72.62
  return ease(t,start,start+2.52)
}
export function theatrePanels(f,c,add){
  if(f.y>c.rear&&f.y<c.front){
    const spread=draw(f.encounter??-1,false)
    const half=c.screen.w*.5,edge=half*spread
    if(edge>.001)add(c.x-edge,c.screenY,2*edge,0,.49)
    for(const dir of [-1,1])add(c.x+dir*edge,c.screenY-.18,dir*(half*1.26-edge),0,.19)
  }
  if(f.y>32&&f.y<37.6)add(c.port,32.96,0,3.8,.87)
}
export function theatrePath(s,f,c){
  if(s.kind==='filmGate'){
    const gain=s.copy?
      ease(f.y,c.front+1.12,c.rearY-.76)*(1-ease(f.y,c.rearY+2.51,c.down.y+1.12)):
      1-ease(f.y,c.front-2.91,c.front+.73)
    return {gain,glass:s.copy?0:.46}
  }
  if(s.copy)return {gain:1,glass:.62}
  return {gain:1,glass:s.kind==='strikeArc'?.46:0}
}

// Use exactly the same chair, catches and abrasion on the second side
// of the projection window. The port and the distance do the muffling.
export function theatreCues(r){
  const c=r.custom,key=c.seed??r.seed,items=[]
  const item=(kind,at,span,level,variant,extra={})=>{
    const cue={kind,at,span,level,variant,id:r.id,mechanical:true,theatre:true,...extra}
    if(cue.copy&&!cue.film)cue.original=items.find(a=>!a.copy&&a.kind===kind&&a.variant===variant)
    items.push(cue)
  }
  for(const copy of [false,true]){
    const seats=copy?c.repeats:c.returns
    for(const [index,p] of seats.entries()){
      const variant=key^Math.imul(p.number,567311)
      const wear=r.profile.wear
      const level=.615+.177*wear+.041*index+.208*((variant>>>7)%31)/30
      item('seatReturn',(copy?120:36)+p.start,p.rise+.611,level,variant,
        {copy,index,wear,rise:p.rise,x:p.x,y:p.y,z:p.z})
    }
    const start=copy?124.64:72.62
    for(const side of [-1,1]){
      const [x,y,z]=housePoint(c,0,c.screenY-.18,c.screen.z+.5*c.screen.h,copy)
      item('drawTabs',start,2.52,.68,key^Math.imul(side,692135),{copy,side,x,y,z,width:c.screen.w})
    }
  }
  item('strikeArc',73.91,.76,.98,key,c.projection)
  item('filmGate',74.67,2,.81,key,{...c.projection,copy:false,film:true})
  item('filmGate',89,2,.69,key^0x574b21,{...c.gate,copy:true,film:true})
  return items.sort((a,b)=>a.at-b.at)
}
export function theatreMotion(q,c,age){
  if(q.kind==='seatReturn'){
    const p=(q.copy?c.repeats:c.returns)[q.index]
    const angle=tipAngle(age-q.at,p.rise),a=Math.sin(angle),b=Math.cos(angle)
    const reach=.18*b-.027*a
    return {x:p.x+p.nx*reach,y:p.y+p.ny*reach,z:p.z+.18*a+.027*b}
  }
  if(q.kind==='drawTabs'){
    const u=q.side*c.screen.w*.53*draw(age,q.copy)
    const [x,y,z]=housePoint(c,u,c.screenY-.18,c.screen.z+.5*c.screen.h,q.copy)
    return {x,y,z}
  }
}

// Only schedule a short strip at a time. Both heads turn at 24 frames
// per second. The one in the nearer booth is already running on entry,
// so keep its phase on tape time across the director's change of marks.
export function filmStrip(q,f,c){
  const t=f.t,phase=q.copy?t:f.encounter-q.at
  const audible=q.copy?f.y>c.front+1.02&&f.y<c.down.y+1.15:
    phase>=-.071&&f.y<c.front+.74
  if(!audible){q.next=undefined;return}
  if(q.next==null||q.next<t-.104){
    const delay=Math.max(.006,-phase)
    const offset=Math.max(0,phase+delay)%q.span
    q.next=t+delay+q.span-offset
    if(offset>q.span-.06)return
    return {offset,delay}
  }
  if(q.next>t+.071)return
  const delay=Math.max(.006,q.next-t),offset=Math.max(0,t+delay-q.next)
  q.next+=q.span
  return {offset,delay}
}

// Plywood flex and a changing patch of cloth lead the much shorter
// contact of the pan with the stop. Each bounce is timed to the zero
// of the damped angular motion. The two sides of the pan hit separately.
function seat(q,rate,impulse,wave,rand){
  const modes=[[84,4,.54],[138,5,.46],[256,6,.39],[419,7,.34],
    [741,11,.27],[1139,10,.21],[1907,9,.14],[3170,5,.08]]
  const target=.0146
  const spread=.0046+rand()*.0102,events=[]
  const stop=.3+.68*rand(),spring=.2+.8*rand()
  for(let j=0;j<=3;j++){
    const t=q.rise+j*pi/22.18,amplitude=(j?.693:1)*Math.exp(-8.14*(t-q.rise))
    events.push({t,a:amplitude,side:0},{t:t+spread,a:.47*amplitude,side:1})
  }
  const pitch=286+271*rand(),catchAt=.21+.59*rand(),grain=rand()**1.61
  const squeal=(grain>.23?.46+q.wear:.04)*grain
  const relax=Math.exp(-(39+15*stop)/rate),dent=Math.exp(-254/rate)
  let pin=0,stick=0,pressure=0,low=0,last=0,k=0
  const loose=.43+1.24*rand()**2+.83*q.wear
  let felt=0,bolt=0,flex=0,air=0
  const emit=(first,end)=>{
    for(let i=first;i<end;i++){
      const t=i/rate,n=rand()-.5
      const u=unit(t/q.rise)
      const speed=t<q.rise?Math.sin(.5*pi*u):0
      const load=speed*(.39+.61*unit((1-u)/.28))
      const rub=1/(1+105*(u-catchAt)**2)
      low+=.156*(n-low);felt+=.109*(low-felt);air+=.018*(low-air)
      if(k<events.length&&t>=events[k].t){
        const {a,side}=events[k++]
        pressure+=a
        bolt+=(side?1:.27)*a*spring
        flex+=a
      }
      stick+=load*(.0011+.0041*rub)*(.26+rand())
      if(stick>1){bolt+=load*.209;stick=0}
      pin+=tau/rate*pitch*(.869+.23*speed-.088*rub+low*.17)
      const hinge=load*squeal*rub*rub*(.367*Math.sin(pin)+.294*Math.sin(1.989*pin))
      const weave=load*(.67+.33*rub+.218*Math.sin(27*u)+.188*Math.sin(53*u))
      const fabric=weave*(.132*low+.024*n+.005*(n-last))
      impulse[i]=fabric+pressure*(.23*felt+.32*low)+flex*.011+loose*bolt*(.043+.211*n)
      wave[i]=hinge+weave*(.317*low+.33*air)+pressure*(.49*low+.29*air+.107*n)
      pressure*=relax;bolt*=dent;flex*=dent;last=n
    }
  }
  return {emit,target,modes}
}

function curtain(q,rate,impulse,wave,rand){
  const modes=[[142,6,.22],[276,9,.32],[477,7,.47],[815,11,.31],[1141,13,.4],[2251,16,.22]]
  const target=.0137
  const length=q.width*.53,count=Math.round(length/.173)
  // Folds stack in irregular pairs. The two track joints carry a
  // brighter click than a trolley brushing into the one ahead.
  const runners=Array.from({length:count},(_,i)=>({
    x:(i+.521+.387*(i%2?1:-1)*rand())*length/count,
    hard:rand()**1.93*.88+.156
  }))
  for(const x of [length*.323,length*.821])runners.push({x,hard:1.26})
  runners.sort((a,b)=>a.x-b.x)
  const chord=.31+.23*rand(),relax=Math.exp(-154/rate)
  let previous=0,next=0,low=0,friction=0,pressure=0,phase=0
  const emit=(first,end)=>{
    for(let i=first;i<end;i++){
      const t=i/rate,u=t/q.span,n=rand()-.5
      const speed=4*u*(1-u),p=length*u*u*(3-2*u)
      const drag=speed*(.846+.139*Math.sin(tau*p/chord)+.088*Math.sin(5.928*p+u*u))
      low+=.08*(n-low);friction+=.016*(low-friction)
      let tap=0
      if(next<runners.length&&p>=runners[next].x){
        pressure=.144*runners[next++].hard*(.417+.583*speed)
        tap=.469*pressure
      }
      const pull=.174+.74*u*u
      phase+=tau/rate*(122+31*speed+friction*21)
      impulse[i]=tap+pressure*(.039+.33*n)+drag*(.012*n+.058*low)
      wave[i]=drag*(.316*low+.403*friction+.009*Math.sin(phase)+.087*n)+
        (n-previous)*pressure*pull
      pressure*=relax;previous=n
    }
  }
  return {emit,target,modes}
}

function head(q,rate,impulse,wave,rand){
  const startup=q.kind==='strikeArc'
  const modes=[[93,6,.31],[133,7,.52],[277,6,.51],[546,9,.43],[919,8,.35],[1660,11,.31],[2997,8,.21]]
  const target=startup?.019:.0159
  const release=Math.exp(-531/rate)
  let phase=0,pressure=0,last=-1,previous=0,winding=0,low=0
  const fault=rand()*tau
  const emit=(first,end)=>{
    for(let i=first;i<end;i++){
      const t=i/rate,n=rand()-.5
      low+=.123*(n-low)
      const speed=startup?ease(t,.126,.712):1
      const power=startup?ease(t,0,.032):1
      phase=startup?phase+24*speed/rate:t*24
      const tooth=Math.floor(phase*4+1e-8)
      let hit=0
      if(tooth!==last&&speed>.01){
        // Four perforations per frame. The first carries the
        // intermittent pull-down. The shutter passes twice.
        const hard=tooth%4===0
        pressure=speed*(hard?.44:.093)*(.81+.37*rand())
        hit=.56*pressure
        last=tooth
      }
      if(startup&&(i===Math.round(rate*.031)||i===Math.round(rate*.537))){
        pressure=1.42;hit=.81
      }
      const carrier=1+.143*Math.cos(tau*phase/8+fault)+.088*Math.sin(tau*phase/24)
      winding+=tau/rate*(96+27*speed)
      impulse[i]=carrier*(hit+pressure*(.136+.51*n))+speed*(.012*n+.03*low)
      wave[i]=power*(.043*Math.sin(winding)+.036*low)+speed*(.016*Math.sin(tau*2*phase)
        +.020*Math.sin(tau*8*phase)+.013*(n-previous))
      previous=n;pressure*=release
    }
  }
  return {emit,target,modes}
}
export function theatreDrive(q,n,rate,impulse,wave,rand){
  if(q.portable)return portableDrive(q,rate,impulse,wave,rand)
  const fn=q.kind==='seatReturn'?seat:q.kind==='drawTabs'?curtain:head
  return fn(q,rate,impulse,wave,rand)
}
