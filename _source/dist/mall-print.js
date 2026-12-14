import {lightbox} from './mall-lightbox.js'
// Coin-operated kiosk. The two cabinets have the same service number.
// The press, paper path and optics are housed on the left. The gap below
// the curtain is deliberately large enough to see the empty stool.
const {PI,sin,cos,hypot}=Math
const TAU=2*PI,both=[-1,1]
const deep=[.009,.029,.059]
const cream=[.784,.764,.681],pale=[.678,.709,.679],berry=[.284,.021,.047]
const silver=[.591,.605,.593],plastic=[.41,.481,.473],dark=[.021,.022,.021]
const luminous=[.941,.991,1.016]
const front=[0,-1,0]
const tint=(c,t)=>[c[0]*t,c[1]*t,c[2]*t]

function curtain(g,final){
  const n=8,cols=n*9,rows=9
  const p=g.palette,color=g.c.photoSeed&4?berry:deep
  const rodY=.077,top=1.887
  const point=(u,v)=>{
    const sway=(1-v)**1.39
    const uneven=.0095*sin(u*PI)*sin(u*14.+.568*v)
    const phase=(u+uneven)*n*TAU
    const t=phase+.954*sway*sin(u*11.4)+.391*sin(6.7*v+u*5.91)
    const x=.499-(1-u)*(.381+.068*sway)+.004*cos(t-.119)+.009*sway*sin(u*PI*3.2)
    const y=rodY+(.027+.009*sway)*sin(t)+.016*sin(t*.532+v*1.72)-.036*sway
    const z=.528+v*(top-.528)+.016*(1-v)*sin(2.139*u*PI)+.0046*cos(t)
    return [x,y,z]
  }
  g.rod([-.159,rodY,top+.033],[.513,rodY,top+.033],.0145,silver,330,9)
  for(let i=0;i<n;i++){
    const [x,y,z]=point((i+.5)/n,1)
    g.rod([x,y,z-.017],[x,rodY,top+.034],.004,p.stainless,330,6)
    g.disc(x,y-.009,z-.012,.009,p.brass,330,7)
    g.disc(x,y-.01,z-.012,.005,p.rubber,331,6)
  }
  for(let j=0;j<=rows;j++){
    const v=j/rows
    for(let i=0;i<=cols;i++){
      const u=i/cols
      const q=point(u,v),a=point(u-.002,v),b=point(u+.002,v)
      const dx=b[0]-a[0],dy=b[1]-a[1],f=1/hypot(dx,dy)
      const N=[dy*f,-dx*f,-.016]
      const k=.687+.148*cos(u*n*TAU+.617)+.143*v
      const L=g.lit(q,N,color,k)
      const glow=.113+.078*(1-v)
      const fixed=[L[0]+glow*color[0],L[1]+glow*color[1],L[2]+glow*color[2]]
      const row=g.vertex(q,N,336,u,v+(final?2:0),color,1,fixed)
      if(i&&j)g.api.quad(row-cols-2,row-cols-1,row-1,row)
    }
  }
}

function interior(g){
  const p=g.palette
  g.block(.177,.899,1.019,.719,.047,1.92,pale,337)
  g.block(.177,.471,1.927,.731,.864,.064,cream,337)
  g.slab(.179,.478,.071,.697,.879,p.rubber,331,.351)
  g.rect(.176,.081,.072,.647,.063,p.iron,325)
  g.block(.173,.858,.139,.665,.035,.149,p.iron,20)
  g.block(.172,.857,1.336,.475,.034,.817,pale,337,.009)
  g.card(.172,.838,1.367,.309,.434,cream,20)
  lightbox(g,'howto',.172,.836,1.367,.302,.419,null,600)
  const q=g.rel(-.161,.49,0,-PI*.5)
  q.block(0,.006,1.348,.681,.083,.941,plastic,20,.009)
  q.card(0,-.038,1.39,.614,.49,p.iron,32)
  q.disc(0,-.041,1.436,.054,p.ink,20,16)
  q.disc(0,-.043,1.436,.041,p.zinc,330,16)
  q.disc(0,-.044,1.436,.032,p.navy,32,14)
  q.disc(-.012,-.045,1.448,.006,p.paper,21,6,p.paper)
  q.card(0,-.039,1.717,.462,.093,p.paper,337,luminous)
  for(const k of both)q.card(k*.224,-.042,1.394,.077,.416,p.paper,337,tint(luminous,.625))
  q.label('Look straight ahead',0,-.043,1.067,.021,p.ink,.594,{font:'regular'})
  q.block(0,-.039,.924,.323,.048,.095,p.zinc,330)
  for(const k of both){
    q.disc(k*.097,-.064,.919,.024,p.ink,20,9)
    q.disc(k*.097,-.066,.919,.02,k>0?p.evergreen:berry,20,9)
  }
  // Tubular pedestal, turning screw and red edge-welted seat.
  g.lathe(.293,.486,.072,[[.131,0,.62],[.132,.014],[.124,.024],[.054,.031],[.043,.043],
    [.043,.289],[.051,.296],[.051,.313],[.026,.317],[.026,.394]],p.stainless,330,18)
  g.lathe(.293,.486,.453,[[.016,0],[.151,.003],[.165,.011],[.17,.039],[.16,.058],[.104,.063],[0,.061]],berry,30,19)
  g.lathe(.293,.486,.453,[[.169,.021],[.174,.026],[.169,.031]],p.burgundy,331,19)
  for(let i=0;i<4;i++){
    const a=PI*.25+i*PI*.5
    g.lathe(.293+.094*cos(a),.486+.094*sin(a),.099,[[.007,0],[.007,.008],[0,.008]],p.zinc,330,6)
  }
  g.spot(.293,.486,.073,.576,.574)
}

