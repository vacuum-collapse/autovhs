// Furniture catalogue, shopping-centre fitout and display cases. Keep
// the civic scale model derived from the same plan as the public route.
import {printUV} from './printing.js'
import {lightbox} from './mall-lightbox.js'

const {abs,sin,cos,PI,atan2,round,floor,max,min,hypot}=Math
const sides=[-1,1]
const front=[0,-1,0],up=[0,0,1],down=[0,0,-1]
const tint=(color,k)=>color.map(v=>v*k)
const tone=[[.182,.272,.209],[.149,.179,.187],[.281,.119,.086]]
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const soften=(x,y)=>.452+.548*min(1,x*8,y*8,(1-x)*8,(1-y)*8)

function seat(g,s){
  const p=g.palette,r=1.032
  const ash=s.style===1?p.walnut:p.oak
  const metal=s.style===2?p.evergreen:p.iron
  g.spot(0,.026,.004,2.966,1.678)
  // Cast brackets share a skewed anchor along the foot of the slats.
  for(const k of sides){
    const x=k*.789,d=g.rel(x,0)
    d.spot(0,0,.005,.451,1.046)
    for(const j of sides){
      const v=d.rel(0,.195*j)
      v.block(0,0,.022,.122,.129,.044,p.zinc,330)
      v.rod([0,0,.032],[0,-j*.059,.379],.034,metal,330,7)
      v.lathe(0,0,.022,[[.048,.001],[.048,.06],[.031,.076]],metal,330,8)
    }
    d.block(0,0,.363,.067,.538,.071,metal,330)
    d.rod([0,.193,.346],[0,.339,.877],.029,metal,330,7)
    d.pipe([[0,-.196,.361],[0,-.226,.558],[0,-.204,.631],
      [0,-.137,.668],[0,.221,.651],[0,.302,.711]],.024,metal,330,7)
    d.block(0,.021,.675,.067,.428,.035,ash,333,.009)
  }
  g.rod([-.789,.013,.32],[.789,.013,.32],.032,p.zinc,330,7)
  const offset=j=>.405+.008*(j-2.27)**2
  for(let i=0;i<5;i++){
    const y=(i-2)*.103,h=offset(i)
    g.block(0,y,h,2*r,.092,.047,tint(ash,.914+.091*sin(i*2.841+s.seed)),333)
    for(const k of sides)g.rect(k*.791,y,h+.024,.017,.017,p.nickel,330)
    g.rod([-r,y-.044,h+.023],[r,y-.044,h+.023],.0042,ash,333,5)
  }
  if(s.style!==0){
    for(let i=0;i<4;i++){
      const y=.197+i*.024,z=.531+i*.101
      g.block(0,y,z,2*r,.042,.092,tint(ash,1-.112*cos(i*2+s.seed)),333)
      for(const k of sides)g.disc(k*.789,y-.023,z,.009,p.nickel,330,7)
      g.card(0,y-.022,z+.041,2*r,.004,tint(p.trim,.87),330)
    }
  }else{
    for(const k of sides)g.rod([-r,.266+k*.025,.716+k*.119],[r,.266+k*.025,.716+k*.119],
      .027,metal,330,8)
  }
}

function bin(g,s){
  const p=g.palette,shell=[p.burgundy,p.evergreen,p.navy][s.style]
  g.spot(0,0,.004,1.229,1.182)
  g.lathe(0,0,0,[[.224,.001],[.252,.039],[.254,.096],[.231,.112],[.238,.561],
    [.249,.569],[.249,.611],[.212,.631]],shell,321,16)
  g.lathe(0,0,0,[[.248,.573],[.253,.578],[.253,.598],[.247,.604]],p.brass,330,16)
  g.lathe(0,0,0,[[.224,.615],[.213,.626],[.189,.604],[.187,.367],[0,.346]],p.ink,331,14)
  g.lathe(0,0,0,[[0,.781],[.266,.787],[.263,.823],[.234,.874],
    [.171,.908],[.103,.913],[.082,.899]],shell,321,16)
  g.lathe(0,0,.892,[[.09,.018],[.082,.022],[.071,-.014],[0,-.024]],p.zinc,696,12)
  for(const k of sides){
    g.block(k*.219,0,.689,.048,.157,.216,shell,321)
    g.screw(k*.221,-.084,.751,.005)
    g.screw(k*.221,-.084,.659,.005)
    const f=g.rel(0,k*.24,0,k>0?PI:0)
    f.block(0,.013,.433,.237,.044,.091,shell,321)
    f.label('Litter',0,-.012,.439,.052,p.ivory,.196,{font:'serif'})
  }
  if(g.profile.clutter>.57){
    g.rod([-.04,-.026,.885],[.018,-.012,.881],.004,p.ivory,20,5)
    g.rod([.013,-.012,.881],[.037,-.004,.881],.004,p.granite,20,5)
  }
}

