import {nozzle} from './plumbing.js'
import {kitchenTube,runMoulding} from './cabinetry.js'

const ivory=[.819,.773,.628],black=[.015,.014,.013],charcoal=[.039,.042,.041]
const steel=[.648,.677,.694],rubber=[.046,.044,.036],tan=[.599,.287,.083]
const chalk=[.728,.718,.644],fern=[.047,.139,.108],ink=[.008,.009,.009]
const red=[.384,.024,.009],chrome=[.826,.864,.87],coffee=[.057,.029,.012]
const pi=Math.PI,tint=(a,k)=>a.map(v=>v*k)

export const brewerShader=`
  }
  if(kind==372){
    // A partly full glass carafe. The meniscus stays level as the view
    // moves. The graduated white scale is printed on the outside.
    vec3 glass=tex(patina,plane*4.391);
    vec3 R=reflect(-v,normalize(n+.027*(glass.rbg-.51)));

    float coffee=1.-smoothstep(.495,.508,uv.y);
    float ring=line(uv.y-.499,.008);
    float w=fract(uv.x+.01)-.318;
    float ticks=abs(fract(uv.y*11.)-.5);
    float scale=line(ticks,.053)*(1.-smoothstep(.014,.019,abs(w)));
    float bounds=step(.24,uv.y)*step(uv.y,.764);
    scale*=bounds*(1.-smoothstep(.031,.102,fwidth(uv.y)));
    float gleam=pow(1.-facing,2.);
    float sill=1.-smoothstep(.016,.039,abs(R.z-.439));
    float glow=1.-smoothstep(.031,.107,abs(R.x-.461));
    float sky=.26+.25*step(.14,R.z)+.094*glass.g;
    vec3 stain=mix(vec3(.263,.247,.211)*sky,vec3(.024,.012,.008),coffee);
    c=stain*(1.-.218*muck)+vec3(.106,.037,.008)*ring;
    c+=vec3(.077,.098,.116)*gleam;
    c+=vec3(.192,.184,.174)*(glow+.47*sill)*smoothstep(-.11,.45,R.z);
    c+=vec3(.082,.069,.041)*line(uv.y-.516,.011);
    c+=vec3(.127,.118,.089)*line(R.x+.687,.039)*(1.-coffee);
    c+=vec3(.876,.799,.682)*scale;
    highlight(R,.041+.084*muck,.521);
    spec+=vec3(.012,.017,.023)*gleam*smoothstep(.011,.211,L.g);
  }else if(kind==373){
    // Textured ABS takes a soft highlight along a mould parting line.
    vec3 grain=tex(wear,plane*6.314),dust=tex(carpet,plane*4.981);
    float scale=.888+.081*grain.g+.128*dust.b;
    vec3 R=reflect(-v,normalize(n+.032*(grain.bgr-.519)));
    c=vec3(scale)*(1.-.228*muck-.114*upkeep.y);
    c*=vec3(1.,1.-.017*upkeep.y,1.-.066*upkeep.y);
    float rim=pow(1.-facing,3.);
    vec3 diff=vec3(.032,.026,.017);
    spec+=diff*rim*smoothstep(.015,.183,L.g);
    c+=vec3(.064,.061,.057)*line(R.z-.789,.052);
    highlight(R,.081+.112*upkeep.z+.045*grain.r,.224);
  }else if(kind==374){
    // Coarser bubbles are visible in the crumb than in the crust.
    vec3 coarse=tex(carpet,plane*7.331),fine=tex(patina,plane*4.213);
    float crumb=.736+.346*fine.b+.26*coarse.r;
    float toasted=smoothstep(.488,.761,coarse.g+.308*fine.r);
    c=vec3(crumb)*(1.-vec3(.132,.297,.468)*toasted);
`

// A rounded injection moulding. Each horizontal station can change the
// footprint, corner radius and contact with the counter independently.
function shell(o,u,d,shape,col,m=373,N=3){
  const stride=4*(N+1)+1
  for(let j=0;j<shape.length;j++){
    const [W,B,R,h,g=1]=shape[j]
    const [w,,,z]=shape[Math.max(0,j-1)],[a,,,b]=shape[Math.min(j+1,shape.length-1)]
    const t=Math.atan2(w-a,b-z),cs=Math.cos(t),sn=Math.sin(t)
    for(let i=0;i<stride;i++){
      const side=Math.floor(i/(N+1))%4,A=(side+(i%(N+1))/N)*pi*.5
      const x=Math.cos(A),y=Math.sin(A)
      const U=u+(W-R)*(side===0||side===3?1:-1)+R*x,D=d+(B-R)*(side<2?1:-1)+R*y
      const k=o.put([U,D,h],[cs*x,cs*y,sn],col,m,i/(stride-1),j/shape.length,g)
      if(i&&j)o.quad(k-stride-1,k-stride,k-1,k)
      if(i>1&&(j===0||j===shape.length-1))o.quad(k-i,k-i,k-1,k)
    }
  }
}

