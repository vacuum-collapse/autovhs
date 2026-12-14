import {familyPhoto} from './house-paper.js'
import {domesticSeed,fitting} from './domestic.js'
import {nozzle} from './plumbing.js'
import {kitchenTube,runMoulding} from './cabinetry.js'
import {stackVHS} from './media-deck.js'

const pi=Math.PI,tau=2*pi,tint=(a,k)=>a.map(v=>v*k)
const brass=[.573,.336,.097],fawn=[.579,.412,.178],navy=[.053,.091,.143]
const chalk=[.849,.809,.691],rust=[.454,.117,.037],jade=[.083,.177,.138]
const linen=[.662,.611,.518],ink=[.025,.023,.021],wax=[.521,.439,.323],ochre=[.621,.393,.041]
const trim=[[0,0],[.008,.014,1.11],[.014,.016],[.019,.008,.661],[.023,.011],[.027,0,.512]]
const bindings=[jade,navy,wax,tint(chalk,.95),ochre,rust,ink,[.237,.048,.036]]
const volumes=['GARDENING','SEASONS','LANDSCAPES','FLOWERS','THE ALMANAC','THE COAST',
  'FIELD GUIDE','THE LONG ROAD','SUMMER','RECIPES','LANDMARKS','THE ISLANDS',
  'HOME REPAIR','THE LAKE','CITIES','ATLAS','BIRDS','DECORATING','A DICTIONARY','THEATRE']

// Local shelf coordinates retain the exact support points. A leaning
// book pivots around its bottom left cover corner. Its top edge just
// meets the preceding upright and the next volume starts at its foot.
export function sideboardPlan(room){
  const {c,w,side,split,home}=room.custom,p=room.profile
  const x=c-side*w,y=split-2.981
  const clock=p.ornament>.151||home.glass>.637
  const modules=p.density>.382?2:p.density>.103?1:0
  const books=[],stacks=[]
  for(let col=0;col<modules;col++)for(let row=0;row<2;row++){
    const rng=domesticSeed(p.family^(0xd2948c+col*1283+row*8729))
    const z=.101+.286*row
    const base=.705*(col-(modules-1)*.5)
    let u=base-.324
    const side=base+.324
    const set=rng()>.676
    const count=Math.floor((4+13*p.clutter)*(.631+.66*rng()))
    const bind=Math.floor(rng()*bindings.length),title=Math.floor(rng()*volumes.length)
    let H=0
    for(let i=0;i<count;i++){
      const W=set?.033:.014+.034*rng()
      const raw=set?.224:.162+.084*rng()
      const b=set?.153:.128+.038*rng()
      const angle=i===count-1&&H&&!set?.078+p.disorder*(.081+.261*rng()):0
      const h=angle?Math.min(raw,H):raw
      const lift=angle?h*Math.sin(angle)-.00092:0
      if(u+W+lift>side)break
      const depth=.315-.038*rng()*p.disorder
      const color=set?bind:Math.floor(rng()*bindings.length)
      const name=set?title:Math.floor(rng()*volumes.length)
      books.push({col,row,u:u+lift,z,W,h,b,angle,depth,color,name,volume:set?i+1:0})
      u+=lift+W*Math.cos(angle)+.00092
      H=h
    }
    const n=Math.floor(1.67+rng()*4*p.clutter)
    if(u+.252<side&&p.clutter>.14)stacks.push({x:side-.132,z,d:.221,count:n})
  }
  return {x,y,side,clock,modules,books,stacks}
}

