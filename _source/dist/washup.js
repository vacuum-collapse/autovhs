import {printUV} from './printing.js'
import {fitting,domesticSeed} from './domestic.js'
import {kitchenTube} from './cabinetry.js'
import {nozzle} from './plumbing.js'

const ivory=[.821,.792,.668],cream=[.745,.632,.418],porcelain=[.863,.874,.832]
const chrome=[.851,.867,.862],steel=[.649,.682,.709],brass=[.529,.321,.091]
const fern=[.038,.246,.143],indigo=[.023,.085,.181],red=[.424,.063,.029]
const ink=[.017,.015,.013],tea=[.037,.011,.002],coffee=[.023,.008,.003]
const buff=[.652,.418,.109],rust=[.233,.082,.021],wax=[.103,.114,.111]
const pi=Math.PI,tint=(a,k)=>a.map(v=>v*k)

export const dishShader=`
  }
  if(kind==369){
    // Glaze pools over the foot and rim of each cup. A narrow transfer
    // stripe has a softer edge around a worn, stained porcelain body.
    vec2 p=uv;
    vec3 glaze=tex(wear,plane*5.243);
    vec3 wash=tex(patina,plane*vec2(1.62,4.14));
    float high=line(p.y-.571,.021);
    float low=line(p.y-.418,.007);
    float band=(high+.767*low)*(1.-upkeep.z*.51*glaze.g);
    float rough=.05+.096*upkeep.z+.034*glaze.b;
    vec3 rim=mix(vec3(.437,.559,.714),vec3(.864,.684,.369),step(.51,L.b));
    c=vec3(.843+.217*glaze.g+.084*wash.r)*(1.-.196*muck);
    c*=mix(vec3(1.),rim,band);
    c+=vec3(.052,.073,.086)*pow(1.-facing,3.);
    vec3 R=reflect(-v,normalize(n+.027*(glaze.bgr-.511)));
    spec+=vec3(.009,.014,.017)*smoothstep(.2,.82,R.z)*pow(1.-facing,2.);
    highlight(R,rough,.417);
  }else if(kind==370){
    // Plated brass. The rim picks up the diffuser and the dark run of
    // cabinets on either side of the small square kitchen.
    vec3 grit=tex(wear,plane*3.721);
    float pits=upkeep.z*smoothstep(.57,.801,grit.g);
    vec3 R=reflect(-v,normalize(n+(.013+.064*pits)*(grit.gbr-.507)));
    float panel=abs(R.y)+.241*R.x;
    float dark=1.-smoothstep(-.147,.071,R.z);
    float light=smoothstep(.197,.576,R.z);
    float edgeLight=1.-smoothstep(.028,.116,abs(.81*R.x-.61*R.y-.24));
    float horizon=.42+.169*panel-.267*dark+.258*light;
    float body=horizon*(1.-.26*pits-.247*muck);
    c=vec3(body,body*.987,body*.932);
    c+=vec3(.352,.301,.214)*(1.-dark)*edgeLight;
    c+=vec3(.611,.541,.477)*line(R.z-.786,.074)*light;
    spec+=vec3(.023,.026,.029)*pow(1.-facing,3.)*smoothstep(.071,.23,L.g);
    highlight(R,.043+.085*pits+.041*grit.b,1.127);
  }else if(kind==371){
    // A soft translucent wash bottle and fluting around the neck.
    vec3 skin=tex(carpet,plane*vec2(2.84,.93));
    float belt=sin(uv.y*82.);
    float rib=step(.49,uv.y)*step(uv.y,.772)*(1.-smoothstep(.01,.06,fwidth(uv.y)));
    float edgeLight=pow(1.-facing,1.53);
    c=vec3(.427+.143*skin.g+.069*rib*belt+.669*edgeLight);
    c+=vec3(.063,.281,.146)*smoothstep(.31,.76,uv.y);
    vec3 R=reflect(-v,normalize(n+.021*(skin.grb-.51)));
    highlight(R,.074+.084*upkeep.z,.354);
    spec+=vec3(.008,.015,.016)*edgeLight;

`

