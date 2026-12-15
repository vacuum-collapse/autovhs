// Alter the openings before the occupants arrive. Check any remaining
// obstructions once the final approach to each one is known.
import {reach} from './gaze.js'
import {at,random} from './plan.js'
import {walkingLine} from './footpath.js'
import {flightLine} from './flight-path.js'
const {abs,min,max,hypot}=Math

// The same doorway fitted several times at successively smaller scales.
// Choose a straight crossing traversed once so that the extra jambs
// cannot pinch a return around a corner. Keep the centre line still.
export function repeatedOpening(plan,x,y,p){
  const {weirdness:w,decoherence:d}=p
  const {edges,cells,route,nx,kind}=plan
  const r=random(p.seed^Math.imul(edges.length,0x45afa29d))
  if(p.classic||w<.22||r()>.065*w+.318*w*w+.284*d*d)return false
  let choice,score=0
  for(const q of edges){
    if(!q.walked)continue
    const a=route.indexOf(q.a),b=route.indexOf(q.b),k=min(a,b)
    if(abs(a-b)!==1||a!==route.lastIndexOf(q.a)||b!==route.lastIndexOf(q.b))continue
    const c=cells[q.a]
    if(kind==='narrow'&&c.j===0)continue
    const delta=route[k+1]-route[k]
    const before=k?route[k]-route[k-1]:nx
    const after=k+2<route.length?route[k+2]-route[k+1]:nx
    if(before!==delta||after!==delta)continue
    const mid=q.vertical?y[c.j]:x[c.i]
    const span=min(q.R-mid,mid-q.L)-.41
    if(span<1.244)continue
    // The entrance to an unfilmed bay may have lost one jamb. Keep
    // its actual centre clear even in the shallower approach rooms.
    const near=route[k]
    let depth=1.08
    for(const e of edges)if(e.open&&e.vertical!==q.vertical&&(e.a===near||e.b===near)){
      depth=min(depth,abs(e.center-q.at)-.652)
    }
    if(depth<.617)continue
    const rating=min(span,1.87)+r()
    if(rating>score){choice={q,mid,span,depth,side:a<b?-1:1};score=rating}
  }
  if(!choice)return false
  const {q,mid,span,side,depth}=choice
  q.form='door';q.beam=false;q.full=false
  q.x=q.vertical?q.at:mid
  q.y=q.vertical?mid:q.at
  q.center=mid;q.thick=.164
  const half=.829+r()*.077
  q.width=half*2;q.head=1.987+.059*r()
  const skew=r()<.5?0:r()<.5?.87:-.87
  const width=min(1.086,(span-half)/(1+abs(skew)))
  const count=4+Math.floor(5*r())
  const step=min(.684+.312*r(),depth-q.thick*.5)/count
  q.leaves=[]
  for(let i=1;i<=count;i++){
    const t=i/count,grow=width*t
    q.leaves.push({
      at:q.at+side*(q.thick*.5+step*(i-.5)),thick:step*.858,
      a:mid-half-grow*(1-skew),b:mid+half+grow*(1+skew),
      h:q.head+(2.591-q.head)*t,side
    })
  }
  // Sometimes the surveyor applied the change of scale to the
  // borrowing lights and work screens in the same room.
  for(const panel of edges)if(panel.a===q.a||panel.a===q.b||panel.b===q.a||panel.b===q.b){
    if(panel.sill){panel.sill=1.693;panel.head=2.173;panel.width=min(.936,panel.width)}
    if(panel.screen)panel.screen=.701
  }
  return true
}

// Build a closed rectangular shell in the adjoining bay first. The
// joiner can turn the inside through a right angle without entering
// either aisle or covering an existing doorway.
export function serviceReturn(plan,p,r){
  const {weirdness:w,decoherence:d}=p
  if(p.classic||w<.12||r()>.046*w+.47*w*w+.63*d*d)return
  const {route,edges,cells,uses,kind}=plan
  const choices=[]
  for(const q of edges){
    if(q.open||!q.next||route.includes(q.a)===route.includes(q.b))continue
    const front=route.includes(q.a)?cells[q.a]:cells[q.b]
    const rear=front.id===q.a?cells[q.b]:cells[q.a]
    if(kind==='narrow'&&(!front.j||!rear.j))continue
    const {vertical,L,R}=q,side=front.id===q.a?1:-1
    const available=vertical?rear.w:rear.d
    // Leave circulation behind the package. A co-worker may have to
    // get to the neighbouring suite from either of the flanking doors.
    if(available<3.36||R-L<3.24)continue
    let best=-1
    for(const [k,id] of route.entries()){
      if(id!==front.id||k===route.length-1)continue
      const old=cells[route[k-1]]
      const dx=old?front.i-old.i:0,dy=old?front.j-old.j:1
      const face=side*(vertical?dx:dy)
      if(face<0)continue
      best=max(best,3.8*face+min(available,6)*.12+r()+(k>0?.52:0))
    }
    if(best<0)continue
    const depth=min(3.63,available*.51,available-1.94)
    choices.push({q,rear,side,depth,best})
  }
  if(!choices.length)return
  const {q,rear,side,depth}=choices.sort((a,b)=>b.best-a.best)[0]
  q.screen=0;q.hatch=false;q.form='return'
  q.sill=.176;q.head=2.558
  q.width=min(q.R-q.L-1.566,2.19+.504*r())
  q.center=(q.R+q.L)*.5
  const tilt=r()<.5?1:-1,roll=r()<.26?'pinch':d>.66&&r()<.52?'over':'side'
  q.recess={depth,side,tilt,roll}
  uses[rear.id]='passage'
}

