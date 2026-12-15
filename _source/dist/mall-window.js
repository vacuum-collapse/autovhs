import {printUV} from './printing.js'
import {domesticSeed,fitting} from './domestic.js'
import {pictureTube} from './picture-tube.js'
import {standingLamp} from './lamps.js'
import {luggage,hiFi} from './mall-bridge.js'

const {PI,sin,cos,min,max,hypot,abs,round,sign}=Math
const TAU=2*PI,both=[-1,1]
const front=[0,-1,0],up=[0,0,1]
const tint=(c,t)=>[c[0]*t,c[1]*t,c[2]*t]
const print=[[.429,.097,.067],[.519,.338,.123],[.047,.113,.171],[.151,.221,.103],
  [.663,.588,.491],[.269,.113,.148],[.094,.059,.044],[.334,.449,.431]]

// Sewn upholstery. The superellipse is sampled in the plane of the
// fabric, transformed round its lower seam and tipped into its support.
// A small pinch between adjacent pads keeps them separate in hard light.
function pad(g,x,y,z,w,d,h,tilt,color,cloth=30,soft=.438,wrinkle=.003){
  const n=24,m=10,c=cos(tilt),s=sin(tilt)
  const power=(u,p)=>sign(u)*abs(u)**p
  const orient=(a,b,t)=>[a,c*b+s*t,c*t-s*b]
  for(let j=0;j<=m;j++){
    const a=PI*(j/m-.5),r=power(cos(a),soft),H=power(sin(a),soft)
    const ring=power(cos(a),2-soft),vert=power(sin(a),2-soft)
    for(let i=0;i<=n;i++){
      const b=TAU*(i/n+.25)
      const u=r*power(cos(b),soft),v=r*power(sin(b),soft)
      const crush=(1-u*u)*sin(v*5.614+x)*H*wrinkle
      const local=orient(u*w*.5,v*d*.5,H*h*.5+crush)
      const normal=orient(power(cos(b),2-soft)*ring/w,power(sin(b),2-soft)*ring/d,vert/h)
      const t=1/(hypot(...normal)||1),N=normal.map(v=>v*t)
      const Q=[x+local[0],y+local[1],z+local[2]]
      const k=.777+.223*max(0,N[2])-.119*max(0,-H)
      const index=g.vertex(Q,N,cloth,i/n,j/m,color,k)
      if(i&&j)g.api.quad(index-n-2,index-n-1,index-1,index)
    }
  }
}

function suite(g,s){
  const p=g.palette,r=domesticSeed(s.seed^297)
  const cloth=[p.navy,p.evergreen,p.wine,p.zinc][s.tile%4]
  const fabric=tint(cloth,1.27)
  for(const k of both)for(const j of both){
    const x=k*.789,y=j*.327
    g.block(x,y,.084,.093,.088,.168,p.oak,333,.009)
    g.spot(x,y,.002,.421,.319)
  }
  g.spot(0,0,.0013,2.573,1.339)
  g.block(0,.01,.242,1.802,.781,.217,cloth,30,.043)
  if(s.tile%4===0){
    // Firm continuous seat, square timber feet and lumbar cushion in
    // the same proportions as the navy suite on catalogue page 80.
    g.block(0,.307,.631,1.773,.206,.664,cloth,30,.036)
    g.block(0,-.099,.409,1.428,.659,.169,fabric,30,.027)
    for(const k of both){
      g.block(k*.816,-.014,.436,.198,.847,.486,cloth,30,.024)
      g.rod([k*.816-.078,-.438,.658],[k*.816+.078,-.438,.658],.0028,fabric,30,5)
    }
    const cushion=g.rel(-.194,.118,0,-.064)
    pad(cushion,0,0,.628,.529,.167,.279,.257,p.ivory,30,.443,.013)
    return
  }
  g.block(0,.387,.516,1.731,.133,.641,tint(cloth,.797),30,.041)
  for(const k of both){
    pad(g,k*.837,.004,.444,.203,.848,.599,.005,fabric,30,.342)
    pad(g,k*.365,-.041,.411,.745,.764,.179,.01,fabric,30,.354)
    pad(g,k*.369,.306,.697,.759,.204,.523,.147,fabric,30,.466)
    const line=k*.365
    g.pipe([[line-.347,-.393,.416],[line-.262,-.421,.419],[line,-.423,.419],
      [line+.262,-.421,.418],[line+.347,-.393,.415]],.0033,tint(fabric,.71),30,5)
  }
  const cover=r()<.5?p.blush:p.ivory
  const face=g.rel(-.469,.101,0,-.418)
  pad(face,0,0,.676,.411,.172,.364,.266,cover,335,.591,.013)
  if(g.profile.clutter>.279){
    const cushion=g.rel(.423,.069,0,.393)
    pad(cushion,0,0,.662,.448,.195,.351,.271,p.ivory,30,.556,.01)
  }
}
function table(g){
  const p=g.palette
  g.spot(0,0,.003,1.26,.669)
  for(const k of both)for(const j of both){
    g.block(k*.364,j*.147,.173,.042,.049,.346,p.cherry,333)
    g.spot(k*.364,j*.147,.001,.153,.149)
  }
  g.block(0,0,.093,.758,.322,.036,p.cherry,333)
  g.block(0,0,.353,.869,.402,.043,p.oak,333,.008)
  g.lathe(.213,.006,.374,[[.064,0],[.062,.014],[.139,.067],[.154,.093],[.153,.103],
    [.138,.094],[.123,.067],[.047,.022],[0,.022]],p.navy,20,16)
  const m=g.rel(-.137,-.004,.375,.104)
  m.block(0,0,.007,.271,.283,.014,p.paper,20)
  m.rect(0,.059,.015,.255,.121,p.evergreen,20)
  m.label('HOME',0,.069,.016,.052,p.paper,.217,{normal:up,top:[0,1,0],font:'serif'})
  m.rect(-.066,-.066,.015,.114,.106,p.trim,20)
  for(let i=0;i<9;i++)m.rect(.054,-.02-i*.011,.015,.108,.004,p.slate,20)
}
function television(g,style){
  const axis=g.dir(front)
  pictureTube(fitting(g.api,g.X,g.Y,axis[0],axis[1],g.Z),style,'off')
}
function wheeled(g,style){
  const p=g.palette
  for(const k of both){
    for(const j of both){
      g.block(k*.373,j*.243,.043,.039,.049,.081,p.zinc,330)
      g.rod([k*.373-.02,j*.243,.032],[k*.373+.02,j*.243,.032],.03,p.iron,331,9)
      g.spot(k*.373,j*.243,.002,.145,.178)
    }
    g.block(k*.397,0,.221,.032,.581,.307,p.cherry,333)
  }
  g.block(0,0,.092,.818,.576,.035,p.cherry,333)
  g.block(0,.267,.217,.782,.025,.271,p.walnut,333)
  g.block(0,0,.371,.884,.611,.041,p.oak,333,.009)
  const r=domesticSeed(g.c.shopSeed)
  for(let i=0;i<11;i++){
    const w=.026+r()*.005,x=-.327+i*.032
    g.block(x,.007,.219,w,.166,.218,print[i%8],20)
    g.card(x,-.077,.272,.017,.041,p.paper,20)
  }
  g.block(.176,0,.149,.272,.223,.079,p.iron,20,.003)
  g.card(.179,-.113,.161,.173,.013,p.stainless,330)
  g.spot(0,0,.002,1.268,.913)
  television(g.rel(0,.002,.392),style)
}