export function easeBends(points){
  // Interpolate through each measured bend. The end tangents remain
  // attached to the wall of the cup and the centre of its hanging hook.
  const path=[]
  for(let i=0;i<points.length-1;i++){
    const a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)]
    path.push(b,b.map((v,k)=>(9.*(v+c[k])-a[k]-d[k])/16.))
  }
  path.push(points.at(-1))
  return path
}

// A foot ring and an open bowl, including the glaze on the inside. The
// painted part of the handle is continuous between two broad clay lugs.
export function teaCup(o,x,d,z,body,k=1,used=false,small=false,memo=false){
  const r=small?.792:1
  const shape=small?
    [[.024,0],[.025,.004],[.031,.008],[.036,.022],[.036,.061],
      [.035,.066],[.032,.065],[.029,.026,.68],[.023,.011,.568],[0,.01,.46]]:
    [[.031,0],[.032,.003],[.034,.006,.866],[.038,.009],[.042,.019],
      [.044,.078],[.044,.092],[.043,.096],[.041,.097],[.039,.094],
      [.039,.079,.872],[.036,.018,.561],[.029,.012,.443],[0,.012,.415]]
  const segments=small?18:memo?36:24
  o.turn(x,d,z,shape,body,369,segments)
  if(memo){
    // A reduced landscape transfer on each face, between two thin
    // fired lines. The lip is clear of the picture and both handles.
    const band=body[0]>.4?indigo:cream
    for(const side of [-1,1])for(let i=0;i<=12;i++)for(let j=0;j<=1;j++){
      const a=(i/12-.5)*2*pi/3,u=Math.sin(a)*side,v=Math.cos(a)*side
      const r=j?.04427:.04226,h=j?.078:.019
      const k=o.put([x+r*u,d+r*v,z+h],[u,v,-.033],[1,1,1],601,...printUV('lake',i/12,1-j))
      if(i&&j)o.quad(k-3,k-2,k-1,k)
    }
    o.turn(x,d,z,[[.0418,.0174],[.0426,.0195]],band,148,segments)
    o.turn(x,d,z,[[.0445,.0779],[.0445,.0799]],band,148,segments)
  }
  const points=small?
    [[.033,.052],[.048,.057],[.058,.053],[.061,.043],[.059,.033],[.051,.023],[.035,.018]]:
    [[.04,.079],[.047,.082],[.057,.084],[.066,.084],[.073,.081],[.077,.074],
      [.078,.065],[.076,.054],[.071,.043],[.064,.035],[.054,.028],[.039,.023]]
  const path=easeBends(points).map(([u,h])=>[x+u*k,d,z+h])
  kitchenTube(o,path,.0064*r,body,148,small?8:11)
  if(used){
    const t=used===2?.058:.023
    o.turn(x,d,z,[[.0378,t],[.0381,t+.003],[.035,t+.002],[0,t+.002]],used===2?coffee:tea,147,17)
    o.turn(x,d,z,[[.0364,t+.002],[.0362,t+.003],[.0358,t+.003]],rust,147,13)
  }
  if(memo&&used){
    for(let i=0;i<6;i++){
      const a=.483+.134*i
      const X=x+.034*Math.cos(a),Y=d+.034*Math.sin(a)
      const height=z+(used===2?.06:.025)
      o.turn(X,Y,height,[[.001+.0001*i,0],[.001,.0008],[0,.001]],cream,147,6)
    }
  }
  if(!small)o.shade(x,d,z+.001,.169,.162)
}

