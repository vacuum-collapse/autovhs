import {cover} from './house-paper.js'
import {domesticSeed,fitting} from './domestic.js'
import {kitchenTube} from './cabinetry.js'

const pi=Math.PI,tau=2*pi,tint=(a,k)=>a.map(v=>v*k)
const porcelain=[.877,.846,.747],linen=[.689,.608,.487],ink=[.023,.022,.021]
const forest=[.083,.177,.138],navy=[.053,.091,.143],wine=[.316,.047,.037]
const silver=[.73,.741,.758],brass=[.573,.353,.108],glass=[.653,.782,.841]
const beech=[.436,.241,.103],cherry=[.188,.073,.038],wash=[.613,.446,.275]
const ochre=[.681,.387,.058],teal=[.075,.231,.197],pepper=[.112,.062,.026]
const top=[0,0,1]

// The dining room behind the dining room gets the very same chairs.
// Only the last one pulls away from its place. The bare patch of cloth
// where its plate was lifted is part of the second setting.
export function diningPlan(room,duplicate=false,index=0){
  const {home,seats,bays,extra}=room.custom,p=room.profile
  const rng=domesticSeed(p.family^0x7ad839)
  const style=home.casework<.353?0:home.casework<.712?1:2
  const chairs=[],row=!!room.custom.rental?.crowd
  const cleared=row?index%(seats+1):0
  for(let i=0;i<seats;i++){
    const s=i%2?1:-1,d=i<2?-.307:.307
    const pulled=duplicate&&i===seats-1,missing=pulled||i<cleared
    const offset=.679+.093*rng()*p.disorder+(pulled?.142:0)
    const limit=duplicate?bays[1].width/2-.397:1.
    const u=s*Math.min(offset,limit)
    const a=pi*.5*s+(rng()-.5)*.251*p.disorder+(pulled?.066*s:0)
    const y=d+.051*(rng()-.5)*p.disorder
    chairs.push({i,u,y,a,s,d,x:s*.291,yaw:s*pi*.5+(rng()-.5)*p.disorder*.041,missing})
  }
  const shape=['cherry','oak','country'][style]
  return {style,shape,chairs,row,W:style===2?.583:.556,D:style===2?.784:.816,
    directory:extra>.3&&!row,duplicate,colour:home.china<.414?navy:home.china>.811?wine:teal,
    bowl:home.china>.31&&p.clutter>.602,glasses:p.clutter>.176}
}

export function diningOccluders(custom,exit){
  if(custom.rental)return custom.rental.tables.map(({x,y,nx,recess})=>
    [{x,y},nx?1.326:.991,nx?.991:1.326,recess?.634:.646,recess?.761:.769])
  const blocks=[[{x:exit,y:custom.split+2.147},.991,1.326,.646,.769]]
  const {side,depth,y,encore}=custom.bays[1]
  if(encore)blocks.push([{x:custom.c+side*(custom.w+depth*.467),y},1.326,.991,.634,.761])
  return blocks
}

