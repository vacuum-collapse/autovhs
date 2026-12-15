// Rue, cour and passage. Solve the actual openings on overlaps of the
// masonry first. A room with one party wall can meet two smaller rooms
// with a different rhythm on the other side. Both elevations refer to
// the same doorway, even when the camera takes the cross passage.
import {random,roundPath} from './plan.js'
import {salonWall,salonPoint} from './salon-grid.js'
import {arrangeLanding,landingSteps} from './palier.js'
import {furnishSuite} from './salon-fit.js'

const {min,max,abs,hypot,floor}=Math
const clip=(x,l,h)=>max(l,min(h,x))
const inward=[[0,1],[-1,0],[0,-1],[1,0]]
const half=salonWall*.5

function chamber(id,x,X,y,L,h){
  const w=X-x,mx=(x+X)*.5,my=y+L*.5
  const faces=inward.map(([nx,ny],index)=>({
    index,nx,ny,w:index%2?L:w,x:mx-nx*w*.5,y:my-ny*L*.5,openings:[]
  }))
  return {id,x,X,y,Y:y+L,h,L,w,mx,my,faces}
}

// Put half of a party wall on each side. The floor of a teller's window
// and the wall above it remain opaque to light, sound and the footpath.
function buildWall(wall,q,f,ports){
  const strip=(a,b,z=0,Z=q.h+(q.loft?.h||0))=>{
    if(b-a<.0001||Z-z<.0001)return
    const [x,y]=salonPoint(f,a),[X,Y]=salonPoint(f,b,-half)
    wall(x,y,X,Y,z,Z)
  }
  let edge=-f.w*.5
  f.openings.sort((a,b)=>a.u-b.u)
  for(const {id,u} of f.openings){
    const g=ports[id],a=u-g.w*.5,b=u+g.w*.5
    strip(edge,a)
    if(g.sill)strip(a,b,0,g.sill)
    strip(a,b,g.h)
    edge=b
  }
  strip(edge,f.w*.5)
}

function lobby(wall,emit,x,w,y,Y,first){
  const h=2.96,t=first?y:Y-.16
  for(const side of [-1,1]){
    wall(x+side*w,first?y+.16:y,x+side*(w+.21),first?Y:Y-.16,0,h)
    wall(x+side*1.2,t,x+side*w,t+.16,0,h)
  }
  wall(x-1.2,t,x+1.2,t+.16,2.25,h)
  for(const k of [.27,.76])emit(x,y+(Y-y)*k,2.462,.916,1.17,.975,.704,.17,.17)
}

