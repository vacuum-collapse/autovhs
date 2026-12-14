// Domestic ceiling fittings and floor standards, in metres. The room
// generator and the glass use the same emission centre. No extra light
// sources or draw calls. The brass is shared with the bankers' lamps.
import {fitting} from './domestic.js'

const tau=Math.PI*2
const gilt=[.615,.415,.176],bronze=[.212,.128,.057],bakelite=[.025,.022,.019]
const parchment=[.713,.678,.587],tin=[.491,.482,.431]
const scale=(a,k)=>a.map(v=>v*k)
const toneMetal=tone=>tone<.24?bronze:tone>.82?[.45,.373,.241]:gilt

export const lampShader=`
  }else if(kind==301||kind==302){
    // Paper over a translucent backing, with folded cotton or calfskin
    // on the outer face. The rolled edge and fibre join block the bulb.
    float fold=uv.x*56.;
    float phase=fold*6.2831853;
    float seam=abs(uv.x-.5);
    vec3 grain=tex(carpet,uv*vec2(4.,1.4));
    float inner=dot(n,v)<0.?1.:0.;
    float falloff=abs(uv.y-.548);
    float side=.706+.316*smoothstep(.03,.46,facing);
    float opening=.99-.32*pow(1.69*falloff,1.51);
    float edgeLight=1.-smoothstep(.013,.052,.5-box.y);
    float harp=1.-smoothstep(.012,.036,abs(fract(uv.x*2.+.5)-.5));
    float gusset=1.-smoothstep(.002,.006,seam);
    float detail=1.-smoothstep(.26,1.25,fwidth(fold));
    c=vec3(side*opening)*(.85+.24*grain.g+.08*grain.r);
    if(kind==301){
      // A pleat's valley is dark on one side and glows on the other.
      c*=1.+detail*(.19*cos(phase)-.068*sin(phase)+.055*cos(2.*phase));
    }else{
      vec3 fleck=tex(patina,uv*vec2(3.14,.91));
      c*=.81+.28*fleck.g+.14*fleck.b-.32*smoothstep(.61,.84,fleck.r);
      c*=1.-.19*(1.-smoothstep(.0,.022,abs(fract(uv.x*4.+.5)-.5)));
    }
    c*=1.-.46*edgeLight-.24*gusset-.116*harp;
    c*=1.-soil*(.26*finish.r+.21*max(0.,.5-uv.y));
    c=mix(c,vec3(1.34,1.46,1.74)*opening,inner);
  }else if(kind==303){
    // Cased opal glass. Heat pools against the inside of the bowl.
    float rib=abs(fract(uv.x*72.+.5)-.5);
    float ridges=uv.y<0.?1.-smoothstep(.002,.012,fwidth(uv.x)):0.;
    vec3 cloud=tex(patina,uv*vec2(1.37,.353)+vec2(.416,.291));
    float speck=soil*smoothstep(.57,.831,cloud.r);
    float dust=finish.r*.25+soil*max(0.,n.z)*.18+.31*speck;
    c=vec3(.517+.32*facing+.127*cloud.b-dust);
    c*=1.+ridges*(.085-.32*line(rib,.064));
    highlight(reflect(-v,n),.094,.31);
  }else if(kind==304){
    // Wire hoops inside a hand-joined paper lantern. Curved folds cast
    // short shutters into the paper. Keep the fine rings stable in motion.
    vec3 grain=tex(patina,uv*vec2(3.9,1.32));
    float wrinkle=.192*(grain.b-.5)+.032*sin(31.4159*uv.x+7.*uv.y);
    float rings=abs(fract(uv.y*26.+wrinkle+.5)-.5);
    float stitch=abs(fract(uv.x*8.+.5)-.5);
    float rib=line(rings,.049)*(1.-smoothstep(.019,.065,fwidth(uv.y)));
    float seam=line(stitch,.019)*(1.-smoothstep(.009,.058,fwidth(uv.x)));
    float core=1.-smoothstep(.02,.537,box.y);
    c=vec3(.699+.308*grain.b+.283*grain.g-.109*grain.r);
    c*=.69+.38*core+.059*sin(rings*6.283);
    c*=1.-.624*rib-.254*seam;
    c*=.74+.26*facing;
    c*=1.-soil*(.31*finish.r+.19*max(0.,n.z));
  }else if(kind==305){
    // Baked enamel. One rolled dark rim catches the reflected lamp.
    vec3 ray=reflect(-v,n);
    float rough=.05+.036*finish.b+.21*finish.r;
    c=vec3(.79+.17*finish.g+.23*max(0.,n.z));
    c*=1.-.24*finish.r;
    spec=vec3(.067,.064,.057)*pow(1.-facing,3.);
    highlight(ray,rough,.327);
`

