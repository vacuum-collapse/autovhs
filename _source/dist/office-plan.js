// Later alterations to the same 24 m floor. The public route, who has
// access through each wall and the work done on either side go together.
// Each plan has its own circulation pattern, including the unfilmed bays.
import {leaseGrid,houseAxis,spans,leasePassage,jointKey} from './lease.js'
import {serviceReturn,repeatedOpening} from './office-alterations.js'
import {random} from './plan.js'
const {abs,min,max,round,floor,sign}=Math
const pick=(r,items)=>items[floor(r()*items.length)]
const drawings={
  islands:['islands','typing','arcade','counter'],
  dogleg:['passage','suites','ranges','islands'],
  reception:['counter','counter','passage','typing'],
  archive:['ranges','ranges','suites','islands'],
  switchback:['ranges','ranges','islands','passage'],
  columns:['arcade','arcade','typing','islands'],
  narrow:['passage','suites','islands','ranges'],
  offices:['typing','typing','passage','suites'],
  gallery:['suites','arcade','counter','ranges'],
  blind:['islands','ranges','passage','suites']
}

// Enclosed islands cut off the view through an open floor. A corridor
// seen earlier may belong to a second, incompatible set of offices.
function islands(p){
  const {nx,r,lo,hi,go,leave,start,profile}=p
  const islands=[]
  const n=2+round(r()+profile.complexity*2.35)
  for(let k=0;k<n;k++){
    const i=1+floor(r()*(nx-2)),j=lo+1+floor(r()*(hi-lo-1))
    islands.push([i,j,min(nx-1,i+floor(r()*1.8)),min(hi,j+floor(r()*1.82))])
  }
  for(const c of p.cells){
    c.block=islands.findIndex(([l,b,h,t])=>c.i>=l&&c.i<=h&&c.j>=b&&c.j<=t)
    if(c.block>=0)c.use=c.block%2?'minutes':'meeting'
  }
  const i=start.i<nx/2?nx-1:0
  const j=lo+1+floor(r()*(hi-lo-2))
  // Cross in front, between, or behind the closed rooms. The corridor
  // leading away from a wrong turn sometimes passes both of its doors.
  go(start.i,j);go(i,j)
  if(hi-j>1&&r()<.59){
    go(i,hi);go(i===0?1:nx-2,hi);go(i===0?1:nx-2,j+1)
  }else if(j>lo&&r()<.52)go(i,j-1)
  leave()
  return (a,b)=>{
    if(a.block!==b.block)return r()<.14?'blind':'solid'
    if(a.block>=0)return r()<.32?'door':'open'
    return r()<.76?'open':r()<.66?'solid':'door'
  }
}

// A long passage with doors interleaved with borrowed light. Decide
// which suite to enter before deciding where to put the second door.
// A return from the same opening needs a different approach from a
// walk through to the parallel passage.
function passage(p){
  const {nx,r,lo,hi,go,leave,start,kind}=p
  const i=max(1,min(nx-2,start.i)),j=i>1&&(i===nx-2||r()<.5)?i-1:i+1
  const k=lo+1+floor((hi-lo-1)*r())
  const back=kind==='switchback'||kind==='blind'&&r()<.72
  const last=back?i:j
  const end=back?max(lo,k-1-floor((k-lo)*r())):hi
  go(i,lo);go(i,k);go(j,k)
  if(back){go(j,end);go(i,end)}
  else if(k<hi-1&&r()<.42){
    const other=2*j-i
    go(other,k);go(other,k+1);go(j,k+1)
  }
  go(last,hi);leave()
  for(const c of p.cells){
    if(c.i===i||c.i===j&&c.j>=min(k,end)&&c.j<=max(k,end))c.use='passage'
    else if(r()<.74)c.use=pick(r,['typing','typing','minutes','meeting'])
  }
  const glazing=.21+.48*r()
  return (a,b,q)=>{
    const main=a.use==='passage',next=b.use==='passage'
    if(main&&next&&!q.vertical)return r()<.25?'beam':'open'
    if(main||next){
      if(a.j===lo||a.j===hi)return r()<.49?'door':'open'
      if(r()<glazing)return 'blind'
      return r()<.61?'door':r()<.48?'counter':'solid'
    }
    return r()<.52?'door':r()<.34?'open':'solid'
  }
}

