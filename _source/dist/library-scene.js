import {buildStacks} from './stacks-scene.js'
import {libraryGrade,libraryPoint} from './library.js'
import {libraryShop} from './library-craft.js'
import {libraryClock,libraryFixtures,libraryDesk,libraryReturn,libraryMezzanine,libraryStacks,libraryAnnexe,libraryReading,libraryLanding} from './library-fittings.js'

const {PI,sin,cos,abs,min,max,round,hypot,exp}=Math
const TAU=2*PI,both=[-1,1]
const up=[0,0,1],down=[0,0,-1],front=[0,-1,0],back=[0,1,0]
const unit=([a,b,c])=>{const s=1/(hypot(a,b,c)||1);return [a*s,b*s,c*s]}
const scale=(a,w)=>[w*a[0],w*a[1],w*a[2]]
const neutral=(p,u,v)=>(1-.47*exp(-19*min(u,1-u)))*(1-.32*exp(-14*min(v,1-v)))

export function buildLibrary(room,api){
  if(room.custom.branch)return buildStacks(room,api)
  const g=libraryShop(room,api)
  entrance(g)
  libraryReturn(g)
  drum(g)
  spiral(g)
  lowerRoom(g)
  upperBridge(g)
  upperGallery(g)
  descending(g)
  libraryFixtures(g)
}

// Painted walls, oak dado with rubbed rails, and a ventilated plaster
// soffit. The steel shoe protects the wood from the library trolleys.
function panelling(g,L,H,full=false){
  const {panel,block,palette:P,profile}=g
  const {wall,wallMat,oak,walnut,brass,rubber,rail}=P
  panel(0,0,H*.5,L,H,wall,wallMat,.398,neutral)
  const d=full?1.157:.977
  panel(0,-.015,d*.5,L,d,rail,profile.material==='wood'?242:241,.319,neutral)
  block(0,-.034,.079,L,.049,.158,rubber,44)
  block(0,-.042,.157,L,.056,.029,walnut,242)
  block(0,-.027,d-.04,L,.051,.092,oak,242)
  block(0,-.043,d+.026,L,.073,.043,walnut,242)
  block(0,-.069,d+.043,L,.024,.016,brass,31)
  block(0,-.047,H-.073,L,.093,.146,P.cream,241)
  if(profile.ornament>.28){
    block(0,-.091,H-.064,L,.034,.027,walnut,242)
    for(let i=1,n=round(L/.827);i<n;i++){
      const x=L*(i/n-.5)
      panel(x,-.018,d*.53,.007,d-.185,rubber,20,1.3)
      if(profile.ornament>.7)block(x,-.023,d*.53,.038,.029,d-.206,oak,242)
    }
  }
}

