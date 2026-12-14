import {airlineColors,airportPrint,frame,mould,contactPatch} from './terminal-fit.js'
import {publicPhone} from './public-phone.js'
import {valise} from './baggage.js'

const rubber=[.014,.016,.018],steel=[.266,.271,.267]
const stainless=[.366,.378,.359],painted=[.077,.088,.086]
const front=[0,-1,0]

function poster(api,id,x,y,width,yaw,base,free=false){
  const h=width/.687,f=frame(api,x,y,base,yaw)
  const {block,front:label,point,axis,type}=f
  const depth=free?.121:.075,back=-depth/2
  if(free){
    // A counterweighted freestanding advertising frame with two cast
    // feet. Its centre sits directly above the ballast tray.
    for(const s of [-1,1]){
      const u=s*width*.366
      block(u,0,-base+.021,.094,.544,.051,steel,480,.009)
      block(u,0,-base+.066,.067,.085,base-.043,steel,480)
      for(const k of [-1,1])block(u,.199*k,-base,.084,.093,.027,rubber,485)
    }
    block(0,0,-base+.07,width*.863,.149,.106,painted)
    f.top(0,0,-base+.002,width*1.72,.923,rubber,15)
  }else{
    // Two shallow folded cleats stand the light box clear of the dado.
    for(const z of [.392,h-.276])block(0,.055,z,width*.713,.049,.056,painted,480)
    label(0,.067,-.213,width*1.59,h+.461,rubber,15)
  }
  block(0,0,-.038,width+.081,depth,h+.076,painted)
  for(const s of [-1,1])block(s*(width*.5+.021),back,-.042,.038,.054,h+.084,steel,480)
  for(const k of [-.024,h+.024])block(0,back,k-.017,width+.053,.061,.036,steel,480)
  for(const v of [-.003,h+.002])label(0,back-.023,v,width,.004,rubber,20)
  const m=id===2?601:602
  airportPrint(api,id,point([-width*.5,back-.016,h]),axis([width,0,0]),[0,0,-h],axis(front),m,m===602?(id===1?[.721,.698,.661]:[.91,.891,.861]):null)
  if(id===2){
    // A replacement label taped on an obsolete station name.
    label(-.107*width,back-.018,.479*h,.114*width,.042*h,[.683,.694,.619],20)
    type('Köln',[-.107*width,back-.019,.501*h],.019*h,rubber,.085*width)
  }
  if(free){
    f.face([width/2,depth*.5+.003,0],[-width,0,0],[0,0,h],[0,1,0],painted)
    airportPrint(api,2,point([width/2,depth*.5+.005,h]),axis([-width,0,0]),[0,0,-h],axis([0,1,0]))
  }
}

// A fixed menu, numbered keys and a small CRT under smoked glass.
// The lettering is baked on the screen with a separate reflected lobe.
function information(api,x,y,yaw,scheme,gate){
  const f=frame(api,x,y,0,yaw,api.light(x,y,1.34,[0,-1,.19]))
  const {block,front:label,type,top,tint}=f
  const enamel=tint([.523,.516,.465]),frameColor=tint(airlineColors[scheme].ink)
  const blue=tint([[.028,.091,.192],[.221,.054,.037],[.035,.119,.099]][scheme])
  const phosphor=[.264,.63,.413]
  block(0,0,.001,.647,.571,.091,rubber)
  block(0,.026,.092,.717,.597,1.734,enamel,481,.026)
  block(0,.017,1.693,.764,.609,.194,frameColor,481,.019)
  label(0,-.291,1.709,.721,.153,[.537,.556,.459],21)
  type('Flight Information',[0,-.293,1.786],.053,blue,.623)
  block(0,-.238,1.117,.701,.121,.537,blue,481,.026)
  block(0,-.301,1.194,.543,.032,.388,rubber,485,.011)
  label(0,-.319,1.222,.473,.331,[.059,.097,.083],483)
  type('DEPARTURES',[0,-.321,1.503],.028,phosphor,.367)
  label(0,-.321,1.476,.411,.003,phosphor,21)
  for(let i=0;i<5;i++){
    type(['PARIS','LONDON','AMSTERDAM','PRAGUE','MADRID'][i],[-.077,-.321,1.442-i*.039],
      .016,i===2?[.821,.561,.087]:phosphor,.184)
    type('11 47   '+gate,[.134,-.321,1.442-i*.039],.017,phosphor,.147)
  }
  // Splayed console and row of coloured selection keys. A perforated
  // grille and return slot are let into the hinged lower access panel.
  block(0,-.261,.867,.72,.258,.167,blue,481,.016)
  label(0,-.394,.913,.194,.034,rubber,20)
  label(0,-.395,.928,.166,.008,steel,480)
  for(let j=0;j<2;j++)for(let i=0;i<8;i++){
    const u=(i-3.5)*.064
    const v=-.301-j*.052
    block(u,v,1.03,.053,.041,.016,i===7?[.469,.169,.028]:enamel)
    api.letter(String(1+i+j*8).padStart(2,'0'),f.point([u,v,1.047]),[0,0,1],.012,rubber,.038,
      {emissive:true,up:f.axis([0,1,0])})
  }
  label(0,-.276,.259,.602,.524,frameColor)
  label(0,-.278,.267,.591,.506,enamel)
  for(let i=0;i<7;i++)label(0,-.28,.323+i*.016,.417,.007,frameColor,20)
  label(.253,-.28,.703,.021,.022,steel,480)
  for(const s of [-1,1])block(s*.343,-.257,.861,.031,.288,.208,frameColor)
  top(0,0,.003,1.282,1.086,rubber,15)
}

