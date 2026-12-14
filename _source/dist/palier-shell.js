import {palierMail} from './palier-mail.js'
import {palierGallery} from './palier-gallery.js'
import {palierLift} from './palier-lift.js'

const {min,max,abs,ceil,sin,cos,sqrt,PI:pi}=Math
const marble=[.583,.516,.431],limestone=[.687,.591,.466],stone=[.67,.636,.568]
const walnut=[.192,.076,.029],darkOak=[.083,.034,.014],ivory=[.677,.626,.491]
const bronze=[.285,.122,.034],brass=[.507,.298,.092],black=[.029,.026,.023]
const up=[0,0,1],down=[0,0,-1],front=[0,1,0],back=[0,-1,0]
const tint=(c,a)=>c.map(x=>a*x)
const mould=[[0,.001],[.016,.031,.87],[.041,.039,1.22],[.074,.022,.78],[.154,.019],[.191,.037],[.213,.026,1.24],[.222,.002,.739]]
const high=[[-.286,0],[-.273,.041],[-.242,.042],[-.226,.022],[-.147,.05,.769],[-.059,.118,.584],[-.042,.168],[0,.192]]
const rail=[[0,0],[.018,.046],[.083,.046],[.119,.09,.826],[.145,.079,1.197],[.158,.032]]
const inner=[[0,0],[.007,.017],[.02,.022,1.22],[.036,.016,.83],[.049,0,.643]]
const reveal=[[0,.014],[.014,.055,.701],[.032,.073],[.057,.05],[.123,.041,.884],[.139,.067,.812],[.183,.076,1.17],[.207,0,.615]]

function paving(api,l,r,y,Y,z,a,marble){
  const n=ceil((r-l)/.241),m=ceil((Y-y)/.206)
  for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
    const x=l+(r-l)*j/n,t=y+(Y-y)*i/m
    const light=api.light(x,t,z,up,true)
    const gap=min(x-l,r-x,t-y,Y-t)
    let k=.977-.246*Math.exp(-9*gap)
    for(const u of a.columns){
      const d=(x-u)**2+(t-a.top-.177)**2
      k*=1-.648*Math.exp(-14*d)
    }
    for(const p of a.lifts){
      const dx=max(0,abs(x-p.x)-.834),dy=max(0,abs(t-p.y-.857)-.875)
      const d=dx*dx+dy*dy
      k*=1-.672*Math.exp(-23*d)
    }
    const col=light.map((v,q)=>k*(v+(q===2?.046:.024)))
    const v=api.vert([x,t,z],up,824,gap,marble?1:0,col)
    if(i&&j)api.quad(v-n-2,v-n-1,v-1,v)
  }
}

