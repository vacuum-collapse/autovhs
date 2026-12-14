// The fittings are placed in local coordinates at a surveyed shop or
// island. Only the moving assembly receives a time slot. Static panels,
// aperture seals and frames remain in the ray and contact passes.
import {rideBody,rideCab,ridePrice,rideGrille} from './turner.js'
import {lightbox} from './mall-lightbox.js'
import {pottedPlant} from './plants.js'
import {centrePoint,across} from './promenade.js'

const {PI,min,max,abs,sin,cos,hypot,round,atan2}=Math
const TAU=2*PI,sides=[-1,1]
const front=[0,-1,0],up=[0,0,1],down=[0,0,-1]
const black=[.009,.008,.009],red=[.526,.018,.009],amber=[.973,.47,.057]
const dye=(color,t)=>color.map(v=>v*t)
const sat=(u)=>max(0,min(1,u))
const mix=(x,y,t)=>x+(y-x)*t

function plate(g,w,h,top,face){
  const p=g.palette,r=w/2,u=(w-top)/2
  for(const k of sides){
    const x=k*(r-u/2)
    g.panel(x,.003,h/2,u,h,face,322,.474,
      (_,x,y)=>.42+.58*min(1,x*8,(1-x)*8,y*12,(1-y)*12))
    g.block(x,-.018,.116,u,.058,.232,p.slate,322)
    g.block(x,-.027,.239,u,.039,.017,p.bronze,330)
    g.block(k*(r-.05),-.008,h/2,.095,.089,h,p.pier,322)
    g.block(k*(r-.118),-.011,h/2,.026,.067,h,p.trim,322)
  }
}

function button(q,x,y,z,width,symbol,lit=false){
  const p=q.palette
  q.block(x,y,z,width,.027,width,p.zinc,696,.005)
  q.card(x,y-.014,z,width-.006,width-.006,p.iron,331)
  q.block(x,y-.017,z,width-.013,.012,width-.013,p.ivory,20,.003,
    lit?[1.326,.714,.181]:null)
  q.label(symbol,x,y-.024,z,width*.409,black,width*.673)
}

function upDown(q,x,y,z,d,m,L){
  const a=[x-.038,y,z-.025*d],b=[x+.038,y,z-.025*d],c=[x,y,z+.035*d]
  q.surface(a,b,c,c,front,m,q.palette.paper,1,null,null,L)
}
function indicator(q,mark){
  const p=q.palette
  q.block(0,.028,0,.481,.062,.197,p.trim,696,.009)
  q.card(0,-.007,0,.441,.154,p.ink,20)
  q.glaze(0,-.013,0,.412,.153,329)
  for(const k of sides){
    upDown(q,k*.134,-.008,0,-k,21,k>0?[1.116,.152,.012]:[.052,.049,.043])
    q.screw(k*.216,-.011,.062)
    q.screw(k*.216,-.011,-.062)
  }
  // One of three incandescent legends lights behind the smoked plastic.
  const strokes=[[-.027,.026,.008,.042],[.027,.026,.008,.042],
    [-.027,-.026,.008,.042],[.027,-.026,.008,.042],
    [0,.052,.045,.009],[0,-.052,.045,.009],[0,0,.045,.009]]
  for(const [i,[x,z,w,h]] of strokes.entries()){
    q.surface([x-w/2,-.01,z-h/2],[x+w/2,-.01,z-h/2],
      [x-w/2,-.01,z+h/2],[x+w/2,-.01,z+h/2],front,689,p.paper,1,null,
      ()=>[i,mark/96],[1.271,.226,.059])
  }
}