export const diningShader=`
  }
  if(kind==452){
    // Thin varnish over figured hardwood. The two gaps run all the way
    // around the joint between the original table and its centre leaf.
    vec2 p=abs(n.z)>.625?uv:vec2(uv.x+uv.y,P.z);
    vec3 grain=tex(patina,p*vec2(3.683,.532));
    float wave=.013*cos(p.y*8.637+grain.b*2.091);
    float ray=p.x+wave;
    vec3 knot=tex(patina,vec2(ray*4.723,p.y*.627));
    float seam=line(abs(uv.y)-.251,.0026);
    float dark=.061*sin(ray*236.7+1.68*knot.g)*(.39+.61*grain.r);
    float rubbed=1.-smoothstep(.001,.08,min(abs(abs(uv.x)-.554),abs(abs(uv.y)-.794)));
    c=vec3(.513+.347*grain.b+.283*knot.g+.192*grain.r+dark);
    c*=1.-.651*seam-.162*muck+.132*abrasion*rubbed;
    vec3 R=reflect(-v,normalize(n+.027*(knot.rbg-.512)));
    highlight(R,.093+.071*grain.g+.063*abrasion,.201);
  }else if(kind==453){
    vec2 p=uv;
    float bare=step(1.5,p.x);
    p.x-=bare*2.;
    vec2 d=abs(p-.5);
    float edge=.5-max(d.x,d.y);
    vec3 woven=tex(carpet,p*1.436);
    float check=tex(brocade,p*vec2(2.07,2.4)).r;
    float band=line(edge-.056,.015)+line(edge-.027,.004);
    c=vec3(.627+.448*woven.g+.227*woven.b+.194*check);
    c*=1.-vec3(.517,.649,.629)*band-.19*muck;
    float ring=length((p-.5)*vec2(.397,.367));
    c*=1.-.251*line(ring-.073,.0038)*bare;
  }else if(kind==454){
    // A transfer-printed rim follows the lifted lip. This coordinate
    // stays circular even where the profile curves up to the edge.
    vec2 p=vec2(uv.x,uv.y);
    vec3 stain=tex(patina,p*vec2(2.8,.967));
    float gap=abs(fract(p.x*24.)-.5);
    float leaf=length(vec2(gap*1.133,(p.y-.711)*9.3));
    float leafInk=1.-smoothstep(.258,.398,leaf);
    float band=line(p.y-.659,.009)+line(p.y-.781,.018);
    float linework=leafInk*(.372+.628*line(gap-.132,.086));
    c=vec3(.919+.163*stain.g-.144*muck);
    c*=1.-vec3(.844,.653,.517)*min(1.,linework+band);
    c+=vec3(.203,.111,.023)*line(p.y-.596,.009);
    highlight(reflect(-v,normalize(n+.013*(stain.bgr-.512))),.065+.032*stain.g,.239);
  }else if(kind==455){
    float above=uv.y;
    float rim=1.-smoothstep(.017,.041,1.-above);
    float base=1.-smoothstep(.101,.211,above);
    float lip=(line(above-.376,.017)+line(above-.327,.013))*.731;
    float gleam=pow(1.-facing,2.6);
    vec3 R=reflect(-v,n);
    float strip=pow(max(0.,1.-abs(R.y+.416)),31.);
    c=vec3(.383,.637,.789)*(.574+gleam+.831*base+lip);
    spec+=vec3(.713,.781,.879)*strip*.36+vec3(.137)*gleam;
    coverage=min(.917,.151+.248*lip+.542*rim+.266*base+.412*gleam+.301*strip);
    highlight(R,.043,.522);
`

function local(api,o,u,d,a,z=0){
  const [x,y,Z]=o.at(u,d,z)
  const [nx,ny]=o.vec([Math.sin(a),Math.cos(a),0])
  return fitting(api,x,y,nx,ny,Z)
}

// Curved and turned legs share a profile in real units. Each ring has
// a centre, elevation and radius. The varying centre forms a bent knee
// or a splayed foot. The derivative includes that lateral movement.
function post(o,shape,col,m=361,N=8,scale=1){
  for(let j=0;j<shape.length;j++){
    const [x,d,z,r,k=1]=shape[j]
    const [a,b,h,w]=shape[Math.max(0,j-1)],[A,B,H,W]=shape[Math.min(j+1,shape.length-1)]
    for(let i=0;i<=N;i++){
      const c=Math.cos(tau*i/N),s=Math.sin(tau*i/N)
      const u=c*(H-h),v=s*(H-h)/scale,t=w-W-c*(A-a)-s*(B-b)/scale
      const length=Math.hypot(u,v,t)||1
      const key=o.put([x+c*r,d+s*r*scale,z],[u/length,v/length,t/length],col,m,i/N,j/(shape.length-1),k)
      if(i&&j)o.quad(key-N-2,key-N-1,key-1,key)
    }
  }
}