function entrance(g){
  const {c,frame,palette:P}=g
  const {centerX:x,south:S,foyer:F,lobby:L,portal:A}=c
  const {slab,block,label,panel}=frame(x,0,0,0)
  const cover=(a,b,w,h)=>{
    const y=(a+b)*.5,t=b-a
    const oc=(q,u,v)=>1-.58*exp(-9*(w-abs(q[0])))
    slab(0,y,0,2*w,t,P.floor,P.floorMat,.206,oc)
    slab(0,y,h,2*w,t,P.cream,2,.435,neutral,down)
    for(const k of both){
      panelling(frame(x+w*k,y,0,k*PI*.5),t,h)
      block(k*(w-.144),y,.0014,.029,t,.0028,P.walnut,242)
      block(k*(w-.195),y,.0017,.009,t,.0034,P.brass,31)
    }
    for(let i=1;i<t/.6;i++){
      block(0,a+i*.6,h-.009,2*w,.021,.018,P.nickel,43)
    }
    for(let i=-1;i<=1;i++)block(i*1.196,y,h-.018,.018,t,.016,P.nickel,43)
  }
  cover(0,L,1.47,2.76)
  cover(L,S,F,3.13)
  // Two sets of stop mouldings frame the vanished pair of glazed leaves.
  const inside=frame(x,L+.174,0,PI)
  for(const k of both){
    block(k*(1.428+F)*.5,L+.075,1.565,F-1.428,.15,3.13,P.wall,241)
    block(k*1.434,L+.072,1.183,.126,.221,2.366,P.walnut,242)
    block(k*1.379,L+.106,1.189,.048,.172,2.378,P.oak,242)
    block(k*1.453,L-.051,1.208,.067,.041,2.416,P.brass,31)
    for(const z of [.21,1.16,2.05])block(k*1.343,L+.056,z,.027,.063,.133,P.bronze,31)
    inside.panel(k*(1.47+F)*.5,-.001,1.565,F-1.47,3.13,P.wall,241,.39,neutral)
    panel(k*(A+F)*.5,S,1.565,F-A,3.13,P.wall,241,.351,neutral)
    block(k*A,S+.052,1.473,.094,.213,2.946,P.walnut,242)
    block(k*(A-.056),S+.032,1.522,.038,.116,3.044,P.brass,31)
  }
  block(0,L+.069,2.757,2.937,.155,.746,P.wall,241)
  block(0,L+.063,2.346,2.986,.232,.124,P.walnut,242)
  block(0,L-.061,2.539,2.44,.107,.323,P.walnut,242,.008)
  panel(0,L-.116,2.535,2.397,.278,P.rail,241,.249)
  for(const z of [2.414,2.654])block(0,L-.121,z,2.359,.009,.009,P.brass,31)
  label(c.roomName,0,L-.126,2.536,.113,P.ivory,2.18,{font:'serif',tracking:.103})
  block(0,L+.069,.004,2.817,.167,.008,P.bronze,31)
  block(0,S+.037,2.932,2*A,.16,.154,P.oak,242)
  panel(0,S-.016,3.011,2*A,.231,P.wall,241,.36)
  const sign=frame(x+c.sign*F,S-1.792,0,c.sign*PI/2)
  sign.block(0,-.064,1.722,1.533,.09,.917,P.walnut,242)
  sign.panel(0,-.112,1.722,1.464,.863,P.ivory,241,.41)
  sign.label('OPENING HOURS',0,-.119,2.006,.079,P.ink,1.32,{tracking:.119})
  for(const [j,key,hours] of [[0,'MON - FRI','09.00 - 19.00'],[1,'SATURDAY','09.00 - 13.00'],[2,'SUNDAY','CLOSED']]){
    const z=1.791-.158*j
    sign.label(key,-.341,-.118,z,.057,P.ink,.55,{font:'regular'})
    sign.label(hours,.334,-.118,z,.057,P.ink,.549,{font:'regular'})
  }
  sign.glaze(0,-.121,1.722,1.469,.861)
}