// Several rows of long, parallel records ranges. Break the walls at
// different cross aisles, then leave a walk from one end to the other.
// The transverse version instead moves through a series of deep rooms.
function ranges(p){
  const {nx,r,lo,hi,go,leave,start,kind,profile}=p
  const across=r()<.372
  const split=lo+1+floor((hi-lo-1)*r())
  const back=kind==='switchback'||kind==='blind'||r()<.4+.39*profile.complexity
  const direction=start.i<nx/2?1:-1
  const origin=direction>0?min(nx-3,start.i):max(2,start.i)
  const far=direction>0?nx-1:0
  const first=origin+direction*(1+floor(r()*(abs(far-origin)-1)))
  const last=first+direction*(1+floor(r()*abs(far-first)))
  if(across){
    go(start.i,lo+1);go(far,lo+1)
    if(back){go(far,lo);go(first,lo)}
    go(back?first:far,split+1);go(origin,split+1)
    if(hi>split+1){go(origin,hi);go(last,hi)}
  }else{
    go(origin,lo)
    go(origin,back?hi:split);go(first,back?hi:split)
    go(first,back?(split>lo+1&&r()<.6?split-1:lo):hi)
    go(last,p.current().j);go(last,hi)
  }
  leave()
  for(const c of p.cells)if(c.j>lo&&c.j<hi)c.use='records'
  return (a,b,q)=>{
    if(q.vertical===across)return r()<.83?'open':'beam'
    const outer=across?a.i===0||a.i===nx-1:a.j<=lo||a.j===hi
    if(outer)return r()<.718?'open':'beam'
    if((!across&&a.j===split||across&&a.i===first)&&r()<.54)return 'door'
    return r()<.11?'counter':'solid'
  }
}

// An enclosed public counter with staff entrances. A walk can go
// directly round either end, or come back to the same window and then
// pass through to the clerks' side of the glass.
function counter(p){
  const {nx,r,lo,hi,go,leave,start,profile}=p
  const w=nx>=5&&r()<.66?2:1,d=hi-lo>3&&r()<.69?2:1
  const left=1+floor(r()*(nx-w-1)),right=left+w-1
  const front=lo+1+floor(r()*(hi-lo-d)),back=front+d-1
  const opening=max(left,min(right,start.i))
  const a=r()<.5?left-1:right+1,b=a===left-1?right+1:left-1
  const loop=r()<.21+.53*profile.weirdness
  go(start.i,front-1);go(opening,front-1)
  go(a,front-1);go(a,back+1)
  if(loop){
    go(b,back+1);go(b,front-1);go(opening,front-1)
    go(opening,back+1)
  }else if(r()<.54)go(b,back+1)
  leave()
  for(const c of p.cells){
    c.staff=c.i>=left&&c.i<=right&&c.j>=front&&c.j<=back
    if(c.staff)c.use='typing'
    else if(c.i>=left-1&&c.i<=right+1&&c.j>=front-1&&c.j<=back+1)
      c.use=r()<.28?'cash':'queue'
  }
  return (a,b,q)=>{
    if(a.staff&&b.staff)return 'open'
    if(a.staff||b.staff){
      if(!q.vertical&&a.i===opening&&a.j===back)return 'door'
      return r()<.917?'counter':'solid'
    }
    if(a.use&&b.use)return r()<.21?'beam':'open'
    return r()<.51?'door':r()<.49?'open':r()<.53?'blind':'solid'
  }
}

