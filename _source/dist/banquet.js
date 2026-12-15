import {banquetFloor} from './banquet-layout.js'
import {functionFittings,serviceMotion} from './banquet-stage.js'

// Delayed service. The buffet and the table layout share one local survey.
// Positive x is the service lift. Mirror this axis only at the API boundary,
// keeping the same shutter, trolley and covered-course timings either way.
const pi=Math.PI,tau=2*pi
const up=[0,0,1],down=[0,0,-1],front=[0,-1,0],back=[0,1,0]
const both=[-1,1]
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t))
const pulse=(t,a,b,d)=>smooth((t-a)/d)*smooth((b-t)/d)
const fade=(x,y,t)=>x+(y-x)*t
const tint=(c,m)=>c.map(x=>x*m)
const unit=([x,y,z])=>{const k=Math.hypot(x,y,z)||1;return [x/k,y/k,z/k]}
const ink=[.019,.015,.011],bone=[.792,.739,.607],tea=[.193,.046,.008]
const walnut=[.171,.065,.028],brass=[.498,.276,.067],silver=[.501,.529,.517]
const leaf=[.031,.127,.097],wine=[.239,.024,.021],honey=[.497,.256,.068]
function stream(n){
  return ()=>{
    n=(Math.imul(n^(n>>>16),0x7feb352d)+0x9e3779b9)>>>0
    return ((n^(n>>>13))>>>0)/4294967296
  }
}
// The number is a property of the reservation. An adjoining reception
// will carry it onto the duplicate keys and guest-room doors.
export function serviceNumber(seed,id){
  const n=stream(Math.imul(seed+31,0x1b873593)^Math.imul(id+17,0x114329))()
  return seed===2592?307:[307,418,1124,409,1226][Math.floor(n*5)]
}
export const serviceTimes={
  // Hold time, tail distance and offset on the shared encounter clock.
  breakfast:[5.2,1.08,0],serviceLift:[8.51,.94,100],
  foldingRoom:[6.72,1.16,200],coveredCourse:[7.07,1.69,300]
}

export function planBanquet(ctx){
  const {id,seed,entry,sign,node,aim,wall,depth,profile}=ctx
  const key=profile.seed??(seed^Math.imul(8967,id))
  const dice=stream(key^0x6753ac91),district=stream((profile.family??seed)^0x4abde07)
  const {density,ornament,consistency,weirdness}=profile
  const choose=a=>a[Math.floor(dice()*a.length)]
  const colour=Math.floor((dice()<consistency?district():dice())*4)
  const accent=[leaf,wine,[.052,.084,.144],[.281,.112,.033]][colour]
  const entryU=entry*sign,originalOpening=clamp(entryU,-5.75,5.75)
  const exitU=(dice()-.5)*3.154
  const c={type:'banquet',noAuto:true,sign,key,accent,colour,opening:originalOpening,entryU,exitU,
    entryLeft:Math.min(entryU,originalOpening)-2.08,entryRight:Math.max(entryU,originalOpening)+2.08,
    finish:choose([0,1,2]),crystal:dice()<.41+.439*ornament,
    hours:choose(['07.00 - 10.00','06.30 - 09.30','06.00 - 11.00']),
    roomNumber:serviceNumber(seed,id),
    coverCount:48,doublePlaces:density>.642,
    repeat:weirdness>.783,
    urn:{x:-.985*sign,y:13.58,z:1.28},fan:{x:7.92*sign,y:24.11,z:2.41},
    planes:[],lamps:[],sconces:[],occluders:[],practicals:[],lights:[],stops:[],rounds:[]}
  banquetFloor(ctx,c)
  const {opening,outer,tiers,courseRoute,port=0}=c
  c.parquet=profile.material==='wood'||profile.material==='auto'&&c.finish===2
  c.plain=profile.material==='paint'?1:profile.material==='yellow'?2:0
  const move=(u,y,radius)=>node(sign*u,y,radius)
  const stop=(type,u,y,x,Y,z)=>{
    c.stops.push({type,x:sign*u,y,atX:sign*x,atY:Y,z,sign})
    aim(sign*x,Y)
  }
  const obstruction=(x,y,w,d,z,Z,a=0)=>c.occluders.push([{x:x*sign,y,a:a*sign},w,d,z,Z])
  const glow=(x,y,z,strength,tone=[1.29,.908,.544],w=.173,h=.173)=>{
    c.practicals.push([x*sign,y,z,strength,...tone,w,h])
  }
  function lamp(kind,x,y,z,energy,tone,w=.224){
    c.lamps.push({kind,x,y,z,energy})
    if(energy>0)glow(x,y,z,energy,tone,w,w)
  }
  // Facing the room, the finished side is to the left of the segment.
  // Reserve shallow collision strips just behind the paper or glass.
  function run(x,y,X,Y,z,Z,kind='panel'){
    const dx=X-x,dy=Y-y,w=Math.hypot(dx,dy)
    if(w<.002||Z<=z)return
    c.planes.push({x,y,X,Y,z,Z,kind})
    const parts=dx*dy?Math.ceil(w/.613):1
    const px=.119*dy/w,py=-.119*dx/w
    for(let i=0;i<parts;i++){
      const a=i/parts,b=(i+1)/parts
      const x0=fade(x,X,a),x1=fade(x,X,b),y0=fade(y,Y,a),y1=fade(y,Y,b)
      wall(sign*(Math.min(x0,x1)+Math.min(0,px)),Math.min(y0,y1)+Math.min(0,py),
        sign*(Math.max(x0,x1)+Math.max(0,px)),Math.max(y0,y1)+Math.max(0,py),z,Z)
    }
  }
  function portal(x,X,y,u,r,h,H,dir=1,kind='panel'){
    const span=(a,b,z=0)=>run(dir>0?a:b,y,dir>0?b:a,y,z,H,kind)
    span(x,u-r);span(u+r,X);span(u-r,u+r,h)
  }
  const a=c.entryLeft,b=c.entryRight
  portal(a,b,.012,entryU,1.17,2.24,2.822)
  run(a,6.4,a,0,0,2.822)
  run(b,0,b,6.4,0,2.822)
  portal(a,b,6.263,opening,1.327,2.319,2.822,-1)
  const boundary=outer||[[7.42,6.4],[11.84,10.82],[11.84,23.98],[7.42,28.4],
    [-7.42,28.4],[-11.84,23.98],[-11.84,10.82],[-7.42,6.4]]
  const north=boundary[0][0],south=boundary[boundary.length/2-1][0]
  portal(-north,north,6.4,opening,1.327,2.319,4.213)
  // Lay out all the glazing before the lantern and its roof trusses.
  for(let i=1;i<boundary.length;i++){
    const [x,y]=boundary[i-1],[X,Y]=boundary[i]
    if(y!==Y)run(x,y,X,Y,0,4.213,'window')
  }
  portal(-south,south,28.4,port,1.733,2.677,4.213,-1)
  // The stainless service car occupies a real recess in the coat-room
  // wall. Neither the doors nor the trolley seal the view into the shaft.
  run(5.96,19.05,5.96,20.671,0,3.368,'lift')
  run(5.96,22.529,5.96,24.11,0,3.368,'lift')
  run(5.96,20.671,5.96,22.529,2.197,3.368,'lift')
  run(9.24,19.05,5.96,19.05,0,3.368,'lift')
  run(5.96,24.11,9.24,24.11,0,3.368,'lift')
  run(9.24,20.671,9.24,22.529,0,2.21,'car')
  run(5.96,20.671,9.24,20.671,0,2.21,'car')
  run(9.24,22.529,5.96,22.529,0,2.21,'car')
  // An unoccupied passage gives the opening screen room to fold.
  portal(-3.78,3.78,28.52,port,1.733,2.677,3.294)
  run(-3.78,34.6,-3.78,28.52,0,3.294)
  run(3.78,28.52,3.78,34.6,0,3.294)
  portal(-3.78,3.78,34.514,0,3.36,3.109,3.294,-1)
  portal(-13.54,13.54,34.755,0,3.36,3.109,7.417)
  run(-13.54,59.2,-13.54,34.755,0,7.417,'clerestory')
  run(13.54,34.755,13.54,59.2,0,7.417,'clerestory')
  portal(-13.54,13.54,59.2,exitU,1.183,2.489,7.417,-1)
  const l=exitU-1.534,r=exitU+1.534
  portal(l,r,59.324,exitU,1.183,2.489,2.76)
  run(l,depth,l,59.324,0,2.76)
  run(r,59.324,r,depth,0,2.76)
  portal(l,r,depth-.214,exitU,1.134,2.316,2.76,-1)
  // The hot plate, a near end of the banquet and the chafing dishes
  // have independent occluders. Light still reaches an open aisle.
  obstruction(0,13.946,4.91,1.391,.039,.918)
  obstruction(-8.14,22.31,1.31,4.774,.12,.941)
  const small=stream(key^0xe7497651)
  for(const sy of both){
    for(const base of [11.7,15.46,19.24,23.04]){
      if(sy===1&&base>17||sy<0&&base>20||small()>.56+.493*density)continue
      if(outer&&(base>17||c.rounds.length>=3&&density<.789))continue
      const near=sy<0&&c.sideAisle
      const radius=near?.635+.046*small():.744+.111*small()
      const u=sy*(near?8.703+.081*small():(outer?7.891:7.54)+.568*small())
      const y=outer?base+(base>14?.615:.196)+.449*(small()-.5):base
      c.rounds.push({x:u,y,radius,phase:small()*pi,chairs:3+Math.floor(1.43*density+small())})
      if(near)c.walkBlocks.push({x:u*sign-1.276,y:y-1.276,X:u*sign+1.276,Y:y+1.276,z:0,Z:1.027})
      obstruction(u,y,radius*1.72,radius*1.72,.19,.757)
    }
    for(let k=0;k<3;k++){
      const tier=tiers?.[sy][k]
      const floor=tier?tier.z:.474*k,x=sy*(tier?tier.x:3.05+3.57*k)
      obstruction(x,45.75,1.577,16.627,.155+floor,.77+floor)
    }
  }
  // All direct illumination comes from installed fittings. Morning
  // skylight and lamps behind opal glass differ in both size and colour.
  const day=[.589,1.076,1.418],amber=[1.349,.862,.466]
  if(outer){
    lamp('spot',entryU,2.113,2.688,.453,amber)
    lamp('spot',opening,4.859,2.688,.441,amber)
    const n=Math.ceil(Math.abs(opening-entryU)/3.41)
    for(let i=0;i<n;i++)lamp('spot',fade(entryU,opening,(i+.5)/n),3.181,2.688,.341,amber)
    glow(entryU,5.917,2.163,.42,amber,.558,.119)
  }else for(const y of [1.73,4.88])lamp('spot',.5*(a+b),y,2.688,.314,amber)
  for(const y of [30.07,33.13])for(const x of [-1.52,1.52])lamp('spot',x,y,3.167,.402)
  for(const y of [60.67,63.15])lamp('spot',exitU,y,2.617,.347)
  for(const x of [-1.77,0,1.77])glow(x,13.915,1.683,.133,[1.309,.896,.457],.298,.122)
  lamp('spot',7.449,21.6,2.086,.454,[.968,1.113,1.029],.411)
  lamp('chandelier',0,17.4,3.73,1.297,amber,.648)
  for(let i=0;i<8;i++){
    const u=i*pi*.25
    const x=Math.sin(u)*6.54,y=17.4+Math.cos(u)*6.54
    lamp('globe',x,y,3.277,.513,amber,.276)
    glow(x*.61,17.4+(y-17.4)*.61,5.438,.721,day,1.336,1.337)
  }
  for(const s of both){
    for(const y of [10.86,15.16,19.57,23.93])glow(s*10.34,y,2.467,.814,day,.835,1.245)
    for(let k=0;k<3;k++){
      const tier=tiers?.[s][k],x=tier?.x??[3.05,6.62,10.19][k]
      const z=Math.min(6.221,4.023+.134*(x-3.05)+(tier?tier.z-k*.474:0))
      for(const y of [39.34,45.75,52.16])lamp('banquet',s*x,y,z,1.077,amber,.608)
    }
    for(const y of [37.94,43.72,49.5,55.28])glow(s*12.67,y,4.629,1.17,day,1.104,1.826)
  }
  for(const y of [36.433,42.71,48.991,55.268])glow(0,y,5.741,.661,[1.11,1.027,.761],.673,1.632)
  for(const s of both){
    lamp('globe',exitU+s*1.992,57.781,3.718,.336,amber)
  }
  for(const s of both){
    // Each shade marks a pool of warm light. On the distant tier they
    // are perceptually smaller than a single pixel at the hall entrance.
    for(let k=0;k<2;k++)for(let j=0;j<8;j+=2){
      const tier=tiers?.[s][k]
      glow(s*(tier?.x??3.05+3.57*k),38.827+2.10*j,1.1+(tier?.z??.474*k),.041,amber,.133,.122)
    }
    function wallLight(x,y,z){
      c.sconces.push({x,y,z})
      glow(x,y-.23,z,.164,amber,.107,.116)
    }
    wallLight(opening+s*1.72,6.263,1.874)
    wallLight(port+s*2.824,28.4,2.079)
    wallLight(s*5.96,28.4,2.079)
    wallLight(exitU+s*2.426,59.2,2.229)
    wallLight(s*6.529,59.2,3.376)
    wallLight(s*10.47,59.2,3.376)
  }
  // The two service machines and their clearances are fixed. Both
  // approaches and the aisle beyond the screens can take a different line.
  const follow=points=>{for(const p of points)move(...p)}
  if(courseRoute)follow(courseRoute.foyer)
  else{
    move(entryU,1.382,.613)
    if(Math.abs(entryU-opening)>.016)move(opening,4.354,1.196)
    move(opening,7.47,1.681)
  }
  move(.25,11.859,.723)
  stop('breakfast',.25,11.859,.65,13.61,1.112)
  const buffet=courseRoute?.buffet||[[3.556,12.148,.993],[3.651,16.029,1.678],[2.05,18.93,.608]]
  follow(buffet)
  stop('serviceLift',buffet.at(-1)[0],18.93,5.94,21.6,1.13)
  follow(courseRoute?.lift||[[.062,20.182,.817],[-.132,23.15,1.2],[.029,27.56,1.77]])
  move(.31,31.12,.32)
  stop('foldingRoom',.31,31.12,0,34.6,1.68)
  move(.208,36.73,.927)
  move(.64,40.19,.483)
  stop('coveredCourse',.64,40.19,tiers?tiers[1][0].x-.46:2.59,42.6,.91)
  follow(courseRoute?.hall||[[-.336,47.12,.967],[-.228,54.29,.86]])
  move(exitU,57.68,1.117)
  move(exitU,63.18)
  return {exit:sign*exitU,door:2.268,custom:c}
}

