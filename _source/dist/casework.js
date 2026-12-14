import {underDesk,deskFloorShader} from './desk-floor.js'
import {furnishingTools,nearbyFurniture} from './joinery.js'
// North American office and correspondence furniture. Drawers, carcasses
// and their occlusion volumes all come from the same cutting list.
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],front=[0,-1,0]
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const mul=(v,s)=>[v[0]*s,v[1]*s,v[2]*s]
const unit=v=>mul(v,1/Math.hypot(...v))
const {sin,cos,abs,PI}=Math
const black=[.018,.017,.014],rubber=[.044,.041,.039],nickel=[.63,.606,.54]
const steel=[.318,.314,.271],brass=[.612,.364,.103],darkBrass=[.287,.161,.071]
const oak=[.359,.193,.069],maple=[.437,.275,.127],cherry=[.146,.035,.017]
const walnut=[.164,.073,.036],green=[.043,.088,.061],grey=[.224,.229,.203]
const cream=[.53,.496,.398],paper=[.769,.712,.586],ink=[.054,.056,.049]
const folders=[[.144,.246,.143],[.487,.358,.112],[.269,.144,.073],
  [.103,.192,.197],[.549,.419,.233],[.248,.127,.097]]
const indices=[
  ['S – Z','L – R','E – K','A – D'],
  ['1994','1993','1992','1991'],
  ['Closed','Pending','Returned','Unfiled'],
  ['Contracts','Permits','Accounts','Personnel'],
  ['Keys','Visitors','Deliveries','Night book'],
  ['Forms','Time cards','Orders','Overtime']
]
const stamps=['IN 48','IN 52','OUT 3','OUT 8','REF 8','REF 9','REF 12','MAY','JUN','JUL']

function draw(seed,i){
  let x=seed^Math.imul(i+1,0x45d9f3b)
  x=Math.imul(x^x>>>16,0x7feb352d)
  x=Math.imul(x^x>>>15,0x846ca68b)
  return ((x^x>>>16)>>>0)/4294967296
}

export function casePlan(p,opts={}){
  const v=p.variant||{},style=opts.style??v.style??.17
  const seed=v.seed||0,roll=i=>draw(seed,i)
  const fill=opts.fill??v.fullness??.43
  const disorder=opts.disorder??.48,files=p.type==='files'
  const family=style<.262?'tanker':style<.439?'steel':style<.618?'walnut':
    style<.793?'green':style<.917?'oak':'cherry'
  const metal=family==='tanker'||family==='steel',queen=family==='cherry'
  const mixed=family==='green'||family==='walnut'
  const painted=metal||mixed
  const steelColors=[[.186,.226,.199],[.284,.324,.286],grey,cream,[.314,.323,.334],[.091,.118,.123]]
  const paint=steelColors[Math.min(5,Math.floor(style*13.5))]
  const body=metal?paint:queen?cherry:family==='green'?green:family==='walnut'?rubber:oak
  const slab=metal?(family==='tanker'?grey:cream):family==='green'||queen?cherry:family==='walnut'?walnut:oak
  const finish=painted?522:520
  const handle=family==='tanker'?'bow':family==='steel'?'slot':
    family==='walnut'?'bar':family==='green'?'knob':queen?'drop':'bail'
  const top=files?0:.742
  const d={family,files,fill,disorder,roll,body,slab,finish,handle,metal,queen,mixed,
    top,tray:null,chests:[],twin:false}
  if(files){
    const count=Math.max(p.upside?3:2,2+Math.min(2,Math.floor(fill*2.35+roll(81)*.65)))
    d.top=.128+.315*count
    const base=queen?.182:metal?.074:.091
    d.chests.push({x:0,y:.049,width:.478,depth:.601,base,rim:d.top-.021,
      weights:Array(count).fill(1)})
  }else if(!queen){
    d.twin=family==='tanker'&&style<.168
    const base=family==='tanker'?.142:family==='steel'?.071:.041
    const weights=family==='green'?[4,4,1.3]:
      family==='walnut'||family==='steel'?[4.4,2.4,1.61]:[2.15,2.15,2.16,.486]
    d.chests.push({x:-.389,y:.012,width:.351,depth:.561,base,rim:.689,weights})
    if(d.twin)d.chests.push({x:.389,y:.012,width:.351,depth:.561,base,rim:.689,weights:[3,2,.48]})
  }
  for(const chest of d.chests){
    const {x,y,width,depth,base,rim,weights}=chest
    const opening=y-.5*depth
    const edge=metal?.011:.019
    const sum=weights.reduce((a,b)=>a+b,0)
    const pitch=(rim-base-2*edge)/sum
    let h=base+edge
    chest.drawers=weights.map((weight,i)=>{
      const height=pitch*weight
      const drawer={x,y:opening-.025,z:h+.0029,w:width-2*edge-.005,h:height-.0058,
        gap:0,i,slip:height<.057}
      h+=height
      return drawer
    })
  }
  const available=d.chests.flatMap(q=>q.drawers).filter(q=>!q.slip)
  if(available.length&&roll(4)<(files?.929:.65)*disorder){
    const which=available[Math.floor(roll(2)*available.length)]
    which.gap=files?.116+.117*roll(9):.063+.068*roll(9)
    which.y-=which.gap
    d.tray=which
  }
  return d
}

