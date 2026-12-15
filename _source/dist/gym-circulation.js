import {membersEntrance,closingTime} from './gym-entry.js'
// The standard gym occupies the centre of a much larger masonry shell.
// The accommodation at either end was converted more than once. Start
// with the through doors, solve a chain of connected locker aisles, then
// use the clear wall lengths and spare corners to furnish those aisles.
const {abs,min,max,floor,hypot}=Math
function field(key){
  return i=>{
    let x=(key^Math.imul(i+1,0x3c61775b))>>>0
    x=Math.imul(x^x>>>16,0x7feb352d)
    x=Math.imul(x^x>>>15,0x846ca68b)
    return ((x^x>>>16)>>>0)/4294967296
  }
}
function addPier(v,x,y,X,Y,z=0,Z=2.76){
  v.walls.push({x:min(x,X),y:min(y,Y),X:max(x,X),Y:max(y,Y),z,Z})
}
function wallSide(v,x,a,b,nx,cell){
  if(b-a<.494)return
  v.sides.push({x,y:.5*(a+b),nx,ny:0,w:b-a,cell})
}
function partition(v,x,cuts,left,right,d=.111){
  let base=v.a
  const side=(a,b)=>{
    if(a>=b)return
    addPier(v,x-d,a,x+d,b)
    if(left)wallSide(v,x-d,a,b,-1,left.i)
    if(right)wallSide(v,x+d,a,b,1,right.i)
  }
  for(const cut of cuts){
    const {y,half,h}=cut
    const a=y-half,b=y+half
    side(base,a)
    addPier(v,x-d,a,x+d,b,h)
    v.doors.push({...cut,x,d})
    base=b
  }
  side(base,v.b)
}
// Evaluate candidate turns against the actual entry, window and doorway.
// A route can return to a previous aisle only via a different opening.
function entryRun(start,r,p){
  const axes=new Map([[0,start]])
  for(const s of [-1,1]){
    let x=start
    for(let i=1;i<=4;i++){
      x+=s*(3.816+r(8+5*s+i)*1.163)
      if(abs(x)>15.68)break
      axes.set(i*s,x)
    }
  }
  const options=[]
  const limit=1+floor(3.21*p.complexity+r(23)*1.147)
  function branch(run,switches){
    const i=run.at(-1),depth=run.length-1,goal=axes.get(i)
    if(depth&&goal>=-9.78&&goal<1.726){
      // A bend back around the same island is more common on a later
      // visit. Prefer a second opening onto the window wall when space
      // permits. A three-way circulation loop needs a deeper cross aisle.
      const cost=abs(depth-(1+2.214*p.complexity))
      const weight=.43*r(67+options.length)+.18*switches*p.weirdness-.223*cost+
        (goal!==start?.119:0)-.02*abs(goal+4.411)
      options.push({run,weight})
    }
    if(depth>=min(limit,4))return
    for(const dir of [-1,1]){
      const next=i+dir
      if(!axes.has(next)||run.filter(v=>v===next).length>=2)continue
      const turn=depth&&next===run.at(-2)?1:0
      if(turn+switches>min(2,1+floor(p.complexity*1.22)))continue
      branch([...run,next],switches+turn)
    }
  }
  branch([0],0)
  if(!options.length)return
  options.sort((a,b)=>b.weight-a.weight)
  return {run:options[0].run,axes}
}
function lockerAisles(entry,sign,r,p){
  const choice=entryRun(entry*sign,r,p)
  if(!choice)return null
  const {run,axes}=choice,steps=run.length-1
  const a=.2,b=11.24,extra=2*r(31)-1
  let lo=min(...run),hi=max(...run)
  if(hi-lo<3&&r(32)<p.complexity*.878){
    if(extra>0&&axes.has(hi+1))hi++
    else if(axes.has(lo-1))lo--
  }
  const route=run.map(i=>sign*axes.get(i))
  const v={a,b,entry,indices:run,mouth:route.at(-1),route,steps,walls:[],doors:[],sides:[],cells:[],path:[],extras:0}
  const keys=[]
  for(let i=lo;i<=hi;i++)keys.push(i)
  if(sign<0)keys.reverse()
  const xs=keys.map(i=>axes.get(i)*sign)
  let l=v.l=xs[0]-1.929-.305*r(33)
  for(const [j,x] of xs.entries()){
    const X=j+1<xs.length?(x+xs[j+1])*.5:x+1.929+.305*r(34)
    const i=keys[j],occupied=run.includes(i),h=2.76
    v.cells.push({x,i,l:l+(j?.111:0),r:X-(j+1<xs.length?.111:0),h,occupied})
    l=X
  }
  v.r=l
  const gates=new Map()
  const initial=steps===1?2.611+r(35)*5.619:steps===4?2.031+r(36)*.15:2.119+r(36)*.691
  const last=steps===1?0:steps===4?9.013+r(37)*.18:8.583+r(37)*.612
  const displace=i=>steps<=2||i===0||i===steps-1?0:(r(47+i)-.5)*(steps===4?.131:.327)
  for(let j=0;j<steps;j++){
    const y=initial+(last-initial)*(j/max(1,steps-1))+displace(j)
    const i=min(run[j],run[j+1]),a=route[j],b=route[j+1]
    if(!gates.has(i))gates.set(i,[])
    const open=steps===4?.878+r(54+j)*.037:1.027+r(54+j)*.219
    const h=2.15+.281*r(62+j)
    gates.get(i).push({y,half:open,h,used:true,j})
    v.path.push([a,y,.916],[b,y,.94])
  }
  for(let j=0;j<=xs.length;j++){
    const left=v.cells[j-1],right=v.cells[j]
    if(j===0||!right){
      partition(v,j===0?v.l-.111:v.r+.111,[],left,right)
      continue
    }
    const key=min(left.i,right.i)
    const cuts=gates.get(key)||[]
    if(!cuts.length||cuts.length===1&&r(117+j)<.137+.483*p.complexity){
      const leading=cuts.length===0?r(118+j)<.5:cuts[0].y>5.47
      const y=leading?2.067+.573*r(123+j):8.838+.247*r(129+j)
      if(!cuts.length||abs(y-cuts[0].y)>3.297){
        cuts.push({y,half:.917+.34*r(135+j),h:2.127+.28*r(141+j),used:false,j:-1})
        v.extras++
      }
    }
    cuts.sort((a,b)=>a.y-b.y)
    partition(v,left.r+.111,cuts,left,right)
  }
  // The final doorway retains the reveal of the original glazed hall.
  v.path.push([v.mouth,min(10.21,v.path.at(-1)[1]+.908),.71])
  return v
}