export function planSuite({profile:p,entry,sign,wall,node,aim,depth},grid){
  const {mode,A,B,half:radius,wing}=grid
  const r=random(p.seed^0xb1a79e3),pick=a=>a[floor(r()*a.length)]
  // Furnishing controls never consume the geometry stream. The house
  // keeps its joiner and time of day as the next floor is streamed in.
  const key=p.parisKey||p.family||p.seed
  const house=random(key^0x6da37c8),dye=random(p.seed^0x5ae03c1)
  const {complexity,ornament,density,lighting,wear,age,cleanliness,weirdness,clutter,disorder}=p
  const palette=floor(house()*5),wood=house(),court=house(),day=court<.462
  const height=3.761+.45*p.scale+.585*r(),pediment=floor(3*house())
  const fold=mode==='fold',passage=mode==='passage'
  const c=entry+sign*(fold?3.94+.28*r():2.643+.707*r()),hinge=(A+B)*.5,run=(B-A)*.5
  const rooms=[],ports=[],itinerary=[]
  const suite={mode,A,B,rooms,ports,itinerary,house:key,level:p.parisIndex||0}
  const custom={type:'salon',suite,c,sign,height,hinge,run,half:radius,pitch:0,motions:[],
    day,court,wood,palette,pediment,key:p.seed,hw:1.689+.461*r(),
    complexity,ornament,density,lighting,wear,age,cleanliness,weirdness,clutter,disorder,
    shape:dye(),drape:dye(),clerks:dye(),recess:dye(),mantel:house(),arms:5+floor(3*ornament),
    // The cage shader distinguishes arrival and departure landings by
    // the historic door datum. A long apartment can pass that datum.
    ball:{x:c,y:wing&&!wing.before?min(hinge,18):hinge},
    noAuto:true,walkMargin:.382,practicals:[],occluders:[],walkBlocks:[],stops:[],desks:[],presses:[]}
  const emit=(...args)=>custom.practicals.push(args)
  const front=wing?.before,rear=wing&&!front
  const rows=grid.rows.map(({l,h,cuts,y,L})=>{
    const boundaries=[l,...cuts,h].map(v=>c+sign*v).sort((a,b)=>a-b)
    const row=[]
    for(let i=1;i<boundaries.length;i++){
      const x=boundaries[i-1]+(i===1?0:half),X=boundaries[i]-(i===boundaries.length-1?0:half)
      const service=passage&&X-x<4.38
      const H=service?2.978+.363*dye():clip(height+.654*(dye()-.5),3.657,4.891)
      const q=chamber(rooms.length,x,X,y,L,H)
      q.service=service
      q.faces[1].court=i===boundaries.length-1
      q.faces[3].court=i===1
      rooms.push(q)
      row.push(q)
    }
    return row
  })
  function port(a,index,b,v,w,h,kind,path=false){
    const f=a.faces[index],g=b?.faces[(index+2)%4]
    const x=f.nx?f.x-f.nx*half:v,y=f.ny?f.y-f.ny*half:v
    const gate={id:ports.length,a:a.id,b:b?.id??null,x,y,nx:f.nx,ny:f.ny,w,h,
      kind,path,sill:kind==='guichet'?.944:0}
    for(const face of [f,g])if(face)face.openings.push({
      id:gate.id,u:(y-face.y)*face.nx-(x-face.x)*face.ny
    })
    ports.push(gate)
    return gate
  }

  // Competing doors in one wall. Choose which bay to cross, independently
  // of whether the other bays are open, curtained or converted to counters.
  function wallRun(a,index,b,l,h,target,through){
    const span=h-l
    const count=max(1,min(5,floor((span-.356)/2.561),1+floor(r()**1.32*(2.27+3.09*complexity))))
    const wide=count===1
    const width=wide?min(span-1.174,1.85+2.84*r()**1.63):min((span-.227)/count-.722,1.831+.528*r())
    const slack=span-count*width
    const pitch=width+min(slack/(count+1),.719+r()*1.283)
    const side=(span-(count-1)*pitch-width)/2
    const first=clip(target-(count-1)*pitch*.5,l+.538+width/2,h-.538-width/2-(count-1)*pitch)
    const start=wide?clip(target,l+.586+width/2,h-.586-width/2):
      first*.574+.426*(l+side+width*.5)
    const selected=clip(Math.round((target-start)/pitch),0,count-1)
    const style=width>3.1?pick(['arcade','columns','arcade']):pick(['door','door','arcade','fan'])
    const top=min(a.h,b.h)-.58
    const head=min(top,style==='door'?2.43+.331*r():2.873+.368*r())
    let passage
    for(let i=0;i<count;i++){
      const path=through&&i===selected
      let kind=style
      if(!path&&r()<.623){
        kind=width>2.34||r()<.386?'guichet':'leaves'
      }
      const g=port(a,index,b,start+i*pitch,width,head,kind,path)
      if(path)passage=g
      else if(kind==='guichet'||kind==='leaves')aim(g.x,g.y)
    }
    return passage
  }

  const inner=rows[0].find(q=>entry>q.x&&entry<q.X)
  let current=inner,arrival=port(inner,0,null,entry,2.32,2.46,'foyer',true)
  const between=(a,b)=>{
    const seams=[]
    for(const A of a)for(const B of b){
      const l=max(A.x,B.x),h=min(A.X,B.X)
      if(h-l>3.081)seams.push({a:A,b:B,l,h})
    }
    return seams
  }
  let exit
  if(fold){
    // Visit the far end of the house first. The central spine leads
    // all the way BACK to the front, then the third file of rooms
    // carries the walk past the same partition on the opposite side.
    const [near,far]=rows.map(t=>sign>0?t:t.slice().reverse())
    const across=sign>0?1:3
    function step(b,index){
      const a=current,side=index%2
      const l=side?a.y:max(a.x,b.x),h=side?a.Y:min(a.X,b.X)
      const g=wallRun(a,index,b,l,h,(l+h)*.5+(r()-.5)*1.211,true)
      itinerary.push({room:a.id,from:arrival.id,to:g.id})
      arrival=g
      current=b
    }
    step(far[0],2)
    step(far[1],across)
    step(near[1],0)
    step(near[2],across)
    step(far[2],2)
    for(const [a,b] of [[near[0],near[1]],[far[1],far[2]]])if(r()>.229)
      port(a,across,b,a.my+(r()-.5)*1.08,1.473+r()*.785,2.483+.393*r(),'guichet')
    const edge=current.mx-sign*r()*.567
    exit=clip(clip(edge,-9.41,9.41),current.x+1.727,current.X-1.727)
    const door=port(current,2,null,exit,1.854,2.69,'foyer',true)
    itinerary.push({room:current.id,from:arrival.id,to:door.id})
  }else for(const [i,row] of rows.entries()){
    const last=i===rows.length-1
    const side=mode==='return'?(i%2?-1:1)*sign:r()<.5?1:-1
    const desired=passage?last?entry:c+sign*(radius-1.862):last?clip((r()-.5)*8.473,-5.7,5.7):
      mode==='axis'?entry:mode==='gallery'?c+sign*3.23:c+side*radius*(.29+.48*r())
    const seams=last?row.map(a=>({a,l:a.x,h:a.X})):between(row,rows[i+1])
    const score=s=>abs(clip(desired,s.l+1.755,s.h-1.755)-desired)
    let choices=seams
    // Use the short wall to cross from the street side to the court.
    // In a gallery favour the parallel corridor and leave rooms beyond
    // the glass, occasionally crossing the old corridor to the rear.
    if(!passage&&!last&&row.length>1&&(mode==='crossing'||r()<(mode==='return'?.838:.371))){
      const other=seams.filter(s=>s.a!==current)
      if(other.length)choices=other
    }
    const selected=choices.slice().sort((a,b)=>score(a)-score(b))[0]
    const {a,b,l,h}=selected
    if(row.length>1){
      const second=row.find(q=>q!==current),cross=second===a
      const dir=second.mx>current.mx?1:3
      const lateral=wallRun(current,dir,second,current.y,current.Y,current.my+(r()-.5)*1.877,cross)
      if(cross){
        itinerary.push({room:current.id,from:arrival.id,to:lateral.id})
        arrival=lateral
      }
    }
    let departure
    if(last){
      exit=clip(desired,l+1.791,h-1.791)
      departure=port(a,2,null,exit,1.854,2.69,'foyer',true)
    }else{
      departure=wallRun(a,2,b,l,h,desired,true)
      for(const s of seams){
        if(s===selected||r()>.387+.273*complexity)continue
        wallRun(s.a,2,s.b,s.l,s.h,(s.l+s.h)*.5,false)
      }
    }
    itinerary.push({room:a.id,from:arrival.id,to:departure.id})
    arrival=departure
    current=b
  }

  const points=[[entry,0]]
  function mark(x,y,r=.84){
    const a=points.at(-1)
    if(hypot(a[0]-x,a[1]-y)<.018)return
    points.push([x,y,r]);node(x,y,r)
  }
  if(front)arrangeLanding(custom,wing,entry,.16,A-salonWall,wall,mark,aim)
  else lobby(wall,emit,entry,custom.hw,0,A-salonWall,true)
  const start=ports[0]
  mark(start.x,start.y,.46)
  for(const step of itinerary){
    const a=ports[step.from],b=ports[step.to]
    if(a.ny&&b.ny){
      const spare=b.y-a.y
      const shoulder=(r()-.5)*min(1.418,.189*spare)
      const bend=mode==='axis'?.33:1
      mark(a.x,a.y+1.319)
      mark((a.x+b.x)*.5+shoulder*bend,(a.y+b.y)*.5,1.33)
      mark(b.x,b.y-1.319)
    }else{
      // Keep both straight approaches to a cross door. The rounded
      // corner starts inside the room, never in the reveal.
      mark(a.ny?a.x:b.x,a.nx?a.y:b.y,1.636)
    }
    mark(b.x,b.y,.423)
  }
  if(rear)arrangeLanding(custom,wing,exit,B,depth-.16,wall,mark,aim)
  else lobby(wall,emit,exit,custom.hw,B,depth,false)
  mark(exit,depth-.816)
  points.push([exit,depth])
  landingSteps(custom,points)
  const route=roundPath(points)
  custom.mirrors??=[]
  custom.intro=front?.54+1.231*r():r()<.292?1.151+1.11*r():A+.033+1.337*r()
  furnishSuite(custom,p,route,aim)
  for(const q of rooms)for(const f of q.faces)buildWall(wall,q,f,ports)
  return {exit,door:2.4,custom}
}