function drum(g){
  const {c,palette:P,profile}=g
  const {centerX:X,centerY:Y,drum:R,inner,top:H,cut,sign}=c
  const center=[X,Y,0]
  function sector(a,b){
    const from=libraryPoint(c,a,R),to=libraryPoint(c,b,R)
    const oc=(p,u,v)=>{
      const d=hypot(p[0]-X,p[1]-Y)
      return (1-.52*exp(-5*abs(d-R)))*(1-.364*exp(-.87*(d-c.radius)**2))
    }
    const finish=profile.material==='wood'?242:1
    g.surface(center,center,from,to,up,finish,finish===1?[.647,.597,.512]:P.oak,.319,oc,finish===242?(q,u,v)=>[16+u,v]:null)
    const innerA=libraryPoint(c,a,inner,H),innerB=libraryPoint(c,b,inner,H)
    g.surface(innerA,innerB,[from[0],from[1],H],[to[0],to[1],H],down,241,P.cream,.48,neutral)
    // The shallow rib vault is built in four courses, with a leaded
    // top light in the last one and independent stone supporting rings.
    const rib=[]
    const panes=q=>[q[0]-X+8,q[1]-Y+8]
    let prevA=innerA,prevB=innerB
    rib.push([innerA[0],innerA[1],H-.037])
    for(let j=1;j<=4;j++){
      const phi=j*.351,r=inner*cos(phi),h=H+(c.dome-H)*sin(phi)
      const A=libraryPoint(c,a,r,h),B=libraryPoint(c,b,r,h)
      const N=unit([(X-A[0])*.134,(Y-A[1])*.134,-.573-.14*j])
      g.surface(prevA,prevB,A,B,N,j===4?254:241,j===4?[.285,.334,.367]:P.cream,.51,null,j===4?panes:null)
      if(j===3)g.rod([A[0],A[1],h-.036],[B[0],B[1],h-.036],.061,P.bronze,31,9)
      prevA=A;prevB=B;rib.push([A[0],A[1],h-.036])
    }
    g.pipe(rib,.037,P.walnut,242,6)
    g.surface(prevA,prevB,[X,Y,c.dome],[X,Y,c.dome],down,254,[.468,.549,.574],.416,null,panes)
    g.rod(prevA,prevB,.058,P.bronze,31,7)
    for(const dz of [.059,.191]){
      const A=[innerA[0],innerA[1],H-dz],B=[innerB[0],innerB[1],H-dz]
      g.rod(A,B,.086,dz<.1?P.oak:P.walnut,242,8)
    }
  }
  sector(-cut,cut)
  sector(PI-cut,PI+cut)
  for(const b of c.shelves){
    const a=b.angle,p=b.width*.5
    sector(a-p,a+p)
    const [x,y]=libraryPoint(c,a,R*cos(p)),w=2*R*sin(p)
    const bay=g.frame(x,y,0,PI-a*sign)
    if(b.open)libraryAnnexe(bay,b,w)
    else bay.panel(0,0,H*.5,w,H,P.wall,P.wallMat,.394,neutral)
    const cap=c.mezzanine||H
    if(c.mezzanine)libraryMezzanine(bay,b,w,cap)
    const upper=cap-b.z-2.91
    if(upper>1.16){
      bay.panel(0,-.058,cap-.5*upper-.046,w-.209,upper-.297,P.rail,243,.469)
      for(let j=0;j<3;j++){
        const u=(j-1)*w*.301
        bay.block(u,-.079,cap-.5*upper-.046,.029,.065,upper-.243,P.oak,242)
      }
    }
    bay.block(0,-.074,H-.155,w+.043,.157,.293,P.walnut,242)
    bay.block(0,-.104,H-.274,w+.051,.158,.039,P.brass,31)
    bay.block(-w*.5,-.049,H*.5,.144,.171,H,P.oak,242)
    bay.block(-w*.5,-.118,H-.559,.239,.133,.646,P.walnut,242)
    bay.block(-w*.5,-.169,H-.833,.276,.159,.058,P.brass,31)
    if(!b.open)libraryStacks(bay,b,w)
  }
  // The upper lobby overlooks the exact doorway through which we came.
  const frontBay=g.frame(X,c.south,0,PI)
  const rearBay=g.frame(X,c.north,0,0)
  const A=c.portal
  const L=H-c.upper
  frontBay.panel(0,0,(H+c.upper)*.5,2*A,L,P.wall,P.wallMat,.293,neutral)
  frontBay.block(0,-.046,c.upper+.068,2*A,.101,.136,P.walnut,242)
  frontBay.block(0,-.061,c.upper+1.052,A*1.44,.119,.445,P.rail,242)
  frontBay.label('GROUND FLOOR',0,-.126,c.upper+1.063,.151,P.ivory,A*1.281,{tracking:.133})
  frontBay.panel(0,-.033,c.upper+2.86,1.563*A,1.937,P.rail,243,.298)
  rearBay.panel(0,0,c.deck*.5,A*2,c.deck,P.wall,P.wallMat,.315,neutral)
  rearBay.block(0,-.131,c.deck-.127,A*2,.221,.209,P.walnut,242)
  const da=c.deck+2.63
  rearBay.panel(0,0,(H+da)/2,2*A,H-da,P.wall,P.wallMat,.311,neutral)
  rearBay.block(0,-.072,da,A*2+.071,.207,.158,P.walnut,242)
  rearBay.block(0,-.113,da+.222,A*1.55,.14,.361,P.bronze,31,.014)
  rearBay.card(0,-.187,da+.222,A*1.53,.323,P.rail,241)
  rearBay.label(c.department,0,-.193,da+.227,.151,P.ivory,A*1.42,{font:'serif',tracking:.113})
  if(H-da>.964)libraryClock(rearBay.rel(0,0,(da+H+.383)*.5),min(.343,(H-da-.513)*.436))
  rearBay.block(0,-.041,c.deck-1.131,2.034,.086,.473,P.rail,241)
  rearBay.label('GROUND FLOOR',0,-.089,c.deck-1.122,.145,P.ivory,1.884,{tracking:.085})
  for(const k of both){
    rearBay.block(k*A,-.044,H*.5,.157,.186,H,P.oak,242)
    rearBay.block(k*(A-.07),-.124,c.deck+1.267,.046,.048,2.654,P.brass,31)
    frontBay.block(k*A,-.038,H*.5,.143,.178,H,P.oak,242)
  }
}