// A large marble step has a fixed stone nose, then a smaller ribbed
// brass repair plate let into its upper face. The feet cross its middle.
function stoneRun(api,shop,a,step,l,r,y,Y,startZ){
  if(!step){
    paving(api,l,r,y,Y,0,a,a.marble)
    return
  }
  const up=step.rise>0,rise=abs(step.rise),n=step.count,dir=up?1:-1
  const last=step.y+step.tread*(n-1)
  paving(api,l,r,y,step.y,startZ,a,a.marble)
  paving(api,l,r,last,Y,a.base-startZ,a,a.marble)
  const c=(l+r)*.5,w=r-l
  for(let i=0;i<n;i++){
    const t=step.y+i*step.tread,z=rise*(up?i:n-1-i)
    const o=shop(api,c,t,0,-dir)
    o.panel(0,0,z,w,rise,marble,825,.399,.742)
    o.mould(0,0,z+rise,w,[[-.057,0],[-.045,.019,.743],[-.028,.028],[-.009,.026],[0,.009,1.134]],limestone,825)
    if(up?i!==n-1:i!==0){
      o.plane([-w/2,-step.tread,z+rise],[w,0,0],[0,step.tread,0],[0,0,1],stone,825,.301)
    }
    o.plane([-w/2,0,z+rise],[w,0,0],[0,.011,0],[0,0,1],stone,825,.316)
    const bar=shop(api,step.x,t,0,-dir)
    const upper=z+rise
    bar.box(0,-.041,upper+.002,2.284,.073,.004,bronze,182,.41)
    for(const q of [-.072,-.063,-.052,-.041,-.03,-.019,-.011])
      bar.bar([-1.137,q,upper+.004],[1.137,q,upper+.004],.0023,brass,182,4)
    for(let k=-4;k<=4;k++){
      const x=k*.269
      bar.bar([x,-.026,upper+.006],[x,-.026,upper+.008],.0078,bronze,182,8)
      bar.bar([x-.005,-.029,upper+.008],[x+.005,-.023,upper+.008],.0018,black,820,5)
    }
  }
  for(const s of [-1,1]){
    const x=step.x+s*1.288
    const o=shop(api,x,step.y)
    const h=(i)=>rise*(up?i:n-1-i)
    for(let i=0;i<n;i++)if(i===0||i===n-1||n===5&&i===2){
      const d=-step.tread*i,z=h(i)
      o.turn(0,d,z,[[0,.047],[.071,.046],[.084,.055],[.134,.034],[.237,.026],[.267,.034],
        [.299,.018],[.823,.018],[.857,.038],[.886,.022],[.951,.024]],black,820,7)
      for(const q of [.073,.259,.864])o.turn(0,d,z+q,[[0,.033],[.012,.037],[.018,.032]],brass,182,7)
    }
    const a=[0,.246,h(0)+.954],b=[0,0,h(0)+.954],c=[0,step.y-last,h(n-1)+.954],d=[0,step.y-last-.25,h(n-1)+.954]
    for(const [p,q] of [[a,b],[b,c],[c,d]])o.bar(p,q,.036,walnut,821,12)
    for(const p of [a,d]){
      const [u,D,z]=p
      o.turn(u,D,z,[[-.043,0],[-.031,.033],[0,.041],[.03,.026],[.037,0]],brass,182,9)
    }
  }
}

function threshold(o,u,w,h,Y,outer=false,tag=false){
  const d=outer?.16:.28
  for(const s of [-1,1]){
    o.box(u+s*(w+.113),.036,h*.5,.221,.073,h,stone,825,.509)
    o.box(u+s*(w+.116),.049,.119,.265,.123,.238,marble,825,.452)
    o.box(u+s*(w+.109),.076,h-.064,.25,.135,.141,marble,825)
    if(outer)o.plane([u+s*w,-d,0],[0,d,0],[0,0,h],[-s,0,0],stone,825,.326)
  }
  o.box(u,.054,h+.091,2*w+.508,.107,.177,limestone,825,.367)
  o.mould(u,0,h+.179,2*w+.662,[[0,.076],[.032,.144,.827],[.066,.136,1.152],[.092,0]],stone,825)
  if(outer){
    o.plane([u-w,-d,h],[2*w,0,0],[0,d,0],down,stone,825,.329)
    o.plane([u-w,-d,.002],[2*w,0,0],[0,d,0],up,marble,825,.228)
    o.panel(u,-d+.001,h,2*w,Y-h,limestone,819,.51,.91,back)
    o.box(u,-.011,.005,2*w,.036,.009,brass,182)
  }
  if(tag){
    o.box(u,.119,h+.095,.899,.027,.154,bronze,182)
    o.panel(u,.133,h+.03,.877,.132,black,820,.38)
    o.word('HYPOTHÈQUES',u,.134,h+.094,.066,ivory,.791)
  }
}

function flatWall(o,l,r,H,x,w,h,outer=false,tag=false){
  for(const [a,b] of [[l,x-w],[x+w,r]]){
    const c=(a+b)*.5,d=b-a
    o.panel(c,0,0,d,H,limestone,819,.541)
    o.mould(c,0,0,d,mould,marble,825)
    if(outer)o.panel(c,-.159,0,d,H,limestone,819,.547,.84,back)
  }
  o.panel(x,0,h,w*2,H-h,limestone,819,.457)
  threshold(o,x,w,h,H,outer,tag)
  o.mould((l+r)*.5,0,H,r-l,high,stone,825)
}