export function landing(g,w,h,mark){
  const p=g.palette,plinth=g.c.styleIndex%2?p.granite:p.slate
  plate(g,w,h,1.854,plinth)
  g.panel(0,.002,(2.405+h)*.5,1.854,h-2.405,plinth,322,.39)
  g.block(0,-.024,h-.151,w,.113,.303,p.pier,322)
  const gate=g.rel(0,.014,0)
  for(const k of sides){
    const q=gate.rel(k*.827,0,0)
    q.block(0,.057,1.211,.209,.194,2.426,p.stainless,696,.007)
    q.block(k*.116,-.032,1.222,.048,.095,2.446,p.granite,322,.006)
    q.block(-k*.091,.156,1.108,.039,.177,2.216,p.iron,696)
    q.block(-k*.103,.243,1.108,.034,.049,2.216,p.rubber,331)
    q.block(k*.081,-.051,1.207,.011,.02,2.414,p.bronze,330)
    q.block(0,-.054,2.007,.102,.018,.141,p.iron,20,.004)
    q.label('G',0,-.066,2.009,.087,p.ivory,.082)
    q.screw(0,-.065,2.063)
  }
  gate.block(0,.061,2.322,1.683,.187,.241,p.stainless,696,.005)
  gate.block(0,.039,2.449,1.933,.167,.064,p.granite,322,.006)
  gate.block(0,.157,2.196,1.522,.205,.048,p.iron,696)
  gate.block(0,.238,2.169,1.478,.094,.066,p.rubber,331)
  gate.block(0,.183,.002,1.639,.472,.014,p.trim,696)
  for(let i=0;i<18;i++)gate.rect(0,.179+(i-8.5)*.021,.0098,1.541,.005,p.iron,331)
  gate.rect(0,.021,.011,.216,.072,p.ink,20)
  gate.label('HARTREY',0,.02,.012,.042,p.paper,.194,{normal:up,top:[0,1,0]})

  // Sliding leaves sit behind the fixed stop beads and the brush seal.
  for(const k of sides){
    const q=gate.rel(k*.388,.283,0)
    const gap=.384
    g.api.articulate(()=>{
      q.block(0,0,1.09,.77,.053,2.159,p.stainless,685,.005)
      q.block(-k*gap,-.001,1.087,.008,.056,2.152,p.rubber,685)
      q.block(-k*(gap-.019),-.026,1.093,.008,.006,2.144,p.zinc,685)
      q.block(0,-.029,.095,.767,.008,.147,p.trim,685)
      q.card(0,-.033,.173,.763,.006,p.zinc,685)
      q.card(0,-.034,.023,.765,.012,p.iron,685)
    },(v,i)=>{
      v[i+7]=k*cos(g.a)
      v[i+8]=mark/24-k*sin(g.a)
    })
  }
  const sill=gate.rel(0,.34)
  for(const k of sides){
    const q=sill.rel(k*1.038,.851,0,k*PI*.5)
    q.panel(0,0,1.173,1.771,2.347,p.cherry,333,.227,
      (_,u,v)=>.577+.423*min(1,9*u,9*v,9*(1-u),9*(1-v)))
    q.block(0,-.027,.091,1.764,.06,.182,p.stainless,696)
    q.rod([-.831,-.094,.954],[.831,-.094,.954],.031,p.brass,330,12)
    for(const j of sides)q.rod([j*.789,-.097,.954],[j*.789,-.006,.954],.023,p.zinc,330,7)
    for(const x of [-.483,.032,.516])q.card(x,-.008,1.18,.009,2.312,p.iron,696)
    q.block(0,-.018,2.262,1.748,.057,.124,p.stainless,696)
    // The short steel return conceals the door pocket.
    gate.block(k*.887,.341,1.11,.304,.038,2.227,p.stainless,696)
    if(k>0){
      const u=q.rel(.643,-.016,0)
      u.block(0,-.018,1.329,.193,.038,1.459,p.zinc,696)
      for(let j=0;j<4;j++)button(u,0,-.043,1.096+j*.096,.067,String(j||'G'),j===0)
    }
  }
  const rear=gate.rel(0,2.058)
  rear.panel(0,.031,1.136,2.082,2.272,p.cherry,333,.249)
  rear.block(0,.014,1.504,1.895,.011,.815,p.nickel,330)
  rear.glaze(0,0,1.504,1.858,.778,329)
  for(const k of sides){
    rear.block(k*.943,.003,1.503,.028,.024,.828,p.brass,330)
    rear.block(0,.003,1.504+k*.397,1.896,.024,.019,p.brass,330)
    rear.block(k*.623,.017,.552,.009,.031,1.098,p.iron,330)
    rear.rod([k*.921,-.061,.954],[k*.921,.02,.954],.023,p.zinc,330,9)
  }
  rear.rod([-.921,-.061,.954],[.921,-.061,.954],.034,p.brass,330,13)
  rear.block(0,.002,.091,2.082,.071,.182,p.zinc,696)
  rear.block(0,.011,2.029,.551,.04,.113,p.ivory,20)
  rear.label('CAPACITY   13 PERSONS',0,-.012,2.031,.034,p.ink,.471)
  gate.slab(0,1.179,.013,2.074,1.821,p.trim,322,.188,
    (_,u,v)=>.385+.615*min(1,u*7,(1-u)*7,v*7,(1-v)*7))
  gate.slab(0,1.179,2.251,2.074,1.841,p.pier,321,.454,null,down)
  for(const k of sides){
    gate.block(k*.577,1.245,2.239,.398,1.273,.071,p.stainless,696)
    gate.block(k*.577,1.245,2.193,.342,1.199,.023,p.paper,21,0,[1.34,1.303,1.194])
  }

  indicator(g.rel(0,-.042,2.744),mark)
  const panel=g.rel(-1.152,-.041)
  panel.block(0,0,1.211,.216,.046,.948,p.stainless,696,.008)
  panel.block(0,-.024,1.391,.166,.007,.256,p.ink,331)
  upDown(panel,0,-.029,1.419,1,21,[.036,.761,.247])
  panel.label('G',0,-.032,1.326,.071,p.ivory,.135)
  button(panel,0,-.029,1.029,.089,'1',true)
  panel.disc(0,-.039,.836,.026,p.zinc,330,19)
  panel.card(0,-.043,.834,.024,.004,p.iron,331)
  for(const k of sides)for(const j of sides)panel.screw(.081*k,-.025,1.211+.433*j,.0063)

  const words=g.rel(1.218,-.044)
  words.block(0,0,1.487,.419,.042,.506,p.ivory,20,.004)
  words.card(0,-.023,1.655,.402,.132,red)
  words.label('FIRE',0,-.024,1.655,.073,p.paper,.352)
  words.label('Do not use lift',0,-.023,1.508,.046,p.ink,.371)
  words.label('in case of fire',0,-.023,1.437,.046,p.ink,.371)
  words.label('Use stairs',0,-.023,1.319,.046,p.ink,.371)
  for(const k of sides)for(const j of sides)words.screw(.188*k,-.024,1.487+.231*j,.0047)
  const board=g.rel(0,-.066,3.124)
  board.block(0,0,0,min(w-.144,3.727),.136,.302,p.paint,321)
  board.label('Lift to car park',0,-.069,.003,.166,p.ivory,2.987,{font:'regular'})
}