// The two equipment rooms at the back share a wall with the spectator
// bank. A doorway into the first opens from the away entrance. The second
// leads to the other side of the water fountain in the transverse passage.
function equipmentRooms(far,sign,r,p){
  const a=42.2,b=49.54,door=sign*-5.3
  const route=[far*sign,door]
  const x=(far+1.945)*sign
  const l=x+sign*.115,R=sign*(-1.864+r(164)*.429)
  const v={a,b,entry:route[0],mouth:door,route,walls:[],doors:[],sides:[],cells:[],path:[],
    l:min(l,R),r:max(l,R),extras:0}
  const y=44.262+.936*r(165),k=-9.52+.823*r(166),n=k*sign
  const twist=p.complexity>.21&&r(167)<.33+.67*p.complexity
  const zig=twist?46.72+.362*r(168):y
  const middle=sign*(k*.5-5.3*.5)
  v.join=x;v.crossY=y;v.twist=twist
  v.path.push([route[0],y,1.128],[n,y,1.14])
  if(twist)v.path.push([n,zig,.963])
  v.path.push([door,zig,1.147])
  const cut={y,half:1.106,h:2.317,used:true,j:0}
  const outer={i:-1,x:route[0],occupied:true}
  const split={i:0,x:n,l:min(l,middle-sign*.097),r:max(l,middle-sign*.097),h:2.76,occupied:true}
  const end={i:1,x:door,l:min(middle+sign*.097,R),r:max(middle+sign*.097,R),h:2.76,occupied:true}
  v.cells.push(split,end);v.cells.sort((a,b)=>a.x-b.x)
  partition(v,x,[cut],sign>0?outer:split,sign>0?split:outer,.115)
  partition(v,middle,[{y:zig,half:1.164,h:twist?2.193:2.471,used:true,j:1}],
    sign>0?split:end,sign>0?end:split,.097)
  partition(v,R+sign*.111,[],sign>0?end:null,sign>0?null:end)
  return v
}
export function schoolCrossings(seed,id,profile,entry,sign,far){
  if(profile.span<=1||profile.classic||seed===2592&&id<=18)return null
  const r=field(profile.seed^0x21e61c73),k=profile.complexity
  let inlet=r(0)<.49+.478*k?lockerAisles(entry,sign,r,profile):null
  const outlet=r(1)<.27+.411*k?equipmentRooms(far,sign,r,profile):null
  const equipment=r(2)<.178+.427*k+.547*profile.density
  // Keep the paired locker-and-store circuit available for Winter Games.
  // Single-ended buildings are candidates for the members' addition.
  if(!profile.original&&!(inlet&&outlet)&&r(203)<.53+.316*k)
    inlet=membersEntrance(profile,entry,sign,r)
  if(!inlet&&!outlet&&!equipment)return null
  const lead=inlet?.mouth??entry,glass=sightGlass(profile)||{}
  if(inlet?.frontage==='centre')Object.assign(glass,{turn:inlet.door,panes:inlet.panes,notices:[]})
  const layout=(inlet?inlet.indices.join('.'):'I')+
    (outlet?outlet.twist?'ZZ':'L':'I')
  return {inlet,outlet,equipment,lead,layout,...glass,subtype:'',exit:outlet?sign*(.558+1.414*r(3)):null,
    blocks:[],projects:[],lights:[],screens:[]}
}

