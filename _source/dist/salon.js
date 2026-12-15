import {fitSconce,luminaire,opalFS} from './opaline.js'
import {fitting} from './domestic.js'
import {hearth,marbleClock,stoneStock,garniture} from './hearth.js'
import {archiveFurniture,caningFS} from './salon-furniture.js'
import {salonLock,shoe,lockStyle,handleVS} from './salon-lock.js'
import {salonWindow,casementVS,casementFS} from './salon-window.js'
import {folioVS,archiveTab,archiveWork,deedPlan} from './salon-registre.js'
import {salonGrid} from './salon-grid.js'
import {planSuite} from './salon-plan.js'
import {salonRooms} from './salon-elevations.js'
import {draughtVS} from './salon-draught.js'
import {salonWing,arrangeLanding,landingSteps} from './palier.js'
import {dressLanding} from './palier-shell.js'
import {palierVS,palierFS} from './palier-finish.js'
// Bureau des hypothèques. Its original pair of salons has one clock.
// Dimensions in metres. In each room the outer window wall faces the return.
// The sound cue and the renderer share a door clock, including on long walks.
const wallD=.28
const opening=.927,axis=.896,top=2.69
const pi=Math.PI,up=[0,0,1],down=[0,0,-1],front=[0,1,0]
const tint=(c,a)=>c.map(x=>a*x)
const unit=v=>{const d=Math.hypot(...v)||1;return v.map(x=>x/d)}
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
const brass=[.47,.275,.093],old=[.209,.106,.032],ink=[.021,.016,.013]
const walnut=[.165,.068,.029],mahogany=[.086,.034,.019],baize=[.038,.106,.079]
const linen=[.685,.629,.495],ivory=[.86,.8,.69]
const paints=[
  // Limewash, boiserie, door leaves and the silk inset hangings.
  [[.61,.62,.584],[.371,.413,.396],[.235,.285,.293],[.241,.301,.292]],
  [[.688,.615,.499],[.48,.407,.314],[.412,.348,.258],[.449,.246,.161]],
  [[.585,.618,.566],[.346,.413,.332],[.206,.284,.221],[.299,.345,.258]],
  [[.7,.673,.581],[.527,.48,.393],[.407,.375,.322],[.314,.34,.401]],
  [[.535,.52,.463],[.181,.119,.076],[.127,.075,.042],[.404,.338,.239]]
]
function sample(n){
  return ()=>{
    n=n+0x9e3779b9|0
    let a=Math.imul(n^(n>>>16),0x7feb352d)
    a=Math.imul(a^(a>>>15),0x846ca68b)
    return ((a^(a>>>16))>>>0)/4294967296
  }
}
export function planSalon({id,seed,entry,sign,profile={},wall,node,aim,depth}){
  const grid=salonGrid(profile,salonWing(profile))
  if(grid)return planSuite({profile,entry,sign,wall,node,aim,depth},grid)
  const key=profile.seed??(seed^Math.imul(id+1,0x4577867))
  const dice=sample(key^0x9f73909)
  const {complexity=.56,ornament=.7,density=.5,lighting=.58,wear=.3,age=.6,
    cleanliness=.7,weirdness=.5,clutter=.44,disorder=.34}=profile
  const height=3.86+.415*complexity+.628*dice()
  const c=clamp(entry+sign*(1.93+1.04*dice()),-8.5,8.5)
  const palette=Math.floor(dice()*paints.length)
  const shape=dice(),wood=dice(),lit=dice()
  // Choose the apartment as a whole before fitting either salon. The
  // spacing of the three doors increases with the size of the front suite.
  // Deriving pitch from the crossing lets every moving fitting reconstruct
  // the hinge line without needing another per-vertex attribute.
  const wing=salonWing(profile),front=wing?.before,rear=wing&&!front
  const prefix=front?wing.add:0
  const hinge=14.29+3.26*dice()+prefix,pitch=3.24+.17*(hinge-prefix-15.48)
  const half=5.72+1.972*(.31*complexity+.69*dice())
  const run=8.78+2.32*(.28*complexity+.72*dice()),L=run-wallD
  const exit=c+sign*pitch,A=hinge-run,B=hinge+run
  const hw=1.63+.59*(.56*complexity+.44*dice())
  const bays=Math.min(4,2+Math.floor(2.996*(.32*complexity+.68*dice())))
  const sash=Math.min(2.358,L/bays*.678,1.71+complexity*.38+dice()*.343)
  const pediment=Math.floor(dice()*3),mantel=dice(),arms=4+Math.round(1.63*ornament+2.46*dice())
  // Some second offices were closed for the evening. Drawn curtains and
  // unlit shades leave corresponding gaps in indirect light and floor gloss.
  const dark=lit<.23+.143*wear?2:lit>.901?1:0,court=dice()
  const day=court<.39
  const outer=Math.min(half-.72,Math.max(half-.997,pitch+1.49))
  const clerks=dice(),recess=dice(),drape=dice()
  const custom={type:'salon',motions,c,sign,height,hinge,pitch,palette,shape,wood,lit,hw,key,
    half,run,L,bays,sash,arms,pediment,mantel,dark,court,day,outer,clerks,recess,drape,
    complexity,ornament,density,lighting,wear,age,cleanliness,weirdness,clutter,disorder,
    ball:{x:c,y:hinge},noAuto:true,practicals:[],stops:[],desks:[],presses:[]}
  const join=(x,w,y,Y,H)=>{for(const s of [-1,1])wall(x+s*w,y,x+s*(w+.21),Y,0,H)}
  const cross=(x,y,w,gaps,z,H,d=.28)=>{
    let edge=x-w
    for(const [a,b] of gaps){
      wall(edge,y,a-b,y+d,0,H)
      wall(a-b,y,a+b,y+d,z,H)
      edge=a+b
    }
    wall(edge,y,x+w,y+d,0,H)
  }
  if(!front)join(entry,hw,.16,A-wallD,2.96)
  if(!rear)join(exit,hw,B,depth-.16,2.96)
  join(c,half,A,B-wallD,height)
  if(!front)cross(entry,0,hw,[[entry,1.20]],2.25,2.96,.16)
  cross(c,A-wallD,half,[[entry,1.16]],2.46,height)
  cross(c,hinge-wallD,half,[-1,0,1].map(s=>[c+s*pitch,opening]),top,height)
  cross(c,B-wallD,half,[[exit,opening]],top,height)
  if(!rear)cross(exit,depth-.16,hw,[[exit,1.20]],2.25,2.96,.16)
  const light=(...source)=>custom.practicals.push(source)
  // Foyer and clerk's passage. The through portals stay low when these
  // offices have improbably tall ceilings.
  for(const [x,y,Y] of [[entry,0,A-wallD],[exit,B,depth]]){
    if(y===0?front:rear)continue
    for(const k of [.27,.76])light(x,y+(Y-y)*k,2.462,.916,1.17,.975,.704,.17,.17)
  }
  for(const y of [A,hinge]){
    const first=y===A,active=dark!==(first?1:2)
    if(active)light(c,y+L*.5,height-1.11,1.84+.111*arms,1.199,.972,.729,.557,.557)
    for(const s of [-1,1]){
      if(active||s===sign)
        light(c+s*pitch*.5,y+L-.287,2.34,.874,1.22,.897,.531,.149,.16)
      const u=first&&s===sign?s*outer:s*pitch*.5
      if(active||s===-sign)
        light(c-u,y+.287,2.34,.672,1.18,.916,.63,.149,.16)
    }
    const spill=(day?2.36:.845+wood*.488)*sash/1.903*(.923+.286*drape)
    for(let i=0;i<bays;i++)light(c+sign*(half-.24),y+L*(i+.5)/bays,2.411,
      spill,...(day?[.692,.852,1.113]:[.444,.692,1.238]),.25,.798)
    if(active)for(const t of [.235,.765])light(c-sign*(half-.27),y+L*t,2.27,.657,1.24,.904,.496,.14,.15)
    const clear=half-pitch-opening
    const cabinet=Math.min(1.587,clear-.619)
    if(cabinet>1.077&&density>.438)for(const side of [-1,1]){
      if(side===1&&density<.837)continue
      custom.presses.push({x:c+sign*side*(half-clear*.5-.03),y:y+L-.362,
        side,w:cabinet,copy:!first})
    }
    if(density>.075){
      const x=c-sign*(2.886+.89*shape),Y=y+L*(.508+.135*clerks)
      custom.desks.push({x,y:Y,copy:y===hinge})
      light(x-.655,Y-.165,1.10,.373,1.31,.939,.541,.112,.066,'banker')
    }
  }
  // The tenant has a desk in the same position in both offices.
  const points=[[entry,0]]
  const mark=(...p)=>{points.push(p);node(...p)}
  if(front)arrangeLanding(custom,wing,entry,.16,A-wallD,wall,mark,aim)
  const desk=custom.desks[0]
  if(!wing&&desk&&clutter>.18&&sample(key^0xea59e7c)()>.688-.421*weirdness){
    // Leave the entrance on the desk side. Approach the ledger, then turn
    // towards the three doors on a route in front of the projecting lip.
    const x=desk.x+sign*.182,y=Math.min(desk.y-1.08,hinge-5.51)
    mark(entry,A+.84,1.01)
    mark(x,A+1.783,.78)
    mark(x,y,.37)
    mark(c,y,.521)
    custom.stops.push({type:'folio',x,y,atX:desk.x-.044,atY:desk.y-.012,z:.826,sign})
  }else{
    mark(entry,A+1.48,1.22)
    mark(c,A+1.48,1.17)
  }
  mark(c,hinge+L*.689,1.22)
  mark(exit,hinge+L*.689,1.26)
  custom.stops.push({type:'enfilade',x:c,y:hinge-4.88,atX:c,atY:hinge,z:1.55,sign},
    {type:'reprise',x:c,y:hinge+4.45,atX:c,atY:hinge,z:1.55,sign})
  aim(c,hinge);aim(exit,B)
  if(rear)arrangeLanding(custom,wing,exit,B,depth-.16,wall,mark,aim)
  mark(exit,depth-1.16)
  landingSteps(custom,[...points,[exit,depth]])
  custom.mirrors??=[]
  for(const y of [A,hinge]){
    const x=c-sign*(half-.058),h=height-2.065
    custom.mirrors.push({point:[x,y+L*.5,1.481+h*.5],normal:[sign,0,0],
      coating:'silver',width:1.679,height:h,region:[c-half,y,c+half,y+L]})
  }
  return {exit,door:2.4,custom}
}

