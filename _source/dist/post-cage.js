import {postKit} from './post-kit.js'
import {postRoll,mainFloor} from './post-plan.js'
import {mailSack,packet,parcelSeat} from './post-stock.js'
const {fixture,up,front,ink,rubber,zinc,silver,brass,red,gold,sides,tau,tint,add}=postKit

// Old station barrows at the wall and beside some receiving bays.
// The carrier runs along local X. Handles are interchangeable, so a
// parked pair needn't face the same way. These have no call signal.
const pallet=.332
function truckWheel(t,x,y,k){
  const {rod,block,cap,shadow}=t
  const n=[0,k,0],tyre=tint(rubber,.713)
  rod([x,y-.033,.109],[x,y+.033,.109],.109,tyre,840,16)
  for(const [d,r,c,m] of [[.034,.109,tyre,840],[.035,.099,rubber,840],[.036,.077,ink,840],
      [.037,.066,tint(zinc,.397),836],[.038,.052,tint(brass,.432),836],[.042,.031,rubber,840]]){
    cap([x,y+d*k,.109],n,r,c,m,r>.069?16:12)
  }
  cap([x,y-.034*k,.109],[0,-k,0],.109,tyre,840,16)
  block(x,y+k*.049,.084,.057,.014,.152,tint(zinc,.237),836)
  cap([x,y+k*.057,.109],n,.018,silver,836,8)
  cap([x,y+k*.059,.109],n,.011,ink,840,6)
  shadow(x,y,0,.343,.285,.346)
  shadow(x,y,0,.221,.147,.632)
}
function tiedLoad(t,r,x,y,sign,h,stock){
  // Lay the bag on its long side, keeping the route tie facing up.
  // The face in contact with the slats is compressed to the same plane.
  const height=.14,base=pallet+height
  const map=([a,b,c])=>[x+sign*c,y-sign*(a+.01*Math.sin(c*Math.PI/h)),base-Math.min(height,b)]
  const normal=([a,b,c])=>[sign*c,-sign*a,-b]
  const laid={
    api:t.api,pt:a=>t.pt(map(a)),dir:n=>t.dir(normal(n)),
    colour:(c,n,q,s)=>t.colour(c,normal(n),map(q),s),
    rod:(a,b,...rest)=>t.rod(map(a),map(b),...rest),
    cap:(q,n,...rest)=>t.cap(map(q),normal(n),...rest),
    quad:(a,b,c,d,n,...rest)=>t.quad(map(a),map(b),map(c),map(d),normal(n),...rest),
    shadow:()=>t.shadow(x+sign*h*.5,y,pallet,h+.024,.402,.294)
  }
  mailSack(laid,r,0,0,0,.161,.174,h,false,stock,false)
}
function placeParcel(t,r,p,z,h,mark=-1){
  const [x,y,F]=t.pt([p.x,p.y,0])
  const [dx,dy]=t.dir([Math.cos(p.a),Math.sin(p.a),0])
  packet(fixture(t.api,x,y,F,dx,dy),r,0,0,z,p.w,p.d,h,true,mark)
}
function transferBarrow(room,api,p){
  const t=fixture(api,p.x,p.y,mainFloor,p.dx,p.dy),r=postRoll(p.key^0x74297f10)
  const {block,rod,shadow}=t
  const finish=[[.372,.037,.021],[.291,.19,.069],[.109,.182,.162]][Math.floor(r()*3)]
  const plank=r()<.519?[.26,.175,.094]:finish
  shadow(0,0,0,1.836,1.074,.354,.42)
  for(const k of sides){
    const x=k*.572
    rod([x,-.33,.109],[x,.33,.109],.021,zinc)
    block(x,0,.213,.071,.717,.053,ink,835,0,32)
    for(const side of sides)truckWheel(t,x,.291*side,side)
    block(0,k*.376,.238,1.592,.048,.094,finish,835)
    for(let i=0;i<5;i++){
      const x=(i-2)*.358
      t.cap([x,k*.402,.274],[0,k,0],.01,zinc,836,6)
    }
    block(0,k*.184,.239,1.551,.054,.047,ink,835,0,32)
    const y=k*.324
    rod([.693,y,.296],[.879,y,.808],.019,rubber,835,7)
    rod([.879,y,.808],[.879,y,1.059],.019,rubber,835,7)
    rod([.492,y,.311],[.8,y,.59],.013,zinc,836,6)
    rod([.879,y,.776],[.879,y,.828],.023,tint(zinc,.244),836,8)
    rod([.879,y,1.012],[.879,y,1.065],.022,tint(zinc,.283),836,8)
    t.cap([.879,y,1.067],up,.021,rubber)
    block(.698,y,.284,.063,.078,.115,finish)
  }
  rod([.879,-.324,1.058],[.879,.324,1.058],.023,rubber,840,8)
  rod([.879,-.213,1.058],[.879,.213,1.058],.026,ink,846,8)
  for(let i=0;i<11;i++){
    const x=(i-5)*.144
    block(x,0,.282,.127,.706,.05,tint(plank,.84+.24*r()),837,0,4|8|16)
  }
  t.label('postSlot'+Math.floor(6*r()),-.41,-.402,.286,.147,.071)
  t.print('postCase0',[.378,.403,.283],[-.186,0,0],[0,0,-.071],[0,1,0])
  const fill=room.profile.clutter
  if(fill<=0||r()>.451+.533*fill)return
  const first=r()<.76
  if(first){
    const stock=r()<.36?2:0
    tiedLoad(t,r,-.761,.185,1,.676,stock)
    if(fill>.256)tiedLoad(t,r,-.07,-.184,-1,.661,stock===2?3:2)
  }
  if(first&&fill<.382)return
  const w=.483+.093*r(),d=.453+.138*r(),h=.208+.169*r()
  const slip=postRoll(p.key^0x6a367adf),amount=room.profile.disorder
  const next=(support,W,D)=>parcelSeat(support,W,D,(slip()-.5)*(.022+.517*amount),
    .5+(slip()-.5)*(.104+.684*amount),.5+(slip()-.5)*(.104+.684*amount))
  const base=next({x:.299,y:0,w:.612,d:.603,a:0},w,d)
  placeParcel(t,r,base,pallet,h)
  if(!first){
    const neighbour=next({x:-.378,y:.01,w:.666,d:.577,a:0},.544,.378)
    placeParcel(t,r,neighbour,pallet,.181)
  }
  if(fill>.572)placeParcel(t,r,next(base,.386,.362),pallet+h+.004,.168)
}

