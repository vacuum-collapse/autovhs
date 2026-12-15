// Contiguous domestic rooms. The floor plan is sampled before any prop,
// fitting or event, so changing the state of the furniture preserves the
// neighbours on both sides of each wall.
import {recallRoom} from './enfilade-recall.js'
import {subdivideFlat,sharedPier} from './enfilade-grid.js'
import {assignLevels} from './enfilade-level.js'
import {domesticSeed,tenantDetails} from './domestic.js'
import {roundPath} from './plan.js'
import {furnishApartment} from './enfilade-layout.js'
import {directApartment} from './enfilade-story.js'

const {min,max,abs,round,floor,ceil}=Math
const limit=(v,a,b)=>max(a,min(v,b))
export const thickness=.18
const h=thickness*.5
const inward=[[0,1],[-1,0],[0,-1],[1,0]]
const cells=new Map()
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1]
const adjacent=(a,b)=>abs(a[0]-b[0])+abs(a[1]-b[1])===1
const width=a=>max(...a.map(p=>p[0]))-min(...a.map(p=>p[0]))
const turn=([x,y],[X,Y])=>y<Y?2:y>Y?0:x<X?1:3

// Enumerate non-crossing chains on a rectangle, including walks that
// turn back towards the entrance. A vacant bay is a candidate for a
// borrowed-light window onto a second version of a previous room.
function chains(n){
  if(cells.has(n))return cells.get(n)
  const plain=[],loop=[],long=[]
  function visit(path){
    const [x,y]=path.at(-1)
    if(path.length===n){
      if(path.some(p=>p[1]>y))return
      if(!width(path)){long.push(path);return}
      const extra=path.some((a,i)=>path.slice(i+2).some(b=>adjacent(a,b)))
      ;(extra?loop:plain).push(path)
      return
    }
    for(const [u,v] of inward){
      const p=[x-u,y-v]
      if(p[1]<0||path.some(a=>same(a,p)))continue
      const next=[...path,p]
      if(width(next)>3)continue
      visit(next)
    }
  }
  visit([[0,0]])
  const variants={plain,loop,long}
  cells.set(n,variants)
  return variants
}

function recipe(p){
  const plan=subdivideFlat(p,chains)
  if(plan)return plan
  const r=domesticSeed(p.seed^0x75786b5b)
  const choose=a=>a[floor(a.length*r())]
  const n=limit(round(1.26+3.57*r()+1.54*p.complexity+.63*p.scale),2,7)
  const {plain,loop,long}=chains(n)
  const all=r()<.143+.17*(1-p.complexity)?long:
    loop.length&&r()<.21+.53*p.complexity?loop:plain
  const path=choose(all)
  const points=path.map(q=>q.slice())
  const ymax=max(...path.map(q=>q[1]))
  const neighbors=[]
  for(let i=0;i<n;i++)for(let j=i+2;j<n;j++)
    if(adjacent(path[i],path[j]))neighbors.push([i,j])
  const windows=[]
  if(neighbors.length&&r()<.47+.47*p.complexity)windows.push(choose(neighbors))
  else if(r()<.14+.49*p.complexity){
    const open=[]
    for(const [i,[x,y]] of path.entries())for(const [dx,dy] of inward){
      const p=[x+dx,y+dy]
      if(p[1]<0||p[1]>ymax||width([...points,p])>3||points.some(q=>same(q,p)))continue
      open.push([i,p])
    }
    if(open.length){
      const [i,p]=choose(open)
      windows.push([i,n])
      points.push(p)
    }
  }
  const left=min(...points.map(p=>p[0]))
  const x=[0],y=[2.92+r()*.987]
  const base=5.22+.848*p.scale
  const equal=r()<.36*p.consistency
  const w=base+1.91*r(),d=base+2.037*r()
  for(let i=0;i<=width(points);i++)x.push(x.at(-1)+(equal?w:base+2.04*r()))
  for(let i=0;i<=ymax;i++)y.push(y.at(-1)+(equal?d:base+2.32*r()))
  const depth=1.2*ceil((y.at(-1)+3.27)/1.2)
  const graph=path.map(p=>p.join('.')).join('/')
  return {points,n,windows,left,x,y,depth,equal,graph,long:all===long}
}

