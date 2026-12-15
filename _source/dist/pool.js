// The tiled baths. The deck, pool lining, immersed fixtures and camera use
// the same datum. A short ramp on either side joins the office floor.
import {driftingToy,inflate} from './pool-current.js'
import {joinHall,linkBasins,linkFittings} from './pool-links.js'
import {learnerHeight,planLearner,bathStream} from './learner-plan.js'
import {learnerShell} from './learner-shell.js'
import {changing} from './pool-changing.js'
import {surfaced,hydraulics,notices,coaching} from './pool-objects.js'
import {poolShop,hallShell,gallery,islandBath} from './pool-shell.js'
import {publicPhone} from './public-phone.js'
import {fitBaths} from './pool-plan.js'
const surface=.042, deck=.205, ramp=2.15, washFloor=surface-.06
export function poolHeight(room,x,y){
  const c=room.custom,p=c.wash
  if(c.learner){
    const lower=learnerHeight(c,x,y)
    if(lower!=null)return lower
  }
  if(p&&x>=p.l&&x<=p.r&&y>p.a&&y<p.b)
    return deck+(washFloor-deck)*Math.min(1,(y-p.a)/p.slope,(p.b-y)/p.slope)
  return deck*Math.min(1,Math.max(0,Math.min(y,room.depth-y)/ramp))
}