function pelmet(g,w,d){
  const p=g.palette
  const y=d-.11,top=2.034,bottom=.021
  g.card(0,y+.031,1.256,w*.682,1.401,p.stainless,32)
  for(const k of both){
    g.block(k*w*.318,y,1.266,.051,.041,1.594,p.ivory,20)
    g.block(0,y,1.267+k*.733,w*.65,.044,.052,p.pier,20)
  }
  for(let i=0;i<12;i++){
    g.card(0,y-.027,1.936-i*.105,w*.611,.078,p.trim,20)
  }
  g.rod([-w*.406,y-.081,top+.035],[w*.406,y-.081,top+.035],.023,p.cherry,333,10)
  for(const k of both){
    const n=48,m=5
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/m
      const width=(.252+.027*(1-v))*w
      const x=k*(w*.42-width*u)
      const phase=u*TAU*7+.43*sin(v*4.63)
      const t=y-.079+.041*sin(phase)-.026*(1-v)
      const z=bottom+(top-bottom)*v+.01*(1-v)*sin(phase)
      const a=-k*7*TAU*.041*cos(phase)/width,f=1/hypot(a,1)
      const N=[a*f,-f,0]
      const row=g.vertex([x,t,z],N,30,u,v,p.granite,.746+.189*v)
      if(i&&j)g.api.quad(row-n-2,row-n-1,row-1,row)
    }
    for(let i=0;i<8;i++){
      const x=k*w*(.42-.252*i/7)
      g.rod([x,y-.08,top-.021],[x,y-.08,top+.056],.007,p.brass,330,6)
    }
  }
}

function ticket(g,line,price,w=.298){
  const p=g.palette
  g.block(0,0,.005,w,.107,.01,p.stainless,330)
  g.block(0,.017,.155,.018,.023,.31,p.zinc,330)
  g.block(0,-.012,.246,w+.018,.035,.217,p.iron,20)
  g.card(0,-.031,.246,w,.199,p.ivory,20)
  g.card(0,-.033,.307,w-.013,.066,p.burgundy,20)
  g.label(line,0,-.035,.307,.029,p.ivory,w-.042)
  g.label(price,0,-.035,.211,.06,p.ink,w-.044,{font:'serif'})
}
function livingRoom(g,s,w,d){
  const p=g.palette
  pelmet(g,w,d)
  const floor=g.rel(-.104,.888,.002,-.059)
  floor.rect(0,0,0,2.416,1.343,p.wine,335)
  for(const k of both){
    floor.rect(k*1.17,0,.0011,.041,1.255,p.trim,30)
    floor.rect(0,k*.634,.0012,2.377,.031,p.trim,30)
  }
  if(g.profile.density>.031){
    const x=-.146
    suite(g.rel(x,1.214,.004,-.026),s)
    if(s.tile%4===0&&w>4.33&&g.profile.density>.51){
      const stool=g.rel(-1.472,.828,.003,.157)
      stool.spot(0,0,.001,.922,.719)
      for(const k of both)for(const j of both)stool.block(.204*k,.197*j,.083,.061,.061,.166,p.oak,333)
      stool.block(0,0,.237,.538,.495,.204,p.navy,30,.026)
      stool.block(0,0,.368,.533,.492,.057,p.navy,30,.022)
    }
    if(g.profile.density>.228)table(g.rel(x,.411,.005,.053))
    if(g.profile.density>.142)wheeled(g.rel(w*.5-.573,1.149,.003,.121),s.tile%2)
  }
  const left=-w*.5+.356
  standingLamp(g.api,...g.p(left,1.351,0).slice(0,2),s.tile%2?'pleat':'vellum',.33,g.Z)
  if(g.profile.density>.031)ticket(g.rel(-w*.5+.501,.243,0,-.091),'TWO SEATER','£349',.363)
}

