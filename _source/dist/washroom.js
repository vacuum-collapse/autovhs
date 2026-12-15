import {domesticSeed,fitting} from './domestic.js'

const ivory=[.745,.695,.545],enamel=[.83,.789,.693],wood=[.243,.117,.053]
const steel=[.591,.633,.711],dark=[.038,.036,.031]
const tint=(c,a)=>c.map(x=>a*x)
const up=[0,0,1],down=[0,0,-1]
const trim=[[0,0],[.007,.014,.61],[.016,.017,1.237],[.025,.011,.819],
  [.051,.014,.867],[.063,.021,1.181],[.077,0,.617]]

export function bathroomLayout({c,a,b,lo,hi,half,bays,gates,width,exit,depth,wall,H,profile,practicals}){
  const r=domesticSeed((profile?.seed??1)^0x567eb33)
  const family=domesticSeed((profile?.family??1)^0x8bf362)
  const complexity=profile?.complexity??.5
  const fixtures=Math.floor(3*family()),band=family(),course=family(),paint=family()
  const mirrors=[]
  const floorRuns=[[lo-.031,hi+.031,0,a+.156,.158],[exit-1.159,exit+1.159,b,depth,.16]]
  for(let i=1;i<gates.length-1;i++){
    const g=gates[i]
    floorRuns.push([g.x-width*.5,g.x+width*.5,g.y,g.y+.156,.21])
  }
  // Alternate a water closet, airing cupboard and a frosted light well.
  // Leave the through route and the two operating positions untouched.
  for(const [i,bay] of bays.entries()){
    const s=bay.hand
    bay.key=Math.floor(r()*4294967296)
    bay.print=Math.floor(3*r())
    bay.opal=r()
    bay.grille=r()
    bay.air=r()
    // In the twin-opal version the useful light is lower and divided
    // between two fittings. The old centre light would float in space.
    if(bay.opal<.414&&bay.lightOn){
      const lamp=practicals.findIndex(l=>l[2]===2.022&&l[1]===bay.vanity)
      if(lamp>=0)practicals.splice(lamp,1,...[-1,1].map(side=>[
        c-s*(half-.211),bay.vanity+side*.618,1.675,.137,1.274,.992,.678,.061,.092]))
    }
    mirrors.push({point:[c-s*(half-.151),bay.vanity,1.5345],normal:[s,0,0],width:.97,height:.717})
    const type=['wc','linen','well'][(i+fixtures)%3]
    const hand=r()<.557||type==='well'?s:-s
    const begin=bay.vanity+.87,end=bay.end-(hand===s?1.203:.589)
    const span=Math.min(end-begin,.94+1.043*complexity+.451*r())
    if(span<1.024||r()>.614+.38*complexity&&i!==1)continue
    const y=begin+span*.5+(end-begin-span)*(.176+.61*r())
    const recess={side:hand,mid:y,start:y-span*.5,end:y+span*.5,width:span,role:type,
      depth:type==='wc'?1.176+.354*r():type==='linen'?.596+.093*r():.423+.362*r(),
      head:2.144+.213*r(),sill:type==='well'?.853:0}
    bay.recess=recess
    if(type==='well')
      practicals.push([c+hand*(half-.087),y,1.68,.22+.256*r(),.316,.614,1.081,.19,.551])
    if(type==='wc')practicals.push([c+hand*(half+recess.depth*.571),y,2.348,.186,.942,1.088,1.239,.117,.118])
  }
  for(const s of [-1,1]){
    let start=a+.156
    const x=c+s*half
    for(const bay of bays){
      const cut=bay.recess
      if(!cut||cut.side!==s)continue
      const {start:y,end:Y,depth:d,head,sill}=cut,X=x+s*d
      wall(x,start,x+s*.12,y)
      wall(x,y-.12,X,y)
      wall(X,y-.12,X+s*.12,Y+.12)
      wall(x,Y,X,Y+.12)
      wall(x,y,x+s*.12,Y,head,H)
      if(sill)wall(x,y,x+s*.12,Y,0,sill)
      start=Y
    }
    wall(x,start,x+s*.12,b)
  }
  return {floorRuns,mirrors,plaster:true,band,course,paint}
}