function archWay(o,l,r,H,x,w,z,deep=false){
  const spring=z+2.133,rise=.574,h=spring+rise
  for(const [a,b] of [[l,x-w],[x+w,r]]){
    const c=(a+b)*.5,d=b-a
    o.panel(c,0,0,d,H,limestone,819,.569)
    o.mould(c,0,z,d,mould,marble,825)
  }
  o.panel(x,0,h,w*2,H-h,limestone,819,.498)
  const steps=36
  for(let i=0;i<=steps;i++){
    const t=i*pi/steps,u=cos(t),v=sin(t),X=x+w*u,Z=spring+rise*v
    for(let j=0;j<=1;j++){
      const a=o.put([X,0,j?h:Z],front,limestone,819)
      if(i&&j)o.quad(a-3,a-2,a-1,a)
    }
  }
  if(deep){
    for(let i=0;i<=steps;i++){
      const t=i*pi/steps,u=cos(t),v=sin(t)
      for(let j=0;j<2;j++){
        const a=o.put([x+w*u,j?-.28:0,spring+rise*v],[-u,0,-v],marble,825,.863)
        if(i&&j)o.quad(a-3,a-2,a-1,a)
      }
    }
    o.plane([x-w,-.28,z+.002],[w*2,0,0],[0,.28,0],up,stone,825,.238)
    o.box(x,-.013,z+.004,w*2,.022,.008,brass,182)
  }
  for(let i=0;i<=steps;i++){
    const t=i*pi/steps,u=cos(t),v=sin(t)
    for(let j=0;j<reveal.length;j++){
      const [a,d,g=1]=reveal[j]
      const b=o.put([x+(w+a)*u,d,spring+(rise+a*.614)*v],[u*.428,1,v*.333],stone,825,g)
      if(i&&j)o.quad(b-reveal.length-1,b-reveal.length,b-1,b)
    }
  }
  for(const s of [-1,1]){
    const X=x+(w+.097)*s
    if(deep)o.plane([x+w*s,-.28,z],[0,.28,0],[0,0,spring-z],[-s,0,0],marble,825,.453)
    o.box(X,.036,(spring+z)*.5,.201,.077,spring-z,stone,825,.386)
    o.box(X,.071,z+.126,.238,.139,.252,marble,825)
    o.box(X,.079,spring-.063,.271,.154,.133,marble,825)
    o.panel(X,.078,z+.249,.084,1.768,marble,825,.341)
  }
  o.box(x,.076,h+.04,.188,.181,.196,stone,825)
  o.mould((l+r)/2,0,H,r-l,high,stone,825)
}

function lowerWindow(o,u,z,w,ctx){
  const h=2.451
  const paint=[.347,.376,.342]
  o.frame(u,.021,z-.064,w+.213,h+.152,reveal,marble,825)
  const sky=ctx.day?[1.391,1.571,1.789]:[.325,.521,.948]
  o.panel(u,.028,z,w,h,sky,181,.496)
  for(const s of [-1,1]){
    o.box(u+s*(w*.5-.035),.087,z+h*.5,.064,.125,h,paint,179,.461)
    o.box(u,.087,z+(s>0?h-.042:.042),w,.126,.079,paint,179,.461)
  }
  o.box(u,.092,z+h*.5,.073,.152,h,paint,179,.461)
  o.box(u,.149,z+h*.5,.021,.063,h,bronze,182,.681)
  for(const q of [.302,.602,.821])o.box(u,.079,z+h*q,w,.086,.051,paint,179,.641)
  o.box(u,.121,z-.026,w+.387,.266,.093,limestone,825,.487)
}

function serviceDoor(o,u,z,number,ctx){
  const door=[.234,.137,.076],w=1.216,h=2.257
  o.box(u,.057,z+h*.5,w,.092,h,darkOak,821,.463)
  o.frame(u,.103,z-.087,w+.297,h+.24,reveal,walnut,821)
  for(const s of [-1,1]){
    const x=u+s*w*.245
    o.panel(x,.109,z+.034,.581,h-.049,door,821,.369)
    for(const [a,b] of [[.155,.627],[.908,1.227]]){
      o.frame(x,.118,z+a,.447,b,inner,walnut,821)
      o.panel(x,.12,z+a+.041,.362,b-.081,door,821,.728)
    }
    o.box(u+s*.041,.128,z+1.062,.056,.028,.236,bronze,182)
    o.bar([u+s*.042,.157,z+1.105],[u+s*.042,.202,z+1.105],.019,brass,182,7)
    o.bar([u+s*.042,.201,z+1.105],[u+s*.128,.201,z+1.105],.016,brass,182,7)
  }
  o.box(u,.112,z+2.363,.247,.043,.144,black,820)
  o.word(String(number),u,.136,z+2.365,.082,ivory,.177)
}

