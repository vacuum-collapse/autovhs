import {charter,precinct,amenity,servicePoint} from './civic-plan.js'
import {civicFS,civicInlay} from './civic-surfaces.js'
import {civicRoof,civicLantern,radialLight,historicWall,civicHeader,foundation} from './civic-structure.js'
import {retainedBay} from './civic-recess.js'
import {workstation} from './civic-office.js'
import {counterMotion} from './civic-service.js'
import {queueFittings,queueLane,collections} from './queue-lane.js'
import {writingShelf,grille,tellerMark,stripLights,kickPanels,cabinetPull,binder} from './queue-window.js'
import {issuerPlan,printHead,queueBoard} from './queue-machine.js'
import {queueFS,dots,grilleFS,dialFS} from './queue-surfaces.js'
import {printUV} from './printing.js'
import {glyphSheet} from './glyphs.js'

// The Registry. Each bay is cut from the same polar survey. The floor
// inlays, valley columns, service windows, numbered signs and circulation
// are laid out in that survey, including the operator's return path.
const {PI,abs,sin,cos,hypot,min,max,ceil,round}=Math
const TAU=2*PI,up=[0,0,1],down=[0,0,-1],front=[0,-1,0],back=[0,1,0]
const both=[-1,1]
const times=(p,s)=>[s*p[0],s*p[1],s*p[2]]
const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t]
const unit=p=>times(p,1/(hypot(...p)||1))
const tint=(l,c,w=1)=>{
  const rgb=[w*l[0]*c[0],w*l[1]*c[1],w*l[2]*c[2]]
  rgb.banks=l.banks
  return rgb
}
const basis=(x,y,a)=>{
  const c=cos(a),s=sin(a)
  return {x,y,a,point:(u,v,z)=>[x+c*u+s*v,y+c*v-s*u,z],dir:(u,v,z)=>[c*u+s*v,c*v-s*u,z]}
}
const at=(f,x,y,z)=>{
  const [u,v]=f.point(x,y,z)
  return z===undefined?{x:u,y:v}:{x:u,y:v,z}
}
const span=(bay,y)=>bay.inner+(bay.outer-bay.inner)*(y-bay.start)/(bay.end-bay.start)
const desks=['VALUATION','CLAIMS','RATES','LICENCES','ACCOUNTS','RECORDS','PAYMENTS']
const offices=[
  ['CIVIC SERVICES','REGISTRY','TICKETS','ONLY'],
  ['BOROUGH OFFICES','ENQUIRIES','APPOINTMENTS','ONLY'],
  ['TOWN HALL','CERTIFICATES','NO CASH','HERE'],
  ['CIVIC ANNEX','APPLICATIONS','FORMS','ONLY']
]
const surfaces={tile:1,wood:2,paint:3,yellow:4}
const floorKind=c=>c.family?699+c.family:150
const floorUV=c=>q=>[q[0],q[1]+32*c.floorIndex]
const floorTone=c=>mix([.379,.378,.333],[.358,.281,.227],c.age)