// A spun emitting shell. Shape rows supply radius, height relative to
// the lamp centre, brightness and vertical texture coordinate. No hidden
// end discs. The viewer can see the fitter, light bulb, and support wires.
function glass(api,o,Z,shape,col,m,N,pleat=0){
  for(let j=0;j<shape.length;j++){
    const [r,t,g=1,v=j/(shape.length-1)]=shape[j]
    const [a,b]=shape[Math.max(0,j-1)],[A,B]=shape[Math.min(j+1,shape.length-1)]
    const inv=1/Math.hypot(B-b,a-A)
    for(let i=0;i<=N;i++){
      const u=i/N,k=tau*u,c=Math.cos(k),s=Math.sin(k)
      const depth=pleat*(i%2?.54:-.46)
      const R=r+depth+(m===304?.0017*(Math.sin(k*7+t*36)+.55*Math.cos(k*11-t*57)):0)
      const p=o.at(c*R,s*R,Z+t)
      const n=o.vec([(B-b)*c*inv,(B-b)*s*inv,(a-A)*inv])
      const id=api.vert(p,n,m,u,v,scale(col,g))
      if(i&&j)api.quad(id-N-2,id-N-1,id-1,id)
    }
  }
}

function bulb(o,z,cold=false,inverted=false){
  const s=inverted?-1:1
  const bulb=cold?[4.52,5.31,5.75]:[6.29,4.27,2.52]
  o.turn(0,0,z,[[.013,-.064],[.014,-.044],[.016,-.032],
    [.024,-.016],[.029,-.006],[.03,.004],[.027,.017],[.019,.026],
    [.008,.031],[0,.032]].map(([r,t])=>[r,t*s]),bulb,21,12)
  o.turn(0,0,z,[[.017,-.094],[.02,-.082],[.02,-.066],[.022,-.064],[.022,-.057],
    [.014,-.056]].map(([r,t])=>[r,t*s]),parchment,305,10)
}

function rose(o,H,z,cold){
  const bonnet=cold?parchment:bakelite
  o.turn(0,0,H,[[.002,-.056],[.007,-.056],[.012,-.052],[.012,-.046],[.039,-.041],
    [.046,-.036],[.052,-.014],[.054,-.012],[.054,-.005],[.051,.002]],bonnet,305,14)
  o.bar([0,0,H-.051],[0,0,z],.0035,bonnet,20,6)
}

function plafond(api,o,H,tone,cold){
  // Ceiling press with a rolled metal margin, a frosted droplet held
  // by a threaded finial and the black line of the fibre washer.
  const metal=toneMetal(tone)
  o.turn(0,0,H,[[.113,-.066,.44],[.139,-.062],[.143,-.059],[.144,-.055],
    [.141,-.051],[.137,-.049,.56],[.137,-.032],[.141,-.027],[.147,-.026],
    [.151,-.022],[.15,-.014],[.139,-.01,.67],[.137,.002]],metal,300,30)
  glass(api,o,H,[[.011,-.163,.42],[.041,-.16,.94],[.083,-.142,1.22],
    [.108,-.122,1.11],[.127,-.093,.85],[.132,-.069,.52],[.132,-.057,.37]],
    cold?[1.81,2.08,2.18]:[1.984,1.346,.738],303,32)
  o.turn(0,0,H,[[0,-.183],[.007,-.181],[.01,-.176],[.008,-.169],
    [.018,-.165],[.02,-.16],[.014,-.158]],metal,300,11)
}