// Empty school shoes stay on the floor when the grille judders upwards.
// The straps return under a riveted buckle, independent of the sole.
function shoe(g){
  const p=g.palette,r=g.rel(0,0,.002)
  const sections=[[-.115,.003,.014,.028],[-.109,.021,.011,.036],[-.092,.036,.006,.043],
    [-.061,.043,.004,.046],[-.024,.039,.004,.049],[.006,.032,.006,.053],
    [.043,.031,.011,.067],[.067,.031,.007,.077],[.089,.024,.004,.081],[.102,.003,.004,.076]]
  for(let i=0;i<sections.length;i++){
    const [y,w,z,h]=sections[i]
    const open=y>.005&&y<.098
    const rail=[[-1,0],[-1,.114],[-.962,.224],[-.935,.517],[-.764,.869],[-.528,.966],
      [0,1],[.528,.966],[.764,.869],[.935,.517],[.962,.224],[1,.114],[1,0]]
    for(const [j,[u,v]] of rail.entries()){
      const n=[u,0,max(-.08,v-.365)],d=hypot(...n)||.1
      const k=open&&j>4&&j<8
      const id=r.vertex([w*u,y,mix(z,h,k?v-.201:v)],n.map(x=>x/d),
        k||j<3||j>9?331:698,j/12,i/9,k?p.ink:j<3||j>9?p.rubber:red)
      if(i&&j)r.api.quad(id-14,id-13,id-1,id)
    }
  }
  g.block(0,.026,.057,.058,.018,.009,red,698,.003)
  g.block(.022,.026,.062,.016,.019,.004,p.brass,330,.001)
  g.block(.022,.026,.064,.012,.013,.002,p.burgundy,698)
  g.spot(0,0,.005,.209,.386)
}
function blade(g,span,mark){
  const p=g.palette
  g.slab(0,.971,.001,span,1.96,p.cherry,333,.285,(_,u,v)=>.44+.56*min(1,u*7,(1-u)*7,v*8))
  g.slab(0,.489,.004,span-.127,.697,p.trim,322,.19,
    ([x,y])=>.47+.53*sat((hypot(x,y-.458)-.071)/.321))
  g.slab(0,.096,.003,span-.115,.144,p.zinc,696,.428)
  for(const yy of [.046,.066,.081,.109,.131])g.rect(0,yy,.005,span-.127,.005,p.ink,331)
  // The ledge behind the shoes catches a line of colour as the grille
  // rises. Scuffed lids are slightly larger than the cartons below.
  const numbers=['5','6','6½','7','8','9','11']
  for(let i=0;i<7;i++){
    const x=(i-3)*.249
    const box=g.rel(x,.994+.041*sin(i),.004,.012*sin(i*2.813))
    const color=i%3===0?p.navy:i%3===1?p.burgundy:p.oak
    box.spot(0,0,.0013,.413,.493)
    box.block(0,0,.065,.223,.326,.128,color,20)
    box.block(0,0,.127,.234,.336,.037,p.ivory,20)
    box.card(.021,-.166,.066,.153,.056,p.paper,20)
    box.label(numbers[i],.073,-.168,.069,.032,p.ink,.031)
    box.label('JUNIOR',-.012,-.168,.068,.017,p.ink,.074)
    if(i===2||i===5){
      const cover=box.rel(0,.024,.146,.039*(i-3))
      cover.block(0,0,.071,.213,.314,.142,p.granite,20)
      cover.block(0,0,.132,.227,.332,.032,color,20)
      cover.card(0,-.159,.062,.123,.049,p.ivory)
    }
  }
  g.panel(0,1.92,1.213,span,2.434,p.iron,321,.738)
  for(const k of sides){
    const q=g.rel(k*(span/2-.022),1.01,0,k*PI*.5)
    q.panel(0,0,1.199,1.881,2.399,p.trim,321,.571)
    q.block(0,-.116,.156,1.852,.221,.313,p.pier,322)
    for(let i=0;i<4;i++){
      const box=q.rel(.199*(i-1.5),-.176,.321)
      box.block(0,0,.073,.161,.313,.141,i%2?p.trim:p.oak,20)
      box.block(0,0,.137,.169,.324,.031,p.cream||p.paper,20)
    }
  }
  for(const k of sides)shoe(g.rel(k*.085,.448+.012*k,.006,-k*.216))
  const card=g.rel(.246,.459,.007,.39)
  card.block(0,0,.017,.101,.052,.033,p.trim,20)
  card.card(0,-.028,.018,.096,.033,p.ivory)
  card.label('£ 11.99',0,-.029,.017,.016,p.ink,.083)
  const v=mark/96
  // At grazing angles a warm patch appears exactly under the moving
  // shutter, then falls away to the same unaltered terrazzo.
  const A=g.vertex([-span/2,-.726,.006],up,691,0,v*4,p.white,1,p.white)
  g.vertex([span/2,-.726,.006],up,691,1,v*4,p.white,1,p.white)
  g.vertex([-span/2,.116,.006],up,691,0,v*4+1,p.white,1,p.white)
  const D=g.vertex([span/2,.116,.006],up,691,1,v*4+1,p.white,1,p.white)
  g.api.decal(A,A+1,A+2,D)
}