// These silhouettes only shadow other objects and the floor. Leave the
// kneehole and space below a cabinet open to grazing light.
export function officeHulls(p,disorder){
  const d=casePlan(p,{disorder}),v=p.variant||{}
  const roll=x=>(Math.imul(1664525,x)+1013904223)>>>0
  const s=roll(v.seed),width=v.width??1,depth=.9+.1*s/4294967296
  const height=.925+.075*roll(s)/4294967296
  const rows=[]
  function solid(x,y,w,b,z,t){
    rows.push([x*width,y*depth,w*width,b*depth,z*height,t*height])
  }
  if(!d.files){
    solid(0,0,1.207,.647,.684,d.top)
    const w=d.queen?1.001:d.twin?.434:.697,x=d.twin||d.queen?0:.129
    solid(x,-.018,w,.519,d.queen?.579:.604,.677)
    if(!d.queen)solid(.012,.261,1.021,.031,.286,.63)
  }
  for(const c of d.chests)solid(c.x,c.y,c.width,c.depth,c.base,d.files?d.top:c.rim)
  const t=d.tray
  if(t)solid(t.x,t.y+t.gap*.5,t.w,t.gap,t.z,t.z+t.h)
  return rows
}

function caseTools(api){
  const {at,tint,dir,foot,letter}=api
  function paint(p,n,m,c,gain=1){
    const l=tint(c,p[2],n,m,p)
    for(let i=0;i<3;i++)l[i]*=gain
    return l
  }
  const o=furnishingTools({...api,paint},at)
  // Run the veneer lengthwise and cut the shortest dimension last.
  // The eased lip has its own normals on either side of the bend.
  function board(x,y,z,w,d,h,m,c,bevel=.0022,radius=.0048,k=1,code=0){
    let u=X,v=Z,n=front,width=w,depth=h,t=d
    if(h<=w&&h<=d){
      v=Y;n=Z;depth=d;t=h
    }else if(w<d){
      u=Z;v=Y;n=[-1,0,0];width=h;depth=d;t=w
    }
    const p=add([x,y,z+.5*h],mul(n,-t*.5))
    const b=Math.min(bevel,.31*t,.18*width,.18*depth)
    const r=Math.min(radius,.398*width,.398*depth)
    o.panel(p,u,v,n,[
      [0,width-b,depth-b,r*.826,-1.571,.713],
      [b,width,depth,r,-.184,.846],
      [t-b,width,depth,r,.174,.913],
      [t,width-b,depth-b,r*.826,1.571,1]
    ],m,c,k,true,code)
  }
  // Slim stock for runners, return flanges and the edges of labels.
  function strip(x,y,z,w,d,h,m,c,omit=0){
    const q=[x,y,z+h*.5]
    const axis=[[w,0,0],[0,d,0],[0,0,h]]
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
      if(omit&(1<<(2*i+j)))continue
      const sign=j?1:-1
      const p=add(q,mul(axis[i],sign*.5))
      const n=[0,0,0];n[i]=sign
      o.plate(p,axis[(i+1)%3],axis[(i+2)%3],m,c,n,(i===2&&!j)?.47:.86)
    }
  }
  function text(value,x,y,z,h,w,color=ink){
    letter?.(value,at([x,y,z]),dir(front),h,color,w,{font:'regular',up:dir(Z),tracking:.046})
  }
  return {...o,board,strip,text,foot}
}

// Nickel lock barrel and the much smaller slotted fasteners have
// separate recesses. All metal-to-wood junctions carry a short shadow.
function lock(o,x,y,z,small=false,metal=nickel,reverse=false){
  const r=small?.0038:.0114
  if(!small)o.turned([x,y+.001,z],front,[[0,r*1.14,-.24,.57],
    [.004,r*1.06,.124,.884],[.005,r,.814,.962]],525,metal,10)
  const offset=(small?.00043:.00434)*(reverse?1:-1)
  o.plate([x,y+offset,z],[2*r,0,0],[0,0,2*r],526,metal,reverse?Y:front,.86,small?1:0)
}

function faceShadow(o,x,y,z,w,h,pad=.014,a=.49){
  o.shadow([x,y-.00038,z],[w,0,0],[0,0,h],pad,a)
}

function label(o,d,x,y,z,value){
  const gilt=!d.metal&&d.family!=='walnut'
  const c=gilt?brass:nickel
  faceShadow(o,x,y,z,.114,.046,.008,.291)
  o.board(x,y-.002,z-.024,.111,.005,.048,525,c,.001,.002)
  o.plate([x,y-.0049,z],[.1,0,0],[0,0,.0374],527,paper,front,.96)
  for(const s of [-1,1]){
    o.strip(x+.051*s,y-.0055,z-.021,.004,.004,.042,525,c,8)
    o.strip(x,y-.0057,z-.0015+.0197*s,.101,.004,.003,525,c,11)
  }
  if(value)o.text(value,x,y-.00579,z,.012,.089)
}


