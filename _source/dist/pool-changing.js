import {kickboard} from './pool-objects.js'

const {PI,sin,cos,hypot,min,max,abs,round,ceil}=Math
const deck=.205,both=[-1,1]
const navy=[.026,.061,.116],black=[.014,.016,.018],steel=[.461,.478,.457]
const chromed=[.919,.937,.884],brass=[.517,.329,.123],ivory=[.842,.827,.739]
const coral=[.886,.127,.057],lemon=[.887,.566,.069],blue=[.062,.193,.362]
const white=[1,1,1],up=[0,0,1],front=[0,-1,0]
const cloths=[ivory,blue,[.084,.294,.237],[.589,.294,.158]]

// Folded cotton, three leaves tracing one continuous S in section. A
// shorter middle turn and a weighted outer roll stop a stack resembling
// three separate blocks. The exposed edges pick up a woven selvedge.
function folded(g,w,t,h,color,seed){
  const n=8
  const spread=[[.43,.04],[.06,0],[-.39,.02],[-.47,.05],[-.5,.16],[-.47,.28],
    [-.39,.318],[.33,.342],[.419,.387],[.45,.49],[.42,.593],[.32,.633],
    [-.37,.647],[-.47,.699],[-.49,.808],[-.457,.928],[-.368,.973],[.32,.982],[.456,.928]]
  for(let i=0;i<spread.length;i++){
    const [y,z]=spread[i]
    const A=spread[max(0,i-1)],B=spread[min(spread.length-1,i+1)]
    const a=-(B[1]-A[1])*h,b=abs(B[0]-A[0])*t
    const l=hypot(a,b)||1
    for(let j=0;j<=n;j++){
      const u=j/n,v=i/(spread.length-1)
      const wave=sin(seed+17*u+z)
      const X=w*(u-.5)+.0031*sin(17*z+seed),Y=t*y+.0036*wave
      const Z=h*(.011+.961*z+.019*wave-.033*abs(2*u-1)**5)
      const N=[.037*sin(41*X),a/l,b/l]
      const k=.711+.256*z+.071*wave
      const id=g.vertex([X,Y,Z],N,555,u,v,color,k)
      if(i&&j)g.api.quad(id-n-2,id-n-1,id-1,id)
    }
  }
  for(const s of both){
    const x=s*(w*.5-.004)
    for(let i=0;i<3;i++){
      const z=h*(i+.48)/3
      g.surface([x,-t*.454,z-h*.151],[x,t*.413,z-h*.151],[x,-t*.454,z+h*.151],
        [x,t*.413,z+h*.151],[s,0,0],30,color,1)
    }
  }
}

// Keep the centre of mass inside the overlap with the layer underneath.
// Size, angle and skew are seed variables. No object is simulated while
// the camera is approaching the bench.
export function foldedBathTowels(g,count,width,depth,seed){
  let x=0,y=0,z=.002,angle=0
  for(let i=0;i<count;i++){
    const k=sin(seed*16.83+(i+1)*29.34)
    const w=width*(.97-.031*i+.017*k),d=depth*(.974-.032*i-.016*k),h=.049+.0073*k
    if(i){
      const offset=g.profile.disorder
      x+=.023*k*offset;y+=.017*sin(i*7.7)*offset
      angle+=.096*k*offset
    }
    const p=g.rel(x,y,z,angle)
    folded(p,w,d,h,cloths[(seed+i)%cloths.length],seed+i)
    z+=h*.927
  }
  return z
}

export function bathDrape(g,color,seed,drop=.476,width=.271){
  const slices=12
  const point=(u,v)=>{
    const a=(u-.5),t=v*v*(3-2*v)
    const wave=sin(14.98*u+3.1*v+.38*seed)
    const x=a*width*(.24+.76*t)+.019*sin(5.1*v+.73*seed)
    const y=-.034-.061*v-.027*wave*(.3+.7*v)
    const z=-drop*v-.018*v*v*wave+.013*cos(6.11*u)*v
    return [x,y,z]
  }
  for(let j=0;j<=9;j++)for(let i=0;i<=slices;i++){
    const u=i/slices,v=j/9
    const p=point(u,v),a=point(u-.004,v),b=point(u+.004,v)
    const t=hypot(a[1]-b[1],a[0]-b[0])
    const n=[(b[1]-a[1])/t,(a[0]-b[0])/t,.104*sin(PI*v)]
    const id=g.vertex(p,n,555,u,v,color,.873+.126*cos(17*u+1.4*v))
    if(i&&j)g.api.quad(id-slices-2,id-slices-1,id-1,id)
  }
}

