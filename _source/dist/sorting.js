import {sortFittings} from './post-plan.js'
import {postalWay,postRouteDetails} from './post-route.js'
import {serviceRoute} from './service-kit.js'
import {hallDetails} from './post-hall.js'
import {inwardBank} from './post-inward.js'
import {postalAssets} from './post-cage.js'
import {sortingBench} from './post-assets.js'
// The dispatch office occupies a mezzanine over the intake wall.
// Both sightlines converge on the same warning light on the parcel cage.
const F=-3.2,H=2.76,up=[0,0,1],down=[0,0,-1]
const fall=y=>Math.min(1,Math.max(0,(y-14.4)/6.6))
const rise=y=>Math.min(1,Math.max(0,(y-35.8)/6.6))
export function sortingHeight(room,x,y){
  if(y<14.4)return 0
  if(y<21)return x*room.custom.sign< -14?F*fall(y):F
  return F*(1-rise(y))
}
export function planSorting({entry,r,node,wall,depth,sign,profile}){
  // Walk away from the first view and cross underneath its window.
  sign=Math.abs(entry)>1?Math.sign(entry):sign
  const exit=sign*(3.3+r()*3.2),X=u=>sign*u
  const cart={x:entry*.51+X(.82*r()-.25),y:23.1+1.66*r()}
  const u=cart.x*sign,sy=cart.y-.804
  const lights=[],practicals=[],pendants=[],parts=[]
  const cut=(a,b,x,y,z=F,Z=H,m=82)=>{
    const l=Math.min(X(a),X(x)),h=Math.max(X(a),X(x))
    wall(l,b,h,y,z,Z);parts.push([l,b,h,y,z,Z,m])
  }
  const lamp=(x,y,z,e,c)=>{
    pendants.push([x,y,z,e,c])
    if(e)practicals.push([x,y,z-.052,e,...c,.62,.12])
  }
  const e=entry*sign,side=-15.8,out=10.6
  const route=serviceRoute(entry,node)
  const move=(u,y,radius)=>route.via(X(u),y,radius)
  const way=profile.original?null:postalWay(profile,e,sign,cart,move,route,cut,lights,practicals)
  const left=way?.left??e-1.8
  move(e,11.67,.67)
  way?.gallery()
  move(side,11.67,1.35)
  move(side,22.64,1.26)
  move(-12.2,22.64,1.26)
  if(!way?.court())move(u-5.3,cart.y-3.49,2.4)
  move(u-1.42,cart.y-3.12,.48)
  move(u+2.55,cart.y-2.54,1.86)
  if(way)way.floor(u)
  else move(u+2.91,cart.y+2.95,1.47)
  move(8.23,30.52,1.85)
  move(out,32.73,1.33)
  move(out,44.29,1.04)
  move(exit*sign,44.29,1.05)
  move(exit*sign,depth-1.2,.65)
  const target={atX:cart.x,atY:sy,z:F+1.77}
  const stops=[{x:entry,y:11.5,type:'dispatch',sign:-sign,...target},
    {x:X(u-1.42),y:cart.y-3.12,type:'delivery',sign,...target},
    {x:X(8.23),y:30.52,type:'watchdesk',sign,atX:entry,atY:12.96,z:1.55}]
  // Upper passage, office and wired window.
  cut(-17.72,0,e-1.14,.2,0);cut(e+1.14,0,14,.2,0)
  cut(e-1.14,0,e+1.14,.2,2.23)
  cut(way?left-.19:e-1.99,0,left,8.48,0);cut(e+1.8,0,e+1.99,8.48,0)
  cut(-17.72,8.28,left,8.48,0);cut(e+1.8,8.28,14,8.48,0)
  cut(-17.72,8.48,-17.5,24.51)
  cut(13.78,8.48,14,34.2)
  cut(-14.18,13,e-2.55,13.23)
  cut(e+2.55,13,13.78,13.23)
  cut(e-2.55,13,e+2.55,13.23,F,.65)
  cut(e-2.55,13,e+2.55,13.23,2.51)
  cut(-14.2,13,-13.94,21.32)
  cut(-14.2,23.96,-13.94,34.2)
  cut(-17.5,24.25,-14.2,24.51)
  cut(-14.2,21.32,-13.94,23.96,F+2.46)
  cut(-14.2,34,8.95,34.22)
  cut(12.25,34,14,34.22)
  cut(8.95,34,12.25,34.22,F+2.54)
  cut(8.76,34.22,8.95,42.71)
  cut(12.25,34.22,12.44,46.25)
  cut(-1,42.51,8.95,42.71,0)
  cut(-1,42.71,-.8,46.25,0)
  const v=exit*sign
  cut(-1,46.05,v-1.14,46.25,0);cut(v+1.14,46.05,12.25,46.25,0)
  cut(v-1.14,46.05,v+1.14,46.25,2.25)
  cut(v-1.32,46.25,v-1.14,depth,0);cut(v+1.14,46.25,v+1.32,depth,0)
  for(const y of [2.1,5.7,9.9])lights.push([entry,y,.66])
  for(let a=side;a<e-2.6;a+=3.8)lights.push([X(a),11.1,a> -11&&a< -8?0:.65])
  for(const a of [v,out])lights.push([X(a),44.1,.69])
  lights.push([exit,48.3,.51])
  const mint=[.815,1.07,1.13],warm=[1.29,.94,.56]
  for(const [a,b] of [[side,14.4],[out,35.8]])for(let k=0;k<=2;k++)
    lamp(X(a),b+3.3*k,2.54-(a===side?k:2-k)*.97,k===2?.49:.71,k===1?warm:mint)
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const a=5.44*(i-2),b=15.77+j*5.2
    const dead=r()<.17&&i!==2
    lamp(X(a),b,1.56,dead?0:1.09+r()*.63,(i===4||j===3)?warm:mint)
  }
  const fixtures=sortFittings(r,profile,sign,cart,practicals)
  way?.apply(fixtures)
  return {exit,door:2.28,custom:{type:'sorting',sign,cart,stops,parts,lights,practicals,pendants,...fixtures,noAuto:true}}
}