function swivel(t,x,y,a,brake){
  // Axle trails the kingpin. Pressed wheel centre, tyre, two cheeks
  // and a locking paddle angled independently from the trolley base.
  const {api,pt,dir,rod,block,cap,shadow,colour}=t
  const co=Math.cos(a),si=Math.sin(a)
  const p=(u,v,z)=>[x+co*u-si*v,y+si*u+co*v,z]
  const axis=[co,si,0],n=14,R=.095
  const section=[[-.032,.059,-1,0],[-.032,.083,-1,.11],[-.026,.094,-.25,.968],
    [.026,.094,.25,.968],[.032,.083,1,.11],[.032,.059,1,0]]
  for(let i=0;i<section.length;i++)for(let j=0;j<=n;j++){
    const [u,r,l,b]=section[i],ang=tau*j/n
    const v=Math.cos(ang),w=Math.sin(ang)
    const q=p(u,r*v,R+r*w),s=postKit.unit([co*l-si*b*v,si*l+co*b*v,b*w])
    const id=api.vert(pt(q),dir(s),840,j/n,i/5,colour(rubber,s,q))
    if(i&&j)api.quad(id-n-2,id-n-1,id-1,id)
  }
  for(const s of sides){
    const norm=tint(axis,s)
    for(const [d,r,c,segments] of [[.031,.066,zinc,14],[.032,.054,ink,12],[.033,.048,silver,12],[.034,.029,zinc,10],[.062,.018,ink,8],[.065,.014,silver,6]]){
      cap(p(d*s,0,R),norm,r,c,836,segments)
    }
    const l=.044*s
    t.quad(p(l,-.026,.076),p(l,.028,.071),p(l,-.073,.18),p(l,-.005,.177),norm,zinc)
    rod(p(l,.003,.089),p(l,-.042,.181),.012,zinc)
  }
  rod(p(-.061,0,R),p(.061,0,R),.013,brass)
  rod(p(-.056,-.047,.18),p(.056,-.047,.18),.014,zinc)
  t.cylinder(p(0,-.045,.179),p(0,-.045,.201),.055,ink,840,10)
  const [u,v]=p(0,-.045,0)
  block(u,v,.196,.134,.116,.016,zinc,836)
  if(brake){
    rod(p(-.039,0,.142),p(-.039,.111,.117),.008,zinc)
    rod(p(.039,0,.142),p(.039,.111,.117),.008,zinc)
    t.quad(p(-.047,.079,.127),p(.047,.079,.127),p(-.047,.134,.114),p(.047,.134,.114),up,red)
  }
  shadow(x,y,0,.239,.282,.312)
  shadow(x,y,0,.113,.132,.649)
}
function capLamp(t){
  const {pt,api,rod,cap,block,screw}=t
  const axis=z=>[0,-.804,z]
  // Pressed mounting bridge and a drip loop to the battery box.
  block(0,-.793,1.598,.269,.18,.044,ink,840,.006)
  for(const k of sides){
    block(k*.107,-.845,1.571,.036,.059,.068,zinc,836)
    screw(k*.107,-.878,1.605,.008,zinc)
  }
  for(const [a,b,r,c,m] of [[1.625,1.659,.112,rubber,840],[1.658,1.701,.101,ink,840],
      [1.667,1.674,.107,zinc,836],[1.681,1.697,.11,rubber,840],[1.693,1.701,.103,brass,836]]){
    rod(axis(a),axis(b),r,c,m,24)
    cap(axis(b),up,r,c,m,24)
  }
  // The actual animated target is at z=1.77 m. Keep this volume clear
  // of opaque faces so the two sight lines still converge there.
  const rings=[[1.695,.091],[1.704,.098],[1.717,.098],[1.727,.094],[1.822,.091],[1.836,.087],[1.842,.077]]
  const n=28
  for(let i=0;i<rings.length;i++)for(let j=0;j<=n;j++){
    const [h,r]=rings[i],a=tau*j/n,c=Math.cos(a),s=Math.sin(a)
    const normal=postKit.unit([c,s,i>4?.42:0])
    const id=api.vert(pt([r*c,-.804+r*s,h]),normal,81,j/n,(h-1.695)/.147,[1,.29,.027])
    if(i&&j)api.quad(id-n-2,id-n-1,id-1,id)
  }
  rod(axis(1.84),axis(1.849),.083,ink,840,28)
  cap(axis(1.849),up,.083,rubber,840,28)
  cap(axis(1.85),up,.012,zinc)
  for(const z of [1.708,1.719,1.829])rod(axis(z-.002),axis(z+.002),z<1.8?.099:.093,[.248,.064,.012],840,28)
}
function catchAndTie(t,hand){
  const {block,rod,label,screw}=t
  const x=.327*hand
  block(x,-.815,1.121,.164,.066,.213,tint(red,.71),835,.008)
  block(x,-.861,1.14,.136,.03,.175,ink,840,.005)
  for(const s of sides){
    const y=x+s*.055
    block(y,-.883,1.164,.018,.016,.105,zinc,836)
    screw(y,-.894,1.26,.0055);screw(y,-.894,1.183,.0055)
  }
  block(x,-.885,1.19,.079,.029,.084,zinc,849)
  block(x,-.901,1.232,.119,.024,.021,brass,849)
  rod([x,-.913,1.246],[x,-.918,1.189],.005,ink,849)
  rod([x,-.917,1.233],[x-.027,-.919,1.184],.0024,brass,849)
  rod([x-.027,-.919,1.184],[x,-.918,1.189],.0025,brass,849)
  // The brass bail comes through the die-cut eyelet and curls over
  // the top edge of the card. Only the free end catches the air.
  const hole=[x-.004-hand*.0053,-.926,1.192]
  rod([x,-.919,1.193],hole,.0023,brass,849)
  rod(hole,[x-.006,-.932,1.206],.0023,brass,849)
  rod([x-.006,-.932,1.206],[x,-.914,1.221],.0023,brass,849)
  label('postTag2',x-.004,-.923,1.115,.128,.187,850,1.06,hand*.069)
}
function loadSacks(room,t){
  const profile=room.profile
  if(!profile.clutter||!profile.density)return
  const key=profile.seed^0x7fa7ab18
  const r=postRoll(key),c=profile.clutter
  const tones=r()<.273?[2,3,2]:r()<.52?[0,1,3]:[1,3,0]
  const height=[.991+.088*r(),.856+.135*r(),.969+.106*r()]
  const s=room.custom.sign
  mailSack(t,r,-.217*s,-.451,.324,.208,.282,height[0],false,tones[0])
  if(c>.018)mailSack(t,r,.214*s,-.458,.324,.194,.282,height[1],false,tones[1])
  if(c>.064)mailSack(t,r,.22*s,.1,.324,.194,.241,height[2],false,tones[2])
  // Each higher parcel is constrained by the supporting footprint,
  // including when the shifted stacks nearly fill the whole cage.
  function stack(x,y,w,d,n,seed){
    const r=postRoll(key^seed),rotate=postRoll(key^seed^0x616d4a08)
    let z=.324,support={x,y,w,d,a:0}
    for(let i=0;i<n;i++){
      const W=support.w*(.882+.109*r()),D=support.d*(.874+.119*r())
      const h=.242+.092*r()
      const dither=.119+.881*profile.disorder
      support=parcelSeat(support,W,D,(rotate()-.5)*.49*dither,
        .5+(r()-.5)*dither,.5+(r()-.5)*dither)
      placeParcel(t,r,support,z,h,i||seed!==987?-1:4)
      z+=h+.0042
    }
  }
  if(c>.047)stack(-.217*s,.105,.406,.444,c>.56?3:2,987)
  if(c>.087)stack(0,.565,.879,.38,c>.49?4:3,123)
}