// Match the visible jambs to the movement constraints. Keep all obstacle
// positions as plain immutable coordinates for the lightweight renderer.
export function schoolConnections(c,profile,wall){
  const q=c.crossing
  if(!q)return
  for(const v of [q.inlet,q.outlet])if(v){
    for(const w of v.walls)wall(w.x,w.y,w.X,w.Y,w.z,w.Z)
    for(const door of v.doors){
      for(const s of [-1,1]){
        const y=door.y+door.half*s
        q.blocks.push({x:door.x-door.d-.049,y:y-.06,X:door.x+door.d+.049,Y:y+.06})
      }
    }
    if(v.frontage){
      for(const q0 of v.counters)q.blocks.push(q0.block)
      q.lights.push(...v.lights)
      continue
    }
    for(const {x,occupied} of v.cells){
      const a=v.a,d=v.b-a
      const offset=v===q.inlet?[.167,.497,.83]:[.228,.734]
      for(const f of offset){
        const y=a+d*f
        const power=occupied?.764:.356
        q.lights.push([x,y,power])
      }
    }
  }
  if(q.inlet)storage(q,profile,q.inlet,true)
  if(q.outlet)storage(q,profile,q.outlet,false)
  awards(c,profile)
  stageBoards(c,profile)
  if(q.inlet?.frontage)closingTime(c,profile)
  c.walkMargin=.414
  c.walkBlocks=q.blocks
}