// The six leaves have separate hold angles, acceleration and closing times.
// The last two beats begin on the second cue (encounter = 20). Only a walked
// threshold can advance that cue, even if the viewer stopped to look around.
const motions=[
  [.254,1.96,.68,.48,1.57],[.676,2.38,.246,.21,1.09],
  [1.73,3.54,.455,1.33,2.446],[2.179,3.73,1.247,.74,2.079],
  [3.286,5.56,1.574,1.61,3.066],[4.173,6.242,1.544,2.31,3.759]
]
// Exporting the same hinge poses for the mesh/path regression.
export function salonAngle(index,t){
  const ease=(a,b,t)=>{const u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)}
  const [a,b,angle,d,e]=motions[index]
  const u=ease(a,b,t),v=ease(d,e,t-20),k=Math.max(0,t-b)
  return (angle*u+.031*Math.sin(10.47*k)*Math.exp(-4.4*k))*(1-v)
}
const glNum=n=>n.toFixed(5)
const motionGL=`    vec3 a=vec3(0.);
    vec2 b=vec2(0.);
    ${motions.map(([s,t,angle,c,d],i)=>'if(leaf=='+i+'){a=vec3('+[s,t,angle].map(glNum).join(',')+');b=vec2('+[c,d].map(glNum).join(',')+');}').join('\n    ')}
    float dt=max(0.,encounter-a.y);
    float swing=(a.z*smoothstep(a.x,a.y,encounter)+.031*sin(dt*10.47)*exp(-4.4*dt))*(1.-smoothstep(b.x,b.y,encounter-20.));
`
export const salonVS=`
  ${palierVS}
  ${casementVS}
  ${draughtVS}
  ${folioVS}
  if(kind==178||kind==185||kind==988)local.y=point.y;
  if(kind>=160&&kind<=177){
    int leaf=(kind-160)/3;
    float q=gameBall.z;
    float side=(leaf%2==0?1.:-1.)*q;
    float pitch=3.24+.17*(mod(gameBall.y-14.,4.8)-1.48);
    vec2 pivot=gameBall.xy+vec2(q*(leaf<2?pitch:leaf<4?-pitch:0.)+side*.896,0.);
    ${motionGL}
    ${handleVS}
    float co=cos(swing),si=-side*sin(swing);
    mat2 hingeRotation=mat2(co,si,-si,co);
    P.xy+=hingeRotation*(point.xy+shift-pivot)-(point.xy-pivot);
    N.xy=hingeRotation*N.xy;
    // The varnish is evaluated in the unrotated door's frame.
    L*=1.-.175*(1.-co)+.124*N.x*q*(1.-co);
    kind=finishIndex==0?828:finishIndex==1?182:20;
  }
  if(kind==828){
    float pitch=3.24+.17*(mod(gameBall.y-14.,4.8)-1.48);
    float x=point.x-gameBall.x;
    local.x=abs(x-pitch*clamp(floor(x/pitch+.5),-1.,1.));
  }
`
export const salonFS=`
  ${palierFS}
  ${casementFS}
  }else if(kind==178||kind==185||kind==988){
    // Point de Hongrie. Each chevron is sawn from a separate piece of oak.
    // Fractional edge coverage keeps the narrow seams visible without moire.
    vec2 q=local.xy-gameBall.xy;
    // The floor carries the measured plan, including how many casements
    // reflect in the wax. Encode unlit rooms with a negative span.
    float rooms=abs(uv.x);
    float width=mod(rooms,8.),lengthY=abs(uv.y)-.28;
    float count=2.+mod(floor(rooms/8.),4.);
    float pitch=3.24+.17*(mod(gameBall.y-14.,4.8)-1.48);
    bool hall=kind!=185;
    float col=floor(q.x/.561);
    float signum=mod(col,2.)*2.-1.;
    float u=fract(q.x/.561);
    float y=(q.y-signum*q.x)/.122;
    float board=floor(y);
    float r=hash(vec2(col,board)),s=hash(vec2(col,board)+vec2(3.9,6.8));
    vec2 grain=vec2((q.x+q.y*signum)*.461,(q.y-signum*q.x)*3.42)+vec2(r,s);
    float join=.561*min(u,1.-u),lip=.086*min(fract(y),1.-fract(y));
    // The mitered border and inlays follow the actual skirting.
    float parallel=abs(q.x)-width;
    float crosswise=min(abs(q.y),abs(q.y+.28));
    crosswise=min(crosswise,min(abs(q.y+abs(uv.y)),abs(q.y-lengthY)));
    // A cut-up apartment carries distances to both pairs of walls.
    // The oak inlay returns around every bay, including the side rooms.
    if(kind==988){parallel=-uv.x;crosswise=uv.y;}
    float e=min(-parallel,crosswise);
    if(!hall){
      // Narrow English boards were laid when the service passage was built.
      vec2 p=q*vec2(7.46,.748);
      p.y+=hash(vec2(floor(p.x),11.));
      vec2 id=floor(p);
      r=hash(id);s=hash(id+vec2(.51,.682));
      grain=q.yx*vec2(.492,5.806)+vec2(r,s);
      vec2 edgeDist=.5-abs(fract(p)-.5);
      join=edgeDist.x*.134;
      lip=edgeDist.y*1.336;
      e=-1.;
    }else if(e<.278){
      grain=(-parallel<crosswise?q.yx:q)*vec2(.57,6.25);
      join=min(abs(e-.144),abs(e-.27));lip=.16;
      s=.47;r=.37;
    }
    vec3 fiber=tex(patina,grain*.85);
    float pores=tex(carpet,grain*vec2(.47,.916)).g;
    float axis=grain.y+.043*(fiber.b-.52)+.014*sin(13.*grain.x);
    float rings=sin(57.*axis+fiber.g*1.46);
    float split=1.-smoothstep(.059,.54,abs(rings-.55));
    float detail=1.-smoothstep(.017,.168,fwidth(grain.y));
    float score=max(line(lip,.00167),line(join,.00148));
    float polish=.95-.54*smoothstep(.15,.775,finish.r)-.16*upkeep.z;
    float waviness=.88+.16*fiber.g+.22*(pores-.48)+(.096*rings-.16*split)*detail;
    c=vec3(1.,.989,.976)*waviness*(.73+.353*r+.21*s);
    c*=1.-.195*muck-.76*score;
    if(e>0.){
      float inlay=.76*line(e-.246,.0054)+.48*line(e-.222,.0025);
      c*=1.-inlay;
      c+=vec3(.408,.222,.072)*line(e-.236,.0043);
    }
    vec2 jitter=vec2(.017*(s-.5),.016*(r-.5))+.034*(fiber.gb-.5)+.028*(finish.gb-.5);
    vec3 refl=reflect(-v,normalize(n+vec3(jitter,.0)));
    float gloss=.058+.096*(1.-polish)+.047*score;
    // Grazing reflection of the high casements and their masonry piers.
    float incidence=refl.x*gameBall.z;
    float t=(width-q.x*gameBall.z)/max(.001,incidence);
    vec3 bounce=vec3(0.);
    float yy=q.y<-.28?q.y+abs(uv.y):q.y;
    if(kind==178&&t>0.&&t<24.&&incidence>.01&&e>=0.){
      float height=t*refl.z;
      float station=yy+t*refl.y;
      float bay=abs(fract(station*count/lengthY)-.5);
      float smear=.026+.31*gloss*t;
      float shape=(1.-smoothstep(.218-smear*.23,.26+smear*.23,bay));
      shape*=smoothstep(.54-smear,.78+smear,height)*(1.-smoothstep(3.06-smear,3.38+smear,height));
      shape*=smoothstep(.36,1.,station)*(1.-smoothstep(lengthY-.98,lengthY-.28,station));
      shape*=1.-.6*exp(-bay*23.)-.25*exp(-abs(height-2.67)*11.);
      bounce=(rooms>32.?vec3(.122,.166,.232):vec3(.034,.063,.109))*max(0.,shape)*pow(1.-facing,1.32);
    }
    if(kind==178&&(q.y<-.28?uv.x>0.:uv.y>0.)){
      // Wide lobe around the central chandelier. A cut end of each floor
      // block tilts the wax reflection very slightly across the grain.
      vec3 source=vec3(-q.x,lengthY*.5-yy,3.);
      float along=max(0.,dot(source,refl));
      vec3 offset=source-along*refl;
      float spot=1.+dot(offset,offset)/sqr(.31+.86*gloss*along);
      bounce+=vec3(.091,.059,.034)*smoothstep(.1,2.,along)/(spot*spot);
    }
    float filmWeight=polish*(1.-.87*score)*smoothstep(.004,.064,L.g);
    polished=filmWeight;
    spec=bounce*filmWeight;
    highlight(refl,gloss,.118*filmWeight);
    if(kind==178&&q.y>-.95&&q.y<1.38){
      // Both leaf shadows are tied to the same hinges and closing clock as
      // the mouldings. The immediate contact stays dark on polished boards.
      float which=clamp(floor(q.x/pitch+.5),-1.,1.);
      float shadow=0.;
      for(int k=0;k<2;k++){
        int leaf=(which==0.?4:which*gameBall.z>0.?0:2)+k;
        float side=(k==0?1.:-1.)*gameBall.z;
        ${motionGL}
        vec2 D=vec2(-side*cos(swing),sin(swing));
        vec2 d=q-vec2(pitch*which+side*.896,-.026);
        vec2 gap=d-clamp(dot(d,D),0.,.892)*D;
        float separation=length(gap);
        float contact=.59*exp(-22.*separation)+.286*exp(-3.9*separation);
        shadow=max(shadow,contact);
      }
      irradiance*=1.-shadow;
      spec*=1.-shadow;lobeGain*=1.-shadow;
      float leading=1.-smoothstep(.51,.919,abs(q.x-pitch*which));
      irradiance+=vec3(.017,.013,.007)*leading*(1.-shadow)*exp(-abs(q.y)*1.62);
    }

  ${opalFS}
  }else if(kind==179||kind==180||kind==828){
    // Distemper on a plaster ground and old, brushed egg-shell paint.
    vec2 side=abs(n.z)>.72?local.xy:vec2(local.x+local.y,local.z);
    // The survey plaster map has a floor-to-ceiling gradient. On the
    // underside of the ceiling use two uncorrelated scales of stipple.
    vec2 sampleUV=kind==180?mat2(.729,.416,-.416,.729)*side:side*vec2(2.81,.517);
    vec3 grain=tex(patina,sampleUV);
    vec3 tooth=tex(carpet,side*1.229+vec2(.31,.43));
    float base=.921+.119*grain.g+.143*(tooth.g-.49)+.096*(finish.b-.4)-.09*muck;
    c=vec3(base)*(1.-.107*lower);
    // Faint grey in the recessed field at the cut edge of the moulding.
    if(uv.x>1.5){
      vec2 panelUV=uv-vec2(2.,0.);
      float join=min(min(panelUV.x,1.-panelUV.x),min(panelUV.y,1.-panelUV.y));
      float returnLight=.242*exp(-join*51.)+.08*exp(-join*11.);
      c*=1.-returnLight*(1.+.282*muck);
    }
    c*=1.-.17*upkeep.z*lower*(.76+grain.r)*muck;
    vec3 bump=normalize(n+.027*(grain.gbr-.48));
    float level=kind==180?.007:.072;
    if(kind==828){
      // A hard, brushed enamel gradually polished by the same hand.
      // Keep stiles and rails in the leaf's own coordinates.
      vec2 door=local.xz;
      float rails=step(abs(door.y-.919),.088)+step(door.y,.161)+step(2.548,door.y);
      vec2 aligned=mix(door,door.yx,rails);
      vec3 brush=tex(patina,aligned*vec2(12.37,.691));
      vec3 scratch=tex(wear,door*vec2(3.313,2.617));
      vec2 finger=(door-vec2(.097,1.021))*vec2(6.76,4.76);
      float palm=exp(-dot(finger,finger));
      float shoe=exp(-abs(door.y-.173)*8.71);
      float rubbed=palm+.78*shoe;
      float rim=exp(-62.*min(abs(door.x-.892),abs(door.x-.009)));
      float fleck=smoothstep(.698,.864,.628*brush.r+.573*scratch.g);
      float chip=upkeep.z*fleck*clamp(.431*rubbed+.879*rim,0.,1.);
      c*=1.+.147*(brush.g-.524)-.104*shoe-.14*rim;
      c*=1.-.39*upkeep.z*rubbed*(.34+.633*scratch.b);
      c*=1.-vec3(.292,.591,.704)*chip;
      level+=.073*palm+.064*brush.b;
      bump=normalize(bump+.034*(brush.rbg-.51));
    }
    highlight(reflect(-v,bump),.141+.116*grain.r,level*smoothstep(.038,.216,L.g));
  }else if(kind==181){
    // The dirty privacy glass still passes a low-frequency image of
    // the service court. The opposing facade slides at grazing angles.
    vec2 g=plane*vec2(.584,.69);
    vec3 runoff=tex(patina,vec2(g.x*2.7,g.y*.38));
    vec3 dust=tex(wear,g*2.63);
    vec2 tangent=abs(n.x)>.59?vec2(v.y,v.z):vec2(v.x,v.z);
    vec2 beyond=plane-tangent*4.376/max(.38,facing)+.146*(runoff.gb-.5);
    vec2 court=beyond*vec2(.398,.286);
    vec2 sash=abs(fract(court)-.5);
    float shaped=(1.-smoothstep(.143,.283,sash.x))*(1.-smoothstep(.224,.371,sash.y));
    float lintel=1.-smoothstep(.12,.21,abs(sash.y-.306));
    float mullion=1.-smoothstep(.008,.066,sash.x);
    float lightwell=smoothstep(.694,.86,hash(floor(court)));
    float eaves=smoothstep(8.7,10.4,beyond.y+.194*sin(plane.x*.938));
    float aperture=shaped*(1.-.53*mullion)*(1.-.493*lintel)*(1.-eaves);
    float frame=smoothstep(.012,.134,edge(.5-box));
    float stain=.689+.463*runoff.g+.127*dust.g-.27*muck;
    float frost=.342+.129*uv.y+.108*frame-.156*aperture+.162*eaves;
    c=vec3(frost*stain)+vec3(.373,.214,.087)*aperture*lightwell;
    float haze=.312*exp(-abs(uv.y-.006)*17.)+.197*exp(-edge(.5-box)*26.);
    c*=1.-haze-.149*line(abs(uv.x-.5),.008)-.137*line(uv.y-.743,.011);
    vec3 wrinkle=normalize(n+vec3(.013,.041,.064)*(runoff.gbr-.52));
    highlight(reflect(-v,wrinkle),.083,.132);
    spec+=vec3(.163,.073,.023)*aperture*lightwell;
    spec+=vec3(.024,.029,.031)*pow(1.-facing,3.);
  }else if(kind==184){
    // Acid-etched opaline diffusers, denser at the necks and on the rim.
    float fall=.397+.63*pow(facing,.56);
    float sand=tex(patina,plane*4.77).b;
    float grime=1.-upkeep.x;
    float diffuseTint=.628+.181*n.z+.119*abs(n.y);
    c=vec3(1.,.925,.817)*fall*diffuseTint*(.94+.14*sand-.168*grime*finish.g);
    highlight(reflect(-v,n),.153,.039);

  }else if(kind==182){
    // Gilt against ebonised steel. The narrow edges pick up a pane
    // of cool sky between the wall and the warmer overhead lamps.
    vec3 marks=tex(wear,plane*vec2(4.33,1.52));
    vec3 r=reflect(-v,normalize(n+.027*(marks.gbr-.51)));
    float tarnish=smoothstep(.162,.697,marks.r*.481+finish.r+.156*abrasion);
    float band=smoothstep(-.31,.119,r.z)*(1.-.61*smoothstep(.571,.919,r.z));
    float glimpse=pow(abs(r.x),11.)*(.92+.48*smoothstep(.012,.26,r.z));
    float rail=exp(-19.*abs(r.z+.117));
    float rim=pow(1.-facing,3.);
    c=vec3(.518+.493*band+.27*marks.b-.244*muck-.173*tarnish);
    c.b+=.112*tarnish;
    lobeTint=vec3(1.,.806,.467)*smoothstep(.001,.09,L.g);
    highlight(r,.043+.083*tarnish+.044*marks.g,.927);
    spec=lobeTint*(.087*pow(abs(r.z),7.)+.045*rail+.078*rim+.144*glimpse)*(.942-.514*tarnish);
  ${caningFS}
  }else if(kind==183){
    // Basket damask over silk. The alternating weft changes from a
    // dark pattern to a silvered one under the light from the casement.
    vec2 wall=vec2(local.x+local.y,-local.z);
    vec3 silk=tex(patina,wall*vec2(3.41,.671));
    vec2 atlas=(wall+.00194*(silk.gb-.5))/vec2(.476,.62);
    float sprig=tex(brocade,atlas).g;
    float stroke=tex(brocade,atlas+vec2(.0021,.0017)).g;
    float sateen=pow(1.-facing,1.81);
    float thread=(sprig-stroke)*.158;
    float motif=sprig*(.337*sateen-.131+.231*max(v.z,0.));
    c=vec3(.862+.173*finish.g+.218*silk.b-.09*muck+thread);
    c+=vec3(1.,.959,.749)*motif;
    float field=min(.5-box.x,.9*(.5-box.y));
    c*=1.-.24*exp(-field*74.)-.083*exp(-field*16.);
    c*=1.-.335*muck*upkeep.z*lower;
    vec3 R=reflect(-v,normalize(n+.044*(silk.bgr-.5)));
    highlight(R,.257-.104*sprig,.036+.061*sprig);

`