// A small pressed-metal fork on each swivel. The roll of the tyre
// rests at the datum of the floor, with a bright hub on both sides.
function caster(f,x,y){
  const {block,tube,top}=f
  const r=.066
  tube([x-.018,y,r],[x+.018,y,r],r,rubber,485,12)
  for(const d of [-1,1]){
    const a=x+d*.018
    tube([a,y,r],[a+d*.004,y,r],.037,steel,498,9)
    block(x+d*.026,y,.038,.011,.06,.113,stainless,480)
    block(x+d*.032,y,.057,.009,.023,.021,painted)
  }
  block(x,y,.144,.069,.083,.012,steel)
  tube([x,y,.153],[x,y,.193],.019,steel,498,8)
  top(x,y,.002,.171,.221,rubber,15)
}

function handLuggage(api,f,x,y,z,w,h,d,c){
  const {axis,tint,block,tube}=f
  const p=([u,v,k])=>f.point([x+u,y+v,z+k])
  const W=w/2,H=h/2,D=d/2
  mould(api,p,axis,[
    [W-.018,H-.018,.034,-D,-1],
    [W,H,.048,-D+.024,-.15],
    [W,H,.048,D-.024,.15],
    [W-.018,H-.018,.034,D,1]
  ],tint(c),488,4)
  mould(api,p,axis,[[W+.002,H+.002,.049,-.009,0],[W+.002,H+.002,.049,.009,0]],steel,498)
  for(const s of [-1,1]){
    const u=x+s*.066
    block(u,y,z+H-.003,.016,.024,.044,painted,481)
    block(x+s*W*.713,y,z+H,.067,.03,.008,steel,480)
  }
  tube([x-.074,y,z+H+.037],[x+.074,y,z+H+.037],.009,rubber,485)
}

