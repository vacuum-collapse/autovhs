// The bedroom floor. A room card, a second copy beyond a false window
// and a third bed with a fresh hollow in the quilt. All four installations
// come from the same cutting list, including fabric placement and the price.
import {pottedPlant} from './plants.js'
import {fitting,domesticSeed} from './domestic.js'
import {ceilingLamp,standingLamp} from './lamps.js'

const H=5.28,wallH=2.72,w=6.12,bay=3.62,floorZ=.016,pivot=1.594
const pi=Math.PI,tau=2*pi
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const mix=(a,b,t)=>a+(b-a)*t
const ease=(t,a,b)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)}
const dye=(color,k)=>color.map(v=>v*k)
const sub=(a,b)=>a.map((v,i)=>v-b[i])
const unit=n=>{const s=1/(Math.hypot(...n)||1);return n.map(v=>v*s)}
const cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X]
const up=[0,0,1],toward=[0,1,0],black=[.015,.014,.013],paper=[.83,.81,.74],
  white=[.72,.713,.653],metal=[.38,.349,.304],gilt=[.58,.383,.172],chrome=[.348,.332,.291],
  blue=[.046,.102,.127],ochre=[.842,.438,.057],wine=[.383,.053,.041]
const series=[
  // Antique stain, open pine slats, black lacquer, a canvas sling in birch.
  {item:'HEDLID',finish:'Betsad furu',price:'2.965.-',pine:[.485,.232,.093],linen:[.076,.125,.203],velvet:[.045,.106,.114],paint:[.629,.588,.454]},
  {item:'GRANVAL',finish:'Massiv furu',price:'1.875.-',pine:[.654,.418,.191],linen:[.507,.592,.603],velvet:[.293,.127,.097],paint:[.477,.535,.463]},
  {item:'ÅLBRUN',finish:'Svartlackerad',price:'2.345.-',pine:[.062,.062,.051],linen:[.687,.591,.399],velvet:[.167,.212,.242],paint:[.579,.459,.386]},
  {item:'LJUSUDDE',finish:'Björk och väv',price:'3.125.-',pine:[.715,.521,.309],linen:[.433,.452,.396],velvet:[.53,.443,.277],paint:[.483,.534,.547]}
]

function place(b,u,d,z){
  return {x:b.x-b.ny*u+b.nx*d,y:b.y+b.nx*u+b.ny*d,z:z+floorZ}
}
// The long rail pair is sold in carton 2 of 2. The headboard and feet
// are picked in the neighbouring slot under the very same article number.
const isBedStock=(bayID,level)=>bayID===2&&(level===1||level===2)
function shelfStock(bayID,key,clutter,disorder,density){
  // Separate lanes stop wide packages protruding into their neighbours.
  // The next centre must stay over its support rectangle and the rotated
  // footprint must remain inside this bay. Equal thicknesses are intentional.
  const roll=domesticSeed(key^Math.imul(bayID+1,0x597399d1)),boxes=[]
  for(let level=0;level<4;level++){
    const bed=isBedStock(bayID,level),rail=level===2
    const lanes=bed?1:1+Math.floor(roll()*(level===0?1:2.774)),pitch=2.258/lanes
    for(let i=0;i<lanes;i++){
      const left=pitch*(i-(lanes-1)*.5)
      const width=bed?(rail?2.151:1.756):(.788+.119*roll())*pitch
      const length=bed?(rail?.432:.848):.634+.219*roll()
      const thick=bed?(rail?.103:.147):.09+.092*roll()
      const unit=roll(),tone=.735+.429*roll()
      const max=Math.floor(.752/thick)
      const n=clamp(Math.round(max*(.51*density+.72*clutter+.57*unit*Math.min(1,density+clutter)-.28)),0,max)
      let u=left,d=bed?.44-length*.5:0
      for(let j=0;j<n;j++){
        const a=.122*disorder*(roll()-.5),ca=Math.cos(a),sa=Math.abs(Math.sin(a))
        const R=(pitch-width*ca-length*sa)*.5-.006,S=(.974-width*sa-length*ca)*.5-.006
        const base=j?.054:.239
        u=clamp(u+(roll()-.5)*disorder*base,left-R,left+R)
        d=clamp(d+(roll()-.5)*disorder*base,-S,S)
        const z=.245+.845*level+j*thick
        boxes.push({u,d,z,a,width,length,thick,level,lane:i,index:j,tone:tone*(.91+.18*roll())})
      }
    }
  }
  return boxes
}

export function showroomPlan({id,seed,entry,sign,profile,wall,node,aim,depth}){
  const key=(profile.seed??(seed^Math.imul(id+1,5977)))^0x37a71a03
  const r=domesticSeed(key),{complexity,density,disorder,ornament,clutter,wear}=profile
  const c=clamp(entry+sign*(.7+1.02*r()),-5.36,5.36)
  const x=u=>c+sign*u
  const pitch=7.06+.88*complexity+.12*r(),A=9.6+.52*r(),B=A+pitch,C=B+pitch
  const win=B-3.42,exit=clamp(x(1.38*(r()-.53)),-5.7,5.7)
  const style=Math.floor(4*r()),spread=r(),colour=r(),shape=r()
  const bayNumber=11+Math.floor(16*r()),article=String(105000+Math.floor(879989*r()))
  const order=article.slice(0,3)+' '+article.slice(3)
  const walls=[],floors=[],rugs=[],practicals=[],tubes=[],occluders=[],stops=[],racks=[],lamps=[]
  const displays=[A,B,C].map((y,i)=>({
    x:x(i===1?-bay:bay),y,nx:0,ny:-1,side:i===1?-sign:sign,i,
    tag:i===0?-sign:sign,curtain:i===1
  }))
  displays.push({x:x(-10.91),y:win,nx:sign,ny:0,side:1,i:3,tag:-1,copy:true})
  const card=b=>place(b,b.tag*1.018,2.184,1.31)
  const mattress=place(displays[2],-sign*.426,1.029,.555)
  const rod={x:x(-w+.221),y:win,z:2.467}
  const custom={type:'showroom',key,c,sign,A,B,C,pitch,win,style,bayNumber,order,spread,colour,shape,displays,
    walls,floors,rugs,practicals,tubes,occluders,racks,lamps,stops,noAuto:true,
    card:card(displays[0]),copyCard:card(displays[3]),mattress,rod,
    centerX:rod.x,centerY:rod.y,ball:{x:mattress.x,y:mattress.y}}
  const bounds=(x0,y0,x1,y1)=>[Math.min(x0,x1),Math.min(y0,y1),Math.max(x0,x1),Math.max(y0,y1)]
  const slab=(a,b,u,d,z=0,Z=H,finish=0)=>{
    const p=bounds(x(a),b,x(u),d)
    wall(...p,z,Z)
    walls.push([...p,z,Z,finish])
  }
  const block=(p,W,D,z,Z,a=0)=>occluders.push([{x:p.x,y:p.y,a},W,D,z,Z])
  const practical=(p,e,rgb,R=.12,S=.12,style)=>practicals.push([p.x,p.y,p.z,e,...rgb,R,S,style])
  const tungsten=[1.49,.927,.514],fluor=[.97,1.011,.984],shade=[1.237,.978,.738]
  // The two portals are exactly flush with the previous and next rooms.
  for(const [center,y] of [[entry,0],[exit,depth-.16]]){
    const u=(center-c)*sign
    slab(-w,y,u-1.2,y+.16)
    slab(u-1.2,y,u+1.2,y+.16,2.25)
    slab(u+1.2,y,w,y+.16)
  }
  slab(w,0,w+.18,depth)
  slab(-w-.18,0,-w,win-2.52)
  slab(-w-.18,win+2.52,-w,depth)
  // A real, full-depth frame. There is no texture standing in for the
  // adjoining room. A light leaks through the narrow join in the curtains.
  slab(-w-.18,win-2.52,-w,win-1.42)
  slab(-w-.18,win+1.42,-w,win+2.52)
  slab(-w-.18,win-1.42,-w,win+1.42,0,.446)
  slab(-w-.18,win-1.42,-w,win+1.42,2.384)
  slab(-11.09,win-2.52,-10.91,win+2.52,0,H,1)
  slab(-10.91,win-2.52,-w-.18,win-2.36)
  slab(-10.91,win+2.36,-w-.18,win+2.52)
  for(const b of displays){
    const direction=b.side*sign
    if(!b.copy){
      slab(direction*1.26,b.y,direction*w,b.y+.14,0,wallH,1)
      if(complexity>.51)slab(direction*1.26,b.y+.14,direction*1.479,b.y+.61,0,wallH)
      // Opposite the bedroom is one sales wall in each department.
      slab(-direction*3.76,b.y-4.9,-direction*3.935,b.y,0,wallH,2)
      slab(-direction*3.76,b.y-.144,-direction*2.166,b.y,0,wallH,2)
      slab(-direction*3.76,b.y-4.9,-direction*2.166,b.y-4.756,0,wallH,2)
    }
    const rect=(u,d,U,D)=>{
      const p=place(b,u,d,0),q=place(b,U,D,0)
      return bounds(p.x,p.y,q.x,q.y)
    }
    floors.push(b.copy?rect(-2.36,0,2.36,4.608):rect(-2.35*b.side,0,2.489*b.side,5.21))
    // A flat weave stops at the feet. Its edge never passes under a post.
    rugs.push(rect(-1.32,2.273,1.32,3.951))
    block(place(b,0,1.14,0),1.676,2.02,.178,.494,b.copy?pi*.5:0)
    for(const s of [-1,1]){
      block(place(b,1.267*s,.371,0),.492,.378,.083,.526,b.copy?pi*.5:0)
      practical(place(b,1.31*s,.324,.871),.099,style===2?[.882,.981,1.26]:tungsten,.116,.108,'vellum')
    }
    b.pendant=place(b,.337,1.522,2.316)
    b.pendant.style=style===0||style===3?'paper':'enamel'
    practical(b.pendant,.492,shade,.183,.183,b.pendant.style)
    practical(place(b,-.553,3.136,3.25),.651,[1.077,1.035,.924],.45,.145)
    if(!b.copy){
      if(!b.curtain&&density>.413)block(place(b,1.793*b.side,2.911,0),.626,.634,.116,.531)
      if(density>.318)block(place(b,2.019*b.side,.349,0),.846,.588,.07,2.026)
      practical(place(b,2.172*b.side,3.42,1.83),.184,[.754,.933,1.237],.142,.724)
    }
  }
  for(const [f,y] of [1.71,6.17,10.94,15.46,19.41,23.91,27.23,31.16,35.42].entries()){
    const dead=f>0&&f<7&&r()<wear*.22
    const p={x:x((f%2?-.21:.21)+.142*(r()-.5)),y,z:4.06,dead}
    tubes.push(p)
    if(!dead)practical(p,1.428,fluor,.754,.115)
  }
  const galleryCenter=x(-3.76),s=sign
  const ceiling=wallH-.052
  const count=3+Math.floor(3.49*density)
  for(let i=0;i<count;i++){
    const p={x:galleryCenter+s*(.612+.483*(i%2)),y:A-4.245+i*3.48/(count-1),
      z:1.75+.48*r(),style:(i+style)%3?'paper':'enamel',tone:r(),ceiling}
    lamps.push(p)
    practical(p,.213,tungsten,.168,.168,p.style)
  }
  for(let i=0;i<(density>.426?2:1);i++){
    const body=style===2||i===1?'bowl':style===0?'pleat':'vellum'
    const p={x:galleryCenter+s*1.388,y:A-3.811+2.717*i,z:body==='bowl'?1.72:1.413,style:body,tone:r()}
    lamps.push(p)
    practical(p,.231,shade,.18,.18,p.style)
  }
  for(const y of [A,B,C]){
    const p={x:x(y===B?2.894:-2.894),y:y-2.45,z:wallH-.14}
    practical(p,y===A?.228:.734,fluor,.246,.558)
  }
  const back=C+.852,pickup=(34.36-back)/3
  custom.back=back
  for(const j of [-1,1]){
    for(let i=0;i<3;i++){
      const X=x(2.562*j),y=back+pickup*(i+.5)
      const ID=racks.length
      const cartons=shelfStock(ID,key,clutter,disorder,density)
      racks.push({x:X,y,pickup,side:sign*j,ID,cartons})
      // Set the core back from the lit ends of the cartons. A solid to
      // the front rail would cast a heavy shadow on the cartons themselves.
      block({x:X+.174*sign*j,y},.454,pickup-.089,.219,2.795)
      block({x:X,y},1.021,pickup-.089,.119,.242)
    }
    slab(j*3.344,back,j*3.57,34.36,0,3.85)
  }
  const pick=racks[2]
  custom.pad={x:pick.x+sign*.666,y:pick.y+sign*.036,z:1.532}
  // The operator approaches both display cards and then the marked rack.
  // Fillet the path separately from the direction of the lens.
  const go=(u,y,r=1.12)=>node(x(u),y,r)
  const stop=(type,u,y,p,S)=>stops.push({type,x:x(u),y,atX:p.x,atY:p.y,z:p.z,sign:S})
  node(entry,1.28,.6);go(.113,3.31,1.116)
  go(2.541,A-4.527,1.18);go(2.541,A-3.132,.155)
  stop('swingCard',2.541,A-3.241,custom.card,sign)
  go(.24,A-2.795,1.31);go(.24,A+1.165,1.26)
  go(-1.073,B-4.052,1.083);go(-3.889,win,.237)
  stop('partCurtain',-3.75,win-.026,{...rod,z:1.442},-sign)
  go(-3.633,B-2.781,.314);go(-.094,B-2.696,1.452)
  go(-.094,B+1.118,1.16);go(2.073,C-3.911,1.052)
  go(2.073,C-1.632,.339)
  stop('untuck',2.073,C-1.636,mattress,sign)
  go(1.786,C-1.16,.332);go(.18,C-.886,.721)
  go(.13,C+2.66);go(-.166,30.96)
  go(-1.007,pick.y-.274,.235)
  stop('pickup',-1.007,pick.y-.292,custom.pad,-sign)
  go(-.878,pick.y+.821,.441)
  node(exit,depth-1.972,.88);node(exit,depth-.85)
  aim(displays[0].x,A-.648);aim(galleryCenter+s, A-2)
  aim(x(2.58),B-1.89);aim(x(-2.48),C-2.25);aim(x(2.073),back+2.64)
  return {exit,door:2.4,custom}
}