export function banquetCue(out,c,q,age,d,weight,mild){
  const {type,sign}=q
  let {atX,atY,z:Z}=q
  let lean=0,lower=0,zoom=0,kick=0
  if(type==='breakfast'){
    if(age<0)weight*=smooth((3.91-d)/3.17)
    const cup=pulse(age,-.41,1.47,.69)
    atX+=sign*(-1.601*cup+.061*pulse(age,2.42,3.88,.75))
    Z+=.219*cup-.031*pulse(age,2.44,4.72,.66)
    lower=-.173*pulse(age,1.76,4.81,.722)
    zoom=.348*cup+1.289*pulse(age,1.73,4.93,.846)
    lean=.118*pulse(age,.21,4.91,.735)
    kick=-.034*pulse(age,.89,1.17,.131)
  }else if(type==='serviceLift'){
    const follow=smooth((age-2.37)/4.2),notice=pulse(age,6.67,8.33,.68)
    atX+=sign*((7.11-5.94)*smooth((age-1.0)/.9)-4.74*follow-.34*notice)
    atY-=.251*notice
    Z+=.821*pulse(age,.019,1.97,.68)-.245*follow+.083*notice
    lean=-.137*pulse(age,4.12,7.91,.917)
    lower=.173*notice
    zoom=.506*pulse(age,.247,3.341,.933)+.947*notice
    kick=.038*pulse(age,6.31,6.76,.154)
  }else if(type==='foldingRoom'){
    if(age<0)weight*=smooth((3.571-d)/2.54)
    const glance=age<0?smooth((3.57-d)/2.421):1-smooth(age/.754)
    atX+=sign*1.957*glance
    atY-=1.179*glance
    Z-=.469*glance
    const open=smooth((age-1.91)/3.814)
    atX+=sign*(.793*pulse(age,.326,3.458,.84)-1.96*pulse(age,4.129,6.631,1.17))
    atY+=12.36*open
    Z+=.656*pulse(age,.244,2.173,.81)+.383*open
    zoom=.381*glance+.371*pulse(age,1.621,4.674,1.24)
    lean=-.096*pulse(age,.597,3.481,1.116)
  }else{
    const reveal=smooth((age-1.48)/2.62)
    const follow=pulse(age,2.328,5.48,1.064)
    atX=sign*fade(c.tiers?c.tiers[1][0].x-.46:2.59,-4.88,reveal)
    atY=fade(42.6,54.243,reveal)
    Z+=1.322*reveal
    lower=-.057*pulse(age,.19,2.22,.72)
    lean=.126*pulse(age,-.19,1.89,.84)
    zoom=1.44*pulse(age,-.47,2.66,.974)+.335*follow
    kick=.033*pulse(age,.619,.976,.138)
    weight*=1-smooth((age-5.391)/1.62)
  }
  out.hush=.84*weight
  return {...out,weight,atX,atY,Z,lean,kick,zoom,lower,sign,type}
}

// Furniture is surveyed in millimetre increments. Every piece has a small
// local coordinate frame. Reflect the complete frame at the last step, so
// wood grain, handles, printed dockets and animation pivots stay attached.
function furniture(api,c){
  const {sign}=c
  const quads=(m)=>m===285?api.decal:api.quad
  return (X,Y,A=0,Z=0,mode=0,anchor)=>{
    const C=Math.cos(A),S=Math.sin(A)
    const p=([x,y,z])=>[sign*(X+x*C-y*S),Y+x*S+y*C,Z+z]
    const n=([x,y,z])=>[sign*(x*C-y*S),x*S+y*C,z]
    const incident=(q,d)=>api.light(...p(q),n(d),d[2]>.69)
    // Accessory-scale forms share the irradiance probes at their base.
    // Place the probe outside any solid occupied by the assembly itself.
    // Full-height faces get actual lighting at every tessellated vertex.
    const axes=[up,front,back,[-1,0,0],[1,0,0],down],probes=[]
    const probe=i=>probes[i]||(probes[i]=incident(anchor||[0,0,.21],axes[i]))
    function colour(rgb,d,q=null,dim=1,m=20){
      if(m===287||m===288||m===21)return tint(rgb,dim)
      if(q){
        const l=incident(q,d)
        return [l[0]*rgb[0]*dim,l[1]*rgb[1]*dim,l[2]*rgb[2]*dim]
      }
      const lx=probe(d[0]<0?3:4),ly=probe(d[1]<0?1:2),lz=probe(d[2]<0?5:0)
      const x=d[0]**2,y=d[1]**2,z=d[2]**2
      return [rgb[0]*dim*(lx[0]*x+ly[0]*y+lz[0]*z),rgb[1]*dim*(lx[1]*x+ly[1]*y+lz[1]*z),
        rgb[2]*dim*(lx[2]*x+ly[2]*y+lz[2]*z)]
    }
    function vertex(q,d,m,u,v,l){
      if(mode==='cart')return api.vert(p(q),n(d),m===283?290:291,m,v,l)
      if(mode)return api.vert(p(q),n(d),289,mode,m,l)
      if(m===280&&c.parquet)u+=2
      if(m===281)u+=2*c.plain
      return api.vert(p(q),n(d),m,u,v,l)
    }
    function pane(o,u,v,d,m,rgb,step=0){
      const h=step?Math.ceil(Math.hypot(...u)/step):1,k=step?Math.ceil(Math.hypot(...v)/step):1
      const fixed=step?null:colour(rgb,d,null,1,m)
      for(let j=0;j<=k;j++)for(let i=0;i<=h;i++){
        const a=i/h,b=j/k,q=[o[0]+u[0]*a+v[0]*b,o[1]+u[1]*a+v[1]*b,o[2]+u[2]*a+v[2]*b]
        const id=vertex(q,d,m,a,b,fixed||colour(rgb,d,q,1,m))
        if(i&&j)quads(m)(id-h-2,id-h-1,id-1,id)
      }
    }
    function flat(x,y,z,w,l,m,rgb,step=0,top=true){
      pane([x-w*.5,y-l*.5,z],[w,0,0],[0,l,0],top?up:down,m,rgb,step)
    }
    function board(x,y,z,w,h,m,rgb,step=0,flip=false){
      pane([x-w*.5,y,z-h*.5],[w,0,0],[0,0,h],flip?back:front,m,rgb,step)
    }
    function box(x,y,z,w,l,h,m,rgb,step=0,openBase=false){
      const z0=z-h*.5,z1=z+h*.5
      board(x,y-l*.5,z,w,h,m,rgb,step)
      board(x,y+l*.5,z,w,h,m,rgb,step,true)
      for(const s of both)pane([x+s*w*.5,y-l*.5,z0],[0,l,0],[0,0,h],[s,0,0],m,rgb,step)
      flat(x,y,z1,w,l,m,rgb,step)
      if(!openBase)flat(x,y,z0,w,l,m,rgb,step,false)
    }
    function roll(x,y,z,w,l,h,r,m,rgb){
      const mm=mode==='cart'?290:m
      api.rounded([x,y,z],[w*.5,l*.5,h*.5],r,p,n,mm,d=>colour(rgb,d,null,1,m))
    }
    function label(text,x,y,z,height,rgb,width,options={}){
      const {normal=front,...style}=options
      api.letter(text,p([x,y,z]),n(normal),height,rgb,width,
        mode==='cart'?{material:299,...style}:style)
    }
    function shadow(x,y,z,w,l){
      api.face(p([x-w*.5,y-l*.5,z+.0028]),n([w,0,0]),n([0,l,0]),up,mode==='cart'?296:15,50,ink)
    }
    function steam(x,y,z,w,h,t=-1){
      api.face(p([x-w*.5,y,z]),n([w,0,0]),[0,0,h],n(front),mode==='cart'?292:286,50,[w,h,t])
    }
    // A profile may duplicate a tangent at a sharp rolled bead. Adjacent
    // courses otherwise share each ring and its interpolated normals.
    function spin(x,y,z,profile,m,rgb,count=12,hinge=null,squash=1){
      const angles=[]
      for(let i=0;i<count;i++)angles.push([Math.cos(i*tau/count),Math.sin(i*tau/count)])
      let prev,ring
      for(let j=0;j<profile.length;j++){
        const [r,h,dim=1,slope,vertical]=profile[j]
        const a=profile[Math.max(0,j-1)],b=profile[Math.min(profile.length-1,j+1)]
        const dr=b[0]-a[0],dh=b[1]-a[1]
        const rad=slope??dh,vert=vertical??(-dr)
        ring=[]
        for(let i=0;i<(r?count:1);i++){
          const [co,si]=angles[i],q=[x+r*co,y+r*si*squash,z+h]
          const d=r?unit([rad*co,rad*si/squash,vert]):vert<0?down:up
          ring.push(vertex(q,d,m,hinge?.[0]??i/count,hinge?.[1]??j/(profile.length-1),colour(rgb,d,null,dim,m)))
        }
        if(prev)for(let i=0;i<count;i++){
          quads(m)(prev[i%prev.length],prev[(i+1)%prev.length],ring[i%ring.length],ring[(i+1)%ring.length])
        }
        prev=ring
      }
    }
    // A connected curve of tubing with a transported radial frame. The
    // shallow bend on a handle catches a continuous line of window light.
    function rod(points,r,m,rgb,k=7,hinge=null){
      const cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X]
      let prior,axis
      for(let j=0;j<points.length;j++){
        const a=points[Math.max(0,j-1)],b=points[Math.min(points.length-1,j+1)]
        const trend=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]])
        if(!axis)axis=Math.abs(trend[2])<.9?up:front
        const radial=unit(cross(trend,axis))
        axis=unit(cross(radial,trend))
        const ring=[]
        for(let i=0;i<k;i++){
          const t=i*tau/k
          const d=radial.map((v,h)=>v*Math.cos(t)+axis[h]*Math.sin(t))
          const q=d.map((v,h)=>points[j][h]+v*(points[j][3]??r))
          ring.push(vertex(q,d,m,hinge?.[0]??i/k,hinge?.[1]??j/(points.length-1),colour(rgb,d,null,1,m)))
        }
        if(prior)for(let i=0;i<k;i++)quads(m)(prior[i],prior[(i+1)%k],ring[i],ring[(i+1)%k])
        prior=ring
      }
    }
    return {p,n,pane,flat,board,box,roll,label,shadow,steam,spin,rod,vertex,colour}
  }
}