// Open plan with banks of machines or a clear floor beneath deep beams.
// Cut between the ranks, passing from one work island to another. The
// order of the aisles and the positions of the cross lanes both vary.
function ranks(p,arcade){
  const {nx,lo,hi,r,go,leave,start,profile}=p
  const rows=r()<.52,phase=r()<.5?1:0
  const walk=[lo+floor(r()*2),hi-floor(r()*2)]
  if(hi-lo>3&&r()<.32+.59*profile.complexity)walk.splice(1,0,lo+2)
  let i=start.i
  for(const row of new Set(walk)){
    const choices=p.cells.slice(0,nx).filter(a=>abs(a.i-i)>1)
    go(i,row);i=pick(r,choices).i;go(i,row)
  }
  if(r()<.33&&p.current().j>lo+1)go(i,p.current().j-1)
  leave()
  const main=r()<.8?'typing':'training'
  for(const c of p.cells){
    if((rows?c.i:c.j)%2===phase)c.use=arcade?'passage':main
    else if(!arcade)c.use=r()<.63?main:'minutes'
  }
  return (a,b,q)=>{
    const side=rows?a.j===lo||a.j===hi:a.i===0||a.i===nx-1
    if(q.vertical!==rows){
      if(side&&r()<.62)return r()<.4?'blind':'door'
      return arcade||r()<.46?'open':'screen'
    }
    if(arcade)return (rows?a.i:a.j)%2===phase||r()<.3?'beam':'open'
    return side&&r()<.38?'solid':r()<.81?'screen':'open'
  }
}

// Align several doors, sometimes leaving the axis to approach a room
// from the side. The non-public end can have a second, shorter enfilade.
function suites(p){
  const {nx,lo,hi,r,start,go,leave}=p
  const spine=max(1,min(nx-2,start.i))
  const other=spine<nx/2?spine+1:spine-1
  const at=lo+1+floor(r()*(hi-lo-1))
  go(spine,lo);go(spine,at)
  if(r()<.76){
    go(other,at)
    if(r()<.48){go(other,hi);go(spine,hi)}
    else{go(other,at+1);go(spine,at+1)}
  }
  go(spine,hi);leave()
  for(const c of p.cells){
    if(c.i===spine)c.use=pick(r,['meeting','minutes','training','queue'])
    else if(c.i===other)c.use='typing'
  }
  return (a,b,q)=>{
    if(!q.vertical&&(a.i===spine||a.i===other))return 'door'
    if(q.vertical&&a.j===at)return r()<.5?'open':'door'
    return r()<.31?'door':r()<.21?'open':r()<.36?'blind':'solid'
  }
}

