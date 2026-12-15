import {buildMembersHall} from './gym-entry.js'
import {schoolTraining} from './gym-training.js'
import {printUV} from './printing.js'
import {schoolHonours,schoolPlinth,schoolBars,schoolBench,schoolSpring,schoolMatCart} from './gym-awards.js'

const {min,max,abs,hypot}=Math
const up=[0,0,1],down=[0,0,-1]
const pairs=[-1,1]
const grey=[.318,.334,.314]

function courtSheet(api,g,f,art,width,base,offset=.032,framed=false){
  const {at,b,normal:n}=f,{quad,vert}=api
  const {tint,steel,ink,light}=g
  const h=width*1.5
  const l=light(...at(0,offset,base+h*.6),n)
  const strip=tint(steel,l),seal=tint(ink,l)
  if(framed){
    b(0,offset*.49,base-.027,width+.054,offset*.97,h+.054,seal,404)
    for(const s of pairs){
      b((width*.5+.011)*s,offset-.003,base-.022,.022,.021,h+.044,strip,131)
      b(0,offset-.003,base+h*.5-.011+s*(h*.5+.011),width,.021,.022,strip,131)
      f.f((width*.5+.011)*s,offset+.009,base+.009,.008,.008,seal,404)
    }
  }else{
    f.f(0,offset-.002,base-.015,width+.018,h+.018,tint(ink,.52),15)
    for(const s of pairs)for(const edge of [base+.019,base+h-.025]){
      const x=s*(width*.5-.022)
      b(x,offset+.003,edge,.008,.005,.009,strip,131)
    }
  }
  for(let j=0;j<=4;j++)for(let i=0;i<=3;i++){
    const u=i/3,v=j/4
    const lift=framed?0:(v**3)*(.001+.0021*abs(u-.5))
    const p=at(width*(u-.5),offset+lift,base+h*(1-v))
    const lit=light(...p,n)
    const id=vert(p,n,framed?601:600,...printUV('school'+art,u,v),lit)
    if(i&&j)quad(id-5,id-4,id-1,id)
  }
}