// A joint is narrower than a pixel through much of the walk. Filter both
// the dark grout and the polished radius of the biscuit around it.
export const tileShader=`
  }else if(kind==270||kind==271||kind==272){
    bool floorTile=kind==270;
    vec2 p=uv;
    float style=floor(p.x*.5);
    p.x-=2.*style;
    float width=floorTile?.0072:.0108;
    vec2 cell=min(p,1.-p);
    float gap=edge(cell);
    float grout=line(gap,width);
    float reveal=1.-smoothstep(.0,.042,gap);
    vec3 chips=tex(patina,plane*vec2(.781,1.216));
    vec3 glaze=tex(wear,plane*2.159+.051*chips.gb);
    float lime=.871+.196*glaze.g+.096*chips.b-.11*muck;
    float nearDrain=floorTile?1.:lower;
    float stain=smoothstep(.187,.721,1.-glaze.r)*upkeep.z*(1.-upkeep.x);
    c=vec3(lime)*(1.-.249*muck*nearDrain-.146*stain);
    if(floorTile&&style>.5){
      // A black cabochon at the shared corner of four ivory octagons.
      float cut=cell.x+cell.y;
      float stone=1.-smoothstep(.113,.136,cut);
      c*=1.-.763*stone;
      grout=max(grout,line(cut-.127,.0078));
    }
    if(kind==272){
      vec2 q=abs(p-.5);
      float ridge=line(q.y-.351,.013)+line(q.y-.427,.008);
      float leaf=length(vec2(q.x-.254,q.y*1.63));
      float ribbon=line(leaf-.231,.018)+line(q.x+q.y-.351,.016);
      float faded=1.-smoothstep(.011,.248,length(fwidth(p)));
      c+=vec3(.301,.284,.221)*(ridge+.659*ribbon)*faded;
    }
    c*=1.-(.453+.284*upkeep.z+.183*stain)*grout+.114*reveal;
    vec3 T=abs(n.x)>.83?vec3(0.,1.,0.):vec3(1.,0.,0.);
    vec3 B=floorTile?vec3(0.,1.,0.):vec3(0.,0.,1.);
    vec2 lip=(1.-smoothstep(vec2(.003),vec2(.026),cell))*sign(p-.5);
    vec3 bump=normalize(n+.108*(T*lip.x+B*lip.y)+(.017+.018*upkeep.z)*(glaze.gbr-.51));
    vec3 R=reflect(-v,bump);
    float rough=.083+.062*upkeep.z+.036*chips.r+.067*stain;
    highlight(R,rough,(floorTile?.141:.108)*(1.-.836*grout));
    spec+=vec3(.017,.023,.025)*pow(1.-facing,3.)*(1.-grout);
    if(floorTile)polished=.714*(1.-grout)*(1.-.391*upkeep.z-.173*stain);
  }else if(kind==273){
    // Fired vitreous china. A little cold glazing gathers near the foot.
    vec3 fired=tex(patina,plane*2.871);
    float luster=.864+.213*fired.g-.106*muck-.054*upkeep.z;
    c=vec3(luster)*(1.-.119*lower);
    vec3 R=reflect(-v,normalize(n+.014*(fired.bgr-.479)));
    highlight(R,.074+.063*finish.r,.169);
    spec+=vec3(.049,.057,.063)*pow(1.-facing,3.)*smoothstep(.018,.19,L.g);
    spec+=vec3(.041)*exp(-abs(R.z-.366)*46.)*smoothstep(.041,.21,L.g);
  }else if(kind==278){
    // Wire-reinforced obscure glazing over a private ventilation shaft.
    vec2 p=uv*vec2(8.,6.);
    vec2 square=abs(fract(p)-.5);
    vec3 dust=tex(patina,plane*vec2(2.788,.391));
    float rib=.47+.51*cos(p.x*6.283+.114*dust.b);
    float wire=line(.5-max(square.x,square.y),.016);
    float shift=sin(plane.x*5.-v.y*2.+rib*1.952);
    float tone=.481+.241*uv.y+.126*rib+.14*shift+.194*dust.g-.158*muck;
    c=vec3(.141,.263,.421)*tone*(1.-.46*wire);
    irradiance=vec3(1.);
    highlight(reflect(-v,normalize(n+.113*(dust.bgr-.5))),.116,.132);
`