export function planMunicipal({entry,sign,node,r,wall,depth,profile,H}){
  const {density=.53,scale=.48,wear=.5,cleanliness=.62,disorder=.36,clutter=.44,age=.49,
    complexity=.48,ornament=.52,weirdness=.5,seed=0,material='auto'}=profile
  const x=entry,y=depth*.5
  const n=6+2*Math.floor(min(2.98,2.77*(.54*complexity+.46*r())))
  const survey=charter(profile,n,13.37+1.01*r(),4.08+.96*scale+.54*r(),6.85+.11*n+.74*scale)
  const {history,wedges}=survey
  const {family,notch,radius,height,top}=history
  // The chosen window can be the nearest or furthest on either side.
  // Route bends around the pedestal vary with its angle. Use local bits
  // so changing a finish, the number of seats or a legend never moves it.
  const roll=(seed&255)/256,reach=.08+.49*weirdness
  const sideBays=n/2-1
  const turn=roll<reach?1+Math.floor(roll*sideBays/reach):Math.floor(n/4)
  const target=(n+sign*turn)%n
  const office=survey.head||offices[history.variant]
  const labels=survey.desks||desks,palette=(seed>>>3)%4+4*family
  const floorIndex=surfaces[material]??(family===0?0:family===1?((seed>>>5)%7===0?2:0):
      family===2?((seed>>>5)%3?3:1):1)
  let desk=(seed>>>9)%desks.length
  const offered=r()<.29?17:11+Math.floor(88*r())
  const number=history.anomaly==='tube'&&history.variant===0?74:offered
  const clock=r()<.51+.48*ornament
  const bays=[],practicals=[],lights=[]
  const cool=[.671,.964,1.052],warm=[1.241,.893,.548],white=[.989,1.019,.843]
  const lamp=(bay,f,u,v,z,e,color=white,w=.51,h=.16)=>{
    const p=f.point(u,v,z)
    const power=e
    if(power>0)practicals.push([...p,power,...color,w,h])
    bay.lamps.push({u,v,z,power,color,w,h})
  }
  let station=0
  for(let k=0;k<n;k++){
    const {angle,arc,start,inner}=wedges[k],f=basis(x,y,angle)
    const portal=k===0||k===n/2,main=k===target
    const [outer,end]=precinct(history,wedges[k],k,portal,radius,portal?2.45:2.08+.31*r(),
      portal?radius:radius+.5+(r()-.5)*(1.33+weirdness*2.08),seed)
    const counter=end-2.37,lit=main||portal||r()>.36+.37*wear
    const open=main||r()>.52
    const dim=!portal&&!main&&(k===n-1||k===1||!lit)
    const bay={k,angle,arc,portal,main,inner,start,outer,end,counter,lit,open,lamps:[],seats:[],
      station:portal?0:++station,dept:portal?'':main?office[1]:labels[desk++%labels.length],salt:r(),clutter:r()}
    bay.feature=material==='yellow'?'':amenity(history,bay,target,n)
    bay.primary=!!bay.feature&&k===(target+n/2)%n
    if(bay.feature){
      bay.dept=['PUBLIC ENQUIRIES',bay.primary?'CASHIERS':'RECEIPTS',bay.primary?'STRONG ROOM':'DEPOSIT',bay.primary?'SWIMMING HALL':'CLOAKROOM'][family]
      if(bay.primary)bay.lit=true
    }
    bays.push(bay)
    // One bank of twin strips per radial bay. Illumination stays in the
    // same physical place when the number of seats or forms changes.
    lamp(bay,f,0,start-.02,min([3.73,3.994,2.833,3.43][family],height-.64),portal?(k?.94:.29):dim?0:.77,portal||k%2?white:cool)
    lamp(bay,f,0,(start+counter)*.5+.18,[3.35,3.754,2.833,3.491][family],dim?0:portal?.59:.84,k%3===0?warm:cool)
    if(portal){
      lamp(bay,f,0,end-.74,family===2?2.798:3.08,k?.41:.29,white)
      const dir=k===0?1:-1
      const edge=y+dir*radius,join=dir<0?0:depth
      for(const side of both){
        wall(x+1.47*side,join,x+1.72*side,edge)
        wall(x+1.47*side,edge,x+outer*side,edge+dir*.21,0,height)
      }
      wall(x-1.47,edge,x+1.47,edge+dir*.21,2.44,height)
      wall(x-1.48,join,x-1.2,join-dir*.17)
      wall(x+1.2,join,x+1.48,join-dir*.17)
      wall(x-1.2,join,x+1.2,join-dir*.17,2.24,H)
      lights.push([x,join-2.36*dir,.51])
    }else{
      lamp(bay,f,0,counter-.68,family===2?2.803:2.91,main?.69:bay.primary?.59:lit?.51:.081,main?warm:white)
      if(main&&(family===1||family===2))for(const side of both){
        practicals.push([...f.point(1.59*side,counter-.197,2.38),.117,...(family===1?warm:cool),1.25,.079])
      }
      const deskLamp=bay.primary&&(family===1||family===2)?.283:!open||dim&&k!==n-1?0:main?.269:.211
      lamp(bay,f,.24,counter+1.29,2.62,deskLamp,cool)
    }
    // The daylight comes through the high lights. There is deliberately
    // less of it behind a timber grille or an unoccupied upper office.
    if(family===2&&bay.lit){
      practicals.push([...f.point(0,start+.942,5.247),.294,.814,.941,1.108,1.639,.731])
    }else if(!portal&&(family||history.frosted)){
      const z=family===1?.5*(height+2.67):family===3?.5*(height+1.53):.5*(height+2.7)
      const flux=(bay.lit?.159:.083)*(family===1?1.32:1)
      practicals.push([...f.point(0,counter-.317,z),flux,.771,.944,1.131,1.31,.501])
    }
    // Proxy cores at each valley, short enough that their corners cannot
    // project into the aisle. The diagonal walling is meshed separately.
    const tip=f.point(-inner,start,0)
    wall(tip[0]-.19,tip[1]-.19,tip[0]+.19,tip[1]+.19,0,height)
  }
  const pendants=[]
  for(let j=0;j<n;j++){
    const f=basis(x,y,bays[j].angle-bays[j].arc)
    const [u,v]=f.point(0,3.77)
    const power=j%3===0?.36:.441
    practicals.push([u,v,height-.48,power,...(j%3===0?warm:cool),.21,.21])
    if((family||history.frosted)&&j%2===0){
      const flux=family===2?.325:family===3?.29:.236
      const color=family===1?[1.034,.883,.693]:[.811,.938,1.137]
      practicals.push([...f.point(0,2.89,height+.309),flux,...color,1.121,.612])
    }
    pendants.push({x:u,y:v,power})
  }
  // Opposite faces of the sign belong to a single suspended cabinet.
  const board={x,y,z:3.17}
  const dispenser={x:x-.12*sign,y:y-5.06,z:1.143}
  const issuer=issuerPlan(history,seed)
  const notice=clutter>.054&&material!=='yellow'&&(history.family===2||issuer.revision===1&&weirdness>.465)
  practicals.push([dispenser.x+issuer.key,dispenser.y-.019,issuer.late?1.171:1.16,.021,1.0,.65,.36,.065,.028])
  const stops=[],b=bays[target],f=basis(x,y,b.angle),s=b.counter
  const service=servicePoint(history,f,s)
  const pane=f.point(0,s-.041,1.766)
  const mirrors=[{point:pane,normal:f.dir(0,-1,0),width:1.698,height:1.241,coating:'store',
    region:[pane[0]-5.5,pane[1]-5.5,pane[0]+5.5,pane[1]+5.5]}]
  const route=(u,v,radius)=>{const p=f.point(u*sign,v);node(p[0],p[1],radius)}
  const stop=(type,p,q,dir)=>stops.push({type,x:p.x,y:p.y,atX:q.x,atY:q.y,z:q.z,sign:dir})
  node(x,y-8.67)
  node(x,y-6.15,.28)
  stop('ticket',{x,y:y-6.15},dispenser,sign)
  node(x+1.27*sign,y-6.09,.61)
  const slope=cos(b.angle),leading=max(0,-slope),trailing=max(0,slope-.5)*3.236
  node(x+1.48*sign,y-2.89-2.73*leading,1.23)
  route(.95-.88*leading,3.76+1.62*leading,1.57)
  route(.32,6.34,1.22)
  route(.18,s-2.28,.6)
  route(.02,s-1.52,.25)
  stop('call',at(f,.02*sign,s-1.52),at(f,0,s-.096,1.415),-sign)
  if(service)stops.at(-1).linger=service.kind==='shutter'?2.04:service.reverse?3.55:2.84
  const copy=at(f,-.179,s-.442,1.03)
  route(-.76,s-1.48,.46)
  route(-.84,6.1-.44*trailing,1.07)
  // On the long route the opposite bearing is measured independently.
  // Unequal radial wedges mean it cannot be derived by turning 180°.
  const former=bays.find(row=>row.primary)
  const visit=!!former&&history.follow&&(!!service||family===0)
  let trace=null
  if(former){
    const t=basis(x,y,former.angle),stopY=former.counter
    const register=-.5*(span(former,stopY)+1)
    const [u,v,z]=[[register+.091,-.65,1.054],[-.126,-.44,1.03],[-.043,-.79,1.122],[1.029,-.234,1.233]][family]
    const facing=at(t,u,stopY+v,z)
    const source=family===0?facing:at(t,0,stopY-(family===3?.91:family===2?.525:.051),family===2?.853:1.168)
    trace={kind:former.feature,...facing,visit,source,station:former.station,
      first:family===0?at(t,register-.078,stopY-.492,1.057):at(t,0,stopY-.15,family===3?1.034:family===2?1.651:1.422)}
    if(visit){
      const offset=family===3?.491:family===2?-.091:family===0?register+.163:-.16
      const gap=family===3?2.36:family===2?2.29:1.86
      const move=(u,v,radius)=>{const a=t.point(u,v);node(a[0],a[1],radius)}
      node(x+.131*sign,y+.424,1.79)
      move(-.373*sign,5.67,1.41)
      move(offset*.71,stopY-gap-1.32,.93)
      move(offset,stopY-gap,.234)
      stop('counterpart',at(t,offset,stopY-gap),facing,sign)
      const exitSide=sign>0?.777:-.768
      move(exitSide,stopY-gap-.3,.438)
      move(.744*sign,5.31,1.12)
    }
  }
  const returning=visit?-sign:sign
  if(visit){
    const along=max(0,cos(former.angle)-.5)*3.236
    node(x+(3.03-1.35*along)*returning,y+3.4+1.44*along,1.29)
  }else node(x+(3.03-1.35*trailing)*sign,y+3.4+1.44*trailing,1.29)
  node(x+1.48*returning,y+5.33,.81)
  stop('recheck',{x:x+1.48*returning,y:y+5.33},{x,y:y+.126,z:board.z},-returning)
  node(x+.12*returning,y+8.45,1.64)
  node(x,y+radius+.61,1.38)
  node(x,depth-1.66)
  // Fit actual grouped beams. No furniture in the through aisle or
  // counter turning pocket. Every seat in a group has its own moulding.
  for(const bay of bays){
    const {main,portal,k,start,end,counter,angle}=bay
    const f=basis(x,y,angle)
    for(const side of both){
      if(bay.primary&&visit||bay.feature&&side===(k%2?1:-1))continue
      if(main&&side===-sign||k===0&&side===sign)continue
      const take=r(),length=r(),dye=r()
      if(!density||take>density*(1.08+.31*(1-density)))continue
      const fit=family?Math.floor(((portal?end:counter-1.11)-start-.59)/.606):6
      const n=min(main?4:6,2+round(density*3.2+length),fit)
      if(n<2)continue
      const mid=portal?(start+end)*.5+.14:(start+counter-1.11)*.5
      const width=family?min(span(bay,mid+n*.31),span(bay,mid-n*.31)):span(bay,mid+n*.31)
      const u=side*(width-.56)
      const p=at(f,u,mid)
      bay.seats.push({...p,n,side,u,mid,a:angle-side*PI*.5,seed:dye})
    }
  }
  const machine={x:dispenser.x,y:dispenser.y+.167}
  const occluders=[[machine,.23,.216,.063,.982],[machine,issuer.late?.415:.462,.33,.978,issuer.late?1.38:1.365]]
  for(const bay of bays){
    const frame=basis(x,y,bay.angle)
    if(!bay.portal&&!bay.feature){
      const counter={...at(frame,0,bay.counter-.19),a:bay.angle}
      occluders.push([counter,2*span(bay,bay.counter),.406,.934,1.043])
    }
    for(const seat of bay.seats){
      const pose={x:seat.x,y:seat.y,a:seat.a}
      occluders.push([pose,.585*seat.n,.484,.369,.457])
    }
  }
  const postbox=queueFittings(history,bays,sign,x,y,density,material,occluders)
  const selected=bays[target].station
  // At some rebuilt counters the printed number refers to the same
  // visitor, but the operator peering at the other side of the box can
  // still read the instruction to attend the former service instead.
  const reverseStation=visit&&weirdness>.411&&history.variant!==3?trace.station:selected
  const reverseClock=clock&&((history.reverse&&history.anomaly==='tube')||
    (visit&&history.variant===3&&weirdness>.519))
  return {exit:entry,door:2.4,custom:{type:'municipal',centerX:x,centerY:y,sign,number,stops,bays,
    selected,reverseStation,reverseClock,clock,board,dispenser,issuer,mirrors,notice,postbox,copy,notch,radius,height,top,lights,practicals,pendants,occluders,
    ...history,trace,service,palette,floorIndex,material,office,density,age,clutter,cleanliness,
    disorder,ornament,wear,scale,noAuto:true}}
}

// Geometry for the hall uses local frames. X runs across a counter, Y
// points into its office, and Z is always floor height. The point and
// normal use the same basis for metal highlights across bevels.
export function buildMunicipal(room,api){
  const c=room.custom
  const center=basis(c.centerX,c.centerY,0)
  for(const bay of c.bays)buildBay(c,bay,api)
  canopy(c,center,api)
  takeNumber(c,api)
  queueBoard(tools(api,center),c)
  const box=c.postbox
  if(box)collections(tools(api,basis(box.x,box.y,box.a)),c)
}

const zinc=[.72,.728,.691],steel=[.356,.372,.398],brass=[.494,.321,.135],bronze=[.233,.148,.073],
  dark=[.047,.042,.034],ink=[.023,.024,.021],ivory=[.814,.791,.694],cream=[.648,.612,.511],
  walnut=[.289,.155,.076],paper=[.824,.801,.693],white=[1,1,1]