export function showroomCue(c,type,t,weight,arriving,leaving,hold,mild,d){
  const pulse=(a,b,f)=>ease(t,a,a+f)*(1-ease(t,b-f,b))
  const {card,rod,copyCard,mattress}=c
  let atX=card.x,atY=card.y,Z=card.z,lean=0,zoom=0,lower=0,kick=0,hush=0
  if(leaving&&(type==='swingCard'||type==='partCurtain')&&-d>.759){
    const lamps=type==='swingCard',look=lamps?-c.sign:c.sign
    const l=lamps?3.97:5.72
    // Let the head follow the lamp gallery and the linen wall briefly
    // while the feet complete the turn back out to the concrete aisle.
    const peek=ease(-d,.759,lamps?1.69:2.41)*(1-ease(-d,l-1.68,l))
    return {atX:c.c+look*2.953,atY:(lamps?c.A:c.B)-2.46,
      Z:lamps?1.619:1.274,weight:peek*(lamps?.78:.649),lean:0,kick:0,zoom:.111*peek,lower:0,hush:.18*peek}
  }
  if(leaving&&(type==='swingCard'||type==='partCurtain'))weight=1-ease(-d,.313,.753)
  if(type==='swingCard'){
    // The operator reads the self-collection number, then checks the bed
    // it has been tied to before turning back into the main aisle.
    const frame=arriving?1-ease(d,2.95,.31):ease(t,3.54,4.87)
    atX=mix(card.x,c.displays[0].x,frame)
    atY=mix(card.y,c.A-.713,frame)
    Z=mix(card.z,.867,frame)
    lower=(mild?.113:.148)*pulse(.02,4.77,.82)
    lean=.153*pulse(.13,3.957,.864)
    kick=(mild?.003:.012)*pulse(1.16,1.66,.196)
    zoom=.97*pulse(.23,4.04,1.01)
    hush=.65*pulse(.24,4.13,.77)
  }else if(type==='partCurtain'){
    // A catch of the inner hem, a pull and a short rack through the glass.
    const reveal=ease(t,2.46,3.98)
    const read=ease(t,3.65,4.98)
    atX=mix(rod.x,copyCard.x,reveal)
    atY=mix(rod.y-.198*c.sign*pulse(.78,2.58,.65),copyCard.y,.92*read)
    Z=mix(1.41+.36*pulse(.82,2.74,.81),mix(.985,copyCard.z,read),reveal)
    lower=.102*pulse(.21,6.42,.96)
    lean=.142*pulse(2.62,6.54,1.18)
    zoom=.21*pulse(.12,6.91,.73)+1.085*pulse(3.13,7.19,1.17)+1.37*pulse(4.024,6.78,1.115)
    hush=.88*pulse(.84,6.78,.73)
    if(arriving)weight*=ease(d,3.84,1.1)
  }else if(type==='untuck'){
    const search=ease(t,4.36,5.87)
    const p=arriving?ease(d,3.96,.28):1
    atX=mix(c.displays[2].x,mattress.x,p)
    atY=mix(c.C-1.11,mattress.y-.718*search,p)
    Z=mix(1.029,mattress.z-.082*ease(t,1.63,2.97)+.109*search,p)
    lower=(mild?.164:.236)*pulse(.08,5.97,1.31)
    lean=.187*pulse(.46,5.65,1.23)
    zoom=.51*pulse(.12,5.34,1.16)+.284*pulse(2.34,4.77,1.08)
    kick=(mild?.005:.019)*pulse(2.224,2.784,.24)
    hush=.88*pulse(.66,6.14,1.04)
    if(arriving)weight*=ease(d,3.67,1.05)
  }else if(type==='pickup'){
    const {pad}=c
    const check=pulse(.781,hold-.221,.866)
    atX=pad.x
    atY=pad.y-c.sign*.057*(1-check)
    Z=pad.z+.094*(1-ease(t,.28,1.18))-.016*check
    zoom=1.032*pulse(.108,hold-.087,.827)+1.081*pulse(1.133,3.633,.822)
    lean=.149*pulse(.137,hold-.143,.729)
    lower=(mild?.033:.047)*pulse(.231,hold-.132,.704)
    hush=.83*pulse(.173,hold,.807)
    if(arriving)weight*=ease(d,3.443,.693)
  }
  return {atX,atY,Z,weight,lean,kick,zoom,lower,hush}
}

export const showroomVS=`
  if(kind>=340&&kind<=359){
    local=point;
    if(kind==359&&uv.y< -1.5){
      // A low-cost quartz movement pauses between ticks. At the stranger
      // end of the range the later displays have a reversed movement.
      bool reverse=uv.y< -3.;
      vec2 hand=vec2(uv.x,uv.y+(reverse?4.:2.));
      float t=fract(seconds);
      float u=floor(seconds)-1.+smoothstep(.0,.053,t)+.066*exp(-16.*t)*sin(77.*t);
      float a=(mod(u,60.)+1.)*.104719755*(reverse?-1.:1.);
      vec2 delta=mat2(cos(a),-sin(a),sin(a),cos(a))*hand-hand;
      P.xy+=vec2(-norm.y,norm.x)*delta.x;
      P.z+=delta.y;
      kind=20;
      uv=vec2(.5);
    }else if(kind==348){
      // Cord-drawn rings are packed at the two ends of the same steel
      // rod. The weighted hem lags, then swings back under the rings.
      bool ring=uv.y<0.;
      float below=ring?0.:uv.y;
      float time=encounter-.276*below*below;
      float pulled=smoothstep(24.91,27.86,time);
      float after=max(0.,time-27.86);
      float shake=.046*sin(8.82*after)*exp(-2.87*after);
      float speed=sin(pulled*3.14159265);
      P.y+=uv.x*gameBall.z*(1.136*pulled+below*shake);
      P.x+=gameBall.z*below*(.047*speed*sin(9.*uv.x+17.*below-6.*time)+.028*pulled*abs(uv.x));
      P.z+=below*speed*.012;
      if(ring)kind=43;
      else {
        N.y*=1.+2.73*pulled;
        L*=1.-.317*pulled*(1.-abs(norm.y));
      }
    }else if(kind>=350&&kind<=353){
      // A stiff clear sleeve and the printed insert rotate with the line.
      // The display behind the glass repeats the exact same disturbance.
      bool copy=kind==351||kind==353;
      vec2 axis=copy?vec2(gameBall.z,0.):vec2(0.,-1.);
      float t=max(0.,encounter-(copy?28.68:.94));
      float a=.46*exp(-1.045*t)*sin(6.43*t);
      float h=1.594-point.z;
      P.xy+=axis*h*sin(a);
      P.z+=h*(1.-cos(a));
      float d=dot(N.xy,axis);
      N.xy+=axis*(d*(cos(a)-1.)-sin(a)*norm.z);
      N.z=cos(a)*norm.z+sin(a)*d;
      kind=kind<352?20:129;
    }else if(kind>=354&&kind<=356){
      // A measured load in the springs. Preserve the surface normals by
      // differentiating the same elliptical falloff used for position.
      vec2 r=point.xy-gameBall.xy;
      float age=max(0.,encounter-49.58);
      float settle=max(0.,age-1.18);
      float full=smoothstep(.0,1.18,age)+.075*sin(13.6*settle)*exp(-3.59*settle);
      float sink=kind==356?smoothstep(.284,.472,point.z):1.;
      vec2 v=r*vec2(11.62,9.17);
      float load=.138*full*exp(-dot(r,v))*sink;
      vec2 p=r+vec2(.042*gameBall.z,-.24);
      vec2 q=p*vec2(22.,7.1);
      float tail=.034*full*exp(-dot(p,q))*sink;
      P.z-=load+tail;
      N.xy-=2.*(v*load+q*tail)*norm.z;
      L*=1.-1.696*load-.883*tail;
      kind=kind==354?346:345;
    }
  }`

export const showroomFS=`
  }else if(kind==340){
    // Machine-trowelled concrete. Expansion cuts every 3.6 m, surface
    // scuffs in the aisle and faint caster marks approaching the trolley.
    vec2 slab=local.xy/3.6+vec2(.22,.37);
    vec2 cut=abs(fract(slab+.5)-.5);
    float joint=max(line(cut.x,.00065),line(cut.y,.00065));
    vec3 wearC=tex(patina,local.xy*.212+vec2(.62,.219));
    float aggregate=tex(carpet,local.xy*.954).g;
    float shift=hash(floor(slab));
    float gloss=.082+.076*finish.g+.068*abrasion+.021*wearC.b;
    vec2 normalTile=vec2(dirt.r-.5,finish.g-.5);
    vec3 bump=normalize(n+vec3(.034*normalTile,0.));
    float scar=soil*smoothstep(.57,.742,wearC.r+.18*finish.r);
    float center=local.x-gameBall.x+3.194*gameBall.z;
    float path=center+.187*sin(local.y*.783)+.041*sin(.945*local.y);
    float wheel=abs(abs(path-1.11*gameBall.z)-.28);
    float rubber=(1.-smoothstep(.0,.075,wheel))*smoothstep(26.,30.6,local.y);
    vec3 streak=tex(wear,local.xy*vec2(1.79,.165));
    float drag=(1.-smoothstep(.73,1.91,abs(path)))*(.61+streak.b*.61);
    float worn=abrasion*(.16+.84*drag)*smoothstep(.53,.842,finish.g+.29*streak.r);
    float stain=.37*scar+.16*muck+.22*worn+.134*rubber*(.367+soil+.14*streak.g);
    c=vec3(.239,.257,.246)*(.716+.181*aggregate+.241*wearC.g+.145*shift);
    c*=1.-.611*joint-stain;
    c*=.713+.482*finish.g+.207*(dirt.g-.41)+.082*aggregate;
    highlight(reflect(-v,bump),gloss,.194*(1.-joint));
    polished=.84-.44*joint;
  }else if(kind==341&&uv.y>1.5){
    if(uv.y>3.5){
      vec3 pile=tex(carpet,local.xy*.827);
      c=vec3(.513+.872*pile.g+.18*pile.b-.142*muck);
      c+=.061*pow(1.-facing,3.);
    }else{
      vec2 p=local.xy/.3;
      vec2 g=abs(fract(p+.5)-.5);
      float cut=max(line(g.x,.0057),line(g.y,.0057));
      float tile=hash(floor(p));
      c=vec3(.757+.126*tile+.136*finish.g+.163*dirt.g-.077*muck);
      c*=1.-.484*cut;
      highlight(reflect(-v,n),.067+.079*finish.b,.211*(1.-cut));
      polished=.916-.624*cut;
    }
  }else if(kind==341||kind==343||kind==344){
    // Thin coats of varnish over cut pine. Bend the growth lines around
    // occasional knot centres. The grain follows the longer dimension.
    bool boards=kind==341;
    vec2 q=boards?local.xy:(abs(n.z)>.7?local.xy:vec2(local.x+local.y,P.z));
    if(kind==344)q=q.yx;
    float row=floor(q.y/.139);
    float run=q.x*.802+hash(vec2(row,1.713));
    float panel=hash(vec2(floor(run),row));
    vec2 seam=abs(fract(vec2(run,q.y/.139)+.5)-.5);
    float gapW=boards?max(line(seam.x,.00064),line(seam.y,.00573)):0.;
    if(boards)q.y+=row*.462+panel*.175;
    vec2 stockP=q*vec2(1.86,5.61);
    vec2 cell=floor(stockP),knot=fract(stockP)-.5;
    float chance=hash(cell);
    knot+=.36*vec2(chance-.5,hash(cell+1.)-.5);
    float b=dot(knot,knot);
    float branch=smoothstep(.64,.97,chance)*exp(-b*46.);
    vec3 fibres=tex(patina,q*vec2(.458,2.297)+.016*finish.gb);
    vec3 gum=tex(patina,q*vec2(.354,3.196));
    float grain=q.y*931.+21.3*fibres.g+11.*fibres.b+4.4*gum.g+38.*branch;
    float lines=(sin(grain)+.3*cos(1.88*grain))*(1.-smoothstep(.97,5.6,fwidth(grain)));
    float k=.732+.293*fibres.g+.268*gum.b+.053*lines-.531*branch-.082*finish.r;
    c=vec3(k*(boards?.895+.176*panel:1.));
    c*=1.-.578*gapW-.081*muck;
    c*=1.+vec3(.045,-.012,-.122)*upkeep.y;
    highlight(reflect(-v,n),.106+.103*fibres.b+.049*abrasion,.143*(1.-.846*gapW));
    if(boards)polished=.746-.548*gapW;
  }else if(kind==342){
    vec3 paint=tex(plaster,vec2(plane.x*.17,clamp(1.-abs(P.z-.108)*.301,.04,.98)));
    float chips=abrasion*smoothstep(.563,.78,finish.r+.21*paint.g);
    c=vec3(.87+.135*paint.g+.162*paint.b-.11*muck);
    c*=1.-.133*lower-.082*chips-.057*soil*paint.r;
    highlight(reflect(-v,n),.288,.057);
  }else if(kind==345||kind==346){
    vec2 cloth=uv;
    float printType=floor(cloth.x*.25);
    cloth.x-=4.*printType;
    vec3 nap=tex(carpet,cloth*2.186);
    vec3 fuzz=tex(patina,cloth*vec2(1.36,2.091));
    float rib=sin(2730.*cloth.x)*sin(3231.*cloth.y);
    float fine=1.-smoothstep(.00054,.00192,max(fwidth(cloth.x),fwidth(cloth.y)));
    float k=.481+.336*nap.g+.287*fuzz.b+.091*fine*rib;
    c=vec3(k);
    if(kind==346){
      // Cotton checks, glazed botanical chintz, a reversible irregular
      // stripe or small spaced posies on a pale ground.
      vec2 p=cloth/.1524;
      vec2 h=abs(fract(p+.5)-.5);
      float sharp=1.-smoothstep(.117,.692,max(fwidth(p.x),fwidth(p.y)));
      if(printType<.5){
        float broad=line(h.x,.122)+line(h.y,.122);
        float fine=line(h.x-.25,.017)+line(h.y-.25,.017);
        float pair=line(h.y-.212,.006)+line(h.x-.212,.006);
        c*=mix(vec3(1.26),vec3(.74)+vec3(.65,.46,.274)*broad+
          vec3(1.76,1.48,.93)*fine+vec3(1.33,.344,.122)*pair,sharp);
      }else if(printType<1.5){
        float bud=tex(brocade,cloth/vec2(.468,.522)).b;
        c*=mix(vec3(1.03),vec3(.316,.481,.551),bud);
      }else if(printType<2.5){
        float weave=.709*line(h.x-.128,.011)+.46*line(h.x,.073)+.268*line(h.y,.0029);
        c*=1.-vec3(.88,.561,.359)*mix(.077,weave,sharp);
      }else{
        float bud=tex(brocade,cloth/vec2(.212,.264)).r;
        c*=mix(vec3(1.043),vec3(.446,.529,.446),bud);
      }
    }
    c*=1.-.128*muck-.091*finish.r;
    c+=.128*pow(1.-facing,3.);
    highlight(reflect(-v,n),.38,.014);
  }else if(kind==347||kind==348){
    vec2 q=vec2(abs(uv.x)*2.192,uv.y*2.417);
    float pattern=tex(brocade,q/vec2(.496,.59)).g;
    vec3 warp=tex(carpet,q*vec2(3.7,1.3));
    float hem=line(q.y-.043,.017)+line(q.y-2.311,.003)+line(q.y-2.32,.001);
    float stripe=abs(fract(q.x/.134)-.5);
    float band=line(stripe,.044)+.55*line(stripe-.129,.013);
    float sheenY=pow(1.-facing,2.);
    c=vec3(.734+.333*warp.g+.174*warp.b+.221*pattern);
    c*=1.+.277*band+.244*sheenY-.256*hem-.149*muck;
    highlight(reflect(-v,n),.286,.051*sheenY);
  }else if(kind==349){
    vec2 p=uv*vec2(2.64,1.678);
    vec2 edgeP=min(p,vec2(2.64,1.678)-p);
    float margin=min(edgeP.x,edgeP.y);
    float border=line(margin-.14,.065)+.427*line(margin-.249,.007)+line(margin-.226,.004);
    vec2 tile=fract((p-.021)*vec2(4.2,5.52))-.5;
    float diamond=line(abs(tile.x)+abs(tile.y)-.35,.043);
    vec3 weave=tex(carpet,p*.914);
    c=vec3(.606+.649*weave.g+.109*weave.b);
    c*=mix(vec3(1.),vec3(.52,.546,.592),border*.87);
    c*=1.+vec3(.764,.55,.237)*diamond;
    c*=1.-.176*muck;
  }else if(kind==357){
    // Fluted coloured glass with a diffuse, hotter bulb behind it.
    float falloff=smoothstep(.038,.591,abs(uv.y-.493)+.382*(1.-facing));
    float heat=(1.-falloff)*(.76+.24*facing);
    float rim=1.-smoothstep(.008,.045,.5-box.y);
    vec3 fleck=tex(patina,uv*vec2(5.,1.414));
    c=mix(vec3(.267,.222,.211),vec3(1.287,1.225,1.11),heat);
    c*=.832+.31*fleck.g-.265*rim;
    highlight(reflect(-v,n),.152,.18);
  }else if(kind==358){
    if(uv.y>1.5){
      float bars=uv.x*29.;
      float cell=floor(bars);
      float thick=.115+.241*hash(vec2(cell,3.31));
      float ink=mix(.47,line(fract(bars)-.5,thick),1.-smoothstep(.58,1.66,fwidth(bars)));
      c=vec3(1.-.964*ink);
    }else{
      vec3 fibre=tex(patina,plane*vec2(1.66,2.445));
      float fold=1.-smoothstep(.016,.043,edge(.5-box));
      float band=line(box.x-.278,.018);
      float pressed=line(uv.y-.89,.006);
      c=vec3(.736+.237*fibre.b+.123*fibre.g-.185*fold-.057*muck-.114*pressed);
      c*=1.-.415*band;
      highlight(reflect(-v,n),.217,.026+.14*band);
    }
  }else if(kind==359){
    vec3 glaze=tex(patina,plane*vec2(.761,1.623));
    float g=abs(fract(P.z/.045)+.0-.5);
    float nick=abrasion*smoothstep(.594,.776,glaze.r+.25*finish.r);
    c=vec3(.779+.334*glaze.g+.142*glaze.b-.264*nick);
    if(abs(n.z)<.1)c*=1.-line(box.x,.103)*line(g,.141)*.71;
    highlight(reflect(-v,n),.119+nick*.095,.156);
`