// A return along the same aisle can pass the lamp a second time on
// the opposite shoulder. Only the lead can pass underfoot.
// Check the whole interval between ordinary and hurried footpaths.
export function clearEquipment(room){
  const {cable,props}=room
  const hanging=props.find(q=>q.upside)
  if(!hanging&&!cable?.stand)return
  function close(x,y,radius){
    // The sprint survey is cached by room. Survey a draft while a
    // suspended workstation could still need putting back on the floor.
    const draft={...room},walk=walkingLine(draft)||at,run=flightLine(draft)||at
    for(let s=0;s<room.length;s+=.121){
      const [u,v]=at(room,s)
      if(abs(x-u)>3.53||abs(y-v)>3.53)continue
      const [a,b]=walk(draft,s),[A,B]=run(draft,s)
      const l=max(0,min(a,A,u)-x,x-max(a,A,u))
      const h=max(0,min(b,B,v)-y,y-max(b,B,v))
      if(l*l+h*h<radius*radius)return true
    }
    return false
  }
  if(hanging&&close(hanging.x,hanging.y,1.37)){
    hanging.upside=false
    delete room.inversion
  }
  if(cable?.stand&&close(cable.X,cable.Y,.927))cable.stand=false
}

export function lineReturn(q,part,ceiling){
  const {at,vertical,a,b,h,sill,recess:{depth,side}}=q
  const end=at+side*depth
  const shell=(l,r,s,t,z,Z)=>{
    const y=min(s,t),Y=max(s,t)
    if(vertical)part(y,l,Y,r,z,Z)
    else part(l,y,r,Y,z,Z)
  }
  const front=at+side*q.thick*.5
  shell(a-.123,b+.123,end,end+side*.123,0,ceiling)
  shell(a-.123,a,front,end,0,ceiling)
  shell(b,b+.123,front,end,0,ceiling)
  // The boarded sill reserves the opening against falling objects and
  // a wandering operator. The top excludes fittings in the plenum.
  shell(a,b,front,end,0,sill-.022)
  shell(a,b,front,end,h+.028,ceiling)
}

// An occasional knock comes from an impossible service door. Use the
// existing short glance only if there's a clear approach in shot. No
// stop is needed, and passing without seeing the recess is possible.
export function officeOddity(room){
  const {lease,profile}=room
  const q=lease.joinery.find(a=>a.recess)
  if(!q)return
  const {side}=q.recess
  const middle=(q.a+q.b)*.5,edge=q.at-side*(q.thick*.5+.022)
  const x=q.vertical?edge:middle,y=q.vertical?middle:edge
  room.looks.push({x,y})
  if(room.inversion||room.branch||lease.shutter||room.ceiling||profile.weirdness<.36||
      random(profile.seed^0xb2dea38e)()>.32+.42*profile.weirdness)return
  let score=-Infinity
  for(let s=2.3;s<room.length-4.9;s+=.2){
    const [a,b]=at(room,s),[A,B]=at(room,s+1.23)
    const dx=x-a,dy=y-b,d=hypot(dx,dy)
    if(d>5.12||d<3.48||reach(room,a,b,Math.atan2(dx,dy),1.43)<d-.023)continue
    const forward=((A-a)*dx+(B-b)*dy)/(1.23*d),face=side*(q.vertical?dx:dy)/d
    if(forward<.652||face<.593||room.cable&&abs(room.cable.s-s)<6.91)continue
    if(room.props.some(p=>!p.upside&&abs((p.x-a)*dy-(p.y-b)*dx)<1.02*d&&hypot(p.x-a,p.y-b)<d))continue
    const rating=2*face+.47*forward-.31*abs(4.44-d)
    if(rating>score){score=rating;room.roomOdd={x,y,s:s+3.46}}
  }
}