// These bays are across the void or behind a flight. Preserve the
// silhouette, illuminated counters and printed faces, without building
// every hidden side, jewel case, socket or ticket holder.
function acrossCourt(g,s,w,d,r){
  const p=g.palette,type=s.family
  const depth=.431+.259*r()
  const width=w*(.554+.221*r())
  const height=.357+.246*r()
  const colour=s.tile%2?p.trim:p.granite
  g.spot(0,.838,.002,width*1.25,depth*1.41)
  g.block(0,.838,height*.5,width,depth,height,colour)
  g.card(0,.837-depth*.5,.054,width,.108,p.iron)
  g.card(0,.837-depth*.5,height-.018,width,.025,p.brass,330)
  const q=g.rel(0,.838,height)
  if(type==='tv'){
    for(const k of both){
      q.block(k*.523,0,.224,.233,.246,.448,p.oak,333)
      q.card(k*.523,-.124,.227,.201,.409,p.iron,30)
      q.disc(k*.523,-.126,.167,.084,p.ink,20,8)
    }
    q.block(0,0,.149,.576,.406,.298,p.iron)
    for(let i=0;i<3;i++){
      q.card(0,-.205,.052+.101*i,.563,.087,p.zinc,330)
      q.card(-.024,-.206,.059+.101*i,.338,.043,p.ink,32)
    }
    g.label('STEREO',0,d-.02,1.596,.216,p.paper,w*.651,{tracking:.138})
  }else if(type==='shoes'){
    sheet(g,s.tile%2?'sale':'autumn',0,d-.019,1.469,1.524,1.016)
    for(const k of both){
      q.block(k*.443,0,.15,.334,.23,.3,p.border)
      for(let j=1;j<=3;j++)q.card(k*.443,-.117,.097*j,.335,.021,p.paper)
    }
    shoe(q.rel(0,0,0,.498),p.burgundy)
  }else if(type==='clock'){
    for(const k of both){
      const x=k*.379,z=k>0?.38:.504
      q.card(x,.026,z*.5,.037,z,p.zinc,330)
      q.disc(x,.021,z,.194,p.bronze,330,12)
      q.disc(x,.02,z,.174,p.ivory,20,12)
      for(const h of [1.32,3.69])q.rod([x,.015,z],[x+.138*cos(h),.015,z+.138*sin(h)],.008,p.ink,20,4)
    }
  }else if(type==='glasses'){
    q.card(0,0,.608,.564,1.216,p.paper)
    for(const [j,label] of ['E','F P','T O Z','L P E D'].entries()){
      q.label(label,0,-.008,.946-.21*j,.19-.032*j,p.ink,.46)
    }
    for(const k of both){
      q.card(k*.54,0,.134,.038,.268,p.stainless,330)
      for(const j of both)q.disc(k*.54+j*.057,-.001,.279,.055,p.navy,32,8)
    }
  }else if(type==='photo'||type==='travel'||type==='print'){
    if(type==='photo')sheet(g,'film',0,d-.01,1.363,.982,1.261)
    else if(type==='travel')poster(g.rel(0,d-.018,1.381),1.703,1.176,p.paint,'CORFU','7 NIGHTS £219',true)
    else poster(g.rel(0,d-.018,1.381),1.186,1.314,p.navy,'COPY','WHILE YOU WAIT')
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.242
      const h=.125+.104*r()
      q.block(x,0,h*.5,.218,.204,h,p.paper)
      q.card(x,-.103,h*.62,.211,.041,print[i])
    }
  }else{
    const rows=type==='gifts'?5:3
    g.card(0,d-.08,1.051,width,.963,p.walnut)
    for(let j=0;j<rows;j++){
      const z=.592+j*.921/rows
      g.card(0,d-.141,z,width,.037,p.oak,333)
      for(let i=0;i<12;i++){
        if(r()>.47+.543*g.profile.density)continue
        const x=(i-5.5)*width/12
        if(type==='gifts')sheet(g,'card'+((i+3*j+s.tile)%6),x,d-.103,z+.106,.115,.172)
        else g.card(x,d-.111,z+.116,width*.077,.204,print[(i+j*3)%print.length])
      }
    }
    for(let j=0;j<3;j++){
      const x=(j-1)*width*.177
      q.block(x,0,.067,.213,.25,.134,p.ivory)
      q.card(x,-.127,.091,.213,.064,print[j+s.tile])
    }
  }
}


