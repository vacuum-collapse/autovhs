// A television brought in on a low office cabinet. All measurements
// are in metres, local -Y faces the opening and +Z is up.
import {furnishingTools,nearbyFurniture} from './joinery.js'
import {pottedPlant} from './plants.js'

const {PI,sin,cos,min,max,hypot}=Math
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],front=[0,-1,0],tau=2*PI
const black=[.013,.014,.017],rubber=[.031,.034,.038],ash=[.137,.134,.126]
const brown=[.087,.053,.036],nickel=[.629,.608,.554],brass=[.64,.392,.133]
const ink=[.711,.691,.627],wax=[.656,.549,.342],rose=[.469,.086,.049]
const scale=(v,q)=>[v[0]*q,v[1]*q,v[2]*q]
const unit=v=>scale(v,1/hypot(...v))
const oneInch=.0254
const cabinets=[
  // Nominal tube diagonal, width, depth and height, in inches. Dial,
  // electronic key strip and the small office portable respectively.
  {kind:'dial',tube:13,width:16.125,depth:14.625,height:12.625,title:'SABLE'},
  {kind:'push',tube:13,width:14,depth:14.25,height:12.5,title:'FENWAY'},
  {kind:'carry',tube:9,width:10.5,depth:11.75,height:10.25,title:'RIVERTON'}
]
const finishes=[
  {body:[.263,.141,.064],cap:[.279,.133,.049],pull:brass},
  {body:[.196,.079,.034],cap:[.251,.11,.041],pull:brass},
  {body:[.027,.073,.059],cap:[.256,.112,.049],pull:brass},
  {body:[.154,.154,.139],cap:[.383,.231,.109],pull:nickel}
]
const number=(seed,n)=>{
  let x=seed^Math.imul(n+1,0x45d9f3b)
  x=Math.imul(x^x>>>16,0x7feb352d)
  x=Math.imul(x^x>>>15,0x846ca68b)
  return ((x^x>>>16)>>>0)/4294967296
}