export function bathPassages(room,api){
  const {gates,floorRuns}=room.custom
  for(const [x,X,y,Y] of floorRuns){
    api.face([x,y,2.76],[X-x,0,0],[0,Y-y,0],down,28,.297)
  }
  for(const {x,y,width=room.custom.width} of gates){
    const o=fitting(api,x,y+.078)
    for(const s of [-1,1]){
      o.box(s*(width*.5-.014),0,.003,.073,.226,2.139,ivory,260)
      o.box(s*(width*.5-.059),-.018,.003,.024,.021,2.124,wood,263)
    }
    o.box(0,0,2.102,width+.063,.234,.046,ivory,260)
    o.box(0,0,.001,width,.29,.012,wood,263)
    for(const side of [-1,1]){
      const front=fitting(api,x,y+.078+.109*side,0,side)
      front.frame(0,.005,-.098,width+.137,2.29,trim,ivory,260)
      for(const s of [-1,1])front.box(s*(width*.5+.039),.021,.001,.114,.044,.162,ivory,260)
      o.box(0,side*.114,.013,width-.123,.014,.003,steel,31)
    }
    // A brass strike and traces of three hinge leaves. The doors themselves
    // are missing from the wall between these paired bathrooms.
    for(const z of [.244,1.074,1.863]){
      o.box(width*.5-.053,.034,z,.005,.056,.09,wood,263)
      o.bar([width*.5-.05,.054,z],[width*.5-.05,.054,z+.091],.008,steel,43)
    }
    o.box(-width*.5+.056,.032,.968,.008,.072,.149,steel,43)
    o.box(-width*.5+.062,.042,1.007,.005,.036,.046,dark,260)
  }
}

function tile(api,x,y,z,w,h,axis,n,col,m,pattern=0,base=null){
  for(let j=0;j<=1;j++)for(let i=0;i<=1;i++){
    const p=[x+(axis===1?0:i*w),y+(axis===1?i*w:axis===2?j*h:0),z+(axis===2?0:j*h)]
    const l=base||api.light(...p,n,m===270)
    const k=api.vert(p,n,m,i+2*pattern,j,l.map((a,b)=>a*col[b]))
    if(i&&j)api.quad(k-3,k-2,k-1,k)
  }
}