// The first dish in a stack stands on its foot. Each additional dish
// nests into the one below it, with a tiny shift allowed by the rim.
export function dishStack(o,u,d,z,r,count,body,band,seed,deep=false){
  const rand=domesticSeed(seed),pitch=deep?.018:.012
  for(let i=0;i<count;i++){
    const x=u+(rand()-.5)*.004,y=d+(rand()-.5)*.004,h=z+pitch*i
    const top=i===count-1
    const shape=deep?
      [[.412*r,0],[.453*r,.006],[.721*r,.016],[.903*r,.031],[r,.056],
        [r,.059],[r*.954,.059],[.822*r,.032],[.62*r,.018],[0,.014]]:
      [[.527*r,0],[.568*r,.005],[.701*r,.009],[.934*r,.017],
        [r,.019],[.988*r,.022],[.855*r,.018],[.623*r,.011],[0,.009]]
    const profile=top?shape:shape.slice(0,7)
    o.turn(x,y,h,profile,body,148,top?22:16)
    if(i===count-1||i%2===0){
      const offset=deep?.059:.021
      o.turn(x,y,h+offset,[[.987*r,-.003],[1.013*r,-.002],[1.012*r,.0007],[.983*r,.001]],band,148,top?22:16)
    }
  }
}

function sinkBowl(o,x,d){
  // Inset from the 681 x 463 mm rim, corner radius, height and local
  // occlusion. The drawn steel goes through the actual worktop opening.
  const stations=[
    [0,.028,.94,.33],[0,.028,.945,.718],[.002,.028,.949,1.194],
    [.006,.028,.951,1.141],[.022,.031,.951,.981],[.028,.033,.948,.93],
    [.032,.041,.938,.75],[.043,.049,.817,.581],[.05,.053,.792,.572],
    [.064,.058,.777,.674],[.086,.066,.769,.629],[.112,.073,.768,.674],
    [.146,.072,.766,.722],[.179,.052,.765,.667],[.216,.015,.764,.53]
  ]
  const N=5,S=4*(N+1)+1
  for(let j=0;j<stations.length;j++){
    const [a,r,h,g]=stations[j],W=.3405-a,B=.2315-a
    const [lo,,z]=stations[Math.max(0,j-1)],[hi,,H]=stations[Math.min(j+1,stations.length-1)]
    const t=Math.atan2(hi-lo,H-z),nx=Math.cos(t),nz=Math.sin(t)
    for(let i=0;i<S;i++){
      const side=Math.floor(i/(N+1))%4,A=(side+(i%(N+1))/N)*pi*.5
      const cs=Math.cos(A),sn=Math.sin(A)
      const u=x+(W-r)*(side===0||side===3?1:-1)+r*cs
      const y=d+(B-r)*(side<2?1:-1)+r*sn
      const k=o.put([u,y,h],[cs*nx,sn*nx,nz],steel,367,i/(S-1),j/stations.length,g)
      if(i&&j)o.quad(k-S-1,k-S,k-1,k)
    }
  }
  o.shelf(x,d,.764,.249,.031,steel,367,.53)
  o.turn(x,d,.763,[[.061,.001],[.058,.005],[.052,.006],[.046,.003],[0,.002]],chrome,370,24)
  o.turn(x,d,.766,[[.045,.0],[.04,.0011],[0,.001]],wax,260,20)
  o.turn(x,d,.766,[[.04,.001],[.035,.003],[.026,.004],[.011,.006],[0,.006]],steel,367,21)
  for(let i=0;i<12;i++){
    const a=pi*i/6
    o.turn(x+.028*Math.cos(a),d+.028*Math.sin(a),.77,[[.0047,0],[0,.0001]],ink,260,6)
  }
  o.turn(x,d,.772,[[.009,0],[.006,.002],[0,.002]],chrome,370,9)
}

