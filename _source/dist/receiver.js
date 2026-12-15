import {amplifier,stackVHS,tapeDeck} from './media-deck.js'
import {pictureTube,tubeStyle} from './picture-tube.js'
import {buildOven,ovenShader} from './microwave.js'
import {domesticSeed,fitting} from './domestic.js'

// The receiver, deck and microwave share moulded ABS, lacquered veneer and
// the same mains clock. Both displays retain the original blink phase.
export const receiverShader=`
  }else if(kind==260){
    // Fine-grained injection moulding with a rubbed mould edge.
    vec3 pebble=tex(carpet,plane*3.86);
    vec3 scab=tex(wear,plane*3.81);
    float buff=smoothstep(.22,.96,pebble.r+upkeep.z*.26);
    float edgeLight=1.-smoothstep(.0,.017,edge(.5-box));
    float grime=1.-upkeep.x;
    c=vec3(.86+.16*pebble.g+.11*scab.g+.169*edgeLight);
    c*=1.-.218*muck-.104*grime*scab.r;
    c*=.93+.129*max(0.,n.z)+.119*dot(n.xy,vec2(.448,-.714));
    vec3 ray=reflect(-v,normalize(n+.033*(pebble.gbr-.49)));
    highlight(ray,.119+.077*scab.g,(.023+.026*buff)*smoothstep(.019,.194,L.g));
    spec+=.0042*(.64+.8*buff)+vec3(.024,.022,.021)*pow(1.-facing,3.)*smoothstep(.003,.084,L.g);
  }else if(kind==261){
    // Vertically grooved speaker grilles. Filter the comb into the
    // average opening area when a slot is smaller than one pixel.
    vec2 g=uv*vec2(4.,62.);
    float pitch=length(fwidth(g));
    vec2 l=abs(fract(g)-.5);
    float hole=(1.-smoothstep(.142,.286,l.x))*(1.-smoothstep(.346,.445,l.y));
    float oc=mix(hole,.365,smoothstep(.4,1.08,pitch));
    float crop=1.-smoothstep(.02,.076,edge(.5-box));
    c=vec3((.778+.154*finish.g+.22*crop)*(1.-.921*oc));
    highlight(reflect(-v,n),.18,.033*(1.-oc));
  ${ovenShader}
  }else if(kind==263){
    // Stained rotary-cut veneer. A few dark vessels run along the grain.
    vec2 plank=abs(n.z)>.76?local.xy:plane.yx;
    vec3 fiber=tex(patina,plank*vec2(.533,4.87));
    vec3 warp=tex(wear,plank*vec2(.367,1.47));
    float rings=sin(plank.y*237.+2.39*fiber.g+warp.g*4.18+sin(plank.x*3.2+fiber.r*5.));
    float pores=tex(carpet,plank*vec2(.7,3.8)).r;
    float grain=(1.-smoothstep(.008,.052,fwidth(plank.y)))*rings;
    c=vec3(.668+.319*fiber.b+.142*fiber.g+.154*pores+.064*grain+.146*warp.g-.194*muck);
    c*=1.-.147*upkeep.z*lower;
    highlight(reflect(-v,normalize(n+.023*(fiber.rgb-.5))),.121+.11*finish.r,.062);
`

const ink=[.009,.008,.008],graphite=[.031,.034,.036],pewter=[.127,.128,.116]
const smoke=[.084,.089,.092],ivory=[.829,.777,.677],label=[.673,.623,.503]
const enamel=[.355,.121,.078],mint=[.285,.443,.39],wine=[.22,.058,.041],navy=[.024,.071,.124]
const green=[.14,1.56,.81]
const tint=(rgb,a)=>rgb.map(k=>k*a)

function clock(o,x,d,z,k,frozen){
  const phosphor=frozen?[2.02,.37,.11]:green,mode=frozen?21:117
  const screenW=.195*k,screenH=.068*k
  o.panel(x,d,z-.031*k,screenW,screenH,ink,260)
  for(let i=0;i<4;i++){
    const u=x+(i-1.5)*.043*k+(i>1?1:-1)*.005*k
    const bars=frozen?'abcdefg':i===0?'bc':i===1?'abdeg':'abcdef'
    for(const [j,a,b,v] of [['a',0,.021,0],['b',.014,.011,1],['c',.014,-.011,1],['d',0,-.021,0],
      ['e',-.014,-.011,1],['f',-.014,.011,1],['g',0,0,0]]){
      if(bars.includes(j))o.panel(u+a*k,d+.001,z+(b-(v?.009:.0025))*k,
        (v?.005:.026)*k,(v?.018:.005)*k,phosphor,mode)
    }
  }
  for(const v of [-1,1])o.panel(x,d+.001,z+v*.011*k,.005*k,.005*k,phosphor,mode)
}