export function postalAssets(room,api){
  for(const p of room.custom.barrows)transferBarrow(room,api,p)
  const {cart:{x,y},sign}=room.custom,t=fixture(api,x,y,mainFloor)
  const {rod,block,label,shadow,screw}=t
  const r=postRoll(room.profile.seed^0xbc1ea9c2)
  shadow(0,0,0,1.301,2.025,.42,.29)
  block(0,0,.208,.922,1.581,.023,ink,840)
  block(0,0,.229,1.05,1.714,.081,red,835,.012)
  block(0,0,.309,.982,1.607,.015,[.204,.102,.049],837)
  for(const s of sides){
    for(const k of sides){
      const a=s*.48,b=k*.794
      const angle=(k>0?Math.PI:0)+(r()-.5)*.81
      swivel(t,s*.401,k*.692,angle,k<0)
      block(a,b,.284,.041,.045,1.344,red,835,.007)
      block(a,b,1.614,.047,.051,.021,ink,840)
      block(a,b,.304,.056,.059,.102,zinc,836)
      block(a,b,1.212,.044,.048,.116,gold,843)
      block(a,b,.237,.104,.116,.051,rubber,840,.01)
    }
    for(const h of [.391,.886,1.593]){
      rod([s*.48,-.794,h],[s*.48,.794,h],.017,red,835,8)
      rod([-.48,s*.794,h],[.48,s*.794,h],.016,red,835,8)
    }
    // Welded mesh shifts only at release. The rim and its feet stay set.
    for(let i=1;i<17;i++)rod([s*.475,i*.0934-.794,.326],[s*.475,i*.0934-.794,1.593],.0037,red,848,5)
    for(let i=1;i<11;i++)rod([i*.08727-.48,s*.789,.326],[i*.08727-.48,s*.789,1.593],.0039,red,848,5)
    for(let i=0;i<11;i++){
      const z=.461+i*.106
      rod([s*.482,-.794,z],[s*.482,.794,z],.0037,red,848,5)
      rod([-.48,s*.796,z],[.48,s*.796,z],.0037,red,848,5)
    }
    // Fold-down gate hinges, catch pivots and removable instruction plate.
    for(const z of [.565,1.071]){
      block(s*.446,-.812,z,.076,.027,.093,red)
      rod([s*.435,-.836,z-.009],[s*.435,-.836,z+.107],.011,zinc,836,8)
      screw(s*.465,-.831,z+.023,.006)
      screw(s*.465,-.831,z+.069,.006)
    }
    for(const z of [.391,.886,1.593])for(const k of sides){
      const a=s*.484,b=k*.514
      rod([a-.018,b,z],[a+.018,b,z],.016,zinc)
      t.cap([a+.019*s,b,z],[s,0,0],.014,silver,836,6)
    }
    rod([s*.48,.783,1.43],[s*.48,.883,1.43],.015,red)
    rod([s*.477,.884,1.43],[0,.884,1.43],.021,rubber,840,8)
    block(s*.482,.481,1.046,.014,.387,.173,tint(red,.733))
    t.print('postCase3',[s*.491,.481,1.131],[0,.351*s,0],[0,0,-.137],[s,0,0],601)
  }
  loadSacks(room,t)
  // Two brackets, hand-tightened fixings and a battery lead support the
  // distinctive number plate. The odd amber light stays above its centre.
  for(const side of sides)block(.151*side,-.816,1.293,.034,.045,.346,zinc,836)
  block(0,-.846,1.304,.431,.039,.293,ink,835,.008)
  label('postBay17',0,-.8664,1.451,.422,.286,601,1.227)
  for(const side of sides)for(const edge of sides)screw(.177*side,-.868,1.45+.108*edge,.009,zinc)
  const boxX=.306*sign
  block(boxX,-.815,1.224,.134,.114,.205,rubber,840,.009)
  block(boxX,-.874,1.24,.104,.01,.183,zinc,836)
  label('postWarning',boxX,-.883,1.348,.092,.069)
  label('postLabel',boxX,-.883,1.275,.057,.046)
  for(const s of sides)for(const h of [1.251,1.404])screw(boxX+.041*s,-.88,h,.0043)
  t.cylinder([boxX,-.841,1.42],[boxX,-.841,1.443],.018,zinc,836,8)
  t.cylinder([boxX,-.841,1.441],[boxX,-.841,1.453],.013,rubber,840,8)
  rod([.081*sign,-.855,1.634],[.166*sign,-.853,1.623],.008,rubber,840)
  rod([.166*sign,-.853,1.623],[.233*sign,-.841,1.523],.008,rubber,840)
  rod([.233*sign,-.841,1.523],[boxX,-.841,1.452],.008,rubber,840)
  rod([boxX,-.841,1.452],[boxX,-.841,1.419],.009,rubber,840)
  catchAndTie(t,-sign)
  capLamp(t)
}