function stand(g,s){
  const p=g.palette,r=.368,h=1.263
  g.spot(0,.015,.006,1.383,.978)
  for(const k of sides){
    const q=g.rel(k*(r+.036),0,0)
    q.block(0,0,.034,.103,.649,.064,p.zinc,696,.019)
    q.block(0,0,.912,.046,.048,1.798,p.zinc,696,.006)
    q.block(0,0,.226,.069,.083,.237,p.paint,321)
    q.screw(0,-.036,1.741,.007)
  }
  g.block(0,0,h,.769,.086,1.101,p.iron,330)
  g.block(0,0,.684,.839,.133,.079,p.pier,321)
  for(const k of sides){
    const card=g.rel(0,k*.046,h,k>0?PI:0)
    lightbox(card,(s.seed+(k>0?0:1))%2?'film':'friends',0,-.001,0,2*r,1.043)
    card.glaze(0,-.015,0,.743,1.061,329)
  }
  const q=g.rel(0,-.098,.478)
  q.block(0,0,0,.742,.192,.123,p.paint,321)
  q.card(0,-.101,0,.718,.079,p.ivory)
  q.label('Free centre guide',0,-.103,0,.043,p.navy,.659,{font:'regular'})
  for(let i=0;i<5;i++){
    const x=(i-2)*.137
    q.block(x,-.024,.037,.006,.136,.143,p.nickel,330)
    if(i===4||g.profile.clutter<(i===1?.021:.257))continue
    const n=1+floor(19*g.profile.clutter)
    const m=q.rel(x+.071,-.058+n*.001,.144,(i-1)*g.profile.disorder*.073)
    m.block(0,0,0,.119,.002*n,.226,p.ivory,20)
    m.card(0,-n*.001-.002,.029,.114,.157,p.paint,321)
    m.label('GUIDE',0,-n*.001-.003,.067,.019,p.paper,.098)
    m.label('1996',0,-n*.001-.003,.022,.036,p.ivory,.094,{font:'serif'})
  }
}

export function promenadeAmenity(g,s){
  const q=g.frame(s.x,s.y,0,s.a)
  if(s.kind==='seat')seat(q,s)
  if(s.kind==='stand')stand(q,s)
  if(s.kind==='bin')bin(q,s)
}

