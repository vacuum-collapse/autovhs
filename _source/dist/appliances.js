import {printUV} from './printing.js'
import {provisions} from './house-paper.js'
import {domesticSeed,fitting} from './domestic.js'
import {kitchenTube,runMoulding} from './cabinetry.js'
import {nozzle} from './plumbing.js'

// Porcelain ranges, fans and textured-steel refrigerators. The unit
// sizes and trim are drawn from US catalogues of the early nineties.
const ink=[.009,.008,.008],graphite=[.044,.047,.046],smoke=[.077,.072,.062]
const ivory=[.802,.787,.699],cream=[.756,.683,.536],sage=[.096,.227,.162]
const steel=[.648,.677,.694],chrome=[.815,.867,.904],pewter=[.188,.192,.191]
const garnet=[.381,.053,.033],teal=[.134,.256,.258],blue=[.049,.128,.236],ochre=[.584,.319,.121]
const tint=(a,k)=>a.map(v=>v*k),pi=Math.PI
const unit=a=>{const len=Math.hypot(...a)||1;return a.map(v=>v/len)}

export const applianceShader=`
  }
  if(kind==365||kind==367){
    // Fine-grained appliance enamel and brushed steel share the
    // stamped sheet profile, but split the reflection differently.
    bool metal=kind==367;
    vec3 grain=tex(wear,plane*vec2(1.184,metal?12.31:3.34));
    vec3 dust=tex(patina,plane*1.633);
    float enamel=.813+.179*grain.g+.183*dust.r;
    float tarnish=upkeep.z*smoothstep(.35,.761,grain.b+.094*dust.r);
    vec3 bumped=normalize(n+vec3(.029,.013,metal?.078:.02)*(grain.bgr-.52));
    vec3 R=reflect(-v,bumped);
    float facet=smoothstep(-.044,.441,R.z);
    float steel=.22+.314*facet+.147*grain.g+.055*grain.b;
    c=vec3(metal?steel:enamel)*(1.-.134*tarnish-.282*muck-.072*upkeep.y);
    c*=1.-.164*lower;
    float rough=(metal?.108:.134)+.131*tarnish+.052*grain.b;
    highlight(R,rough,metal?.791:.112);
    spec+=vec3(.027,.031,.034)*pow(1.-facing,3.)*smoothstep(.096,.431,L.g);
  }else if(kind==366){
    // A black frit border, closed unlit cavity, rack edges and the
    // grazing reflection on the front layer of heat-resistant glass.
    vec2 p=uv-.5;
    float distance=length(max(abs(p)-vec2(.401,.314),0.));
    float inner=1.-smoothstep(.052,.073,distance);
    vec2 hole=fract(uv*vec2(114.,43.))-.5;
    float stipple=1.-.293*step(.262,length(hole))*(1.-smoothstep(.177,.517,length(fwidth(uv*114.))));
    float shelf=line(fract((uv.y+.018*v.z)*3.54)-.651,.019);
    vec3 frost=tex(patina,plane*vec2(2.18,.531));
    c=vec3(.236,.224,.183)*(.717+.224*frost.g+.553*inner*stipple+.345*shelf*inner);
    c*=1.-.386*muck;
    vec3 R=reflect(-v,normalize(n+.011*(frost.gbr-.531)));
    highlight(R,.073+.148*muck,.282);
    spec+=vec3(.015,.021,.029)*pow(1.-facing,2.);
  }else if(kind==368){
    // Woven tea towel. Both stripes are attached to the hanging
    // cloth, including the folds over the handle.
    vec2 p=uv;
    vec3 fibre=tex(carpet,plane*3.13);
    float rib=line(fract(p.y*44.)-.5,.118);
    float broad=line(p.y-.127,.023)+line(p.y-.941,.022);
    float thin=line(p.y-.077,.006)+line(p.y-.166,.007)+line(p.y-.895,.009);
    float binding=line(edge(min(p,1.-p))-.021,.004);
    c=vec3(.703+.442*fibre.g+.071*rib-.221*muck);
    c*=1.-.632*broad-.451*thin-.36*binding;
    c+=vec3(.149,.061,.028)*broad;
    c+=.103*pow(1.-facing,3.);
`