// Sample a cut piece of fabric once. Adjacent columns share a tangent,
// so a specular reflection continues from the top into a hanging side.
// The two rows on each turned edge remain separate at the sharp stitch.
function fabric(o,M,N,surface,col,m,side=1){
  const grid=[]
  for(let j=0;j<=N;j++){
    const row=[]
    for(let i=0;i<=M;i++)row.push(surface(i/M,j/N))
    grid.push(row)
  }
  for(let j=0;j<=N;j++)for(let i=0;i<=M;i++){
    const [q,U,V,ao=1]=grid[j][i]
    const du=sub(grid[j][Math.min(M,i+1)][0],grid[j][Math.max(0,i-1)][0])
    const dv=sub(grid[Math.min(N,j+1)][i][0],grid[Math.max(0,j-1)][i][0])
    const n=unit(cross(du,dv))
    const k=o.put(q,side<0?n.map(v=>-v):n,col,m,U,V,ao)
    if(i&&j)o.quad(k-M-2,k-M-1,k-1,k)
  }
}
function pipe(o,f,N,r,c,m=20){
  let a=f(0)
  for(let i=1;i<=N;i++){
    const b=f(i/N)
    o.bar(a,b,r,c,m,5)
    a=b
  }
}
function pillow(o,b,c,hand,phase){
  const active=b.i===2,m=active?355:345
  const side=hand*(.392+.009*Math.sin(phase)),near=.334+.019*Math.cos(phase)
  const angle=.049*Math.sin(phase*2+hand)
  const fill=.107+.017*Math.sin(phase*7)
  const sheet=(s,t,l)=>{
    const u=2*s-1,v=2*t-1
    const a=1-u*u,h=1-v*v,volume=Math.pow(Math.max(.0,a*h),.37)
    const seam=.006*Math.cos(u*6.+1.2)*v+.008*u*u*v*v
    // A pinched gusset casts narrow creases into the down on both sides.
    const pinch=.056*Math.pow(Math.sin(7.352*v+phase+.7*a),12)*Math.exp(-a*3.48)+
      .043*Math.pow(Math.cos(11.62*u+phase*.21-.76*h),14)*Math.exp(-h*4.48)
    const fold=.0047*Math.sin(13*u+8*v+phase)*Math.cos(10*v-2*u+.46)
    const x=.369*u*(.984+.029*h),d=.218*v*(1.029+.053*a)
    const z=.552-.071*v+seam+volume*((l>0?fill:-.082)+fold-pinch*l)
    return [[side+x-d*angle,near+d+x*angle,z],s*.71+.71*(hand+1),t*.435,.62+.31*volume-.38*pinch*8-.16*Math.exp((v-1)*4.3)]
  }
  const shade=dye(c,hand<0?.93:1)
  for(const s of [-1,1])fabric(o,b.copy?13:24,s<0?8:b.copy?11:16,
    (u,v)=>sheet(u,v,s),shade,m,s)
  if(!b.copy){
    for(const s of [0,1]){
      pipe(o,t=>sheet(t,s,1)[0],10,.0028,dye(shade,.68),m)
      pipe(o,t=>sheet(s,t,1)[0],7,.0028,dye(shade,.68),m)
    }
  }
}
function bedding(o,b,c,palette,profile){
  const active=b.i===2,duvet=active?354:346,plain=active?355:345
  const phase=c.spread*tau*2.7
  const creases=.46+.97*profile.disorder
  const pattern=c.style
  const colour=palette.linen
  const mattress=active?356:345
  if(active){
    // Use the same sampling pitch as the pressure field on the mattress
    // top. A single flat polygon would poke through the moving cover.
    const W=34,D=38
    const dyeC=dye(white,.811)
    const top=(u,v)=>{
      const x=u*1.605-.8025,y=.12+2.016*v
      const a=1-ease(Math.min(u,1-u),.0,.049)
      const b=1-ease(Math.min(v,1-v),.0,.04)
      return [[x,y,.472-.023*(a+b)],u,v,.811-.098*(a+b)]
    }
    fabric(o,W,D,top,dyeC,mattress)
    for(const s of [0,1])for(const axis of [0,1])fabric(o,axis?D:W,3,(u,v)=>{
      const [q,U,V,g]=axis?top(s,u):top(u,s)
      return [[q[0],q[1],mix(.31,q[2],v)],U+v*.39,V+v*.43,g*(.573+.413*v)]
    },dyeC,mattress,(s===1?1:-1)*(axis?1:-1))
  }else o.box(0,1.128,.311,1.605,2.016,.161,dye(white,.771),mattress,.043)
  for(const s of [-1,1]){
    o.bar([s*.799,.159,.428],[s*.799,2.088,.428],.0042,dye(white,.67),mattress,6)
    pillow(o,b,pattern===0?[.681,.723,.733]:[.839,.804,.721],s,phase+s*1.193)
  }
  const uMax=1.133
  // Arc length around a 114 mm roll and a little free hang below it.
  function sheet(s,t){
    const u=(s*2-1)*uMax,a=Math.abs(u),hand=Math.sign(u)
    const offset=Math.max(0,a-.744),ang=Math.min(pi/2,offset/.114)
    const loose=Math.max(0,offset-.114*pi/2),hang=ease(a,.75,1.13)
    const start=.507+.038*Math.cos(phase*.36+u*5)+.011*Math.sin(u*12+phase)
    const end=2.061-.075*hang+.017*Math.sin(u*6+phase)
    const d=mix(start,end,t)+.012*hang*Math.sin(phase+u*4+9*t)
    const tuck=ease(t,.83,1)
    const flap=.024*Math.sin(13.5*d+phase+hand)+.012*Math.sin(31.3*d+2.42*phase-a*4)+.007*Math.cos(42*d-7*a+hand)
    const gather=.018*Math.sin(11.8*u+4*d+phase)*Math.cos(6.7*d-1.6*u)+
      .009*Math.sin(23*u-1.6*d+phase)*Math.sin(7.14*d+5.88*u)+.003*Math.sin(39*u+21*d)
    const stitchX=Math.sin(6*pi*(u+.19)/2.266),stitchY=Math.sin(5*pi*t)
    const tuft=.021*Math.abs(stitchX*stitchY)**.63-.004*Math.pow(1-Math.abs(stitchX),5)
    const rim=.037*Math.exp(-t*t*62)
    const bell=.018*(1-u*u)+.009*Math.sin(pi*d)
    const rise=.531+bell+rim+tuft+creases*gather-tuck*.047
    const x=hand*(Math.min(a,.744)+.114*Math.sin(ang)+
        (1-tuck)*hang*(.083+creases*flap)-.053*tuck*hang)
    const z=rise+.114*(Math.cos(ang)-1)-loose*(1-.327*tuck)+
      hang*(.016*Math.sin(13*d+phase)+.014*Math.cos(9*d-hand))
    return [[x,d,z],4*pattern+u+uMax,d,.91-.137*hang-.226*tuck-.062*(1.-Math.cos(ang))+1.52*gather-.37*Math.exp(-((t-.155)**2)*274.)]
  }
  const M=b.copy?26:active?60:47,N=b.copy?22:active?46:37
  fabric(o,M,N,sheet,colour,duvet)
  // Reverse the fabric around the top fold, roll it over the returned
  // edge, then stitch the underside back into the printed face.
  const reverse=pattern===0?[.662,.714,.721]:pattern===2?[.819,.741,.607]:[.791,.759,.651]
  function cuff(s,v){
    const u=s*2-1
    const arc=.5-.5*Math.cos(v*pi)
    const width=.148+.025*Math.sin(u*7.7+phase*.7)+.033*Math.cos(phase+u*4)
    const t=width*arc
    const [q,U,V,g]=sheet(s,t)
    const side=ease(Math.abs(u),.646,.85)
    const curled=Math.sin(v*pi)
    const radius=.016+.054*curled+.009*Math.sin(u*16+phase)*curled
    q[2]+=radius*(1-side)+.003+.009*Math.sin(13*u+v)*arc*(1-side)
    q[0]+=Math.sign(u)*radius*side
    q[1]+=.024*(arc-.5)
    return [q,U%4,V,g*(.676+.32*curled)]
  }
  fabric(o,M,b.copy?5:11,cuff,reverse,plain)
  fabric(o,M,2,(u,v)=>{
    const [q,U,V,g]=cuff(u,1)
    q[2]-=.057*v;q[1]-=.033*v
    return [q,U,V-.037*v,g*(1-.64*v)]
  },reverse,plain,-1)
  for(const s of [0,1]){
    fabric(o,13,2,(t,f)=>{
      const [q,U,V,g]=cuff(s,t)
      q[0]+=(s?-.059:.059)*f;q[2]-=.013*f
      return [q,U+.013*f,V,g*.72]
    },reverse,plain,s?1:-1)
    const edge=(t,f)=>{
      const [q,U,V,g]=sheet(t,s)
      const [C]=cuff(t,0)
      const other=s===0?C:[q[0],q[1]-.018,q[2]-.059]
      return [q.map((v,i)=>mix(v,other[i],f)),U,V+.05*f,g*.649]
    }
    fabric(o,M,1,edge,colour,duvet,s===0?1:-1)
    fabric(o,N,2,(t,f)=>{
      const [q,U,V,g]=sheet(s,t)
      return [[q[0]+(s?-.031:.031)*f,q[1],q[2]-.006*Math.sin(f*pi)],U-.017*f,V,g*.573]
    },colour,duvet,s===0?1:-1)
  }
  // Tight piping at the crease is modelled on the close bed only.
  if(!b.copy)pipe(o,t=>cuff(t,.956)[0],M,.0037,dye(colour,.617),plain)
}