// A shelf of plastic slip cases. Lay a run of cases against the plywood
// end panel, limiting the angle by the width remaining after the last case.
function recordings(api,o,room,side,random){
  const p=room.profile,home=room.custom.home
  const w=.032,h=.212,b=.127
  const count=Math.min(13,Math.floor(1.68+p.clutter*8.65+p.density*1.94+random()*1.41))
  const lean=Math.min(.345,(.494-count*(w+.0026))/h)*p.disorder*(.47+.529*random())
  const co=Math.cos(lean),si=Math.sin(lean)
  const finish=[ink,navy,wine,mint,smoke,ivory,enamel,graphite]
  const titles=['WEDDING','TUESDAY','HOME','AUG '+home.day,'TV 3','LP','BIRTHDAY','COPY','AUG '+home.day,'OFF AIR','TRACK','SATURDAY','SP']
  const shift=Math.floor(random()*titles.length)
  for(let i=0;i<count;i++){
    const u=side*(.817-h*si-w*.5*co-i*(w+.0024)/co)
    const d=.31+.026*(random()-.5)*p.disorder
    const [x,y,z]=o.at(u,d,.151+w*.5*si)
    const cover=finish[Math.floor(random()*finish.length)]
    const size=.96+.047*random()
    const H=h*size,front=b*.5
    o.contact(u,d,.15,w,b,.008,.83)
    const tape=fitting(api,x,y,0,-1,z,-side*lean)
    tape.box(0,0,0,w,b,H,cover,260,.0026)
    tape.panel(0,front+.0004,.005,w*.84,H-.011,ink,398)
    for(const z1 of [.004,H-.005])tape.panel(0,front+.0014,z1,w-.003,.0015,graphite,260)
    tape.panel(0,b*.5+.0009,.006,w-.002,H-.012,ink,260,.67)
    const paper=random()>.36
    tape.panel(0,b*.5+.0017,.015,w-.003,H-.03,paper?label:cover,20)
    const tone=paper?ink:ivory
    tape.panel(0,b*.5+.0024,.019,w-.004,.013,cover,20)
    tape.panel(0,b*.5+.0024,H-.037,w-.004,.017,cover,20)
    const tag=i===2?'AUG '+home.day:titles[(i+shift)%titles.length]
    if(i===2||random()>.17)tape.text(tag,0,b*.5+.003,.108,.0098,tone,.12,
      {up:[-1,0,0],font:i%3===0?'serif':'regular'})
    tape.text(i%3?'VHS':'E-180',0,b*.5+.00292,H-.028,.0056,cover===ivory?ink:ivory,.023,{tracking:.031})
    if(i%2)tape.text('LP',0,b*.5+.0031,.025,.005,cover===ivory?ink:ivory,.021)
    else for(let j=0;j<5;j++)tape.panel(-.01+j*.0041,b*.5+.00298,.021,j%2?.001:.002,.009,tone,20)
  }

  stackVHS(o,side*.54,.299,.419,room,room.profile.family^(side>0?0x4792e9:0xe37bee))
}

export function television(api,room,wood){
  const {seat,split,home,returning}=room.custom
  const o=fitting(api,seat,split-.44)
  const r=domesticSeed(room.profile.family^0x221bec0)
  const interior=tint(wood,.51),edge=tint(wood,1.26)
  // Real openings, with a plinth and rebated shelves. The deep case
  // shadows the recorder and the spines even with the tube switched off.
  o.contact(0,0,.002,1.671,.674,.103,.771)
  o.shade(0,0,.005,2.214,1.23)
  o.box(0,0,.003,1.666,.672,.092,interior,263)
  o.box(0,.021,.093,1.768,.752,.057,wood,263,0,.53)
  o.box(0,-.301,.144,1.707,.038,.526,interior,263,0,.391)
  for(const s of [-1,1]){
    o.box(s*.85,.033,.133,.046,.73,.526,wood,263)
    o.box(s*.286,.031,.141,.038,.728,.518,wood,263)
    o.box(s*.563,.027,.395,.549,.717,.024,wood,263,0,.438)
    o.panel(s*.563,.387,.395,.55,.013,edge,263,.717)
    o.panel(s*.85,.4,.141,.024,.512,edge,263)
    recordings(api,o,room,s,r)
  }
  o.box(0,.026,.368,.537,.717,.029,wood,263)
  o.box(0,.015,.643,1.793,.777,.045,wood,263,.008)
  o.panel(0,.405,.652,1.782,.011,edge,263)
  o.panel(0,.405,.671,1.776,.003,interior,263)
  // The outside corners are lipped in solid timber. The shallow line
  // a few millimetres in from each edge is the shadow of the T moulding.
  for(const s of [-1,1]){
    o.panel(s*.286,.3955,.15,.036,.49,edge,263)
    o.panel(s*.286,.396,.164,.028,.461,wood,263)
    o.panel(s*.848,.4,.154,.032,.486,wood,263)
    o.panel(s*.83,.4005,.164,.0026,.461,interior,263)
    for(const z of [.199,.586])o.disc(s*.847,.401,z,.005,interior,263,8)
    o.box(s*.062,-.281,.153,.008,.01,.48,ink,397)
    if(room.profile.density>.413||home.casework<.3)bookshelf(o,s,home,wood)
  }
  o.panel(0,.388,.369,.529,.022,edge,263)
  tapeDeck(o,room,clock)
  amplifier(o,home)
  pictureTube(fitting(api,seat,split-.514,0,-1,.688),tubeStyle(home),returning?'snow':'blue')
}