// A pinned, loose bail hangs below the two screw heads. The stamped
// escutcheon has a raised central field and a scalloped folded border.
function escutcheon(o,x,y,z,w,ornate){
  const n=ornate?20:12
  for(let j=0;j<3;j++){
    const scale=[1,.94,.658][j]
    let first
    for(let i=0;i<n;i++){
      const a=i*2*PI/n
      const u=cos(a),v=sin(a)
      const wave=ornate&&j<2?.884+.094*cos(8*a)+.069*cos(4*a):1
      const p=[x+w*scale*wave*u*.529,y-.0013-.00144*j,z+.024*scale*wave*v]
      const normal=unit([u*(2-j)*.314,-1,v*(2-j)*.77])
      const id=o.put(p,normal,525,brass,u*.49+.5,v*.49+.5,.624+j*.164)
      if(!i)first=id
    }
    if(j)o.ring(first,n)
    if(j===2)o.close(first,n)
  }
}
function handle(o,d,x,y,z,wide=false,small=false){
  const kind=small?'knob':d.handle
  const w=(d.files?.116:.095)*(wide?1.26:1)
  const k=d.detail?8:6
  if(kind==='knob'){
    faceShadow(o,x,y,z-.005,.024,.021,.014,.491)
    const metal=d.metal?nickel:brass
    const radius=small?.011:.014
    o.turned([x,y+.0008,z],front,[[0,radius*.91,-.251,.713],
      [.004,radius*.89,.54,.829],[.006,radius*.546,.47,.671],
      [.013,radius*.53,-.147,.841],[.017,radius,-.11,.93],
      [.024,radius,.678,1],[.027,radius*.689,1.42,.952]],525,metal,k+2)
    return
  }
  faceShadow(o,x,y,z-.011,w+.021,.027,.014,.418)
  if(kind==='slot'){
    // Extruded finger channel. The top strip returns over a black pocket.
    o.board(x,y-.0015,z-.025,w+.054,.005,.051,523,rubber,.002,.006)
    o.board(x,y-.005,z+.002,w+.04,.016,.018,525,nickel,.003,.003)
    o.plate([x,y-.00433,z-.009],[w+.03,0,0],[0,0,.027],523,black,front,.71)
    o.plate([x,y-.01353,z+.005],[w+.036,0,0],[0,0,.004],525,steel,front,.813)
    if(d.detail)for(const s of [-1,1])lock(o,x+s*(w*.5+.011),y-.0133,z+.012,true)
    return
  }
  if(kind==='drop'||kind==='bail'){
    escutcheon(o,x,y,z,w,kind==='drop')
    const s=w*.376
    for(const dir of [-1,1]){
      const a=x+s*dir
      o.turned([a,y-.002,z],front,[[0,.0078,-.4,.719],[.007,.008,.14,.916],
        [.012,.006,1.48,.93]],525,brass,k)
      lock(o,a,y-.01424,z,true,brass)
    }
    const p=(u,v,h)=>[x+u*s,y-v,z-h]
    o.pipe([p(-1,.011,0),p(-1,.014,.01),p(-.89,.018,.02),p(-.674,.021,.027),
      p(0,.022,.03),p(.674,.021,.027),p(.89,.018,.02),p(1,.014,.01),
      p(1,.011,0)],.00377,525,brass,k,Y)
    return
  }
  if(kind==='bar'){
    for(const s of [-1,1]){
      o.board(x+.451*w*s,y-.013,z-.008,.014,.029,.016,525,steel)
      lock(o,x+.451*w*s,y-.028,z,true)
    }
    o.board(x,y-.0268,z-.0064,w,.0136,.0128,525,nickel,.002,.004)
    o.plate([x,y-.03382,z],[w-.011,0,0],[0,0,.0043],523,rubber,front,.81)
    return
  }
  // Bright pressed bow with wide flattened ends. Most of the chrome
  // is seen in reflection from above when the operator looks down.
  const path=[]
  for(let i=0;i<=8;i++){
    const t=i*PI/8
    path.push([x-.495*w*cos(t),y+.001-.031*sin(t),z-.009*sin(t)])
  }
  o.pipe(path,.0068,525,nickel,k,Z)
  for(const s of [-1,1]){
    o.board(x+.488*w*s,y-.001,z-.011,.021,.005,.022,525,nickel,.0017,.004)
    if(d.detail)lock(o,x+.488*w*s,y-.004,z+.005,true)
  }
}

function mould(o,d,x,y,z,w,h,coat,material){
  const body=d.family==='walnut'?walnut:coat
  if(h>.11&&(d.queen||d.family==='oak')){
    o.board(x,y+.014,z,w,.028,h,material,mul(body,.697),.003,.006)
    o.panel([x,y+.001,z+h*.5],X,Z,front,[
      [0,w-.017,h-.017,.003,-.132,.69],
      [.003,w-.022,h-.022,.003,.871,.944],
      [.004,w-.031,h-.031,.004,1.557,1]
    ],520,body,1,true,1)
  }else o.board(x,y+.013,z,w,.026,h,material,body,d.metal?.0034:.0024,d.metal?.006:.003)
}