function serviceRooms(c,profile,at,apiQuad){
  const cream=[.683,.554,.408],paper=[.657,.556,.416],ivory=[.807,.725,.593]
  const oak=[.141,.053,.022],paint=[.131,.109,.081]
  // Building floor finish by levels. The high dining room has three
  // terraces on each side, all lit by the same upper row of windows.
  const g=at(0,0)
  function floor(x,y,X,Y,z=0,m=280,albedo=[1,1,1]){
    g.flat((x+X)*.5,(y+Y)*.5,z,X-x,Y-y,m,albedo,.427)
  }
  function soffit(x,y,X,Y,z){
    g.flat((x+X)*.5,(y+Y)*.5,z,X-x,Y-y,298,ivory,.62,false)
  }
  floor(c.entryLeft,0,c.entryRight,6.4)
  soffit(c.entryLeft,0,c.entryRight,6.4,2.822)
  floor(-11.84,6.4,11.84,28.4)
  floor(-3.78,28.4,3.78,34.755)
  soffit(-3.78,28.4,3.78,34.755,3.294)
  floor(-(c.tiers?.[-1][0].edge??4.84),34.755,c.tiers?.[1][0].edge??4.84,59.324)
  soffit(-13.54,34.755,13.54,59.324,7.417)
  for(const s of both)for(const k of [1,2]){
    const tiers=c.tiers?.[s]
    const x=tiers?.[k-1].edge??4.84+3.57*(k-1),X=tiers?.[k].edge??(k===1?8.41:13.54)
    const z=tiers?.[k].z??k*.474,rise=z-(tiers?.[k-1].z??(k-1)*.474)
    floor(s>0?x:-X,34.755,s>0?X:-x,59.2,z,297,tint(c.accent,.954))
    const b=at(s*x,46.9775,s>0?-pi*.5:pi*.5)
    b.board(0,0,z-rise*.5,24.445,rise,210,oak,.66)
    b.board(0,-.013,z-.038,24.445,.073,210,walnut,.78)
    b.board(0,-.021,z-.019,24.445,.017,283,brass,.81)
  }
  floor(c.exitU-1.534,59.324,c.exitU+1.534,64.8)
  soffit(c.exitU-1.534,59.2,c.exitU+1.534,64.8,2.76)
  for(const {x,y,X,Y,z,Z,kind} of c.planes){
    const w=Math.hypot(X-x,Y-y),h=Z-z
    const t=at(.5*(x+X),.5*(y+Y),Math.atan2(y-Y,x-X))
    const window=kind==='window'||kind==='clerestory'
    const high=kind==='clerestory'
    if(window){
      const bays=Math.round(w/(high?3.07:2.22)),l=w/bays
      const sill=high?2.54:1.021,top=high?6.24:3.88
      t.board(0,0,sill*.5,w,sill,210,walnut,.46)
      t.board(0,0,(top+Z)*.5,w,Z-top,281,cream,.536)
      for(let j=0;j<bays;j++){
        const u=(j+.5)*l-w*.5
        t.board(u,0,(sill+top)*.5,l,top-sill,288,high?[.743,.877,.937]:[1.141,1.346,1.417])
        t.board(u,-.033,(sill+top)*.5,.034,top-sill,283,paint,.54)
        t.board(u,-.037,top-.618,l,.051,283,paint,.54)
        const r=u-l*.5
        t.box(r,-.068,Z*.5,.204,.137,Z,210,oak,1.01,true)
        for(const a of both)t.board(r+a*.073,-.139,Z*.5,.013,Z,283,brass,1.208)
        t.board(r,-.143,top-.071,.233,.161,283,brass,.64)
      }
      t.box(0,-.071,sill,w,.163,.081,210,oak,1.057)
      t.box(0,-.163,top+.018,w,.337,.206,210,walnut,.823)
      t.board(0,-.338,top-.037,w,.027,283,brass,.81)
      t.board(0,-.024,sill-.233,w,.043,283,brass,.84)
    }else if(kind==='lift'||kind==='car'){
      const steel=kind==='car'
      t.board(0,0,z+h*.5,w,h,steel?283:281,steel?tint(silver,.66):paper,.301)
      if(!z)for(const H of [.081,.894]){
        t.board(0,-.013,H,w,steel?.073:H<.2?.136:.123,steel?283:210,steel?silver:walnut,.44)
        t.board(0,-.019,H+.033,w,.013,283,steel?silver:brass,.532)
      }
    }else{
      const sill=Z>6?1.914:.974
      t.board(0,0,(z+Z)*.5,w,h,281,paper,.376)
      if(!z){
        t.board(0,-.014,sill*.5,w,sill,210,walnut,.42)
        const count=Math.ceil(w/1.398),l=w/count
        for(let i=0;i<count;i++){
          const u=l*(i+.5)-w*.5
          t.board(u,-.019,sill*.534,l-.083,sill-.263,210,tint(walnut,.68),.519)
          t.board(u,-.023,sill*.534,l-.136,sill-.314,210,tint(walnut,.894),.527)
        }
        t.box(0,-.029,sill,w,.061,.092,210,oak,.83)
        t.board(0,-.063,sill+.017,w,.013,283,brass,.842)
        t.box(0,-.041,.076,w,.083,.152,210,oak,.82,true)
        t.board(0,-.085,.102,w,.024,210,walnut,.95)
      }
      if(w>1.3&&h>.48){
        // Stepped cornice with a tight shadow under the returned edge.
        t.box(0,-.062,Z-.047,w,.124,.094,298,ivory,1.05)
        t.board(0,-.073,Z-.123,w,.033,298,cream,.77)
        t.board(0,-.017,Z-.156,w,.024,298,ivory,.75)
      }
    }
  }
  // Mitred reveals bridge each opening. The sign boards are centred
  // over the aperture, never over the variable-width approach.
  function doorway(x,y,Y,r,h,word='',sub=''){
    const b=at(x,(y+Y)*.5),d=Y-y
    for(const s of both){
      b.box(s*(r+.046),0,h*.5,.161,d+.159,h,210,oak,.49,true)
      b.box(s*(r+.029),-d*.5-.09,h*.5,.093,.027,h,210,walnut,.619,true)
      b.board(s*(r+.007),-d*.5-.109,h*.5,.011,h,283,brass,.684)
    }
    b.box(0,0,h+.029,2*r+.25,d+.16,.131,210,oak,.674)
    b.board(0,-d*.5-.082,h-.017,2*r+.15,.018,283,brass,.68)
    b.flat(0,0,.0019,r*2,d+.19,283,tint(brass,.674),.486)
    if(!word)return
    const q=at(x,y-.099,0,h+.23)
    q.roll(0,0,0,1.794,.041,.262,.011,283,brass)
    q.board(0,-.022,0,1.749,.217,20,tint(c.accent,.52),.341)
    q.label(word,0,-.026,sub?.033:0,.076,[.974,.859,.531],1.53,{font:'serif',tracking:.181})
    if(sub)q.label(sub,0,-.026,-.058,.032,bone,1.447,{font:'regular',tracking:.144})
    for(const s of both)q.box(s*.833,-.027,0,.012,.008,.012,283,brass)
  }
  doorway(c.opening,6.263,6.4,1.327,2.319,c.title||'WINTER GARDEN','BREAKFAST   '+c.hours)
  doorway(c.port??0,28.4,28.52,1.733,2.677,'ASSEMBLY ROOMS','SERVICE   II')
  doorway(0,34.514,34.755,3.36,3.109)
  doorway(c.exitU,59.2,59.324,1.183,2.489,'LIFT LOBBY')
  doorway(c.exitU,64.586,64.741,1.134,2.316)
  // Sight lines through the transom reach a radiating iron framework.
  // Each plane meets the same shallow central lantern.
  const outer=c.outer||[[7.42,6.4],[11.84,10.82],[11.84,23.98],[7.42,28.4],
    [-7.42,28.4],[-11.84,23.98],[-11.84,10.82],[-7.42,6.4]]
  const roof=(a,b,t,r,h)=>[r*fade(a[0],b[0],t),17.4+r*(fade(a[1],b[1],t)-17.4),h]
  for(let i=0;i<outer.length;i++){
    const a=outer[i],b=outer[(i+1)%outer.length]
    const len=Math.hypot(b[0]-a[0],b[1]-a[1])
    const bars=Math.max(1,Math.round(len/(2.137-.925*profile.complexity)))
    const rings=[[1,4.213],[.774-.139*profile.complexity,5.01],[.357-.083*profile.complexity,6.076],[.242,6.345],[0,6.345]]
    for(let j=1;j<rings.length;j++){
      const lo=rings[j-1],hi=rings[j]
      const e=roof(a,b,0,...lo),f=roof(a,b,1,...lo)
      const normal=unit([-(b[1]-a[1])*.021,(b[0]-a[0])*.021,-1])
      g.rod([e,f],j===2?.073:.059,210,paint,6)
      const rows=Math.max(1,Math.round((lo[0]-hi[0])*8))
      for(let k=0;k<=rows;k++)for(let m=0;m<=bars;m++){
        const t=k/rows,p=roof(a,b,m/bars,fade(lo[0],hi[0],t),fade(lo[1],hi[1],t))
        const type=j===2?288:298
        const rgb=j===2?[.782,.873,.923]:ivory
        const id=g.vertex(p,normal,type,m/bars,t,g.colour(rgb,normal,p,1,type))
        if(m&&k)apiQuad(id-bars-2,id-bars-1,id-1,id)
      }
      if(j<4)for(let k=0;k<bars;k++){
        if(j!==2&&k)continue
        g.rod([roof(a,b,k/bars,...lo),roof(a,b,k/bars,...hi)],k?.022:.062,210,paint,6)
      }
    }
  }
  // Longitudinal vaults are deliberately oversized for a breakfast room.
  for(const s of both)for(let k=0;k<3;k++){
    const x=s*(c.tiers?(k===2?c.tiers[s][k].x+1.795:c.tiers[s][k].edge):4.84+3.57*k)
    g.box(x,46.978,7.089,.284,24.439,.655,298,cream,.949)
    g.box(x,46.978,6.799,.379,24.439,.092,298,ivory,1.14)
    g.box(x,46.978,6.853,.405,24.439,.016,283,brass,1.427)
  }
  for(const y of [36.135,42.545,48.955,55.365]){
    g.box(0,y,7.128,27.076,.276,.577,298,cream,1.04)
    g.box(0,y,6.859,27.076,.344,.069,298,ivory,1.14)
    // Clerestory lights in the centre of each high aisle coffer.
    g.flat(0,y+.391,7.406,2.09,.392,287,[1.736,1.541,1.134],0,false)
  }
}

function fittings(c,at,api){
  const light=[4.167,2.597,1.34]
  const dark=tint(brass,.461)
  function lamp({kind,x,y,z}){
    const t=at(x,y,0,z)
    if(kind==='spot'){
      const h=y<6?2.822:y<27?2.21:y<34?3.294:2.76
      t.spin(0,0,0,[[.146,h-z],[.147,.041],[.136,.032],[.112,.033],[.094,.088]],283,brass,13)
      t.spin(0,0,0,[[.103,.074],[.096,.091],[0,.091]],287,y>18&&y<24?[3.22,3.98,3.71]:light,12)
      return
    }
    const grand=kind==='chandelier',tier=kind==='banquet'
    const top=(tier||y>30?7.409:grand?6.345:5.511)-z
    t.rod([[0,0,top],[0,0,-.17]],grand?.039:.023,283,brass,7)
    t.spin(0,0,top,[[.058,-.116],[.144,-.062],[.159,0]],283,dark,8)
    if(!grand&&!tier){
      t.spin(0,0,0,[[0,-.18],[.119,-.147],[.171,-.079],[.188,.013],[.153,.125],[.081,.169]],287,light,9)
      t.spin(0,0,.112,[[.158,.006],[.163,.031],[.069,.092],[.038,.141]],283,brass,9)
      t.spin(0,0,0,[[.188,.014],[.191,.029]],283,brass,10)
      return
    }
    // A fluted opaline chandelier with two rings of spun metalwork.
    const count=grand?14:c.crystal?9:7
    const radius=grand?.759:c.crystal?.492:.431
    const profile=[[.058,-.247],[radius-.051,-.133],[radius,-.029],[radius,.118],[radius-.106,.242]]
    t.spin(0,0,0,profile,287,[2.547,1.638,.799],count*2)
    for(const H of [-.082,.128])t.spin(0,0,H,[[radius+.002,0],[radius+.017,.013],[radius+.006,.043]],283,brass,count*2)
    t.spin(0,0,0,[[0,-.392],[.077,-.331],[.084,-.224],[.223,-.172]],283,dark,9)
    for(let i=0;i<count;i++){
      const a=i*tau/count,dx=Math.sin(a),dy=Math.cos(a)
      const point=(r,h)=>[r*dx,r*dy,h]
      t.rod([point(.04,.741),point(radius,.171),point(radius+.011,-.059)],grand?.017:.011,283,dark,4)
      if(grand||c.crystal)t.spin(dx*radius,dy*radius,0,[[0,-.273],[.039,-.184],[.026,-.074]],285,bone,4)
    }
  }
  for(const light of c.lamps){
    if(light.kind!=='chandelier'||!c.hoist){lamp(light);continue}
    api.articulate(()=>lamp(light),(v,i)=>{
      v[i+7]=v[i+6];v[i+6]=986
      v[i+8]=v[i+2]>6.15?0:c.hoist
    })
  }
}

// Build the linen as a supported surface. The pull is greatest at the
// upper seam, free vertical drape collects around each corner, and the
// weighted hem settles just clear of the floor. Adjacent rows share their
// normals, with the moving cart using a shorter unsupported drop.
function skirt(t,c,w,l,h,drop,rgb,seed,quad,level=1,valance=false){
  const rand=stream(seed),phase=rand()*tau
  const p=w*.5,q=l*.5,scale=Math.min(1,drop/.552)
  const rows=valance?[0,.026,.097,.119,.122,.125,.129,.135,.269,.56,.81,.977,1]:
    level>1?[0,.047,.317,.688,.978,1]:level?[0,.08,.56,.973,1]:[0,.21,.692,1]
  function hang(len,point){
    const lobe=rand()*tau,pitch=.142+rand()*.044
    const n=Math.max(9,Math.ceil(len*(level===2?31:level===1?10:4.7)))
    const wave=Array.from({length:n+1},()=>rand()-.5)
    let last
    for(const f of rows){
      const samples=[]
      for(let j=0;j<=n;j++){
        const a=j/n,u=a*len,edge=l?Math.min(a,1-a)*len:1
        const corner=1-smooth(edge/.21)
        const drift=.74*Math.sin(2.94*u+phase)+.42*Math.cos(4.44*u+lobe)
        const s=tau*u/pitch+.33*Math.sin(16.74*u+lobe)+lobe+f*drift+.406*wave[j]
        const crease=.51+.331*Math.sin(s)+.128*Math.sin(2*s+.27)
        const fold=crease*(.028+.045*f)+.008*Math.sin(5.18*u+phase)
        const sag=.0036*wave[j]+.007*Math.sin(7.82*u)+.0031*Math.cos(21.3*u+lobe)
        const flare=.022*scale*f+.0022
        const fall=flare+(1-corner)*scale*f**.674*(fold+corner*.071)
        const z=h-drop*f+(f*sag+.021*corner*f)*scale
        samples.push([...point(a,fall,flare),z,.692+.316*crease+.031*Math.sin(u*11.37)])
      }
      const line=[]
      for(let j=0;j<=n;j++){
        const x=samples[j],a=samples[Math.max(0,j-1)],b=samples[Math.min(n,j+1)]
        const dx=b[0]-a[0],dy=b[1]-a[1]
        const d=unit([dy,-dx,(f?.067:.916)*Math.hypot(dx,dy)])
        const pos=x.slice(0,3)
        const paint=valance&&f<.135?(f>=.119&&f<=.125?c.accent:bone):rgb
        const L=t.colour(paint,d,pos,x[3]*(.412+.588*smooth((1-f)*1.6)),282)
        line.push(t.vertex(pos,d,282,j/n,1-f,L))
        if(last&&j)quad(last[j-1],last[j],line[j-1],line[j])
      }
      last=line
    }
  }
  if(!l){
    const n=level>1?33:22
    t.spin(0,0,h,[[p+.015,-.029],[p+.007,-.001],[p-.029,.002],[0,.002]],282,rgb,n)
    hang(tau*p,(a,d)=>[(p+d)*Math.cos(a*tau),(p+d)*Math.sin(a*tau)])
  }else{
    t.flat(0,0,h,w+.006,l+.006,282,valance?bone:rgb,.431)
    for(const s of both){
      hang(w,(a,d,f)=>[s*(2*a-1)*(p+f),-s*(q+d)])
      hang(l,(a,d,f)=>[s*(p+d),s*(2*a-1)*(q+f)])
    }
  }
}

