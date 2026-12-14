// The last coat check. An indexed conveyor, a brass tally and an open
// instrument case. Everything beyond the ticket desk is left unattended.
const {PI,sin,cos,hypot,min,max,floor,ceil,abs}=Math
const TAU=2*PI,both=[-1,1]
const pitch=TAU/28,travel=3*pitch,hookHeight=2.286
const clamp=(v,a,b)=>max(a,min(v,b))
const ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)}
const ramp=(t,a,b)=>ease((t-a)/(b-a))
const pulse=(t,a,b,f)=>ramp(t,a,a+f)*(1-ramp(t,b-f,b))
const choose=(r,items)=>items[floor(r()*items.length)]
const plus=(a,b)=>a.map((v,k)=>v+b[k]),minus=(a,b)=>a.map((v,k)=>v-b[k])
const scale=(a,w)=>a.map(v=>v*w),mix=(a,b,w)=>a.map((v,i)=>v+(b[i]-v)*w)
const cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X]
const unit=a=>scale(a,1/(hypot(...a)||1))
const up=[0,0,1],down=[0,0,-1],front=[0,-1,0],back=[0,1,0],east=[1,0,0],west=[-1,0,0]
const bronze=[.318,.177,.058],brass=[.623,.427,.167],gold=[.796,.539,.173]
const dark=[.049,.039,.028],iron=[.064,.067,.067],steel=[.682,.702,.678]
const claret=[.187,.025,.023],ink=[.026,.019,.016],paper=[.789,.736,.588],milk=[.952,.901,.753]
const warm=[1.23,.896,.539],opal=[1.148,.981,.699],cool=[.721,.941,1.228]
const paints=[
  // Lower wall, upper wall, moulding, floor, counter, enamel sign
  [[.176,.252,.225],[.584,.559,.469],[.297,.325,.264],[.415,.397,.328],[.147,.071,.036],[.036,.087,.071]],
  [[.334,.265,.181],[.621,.581,.469],[.504,.417,.312],[.384,.316,.257],[.217,.106,.045],[.125,.027,.014]],
  [[.274,.319,.344],[.621,.617,.536],[.413,.407,.371],[.434,.449,.389],[.096,.066,.044],[.033,.057,.091]],
  [[.25,.236,.192],[.547,.501,.412],[.37,.336,.27],[.391,.334,.246],[.194,.102,.056],[.058,.047,.034]],
  [[.396,.282,.235],[.709,.618,.511],[.518,.452,.367],[.513,.456,.356],[.226,.119,.043],[.121,.029,.036]]
]
function sample(n){
  return ()=>{
    n=n+0x9e3779b9|0
    let a=Math.imul(n^(n>>>16),0x7feb352d)
    a=Math.imul(a^(a>>>15),0x846ca68b)
    return ((a^(a>>>16))>>>0)/4294967296
  }
}
function palette(profile){
  const [tile,paint,trim,floor,wood,sign]=paints[floorIndex(profile.style,paints.length)]
  const {age,material}=profile
  const rest=1-.19*age
  return {tile:material==='yellow'?[.563,.455,.196]:tile,
    paint:material==='yellow'?[.696,.589,.298]:scale(paint,rest),trim,floor,
    wood:scale(wood,1-.23*age),sign}
}
const floorIndex=(n,count)=>min(count-1,Math.floor(count*n))

export function planCloakroom({profile:p,entry,sign:g,wall,node,aim,depth,H}){
  const key=p.seed^0x9ad4b631,r=sample(key)
  const {age,clutter,complexity,density,scale:size,wear,weirdness}=p
  // Main hall with lower intersecting galleries. A short approach keeps
  // both room seams outside the bright strip under the vault.
  const A=4.21+1.17*r(),B=22.54+1.86*r()
  const x=clamp(entry+g*(.39+2.01*r()),-6.48,6.48),y=A+9.34+1.12*r()
  const radius=2.357+.182*r(),counter=radius+1.345+.317*r()
  const height=3.63+.62*size+.37*r(),rise=.876+.768*complexity+.48*r()
  const span=4.213+.488*r()+.32*size
  const narrow=6.103+.529*size+1.24*r(),broad=7.966+.606*size+1.247*r()
  const left=x-(g>0?narrow:broad),right=x+(g>0?broad:narrow)
  const gate=clamp(x+g*(2.68+1.229*r()),-6.39,6.39)
  const exit=clamp(gate+g*(1.053*r()-.256),-6.04,6.04)
  const lobby=1.648+.584*r(),annex=2.421+.914*r(),endHeight=3.02+.464*r()
  const sideGate=r()<.368,number=r()<.381+.36*weirdness?17:11+floor(63*r())
  const sections=4+floor(1.37*complexity+1.418*r()),night=r()<.33+.18*wear
  const wing=choose(r,['LEFT LUGGAGE','CLOAK ROOM','CLOAKROOM','LOST PROPERTY'])
  const tone=palette(p),outer=y-counter
  // A low rail and a plate of keys belong to the counter. The quiet
  // returning stop is omitted when loose belongings have been removed.
  const rail={x,y:y-radius,z:2.31}
  const token={x:x-g*.119,y:outer+.183,z:1.034}
  const instrument={x:gate-g*(annex-.498),y:B+4.57,z:.752}
  const custom={type:'cloakroom',key,sign:g,number,wing,A,B,x,y,radius,counter,
    height,rise,span,left,right,gate,annex,endHeight,lobby,sideGate,sections,night,tone,
    ball:{x,y},rail,token,instrument,noAuto:true,practicals:[],occluders:[],stops:[],
    slots:[],lanterns:[],bays:[],piers:[],railLights:[]}
  const occlude=(x,y,a,w,d,z,Z)=>custom.occluders.push([{x,y,a},w,d,z,Z])
  const light=(x,y,z,power,color,w=.225,d=w)=>custom.practicals.push([x,y,z,power,...color,w,d])
  const pendant=(x,y,z,at,power,color,form=0)=>{
    custom.lanterns.push({x,y,z,at,power,color,form})
    if(power)light(x,y,z,power,color,form?.214:.178)
  }
  const pier=(x,y,w,d,h)=>{
    wall(x-w*.5,y-d*.5,x+w*.5,y+d*.5,0,h)
    custom.piers.push({x,y,w,d,h})
  }
  const cross=(a,b,y,dx,half,h,hole=2.349)=>{
    wall(a,y,dx-half,y+.193,0,h)
    wall(dx+half,y,b,y+.193,0,h)
    wall(dx-half,y,dx+half,y+.193,hole,h)
  }
  // Returns run to the same face as the casings of the next room.
  cross(entry-lobby,entry+lobby,0,entry,1.2,H,2.243)
  cross(left,right,A-.193,entry,1.272,height,2.417)
  cross(left,right,B,gate,1.392,height,2.544)
  cross(gate-annex,gate+annex,depth-.193,exit,1.2,endHeight,2.241)
  for(const s of both){
    wall(entry+s*lobby,.193,entry+s*(lobby+.185),A-.193,0,2.76)
    wall(gate+s*annex,B+.193,gate+s*(annex+.188),depth-.193,0,endHeight)
    const a=s>0?right:left
    wall(a,A,a+s*.198,B,0,height)
  }
  // The clock, pendant positions and shelf runs all use the same
  // division of the nave. A bay can be a shuttered counter or hold racks.
  const cell=(B-A)/sections
  for(const side of both){
    const u=side>0?right:left
    for(let i=0;i<sections;i++){
      const y0=A+i*cell,c=y0+.5*cell
      const k=key^Math.imul(i+1+(side===g?101:811),0x81012e7)
      const dice=sample(k)
      if(i)pier(u-side*.201,y0,.402,.414,height)
      const gateBay=side!==g&&i===(sideGate?1:sections-2)
      let mode=gateBay?'shutter':dice()<.187?'notice':dice()<.697?'racks':'seats'
      const standBay=1+(key>>>11)%(sections-2)
      if(side===g&&i===standBay)mode='seats'
      if(side===g&&i===(standBay+1)%sections)mode='racks'
      const width=cell-.749
      const b={x:u,y:c,a:-side*PI*.5,side,mode,key:k,width,index:i}
      custom.bays.push(b)
      if(mode==='racks'&&density>.06)occlude(u-side*.37,c,b.a,width,.692,.087,1.998)
      if(mode==='seats'&&density>.067)occlude(u-side*.34,c,b.a,width,.568,.164,.47)
      const live=dice()>.328+.362*wear
      pendant(u-side*1.28,c,height-.741,height,live?.824:0,i%3===0?warm:opal,1)
    }
  }
  for(const z of [.32,.749])pendant(entry,A*z,2.442,H,z<.4?.598:.861,opal)
  for(let i=0;i<3;i++){
    const v=B+(depth-B)*(.18+.31*i)
    pendant(gate,v,endHeight-.527,endHeight,i===2&&night?.272:.734,i===1?opal:warm)
  }
  // Filtered daylight enters the ribbed roof, occasionally over an
  // unlit end bay. The independent lamps below it can remain warm.
  for(let i=0;i<sections;i++){
    const v=A+cell*(i+.5),blue=night?.165:1.381
    light(x,v,height+rise-.277,blue*(1-.186*age),night?[.515,.741,1.15]:cool,2.37,cell*.451)
    for(const s of both){
      const on=i===0||i===sections-1||r()>.228+.414*wear
      const half=span*.793
      pendant(x+s*half,v,height-.586,height+rise*(1-.793*.793),on?.902:0,opal,1)
    }
  }
  const total=28
  for(let i=0;i<total;i++){
    const rng=sample(key^Math.imul(i+51,0x3e175))
    const a=i*pitch-g*travel
    const hero=i===0
    // Keep an extra gap beside the solitary full-width hanger. In dense
    // rows the coats themselves hang edge-on, as in a working cloakroom.
    const empty=i===1||i===total-1
    const hanger=hero||(!empty&&rng()<.285+.748*density)
    const worn=hanger&&!hero&&density>0&&clutter>0&&rng()<.638*clutter+.511*density+.14
    const slot={key:floor(rng()*0x7fffffff),a,hero,hanger,worn,number:number+i}
    custom.slots.push(slot)
  }
  for(let k=0;k<8;k++){
    const a=k*TAU/8,s=sin(a),c=cos(a)
    const X=x+(radius+.618)*s,Y=y-(radius+.618)*c
    const on=k===0||k===1||k===7||r()>.19+.31*wear
    if(on)light(X,Y,2.572,k===0?.655:.427,opal,.403,.193)
    custom.railLights.push(on)
  }
  const spread=2.314+.153*r()
  custom.spread=spread
  for(let k=-6;k<=6;k++){
    const a=k*spread/6.5,w=counter*2*Math.tan(spread/13)
    const mid=counter-.316
    occlude(x+sin(a)*mid,y-cos(a)*mid,-a,w,.606,.022,.973)
  }
  // An extra pair of small recesses flank the collection counter.
  for(const s of both){
    const X=x+s*(span+.492)
    for(const v of [A+.459,B-.461]){
      if(abs(X-(v<y?entry:gate))<1.977)continue
      pier(X,v,.62,.944,height)
    }
  }
  if(density>.067){
    occlude(instrument.x,instrument.y,-g*PI*.5,1.94,.478,.189,.455)
    if(clutter>0){
      occlude(instrument.x+g*.04,instrument.y,-g*PI*.5,.927,.314,.466,.562)
      occlude(instrument.x-g*.183,instrument.y,-g*PI*.5,.928,.031,.573,.897)
    }
    light(instrument.x+g*.386,instrument.y,1.963,.447,opal,.163,.117)
    const near=gate+g*(annex-.464)
    occlude(near,B+2.79,g*PI*.5,2.643,.738,.064,1.317)
  }
  // Approach squared to the counter, then step sideways into the public
  // gallery. Round off the corners only beyond the operator's mark.
  const rpath=counter+1.392+.393*r(),hold=outer-1.026
  node(entry,A+.931,1.13)
  node(x,A+1.782,1.14)
  node(x,hold-.502,.362)
  node(x,hold,.258)
  node(x+g*rpath*.465,hold,.827)
  node(x+g*rpath*.89,y-.547*rpath,1.441)
  node(x+g*rpath,y+.142*rpath,1.797)
  node(x+g*rpath*.823,y+.848*rpath,1.497)
  node(gate,B-1.843,1.371)
  node(gate,B+1.07,1.099)
  const tilt=gate-g*(annex-2.136)
  node(tilt,B+3.64,.97)
  node(tilt,B+5.558,.989)
  node(exit,depth-1.749,1.111)
  custom.stops.push({type:'claim',x,y:hold,sign:g,atX:x,atY:rail.y,z:1.721})
  if(density>.067&&clutter>0)custom.stops.push({type:'leftCase',x:tilt,y:B+3.64,sign:g,
    atX:instrument.x,atY:instrument.y,z:instrument.z})
  aim(x,y-radius)
  aim(x+g*radius,y+.339)
  aim(gate,B)
  return {custom,exit,door:2.4}
}

