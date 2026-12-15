import {serviceRoute} from './service-kit.js'
import {landingOrder,approach,lowerHall,dressServiceLanding} from './service-landing.js'

// A lower service concourse joins two office wings. All dimensions in metres.
// The stair mesh and camera share the same risers and landing elevations.
export function planStairs({r,ri,entry:port,sign,wall,node,depth,H,W,profile}) {
  const turn=13.22+2.52*r(), crossing=ri(8,12)*.6
  const exit=port+sign*crossing
  const count=ri(9,12),rise=.156+.011*r(),floorZ=-rise*count
  const scene=r()<.53?'lift':'booth',scheme=ri(0,2)
  const width=Math.min(2*(W-.19-Math.max(Math.abs(port),Math.abs(exit))),2.17+.39*r())
  const flights=[]
  function flight(cx,base,dir) {
    const run=.302+.038*r(),top=base+dir*(count-1)*run
    flights.push({cx,base,top,dir,count,rise,run,width})
  }
  flight(port,turn-3.56-1.57*r(),-1)
  flight(exit,turn+3.82+1.76*r(),1)
  const [down,up]=flights
  const landing=profile.original?null:landingOrder(profile,port,sign,down,crossing,W)
  const route=serviceRoute(port,node)
  const span=landing?.span??crossing,entry=down.cx=landing?.x??port
  const front=turn+(scene==='lift'?1.68:1.41),back=turn-(2.36+r()*.65)
  const rear=!landing||landing.crossing==='passage'?back:Math.max(turn-3.531,down.base+.124)
  const side=width*.5
  const left=sign>0?entry-side:exit-side,right=sign>0?exit+side:entry+side
  const cut=(a,b,c,d,z=floorZ,Z=H)=>wall(a,b,c,d,z,Z)
  if(landing)approach(landing,wall,port,sign,route,down)
  // Two stairwells with a reveal on the turn. Close the sides all the
  // way to the bottom slab, including the perimeter beyond the counters.
  for(const [x,edge] of [[left,-1],[right,1]]){
    cut(x,down.base,x+.166*edge,up.base)
  }
  for(const f of flights){
    const y=f.dir<0?rear:front
    const a=f.dir<0?(landing?.side?landing.turn:1.38):depth-1.35
    for(const k of [-1,1]){
      const x=f.cx+k*side
      const end=(f.dir<0?k===sign:k!==sign)?y:f.base
      cut(x,a,x+.166*k,end)
    }
    const l=f.cx-side,u=f.cx+side
    cut(-W,a,l-.166,a+.21)
    cut(u+.166,a,W,a+.21)
  }
  cut(entry+sign*side,rear-.235,exit+sign*side,rear)
  // The kiosk or elevator fills a recess directly ahead. The outer wall
  // stops at the portal, leaving a continuous passage to the far stair.
  const portal=scene==='lift'?.792:1.029
  cut(entry-sign*side,front,entry-sign*portal,front+.21)
  cut(entry+sign*portal,front,exit-sign*side,front+.21)
  cut(entry-portal,front,entry+portal,front+.21,floorZ+2.22)
  if(scene==='booth')cut(entry-portal,front,entry+portal,front+.21,floorZ,floorZ+.929)
  const well=scene==='lift'?1.67:1.37
  for(const k of [-1,1])cut(entry+k*1.126,front+.21,entry+k*1.185,front+well)
  cut(entry-1.19,front+well,entry+1.19,front+well+.17)
  const s=landing?.side?route.length(entry,turn-1.12):turn-1.12
  const focal={scene,x:entry,y:front+(scene==='lift'?.103:.24),z:floorZ+(scene==='lift'?1.24:1.335),s,floorZ}
  const stops=[{type:'ascent',s:focal.s,atX:focal.x,atY:focal.y,z:focal.z,scene}]
  const lights=[],practicals=[]
  const fixture=(x,y,v,type=v?'light':'dead')=>lights.push([x,y,v,type])
  const practical=(x,y,h,power,tint,w,d)=>practicals.push([x,y,floorZ+h,power,...tint,w,d])
  const custom={type:'stairs',sign,scheme,front,rear,left,right,turn,
    flights,focal,stops,lights,practicals,noAuto:true}
  route.via(entry,turn,.99)
  if(landing){
    custom.landing=landing
    lowerHall(landing,custom,port,exit,sign,route,cut,fixture,turn,rear,front,floorZ)
  }else route.via(exit,turn,1.26)
  route.via(exit,depth-2)
  fixture(entry,landing?.side?landing.turn-1.863:1.95,.68)
  fixture(entry,down.top-.66,.71)
  fixture(entry,(down.base+down.top)*.5,scene==='lift'?0:.61)
  fixture(entry,down.base+.39,.81)
  fixture(entry,turn-.47,0,'vent')
  const middle=.46+.34*r()
  if(!landing?.inverted)fixture(entry+sign*span*.58,turn-.46,middle)
  fixture(exit,turn+.92,.67)
  fixture(exit,up.base-1.46,0)
  fixture(exit,(up.top+up.base)*.5,.57)
  fixture(exit,up.top+.91,.95)
  fixture(exit,depth-1.66,.59)
  practical(exit+sign*(side-.27),turn+.37,1.78,.082,[.55,1.14,.86],.074,.34)
  if(scene==='lift'){
    practical(entry,front-.32,2.52,.47,[1.34,.99,.52],.49,.14)
  }else{
    practical(entry-.646,front+.044,1.41,.148,[1.7,.98,.408],.117,.089)
    practical(entry,front-.07,1.341,.04,[.289,.885,1.136],.168,.124)
  }
  return {exit,door:2.41,custom}
}