export function tableSetPlan(room,prop){
  const v=prop.variant||{},p=room.profile||{}
  const seed=v.seed??p.seed??room.seed,draw=n=>number(seed,n)
  // Reproduce the original height and footprint. Other furnishings,
  // placement clearances, camera targets and stories see the same unit.
  const top=.593+.19*((Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const half=.672*(v.width??1),style=v.style??.4,fill=v.fullness??p.clutter??.5
  const age=v.age??p.age??.4,unrest=p.disorder??.3
  const side=draw(25)<(.17+.444*unrest)*(1-.67*(p.consistency??.5))?-1:1
  const item=.68*draw(4)+.32*(1-age)
  const set=item<.48?0:item<.713?1:2
  const c=cabinets[set],dial=set===0,carry=set===2
  const w=c.width*oneInch,d=c.depth*oneInch,h=c.height*oneInch
  const width=c.tube*.8*oneInch,height=.75*width
  const x=dial?-.04:0,z=h*(dial?.527:carry?.566:.551)
  const edge=d*.5
  const bulge=width*(carry?.063:.068),sag=height*(carry?.041:.044)
  const lens=edge-.006
  const tv={...c,dial,carry,w,d,h,width,height,x,z,lens,bulge,sag,fascia:lens-bulge-sag-.0046,
    centre:[side*(-.217+.039*(draw(1)-.5)),-.021+.021*(draw(2)-.5),top],
    yaw:(.042+.193*unrest)*(draw(3)-.5),
    body:dial?(draw(8)<.4?brown:ash):carry?[.126,.149,.16]:[.084,.089,.092],
    ghost:!dial&&draw(9)<.58*(p.weirdness??.47),
    serial:String(132170+Math.floor(draw(10)*849999))}
  const pot={x:side*(half-.281),y:.018+.045*(draw(16)-.5),
    scale:.485+.084*draw(12)+.081*fill,seed:seed^0x6a8c7257,
    kind:draw(27)<.048+.313*(p.mixedness??.17)?'calathea':'spider',
    stripe:draw(11)<.56?1:0,glaze:draw(15)>.502}
  if(pot.glaze&&draw(28)<.37)pot.color=draw(29)<.51?[.043,.089,.073]:[.039,.052,.149]
  // Even the largest spider plant needs room to turn a runner down
  // beside the deepest rear corner and its projecting aerial socket.
  const extent=.5*w*Math.abs(cos(tv.yaw))+(.5*d+.0135)*Math.abs(sin(tv.yaw))
  pot.scale=min(pot.scale,(side*(pot.x-tv.centre[0])-extent-.019)/.42)
  const finish=min(3,Math.floor(style*4))
  const remote=!dial&&fill>.069+.445*draw(17)
  const cable=!carry||draw(18)>.46
  const handset={x:side*(.279+.131*draw(21)),
    y:min(-.171-.014*draw(22),pot.y-.139*pot.scale-.088),
    angle:(draw(23)-.5)*(.136+.472*unrest)}

  return {top,half,tv,pot,seed,finish,remote,cable,side,handset,draw}
}

function mounted(point,a=0){
  const c=cos(a),s=sin(a)
  return ([x,y,z])=>[point[0]+c*x+s*y,point[1]+c*y-s*x,point[2]+z]
}

// Light reaching the floor sees the height, side and real width of
// each piece. Leaves and the thin cord stay out of these coarse slabs.
export function tableSetHulls(room,prop){
  const {top,half,tv}=tableSetPlan(room,prop)
  const a=prop.a||0
  const [x,y]=mounted([prop.x,prop.y,0],a)(tv.centre)
  return [[prop,0,0,half*2-.026,.526,.035,top],
    [{x,y,a:a+tv.yaw},0,0,tv.w-.019,tv.d-.034,top+.011,top+tv.h-.012]]
}

function workshop(api,at,centre){
  const q=at(centre)
  const light=api.light(q[0],q[1],q[2],Z)
  const o=furnishingTools(api,at,centre,light)
  const origin=at([0,0,0])
  const dir=n=>at(n).map((w,j)=>w-origin[j])
  function label(text,p,h,limit,colour=ink,normal=front,up=Z,font='regular'){
    // Tiny labels share the measured irradiance and circuit coverage
    // of their casting. Pass prelit ink through the painter unchanged.
    api.letter?.(text,at(p),dir(normal),h,o.dye(normal,colour),limit,
      {font,tracking:.044,up:dir(up),emissive:true})
  }
  function face(x,y,z,w,h,m,col,gain=1,code=0){
    o.plate([x,y,z],[w,0,0],[0,0,h],m,col,front,gain,code)
  }
  // Centred boxes for tiny keys, cable mouldings and feet.
  function block(x,y,z,w,d,h,m,col,gain=1){
    const l=[w,0,0],b=[0,d,0],t=[0,0,h]
    for(const s of [-1,1]){
      o.plate([x+s*w*.5,y,z],b,t,m,col,[s,0,0],gain*.91)
      o.plate([x,y+s*d*.5,z],l,t,m,col,[0,s,0],gain)
      o.plate([x,y,z+s*h*.5],l,b,m,col,[0,0,s],gain*(s>0?1:.64))
    }
  }
  // The key mouldings sit in slots. Their underside is never seen.
  function key(x,y,z,w,h,colour,horizontal=false){
    const U=X,V=horizontal?Y:Z,N=horizontal?Z:front
    for(const rim of [0,1]){
      const z0=rim?.0028:0,gain=rim?1.069:.582
      for(const [u,v] of [[1,1],[-1,1],[-1,-1],[1,-1]]){
        const p=[x,y,z].map((q,i)=>q+u*(w*.5-.00052*rim)*U[i]+v*(h*.5-.00052*rim)*V[i]+z0*N[i])
        const n=unit(N.map((q,i)=>q+(u*U[i]+v*V[i])*(rim?.231:1.817)))
        const id=o.put(p,n,749,colour,u*.5+.5,v*.5+.5,gain)
        if(rim&&u>0&&v<0){
          o.ring(id-3,4)
          o.quad(id-3,id-2,id,id-1)
        }
      }
    }
  }
  return {...o,at,label,face,block,key}
}

// The cherry carcass carries two little brass bails. A continuous
// carved pull belongs to the single, wider oak utility drawer.
function drawer(o,plan,close,x,z,width,height,wood){
  const q=plan.finish,dark=q===1,painted=q===2
  const y=-.2643
  const rows=[
    [0,width-.006,height-.009,.003,-1.34,.66],
    [.006,width,height,.004,0,.91],[.018,width,height,.004,0],
    [.022,width-.006,height-.006,.003,1.53]
  ]
  if(!painted)rows.push([.022,width-.028,height-.028,.003,1.52],
    [.0194,width-.033,height-.033,.003,-.612,.642],
    [.022,width-.041,height-.041,.004,1.48])
  o.panel([x,y,z],X,Z,front,rows,painted?522:520,wood)
  if(painted){
    o.turned([x,-.284,z],front,[[0,.013],[.007,.009,.31],
      [.015,.01,-.14],[.019,.017,.26,.97],[.027,.016,.73],[.031,.011,1.26]],
      520,[.361,.193,.071],close?10:6)
  }else if(dark){
    o.face(x,-.28656,z+.003,.084,.018,525,brass,.66)
    if(close)for(const s of [-1,1]){
      o.plate([x+s*.032,-.28712,z+.003],[.009,0,0],[0,0,.009],526,brass,front)
    }
    o.pipe([[x-.028,-.286,z+.001],[x-.03,-.302,z],
      [x-.024,-.305,z-.008],[x-.011,-.305,z-.014],
      [x+.011,-.305,z-.014],[x+.024,-.305,z-.008],
      [x+.03,-.302,z],[x+.028,-.286,z+.001]],.00265,525,brass,close?6:4,X)
  }else{
    o.panel([x,-.285,z],X,Z,front,[
      [0,.082,.021,.005,-1.42,.51],[.011,.092,.012,.005,0],
      [.018,.111,.023,.009,-.61,1.14],[.025,.103,.02,.008,.957],
      [.029,.087,.014,.006,1.42]],520,wood,close?2:1)
  }
  if(close)o.shadow([x,-.28674,z-.008],[painted?.018:dark?.081:.097,0,0],
    [0,0,painted?.019:.021],.011,painted?-.43:.513)
}

function credenza(o,plan,close){
  const {top,half:W,finish:q}=plan,{body,cap,pull}=finishes[q]
  const flat=q>=2,m=flat?522:520,b=plan.top-.043
  o.shadow([0,0,.0024],[2*W-.108,0,0],[0,.459,0],.091,.733)
  o.shadow([0,0,.0027],[2*W-.08,0,0],[0,.483,0],.153,.302)
  o.panel([0,0,0],X,Y,Z,[
    [0,2*W-.102,.45,.008,-1.53,.39],[.006,2*W-.086,.461,.006,0,.72],
    [.075,2*W-.086,.461,.006,0],[.091,2*W-.112,.458,.003,1.52,.47]
  ],523,flat?rubber:scale(body,.49))
  const H=b-.089,service=q===3?0:min(.126,.221*H)
  o.panel([0,.263,.089+H*.5],X,Z,front,[
    [0,2*W-.012,H-.012,.004,-1.54,.82],[.003,2*W,H,.004,0,.98],
    [.52,2*W,H,.003,0],[.527,2*W-.008,H-.008,.005,1.53,.55]
  ],m,body)
  // Composite top with an inset glue line and a rolled leading edge.
  const A=2*W+.026
  o.panel([0,0,b],X,Y,Z,[
    [0,A-.021,.558,.003,-1.49,.62],[.005,A-.007,.572,.003,-.27,.87],
    [.014,A-.007,.572,.003,0,.79],[.016,A-.008,.571,.003,0,.371],
    [.019,A,.576,.004,-.33,1.21],[.034,A,.576,.003,0],
    [.041,A-.005,.571,.003,.84,1.16],[.043,A-.014,.562,.003,1.54]
  ],521,cap,1)
  if(service>0){
    const count=q===0?1:2,span=2*W/count
    for(let i=0;i<count;i++){
      const x=-W+span*(i+.5)
      drawer(o,plan,close,x,b-.005-service*.5,span-.016,service-.01,body)
    }
  }
  for(const s of [-1,1]){
    const h=H-.02-service,x=s*W*.5,z=.099+h*.5,w=W-.016
    const frontY=-.2643
    const mould=flat?
      [[0,w-.005,h-.005,.003,-.81,.61],[.004,w,h,.003,-.47],
        [.018,w,h,.003,0],[.022,w-.006,h-.006,.003,1.44]]:
      [[0,w-.006,h-.006,.004,-.87,.71],[.006,w,h,.004,0],[.019,w,h,.003,0],
        [.023,w-.009,h-.009,.003,1.41,1.09],[.023,w-.059,h-.059,.003,1.57],
        [.02,w-.062,h-.062,.003,.51,.51],[.022,w-.067,h-.067,.003,1.17],
        [.017,w-.079,h-.079,.004,-.58,.79]]
    o.panel([x,frontY,z],X,Z,front,mould,m,body,1,false)
    const inset=flat?.0219:.01713
    if(flat)o.face(x,frontY-inset,z,w-.005,h-.005,m,body,1.04)
    else{
      // The centre board is vertical-grain veneer, slip-matched on
      // the adjacent door. The light edge follows the rail's return.
      const tone=.971+.064*plan.draw(81+s)
      const boardColor=scale(body,tone)
      o.plate([x,frontY-inset,z],[0,0,(h-.077)*s],[w-.077,0,0],m,
        boardColor,front,1.051,q)
    }
    // Cabinet knob and escutcheon or bent steel arch.
    const u=s*.057,v=b-service-.119
    if(q===3){
      // A folded steel front, lock and a shallow bank of pressed vents.
      for(let j=0;j<4;j++){
        const level=.161+.019*j
        o.face(x,-.28694,level,.219,.006,749,rubber,.81)
        o.face(x,-.28745,level+.003,.227,.0036,522,body,1.292)
      }
      if(close&&s>0){
        o.turned([.036,-.284,v-.105],front,[[0,.012],[.006,.012,.24],
          [.009,.009,1.39]],525,nickel,10)
        o.plate([.036,-.29351,v-.105],[.016,0,0],[0,0,.016],526,nickel,front)
        o.face(W-.124,-.28674,b-.062,.148,.029,527,wax)
        o.label('PROPERTY    '+plan.tv.serial,[W-.124,-.28726,b-.062],.008,.124,black)
      }
      o.pipe([[u,-.28,v-.047],[u,-.31,v-.047],[u,-.314,v-.042],
        [u,-.314,v+.042],[u,-.31,v+.047],[u,-.28,v+.047]],.0048,525,pull,close?8:4,X)
    }else{
      const k=q===2?.016:.0155
      o.turned([u,-.279,v],front,[[0,k*.77],[.006,k,.133,.74],
        [.009,k,.73,1.1],[.01,k*.41,.6,.51],[.022,k*.39,-.44],
        [.028,k,-.16,1.31],[.034,k*.96,.58],[.038,k*.72,1.34]],q===2?520:525,q===2?[.423,.254,.081]:pull,close?12:6)
      if(close)o.shadow([u,frontY-inset-.00076,v-.005],[.021,0,0],[0,0,.023],.012,-.503)
    }
    const edge=s*(W-.009)
    if(close)for(const dz of [-1,1]){
      const zz=z+dz*(h*.5-.071)
      o.turned([edge,-.276,zz],Z,[[-.019,.0029],[-.016,.005],[.016,.005],[.019,.0029]],525,pull,6)
      const U=s*(W-.024)
      o.plate([U,.26351,zz],[.008,0,0],[0,0,.008],526,nickel,Y)
    }
  }
  if(close){
    o.plate([0,.26343,b-.072],[.14,0,0],[0,0,.044],527,wax,Y)
    o.label('OFFICE EQUIPMENT',[0,.26391,b-.065],.006,.118,black,Y)
    o.label('MODEL 465  /  INSPECTED',[0,.26391,b-.079],.004,.118,black,Y)
  }
}

// A shallow doubly curved faceplate. The lens grid and every layer of
// the surround use the same perimeter, including the pinched corners.
function tubeMask(o,t,close){
  const {x,z,w,h,d,width,height,body,lens,bulge,sag}=t
  const W=width*.5,H=height*.5
  const nx=close?(t.carry?16:20):10,ny=close?(t.carry?12:16):8
  function lensPoint(a,b,r=0,h=0){
    const U=a*a,V=b*b,corner=.029*(U*V)**3
    const u=a*(1-.012*V-corner),v=b*(1-.016*U-corner)
    return [x+(W+r)*u,-lens+bulge*u*u+sag*v*v-h,z+(H+r)*v]
  }
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const p=lensPoint(2*i/nx-1,2*j/ny-1)
    const n=unit([2*bulge*(p[0]-x)/(W*W),-1,2*sag*(p[2]-z)/(H*H)])
    const id=o.put(p,n,748,[1,1,1],(t.ghost?2:0)+i/nx,j/ny)
    if(i&&j)o.quad(id-nx-2,id-nx-1,id-1,id)
  }
  const perimeter=[]
  for(const s of [-1,1]){
    for(let i=0;i<nx;i++)perimeter.push([s*(1-2*i/nx),s])
    for(let i=0;i<ny;i++)perimeter.push([-s,s*(1-2*i/ny)])
  }
  // The lens opening bows with the glass. The visible front casting
  // has a broad flat face and a square return to the outer housing.
  const left=-w*.5+.006,right=w*.5-(t.dial?.086:.006)
  const bottom=t.dial?.022:t.carry?.056:.046,top=h-.0078
  const depth=d*.5-(t.dial?.013:.0094)
  // Rows specify the seal or shoulder, its relief, the degree of
  // transition from lens to casing and the plastic at that step.
  const rows=[
    [-.00052,.00016,0,black],[.0013,.00131,0,rubber],
    [.0028,.00182,0,black],[.0032,.0027,0,scale(body,.823)],
    [.0032,.0014,.26,body],[.0032,.0007,.36,scale(body,1.19)]
  ]
  if(t.carry)rows.push(
    [.0032,.0007,.54,body],[.0032,.0027,.59,rubber],
    [.0032,.0027,.65,rubber],[.0032,.0002,.7,scale(body,1.29)])
  rows.push([.0032,.0006,.91,body],[.0032,.0013,.968,scale(body,1.14)],
    [.0032,.003,1.,body],[.0032,depth-t.fascia+.001,1.,scale(body,.676)])
  if(!close){
    rows.splice(1,3)
    if(t.carry)rows.splice(3,4)
    rows.splice(4,1)
  }
  const loops=rows.map(([r,offset,q])=>perimeter.map(([a,b])=>{
    const v=lensPoint(a,b,r,q===0?offset:0)
    if(q===0)return v
    const u=a*(1-.008*(a*b)**8),w=b*(1-.009*(a*b)**8)
    const X=.5*(left+right+u*(right-left))
    const Z=.5*(bottom+top+w*(top-bottom))
    return [(1-q)*v[0]+q*X,-depth+offset,(1-q)*v[2]+q*Z]
  }))
  const count=perimeter.length
  for(let i=0;i<rows.length;i++){
    const row=loops[i]
    let base
    for(let j=0;j<count;j++){
      const a=row[(j+count-1)%count],b=row[(j+1)%count]
      const c=loops[max(0,i-1)][j],d=loops[min(i+1,rows.length-1)][j]
      const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2]
      const U=d[0]-c[0],V=d[1]-c[1],A=d[2]-c[2]
      const n=unit([V*w-A*v,A*u-U*w,U*v-V*u])
      const id=o.put(row[j],n,749,rows[i][3],.5+(row[j][0]-x)/t.w,row[j][2]/t.h)
      if(!j)base=id
    }
    if(i)o.ring(base,count)
  }
}