// The two telescoping rails run past the case front under the weight
// of the drawer. The rear of the open tray stays inside the carcass.
function tray(o,d,t){
  const {x,y,z,h,w,gap}=t
  const half=w*.5-.017
  const centre=y+.027+(gap+.028)*.5
  const depth=gap+.028
  const side=Math.min(h*.71,.191)
  const color=d.metal||d.family==='walnut'?mul(d.body,.704):maple
  const mat=d.metal||d.family==='walnut'?522:520
  o.strip(x,centre,z+.014,half*2,depth,.016,523,rubber)
  for(const s of [-1,1]){
    const a=x+half*s
    o.strip(a,centre,z+.019,.012,depth,side,mat,color)
    o.strip(a+s*.0076,centre,z+.035,.005,depth,.028,525,steel)
    o.strip(a+s*.011,centre+.009,z+.046,.003,depth-.018,.015,525,nickel)
    o.plate([a+s*.0128,centre+.01,z+.049],[0,depth-.024,0],[0,0,.002],523,
      rubber,[s,0,0],.67)
    if(d.files)o.pipe([[a,y+.018,z+side+.018],[a,centre+.5*depth,z+side+.018]],
      .0031,525,steel,6,X)
  }
  if(!d.fill)return
  if(!d.files){
    // A carbon-pad corner and envelopes behind the pull plate.
    const bottom=z+.031,rise=bottom+.026*d.fill
    const width=Math.min(.226,w-.075)
    o.strip(x-.006,centre,bottom,width,depth-.019,rise-bottom,143,paper)
    o.plate([x-.006,centre,rise+.0005],[width,0,0],[0,depth-.019,0],142,paper,Z,.72)
    return
  }
  const span=gap-.021,count=Math.floor(d.fill*span/.021)
  const pitch=span/Math.max(1,count),thick=pitch*.572
  const tilt=.022*(d.roll(75)-.5)*d.disorder
  const face=unit([0,-1,tilt/.183])
  for(let i=0;i<count;i++){
    const v=y+.039+pitch*(i+.381)
    const h0=z+.039,h1=z+Math.min(h-.057,.213+d.roll(71+i)*.021)
    const color=folders[Math.floor(d.roll(371+i)*folders.length)]
    const W=w-.064,w2=W-.017
    const u=x+((i%3)-1)*W*.298
    const leaf=[0,tilt,h1-h0]
    for(const step of [0,thick]){
      o.plate([x,v+step-tilt*.5,(h0+h1)*.5],[W,0,0],leaf,144,color,face,.772)
    }
    o.plate([x,v+thick*.5,h1-.0017],[w2,0,0],[0,thick,0],143,paper,Z,.671)
    o.plate([x,v+.001,h1-.009],[W-.003,0,0],[0,0,.018],527,color,front,.842)
    for(const s of [-1,1]){
      const a=x+W*.5*s
      o.plate([a,v+.5*(thick-tilt),(h0+h1)*.5],[0,thick,0],leaf,144,color,[s,0,0],.54)
      o.plate([a+s*.009,v+.002,z+side+.023],[.021*s,0,0],[0,.004,0],525,steel,Z,.76)
    }
    const tabHeight=.019+.007*d.roll(i+93)
    const tabZ=h1+tabHeight*.5-.003
    o.board(u,v,tabZ-tabHeight*.5,.087,.004,tabHeight,527,paper,.0008,.002)
    if(d.detail&&i<6)o.text(stamps[(i+t.i)%stamps.length],u,v-.00248,tabZ,.007,.073)
  }
}

function drawer(o,d,t,list){
  const {x,y,z,h,w,slip,i}=t
  if(t.gap>0)tray(o,d,t)
  const material=d.family==='walnut'?520:d.finish
  mould(o,d,x,y,z,w,h,d.body,material)
  const face=y-((d.queen||d.family==='oak')&&h>.11?.003:0)
  if(slip){
    o.plate([x,face-.00045,z+h*.5],[w-.009,0,0],[0,0,h*.38],
      523,black,front,.71)
    o.plate([x,face-.0007,z+h*.66],[w-.014,0,0],[0,0,.0048],
      525,d.metal?nickel:brass,front,.837)
    return
  }
  if(d.files){
    if(d.metal||d.mixed){
      label(o,d,x,face,z+h*.746,d.roll(610+i)>.094?list[i]:'')
      if(d.family==='tanker'){
        o.board(x-.087,face-.0026,z+h*.288-.009,.016,.007,.018,525,steel)
        o.plate([x-.087,face-.0065,z+h*.288],[.012,0,0],[0,0,.005],525,nickel,front,.921)
        o.plate([x,face-.00046,z+.024],[.0064,0,0],[0,0,.0064],526,black,front,.47,1)
      }
    }
    const zh=d.metal||d.mixed?.304:.625
    handle(o,d,x,face,z+h*zh)
  }else{
    handle(o,d,x,face,z+h*.544,false,h<.102)
    if(i===2&&h>.119)lock(o,x+w*.346,face,z+h*.717)
  }
}