function trolley(api,x,y,angle,scheme,profile){
  const f=frame(api,x,y,0,angle,api.light(x,y,.62,[0,0,1]))
  const {tube,block}=f
  const metal=f.tint(stainless),grip=f.tint([.075,.082,.084])
  const bar=(a,b,r=.014)=>tube(a,b,r,metal,498,7)
  const edge=.264
  contactPatch(api,f.point,0,0,.002,1.189,1.576,.294,.041)
  for(const s of [-1,1]){
    for(const k of [-1,1])caster(f,s*.238,k*.34)
    const u=edge*s
    const path=[[u,-.49,.239],[u,-.448,.187],[u,.368,.187],[u,.39,.244],[u,.221,.728],[u,.249,.824],[u,.406,.979],[u,.454,1.002]]
    for(let i=1;i<path.length;i++)bar(path[i-1],path[i])
    bar([u,.002,.188],[u,.174,.652],.011)
    for(const v of [.053,.318])bar([u,v,.673],[u,v,.831],.007)
  }
  for(const h of [.672,.831])for(const v of [.053,.318])
    bar([-edge,v,h],[edge,v,h],.009)
  for(const h of [.672,.831])for(const s of [-1,1])
    bar([s*edge,.053,h],[s*edge,.318,h],.009)
  for(let i=-6;i<=6;i++){
    const u=i*.0395
    for(const v of [.053,.318])bar([u,v,.672],[u,v,.831],.0025)
  }
  for(const v of [-.49,.374])bar([-edge,v,v<0?.239:.187],[edge,v,v<0?.239:.187])
  for(let i=-4;i<=4;i++)bar([i*.054,-.459,.185],[i*.054,.37,.185],.009)
  block(0,.185,.659,.526,.266,.018,grip)
  tube([-.277,.454,1.002],[.277,.454,1.002],.019,grip,485,10)
  for(const k of [-1,1])block(.276*k,.454,.985,.016,.037,.036,steel,480)
  const at=f.point([0,-.285,.193])
  valise(api,...at,angle,scheme)
  handLuggage(api,f,0,-.034,.4115,.527,.431,.184,[.046,.102,.136])
  if(profile.clutter>.36)handLuggage(api,f,.003,.187,.817,.383,.276,.153,[.273,.04,.021])
  if(profile.clutter>.71)handLuggage(api,f,.016,.175,.3845,.404,.377,.161,[.13,.124,.091])
}

function stanchions(api,x,y,Y,color){
  const f=frame(api,x,0,0,0,[1,1,1])
  for(const v of [y,Y]){
    f.top(0,v,.0019,.629,.584,rubber,15)
    f.tube([0,v,.004],[0,v,.024],.158,rubber,485,17)
    f.tube([0,v,.023],[0,v,.041],.151,steel,498,17)
    // Flat cap divided into radial wedges. The shaft and its flange
    // cover the centre, so no triangle collapses at the axis.
    let prev
    for(let j=0;j<=16;j++){
      const a=j*Math.PI/8,u=Math.cos(a),r=Math.sin(a)
      const k=api.vert([x+.151*u,v+.151*r,.041],[u*.222,r*.222,.958],498,0,0,steel)
      api.vert([x+.041*u,v+.041*r,.062],[u*.222,r*.222,.958],498,1,0,steel)
      if(j)api.quad(prev,prev+1,k,k+1)
      prev=k
    }
    f.tube([0,v,.059],[0,v,.098],.044,steel,498)
    f.tube([0,v,.096],[0,v,.927],.026,stainless,498,9)
    // Black nylon head with a stainless rim. The belt disappears
    // through a slot under the lip and terminates in a clip.
    const facing=v===y?1:-1
    f.tube([0,v,.906],[0,v,.925],.041,steel,498,12)
    f.tube([0,v,.924],[0,v,1.034],.046,[.023,.025,.027],485,12)
    f.tube([0,v,1.026],[0,v,1.033],.047,stainless,498,12)
    f.block(0,v+facing*.043,.944,.021,.014,.064,rubber,485)
    f.block(0,v+facing*.052,.949,.009,.014,.056,painted,481)
    let top
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6
      const k=api.vert([x+.046*Math.cos(a),v+.046*Math.sin(a),1.034],[0,0,1],485,.5,.5,rubber)
      if(!j)top=k
    }
    for(let j=0;j<5;j++)api.quad(top+j,top+j+1,top+11-j,top+10-j)
    f.top(0,v,1.035,.037,.012,steel,480)
  }
  for(let i=0;i<10;i++){
    const drop=j=>.953-.053*Math.sin(j*Math.PI/10)
    const v=y+(Y-y)*i/10,along=[0,(Y-y)/10,drop(i+1)-drop(i)]
    f.face([0,v,drop(i)],along,[0,0,.047],[1,0,0],color,30)
    f.face([-.001,v,drop(i)+.047],along,[.002,0,0],[0,0,1],steel,30)
  }
}