export function railTravel(t){
  return travel*ramp(t,.84,5.18)
}
export function cloakLook(c,type,t){
  const {x,y,radius,token,instrument,sign:g}=c
  if(type==='leftCase'){
    const slip=pulse(t,.723,3.669,.724)
    return {atX:instrument.x+g*.095*slip,atY:instrument.y+g*.223*slip,
      Z:instrument.z-.083*slip,zoom:.517*slip,lower:.147*slip,
      kick:0,lean:.058*slip,hush:.62*slip}
  }
  const tray=pulse(t,-.364,2.525,.896),follow=pulse(t,1.56,6.33,1.02)
  const a=-g*(travel-railTravel(t-.265))*follow
  const X=x+radius*sin(a),Y=y-radius*cos(a)
  const read=pulse(t,3.532,7.311,1.257),lift=pulse(t,1.277,3.506,.686)
  const z=1.69+.294*lift+.237*read
  return {atX:X+(token.x-X)*tray,atY:Y+(token.y-Y)*tray,Z:z+(token.z-z)*tray,
    zoom:.464*pulse(t,.073,1.529,.468)+.836*read,lower:.184*tray,
    lean:.043*tray-.016*read,kick:.016*lift,hush:.72*pulse(t,-.09,7.31,.91)}
}

// Relative time comes from the operator's physical stop. Every carrier is
// indexed by the same 28-tooth wheel. Pendulate each hook about its own
// axle after accelerating and again when the brake takes up the chain.
// The sign decals ride with the hook, in the engine's transparent pass.
export const cloakVS=`
  if(kind>=220&&kind<=229){
    vec2 q=point.xy-gameBall.xy;
    float start=max(0.,encounter-.84);
    float stop=max(0.,encounter-4.841);
    float angle=gameBall.z*.673198426*smoothstep(.84,5.18,encounter);
    mat2 drum=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
    if(kind!=220){
      float a=round(atan(q.x,-q.y)*4.45633841)*.224399475;
      vec2 t=vec2(cos(a),sin(a));
      float loan=smoothstep(.96,1.,cos(a+gameBall.z*.673198426));
      float speed=5.164+3.377*loan+.229*sin(a*8.);
      float brake=sin(speed*stop)*exp(-(.834-.209*loan)*stop);
      float take=sin(speed*start)*exp(-1.045*start);
      float tilt=gameBall.z*((.046+.086*loan)*brake-.034*take);
      mat2 swing=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt));
      vec2 dist=vec2(dot(t,q),point.z-2.286);
      vec2 pos=swing*dist-dist;
      q+=t*pos.x;P.z+=pos.y;
      vec2 line=vec2(dot(t,norm.xy),norm.z);
      vec2 turn=swing*line-line;
      N+=vec3(t*turn.x,turn.y);
    }
    P.xy=gameBall.xy+drum*q+vec2(0.,offset);
    N.xy=drum*N.xy;
    L*=.943+.102*pow(abs(sin(4.*atan(q.x,-q.y)+4.*angle)),2.);
    if(kind==220||kind==221)kind=43;
    else if(kind==222)kind=29;
    else if(kind==227)kind=237;
    else if(kind==228)kind=31;
    else if(kind==229)kind=129;
  }
  if(kind==230||kind==231||kind==239)local.y=point.y;
`

export const cloakFS=`
  }else if(kind>=223&&kind<=226){
    // U follows the circumference of a cut pattern. The overcheck and
    // woven twill go around elbows, along the backs and under collars.
    vec2 q=uv*vec2(1.03,1.);
    vec3 warp=tex(carpet,q*vec2(1.38,.971));
    vec3 nap=tex(patina,q*1.832);
    float cuff=1.-smoothstep(.0,.109,uv.y);
    float relief=pow(1.-facing,2.117);
    c=vec3(.497+.746*warp.g+.237*nap.b+.168*warp.b);
    c*=1.-.231*nap.r*abrasion*(.49+.51*cuff);
    float weave=(q.x+q.y*.63)*381.;
    c*=1.+.093*cos(6.283*weave)*(1.-smoothstep(.24,.54,fwidth(weave)));
    if(kind==224||kind==226){
      vec2 yarn=abs(fract(q*18.7)-.5);
      float visible=1.-smoothstep(.149,.711,max(fwidth(q.x),fwidth(q.y))*18.7);
      float a=kind==224?min(yarn.x,yarn.y):yarn.y;
      float check=.47*(1.-smoothstep(.085,.132,a))+.154*line(a-.175,.027);
      c*=1.+visible*(check-.136);
    }
    float wax=kind==225?.14:.015;
    c+=vec3(.19,.178,.161)*relief;
    highlight(reflect(-v,n),.19+.246*nap.b,wax);
  }else if(kind==230){
    // Waxed terrazzo. The radial inlay follows the fitted counter,
    // interrupted at the staff entrance. The aggregate stays room-local.
    vec2 q=local.xy-gameBall.xy;
    float radius=abs(uv.x);
    float d=length(q)-radius;
    float mo=1.-smoothstep(.018,.19,abs(n.z-1.));
    vec2 tile=local.xy/.674;
    vec2 edgeT=abs(fract(tile)-.5);
    float joint=line(.5-max(edgeT.x,edgeT.y),.00249);
    vec3 age=tex(patina,local.xy*.508);
    vec3 chips=tex(ceiling,local.xy*.787);
    float stone=hash(floor(tile));
    float aggregate=(chips.r-.63)*.51+.291*(age.g-.5);
    vec2 bead=local.xy*147.;
    float fleck=hash(floor(bead));
    float fade=1.-smoothstep(.32,1.28,max(fwidth(bead.x),fwidth(bead.y)));
    float brass=line(d-.649,.009)+line(d-.776,.008);
    float ribbon=smoothstep(.64,.658,d)*(1.-smoothstep(.766,.785,d));
    float arc=1.-smoothstep(2.26,2.34,abs(atan(q.x,-q.y)));
    c=vec3(.978+.108*stone+aggregate+.29*(fleck-.5)*fade-.47*joint);
    if(uv.x<0.){
      // Narrow oak boards alternate head joints across the public floor.
      float row=floor(local.x/.122);
      vec2 plank=vec2(local.x/.122,local.y/1.316+.5*mod(row,2.));
      vec2 left=abs(fract(plank)-.5);
      float gap=line(.5-left.x,.005)+line(.5-left.y,.00083);
      vec3 grain=tex(patina,local.xy*vec2(1.37,.158)+vec2(0.,row*.374));
      c=vec3(.614+.358*grain.b+.296*grain.g+.139*hash(floor(plank))-.361*gap);
    }
    c*=1.-.18*muck-.32*age.r*soil-.13*age.g*abrasion;
    c=mix(c,c*vec3(.231,.353,.318),ribbon*arc);
    c=mix(c,vec3(1.491,1.18,.66),min(1.,brass)*arc);
    c*=1.-.41*exp(-abs(d+.093)*14.)*arc;
    c*=1.-.46*exp(-.94*sqr(d+1.54));
    vec3 ray=reflect(-v,n);
    float rough=.107+.108*age.b+.073*abrasion;
    polished=.84*(1.-joint*.78);
    highlight(ray,rough,.119+.087*brass);
    // Blur the high, diffuse roof in the wax. The glass sits on the
    // same vault axis as the ribs. Opaque fittings break up the return.
    float pass=abs(q.x+ray.x*abs(uv.y)/max(.111,ray.z));
    float sky=(uv.y<0.?.14:1.)*(1.-smoothstep(.428,2.37,pass))*smoothstep(.054,.211,ray.z);
    spec+=vec3(.034,.044,.057)*sky*(1.-.48*age.r)*smoothstep(.06,.68,L.g)*mo;
  }else if(kind==231){
    vec3 paint=tex(plaster,plane*vec2(.367,.426));
    float chip=paint.b+.55*finish.r+.16*dirt.r;
    float stain=.128*muck+.241*lower*soil;
    c=vec3(.747+.231*paint.g+.281*finish.b-stain);
    c*=1.-abrasion*.26*smoothstep(.84,1.33,chip)*lower;
    highlight(reflect(-v,n),.214,.051);
  }else if(kind==232){
    // Slightly ribbed opal glass. L is the measured lamp output.
    float stripe=.5+.5*cos(150.8*uv.x);
    c=vec3(.89+.098*stripe+.206*facing+.025*finish.r);
    highlight(reflect(-v,n),.068,.271);
  }else if(kind==233){
    vec3 metal=tex(patina,uv*vec2(.821,1.39));
    float oxide=abrasion*smoothstep(.48,.91,metal.r+.173*metal.g);
    c=vec3(.697+.338*metal.g+.22*finish.b);
    c=mix(c,vec3(.282,.58,.469),oxide);
    vec3 ray=reflect(-v,n);
    lobeTint=vec3(1.,.817,.411);
    highlight(ray,.071+.081*metal.b,.642);
    spec=lobeTint*.059*pow(abs(ray.z),3.4);
  }else if(kind==234||kind==235||kind==236){
    // Pigskin, buckram and the rubbed nap of the fitted instrument case.
    vec3 leather=tex(patina,plane*2.761);
    vec3 grain=tex(carpet,plane*2.016);
    float trim=edge(.5-box);
    float drag=(1.-smoothstep(.0,.17,trim))*abrasion;
    c=vec3(.473+.617*leather.b+.48*grain.g);
    c*=1.-.19*leather.r*soil;
    if(kind==234){
      c+=drag*vec3(.671,.47,.273)*pow(grain.b,1.618);
      c*=1.-.244*line(trim-.049,.007);
      highlight(reflect(-v,n),.079+.11*grain.b,.194);
    }else if(kind==236){
      c*=.81+.735*pow(1.-facing,2.471);
      highlight(reflect(-v,n),.388,.061);
    }
  }else if(kind==237){
    c=vec3(.831+.117*finish.g+.163*finish.b-.129*finish.r);
    c*=1.-.17*line(edge(.5-box)-.018,.006);
    highlight(reflect(-v,n),.061+.05*finish.b,.159);
  }else if(kind==238){
    // A row of glazed stretcher tiles with a rounded green bevel.
    vec2 q=uv/vec2(.231,.112);
    q.x+=.5*mod(floor(q.y),2.);
    vec2 cell=abs(fract(q)-.5)*vec2(.231,.112);
    float d=min(.1155-cell.x,.056-cell.y);
    float join=line(d,.00144);
    float fade=1.-smoothstep(.049,.22,fwidth(q.y));
    float pigment=hash(floor(q));
    c=vec3(.79+.151*pigment+.218*finish.g+.15*fade*line(d-.005,.002));
    c=mix(c,vec3(.423,.439,.396),join);
    c*=1.-.275*lower*soil-.119*finish.r;
    highlight(reflect(-v,n),.091,(1.-join)*.184);
  }else if(kind==239){
    // Wired translucent roof panes seen from the station floor.
    vec3 streaks=tex(plaster,local.xy*.318);
    vec3 soilage=tex(patina,local.xy*vec2(.579,.241));
    vec2 wire=abs(fract(local.xy*24.)-.5);
    float visibility=1.-smoothstep(.096,.42,max(fwidth(local.x),fwidth(local.y))*24.);
    float grid=line(length(min(wire.x,wire.y)),.017);
    c=vec3(.546+.639*streaks.g+.237*soilage.b-.35*soil*soilage.r);
    c*=1.-.265*visibility*grid;
    highlight(reflect(-v,n),.134,.088);
`