const tones=[
  [[.161,.273,.246],[.309,.119,.067],[.082,.141,.129]],
  [[.252,.286,.164],[.552,.236,.053],[.103,.122,.069]],
  [[.28,.181,.109],[.097,.199,.177],[.166,.084,.056]],
  [[.132,.192,.207],[.409,.119,.047],[.068,.117,.127]],
  // Rates and valuation counters among the old stone arcades.
  [[.233,.117,.059],[.289,.071,.036],[.121,.064,.038]],
  [[.124,.175,.146],[.239,.069,.023],[.081,.061,.041]],
  [[.168,.109,.068],[.342,.203,.072],[.126,.077,.037]],
  [[.246,.143,.078],[.203,.107,.079],[.064,.093,.083]],
  // Steel cupboards, phenolic laminate and aged enamel.
  [[.136,.16,.177],[.542,.223,.041],[.056,.092,.135]],
  [[.25,.214,.152],[.388,.122,.079],[.079,.11,.129]],
  [[.099,.16,.218],[.39,.133,.066],[.055,.084,.098]],
  [[.213,.243,.208],[.153,.201,.207],[.14,.167,.159]],
  // Glazed bottle-green and teal along the baths' old circulation.
  [[.061,.203,.141],[.44,.151,.064],[.029,.138,.101]],
  [[.063,.178,.177],[.42,.155,.06],[.034,.129,.135]],
  [[.097,.231,.186],[.171,.227,.221],[.037,.122,.104]],
  [[.132,.259,.211],[.523,.222,.079],[.051,.142,.118]]
]
const delta=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
function tools(api,f){
  const {point:p,dir:d}=f
  const rotate=v=>d(...v),place=v=>p(...v)
  const lit=(xyz,n,c=white,w=1)=>tint(api.light(...place(xyz),rotate(n)),c,w)
  const sub=(u,v,a=0)=>tools(api,basis(...p(u,v,f.a+a)))
  function patch(A,B,C,D,n,m,color=white,step=.52,oc=null,uv=null){
    const len=max(distance(A,B),distance(C,D)),dep=max(distance(A,C),distance(B,D))
    const nx=ceil(len/step),ny=ceil(dep/step),N=rotate(n)
    for(let j=0;j<=ny;j++){
      const v=j/ny,a=mix(A,C,v),b=mix(B,D,v)
      for(let i=0;i<=nx;i++){
        const u=i/nx,q=mix(a,b,u),pos=place(q),w=oc?oc(q,u,v):1
        const l=tint(api.light(...pos,N,m===150||m>=700&&m<=702),color,w)
        const coords=uv?uv(q,u,v):[u*len,v*dep]
        const index=api.vert(pos,N,m,coords[0],coords[1],l)
        if(i&&j)api.quad(index-nx-2,index-nx-1,index-1,index)
      }
    }
  }
  // Flat panels with independent metric texture dimensions.
  function panel(x,y,z,w,h,color,m=20,step=.42,bottom=false,oc=null){
    const a=x-w/2,b=x+w/2,l=z-h/2,t=z+h/2
    patch([a,y,l],[b,y,l],[a,y,t],[b,y,t],bottom?back:front,m,color,step,oc)
  }
  function card(x,y,z,w,h,color,m=20,uv=[0,0,1,1],fixed=null){
    const a=x-w/2,b=x+w/2,l=z-h/2,t=z+h/2,N=d(...front)
    const v=fixed||lit([x,y,z],front,color)
    const i=api.vert(p(a,y,l),N,m,uv[0],uv[1],v)
    api.vert(p(b,y,l),N,m,uv[2],uv[1],v)
    api.vert(p(a,y,t),N,m,uv[0],uv[3],v)
    api.vert(p(b,y,t),N,m,uv[2],uv[3],v)
    api.quad(i,i+1,i+2,i+3)
  }
  function rect(x,y,z,w,t,color,m=20,n=up,fixed=null){
    api.face(p(x-w*.5,y-t*.5,z),d(w,0,0),d(0,t,0),rotate(n),m,20,fixed||lit([x,y,z],n,color))
  }
  // Plinth shadows use the engine's translucent contact pass. Keep the
  // feather over the floor and place the lacquered faces at real heights.
  const shadow=(x,y,w,t,z=.004)=>rect(x,y,z,w,t,ink,15,up,ink)
  const glaze=(x,y,z,w,h,m=71)=>api.face(p(x-w/2,y,z-h/2),d(w,0,0),d(0,0,h),rotate(front),m,6,steel)
  function block(x,y,z,w,b,h,color,m=20,bevel=0,fixed=null){
    const center=[x,y,z],half=[w*.5,b*.5,h*.5],o=place(center)
    const light=fixed||api.light(...o,up)
    const sides=[]
    const shade=n=>{
      if(fixed)return fixed
      const axis=abs(n[0])>.81?0:abs(n[1])>.81?1:2
      const k=axis*2+(n[axis]>0?1:0)
      let sun=sides[k]
      if(!sun){
        const normal=[0,0,0],q=center.slice()
        normal[axis]=Math.sign(n[axis])||1;q[axis]+=half[axis]*normal[axis]
        const direct=api.light(...place(q),rotate(normal))
        sun=tint(mix(direct,light,axis===2?.061:.183),color)
        sun.banks=direct.banks
        sides[k]=sun
      }
      return sun
    }
    if(bevel>0){
      api.rounded(center,half,bevel,place,rotate,m,shade)
      return
    }
    const a=x-w*.5,t=y-b*.5,l=z-h*.5,u=d(w,0,0),v=d(0,b,0),k=[0,0,h]
    for(const s of both){
      const U=[s,0,0],V=[0,s,0],Z=[0,0,s]
      api.face(p(x+s*w/2,t,l),v,k,rotate(U),m,20,shade(U))
      api.face(p(a,y+s*b/2,l),u,k,rotate(V),m,20,shade(V))
      if(s>0||l>.001)api.face(p(a,t,z+s*h/2),u,v,Z,m,20,shade(Z))
    }
  }
  function rod(a,b,r,color,m=43,n=9,fixed=null){
    api.tube(place(a),place(b),r,m,fixed||lit(mix(a,b,.5),up,color,.68),n)
  }
  function disc(x,y,z,r,color,m=20,segments=16,fixed=null,offset=0){
    const normal=rotate(front),q=[x,y,z],shine=fixed||lit(q,front,color)
    const center=api.vert(place(q),normal,m,offset+.5,.5,shine)
    for(let i=0;i<=segments;i++){
      const a=i/segments*TAU
      const k=api.vert(p(x+r*cos(a),y,z+r*sin(a)),normal,m,offset+.5+.5*cos(a),.5+.5*sin(a),shine)
      // Pair adjacent wedges so their common radius uses one diagonal.
      if(i&&!(i%2))api.quad(k-2,center,k-1,k)
      else if(i===segments)api.quad(k-1,center,k,center)
    }
  }
  function screw(x,y,z,r=.005){
    disc(x,y,z,r,zinc,43,7)
    const a=cos(x*736+y*341+z*801)
    rod([x-r*.72,y-.0006,z+r*.41*a],[x+r*.72,y-.0006,z-r*.41*a],r*.126,dark,20,4)
  }
  const label=(s,x,y,z,h,ink,w,opt)=>api.letter?.(s,p(x,y,z),rotate(front),h,ink,w,opt)
  return {api,p,d,f,lit,patch,panel,block,rect,card,shadow,rod,disc,screw,label,sub,glaze}
}