// Swept radial strips share vertices along each course. The floor normal
// uses the gradient at its own radius, so the inside and outside edges
// catch the reflected fluorescent strips at different angles.
function spiral(g){
  const {c,api,palette:P}=g
  const {centerX:X,centerY:Y,sign,drum,inner:I,upper:H,cut,bridge:B}=c
  const n=c.bays*16,arc=TAU-2*cut
  const at=(i,r,z=0)=>libraryPoint(c,cut+arc*i/n,r,H*i/n+z)
  function sweep(r1,z1,r2,z2,color,m,sub=1,orientation=1){
    const len=hypot(r2-r1,z2-z1)
    for(let i=0;i<=n;i++){
      const a=cut+arc*i/n
      for(let j=0;j<=sub;j++){
        const f=j/sub,r=r1+(r2-r1)*f,z=z1+(z2-z1)*f
        const rise=(r2-r1)/len,side=(z1-z2)/len,grade=rise*H/(r*arc)
        const normal=scale(unit([sign*(sin(a)*side-cos(a)*grade),-cos(a)*side-sin(a)*grade,rise]),orientation)
        let shade=1
        if(m===P.floorMat&&z===0)shade*=1-.56*exp(-7*abs(r-I))-.38*exp(-6*abs(r-c.outer))
        const u=m===242&&m===P.floorMat&&z===0?32+f:f
        const b=g.vertex(at(i,r,z),normal,m,u,i/n,color,shade)
        if(i&&j)api.quad(b-sub-2,b-sub-1,b-1,b)
      }
    }
  }
  sweep(I,0,drum,0,P.floor,P.floorMat,11)
  sweep(I,-.198,drum,-.198,P.cream,241,5,-1)
  sweep(I,-.198,I,.085,P.wall,241)
  sweep(I,.085,I+.103,.085,P.walnut,242)
  sweep(I+.103,.085,I+.103,0,P.green,241)
  sweep(I-.014,-.156,I-.014,-.104,P.bronze,31)
  sweep(I+.136,.002,I+.202,.002,P.rail,241)
  sweep(I+.235,.002,I+.254,.002,P.brass,31)
  sweep(c.outer-.104,.002,c.outer-.066,.002,P.walnut,242)
  const rail=(r,z)=>Array.from({length:n+1},(_,i)=>at(i,r,z))
  g.pipe(rail(I+.054,1.005),.041,P.oak,242,9)
  g.pipe(rail(I+.054,.948),.021,P.brass,31,6)
  g.pipe(rail(I+.054,.191),.021,P.bronze,31,6)
  g.pipe(rail(c.outer-.084,.912),.026,P.brass,31,7)
  for(let i=0;i<=n;i++){
    const post=i%6===0||i===n
    const a=at(i,I+.054,post?.081:.188),b=at(i,I+.054,post?1.014:.952)
    g.rod(a,b,post?.026:.009,post?P.bronze:P.rail,post?31:40,post?7:4)
    if(post){
      g.rod(at(i,I+.054,.087),at(i,I+.054,.149),.049,P.brass,31,8)
      g.rod(at(i,I+.054,.89),at(i,I+.054,.941),.034,P.brass,31,7)
      g.rod(at(i,c.outer-.084,0),at(i,c.outer-.084,.906),.017,P.bronze,31,6)
    }
  }
  const cap=at(0,I+.06,1.01)
  g.lathe(cap[0],cap[1],cap[2],[[.038,-.056],[.052,-.014],[.057,.031],[.032,.063],[0,.069]],P.brass,31,12)
  // The straight sides of the top landing meet the ends of the radial
  // casting exactly, without a gap or a second floor in the same plane.
  const A=c.portal,L=c.south,K=c.stepY
  const trapezoid=(z,n,color,m)=>{
    g.surface([X-A,L,z],[X+A,L,z],[X-B,K,z],[X+B,K,z],n,m,color,.246,neutral,m===242?(q,u,v)=>[16+u,v]:null)
  }
  trapezoid(H,up,P.floor,P.floorMat)
  trapezoid(H-.239,down,P.cream,241)
  g.panel(X,L,H-.119,2*A,.239,P.walnut,242,.23)
  for(const k of both){
    const a=[X+A*k,L,H-.239],b=[X+B*k,K,H-.239]
    const normal=unit([k*(K-L),A-B,0])
    g.surface(a,b,[a[0],L,H],[b[0],K,H],normal,241,P.cream,.34)
  }
  const guard=[[X+sign*A,L,H],[X+sign*B,K,H]]
  banister(g,guard,.986,.165)
  // The leading edge under the stair leaves a view onto the reading
  // floor at ground level. Neither the bridge nor the lamp is a backdrop.
  g.block(X,K,H-.111,2*B,.087,.234,P.walnut,242)
  g.block(X,K-.037,H-.173,2*B,.039,.037,P.brass,31)
  for(const k of both){
    const x=X+k*(B-.076)
    g.block(x,K,.5*(H-.17),.156,.16,H-.17,P.walnut,242)
    g.block(x,K,.094,.184,.198,.188,P.rubber,44)
    g.block(x,K,H-.326,.211,.218,.173,P.oak,242)
  }
}

