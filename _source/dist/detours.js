import {moving,serviceRoute} from './service-kit.js'
import {fireLanes,buildFireLanes} from './fire-lane.js'
import {planVaults,buildVaults} from './vaults.js'
import {planPlenum,buildPlenum} from './plenum.js'

// A false exit, a pair of forgotten vaulted passages and a half-height
// return air plenum. Local +u always points toward the available room.
// All stops point at built landmarks. Their order matters on the return.
export function planDetour(ctx){
  const {kind,id,entry,sign,r,ri,wall,pillar,node,aim,depth,H,W}=ctx
  if(kind==='undercroft'&&!ctx.profile.original)return planPlenum(ctx)
  const pos=u=>entry+sign*u
  const stop=(type,u,y,v,Y,z)=>stops.push({type,x:pos(u),y,atX:pos(v),atY:Y,z})
  const route=serviceRoute(entry,node)
  const go=(u,y,radius)=>route.via(pos(u),y,radius)
  const part=(u,y,v,Y,z,Z)=>wall(pos(u),y,pos(v),Y,z,Z)
  const lights=[],practicals=[],stops=[]
  const light=(u,y,power,type)=>lights.push([pos(u),y,power,type||(power?'light':'dead')])
  const practical=(u,y,z,power,color,w=.1,h=.1)=>practicals.push([pos(u),y,z,power,...color,w,h])
  const custom={type:kind,sign,lights,practicals,stops,noAuto:true}
  const out=(u,door=2.34)=>({exit:pos(u),door,custom})
  const left=sign*(-W*sign-entry),right=sign*(W*sign-entry)
  if(kind==='shutter'){
    const fork=ri(7,10)*.6,dead=fork+ri(15,18)*.6
    const width=1.21+.28*r(),cross=4.8+.6*ri(0,3)
    const lane=1.22+r()*.21,turn=dead+2.42+r()*.82
    const change=ri(0,2),finish=entry*sign<-6?3.6:[.12,1.18,2.1][change]
    Object.assign(custom,{fork,dead,cross,width,turn,change})
    const lanes=!ctx.profile.original&&fireLanes(ctx,custom,route,{left,right,finish,lane})
    if(!lanes){
      part(-width-.34,.38,-width,dead+.47)
      part(width,.38,width+.38,fork-1.21)
      part(width,fork+1.23,width+.38,dead+.47)
      part(-width,dead,width,dead+.43)
      part(width+.38,fork-1.63,cross+lane+.34,fork-1.21)
      part(width+.38,fork+1.23,cross-lane,fork+1.6)
      part(cross-lane-.41,fork+1.6,cross-lane,turn-1.35)
      part(cross+lane,fork-1.21,cross+lane+.39,turn+1.56)
      part(finish+1.28,turn+1.26,cross+lane,turn+1.67)
      part(finish-1.57,dead+.47,finish-1.17,depth-.22)
      part(finish+1.28,turn+1.67,finish+1.67,depth-3.63)
      part(finish+2.03,depth-2.67,finish+5.25,depth-2.09)
    }
    // Keep alternating approaches on different sides of the carpet seam.
    // The operator does not trace the same camera track in reverse.
    // On a return visit the operator often recognizes the padlock
    // through the zoom and takes the other route at the first junction.
    custom.recognized=id>12&&r()<.78
    const separate=lanes&&lanes.enter()
    if(!separate)go(-.08,2.37)
    if(custom.recognized){
      go(.025,fork,1.02)
      stop('recognize',0,fork-.84,0,dead-.21,1.13)
    }else{
      if(!separate)go(-.15,fork)
      go(-.14,dead-3.8)
      go(-.1,dead-1.36,.22)
      go(.019,dead-1.024,.117)
      go(.203,dead-1.286,.151)
      go(.206,dead-3.8)
      go(.18,fork,1.09)
      stop('barred',.019,dead-1.04,.045,dead-.192,1.103)
      stop('junction',.18,fork+.46,cross-.18,fork,1.5)
    }
    if(lanes)lanes.leave()
    else{
      go(cross,fork,1.39)
      go(cross+.04,(fork+turn)*.5)
      go(cross-.14,turn,1.29)
      go(finish,turn,1.14)
      go(finish,depth-2.4)
    }
    aim(pos(cross),fork)
    light(0,2.1,.64)
    light(-.03,fork+.3,.56)
    light(0,fork+4.5,0)
    light(0,dead-2.1,.24)
    light(cross*.5,fork,0,'vent')
    if(!lanes){
      light(cross,fork+5.11,.61)
      light(cross,turn-2.1,.91)
      light((cross+finish)/2,turn-.09,.52)
      light(finish,(turn+depth)*.5,.87)
    }
    light(finish,depth-1.61,.62)
    practical(0,dead-.263,2.37,.154,[1.84,.216,.043],.32,.052)
    practical(.02,dead-1.03,2.48,.29,[1.3,1.07,.6],.39,.15)
    practical(cross+.71,fork,1.991,.38,[.56,.928,1.31],.07,.31)
    custom.lampU=cross+lane
    return out(finish,2.14)
  }
  if(kind==='arcade'){
    const bank=ri(3,5),turn=4.82+bank*1.51,back=2.53+.42*r()
    const mid=3.12+r()*.43,end=mid+3.18+r()*.38,aisle=mid-.22
    const first=turn+2.11,far=depth-2.426,rows=ri(3,4)
    const bays=Array.from({length:rows},(_,i)=>first+i*(far-first-3.41)/(rows-1))
    const half=1.345+.083*r(),skew=ri(0,3),start=turn-bank*1.51-1.42
    Object.assign(custom,{bank,start,turn,mid,end,aisle,back,bays,half,far,skew,stock:ri(1,32767)})
    if(!ctx.profile.original)return planVaults(ctx,custom,route,{left,right})
    // The proud steel lips and boxes stop a hand well before the backing
    // wall. Both rows reduce the clear width by approximately 43 cm.
    custom.walkBlocks=[-1.339,mid-1.119].map(u=>{
      const a=pos(u),b=pos(u+.435)
      return {x:Math.min(a,b),X:Math.max(a,b),y:start,Y:start+bank*1.51,z:0,Z:2.18}
    })
    part(-1.69,.2,-1.35,first-.41)
    part(1.11,.3,mid-1.13,turn-1.42)
    part(-1.35,turn+1.44,mid+1.23,turn+1.74)
    part(mid+1.13,back+1.19,end-1.16,turn+1.44)
    part(mid-1.13,back-1.52,end+1.56,back-1.18)
    part(end+1.17,back-1.18,end+1.51,first-.4)
    // The two aisles share a pier. Exclude rectangular fixtures from the
    // plaster spans. Their curved profile and reveal are built below.
    for(const y of bays){
      part(aisle-half-.49,y,aisle-half,y+.38)
      part(aisle+half,y,end-half,y+.38)
      part(end+half,y,end+half+.49,y+.38)
      for(const u of [aisle,end])part(u-half,y,u+half,y+.38,2.508,H)
    }
    part(end-half-.08,far,end+half+.62,far+.27)
    part(end+half+.62,far-1.87,right,far-1.55)
    part(left,far-1.51,aisle-half-.49,far-1.13)
    for(const u of [aisle-half-1.83,end+half+1.86]){
      if(u<left+.58||u>right-.58)continue
      for(const y of bays)pillar(pos(u),y+.21,.69,1.16)
    }
    go(0,start-.8)
    go(-.079,turn,.99)
    go(mid,turn,1.17)
    go(mid,back,1.12)
    go(end,back,1.03)
    go(end+.084,turn+1.19)
    go(end-.082,first+1.1)
    go(end,far-1.438,1.12)
    go(aisle,far-1.438,1.04)
    go(aisle,depth-1.633)
    stop('arch',end+.065,first-.906,end,far-.13,1.824)
    aim(pos(end),far)
    light(0,1.54,.56)
    light(0,(turn+start)*.5,.72)
    light(1.65,turn,.34)
    light(mid,turn-3.88,.41)
    light(mid,back,.58)
    light(end,back+.56,.61)
    light(end,(back+first)*.5,.32)
    light(end,first-1.23,0)
    for(let i=1;i<rows;i++){
      const y=(bays[i]+bays[i-1])*.5+.17
      light(end,y,i%2?1.06:.13)
      light(aisle,y,i%2?.28:.876)
      if(left<-1.8)light(-.46,y,.218)
      if(right>end+3.32)light(end+3.23,y,.223)
    }
    light(end,far-1.41,.63)
    light(aisle,depth-1.49,.89)
    practical(end,far-.31,1.873,.253,[1.32,.83,.5],.29,.17)
    return out(aisle)
  }
  // The return air chamber. A low approach opens onto a grid of piers.
  // The fan is audible through the throat. A long duct blocks the route
  // beyond it and a run of red service pipe hooks around the far side.
  const ceiling={y:5.09+r()*.41,Y:7.78+r()*.51,z:1.55+r()*.1}
  const Y=14.32+.52*r(),pitch=3.54+.285*r(),bend=ri(0,1)
  const near=9.18,first=Y-1.8,deep=Y+5.46,tail=Y+9.28
  const low=2.241+r()*.112
  const finish=entry*sign<-6.32?pitch:bend?0:pitch
  Object.assign(custom,{ceiling,Y,pitch,low,finish,bend,near,deep,tail})
  part(-1.327,.17,-1.122,ceiling.Y+.31)
  part(1.122,.17,1.327,ceiling.Y+.31)
  part(-1.122,ceiling.y,1.122,ceiling.Y,ceiling.z,H)
  part(-1.33,Y,pitch+1.51,Y+.54)
  part(-1.61,Y-.31,-1.33,deep)
  part(-1.33,deep-.24,pitch-.92,deep+.08)
  part(pitch-1.42,Y+2.596,pitch-.92,deep-.24)
  part(pitch+1.93,Y+.54,pitch+2.43,Y+2.98)
  part(pitch+1.62,tail-1.68,right,tail-1.18)
  part(-1.65,tail-1.7,-1.17,depth-.25)
  const piers=[]
  for(let i=-6;i<=6;i++){
    const u=pitch*(i+.5)
    if(u<left+.58||u>right-.58)continue
    for(const y of [near+.74,Y-.79,Y+2.25,deep+.59,tail+.57]){
      const size=.441+.174*r()
      if((i===0||i===-1)&&y<deep-.01)continue
      if(i===1&&y>near+.75&&y<tail)continue
      piers.push([u,y,size]);pillar(pos(u),y,size)
    }
  }
  go(0,3.55)
  go(.041,ceiling.Y+.41)
  go(-.05,first,.93)
  go(pitch*1.994,first,1.42)
  go(pitch*2.013,Y+2.16)
  go(pitch*2,deep-.87,1.012)
  go(pitch,deep-.87,.993)
  go(pitch,tail+.88,1.275)
  if(finish!==pitch)go(finish,tail+.88,1.27)
  go(finish,depth-1.59)
  stop('crush',0,ceiling.y-1.58,0,ceiling.y+.03,ceiling.z+.037)
  stop('machine',-.037,first-.22,.026,Y-.18,1.191)
  aim(pos(0),Y-.21)
  custom.piers=piers
  light(0,2.12,.61)
  light(0,depth-1.736,.413)
  light(finish,depth-2.13,.74)
  practical(0,ceiling.y-.61,2.147,.204,[1.26,.904,.545])
  practical(0,Y-.62,1.04,.187,[1.76,.45,.146],.57,.14)
  custom.tubes=[]
  for(const [u,y,power] of [[-.04,near+.75,.41],[pitch-.32,first-.81,.29],[pitch*2,first,.61],[pitch*2,Y+2,.16],[pitch*1.66,deep-.71,.51],[pitch,tail-.79,.31],[0,tail+.85,.38],[0,deep+1.93,.11],[-pitch,Y+.12,.26],[-pitch*2,deep-.31,.22],[pitch*3,deep+.67,.21]]){
    if(u<left+.84||u>right-.84)continue
    custom.tubes.push([u,y,power])
    practical(u,y,low-.082,power,[.81,1.016,1.237],.443,.075)
  }
  return out(finish,2.23)
}