// The feet of the cherry case have an S profile. A short version
// carries a file cabinet and a longer version supports the writing desk.
function cabriole(o,x,y,s,t,h){
  const k=h>.27?1:.64
  const rows=[[.001,.029,.017],[.009,.033,.019],[.016,.031,.019],
    [.118*h,.024,.011],[.237*h,.017,-.006],[.47*h,.018,-.015],
    [.714*h,.023,-.01],[.846*h,.034,.002],[.941*h,.042,.006],[h,.036,0]]
  const n=8
  for(let i=0;i<rows.length;i++){
    const [z,r,shift]=rows[i],u=shift*k
    const a=rows[Math.max(i-1,0)],b=rows[Math.min(i+1,rows.length-1)]
    const slope=(a[1]-b[1])*k/(b[0]-a[0])
    let first
    for(let j=0;j<n;j++){
      const angle=2*PI*j/n,dx=cos(angle),dy=sin(angle)
      const normal=unit([dx,dy,slope])
      const p=[x+s*u*.72+dx*r*k,y+t*u+dy*r*k,z]
      const id=o.put(p,normal,520,cherry,4+t*z*.75+.5,j/n,.613+.359*z/h)
      if(!j)first=id
    }
    if(i)o.ring(first,n)
    if(i===rows.length-1)o.close(first,n)
  }
  o.foot(x+s*.014*k,y+t*.019*k,.038,.045,.045)
}

function toe(o,d,q){
  const {x,y,width:w,depth:b,base}=q
  if(d.queen){
    for(const s of [-1,1])for(const t of [-1,1])
      cabriole(o,x+s*(w*.5-.034),y+t*(b*.5-.043),s,t,base+.009)
    o.board(x,y,base-.024,w+.004,b+.015,.035,520,d.body)
    return
  }
  if(!d.files&&d.family==='tanker'){
    for(const s of [-1,1])for(const t of [-1,1]){
      const a=x+s*(w*.5-.048),v=y+t*(b*.5-.048)
      o.foot(a,v,.041,.046,.048)
      o.board(a,v,.013,.043,.039,base-.008,522,d.body,.003,.008)
      o.turned([a,v,.001],Z,[[0,.019,-.132,.641],[.007,.019,.272,.814],
        [.012,.017,.24,.867],[.017,.015,.718,.879]],525,nickel,8)
    }
    return
  }
  const tone=d.metal?mul(d.body,.677):d.family==='oak'?mul(oak,.563):rubber
  const depth=b-.045
  o.foot(x,y,w-.041,depth)
  o.board(x,y,.002,w-.037,depth,base+.007,d.finish,tone,.002,.005)
  if(d.detail||d.files){
    o.strip(x,y-depth*.5-.0011,.005,w-.046,.002,.008,523,rubber,11)
    o.strip(x,y-depth*.5-.0013,base-.019,w-.044,.002,.003,523,rubber,11)
    if(!d.metal)o.board(x,y,base-.011,w+.006,b+.004,.014,520,d.body)
  }
}

function chest(o,d,q){
  const {x,y,width:w,depth:b,base,rim,drawers}=q
  toe(o,d,q)
  const lip=d.metal?.011:.019
  const z=rim-base,opening=y-b*.5
  const coat=d.body,m=d.finish
  o.board(x,y+b*.5-.009,base,w-.004,.018,z,m,mul(coat,.818))
  for(const s of [-1,1]){
    const a=x+s*(w*.5-lip*.5)
    o.board(a,y-.008,base,lip,b-.016,z,m,coat,.0024,.005)
    // The thin return on a folded case is visible even from the side.
    o.strip(a,opening-.004,base+.003,lip*.917,.009,z-.006,m,mul(coat,.825),8)
    if(d.detail){
      const U=[0,b-.053,0],V=[0,0,z-.071]
      const outside=x+w*.5*s
      o.plate([outside+.00043*s,y,base+z*.5],U,V,d.metal?522:520,
        mul(coat,.948),[s,0,0],.981,1)
      if(d.metal){
        o.plate([outside+.00083*s,y+b*.5-.034,base+z*.5],[0,.0017,0],
          [0,0,z-.048],523,rubber,[s,0,0],.843)
      }else if(d.family!=='walnut'){
        for(const t of [-1,1]){
          o.strip(outside+s*.002,y+(b*.5-.034)*t,base+.037,.004,.018,z-.074,
            m,mul(coat,1.076),16)
          o.strip(outside+s*.002,y,base+z*.5+(z*.5-.045)*t-.009,.004,b-.083,.018,
            m,mul(coat,1.076),16)
        }
      }
      if(d.files)for(const h of [.043,z-.053]){
        lock(o,a,y+b*.5+.00031,base+h,true,nickel,true)
      }
    }
  }
  // The cavity behind each tray stays dark. Its floor has a visible
  // edge where a tray was pulled out past the front of the cabinet.
  const interior=d.metal?mul(coat,.29):mul(maple,.164)
  o.plate([x,opening+.037,base+.5*z],[w-.006,0,0],[0,0,z-.006],523,interior,front,.653)
  for(const h of [base,rim-lip]){
    o.strip(x,y,h,w-lip*1.94,b,lip,m,coat)
  }
  const list=indices[Math.floor(d.roll(27)*indices.length)]
  for(const drawerPlan of drawers)drawer(o,d,drawerPlan,list)
  if(d.files){
    if(d.metal){
      o.board(x,opening-.007,rim-.005,.109,.007,.023,525,nickel,.0017,.003)
      o.plate([x,opening-.01086,rim+.0065],[.099,0,0],[0,0,.0165],523,black,front,1)
      o.text('HALL   15',x,opening-.01151,rim+.0065,.0086,.083,paper)
    }
    lock(o,x+w*.414,opening-.00491,rim-.003,false,d.metal?nickel:brass)
  }
}

