import {paperPrint} from './office-paper.js'
import {officeStock} from './contents.js'
import {at,random,classicRooms} from './plan.js'
import {walkingLine} from './footpath.js'
import {flightLine} from './flight-path.js'
import {noticeSpots} from './notice.js'

// Freestanding runs in the records department. Test actual wall faces,
// then reserve clearance along every branch of the route, including the
// operator's shoulder, the lightly swaying camera and any floor cable.
const both=[-1,1]
const gap=(x,y,b)=>Math.hypot(Math.max(0,b.x-x,x-b.X),Math.max(0,b.y-y,y-b.Y))
const overlaps=(a,b,d)=>a.x<b.X+d&&a.X>b.x-d&&a.y<b.Y+d&&a.Y>b.y-d
function crosses(b,x,y,X,Y,margin){
  const u=X-x,v=Y-y
  if(!u&&(x<b.x-margin||x>b.X+margin)||!v&&(y<b.y-margin||y>b.Y+margin))return false
  const p=u?(b.x-x-margin)/u:0,q=u?(b.X-x+margin)/u:1
  const a=v?(b.y-y-margin)/v:0,c=v?(b.Y-y+margin)/v:1
  return Math.max(Math.min(a,c),Math.min(p,q),0)<=Math.min(Math.max(a,c),Math.max(p,q),1)
}
function sightline(room,x,y,X,Y){
  return !room.walls.some(b=>b.z<1.38&&b.Z>1.47&&crosses(b,x,y,X,Y,.008))
}
// Include the hurried line against the wall, not just the middle of
// the aisle. Keep open the arc for an extended drawer and the strip of
// wall already used by a glazed notice or a service counter.
function shelfAccess(room){
  const walk=walkingLine(room)||at,run=flightLine(room)||at
  const area=[]
  for(let s=0;s<room.length;s+=.126){
    const [x,y]=at(room,s),[a,b]=walk(room,s),[u,v]=run(room,s)
    area.push({x:Math.min(x,a,u)-.633,y:Math.min(y,b,v)-.633,
      X:Math.max(x,a,u)+.633,Y:Math.max(y,b,v)+.633})
  }
  for(const a of noticeSpots(room)){
    const w=a.nx?.159:a.w*.5+.127,d=a.ny?.159:a.w*.5+.127
    area.push({x:a.x-w,X:a.x+w,y:a.y-d,Y:a.y+d})
  }
  for(const q of room.lease.joinery)if(q.type==='counter'){
    const a=q.a-.119,b=q.b+.119,l=q.at-.339,h=q.at+.339
    area.push(q.vertical?{x:l,X:h,y:a,Y:b}:{x:a,X:b,y:l,Y:h})
  }
  return area
}
function clear(room,b,access){
  if(b.x<-room.width+.047||b.X>room.width-.047||b.y<.89||b.Y>room.depth-.792)return false
  if(room.walls.some(q=>q.z<(access?2.45:2.31)&&overlaps(b,q,.037)))return false
  if(access&&(room.props.some(q=>gap(q.x,q.y,b)<1.07)||access.some(q=>overlaps(b,q,0))))return false
  if(room.props.some(p=>gap(p.x,p.y,b)<(p.type==='chair'?.592:p.type==='door'?.784:.836)))return false
  const c=room.cable
  if(c&&(gap(c.X,c.Y,b)<.61||crosses(b,c.x-c.u*c.left,c.y-c.v*c.left,c.x+c.u*c.right,c.y+c.v*c.right,.139)))return false
  for(let i=1;i<room.path.length;i++){
    const p=room.path[i-1],q=room.path[i]
    if(crosses(b,p.x,p.y,q.x,q.y,.826))return false
  }
  if(room.inversion){
    const q=room.inversion
    const [x,y]=at(room,q.s)
    if(crosses(b,x,y,q.atX,q.atY,.45))return false
  }
  return true
}

// Alternative to the automatic wall search for larger generated layouts.
// The origin is at the centre of the shelf mouth. Leave 140 mm in front
// for the most extended card drawer. Shelves may turn through any angle.
export function recordsBay(room,options){
  const p=room.profile||{}
  const {x,y,z=0,a=0,lod=0}=options
  const w=Math.min(1.35,Math.max(.82,options.w??.98)),d=.42
  const levels=Math.max(2,Math.min(7,Math.round(options.levels??5)))
  const nx=-Math.sin(a),ny=-Math.cos(a),pitch=.345,h=.202+pitch*levels
  const key=(options.key??((p.seed??room.seed)^Math.imul(Math.round(1000*x),58691)^Math.imul(Math.round(1000*y),34117)))>>>0
  const rng=random(key^0x124941ab)
  const timber=options.timber??(p.material==='wood'||p.material==='auto'&&rng()<.28)
  const series=Math.abs(Math.trunc(options.series??Math.floor(rng()*5)))%5
  const number=options.number??1+Math.floor(rng()*31)
  const X=x-.5*d*nx,Y=y-.5*d*ny
  const dx=.5*(Math.abs(ny)*w+Math.abs(nx)*d),dy=.5*(Math.abs(nx)*w+Math.abs(ny)*d)
  const area={x:X-dx,X:X+dx,y:Y-dy,Y:Y+dy}
  return {x,y,z,nx,ny,w,d,h,levels,pitch,area,timber,key,series,number,
    lod,free:true,worktop:options.worktop===true}
}