function buildBay(c,bay,api){
  const g=tools(api,basis(c.centerX,c.centerY,bay.angle))
  const {patch,block,sub}=g
  const {inner:l,outer:w,start:r,end:R,counter:s,portal,main,k}=bay
  const {height:h}=c
  const tone=floorTone(c),survey=floorUV(c)
  const oc=q=>{
    const [x,y]=q,u=abs(x)
    const jamb=hypot(l-u,y-r)
    let w=1-.66*Math.exp(-jamb*jamb*4)
    if(y>=r){
      const edge=max(.001,span(bay,y)-u)
      w*=1-.56*Math.exp(-edge*6)-.16*Math.exp(-edge*1.6)
      const behind=portal?y>R-.7&&u>1.46:R-y<.55||abs(y-s)<.7
      if(behind)w*=1-.72*Math.exp(-abs(y-(portal||R-y<.55?R:s))*7)
      for(const b of bay.seats){
        const d=hypot(max(0,abs(y-b.mid)-.28*b.n),x-b.u)
        w*=1-.16*Math.exp(-d*d*4.12)
      }
    }
    return w
  }
  patch([0,0,0],[0,0,0],[-l,r,0],[l,r,0],up,floorKind(c),tone,.18,oc,survey)
  patch([-l,r,0],[l,r,0],[-w,R,0],[w,R,0],up,floorKind(c),tone,.184,oc,survey)
  if(!civicRoof(c,bay,g))registryCover(c,bay,g)
  for(const side of both){
    const shift=Math.atan2(side*(w-l),R-r),length=hypot(w-l,R-r)
    const wall=sub(side*(w+l)/2,(r+R)*.5,side*PI/2+shift)
    wallFinish(wall,c,length,h,false)
    // Place the notice and foundation stone in the clear span before the
    // desk. Offset them into the first half-bay when a vault has a centre
    // pier, so no support can run through the raised lettering.
    if(main||portal){
      const extent=(portal?R:s)-r,run=length*extent/(R-r)
      const split=c.family===1&&extent>4.86&&c.ornament>.175
      const site=side*(length*.5-run*(split?.25:.5))
      const mount=wall.sub(site,0)
      if(side<0){
        if(run>1.91)notices(mount,c,bay)
        else poster(mount,c.family,1.752,.724)
      }else if(main&&c.material!=='yellow')foundation(mount,c)
    }
    if(!portal&&side>0&&bay.salt<.76){
      // A restrained brass rail continues past the vinyl corners.
      const rail=wall.sub(0,-.076)
      const z=1.006,q=length*.38
      rail.rod([-q,0,z],[q,0,z],.024,brass,31)
      for(let j=0;j<=4;j++){
        const x=-q+.5*q*j
        rail.rod([x,0,z],[x,0,z-.071],.011,bronze,31,6)
        rail.rod([x,0,z-.071],[x,.076,z-.071],.011,bronze,31,6)
      }
    }
  }
  if(portal)passage(c,bay,g)
  else counter(c,bay,g)
  for(const lamp of bay.lamps){
    const ceiling=!portal&&lamp.v>s?2.871:c.gallery||h
    fluorescent(g,lamp,ceiling)
  }
  for(const beam of bay.seats)seating(c,bay,tools(api,basis(beam.x,beam.y,beam.a)),beam)
  if(bay.queue)for(const lane of bay.queue)queueLane(g,lane)
}

function registryCover(c,bay,g){
  const {patch,block,sub}=g
  const {inner:l,outer:w,start:r,end:R}=bay
  const {height:h}=c
  const scale=3.31/c.notch,U=l*scale,V=r*scale
  const roof=[.486,.453,.38]
  patch([-U,V,h],[U,V,h],[-l,r,h],[l,r,h],down,151,roof,.42,null,q=>q)
  patch([-l,r,h],[l,r,h],[-w,R,h],[w,R,h],down,151,roof,.46,null,q=>q)
  // Cast blades stand at the re-entrant corners. Each one carries a
  // radial rib and a narrow, slightly inset fluted tile apron.
  const phi=bay.arc,ax=sub(0,0,-phi)
  ax.block(0,c.notch,h/2,.529,.52,h,cream,151)
  ax.block(0,c.notch,.087,.58,.58,.174,dark,44)
  ax.block(0,c.notch,1.08,.567,.57,.047,bronze,31)
  ax.block(0,c.notch,h-.24,.66,.654,.48,ivory,151)
  ax.panel(0,c.notch-.265,(h+.63)*.5,.384,h-1.74,tones[c.palette][0],156,.42)
  ax.block(0,(c.notch+3.26)/2,h-.167,.36,c.notch-3.18,.332,cream,151)
  ax.block(0,(c.notch+3.26)/2,h-.354,.285,c.notch-3.15,.048,bronze,31)
  block(0,r,h-.156,l*2+.06,.381,.31,cream,151)
  block(0,r,h-.328,l*2,.241,.045,walnut,29)
}

function wallFinish(g,c,length,h,corridor){
  if(historicWall(g,c,length,h,corridor,tones[c.palette]))return
  const {panel,block}=g
  const shade=(q,u,v)=>(1-.47*Math.exp(-7*q[2])-.27*Math.exp((q[2]-h)*6))*
    (1-.32*Math.exp(-length*min(u,1-u)*7))
  const yellow=c.material==='yellow',oak=c.material==='wood'
  const scheme=yellow?[.548,.493,.246]:oak?walnut:tones[c.palette][0]
  const wall=yellow?white:mix(ivory,[.626,.567,.471],c.age)
  panel(0,0,h/2,length,h,wall,yellow?0:c.material==='paint'?152:151,.36,false,shade)
  panel(0,-.012,.612,length,1.04,scheme,oak?29:152,.3,false,shade)
  block(0,-.028,.079,length,.054,.158,tones[c.palette][2],44)
  block(0,-.039,.146,length,.052,.025,bronze,31)
  block(0,-.018,1.146,length,.038,.06,walnut,29)
  block(0,-.035,1.172,length,.041,.013,brass,31)
  block(0,-.031,h-.056,length,.072,.112,cream,151)
  if(!corridor){
    block(0,-.022,h-.198,length,.054,.142,tones[c.palette][2],156)
    for(let i=1,n=round(length/1.26);i<n;i++){
      const x=length*(i/n-.5)
      panel(x,-.013,.65,.005,.948,ink,20,.96)
    }
  }
}

function passage(c,bay,g){
  const {block,patch,panel,sub}=g
  const {end:r,outer:w,k}=bay
  const h=2.76,s=c.centerY,L=s-r,y=(s+r)*.5
  const oc=q=>1-.51*Math.exp(-7*(1.47-abs(q[0])))
  patch([-1.47,r,0],[1.47,r,0],[-1.47,s,0],[1.47,s,0],up,floorKind(c),
    floorTone(c),.142,oc,floorUV(c))
  patch([-1.48,r,h],[1.48,r,h],[-1.48,s,h],[1.48,s,h],down,2,white,.24,null,q=>[q[0],q[1]])
  for(const side of both){
    wallFinish(sub(1.47*side,y,side*PI/2),c,L,h,true)
    block(side*(w+1.47)*.5,r+.113,c.height/2,w-1.47,.21,c.height,cream,151)
    panel(side*(w+1.47)*.5,r-.016,1.211,w-1.47,2.422,cream,151,.29)
    block(side*1.468,r+.103,1.218,.087,.291,2.436,bronze,31)
    block(side*1.364,s-.085,1.12,.33,.17,2.24,cream,151)
    block(side*1.21,s-.096,1.122,.046,.183,2.244,bronze,31)
  }
  const drop=c.height-2.44
  block(0,r+.11,2.44+drop/2,2.94,.22,drop,cream,151)
  panel(0,r-.016,2.417+drop/2,2*w,drop+.046,cream,151,.295)
  block(0,r-.045,2.413,2*w,.116,.064,bronze,31)
  block(0,r+.103,2.44,3.019,.291,.081,bronze,31)
  block(0,r,.005,2.96,.144,.01,brass,31)
  block(0,s-.085,2.5,2.94,.17,.52,cream,151)
  block(0,s-.096,2.24,2.439,.183,.043,bronze,31)
  for(let i=1;i<=L/.6;i++){
    block(0,r+.6*i,h-.008,2.95,.016,.016,steel,28)
  }
  for(const side of both)block(.6*side,y,h-.006,.016,L,.012,steel,28)
  // Stainless notices are on the side from which they can be read.
  const inner=sub(0,r-.026),outer=sub(0,r+.23,PI)
  const a=k===0?inner:outer
  a.block(0,-.031,2.612,1.78,.066,.247,tones[c.palette][2],40)
  a.label(k===0?'WAY OUT':c.office[0],0,-.068,2.61,.12,ivory,1.63,{tracking:.16})
  if(k!==0){
    inner.block(0,-.024,2.761,1.052,.049,.309,tones[c.palette][2],40)
    inner.label('ENTRANCE',0,-.052,2.76,.12,ivory,.946)
  }
  poster(inner.sub((k===0?1:-1)*1.957,0),k===0?c.family:0,1.518,.982,false)
  const foyer=g.sub(k===0?1.47:-1.47,y-.6,k===0?PI/2:-PI/2)
  notices(foyer,c,bay)
}

function fluorescent(g,q,ceiling){
  const {sub}=g,f=sub(q.u,q.v),{block,rod,rect}=f
  const {power,color,z}=q
  const on=power>0
  for(const side of both){
    const x=side*.51
    rod([x,0,z+.087],[x,0,ceiling],.009,steel,43,6)
    block(x,0,ceiling-.012,.067,.067,.025,steel,28)
    block(side*.642,0,z+.042,.029,.326,.098,cream,40)
  }
  block(0,0,z+.076,1.26,.306,.073,cream,40)
  block(0,0,z+.034,1.28,.302,.038,steel,40)
  rect(0,0,z,1.25,.285,cream,158,down,on?times(color,.84+.28*power):[.073,.081,.079])
  for(const side of both){
    block(0,side*.15,z+.016,1.294,.014,.049,cream,40)
    block(side*.461,-.151,z+.029,.063,.022,.054,steel,43)
  }
}

