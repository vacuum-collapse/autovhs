// A 1990s covered precinct. Each ring admits separate shops, exits,
// service landings and retail spurs. Main streets grow out of two facing
// sets of ports. A transverse walk can join both, pass beneath a landing,
// or disappear into the next rank of units.
const {abs,sin,cos,tan,round,ceil,floor,max,min,hypot,sqrt,PI,atan2,exp}=Math
const TAU=2*PI,both=[-1,1]
const clamp=(x,a,b)=>max(a,min(b,x))
const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t))
const pulse=(t,a,b,d)=>smooth((t-a)/d)*smooth((b-t)/d)
const turns=(a,d)=>((a% d)+d)%d
const mix=(x,y,t)=>x+(y-x)*t
const unit=(seed)=>{
  let state=seed
  return ()=>{
    state=(state+0x9e3779b9)|0
    let x=Math.imul(state^(state>>>16),0x21f0aaad)
    x=Math.imul(x^(x>>>15),0x735a2d97)
    return ((x^(x>>>15))>>>0)/4294967296
  }
}
const pick=(r,items)=>items[floor(r()*items.length)]
const dir=(r)=>r()<.5?1:-1
export const centrePoint=(c,a,d)=>[c.x+sin(a)*d,c.y+cos(a)*d]
export const across=(p,u)=>[p.x+cos(p.a)*u,p.y-sin(p.a)*u]
const families=['books','shoes','tv','travel','gifts','photo','music','glasses','office','clock','print']
const lanes=['Chapel Walk','The Parade','Town Arcade','Market Row',"Queen's Walk",'Pepper Street','The Gallery','Warren Street']
const rings=['Fountain Square','Exchange Court','Church Court',"St Jude's Square",'Market Hall','Centre Court','The Rotunda','Anchor Court']
const neutral=[1.11,1.023,.828],ecru=[1.248,.941,.631],blue=[.762,.885,1.149],opal=[.944,1.036,.991]

// Ring dimensions are fixed before doors, tenants or events are drawn.
// This also supplies an exact streaming depth on the 1.2 m building grid.
function dimensions(p){
  const r=unit(p.seed^0x916ddd3)
  const {complexity:C,scale:S}=p
  const shell=(large)=>{
    const R=large?8.23+1.91*r()+1.47*S+1.23*C:6.16+1.26*r()+1.146*S+1.91*C
    const n=max(8,min(14,2*floor(.5+R*.55+.413*(r()-.5))))
    const width=R*tan(PI/n)*2
    return {r:R,n,width,da:TAU/n}
  }
  const main=r()<.519
  const A=shell(main),B=shell(!main||r()<C*.329)
  const service=r()>.52?['Staff only','Service passage']:['Deliveries','Staff entrance']
  const run=8.88+1.334*S+1.371*C+3.013*r()
  const joining=5.208+2.89*r()+.661*C
  const depth=1.2*ceil((12+2*A.r+2*B.r+run*2+joining)/1.2)
  const resid=depth-12-2*A.r-2*B.r-joining-2*8.841
  const middle=6+2*A.r+8.841+resid*(.38+.24*r())+joining/2
  return {A,B,service,depth,joining,middle}
}
export const promenadeExtent=p=>[36,dimensions(p).depth]

export const promenadeTimes={
  lastBus:[5.88,1.29],landingDoors:[6.75,.97],directory:[4.29,1.16],
  townClock:[5.43,1.07],halfDay:[5.07,1.11],upperWalk:[3.49,1.22]
}
// A four-lobed cam beneath the pressed shell rocks the floor very slowly.
// Motion helpers use seconds relative to the stop, for the sound engine.
export function busMotion(t){
  const w=pulse(t,1.24,5.16,.386)
  return .045*w*sin(6.377*(t-1.24)-.271)
}
export const landingMotion=t=>.795*smooth((t-1.47)/1.45)*(1-smooth((t-4.64)/1.57))
export function shuttersMotion(t){
  const k=max(0,t-4.56)
  return .38*smooth((t-1.03)/1.18)*(1-smooth((t-3.36)/1.2))+.037*exp(-15*k)*abs(sin(k*34))
}
export function townClockMotion(t){
  const tick=x=>floor(x)+smooth((x-floor(x)-.871)/.129)
  if(t<.81||t>=4.78)return 0
  return tick(.81+3.97*clamp((t-3.13)/1.65,0,1))-tick(t)
}

// Port normals are also the endpoint tangents of the retail walks.
// Their offsets define the two kerbs, the skylight feet and the actual
// rise under the lens. Equal intervals are measured along the centreline.
function stretch(p,q,w,rise,up,glass,r){
  const d=hypot(q.x-p.x,q.y-p.y)
  const u=d*(.306+r()*.117),v=d*(.29+r()*.122)
  const b={x:p.x+sin(p.a)*u,y:p.y+cos(p.a)*u}
  const a={x:q.x-sin(q.a)*v,y:q.y-cos(q.a)*v}
  const grid=[]
  let length=0,last=p
  for(let i=0;i<=96;i++){
    const t=i/96,f=1-t
    const h=k=>f*f*f*p[k]+3*f*f*t*b[k]+3*f*t*t*a[k]+t*t*t*q[k]
    const tx=k=>f*f*(b[k]-p[k])+2*f*t*(a[k]-b[k])+t*t*(q[k]-a[k])
    const x=h('x'),y=h('y')
    length+=hypot(x-last.x,y-last.y)
    last={x,y,a:atan2(tx('x'),tx('y')),s:length}
    grid.push(last)
  }
  const count=rise?max(21,round(rise/.163)):0
  const tread=rise?min(.398,(length-1.04)/count):0
  const margin=(length-count*tread)/2
  const path=[]
  let cell=0
  function add(s,z,step=0){
    while(cell<grid.length-2&&grid[cell+1].s<s)cell++
    const l=grid[cell],h=grid[cell+1],t=(s-l.s)/(h.s-l.s)
    path.push({x:mix(l.x,h.x,t),y:mix(l.y,h.y,t),z:up?z:rise-z,s,a:mix(l.a,h.a,t),step})
  }
  if(rise){
    const leaves=ceil(margin/.697)
    for(let i=0;i<leaves;i++)add(margin*i/leaves,0)
    for(let i=0;i<=count;i++)add(margin+tread*i,rise*i/count,i<count?1:0)
    for(let i=1;i<=leaves;i++)add(length-margin+margin*i/leaves,rise)
  }else{
    const n=2*ceil(length/.947)
    for(let i=0;i<=n;i++)add(length*i/n,0)
  }
  const cap=rise+(glass?3.862:3.618)+r()*(glass?2.151:1.04)
  return {a:p.a,b:q.a,w,cap,glass,rise,up,count,margin,tread,length,points:path}
}