export const enfiladeSize=profile=>[22,recipe(profile).depth]
export const onFace=(f,u,d,z=0)=>[f.x+f.ux*u+f.nx*d,f.y+f.uy*u+f.ny*d,z]
function face(room,index){
  const {x0,y0,x1,y1}=room,[nx,ny]=inward[index]
  const w=index%2?y1-y0:x1-x0
  return {index,nx,ny,ux:-ny,uy:nx,w,
    x:(x0+x1-nx*(x1-x0))*.5,y:(y0+y1-ny*(y1-y0))*.5}
}
function enclosure(room){
  room.mx=(room.x0+room.x1)*.5
  room.my=(room.y0+room.y1)*.5
  room.faces=inward.map((_,i)=>face(room,i))
  return room
}

// Slabs act as precise light and sound barriers. The finish is drawn
// separately, including the revealed edges of torn plaster.
function partitions(room,links,wall){
  for(const f of room.faces){
    const bay=room.window?.wall===f.index?room.window:null
    const span=f.w*.5,gate=links[f.gate]??bay
    const strip=(a,b,z,Z)=>{
      if(b-a<.0001||Z-z<.0001)return
      const [x,y]=onFace(f,a,0),[X,Y]=onFace(f,b,-h)
      wall(x,y,X,Y,z>0?room.z+z:0,room.z+Z)
    }
    if(!gate){
      strip(-span,span,0,room.h)
      continue
    }
    const center=f.u??bay.u
    const a=center-gate.width*.5,b=center+gate.width*.5
    strip(-span,a,0,room.h)
    strip(b,span,0,room.h)
    strip(a,b,0,gate.sill)
    strip(a,b,(gate.h??gate.head)+(f.rise||0),room.h)
  }
}