function postcards(g,w,d,s){
  const p=g.palette,shelf=min(w*.862,2.648)
  const index=(s.seed%5)+2
  g.block(0,d-.281,.538,shelf+.054,.397,1.061,p.pier,322)
  const n=min(11,floor(shelf/.146)),pitch=shelf/n
  for(let row=0;row<4;row++){
    const z=.284+row*.239,y=d-.761+.113*row
    g.block(0,y+.024,z,shelf,.184,.024,p.oak,333)
    g.block(0,y-.074,z+.024,shelf,.037,.059,p.trim,322)
    for(let j=0;j<n;j++){
      if(((row+2)*673+(j+3)*17+s.seed)%11>5+6*g.profile.clutter)continue
      const x=(j-(n-1)/2)*pitch
      const height=.187+.012*cos(j+row*2+s.seed),width=height*.6667
      const count=3+floor(g.profile.clutter*(6+(j*13+s.seed)%12))
      const q=g.rel(x,y-.04,z+.013,(j%4-1.5)*.052*g.profile.disorder)
      const u=width*.5
      q.card(0,-.001,height*.5,width+.005,height+.006,p.paper,20)
      q.surface([-u,-.003,.002],[u,-.003,.002],[-u,-.003,height],[u,-.003,height],front,600,p.white,
        .343,null,(_,a,b)=>printUV('card'+((index+j+3*row)%6),a,1-b))
      q.rect(0,.001*count,height+.002,width+.003,.002*count,p.ivory,20)
      if(j%2===0)q.rel(.5*width,.001*count,0,-PI/2).card(0,0,height*.5,.002*count,height,p.paper)
    }
    for(const v of [.053,.078])g.rod([-shelf/2,y-.067,z+v],[shelf/2,y-.067,z+v],.004,p.brass,330,6)
  }
  g.card(0,d-.013,1.451,shelf,.38,p.paint,321)
  g.label('A little something',0,d-.016,1.461,.149,p.ivory,shelf-.16,{font:'serif'})
  for(const k of sides){
    const q=g.rel(.39*shelf*k,.341,0,k*.117)
    q.block(0,0,.124,.326,.316,.248,k>0?p.wine:p.oak,321,.012)
    q.block(0,0,.237,.344,.342,.071,k>0?p.evergreen:p.navy,321,.008)
    q.card(0,-.172,.153,.047,.236,p.ivory)
    q.rect(0,0,.273,.047,.342,p.ivory)
    q.rect(0,0,.274,.344,.047,p.ivory)
    for(const j of sides)q.pipe([[0,0,.278],[.041*j,-.015,.316],[.092*j,0,.318],[.071*j,.018,.293],[0,0,.279]],
      .012,p.brass,330,6)
  }
}

function displayHiFi(g,w,d,s){
  const p=g.palette,r=min(1.46,w*.4),shell=s.tile%2?p.iron:p.walnut
  g.block(0,d/2,.132,r*2,.677,.261,p.walnut,333)
  g.block(0,d/2,.251,r*2+.051,.701,.047,p.pier,322)
  for(const k of sides){
    const q=g.rel(k*(r-.186),d*.5,0)
    q.spot(0,0,.278,.697,.751)
    q.block(0,0,.741,.376,.386,.933,shell,333,.013)
    q.card(0,-.196,.741,.351,.903,p.ink,321)
    for(const [z,r] of [[.512,.134],[.823,.112],[1.04,.045]]){
      q.disc(0,-.198,z,r,p.iron,331,22)
      q.disc(0,-.201,z,r*.839,p.zinc,330,22)
      q.disc(0,-.203,z,r*.771,p.rubber,331,22)
      q.disc(0,-.207,z,r*.396,p.iron,331,18)
    }
    for(const x of sides)for(const y of sides)q.screw(x*.151,-.198,.738+y*.411,.005)
  }
  for(let i=0;i<4;i++){
    const y=d*.5,z=.331+i*.118,q=g.rel(0,y,z)
    q.block(0,0,0,.461,.366,.113,p.iron,331)
    q.card(0,-.185,0,.453,.104,i===1?p.rubber:p.zinc,330)
    q.card(-.032,-.187,.009,.214,.057,blackPanel,331)
    q.disc(.152,-.187,.011,.036,p.rubber,331,16)
    q.disc(.152,-.192,.011,.028,p.zinc,330,16)
    q.card(-.174,-.188,.013,.037,.017,p.paper,20)
    for(let j=0;j<7;j++)q.card((j-3)*.033-.011,-.189,-.031,.028,.011,p.iron,321)
  }
  g.card(0,d-.017,1.388,r*1.98,.641,p.navy)
  lightbox(g,s.tile%2?'tv':'tvB',0,d-.018,1.426,r*1.938,r*.274)
  const ticket=g.rel(.329,.246,.007,-.191)
  ticket.block(0,0,.113,.336,.081,.226,p.trim,322)
  ticket.card(0,-.042,.115,.319,.208,p.ivory)
  ticket.label('SYSTEM',0,-.043,.164,.043,p.navy,.244)
  ticket.label('£339',0,-.043,.081,.074,p.burgundy,.276)
}
const blackPanel=[.006,.007,.008]