export function recordsPlan(room){
  const {kind,profile:p}=room
  if(!p||!room.id||p.classic||p.density<=0||room.custom||!classicRooms.includes(kind))return []
  const ranges=room.lease?.scheme==='ranges'
  const archive=kind==='archive'||ranges,dispatch=p.theme==='dispatch'
  const dice=random(p.seed^0x15c772e1),owner=random(p.family^0x5ca7cad3)
  // Normally the shelving is confined to the archive and dispatch. A
  // duplicate bay occasionally turns up beyond the records department.
  if(!archive&&!dispatch&&!(kind==='offices'&&p.theme==='office'&&dice()<.48*p.density))return []
  const target=Math.round((archive?9:dispatch?6:3)*p.density)
  if(!target)return []
  const access=room.lease?.scheme?shelfAccess(room):null
  const wallWidth=.958+.13*owner()
  const timber=p.material==='wood'||p.material==='auto'&&owner()<.312
  const D=.402+.042*owner(),gapBehind=.051
  const levels=4+Math.floor(p.scale*1.41+owner()*.77)
  const pitch=.335+.019*owner()
  const series=Math.floor(owner()*5),number=1+Math.floor(dice()*21)
  const candidates=[],markers=[]
  for(let s=.83;s<room.length-.72;s+=.91){
    const [x,y]=at(room,s),[X,Y]=at(room,s+.385),n=Math.hypot(X-x,Y-y)||1
    markers.push([x,y,(X-x)/n,(Y-y)/n])
  }
  for(const [index,b] of room.walls.entries()){
    if(b.z>.025||b.Z<2.4)continue
    for(const axis of [0,1]){
      const along=axis?b.y:b.x,length=axis?b.Y-b.y:b.X-b.x
      if(length<.924)continue
      const count=Math.floor((length-.055)/wallWidth+.14)
      if(!count)continue
      const width=Math.min(wallWidth,(length-.060)/count)-.016
      if(width<.815)continue
      for(const side of both){
        const base=axis?side<0?b.x:b.X:side<0?b.y:b.Y
        const nx=axis?side:0,ny=axis?0:side
        const front=base+side*(D+gapBehind)
        if(Math.abs(base)>room.width+.1&&axis)continue
        for(let i=0;i<count;i++){
          const center=along+.5*length+(i-.5*(count-1))*(width+.016)
          const x=axis?front:center,y=axis?center:front
          const cx=x-.5*nx*D,cy=y-.5*ny*D
          const dx=axis?D*.5:width*.5,dy=axis?width*.5:D*.5
          const area={x:cx-dx,y:cy-dy,X:cx+dx,Y:cy+dy}
          if(!clear(room,area,access))continue
          let best=-1
          // Prefer the oblique moment during approach over a shoulder
          // glance from directly opposite the spine. Shelves behind opaque
          // partitions do not spend a share of the visible stock budget.
          for(const [a,b,u,v] of markers){
            const dx=x-a,dy=y-b,depth=-dx*nx-dy*ny,dist=Math.hypot(dx,dy)
            if(depth<.56||dist>7.72)continue
            const ahead=(dx*u+dy*v)/dist
            const value=3.7*depth/dist+2.31*ahead-.74*Math.abs(dist-2.84)
            if(value>best&&sightline(room,a,b,x,y))best=value
          }
          if(best<0)continue
          const bank=4*index+axis*2+(side+1)*.5
          const key=p.seed^Math.imul(0x79485,bank*83+i+1)
          const score=best+.341*dice()+(ranges&&b.edge!=null&&length>3.1?1.84:0)
          // Map cases and upright files can be ordered together. Keep
          // complete banks at one height and vary the next run across it.
          const low=ranges&&((p.family^Math.imul(bank+1,0x77ba2b))&7)<2
          const rows=low?3:levels
          candidates.push({x,y,nx,ny,w:width,d:D,h:.202+rows*pitch,levels:rows,pitch,area,timber,key,
            bank,index:i,score,series,number})
        }
      }
    }
  }
  // Prefer one coherent run to disconnected shelves at every opening.
  // Reserve additional clearance at the front for handles and open files.
  const selected=[]
  while(selected.length<target&&candidates.length){
    let high=-Infinity,take=-1
    for(const [i,p] of candidates.entries()){
      if(selected.some(q=>q.bank!==p.bank&&overlaps(q.area,p.area,.31)))continue
      const joint=selected.some(q=>q.bank===p.bank&&Math.abs(q.index-p.index)===1)
      const score=p.score+(joint?1.98:0)
      if(score>high){high=score;take=i}
    }
    if(take<0)break
    selected.push(candidates.splice(take,1)[0])
  }
  // A low perpendicular work shelf can make a short return at the end
  // of a run. Recheck the whole footprint against every branch of the
  // walk, the nearby props and the other bays. No new path constraints.
  if(archive&&target>=3&&selected.length>=2&&dice()<.14+.62*p.complexity){
    const keep=selected.slice(0,target-1)
    for(const q of keep){
      const k=dice()<.5?1:-1
      if(keep.some(b=>q.bank===b.bank&&b.index===q.index+k))continue
      const u=-q.ny*k,v=q.nx*k
      const w=.857+.14*dice(),reach=.338+.5*w
      const x=q.x+u*(q.w*.5-.42)+reach*q.nx
      const y=q.y+v*(q.w*.5-.42)+reach*q.ny
      const levels=dice()<.721?3:4
      const b=recordsBay(room,{x,y,w,levels,timber:q.timber,a:Math.atan2(u,v),
        key:q.key^0x55760873,number:q.number+keep.length,series:q.series,worktop:levels===3})
      if(!clear(room,b.area,access)||keep.some(a=>overlaps(a.area,b.area,.31)))continue
      if(!markers.some(([mx,my])=>Math.hypot(mx-x,my-y)<6.31&&sightline(room,mx,my,x,y)))continue
      return [...keep,b]
    }
  }
  return selected
}