function rotary(o,t,plan,close){
  const {w,h,d,fascia}=t
  const x=.5*w-.047,z=.531*h,E=.5*d-.021
  const W=.069,H=h-.062
  o.panel([x,-fascia+.002,z],X,Z,front,[
    [0,W,H,.004,-.64,.53],[E-fascia,W,H,.004,0,.77],
    [E-fascia+.002,W-.004,H-.004,.003,1.51]
  ],749,scale(t.body,.741))
  const y=-E-.00035
  o.face(x,y,.227,.054,.137,749,black)
  o.face(x,y-.00031,.099,.051,.098,750,t.body,1.34,1)
  o.face(x,y-.00031,.153,.045,.009,749,rubber)
  for(const i of [0,1]){
    const v=.261-i*.064,k=i?.0113:.013
    o.face(x,y-.00044,v,.047,.047,751,ink,1,i)
    o.turned([x,y-.00053,v],front,[
      [0,k+.002,-.1],[.004,k+.001,0],[.005,k+.002,.17,1.46],
      [.012,k+.002,.05],[.015,k-.001,1.44,.95]
    ],749,rubber,close?16:8)
    o.turned([x,y-.0152,v],front,[[0,k-.002],[.002,k-.003,.33],[.003,k-.004,1.453]],525,nickel,close?12:6)
    const a=plan.draw(52+i)*5.31-2.67
    o.plate([x+.004*sin(a),y-.01847,v+.004*cos(a)],
      [.002*cos(a),0,-.002*sin(a)],[.016*sin(a),0,.016*cos(a)],749,black,front)
    if(close){
      o.label(i?'UHF':'VHF',[x,y-.00064,v-.0248],.0032,.021)
      const labels=i?['14','40','83']:['2','7','13']
      for(let j=-1;j<=1;j++){
        o.label(labels[j+1],[x+j*.0194,y-.00068,v+(j?.014:.0238)],.0026,.0062)
      }
    }
  }
  o.face(x-.012,y-.00062,.153,.017,.007,749,ash,1.1)
  o.label('SABLE',[x,y-.00071,.044],.0053,.044,nickel,front,Z,'serif')
}