function endSupport(o,d){
  if(d.twin||d.queen)return
  if(d.family==='oak'||d.family==='walnut'){
    o.foot(.531,.012,.046,.527)
    o.board(.531,.012,.011,.036,.561,.683,d.finish,d.body,.004,.008)
    o.board(.531,.012,.002,.047,.542,.031,d.finish,mul(d.body,.72))
    o.plate([.5496,.011,.347],[0,.509,0],[0,0,.591],d.finish,
      mul(d.body,.932),X,.913,1)
    if(d.detail)for(const t of [-1,1]){
      o.strip(.551,.014+.24*t,.065,.005,.017,.573,d.finish,d.body,1)
    }
    return
  }
  for(const t of [-1,1]){
    const y=.229*t+.007
    o.foot(.513,y,.048,.045)
    o.board(.513,y,.013,.052,.049,.677,d.finish,d.body,.003,.008)
    o.board(.513,y,.001,.0528,.0498,.024,523,rubber,.002,.004)
    o.board(.513,y,.024,.053,.05,.011,525,d.metal?nickel:darkBrass)
    if(d.detail&&t<0)lock(o,.513,y-.0249,.631,true)
  }
  o.board(.513,.007,.585,.04,.434,.099,d.finish,d.body)
}

function writingDesk(o,d){
  if(d.queen){
    for(const s of [-1,1])for(const t of [-1,1]){
      cabriole(o,.514*s,.228*t,s,t,.609)
      o.board(.514*s,.228*t,.578,.073,.081,.114,520,cherry,.004,.008)
    }
    o.board(0,.229,.59,1.012,.052,.106,520,cherry)
    for(const s of [-1,1])o.board(.519*s,0,.596,.048,.439,.104,520,cherry)
  }else{
    endSupport(o,d)
    // Leave room under the modesty panel for the legs and the cable.
    const x=d.twin?0:.146,width=d.twin?.467:.754
    o.board(x,.256,.269,width,.028,.423,d.finish,mul(d.body,.813),.003,.009)
    o.strip(x,.2715,.274,width-.016,.005,.009,d.finish,d.body,8)
    if(d.detail){
      for(const s of [-1,1]){
        const a=x+s*(width*.5-.023)
        o.strip(a,.271,.283,.025,.004,.392,d.finish,mul(d.body,.653),4)
        for(const z of [.32,.609])lock(o,a,.273,z,true,d.metal?nickel:darkBrass,true)
      }
    }
  }
  const centre=d.queen||d.twin?0:.129,w=d.queen?1.001:d.twin?.434:.697
  const base=d.queen?.579:.604
  o.board(centre,-.018,base,w,.513,.69-base,d.finish,d.body,.002,.004)
  const portions=d.queen?[.229,.516,.229]:[w-.008]
  let a=centre-w*.5+.004
  for(const [i,width] of portions.entries()){
    const x=a+width*.5
    o.board(x,-.282,base+.004,width,.023,.682-base,d.finish,
      d.family==='walnut'?walnut:d.body)
    handle(o,d,x,-.2936,base+(.682-base)*.5,width>.46,d.queen&&i!==1)
    a+=width+.009
  }
  if(w>.51)lock(o,centre+w*.373,-.2939,.65,false,d.metal?nickel:brass)
}

