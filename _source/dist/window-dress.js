import {wingCut,dressWing,gatheredHeading} from './drapery.js'
import {printUV} from './printing.js'
import {fitting,domesticSeed} from './domestic.js'
import {kitchenTube,runMoulding} from './cabinetry.js'
import {nozzle} from './plumbing.js'

const ivory=[.827,.782,.653],enamel=[.798,.788,.717],linen=[.768,.731,.649]
const brass=[.484,.297,.094],bronze=[.251,.146,.052],chrome=[.81,.841,.867],steel=[.618,.63,.637]
const carbon=[.022,.021,.017],navy=[.062,.083,.091],red=[.573,.051,.021]
const pi=Math.PI,tau=2*pi,tint=(a,k)=>a.map(v=>v*k)
const norm=([x,y,z])=>{const k=Math.hypot(x,y,z)||1;return [x/k,y/k,z/k]}
const sub=([x,y,z],[X,Y,Z])=>[x-X,y-Y,z-Z]
const cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X]
const joinery=[[0,0],[.005,.009,.694],[.012,.013,1.14],[.018,.011],
  [.024,.008,.78],[.037,.013],[.048,.013],[.055,.019],[.059,.018,1.17],[.063,0,.672]]

export const windowShader=`
  }else if(kind==440){
    // Woven face fabric. A wider registration on the reverse of the
    // folded hem catches light on both sides of each cartridge pleat.
    vec2 t=uv;
    float code=floor(t.x*.5);
    t.x-=code*2.;
    vec2 q=t*vec2(1.419,2.37);
    vec3 fibre=tex(carpet,q*vec2(2.447,.921));
    vec3 sheenF=tex(patina,q*vec2(2.047,.767));
    float flower=tex(brocade,q/vec2(.73,.82)).b;
    float jacquard=tex(brocade,q/vec2(.53,.68)).g;
    float pattern=code<.5?flower:code<1.5?jacquard:.164*jacquard;
    float hem=1.-smoothstep(.0,.024,edge(min(t,1.-t)));
    float piping=line(t.y-.962,.003)+line(t.y-.951,.001)+line(t.x-.971,.003);
    float joins=line(t.y-.021,.0021)+line(t.y-.028,.0024)+line(t.y-.045,.0038);
    float gathers=1.-smoothstep(.009,.058,t.y);
    float weave=.828+.257*fibre.b+.097*sheenF.b;
    c=vec3(weave)*(1.-.391*hem-.219*piping-.247*gathers-.269*joins);
    c*=1.-.149*upkeep.y-.183*muck;
    float turn=pow(1.-facing,1.56);
    c+=vec3(.328,.302,.271)*turn*(.381+.677*fibre.r);
    c+=vec3(.624,.451,.297)*pattern*(.481+.714*upkeep.w+.719*turn);
    c*=1.-vec3(.336,.188,.207)*pattern*step(code,.5)*step(flower,.694);
    c+=vec3(.216,.187,.134)*piping*turn;
    c+=vec3(.812,.412,.267)*smoothstep(.637,.927,flower)*step(code,.5);
    float glint=pow(facing,.717)*(1.-gathers)*(1.-.837*hem);
    c+=vec3(.064,.087,.141)*glint*sheenF.r;
    vec3 R=reflect(-v,normalize(n+.097*(fibre.rbg-.5)));
    highlight(R,.283+.071*sheenF.r,.029+.043*turn);
  }else if(kind==441){
    // Gathered voile and embroidered scallops. The inner layer follows
    // the engine's transparent pass and never blocks the slats behind it.
    vec2 t=uv;
    float valance=step(1.5,t.x);
    t.x-=2.*valance;
    vec2 q=t*mix(vec2(1.223,1.665),vec2(3.361,.359),valance);
    vec3 thread=tex(carpet,q*2.421);
    vec2 lace=fract(q*vec2(8.43,9.21))-.5;
    float crossweave=line(abs(lace.x)+abs(lace.y)-.363,.017);
    float worked=1.-smoothstep(.0,.217,1.-t.y);
    float dotty=line(length(lace)-.127,.059)*worked;
    float embroidery=tex(brocade,q/vec2(.32,.387)).b;
    float seam=line(t.y-.937,.006)+line(t.y-.956,.002);
    float fold=pow(1.-facing,1.53);
    c=vec3(.883+.224*thread.r+.16*fold)+.161*seam;
    c*=1.-.141*muck-.089*upkeep.y;
    coverage=.167+.11*valance+.127*fold+.161*worked;
    coverage+=.152*crossweave+.219*dotty+.316*seam+.098*thread.r+.238*embroidery;
    coverage=clamp(coverage,.08,.891);
  }else if(kind==442){
    // Cupped aluminium slats with silicone-painted leading edges.
    vec3 grain=tex(wear,plane*vec2(.681,6.45));
    float lip=line(uv.y-.939,.041);
    c=vec3(.785+.238*grain.g+.143*lip-.273*muck);
    vec3 R=reflect(-v,normalize(n+.019*(grain.gbr-.537)));
    highlight(R,.178+.091*upkeep.z,.181);
  }else if(kind==443){
    // A long shallow amber window shields the bimetallic scale.
    float knurl=cos(113.*atan(uv.y-.5,uv.x-.5));
    float ring=smoothstep(.402,.477,length(uv-.5));
    vec3 trim=tex(patina,plane*3.813);
    vec3 R=reflect(-v,normalize(n+.06*(trim.gbr-.513)));
    c=vec3(.741,.789,.801)*(.83+.171*trim.b+.173*knurl*ring);
    highlight(R,.041+.072*upkeep.z,.634);
    coverage=.119+.433*ring+.151*pow(1.-facing,1.4);
`