function deckTap(o,x,room){
  const d=.121,z=.941,{home}=room.custom
  const plate=home.casework<.53?chrome:steel
  o.box(x,d,z,.284,.064,.007,wax,260,.0031)
  o.box(x,d,z+.003,.282,.063,.013,plate,370,.005)
  for(const f of [-1,1]){
    o.turn(x+.141*f,d,z,[[.031,0,.437],[.031,.011],[.028,.015],[0,.016]],plate,370,15)
  }
  o.turn(x,d,z,[[.034,.012,.519],[.034,.018],[.03,.024],[.028,.027],
    [.024,.053],[.021,.057],[.019,.059],[.019,.068],[.015,.071]],plate,370,18)
  o.turn(x,d,z,[[.023,.058],[.023,.061],[.022,.063],[0,.063]],wax,260,16)
  o.turn(x,d,z,[[.02,.063],[.021,.065],[.021,.081],[.018,.084],[.014,.091],[0,.092]],plate,370,18)
  const angle=(home.china-.5)*.568,cs=Math.cos(angle),sn=Math.sin(angle)
  const high=home.pattern<.739
  const p=(a,h)=>[x+sn*a,d+cs*a,h]
  const points=[p(0,1.024),p(0,1.047)]
  if(high){
    const y=1.142
    points.push(p(0,y))
    for(let j=1;j<=16;j++){
      const t=pi*j/16
      points.push(p(.106*(1-Math.cos(t)),y+.101*Math.sin(t)))
    }
    points.push(p(.212,1.114))
  }else{
    for(const [a,h] of [[.001,1.062],[.008,1.081],[.021,1.094],[.04,1.101],
      [.149,1.113],[.173,1.114],[.191,1.108],[.207,1.095],[.212,1.081]])points.push(p(a,h))
  }
  kitchenTube(o,points,high?.012:.015,chrome,370,14)
  const [u,y,h]=points.at(-1)
  o.turn(u,y,h,[[.016,-.026],[.018,-.024],[.018,-.009],[.016,-.008],
    [.016,-.004],[.018,-.003],[.018,.004],[.013,.009]],chrome,370,16)
  o.turn(u,y,h-.0261,[[0,0],[.014,0],[.015,.003]],wax,260,12)
  o.turn(u,y,h-.025,[[.018,.001],[.018,.006],[.016,.008]],steel,367,20)
  for(const side of [-1,1]){
    const v=x+side*.103
    o.turn(v,d,z,[[.029,.013],[.03,.018],[.026,.025],[.022,.031],
      [.019,.052],[.014,.055],[.014,.062],[0,.064]],plate,370,24)
    o.turn(v,d,z,[[.023,.049],[.023,.052],[.019,.055],[0,.055]],wax,260,22)
    const handle=home.casework>.727?ivory:chrome,m=handle===ivory?369:370
    o.turn(v,d,z,[[.024,.054],[.028,.055],[.03,.057],[.0315,.061],
      [.032,.066],[.0316,.073],[.031,.077],[.029,.0796],[.026,.082],
      [.022,.0834],[.016,.084],[0,.084]],handle,m,28)
    const lever=[[.017,.065],[.034,.069],[.051,.076],[.064,.079],[.072,.079]]
    kitchenTube(o,easeBends(lever).map(([A,H])=>[v+A*side,d,z+H]),.0094,handle,m,12)
    o.turn(v,d,z,[[.016,.083],[.014,.086],[0,.086]],porcelain,148,22)
    o.turn(v,d,z,[[.013,.085],[.012,.087],[.011,.087],[.01,.086]],side<0?red:indigo,148,22)
    o.stamp(side<0?'H':'C',v,d,z+.0873,.0075,ink,.012,{font:'regular'})
  }
}