function slab(o,plan,paint,wood){
  const {W,D,style}=plan
  const R=style===2?.083:W-.006
  const N=plan.row?3:style===2?4:plan.duplicate?10:13
  const edge=[]
  for(let j=0;j<4;j++)for(let i=0;i<=N;i++){
    const angle=(j+i/N)*pi*.5
    const u=Math.cos(angle)*R+(j===0||j===3?1:-1)*(W-R)
    const d=Math.sin(angle)*R+(j<2?1:-1)*(D-R)
    edge.push([u,d])
  }
  edge.push(edge[0])
  const profile=[[.072,.624,.694],[.059,.628,.811],[.058,.649,.928],[.058,.703,.895],
    [.044,.707,.579],[.043,.717,.816],[.026,.716,.726],[.018,.727],[.007,.733,1.173],
    [0,.748],[.003,.757,1.034],[.013,.762],[.142,.762],[.335,.762],[.531,.762],[W,.762]]
  const pitch=edge.length
  for(let j=0;j<profile.length;j++){
    const [q,z,g=1]=profile[j]
    const [a,b]=profile[Math.max(0,j-1)],[c,h]=profile[Math.min(j+1,profile.length-1)]
    for(let i=0;i<edge.length;i++){
      const [x,d]=edge[i],u=x*(1.-q/W),v=d*(1.-q/W)
      const [X,Y]=edge[i?i-1:pitch-2],[A,B]=edge[i<pitch-1?i+1:1]
      const du=B-Y,dv=X-A,L=Math.hypot(du,dv)||1
      const length=Math.hypot(h-b,c-a)||1
      const n=[du/L*(h-b)/length,dv/L*(h-b)/length,(c-a)/length]
      const key=o.put([u,v,z],n,j<6?paint:wood,452,u,v,g)
      if(i&&j)o.quad(key-pitch-1,key-pitch,key-1,key)
    }
  }
  // The removable leaf sits on two sliding runners.
  o.shelf(0,0,.699,1.78*W,1.242*D,tint(wood,.422),361)
  for(const s of [-1,1])o.box(s*.173,0,.645,.064,1.244,.065,tint(wood,.762),361)
}

function apron(o,plan,wood,paint){
  const {style,W,D}=plan
  o.shade(0,0,.003,1.897,2.416)
  slab(o,plan,paint,wood)
  if(plan.row){
    for(const s of [-1,1])for(const a of [-1,1])
      o.box(s*.32,a*.467,0,.067,.067,.697,paint,361)
    return
  }
  if(style===1){
    const bulb=[[.073,.068],[.107,.11],[.101,.171],[.074,.211],[.074,.241],
      [.107,.266],[.08,.281],[.067,.316],[.064,.388],[.087,.452],[.087,.467],
      [.064,.475],[.069,.531],[.115,.585],[.115,.61],[.123,.626],[.11,.69]]
    o.turn(0,0,.001,bulb,wood,361,14)
    for(const s of [-1,1])for(const a of [-1,1]){
      const x=s*.347,d=a*.443
      post(o,[[x,d,.001,.04,.62],[x,d,.022,.053],[x,d,.058,.041],
        [x*.964,d*.97,.079,.049],[x*.86,d*.87,.104,.049],[x*.53,d*.58,.141,.064],
        [x*.236,d*.241,.176,.075],[x*.067,d*.064,.226,.069]],wood)
      o.shade(x,d,.003,.258,.25)
    }
    return
  }
  for(const s of [-1,1])for(const a of [-1,1]){
    const x=s*(style===2?W-.095:.307),d=a*(style===2?D-.123:.526)
    if(style===0){
      const shape=[[.045,0,.021,.611],[.041,.014,.033],[.043,.042,.034],[.033,.067,.024],
        [.007,.167,.021],[.002,.245,.021],[.005,.308,.022],[.021,.441,.029],
        [.039,.515,.038],[.057,.565,.046],
        [.062,.583,.049],[.058,.598,.049],[.046,.611,.047],[.031,.618,.044],[.021,.649,.035],[.015,.71,.033]]
      post(o,shape.map(([k,z,r,g])=>[x+s*k,d+a*k,z,r,g]),wood,361,9)
      o.shade(x+.045*s,d+.045*a,.003,.249,.227)
    }else{
      post(o,[[x,d,0,.027,.598],[x,d,.036,.027],[x,d,.071,.032],[x,d,.407,.037],
        [x,d,.536,.037],[x,d,.552,.042],[x,d,.644,.045],[x,d,.698,.039]],paint,362,7)
      o.shade(x,d,.003,.263,.259)
    }
  }
}