// Local elevations: u across, d towards the viewer, z up. The profile
// sweep, panel mitres and turned fittings all use this same coordinate frame.
function shop(api,x,y,nx=0,ny=-1,offset=0){
  // At the last two false doors the visibility wall continues behind
  // the panelling. Sample on the illuminated side of its reveal.
  const probe=(x,y,z,n,floor)=>api.light(x+nx*offset,y+ny*offset,z,n,floor)
  const at=(u,d,z)=>[x-ny*u+nx*d,y+nx*u+ny*d,z]
  const rot=([u,d,z])=>[-ny*u+nx*d,nx*u+ny*d,z]
  function paint(p,n,col,m,ao=1,base=null){
    if(m===21||m===181||m===184||m===816)return col
    const light=base||probe(...p,n,m===178)
    const k=ao*(.872+.121*n[2])
    return col.map((v,i)=>v*k*(light[i]+(i===2?.061:.043)))
  }
  function put(q,n,col,m,ao=1,a=0,b=0,base=null){
    const p=at(...q),N=rot(n)
    return api.vert(p,N,m,a,b,paint(p,N,col,m,ao,base))
  }
  function plane(q,u,v,n,col,m=179,step=5,ao=1,base){
    const field=(m===179||m===828||m>=160&&m<=177&&(m-160)%3===0)&&
      Math.abs(n[1])>.99&&u[0]>.218&&v[2]>.191
    const U=Math.max(1,Math.ceil(Math.hypot(...u)/step)),V=Math.max(1,Math.ceil(Math.hypot(...v)/step))
    for(let i=0;i<=V;i++)for(let j=0;j<=U;j++){
      const a=j/U,b=i/V
      const t=[q[0]+u[0]*a+v[0]*b,q[1]+u[1]*a+v[1]*b,q[2]+u[2]*a+v[2]*b]
      const k=put(t,n,col,m,ao,a+(field?2:0),b,base)
      if(i&&j)api.quad(k-U-2,k-U-1,k-1,k)
    }
  }
  const panel=(u,d,z,w,h,col,m=179,step=.39,ao=1,n=front)=>plane([u-w/2,d,z],[w,0,0],[0,0,h],n,col,m,step,ao)
  function box(u,d,z,w,b,h,col,m=179,step=6,showBack=true){
    const i=u-w/2,j=d-b/2,k=z-h/2,du=[w,0,0],dv=[0,b,0],dz=[0,0,h]
    plane([i,j,k+h],du,dv,up,col,m,step)
    if(k>.001)plane([i,j,k],du,dv,down,col,m,step,.84)
    plane([i,j,k],dv,dz,[-1,0,0],col,m,step,.89)
    plane([i+w,j,k],dv,dz,[1,0,0],col,m,step,.86)
    plane([i,j+b,k],du,dz,front,col,m,step)
    if(showBack)plane([i,j,k],du,dz,[0,-1,0],col,m,step)
  }
  function bar(a,b,r,col=brass,m=182,sides=8){
    const p=at(...a),q=at(...b),N=rot(front)
    const l=paint(p,N,col,m)
    // The hinges, steam pipes, rails and cupboard pulls use a continuous
    // finish. Weld their last generated segment to the initial pair.
    const W=unit(q.map((v,i)=>v-p[i]))
    const U=unit(Math.abs(W[2])>.94?[0,-W[2],W[1]]:[-W[1],W[0],0])
    const V=[W[1]*U[2]-W[2]*U[1],W[2]*U[0]-W[0]*U[2],W[0]*U[1]-W[1]*U[0]]
    let first
    for(let i=0;i<sides;i++){
      const a=i*2*pi/sides,c=Math.cos(a),s=Math.sin(a)
      const n=[c*U[0]+s*V[0],c*U[1]+s*V[1],c*U[2]+s*V[2]]
      const x=r*n[0],y=r*n[1],z=r*n[2]
      const k=api.vert([p[0]+x,p[1]+y,p[2]+z],n,m,0,0,l)
      api.vert([q[0]+x,q[1]+y,q[2]+z],n,m,0,1,l)
      if(!i)first=k
      else api.quad(k-2,k-1,k,k+1)
      if(i+1===sides)api.quad(k,k+1,first,first+1)
    }
  }
  // Mitred trim. The ridge curves come from the section of a single
  // cutter, carried continuously across the four corners without end caps.
  function frame(u,d,z,w,h,profile,col,m=179,side=1){
    const ends=[[-1,-1],[1,-1],[1,1],[-1,1]]
    const base=probe(...at(u,d+.043*side,z+h/2),rot([0,side,0]))
    // The small beads are quarter-round cutters. Carry tangents through
    // adjoining rows of the curve, with the crease at each mitre intact.
    if(profile===sunk||profile.length===5&&profile[4][1]>=0){
      for(let edge=0;edge<4;edge++){
        const s=[0,1,0,-1][edge],t=[-1,0,1,0][edge]
        const end=profile.length-1
        const levels=profile===sunk?[.362,.657,1.286,1.247,.53,1.123,.56]:[.538,.947,1.235,.869,.516]
        for(let l=0;l<=end;l++){
          const [q,p]=profile[l],a=profile[Math.max(0,l-1)],b=profile[Math.min(end,l+1)]
          const n=unit([(b[1]-a[1])*s,(b[0]-a[0])*side,(b[1]-a[1])*t])
          const gain=levels[l]*(.95+n[2]*.31+n[0]*.036)
          for(let k=0;k<2;k++){
            const [sx,sy]=ends[(edge+k)%4]
            const v=put([u+sx*(w/2-q),d+side*p,z+h/2+sy*(h/2-q)],n,col,m,gain,k,l/end,base)
            if(l&&k)api.quad(v-3,v-2,v-1,v)
          }
        }
      }
      return
    }
    for(let j=1;j<profile.length;j++){
      const [a,b]=profile[j-1],[i,f,gain=1]=profile[j]
      for(let edge=0;edge<4;edge++){
        const s=[0,1,0,-1][edge],t=[-1,0,1,0][edge]
        const n=unit([(f-b)*s,(i-a)*side,(f-b)*t])
        for(let l=0;l<=1;l++)for(let k=0;k<=1;k++){
          const [sx,sy]=ends[(edge+k)%4],q=l?i:a,p=l?f:b
          const v=put([u+sx*(w/2-q),d+side*p,z+h/2+sy*(h/2-q)],n,col,m,
            gain*(.95+n[2]*.31+n[0]*.036),k,l,base)
          if(l&&k)api.quad(v-3,v-2,v-1,v)
        }
      }
    }
  }
  // Sweep one cutter section in a straight line or around a spindle.
  // Interpolate across small changes of tangent. Sharper edges retain
  // separate normals and the pocket shade of the deeper cut.
  function profilePath(shape){
    return shape.slice(1).map(([A,B,g=1],i)=>{
      const [a,b]=shape[i],l=Math.hypot(A-a,b-B)
      return [(A-a)/l,(b-B)/l,g]
    })
  }
  function mould(u,d,z,w,shape,col,m=179,step=.763){
    const count=Math.ceil(w/step)
    const path=profilePath(shape)
    function row([h,r],[x,y,g]){
      const normal=unit([0,x,y])
      let k
      for(let i=0;i<=count;i++)
        k=put([u+w*(i/count-.5),d+r,z+h],normal,col,m,g,i/count,0)
      return k-count
    }
    let last
    for(let i=0;i<path.length;i++){
      const p=path[i],q=path[i+1]
      const prev=last??row(shape[i],p)
      const merge=q&&Math.abs(q[2]-p[2])<.246&&p[0]*q[0]+p[1]*q[1]>.61
      const next=row(shape[i+1],merge?[p[0]+q[0],p[1]+q[1],(p[2]+q[2])*.5]:p)
      for(let j=0;j<count;j++)api.quad(prev+j,next+j,prev+j+1,next+j+1)
      last=merge?next:undefined
    }
  }
  // Share each lathe ring between the adjoining tangents of rounded forms.
  // Creased mouldings, gain changes and the painted radiator's segment UVs
  // still need separate vertices on the two sides of the tool cut.
  function turn(u,d,z,shape,col,m=182,segs=14,flutes=0,depth=.07){
    const base=probe(...at(u,d,z),rot(front))
    const path=profilePath(shape)
    let last
    function ring([h,r],[x,y,g],t){
      let start
      for(let i=0;i<segs;i++){
        const theta=2*pi*i/segs,cs=Math.cos(theta),sn=Math.sin(theta)
        const scallop=flutes?depth*Math.sin(flutes*theta):0
        const radial=r*(1+scallop)
        const slope=flutes?depth*flutes*Math.cos(flutes*theta)/(1+scallop):0
        const n=unit([x*(cs+sn*slope),x*(sn-cs*slope),y])
        const v=put([u+cs*radial,d+sn*radial,z+h],n,col,m,
          g*(.86+.21*sn-.08*cs+scallop),i/segs,t,base)
        if(!i)start=v
      }
      return start
    }
    for(let i=0;i<path.length;i++){
      const p=path[i],q=path[i+1]
      const prev=last??ring(shape[i],p,0)
      const merge=m!==827&&q&&p[2]===q[2]&&p[0]*q[0]+p[1]*q[1]>.211
      const next=ring(shape[i+1],merge?[p[0]+q[0],p[1]+q[1],p[2]]:p,1)
      for(let k=0;k<segs;k++){
        const l=(k+1)%segs
        api.quad(prev+k,next+k,prev+l,next+l)
      }
      last=merge?next:undefined
    }
  }

  function word(text,u,d,z,h,col,w,opts={font:'serif'}){
    api.letter?.(text,at(u,d,z),rot(front),h,col,w,opts)
  }
  function shade(u,d,z,w,b,opacity=1){
    const p=at(u-w/2,d-b/2,z)
    api.face(p,rot([w,0,0]),rot([0,b,0]),up,15,20,[opacity,opacity,opacity])
  }
  function wallShade(u,d,z,w,h,opacity){
    api.face(at(u-w/2,d,z-h/2),rot([w,0,0]),[0,0,h],rot(front),15,20,
      [.5,.5,-opacity])
  }
  return {at,rot,wallShade,put,plane,panel,box,bar,frame,mould,turn,word,shade,quad:api.quad}
}