// A metric object frame. The large architectural surfaces take a direct
// light sample at each vertex. Nearby little objects share directional
// probes. Blend the six axial readings by the squared normal components,
// so a curved elbow or a worn handle does not shade like six flat boards.
function workshop(api){
  const axial=[east,west,back,front,up,down],probes=new Map()
  function probe(q,n){
    const i=Math.round(q[0]*5),j=Math.round(q[1]*5),k=Math.round(q[2]*6)
    const key=(k*257+j)*239+i
    let row=probes.get(key)
    if(!row){row=[];probes.set(key,row)}
    let r=0,g=0,b=0
    for(let d=0;d<3;d++){
      const mask=n[d]*n[d]
      if(mask<.001)continue
      const axis=2*d+(n[d]<0?1:0)
      const l=row[axis]||(row[axis]=api.light(.2*i,.2*j,k/6,axial[axis]))
      r+=mask*l[0];g+=mask*l[1];b+=mask*l[2]
    }
    return [r,g,b]
  }
  function shade(q,n,col,exact=false,oc=1){
    const l=exact?api.light(...q,n,exact===2):probe(q,n)
    const c=[l[0]*col[0]*oc,l[1]*col[1]*oc,l[2]*col[2]*oc]
    if(exact&&l.banks)c.banks=l.banks
    return c
  }
  function frame(o,X,Y,Z){
    const dir=([a,b,c])=>[a*X[0]+b*Y[0]+c*Z[0],a*X[1]+b*Y[1]+c*Z[1],a*X[2]+b*Y[2]+c*Z[2]]
    const pos=([a,b,c])=>[o[0]+a*X[0]+b*Y[0]+c*Z[0],o[1]+a*X[1]+b*Y[1]+c*Z[1],o[2]+a*X[2]+b*Y[2]+c*Z[2]]
    const child=(p,x,y,z=cross(x,y))=>frame(pos(p),dir(x),dir(y),dir(z))
    const turn=(p,a=0)=>child(p,[cos(a),sin(a),0],[-sin(a),cos(a),0],up)
    function grid(nx,ny,point,normal,col,m,opt={}){
      const samples=[]
      if(!normal){
        for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)samples.push(point(i/nx,j/ny,i,j))
      }
      const step=nx+1
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
        const s=i/nx,t=j/ny,k=j*step+i
        const local=normal?point(s,t,i,j):samples[k]
        let n
        if(normal)n=typeof normal==='function'?normal(s,t,i,j):normal
        else{
          const l=i>0?k-1:opt.closed?k+nx-1:k,h=i<nx?k+1:opt.closed?k-nx+1:k
          const a=minus(samples[h],samples[l]),b=minus(samples[j<ny?k+step:k],samples[j>0?k-step:k])
          n=unit(opt.flip?cross(b,a):cross(a,b))
        }
        const P=pos(local),N=dir(n)
        const uv=opt.uv?opt.uv(s,t,i,j):[s,t]
        const oc=opt.ao?opt.ao(s,t,i,j):1
        const pigment=typeof col==='function'?col(s,t,i,j):col
        const l=opt.emit?scale(pigment,oc):shade(P,N,pigment,opt.exact,oc)
        const idx=api.vert(P,N,m,...uv,l)
        if(i&&j)api.quad(idx-step-1,idx-step,idx-1,idx)
      }
    }
    function plane(o,u,v,n,col,m=20,opt={}){
      const w=hypot(...u),h=hypot(...v),step=opt.step||8
      const nx=ceil(w/step),ny=ceil(h/step)
      if(!nx||!ny)return
      const point=(s,t)=>[o[0]+u[0]*s+v[0]*t,o[1]+u[1]*s+v[1]*t,o[2]+u[2]*s+v[2]*t]
      if(m===238&&!opt.uv)opt={...opt,uv:(s,t)=>[s*w,t*h]}
      grid(nx,ny,point,n,col,m,opt)
    }
    const card=(x,y,z,w,h,col,m,opt)=>plane([x-w*.5,y,z-h*.5],[w,0,0],[0,0,h],front,col,m,opt)
    const tile=(x,y,z,w,d,col,m,opt)=>plane([x-w*.5,y-d*.5,z],[w,0,0],[0,d,0],up,col,m,opt)
    function block(x,y,z,w,d,h,col,m=20,mask=63,opt){
      const a=x-.5*w,b=y-.5*d,u=[w,0,0],v=[0,d,0],t=[0,0,h]
      if(mask&1)plane([a,b,z],u,t,front,col,m,opt)
      if(mask&2)plane([a,b+d,z],u,t,back,col,m,opt)
      if(mask&4)plane([a,b,z],v,t,west,col,m,opt)
      if(mask&8)plane([a+w,b,z],v,t,east,col,m,opt)
      if(mask&16)plane([a,b,z+h],u,v,up,col,m,opt)
      if(mask&32)plane([a,b,z],u,v,down,col,m,opt)
    }
    function soft(x,y,z,w,d,h,r,col,m=20){
      api.rounded([x,y,z+h*.5],[w*.5,d*.5,h*.5],r,pos,dir,m,(n,p)=>shade(pos(p),dir(n),col))
    }
    function letter(value,p,n,h,col,w,style={}){
      api.letter(value,pos(p),dir(n),h,col,w,{font:'regular',...style,up:dir(style.up||up)})
    }
    function shadow(x,y,z,w,d,pad=.097,amount=.614){
      const a=w+pad*2,b=d+pad*2
      api.face(pos([x-a*.5,y-b*.5,z+.00115]),dir([a,0,0]),dir([0,b,0]),dir(up),15,4,[-pad/a,pad/b,amount])
    }
    // A convex cap is tessellated by a strip across opposite edges.
    // Reuse the perimeter, with a different normal from the wall.
    function cap(points,n,col,m=20){
      let last
      for(const [i,p] of points.entries()){
        const N=dir(n),P=pos(p)
        last=api.vert(P,N,m,.5+.483*cos(TAU*i/points.length),.5+.483*sin(TAU*i/points.length),shade(P,N,col))
      }
      const start=last-points.length+1
      for(let i=0;i<points.length/2-1;i++)api.quad(start+i,start+i+1,last-i,last-i-1)
    }
    // Parallel transport keeps a swept handle continuous around a bend.
    function rod(points,r,col,m=43,k=6,cover=false){
      const last=points.length-1,axes=[]
      for(let i=0;i<=last;i++){
        const z=unit(minus(points[min(last,i+1)],points[max(i-1,0)]))
        const x=unit(cross(i?axes[i-1].y:abs(z[2])>.94?front:up,z))
        axes.push({x,y:cross(z,x),z})
      }
      function normal(s,t,i,j){
        const {x,y}=axes[j]
        return plus(scale(x,cos(TAU*s)),scale(y,sin(TAU*s)))
      }
      const p=(s,t,i,j)=>plus(points[j],scale(normal(s,t,i,j),typeof r==='function'?r(t,j):r))
      grid(k,last,p,normal,col,m)
      if(cover)for(const j of [0,last]){
        const end=[]
        for(let i=0;i<k;i++)end.push(p(i/k,j/last,i,j))
        cap(end,scale(axes[j].z,j?1:-1),col,m)
      }
    }
    function bar(a,b,r,col,m=43,k=6,cover=false){rod([a,b],r,col,m,k,cover)}
    function turned(x,y,profile,col,m=20,n=12,opt={}){
      const p=(s,t,i,j)=>[x+profile[j][1]*cos(TAU*s),y+profile[j][1]*sin(TAU*s),profile[j][0]]
      grid(n,profile.length-1,p,null,col,m,{closed:true,...opt})
      if(opt.caps)for(const j of [0,profile.length-1]){
        const points=[]
        for(let i=0;i<n;i++)points.push(p(i/n,0,i,j))
        cap(points,j?up:down,col,m)
      }
    }
    function annulus(start,end,r,R,z,Z,col,m=20,N=32,mask=15,opt={}){
      const ring=(s,r,z)=>[r*sin(start+(end-start)*s),-r*cos(start+(end-start)*s),z]
      if(mask&1)grid(N,1,(s,t)=>ring(s,R,z+(Z-z)*t),s=>ring(s,1,0),col,m,opt)
      if(mask&2)grid(N,1,(s,t)=>ring(s,r,z+(Z-z)*t),s=>ring(s,-1,0),col,m,opt)
      if(mask&4)grid(N,1,(s,t)=>ring(s,r+(R-r)*t,Z),up,col,m,opt)
      if(mask&8)grid(N,1,(s,t)=>ring(s,r+(R-r)*t,z),down,col,m,opt)
      if(end-start<TAU-.001)for(const a of [start,end]){
        const hand=a===start?-1:1
        plane([r*sin(a),-r*cos(a),z],[(R-r)*sin(a),(r-R)*cos(a),0],[0,0,Z-z],[hand*cos(a),hand*sin(a),0],col,m)
      }
    }
    return {dir,pos,turn,child,grid,plane,card,tile,block,soft,letter,shadow,rod,bar,turned,annulus,cap}
  }
  return frame([0,0,0],east,back,up)
}

const wallGrid={step:.407,exact:true}
const raised={step:.633}