// Crest rails are sawn from a board and rounded into the uprights.
// Keeping a second lower ribbon leaves the handle cut-through open.
function rail(o,curve,col,thick=.014,m=361){
  const ring=[[-1,0,-1,0],[-1,1,-1,0],[-.62,1,0,1],[.62,1,0,1],
    [1,1,1,0],[1,0,1,0],[.62,0,0,-1],[-.62,0,0,-1],[-1,0,-1,0]]
  for(let i=0;i<curve.length;i++){
    const [x,d,low,high]=curve[i]
    const [a,b,z,w]=curve[Math.max(0,i-1)],[A,B,Z,W]=curve[Math.min(curve.length-1,i+1)]
    for(let j=0;j<ring.length;j++){
      const [v,s,ny,nz]=ring[j]
      const nx=((b-B)*ny+(s?w-W:z-Z)*nz)/(A-a||1),L=Math.hypot(nx,ny,nz)
      const h=(s?high:low)-(s?1:-1)*.003*Math.abs(ny)
      const key=o.put([x,d+v*thick,h],[nx/L,ny/L,nz/L],col,m,x,h)
      if(i&&j)o.quad(key-ring.length-1,key-ring.length,key-1,key)
    }
  }
}

function cushion(o,plan,cloth,wood){
  // A rounded plywood seat with a very shallow hollow, or a sewn pad
  // with a crown. Both fit between the two rear corner stiles.
  const bare=plan.style===1
  const rim=[[1,.414,-.13],[1.016,.428,.03],[1,.443,.45],[.926,bare?.453:.47,.906],
    [.632,bare?.448:.484,.995],[0,bare?.439:.488,1.]]
  const W=.227,B=.201,R=.053,N=plan.row?2:4
  const sides=4*(N+1)
  for(const [j,[k,h,nz]] of rim.entries())for(let i=0;i<=sides;i++){
    const idx=i%sides,t=idx%(N+1)/N,q=Math.floor(idx/(N+1))
    const a=pi*.5*(q+t),X=Math.cos(a),Y=Math.sin(a)
    const x=(W-R)*(q===0||q===3?1:-1)+X*R,y=(B-R)*(q<2?1:-1)+Y*R
    const f=Math.sqrt(1.-nz*nz)
    const v=o.put([x*k*(1.+.118*y),.015+y*k,h],[f*X,f*Y,nz],bare?wood:cloth,
      bare?361:plan.style===0?448:445,x,y,j===1?.673:1)
    if(i&&j)o.quad(v-sides-2,v-sides-1,v-1,v)
  }
  o.box(0,0,.377,.422,.393,.051,wood,361,plan.row?0:.007)
}

function queen(o,wood,N){
  for(const s of [-1,1]){
    const shape=[[.018,0,.015,.646],[.018,.021,.022],[.012,.042,.024],
      [-.011,.092,.015],[-.019,.203,.016],[-.003,.292,.018],[.02,.35,.032],
      [.016,.366,.034],[.006,.392,.021],[.005,.418,.019]]
    post(o,shape.map(([k,z,r,g])=>[s*(.184+k),.171+k,z,r,g]),wood,361,N)
    const rear=[[.239,0,.016,.681],[.227,.061,.018],[.197,.211,.018],[.18,.407,.023],
      [.179,.504,.023],[.178,.611,.021],[.19,.731,.018],[.208,.841,.017],
      [.197,.931,.016],[.169,.974,.015],[.127,.991,.014],[.089,.988,.019],
      [.047,.973,.024]]
    const stem=rear.map(([x,z,r,g])=>[s*x,-.21-.117*(z-.419),z,r,g])
    post(o,stem.slice(0,8),wood,361,N)
    const curl=stem.slice(6).map(v=>v.slice(0,3))
    curl.push([s*.013,-.273,.967])
    const path=[]
    for(let i=0;i<curl.length-1;i++){
      const a=curl[Math.max(0,i-1)],b=curl[i],c=curl[i+1],d=curl[Math.min(i+2,curl.length-1)]
      path.push(b,b.map((v,k)=>(9.*(v+c[k])-a[k]-d[k])/16))
    }
    path.push(curl.at(-1))
    kitchenTube(o,path,.0163,wood,361,N)

  }
  // Pierced vase splat. Its shoulder narrows under the crest and the
  // rear edge bends back with the occupant's spine.
  const vase=[[.398,.062],[.451,.071],[.48,.052],[.502,.056],[.521,.062],[.557,.051],
    [.636,.034],[.733,.057],[.782,.093],[.811,.098],[.825,.077],[.828,.051],
    [.866,.043],[.905,.06],[.938,.091],[.962,.085],[.982,.064],[.989,.023],[.9895,.001]]
  post(o,vase.map(([z,r])=>[0,-.211-.114*(z-.414)+.009*Math.sin(9.*z),z,r]),wood,361,N,.22)
  rail(o,[[-.184,-.213,.407,.449],[0,-.207,.408,.464],[.184,-.213,.407,.449]],wood)
}