// The actual transverse position matters on a curving flight. Project
// onto the closest tread, avoiding any dependence on the room's Y axis.
export function promenadeHeight(room,x,y,s){
  const c=room.custom
  if(!c.raised)return 0
  const a=c.raised
  if(y>=c.low&&y<=c.high)return abs(x-a.x)<a.w/2+.24?a.z:0
  const q=c.arcs[y<c.low?a.first:a.last]
  if(y<q.points[0].y-q.w||y>q.points.at(-1).y+q.w)return 0
  let best=Infinity,height=0
  for(let i=1;i<q.points.length;i++){
    const b=q.points[i],p=q.points[i-1]
    const u=b.x-p.x,v=b.y-p.y
    const t=clamp(((x-p.x)*u+(y-p.y)*v)/(u*u+v*v),0,1)
    const gap=(x-p.x-u*t)**2+(y-p.y-v*t)**2
    if(gap<best){
      best=gap
      height=mix(p.z,b.z,t+.21*t*(1-t)*(2*t-1))
    }
  }
  return best<(a.w/2+.36)**2?height:0
}

export function promenadePlan({entry,sign,node:append,wall,depth,profile:p,controls={}}){
  const survey=[]
  const node=(x,y,radius)=>{
    append(x,y,radius)
    survey.push([x,y])
  }
  const {A,B,service,middle,joining}=dimensions(p)
  const r=unit(p.seed^0x51d5e0d),use=unit(p.seed^0x644e235)
  const {complexity:C,ornament:O,wear:W,density:D,weirdness:M}=p
  const st=floor(4*p.style)%4
  const north=depth-6,south=6,low=middle-joining/2,high=middle+joining/2
  const c={type:'promenade',walkMargin:.615,noAuto:true,sign,centerX:entry,centerY:middle,styleIndex:st,
    ordered:!!(p.colour&&(controls.hue||controls.colour)),
    shopSeed:p.seed^0x51ac0,brand:r()<.449?'westcross':'crescent',warmth:r(),day:r(),low,high,north,south,
    courts:[A,B],streets:[],arcs:[],spurs:[],cross:null,fixtures:[],practicals:[],mirrors:[],stores:[],
    stops:[],ornaments:[],route:[],sights:[],raised:null}
  const graph={vertices:[],edges:[]}
  const vertex=(name,x,y,z=0)=>graph.vertices.push({name,x,y,z})-1
  const edge=(from,to,kind,index)=>graph.edges.push({from,to,kind,index})-1
  c.graph=graph
  const labels=[...rings]
  for(const [i,t] of c.courts.entries()){
    const x=entry,y=i?north-t.r:south+t.r
    const mezz=r()<(.182+.687*C)
    const clerestory=mezz||r()<.37+C*.426
    const soffit=3.423+.65*r(),deck=soffit+.42+.165*r()
    const cap=clerestory?deck+2.688+2.448*r():soffit+.38+2.658*r()
    const radius=t.r-(mezz?2.732:1.972)-.576*r()
    const roof=floor(r()*4),sky=max(2.947,radius-.312-.65*r())
    const pitch=1.138+r()*1.143+C*1.207
    const gallery=mezz?radius:max(3.21,sky+.311)
    const name=labels.splice(floor(r()*labels.length),1)[0]
    Object.assign(t,{x,y,mezz,deck,soffit,cap,radius,sky,roof,pitch,clerestory,gallery,
      name,vertex:vertex(name,x,y),ports:[],sides:[],pattern:floor(r()*4),
      north:i===1,round:r()<.31+.639*C,hallway:i?0:t.n/2,spire:r()<.41+O*.43})
    for(let k=0;k<t.n;k++){
      const a=k*t.da
      const [x,y]=centrePoint(t,a,t.r)
      t.ports.push({i:k,a,x,y,w:t.width,kind:'shop'})
    }
    const southPort=t.ports[t.hallway]
    Object.assign(southPort,{kind:'service',span:2.892,name:service[i]})
    edge(t.vertex,vertex('Staff',entry,i?depth:0),'service',i)
  }

  // At least one public through route. A second street may have a
  // separate landing. Only two level walks can select a lateral shortcut.
  const twin=r()<.093+.873*C
  const raised=r()<.115+.501*C
  const signs=twin?[sign,-sign]:[dir(r)],names=[...lanes]
  const lifted=raised?pick(r,signs):0
  for(const k of signs){
    const start=twin?k:pick(r,[k,k,0])
    // An S with opposite portal normals would fold its inner kerb in
    // the shortest precincts. Flatten one end instead of clipping the wall.
    const end=twin?k:pick(r,[k,k,0,start?0:-k])
    const i=turns(start,A.n),j=B.n/2-end
    const a=A.ports[i],b=B.ports[j],d0=start*A.da,d1=-end*B.da
    const w=min(4.664+r()*.764,a.w-.465,b.w-.465)
    const z=lifted===k?3.692+r()*.537:0
    const base=entry+(a.x-entry+b.x-entry)*.5
    const off=base+.187*((low-a.y)*tan(d0)-(b.y-high)*tan(d1))+.548*(r()-.5)
    const x=twin?entry+k*clamp(k*(off-entry),8.088,11.132):off
    const name=names.splice(floor(r()*names.length),1)[0]
    const glass=r()<.425+.31*C
    const first=c.arcs.push(stretch({...a,a:d0},{x,y:low,a:0},w,z,true,glass,r))-1
    const last=c.arcs.push(stretch({x,y:high,a:0},{...b,a:d1},w,z,false,glass||r()<.39,r))-1
    Object.assign(a,{kind:'walk',span:w,arc:first,name})
    Object.assign(b,{kind:'walk',span:w,arc:last,name})
    const link={k,x,y:middle,z,w,first,last,i,j,name,glass,vertex:vertex(name,x,middle,z),length:joining}
    link.begin=edge(A.vertex,link.vertex,'walk',first)
    link.end=edge(link.vertex,B.vertex,'walk',last)
    c.streets.push(link)
    if(z)c.raised=link
  }
  if(twin&&(r()<.78+.19*C||raised)){
    const [west,east]=c.streets.slice().sort((a,b)=>a.x-b.x)
    const left=west.x+west.w/2,right=east.x-east.w/2
    c.cross={left,right,length:right-left,w:joining,cap:raised?c.raised.z+3.646:4.463+2.194*r(),
      under:lifted,glass:!raised&&r()<.726,name:pick(r,names),x:(left+right)/2,y:middle}
    if(!raised)c.cross.edge=edge(west.vertex,east.vertex,'cross',0)
  }

  // The leases are attached to a port, never projected into an existing
  // tenant's unit. Side branches become small galleries with their own
  // closed anchor or an unstaffed lift at the end.
  for(const t of c.courts){
    for(const k of both){
      const i=turns(k*round(t.n/4),t.n)
      const port=t.ports[i]
      if(port.kind!=='shop'||r()>.228+.596*C)continue
      const w=min(port.w-.448,4.677+.66*r()),length=5.086+4.677*r()
      const [x,y]=centrePoint(port,port.a,length)
      const name=pick(r,names),a=port.a,cap=3.658+r()*1.088
      const n=c.spurs.push({i,a,w,length,x,y,cap,startX:port.x,startY:port.y,
        name,glass:r()<.366,vertex:vertex(name,x,y),end:'shop'})-1
      Object.assign(port,{kind:'spur',span:w,spur:n,name})
      const q=c.spurs[n]
      q.edge=edge(t.vertex,q.vertex,'spur',n)
    }
  }

  const before=pick(use,c.streets)
  const after=c.cross&&c.cross.edge!=null&&use()<.629
    ?c.streets.find(s=>s!==before):before
  c.route.push(before.begin)
  if(before!==after)c.route.push(c.cross.edge)
  c.route.push(after.end)
  c.start=before.first
  c.end=after.last
  c.transverse=before!==after
  c.above=!!before.z
  if(c.cross?.under&&D>.103){
    // A transverse mall below the walk remains a cul-de-sac on the
    // lower floor. Keep the end of the concession well back from the
    // sightline at the only junction through which customers can arrive.
    const q=c.cross,k=before.k
    q.counter={x:q.x-k*.179,y:middle+k*.147,a:-k*PI/2,w:2.178+.27*C,d:2.877}
    c.practicals.push([q.counter.x,q.counter.y,3.892,.687,...ecru,1.66,.553])
    c.practicals.push([q.counter.x,q.counter.y,2.117,.236,...opal,.342,.143])
  }

  // Walk one side of each ring. Longer tours can take a side street and
  // return by the opposite kerb. Stops must physically lie on that tour.
  const sectors=['lastBus','directory','townClock']
  const perimeter=['landingDoors','halfDay']
  const tilt=use()<.43
  const story=(list)=>{
    // A dense installation encourages the toy, a bare court the clock.
    let index=floor(use()*list.length)
    if(list===sectors&&D<.13&&list[index]==='lastBus'&&list.length>1)index=(index+1)%list.length
    return list.splice(index,1)[0]
  }
  function mark(kind,x,y,X,Y,z,sign,echo,target){
    const q={type:kind,x,y,atX:X,atY:Y,z,sign,echo,mark:c.stops.length*96}
    c.stops.push(q)
    if(target)target.mark=q.mark
    return q
  }
  function forecourt(t,from,to,first){
    const begin=t.ports[from].a,end=t.ports[to].a,d=turns(end-begin,TAU)
    const short=d<=PI?1:-1
    const turn=(abs(d-PI)<.1?(use()<.5?1:-1):short*(use()<.267+.19*M?-1:1))
    const span=turn>0?d:TAU-d
    t.from=from
    t.to=to
    t.travel=turn
    const candidates=t.ports.map(port=>({port,d:turns((port.a-begin)*turn,TAU)}))
      .filter(q=>q.d>.24&&q.d<span-.24&&['shop','spur'].includes(q.port.kind))
    const side=candidates.filter(q=>q.port.kind==='spur')
    const chooseSide=perimeter.length&&candidates.length&&(use()<.347+.307*C+.147*M||first&&tilt)
    const choice=chooseSide?pick(use,side.length&&use()<.797?side:candidates):null
    const main=sectors.length&&(!choice||use()<.64+.213*M)?story(sectors):null
    const second=choice?story(perimeter):null
    // Put the customer side of the display where the approaching lens
    // can see it. No directory is rotated after the route has been set.
    let delta=span*(.327+.328*use())
    if(choice&&abs(delta-choice.d)<.641){
      delta=choice.d>span*.5?choice.d-.771:choice.d+.771
    }
    const a=begin+turn*delta
    const angle=a+PI
    const clockH=clamp(t.cap*.653,3.126,t.cap-.718)
    t.feature=main||'bench'
    t.facing=angle+(main==='lastBus'?turn*.659:0)
    t.clock=clockH
    const flow=clamp(.541*t.r,3.19,5.541)
    const route=[]
    if(main)route.push({d:delta,kind:main})
    if(choice)route.push({d:choice.d,kind:second,face:choice.port})
    route.sort((a,b)=>a.d-b.d)
    const point=(d,r=flow,fillet=1.61)=>node(...centrePoint(t,begin+turn*d,r),fillet)
    const approach=(d,stop)=>{
      const gap=stop-d,n=ceil(gap/.497)
      for(let j=1;j<n;j++)point(d+j*gap/n)
    }
    let previous=0
    point(0,t.r-.786,.958)
    point(0,flow+.891,1.496)
    for(const cue of route){
      const {kind,d,face}=cue
      const angle=begin+turn*d
      const [x0,y0]=centrePoint(t,angle+PI,t.r-.96)
      const echo=[x0,y0,(t.mezz?t.soffit:t.cap)-.063]
      if(face){
        const spur=face.kind==='spur'?c.spurs[face.spur]:null
        const base=spur||face
        if(spur){
          spur.end=kind
          t.sides.push(spur.edge)
        }else face.kind=kind
        const aside=kind==='landingDoors'?2.394:2.164
        const total=t.r+(spur?.length||0)
        const distance=total-aside
        approach(previous,d-.219)
        point(d-.199,flow,1.123)
        const f=(u,v)=>[t.x+sin(angle)*v+turn*cos(angle)*u,t.y+cos(angle)*v-turn*sin(angle)*u]
        if(spur){
          node(...f(-.554,t.r-.621),.938)
          node(...f(-.563,t.r+.681),.872)
          if(spur.length>6.315)node(...f(-.719,total-4.067),1.145)
        }
        const [x,y]=f(-.277,distance)
        node(x,y,.398)
        node(...f(.492,distance-.094),.489)
        if(spur)node(...f(.543,t.r+.569),1.121)
        const [u,v]=f(0,total+.058)
        mark(kind,x,y,u,v,kind==='landingDoors'?1.68:.807,-turn,echo,base)
        point(d+.221,flow,1.127)
        previous=d+.221
      }else{
        const radius=kind==='lastBus'?2.718:kind==='directory'?1.765:flow
        const side=.22
        approach(previous,d-side)
        point(d-side,max(radius+.691,flow*.714),.92)
        const [x,y]=centrePoint(t,angle,radius)
        node(x,y,kind==='townClock'?.749:.328)
        const Z=kind==='lastBus'?.881:kind==='directory'?1.412:clockH
        const [X,Y]=centrePoint(t,angle,kind==='directory'?.113:kind==='townClock'?.145:.147)
        const cue=mark(kind,x,y,X,Y,Z,-turn,echo,t)
        if(kind==='directory'){
          const u=t.north?1:0,v=1-u
          const row=k=>1.351+.993*(c.courts[k].y/depth-.5)
          cue.map=[row(u),row(v)]
          t.exchange=cue.exchange=M>.34
        }
        point(d+side,max(radius+.677,flow*.746),.793)
        previous=d+side
      }
    }
    approach(previous,span)
    point(span,flow+.827,1.481)
    point(span,t.r-.786,1.331)
  }
  node(entry,south-.918,.891)
  node(entry,south,.657)
  forecourt(A,A.hallway,before.i,true)
  const follow=arc=>{
    for(const [i,p] of arc.points.entries()){
      if(i===0||i===arc.points.length-1||i%4===2)node(p.x,p.y,.714)
    }
  }
  follow(c.arcs[before.first])
  // A ninety degree turn into a lit transverse walk has a different
  // sightline from a high bridge or the closed shops on a level landing.
  if(before!==after){
    const k=before.x<after.x?1:-1
    const {x,y}=c.cross
    node(before.x,middle,2.638)
    if(perimeter.length&&use()<.635){
      const kind=story(perimeter),X=x-k*.237,Y=middle+.512
      node(X,Y,.741)
      Object.assign(c.cross,{event:kind})
      mark(kind,X,Y,x,high+.075,kind==='halfDay'?.811:1.75,-k,[x,low+.537,c.cross.cap-.061],c.cross)
    }else{
      node(x,y,.818)
      mark('upperWalk',x,y,after.x,high+.56,2.134,-k,[before.x,y,3.181])
    }
    node(after.x,middle,2.67)
  }else if(c.above||use()<.396){
    const {x,z,k,w}=before
    const side=c.cross&&!c.above?-k:k
    if(!c.above&&perimeter.length&&use()<.762){
      const kind=story(perimeter)
      // Keep the crossing open even when the walker does not take it.
      Object.assign(before,{event:kind,wall:k})
      node(x,middle-.157,.616)
      mark(kind,x,middle-.157,x+k*(w/2+.065),middle,kind==='halfDay'?.754:1.564,k,
        [x-k*(w/2-.258),middle,3.271],before)
    }else{
      const look=c.cross,civic=!look&&c.above
      const target=civic?c.arcs[after.last].points.at(-1):c.arcs[after.last].points[look?1:6]
      const counter=look?.counter
      node(x,middle,.743)
      const cue=mark('upperWalk',x,middle,counter?.x??look?.x??target.x,counter?.y??look?.y??target.y,
        counter?2.047:civic?5.462:look?(c.above?2.425:1.646):z+1.073,side,[x,middle,z+3.516])
      if(civic)cue.civic=true
      if(counter)cue.counter=true
    }
  }else node(before.x,middle,1.47)
  follow(c.arcs[after.last])
  forecourt(B,after.j,B.hallway,false)
  node(entry,north,.541)
  node(entry,north+.816,.932)
  node(entry,depth-.76,.77)
  const links=[A.sides,B.sides]
  c.route=[...links[0].flatMap(k=>[k,k]),...c.route,...links[1].flatMap(k=>[k,k])]
  if(!c.above)c.walkMargin=.781

  const lights=unit(p.seed^0xa1b7a56),leases=unit(p.seed^0xf48c630)
  function lamp(kind,x,y,z,power,color,w=.144,h=.144){
    c.fixtures.push({kind,x,y,z,power,color,w,h})
    if(power)c.practicals.push([x,y,z,power,...color,w,h])
  }
  let tenants=[]
  function lease(port,z,H,near=false){
    const {x,y,w,angle}=port
    if(!tenants.length)tenants=[...families]
    const family=tenants.splice(floor(leases()*tenants.length),1)[0]
    const upper=z>0
    const vacancy=clamp(.074+.294*W-.124*D,.026,.577)
    const seed=floor(leases()*4294967296),tile=floor(6*leases()),k=dir(leases)
    const closed=leases()<(near?.238:.383)+W*.228-D*.134
    const lit=leases()<(near?.578:.352)+.313*D-.198*W
    const vacant=!lit&&leases()<vacancy
    const open=clamp((.56+.118*leases())*w,2.327,min(4.137,w-1.773))
    const inset=.201+.135*leases(),offset=k*((w-open)*.5-.34)
    const i=c.stores.push({i:c.stores.length,x,y,z,H,angle,k,near,closed,lit,vacant,
      open,inset,offset,tile,seed,family,w,upper})-1
    // Reserve the first shoe fascia for the shutter scene. The remaining
    // shoe tenants in the guide must match their alternative artwork.
    if(family==='shoes'&&c.stops.some(q=>q.type==='halfDay'))c.stores[i].signIndex=11+i%22
    if(lit&&!vacant){
      const [X,Y]=centrePoint({x,y},angle,.58)
      const n=across({x:X,y:Y,a:angle},-k*offset)
      c.practicals.push([...n,z+2.557,near?.384:.324,...(tile===2?opal:ecru),
        abs(cos(angle))*open*.312+.086,abs(sin(angle))*open*.312+.086])
    }
    return i
  }
  const lampShade=()=>lights()<.446?neutral:ecru
  for(const t of c.courts){
    const handed=turns((t.ports[t.to].a-t.ports[t.from].a)*t.travel,TAU)
    const top=t.mezz?t.soffit:min(t.cap,3.636)
    for(const f of t.ports){
      const {a,x,y,w}=f
      const piece=turns((a-t.ports[t.from].a)*t.travel,TAU)
      const near=piece<handed+.2&&leases()<.747
      if(f.kind==='shop'){
        const keep=leases()<.139+.11*W
        if(keep)f.kind=leases()<.382?'billboard':'anchor'
        else f.shop=lease({x,y,w,angle:a},0,top,near)
      }
      f.upperKind=t.mezz&&leases()<.47?'tier':'office'
      if(t.mezz&&t.cap-t.deck>3.432&&f.kind==='shop'&&leases()<.298)
        f.upper=lease({x,y,w,angle:a},t.deck,t.cap,false)
      const h=t.mezz?t.soffit:t.cap
      const [u,v]=centrePoint(t,a,t.r-(t.mezz?1.24:1.103))
      for(const d of [1,-1]){
        const [X,Y]=across({x:u,y:v,a},d*w*.241)
        lamp('inset',X,Y,h-.048,lights()<.034+W*.197?0:.483,lampShade())
      }
    }
    if(t.feature==='directory')c.practicals.push([t.x,t.y,1.732,.098,...opal,.442,.26])
    for(const j of [0,1,2,3]){
      const [x,y]=centrePoint(t,j*PI*.5,t.sky*.482)
      lamp('sky',x,y,t.cap+t.pitch*.536,.531+(p.lighting*.617),blue,t.sky*.483,t.sky*.483)
    }
  }
  for(const s of c.spurs){
    if(s.end==='shop')s.shop=lease({x:s.x,y:s.y,w:s.w,angle:s.a},0,s.cap,false)
    for(let i=1;i<=3;i++){
      const [x,y]=centrePoint(s,s.a,-s.length*(1-i*.25))
      lamp(s.glass?'sky':'inset',x,y,s.cap+(s.glass?.487:-.047),s.glass?.533:.427,
        s.glass?blue:lampShade(),s.glass?1.37:.129,s.glass?1.37:.129)
    }
  }
  for(const [i,q] of c.arcs.entries()){
    const n=max(3,round(q.length/2.655))
    for(let j=0;j<n;j++){
      const p=q.points[floor((j+.5)/n*q.points.length)]
      if(q.glass)lamp('sky',p.x,p.y,q.cap+.473,.616,blue,1.619,1.374)
      else lamp('inset',p.x,p.y,q.cap-.041,lights()<.113*W?0:.678,lampShade())
    }
    q.ornament=O>.192&&leases()<.743
    q.ad=leases()<.736
    // Reconditioned streets can have a bowed lantern and transverse
    // masonry arches. The older roof has a pitched steel ridge.
    const renewal=unit(p.seed^Math.imul(i+1,33179))
    q.vault=q.glass&&renewal()<.274+.636*C
    q.arch=q.glass&&O>.219&&renewal()<.348+.591*O
    q.truss=!q.arch&&q.glass&&(q.rise||renewal()<.618)
    q.bands=renewal()<.39+.519*O
  }
  for(const a of c.streets){
    a.cap=max(3.55,a.z+3.562,min(c.arcs[a.first].cap,c.arcs[a.last].cap))
    for(const k of both){
      if(a.event&&k===a.wall||c.cross&&k===-a.k)continue
      const x=a.x+k*a.w/2
      const id=lease({x,y:middle,w:joining,angle:k*PI/2},a.z,a.cap,a===before||a===after)
      if(k<0)a.left=id
      else a.right=id
    }
    lamp('inset',a.x,middle,a.cap-.042,.76,lampShade())
  }
  if(c.cross&&!c.cross.under){
    const q=c.cross
    for(let i=0;i<3;i++){
      lamp(q.glass?'sky':'inset',q.left+(i+.5)*q.length/3,middle,q.cap+(q.glass?.56:-.046),
        q.glass?.687:.562,q.glass?blue:neutral,q.glass?1.57:.142,q.glass?1.57:.133)
    }
  }
  for(const y of [1.71,4.75,north+1.26,north+4.29])lamp('strip',entry,y,2.684,.46,opal,.513,.147)
  for(const q of c.stops){
    if(q.type==='landingDoors'){
      const d=hypot(q.x-q.atX,q.y-q.atY)
      const u=(q.atX-q.x)/d,v=(q.atY-q.y)/d
      c.practicals.push([q.atX-u*.364,q.atY-v*.364,2.571,.167,...neutral,.261,.183])
      c.practicals.push([q.atX+u*1.181,q.atY+v*1.181,2.173,.482,...opal,.477,.384])
    }
    if(q.type==='halfDay')c.practicals.push([q.atX,q.atY,1.116,.143,...ecru,.32,.249])
    if(q.type==='lastBus')c.practicals.push([q.atX,q.atY,1.363,.022,...ecru,.12,.08])
  }
  planAmenities(c,p,survey)
  displayWindows(c,p)
  vacantUnits(c,p)
  for(const k of both){
    wall(entry+k*1.446,0,entry+k*1.566,south)
    wall(entry+k*1.446,north,entry+k*1.566,depth)
    wall(entry+k*1.192,depth-.11,entry+k*1.446,depth)
  }
  wall(entry-1.192,depth-.11,entry+1.192,depth,2.236,2.76)
  // Narrow axis-aligned survey tiles keep the walk solver and the audio
  // rays close to the built walls, including their curved portions.
  function segment(a,b,z=0,Z=6){
    const n=ceil(hypot(a[0]-b[0],a[1]-b[1])/.856)
    for(let j=0;j<n;j++){
      const u=j/n,v=(j+1)/n
      wall(mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[0],b[0],v)+.03,mix(a[1],b[1],v)+.03,z,Z)
    }
  }
  if(c.cross?.counter){
    const {x,y,w,d}=c.cross.counter
    wall(x-d/2,y-w/2,x+d/2,y+w/2,0,1.128)
  }
  for(const q of c.ornaments){
    const l=q.kind==='seat'?.871:.076
    const [a,b]=across(q,-l),[x,y]=across(q,l)
    wall(min(a,x)-.254,min(b,y)-.254,max(a,x)+.254,max(b,y)+.254,0,.892)
  }
  for(const t of c.courts){
    if(t.feature!=='townClock'){
      const d=t.feature==='lastBus'?.893:t.feature==='bench'?1.43:.657
      wall(t.x-d,t.y-d,t.x+d,t.y+d,0,t.feature==='lastBus'?1.568:t.feature==='bench'?.956:2.108)
    }
    for(const f of t.ports){
      const w=f.w/2
      if(f.span){
        for(const k of both)segment(across(f,k*w),across(f,k*f.span/2),0,t.cap)
      }else segment(across(f,-w),across(f,w),0,t.cap)
    }
  }
  for(const q of c.arcs){
    for(let j=1;j<q.points.length;j+=2){
      for(const k of both)segment(across(q.points[j-1],k*q.w/2),
        across(q.points[min(j+1,q.points.length-1)],k*q.w/2),0,q.cap)
    }
  }
  for(const q of c.spurs){
    segment(across(q,-q.w/2),across(q,q.w/2),0,q.cap)
    for(const k of both)segment(across({x:q.startX,y:q.startY,a:q.a},k*q.w/2),across(q,k*q.w/2),0,q.cap)
  }
  // Survey the silver before the geometry worker is asked for a mesh.
  function landing(x,y,a,z=0){
    c.mirrors.push({point:[x+sin(a)*2.072,y+cos(a)*2.072,z+1.504],
      normal:[-sin(a),-cos(a),0],width:1.858,height:.778,coating:'silver'})
  }
  for(const t of c.courts)for(const f of t.ports)if(f.kind==='landingDoors')landing(f.x,f.y,f.a)
  for(const q of c.spurs)if(q.end==='landingDoors')landing(q.x,q.y,q.a)
  for(const q of c.streets)if(q.event==='landingDoors')landing(q.x+q.wall*q.w/2,q.y,q.wall*PI/2,q.z)
  if(c.cross?.event==='landingDoors')landing(c.cross.x,high,0)
  // A nearby store can share the reflection pass. Leave the lift's
  // approach clear so an open cabin always returns an image of the hall.
  const call=c.stops.find(q=>q.type==='landingDoors')
  function store(mirror){
    const [x,y]=mirror.point
    // A broad window glimpsed at a grazing angle can have more screen
    // area than the silver. Restrict its claim to its own side of the
    // mall before the lift opens, and fade it normally near its unit.
    if(call&&hypot(x-call.x,y-call.y)<14.37){
      const d=max(abs(x-call.x),abs(y-call.y))-2.584
      if(d<3.117)return
      mirror.region=[x-d,y-d,x+d,y+d]
    }
    c.mirrors.push(mirror)
  }
  for(const b of c.sights){
    const [x,y]=centrePoint(b,b.a,.092)
    store({point:[x,y,1.395],normal:[-sin(b.a),-cos(b.a),0],
      width:b.w-.312,height:1.886,coating:'store'})
  }
  for(const s of c.stores){
    if(s.closed||s.vacant||!s.near)continue
    const [u,v]=centrePoint(s,s.angle,s.inset)
    const [x,y]=across({x:u,y:v,a:s.angle},-s.k*s.offset)
    store({point:[x,y,s.z+1.431],normal:[-sin(s.angle),-cos(s.angle),0],
      width:s.open,height:2.46,coating:'store'})
  }
  return {exit:entry,door:2.384,custom:c}
}