function dado(f,width,h,c,p){
  const {paint,tile,trim,wood}=c.tone,top=1.183
  if(width<.002)return
  const wainscot=p.material==='wood'
  const finish=wainscot?wood:tile
  const mat=wainscot?29:p.material==='paint'?231:238
  f.card(0,0,(h+top)*.5,width,h-top,paint,231,wallGrid)
  f.card(0,-.013,(top+.101)*.5,width,top-.101,finish,mat,wallGrid)
  f.block(0,-.023,0,width,.046,.138,scale(tile,.373),237,17,raised)
  f.block(0,-.028,.137,width,.039,.019,scale(tile,.462),237,17,raised)
  f.block(0,-.021,top-.054,width,.043,.066,scale(tile,.739),237,49,raised)
  f.block(0,-.032,top-.006,width,.066,.028,trim,237,49,raised)
  if(wainscot){
    const n=max(1,Math.round(width/.753))
    for(let i=1;i<n;i++)f.block(width*(i/n-.5),-.024,.157,.045,.022,top-.203,wood,29)
  }
  if(p.ornament>.22)f.card(0,-.0012,top+.081,width,.019,scale(trim,.722),237,raised)
  f.block(0,-.041,h-.133,width,.082,.135,trim,231,33,raised)
  f.block(0,-.041,h-.164,width,.08,.037,scale(trim,.739),231,49,raised)
  if(p.ornament>.511)f.block(0,-.067,h-.082,width,.135,.041,paint,231,49,raised)
}
function doorway(f,L,R,w,h,z,curve,reveal,c,p){
  // Segmental arches are cut right through both walls. The two
  // spring lines continue as fluted jambs with separate plinth blocks.
  const {paint,trim,wood}=c.tone
  const crown=z+curve
  const wallTop=curve?crown+.057:crown
  for(const s of both){
    const d=(s>0?R:L)-w
    if(d>0)dado(f.turn([s*(w+d*.5),0,0]),d,h,c,p)
  }
  if(h>wallTop+.001)f.card(0,0,(h+wallTop)*.5,2*w,h-wallTop,paint,231,wallGrid)
  f.block(0,-.041,h-.133,w*2,.082,.135,trim,231,33,raised)
  f.block(0,-.041,h-.164,w*2,.08,.037,scale(trim,.739),231,49,raised)
  if(p.ornament>.511)f.block(0,-.067,h-.082,w*2,.135,.041,paint,231,49,raised)
  const finish=curve?trim:wood,m=curve?231:29
  for(const s of both){
    if(reveal)f.plane([w*s,0,0],[0,.193,0],[0,0,z],s>0?west:east,trim,231,wallGrid)
    f.block(s*(w+.073),-.052,.066,.146,.104,z-.066,finish,m,61,wallGrid)
    f.block(s*(w+.073),-.073,0,.187,.142,.263,scale(finish,.697),m,29)
    f.block(s*(w+.073),-.068,z-.096,.197,.133,.095,scale(finish,.796),m,61)
    if(curve){
      f.block(s*(w+.019),-.107,.258,.019,.019,z-.348,scale(finish,.72),m,13)
      f.block(s*(w+.126),-.107,.258,.017,.017,z-.348,scale(finish,1.07),m,13)
      if(p.ornament>.337)for(const d of [-.027,0,.027])f.card(s*(w+.073+d),-.105,z*.5+.07,.008,z-.487,scale(finish,.608),m)
    }
  }
  if(!curve){
    f.block(0,-.053,z,w*2+.291,.106,.133,finish,m,49,wallGrid)
    if(reveal)f.plane([-w,0,z],[2*w,0,0],[0,.193,0],down,trim,231,wallGrid)
    return
  }
  const span=s=>sin(PI*(s-.5)),rise=s=>sin(PI*s)
  const arch=(s,d,y)=>[(w+d)*span(s),y,z+(curve+d)*rise(s)]
  const normal=s=>unit([span(s)/w,0,rise(s)/curve])
  f.grid(32,1,(s,t)=>[w*span(s),0,z+curve*rise(s)*(1-t)+(wallTop-z)*t],front,paint,231)
  f.grid(32,1,(s,t)=>arch(s,t*.146,-.104),front,finish,m)
  f.grid(32,1,(s,t)=>arch(s,.146,-.104*(1-t)),normal,finish,m)
  f.grid(32,1,(s,t)=>arch(s,0,-.104+(.104+(reveal?.193:0))*t),s=>scale(normal(s),-1),finish,m)
  f.rod(Array.from({length:29},(_,i)=>arch(i/28,.016,-.108)),.012,scale(trim,1.15),231,6)
  if(p.ornament>.336){
    f.rod(Array.from({length:29},(_,i)=>arch(i/28,.119,-.108)),.011,scale(trim,.764),231,6)
    f.block(0,-.08,crown-.023,.172,.158,.216,scale(trim,1.166),231)
  }
}
function lightPendant(f,s){
  const {z,at,form,power,color}=s
  const height=form?.179:.141
  const metal=form?bronze:iron,cap=form?.132:.096
  const stem=max(.018,at-z-height)
  f.turned(0,0,[[at-.073,.027],[at-.043,.065],[at-.027,.094],[at,.096]],metal,233,10)
  f.bar([0,0,at-.059],[0,0,z+height],.012,iron,43,6)
  if(stem>.779&&form)f.bar([0,0,z+height+.088],[0,0,z+height+.439],.019,bronze,233,6)
  f.turned(0,0,[[z+height-.038,cap],[z+height-.023,cap],[z+height-.003,.041],[z+height+.029,.03]],metal,233,12)
  const shade=form?[[z-.162,.027],[z-.151,.074],[z-.114,.149],[z-.079,.201],
    [z-.041,.213],[z+.062,.213],[z+.124,.166],[z+.151,.103]]:
    [[z-.136,.025],[z-.128,.056],[z-.091,.108],[z-.044,.138],[z+.036,.142],[z+.077,.121],[z+.105,.083]]
  f.turned(0,0,shade,power?scale(color,1.011+1.156*power):[.537,.473,.389],power?232:237,16,{emit:!!power})
  f.turned(0,0,[[z-height-.017,.011],[z-height,.027],[z-height+.031,.038]],bronze,233,10,{caps:true})
  if(form)f.turned(0,0,[[z+.034,.215],[z+.054,.215]],bronze,233,16)
}
function roof(f,c,p){
  const {height:h,rise,span:w,left,right,x,A,B,sections,night,tone}=c
  const z=u=>h+rise*(1-u*u)
  const L=B-A,cell=L/sections
  const glass=night?[.083,.112,.148]:[1.339,1.694,2.156]
  const rib=scale(tone.tile,.514),cove=scale(tone.paint,.849)
  // Lower flat side galleries, then the plaster haunches and the
  // translucent central strip. Separate radial normals avoid a faceted
  // highlight crawling down the vault as the operator walks underneath.
  for(const s of both){
    const d=s>0?right-x-w:x-left-w
    const a= s>0?w:left-x
    f.plane([a,0,h],[d,0,0],[0,L,0],down,cove,231,wallGrid)
    f.block(s*w,L*.5,h-.207,.372,L,.228,tone.trim,231,44,raised)
    f.block(s*w,L*.5,h-.243,.417,L,.053,scale(tone.trim,.856),231,60,raised)
    for(let j=0;j<=sections;j++)f.block(a+d*.5,j*cell,h-.131,d,.174,.133,tone.trim,231,47,raised)
    for(const y of [0,L]){
      const normal=y?front:back
      f.grid(21,3,(u,t)=>[s*w*u,y+(y?-.002:.002),h-.042+(1-t)*(z(u)-h+.042)],normal,tone.paint,231,{exact:true})
    }
  }
  const curve=(u,v,b=0)=>[w*u,v,z(u)-b]
  const normal=u=>unit([-2*rise*u/w,0,-1])
  for(const s of both){
    const u=q=>s*(.469+.531*q)
    f.grid(18,sections*6,(q,t)=>curve(u(q),L*t),q=>normal(u(q)),cove,231,{exact:true})
  }
  f.grid(20,sections*2,(s,t)=>curve((s-.5)*.938,L*t),s=>normal((s-.5)*.938),glass,239,{emit:true})
  for(let i=-4;i<=4;i++){
    const u=i*.469/4
    f.block(w*u,L*.5,z(u)-.095,.056,L,.137,rib,40,44,{step:.81})
  }
  for(let j=0;j<=sections*2;j++){
    const y=cell*j*.5,full=j%2===0,half=full?.082:.024
    const t=full?.148:.071,u=s=>(2*s-1)*(full?1:.475)
    const n=full?32:16
    f.grid(n,1,(s,v)=>curve(u(s),y-half+2*v*half,t),s=>normal(u(s)),rib,40)
    for(const side of both)f.grid(n,1,(s,v)=>curve(u(s),y+side*half,t-v*(t+.021)),side>0?back:front,rib,40)
    if(full&&p.ornament>.331){
      f.grid(n,1,(s,v)=>curve(u(s),y-.098+v*.196,t+.014),s=>normal(u(s)),tone.trim,237)
      for(const side of both){
        const x=side*w
        f.block(x,y,h-.511,.191,.167,.303,tone.trim,231)
        f.rod([[x,y,h-.457],[x-side*.224,y,h-.288],[x-side*.367,y,h-.051],[x-side*.458,y,z(.91)-.116]],.041,rib,40,7)
      }
    }
  }
}
function shell(room,g){
  const c=room.custom,p=room.profile
  const {x,y,A,B,left,right,height:h,lobby:a,gate,annex:b,endHeight:end,counter,tone}=c
  const {entry,exit,depth}=room
  const floorOpt={step:.143,exact:2,uv:()=>[p.material==='wood'?-counter:counter,c.night?-h:h]}
  const pigment=p.material==='wood'?[.279,.152,.076]:tone.floor
  const floor=(x,X,y,Y)=>g.plane([x,y,0],[X-x,0,0],[0,Y-y,0],up,pigment,230,floorOpt)
  floor(entry-a,entry+a,0,A)
  floor(left,right,A,B)
  floor(gate-b,gate+b,B,depth)
  for(const [x,w,y,Y,h] of [[entry,a,0,A,2.76],[gate,b,B,depth,end]]){
    g.plane([x-w,y,h],[2*w,0,0],[0,Y-y,0],down,tone.paint,231,wallGrid)
    for(const side of both)dado(g.turn([x+side*w,(y+Y)*.5,0],-side*PI*.5),Y-y,h,c,p)
  }
  for(const s of both)dado(g.turn([s>0?right:left,(A+B)*.5,0],-s*PI*.5),B-A,h,c,p)
  doorway(g.turn([entry,.193,0],PI),a,a,1.2,2.76,2.243,0,true,c,p)
  doorway(g.turn([entry,A-.193,0]),a,a,1.272,2.76,2.042,.388,true,c,p)
  doorway(g.turn([entry,A,0],PI),right-entry,entry-left,1.272,h,2.042,.388,false,c,p)
  doorway(g.turn([gate,B,0]),gate-left,right-gate,1.392,h,2.074,.527,true,c,p)
  doorway(g.turn([gate,B+.193,0],PI),b,b,1.392,end,2.074,.527,false,c,p)
  doorway(g.turn([exit,depth-.193,0]),b+exit-gate,b-exit+gate,1.2,end,2.241,0,true,c,p)
  for(const a of c.piers){
    const f=g.turn([a.x,a.y,0])
    f.block(0,0,0,a.w,a.d,a.h,tone.trim,231,15,wallGrid)
    for(const [z,t,gap,col] of [[0,.212,.074,.52],[.212,.046,.048,.682],[1.126,.075,.026,.713],
        [a.h-.341,.147,.044,.814],[a.h-.209,.138,.093,.88]])
      f.block(0,0,z,a.w+gap,a.d+gap,t,scale(tone.trim,col),231,63,raised)
    f.shadow(0,0,0,a.w+.051,a.d+.051,.158,.471)
  }
  roof(g.turn([x,A,0]),c,p)
  for(const s of c.lanterns)lightPendant(g.turn([s.x,s.y,0]),s)
}

// A curved bank of panelled service desks. Feet are set back behind
// the kick plate. The raised stiles follow the same radial divisions as
// the thin joints in the writing surface.
function counterJoinery(f,c,p){
  const r=c.counter,a=c.spread,wood=scale(c.tone.wood,1.535)
  const n=2*Math.round(r*a/.675)+1
  const ring=(u,v,z,Z,col,m=29,N=64,mask=15)=>
    f.annulus(-a,a,r+u,r+v,z,Z,col,m,N,mask)
  const cladding=p.material==='paint'||p.material==='tile'
  const color=cladding?scale(c.tone.tile,.813):wood,field=cladding?237:29
  const lip=scale(color,.773),edge=scale(color,1.139)
  ring(-.631,-.147,.0,.14,scale(wood,.51),29)
  ring(-.16,-.097,.049,.093,bronze,233)
  ring(-.656,-.078,.124,.872,color,field)
  ring(-.115,-.047,.113,.171,lip,field)
  ring(-.111,-.037,.765,.802,lip,field)
  ring(-.681,-.048,.857,.899,lip,29)
  ring(-.697,-.032,.885,.931,edge,29)
  ring(-.709,-.014,.912,.921,brass,233)
  ring(-.692,-.009,.926,.967,wood,29)
  ring(-.688,0,.958,.976,scale(wood,1.234),29,92)
  ring(-.684,-.014,.975,.982,scale(wood,1.071),29,92)
  ring(-.601,-.092,.982,.985,scale(c.tone.sign,1.479),149,92)
  ring(-.622,-.61,.982,.983,brass,233,88)
  ring(-.082,-.071,.982,.984,bronze,233,88)
  const delta=2*a/n
  for(let i=0;i<=n;i++){
    const u=-a+i*delta
    const g=f.turn([(r-.061)*sin(u),-(r-.061)*cos(u),0],u)
    g.block(0,.001,.171,.071,.044,.602,edge,field,13)
    if(i>0&&i<n)g.tile(0,.283,.9854,.0028,.512,scale(wood,.389),20)
    if(i===n)continue
    const phi=u+delta*.5,q=f.turn([(r-.079)*sin(phi),-(r-.079)*cos(phi),0],phi)
    const w=2*(r-.079)*Math.tan(delta*.5)-.121
    // Bent mouldings cast deeper shadows down the vertical rebates.
    for(const z of [.222,.712]){
      q.block(0,-.011,z,w,.017,.017,lip,field,49)
      q.card(0,-.0198,z+.013,w-.012,.004,edge,field)
    }
    for(const side of both)q.block(side*(w*.5-.009),-.011,.237,.018,.017,.481,lip,field,13)
    if(p.ornament>.663){
      const shape=q.child([0,-.009,.476],[.707107,0,.707107],[0,1,0])
      shape.block(0,0,-.047,.094,.018,.094,edge,field)
      q.bar([0,-.041,.476],[0,-.018,.476],.018,bronze,233,8,true)
    }
    if(i%5===1){
      const holder=q.turn([0,-.039,.475])
      holder.block(0,0,-.068,.269,.017,.136,bronze,233)
      holder.card(0,-.009,.0,.253,.123,c.tone.sign,237)
      const id=p.decoherence>.516?17:1+floor(i/5)
      holder.letter(String(id).padStart(2,'0'),[0,-.01,0],front,.071,paper,.188,{font:'serif'})
    }
  }
  for(const s of both){
    const phi=a*s,q=f.turn([(r-.351)*sin(phi),-(r-.351)*cos(phi),0],phi)
    q.block(0,0,.078,.073,.614,.818,wood,29)
  }
  // Queue-side foot rail. Little flanges bolt the swept tube to the
  // counter through the plinth. The gap permits staff to leave either end.
  if(p.ornament>.211){
    const rr=r+.078
    const points=Array.from({length:65},(_,i)=>{
      const u=(i/32-1)*(a-.089)
      return [rr*sin(u),-rr*cos(u),.189]
    })
    f.rod(points,.022,bronze,233,8,true)
    for(let i=0;i<=12;i++){
      const u=(i/6-1)*(a-.089)
      const q=f.turn([rr*sin(u),-rr*cos(u),0],u)
      q.bar([0,0,.176],[0,.17,.146],.013,bronze,233)
      q.bar([0,.098,.15],[0,.153,.15],.029,bronze,233,6,true)
    }
  }
}
function signboard(f,w,h,body,letters,inscription,font='serif'){
  f.soft(0,0,-h*.5,w,.034,h,.013,body,237)
  for(const s of both){
    f.block(0,-.0183,s*(h*.5-.028)-.003,w-.047,.003,.006,letters,237,1)
    f.block(s*(w*.5-.022),-.0183,-.5*h+.026,.006,.003,h-.052,letters,237,1)
    for(const t of both)f.bar([s*(w*.5-.052),-.017,t*(h*.5-.052)],
      [s*(w*.5-.052),-.022,t*(h*.5-.052)],.006,bronze,233,6,true)
  }
  f.letter(inscription,[0,-.019,.001],front,h*.488,letters,w-.161,{font,tracking:.097})
}
function canopy(f,c,p){
  const {radius:r,tone,height,rise,span,railLights}=c
  const enamel=tone.sign,lip=scale(enamel,.62)
  const ring=(a,b,z,Z,col,m=237,n=68)=>f.annulus(0,TAU,r+a,r+b,z,Z,col,m,n)
  // Two channels leave a slot for each indexed carriage. An independent
  // belt and rollers move inside them. The stationary annular fairing
  // carries the lights, guides, number board and access panels.
  ring(-.436,.786,2.573,2.813,enamel)
  ring(-.458,.811,2.782,2.847,lip)
  ring(-.461,.819,2.811,2.827,brass,233)
  ring(-.459,.814,2.565,2.604,lip)
  ring(-.441,.801,2.602,2.616,bronze,233)
  ring(-.407,.731,2.552,2.572,scale(tone.trim,.821))
  ring(-.103,.103,2.391,2.552,scale(iron,.523),40)
  for(const s of both){
    const a=s>0?.043:-.138,b=s>0?.138:-.043
    ring(a,b,2.369,2.554,scale(iron,1.291),40)
    ring(a-.011,b+.011,2.361,2.392,steel,43)
    ring(a-.017,b+.017,2.517,2.541,bronze,233)
  }
  for(let j=0;j<28;j++){
    const a=j*pitch,q=f.turn([r*sin(a),-r*cos(a),0],a)
    q.block(0,0,2.326,.092,.057,.089,steel,220,63)
    q.block(0,0,2.288,.057,.031,.048,steel,220)
    q.bar([0,-.05,2.315],[0,.05,2.315],.018,steel,220,6,true)
    for(const s of both){
      q.block(s*.026,0,2.27,.011,.029,.052,steel,220)
    }
    q.bar([-.031,0,2.286],[.031,0,2.286],.009,steel,220,6,true)
    if(j%2===0){
      q.block(0,-.789,2.629,.013,.008,.147,lip,237)
      q.bar([0,-.783,2.657],[0,-.801,2.657],.008,bronze,233,6,true)
    }
  }
  for(let i=0;i<8;i++){
    const a=TAU*i/8,b=a+PI/9.44,X=sin(b)*r,Y=-cos(b)*r
    const q=f.turn([X,Y,0],b),z=height+rise*(1-X*X/(span*span))
    // Hangers on the crown rib. The load passes into a concentric upper
    // ring. A second diagonal steadies the track when the chain starts.
    q.bar([0,0,2.82],[0,0,z-.01],.026,iron,40,8)
    q.bar([0,0,z-.137],[0,0,z-.019],.049,steel,43,8)
    q.bar([0,0,2.819],[0,0,2.994],.078,lip,40,8,true)
    q.bar([0,-.68,2.841],[0,0,3.376],.031,iron,40,7)
    const lit=railLights[i]
    const bezel=f.turn([(r+.618)*sin(a),-(r+.618)*cos(a),0],a)
    bezel.turned(0,0,[[2.483,.136],[2.507,.146],[2.56,.158]],bronze,233,12)
    bezel.turned(0,0,[[2.461,.021],[2.469,.087],[2.485,.131],[2.504,.138]],
      lit?scale(opal,2.567):scale(tone.trim,1.411),lit?232:237,14,{emit:lit})
  }
  const frontR=r+.846,w=clamp(c.wing.length*.211,2.247,3.04)
  for(const s of both){
    const x=s*(.5*w-.167)
    const d=frontR-Math.sqrt((r+.77)**2-x*x)
    f.bar([x,-frontR,2.72],[x,-frontR+d,2.72],.038,bronze,233,6)
  }
  signboard(f.turn([0,-frontR,2.732]),w,.344,enamel,paper,c.wing,p.style>.49?'serif':'bold')
}

