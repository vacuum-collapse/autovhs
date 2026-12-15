// A floor plate is let and subdivided many times. The column grid
// survives. Leases leave traces as odd widths, paired openings, through
// counters and doors between rooms that used to be the same room.
// The route is selected on the adjacency graph before adding furniture.
import {lineReturn} from './office-alterations.js'
const {abs,min,max,round,floor,hypot}=Math
function shuffled(a,r){
  for(let n=a.length-1;n>0;n--){
    const k=floor(r()*(n+1)),p=a[n]
    a[n]=a[k];a[k]=p
  }
  return a
}
const clamp=(x,a,b)=>max(a,min(x,b))
export function spans(lo,hi,n,r,amount,small){
  const weights=Array.from({length:n},()=>.48+amount*r())
  let length=hi-lo-small*n
  if(length<0){small=(hi-lo)/n;length=0}
  const total=weights.reduce((a,b)=>a+b,0)
  let sum=lo
  const cuts=[lo]
  for(let i=0;i<n-1;i++){
    sum+=small+length*weights[i]/total
    // A module of 50 mm belongs to the partition subcontractor.
    cuts.push(round(sum*20)/20)
  }
  cuts.push(hi)
  return cuts
}

// Keep a real width on both sides of the incoming connection. One
// very short outside bay can be absorbed into the approach room.
export function houseAxis(width,n,entry,r,narrow){
  const a=spans(-width,width,n,r,1.81,3.349)
  const edge=narrow?2.12:1.756
  for(let i=1;i<a.length-1;i++)if(abs(a[i]-entry)<edge){
    const left=entry-edge-a[i-1],right=a[i+1]-entry-edge
    if(max(left,right)<3.22){a.splice(i,1);break}
    a[i]=entry+(right>left?edge:-edge)
    break
  }
  return a
}

// Find a family of candidate walks. Backtracking is bounded and the
// straight path is always available. Rank the *whole* route rather than
// pulling each successive step towards the nearest exit.
function chooseWalk(cells,nx,ny,start,goal,desired,style,r){
  let best=-Infinity,result
  for(let trial=0;trial<34;trial++){
    const list=[start],seen=new Set(list)
    let turns=0,reverse=0,widest=0,last,drift=0
    while(list.length<=desired+4){
      const a=list.at(-1),here=cells[a]
      if(a===goal)break
      let next=-1,high=-Infinity
      for(const b of here.adj)if(!seen.has(b)){
        if(style.neck&&a===start&&b!==a+nx)continue
        const q=cells[b],delta=b-a
        const left=abs(q.i-cells[goal].i)+abs(q.j-ny+1)
        const vertical=abs(delta)===nx
        const short=trial<3||left+list.length>=desired
        const turn=last!==undefined&&last!==delta
        let score=r()*2.38
        score-=left*(short?3.5:.339)
        if(!short){
          score+=turn?style.bend:.048
          if(delta===-nx)score+=style.return*(reverse?.18:1)
          if(!vertical)score+=style.side
          if(b===goal&&list.length<desired-1)score-=3.57
        }
        if(score>high){high=score;next=b}
      }
      if(next<0)break
      const delta=next-a
      if(delta===-nx)reverse++
      if(last!==undefined&&last!==delta)turns++
      if(abs(delta)===1)drift++
      widest=max(widest,abs(cells[next].i-cells[start].i))
      last=delta;list.push(next);seen.add(next)
    }
    if(list.at(-1)!==goal)continue
    const value=r()*1.74-abs(desired-list.length)+.31*widest+
      style.return*min(reverse,2)+.18*style.bend*turns+.11*drift
    if(value>best){best=value;result=list}
  }
  if(result)return result
  result=[start]
  while(cells[result.at(-1)].j<ny-1)result.push(result.at(-1)+nx)
  while(result.at(-1)!==goal)result.push(result.at(-1)+Math.sign(goal-result.at(-1)))
  return result
}