export function shortHours(g,w,h,mark){
  const p=g.palette,scene=mark!=null
  const gap=max(1.37,w-.728)
  plate(g,w,h,gap,p.pier)
  g.panel(0,.048,(2.501+h)/2,gap,h-2.501,p.wall,321,.617)
  if(scene)blade(g,gap,mark)
  else g.slab(0,.116,.001,gap,.24,p.slate,322,.638)
  const build=()=>{
    g.panel(0,.136,1.271,gap,2.542,scene?p.zinc:p.trim,scene?686:328,.411,
      (_,u,v)=>.477+.523*min(1,u*9,v*9,(1-u)*9,(1-v)*9))
    g.block(0,.111,.063,gap-.057,.079,.087,p.iron,scene?690:330,.006)
    g.block(0,.132,.013,gap-.042,.068,.025,p.rubber,scene?690:331)
    g.block(0,.068,.079,gap-.064,.008,.019,p.stainless,scene?690:330)
    for(const k of sides){
      const x=k*(gap/2-.176)
      g.disc(x,.059,.054,.019,p.brass,scene?690:330,12)
      g.card(x,.056,.055,.021,.004,p.rubber,scene?690:331)
    }
  }
  if(scene)g.api.articulate(build,(v,i)=>{
    v[i+7]=0;v[i+8]=mark/24
  })
  else build()
  for(const k of sides){
    const x=k*(gap/2-.033)
    g.block(x,.086,1.257,.076,.184,2.516,p.iron,330,.003)
    g.block(x,-.014,1.257,.052,.021,2.511,p.stainless,696)
    g.block(x,.027,.093,.132,.14,.181,p.bronze,330)
    g.block(x-k*.069,.115,1.261,.017,.038,2.517,p.rubber,331)
    for(let j=0;j<7;j++)g.screw(x,-.026,.218+.341*j,.005)
  }
  g.block(0,.124,2.516,gap+.122,.322,.161,p.trim,696)
  g.block(0,.067,2.951,w-.23,.397,.679,p.iron,330)
  g.block(0,-.118,2.951,w-.261,.063,.636,scene?p.burgundy:p.paint,20)
  if(scene){
    lightbox(g,'shoes',0,-.152,2.953,min(4.182,w-.38),.578)
    const board=g.rel(-gap/2-.171,-.061,1.341)
    board.block(0,0,0,.227,.019,.308,p.pier,20)
    board.card(0,-.012,0,.215,.297,p.paper)
    board.card(0,-.013,.09,.207,.066,p.burgundy)
    board.label('NOTICE',0,-.014,.092,.032,p.ivory,.186)
    board.label('Wednesday',0,-.014,.016,.023,p.ink,.193)
    board.label('Early closing',0,-.014,-.027,.023,p.ink,.193)
    board.label('1 pm',0,-.014,-.09,.034,p.burgundy,.193)
  }else{
    for(const k of sides)g.card(0,-.154,2.943+k*.122,w-.522,.015,p.zinc,330)
    lightbox(g,'toLet',0,.126,1.567,.571,.377)
  }
}

function circularSeat(g,t){
  const p=g.palette,q=g.frame(t.x,t.y,0,t.facing)
  const n=24
  // Brushed conical liner, return under the walnut seat and a stone
  // ring at the foot. Every board sits on a short radial bracket.
  q.lathe(0,0,0,[[.651,.002],[.656,.055],[.611,.119],[.598,.132],
    [.596,.239],[.78,.347],[.931,.393]],p.zinc,696,n)
  q.lathe(0,0,0,[[.652,.427],[.581,.469],[.562,.493],[.432,.994],
    [.437,1.02],[.521,1.033],[.532,1.083],[.491,1.128],[.43,1.138],
    [.401,1.112],[.397,.962]],p.stainless,696,n)
  q.lathe(0,0,0,[[0,.96],[.412,.961]],p.iron,331,n)
  for(let i=0;i<n;i++){
    const a=TAU*i/n
    const s=q.rel(0,0,0,a)
    const w=2*PI/n
    const A=[-.639*w/2,.657,.437],B=[.639*w/2,.657,.437]
    const C=[-1.069*w/2,1.091,.437],D=[1.069*w/2,1.091,.437]
    const top=dye(i%3?p.oak:p.walnut,.846+.105*sin(i*1.583))
    s.surface(A,B,C,D,up,333,top,.334)
    const E=[C[0],C[1],.389],F=[D[0],D[1],.389]
    s.surface(E,F,C,D,[0,1,0],333,top,.477)
    for(const x of [-.068,.068])s.rect(x,.998,.439,.009,.009,p.brass,330)
    if(i%3===0)s.block(0,.798,.377,.074,.411,.031,p.bronze,330)
  }
  q.spot(0,0,.006,3.126,3.126)
  if(g.profile.density>.118)pottedPlant(g.api,t.x,t.y,.817,{kind:'palm',seed:g.profile.seed,
    scale:.773,light:1.034,occlusion:.27,detail:1})
}

export function centrePiece(g,t){
  if(t.feature==='bench')circularSeat(g,t)
  if(t.feature==='townClock')townClock(g,t)
  if(t.feature==='directory')directory(g,t)
  if(t.feature==='lastBus')lastBus(g,t)
}