function hook(g){
  g.disc(0,-.004,0,.026,steel,43)
  g.rod([0,-.005,0],[0,-.054,-.032],.008,chromed,43,9)
  g.rod([0,-.054,-.032],[0,-.08,-.012],.007,chromed,43,9)
  g.rod([0,-.079,-.015],[0,-.083,.011],.0087,chromed,43,8)
  g.screw(0,-.006,.011,.0036)
}

function wristband(g,key,hue){
  const count=12
  let prev
  for(let j=0;j<=count;j++){
    const t=j*2*PI/count,x=.029*sin(t)-.004*cos(t),z=.055*(cos(t)-1)
    const y=-.018-.016*(1-cos(t))-.019*sin(t)
    const n=[sin(t),.11,cos(t)]
    const row=[]
    for(const d of both)row.push(g.vertex([x+d*.004,y+d*.009,z],n,543,j/count,.5+.5*d,hue))
    if(prev)g.api.quad(prev[0],prev[1],row[0],row[1])
    prev=row
  }
  g.rod([0,-.006,.003],[0,-.021,.001],.008,chromed,43,8)
  g.block(.022,-.061,-.074,.016,.022,.021,brass,43)
  g.block(.004,-.05,-.105,.035,.01,.024,ivory,543,.003)
  g.label(String(key),.004,-.0558,-.105,.013,navy,.029)
}

function lockerDoor(g,w,h,num,wood,key,hue,pressed){
  const x=w*.5,lock=w-.067,m=wood?544:543
  const tint=wood?g.palette.oak:hue
  g.block(x,0,0,w-.009,.023,h-.011,tint,m,.0034)
  // Two surface-mounted hinges, rubber stops and the exposed end of
  // a coin lock. A number appears on the door and again on its key.
  for(const side of both){
    g.block(.014,-.014,side*h*.36,.026,.008,.075,steel,43)
    g.rod([.002,-.018,side*h*.36-.043],[.002,-.018,side*h*.36+.043],.0059,chromed,43,7)
    g.disc(.019,-.0186,side*h*.36,.0034,black,20,6)
    g.disc(w-.024,-.012,side*(h*.5-.028),.0077,steel,43,7)
  }
  if(pressed){
    // Full-height enamel variant. A rolled lip surrounds the pressed
    // pocket. The coin lock sits flush in the enamel.
    const u=w-.081
    g.label(String(num),x,-.013,h*.223,.048,navy,w-.111,{tracking:.031})
    g.card(u,-.0122,-.019,.091,.156,[.412,.183,.027])
    g.block(u,-.014,-.023,.085,.003,.138,hue,543)
    g.block(u,-.019,.055,.092,.014,.006,hue,543)
    g.card(u,-.0165,.011,.036,.004,black)
    g.disc(u,-.017,-.048,.021,navy,20,10)
    g.disc(u,-.018,-.048,.016,chromed,43,9)
    g.card(u,-.019,-.048,.004,.014,black)
    if(key)wristband(g.rel(u,-.02,-.048),num,num%3?navy:coral)
    return
  }
  if(!wood){
    g.card(x,-.0124,h*.39,w*.56,.049,steel,547)
    g.card(x,-.0124,-h*.416,w*.56,.038,steel,547)
  }
  g.block(.084,-.014,h*.251,.091,.006,.056,ivory,543,.002)
  g.label(String(num),.084,-.0183,h*.251,.032,navy,.079)
  g.block(lock,-.015,0,.064,.013,.126,chromed,43,.003)
  g.card(lock,-.022,.032,.039,.005,black)
  g.disc(lock,-.023,-.021,.022,black,20,10)
  g.disc(lock,-.024,-.021,.0176,brass,31,9)
  g.card(lock,-.025,-.021,.004,.018,black)
  if(key)wristband(g.rel(lock,-.025,-.021),num,num%3?navy:coral)
}