export function windowDressing(g,s,w,d){
  if(s.hero)return livingRoom(g,s,w,d)
  const r=domesticSeed(s.seed^6974)
  if(g.profile.density<.027||r()>min(1,.116+g.profile.density*1.194))return
  if(!s.near)return acrossCourt(g,s,w,d,r)
  if(s.family==='gifts')return greetings(g,s,w,d,r)
  if(s.concession)return jointDisplay(g,s,w,d,r)
  const side=s.tile%2?1:-1
  const promo=g.rel(side*(w*.5-.34),.254,0,-.104*side)
  if(s.family==='travel'||s.family==='photo'||s.family==='print'){
    agency(g,s,w,d,r)
  }else if(s.family==='tv'){
    components(g,s,w,d,r)
  }else if(s.family==='shoes'){
    footwear(g,s,w,d,r)
  }else if(s.family==='clock'){
    watches(g,s,w,d,r)
  }else if(s.family==='glasses'){
    optician(g,s,w,d,r)
  }else{
    shelves(g,s,w,d,r)
  }
  if(r()<(s.lit?.766:.357)){
    const tags={
      tv:['SYSTEM','£279'],travel:['FROM','£219'],photo:['ONE HOUR','£3.99'],
      books:['PAPERBACKS','£3.99'],office:['A4 REAMS','£2.99'],music:['SINGLES','£1.99'],
      shoes:['LEATHER','£29.95'],clock:['BATTERIES','£2.50'],glasses:['FRAMES','£39'],print:['A4 COPIES','5p']
    }
    ticket(promo,...tags[s.family])
  }
}

// Merchants share the window, each with their own price card. Reuse
// the cases, kit and gift stock from the rest of the precinct.
function jointDisplay(g,s,w,d,r){
  const p=g.palette,side=s.tile%2?1:-1
  const deck=s.concession==='sound',bag=s.concession==='holiday',shoeShop=s.concession==='leather'
  const tone=[p.burgundy,p.navy,p.evergreen,p.zinc][s.tile%4]
  const art=deck?'sale':bag?'autumn':shoeShop?'friends':'film'
  const x=side*w*.221,width=min(w*.447,1.488)
  const back=g.rel(0,d-.082,0)
  back.block(0,0,1.276,w-.156,.119,2.189,tone)
  const height=deck||bag?.913:1.334
  const paper=deck||bag?1.373:.968
  back.block(x,-.068,1.553,paper+.038,.026,height+.038,p.brass,330)
  sheet(back,art,x,-.083,1.553,paper,height)
  back.label(deck?'CHARTS':bag?'GET AWAY':shoeShop?'LEATHER':'1 HOUR',
    -x,-.062,2.021,.138,p.ivory,width*.82,{font:'serif',tracking:.104})
  // The two plinths can be read separately even on the reflected side.
  const low=plinth(g.rel(x,.87),width,.681,.417+.161*r(),tone)
  const high=plinth(g.rel(-x,1.107),width,.856,.698+.276*r(),p.walnut)
  if(deck){
    hiFi(high.rel(-.026,.361,-.016))
    for(let i=-1;i<=1;i++){
      const sleeve=low.rel(i*.329,.063,0,-.127*i)
      sleeve.block(0,0,.161,.307,.046,.322,p.paper)
      sleeve.card(0,-.024,.165,.294,.294,print[s.tile+1-i])
      sleeve.disc(0,-.027,.179,.122,p.iron,20,14)
      sleeve.disc(0,-.029,.179,.041,p.honey,20,8)
    }
  }else if(shoeShop){
    luggage(high.rel(-.219,.042,0,-.152),p.cherry)
    luggage(high.rel(.232,-.173,0,.243),p.rubber)
    for(const k of both){
      const q=low.rel(k*.219,0,0,k*.361)
      q.block(0,0,.051,.346,.198,.102,p.ivory)
      shoe(q.rel(0,.041,.103),k>0?p.rubber:p.burgundy)
      shoe(q.rel(0,-.052,.103),k>0?p.rubber:p.burgundy)
    }
  }else{
    if(bag){
      luggage(high.rel(.182,.017,0,-.126),tone)
      luggage(high.rel(-.199,-.215,0,.138),p.cherry)
    }else{
      wrapped(high.rel(0,.019,0,.107),.589,.449,.342,p.paint,p.brass)
      wrapped(high.rel(.027,0,.344,-.15),.43,.281,.189,p.ivory,p.burgundy)
    }
    for(let i=0;i<4;i++){
      const q=low.rel((i-1.5)*.284,.02,0,.106*(1.5-i))
      q.block(0,0,.199,.256,.071,.395,p.paper)
      sheet(q,'card'+(s.tile+i)%6,0,-.037,.199,.249,.383)
    }
  }
  ticket(g.rel(-x,.275,0,-side*.149),...(
    deck?['SPECIAL','£149']:bag?['FLIGHTS','£189']:shoeShop?['CASE','£49']:['FROM','95p']))
}