// On a subdivided floor the wall map comes first. Cut one whole
// holding in two, leave a connection and repeat on each side. The
// survey then follows the openings that survived the subdivision.
function subdivision(p){
  const {nx,lo,hi,go,current,cells,edges,joints,r,profile,x}=p
  const {complexity}=profile
  function cut(left,right,front,back){
    const w=right-left,d=back-front
    if(w*d===1||w*d<2+(1-complexity)*4.76+r()*1.42){
      const use=pick(r,['passage','passage','passage','typing','meeting',null])
      for(let j=front;j<back;j++)for(let i=left;i<right;i++)cells[i+nx*j].use=use
      return
    }
    const vertical=d===1||w>1&&w*(.61+.82*r())>d
    const pos=vertical?left+1+floor(r()*(w-1)):front+1+floor(r()*(d-1))
    const line=edges.filter(q=>{
      if(q.vertical!==vertical)return false
      const {i,j}=cells[q.b]
      return vertical?i===pos&&j>=front&&j<back:j===pos&&i>=left&&i<right
    })
    const first=floor(r()*line.length)
    const another=line.length>=4&&r()<.61-.38*complexity
    const last=another?(first+floor(line.length*.5))%line.length:first
    for(const [k,q] of line.entries()){
      if(k===first||k===last){
        // A length of wall is missing from one end. Even when the
        // lintel is gone, leave the short return on the other side.
        q.partition=r()<.273?'open':'door'
        if(q.partition==='door'&&r()<.77)q.notch=r()<.5?-1:1
      }else q.partition=r()<.86?'solid':r()<.69?'blind':'screen'
    }
    if(vertical){cut(left,pos,front,back);cut(pos,right,front,back)}
    else{cut(left,right,front,pos);cut(left,right,pos,back)}
  }
  cut(0,nx,lo,hi+1)
  const from=current().id,previous=new Map([[from,null]]),queue=[from]
  const style=q=>q.partition||'open'
  for(const id of queue){
    for(const b of cells[id].adj){
      if(previous.has(b)||b<lo*nx)continue
      const form=style(joints.get(jointKey(id,b)))
      if(form!=='open'&&form!=='door')continue
      previous.set(b,id)
      queue.push(b)
    }
  }
  const target=hi-lo+2.7+6.53*complexity
  let choice,score=-Infinity
  for(const q of cells.slice(-nx)){
    if(abs(x[q.i])>6.38||!previous.has(q.id))continue
    const line=[]
    for(let id=q.id;id!==from;id=previous.get(id))line.push(id)
    const value=r()*4.81-abs(line.length-target)
    if(value>score){score=value;choice=line}
  }
  for(const id of choice.reverse())go(cells[id].i,cells[id].j)
  return (a,b,q)=>style(q)
}

// An aisle ending on an outside wall can have a way back through
// the bay beside it. Prefer rejoining farther along the survey. Keep
// deliberate blind alleys and avoid bays visited elsewhere on the walk.
function returnAisle(route,cells,nx,lo,kind,profile){
  const r=random(profile.seed^0x2d04cbd7)
  if(kind==='blind'||kind==='switchback'||r()>.891-.27*profile.weirdness)return
  for(let i=1;i<route.length-1;i++){
    if(route[i-1]!==route[i+1])continue
    const delta=route[i+1]-route[i],stride=abs(delta)===1?nx:1
    let n=1
    while(i>n&&route[i+n+1]-route[i+n]===delta&&route[i-n-1]===route[i+n+1])n++
    const options=[]
    for(const step of [stride,-stride]){
      const line=route.slice(i,i+n+1).map(a=>a+step)
      const merge=line.at(-1)===route[i+n+1]
      if(!merge&&route.length>19)continue
      if(line.some((b,k)=>!cells[route[i+k]].adj.includes(b)||b<lo*nx||
          ((k<n||!merge)&&route.includes(b))))continue
      if(!merge)line.push(route[i+n])
      options.push({line,merge})
    }
    if(!options.length)continue
    const {line,merge}=options.find(a=>a.merge)||pick(r,options)
    route.splice(i+1,n+Number(merge),...line)
    return
  }
}

// Keep the camera on a genuine line of sight down each rank. Omit
// redundant intermediate nodes on straight runs, allowing a look or a
// sidestep on the way. A blind aisle ends just short of the far wall.
function survey(g,x,y,r){
  const {cells,route,entry,exit,depth}=g
  const marks=[{x:entry,y:0}]
  let fromX=0,fromY=1
  for(const [k,id] of route.entries()){
    const a=cells[id],b=cells[route[k+1]]
    const dx=b?b.i-a.i:0,dy=b?b.j-a.j:1
    if(fromX!==dx||fromY!==dy){
      const turn=fromX===-dx&&fromY===-dy
      const u=turn&&dx?a.x-dx*(.5*a.w-1.19):x[a.i]
      const v=turn&&dy?a.y-dy*(.5*a.d-1.19):y[a.j]
      marks.push({x:u,y:v,radius:turn?.59:1.04+.72*r()})
    }
    fromX=dx;fromY=dy
  }
  marks.push({x:exit,y:depth})
  return marks
}