function marquee(g){
  const p=g.palette
  const q=g.rel(0,-.039,2.067)
  q.block(0,.469,0,1.728,.981,.254,pale,20,.024)
  q.block(0,.001,0,1.631,.044,.177,p.zinc,330,.012)
  lightbox(q,'marquee',0,-.024,0,1.599,.158,[1.34,1.417,1.381])
  for(const k of both){
    const u=q.rel(.865*k,.469,0,-k*PI*.5)
    u.block(0,.001,0,.873,.023,.174,p.zinc,330,.004)
    lightbox(u,'logo',0,-.012,0,.846,.157,[.971,1.032,1.08])
    for(const d of both)q.screw(k*.809,-.023,.072*d,.004)
  }
}

function advert(g){
  const p=g.palette,q=g.rel(-.487,-.041,1.478)
  // Rolled edges clamp a translucent, replaceable advertisement over
  // a shallow lamp box. A strip of exposed rebate stays unilluminated.
  for(const k of both){
    q.block(k*.301,-.012,0,.039,.096,.815,pale,20,.009)
    q.block(0,-.012,k*.394,.585,.094,.035,pale,20)
    q.rod([k*.281,-.054,-.394],[k*.281,-.054,.394],.009,p.stainless,330,8)
    q.screw(k*.301,-.061,.36,.006)
    q.screw(k*.301,-.061,-.36,.006)
  }
  lightbox(q,'booth',0,-.053,0,.556,.756,[.907,.906,.833])
  // Solid gasket, narrow rebate shadow and two lips retaining the film.
  for(const k of both){
    q.block(0,-.054,.377*k,.558,.009,.006,p.rubber,331)
    q.block(0,-.062,.381*k,.573,.011,.007,p.stainless,330,.002)
  }
}
function mechanisms(g){
  const p=g.palette
  const q=g.rel(-.715,-.008,.905)
  q.block(0,0,0,.147,.044,.278,p.zinc,330,.011)
  q.card(0,-.024,0,.117,.248,p.nickel,330)
  q.disc(0,-.026,.071,.033,p.iron,20,14)
  q.disc(0,-.028,.071,.03,p.stainless,330,14)
  q.card(0,-.031,.071,.0084,.047,p.ink)
  for(const k of both){
    q.card(k*.0046,-.0314,.071,.0014,.046,k>0?p.nickel:p.iron,330)
    q.card(0,-.0314,.071+k*.023,.01,.002,p.zinc,330)
  }
  q.block(0,-.026,-.036,.074,.025,.041,p.stainless,330,.006)
  q.card(0,-.027,-.085,.087,.024,p.ink)
  q.card(0,-.028,-.096,.084,.003,p.stainless,330)
  q.label('RETURN',0,-.039,-.034,.009,p.ink,.064)
  for(const k of both)for(const j of both)q.screw(k*.054,-.024,j*.117,.004)
  const latch=g.rel(-.191,-.023,.983)
  latch.disc(0,0,0,.024,p.iron,330,14)
  latch.disc(0,-.004,0,.017,p.nickel,330,14)
  latch.card(0,-.006,0,.014,.003,p.rubber)
  const plate=g.rel(-.491,-.008,.292)
  plate.card(0,0,0,.236,.067,p.zinc,330)
  plate.label('SERVICE   '+g.c.stamp,0,-.002,0,.013,p.ink,.197)
  for(const k of both)plate.screw(k*.107,-.004,0,.0036)
  vent(g.rel(-.483,-.009,.517),.449,8)
}