const pick=(r,items)=>items[Math.floor(r()*items.length)]
const scaled=(color,gain)=>color.map(v=>v*gain)
const steel=[.267,.292,.28],ink=[.025,.022,.021],graphite=[.052,.053,.047]
const red=[.34,.04,.021],navy=[.054,.086,.128],jade=[.047,.149,.124]
const buff=[.535,.349,.144],milky=[.716,.678,.571],ochre=[.482,.262,.064],pewter=[.47,.471,.42]
const cloth=[jade,navy,red,ochre,graphite,[.217,.097,.04],[.213,.243,.148],[.366,.344,.289]]
const spines=[navy,graphite,[.213,.243,.148],red,milky,pewter]
const stockOrder=[
  ['index','folders','folders','cartons','cartons','binders','binders'],
  ['ledgers','ledgers','ledgers','binders','folders','index'],
  ['plans','cartons','cartons','ledgers','binders','folders'],
  ['folders','binders','binders','index','cartons','ledgers'],
  ['cartons','cartons','cartons','folders','folders','binders']
]
const titles=['Personnel','Committee papers','Planning records','Returns','Transfer orders']
const up=[0,0,1],down=[0,0,-1],front=[0,-1,0],left=[-1,0,0],right=[1,0,0]
const pitch0=.125
const sideWidth=.031

// One run of binders gets a common tilt against a steel end panel.
// x is the lowest touching corner. Each successive corner sits t/cos(a)
// along the shelf, keeping cloth covers in contact at any lean angle.
function verticalStock(row,r,bay,p,fraction,serial){
  const binder=row.mode==='binders'
  const half=bay.w*.5-sideWidth
  const side=r()<.46?-1:1,angle=p.disorder*(r()>.35?.019+.292*r():0)
  const c=Math.cos(angle),s=Math.sin(angle)
  const color=pick(r,binder?spines:cloth),consistent=bay.timber?.43:Math.min(.965,.39+.65*p.consistency)
  const spine=binder?.043+.023*r():.027+.024*r()
  const stockHeight=.254+.026*r(),ordered=binder||r()>.61
  let x=half,remaining=fraction*(half*2-.005)
  for(let i=0;i<27;i++){
    const t=spine*(ordered?.997:.764+r()*.464)
    const h=ordered?stockHeight:stockHeight*(.794+.209*r())
    const run=t/c
    if(!i){x-=h*s;remaining-=h*s}
    if(run>remaining||x-run<-.5*bay.w+sideWidth+.001)break
    const y=.023+p.disorder*.041*r(),d=binder?.282:.171+.079*r()
    const col=r()<consistent?color:pick(r,binder?spines:cloth)
    const fade=(.86+.234*r())*(1-.18*p.wear*r())
    row.items.push({mode:row.mode,side,c,s,x:side*x,y,z:row.z,t,h,d,color:scaled(col,fade),
      code:serial+i,band:r(),leather:r()<.61,numbered:i%5===0&&r()<.72})
    x-=run;remaining-=run
  }
}

function paperStock(row,r,bay,p,fraction,serial){
  const carton=row.mode==='cartons'
  const inner=bay.w-2*sideWidth-.024
  const n=carton?2:3,step=inner/n
  const packs=Math.max(1,Math.round(n*fraction))
  const side=r()<.5?1:-1
  const maxH=bay.pitch-.041
  for(let i=0;i<packs;i++){
    const cx=side*((i+.5)*step-inner*.5)
    let z=row.z
    const count=carton?1:Math.round(1+fraction*(2.5+3*r()))
    const w=step*(carton?.911:.844)
    const H=.196+.084*r()
    for(let k=0;k<count;k++){
      const h=carton?H:.024+.037*r()
      if(z+h>maxH+row.z)break
      const x=cx+step*.059*(r()-.5)*p.disorder
      const offset=carton?.021:.051
      const y=.031+offset*p.disorder*(r()-.5)
      const d=carton?.322:.253+.03*r()
      const pigment=carton?pick(r,[buff,buff,milky,[.462,.298,.117]]):pick(r,[buff,milky,pewter,[.336,.399,.249]])
      row.items.push({mode:row.mode,x,y,z,w,h,d,color:scaled(pigment,.78+.22*r()),
        code:serial+row.items.length,band:r(),tab:Math.floor(3*r())-1})
      z+=h
    }
  }
}

function indexStock(row,r,bay,p,serial){
  // Fitted drawers belong to the case, even when the file slips are empty.
  const n=6,span=(bay.w-2*sideWidth-.012)/n,height=(bay.pitch-.046)/2
  const opened=r()<.673*p.disorder?Math.floor(r()*12):-1
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){
    const k=j*n+i
    const x=(i+.5-n*.5)*span,y=opened===k?-.071-.043*r():.024
    row.items.push({mode:'index',x,y,z:row.z+j*height,w:span-.005,h:height-.004,d:.279,code:serial+k,
      tab:r()>.11,band:r()})
  }
}

function plansStock(row,r,bay,p,fraction,serial){
  // A pair of horizontal pigeonholes supports shallow rolls of plans.
  const amount=Math.max(1,Math.min(7,Math.round(fraction*7)))
  const gap=(bay.w-2*sideWidth-.024)/7
  for(let i=0;i<amount;i++){
    const radius=Math.min(.5*gap-.005,.035+.018*r())
    const x=(i-3)*gap,y=.052-.067*p.disorder*r()
    row.items.push({mode:'plans',x,y,z:row.z,w:radius*2,h:radius*2,d:.332,code:serial+i,band:r()})
  }
}

export function recordsStock(bay,p,ordinal=0){
  const rows=[]
  let total=0
  for(let i=0;i<bay.levels;i++){
    const r=random(bay.key^Math.imul(i+1,0xbfb28de3)),j=bay.series
    let mode=pick(r,stockOrder[j])
    if(i===0&&mode==='plans')mode='cartons'
    if(i===bay.levels-1&&mode==='index')mode='folders'
    if(i===1&&j===0)mode='index'
    if(i===2&&j===2)mode='plans'
    const row={mode,z:pitch0+i*bay.pitch,items:[]}
    const serial=ordinal*97+i*23+1
    rows.push(row)
    if(!p.clutter||p.clutter<.79&&r()>(.218+1.092*p.clutter))continue
    const fullness=Math.min(1,.123+p.clutter*(.691+.41*r()))
    if(mode==='binders'||mode==='ledgers')verticalStock(row,r,bay,p,fullness,serial)
    else if(mode==='index')indexStock(row,r,bay,p,serial)
    else if(mode==='plans')plansStock(row,r,bay,p,fullness,serial)
    else paperStock(row,r,bay,p,fullness,serial)
    total+=row.items.length
  }
  return {rows,total}
}