// The planning model is built at the largest scale fitting the cabinet.
// Its lanterns, gallery thicknesses, spur lengths and crossing levels
// come from the surveyed geometry. A separate phenolic strip gives the
// date, including refits which have yet to open in 1996.
export function modelScale(c,w,d){
  const u=(w-.261)/(c.north+6)
  // Allow for the end of the longest shop wing as well as a bus
  // road, pavements and name strips at the front of the cabinet.
  const extent=max(17.846,...c.spurs.map(q=>abs(q.x-c.centerX)+abs(cos(q.a))*q.w*.5))
  return min(u,d*.331/extent,.0396)
}
function development(g,w,d,s){
  const p=g.palette,c=g.c
  const depth=d-.174,span=w-.233,scale=modelScale(c,span,depth)
  const boardHeight=.281
  const model=g.rel(0,d*.5,boardHeight)
  const map=(x,y,z=0)=>[(y-(c.north+c.south)*.5)*scale,(x-c.centerX)*scale,z*scale]
  const ground=[.685,.641,.519],wall=[.894,.861,.709],glass=[.223,.466,.511]
  g.block(0,.51*d,.117,span-.116,depth-.134,.247,p.slate,322)
  g.block(0,.5*d,boardHeight-.02,span,depth,.04,p.oak,333)
  model.rect(0,0,.001,span-.068,depth-.046,ground,321)

  // Scribed card roads, painted pavements and pins with cork foliage.
  // Leave the path of a retail arcade open, even on a two-street plan.
  const road=-.391*depth
  const bitumen=[.172,.152,.113],foliage=[.296,.417,.218],grass=[.444,.504,.283]
  model.rect(0,road,.002,span-.087,.171,p.trim)
  model.rect(0,road,.003,span-.087,.131,bitumen)
  for(const y of [-.074,.074])model.rect(0,road+y,.004,span-.087,.009,p.ivory)
  const ticks=round((span-.148)/.088)
  for(let i=0;i<ticks;i++){
    const x=(span-.139)*((i+.5)/ticks-.5)
    model.rect(x,road,.004,.046,.004,p.ivory)
  }
  for(const k of sides){
    const y=depth*.413,w=span*.368,x=k*span*.254
    model.rect(x,y,.002,w,.162,bitumen)
    const n=max(4,round(w/.068))
    for(let i=0;i<=n;i++){
      model.rect(x+w*(i/n-.5),y+.016,.003,.004,.124,p.ivory)
    }
    const offset=k>0?1:3
    for(let i=0;i<3;i++){
      const u=x+w*((offset+i*2+.2)%n+.211)/n-w*.5
      const color=[p.paper,p.pier,p.navy][i]
      const a=model.rel(u,y+.009,.003,.025*sin(s.seed+i))
      a.spot(0,0,.002,.081,.132)
      a.block(0,0,.016,.047,.096,.028,color)
      a.block(0,.002,.029,.041,.062,.015,p.iron)
      a.rect(0,.002,.037,.041,.039,color)
    }
  }
  const verge=model.rel(0,road+.113,.003)
  const a=min(span*.148,.346)
  verge.rect(0,0,0,a,.052,grass)
  for(let i=0;i<4;i++){
    const x=a*((i+.5)/4-.5),y=.006*sin(2*i+1)
    verge.spot(x,y,.002,.121,.133)
    verge.rod([x,y,.001],[x,y,.093],.006,p.oak,20,5)
    const h=.058+.026*sin(s.seed+i)
    verge.lathe(x,y,h,[[.005,0],[.033,.013],[.041,.046],[.022,.073],[.003,.081]],
      tint(foliage,.871+.074*i),20,6)
  }
  function block(x,y,z,a,b,h,col){
    const c=map(x,y,z+h*.5)
    model.block(...c,a*scale,b*scale,h*scale,col,20)
  }
  function street(A,B,w,lid,glazed=false){
    const [x,y,a]=map(A.x,A.y,A.z||0),[u,v]=map(B.x,B.y,B.z||0)
    const length=hypot(u-x,v-y)
    if(length<.0004)return
    const f=model.rel((x+u)*.5,(y+v)*.5,0,atan2(u-x,v-y))
    f.block(0,0,(lid*scale+a)*.5,w*scale,length+.006,lid*scale-a,wall,20)
    const top=lid*scale+.003
    f.rect(0,0,top,w*scale*.752,length+.005,glazed?glass:p.trim,glazed?696:321)
    if(glazed)f.rect(0,0,top+.001,.005,length-.001,wall,20)
  }
  for(const y of [0,c.north])street({x:c.centerX,y},{x:c.centerX,y:y+6},2.89,2.77)
  for(const arc of c.arcs){
    const q=arc.points
    for(let i=0;i<q.length-1;i+=5)street(q[i],q[min(i+5,q.length-1)],arc.w,arc.cap,arc.glass)
  }
  for(const q of c.streets)block(q.x,q.y,0,q.length,q.w,q.cap,wall)
  if(c.cross)block(c.cross.x,c.cross.y,0,c.cross.w,c.cross.length,c.cross.cap,glass)
  for(const q of c.spurs)street(q,{x:q.startX,y:q.startY},q.w,q.cap,q.glass)
  for(const t of c.courts){
    const [x,y]=map(t.x,t.y),r=t.r*scale,H=t.cap*scale,h=t.pitch*scale
    const dome=t.sky*scale
    const ring=model.rel(x,y)
    ring.spot(0,0,.003,2.978*r,2.978*r)
    ring.lathe(0,0,.002,[[r+.019,0],[r+.019,H*.683],[r+.023,H*.693],
      [r+.019,H*.717],[r+.019,H],[dome,H]],wall,321,t.n)
    ring.lathe(0,0,H+.002,[[dome,.002],[dome*(t.roof===1?.691:.177),h*.88],
      [.013,h],[0,h+.003]],glass,696,2*t.n)
    for(const f of t.ports){
      const a=PI*.5-f.a
      const u=ring.rel(0,0,0,a),w=t.width*scale-.008
      u.block(0,r+.04,H*.293,w,.072,H*.586,wall,20)
      u.card(0,r-.002,H*.296,w-.006,H*.476,p.slate,321)
      u.rel(0,r+.076,H*.311,PI).card(0,-.001,0,w-.017,H*.413,p.trim,322)
      u.rod([0,dome,H],[0,.008,H+h],.0024,wall,330,4)
    }
    const sign=ring.rel(0,-.466*depth,.002)
    sign.rect(0,0,.001,.278,.043,p.paint,321)
    sign.label(t.name,0,0,.003,.021,p.ivory,.241,{normal:up,top:[0,1,0]})
    if(t.feature==='lastBus'){
      // The scarlet bus from the ride inches towards the court named
      // on its destination blind, at the same pace as the observer.
      const other=c.courts.find(q=>q!==t)
      const u=r*.297*(t.north?-1:1)
      const toy=ring.rel(u,road+.037,.006,t.north?-PI/2:PI/2)
      const draw=()=>{
        toy.block(0,0,.026,.032,.093,.042,[.677,.026,.008],321)
        toy.block(0,0,.033,.033,.092,.008,p.ink,321)
        toy.block(0,0,.019,.033,.094,.008,p.ink,321)
        toy.rect(0,0,.048,.03,.088,p.burgundy)
        for(const k of sides)toy.rod([-.02,.029*k,.004],[.02,.029*k,.004],.006,p.rubber,331,5)
      }
      if(g.profile.weirdness<.08)draw()
      else{
        const dir=round(atan2(s.k*sin(s.a),s.k*cos(s.a))*256)
        const dx=cos(dir/256),dy=-sin(dir/256)
        const travel=((other.y-t.y)*scale-u)*s.k
        g.api.articulate(draw,(v,i)=>{
          v[i+6]=695
          v[i+7]=dir*8+(v[i]-s.x)*dx+(v[i+1]-s.y)*dy
          v[i+8]=travel
        })
      }
    }
  }
  const cue=g.rel(0,d-.031,1.316)
  cue.card(0,-.011,0,w-.164,.704,p.evergreen,321)
  lightbox(cue,'westcross',0,-.019,.098,.781,.274)
  cue.label('Phase II',0,-.016,-.191,.139,p.ivory,w-.333,{font:'serif',tracking:.081})
  const date=g.profile.weirdness>.48?'APRIL 1998':'JULY 1994'
  const plaque=g.rel(0,.079,.161)
  plaque.block(0,0,0,1.377,.028,.142,p.brass,330,.01)
  plaque.label('REDEVELOPMENT PROPOSALS     '+date,0,-.016,.005,.059,p.ink,1.312,{font:'regular'})
}

