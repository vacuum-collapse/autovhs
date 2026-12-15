// The tenancy is already built. Read the actual jambs and sightlines,
// then let a few tenants keep neighbouring bays. All coordinates in m.
import {random} from './plan.js'
import {lotRect} from './lot-fit.js'
import {lotBasis} from './lot-basis.js'
import {clericalStation,clericalBounds} from './lot-clerical.js'
import {noticeSpots} from './notice.js'
const {min,max,round,floor,sin,cos,abs,imul,PI}=Math
const {plus,rotate,combine,spin}=lotBasis
const pick=(a,r)=>a[floor(r()*a.length)]
const styles={
  offices:['typing','typing','typing','minutes','meeting','typing'],
  archive:['typing','minutes','typing','meeting'],
  reception:['cash','cash','queue','typing','queue'],
  gallery:['queue','minutes','training','meeting'],
  narrow:['queue','typing','cash','typing'],
  columns:['typing','queue','training','typing','meeting'],
  islands:['typing','minutes','training','typing'],
  switchback:['minutes','typing','queue','typing'],
  blind:['minutes','training','typing','cash'],
  dogleg:['typing','meeting','queue','typing']
}
const point=(x,y,w,d)=>[x-w*.5,y-d*.5,x+w*.5,y+d*.5]
function floorPlan(room,reserve){
  const {nx,ny,route,grid:{xs,ys,ports}}=room.lease
  const p=room.profile,seed=p.seed^0x23878efd,r=random(seed)
  const use=styles[room.kind]||styles.offices
  const plan=Array.from({length:nx*ny},(_,id)=>{
    const i=id%nx,j=floor(id/nx),x=xs[i],y=ys[j],X=xs[i+1],Y=ys[j+1]
    return {i,j,id,x:(x+X)*.5,y:(y+Y)*.5,w:X-x,d:Y-y,ports:[],neighbors:[],
      seen:route.includes(id),parent:id,seed:seed^imul(id+1,0x68bc21eb)}
  })
  const root=i=>{
    while(i!==plan[i].parent)i=plan[i].parent
    return i
  }
  for(const [a,b,center,type,walk,width] of ports){
    const u=plan[a],v=plan[b],along=b===a+1
    const x=along?xs[u.i+1]:center,y=along?center:ys[u.j+1]
    const facing=along?3:0
    const hatch=!type,span=type===1?min(1.38,width):hatch?width:.974
    // Keep an approach on both faces of the sill and an open path
    // through the lesser doors, even in a bay seen only in a mirror.
    const deep=hatch?1.655:type===1?2.185:1.425
    reserve.push(point(x,y,along?deep:span,along?span:deep))
    u.ports.push({x,y,dir:facing,type,to:b,walk})
    v.ports.push({x,y,dir:(facing+2)%4,type,to:a,walk})
    if(u.seen)v.adjacent=true
    if(v.seen)u.adjacent=true
    if(!hatch){
      u.neighbors.push(b);v.neighbors.push(a)
      if(r()<(type===2?.55:.056)+p.consistency*(type===2?.36:.289)){
        const A=root(a),B=root(b)
        plan[max(A,B)].parent=min(A,B)
      }
    }else{
      // Face the benches towards the hatch. The public usually take
      // the side on the walk. The staff side gets forms and terminals.
      const here=u.seen!==v.seen?u.seen:r()>.5
      const outer=here?u:v,inner=here?v:u
      outer.ticket=outer.ports.at(-1)
      inner.clerk=inner.ports.at(-1)
    }
  }
  for(const q of noticeSpots(room)){
    reserve.push(point(q.x+.111*q.nx,q.y+.111*q.ny,q.nx?.28:q.w,q.ny?.28:q.w))
  }
  const main=pick(use,r)
  const districts=room.lease.uses
  const typing=room.lease.scheme==='typing'
  if(districts){
    // Leave the entire suspended footprint clear, including the back
    // of a chair that can otherwise intersect a downward-facing desk.
    for(const q of room.props)if(q.upside)reserve.push(point(q.x,q.y,2.1,2.1))
  }
  for(const b of plan){
    const branch=plan[root(b.id)]
    if(!branch.suite){
      const f=random(branch.seed^0x383c594a)
      branch.suite={id:branch.id,key:branch.seed^0x5994a87e,dir:floor(f()*4),
        use:f()<p.consistency*.653?main:pick(use,f),
        machine:f()<.539?'crt':f()<.82?'typewriter':'empty',
        beam:f()<.721,across:f()<.5,rows:f()<.48}
    }
    b.suite=branch.suite
    const f=random(b.seed^0x1024fe)
    b.purpose=b.ticket?(f()<.379?'cash':'queue'):b.clerk?'typing':b.suite.use
    b.priority=f()+(b.seen?2:b.adjacent?1:0)+(b.ticket||b.clerk?.6:0)
    // An unused section can be genuinely vacant. The chance of a paid
    // lease increases with density, a counter and a visible walk.
    b.occupied=f()<min(.964,(b.seen?1.226:b.adjacent?.982:.511)*p.density+
      (b.ticket||b.clerk?.32*p.density:0))
    if(!districts)continue
    const service=districts[b.id]
    if(service==='passage'||service==='records'){
      b.occupied=false
    }else if(service){
      b.purpose=service
      // Desks in a typing pool face a common wall or the opposite
      // rank, even if the last tenant took away one of the screens.
      if(typing&&service==='typing'){
        const rank=p.family&1?b.i:b.j
        const dir=(p.family+2*rank)&3
        b.suite={...b.suite,dir,key:p.family,rows:true,machine:p.family&4?'crt':'typewriter'}
      }
    }
  }
  return plan.sort((a,b)=>b.priority-a.priority)
}