// The first look is a little wide of each subject. After a response,
// look past it for its cause, then give the turn back to the walking line.
export function promenadeDirection(room,s,xy,out,q,active,t,mild){
  const c=room.custom,[x,y]=xy
  const glance=(type,atX,atY,Z,weight,sign,zoom=0)=>({...out,type,atX,atY,Z,weight,sign,
    kick:0,lean:0,lower:0,hush:.376*weight,zoom:zoom*weight})
  const ahead=q&&q!==active&&q.t==null,back=q&&q!==active&&!ahead
  if(!q||ahead&&q.s-s>3.32){
    const t=c.courts[0]
    if(y>4.291&&y<9.052){
      const w=pulse(y,4.291,9.052,1.51)
      return glance('lantern',t.x,t.y+2.64,min(t.cap*.779,4.39),.72*w,c.sign)
    }
    for(const f of c.sights){
      const u=(f.x-x)*sin(f.a)+(f.y-y)*cos(f.a)
      const v=f.k*((f.y-y)*sin(f.a)-(f.x-x)*cos(f.a))
      if(u<.71||u>4.44||v< -.983||v>4.931)continue
      const w=pulse(v,-.983,4.931,1.576)
      if(f.type==='model'||f.type==='postcards'||f.type==='hardware'){
        const model=f.type==='model',cards=f.type==='postcards'
        // Easing the heavy camera through a turn takes a quarter second.
        // Look a little behind the glass and anticipate that turn, then
        // let the eye travel from the nearer court to the more distant one.
        const lead=f.k*(.218+(model?.361*clamp((v-1.6)/1.69,-1,1):0))
        const [X,Y]=across(f,lead)
        const [a,b]=centrePoint({x:X,y:Y},f.a,model?.819:.596)
        const gaze=model?w:cards?.782*w:.662*w
        return glance('development',a,b,model?.982:1.291,gaze,-f.k,model?.517:.283)
      }
    }
    const a=c.arcs[c.start],b=c.arcs[c.end]
    for(const arc of [a,b]){
      const lead=arc.points[0],end=arc.points.at(-1)
      if(y<lead.y+.34||y>end.y-.42)continue
      const d=(y-lead.y)/(end.y-lead.y)
      const w=pulse(d,.031,.934,.198)
      const i=min(arc.points.length-1,round(arc.points.length*(d+.31)))
      const tip=arc.points[i]
      const z=tip.z+(arc.rise&&d<.414?.71:arc.glass?2.791:1.946)
      return glance('skywalk',tip.x,tip.y,z,.536*w,c.sign)
    }
    return out
  }
  const {type,sign,atX,atY}=q
  const age=q===active?t-q.t:-1
  const X=q.atX-q.x,Y=q.atY-q.y,D=hypot(X,Y)||1
  let weight=ahead?smooth((3.32-(q.s-s))/2.264):back?0:1-smooth((age-q.hold+1.114)/1.047)
  const lower=mild?.73:1
  let Z=q.z,zoom=0,drop=0,lean=0,kick=0,slide=0
  if(type==='lastBus'){
    const lowerFace=pulse(age,.21,5.697,1.264)
    const motor=pulse(age,1.347,4.871,.819)
    Z+=.527*(1-lowerFace)-.221*motor+.068*busMotion(age)
    zoom=.551*lowerFace+.393*motor
    drop=.285*lowerFace
    slide=-.267*sign*lowerFace+.419*sign*motor
    kick=.019*pulse(age,1.24,1.714,.189)
  }else if(type==='directory'){
    const read=pulse(age,.153,4.043,.911)
    const point=pulse(age,1.413,3.862,.761)
    const transit=q.exchange?pulse(age,1.633,3.911,.846):0
    const focal=mix(q.map[0],q.map[1],transit)
    Z=mix(1.671,focal,.922*read)
    zoom=.614*read+1.141*point
    slide=-.241*read-.067*point
    drop=.118*read
    lean=.086*point
  }else if(type==='landingDoors'){
    const chime=pulse(age,.359,2.351,.872)
    const reveal=pulse(age,1.699,6.426,1.013)
    Z+=.562*chime-.371*reveal
    zoom=.42*chime+.639*reveal
    slide=.116*sign*reveal
    lean=.091*reveal
  }else if(type==='townClock'){
    const study=pulse(age,.063,5.083,1.174)
    const pendulum=pulse(age,1.766,3.672,.865)
    Z-=.586*pendulum
    zoom=1.391*study-.445*pendulum
  }else if(type==='halfDay'){
    const inspect=pulse(age,.518,4.912,1.206)
    Z+=.415*(1-inspect)-.461*inspect+shuttersMotion(age)*.146
    zoom=.969*inspect
    drop=.483*inspect
    lean=.107*inspect
    kick=.017*pulse(age,1.127,1.604,.127)
  }else{
    const look=pulse(age,.153,3.263,1.298)
    Z+=(q.counter?-.733:q.civic?-.227:1.068)*look
    zoom=(q.counter?.894:q.civic?1.172:.437)*look
  }
  // Release the lens before a return from one of the cul-de-sacs.
  return {...out,type,sign,weight,atX:atX+Y*slide/D,atY:atY-X*slide/D,Z,
    lean:lean*weight,lower:drop*lower*weight,zoom:zoom*weight,kick:kick*lower,
    hush:.659*weight}
}

