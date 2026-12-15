import {roundPath,at} from './plan.js'
import {reach} from './gaze.js'

// A public floor with no dedicated decision point. Trace a simple route
// between two ends first, then grow connections back to it until every
// other room can be entered. Forced branches are as real as the route.
const {abs,min,max,hypot,floor,round}=Math
const pick=(a,r)=>a[floor(a.length*r())]
const clamp=(x,a,b)=>max(a,min(x,b))
function grid(lo,hi,n,r){
  const weights=Array.from({length:n},()=>.18+r()**1.45)
  const unit=(hi-lo-4.52*n)/weights.reduce((a,b)=>a+b)
  const edges=[lo]
  for(let i=0;i<n-1;i++)edges.push(edges[i]+4.52+weights[i]*unit)
  edges.push(hi)
  return edges
}
function traverse(cells,n,m,start,r,complexity){
  // Start and finish in wider rooms. Among self-avoiding paths, mix
  // direct crossings with back-tracking diversions round a service core.
  const target=m+floor((.36+.84*complexity)*7*r()**.86)
  const looping=m>=6&&r()<.21+.33*complexity
  const side=r()<.5?-1:1
  let best,cost=Infinity
  for(let trial=0;trial<20;trial++){
    const path=[start,start+n]
    let back=false
    const prefer=r()
    while(path.length<target+5){
      const last=path.at(-1),v=last-path.at(-2),p=cells[last]
      if(p.j===m-2){
        if(path.length>target-2||r()<.54){path.push(last+n);break}
      }
      const options=[]
      for(const to of p.neighbours){
        if(path.includes(to)||!cells[to].j||cells[to].j===m-1)continue
        const d=to-last
        const rush=(path.length+m-p.j>=target?1:0)
        const rating=r()+(v===d?.48*prefer:0)+(d===n?.24+.97*rush:d===-n&&looping&&!back?.56:0)
          +(d===side?.08:0)
        options.push({to,rating})
      }
      if(!options.length)break
      const next=options.sort((a,b)=>b.rating-a.rating)[0].to
      if(next-last===-n)back=true
      path.push(next)
    }
    const last=cells[path.at(-1)]
    if(last.j<m-1)continue
    const score=abs(path.length-target)+(looping&&!back?4:0)+r()
    if(score<cost){best=path;cost=score}
  }
  return best||Array.from({length:m},(_,j)=>start+j*n)
}
function project(x,y,path){
  let s=0,d=Infinity
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],dx=b.x-a.x,dy=b.y-a.y
    const t=clamp(((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy),0,1)
    const gap=hypot(a.x+t*dx-x,a.y+t*dy-y)
    if(gap<d){s=a.s+t*(b.s-a.s);d=gap}
  }
  return {s,d}
}