function lobbyWalls(room,api,T){
  const ctx=room.custom,a=ctx.landings
  const {shop,sconce,luminaire,tray,rose,bead,sunk}=T
  const {left:l,right:r,start:y,middle:Y,height:H,otherLeft:L,otherRight:R,second:b,
    otherHeight:D,end:B,base:z,port:p,gate:w,x,sign:s}=a
  const m=(l+r)*.5,n=(L+R)*.5
  const first=(u,v=0)=>shop(api,u,v||y,0,1)
  flatWall(first(m),m-r,m-l,H,m-x,a.before?1.2:.927,a.before?2.25:2.69,a.before)
  flatWall(shop(api,n,B),L-n,R-n,D,x-n,a.before?1.16:1.2,a.before?2.46:2.25,!a.before,true)
  archWay(shop(api,m,Y),l-m,r-m,H,p-m,w,z,true)
  archWay(first(n,b),n-R,n-L,D,n-p,w,z)
  for(const side of [-1,1]){
    const x=side<0?l:r,Y0=(Y+y)*.5,d=(Y-y)*.5
    const o=shop(api,x,Y0,-side,0)
    o.panel(0,0,0,2*d,H,limestone,819,.484)
    o.mould(0,0,H,2*d,high,stone,825)
    o.mould(0,0,z,2*d,mould,marble,825)
    o.mould(0,0,z+3.09,2*d,rail,stone,825)
    if(side===s)sconce(o,-side*.168*2*d,z+4.66,true)
    if(side===-s)for(const k of [.261,.693]){
      const u=(y+2*d*k-Y0)*-side
      lowerWindow(o,u,a.window-1.228,2.016,ctx)
      o.frame(u,.015,z+.462,2.218,1.871,reveal,marble,825)
      o.panel(u,.02,z+.644,1.857,1.499,[.463,.371,.256],819,.436)
    }
    const q=shop(api,side<0?L:R,(B+b)*.5,-side,0),length=B-b
    q.panel(0,0,0,length,D,[.634,.58,.459],819,.432)
    q.mould(0,0,0,length,mould,marble,825)
    q.mould(0,0,D,length,high,stone,825)
    const available=length-(a.stair.length?3.3:.39)
    const count=Math.max(1,Math.floor(available/2.547))
    for(let i=0;i<count;i++){
      const U=-side*(length*.5-available*(i+.524)/count)
      serviceDoor(q,U,0,32+2*i+Number(side>0),ctx)
    }
  }
  const centre=shop(api,m,.5*(y+Y)),hall=shop(api,n,.5*(b+B))
  centre.plane([l-m,-(Y-y)*.5,H],[r-l,0,0],[0,Y-y,0],down,stone,180,.489)
  hall.plane([L-n,-(B-b)*.5,D],[R-L,0,0],[0,B-b,0],down,stone,180,.417)
  tray(centre,r-l,Y-y,H,.331,sunk,stone)
  tray(hall,R-L,B-b,D,.258,bead,stone)
  const stem=shop(api,...a.lamp)
  rose(stem,H,ctx)
  stem.bar([0,0,H-.046],[0,0,z+4.912],.025,bronze,182,8)
  luminaire(stem,z+4.917,{...ctx,arms:6})
  for(const k of [.23,.745]){
    const post=shop(api,n,b+(B-b)*k)
    post.bar([0,0,D],[0,0,D-.339],.024,bronze,182,8)
    luminaire(post,D-.342,ctx,true)
  }
}

export function dressLanding(room,api,T){
  const a=room.custom.landings
  const {left:l,right:r,start:y,middle:Y,otherLeft:L,otherRight:R,second:b,end:B,stair}=a
  stoneRun(api,T.shop,a,stair[0],l,r,y,Y,0)
  stoneRun(api,T.shop,a,stair[1],L,R,b,B,a.base)
  lobbyWalls(room,api,T)
  palierGallery(room,api,T,serviceDoor)
  palierMail(room,api,T)
  const level=2**(2.6*(room.profile.lighting-.5))
  for(const p of a.lifts)palierLift(api,p,a,T.shop,level)
}