// Resolve the occupied face of a solid. Two faces can carry very
// different fittings. Reserve the actual depth of each one for walking
// and turning through the end of a locker bank.
function storage(q,p,v,front){
  const r=field(p.seed^(front?0x39724a2d:0x53498e2f))
  const slots=[]
  for(const s of v.sides){
    if(!front&&s.cell<0)continue
    const a=max(s.y-.5*s.w+.131,v.a+.824)
    const b=min(s.y+.5*s.w-.131,v.b-.829)
    if(b-a>.461)slots.push({...s,w:b-a,y:.5*(a+b)})
  }
  if(!v.frontage)for(const a of v.cells){
    if(a.x!==v.entry)slots.push({x:a.x,y:v.a,nx:0,ny:1,w:2*min(a.x-a.l,a.r-a.x)-.289,cell:a.i})
    if(a.x!==v.mouth)slots.push({x:a.x,y:v.b,nx:0,ny:-1,w:2*min(a.x-a.l,a.r-a.x)-.289,cell:a.i})
  }
  // Score each item from the open side of its partition. A forward
  // sightline at a crossing is a better place for a case than one
  // requiring the operator to stop, turn and walk backwards.
  const sight=[]
  let total=0
  const path=[[v.entry,front?0:42],...v.path,[v.mouth,v.b+2]]
  for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[X,Y]=path[i],d=hypot(X-x,Y-y)
    if(d>.137){
      const dx=(X-x)/d,dy=(Y-y)/d
      sight.push({x,y,X,Y,dx,dy,s:total,d})
      total+=d
    }
  }
  for(const [i,slot] of slots.entries()){
    slot.rank=.463*r(213+i)
    slot.seed=floor(4294967296*r(701+i))
    let lead
    for(const seg of sight){
      const {x,y,X,Y,dx,dy}=seg
      const n=-dx*slot.nx-dy*slot.ny
      const side=abs((slot.x-x)*dy-(slot.y-y)*dx)
      const reach=(slot.x-X)*dx+(slot.y-Y)*dy
      if(n<.89||side+1.018>slot.w*.5||reach<1.46||reach>3.64)continue
      const rank=.937+.122*seg.d-side*.247
      if(lead&&rank<lead.rank)continue
      lead={rank,x:dx?slot.x:x,y:dy?slot.y:y,reach,dir:[dx,dy]}
    }
    if(lead){slot.rank+=lead.rank;slot.lead=lead}
  }
  slots.sort((a,b)=>b.rank-a.rank)
  const stock={locker:front?9.61+p.density*12.69:0,large:1,flyer:1,case:front&&p.density>.178?1:0,
    bars:front?p.density>.52?1:0:1,box:p.density>.218?1:0,seat:p.density>.135?1:0,door:1}
  const art=front?floor(r(0)*2):2
  for(const [i,s] of slots.entries()){
    const n=s.nx,f=s.ny,d=s.w
    let type,w,dep,pic=art,x=s.x,y=s.y
    if(stock.case&&d>1.831&&(s.lead||s.ny<0||i>2)){
      type='case';w=min(d,1.739+r(301+i)*.817);dep=.343
    }else if(stock.box&&d>1.849&&(front?i>1&&r(456+i)<.473:true)){
      type='box';w=1.797;dep=.905
    }else if(stock.bars&&d>1.633&&r(244+i)>(front?.773:.34)){
      type='bars';w=min(d,3.126);dep=.402
    }else if(stock.locker>1.69&&d>1.746&&(s.nx||!stock.large)&&p.density>.072){
      type='locker';w=min(d,stock.locker,5.49);dep=.437;pic=floor(3*r(395+i))
    }else if(stock.large&&d>1.056){
      type='large';w=.747;dep=.079;pic=art
    }else if(stock.seat&&d>1.864){
      type='seat';w=min(d,2.918);dep=.536
    }else if(stock.door&&d>2.646){
      type='door';w=2.431;dep=.196
    }else if(stock.flyer&&d>.517){
      type='flyer';w=.417;dep=.047;pic=front?1-art:2
    }else continue
    if(s.lead&&type!=='locker'){
      const m=.5*(d-w)
      if(n)y+=max(-m,min(m,s.lead.y-y))
      else x+=max(-m,min(m,s.lead.x-x))
    }
    const cx=x+.5*dep*n,cy=y+.5*dep*f,hx=n?.5*dep:.5*w,hy=n?.5*w:.5*dep
    const box={x:cx-hx,y:cy-hy,X:cx+hx,Y:cy+hy}
    if(sight.some(a=>{
      const dx=max(0,min(a.x,a.X)-box.X,box.x-max(a.x,a.X))
      const dy=max(0,min(a.y,a.Y)-box.Y,box.y-max(a.y,a.Y))
      return hypot(dx,dy)<1.024
    }))continue
    if(v.frontage&&v.walls.some(b=>b.z<1.922&&!(box.x>b.X-.001||box.X<b.x+.001||box.y>b.Y-.001||box.Y<b.y+.001)))continue
    if(q.blocks.some(b=>!(box.x>b.X+.023||box.X<b.x-.023||box.y>b.Y+.023||box.Y<b.y-.023)))continue
    const obj={x,y,nx:n,ny:f,w,depth:dep,seed:s.seed,type,art:pic,front,block:q.blocks.length}
    q.blocks.push(box);q.projects.push(obj)
    stock[type]-=type==='locker'?w:1
  }
}