export function passages({entry,depth,W,H,wall,node,props,r,ri,profile,part},themes,tones){
  const {density,complexity,decoherence,weirdness,mixedness,family}=profile
  const seam=part?.seam
  const from=seam?.from||profile.theme,to=seam?.to||from
  const floorplan=ri(0,3)
  const n=ri(3,complexity<.28?4:5),m=clamp(round(depth/(6.45+r()*4.1)),5,10)
  const x=grid(-W+.19,W-.19,n,r),y=grid(.19,depth-.19,m,r)
  const cells=[],joins=[],sills=[],slabs=[],lamps=[],practicals=[],stops=[],yards=[]
  const fittings=[],occluders=[],walls=[],pays=[],spots=[]
  const begin=ri(1,m-3),lapse=.5*(r()-.5)
  const primary=themes[from]||themes.office
  const accent=seam?themes[to]:r()<mixedness?pick(Object.values(themes),r):primary
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const index=cells.length,neighbours=[]
    if(i>0)neighbours.push(index-1)
    if(j>0)neighbours.push(index-n)
    if(i<n-1)neighbours.push(index+1)
    if(j<m-1)neighbours.push(index+n)
    const u=x[i],v=y[j],width=x[i+1]-u,height=y[j+1]-v
    const colour=j+(i-(n-1)*.5)*lapse+(r()-.5)*.88>=begin+.63
    const base=colour?accent:primary
    const px=u+width/2+(r()-.5)*min(2.57,width-3.86)
    const py=v+height/2+(r()-.5)*min(2.24,height-4.13)
    const theme=colour?to:from
    cells.push({index,i,j,x:px,y:py,width,height,neighbours,base,theme,colour})
    yards.push([u,v,width,height,base[1]])
  }
  const first=cells.slice(0,n).sort((a,b)=>abs(a.x-entry)-abs(b.x-entry))
  const start=(r()<.61?first[0]:pick(first,r)).index
  const route=traverse(cells,n,m,start,r,complexity)
  const head=cells[start],tail=cells[route.at(-1)]
  const exit=clamp(tail.x+(r()-.5)*7.2,-4.88,4.88)
  const points=[[entry,0]]
  function point(a,b,rad=1.86){points.push([a,b,rad]);node(a,b,rad)}
  if(abs(head.x-entry)>2.93)point(entry,head.y)
  else point(entry,head.y*.48,1.42)
  for(const index of route){
    const c=cells[index]
    point(c.x,c.y,1.68+.54*r())
  }
  if(abs(tail.x-exit)>2.93)point(exit,tail.y)
  else point(exit,depth-(depth-tail.y)*.48,1.42)
  points.push([exit,depth])
  const layout={entry,exit,depth,...roundPath(points),walls}
  function paint(a,b,A,B,z=0,Z=H,mat=primary[0]){
    if(A<=a+.001||B<=b+.001||Z<=z+.001)return
    wall(a,b,A,B,z,Z)
    walls.push({x:a,y:b,X:A,Y:B,z,Z})
    slabs.push([a,b,A,B,z,Z,mat])
  }
  function end(at,dx,mat){
    paint(-W,at,dx-1.21,at+.19,0,H,mat)
    paint(dx+1.21,at,W,at+.19,0,H,mat)
    paint(dx-1.21,at,dx+1.21,at+.19,2.25,H,mat)
  }
  end(0,entry,primary[0]);end(depth-.19,exit,accent[0])
  for(const c of cells){
    const {index,i,j}=c
    const mat=c.base[0]
    if(!i)paint(-W,y[j],-W+.19,y[j+1],0,H,mat)
    if(i===n-1)paint(W-.19,y[j],W,y[j+1],0,H,mat)
    for(const to of c.neighbours){
      if(to<index)continue
      const a=route.indexOf(index),b=route.indexOf(to),through=a>=0&&b>=0&&abs(a-b)===1
      const across=to===index+1
      const endRoom=across&&(!j||j===m-1)
      const open=through||endRoom
      joins.push({from:index,to,across,through,endRoom,open,travel:a<b?1:-1})
    }
  }
  // Randomized growth from the spine makes even a niche at a dead end
  // reachable. Later knock-throughs form loops and shared waiting halls.
  const connected=new Set(route)
  while(connected.size<cells.length){
    const edge=pick(joins.filter(e=>connected.has(e.from)!==connected.has(e.to)),r)
    edge.open=true
    connected.add(edge.from);connected.add(edge.to)
  }
  const openChance=[.22,.53,.105,.36][floorplan]
  for(const e of joins)if(!e.open&&r()<openChance)e.open=true
  const clipped=weirdness*.32+decoherence*.61
  const wrongness=r()<clipped
  const number=ri(1,63),stripe=family%tones.length
  const unfitted=[.37,.59,.14,.66][floorplan]
  const crossing=seam&&joins.find(e=>e.through&&
    cells[e.travel>0?e.from:e.to].theme===from&&cells[e.travel>0?e.to:e.from].theme===to)
  for(const e of joins){
    if(e.endRoom)continue
    const a=cells[e.from],b=cells[e.to],{across}=e
    const base=b.base
    const span=across?a.height:a.width
    const line=across?x[b.i]:y[b.j]
    const lo=across?y[a.j]+.105:x[a.i],hi=lo+span-(across?.21:0)
    const cut=(l,h,z=0,Z=H)=>{
      if(across)paint(line-.105,l,line+.105,h,z,Z,base[0])
      else paint(l,line-.105,h,line+.105,z,Z,base[0])
    }
    const gap=across?a.y+(b.y-a.y)*(line-a.x)/(b.x-a.x):a.x+(b.x-a.x)*(line-a.y)/(b.y-a.y)
    const mid=e.through?gap:lo+(hi-lo)*(.31+r()*.38)
    const dist=min(mid-lo,hi-mid)
    const u=across?line:mid,v=across?mid:line
    const normal=across?[-1,0]:[0,-1]
    const s=project(u,v,layout.path).s
    const border={x:u,y:v,nx:normal[0],ny:normal[1],s,theme:b.theme,across}
    // Off-centre internal service windows look back into neighbouring
    // rooms. A low counter can interrupt a whole run of full-height walls.
    if(!e.open){
      if(r()<.37&&dist>1.11){
        const top=r()<.38?1.99:2.33,size=min(dist-.31,.85+1.35*r())
        const bottom=.83+.31*r()
        cut(lo,mid-size);cut(mid+size,hi)
        cut(mid-size,mid+size,0,bottom)
        cut(mid-size,mid+size,top)
        sills.push({...border,size,top,bottom,glazed:r()<.61})
      }else cut(lo,hi,0,r()<.19?1.16+.2*r():H)
    }else{
      const splice=e===crossing
      const unobstructed=!splice&&r()<unfitted
      const width=splice?min(dist-.54,1.154+.25*r()):
        unobstructed?dist-.18:min(dist-.26,1.03+r()*(floorplan===3?1.7:.72))
      const half=max(1.02,width)
      if(unobstructed&&r()<.69)continue
      cut(lo,mid-half)
      cut(mid+half,hi)
      if(unobstructed)continue
      cut(mid-half,mid+half,2.224,H)
      const tagged=!splice&&r()<(e.through?.44:.21)
      const tone=(stripe+(b.colour?2:0)+ri(0,1))%tones.length
      const label=base[2+(wrongness?stripe:(b.i+b.j+tone))%4]+' '+(number+(wrongness?0:b.j*n+b.i))
      const frame={...border,half,tone,label:tagged?label:null,dir:e.travel,through:e.through}
      if(splice){
        // Keep the side allocations in the viewpoint's left-to-right
        // order even when we cross the same boundary in reverse.
        const sizes=[mid-lo-half,hi-mid-half]
        if((across?-1:1)*e.travel<0)sizes.reverse()
        const side=r()<.5
        frame.splice={themes:side?[from,to]:[to,from],sizes,fold:wrongness&&r()<.64,number}
        practicals.push([u+normal[0]*e.travel*.86,v+normal[1]*e.travel*.86,2.44,.27,1.1,.94,.72,.72,.12])
      }
      pays.push(frame)
      const lead=e.travel
      if(tagged){
        practicals.push([u+.33*normal[0]*lead,v+.33*normal[1]*lead,2.363,.11,.843,.96,.878,.48,.12])
        if(e.through&&s>9&&s<layout.length-4.3)spots.push({type:'choosePath',s:s-(3.14+r()*.75),
          atX:u+normal[0]*lead*.226,atY:v+normal[1]*lead*.226,z:2.402,sign:lead})
      }
    }
  }

  // Every full-height return supplies two possible work faces. Allocate
  // a depth as well as a width and reserve the actual curved walking line.
  // Choose familiar objects for the local use of the room. In a transition,
  // some of the first fit-out is still in service on the other side.
  const uses={
    school:['lockers','rail','lockers','desk','cupboard','chair'],
    office:['desk','copier','files','monitor','seats','boxes','chair'],
    hotel:['guest','seats','guest','cart','rail','chair'],
    house:['cupboard','sideboard','seats','chair','monitor','guest'],
    dispatch:['hatch','cart','files','hatch','boxes','dolly'],
    service:['dolly','cart','hatch','boxes','rail','lockers']
  }
  const slots=[],blocks=[]
  for(const p of pays)if(p.splice){
    const long=p.across
    blocks.push({x:p.x,y:p.y,rx:long?1.12:p.half+2.35,ry:long?p.half+2.35:1.12})
  }
  for(const [x0,y0,X,Y,z,Z] of slabs){
    if(z!==0||Z<2.6)continue
    for(const dir of [-1,1]){
      const along=X-x0>Y-y0,w=along?X-x0:Y-y0
      if(w<1.53)continue
      const nx=along?0:dir,ny=along?dir:0
      const u=along?(X+x0)*.5:dir>0?X:x0,v=along?dir>0?Y:y0:(Y+y0)*.5
      if(abs(u)>.001+W-.19||v<.18||v>depth-.18)continue
      const alongRoute=project(u,v,layout.path).d
      const owner=cells.find(c=>u+.44*nx>=x[c.i]&&u+.44*nx<=x[c.i+1]&&v+.44*ny>=y[c.j]&&v+.44*ny<=y[c.j+1])
      if(owner)slots.push({x:u,y:v,nx,ny,w,theme:owner.theme,score:alongRoute*.29+r()*5})
    }
  }
  const budget=round((6+min(11,cells.length*.44))*density),cap=profile.ornament>.82?3:2
  let counters=0,large=0
  for(const slot of slots.sort((a,b)=>a.score-b.score)){
    if(props.length+fittings.length>=budget)break
    const {w,nx,ny}=slot
    const theme=seam&&r()<.166?pick([to,from],r):slot.theme
    const bank=uses[theme]||uses.office
    let type=pick(bank,r)
    if((type==='desk'||type==='sideboard')&&large>=2)type='files'
    if(type==='cupboard'&&counters>=cap)type='chair'
    let width=1.09,d=.97
    if(type==='seats'||type==='rail'||type==='cupboard'){width=min(3.12,w-.46);d=type==='cupboard'?.88:.81}
    if(type==='guest'||type==='hatch'){width=type==='guest'?1.44:1.75;d=type==='guest'?.27:.45}
    if(type==='desk'||type==='sideboard'){width=2.45;d=2.24}
    if(type==='files'||type==='copier'||type==='boxes'){width=1.38;d=1.37}
    if(type==='cart'||type==='monitor'||type==='lockers'||type==='dolly'){width=1.32;d=1.21}
    if(w<width+.31||width<1.33&&['rail','cupboard','seats'].includes(type))continue
    const flip=wrongness&&r()<.38&&['guest','hatch'].includes(type)&&w>=2.77
    if(flip)width=2.41
    const slide=(r()-.5)*(w-width-.31)
    const X=slot.x-ny*slide,Y=slot.y+nx*slide
    const u=X+nx*d*.5,v=Y+ny*d*.5
    const rx=(abs(ny)*width+abs(nx)*d)/2,ry=(abs(nx)*width+abs(ny)*d)/2
    const far=hypot(rx,ry)
    if(project(u,v,layout.path).d<far+1.37)continue
    if(blocks.some(q=>abs(q.x-u)<q.rx+rx+.32&&abs(q.y-v)<q.ry+ry+.32))continue
    if(walls.some(a=>a.z<2.28&&a.X>u-rx+.014&&a.x<u+rx-.014&&a.Y>v-ry+.014&&a.y<v+ry-.014))continue
    if(pays.some(p=>abs(u-p.x)<rx+(p.across?.47:p.half+.5)&&abs(v-p.y)<ry+(p.across?p.half+.5:.47)))continue
    blocks.push({x:u,y:v,rx,ry})
    if(['rail','seats','cupboard','guest','hatch'].includes(type)){
      const position={x:X,y:Y,nx,ny,type,width,theme,tone:ri(0,tones.length-1),number:number+ri(1,8),flip}
      fittings.push(position)
      if(type==='cupboard')counters++
      if(type==='guest')practicals.push([u+nx*.24,v+ny*.24,1.94,.085,1.19,.754,.358,.16,.08])
      occluders.push([{x:u,y:v},2*rx,2*ry,0,type==='guest'||type==='cupboard'?2.308:.89])
    }else{
      if(type==='desk'||type==='sideboard')large++
      const a=Math.atan2(-nx,-ny)+(type==='chair'||type==='cart'?(r()-.5)*.49:0)
      props.push({type,x:u,y:v,a})
    }
  }
  // Alternate a strip of cold fluorescents, pairs of surface fittings
  // and irregularly dark bays. One at every turn survives a bad circuit.
  for(const c of cells){
    const lit=route.includes(c.index)
    const rows=max(1,round(c.height/(floorplan===0?3.29:3.72)))
    const cols=max(1,round(c.width/(floorplan===1?4.7:3.84)))
    const power=lit?.758+r()*.33:.59+r()*.55
    const dark=r()<(lit?.074:.23)
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const u=x[c.i]+(i+.5)*c.width/cols,v=y[c.j]+(j+.5)*c.height/rows
      const on=!dark&&r()>.13
      lamps.push([u,v,on?power:0,on?'light':r()<.61?'dead':'vent'])
    }
    if(lit&&!lamps.some(([u,v,e])=>e&&hypot(c.x-u,c.y-v)<2.78))
      lamps.unshift([c.x,c.y,.57+.31*r()])
  }
  // One side of a post closes while we cross the public floor. It must
  // be off the route. A second kind of incident leaves just a sound in
  // an adjoining aisle or the wrong room number around the next corner.
  const visible=(s,u,v)=>{
    const [a,b]=at(layout,s)
    const d=hypot(u-a,v-b)
    return reach(layout,a,b,Math.atan2(u-a,v-b),1.43,d)+.19>d
  }
  const distant=pays.filter(p=>!p.through&&p.half<2.045&&p.s>7&&
    p.s<layout.length-3&&project(p.x,p.y,layout.path).d>p.half+1.52&&visible(p.s,p.x,p.y))
  let background
  if(distant.length&&r()<.68){
    const p=pick(distant,r)
    p.shutter=r()<.61?1:-1
    background={x:p.x,y:p.y,z:1.22,sign:p.shutter,kind:'counterShutter',level:1.69,span:6.25,
      trigger:max(0,p.s-1.11-r()*10.77)}
  }else if(r()<.59){
    const off=cells.filter(c=>!route.includes(c.index))
    if(off.length){
      const p=pick(off,r)
      const trigger=max(0,project(p.x,p.y,layout.path).s-2.49-r()*6.23)
      background={x:p.x,y:p.y,z:.87,level:1.76,kind:pick(['paperFeed','heelPair','wheelSkip','roomKeys'],r),trigger,span:4.71}
    }
  }
  const possible=spots.filter(p=>visible(p.s,p.atX,p.atY))
  if(possible.length&&r()<.29)stops.push(pick(possible,r))
  // Opening partway down a return often frames a pair of rooms at right
  // angles to the door. Never skip the beginning of a physical stop.
  const maxStart=min(stops[0]?.s-4||Infinity,layout.length*.3)
  let intro=.58,score=-Infinity
  for(let i=0;i<24;i++){
    const s=i?.52+(maxStart-.52)*r():.58
    const [a,b]=at(layout,s),[u,v]=at(layout,s+1.53),[g,h]=at(layout,s-.34)
    const angle=Math.atan2(u-g,v-h)
    const clearance=min(...[-.14,.14,0].map(d=>reach(layout,a,b,angle+d)))
    const value=min(10,clearance)+r()*1.84
    if(value>score){intro=s;score=value}
  }
  return {exit,door:2.42,custom:{type:'forks',intro,sign:head.x>entry?1:-1,lights:lamps,practicals,noAuto:true,
    occluders,stops,background,circulation:{n,m,route,from,to,joins,floorplan,wrongness},
    slabs,yards,pays,sills,fittings}}
}
