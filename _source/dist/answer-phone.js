import {fitting} from './domestic.js'
import {kitchenTube} from './cabinetry.js'
import {easeBends} from './washup.js'
import {coiledFlex} from './office.js'

// Combination desk set. The message transport and the hooked handset
// share a wedge-shaped base. All controls sit on its sloping face.
const pi=Math.PI,sin=Math.sin,cos=Math.cos
const bone=[.781,.726,.592],ash=[.499,.487,.443],grey=[.351,.362,.377]
const charcoal=[.063,.058,.053],ink=[.023,.022,.021],graphite=[.137,.128,.116]
const navy=[.027,.073,.131],blue=[.167,.279,.401],red=[.596,.053,.023]
const tint=(C,k)=>C.map(x=>x*k)
const norm=n=>{const t=1/(Math.hypot(...n)||1);return n.map(v=>v*t)}
const tilt=.283,cs=cos(tilt),sn=sin(tilt),h=.063
const cradle=-.0577
const pitch=([u,d,z])=>[u,d*cs+z*sn,z*cs-d*sn]
function here(p){const a=pitch(p);a[2]+=h;return a}

export const answerShader=`
  }
  if(kind==459){
    // The tiny smoked window over the two red seven-segment digits.
    // The counter clears as the transport releases. On the first visit
    // story.z remains negative, even when the oven has started flashing.
    float reset=step(1.86,story.z);
    float running=step(.72,story.z)*(1.-step(1.79,story.z));
    vec2 p=uv*vec2(2.,1.)-vec2(.5,.5);
    float right=step(.5,p.x);
    p.x-=right;
    vec2 dx=max(fwidth(p),vec2(.009));
    float digit=right*(1.-reset);
    vec2 d=abs(p)-vec2(.209,.324);
    float a=max((abs(d.x)-.048)/dx.x,(abs(d.y+.161)-.127)/dx.y);
    float b=max((abs(d.y)-.039)/dx.y,(abs(p.x)-.175)/dx.x);
    float stroke=min(max(a,2.*digit*step(p.x,0.)-1.),max(b,2.*digit-1.));
    float detail=1.-smoothstep(.21,.902,dx.x);
    float strip=mix(.177-.104*digit,1.-smoothstep(-.472,.587,stroke),detail);
    float halo=exp(-24.*max(0.,min(max(abs(d.x),d.y),max(abs(d.y),d.x))));
    halo*=detail*(1.-digit*step(p.x,0.));
    float dim=(1.-reset)*(1.-running)*smoothstep(.47,.54,abs(fract(.679*seconds)-.5)*2.);
    float lit=(1.-.919*dim)*(1.-.329*running);
    c=vec3(.087,.029,.023)*(.509+.313*finish.g+.451*strip);
    spec+=vec3(3.812,.146,.039)*lit*(strip+.119*halo);
    highlight(reflect(-v,n),.069,.188);
  }else if(kind==570){
    // Satin ABS yellows at a different rate from the PVC cord. A fine
    // rub at the polished corners and on the grip survives close-up.
    vec3 grain=tex(carpet,plane*11.41),dust=tex(wear,plane*6.163);
    float rubbed=upkeep.z*smoothstep(.369,.727,grain.b+.124*dust.g);
    c=vec3(.911+.078*grain.g+.105*dust.b-.174*muck);
    c*=vec3(1.,1.-.049*upkeep.y,1.-.171*upkeep.y);
    vec3 R=reflect(-v,normalize(n+.027*(grain.gbr-.524)));
    spec+=vec3(.016,.013,.009)*pow(1.-facing,3.)*smoothstep(.002,.158,L.g);
    highlight(R,.176-.091*rubbed+.054*grain.r,.141+.097*rubbed);
  }else if(kind==571){
    vec2 samplePos=uv*vec2(16.,28.);
    samplePos.x+=.5*floor(samplePos.y);
    float d=length(fract(samplePos)-.5);
    float dotting=1.-smoothstep(.246,.364,d);
    float hole=mix(dotting,.292,smoothstep(.371,.814,28.*fwidth(uv.y)));
    c=vec3(.793+.099*finish.g-.713*hole);
    highlight(reflect(-v,n),.264,.063*(1.-hole));
  }else if(kind==572){
    // Turning capstans are seen through the tinted inspection port in
    // the cassette door. Only the return event advances the tape.
    float t=clamp((story.z-.72)/1.07,0.,1.);
    float side=step(.5,uv.x);
    vec2 q=(uv-.5)*vec2(3.04,1.);
    q.x+=.688-side*1.376;
    float r=length(q);
    float a=atan(q.x,q.y+.00001)+t*(15.81-4.19*side);
    float openHub=1.-smoothstep(.21,.243,r);
    float tooth=step(.42,cos(a*6.))*(1.-smoothstep(.097,.198,r));
    float foot=1.-smoothstep(.38,.421,r);
    float edge=line(r-.317,.017);
    float hole=1.-smoothstep(.062,.092,r);
    float gloss=.027+.084*foot+.092*edge+.432*openHub-.351*tooth-.226*hole;
    c=vec3(.892,.793,.672)*gloss;
    highlight(reflect(-v,n),.076,.221);
`