export function bathEnvelope(api,room,bay,index,glaze){
  const {c,half,gates,band,course,paint,suites}=room.custom
  const {start:a,end:b,hand:s,vanity:basin,recess:cut}=bay
  const p=room.profile,blue=glaze[bay.color],ivoryTile=tint(enamel,.958)
  const center=(a+b)*.5
  const floorStyle=course<.422&&p.ornament>.291?1:0
  const tileSize=suites&&bay.half>3.19?.321:course<.422?.219:.241+.061*course
  const nx=Math.round(half*2/tileSize),ny=Math.round((b-a)/tileSize)
  const W=2*half/nx,D=(b-a)/ny
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const x=c-half+i*W,y=a+j*D
    const border=i===1||j===1||i===nx-2||j===ny-2
    const inlay=suites&&((bay.role==='turn'||bay.role==='shower')&&i%4===1&&j%4===1||
      bay.role==='airing'&&Math.min(i,nx-i-1)===3||bay.pair&&(i+j)%2===0)
    const col=border||inlay?blue:(i+j)%2?ivory:ivoryTile
    const xx=(x+W*.5-c)*s,yy=y+D*.5
    let tub=Math.hypot(Math.max(0,.24-xx),Math.max(0,b-yy-.811))
    let wash=Math.hypot(xx+half-.325,yy-basin)
    if(suites){
      tub=wash=Infinity
      for(const unit of bay.ends)tub=Math.min(tub,Math.hypot(
        Math.max(0,.24-unit.hand*(x+W*.5-unit.x)),Math.max(0,b-yy-.811)))
      for(const unit of bay.basins)wash=Math.min(wash,Math.hypot(xx+half-.325,yy-unit.vanity))
    }
    const ao=(1-.602*Math.exp(-6.07*tub))*(1-.531*Math.exp(-wash*6.513))
    tile(api,x,y,.005,W,D,2,up,tint(col,ao),270,border?0:floorStyle)
  }
  // The horizontal datum continues through each indentation. The last
  // cut tile in a run meets a contrasting edge strip on the next wall.
  function wall(x,y,n,len,rows=11){
    const axis=n[0]===0?0:1
    const metro=bay.surface==='metro',upright=bay.surface==='fluted'
    const frieze=bay.surface==='frieze'
    const count=Math.ceil(len/(metro?.377:upright?.132:.184+.045*band)),w=len/count
    const pos=(u,z)=>[x+(axis?0:u),y+(axis?u:0),z]
    for(let i=0;i<count+(metro?1:0);i++)for(let j=0;j<rows;j++){
      const offset=metro&&j%2?.5:0,a=Math.max(0,i-offset)
      const span=metro?Math.min(i+1-offset,count)-a:1
      if(!span)continue
      const course=j===0||j===6||j===10
      const insert=band<.293&&p.ornament>.301&&j===8&&(i+1)%5===0
      let col=insert?tint(blue,.431):course?tint(blue,.668):j<6?blue:enamel
      if(metro)col=j===0||j===9?blue:j===1||j===5?tint(blue,.597):ivoryTile
      if(upright)col=course?tint(blue,.558):j>6?ivory:(i%3===1?blue:tint(enamel,.876))
      if(frieze)col=j===0||j===8?blue:j===7||j===9?tint(blue,.47):
        j<4&&(i+j)%2?blue:ivoryTile
      const z=.005+j*.189
      const lum=api.light(...pos((a+.5*span)*w,z+.094),n)
      const tone=.971+.032*Math.cos(i*17+j*419)
      const ceramic=j===(frieze?8:metro?9:6)&&p.ornament>.278?272:271
      tile(api,...pos(a*w,z),w*span,.189,axis,n,tint(col,tone),ceramic,0,lum)
    }
    const cx=x+(axis?0:len/2),cy=y+(axis?len/2:0)
    const o=fitting(api,cx,cy,n[0],n[1])
    for(const z of [.015,1.124,.005+rows*.189]){
      if(z>.01+rows*.189)continue
      o.box(0,.016,z,len,.032,.024,tint(blue,.814),273)
      o.panel(0,.035,z+.016,len,.006,enamel,273,.921)
    }
    if(rows===11){
      o.panel(0,0,2.109,len,.585,tint(enamel,.715+.237*paint),28,1,.277)
      o.box(0,.022,2.585,len,.057,.072,ivory,260)
    }
  }
  for(const k of [-1,1]){
    const x=c+k*(half-.032),n=[-k,0,0]
    if(cut?.side===k){
      wall(x,a,n,cut.start-a)
      wall(x,cut.end,n,b-cut.end)
      if(cut.sill)wall(x,cut.start,n,cut.width,4)
      const o=fitting(api,x,cut.mid,-k,0)
      o.panel(0,.001,cut.head,cut.width,2.692-cut.head,tint(enamel,.715+.237*paint),28,.91)
      o.box(0,.021,2.585,cut.width,.057,.072,ivory,260)
    }else wall(x,a,n,b-a)
    const g=gates[index+(k===1?1:0)],Y=k===1?b-.032:a+.032
    const width=g.width??room.custom.width
    for(const side of [-1,1]){
      const begin=side===1?g.x+width*.5+.031:c-half+.032
      const end=side===1?c+half-.032:g.x-width*.5-.031
      if(end-begin>.025)wall(begin,Y,[0,-k,0],end-begin)
    }
    const top=fitting(api,g.x,Y,0,-k)
    top.panel(0,0,2.139,width+.066,.557,tint(enamel,.715+.237*paint),28)
    top.box(0,.023,2.585,width+.066,.054,.072,ivory,260)
  }
  api.face([c-half,a,2.685],[half*2,0,0],[0,b-a,0],down,28,.287)
  const o=fitting(api,c,center)
  for(const [x,d,r] of bay.lamps||[[0,0,.228],[s*.952,center-b+.56,.129]]){
    o.box(x,d,2.631,r*2.14,r*2.14,.064,ivory,260,.027)
    o.box(x,d,2.555,r*2,r*2,.09,[1.22,1.27,1.12],21,.038)
    for(const k of [-1,1]){
      o.bar([x+k*r,d-r,2.631],[x+k*r,d+r,2.631],.006,steel,43,6)
      o.bar([x-r,d+k*r,2.631],[x+r,d+k*r,2.631],.006,steel,43,6)
    }
  }
  // A stamped grille and the dim screws holding the extractor in place.
  const X=-s*(half-.527),v=.45+bay.grille*.372
  o.box(X,v,2.645,.359,.326,.04,tint(ivory,.76),260)
  o.plane([X-.141,v-.122,2.641],[.282,0,0],[0,.244,0],down,dark,260)
  for(let j=0;j<12;j++)o.box(X,v+(j-5.5)*.021,2.632,.276,.014,.016,ivory,260)
}