// A ticket office against the outer return, preserving the box fascia
// and brushed plinth of the older terminal. The serving shelf is just
// wide enough for a paper wallet laid out flat. Individual aluminium
// laths disappear behind the canopy at the head of the blind.
function travelBay(api,x,width,scheme,profile,second){
  const f=frame(api,x,18.127,0,0,api.light(x,17.625,1.403,[0,-1,.27]))
  const {type,block,front:label,face,tint,point}=f
  const w=width,W=w/2,d=-.522
  const walnut=tint(airlineColors[scheme].wood),paint=tint(airlineColors[scheme].shell)
  const blue=tint([.027,.041,.067]),bright=[1.11,1.069,.887]
  const louvre=tint([.272,.294,.294]),crest=tint([.448,.466,.437])
  block(0,0,.006,w-.089,1.351,.121,rubber,485)
  block(0,.026,.097,w,1.37,.761,walnut,482)
  block(0,.018,.104,w+.012,1.382,.149,steel,480)
  block(0,.015,.831,w+.026,1.41,.181,paint)
  block(0,-.001,1.01,w+.066,1.413,.048,steel,480)
  block(0,.67,1.043,w-.031,.043,1.242,blue)
  for(const s of [-1,1]){
    const a=s*(W-.044)
    block(a,.061,1.057,.083,1.224,1.306,walnut,482)
    block(a,-.563,1.057,.097,.083,1.158,steel,480)
    block(a,-.611,1.057,.031,.019,1.158,blue)
  }
  block(0,0,2.184,w+.086,1.347,.152,paint)
  block(0,.008,2.27,w+.094,1.368,.231,blue)
  block(0,-.002,2.481,w+.107,1.411,.033,steel,480)
  for(const s of [-1,1]){
    const u=s*W*.48
    block(u,0,2.503,.049,.043,.249,steel,480)
    block(u,0,2.71,.123,.102,.049,paint)
  }
  face([-W+.099,-.616,2.182],[w-.198,0,0],[0,.376,0],[0,0,-1],bright,21)
  label(0,-.686,2.206,w+.08,.042,bright,21)
  type('TRANSIT HOTEL',[0,-.687,2.384],.113,bright,w-.174,{font:'serif',tracking:.133})
  // In some runs, a few more laths have been wound into the drum
  // on the other side. Direct seeks reproduce this gap exactly.
  const count=21-(profile.weirdness>.51?(second?6:1):0)
  for(let i=0;i<count;i++){
    const z=2.19-(i+1)*.051
    label(0,d,z,w-.132,.051,blue,20)
    face([-W+.067,d-.004,z+.003],[w-.134,0,0],[0,-.007,.036],[0,-.981,-.191],louvre,480)
    face([-W+.067,d-.011,z+.039],[w-.134,0,0],[0,.007,.01],[0,-.819,.574],crest,480)
  }
  const sill=2.19-count*.051
  block(0,d,sill-.049,w-.13,.041,.048,rubber,485)
  block(0,d-.002,sill-.041,w-.125,.054,.041,steel,480)
  // A return card with the same time as the departure board.
  label(0,d-.064,sill+.241,.682,.381,blue)
  label(0,d-.067,sill+.249,.664,.365,paint)
  type('Reservations',[0,d-.07,sill+.52],.049,blue,.56,{font:'serif'})
  type('Back at 11:47',[0,d-.07,sill+.372],.059,blue,.513,{font:'regular'})
  for(const s of [-1,1])block(s*.292,d-.069,sill+.579,.013,.008,.013,steel,480)
  for(let i=0;i<5;i++){
    const u=i*.103-.205,k=1.062
    block(u,.601,k,.097,.043,.296,walnut,482)
    label(u,.576,k+.018,.081,.242,i===1?louvre:blue)
  }
  contactPatch(api,point,0,0,.0026,w+.71,2.097,.316,.231)
}

export function amenityBay(api,A,B,dir,custom,profile,second){
  const {scheme,baggageCart,gate,booth}=custom
  const side=v=>A-dir*v
  if(booth)travelBay(api,side(6.397+booth*.5),booth,scheme,profile,second)
  publicPhone(api,side(4.43),18.866,0,0,-1,{type:scheme===1?'dial':'shelf',legend:'Coins & Cards',detail:0})
  information(api,side(2.959),18.357,-dir*.153,scheme,gate)
  poster(api,0,B+dir*3.514,18.837,1.166,0,.498)
  poster(api,2,side(5.637),18.839,1.013,0,.518)
  poster(api,1,side(3.77),15.679,.842,-dir*.299,.647,true)
  const belt=airlineColors[scheme].skin.map(v=>v*.747)
  for(const s of [-1,1])stanchions(api,B+s*1.425,17.356,18.434,belt)
  if(baggageCart)trolley(api,side(2.59),15.473,-dir*(.144+.464*profile.disorder),scheme,profile)
}