function country(o,wood,N,spindles){
  const lathe=[[.017,.002,.633],[.027,.021],[.017,.05],[.017,.082],[.023,.106],[.021,.151],
    [.014,.246],[.026,.298],[.023,.331],[.016,.351],[.019,.391],[.02,.427]]
  for(const s of [-1,1]){
    for(const a of [-1,1]){
      const push=z=>.182+(1.-Math.min(1,z/.417))*(spindles?.037:.011)
      const shape=spindles?lathe:[[.016,.001],[.017,.062],[.019,.241],[.023,.422]]
      post(o,shape.map(([r,z,g])=>[s*push(z),a*push(z),z,r,g]),wood,361,N)
    }
    const crown=spindles?[[.023,.432],[.027,.464],[.017,.514],[.02,.653],[.02,.808],
      [.023,.893],[.016,.913],[.019,.928],[.011,.941],[.001,.945]]:
      [[.019,.421],[.019,.524],[.017,.657],[.019,.807],[.022,.911],[.001,.913]]
    post(o,crown.map(([r,z])=>[s*.19,-.181-(z-.414)*.152,z,r]),wood,361,N)
    if(spindles){
      o.bar([s*.208,-.201,.127],[s*.208,.201,.127],.012,wood,361,N)
      o.bar([-.201,s*.206,.158],[.201,s*.206,.158],.011,wood,361,N)
    }
  }
  if(spindles){
    for(const q of [-1.5,-.5,.5,1.5]){
      const x=.074*q,d=-.189+.016*Math.abs(x)*4.
      post(o,[[x*.84,d,.438,.013],[x*.962,d-.017,.533,.013],
        [x,d-.038,.669,.008],[x,d-.052,.808,.013]],wood,361,6)
    }
    const contour=[-.181,-.144,-.104,-.055,0,.055,.104,.144,.181]
    const top=contour.map(x=>{
      const v=.904-.022*Math.cos(21.54*x)
      return [x,-.252+.279*x*x,.837,v]
    })
    const bottom=top.map(([x,d])=>[x,d+.005,.764+.018*Math.cos(x*13.4),.816])
    rail(o,top,wood)
    rail(o,bottom,wood)
    for(const s of [-1,1])rail(o,[[s*.063,-.251,.814,.838],[s*.181,-.244,.814,.838]],wood)
  }else{
    for(const z of [.624,.816]){
      const curve=[]
      for(let j=-4;j<=4;j++){
        const x=j*.046,y=-.181-(z-.414)*.152-.017*Math.cos(11*x)
        const arch=.026*Math.cos(16.49*x)
        curve.push([x,y,z+arch,z+.075+arch])
      }
      rail(o,curve,wood)
    }
  }
}

function chair(o,plan,wood,cloth){
  const N=plan.duplicate?6:8
  if(plan.row){
    // The rows beyond the serving wall borrow the same cushions.
    // Plain slats read from the doorway without hundreds of turnings.
    for(const s of [-1,1]){
      o.bar([s*.187,.183,0],[s*.177,.173,.428],.024,wood,361,6)
      o.bar([s*.19,-.172,0],[s*.186,-.246,.929],.024,wood,361,6)
    }
    for(const x of [-.088,0,.088])o.bar([x,-.194,.435],[x,-.239,.899],.014,wood,361,5)
    rail(o,[[-.193,-.246,.865,.919],[0,-.262,.881,.951],[.193,-.246,.865,.919]],wood)
  }else if(plan.style===0)queen(o,wood,N)
  else country(o,wood,N,plan.style===1)
  cushion(o,plan,plan.style===0?tint(linen,1.087):cloth,wood)
  o.shade(0,0,.003,.839,.787)
  for(const s of [-1,1])for(const a of [-1,1])o.shade(s*.201,a*.203,.0032,.169,.207)
}