// The back of the fabric receives cool light from the recess. Blend
// that term before baking, with the corresponding switched-light banks.
function backlight(api,o,p,n,fraction){
  if(!(fraction>.006))return
  const position=o.pos(p)
  const front=api.light(...position,o.vec(n))
  const back=api.light(...position,o.vec([-.217*n[0],-.959,.157-.062*n[2]]))
  const a=front.map((v,i)=>v+fraction*back[i])
  if(front.banks&&back.banks){
    const t=fraction*back[1]/Math.max(a[1],.001)
    a.banks=front.banks.map((v,i)=>v+(back.banks[i]-v)*t)
  }
  return a
}
function grid(o,api,n,m,sample,colour,kind,transparent=false){
  const grid=[]
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)grid.push(sample(i/n,j/m))
  const step=n+1
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const idx=i+step*j,[point,g=1,u=i/n,v=j/m,transmit]=grid[idx]
    const du=sub(grid[idx+(i<n?1:0)][0],grid[idx-(i?1:0)][0])
    const dv=sub(grid[idx+(j<m?step:0)][0],grid[idx-(j?step:0)][0])
    const dir=norm(cross(du,dv))
    const normal=dir[1]<0?tint(dir,-1):dir
    const key=o.put(point,normal,colour,kind,u,v,g,backlight(api,o,point,normal,transmit))
    if(i&&j)(transparent?api.decal:o.quad)(key-step-1,key-step,key-1,key)
  }
}

export function sheers(api,o,room,bay){
  const {home}=room.custom,{head,sill,width}=bay
  const w=width*.5
  for(const s of [-1,1]){
    const reach=width*(.297+home.china*.093+s*(.012+.019*home.sill))
    const phase=tau*(home.note+.331*s)
    grid(o,api,38,10,(a,v)=>{
      const x=s*(w-.019-a*reach*(1.+.081*v+.023*Math.sin(phase+v*5.36)))
      const A=tau*(a*7.62+.117*Math.cos(v*3.19+phase)+.128*Math.sin(12*a+2.42*v+phase))
      const d=.103+.024*Math.sin(A)+.012*Math.cos(A*.817+v)+.014*Math.sin(v*3.48+phase)
      const wave=.019*Math.cos(a*tau*8.)+.009*Math.sin(A*.42)+.026*a**5
      const z=head-.048-(head-sill-.136-wave)*v
      return [[x,d,z],.864+.142*Math.sin(A),a,v,.261]
    },linen,441,true)
  }
  // The short upper ruffle is a separate strip, gathered between the
  // ends of the draw rod. Its deeper centre scallop covers the headrail.
  const count=width>3.4?5:4
  grid(o,api,99,5,(a,v)=>{
    const x=(a-.5)*(width+.024)
    const A=tau*(a*24.+.114*Math.sin(v*4.23))
    const d=.156+.019*Math.sin(A)+.012*v
    const lobe=.5-.5*Math.cos(tau*a*count)
    const rise=.113+.126*lobe+.012*Math.sin(74.*a)+.022*Math.sin(A*.533)
    return [[x,d,head+.013-rise*v],.937+.153*Math.sin(A),a+2,v]
  },ivory,441,true)
}

