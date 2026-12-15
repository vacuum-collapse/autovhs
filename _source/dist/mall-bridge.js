import {lightbox} from './mall-lightbox.js'

const {PI,sin,cos}=Math
const both=[-1,1]

function carousel(g){
  const p=g.palette
  g.lathe(0,0,0,[[.64,0],[.643,.116],[.601,.134],[.597,.348],[.531,.421]],p.paint,322,10)
  g.lathe(0,0,0,[[.599,.169],[.607,.182],[.607,.207]],p.brass,330,10)
  g.lathe(0,0,0,[[.193,.406],[.164,.537],[.123,2.173]],p.bronze,330,10)
  for(let i=0;i<8;i++){
    const q=g.rel(0,0,0,i*PI*.25)
    q.block(0,-.447,1.153,.376,.049,1.519,p.walnut,333)
    q.block(0,-.456,.438,.397,.156,.046,p.cherry,333)
    for(const k of both)q.rod([k*.193,-.507,.452],[k*.193,-.507,1.929],.012,p.brass,330,5)
    if(g.profile.density<.062)continue
    for(let j=0;j<2;j++){
      const z=.834+j*.683
      q.block(0,-.489,z,.32,.068,.504,p.paper)
      lightbox(q,'card'+(i+j*3)%6,0,-.525,z,.313,.493,null,600)
      q.rod([-.193,-.541,z-.143],[.193,-.541,z-.143],.007,p.bronze,330,5)
    }
  }
  g.lathe(0,0,0,[[0,1.934],[.721,1.942],[.734,2.227],[.238,2.564],[0,2.632]],p.paint,322,12)
  g.lathe(0,0,0,[[.746,1.962],[.746,2.001]],p.honey,21,12,[2.39,1.473,.742])
  for(let i=0;i<4;i++){
    const q=g.rel(0,0,0,i*PI*.5)
    q.card(0,-.746,2.103,.559,.166,p.burgundy)
    q.label('CARDS',0,-.749,2.104,.076,p.ivory,.474,{font:'serif',tracking:.136})
  }
}

function arcades(g){
  const p=g.palette
  for(const k of both){
    const q=g.rel(0,k*1.989,0,PI*.5)
    for(const side of both){
      const x=side*1.165
      q.block(x,0,1.192,.189,.569,2.384,p.pier,322)
      q.block(x,0,.136,.23,.632,.272,p.slate,322)
      q.block(x,0,2.363,.268,.696,.178,p.paint,20)
    }
    const arch=[]
    for(let i=0;i<=16;i++){
      const a=PI*i/16
      arch.push([1.165*cos(a),0,2.438+.579*sin(a)])
    }
    for(const d of both){
      q.pipe(arch.map(([x,y,z])=>[x,d*.249,z]),.092,p.pier,322,8)
      q.pipe(arch.map(([x,y,z])=>[x,d*.339,z]),.014,p.brass,330,5)
    }
  }
  g.block(0,0,.131,.733,1.437,.262,p.slate,322)
  g.block(0,0,1.262,.388,1.321,1.999,p.pier,322)
  for(const k of both){
    const q=g.rel(0,0,0,k*PI*.5)
    q.block(0,-.237,1.367,1.291,.089,1.851,p.zinc,330)
    lightbox(q,k===1?'film':'friends',0,-.284,1.37,1.226,1.743,[.691,.762,.719])
    q.glaze(0,-.288,1.37,1.241,1.751)
  }
}

export function luggage(g,tint){
  const p=g.palette
  g.block(0,0,.187,.561,.186,.375,tint,20,.038)
  for(const k of both)g.block(.159*k,0,.188,.031,.189,.377,p.trim,20)
  g.pipe([[-.095,0,.379],[-.079,0,.446],[.079,0,.446],[.095,0,.379]],.012,p.bronze,330,5)
  g.card(-.083,-.103,.292,.092,.119,p.paper)
  g.card(-.083,-.105,.307,.069,.014,p.burgundy)
}

export function hiFi(q){
  const p=q.palette
  for(let j=0;j<3;j++){
    q.block(.061,-.389,.069+.108*j,.591,.367,.104,p.iron)
    q.card(.063,-.575,.074+.108*j,.539,.089,p.stainless,330)
    q.card(.02,-.578,.079+.108*j,.307,.043,p.ink)
    q.disc(.288,-.581,.076+.108*j,.034,p.nickel,330,9)
  }
  for(const x of [-.454,.517]){
    q.block(x,-.394,.209,.241,.292,.417,p.walnut,333)
    q.card(x,-.543,.204,.212,.381,p.iron)
    q.disc(x,-.549,.134,.089,p.ink,331,11)
    q.disc(x,-.549,.319,.054,p.zinc,330,11)
  }
}