function keyPanel(o,t,close){
  const {w,d,fascia,carry}=t
  const W=w-.014,H=carry?.042:.032
  const z=.0125+H*.5,E=.5*d-.012,y=-E-.00058
  const chrome=carry?[.194,.229,.24]:[.139,.137,.129]
  o.panel([0,-fascia+.001,z],X,Z,front,[
    [0,W-.013,H-.01,.003,-1.47,.66],[E-fascia-.004,W,H,.004,.12,1],
    [E-fascia+.001,W-.005,H-.005,.0032,1.45,.87]
  ],749,chrome)
  if(close){
    o.face(0,y-.00038,z-H*.5+.0033,W-.012,.0017,749,rubber,.77)
    o.face(0,y-.00043,z+H*.5-.0031,W-.014,.0013,749,ash,1.23)
  }
  const label=carry?-.076:-.108
  o.face(label,y,z,.067,H*.477,749,rubber)
  o.label(t.title,[label,y-.00048,z],.0054,.054,ink,front,Z,'bold')
  const rows=carry?2:1,step=carry?.016:.021
  const names=['PWR','MENU','VOL –','VOL +','CH –','CH +']
  for(let j=0;j<rows;j++){
    const v=z+(j-(rows-1)*.5)*.014
    o.face(.009,y,v,6*step+.004,.0107,749,black)
    for(let i=0;i<6;i++){
      const x=.009+(i-2.5)*step,c=i===0&&j===0?rose:ash
      o.key(x,y-.00073,v,step-.0019,.0084,c)
      if(close){
        o.face(x,y-.00386,v+.0031,step-.003,.00043,525,nickel)
        if(!carry)o.label(names[i],[x,y-.0004,z+.0088],.0023,.016,ink)
        else o.label(['P','M','−','+','−','+','1','2','3','4','5','6'][6*j+i],
          [x,y-.00414,v],.0032,.006,ink)
      }
    }
  }
  const x=W*.5-.022
  o.face(x,y,z,.029,H*.46,749,black)
  o.face(x-.006,y-.00053,z,.009,.006,749,[.119,.043,.033])
  o.turned([x+.007,y-.0007,z],front,[[0,.0036],[.001,.0035,1.41]],525,nickel,8)
  o.face(x+.007,y-.002,z,.0037,.0037,749,black)
}