function tilted(api,o){
  const put=(p,n,c,m,u,v,k)=>o.put(here(p),pitch(n),c,m,u,v,k)
  function label(name,u,d,z,size,C,w,font='regular'){
    api.letter(name,o.pos(here([u,d,z])),o.vec(pitch([0,0,1])),size,C,w,
      {up:o.vec(pitch([0,-1,0])),font,tracking:.037})
  }
  const plate=(x,y,z,w,b,c,m=570,k=1)=>{
    for(let i=0;i<4;i++){
      const u=i%2,v=i>>1
      const id=put([x+w*(u-.5),y+b*(v-.5),z],[0,0,1],c,m,u,v,k)
      if(i===3)o.quad(id-3,id-2,id-1,id)
    }
  }
  return {put,label,plate,quad:o.quad}
}

// Each section is half width, half depth, radius, height, normal
// elevation, shadow and slope. The bottom of the case remains level.
function press(o,u,d,shape,col,N=2,m=570){
  const stride=4*(N+1)
  let start
  for(let j=0;j<shape.length;j++){
    const [W,B,R,H,t,g=1,slope=0]=shape[j]
    for(let i=0;i<stride;i++){
      const side=Math.floor(i/(N+1)),a=(side+(i%(N+1))/N)*pi*.5
      const x=cos(a),y=sin(a)
      const U=u+(W-R)*(side===0||side===3?1:-1)+R*x,D=d+(B-R)*(side<2?1:-1)+R*y
      const normal=norm([cos(t)*x,cos(t)*y+sin(t)*sin(slope),sin(t)*cos(slope)])
      const k=o.put([U,D,H-D*Math.tan(slope)],normal,col,m,.5+(U-u)/(2*W),.5+(D-d)/(2*B),g)
      if(!i)start=k
      if(j){
        const prev=i?k-1:k+stride-1
        o.quad(prev-stride,k-stride,prev,k)
      }
    }
  }
  for(let k=0;k<stride*.5-1;k++)o.quad(start+k,start+k+1,start+stride-1-k,start+stride-2-k)
}

function deck(o,C){
  for(const s of [-1,1])for(const v of [-1,1])
    o.box(.067*s,.083*v,0,.026,.016,.006,charcoal,570)
  o.contact(0,0,0,.167,.195,.022,.781)
  press(o,0,0,[
    [.079,.099,.009,.005,-.29,.214],
    [.083,.101,.008,.008,-.36,.511],
    [.087,.105,.009,.013,-.27,.639],
    [.088,.106,.009,.016,0,.943],
    [.088,.106,.009,.018,0,.637],
    [.0873,.1053,.009,.0186,0,.369],
    [.088,.106,.009,.0194,0,.741],
    [.088,.106,.009,h-.008,0,1,tilt],
    [.087,.105,.008,h-.003,.47,1.08,tilt],
    [.085,.103,.007,h-.0009,.92,1.03,tilt],
    [.082,.1,.006,h,pi*.5,1,tilt]
  ],C,3)
}