function banister(g,path,h=.987,spacing=.15){
  const {palette:P}=g
  const coords=[]
  for(let j=0;j<path.length-1;j++){
    const a=path[j],b=path[j+1],len=hypot(b[0]-a[0],b[1]-a[1])
    const count=max(1,round(len/spacing))
    for(let k=0;k<=count;k++){
      if(j&&k===0)continue
      const t=k/count
      const x=a[0]+t*(b[0]-a[0]),y=a[1]+t*(b[1]-a[1]),z=a[2]+t*(b[2]-a[2])
      const post=k===0||k===count||k%7===0
      coords.push([x,y,z])
      g.rod([x,y,z+(post?-.034:.116)],[x,y,z+h-.034],post?.024:.008,post?P.bronze:P.rail,post?31:40,post?7:4)
      if(post)g.rod([x,y,z-.013],[x,y,z+.069],.047,P.brass,31,7)
    }
  }
  for(const z of [.118,h-.069,h]){
    g.pipe(coords.map(p=>[p[0],p[1],p[2]+z]),z===h?.04:.018,z===h?P.oak:P.brass,z===h?242:31,z===h?9:6)
  }
}

function lowerRoom(g){
  const {c,palette:P}=g
  const {centerX:X,centerY:Y,inner:I}=c
  // The two cast columns take the bridge load on corbelled shoulders.
  // The light pool is interrupted by each plinth in the carpet.
  for(const side of both)for(const k of both){
    const x=X+k*(c.bridge-.157),y=Y+side*(I-.87)
    const cap=side<0?c.upper+.014:c.deck-.18
    g.spot(x,y,.002,.911,.89)
    g.block(x,y,cap/2,.287,.311,cap,P.wall,241)
    g.block(x,y,.214,.37,.398,.428,P.walnut,242)
    g.block(x,y,.461,.347,.381,.066,P.brass,31)
    g.block(x,y,cap-.211,.414,.498,.371,P.cream,241)
    g.block(x,y,cap-.409,.367,.413,.041,P.bronze,31)
    if(side<0){
      const f=c.stair
      // The top of the corbel is cut to the actual stair soffit. A
      // level cap would come through the outer edges of two treads.
      const underside=v=>f.z+(v-f.start)/f.run*f.rise-.205
      const u=x-.157,v=x+.157,a=y-.183,b=y+.183,m=cap-.041
      const A=underside(a),B=underside(b)
      g.surface([u,a,m],[v,a,m],[u,a,A],[v,a,A],front,241,P.cream,.396)
      g.surface([u,b,m],[v,b,m],[u,b,B],[v,b,B],back,241,P.cream,.396)
      for(const s of both){
        const x=s>0?v:u
        g.surface([x,a,m],[x,b,m],[x,a,A],[x,b,B],[s,0,0],241,P.cream,.396)
      }
    }
  }
  libraryDesk(g,c.lamp.x,c.lamp.y,0,'lamp')
  libraryDesk(g,X-2.32*c.sign,Y-1.696,0,'reader')
  if(g.profile.density>.47){
    libraryDesk(g,X-2.368*c.sign,Y+2.036,0,'quiet')
    libraryDesk(g,X+2.461*c.sign,Y-1.899,0,'quiet')
  }
}