// Moulded fibreglass shells on a common crossbeam. The return around the
// edge and the reverse shell follow the pressing. Missing seats leave the
// threaded mounting plate in place between their neighbours.
const seatLine=[
  [.258,.394,.907,.2],[.257,.428,.97,.72],[.226,.453,1,.95],[.073,.432,1,1],
  [-.099,.423,.96,1],[-.17,.449,.91,.94],[-.202,.508,.88,.84],[-.213,.598,.9,.82],
  [-.253,.739,.94,1],[-.31,.84,.937,1],[-.324,.868,.826,.86],[-.332,.873,.732,.64]
]
function seating(c,bay,g,beam){
  const {block,rod,shadow,api,p,d,lit}=g
  const {n,seed}=beam
  const L=n*.59
  const strip=tones[c.palette][1],accent=tones[c.palette][0]
  const foot=dark
  block(0,-.013,.331,L-.076,.092,.093,steel,40)

  for(const s of both){
    const x=s*(L*.5-.412)
    block(x,-.013,.177,.083,.086,.311,steel,40)
    block(x,-.004,.044,.091,.48,.052,zinc,43)
    for(const k of both){
      block(x,k*.197,.015,.1,.078,.03,foot)
      shadow(x,k*.197,.412,.319)
    }
    const a=s*(L*.5-.066)
    rod([a,.031,.331],[a,.037,.606],.017,steel,43)
    block(a,.023,.615,.061,.356,.049,dark,152,.016)
    rod([a,-.127,.615],[a,-.124,.334],.017,steel,43)
  }
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*.59
    const dye=times(seed>.79?accent:strip,.907+.123*sin(i*31.4+seed*3.1))
    block(x,-.006,.39,.263,.236,.032,steel,40)
    if(i===1&&n>=4&&seed<c.age*(1-c.cleanliness)*.66){
      for(const s of both)rod([x+s*.093,0,.394],[x+s*.093,0,.427],.009,zinc,43,6)
      continue
    }
    const direct=lit([x,0,.47],up,dye)
    const reflect=lit([x,-.21,.77],back,dye)
    const underside=lit([x,-.22,.77],front,dye,.91)
    const widths=[-1,-.87,-.47,0,.47,.87,1],end=seatLine.length-1
    for(let j=0;j<=end;j++){
      const [y,z,w,bow]=seatLine[j]
      const prev=seatLine[max(j-1,0)],next=seatLine[min(j+1,end)]
      const ny=next[1]-prev[1],nz=prev[0]-next[0],r=1/hypot(ny,nz)
      for(let k=0;k<widths.length;k++){
        const u=widths[k],curve=(u*u*.034+.013*u**6)*bow
        const rise=curve*nz*r-(j>=end-1?.048*u**6:0)
        const along=curve*ny*r-(j===0?.025*u**6:0)
        const normal=unit([-(.28*u+.16*u**5)*bow,ny*r,nz*r])
        const q=[x+.259*w*u,y+along,z+rise]
        const shade=mix(reflect,direct,max(0,normal[2]))
        const fade=1-.29*Math.exp(-.5*(j-4.9)**2)
        const a=api.vert(p(...q),d(...normal),152,(u+1)*.5,j/end,times(shade,fade))
        const b=api.vert(p(...delta(q,times(normal,.014))),d(...times(normal,-1)),152,
          (u+1)*.5,j/end,times(underside,.64+.34*j/end))
        if(k&&j){
          const t=widths.length*2
          api.quad(a-t-2,a-t,a-2,a)
          api.quad(b-t-2,b-t,b-2,b)
        }
        if((j===0||j===end)&&k)api.quad(a-2,b-2,a,b)
        if((k===0||k===widths.length-1)&&j)api.quad(a-widths.length*2,b-widths.length*2,a,b)
      }
    }
  }
}

// Reading order on the press sheet is top to bottom. Geometry is
// specified from the floor up, so the two V coordinates are reversed.
function sheet(g,key,x,y,z,h){
  const [u,v]=printUV('civic'+key,0,0),[s,t]=printUV('civic'+key,1,1)
  g.card(x,y,z,h*.70757,h,white,600,[u,t,s,v])
}
function poster(g,key,z,h,glass=true){
  const w=h*.70757
  g.block(0,-.021,z,w+.096,.04,h+.096,walnut,29,.005)
  g.card(0,-.042,z,w+.054,h+.054,cream,152)
  sheet(g,key,0,-.044,z,h)
  for(const s of both){
    g.block(0,-.047,z+(h*.5+.036)*s,w+.106,.025,.022,bronze,31)
    g.block((w*.5+.036)*s,-.047,z,.022,.025,h+.05,bronze,31)
    g.screw(s*(w*.5+.036),-.06,z-.307,.0052)
    g.screw(s*(w*.5+.036),-.06,z+.307,.0052)
  }
  if(glass)g.glaze(0,-.054,z,w+.045,h+.045)
}

function notices(g,c,b){
  const {block,panel,glaze,label,card}=g
  const z=1.738,W=1.308,H=.847
  block(0,-.037,z,W,.067,H,walnut,29)
  panel(0,-.074,z,W-.042,H-.05,[.32,.206,.103],30,.27)
  for(const s of both){
    block(s*W/2,-.068,z,.03,.063,H+.05,bronze,31)
    block(0,-.068,z+s*H/2,W,.063,.029,bronze,31)
  }
  card(0,-.081,z+.326,1.14,.122,tones[c.palette][2])
  label('PUBLIC NOTICES',0,-.085,z+.328,.059,ivory,.946,{tracking:.18})
  for(let j=-1;j<=1;j++){
    const x=.388*j,base=z-.038-.065*sin(j*91.42+b.salt*12)
    const h=j?.39:.43
    if(!j)sheet(g,b.main?c.family:b.k===0?2:0,x,-.079,base,h)
    else card(x,-.079,base,.301,h,j<0?cream:paper,159)
    card(x,-.083,base+h*.448,.024,.021,dark)
    if(j&&c.clutter>.36)card(x+.066,-.086,base-.162,.225,.096,j>0?[.65,.455,.12]:[.276,.411,.321],159)
  }
  glaze(0,-.093,z,W-.023,H-.025)
}

// A raised central lantern. The night glass is backed by a dark air
// space with strips of light at the sill. The round counter-sign hangs
// from rods through the centre of this drum.
function canopy(c,center,api){
  const {top,height:h,bays}=c
  const r=3.31
  const glass=[.132,.196,.183]
  for(const bay of bays){
    const q=bay.arc,L=r*sin(q),V=r*cos(q)
    const g=tools(api,basis(center.x,center.y,bay.angle))
    const {patch,block,panel,rod,rect}=g
    radialLight(c,bay,g,c.pendants[bay.k].power)
    if(civicLantern(c,bay,g))continue
    const n=2+round(c.ornament*2)
    const t=top-h
    patch([0,0,top],[0,0,top],[-L,V,top],[L,V,top],down,151,cream,.49)
    panel(0,V,(top+h)/2,2*L,t,glass,32,.37)
    block(0,V,h+.018,L*2+.024,.154,.176,bronze,31)
    block(0,V-.032,h-.051,L*2+.014,.119,.052,walnut,29)
    block(0,V,top-.097,L*2+.037,.133,.195,walnut,29)
    for(let j=0;j<n;j++){
      const x=L*(2*j/n-1)
      block(x,V-.049,(top+h)*.5,.049,.097,t,bronze,31)
      rod([0,0,top-.032],[x,V,top-.032],.037,steel,40,6)
    }
    const m=bay.k%3
    rect(0,V-.096,h+.11,2*L-.164,.092,white,21,down,
      m===1?[.134,.172,.177]:m===2?[.239,.202,.152]:[.373,.408,.378])
  }
}

// The ticket stock takes the same condensed bold die as the service
// notices. Address the ten cells by their measured bearings so an atlas
// repack cannot shift the paper without also changing the type.
function receiptType(){
  const [characters,across,rows,cell,scale,styles]=glyphSheet
  const [cap,widths]=styles.bold,base=Object.keys(styles).indexOf('bold')*characters.length
  const number=x=>x.toFixed(9)
  const cells=Array.from('0123456789',value=>{
    const i=characters.indexOf(value),index=base+i,[w,x,y]=widths[i]
    const u=(index%across+(x/scale+.5*w)/cell)/across
    const v=(Math.floor(index/across)+(y/scale-.5*cap)/cell)/rows
    return 'vec2('+number(u)+','+number(v)+')'
  })
  const dx=2*widths[characters.indexOf('0')][0]/(cell*across)
  return `
      const vec2 digits[10]=vec2[10](${cells.join(',')});
      vec2 ratio=vec2(${number(dx)},${number(-cap/(cell*rows))});
      vec2 page=vec2(p.x+(p.x<0.?.25:-.25),p.y);
      vec2 glyph=digits[clamp(digit,0,9)]+ratio*clamp(page,vec2(-.25,-.68),vec2(.25,.68));
      vec2 dx=dFdx(p)*ratio,dy=dFdy(p)*ratio;
      vec2 die=textureGrad(glyphAtlas,glyph,dx,dy).rg;
      vec2 dim=vec2(textureSize(glyphAtlas,0));
      float size=length((abs(dx)+abs(dy))*dim);
      float soft=max(.015,min(.222,.57*fwidth(die.g)));
      float imprint=mix(smoothstep(.494-soft,.494+soft,die.g),die.r,smoothstep(.74,2.1,size));
      mark=clamp(imprint*1.18,0.,1.)*(1.-smoothstep(.597,.68,abs(page.y)));
  `
}