// Ease a little either side of each tread edge. The end landings remain
// level even at the inside of a bend, where the path is offset from centre.
export function climb(room,x,y) {
  const [down,up]=room.custom.flights
  const f=y<(down.base+up.base)*.5?down:up
  const k=.5+(y-f.base)*f.dir/f.run
  if(k<=0)return room.custom.focal.floorZ
  if(k>=f.count)return 0
  const i=Math.floor(k),t=k-i
  return (i-f.count+t+.31*t*(1-t)*(2*t-1))*f.rise
}

// The same turning and bending jigs serve the basement and the landings.
// Circumferential UVs follow the steel around each bend. The second
// coordinate measures the distance along the tube in metres.
export function railShop({vert,quad,face},probe){
  const tau=Math.PI*2,ink=[.045,.061,.053]
  const coat=(li,c,s)=>{
    const rgb=li.map((v,i)=>v*s*(c?c[i]:1))
    if(li.banks)rgb.banks=li.banks
    return rgb
  }
  const rings=new Map()
  function ring(n){
    if(!rings.has(n))rings.set(n,Array.from({length:n+1},(_,i)=>[Math.cos(tau*i/n),Math.sin(tau*i/n)]))
    return rings.get(n)
  }
  // Drawn tubing with tangent-continuous rounded turns. Each point
  // optionally specifies the straight length to trim before an elbow.
  function pipe(x,poly,r,c,sides=12){
    const pts=[poly[0]],distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
    const lerp=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
    function line(p){
      const a=pts.at(-1),d=distance(a,p)
      if(d<.00001)return
      const n=Math.ceil(d/.49)
      for(let j=1;j<=n;j++)pts.push(lerp(a,p,j/n))
    }
    for(let i=1;i<poly.length-1;i++){
      const a=poly[i-1],b=poly[i],d=poly[i+1],A=distance(a,b),D=distance(b,d)
      const l=Math.min(b[2]??.115,A*.48,D*.48)
      if(l<.001){line(b);continue}
      const u=lerp(b,a,l/A),v=lerp(b,d,l/D)
      line(u)
      const n=distance(u,v)/l>1.82?4:8
      for(let j=1;j<=n;j++){
        const t=j/n
        pts.push(lerp(lerp(u,b,t),lerp(b,v,t),t))
      }
    }
    line(poly.at(-1))
    let s=0
    const basis=ring(sides),stride=sides+1
    for(let i=0;i<pts.length;i++){
      const p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(i+1,pts.length-1)]
      const A=distance(a,p),B=distance(b,p),D=A||1,E=B||1
      const dy=(p[0]-a[0])/D+(b[0]-p[0])/E,dz=(p[1]-a[1])/D+(b[1]-p[1])/E
      const l=1/Math.hypot(dy,dz),li=probe(x,p[0],p[1])
      s+=A
      for(let j=0;j<=sides;j++){
        const u=basis[j][0],v=basis[j][1],ny=-dz*v*l,nz=dy*v*l
        const n=[u,ny,nz]
        const col=coat(li,c,.704+.282*nz-.1*ny+.08*u)
        const id=vert([x+u*r,p[0]+ny*r,p[1]+nz*r],n,c?42:43,j/sides,s,col)
        if(i&&j)quad(id-stride-1,id-1,id-stride,id)
      }
    }
  }
  // Revolved profiles include a rolled toe, shoulder and clamping sleeve.
  // Axial rows with constant height are the visible tops of the flanges.
  function turn(x,y,z,profile,li,c,n=10){
    const basis=ring(n)
    for(let i=0;i<profile.length;i++){
      const [h,r,slope=0,gain=1]=profile[i]
      const radial=Math.sqrt(Math.max(0,1-slope*slope))
      for(let j=0;j<=n;j++){
        const [u,v]=basis[j],no=[u*radial,v*radial,slope]
        const shade=(.73+.24*slope-.19*no[1]+.09*no[0])*gain
        const id=vert([x+u*r,y+v*r,z+h],no,c?42:43,j/n,h,coat(li,c,shade))
        if(i&&j)quad(id-n-2,id-n-1,id-1,id)
      }
    }
  }
  function foot(x,y,z,li,detail,rad=.019){
    face([x-.119,y-.119,z+.005],[.238,0,0],[0,.238,0],[0,0,1],15,1,li)
    turn(x,y,z,[[0,.073,0,.36],[.013,.073],[.017,.069,.86],[.017,.034,1],[.028,.028,.37],[.066,.028],[.069,rad,.9]],li,ink,detail?14:9)
    if(!detail)return
    for(const a of [-1,1])for(const b of [-1,1]){
      const X=x+a*.037,Y=y+b*.037
      turn(X,Y,z,[[.016,.011,0,.35],[.019,.011,.63],[.019,.008,.63],[.026,.008],[.027,.007,1],[.027,0,1]],li,null,6)
    }
  }
  function upright(x,y,z,top,detail=true,c=ink){
    const a=probe(x,y,z+.08),b=probe(x,y,top-.05)
    foot(x,y,z,a,detail)
    const h=top-z
    turn(x,y,z,[[.061,.019,0,.61],[.123,.019],[h-.055,.019],[h,.019,0,.59]],a.map((v,i)=>(v+b[i])*.5),c,10)
    turn(x,y,top,[[-.072,.020,0,.43],[-.068,.022,.56],[-.057,.022],[-.054,.02,.56]],b,null,9)
    if(detail)turn(x,y,z,[[.062,.029,0,.51],[.068,.029],[.073,.022,.91]],a,null,10)
  }
  function picket(x,y,start,end){
    if(end-start<.02)return
    const li=probe(x,y,(start+end)*.5)
    turn(x,y,start,[[0,.008,0,.69],[end-start,.008]],li,ink,6)
  }
  function collar(x,y,z,c=ink){
    turn(x,y,z,[[-.031,.02],[-.024,.023,.55],[.024,.023],[.029,.019,.78]],probe(x,y,z),c,8)
  }
  // Extruded stair edging, with radiused folds around the leading edge.
  // A darker return under the lip and end caps stop the profile reading
  // as a paper-thin stripe at grazing angles.
  function nose(l,r,y,z,dir,mat,c){
    const profile=[
      [.041,.003,0,1],[-.008,.003,0,1],[-.0125,.00179,.5,.866],
      [-.01579,-.0015,.866,.5],[-.017,-.006,1,0],
      [-.017,-.026,1,0],[-.01579,-.0305,.866,-.5],
      [-.0125,-.03379,.5,-.866],[-.008,-.035,0,-1],[.001,-.035,0,-1]
    ]
    const sides=[l,r]
    for(let i=0;i<profile.length;i++){
      const [a,b,t,u]=profile[i],n=[0,-dir*t,u]
      for(let j=0;j<2;j++){
        const id=vert([sides[j],y+dir*a,z+b],n,mat,j,i/(profile.length-1),coat(c,null,.69+.31*u))
        if(i&&j)quad(id-3,id-2,id-1,id)
      }
    }
    for(let j=0;j<2;j++){
      const n=[j?1:-1,0,0]
      for(let i=0;i<5;i++){
        for(const k of [i,9-i]){
          const [a,b]=profile[k]
          const id=vert([sides[j],y+dir*a,z+b],n,mat,i/4,(b+.035)/.038,coat(c,null,.63))
          if(i&&k>4)quad(id-3,id-2,id-1,id)
        }
      }
    }
  }
  return {foot,pipe,upright,picket,collar,turn,ink,nose}
}