export function pleatedWing(api,o,room,bay,side,cloth){
  const wing=wingCut(room.profile,room.custom.home,bay,side)
  const {loops,rows,drape}=wing
  const m=rows.length-1
  grid(o,api,loops*10,m,(a,b)=>drape(a,rows[Math.round(b*m)]),cloth,440)
  dressWing(o,bay,wing,cloth)
  if(side>0)gatheredHeading(o,room,bay,cloth)
}

function slats(o,room,bay,D,width){
  const {home,blind}=room.custom,{head,sill}=bay
  const spacing=.0289
  const theta=.407+.403*home.sill
  const dz=.036*Math.sin(theta),b=.036*Math.cos(theta)
  const half=.5*width
  const extent=(head-sill-.136)*(.558+.123*blind)
  const count=Math.floor(extent/spacing),flange=head-.076-count*spacing
  const colour=home.casework>.73?tint(ivory,.763):enamel
  o.box(0,-D+.128,head-.063,width,.066,.059,ivory,442,.006)
  o.panel(0,-D+.162,head-.058,width-.018,.003,tint(steel,.373),442)
  o.box(0,-D+.133,flange-.021,width,.058,.027,colour,442,.004)
  const stations=[-1,-.817,-.714,-.478,-.203,0,.203,.478,.714,.817,1]
  for(let i=0;i<count;i++){
    const base=head-.073-i*spacing
    const depth=-D+.123
    for(let j=0;j<stations.length;j++)for(let l=0;l<=2;l++){
      const a=stations[j],k=l/2
      const x=a*half
      const sag=-.003*Math.pow(Math.cos(a*6.86),2)
      const z=base+dz*(.5-k)+.0023*Math.sin(k*pi)+sag
      const n=[.009*Math.sin(a*13.72),Math.sin(theta)+.19*(k-.5),Math.cos(theta)]
      const key=o.put([x,depth+b*(k-.5),z],n,colour,442,(a+1)*.5,k,.741+.181*k+.043*Math.cos(i*.357))
      if(j&&l)o.quad(key-4,key-3,key-1,key)
    }
  }
  for(const s of [-1,1]){
    for(const a of [.714,.203]){
      const x=s*half*a
      for(const f of [-1,1]){
        o.bar([x,-D+.123+f*.021,head-.041],[x,-D+.123+f*.021,flange],.0018,linen,265,5)
      }
      o.box(x,-D+.129,head-.071,.024,.067,.053,tint(colour,.896),442)
      o.disc(x,-D+.164,head-.042,.0036,chrome,370,7)
      o.box(x,-D+.132,flange-.021,.026,.061,.027,colour,442)
    }
  }
  const u=half-.031,d=-D+.173
  // Twin draw cords turn down over the pulley and return to a cleat.
  // The tilt wand hangs from the opposite corner of the headrail.
  nozzle(o,u,d-.024,head-.047,[[.013,0],[.014,.016],[.012,.024],[0,.024]],chrome,370,10)
  const Z=sill+.338
  o.box(u+.021,d-.065,Z-.049,.039,.096,.108,colour,442)
  for(const f of [-1,1]){
    const x=u+f*.002
    o.bar([u+.012,d-.024,Z],[u+.012,d+.018,Z+.041*f],.0042,brass,31,7)
    const knots=[[x,d-.009,head-.052],[x,d+.005,head-.078],[x-.009,d+.019,Z+.084],
      [x+.009,d+.026,Z+.036],[x+.021,d+.017,Z+.013],[x+.008,d+.013,Z-.029],
      [x-.02,d+.023,Z-.064],[x-.043+f*.012,d+.019,Z-.181]]
    kitchenTube(o,knots,.0018,ivory,265,5)
    o.turn(x-.043+f*.012,d+.019,Z-.218,[[.009,0],[.009,.008],[.004,.037],[0,.041]],ivory,442,8)
  }
  o.bar([-u,d-.007,head-.053],[-u+.034,d+.026,head-.72],.0047,ivory,442,8)
  o.turn(-u+.034,d+.026,head-.772,[[.008,0],[.009,.012],[.007,.056],[.004,.064]],ivory,442,9)
}