// A record sleeve should not cost a new draw call. Build all items in the
// spatial order of their shelf so a turn of the camera can cull whole bays.
function fixture(bay,p,api){
  const {x,y,nx,ny,w,d,h,timber}=bay
  const rotate=([u,v,z])=>[-ny*u-nx*v,nx*u-ny*v,z]
  const point=([u,v,z])=>[x-ny*u-nx*v,y+nx*u-ny*v,z+(bay.z||0)]
  const cache=new Map()
  // Keep the four switched banks from the worker lighting. A light probe
  // near the lip is shared by adjacent folders. Account for the occluding
  // shelf above and the shadow from both end panels.
  function tint(q,n,color){
    const ix=Math.round(q[0]*2),iz=Math.round(q[2]*5)
    const key=(iz*4+ix)*27+Math.round(n[0])*9+Math.round(n[1])*3+Math.round(n[2])
    let sample=cache.get(key)
    if(!sample){
      const world=rotate(n),P=point([ix*.44,-.016,Math.max(.09,.2*iz)])
      const a=api.light(...P,world),b=api.light(...P,up)
      sample=a.map((v,k)=>.752*v+.248*b[k])
      if(a.banks)sample.banks=a.banks.map((v,k)=>
        (.752*a[1]*v+.248*b[1]*b.banks[k])/(.752*a[1]+.248*b[1]+.00001))
      cache.set(key,sample)
    }
    const edge=Math.max(0,w*.5-Math.abs(q[0]))
    const depth=q[2]<h-.053?Math.max(0,q[1]/d):0
    const base=1-.39*Math.exp(-5.41*Math.max(0,q[2]))
    const factor=base*Math.max(.175,1-.822*depth)*(1-.29*Math.exp(-edge*29))
    const result=sample.map((v,k)=>v*color[k]*factor)
    result.banks=sample.banks
    return result
  }
  function plane(a,b,c,n,col,m=20){
    const l=tint(a.map((v,j)=>v+.5*(b[j]+c[j])),n,col)
    api.face(point(a),rotate(b),rotate(c),rotate(n),m,4,l)
  }
  function card(x,y,z,w,h,col,m=20){
    plane([x-.5*w,y,z-.5*h],[w,0,0],[0,0,h],front,col,m)
  }
  function tile(x,y,z,w,d,col,m=20){
    plane([x-.5*w,y-.5*d,z],[w,0,0],[0,d,0],up,col,m)
  }
  function block(x,y,z,w,d,h,col,m=20,mask=7){
    const a=x-w*.5,b=y-d*.5,u=[w,0,0],v=[0,d,0],k=[0,0,h]
    plane([a,b,z],u,k,front,col,m)
    if(mask&1)plane([a,b,z+h],u,v,up,col,m)
    if(mask&2)plane([a,b,z],u,v,down,col,m)
    if(mask&4){
      plane([a,b,z],v,k,left,col,m)
      plane([a+w,b,z],v,k,right,col,m)
    }
  }
  function label(text,x,y,z,height,col,width,font='regular'){
    api.letter(text,point([x,y,z]),rotate(front),height,col,width,{font})
  }
  function contact(x,y,z,w,d,pad,opacity=.685){
    const W=w+2*pad,D=d+2*pad
    api.face(point([x-.5*W,y-.5*D,z+.001]),rotate([W,0,0]),rotate([0,D,0]),up,15,4,[-pad/W,pad/D,opacity])
  }
  function bar(a,b,r,color,m=40,k=7){
    api.tube(point(a),point(b),r,m,tint(a,front,color),k)
  }
  const caseColor=timber?pick(random(p.family),[[.273,.132,.07],[.35,.221,.112],[.196,.092,.057]]):
    pick(random(p.family),[steel,[.264,.314,.273],[.493,.483,.397],[.232,.244,.259]])
  const material=timber?29:40
  const paper=[.849,.804-.135*p.age,.734-.192*p.age]
  function vertex(q,n,u,v,col,m){
    return api.vert(point(q),rotate(n),m,u,v,tint(q,n,col))
  }
  return {point,rotate,plane,card,tile,block,label,contact,bar,tint,api,caseColor,material,paper,vertex,quad:api.quad}
}