// A partition may have 6 metres of blockwork above a concealed side of
// the staircase. Only tessellate the skin bordering an actual open bay.
// The wall boxes used for walking, sound and light blocking stay intact.
function masonry(room,face){
  const {sign:s,parts}=room.custom,e=room.entry*s,v=room.exit*s
  const spaces=[]
  function air(a,b,x,y,z=F,Z=H){
    spaces.push([Math.min(s*a,s*x),b,Math.max(s*a,s*x),y,z,Z])
  }
  air(-18,-.1,18,0,0)
  air(room.custom.site?.left??e-1.8,0,e+1.8,8.48,0)
  air(-17.5,8.48,13.78,13,0)
  air(e-2.55,13,e+2.55,13.23,.65,2.51)
  air(-17.5,13,-14.2,24.25)
  air(-14.2,21.32,-13.94,23.96,F,F+2.46)
  air(-13.94,13.23,13.78,34)
  air(8.95,34,12.25,34.22,F,F+2.54)
  air(8.95,34.22,12.25,42.71)
  air(-.8,42.71,12.25,46.05,0)
  air(v-1.14,46.05,v+1.14,room.depth,0)
  air(-18,room.depth,18,room.depth+.1,0)
  // plan() rounds the connector to five decimal places after building
  // the returns. Test a tenth of a millimetre in front of each surface.
  const q=.0001
  for(const [a,b,x,y,z,Z,m] of parts){
    if(Z<H)face([a,b,Z],[x-a,0,0],[0,y-b,0],up,m,.29)
    if(z>0)face([a,b,z],[x-a,0,0],[0,y-b,0],down,m,.29)
    for(const [l,f,r,k,low,high] of spaces){
      const base=Math.max(z,low),h=Math.min(Z,high)-base
      if(h<.001)continue
      const A=Math.max(a,l),B=Math.max(b,f),w=Math.min(x,r)-A,d=Math.min(y,k)-B
      if(d>.001){
        if(l<a-q&&a-q<r)face([a,B,base],[0,d,0],[0,0,h],[-1,0,0],m,.29)
        if(l<x+q&&x+q<r)face([x,B,base],[0,d,0],[0,0,h],[1,0,0],m,.29)
      }
      if(w>.001){
        if(f<b-q&&b-q<k)face([A,b,base],[w,0,0],[0,0,h],[0,-1,0],m,.29)
        if(f<y+q&&y+q<k)face([A,y,base],[w,0,0],[0,0,h],[0,1,0],m,.29)
      }
    }
  }
}