const bead=[[0,0],[.008,.011,.64],[.015,.014,1.22],[.024,.007,1.09],[.029,0,.59]]
const sunk=[[0,0],[.004,.003,.43],[.018,.021,1.05],[.031,.02,1.24],[.039,.011,.69],[.048,.013,1.19],[.07,.001,.79]]
const casing=[[0,0],[.011,.023,.55],[.025,.028,1.1],[.034,.018,1.21],[.086,.021,.78],[.105,.036,1.21],[.128,.041,1.11],[.145,.009,.63]]
const plinth=[[.002,.058],[.019,.043,1.16],[.056,.043,.66],[.061,.035,1.15],[.178,.035,.87],[.191,.046,1],[.205,.039,1.15],[.216,.014,.85]]
const rail=[[0,0],[.018,.035,.63],[.036,.039,.84],[.044,.056,.8],[.052,.057,.96],[.059,.045,1.16],[.088,.043,.91],[.097,.058,.82],[.109,.064,1.1],[.124,.049,1.31],[.129,.001,1.06]]
const crown=[[-.348,0],[-.335,.031,.61],[-.314,.035,1.08],[-.294,.014,1.01],[-.238,.023,.82],
  [-.193,.074,.96],[-.185,.104,.57],[-.161,.118,1.04],[-.142,.103,1],[-.105,.158,.82],[-.014,.193,.91],[0,.202,.68]]
