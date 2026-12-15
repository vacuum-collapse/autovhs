import {hallEdges} from './mall-plan.js'
import {lightbox} from './mall-lightbox.js'

const {hypot,atan2,PI}=Math
const both=[-1,1],down=[0,0,-1]

// The public hatch can be a different tenant from the shop on the
// other side of the wall. Fixtures sit behind the return of the shutter.
function post(g){
  const p=g.palette
  for(let j=0;j<2;j++){
    const h=.297+j*.423
    g.block(0,-.426,h,2.034,.619,.027,p.oak,333)
    for(let i=0;i<5;i++){
      const q=g.rel((i-2)*.381,-.421,h+.014,Math.sin(i*3.7+j)*.086)
      const H=.106+.054*((i+j*3)%3)
      q.block(0,0,H*.5,.31,.418,H,p.trim,20)
      q.block(.045,0,H*.5,.046,.42,H+.002,p.granite,20)
      q.card(-.071,-.211,H*.53,.099,.061,p.paper)
      q.card(-.076,-.213,H*.54,.066,.009,p.navy)
    }
  }
  g.block(-.641,-.703,.052,.466,.288,.091,p.zinc,330)
  g.block(-.641,-.703,.108,.443,.251,.024,p.stainless,330)
  g.card(-.641,-.851,.054,.212,.069,p.ink)
  g.label('0.00',-.641,-.854,.051,.034,[.487,1.044,.813],.126,{emissive:true})
  for(const x of [.211,.376,.541]){
    g.lathe(x,-.719,0,[[.083,.002],[.083,.073],[.046,.073],[.046,.003]],p.border,20,10)
  }
}

function optics(g){
  const p=g.palette
  const chart=g.rel(-.581,-.227,.632)
  chart.card(0,0,0,.673,.927,p.ivory)
  for(const [j,line] of ['E','F P','T O Z','L P E D','P E C F D'].entries()){
    chart.label(line,0,-.005,.307-.157*j,.176-.033*j,p.ink,.577)
  }
  for(const k of both)g.rod([.334+k*.568,-.37,0],[.334+k*.568,-.37,.921],.016,p.zinc,330)
  for(let j=0;j<3;j++){
    const z=.173+.314*j
    g.block(.334,-.371,z,1.216,.264,.024,p.stainless,330)
    for(let i=0;i<4;i++){
      const x=.334+(i-1.5)*.273
      for(const k of both){
        g.disc(x+k*.037,-.444,z+.051,.031,i%2?p.bronze:p.navy,330,9)
        g.disc(x+k*.037,-.446,z+.051,.024,j%2?p.trim:p.ink,32,9)
        g.rod([x+k*.064,-.44,z+.059],[x+k*.057,-.321,z+.04],.004,p.iron,20,4)
      }
      g.card(x,-.447,z+.052,.021,.005,p.bronze,330)
    }
  }
  g.label('REPAIRS',-.583,-.255,.078,.069,p.ivory,.644)
}

function tickets(g){
  const p=g.palette
  g.card(0,-.247,.654,1.922,.94,p.navy)
  g.card(0,-.253,.936,1.861,.019,p.brass,330)
  g.label('DEPARTURES',-.192,-.257,1.021,.091,p.paper,1.111,{tracking:.143})
  for(const [i,line] of ['AIRPORT','STATION','HARBOUR','CENTRAL'].entries()){
    const z=.827-i*.169
    g.label(['06.50','07.00','07.20','07.25'][i],-.696,-.258,z,.069,p.ivory,.371)
    g.label(line,-.021,-.258,z,.075,p.honey,.731,{tracking:.083})
    g.label(i===1?'LATE':'BAY '+(i+1),.687,-.258,z,.068,i===1?p.blush:p.ivory,.378)
  }
  for(let i=0;i<5;i++){
    const q=g.rel(.19+.16*i,-.601,0,(i-2)*.07)
    q.block(0,0,.046,.131,.19,.091,p.paper)
    q.rect(0,0,.094,.12,.173,i%2?p.burgundy:p.navy)
    q.card(0,-.096,.033,.131,.007,p.ink)
  }
  g.block(-.613,-.612,.048,.402,.35,.092,p.bronze,330)
  g.block(-.613,-.624,.136,.375,.273,.109,p.slate,20)
  g.card(-.613,-.763,.152,.29,.032,p.ink)
  g.block(-.613,-.796,.15,.236,.068,.002,p.paper)
}

function lockers(g){
  const p=g.palette
  for(let i=0;i<7;i++)for(let j=0;j<4;j++){
    const x=(i-3)*.286,z=.164+.299*j
    g.card(x,-.496,z,.278,.289,(i+j)%5===1?p.paint:p.slate)
    g.card(x,-.499,z+.069,.106,.051,p.ivory)
    g.label(String(301+i+j*7),x,-.502,z+.069,.03,p.iron,.085)
    g.disc(x-.084,-.504,z-.04,.027,p.nickel,330,7)
    g.card(x-.085,-.506,z-.041,.005,.029,p.ink)
    if(i===3&&(j===1||j===3)){
      g.rod([x-.081,-.507,z-.042],[x-.081,-.534,z-.06],.005,p.brass,330,5)
      g.card(x-.081,-.535,z-.102,.051,.102,p.burgundy)
    }
  }
}