function attachArm(q,mark,index,draw){
  const turn=round(q.a*512),X=cos(q.a),Y=-sin(q.a)
  q.api.articulate(draw,(v,i)=>{
    const u=(v[i]-q.X)*X+(v[i+1]-q.Y)*Y
    v[i+6]=687
    v[i+7]=(mark/24+index)*8+u
    v[i+8]=4*turn+v[i+2]-q.Z
  })
}
function dial(q,t,R){
  const p=q.palette
  const rim=R-.112
  q.disc(0,.006,0,rim+.021,p.ivory,20,64)
  for(let i=0;i<60;i++){
    const a=TAU*i/60,x=sin(a),z=cos(a)
    const length=i%5===0?.066:.029
    q.rod([x*(rim-.029),-.006,z*(rim-.029)],[x*(rim-.029-length),-.006,z*(rim-.029-length)],
      i%5===0?.0077:.003,p.iron,20,5)
    if(i%5===0){
      q.label(String(i/5||12),x*(rim-.147),-.009,z*(rim-.147),
        i%15===0?.099:.074,p.ink,.163,{font:'regular'})
    }
  }
  q.label('HARTREY',0,-.007,.161,.032,p.ink,.367,{font:'serif',tracking:.189})
  q.label('ELECTRIC',0,-.009,.113,.021,p.paint,.263,{font:'regular',tracking:.12})
  const hand=(index,phase,reach,back,width,tint)=>{
    const T=sin(phase),U=cos(phase),y=-.022-index*.018
    attachArm(q,t.mark,index,()=>{
      const point=(d,l)=>[d*T+l*U,y,d*U-l*T]
      q.surface(point(-back,-width),point(-back,width),point(reach,-width*.33),point(reach,width*.33),
        front,687,tint,1)
      if(index===2){
        q.disc(-T*back,y-.001,-U*back,.024,tint,687,14)
      }else q.rod([0,y,0],point(reach,0),width*.484,tint,687,6)
    })
  }
  hand(0,TAU*10.36/12,rim*.596,.082,.026,p.navy)
  hand(1,TAU*21/60,rim*.823,.113,.017,p.navy)
  hand(2,TAU*41/60,rim*.948,.163,.0065,red)
  q.disc(0,-.061,0,.033,p.bronze,330,21)
  q.disc(0,-.066,0,.024,p.brass,330,21)
  q.screw(0,-.068,0,.011)
  // The lens closes the bezel. The minute hand and its counterweight
  // are seen through the same slight bloom on both faces.
  for(let i=0;i<=56;i++){
    const a=TAU*i/56,u=sin(a),v=cos(a)
    q.vertex([u*rim,-.079,v*rim],front,71,.5+.5*u,.5+.5*v,p.white,1,p.white)
    const k=q.vertex([0,-.079,0],front,71,.5,.5,p.white,1,p.white)
    if(i)q.api.decal(k-3,k-2,k-1,k)
  }
}

function townClock(g,t){
  const p=g.palette,r=.673+.093*g.profile.ornament
  const f=g.frame(t.x,t.y,t.clock,t.facing),casework=t.roof===1?p.zinc:p.bronze
  const profile=[[r-.112,-.174,p.iron],[r-.084,-.181,p.nickel],[r-.053,-.174,casework],
    [r-.018,-.143,casework],[r,-.101,casework],[r,.101,casework],[r-.019,.143,casework],
    [r-.053,.174,p.nickel],[r-.084,.181,p.iron],[r-.112,.174,casework]]
  const hue=[p.burgundy,p.evergreen,p.brass,p.navy]
  const n=60
  for(let i=1;i<profile.length;i++){
    const [R,Y,tint]=profile[i-1],[S,Z]=profile[i]
    const normal=1/hypot(R-S,Y-Z)
    for(let j=0;j<=n;j++){
      const a=TAU*j/n,u=sin(a),v=cos(a)
      const N=[u*(Z-Y)*normal,(R-S)*normal,v*(Z-Y)*normal]
      const color=g.profile.ornament>.413&&i>=3&&i<=7?hue[Math.floor(j/5)%4]:tint
      f.vertex([u*R,Y,v*R],N,696,j/n,0,color)
      const k=f.vertex([u*S,Z,v*S],N,696,j/n,1,color)
      if(j)g.api.quad(k-3,k-2,k-1,k)
    }
  }
  for(const k of sides){
    dial(f.rel(0,k*.087,0,k>0?PI:0),t,r)
    const A=[k*.442,0,.443],B=[k*t.sky*.391,0,t.cap+t.pitch*.661-t.clock]
    f.rod(A,B,.013,p.stainless,330,7)
    f.rod(A,A.map((v,i)=>mix(v,B[i],.091)),.029,p.bronze,330,8)
    f.block(k*.46,0,.486,.119,.078,.099,p.zinc,330,.018)
    f.rod([0,.076*k,r-.04],[0,.213*k,t.cap+t.pitch*.921-t.clock],.012,p.iron,330,7)
  }
  const bob=min(t.clock-2.332,1.496)
  attachArm(f,t.mark,3,()=>{
    f.rod([0,0,-r+.096],[0,0,-bob],.026,p.bronze,687,10)
    f.lathe(0,0,-bob,[[0,-.151],[.089,-.121],[.134,-.067],[.152,0],[.134,.063],
      [.092,.119],[0,.153]],p.brass,687,17)
  })
}

// The tenant number, wall of the unit and colours below are looked up
// from this plan, including the two sides of the raised link.
const signNames={
  books:['Day & Page','Orchard Books','Chatsworth'],
  shoes:['Hemmings','Market Shoes','Strides'],
  tv:['Civic Audio','Vision Sound','Videomax'],
  travel:['Sea Air','Sunline Travel','Coast to Coast'],
  gifts:['Sundays','Memento','Occasions'],
  photo:['Colourfast','Express Prints','35mm Centre'],
  music:['Double A','Track One','The Record Box'],
  glasses:['Leigh & Cole','Howard & Bell','The Optical Shop'],
  office:['Penwork','Office World','Pen & Paper'],
  clock:['Key Shop','Tick Tock','The Clock Shop'],
  print:['The Print Room','Copy Express','Printworks']}