export const municipalShader=`
  }else if(kind==150||(kind>=700&&kind<=702)){
    // Each bay owns a radial survey for the inset compass. The top
    // bits of its length carry the finish. Board cuts, tiles and dirt
    // stay in building space so they continue across the bay borders.
    float slab=floor((uv.y+1.)/32.);
    vec2 h=local.xy;
    vec2 survey=vec2(uv.x,uv.y-slab*32.);
    float radial=length(survey);
    float arm=abs(survey.x)+.286*(survey.y-5.73);
    float border=max(line(radial-3.54,.013),line(radial-3.82,.012));
    float arrow=line(arm,.021)*step(survey.y,5.92);
    float band=max(line(radial-3.68,.125),line(arm,.096));
    float way=line(abs(survey.x)-.721,.024)*smoothstep(4.08,4.14,survey.y);
    float pressure=tex(wear,h*vec2(.26,.08)).r;
    float wax=smoothstep(.16,.71,pressure+.27*finish.g);
    vec3 chips=tex(ceiling,h*3.94);
    vec3 grit=tex(carpet,h*1.72);
    float rub=tex(patina,h*.199).r;
    float gloss=1.,strip=0.;
    vec3 trim=vec3(.39,.55,.49);
    if(slab<.5){
      // Poured terrazzo divided by narrow brass expansion joints.
      vec2 q=fract(h*.833333+.5)-.5;
      float flake=smoothstep(.62,.85,grit.r+.37*(chips.g-.53));
      float stone=smoothstep(.47,.67,grit.g);
      c=vec3(.44+.308*chips.g+.173*grit.b+.232*stone+.4*flake+.137*finish.g);
      strip=.59*max(line(q.x,.00192),line(q.y,.00192));
    }else if(slab<1.5){
      // A replacement course of one-foot composition tile. Each tile
      // has its own dye lot. The pale speckle stops short of the grout.
      vec2 tile=h/.3048;
      vec2 joint=fract(tile+.5)-.5;
      float grout=max(line(joint.x,.0066),line(joint.y,.0066));
      float seam=max(line(joint.x,.015),line(joint.y,.015));
      float dye=hash(floor(tile));
      vec3 stock=mix(vec3(.754,.817,.76),vec3(1.079,1.103,.987),dye);
      float repair=smoothstep(.893,.929,hash(floor(tile*.33333)));
      c=stock*(.693+.328*grit.g+.212*chips.g+.128*finish.g);
      c*=mix(vec3(1.),vec3(.73,.656,.577),repair);
      c*=1.-.33*grout-.079*seam;
      gloss=1.17-.81*seam;
      trim=vec3(.306,.313,.318);
    }else if(slab<2.5){
      // Five narrow oak fingers per square, set in alternating grain.
      vec2 cell=h/.346;
      vec2 block=floor(cell);
      float flip=mod(block.x+block.y,2.);
      vec2 boards=mix(cell,cell.yx,flip)*vec2(5.,1.);
      vec2 joint=fract(boards+.5)-.5;
      float seam=max(line(joint.x,.011),line(joint.y,.0021));
      float cut=hash(floor(boards));
      vec2 pores=boards*vec2(.284,.18)+vec2(.034*chips.g+cut,cut*.29);
      vec3 grain=tex(patina,pores);
      float thread=tex(carpet,pores*vec2(.59,.157)).g;
      float streak=.544+.417*grain.g+.537*thread-.094*grain.r;
      c=mix(vec3(.48,.185,.057),vec3(.983,.579,.272),cut)*streak;
      c*=1.-.44*seam;
      gloss=.83-.36*seam+.22*flip;
      trim=vec3(.32,.33,.346);
    }else if(slab<3.5){
      // Resin over old repairs. The muted line loses paint before
      // the body of the floor, particularly under the queue.
      vec2 joint=fract(h*.351+.5)-.5;
      float seam=max(line(joint.x,.0014),line(joint.y,.0014));
      c=vec3(.443,.489,.51)*(.671+.371*grit.g+.26*finish.g+.163*chips.g);
      c*=1.-.31*seam;
      gloss=.516;
      trim=vec3(1.83,1.42,.621);
      way*=1.-.89*abrasion*smoothstep(.367,.529,pressure+.13*grit.g);
    }else{
      // Honey-coloured linoleum on a jute backing for the yellow finish.
      float seam=line(fract(h.x*.5+.5)-.5,.0012);
      c=vec3(.944,.784,.477)*(.593+.374*grit.g+.31*finish.g+.167*chips.g);
      c*=1.-.26*seam;
      trim=vec3(.624,.451,.328);
      gloss=.467;
    }
    float detail=smoothstep(.012,.39,upkeep.w);
    c*=mix(vec3(1.),trim,clamp(detail*band+way,0.,1.));
    ${civicInlay}
    c*=1.-.24*rub*soil-.13*pressure*abrasion-.287*muck;
    strip=max(detail*max(border,arrow),strip);
    c=mix(c,vec3(.67,.438,.164),strip);
    vec3 bump=normalize(n+vec3((grit.xy-.54)*.023,0.));
    vec3 streak=reflect(-v,bump);
    float bankFade=smoothstep(.019,.17,L.g);
    highlight(streak,.036+.068*(1.-wax),(.309+.54*wax+.327*strip)*bankFade);
    spec=.135*sheen(streak,.154)*bankFade;
    spec+=vec3(.023,.026,.023)*pow(1.-facing,3.)*smoothstep(.011,.17,L.g);
    float varnish=gloss*(1.-.493*muck-.237*abrasion);
    spec*=varnish;lobeGain*=varnish;
    polished=varnish*(.57+.48*wax);
  }else if(kind==151){
    // Dense precast limestone with a quiet combed grain and staggered
    // saw-cut joints. Keep the joins below the base and outside the jamb.
    vec2 q=uv*vec2(.812,1.643);
    q.x+=.5*mod(floor(q.y),2.);
    vec2 tile=fract(q);
    float joint=max(line(tile.x,.003),line(tile.y,.006));
    float shift=hash(floor(q));
    float grain=tex(ceiling,uv*vec2(.66,2.68)).g;
    float age=tex(plaster,uv*vec2(.195,.238)).g;
    c=vec3(.572+.36*grain+.2*age+.122*finish.g+.096*shift-.271*joint-.145*muck);
    highlight(reflect(-v,n),.192,.079*smoothstep(.03,.25,L.g));
  }else if(kind==152){
    float rubbed=tex(wear,plane*vec2(.704,2.81)).r;
    float resin=tex(patina,plane*.68).g;
    float scar=tex(patina,plane*vec2(.073,1.223)).r;
    c=vec3(.73+.245*resin+.198*finish.b-.15*muck+.074*rubbed);
    c*=1.-.209*scar*abrasion-.238*finish.r;
    highlight(reflect(-v,n),.052+.11*resin+.065*rubbed,(.15+.217*resin)*smoothstep(.021,.16,L.g));
    spec+=vec3(.028,.028,.021)*pow(1.-facing,3.);
  }else if(kind==153||kind==154||kind==884){
    // The dispenser advances the printed material along a curled strip.
    // The feed uses a bold print die. Both faces of the overhead display
    // use the same two digits on a seven-segment or matrix panel.
    bool ticket=kind==153,plaque=ticket&&uv.y>3.5;
    bool matrix=kind==154&&uv.y>1.5,estimate=kind==884;
    int number=int(floor(uv.x+.03125));
    vec2 uv0=vec2(clamp((uv.x-float(number))/.9375,0.,1.),uv.y);
    if(matrix)uv0.y-=2.;
    if(plaque)uv0.y-=4.;
    else if(ticket){
      float t=clamp((encounter-.8)/1.65,0.,1.);
      float feed=floor(96.*mix(t,t*t*(3.-2.*t),.36)+.001)/96.;
      if(uv0.y>=1.5){uv0.y-=2.;feed=1.;}
      float tooth=.0092*(1.-2.*abs(fract(uv0.x*27.)-.5));
      if(feed<=0.||uv0.y>feed-tooth)discard;
      uv0.y=feed-uv0.y;
    }else if(!estimate&&encounter<3.28)number-=1;
    vec2 p=(uv0-vec2(.5,plaque?.5:ticket?.515:.5))/(plaque?vec2(.958,.697):ticket?vec2(.904,.482):vec2(.951,.92));
    int digit=p.x<0.?number/10:number%10;
    const int bits[10]=int[10](63,6,91,79,102,109,125,7,127,111);
    int state=bits[clamp(digit,0,9)];
    vec2 d=vec2((p.x+(p.x<0.?.25:-.25))*5.04,p.y*2.);
    vec2 fd=fwidth(p)*vec2(4.,1.52);
    float aa=max(.013,max(fd.x,fd.y)*(ticket?.53:.65));
    vec2 a=abs(d);
    int h=a.y<.446?64:d.y>0.?1:8;
    int k=d.x<0.?(d.y>0.?32:16):(d.y>0.?2:4);
    vec2 dh=vec2(a.x,abs(a.y-(a.y<.446?0.:.894)));
    vec2 dv=abs(a-vec2(.474,.447));
    float H=max(max(dh.x-.446,dh.y-.078),dh.x+dh.y-.461);
    float V=max(max(dv.y-.406,dv.x-.078),dv.x+dv.y-.419);
    float shape=min((state&h)==0?1.:H,(state&k)==0?1.:V);
    float mark=1.-smoothstep(-aa,aa,shape);
    if(ticket){
      ${receiptType()}
      float serial=step(.154,uv0.x)*step(uv0.x,.846);
      float comb=hash(vec2(floor(uv0.x*89.),.2));
      float barcode=step(.48,comb)*line(uv0.y-.116,.044)*serial;
      float rules=max(line(uv0.y-.799,.009),line(uv0.y-.229,.004));
      float printhead=plaque?mark:max(mark,max(rules*serial,barcode));
      float tear=plaque?0.:step(.834,abs(2.*uv0.x-1.))*line(fract(uv0.y*19.)-.5,.092);
      c=mix(plaque?vec3(.924,.903,.852):vec3(.904,.874,.756),vec3(.009,.011,.014),clamp(1.158*printhead+.47*tear,0.,1.));
      irradiance=min(irradiance,vec3(1.44));
      c*=.835+.248*finish.g;
      highlight(reflect(-v,n),.22,.014);
    }else{
      float off=1.-smoothstep(-aa,aa,min(V,H));
      float lamp=1.-.91*smoothstep(3.19,3.226,encounter)*(1.-smoothstep(3.28,3.31,encounter));
      float haze=exp(-max(0.,shape)*8.2);
      float ribs=.938+.062*cos(uv0.y*244.);
      c=vec3(.018,.006,.003)+vec3(.028,.009,.005)*off;
      c+=lamp*ribs*(mark*vec3(4.72,.436,.009)+haze*vec3(.39,.028,.001));
      if(matrix){
        ${dots}
      }else if(estimate){
        c=vec3(.011,.005,.002)+mark*vec3(.938,.076,.008)+haze*vec3(.064,.002,.001);
      }
      irradiance=vec3(1.);
      highlight(reflect(-v,n),.052,.086+.13*finish.g);
      spec=vec3(.014*pow(1.-facing,3.));
    }
  ${grilleFS}
  }else if(kind==156){
    vec2 q=uv*vec2(16.,19.);
    q.x+=.5*mod(floor(q.y),2.);
    float d=distance(fract(q),vec2(.5));
    float holes=1.-smoothstep(.18,.34,d);
    holes=mix(holes,.21,smoothstep(.28,1.2,fwidth(uv.y)*19.));
    c=vec3(.81+.27*finish.b+.13*finish.g-1.01*holes);
    highlight(reflect(-v,n),.136,.17*(1.-holes));
  ${dialFS}
  }else if(kind==158){
    vec2 q=uv-.5;
    float stringer=exp(-sqr((abs(q.y)-.218)*7.2));
    float shadow=1.-smoothstep(.423,.515,abs(q.x));
    float cells=tex(diffuser,uv).g;
    c=vec3(.637+.521*stringer+.296*cells)*(.42+.61*shadow);
    if(L.g>.5)c*=2.6;
  }else if(kind==159){
    // Blank copies of a triplicate ruled form.
    float inside=step(.056,min(uv.x,1.-uv.x));
    float grid=line(fract(uv.y*17.)-.5,.031)*step(uv.y,.783)*step(.119,uv.y);
    float col=max(line(uv.x-.256,.003),line(uv.x-.766,.004))*step(uv.y,.734)*step(.169,uv.y);
    float band=max(line(uv.y-.819,.011),line(uv.y-.887,.004));
    c=mix(vec3(.916,.898,.831),vec3(.097,.154,.211),max(max(grid,col),band)*inside);
    c*=.83+.28*finish.g;
  ${civicFS}
  ${queueFS}
`