// Seats and freestanding bins fit only against a closed or blank wall
// or the display side of a shop. Test a capsule along the entire seat
// against the survey polyline, leaving space for the fillet and drift.
function planAmenities(c,p,survey){
  const pick=unit(p.seed^0x21c493)
  const budget=round(11*p.density+.817)
  const free=(x,y,required)=>{
    for(let i=1;i<survey.length;i++){
      const [a,b]=survey[i-1],[u,v]=survey[i],X=u-a,Y=v-b
      const t=clamp(((x-a)*X+(y-b)*Y)/(X*X+Y*Y||1),0,1)
      if((x-a-t*X)**2+(y-b-t*Y)**2<required*required)return false
    }
    return true
  }
  const install=(port,kind,u,v)=>{
    const a=port.a,base=across(port,u)
    const x=base[0]-sin(a)*v,y=base[1]-cos(a)*v
    const q={x,y,a,kind,seed:floor(1e6*pick()),style:floor(3*pick())}
    const d=kind==='seat'?.915:.079
    for(const k of [-1,-.53,0,.53,1]){
      const [X,Y]=across(q,k*d)
      if(!free(X,Y,1.611))return false
      if(c.ornaments.some(r=>{
        const R=r.kind==='seat'?1.527:.764
        return (r.x-X)**2+(r.y-Y)**2<R*R
      }))return false
    }
    c.ornaments.push(q)
    return true
  }
  const candidates=[]
  for(const t of c.courts){
    t.emblem=pick()<p.ornament*.811+.087
    t.banner=pick()<p.ornament*.741+.053
    t.piers=(floor(3*pick())+t.roof)%3
    for(const f of t.ports){
      f.crest=t.emblem&&!!f.span||t.piers===1&&(f.i%2===1||f.span!=null)
      if(f.span||f.mark!=null)continue
      const unit=c.stores[f.shop],closed=!unit||unit.closed||unit.vacant
      if(pick()>(closed?.91:.39))continue
      candidates.push({f,closed,rank:pick()+(unit?.near?.28:0)})
    }
  }
  candidates.sort((a,b)=>b.rank-a.rank)
  for(const {f,closed} of candidates){
    if(c.ornaments.length>=budget||p.density<.027)break
    const west=closed?dir(pick):-1
    const type=pick()<.544?'seat':pick()<.428?'bin':'stand'
    const d=type==='seat'?.712:1.415
    if(install(f,type,d*west,closed?1.263:.892)&&closed&&type==='seat'&&
       pick()<.381+.36*p.clutter&&c.ornaments.length<budget){
      install(f,'bin',-west*1.098,1.341)
    }
  }
}