export function buildStairs(room,api) {
  const {face,box,tube,light,vert,quad,rounded}=api
  const {exit,depth}=room,{flights,focal,scheme,front,rear,left,right,sign,landing}=room.custom
  const entry=focal.x
  const [down,up]=flights,F=focal.floorZ
  const top=[0,0,1],toward=[0,-1,0],away=[0,1,0],identity=p=>p
  const enamel=[[.13,.21,.182],[.305,.131,.071],[.198,.214,.245]][scheme]
  const metal=[.354,.36,.33],silver=[.586,.569,.498],black=[.029,.026,.023]
  const dark=[.077,.079,.062],oak=[.258,.136,.067],white=[.754,.743,.633]
  const amber=[1.92,.557,.085],cream=[.61,.574,.451],teal=[.053,.166,.143]
  const tint=(a,b,k=1)=>{
    const rgb=a.map((v,i)=>v*b[i]*k)
    if(a.banks)rgb.banks=a.banks
    return rgb
  }
  const scale=(a,k)=>tint(a,[1,1,1],k)
  const lit=(x,y,z,n=top)=>light(x,y,z,n)
  const slab=(x,y,z,w,d,h,c,m=20)=>box(x-w/2,y-d/2,z,x+w/2,y+d/2,z+h,m,4,c)
  const rod=(a,b,r,c,m=42,n=10)=>tube(a,b,r,m,c,n)
  const panel=(x,y,z,w,h,c,m=20)=>face([x-.5*w,y,z],[w,0,0],[0,0,h],toward,m,4,c)
  const shadow=(x,y,z,w,d)=>face([x-w*.5,y-d*.5,z+.004],[w,0,0],[0,d,0],top,15,2,dark)
  const strip=(x,y,z,w,d,c,m)=>face([x-w*.5,y,z],[w,0,0],[0,d,0],top,m,4,c)
  const shop=railShop(api,(x,y,z)=>lit(x,y,z))

  // Upper carpet ends flush against the last nosing on each flight.
  const floor=(x,X,y,Y,z,m=1)=>{
    if(X>x&&Y>y)face([x,y,z],[X-x,0,0],[0,Y-y,0],top,m,.157)
  }
  floor(-12,12,0,down.top,0)
  floor(-12,12,up.top,depth,0)
  const span=right-left
  const low=(x,X,y,Y)=>{
    // Scuffed, quarry-size squares with mottled grout. The floor is
    // continuous across the line where the stair wells open into the hall.
    const cols=Math.ceil((X-x)/.418),rows=Math.ceil((Y-y)/.418)
    const w=(X-x)/cols,d=(Y-y)/rows
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const a=x+i*w,b=y+j*d
      const l=lit(a+w*.5,b+d*.5,F,top)
      const band=i===0||i===cols-1
      const swatch=band?enamel:[.378,.361,.289]
      const stain=.759+.123*Math.cos(124.7*a+80.21*b)+.118*Math.sin(10.211*b+77.545*a)
      strip(a+w*.5,b,F,w,d,tint(l,swatch,stain),44)
    }
  }
  low(left,right,rear,front)
  low(entry-.5*down.width,entry+.5*down.width,down.base,rear)
  low(exit-.5*up.width,exit+.5*up.width,front,up.base)
  for(const f of flights){
    const {cx,dir,base,run,count,rise,width}=f,side=width*.5
    const Y=i=>base+dir*run*i, Z=i=>F+(i+1)*rise
    const n=[0,-dir,0]
    for(let i=0;i<count;i++){
      const y=Y(i),z=Z(i),li=lit(cx,y,z+.016),t=lit(cx,y,z-.073,n)
      // Rubber tread with a rebated, ribbed aluminium edge. Its projecting
      // lip covers the joint between the riser and the tread return.
      if(i<count-1){
        const w=width/5
        for(let j=0;j<5;j++){
          const x=cx-side+(j+.5)*w
          strip(x,y,z,w,dir*run,tint(lit(x,y+.5*dir*run,z),[.198,.189,.151],.83+.056*(2-Math.abs(2-j))),44)
        }
      }
      face([cx-side,y,z-rise],[width,0,0],[0,0,rise],n,44,.41,tint(t,cream,.86))
      shop.nose(cx-side,cx+side,y,z,dir,43,li)
      strip(cx,y+.012*dir,z+.004,width,.027*dir,tint(li,dark),40)
      for(const j of [0,1,2])strip(cx,y+(.012+.011*j)*dir,z+.005,width,.0026*dir,tint(li,metal),42)
      for(const k of [-1,1]){
        const x=cx+k*(side-.083)
        shop.turn(x,y+.012*dir,z+.005,[[0,.007],[.0017,.007,.76],[.0017,0,1]],li,null,7)
        if((i+1)%4===0){
          const X=cx+k*(side-.259)
          face([X-.068,y-dir*.002,z-.106],[.136,0,0],[0,0,.053],n,42,1,tint(li,dark))
          face([X-.054,y-dir*.005,z-.095],[.108,0,0],[0,0,.023],n,21,1,scale(amber,.71))
        }
      }
    }
    for(const k of [-1,1]){
      const x=cx+k*(side-.151)
      const at=i=>F+(i+.5)*rise
      const a=Y(-.5),b=Y(count-.5)
      const start=a-dir*.28,finish=b+dir*.28
      const grip=.932
      shop.pipe(x,[[start,F+.055],[start,F+grip,.112],[a,F+grip,.09],
        [b,grip,.09],[finish,grip,.112],[finish,.055]],.032,enamel,14)
      shop.pipe(x,[[start,F+.21],[a,F+.21,.06],[b,.21,.06],[finish,.21]],.015,shop.ink,9)
      for(const [y,z] of [[start,F],[finish,0]]){
        const li=lit(x,y,z+.11)
        shop.turn(x,y,z,[[0,.079,0,.47],[.011,.079],[.018,.072,.77],[.018,.046,1],[.032,.04,.32],[.088,.04],[.093,.031,.8]],li,shop.ink,14)
        shop.turn(x,y,z,[[.077,.041,0,.4],[.081,.042],[.089,.042],[.095,.032,.8]],li,null,14)
        shadow(x,y,z,.27,.249)
      }
      for(let j=0;j<count-1;j++){
        const i=j+.5,h=Z(j)
        if(j%3===0){
          shop.upright(x,Y(i),h,h+grip-.025)
          shadow(x-k*.047,Y(i),h,.35,.211)
        }
        for(const t of [.165,.5,.835]){
          if(j%3===0&&t===.5)continue
          shop.picket(x,Y(j+t),at(j+t)+.209,at(j+t)+grip-.014)
        }
      }
      // Wall skirting and a painted stripe trace the actual pitch.
      const wx=cx+k*(side-.005),norm=[-k,0,0]
      const ribbon=(from,to,base,z,offset,h,c,m)=>{
        if(Math.abs(to-from)>.001)face([wx,from,base+offset],[0,to-from,z-base],[0,0,h],norm,m,.37,c)
      }
      for(const [offset,h,c,m] of [[-.08,.235,scale(dark,.968),40],[.996,.096,scale(enamel,.9),42],[1.098,.013,scale(cream,.73),42]]){
        ribbon(a,b,F,0,offset,h,c,m)
        ribbon(b,dir<0?(landing?.side?landing.turn:1.39):depth-1.358,0,0,offset,h,c,m)
        const inside=dir<0?k===sign:k!==sign
        ribbon(a,inside?(dir<0?rear:front):base,F,F,offset,h,c,m)
      }
    }
  }
  // An old bank of employee lockers on the wall across from the counter.
  const total=span-down.width,cols=Math.floor((total-.13)/.37)
  const start=entry+sign*(.5*down.width+.08)
  const w=(total-.16)/cols
  for(let i=0;i<cols;i++){
    const x=start+sign*(i+.5)*w,y=rear+.407
    const l=lit(x,y,F+.81,away),m=tint(l,enamel,.82+.21*Math.cos(5.04*i))
    slab(x,y-.204,F,w,.417,1.968,tint(l,dark),40)
    for(const base of [.12,1.03]){
      const z=F+base
      slab(x,y+.018,z,w-.009,.021,.904,m,40)
      for(let m=0;m<5;m++)slab(x,y+.03,z+.711+.033*m,w*.611,.008,.013,tint(l,black),40)
      slab(x-.091,y+.039,z+.31,.051,.021,.135,tint(l,metal),43)
      slab(x-.091,y+.05,z+.356,.031,.035,.021,tint(l,dark),40)
      slab(x,y+.035,z+.633,.092,.008,.041,tint(l,cream),41)
    }
    shadow(x,y+.034,F,w*1.7,.365)
  }
  // Measure from the lift surround to the jamb at the inner rail. Using
  // the full landing span here lets glass stretch across the next flight.
  const bankStart=1.84,bankEnd=total-up.width*.5-.19
  const windows=Math.max(1,Math.round((bankEnd-bankStart)/.87))
  const bay=(bankEnd-bankStart)/windows
  const midX=entry+sign*(bankStart+bankEnd)*.5
  const sash=tint(lit(midX,front-.093,F+1.933,toward),cream)
  slab(midX,front-.066,F+1.101,bankEnd-bankStart+.096,.134,.063,dark,42)
  slab(midX,front-.061,F+2.151,bankEnd-bankStart+.034,.124,.062,sash,40)
  slab(midX,front-.027,F+1.154,bankEnd-bankStart,.056,1.008,scale(sash,.42),40)
  for(let i=0;i<windows;i++){
    const x=entry+sign*(bankStart+(i+.5)*bay)
    const frost=i===windows-1?[.293,.371,.329]:[.084,.093,.083]
    panel(x,front-.059,F+1.178,bay-.044,.959,frost,52)
    slab(x,front-.076,F+1.158,bay-.052,.048,.025,sash,42)
    slab(x,front-.076,F+1.932,bay-.052,.048,.029,sash,42)
    for(const k of [-1,1]){
      const x0=x+k*(bay*.5-.013)
      slab(x0,front-.077,F+1.164,.025,.048,.987,sash,42)
      slab(x0-k*.015,front-.066,F+1.183,.006,.02,.749,black,20)
    }
    // Small pivoting top lights with a latch and projecting pull.
    const shade=scale(sash,1.82)
    slab(x,front-.106,F+1.917,.118,.015,.048,shade,40)
    rod([x,front-.11,F+1.949],[x,front-.145,F+1.898],.01,silver,43,7)
    rod([x-.056,front-.145,F+1.898],[x+.056,front-.145,F+1.898],.01,silver,43,7)
  }
  // A maintained, battery-backed light box marks the far stair. Its
  // arrow follows world +Y even when the approach has been mirrored.
  const sx=exit+sign*.5*up.width,sy=room.custom.turn+.37
  const sideBadge=(v,h,w,d,k,c,m=42)=>{
    face([sx-k*sign,sy+v-w/2,F+h],[0,w,0],[0,0,d],[-sign,0,0],m,4,c)
  }
  slab(sx-sign*.082,sy,F+1.489,.178,1.01,.44,dark,40)
  sideBadge(0,1.51,.96,.395,.176,teal,21)
  const glow=[1.36,1.45,1.18]
  sideBadge(.169,1.68,.34,.062,.18,glow,21)
  for(const k of [-1,1]){
    face([sx-sign*.18,sy+.245,F+1.682+.125*k],[0,.126,-k*.126],[0,0,.057],[-sign,0,0],21,4,glow)
  }
  // A running figure at the open door, facing the same way as the arrow.
  sideBadge(-.37,1.558,.024,.299,.18,glow,21)
  sideBadge(-.294,1.833,.128,.024,.18,glow,21)
  sideBadge(-.218,1.793,.024,.064,.18,glow,21)
  const stroke=(a,z,b,Z,w)=>{
    const k=.5*w/Math.hypot(b-a,Z-z),u=k*(Z-z),v=-k*(b-a)
    face([sx-.181*sign,sy+a-u,F+z-v],[0,b-a,Z-z],[0,2*u,2*v],[-sign,0,0],21,4,glow)
  }
  sideBadge(-.152,1.765,.049,.048,.181,glow,21)
  stroke(-.183,1.745,-.229,1.657,.053)
  for(const [a,z,b,Z] of [[-.206,1.737,-.27,1.737],[-.261,1.741,-.29,1.674],
    [-.195,1.741,-.151,1.694],[-.158,1.7,-.093,1.7],[-.228,1.659,-.265,1.59],
    [-.254,1.597,-.319,1.597],[-.238,1.656,-.138,1.656],[-.148,1.665,-.109,1.57]])
    stroke(a,z,b,Z,.03)
  // Steel kick plates and a conduit carrying the emergency supply.
  const rim=lit(sx-sign*.046,sy,F+.32,[-sign,0,0])
  slab(sx-sign*.019,sy,F+.053,.031,1.92,.166,tint(rim,metal),42)
  rod([sx-.026*sign,sy,F+1.91],[sx-.026*sign,sy,2.733],.015,scale(metal,.56),40)
  for(let i=0;i<4;i++)slab(sx-.026*sign,sy,F+2.18+.59*i,.041,.086,.029,scale(metal,.341),42)
  if(landing)dressServiceLanding(room,api)
  // The kiosk opens on the same axis as the descending stair. Cabin
  // walls, end panels and the threshold are behind the moving leaves.
  const x=entry,y=front
  const decorate=(u,v,z,w,d,h,c,m)=>slab(x+u,y+v,F+z,w,d,h,c,m)
  const screen=(u,v,z,w,h,c,m)=>panel(x+u,y+v,F+z,w,h,c,m)
  for(const k of [-1,1]){
    const w=focal.scene==='lift'?.792:1.029
    decorate(k*w,-.016,2.217,.035,.041,2.76-F-2.217,scale(cream,.137),42)
  }
  if(focal.scene==='lift'){
    const zinc=[.275,.277,.227],steel=[.167,.167,.139]
    // A recessed amber fixture lights the opening and floor below.
    decorate(0,-.139,2.526,1.815,.49,.082,dark,40)
    screen(0,-.39,2.543,1.656,.046,[1.39,1.03,.451],21)
    face([x-.74,y-.335,F+2.519],[1.48,0,0],[0,.326,0],[0,0,-1],21,4,[2.12,1.344,.647])
    for(const k of [-1,1]){
      decorate(k*.816,-.024,0,.129,.124,2.263,steel,43)
      decorate(k*.763,.043,0,.038,.129,2.142,metal,43)
      decorate(k*.771,-.087,.014,.017,.007,2.201,black)
      decorate(k*.839,-.052,.014,.036,.076,2.25,zinc,40)
    }
    decorate(0,-.021,2.142,1.714,.123,.122,steel,43)
    // Smoked amber two-digit readout behind a rolled steel bezel. Segments
    // are separate lamp faces so the B stays on as the second digit indexes.
    decorate(0,-.066,2.269,.504,.134,.192,zinc,40)
    screen(0,-.134,2.28,.478,.168,[.012,.011,.008])
    for(const k of [-1,1])screen(k*.221,-.135,2.36,.009,.009,silver,43)
    function indicator(y,z,s,c){
      const segment=(u,v,w,h,m=21)=>screen(u*s,y,z+(v-h*.5)*s,w*s,h*s,c,m)
      // Squared-off lower case b, then 1 or 2.
      segment(-.095,0,.014,.124)
      segment(-.055,0,.071,.014)
      segment(-.055,-.055,.071,.014)
      segment(-.017,-.028,.014,.056)
      segment(.092,.029,.015,.057)
      segment(.092,-.029,.015,.057,111)
      for(const h of [-.055,0,.055])segment(.056,h,.078,.014,112)
      segment(.021,-.028,.014,.056,112)
    }
    indicator(-.136,2.364,1,amber)
    // Two copies of the same porcelain enamel plate. The face's horizontal
    // axis follows the viewer, so B1 reads correctly on either stair plan.
    function basementPlate(cx,cy,n){
      const U=[-n[1],n[0],0]
      const at=(u,v,d)=>[cx+U[0]*u+n[0]*d,cy+U[1]*u+n[1]*d,F+1.69+v]
      const turn=([a,b,c])=>[U[0]*a+n[0]*b,U[1]*a+n[1]*b,c]
      const light=lit(...at(0,0,.033),n)
      const red=tint(light,[.73,.038,.019]),ink=tint(light,[1.36,1.31,1.18])
      const patch=(u,v,w,h,d,c,slant=0)=>face(at(u,v,d),turn([w,0,slant]),[0,0,h],n,20,2,c)
      rounded([0,.01,0],[.22,.011,.217],.008,([u,d,v])=>at(u,v,d),turn,42,()=>tint(light,dark))
      rounded([0,.025,0],[.212,.007,.21],.005,([u,d,v])=>at(u,v,d),turn,40,()=>red)
      // Screen-printed condensed lettering, with two rounded counters.
      patch(-.145,-.113,.042,.226,.0335,ink)
      for(const v of [-.113,-.014,.078])patch(-.103,v,.048,.035,.0335,ink)
      for(const [mid,r] of [[-.046,.067],[.0495,.0635]]){
        for(let i=0;i<=10;i++){
          const a=Math.PI*(i/10-.5)
          for(const radius of [r,r-.035]){
            const p=at(-.055+Math.cos(a)*radius,mid+Math.sin(a)*radius,.0335)
            const id=vert(p,n,20,i/10,radius,ink)
            if(i&&radius<r)quad(id-3,id-2,id-1,id)
          }
        }
      }
      patch(.089,-.113,.043,.226,.0335,ink)
      patch(.041,.045,.048,.036,.0335,ink,.032)
      // Worn frame, two slot heads and chips in the baked finish.
      for(const k of [-1,1]){
        patch(-.188,.184*k-.003,.376,.006,.0331,ink)
        patch(.181*k-.009,-.009,.018,.018,.0332,scale(red,.34))
        patch(.181*k-.006,-.006,.012,.012,.034,metal)
        patch(.181*k-.005,-.003,.01,.002,.035,black,.004)
      }
      patch(.109,-.206,.031,.006,.033,metal,.003)
      patch(-.192,.148,.014,.004,.033,metal,.004)
    }
    basementPlate(x+sign*1.278,y,toward)
    basementPlate(sx,room.custom.turn+1.24,[-sign,0,0])

    // A fluted brass escutcheon. Tubes alone leave their ends hollow, so
    // revolve through the rim to a flush milk-glass lens on each button.
    const l=sign*1.093
    const station=lit(x+l,y-.096,F+1.141,toward)
    decorate(l,-.011,.928,.194,.024,.428,tint(station,dark),40)
    rounded([x+l,y-.035,F+1.142],[.091,.013,.207],.009,identity,identity,42,()=>tint(station,[.82,.645,.35]))
    for(const k of [-1,1]){
      screen(l+k*.076,-.049,.949,.004,.385,tint(station,oak))
      screen(l,-.049,1.135+k*.183,.013,.013,metal,43)
      screen(l,-.05,1.14+k*.183,.011,.003,black)
    }
    for(const h of [1.052,1.23]){
      const up=h>1.1
      const ring=(r,R,d,D,c,m)=>{
        for(let i=0;i<=18;i++){
          const a=Math.PI*i/9
          for(let j=0;j<2;j++){
            const t=j?R:r
            const id=vert([x+l+t*Math.cos(a),y-(j?D:d),F+h+t*Math.sin(a)],toward,m,i/18,j,c)
            if(i&&j)quad(id-3,id-2,id-1,id)
          }
        }
      }
      ring(.06,.054,.047,.058,black,40)
      ring(.054,.045,.058,.061,silver,43)
      ring(.045,.037,.061,.059,black,20)
      ring(.037,0,.059,.059,up?amber:tint(station,white),up?113:20)
      for(const k of [-1,1]){
        face([x+l,y-.06,F+h+(up?.008:-.02)],[k*.024,0,up?-.019:.019],[0,0,.012],toward,20,2,black)
      }
    }
    strip(x,y-.143,F+.009,1.74,.458,scale(metal,.64),43)
    for(let j=0;j<8;j++)strip(x,y-.113+j*.043,F+.011,1.55,.007,black,12)
    for(const k of [-1,1]){
      const m=k<0?61:62
      // Colour probes follow the reveal. Material IDs move each leaf,
      // including its folded seams and lower impact protection, as a unit.
      const faceColor=tint(lit(x+k*.33,y-.115,F+1.34,toward),[.516,.514,.454])
      decorate(k*.386,.127,.013,.767,.048,2.171,faceColor,m)
      screen(k*.011,.102,.018,.016,2.15,scale(black,.36),m)
      screen(k*.395,.101,.038,.731,.259,scale(faceColor,.5),m)
      screen(k*.395,.1,.298,.731,.007,scale(faceColor,1.43),m)
      for(const edge of [k*.053,k*.728])screen(edge,.099,.074,.009,.01,black,m)
      decorate(k*.849,.978,.012,.059,1.61,2.293,[.217,.35,.25],40)
    }
    // A sliver of empty, cold-lit cab survives the narrow opening.
    strip(x,y+.203,F+.007,1.738,1.46,metal,44)
    // Square-edged stitched vinyl, a scuffed crash rail, the directory
    // above it and a pressed steel kick plate break up the cab's back wall.
    const frost=[.136,.219,.205],rim=[.085,.106,.102]
    for(let j=-1;j<=1;j++){
      screen(j*.541,1.62,0,.537,2.242,scale(frost,1-.085*Math.abs(j)),40)
      for(let k=0;k<8;k++){
        const u=.541*j+(k-3.5)*.064
        screen(u,1.614,.108,.004,1.902,scale(frost,.74),40)
      }
    }
    screen(0,1.605,.101,1.611,.183,[.131,.153,.149],43)
    screen(0,1.606,.779,1.642,.174,scale(rim,.51),40)
    screen(0,1.602,.834,1.641,.088,rim,43)
    for(const k of [-1,1])decorate(.249*k,1.533,.847,.037,.119,.047,metal,43)
    rod([x-.795,y+1.47,F+.88],[x+.795,y+1.47,F+.88],.031,silver,43,12)
    decorate(0,1.51,.091,1.659,.061,.084,dark,40)
    // An amber seven-segment B1 repeater. The screws catch the cab light.
    screen(-.012,1.601,1.457,.373,.192,scale(silver,.6),43)
    screen(-.012,1.591,1.477,.328,.152,[.008,.01,.009])
    indicator(1.583,1.553,.94,[1.45,.367,.046])
    for(const k of [-1,1])screen(k*.166-.012,1.58,1.552,.008,.008,metal,43)
    screen(0,1.598,2.003,1.44,.221,[.51,.84,.74],21)
    // Close the cab above its light box. The low angle used to show
    // the upstairs wallpaper through a hole above the back wall.
    decorate(0,.898,2.224,1.653,1.478,.055,[.076,.11,.103],40)
    strip(x,y+.164,F+2.222,1.62,1.453,[.179,.285,.255],40)
  }else{
    // A deserted cashier's booth. The tube and fascia use the same
    // registration as the trolley's monitor, enlarged for desk viewing.
    const walnut=[.177,.074,.035],edge=[.391,.272,.116]
    for(const k of [-1,1])decorate(1.015*k,.009,.924,.099,.183,1.306,walnut,29)
    decorate(0,.134,.931,2.27,.759,.078,walnut,29)
    decorate(0,-.251,.932,2.283,.028,.074,edge,29)
    decorate(0,.001,2.153,2.14,.155,.078,walnut,29)
    decorate(0,.71,2.11,2.06,1.21,.089,scale(oak,.45),29)
    // Painted key rack, hooks and punched service tags.
    screen(0,1.34,1.046,2.052,.994,scale(enamel,.57),40)
    for(let i=-5;i<=5;i++)for(let j=0;j<4;j++){
      const u=.152*i,z=1.952-j*.209
      decorate(u,1.302,z,.022,.092,.022,metal,43)
      screen(u,1.262,z+.036,.071,.032,scale(cream,.66),41)
      if((j+3*i)%3===0||i===j)continue
      decorate(u,1.269,z-.097,.011,.014,.104,silver,43)
      screen(u,1.252,z-.147,.048,.083,j%2?edge:scale(cream,.59),41)
    }
    // A shaded desk lamp with a solid pivot and swan neck.
    const shade=[.166,.2,.11],u=-.637
    decorate(u,.036,1.009,.249,.174,.022,dark,40)
    rod([x+u,y+.078,F+1.026],[x+u,y+.078,F+1.429],.015,scale(metal,.55),43)
    rod([x+u,y+.078,F+1.421],[x+u,y-.027,F+1.47],.011,metal,43)
    const lampColor=[1.67,.991,.348]
    for(let i=0;i<14;i++){
      const theta=i*2*Math.PI/14,phi=(i+1)*2*Math.PI/14
      const point=(a,w,h)=>[x+u+w*Math.cos(a),y-.027+w*Math.sin(a),F+h]
      const normal=a=>[.914*Math.cos(a),.914*Math.sin(a),.406]
      const start=vert(point(theta,.131,1.332),normal(theta),46,i/14,0,lampColor)
      vert(point(theta,.068,1.477),normal(theta),46,i/14,1,lampColor)
      vert(point(phi,.131,1.332),normal(phi),46,(i+1)/14,0,lampColor)
      vert(point(phi,.068,1.477),normal(phi),46,(i+1)/14,1,lampColor)
      quad(start,start+1,start+2,start+3)
    }
    rod([x+u,y-.027,F+1.471],[x+u,y-.027,F+1.485],.069,shade,40,14)
    // Cashier's daily log, turned-back sheets and a pencil.
    for(let i=0;i<7;i++)decorate(.599+.004*i,.053,1.009+i*.004,.316,.257,.004,scale(white,.363+i*.052),41)
    rod([x+.506,y-.014,F+1.047],[x+.661,y+.041,F+1.047],.005,oak,29)
    decorate(0,.461,1.009,.452,.368,.043,black,40)
    rounded([x,y+.539,F+1.324],[.341,.251,.279],.019,identity,identity,33,
      n=>scale(cream,.52+.29*n[2]-.16*n[1]))
    face([x-.341,y+.272,F+1.624],[.682,0,0],[0,0,-.589],toward,45,4,scale(white,.81))
    // Angle the phosphor gently behind a thick smoked glass envelope.
    for(let j=0;j<=18;j++)for(let i=0;i<=24;i++){
      let a=i/12-1,b=j/9-1
      const g=Math.max(Math.abs(a),Math.abs(b))/Math.max(.00001,(a**10+b**10)**.1)
      a*=g;b*=g
      const n=[.186*a,-1,.21*b],q=focal.y+.019*a*a+.012*b*b
      const id=vert([x+.266*a,q,focal.z+.187*b],n,63,i/24,j/18,[.498,.823,.732])
      if(i&&j)quad(id-26,id-25,id-1,id)
    }
    for(const k of [-1,1]){
      const l=x+.086+.041*k
      rod([l,y+.27,F+1.115],[l,y+.249,F+1.115],.017,black,40)
    }
    screen(.241,.258,1.103,.013,.011,[.139,1.04,.267],21)
    for(const k of [-1,1]){
      decorate(k*.338,.282,1.034,.009,.031,.587,scale(white,.48),33)
    }
    decorate(0,.282,1.615,.68,.031,.009,scale(white,.52),33)
    // The operator's small microphone, aimed out through the opening.
    decorate(-.401,-.09,1.009,.131,.128,.045,dark,40)
    rod([x-.401,y-.09,F+1.05],[x-.38,y-.021,F+1.246],.007,black,42)
    rod([x-.38,y-.021,F+1.246],[x-.373,y-.047,F+1.27],.021,black,42)
  }
}