function diningChair(t,rgb,precise=false){
  const wood=[.144,.052,.025]
  t.shadow(0,0,0,.817,.768)
  // Tapered rear stiles meet the back with a slight rake.
  for(const s of both){
    const x=.189*s
    t.rod([[x*1.11,.228,.002,.019],[x,.183,.444,.028],[x,.239,.943,.021]],.023,210,wood,4)
    t.rod([[x*1.082,-.201,.002,.019],[x,-.176,.427,.025]],.023,210,wood,4)
    if(precise){
      t.rod([[x,-.181,.239],[x,.192,.239]],.019,210,wood,4)
      t.shadow(x,-.207,0,.129,.124)
      t.shadow(x,.221,0,.129,.124)
    }
  }
  t.box(0,0,.407,.428,.442,.069,210,wood)
  if(precise){
    t.roll(0,-.013,.456,.443,.434,.084,.023,212,rgb)
    t.roll(0,.222,.779,.363,.061,.302,.027,212,rgb)
    t.rod([[-.202,.239,.908],[-.177,.241,.947],[0,.242,.973],[.177,.241,.947],[.202,.239,.908]],.026,210,wood,6)
    for(const x of [-.143,-.07,0,.07,.143])t.board(x,.189,.887,.011,.011,283,brass)
  }else{
    t.flat(0,-.006,.453,.443,.443,212,rgb)
    t.pane([-.186,.189,.583],[.372,0,0],[0,.05,.345],unit([0,-1,.144]),212,rgb)
    t.box(0,.243,.929,.421,.041,.067,210,wood)
  }
}

// Bone-coloured hotel china, turned foot, raised shoulder and glazed
// rolled lip. Only the upper dish of a stack needs an interior.
function dish(t,x,y,z,r,detail=1,stack=1){
  const k=detail>1?24:detail?13:8
  const shrink=r/.137,thick=.013*shrink
  if(stack>1){
    const stackProfile=[[r*.6,0]]
    for(let i=0;i<stack-1;i++){
      const b=i*thick
      stackProfile.push([r,b+.014*shrink,.81],[r*.899,b+.021*shrink,.522])
    }
    t.spin(x,y,z,stackProfile,284,bone,k)
  }
  const h=z+(stack-1)*thick
  const curve=detail>1?
    [[.461,0,.66],[.507,.004,.73],[.804,.013,.87],[1,.021],[.993,.026],[.827,.023],[.677,.013],[.622,.01],[0,.01]]:
    [[.58,0,.611],[1,.022],[.83,.023],[0,.009]]
  t.spin(x,y,h,curve.map(([p,q,d])=>[p*r,q*shrink,d]),284,bone,k)
  if(detail>1)t.spin(x,y,h,[[.924*r,.0254*shrink],[.948*r,.0259*shrink]],283,brass,k)
  t.shadow(x,y,z,2.23*r,2.23*r)
  return h+.01*shrink
}

function wineglass(t,x,y,z,detail=1,variant=0,full=false){
  const k=detail>1?17:detail?10:6
  const tall=variant===1
  const h=tall?.19:.149,r=tall?.028:.038
  // 1990s hotel stemware. Broad foot, drawn stem, bowl narrowing to
  // a clear rolled rim. A flute and a shorter water goblet are paired.
  const row=detail>1?[[0,0],[.033,.001],[.031,.003],[.007,.006],[.0036,.013],[.0034,.061],
    [.008,.067],[r*.734,.079],[r,.104],[r*.998,h-.006],[r*.946,h],[r*.903,h-.0013]]:
    [[0,0],[.032,.002],[.004,.006],[.004,.064],[r*.757,.075],[r,.107],[r*.935,h]]
  t.spin(x,y,z,row,285,bone,k)
  if(full)t.spin(x,y,z,[[.008,.069],[r*.947,.095],[r*.949,.115],[0,.115]],284,tint(tea,.492),k)
  if(detail)t.spin(x,y,z,[[r*.944,h-.0017],[r*.938,h]],284,[1.12,1.079,1.034],k)
  t.shadow(x,y,z,.083,.073)
}

function coffeeCup(t,x,y,z,full=false,detail=2){
  const h=dish(t,x,y,z,.079,detail)
  t.spin(x,y,h,[[.024,0,.638],[.028,.002],[.031,.017],[.038,.057],[.039,.064],[.036,.065],
    [.034,.061,.81],full?[.033,.051,.77]:[.022,.008,.612],[0,full?.051:.008,.493]],284,bone,detail>1?16:9)
  t.rod([[x+.034,y,h+.054],[x+.053,y,h+.055],[x+.067,y,h+.044],[x+.064,y,h+.029],
    [x+.052,y,h+.021],[x+.031,y,h+.017]],.0048,284,bone,detail>1?6:4)
  if(full){
    t.spin(x,y,h,[[.035,.051],[.034,.052],[0,.052]],284,[.031,.012,.005],14)
    t.steam(x,y,h+.052,.168,.323)
  }
}

// The buffet still carries the guest key from an earlier shift. Its
// number follows every covered course and the trolley docket.
function returnedKey(t,number,h,scale=1,detail=true){
  // A weighted room fob can stand by itself. A knurled brass cap,
  // split ring and single flat room key interrupt the turned profile.
  const x=.018*scale,y=.007*scale
  const p=[[.032,0,.63],[.038,.004],[.039,.014],[.037,.045],[.031,.057],[.021,.067],[.021,.078],[0,.081]]
  const r=detail?16:6
  if(!detail)p.splice(3,3)
  t.shadow(x,y,h,.139*scale,.127*scale)
  t.spin(x,y,h,p.map(([a,b,d])=>[a*scale,b*scale,d]),210,[.233,.024,.016],r)
  t.spin(x,y,h,[[.033*scale,.057*scale],[.021*scale,.068*scale],[.022*scale,.082*scale],[0,.087*scale]],283,brass,r)
  if(detail){
    t.spin(x,y,h,[[.039*scale,.005*scale],[.041*scale,.009*scale],[.039*scale,.012*scale]],283,brass,r)
    t.board(x,y-.0393*scale,h+.033*scale,.067*scale,.039*scale,20,[.244,.019,.008])
    t.label(number,x,y-.041*scale,h+.034*scale,.024*scale,[1.34,.922,.417],.061*scale,{font:'regular'})
    const ring=[]
    for(let i=0;i<13;i++){
      const a=i/12*tau
      ring.push([x+(.019*Math.cos(a)-.022)*scale,y+.005*scale,h+(.077+.018*Math.sin(a))*scale])
    }
    t.rod(ring,.0017,283,brass,5)
  }
  const point=(u,v,w)=>[x-u*scale,y+v*scale,h+w*scale]
  t.pane(point(.084,.011,.002),[.051*scale,0,.064*scale],[0,-.013*scale,0],[-.774,0,.63],283,brass)
  t.pane(point(.05,.022,.044),[.021*scale,0,.031*scale],[0,-.032*scale,0],[-.817,0,.577],283,brass)
  if(detail)for(let k=0;k<3;k++){
    const u=.082-.006*k,z=.006+.007*k
    t.pane(point(u,.019,z),[.004*scale,0,.005*scale],[0,-.01*scale,0],[-.781,0,.625],283,brass)
  }
}

function coffeeUrn(c,at){
  const h=.918,t=at(-.985,13.58,0,h)
  t.shadow(0,0,0,.607,.527)
  t.spin(0,0,0,[[.146,.008,.59],[.159,.022],[.156,.038],[.113,.057],[.099,.088],[.098,.131],
    [.132,.149],[.167,.176],[.17,.202],[.17,.479],[.178,.497],[.179,.518]],283,silver,27)
  for(const z of [.021,.174,.487,.521])t.spin(0,0,z,[[.174,0],[.181,.003],[.181,.009],[.174,.014]],283,brass,24)
  t.spin(0,0,.521,[[.18,.002],[.17,.013],[.112,.033],[.078,.041],[.043,.05],[0,.05]],283,silver,26)
  t.spin(0,0,.568,[[.038,0],[.022,.02],[.038,.033],[.039,.044],[.033,.054],[0,.058]],20,ink,13)
  // Bakelite side grips are fixed to two visible plated collars.
  for(const s of both){
    const x=s*.168,X=s*.238
    for(const z of [.323,.429])t.rod([[x,0,z],[x+s*.021,0,z]],.022,283,brass,8)
    t.rod([[x,0,.323],[X-s*.014,0,.323],[X,0,.339],[X,0,.411],[X-s*.014,0,.429],[x,0,.429]],.0125,20,ink,8)
    t.rod([[s*.044,-.167,.39],[s*.044,-.179,.39]],.004,283,brass)
  }
  t.roll(0,-.17,.388,.133,.008,.048,.0034,20,ink)
  t.label('COFFEE',0,-.175,.389,.0177,bone,.093,{font:'regular',tracking:.141})
  t.rod([[0,-.157,.217],[0,-.229,.217],[0,-.238,.201],[0,-.238,.159]],.0147,283,brass,10)
  t.rod([[0,-.169,.217],[0,-.193,.217]],.024,283,silver,10)
  t.rod([[0,-.224,.217],[0,-.224,.256]],.009,283,brass)
  t.rod([[0,-.224,.252],[0,-.269,.308],[0,-.282,.317]],.013,20,ink)
  t.roll(0,-.236,.015,.142,.144,.024,.009,283,silver)
  for(let k=-3;k<=3;k++)t.board(0,-.236+k*.014,.027,.116,.002,20,ink)
  coffeeCup(t,.021,-.228,.027,true,2)
  t.steam(.059,.021,.573,.189,.416)
}