function faceFrame(bay,f,id,p){
  const {card,block,label,contact,bar,caseColor:color,material:m,paper}=f
  const {w,d,h,levels,pitch,timber,series}=bay
  const L=w*.5,half=L-sideWidth,width=2*half,inner=d-.029
  const shade=scaled(color,.71),bead=scaled(color,1.21),hardware=timber?31:43
  contact(0,d*.5,0,w-.048,d-.051,.112)
  block(0,d*.5,0,w-.036,d-.058,pitch0-.024,shade,m,4)
  // Recessed back and end plates. Cover the wall moulding but keep the
  // frame 51 mm proud so a return can still pass behind the installation.
  card(0,d-.012,h*.5,w-.002,h,shade,m)
  for(const s of both){
    block(s*(L-.5*sideWidth),d*.5,.014,sideWidth,d,h-.014,color,m)
    card(s*(L-.004),-.0007,h*.5,.004,h-.032,bead,m)
    if(timber&&p.ornament>.48){
      block(s*(L-.014),-.004,.071,.011,.008,h-.133,bead,m)
    }
    for(let i=0;i<levels;i++){
      const z=pitch0+i*pitch,k=s*(L-.018)
      if(!timber){
        for(const v of [.041,.102,.164,.225,.287])card(k,-.00089,z+v,.006,.014,ink)
        card(k,-.0012,z-.009,.011,.011,pewter,hardware)
      }else if(i>0){
        bar([k,-.0003,z-.01],[k,-.0031,z-.01],.005,buff,hardware,6)
      }
    }
  }
  for(let i=0;i<=levels;i++){
    const z=pitch0+i*pitch
    block(0,.5*inner,z-.024,width,inner,.024,color,m,3)
    card(0,-.0007,z-.004,width-.006,.0044,bead,m)
    card(0,-.0008,z-.022,width-.006,.004,shade,m)
  }
  // The head rail carries a removable name plate. A single physical
  // bay receives its serial even when the cardboard sleeve is empty.
  const rail=pitch0+levels*pitch
  block(0,d*.5,rail,width,d,h-rail,color,m,1)
  if(timber&&p.ornament>.37){
    for(const [z,y,w] of [[h-.017,-.006,.013],[h-.008,-.014,.016]])block(0,y,z,2*L-.001,w,.009,bead,m)
  }
  const z=rail+.035
  const size=Math.min(.446,w*.52)
  block(0,-.003,z-.028,size,.006,.056,shade,hardware)
  card(0,-.0066,z,size-.012,.048,paper)
  for(const s of both){
    block(0,-.0079,z+s*.0234-.0016,size-.007,.0036,.0032,bead,hardware,3)
    card(s*(.5*size-.0012),-.0067,z,.002,.049,ink)
  }
  const name=titles[series],serial='B '+String(id).padStart(2,'0')
  label(name,-.046,-.0076,z,.023,ink,size-.129,timber?'serif':'regular')
  card(.5*size-.053,-.0071,z,.091,.048,series===3?red:navy)
  label(serial,.5*size-.053,-.0081,z,.021,paper,.071,'bold')
  for(const k of both)bar([k*(L-.061),0,z],[k*(L-.061),-.003,z],.005,pewter,hardware)
}

function drawVolumes(f,row){
  const {plane,label,paper}=f
  const binder=row.mode==='binders'
  for(const [i,p] of row.items.entries()){
    const {side:k,c,s,x,y,z,t,h,d,color}=p
    const width=[-k*t*c,0,s*t],rise=[k*h*s,0,c*h],u=[0,d,0]
    const spine=[x,y,z],top=[x+k*h*s,y,z+c*h]
    const backEdge=[x-k*t*c,y,z+s*t]
    plane(spine,width,rise,front,color,144)
    plane(top,width,u,[k*s,0,c],paper,143)
    if(!i||row.items[i-1].h<h-.003||row.items[i-1].y>y+.001)
      plane(spine,u,rise,[k*c,0,-s],color,144)
    if(i===row.items.length-1||row.items[i+1].h<h-.003||row.items[i+1].y>y+.001)
      plane(backEdge,u,rise,[-k*c,0,s],color,144)
    // Keep the text upright for either lean direction. The left edge
    // rises relative to the right when the file tips towards the right.
    const a=k<0?spine:backEdge
    const at=(u,v,Y=.0006)=>[a[0]+c*u+k*s*v,y-Y,a[2]-s*k*u+c*v]
    const right=w=>[c*w,0,-s*k*w],head=d=>[k*s*d,0,c*d]
    const patch=(fraction,height,col,m=20)=>{
      plane(at(.002,h*fraction-height*.5),right(t-.004),head(height),front,col,m)
    }
    const inkGain=.817+.161*p.band
    if(binder){
      const H=h*(p.leather?.426:.498)
      if(p.band>.23){
        const art='tab'+(p.code+Math.floor(p.band*8))%6
        paperPrint(f,art,at(.0025,h*.662-H*.5),right(t-.005),head(H),front,scaled([1,1,1],inkGain))
      }else if(p.band>.046){
        patch(.668,H,scaled(paper,.892))
        patch(.762,.005,p.leather?red:navy)
        const v=h*.622
        label(String(p.code),x+k*(s*v-c*t*.5),y-.0017,z+c*v+s*t*.5,.009,ink,t-.009,'serif')
      }
      if(p.leather)patch(.896,.006,red)
      if(p.band<.29)patch(.287,.008,graphite)
      else{
        // A turned ring catches the light along the edge opposite the
        // shelf light. The inner polygon is a real dark face with a
        // different normal, not a square patch behind the rim.
        const Y=.221*h,R=Math.min(t*.254,.014)
        const indices=[]
        for(let j=0;j<10;j++){
          const a=Math.PI*j/5,U=Math.cos(a),V=Math.sin(a),u=U*R,v=V*R
          const X=.693*U,Z=.693*V
          const shine=[X,-Math.sqrt(1-X*X-Z*Z),Z]
          const id=f.vertex(at(.5*t+u,Y+v,.0013),shine,.5+.5*U,.5+.5*V,
            V<0?milky:pewter,40)
          f.vertex(at(.5*t+.73*u,Y+.73*v,.0018),front,.5+.365*U,.5+.365*V,ink,40)
          indices.push(id)
        }
        for(const [j,id] of indices.entries()){
          const b=indices[(j+1)%10]
          f.quad(id,b,id+1,b+1)
        }
        for(let j=1;j<=7;j+=2)f.quad(indices[j]+1,indices[0]+1,indices[j+1]+1,indices[j+2]+1)
      }
    }else{
      const gold=scaled(buff,1.05)
      if(p.band>.712){
        const art=p.band>.929?'surveyEnd':p.leather?'ledgerEnd':p.band>.818?'registryEnd':'ordersEnd'
        paperPrint(f,art,at(t-.002,.172*h),head(.639*h),
          right(.004-t),front,scaled([1,1,1],inkGain))
        patch(.116,.0026,gold)
      }else{
        patch(.794,.0042,gold)
        patch(.142,.0042,gold)
        if(p.leather)patch(.749,.003,gold)
        if(p.band<.311&&p.leather)patch(.611,.033,scaled(red,.374),144)
      }
    }
    if(p.numbered&&(!binder&&p.band<=.712||binder&&p.band<.29)){
      const v=h*(binder?.173:.478)
      label(String(p.code%100),x+k*(s*v-c*t*.5),y-.0017,z+c*v+s*t*.5,.009,paper,t-.009,'serif')
    }
  }
}