export function dressedWindow(api,room,wood,cloth){
  const {c,w,bays,home}=room.custom,bay=bays[0]
  const {width,head,sill,depth,y,side}=bay
  const o=fitting(api,c+side*w,y,-side,0)
  const h=head-sill,half=width*.5
  const D=depth-.077,inset=Math.min(.633,.173+.331*depth),outer=half-inset
  const finish=tint(ivory,.871),glaze=[.147,.264,.369]
  // Separate splayed returns, puttied exterior lights and sliding
  // centre sashes. The bottom rail sits below the sloping sill.
  o.frame(0,.006,sill-.067,width+.138,h+.143,joinery,wood,361)
  o.box(0,-depth*.5+.054,sill-.029,width+.194,depth+.227,.062,wood,361)
  runMoulding(o,0,sill,width+.23,[[.11,-.042],[.173,-.042],[.187,-.036],
    [.192,-.027],[.193,.012],[.185,.023],[.172,.032],[.114,.033],[.11,-.042]],wood,361)
  o.box(0,.032,sill-.151,width+.127,.062,.117,finish,362)
  o.box(0,.059,sill-.16,width+.161,.037,.023,wood,361,.004)
  for(const s of [-1,1]){
    const L=Math.hypot(D,inset),n=[-s*D/L,inset/L,0]
    o.plane([s*half,0,sill],[s*-inset,-D,0],[0,0,h],n,glaze,266)
    for(const z of [sill+.067,sill+h*.448,head-.063]){
      o.bar([s*half,.022,z],[s*outer,-D+.027,z],.026,finish,362,9)
      o.bar([s*half,.017,z+.022],[s*outer,-D+.019,z+.022],.008,ivory,362,7)
      o.box(s*outer*.5,-D+.008,z-.028,outer,.056,.056,finish,362)
      o.box(s*outer*.5,-D+.036,z-.018,outer,.013,.008,ivory,362)
    }
    o.box(s*outer,-D+.013,sill,.104,.105,h,finish,362)
    o.box(s*half,0,sill,.076,.065,h,wood,361)
    o.panel(s*outer/2,-D-.024,sill,outer,h,glaze,266)
    o.box(s*outer/2,-D+.009,sill,.026,.057,h,finish,362)
    o.panel(s*outer/2,-D+.038,sill,.007,h,ivory,362)
  }
  o.box(0,-D+.017,sill,.091,.088,h,finish,362)
  o.box(0,-D+.071,sill+h*.43,.142,.054,.055,bronze,31,.009)
  o.bar([-.021,-D+.097,sill+h*.45],[.04,-D+.107,sill+h*.449],.008,brass,31,9)
  slats(o,room,bay,D,2*outer-.026)
  sheers(api,o,room,bay)
  const paint=tint(cloth,home.casework>.431?1.27:1.04)
  o.bar([-half-.231,.282,head+.053],[half+.231,.282,head+.053],.0145,wood,361,12)
  for(const s of [-1,1]){
    const u=s*(half+.146),x=s*(half+.253)
    o.box(u,.031,head+.019,.061,.041,.093,wood,361,.007)
    o.bar([u,.044,head+.076],[u,.283,head+.056],.0096,brass,31,9)
    o.turn(x,.282,head+.02,[[.011,0],[.026,.007],[.032,.024],[.032,.037],[.022,.057],[0,.063]],wood,361,12)
    o.bar([x-s*.013,.282,head+.053],[x-s*.039,.282,head+.053],.019,brass,31,9)
    pleatedWing(api,o,room,bay,s,paint)
  }
  if(home.pattern>.621){
    runMoulding(o,0,head,width+.651,[[.036,.039],[.38,.039],[.388,.052],[.389,.127],
      [.394,.143],[.414,.15],[.415,.166],[.021,.166]],wood,361)
    o.panel(0,.39,head+.056,width+.64,.008,tint(brass,.735),31)
  }
}