// Copper spirits burner on its own lower shelf. Each egg-shaped cover
// rolls back around the two hinge pins at the rear edge of the tureen.
function chafer(t,number,active){
  const p=active?28:20
  t.shadow(0,0,0,.633,.642)
  for(const s of both)for(const d of both){
    const x=s*.151,y=d*.128
    t.spin(x,y,0,[[.025,.001],[.029,.012],[.017,.041],[.016,.139],[.026,.196]],283,brass,7)
    t.shadow(x,y,0,.113,.113)
  }
  t.spin(0,0,0,[[.156,.016],[.195,.021],[.2,.032],[.174,.034],[0,.034]],283,silver,p)
  t.spin(0,0,0,[[.064,.034],[.073,.057],[.067,.084],[.034,.093],[.029,.106],[0,.106]],283,brass,11)
  t.spin(0,0,0,[[.035,.101],[.033,.108],[0,.109]],21,[.73,.168,.029],11)
  t.spin(0,0,0,[[0,.121,.537],[.147,.13,.61],[.206,.154],[.228,.194],[.238,.211],
    [.244,.216],[.244,.226],[.223,.232],[.211,.222,.76],[.184,.195,.698],[0,.191,.646]],283,silver,p)
  t.spin(0,0,0,[[.242,.206],[.249,.217],[.247,.222]],283,brass,p)
  const lid=active?295:283
  const hinge=[13.827,1.151]
  t.spin(0,0,.228,[[.235,0],[.242,.007],[.239,.028],[.221,.084],[.191,.128],[.15,.164],
    [.102,.188],[.051,.201],[0,.205]],lid,silver,p,hinge)
  t.spin(0,0,.427,[[.068,.002],[.043,.009],[.027,.023],[.027,.042],[.045,.051],
    [.046,.065],[0,.068]],lid,brass,14,hinge)
  for(const s of both){
    t.rod([[s*.061,-.224,.253],[s*.061,-.266,.253]],.011,lid,brass,7,hinge)
    t.rod([[s*.093,.183,.193],[s*.093,.217,.23],[s*.093,.197,.279]],.012,283,brass)
  }
  t.spin(0,0,.229,[[.225,0],[.231,.005],[.224,.013]],lid,silver,p,hinge)
  t.rod([[-.082,-.263,.253],[.082,-.263,.253]],.013,lid,ink,9,hinge)
  t.rod([[-.112,.217,.233],[.112,.217,.233]],.012,283,silver)
  const height=dish(t,0,0,.193,.165,2)
  if(active){
    returnedKey(t,number,height,1.136)
    t.steam(.062,-.017,.233,.318,.593,1.117)
    t.steam(-.093,-.061,.234,.254,.511,1.483)
  }
}
function packets(t,x,y,z,n,rand){
  t.shadow(x,y,z,.179,.157)
  t.roll(x,y,z+.023,.122,.091,.046,.006,284,bone)
  // The card packets rest back against the rolled porcelain rim.
  for(let j=0;j<n;j++){
    const u=x-.024+.046*(j%2),v=y-.026+.012*Math.floor(j/2)
    const rgb=j%3?[.759,.524,.273]:bone
    const a=rand()*.009
    t.pane([u-.022,v,z+.029],[.044,0,0],[a-.006,.012,.054],[0,-.973,.221],282,rgb)
    t.board(u+a-.006,v+.009,z+.075,.036,.004,20,copperInk)
  }
}
const copperInk=[.216,.066,.029]
function buffet(c,profile,at,quad){
  const rand=stream(c.key^0x59d14)
  const h=.918,t=at(0,13.946)
  const cloth=c.colour===0?[.461,.352,.141]:[.535,.349,.184]
  t.box(0,0,h*.5,4.822,1.326,h-.049,210,walnut,.631,true)
  skirt(t,c,4.91,1.391,h,h-.024,cloth,c.key^213,quad,2,true)
  // An underslung heat lamp strip, clear of the rolling covers.
  const rail=at(0,13.915,0,1.683)
  for(const x of [-2.197,2.197]){
    t.spin(x,0,h,[[.061,0],[.067,.009],[.044,.023],[.033,.046],[.033,.744],[.052,.762]],283,brass,11)
    t.shadow(x,0,h,.226,.221)
  }
  rail.roll(0,0,.041,4.623,.445,.11,.016,283,brass)
  rail.roll(0,0,.115,4.484,.411,.042,.019,210,walnut)
  rail.board(0,-.224,.048,4.553,.072,20,tint(c.accent,.651),.57)
  rail.label('B R E A K F A S T',0,-.229,.046,.038,[1.247,.917,.478],.959,{font:'serif',tracking:.266})
  for(const x of [-1.77,0,1.77])rail.flat(x,0,-.017,.911,.267,287,[3.962,2.724,1.326],0,false)
  coffeeUrn(c,at)
  for(let j=0;j<3;j++){
    const x=.65+.674*(j-1),q=at(x,13.61,0,h+.002)
    chafer(q,c.roomNumber,j===1)
    // Raised end of a little enamel label with the same anonymous hand.
    q.box(0,-.303,.032,.171,.008,.061,283,brass)
    q.board(0,-.308,.032,.16,.052,284,bone)
    q.label(['PORRIDGE','RESERVED','EGGS'][j],0,-.309,.031,.017,ink,.134,{font:'serif',tracking:.119})
    q.rod([[-.087,-.312,.003],[.087,-.312,.003]],.0038,283,silver)
  }
  const prep=at(0,13.946,0,h+.003)
  packets(prep,-.553,-.549,0,10,rand)
  packets(prep,-1.333,-.591,0,8,rand)
  dish(prep,-1.827,-.338,0,.142,2,8+Math.round(9*profile.density))
  dish(prep,-1.497,-.326,0,.132,2,6)
  dish(prep,1.871,-.341,0,.119,2,8)
  for(let i=0;i<5;i++){
    coffeeCup(prep,-1.239+.199*i,.032,0,i===2,1)
    if(i<2+Math.round(profile.clutter*4))coffeeCup(prep,-1.252+.194*i,.207,0,false,1)
  }
  // Short and tall glasses are nested by row on a stainless tray.
  prep.roll(1.249,.296,.009,1.438,.513,.015,.007,283,tint(silver,.714))
  const count=4+Math.floor(6*profile.density)
  for(let i=0;i<count;i++)for(let j=0;j<3;j++){
    const x=.724+.119*i+j%2*.055+rand()*.009,y=.159+.144*j+(rand()-.5)*.021
    wineglass(prep,x,y,.019,1,j===2)
  }
  if(profile.clutter>.33){
    const service=at(-1.831,14.206,.154,h+.002)
    service.roll(0,0,.024,.421,.393,.044,.014,210,walnut)
    for(let i=0;i<8;i++){
      const u=(i-3.5)*.045
      service.flat(u,-.01,.051,.041,.217,282,i%2?bone:tint(bone,.919))
      service.flat(u,.09,.052,.041,.019,282,c.accent)
    }
  }
}

function liftCar(c,at){
  const t=at(5.96,21.6,-pi*.5)
  const jamb=tint(silver,.629)
  t.flat(0,1.64,3.368,5.06,3.28,298,bone,.62)
  t.board(0,3.28,1.684,5.06,3.368,281,bone,.517,true)
  t.flat(0,1.651,2.21,1.858,3.258,298,[.514,.552,.512],.424,false)
  t.flat(0,1.63,.0047,1.839,3.253,283,[.173,.167,.156],.539)
  t.box(0,.01,.009,1.94,.229,.016,283,jamb)
  for(const s of both){
    // Tongue-and-groove sill, jambs and brushed side returns.
    t.flat(0,s*.044,.018,1.87,.01,20,ink)
    t.box(s*.979,-.034,1.09,.132,.16,2.18,283,jamb,.436,true)
    t.box(s*1.053,-.017,1.109,.018,.088,2.218,210,walnut,.439,true)
    t.board(s*.963,-.116,1.097,.018,2.194,283,silver,.387)
    const door=at(5.989,21.6-s*.4644,-pi*.5)
    const m=s>0?293:294
    door.board(0,0,1.097,.929,2.179,m,[.31,.327,.321],.363)
    door.board(-s*.459,-.003,1.097,.012,2.179,m,[.069,.061,.048],.587)
    door.board(s*.439,-.0035,1.097,.008,2.179,m,silver,.391)
    for(const z of [.089,1.024])door.board(0,-.006,z,.921,z<1?.102:.053,m,jamb,.52)
    t.rod([[s*.869,.309,.944],[s*.855,2.994,.944]],.027,283,silver)
    t.rod([[s*.874,.308,.944],[s*.916,.249,.944]],.027,283,silver)
    t.box(s*.921,1.739,.224,.036,2.876,.24,283,jamb,.721)
    t.box(s*1.786,-.027,1.72,.071,.072,3.292,210,walnut,.769)
    t.box(s*2.489,-.024,1.683,.082,.061,3.367,210,walnut,.732)
  }
  t.box(0,-.034,2.199,2.109,.171,.149,283,jamb,.604)
  t.box(0,-.059,3.247,5.112,.162,.148,210,walnut,.719)
  t.board(0,-.144,3.318,5.111,.036,283,brass,.664)
  t.board(0,-.129,2.193,1.971,.012,283,silver,.497)
  t.board(0,3.165,1.168,1.698,.541,283,jamb,.328)
  t.rod([[-.894,3.06,.936],[.893,3.06,.936]],.029,283,silver,10)
  const plaque=at(5.87,21.6,-pi*.5,2.552)
  plaque.roll(0,0,0,1.037,.028,.212,.012,283,brass)
  plaque.board(0,-.016,0,1.004,.179,20,[.046,.024,.012])
  plaque.label('SERVICE',0,-.019,.024,.062,bone,.818,{font:'regular',tracking:.273})
  plaque.label('1000 kg',0,-.019,-.051,.023,bone,.281,{font:'regular'})
  // A scalloped annunciator glass behind its pressed rim.
  plaque.roll(0,.048,.347,.479,.106,.227,.029,283,brass)
  plaque.board(0,-.008,.347,.409,.152,20,ink)
  plaque.label('G',0,-.011,.347,.093,[2.347,.76,.128],.142,{emissive:true,font:'regular'})
  for(const s of both){
    const x=s*.133,h=.347
    plaque.rod([[x-.031,-.014,h+s*.023],[x,-.014,h-s*.019],[x+.031,-.014,h+s*.023]],.0069,287,s>0?[1.32,.411,.059]:[.241,.137,.037],5)
  }
  const button=at(5.901,20.208,-pi*.5,1.212)
  button.roll(0,0,0,.167,.032,.482,.012,283,jamb)
  for(const s of both){
    button.rod([[0,-.013,s*.067],[0,-.027,s*.067]],.033,283,brass,11)
    button.rod([[0,-.024,s*.067,.024],[0,-.031,s*.067,.026],[0,-.036,s*.067,.001]],.024,20,ink,11)
    button.label(s>0?'UP':'DN',0,-.04,s*.067,.013,bone,.037)
    for(const k of both)button.box(k*.058,-.017,s*.21,.008,.005,.008,283,brass)
  }
  button.label('CALL',0,-.019,.155,.017,ink,.096)
  // Open return-air grille above the coat-room wall.
  const vent=at(7.92,24.11,pi,2.41)
  vent.box(0,-.027,0,1.127,.059,.438,20,ink)
  for(let i=0;i<9;i++)vent.box(0,-.062,(i-4)*.042,1.067,.037,.023,283,jamb)
  for(const s of both)vent.box(s*.557,-.06,0,.027,.063,.436,283,jamb)
}

function serviceCart(c,profile,at,quad){
  // Chrome tubing bent into two short handles, a laminated shelf over
  // a bottle rail and four twin-wheeled casters on separate yokes.
  const a=at(7.11,21.6,0,0,'cart')
  a.shadow(0,0,0,1.73,.941)
  for(const s of both){
    for(const d of both){
      const x=.433*s,y=.247*d
      a.rod([[x,y,.097],[x,y,.854]],.016,283,silver,8)
      for(const h of [.191,.721,.802])a.rod([[x,y,h],[x,y,h+.033]],.024,283,silver,8)
      // The axle trails the steering stem in the direction of travel.
      const shaft=x+.026
      a.rod([[shaft,y-.028,.059,.001],[shaft,y-.026,.059,.049],[shaft,y-.016,.059,.058],
        [shaft,y+.016,.059,.058],[shaft,y+.026,.059,.049],[shaft,y+.028,.059,.001]],.054,20,ink,12)
      for(const j of both){
        a.rod([[shaft,y+j*.028,.059],[shaft,y+j*.037,.059]],.019,283,brass,7)
        a.rod([[shaft,y+j*.033,.059],[x,y+j*.033,.112],[x,y+j*.013,.125]],.011,283,silver,5)
      }
      a.shadow(shaft,y,0,.232,.183)
      a.shadow(shaft,y,0,.137,.093)
    }
    const x=s*.433,X=s*.533
    a.rod([[x,-.247,.852],[x+s*.018,-.247,.903],[X,-.24,.932],[X,-.209,.945],
      [X,.209,.945],[X,.24,.932],[x+s*.018,.247,.903],[x,.247,.852]],.016,283,silver,8)
    a.rod([[X,-.136,.945],[X,.136,.945]],.021,20,ink,8)
    a.rod([[-.432,s*.241,.334],[.432,s*.241,.334]],.008,283,silver,7)
  }
  for(const h of [.231,.817]){
    a.roll(0,0,h-.021,.914,.521,.048,.011,283,silver)
    a.box(0,0,h,.87,.474,.013,210,[.088,.042,.026])
    for(const d of both)a.board(0,d*.267,h-.017,.813,.016,210,walnut)
  }
  for(let i=0;i<3;i++)dish(a,-.307+i*.316,0,.239,.131,1,7+i*2)
  const height=.831
  skirt(a,c,.836,.494,height,.131,bone,c.key^127,quad,2)
  // Half a breakfast on the loose upper tray. The places have been
  // cleared except for a steaming cup and its matching silver pot.
  const z=height+.0018
  const p=dish(a,-.203,.048,z,.143,2,2)
  a.spin(-.203,.048,p,[[.131,0],[.136,.011],[.118,.052],[.092,.078],[.041,.097],[0,.1]],283,silver,19)
  a.spin(-.203,.048,p+.096,[[.024,0],[.013,.018],[.027,.023],[.026,.036],[0,.039]],283,brass,11)
  coffeeCup(a,.076,-.086,z,true,2)
  a.shadow(.239,.093,z,.24,.24)
  a.spin(.239,.093,z,[[.054,0,.71],[.078,.017],[.081,.041],[.072,.107],[.061,.178],[.043,.193],
    [.047,.222],[.056,.227],[.057,.233],[0,.246]],283,silver,19)
  a.spin(.239,.093,z+.246,[[.017,0],[.012,.013],[.017,.02],[0,.029]],283,brass,8)
  a.rod([[.182,.093,z+.048,.029],[.144,.093,z+.081,.023],[.117,.093,z+.161,.014],[.086,.092,z+.178,.013]],.024,283,silver,10)
  a.rod([[.295,.093,z+.067],[.337,.093,z+.068],[.354,.093,z+.156],[.339,.093,z+.188],[.288,.093,z+.191]],.01,20,ink)
  a.steam(.086,.092,z+.178,.146,.271)
  wineglass(a,-.018,.126,z,2)
  const x=-.203
  const normal=[0,-.984,.184]
  a.pane([x-.132,-.323,.637],[.264,0,0],[0,.029,.155],normal,20,bone)
  a.label('ROOM   '+c.roomNumber,x,-.306,.737,.027,ink,.224,{font:'regular',normal})
  a.label('HOT  BREAKFAST',x,-.317,.679,.012,ink,.222,{normal})
  a.box(x,-.282,.802,.049,.048,.067,283,brass)
}
function partition(c,at){
  const h=3.046
  for(const s of both)for(let i=0;i<6;i++){
    const x=s*(3.36-(i+.5)*.56)
    const t=at(x,34.6,0,0,s*c.sign*(i+1))
    // The hinges share one pitch. Dark felt seals the folded edges
    // and a continuous brass pin picks up the light during the turn.
    t.box(0,0,h*.5,.544,.043,h,281,[.62,.512,.387],.406)
    for(const u of both){
      t.box(u*.269,0,h*.5,.011,.061,h,210,walnut,.873)
      t.board(u*.226,-.025,h*.5,.013,h-.21,283,brass,.681)
    }
    for(const z of [.049,.942,h-.061]){
      t.box(0,0,z,.54,.063,.068,210,walnut,.697)
      t.board(0,-.034,z+.014,.521,.011,283,brass)
    }
    t.box(-s*.277,0,h*.5,.006,.026,h,20,ink)
    t.board(0,-.024,.507,.439,.752,210,walnut,.416)
    t.board(0,-.027,.507,.394,.687,210,tint(walnut,.738),.454)
    for(const z of [.241,1.43,2.842]){
      const y=i%2?.014:-.014
      t.rod([[s*.274,y,z-.084],[s*.274,y,z+.089]],.012,283,brass,6)
    }
    if(i===5){
      const x=-s*.18
      t.box(x,-.039,1.243,.09,.024,.489,283,brass)
      t.rod([[x,-.044,1.086],[x,-.109,1.117],[x,-.109,1.374],[x,-.044,1.401]],.013,283,brass)
    }
  }
  const rail=at(0,34.6)
  rail.box(0,0,3.062,6.719,.177,.045,283,tint(brass,.41),.697)
  rail.flat(0,0,.0056,6.671,.054,20,ink,.579)
}