function flight(g,f,B,bridge){
  const {c,palette:P}=g
  const {start:a,end:b,z,count,run,rise}=f
  const X=c.centerX,Z=z+rise*count
  const dir=rise>0?1:-1
  for(let i=0;i<count;i++){
    const y=a+i*run,t=z+rise*i,h=t+rise
    const normal=dir>0?front:back
    const oc=(p,u,v)=>(1-.47*exp(-14*min(u,1-u)))*(1-.32*exp(-9*(dir>0?1-v:v)))
    g.surface([X-B,y,t],[X+B,y,t],[X-B,y,h],[X+B,y,h],normal,241,P.wall,.294,neutral)
    g.slab(X,y+run*.5,h,2*B,run,P.stone,240,.173,oc)
    const edgeY=dir>0?y:y+run
    g.block(X,edgeY+.021*dir,h-.014,2*B,.071,.032,P.bronze,31)
    g.rect(X,edgeY+.039*dir,h+.003,2*B-.087,.024,P.rubber,44)
    g.rect(X,edgeY+.066*dir,h+.002,2*B-.086,.009,P.rail,241)
  }
  if(bridge){
    const normal=unit([0,Z-z,a-b])
    g.surface([X-B,a,z-.208],[X+B,a,z-.208],[X-B,b,Z-.208],[X+B,b,Z-.208],normal,241,P.wall,.316)
    for(const k of both){
      const x=X+k*B,n=[k,0,0]
      g.surface([x,a,z-.239],[x,b,Z-.239],[x,a,z+.197],[x,b,Z+.197],n,242,P.oak,.287)
      g.surface([x-k*.093,a,z+.197],[x-k*.093,b,Z+.197],[x,a,z+.197],[x,b,Z+.197],up,242,P.walnut,.29)
      g.surface([x-k*.093,a,z-.029],[x-k*.093,b,Z-.029],[x-k*.093,a,z+.197],[x-k*.093,b,Z+.197],[-k,0,0],242,P.walnut,.27)
    }
  }
}