function hob(o,u,d,r){
  // The return of the coil sits under the outer turn. The element is
  // sprung above a pressed reflector, held clear by the support tabs.
  o.turn(u,d,.939,[[r+.013,0,.718],[r+.014,.008],[r+.012,.012],
    [r+.005,.013],[r+.001,.009],[r,.005],[r-.012,.004],[0,.004]],steel,367,24)
  o.turn(u,d,.945,[[r,.0],[r-.004,.003],[r-.009,.001],[0,.001]],graphite,367,20)
  for(const s of [-1,1]){
    o.bar([u-r*.73,d-r*.54*s,.947],[u+r*.73,d+r*.54*s,.947],.0023,pewter,367,5)
  }
  const path=[]
  for(let i=0;i<=49;i++){
    const k=i/49,R=r*(.167+.786*k),a=2*pi*3.17*k
    path.push([u+R*Math.cos(a),d+R*Math.sin(a),.953+.0008*Math.sin(a*.624)])
  }
  kitchenTube(o,path,.0058,graphite,260,5)
  o.turn(u,d,.947,[[.016,0],[.015,.004],[0,.005]],pewter,367,12)
}

function controller(o,x,d,z,body,switchOnly=false,tilt=0){
  const r=switchOnly?.017:.026
  nozzle(o,x,d,z,[[r+.007,0],[r+.006,.003],[r+.004,.007],[r+.002,.008],[0,.008]],steel,367,12,tilt)
  nozzle(o,x,d+.004,z,[[r,0],[r,.007],[.929*r,.019],[.732*r,.024],[0,.024]],body,365,14,tilt)
  const offset=.03*Math.sin(tilt)
  o.box(x,d+.029,z+offset-r*.882,.011,.014,1.79*r,body,365,.003)
  o.panel(x,d+.037,z+offset+r*.291,.0021,.011,body===ink?ivory:graphite,260)
  if(switchOnly)return
  for(let i=-4;i<=4;i++){
    const a=i*.595
    o.panel(x+.037*Math.sin(a),d+.0015,z+.037*Math.cos(a),.0025,.0039,ivory,260)
  }
}

// A dull mechanical clock shares the larger range's backguard with the
// coil switches. Its hands show the same time on the second visit.
function minuteMinder(o,u,d,z,home){
  nozzle(o,u,d,z,[[.038,0],[.039,.004],[.036,.008],[.032,.009],[0,.009]],steel,43,16)
  o.disc(u,d+.0096,z,.032,cream,260,24)
  for(let j=0;j<12;j++){
    const a=j*pi/6
    o.disc(u+.026*Math.sin(a),d+.011,z+.026*Math.cos(a),.0014,ink,260,5)
  }
  for(const a of [.71,home.day*.44]){
    const r=a===.71?.016:.024
    o.bar([u,d+.012,z],[u+r*Math.sin(a),d+.012,z+r*Math.cos(a)],.0012,ink,260,5)
  }
  o.disc(u,d+.014,z,.0032,garnet,260,7)
}

function controls(o,u,w,wide,home,paint){
  if(wide){
    runMoulding(o,u,.931,w,[[.027,0],[.128,0],[.124,.043],[.115,.067],
      [.115,.212],[.109,.222],[.026,.222],[.027,0]],paint,365)
    o.panel(u,.116,1.011,w-.013,.132,ink,365)
    for(const z of [1.01,1.142])o.box(u,.121,z,w-.014,.012,.005,steel,367)
    for(const s of [-1,1]){
      o.box(u+s*(w*.5-.005),.116,1.008,.011,.017,.142,steel,367)
      for(const q of [.142,.23,.316]){
        const x=u+s*q
        controller(o,x,.117,1.071,ink)
        o.text(q===.142?(s<0?'BAKE':'TEMP'):'OFF',x,.119,1.123,.0087,ivory,.062,{font:'regular'})
      }
      o.disc(u+s*.087,.118,1.076,.0077,pewter,367,11)
      o.disc(u+s*.087,.119,1.076,.0051,garnet,260,10)
    }
    minuteMinder(o,u,.117,1.079,home)
    o.text('TIMER',u,.119,1.026,.007,cream,.041,{font:'regular'})
  }else{
    o.box(u,.059,.937,w-.007,.061,.115,paint,365,.009)
    o.panel(u,.091,.958,w-.019,.081,ink,365)
    o.frame(u,.092,.969,w-.094,.061,[[0,0],[.002,.002],[.004,0]],ochre,31)
    o.box(u,.686,.748,w-.01,.049,.153,ink,365,.006)
    for(const h of [.751,.891])o.panel(u,.712,h,w-.012,.003,steel,367)
    for(let i=-2;i<=2;i++){
      const x=u+.111*i
      controller(o,x,.713,.817,ink)
      o.text(i?'OFF':'OVEN',x,.715,.869,.012,ivory,.066,{font:'regular'})
    }
  }
}