function sideboard(c,profile,at){
  // Staff return. A quiet reflection of the illuminated hotel bar in
  // the breakfast room, offset so the service trolley never meets it.
  const t=at(-8.14,22.31,pi*.5)
  t.box(0,0,.481,4.76,1.31,.91,210,walnut,.47,true)
  t.box(0,0,.947,4.861,1.347,.056,214,bone,.554)
  for(let i=0;i<8;i++){
    const u=(i-3.5)*.581
    t.board(u,-.661,.486,.536,.766,210,tint(walnut,.671),.481)
    t.board(u,-.674,.486,.482,.696,210,walnut,.577)
    t.rod([[u-.074,-.715,.787],[u+.073,-.715,.787]],.014,283,brass)
  }
  for(const x of [-2.167,0,2.167])t.rod([[x,.25,.959],[x,.25,2.014]],.028,283,brass)
  t.box(0,.248,1.989,4.527,.681,.138,210,walnut,.591)
  t.flat(0,.24,1.918,4.31,.569,287,[2.497,1.647,.951],0,false)
  for(const x of [-1.122,1.122]){
    const face=at(-8.14,22.31+x,pi*.5,.974)
    for(let i=0;i<4;i++)dish(face,.323*(i-1.5),-.416,0,.136,0,5+i)
    const n=2+Math.floor(profile.density*5)
    for(let i=0;i<n;i++)for(let j=0;j<2;j++)wineglass(face,-.649+.193*i,j*.203+.129,0,0,j)
    face.box(.92,-.136,.219,.119,.237,.437,20,c.accent)
    face.board(.92,-.257,.224,.098,.403,20,ink)
  }
}

function linenTent(t,x,y,z,rgb){
  // A folded linen sail. It stands on two broad edges with a sewn
  // asymmetric double fold catching the light on the aisle side.
  const a=[x-.063,y-.076,z],b=[x+.063,y-.076,z]
  const u=[0,.152,0],v=[.067,.011,.158],w=[-.059,.011,.158]
  t.pane(a,u,v,unit([-.929,0,.39]),282,rgb)
  t.pane(b,u,w,unit([.936,0,.35]),282,tint(rgb,.76))
  t.pane([x-.056,y-.068,z],u,[.036,.01,.131],unit([-.968,0,.267]),282,tint(rgb,.602))
  t.shadow(x,y,z,.192,.243)
}
function damaskFan(t,x,y,z,sign,quad){
  // A single starched napkin opens at the back. The lower pleats are
  // caught by a narrow plated ring, the upper edge flares unsupported.
  const count=16
  const n=unit([-.786*sign,-.576,.168])
  const tangent=[.591,-.811*sign]
  t.shadow(x,y,z,.191,.213)
  for(let j=0;j<3;j++)for(let i=0;i<=count;i++){
    const a=pi*(i/count-.5)*.844,spread=[.016,.063,.109][j]
    const along=Math.sin(a)*spread,recess=(i%2?.014:-.014)*(.428+.297*j)
    const p=[x+along*tangent[0]+recess*n[0],y+along*tangent[1]+recess*n[1],
      z+.014+j*.029+spread*Math.cos(a)]
    const d=unit([n[0]+.331*Math.sin(a),n[1]+.448*Math.cos(a),.292])
    const rgb=t.colour(bone,d,null,i%2?1.19:.596,282)
    const id=t.vertex(p,d,282,i/count,j*.5,rgb)
    if(i&&j)quad(id-count-2,id-count-1,id-1,id)
  }
  t.spin(x,y,z,[[.027,.001],[.032,.012],[.026,.041]],283,brass,9)
}
function linenRoll(t,x,y,z,accent){
  const rgb=bone.map((v,i)=>.86*v+.22*accent[i])
  t.shadow(x,y,z,.114,.247)
  t.rod([[x,y-.102,z+.028,.003],[x,y-.098,z+.028,.029],[x,y+.097,z+.028,.027],
    [x,y+.099,z+.028,.004]],.026,282,rgb,7)
  t.rod([[x,y-.019,z+.029],[x,y+.019,z+.029]],.032,283,brass,8)
  t.rod([[x,y-.011,z+.029],[x,y+.011,z+.029]],.033,212,accent,7)
}

function cutlery(t,s,near){
  // Matte steel knife and a narrower fork with four tines. The two
  // handles follow the edge of the linen, pointing to the diner.
  for(const a of both){
    const y=a*s*.168
    const l=a>0?.224:.208
    t.flat(0,y,.003,l,.013,283,silver)
    if(near){
      t.flat(0,y*1.249,.003,.198,.013,283,silver)
      t.flat(s*.071,y*1.249,.0037,.049,.032,283,silver)
      t.flat(-s*.076,y,.004,.064,.021,283,tint(silver,.921))
      if(a>0)t.flat(s*.067,y+.004,.004,.097,.022,283,silver)
      else{
        t.flat(s*.054,y,.004,.028,.031,283,silver)
        for(let i=0;i<4;i++)t.flat(s*.085,y+(i-1.5)*.01,.004,.054,.004,283,silver)
      }
    }
  }
}

function coveredPlace(c,at,s,k,j,detail,quad){
  const tier=c.tiers?.[s][k],y=38.4+j*2.1,floor=tier?.z??k*.474
  const x=s*(tier?tier.x-.46:2.59+3.57*k),z=.773+floor
  const t=at(x,y,0,z)
  // A dark woven place mat separates opal china and bright cutlery
  // from the loose table linen. Two satin cords run along its edges.
  t.flat(0,0,-.0006,.514,.603,212,tint(c.accent,1.084))
  for(const side of both)t.flat(.232*side,0,0,.007,.589,282,honey)
  const h=dish(t,0,0,0,.151,detail)
  cutlery(t,s,detail>0)
  if(detail)damaskFan(t,s*.056,-.337,0,s,quad)
  else linenRoll(t,s*.085,-.318,0,c.accent)
  const n=detail>1?18:detail?13:8
  const hinge=[y+.128,z+.031]
  t.spin(0,0,.029,[[.132,0],[.134,.009],[.117,.064],[.084,.093],[.041,.108],[0,.112]],
    295,silver,n,hinge)
  t.spin(0,0,.138,[[.024,0],[.013,.018],[.027,.023],[.022,.032],[0,.033]],295,brass,detail?9:6,hinge)
  t.rod([[-.038,.128,.031],[.038,.128,.031]],.007,283,brass,5)
  const lag=.63+.65*Math.abs(j-2)+.212*k+(s<0?.15:0)
  t.steam(0,-.013,.032,.314,.427,300+lag+.21)
  returnedKey(t,c.roomNumber,h,.883,detail===2||c.repeat&&k===0)
  wineglass(t,s*.224,-.123,.001,detail,0)
  wineglass(t,s*.32,-.058,.001,detail,1,c.finish===1&&j%3===2)
  if(detail>0)wineglass(t,s*.225,.078,.001,1,1)
  // The visitor can pass either bank on the ground floor. Keep the extra
  // settings there, leaving a single reservation at each upstairs place.
  if(c.doublePlaces&&(!c.tiers||!k)){
    const extra=at(x,y+.854,0,z)
    dish(extra,0,0,0,.145,0)
    cutlery(extra,s,false)
    linenRoll(extra,.019,0,.012,c.accent)
    wineglass(extra,s*.195,-.128,0,0,0)
    wineglass(extra,s*.238,.02,0,0,1)
  }
  if(detail>0){
    const formal=at(s*(tier?tier.x+.47:3.52+3.57*k),y,0,z)
    dish(formal,0,0,0,.126,0)
    wineglass(formal,-s*.186,.104,0,0)
    linenRoll(formal,0,0,.011,c.accent)
  }
}

function readingLamp(t,shadeRgb,near){
  const n=near?12:7
  t.shadow(0,0,0,.239,.238)
  t.spin(0,0,0,[[.071,.003,.69],[.069,.016],[.029,.026],[.014,.077],[.011,.293]],283,brass,n)
  t.spin(0,0,0,[[.123,.249],[.126,.263],[.071,.416],[.074,.421]],287,shadeRgb,n+2)
  t.spin(0,0,0,[[.126,.246],[.128,.259]],283,brass,n+2)
  t.spin(0,0,0,[[0,.384],[.022,.423],[0,.441]],283,brass,n)
}
function tableRuns(c,profile,at,quad){
  const rand=stream(c.key^0x21ecb7)
  const condition=profile.disorder
  const shade=c.crystal?[2.17,1.267,.677]:[1.927,1.274,.536]
  const linen=[.841,.796,.693]
  // Static supports beneath twenty-four joined dining tables. The narrow
  // central strip carries the lamps, the place cards and their shadows.
  for(const s of both)for(let k=0;k<3;k++){
    const tier=c.tiers?.[s][k],floor=tier?.z??.474*k
    const x=s*(tier?.x??3.05+3.57*k),a=at(x,45.75,0,floor)
    a.box(0,0,.398,1.52,16.56,.683,210,walnut,1.58,true)
    skirt(a,c,1.577,16.627,.77,.743,linen,c.key^Math.round(x*8761),quad,k?0:1)
    a.flat(0,0,.772,.213,16.633,282,tint(c.accent,1.217),.577)
    for(const d of both)a.flat(d*.087,0,.7726,.008,16.627,282,honey,.664)
    for(let j=0;j<8;j++){
      const y=38.4+j*2.1,z=floor+.774
      const detail=k>0?0:s>0&&j>=1&&j<=3?2:1
      coveredPlace(c,at,s,k,j,detail,quad)
      const u=x+s*(1.106+(rand()-.11)*.158*condition)
      const angle=-s*pi*.5+(rand()-.5)*.481*condition
      diningChair(at(u,y,angle,floor),c.accent,false)
      if(!k&&j%3===2&&profile.density>.53){
        const chi=at(x+s*1.141,y+.831,angle-.12*condition,floor)
        diningChair(chi,c.accent,false)
      }
      if(!tier&&!k&&s<0&&(j===0||j===6)&&condition>.32){
        const chi=at(x+1.191,y+.616,pi*.5-.34*condition,floor)
        diningChair(chi,c.accent,true)
      }
      if(!(j%2))readingLamp(at(x,y+.427,0,z),shade,!k)
      if(!k&&j%2===1){
        const card=at(x,y-.396,0,z)
        card.pane([-.084,0,0],[.168,0,0],[0,.027,.091],[0,-.956,.284],20,bone)
        card.pane([-.084,.056,0],[.168,0,0],[0,-.029,.091],[0,.956,.284],20,bone)
        card.label(c.roomNumber,0,.011,.047,.034,ink,.121,{font:'serif',normal:[0,-.956,.284]})
      }
    }
  }
}
function gardenTables(c,profile,at,quad){
  const rand=stream(c.key^0xadfb151)
  for(const {x,y,radius,phase,chairs} of c.rounds){
    const z=.762,t=at(x,y,0,z)
    skirt(t,c,radius*2,0,0,.733,bone,c.key^Math.round(y*97),quad,1)
    t.shadow(0,0,-z,2.2*radius,2.2*radius)
    if(c.finish)readingLamp(at(x,y,0,z+.003),[1.941,1.416,.761],false)
    for(let i=0;i<chairs;i++){
      const a=phase+i*tau/chairs
      const point=(r,z)=>at(x-Math.sin(a)*r,y+Math.cos(a)*r,a,z)
      const near=c.sideAisle&&x<0
      const r=radius+.211+(near?.057:.244)*profile.disorder*rand()
      const chair=at(x-Math.sin(a)*r,y+Math.cos(a)*r,a+(rand()-.5)*.461*profile.disorder)
      diningChair(chair,c.accent,near?Math.sin(a)<-.54:!c.tiers&&x>0&&y>14)
      const set=point(radius-.216,z+.002)
      if(rand()<.337+profile.clutter*.66){
        dish(set,0,0,0,.133,0)
        if(rand()<.46)linenTent(set,0,0,.012,bone)
        wineglass(set,-.144,-.149,0,0)
      }
    }
  }
  sideboard(c,profile,at)
}