function closet(o,w,b,z,g,room){
  const half=w*.5,back=-b+.098,seat=back+.458
  // The stubby enamel waste, hinged seat, cistern, overflow and shutoff
  // valve are built separately. Water does not appear through the lid.
  o.shade(0,seat,.008,.677,.89)
  o.turn(0,seat,z,[[.131,0],[.134,.025],[.117,.067],[.082,.141],[.093,.218],
    [.163,.272],[.186,.349],[.194,.392],[.183,.411],[.141,.406]],enamel,273,20,1.31)
  o.turn(0,seat,z,[[.184,.412],[.195,.423],[.194,.439],[.167,.446],
    [.164,.448],[.18,.451],[.193,.462],[.172,.477],[0,.481]],ivory,273,20,1.31)
  o.box(0,back+.151,z+.269,.229,.278,.154,enamel,273,.038)
  o.box(0,back+.071,z+.41,.437,.193,.372,enamel,273,.034)
  o.box(0,back+.071,z+.782,.459,.209,.037,ivory,273,.016)
  o.box(-.138,back+.186,z+.695,.092,.041,.025,steel,43,.008)
  for(const s of [-1,1])o.box(s*.063,back+.213,z+.413,.041,.072,.036,ivory,273,.008)
  o.bar([-.154,back+.039,z],[-.154,back+.039,z+.436],.012,steel,43)
  o.bar([-.154,back+.039,z+.109],[-.232,back+.039,z+.109],.01,steel,43)
  o.bar([-.232,back+.006,z+.109],[-.232,back+.073,z+.109],.024,steel,43)
  if(room.profile.clutter>.184&&w>1.174){
    // A brush and a lidded holder close against the cistern.
    const x=-.373,d=back+.283
    o.shade(x,d,z+.002,.217,.227)
    o.turn(x,d,z,[[.064,0,.433],[.076,.007],[.069,.187],[.081,.213],
      [.078,.219],[.061,.217],[.058,.173,.387],[0,.171,.236]],ivory,273,14)
    o.turn(x,d,z+.206,[[.08,0],[.082,.006],[.069,.016],[.031,.021],[0,.021]],g,260,14)
    o.bar([x,d,.212],[x-.027,d+.013,.489],.009,ivory,260,10)
    o.bar([x-.026,d+.013,.452],[x-.029,d+.014,.521],.014,g,260,10)
    // The ceramic stand is narrow enough for a paper roll on its side.
    if(room.profile.clutter>.52){
      o.bar([x+.124,d-.186,z+.058],[x+.124,d-.049,z+.058],.058,enamel,20,16)
      o.disc(x+.124,d-.048,z+.058,.058,ivory,20,16)
      o.disc(x+.124,d-.047,z+.058,.021,dark,260,12)
    }
  }
  // A roll on its tube, with the loose end curled away from the back.
  const roll=half-.147,t=seat+.143
  for(const d of [t-.081,t+.081])o.bar([half,d,.673],[roll,d,.673],.009,steel,43)
  o.bar([roll,t-.083,.673],[roll,t+.083,.673],.011,steel,43)
  o.bar([roll,t-.064,.673],[roll,t+.064,.673],.058,ivory,143,18)
  o.disc(roll,t+.065,.673,.058,enamel,20,18)
  o.disc(roll,t+.066,.673,.018,dark,260,14)
  for(let i=0;i<=6;i++){
    const a=i/6,r=.057+.033*a*a
    for(const s of [-1,1]){
      const k=o.put([roll-r,t+s*.063,.676-a*.213],[-1,0,.126],ivory,20,(s+1)*.5,a)
      if(i&&s>0)o.quad(k-3,k-2,k-1,k)
    }
  }
  if(room.profile.clutter>.284){
    o.turn(.113,back+.083,z+.82,[[.034,0],[.038,.017],[.038,.171],[.033,.183],[0,.184]],g,260,14)
    o.turn(.113,back+.083,z+1,[[.037,0],[.037,.044],[0,.044]],ivory,260,14)
    o.panel(.113,back+.123,z+.865,.047,.064,enamel,20)
  }
  o.box(0,-b*.571,2.369,.244,.234,.051,ivory,260,.014)
  o.box(0,-b*.571,2.316,.206,.206,.059,[1.25,1.46,1.51],21,.024)
  o.bar([0,-b*.571,2.385],[0,-b*.571,2.685],.012,steel,43)
}