function carafe(o,u,d,body){
  const glass=[[.049,.056,.77],[.064,.058],[.071,.062],[.075,.069],
    [.075,.087],[.074,.119],[.069,.141],[.061,.158],[.056,.164],
    [.054,.169],[.054,.182],[.059,.185]]
  o.turn(u,d,0,glass,ivory,372,30)
  for(const [text,h,r] of [['4',.085,.075],['6',.109,.075],['8',.13,.073],['10',.149,.066]]){
    o.text(text,u-.014,d+r-.0002,h,.0056,chalk,.013,{font:'regular'})
  }
  // Two metal bands secure the bakelite grip. The inner edge stops at
  // the glass, leaving a gap for the operator's fingers.
  o.turn(u,d,0,[[.068,.059],[.072,.061],[.0755,.063],[.076,.071],
    [.0755,.073],[.073,.074]],steel,370,23)
  o.turn(u,d,0,[[.053,.166],[.057,.166],[.057,.174],[.054,.176]],steel,370,23)
  o.turn(u,d,0,[[.054,.174],[.059,.177],[.059,.181],[.054,.183],
    [.033,.187],[.017,.19],[0,.19]],body,373,22)
  const grip=[[.053,.171],[.066,.173],[.088,.173],[.101,.167],[.108,.156],
    [.109,.14],[.109,.092],[.108,.079],[.102,.07],[.093,.067],[.071,.067]]
  kitchenTube(o,grip.map(([x,z])=>[u+x,d,z]),.0084,body,373,10)
  kitchenTube(o,grip.slice(3,9).map(([x,z])=>[u+x+.002,d,z]),.0108,body,373,9)
  for(const z of [.067,.171]){
    const x=u+(z>.11?.063:.08)
    o.box(x,d,z-.008,.023,.019,.016,body,373,.004)
    o.disc(x,d+.01,z,.0031,steel,370,7)
  }
  o.box(u+.059,d,.177,.044,.018,.009,body,373,.004)
  o.turn(u,d,.186,[[.02,0],[.014,.006],[.013,.009],[0,.009]],charcoal,373,13)
  // A short projecting lip interrupts the circular rim.
  const spout=[[-.043,.171],[-.062,.172],[-.071,.182],[-.054,.181]]
  for(let j=1;j<spout.length;j++)for(let i=0;i<2;i++)for(let l=0;l<2;l++){
    const [x,z]=spout[j+l-1]
    const k=o.put([u+x,d+(i-.5)*.021,z],[-.58,0,.81],body,373,i,l)
    if(i&&l)o.quad(k-3,k-2,k-1,k)
  }
}