function soap(o,x,z,room){
  const d=.179,p=room.profile
  // The straight lemon-yellow bottle has a snap cap. The wider
  // waisted variant has a two-piece pull stop and softened sides.
  const straight=room.custom.home.china<.462
  const body=straight?[.961,.601,.057]:fern
  if(straight){
    o.turn(x,d,z,[[.031,0],[.035,.001],[.037,.003],[.038,.006],[.0383,.025],
      [.038,.028],[.0382,.032],[.0382,.174],[.038,.177],[.0383,.181],
      [.038,.193],[.036,.203],[.033,.209],[.025,.217],[.017,.223],
      [.015,.227],[.0148,.231],[0,.232]],body,371,28)
    o.turn(x,d,z,[[.015,.224],[.016,.226],[.016,.228],[.015,.229],[.0165,.23],
      [.0165,.245],[.0159,.246],[.017,.247],[.017,.251],[.016,.252],[0,.252]],porcelain,373,22)
    o.box(x,d-.0162,z+.244,.009,.0023,.0075,porcelain,373)
    o.box(x,d+.0164,z+.247,.013,.004,.0037,porcelain,373,.001)
  }else{
    o.turn(x,d,z,[[.039,0],[.049,.005],[.053,.011],[.055,.019],[.056,.099],
      [.053,.129],[.057,.154],[.052,.168],[.033,.184],[.024,.207],
      [.017,.213],[.016,.226],[0,.226]],body,371,24,.681)
    o.turn(x,d,z,[[.019,.211],[.021,.214],[.021,.231],[.017,.235],[.011,.236],
      [.01,.239],[.013,.244],[.013,.248],[.006,.25],[0,.25]],red,260,18)
  }
  // Trim the lemon label to the moulded landing, including its
  // rounded corners. Tilt the oval's normals to follow both radii.
  const span=straight?2.871:2.144,h=straight?.052:.029
  for(let i=0;i<=20;i++)for(let j=0;j<2;j++){
    const a=(i/20-.5)*span
    const u=Math.sin(a),v=Math.cos(a)
    const edge=(i===0||i===20)?.0024:0
    const r=straight?.03863:j?.05647:.05561
    const flat=straight?1:.681,L=Math.hypot(u*flat,v)
    const H=h+.073*j+edge*(1-2*j)
    const k=o.put([x+r*u,d+r*v*flat,z+H],[u*flat/L,v/L,0],[1,1,1],
      601,...printUV('fresh',i/20,1-j))
    if(i&&j)o.quad(k-3,k-2,k-1,k)
  }
  if(straight){
    o.turn(x,d,z,[[.0387,.038],[.0387,.041]],red,260,28)
    o.turn(x,d,z,[[.0387,.144],[.0387,.147]],red,260,28)
  }
  o.shade(x,d,z+.001,.137,.116)
  o.contact(x,d,z,straight?.053:.071,.048,.019,.421)
  if(p.clutter>.381){
    const t=.388+.091*p.disorder
    o.box(x,t,z,.101,.068,.025,buff,279,.008)
    o.box(x,t,z+.021,.101,.069,.009,tint(fern,.51),279,.004)
    o.shade(x,t,z+.001,.157,.111)
  }
}

function dishRack(o,x,room){
  // The cradle is a coated wire grid with a draining tray. Dishes lean
  // against the stops but touch the lower pair of longitudinal wires.
  const z=.941,p=room.profile,coat=[.634,.676,.516]
  o.box(x,.385,z,.179,.416,.012,coat,260,.005)
  for(const e of [-1,1]){
    o.box(x+e*.087,.385,z+.009,.005,.409,.008,coat,260)
    for(const a of [.035,.073]){
      const u=x+e*a
      o.bar([u,.193,z+.023],[u,.581,z+.023],.0028,steel,370,7)
    }
    const u=x+e*.083
    kitchenTube(o,[[u,.19,z+.009],[u,.19,z+.053],[u,.195,z+.058],
      [u,.574,z+.058],[u,.58,z+.053],[u,.58,z+.009]],.0026,steel,370,7)
  }
  const slots=Math.min(7,Math.floor(1.359+7*p.clutter))
  const color=room.custom.home.china<.481?indigo:red
  for(let i=0;i<8;i++){
    const y=.212+.047*i
    const points=[[-.081,.022],[-.064,.023],[-.059,.078],[-.056,.081],[-.052,.077],
      [-.049,.023],[.049,.023],[.052,.077],[.055,.081],[.059,.079],[.064,.023],[.081,.022]]
    kitchenTube(o,points.map(([u,h])=>[x+u,y,z+h]),.0021,steel,370,5)
    if(i>=slots)continue
    const r=i%3===0?.077:.073,tilt=.131+.098*p.disorder*(i%2)
    const h=z+.0259+Math.sqrt(r*r-.035*.035)*Math.cos(tilt)-.015*Math.sin(tilt)
    // The near plate is seen straight on in the microwave stop. Give
    // both exposed rims a true shallow roll and keep less tessellation
    // on the backs of nested plates.
    const t=y+.019,N=i===slots-1?48:i===0||i===slots-2?36:24
    nozzle(o,x,t,h,[[0,0],[.034,0],[.039,.003],[.057,.006],[r-.006,.012],
      [r-.001,.0135],[r,.0157],[r-.001,.0174],[r-.005,.018],
      [r-.021,.011],[r-.036,.007],[0,.006]],i%2?ivory:porcelain,148,N,tilt)
    nozzle(o,x,t,h,[[r-.005,.01848],[r-.009,.01671],[r-.01,.01621]],color,148,N,tilt)
  }
}