function upperBridge(g){
  const {c,palette:P}=g
  const {centerX:X,centerY:Y,bridge:B,deck:H,north:K,upper,stepY}=c
  const L=c.stair.end,h=H-.244,t=K-L,mid=(K+L)*.5
  flight(g,c.stair,B,true)
  const edge=(q,u,v)=>1-.46*exp(-16*min(u,1-u))
  g.surface([X-B,L,H],[X+B,L,H],[X-B,K,H],[X+B,K,H],up,242,P.oak,.218,edge,q=>[q[0]-X+4,q[1]-Y+12])
  g.slab(X,mid,h,2*B,t,P.cream,241,.371,neutral,down)
  for(const k of both){
    const x=X+k*B
    g.surface([x,L,h],[x,K,h],[x,L,H],[x,K,H],[k,0,0],242,P.walnut,.316)
    g.block(x-k*.046,mid,H+.046,.103,t,.092,P.oak,242)
    g.block(x+k*.019,mid,H-.151,.054,t,.056,P.brass,31)
    g.block(x-k*.129,mid,h-.069,.147,t,.14,P.walnut,242)
    g.block(x-k*.158,mid,H+.002,.039,t,.004,P.trim,242)
    const r=x-.045*k
    banister(g,[[r,stepY,upper+.139],[r,L,H+.139],[r,L+.19,H+.083],[r,K,H+.083]],.934,.177)
  }
  g.block(X,K-.068,H+.004,B*2,.124,.008,P.brass,31)
  // Folded steel ribs are visible to the person on the ramp below.
  for(let y=L+.38;y<K-.51;y+=1.682){
    g.block(X,y,h-.051,2*B-.157,.147,.097,P.rail,40)
    for(const k of both)g.block(X+k*(B-.364),y,h-.103,.218,.173,.027,P.bronze,31)
  }
}

function upperGallery(g){
  const {c,palette:P}=g
  const {centerX:X,north:N,readingEnd:E,gallery:W,deck:H,top,portal:A}=c
  const y=(N+E)*.5,t=E-N,h=top-H
  const oc=(p,u,v)=>(1-.51*exp(-13*(W-abs(p[0]-X))))*(1-.39*exp(-35*min(v,1-v)))
  g.slab(X,y,H,2*W,t,P.floor,P.floorMat,.215,oc)
  g.slab(X,y,top,2*W,t,P.cream,2,.365,neutral,down)
  const left=g.frame(X,N+.18,H,PI),right=g.frame(X,E,H,0)
  for(const k of both){
    panelling(g.frame(X+k*W,y,H,k*PI*.5),t,h,true)
    left.panel(k*(A+W)*.5,0,h*.5,W-A,h,P.wall,P.wallMat,.328,neutral)
    right.panel(k*(W+1.39)*.5,0,h*.5,W-1.39,h,P.wall,P.wallMat,.337,neutral)
    right.block(k*1.382,-.023,1.235,.117,.214,2.47,P.walnut,242)
    right.block(k*1.339,-.113,1.226,.036,.048,2.452,P.brass,31)
    left.block(k*A,.041,1.313,.102,.382,2.626,P.walnut,242)
    left.block(k*(A-.056),-.104,1.313,.049,.051,2.626,P.bronze,31)
    g.block(X+k*(W-.164),y,H+.0015,.053,t,.003,P.walnut,242)
    g.block(X+k*(W-.231),y,H+.0017,.013,t,.0034,P.brass,31)
  }
  left.panel(0,0,(h+2.631)*.5,A*2,h-2.631,P.wall,P.wallMat,.34)
  left.block(0,.068,2.627,A*2,.372,.121,P.walnut,242)
  right.panel(0,0,(h+2.434)*.5,2.78,h-2.434,P.wall,P.wallMat,.32)
  right.block(0,-.013,2.445,2.867,.226,.139,P.walnut,242)
  right.block(0,-.078,2.689,1.19,.137,.298,P.rail,241)
  right.label('WAY OUT',0,-.157,2.692,.121,P.ivory,.984,{tracking:.138})
  const panels=round(2*W/1.26)
  for(let i=1;i<panels;i++){
    const x=X+2*W*(i/panels-.5)
    g.block(x,y,top-.026,.033,t,.052,P.nickel,43)
  }
  for(let i=1;i<t/.62;i++)g.block(X,N+.62*i,top-.013,2*W,.026,.026,P.nickel,43)
  libraryReading(g)
  libraryDesk(g,c.ledger.x,c.ledger.y,H,'ledger')
}