function finial(o,x,d,z,col){
  o.turn(x,d,z,[[.036,0,.62],[.039,.009],[.034,.016],[.018,.021],
    [.039,.035],[.047,.061],[.041,.087],[.024,.102],[.001,.108]],col,343,12)
}
function archedRail(o,d,z,top,end,arch,front,pine){
  const y=d+.018
  const lift=u=>arch*(1-u*u)
  // Three raised fields in a jointed, cambered pine headboard.
  for(let i=0;i<3;i++){
    const u=-.821+.548*i
    o.box(u+.274,d+.018,z+.021,.538,.019,end-z-.039,dye(pine,.952),344,.006)
  }
  for(const s of [-1,1])o.box(s*.274,d+.034,z+.021,.024,.016,end-z-.036,dye(pine,.86),344,.005)
  for(let section=0;section<5;section++){
    const strip=(u,t)=>{
      const h=lift(2*u-1),a=2*u-1
      const step=[[.037,end-.017],[.038,top+h-.017],[.049,top+h-.01],
        [.046,top+h],[.038,top+h+.008],[-.021,top+h+.008]]
      const p=step[section],q=step[section+1]
      return [[a*.832,y+mix(p[0],q[0],t)*front,mix(p[1],q[1],t)],u,t,section<1?.89:1]
    }
    fabric(o,16,1,strip,pine,343,-front)
  }
  o.box(0,d+.038*front,z-.019,1.643,.032,.054,pine,343,.006)
  o.box(0,d+.042*front,end-.032,1.642,.028,.028,dye(pine,.77),343,.005)
}
function bed(o,b,c,palette){
  const {pine}=palette,style=c.style,turned=style===0||style===2
  o.shade(0,1.22,.0016,3.376,2.426)
  for(const side of [-1,1]){
    o.box(side*.813,1.109,.158,.036,2.023,.189,pine,343,.005)
    o.box(side*.796,1.109,.175,.064,1.986,.024,dye(pine,.59),343)
    for(const foot of [false,true]){
      const x=side*.841,d=foot?2.151:.091
      const height=foot?(turned?.534:style===3?.37:.499):(style===0?1.014:style===1?.958:.933)
      const knob=style===2?gilt:pine
      o.shade(x,d,.0019,.257,.244)
      o.contact(x,d,0,.062,.062,.026,.55)
      o.box(x,d,.007,.072,.076,height-.007,pine,344,.006)
      o.box(x,d,0,.061,.061,.009,black)
      for(const z of [.212,.296]){
        o.disc(x,d+.039,z,.009,black,20,8)
        o.disc(x,d+.04,z,.006,metal,43,8)
      }
      o.box(x,d,height-.044,.079,.081,.013,dye(pine,.775),343,.003)
      if(turned)finial(o,x,d,height,knob)
      else o.box(x,d,height-.006,.081,.083,.012,pine,343,.003)
    }
  }
  o.box(0,.091,.161,1.625,.039,.249,pine,343)
  o.box(0,2.151,.168,1.621,.042,.192,pine,343,.008)
  if(style===0){
    archedRail(o,.091,.38,.901,.743,.144,1,pine)
    archedRail(o,2.143,.211,.465,.355,.107,1,pine)
  }else if(style===1){
    o.box(0,.091,.378,1.634,.032,.371,pine,343,.004)
    o.box(0,.091,.712,.09,.047,.227,pine,344,.007)
    for(const x of [-.535,0,.535])o.box(x,2.153,.219,.529,.047,.222,pine,344,.005)
    for(const [d,z] of [[.091,.926],[2.151,.469]]){
      o.box(0,d,z-.058,1.628,.049,.081,pine,343,.007)
      o.box(0,d,z+.017,1.766,.081,.029,pine,343,.006)
    }
  }else if(style===2){
    for(let n=0;n<11;n++){
      const u=(n-5)*.136
      o.bar([u,.094,.344],[u,.094,.907],.012,pine,20,7)
      o.turn(u,.094,.814,[[.012,0],[.021,.009],[.018,.018],[.012,.025]],gilt,343,7)
      o.bar([u,2.149,.351],[u,2.149,.501],.012,pine,20,7)
    }
    for(const d of [.091,2.15]){
      const hi=d>2?.487:.899
      for(const z of [hi-.103,hi])o.bar([-.814,d,z],[.814,d,z],.024,pine,20,9)
    }
  }else{
    for(let i=0;i<9;i++){
      const u=(i-4)*.176
      const y=(s,t)=>.147-.097*t+.025*Math.sin(t*pi)
      fabric(o,3,7,(s,t)=>[[u+.166*(s-.5),y(s,t),.412+.521*t],s,t,.74+.21*Math.sin(t*pi)],white,345,-1)
      o.box(u,.077,.896,.158,.063,.029,dye(white,.775),345)
    }
    o.bar([-.832,.077,.918],[.832,.077,.918],.035,pine,343,12)
    o.box(0,2.154,.312,1.684,.057,.044,pine,343,.006)
  }
}


// The label is A5 stock in a punched plastic sleeve. The fine pin,
// leader, corner bars, matrix, text and label all swing about one point.
function saleCard(o,b,c,tone){
  const u=b.tag*1.018,d=2.184
  const post=b.tag*1.174
  const j=b.i===0?350:b.copy?351:20,m=j===20?129:j+2
  const height=pivot-floorZ
  const lead=(a,b,r,col=chrome,kind=43)=>o.bar(a,b,r,col,kind,6)
  o.shade(post,d,.002,.378,.262)
  o.contact(post,d,0,.197,.138,.016,.661)
  o.box(post,d,0,.197,.138,.014,blue,20,.003)
  o.turn(post,d,.012,[[.036,0],[.034,.009],[.018,.025],[.013,.028]],metal,43,9)
  lead([post,d,.023],[post,d,1.076],.014)
  lead([post,d,1.04],[post,d,height],.009)
  lead([post,d,height],[u-.018*b.tag,d,height],.007)
  o.turn(post,d,.957,[[.016,0],[.019,.005],[.019,.057],[.014,.06]],black,20,7)
  o.box(u,d,height-.015,.015,.017,.024,black)
  lead([u,d,height],[u,d,1.453],.0018,metal,j)
  const panel=(x,z,w,h,color,f=.002)=>o.panel(u+x,d+f,z,w,h,color,j)
  panel(0,1.162,.194,.296,dye(paper,.53),-.001)
  panel(0,1.166,.19,.288,paper,0)
  panel(0,1.166,.19,.071,ochre)
  panel(0,1.353,.174,.0016,blue)
  panel(-.085,1.237,.006,.115,wine)
  panel(0,1.432,.158,.001,blue)
  o.disc(u,d+.001,1.444,.0064,black,j,9)
  o.disc(u,d+.002,1.444,.0041,gilt,j,8)
  panel(0,1.443,.003,.021,metal,.003)
  const text=(line,X,z,h,color=black,width=.157,font='bold')=>
    o.text(line,u+X,d+.0038,z,h,color,width,{material:m,font,tracking:font==='bold'?.024:.036})
  text('Lindväv',-.039,1.414,.016,blue,.086,'serif')
  text('Sängar',.051,1.414,.0096,black,.063,'regular')
  text(tone.item,0,1.38,.023)
  text(tone.price,.006,1.308,.037,wine,.15)
  text('Sängstomme   160 x 200 cm',.003,1.267,.0073,black,.146,'regular')
  text(tone.finish,.003,1.252,.0075,black,.146,'regular')
  text('Hämta själv',-.035,1.219,.0097,black,.093)
  text(c.order,-.03,1.2,.0131,black,.098)
  text('Hylla '+c.bayNumber,.054,1.214,.0087,black,.06)
  text('Fack  4',.054,1.197,.0087,black,.058)
  const r=domesticSeed(c.key^0x9f214343)
  for(let i=0;i<32;i++)panel(-.078+.0032*i,1.173,.0007+.0014*r(),.011,black,.004)
}
function readingLamp(api,o,x,z,palette,style){
  const d=.324
  const dark=[.112,.105,.093],brass=style===2?gilt:chrome
  o.shade(x,d,z+.0017,.302,.277)
  o.turn(x,d,z,[[.089,0,.43],[.099,.006],[.101,.012],[.099,.017],[.075,.028],[.038,.036],[.022,.042]],brass,43,15)
  o.turn(x,d,z,[[.022,.034],[.019,.083],[.011,.168],[.008,.278],[.031,.295],[.026,.321]],brass,43,10)
  o.bar([x,d,.744],[x-.054,d+.033,.805],.0032,dark,43,6)
  o.box(x-.052,d+.033,.721,.007,.006,.094,black)
  o.turn(x-.052,d+.033,.71,[[.003,0],[.008,.005],[.006,.013],[.003,.018]],brass,43,6)
  // Lightweight ribbed conoid. The rolled edge is opaque but the paper
  // is a luminous skin, with the shade carrier visible from underneath.
  const steps=style===2?13:30,shape=style===0?[[.123,.737],[.124,.748],[.114,.827],[.091,.981],[.09,.993]]:
    [[.121,.741],[.122,.748],[.098,.829],[.059,1.016],[.057,1.022]]
  const glow=[[1.97,1.147,.558],[1.895,1.481,.949],[.672,.914,1.383],[2.075,1.486,.761]][style]
  for(let k=0;k<shape.length;k++){
    const [r,h]=shape[k]
    for(let i=0;i<=steps;i++){
      const a=tau*i/steps,s=Math.sin(a),q=Math.cos(a),flute=style===0?(i%2?.003:-.002):0
      const p=o.at(x+(r+flute)*q,d+(r+flute)*s,h)
      const n=o.vec(unit([q,s,.231]))
      const v=api.vert(p,n,357,i/steps,k/(shape.length-1),dye(glow,flute?1+flute*39:1))
      if(i&&k)api.quad(v-steps-2,v-steps-1,v-1,v)
    }
  }
  for(const [r,h] of [shape[0],shape.at(-1)])
    o.turn(x,d,h-.001,[[r-.004,0],[r+.002,.001],[r+.001,.007],[r-.006,.007]],palette.velvet,20,steps)
  o.turn(x,d,.765,[[.023,0],[.025,.06],[.031,.085],[.026,.118],[.009,.139]],glow,21,9)
  // The actual cord rests on the top and falls behind the little chest.
  pipe(o,t=>[x-.021*Math.sin(pi*t*2),d-.229*t,z+.003+.009*Math.sin(pi*t)],5,.0029,dark)
  pipe(o,t=>[x+.061*t,.095-.012*t,(z+.004)*(1-t)+.014*t],4,.0029,dark)
}
function clock(o,x,d,z,reverse){
  const dial=z+.08
  o.shade(x,d,z+.0015,.235,.149)
  o.box(x,d,z+.006,.16,.054,.143,[.163,.126,.094],20,.013)
  o.disc(x,d+.029,dial,.064,chrome,43,26)
  o.disc(x,d+.03,dial,.058,white,20,26)
  for(let i=0;i<12;i++){
    const theta=i*pi/6
    const a=t=>[x+t*Math.sin(theta),d+.031,dial+t*Math.cos(theta)]
    o.bar(a(i%3?.047:.042),a(.053),.0014,black,20,4)
  }
  for(const [angle,r,col] of [[-.731,.036,blue],[2.507,.051,black]]){
    const a=t=>[x+t*Math.sin(angle),d+.032,dial+t*Math.cos(angle)]
    o.bar(a(-.009),a(r),.00197,col,20,5)
  }
  let idx
  for(const height of [-.012,.048])for(const w of [-.00098,.00098]){
    idx=o.put([x+w,d+.034,dial+height],toward,wine,359,w,height-(reverse?4:2),1)
  }
  o.quad(idx-3,idx-2,idx-1,idx)
  o.disc(x,d+.035,dial,.005,gilt,20,8)
  o.box(x,d,z+.149,.049,.025,.007,metal,43)
  for(const s of [-1,1])o.box(x+s*.053,d,z,.029,.035,.01,black)
}
function cabinet(api,o,b,s,c,palette,profile){
  const x=s*1.267,d=.371,{pine}=palette
  o.shade(x,d,.002,.942,.731)
  for(const hand of [-1,1]){
    o.box(x+hand*.219,d,.021,.027,.41,.497,pine,344,.003)
    for(const dir of [-1,1])o.box(x+hand*.213,d+dir*.163,0,.034,.033,.049,dye(pine,.549))
  }
  o.box(x,d,.065,.431,.384,.029,pine,343)
  o.box(x,d,.282,.431,.397,.025,pine,343)
  o.box(x,d-.184,.094,.419,.015,.402,dye(pine,.55),344)
  const draw=.013+(b.i===2&&s===-c.sign?.14*profile.disorder:0)
  o.box(x,d-.008+draw,.306,.394,.387,.18,dye(pine,.682),344)
  o.box(x,d+.181+draw,.305,.41,.021,.188,pine,343,.006)
  o.disc(x,d+.194+draw,.391,.021,black,20,10)
  o.bar([x,d+.19+draw,.391],[x,d+.221+draw,.391],.011,gilt,43,7)
  o.disc(x,d+.221+draw,.391,.017,gilt,343,9)
  o.box(x,d,.496,.492,.446,.032,pine,343,.005)
  if(profile.clutter>.14){
    let h=.094
    for(let i=0;i<Math.floor(profile.clutter*5);i++){
      const a=.023+.013*Math.sin(i+3),y=d+.051+profile.disorder*.023*Math.cos(i)
      const paper=dye(white,.72),cover=[blue,wine,palette.velvet,ochre][i%4]
      o.box(x,y,h,.266,.248,a,paper)
      o.box(x,y,h+a-.002,.271,.253,.003,cover)
      o.box(x,y+.124,h,.268,.004,a,cover)
      h+=a+.001
    }
  }
  readingLamp(api,o,x+.043*s,.528,palette,c.style)
  if(s<0)clock(o,x+.122,d+.123,.528,b.i>1&&profile.weirdness>.713)
  if(s>0&&profile.clutter>.22){
    o.box(x-.104,d+.083,.528,.143,.173,.005,[.749,.655,.363])
    o.stamp('Lindväv',x-.104,d+.027,.534,.0127,blue,.124,{font:'serif'})
    for(let i=0;i<6;i++)o.shelf(x-.104,d+.05+i*.02,.534,.127,.0008,blue,20)
    for(let i=0;i<3;i++)o.shelf(x-.159+i*.054,d+.101,.534,.0007,.103,blue,20)
    o.stamp(c.order,x-.104,d+.061,.535,.0082,black,.114)
    o.bar([x-.158,d+.149,.539],[x-.017,d+.113,.539],.0042,ochre,20,6)
  }
}