// A cue is usable if the object is actually visible through the last
// opening, with room for a shoulder and a clear view of its front.
// Score both left and right approaches before deciding where to pause.
function clearView(v,q,p,z,normal){
  const [X,Y]=normal
  const screen=[...v.walls,...q.blocks]
  const line=[[v.entry,v===q.inlet?0:42],...v.path,[v.mouth,v.b+2]]
  let pick,top=-1e9
  for(let j=1;j<line.length;j++){
    const [a,b]=line[j-1],[u,w]=line[j]
    const len=hypot(u-a,w-b),dx=(u-a)/len,dy=(w-b)/len
    const cap=max(.113,min(1.19,.41*len))
    for(let d=cap;d<=len-cap;d+=.259){
      const x=a+d*dx,y=b+d*dy
      if(y<v.a+.903||y>v.b-.329)continue
      const rx=X-x,ry=Y-y,r=hypot(rx,ry)
      if(r<(p.type==='case'?1.46:1.237)||r>5.87)continue
      const at=-(rx*p.nx+ry*p.ny)/r,forward=(dx*rx+dy*ry)/r
      if(at<.41||forward<.312)continue
      const t=1-(p.depth+.038)/r
      const invisible=screen.some(k=>{
        if(k.z>1.913) return false
        const l=(k.x-.084-x)/(rx||1e-10),a=(k.X+.084-x)/(rx||1e-10)
        const b=(k.y-.084-y)/(ry||1e-10),h=(k.Y+.084-y)/(ry||1e-10)
        return min(max(l,a),max(b,h),t)>max(min(l,a),min(b,h),.001)
      })
      if(invisible)continue
      const score=.514*at+.48*forward-.48*abs(r-(p.type==='case'?2.606:1.768))+min(.249,.082*len)
      if(score>top){top=score;pick={x,y,atX:X,atY:Y,z,dx,dy,sign:Math.sign(rx*dy-ry*dx)||1}}
    }
  }
  return pick
}
// Equipment on wheels often ends up well beyond the storage mark.
// Slide along the normal of its original bay until the nearest route
// would block. Require a clear, frontal sightline in the new position.
function rollOut(q,box,z){
  const v=q.outlet,body=q.blocks[box.block],origin={...body}
  const wall=[...v.walls,...q.blocks.filter(b=>b!==body)]
  const path=[[v.entry,42],...v.path,[v.mouth,v.b+2]]
  let best,score=Infinity
  const {x,y,nx,ny}=box
  for(let i=0;i<20;i++){
    const d=.113*i
    const a=origin.x+d*nx,b=origin.X+d*nx
    const c=origin.y+d*ny,e=origin.Y+d*ny
    if(i&&(a<v.l||b>v.r||c<v.a||e>v.b))break
    if(i&&wall.some(w=>!(w.z>1.732||a>w.X+.035||b<w.x-.035||c>w.Y+.035||e<w.y-.035)))break
    let clear=true
    for(let j=1;j<path.length;j++){
      const [u,v0]=path[j-1],[U,V]=path[j]
      if(hypot(max(0,min(u,U)-b,a-max(u,U)),max(0,min(v0,V)-e,c-max(v0,V)))<1.035)clear=false
    }
    if(!clear)break
    const shape={x:a,X:b,y:c,Y:e}
    Object.assign(body,shape)
    const spot=[x+(d+.502)*nx,y+(d+.502)*ny]
    const pose=clearView(q.outlet,q,box,z,spot)
    if(!pose)continue
    const dx=pose.x-spot[0],dy=pose.y-spot[1],range=hypot(dx,dy)
    const cost=abs(range-2.127)-.28*(dx*nx+dy*ny)/range
    if(cost<score){score=cost;best={pose,spot,shape,d}}
  }
  Object.assign(body,best?.shape||origin)
  if(best){box.x+=nx*best.d;box.y+=ny*best.d}
  return best
}