// Clothes are constructed around the bent beech hanger, in metres.
// Suit colours are deliberately subdued. A rain mac, checked wool coat
// or a red woollen scarf can interrupt the run of greys and navies.
const wool=[
  [.031,.041,.067],[.069,.074,.072],[.109,.117,.127],[.065,.047,.048],
  [.146,.093,.052],[.412,.277,.137],[.121,.132,.093],[.194,.216,.213],
  [.164,.028,.018],[.027,.023,.024],[.118,.145,.151],[.299,.204,.137]
]
const knits=[[.413,.037,.023],[.36,.274,.087],[.084,.158,.147],[.113,.124,.136],[.548,.481,.376]]
function peg(f,slot,hook){
  const {hero,number,worn}=slot
  const bone=hero?[.337,.148,.055]:[.262,.136,.068]
  const peg=.0054
  // The wire curls over the axle, then sweeps down to a crimp ferrule.
  const path=[]
  for(let i=0;i<8;i++){
    const a=PI*(.03+.223*i)
    path.push([.026*cos(a),0,2.273+.027*sin(a)])
  }
  path.push([.011,0,2.24],[0,0,2.206],[0,0,2.109])
  hook.rod(path,peg,scale(steel,1.112),221,6,true)
  f.turned(0,0,[[2.098,.013],[2.125,.013],[2.127,.008],[2.147,.008]],bronze,228,8)
  const shoulder=s=>2.102-.089*Math.pow(abs(s),1.29)
  const beam=(s,v,j,k)=>{
    const u=2*s-1,y=.018*u*u
    const radius=.014+.01*(1-Math.pow(abs(u),3))
    return [.217*u,y+.013*cos(TAU*v),shoulder(u)+radius*sin(TAU*v)]
  }
  const n=hero?18:10
  // Grain runs down the curved wooden shoulder, not across the scene.
  f.grid(n,8,beam,(s,v)=>unit([.43*(s*2-1)*sin(TAU*v),1.64*cos(TAU*v),sin(TAU*v)]),bone,222)
  for(const s of both){
    const u=s>0?1:0
    f.cap(Array.from({length:8},(_,j)=>beam(u,j/8)),[s,0,0],bone,222)
  }
  f.bar([-.201,.018,2.008],[.201,.018,2.008],.0078,scale(bone,.712),222,8)
  if(hero){
    // A clip hanging in the gap gives the operator a number to read.
    for(const s of both){
      f.bar([s*.034,-.006,2.009],[s*.034,-.016,1.964],.003,brass,228)
      f.bar([s*.034,-.016,1.975],[s*.034,-.028,1.975],.005,bronze,228,6,true)
    }
    const z=1.942
    f.soft(0,-.013,z-.054,.154,.014,.108,.009,bronze,228)
    f.card(0,-.021,z,.143,.098,paper,227)
    f.letter(String(number),[0,-.022,z],front,.065,ink,.121,{font:'bold',material:229})
  }else if(!worn||slot.number%2===0){
    // The remaining tallies clip to the stem above each collar.
    f.block(0,-.006,2.141,.088,.006,.054,paper,227)
    f.letter(String(number),[0,-.01,2.167],front,.033,ink,.068,{material:229})
  }
}

function coat(f,slot,p){
  const r=sample(slot.key^0x7ed4574)
  const check=r()<.273,mac=r()<.26
  const m=mac?225:check?224:223
  const dye=choose(r,wool)
  const tint=dye===wool[8]&&slot.number%2!==0?wool[3]:dye
  const color=scale(tint,(.917+.25*r())*(1-.175*p.age))
  const seam=scale(color,.641),lining=scale(color,.322),shine=scale(color,1.334)
  const length=(mac?1.043:.79)+r()*(mac?.305:.418),base=2.047
  const shoulder=.207+.031*r(),depth=.085+.027*r(),skirt=.011+.043*r()
  const wave=r()*TAU,swirl=.008+.026*p.disorder,sag=.014*p.disorder*r()
  const skew=(r()-.5)*.064*p.disorder
  // The centre opening is small across the buttons and separates at
  // the knee. Most lengthwise folds originate under the shoulder seams
  // and broaden as they lose support lower down.
  function body(u,t,offset=0){
    const opening=.018+.113*ramp(t,.56,1)+.231*(1-ramp(t,.007,.25))
    const a=opening+u*(TAU-2*opening)
    const x=sin(a),v=-cos(a),neck=1-ramp(t,0,.108)
    const waist=.024*Math.exp(-((t-.491)**2)/.024)
    const bellow=sin(7*a+.64*sin(5*t+wave)+wave)+.57*cos(11*a-2.7*t+wave)
    const fold=swirl*(.484+.509*t)*bellow*(1-.688*neck)
    const w=shoulder-.112*neck-waist+skirt*t
    const d=depth*(.692+.302*ramp(t,.0,.221))-.39*waist+.023*t
    const X=x*(w+fold*.437+offset)+skew*t
    const Y=v*(d+fold+offset)+.021*x*x+.016*t*sin(3*t+wave)
    const Z=base-length*t+.055*neck-.025*x*x*(1-t)+.014*t*cos(3*a+wave)-sag*x*t
    return [X,Y,Z]
  }
  const T=[0,.031,.067,.109,.154,.231,.321,.442,.507,.598,.724,.857,.94,.978,.99,1]
  const p2=(s,t,i,j)=>body(s,T[j])
  const clothUV=(u,t,i,j)=>[u*1.117,length*(1-T[j])]
  f.grid(24,T.length-1,p2,null,color,m,{flip:true,uv:clothUV,
    ao:(u,t)=>.68+.26*Math.sin(PI*t)+.06*Math.cos(8*PI*u+wave)})
  // A darker inset facing closes the opening and backs the swept hem.
  f.grid(2,9,(s,t)=>mix(body(0,t,-.018),body(1,t,-.018),s),front,lining,m)
  f.grid(24,1,(s,t)=>body(s,1,-.027*t),down,lining,m)
  for(const s of [0,1]){
    f.grid(1,11,(u,t)=>body(s,t,-u*.019),s?east:west,seam,m)
    const k=s===0?.003:.997
    f.rod(Array.from({length:10},(_,i)=>body(k,.258+.731*i/9,.001)),.0021,seam,m,4)
  }
  // Standing roll, folded lapels and a separate inside neck. The inner
  // edge of a collar stays thick even when a lamp picks it out in profile.
  const collar=(u,v)=>{
    const a=.571+u*(TAU-1.142)
    return [.091*sin(a)*(1+.276*v),-.078*cos(a)*(1+.295*v),base+.086-.105*v+.018*cos(a)]
  }
  f.grid(14,3,collar,null,shine,m,{flip:true})
  f.grid(14,1,(s,t)=>plus(collar(s,0),[0,0,-.069*t]),null,lining,m)
  for(const side of both){
    const lapel=(u,t)=>{
      const outer=.068+.147*t-.205*t*t+.034*sin(PI*t)
      const inner=.044*(1-t)
      const x=side*(inner+(outer-inner)*u)
      return [x,-.078-.061*ramp(t,.09,.63)-.019*sin(PI*u)+.007*t,base+.075-.325*t-.046*u*(1-t)]
    }
    f.grid(3,6,lapel,null,scale(color,side<0?.817:1.188),m,{flip:side>0})
    f.rod(Array.from({length:7},(_,i)=>lapel(1,i/6)),.0024,seam,m,4)
    const cuff=.609+.058*r(),lean=(.011+.028*r())*p.disorder
    // Sleeves taper from the armhole. Soft transverse compression at
    // each elbow breaks the otherwise straight hanging seam.
    function sleeve(u,t){
      const a=TAU*u,bend=Math.exp(-((t-.553)**2)/.038)
      const crease=bend*(.009*sin(t*49+2*a+wave)+.004*sin(19*t-3*a))
      const girth=.067-.0193*t+.019*sin(PI*min(1,t*1.645))+.006*sin(4*a+wave)+crease
      const x=side*(shoulder-.016+.065*ramp(t,0,.53)+lean*t)+girth*sin(a)
      const y=.011-.089*t+.021*sin(t*PI)+.008*sin(wave+4*t)-girth*cos(a)*.938
      const z=base-.053-cuff*t+.017*sin(a+1.6)*bend+.008*cos(a+.44)
      return [x,y,z]
    }
    const uv=(u,t)=>[u*.373,cuff*(1-t)]
    f.grid(10,12,sleeve,null,color,m,{flip:true,closed:true,uv,ao:(u,t)=>.893-.14*sin(TAU*u)*-side})
    f.grid(10,1,(u,t)=>sleeve(u,.935+.042*t).map((v,i)=>v+(i===0?sin(TAU*u):i===1?-cos(TAU*u):0)*.002),null,
      seam,m,{flip:true,closed:true})
    for(const t of [0,1])f.cap(Array.from({length:10},(_,i)=>sleeve(i/10,t)),t?down:up,t?lining:color,m)
    // Slanted welt pocket catches a rim of light on the upper edge.
    const welt=(s,t)=>{
      const u=.067+.101*s
      return body(side<0?1-u:u,.5-.081*s+.021*t,.006)
    }
    f.grid(4,1,welt,front,scale(color,.74),m)
    f.rod(Array.from({length:6},(_,i)=>welt(i/5,.087)),.0021,shine,m,4)
  }
  const count=mac?5:3
  for(let i=0;i<count;i++){
    const t=.228+.361*i/(count-1),q=body(.027,t,.006)
    f.bar(q,plus(q,[0,-.006,0]),.0094,mac?bronze:ink,mac?228:222,6,true)
  }
  if(slot.number%7===1||r()<.136*p.clutter)scarf(f,choose(r,knits),r)
}
function scarf(f,col,r){
  const shaft=.49+.271*r(),a=r()*TAU
  // Knit loops under the collar, with a folded return and an unbound end.
  const band=(s,t)=>{
    const u=(s-.5)*TAU
    return [.108*sin(u),.096*cos(u)-.016,2.058+.074*t+.015*sin(u*3.4)]
  }
  f.grid(16,3,band,null,col,226,{closed:true,uv:(u,t)=>[u*.641,.074*t]})
  for(const s of both){
    const h=s>0?shaft:shaft*.574
    const end=(u,t)=>{
      const x=s*(.021+.075*t)+.112*(u-.5)+.028*sin(3.47*t+a)
      const y=-.12-.025*(1-cos(5*t+a))-.014*sin(8*u+.67*t+a)-s*.008
      return [x,y,2.074-h*t+.021*u]
    }
    f.grid(5,9,end,null,col,226,{flip:true,uv:(u,t)=>[u*.112,t*h]})
    for(let i=0;i<7;i++){
      const q=end((i+.5)/7,1)
      f.bar(q,plus(q,[.007,0,-.026-.026*r()]),.0028,col,226,4)
    }
  }
}
function carousel(f,c,p){
  for(const slot of c.slots){
    if(!slot.hanger)continue
    const {a,worn,hero}=slot
    const r=sample(slot.key)
    const swivel=hero?-.026*c.sign:worn?(r()<.59?1:-1)*(1.36+.18*r()):
      (r()<.45?1:-1)*(.281+1.22*r())
    const g=f.turn([c.radius*sin(a),-c.radius*cos(a),0],a+swivel)
    peg(g,slot,f.turn([c.radius*sin(a),-c.radius*cos(a),0],a+PI*.5))
    if(worn)coat(g,slot,p)
  }
}