// The outer pairs of curtains dress light boxes. Only the middle pair
// actually runs on a pole. Its window opens into the next whole display.
function drapes(api,b,c,palette){
  const moving=b.curtain
  const o=fitting(api,c.c+w*b.side,b.y-3.42,-b.side,0)
  const {velvet}=palette
  const cream=[.736,.728,.625]
  const W=2.84
  o.frame(0,0,.387,W+.122,2.054,[[0,.003],[.005,.014],[.027,.023],[.055,.019],[.067,-.007]],cream,20)
  o.box(0,.044,.403,W+.184,.137,.049,cream,343,.004)
  for(const s of [-1,1]){
    o.box(s*1.397,-.064,.448,.054,.21,1.932,cream)
    o.box(s*1.349,.023,.45,.048,.045,1.911,white)
    o.box(s*.799,.018,.462,.035,.057,1.893,cream,20,.003)
    o.box(s*1.462,.063,2.407,.049,.123,.123,dye(cream,.734),20,.004)
    o.bar([s*1.462,.094,2.437],[s*1.462,.222,2.467],.012,metal,43,8)
    o.bar([s*1.587,.221,2.467],[s*1.701,.221,2.467],.029,gilt,43,8)
  }
  o.box(0,.017,2.037,W,.063,.029,cream,20,.004)
  o.box(0,.017,2.354,W,.059,.046,white)
  for(const s of [-1,1])o.shade(s*1.337,.221,floorZ+.0018,1.026,.573)
  if(moving){
    // Separate panes catch actual highlights from the nearby pendant.
    // The gasket extends behind the bead so no light leaks at the edge.
    const posts=[-1.339,-.799,.799,1.339],gasket=[.176,.159,.129]
    for(let i=1;i<posts.length;i++){
      const left=posts[i-1],right=posts[i]
      for(const [z,h] of [[.453,1.598],[2.051,.318]]){
        api.face(o.at(left,.006,z),o.vec([right-left,0,0]),[0,0,h],o.vec(toward),71,4,[.23,.29,.26])
      }
      for(const s of [-1,1]){
        const u=(s<0?left:right)-s*.0194
        o.box(u,.022,.456,.005,.006,1.898,gasket)
      }
    }
    const latch=.798*c.sign
    o.box(latch,.054,1.248,.027,.014,.134,chrome,43,.003)
    for(const z of [1.263,1.369])o.disc(latch,.062,z,.0037,black,20,7)
    o.bar([latch,.057,1.293],[latch,.109,1.293],.009,metal,43,9)
    o.bar([latch,.108,1.293],[latch-.018*c.sign,.109,1.411],.008,cream,343,9)
  }else{
    o.panel(0,.006,.446,W,1.94,[.711,.887,1.171],21)
    for(let i=0;i<24;i++)o.box(0,.053,.51+i*.076,2.691,.021,.013,[.277,.322,.371],21)
  }
  o.bar([-1.61,.221,2.467],[1.61,.221,2.467],.0145,gilt,43,11)
  const steps=11,foldPhase=c.colour*6
  const half=moving?1.585:1.04+.341*c.colour
  for(const s of [-1,1]){
    for(let j=0;j<=steps;j++){
      const t=j/steps,u=s*(1.569-half*t),R=.027
      for(let k=0;k<=8;k++)for(let l=0;l<=4;l++){
        const a=tau*k/8,ring=tau*l/4,r=R+.0043*Math.sin(ring)
        const q=[u+.0043*Math.cos(ring),.221+Math.cos(a)*r,2.456+Math.sin(a)*r]
        const n=[Math.cos(ring),Math.sin(ring)*Math.cos(a),Math.sin(ring)*Math.sin(a)]
        const v=o.put(q,n,gilt,moving?348:43,t*s,-1,.81)
        if(k&&l)o.quad(v-6,v-5,v-1,v)
      }
    }
    const surface=(t,v)=>{
      const h=t*steps,phase=h*tau+v*(.6*Math.sin(h*.733+foldPhase)+.617*s)
      const wave=(.011+.028*ease(v,.0,.13))*(1+.116*Math.cos(h*.77+v*5))
      const pull=moving?0:.27*Math.sin(pi*v)*Math.sqrt(t)
      const x=s*(1.569-half*t+pull+.014*v*Math.cos(h*.92+foldPhase))
      const d=.221+wave*Math.sin(phase)+.013*v*Math.sin(3.21*v+2.03*h)+.015*v*v
      const z=2.436-2.389*v-.017*Math.pow(Math.sin(h*pi),2)+v*.008*Math.sin(phase*1.11)
      const micro=.86+.151*Math.cos(phase)-.18*Math.pow(Math.sin(phase*.5),2)
      return [[x,d,z],s*t,v,micro*(.824+.168*Math.sin(pi*v))*(.897+.104*ease(t,.01,.16))]
    }
    fabric(o,moving?88:55,moving?19:13,surface,velvet,moving?348:347,-s)
  }
}

function picture(o,u,z,w,h,idx){
  o.box(u,.028,z,w,.049,h,black)
  o.frame(u,.053,z,w,h,[[0,0],[.005,.009],[.011,.011],[.021,.009],[.024,.002]],idx===1?gilt:[.225,.133,.067],343)
  o.panel(u,.054,z+.024,w-.048,h-.048,paper)
  const x=w-.162,y=h-.193
  const leaf=(s,t)=>[[u+x*(s-.5),.055,z+.114+y*t],4+.39*idx+s*.225,.16+.27*(1-t)]
  fabric(o,2,2,leaf,idx===1?[.762,.722,.596]:[.585,.651,.663],346,-1)
  o.text('PL. '+(11+idx),u,.056,z+.066,.011,black,w-.174,{font:'serif'})
}
function salesBay(room,api,b,c,palette){
  const o=fitting(api,b.x,b.y,b.nx,b.ny,floorZ)
  const {profile}=room
  const dark=[.127,.106,.08]
  o.box(0,.011,0,4.708,.025,.113,white,343)
  o.box(0,.018,.104,4.718,.021,.012,dye(white,.864),343,.003)
  o.box(0,.023,.126,4.711,.011,.007,metal,343)
  if(!b.copy){
    const g=fitting(api,c.c+w*b.side,b.y-2.63,-b.side,0,floorZ)
    g.box(0,.013,0,5.25,.026,.113,white,343)
    g.box(0,.019,.106,5.25,.025,.013,dye(white,.81),343)
    // The first and third beds appear to be offered at the same shelf,
    // with an identical family of three botanical prints and the same clock.
    o.box(-b.side*2.321,.021,0,.046,.039,wallH-floorZ,white,20,.003)
    o.box(0,.032,wallH-floorZ-.035,4.723,.063,.035,white)
    o.box(-b.side*2.318,-.072,2.673,.094,.213,.047,metal)
    o.box(-b.side*2.318,-.064,wallH-floorZ,.098,.212,.038,white)
    o.box(-b.side*2.222,.038,1.267,.161,.034,.246,blue,20,.004)
    o.text(String(c.bayNumber),-b.side*2.222,.056,1.421,.079,paper,.133)
    o.text('SOVRUM',-b.side*2.222,.056,1.324,.0178,ochre,.128)
    drapes(api,b,c,palette)
  }
  if(profile.ornament>.126)for(let i=0;i<3;i++){
    const x=(i-1)*.532
    picture(o,x,1.347+(i===1?.06:0),.44,.553,i)
  }
  o.contact(0,3.112,0,2.64,1.678,.019,.564)
  o.plane([-1.32,2.273,.011],[2.64,0,0],[0,1.678,0],up,profile.material==='yellow'?ochre:palette.velvet,349,1.152,.153)
  for(const s of [-1,1]){
    o.box(s*1.316,3.112,0,.008,1.677,.011,dye(palette.velvet,.58),345)
    o.box(0,3.112+s*.836,0,2.632,.007,.012,dark,345)
    if(!b.copy){
      for(let i=0;i<58;i++){
        const x=(i-28.5)*.045+.004*Math.sin(i)
        o.shelf(x,3.112+s*(.864+.003*Math.cos(i)),.004,.012,.055+.006*Math.cos(i),dye(white,.72+.18*Math.sin(i)),345)
      }
    }
  }
  bed(o,b,c,palette)
  bedding(o,b,c,palette,profile)
  for(const s of [-1,1])cabinet(api,o,b,s,c,palette,profile)
  saleCard(o,b,c,palette)
  const p=b.pendant
  ceilingLamp(api,p.x,p.y,p.z,p.style,c.shape,3.354)
  o.box(0,1.522,3.338,4.77,.061,.061,dark)
  for(const x of [-1.737,1.737])o.bar([x,1.522,3.38],[x,1.522,H-floorZ],.008,metal,43,6)
  // Suspended spot over the sales card. The tiny opening remains dark
  // outside its beam and there is a separate ceramic connector at the top.
  o.box(0,3.136,3.45,4.761,.072,.062,black)
  for(const u of [-1.931,1.931])o.bar([u,3.136,3.485],[u,3.136,H-floorZ],.008,metal,43,6)
  for(const u of [-.553,1.641]){
    o.box(u,3.136,3.414,.108,.103,.046,black,20,.005)
    o.turn(u,3.136,3.245,[[.076,0],[.079,.012],[.068,.09],[.038,.114],[.018,.116],[.011,.18]],blue,20,11)
    o.turn(u,3.136,3.24,[[.005,0],[.067,0],[.068,.004]],u<0?[3.8,3.32,2.86]:dark,u<0?21:43,11)
  }
}
function floor(api,x,y,X,Y,z,step,m,col,stock=0){
  const W=Math.ceil((X-x)/step),D=Math.ceil((Y-y)/step)
  for(let j=0;j<=D;j++)for(let i=0;i<=W;i++){
    const q=[mix(x,X,i/W),mix(y,Y,j/D),z]
    const l=api.light(...q,up,true)
    const v=api.vert(q,up,m,i/W,j/D+stock*2,l.map((a,k)=>a*col[k]))
    if(i&&j)api.quad(v-W-2,v-W-1,v-1,v)
  }
}
function shell(room,api,c,palette){
  const {depth,profile}=room
  const concrete=[1,1,1],warm=[.662,.611,.541],cold=[.492,.515,.469]
  const f=fitting(api,c.c,0)
  floor(api,c.c-w,0,c.c+w,depth,0,.164,340,concrete)
  const ex1=c.c-c.sign*10.91,ex2=c.c-c.sign*w
  floor(api,Math.min(ex1,ex2),c.win-2.36,Math.max(ex1,ex2),c.win+2.36,0,.278,340,concrete)
  const wood={yellow:[.484,.41,.209],tile:[.524,.442,.34],paint:[.709,.659,.539],wood:[.423,.267,.137]}[profile.material]||[.607,.435,.242]
  const stock=profile.material==='tile'?1:profile.material==='yellow'?2:0
  for(const r of c.floors){
    floor(api,...r,floorZ,.118,341,wood,stock)
    const [x,y,X,Y]=r
    for(const a of [x,X])f.box(a-c.c,-(y+Y)/2,0,.006,Y-y,floorZ+.001,metal,43)
    f.box((x+X)/2-c.c,-y,0,X-x,.007,floorZ+.002,metal,43)
  }
  for(const [x,y,X,Y,z,Z,m] of c.walls){
    const col=m===1?profile.material==='yellow'?[.713,.613,.307]:palette.paint:m===2?warm:cold
    const step=m===1?.202:.443
    const D=[0,Y-y,0],U=[X-x,0,0],L=[0,0,Z-z]
    if(Z<H)f.plane([x-c.c,-Y,Z],U,D,up,metal,20,.92,step)
    if(z>0)f.plane([x-c.c,-Y,z],U,D,[0,0,-1],col,342,.82,step)
    for(const s of [-1,1]){
      f.plane([(s>0?X:x)-c.c,-Y,z],D,L,[s,0,0],col,342,1,step)
      f.plane([x-c.c,-(s>0?y:Y),z],U,L,[0,s,0],col,342,1,step)
    }
  }
  // Soffit over the additional space behind the second window.
  api.face([Math.min(ex1,ex2),c.win-2.36,H],[10.91-w,0,0],[0,4.72,0],[0,0,-1],342,.783,[.029,.026,.023])
  const stage=fitting(api,c.c,0)
  stage.plane([-w,-depth,H],[2*w,0,0],[0,depth,0],[0,0,-1],[.316,.337,.322],342,1,.76)
  // The concrete slabs above the partitions are supported by painted
  // I-beams. The ductwork and the small-bore sprinkler main run across them.
  const enamel=[.206,.229,.234],chrome=[.649,.617,.526]
  for(let i=0;i<8;i++){
    const y=2.175+4.626*i
    stage.box(0,-y,H-.437,2*w,.038,.421,enamel)
    for(const z of [H-.45,H-.026])stage.box(0,-y,z,2*w,.247,.026,enamel)
    for(const u of [-1,1]){
      stage.box(u*5.94,-y,H-.624,.342,.417,.218,enamel)
      stage.bar([u*5.451,-y,4.813],[u*6.107,-y,4.185],.042,metal,43,5)
    }
  }
  stage.bar([1.37,.0,4.479],[1.37,-depth,4.479],.205,chrome,43,16)
  for(let j=0;j<20;j++){
    const y=.86+1.815*j
    stage.bar([1.37,-y,4.479],[1.37,-y-.039,4.479],.219,enamel,20,15)
    stage.bar([1.37,-y,4.69],[1.37,-y,H],.011,chrome,43,6)
  }
  for(const [u,z,r,col] of [[-1.42,4.61,.034,wine],[-1.58,4.39,.024,enamel],[-1.73,4.39,.017,enamel]])
    stage.bar([u,0,z],[u,-depth,z],r,col,20,7)
  for(const p of c.tubes){
    const light=fitting(api,p.x,p.y)
    for(const s of [-1,1]){
      light.bar([s*.539,0,p.z+.085],[s*.539,0,H],.005,metal,43,6)
      const glow=p.dead?[.245,.254,.239]:[2.841,3.11,2.878]
      light.bar([-.724,.069*s,p.z],[.724,.069*s,p.z],.022,glow,p.dead?20:21,8)
      for(const u of [-.734,.734])light.box(u,.069*s,p.z-.026,.036,.057,.091,white)
    }
    light.box(0,0,p.z+.033,1.532,.266,.068,white,20,.009)
    light.box(0,0,p.z+.023,1.562,.288,.012,chrome)
  }
}


