import {domesticSeed,fitting} from './domestic.js'
import {nozzle,bathBottle} from './plumbing.js'
import {pottedPlant} from './plants.js'
import {tableSet} from './table-set.js'
import {stackVHS} from './media-deck.js'

const ivory=[.772,.749,.661],blue=[.041,.103,.188],green=[.045,.139,.103]
const black=[.023,.024,.021],ash=[.247,.269,.268],silver=[.574,.571,.579]
const linen=[.711,.676,.549],clay=[.484,.167,.077]
const tint=(C,k)=>C.map(x=>x*k)
const {PI,floor}=Math

// The timer is the integral second in the upper part of U. A zero
// means disconnected. Model and sound share one cassette clock. Both
// remain in the final pose if we look back through another doorway.
export const annexShader=`
  }
  if(kind==578){
    float start=floor((uv.x+.125)*.5);
    float t=start>0.?clamp(encounter-start,0.,8.):0.;
    // Integrated trapezoid. A wet load winds up against the drum
    // and falls back at each turn, behind the stationary cover glass.
    float a=min(1.15,t),b=max(0.,t-6.4);
    float spin=4.23*(a*(t-.5*a)/1.15-b*b/3.2);
    vec2 p=vec2(uv.x-2.*start,uv.y)*2.-1.;
    vec2 q=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*p;
    vec3 dye=tex(carpet,q*.674+.616);
    float crease=.431*sin(q.x*8.6+3.1*dye.b)+.293*cos(q.y*13.4-1.6*dye.r);
    float rag=smoothstep(.03,.78,crease+.91*dye.g);
    float load=1.-smoothstep(.38,.57,p.y+.181*q.x+.147*crease);
    c=mix(vec3(.051,.061,.064),mix(vec3(.083,.16,.28),vec3(.817,.738,.591),rag),load);
    c*=.81+.641*dye.r-.252*dot(p,p);
    float rim=length(p);
    c*=1.-.661*smoothstep(.77,1.,rim);
    vec3 ray=reflect(-v,normalize(n+.16*vec3(p.x,p.x,p.y)));
    spec+=vec3(.032,.054,.081)*smoothstep(-.2,.27,ray.z);
    spec+=vec3(.117)*line(rim-.913,.014);
    highlight(ray,.054,.41);
  }else if(kind==579){
    float start=floor((uv.x+.125)*.5);
    vec2 p=vec2(uv.x-2.*start,uv.y);
    vec3 film=tex(patina,plane*vec2(2.637,.376));
    vec2 view=vec2(dot(v,vec3(-n.y,n.x,0.)),v.z)/max(.4,facing);
    vec2 town=p-.247*view+.019*(film.gb-.5);
    vec2 grid=town*vec2(8.,4.);
    vec2 sash=abs(fract(grid)-.5);
    float glow=smoothstep(.762,.991,hash(floor(grid)));
    float lamp=glow*(1.-smoothstep(.085,.198,sash.x))*(1.-smoothstep(.131,.204,sash.y));
    c=mix(vec3(.018,.032,.053),vec3(.037,.066,.094),smoothstep(.19,.81,town.y));
    c+=vec3(.218,.141,.064)*lamp*smoothstep(.35,.52,town.y);
    // A passing car beyond the wet pane. The low flares slide behind
    // the pots, the window muntins and the half-raised blind.
    if(start>0.){
      float t=encounter-start;
      float lampX=.5+.529*(t-3.1);
      vec2 road=(town-vec2(lampX,.341))*vec2(2.,1.);
      float rays=abs(abs(road.x)-.123);
      float y=abs(road.y);
      float hot=exp(-31.*length(vec2(rays,y)));
      float haze=exp(-3.1*abs(road.x)-5.8*y);
      float wash=exp(-17.*rays-6.*y)*(1.-smoothstep(.0,.11,road.y));
      c+=vec3(1.,.828,.529)*(3.51*hot+.246*haze+.27*wash)*(.284+.974*film.b);
    }
    c*=.716+.487*film.g-.147*muck;
    irradiance=vec3(1.);
    highlight(reflect(-v,normalize(n+.061*(film.gbr-.5))),.053,.168);
`