function television(api,at,t,plan,close){
  const {h,w,d,body,fascia:F}=t,D=d*.5
  const o=workshop(api,at,[0,-.013,h*.56])
  o.shadow([0,0,.0013],[w-.053,0,0],[0,d-.062,0],.042,.61)
  o.shadow([-.008,.005,.0015],[w-.038,0,0],[0,d-.038,0],.061,.237)
  for(const s of [-1,1])for(const k of [-1,1]){
    const x=s*w*.349,y=k*d*.329
    o.block(x,y,.0061,.038,.029,.0122,749,rubber)
    if(close)o.shadow([x,y,.0019],[.036,0,0],[0,.027,0],.012,.74)
  }
  // The steel tray under the chassis continues past the tapered
  // tube cover. Both pairs of rubber pads bolt to its flat base.
  o.panel([0,-.003,.0116],X,Y,Z,[
    [0,w*.84,d*.783,.009,-1.55,.47],[.003,w*.874,d*.816,.009,0,.689],
    [.011,w*.874,d*.816,.009,0,.74],[.013,w*.864,d*.804,.009,.41,.586],
    [.056,w*.839,d*.789,.009,.049],[.06,w*.814,d*.741,.007,1.31]
  ],749,body,close?2:1)
  // The split between the front casting and the deep neck cover runs
  // right round the cabinet. A small raised rib follows the part line.
  const H=h-.012
  o.panel([0,D,H*.5+.012],X,Z,front,[
    [0,w-.118,H-.106,.019,-1.55,.986],
    [.006,w-.108,H-.096,.019,-.47,.913],[D*.414,w-.101,H-.091,.023,-.21,.87],
    [D*.692,w-.042,H-.047,.018,-.53,.82],[D*.736,w-.018,H-.018,.012,-.72,.84],
    [D+.004,w-.013,H-.013,.012,0],[D+.009,w-.013,H-.013,.012,.22,.441],
    [D+.01,w-.019,H-.018,.012,.94,.331],[D+.011,w-.005,H-.005,.012,-.65,.593],
    [D+.015,w,H,.012,-.25,1.08],[D+F-.009,w,H,.011,0],
    [D+F-.003,w-.004,H-.004,.009,.64,1.073],[D+F,w-.012,H-.012,.009,1.54]
  ],749,body,close?3:1)
  tubeMask(o,t,close)
  if(t.dial)rotary(o,t,plan,close)
  else keyPanel(o,t,close)

  // Separate cooling openings on the crown, sides and rear panel. The
  // vent texture is parameterised along each opening in local space.
  for(const s of [-1,1]){
    o.plate([s*w*.264,-F*.47,h+.00039],[.217*w,0,0],[0,F*.49,0],750,body,Z,.97,2)
    o.plate([s*(.5*w+.00034),-.52*F,.474*h],[0,.491*F,0],[0,0,h*.591],750,body,[s,0,0])
    if(close)for(const k of [-1,1]){
      const p=[s*.5*(w-.161),D+.00049,h*.51+k*(h*.5-.082)]
      o.plate(p,[.009,0,0],[0,0,.009],526,ash,Y)
    }
  }
  const jack=[.184*w,D,.098]
  o.plate([0,D+.00036,h*.663],[w-.179,0,0],[0,0,.062],750,body,Y,.93,2)
  o.plate([-.031,D+.00028,h*.489],[.092,0,0],[0,0,.042],749,black,Y)
  o.turned(jack,Y,[[0,.0091],[.006,.0081,.31],[.009,.0068,1.26]],749,rubber,8)
  if(close){
    const y=D+.00072,z=h*.489
    o.label(t.title+'  COLOUR  TV',[-.031,y,z+.012],.0042,.081,wax,Y,Z,'bold')
    o.label('MODEL  '+t.tube+'T / 120V   60Hz',[-.031,y,z+.004],.0035,.079,ink,Y)
    o.plate([-.031,D+.00054,z-.008],[.076,0,0],[0,0,.0093],527,ink,Y)
    o.label('SERIAL  '+t.serial,[-.031,D+.00091,z-.008],.0041,.069,black,Y)
    const p=[.057,D,.142]
    o.turned(p,Y,[[0,.0063],[.006,.0053,.1],[.013,.0051,1.42]],525,nickel,10)
    o.plate([p[0],D+.01342,p[2]],[.0042,0,0],[0,0,.0042],749,rubber,Y)
    o.label('ANT',[p[0],D+.00063,p[2]+.013],.0035,.021,ink,Y)
  }
}