function cap(o,d){
  if(d.files){
    const c=d.queen||d.family==='oak'?d.slab:d.body
    o.board(0,.05,d.top-.022,.491,.617,.022,d.finish,c,.0026,.006,2)
    if(d.queen||d.family==='oak')
      o.board(0,.05,d.top-.035,.484,.608,.013,520,mul(c,.68))
    return
  }
  const slab=d.slab
  const band=d.family==='tanker'?rubber:d.family==='steel'?grey:mul(slab,.711)
  const radius=d.metal?.021:.008
  // Moulded edge, thin substrate and an inset writing surface. The two
  // paths meet at the outside shoulder of the top laminate.
  o.panel([0,0,.684],X,Y,Z,[
    [0,1.197,.636,radius*.79,-1.571,.713],
    [.006,1.211,.649,radius*.92,-.418,.797],
    [.017,1.217,.656,radius,-.072,.831],
    [.047,1.217,.656,radius,.287,.937],
    [.054,1.214,.653,.015,.915,.976],
    [.058,1.21,.65,.014,1.571,.947]
  ],d.metal?523:520,band,3,'bottom',3,true)
  for(const s of [-1,1]){
    const c=d.metal?nickel:mul(slab,.392)
    o.strip(0,s*.32835,.694,1.175,.0014,.0034,d.metal?525:520,c,11)
    o.strip(.6088*s,0,.694,.0014,.613,.0034,d.metal?525:520,c,12)
  }
  const nx=d.detail?20:14,k=d.detail?10:6
  const half=.605,side=.325,r=.014
  const step=r*(1-cos(PI/6)),serial=2*Math.floor(3*d.roll(901))
  const ys=[-side,-side+step,-side+r*.5]
  for(let i=0;i<=k;i++)ys.push((side-r)*(2*i/k-1))
  ys.push(side-r*.5,side-step,side)
  for(let i=0;i<ys.length;i++){
    const y=ys[i]
    const dy=Math.max(0,abs(y)-side+r)
    const span=half-r+Math.sqrt(Math.max(0,r*r-dy*dy))
    for(let j=0;j<=nx;j++){
      const x=span*(j*2/nx-1)
      const id=o.put([x,y,.742],Z,d.metal?524:521,slab,.5+x/(2*half)+serial,.5+y/(2*side))
      if(i&&j)o.quad(id-nx-2,id-nx-1,id-1,id)
    }
  }
}

export function officeCasework(room,p,api){
  const d=casePlan(p,api),o=caseTools(api)
  d.detail=nearbyFurniture(room,p)
  for(const item of d.chests)chest(o,d,item)
  if(!d.files){
    writingDesk(o,d)
    underDesk(o,d,api.powered)
  }
  cap(o,d)
  return d.top
}