function hood(o,g,room){
  const u=g.X(g.stove),w=g.stoveWidth+.004
  const body=g.style===0?steel:g.style===2?ink:g.paint
  const m=g.style===0?367:365,z=1.605
  // The leading edge is turned under. The cover meets a short pair
  // of doors above, with the speed control in the stationary section.
  runMoulding(o,u,z,w,[[.047,.014],[.508,.014],[.522,.022],[.525,.064],
    [.519,.073],[.346,.162],[.345,.233],[.34,.243],[.056,.243],[.047,.014]],body,m)
  o.panel(u,.348,z+.151,w-.009,.084,g.style===3?body:ink,365)
  o.panel(u,.35,z+.153,w-.015,.004,steel,367)
  const v=u+.237*w
  o.box(v,.353,z+.161,.232,.014,.061,graphite,365)
  for(const side of [-1,1]){
    const x=v+.064*side
    controller(o,x,.362,z+.189,ivory,true)
    o.text(side<0?'FAN':'LIGHT',x+.028,.362,z+.208,.006,ivory,.044,{font:'regular'})
  }
  for(const side of [-1,0,1])for(let i=0;i<5;i++){
    const x=u-w*(.21+side*.122)
    o.panel(x,.351,z+.172+.008*i,w*.108,.004,tint(steel,.514),367)
  }
  // An aluminium grease screen and a warm, shaded work lamp.
  const down=[0,0,-1]
  o.plane([u-w*.407,.086,z+.012],[w*.814,0,0],[0,.241,0],down,pewter,367)
  for(let j=0;j<9;j++)
    o.bar([u-.397*w,.106+j*.021,z+.009],[u+.397*w,.106+j*.021,z+.009],.0042,steel,367,5)
  const on=room.profile.lighting>.197
  o.box(u,.422,z+.002,w*.689,.111,.017,steel,367)
  o.box(u,.422,z-.002,w*.651,.093,.017,on?tint(g.shade,.777):ivory,on?21:365,.004)
}

export function teaTowel(o,x,d,z,w,len,cloth,skew=0){
  // Stations wrap the towel over the bar. The shorter returning tail
  // ends behind the longer layer. No billboards are used.
  const path=[
    [-.021,-len*.771,-1,.056],[-.024,-len*.463,-1,.286],[-.025,-.006,-1,.441],
    [-.024,.02,-1,.451],[-.016,.031,-.63,.465],[.001,.034,0,.487],
    [.018,.03,.69,.512],[.024,.019,1,.539],[.025,-.009,1,.579],
    [.027,-len*.327,1,.669],[.024,-len*.764,1,.847],[.026,-len*.932,1,.949],
    [.027,-len,1,1],[.02,-len,0,1],[.02,-len*.96,-1,.968]
  ]
  const N=17
  for(let i=0;i<path.length;i++)for(let j=0;j<=N;j++){
    const [v,h,f,t]=path[i],a=j/N-.5
    const wave=a*17.98+.233*Math.sin(14.07*a+skew*6.)-.07*skew
    const free=Math.max(0,-h/len)
    const U=x+a*w+free*.024*skew
    const D=d+v+.007*Math.sin(wave)*(.347+free)+.017*free
    const Z=z+h+free*(.009*Math.cos(wave*.691)+.024*a*skew)
    const n=unit([-.557*Math.cos(wave)*f,f,i===5?1:i===4||i===6?.58:i===13?-1:0])
    const k=o.put([U,D,Z],n,cloth,368,j/N,1-t,.872+.136*Math.sin(wave))
    if(i&&j)o.quad(k-N-2,k-N-1,k-1,k)
  }
}

