import {campus,turnHall,ballOffset} from './gym-campus.js'
import {campusLight,buildCampus} from './gym-rotation.js'
import {practiceVS,practicePaint} from './gym-practice.js'
import {surveyEnd,endPaint,homeSkirting} from './gym-survey.js'
import {shutterVS,shutterFS} from './gym-entry.js'
import {awardFinish,baizeFinish} from './gym-silver.js'
import {doorway,schoolPlate,bulkhead,doorShader} from './gym-door.js'
import {masonry,courtLight,lockerCatch,installLights,installSeating,installClock,installRebound,installBenches,installFrame,installRearHall,installDivider} from './gym-hall.js'
import {pagingHorn} from './horn.js'
import {schoolCrossings,schoolConnections,schoolPractice} from './gym-circulation.js'
import {buildGymWing} from './gym-passage.js'
import {dividerSite} from './background.js'
// A classroom corridor opens onto the long side of a double-height sports hall.
// The same centerline, basket positions and arc radii are used by the line painter
// and by the equipment installer. Dimensions are metres.
const gymFront=16,midCourt=29,gymBack=42,halfSpan=18.3,roof=8.6
const up=[0,0,1],down=[0,0,-1],pi=Math.PI
// Keep equipment choices on their own stream. Altering the number of books
// in a cabinet must never move a door, change the route or retime the bell.
function schoolFraction(n){
  n=Math.imul(n^(n>>>16),0x7feb352d)
  n=Math.imul(n^(n>>>15),0x846ca68b)
  return ((n^(n>>>16))>>>0)/4294967296
}
function schoolDice(seed){
  return ()=>schoolFraction(seed=(seed+0x9e3779b9)>>>0)
}
function windows(crossing,turn){
  return crossing?.panes||[{left:-10.7,right:turn-1.51,bottom:.99,top:2.32}]
}
export function planSchool({id,seed,profile={},last,entry,sign,r,ri,wall,node,aim,depth,H}){
  const {density=.52,weirdness=.5,consistency=.52,decoherence=.1,mixedness=.35}=profile
  const roomKey=profile.seed??(seed^Math.imul(id+1,340363))
  const roll=schoolDice(roomKey^0x7d13add2),district=schoolDice((profile.family??seed)^0x3c61775b)
  const scheme=Math.floor((roll()<consistency?district():roll())*4)
  const shape=roll()<.72*weirdness+.19?1+Math.floor(roll()*4):0
  const rows=4+Math.round(2.9*density+roll())
  const court={shape,scheme,rows,scale:roll(),roomKey,consistency,density,mixedness,decoherence,
    echoes:decoherence>.44&&roll()<.59,lockerWidth:.307+.108*roll(),
    scoreDigits:roll()<.42?3:2,places:Math.round(4+density*8),route:0}
  // One of the two district contracts specified pendant high-intensity
  // discharge fixtures. Keep their apertures in step with the resin floor.
  const districtStyle=schoolDice(roomKey^0x287a103f)
  court.pendants=scheme===1||scheme===2||Math.floor(court.scale*8)<3
  court.panes=Array.from({length:5},(_,i)=>[4.5+1.611*i,districtStyle()<.17?.093:.58+.42*districtStyle()])
  const entrance=9.24+r()*1.28-Math.max(0,Math.abs(entry)-4)*.31,far=-14.50-r()*.40
  const crossing=schoolCrossings(seed,id,profile,entry,sign,far)
  // A full eight-row grandstand has the short tread on the visitors'
  // side. Its upper handrail must clear the diagonal look back to the ball.
  if(crossing&&!profile.original&&rows>7)court.visitorTread=4.112/rows
  const inlet=crossing?.inlet,outlet=crossing?.outlet,turn=crossing?.turn??entrance
  const end=inlet?.frontage==='end',centre=inlet?.frontage==='centre'
  const exit0=sign*(-5.31+3.99*r()),exit=crossing?.exit??exit0,ball={x:sign*(3.04+r()*.86),y:29.8+(r()-.5)*1.5}
  const wallX=entry*sign,bleachers={x:sign*(-7.42+r()*1.35),y:39.46,z:1.55}
  const custom={type:'school',court,sign,turn,far,ball,bleachers,towardPool:last!=='pool',noAuto:true,lights:[],practicals:[],
    stops:[],parts:[],highBays:[],retracted:r()<.46}
  if(turnHall(crossing,profile,schoolFraction(roomKey^0x876dea1c)))
    return campus(custom,{entry,wall,node,aim,depth,profile},schoolDice(roomKey^0x766cde5b))
  if(crossing)custom.crossing=crossing
  surveyEnd(custom,profile,schoolDice(roomKey^0x39cd7b51),wall)
  const X=u=>sign*u,lead=X(inlet?.mouth??entry)
  // The gym circuit and the tiled return share the same call signal.
  // Leave the second unit beside the way out, clear of the board.
  custom.pages=[{x:X(2.84),y:42,z:3.74},{x:exit-sign*2.53,y:53.93,z:2.38}]
  const move=(u,y,radius)=>node(X(u),y,radius)
  const lamp=(u,y,power)=>custom.lights.push([X(u),y,power,power?'light':'dead'])
  // Partitions used by both the line-of-sight test and the architectural mesh.
  function part(u,y,U,Y,z=0,Z=H){
    wall(X(u),y,X(U),Y,z,Z)
    custom.parts.push([Math.min(X(u),X(U)),y,Math.max(X(u),X(U)),Y,z,Z])
  }
  function frame(y,left,right,from=0,to=H){
    part(left,y,right,y+.2,from,to)
  }
  // Enclosing shell. The service voids behind the lockers are sealed.
  for(const a of [-24,23.8])part(a,0,a+.2,depth)
  frame(0,-24,wallX-1.2);frame(0,wallX+1.2,24);frame(0,wallX-1.2,wallX+1.2,2.24)
  frame(depth-.2,-24,X(exit)-1.2);frame(depth-.2,X(exit)+1.2,24)
  frame(depth-.2,X(exit)-1.2,X(exit)+1.2,2.24)
  for(const k of [-1,1]){
    for(const [u,y,Y] of [[wallX,0,11.44],[far,42,49.74],[X(exit),53.93,depth]]){
      if(y===0&&inlet||y===42&&k>0&&outlet)continue
      const a=u+k*1.83
      part(Math.min(a,a+k*.23),y,Math.max(a,a+k*.23),Y)
    }
    const a=halfSpan*k
    if(!custom.homeWalls||k<0)part(Math.min(a,a+k*.24),11.23,Math.max(a,a+k*.24),54,0,roof)
  }
  if(end)frame(11.24,-halfSpan,halfSpan)
  else if(!centre){frame(11.24,-halfSpan,lead-1.83);frame(11.24,lead+1.83,halfSpan)}
  frame(49.54,-halfSpan,far-1.83)
  if(outlet){
    frame(49.54,far+1.83,-6.46);frame(49.54,-4.14,halfSpan)
    frame(49.54,-6.46,-4.14,2.284)
  }else frame(49.54,far+1.83,halfSpan)
  frame(53.93,-halfSpan,X(exit)-1.83);frame(53.93,X(exit)+1.83,halfSpan)
  // The gym can already be seen at the end of the locker corridor.
  let full=-halfSpan
  for(const a of windows(crossing,turn)){
    frame(gymFront-.2,full,a.left,0,roof)
    frame(gymFront-.2,a.left,a.right,0,a.bottom)
    frame(gymFront-.2,a.left,a.right,a.top,roof)
    full=a.right
  }
  frame(gymFront-.2,full,turn-1.07,0,roof)
  frame(gymFront-.2,turn-1.07,turn+1.07,end?0:2.31,roof)
  frame(gymFront-.2,turn+1.07,halfSpan,0,roof)
  frame(gymBack,-halfSpan,far-1.1,0,roof)
  frame(gymBack,far-1.1,far+1.1,2.31,roof)
  frame(gymBack,far+1.1,halfSpan,0,roof)
  // A diagonal crossing, then leave behind the away-team benches.
  if(inlet)for(const step of inlet.path)node(...step)
  else move(wallX,9.3)
  if(!inlet?.frontage){
    move(lead,13.43,1.56)
    move(turn-3.54,13.48,.65)
    move(turn,13.54,1.11)
  }
  const bell=inlet?.bell||{x:X(turn-1.289),y:15.704,z:2.05}
  const stop=inlet?.stop||{x:X(turn-3.54),y:13.48,sign}
  custom.bell=bell
  custom.stops.push({type:'schoolBell',...stop,atX:bell.x,atY:bell.y,z:bell.z})
  const watch=ball.x*sign-2.03,veer=r()
  if(end){
    move(lead,inlet.door,1.113)
    move(16.87,inlet.door,.876)
    move(10.24,inlet.door+.506,1.691)
    move(5.604+veer*.63,20.643,1.52)
  }else{
    move(turn,17.19,.8)
    move(centre?watch*.46:turn-.91-veer*1.93,20.07,2.5)
  }
  move(watch+1.38,23.44,2.07)
  move(watch,25.25,.25)
  custom.stops.push({type:'gym',x:X(watch),y:25.25,atX:ball.x,atY:ball.y,z:.12,sign:-sign})
  move(watch-.26,26.21,.66)
  const near=26.11+r()*.86,bend=31.43+r()*1.2
  // Sometimes skirt the baseline, sometimes cross directly beneath the
  // score clock. Both options leave enough aisle to check the ball again.
  const pathRoll=schoolFraction(seed^Math.imul(id+1,19))
  if(pathRoll>.46-.18*weirdness)court.route=pathRoll<.699?1:2
  if(schoolPractice(custom,profile,move,wall)){
    // The gap in the partition determines this crossing.
  }else if(court.route===1){
    move(-4.65,21.17+1.23*roll(),2.49)
    move(-13.72,24.3+1.38*roll(),3.18)
    move(far,31.26,2.44)
  }else if(court.route===2){
    move(-4.33,28.89,2.15)
    move(-5.21,34.67+1.37*roll(),2.89)
    move(-10.37,36.16,2.08)
  }else{
    move(-5.09,near,2.05)
    move(-10.56,bend,2.72)
  }
  move(far,36.57,2.36)
  // Check the empty court again before crossing the threshold.
  custom.stops.push({type:'echoBell',x:X(far),y:39.21,atX:ball.x-sign*4.8,atY:ball.y,z:.12,sign})
  if(outlet)for(const step of outlet.path)node(...step)
  else move(far,45.68)
  move(outlet?-5.3:far,51.74,1.49)
  move(X(exit),51.74,1.69)
  move(X(exit),56.92)
  if(end)aim(X(15.91),inlet.door)
  else aim(X(turn),18.62)
  aim(ball.x,ball.y);aim(X(-10),39.42)
  schoolConnections(custom,profile,wall)
  for(const y of [2.12,5.69,9.26,13.45]){
    const power=.66+.35*r()
    if(!inlet||!inlet.frontage&&y===13.45)lamp(lead,y,power)
  }
  if(crossing)for(const [x,y,e] of crossing.lights)lamp(X(x),y,e)
  for(const y of [43.75,47.26])lamp(far,y,.7)
  for(const y of [55.68,58.74])lamp(X(exit),y,.64)
  for(const u of [-15,-11.4,-7.8,-4.2,-.6,3,6.6,10.2,13.8,17.4]){
    if(!centre&&Math.abs(lead-u)>2.24)lamp(u,13.49,r()<.18?0:.75)
    lamp(u,51.8,Math.abs(u-far)>2&&r()<.21?0:.8)
  }
  // The secondary doors at the ends of the passage each have a separate
  // tungsten fitting that stays lit during the fluorescent interruption.
  if(!centre)for(const s of [-1,1])custom.practicals.push([s*(halfSpan-.217),13.58,2.526,.211,1.24,1.024,.759,.078,.161])
  // Keep the rear PA unit visible for the final call.
  lamp(exit*sign-2.53,52.4,.61)
  const deadBay=ri(0,4)
  for(let i=0;i<5;i++){
    const y=midCourt+5.25*(i-2)
    for(const x of [-15,-10,-5,0,5,10,15]){
      const live=(i!==deadBay||Math.abs(x)<4||r()>.72)&&r()>.085||Math.abs(x)<6&&i===2
      const a=custom.annex
      const hidden=a&&y>a.a&&y<a.b&&x*sign>a.x-.907
      const power=(live?1.54+r()*.45:0)*(hidden?0:1)
      custom.highBays.push({x,y,power,...hidden?{hidden:true}:{}})
      if(power)custom.practicals.push([x,y,6.37,power,1.14,1.046,.81,court.pendants?.302:.82,court.pendants?.302:.39])
    }
  }
  return {exit,door:2.4,custom}
}