function drawPaper(f,row){
  const {block,card,tile,contact,paper}=f
  for(const [i,item] of row.items.entries()){
    const {x,y,z,w,d,h,color,code,tab}=item
    const Y=y+d*.5
    if(row.mode==='cartons'){
      block(x,Y,z,w-.009,d-.012,h-.027,color,140,4)
      block(x,Y,z+h-.034,w,d,.031,scaled(color,.961),140,5)
      card(x,y-.00073,z+h-.03,w,.003,scaled(color,.539))
      const face=y+.00528
      // Punched hand hole with pressed upper lip. The end arcs have
      // enough real geometry to stay rounded on an oblique approach.
      const mid=z+.665*h,t=.0115,len=.034
      const dark=scaled(color,.101),lip=scaled(color,.571)
      const edge=[]
      for(let j=0;j<10;j++){
        const side=j<5?1:-1,a=(j%5/4-.5)*Math.PI
        const u=(len+t*Math.cos(a))*side,v=t*Math.sin(a)*side
        const id=f.vertex([x+u,face-.00013,mid+v],front,j/10,0,dark,20)
        const X=u*1.05,Z=v*1.27
        f.vertex([x+X,face-.00023,mid+Z],front,j/10,1,v<0?scaled(color,1.137):lip,140)
        edge.push(id)
      }
      for(const [j,id] of edge.entries()){
        const next=edge[(j+1)%10]
        f.quad(id,next,id+1,next+1)
      }
      for(let j=1;j<=7;j+=2)f.quad(edge[j],edge[0],edge[j+1],edge[j+2])
      card(x,face-.00082,mid+.0083,.066,.0032,lip)
      const labelW=Math.min(.172,.489*w)
      paperPrint(f,'case'+code%6,[x-.113*w-labelW*.5,face,z+h*.308-.191*labelW],
        [labelW,0,0],[0,0,.382*labelW],front)
      if(item.band>.413){
        const W=Math.min(.086,.251*w)
        paperPrint(f,'stamp'+code%4,[x+.278*w-.5*W,face,z+h*.341-.123*W],
          [W,0,0],[0,0,.246*W],front)
      }
      for(const k of both)card(x+k*(w*.5-.011),face,z+h*.385,.0018,h*.727,scaled(color,.71))
      if(item.tab){
        const tx=x+.149*w*item.tab
        tile(tx,Y,z+h-.0024,.042,d,scaled(buff,1.15),141)
        card(tx,y-.0011,z+h-.016,.042,.026,scaled(buff,1.15),141)
      }
      contact(x,Y,z,w-.01,d-.012,.016)
    }else{
      const cover=scaled(color,.851)
      block(x,Y,z,w-.014,d-.006,h-.002,scaled(paper,.839),143,4)
      tile(x,Y,z+h,w,d,color,140)
      card(x,y,z+h-.003,w,.006,color)
      card(x,y,z+.0017,w,.0034,cover)
      if(item.band>.628)card(x-.001,y+.00251,z+h*.428,w-.009,.00136,scaled(color,.776))
      if(item.band>.416){
        const X=x+.051*tab,Y=y-.00067
        card(X,Y,z+h-.007,.069,.014,buff)
        paperPrint(f,'stamp'+code%4,[X-.029,Y-.00041,z+h-.013],[.057,0,0],[0,0,.012],front)
      }
      // Only the top file in a stack can show a full route slip.
      const last=i===row.items.length-1||row.items[i+1].z===row.z
      if(last){
        const W=Math.min(.164,w-.036)
        paperPrint(f,'case'+code%6,[x-W*.5,Y-.022,z+h+.00046],[W,0,0],[0,.381*W,0],up)
        if(item.band<.448){
          tile(x+w*.222,Y,z+h+.00043,.0036,d,scaled(red,.72))
          card(x+w*.222,y-.0011,z+.5*h,.0036,h,scaled(red,.72))
        }
      }
    }
  }
}