// The two baffles intercept glare while the bulb hangs in free air.
// Fit three thin suspension pins at equal angles inside the return rim.
function enamel(api,o,z,tone,H,cold){
  rose(o,H,z+.138,cold)
  const coat=tone<.36?[.036,.112,.081]:tone<.72?parchment:[.085,.137,.193]
  o.turn(0,0,z,[[.071,.106],[.049,.121],[.037,.126],[.031,.15],
    [.012,.157],[.01,.172],[.006,.174]],coat,305,16)
  o.turn(0,0,z,[[.073,.107],[.128,.096],[.161,.081],[.184,.062],
    [.194,.048],[.195,.044],[.193,.04],[.189,.04]],coat,305,40)
  glass(api,o,z,[[.188,.04,.64],[.181,.06,.88],[.156,.078,1.17],
    [.126,.092,1.28],[.066,.1,.76],[.027,.107,.5]],cold?[1.13,1.33,1.3]:[1.82,1.21,.69],303,40)
  bulb(o,z+.016,cold,true)
  for(let j=0;j<3;j++){
    const q=tau*(j/3+.125),x=.092*Math.cos(q),d=.092*Math.sin(q)
    o.bar([x,d,z+.105],[x,d,z-.049],.0021,tin,43,5)
    o.turn(x,d,z-.047,[[0,-.004],[.004,-.003],[.004,.003],[.003,.009]],tin,43,6)
  }
  for(const [h,r,g] of [[-.007,.146,.91],[-.045,.108,.63]]){
    const b=r>.12?r-.058:.033
    glass(api,o,z+h,[[b,.004,1.57*g],[b-.002,0,1.22*g],[b+.004,0,.91*g],
      [r-.012,.001,.63*g],[r-.004,.003,.98*g],[r,.009,.91*g],
      [r,.012,.67*g],[r-.004,.012,1.41*g],[r-.025,.005,1.67*g],[b,.004,1.54*g]],
      cold?[.668,.721,.766]:[.804,.644,.413],303,32)
  }
}

function lantern(api,o,z,tone,H,cold){
  rose(o,H,z+.084,false)
  const r=.186+.023*tone,h=.151+.03*tone
  const shape=[]
  for(let k=0;k<=16;k++){
    const theta=(k/16-.5)*2.59,sn=Math.sin(theta),cs=Math.cos(theta)
    shape.push([r*cs,h*sn,.435+.58*cs,.5+.51*sn])
  }
  glass(api,o,z,shape,cold?[1.532,1.734,1.692]:[1.836,1.237,.662],304,40)
  for(const sign of [-1,1]){
    const a=sign*h*Math.sin(1.295),R=r*Math.cos(1.295)
    o.turn(0,0,z+a,[[R+.004,-.003],[R-.001,-.003],[R-.002,.004],[R+.003,.004]],parchment,305,20)
    o.bar([sign*R,0,z+h*.966],[0,0,z+h*.91],.0023,tin,43,5)
    o.bar([sign*R,0,z+h*.966],[sign*R*.882,0,z-h*.968],.00145,tin,43,5)
    o.bar([sign*R,0,z-h*.966],[sign*R*.721,.012,z-h*.964],.00145,tin,43,5)
  }
  bulb(o,z,cold,true)
}

// Shared with other interiors. z is the practical centre, H the finished
// surface of the ceiling. For a flush-mounted bowl the latter determines z.
export function ceilingLamp(api,x,y,z,style='plafond',tone=.4,H=2.721,cold=false){
  const o=fitting(api,x,y)
  if(style==='paper')lantern(api,o,z,tone,H,cold)
  else if(style==='enamel')enamel(api,o,z,tone,H,cold)
  else plafond(api,o,H,tone,cold)
}

export function floorFixture({cloth=.5}={}){
  return cloth<.36?{style:'pleat',z:1.413}:cloth<.69?{style:'vellum',z:1.413}:{style:'bowl',z:1.72}
}