export const caseworkShader=`
  }else if(kind>=520&&kind<=524){
    // Grain coordinates travel with the board. Wear extends around the
    // corners of each piece and is strongest where a hand takes the edge.
    float mode=floor(uv.x*.5);
    vec2 p=uv-vec2(2.*mode,0.);
    vec2 border=.5-abs(p-.5);
    bool mouldedEdge=kind==520&&mode>2.5;
    if(mouldedEdge)border=vec2(.119,border.y*.154);
    float d=max(.0,edge(border));
    vec3 surface=tex(patina,plane*vec2(1.46,2.13)+vec2(.047,.637));
    vec3 tooth=tex(carpet,plane*3.47);
    float low=1.-smoothstep(.0,.331,P.z);
    float corner=(1.-smoothstep(.002,.092,max(border.x,border.y)));
    float strip=exp(-92.*d);
    float use=upkeep.z;
    float age=upkeep.y;
    float dust=soil*max(n.z,0.)*(.424+surface.b);
    float handling=strip*(.414+.654*corner);
    float chip=use*smoothstep(.354,.836,surface.r+.323*tooth.g+.352*surface.b+.153*corner);
    chip*=min(1.,.51*low+.926*handling+.417*corner+.153*muck);
    float marks=smoothstep(.43,.742,surface.r+.174*surface.b+.112*tooth.g);
    float sheenPower=smoothstep(.007,.112,L.g);
    float dirt=.167*soil*marks+.174*muck;
    float polish=use*handling*(1.-chip);
    float grain=.92+.124*surface.g+.084*surface.b+.097*(tooth.g-.53);
    vec3 bump=normalize(n+.044*(surface.gbr-vec3(.5,.31,.17))+.023*(tooth.gbr-.48));
    vec3 ray=reflect(-v,bump);
    if(kind==520||kind==521){
      vec2 q=kind==521?p*vec2(1.63,.88):p;
      if(mouldedEdge)q=vec2(plane.x*1.41,.148*p.y+P.z*.65);
      else if(mode>1.5&&kind==520){
        q=vec2(p.x,p.y*.24);
        strip=.0;chip*=.14;
      }
      vec3 warp=tex(patina,q*vec2(.237,1.688)+vec2(.33,.041));
      float flow=q.y+.017*sin(q.x*4.21+q.y*13.7)+.031*warp.g+.009*warp.b;
      float ring=flow*319.+7.46*sin(flow*18.6+q.x*4.51);
      float fade=1.-smoothstep(.87,2.62,fwidth(ring));
      float growth=(sin(ring)+.473*sin(.526*ring))*fade;
      float split=pow(max(0.,cos(ring)),5.)*fade;
      vec3 pore=tex(carpet,vec2(q.x*.072,flow*1.633)+vec2(.27,.076));
      float albedo=.733+.32*warp.g+.296*warp.b+.412*(pore.g-.481);
      albedo+=.092*growth-.129*split+.061*(surface.b-.27);
      c=vec3(albedo*grain*(1.-dirt-.057*strip+.036*dust));
      c*=vec3(1.+.069*age,1.-.061*age,1.-.119*age);
      c+=vec3(.824,1.661,2.381)*chip;
      if(mode>.5&&mode<1.5&&kind==520){
        float band=line(d-.036,.0032)+.63*line(d-.048,.0032);
        c*=1.-.331*band+.141*line(d-.041,.0019);
      }
      float rough=.143+.121*surface.r+.117*dust-.046*polish;
      highlight(ray,rough,(.137+.123*polish)*sheenPower*(1.-.441*chip));
    }else if(kind==522){
      // Softly stippled enamel. Bare metal flashes through the chips
      // along the toe kick and folded return of each drawer.
      float edgeShade=smoothstep(.0,.023,d);
      float bloom=.561*pow(abs(ray.z),5.)+.419*pow(abs(ray.y),12.);
      c=vec3(grain*(.894+.116*edgeShade));
      c*=1.-dirt-.083*low-.044*age+.113*polish;
      c*=1.-.091*marks*use;
      c=mix(c,vec3(.826,.683,.44),chip);
      spec+=vec3(.036,.031,.023)*sheenPower*(bloom+.964*chip);
      highlight(ray,.209+.062*surface.r-.054*polish,(.074+.15*chip+.077*polish)*sheenPower);
    }else if(kind==523){
      vec3 imprint=tex(patina,plane*vec2(3.41,12.7));
      c=vec3(.836+.193*imprint.g+.149*imprint.b);
      c*=1.+.317*polish+.481*dust-.137*low;
      highlight(ray,.284+.051*surface.r,.068*sheenPower);
    }else{
      // Hard speckled laminate over a dark resilient edge.
      float fleck=smoothstep(.314,.531,tooth.b)*smoothstep(.417,.622,surface.g);
      c=vec3(grain*(.958+.118*fleck-.156*chip-.074*strip));
      c*=1.-dirt+.137*dust;
      highlight(ray,.193+.094*surface.r+.114*dust,.121*sheenPower);
    }
    if(kind==521||kind==524){
      // A broken cup ring and hairline cuts stay in place on the
      // writing surface while the reflected lamp follows the lens.
      vec2 ring=p-vec2(.626+.081*mode,.853-.038*mode);
      float radial=length(ring*vec2(1.844,1.));
      float cup=soil*line(radial-.066-.003*(surface.b-.31),.0037);
      cup*=smoothstep(.273,.642,surface.g+.171*surface.b);
      c*=1.-vec3(.28,.413,.567)*cup;
      float scratch=line(ring.y+.626*ring.x-.042-.002*surface.b,.00094);
      scratch*=upkeep.z*(1.-smoothstep(.011,.096,abs(ring.x)));
      c+=vec3(.47,.676,.881)*scratch;
      spec+=vec3(.013,.01,.006)*pow(abs(ray.z),11.)*sheenPower;
    }
  }else if(kind==525){
    vec3 ray=reflect(-v,n);
    float sill=pow(abs(ray.z),9.);
    float edgeLight=exp(-21.*abs(ray.z-.117));
    float high=smoothstep(-.19,.419,ray.z);
    vec3 brush=tex(patina,plane*vec2(.47,12.6));
    float grain=.742+.257*brush.g+.149*brush.b;
    float ox=upkeep.y*.14+.41*soil*finish.r+.419*upkeep.z*brush.r;
    c=vec3(.226+.549*high+.363*sill+.284*edgeLight);
    c*=grain*(1.-.381*ox);
    float light=smoothstep(.012,.193,L.g);
    lobeTint=clamp(sqrt((L+.004)/(max(max(L.r,L.g),L.b)+.004)),.37,1.);
    spec+=lobeTint*.074*light*(edgeLight+.683*sill);
    highlight(ray,.071+.109*ox+.05*brush.r,1.28*light);
  }else if(kind==526){
    float code=floor(uv.x*.5);
    vec2 p=uv-vec2(code*2.,0.)-.5;
    float r=length(p);
    if(r>.5)discard;
    float ridge=line(r-.384,.021)+line(r-.302,.016);
    float slot;
    if(code<.5){
      slot=line(p.x,.048)*step(abs(p.y),.242);
      slot=max(slot,line(length(p-vec2(.043,.112)),.078));
    }else slot=line(dot(p,vec2(.491,.871)),.061)*step(r,.345);
    c=vec3(.733+.54*p.y-.369*ridge+.127*finish.b)*(1.-.943*slot);
    vec3 normal=normalize(n+.254*vec3(p.x,-p.y,p.y));
    highlight(reflect(-v,normal),.097,.697*(1.-slot)*smoothstep(.009,.17,L.r));
  }else if(kind==527){
    float d=edge(.5-box);
    float shade=smoothstep(.0,.104,d);
    c=vec3((.917+.141*finish.b)*(.667+.341*shade));
    c*=1.-vec3(.041,.114,.197)*upkeep.y;
    c*=1.-.127*soil*finish.r-.177*line(uv.y-.112,.011)*step(.071,d);
  ${deskFloorShader}
`