function posterWindow(g,w,d,s){
  const p=g.palette
  const main=min(w*.716,1.919),tall=main*.6667
  const q=g.rel(0,d*.411,1.033)
  q.block(0,0,0,main+.062,.094,tall+.063,p.paint,321)
  lightbox(q,s.tile%2?'sale':'autumn',0,-.047,0,main,tall,s.lit?[.616,.592,.478]:null)
  for(const k of sides){
    q.rod([k*main*.383,0,tall*.49],[k*main*.383,0,.851],.007,p.zinc,330,5)
    const box=q.rel(k*main*.41,-.112,-1.032,k*.011)
    for(let i=0;i<s.tile%3+1;i++){
      const W=.467-i*.057
      box.block(0,0,.084+i*.166,W,.333,.164,i%2?p.trim:p.walnut,333)
      box.block(0,0,.144+i*.166,W+.021,.344,.042,p.paper,321)
    }
  }
}

// Flat in plan, chorded into the curved wall. The stone returns and
// pockets extend beyond the glass so no sightline terminates in black.
export function arcadeWindow(g,s,h){
  const f=g.frame(s.x,s.y,0,s.a),p=g.palette,r=s.w*.5,W=s.w-.312
  const d=s.type==='model'?1.688:1.381
  const lit=s.lit
  f.panel(0,.024,.227,s.w,.454,p.granite,697,.437)
  f.block(0,-.036,.123,s.w,.099,.156,p.slate,322)
  f.block(0,.008,.413,s.w,.296,.091,p.pier,322)
  f.panel(0,.044,(h+2.331)*.5,s.w,h-2.331,p.wall,321,.691,(_,x,y)=>.669+.331*soften(x,y))
  f.block(0,-.043,2.376,s.w,.222,.118,p.pier,322)
  f.block(0,-.034,2.453,s.w,.201,.054,p.paint,697)
  const metal=s.tile%2?p.bronze:p.zinc
  for(const k of sides){
    const returnWall=f.rel(k*W*.5,.123+d*.5,0,k*PI*.5)
    returnWall.panel(0,0,1.394,d,1.899,p.pier,322,.474,(_,u,v)=>soften(u,v))
    f.block(k*(r-.076),.038,h/2,.154,.318,h,p.pier,322)
    f.block(k*(r-.153),.037,1.396,.042,.257,1.916,metal,330)
    f.block(k*(r-.084),-.048,2.374,.231,.222,.306,p.pier,322)
    f.block(k*(r-.096),-.037,.228,.231,.231,.456,p.slate,322)
  }
  f.panel(0,d+.1,1.393,W,1.911,p.paint,321,.483,(_,u,v)=>soften(u,v))
  f.slab(0,d*.5+.106,.456,W,d,p.pier,322,.332,(_,u,v)=>soften(u,v))
  f.slab(0,d*.5+.092,2.32,W,d,p.ceiling,323,.462,null,down)
  f.block(0,.486,2.286,W-.071,.104,.073,p.iron,330)
  for(let i=0;i<3;i++){
    const x=(i-1)*W*.302
    f.block(x,.49,2.231,.117,.127,.067,p.zinc,330)
    f.block(x,.49,2.195,.089,.092,.008,p.paper,21,0,lit?[1.493,1.176,.817]:[.122,.107,.099])
  }
  for(const z of [.457,2.308]){
    f.block(0,.084,z,W,.084,.031,metal,330)
    f.block(0,.027,z,W,.046,.017,p.nickel,330)
  }
  const inside=f.rel(0,.105,.457)
  if(s.type==='postcards')postcards(inside,W,d,s)
  if(s.type==='hardware')displayHiFi(inside,W,d,s)
  if(s.type==='model')development(inside,W,d,s)
  if(s.type==='advert')posterWindow(inside,W,d,s)
  if(s.type==='closed')f.panel(0,.143,1.381,W,1.919,p.trim,328,.851)
  f.glaze(0,.092,1.395,W,1.886,329)
  for(const k of sides)if(W>2.771){
    f.block(k*W*.293,.067,1.391,.027,.063,1.85,metal,330)
    f.block(k*W*.293,.037,.481,.028,.048,.29,p.trim,330)
  }
}

