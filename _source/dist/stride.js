import {at,clamp} from './plan.js'

const {abs,atan2,cos,sin,hypot,min}=Math
const angle=x=>atan2(sin(x),cos(x))
const ease=x=>(x=clamp(x,0,1),x*x*(3-2*x))
const bearing=([x,y],[X,Y])=>atan2(X-x,Y-y)

// The survey distance stays authoritative for doors, stops and footsteps.
// Sample the same line for the feet, the bend ahead and the viewfinder.
// Blend between walking and running over *distance*. A change of pace
// during a pause should never translate a stationary pair of feet.
export function strideLine(){
  let blend=0
  function line(room,s,walk,fast){
    const p=walk(room,s)
    if(blend&&fast&&fast!==at){
      const q=fast(room,s)
      p[0]+=blend*(q[0]-p[0])
      p[1]+=blend*(q[1]-p[1])
    }
    return p
  }
  function move(room,s,walk,fast,amount,stride){
    if(!fast||fast===at)blend=0
    else{
      const a=walk(room,s),b=fast(room,s)
      const rate=abs(stride)*min(.69,.235/(hypot(a[0]-b[0],a[1]-b[1])||1))
      blend+=clamp(amount-blend,-rate,rate)
    }
    return line(room,s,walk,fast)
  }
  function approach(room,s,walk,fast,yaw,mild){
    const a=line(room,s-.16,walk,fast),b=line(room,s+.19,walk,fast)
    const c=line(room,s+.89,walk,fast),d=line(room,s+1.67,walk,fast)
    const travel=bearing(a,b)
    const near=abs(angle(bearing(b,c)-travel))
    const far=abs(angle(bearing(c,d)-travel))
    // Plant a foot for a tight reversal. Let the shoulder finish the
    // turn before accelerating again, including after a long inspection.
    const bend=min(4.95-4.45*ease(near/1.49),4.95-3.52*ease(far/1.77))
    const error=abs(angle(yaw-travel))
    const facing=4.95-4.78*ease((error-.41)/.73)
    return min(mild?bend*.79+.09:bend,facing)
  }
  function direction(room,s,walk,fast,speed){
    const a=line(room,s-.21,walk,fast),b=line(room,s+.21,walk,fast)
    const c=line(room,s+.73+.19*speed,walk,fast)
    const travel=bearing(a,b),turn=angle(bearing(b,c)-travel)
    // Lead a bend by about half a stride. A sightline all the way
    // across a hairpin can point backwards before the turn even starts.
    return {travel,heading:travel+clamp(.65*turn,-.59,.59),
      balance:ease(hypot(a[0]-c[0],a[1]-c[1])/.86)}
  }
  return {move,approach,direction}
}

// The operator can look behind while planted, glance to the side while
// walking and check the edge of the frame on a run. Leave manual pan free.
export function movingAim(aim,travel,speed,run){
  const deviation=angle(aim-travel)
  const limit=.78-.43*Math.max(run,ease((speed-1.6)/1.44))
  const bounded=clamp(deviation,-limit,limit)
  return aim+(bounded-deviation)*ease((speed-.17)/.79)
}