function bank(g){
  const c=g.c.court,p=g.profile,S=c.side
  const b=g.frame(c.x-S*1.45,c.y,deck,-S*PI/2)
  const {ink,teal,iron,oak}=g.palette
  const width=c.b-c.a-.168,n=6,w=width/n
  const pressed=p.material==='yellow'||p.material==='auto'&&g.c.finish===1&&p.age>.29
  const rows=pressed?1:2,span=1.476,h=span/rows
  const ledge=.539,top=ledge+span
  const wood=!pressed&&(p.material==='wood'||p.material==='auto'&&p.age>.566)
  const color=pressed?[.889,.449,.047]:
    [teal,[.487,.567,.513],[.373,.537,.543],[.238,.354,.449]][g.c.finish]
  const opening=p.density>.27&&(p.disorder>.36||g.c.board)
  // A tall leaf opens beyond the numbered float. Opening the nearer
  // neighbour could mask it and catch the towel stack on the seat.
  const openIndex=pressed?(S>0?4:1):S>0?2:3
  const toe=g.palette.slate
  b.block(0,.288,.217,width,.235,.434,toe,543)
  b.block(0,.27,.078,width,.281,.156,ink,540)
  b.block(0,.188,ledge-.051,width,.392,.098,iron,543)
  b.block(0,.376,ledge+span*.5,width,.071,span+.023,iron,543)
  for(const d of both){
    b.block(0,.184,ledge+(1+d)*span*.5,width+.012,.396,.023,steel,43)
    b.block(d*width*.5,.181,ledge+span*.5,.026,.418,span+.018,color,543)
    b.block(d*(width*.5+.039),.173,1.203,.048,.436,2.14,ink,543)
  }
  b.block(0,.169,top+.139,width,.406,.271,ivory)
  b.card(0,-.036,top+.139,width-.03,.181,steel,547)
  for(let i=0;i<=n;i++){
    const x=(i-n*.5)*w
    b.block(x,.169,ledge+span*.5,.013,.369,span,iron,543)
    if(i%2===0)b.block(x,-.041,top+.139,.025,.014,.194,ivory)
  }
  for(let i=0;i<n;i++)for(let row=0;row<rows;row++){
    const x=(i-n*.5)*w,z=ledge+h*(.5+row)
    const num=c.collection+(S>0?i:n-1-i)*rows+row+(pressed?4:1)
    const open=opening&&row===rows-1&&i===openIndex
    const key=(num+c.collection)%4!==2&&!open&&p.density>.139
    const move=open?.633+.366*p.disorder:0
    if(open){
      const inner=b.rel(x+.5*w,.316,z)
      inner.block(0,0,0,w-.022,.022,h-.026,[.452,.49,.448],543)
      inner.block(0,-.143,h*.36,w-.021,.324,.016,steel,543)
      hook(inner.rel(.043,-.014,.153))
      inner.rod([-w*.38,-.146,.212],[w*.38,-.146,.212],.009,chromed,43)
      foldedBathTowels(inner.rel(-.024,-.175,-h*.5+.013),2,min(.239,w-.066),.224,num)
      if(p.clutter>.39)bathDrape(inner.rel(.054,-.016,.134),ivory,num,.331,.177)
    }
    const drift=.93+.061*sin(num*71.23)+.036*row
    const paint=color.map(v=>v*drift)
    lockerDoor(b.rel(x,-.021,z,move),w,h,num,wood,key,paint,pressed)
  }
  // Heat-sealed edge strip, square hollow section subframe and three
  // individually bolted slats on cantilever brackets.
  b.block(0,-.015,.471,width+.021,.055,.064,iron,543)
  for(let j=0;j<4;j++){
    const x=(width-.176)*(j/3-.5)
    b.block(x,-.077,.383,.036,.462,.036,iron,543)
    b.block(x,.153,.248,.041,.039,.284,iron,543)
    b.rod([x,.143,.167],[x,-.252,.379],.016,steel,43,6)
  }
  for(let j=0;j<3;j++){
    const y=-.074-.113*j
    b.block(0,y,.422,width+.042,.104,.046,oak,544,.005)
    for(const d of both)b.rod([d*(width*.5-.083),y,.441],[d*(width*.5-.083),y,.447],.005,chromed,43,7)
  }
  b.spot(0,-.083,.002,width+.67,.912)
  if(p.density>.226&&p.age>.29)drainageMat(b.rel(0,-.572),width-.061,.391,coral)
  if(g.c.duplicate){
    const m=g.c.duplicate
    kickboard(g.frame(m.x,m.y,m.z,-S*PI/2),false)
  }
  if(p.density>.206){
    const side=pressed?-S:S,x=side*min(pressed?.637:.52,width*.31)
    foldedBathTowels(b.rel(x,-.187,.445,.039*p.disorder),1+round(p.clutter*3),.302,.286,c.collection)
    if(p.clutter>.54){
      const p=b.rel(x+.241*side,-.183,.445)
      p.lathe(0,0,0,[[.031,0],[.033,.013],[.032,.121],[.027,.149],[.016,.156],[.016,.166],[.001,.166]],ivory,543,12)
      p.lathe(0,0,.157,[[.022,0],[.022,.025],[.019,.029],[0,.029]],navy,543,12)
    }
  }
}