function character(kind){
  // Fraction of demountable partitions retained, tendency to turn
  // a corner, return down another passage and cross the floor.
  const data={
    columns:[.09,.1,.0,.41],archive:[.69,.13,.8,.357],
    offices:[.821,.96,.43,.63],dogleg:[.718,.58,.41,.81],
    islands:[.418,.628,.52,.33],switchback:[.86,.13,2.638,.42],
    narrow:[.908,.5,.13,.59],blind:[.781,.49,1.43,.44],
    gallery:[.446,.03,.199,.39],reception:[.632,.39,.256,.52],
    maze:[.79,.673,1.27,.64]
  }
  const [closure,bend,back,side]=data[kind]||data.offices
  return {closure,bend,return:back,side}
}
export const jointKey=(a,b)=>min(a,b)*512+max(a,b)
// The same joint addresses are used for corridors, sales counters,
// shutters, finish carpentry and the station reservations.
export function leaseGrid(xs,ys){
  const nx=xs.length-1,ny=ys.length-1
  const cells=[],joints=new Map(),edges=[]
  const make=(a,b)=>{
    const vertical=b===a+1
    const c=cells[a],j=c.j,i=c.i
    const L=vertical?ys[j]:xs[i],R=vertical?ys[j+1]:xs[i+1]
    const at=vertical?xs[i+1]:ys[j+1]
    const joint={a,b,vertical,L,R,at,key:jointKey(a,b)}
    cells[a].adj.push(b);cells[b].adj.push(a)
    edges.push(joint);joints.set(joint.key,joint)
  }
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const w=xs[i+1]-xs[i],d=ys[j+1]-ys[j]
    const x=xs[i]+w*.5,y=ys[j]+d*.5
    const id=cells.length
    cells.push({id,i,j,w,d,x,y,adj:[]})
    if(i)make(id-1,id)
    if(j)make(id-nx,id)
  }
  return {nx,ny,cells,edges,joints}
}
export function newLease({kind,r,entry,profile:p,width=12,maxDepth}){
  const style=character(kind),grand=kind==='maze',isLow=kind==='narrow'
  style.neck=isLow
  const pillars=kind==='columns',files=kind==='archive',show=kind==='gallery'
  const extent=grand?1.57:1
  const across=round(extent*(3.46+1.39*r()+1.274*p.complexity)+(pillars||files?.81:0))
  const long=round(extent*(3.5+1.34*r()+1.513*p.complexity)+(pillars?1.52:0))
  const xs=houseAxis(width,across,entry,r,isLow)
  const depth=maxDepth||1.2*round((long*(4.176+1.723*p.scale)+r()*1.973+(isLow?3.39:0))/1.2)
  const ys=isLow?[0,...spans(8.11+1.77*r(),depth,long-1,r,1.73,3.47)]:spans(0,depth,long,r,1.63,3.663)
  const {nx,ny,cells,edges,joints}=leaseGrid(xs,ys)
  const start=max(0,min(nx-1,xs.findIndex(x=>x>entry)-1))
  const last=shuffled(cells.slice(-nx).filter(q=>abs(q.x)<6.473),r)
  const goal=(last.find(q=>q.i!==start)||last[0]||cells.at(-1)).id
  const goalCell=cells[goal]
  const exit=clamp(goalCell.x+(r()-.5)*(goalCell.w-3.1)*.753,-6.539,6.539)
  const door=1.849+1.037*r()
  const distance=ny+abs(start-goalCell.i)
  const desired=distance+2*round((.209+1.989*p.complexity+1.379*r())*(grand?2:.93)+
    (kind==='switchback'?.74:0))
  let route=chooseWalk(cells,nx,ny,start,goal,desired,style,r)
  let revisited
  if(!isLow&&r()<.071+.337*p.weirdness+(kind==='blind'?.465:grand?.36:0)){
    const pool=shuffled(route.slice(2,-2),r)
    for(const a of pool){
      const b=cells[a].adj.find(n=>!route.includes(n))
      if(b==null)continue
      const k=route.indexOf(a)
      const more=cells[b].adj.find(n=>n!==a&&!route.includes(n))
      const spur=more!=null&&grand&&r()<.4?[b,more,b,a]:[b,a]
      route.splice(k+1,0,...spur)
      revisited={a,b,index:k,end:spur.at(-2)}
      break
    }
  }
  // Connections outside the filmed route form a spanning tree with
  // occasional short circuits and deep sightlines into adjacent wings.
  const parents=cells.map(q=>q.id)
  function root(i){
    while(parents[i]!==i)i=parents[i]
    return i
  }
  function connect(edge){
    const a=root(edge.a),b=root(edge.b)
    parents[a]=b;edge.open=true
  }
  for(let i=1;i<route.length;i++){
    const edge=joints.get(jointKey(route[i-1],route[i]))
    edge.walked=true;connect(edge)
  }
  const selected=new Set(route)
  const broad=1.-style.closure
  for(const a of shuffled([...edges],r)){
    const {L,R,vertical,at}=a
    if(!a.open&&(root(a.a)!==root(a.b)||r()<.132+.673*broad))connect(a)
    const rx=R-L
    const huge=show||pillars
    const width=clamp((huge?2.948:1.58)+r()*(files?.696:1.361)+(grand?.15:0),1.534,rx-.866)
    const center=isLow&&a.a===start&&a.b===start+nx?entry:.5*(R+L)+(r()-.5)*(rx-width-.733)*.911
    a.center=center;a.x=vertical?at:center;a.y=vertical?center:at
    a.width=width
    a.thick=files&&vertical?.369:.119+.127*r()
    const closed=style.closure+.17*(p.complexity-.5)
    a.full=a.open&&(r()>closed||rx<2.752||isLow&&a.a===start&&a.b===start+nx)
    a.head=a.open&&!a.full&&r()<.494+.169*p.age?2.054+.466*r():0
    a.hatch=!a.open&&(kind==='reception'&&r()<.452||r()<.047)
    a.next=selected.has(a.a)||selected.has(a.b)
    if(a.hatch)a.head=1.969+.19*r()
  }
  const posts=[]
  for(let i=1;i<nx;i++)for(let j=1;j<ny;j++){
    const a=i-1+(j-1)*nx
    const links=[[a,a+1],[a,a+nx],[a+nx,a+nx+1],[a+1,a+nx+1]]
    const degree=links.map(pair=>joints.get(jointKey(...pair))).filter(e=>!e.full).length
    if(!degree&&r()>(pillars?.947:show?.534:.319))continue
    const size=degree?(files?.47:.289+.213*r()):.537+.538*r()
    const round=!degree&&r()<.568
    posts.push({x:xs[i],y:ys[j],size,round,degree})
  }
  return {kind,xs,ys,nx,ny,depth,cells,edges,posts,route,revisited,entry,exit,door}
}