export function officePlate(kind,entry,profile,r){
  const {complexity,scale}=profile
  const list=drawings[kind]
  const roll=r()
  const use=roll<.31*profile.consistency&&profile.edition!=null?list[profile.edition]:pick(r,list)
  const divided=roll>1-({islands:.35,blind:.27,switchback:.27,dogleg:.221,narrow:.173}[kind]??.112)
  const scheme=divided?'subdivision':use
  const low=kind==='narrow'
  const across=divided?4+round(1.94*complexity+1.32*r()):5+round(.96*complexity+.71*r()+(scheme==='ranges'?.44:0))
  const long=5+round(divided?1.64*complexity+1.22*r():complexity*.97+r()*.92)
  const xs=houseAxis(12,across,entry,r,low)
  const front=low?8.21+1.66*r():0
  const rows=long-Number(low)
  const depth=1.2*round((front+rows*(4.08+1.62*scale)+1.2*r())/1.2)
  const ys=spans(front,depth,rows,r,2.38,3.54)
  if(low)ys.unshift(0)
  const startIndex=max(0,min(xs.length-2,xs.findIndex(q=>q>entry)-1))
  if(scheme==='passage'){
    // Reclaimed filing room. The lost width from the central passage
    // turns up in the back offices, even where nobody walks through them.
    const lane=max(1,min(xs.length-3,startIndex))
    const center=lane===startIndex?entry:(xs[lane]+xs[lane+1])*.5
    const radius=1.33+.317*r()
    xs[lane]=max(xs[lane],center-radius)
    xs[lane+1]=min(xs[lane+1],center+radius)
  }
  const grid=leaseGrid(xs,ys)
  const {cells,edges,nx,ny}=grid
  const x=cells.slice(0,nx).map(c=>c.x+(r()-.5)*(c.w-3.1)*.52)
  const y=ys.slice(1).map((_,i)=>cells[i*nx].y+(r()-.5)*(cells[i*nx].d-3.4)*.43)
  x[startIndex]=entry
  const lo=Number(low),hi=ny-1
  const start=cells[startIndex],route=[startIndex]
  const current=()=>cells[route.at(-1)]
  const go=(i,j)=>{
    const a=current()
    if(i!==a.i&&j!==a.j)throw Error('Office walk crosses a partition corner')
    const step=i===a.i?nx*sign(j-a.j):sign(i-a.i)
    while(route.at(-1)!==i+nx*j)route.push(route.at(-1)+step)
  }
  const leave=()=>{
    const options=cells.slice(0,nx).filter(a=>abs(x[a.i])<=6.38)
    const here=current()
    const nearby=options.filter(a=>abs(a.i-here.i)<=1)
    const goal=pick(r,nearby.length&&r()<.57?nearby:options)
    const row=min(hi,here.j+floor(r()*(hi-here.j+1)))
    go(here.i,row);go(goal.i,row);go(goal.i,hi)
  }
  const p={...grid,x,kind,r,profile,lo,hi,start,current,go,leave}
  go(start.i,lo)
  const style={islands,passage,ranges,counter,suites,subdivision,typing:ranks,arcade:p=>ranks(p,true)}[scheme](p)
  const exit=x[current().i],door=1.95+.63*r()
  if(['islands','arcade','typing','ranges'].includes(scheme))returnAisle(route,cells,nx,lo,kind,profile)
  const seen=new Set(route)
  for(let i=1;i<route.length;i++)grid.joints.get(jointKey(route[i-1],route[i])).walked=true
  // First establish the structural intent, then connect any remaining
  // islands with actual doors. Prefer solid partitions to moving a hatch.
  const owner=cells.map(c=>c.id)
  const root=i=>{while(owner[i]!==i)i=owner[i];return i}
  function connect(q,form){
    owner[root(q.b)]=root(q.a)
    q.form=form;q.open=true
  }
  const closed=[]
  for(const q of edges){
    const a=cells[q.a],b=cells[q.b]
    let form=style(a,b,q)
    // The entrance tunnel occupies the first bay right up to its two
    // cheek walls. The next room on each side opens from the back.
    if(low&&a.j===0){
      if(q.vertical&&(a.i===start.i||b.i===start.i)){
        q.form='solid'
        continue
      }
      if(!q.vertical)form=a.i===start.i||form==='open'?'open':'door'
    }
    if(q.walked&&form!=='beam'&&form!=='open')form=form==='screen'?'open':'door'
    if(form==='open'||form==='beam'||form==='door')connect(q,form)
    else{
      q.form=form
      q.rank=r()+(form==='solid'?0:form==='counter'?2:1)
      closed.push(q)
    }
  }
  for(const q of closed.sort((a,b)=>a.rank-b.rank)){
    if(root(q.a)!==root(q.b))connect(q,q.form==='screen'?'open':'door')
  }
  const narrow=1.684+.216*r(),wide=2.12+.39*r(),beam=2.228+.217*r()
  const frontHeight=1.028+.323*r(),height=2.093+.201*r(),sill=1.027+.208*r()
  for(const q of edges){
    const {form,vertical,L,R}=q,a=cells[q.a]
    q.next=seen.has(q.a)||seen.has(q.b)
    q.thick=form==='screen'?.132:form==='beam'?.304:scheme==='ranges'?.212:.168
    q.beam=form==='beam';q.full=form==='open'||q.beam
    q.hatch=form==='counter'
    if(form==='blind')q.sill=sill
    if(form==='screen')q.screen=frontHeight
    q.head=q.beam?beam:q.hatch||q.sill?height:form==='door'?2.128+.187*r():0
    const axis=vertical?y[a.j]:x[a.i]
    const opening=q.hatch||q.sill?2.36+r()*1.21:
      scheme==='suites'||scheme==='arcade'||r()<.24?wide:narrow
    q.center=q.walked&&!q.full?axis:(L+R)*.5
    q.width=min(opening,2*min(q.center-L,R-q.center)-.831)
    if(q.notch){
      const a=q.notch<0?L:q.center-q.width*.5
      const b=q.notch>0?R:q.center+q.width*.5
      q.center=(a+b)*.5;q.width=b-a;q.head=0
    }
    q.x=vertical?q.at:q.center
    q.y=vertical?q.center:q.at
  }
  const posts=[]
  const diameter=.544+.34*r(),drums=r()<.64
  for(let j=1;j<ny;j++)for(let i=1;i<nx;i++){
    const a=i-1+(j-1)*nx
    const links=[[a,a+1],[a,a+nx],[a+nx,a+nx+1],[a+1,a+nx+1]].map(pair=>grid.joints.get(jointKey(...pair)))
    const degree=links.filter(q=>!q.full).length
    const exposed=!degree,structural=links.some(q=>q.beam)
    if(exposed&&!structural&&scheme!=='arcade'&&r()>.277)continue
    const size=exposed?diameter:structural?.41:scheme==='ranges'?.315:.271
    const round=exposed&&(scheme==='arcade'?drums:r()<.46)
    posts.push({x:xs[i],y:ys[j],size,round,degree})
  }
  const plan={...grid,scheme,kind,xs,ys,posts,route,entry,exit,door,depth,uses:cells.map(q=>q.use||null)}
  if(seen.size<route.length){
    const k=route.findIndex((a,k)=>route.indexOf(a)!==k)
    const index=route.indexOf(route[k])
    plan.revisited={index,a:route[index],b:route[index+1],end:route[k-1]}
  }
  plan.marks=survey(plan,x,y,r)
  if(!repeatedOpening(plan,x,y,profile))serviceReturn(plan,profile,r)
  return plan
}

export function officePassage(kind,entry,profile,r){
  return leasePassage(kind,entry,profile,r,officePlate(kind,entry,profile,r))
}