function dishRail(api,o,room,g){
  const {home}=room.custom,{profile:p}=room,{X,s}=g
  if(g.style>1||p.density<.24)return
  const x=X(-.932),z=1.339,w=.856
  o.box(x,.16,z,w,.213,.019,g.body,g.finish)
  o.box(x,.263,z-.004,w+.008,.017,.021,g.wood,361)
  for(const k of [-1,1]){
    const v=x+k*.402
    kitchenTube(o,[[v,.062,z-.092],[v,.062,z-.009],[v,.071,z-.004],[v,.244,z-.004]],.005,brass,31,7)
    o.bar([v,.063,z-.086],[v,.171,z-.006],.004,brass,31,6)
    o.disc(v,.069,z-.073,.005,wax,260,7)
  }
  const col=home.china<.5?tint(red,.714):tint(fern,.71)
  dishStack(o,x-.251,.161,z+.019,.089,2+Math.floor(p.clutter*4),ivory,col,p.seed)
  if(p.clutter>.162){
    dishStack(o,x,.161,z+.019,.078,2,cream,indigo,p.family,true)
    dishStack(o,x+.24,.161,z+.019,.084,2+Math.floor(p.clutter*3),ivory,col,p.seed+129)
  }
  if(p.clutter<.059)return
  const n=p.clutter>.251?4:2
  for(let i=0;i<n;i++){
    const k=i%2?-1:1,dist=i<2?.211:.347
    const u=x+k*dist,d=.202,h=z-.029
    kitchenTube(o,[[u,d+.004,z],[u,d+.004,h],[u,d,h-.006],[u,d-.01,h-.007],[u,d-.016,h]],
      .0024,brass,31,7)
    // Align the centre of the glazed handle with the underside of
    // the hook, then let its heavier side hang slightly askew.
    const a=k*(1.09+.099*Math.sin(29*i+home.note)*p.disorder)
    const dx=.051*k*Math.cos(a)-.043*Math.sin(a),dz=.051*k*Math.sin(a)+.043*Math.cos(a)
    const [U,D]=o.at(u-dx,d-.005,0)
    const pivot=fitting(api,U,D,0,-1,h-.007-dz,a)
    teaCup(pivot,0,0,0,i===2?ivory:col,k,false,true)
  }
}

export function washup(api,o,room,g){
  const {X,s}=g,{profile:p,custom:{home}}=room
  const x=X(-.932),d=.385
  sinkBowl(o,x,d)
  deckTap(o,x,room)
  dishRail(api,o,room,g)
  if(p.clutter>.091)soap(o,X(-1.345),.941,room)
  if(p.density>.268&&p.clutter>.139)dishRack(o,X(-.476),room)
  if(p.clutter>.237){
    const color=home.china<.312?porcelain:home.china<.651?red:fern
    teaCup(o,x+s*.122,d+.053,.767,color,s,p.cleanliness<.572)
  }
  if(p.clutter>.496){
    const count=Math.floor(2*p.disorder)+1
    dishStack(o,x-s*.139,d-.019,.768,.093,count,ivory,indigo,p.family,true)
    const path=[[.128,.162,.146],[.127,.074,.071],[.106,.037,.058],[.096,.019,.057]]
    kitchenTube(o,path.map(([u,y,h])=>[x-s*u,d+y,.768+h]),.0036,steel,367,6)
  }
}