// Public services and the shoe concession have their own frontage,
// outside the usual shop generator. Number each of those as well.
export function guideUnits(c){
  const units=c.stores.slice()
  const add=({mark,x,y,a,w})=>{
    if(mark==null)return
    const type=c.stops[mark/96].type
    const label=type==='landingDoors'?'Lift to car park':'Hemmings'
    units.push({x,y,angle:a,w,i:units.length,label})
  }
  for(const t of c.courts)for(const f of t.ports)add(f)
  for(const f of c.spurs)add(f)
  if(c.cross?.event)add({...c.cross,w:5.241,a:0,y:c.high})
  for(const f of c.streets)if(f.event)add({...f,x:f.x+f.wall*f.w/2,a:f.wall*PI/2,w:f.length})
  return units
}
export function tenantName(q){return q.label?q.label:q.vacant?'Unit to let':signNames[q.family][Math.floor((q.signIndex??q.i)/11)%3]}
export function diagramPoint(c,X,Y){
  const k=.993/(c.north+6)
  // Stretch the paper independently for the longest side galleries.
  let edge=17.87
  for(const p of c.spurs)edge=max(edge,abs(p.x-c.centerX)+3.466+abs(cos(p.a))*p.w*.5)
  return [-.314+(X-c.centerX)*min(k,.284/edge),1.351+(Y-(c.north+6)/2)*k]
}

function printedPlan(f,t){
  const p=f.palette,c=f.c
  const units=guideUnits(c)
  const foreground=p.navy,base=[.719,.651,.451]
  const teal=[.071,.317,.312],orchid=[.39,.172,.181],walk=[.824,.657,.281]
  f.card(0,-.013,1.322,1.283,1.524,p.paper)
  f.card(0,-.015,1.986,1.278,.189,p.evergreen)
  lightbox(f,'westcross',-.351,-.017,1.985,.421,.154,null,600)
  f.label('Centre guide',.212,-.018,1.996,.079,p.ivory,.614,{font:'serif'})
  f.card(0,-.016,1.877,1.281,.007,p.bronze)
  f.card(-.31,-.016,1.349,.582,1.034,base)
  const point=([x,y],z)=>{
    const [u,v]=diagramPoint(c,x,y)
    return [u,z,v]
  }
  const polygon=(a,b,c,d,layer,color)=>{
    const y=-.017-layer*.00047
    f.surface(point(a,y),point(b,y),point(c,y),point(d,y),front,20,color,2)
  }
  const path=(a,b,d)=>polygon(across(a,-d),across(a,d),across(b,-d),across(b,d),1,walk)
  for(const arc of c.arcs){
    for(let i=1;i<arc.points.length;i+=3){
      path(arc.points[i-1],arc.points[min(i+2,arc.points.length-1)],arc.w/2)
    }
  }
  for(const q of c.streets)path({x:q.x,y:c.low,a:0},{x:q.x,y:c.high,a:0},q.w/2)
  if(c.cross)path({x:c.cross.left,y:c.cross.y,a:PI/2},{x:c.cross.right,y:c.cross.y,a:PI/2},c.cross.w/2)
  for(const q of c.spurs)path(q,{x:q.startX,y:q.startY,a:q.a},q.w/2)
  for(const [j,l] of c.courts.entries()){
    const data=[l.x,l.y]
    for(const a of l.ports)polygon(data,data,across(a,-a.w/2),across(a,a.w/2),2,walk)
    const [u,v]=diagramPoint(c,l.x,l.y)
    f.label(l.name,u,-.021,v+.055,.014,foreground,.196)
  }
  for(const q of units){
    // A mezzanine lease can be directly above another unit. Print the
    // pair side by side at the same frontage instead of overprinting.
    const pair=units.some(s=>s!==q&&s.x===q.x&&s.y===q.y)
    const r={...q,a:q.angle}
    const [x,y]=across(r,pair?(q.upper?1:-1)*q.w*.25:0)
    const u={x,y,a:q.angle},s=centrePoint(u,u.a,3.446),v={x:s[0],y:s[1],a:u.a}
    const w=q.w*(pair?.25:.5)-.103
    polygon(across(u,-w),across(u,w),across(v,-w),across(v,w),q.upper?3:4,q.upper?orchid:teal)
    const [l,z]=diagramPoint(c,(u.x+v.x)/2,(u.y+v.y)/2)
    f.label(String(q.i+1),l,-.022,z,pair?.011:.013,p.ivory,pair?.026:.053,{font:'regular'})
  }
  for(const [i,l] of c.courts.entries()){
    const here=t===l
    if(!here&&!t.exchange)continue
    const [u,v]=diagramPoint(c,l.x,l.y)
    const x=here?(t.exchange?0:2):1
    f.disc(u,-.024,v,.027,foreground,330,16)
    f.disc(u,-.025,v,.022,p.paper,20,16)
    f.api.articulate(()=>f.disc(u,-.027,v,.016,red,692,12,[1.862,.117,.037]),
      (a,j)=>{a[j+7]=x;a[j+8]=t.mark/96})
    if(here){
      f.card(u,-.024,v-.056,.186,.035,p.burgundy)
      f.label('You are here',u,-.025,v-.056,.018,p.paper,.172,{font:'regular'})
    }
  }
  f.card(.3,-.017,1.814,.587,.068,p.navy)
  f.label('Shops and services',.289,-.019,1.813,.031,p.ivory,.493,{font:'serif'})
  const size=min(.0482,.911/units.length)
  for(const q of units){
    const z=1.735-q.i*size
    f.card(.045,-.018,z,.065,size*.811,q.upper?orchid:teal)
    f.label(String(q.i+1),.045,-.019,z,size*.5,p.ivory,.055)
    f.label(tenantName(q),.323,-.019,z,size*.581,foreground,.424,{font:q.vacant?'regular':'bold'})
    f.card(.303,-.017,z-size*.5,.582,.0013,p.trim)
  }
  f.card(0,-.017,.734,1.202,.003,foreground)
  f.label('Ground floor',-.421,-.02,.779,.028,foreground,.276)
  f.label('Upper level',-.101,-.02,.779,.028,foreground,.276)
  f.card(-.572,-.019,.779,.042,.032,teal)
  f.card(-.236,-.019,.779,.042,.032,orchid)
  f.label('Opening hours',-.446,-.02,.647,.034,p.burgundy,.287)
  f.label('Monday to Saturday   9.00 am to 5.30 pm',.137,-.02,.651,.026,foreground,.839,{font:'regular'})
  f.glaze(0,-.036,1.325,1.276,1.522,329)
}