function barrow(g,music){
  const p=g.palette
  g.block(0,0,.464,1.257,1.144,.802,p.oak,333)
  g.block(0,0,.062,1.171,1.01,.124,p.iron,331)
  g.block(0,0,.921,1.408,1.248,.114,p.trim,322)
  for(const k of both){
    const q=g.rel(0,0,0,k<0?PI:0)
    q.block(0,-.577,.459,1.163,.017,.686,p.paint)
    q.card(0,-.587,.456,1.054,.583,p.navy)
    q.label(music?'HI-FI':'HOLIDAYS',0,-.591,.561,.118,p.ivory,.893,{tracking:.123})
    q.label(music?'TAPES & DISCS':'LAST MINUTE',0,-.591,.357,.059,p.paper,.851,{font:'regular'})
    q.rod([.601,-.545,.962],[.601,-.545,2.222],.023,p.brass,330,6)
    q.block(0,-.073,1.576,1.189,.141,1.178,p.zinc,330)
    lightbox(q,music?'sale':'autumn',0,-.146,1.778,1.124,.747,[.671,.616,.578])
    if(g.profile.density<.087)continue
    if(music){
      hiFi(q.rel(0,0,.978))
    }else{
      luggage(q.rel(-.237,-.359,.978,.129),k>0?p.paint:p.burgundy)
      for(let i=0;i<4;i++){
        const r=q.rel(.311,-.414,.978+i*.043,.151*sin(i*1.739))
        r.block(0,0,.022,.223,.283,.043,p.paper)
        r.rect(0,0,.045,.207,.266,i%2?p.burgundy:p.paint)
      }
    }
  }
  g.block(0,0,2.221,1.536,1.388,.127,p.walnut,333)
  g.block(0,0,2.309,1.569,1.411,.057,p.brass,330)
}

// A short stretch of the service floor appears beyond the gallery
// rail. Sometimes the floor itself has been turned onto its side.
function upperDoor(g){
  const c=g.c,p=g.palette,{kind,side}=c.anomaly
  const turn=kind==='tilted'
  const x=c.centerX+side*(c.voidWidth-.572),y=c.inEnd-4.373,z=c.upper+1.875
  const q=g.frame(x,y,z,0)
  const build=()=>{
    q.block(0,1.871,-1.243,3.028,3.742,.118,p.granite,322)
    q.block(0,1.871,1.263,3.028,3.742,.143,p.pier,322)
    for(const k of both){
      q.block(k*1.448,1.891,.009,.108,3.722,2.474,p.wall,321)
      q.block(k*1.387,1.89,-.244,.061,3.704,.122,p.paint)
      q.block(k*1.311,.061,0,.149,.139,2.48,p.bronze,330)
      q.block(k*.617,3.636,-.171,1.221,.197,2.08,p.paint)
      q.card(k*.617,3.534,.164,.243,.48,p.stainless,330)
      q.card(k*.617,3.53,.164,.214,.457,p.ink)
      q.block(k*.617,3.497,-.143,1.09,.083,.087,p.brass,330)
      q.block(k*.617,3.433,-.138,.793,.076,.048,p.burgundy)
    }
    q.block(0,3.721,.014,2.892,.057,2.394,p.wall,321)
    for(const v of [.27,1.66,3.016]){
      q.block(0,v,1.131,1.128,.316,.099,p.zinc,330)
      q.block(0,v,1.081,1.078,.269,.031,p.paper,21,0,[2.979,2.994,2.832])
    }
    q.block(0,.042,1.096,3.091,.126,.311,p.evergreen)
    q.label('WAY OUT',0,-.026,1.095,.178,p.paper,1.897,{emissive:true,tracking:.176})
  }
  if(turn){
    g.api.articulate(build,(v,i)=>{
      const u=v[i]-x,h=v[i+2]-z,n=v[i+3]
      v[i]=x+side*h;v[i+2]=z-side*u
      v[i+3]=side*v[i+5];v[i+5]=-side*n
    })
  }else{
    build()
    // A miniature set of steps stops well above the lower concourse.
    for(let i=0;i<7;i++){
      q.block(0,-.144-.28*i,-1.247-.152*i,2.431,.279,.146,p.pier,322)
      q.block(0,-.278-.28*i,-1.191-.152*i,2.443,.029,.028,p.brass,330)
    }
    for(const k of both)q.rod([k*1.122,0,-.15],[k*1.122,-1.981,-1.286],.039,p.bronze,330)
  }
}

function balloons(g){
  const c=g.c,{x,y,rise}=c.balloons
  const q=g.frame(x,y,0,0)
  const colours=[[1.281,.077,.063],[1.279,.693,.146],[.161,.79,1.131]]
  g.api.articulate(()=>{
    for(const [i,[u,v,z]] of [[-.212,0,1.486],[.042,.184,1.868],[.237,-.088,1.326]].entries()){
      const paint=colours[(i+c.styleIndex)%3]
      q.lathe(u,v,z,[[0,-.287],[.057,-.232],[.163,-.133],[.209,.015],
        [.191,.119],[.132,.192],[0,.242]],paint,330,12)
      q.lathe(u,v,z,[[.027,-.307],[.009,-.263]],paint,20,7)
      q.pipe([[u,v,z-.29],[u*.54,v*.73,.846],[.016,-.065,.534],
        [.064,.021,.313],[.009,.056,.198]],.0041,g.palette.paper,20,4)
    }
  },(v,i)=>{v[i+7]=v[i+6];v[i+8]=rise;v[i+6]=1018})
}

export function upperMarket(g){
  const c=g.c,{x,y,type}=c.island
  const q=g.frame(x,y,c.upper,0)
  q.spot(0,0,.004,2.442,2.197)
  if(type==='arcades')arcades(q)
  else if(type==='carousel')carousel(q)
  else barrow(q,type==='hiFi')
  if(c.anomaly)upperDoor(g)
  if(c.balloons)balloons(g)
}