export function planEnfilade({profile:p,entry,depth,wall,node,aim,seed,id}){
  const graph=recipe(p),{points,n,x,y,left}=graph
  const roll=domesticSeed(p.seed^0xad142ae1),side=()=>roll()<.5?1:-1
  const house=(!p.original&&p.parisKey)||p.family
  const home=tenantDetails({family:house})
  const paris=!p.classic&&(p.paris&&!p.original||p.material!=='yellow'&&(home.pattern>.713||
    p.material==='wood'&&home.pattern>.387))
  const reverse=roll()<.188
  const loss=roll()<.589
  const theme=roll()
  const floor=p.material==='wood'?'oak':p.material==='tile'?'tile':
    p.material==='yellow'||p.material==='paint'?'carpet':paris||home.casework>.683?'oak':'carpet'
  const finish=p.material==='yellow'?'yellow':p.material==='paint'?'paint':
    paris?p.ornament>.119&&home.note<.818?'silk':'paint':
    p.ornament>.273&&home.pattern>.18?(home.pattern<.67?'sprig':'trellis'):'paint'
  const shock=limit(.024+.578*p.wear+.27*p.weirdness+.282*(1-p.cleanliness)+.228*p.disorder,0,1)
  const form=reverse?'repair':loss?'evacuation':'storage'
  const height=paris?3.103+roll()*.814+.239*p.scale:2.39+roll()*.64+.21*p.scale
  const offices=paris&&p.density>.134&&(theme<.632||home.machine>.73)
  const conversion=Math.min(n-1,Math.max(1,Math.floor(n*(.301+.538*home.glass))))
  const m=points[0][0]-left,k=points[n-1][0]-left
  const start=(x[m]+x[m+1])*.5,end=(x[k]+x[k+1])*.5
  const sign=abs(entry)<2?side():Math.sign(entry*(end-start))>0?-1:1
  const west=graph.skew?min(...graph.bounds.map(q=>q.l)):0
  const east=graph.skew?max(...graph.bounds.map(q=>q.r)):x.at(-1)
  const anchor=limit(entry*sign-start-.34*(end-start)+(roll()-.5)*1.48,-20.4-west,20.4-east)
  const rooms=points.map(([a,b],i)=>{
    const bounds=graph.bounds?.[i]
    const v=a-left,u=sign*(anchor+(bounds?.l??x[v])),U=sign*(anchor+(bounds?.r??x[v+1]))
    const r=domesticSeed(p.seed^Math.imul(i+3,0x4175601))
    const prog=i<n?i/(n-1):.22+.714*r(),t=reverse?1-prog:prog
    const damage=limit(shock*(.015+.088*r()+1.115*t**1.36),0,1)
    const density=limit(p.density*(loss?1.34-.924*t:.766+.8*t),0,1)
    const h=bounds?.narrow?(paris?2.894:2.464)+r()*.296:limit(height+(r()-.5)*(.179+p.complexity*.664)+t*t*(theme>.62?.619:-.21)*p.weirdness,
      paris?2.894:2.284,paris?4.514:4.11)
    const office=!bounds?.narrow&&offices&&(i>=n||i===conversion||i>conversion&&theme<.35)
    return enclosure({id:i,paris,office,cell:[a,b],x0:min(u,U)+thickness*.5,x1:max(u,U)-thickness*.5,
      y0:(bounds?.b??y[b])+thickness*.5,y1:(bounds?.t??y[b+1])-thickness*.5,z:0,h,damage,floor,density,finish,prog:t,
      ...(graph.mode?{narrow:bounds.narrow}:{}),
      seed:Math.floor(r()*4294967296),annex:i>=n,events:[]})
  })
  const first=rooms[0],last=rooms[n-1]
  const ix=limit(entry,first.x0+1.593,first.x1-1.593)
  const ox=limit(last.mx+side()*.624*roll(),last.x0+1.6,last.x1-1.6)
  const exit=limit(ox,-5.24,5.24)
  const foyer=(i,x,X,y,Y)=>enclosure({id:i,x0:min(x,X)-1.294,x1:max(x,X)+1.294,
    y0:y,y1:Y,h:paris?2.875:2.543,z:0,floor,paris,finish,damage:i===-1?first.damage*.32:last.damage*.48,
    seed:Math.floor(roll()*4294967296),vestibule:true,events:[]})
  const hall=foyer(-1,entry,ix,thickness,y[0]-h)
  const tail=foyer(-2,exit,ox,y.at(-1)+h,depth-thickness)
  const links=[]
  function link(a,b,s,x,y,width,sill=0,kind='opening'){
    const f=a.faces[s],g=b?.faces[(s+2)%4]
    const h=kind==='outside'?2.185:
      min(paris?2.451+.43*roll():2.071+.176*roll(),
        a.h-(paris?.325:.165),(b?.h??3)-(paris?.325:.165))
    const door={id:links.length,paris,a:a.id,b:b?.id??null,x,y,width,h,sill,kind,
      nx:f.nx,ny:f.ny,angle:Math.atan2(f.nx,-f.ny)}
    for(const c of [f,g])if(c){
      c.gate=door.id
      c.u=(x-c.x)*c.ux+(y-c.y)*c.uy
    }
    links.push(door)
    return door
  }
  link(hall,null,0,entry,h,2.15,0,'outside')
  const passage=link(hall,first,2,ix,y[0],1.731+.305*roll())
  const gates=[passage]
  const pair=(a,b,borrowed=false,branch=false)=>{
    const A=rooms[a],B=rooms[b]
    const s=turn(A.cell,B.cell),j=sign<0&&s%2?4-s:s
    const f=A.faces[j]
    if(graph.mode){
      const {width,offset}=sharedPier(A,B,f,ix,graph,paris,borrowed,branch,p,roll)
      const [x,y]=onFace(f,offset,-h)
      const g=link(A,B,j,x,y,width,borrowed?.872:0,borrowed?'window':'opening')
      if(branch)g.branch=true
      return g
    }
    const width=borrowed?1.242+.958*roll():(paris?1.829:1.619)+.627*roll()
    const offset=graph.long&&!borrowed?limit(ix-A.mx,-.659,.659):
      (roll()-.5)*min(2.938*(.542+p.complexity),f.w-width-1.184)
    const [x,y]=onFace(f,offset,-h)
    return link(A,B,j,x,y,width,borrowed?.872:0,borrowed?'window':'opening')
  }
  for(let i=1;i<n;i++)gates.push(pair(i-1,i))
  gates.push(link(last,tail,2,ox,y.at(-1),1.667+.305*roll()))
  for(const [a,b] of graph.windows)pair(a,b,true,true)
  for(const [a,b] of graph.branches||[])pair(a,b,false,true)
  link(tail,null,2,exit,depth-h,1.987,0,'outside')
  const all=[hall,...rooms,tail]

  const guides=[[entry,0]]
  function step(x,y,r=.721){
    const a=guides.at(-1)
    if(Math.hypot(x-a[0],y-a[1])<.001)return
    node(x,y,r);guides.push([x,y,r])
  }
  const yIn=hall.my,yOut=tail.my
  step(entry,yIn)
  if(abs(ix-entry)>.27)step(ix,yIn)
  step(ix,passage.y)
  for(let i=0;i<n;i++){
    const u=rooms[i],a=gates[i],b=gates[i+1]
    const [x,Y]=[a.x-a.nx*1.173,a.y-a.ny*1.173]
    const [X,z]=[b.x+b.nx*1.163,b.y+b.ny*1.163]
    const sway=.13+.789*p.complexity
    const v=.12+.147*roll()
    const glint=(mid,t,T)=>mid+(t+T-2*mid)*v+sway*(roll()-.5)
    u.watch=[glint(u.mx,x,X),glint(u.my,Y,z)]
    if(graph.mode)u.watch=[limit(u.watch[0],u.x0+1.294,u.x1-1.294),limit(u.watch[1],u.y0+1.294,u.y1-1.294)]
    u.incoming=a.id;u.outgoing=b.id
    step(x,Y,.528)
    step(...u.watch,.697+.647*roll())
    step(X,z,.557)
    step(b.x,b.y,.299)
  }
  step(ox,yOut)
  if(abs(exit-ox)>.27)step(exit,yOut)
  step(exit,depth-.557)
  const route=roundPath([...guides,[exit,depth]])
  const apartment={paris,rooms,vestibules:[hall,tail],links,n,form,graph:graph.graph,axis:graph.long,home,theme,
    seed:p.seed,returning:reverse,loss}
  if(graph.mode)Object.assign(apartment,{mode:graph.mode,quiet:graph.quiet,skew:graph.skew,
    house,level:p.parisIndex||0})
  const custom={type:'enfilade',noAuto:true,walkMargin:.305,plaster:true,apartment,
    practicals:[],occluders:[],stops:[],debris:[],mirrors:[]}
  furnishApartment(custom,p,route)
  directApartment(custom,p,route)
  if(paris&&p.ornament>.24){
    for(const g of links)if(g.kind==='opening'&&g.h>2.495&&(g.id+home.day)%3!==0)
      g.arch=min(g.h-2.117,.344+.241*home.sill)
  }
  for(const q of rooms){
    const w=q.window
    if(!w||w.internal||(!w.bay||q.mantel)&&w.slot==null)continue
    const f=q.faces[w.wall]
    const point=onFace(f,w.u,-w.depth-.008,(w.head+w.sill)*.5)
    custom.mirrors.push({region:q.region,point,normal:[f.nx,f.ny,0],width:w.width-.416,
      height:w.head-w.sill,coating:'smoke'})
  }
  assignLevels(custom,p,route)
  recallRoom(custom,p)
  for(const f of all)partitions(f,links,wall)
  return {exit,door:1.987,custom}
}