function rolled(o,u,d,z,r,col){
  const front=d+.14
  o.bar([u,d-.14,z],[u,front,z],r,col,30,12)
  o.disc(u,front+.001,z,r,col,30,12,.973)
  // Two visible wraps ending at a loose edge. The seam stops clear
  // of the contacts between the three rolls.
  const seam=tint(col,.458)
  for(let i=0;i<=24;i++)for(let j=0;j<=1;j++){
    const a=4*Math.PI*i/24,R=r*(.067+.793*i/24)+j*.003
    const k=o.put([u+R*Math.cos(a),front+.002,z+R*Math.sin(a)],[0,1,0],seam,30,i/24,j)
    if(i&&j)o.quad(k-3,k-2,k-1,k)
  }
  o.disc(u,front+.003,z,r*.178,tint(col,.49),30,8)
}
function linenPress(o,w,b,bay,blue,room){
  const p=room.profile,r=domesticSeed(bay.key^0x497e)
  const bundles=Math.max(2,Math.floor(w/.387))
  for(let i=0;i<4;i++){
    const z=.23+.439*i
    o.box(0,-b*.539,z,w-.027,b*.811,.034,ivory,260)
    o.panel(0,-b*.129,z+.009,w-.035,.008,tint(blue,.67),260)
    for(const s of [-1,1])o.box(s*(w*.5-.021),-b*.51,z-.021,.04,.74*b,.022,wood,263)
    for(let j=0;j<bundles;j++){
      if(r()>.38+p.density*.619)continue
      const x=w*.917*((j+.5)/bundles-.5),size=Math.min(.382,w*.819/bundles)
      const n=1+Math.floor(p.clutter*4.97*r())
      if(i===2&&j%3===0&&p.clutter>.264){
        const radius=Math.min(.074,size*.231)
        for(const side of [-1,1])rolled(o,x+side*radius,-.47*b,z+.035+radius,radius,ivory)
        rolled(o,x,-.47*b,z+.035+2.732*radius,radius,blue)
      }else if(r()<.73){
        let t=z+.035
        for(let k=0;k<n;k++){
          const a=x+(r()-.5)*.032*p.disorder,d=-b*.497+(r()-.5)*.043*p.disorder
          const h=.053+.018*r(),broad=.355+.038*r(),col=r()<.392?blue:ivory
          o.box(a,d,t,size,broad,h,col,30,.022)
          o.panel(a,d+broad*.5+.002,t+.008,size-.041,.006,tint(col,.73),30)
          t+=h+.001
        }
      }else{
        const h=.186+.04*r()
        o.box(x,-b*.526,z+.036,size,.347,h,ivory,20)
        o.box(x,-b*.526,z+h+.033,size+.014,.359,.032,tint(blue,.859),260)
        o.panel(x,-b*.526+.175,z+.113,.123,.048,blue,20)
        o.text('LINEN',x,-b*.526+.177,z+.137,.019,ivory,.111,{font:'regular'})
      }
    }
  }
}