// Tapered pressed tumbler. The rim rolls over the inside wall and
// the thick base has a small foot rather than a flat filled cylinder.
function tumbler(api,o,N){
  const u=.144,d=-.138,H=.109
  const shape=[[.011,.001],[.026,.001],[.028,.002],[.029,.008],[.032,.041],
    [.036,.107],[.036,.109],[.034,.109],[.034,.105],[.027,.013],[.017,.009],[.002,.009]]
  for(const [j,[r,h]] of shape.entries()){
    const [a,b]=shape[Math.max(0,j-1)],[A,B]=shape[Math.min(j+1,shape.length-1)]
    const L=Math.hypot(B-b,A-a)||1
    for(let i=0;i<=N;i++){
      const c=Math.cos(tau*i/N),s=Math.sin(tau*i/N)
      const n=[c*(B-b)/L,s*(B-b)/L,(a-A)/L]
      const key=o.put([u+c*r,d+s*r,.002+h],n,glass,455,i/N,h/H)
      if(i&&j)api.decal(key-N-2,key-N-1,key-1,key)
    }
  }
  o.shade(u,d,.00276,.117,.13)
}

function flatware(o,plan,kind,x){
  const dark=plan.style!==2
  // Each cross section is [position, half width, height, thickness].
  function blade(profile,col,m){
    const ring=[[-1,-1],[-1,1],[1,1],[1,-1],[-1,-1]]
    for(const [j,[d,r,z,t]] of profile.entries())for(const [i,[s,k]] of ring.entries()){
      const n=[s*.465,0,k*.885]
      const key=o.put([x+s*r,d,z+t*k],n,col,m,x,d)
      if(i&&j)o.quad(key-ring.length-1,key-ring.length,key-1,key)
    }
  }
  const thick=dark?.0049:.0018
  blade([[.126,.001,.008,thick*.6],[.121,.007,.008,thick],
    [.091,.006,.008,thick],[.036,.005,.01,thick],[.028,.0046,.011,thick]],
    dark?pepper:silver,dark?373:367)
  blade([[.036,.0047,.011,.0029],[.027,.005,.011,.0036],[.024,.004,.01,.0031],
    [.001,.003,.008,.0014],[-.016,.005,.005,.0013]],silver,370)
  if(kind==='fork'){
    blade([[-.011,.003,.006,.0013],[-.023,.012,.005,.0013],[-.038,.012,.006,.0013]],silver,370)
    for(let j=0;j<4;j++){
      const U=x+(j-1.5)*.0069,X=x+(j-1.5)*.005
      o.bar([U,-.037,.006],[X,-.071,.012],.00151,silver,370,5)
    }
  }else if(kind==='knife'){
    blade([[-.011,.004,.005,.0015],[-.023,.008,.005,.0014],[-.057,.008,.005,.0013],
      [-.075,.006,.006,.0012],[-.083,.002,.006,.0012]],silver,370)
  }else{
    o.turn(x,-.036,.003,[[.001,0],[.011,.004],[.016,.008],[.014,.009],[.011,.005],[0,.001]],
      silver,370,10,1.565)
  }
  o.shade(x,.026,.00281,.051,.267)
}