// A brass check leans on a little folded stand. The enamel number
// should be just legible on a first pass. Do not duplicate it in the UI.
function brassCheck(f,c,p){
  const q=f.turn([c.token.x-c.x,c.token.y-c.y-.046,.985],.173*c.sign*p.disorder)
  q.shadow(0,.053,0,.139,.132,.029,.772)
  q.soft(0,.055,0,.15,.152,.014,.006,scale(iron,.745),237)
  q.block(0,.109,.013,.081,.026,.067,bronze,233)
  q.block(0,.068,.013,.027,.063,.032,scale(bronze,.821),233)
  const a=.748
  const g=q.child([0,0,.021],east,[0,sin(a),-cos(a)],[0,cos(a),sin(a)])
  g.soft(0,.002,0,.121,.011,.147,.008,brass,233)
  g.card(0,-.004,.064,.109,.107,c.tone.sign,237)
  g.letter(String(c.number),[0,-.0052,.063],front,.061,paper,.094,{font:'bold'})
  g.bar([0,-.006,.132],[0,-.013,.132],.009,bronze,233,10,true)
  g.bar([0,-.0131,.132],[0,-.0144,.132],.0058,ink,20,8,true)
  for(const s of both)q.block(s*.053,.004,.014,.029,.016,.018,brass,233)
}
function looseKey(f,n,r){
  const handed=r()<.5?1:-1
  const metal=r()<.173?steel:scale(brass,.693+.371*r())
  // Bow, shank and a stamped bit. The points do not float over the felt.
  const teeth=2+floor(3*r())
  const bit=(r()-.5)*.021
  f.rod(Array.from({length:11},(_,i)=>[-.021+.014*cos(TAU*i/10),.011*sin(TAU*i/10),.003]),
    .0023,metal,233,4)
  f.block(.021+bit*.5,0,.0007,.057+bit,.006,.0037,metal,233)
  for(let i=0;i<teeth;i++){
    const d=.007+.004*r()
    f.block(.046+bit-.005*i,handed*(d*.5+.002),.0008,.0032,d,.0031,metal,233,29)
  }
  f.rod(Array.from({length:9},(_,i)=>[-.042+.013*cos(TAU*i/8),0,.014+.013*sin(TAU*i/8)]),
    .00127,steel,43,4)
  if(n%3){
    f.soft(-.061,0,.0007,.036,.027,.004,.0028,n%2?claret:paper,237)
    f.letter(String(n),[-.064,0,.0056],up,.011,n%2?paper:ink,.025,{up:back})
  }
}
function keyTray(f,r,p,first=0){
  const wood=[.226,.114,.044]
  f.shadow(0,0,0,.462,.282,.043,.776)
  f.soft(0,0,.0003,.471,.273,.024,.009,wood,29)
  f.tile(0,0,.0248,.446,.254,[.064,.108,.073],236)
  for(const s of both){
    f.block(0,s*.129,.021,.469,.014,.022,wood,29)
    f.block(s*.228,0,.021,.014,.251,.022,wood,29)
    f.block(0,s*.061,.023,.451,.007,.013,wood,29)
    f.block(.076*s,0,.023,.007,.252,.017,wood,29)
  }
  for(let j=0;j<3;j++)for(let i=-1;i<=1;i++){
    const n=j*3+i+1,key=sample(first*77+n*311+98)
    if(key()<.69*(1-p.clutter)&&n!==1)continue
    const a=key()>.51?0:PI
    const x=i*.15+.012*cos(a),y=(j-1)*.088+.021*(key()-.5)*p.disorder
    looseKey(f.turn([x,y,.025],a+(key()-.5)*.334*p.disorder),first+n+1,key)
  }
}
function register(f,p,r){
  const burgundy=[.133,.027,.022],leaf=scale(paper,.573-.13*p.age)
  f.shadow(0,0,0,.462,.334,.036,.77)
  for(const s of both){
    f.soft(.113*s,0,0,.226,.337,.013,.004,burgundy,234)
    f.block(.109*s,0,.011,.214,.326,.032,leaf,143,15)
    // The flyleaf lifts at the gutter before settling on the block.
    f.grid(9,2,(u,v)=>[s*(u*.216+.001),.329*(v-.5),
      .044+.018*sin(PI*u)*Math.exp(-u*2.7)+.009*Math.exp(-u*26)],up,leaf,142,
      {uv:(u,v)=>[s<0?1-u:u,v]})
    f.letter(s<0?'BAGGAGE':'DATE',[s*.117,.135,.0485],up,.014,ink,.175,{up:back})
  }
  const q=f.turn([-.031,-.072,.048],.043+.514*p.disorder)
  q.bar([-.114,0,.004],[.051,0,.004],.0042,scale(bronze,.59),237)
  q.bar([.051,0,.004],[.069,0,.004],.0034,steel,43,6,true)
  q.bar([.069,0,.004],[.084,0,.004],.0046,claret,237,6,true)
}
function transaction(f,c,p){
  const r=sample(c.key^0x45b441)
  const spot=(u,depth=.301)=>{
    const angle=c.sign*u/c.counter,d=c.counter-depth
    return f.turn([d*sin(angle),-d*cos(angle),.985],angle)
  }
  brassCheck(f,c,p)
  if(!p.clutter||p.density<=.067)return
  keyTray(spot(.438),r,p,c.number+7)
  register(spot(-.684),p,r)
  // Bakelite date stamp on its own inked pad.
  if(p.clutter>.22){
    const stamp=spot(-1.169,.308)
    stamp.shadow(0,0,0,.181,.115,.028,.636)
    stamp.soft(0,0,0,.191,.132,.022,.005,iron,237)
    stamp.tile(0,0,.023,.178,.113,[.042,.016,.041],236)
    stamp.block(0,0,.024,.101,.054,.009,scale(claret,.61),149)
    stamp.block(0,0,.033,.106,.059,.014,steel,43)
    stamp.turned(0,0,[[.047,.027],[.058,.026],[.072,.016],[.096,.014],
      [.117,.031],[.139,.034],[.15,.026],[.156,.009]],claret,237,14,{caps:true})
  }
  const holder=spot(.895)
  holder.shadow(0,0,0,.182,.13,.033,.712)
  holder.block(0,0,0,.204,.149,.019,c.tone.wood,29)
  holder.block(0,.01,.018,.171,.029,.081,bronze,233)
  holder.card(0,-.006,.061,.16,.069,paper,237)
  holder.letter('KEEP YOUR',[0,-.007,.075],front,.015,ink,.139,{font:'bold'})
  holder.letter('TICKET',[0,-.007,.047],front,.021,ink,.139,{font:'bold'})
}

// Measure each stack before accepting it. Footprints include the angle
// of the case, the buckle projection and a small gap for carrying handles.
// The shallow shelves make unsupported overhangs particularly conspicuous.
const skins=[
  [.241,.107,.041],[.133,.059,.028],[.066,.037,.021],[.068,.077,.068],
  [.304,.185,.092],[.107,.145,.143],[.083,.092,.146],[.296,.096,.053],
  [.178,.171,.129],[.361,.304,.194],[.134,.064,.043]
]
const shelfTop=[.154,.756,1.364]
const sampleStock=(r,kind)=>{
  if(kind==='trunk')return [.439+.194*r(),.316+.107*r(),.157+.064*r()]
  if(kind==='valise')return [.431+.227*r(),.173+.076*r(),.289+.122*r()]
  if(kind==='parcel')return [.249+.139*r(),.267+.097*r(),.183+.061*r()]
  if(kind==='holdall')return [.447+.178*r(),.277+.084*r(),.236+.073*r()]
  const d=.321+.103*r()
  return [d,d,.201+.094*r()]
}
export function stowBaggage(bay,p,levels=shelfTop){
  if(!p.clutter||p.density<=.067)return []
  const stock=[],inside=bay.width-.118
  for(const [tier,z] of levels.entries()){
    const r=sample(bay.key^Math.imul(tier+57,0x42351))
    const side=r()<.5?1:-1
    let x=-inside*.5+.013
    while(x<inside*.5-.243){
      const on=r()<.21+.493*p.clutter+.388*p.density
      const kind=choose(r,tier===0?['valise','valise','valise','trunk','trunk','parcel']:
        ['valise','valise','trunk','trunk','parcel','hat','holdall','holdall'])
      const [w,d,h]=sampleStock(r,kind)
      const a=.27*(r()-.5)*p.disorder
      const extent=w*cos(a)+(d+.07)*abs(sin(a))
      if(x+extent>inside*.5-.012)break
      if(on){
        const X=side*(x+.5*extent)
        const y=-.483+.063*(r()-.5)*p.disorder+.146*d
        const base=stock.length
        stock.push({key:floor(r()*0x7fffffff),tier,x:X,y,a,z,w,d,h,kind,parent:-1})
        if((kind==='trunk'||kind==='parcel')&&r()<.623*p.clutter){
          const dx=.027*(r()-.5)*p.disorder,dy=.039*(r()-.5)*p.disorder
          const W=w*(.786+.142*r()),D=d*(.843+.104*r())
          stock.push({key:floor(r()*0x7fffffff),tier,x:X+dx,y:y+dy,a:a+.115*(r()-.5)*p.disorder,
            z:z+h,w:W,d:D,h:h*(.74+.162*r()),kind:r()<.352?'parcel':kind,parent:base})
        }
      }
      x+=extent+.027+.054*r()*p.disorder
    }
  }
  return stock
}
function claimSlip(f,x,y,z,text,r){
  const k=.061,d=.087
  const tag=f.child([x,y,z],[.986418,0,.164253],[0,1,0])
  tag.block(0,.001,-d,k,.002,d,scale(paper,.873),140,13)
  tag.letter(text,[0,-.00089,-d*.586],front,.016,ink,k*.861,{font:'regular'})
  tag.card(0,-.00075,-.017,.043,.005,claret)
  tag.card(0,-.00075,-.074,.042,.002,bronze)
}
function suitcase(f,b,p,detailed){
  const {w,d,h,kind}=b,r=sample(b.key)
  const col=scale(choose(r,skins),1-.169*p.age)
  const buckle=r()<.38?steel:brass,metal=buckle===steel?43:233
  const label=String(11+floor(r()*619))
  const trim=scale(col,.491),leather=r()<.641?scale(col,.543):[.165,.079,.031]
  f.shadow(0,0,0,w-.017,d-.016,.028,.689)
  if(kind==='parcel'){
    f.soft(0,0,0,w,d,h,.018,scale([.588,.402,.203],.842+.183*r()),140)
    for(const x of [-.241,.224]){
      f.block(x*w,0,0,.006,d+.004,h+.002,milk,20,17)
    }
    f.card(0,-d*.5-.001,h*.429,w,.007,milk)
    f.tile(0,0,h+.001,w,.006,paper)
    if(detailed)claimSlip(f,-w*.22,-d*.5-.004,h*.515,label,r)
    return
  }
  if(kind==='hat'){
    const a=w*.5,cover=scale(col,.921)
    f.turned(0,0,[[0,a-.016],[.012,a-.007],[h-.044,a-.007],[h-.043,a],[h-.005,a],[h,a-.007]],cover,234,16,{caps:true})
    f.turned(0,0,[[h-.062,a-.006],[h-.047,a-.006]],trim,234,16)
    f.tile(0,0,h+.002,.033,w-.016,trim,234)
    f.block(0,-a+.003,.014,.032,.011,h-.014,leather,234,29)
    f.block(0,-a-.004,h*.661,.04,.011,.032,brass,233,29)
    return
  }
  if(kind==='holdall'){
    const shape=(s,t)=>{
      const a=TAU*s,v=sin(a),u=cos(a)
      const gain=.93+.079*sin(t*PI)-.209*t*t
      const x=Math.sign(v)*Math.pow(abs(v),.493)
      const y=Math.sign(u)*Math.pow(abs(u),.567)
      return [x*w*.5*gain,-y*d*.49*(1-.83*t*t*t)+.012*t*sin(a*7.),h*t*(1-.082*x*x)+.008*t*sin(a*5.)]
    }
    f.grid(20,5,shape,null,col,235,{closed:true})
    f.rod(Array.from({length:11},(_,i)=>[w*(i/10-.5)*.753,0,h*(1-.071*(i/5-1)**2)]),.031,trim,234)
    for(const s of both){
      const x=w*.174*s
      f.rod([[x,-d*.49,.0],[x,-d*.491,h*.448],[x,-d*.418,h*.739],[x,-d*.157,h*.932]],
        .016,leather,234,5)
    }
    f.rod([[-w*.17,-.021,h-.019],[-w*.172,-.033,h+.051],[-w*.117,-.051,h+.087],
      [w*.093,-.061,h+.081],[w*.156,-.051,h+.052],[w*.178,-.013,h-.019]],.012,leather,234,6)
    if(detailed)claimSlip(f,w*.174,-d*.524,h*.735,label,r)
    return
  }
  const stand=kind==='valise'
  const Y=-d*.5,Z=h*.593,hitch=stand?h:Z
  const lid=.038
  f.soft(0,0,0,w,d,h,.024,col,234)
  if(stand){
    f.tile(0,.012,h+.001,w-.028,.006,trim)
    for(const s of both)f.plane([s*(w*.5+.001),.009,.013],[0,.006,0],[0,0,h-.026],s<0?west:east,trim)
  }else{
    f.block(0,0,Z-.012,w+.002,d+.003,.011,leather,234,13)
    f.card(0,Y-.002,Z+.002,w-.014,.004,trim)
  }
  const strap=r()<.637
  for(const side of both){
    const x=side*w*.322
    if(strap){
      f.card(x,Y-.0027,h*.5,.031,h-.003,leather,234)
      f.tile(x,0,h+.001,.031,d-.006,leather,234)
    }
    const a=stand?h*.792:Z
    f.block(x,Y-.006,a-.016,.046,.017,.031,buckle,metal,29)
    f.card(x,Y-.015,a-.004,.027,.014,trim,234)
    if(detailed){
      f.block(x,Y-.009,a-.023,.036,.014,.011,buckle,metal,29)
      for(const z of [.01,h-.04]){
        f.block(side*(w*.5-.028),Y+.014,z,.056,.031,.03,leather,234,29)
        f.card(side*(w*.5-.038),Y-.0021,z+.021,.009,.009,buckle,metal)
      }
    }
  }
  const handle=stand?f.child([0,0,h],east,down):f.turn([0,Y,Z])
  handle.rod([[-.089,.001,0],[-.086,-.043,.005],[-.069,-.052,.008],
    [.069,-.052,.008],[.086,-.043,.005],[.089,0,0]],.011,leather,234,6)
  for(const s of both)handle.block(.086*s,0,-.012,.037,.021,.024,buckle,metal,29)
  if(r()<.66&&detailed){
    f.bar([-.086,Y,hitch],[.051,Y-.021,hitch-.044],.0024,trim,234,4)
    claimSlip(f,.049,Y-.022,hitch-.033,label,r)
  }else if(r()<.43){
    f.card(-w*.127,Y-.003,h*.288,.101,.054,paper,145)
  }
}
function rack(f,b,c,p,levels=shelfTop){
  const w=b.width,last=levels.at(-1),top=last+(levels.length===3?.617:.563)
  const steel=p.style>.72,wood=steel?scale(c.tone.tile,.821):scale(c.tone.wood,1.138)
  const m=steel?40:29,edge=scale(wood,1.159)
  const d=.644,y=-.389
  f.shadow(0,y,0,w-.036,d-.024,.103,.621)
  f.card(0,-.068,top*.5,w-.037,top,scale(wood,.547),m,raised)
  for(const side of both){
    f.block((w*.5-.02)*side,y,.024,.041,d,top,wood,m,31,raised)
    f.block((w*.5-.036)*side,y-.318,.027,.022,.041,top,edge,m,31,raised)
    for(const z of [.0,top-.084])f.block(side*(w*.5-.048),y,z,.096,d+.027,.106,wood,m,31,raised)
  }
  f.block(0,y,0,w-.081,d-.065,.113,scale(wood,.644),m,31,raised)
  for(const z of [...levels,top]){
    f.block(0,y,z-.041,w-.071,d,.041,wood,m,51,raised)
    f.block(0,y-.326,z-.037,w-.095,.014,.024,edge,m,49,raised)
    for(const u of [-.371,0,.371]){
      f.card(w*u,y-.334,z-.022,.106,.019,paper)
      f.letter(String(1+floor(382*(z+u+1))%636),[w*u,y-.335,z-.022],front,.012,ink,.081)
    }
  }
  f.block(0,y,top,w+.041,d+.062,.043,edge,m,31,raised)
  if(b.index!=null){
    const text=['A - D','E - H','I - M','N - Q','R - U','V - Z'][b.index]
    f.block(0,y-.328,top-.041,.46,.017,.108,c.tone.sign,237)
    f.letter(text,[0,y-.337,top+.011],front,.051,paper,.342,{font:'serif',tracking:.096})
  }
  const stock=stowBaggage(b,p,levels)
  for(const item of stock){
    const q=f.turn([item.x,item.y,item.z],item.a)
    suitcase(q,item,p,b.side===c.sign||levels.length<3)
  }
}