// The grip is a continuous series of rounded cross-sections along d.
// Both ends deepen into the cradle. The outer sections give the mouthpiece
// its rolled end and the two close inner stations carry a parting line.
function handset(q,C){
  const u=cradle
  q.plate(u,0,.00048,.0523,.197,tint(C,.163))
  q.plate(u,0,.00097,.041,.086,tint(C,.851),571)
  for(const s of [-1,1]){
    const d=s*.073
    press(q,u,d,[[.026,.028,.007,.0008,-.4,.344],[.025,.027,.009,.0037,.431,.563],
      [.024,.026,.008,.004,.86,.491],[.022,.025,.008,.005,.9,.547]],C)
    for(const i of [-1,1])press(q,u+i*.0222,d-s*.022,[
      [.0043,.009,.003,.001,-.21,.51],[.0036,.007,.003,.012,.16,.883],
      [.0028,.006,.002,.0134,1.3,1]],C,1)
  }
  // [length, half width, underside, crown, end pitch]
  const contour=[
    [-.105,.016,.018,.043,-1.571],[-.103,.021,.009,.051,-.86],
    [-.097,.023,.0052,.0544,-.32],[-.086,.024,.00435,.0557,-.08],
    [-.066,.0239,.00435,.0562,0],[-.057,.023,.007,.0561,.126],
    [-.053,.0227,.011,.056,.21],[-.048,.022,.023,.0557,.28],
    [-.041,.0215,.03,.0554,.163],[-.033,.0212,.032,.055,.086],
    [-.014,.0204,.0328,.0547,.012],[.015,.0204,.0325,.0548,0],
    [.031,.0208,.031,.0556,-.063],[.04,.0213,.026,.0558,-.118],
    [.046,.0217,.015,.056,-.214],[.052,.0228,.008,.0563,-.143],
    [.063,.0237,.0046,.0563,0],[.083,.024,.00435,.0558,.071],
    [.095,.0238,.0062,.0543,.329],[.102,.021,.011,.0503,.876],
    [.105,.0163,.017,.041,1.571]
  ]
  const rail=[
    [0,0,0,-1,.837],[.712,.016,.158,-.987,.986],[.924,.079,.692,-.725,1],
    [.996,.181,.994,-.109,1],[1,.303,1,-.01,.954],[1,.321,1,0,.541],
    [.982,.339,1,0,.449],[1,.353,1,0,.985],[.975,.794,.998,.112,1],
    [.909,.914,.785,.621,1],[.731,.981,.337,.941,1],[0,1,0,1,1]
  ]
  const stride=rail.length*2-2
  for(const [j,[d,w,lo,hi,p]] of contour.entries()){
    let a
    const before=contour[Math.max(0,j-1)],after=contour[Math.min(contour.length-1,j+1)]
    for(let i=0;i<stride;i++){
      const side=i<rail.length?1:-1
      const [x,t,nx,nz,g]=rail[side>0?i:stride-i]
      const raised=y=>y[2]+t*(y[3]-y[2])
      const y=-(nx*x*(after[1]-before[1])+nz*(raised(after)-raised(before)))/(after[0]-before[0])
      const n=norm([nx*side*cos(p),sin(p)+y*cos(p),nz*cos(p)])
      const k=q.put([u+side*w*x,d,lo+t*(hi-lo)],n,C,570,.5+.5*side*x,.5+4.71*d,g)
      if(!i)a=k
      if(j){
        const prev=i?k-1:k+stride-1
        q.quad(prev-stride,k-stride,prev,k)
      }
    }
    if(!j||j===contour.length-1)
      for(let k=1;k<stride/2;k++)q.quad(a+k,a+k+1,a+stride-k,a+stride-k-1)
    if(!j||j===contour.length-1)q.quad(a,a+1,a,a+stride-1)
  }
}