export function bathNiche(api,room,bay,glaze){
  const {c,half}=room.custom,recess=bay.recess
  if(!recess)return
  const {side:s,mid,width:w,depth:b,role,head,sill}=recess
  const o=fitting(api,c+s*half,mid,-s,0)
  const blue=glaze[bay.color]
  o.frame(0,.039,sill-.095,w+.174,head-sill+.184,trim,ivory,273)
  for(const f of [-1,1]){
    o.box(f*(w*.5-.013),-.065,sill,.041,.208,head-sill,tint(blue,.741),273)
    o.plane([f*(w*.5-.009),-b,sill],[0,b,0],[0,0,2.685-sill],[-f,0,0],enamel,28,.791,.36)
    o.box(f*(w*.5-.041),-b*.5,sill+.011,.061,b,.111,blue,273)
  }
  o.plane([-w*.5,-b,2.685],[w,0,0],[0,b,0],down,ivory,28,.91,.284)
  o.panel(0,-b+.017,sill,w,2.685-sill,tint(enamel,.694),28)
  o.box(0,-.071,head-.016,w,.213,.042,blue,273)
  if(role==='well'){
    o.box(0,-b*.496,sill-.084,w+.018,b+.192,.098,enamel,273)
    o.panel(0,-b+.035,sill+.018,w-.061,head-sill-.038,ivory,278)
    o.frame(0,-b+.041,sill+.008,w-.027,head-sill-.024,trim,enamel,273)
    o.box(0,-b+.089,sill+.036,.055,.049,head-sill-.086,enamel,273)
    o.box(0,-b+.068,sill+.388,w-.066,.053,.041,enamel,273)
    // Lower transom catch and the two escutcheons of the opening light.
    for(const s of [-1,1]){
      const x=s*w*.234
      o.box(x,-b+.099,sill+.393,.083,.012,.03,steel,43)
      o.bar([x,-b+.101,sill+.407],[x,-b+.157,sill+.444],.008,steel,43,8)
      o.bar([x,-b+.157,sill+.444],[x+.057*s,-b+.157,sill+.444],.009,steel,43,8)
    }
    return
  }
  const nx=Math.ceil(w/.244),ny=Math.ceil(b/.244)
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
    const u=w*((i+.5)/nx-.5),d=-b*(j+.5)/ny
    o.shelf(u,d,.005,w/nx,b/ny,(i+j)%2?ivory:enamel,270,.822)
  }
  o.box(0,.014,.006,w,.087,.013,wood,263)
  if(role==='wc')closet(o,w,b,.006,blue,room)
  else linenPress(o,w,b,bay,blue,room)
}

