import {hatchSide} from './hatches.js'
// The two plates are on separate tracks, 35 mm apart. Their metal
// stiles overlap when parked. Work in metres along the wall, measured
// from the centre of the opening, with positive travel towards the stop.
const tau=2*Math.PI
const clamp=x=>Math.max(0,Math.min(1,x))
function slide(h,t){
  const k=clamp(t/h.span),u=t-h.span
  const stop=u>0&&u<.29?.0067*Math.sin(56*u)*Math.exp(-18*u):0
  return h.side*(stop-h.travel*k*k*(3-2*k))
}
function motion(s,c,t){
  const h=c.shutter,d=h.side*h.travel*.5+slide(h,t)
  return {x:h.x+(h.vertical?0:d),y:h.y+(h.vertical?d:0),z:h.z}
}
const catalog=new WeakMap()
function windows(c){
  let panes=catalog.get(c)
  if(panes)return panes
  panes=[]
  for(const q of c.trims||[]){
    if(!q.hatch)continue
    const {edge,vertical,a,b,head,at}=q
    const side=hatchSide(edge)
    const low=side===1?(a+b)*.5-.094:a+.035
    const high=side===1?b-.035:(a+b)*.5+.094
    const face={vertical,low,high,at,top:head-.062}
    panes.push(face)
    if(edge===c.shutter?.edge)panes.push({...face,at:at+side*.035,move:true})
  }
  catalog.set(c,panes)
  return panes
}
export function leaseGlass(c,f,y,dx,dy,dz,age){
  let loss=0
  for(const p of windows(c)){
    const den=p.vertical?dx:dy
    if(!den)continue
    const t=(p.at-(p.vertical?f.x:y))/den
    if(t<.001||t>.99)continue
    const z=(f.z??1.55)+dz*t
    if(z<.994||z>p.top)continue
    const d=p.move?slide(c.shutter,age):0
    const u=(p.vertical?y+dy*t:f.x+dx*t)-d
    // A little sound bends around the edge of a sliding panel. Under
    // the second pane the reduction is smaller than for the first.
    const cover=clamp(.5+Math.min(u-p.low,p.high-u)/.145)
    loss+=.69*cover*(1-loss)
  }
  return loss
}
export function leaseReturns(c,f,lengths,reflect){
  for(const p of windows(c)){
    if(f.z<.994||f.z>p.top)continue
    const d=p.move?slide(c.shutter,f.hatchTime??-1):0
    const u=(p.vertical?f.y:f.x)-d
    if(u<p.low||u>p.high)continue
    const to=p.at-(p.vertical?f.x:f.y),dist=Math.abs(to)
    const k=(p.vertical?0:2)+(to<0?1:0)
    if(dist>.043&&dist<lengths[k]){
      lengths[k]=dist
      reflect[k]=.918
    }
  }
}

function cues(room){
  const h=room.lease.shutter,w=room.profile?.wear??.38
  const cue={id:room.id,kind:'wiredGlass',partition:'lease',mechanical:true,hatch:true,
    span:h.span+.29,travel:h.travel,duration:h.span,at:0,wear:w,mount:.073,
    height:2*(h.z-.475)-1.056,level:.958+.176*w,variant:(room.profile?.seed??room.seed)^Math.imul(h.edge,579103)}
  return [{...cue,...motion(cue,room.lease,-1)}]
}
// Plate bending modes depend on clear width and height. For 8 mm
// soda-lime glass use E=69 GPa, density 2520 kg/m³ and Poisson ratio
// .23. Leave room for the lower pitch of the writing shelf underneath.
function drive(q,n,rate,impulse,wave,r){
  const B=.008*Math.sqrt(69e9/(12*2520*(1-.23**2)))*Math.PI*.5
  const v=1/(q.travel+.121),h=1/q.height
  const modes=[[105,4,.359],[188,7,.37],[1279,13,.24],[2381,19,.21],[3902,14,.118]]
  for(const [a,b,g] of [[2,1,.412],[2,2,.332],[3,2,.317],[3,5,.248],[6,4,.184],[7,6,.138]]){
    const hz=B*((v*a)**2+(h*b)**2)
    if(hz<.38*rate)modes.push([hz,11+Math.sqrt(hz)*.48,g])
  }
  const ridge=.186+.43*r(),second=.74+.177*r()
  const pitch=453+471*r(),tight=.44+.49*r()+.16*q.wear
  const wheel=tau*(.0072+.002*r()),phase=r()
  let prev=0,last=0,rough=0,base=0,groove=0,angle=0
  let k=0,seat=0,chip=0,twang=0
  // Contact on the return to zero of the measured guide vibration.
  // The head and sill meet a few milliseconds apart.
  const skew=.002+.005*r(),events=[]
  for(let i=0;i<5;i++){
    const t=i*Math.PI/56
    const a=Math.exp(-18*t)
    events.push({t,a},{t:t+skew,a:a*.62})
  }
  const emit=(first,end)=>{
    for(let i=first;i<end;i++){
      const t=i/rate,u=clamp(t/q.duration),contact=t-q.duration
      const x=u*u*(3-2*u),speed=4*u*(1-u)
      const w=r()-.5
      base+=.156*(w-base);rough+=.034*(base-rough);groove+=.009*(rough-groove)
      const spot=1/(1+357*(x-ridge)**2)+.61/(1+665*(x-second)**2)
      const roll=x*q.travel/wheel+phase,joint=roll-Math.round(roll)
      const knock=speed/(1+908*joint*joint)
      const load=speed*(.37+.45*q.wear+spot)
      angle+=tau/rate*pitch*(.917+.128*speed-.109*spot+.71*groove)
      if(k<events.length&&contact>=events[k].t){
        const {a}=events[k++]
        seat+=a;chip+=a;twang+=a
      }
      // A loaded spot in the guide lets a rubber lip catch for only
      // part of a turn. Its vibration dies as the two panels separate.
      const bind=clamp(speed*(spot+.18*base-.37)*1.76)
      const squeak=tight*load*bind*(.143*Math.sin(angle)+.039*Math.sin(2.033*angle))
      const brush=.026*w+.045*base+.027*(w-last)
      impulse[i]=load*brush+.31*(knock-prev)+chip*(.451+.43*w)+seat*.192*base
      wave[i]=squeak+load*(.079*rough+.106*base)+seat*(.163*base+.043*w)+twang*.13*rough
      prev=knock;last=w
      seat*=.994;chip*=.789;twang*=.998
    }
  }
  return {emit,modes,target:.0156}
}
export const leaseAudio={cues,drive,motion}