// Enamelled iron standards and slats. All the upper edges share the
// measured seat height used for the instrument case and parcels.
const seat=.467
function bench(f,w,c,p){
  const n=w>2.42?3:2,slat=scale(c.tone.wood,1.284)
  const rail=scale(c.tone.sign,.833)
  f.shadow(0,0,0,w-.231,.412,.162,.542)
  for(let i=0;i<n;i++){
    const u=(i/(n-1)-.5)*(w-.378)
    const s=f.turn([u,0,0])
    for(const dir of both){
      s.shadow(0,dir*.198,0,.089,.147,.069,.615)
      s.block(0,dir*.198,0,.073,.131,.043,rail,40)
      s.rod([[0,dir*.198,.034],[0,dir*.178,.109],[0,dir*.146,.373],
        [0,dir*.184,.426]],.033,rail,40,7)
      s.bar([0,dir*.211,.102],[0,0,.378],.013,rail,40,6)
    }
    s.block(0,0,.372,.088,.533,.064,rail,40)
    s.rod([[0,.154,.377],[0,.261,.481],[0,.304,.731],[0,.35,1.048]],.036,rail,40,7)
    s.bar([-.052,-.172,.391],[.053,-.172,.391],.011,steel,43,6,true)
    s.bar([-.035,.331,1.044],[.035,.331,1.044],.038,rail,40,8,true)
    if(i===1&&n===3)continue
    s.rod([[0,-.209,.405],[0,-.219,.59],[0,-.181,.667],[0,-.108,.684],[0,.247,.698],[0,.279,.724]],.021,rail,40,6)
    s.soft(0,.034,.686,.071,.416,.029,.012,slat,29)
  }
  for(let i=0;i<6;i++)f.block(0,(i-2.5)*.084,seat-.031,w,.076,.031,slat,29,31,raised)
  for(let i=0;i<5;i++){
    const z=.56+i*.108
    f.block(0,.234+i*.017,z,w,.032,.096,slat,29,61,raised)
    if(i%2===0)for(const side of both)f.bar([side*(w*.5-.186),.207+i*.017,z+.051],
      [side*(w*.5-.186),.221+i*.017,z+.051],.007,bronze,233,6,true)
  }
}
function umbrellaStand(f,c,p,key){
  const r=sample(key^0x53fea421)
  const rim=.192,N=16
  f.shadow(0,0,0,.31,.31,.107,-.818)
  f.turned(0,0,[[.001,.163],[.021,.185],[.046,.185],[.076,.164]],bronze,233,N,{caps:true})
  f.turned(0,0,[[.075,.165],[.086,.173],[.123,.173]],c.tone.sign,237,N)
  for(const z of [.124,.523,.56])f.annulus(0,TAU,rim-.037,rim-.009,z,z+.016,brass,233,N)
  for(let i=0;i<10;i++){
    const a=TAU*i/10,x=.17*cos(a),y=.17*sin(a)
    f.bar([x,y,.111],[x,y,.567],.009,bronze,233,6)
  }
  const total=p.clutter?max(1,floor(p.clutter*5+1.414)):0
  for(let i=0;i<total;i++){
    const a=TAU*i/total+.218
    const base=total===1?.0:total>5?.089:.078
    const lean=.027+.031*r()
    const radial=f.turn([base*cos(a),base*sin(a),.081],a)
    const q=radial.child([0,0,0],[cos(lean),0,-sin(lean)],back)
    const h=.756+.117*r(),shade=i===1?claret:choose(r,wool)
    q.bar([0,0,-.006],[0,0,h],.007,steel,43)
    // Each sewn panel is gathered independently about the shaft. A
    // snap-fastened tie constricts the fabric below the crook.
    function folded(s,t){
      const tape=.013*Math.exp(-((t-.754)**2)/.005)
      const radius=.011+.031*t-.014*t*t+.004*sin(12*PI*s+1.7*t)-tape+.003*t*sin(18*PI*s)
      const u=TAU*s+.861*t
      return [cos(u)*radius,sin(u)*radius,.067+(h-.165)*t+.019*t*sin(6*PI*s)]
    }
    q.grid(14,7,folded,null,shade,235,{closed:true})
    const t=.067+.754*(h-.165)
    q.turned(0,0,[[t-.018,.023],[t+.014,.023]],scale(shade,.653),234,10)
    q.bar([0,0,h-.097],[0,0,h-.021],.019,bronze,233)
    const hook=[[0,0,h-.035]]
    for(let j=0;j<=8;j++)hook.push([.044*(1-cos(j*PI/8)),0,h+.053*sin(j*PI/8)])
    hook.push([.088,0,h-.052])
    q.rod(hook,.0115,r()<.5?scale(c.tone.wood,1.544):iron,29,6,true)
  }
}
function wicket(f,w,c,p,label){
  const {wood,sign}=c.tone
  const shade=scale(c.tone.tile,.662),h=1.135
  f.block(0,-.084,.119,w,.162,2.117,wood,29,31,raised)
  f.card(0,-.166,1.621,w-.148,h,scale(iron,.417),40)
  for(const s of both){
    f.block(s*(.5*w-.072),-.176,.133,.122,.121,2.136,wood,29,31,raised)
    f.block(s*(.5*w-.142),-.192,1.027,.023,.039,h+.028,bronze,233)
  }
  for(let j=0;j<20;j++){
    const z=1.083+j*.054
    f.block(0,-.181,z,w-.271,.023,.052,scale(shade,1+.072*sin(j*4.74)),40,33,raised)
    f.card(0,-.193,z+.044,w-.294,.005,scale(shade,1.411))
  }
  f.block(0,-.228,1.018,w+.078,.392,.071,wood,29,63,raised)
  f.block(0,-.187,2.168,w+.052,.29,.233,wood,29,63,raised)
  signboard(f.turn([0,-.349,2.283]),min(w-.096,1.717),.227,sign,paper,label)
  for(const k of both)f.block(k*w*.184,-.213,1.15,.146,.039,.037,bronze,233)
  f.block(0,-.21,1.321,.437,.037,.157,scale(wood,.63),29)
  f.card(0,-.231,1.399,.404,.131,paper,237)
  f.letter('CLOSED',[0,-.233,1.399],front,.071,ink,.371,{font:'bold'})
  f.shadow(0,-.111,0,w,.193,.085,.418)
}
function board(f,b,c,p){
  const {wood,sign}=c.tone
  const w=min(2.121,b.width-.15)
  f.block(0,-.073,1.283,w,.121,.919,wood,29,31,raised)
  f.card(0,-.135,1.736,w-.102,.857,[.123,.169,.103],236,raised)
  const count=3+floor(3*p.clutter)
  const r=sample(b.key)
  for(let i=0;i<count;i++){
    const x=(i%3-1)*min(w*.296,.461),z=1.929-.39*floor(i/3)
    const a=(r()-.5)*.381*p.disorder
    const q=f.child([x,-.137,z],[cos(a),0,sin(a)],back)
    const width=.237+.097*r()
    q.card(0,0,0,width,.318,scale(paper,.647+r()*.342),142)
    q.letter(choose(r,['RETURNS','CLAIMS','REGULATIONS','NOTICE']),[0,-.0012,.093],front,.021,ink,width-.036)
    q.bar([0,-.0003,.137],[0,-.007,.137],.0072,r()<.31?claret:steel,237,6,true)
  }
  f.letter('PUBLIC NOTICES',[0,-.14,2.173],front,.031,paper,w-.243)
}
function galleries(g,room){
  const c=room.custom,p=room.profile
  for(const b of c.bays){
    const f=g.turn([b.x,b.y,0],b.a)
    if(b.mode==='shutter')wicket(f,b.width-.184,c,p,'ENQUIRIES')
    else if(b.mode==='notice')board(f,b,c,p)
    else if(p.density>.067){
      if(b.mode==='racks')rack(f,b,c,p)
      else{
        const w=b.width-.842
        const seatFrame=f.turn([-.329,-.463,0])
        bench(seatFrame,w,c,p)
        umbrellaStand(f.turn([b.width*.5-.348,-.395,0]),c,p,b.key)
        if(w>1.706&&p.clutter>.481){
          const q=seatFrame.turn([-.181,0,seat],.043*p.disorder)
          suitcase(q,{w:.497,d:.267,h:.322,key:b.key,kind:'valise'},p,true)
        }
      }
    }
  }
  // Returns office and its opposite notice board recede behind the
  // changing gaps in the coat rail. Both are fixed into the end wall.
  const back=g.turn([c.x-c.sign*2.941,c.B,0])
  wicket(back,2.263,c,p,c.wing==='LOST PROPERTY'?'COLLECTIONS':'LOST PROPERTY')
  dial(g.turn([c.gate,c.B-.121,0]),c,p)
  const near=g.turn([c.x+c.sign*2.997,c.A,0],PI)
  board(near,{width:2.084,key:c.key+91502},c,p)
  if(p.density>.067){
    const gate=g.turn([c.gate+c.sign*c.annex,c.B+2.79,0],-c.sign*PI*.5)
    rack(gate,{width:2.611,key:c.key+324,side:c.sign},c,p,[.154,.756])
    const f=g.turn([c.instrument.x,c.instrument.y,0],c.sign*PI*.5)
    bench(f,1.988,c,p)
    readingLamp(f,c)
    umbrellaStand(f.turn([1.397,0,0]),c,p,c.key+77)
  }
}