// A 1990s glazed flower pot sits in a narrow scroll-foot stand. The
// climber has a few upright shoots and longer trails falling over the lip.
// Each leaf is its own curled blade with a raised midrib.
function fernStand(at,quad,x,y,seed,weather){
  const rand=stream(seed),soil=.974,t=at(x,y,0,soil)
  const iron=[.041,.039,.034]
  t.shadow(0,0,-soil,.773,.717)
  for(let i=0;i<3;i++){
    const a=i*tau/3+1.384
    const p=(r,h)=>[r*Math.cos(a),r*Math.sin(a),h-soil]
    t.rod([p(.19,.049),p(.216,.038),p(.213,.011),p(.184,.009),p(.168,.063),p(.141,.163),
      p(.151,.706),p(.173,.858),p(.189,.89),p(.207,.861),p(.198,.814)],.0082,283,iron,5)
    t.shadow(...p(.201,0),.132,.122)
  }
  for(const z of [.181,.738,.874]){
    const r=z<.5?.14:z<.8?.154:.173
    t.spin(0,0,z-soil,[[r,0],[r,.019]],283,iron,14)
  }
  t.spin(0,0,0,[[.114,-.244,.371],[.121,-.229],[.13,-.169],[.153,-.046],[.171,-.039],[.174,.018],[.151,.022],[.145,0]],284,[.292,.088,.033],16)
  t.spin(0,0,0,[[.142,.002],[0,.008]],210,[.037,.018,.005],12)
  const leaf=(root,a,tilt)=>{
    const l=.104+.096*rand(),w=(.167+.173*rand())*l
    const C=Math.cos(a),S=Math.sin(a)
    const tone=rand()<.11*weather?[.211,.107,.019]:[.052+.051*rand(),.129+.119*rand(),.027+.034*rand()]
    const d=unit([-C*.46,-S*.46,.84])
    const L=t.colour(tone,d,null,.86+.331*rand(),282)
    const curl=.221+.639*rand()
    for(let i=0;i<4;i++)for(let j=-1;j<2;j++){
      const u=[0,.228,.693,1][i],s=[.11,1,.682,.01][i]*j
      const length=u*l,side=s*w
      const z=length*(tilt-u*curl)-Math.abs(side)*.31
      const q=[root[0]+C*length-S*side,root[1]+S*length+C*side,root[2]+z]
      const n=unit([C*(u-tilt)-.43*j*S,S*(u-tilt)+.43*j*C,.939])
      const id=t.vertex(q,n,282,15+.5*j,u,L)
      if(i&&j>-1)quad(id-4,id-3,id-1,id)
    }
  }
  for(let i=0;i<9;i++){
    const a=i*tau/9+rand()*.45,trail=i%3===0
    const b=trail?.171+.163*rand():.079+.099*rand()
    const h=trail?.19:.25+rand()*.284
    const sag=trail?.419+.221*rand():.021+.153*rand()
    const branch=[]
    for(let j=0;j<=7;j++){
      const f=j/7,r=.021+b*f
      const p=[Math.cos(a+.232*f)*r,Math.sin(a+.232*f)*r,.01+h*f-sag*f*f]
      branch.push(p)
      if(j>=2)leaf(p,a+(j%2?1:-1)*(.337+rand()*.876),trail?-.081:.297+.71*rand())
    }
    t.rod(branch,.003,210,[.113,.073,.03],4)
  }
}

// Matching heavy side hangings and scalloped pelmets above the voiles.
// The ties pull both cloth edges inwards. Across the span the waves hang
// looser and finish in the smaller folds along the weight of the hem.
function drapes(c,at,quad){
  const dye=c.accent.map((v,i)=>.827*v+[.086,.041,.013][i])
  for(const {x,y,X,Y,kind} of c.planes){
    if(kind!=='window'&&kind!=='clerestory')continue
    const high=kind==='clerestory'
    const w=Math.hypot(X-x,Y-y),bays=Math.round(w/(high?3.07:2.22)),l=w/bays
    const sill=high?2.54:1.021,top=high?6.24:3.88
    const bottom=sill-(high?.864:.646),height=top-bottom
    const t=at(.5*(x+X),.5*(y+Y),Math.atan2(y-Y,x-X))
    for(let i=0;i<bays;i++){
      const left=l*i-w*.5
      for(const sign of both){
        const edge=left+(sign>0?0:l)
        const rows=[0,.031,.236,.344,.428,.706,.929,1],n=8
        for(let j=0;j<rows.length;j++)for(let k=0;k<=n;k++){
          const a=k/n,f=rows[j]
          const centre=.147+.041*f+.064*smooth((f-.37)/.6)
          const swing=Math.sin(6.11*a*pi+.525*f+.24*Math.cos(f*5.7+i))
          const pinch=1-smooth(Math.abs(f-.344)/.418)
          const breadth=(high?.456:.313)*(1+.9*f*f)*(1-.614*pinch)
          const u=edge+sign*(centre+(a-.5)*breadth)
          const v=-.148-.026*swing-.021*f-.041*pinch
          const p=[u,v,bottom+f*height+.016*swing]
          const d=unit([.43*sign*Math.cos(6.11*a*pi+.527*f),-1,.071])
          const rgb=t.colour(dye,d,p,.537+.286*swing+.378*pinch,282)
          const id=t.vertex(p,d,282,3+a*.532,f*height,rgb)
          if(k&&j)quad(id-n-2,id-n-1,id-1,id)
        }
        const u=edge+sign*.181,z=bottom+.344*height
        t.rod([[u-.125,-.205,z+.016],[u,-.218,z-.011],[u+.125,-.205,z+.016]],.018,283,brass,5)
      }
      const n=14
      for(let j=0;j<4;j++)for(let k=0;k<=n;k++){
        const a=k/n,f=[0,.047,.16,1][j]
        const sag=.397-.221*Math.sin(pi*a)+.019*Math.cos(27.4*a)
        const p=[left+a*l,-.274-.012*Math.cos(a*48.+i),top-sag+f*(sag+.111)]
        const d=unit([.239*Math.sin(16*pi*a),-1,-.019])
        const id=t.vertex(p,d,282,3+a*l,f*sag,t.colour(dye,d,p,j?.91:1.81,282))
        if(k&&j)quad(id-n-2,id-n-1,id-1,id)
      }
    }
  }
}

function wallLamps(c,at){
  for(const {x,y,z} of c.sconces){
    const t=at(x,y,0,z)
    t.roll(0,-.026,-.156,.128,.052,.326,.012,283,brass)
    t.rod([[0,-.052,-.212],[0,-.147,-.252],[0,-.208,-.23],[0,-.222,-.195],[0,-.222,-.119]],.016,283,brass)
    t.spin(0,-.222,-.171,[[.041,0],[.083,.028],[.083,.049]],283,brass,9)
    t.spin(0,-.222,0,[[.074,-.134],[.093,-.104],[.131,.128],[.127,.139]],287,[3.422,1.978,.799],11)
    t.spin(0,-.222,0,[[.132,.12],[.132,.137],[.115,.141]],283,brass,11)
  }
}
function clockFace(c,at,quad){
  const t=at(c.exitU,59.2,0,4.758)
  function rim(r,R,y,Y,m,rgb){
    const count=51
    for(let i=0;i<=count;i++){
      const a=i*tau/count,dx=Math.sin(a),dz=Math.cos(a)
      const n=unit([dx*(Y-y),r-R,dz*(Y-y)])
      for(let j=0;j<2;j++){
        const p=[dx*(j?R:r),j?Y:y,dz*(j?R:r)]
        const id=t.vertex(p,n,m,i/count,j,t.colour(rgb,n,p,1,m))
        if(i&&j)quad(id-3,id-1,id-2,id)
      }
    }
  }
  rim(.956,1.022,-.021,-.078,210,walnut)
  rim(.913,.956,-.106,-.021,210,walnut)
  rim(.881,.913,-.124,-.106,283,brass)
  rim(0,.881,-.118,-.118,284,[.739,.647,.529])
  rim(.539,.547,-.119,-.119,283,brass)
  // Keep the dial clockwise when the complete room is reflected.
  for(let i=0;i<60;i++){
    const a=i*tau/60,dx=c.sign*Math.sin(a),dz=Math.cos(a)
    const w=i%5?.011:.031,r=i%5?.789:.737,l=.848-r
    t.pane([dx*r-dz*w*.5,-.121,dz*r+dx*w*.5],[w*dz,0,-w*dx],[l*dx,0,l*dz],front,20,ink)
    if(i%5===0)t.label(String(i?i/5:12),dx*.641,-.123,dz*.641,.101,ink,.172,{font:'serif'})
  }
  // The minute hand has almost reached service. Every course is ready.
  t.label('WINTER GARDEN',0,-.124,-.218,.038,ink,.578,{font:'serif',tracking:.151})
  for(const [a,r,w] of [[tau*59/60,.797,.037],[tau*(7/12-1/720),.533,.057]]){
    const dx=c.sign*Math.sin(a),dz=Math.cos(a)
    t.pane([-dx*.094-dz*w*.5,-.141,-dz*.094+dx*w*.5],[dz*w,0,-dx*w],[r*dx,0,r*dz],front,20,ink)
  }
  rim(.001,.054,-.171,-.166,283,brass)
}
function endWall(c,at){
  const arch=at(0,59.2),cream=[.721,.639,.494]
  // Deep pilaster mouldings frame the upper field of each bay.
  for(const s of both){
    const x=c.exitU+s*1.487
    const width=13.42-s*x
    for(let j=0;j<4;j++){
      const u=x+s*(j+.5)*width*.25,l=width*.25-.374
      arch.board(u,-.011,4.489,l,4.329,281,[.574,.442,.316],.539)
      for(const edge of both){
        arch.board(u+edge*l*.5,-.036,4.489,.067,4.394,298,cream,.759)
        arch.board(u+edge*l*.5,-.042,4.489,.014,4.394,283,brass,.759)
        arch.board(u,-.036,4.489+edge*2.166,l,.066,298,cream,.758)
        arch.board(u,-.042,4.489+edge*2.166,l,.014,283,brass,.758)
      }
    }
    const p=at(x,59.2)
    p.box(0,-.097,3.55,.291,.189,7.103,298,cream,.611,true)
    p.box(0,-.149,.446,.423,.278,.892,210,walnut,.549,true)
    p.box(0,-.151,.872,.453,.311,.087,283,brass,.771)
    p.box(0,-.147,6.771,.486,.302,.217,298,cream,.733)
    p.box(0,-.149,6.654,.424,.273,.074,283,brass,.751)
    for(const a of [-.082,0,.082])p.board(a,-.196,3.779,.027,5.531,281,tint(cream,.639),.843)
  }
  arch.box(0,-.121,6.944,26.984,.242,.232,298,cream,1.041)
  arch.board(0,-.249,6.849,26.984,.043,283,brass,1.125)
}
function functionBoard(c,at){
  const t=at(1.957,33.421,-.259)
  t.shadow(0,0,0,.877,.675)
  t.spin(0,0,0,[[.257,.003,.51],[.253,.034],[.093,.052],[.036,.084],[.034,.88]],283,brass,13)
  t.roll(0,0,1.213,.746,.079,.994,.021,210,walnut)
  t.roll(0,-.041,1.213,.711,.024,.947,.011,283,brass)
  t.board(0,-.054,1.213,.676,.91,212,[.056,.034,.024])
  for(const y of [.846,1.263,1.489])t.board(0,-.058,y,.61,.006,283,brass)
  const gold=[.925,.761,.383],font={font:'serif',tracking:.124}
  t.label('Assembly Rooms',0,-.059,1.574,.048,gold,.586,font)
  t.label('PRIVATE',0,-.059,1.393,.047,bone,.562,{font:'regular',tracking:.14})
  t.label('FUNCTION',0,-.059,1.318,.047,bone,.562,{font:'regular',tracking:.14})
  t.label('BREAKFAST',0,-.059,1.135,.038,gold,.492,font)
  t.label(c.hours,0,-.059,1.049,.039,gold,.558,font)
  t.label('Table   '+c.roomNumber,0,-.059,.929,.038,bone,.526,font)
}
function dressRooms(c,at,quad){
  drapes(c,at,quad)
  wallLamps(c,at)
  endWall(c,at)
  clockFace(c,at,quad)
  functionBoard(c,at)
}

export function buildBanquet(room,api){
  const c=room.custom,profile=room.profile
  const at=furniture(api,c)
  serviceRooms(c,profile,at,api.quad)
  fittings(c,at,api)
  dressRooms(c,at,api.quad)
  buffet(c,profile,at,api.quad)
  liftCar(c,at)
  serviceCart(c,profile,at,api.quad)
  partition(c,at)
  gardenTables(c,profile,at,api.quad)
  if(profile.density>.114)fernStand(at,api.quad,6.83,18.269,c.key^3261,profile.age)
  if(profile.density>.469&&(!c.tiers||c.port>0))fernStand(at,api.quad,-4.42,27.566,c.key^741,profile.age)
  if(profile.density>.757&&(!c.tiers||c.port<0))fernStand(at,api.quad,4.42,27.566,c.key^614,profile.age)
  tableRuns(c,profile,at,api.quad)
  if(c.tiers)functionFittings(c,at,api,diningChair)
}