function hatch(g){
  const c=g.c,p=g.palette,key=c.approach.kind
  const head={parcel:'PARCELS',tickets:'COACH TICKETS',optics:'OPTICAL SERVICE',lockers:'COLLECTION'}
  const face=[p.paint,p.navy,p.burgundy,p.evergreen][g.profile.edition]
  g.spot(0,-.501,.003,3.192,1.542)
  g.block(0,-.097,1.042,2.324,.194,2.084,p.walnut,333)
  g.block(0,-.529,.397,2.337,1.002,.794,p.oak,333)
  g.card(0,-1.033,.432,2.224,.531,face)
  for(const k of both){
    g.block(k*1.107,-.494,1.419,.119,.939,1.426,p.pier,322)
    g.block(k*1.058,-.975,1.49,.057,.089,1.314,p.zinc,330)
    g.card(k*1.049,-1.022,1.49,.013,1.319,p.brass,330)
  }
  g.block(0,-.567,.816,2.446,1.095,.064,p.granite,322)
  g.block(0,-.553,2.177,2.437,1.03,.318,p.bronze,330)
  g.block(0,-1.009,2.16,2.362,.142,.289,face)
  g.label(head[key],0,-1.083,2.166,.129,p.paper,2.01,{font:'regular',tracking:.133})
  g.block(0,-.816,2.006,1.989,.158,.037,p.paper,21,0,[2.26,2.576,2.491])
  const goods=g.rel(0,0,.85)
  if(key==='parcel')post(goods)
  if(key==='optics')optics(goods)
  if(key==='tickets')tickets(goods)
  if(key==='lockers')lockers(goods)
  if(c.grille){
    // The laths gather inside the head box. Retain the folded, weighted
    // lower edge as it passes the goods and finally meets the counter.
    g.api.articulate(()=>{
      g.panel(0,-.976,1.442,2.096,1.151,p.zinc,328,.317)
      g.block(0,-.986,.883,2.114,.069,.059,p.iron,331)
      g.block(0,-1.024,.92,.269,.017,.097,p.stainless,330)
      g.disc(0,-1.037,.921,.022,p.iron,20,7)
    },(v,i)=>{v[i+7]=v[i+6];v[i+8]=-1;v[i+6]=1018})
  }
}

function exitBay(g){
  const p=g.palette
  // Two locked service doors. The illuminated sign points at the open
  // passage to one side, even when the return hall has changed hands.
  for(const k of both){
    const x=k*.534
    g.block(x,0,1.064,1.057,.152,2.126,p.paint,20)
    g.card(x,-.08,1.616,.264,.513,p.zinc,330)
    g.card(x,-.084,1.616,.221,.472,p.ink)
    g.block(x,-.113,.967,.926,.067,.098,p.stainless,330)
    g.block(x,-.172,.967,.742,.052,.046,p.burgundy,20)
    g.card(x,-.083,.149,1.027,.246,p.zinc,330)
  }
  g.block(0,-.084,2.323,2.241,.176,.263,p.evergreen)
  const arrow=g.c.exit>g.c.centerX?'→':'←'
  g.label(arrow+'    WAY OUT    '+arrow,0,-.176,2.325,.125,p.paper,2.062,{emissive:true})
}

export function offsetHall(g,hall){
  const {left,right,y,a,b}=hall,p=g.palette
  const middle=(left+right)/2
  g.surface([left,y,0],[right,y,0],[left,y+6,0],[right,y+6,0],[0,0,1],320,p.stone,.363,
    ([x])=>.64+.33*Math.min(1,(x-left)*3.26,(right-x)*3.26),([x,v])=>[x-a+192,v-y])
  g.slab(middle,y+3,2.76,right-left,6,p.ceiling,323,.463,null,down)
  for(const [x,v,X,V] of hallEdges(hall)){
    const w=hypot(X-x,V-v),q=g.frame((x+X)/2,(v+V)/2,0,atan2(V-v,x-X))
    q.panel(0,0,1.38,w,2.76,p.wall,321,.354)
    q.block(0,-.032,.088,w,.064,.176,p.slate,322)
    q.block(0,-.013,1.038,w,.026,.127,p.trim)
    q.block(0,-.034,1.046,w,.056,.091,p.walnut,333)
    q.block(0,-.054,2.699,w,.108,.121,p.pier,322)
    if(w>3&&v!==V){
      q.block(0,-.054,1.706,1.381,.073,.939,p.zinc,330)
      lightbox(q,g.c.styleIndex%2?'sale':'autumn',0,-.093,1.706,1.283,.854,[.517,.563,.571])
    }
  }
  for(const [x,v,A] of [[a,y,PI],[b,y+6,0]]){
    const q=g.frame(x,v,0,A)
    q.panel(0,0,2.541,2.892,.438,p.wall,322,.461)
    q.block(0,-.047,2.328,2.923,.121,.093,p.zinc,330)
    for(const k of both)q.block(k*1.434,-.068,1.168,.088,.136,2.336,p.zinc,330)
    q.rect(0,-.134,.003,2.814,.201,p.zinc,330)
  }
  if(!y)hatch(g.frame(a,y+5.951,0,0))
  else exitBay(g.frame(a,y+5.847,0,0))
}