export function planPool(ctx){
  const extra=planLearner(ctx)
  if(extra)return extra
  let {r,ri,entry,sign,wall,node,aim,depth,H,W}=ctx
  const channel=ri(0,2),night=r()<.27
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi))
  const A=clamp(entry,-9.6,9.6)
  if(Math.abs(A)>1)sign=-Math.sign(A)
  const linked=depth>28.8,draw=bathStream(ctx.profile.seed)
  let pitch=3.96+.31*r()
  const span=channel===1||channel===0&&r()<.52?2:1
  if(linked)pitch=Math.min((9.64-A*sign)/span,3.994+1.567*draw(498))
  const B=A+sign*pitch*span
  const X=u=>A+sign*u
  const bend=linked?12.748+4.33*draw(499):(channel===2?11.98:14.11)+1.55*r()
  const walkWidth=1.18+r()*.19
  const wet=[],ladders=[],steps=[],shafts=[],openings=[],piers=[],lights=[],basins=[]
  const edge=bend-walkWidth,far=bend+walkWidth
  function bath(from,to,a,b,d,lanes=false){
    const l=Math.min(from,to),r=Math.max(from,to)
    const p={l,r,a,b,d,lanes}
    wet.push([l,a,r,b]);basins.push(p)
    return p
  }
  // The inward side of each walkway overlooks a real sunken basin.
  // Between them is a tiled crossing. One route ends at a second deep end.
  const distances=[1,1.2,1.5,1.6]
  const lead=bath(X(1.11),X(span*pitch+1.36),2.87,edge,distances[ri(0,3)],channel===1)
  const back=bath(B-sign*1.07,A-sign*1.18,far,depth-(channel===2?4.03:2.86),distances[ri(0,3)],channel===1)
  const wash=channel===1?{l:A-.64,r:A+.64,a:2.79,b:edge-2.34,slope:1.55}:null
  if(wash){
    const dry=wash.slope*(deck-surface)/(deck-washFloor)
    wet.push([wash.l,wash.a+dry,wash.r,wash.b-dry])
  }
  if(channel===0){
    // Full-height bays continue on the opposite side of the causeway,
    // interrupted by narrower pools wherever the masonry leaves room.
    for(const [x,dir,p] of [[A,-sign,lead],[B,sign,back]]){
      const width=Math.min(pitch+1.26,W-.92-x*dir)
      if(width>3.64)bath(x+dir*1.01,x+dir*width,p.a,p.b,1)
    }
  }
  if(channel===2){
    // A broad bathing hall behind a low arcade with a projecting side bay.
    // The operator must turn back toward the centre to find the exit.
    const outer=clamp(B+sign*5.38,-W+.81,W-.81)
    if((outer-B)*sign>3.15)bath(B+sign*1.18,outer,far,depth-2.86,1.2)
  }
  // Long views of water through vaulted openings in one layout, a single
  // colonnade beyond the lap pool in the other, a blind return in the last.
  function vault(y,cx,continuous=false){
    const deep=.48+.26*r(),radius=1.47+.146*r(),rise=1.18+.1*r()
    let last=-W
    function pier(l,h){
      if(h<=l+.01)return
      wall(l,y,h,y+deep)
      piers.push([l,y,h,y+deep])
    }
    for(let i=-6;i<=6;i++){
      const x=cx+i*pitch
      if(Math.abs(x)>W-radius-.06||!continuous&&i!==0&&!(channel===1&&i===-sign)&&r()<.094)continue
      const top=H-.153-r()*.076
      const left=x-radius,right=x+radius
      pier(last,left)
      wall(left,y,right,y+deep,top,H)
      openings.push({x,y,deep,radius,top,rise})
      last=right
    }
    pier(last,W)
  }
  if(channel!==1)vault(4.09+r()*.27,A)
  if(channel===0)vault(edge-5.31,A)
  if(channel===2)vault(far+4.11,B)
  const links=linked&&linkBasins(ctx,draw,{B,sign,pitch,basins,wet,wash,piers,ladders},bath,vault)
  vault(depth-5.17-r()*.39,B)
  // Every accessible flight goes down into the bath. The handrails anchor
  // in the deck and continue down to the last submerged tread.
  ladders.push({x:X(1.88),y:edge,dir:-1,d:lead.d})
  if(channel===0)ladders.push({x:B-sign*1.94,y:far,dir:1,d:back.d})
  else steps.push({x:B-sign*2.44,y:far,d:back.d,width:1.87+r()*.52})
  const waterCue={x:X(2.42+r()*.62),y:edge-1.06-r()*.44,z:surface,stopX:A,stopY:edge-2.63}
  const ring=channel===1||r()<.57?{x:B+sign*1.11,y:far-.41,side:sign}:null
  if(ring)aim(ring.x,ring.y)
  aim(ladders[0].x,edge)
  aim(B-sign*2.17,far+.47)
  // A few real ceiling lights at the perimeter and diffuse glass panels
  // over the water. Keep their footprints clear of the vaulted rows.
  function shaft(x,y,w,d,lit=true){
    shafts.push({x:clamp(x,-W+w/2+.24,W-w/2-.24),y,width:w,depth:d,lit})
  }
  shaft(X(.38),2.17,2.1,1.64,!night)
  if(channel===1)shaft(X(5.35),5.18,3.55,2.41,!night)
  shaft(waterCue.x+.52*sign,edge-2.41,2.09+r()*.58,1.95)
  shaft(B-sign*2.26,far+1.64,2.41,1.98,!night||channel===2)
  shaft(B,channel===2?far+6.34:far+4.68,1.93,2.21)
  const ys=[1.59,6.31,bend,20.56,depth-1.92]
  if(links){
    for(let y=25.322;y<depth-4.39;y+=4.656)ys.push(y)
    if(!links.paired)shaft((B+links.D)*.5,links.S,2.194,1.936,!night)
  }
  for(const y of ys)for(let k=-2;k<=2;k++){
    const x=(y<=bend?A:B)+k*4.8
    if(Math.abs(x)>11.28||shafts.some(p=>Math.abs(p.x-x)<p.width*.5+1.24&&Math.abs(p.y-y)<p.depth*.5+.7))continue
    lights.push([x,y,(night?.17:.51)+.21*r(),'light'])
  }
  if(Math.abs(entry-A)>.001)node(entry,1.04,.47)
  node(A,2.41,.63)
  node(A,bend,1.3);node(B,bend,1.2)
  if(links)for(const [x,y] of links.legs)node(x,y,.986)
  let exit=B
  if(channel===2){
    const turn=depth-1.68
    exit=clamp(A-sign*1.42,-9.47,9.47)
    node(B,turn,1.13);node(exit,turn,.85)
    // The exit only comes into view after the last column.
    // Added after the wet changing court can take over one wall.
  }else node(B,depth-2.51)
  const custom={type:'pool',A,B,sign,ring,wet,waterCue,basins,wash,ladders,steps,openings,piers,shafts,lights,
    noAuto:true,night,bend,channel,pitch}
  if(links)custom.links=links
  fitBaths(custom,ctx,exit)
  if(links)joinHall(custom,exit,ctx)
  if(!ctx.profile.original&&!ctx.profile.classic&&ctx.profile.span>1)driftingToy(custom,ctx.profile,draw)
  return {exit,door:2.61,custom}
}