export const sideboardShader=`
  }
  if(kind==456){
    vec3 grain=tex(carpet,plane*3.1);
    float shoulder=line(uv.x-.097,.019)+line(uv.x-.903,.019);
    float band=line(uv.y-.117,.017)+line(uv.y-.857,.016);
    float linework=line(uv.y-.139,.003)+line(uv.y-.831,.004);
    c=vec3(.744+.364*grain.g+.23*grain.b-.21*muck-.24*shoulder);
    c+=vec3(.746,.596,.283)*(band+.66*linework);
    highlight(reflect(-v,normalize(n+.027*(grain.bgr-.512))),.219,.083);
  }else if(kind==457){
    // Smoked plate inside the curio. The brass shelf pins and chinaware
    // are in front of this pane and the darker backing remains visible.
    vec3 blur=tex(patina,plane*vec2(4.5,.87));
    vec3 R=reflect(-v,normalize(n+.017*(blur.bgr-.512)));
    vec3 wall=mix(vec3(.163,.131,.091),vec3(.679,.552,.346),smoothstep(-.134,.032,R.z));
    float flare=pow(max(0.,dot(R,normalize(vec3(.671,.111,.665)))),31.);
    c=wall*(.73+.441*blur.g-.173*muck);
    spec+=vec3(.241,.213,.168)*flare;
    highlight(R,.041+.076*blur.b,.522);
  }else if(kind==458){
    // Mechanical hands continue to tell time independently of the
    // mains-powered displays. Seconds advance in discrete quartz ticks.
    vec2 p=2.*(uv-.5);
    float radius=length(p);
    float angle=atan(p.x,p.y+.000001);
    float ticks=abs(fract(angle*9.5492966+.5)-.5);
    float fifth=abs(fract(angle*1.9098593+.5)-.5);
    float edge=max(.0013,fwidth(radius));
    float dial=1.-smoothstep(.028,.052+.073*edge,ticks);
    float hour=1.-smoothstep(.008,.025+.124*edge,fifth);
    float arc=clamp(smoothstep(.911,.927,radius)*dial+smoothstep(.866,.881,radius)*hour,0.,1.);
    c=vec3(.944+.131*finish.g-.736*arc-.153*muck);
    c*=1.-.517*line(radius-.873,.005)-.311*line(radius-.673,.006);
    float now=mod(29640.+seconds,43200.);
    for(int j=0;j<3;j++){
      float turn=6.2831853*(j==2?floor(now)/60.:j==1?now/3600.:now/43200.);
      vec2 axis=vec2(sin(turn),cos(turn));
      float side=abs(dot(vec2(axis.y,-axis.x),p));
      float along=dot(axis,p);
      float thick=j==2?.007:j==1?.024:.036;
      float tip=j==2?.711:j==1?.619:.464;
      float blade=max(max(along-tip,-.158-along),side-thick*(1.-.841*along));
      float hand=1.-smoothstep(-.46*edge,.57*edge,blade);
      c=mix(c,j==2?vec3(.616,.117,.067):vec3(.084,.069,.043),hand);
    }
    highlight(reflect(-v,n),.047,.209);
`