export function changing(g){
  if(!g.c.court)return
  bank(g)
  showers(g)
  const c=g.c.court,p=g.profile
  const b=g.frame(c.x+c.side*c.half,c.y,deck,c.side*PI/2)
  const label=g.c.booth.type==='dial'
  const wing=(c.b-c.a)*.5
  const x=(wing-.23)*c.side
  // An extra rail to keep clothes clear of the drying bench, set clear
  // of the telephone enclosure. The folded edge caps are real geometry.
  const length=label?.371:.319
  b.block(x,-.027,1.604,length,.049,.071,g.palette.oak,544,.004)
  for(const d of both)hook(b.rel(x+d*(length*.5-.084),-.051,1.605))
  if(p.density>.42&&p.clutter>.15)
    bathDrape(b.rel(x+.047*c.side,-.072,1.596),p.age>.45?ivory:blue,c.collection,.691,.332)
  if(c.dryer){
    hingedDryer(b.rel(c.dryer,0),-c.side)
    return
  }
  // A conduit returning to the electrical box above the enamel plate.
  b.rod([-x,-.027,.123],[-x,-.027,2.38],.012,steel,43,8)
  for(const z of [.245,.791,1.447,2.075])
    b.block(-x,-.021,z,.046,.039,.022,ivory)
  b.block(-x,-.032,2.09,.107,.079,.114,ivory,543,.005)
  for(const d of both)b.screw(-x+d*.04,-.073,2.09,.0038)
}