// The return is the closest surface on the tape. A small rolled lip on
// the stainless pressing catches the booth light. The soft shadow is
// drawn on the actual receiver steps, label and powder-coated cover.
function returnLip(q,final){
  const p=q.palette
  q.rod([-.149,-.047,.005],[.149,-.047,.005],.007,p.iron,331,8)
  for(const k of both)q.block(k*.131,-.046,.023,.024,.021,.036,p.iron,331)
  q.rod([-.149,-.046,-.016],[.149,-.046,-.016],.009,p.rubber,331,9)
  q.rod([-.147,-.046,-.027],[.147,-.046,-.027],.005,p.iron,330,7)
  const rows=[
    [-.0385,-.0328,0,1,.431],[-.061,-.0324,-.18,.984,.997],
    [-.0715,-.0323,-.463,.885,1.171],[-.074,-.0339,-.72,.694,1.32],
    [-.0746,-.0387,-.984,.176,.814],[-.0736,-.0407,-.707,-.707,.521]
  ]
  function contact(path){
    if(!final)return
    for(let i=0;i<path.length;i++){
      const [y,z,ny=-1,nz=0]=path[i]
      for(const x of [-.079,.079]){
        const a=q.vertex([x,y+.00029*ny,z+.00029*nz],[0,ny,nz],331,3+x,.079+y,p.ink,1,p.white)
        if(i&&x>0)q.api.decal(a-3,a-2,a-1,a)
      }
    }
  }
  for(const [j,row] of rows.entries()){
    const [y,z,ny,nz,weight]=row
    for(const k of both){
      const a=q.vertex([k*.1555,y,z],[0,ny,nz],330,2.5+.5*k,j/(rows.length-1),p.stainless,weight)
      if(j&&k>0)q.api.quad(a-3,a-2,a-1,a)
    }
  }
  contact(rows)
  contact([[-.0705,-.04],[-.0705,-.064]])
  contact([[-.0335,-.064],[-.0335,-.0695]])
  contact([[.021,-.0695],[.021,-.228]])
  contact([[.0113,-.134],[.0113,-.218]])
}

function receiver(g,final){
  const p=g.palette,x=-.41,z=.857
  const q=g.rel(x,-.025,z)
  q.block(0,.003,0,.373,.046,.16,p.zinc,330,.012)
  q.block(0,-.019,0,.349,.029,.139,p.iron,20,.011)
  q.card(0,-.034,0,.318,.091,p.ink)
  for(const k of both){
    q.block(k*.165,-.035,0,.018,.058,.116,p.iron,331,.003)
    q.block(0,-.042,k*.052,.317,.057,.024,p.rubber,331,.004)
    q.screw(k*.173,-.022,.061)
  }
  returnLip(q,final)
  q.block(0,-.016,.134,.366,.016,.088,pale,337,.003)
  lightbox(q,'collect',0,-.025,.134,.358,.082)
  const f=g.rel(-.477,-.012,.681)
  f.card(0,0,0,.375,.094,p.zinc,330)
  lightbox(f,'price',0,-.0017,0,.361,.084)
  if(!final)return
  // A fixed strip is driven around the roller by arc length in the
  // vertex shader. The upper and lower edges stop independently.
  const height=40
  for(let j=0;j<=height;j++)for(let i=0;i<=2;i++){
    const u=i*.5,v=j/height
    const row=q.vertex([(u-.5)*.046,-.061,0],front,338,u,v,p.paper,1,q.lit([0,-.067,0],front,p.paper,1.413))
    if(i&&j)q.api.quad(row-4,row-3,row-1,row)
  }
}