function ovenDoor(o,u,w,wide,home,paint,room){
  const b=.224,t=wide?.895:.734,H=t-b
  const dark=home.machine<.743,finish=dark?ink:paint
  o.box(u,.688,b,w-.016,.053,H,paint,365,.006)
  o.panel(u,.718,b+.017,w-.028,H-.038,finish,365)
  const W=w*.667,h=H*.37,z=b+.336*H
  const frame=[[0,0],[.003,.003,1.114],[.008,.004],[.012,0,.851],[.016,-.001,.519]]
  o.frame(u,.72,z-.018,W+.038,h+.036,frame,tint(steel,.41),367)
  o.panel(u,.721,z,W,h,graphite,366)
  for(let i=-10;i<=10;i++)o.panel(u+i*w*.037,.72,t-.049,w*.023,.009,pewter,367)
  const handle=t-.089
  for(const s of [-1,1]){
    o.box(u+s*.409*w,.747,handle-.017,.027,.072,.034,graphite,365,.005)
    o.disc(u+s*.409*w,.784,handle,.009,steel,367,9)
  }
  o.box(u,.779,handle-.014,w*.861,.035,.032,dark?pewter:paint,365,.008)
  o.panel(u,.797,handle+.006,w*.851,.004,steel,367)
  if(room.profile.clutter>.268||home.note>.722&&room.profile.clutter>.113)
    teaTowel(o,u-.089,.779,handle,.239,.308,home.cloth>.562?cream:teal,home.note-.47)
  // Lower storage drawer and a shallow finger pull.
  o.box(u,.687,.047,w-.021,.057,.168,paint,365,.007)
  o.panel(u,.716,.185,w-.044,.009,pewter,367)
  o.box(u,.721,.193,w-.051,.023,.014,paint,365,.004)
}

export function range(o,room,g){
  const {stoveWidth:w,stove:X,paint,full}=g,u=g.X(X),home=room.custom.home
  const metal=g.style===0?ivory:paint
  o.shade(u,.448,.011,w*1.583,1.186)
  o.box(u,.367,.009,w-.047,.609,.107,ink,365)
  o.box(u,.355,.048,w-.011,.623,.872,metal,365)
  o.box(u,.37,.908,w,.666,.038,metal,365,.009)
  o.panel(u,.705,.918,w-.027,.009,steel,367)
  // Both elements use a removable reflector. Swap the larger rings
  // diagonally, leaving space for the terminal blocks at the back.
  for(const a of [-1,1])for(const b of [-1,1]){
    const x=u+a*w*.244,d=.403+b*.135
    hob(o,x,d,a===b?.103:.083)
  }
  controls(o,u,w,full,home,metal)
  ovenDoor(o,u,w,full,home,metal,room)
  hood(o,g,room)
}


// The refrigerator has a recessed toe grille and reversible textured
// doors. In place of a contemporary tubular handle, a long dark strip
// flexes out from the edge and disappears into both end caps.
function pull(o,u,s,z,h,short){
  const reach=u-s*.363
  const gap=short?.024:.071
  const k=short?.094:.117
  runMoulding(o,reach,z,.032,[[.771,.0],[.797,.0],[.809,.014],
    [.827,gap],[.829,h-k],[.82,h-.026],[.803,h-.004],[.771,h],[.771,0]],graphite,365)
  o.box(reach,.831,z+.061,.023,.013,h-.158,ink,260,.005)
  for(const height of [.013,h-.042]){
    o.box(reach,.794,z+height,.038,.061,.027,graphite,365,.006)
    o.panel(reach,.826,z+height+.004,.032,.002,tint(steel,.456),367)
  }
}