export const schoolVS=`
  ${shutterVS}
  ${practiceVS}
  if(kind==136&&coord.z<-1.){
    // A ribbon 209 mm long. Release from an angle of .736 radians,
    // lose energy to each contact, then settle clear of the bowl.
    float a=gameBall.w-384.,b=0.;
    const float w=6.85111663;
    if(a<.842)b=.736*smoothstep(.451,.842,a);
    else if(a<1.13064527)b=.736*cos(w*(a-.842));
    else if(a<1.84969649)b=.374*cos(w*(a-1.49017088));
    else{
      float d=a-1.84969649;
      b=(-.2911785*cos(w*d)+.019*sin(w*d))*exp(-3.14*d);
    }
    float code=floor(coord.y*.5+.5);
    float facing=mod(code,4.);
    vec2 h=facing<.5?vec2(1.,0.):facing<1.5?vec2(0.,1.):facing<2.5?vec2(-1.,0.):vec2(0.,-1.);
    mat2 hinge=mat2(cos(b),sin(b),-sin(b),cos(b));
    vec2 p=vec2(coord.y-2.*code,coord.z+2.);
    vec2 shift=hinge*p-p;
    // The braided halves slide over the flare of the bowl. Only the
    // free length of cord, clear of the shoulder, swings as a straight line.
    float lengthAlong=-p.y;
    float bend=sin(3.141593*clamp(lengthAlong/.143,0.,1.));
    shift.x+=.0119*bend*smoothstep(.062,.269,-b);
    P.xy+=h*shift.x;
    P.z+=shift.y;
    vec2 before=vec2(dot(h,N.xy),N.z);
    vec2 after=hinge*before;
    N.xy+=h*(after.x-before.x);
    N.z=after.y;
    uv=vec2(coord.y,coord.z+2.);
    if(code>3.5)kind=404;
  }
  if(kind==921||kind==922){
    float u=clamp((point.y-18.)/18.,0.,1.);
    float drop=mix(background.x,background.y,u);
    float hem=kind==921?uv.y:1.;
    float load=smoothstep(.04,1.08,drop);
    float bow=sin(3.141593*hem)*load;
    P.z-=hem*drop;
    P.x+=hem*background.z+bow*(.073+.057*sin(57.*u)+.026*sin(132.*u));
    if(kind==921){
      // The seam and stripe pay out from above. Their spacing on the
      // vinyl never stretches as more of the sheet comes into view.
      uv=vec2(18.*u,(.17+drop)*(1.-hem));
      N.y-=N.x*bow*(.181*cos(57.*u)+.191*cos(132.*u));
      local.y=point.y;
    }else kind=404;
  }
  if(kind==920){
    // Cord displacement grows from zero at the twelve fixed hooks.
    // Impulses travel down the braid, then lose energy to the loose hem.
    float hang=uv.y*uv.y;
    bool crossCourt=uv.x<-.5;
    if(crossCourt||P.x*gameBall.z>0.){
      float a=max(0.,courtTime.z-1.42-.086*uv.y);
      float b=max(0.,a-1.05);
      float swing=sin(10.*a)*exp(-2.401*a)-.48*sin(10.*b)*exp(-2.61*b);
      P.xy+=(crossCourt?vec2(-.212*gameBall.z,-.113):vec2(-.113*gameBall.z,.212))*hang*swing;
      P.z+=.083*hang*swing*swing;
    }
    kind=20;
  }
  if(kind==402){
    // One bench catches in the last notch, then reseats itself with
    // the two impacts in the otherwise empty away bank.
    float t=clamp(courtTime.x-3.98,0.,.72);
    float knock=sin(36.*t)*exp(-12.*t);
    float dt=max(.0,t-.198);
    float aftershock=sin(43.*dt)*exp(-17.*dt);
    P.z+=(.26-uv.y)*(.137*knock+.098*aftershock);
  }
  if(kind==65||kind==67||kind>=400&&kind<=419||kind>=136&&kind<=139)local.y=point.y;
  if(kind==994){
    local.xy=gameBall.z*vec2(point.y-gameBall.y,gameBall.x-point.x)+vec2(0.,29.-${ballOffset});
    kind=65;
  }
  if(kind==64||kind==993){
    // CPU has stored the 35 working lamps in the low bits and the court
    // drawing in the high bits. Decode once per vertex before interpolation.
    local.y=point.y;
    float survey=floor(coord.y/131072.);
    float field=floor(coord.z/262144.);
    local.z=mod(survey,32.)+32.*mod(field,32.)+1024.*floor(survey/32.)+4096.*floor(field/32.);
    if(kind==993){local.z+=8192.;kind=64;}
    uv=mod(coord.yz,vec2(131072.,262144.));
  }
  if(kind==66||kind==412){
    float u=clamp((courtTime.x-.52)/3.2,0.,1.);
    float travel=-4.8*gameBall.z*u*(2.-u);
    float phase=travel/.12,cs=cos(phase),sn=sin(phase);
    mat2 roll=mat2(cs,-sn,sn,cs);
    if(kind==412){
      vec2 applied=point.xz-vec2(gameBall.x,.12);
      float back=-sqrt(max(.001,.1207*.1207-dot(applied,applied)));
      applied=roll*applied;
      N=normalize(vec3(applied.x,back,applied.y));
      P.xz=vec2(gameBall.x+travel,.12)+applied;
      P.y+=.12+back;
      L*=.577+.367*N.z;
      kind=129;
    }else{
      N.xz=roll*norm.xz;
      P.xz=vec2(gameBall.x+travel,.12)+.12*N.xz;
    }
    local.xz=P.xz;
  }
`
export const schoolFS=`
  ${shutterFS}
  }else if(kind==921){
    vec2 strip=vec2(uv.x,uv.y);
    vec3 weave=tex(plaster,strip*vec2(1.13,.77));
    float seam=abs(fract(strip.x/1.5+.5)-.5);
    float panel=abs(strip.y-.562);
    vec3 blue=vec3(.037,.129,.143),cream=vec3(.66,.612,.456);
    c=mix(blue,cream,smoothstep(.197,.207,strip.y));
    c=mix(c,blue,1.-smoothstep(.096,.108,panel));
    c=mix(c,blue,1.-smoothstep(.016,.029,abs(panel-.171)));
    c*=.93+.16*weave.g+.074*weave.b-.31*line(seam,.013);
    c*=.91+.108*cos(strip.x*3.167+.32*strip.y)+.062*cos(strip.x*7.33);
    c*=1.-.25*line(strip.y-.052,.009);
    // The upper return stays in the shadow of the steel roller.
    c*=.47+.53*smoothstep(.0,.32,6.36-P.z);
    highlight(reflect(-v,n),.167,.057);
  }else if(kind==64){
    // The tongue-and-groove strip floor is laid across the length of the
    // building. Each course has its own pack of long and short boards.
    bool turned=local.z>=8192.;
    vec2 h=turned?gameBall.z*vec2(local.y-gameBall.y,gameBall.x-P.x)-vec2(0.,${ballOffset}):vec2(P.x,local.y-29.);
    vec2 dx=dFdx(h),dy=dFdy(h);
    vec2 pixel=max(abs(dx)+abs(dy),vec2(.0001));
    float strip=floor((h.y+.037)/.05715);
    float stagger=hash(vec2(strip,51.));
    float pitch=1.16+.86*hash(vec2(strip,92.));
    vec2 planks=vec2(h.x/pitch+1.88*stagger,(h.y+.037)/.05715);
    vec2 cell=floor(planks);
    float board=hash(cell);
    vec2 gaps=min(fract(planks),1.-fract(planks))*vec2(pitch,.05715);
    vec2 joint=(1.-smoothstep(vec2(0.),.82*pixel+.0009,gaps))*min(vec2(1.),.0017/pixel);
    float joints=max(joint.x,joint.y);
    // Keep the grain derivatives on a single board even on a boundary.
    // Fine, broken streaks, mineral seams and occasional curled grain.
    vec2 scale=vec2(.403,3.8);
    vec2 grainAt=h*scale+vec2(.314,.641)*board;
    grainAt.y+=.035*sin(h.x*3.1+stagger*233.);
    vec3 grainMap=textureGrad(wear,grainAt,dx*scale,dy*scale).rgb;
    float grain=grainMap.r;
    vec3 scurf=tex(patina,h*vec2(.307,1.31));
    float distinct=1.-smoothstep(.041,.156,pixel.y);
    float broad=.25+.79*distinct;
    float heart=smoothstep(.57,.98,board)*broad;
    float checks=smoothstep(.4,.79,grainMap.g)*(.191+.441*heart);
    float varnish=.819+.486*grain+.037*finish.b+.353*(board-.5)*broad;
    vec3 maple=mix(vec3(.664,.448,.239),vec3(.555,.327,.137),heart);
    maple*=varnish*(1.-(.261+.233*upkeep.y)*joints-checks);
    maple*=vec3(1.,1.-.084*upkeep.y,1.-.177*upkeep.y);
    c=maple;
    // The survey crew occasionally paints around an absent obstruction.
    // Re-project only the markings. Grain, foot marks and reflections stay
    // fixed on the actual timber, and both rims stay over their own keys.
    float courtCode=mod(floor(local.z+.5),8192.);
    int shape=int(mod(courtCode,8.));
    float sweep=mod(floor(courtCode/32.),8.)*.11+.72;
    int scheme=int(mod(floor(courtCode/8.),4.));
    ${endPaint}
    vec2 lines=hPaint;
    vec2 k=abs(lines);
    float boundary=max(k.x-14.,k.y-7.5);
    float centreRadius=1.8;
    if(shape==1){
      boundary=max(boundary,(k.x+k.y-21.5+3.26*sweep)*.707);
    }else if(shape==2){
      boundary=max(k.x-14.,k.y-7.5+2.42*sweep*smoothstep(.35,11.,k.x));
      centreRadius=1.84+.18*sweep;
    }else if(shape==3){
      float narrow=1.-smoothstep(.0,9.,k.x);
      boundary=max(k.x-14.,k.y-7.5+3.44*sweep*narrow);
      centreRadius=1.31;
    }else if(shape==4){
      lines.y-=1.87*sweep*sin(.43*hPaint.x)*(1.-smoothstep(4.,12.,k.x));
      k=abs(lines);
      boundary=max(k.x-14.,k.y-7.);
    }
    float elbow=max(8.2-k.x,k.y-2.45);
    float rim=length(vec2(k.x-12.425,k.y));
    float arc=length(vec2(k.x-8.2,k.y))-1.8;
    float corner=k.x-11.01;
    float three=corner>0.?k.y-6.60:rim-6.75;
    if(shape==1||shape==2||shape==3)three=max(three,boundary+.91);
    float lane=max(elbow,boundary);
    float zone=1.-smoothstep(-.012,.012,lane);
    float spilled=1.-smoothstep(.41,.44,boundary);
    float seal=1.-smoothstep(.0,.024,abs(boundary-.22)-.176);
    float centre=length(hPaint)-centreRadius;
    vec3 paint=scheme==1?vec3(.294,.042,.032):scheme==2?vec3(.09,.091,.224):
       scheme==3?vec3(.026,.191,.116):vec3(.052,.109,.126);
    c=mix(c,paint*varnish,.67*max(max(zone,seal),1.-smoothstep(-.042,.022,centre)));
    float white=max(line(boundary,.027),line(centre,.026));
    if(boundary<.038){
      white=max(white,max(line(k.x,.026),line(three,.026)));
      white=max(white,max(line(elbow,.026),line(arc,.026)));
      if(k.x<12.425)white=max(white,line(rim-1.25,.025));
      if(k.y>2.45&&k.y<2.61&&k.x<12.84&&k.x>9.15)white=max(white,line(fract((k.x-.55)/.94)-.5,.029));
    }
    float court2=max(k.x-9.,k.y-4.5);
    if(court2<.03)c=mix(c,scheme==1?vec3(.031,.094,.127):vec3(.455,.042,.026),max(line(court2,.024),line(k.x-3.,.024))*.89);
    if(mod(courtCode,1024.)>=512.){
      // Two half-courts for evening drills. Use surveyed distances, even
      // when the main game's line painter has made a mistake.
      vec2 vCourt=abs(vec2(abs(h.x)-7.73,h.y));
      float side=max(vCourt.x-6.836,vCourt.y-4.50);
      float stripe=step(side,.031)*max(line(side,.024),max(line(vCourt.x,.019),line(vCourt.x-2.96,.019)));
      c=mix(c,vec3(.084,.173,.192),.74*stripe);
      ${practicePaint}
    }
    if(mod(courtCode,512.)>=256.){
      // A faded second half-way line with its own offset jump circle.
      float x=h.x+gameBall.z*3.86;
      float echo=max(line(x,.023),line(length(vec2(x,h.y))-1.8,.026));
      c=mix(c,vec3(.826,.727,.512),.51*echo*spilled);
    }
    // A season's screening and re-lacquering leaves warm amber over
    // the whole design. Worn paint feathering is strongest in the lanes.
    float courtTraffic=1.-smoothstep(1.61,4.6,min(length(vec2(k.x-8.2,k.y)),length(k)));
    float fade=smoothstep(.49,.886,scurf.r+.26*finish.r+.27*grain);
    float hold=1.-upkeep.z*(.029+.437*fade*(.537+.58*courtTraffic))-.131*upkeep.y;
    vec3 cream=vec3(.949,.864,.674)*(.86+.327*grain-.08*joints);
    float borderInk=max(line(boundary-.398,.038),line(boundary+.101,.017));
    c=mix(c,paint*.54,borderInk*hold);
    c=mix(c,cream,white*hold);
    // Inlaid centre medallion. The cut stencils on the varnished wood
    // fade with their backing, including where the ball rolls across them.
    if(shape==0&&centre<-.108){
      float ring=line(centre+.207,.028)+line(centre+.309,.012);
      vec2 mark=hPaint/centreRadius;
      mark=mat2(.955,-.296,.296,.955)*mark;
      vec2 diamond=abs(mark);
      float star=min(diamond.x*3.15+diamond.y,diamond.y*3.15+diamond.x);
      float point=1.-smoothstep(.669,.694,star);
      float brass=step(0.,mark.x*mark.y);
      vec3 gold=mix(cream,vec3(.694,.357,.076),brass);
      c=mix(c,paint*(.64+.187*grain),hold*.86);
      c=mix(c,gold*(.89+.234*grain),hold*point*.89);
      c=mix(c,cream,hold*min(1.,ring+line(star-.741,.012))*.801);
    }
    // Bronze post sockets for folded standards lie flush, in mirrored
    // pairs just outside the opposing badminton and volleyball sidelines.
    vec2 physical=abs(h);
    vec2 seat=vec2(min(physical.x,abs(physical.x-7.73)),physical.y-5.06);
    float radius=length(seat);
    float recess=1.-smoothstep(.046,.054,radius);
    float socket=line(radius-.039,.0026);
    float notch=line(seat.y,.0028)*step(seat.x,.017);
    vec3 cup=vec3(.318,.242,.117)*(.69+.72*grain)*(1.-.81*socket-.772*notch);
    c=mix(c,cup,recess);
    c*=1.-.48*dirt.r*soil-.083*finish.r*abrasion-.024*spilled;
    // Black rubber heel marks often occur twice in succession. A freshly
    // waxed floor is allowed old scratches under the new transparent coat.
    vec2 wearCell=h*1.41;
    vec2 id=floor(wearCell);
    vec2 heel=fract(wearCell)-.5;
    float mark=hash(id+21.53);
    float phi=mark*251.;
    heel=mat2(cos(phi),sin(phi),-sin(phi),cos(phi))*heel;
    float skid=line(heel.y-.56*heel.x*heel.x,.014)*(1.-smoothstep(.02,.23,abs(heel.x)));
    float drag=line(heel.y-.083-heel.x*.165,.006)*(1.-smoothstep(.08,.26,abs(heel.x+.061)));
    float scar=max(skid,.811*drag)*smoothstep(.58,.93,mark)*(.26+.82*courtTraffic);
    float grey=smoothstep(.534,.768,scurf.r)*(.24+.791*finish.b+.138*fade);
    c*=1.-min(.83,.938*scar*(.651*abrasion+.735*soil)+.127*grey*abrasion);
    c+=vec3(.059,.047,.03)*grey*abrasion*fade;
    // A soft floor polisher makes overlapping 29 inch paths. Its thin,
    // interrupted microgrooves stretch the high-bay reflections vertically.
    vec3 dust=tex(patina,h*vec2(.079,.378));
    float path=h.y+.109*sin(h.x*.542)+.039*sin(h.x*.297+h.y);
    float pass=abs(fract(path/.731)-.5);
    float wheel=(1.-smoothstep(.024,.094,pass))*(.33+.67*dust.b);
    float overlap=1.-smoothstep(.009,.051,abs(pass-.291));
    float polish=clamp(.268+.566*upkeep.x+.393*dust.g-.214*abrasion-.156*wheel-.232*grey*abrasion,0.,1.);
    c*=.758+.216*dust.g+.162*finish.g+.068*wheel-.046*overlap;
    float wallGap=min(18.3-k.x,13.-k.y);
    if(turned){
      // The perimeter strip belongs to the floor, even on courts with
      // a dogleg sideline, a narrow key, or a goal embedded in the wall.
      float endX=work<.5?18.3:12.425+extra+(work<1.5?3.18:work<2.5?4.494:.132);
      float along=gameBall.z*h.x;
      wallGap=min(13.-abs(h.y),min(endX-along,18.3+along));
    }
    float border=line(wallGap-.081,.004)+.75*line(wallGap-.109,.012);
    c*=1.-.24*exp(-6.*max(.0,wallGap))-.273*border;
    vec2 scratch=vec2(.021*(scurf.g-.41)+.018*(grain-.31),
       .024*(dust.b-.47)+.019*(scurf.b-.48)+.018*(board-.5)*distinct);
    vec3 glint=reflect(-v,normalize(vec3(scratch,1.)));
    float grazing=pow(1.-facing,3.);
    highlight(glint,.086-.067*polish,(.183+.126*finish.b+.241*grazing));
    // Decode the actual lit units. A round reflector and a wire-guarded
    // trough have different projected areas on the same resin finish.
    if(turned)glint.xy=gameBall.z*vec2(glint.y,-glint.x);
    bool roundBay=scheme==1||scheme==2||sweep<1.046;
    vec2 ghost=h+glint.xy*(6.37/max(.06,glint.z));
    vec2 bank=round(ghost/vec2(5.,5.25));
    vec2 ghostDelta=ghost-bank*vec2(5.,5.25);
    vec2 footprint=max(abs(ghostDelta)-(roundBay?vec2(.071):vec2(.664,.204)),0.);
    float distanceToLamp=length(ghost-h);
    float spread=.081+(.066-.048*polish)*distanceToLamp;
    float visible=step(abs(bank.x),3.)*step(abs(bank.y),2.);
    float bulb=clamp(bank.x+3.+7.*(bank.y+2.),0.,34.);
    float bit=bulb<17.?bulb:bulb-17.;
    float mask=bulb<17.?uv.x:uv.y;
    visible*=mod(floor(floor(mask+.5)*exp2(-bit)+.001),2.);
    float r2=dot(footprint,footprint)/(spread*spread);
    float wet=exp(-r2);
    float penumbra=exp(-r2*.103);
    float streak=(.668+.491*dust.g+.455*wheel-.207*overlap)*(.15+.96*polish)*(.669+.829*grain);
    streak*=max(.15,.691+.863*scurf.g+.421*scurf.r-.484*scar-.29*grey);
    spec+=vec3(.87,.864,.819)*visible*(wet*(roundBay?2.16:.719)+.146*penumbra)*(.33+1.62*grazing)*streak;
    // The glazing across the end walls is above the backboards. Its cool
    // shadow repeats at 1.611 m, including the heavier interruptions at
    // the trusses. The small lobe also serves the reduced-resolution path.
    float endWall=18.3;
    bool home=work>.5&&glint.x*gameBall.z>0.;
    if(home){
      float xHome=12.425+extra+(work<1.5?3.18:work<2.5?4.494:.132);
      float yHome=h.y+glint.y*(gameBall.z*xHome-h.x)/(abs(glint.x)>.01?glint.x:.01);
      if(!shortWing||abs(yHome)<6.01)endWall=xHome;
    }
    float dWall=(endWall-sign(glint.x)*h.x)/max(.029,abs(glint.x));
    float elevation=dWall*glint.z;
    float crossAt=abs(h.y+glint.y*dWall);
    float lightSlot=1.-smoothstep(.843,1.337,abs(elevation-5.973));
    float panels=home&&shortWing?1.-smoothstep(2.19,2.69,abs(crossAt-2.871)):
      1.-smoothstep(3.76,4.424,abs(crossAt-7.722));
    float pitch0=home&&shortWing?1.262:4.5;
    float rails=1.-.29*exp(-15.*abs(fract((crossAt-pitch0)/.8055)-.5));
    spec+=vec3(.181,.291,.371)*lightSlot*panels*rails*streak*(.239+.961*grazing);
    if(background.w>=0.&&abs(background.z)<.25){
      // The hung divider screens both the high-bays and the clerestory.
      float dx=-7.73*gameBall.z+background.z-h.x;
      float travel=dx/(abs(glint.x)>.001?glint.x:.001);
      float y=h.y+29.+glint.y*travel;
      float height=glint.z*travel;
      float hang=mix(background.x,background.y,clamp((y-18.)/18.,0.,1.));
      float cover=smoothstep(6.11-hang,6.39-hang,height)*(1.-smoothstep(6.38,6.65,height))
        *(1.-smoothstep(8.82,9.21,abs(y-27.)));
      spec*=1.-.94*cover;
      lobeGain*=1.-.86*cover;
      c*=1.-.094*exp(-.105*dx*dx)*smoothstep(.2,3.8,hang)*(1.-smoothstep(7.5,10.6,abs(h.y+2.)));
    }
    float falloff=smoothstep(.33,.979,1.-facing);
    c*=1.-.319*falloff*polish;
    // Occlusion follows the rolling ball.
    float ut=clamp((courtTime.x-.52)/3.2,0.,1.);
    vec2 delta=local.xy-vec2(gameBall.x-4.8*gameBall.z*ut*(2.-ut),gameBall.y);
    float shadow=dot(delta,delta);
    c*=1.-.697*exp(-93.*shadow)-.281*exp(-23.*shadow);
    float keyShade=1.-.973*exp(-52.*shadow);
    spec*=keyShade;lobeGain*=keyShade;
    polished=(.29+1.5*polish)*keyShade*(1.-.41*joints);
    vec2 reflection=delta-.12*v.xy/max(v.z,.06);
    float compression=dot(reflection,v.xy);
    float reflectedSize=dot(reflection,reflection)-compression*compression;
    c=mix(c,vec3(.376,.083,.017),(.103+.194*polish)*exp(-58.*reflectedSize));
  }else if(kind==65){
    // Each 16 by 8 inch concrete block has a slightly different face.
    // The top bevel catches light under the two coats of enamel. Hairline
    // faults in the lime bed are wider where the ball hits the dado.
    float h=P.z;
    vec2 p=plane/vec2(.4064,.2032);
    p.x+=.5*mod(floor(p.y),2.);
    vec2 g=fract(p)-.5;
    float seam=max(line(abs(g.x)-.5,.009),line(abs(g.y)-.5,.017));
    float lip=line(g.y+.461,.015)-line(g.y-.47,.015);
    float course=line(g.x+.482,.008)-line(g.x-.479,.006);
    float tint=hash(floor(p));
    float joint=line(abs(fract(plane.x/5.692)-.5)-.5,.00086);
    bool tall=local.y>15.97&&local.y<42.03;
    vec3 grain=tex(plaster,plane*vec2(.88,.53));
    vec3 pore=tex(ceiling,plane*1.72);
    float bump=clamp(.809-pore.g,-.151,.479);
    float dent=(grain.r-.72)*(.092+.076*abrasion);
    float baseBand=1.-smoothstep(.0,.161,abs(h-.129));
    float weather=.57+.43*smoothstep(.096,.19,h);
    float residue=soil*(.306*muck+.255*dirt.r+.235*lower+.49*baseBand*finish.g);
    float shade=tall?.22:.153;
    float body=.854+.133*tint+.194*finish.g-shade*seam-.137*lip+.092*course;
    body-=residue+.286*joint+.381*bump+.112*(1.-grain.g);
    float borderNoise=.0019*(pore.r-.78)+.004*(grain.b-.73)*upkeep.y;
    float lineAt=h+borderNoise;
    float taper=max(.0011,.64*fwidth(lineAt));
    vec3 color=mix(vec3(.137,.268,.237),vec3(.743,.715,.651),smoothstep(1.185-taper,1.185+taper,lineAt));
    color=mix(vec3(.043,.047,.045),color,smoothstep(.098-taper,.098+taper,h));
    color=mix(color,vec3(.033,.092,.101),max(line(lineAt-1.24,.027),line(lineAt-3.99,.21)));
    color=mix(color,vec3(.636,.279,.073),line(lineAt-4.39,.066));
    if(tall){
      // A section by the exit was repainted around the impact strip.
      // Pyrolytic lacquer wears away at shoulder and skirting height.
      float impact=1.-smoothstep(.013,1.396,abs(h-.773));
      float brush=tex(patina,vec2(.328*plane.x,1.341*h)).r;
      float pits=smoothstep(.442,.73,brush+.443*finish.r+.698*bump);
      float flake=smoothstep(.667,.851,brush+.693*finish.r+.062*tint);
      color=mix(color,vec3(.526,.459,.363),flake*impact*abrasion*.786);
      body-=.118*abrasion*pits*impact;
      float shadow=abs(fract((local.y-16.48)/4.16+.5)-.5)*4.16;
      float pier=exp(-max(.0,shadow-.171)*10.);
      body*=1.-.41*pier*step(18.16,abs(local.x));
      body*=1.-.236*exp(-abs(h-6.57)*2.1)*step(15.,abs(local.y-29.)+2.01);
      if(h>4.68&&abs(local.x)>18.18){
        // Diffuse light around the clerestory sills and black sliding
        // tracks. Keep a shadow under the reveal at the lower edge.
        float s=abs(local.y-29.);
        float side=(1.-smoothstep(3.84,4.441,abs(s-7.725)));
        body*=1.-.494*side*exp(-21.*abs(h-5.01));
        spec+=vec3(.046,.089,.147)*side*exp(-1.81*max(.0,abs(h-5.982)-.94));
      }
    }
    c=color*weather*max(.09,body+dent);
    c*=vec3(1.,1.-.037*upkeep.y,1.-.122*upkeep.y);
    vec3 bumped=normalize(n+.055*(finish.gbr-.5)+.182*vec3(course,course,lip)+bump*.196);
    if(h>8.5&&n.z<-.83){
      // Ribbed metal decking painted off-white. The half-distance ribs
      // return at a different slope to the flat underpan of each channel.
      float roll=abs(fract(local.x/.305)-.5);
      float rib=1.-smoothstep(.062,.134,roll);
      float returnLip=line(roll-.139,.021);
      float recess=1.-smoothstep(.021,.192,abs(fract((local.y-16.48)/4.16+.5)-.5));
      float rail=line(abs(fract(local.x/5.)-.5)-.5,.016);
      float seamY=line(abs(fract(local.y/2.08)-.5)-.5,.003);
      c=vec3(.804,.789,.742)*(.893+.161*finish.b-.215*rib+.136*returnLip-.253*recess-.319*rail-.156*seamY);
    }
    float enamel=.116+.225*step(h,1.27);
    highlight(reflect(-v,bumped),.147,enamel*(1.-.755*seam)*(1.-.414*muck));
  }else if(kind==66){
    // The panel print and the valve are fixed to the material, so the
    // grain, double piping and rubber insert all rotate with the cover.
    float ut=clamp((courtTime.x-.52)/3.2,0.,1.);
    float spin=40.*gameBall.z*ut*(2.-ut);
    vec3 panelDir=n;
    panelDir.xz=mat2(cos(spin),-sin(spin),sin(spin),cos(spin))*n.xz;
    panelDir=vec3(-panelDir.y,panelDir.x,panelDir.z);
    float join=min(min(abs(panelDir.x),abs(panelDir.z)),abs(abs(panelDir.y)-.35-.326*panelDir.x*panelDir.x));
    float rubber=line(join,.022);
    float border=line(join-.043,.009);
    vec2 ballUV=panelDir.yz+panelDir.x*vec2(.258,.213);
    vec3 mottling=tex(patina,ballUV*.346+.31);
    vec3 grain=tex(ceiling,ballUV*1.53);
    // Stagger the mould marks in the pebble. Use their average profile
    // where the angular width of a single pit falls beneath one pixel.
    vec2 bumps=ballUV*61.;
    bumps.x+=.5*mod(floor(bumps.y),2.);
    float pit=1.-smoothstep(.279,.496,length(fract(bumps)-.5));
    float stipple=mix(pit,.487,smoothstep(.33,1.66,length(fwidth(ballUV))*61.));
    float valve=1.-smoothstep(.038,.061,length(panelDir-vec3(.864,-.46,-.212)));
    float seat=1.-smoothstep(.038,.069,abs(panelDir.z));
    float fade=smoothstep(.199,.816,mottling.r+.154*mottling.b);
    float lightSide=.118+.264*smoothstep(-1.,-.234,n.z)+.724*smoothstep(-.47,.924,n.z);
    vec3 leather=mix(vec3(.422,.064,.012),vec3(.544,.113,.036),mottling.g);
    leather+=vec3(.081,.039,.013)*fade*abrasion;
    c=mix(leather,vec3(.028,.014,.007),max(valve,rubber));
    c*=lightSide*(.612+.27*stipple+.216*grain.g+.215*mottling.g-.149*abrasion*mottling.r+.146*border-.074*seat);
    vec3 ray=reflect(-v,normalize(n+.063*(grain-.71)));
    highlight(ray,.168,.261*(1.-.782*rubber));
    spec+=vec3(.047,.031,.023)*pow(1.-facing,3.)*lightSide;
  }else if(kind==67){
    // Twelve-inch vinyl composition tile, quarter-turned at installation.
    // The intake floor carries a chain of three diamond inlays every 8ft,
    // the return gets alternating three-foot squares up to the tiled turn.
    float d=abs(uv.y)-abs(uv.x);
    vec2 aisle=uv.y<0.?local.xy:local.yx;
    vec2 p=vec2(uv.x,aisle.x)/.3048+vec2(.5,.0);
    vec2 cell=floor(p);
    vec2 g=abs(fract(p)-.5);
    float seam=max(line(g.x-.5,.0029),line(g.y-.5,.0029));
    float lip=line(g.x-.482,.005)-line(g.y-.476,.006);
    float batch=hash(cell);
    float edgeLight=1.-smoothstep(.032,.164,d);
    float accent=1.-smoothstep(.148,.157,abs(abs(uv.x)-.9144));
    float stripe=line(abs(uv.x)-1.128,.014);
    float diamond=abs(mod(p.x-.5+.5,1.)-.5)+abs(mod(p.y+3.5,8.)-4.);
    float stone=(1.-smoothstep(.438,.468,diamond))*step(abs(p.x-.5),1.49);
    float outline=max(accent,max(stripe,stone))
      *smoothstep(.086,.311,d);
    vec3 ivory=vec3(.562,.584,.528);
    vec3 color=vec3(.113,.212,.211);
    vec3 marble=mix(ivory,color,outline);
    if(local.y>42.&&local.y<49.741){
      float checker=mod(floor((p.x+1.)/3.)+floor(p.y/3.),2.);
      marble=mix(vec3(.611,.599,.523),vec3(.234,.289,.268),checker);
    }
    if(batch<.033*abrasion)marble=mix(marble,vec3(.687,.667,.546),.46);
    vec3 flake=tex(ceiling,plane*1.72);
    vec2 meander=mix(plane,plane.yx,mod(cell.x+cell.y,2.));
    vec3 fibre=tex(wear,meander*vec2(.57,3.719));
    float speckle=.728+.421*flake.g+.283*(fibre.g-.373);
    // Condensation collects along the cooler wall and under the tall
    // window. Walked areas take irregular drag prints from the edge.
    vec2 washUV=mat2(.821,-.565,.565,.821)*plane*vec2(.147,.401);
    vec3 mopWater=tex(wear,washUV+.074*(finish.gb-.5));
    float flow=smoothstep(.073,.728,mopWater.r+.217*mopWater.b);
    float sides=exp(-max(.0,d)*2.1);
    float drips=1.-smoothstep(.237,1.17,abs(local.y-15.67));
    drips*=1.-smoothstep(1.46,2.1,abs(abs(local.x)-4.54));
    float leak=1.-smoothstep(.41,1.61,length(vec2(abs(local.x)-9.32,local.y-50.12)));
    float residue=(.246*muck+.233*dirt.r)*(.381+.718*flow);
    float grime=soil*(residue+.281*sides+.197*(drips+leak)*flow);
    float scuff=smoothstep(.504,.802,finish.r+.377*dirt.r+.263*mopWater.r)*abrasion;
    float base=.759+.096*batch+.141*finish.b-.336*seam+.114*lip-grime-.236*scuff;
    c=marble*base*speckle;
    c*=vec3(1.,1.-.048*upkeep.y,1.-.178*upkeep.y);
    c*=1.-.243*exp(-max(.0,d)*8.)-.254*edgeLight;
    // The skim of wax sags slightly between joints and picks up a
    // different amount of light along each sweep of the polishing pad.
    float route=uv.x+.053*sin(aisle.x*.839)+.087*sin(aisle.x*.342);
    float stripePos=abs(fract(route/.619)-.5);
    float mop=(1.-smoothstep(.041,.183,stripePos))*(.32+.69*finish.g);
    c*=1.+.046*mop-.039*smoothstep(.35,.5,stripePos);
    float shine=.274+.714*upkeep.x+.211*finish.b-.164*abrasion;
    vec2 slope=.034*(finish.bg-.5)+.028*(fibre.rg-.349);
    slope+=.045*(fract(p)-.5)*(.533+.684*batch);
    vec3 glint=reflect(-v,normalize(vec3(slope,1.)));
    float spread=.032+.094*max(0.,1.-shine)+.067*scuff+.019*mop;
    float sheen=(.982+1.141*shine+1.29*pow(1.-facing,3.));
    highlight(glint,spread,sheen*(1.-.287*mop-.634*seam-.381*grime));
    polished=clamp(.24+1.21*shine-.19*mop-.38*grime,0.,1.44)*(1.-.6*seam);
  ${doorShader}
  }
  if(kind==135){
    // Three tubes viewed through a prismatic diffuser with end clips and
    // protective wire guards. The inactive banks retain their ribbing.
    float inner=abs(fract(uv.y*3.)-.5);
    float bulb=1.-smoothstep(.216,.506,inner);
    float frame=max(line(box.x-.479,.021),line(box.y-.464,.036));
    float guard=line(abs(fract(uv.x*9.)-.5)-.5,.018);
    float gasket=1.-smoothstep(.017,.117,edge(.5-box));
    float bright=.52+.672*bulb+.193*tex(diffuser,uv).g;
    c=vec3(bright*(1.-.74*gasket-.181*guard)*(1.-.817*frame));
  }else if(kind==136){
    ${awardFinish}
  }else if(kind==137){
    // A sliding plate overlaps its neighbour by half an inch. The
    // cabinets were never fitted with the heavy wired glass of the gym.
    vec3 r=reflect(-v,normalize(n+.004*(finish.gbr-.5)));
    float film=soil*(.092+.316*finish.r+.129*dirt.r);
    float border=1.-smoothstep(.001,.018,edge(.5-box));
    float sweep=pow(1.-facing,3.);
    vec3 glare=sheen(r,.047+.077*film);
    // The paint stripe opposite is reflected in the glass. A broad
    // transition models light scattered by the two uncoated surfaces.
    float track=P.z+3.74*r.z/max(.286,facing);
    float darkStripe=1.-smoothstep(.004,.043,abs(track-1.314));
    float high=smoothstep(1.113,1.201,track);
    float apron=mix(high,.34,smoothstep(2.671,2.786,track));
    float mat=1.-smoothstep(-.058,.09,track);
    vec3 colour=mix(vec3(.073,.171,.144),vec3(.504,.480,.421),apron);
    colour=mix(colour,vec3(.247,.246,.211),mat);
    colour*=1.-.746*darkStripe;
    float washed=tex(wear,vec2(plane.x*3.13,P.z*.438)).g;
    film*=.486+1.072*washed;
    float glint=1.-smoothstep(.003,.051,abs(track-2.773));
    vec3 plexi=colour*(.651+.437*min(1.12,L.g))+.032*glint;
    float blend=.068+film+.464*sweep+.314*border+.437*glare.g;
    outColor=vec4((plexi+1.062*glare)*(1.-.944*blackout),clamp(blend,.047,.873));
    return;
  }else if(kind==139){
    if(uv.y>=-.5){
      // Narrow braided cord casts less than one pixel in most views.
      // Integrate the cord coverage at distance, even at grazing angles.
      vec2 pitch=max(fwidth(uv),vec2(.0001));
      vec2 rim=abs(fract(uv+.5)-.5);
      vec2 width=vec2(.018,.021);
      vec2 edge1=max(-.5*pitch,-width-rim);
      vec2 edge2=min(.5*pitch,width-rim);
      vec2 knot=clamp((edge2-edge1)/pitch,0.,1.);
      knot=mix(knot,2.*width,smoothstep(.417,1.129,pitch));
      float coverage=knot.x+knot.y-knot.x*knot.y;
      float fray=1.-smoothstep(.028,.063+min(.12,.28*length(pitch)),length(rim));
      coverage=max(coverage,fray*(1.-smoothstep(.14,.41,length(pitch))));
      float light=.074+.073*finish.g+.059*upkeep.y;
      outColor=vec4(vec3(light,light*.98,light*.92)*hum*(1.-.98*blackout),coverage*.96);
      return;
    }
    if(uv.y<-4.5){
      ${baizeFinish}
    }else if(uv.y<-2.5){
      // Worn towelling, short loops flattened along the woven edge.
      float u=uv.x,t=-uv.y-3.;
      float nap=tex(carpet,vec2(u*2.7,t*4.2)).g;
      float wear=tex(ceiling,vec2(u*4.1,t*9.7)).r;
      float seam=line(t-.917,.006)+line(t-.058,.007)+line(abs(u-.5)-.482,.009);
      float woven=line(t-.894,.016)+line(t-.861,.008)+line(t-.181,.006);
      float plush=.54+nap*.87+.269*wear+.116*finish.b-.336*seam-.162*soil;
      c=vec3(plush);
      float glow=min(1.,woven)*(.751+.476*nap)*smoothstep(.0,.062,L.g+L.r);
      spec+=vec3(.49,.421,.267)*glow;
    }else{
    // Soft PVC lower apron, lapped and welded at the vertical joins.
    float height=-1.-uv.y;
    float seam=abs(fract(uv.x/1.228+.5)-.5);
    float weld=line(seam-.009,.003)+line(seam-.017,.003);
    float tension=sin(uv.x*17.53+sin(height*6.11))*.029+.017*sin(plane.y*38.44+uv.x*1.14);
    float mark=exp(-19.*abs(height-.118))*(.63*finish.r+.461*dirt.r);
    float streak=(.68*soil+.32*upkeep.z)*mark;
    float crease=line(height-.02,.0015)+line(height-.973,.0023)+line(height-.989,.0017);
    c=vec3(.817+.248*finish.b+tension-.288*weld-.271*crease-.361*streak-.124*soil);
    c*=.614+.386*smoothstep(0.,.135,height);
    c+=vec3(.293,.327,.257)*(.16+.584*soil)*mark;
    vec3 pearl=reflect(-v,normalize(n+.027*(finish.gbr-.5)+vec3(0.,.21*tension,.162*tension)));
    highlight(pearl,.153+.095*streak,.406);
    spec+=vec3(.071,.077,.081)*pow(1.-facing,3.)*(.468+.576*finish.b);
    }
  }else if(kind==138){
    // Laminated ash plinth sections. The two lifting slots are on the
    // narrow ends. Dovetails, heel wear and fasteners belong to each lift.
    vec2 p=vec2(fract(uv.x),uv.y);
    vec3 timber=tex(wear,vec2((local.x+local.y)*.199,P.z*4.218));
    float stripe=smoothstep(.032,.086,min(uv.y,1.-uv.y));
    float seam=line(uv.y,.009)+line(uv.y-1.,.009);
    float ends=smoothstep(.433,.491,abs(p.x-.5));
    float interlock=step(.51,fract(uv.y*4.));
    float join=ends*interlock;
    float gain=.713+.691*timber.r+.131*finish.g-.461*seam-.113*(1.-stripe)-.176*join;
    c=vec3(max(.08,gain))*(1.-.206*soil-.322*muck);
    spec+=vec3(.084,.062,.047)*line(uv.y-.968,.012)*(.612+.481*timber.g);
    if(uv.x<1.005){
      vec2 s=vec2(abs(abs(p.x-.5)-.227),abs(p.y-.476)*.306);
      s.x=max(.0,s.x-.054);
      float edgeDist=length(s);
      float opening=1.-smoothstep(.031,.039,edgeDist);
      float returnLip=line(edgeDist-.041,.004);
      c*=1.-.934*opening-.17*returnLip;
      c+=vec3(.42,.287,.113)*returnLip*(.468+.421*sign(uv.y-.476));
      vec2 fast=vec2(abs(p.x-.5)-.444,(abs(p.y-.5)-.316)*.312);
      float steel=1.-smoothstep(.006,.011,length(fast));
      c=mix(c,vec3(.273,.329,.367),steel);
      spec+=vec3(.139,.177,.196)*steel;
    }
    highlight(reflect(-v,normalize(n+.024*(timber.gbr-.5))),.137,.234*gain);
  }else if(kind==69){
    // A folded margin bends the reflection of the opposite lockers. Six
    // rolled pressings at each end of the door catch the lamps along the
    // convex top. Their narrow air gaps look into the dark sheet below.
    vec2 p=uv-.5;
    float edgeDist=edge(vec2(.5-box.x,(.5-box.y)*4.5));
    float lip=.187*line(edgeDist-.015,.006)-.281*line(edgeDist-.025,.005);
    float band=(abs(p.y)-.333)*51.;
    float row=fract(band*sign(p.y)+.5);
    float end=clamp((abs(p.x)-.185)/.083,.0,1.);
    float curl=end*end;
    float visible=1.-smoothstep(.221,.948,fwidth(band));
    float blade=(1.-smoothstep(.231,.264,abs(p.x)))*(1.-smoothstep(2.94,3.012,abs(band)));
    float throat=line(row-.253,.073);
    float slope=(1.-smoothstep(.237,.779,row))*(1.-curl)*smoothstep(.139,.264,row);
    float press=(.59*line(row-.389,.06)-.766*throat+.086*slope);
    float louver=blade*visible;
    float edgeLight=exp(-edgeDist*118.);
    float chalk=upkeep.y*(.134+.18*finish.r);
    float rash=smoothstep(.71,.91,finish.r+.612*finish.g)*abrasion;
    float dirtiness=soil*(.263*muck+.173*dirt.r+.235*lower);
    c=vec3(.959+.153*(finish.g-.5)+lip-chalk-dirtiness+.202*edgeLight);
    c*=.632+.373*smoothstep(.06,.573,P.z);
    c*=1.+blade*mix(-.058,press,visible);
    c+=vec3(.42,.264,.157)*rash*(.43+.547*edgeLight);
    float reflectEdge=sign(p.x)*exp(-(.5-abs(p.x))*47.);
    vec3 bend=vec3(-n.y,n.x,0.)*(.053*reflectEdge+.211*sign(p.x)*curl*slope*louver);
    bend.z+=.411*slope*louver;
    float warp=.012+.019*abrasion;
    vec3 r=reflect(-v,normalize(n+bend+warp*(finish.gbr-.5)));
    float gloss=(1.-.749*chalk-.53*dirtiness)*(1.-.92*throat*louver);
    highlight(r,.071+.047*finish.g+.051*chalk,(.35+.37*edgeLight+.578*slope*louver)*gloss);
    // Opposite folded door, masonry band and vinyl stripe. The actual
    // fluorescent return is evaluated with the nearest room lamps above.
    float toward=max(.139,dot(r.xy,n.xy));
    float across=P.z+2.914*r.z/toward;
    float ceilingLight=smoothstep(1.868,2.214,across);
    float mapSlot=exp(-19.*abs(across-1.11));
    float skirt=exp(-14.*abs(across-.104));
    float floorLight=1.-smoothstep(-.18,.05,across);
    float cap=exp(-18.*abs(across-1.955));
    float shine=pow(1.-facing,2.);
    float lampLevel=min(1.,dot(L,vec3(3.12,3.81,3.473)));
    float returnBand=1.+1.47*ceilingLight+1.764*floorLight-.71*mapSlot-.881*skirt-.698*cap;
    float ridge=exp(-13.*abs(1.-row-.576))*louver;
    float rim=(.316+.684*shine)*(1.-.52*edgeLight);
    spec+=vec3(.057,.061,.057)*(.62+.524*r.z)*returnBand*gloss*rim*lampLevel;
    spec+=vec3(.067,.067,.059)*(.171*edgeLight+ridge+.171*shine)*lampLevel;
  }else if(kind==134){
    // Scalloped black dial, nickel return, spindle and paired index.
    vec2 dial=uv*2.-1.;
    float radius=length(dial);
    if(radius>1.)discard;
    float marker=line(dial.x,.072)*step(.614,dial.y);
    float tick=abs(fract(atan(dial.x,dial.y+.00001)*6.3662)-.5);
    float bezel=smoothstep(.73,.806,radius)*(1.-smoothstep(.856,.954,radius));
    float count=line(radius-.584,.096)*line(tick-.443,.084);
    float hub=1.-smoothstep(.134,.226,radius);
    c=vec3(.021+.588*bezel+.784*marker+.677*count+.116*hub);
    spec=vec3(.117,.115,.111)*bezel*max(.0,dial.y);
  }else if(kind==414){
    // A drawn-metal lock pocket with a rounded rectangular rolled
    // lip. The dark recess has its own soft reflection below the grip.
    vec2 p=abs(uv*2.-1.);
    vec2 corner=max(vec2(0.),(p-vec2(.615,.788))*vec2(.548,1.));
    float d=length(corner)+min(max((p.x-.615)*.548,p.y-.788),0.);
    if(d>.214)discard;
    float rim=1.-smoothstep(.0,.052,abs(d-.137));
    float ridge=line(d-.168,.008);
    float bevel=smoothstep(.017,.136,d);
    float top=.473+.321*uv.y;
    float slot=exp(-36.*abs(uv.y-.378));
    c=vec3(.028+.027*p.x+.063*(1.-uv.y)+bevel*top+.417*rim+.213*ridge-.037*slot);
    c*=1.-.119*finish.r-.391*muck;
    vec3 normal=normalize(n+vec3(-n.y,n.x,0.)*sign(uv.x-.5)*corner.x*3.1+vec3(0.,0.,corner.y*sign(uv.y-.5)*2.1));
    highlight(reflect(-v,normal),.089,.914*bevel);
    spec+=vec3(.127,.131,.127)*rim*(.441+.56*uv.y);

  }else if(kind==406){
    // Vinyl stretched over a soft pad. Heat-sealed edge piping and
    // inward creases follow the corners of the actual upholstery.
    vec2 side=.5-box;
    float fold=edge(side*vec2(.65,1.843));
    float faceShape=smoothstep(.002,.047,fold);
    float tight=line(fold-.016,.0024)+line(fold-.021,.001);
    float turn=abs(fract(P.z*5.19+finish.g*.12)-.5);
    float strain=sin(21.*uv.y+1.872*uv.x)*exp(-14.*side.x);
    float lap=exp(-19.*fold);
    float puff=.384*sin(uv.y*7.7+uv.x*3.93+1.12*plane.x);
    float wrinkle=.441*strain+.79*lap*(turn-.24)+.159*puff;
    float dust=soil*(.367*dirt.r+.213*finish.r+.517*lower);
    vec3 grain=tex(ceiling,plane*vec2(1.71,1.34));
    float bruise=smoothstep(.622,.78,.316*finish.r+.589*grain.g+.161*dirt.g);
    c=vec3(.692+.292*faceShape+.151*finish.b-.413*tight+.18*wrinkle-dust-.269*bruise*abrasion);
    float chalk=abrasion*smoothstep(.551,.778,finish.r+.255*finish.b);
    c+=vec3(.617,.474,.317)*chalk*lap;
    vec3 ripple=n+.052*(finish.bgr-.5)+.22*vec3(wrinkle,wrinkle,-lap*(turn-.27));
    vec3 ray=reflect(-v,normalize(ripple));
    float wax=(1.-.436*bruise)*(.761+.451*faceShape);
    highlight(ray,.089+.047*grain.r,.914*wax);
    float overhead=exp(-19.*abs(ray.z-.327));
    float glow=exp(-17.*abs(ray.z+.026));
    spec+=vec3(.039,.032,.031)*(overhead+.343*glow)*(.773+.719*wrinkle)*wax;
    spec+=vec3(.039,.039,.037)*(.67+.452*ray.z)*wax*pow(1.-facing,2.);
  }else if(kind==407){
    // Lacquered pitch pine tonguing on older rebound walls. A repaired
    // length has the same joints but a distinct degree of yellowing.
    vec2 p=plane/vec2(.089,3.54);
    float plank=floor(p.x),tone=hash(vec2(plank,13.218));
    float tongue=abs(fract(p.x)-.5);
    float gap=line(tongue-.48,.02);
    float arris=line(tongue-.433,.012);
    vec3 grain=tex(wear,vec2(p.x*.219+tone,p.y*1.02));
    float scar=smoothstep(.392,.733,finish.r)*abrasion;
    c=vec3(.547+.374*tone+.754*grain.r-.416*gap+.221*arris-.417*muck+.18*scar);
    c*=vec3(1.,.823+.173*tone,.759+.267*tone);
    vec3 ray=reflect(-v,normalize(n+.063*(grain-.31)+.145*vec3(0.,gap,0.)));
    highlight(ray,.144+.067*upkeep.y,.191+.211*arris);
  }else if(kind==408){
    // Obscure rolled glass with a blue-black exterior behind it. The
    // reflected side of each rib picks up the upper row of roof lights.
    vec3 roll=tex(diffuser,vec2(uv.x*2.7,uv.y*.911));
    float lip=1.-smoothstep(.0,.072,edge(.5-box));
    float cold=.72+.189*uv.y+.177*finish.b+.22*roll.g-.347*lip;
    float sill=exp(-31.*uv.y)*(.74+.871*finish.r);
    float stain=smoothstep(.39,.91,dirt.r+.71*finish.r)*soil;
    float runoff=tex(patina,vec2(plane.x*3.082,plane.y*.431)).g;
    float soilMark=min(.79,.19*sill+.437*muck+.336*stain+.302*soil*runoff);
    c=vec3(max(.182,cold*(1.-soilMark)))+soilMark*vec3(.113,.084,.048);
    vec3 ray=reflect(-v,normalize(n+.037*(roll.gbr-.511)));
    float streak=line(abs(fract(uv.x*41.)-.5)-.5,.042);
    float bar=line(abs(fract((local.y+ray.y*6.79)/5.25+.5)-.5),.029);
    float back=exp(-1.73*abs(P.z+ray.z*6.79-6.37));
    spec+=vec3(.066,.077,.081)*back*(.431+bar*.761);
    spec+=vec3(.017,.032,.036)*(streak+.718*roll.b);
    highlight(ray,.179,.561);
  }else if(kind==410){
    // Galvanised fixing strip with a central crease and slotted screws.
    float p=abs(fract(plane.x/.307)-.5);
    float head=1.-smoothstep(.009,.013,length(vec2(p*.187,(uv.y-.5)*.064)));
    float scratch=line(abs(uv.y-.52)-.327,.037);
    c=vec3(.72+.22*finish.g+.247*head-.359*scratch);
    c*=1.-.81*head*line(uv.y-.521,.052);
    highlight(reflect(-v,n),.106,.379+.43*head);
  }else if(kind==409){
    // Rolled galvanised duct, with a folded spiral seam and brighter
    // underside from the maple floor. The collars remain independent.
    float p=P.x/.316+uv.x;
    float seam=abs(fract(p)-.5);
    float curl=line(seam-.493,.011)-.51*line(seam-.45,.017);
    float stain=.415*muck+.074*finish.b+.179*soil*dirt.r;
    vec3 sheet=tex(patina,vec2(P.x*.322,uv.x*1.711));
    c=vec3(.661+.159*sheet.g+.119*abs(n.y)-.326*curl-stain);
    c*=vec3(1.,.98,.959)*(.791-.197*n.z);
    highlight(reflect(-v,normalize(n+.027*(sheet-.51))),.169,.451);
    spec+=vec3(.046,.044,.042)*(.721+.317*n.z)*pow(1.-facing,3.);
  }else if(kind==411){
    vec2 p=uv-.5;
    float seam=edge(.5-box);
    float band=line(seam-.048,.014)+line(seam-.084,.004);
    vec2 arms=vec2(p.x,(p.y-.024)*1.478);
    float crossMark=min(2.83*abs(arms.x)+abs(arms.y),2.83*abs(arms.y)+abs(arms.x));
    float star=1.-smoothstep(.187,.218,crossMark);
    float emblem=line(length(arms)-.241,.013);
    float wrinkles=.079*sin(uv.x*19.241+local.x)+.051*sin(uv.x*36.82+uv.y);
    float nap=tex(carpet,plane*1.17).r;
    float dusty=.441*soil*muck+.281*soil*finish.r;
    c=vec3(.678+.711*nap+wrinkles-dusty+.092*uv.y);
    c*=1.-.441*upkeep.y*lower;
    float thread=clamp(band+star+emblem,0.,1.);
    spec+=thread*vec3(.227,.159,.059)*(.851+.521*nap-.197*finish.r);
  }else if(kind==402||kind==403){
    // Sanded maple nose, repeated steel bolts and grooves in the
    // board ends. A rubbed edge catches a narrow strip of reflected light.
    vec2 grainAt=vec2(local.x*.217,(P.z+local.y)*4.7);
    vec3 grain=tex(wear,grainAt);
    float d=abs(fract(local.x/1.125)-.5);
    float end=line(d-.494,.004);
    float lip=line(abs(fract(P.z/.325)-.5)-.389,.023);
    float fast=line(d-.29,.011)*line(fract(P.z/.325)-.046,.043);
    float bleed=smoothstep(.467,.913,finish.g+.811*grain.r);
    float marks=fast+.184*end;
    c=vec3(.621+.87*grain.r+.152*finish.b+.091*lip+.13*abrasion*bleed-.29*muck);
    c*=1.-.73*marks;
    c*=vec3(1.,.959-.112*upkeep.y,.93-.17*upkeep.y);
    vec3 ray=reflect(-v,normalize(n+.027*(grain-.31)));
    highlight(ray,.101+.081*finish.g,.243+.212*lip);
    spec+=vec3(.083,.071,.053)*pow(1.-facing,3.)*max(.0,n.z);
  }else if(kind==404){
    float tooth=.797+.242*finish.g+.134*finish.b;
    c=vec3(tooth*(.739+.346*n.z)*(1.-.316*muck-.35*lower));
    vec3 ray=reflect(-v,n);
    float cap=1.-smoothstep(.0,.043,edge(.5-box));
    highlight(ray,.122,.266+.129*cap);
    spec+=vec3(.043,.047,.049)*(.451+.477*ray.z)*pow(1.-facing,2.);
  }else if(kind==405){
    // Lit and dead bulbs under ribbed red glass. Fade to the average
    // filament area before a whole cell fits inside a sensor sample.
    vec2 grid=uv*vec2(5.,7.);
    vec2 cell=floor(grid);
    float r=length(fract(grid)-.5);
    float coverage=max(fwidth(grid.x),fwidth(grid.y));
    float dotFill=1.-smoothstep(.261,.416,r);
    dotFill=mix(dotFill,.374,smoothstep(.193,.956,coverage));
    int mask=int(mix(L.r,L.g,step(5.38,courtTime.x))+.5);
    // A sticking seconds relay counts twice. All cartridges light
    // together for a bench test, then the original time returns.
    float fault=courtTime.y;
    if(fault>=1.14&&fault<3.53&&L.r!=L.g)mask=fault<2.14?int(L.g+.5):109;
    if(fault>=3.53&&fault<4.19)mask=fault<3.91?127:0;
    int bit=0;
    if(cell.y==6.)bit=1;
    if(cell.y==3.)bit=64;
    if(cell.y==0.)bit=8;
    if(cell.x==0.)bit|=(cell.y<=3.?16:0)|(cell.y>=3.?32:0);
    if(cell.x==4.)bit|=(cell.y<=3.?4:0)|(cell.y>=3.?2:0);
    float lit=(mask&bit)!=0?1.:0.;
    vec3 lens=vec3(.082,.039,.013);
    if(L.b>.5){
      float radius=length(uv-.5);
      if(radius>.5)discard;
      lit=step(1.5,L.b);
      dotFill=1.-smoothstep(.339,.466,radius);
      lens*=.673+.614*uv.y;
    }
    float glow=dotFill*lit;
    c=vec3(.008,.006,.003)+lens*dotFill+vec3(3.41,.331,.023)*glow;
    c+=vec3(.191,.024,.004)*lit;
    irradiance=vec3(1.);
  }else if(kind==413){
    // An electric secondary dial with a black pair and a red sweep.
    // Both clocks are still fixed at 11:47, even on a long route.
    vec2 p=uv*2.-1.;
    float r=length(p);
    bool rectangular=L.b<0.;
    if(!rectangular&&r>1.)discard;
    irradiance.b=abs(L.b);
    float radius=rectangular?max(abs(p.x),abs(p.y)):r;
    float angle=atan(p.x,p.y+.00001)*9.5492966;
    float minuteMark=line(fract(angle+.5)-.5,.063)*smoothstep(.849,.867,r);
    float hourMark=line(fract(angle*.2+.5)-.5,.031)*smoothstep(.793,.826,r);
    float marks=max(minuteMark,hourMark)*(1.-smoothstep(.929,.966,r));
    vec2 hour=vec2(-.1132,.9935),minute=vec2(-.978148,.207911);
    float hr=line(dot(p,vec2(hour.y,-hour.x)),.031)*step(abs(dot(p,hour)-.195),.336);
    float minHand=line(dot(p,vec2(minute.y,-minute.x)),.022)*step(abs(dot(p,minute)-.36),.486);
    float motion=seconds*.997;
    float tick=floor(motion)+smoothstep(.011,.097,fract(motion));
    float pulse=.078*sin(fract(motion)*33.)*exp(-fract(motion)*7.);
    float sweep=-.10471975*(tick+pulse);
    vec2 red=vec2(sin(sweep),cos(sweep));
    float secs=line(dot(p,vec2(red.y,-red.x)),.011)*step(abs(dot(p,red)-.323),.599);
    float hub=1.-smoothstep(.041,.062,r);
    float ivory=1.-.514*exp(-19.*abs(1.-radius))-.197*muck;
    c=vec3(ivory*(1.-.961*max(max(hr,minHand),marks)));
    c=mix(c,vec3(.439,.034,.014),max(hub,secs));
    vec3 glass=reflect(-v,normalize(n+vec3(p.x*.081,0.,p.y*.081)));
    highlight(glass,.063,.366);
    spec+=vec3(.031,.039,.037)*(.47+.523*glass.z);
  }else if(kind==415){
    // Mineral-fibre drop-in tiles. Staining is independent of the age
    // of the T-grid, so a recently maintained school can still be old.
    vec2 shape=vec2(1.2,.6);
    vec2 g=fract(local.xy/shape);
    float rim=edge((.5-abs(g-.5))*shape);
    float tag=hash(floor(local.xy/shape));
    vec3 fibre=tex(ceiling,local.xy/1.76);
    float curl=exp(-116.*abs(rim-.014));
    float stains=soil*(.52*finish.r+.23*muck+.246*dirt.r);
    float tone=.933+.089*tag+.119*finish.b-.061*upkeep.y;
    c=(vec3(.923,.929,.904)+1.081*(fibre-.817))*tone;
    c*=1.-.49*curl-.522*stains-.188*line(rim-.03,.004);
    c*=vec3(1.,1.-.047*upkeep.y,1.-.131*upkeep.y);
  }else if(kind==416){
    float edgeDist=edge(.5-box);
    float blade=abs(fract(edgeDist*10.4)-.5);
    float returnBand=1.-smoothstep(.11,.29,blade);
    float grill=line(abs(fract(uv.x*31.)-.5)-.5,.043);
    float middle=smoothstep(.311,.324,edgeDist);
    float shadow=exp(-abs(fract(edgeDist*10.4)-.289)*12.);
    c=vec3(.514+.31*returnBand-.38*shadow-.29*muck);
    c=mix(c,vec3(.267+.424*grill),middle);
    highlight(reflect(-v,n),.186,.104);
  }else if(kind==400){
    // Fluted ballast fins, baked enamel and a spun, rolled reveal.
    float shell=step(6.649,P.z);
    float ribs=sin(uv.x*125.66);
    float tooth=.741+.159*ribs;
    float seam=line(P.z-6.548,.006)+line(P.z-6.678,.007);
    c=vec3((1.-.487*seam)*mix(1.,tooth,shell)*(.91+.183*finish.b));
    vec3 ray=reflect(-v,n);
    float whiteEdge=pow(1.-facing,3.);
    spec+=vec3(.131,.122,.11)*whiteEdge;
    highlight(ray,.193,.162);
  }else if(kind==401){
    vec2 p=uv*2.-1.;
    float r=length(p);
    if(r>1.)discard;
    float slots=line(r-.897,.022)+line(r-.828,.009);
    float back=1.-smoothstep(.791,.971,r);
    float core=1.-smoothstep(.104,.66,r);
    float clip=line(min(abs(p.x),abs(p.y)),.039)*step(.772,r);
    c=vec3((.123+.883*back+.894*core-.267*slots)*(1.-.759*clip));
    if(L.r<.14)c*=vec3(1.,.876,.782)*(.663+.596*finish.g)+.331*line(r-.226,.017);
  }else if(kind==417){
    // Sixteen pressed channels per metre. The slots in the grille and
    // flutes on the fascia meet at the seam in the enamel.
    bool grille=n.z>.8;
    float pitch=grille?158.:54.;
    float u=uv.x*pitch,phase=fract(u)-.5;
    float gain=1.-smoothstep(.172,.992,fwidth(u));
    float seam=abs(phase);
    float slot=(1.-smoothstep(.167,.331,seam))*smoothstep(.022,.067,.5-box.y);
    float rib=1.-smoothstep(.287,.425,seam);
    float side=exp(-19.*abs(seam-.337));
    float wipe=1.-.161*soil-.207*muck-.084*upkeep.y;
    float paint=grille?1.-.937*slot:.762+.274*rib+.14*side*sign(phase);
    c=vec3(mix(grille?.604:.913,paint,gain)*wipe);
    c*=1.-.61*exp(-16.*uv.y);
    vec3 ray=reflect(-v,normalize(n+vec3(.619*side*sign(phase)*gain,0.,0.)));
    highlight(ray,.124,.091+.394*side*gain);
    if(P.z<.05){
      // Reduce the two frequencies separately as the camera passes the
      // mat. Foreshortening can hide one axis before the other.
      vec2 spacing=local.xy/.034;
      vec2 face=1.-smoothstep(vec2(.234),vec2(.401),abs(fract(spacing)-.5));
      vec2 area=mix(face,vec2(.635),smoothstep(vec2(.167),vec2(.736),fwidth(spacing)));
      c=vec3(.189+.776*area.x*area.y+.188*finish.g);
      highlight(reflect(-v,n),.192,.076);
    }
  }else if(kind==418){
    // Photocopied grids and lines are integrated into a single sheet.
    // The pinned heading has real glyphs. The smallest rows resolve into
    // coarse grey bands once they fall below the camera's resolution.
    float index=hash(vec2(floor(.5*uv.x+.122),75.));
    vec2 fly=vec2(mod(uv.x,2.),uv.y);
    float column=fly.x*6.;
    float row=uv.y*25.+index;
    float text=line(fract(row)-.5,.161);
    float chart=line(fract(uv.y*10.)-.5,.033)+line(fract(column)-.5,.024);
    float field=smoothstep(.047,.063,fly.x)*(1.-smoothstep(.826,.927,fly.x));
    field*=smoothstep(.063,.086,uv.y)*(1.-smoothstep(.547,.613,uv.y));
    float printInk=mix(text,chart,step(.531,index))*field;
    float linework=field*mix(printInk,.218,smoothstep(.263,1.08,fwidth(row)));
    float rule=line(uv.y-.913,.008)+line(uv.y-.751,.004);
    float header=(rule*step(abs(fly.x-.5),.439));
    float fold=exp(-141.*abs(uv.y-.191-.13*fly.x));
    float corner=smoothstep(.81,.985,fly.x-.724*uv.y);
    float grade=.961-.211*lower-.18*muck+.123*finish.g-.081*upkeep.y;
    c=vec3(grade*(1.-.32*linework-.636*header-.097*fold-.517*corner));
  }else if(kind==419){
    // The fired-red gong has a circular silk-screened enamel maker's
    // plate. A shallow rolled rim reflects the ceiling at grazing angles.
    float radius=uv.y;
    float disk=1.-smoothstep(.209,.237,radius);
    float center=1.-smoothstep(.076,.097,radius);
    float rule=line(radius-.194,.008);
    float printing=disk*(1.-center)*(1.-rule);
    float rim=exp(-37.*abs(radius-.622));
    vec3 ray=reflect(-v,normalize(n+.012*(finish.gbr-.5)));
    float deposits=.149*soil+.191*muck+.132*upkeep.y;
    c=vec3((1.-deposits)*(.955+.213*finish.g+.163*rim));
    c=mix(c,vec3(1.37,11.86,23.64),printing);
    highlight(ray,.051+.094*deposits,1.52);
    spec+=vec3(.061,.049,.043)*pow(1.-facing,2.);
    spec+=vec3(.161,.144,.123)*exp(-23.*abs(ray.z-.622));

`
export function buildSchool(room,api){
  const {face,box,tube,vert,quad,rand}=api
  const {entry,exit,depth}=room,{turn,far,sign,ball,parts,highBays,bell,retracted}=room.custom
  const {court,crossing}=room.custom
  const inlet=crossing?.inlet,outlet=crossing?.outlet,mouth=inlet?.mouth??entry
  const end=inlet?.frontage==='end',centre=inlet?.frontage==='centre'
  const roll=schoolDice(court.roomKey^0xca85e901)
  const wing=room.custom.campus
  const X=u=>sign*u
  const light=wing?campusLight(room,api):courtLight(api.light,court.panes)
  if(!wing){
    masonry(room,api)
    for(const w of room.custom.homeWalls||[])box(...w,65,.542)
    // No floor or ceiling is needed in the sealed voids beside the narrow
    // corridors. Keep the mesh fine at the occupied perimeter instead.
    for(const [cx,half,y,Y] of [[entry,1.85,0,11.44],[0,halfSpan+.03,11.44,gymFront],
      [X(far),1.85,gymBack,49.74],[0,halfSpan+.03,49.74,53.93],[exit,1.85,53.93,depth]]){
      if(y===0&&inlet||y===11.44&&centre)continue
      const x=cx-half,w=2*half,d=Y-y
      const cols=Math.ceil(w/.276),rows=Math.ceil(d/.276),across=half>3
      for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
        const point=[x+w*i/cols,y+d*j/rows,0]
        const cross=across?d*(j/rows-.5):w*(i/cols-.5)
        const id=vert(point,up,67,cross,across?-d*.5:half,light(...point,up,true))
        if(i&&j)quad(id-cols-2,id-cols-1,id-1,id)
      }
      face([x,y,2.76],[w,0,0],[0,d,0],down,415,.51)
    }
    {
      // Keep both words in the exact-integer range of a highp float. Each
      // inoperative light should leave a real gap in the reflected row.
      const nets=crossing?.screens.some(a=>a.kind==='net')
      const extension=room.custom.annex
      const dims=[(court.shape+8*court.scheme+32*(extension?.type||0))*131072,
        (Math.min(7,Math.floor(court.scale*8))+(court.echoes?8:0)+(nets?16:0)+(extension?.inset?32:0))*262144]
      for(const [k,b] of highBays.entries())if(b.power)dims[k<17?0:1]+=2**(k<17?k:k-17)
      const floor=(x,X,y,Y,cols,rows)=>{
        for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
          const point=[x+(X-x)*i/cols,y+(Y-y)*j/rows,0]
          const id=vert(point,up,64,...dims,light(...point,up,true))
          if(i&&j)quad(id-cols-2,id-cols-1,id-1,id)
        }
        face([x,y,roof],[X-x,0,0],[0,Y-y,0],down,65,.764)
      }
      floor(-halfSpan-.03,halfSpan+.03,gymFront,gymBack,108,76)
      if(extension?.x>halfSpan){
        const {x,a,b}=extension,l=halfSpan+.03,r=x+.016
        floor(sign<0?-r:l,sign<0?-l:r,a,b,Math.ceil((r-l)/.344),Math.ceil((b-a)/.344))
      }
    }
  }
  const ink=[.014,.016,.018],steel=[.205,.222,.218],white=[.78,.76,.66],teal=[[.038,.134,.141],[.24,.041,.018],[.044,.074,.213],[.023,.166,.077]][court.scheme]
  const scarlet=[.527,.044,.018],oak=[.441,.232,.088],honey=[.542,.304,.121]
  function tint(c,scale){
    const l=c.map((v,i)=>v*(Array.isArray(scale)?scale[i]:scale))
    if(scale.banks||c.banks)l.banks=scale.banks||c.banks
    return l
  }
  function block(x,y,z,w,d,h,c,m=20){
    box(x-w/2,y-d/2,z,x+w/2,y+d/2,z+h,m,48,c)
    if(z+h>=2.759)face([x-w/2,y-d/2,z+h],[w,0,0],[0,d,0],up,m,48,c)
  }
  const rod=(a,b,r,c,m=20,sides=6)=>tube(a,b,r,m,c,sides)
  const shadow=(x,y,w,d)=>face([x-w/2,y-d/2,.003],[w,0,0],[0,d,0],up,15,48,ink)
  // Fit a flat object to any of four walls. Local x is parallel to the
  // wall, v projects toward the observer, z is measured from the floor.
  function wallFrame(x,y,nx,ny){
    const at=(u,v,z)=>[x-ny*u+nx*v,y+nx*u+ny*v,z]
    const b=(u,v,z,w,d,h,c,m=20)=>{
      const [a,b]=at(u,v,z)
      block(a,b,z,nx?d:w,nx?w:d,h,c,m)
    }
    const f=(u,v,z,w,h,c,m=20)=>face(at(u-w*.5,v,z),[-ny*w,nx*w,0],[0,0,h],[nx,ny,0],m,20,c)
    const t=(a,b,r,c,m=20,k)=>rod(at(...a),at(...b),r,c,m,k)
    return {b,f,t,at,normal:[nx,ny,0],along:[-ny,nx,0]}
  }
  const fit={block,rod,light,shadow,tint,wallFrame,ink,steel,white,teal,scarlet,oak,honey,rand,roll}
  // Rolled rubber skirting fitted only to exposed faces. The toe and
  // cap return are real folded sections, visible along a corridor at eye
  // height and in the broad highlight reflected by the floor wax.
  function cove(frame,length){
    const {at,normal}=frame,segments=Math.max(1,Math.ceil(length/1.26))
    const profile=[[.035,.001,.12],[.024,.004,.37],[.012,.013,.78],
      [.009,.022,1],[.009,.092,1],[.011,.098,.72],[0,.103,.08]]
    for(let i=0;i<=segments;i++){
      const u=length*(i/segments-.5),l=light(...at(u,.025,.096),normal)
      for(let j=0;j<profile.length;j++){
        const [v,z,r]=profile[j],n=[normal[0]*r,normal[1]*r,Math.sqrt(1-r*r)]
        const c=tint(tint([.027,.034,.033],l),.74+.13*j)
        const id=vert(at(u,v,z),n,20,i/segments,j/profile.length,c)
        if(i&&j)quad(id-profile.length-1,id-profile.length,id-1,id)
      }
    }
  }
  if(!wing)for(const s of [-1,1]){
    for(const [x,y,Y] of [[entry,0,11.44],[X(far),42.2,49.74],[exit,53.93,depth]]){
      if(y===0&&inlet||y===42.2&&outlet&&s===sign)continue
      const f=wallFrame(x+s*1.83,(y+Y)*.5,-s,0)
      cove(f,Y-y)
      // Two-piece aluminium corner guards line the exposed edge where the
      // trolley turns. Their fasteners follow the end, not the room seed.
      if(y!==42.2){
        const edge=y===0?Y:y,k=y===0?-1:1,xx=x+s*1.83
        const local=tint(steel,light(xx-s*.017,edge+k*.05,1.161,[-s,0,0]))
        block(xx-s*.004,edge+k*.032,.11,.008,.072,1.109,local,131)
        block(xx+s*.028,edge-k*.004,.11,.072,.008,1.109,local,131)
      }
    }
    if(room.custom.homeWalls&&s===sign)homeSkirting(room.custom,{cove,wallFrame})
    else cove(wallFrame(s*halfSpan,29,-s,0),26)
  }
  if(!wing)for(const [x,y,Y,n] of [[X(turn),15.8,1.07,-1],[X(far),42,1.1,-1],
    [X(turn),16,1.07,1],[mouth,11.44,1.83,1],[X(far),49.74,1.83,1],[exit,53.93,1.83,-1]]){
    if(y===11.44&&inlet?.frontage){
      if(end)cove(wallFrame(0,11.44,0,1),2*halfSpan)
      continue
    }
    for(const k of [-1,1]){
      const len=halfSpan-k*x-Y
      if(y===49.74&&outlet&&k===sign){
        for(const [a,b] of [[far+Y,-6.46],[-4.14,halfSpan]])
          cove(wallFrame(X((a+b)*.5),y,0,n),b-a)
      }else cove(wallFrame(x+k*(Y+len*.5),y,0,n),len)
    }
  }
  function sphere(x,y,z,r,m,c,around=18,rings=12,depth=1){
    for(let i=0;i<=rings;i++)for(let j=0;j<=around;j++){
      const alt=pi*(i/rings-.5),az=2*pi*j/around
      const n=[Math.cos(az)*Math.cos(alt),Math.sin(az)*Math.cos(alt),Math.sin(alt)]
      const q=vert([x+r*n[0],y+r*depth*n[1],z+r*n[2]],n,m,j/around,i/rings,c)
      if(i&&j)quad(q-around-2,q-around-1,q-1,q)
    }
  }
  sphere(ball.x,ball.y,.12,.12,66,light(ball.x,ball.y,.14,up),32,18)
  // Ink is printed onto the pebbled cover, including the size stamp.
  for(const [msg,z,h,w] of [['SCHOLAR',.149,.017,.127],['LEAGUE',.092,.011,.077],['No. 7',.073,.007,.043]])
    api.letter(msg,[ball.x,ball.y-.12,z],[0,-1,0],h,[.063,.019,.006],w,{font:'serif',material:412,tracking:.046})
  // Locker doors are built individually, with grouped hinges, nickel pull
  // plates and uneven paint. The shader cuts pressed vents into each face.
  let bankIndex=0,lockerNumber=100+Math.floor(schoolFraction(court.roomKey^12346)*622)
  court.openLockers=0
  const {age,wear,disorder,clutter}=room.profile
  function lockers(frame,length,scheme){
    const {b,f,t,at,normal,along}=frame,count=Math.max(2,Math.floor(length/court.lockerWidth))
    const key=bankIndex++,show=key===0||key===2
    const roll=schoolDice(court.roomKey^Math.imul(key+1,337643))
    const reveal=show&&roll()<disorder*(.79+.41*court.density)?5+Math.floor(roll()*(count-9)):-1
    const palette=room.custom.retracted?
      [[.084,.247,.251],[.226,.306,.345],[.377,.484,.443]]:
      [[.112,.196,.24],[.329,.122,.073],[.36,.282,.206]]
    const district=[[.112,.261,.271],[.332,.079,.031],[.053,.091,.231],[.071,.223,.172]][court.scheme]
    const base=roll()<court.consistency?district:palette[scheme]
    const lever=(court.scheme+Math.floor(key/2))%3===0
    const side=normal[0]>0?-1:1
    const blue=base.map((v,i)=>v*(1-.179*age)+steel[i]*(.048+.224*age))
    // Deep carcasses, with a continuous backplate, cap and toe kick.
    b(0,.023,.013,length,.044,1.936,ink)
    b(0,.172,0,length,.344,.108,tint(steel,.196))
    f(0,.346,.012,length-.013,.084,tint(steel,.739),404)
    f(0,.347,.091,length,.011,tint(ink,.882))
    f(0,.374,.093,length,.012,tint(blue,.721),404)
    b(0,.218,.088,length,.326,.022,tint(ink,1.52),40)
    b(0,.382,1.913,length+.017,.013,.022,tint(blue,.442),40)
    b(0,.19,1.932,length+.02,.376,.052,tint(blue,.57),404)
    f(0,.389,1.941,length+.013,.033,tint(blue,.803),404)
    f(0,.39,1.936,length+.013,.006,tint(ink,.847))
    const [xa,ya]=at(0,.391,0),[xb,yb]=at(length*.5,.391,0)
    const dx=Math.abs(xb-xa)*2,dy=Math.abs(yb-ya)*2
    for(let i=0;i<Math.floor(length/.55);i++){
      const gap=(i+.5)*.55-length*.5,[x,y]=at(gap,.372,0)
      shadow(x,y,dx>.15?1.293:.382,dy>.15?1.293:.382)
    }
    let lastOpen=-3
    for(const s of [-1,1])b(s*(length*.5-.005),.201,.11,.01,.337,1.822,tint(blue,.57),40)
    for(let i=0;i<count;i++){
      const w=length/count,u=w*(i+.5)-length/2
      const number=lockerNumber++
      const item=schoolDice(court.roomKey^Math.imul(number,19890131))
      const l=light(...at(u,.4,1.19),normal)
      const paint=tint(blue,.97+wear*(rand()-.5)*.252)
      const faded=tint(paint,l),nickel=tint(white,l),iron=tint(ink,l)
      const v=.373+(rand()-.5)*(.002+disorder*.009)
      const open=i===reveal||(i>0&&i<count-1&&lastOpen<i-2&&Math.abs(i-reveal)>1&&roll()<disorder*(.081+.064*court.mixedness))
      f(u-side*(w*.5-.003),.375,.109,.019,1.842,tint(faded,.736),404)
      if(!open){
        f(u,.364,.11,w,1.822,iron)
        // Let each sheet pick up light from actual tube positions. Two
        // samples across by five down preserve the moving bank interruption.
        for(let j=0;j<=4;j++)for(let k=0;k<2;k++){
          const p=at(u+(w-.021)*(k-.5),v,.118+j*.451)
          const lit=tint(paint,light(...p,normal))
          const id=vert(p,normal,69,k,j*.25,lit)
          if(j&&k)quad(id-3,id-2,id-1,id)
        }
        const handle=u+side*(w*.5-.083)
        const locked=item()<.071+clutter*.431
        lockerCatch(api,frame,v,handle,lever,nickel,iron,locked)
        // Four-digit brass tags sit just above the top bank of louvres.
        f(u,v+.001,1.808,.093,.041,tint(faded,.303))
        f(u,v+.002,1.811,.088,.035,nickel,131)
        api.letter(number+1000,at(u,v+.0034,1.828),normal,.021,ink,.057)
        for(const z of [.278,1.726]){
          const pin=u-side*(w*.5-.013)
          t([pin,v+.006,z],[pin,v+.006,z+.078],.008,tint(faded,1.184),404,5)
        }
        if(item()<.021*wear+.088*disorder){
          const x=u+(item()-.5)*(w-.131)
          const z=.611+item()*.229,tag=tint(item()<.5?white:honey,l)
          f(x,v+.001,z,.095,.052,tint(tag,.92),30)
          for(let j=0;j<3;j++)f(x,v+.002,z+.013+j*.011,.061-.019*item(),.004,tint(tag,.26))
        }
        continue
      }
      lastOpen=i
      court.openLockers++
      const inner=tint(faded,.34)
      for(const k of [-1,1])b(u+k*(w*.5-.006),.206,.11,.012,.325,1.822,inner,40)
      const shelf=1.458+roll()*.106
      b(u,.21,shelf-.022,w-.018,.327,.022,tint(faded,.64),40)
      f(u,.046,.11,w-.022,1.822,tint(inner,.46))
      // A folded coat hanging from the back hook. The shoulder is anchored
      // at a known clip. A short pleated skirt hangs below with an irregular
      // hem, ending well clear of stored clothes at the bottom of the stall.
      const hook=shelf-.14
      b(u,.051,hook-.072,.033,.011,.1,tint(nickel,.34),131)
      t([u,.052,hook-.05],[u,.138,hook-.018],.009,tint(nickel,.46),131)
      t([u,.138,hook-.018],[u,.143,hook+.013],.009,tint(nickel,.7),131)
      if(item()<clutter*.831){
        const hues=[teal,white,[.071,.102,.164],[.329,.287,.207],scarlet]
        const hue=hues[Math.floor(item()*hues.length)],height=.589+.269*item()
        const h=.373*w,shift=(item()-.5)*.021
        const levels=[0,.092,.218,.534,.859,.928,.986,1]
        const sides=16,base=tint(hue,l),widths=[.143,.656,1,.923,.979,.921,.959,.912]
        for(let j=0;j<levels.length;j++)for(let k=0;k<=sides;k++){
          const d=levels[j],q=k*2*pi/sides,fold=4*q+d*.74
          const a=Math.sin(q),c=Math.cos(q),curl=.011*Math.sin(fold)
          const shape=widths[j]
          const v=.155+c*(.073+curl)*shape+.023*d
          const p=at(u+shift*d+a*(h+curl)*shape,v,hook-d*height+.016*Math.sin(q*2+.15)*d)
          const axis=a+.31*Math.cos(fold),D=Math.sqrt(axis*axis+c*c)
          const n=normal.map((f,m)=>(axis*along[m]+c*f)/D)
          const cloth=j===5?tint(nickel,.43):base
          const id=vert(p,n,30,k/sides,d,tint(cloth,.44+.141*Math.sin(fold)+.15*c))
          if(j&&k)quad(id-sides-2,id-sides-1,id-1,id)
        }
      }
      // Binders with paper labels and elastic-bound folded kit below.
      let cursor=u-w*.5+.026
      const covers=[scarlet,teal,honey,white,[.096,.125,.294]]
      const countBooks=Math.floor(clutter*(1.9+roll()*7))
      for(let k=0;k<countBooks;k++){
        const d=.026+roll()*.034,h=.174+.097*roll(),z=shelf
        if(cursor+d>u+w*.5-.023)break
        const hue=covers[Math.floor(roll()*covers.length)]
        b(cursor+d*.5,.221,z,d,.175,h,tint(tint(hue,l),.66),30)
        f(cursor+d*.5,.31,z+.039,d*.8,.065,tint(nickel,.62))
        cursor+=d+.003
      }
      const folded=Math.floor(clutter*(1+roll()*4))
      for(let k=0;k<folded;k++){
        const color=tint(k%2?tint(teal,l):nickel,.49)
        b(u,.216,.11+k*.045,w-.071,.233,.045,color,30)
        f(u,.334,.114+k*.045,w-.085,.012,tint(color,.54))
      }
      // Move hinges to the other stile for the opposite wall. Both
      // sides of the leaf and its hardware move as a unit about the pin.
      const angle=.324+disorder*.48+.687*roll(),C=Math.cos(angle),S=Math.sin(angle)
      const pin=u-side*(w*.5-.009)
      const world=([a,b,z])=>at(pin+side*(C*a-S*b),v+S*a+C*b,z)
      const dir=p=>{const P=world(p),Z=world([0,0,0]);return P.map((t,i)=>t-Z[i])}
      const span=w-.018
      const fill=(a,b,z,d,t,h,col,m=20)=>{
        for(const k of [-1,1]){
          face(world([a,b+(k>0?t:0),z]),dir([d,0,0]),dir([0,0,h]),dir([0,k,0]),m,8,col)
          face(world([a+(k>0?d:0),b,z]),dir([0,t,0]),dir([0,0,h]),dir([k,0,0]),40,8,tint(col,.67))
          face(world([a,b,z+(k>0?h:0)]),dir([0,t,0]),dir([d,0,0]),dir([0,0,k]),40,8,col)
        }
      }
      fill(0,-.017,.115,span,.017,1.811,tint(faded,.81),69)
      const frontFace={at:(a,b,z)=>world([a,b,z]),normal:dir([0,1,0]),
        f:(x,d,z,w,h,c,m=20)=>face(world([x-.5*w,d,z]),dir([w,0,0]),dir([0,0,h]),dir([0,1,0]),m,2,c)}
      lockerCatch(api,frontFace,0,span-.075,lever,nickel,iron,clutter>.524)
      fill(span*.5-.046,.001,1.807,.092,.003,.041,tint(nickel,.72),131)
      api.letter(number+1000,world([span*.5,.006,1.828]),dir([0,1,0]),.021,ink,.058)
      fill(span-.037,-.031,.153,.013,.015,1.733,tint(faded,.51),40)
      fill(span-.092,-.041,1.016,.071,.024,.193,tint(nickel,.298),131)
      for(const z of [.29,1.67])b(pin,.37,z,.022,.023,.081,tint(nickel,.6),43)
      const [x,y]=world([span*.63,0,0])
      shadow(x,y,.65,.63)
    }
  }
  const hinges=schoolDice(court.roomKey^0x84334)
  const doorPaint=rand()<.48?[.286,.079,.049]:[.075,.168,.241]
  const doors=(frame,open,paint,approach)=>doorway(api,frame,open,paint,hinges,approach)
  function gong(){
    // Pressed gong, rolled rim, central nut, striker and conduit clips.
    // The sound source and the actual centre of the casting share a datum.
    const {nx=0,ny=-1}=bell,shift=bell.z-2.05
    const stop=wallFrame(bell.x-.096*nx,bell.y-.096*ny,nx,ny)
    const bellLight=light(bell.x,bell.y,bell.z,stop.normal)
    const cast=tint(steel,bellLight)
    stop.b(0,.036,1.888+shift,.304,.075,.322,tint(cast,.52),40)
    stop.b(0,.078,1.896+shift,.288,.013,.303,tint(cast,.28),40)
    for(const s of [-1,1])for(const z of [1.907,2.176])
      stop.b(s*.131,.089,z+shift,.012,.008,.012,cast,131)
    stop.t([0,.034,2.209+shift],[0,.034,2.76],.012,cast,131,8)
    if(!shift)for(const z of [2.236,2.574]){
      stop.b(0,.018,z,.044,.036,.021,cast,40)
      stop.t([0,.034,z],[0,.034,z+.019],.017,cast,131)
    }
    const rings=[[.01,.172,.037],[.041,.17,.163],[.095,.157,.41],
      [.132,.131,.73],[.144,.114,.95],[.144,.096,.988],[.137,.091,.77]]
    for(let j=0;j<rings.length;j++){
      const [r,d,side]=rings[j]
      for(let i=0;i<=28;i++){
        const a=i/28*2*pi,c=Math.cos(a),s=Math.sin(a)
        const force=Math.sqrt(1-side*side)
        const n=[-ny*c*side+nx*force,nx*c*side+ny*force,s*side]
        const p=stop.at(r*c,d,bell.z+r*s)
        const paint=tint([.687,.046,.023],.91+.46*side*s+.571*(1-side))
        const q=vert(p,n,419,i/28,j/(rings.length-1),tint(paint,bellLight))
        if(i&&j)quad(q-30,q-29,q-1,q)
      }
    }
    sphere(...stop.at(0,.173,bell.z),.014,131,cast,10,5,.31)
    stop.t([0,.169,bell.z],[0,.179,bell.z],.012,cast,131,6)
    stop.t([-.128,.102,1.912+shift],[-.155,.111,1.997+shift],.007,tint(cast,.46),131)
    sphere(...stop.at(-.154,.111,1.998+shift),.016,131,cast,8,4)
    if(shift)return
    stop.b(0,.008,1.724,.268,.017,.106,tint(scarlet,1.16),40)
    stop.f(0,.018,1.731,.254,.092,tint(scarlet,.621),404)
    api.letter('CLASS BELL',stop.at(0,.019,1.778),stop.normal,.035,white,.231,{tracking:.026})
  }
  function poolDoor(){
    // Anodised jambs and channel drain mark the dry side of the footbath.
    // Stop before y=depth, keeping the adjoining pool mesh interchangeable.
    const pool=wallFrame(exit,depth-.2,0,-1)
    const threshold=tint(steel,light(exit,depth-.35,.05,up))
    schoolPlate(api,pool,room.custom.towardPool?'SWIMMING POOL':'SOUTH HALL',[.057,.154,.218])
    for(const s of [-1,1]){
      pool.b(s*1.204,-.081,0,.068,.223,2.267,threshold,131)
      pool.b(s*1.178,.031,.009,.019,.012,2.211,tint(threshold,.47),131)
      pool.b(s*1.181,-.061,.014,.026,.021,2.201,tint(threshold,.703),40)
      for(const z of [.286,.937,1.851])pool.f(s*1.209,.033,z,.011,.011,tint(ink,.818))
    }
    pool.b(0,-.076,2.204,2.466,.221,.067,threshold,131)
    pool.b(0,-.072,.001,2.344,.186,.012,tint(threshold,1.638),131)
    if(room.custom.towardPool){
      pool.b(0,.141,.001,2.342,.153,.008,tint(threshold,.294),40)
      for(const s of [-1,1])pool.b(0,.143+s*.077,.004,2.34,.011,.008,threshold,131)
      for(let i=0;i<62;i++){
        const x=(i-30.5)*.0376
        face(pool.at(x-.01,.066,.01),[.02,0,0],[0,-.151,0],up,131,8,tint(threshold,1.519))
      }
    }
  }
  if(wing){
    buildCampus(room,api,{...fit,cove,lockers,doors,doorPaint})
    for(const p of room.custom.pages)pagingHorn(api,p.x,p.y,p.z,-1,p.z>3?roof:2.76)
    gong()
    poolDoor()
    return
  }
  for(const {left:A,right:B,bottom,top} of windows(crossing,turn)){
    const glassA=X(A),glassB=X(B),span=Math.abs(glassA-glassB)
    const bays=Math.ceil(span/1.49),bayWidth=span/bays
    const mx=(glassA+glassB)*.5
    for(let i=0;i<=bays;i++){
      const x=glassA+(glassB-glassA)*i/bays
      const l=light(x,15.763,1.81,[0,-1,0]),grey=tint(steel,l)
      block(x,15.891,bottom-.046,.057,.22,top-bottom+.091,tint(grey,.742),40)
      block(x,15.774,bottom-.012,.063,.021,top-bottom+.024,tint(grey,.98),131)
      block(x,15.783,bottom-.008,.071,.007,top-bottom+.012,tint(ink,l))
      if(i===bays)break
      const left=Math.min(x,x+sign*bayWidth)
      for(const [z,Z] of [[bottom+.016,top-.285],[top-.274,top+.001]]){
        face([left+.011,15.883,z],[bayWidth-.022,0,0],[0,0,Z-z],[0,-1,0],68,48,white)
      }
    }
    for(const z of [bottom-.027,top-.303,top-.022]){
      block(mx,15.887,z,span+.11,.207,.048,tint(steel,.53),40)
      block(mx,15.777,z-.004,span+.11,.021,.057,tint(steel,.771),131)
      block(mx,15.794,z-.009,span+.11,.009,.066,tint(ink,1.261))
    }
    block(mx,15.851,bottom-.06,span+.11,.396,.059,tint(honey,.537),29)
    block(mx,15.674,bottom-.074,span+.137,.058,.019,tint(oak,.473),29)
    block(mx,15.657,bottom-.014,span+.107,.012,.013,tint(honey,.821),29)
  }
  for(const s of [-1,1]){
    if(!inlet)lockers(wallFrame(entry+1.83*s,5.75,-s,0),8.43,s<0?0:1)
    lockers(wallFrame(exit+1.83*s,56.82,-s,0),4.56,2)
  }
  lockers(wallFrame(X(10.21),53.93,0,-1),12.28,1)
  if(!centre){
    const leftEnd=Math.min(-7.93,mouth*sign-2.27)
    lockers(wallFrame(X((leftEnd-16.5)/2),11.44,0,1),16.5+leftEnd,2)
    lockers(wallFrame(X(11.45),11.44,0,1),8.84,0)
  }
  const gate=end?wallFrame(inlet.threshold.x,inlet.door,sign,0):wallFrame(X(turn),15.8,0,-1)
  if(end)doors(wallFrame(X(turn),15.8,0,-1),false,doorPaint)
  doors(gate,true,doorPaint,!end)
  doors(wallFrame(X(far),42.2,0,1),true,doorPaint)
  if(!outlet)doors(wallFrame(X(-5.3),49.74,0,1),false,doorPaint)
  doors(wallFrame(X(3.55),49.74,0,1),false,doorPaint)
  if(!centre){
    doors(wallFrame(X(halfSpan),13.58,-sign,0),false,doorPaint)
    doors(wallFrame(X(-halfSpan),13.58,sign,0),false,doorPaint)
  }
  doors(wallFrame(X(-halfSpan),51.75,sign,0),false,doorPaint)
  if(!outlet)doors(wallFrame(X(far)+1.83*sign,45.07,-sign,0),false,doorPaint)
  doors(wallFrame(X(far)-1.83*sign,45.07,sign,0),false,doorPaint)
  if(!centre)for(const s of [-1,1])bulkhead(api,wallFrame(s*halfSpan,13.58,-s,0))
  for(const p of room.custom.pages)pagingHorn(api,p.x,p.y,p.z,-1,p.y===42?roof:2.76)
  gong()
  // Match the acoustic ceiling's hanger strips in both corridor wings.
  for(const [a,b] of [[0,15.8],[42.2,depth]]){
    for(let x=-18;x<18.1;x+=1.2)block(x,(a+b)*.5,2.75,.019,b-a,.009,tint(steel,.49))
    for(let y=.6*Math.floor(a/.6+1);y<b;y+=.6)block(0,y,2.75,36.64,.018,.009,tint(steel,.46))
  }
  poolDoor()
  installSeating(room,api,fit)
  installClock(room,api,fit)
  installRebound(room,api,fit)
  installFrame(room,api,fit)
  installDivider(api,dividerSite(room.custom))
  installLights(room,api,fit)
  installBenches(room,api,fit)
  // Enamel lettering and emergency lighting use different sources.
  schoolPlate(api,gate,'GYMNASIUM',doorPaint)
  schoolPlate(api,wallFrame(X(far),42,0,-1),'EXIT',doorPaint)
  schoolPlate(api,wallFrame(X(far),42.2,0,1),'GYMNASIUM',doorPaint)
  // Fire alarm conduit and exposed service pipes turn corners below the
  // acoustic grid. Clips occur above columns and regular hanging points.
  const brass=[.178,.123,.066]
  for(const [y,s] of [[11.44,1],[49.74,1]]){
    if(y===11.44&&centre)continue
    const pr=wallFrame(0,y,0,s)
    for(const z of [2.499,2.578]){
      pr.t([-18.3,.178,z],[18.3,.178,z],.031,brass,40,9)
      for(let x=-17.4;x<18;x+=2.4){
        pr.t([x,.178,z],[x+.065,.178,z],.038,steel,43)
        if(Math.abs(x-(y===11.44?mouth:X(far)))>1.92&&!(outlet&&y===49.74&&Math.abs(x-X(-5.3))<1.38)){
          pr.b(x,.094,z-.014,.019,.182,.029,steel,40)
        }else if(z===2.499){
          pr.b(x+.025,.178,z,.016,.018,2.76-z,steel,131)
          pr.b(x+.025,.178,2.736,.066,.059,.022,steel,40)
        }
      }
    }
  }
  installRearHall(room,api,fit)
  buildGymWing(room,api,{...fit,cove,lockers,doors,doorPaint})
}