// The return on the mirror cassette stops just short of the painted
// side door. Two spring clips bear on the upper edge and a continuous
// folded channel carries the bottom of the glass.
function mirrorCassette(g){
  const q=g.rel(.682,0,1.464),p=g.palette
  q.block(-.003,-.006,-.005,.303,.051,.949,pale,20,.009)
  q.card(-.002,-.032,-.004,.269,.907,cream,20)
  q.block(0,-.036,0,.195,.012,.818,plastic,330,.004)
  q.card(0,-.043,0,.179,.803,p.rubber,331)
  q.card(0,-.045,0,.172,.795,p.stainless,32)
  q.glaze(0,-.047,0,.172,.795,329)
  for(const k of both){
    q.block(.088*k,-.045,0,.004,.006,.801,silver,330)
    q.block(.054*k,-.047,.397,.018,.006,.022,p.stainless,330)
    q.card(.054*k,-.0505,.39,.017,.002,p.nickel,330)
    q.screw(.054*k,-.0503,.402,.0031)
    q.screw(.118*k,-.0324,-.431,.0036)
  }
  q.block(0,-.046,-.398,.184,.01,.012,p.stainless,330,.002)
  q.card(0,-.0514,-.394,.181,.0014,p.nickel,330)
  q.card(0,-.032,-.466,.279,.003,p.zinc,20)
}

export function photoCabinet(g,position,final){
  const q=g.frame(position.x,position.y,position.z,0),p=g.palette
  q.spot(0,.438,.005,2.494,1.746)
  q.block(0,.456,.036,1.662,.897,.071,p.iron,20)
  q.block(-.49,.451,1.007,.681,.902,1.94,pale,20,.018)
  q.block(.677,.451,1.007,.312,.902,1.94,pale,20,.018)
  q.block(-.49,.018,.536,.659,.044,1.014,cream,20,.006)
  q.block(.681,.019,.533,.284,.042,.901,cream,20,.006)
  q.block(-.49,.004,.058,.684,.029,.079,pale,20)
  q.block(.677,.004,.058,.308,.029,.079,pale,20)
  mirrorCassette(q)
  for(const k of both)q.block(k*.817,.447,1.006,.052,.91,1.871,pale,20,.014)
  for(const k of both)accessDoor(q,k)
  interior(q)
  marquee(q)
  advert(q)
  mechanisms(q)
  receiver(q,final)
  curtain(q,final)
}

function vent(q,w,count){
  const p=q.palette
  q.card(0,0,0,w+.033,.019*count+.019,p.zinc,330)
  q.card(0,-.0009,0,w+.004,.019*count+.007,p.iron)
  for(const s of both)for(const d of both)q.disc(s*(w*.5+.009),-.001,d*(.0095*count-.008),.003,p.nickel,330,6)
  for(let i=0;i<count;i++){
    const z=(i+.5-count*.5)*.019
    q.surface([-w/2,-.009,z-.006],[w/2,-.009,z-.006],[-w/2,-.0012,z+.006],[w/2,-.0012,z+.006],
      [0,-.834,.551],330,p.nickel,1,(_,u,v)=>1-.283*v)
    q.card(0,-.0091,z-.007,w,.002,p.zinc,330)
  }
}
function accessDoor(g,k){
  const p=g.palette,q=g.rel(.844*k,.448,0,-k*PI*.5)
  // Powder-coated panels stop a few millimetres short of the rubber
  // seal. The processor cabinet has two rows of louvres.
  q.panel(0,0,1.027,.757,1.575,p.zinc,20)
  q.panel(0,-.002,1.027,.743,1.56,pale,20)
  for(const z of [.457,1.576]){
    q.rod([.377*k,-.004,z-.061],[.377*k,-.004,z+.061],.008,p.stainless,330,7)
    for(const j of both)q.screw(k*.351,-.004,z+.047*j,.004)
  }
  q.disc(-.317*k,-.004,1.08,.019,p.iron,330,12)
  q.disc(-.317*k,-.006,1.08,.016,p.nickel,330,12)
  q.card(-.317*k,-.009,1.08,.012,.003,p.rubber)
  // The left side leaves a service clearance at each bank of vents.
  const w=k<0?.554:.55,h=k<0?.713:.76,z=k<0?1.062:1.291
  q.block(0,-.006,z,w+.023,.016,h+.031,p.zinc,330,.004)
  q.card(0,-.015,z,w+.01,h+.012,p.iron,331)
  lightbox(q,k<0?'film':'friends',0,-.017,z,w,h)
  for(const d of both)q.block(0,-.019,z+d*(h*.5+.006),w+.025,.018,.012,p.stainless,330,.003)
  if(k>0)lightbox(q,'price',0,-.006,.759,.47,.108)
  if(k<0){
    for(const z of [.488,1.599])vent(q.rel(-.026,-.004,z),.44,6)
    q.card(.158,-.005,.31,.288,.061,p.zinc,330)
    q.label('SERVICE   '+g.c.stamp,.158,-.007,.311,.014,p.ink,.254)
  }
}