// The aerial jack is vacant. The power cord has been wound on the
// shelf. Its free end, a narrow two-blade plug, lies in front of it.
function flex(o,plan,close){
  const {tv:t,top,side}=plan
  if(!plan.cable)return
  const at=mounted(t.centre,t.yaw)
  const base=at([.184*t.w,.5*t.d+.003,.098])
  // Move the possessions independently. The cord crosses the back
  // if the set is on the other side. The labels always read forwards.
  base[0]*=side
  const [x,y,z]=base
  const wire=[.023,.022,.021]
  const u=.125,v=.121,b=top+.00315
  const path=[base,[x,y+.012,z-.001],[x+.005,y+.024,z-.012],
    [x+.014,y+.032,z-.034],[x+.032,y+.051,b+.019],
    [x+.054,y+.053,b+.003],[x+.081,y+.051,b],
    [x+.118,y+.048,b],[.081,.201,b],[.108,.205,b]]
  const n=close?40:20
  for(let i=0;i<=n;i++){
    const t=i/n,a=5*PI*t
    const lift=max(0,(t-.925)/.075)
    path.push([u+(.058-.021*t)*sin(a),v+(.084-.021*t)*cos(a),b+.0074*lift*lift*(3-2*lift)])
  }
  const X0=side*.072,Y0=-.037
  // The tail crosses both turns on top of the bundle, then falls
  // back onto the shelf before it enters the moulded plug.
  path.push([.106,.052,b+.0074],[.089,.031,b+.0074],[.081,.019,b+.0042],
    [.075,.009,b+.0017],[.072,Y0+.019,b+.0044])
  if(side<0)for(const p of path)p[0]*=-1
  o.pipe(path,.0031,749,wire,close?6:4,undefined,false)
  o.shadow([side*u,v,top+.0011],[.109,0,0],[0,.157,0],.023,-.123)
  if(close)for(let i=1;i<path.length;i++){
    const [x,y,z]=path[i-1],[X,Y,Q]=path[i]
    if(z>top+.015)continue
    const a=X-x,b=Y-y,r=.0015/hypot(a,b)
    const lift=max(0,z+Q-2*top-.0064)
    o.shadow([(x+X)*.5,(y+Y)*.5,top+.00074],[a,b,0],[-b*r,a*r,0],
      .0034+lift*.283,.337/(1+lift*102))
  }
  o.shadow([X0,Y0,top+.0015],[.021,0,0],[0,.028,0],.014,.683)
  const z0=top+.0076
  o.panel([X0,Y0,z0],X,Z,front,[
    [-.02,.009,.009,.003,-1.26],[-.015,.013,.012,.004,-.58],
    [-.008,.022,.015,.003,-.31],[.01,.026,.015,.003,0],
    [.012,.024,.014,.002,1.28]
  ],749,wire,close?2:1)
  for(const s of [-1,1]){
    o.block(X0+.00635*s,Y0-.0197,z0,.00152,.0162,.0064,525,brass)
  }
  if(close){
    for(let i=0;i<4;i++){
      o.plate([X0,Y0-.006+i*.003,top+.01534],[.017,0,0],[0,.0011,0],749,ash,Z)
    }
    const strap=[[.158,.00029,-1],[.159,.0062,-.81],[.162,.0071,0],
      [.182,.0071,0],[.185,.0059,.82],[.186,.00029,1]]
    for(const [i,[u,h,k]] of strap.entries()){
      const n=[side*k,0,Math.sqrt(max(0,1-k*k))]
      const a=o.put([side*u,.1049,top+h],n,527,wax,0,i/5)
      o.put([side*u,.1131,top+h],n,527,wax,1,i/5)
      if(i)o.quad(a-2,a-1,a,a+1)
    }
  }
}