// Insert straight glass cases into flat arcs. A chord replaces a short
// succession of wall panels, retaining its exact end posts on both sides.
function displayWindows(c,p){
  const draw=unit(p.seed^0x7226a81)
  const original=draw()<.5?c.start:c.end
  const reveal=p.density>.114&&draw()<.592+.357*p.weirdness
  for(const [j,arc] of c.arcs.entries()){
    if(arc.rise)continue
    const onRoute=j===c.start||j===c.end
    if(!onRoute&&draw()>.28+.371*p.ornament)continue
    const n=arc.points.length-1
    arc.windows=[]
    const sig=dir(draw)
    for(const k of [sig,-sig]){
      const main=k===sig
      if(!main&&draw()>.075+.362*p.complexity)continue
      const middle=n*(main?.293+.218*draw():.621+.119*draw())
      const span=round((main?3.864:2.983)*n/arc.length)
      const first=clamp(round(middle-span*.5),5,n-span-5)
      const last=first+span
      const A=arc.points[first],B=arc.points[last],r=k*arc.w/2
      const [X,Y]=across(A,r),[U,V]=across(B,r)
      const a=atan2(U-X,V-Y)+k*PI/2,x=(X+U)/2,y=(Y+V)/2
      const w=hypot(U-X,V-Y)
      if(w<2.252||abs(A.a-B.a)>.597)continue
      if(abs(A.s)<1.725||B.s>arc.length-1.715)continue
      const kind=draw()
      const type=p.density<.066?'closed':j===original&&main&&reveal?'model':
        kind<.332?'postcards':kind<.663?'advert':'hardware'
      const bay={x,y,a,w,k,first,last,type,tile:floor(draw()*6),seed:floor(draw()*1e6),
        lit:type==='model'||type==='postcards'||draw()<.181+.616*p.lighting}
      arc.windows.push(bay)
      if(onRoute)c.sights.push(bay)
      if(bay.lit){
        const [u,v]=centrePoint(bay,a,.517)
        c.practicals.push([u,v,2.273,.238,...(bay.tile%2?ecru:neutral),.19,.28])
      }
    }
  }
}