// Information booth below the balcony. A stepped rose-granite counter,
// timber service gate and two polished hoops carry a double-faced lamp.
// The front is deliberately low. Looking down, the telephone, receipt
// pad, vacant seat and customer leaflets remain visible behind it.
export function informationDesk(g,s){
  const q=g.frame(s.x,s.y,0,s.a),p=g.palette,w=s.w,d=s.d,r=w*.5,h=d*.5
  const tone=g.c.styleIndex%2?p.navy:p.evergreen
  const stone=lerp(p.granite,p.wine,.211)
  const warm=[1.143,1.043,.849],cold=[.799,.811,.768]
  q.spot(0,0,.005,w+.868,d+1.204)
  q.block(0,0,.058,w-.202,d-.173,.116,p.iron,330)
  q.block(0,0,.121,w-.117,d-.123,.079,p.cherry,333)
  q.rect(0,0,.167,w-.166,d-.126,p.trim,322)
  function front(g,W,n,edge,returnEnd){
    const t=W/n
    g.block(0,0,.576,W,.126,.886,p.cherry,333)
    g.block(0,-.071,.223,W,.047,.124,p.bronze,330)
    g.block(0,-.088,.288,W,.069,.021,p.brass,330)
    for(let i=0;i<n;i++){
      const x=(i+.5-n*.5)*t
      g.card(x,-.073,.624,t-.023,.606,p.oak,333)
      g.card(x,-.078,.626,t-.108,.511,p.walnut,333)
      g.card(x,-.081,.628,t-.142,.48,p.cherry,333)
    }
    g.block(0,-.067,.956,W,.094,.035,p.brass,330)
    g.block(0,-.016,1.021,W+.03,.184,.076,p.trim,322)
    g.block(0,edge*.5,1.083,W+.058,edge+.294,.066,stone,322,.009)
    g.rod([-W*.5,-.129,1.063],[W*.5,-.129,1.063],.018,p.brass,330,7)
    if(returnEnd)g.card(0,-.082,.625,W-.118,.37,tone,321)
  }
  for(const k of sides){
    const side=q.rel(k*(r-.113),0,0,k*PI*.5)
    front(side,d-.339,3,.143,false)
    const f=q.rel(0,k*(h-.128),0,k<0?0:PI)
    front(f,w-.187,3,k<0?.396:.217,true)
    lightbox(f,'westcross',0,-.087,.624,.807,.278)
    for(const j of sides)f.card(j*(w*.5-.159),-.091,.628,.034,.609,p.brass,330)
    const z=q.rel(k*(r-.247),.193)
    z.lathe(0,0,1.111,[[.117,.005],[.116,.069],[.069,.097],[.051,.114],
      [.051,1.29],[.073,1.314],[.073,1.38],[.062,1.393],[0,1.439]],p.brass,330,10)
    z.lathe(0,0,1.323,[[.058,.01],[.06,.029],[.067,.045],[.067,.541],[.051,.564]],tone,321,10)
    z.lathe(0,0,1.88,[[.078,.006],[.078,.086],[.055,.111]],p.bronze,330,10)
  }
  const lamp=q.rel(0,.193,2.214)
  lamp.block(0,0,0,w-.508,.233,.418,tone,321,.023)
  for(const k of sides){
    const board=lamp.rel(0,k*.133,0,k<0?0:PI)
    board.card(0,0,0,w-.587,.363,p.brass,330)
    board.card(0,-.004,0,w-.631,.318,tone,321)
    board.label('Information',.151,-.013,.003,.183,warm,w-1.071,{font:'serif',emissive:true})
    board.disc(-(w-1.008)/2,-.019,0,.114,p.paper,21,16,cold)
    board.label('i',-(w-1.008)/2,-.023,.014,.196,tone,.162,{font:'serif',emissive:true})
  }
  lamp.rod([-.39,0,.206],[.39,0,.206],.042,p.bronze,330,6)
  // Thumb locks for the drawers under the raised visitor counter.
  q.block(0,.972,.381,w-.381,.511,.459,p.trim,322)
  q.block(0,.937,.656,w-.326,.729,.114,p.paper,321)
  for(let i=-1;i<=1;i++){
    q.card(i*.547,.711,.465,.529,.287,p.pier,321)
    q.block(i*.547,.68,.513,.159,.072,.036,p.iron,330)
  }
  const turn=.011+.119*g.profile.disorder
  const till=q.rel(-.438,.734,.716,-turn)
  till.block(0,0,.067,.416,.431,.129,p.porcelain,321,.013)
  till.card(0,-.219,.071,.296,.024,p.ink,20)
  till.block(0,.043,.303,.374,.383,.327,p.paper,321,.037)
  till.block(0,-.094,.313,.418,.243,.358,p.ivory,321,.026)
  till.card(0,-.219,.315,.347,.273,p.zinc,321)
  till.card(0,-.222,.314,.332,.259,p.navy,321)
  till.card(-.102,-.227,.374,.096,.008,p.opal,21,cold)
  const chair=q.rel(-.067,-.059,.168,turn)
  chair.lathe(0,0,0,[[.201,.008],[.212,.019],[.181,.065],[.062,.087],
    [.038,.167],[.027,.466],[.179,.483]],p.zinc,330,9)
  chair.block(0,0,.532,.467,.456,.098,tone,321,.042)
  chair.block(0,-.213,.717,.099,.063,.409,p.rubber,331)
  chair.block(0,-.241,.941,.464,.091,.336,tone,321,.039)
  const ledge=q.rel(0,-h+.273,1.118)
  const line=ledge.rel(.613,-.002,0,.236)
  line.block(0,0,.039,.221,.247,.067,p.paper,321,.011)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)
    line.rect(.024+.035*(j-1),.031*(i-1.5),.074,.026,.023,p.walnut,321)
  line.block(-.058,0,.091,.064,.263,.052,p.ivory,321,.019)
  for(const k of sides)line.block(-.054,k*.098,.077,.073,.067,.079,p.paper,321,.023)
  const sheets=1+round(g.profile.clutter*5)
  for(let j=0;j<sheets;j++){
    const a=turn*sin(1.437*j)
    const f=ledge.rel(-.318+a*.29,.067-a*.319,.001+j*.005,a)
    f.block(0,0,.002,.215,.297,.004,j%2?p.paper:p.ivory,321)
    f.rect(0,.107,.005,.169,.034,tone,321)
  }
  const plate=ledge.rel(.108,-.103,.004,-.043)
  plate.block(0,0,.011,.384,.093,.021,p.zinc,330)
  plate.block(0,.018,.122,.359,.027,.221,p.iron,330)
  lightbox(plate,'closed',0,-.002,.121,.343,.201)
  if(g.profile.clutter>.264){
    const rack=q.rel(-r+.203,-.623,1.118)
    for(let i=0;i<3;i++){
      const x=.096*(i-1)
      rack.block(x,.023,.139,.092,.057,.243,tone,321)
      const print=(u,v)=>[x+.091*(u-.5),-.009,.251-v*.146]
      rack.surface(print(0,1),print(1,1),print(0,0),print(1,0),[0,-1,0],601,p.paper,
        .511,null,(_,u,v)=>printUV('card'+(i+2),u,1-v))
    }
    rack.block(0,-.023,.034,.337,.079,.068,p.bronze,330)
  }
}