function plinth(g,w,d,h,color){
  const p=g.palette
  g.block(0,0,.041,w-.068,d-.056,.079,p.iron,20)
  g.block(0,0,h*.5+.031,w,d,h-.063,color,20)
  g.block(0,0,h+.011,w+.02,d+.023,.022,p.wall,20)
  g.spot(0,0,.002,w*1.617,d*1.378)
  return g.rel(0,0,h+.022)
}
function poster(g,w,h,tone,title,line,travel=false){
  const p=g.palette
  g.card(0,0,0,w,h,p.ivory,20)
  if(title==='SALE'){
    sheet(g,'sale',0,-.003,0,w*.96,h*.944)
    return
  }
  if(title==='STEREO'){
    g.card(0,-.003,0,w*.961,h*.94,p.navy)
    sheet(g,'tv',0,-.005,h*.289,w*.946,w*.134)
    for(let i=0;i<17;i++){
      const n=(1+sin(1.919*i))*.047+.066
      g.card((i-8)*w*.05,-.005,h*(n-.134),w*.036,h*n*2,i>11?p.burgundy:p.trim)
    }
    g.label(line,0,-.007,-.293*h,.083*h,p.paper,w*.831)
    return
  }
  if(travel){
    // Use the print shop's offset landscape plate on a paper mount.
    const a=w*.474,b=h*.477
    g.surface([-a,-.003,-b],[a,-.003,-b],[-a,-.003,b],[a,-.003,b],front,116,
      title==='CORFU'?[.615,.893,.997]:p.ivory,2,null,
      (_,u,v)=>title==='CORFU'?[5.23-u*.82,v*.813]:[u+4,v])
    g.card(0,-.004,h*.32,w*.948,h*.22,tone,20)
  }else{
    g.card(0,-.003,.036*h,w*.946,h*.887,tone,20)
    // Four-colour proofs with a tiny untrimmed colour bar.
    for(let i=0;i<4;i++){
      const x=(i-1.5)*w*.118,y=-.004-i*.0005,z=h*(.109-.048*i)
      g.card(x,y,z,w*.287,h*.201,[print[2],p.burgundy,print[1],p.paper][i])
      if(i===3)for(let j=0;j<5;j++)g.card(x+(j-2)*w*.046,y-.0005,z-.054*h,.035*w,.031*h,print[j])
    }
    sheet(g,'card4',w*.189,-.006,.002*h,.101*w,.132*h)
  }
  g.label(title,0,-.007,.324*h,.116*h,p.paper,w*.86,{font:'serif',tracking:.093})
  g.label(line,0,-.007,-.293*h,.083*h,p.paper,w*.831)
  for(const k of both)g.block(0,-.004,k*h*.501,w+.016,.02,.018,p.zinc,330)
}
function agency(g,s,w,d,r){
  const p=g.palette,travel=s.family==='travel'
  for(const k of both){
    const q=g.rel(k*w*.227,.321,1.456,r()*.032)
    const head=travel?k>0?'TENERIFE':'CORFU':k>0?'PRINT':'COPY'
    const line=travel?k>0?'7 NIGHTS £249':'7 NIGHTS £219':k>0?'WHILE YOU WAIT':'FROM £2.99'
    const width=min(s.family==='photo'?.921:1.071,w*.364)
    if(s.family==='photo'){
      q.card(0,.002,0,width+.046,1.264,p.pier)
      sheet(q,k>0?'film':'friends',0,-.001,0,width,1.231,0,true)
      for(const d of both)q.block(0,.001,d*.628,width+.069,.026,.023,p.zinc,330)
    }else poster(q,width,1.231,k>0?p.paint:p.navy,head,line,travel)
    for(const j of both)q.rod([j*width*.39,0,.602],[j*width*.39,0,.966],.003,p.stainless,330,4)
  }
  const q=plinth(g.rel(0,.965),w*.823,.681,.629,p.trim)
  if(travel){
    for(let i=0;i<5;i++){
      const u=(i-2)*w*.121
      const center=q.rel(u,-.162)
      center.block(0,0,.074,.193,.26,.148,p.paper,20)
      center.rect(0,.051,.149,.181,.113,print[i+1],20)
      center.card(0,-.131,.063,.193,.019,p.navy,20)
    }
  }else{
    // C-41 roll packs, including the partly depleted front row.
    for(let i=-4;i<=4;i++)for(let j=0;j<2+round(r()*g.profile.clutter*4);j++){
      const x=i*.164,z=.048+j*.096
      q.block(x,-.103,z,.16,.133,.093,j%2?p.blush:p.ivory,20)
      q.card(x,-.171,z+.021,.152,.036,p.burgundy,20)
      q.card(x-.043,-.172,z-.011,.049,.015,p.navy)
      if(s.family==='photo')sheet(q,'film',x+.046,-.173,z,.058,.076)
    }
  }
}