// Custom trim and practical lamps share the same light probes as the
// architecture. Geometry uses the floor-plan coordinates, even when mirrored.
export function buildDetour(room,api){
  const {face,box,tube,vert,quad,light,rounded}=api
  const c=room.custom,{sign}=c,up=[0,0,1],front=[0,-1,0],down=[0,0,-1]
  const at=(u,y,z)=>[(c.axis??room.entry)+u*sign,y,z],rot=([x,y,z])=>[x*sign,y,z]
  const dim=(rgb,f)=>rgb.map(k=>k*f)
  const iron=[.064,.06,.044],olive=[.216,.25,.192],nickel=[.37,.362,.329]
  const charcoal=[.017,.014,.01],brick=[.429,.088,.038],tan=[.52,.401,.236],enamel=[.78,.753,.62]
  function paint(u,y,z,n,pigment,m){
    if(m===21||m===47)return pigment
    const l=light(...at(u,y,z),rot(n))
    return pigment.map((v,k)=>v*(.123+Math.min(1.23,l[k])*.97))
  }
  function block(u,y,z,a,b,h,col,m=20,r=0){
    if(r>0){
      rounded([u,y,z],[a*.5,b*.5,h*.5],r,p=>at(...p),rot,m,
        (n,p)=>paint(...p,n,col,m))
      return
    }
    const [x]=at(u,y,z)
    box(x-a*.5,y-b*.5,z-h*.5,x+a*.5,y+b*.5,z+h*.5,m,8,paint(u,y,z,front,col,m))
  }
  function rod(a,b,d,col,m=20,n=9){
    const l=paint(...a,up,col,m)
    tube(at(...a),at(...b),d,m,l,n)
  }
  function ring(u,y,z,R,r,col,m=20,N=32){
    let prev
    for(let i=0;i<=N;i++){
      const a=i*Math.PI*2/N,q=[u+R*Math.cos(a),y,z+R*Math.sin(a)]
      if(prev)rod(prev,q,r,col,m,6)
      prev=q
    }
  }
  function panel(u,y,z,w,h,col,m=20){
    face(at(u-sign*w/2,y,z-h/2),[w,0,0],[0,0,h],front,m,4,paint(u,y,z,front,col,m))
  }
  function contact(u,y,w,d){
    face(at(u-sign*w*.5,y-d*.5,.002),[w,0,0],[0,d,0],up,15,4,iron)
  }
  if(room.kind==='shutter'){
    const {dead:D,lampU:L,fork:F}=c
    if(c.lanes)buildFireLanes(room,api)
    // A panic bar on the wrong side of two fire doors. A hasp bridges the
    // leaves and a second steel rail has been bolted through the jambs.
    contact(0,D-.01,2.7,.67)
    block(0,D-.047,1.08,1.974,.121,2.16,charcoal)
    block(0,D-.074,.013,1.953,.186,.025,nickel,43)
    block(0,D-.102,2.16,2.06,.124,.092,olive,42,.009)
    for(const s of [-1,1]){
      const u=s*.46
      block(s*.958,D-.093,1.081,.084,.144,2.16,olive,42,.008)
      block(u,D-.12,1.071,.91,.066,2.093,dim(olive,1.12),42,.009)
      block(u,D-.157,.176,.832,.012,.27,dim(nickel,.68),43)
      for(const x of [-.38,.38])for(const z of [.074,.288])
        rod([u+x,D-.16,z],[u+x,D-.164,z],.007,nickel,11)
      for(const z of [.21,1.01,1.906]){
        rod([s*.916,D-.163,z],[s*.916,D-.163,z+.116],.011,iron,43)
        block(s*.889,D-.156,z+.058,.041,.008,.089,nickel,43)
      }
      block(u,D-.158,1.616,.342,.019,.544,charcoal)
      panel(u,D-.169,1.618,.308,.507,[.036,.073,.065],32)
      for(let j=-5;j<=5;j++)
        panel(u+j*.026,D-.171,1.618,.0016,.492,nickel,43)
      for(let j=-9;j<=9;j++)
        panel(u,D-.172,1.618+j*.026,.295,.0016,nickel,43)
      for(const q of [-1,1]){
        block(u+.166*q,D-.174,1.618,.018,.025,.541,olive,42)
        block(u,D-.174,1.618+.264*q,.318,.025,.016,olive,42)
        block(u+.354*q,D-.188,.914,.104,.078,.115,iron,40,.009)
      }
      block(u,D-.223,.912,.631,.038,.071,nickel,43,.008)
      block(u,D-.245,.912,.564,.009,.038,dim(brick,.48),42)
      block(u+.256*s,D-.185,2.023,.284,.064,.076,olive,42,.008)
      rod([u+.22*s,D-.203,2.071],[u,D-.235,2.121],.008,iron,43)
      rod([u,D-.235,2.121],[u-.113*s,D-.181,2.168],.008,iron,43)
    }
    block(0,D-.184,1.11,2.211,.045,.081,brick,42,.006)
    for(const s of [-1,1]){
      block(s*1.028,D-.178,1.11,.106,.114,.169,iron,43)
      for(const z of [1.052,1.171])
        rod([s*1.028,D-.234,z],[s*1.028,D-.25,z],.014,nickel,43,6)
      block(s*.088,D-.211,1.111,.148,.019,.057,nickel,43)
      for(const x of [.06,.135])rod([s*x,D-.212,1.11],[s*x,D-.229,1.11],.008,iron,11,6)
    }
    block(0,D-.217,1.111,.044,.089,.033,iron,43)
    ring(0,D-.249,1.091,.028,.0056,nickel,54,14)
    block(0,D-.252,1.054,.076,.031,.067,tan,55,.005)
    block(0,D-.269,1.052,.052,.002,.033,dim(tan,.53),54)
    for(const s of [-1,1])block(s*.029,D-.269,1.068,.004,.002,.022,nickel,54)
    block(0,D-.27,1.047,.005,.003,.012,iron,54)
    // The red letters are strokes behind a smoked bezel. Stroke positions
    // stay in world X so the exit sign reads from either mirrored layout.
    block(0,D-.091,2.398,.687,.157,.259,iron,40,.01)
    panel(0,D-.172,2.397,.634,.212,[.181,.021,.009],21)
    const letters=[
      [[0,0,0,6],[0,6,4,6],[0,3,3.55,3],[0,0,4,0]],
      [[0,6,4,0],[0,0,4,6]], [[2,0,2,6]],
      [[0,6,4,6],[2,6,2,0]]]
    for(let j=0;j<4;j++)for(const [x,z,X,Z] of letters[j]){
      const point=(x,z)=>[sign*((j-1.5)*.136+(x-2)*.024),D-.177,2.394+(z-3)*.024]
      rod(point(x,z),point(X,Z),.012,[3.46,.079,.023],21,8)
    }
    rod([0,D-.036,2.5],[0,D-.036,2.749],.012,iron,43)
    // A cold fitting is visible from the junction on the return walk.
    block(L-.046,F,1.947,.087,.772,.189,iron,40,.011)
    for(const h of [1.91,1.986])
      rod([L-.109,F-.328,h],[L-.109,F+.328,h],.026,[.84,1.931,2.81],21,14)
    for(const s of [-1,1])block(L-.094,F+s*.335,1.947,.117,.053,.132,olive,42)
    rod([L-.047,F,2.022],[L-.047,F,2.746],.012,iron,43)
    return
  }
  if(room.kind==='arcade'){
    const {bank,start,mid,end,aisle,bays,half,far,skew}=c
    if(c.gallery)buildVaults(room,api)
    let seed=c.stock
    function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
    // Open shelving reduces the usable aisle by 40 cm. The two
    // continuous rows stop at the cross-passage and never seal an exit.
    for(const [u,S] of c.shelves||[[-1.339,1],[mid-1.119,1]]){
      const U=u+S*.198
      for(let j=0;j<bank;j++){
        const Y=start+1.51*(j+.5)
        for(const v of [-.725,.725]){
          block(U,Y+v,1.083,.419,.03,2.139,olive,42)
          block(U+S*.199,Y+v,1.083,.038,.057,2.17,iron,43)
        }
        for(let l=0;l<=5;l++){
          const h=.116+l*.398
          block(U,Y,h,.415,1.429,.024,olive,42)
          block(U+S*.213,Y,h-.014,.019,1.411,.038,iron,43)
          if(l===5||random()<.121)continue
          for(let m=-1;m<=1;m++){
            if(random()<.18)continue
            const v=Y+.453*m+(random()-.5)*.045,height=.241+random()*.071
            const d=.321+.054*random(),x=U+S*.031*random()
            const paper=dim(random()<.68?tan:enamel,.64+random()*.53)
            block(x,v,h+.013+height*.5,d,.407,height,paper,30)
            block(x,v,h+height-.009,d+.013,.416,.058,dim(paper,.82),30)
            block(x+S*(d*.5+.002),v,h+height*.49,.004,.119,.036,iron)
            if(random()<.74){
              block(x+S*(d*.5+.003),v,h+.066,.004,.208,.052,enamel)
              block(x+S*(d*.5+.006),v-.015,h+.069,.002,.116,.005,iron)
            }
          }
        }
        contact(U+S*.154,Y,.569,1.652)
      }
    }
    // Segmental plaster vaults. Give the front, back and underside
    // different normals, and inset the returns behind a dark timber bead.
    function arch(u,Y,w=half,h=1.578,t=.937,lean=0){
      const n=c.gallery?(w<.8?12:21):30
      const span=(cos,sin)=>u+w*cos+lean*sin*sin
      for(const row of [-1,0,1]){
        let a,b
        for(let j=0;j<=n;j++){
          const theta=j*Math.PI/n,cos=Math.cos(theta),sin=Math.sin(theta)
          const U=span(cos,sin),z=h+t*sin
          const x=at(U,0,0)[0],normal=row?[0,row,0]:[-sign*t*cos,0,(-w+2*lean*cos)*sin]
          const L=Math.hypot(...normal),norm=dim(normal,1/L)
          const y=row>0?Y+.379:Y+.001
          const X=row?y:Y+.379,Z=row?(c.gallery?h+t+.002:2.517):z
          const k=vert([x,y,z],norm,0,x,z,light(x,y,z,norm))
          const K=vert([x,X,Z],norm,0,x,Z,light(x,X,Z,norm))
          if(j)quad(a,k,b,K)
          if(j&&row){
            const q=(j-1)*Math.PI/n,v=row<0?Y-.018:Y+.398
            rod([span(Math.cos(q),Math.sin(q)),v,h+t*Math.sin(q)],[U,v,z],.031,dim(tan,.68),29,7)
          }
          a=k;b=K
        }
      }
      for(const side of [-1,1]){
        const v=u+side*w
        block(v,Y+.19,h-.018,.135,.496,.087,dim(tan,.74),29)
        block(v,Y+.19,h-.089,.117,.448,.056,tan,29)
        for(const y of [Y-.018,Y+.398])rod([v,y,.12],[v,y,h],.031,dim(tan,.68),29,7)
      }
    }
    if(c.arches)for(const opening of c.arches)arch(...opening)
    else for(const y of bays)for(const u of [aisle,end])arch(u,y)
    // A station clock is fixed to a wall with no door. The second row
    // of arches reveals the true turn as the operator walks underneath.
    const z=1.824,y=far-.082
    rod([end,far,z],[end,y,z],.407,iron,40,48)
    ring(end,y,z,.401,.026,nickel,43,48)
    // Filled clock face behind the minute indices.
    const cap=(u,v)=>vert(at(u,y-.004,v),front,20,.5,.5,[.728,.678,.416])
    let centre=cap(end,z),last
    for(let i=0;i<=60;i++){
      const a=i*Math.PI/30,point=(r,d=.01)=>[end+sign*r*Math.sin(a),y-d,z+r*Math.cos(a)]
      const [x,,h]=point(.395),index=cap(x,h)
      if(i)quad(centre,last,index,index)
      if(i<60)rod(point(.347),point(i%5?.327:.289),i%5?.0029:.008,iron,40,6)
      last=index
    }
    for(const [a,R,d] of [[-.723,.25,.016],[4.916+skew*.11,.302,.009]]){
      const hand=()=>rod([end,y-.023,z],[end+sign*R*Math.sin(a),y-.023,z+R*Math.cos(a)],d,charcoal,40)
      if(c.rewind)moving({api},5,hand,c.rewind*(R>.3?1:1/12))
      else hand()
    }
    rod([end,y-.028,z],[end,y-.044,z],.027,brick,42,16)
    return
  }
  const {ceiling:C,low,Y,pitch,tail,near}=c
  const blue=[.39,.721,.829],z=1.191
  // The squeeze is the visible underside of a boxed steel duct.
  const forward=C.y-.017
  panel(0,forward,(C.z+2.748)*.5,2.218,2.751-C.z,dim(olive,1.135),42)
  for(const s of [-1,1]){
    block(s*1.058,forward-.022,2.123,.067,.039,1.032,nickel,43)
    rod([s*1.059,forward-.04,C.z+.12],[0,forward-.042,2.157],.013,nickel,43)
    rod([s*1.059,forward-.04,2.651],[0,forward-.042,2.157],.013,nickel,43)
    for(let i=0;i<6;i++)rod([s*1.059,forward-.03,C.z+.125+i*.177],[s*1.059,forward-.054,C.z+.125+i*.177],.009,iron,43,6)
  }
  block(0,forward-.046,C.z+.046,2.212,.1,.102,iron,43,.013)
  for(let i=-6;i<=6;i++)
    rod([i*.16-.045,forward-.109,C.z+.022],[i*.16+.018,forward-.109,C.z+.077],.022,tan,42,6)
  for(let i=0;i<4;i++){
    const y=C.y+(C.Y-C.y)*i/3
    block(0,y,C.z-.011,2.23,.047,.021,nickel,43)
  }
  rod([-.44,C.y-.715,2.196],[.44,C.y-.715,2.196],.031,[1.34,.91,.449],21,16)
  for(const s of [-1,1]){
    rod([s*.435,C.y-.715,2.196],[s*.435,C.y-.715,2.738],.013,iron,43)
    block(s*.435,C.y-.715,2.196,.043,.085,.081,nickel,43)
  }
  // The low return chamber extends beyond either side of the light.
  const A=near-.59,B=tail+1.6
  face([-12,A,low],[24,0,0],[0,B-A,0],down,2,.30)
  for(const y of [A,B]){
    face([-12,y,low],[24,0,0],[0,0,2.76-low],[0,y===A?-1:1,0],0,.31)
  }
  for(const [u,y,w,d=w] of c.piers){
    block(u,y,.334,w+.034,d+.034,.433,dim(olive,.83),42)
    block(u,y,.545,w+.042,d+.042,.049,c.order?.paint||brick,42)
    block(u,y,low-.088,w+.156,d+.156,.175,dim(nickel,.72),43)
  }
  for(const [u,y,power,tone] of c.tubes){
    block(u,y,low-.022,1.076,.164,.044,iron,43)
    const col=dim(tone||[.81,1.106,1.26],power*3.94)
    rod([u-.504,y,low-.068],[u+.504,y,low-.068],.022,col,21,14)
    for(const s of [-1,1])block(u+.5*s,y,low-.056,.031,.083,.061,olive,42)
  }
  // A slow five-vane extractor sits behind a physical welded wire cage.
  block(0,Y-.051,z,1.75,.113,1.79,olive,42,.038)
  block(0,Y-.11,z,1.644,.068,1.649,charcoal,40,.023)
  panel(0,Y-.151,z,1.584,1.584,[1.544,.532,.096],47)
  ring(0,Y-.181,z,.772,.049,nickel,43,52)
  ring(0,Y-.197,z,.708,.012,iron,43,48)
  for(let i=1;i<=5;i++)ring(0,Y-.227,z,.124*i,.006,iron,43,36)
  rod([0,Y-.156,z],[0,Y-.241,z],.157,iron,43,32)
  rod([0,Y-.23,z],[0,Y-.257,z],.104,olive,42,22)
  for(let i=0;i<24;i++){
    const theta=Math.PI*i/12
    const point=(R,y)=>[Math.cos(theta)*R,Y-y,z+Math.sin(theta)*R]
    rod(point(.1,.245),point(.751,.216),i%3?.004:.009,iron,43,6)
    if(i%2===0)rod(point(.79,.217),point(.79,.246),.016,iron,43,6)
  }
  for(const s of [-1,1])for(const t of [-1,1]){
    rod([s*.795,Y-.112,z+t*.801],[s*.795,Y-.149,z+t*.801],.015,nickel,43,6)
  }
  if(c.mouth){
    contact(0,Y-.01,2.88,.75)
    buildPlenum(room,api)
    return
  }
  // Hanging service lines jog around the centre of the plenum.
  for(const k of [0,1]){
    const h=low-.153-k*.113,U=pitch+1.63-k*.21
    const R=k?.047:.079,color=k?nickel:dim(brick,.68)
    let line=[[-1.28,Y-.326,h],[U-.31,Y-.326,h]]
    for(let i=1;i<=8;i++){
      const theta=Math.PI*.5*(i/8-1)
      line.push([U-.31+.31*Math.cos(theta),Y-.016+.31*Math.sin(theta),h])
    }
    // Return along the outside surface of the raised duct.
    line.push([U,Y+.217,h],[U+.186,Y+.649,h],[U+.217,Y+3.478,h],[U+.217,tail-1.071,h])
    for(let j=1;j<line.length;j++)rod(line[j-1],line[j],R,color,k?43:42,15)
    for(let j=1;j<=6;j++){
      const y=Y+j*1.212+.156
      const x=U+.217
      rod([x,y-.041,h],[x,y+.041,h],R+.014,iron,43,14)
      rod([x,y,h],[x,y,low],.012,iron,43,7)
    }
  }
  contact(0,Y-.01,2.88,.75)
  const t=pitch-.691
  for(const z of [.48,.91,1.34]){
    block(t,Y-.073,z,1.953,.146,.414,iron,43)
    for(let i=0;i<9;i++){
      const h=z-.158+i*.038
      face(at(t-sign*.941,Y-.195,h),[1.882,0,0],[0,.048,.028],[0,-.504,.864],42,4,dim(blue,.146))
    }
    for(const x of [-.608,0,.608])block(t+x,Y-.19,z,.023,.037,.396,olive,43)
  }
}