// A thermal slip follows the polished guide before curling under gravity.
// The second copy is already caught in the tray below the glass.
function receipt(g,number,duplicate=false){
  const {p,d,api}=g
  const path=duplicate?
    [[0,-.351,1.048],[.092,-.378,1.048],[.167,-.402,1.051],[.255,-.42,1.048],
      [.384,-.435,1.041],[.61,-.445,1.021],[1,-.448,.976]]:
    [[0,.013,1.163],[.117,-.002,1.163],[.23,-.017,1.162],[.37,-.035,1.158],
      [.51,-.051,1.149],[.63,-.063,1.138],[.79,-.076,1.121],[1,-.088,1.096]]
  for(let i=0;i<path.length;i++){
    const [v,y,z]=path[i],a=path[max(0,i-1)],b=path[min(path.length-1,i+1)]
    const n=unit(d(0,b[2]-a[2],a[1]-b[1]))
    for(const side of both){
      const q=p(side*.044,y,z+.0017*side*v)
      const l=api.light(...q,n)
      const u=number+(side===1?.9375:0)
      const index=api.vert(q,n,153,u,v+(duplicate?2:0),times(l,duplicate?.92:.73+.51*v))
      if(i&&side===1)api.quad(index-3,index-2,index-1,index)
    }
  }
}

function takeNumber(c,api){
  const {x,y}=c.dispenser
  const g=tools(api,basis(x,y,0))
  const {shadow,rod,block,screw}=g
  // A sealed brass floor socket. The short lead emerges from the back
  // of the column and enters the socket under a strain relief.
  shadow(0,.162,.981,1.017)
  block(0,.177,.019,.576,.541,.038,dark,152,.016)
  block(0,.177,.047,.557,.52,.039,steel,43,.013)
  block(0,.177,.073,.521,.491,.024,ink,152,.009)
  block(0,.167,.096,.309,.282,.034,zinc,43,.008)
  block(0,.165,.567,.227,.221,.92,tones[c.palette][2],40,.016)
  block(0,.166,.183,.245,.238,.163,dark,40,.008)
  block(0,.166,.274,.233,.231,.016,brass,31)
  block(0,.055,.561,.183,.005,.492,dark)
  block(0,.05,.561,.18,.006,.486,tones[c.palette][2],152)
  for(const s of both){
    screw(.073*s,.046,.342,.006)
    screw(.073*s,.046,.781,.006)
  }
  block(0,.165,.946,.27,.249,.103,dark,152,.017)
  block(0,.165,.992,.357,.293,.051,steel,43,.015)
  for(const a of [-1,1])for(const b of [-1,1]){
    rod([a*.22,.176+b*.204,.082],[a*.22,.176+b*.204,.092],.012,steel,43,6)
  }
  printHead(g,c)
  receipt(g,c.number)
}