function components(g,s,w,d,r){
  const p=g.palette
  const center=plinth(g.rel(0,1.083),w*.674,.787,.344,p.slate)
  const chosen=g.c.stores.find(b=>b.family==='tv'&&!b.closed&&!b.vacant&&b.near)
  if(s===chosen&&g.profile.density>.47)television(center,1)
  else{
    // The amp, cassette deck and tuner share a wavering display stack.
    for(let i=0;i<3;i++){
      const a=center.rel(.026*(r()-.5),0,i*.133,(r()-.5)*.064*g.profile.disorder)
      a.block(0,0,.066,.519,.372,.132,p.iron,20)
      a.card(0,-.189,.071,.471,.1,p.zinc,330)
      a.card(-.064,-.193,.084,.257,.038,p.ink,32)
      a.disc(.171,-.196,.061,.041,p.stainless,330,12)
      for(let j=0;j<5;j++)a.card(-.174+.049*j,-.193,.035,.027,.014,p.ink)
    }
  }
  for(const k of both){
    const q=center.rel(k*min(w*.237,.791),0)
    q.block(0,0,.307,.324,.361,.611,p.walnut,333)
    q.card(0,-.182,.307,.287,.577,p.iron,30)
    for(let i=0;i<2;i++){
      q.disc(0,-.184,.176+i*.294,i?.079:.131,p.ink,331,12)
      q.disc(0,-.186,.176+i*.294,i?.027:.069,p.zinc,330,9)
    }
  }
  poster(g.rel(0,d-.031,1.59),1.389,.931,p.navy,'STEREO','HI-FI SYSTEMS')
}
function shoe(g,upper){
  const p=g.palette
  // Stations taken from a low-cut leather shoe. Width changes across
  // the instep. A separate dark sole stays flat against the shelf.
  const stations=[[-.133,.027,.089],[-.111,.036,.091],[-.064,.034,.077],[-.027,.036,.083],
    [.019,.045,.066],[.069,.048,.048],[.118,.036,.044],[.139,.013,.031]]
  const section=[[-1,0],[-1,.17],[-.971,.4],[-.713,.811],[0,1],[.703,.817],[.976,.41],[1,.17],[1,0]]
  for(let i=0;i<stations.length;i++){
    const [x,w,h]=stations[i]
    for(let j=0;j<section.length;j++){
      const [u,v]=section[j],N=[0,u*.816,v],s=1/(hypot(...N)||1)
      const row=g.vertex([x,u*w,v*h],N.map(a=>a*s),20,i/7,j/8,j<2||j>6?p.rubber:upper)
      if(i&&j)g.api.quad(row-10,row-9,row-1,row)
    }
  }
  g.rect(-.077,0,.081,.075,.047,p.iron,20)
}
function footwear(g,s,w,d,r){
  const p=g.palette
  for(let i=0;i<3;i++){
    const x=(i-1)*min(w*.284,.926)
    const q=plinth(g.rel(x,.668,i===1?.003:0),.64,.52,i===1?.641:.342,i===1?p.granite:p.trim)
    const leather=i===1?p.burgundy:i?p.ivory:p.walnut
    for(const k of both){
      shoe(q.rel(k*.107,k*.086,0,1.06+r()*.131),leather)
    }
  }
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.393
    const n=1+round(g.profile.clutter*r()*3)
    for(let j=0;j<n;j++){
      const q=g.rel(x,1.457,j*.139,(r()-.5)*g.profile.disorder*.07)
      q.block(0,0,.064,.349,.207,.128,p.border,20)
      q.block(0,0,.124,.354,.212,.03,p.ivory,20)
      q.card(.116,-.104,.064,.08,.051,p.paper)
    }
  }
  poster(g.rel(0,d-.048,1.503),1.561,1.049,p.burgundy,'SALE','UP TO HALF PRICE')
}