export function buildSorting(room,api){
  const {face,box,tube,light}=api
  const {entry,exit,depth}=room,{sign:s,cart,racks}=room.custom
  const steel=[.16,.19,.175],black=[.02,.024,.021],zinc=[.371,.387,.36]
  const X=u=>s*u
  const slab=(a,b,z,x,y,Z,m,c=null,step=12)=>box(Math.min(a,x),b,z,Math.max(a,x),y,Z,m,step,c)
  function floor(a,b,x,y,z,m,k=.25){
    face([Math.min(a,x),b,z],[Math.abs(a-x),0,0],[0,y-b,0],up,m,k)
  }
  function ceiling(a,b,x,y,z,m){
    face([Math.min(a,x),b,z],[Math.abs(a-x),0,0],[0,y-b,0],down,m,.36)
  }
  function bar(a,b,r,c,m=42){tube(a,b,r,m,c,8)}
  masonry(room,face)
  const left=room.custom.site?.left??entry*s-1.8
  floor(X(left-.06),0,entry+1.86*s,8.48,0,1)
  floor(X(-17.51),8.48,X(14),13,0,1)
  ceiling(X(left),0,entry+1.8*s,8.48,H,2)
  ceiling(X(-17.5),8.48,X(13.78),13,H,2)
  floor(X(-14.1),13.23,X(13.78),34,F,83,.19)
  ceiling(X(-14.1),13,X(13.78),34,H,77)
  floor(X(-1),42.71,X(12.25),46.25,0,78)
  floor(exit-1.14,46.25,exit+1.14,depth,0,1)
  ceiling(X(-1),42.71,X(12.25),46.25,H,2)
  ceiling(exit-1.14,46.25,exit+1.14,depth,H,2)
  // Recessed wired-glass opening. The centre light is uninterrupted.
  const window=(x,w)=>{
    const pane=(a,b)=>api.vert([x+(a-.5)*w,13.12,.68+1.8*b],[0,-1,0],844,a,b,steel)
    api.decal(pane(0,0),pane(1,0),pane(0,1),pane(1,1))
    for(const k of [-1,1])slab(x+k*w/2-.022,12.97,.65,x+k*w/2+.022,13.24,2.51,40,steel)
  }
  window(entry,2.2)
  for(const k of [-1,1])window(entry+k*1.825,1.45)
  for(const z of [.655,2.49])slab(entry-2.58,12.88,z-.03,entry+2.58,13.29,z+.03,40,zinc)
  // Cast staircases, with level approaches. Share dimensions with the
  // softened centre-of-mass function above and the hanger layout below.
  for(const [x,b,dir] of [[X(-15.8),14.4,-1],[X(10.6),35.8,1]]){
    const l=x-(dir<0?1.7:1.65),h=x+(dir<0?1.7:1.65)
    floor(l,dir<0?13:34,h,b,dir<0?0:F,78)
    floor(l,b+6.6,h,dir<0?24.25:42.71,dir<0?F:0,78)
    ceiling(l,dir<0?13:34,h,dir<0?24.25:42.71,H,77)
    // The treads straddle their nominal grade. Close the half riser
    // between the topmost tread and the horizontal landing.
    const top=b+(dir<0?0:6.6)
    face([l,top,-.14],[h-l,0,0],[0,0,.14],[0,-dir,0],78,.32)
    const z0=dir<0?0:F
    for(let i=0;i<20;i++){
      const y=b+i*.33,z=z0+dir*.16*(i+.5)
      const c=light(x,y,z,up)
      slab(l,y,z-.18,h,y+.33,z,78,c)
      const lip=dir<0?y+.269:y
      const grip=c.map((v,k)=>v*[.257,.254,.216][k])
      const brass=c.map((v,k)=>v*[.786,.539,.186][k])
      const p=dir<0?y+.331:y-.001
      face([l,lip,z+.005],[h-l,0,0],[0,.061,0],up,847,8,grip)
      face([l,lip+(dir<0?.045:0),z+.006],[h-l,0,0],[0,.016,0],up,42,8,brass)
      face([l,p,z-.022],[h-l,0,0],[0,0,.026],[0,-dir,0],42,8,grip)
    }
    for(const k of [-1,1]){
      const a=x+k*1.47
      const pt=t=>[a,b+t*6.6,z0+.96+t*dir*3.2]
      bar(pt(0),pt(1),.033,zinc,43)
      for(let j=0;j<=5;j++){
        const [u,v,z]=pt(j/5)
        bar([u,v,z-.07],[u+k*.241,v,z-.07],.017,steel)
        bar([u,v,z-.07],[u,v,z],.017,steel)
        const edge=x+k*(dir<0?1.7:1.65)
        bar([edge-k*.016,v,z-.07],[edge,v,z-.07],.063,steel)
        bar([edge-k*.028,v,z-.07],[edge-k*.019,v,z-.07],.037,zinc)
      }
      for(const j of [0,1]){
        const [u,v,z]=pt(j)
        bar(pt(j),[u,v+.31*(2*j-1),z],.033,zinc,43)
        bar([u,v+.31*(2*j-1),z],[u+k*.24,v+.31*(2*j-1),z],.032,zinc,43)
      }
    }
  }
  // The door through each masonry return is the only way between levels.
  ceiling(X(-14.2),21.32,X(-13.94),23.96,F+2.46,82)
  ceiling(X(8.95),34,X(12.25),34.22,F+2.54,82)
  hallDetails(room,api)
  if(room.custom.site)postRouteDetails(room,api)
  // Suspended cable trays behind the twin battens.
  for(let j=0;j<4;j++){
    const y=15.77+5.2*j
    slab(-13.94,y-.082,2.48,13.94,y+.082,H,40,steel)
    for(const k of [-1,1])bar([-13.94,y+.23*k,2.54],[13.94,y+.23*k,2.54],.053,k===1?zinc:[.251,.051,.035])
  }
  for(const k of [-1,1]){
    for(const y of [19.25,26.86]){
      const x=9.6*k
      slab(x-.224,y-.224,F,x+.224,y+.224,H,82,null,.21)
      for(const z of [.13,1.01,1.22])slab(x-.235,y-.235,F+z,x+.235,y+.235,F+z+.085,84,null,.32)
      face([x-1.11,y-1.11,F+.004],[2.22,0,0],[0,2.22,0],up,15,4,black)
    }
    const a=cart.x+k*1.26
    floor(a-.032,cart.y-2,a+.032,cart.y+2,F+.003,84)
    floor(-13.88,cart.y-3.2+k*1.23,13.78,cart.y-3.13+k*1.23,F+.002,84)
  }
  floor(cart.x-1.26,cart.y+1.96,cart.x+1.26,cart.y+2.02,F+.003,84)
  inwardBank(room,api)
  postalAssets(room,api)
  for(const p of racks)sortingBench(room,api,p)
}