function directory(g,t){
  const p=g.palette,f=g.frame(t.x,t.y,0,t.facing)
  f.spot(0,0,.005,2.073,1.289)
  f.block(0,0,.046,1.687,.651,.092,p.slate,322,.023)
  f.block(0,0,.111,1.532,.557,.067,p.granite,322,.01)
  f.block(0,0,1.108,1.462,.274,2.084,p.paint,321,.019)
  f.block(0,0,2.135,1.545,.329,.096,p.brass,330,.018)
  for(const k of sides){
    const q=f.rel(0,.141*k,0,k>0?PI:0)
    if(k<0)printedPlan(q,t)
    else{
      q.card(0,-.007,1.324,1.311,1.533,p.pier,321)
      lightbox(q,t.north?'film':'friends',0,-.013,1.317,1.096,1.483)
      q.glaze(0,-.033,1.324,1.154,1.497,329)
    }
    for(const j of sides){
      q.block(j*.669,-.034,1.321,.058,.104,1.607,p.zinc,696,.006)
      q.block(0,-.031,1.321+j*.769,1.365,.101,.034,p.brass,330,.006)
      q.screw(j*.678,-.087,1.32,.006)
      q.screw(j*.678,-.087,2.082,.006)
      q.screw(j*.678,-.087,.566,.006)
      q.block(j*.717,.049,1.106,.054,.106,2.025,p.bronze,330,.009)
    }
    q.label(t.name,0,-.011,.388,.096,p.ivory,1.112,{font:'serif'})
    q.card(0,-.008,.279,1.192,.008,p.brass,330)
    q.block(0,-.094,.521,1.341,.225,.038,p.bronze,330,.006)
  }
}

// The shell is fibre glass over a bolted steel cam box. The nursery
// ride's tyres never bear weight, and the coin return stays stationary
// while the platform rocks. Locations on the blind follow this centre.
function tyre(f){
  const p=f.palette,outer=.155
  const bands=[[-.056,.119,p.ink],[-.046,.151,p.rubber],[.019,.155,p.rubber],
    [.031,.143,p.rubber],[.038,.106,p.ink],[.039,.097,p.stainless],
    [.042,.088,p.nickel],[.032,.081,p.zinc],[.032,.043,p.iron],
    [.054,.038,p.stainless],[.064,.022,p.nickel],[.066,0,p.zinc]]
  const n=20
  for(let i=1;i<bands.length;i++){
    const [y0,r0]=bands[i-1],[y,r,color]=bands[i]
    const u=(y-y0),v=(r-r0),D=1/hypot(u,v)
    for(let j=0;j<=n;j++){
      const a=TAU*j/n,X=sin(a),Z=cos(a)
      const normal=[X*u*D,v*D,Z*u*D]
      f.vertex([X*r0,-y0,Z*r0],normal,i<5?683:684,0,0,color)
      const k=f.vertex([X*r,-y,Z*r],normal,i<5?683:684,0,0,color)
      if(j)f.api.quad(k-3,k-2,k-1,k)
    }
  }
  for(let k=0;k<6;k++){
    const x=sin(TAU*k/6),z=cos(TAU*k/6)
    f.disc(x*.064,-.034,z*.064,.012,p.ink,683,7)
    f.disc(x*.052,-.037,z*.052,.0068,p.nickel,684,6)
  }
  const hood=Array.from({length:13},(_,i)=>{
    const a=PI*i/12
    return [cos(a)*(outer+.018),.044,sin(a)*(outer+.018)]
  })
  f.pipe(hood,.012,p.nickel,684,6)
}

function feedBox(f){
  const p=f.palette
  f.block(0,.01,.231,.131,.142,.417,p.iron,321,.012)
  f.block(0,0,.523,.187,.178,.389,[.069,.132,.197],321,.013)
  f.block(0,-.091,.517,.165,.021,.36,p.stainless,696,.006)
  ridePrice(f)
  f.block(0,-.103,.553,.116,.018,.052,p.zinc,330,.003)
  f.card(0,-.117,.552,.068,.011,black)
  f.card(0,-.104,.503,.133,.029,p.ivory)
  f.label('ONE RIDE',0,-.105,.503,.015,p.ink,.121)
  f.block(.045,-.104,.453,.035,.02,.034,amber,698,.007)
  f.card(-.024,-.104,.461,.068,.042,p.iron)
  f.disc(0,-.104,.398,.014,p.brass,330,12)
  for(const k of sides)for(const d of sides)f.screw(.068*k,-.106,.513+.158*d,.0038)
  f.pipe([[0,.087,.33],[0,.124,.308],[0,.129,.229],[0,.096,.191],[0,.063,.149]],
    .013,p.ink,331,7)
}