export function buildShowroom(room,api){
  const c=room.custom,palette=series[c.style]
  shell(room,api,c,palette)
  for(const b of c.displays){
    salesBay(room,api,b,c,palette)
    if(!b.copy&&room.profile.density>.318)wardrobe(api,c,b,room.profile)
    if(!b.copy){
      greenery(api,c,b,room.profile)
      if(!b.curtain&&room.profile.density>.413)readingChair(api,b,c)
    }
  }
  merchandise(room,api,c)
  for(const rack of c.racks)stockRack(room,api,c,rack)
  if(room.profile.density>.167)trolley(api,c)
  wayfinding(room,api,c)
}


function shelfCard(o,u,d,z,item,price,width=.122){
  o.box(u,d,z,width,.007,.084,white)
  o.panel(u,d+.004,z,.117,.017,ochre)
  o.text(item,u,d+.005,z+.066,.0116,black,.107)
  o.text(price+'.-',u,d+.005,z+.036,.025,wine,.111)
  o.text('Lindväv',u,d+.005,z+.009,.009,black,.105,{font:'serif'})
}
function wardrobe(api,c,b,profile){
  const hand=b.side
  const p=place(b,2.019*hand,.052,0)
  const o=fitting(api,p.x,p.y,0,-1,p.z)
  const tone=series[c.style].pine,pine=dye(tone,c.style===2?1.7:.875)
  o.shade(0,.35,.002,1.67,1.1)
  o.contact(0,.312,0,.761,.512,.061,.79)
  o.box(0,.312,0,.761,.512,.094,dye(pine,.652),343)
  o.box(0,.036,.089,.821,.027,1.923,dye(pine,.493),344)
  for(const z of [.085,.505,1.597,1.978]){
    o.box(0,.296,z,.819,.525,.023,pine,343)
  }
  for(const s of [-1,1])o.box(s*.419,.297,.068,.025,.571,1.968,pine,344,.003)
  o.box(0,.311,2.009,.901,.633,.041,pine,343,.007)
  o.box(0,.319,1.996,.877,.591,.015,dye(pine,.753),343)
  o.bar([-.414,.299,1.471],[.414,.299,1.471],.012,metal,43,9)
  const r=domesticSeed(c.key^0x9241363a)
  const open=(b.i===2?.79:b.i===1?.43:.154)+.366*profile.disorder
  // Door pivots run along the outer edges of the stiles. The clothes
  // all hang from the centre rail. Changing a door cannot reroll the rack.
  for(const s of [-1,1]){
    const a=hand===s?open:0
    const u=s*(.414-.205*Math.cos(a)),d=.584+.205*Math.sin(a)
    const door=fitting(api,p.x+u,p.y-d,s*Math.sin(a),-Math.cos(a),p.z)
    door.box(0,0,.092,.408,.022,1.897,pine,344)
    for(const [z,h] of [[.145,.577],[.764,1.161]]){
      door.frame(0,.011,z,.348,h,[[0,0],[.014,.009],[.025,.004],[.041,.005],[.045,.014]],dye(pine,.889),344)
      door.panel(0,.024,z+.043,.258,h-.086,dye(pine,1.064),344)
    }
    const l=-s*.164
    door.disc(l,.022,.939,.024,black,20,11)
    door.disc(l,.025,.939,.017,gilt,43,10)
    pipe(door,t=>[l+.026*Math.sin(t*tau),.043,.911+.026*Math.cos(t*tau)],10,.004,gilt,43)
    door.bar([l,.01,.939],[l,.049,.939],.006,gilt,43,7)
    for(const z of [.212,1.738])door.bar([s*.204,.008,z],[s*.204,.008,z+.094],.006,metal,43,6)
    if(s===-hand)shelfCard(door,0,.026,1.302,'Linneskåp','1.795')
  }
  const n=Math.floor(2+profile.clutter*6)
  for(let i=0;i<n;i++){
    const u=(i-(n-1)*.5)*.084,hem=.637+.141*r(),shift=.199*r()
    const shade=[white,blue,[.512,.373,.241],[.323,.464,.513]][i%4]
    o.bar([u,.309,1.493],[u,.307,1.37],.0032,metal,43,5)
    o.bar([u,.307,1.37],[u,.105,1.302],.0088,tone,343,5)
    o.bar([u,.307,1.37],[u,.495,1.302],.0088,tone,343,5)
    const shirt=(s,t)=>{
      const x=u+.045*Math.sin(s*tau*2.235+shift+2.7*t)*(.31+.31*t)+.006*Math.sin(13*t)
      const y=.306+.444*(s-.5)
      const z=1.383-.174*Math.abs(s-.5)
      return [[x,y,mix(z,hem,t)],s,t,.61+.18*Math.cos(17*s)]
    }
    fabric(o,8,4,shirt,shade,345,hand)
  }
  for(let i=0;i<Math.floor(3*profile.clutter);i++)
    o.box(.122,.318,1.62+i*.102,.436,.372,.102,white,345,.034)
  if(profile.clutter>.25){
    for(let i=0;i<(profile.clutter>.72?2:1);i++){
      const W=.6-.134*i,off=.038*profile.disorder*(r()-.5),z=2.05+.174*i
      const print=c.style!==2&&i===0
      o.box(off,.346,z,W,.438,.164,dye(paper,.753-i*.3),358,.008)
      if(print)fabric(o,4,2,(s,t)=>[[off+W*(s-.5),.566,z+.012+.134*t],4+s*.649,.2+.15*t],paper,346,-1)
      o.box(off,.346,z+.147,W+.01,.452,.027,print?blue:dye(paper,.728-i*.31),358)
      o.panel(off,.568,z+.051,.117,.039,metal)
      o.panel(off,.569,z+.059,.096,.023,white)
    }
  }
}

function galleryLamp(api,o,u,d,z,tone,index){
  const base=tone<.24?gilt:tone>.61?chrome:blue
  const shade=[[1.337,.277,.106],[.243,.577,1.423],[1.637,.775,.311],[.486,.934,.559]][index%4]
  const type=Math.floor(3.997*tone)
  if(type!==2)o.shade(u,d,z+.0019,.429,.327)
  // Brighter near the bulb and the open ends of the shade. Each lamp
  // colours a 665 mm wide recess in the ash wall directly behind it.
  for(let j=0;j<=8;j++)for(let i=0;i<=7;i++){
    const a=i/7-.5,b=j/8
    const q=[u+.672*a,.022,z+.711*b]
    const lit=api.light(...o.pos(q),o.vec(toward))
    const y=.711*b-(type===2?.249:.339)
    const e=.029/(.041+.42*a*a+y*y)
    const fill=lit.map((v,k)=>v*.61+shade[k]*e)
    const h=o.put(q,toward,[.612,.431,.28],344,i/7,b,.933,fill)
    if(i&&j)o.quad(h-9,h-8,h-1,h)
  }
  o.box(u+.336,.128,z,.019,.24,.723,[.373,.18,.052],344)
  pipe(o,t=>[u+.116*Math.sin(t*2.7),d*(1-t),z+.0036],5,.0031,black)
  o.box(u+.082,d-.049,z,.047,.021,.015,black)
  if(type===2){
    // Paper over a square wire cage with four separate feet.
    for(const s of [-1,1])for(const v of [-1,1]){
      const x=u+s*.108,y=d+v*.106
      o.shade(x,y,z+.0016,.091,.064)
      o.bar([x,y,z+.004],[x,y,z+.417],.0035,black,20,5)
      o.turn(x,y,z,[[.002,0],[.011,.01],[.004,.017]],black,20,7)
      for(let j=0;j<=6;j++)for(let i=0;i<=2;i++){
        const a=i-1,b=j/6
        const tx=v>0?a:s,ty=v>0?s:a
        const pos=o.at(u+tx*.105,d+ty*.104,z+.086+.321*b)
        const n=o.vec(v>0?[0,s,0]:[s,0,0])
        const k=api.vert(pos,n,357,i/2,b,dye(shade,1.422))
        if(i&&j)api.quad(k-4,k-3,k-1,k)
      }
    }
    for(let i=0;i<6;i++)o.bar([u-.107,d+.106,z+.097+.061*i],[u+.107,d+.106,z+.097+.061*i],.00175,metal,20,4)
    return
  }
  const plinth=type===1?[[.087,0],[.102,.015],[.091,.028],[.044,.059],[.042,.155],[.028,.187],[.024,.238]]:
    type===3?[[.091,0],[.107,.018],[.081,.04],[.053,.052],[.023,.209],[.03,.236]]:
      [[.096,0],[.103,.004],[.098,.013],[.057,.029],[.019,.038],[.01,.212],[.027,.236]]
  o.turn(u,d,z,plinth,base,type===1?20:43,11)
  const heights=type===1?[[.137,.223],[.134,.241],[.081,.41],[.077,.442]]:
    type===3?[[.096,.226],[.093,.241],[.064,.41],[.038,.503]]:
    [[.036,.228],[.04,.241],[.079,.407],[.086,.468]]
  const steps=14
  for(let j=0;j<heights.length;j++){
    const [rad,h]=heights[j]
    for(let i=0;i<=steps;i++){
      const a=i/steps*tau,x=Math.cos(a),y=Math.sin(a)
      const p=o.at(u+rad*x,d+rad*y,z+h)
      const n=o.vec(unit([x,y,type?.223:-.194]))
      const v=api.vert(p,n,357,i/steps,j/3,shade)
      if(i&&j)api.quad(v-steps-2,v-steps-1,v-1,v)
    }
  }
}

function linenWall(api,o,c,profile){
  const {density,disorder,clutter}=profile
  const pine=[.663,.485,.287],cottons=[paper,[.363,.511,.582],[.612,.312,.221],[.481,.519,.378],white]
  const N=6,pitch=.719
  for(let row=0;row<5;row++){
    const z=.146+row*.462
    o.box(0,.316,z,N*pitch,.588,.039,pine,343)
    o.box(0,.612,z-.019,N*pitch,.027,.039,dye(pine,.739),343)
    if(row===4)break
    for(let i=0;i<N;i++){
      const u=(i-(N-1)/2)*pitch
      const roll=domesticSeed(c.key^Math.imul(i+row*7+1,0x7143))
      const compression=roll(),sample=roll(),style=roll()
      const qty=clamp(Math.round((.42*density+.33*clutter+.529*sample*Math.min(1,density+clutter))*3.1),0,3)
      const thick=.114+.021*compression,w=.57+.038*roll()
      let x=u,d=.341,h=z+.039
      const tone=cottons[(row*3+i)%cottons.length]
      for(let j=0;j<qty;j++){
        x=clamp(x+.077*(roll()-.5)*disorder,u-.033,u+.033)
        d=clamp(d+.066*(roll()-.5)*disorder,.292,.36)
        const tint=dye(tone,.754+roll()*.251)
        foldedLinen(o,x,d,h,w,thick,tint,style<.25,style>.51,style*tau+.33*j)
        h+=thick
      }
      if(row%2===0&&i%2===1)shelfCard(o,u,.636,z-.054,'Överkast',String(149+65*i))
    }
  }
  for(let i=0;i<=N;i++)o.box((i-N*.5)*pitch,.32,.017,.041,.578,2.021,pine,344)
  o.box(0,.366,0,N*pitch,.39,.148,dye(pine,.62),343)
  if(density>.512&&clutter>.312)wicker(api,o,c,profile)
  // The cut lengths show the actual repeats from the bedrooms.
  for(let i=0;i<5;i++){
    const u=(i-2)*.832
    const col=series[(i+c.style)%4].linen
    fabric(o,12,8,(s,t)=>[[u+(s-.5)*.718,.339+.044*Math.sin(s*22+t*3),2.533-.464*t],i%4*4+s*.728,t*.464],col,346)
  }
}