function keypad(q,dark,C){
  const label=dark?bone:ink,faint=dark?ash:graphite
  const keys=dark?graphite:ash
  const x=.0269
  // Snap-closed door with a shallow viewing port, lip, rule and hinges.
  q.plate(x,-.069,.00052,.109,.063,tint(C,.274))
  press(q,x,-.069,[
    [.0535,.03,.002,.00068,-.46,.426],
    [.0533,.0299,.002,.0028,.127,.967],
    [.0526,.0292,.002,.00368,1.35,1.033]
  ],C)
  q.plate(.029,-.0846,.00402,.096,.00063,tint(label,.76))
  q.label('Riverton',.0456,-.091,.00423,.00483,dark?bone:navy,.043,'bold')
  q.label('AT 220',.0074,-.0903,.00423,.00272,faint,.021)
  q.label('MICROCASSETTE',.0418,-.0505,.00421,.0024,faint,.037)
  q.plate(x,-.068,.00421,.063,.0218,tint(C,.432))
  q.plate(x,-.068,.00449,.0609,.0199,bone,572)
  q.plate(-.008,-.0514,.00427,.016,.00165,tint(C,.627))
  q.plate(-.008,-.0514,.00459,.013,.00083,tint(C,1.218))
  // Larger action keys, followed by two ranks of smaller transport keys.
  const key=(u,d,w,b,c,raised=false)=>{
    const a=raised?.0052:.0035
    press(q,u,d,[
      [w+.00084,b+.00076,.00142,.00043,-.5,.274],
      [w,b,.0016,.00119,0,.639],
      [w-.0003,b-.0003,.00163,a-.00086,.224,.89],
      [w-.0011,b-.0011,.00122,a,1.381,1.11]
    ],c,1)
    return a+.00052
  }
  q.plate(x,-.0196,.00039,.107,.0328,dark?charcoal:tint(C,.863))
  // Smoked filter tilted toward the seated operator. A scalloped
  // black rim carries the rear edge above the handset cradle.
  const led=-.0049,angle=.141,d=-.0234
  press(q,led,d,[
    [.0194,.0118,.0021,.00052,-.416,.734],
    [.0191,.0116,.0021,.00083,.127,.967,angle],
    [.0187,.011,.00188,.00142,1.37,1.029,angle]
  ],ink)
  for(let j=0;j<=1;j++)for(let i=0;i<=1;i++){
    const a=led+(i-.5)*.0358,b=d+(j-.5)*.0205
    const k=q.put([a,b,.00169-b*Math.tan(angle)],[0,sin(angle),cos(angle)],bone,459,i,j)
    if(i&&j)q.quad(k-3,k-2,k-1,k)
  }
  q.label('MESSAGES',-.0056,-.0099,.00091,.00223,faint,.031)
  for(const [i,t] of ['PLAY','SKIP','STOP','RPT','ERASE','MEMO'].entries()){
    const u=.026+(i%3)*.0205,d=i<3?-.0265:-.0124
    const z=key(u,d,.0083,.00437,i===0?blue:i===4?red:keys)
    q.label(t,u,d,z,.00227,i===0||i===4?bone:label,.0128,'bold')
  }
  const ABC=['','ABC','DEF','GHI','JKL','MNO','PRS','TUV','WXY','','OPER','']
  for(let i=0;i<12;i++){
    const u=.0007+(i%3-1)*.0251+.0112,d=.0145+.021*(i/3|0)
    const z=key(u,d,.01013,.00776,keys,true)
    q.label('123456789*0#'[i],u-(ABC[i]?.0031:0),d,z,.00631,label,.0065,'bold')
    if(ABC[i])q.label(ABC[i],u+.0041,d-.00018,z,.00214,label,.00701)
    if(i===4)q.plate(u,d+.00521,z,.0032,.00093,tint(keys,1.531))
  }
  for(const [i,a] of ['HOLD','FLASH','REDIAL','STORE'].entries()){
    const d=.0145+.021*i
    q.label(a,.0641,d-.0069,.00061,.00231,label,.016)
    key(.0641,d+.0021,.0113,.00417,i===0?(dark?red:blue):keys)
  }
  q.label('AUTOMATIC  ANSWERING  SYSTEM',x,.0935,.00062,.00219,faint,.086)
}


