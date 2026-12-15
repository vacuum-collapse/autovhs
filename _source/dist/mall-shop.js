import {lightbox} from './mall-lightbox.js'
import {domesticSeed} from './domestic.js'
import {windowDressing} from './mall-window.js'

const {PI,min,max,round}=Math
const both=[-1,1],down=[0,0,-1]
const tint=(c,t)=>[c[0]*t,c[1]*t,c[2]*t]
const hues=[
 [[.026,.061,.092],[.938,.832,.64]],
 [[.718,.58,.396],[.131,.061,.046]],
 [[.313,.044,.035],[.927,.714,.398]],
 [[.077,.073,.06],[.809,.788,.691]],
 [[.042,.118,.089],[.911,.851,.714]],
 [[.456,.534,.498],[.067,.106,.129]]
]
const styles={books:4,shoes:2,furnishings:4,tv:0,travel:5,gifts:1,photo:0,music:3,glasses:5,office:2,clock:1,print:3}

function nameBoard(g,s,sign,span){
  const p=g.palette,r=domesticSeed(s.seed+479)
  const {face,rails}=sign,z=2.962
  const enamel=s.lit?tint(face,.607):null
  g.block(0,.067,z,span,.297,.608,p.iron,20)
  g.panel(0,-.093,z,span-.071,.562,face,s.lit?21:20,1.31,null,enamel)
  for(const k of both){
    g.block(0,-.091,z+k*.299,span,.072,.036,rails,330)
    g.block(k*(span/2-.016),-.081,z,.032,.064,.589,rails,330)
  }
  if(s.vacant){
    // Letter tracks remain after a departing tenant removes their name.
    for(const k of both)g.card(0,-.095,z+k*.137,span-.278,.014,p.zinc,330)
    const n=7+round(r()*11)
    for(let i=0;i<n;i++)g.card((r()-.5)*(span-.71),-.096,z+(r()-.5)*.282,.028,.017,p.ink)
    return
  }
  // The retail order persists through the two floors. The second row
  // has an alternative tenant. At the back of the court the short
  // insert fits between metal louvres and narrow brass end mouldings.
  const suffix=s.hero?'':['','B','C'][Math.floor(s.i/11)%3]
  const short=suffix==='C',plate=short?1.725:min(span-.071,4.81)
  const lamp=s.tile%2?[.582,.554,.471]:[.613,.667,.731]
  lightbox(g,s.family+suffix,0,-.099,z,plate,.562,s.lit?lamp:null)
  if(plate<span-.1)for(const d of both){
    const l=.5*(span-.071-plate)
    g.block(d*(plate*.5+.011),-.113,z,.021,.043,.571,rails,330)
    const k=short?5:3
    for(let i=0;i<k;i++){
      const dz=(i/(k-1)-.5)*(short?.373:.143)
      g.block(d*(plate+l)*.5,-.102,z+dz,l-.033,.019,short?.049:.01,short?p.iron:rails,short?331:330)
    }
  }
  const n=max(2,Math.ceil(span/1.76))
  for(const d of both)for(let i=0;i<=n;i++){
    const x=(i/n-.5)*(span-.105)
    if(g.c.wing&&!s.near)g.card(x,-.131,z+d*.297,.013,.013,p.nickel,43)
    else g.screw(x,-.131,z+d*.297,.009)
  }
}

function shutter(g,s,span){
  const p=g.palette,inset=s.inset+.041,n=s.vacant
  const color=n?p.slate:s.tile%2?p.zinc:p.trim
  g.panel(0,inset,1.34,span,2.68,color,328,.556,([u,y,z],x,t)=>.53+.47*min(1,x*15,(1-x)*15,t*8,(1-t)*8))
  for(const k of both){
    g.block(k*(span/2-.038),inset-.073,1.339,.076,.172,2.678,p.iron,20)
    g.block(k*(span/2-.049),inset-.152,1.339,.063,.043,2.678,p.stainless,330)
  }
  g.block(0,inset-.011,.066,span,.062,.132,p.zinc,330)
  g.block(0,inset-.014,.019,span,.073,.038,p.iron,331)
  if(s.near){
    g.block(0,inset-.061,.084,.257,.049,.067,p.stainless,330)
    g.disc(0,inset-.091,.086,.016,p.ink,20,7)
  }
  if(!s.vacant&&s.tile!==4)return
  const q=g.rel(.431,inset-.037,1.561)
  q.block(0,.006,0,.901,.024,.607,p.ivory,20,.003)
  lightbox(q,'toLet',0,-.007,0,.894,.599,null,600)
  for(const d of both)for(const v of both)q.screw(d*.424,-.01,v*.276,.007)
}