function awards(c,p){
  const q=c.crossing,casework=q.projects.find(a=>a.type==='case')
  if(!casework)return
  const {x,y,nx,ny}=casework
  const p1=clearView(q.inlet,q,casework,1.379,[x+nx*.329,y+ny*.329])
  if(!p1)return
  q.cabinet=p1
  const box=q.projects.find(a=>a.type==='box'&&!a.front)
  if(!box||p.weirdness<.046||field(p.seed)(416)>.43+.843*p.weirdness)return
  const base=.042+.185*(3+(box.seed>>>3)%3)+.147
  const z=base+.1207976
  const position=rollOut(q,box,z)
  if(!position)return
  const {spot,pose}=position
  // The number and empty felt ring in the case identify the loose cup
  // on the landing mat. Arrival provides the fob's independent origin.
  box.award=true;casework.vacant=true
  q.away={x:spot[0],y:spot[1],z,base,nx:box.nx,ny:box.ny}
  c.stops.push({...pose,type:'awayCup'})
}
// PE and the afternoon league share a gym. Test a passage through a
// partly drawn divider or between the upright and the first row of seats.
// In either case keep the entire ball lane free. The trip back looks
// diagonally under the net towards the registration mark on the ball.
export function schoolPractice(c,p,move,wall){
  const q=c.crossing
  if(!q||!q.equipment)return false
  const {sign,far,court}=c,r=field(p.seed^0x90f41474)
  const type=r(0),part=type<.271+.363*p.complexity
  const g=1.256+.416*r(3),late=r(4)<.328
  const occupied=part||r(6)>.205
  const nets=!part||r(7)<.553*p.density
  if(nets&&(!occupied||part||r(8)<.22+.56*p.density)){
    const x=sign*7.73
    q.screens.push({kind:'net',x,y:23.94,Y:34.06,h:2.197+.244*r(10),sag:.016+.024*r(11)})
  }
  if(part){
    const x=-sign*(7.736+.982*r(13))
    // The away echo has to see the rolling ball from behind the banks.
    // End the drawn leaf early enough for that diagonal, and leave the
    // undrawn folds gathered at the chalked boundary.
    const last=31.446+.638*r(15)
    const y=late?34.19+.595*r(16):21.512+7.346*r(17)
    const h=2.276+.672*r(18)
    const a=17.426,b=36.911
    const leaves=[[a,min(last,y-g),0]]
    if(y+g<last-.441)leaves.push([y+g,last,0])
    leaves.push([b-.762,b,1])
    q.screens.push({kind:'divide',x,y:a,Y:b,h,leaves,aperture:y,g,folds:18+floor(r(19)*11)})
    for(const [a,b,stack] of leaves){
      const d=stack?.176:.117
      wall(x-d,a,x+d,b,.064,h)
    }
    q.through={x,y,g}
    q.subtype=late?'curtain back':'curtain gap'
    court.route=3+(late?1:0)
  }else if(occupied){
    const x=-sign*7.73
    // At the last call the near upright must not cover the ball. Find
    // the ordinate of that sightline at the bronze socket and keep the
    // whole ball, including a small camera sway, on the outside of it.
    const f=(-7.73-far)/(c.ball.x*sign-4.8-far)
    const sight=39.21+f*(c.ball.y-39.21)
    if(abs(sight-34.06)<.316){
      c.ball.y+=(34.384+.117*r(27)-sight)/f
      c.stops.find(s=>s.type==='gym').atY=c.ball.y
    }
    const y=late?35.428+.384*r(20):21.684+.684*r(21)
    q.screens.push({kind:'net',x,y:23.94,Y:34.06,h:2.197+.244*r(10),sag:.022+.02*r(22)})
    q.through={x,y,g:abs(y-(late?34.06:23.94))-.124}
    q.subtype=late?'net back':'net end'
    court.route=5+(late?1:0)
  }else q.subtype='net spare'
  for(const s of q.screens){
    if(s.kind!=='net')continue
    q.blocks.push({x:s.x-.135,X:s.x+.135,y:s.y-.132,Y:s.Y+.132})
  }
  if(!q.through)return false
  const y=q.through.y
  if(y>29.9){
    move(-3.798,27.18,1.66)
    move(-4.82,y,1.775)
  }else move(-4.48,y,1.671)
  move(-11.48,y,y>34?1.087:1.961)
  if(y<29.61)move(far,y+4.421,2.218)
  return true
}