// The one-piece moulded seat bends smoothly into the back. Varying
// width and skin thickness carry through the rear, edges and underside.
function shellSeat(g){
  const red=[.692,.046,.017],leg=[.024,.027,.023]
  const profile=[
    [-.231,.392,.17],[-.231,.423,.195],[-.216,.446,.207],[-.181,.45,.21],
    [-.071,.432,.207],[.021,.426,.207],[.098,.431,.204],[.142,.451,.201],
    [.163,.489,.194],[.177,.558,.181],[.193,.686,.167],[.211,.808,.162],
    [.213,.832,.148],[.212,.842,.127]
  ]
  const n=10,last=profile.length-1,rows=[]
  const q=(i,j)=>{
    const [y,z,w]=profile[i]
    const u=j*2/n-1,rise=.017*u*u
    const a=profile[max(0,i-1)],b=profile[min(last,i+1)]
    const h=hypot(b[1]-a[1],b[0]-a[0])
    const ny=(a[1]-b[1])/h,nz=(b[0]-a[0])/h
    return {p:[w*u,y+rise*ny,z+rise*nz],normal:[-.154*u,ny,nz]}
  }
  for(const s of both){
    const row=[]
    for(let i=0;i<=last;i++)for(let j=0;j<=n;j++){
      const {p,normal}=q(i,j),at=p.map((v,k)=>v+s*.006*normal[k])
      const id=g.vertex(at,normal.map(v=>s*v),543,j/n,i/last,red,s<0?.747:1)
      if(i&&j)g.api.quad(id-n-2,id-n-1,id-1,id)
      row.push(id)
    }
    rows.push(row)
  }
  for(let i=0;i<last;i++)for(const d of [0,n]){
    const a=i*(n+1)+d,b=a+n+1
    g.api.quad(rows[0][a],rows[1][a],rows[0][b],rows[1][b])
  }
  for(let j=0;j<n;j++)for(const i of [0,last]){
    const a=i*(n+1)+j
    g.api.quad(rows[0][a],rows[1][a],rows[0][a+1],rows[1][a+1])
  }
  for(const d of both){
    g.block(.14*d,-.021,.396,.028,.308,.038,leg,543)
    g.rod([-.149,.106*d,.388],[.149,.106*d,.388],.012,leg,43)
    for(const s of both){
      const x=.174*d,y=.174*s
      g.rod([x,y,.011],[.14*d,.12*s,.393],.0116,leg,543,8)
      g.rod([x,y,.001],[x,y,.028],.0145,black,20,7)
      g.spot(x,y,.0021,.086,.084)
    }
  }
  g.spot(0,-.038,.0017,.718,.644)
}

function hingedDryer(g,side){
  const n=side
  // Wall pivot, articulated return, ceramic bearing collars and a
  // separately hinged hood. Cable drops down into the timer.
  const x=n*.226
  g.block(x,-.027,2.073,.093,.051,.23,ivory,543,.007)
  for(const d of both)g.screw(x,-.055,2.073+d*.083,.0041)
  g.rod([x,-.079,1.96],[x,-.079,2.186],.036,ivory,543,12)
  g.rod([x,-.079,2.13],[x,-.35,2.13],.025,ivory,543,10)
  g.rod([x,-.353,2.039],[x,-.353,2.174],.037,ivory,543,12)
  g.rod([x,-.353,2.104],[0,-.353,2.037],.024,ivory,543,10)
  g.rod([x*.31,-.353,2.058],[x*.21,-.353,2.051],.0255,brass,43,9)
  g.rod([0,-.353,2.043],[0,-.353,1.934],.019,chromed,43,10)
  g.rod([0,-.391,2.037],[0,-.316,2.037],.031,ivory,543,10)
  g.disc(0,-.392,2.037,.031,ivory,543,10)
  g.screw(0,-.393,2.037,.006)
  const p=g.rel(0,-.353,1.453)
  p.lathe(0,0,0,[[.171,.001],[.177,.009],[.179,.073],[.176,.136],[.172,.163]],
    [.191,.139,.118],43,22)
  p.lathe(0,0,0,[[.17,0],[.177,.002],[.179,.015],[.177,.019]],black,543,22)
  p.lathe(0,0,.151,[[.172,0],[.182,.007],[.184,.031],[.176,.093],[.153,.171],
    [.129,.22],[.097,.251],[.047,.263],[.023,.269],[.021,.289],[0,.289]],ivory,543,24)
  p.rod([0,0,.416],[0,0,.496],.033,ivory,543,12)
  for(const d of both){
    p.rod([0,.159*d,.072],[0,.194*d,.072],.029,black,20,10)
    p.rod([0,.195*d,.069],[0,.187*d,.214],.017,black,20,10)
  }
  for(let j=0;j<4;j++)p.rod([-.043,-.146,.322+j*.011],[.043,-.146,.322+j*.011],.0032,black,20,5)
  const a=g.rel(x,0,1.685)
  a.rod([0,-.019,.062],[0,-.019,.333],.008,ivory,543,8)
  a.block(0,-.027,0,.11,.053,.164,navy,543,.004)
  a.disc(0,-.055,.019,.036,ivory,543)
  a.disc(0,-.056,.019,.026,black)
  a.rod([0,-.058,.019],[-.019*n,-.058,.037],.004,steel,43)
  a.label('20p',0,-.056,-.045,.019,ivory,.062)
  a.card(0,-.055,.063,.039,.004,black)
  a.block(0,-.046,-.583,.106,.092,.074,ivory,543,.004)
  a.disc(0,-.095,-.583,.018,steel,43,10)
  shellSeat(g.rel(.008,-.351,0,.118*g.profile.disorder))
}

