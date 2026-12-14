// The portable classroom machine is a 16 mm projector with one pull-down
// per picture. Its nearby switch, jam and falling blade all stay on the
// cart as the recording moves from the entrance to the projection cloth.
const tau=2*Math.PI
const strip=1
const clips=8
function ramp(t,a,b){
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
  return u*u*(3-2*u)
}
export function cartHead(c){
  if(c?.stops?.[0]?.type!=='projector')return
  const side=Math.sign(c.stops[0].x-c.center)
  return {x:c.center+.143*side,y:8.741,z:1.279,side}
}
export function portableReels(room){
  const p=cartHead(room.custom)
  if(!p)return
  const key=room.profile?.seed??room.seed
  const wear=room.profile?.wear??.43
  const cue=(kind,span,level,at=0,index=0)=>({...p,kind,span,level,at,index,wear,
    id:room.id,mechanical:true,portable:true,theatre:true,variant:key})
  const level=.91+.18*wear
  return {id:room.id,turn:Array.from({length:clips},(_,j)=>cue('claw',strip,level,0,j)),
    splice:cue('splice',.271,.77,.056),jam:cue('filmJam',1.117,1.81,.473)}
}

// Encounters and the projected weave have different clocks. Align the
// claw to absolute tape time even if a bookmark missed the first mark.
// A seek after the jam can only hear the loose end and the falling blade.
export function makeProjector({prepareClip,route,stop,playing}){
  let drive
  const done=(q,u)=>u>q.at+q.span
  function one(q,u,t){
    if(q.sent||!q.clip||u<q.at-.071||done(q,u))return
    const delay=Math.max(q.at-u,.006)
    route({...q,offset:Math.max(0,u+delay-q.at)},t+delay)
    q.sent=true
  }
  return (f,t,r,resume)=>{
    const end=f.screenTime??-1,age=f.encounter??-1
    const passed=f.y>20.92||end>=.421
    if(drive&&(drive.id!==r?.id||passed)){
      const until=end>=0?Math.max(.001,.534-end):.003
      for(const src of playing)if(src.portable&&src.kind==='claw')
        stop(src,t+until,end>=0?.007:.067)
    }
    if(!r||f.y>20.92||end>1.61){drive=null;return}
    if(drive?.id!==r.id)drive=portableReels(r)
    if(!drive)return
    const {turn,splice,jam}=drive
    if(resume){drive.last=undefined;splice.sent=jam.sent=false}
    const k=Math.floor((f.t+.071)/strip),head=turn[k%clips]
    // Preparing at most one slice per audio update keeps scheduling
    // short even in a late start near the instant the film locks.
    const needed=turn.find(q=>!q.clip)
    const priority=!head.clip&&!passed?head:!splice.clip&&!done(splice,age)?splice:
      !jam.clip?jam:!passed?needed:null
    if(end>=0&&!jam.clip)prepareClip(jam,1.17)
    else if(priority)prepareClip(priority,1.17)
    // An unusually slow browser can borrow a completed second while
    // fresh material is prepared. The pull-down stays on the weave.
    const film=head.clip?head:turn.find(q=>q.clip)
    if(!passed&&film&&drive.last!==k){
      const delay=Math.max(.006,k*strip-f.t)
      const offset=Math.max(0,f.t+delay-k*strip)
      route({...film,offset},t+delay)
      drive.last=k
    }
    if(age>=0)one(splice,age,t)
    if(end>=0)one(jam,end,t)
  }
}

// The case modes and the support of the folded arms are identical for
// all three sounds. Change the force at the gate instead of the pitch.
const cabinet=[[103,4,.34],[172,5,.4],[248,8,.35],[417,9,.56],
  [813,11,.53],[1521,11,.42],[2392,13,.24],[3467,9,.177]]