export function buildPool(room,api){
  const {face,box,tube,light,rounded,vert,quad}=api
  const shop=poolShop(room,api)
  const passage=room.custom.tunnel
  if(passage)learnerShell(shop)
  if(room.custom.links)linkFittings(shop)
  if(room.custom.float)inflate(shop,room.custom.float)
  hallShell(shop)
  gallery(shop)
  islandBath(shop)
  surfaced(shop)
  hydraulics(shop)
  notices(shop)
  coaching(shop)
  changing(shop)
  if(room.custom.booth){
    const {x,y,z,nx,ny,type}=room.custom.booth
    publicPhone(api,x,y,z,nx,ny,{type})
  }
  const {wet,basins,wash,openings,piers,steps,ladders,shafts,night}=room.custom
  const up=[0,0,1],down=[0,0,-1],black=[.015,.026,.034]
  const {ink:strip,teal}=shop.palette
  const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
  function shade(x,y,z,normal,rgb){
    const l=light(x,y,z,normal)
    const c=rgb.map((v,k)=>v*clamp(l[k]*1.33,.23,1.37))
    c.banks=l.banks
    return c
  }
  const mist=[.46,.699,.713],bone=[.665,.761,.731],bronze=[.107,.097,.057]
  const white=[1,1,1],id=p=>p,pi=Math.PI
  const gain=(c,k)=>Object.assign(c.map(v=>v*k),{banks:c.banks})
  const metal=(x,y,z)=>shade(x,y,z,up,white)
  const rim=(x,y,z,w,d)=>face([x-w/2,y-d/2,z],[w,0,0],[0,d,0],up,15,2,black)
  // Cold-bent tubing. Each cross section uses the tangent of the bend, so a
  // reflection stays continuous along the grab rail and round the return.
  function pipe(x,curve,r=.0215,sides=16){
    let prev
    for(const [y,z,dy,dz] of curve){
      const c=metal(x,y,z),k=1/Math.hypot(dy,dz),row=[]
      for(let j=0;j<sides;j++){
        const a=2*pi*j/sides,s=Math.sin(a)*k,n=[Math.cos(a),s*dz,-s*dy]
        const q=[x+n[0]*r,y+n[1]*r,z+n[2]*r]
        row.push(vert(q,n,11,j/sides,z,c))
      }
      if(prev)for(let i=0;i<sides;i++){
        const j=(i+1)%sides
        quad(prev[i],prev[j],row[i],row[j])
      }
      prev=row
    }
  }
  // Section of a turned, counterbored socket. Rubber washer, stainless cap
  // and a short raised ferrule all cast distinct highlights in the water.
  function socket(x,y,z,fasteners=true){
    const c=metal(x,y,z+.04)
    const profile=[[.069,0],[.069,.004],[.065,.0048],[.065,.012],[.056,.016],[.034,.019],[.028,.024],[.027,.049],[.024,.052],[.021,.052]]
    for(let i=1;i<profile.length;i++){
      const [r,h]=profile[i-1],[R,H]=profile[i],k=1/Math.hypot(R-r,H-h)
      for(let j=0;j<=16;j++){
        const u=Math.cos(pi*j/8),v=Math.sin(pi*j/8)
        const n=[u*(H-h)*k,v*(H-h)*k,(r-R)*k],m=i<3?12:i<7?43:11
        const a=vert([x+u*r,y+v*r,z+h],n,m,j/16,0,c)
        vert([x+u*R,y+v*R,z+H],n,m,j/16,1,c)
        if(j)quad(a-2,a-1,a,a+1)
      }
    }
    if(fasteners)for(let j=0;j<3;j++){
      const a=2*pi*j/3,X=x+.047*Math.cos(a),Y=y+.047*Math.sin(a)
      tube([X,Y,z+.014],[X,Y,z+.02],.009,43,c,8)
      tube([X,Y,z+.019],[X,Y,z+.024],.0068,43,c,6)
      face([X-.005,Y-.005,z+.024],[.01,0,0],[0,.01,0],up,43,1,c)
      face([X-.003,Y-.001,z+.0244],[.006,0,0],[0,.002,0],up,20,1,black)
    }
    if(z<2.6)rim(x,y,z+.0017,.26,.26)
  }
  // A shallow annular mineral deposit where water meets the ladder.
  function scaleRing(x,y,r,z,c){
    for(let j=0;j<=20;j++){
      const a=j*pi*.1,u=Math.cos(a),v=Math.sin(a)
      const R=r+.004+.002*Math.sin(a*7)
      const h=vert([x+r*u,y+r*v,z],up,20,j/20,0,c)
      vert([x+R*u,y+R*v,z],up,20,j/20,1,c)
      if(j)quad(h-2,h-1,h,h+1)
    }
  }
  // Curved tunnel soffits, with a matching tiled spandrel on each face.
  for(const {x,y,deep,radius,top,rise} of openings){
    const count=22
    for(let i=0;i<count;i++){
      const a=i*Math.PI/count,b=(i+1)*Math.PI/count,mid=(a+b)*.5
      const u=x-radius*Math.cos(a),v=x-radius*Math.cos(b)
      const lo=top-rise*(1-Math.sin(a)),hi=top-rise*(1-Math.sin(b))
      const step=[v-u,0,hi-lo],height=top-Math.min(lo,hi)+.004
      // Top of every wedge sits inside its solid lintel.
      const nx=Math.cos(mid)*rise,nz=-Math.sin(mid)*radius,k=1/Math.hypot(nx,nz)
      face([u,y,lo],step,[0,deep,0],[nx*k,0,nz*k],22,.31)
      for(const d of [-1,1]){
        const Y=d<0?y:y+deep,n=[0,d,0]
        face([u,Y+d*.0012,lo],step,[0,0,height],n,22,.31)
        const band=shade((u+v)/2,Y,lo,n,i%4===0?teal:strip)
        face([u,Y+d*.007,lo+.011],step,[0,0,.04],n,20,1,band)
      }
    }
  }
  for(const [x,y,X,Y] of piers){
    // The submerged section continues all the way down to the tiled bed.
    for(const p of basins)if(y>p.a&&Y<p.b&&X>p.l&&x<p.r){
      const l=Math.max(p.l,x),h=Math.min(p.r,X)
      box(l,y,surface-p.d,h,Y,.002,22,.45)
    }
    for(const d of [-1,1]){
      const yy=d<0?y-.005:Y+.005,n=[0,d,0]
      const tint=shade((x+X)/2,yy,.29,n,strip)
      face([x,yy,.23],[X-x,0,0],[0,0,.098],n,44,.157,tint)
      face([x,yy,.36],[X-x,0,0],[0,0,.021],n,20,4,tint)
    }
    // Continue the waterline mosaics around the reveals, interrupted
    // by a thin line of dark cement and a mineral stain at the bath edge.
    for(const dir of [-1,1]){
      const xx=dir<0?x-.004:X+.004,n=[dir,0,0]
      const tint=shade(xx,(y+Y)/2,.29,n,teal)
      face([xx,y,.23],[0,Y-y,0],[0,0,.098],n,44,.157,tint)
      face([xx,y,.36],[0,Y-y,0],[0,0,.021],n,44,1,tint)
      face([xx,y,.044],[0,Y-y,0],[0,0,.015],n,20,1,gain(tint,.47))
    }
    for(const dir of [-1,1]){
      const yy=dir<0?y-.004:Y+.004,n=[0,dir,0]
      const tint=shade((x+X)*.5,yy,.13,n,[.103,.137,.105])
      face([x,yy,.044],[X-x,0,0],[0,0,.015],n,20,1,tint)
    }
  }
  // Tessellate the dry floor around the cutouts rather than letting an
  // opaque tile plane hide the underwater walls, steps and ladder rungs.
  const beds=[...basins,wash,room.custom.island].filter(Boolean)
  if(passage){
    const {l,r,a,b,A,B}=passage
    beds.push({l,r,a,b:A},{l,r,a:B,b})
  }
  const breaks=passage?room.custom.bands.slice(1).map(b=>b.a):[]
  const rows=[...new Set([ramp,room.depth-ramp,...breaks,...beds.flatMap(p=>[p.a,p.b])])].sort((a,b)=>a-b)
  const width=12
  function deckTiles(l,h,a,b,z,Z,n,scale){
    const type=room.custom.bands.find(q=>(a+b)*.5>=q.a&&(a+b)*.5<=q.b)?.type
    const code=type==='nursery'?2:type==='change'?4:0
    shop.surface([l,a,z],[h,a,z],[l,b,Z],[h,b,Z],n,23,[1,1,1],scale,null,(_,u,v)=>[code+u,v])
  }
  const top=(l,a,h,b,z,m=23,c=null,scale=passage?.346:.29)=>{
    if(h-l<=.0001||b-a<=.0001)return
    if(passage&&m===23&&!c)deckTiles(l,h,a,b,z,z,up,scale)
    else face([l,a,z],[h-l,0,0],[0,b-a,0],up,m,scale,c)
  }
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i]
    let last=-width
    for(const p of beds.filter(p=>a>=p.a&&b<=p.b).sort((u,v)=>u.l-v.l)){
      top(last,a,p.l,b,deck)
      last=p.r
    }
    top(last,a,width,b,deck)
  }
  function slope(l,h,a,b,z,Z){
    const len=Math.hypot(b-a,Z-z)
    const n=[0,(z-Z)/len,(b-a)/len]
    if(passage)deckTiles(l,h,a,b,z,Z,n,.26)
    else face([l,a,z],[h-l,0,0],[0,b-a,Z-z],n,23,.24)
  }
  slope(-width,width,0,ramp,0,deck)
  slope(-width,width,room.depth-ramp,room.depth,deck,0)
  if(wash){
    const {l,r,a,b,slope:s}=wash
    slope(l,r,a,a+s,deck,washFloor)
    top(l,a+s,r,b-s,washFloor)
    slope(l,r,b-s,b,washFloor,deck)
    for(const x of [l,r]){
      face([x,a,washFloor],[0,b-a,0],[0,0,deck-washFloor],[x===l?1:-1,0,0],22,.35)
      shop.slab(x,(a+b)*.5,deck+.022,.128,b-a,teal,540)
      for(const d of [-1,1]){
        const u=x+d*.064
        shop.surface([u,a,deck],[u,b,deck],[u,a,deck+.022],[u,b,deck+.022],[d,0,0],540,teal,.37)
      }
    }
    for(const y of [a,b])shop.slab((l+r)*.5,y,deck+.002,r-l,.066,teal,540)
  }
  // Inner waterline mosaics and a six-centimetre bullnose lip, with a
  // narrow trench drain on the walkway side. Local u follows the coping,
  // v increases towards the pool, and the rim rises just above the deck.
  function coping(x,y,dx,dy,nx,ny,len,z,detailed){
    const axis=(u,v,h)=>[dx*u+nx*v,dy*u+ny*v,h]
    const point=(u,v,h)=>[x+dx*u+nx*v,y+dy*u+ny*v,h]
    const n=[nx,ny,0]
    const band=(v,h,V,H,m,col,k=.34)=>face(point(0,v,h),axis(len,0,0),axis(0,V,H),V===0?n:up,m,k,col)
    const col=shade(...point(len*.5,.02,.1),n,teal)
    if(passage&&Math.abs(x-passage.edge)<.00001&&dy!==0&&Math.abs(y-room.custom.basins[0].a)<.00001){
      const bottom=passage.zTop-.113
      band(0,bottom,0,deck-bottom,22,null)
    }else band(0,z,0,deck-z,22,null)
    band(.003,surface-.071,0,.135,540,col)
    band(.003,surface+.072,0,.019,20,gain(col,.56))
    band(.004,deck-.033,0,.034,44,shade(...point(len*.5,.01,deck),n,bone))
    band(-.13,deck+.003,.124,0,44,null)
    band(-.146,deck+.002,.016,0,20,gain(col,.47))
    const radius=.011
    for(let i=0;i<4;i++){
      const a=i*pi/8,b=(i+1)*pi/8,mid=(a+b)*.5
      face(point(0,-.006+radius*Math.sin(a),deck-.008+radius*Math.cos(a)),axis(len,0,0),
         axis(0,radius*(Math.sin(b)-Math.sin(a)),radius*(Math.cos(b)-Math.cos(a))),
         axis(0,Math.sin(mid),Math.cos(mid)),44,.59)
    }
    if(!detailed)return
    const stripe=(u,v,w,h,z,m,c)=>face(point(u,v,z),axis(w,0,0),axis(0,h,0),up,m,1.3,c)
    stripe(.02,-.352,len-.04,.088,deck+.002,20,black)
    for(const v of [-.35,-.264])stripe(.021,v,len-.042,.004,deck+.007,43,mist)
    const count=Math.ceil(len/.556),pitch=(len-.052)/count
    for(let i=0;i<count;i++){
      const start=.026+i*pitch,p=point(start+pitch*.5,-.31,deck+.01)
      const c=shade(...p,up,i%11===6?mist:bone)
      for(let j=0;j<16;j++)stripe(start+j*pitch/16,-.343,pitch*.047,.072,deck+.006,44,gain(c,.84+.065*Math.sin(i+3*j)))
      for(const v of [-.34,-.277])stripe(start,v,pitch-.007,.005,deck+.008,44,c)
    }
  }
  // Back-printed vitreous depth markers. The length and the decimal
  // on every sign match the actual waterline-to-bed dimension.
  function plaque(p,side,y){
    const x=(side>0?p.l:p.r)-side*.218
    const base=shop.frame(x,y,deck,side*pi*.5)
    base.rect(0,0,.009,.484,.154,strip,543)
    base.rect(0,0,.0103,.473,.143,[.926,.914,.807],543)
    base.label(p.d.toFixed(1)+' m',0,0,.0117,.094,[.016,.031,.047],.438,{normal:up,top:[0,1,0]})
  }
  for(const [i,p] of basins.entries()){
    const {l,r,a,b,d,lanes}=p,z=surface-d,side=room.custom.sign*(i===0?1:-1)
    top(l,a,r,b,z,22,null,.42)
    coping(l,a,1,0,0,1,r-l,z,i===1)
    coping(l,b,1,0,0,-1,r-l,z,i===0)
    coping(l,a,0,1,1,0,b-a,z,i<2&&side>0)
    coping(r,a,0,1,-1,0,b-a,z,i<2&&side<0)
    if(i<2)plaque(p,passage&&i===1?-room.custom.tap.nx:side,i===0?b-2.14:passage?room.custom.tap.y-.567:a+2.11)
    // T-shaped lane markings are physically on the bed. The surface
    // refracts their distance and distorts the image as a ripple passes.
    const count=lanes?3:1,pitch=(r-l)/count
    const dark=shade((l+r)*.5,(a+b)*.5,z,up,[.008,.069,.089])
    for(let j=0;j<count;j++){
      const x=l+(j+.5)*pitch
      top(x-.105,a+.82,x+.105,b-.82,z+.006,44,dark,.31)
      for(const y of [a+.78,b-.78])top(x-.56,y-.084,x+.56,y+.084,z+.0068,44,dark,.26)
    }
    // A removable lane divider on a tensioned wire with stainless eyes.
    if(lanes){
      const x=side>0?l+pitch:r-pitch,n=Math.floor((b-a-.37)/.139),gap=(b-a-.37)/n
      // Each link shares its endpoint with the next. The submerged cable
      // follows the same wave as the plastic collars.
      for(let j=0;j<n;j++)
        tube([x,a+.185+j*gap,surface+.016],[x,a+.185+(j+1)*gap,surface+.016],.009,115,strip,6)
      for(const [from,to] of [[a,a+.185],[b-.185,b]])
        tube([x,from,surface+.016],[x,to,surface+.016],.009,115,strip,6)
      for(const y of [a+.017,b-.017])tube([x,y,surface-.035],[x,y,surface+.053],.024,43,mist,10)
      for(let j=0;j<n;j++){
        const y=a+.185+j*gap
        const hue=j<8||j>=n-8?[.64,.073,.021]:Math.floor(j/5)%2?bone:[.021,.151,.323]
        const c=shade(x,y,surface+.05,up,hue)
        tube([x,y,surface+.012],[x,y+gap*.89,surface+.012],.052,114,c,passage?8:10)
        for(const v of [.04,.81])tube([x,y+gap*v,surface+.012],[x,y+gap*(v+.07),surface+.012],.057,114,gain(c,.87),passage?8:10)
      }
    }
  }
  for(const {x,y,d,width} of steps){
    const floor=surface-d,h=deck-floor,count=Math.ceil(h/.18)
    const run=.314,rise=h/count,left=x-width/2,right=x+width/2
    for(let i=1;i<count;i++){
      const z=deck-i*rise,Y=y+run*i
      box(left,Y-run,floor,right,Y,z,22,.36)
      const c=shade(x,Y,z,up,teal)
      top(left,Y-.063,right,Y,z+.003,44,c,.32)
      face([left,Y+.002,z-.031],[width,0,0],[0,0,.03],[0,1,0],44,.33,c)
    }
    const slope=rise/run,high=deck+.885
    for(const xx of [left+.11,right-.11]){
      const curve=[]
      for(let i=0;i<=12;i++){
        const a=i*pi/24
        curve.push([y-.11-.162*Math.cos(a),high-.162+.162*Math.sin(a),Math.sin(a),Math.cos(a)])
      }
      curve.unshift([y-.272,deck,0,1])
      const end=(count-1.42)*run,z=high-slope*end
      const t=Math.atan(slope)
      curve.push([y,high,1,-slope])
      for(let i=0;i<=8;i++){
        const a=t+(pi*.5-t)*i/8
        curve.push([y+end+.126*(Math.sin(a)-Math.sin(t)),z+.126*(Math.cos(a)-Math.cos(t)),Math.cos(a),-Math.sin(a)])
      }
      const foot=curve.at(-1)[0]
      curve.push([foot,floor,0,-1])
      pipe(xx,curve,.022,12)
      socket(xx,y-.272,deck)
      for(let i=2;i<count-1;i+=3){
        const Y=y+(i-.5)*run
        const base=deck-rise*i
        tube([xx,Y,base],[xx,Y,high-(Y-y)*slope],.017,11,metal(xx,Y,base),10)
        tube([xx,Y,base],[xx,Y,base+.029],.041,43,metal(xx,Y,base),12)
      }
    }
  }
  for(const {x,y,dir,d} of ladders){
    const Y=q=>y+dir*q
    const width=.546,outer=.32,cy=Y(outer),bottom=surface-d+.18
    for(const side of [-1,1]){
      const xx=x+side*width/2
      const curve=[[Y(-.201),deck,0,1],[Y(-.201),deck+.22,0,1]]
      for(let i=0;i<=12;i++){
        const a=i*pi/24
        curve.push([Y(-.011-.19*Math.cos(a)),deck+.603+.19*Math.sin(a),dir*Math.sin(a),Math.cos(a)])
      }
      for(let i=0;i<=12;i++){
        const a=i*pi/24
        curve.push([Y(outer-.19+.19*Math.sin(a)),deck+.603+.19*Math.cos(a),dir*Math.cos(a),-Math.sin(a)])
      }
      curve.push([cy,.31,0,-1],[cy,surface,0,-1],[cy,bottom+.088,0,-1])
      for(let i=1;i<=8;i++){
        const a=i*pi/16
        curve.push([Y(outer-.088+.088*Math.cos(a)),bottom+.088-.088*Math.sin(a),-dir*Math.sin(a),-Math.cos(a)])
      }
      curve.push([y,bottom,-dir,0])
      pipe(xx,curve,.0215,14)
      socket(xx,Y(-.201),deck)
      scaleRing(xx,Y(-.201),.069,deck+.0017,shade(xx,y,deck,up,bronze))
      tube([xx,Y(outer),.027],[xx,Y(outer),.057],.0229,43,gain(metal(xx,y,.07),.44),16)
      scaleRing(xx,Y(outer),.0229,.043,shade(xx,y,.08,up,mist))
      tube([xx,y,bottom],[xx,Y(.035),bottom],.046,43,metal(xx,y,bottom),10)
    }
    for(let z=deck-.224;z>bottom+.081;z-=.267){
      const c=metal(x,cy,z)
      rounded([x,cy,z],[width/2,.048,.018],.006,id,id,43,n=>gain(c,.66+.26*n[2]))
      box(x-width/2+.025,cy-.041,z+.017,x+width/2-.025,cy+.041,z+.025,20,2,shade(x,cy,z,up,[.047,.063,.078]))
      for(const i of [-1,1]){
        const u=x+i*width/2
        tube([u,cy,z-.03],[u,cy,z+.029],.026,43,c,12)
        tube([u+i*.018,cy,z],[u+i*.031,cy,z],.012,43,c,8)
      }
    }
  }
  if(room.custom.ring){
    // A weathered life buoy in a steel cradle. The hand line sags between
    // the four webbing loops. The throw line remains wound on the stand.
    const {x,y,side}=room.custom.ring,centre=deck+1.08
    const front=[-.57*side,-.822,0],right=[.822,-.57*side,0]
    const axis=(u,v,h)=>[right[0]*u+front[0]*v,right[1]*u+front[1]*v,h]
    const point=(u,v,h)=>{const a=axis(u,v,h);return [x+a[0],y+a[1],centre+h]}
    const pale=shade(x,y,centre,front,[.829,.772,.591])
    const red=shade(x,y,centre,front,[.927,.091,.022])
    const hardware=metal(x,y,centre)
    const strand=gain(pale,.68)
    function line(a,b,r,c,mat=563){tube(point(...a),point(...b),r,mat,c,8)}
    line([0,-.126,-1.08],[0,-.126,-.08],.027,hardware,43)
    const base=point(0,-.126,-1.08)
    socket(base[0],base[1],deck)
    for(const dir of [-1,1]){
      const elbow=[dir*.21,-.126,-.303]
      line([0,-.126,-.303],elbow,.019,hardware,43)
      line(elbow,[dir*.21,.086,-.303],.017,hardware,43)
      line([dir*.21,.086,-.303],[dir*.21,.086,-.207],.015,hardware,43)
      line([dir*.21,.086,-.218],[dir*.21,.086,-.2],.018,black,20)
    }
    // Pressed recesses hold the grab line clear of both reflective
    // straps and inspection markings. The owner's name follows the die.
    const {sin,cos}=Math
    const polar=(a,r,v=0)=>[r*cos(a),v,r*sin(a)]
    for(let i=0;i<72;i++){
      const webbing=i%18===0||i%18===17,paint=webbing?pale:red
      const thickness=webbing?.0745:.072
      const start=i*pi/36,a=[],b=[]
      for(let j=0;j<=12;j++){
        const angle=j*pi/6,c=cos(angle),s=sin(angle)
        for(const [theta,row] of [[start,a],[start+pi/36,b]]){
          const n=axis(...polar(theta,c,s))
          const recess=.021*Math.max(0,c)*Math.max(0,-cos(4*theta))**8
          const pos=point(...polar(theta,.301+c*thickness-recess,.81*thickness*s))
          row.push(vert(pos,n,564,2*theta/pi,j/12,gain(paint,.904+.143*n[2]+.086*n[1])))
        }
        if(j)quad(a[j-1],a[j],b[j-1],b[j])
      }
    }
    for(const [text,mid,dir] of [['RIVERSIDE',pi*.75,-1],['LEISURE',pi*1.75,1]]){
      for(const [i,c] of [...text].entries()){
        const t=mid+dir*.123*(i-.5*(text.length-1))
        api.letter(c,point(...polar(t,.292,.0594)),front,.033,[.049,.021,.017],.033,{up:axis(...polar(t,-dir))})
      }
    }
    for(let j=0;j<4;j++){
      const path=t=>{
        const a=(j+.5+t)*pi*.5+.086*(1-2*t),s=sin(pi*t)
        const p=polar(a,.331+.081*s,.062-.041*s)
        p[2]-=.023*s
        return p
      }
      for(let i=0;i<18;i++)line(path(i/18),path((i+1)/18),.0076,strand)
      for(const edge of [0,1]){
        const a=(j+.5+edge)*pi*.5+.086*(1-2*edge)
        line(polar(a,.325,.025),polar(a,.327,.055),.012,black,20)
        line(polar(a,.327,.035),path(edge),.0078,strand)
      }
    }
    line([-.15,-.126,-.57],[.15,-.126,-.57],.016,hardware,43)
    // Five imperfect coils share a support. The last half-hitch is
    // still attached to the eye in the lower right shoulder.
    for(let i=0;i<5;i++){
      const coil=a=>[
        (.103+.006*cos(i*7.31))*cos(a)+.008*sin(3*a+.12*i)+.007*(i-2),
        -.074+i*.015+.01*cos(a-i*.107),
        -.722-.008*i+(.168+.006*i)*sin(a)]
      for(let j=0;j<20;j++)line(coil(j*pi/10),coil((j+1)*pi/10),.0073,strand)
    }
    const hitch=[polar(1.75*pi-.086,.329,.059),[.209,.067,-.309],[.172,.056,-.377],[.119,.043,-.446],
      [.064,.024,-.521],[.018,.006,-.556],[0,-.021,-.557]]
    for(let i=1;i<hitch.length;i++)line(hitch[i-1],hitch[i],.0068,strand)
    shop.spot(base[0],base[1],deck+.0018,.525,.311)

    line([0,-.126,-.554],[0,.016,-.554],.012,hardware,43)
    line([0,.016,-.554],[0,.016,-.515],.012,hardware,43)
  }
  for(const {x,y,width,depth,lit} of shafts){
    const a=width/2,b=depth/2,z=2.668
    // A shadow reveal, glazing bead and recessed mullion clips.
    const dark=shade(x,y,z,down,[.094,.181,.207]),rim=shade(x,y,z,down,teal)
    box(x-a-.046,y-b-.046,z+.002,x+a+.046,y+b+.046,2.756,20,2,dark)
    for(const sign of [-1,1]){
      const v=y+sign*(b+.027),u=x+sign*(a+.027)
      box(x-a-.041,v-.009,z-.014,x+a+.041,v+.009,z+.004,44,2,gain(rim,.85))
      box(u-.009,y-b-.041,z-.014,u+.009,y+b+.041,z+.004,44,2,gain(rim,.85))
    }
    const lightBox=lit?(night?[1.49,2.13,2.89]:[2.26,3.55,4.42]):[.101,.188,.225]
    face([x-a,y-b,z],[width,0,0],[0,depth,0],down,21,3,lightBox)
    for(let i=0;i<=4;i++){
      const X=x-a+width*i/4
      box(X-.018,y-b-.023,z-.036,X+.018,y+b+.023,2.75,20,3,rim)
    }
    for(let i=0;i<=3;i++){
      const Y=y-b+depth*i/3
      box(x-a,Y-.016,z-.033,x+a,Y+.016,2.75,20,3,rim)
    }
  }
  // Keep the entire water surface after the opaque bed and fixtures.
  for(const [x,y,X,Y] of wet)top(x,y,X,Y,surface,24,null,.314)
}