function clockCase(api,o,wood){
  const stain=tint(wood,1.31),bright=tint(wood,1.74)
  const base=1.108,top=1.766,z=top-.151,d=.128
  o.box(0,.055,base,.306,.088,top-base,stain,361,.009)
  o.frame(0,.094,base,.302,top-base,trim,bright,361)
  o.panel(0,.0997,base+.029,.247,.302,tint(chalk,.763),457)
  for(const s of [-1,1]){
    o.turn(s*.134,.124,base+.025,[[.016,0],[.018,.021],[.011,.036],[.013,.044],
      [.012,.253],[.008,.261],[.014,.274],[.017,.301]],stain,361,9)
    for(const h of [.035,.181,.306])nozzle(o,s*.114,.101,base+h,
      [[.005,0],[.004,.016],[0,.0165]],brass,31,7)
  }
  for(const h of [.018,.168,.321]){
    o.box(0,.11,base+h,.279,.081,.013,bright,361,.003)
    o.panel(0,.151,base+h+.004,.281,.0018,brass,31)
  }
  for(const [h,w] of [[base-.018,.327],[base+.322,.31],[top-.003,.347]]){
    runMoulding(o,0,h,w,[[.019,0],[.143,0],[.159,.006],[.159,.012],
      [.149,.021],[.152,.026],[.146,.031],[.023,.031]],stain,361)
  }
  // Opposed scrolls and a small turned finial above the clock.
  for(const s of [-1,1]){
    const path=[]
    for(let i=0;i<=12;i++){
      const t=i/12
      const x=s*(.159-.134*t),h=top+.03+.043*t-.011*Math.sin(6.283*t)
      path.push([x,.101,h])
    }
    kitchenTube(o,path,.0127,stain,361,9)
    kitchenTube(o,path.map(([u,f,h])=>[u,f+.012,h-.005]),.0028,bright,361,6)
    nozzle(o,s*.042,.099,top+.057,[[.019,0],[.017,.009],[.011,.014],[.014,.022],[0,.024]],bright,361,14)
  }
  o.turn(0,.092,top+.023,[[.021,0],[.027,.023],[.019,.04],[.011,.053],[.015,.057],
    [.017,.071],[.014,.082],[.006,.091],[0,.094]],stain,361,11)
  nozzle(o,0,.092,z,[[.139,0],[.142,.018],[.131,.024],[.126,.028],[.12,.029],[.114,.022]],stain,361,28)
  nozzle(o,0,.108,z,[[.128,.01],[.125,.023],[.12,.027],[.115,.026],[.11,.018]],brass,31,36)
  o.disc(0,d,z,.116,chalk,458,36)
  const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
  for(let i=0;i<12;i++){
    const a=tau*i/12,x=Math.sin(a)*.09,h=z+Math.cos(a)*.09
    o.text(roman[i],x,d+.00045,h,.0131,ink,.026,{font:'serif',tracking:.024})
  }
  o.text('QUARTZ',0,d+.0006,z-.051,.0052,ink,.041,{font:'serif',tracking:.218})
  nozzle(o,0,d,z,[[.007,0],[.006,.003],[.003,.005],[0,.005]],brass,31,10)
  // Two small vases, each with a foot, rolled lip and open neck.
  for(const s of [-1,1]){
    const u=s*.042,b=base+(s===-1?.031:.181)
    o.turn(u,.117,b,[[.012,0],[.016,.005],[.013,.009],[.024,.028],
      [.026,.041],[.021,.053],[.011,.064],[.012,.079],[.014,.083],
      [.011,.084],[.009,.081],[.008,.057],[0,.056]],s===1?jade:chalk,369,12)
    o.turn(u,.117,b,[[.015,.062],[.013,.064],[.012,.067]],brass,31,12)
  }
}


function book(api,item,casework){
  const {x,y,side:s}=casework
  const {u,z,h,W,b,depth,angle,color,name,volume}=item
  const o=fitting(api,x,y+s*u,s,0,z,angle)
  const cover=bindings[color],pages=tint(chalk,.731+.074*(color%3))
  const face=depth+.0013
  const title=cover[0]>.41?ink:chalk
  // Only the free end needs page edges. Wrap the spine in five strips
  // and leave a lip around the upper ends of the signatures.
  o.shelf(.5*W,depth-b*.5,h-.001,W-.0031,b-.003,pages,143)
  o.shelf(.5*W,depth-.011,h,W,.022,cover,144)
  for(const s of [-1,1]){
    o.plane([W*(1+s)*.5,depth-b,0],[0,b,0],[0,0,h],[s,0,0],cover,144)
    o.shelf(W*.5+s*(W-.0015)*.5,depth-b*.5,h,.0015,b,cover,144)
  }
  for(let i=0;i<=4;i++)for(let j=0;j<=1;j++){
    const a=pi*(i/4-.5),f=Math.sin(a),k=Math.cos(a)
    const v=o.put([W*(f+1)*.5,depth+.0011*k,h*j],[.563*f,.841+.144*k,0],
      cover,456,i/4,j,.712+.278*k)
    if(i&&j)o.quad(v-3,v-2,v-1,v)
  }
  const cap=Math.min(.013,W*.354)
  o.text(volumes[name],W*.5,face+.00039,.531*h,cap,title,h*.616,
    {font:volume?'serif':'regular',tracking:.073,up:[1,0,0]})
  if(volume)o.text(String(volume),W*.5,face+.00039,.178*h,.0074,fawn,W*.71)
  if(!angle)return
  // The cover pivots on the shelf, so its shadow stays horizontal.
  fitting(api,x,y+s*u,s,0,z).shade(.5*W,depth-b*.5,.0006,W*1.6,b)
}