function plinth(o,metal,plain){
  o.shade(0,0,.003,.622,.618)
  o.turn(0,0,0,[[.139,.001],[.141,.003],[.141,.008],[.136,.012]],bakelite,20,24)
  const shape=plain?
    [[.139,.007],[.145,.01],[.146,.017],[.144,.021],[.129,.026],[.032,.04],[.018,.043]]:
    [[.136,.007,.47],[.144,.009],[.146,.012],[.145,.017],[.138,.022],[.13,.023,.47],
     [.121,.028],[.119,.032],[.114,.035],[.082,.038],[.068,.041],[.049,.049],
     [.047,.054],[.044,.056],[.033,.056,.62],[.03,.062]]
  o.turn(0,0,0,shape,metal,plain?305:300,32)
  if(plain){
    o.turn(0,0,0,[[.023,.04],[.024,.045],[.017,.054],[.014,.059],[.014,.083],
      [.012,.088]],bronze,300,14)
  }else{
    o.turn(0,0,0,[[.029,.056],[.031,.066],[.027,.073],[.022,.075,.52],
      [.027,.08],[.032,.095],[.031,.11],[.026,.127],[.018,.151],[.014,.169],
      [.017,.177],[.022,.18],[.023,.185],[.02,.191],[.016,.194,.55],
      [.019,.199],[.018,.206],[.013,.212]],metal,300,17)
  }
  // The flex leaves the rear of a moulded rubber grommet.
  o.bar([0,.13,.014],[0,.153,.014],.007,bakelite,20,9)
}

function uplighter(api,o,tone){
  const satin=tone>.53?[.124,.172,.143]:[.022,.023,.026]
  const metal=toneMetal(tone)
  plinth(o,satin,true)
  o.turn(0,0,0,[[.012,.079],[.012,.176],[.012,.68],[.012,1.22],
    [.012,1.436],[.012,1.608]],satin,305,14)
  for(const z of [.691,1.427]){
    o.turn(0,0,z,[[.012,-.005],[.013,-.004],[.013,.004],[.012,.006]],metal,300,12)
  }
  o.turn(0,0,1.56,[[.012,0],[.016,.006],[.019,.008],[.021,.031],
    [.029,.048],[.047,.062],[.059,.067],[.061,.071],[.06,.08],[.044,.082]],metal,300,21)
  glass(api,o,1.72,[[.045,-.087,.31,-1],[.072,-.075,.73,-.91],
    [.103,-.056,1.23,-.76],[.129,-.034,1.33,-.61],[.148,-.011,1.26,-.46],
    [.164,.014,1.06,-.29],[.169,.031,.84,-.16],[.171,.036,.71,-.11],
    [.179,.042,.56,-.075],[.179,.048,.42,-.036],[.174,.051,.76,-.01],
    [.17,.049,1.15],[.157,.012,1.58],[.124,-.031,1.94],[.041,-.076,1.26]],
    [2.216,1.633,.966],303,36)
  bulb(o,1.72)
  // Thumb dimmer beside the right hand seam.
  o.bar([.007,.004,1.177],[.028,.01,1.177],.009,metal,300,10)
  o.bar([.024,.009,1.177],[.035,.012,1.177],.014,satin,305,12)
}