function drainageMat(g,w,d,ink){
  g.block(0,0,.0056,w,d,.0112,ink,543)
  g.rect(0,0,.0118,w-.009,d-.009,ink,565)
}

function rinseRail(g){
  const shell=[.643,.711,.692]
  // Press valve and its feed sit clear of the face of the glazed tile.
  g.rod([0,-.052,.963],[0,-.052,2.086],.014,chromed,43,9)
  g.rod([0,-.042,2.073],[0,-.173,2.073],.018,chromed,43,9)
  for(const z of [.984,1.426,2.073]){
    g.rod([0,-.005,z],[0,-.048,z],.024,steel,43,9)
    g.disc(0,-.005,z,.037,chromed,43,12)
  }
  g.block(0,-.037,.998,.108,.073,.128,shell,543,.006)
  g.disc(0,-.076,.999,.042,black,20,12)
  g.disc(0,-.077,.999,.038,chromed,43,12)
  g.rod([0,-.074,.999],[0,-.098,.999],.024,steel,43,12)
  g.disc(0,-.099,.999,.024,chromed,43,12)
  // Flared head and gasket with a slight forward pitch.
  g.rod([0,-.177,2.077],[0,-.207,2.018],.028,chromed,43,10)
  g.rod([0,-.207,2.026],[0,-.219,2.001],.046,steel,43,12)
  g.rod([0,-.216,2.003],[0,-.222,1.992],.041,black,20,12)
  g.rod([0,-.222,1.996],[0,-.224,1.991],.037,shell,543,10)
}

function showers(g){
  const q=g.c.shower
  if(!q)return
  const p=g.frame(q.x,q.y,q.z,0)
  const {teal,ink}=g.palette,w=q.width
  const partitions=q.full?[-1,0,1]:both
  for(const d of both){
    const b=p.rel(d*w*.25,0)
    b.panel(0,-.0017,1.093,.442,2.18,[.51,.624,.601],540)
    rinseRail(b)
    hook(b.rel(-d*.416,-.004,1.581))
    b.block(-d*.411,-.063,.912,.193,.125,.027,ivory,543)
    if(d===1&&g.profile.clutter>.414)bathDrape(b.rel(-.416,-.031,1.58),coral,11,.508,.317)
    b.rect(0,-.537,.002,.171,.171,black)
    b.rect(0,-.537,.003,.164,.164,steel,43)
    for(let j=0;j<7;j++)b.rect(0,-.537+(j-3)*.016,.004,.119,.007,black)
  }
  for(const s of partitions){
    const x=s*(w/2-.022)
    p.block(x,-.467,1.051,.032,.919,1.851,teal,543,.007)
    for(const d of both)p.block(x,-.027,1.051+d*.607,.066,.059,.074,chromed,43)
    p.block(x,-.914,1.071,.044,.047,1.919,ink,543)
    p.rod([x,-.817,.001],[x,-.817,.137],.021,chromed,43,8)
    p.rod([x,-.817,.001],[x,-.817,.018],.042,steel,43,8)
  }
  p.block(0,-.912,2.026,w,.042,.046,steel,43)
  p.block(0,-.917,2.119,1.042,.059,.163,ink,543,.004)
  p.label('Showers',0,-.949,2.119,.083,ivory,.94,{tracking:.026})
  p.block(0,-.051,2.228,.937,.1,.132,steel,43)
  p.block(0,-.117,2.228,.883,.039,.094,ivory,549,0,[1.72,1.66,1.38])
  for(const d of both)p.block(d*.446,-.114,2.228,.031,.067,.116,ivory)
  if(q.full)drainageMat(p.rel(0,-1.192),w-.219,.354,ink)
}