const cornice=[[-.277,0],[-.263,.043,.81],[-.228,.054,1.05],[-.144,.109,.95],[-.091,.164,.77],[-.054,.211,.61],[0,.209,1.02]]
// A carved fan. A ridge runs down each petal and tapers into the tip.
// Normals alternate across each ridge to catch the nearby sconce.
function shell(o,u,d,z,w,h,col,m=179,count=7){
  for(let j=0;j<count;j++){
    const a=pi*(.13+.74*j/(count-1)),x=w*.51*Math.cos(a),y=h*Math.sin(a)
    for(let l=0;l<=4;l++){
      const t=l/4
      const b=.156*h*Math.sin(pi*t)**.66+.001
      for(let k=-1;k<=1;k++){
        const r=[u+x*t-k*b*Math.sin(a),d+.012*t+.026*(1-Math.abs(k))*Math.sin(pi*t),z+y*t+k*b*Math.cos(a)]
        const n=unit([-.58*k*Math.sin(a),1,.58*k*Math.cos(a)])
        const v=o.put(r,n,col,m,.67+.25*Math.sin(a)+.21*Math.sin(pi*t)+.18*k)
        if(l&&k>-1)o.quad(v-4,v-3,v-1,v)
      }
    }
  }
}


// Falling lock rail, inset panel cuts and tapered lever. Every part of a
// moving leaf carries the same hinge index, including its keyhole and screws.
function leaves(api,x,y,pair,ctx,fixed=false){
  const [,trim,leaf]=paints[ctx.palette]
  for(let k=0;k<2;k++){
    const s=(k?-1:1)*ctx.sign
    const m=fixed?828:160+3*(2*pair+k),g=fixed?182:m+1,dark=fixed?20:m+2
    const o=shop(api,x,y,0,-1,fixed?.319:0)
    const col=tint(leaf,k?.995:1.04)
    const u=s*.448
    o.box(u,.028,1.346,.883,.041,2.669,col,m,.437)
    const style=lockStyle(ctx)
    const panels=style===2?[[.184,.647],[1.098,1.429]]:ctx.shape<.4?[[.184,.647],[.948,1.579]]:[[.184,.647],[.953,.238],[1.326,1.201]]
    // A blind leaf at the end of the run backs directly onto masonry.
    for(const f of fixed?[1]:[-1,1]){
      const d=.028+f*.0207
      for(const [z,h] of panels){
        o.frame(u,d,z,.651,h,sunk,col,m,f)
        o.panel(u,d+f*.003,z+.069,.515,h-.138,tint(col,1.136),m,.376,1,[0,f,0])
        if(h>.362&&ctx.ornament>.22)o.frame(u,d+f*.003,z+.119,.442,h-.238,bead,
          ctx.ornament>.72?old:trim,ctx.ornament>.72?g:m,f)
      }
      salonLock(o,s,f,d,g,dark,style)
    }
    // Astragal stands proud on the reverse of the first leaf.
    if(!k)o.box(s*.009,-.002,1.353,.031,.023,2.655,tint(col,.927),m,.52)
    shoe(o,s,g)
    if(ctx.ornament>.51){
      shell(o,u,.053,2.101,.346,.161,trim,m,6)
      for(const dir of [-1,1])o.bar([u,.063,2.089],[u+dir*.161,.053,2.02],.006,trim,m,5)
    }
    for(const z of [.237,1.261,2.313]){
      const X=axis*s
      o.box(X-.017*s,.009,z+.061,.041,.018,.112,old,g)
      o.bar([X,0,z],[X,0,z+.125],.009,old,g,8)
      for(const t of [.003,.06,.122])o.bar([X,0,z+t],[X,0,z+t+.004],.011,brass,g,8)
    }
  }
}