function lithograph(o,a,wood,inverted,variant){
  const w=a*1.52,Z=1.551-a*.5
  const wide=w+.259,high=a+.259
  const col=tint(wood,.811),mat=tint(ivory,.928)
  o.box(0,.017,Z-.117,wide-.024,.029,high-.024,tint(wood,.361),361)
  // V-groove, rebate, narrow gilt slip and an independent card mount.
  o.frame(0,.031,Z-.1295,wide,high,[[0,-.021],[0,.014,.794],[.004,.021],
    [.013,.024,1.193],[.018,.021],[.023,.014,.724],[.025,.016],
    [.031,.019],[.036,.017],[.038,.009,.603],[.04,.002]],col,361)
  o.frame(0,.048,Z-.108,wide-.043,high-.043,[[0,-.004],[.001,.002],[.004,.002],[.005,-.002]],brass,31)
  o.frame(0,.036,Z-.093,w+.186,a+.186,[[0,0],[.069,0],[.071,.001,.89],
    [.072,.001],[.073,0],[.089,0],[.093,-.003,.817]],mat,20)
  for(let j=0;j<=1;j++)for(let i=0;i<=1;i++){
    const k=o.put([(i-.5)*w,.0336,Z+a*j],[0,1,0],[1,1,1],601,
      ...printUV('lake',inverted?1-i:i,inverted?j:1-j))
    if(i&&j)o.quad(k-3,k-2,k-1,k)
  }
  o.text('LAKEVIEW',0,.0375,Z-.045,.0126,bronze,.211,{font:'serif',tracking:.302})
  o.text('NO. '+(variant+11),w*.424,.0374,Z-.045,.0068,navy,.073,{font:'regular'})
  for(const s of [-1,1])o.panel(s*.148,.0372,Z-.0453,.081,.0009,bronze)
}

function rails(o,u,width,wood,p){
  if(width<.27||p.ornament<.429)return
  const col=tint(wood,.886)
  runMoulding(o,u,.782,width,[[.002,0],[.019,.001],[.019,.009],[.027,.011],[.031,.02],
    [.024,.027],[.021,.051],[.027,.058],[.031,.07],[.027,.074],[.002,.074]],col,361)
  o.panel(u,.032,.842,width,.003,tint(wood,1.141),361)
  if(p.ornament<.691||width<.733)return
  const count=Math.max(1,Math.round(width/.864)),w=width/count
  for(let i=0;i<count;i++){
    const x=u+(i-(count-1)*.5)*w
    o.frame(x,.001,.169,w-.107,.561,[[0,0],[.003,.009],[.016,.009],[.019,0,.794]],tint(wood,1.32),361)
  }
}

export function wallAlbum(api,room,wood){
  const {c,w,side,split,start,end,variant,bays,returning}=room.custom,p=room.profile
  const [lounge,dining]=bays
  const {receiving,media,album}=room.custom.rental||{}
  const span=split-Math.max(lounge.y+lounge.width/2,receiving?receiving.y+.16:0)
  lithograph(fitting(api,c+side*w,split-.5*span,-side,0),Math.min(.87,.51*span),wood,false,variant)
  if(media==='frames')for(const s of [-1,1])
    lithograph(fitting(api,room.custom.seat+s*.509,split,0,-1,.477),.419,wood,returning&&s===side,variant)
  // The tenant collects copies of one landscape. The print, catalogue
  // number and size match. One of the rows is upside down in its mounts.
  if(album){
    const length=receiving?receiving.y-start-.427:split-start-4.237,count=Math.floor(length/.987)
    const height=Math.min(.46,(length/count-.34)/1.52)
    for(let i=0;i<count;i++){
      const y=start+.227+length*(i+.5)/count
      for(const row of [0,1]){
        const o=fitting(api,c-side*w,y,side,0,row*.781-.269)
        lithograph(o,height,wood,returning?!row:!!row,variant)
      }
    }
  }
  if(dining.encore||dining.use==='dining')
    lithograph(fitting(api,c-side*((room.custom.rental?.left??w)+dining.depth),dining.y,side,0),.72+.14*variant,
      wood,returning&&p.decoherence>.5,variant)
  // Stop chair rails on the window casing, the doorway reveals and the
  // front of the fitted run. Never draw them through an opening.
  for(const s of [-1,1]){
    const x=c+s*w
    const wall=(a,b)=>{
      if(b-a>.22)rails(fitting(api,x,(a+b)*.5,-s,0),0,b-a,wood,p)
    }
    if(s===side){
      wall(start+.16,lounge.y-lounge.width*.5-.064)
      wall(lounge.y+lounge.width*.5+.064,split)
      if(!room.custom.rental)wall(split+.16,end-.789)
    }else{
      wall(start+.16,split)
      if(room.custom.rental)continue
      wall(split+.16,dining.y-dining.width*.5-.071)
      wall(dining.y+dining.width*.5+.071,end)
    }
  }
}