function foldingChair(o,u,d,s){
  const ash=[.64,.399,.18]
  for(const hand of [-1,1]){
    const edge=d+.214*hand
    o.bar([u+.296*s,edge,.021],[u-.193*s,edge,.507],.012,metal,43,7)
    o.bar([u-.174*s,edge,.024],[u+.257*s,edge,.865],.013,chrome,43,8)
    o.bar([u-.136*s,edge,.026],[u-.172*s,edge,.026],.017,black,20,6)
    o.bar([u+.251*s,edge,.023],[u+.307*s,edge,.023],.016,black,20,6)
    o.disc(u+.063*s,edge,.395,.017,black,20,8)
  }
  for(let i=0;i<5;i++)o.box(u+(i-2)*.084,d,.457,.078,.426,.022,ash,343,.005)
  for(let i=0;i<3;i++)o.box(u+s*(.163+.032*i),d,.655+i*.074,.022,.429,.066,ash,343,.004)
  o.bar([u+.26*s,d-.218,.865],[u+.26*s,d+.218,.865],.012,chrome,43,8)
}
function diningWall(api,o,c,profile){
  const ash=[.621,.479,.278],d=.814
  for(const s of [-1,1]){
    foldingChair(o,s*(.917+.072*profile.disorder),d,s)
    for(const t of [-1,1]){
      o.shade(s*.448,d+.294*t,.001,.192,.192)
      o.box(s*.448,d+.294*t,0,.049,.05,.721,ash,344,.004)
    }
    o.box(0,d+s*.293,.648,.859,.035,.074,ash,343)
    o.box(s*.449,d,.648,.033,.568,.074,ash,343)
  }
  o.box(0,d,.715,1.166,.748,.035,ash,343,.009)
  o.box(0,d,.751,.477,.754,.004,series[c.style].velvet,345)
  for(const s of [-1,1]){
    o.turn(s*.343,d,.751,[[.091,0],[.125,.011],[.136,.023],[.133,.029],[.108,.017],[.081,.008],[.002,.008]],paper,20,19)
    o.bar([s*.329-.077,d+.183,.76],[s*.329+.076,d+.183,.76],.005,metal,43,6)
    o.turn(s*.452,d-.222,.751,[[.014,0],[.036,.005],[.031,.072],[.032,.094],[.028,.094],[.026,.018]],dye(white,.852),20,12)
  }
  o.turn(0,d,.755,[[.039,0],[.074,.042],[.083,.095],[.068,.16],[.029,.184],[.026,.239],[.035,.243],[.033,.251],[.019,.239]],blue,20,15)
  shelfCard(o,0,d+.391,.66,'Klaffbord','975')
  picture(o,0,1.218,.976,.687,1)
  if(profile.density>.47){
    for(const s of [-1,1]){
      const u=s*1.711
      o.box(u,.291,.127,.631,.483,1.828,ash,344,.005)
      o.box(u,.33,.001,.528,.38,.14,dye(ash,.61),343)
      for(let i=0;i<5;i++){
        const z=.16+.343*i
        o.box(u,.547,z,.584,.038,.327,dye(ash,.943),343,.005)
        o.bar([u-.106,.592,z+.258],[u+.106,.592,z+.258],.007,metal,43,6)
        for(const k of [-1,1])o.bar([u+k*.097,.567,z+.258],[u+k*.097,.592,z+.258],.007,metal,43,6)
      }
    }
  }
}

function merchandise(room,api,c){
  const {profile}=room
  const tone=[.555,.376,.217]
  for(let index=0;index<3;index++){
    const y=[c.A,c.B,c.C][index]-2.45
    const hand=index===1?-c.sign:c.sign
    const o=fitting(api,c.c-3.76*hand,y,hand,0)
    const title=['Belysning','Sängkläder','Matplats'][index]
    o.box(0,.753,wallH-.052,4.608,1.597,.052,white)
    o.box(0,1.513,2.285,4.608,.078,.432,blue,20,.003)
    o.panel(0,1.555,2.292,4.559,.033,ochre)
    o.text(title,0,1.555,2.522,.158,paper,3.682)
    o.box(0,.862,wallH-.101,1.142,.179,.062,white)
    o.shelf(0,.862,wallH-.103,1.095,.164,[2.13,2.23,1.966],21)
    if(index===0){
      const N=6
      for(let j=0;j<2;j++){
        const z=.37+.764*j
        o.box(0,.165,z,4.362,.281,.036,tone,343)
        for(let i=0;i<N;i++){
          const u=(i-2.5)*.673
          galleryLamp(api,o,u,.171,z+.036,(c.shape+.2871*(i+j*3))%1,i+j*2)
          if(i%2)shelfCard(o,u,.314,z-.056,'Bordslampa',String(79+50*j))
        }
      }
      o.box(-2.01,.128,.371,.021,.252,1.537,tone,344)
      o.box(0,.153,1.878,4.362,.289,.034,tone,343)
      for(const p of c.lamps)if(p.ceiling)ceilingLamp(api,p.x,p.y,p.z,p.style,p.tone,p.ceiling)
      else standingLamp(api,p.x,p.y,p.style,p.tone)
    }else if(index===1)linenWall(api,o,c,profile)
    else diningWall(api,o,c,profile)
  }
}


// The numbered rack in the stock passage matches the tag. Cartons have
// actual depth, adjustable end stops and a supported place on the shelf.
function rackCode(c,b,i){
  return isBedStock(b.ID,i)?c.order:String(136+41*i+33*b.ID)+' '+String(112+b.ID*32+i*3)
}
function stockRack(room,api,c,b){
  const o=fitting(api,b.x,b.y,-b.side,0)
  const metalBlue=[.085,.137,.166],orange=[.703,.204,.049]
  const carton=[.466,.332,.184],slat=[.651,.436,.247],width=b.pickup-.094
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const x=s*width*.5,d=t*.536
      o.box(x,d,.007,.071,.089,3.713,metalBlue,359)
      o.box(x,d,.004,.112,.141,.024,metal)
      o.shade(x,d,.001,.429,.452)
      o.disc(x,d+.046,.185,.021,gilt,43,9)
    }
    const u=s*width*.5
    for(let i=0;i<3;i++)o.bar([u,-.527*(i%2?-1:1),.291+1.105*i],
      [u,.527*(i%2?-1:1),1.396+1.105*i],.018,metal,43,5)
  }
  for(let i=0;i<4;i++){
    const Z=.245+.845*i
    for(const s of [-1,1]){
      o.box(0,s*.508,Z-.112,width,.083,.101,orange)
      o.box(0,s*.55,Z-.113,width,.008,.031,dye(orange,.791))
    }
    o.box(0,0,Z-.027,width-.042,1.023,.027,slat,343)
    const mark=b.ID===2&&i===2,label=mark?-.373:.04
    const number=rackCode(c,b,i)
    const sku=isBedStock(b.ID,i)?series[c.style].item:['Örngott','Bomull','Sängben','Sängtäcke'][i]
    o.panel(label,.561,Z-.105,.476,.084,white)
    o.panel(label+.141,.562,Z-.104,.183,.076,ochre)
    o.text(number,label-.109,.564,Z-.064,.032,black,.211)
    o.text(sku,label+.14,.564,Z-.063,.024,black,.153)
    if(mark){
      o.panel(.304,.564,Z-.104,.285,.076,blue)
      o.text('Fack  4',.304,.565,Z-.063,.034,white,.252)
    }
  }
  if(b.ID===2)orderPad(o,c)
  const rackNumber=String(c.bayNumber-2+b.ID)
  o.box(0,.543,3.246,.689,.048,.367,blue,20,.003)
  o.box(0,0,3.341,width,.049,.043,metal)
  o.text(rackNumber,.126,.568,3.426,.217,paper,.335)
  o.text('HYLLA',-.171,.568,3.421,.059,ochre,.215)
  for(const p of b.cartons){
    const [x,y]=o.at(p.u,p.d,p.z)
    const q=fitting(api,x,y,-b.side*Math.cos(p.a),-b.side*Math.sin(p.a),p.z)
    const dz=p.z-.245-.845*p.level
    const shade=.96-.29*ease(dz,.32,.74)-.23*(1-ease(dz,0,.22))
    const tone=dye(carton,p.tone*shade)
    if(!p.index)q.contact(0,0,0,p.width,p.length,.021,.651)
    q.box(0,0,0,p.width,p.length,p.thick,tone,358)
    const u=.091*p.width,d=p.length/2+.001
    q.panel(u,d,p.thick*.19,.156,.054,white)
    q.panel(u+.057,d+.001,.194*p.thick,.04,.053,ochre)
    const bed=isBedStock(b.ID,p.level)
    if(bed)q.text(p.level+'/2',u+.057,d+.002,.19*p.thick+.029,.0132,black,.034)
    if(bed||(p.index+p.lane)%3===0)q.text(rackCode(c,b,p.level),u-.017,d+.002,p.thick*.19+.028,.0136,black,.109)
    else fabric(q,1,1,(s,t)=>[[u-.064+.091*s,d+.001,.19*p.thick+.012+t*.029],s,t+2],white,358,-1)
  }
}

function trolley(api,c){
  const rot=.198*c.sign
  const o=fitting(api,c.c+1.16*c.sign,30.642,Math.sin(rot),-Math.cos(rot))
  const blue=[.067,.169,.207],tube=[.738,.718,.618]
  o.shade(0,0,.002,1.262,2.284)
  for(const i of [-1,1])for(const j of [-1,1]){
    const x=i*.28,d=j*.568
    o.shade(x,d,.002,.237,.241)
    o.turn(x,d,.137,[[.036,0],[.045,.007],[.036,.022],[.036,.034]],chrome,43,9)
    for(const s of [-1,1])o.box(x+s*.034,d,.068,.009,.078,.073,metal,43)
    o.bar([x-.029,d,.071],[x+.029,d,.071],.07,black,20,12)
    o.bar([x-.04,d,.071],[x+.04,d,.071],.023,chrome,43,9)
  }
  for(const s of [-1,1]){
    const x=.322*s
    o.bar([x,-.644,.18],[x,.667,.18],.021,tube,43,9)
    o.bar([x,.667,.18],[x,.751,.93],.018,tube,43,8)
    o.bar([x,.584,.186],[x,.686,.463],.009,tube,43,7)
    o.bar([-.324,s*.663,.18],[.324,s*.663,.18],.021,tube,43,8)
    for(let i=0;i<4;i++)o.bar([x*(i+1)/4,-.66,.184],[x*(i+1)/4,.663,.184],.009,tube,43,6)
  }
  for(const z of [.286,.517,.729,.88])o.bar([-.32,.652+z*.1,z],[.32,.652+z*.1,z],.009,chrome,43,6)
  o.bar([-.353,.753,.934],[.353,.753,.934],.024,blue,20,11)
  o.box(0,.748,.599,.454,.037,.213,blue,20,.005)
  o.text('Lindväv',0,.768,.724,.054,paper,.382,{font:'serif'})
  o.text('Möbler',0,.768,.659,.024,ochre,.293,{font:'regular'})
  for(let i=0;i<3;i++){
    const x=.029*Math.sin(.71*i),z=.193+.127*i
    o.box(x,-.034,z,.536,1.106,.127,dye([.537,.399,.282],1-.08*i),358)
    o.panel(x+.08,.521,z+.036,.123,.048,paper)
  }
}

function hanging(api,x,y,z,label,picture,num){
  const o=fitting(api,x,y)
  const W=2.127
  for(const s of [-1,1]){
    o.bar([s*.796,0,z+.444],[s*.796,0,H],.005,metal,43,5)
    o.box(s*.796,0,z+.439,.04,.058,.035,metal)
  }
  o.box(0,0,z,W,.05,.455,blue,20,.006)
  o.panel(0,.026,z+.021,W-.042,.028,ochre)
  o.panel(-.843,.026,z+.055,.374,.387,ochre)
  o.text(String(num),-.844,.027,z+.244,.206,blue,.307)
  o.text(label,-.025,.027,z+.236,.163,paper,1.133)
  o.text(picture,.815,.027,z+.236,.223,paper,.313)
}
function paintedArrow(o,u,d,s){
  // A cut stencil. The triangles and the shaft share the same plane.
  const tone=[.747,.534,.157]
  const f=(a,b)=>[u+a+s*b,d+b-s*a,.0027]
  const put=(a,b)=>o.put(f(a,b),up,tone,20,.52+a,.52+b,.833)
  const a=put(-.174,-.108),b=put(.174,-.108),c=put(0,-.489)
  o.quad(a,b,c,c)
  const q=put(-.057,.394),r=put(.057,.394),A=put(-.057,-.108),B=put(.057,-.108)
  o.quad(A,B,q,r)
}
function wayfinding(room,api,c){
  const o=fitting(api,c.c,0)
  const {bayNumber,sign}=c
  hanging(api,c.c,3.995,2.587,'Sovrum',sign===1?'→':'←',bayNumber)
  hanging(api,c.c,c.B-5.451,2.581,'Sovrum',sign===1?'←':'→',bayNumber)
  hanging(api,c.c,c.C-5.548,2.581,'Sovrum',sign===1?'→':'←',bayNumber)
  hanging(api,c.c,c.back+.447,2.756,'Hämta själv','↑',bayNumber)
  for(const y of [2.67,c.A-2.49,c.B-4.1,c.C-5.21,c.back+.61,31.868])paintedArrow(o,.026,-y,y<3?-sign*.612:0)
  for(const hand of [-1,1]){
    for(let i=0;i<5;i++)o.shelf(hand*1.854,-(c.back+.882+1.46*i),.003,.057,1.091,ochre)
    const t=fitting(api,c.c+hand*2.445,c.back-.191)
    t.box(0,0,.001,1.132,.099,3.738,blue)
    t.panel(0,.051,.157,1.006,2.978,white)
    t.text('Lindväv',0,.053,2.872,.128,blue,.853,{font:'serif'})
    t.text('Hämta själv',0,.053,2.559,.094,black,.881)
    const number=hand===-sign?bayNumber-2:bayNumber+1
    for(let j=0;j<3;j++){
      const z=2.167-.539*j
      t.panel(0,.054,z-.147,.827,.347,blue)
      t.text(String(number+j),-.201,.056,z,.157,paper,.299)
      t.text('↑',.24,.056,z,.166,ochre,.223)
    }
  }
  const exit=fitting(api,room.exit,room.depth-.16)
  for(const s of [-1,1])exit.box(s*1.196,.092,0,.073,.207,2.252,blue)
  exit.box(0,.088,2.23,2.464,.207,.081,blue)
  exit.box(0,.047,2.596,.716,.108,.269,black,20,.004)
  exit.panel(0,.104,2.62,.686,.223,[.023,.411,.167],21)
  exit.text('UT  ↑',0,.106,2.737,.124,[1.726,2.118,1.887],.511,{emissive:true})
  const side=fitting(api,room.exit-2.647,room.depth-.16)
  side.panel(0,.017,1.376,1.531,.392,blue)
  side.text('Kassor',-.187,.021,1.561,.159,paper,1.034)
  side.text('→',.512,.021,1.561,.173,ochre,.292)
}


