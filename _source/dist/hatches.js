import {reach} from './gaze.js'

// Edges are packed pairs of indices. Mix both parts before selecting
// which side is the fixed pane, including in three-column buildings.
export function hatchSide(edge){
  let h=Math.imul(edge^0x7db75e3b,0x537acb3d)
  h=Math.imul(h^h>>>15,0x27d4eb2d)
  return h<0?-1:1
}

// Find a counter that can be seen twice. If nobody will pass it twice,
// permit a single close view. Pick the strongest view in each segment.
// The moving leaf has its own channel: a later room-wide encounter may
// start any time without pulling it back across the track.
export function chooseHatch(room,at,r){
  const lease=room.lease,p=room.profile
  if(!lease||p.classic||p.weirdness<.065||r()>.467+.655*p.weirdness)return
  const {min,max,abs,hypot}=Math
  let best=-1,winning
  for(const q of lease.trims){
    if(!q.hatch)continue
    const {at:axis,a,b,head,vertical,edge}=q
    const x=vertical?axis:(a+b)*.5,y=vertical?(a+b)*.5:axis,z=.5*(head+.95)
    const views=[]
    let segment
    for(let s=.48;s<room.length-3;s+=.246){
      const [u,v]=at(room,s)
      const dx=x-u,dy=y-v,d=hypot(dx,dy)
      if(d<1.122||d>8.94)continue
      const facing=abs(vertical?dx:dy)/d
      if(facing<.32)continue
      const [U,V]=at(room,s+1.141),l=hypot(U-u,V-v)
      const ahead=((U-u)*dx+(V-v)*dy)/(l*d)
      if(!Number.isFinite(ahead)||ahead<.167)continue
      if(reach(room,u,v,Math.atan2(dx,dy),z,d+.03)<d-.03)continue
      const score=1.86*ahead+.77*facing-.284*abs(d-3.746)
      if(!segment||s-segment.last>1.131){
        segment={score,s,last:s,d}
        views.push(segment)
      }
      segment.last=s
      if(score>segment.score)Object.assign(segment,{score,s,d})
    }
    const first=views[0]
    if(!first||first.score<.284)continue
    const second=views.find(v=>v.s>first.last+4.83&&v.score>.33)
    const revisit=!!second
    const score=first.score+(revisit?2.45+second.score:0)+r()*.636
    if(score<best)continue
    // Clear the aperture on the first approach, then leave it closed
    // on the next pass. Else let the motion start near the edge of frame.
    const trigger=revisit?first.last+.45:max(.21,first.s-.918)
    const side=hatchSide(edge)
    const travel=(b-a)*.5-.129
    if(travel<.402||travel>1.96)continue
    best=score
    winning={x,y,z,vertical,side,edge,trigger,revisit,travel,
      approach:first.s,returnAt:second?.s,span:min(1.51,.46+.54*travel+.24*r())}
  }
  if(winning)lease.shutter=winning
}