// Plaster roundels and carved garlands are made in wall coordinates. The
// radii are measured against the available headroom in this particular bay.
function roundel(o,u,z,w,h,col,metal=false){
  const n=28
  const steps=[[0,.049,.85],[.71,.04,.96],[.762,.057,1.36],[.843,.062,1.18],
    [.878,.039,.84],[.936,.041,1.09],[1,.003,.61]]
  for(let j=0;j<steps.length;j++){
    const [r,d,gain]=steps[j]
    const slope=[0,.03,.43,0,-.52,.11,.73][j]
    for(let i=0;i<=n;i++){
      const a=pi*2*i/n,cs=Math.cos(a),sn=Math.sin(a)
      const N=unit([cs*slope,1,sn*slope])
      const v=o.put([u+cs*w*r,d,z+sn*h*r],N,metal&&j>=2&&j<=3?old:col,metal?182:179,
        gain*(.9+.38*N[2]-.107*N[0]))
      if(i&&j)o.quad(v-n-2,v-n-1,v-1,v)
    }
  }
}

function swag(o,u,z,w,h,color,detail,side){
  let prev
  // Catenary from a pin down to the central cartouche. Pairs of leaves
  // overlap along the curve with distinctly lighter and darker ridges.
  for(let i=0;i<=12;i++){
    const t=i/12,dir=side
    const x=u+dir*w*t,y=z+h*(1.093*t*t-.45*t)
    const p=[x,.032+.01*Math.sin(pi*t),y]
    if(prev)o.bar(prev,p,.011-.003*t,color,179,5)
    prev=p
    if(i>10||i<1||i%2===0||detail<.48)continue
    for(const s of [-1,1]){
      const dx=dir*(.133-.031*t),dz=.059*s+.052*(2.18*t-.45)
      for(let j=0;j<4;j++)for(let k=-1;k<=1;k++){
        const a=j/3,b=k*Math.sin(pi*a)
        const n=unit([-.114*dir+.326*k*dz/.1,1,k*.71-.18*s])
        const v=o.put([x+dx*a-.03*b*dz/.147,p[1]+.018*(1-Math.abs(k))*Math.sin(pi*a),y+dz*a+.025*b],
          n,color,179,.91+.346*k-.058*s)
        if(k>-1&&j)o.quad(v-4,v-3,v-1,v)
      }
    }
  }
  if(detail>.53)o.bar(prev,[prev[0],.065,prev[2]],.031,color,179,9)
}
function carvedHead(o,u,z,height,ctx,lime,trim){
  const {pediment,ornament}=ctx
  const H=Math.min(.914,height-.058),middle=z+height*.48
  const high=tint(lime,1.105),enamel=tint(trim,1.176)
  const gilded=ornament>.66
  let offset=.206
  if(pediment===0){
    shell(o,u,.016,middle-H*.307,.693,H*.694,high,179,11)
    offset=.24
  }else if(pediment===1){
    const w=.306,h=.324*H
    roundel(o,u,middle,w,h,enamel,gilded)
    // All the doors carry the same number, even on the opposite wall.
    o.word('XVII',u,.068,middle,.169*H,gilded?linen:ink,w*1.08)
    offset=.286
  }else{
    const h=.29*H
    roundel(o,u,middle,.214,h,high)
    shell(o,u,.056,middle-.149*H,.259,.312*H,gilded?brass:trim,gilded?182:179,7)
    if(ornament>.46)for(const s of [-1,1]){
      const sign=H*.319*s
      o.bar([u,.046,middle+sign*.811],[u,.035,middle+sign*1.268],.019,high,179)
    }
    offset=.196
  }
  for(const s of [-1,1])swag(o,u+s*offset,middle-H*.058,.834-offset,H*.412,high,ornament,s)
}


function overDoor(o,u,w,h,ctx,reverse=false){
  const [lime,trim]=paints[ctx.palette]
  const detail=ctx.ornament
  o.frame(u,.004,-.15,2*w+.318,h+.301,casing,trim)
  for(const s of [-1,1]){
    o.box(u+s*(w+.084),.04,.144,.174,.082,.288,trim,179,.38,false)
    o.box(u+s*(w+.084),.043,h+.039,.154,.086,.128,trim,179,.36,false)
    if(detail>.24)o.frame(u+s*(w+.084),.087,h-.009,.103,.101,bead,lime)
  }
  o.mould(u,0,h+.124,2*w+.364,[[0,.003],[.036,.084,.63],[.054,.108],[.075,.111,1.1],[.086,0,1.08]],lime)
  if(reverse||h<2.6)return
  const portrait=ctx.height-h-.608
  if(portrait<.32)return
  o.frame(u,.001,h+.264,2*w+.183,portrait,bead,lime)
  if(detail>.22)carvedHead(o,u,h+.264,portrait,ctx,lime,trim)
}
function jamb(o,u,w,h,ctx){
  const trim=paints[ctx.palette][1]
  for(const s of [-1,1]){
    o.plane([u+s*w,-wallD,0],[0,wallD,0],[0,0,h],[-s,0,0],trim,179,.28)
    o.box(u+s*(w-.013),-.205,h/2,.024,.116,h,tint(trim,.85),179,.54)
  }
  o.plane([u-w,-wallD,h],[2*w,0,0],[0,wallD,0],down,trim,179,.42)
  // The crossing keeps the waxed through-board and both moving shadows.
  if(ctx.suite||Math.abs(o.at(0,0,0)[1]+wallD-ctx.hinge)>.001)
    o.plane([u-w,-wallD,.004],[2*w,0,0],[0,wallD,0],up,walnut,29,.19)
  for(const d of [-.018,-wallD+.018])o.plane([u-w,d,.006],[2*w,0,0],[0,.008,0],up,old,182,.31)
}
// Limits at solid spans keep all the woodwork clear of door swings.
function boiserie(o,left,right,H,ctx,passage=false,simple=false){
  const [lime,trim,,silk]=paints[ctx.palette]
  const w=right-left,u=(left+right)/2
  if(w<.02)return
  // Most of the backing plaster is concealed by silk, dado and panelling.
  // Keep the fine light grid in the exposed offices and service galleries.
  const exposed=passage||simple||w<.42
  o.panel(u,0,0,w,H,lime,180,exposed?.28:.397)
  o.mould(u,0,0,w,plinth,trim)
  o.mould(u,0,.875,w,rail,trim)
  o.panel(u,.012,.198,w,.696,trim,179,.35)
  if(w<.42||simple)return
  const N=Math.max(1,Math.floor(w/(1.57-.42*ctx.complexity)+.25))
  const bay=w/N
  for(let i=0;i<N;i++){
    const x=left+(i+.5)*bay
    const top=passage?H-.326:H-.492
    const h=top-1.144
    if(bay>.56)o.frame(x,.013,.284,bay-.168,.505,bead,tint(trim,1.093))
    if(ctx.ornament>.08||!passage){
      o.frame(x,.001,1.104,bay-.156,h,simple?bead:sunk,trim)
      if(!passage){
        o.panel(x,.003,1.174,bay-.297,h-.141,silk,183,.268,.965)
        if(ctx.ornament>.61&&bay>.74)o.frame(x,.005,1.21,bay-.369,h-.213,bead,tint(lime,.813))
      }
    }
  }
}
function cornices(o,w,H,ctx,passage=false){
  const [lime]=paints[ctx.palette]
  const shape=passage||ctx.ornament<.4?cornice:crown
  o.mould(0,0,H,w,shape,tint(lime,1.13),179,.77)
  if(!passage&&ctx.ornament>.39){
    // Dentils are three visible faces and a shadow line under the corona.
    const n=Math.floor(w/.154)
    for(let i=1;i<n-1;i++){
      const u=w*((i+.5)/n-.5)
      o.panel(u,.052,H-.278,.085,.044,lime,179,5,1.23)
      o.plane([u-.0425,.017,H-.278],[.085,0,0],[0,.035,0],down,lime,179,5,.67)
      const s=u<0?1:-1
      o.plane([u+s*.0425,.017,H-.278],[0,.035,0],[0,0,.044],[s,0,0],lime,179,5,.76)
    }
  }
}
function screen(o,w,H,ctx,gaps,deep=false,passage=false){
  const lime=paints[ctx.palette][0]
  let j=-w/2
  for(const [u,a,h] of gaps){
    boiserie(o,j,u-a,H,ctx,passage)
    o.panel(u,0,h,a*2,H-h,lime,180,.279)
    overDoor(o,u,a,h,ctx,passage)
    if(deep)jamb(o,u,a,h,ctx)
    j=u+a
  }
  boiserie(o,j,w/2,H,ctx,passage)
  cornices(o,w,H,ctx,passage)
}