function place(api,o,plan,chair,p){
  const N=plan.row?11:plan.duplicate?24:36
  const linenShade=plan.style===2?tint(linen,1.17):linen
  for(let j=0;j<=1;j++)for(let i=0;i<=1;i++){
    const key=o.put([(i-.5)*.397,(j-.5)*.367,.0025],top,linenShade,453,i+(chair.missing?2:0),j)
    if(i&&j)o.quad(key-3,key-2,key-1,key)
  }
  if(chair.missing)return
  const rim=plan.colour
  const shape=[[.064,0],[.073,.003],[.094,.008],[.111,.016],[.124,.024],[.126,.028],
    [.121,.031],[.112,.028],[.101,.022],[.093,.014],[.077,.011],[0,.011]]
  o.turn(0,0,.0025,shape,porcelain,454,N)
  o.turn(0,0,.0025,[[.125,.025],[.1265,.028],[.124,.03]],rim,369,N)
  o.shade(0,0,.0028,.334,.328)
  if(plan.bowl){
    o.turn(0,0,.0134,[[.029,0],[.041,.003],[.053,.019],[.065,.044],[.069,.069],
      [.067,.072],[.064,.068],[.059,.038],[.043,.014],[0,.008]],rim,369,N)
    o.shade(0,0,.0138,.172,.177)
  }
  if(p.clutter>.356){
    o.shelf(-.151,.017,.0029,.062,.243,tint(wine,.917),453)
    o.shelf(-.168,.021,.00335,.029,.225,wine,453)
  }
  if(plan.row)return
  flatware(o,plan,'fork',-.151)
  flatware(o,plan,'knife',.143)
  if(plan.bowl)flatware(o,plan,'spoon',.177)
  if(plan.glasses)tumbler(api,o,plan.duplicate?16:24)
}

function directory(api,o,room){
  const p=room.profile,rng=domesticSeed(p.family^0xe2a51c)
  const W=.182,H=.271
  for(let i=0;i<3;i++){
    const a=p.disorder*.072*(rng()-.5)
    const b=local(api,o,0,0,a,.762+i*.047)
    const color=i===1?wine:i===2?navy:ochre
    b.box(0,0,.0001,W,H,.0469,color,144)
    b.box(.002,0,.0017,W-.003,H+.00036,.043,linen,143)
    b.box(-.086,0,.0003,.012,H,.0461,color,144,.0021)
    const spine=local(api,b,-.0922,0,-Math.PI*.5)
    spine.panel(0,0,.0321,.246,.0012,porcelain)
    spine.text('CITY  &  COUNTY',-.012,.00021,.022,.0121,porcelain,.162,{font:'serif'})
    spine.text('199'+(i+4),.092,.00021,.022,.0094,porcelain,.029)
    for(const s of [-1,1])b.panel(.031+s*.047,.13592,.019,.018,.006,tint(linen,.731),143)
    if(i<2)continue
    cover(b,'directory',W,H,.04728,true,.00213)
  }
  o.shade(0,0,.7629,.274,.373)
}

function shakers(o,wood){
  o.box(0,0,.762,.187,.134,.017,wood,361,.004)
  for(const s of [-1,1]){
    o.turn(.041*s,0,.779,[[.021,0],[.027,.004],[.026,.012],[.023,.024],
      [.029,.052],[.023,.069],[.019,.08],[.017,.087],[.011,.086]],s===1?porcelain:pepper,369,12)
    o.turn(.041*s,0,.863,[[.019,0],[.021,.003],[.021,.012],[.016,.016],[0,.019]],silver,370,13)
    for(let i=0;i<(s===1?3:2);i++)o.shelf(.041*s+.006*Math.cos(i*2.08),.006*Math.sin(i*2.08),.8815,.0029,.0029,ink)
  }
}

export function supper(api,o,room,wood,cloth,duplicate=false,vinyl=!duplicate,index=0){
  const plan=diningPlan(room,duplicate,index)
  // The checked sheet vinyl is 8 mm above the subfloor. In the annex
  // the carpet returns to the original floor datum.
  if(vinyl)o=local(api,o,0,0,0,.008)
  const {style}=plan
  const stain=[cherry,beech,wash][style].map((v,i)=>.704*v+.296*wood[i])
  apron(o,plan,stain,style===2?forest:stain)
  for(const actor of plan.chairs){
    chair(local(api,o,actor.u,actor.y,-actor.a),plan,stain,cloth)
    place(api,local(api,o,actor.x,actor.d,actor.yaw,.762),plan,actor,room.profile)
  }
  if(plan.directory)directory(api,o,room)
  else if(!plan.row&&room.profile.clutter>.262)shakers(o,stain)
}