// Forward is from visitor towards the back of a piece of furniture.
// Rows are in the maker's local coordinates. k=0 has its back at +Y.
const across=[1,0,-1,0],away=[0,1,0,-1]
function outfit(room,bay,site,limit,visit){
  const {w,d,x,y,seed,suite,purpose}=bay
  const p=room.profile,r=random(seed^0x8bc3693),chaos=p.disorder
  const count=round((.44+(.61+.41*r())*p.density)*w*d*.134)
  const noisy=chaos*chaos*(.03+.111*r())
  let fitted=0,objects=0
  const k0=bay.ticket?(bay.ticket.dir+2)%4:
    bay.clerk?(bay.clerk.dir+2)%4:suite.dir
  const order=[k0,(k0+2)%4,(k0+1)%4,(k0+3)%4]
  const ranks=order.map((k,i)=>({k,score:i+(bay.ports.some(a=>a.dir===k&&a.type===1)?1.397:0)}))
  if(!bay.ticket&&!bay.clerk)order.splice(0,4,...ranks.sort((a,b)=>a.score-b.score).map(q=>q.k))
  const span=k=>k%2?d:w
  const depth=k=>k%2?w:d
  const along=(x,y,k,u,v)=>[x+across[k]*u-away[k]*v,y+away[k]*u+across[k]*v]
  const roomLeft=()=>objects<limit&&fitted<max(1,count)
  function put(kind,k,u,v,opts={},wiggle=noisy){
    if(!roomLeft())return false
    const tilt=(r()*2-1)*wiggle,angle=PI*.5*k+tilt
    const [l,b,h,t]=clericalBounds[kind]
    const W=h-l,D=t-b,q=abs(cos(angle)),s=abs(sin(angle))
    const [mx,my]=along(x,y,k,u,v)
    const rx=.5*(W*q+D*s)+.068,ry=.5*(W*s+D*q)+.068
    const box={x:mx-rx,X:mx+rx,y:my-ry,Y:my+ry}
    if(!site.vacant(box))return false
    const key=seed^imul(fitted+1,0x326e35f9)
    const station=clericalStation(kind,key,p,{...opts,suite:suite.key})
    if(objects+station.items.length>limit)return false
    const basis=spin([0,0,angle])
    const anchor=plus([mx,my,0],rotate(basis,[-.5*(l+h),-.5*(t+b),0]))
    const project=a=>plus(anchor,rotate(basis,a))
    const seats=station.items.map(q=>({...q,axes:combine(basis,q.axes),origin:project(q.origin)}))
    const screens=station.screens.map(s=>({...s,center:project(s.center),points:s.points.map(project),
      normal:rotate(basis,s.normal),right:rotate(basis,s.right),up:rotate(basis,s.up)}))
    if(!site.occupy(box))return false
    visit({kind,id:bay.id,seed:key,box,suite:suite.id,purpose,seats,screens,look:project(station.look)})
    objects+=seats.length;fitted++
    return true
  }
  // Prefer one readable run to a collection of unrelated objects.
  // Leave the odd gap that a clerk would have pulled a chair into.
  function row(kind,k,v,n,spacing,opts,gap=0,wiggle=noisy){
    const maxI=min(n,floor((span(k)-.429)/spacing))
    const vacant=maxI>1&&r()<chaos*gap?floor(r()*maxI):-1
    let made=0
    for(let i=0;i<maxI&&roomLeft();i++)if(i!==vacant){
      const u=(i-(maxI-1)*.5)*spacing
      if(put(kind,k,u,v,opts,wiggle))made++
    }
    return made
  }
  function wall(kind,k,opts,offset=0){
    const a=clericalBounds[kind]
    const v=(depth(k)-(a[3]-a[1]))*.5-.352-offset
    const spanLeft=(span(k)-a[2]+a[0])*.5-.377
    if(spanLeft<0)return false
    const side=r()<.5?-1:1
    for(const n of [0,side,-side,.57*side,-.57*side]){
      if(put(kind,k,n*spanLeft,v,opts))return true
    }
    return false
  }
  const filling=(k,rowCount=2)=>{
    const beam=suite.beam&&purpose!=='training'
    const role=beam?'waiting':'visitor'
    const pitch=beam?2.061:.844
    for(let i=0;i<rowCount&&roomLeft();i++){
      const v=.5*depth(k)-.711-i*1.396
      row(role,k,v,beam?3:6,pitch,{},beam?0:.68,beam?.015:noisy*1.74)
    }
  }
  switch(purpose){
    case 'typing':{
      const machine=bay.clerk&&suite.machine==='empty'?'typewriter':suite.machine
      // An island has desks back to back with a shared service run,
      // otherwise work along two opposite walls with a central aisle.
      const island=suite.rows&&min(w,d)>4.788&&!bay.seen
      for(const k of order){
        const atWall=depth(k)*.5-1.09
        const options={machine:r()<.81?machine:r()<.62?'typewriter':'crt',chair:r()>.132*chaos}
        row('typing',k,island&&k%2===k0%2?-.823:atWall,4,1.763,options,.071,.017*chaos)
        if(fitted===0||count>=4&&r()<.382)wall('typing',k,options)
        if(!roomLeft())break
      }
      break
    }
    case 'cash':
    case 'queue':{
      if(purpose==='cash'){
        for(const k of order.slice(2))if(wall('bank',k))break
      }
      filling(k0,round(p.density*1.32+1))
      for(const k of order)if(roomLeft()){
        if(!wall(suite.beam?'waiting':'visitor',k)&&r()<.614)wall('visitor',k)
        if(fitted&&r()<.532)break
      }
      break
    }
    case 'meeting':{
      const opts={seats:r()<.28?4:6,front:r()<.672?'task':'visitor'}
      for(const k of order){
        if(!roomLeft())break
        if(put('meeting',k,0,0,opts,.285*noisy)||wall('meeting',k,opts)||
           wall('meeting',k,{...opts,back:'empty'})){
          if(r()<.427)wall('trolley',(k+1)%4)
          break
        }
      }
      break
    }
    case 'minutes':{
      // The panel faces the visitor with fixed recorders on the desk.
      // Keep at least a chair's depth in front of the table.
      for(const k of order){
        if(wall('hearing',k)){
          const facing=(k+2)%4
          const v=.5*depth(k)-.992
          row('visitor',facing,v,r()<.641?1:2,.969)
          break
        }
      }
      break
    }
    case 'training':{
      // Slides and video. The back row faces a cart on the opposite
      // side, or an empty space where its power cord should be.
      for(const k of order)if(wall('trolley',k)){
        filling((k+2)%4,3)
        break
      }
      break
    }
  }
  if(!fitted&&r()<.683)for(const k of order){
    const type=purpose==='typing'?'task':purpose==='minutes'?'armchair':'visitor'
    if(wall(type,k,{},.19))break
  }
  return objects
}

export function officeStations(room,open,reserve,visit){
  if(!room.lease?.grid||room.profile.classic||room.profile.density===0)return 0
  const bays=floorPlan(room,reserve)
  const limit=round(14+216*room.profile.density)
  let count=0
  for(const bay of bays){
    if(count>=limit)break
    if(!bay.occupied)continue
    const {x,y,w,d}=bay
    const site=open({polygon:lotRect(x,y,w-.14,d-.14),blocked:reserve,height:1.55})
    if(site)count+=outfit(room,bay,site,limit-count,visit)
  }
  return count
}