function openCabinet(o,wood,x){
  const panel=tint(wood,1.173)
  o.shade(x,.199,.002,.993,.646)
  o.box(x,.193,0,.68,.276,.082,tint(wood,.547),361)
  o.box(x,.059,.074,.685,.015,.709,tint(wood,.458),361)
  for(const d of [-1,1]){
    const u=x+d*.343
    o.box(u,.208,0,.019,.337,.811,wood,361)
    o.panel(u,.377,.007,.0189,.801,panel,361)
    for(const z of [.331,.363,.395,.427])o.disc(u,.378,z,.00196,ink,260,6)
  }
  for(const z of [.082,.368,.654,.791]){
    o.box(x,.213,z,.67,.316,.019,wood,361)
    o.panel(x,.372,z,.668,.018,tint(wood,1.257),361)
  }
  for(const s of [-1,1]){
    const u=x+.165*s
    o.box(u,.368,.674,.325,.035,.114,panel,361,.0029)
    o.frame(u,.385,.677,.318,.108,[[0,0],[.008,.003],[.011,.001],[.016,.005],[.02,.002]],wood,361)
    nozzle(o,u,.39,.732,[[.012,0],[.014,.004],[.008,.009],[.009,.013],[.016,.018],
      [.016,.024],[.009,.028],[.001,.029]],brass,31,9)
  }
  o.box(x,.213,.809,.709,.349,.017,panel,361,.003)
}

function files(api,o,item,room,seed){
  const rng=domesticSeed(seed)
  let {z,x,d}=item
  const p=room.profile
  for(let i=0;i<item.count;i++){
    const h=.023+.019*rng(),m=rng()>.5?navy:rust
    const a=.132*(rng()-.5)*p.disorder
    const [X,Y]=o.at(x+(rng()-.5)*.017*p.disorder,d+(rng()-.5)*.023*p.disorder,z)
    const [nx,ny]=o.vec([Math.sin(a),Math.cos(a),0])
    const q=fitting(api,X,Y,nx,ny,z)
    q.box(0,0,0,.197,.167,h,m,144)
    q.box(.001,.002,.002,.195,.165,h-.004,linen,143)
    q.panel(0,.0851,.006,.173,h-.012,ink,144)
    q.text(i===item.count-1?'INDEX':'VOLUME '+(i+1),0,.0858,h*.5,.0094,fawn,.158,{font:'serif',tracking:.169})
    z+=h
  }
}

export function sideboard(api,room,wood){
  const p=room.profile,a=sideboardPlan(room)
  const {x,y,side:s,clock,modules,books,stacks}=a
  const o=fitting(api,x,y,s,0)
  if(clock)clockCase(api,o,wood)
  if(!modules)return
  for(let i=0;i<modules;i++)openCabinet(o,wood,.705*(i-(modules-1)*.5))
  for(const item of books)book(api,item,a)
  for(const [i,item] of stacks.entries())files(api,o,item,room,p.family^(0xd5ab21+i))
  if(modules===2&&p.clutter>.247)stackVHS(o,-.174*modules,.226,.826,room,p.family^0xfe18c1)
  const photo=modules===2&&(p.ornament>.316||p.clutter>.466)
  if(photo)familyPhoto(api,room,o,wood)
  if(p.ornament>.421){
    const u=photo?.561:.213*modules
    const q=[[.038,0],[.041,.009],[.048,.013],[.067,.041],[.068,.064],[.052,.101],
      [.034,.121],[.022,.127],[.031,.15],[.056,.198],[.055,.202],[.05,.203],
      [.047,.197],[.017,.133],[.001,.127]]
    o.turn(u,.184,.826,q,rust,369,18)
    o.shade(u,.184,.8266,.237,.219)
  }
}