function greenery(api,c,b,profile){
  if(b.curtain||profile.density<.24)return
  if(b.i===0&&profile.density>.557){
    const p=place(b,b.side*1.584,4.379,0)
    pottedPlant(api,p.x,p.y,p.z,{kind:'palm',seed:c.key,scale:.79,detail:1,light:1,occlusion:.27})
    return
  }
  const p=place(b,b.side*1.711,3.719,0)
  const o=fitting(api,p.x,p.y,0,-1,p.z)
  const tone=series[c.style].pine
  for(const s of [-1,1])for(const d of [-1,1]){
    o.box(s*.173,d*.173,.001,.031,.031,.405,tone,344)
    o.shade(s*.173,d*.173,.002,.147,.147)
  }
  o.box(0,0,.382,.43,.43,.038,tone,343,.007)
  o.box(0,0,.063,.355,.355,.018,tone,343)
  pottedPlant(api,p.x,p.y,p.z+.42,{kind:c.style%2?'calathea':'spider',seed:c.key,scale:.93,detail:1,light:1,occlusion:.27})
}


// Yellow carbonless order form on the marked rack. The price, product,
// stock number and exact four-item total all refer back to the first tag.
function orderPad(o,c){
  const tone=series[c.style],ink=[.037,.041,.046],pen=[.031,.057,.131]
  const stock=[.794,.681,.348]
  const form=(x,z,w,h,col=ink,d=.663)=>o.panel(x,d,z-h/2,w,h,col)
  const print=(s,u,z,h,col=ink,W=.189,font='regular')=>
    o.text(s,u,.665,z,h,col,W,{font,tracking:font==='bold'?.024:.036})
  const line=(x,y,X,Y,r=.00065,col=pen)=>o.bar([x,.666,y],[X,.666,Y],r,col,20,4)
  for(const s of [-1,1]){
    o.bar([s*.086,.539,1.926],[s*.105,.61,1.707],.0043,chrome,43,6)
    o.bar([s*.092,.548,1.904],[s*.092,.588,1.933],.005,chrome,43,6)
  }
  o.box(0,.616,1.331,.264,.017,.401,[.234,.137,.075],343,.004)
  o.box(0,.642,1.358,.216,.036,.339,paper)
  // Two earlier copies still peep out at the lower right.
  form(.004,1.529,.219,.339,[.637,.712,.762],.6605)
  form(.002,1.535,.218,.333,[.786,.613,.542],.661)
  form(0,1.539,.216,.332,stock,.6621)
  o.box(0,.661,1.698,.091,.022,.021,chrome,43,.004)
  for(const s of [-1,1]){
    o.disc(.032*s,.674,1.709,.004,black,20,8)
    o.bar([.041*s,.668,1.706],[.046*s,.677,1.693],.0018,metal,43,7)
    o.bar([.046*s,.677,1.693],[.046*s,.663,1.691],.0018,metal,43,7)
  }
  o.bar([-.047,.665,1.691],[.047,.665,1.691],.0024,metal,43,8)
  o.bar([-.021,.675,1.713],[.021,.675,1.713],.0042,metal,43,8)
  print('Lindväv',-.062,1.668,.0175,blue,.067,'serif')
  print('Ordersedel',.043,1.666,.0185,ink,.106,'serif')
  form(0,1.646,.194,.0016)
  print('Kopia 2   Lager',-.055,1.632,.0077,ink,.078,'bold')
  print('Nr '+c.order,.056,1.632,.0073,ink,.078)
  for(const z of [1.617,1.591,1.571,1.553,1.488,1.465,1.418])form(0,z,.195,.00078)
  print('Namn',-.081,1.609,.0066)
  print('Datum',-.08,1.582,.0066)
  const boundaries=[-.097,-.037,.017,.053,.097]
  for(const x of boundaries)form(x,1.5295,.00074,.083)
  const row=(words,z,h,font='regular',color=ink)=>{
    words.forEach((v,i)=>print(v,(boundaries[i]+boundaries[i+1])/2,z,h,color,boundaries[i+1]-boundaries[i]-.006,font))
  }
  row(['Varunamn','Art.nr','Antal','À-pris'],1.562,.0074,'bold')
  row([tone.item,c.order,'',tone.price],1.518,.0097,'bold',pen)
  // Four in blue pencil, with the bar running past the upright.
  line(.036,1.535,.034,1.528,.00097)
  line(.034,1.528,.027,1.514,.00104)
  line(.0265,1.514,.034,1.515,.00088)
  line(.034,1.515,.045,1.5154,.00087)
  line(.0404,1.532,.039,1.516,.00112)
  line(.039,1.516,.0393,1.502,.00105)
  const total=String(4*Number(tone.price.replace(/\D/g,'')))
  print('Summa',-.062,1.477,.0084,ink,.064,'bold')
  print(total.slice(0,-3)+'.'+total.slice(-3)+'.-',.054,1.476,.0112,pen,.076,'bold')
  print('Hylla '+c.bayNumber+'     Fack 4',-.039,1.446,.0092,ink,.113,'bold')
  print('Kontrollerad',-.066,1.409,.0071)
  print('Signatur',.063,1.409,.0071)
  form(0,1.389,.193,.00065)
  const graphite=[.057,.05,.043]
  // A knotted cord runs from a brass eyelet to the ferrule.
  o.disc(.121,.6255,1.719,.0076,gilt,43,11)
  o.disc(.121,.627,1.719,.0044,black,20,9)
  pipe(o,t=>[.121+.039*Math.sin(1.43*pi*t)+.062*t,.627+.069*t,1.719-.082*t-.113*Math.sin(pi*t)],18,.00153,black)
  o.bar([.145,.696,1.639],[.145,.695,1.626],.005,metal,43,8)
  o.bar([.145,.696,1.637],[.149,.681,1.487],.0044,ochre,20,6)
  o.bar([.149,.681,1.487],[.15,.68,1.475],.0027,paper,20,6)
  o.bar([.15,.68,1.475],[.15,.679,1.47],.0011,graphite,20,6)
}


// A roll-backed tub chair. Sweep a padded section continuously around
// the seat. The ends have their own stitched-in facing, as real curved
// upholstery cannot be cut from one piece without gathering at the arms.
function readingChair(api,b,c){
  const yaw=.379+.075*c.shape
  const p=place(b,1.793*b.side,2.911,0)
  const o=fitting(api,p.x,p.y,-Math.cos(yaw)*b.side,-Math.sin(yaw),p.z)
  const face=[[.463,.104,.067],[.177,.198,.114],[.385,.106,.066],[.48,.311,.114]][c.style]
  const edge=dye(face,.67),body=dye(face,.892)
  o.shade(0,0,.002,1.127,1.084)
  for(const s of [-1,1])for(const t of [-1,1]){
    o.shade(s*.273,t*.23,.002,.171,.171)
    o.turn(s*.273,t*.23,0,[[.019,0],[.021,.009],[.025,.108],[.025,.133]],series[c.style].pine,344,8)
  }
  o.box(0,.034,.114,.603,.561,.212,body,345,.034)
  o.box(0,.056,.32,.535,.531,.133,face,345,.056)
  o.box(0,-.157,.405,.529,.123,.241,body,345,.055)
  const section=[
    [.031,.112,.53],[.046,.125,.78],[.05,.24,.89],[.064,.44,.97],
    [.071,.575,1],[.063,.605,1],[.038,.634,1],[.003,.646,1],
    [-.037,.634,1],[-.059,.61,.97],[-.067,.585,.923],
    [-.063,.487,.81],[-.062,.45,.59],[-.059,.33,.31],[-.044,.117,.46]
  ]
  const rows=section.length-1
  const strip=(u,t)=>{
    const a=clamp((u-.224)/.552,0,1)*pi
    const front=.321*Math.abs(u-clamp(u,.224,.776))/.224
    const [r,h,k]=section[Math.round(t*rows)]
    const rise=(.084+.071*Math.sin(a))*(1-front/.481)*ease(h,.176,.579)
    const crease=.0038*Math.sin(23*u+3*t)*Math.sin(7*t+6*u)
    const x=-(.321+r+crease)*Math.cos(a),d=front-(.264+r+crease)*Math.sin(a)
    return [[x,d,h+rise],u*1.518,t,k]
  }
  fabric(o,34,rows,strip,body,345)
  for(const s of [0,1]){
    const center=o.put([s?.325:-.325,.322,.357],toward,face,345,.5,.5,.895)
    for(let i=0;i<=rows+1;i++){
      const [q,U,V,k]=strip(s,(i%(rows+1))/rows)
      const idx=o.put(q,toward,face,345,U,V,k*.941)
      if(i)o.quad(center,center,idx-1,idx)
    }
    const contour=i=>strip(s,i/rows)[0]
    for(let i=1;i<=rows;i++)o.bar(contour(i-1),contour(i),.0026,edge,345,4)
  }
  for(const t of [.121,.346])o.bar([-.262,.314,t],[.262,.314,t],.0027,edge,345,5)
  o.bar([-.225,.324,.402],[.225,.324,.402],.003,edge,345,5)
  const s=b.side
  o.bar([s*.315,.311,.661],[s*.293,.329,.538],.0018,paper,20,4)
  shelfCard(o,s*.291,.328,.476,'Fåtölj','1.445')
}


// Folded percale. A return crease runs through each bundle. The slight
// flattening under the paper band pulls both ends of a fold inwards.
function foldedLinen(o,x,d,z,w,h,col,pattern,band,phase){
  const rows=[[-.217,.891,.71],[-.176,.987,.87],[.021,1,1],[.166,.991,.94],
    [.202,.956,.93],[.214,.787,1],[.218,.61,.834],[.207,.504,.674],
    [.216,.427,.853],[.214,.245,.91],[.202,.059,.832],[.173,0,.62],[-.215,0,.597]]
  const material=pattern?346:345
  const n=rows.length-1
  const strip=(s,t)=>{
    const u=s*2-1,[y,f,g]=rows[Math.round(t*n)]
    const edge=ease(Math.abs(u),.646,1)
    const pinch=band?.001:.005
    const a=phase+u*5.72+t*2.7
    const shift=.009*Math.sin(a)-.014*edge
    const p=z+h*f-.007*edge*Math.sign(f-.5)+Math.sin(f*pi)*.0061*Math.cos(a*1.72)
    const r=.5*w+pinch*Math.sin(phase*3.18+t*5.515)-.015*ease(Math.abs(f-.5),.251,.5)
    const q=d+y+(band?0:shift)*ease(y,.0,.186)
    return [[x+u*r,q,p],4*(pattern?3:0)+s*w,t*.57,g*(1-.2*edge)]
  }
  fabric(o,8,n,strip,col,material)
  for(const s of [0,1]){
    const face=[s?1:-1,0,0],center=o.put([x+face[0]*w*.51,d,z+.5*h],face,col,345,0,0,.736)
    for(let i=0;i<=n+1;i++){
      const [q,U,V]=strip(s,(i%(n+1))/n)
      const idx=o.put(q,face,col,345,U,V,.72)
      if(i)o.quad(center,center,idx-1,idx)
    }
  }
  if(band){
    o.panel(x+.104,d+.22,z+.004,.131,h-.009,paper)
    o.panel(x+.104,d+.221,z+.009,.116,.017,ochre)
    o.text('Örngott',x+.104,d+.222,z+.066,.018,blue,.106)
    o.shelf(x+.104,d+.044,z+h+.0008,.131,.349,paper)
  }
}
function wicker(api,o,c,profile){
  const pos=o.at(.924,.994,.001)
  const q=fitting(api,pos[0],pos[1],0,-1,pos[2]),W=28
  const colour=[.619,.426,.246],oak=dye(colour,.787)
  q.shade(0,0,.001,1.053,1.052)
  q.turn(0,0,0,[[.003,-.001],[.196,-.001],[.212,.011],[.221,.023],[.251,.398],[.259,.419],[.244,.421],[.235,.398],[.206,.027]],oak,343,W)
  for(let i=0;i<W;i++){
    const a=i*tau/W,x=Math.cos(a),y=Math.sin(a)
    q.bar([x*.221,y*.221,.027],[x*.255,y*.255,.412],.0068,colour,343,5)
  }
  const bands=21
  for(let j=0;j<bands;j++){
    const z=.029+j*.0186
    for(let t=0;t<=1;t++)for(let i=0;i<=W;i++){
      const a=i*tau/W,x=Math.cos(a),y=Math.sin(a)
      const h=(i+j)%2===0
      const r=.224+.086*z+(h?.008:-.003)
      const v=q.put([x*r,y*r,z+t*.0164],[x,y,.046],colour,343,i/W,t,(h?.946:.719)*(.94+.117*t))
      if(t&&i)q.quad(v-W-2,v-W-1,v-1,v)
    }
  }
  q.turn(0,0,.406,[[.237,0],[.26,.002],[.265,.011],[.262,.022],[.241,.023],[.235,.018]],colour,343,W)
  const rand=domesticSeed(c.key^0x73be2284),N=6
  for(let i=0;i<=N;i++){
    const a=i*tau/N+.031*profile.disorder
    const x=i?.14*Math.cos(a):0,y=i?.14*Math.sin(a):0
    const top=.54+.148*rand(),col=series[(i+c.style)%4].linen
    const lean=i?.021+.013*profile.disorder*rand():0
    const radial=(u,v)=>{
      const p=u*tau,r=.067-.005*ease(v,.965,1)+.0016*Math.cos(4*p)
      return [[x+Math.cos(p)*r+lean*v*Math.cos(a),y+Math.sin(p)*r+lean*v*Math.sin(a),.036+v*(top-.036)],4*((i+c.style)%4)+.417*u,v*.547]
    }
    fabric(q,13,4,radial,col,346)
    const [X,Y]=[x+lean*Math.cos(a),y+lean*Math.sin(a)]
    q.turn(X,Y,top,[[.062,-.008],[.064,-.002],[.039,.002],[.013,.002],[.002,0]],col,345,13)
    pipe(q,t=>[X+.061*t*Math.cos(t*11.41),Y+.061*t*Math.sin(t*11.41),top+.0036],15,.00171,dye(col,.526),345)
  }
  shelfCard(o,.924,1.258,.253,'Överkast','185')
}