export function microwave(api,room){
  buildOven(api,room,clock)
}

// Short run behind the entertainment unit. The sags lie in the gap
// behind the fibreboard, then enter the receiver's rear socket.
export function cabinetFlex(api,room,jack,z,s=room.custom.side){
  const {seat,split}=room.custom
  const p=fitting(api,seat,split)
  const x=jack-seat
  const knots=[[x,.078,z],[x,.098,z-.007],[x,.127,z-.039],[x+s*.009,.143,.204],
    [x+s*.049,.122,.089],[x+s*.107,.068,.043],[-.863*s,.055,.041],
    [-.632*s,.061,.099],[-.376*s,.065,.201],[-.193*s,.061,.524],
    [-.183*s,.058,.673],[-.174*s,.074,.699],[-.148*s,.164,.72],
    [-.131*s,.249,.79],[-.126*s,.318,.807]]
  let last=knots[0]
  for(let i=0;i<knots.length-1;i++){
    const a=knots[Math.max(0,i-1)],b=knots[i],c=knots[i+1],d=knots[Math.min(i+2,knots.length-1)]
    for(let j=1;j<=4;j++){
      const u=j*.25
      const pt=b.map((v,k)=>v+.5*u*(c[k]-a[k]+u*(2*a[k]-5*v+4*c[k]-d[k]+u*(3*v-a[k]-3*c[k]+d[k]))))
      p.bar(last,pt,.00396,graphite,397,6)
      last=pt
    }
  }
  p.box(x,.082,z-.008,.018,.02,.016,ink,260,.003)
}

// Sealed two-way bookshelf speakers. The veneered variants keep a
// removable cloth cover. Exposed drivers have an outward roll, gasket,
// paper cone, central dust cap, and four recessed screw heads.
function bookshelf(o,side,home,wood){
  const x=side*.608,d=.006,z=.688
  const visible=home.sill>.42
  const tone=home.glass<.633?wood:graphite
  const m=tone===wood?263:260
  o.contact(x,d,z,.201,.177,.024,.783)
  o.box(x,d,z+.001,.194,.179,.323,tone,m,.005)
  o.box(x,d+.096,z+.01,.177,.015,.305,ink,260,.004)
  if(visible){
    const ring=(y,r,shape,color,material=260)=>{
      const N=28
      for(let j=0;j<shape.length;j++){
        const [radius,t,height]=shape[j],before=shape[Math.max(0,j-1)],after=shape[Math.min(shape.length-1,j+1)]
        for(let i=0;i<=N;i++){
          const a=i*Math.PI*2/N,cs=Math.cos(a),sn=Math.sin(a)
          const axis=before[0]-after[0],slope=after[1]-before[1]
          const u=o.put([x+cs*r*radius,d+.104+t*r,z+y+sn*r*radius],[slope*cs,axis,slope*sn],
            color,material,i/N,j/(shape.length-1),height)
          if(i&&j)o.quad(u-N-2,u-N-1,u-1,u)
        }
      }
    }
    for(const [Z,R] of [[.11,.075],[.24,.037]]){
      ring(Z,R,[[1,0,.51],[.991,.048,1.12],[.831,.051,1.04],[.806,.023,.55]],pewter)
      ring(Z,R,[[.815,.024,.54],[.771,.072,.77],[.73,.086,1.27],[.673,.034,.79]],graphite)
      ring(Z,R,[[.688,.044,1],[.301,.014,.67],[.246,.026,.81],[.22,.087,1.04],[.10,.133,1.2],[0,.135,1.05]],smoke)
      for(const s of [-1,1])for(const u of [-1,1]){
        const a=x+s*R*.65,b=z+Z+u*R*.65
        o.disc(a,d+.105+R*.051,b,.0036,ink,260,8)
        o.disc(a,d+.1056+R*.051,b,.0025,pewter,396,8)
      }
    }
  }else{
    o.box(x,d+.104,z+.012,.174,.008,.30,graphite,260,.003)
    o.panel(x,d+.1083,z+.018,.165,.288,graphite,261)
  }
  o.panel(x,d+.11,z+.016,.052,.011,pewter,396)
  o.text('HIFI',x,d+.1104,z+.021,.0058,ivory,.035,{tracking:.133})
}