// A board is wider than its feet. Test the entire sprung face against
// the swept centreline and against the actual projection of another
// item before assigning it a place next to the vaulting box.
function stageBoards(c,p){
  const q=c.crossing,r=field(p.seed^0x417cb51)
  for(const [j,obj] of q.projects.entries()){
    if(obj.type!=='box'||p.density<.24||r(j+2)>.28+.451*p.clutter+.214*p.density)continue
    const v=obj.front?q.inlet:q.outlet
    const path=[[v.entry,obj.front?0:42],...v.path,[v.mouth,v.b+2]]
    const {nx,ny}=obj
    for(const s of [-1,1]){
      const foot=obj.award?-.114:.024,side=s*(1.241+r(26+j)*.128)
      const x=obj.x-ny*side+nx*foot,y=obj.y+nx*side+ny*foot
      const w=.636,depth=1.264
      const cx=x+.5*depth*nx,cy=y+.5*depth*ny,hx=.5*(nx?depth:w),hy=.5*(nx?w:depth)
      const a=cx-hx,b=cx+hx,u=cy-hy,h=cy+hy
      if(a<v.l+.018||b>v.r-.018||u<v.a+.018||h>v.b-.018)continue
      if([...v.walls,...q.blocks].some(w=>!(w.z>.256||a>w.X+.035||b<w.x-.035||u>w.Y+.035||h<w.y-.035)))continue
      let clear=true
      for(let i=1;i<path.length;i++){
        const [x0,y0]=path[i-1],[x1,y1]=path[i]
        if(hypot(max(0,min(x0,x1)-b,a-max(x0,x1)),max(0,min(y0,y1)-h,u-max(y0,y1)))<1.035)clear=false
      }
      if(!clear)continue
      q.projects.push({type:'spring',x,y,nx,ny,w,depth,front:obj.front,seed:obj.seed,block:q.blocks.length})
      q.blocks.push({x:a,y:u,X:b,Y:h,Z:.26})
      break
    }
  }
  if(p.density<.153||r(61)>.11+.664*p.density+.249*p.clutter)return
  const side=c.annex||q.inlet?.frontage==='end'||c.turn>11.524||r(62)<.817?-c.sign:c.sign
  const x=side*(13.814+1.93*r(65)),y=17.172+r(66)*.916
  const count=2+floor(3.88*p.density+.764*r(68))
  const t={type:'mats',x,y,nx:0,ny:1,w:2.368,depth:1.398,count,seed:floor(4294967296*r(67)),block:q.blocks.length}
  q.projects.push(t)
  q.blocks.push({x:x-.5*t.w,X:x+.5*t.w,y,Y:y+t.depth,Z:.256+count*.136})
}

// Later contracts replaced the full-width observation band with shorter
// runs on block piers. Keep the physical sill, jambs, sight glass and
// acoustic aperture in the same local coordinate system as the court.
function sightGlass(p){
  const r=field(p.seed^0x293bf61)
  if(r(0)>=.265+.588*p.complexity)return
  const turn=8.996+r(2)*4.829
  const panes=[],notices=[]
  const bottom=.998+.236*r(3),top=2.14+.213*r(4)
  const left=-10.7+7.86*r(1),right=turn-1.51
  const closed=r(5)<.131&&p.weirdness>.4
  if(closed){
    for(let i=0;i<3;i++)notices.push({x:turn-5.51-i*.984,art:[1,0,2][i]})
  }else{
    const n=1+floor(.867+2.439*p.complexity*r(6))
    const pier=min(.874+.927*r(7),(right-left)*.534/n)
    const w=right-left-(n-1)*pier
    const weight=Array.from({length:n},(_,i)=>.562+r(i+9)*.739)
    const sum=weight.reduce((a,b)=>a+b,0)
    let x=left
    for(let i=0;i<n;i++){
      const X=i===n-1?right:x+w*weight[i]/sum
      panes.push({left:x,right:X,bottom,top})
      if(i<n-1&&pier>.907)notices.push({x:X+pier*.5,art:i%2?0:1})
      x=X+pier
    }
    if(!notices.length)notices.push({x:left-.892,art:1})
  }
  return {turn,panes,notices}
}