function postcard(api,o,u,s,room,random){
  const front=.785
  const {home,returning}=room.custom,p=room.profile
  const loc=(q,z,angle)=>{
    const [x,y]=o.at(u+s*q,front,0)
    return fitting(api,x,y,0,-1,z,angle)
  }
  // The cheap lithograph is also hanging in the lounge. A magnet
  // holds one corner, so the bottom edge lifts slightly.
  const print=loc(.119,1.311,.092*p.disorder)
  print.panel(0,.001,0,.209,.168,ivory,20)
  for(let j=0;j<=1;j++)for(let i=0;i<=1;i++){
    const k=print.put([-.094+.188*i,.0024+.003*(1-j),.033+.127*j],[0,1,.022],[1,1,1],601,...printUV('lake',i,1-j))
    if(i&&j)print.quad(k-3,k-2,k-1,k)
  }
  print.text('LAKEVIEW',0,.003,.017,.013,ink,.153,{font:'serif',tracking:.178})
  print.box(-.061,.012,.137,.049,.017,.043,blue,260,.006)
  print.disc(-.061,.021,.158,.014,ivory,20,11)
  print.disc(-.061,.022,.158,.009,ochre,260,11)
  // The list and the video cassette in the preceding lounge share a
  // date. On the way back two things have been crossed off.
  const note=loc(-.078,.781,-.168*p.disorder)
  note.panel(0,.001,0,.173,.314,tint(ivory,1.09),20)
  note.text('AUG '+home.day,0,.002,.269,.019,ink,.124,{font:'serif'})
  const goods=['MILK','SOAP','BATTERIES','BREAD']
  for(let i=0;i<5;i++){
    const z=.224-.041*i
    note.panel(0,.002,z-.013,.147,.0014,blue)
    if(i===4)continue
    note.text(goods[i],-.006,.003,z,.011,blue,.128,{font:'regular'})
    if(returning&&(i===1||i===2))
      note.bar([-.065,.004,z-.007],[.061,.004,z+.008],.0018,garnet,260,5)
  }
  note.box(.037,.013,.29,.047,.022,.038,garnet,260,.005)
  // Numbered letter tiles, loosely aligned by the tenant.
  const tiles=Math.min(6,Math.floor(6.91*p.clutter))
  for(let j=0;j<tiles;j++){
    const q=.121+.088*(j%2)+.026*(random()-.5)*p.disorder
    const z=.802+.107*Math.floor(j/2)+.022*(random()-.5)*p.disorder
    const magnet=loc(q,z,(random()-.5)*.8*p.disorder)
    magnet.box(0,.009,0,.055,.021,.063,[sage,ochre,garnet][j%3],260,.005)
    magnet.text(String.fromCharCode(65+(j*7+home.day)%26),0,.021,.031,.034,ivory,.046)
  }
}

export function refrigerator(api,o,room,g){
  const {s,paint}=g,p=room.profile,r=domesticSeed(p.seed^0x9d1c)
  const u=g.X(g.space-.531),w=.829
  // About 66½ by 32¾ inches. Top freezer, reversible hinges and a
  // flexible magnetic seal around the two pressed doors.
  o.shade(u,.423,.01,1.177,1.226)
  o.box(u,.373,.014,w-.042,.664,.112,graphite,365)
  o.box(u,.714,.029,w-.02,.051,.081,ink,260,.006)
  for(let i=0;i<5;i++)o.panel(u,.742,.039+.012*i,w-.051,.005,pewter,367)
  for(const q of [-.29,-.067,.056,.285])o.box(u+q,.742,.034,.009,.009,.068,graphite,365)
  o.box(u,.369,.109,w,.661,1.572,paint,365,.016)
  for(const [z,h,short] of [[.111,1.071,false],[1.195,.491,true]]){
    o.box(u,.704,z+.013,w-.031,.021,h-.025,tint(paint,.219),365,.006)
    o.box(u,.745,z,w-.003,.078,h,paint,365,.011)
    o.panel(u,.7845,z+.004,w-.025,.002,tint(paint,.613),365)
    pull(o,u,s,short?z+.018:z+.529,short?.444:.522,short)
    for(const k of [-1,1]){
      const x=u+s*(w*.5-.024),Z=z+(k>0?h-.007:-.005)
      o.box(x,.716,Z,.044,.063,.012,paint,365,.003)
      o.turn(x,.73,Z,[[.007,0],[.007,.014],[.005,.016],[0,.016]],steel,367,9)
    }
  }
  const badge=u+s*.274
  o.box(badge,.787,1.589,.142,.006,.031,pewter,367)
  o.text('FROST FREE',badge,.791,1.604,.01,cream,.128,{tracking:.126})
  if(p.clutter>.064)postcard(api,o,u,s,room,r)
  if(p.clutter>.554){
    provisions(o,u-s*.187,.496,1.681,.188,.084,.284,'oats')
    provisions(o,u+s*.077,.361,1.681,.151,.084,.231,'mint')
    o.box(u+s*.171,.573,1.681,.246,.197,.089,teal,365,.009)
    o.box(u+s*.171,.573,1.77,.256,.205,.016,cream,365,.006)
    o.panel(u+s*.171,.675,1.714,.146,.039,ivory,20)
    o.text('BISCUITS',u+s*.171,.677,1.733,.013,ink,.096,{font:'serif'})
  }
}