function drawIndex(f,row){
  const {block,card,label,caseColor,material,paper}=f
  const hardware=material===29?31:43
  const pull=material===29?[.49,.304,.094]:[.86,.87,.799]
  const span=(row.items[0].w+.005)*6,height=(row.items[0].h+.004)*2
  // Drawer runners occupy the dark recess behind the fronts. A single
  // intermediate shelf is visible around the extended tray.
  card(0,.172,row.z+.5*height,span,height,graphite)
  block(0,.106,row.z+.5*height-.004,span,.129,.004,scaled(caseColor,.41),material,3)
  for(const item of row.items){
    const {x,y,z,w,d,h,code}=item
    const col=scaled(caseColor,.79+.37*item.band)
    if(y<0){
      block(x,y+.014+d*.5,z,w-.008,d,h-.028,scaled(caseColor,.582),material,5)
      for(let j=0;j<7;j++){
        const at=y+.028+.011*j,top=z+h*(j%3===0?.955:.897)
        card(x,at,top-.026,w-.017,.052,j%3===0?buff:paper)
        if(j%3===0)card(x+(j-3)*.008,at,top+.004,.039,.008,buff)
      }
    }
    block(x,y+.007,z,w,.014,h,col,material,5)
    card(x,y-.00073,z+h-.0024,w-.006,.0037,scaled(col,1.37))
    card(x,y-.001,z+h*.745,.082,.038,pull,hardware)
    if(item.tab){
      card(x,y-.0018,z+h*.745,.074,.03,paper)
      label(String(code).padStart(3,'0'),x,y-.00274,z+h*.749,.013,ink,.062)
    }
    // A stamped brass bin pull, rolled forward over a finger recess.
    // The short ends turn back against the front board.
    card(x,y-.00082,z+.032,.068,.025,scaled(col,.31))
    let previous
    const metal=scaled(pull,.744)
    for(const [j,[X,Y,H]] of [[-.034,.003,.031],[-.029,.014,.042],
      [-.021,.019,.045],[.021,.019,.045],[.029,.014,.042],[.034,.003,.031]].entries()){
      const x0=x+X,y0=y-Y
      const u=j<2?-.714:j>3?.714:0
      const side=[u,-Math.sqrt(1-u*u),0]
      const a=f.vertex([x0,y-.001,z+H+.002],up,0,1,pull,hardware)
      const b=f.vertex([x0,y0,z+H-.004],side,.5,1,pull,hardware)
      const c=f.vertex([x0,y0,z+.027],side,.5,0,metal,hardware)
      const d=f.vertex([x0,y-.002,z+.029],down,0,0,graphite,hardware)
      if(previous){
        f.quad(previous[0],a,previous[1],b)
        f.quad(previous[1],b,previous[2],c)
        f.quad(previous[2],c,previous[3],d)
      }
      previous=[a,b,c,d]
    }
    for(const k of both)card(x+k*.039,y-.001,z+.035,.004,.004,metal,hardware)
  }
}

function drawPlans(f,row,bay){
  const {block,bar,paper,card,caseColor,material}=f
  const spread=bay.w-2*sideWidth-.024
  block(0,.184,row.z+.119,spread,.359,.018,caseColor,material,3)
  for(let j=0;j<=7;j++){
    const x=(j/7-.5)*spread
    block(x,.18,row.z,.005,.35,.119,caseColor,material,4)
  }
  for(const p of row.items){
    const {x,y,z,w,d,band}=p,r=w*.5,base=z+r
    // Hollow drawing tube. A darker second wall makes a rolled sheet
    // look different from a solid wooden dowel at the mouth.
    bar([x,y+.017,base],[x,y+d,base],r,paper,20,12)
    bar([x,y+.001,base],[x,y+.117,base],r*.783,scaled(buff,.462),140,10)
    bar([x,y-.0002,base],[x,y+.017,base],r,band>.73?red:buff,20,12)
    card(x,y+.146,base,w,w,ink)
    // The thin rolled edge sits just inside the coloured retaining band.
    let prev
    for(let i=0;i<=10;i++){
      const t=i*Math.PI*.2,R=r*(.871+.067*i/10),u=Math.cos(t)*R,v=Math.sin(t)*R
      const a=f.vertex([x+u,y-.00073,base+v],front,i/10,0,paper,20)
      const b=f.vertex([x+.835*u,y-.00071,base+.835*v],front,i/10,1,scaled(paper,.59),20)
      if(i)f.quad(prev[0],a,prev[1],b)
      prev=[a,b]
    }
  }
  // The shallower upper tray holds the matching flat index folders.
  const n=Math.min(3,row.items.length)
  for(let i=0;i<n;i++){
    const step=Math.min(.259,spread/3),width=step-.011,base=row.z+.137
    block((i-1)*step,.158,base,width,.269,.032,paper,143,5)
    block((i-1)*step,.158,base+.029,width+.003,.272,.006,buff,140,5)
  }
}