function machine(o,x,at,dryer,home){
  const front=home.machine<.64?ivory:tint(linen,1.083)
  const trim=home.machine<.23?ash:blue
  const z=.437
  // Feet, plinth and the powder-coated lid are separate from the
  // hinge and scalloped front rim of each machine.
  for(const s of [-1,1])for(const d of [.122,.628])o.box(x+s*.265,d,0,.063,.078,.054,black)
  o.box(x,.381,.043,.727,.656,.858,front,362)
  o.box(x,.383,.894,.736,.669,.034,front,362,.008)
  o.box(x,.711,.746,.723,.026,.148,trim,373)
  o.panel(x,.725,.777,.699,.1,ivory,373)
  o.panel(x-.198,.728,.799,.257,.059,trim,373)
  o.panel(x-.198,.729,.809,.231,.041,front,373)
  o.text(dryer?'TUMBLE  DRY':'GENTLE  WASH',x-.198,.732,.823,.0134,black,.211)
  for(const u of [.057,.215]){
    nozzle(o,x+u,.725,.826,[[.048,.001],[.044,.013],[.037,.014],[.037,.036],[.032,.04],[0,.04]],front,373)
    o.panel(x+u,.766,.825,.007,.032,trim,373)
  }
  o.disc(x+.31,.726,.822,.012,at?[1.67,.262,.074]:black,at?21:373)
  o.box(x,.712,.078,.662,.016,.073,tint(front,.832),362)
  for(let i=0;i<5;i++)o.panel(x,.721,.089+i*.011,.421,.005,tint(trim,.667),373)
  const finish=dryer?front:silver
  nozzle(o,x,.71,z,[[.261,0],[.264,.011],[.247,.026],[.235,.033],[.229,.063],
    [.212,.081],[.193,.082],[.182,.074],[.178,.047]],finish,dryer?373:370,36)
  o.box(x+.242,.776,z-.054,.041,.046,.107,trim,373,.006)
  o.box(x-.231,.758,z-.076,.038,.053,.152,front,362)
  const p=o.put([x,.787,z],[0,1,0],ivory,578,2*at+.5,.5)
  for(let i=0;i<=36;i++){
    const a=2*PI*i/36,c=Math.cos(a),s=Math.sin(a)
    const v=o.put([x+.181*c,.759,z+.181*s],[.211*c,.978,.211*s],ivory,578,2*at+.5+.5*c,.5+.5*s)
    if(i)o.quad(p,p,v-1,v)
  }
}

function utility(o,room,bay,wood){
  const {home,rental}=room.custom
  const w=bay.width-.127
  machine(o,-.391,rental.event?.at||0,false,home)
  machine(o,.391,0,true,home)
  const r=domesticSeed(room.profile.family^0x293f87)
  for(const side of [-1,1]){
    // The backs of the shelf standards sit on the wall behind the
    // 66 mm service gap. The short brackets carry both shelves.
    o.box(side*(w*.5-.099),0,.847,.027,.134,1.092,wood,361)
    for(const z of [1.341,1.784])o.box(side*(w*.5-.099),.167,z-.036,.027,.311,.037,wood,361)
  }
  // Towels hang over the lip of the bottom shelf, with the same
  // striped terry as the tiled passage behind the kitchen.
  for(const [j,z] of [1.341,1.784].entries()){
    o.box(0,.202,z,w,.314,.03,wood,361)
    for(let i=0;i<(j?2:3);i++){
      const u=(j?-.1:-.461)+i*.329
      const N=1+floor(3*room.profile.clutter+r()*1.14)
      for(let k=0;k<N;k++){
        const x=u+(r()-.5)*.032
        o.box(x,.227,z+.03+k*.049,.293,.277,.049,[ivory,green,linen,blue][(i+j+k)%4],279)
      }
    }
  }
  if(room.profile.clutter>.14){
    for(let i=0;i<4;i++)bathBottle(o,.413+.115*i,.247,1.371,.17+.13*r(),[green,clay,blue,ivory][i],i)
    o.box(-.603,.203,1.814,.274,.192,.316,blue)
    o.panel(-.603,.301,1.912,.27,.112,ivory,362)
    o.text('FRESH',-.603,.303,1.946,.042,blue,.211,{font:'bold'})
  }
  o.box(0,.083,2.088,1.137,.299,.078,ivory,362)
  o.box(0,.148,2.068,1.04,.103,.029,[.86,1.17,1.38],21)
}