// Position the eye through each portal before choosing a point in the
// next room. Unpartitioned bays can be cut diagonally. A narrow portal
// gets a straight approach and enough floor for the opposite shoulder.
export function leaseWalk(plan,r){
  const {kind,route,cells,edges,entry,exit,depth}=plan
  const lookup=new Map(edges.map(a=>[a.key,a]))
  const marks=[]
  const node=(x,y,radius,room)=>{
    const prev=marks.at(-1)
    if(!prev||hypot(prev.x-x,prev.y-y)>.119)marks.push({x,y,radius,room})
  }
  node(entry,0,.49,route[0])
  let previous
  for(let i=0;i<route.length;i++){
    const id=route[i],here=cells[id]
    const next=i<route.length-1?cells[route[i+1]]:null
    const edge=next?lookup.get(jointKey(id,next.id)):null
    const dx=edge?next.i-here.i:0,dy=edge?next.j-here.j:1
    const x=edge?.x??exit,y=edge?.y??depth
    let h=here.x+(r()-.5)*(here.w-2.67)*.438
    let v=here.y+(r()-.5)*(here.d-2.67)*.472
    if(!i){h=entry;v=kind==='narrow'?here.d-1.42:min(v,2.63)}
    if(!next){h=exit;v=depth-min(2.62,here.d*.527)}
    const straight=previous&&previous.dx===dx&&previous.dy===dy
    const reverse=previous&&previous.dx===-dx&&previous.dy===-dy
    if(straight&&r()<.59){
      if(dx)v=.5*(previous.y+y)
      else h=.5*(previous.x+x)
    }
    if(reverse){
      // Take one last step off the grid towards the unmarked wall.
      if(dx)h=here.x-dx*(here.w*.5-1.177)
      else v=here.y-dy*(here.d*.5-1.177)
    }
    node(h,v,reverse?.611:1.164+r()*.937,id)
    if(edge){
      if(!edge.full){
        const setback=.648+.291*r()
        node(x-dx*setback,y-dy*setback,.789,id)
        node(x+dx*setback,y+dy*setback,.792,next.id)
      }else node(x,y,1.626,id)
      previous={x,y,dx,dy}
    }
  }
  node(exit,depth,.49,route.at(-1))
  return marks
}