// Inspired by the dark-green and off-white 12 cup automatic drip
// brewers in the 1996 catalogue. Small feet lift the vented housing
// clear of the laminate, exposing the black edge of the warming plate.
export function dripBrewer(api,o,room){
  const {home}=room.custom,{lighting}=room.profile
  const body=home.machine<.36?charcoal:home.machine<.696?ivory:fern
  const face=body===ivory?black:chalk
  const grip=body===ivory?ivory:charcoal
  const y=.009,x=-.015
  o.shade(0,0,.001,.431,.476)
  for(const x of [-.077,.077])o.shade(x,.088,.001,.127,.121)
  for(const u of [-.076,.076])for(const d of [-.094,.088])
    o.turn(u,d,0,[[.011,0],[.013,.005],[.013,.013]],rubber,260,8)
  shell(o,0,0,[[.093,.119,.012,.008,.624],[.099,.124,.014,.011],
    [.102,.125,.014,.016],[.102,.125,.014,.023],[.096,.103,.015,.048],
    [.093,.099,.016,.051]],body)
  o.box(0,-.102,.039,.187,.046,.238,body,373,.011)
  // The coffee maker stands on a sloping button panel.
  runMoulding(o,0,0,.158,[[.086,.011],[.126,.013],[.126,.028],
    [.116,.049],[.108,.052],[.086,.052],[.086,.011]],charcoal,373)
  o.panel(0,.1264,.014,.151,.014,ink,260)
  o.panel(-.044,.1271,.015,.054,.013,tint(red,.22),147)
  const power=Math.max(.0,Math.min(.91,(lighting-.14)*1.6))
  for(let i=0;i<4;i++){
    const u=.001+i*.018
    o.box(u,.126,.016,.013,.008,.011,i===3?red:chalk,373,.002)
    o.panel(u,.1305,.022,.006,.001,ink,260)
  }
  if(power>.009)o.panel(.055,.131,.018,.004,.003,tint([.341,.026,.011],power),21)
  api.letter('PROGRAM',o.at(.012,.1216,.039),o.vec([0,.903,.43]),.0055,ivory,.049,
    {font:'regular',up:o.vec([0,-.43,.903])})
  o.text('AUTO',-.043,.1276,.022,.0057,red,.037,{font:'regular'})
  o.turn(x,y,.045,[[.082,0],[.083,.005],[.082,.008],[.079,.011],[0,.011]],rubber,373,21)
  o.turn(x,y,.052,[[.079,0],[.08,.002],[.078,.005],[0,.005]],steel,367,21)
  for(const s of [-1,1]){
    o.box(s*.088,-.079,.046,.026,.088,.219,body,373,.009)
    o.box(s*.081,-.034,.054,.012,.017,.165,grip,373,.004)
  }
  // The central opening needs to be deep enough for the round carafe.
  // Its rear partition doubles as a dark mirror for the glass.
  o.panel(0,-.077,.047,.154,.212,black,373)
  carafe(o,x,y,grip)
  // Drip stop, filter basket and stepped hinged reservoir lid.
  o.turn(x,y,.196,[[.017,0],[.018,.006],[.034,.009],[.066,.013],
    [.073,.019],[.081,.059],[.086,.077]],grip,373,20)
  shell(o,0,-.012,[[.094,.097,.023,.211,.672],[.098,.101,.024,.215],
    [.101,.108,.028,.226],[.102,.109,.029,.267],[.101,.108,.029,.294],[.096,.103,.028,.297]],body)
  o.box(0,-.092,.198,.196,.059,.096,body,373,.011)
  shell(o,0,-.011,[[.097,.105,.023,.296],[.098,.106,.023,.299]],charcoal)
  shell(o,0,-.011,[[.098,.107,.026,.299],[.1,.108,.026,.302],[.096,.104,.026,.307]],body)
  o.box(.056,-.011,.303,.063,.133,.008,body,373,.004)
  o.box(.055,.039,.309,.022,.019,.003,grip,373,.001)
  o.box(.084,.093,.238,.023,.014,.031,body,373,.006)
  o.panel(0,.098,.225,.139,.002,tint(face,.749),260)
  o.text('Riviera',-.002,.0986,.243,.0117,face,.087,{font:'serif',tracking:.068})
  o.text('AUTOMATIC',0,.0984,.275,.0053,face,.078,{font:'regular',tracking:.167})
}

function toast(o,x,d,offset){
  // A cut loaf leaves two small shoulders and an asymmetric crown.
  const row=[[-.064,.0],[-.064,.078],[-.068,.085],[-.067,.095],
    [-.058,.105],[-.039,.111],[-.011,.115],[.022,.114],[.049,.109],
    [.061,.104],[.067,.093],[.066,.084],[.063,.079],[.063,.0],[-.064,0]]
  const z=.128+offset
  for(let i=0;i<row.length;i++){
    const [u,h]=row[i]
    for(const s of [-1,1]){
      const k=o.put([x+s*.007,d+u,z+h],[0,Math.sign(u)*.611,.792],tan,374)
      if(i&&s===1)o.quad(k-3,k-2,k-1,k)
    }
  }
  for(const s of [-1,1]){
    // Continue the crust around the lip of each broad face. The inner
    // ring shares its edge with the porous crumb, leaving no backlit gap.
    for(let i=0;i<row.length;i++)for(let j=0;j<=1;j++){
      const [u,h]=row[i]
      const k=o.put([x+s*.007,d+(j?.943:1)*u,z+(j?.003+.936*h:h)],[s,0,0],tan,374)
      if(i&&j)o.quad(k-3,k-2,k-1,k)
    }
    const center=o.put([x+s*.007,d,z+.061],[s,0,0],ivory,374)
    for(let i=0;i<row.length;i++){
      const [u,h]=row[i]
      const k=o.put([x+s*.007,d+.943*u,z+.003+.936*h],[s,0,0],ivory,374)
      if(i)o.quad(center,center,k-1,k)
    }
  }
}