// Steel pan with a rolled edge, fluted cover and moulded handle. The
// legs of the black grip sit outside the curved cooking surface.
function saucepan(o,u,d,side,r){
  const z=.959
  o.turn(u,d,z,[[.083,0,.484],[.094,.005],[.104,.017],[.108,.088],[.11,.095],
    [.115,.099],[.115,.102],[.11,.103],[.103,.098],[.097,.029,.664],[0,.022,.589]],steel,367,22)
  o.turn(u,d,z,[[.103,.091],[.112,.1],[.11,.104],[.097,.106],[.092,.116],
    [.065,.128],[.028,.137],[0,.139]],chrome,367,22)
  o.turn(u,d,z+.136,[[.023,0],[.019,.008],[.024,.019],[.026,.028],[.022,.031],[0,.032]],graphite,365,14)
  const dx=side*Math.cos(r),dy=Math.sin(r)
  const at=(a,h)=>[u+a*dx,d+a*dy,z+h]
  kitchenTube(o,[at(.102,.063),at(.118,.067),at(.143,.079)],.013,chrome,367)
  kitchenTube(o,[at(.129,.074),at(.146,.081),at(.241,.091),at(.295,.103)],.018,graphite,365)
  o.turn(u+.268*dx,d+.268*dy,z+.112,[[.006,0],[0,.005]],steel,367,8)
}

function kettle(o,x,d,body){
  const z=.959
  o.turn(x,d,z,[[.071,.0],[.089,.004],[.106,.013],[.111,.051],[.106,.072],
    [.091,.107],[.066,.129],[.061,.137],[.057,.145],[0,.147]],body,365,21)
  o.turn(x,d,z,[[.057,.135],[.062,.137],[.061,.141],[.052,.143],[.024,.154],[0,.154]],steel,367,16)
  o.turn(x,d,z+.152,[[.013,0],[.018,.008],[.019,.015],[0,.018]],ink,260,11)
  // Rolled steel ears are riveted to the enamel. Both ends of the
  // sprung handle disappear inside the ears instead of meeting the pot
  // at a single point on the curved surface.
  for(const s of [-1,1]){
    const v=x+s*.081
    o.turn(v,d,z+.092,[[.013,0],[.016,.005],[.016,.019],[.012,.025],
      [.011,.027],[.008,.027]],steel,370,10)
    o.disc(v,d+.016,z+.105,.0061,graphite,367,9)
    o.disc(v,d+.017,z+.105,.0031,steel,370,8)
    o.turn(x+s*.026,d+.021,z+.152,[[.0026,0],[0,.0001]],graphite,260,7)
  }
  const arc=[]
  for(let j=0;j<13;j++){
    const a=pi*j/12
    arc.push([x+.081*Math.cos(a),d,z+.112+.135*Math.sin(a)])
  }
  kitchenTube(o,arc,.009,chrome,367,7)
  kitchenTube(o,arc.slice(3,10),.016,graphite,260,7)
  nozzle(o,x,d+.063,z+.061,[[.036,0],[.031,.066],[.019,.113],[.021,.127],
    [.018,.129],[.014,.125]],steel,367,12,.693)
  nozzle(o,x,d+.063,z+.061,[[.022,.113],[.022,.119],[.02,.121]],chrome,370,12,.693)
  nozzle(o,x,d+.063,z+.061,[[.014,.125],[0,.125]],ink,260,10,.693)
}

export function stoveContents(o,room,g){
  const {profile:p,custom:{home}}=room
  if(p.clutter<.177||p.density<.184)return
  const r=domesticSeed(p.family^0x5d1ef67)
  const center=g.X(g.stove),span=.244*g.stoveWidth
  if(p.clutter>.713||home.sill>.368)kettle(o,center-span,.268,home.cloth<.432?garnet:sage)
  if(p.clutter>.469||home.sill<=.368)saucepan(o,center+span,.538,-1,.152+.34*r())
}