function watches(g,s,w,d,r){
  const p=g.palette
  const q=plinth(g.rel(0,1.187),w*.721,.502,.766,p.oak)
  for(let i=0;i<5;i++){
    const x=(i-2)*w*.126,z=.274+.225*(i%2),a=r()*TAU
    q.rod([x,.024,0],[x,.024,z],.018,p.zinc,330,5)
    q.disc(x,0,z,.167,p.bronze,330,14)
    q.disc(x,-.015,z,.151,p.paper,20,14)
    for(const k of both){
      q.card(x+k*.132,-.016,z,.026,.009,p.ink)
      q.card(x,-.016,z+k*.132,.009,.026,p.ink)
    }
    for(let j=0;j<2;j++){
      const t=a+j*1.927,radius=.096+j*.029
      q.rod([x,-.018,z],[x+radius*sin(t),-.018,z+radius*cos(t)],.006,p.ink,20,4)
    }
  }
  const width=min(2.52,w*.714)
  sheet(g,s.i<11?'clock':'clockB',0,d-.023,1.842,width,width/7)
}
function optician(g,s,w,d,r){
  const p=g.palette
  const q=plinth(g.rel(0,.913),w*.72,.417,.64,p.paint)
  const board=q.rel(-w*.207,.13,.693)
  board.card(0,0,0,.568,.932,p.paper)
  for(const [j,text] of ['E','F P','T O Z','L P E D','P E C F D','E D F C Z P'].entries()){
    const n=j/5
    board.label(text,0,-.009,.319-.145*j,.157-.113*n,p.ink,.473)
  }
  for(let j=0;j<3;j++){
    const z=.236+j*.253
    q.block(w*.11,.013,z,1.21,.178,.018,p.stainless,330)
    for(let i=0;i<4;i++){
      const x=w*.11+(i-1.5)*.269
      const frame=[p.bronze,p.navy,p.burgundy,p.paint][i]
      const tint=(j+i)%2?p.navy:p.trim
      for(const k of both){
        q.disc(x+.031*k,-.079,z+.033,.025,frame,330,8)
        q.disc(x+.031*k,-.08,z+.033,.022,tint,32,8)
        q.rod([x+k*.054,-.079,z+.041],[x+k*.051,.06,z+.012],.003,frame,330,4)
      }
      q.card(x,-.081,z+.034,.021,.005,p.zinc,330)
    }
  }
  for(const k of both)q.rod([w*.11+k*.581,0,0],[w*.11+k*.581,0,.819],.017,p.zinc,330,6)
}
// Flatwork in a display needs just four vertices. Tilt the entire
// physical sheet about its long edge without stretching the print.
function sheet(g,key,x,y,z,w,h,tilt=0,gloss=false){
  const c=cos(tilt),s=sin(tilt),N=[0,-c,s]
  const L=g.lit([x,y,z],N,g.palette.white,1.072)
  let a
  for(const v of [1,0])for(const u of [0,1]){
    const q=[x+(u-.5)*w,y+(.5-v)*h*s,z+(.5-v)*h*c]
    a=g.vertex(q,N,gloss?601:600,...printUV(key,u,v),g.palette.white,1,L)
  }
  g.api.quad(a-3,a-2,a-1,a)
}
function wrapped(g,w,d,h,colour,bow,under=false){
  const p=g.palette,r=.027
  g.block(0,0,h*.5,w,d,h,colour)
  g.card(0,-d*.5-.001,h*.5,r,h,bow,330)
  g.rect(0,0,h+.001,r,d,bow,330)
  g.rect(0,0,h+.0016,w,r,bow,330)
  for(const k of both){
    const q=g.rel(k*(w*.5+.001),0,h*.5,-k*PI*.5)
    q.card(0,0,0,r,h,bow,330)
    if(under)continue
    const a=g.rel(0,0,h,k*.111)
    const path=[[0,0],[.022,.03],[.059,.047],[.076,.042],[.066,.022],[.044,.013],[0,0]]
    let id
    for(let i=0;i<path.length;i++){
      const [x,z]=path[i]
      for(const j of both)id=a.vertex([x*k,j*r*.5,z+.004],up,330,i/path.length,j*.5+.5,bow)
      if(i)a.api.quad(id-3,id-2,id-1,id)
    }
  }
  g.card(-w*.26,-d*.5-.0015,h*.679,.067,.039,p.paper)
  g.card(-w*.26,-d*.5-.002,h*.68,.052,.006,p.burgundy)
}
function spinner(g,r){
  const p=g.palette
  g.spot(0,0,.002,.627,.611)
  g.lathe(0,0,0,[[.223,0,.411],[.221,.022],[.19,.042],[.046,.058],[.031,.083]],p.trim,330,12)
  g.rod([0,0,.041],[0,0,1.536],.019,p.zinc,330,7)
  const rows=6,pitch=.178
  for(let i=0;i<4;i++){
    const q=g.rel(0,0,0,PI*i*.5)
    // The backs of the opposite cards would be visible through any
    // missing pockets. A square steel drum carries the four wire racks.
    q.card(0,-.139,.917,.278,1.154,p.paint)
    q.rect(0,-.091,.342,.363,.183,p.zinc,330)
    for(let j=0;j<rows;j++){
      const z=.36+j*pitch
      const t=-.204-j*.004
      q.rect(0,t+.043,z,.341,.087,p.iron)
      q.card(0,t,z,.34,.009,p.stainless,330)
      q.card(0,t-.005,z+.066,.339,.005,p.zinc,330)
      for(const k of both){
        if(r()>.551+.398*g.profile.density)continue
        const n=Math.floor(r()*6)
        sheet(q,'card'+n,k*.084,t+.023,z+.109,.14,.21,.157,true)
      }
    }
    for(const k of [-1,0,1])q.rod([k*.17,-.206,.339],[k*.17,-.231,1.457],.004,p.zinc,330,4)
  }
  g.block(0,0,1.466,.329,.329,.013,p.stainless,330)
  g.lathe(0,0,1.478,[[.027,0],[.041,.039],[.028,.065],[0,.077]],p.brass,330,8)
}
function greetings(g,s,w,d,r){
  const p=g.palette
  const rows=8,pitch=.147
  const count=min(21,Math.floor((w-.371)/.161)),width=count*.161
  const base=d-.638
  g.block(0,base+.213,.189,width+.042,.601,.378,p.trim,20)
  g.block(0,d-.07,1.0,width+.046,.086,1.673,p.oak,333)
  for(const k of both)g.block(k*(width*.5+.016),base+.181,1.03,.032,.458,1.66,p.trim,20)
  for(let j=0;j<rows;j++){
    const z=.379+j*pitch,t=base+j*.049
    g.rect(0,t+.114,z,width,.241,p.paper)
    g.card(0,t-.012,z+.013,width,.027,p.trim)
    g.card(0,t+.053,z+.086,width,.179,p.wall)
    for(let i=0;i<count;i++){
      if(r()>.458+.531*g.profile.density)continue
      const x=(i-(count-1)*.5)*.161
      const h=.173+.037*r()
      const key='card'+Math.floor(6*r())
      const lean=.119+.127*g.profile.disorder*r()
      const drift=.016*g.profile.disorder*(r()-.5)
      sheet(g,key,x+drift,t+.004+h*sin(lean)*.5,z+h*cos(lean)*.5,h*.6667,h,lean)
    }
    g.card(0,t-.014,z+.038,width,.006,p.zinc,330)
  }
  const cap=rows*pitch+.529
  for(const k of [-1,0,1]){
    const x=k*width*.333
    g.block(x,d-.127,cap,width*.33,.079,.161,p.trim,20)
    g.card(x,d-.169,cap,width*.323,.148,[p.evergreen,p.burgundy,p.navy][k+1])
    g.label(['Wedding','Birthday','With love'][k+1],x,d-.172,cap,.076,p.ivory,width*.288,{font:'serif'})
  }
  const pos=s.k*(w*.5-.511)
  spinner(g.rel(pos,.507,0,r()*.847),r)
  const widthBox=min(1.523,w*.427)
  const q=plinth(g.rel(-pos*.16,.571),widthBox,.566,.367,p.burgundy)
  const a=q.rel(-widthBox*.256,.025,0,-.093)
  wrapped(a,.354,.289,.227,p.blush,p.brass)
  wrapped(q.rel(.155,-.031,0,.091),.312,.271,.261,p.evergreen,p.ivory,g.profile.clutter>.25)
  if(g.profile.clutter>.25)wrapped(q.rel(.155,-.018,.263,-.077),.219,.186,.146,p.burgundy,p.brass)
  const f=g.rel(-pos,.629,.053,-s.k*.217)
  // An oversized card on a spring clip stays beneath the track lights.
  f.spot(0,0,-.051,.647,.415)
  f.block(0,0,-.027,.426,.296,.052,p.trim)
  f.block(0,.044,.533,.046,.054,1.097,p.brass,330)
  f.block(0,.011,1.133,.51,.041,.752,p.ivory)
  sheet(f,'card'+(s.seed%6),0,-.012,1.133,.481,.721)
  f.card(0,-.014,.823,.38,.077,p.burgundy)
  f.label('from 95p',0,-.015,.823,.046,p.paper,.351,{font:'regular'})
}