function entry(g,s,sign,a,b){
  const p=g.palette,w=b-a,height=2.22
  const y=s.inset+.396+(s.seed%5)*.051
  const q=g.rel((a+b)*.5,y,0)
  const panes=w>1.559?2:1,leaf=w/panes
  q.panel(0,.617,1.33,w,2.67,tint(p.navy,.391),321,.921)
  q.slab(0,.175,.002,w,.889,p.slate,331,.786)
  q.card(0,.137,2.438,w,.413,p.iron,328)
  q.card(0,.23,1.051,w,2.086,tint(p.zinc,.273),328)
  for(let j=0;j<panes;j++){
    const x=(j-(panes-1)*.5)*leaf
    const handle=x+(j===0?1:-1)*(leaf/2-.17)
    q.block(x,-.001,.127,leaf-.016,.093,.254,sign.rails,330)
    q.block(x,-.001,height-.044,leaf-.018,.089,.092,sign.rails,330)
    q.glaze(x,0,1.211,leaf-.083,1.922,329)
    for(const k of both)q.block(x+k*(leaf/2-.026),-.004,1.112,.052,.086,2.224,sign.rails,330)
    q.rod([handle,-.099,.797],[handle,-.099,1.429],.018,p.brass,330,7)
    for(const z of [.833,1.389])q.rod([handle,-.099,z],[handle,-.009,z],.011,p.bronze,330,6)
    if(!j&&s.near){
      // A hanging reversible card behind the glass, suspended from a rubber cup.
      q.disc(x,.042,1.802,.019,p.rubber,331,10)
      for(const d of both)q.rod([x,.038,1.801],[x+d*.112,.026,1.647],.0014,p.iron,330,4)
      q.block(x,.026,1.562,.298,.006,.187,p.ivory,20)
      lightbox(q,'closed',x,.0215,1.562,.294,.184,null,600)
    }
  }
  q.glaze(0,0,2.444,w,.389,329)
  q.block(0,.024,2.232,w,.119,.052,sign.rails,330)
  q.rect(0,-.032,.006,w,.193,p.zinc,330)
  // Recessed returns complete the jambs behind the display mullions.
  for(const k of both){
    const span=y-s.inset+.671
    const u=q.rel(k*w*.5,.621-span*.5,0,k*PI*.5)
    u.panel(0,0,1.334,span,2.668,p.trim,322,.81)
  }
}

function windowBox(g,s,sign,x,width){
  const p=g.palette,f=s.inset
  const d=2.337-f,h=.202,top=2.636
  const q=g.rel(x,f,0)
  const stone=s.tile%2?p.granite:p.slate
  q.block(0,d*.5-.034,h*.5,width,d+.072,h,stone,322)
  q.slab(0,d*.5,h+.002,width,d,s.hero?p.trim:s.tile%2?p.pier:p.zinc,s.hero?30:321,.337,
    (_,u,v)=>.67+.33*min(1,v*6,(1-v)*6,u*14,(1-u)*14))
  q.panel(0,d,1.397,width,2.517,s.hero?p.wall:s.tile%3?p.trim:p.wall,321,.527)
  for(const k of both){
    const side=q.rel(k*width*.5,d*.5,0,k*PI*.5)
    side.panel(0,0,1.411,d,2.454,p.pier,321,.624)
  }
  q.slab(0,d*.5,top,width,d,p.ceiling,323,.713,null,down)
  // Conceal the track and reveal the lit lower faces of the lamps.
  q.block(0,.622,top-.041,width-.342,.078,.082,p.zinc,330)
  for(const k of [-1,0,1]){
    const x=k*(width-.79)*.5
    q.block(x,.627,top-.106,.113,.126,.116,p.iron,20)
    q.block(x,.627,top-.171,.084,.091,.017,p.paper,21,0,s.lit?[1.491,1.12,.789]:[.121,.121,.121])
  }
  if(!s.vacant)windowDressing(q.rel(0,0,h+.003),s,width,d)
  else{
    q.card(0,.033,1.447,.533,.368,p.ivory,20)
    lightbox(q,'toLet',0,.031,1.447,.526,.358,null,600)
  }
  q.block(0,-.052,h+.022,width+.045,.113,.047,sign.rails,330)
  q.block(0,-.027,top-.027,width,.091,.053,sign.rails,330)
  for(const k of both){
    q.block(k*(width*.5+.011),-.007,1.326,.054,.107,2.652,sign.rails,330)
    q.block(k*(width*.5-.021),-.027,1.427,.013,.051,2.35,p.iron,20)
  }
  const count=width>4.256?3:2
  for(let i=1;i<count;i++){
    const u=s.hero&&count===2?width*.183:width*(i/count-.5)
    q.block(u,-.011,1.425,.028,.046,2.363,sign.rails,330)
  }
  q.glaze(0,0,1.431,width,2.46,329)
}

export function shopFront(g,s){
  const p=g.palette,c=g.c
  const q=g.frame(s.x,s.y,s.z,s.angle),h=s.H-s.z
  const v=c.bay,span=v-.219
  const [face]=hues[s.hero?4:(styles[s.family]+(s.tile===5?1:0))%6]
  const sign={face,rails:s.hero||s.tile%2?p.bronze:p.zinc}
  // The deep bay is closed behind its display, even if an adjacent
  // tenant remains dark. The pier and column trims belong to the mall.
  q.panel(0,.002,(h+3.204)*.5,v,h-3.204,p.wall,321,.617)
  q.block(0,.111,2.649,span,.533,.099,p.zinc,330)
  q.slab(0,.556,2.625,span,1.417,p.zinc,330,.799,null,down)
  q.slab(0,.637,.001,span,1.277,p.pier,322,.726)
  for(const k of both){
    const x=k*(v-.112)*.5
    q.block(x,.437,h*.5,.112,1.095,h,p.pier,322)
    q.block(x,-.139,.119,.112,.081,.238,p.slate,322)
    q.block(x,-.127,1.429,.019,.082,2.375,p.bronze,330)
    const returnWidth=s.inset+.289
    q.rel(k*span*.5,(s.inset-.046)*.5,0,k*PI*.5).panel(0,0,1.321,returnWidth,2.642,p.slate,322,.871)
  }
  if(s.closed)shutter(q,s,span)
  else{
    const x=-s.k*s.offset
    const a=x+s.open*.5+.083,b=span*.5-.141
    const left=x-s.open*.5
    q.block((left-span*.5)*.5,s.inset+.218,1.324,left+span*.5,.751,2.648,p.pier,322)
    q.block(b+.075,s.inset+.394,1.324,.151,.981,2.648,p.pier,322)
    q.block(a-.041,s.inset+.469,1.324,.081,1.111,2.648,p.pier,322)
    entry(q,s,sign,a,b)
    windowBox(q,s,sign,x,s.open)
  }
  nameBoard(q,s,sign,span)
}