function counter(c,b,g){
  const {end:R,counter:s,outer:w,main,open,lit}=b
  const C=g.sub(0,s)
  const {block,rod,panel,rect,glaze,card,label}=C
  const W=span(b,s),Q=2*W
  const paint=tones[c.palette][0],rail=tones[c.palette][2]
  const facing=main?walnut:paint
  civicHeader(c,b,C,W)
  stripLights(C,c,b,W)
  // Paint laid across the two wayfinding stripes stops just short of
  // both edges. A worn rectangular impression remains around its edge.
  const wait=main||b.salt<.57
  const stop=main?-2.43:-2.09
  if(wait){
    rect(0,stop,.003,1.39,.071,rail,152)
    if(main){
      rect(0,stop-.245,.003,1.39,.016,rail,152)
      g.api.letter?.('PLEASE WAIT HERE',C.p(0,stop-.141,.0035),up,.097,rail,1.289,
        {up:C.d(0,1,0),tracking:.096})
    }
  }
  // The teller's ceiling drops independently of the public cover. Seal
  // the top of the radial slot with a deep spandrel behind the fascia.
  g.patch([-W,s,2.871],[W,s,2.871],[-w,R,2.871],[w,R,2.871],down,151,ivory,.28)
  panel(0,2.368,1.444,2*w,2.89,mix(cream,paint,.21),151,.246)
  panel(0,.039,(c.height+2.42)*.5,Q+.053,c.height-2.42,facing,151,.37)
  block(0,.004,2.432,Q,.21,.122,rail,40)
  block(0,-.042,2.891,Q+.024,.154,.087,bronze,31)
  block(0,-.036,2.667,Q,.091,.368,rail,152)
  const width=min(2.87,Q*.66)
  label(b.dept,0,-.085,2.669,.184,ivory,width,{tracking:.138})
  for(const side of both){
    const x=(W-.36)*side
    block(x,-.088,2.66,.362,.093,.357,ivory,152,.015)
    label(String(b.station),x,-.139,2.66,.244,rail,.264)
    if(!b.feature)block(x,-.017,1.738,.127,.23,1.394,rail,40)
  }
  if(b.feature){retainedBay(c,b,C,W,poster,receipt);return}
  block(0,.027,.497,Q,.276,.981,dark)
  kickPanels(C,c,b,W,facing,rail)
  block(0,-.094,.061,Q,.093,.122,dark,44)
  block(0,-.145,.128,Q,.041,.039,bronze,31)
  block(0,-.132,.95,Q,.163,.072,dark)
  writingShelf(C,W,main,walnut,bronze,main?[.241,.277,.225]:paint)
  // Two clear service panes leave a gap below the security glass. A
  // bank of tilted slats sits behind it on the unattended stations.
  for(const side of both){
    const x=.874*side
    block(x,-.024,1.707,.072,.118,1.343,bronze,31)
    block(x,-.088,1.704,.031,.016,1.337,brass,31)
    block(side*.838,-.046,1.739,.015,.022,1.193,dark,152)
    const X=(W+.89)*.5*side
    glaze(X,-.041,1.72,W-.89,1.37,68)
    block(X,-.025,1.08,W-.89,.106,.066,bronze,31)
  }
  glaze(0,-.041,1.766,1.698,1.241,main?880:71)
  block(0,-.044,1.147,1.691,.032,.025,steel,43)
  block(0,-.047,1.162,1.684,.011,.009,dark,152)
  block(0,-.056,1.135,1.684,.009,.006,zinc,43)
  block(0,-.053,2.331,Q,.144,.062,bronze,31)
  if(!open){
    for(let i=0;i<22;i++){
      const z=1.114+.057*i
      panel(0,.046,z,Q-.021,.053,lit?cream:paint,40,1.13)
      rect(0,.028,z-.026,Q-.026,.039,steel,40,down)
    }
    for(const side of both)rod([side*.477,.019,1.094],[side*.477,.019,2.35],.003,dark,20,5)
    block(0,-.15,1.215,.57,.036,.217,ink,152)
    label('CLOSED',0,-.17,1.217,.078,ivory,.461,{tracking:.113})
  }else{
    office(c,b,C)
    grille(C,c,main)
    if(main){
      tellerMark(C,c)
      counterMotion(c,C)
      const tray=C.sub(-.168,0,.026)
      receipt(tray,c.number,true)
      tether(c.service?C.sub(-.072,0):C)
      // A thin acrylic sign holder leans on a felt foot, clear of the
      // return slot. The counter across the hall has no such card.
      const notice=C.sub(-.562,-.133,.118)
      notice.shadow(0,0,.512,.226,1.0464)
      notice.block(0,0,1.054,.348,.112,.017,dark,152,.004)
      notice.block(0,0,1.151,.321,.013,.181,ivory,152,.004)
      notice.label(c.office[2],0,-.01,1.18,.042,ink,.293)
      notice.label(c.office[3],0,-.01,1.116,.041,ink,.293)
      notice.glaze(0,-.014,1.151,.327,.187)
      if(c.clutter>.025){
        const stack=C.sub(1.169,-.208,c.disorder*.133)
        forms(stack,c,1.046,round(3+17*c.clutter),.216,.268)
      }
    }
  }
}

function tether(C){
  const g=C.sub(.412,-.232,-.174)
  const {rod,block,shadow}=g
  shadow(0,0,.219,.189,1.047)
  block(0,0,1.06,.094,.084,.027,blackPen,152,.008)
  block(0,0,1.077,.071,.061,.014,zinc,43,.004)
  rod([0,0,1.081],[.008,.012,1.128],.013,dark,152,10)
  rod([.006,.009,1.113],[.029,.041,1.246],.007,ink,152,10)
  rod([.026,.038,1.226],[.029,.041,1.248],.0078,brass,31,9)
  const a=[.029,.041,1.247]
  let prev=a
  for(let j=1;j<=24;j++){
    const t=j/24
    const q=[.029+.147*sin(t*PI),.041-.099*t+.036*sin(t*PI),
      1.048+.199*(1-t)**3+.065*t**12]
    rod(prev,q,.00177,steel,43,5)
    prev=q
  }
  rod(prev,[.029,0,1.076],.00177,steel,43,5)
}
const blackPen=[.026,.047,.046]

function forms(g,c,base,n,width,length){
  const {sub}=g
  g.shadow(0,0,width+.087,length+.079,base+.00036)
  let z=base
  for(let i=0;i<n;i++){
    const u=i*.714+c.number
    const x=c.disorder*.017*sin(u),y=c.disorder*.016*cos(u)
    const h=.002+.0013*cos(u*.73)
    const color=i%7?paper:[.395,.583,.503]
    const b=sub(x,y,c.disorder*.143*sin(u*7.37))
    b.block(0,0,z+h*.5,width,length,h,color)
    if(i===n-1){
      const top=z+h
      b.rect(0,0,top+.00038,width-.004,length-.004,paper,159)
      b.rect(-width*.142,.349*length,top+.00057,width*.587,.032,tones[c.palette][2],40)
      g.api.letter?.('RBC  /  '+c.tag,b.p(-width*.142,.349*length,top+.00086),up,.013,paper,width*.538,
        {up:b.d(0,1,0),tracking:.056})
      b.rect(.28*width,-.306*length,top+.00061,.048,.019,tones[c.palette][1],40)
    }
    z+=h
  }
  return z
}

function office(c,b,C){
  const {block,card,sub}=C
  const main=b.main
  const surface=tones[c.palette][2]
  block(0,.578,.802,2.873,.746,.052,walnut,29)

  let drawer=0
  const n=2+round(c.density*3.47)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*.637
    const high=1.31+(i<2?.481:i===n-1?.236:0)
    block(x,2.04,high/2,.618,.611,high,surface,40)
    const top=round((high-.314)/.286)
    for(let j=0;j<top;j++){
      const z=high-.154-j*.273
      block(x,1.731,z,.599,.027,.262,tones[c.palette][0],40)
      if(main){
        cabinetPull(C,x,z,drawer++,tones[c.palette][0],b,c)
      }else{
        block(x,1.704,z+.063,.203,.037,.036,dark,152)
        card(x,1.706,z-.029,.108,.037,cream)
      }
    }
    if(i!==0&&(main||b.clutter<.5))for(let j=0;j<round(7*c.clutter);j++){
      const u=x-.242+j*.069
      const h=.274+.056*sin(i+j*71.43)**2
      if(main)binder(C,c,i+j,u,high,h,[paper,walnut,dark][(i+j)%3])
      else{
        block(u,1.988,high+h/2,.066,.291,h,[paper,walnut,dark][(i+j)%3],30)
        card(u,1.838,high+.11,.039,.096,ivory)
      }
    }
  }
  workstation(c,b,C,tones[c.palette][1])
  const trays=sub(.913,.653,.078)
  for(let i=0;i<(main?3:2);i++){
    const z=.837+i*.084
    trays.block(0,0,z,.314,.387,.019,ink,152)
    for(const side of both)trays.block(side*.153,0,z+.045,.014,.366,.086,surface,152)
    trays.block(0,-.182,z+.023,.296,.022,.048,steel,43)
    if(c.clutter>.18)trays.block(0,0,z+.024,.25,.348,.028,paper)
  }
  if(!main)return
  poster(C.sub(.685,2.368),c.family,2.226,.832,false)
  if(c.clutter<.061)return
  const mug=sub(.481,.798)
  mug.rod([0,0,.827],[0,0,.933],.048,ivory,152,20)
  mug.rod([0,0,.923],[0,0,.935],.05,tones[c.palette][0],152,20)
  mug.shadow(0,0,.177,.177,.8286)
  mug.rect(0,0,.931,.068,.068,dark)
  mug.rod([.04,0,.912],[.074,0,.904],.006,ivory,152,8)
  mug.rod([.074,0,.907],[.073,0,.861],.006,ivory,152,8)
  mug.rod([.073,0,.865],[.04,0,.856],.006,ivory,152,8)
  mug.rod([.028,0,.866],[.07,-.009,1.013],.003,steel,43,6)
  const file=sub(-1.231,.411,.22*c.disorder)
  forms(file,c,.828,round(5+c.clutter*12),.23,.318)
}