function handset(api,at,plan,close){
  const {x,y,angle}=plan.handset
  const t=mounted([x,y,plan.top],angle)
  const o=workshop(api,p=>at(t(p)),[0,0,.012])
  o.shadow([0,0,.0012],[.044,0,0],[0,.136,0],.014,.748)
  o.panel([0,0,0],X,Y,Z,[
    [0,.038,.129,.005,-1.57],[.005,.047,.142,.006,-.21],
    [.012,.047,.142,.005,.27],[.014,.042,.137,.005,1.52]
  ],749,rubber,close?2:1)
  for(let j=0;j<5;j++)for(let i=0;i<3;i++){
    const x=.0125*(i-1),y=.054-j*.014
    const c=j===0&&i===2?rose:ash
    if(close){
      o.key(x,y,.01396,.009,.006,c,true)
      if(j)o.label('123456789–0+'[3*(j-1)+i],[x,y,.01683],.0032,.005,ink,Z,Y)
    }
    else o.plate([x,y,.01439],[.009,0,0],[0,.006,0],749,c,Z)
  }
  for(const i of [-1,1]){
    o.plate([i*.011,-.027,.01437],[.009,0,0],[0,.034,0],749,black,Z)
    for(const j of [-1,1])o.key(i*.011,-.027+j*.0074,.014,.008,.013,ash,true)
  }
  if(close){
    o.label('TV',[0,-.055,.01461],.0047,.024,ink,Z,Y)
    o.label('VOL     CH',[0,-.046,.01463],.0023,.032,ink,Z,Y)
  }
}