// Moving letters retain their original sub-cell UVs. Integer parts of
// the coordinates hold the local depth, turn and encounter number.
function motor(q,t,draw){
  const code=t.mark/96,dir=round(atan2(sin(q.a),cos(q.a))*32/PI)
  const X=sin(q.a),Y=cos(q.a)
  q.api.articulate(draw,(v,i)=>{
    const m=v[i+6],depth=(v[i]-q.X)*X+(v[i+1]-q.Y)*Y
    if(m===129||m===699){
      v[i+6]=m===699?699:688
      v[i+7]+=round(depth*100)
      v[i+8]+=80*code+dir
    }else{
      v[i+6]=m===684||m===43||m===698?684:683
      v[i+7]=depth+(m===698?2:0)
      v[i+8]=code*4+dir/32
    }
  })
}

function lastBus(g,t){
  const f=g.frame(t.x,t.y,0,round(t.facing*32/PI)*PI/32),p=f.palette
  const blue=[.019,.054,.276],fire=[.66,.018,.012],sun=[.941,.503,.028]
  const line=t.north?'8A':'8'
  const destination=g.c.courts[t.north?0:1].name.toUpperCase()
  f.spot(0,0,.004,1.816,2.973)
  f.block(0,0,.049,.867,1.614,.091,p.zinc,696,.026)
  f.block(0,0,.107,1.012,1.757,.105,p.ivory,698,.044)
  f.block(0,0,.158,.921,1.694,.029,p.navy,321,.012)
  f.block(0,.018,.221,.371,.689,.143,p.ink,331,.02)
  f.block(0,-.006,.296,.293,.647,.103,p.stainless,696,.021)
  for(const k of sides){
    const q=f.rel(k*.421,-.016,.174)
    for(let j=0;j<25;j++)for(const d of sides){
      const a=q.rel(d*.021,j*.064-.76,.0009,d*.48)
      a.rect(0,0,0,.033,.016,p.iron,331)
    }
    for(const y of [-.487,.452])f.spot(k*.299,y,.178,.626,.661)
    for(const j of sides)q.disc(0,-.847,.017,.0078,p.nickel,330,9)
    q.block(0,.858,-.051,.119,.012,.044,red,698,.004)
    q.block(0,-.857,-.051,.119,.012,.044,amber,698,.004)
    f.block(k*.365,.669,.03,.096,.111,.06,p.rubber,331)
    f.block(k*.365,-.669,.03,.096,.111,.06,p.rubber,331)
  }
  const post=f.rel(t.travel*.412,.744,.173,-t.travel*.547)
  feedBox(post)
  f.spot(0,0,.176,1.249,2.081)
  const plate=f.rel(0,-.879,.112)
  plate.card(0,0,0,.236,.057,p.nickel,330)
  plate.label('TURNER RIDES',0,-.002,.001,.024,black,.216)
  for(const k of sides)plate.screw(k*.111,-.002,0,.0036)
  motor(f,t,()=>{
    f.block(0,0,.383,.575,1.38,.115,fire,683,.029)
    f.block(0,0,.337,.578,1.326,.051,p.ivory,683,.016)
    f.block(0,-.037,.429,.594,1.247,.05,sun,683,.014)
    f.block(0,-.45,.553,.581,.449,.246,fire,683,.041)
    f.block(0,-.603,.64,.317,.201,.224,fire,683,.058)
    f.block(0,-.421,.751,.571,.213,.194,fire,683,.038)
    f.block(0,-.42,.84,.561,.226,.007,[.275,.017,.007],683,.003)
    f.block(0,-.398,.836,.541,.162,.072,sun,683,.024)
    f.block(0,.513,.678,.587,.369,.517,fire,683,.039)
    f.block(0,.656,.862,.579,.081,.294,fire,683,.031)
    f.block(0,.364,.721,.536,.171,.437,sun,683,.037)
    f.block(0,.189,.606,.539,.274,.193,sun,683,.027)
    f.block(0,.213,.679,.498,.328,.083,blue,683,.033)
    f.block(0,.334,.827,.503,.098,.296,blue,683,.039)
    for(let j=0;j<11;j++)f.rect(0,-.231+.022*j,.455,.561,.007,p.bronze,683)
    for(const k of sides){
      const x=k*.263
      f.block(x,.53,1.102,.062,.243,.594,fire,683,.025)
      f.block(x,-.471,1.084,.062,.116,.586,fire,683,.023)
      f.block(x,.441,.979,.053,.281,.284,fire,683,.021)
      f.block(x,.423,.872,.063,.298,.132,sun,683,.028)
      f.block(k*.276,.127,.483,.049,.207,.061,sun,683,.021)
      f.block(k*.272,.009,.382,.067,.20,.034,p.nickel,684,.011)
      for(const y of [-.487,.452])tyre(f.rel(k*.327,y,.391,-k*PI/2))
    }
    rideCab(f,fire,sun)
    rideGrille(f)
    for(const k of sides){
      f.disc(k*.218,-.679,.617,.019,amber,683,12)
      f.block(k*.218,.697,.664,.066,.023,.104,p.burgundy,683,.01)
    }
    f.rod([-.085,-.364,.855],[-.085,-.249,.968],.021,p.ink,683,9)
    f.pipe(Array.from({length:21},(_,j)=>{
      const a=j*PI/10
      return [-.085+.113*cos(a),-.249+.098*sin(a),.968-.058*sin(a)]
    }),.009,black,683,7)
    for(let j=0;j<3;j++){
      const a=j*TAU/3+.443
      f.rod([-.085,-.249,.968],[-.085+.113*cos(a),-.249+.098*sin(a),.968-.058*sin(a)],.005,p.zinc,684,6)
    }
    f.disc(-.085,-.263,.976,.022,fire,683,14)
    rideBody(f,t,fire,sun,line,destination)
  })
}