// Cleared shelves, a board-up or a final delivery left by a shutter.
// Hand the gravity solver the actual floor rectangle at each lease. Its
// contact test also excludes the survey, side-step line and every wall.
function vacantUnits(c,p){
  const r=unit(p.seed^0xf1abe)
  const rubble=p.rubble??.311,grime=1-p.cleanliness,disorder=p.disorder
  const waste=(.46*rubble+.54*p.clutter)*sqrt(grime)*(.413+.587*disorder)
  const limit=round(5.3*waste)
  if(limit<1||p.classic)return
  const sites=[],blocked=[]
  const reserve=(x,y,r,d=r)=>blocked.push([x-r,y-d,x+r,y+d])
  for(const a of c.ornaments){
    const w=a.kind==='seat'?1.112:.446
    reserve(a.x,a.y,w*abs(cos(a.a))+.433*abs(sin(a.a)),w*abs(sin(a.a))+.433*abs(cos(a.a)))
  }
  for(const t of c.courts){
    for(const f of t.ports){
      if(t.mezz)reserve(...centrePoint(t,f.a-t.da*.5,t.r-.832),.392)
      const unit=c.stores[f.shop],closed=unit&&(unit.closed||unit.vacant)
      if(!closed&&f.kind!=='anchor'&&f.kind!=='billboard')continue
      const family=unit?.family
      const stocks=family==='books'?['books','paper','boxes','glass']:
        family==='shoes'||family==='gifts'?['boxes','cloth','tile']:
        family==='tv'||family==='music'?['boxes','glass','wood']:
        f.kind==='billboard'?['paper','tile']:['paper','boxes','glass','tile']
      sites.push({f,stocks,priority:r()+(unit?.near?.351:0)+(unit?.vacant?.16:0)})
    }
  }
  for(const q of c.stops)reserve(q.x,q.y,.826)
  sites.sort((a,b)=>b.priority-a.priority)
  c.debris=sites.slice(0,limit).map(({f,stocks},i)=>{
    const w=min(f.w*.283,.876+r()*.918),d=1.124+.927*disorder
    const u=(f.w*.372-w)*(r()*2-1)
    const corner=(x,y)=>across({...f,x:f.x-y*sin(f.a),y:f.y-y*cos(f.a)},u+x)
    const polygon=[corner(-w,.352),corner(w,.352),corner(w,d),corner(-w,d)]
    const pile=i===0&&p.density>.316&&p.clutter>.518&&disorder>.362
    return {polygon,blocked,height:pile?1.236:.433,kind:'mall',pile,stocks,
      amount:(.297+.583*r())*sqrt(grime),damage:(.126+.492*p.wear+.37*p.age)*grime}
  })
}