function shelves(g,s,w,d,r){
  const p=g.palette,media=s.family==='music',files=s.family==='office'
  const columns=3,rows=4,l=.817
  let index=0
  for(let i=0;i<columns;i++){
    const x=(i-(columns-1)*.5)*l
    const q=g.rel(x,d-.37)
    const height=media?.231:files?.349:.297
    const z0=.271,h=z0+rows*height
    q.block(0,.127,h*.5,l-.016,.039,h,p.walnut,333)
    for(const k of both)q.block(k*(l*.5-.022),0,h*.5,.035,.284,h,p.oak,333)
    for(let j=0;j<=rows;j++){
      const z=z0+j*height
      q.block(0,0,z,l-.043,.259,.034,p.oak,333)
      if(j===rows)continue
      const empty=(1-g.profile.density)*.61+.139*r()
      const n=max(1,round((media?18:files?11:13)*(1-empty)))
      let u=-l*.5+.043
      const outward=!files&&j>0&&i!==1&&r()<.577+.301*g.profile.ornament
      if(outward){
        const x=u+.077
        const title=(i+j)%2?'Spring':'Low Tide'
        const he=media?.142:.209
        q.block(x,-.027,z+.018+he*.5,.146,.039,he,print[(j+i)%print.length])
        sheet(q,(i+j)%2?'card4':'card5',x,-.049,z+.018+he*.5,.137,he-.009)
        q.card(x,-.051,z+.019+he*.215,.137,.047,p.navy)
        q.label(title,x,-.052,z+.019+he*.215,.019,p.paper,.125,{font:'serif'})
        u+=.168
      }
      for(let t=0;t<n;t++){
        const span=media?.023+.012*r():files?.057+.009*r():.041+.011*r()
        const high=media?.131:files?.306:.171+.067*r()
        const x=u+span*.5,y=-.114+.047*r()
        if(x>l*.5-.061)break
        const cover=print[(index++ + i)%print.length]
        const mid=z+.017+.5*high,depth=.104-y
        q.card(x,y,mid,span-.001,high,cover,20)
        q.rect(x,y+depth*.5,z+.017+high,span-.002,depth,media?cover:p.paper,20)
        if(!t||t===n-1||x+span>l*.5-.061){
          const k=!t?-1:1
          q.rel(x+k*(span-.001)*.5,y+depth*.5,mid,-k*PI*.5).card(0,0,0,depth,high,cover)
        }
        if(files){
          q.card(x,y-.001,z+.219,span*.731,.129,p.paper)
          q.card(x,y-.001,z+.086,.019,.019,p.ink)
        }else if(t%3===0)q.card(x,y-.001,z+.053,span-.003,.016,p.paper)
        u+=span
      }
    }
  }
  const center=plinth(g.rel(0,.627),min(w*.651,1.647),.49,.429,p.granite)
  const count=files?5:6
  const depth=media?.132:files?.303:.234,width=media?.143:files?.218:.157
  for(let i=0;i<count;i++){
    const x=(i-(count-1)*.5)*(files?.276:.202)
    const n=1+round(g.profile.clutter*(media?6:files?3:4))
    const y=.066*(r()-.5)
    for(let j=0;j<n;j++){
      const h=media?.013:files?.051:.024
      const a=(r()-.5)*g.profile.disorder*(files?.105:.171)
      const q=center.rel(x,y+.011*(r()-.5),j*h,a)
      const cover=print[(i+j)%print.length]
      q.block(0,0,h*.5,width,depth,h,files?p.paper:cover)
      if(files){
        q.card(0,-depth*.5-.001,h*.553,.214,.026,cover)
        if(j===n-1)q.label('A4',.057,-depth*.5-.002,h*.553,.019,p.paper,.043)
      }else if(j===n-1){
        const l=width*.47,t=depth*.481
        q.surface([-l,-t,h+.0005],[l,-t,h+.0005],[-l,t,h+.0005],[l,t,h+.0005],up,600,p.white,1,
          null,(_,u,v)=>printUV(['card4','card5','card0'][i%3],u,1-v))
      }
    }
  }
}