function overmantel(api,o,H,ctx){
  const [,trim]=paints[ctx.palette]
  const marble=stoneStock(ctx.mantel)
  o.panel(0,.028,.001,2.133,1.331,marble,830,.238)
  for(const s of [-1,1]){
    o.box(s*.833,.207,.551,.321,.377,1.101,marble,830,.32,false)
    o.box(s*.833,.201,.105,.369,.412,.209,tint(marble,1.1),830,.35,false)
    o.frame(s*.833,.397,.296,.232,.728,sunk,tint(marble,1.34),830)
    o.box(s*.844,.201,1.11,.375,.426,.235,marble,830,.34,false)
    shell(o,s*.844,.413,1.042,.224,.141,marble,830)
  }
  o.box(0,.21,1.19,2.139,.426,.224,marble,830,.28,false)
  o.box(0,.229,1.322,2.236,.476,.066,tint(marble,1.11),830,.312,false)
  o.mould(0,.41,1.223,2.146,[[0,0],[.045,.039,.71],[.067,.046,1.05]],marble,830)
  const [x,y]=o.at(0,0,0),[nx,ny]=o.rot(front),f=fitting(api,x,y,nx,ny)
  o.box(0,.327,.019,2.069,.664,.036,marble,830,.348)
  hearth(f,{style:ctx.mantel,soil:1-ctx.cleanliness,key:ctx.key,ornament:ctx.ornament})
  o.frame(0,.046,1.38,1.885,H-1.865,sunk,tint(trim,.69))
  o.frame(0,.057,1.46,1.721,H-2.025,bead,old,182)
  o.panel(0,.058,1.481,1.679,H-2.065,[.391,.441,.438],818,.364)
  marbleClock(f,1.355,false,ctx.mantel)
  garniture(f,1.355,false,ctx.mantel,ctx.clutter*Math.min(1,ctx.density*3))
}


// Cartouche and a mitred ceiling border. Real projections leave a shadow
// beneath the cyma reversa and a slight relief where the petals overlap.
function tray(o,w,h,H,inset,shape,lime){
  const ends=[[-1,-1],[1,-1],[1,1],[-1,1]]
  for(let j=1;j<shape.length;j++){
    const [a,b]=shape[j-1],[i,f,gain=1]=shape[j]
    for(let edge=0;edge<4;edge++){
      const s=[0,1,0,-1][edge],t=[-1,0,1,0][edge]
      const n=unit([(f-b)*s,(f-b)*t,a-i])
      const count=Math.ceil((edge%2?h:w)/.71)
      for(let k=0;k<=count;k++)for(let r=0;r<=1;r++){
        const [x,y]=ends[edge],[X,Y]=ends[(edge+1)%4]
        const q=inset+(r?i:a),p=r?f:b
        const v=o.put([(x+(X-x)*k/count)*(w/2-q),(y+(Y-y)*k/count)*(h/2-q),H-p],n,lime,179,gain)
        if(r&&k)o.quad(v-3,v-2,v-1,v)
      }
    }
  }
}

function rose(o,H,ctx){
  const lime=tint(paints[ctx.palette][0],1.28)
  o.turn(0,0,H,[[-.128,.0],[-.124,.137],[-.087,.16],[-.094,.208],[-.063,.254],
    [-.049,.541,.68],[-.065,.597,1.26],[-.042,.634],[-.029,.652,.78],[-.033,.698],[-.006,.76],[0,.76]],lime,180,48)
  // Cut leaf lobes fan out from the boss. The ridge twists across the
  // face and the tips return to the shallow plaster disk beneath them.
  const n=ctx.ornament>.48?18:12
  const spread=[.055,.391,.654,.574,.943,.782,1,.673,.119]
  for(let i=0;i<n;i++){
    const a=pi*2*i/n,cs=Math.cos(a),sn=Math.sin(a)
    for(let k=0;k<spread.length;k++){
      const t=k/(spread.length-1),rise=Math.sin(pi*t)
      const width=.073*spread[k],slide=.018*rise*(1.61*t-.41)
      for(let j=0;j<5;j++){
        const s=(j-2)*.5,vein=j===2
        const reach=.19+.386*t-.034*rise*s*s
        const h=.085-.033*t+rise*(.039-.027*s*s+(vein?.013:0))
        const x=slide+width*s
        const fluting=vein?.08:(j%2?.916:1.266)*s
        const tangent=(t-.434)*.583-.11*s
        const N=unit([sn*fluting+cs*tangent,-cs*fluting+sn*tangent,-1])
        const gain=(.455+.173*s+.068*Math.cos(a)+.11*rise)*(vein?1.217:1)
        const v=o.put([cs*reach+sn*x,sn*reach-cs*x,H-h],N,lime,180,gain)
        if(k&&j)o.quad(v-6,v-5,v-1,v)
      }
    }
  }
  if(ctx.ornament>.375){
    o.turn(0,0,H,[[-.018,.835],[-.049,.861],[-.039,.898,1.16],[-.04,.937],[-.015,.973,.815],[0,1.009]],
      lime,180,96,12,.052)
  }
}
function bureau(api,p,ctx){
  const o=shop(api,p.x,p.y),r=sample(ctx.key^0x73ac6d5)
  archiveFurniture(api,p,ctx,o,shop)
  archiveWork(api,p,ctx,o,shop,r)
}

// An old notary's meuble à fiches. The two offices inherit the same index
// sequence, including the missing drawer label and the unfinished bundle.
function indexPress(api,p,ctx){
  const o=shop(api,p.x,p.y,p.nx,p.ny),r=sample(ctx.key^0x7fd531a^p.side)
  const {box,bar,panel,frame,shade}=o
  deedPlan(o,p,ctx)
  const w=p.w,cols=Math.floor((w-.108)/.347),rows=3+Math.round(2*ctx.recess)
  const dx=(w-.108)/cols,h=.174,H=.172+rows*h
  const veneer=tint(walnut,p.side===1?.851:1.034)
  box(0,0,H*.5,w-.047,.517,H,mahogany,29,.322)
  box(0,0,.057,w,.554,.113,veneer,29,.351)
  box(0,0,.126,w-.033,.547,.042,mahogany,29,.366)
  box(0,0,H-.013,w,.567,.046,veneer,29,.361)
  box(0,0,H+.024,w+.048,.593,.028,tint(veneer,1.224),29,.343)
  shade(0,.067,.004,w+.67,1.092)
  const blank=Math.floor(r()*cols*rows),last=65+Math.round(r()*5)
  for(let i=0;i<cols;i++){
    const u=dx*(i-(cols-1)/2)
    for(let j=0;j<rows;j++){
      const n=j*cols+i,z=.152+h*j
      const gap=r()<.19*ctx.disorder?.026+.132*ctx.disorder*r():0
      const d=.273+gap,cut=tint(veneer,.764+.36*r())
      if(gap){
        box(u,.256+gap*.5,z+.074,dx-.029,.022+gap,.141,mahogany,29)
        box(u,.259+gap*.5,z+.135,dx-.054,.013+gap,.046,linen,143)
      }
      panel(u,d,z,dx-.007,h-.009,cut,29)
      frame(u,d,z,dx-.007,h-.009,[[0,-.018],[.012,.003,1.13],[.019,.005,.974]],cut,29)
      const lock=z+.113
      panel(u,d+.009,lock-.022,.106,.045,old,182)
      if(n!==blank||ctx.wear<.438){
        archiveTab(o,last+n,u,d+.011,lock)
      }
      bar([u-.043,d+.031,z+.059],[u+.043,d+.031,z+.059],.008,brass,182,6)
      for(const s of [-1,1])bar([u+s*.04,d+.004,z+.059],[u+s*.04,d+.032,z+.059],.007,old,182,5)
    }
  }
  for(const s of [-1,1]){
    box(s*(w*.5-.045),.268,H*.5+.053,.031,.033,H-.158,tint(veneer,1.14),29,.413)
    bar([s*(w*.5-.045),.285,.148],[s*(w*.5-.045),.285,H-.033],.004,old,182,5)
  }
  if(ctx.clutter<.124)return
  const piles=Math.min(cols,1+Math.floor(ctx.clutter*cols))
  for(let i=0;i<piles;i++){
    // The string physically crosses the top and the exposed fore-edge.
    // Constrain the yaw and drift so every bundle rests on its neighbour.
    const count=Math.floor(1+(2+r()*2)*ctx.clutter)
    const X=(i-(piles-1)/2)*dx
    const Y=(r()-.5)*.064
    let level=H+.038
    for(let j=0;j<count;j++){
      const a=(r()-.5)*.17*ctx.disorder
      const x=X+(r()-.5)*.024*ctx.disorder,y=Y+(r()-.5)*.042*ctx.disorder
      const [cx,cy]=o.at(x,y,level),[nx,ny]=o.rot([Math.sin(a),Math.cos(a),0]),b=shop(api,cx,cy,nx,ny)
      const size=.271+.013*r(),thick=.045+.068*r(),depth=.342+.037*r()
      const linenTape=tint(linen,.716+.187*r()),folder=r()<.37?baize:[.473,.293,.123]
      b.box(0,0,level+thick*.5,size-.012,depth-.009,thick-.009,tint(linen,.853+.233*r()),143)
      b.box(0,depth/2,level+thick*.5,size,.006,thick,folder,144)
      for(const height of [.002,thick-.002])b.box(0,0,level+height,size,depth,.004,folder,144)
      archiveTab(b,i+j,.03,depth/2+.0038,level+thick*.5,.109,.032)
      for(const s of [-1,1]){
        const u=s*size*.327
        b.bar([u,depth/2+.005,level],[u,depth/2+.005,level+thick],.0025,linenTape,20,4)
        b.bar([u,depth/2+.005,level+thick],[u,-depth/2,level+thick],.0025,linenTape,20,4)
      }
      level+=thick+.003
    }
  }
}