export function popupToaster(o,room){
  const {home}=room.custom,{clutter}=room.profile
  const body=home.machine<.212?ivory:home.machine<.589?fern:charcoal
  const cap=body===ivory?black:chalk
  o.shade(0,0,.0013,.361,.47)
  for(const x of [-.059,.059])o.shade(x,.101,.001,.119,.114)
  for(const x of [-.059,.059])for(const d of [-.101,.102])
    o.box(x,d,.0,.026,.021,.015,rubber,260)
  shell(o,0,0,[[.079,.12,.02,.01],[.083,.126,.019,.016],
    [.083,.126,.021,.026],[.08,.12,.021,.029]],black)
  shell(o,0,0,[[.081,.123,.02,.024,.616],[.087,.13,.021,.029],[.089,.131,.021,.043],
    [.089,.131,.021,.187],[.088,.13,.021,.198],[.085,.127,.02,.206],
    [.082,.123,.02,.211],[.077,.118,.019,.212]],body)
  // Two recessed slots in the raised crown. The spring cage
  // is recessed between the rolled front lip and the crumb shield.
  for(const s of [-1,1]){
    const x=s*.03
    o.box(x,0,.212,.04,.173,.0007,ink,260)
    o.panel(x,.086,.212,.038,.003,charcoal,260)
    for(const t of [-1,1]){
      const u=x+t*.017
      o.bar([u,-.082,.214],[u,.082,.214],.0011,steel,370,6)
      o.bar([u,-.082,.216],[u,.082,.216],.0012,steel,367,6)
      for(let j=0;j<4;j++)o.bar([u,-.066+.042*j,.204],[u,-.066+.042*j,.214],.0009,steel,367,5)
    }
    o.box(s*.062,0,.205,.027,.169,.013,steel,367,.004)
    o.box(0,s*.1,.204,.151,.032,.014,steel,367,.004)
    if(clutter>.694&&(s<0||home.note>.572))toast(o,x,.003,s<0?.012:0)
    // The moulded texture stops near the corners and crown.
    for(let i=-5;i<=5;i++)
      o.bar([s*.089,.017*i,.047],[s*.089,.017*i,.181],.0018,body,373,5)
  }
  o.box(0,0,.205,.019,.171,.013,steel,367,.004)
  for(const s of [-1,1])o.box(s*.079,0,.2,.012,.19,.014,body,373,.004)
  const front=.132
  o.panel(0,front,.083,.051,.097,tint(body,.537),373)
  o.panel(0,front+.001,.087,.006,.094,ink,260)
  o.box(0,.141,.161,.044,.026,.019,body,373,.005)
  for(const h of [.164,.168,.172])o.panel(0,.154,h,.036,.0019,tint(body,.51),373)
  o.panel(0,front,.039,.096,.029,body===ivory?steel:charcoal,367)
  nozzle(o,0,front,.054,[[.017,0],[.017,.006],[.013,.01],[0,.01]],body,373,12)
  o.panel(-.003,front+.0105,.059,.002,.006,cap,260)
  for(let i=-2;i<=2;i++){
    const a=pi*.243*i
    o.disc(.023*Math.sin(a),front+.001,.051+.014*Math.cos(a),.0014,cap,260,5)
  }
  o.box(-.055,front,.054,.021,.007,.011,charcoal,373,.002)
  o.panel(-.055,front+.004,.057,.014,.005,red,260)
  o.panel(0,front+.001,.082,.039,.0013,cap,260)
  o.text('BROWNING',0,front+.001,.075,.0046,cap,.059,{font:'regular'})
  o.text('DAWN',0,front+.001,.031,.0062,cap,.046,{tracking:.167,font:'serif'})
}

// Each appliance has its own cord and plug. The two appliance sockets
// here are independent of the microwave, which changes on the return.
export function applianceCord(o,g,slot,top){
  const {q,d,angle}=slot,{X,s}=g
  const c=Math.cos(angle),t=Math.sin(angle)
  const a=top?.125:.131,z=top?1.237:1.18
  const x=X(.823),v=X(q)+a*t,D=d-a*c
  const k=top?-1:1,body=top?rubber:black
  const knots=[[v,D,.976],[v,D-.013,.969],[v,D-.023,.954],
    [v+.015*s*k,D-.025,.949],[x+.043*s*k,.111,.949],
    [x+.051*s*k,.112,.966],[x+.047*s*k,.118,1.019],
    [x+.011*s*k,.124,z-.067],[x,.13,z-.038],[x,.136,z-.014],[x,.129,z-.005]]
  kitchenTube(o,knots,.0035,body,260,6)
  nozzle(o,x,.093,z,[[.015,0],[.016,.005],[.016,.021],[.013,.024],
    [.008,.024],[.006,.032],[.004,.036],[0,.038]],body,260,12)
  for(const h of [.118,.122,.126])nozzle(o,x,h,z,[[.006,0],[.007,.001],[.006,.002]],body,260,8)
}