function silk(api,o,tone,pleat){
  const metal=toneMetal(tone),upright=pleat?metal:bakelite,m=pleat?300:305
  plinth(o,upright,!pleat)
  o.turn(0,0,0,[[.0124,pleat?.21:.082],[.0124,.44],[.0124,.85],
    [.0124,1.14],[.0124,1.273]],upright,m,16)
  for(const z of [.805,1.173]){
    o.turn(0,0,z,[[.012,-.013],[.015,-.008],[.016,-.007],[.016,-.002],
      [.014,0,.49],[.015,.003],[.014,.009],[.012,.012]],metal,300,13)
  }
  // Duplex collar, knurled switch cup and ceramic screw socket.
  o.turn(0,0,1.24,[[.012,0],[.016,.006],[.017,.013],[.014,.016],
    [.02,.023],[.025,.029],[.024,.035],[.021,.038],[.02,.052],
    [.016,.056],[.017,.068],[.021,.08],[.018,.086]],metal,300,18)
  bulb(o,1.413)
  const a=1.268,b=1.515,R=.225,r=.109+.03*tone
  const lines=pleat?112:40,width=pleat?.011:.0008
  const tint=pleat?[2.159,1.388,.661]:[2.031,1.277,.561]
  glass(api,o,0,[[R,a,.93,0],[R-.005,a+.011,.97,.046],[r+.006,b-.011,.87,.954],
    [r,b,.63,1]],tint,pleat?301:302,lines,width)
  for(const [z,d] of [[a,R],[b,r]]){
    glass(api,o,z,[[d-.005,-.003,.24],[d+.001,-.003,.3],[d+.003,-.001,.61],
      [d+.003,.003,.68],[d-.006,.004,.48]],tint,303,40)
  }
  // A three-rod harp supports the top ring. The back is hollow and has
  // a visible illuminated bulb instead of a filled polygon underneath.
  for(const side of [-1,1]){
    let p=[0,0,1.302]
    for(const q of [[.046*side,0,1.306],[.055*side,0,1.322],[.055*side,0,1.455],
      [.047*side,0,1.486],[.026*side,0,1.503],[0,0,1.506]]){
      o.bar(p,q,.0026,metal,300,5)
      p=q
    }
  }
  for(let i=0;i<3;i++){
    const q=tau*(i/3+tone)
    o.bar([0,0,1.51],[r*Math.cos(q),r*Math.sin(q),b],.0023,tin,43,5)
  }
  o.turn(0,0,1.493,[[.005,0],[.01,.012],[.01,.019],[.005,.023],[.006,.032],
    [.009,.036],[.008,.042],[.004,.045],[0,.046]],metal,300,10)
  // The pull runs through the little side guide in the socket switch.
  o.bar([.014,.004,1.309],[.044,.014,1.309],.0037,metal,300,7)
  o.bar([.044,.014,1.309],[.044,.014,1.123],.00122,metal,300,5)
  o.turn(.044,.014,1.102,[[0,0],[.005,.001],[.006,.004],[.005,.012],[.003,.018],
    [.005,.02],[.004,.024],[.001,.026]],metal,300,8)
}

export function standingLamp(api,x,y,style='pleat',tone=.4,z0=0){
  const o=fitting(api,x,y,0,-1,z0)
  if(style==='bowl')uplighter(api,o,tone)
  else silk(api,o,tone,style==='pleat')
}

export function lightFittings(api,room){
  const {home,lampX,lampY,pendants}=room.custom
  const {style}=floorFixture(home)
  standingLamp(api,lampX,lampY,style,home.glass)
  for(const p of pendants)ceilingLamp(api,p.x,p.y,p.z,p.style,home.china,2.721,p.cold)
}

// A cubic Hermite path winds out of the jack and makes a loose loop on
// the carpet. Only the part lying on the floor casts a contact shadow.
export function standardFlex(api,s,jack,X,Y){
  const o=fitting(api,X,Y),k=jack-X
  const knots=[[k,-.57,.273],[k-.011*s,-.534,.204],[k-.044*s,-.454,.044],
    [k-.071*s,-.426,.012],[k-.12*s,-.406,.005],[.156*s,-.373,.005],
    [-.03*s,-.344,.005],[-.19*s,-.281,.005],[-.277*s,-.146,.005],
    [-.296*s,.048,.005],[-.236*s,.187,.005],[-.141*s,.223,.005],
    [-.049*s,.209,.005],[-.006*s,.176,.009],[0,.149,.014]]
  let last=knots[0]
  for(let i=0;i<knots.length-1;i++){
    const a=knots[Math.max(0,i-1)],b=knots[i],c=knots[i+1],d=knots[Math.min(i+2,knots.length-1)]
    for(let n=1;n<=4;n++){
      const t=n/4
      const p=b.map((v,j)=>v+.5*t*(c[j]-a[j]+t*(2*a[j]-5*v+4*c[j]-d[j]+t*(3*v-a[j]-3*c[j]+d[j]))))
      p[2]=Math.max(.0047,p[2])
      o.bar(last,p,.00368,bakelite,20,5)
      if(last[2]<.015&&p[2]<.015){
        const x=p[0]-last[0],y=p[1]-last[1],g=.009/Math.hypot(x,y)
        api.face(o.at(last[0]-y*g,last[1]+x*g,.0016),o.vec([x,y,0]),
          o.vec([2*y*g,-2*x*g,0]),[0,0,1],15,4,[-.061,.406,.409])
      }
      last=p
    }
  }
  o.turn(-.296*s,.048,0,[[.026,.001],[.031,.003],[.032,.009],[.031,.011],
    [.031,.016],[.029,.019],[.022,.02],[.021,.022],[.018,.024],[.014,.026],[0,.026]],
    bakelite,305,15)
}