function backWindow(api,o,room,bay,wood){
  const {sill,head,width:w,depth:b}=bay
  const {home,rental}=room.custom
  const at=rental.event?.at||0,d=.089-b
  o.box(0,-b*.493,sill,w+.179,b+.167,.057,linen,362)
  o.box(0,.074,sill-.067,w+.126,.062,.088,wood,361)
  o.box(0,-.021,head-.054,w+.202,.184,.086,wood,361)
  for(const s of [-1,1]){
    o.box(s*(w+.074)*.5,-.016,sill,.098,.127,head-sill,wood,361)
    o.box(s*(w-.094)*.5,d+.021,sill,.097,.097,head-sill,ivory,362)
  }
  for(const h of [sill+.056,1.366,head-.089])o.box(0,d+.014,h,w-.054,.098,.061,ivory,362)
  for(const u of [-1,1])o.box(u*w/6,d+.017,sill+.056,.052,.11,head-sill-.071,ivory,362)
  for(let j=0;j<=4;j++)for(let i=0;i<=7;i++){
    const u=i/7,v=j/4
    const k=o.put([(u-.5)*(w-.114),d,sill+.062+v*(head-sill-.114)],[0,1,0],ivory,579,2*at+u,v)
    if(i&&j)o.quad(k-9,k-8,k-1,k)
  }
  // A short blind leaves the middle pane free. The runners on the
  // sill hang down in front of the wooden apron below the glazing.
  const slats=5+floor(10*home.sill)
  for(let i=0;i<slats;i++)o.box(0,d+.151,head-.103-.034*i,w-.063,.047,.029,linen,362)
  for(const side of [-1,1]){
    const x=side*(w*.5-.173)
    o.bar([x,d+.172,head-.094],[x,d+.17,head-.094-.034*slats],.0042,ivory)
  }
  const pull=w*.5-.206
  o.bar([pull,d+.186,head-.093],[pull-.031,d+.182,sill+.45],.0037,linen)
  o.turn(pull-.031,d+.182,sill+.411,[[.012,0],[.017,.017],[.007,.039]],wood,361)
  const count=3+floor(2.88*room.profile.density)
  for(let i=0;i<count;i++){
    const u=(i-(count-1)*.5)*(w-.227)/count
    const seed=room.profile.family^((i+1)*0x7ad93)
    const scale=.539+.098*(i%3)
    pottedPlant(api,...o.at(u,-.251-(i%2)*.176,sill+.057),{kind:['calathea','cane','spider'][i%3],
      seed,scale,detail:0,glaze:!!(i%2),light:1.13})
  }
}

function collection(api,o,room,bay,wood){
  const {home}=room.custom
  const {family,clutter,age,style}=room.profile
  const [x,y]=o.at(0,.718,0)
  tableSet(room,api,{x,y,a:bay.side*PI/2,
    variant:{width:1,fullness:clutter,age,style,seed:family^0x34f8129}})
  const w=bay.width-.263,r=domesticSeed(room.profile.seed^0x38a2c01)
  for(const s of [-1,1])o.box(s*(w-.039)*.5,.161,0,.037,.296,2.002,wood,361)
  for(let i=0;i<3;i++){
    const z=1.233+i*.294
    o.box(0,.147,z,w,.263,.027,wood,361)
    const count=floor((w-.129)/.048)
    for(let j=0;j<count;j++){
      if(r()>.421+.578*clutter)continue
      const u=(j-(count-1)*.5)*.048
      const col=[ivory,black,blue,clay,green][floor(r()*5)]
      o.box(u,.171,z+.027,.045,.147,.225,col,260)
      o.panel(u,.246,z+.054,.029,.158,col===ivory?black:linen)
      if(j%7===1)o.text('120',u,.247,z+.112,.009,col,.029)
    }
  }
  for(const s of [-1,1]){
    o.box(s*.979,.526,0,.433,.464,.384,tint(linen,.624))
    o.box(s*.979,.526,.373,.459,.487,.049,linen)
    o.panel(s*.979,.76,.119,.324,.129,ivory)
    o.text('SET '+(400+home.day),s*.979,.761,.164,.035,black,.267)
    stackVHS(o,s*.979,.583,.422,room,family^s*0x129d36,true)
  }
}

export function annex(api,room,wood){
  const {c,side:s,bays,rental}=room.custom
  const bay=bays[1],x=c-s*rental.left
  if(bay.use==='garden')backWindow(api,fitting(api,x,bay.y,s,0),room,bay,wood)
  if(bay.use==='tapes'||bay.use==='utility'){
    const o=fitting(api,x-s*(bay.depth-.066),bay.y,s,0)
    if(bay.use==='tapes')collection(api,o,room,bay,wood)
    else utility(o,room,bay,wood)
  }
}