// An open violin case. The well has two bouts, sharply cut corners,
// a narrow neck rest and a smaller recess for the scroll. One bow is
// clipped into the raised lid. The corresponding instrument is absent.
const well=[
  [-.393,.017],[-.387,.044],[-.367,.079],[-.342,.1],[-.311,.109],
  [-.279,.107],[-.254,.096],[-.236,.087],[-.225,.094],[-.217,.092],
  [-.216,.08],[-.206,.073],[-.189,.068],[-.17,.067],[-.146,.074],
  [-.139,.081],[-.136,.091],[-.13,.089],[-.119,.081],[-.098,.089],
  [-.074,.089],[-.052,.083],[-.032,.067],[-.015,.043],[-.009,.023],
  [.064,.023],[.116,.019],[.133,.031],[.149,.033],[.159,.029],
  [.174,.033],[.188,.029],[.201,.017],[.211,.026],[.232,.026],[.241,.013]
]
function velvetWell(f,velvet){
  const n=well.length-1,lining=scale(velvet,.411),welt=scale(velvet,.811)
  const base=.027,h=.131,d=.139
  // The straight sides fit the timber tray. Where the re-entrant corners
  // briefly double back, the lining tapers to a point on the moulding.
  for(const s of both){
    const sample=(u,t,i)=>[well[i][0],s*well[i][1],base+(h-base)*t]
    f.grid(n,2,sample,null,welt,236,{flip:s<0,ao:(u,t)=>.34+.601*t})
    f.grid(n,2,(u,t,i)=>[well[i][0],s*(well[i][1]+(d-well[i][1])*t),h+.003*sin(PI*t)],
      up,velvet,236)
    f.rod(well.map(([x,y])=>[x,y*s,h-.001]),.0041,scale(velvet,1.067),236)
  }
  for(const s of both){
    const [x,w]=s<0?well[0]:well.at(-1),out=s<0?-.429:.263
    f.tile((x+out)*.5,0,h,abs(x-out),2*d,velvet,236)
    f.plane([x,-w,base],[0,2*w,0],[0,0,h-base],s>0?west:east,welt,236)
  }
  f.tile(-.081,0,base,.702,2*d,lining,236)
  f.soft(.071,0,.027,.077,.061,.071,.011,velvet,236)
  f.soft(-.187,0,.031,.171,.089,.009,.004,scale(velvet,.471),236)
  f.block(.071,-.051,.131,.071,.046,.006,scale(velvet,.92),236)
  f.rod([[.071,.065,.132],[.073,.022,.142],[.077,-.012,.119],
    [.075,-.036,.143],[.075,-.069,.138]],.01,scale(velvet,.72),236,7)
  f.bar([.075,-.065,.144],[.075,-.065,.149],.008,brass,233,6,true)
}
function bowInLid(f,col){
  const y=.161
  // Pernambuco stick, silk grip, ebony frog and tensioned horsehair.
  const path=[]
  for(let i=0;i<17;i++){
    const u=i/16
    path.push([-.367+.718*u,y+.032-.017*sin(u*PI),.037+.003*sin(u*PI)])
  }
  f.rod(path,t=>.0057-.0019*t,[.301,.116,.039],29,8)
  f.block(-.308,y+.012,.029,.047,.029,.016,iron,237)
  f.block(-.268,y+.016,.028,.018,.021,.017,steel,43)
  f.bar([-.376,y+.032,.036],[-.334,y+.032,.036],.0082,steel,43,8,true)
  f.bar([-.312,y+.01,.046],[-.312,y+.01,.049],.0057,milk,237,8,true)
  f.bar([-.265,y+.022,.04],[-.174,y+.016,.04],.0068,ink,234,8)
  f.bar([-.197,y+.016,.04],[-.143,y+.015,.04],.0069,steel,43,8)
  f.rod([[.341,y+.031,.037],[.359,y+.031,.037],[.347,y+.003,.038],[.335,y,.038]],
    .007,scale(bronze,1.172),29,6)
  f.rod([[-.288,y,.033],[.345,y,.033]],.0036,milk,237,6)
  for(const s of both){
    const x=s*.252
    f.soft(x,y+.017,.011,.032,.091,.024,.009,scale(col,.573),236)
    f.rod([[x,y-.025,.01],[x,y-.016,.055],[x,y+.048,.055],[x,y+.067,.012]],
      .008,scale(col,.613),236)
    f.bar([x,y+.044,.06],[x,y+.044,.065],.0067,brass,233,8,true)
  }
}
function violinCase(f,c,p){
  const a=.473,b=.166,h=.144
  const velvet=choose(sample(c.key+175),[[.384,.053,.049],[.073,.226,.221],[.289,.067,.053]])
  const lining=scale(velvet,.843),leather=[.098,.058,.042],hair=[.314,.16,.069]
  // Bottom, stitched edges, inside lip and the two catches.
  f.shadow(0,0,0,2*a-.044,2*b-.022,.061,.691)
  f.soft(0,0,0,2*a,2*b,.027,.009,leather,234)
  for(const s of both){
    f.soft(s*(a-.021),0,.017,.041,2*b,.124,.011,leather,234)
    f.soft(0,s*(b-.013),.017,2*a-.043,.027,.124,.01,leather,234)
    f.block(0,s*(b-.02),.137,2*a-.046,.007,.006,bronze,233)
    f.soft(.271*s,b,.121,.078,.026,.057,.006,bronze,233)
    f.bar([.271*s-.044,b,.159],[.271*s+.044,b,.159],.009,brass,233,8)
    f.block(.314*s,-b-.006,.072,.054,.013,.047,bronze,233)
    f.block(.314*s,-b-.013,.084,.043,.013,.026,brass,233)
    f.block(.314*s,-b-.02,.057,.024,.006,.053,bronze,233)
    f.bar([.314*s,-b-.025,.079],[.314*s,-b-.031,.079],.005,steel,43,8,true)
    f.block(s*.091,-b-.009,.044,.036,.019,.036,bronze,233)
    for(const z of [.004,.121])f.block(s*.446,-b-.005,z,.041,.016,.018,hair,234)
  }
  f.bar([-.458,-b-.001,.031],[.458,-b-.001,.031],.0021,hair,234)
  f.rod([[-.09,-b-.017,.067],[-.09,-b-.041,.06],[-.071,-b-.061,.039],
    [.071,-b-.061,.039],[.09,-b-.041,.06],[.09,-b-.017,.067]],.012,hair,234,8)
  velvetWell(f,velvet)
  // Accessory pocket and a second ticket tied to the loop.
  f.soft(.347,0,.022,.169,.278,.112,.009,velvet,236)
  f.block(.265,0,.112,.009,.278,.024,lining,236)
  f.rod([[.311,.093,.132],[.313,.056,.18],[.338,.039,.206],[.354,.021,.212]],
    .0021,scale(paper,.739),20)
  f.block(.35,.023,.131,.079,.023,.069,scale(velvet,.813),236)
  f.shadow(.351,-.025,.134,.105,.096,.018)
  const tilt=.641
  const tag=f.turn([.35,-.025,.136],-.241*c.sign).child([0,0,.041],east,[0,cos(tilt),sin(tilt)])
  tag.soft(0,0,0,.112,.137,.007,.003,brass,233)
  tag.tile(0,-.013,.0076,.099,.098,c.tone.sign,237)
  tag.letter(String(c.number),[0,-.014,.0086],up,.058,paper,.089,{font:'bold',up:back})
  tag.bar([0,.052,.007],[0,.052,.009],.008,ink,20,8,true)
  // The narrow straps take the tensile load, leaving the lid slightly
  // beyond vertical. Make the bow and velvet project rather than print.
  const angle=.146
  const lid=f.child([0,b-.006,h],east,[0,sin(angle),cos(angle)])
  lid.soft(0,b,-.043,2*a,2*b,.046,.014,leather,234)
  lid.soft(0,b,.001,.898,.277,.011,.005,lining,236)
  for(const s of both){
    lid.soft(.456*s,b,-.003,.026,2*b-.022,.031,.009,velvet,236)
    lid.soft(0,b+.147*s,-.003,.921,.026,.032,.008,velvet,236)
    lid.block(.314*s,.327,-.021,.049,.027,.032,bronze,233)
    f.rod([[.411*s,.034,.127],[.411*s,.118,.245],[.411*s,.173,.341]],.007,hair,234,6)
  }
  bowInLid(lid,velvet)
  lid.tile(0,.073,.014,.171,.039,scale(velvet,.416),236)
  lid.letter('A. RENNER',[0,.073,.0148],up,.021,scale(brass,1.251),.143,{font:'serif',up:back})
}
function leftBehind(g,room){
  const c=room.custom,p=room.profile
  if(p.density<=.067||!p.clutter)return
  const seatFrame=g.turn([c.instrument.x,c.instrument.y,seat],c.sign*PI*.5)
  const angle=c.sign*(.034+.058*p.disorder)
  violinCase(seatFrame.turn([.015,-.043,0],angle),c,p)
}

// A station clock stopped on the number of the claim. In some buildings
// the clockmaker has left just the minute hand.
function dial(g,c,p){
  const r=min(.318,(c.height-3.011)*.5),hour=7+(c.key>>>14)%4
  const body=c.tone.sign
  const f=g.child([0,0,2.814+r],east,up)
  f.turned(0,0,[[-.128,r-.018],[-.103,r],[-.026,r],[-.009,r-.008],[0,r-.036]],body,237,32)
  f.turned(0,0,[[-.007,r-.036],[.008,r-.034],[.009,r-.041],[.004,r-.044]],bronze,233,32)
  f.cap(Array.from({length:36},(_,i)=>[(r-.043)*cos(TAU*i/36),(r-.043)*sin(TAU*i/36),.0005]),up,paper,237)
  for(let i=0;i<60;i++){
    const a=TAU*i/60,q=f.turn([0,0,.0021],-a)
    q.tile(0,r-.068,0,i%5?.005:.012,i%5?.012:.035,ink)
    if(i%15===0)f.letter(String(i===0?12:i/5),[(r-.127)*sin(a),(r-.127)*cos(a),.0029],up,
      .052,ink,.082,{font:'regular',up:back})
  }
  const minute=TAU*(c.number%60)/60
  const hand=(a,length,z,w,col)=>{
    const q=f.turn([0,0,z],-a)
    q.block(0,length*.381,0,w,length*1.257,.005,col,237)
  }
  if(p.weirdness<.797)hand(TAU*hour/12+minute/12,.343*r,.004,.022,iron)
  hand(minute,r-.095,.011,.014,ink)
  f.turned(0,0,[[.016,.031],[.023,.024],[.027,.007]],bronze,233,12,{caps:true})
}

function readingLamp(f,c){
  f.bar([0,.398,2.117],[0,.491,2.117],.101,bronze,233,12,true)
  f.bar([0,.39,2.117],[0,.401,2.117],.079,c.tone.sign,237,12,true)
  f.rod([[0,.394,2.117],[0,.298,2.119],[0,.232,2.164],[0,.173,2.199],
    [0,-.303,2.199],[0,-.371,2.177],[0,-.386,2.126],[0,-.386,2.078]],.018,bronze,233,8)
  const lamp=f.turn([0,-.386,0])
  lamp.turned(0,0,[[2.005,.183],[2.034,.179],[2.081,.106],[2.102,.042],[2.143,.031]],c.tone.sign,237,18)
  lamp.turned(0,0,[[2.001,.183],[2.013,.185]],brass,233,18)
  lamp.turned(0,0,[[1.919,.021],[1.926,.078],[1.956,.131],[2.013,.152]],scale(opal,2.048),232,18,{emit:true})
  lamp.turned(0,0,[[1.911,.011],[1.918,.031],[1.933,.034]],bronze,233,10,{caps:true})
}

export function buildCloakroom(room,api){
  const g=workshop(api)
  shell(room,g)
  galleries(g,room)
  leftBehind(g,room)
  const c=room.custom,f=g.turn([c.x,c.y,0])
  counterJoinery(f,c,room.profile)
  canopy(f,c,room.profile)
  transaction(f,c,room.profile)
  carousel(f,c,room.profile)
}