// The coiled lead uses the same fixed-pitch cord as the office sets.
// The short straight section at the mouthpiece remains strain-relieved.
function leads(o,C,room,p,wall){
  const tone=tint(C,.91),flex=tint(C,.72)
  const jack=here([cradle,.105,.028])
  const [u,d,z]=jack
  o.box(u,d,z-.005,.012,.002,.01,ink)
  o.box(u,d+.0021,z-.003,.009,.005,.006,grey)
  o.box(u,d+.0061,z-.0028,.006,.0037,.0056,tone)
  o.box(-.088,-.049,.016,.0042,.016,.012,ink)
  o.box(-.091,-.049,.018,.006,.01,.0076,grey)
  o.box(-.094,-.049,.018,.006,.007,.006,flex)
  kitchenTube(o,easeBends([[u,d+.004,z],[u,d+.016,z-.001],[u-.003,d+.023,z-.004],
    [u-.008,d+.029,z-.011],[u-.014,.141,z-.0204]]),.00202,tone,373,6)
  const push=.011*room.profile.disorder
  const path=[
    [u-.014,.141,z-.019],[-.086,.146,.028],[-.103,.144,.012],[-.114,.129,.0078],
    [-.133-push,.101,.0078],[-.136-push,.057,.0078],[-.131-push,.015,.0078],
    [-.122,-.026,.0096],[-.111,-.043,.017],[-.095,-.049,.021]
  ]
  const f={
    put:(p,n,m,c,u,v)=>o.put(p,n,c,373,u,v),
    quad:o.quad,shadow:(x,d,z,w,b,pad,alpha)=>o.contact(x,d,z,w,b,pad,-alpha)
  }
  coiledFlex(f,path,44,flex,true,false)
  // Low voltage line in a separate jack. The transformer lead drops
  // through the gap between the case and the wall.
  o=wall
  const x=.169
  o.box(x,-.211,.045,.072,.013,.112,bone,570,.0034)
  for(const z of [.062,.139]){
    o.disc(x,-.2038,z,.0027,tint(ash,.462),43,8)
    o.panel(x,-.2034,z-.00046,.0041,.00092,ink)
  }
  o.box(x,-.203,.091,.022,.003,.018,tint(bone,.691),570)
  o.panel(x,-.2011,.0937,.0132,.0116,charcoal)
  o.box(x,-.197,.094,.0092,.009,.0093,ash,570)
  o.box(x,-.19,.095,.0068,.006,.0068,bone,570)
  kitchenTube(o,easeBends([[x,-.187,.0984],[x,-.179,.098],[x-.003,-.17,.094],[x-.009,-.159,.081],
    [x-.017,-.145,.049],[x-.025,-.139,.027],[x-.039,-.136,.012],[x-.054,-.138,.004],
    [x-.089,-.142,.0023],p(.034,-.144,.0031),
    p(.034,-.121,.009),p(.034,-.111,.016),p(.034,-.103,.021)]),.00216,bone,373,6)
  const [a]=p(0,-.153,.002)
  kitchenTube(o,[p(0,-.099,.02),p(-.003,-.119,.012),p(-.014,-.141,.003),
    [a-.017,-.163,.002],[a-.031,-.177,.002],[a-.04,-.189,-.001],[a-.045,-.195,-.013],
    [a-.045,-.197,-.143],[a-.048,-.199,-.673]],.00254,charcoal,373,6)
}

// Set the answering unit square to the usual approach from the door.
// Its mains and telephone jacks remain fixed above the cabinet.
export function phonePlan(room){
  const {answer,side:s}=room.custom
  if(!answer)return null
  const angle=.596+.111*room.profile.disorder
  const C=cos(angle),S=sin(angle),back=s<0?.018:0
  const toWall=(u,d,z)=>[u*C-d*s*S,d*C+u*s*S-back,z]
  return {x:answer.x-s*back,y:answer.y,nx:s*C,ny:-S,toWall}
}
export function answeringMachine(api,room){
  const {answer,home,side}=room.custom
  if(!answer)return
  const dark=home.machine>.768
  const C=dark?charcoal:home.machine<.165?tint(blue,1.173):bone
  const {x,y,nx,ny,toWall}=phonePlan(room)
  const wall=fitting(api,answer.x,answer.y,side,0,.826)
  const o=fitting(api,x,y,nx,ny,.826)
  const q=tilted(api,o)
  deck(o,C)
  handset(q,C)
  keypad(q,dark,C)
  leads(o,C,room,toWall,wall)
}