function running(q,rate,impulse,wave,random){
  const speed=18,span=q.span,n=Math.round(speed*span),marks=[]
  const wear=.271+.729*q.wear
  // At .137 m/s the feed and take-up wind at 1.55 and 2.57 rad/s.
  // Let the changing belt load reach the silent side of the pin.
  const bias=random()*tau,slack=random()*tau
  for(let i=0;i<337*q.index;i++)random()
  for(let i=0;i<n;i++){
    const u=i/speed,t=u+span*q.index
    const load=1+wear*(.207*Math.cos(1.553*t+bias)+.103*Math.sin(2.572*t+slack))
    const pull=load*(.75+.39*random())
    const on=u+.0012+random()*.0016
    marks.push([on,pull,.45],[on+.004+.0017*random(),.52*pull,.76],
      [on+.014+.0024*random(),.254*pull,.78],[on+.037+.004*random(),pull*(.083+.132*random()),.36])
  }
  let k=0,pressure=0,clack=0,coast=0,last=0,low=0,flutter=0
  const relax=Math.exp(-309/rate),hard=Math.exp(-679/rate)
  const emit=(first,end)=>{
    for(let i=first;i<end;i++){
      const t=i/rate,n=random()-.5
      const u=t+q.index*span
      low+=.112*(n-low);flutter+=.014*(low-flutter)
      let tick=0
      if(k<marks.length&&t>=marks[k][0]){
        const [,force,sharp]=marks[k++]
        pressure+=force
        clack+=sharp*force
        coast+=force*.191
        tick=force*sharp
      }
      const phase=tau*speed*u
      const winding=.039*Math.sin(tau*100*u+bias)+.024*Math.sin(tau*200*u)
      const shutter=.032*Math.sin(phase*3)+.011*Math.sin(phase*6+.731)
      const whirr=.019*Math.sin(phase*11+.49*Math.sin(phase)+flutter*4.3)
      const load=1+.123*Math.sin(1.553*u+slack)
      impulse[i]=tick*.441+pressure*(.107*low+.173*n)+clack*(.294*n+.071)+coast*.038
      wave[i]=load*(winding+shutter+whirr+.058*low+.015*n)+
        pressure*(.43*low+.116*n)+.07*clack*(n-last)
      pressure*=relax;clack*=hard;coast*=.995;last=n
    }
  }
  return {emit,target:.0174,modes:cabinet}
}

function tension(q,rate,impulse,wave,random){
  const jam=q.kind==='filmJam'
  // A thicker splice passes the same gate the operator is examining.
  // At the later lock the loop collapses, lashes the case a few times
  // then leaves the safety shutter to fall across the light.
  const events=jam?
    [[.534,1.21,.54],[.539,.864,.78],[.554,.641,.82],[.586,.613,1],
     [.628,.51,.91],[.691,.39,.914],[.764,.357,.926],[.862,.231,.83],
     [1.182,.51,.47],[1.308,1.11,.38],[1.319,.39,.51],[1.346,.21,.76]]:
    [[.078,.77,.48],[.091,.39,.76],[.111,.46,.34],[.151,.25,.5]]
  const relax=Math.exp(-94/rate),hard=Math.exp(-474/rate)
  let next=0,coil=0,knock=0,loose=0,last=0,air=0,vibe=0
  const emit=(first,end)=>{
    for(let i=first;i<end;i++){
      const t=i/rate+q.at,r=random()-.5
      let tick=0
      if(next<events.length&&t>=events[next][0]){
        const [,level,edge]=events[next++]
        knock+=level*(1-.64*edge)
        loose+=level*edge
        tick=.74*level
      }
      air+=.11*(r-air);vibe+=.017*(air-vibe)
      const drag=jam?ramp(t,.486,.534)*(1-ramp(t,.537,.667)):0
      const speed=jam?ramp(t,1.182,1.308):0
      const blade=4*speed*(1-speed)
      coil+=tau/rate*(809+133*drag+613*air+213*vibe)
      const buckle=drag*(.027*Math.sin(coil)+.021*Math.sin(1.956*coil))
      impulse[i]=tick+.316*knock*(.51+r)+loose*(.043+.211*r)+.082*blade*r
      wave[i]=knock*(.78*air+.31*r)+loose*.511*(r-last)+
        drag*(.163*r+.339*air)+buckle+.089*blade*air
      knock*=relax;loose*=hard;last=r
    }
  }
  return {emit,target:jam?.0187:.0143,modes:cabinet}
}
export function portableDrive(q,rate,impulse,wave,random){
  return (q.kind==='claw'?running:tension)(q,rate,impulse,wave,random)
}