function aisles(room,api,g,v,front){
  const {face,letter,vert,quad,box}=api
  const {steel,teal,white,ink,light,tint,wallFrame,block,cove}=g
  // Continue the finish into each jamb up to the middle of the opening.
  // Leave no common surface between two adjacent runs, even at grazing
  // angles from the rearmost entrance to the main hall.
  if(v.frontage)buildMembersHall(room,api,g,v,courtSheet)
  else for(const [j,cell] of v.cells.entries()){
    const x=j?.5*(cell.l+v.cells[j-1].r):front?v.l:min(v.l,v.join-.095*room.custom.sign)
    const X=j+1<v.cells.length?.5*(cell.r+v.cells[j+1].l):front?v.r:max(v.r,v.join-.095*room.custom.sign)
    const y=front?0:v.a,Y=v.b+.2
    const d=Y-y,w=X-x,a=cell.x
    const rows=Math.ceil(d/.318),cols=Math.ceil(w/.318)
    for(let k=0;k<=rows;k++)for(let i=0;i<=cols;i++){
      const p=[x+w*i/cols,y+d*k/rows,0]
      const id=vert(p,up,67,p[0]-a,w*.5,light(...p,up,true))
      if(i&&k)quad(id-cols-2,id-cols-1,id-1,id)
    }
    face([x,y,cell.h],[w,0,0],[0,d,0],down,415,.528)
  }
  // A low metal divider takes the change in tile direction. Countersunk
  // fixings alternate across the two turned-down edges of the strip.
  const length=v.frontage==='centre'?2.077:front?3.628:2.287,join=v.b+.2,x0=v.mouth-length*.5
  const joint=tint(steel,light(v.mouth,join,.009,up))
  block(v.mouth,join,.0008,length,.061,.002,tint(joint,.344),131)
  block(v.mouth,join,.0012,length-.007,.049,.004,tint(joint,1.688),131)
  const holes=Math.ceil(length/.37)
  for(let i=0;i<holes;i++){
    const x=x0+length*(i+.5)/holes
    face([x-.005,join+(i%2?.007:-.015),.0058],[.01,0,0],[0,.01,0],up,131,1,ink)
  }
  for(const w of v.walls)box(w.x,w.y,w.z,w.X,w.Y,w.Z,65,.482)
  for(const a of v.sides){
    const f=wallFrame(a.x,a.y,a.nx,a.ny)
    cove(f,a.w)
  }
  for(const edge of [0,1]){
    const x=edge?v.mouth:v.entry,y=edge?v.b:v.a
    const half=edge?v.frontage==='centre'?1.07:front?1.83:1.16:front?1.2:0
    const spans=half?[[v.l,x-half],[x+half,v.r]]:[[v.l,v.r]]
    for(const [a,b] of spans)if(b-a>.018)cove(wallFrame(.5*(a+b),y,0,edge?-1:1),b-a)
  }
  for(const {x,y,d,half,h,j} of v.doors){
    const colour=j<0?grey:front?teal:g.doorPaint
    const primary=tint(colour,light(x,y,h-.018,down))
    const w=2*d
    block(x,y,h-.023,w+.046,2*half+.077,.037,tint(primary,.816),404)
    block(x,y,.002,w-.014,2*half-.072,.006,tint(steel,1.218),131)
    for(const s of pairs){
      const Y=y+s*(half-.013),X=x+s*(d+.009)
      const n=[0,-s,0],l=light(x,Y,1.482,n)
      block(x,Y,0,w+.047,.054,h,tint(colour,l),404)
      block(x,Y,.004,w+.049,.055,.151,tint(steel,l),131)
      block(X,y,h-.031,.025,2*half+.101,.082,primary,404)
      block(X+.016*s,y,h-.029,.009,2*half+.073,.008,tint(ink,l),404)
      for(const side of pairs){
        const XX=x+side*(d+.011)
        block(XX,Y,.086,.029,.087,h-.056,tint(colour,l),404)
        block(XX+.015*side,Y-.025*s,.082,.011,.008,h-.099,tint(ink,l),404)
        const f=wallFrame(XX+.016*side,Y+.024*s,side,0)
        if(front||j!==0)for(const z of [.181,.913,1.969])f.f(0,.001,z,.009,.009,tint(ink,l))
      }
    }
  }
  if(!front){
    const f=wallFrame(v.mouth,49.74,0,1)
    f.b(0,.011,2.251,2.462,.061,.084,g.doorPaint,404)
    f.b(0,.009,2.391,1.509,.036,.191,tint(teal,.92),404)
    letter('EQUIPMENT',f.at(0,.028,2.483),f.normal,.108,white,1.267,{tracking:.124})
    for(const s of pairs){
      f.b(1.158*s,-.106,0,.059,.286,2.298,g.doorPaint,404)
      f.b(1.178*s,.011,0,.084,.057,2.289,g.doorPaint,404)
      f.b(1.144*s,-.178,0,.052,.1,.152,steel,131)
    }
  }
}
function furnish(room,api,g){
  const v=room.custom.crossing
  for(const q of v.projects){
    const f=g.wallFrame(q.x,q.y,q.nx,q.ny)
    if(q.type==='flyer')courtSheet(api,g,f,q.art,q.w,.99,.011)
    else if(q.type==='large')courtSheet(api,g,f,q.art,q.w,.79,.047,true)
    else if(q.type==='locker')g.lockers(f,q.w,q.art%3)
    else if(q.type==='door')g.doors(f,false,g.doorPaint)
    else if(q.type==='case')schoolHonours(room,api,g,q,f)
    else if(q.type==='box')schoolPlinth(api,g,q,f)
    else if(q.type==='bars')schoolBars(api,g,q,f)
    else if(q.type==='seat')schoolBench(api,g,q,f)
    else if(q.type==='spring')schoolSpring(api,g,q,f)
    else if(q.type==='mats')schoolMatCart(api,g,q,f)
  }
}
export function buildGymWing(room,api,g){
  const {sign,turn,crossing:q}=room.custom
  const f=g.wallFrame(sign*(turn+2.036),15.8,0,-1)
  courtSheet(api,g,f,3,.483,1.077,.018)
  if(!q)return
  for(const a of q.notices||[])courtSheet(api,g,g.wallFrame(sign*a.x,15.8,0,-1),a.art,.693,1.083,.049,true)
  if(q.inlet)aisles(room,api,g,q.inlet,true)
  if(q.outlet)aisles(room,api,g,q.outlet,false)
  furnish(room,api,g)
  schoolTraining(room,api,g)
}