function screw(o,u,d,z){
  o.disc(u,d,z,.0037,chrome,370,9)
  o.bar([u-.0022,d+.0004,z-.001],[u+.0022,d+.0004,z+.001],.00052,carbon,260,5)
}

export function duplex(o,wood){
  // Both cords have their own socket and a moulded plug. The two
  // strain reliefs preserve the original lamp and television positions.
  const plate=tint(ivory,.887)
  o.box(0,.01,.224,.102,.018,.171,tint(wood,.51),361,.005)
  o.box(0,.018,.229,.096,.018,.166,plate,373,.005)
  for(const z of [.273,.348]){
    o.disc(0,.0278,z,.029,navy,260,16)
    o.disc(0,.0291,z,.027,ivory,373,16)
    nozzle(o,0,.03,z,[[.019,0],[.021,.003],[.021,.021],[.017,.026],
      [.012,.029],[.009,.034],[.008,.049],[0,.049]],carbon,373,13)
    for(const d of [.063,.067,.071,.075])
      nozzle(o,0,d,z,[[.009,0],[.01,.001],[.009,.002]],navy,260,8)
  }
  screw(o,0,.028,.31)
}

export function climateControl(api,room){
  const {door,side,split,home,rental}=room.custom,x=door-side*(rental?rental.opening*.5+.338:1.118)
  const o=fitting(api,x,split)
  const h=1.44,body=home.casework>.56?bronze:tint(ivory,.892)
  const m=body===bronze?31:373
  // Small back plate, mounting dial, fluted clear skirt and domed push
  // button. Two scales turn in opposite directions below one fixed lens.
  nozzle(o,0,0,h,[[.075,0,.318],[.076,.006],[.073,.011],[.066,.013],
    [.064,.024],[.063,.028],[.053,.03],[0,.03]],body,m,22)
  nozzle(o,0,.027,h,[[.063,0],[.063,.003],[.059,.005],[0,.005]],bronze,31,24)
  nozzle(o,0,.031,h,[[.061,0],[.064,.008],[.063,.016],[.06,.023],
    [.053,.031],[.044,.034],[.04,.032],[0,.031]],body,m,28)
  o.disc(0,.066,h,.044,chrome,370,27)
  o.disc(0,.0665,h,.041,ivory,260,28)
  for(const sign of [-1,1]){
    for(let i=0;i<21;i++){
      const a=(i-10)*.121,cs=Math.cos(a),sn=Math.sin(a)
      const long=i%5===0,R=long?.032:.029,r=.024
      o.bar([sn*r,.068,h+sign*cs*r],[sn*R,.068,h+sign*cs*R],long?.00076:.00047,carbon,260,5)
      if(long)o.text(String(50+i*2),sn*.036,.069,h+sign*cs*.036,.0043,carbon,.0093,{font:'regular'})
    }
    const a=sign>0?.021:.196
    o.bar([0,.069,h],[Math.sin(a)*.032,.069,h+sign*Math.cos(a)*.032],.00091,red,260,5)
  }
  const lens=o.put([0,.077,h],[0,1,0],enamel,443,.5,.5)
  for(let i=0;i<=32;i++){
    const a=tau*i/32,cs=Math.cos(a),sn=Math.sin(a)
    const v=o.put([.044*cs,.071,h+.044*sn],[.31*cs,.95,.31*sn],enamel,443,.5+.5*cs,.5+.5*sn)
    if(i)api.decal(lens,lens,v-1,v)
  }
  nozzle(o,0,.074,h,[[.021,0],[.022,.003],[.019,.005],[0,.006]],chrome,370,22)
  o.disc(0,.0806,h,.017,tint(navy,.722),373,20)
  o.text('ZONE',0,.0814,h,.0048,enamel,.026,{tracking:.123})
  const v=side*.144
  o.box(v,.008,1.193,.08,.019,.132,tint(ivory,.286),373,.003)
  o.box(v,.016,1.197,.078,.018,.129,ivory,373,.004)
  for(const H of [1.209,1.315])screw(o,v,.026,H)
  o.panel(v,.026,1.236,.024,.051,carbon,260)
  o.box(v,.027,1.244,.019,.011,.036,linen,373,.004)
  runMoulding(o,v,1.251,.015,[[.028,0],[.048,.013],[.048,.022],[.028,.018]],ivory,373)
  o.text('ON',v,.049,1.267,.0032,navy,.011,{font:'regular'})
}