export function tableSet(room,api,prop){
  const plan=tableSetPlan(room,prop),p=plan.pot
  const at=mounted([prop.x,prop.y,0],prop.a||0)
  const close=nearbyFurniture(room,prop)
  const o=workshop(api,at,[0,-.048,.66*plan.top])
  credenza(o,plan,close)
  const frame=mounted(plan.tv.centre,plan.tv.yaw)
  television(api,q=>at(frame(q)),plan.tv,plan,close)
  flex(o,plan,close)
  if(plan.remote)handset(api,at,plan,close)
  const [x,y,z]=at([p.x,p.y,plan.top])
  // A few visible bark chips and grains of perlite in the soil.
  if(close)for(let i=0;i<16;i++){
    const a=tau*plan.draw(142+i),r=p.scale*(.042+.051*plan.draw(175+i))
    const b=.0012+.0017*plan.draw(201+i)
    const hue=i%5?[.173,.073,.028]:[.493,.442,.361]
    o.plate([p.x+r*cos(a),p.y+r*sin(a),plan.top+.2197*p.scale],
      [2*b*cos(a),2*b*sin(a),0],[-b*sin(a),b*cos(a),.0007],
      749,hue,Z,.846+plan.draw(237+i)*.343)
  }
  pottedPlant(api,x,y,z,{seed:p.seed,scale:p.scale,detail:close?1:0,
    stripe:p.stripe,glaze:p.glaze,color:p.color,kind:p.kind,light:.913,occlusion:.335})
}