// A large aisle can contain dozens of bays. Keep their projections and
// random assignments stable across all three representations. At long
// range the visible front of one occupied run uses its own small plate.
const runs={binders:'runBinders',ledgers:'runLedgers',folders:'runFolders',cartons:'runCartons',index:'runIndex',plans:'runPlans'}
function simpleFrame(f,bay,id,far){
  const {block,card,contact,material:m,caseColor:c,paper}=f
  const {w,d,h,levels,pitch}=bay,L=w*.5,inner=w-.062
  contact(0,d*.5,0,w-.048,d-.051,.091)
  block(0,d*.5,0,w-.039,d-.051,pitch0-.022,scaled(c,.63),m,4)
  card(0,d-.012,h*.5,w,h,scaled(c,.639),m)
  for(const s of both){
    block(s*(L-.0155),d*.5,0,.031,d,h,c,m,5)
    if(!far)card(s*(L-.004),-.0007,h*.5,.004,h-.032,scaled(c,1.325),m)
  }
  for(let i=0;i<=levels;i++){
    const z=pitch0+i*pitch
    block(0,d*.48,z-.024,inner,d*.96,.024,c,m,far?1:3)
    if(!far)card(0,-.00071,z-.004,inner,.005,scaled(c,1.175),m)
  }
  const rail=pitch0+levels*pitch
  block(0,d*.5,rail,inner,d,h-rail,c,m,1)
  const Z=rail+.035
  if(!far){
    card(0,-.0012,Z,.394,.052,paper)
    f.label('B '+id,.132,-.0019,Z,.021,ink,.079)
    paperPrint(f,bay.series===4?'ordersEnd':'registryEnd',[-.191,-.0019,Z-.022],
      [.276,0,0],[0,0,.044],front)
  }else paperPrint(f,bay.series===4?'ordersEnd':'registryEnd',[-.151,-.001,Z-.022],
    [.302,0,0],[0,0,.044],front)
}
function smallVolume(f,row){
  const binder=row.mode==='binders'
  for(const [i,p] of row.items.entries()){
    const {x,y,z,h,d,color,side:k,c,s,t}=p
    const width=[-k*t*c,0,s*t],rise=[k*h*s,0,c*h],u=[0,d,0]
    const spine=[x,y,z],back=[x-k*t*c,y,z+s*t]
    f.plane(spine,width,rise,front,color,144)
    f.plane([x+k*h*s,y,z+c*h],width,u,[k*s,0,c],f.paper,143)
    if(!i)f.plane(spine,u,rise,[k*c,0,-s],color,144)
    if(i===row.items.length-1)f.plane(back,u,rise,[-k*c,0,s],color,144)
    if(binder){
      const a=k<0?spine:back
      const H=h*.389,v=h*.443
      paperPrint(f,'tab'+p.code%6,[a[0]+k*s*v+c*.004,y-.0007,a[2]+c*v-k*s*.004],
        [(t-.008)*c,0,-k*s*(t-.008)],[k*s*H,0,c*H],front)
    }else if(p.leather){
      const H=.018
      f.plane([x+k*s*h*.673,y-.0007,z+c*h*.673],width,[k*s*H,0,c*H],front,buff)
    }
  }
}
function smallFiles(f,row){
  const cartons=row.mode==='cartons'
  for(const t of row.items){
    const {x,y,z,w,d,h,color,code}=t,Y=y+d*.5
    if(cartons){
      f.block(x,Y,z,w,d,h,color,140,5)
      f.card(x,y-.0006,z+.681*h,.093,.021,graphite)
      f.card(x,y-.0006,z+h-.016,w,.031,scaled(color,.769),140)
      paperPrint(f,'case'+code%6,[x-.079,y-.00061,z+.178*h],[.158,0,0],[0,0,.061],front)
    }else{
      f.block(x,Y,z,w-.011,d,h,f.paper,143,4)
      f.tile(x,Y,z+h,w,d,color,140)
      f.card(x,y-.0006,z+h-.004,w,.008,color)
    }
  }
}
function grouped(f,bay,row){
  const vertical=row.mode==='ledgers'||row.mode==='binders'
  const hold=row.mode==='index'||row.mode==='plans'
  let a=Infinity,b=-Infinity,y=Infinity,d=0,h=0
  for(const t of row.items){
    if(vertical){
      const A=t.x+t.side*t.h*t.s,B=t.x-t.side*t.t*t.c
      a=Math.min(a,A,B)
      b=Math.max(b,A,B)
    }else{
      a=Math.min(a,t.x-.5*t.w)
      b=Math.max(b,t.x+.5*t.w)
    }
    h=Math.max(h,t.z+t.h-row.z)
    y=Math.min(y,t.y)
    d=Math.max(d,t.y+t.d)
  }
  if(hold){
    b=bay.w*.5-sideWidth-.001
    a=-b
    h=bay.pitch-.052
    y=.022
    d=bay.d-.044
  }
  const w=b-a,Y=d-y,z=row.z
  const shell=vertical?row.items[0].color:row.mode==='cartons'?buff:f.caseColor
  f.plane([a,y,z],[0,Y,0],[0,0,h],left,shell,144)
  f.plane([b,y,z],[0,Y,0],[0,0,h],right,shell,144)
  f.tile((a+b)*.5,(y+d)*.5,z+h,w,Y,vertical?f.paper:shell,vertical?143:f.material)
  paperPrint(f,runs[row.mode],[a,y,z],[w,0,0],[0,0,h],front,[.842,.829,.81])
}
function topShelf(room,bay,f,api){
  if(!bay.worktop||bay.lod||!room.profile.clutter)return
  const p=room.profile
  const r=random(bay.key^0x7d192fe3),items=[]
  const a=Math.atan2(-bay.nx,-bay.ny)
  for(const k of both){
    if(r()>p.clutter+.08)continue
    const kind=pick(r,k<0?['tray','accordion','folders']:['survey','catalogue','ream','ledger','folder'])
    const x=k*Math.min(.233,bay.w*.5-.194)+(r()-.5)*.021*p.disorder,y=.194+.022*r()
    const [X,Y,Z]=f.point([x,y,bay.h])
    items.push({kind,x:X,y:Y,z:Z,seed:Math.floor(r()*4294967296),a:a+(r()-.5)*p.disorder*.298,shade:.018})
  }
  officeStock(room,api,items)
}

export function recordsFixtures(room,api,bays=recordsPlan(room)){
  let count=0
  for(const [i,bay] of bays.entries()){
    const p=room.profile,f=fixture(bay,p,api)
    const {rows,total}=recordsStock(bay,p,i)
    count+=total
    // On rare broken runs every shelf belongs to the same bay.
    const id=p.decoherence>.67?17:bay.free?bay.number:bay.number+i
    const far=bay.lod>=2
    if(bay.lod)simpleFrame(f,bay,id,far)
    else faceFrame(bay,f,id,p)
    if(bay.free){
      f.plane([-.5*bay.w,bay.d,0],[bay.w,0,0],[0,0,bay.h],[0,1,0],f.caseColor,f.material)
      if(!far)for(const k of both){
        const X=k*(.5*bay.w-.053)
        f.plane([X,bay.d+.00042,.02],[.003,0,0],[0,0,bay.h-.04],[0,1,0],ink)
      }
    }
    for(const row of rows){
      if(!row.items.length)continue
      if(far)grouped(f,bay,row)
      else if(bay.lod){
        if(row.mode==='ledgers'||row.mode==='binders')smallVolume(f,row)
        else if(row.mode==='folders'||row.mode==='cartons')smallFiles(f,row)
        else grouped(f,bay,row)
      }else if(row.mode==='ledgers'||row.mode==='binders')drawVolumes(f,row)
      else if(row.mode==='folders'||row.mode==='cartons')drawPaper(f,row)
      else if(row.mode==='index')drawIndex(f,row)
      else drawPlans(f,row,bay)
    }
    topShelf(room,bay,f,api)
  }
  return {bays:bays.length,count}
}