function descending(g){
  const {c,palette:P}=g
  const X=c.centerX,B=1.39,depth=g.room.depth
  const rail=[[],[]]
  function span(a,b,z,Z,kind,index){
    const landing=kind==='landing',exit=kind==='exit'
    const t=b-a,m=(a+b)*.5,h=exit?2.76:3.19
    if(landing||exit)g.slab(X,m,z,2*B,t,P.stone,240,.182,neutral)
    const N=unit([0,Z-z,a-b])
    g.surface([X-B,a,z+h],[X+B,a,z+h],[X-B,b,Z+h],[X+B,b,Z+h],N,241,P.cream,.338,neutral)
    for(const k of both){
      const x=X+B*k,n=[-k,0,0]
      if(landing){
        libraryLanding(g.frame(x,m,z,PI*.5*k),index,k,t,h)
      }else{
        const facing=(u,l,r,color,m,step=.244)=>{
          const p=x-k*u
          g.surface([p,a,z+l],[p,b,Z+l],[p,a,z+r],[p,b,Z+r],n,m,color,step,neutral)
        }
        facing(0,-.136,h,P.wall,P.wallMat,.426)
        facing(.013,-.118,.951,P.rail,241)
        facing(.027,-.139,.152,P.walnut,242)
        facing(.038,.951,.998,P.oak,242)
        facing(.067,.996,1.014,P.brass,31)
        facing(.041,h-.119,h,P.cream,241)
      }
      const run=rail[k<0?0:1]
      const u=x-k*.119
      if(!exit){
        if(!run.length)run.push([u,a+.12,z+.987])
        run.push([u,b-.091,Z+.987],[u,b+.076,Z+.987])
        for(let i=0;i<max(1,round(t/1.26));i++){
          const q=(i+.5)/max(1,round(t/1.26)),at=a+q*t,H=z+q*(Z-z)
          g.rod([u,at,H+.962],[u,at,H+.819],.012,P.bronze,31,6)
          g.rod([u,at,H+.819],[x,at,H+.819],.012,P.bronze,31,6)
        }
      }
    }
  }
  for(let i=0;i<c.flights.length;i++){
    const f=c.flights[i],z=f.z+f.count*f.rise
    flight(g,f,B,false)
    span(f.start,f.end,f.z,z,'flight',i)
    if(i<2)span(f.end,c.flights[i+1].start,z,z,'landing',i)
  }
  for(const railPath of rail)g.pipe(railPath,.033,P.brass,31,8)
  const end=c.exitStart
  g.block(X,end,2.976,2*B,.087,.443,P.cream,241)
  span(end,depth,0,0,'exit',3)
  for(const k of both){
    g.block(X+k*(B+1.19)*.5,depth-.068,1.38,B-1.19,.136,2.76,P.wall,241)
    g.block(X+k*1.18,depth-.078,1.121,.064,.161,2.242,P.walnut,242)
    g.block(X+k*1.196,depth-.142,1.12,.038,.047,2.24,P.brass,31)
  }
  g.block(X,depth-.068,2.488,2.38,.136,.544,P.wall,241)
  g.block(X,depth-.072,2.217,2.416,.171,.069,P.walnut,242)
}