// Posts own their corners. A partition terminates at the flange of
// the post, avoiding coplanar faces at T joints. Use the same jamb
// widths for the physical reservations and the finish carpenter.
export function leaseSpaces(plan,r,ceiling=2.76){
  const {kind,edges,posts,depth,entry,cells,route}=plan
  const sockets=new Map(),walls=[],trims=[],joinery=[]
  const part=(x,y,X,Y,z,Z,attributes)=>{
    if(X-x<.001||Y-y<.001||Z-z<.001)return
    const b={x,y,z,X,Y,Z,...attributes}
    walls.push(b)
    return b
  }
  for(const a of posts){
    const {x,y,round,size}=a,w=size*.5
    sockets.set(x+':'+y,w)
    part(x-w,y-w,x+w,y+w,0,ceiling,{post:true,drum:round})
  }
  const bearing=(x,y)=>sockets.get(x+':'+y)||0
  for(const q of edges){
    const {vertical,full,open,hatch,L,R,at,center,width,thick,head}=q
    if(full&&!q.beam)continue
    const lo=L+(vertical?bearing(at,L):bearing(L,at))
    const hi=R-(vertical?bearing(at,R):bearing(R,at))
    const run=(a,b,z=0,Z=ceiling,t=at,w=thick)=>{
      const e=w*.5
      return vertical?part(t-e,a,t+e,b,z,Z,{edge:q.key}):part(a,t-e,b,t+e,z,Z,{edge:q.key})
    }
    const detail=(type,a,b,h)=>joinery.push({type,at,vertical,a,b,h,thick,edge:q.key})
    if(q.beam){
      run(lo,hi,head)
      detail('beam',lo,hi,head)
      continue
    }
    if(q.screen){
      run(lo,hi,0,q.screen)
      detail('screen',lo,hi,q.screen)
      continue
    }
    if(!open&&!hatch&&!q.sill){run(lo,hi);continue}
    const a=clamp(center-width*.5,lo,hi),b=clamp(center+width*.5,lo,hi)
    run(lo,a);run(b,hi)
    if(head)run(a,b,head,ceiling)
    if(q.leaves)for(const leaf of q.leaves){
      const {at:t,a,b,h,thick:w}=leaf
      run(a-.103,a,0,h,t,w)
      run(b,b+.103,0,h,t,w)
      run(a-.103,b+.103,h,h+.103,t,w)
      joinery.push({type:'leaf',vertical,edge:q.key,...leaf})
    }
    if(q.sill){
      run(a,b,0,q.sill)
      detail(q.recess?'return':'blind',a,b,head)
      const panel=joinery.at(-1)
      panel.sill=q.sill
      if(q.recess){
        panel.recess=q.recess
        lineReturn(panel,part,ceiling)
      }
    }else if(hatch)run(a,b,0,.949)
    if(head&&plan.scheme&&!q.sill)detail(hatch?'counter':'door',a,b,head)
    if(hatch||head&&q.next&&!q.sill&&(plan.scheme||r()<.682)){
      trims.push({at,vertical,a,b,head,thick,hatch,edge:q.key})
    }
  }
  let low
  if(kind==='narrow'){
    const front=cells[route[0]]
    const w=min(1.055+r()*.312,front.w*.5-abs(entry-front.x)-.383)
    const y=3.163+r()*.42,Y=front.d-2.719
    const z=1.621+r()*.279
    if(w>.887&&Y-y>1.853){
      const start=plan.scheme?1.38:.413
      part(entry-w-.175,start,entry-w,Y+.137,0,ceiling)
      part(entry+w,start,entry+w+.175,Y+.137,0,ceiling)
      part(entry-w,y,entry+w,Y,z,ceiling)
      low={y,Y,z,x:entry-w,X:entry+w}
    }
  }
  return {walls,trims,low,joinery}
}

export function leasePassage(kind,entry,profile,r,plan=newLease({kind,r,entry,profile})){
  const marks=plan.marks||leaseWalk(plan,r)
  const layout=leaseSpaces(plan,r)
  const {depth,exit,door,nx,ny,cells,route,revisited}=plan
  // Preserve the actual partition centres. A later tenant can use the
  // same counter from either side or join two bays on an open edge.
  const grid={xs:plan.xs,ys:plan.ys,ports:plan.edges.filter(e=>e.open||e.hatch).map(e=>
    [e.a,e.b,e.full?(e.L+e.R)*.5:e.center,e.hatch?0:e.full?2:1,!!e.walked,e.width])}
  const trace={nx,ny,route,revisited,trims:layout.trims,grid,
    openings:plan.edges.filter(e=>e.open).length,
    cuts:plan.edges.filter(e=>e.walked&&!e.full).length}
  if(plan.scheme){
    trace.scheme=plan.scheme
    trace.joinery=layout.joinery
    trace.uses=plan.uses
  }
  const looks=[]
  const side=new Set(route)
  for(const a of plan.edges){
    if(!a.open||!a.next||a.walked||r()>.39)continue
    const dest=cells[side.has(a.a)?a.b:a.a]
    looks.push({x:dest.x,y:dest.y})
  }
  return {depth,exit,door,trace,looks,marks,walls:layout.walls,low:layout.low}
}