export const banquetVS=`
  if(kind>=280&&kind<=299){
    // Use real room coordinates so polished metal reflects the same
    // service pillars after a world origin shift.
    local=point;
    bool isScreen=kind==289;
    if(isScreen){
      // Alternating hinges are solved from the pitch. Closing a panel
      // changes the start point and angle of every panel downstream.
      float side=sign(coord.y);
      float i=abs(coord.y)-1.,odd=mod(i,2.);
      float fold=1.469*smoothstep(200.89,205.72,encounter);
      float t=-side*(1.-2.*odd)*fold;
      mat2 rot=mat2(cos(t),sin(t),-sin(t),cos(t));
      vec2 pivot=vec2(side*(3.36-i*.56),34.6);
      vec2 start=vec2(side*(3.36-i*.56*cos(fold)),34.6+odd*.56*sin(fold));
      local.xy=start+rot*(point.xy-pivot);
      N.xy=rot*N.xy;
      kind=int(coord.z+.5);uv=vec2(.5);
    }
    if(kind==293||kind==294){
      float opening=smoothstep(100.72,102.1,encounter)-smoothstep(106.65,107.85,encounter);
      local.y+=(kind==293?-1.:1.)*.939*opening;
      kind=283;
    }
    if((kind>=290&&kind<=292)||kind==296||kind==299){
      float turn=smoothstep(102.22,106.42,encounter);
      float bounce=smoothstep(103.5,103.61,encounter)-smoothstep(103.61,103.85,encounter);
      local.x-=4.74*gameBall.z*turn;
      if(kind!=296)local.z+=.0094*bounce+.0016*sin(turn*61.);
      // Cabinet light passes over the linen as the trolley clears the doors.
      if(kind!=292&&kind!=296){
        float outOfCar=smoothstep(.03,.519,turn);
        L*=mix(vec3(1.,.992,1.08),vec3(.926,.791,.736),outOfCar);
      }
      kind=kind==290?283:kind==291?int(coord.y+.5):kind==292?286:kind==296?15:129;
    }
    if(kind==295){
      float k=round((abs(point.x)-2.59)/3.57);
      float j=round((uv.x-38.52)/2.10);
      float t=encounter-(300.63+.65*abs(j-2.)+.212*k+(point.x*gameBall.z<0.?.15:0.));
      bool first=uv.x<27.;
      float phase=first?smoothstep(.91,2.41,encounter):smoothstep(0.,1.18,t);
      float lid=-(first?1.875:1.689)*phase;
      lid+=.022*sin(phase*15.61)*pow(phase,5.);
      mat2 rot=mat2(cos(lid),sin(lid),-sin(lid),cos(lid));
      local.yz=uv+rot*(point.yz-uv);
      N.yz=rot*N.yz;
      kind=283;
    }
    P=local+vec3(0.,offset,0.);
    if(isScreen)local=point;
    if(kind==286){
      // Store a world-space volume centre. The sampling plane turns
      // towards the lens, so a plume cannot vanish edge-on.
      vec3 base=local-vec3((uv.x-.5)*L.x*gameBall.z,0.,uv.y*L.y);
      local=base+vec3(0.,offset,0.);
      P=local+vec3(normalize(rt.xy),0.)*(uv.x-.5)*L.x+vec3(0.,0.,uv.y*L.y);
    }
  }
  ${serviceMotion}
`

export const banquetFS=`
  if(kind==280){
    // Cream limestone, sawn in 24 inch squares. The aisle edge has a
    // pair of green marble inlays and a separate thin brass fillet.
    vec2 grid=local.xy/.608;
    vec2 cell=floor(grid);
    float variation=hash(cell),d=edge(abs(fract(grid+.5)-.5));
    float joints=line(d,.0031);
    vec2 sawn=local.xy*vec2(.31,.43)+variation;
    vec3 vein=tex(plaster,sawn),chip=tex(patina,sawn*4.3);
    float alt=local.y>31.?min(local.y-35.3,58.533-local.y):min(local.y-7.074,27.744-local.y);
    float band=abs(min(1.894-abs(local.x),alt));
    float trim=line(band-.161,.048)+line(band-.297,.014);
    float brass=line(band-.222,.003);
    c=mix(vec3(.526,.443,.337),vec3(.078,.104,.087),trim);
    c*=.392+.536*vein.r+.312*chip.g+.151*variation+.097*dirt.g;
    c=mix(c,vec3(.36,.222,.086),brass);
    if(uv.x>1.5){
      // Five narrow strips to a block, laid in alternate directions.
      vec2 block=mat2(.7071,-.7071,.7071,.7071)*local.xy/.374;
      vec2 key=floor(block);
      vec2 course=fract(block);
      if(mod(key.x+key.y,2.)>.5)course=course.yx;
      course.y*=5.;
      float phase=hash(key+floor(course.y)*vec2(.73,.619));
      vec2 grain=course*vec2(.17,.14)+phase;
      vec3 oak=tex(wear,grain)+.407*tex(patina,grain*vec2(1.37,7.44));
      float groove=edge(abs(fract(course+.5)-.5));
      joints=line(groove,.008);
      vec3 parquet=vec3(.367,.144,.049)*(.626+.36*oak.r+.29*oak.g+.35*phase);
      c=mix(parquet,vec3(.084,.031,.011),min(1.,trim));
      c=mix(c,vec3(.514,.343,.113),brass);
    }
    c*=1.-.52*joints-.262*muck;
    vec3 rail=normalize(n+vec3((chip.gb-.5)*.021,0.));
    float polish=1.-.27*muck-.24*upkeep.z;
    polished=.936*polish;
    highlight(reflect(-v,rail),.058+.057*finish.r+.054*joints,.456*polish);
  }else if(kind==281){
    // Flocked vertical stripes sit under a warmer, matt plaster frieze.
    vec2 rail=vec2(dot(local.xy,vec2(-n.y,n.x)),P.z);
    float pitch=fract(rail.x/.137);
    float stripe=.049*line(pitch-.5,.209)+.078*line(abs(pitch-.5)-.297,.017);
    vec3 backing=tex(plaster,rail*.543);
    float flock=tex(brocade,rail/vec2(.53,-.68)).g;
    c=vec3(.824+.212*backing.r+.091*dirt.g-stripe);
    if(uv.x<1.5)c*=1.+(.226-flock)*(.23+.35*upkeep.w);
    else if(uv.x>3.5)c*=vec3(1.17,1.22,.511);
    c*=1.-.327*muck*(.17+.83*lower)-.113*upkeep.y*finish.g;
  }else if(kind==282){
    // The hem has a dobby-woven band running in the weft. Keep the
    // high-frequency linen weave within the local sample footprint.
    vec2 grain=vec2(dot(local.xy,vec2(-n.y,n.x)),P.z);
    if(abs(n.z)>.745)grain=local.xy;
    vec3 cloth=tex(carpet,grain*vec2(2.33,1.98));
    float age=.27*finish.r*upkeep.y;
    float weave=.163*(cloth.r-.5)+.086*(tex(patina,grain*4.9).g-.45);
    float border=abs(n.z)<.63?.045*line(uv.y-.112,.036)+.131*line(uv.y-.065,.003):0.;
    c=vec3(.953+weave-border-age-.22*muck);
    if(uv.x>14.1&&uv.x<15.9){
      float mid=abs(uv.x-15.);
      float ribs=line(abs(fract(uv.y*5.4-mid*2.99)-.5),.016);
      c*=.93+.296*line(mid,.011)+.172*ribs+.139*tex(wear,uv).r;
      highlight(reflect(-v,n),.171,.173);
    }else if(uv.x>2.&&uv.x<12.){
      // Chronically backlit, dusty silk with a damask-woven pelmet.
      float leaf=tex(brocade,vec2(uv.x-3.,-uv.y)/vec2(.416,.531)).g;
      c*=.713+1.39*leaf;
      c+=leaf*vec3(.318,.236,.146);
    }else{
      float motif=tex(brocade,grain/vec2(.298,.356)).r;
      c*=1.+.118*(motif-.23);
    }
    spec=vec3(.033,.023,.014)*pow(1.-facing,3.)*min(.76,L.g);
  }
  if(kind==283||kind==285){
    // Approximate distant reflection in a curved chafing dome by
    // intersecting a ray with the actual side lights of this room.
    // The centre aisle, glowing lantern and dark chair backs make
    // distinct bands on the spun level rings, even in a still frame.
    bool hall=local.y>34.6;
    float X=hall?13.54:11.84;
    vec3 brush=tex(patina,plane*vec2(1.17,8.35));
    bool cab=local.y>18.91&&local.y<24.13&&abs(local.x)>5.92;
    float bend=cab?.00183:.009+.015*upkeep.z;
    vec3 normal=normalize(n+vec3(brush.rg-.5,finish.g-.5)*bend);
    vec3 ray=reflect(-v,normal);
    float flight=max(.01,(X-sign(ray.x)*local.x)/max(.04,abs(ray.x)));
    vec3 hit=local+flight*ray;
    float head=hall?6.24:3.88,sill=hall?2.54:1.04;
    float pane=fract((hit.y-(hall?34.755:10.82))/(hall?2.037:1.094));
    float lightwell=smoothstep(sill-.36,sill+.13,hit.z)*(1.-smoothstep(head-.07,head+.32,hit.z))
      *smoothstep(.0,.13,min(pane,1.-pane))*smoothstep(.17,.61,abs(ray.x));
    float floorLight=1.-smoothstep(-.224,-.075,ray.z);
    float lamp=smoothstep(.04,.44,ray.z)*(1.-smoothstep(.69,.87,ray.z));
    float chair=sin(5.*ray.x+3.1*ray.y+local.y*.71);
    float dark=(1.-smoothstep(.012,.194,abs(ray.z+.012)))*(.74+.206*chair);
    float rim=pow(1.-facing,4.);
    vec3 stage=vec3(.098,.077,.061)+vec3(.391,.277,.18)*floorLight
      +vec3(.332,.281,.195)*lamp*(.635+.38*chair)+vec3(1.04,1.29,1.37)*lightwell;
    stage*=1.-.896*dark;
    if(cab)stage*=.61+.28*max(n.z,0.);
    if(local.y>12.85&&local.y<14.76&&P.z>.919&&P.z<1.6){
      float t=(1.68-P.z)/max(.001,ray.z);
      vec2 canopy=abs(local.xy+ray.xy*t-vec2(0.,13.915));
      float shade=(1.-smoothstep(.213,.254,canopy.y))*(1.-smoothstep(2.17,2.324,canopy.x));
      float tube=(1.-smoothstep(.11,.147,canopy.y))*(1.-smoothstep(.39,.474,abs(mod(canopy.x+.885,1.77)-.885)));
      float upright=exp(-174.*abs(abs(local.x+t*ray.x)-2.197));
      stage=mix(stage,vec3(.053,.028,.011)+vec3(1.284,.928,.622)*tube,shade);
      stage*=1.-.52*upright;
    }
    if(kind==285){
      float a=clamp(.174+.462*rim+.296*lightwell+.23*smoothstep(.949,.99,uv.y),.119,.913);
      vec3 crystal=sqrt(stage*.687)+vec3(.113,.148,.154);
      crystal+=vec3(.33,.352,.369)*rim;
      outColor=vec4(clamp(crystal,.038,.99),a);return;
    }
    vec3 alloy=clamp(L/(.033+max(max(L.r,L.g),L.b)),.065,1.);
    float gain=smoothstep(.009,.31,L.g);
    c=vec3(.221+.174*brush.g-.162*muck);
    spec=(stage+vec3(.268,.331,.276)*rim)*mix(vec3(1.),alloy,.83)*(.11+.725*gain);
    spec*=.843+.267*brush.g-.428*muck;
    lobeTint=mix(vec3(1.),alloy,.65);
    highlight(ray,.033+.038*muck+.016*upkeep.z,1.065*(.145+.855*gain));
  }
  if(kind==284){
    c=vec3(.933+.076*dirt.g+.062*finish.b-.203*muck);
    float rim=pow(1.-facing,3.);
    highlight(reflect(-v,n),.037+.044*finish.r,.353+.443*rim);
    spec=vec3(.103,.111,.117)*rim;
  }else if(kind==286){
    // Five samples through a hand-sized column, advected upwards
    // continuously. Only a faint wisp survives above the coffee pot.
    float age=encounter-L.z;
    float gate=L.z<0.?.641:smoothstep(.0,.442,age)*(.312+.688*(1.-smoothstep(.97,4.73,age)));
    if(gate<.002)discard;
    vec3 q=P-local;
    float vapour=0.;
    for(int i=0;i<5;i++){
      vec3 pos=q+v*L.x*(.185*float(i)-.37);
      float h=pos.z/L.y;
      vec2 p=pos.xy/L.x;
      float time=seconds*(L.z<0.?.48:.35);
      vec2 id=local.xy*.091;
      vec3 swirl=tex(patina,id+vec2(h*.437-time*.471,p.x+.26*p.y));
      p-=h*(swirl.gb-.5)*.658;
      p.x+=.107*h*sin(h*10.82-6.46*time+id.y);
      float wisps=tex(patina,id+vec2(.88*p.x+.39*p.y,h*.871-time)).g;
      float thickness=1.-smoothstep(.04,.325+.067*h,length(p));
      vapour+=thickness*(.11+.89*smoothstep(.271,.681,wisps))
        *smoothstep(.0,.1,h)*(1.-smoothstep(.08,.93,h));
    }
    outColor=vec4(.967,.938,.872,min(.411,gate*vapour*.258));return;
  }else if(kind==287){
    float chin=1.-.146*pow(1.-facing,2.);
    c=vec3(chin*(.813+.38*tex(diffuser,plane*.77).r));
    if(P.z<1.61&&local.y>37.){
      float pleat=.87+.13*cos(uv.x*125.66);
      c*=pleat*(1.-.393*line(uv.y-.314,.038));
    }
  }else if(kind==288){
    // A voile pulled across milky glazing. The exterior light survives
    // in the troughs, while each wide fold warms at its crown.
    float fold=cos(uv.x*116.24+uv.y*.293+sin(uv.x*37.1)*.92);
    float fall=.837+.112*fold+.043*cos(uv.x*219.17);
    float sky=.52+.588*smoothstep(.21,.89,uv.y);
    float shadow=1.-.22*exp(-19.*edge(.5-box));
    c=mix(vec3(.901,.993,1.045),vec3(1.11,.976,.765),.68-.366*uv.y);
    c*=sky*fall*shadow*(.91+.182*tex(plaster,plane*.228).g);
  }else if(kind==297){
    vec2 q=local.xy/.486;
    vec2 d=abs(fract(q)-.5);
    float reel=line(length(d)-.192,.02)+line(abs(d.x-d.y),.014);
    float dotting=1.-smoothstep(.011,.092,length(d));
    vec3 nap=tex(carpet,local.xy*1.617);
    c=vec3(.496+.89*nap.g-.186*muck)+vec3(.613,.452,.173)*(reel+dotting);
  }else if(kind==298){
    vec2 q=plane*vec2(.82,1.24);
    c=vec3(.755+.293*tex(plaster,q).r+.114*finish.g-.216*muck);
  }
`