function parquet(api,ctx,c,width,y,Y,main){
  const {half,bays,run,L,dark,sash}=ctx
  const n=Math.ceil(width/.136),m=Math.ceil((Y-y)/.136)
  const a=(half+8*((bays??2)-2)+(ctx.day?32:0))*(dark===1?-1:1),b=run*(dark===2?-1:1)
  const tone=ctx.wood
  const patina=.96-.098*ctx.wear-.063*(1-ctx.cleanliness)
  const wood=tint([.221-.108*tone,.132-.079*tone,.079-.05*tone],patina)
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const x=c+width*(i/n-.5),t=y+(Y-y)*j/m
    const l=api.light(x,t,0,up,true)
    let k=1
    if(main){
      // Soft umbra at both desk pedestals, chair, hearth and baseboard.
      for(const desk of ctx.desks){
        const a=x-desk.x,b=t-desk.y
        if(Math.abs(b)>2.35||Math.abs(a)>2)continue
        const dx=Math.max(0,Math.abs(Math.abs(a)-.698)-.254),dy=Math.max(0,Math.abs(b)-.432)
        k*=1-.88*Math.exp(-32*(dx*dx+dy*dy))
        k*=1-.36*Math.exp(-2*(a*a+b*b))
        k*=1-.37*Math.exp(-9*((a-.23)**2+(b-.91)**2))
      }
      for(const p of ctx.presses){
        const dx=Math.abs(x-p.x)-p.w*.5,dy=Math.abs(t-p.y)-.276
        if(dx<.76&&dy<.74)k*=1-.76*Math.exp(-21*(Math.max(dx,0)**2+Math.max(dy,0)**2))
      }
      const hearth=(x-c)*ctx.sign+half-.1
      const length=Math.abs((t-y)%run-L*.5)
      if(hearth<1)k*=1-.57*Math.exp(-4.4*hearth-15*Math.max(0,length-1.026))
      const here=Math.abs((t-y)%run%(L/bays)-L/bays*.5)<sash*.48
      if(here)k*=1-.54*Math.exp(-5*(half-(x-c)*ctx.sign))
    }
    const col=l.map((v,i)=>wood[i]*(v+.019)*k)
    const v=api.vert([x,t,0],up,main?178:185,a,b,col)
    if(i&&j)api.quad(v-n-2,v-n-1,v-1,v)
  }
}
function passage(api,room,x,y,Y,first){
  const ctx=room.custom,{hw}=ctx,H=2.96
  const [lime,trim]=paints[ctx.palette]
  const end=first?Y:y,S=Y-y
  const q=shop(api,x,(Y+y)/2)
  parquet(api,ctx,x,2*hw,first?0:y-wallD,first?Y+wallD:room.depth,false)
  q.plane([-hw,-S/2,H],[2*hw,0,0],[0,S,0],down,lime,180,.268)
  tray(q,2*hw,S,H,.276,bead,lime)
  for(const s of [-1,1]){
    const a=shop(api,x+hw*s,(Y+y)/2,-s,0)
    boiserie(a,-S/2,S/2,H,ctx,true)
    cornices(a,S,H,ctx,true)
  }
  for(const k of [.27,.76]){
    const t=first?Y*k:y+(room.depth-y)*k
    const o=shop(api,x,t)
    luminaire(o,H,ctx,true)
  }
  const threshold=shop(api,x,end,0,first?-1:1)
  screen(threshold,2*hw,H,ctx,[[0,first?1.16:opening,first?2.46:top]],false,true)
  const outside=shop(api,x,first?y:Y,0,first?1:-1)
  screen(outside,2*hw,H,ctx,[[0,1.2,2.25]],false,true)
  for(const s of [-1,1]){
    outside.plane([s*1.2,-.16,0],[0,.16,0],[0,0,2.25],[-s,0,0],trim,179,.328)
    outside.panel(s*(hw+1.2)*.5,-.159,0,hw-1.2,H,lime,180,.324,1,[0,-1,0])
  }
  outside.plane([-1.2,-.16,2.25],[2.4,0,0],[0,.16,0],down,trim,179,.43)
  outside.panel(0,-.159,2.25,2.4,H-2.25,lime,180,.33,1,[0,-1,0])
  // A pair of glued doorplates retained through a change in use.
  const plate=first?threshold:outside
  plate.box(0,.085,2.505,.883,.03,.164,old,182,.31,false)
  plate.panel(0,.101,2.44,.85,.132,ink,20,.336)
  plate.word('HYPOTHÈQUES',0,.103,2.507,.063,linen,.744)
  for(const s of [-1,1])plate.bar([s*.403,.1,2.502],[s*.403,.106,2.502],.004,brass,182,6)
}

export function buildSalon(room,api){
  const ctx=room.custom,{c,sign,height:H,ornament,pitch,hinge,half,run,L,bays,sash}=ctx
  const {entry,exit,depth}=room
  const A=ctx.suite?.A??hinge-run,B=ctx.suite?.B??hinge+run
  const [lime,trim]=paints[ctx.palette]
  const landing=ctx.landings
  const sconce=(o,u,z,on)=>fitSconce(o,u,z,on,ctx)
  if(!landing?.before)passage(api,room,entry,.16,A-wallD,true)
  if(!landing||landing.before)passage(api,room,exit,B,depth-.16,false)
  if(landing)dressLanding(room,api,{shop,paints,sconce,luminaire,tray,rose,screen,bead,sunk})
  if(ctx.suite){
    salonRooms(room,api,{shop,paints,casing,bead,sunk,boiserie,cornices,overDoor,jamb,
      tray,rose,overmantel,indexPress,bureau})
    return
  }
  parquet(api,ctx,c,2*half,A,B-wallD,true)
  const gaps=[-1,0,1].map(s=>[s*pitch,opening,top])
  for(const y of [A,hinge]){
    const first=y===A,Y=y+L,active=ctx.dark!==(first?1:2)
    const back=shop(api,c,y,0,1),ahead=shop(api,c,Y)
    screen(back,2*half,H,ctx,first?[[c-entry,1.16,2.46]]:gaps,first)
    screen(ahead,2*half,H,ctx,gaps,true)
    for(const s of [-1,1]){
      sconce(ahead,s*pitch/2,2.34,active||s===sign)
      const u=first&&s===sign?s*ctx.outer:s*pitch*.5
      sconce(back,u,2.34,active||s===-sign)
    }
    for(const [pair,s] of [[0,sign],[1,-sign],[2,0]]){
      const x=c+s*pitch
      if(!first&&s===sign)continue
      if(!first)ahead.panel(s*pitch,-wallD+.001,.001,2*opening,top,ink,20,.46)
      leaves(api,x,Y+wallD,pair,ctx,!first)
    }
    // The two halls have matching views of the private light well.
    const recess=shop(api,c+sign*half,y+L*.5,-sign,0,.219)
    const windows=shop(api,c+sign*half,y+L*.5,-sign,0)
    const closed=shop(api,c-sign*half,y+L*.5,sign,0)
    const bay=L/bays,w=sash
    let edge=-L/2
    for(let j=0;j<bays;j++){
      const u=bay*(j+.5)-L*.5
      boiserie(windows,edge,u-w*.5,H,ctx)
      salonWindow(api,windows,recess,u,w,ctx,first,paints,casing)
      edge=u+w*.5
    }
    boiserie(windows,edge,L*.5,H,ctx)
    cornices(windows,L,H,ctx)
    boiserie(closed,-L*.5,-1.23,H,ctx)
    boiserie(closed,-1.23,1.23,H,ctx,false,true)
    boiserie(closed,1.23,L*.5,H,ctx)
    overmantel(api,closed,H,ctx)
    for(const u of [-.265,.265])sconce(closed,u*L,2.27,active)
    cornices(closed,L,H,ctx)
    const center=shop(api,c,y+L*.5)
    center.plane([-half,-L*.5,H],[half*2,0,0],[0,L,0],down,tint(lime,1.163),180,.348)
    tray(center,half*2,L,H,.378,sunk,lime)
    if(ornament>.21)tray(center,half*2,L,H,.554,bead,lime)
    rose(center,H,ctx)
    luminaire(center,H,ctx,false,active)
  }
  for(const desk of ctx.desks)bureau(api,desk,ctx)
  for(const press of ctx.presses)indexPress(api,press,ctx)
}
