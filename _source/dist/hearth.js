// Open coal hearths. All dimensions in metres from the wall finish.
// Both salon apartments keep their original mirrors, ledges and footprint.
import {domesticSeed} from './domestic.js'
import {kitchenTube} from './cabinetry.js'
import {nozzle} from './plumbing.js'

const {sin,cos,hypot,PI:pi,min,max}=Math
const sides=[-1,1],front=[0,1,0]
const iron=[.066,.061,.055],lead=[.132,.119,.101],coal=[.039,.028,.021]
const brass=[.524,.316,.104],gilt=[.749,.494,.151],umber=[.274,.137,.049]
const marble=[.041,.033,.031],enamel=[.823,.778,.654]
const scale=(c,k)=>c.map(x=>k*x)
const unit=([a,b,c])=>{const k=hypot(a,b,c)||1;return [a/k,b/k,c/k]}

// A chased bead, three strips wide. The ridge follows the curve rather
// than individual cylinders meeting in a string of hard elbows.
function chase(o,path,r,c,m,g=1){
  for(let i=0;i<path.length;i++){
    const [x,d,z,k=1]=path[i],a=path[max(i-1,0)],b=path[min(path.length-1,i+1)]
    const [u,,h]=unit([a[2]-b[2],0,b[0]-a[0]])
    for(let j=-1;j<=1;j++){
      const n=unit([1.62*j*u,1,1.62*j*h])
      const v=o.put([x+r*k*j*u,d+(j?0:r*k*.804),z+r*k*j*h],n,c,m,0,0,g*(.837+.369*n[2]+.187*n[1]))
      if(i&&j>-1)o.quad(v-4,v-3,v-1,v)
    }
  }
}

// Uniform Catmull-Rom interpolation for the narrow cast ornament. The
// tool radius is interpolated too, so vine tips die into the ground.
function flowing(path,count=3){
  const n=path.length-1,pts=path.map(([x,y,z,k=1])=>[x,y,z,k]),out=[]
  for(let i=0;i<n;i++){
    const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(n,i+2)]
    for(let j=0;j<count;j++){
      const t=j/count
      out.push(b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+
        t*(3*v-3*c[k]+d[k]-a[k])))))
    }
  }
  out.push(pts[n])
  return out
}

function castBell(o,W,H,D,z){
  const r=W*.293,c=z+H*.496
  const path=[[0,-.974],[.237,-.872],[.265,-.787],[.244,-.654],
    [.911,-.651],[.988,-.614],[.991,-.536],[.89,-.467],[.779,-.217],
    [.696,.316],[.612,.497],[.41,.701],[.193,.747],[.11,.818],[.143,.994],[0,1.039]]
  o.turn(0,D-.004,c,path.map(([v,t],i)=>[r*v,r*t,i>5?1.32:.914]),lead,832,16,.451)
  for(const [a,b] of [[-.476,.93],[.362,.708]]){
    const edge=[]
    for(let i=0;i<=8;i++){
      const x=pi*i/8
      edge.push([r*b*cos(x),D-.004+r*b*.451*sin(x),c+a*r])
    }
    chase(o,edge,.0041,lead,832,1.113)
  }
}


function fireback(o,w,z,h,depth,sun){
  const W=w*.571,H=h*.787,D=depth+.023
  // The casting leans back against the firebrick and is thicker at the foot.
  const at=t=>D+.014*(1-t)
  for(const s of sides){
    o.box(s*(W-.021),D-.003,z,.036,.027,H,iron,832)
  }
  for(let i=0;i<=3;i++)for(let j=0;j<=3;j++){
    const t=i/3,u=j/3
    const v=o.put([W*(2*u-1),at(t),z+H*t],[0,.9998,.02],lead,832,u,t,
      (.619+.461*sin(pi*u))*(.676+.471*sin(pi*t)))
    if(i&&j)o.quad(v-5,v-4,v-1,v)
  }
  o.box(0,D-.01,z+H-.023,W*2,.021,.022,iron,832)
  o.frame(0,D+.009,z+.009,W*2,H-.015,[[0,.003],[.01,.012],[.023,.011],[.034,.006]],lead,832)
  for(const s of sides){
    const u=s*(W-.028)
    o.box(u,at(.5),z,.024,.021,H,iron,832)
    chase(o,[[u,at(0)+.004,z+.013],[u,at(1)+.004,z+H-.013]],.009,lead,832)
    const t=s<0?.034:.966
    chase(o,[[-W,at(t),z+t*H],[W,at(t),z+t*H]],.012,lead,832)
  }
  // Old foundry mark. Four acanthus tips either side of a cartouche
  // bearing either a sun or the bell from the seal on the title deeds.
  const cartouche=[[0,.166],[.278,.234],[.406,.412],[.397,.556],[.48,.682],
    [.32,.686],[.214,.757],[0,.799]]
  const collar=[[.014,.193,.32],[.351,.222],[.607,.296],[.761,.437],
    [.724,.586],[.631,.663],[.574,.631],[.604,.578],[.669,.574,.43]]
  const band=([x,t,k=1],s=1,b=.001)=>[s*x*W,at(t)+b,z+H*t,k]
  const cornice=[...cartouche.map(a=>band(a,1)),...cartouche.slice(0,-1).reverse().map(a=>band(a,-1))]
  chase(o,flowing(cornice),W*.043,lead,832,1.47)
  for(const s of sides){
    chase(o,flowing(collar.map(a=>band(a,s))),W*.032,lead,832,1.09)
    for(let i=0;i<4;i++){
      const [x,t]=collar[i+1]
      chase(o,flowing([[x,t,.47],[x+.025,t+.057],[x-.069,t+.1,.061]].map(a=>band(a,s,.004))),
        W*.049,lead,832,1.171)
    }
  }
  if(!sun)return castBell(o,W,H,at(.5),z)
  const n=8
  for(let i=0;i<2*n;i++){
    const a=pi*i/n,x=sin(a),t=cos(a),l=(i%2?.103:.253)*W
    const b=pi*(i+1)/n,q=(i%2?.253:.103)*W
    const m=pi*(i+.5)/n
    const N=unit([sin(m),1.12,cos(m)])
    const v=o.put([0,at(.513)+.051,z+H*.513],N,lead,832,0,0,1.38)
    o.put([x*l,at(.513+t*l/H),z+H*.513+t*l],N,lead,832)
    o.put([sin(b)*q,at(.513+cos(b)*q/H),z+H*.513+cos(b)*q],N,lead,832)
    o.quad(v,v,v+1,v+2)
  }
}


// A splayed firebox, English-bond firebrick, a rear casting, the low
// grate and a shallow ash drawer that pulls forward between the feet.
function lining(o,w,d,h,z){
  const b=w*.687,d0=.064
  const side=hypot(d-d0,w-b)
  const stock=[.278,.14,.082],inner=[.168,.112,.084]
  const faces=[
    [[-b,d0],[b,d0],front,2*b],
    [[-w,d],[-b,d0],unit([d-d0,w-b,0]),side],
    [[b,d0],[w,d],unit([d0-d,w-b,0]),side]]
  for(const [[a,B],[x,y],n,width] of faces){
    for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){
      const u=j/4,t=i/4,D=B+(y-B)*u
      const gain=(.276+.591*D/d)*(.391+.743*sin(pi*t))
      const v=o.put([a+(x-a)*u,D,z+t*h],n,stock,831,width*u,t*h,gain)
      if(i&&j)o.quad(v-6,v-5,v-1,v)
    }
  }
  for(const t of [0,1]){
    for(let i=0;i<=1;i++)for(let j=0;j<=1;j++){
      const x=(j?1:-1)*(i?w:b),y=i?d:d0
      const k=o.put([x,y,z+(t?h:.0011)],[0,0,t?-1:1],inner,831,x,t?y:y-2,t?.257:.618)
      if(i&&j)o.quad(k-3,k-2,k-1,k)
    }
  }
  // Fire slips and the separate casting below the architrave.
  for(const s of sides){
    o.box(s*(w+.034),d-.01,z,.069,.021,h+.014,iron,832)
    o.box(s*(w+.058),d+.003,z,.008,.01,h+.019,lead,832)
    o.box(s*(w+.009),d+.002,z,.017,.013,h,iron,832)
  }
  o.box(0,d-.009,z+h,2*w+.132,.024,.094,iron,832)
  o.box(0,d+.006,z+h,2*w+.158,.012,.014,lead,832)
  o.box(0,d+.005,z+h+.047,2*w+.142,.006,.007,lead,832)
}

// The wide crust of clinker bridges the neighbouring grate bars.
// Larger pieces break off in irregular shapes and bed into that crust.
function cinders(o,a,z,r,amount){
  const w=a*(.28+.57*amount),offset=(r()-.5)*2*(a-w)*.651
  const b=.043+.063*amount,D=.279+.051*r(),h=.008+.026*amount
  const stock=[.124,.106,.096]
  const height=(x,y)=>h*Math.sqrt(max(0,1-x*x-y*y))
  const n=19
  for(let i=0;i<=n;i++){
    const angle=i*2*pi/n,c=cos(angle),s=sin(angle)
    const radius=.89+.079*cos(5*angle)+.061*sin(7*angle)
    for(let j=0;j<=4;j++){
      const l=radius*[.974,1,.833,.416,0][j]
      const x=l*c,y=l*s,H=j?height(x,y)*(.886+.081*l*sin(angle*7+.63)+.079*l*cos(5*angle)):0
      const N=unit([x,y,.176+j*.314])
      const col=scale(stock,.914+.263*l*sin(6*angle+j*2.479))
      const v=o.put([offset+x*w,D+y*b,z+H],N,col,831,x,-3+y*.17)
      if(i&&j)o.quad(v-6,v-5,v-1,v)
    }
  }
  const sunk=[]
  for(let i=0;i<38&&sunk.length<2+9*amount;i++){
    const x=(r()*2-1)*.79,y=(r()*2-1)*.681
    if(x*x+y*y>.619)continue
    const radius=.016+.028*r()
    if(sunk.some(([u,v,k])=>hypot((u-x)*w,(v-y)*b)<k+radius))continue
    sunk.push([x,y,radius])
    const H=height(x,y),size=.627+r()*.918,yaw=r()*2*pi
    const pigment=scale(coal,r()<.25?2.36+r()*3:1.13+r()*.921)
    for(let j=0;j<=5;j++){
      const angle=yaw+j*pi*.4,cs=cos(angle),sn=sin(angle)
      const rib=radius*(.823+.164*sin(2*angle))
      for(let l=0;l<=2;l++){
        const d=rib*[1,.889,0][l]
        const v=o.put([offset+x*w+d*(cs+.121*l),D+y*b+d*sn,
          z+H*.572+size*radius*(l*.644+sn*.19*l)],unit([cs,sn,.256+.531*l]),pigment,831,x,-3)
        if(j&&l)o.quad(v-4,v-3,v-1,v)
      }
    }
  }
}


function andirons(o,w,d,z,dark,r,amount){
  const a=.733*w,Y=d+.082,G=z+.102
  // Rails project backward to a second pair of smaller feet.
  for(const s of sides){
    const u=s*a
    o.box(u,Y-.123,z+.069,.041,.308,.038,iron,832)
    o.box(u,Y-.253,z,.031,.042,.084,iron,832)
    o.contact(u,Y,z,.074,.127,.013,.711)
    o.box(u,Y,z,.094,.127,.017,iron,832)
    o.box(u,Y,z+.015,.076,.114,.038,lead,832)
    o.box(u,Y,z+.052,.087,.122,.013,iron,832)
    o.box(u,Y,z+.063,.047,.061,.142,iron,832)
    const cap=dark?lead:[.366,.204,.056]
    o.turn(u,Y,z+.171,[[.032,0],[.041,.016],[.034,.026],[.014,.042],
      [.015,.071],[.028,.078],[.037,.091],[.04,.103],[.038,.116],[.033,.126],
      [.028,.132],[.018,.138],[.012,.141],[.011,.146],[.008,.15],[0,.152]],
      cap,dark?832:31,17)
    o.turn(u,Y,z+.202,[[.021,0],[.029,.005],[.032,.009],[.025,.014]],dark?iron:brass,dark?832:31,12)
    o.disc(u,Y+.033,z+.104,.013,dark?lead:brass,dark?832:31,12)
  }
  const span=a-.042
  for(const s of sides)o.box(s*(span-.034),.336,z+.001,.021,.271,.022,iron,832)
  o.box(0,.334,z+.023,2*span,.284,.034,iron,832)
  o.box(0,.476,z+.016,2*span+.028,.013,.057,lead,832)
  o.box(0,.484,z+.061,2*span+.032,.006,.006,iron,832)
  for(const s of sides)o.bar([.043*s,.485,z+.042],[.043*s,.503,z+.042],.0058,iron,832,6)
  o.bar([-.047,.502,z+.042],[.047,.502,z+.042],.0068,iron,832,7)
  o.box(0,.213,G-.031,2*a,.029,.03,iron,832)
  o.box(0,.442,G-.031,2*a,.029,.03,iron,832)
  for(let i=-6;i<=6;i++){
    const u=i*a/6.25
    o.bar([u,.193,G+.004],[u,.452,G+.004],.0086,iron,832,6)
    if(i%2===0)o.bar([u,.452,G+.004],[u,.512,z+.193],.0065,lead,832,6)
  }
  o.bar([-a,Y+.006,z+.198],[a,Y+.006,z+.198],.014,lead,832,9)
  o.bar([-a,.459,z+.125],[a,.459,z+.125],.009,iron,832,8)
  if(amount>.153)cinders(o,a,G+.0124,r,min(.966,amount))
}

export function hearth(o,{flat=false,style=.4,soil=.3,ruin=0,key=0,ornament=.5}={}){
  const w=flat?.492:.609,d=flat?.423:.414,z=flat?.033:.037,h=flat?.747:.947
  const r=domesticSeed(key^0x12d09e7)
  carvedMarble(o,flat,style,ornament)
  if(ornament>.437)inlay(o,flat,z,style)
  lining(o,w,d,h,z)
  fireback(o,w,z+.0011,h,.064,style>.671)
  andirons(o,w,d,z,style<.277||ruin>.712,r,soil*.934+ruin*.561)
}


// Black Belgian slate, engraved bronze and an enamel dial. The two
// winding holes and their squares sit behind open "moon" hands.
function dial(o,d,z,s){
  const center=o.put([0,d,z],front,enamel,832,-4,0)
  for(let i=0;i<=36;i++){
    const a=pi*i/18,x=cos(a),y=sin(a)
    const v=o.put([s*.116*x,d,z+s*.116*y],front,enamel,832,x-4,y)
    if(i)o.quad(center,center,v-1,v)
  }
  for(const q of sides){
    const u=q*.049*s,h=z-.022*s
    o.disc(u,d+.0008,h,.0062*s,umber,31,11)
    o.disc(u,d+.0011,h,.0053*s,coal,20,11)
    o.panel(u,d+.0016,h-.002*s,.004*s,.004*s,brass,31)
  }
  o.text('PARIS',0,d+.001,z-.041*s,.007*s,coal,.041*s,{font:'serif',tracking:.084})
  // 11:47 pm on 17 October. The camera's counter advances, both
  // stopped clocks agree, even when the second office is in darkness.
  for(const hour of [true,false]){
    const a=(hour?(11+47/60)/6:47/30)*pi,cs=cos(a),sn=sin(a)
    const q=s*(hour?.068:.104),b=d+(hour?.0037:.0051),k=s*(hour?.0023:.0016)
    const offset=(u,y)=>[sn*y+cs*u,b,z+cs*y-sn*u]
    const strip=points=>{
      for(let j=0;j<points.length;j++)for(const side of sides){
        const [t,w]=points[j]
        const v=o.put(offset(k*side*w,q*t),front,coal,20)
        if(j&&side>0)o.quad(v-3,v-2,v-1,v)
      }
    }
    const stem=[[-.172,0],[-.143,1.817],[-.073,.659],[0,1.123],[.347,.693],[.673,.741]]
    strip(stem)
    strip([[.817,.932],[.853,1.421],[1,0]])
    const y=.747*q
    for(let i=0;i<=12;i++)for(let j=0;j<=1;j++){
      const r=(j?.092:.056)*q
      const v=o.put(offset(cos(i*pi/6)*r,y+sin(i*pi/6)*r),front,coal)
      if(i&&j)o.quad(v-3,v-2,v-1,v)
    }
  }
  o.disc(0,d+.0061,z,.0066*s,coal,20,14)
  o.disc(0,d+.0068,z,.0046*s,brass,31,14)
  o.disc(0,d+.0072,z,.0027*s,iron,832,9)
}

function shoulder(o,a,b,z,s,colour){
  // S-shaped slate cheek, machined from a solid. The toe and the
  // returning scroll at its tip are a separate brass inlay.
  const path=[[.082,.199],[.147,.204],[.177,.197],[.201,.181],[.232,.151],
    [.258,.137],[.275,.134],[.289,.141],[.299,.153],[.312,.157],
    [.323,.151],[.328,.137],[.327,.121],[.318,.107],[.303,.098]]
  const edge=flowing(path.map(([x,t])=>[x,t,0]),2)
  for(let i=0;i<edge.length;i++){
    const [x,t]=edge[i],l=edge[max(0,i-1)],r=edge[min(edge.length-1,i+1)]
    const n=unit([a*(l[1]-r[1]),0,r[0]-l[0]])
    for(let j=0;j<4;j++){
      const p=[a*x*s,b+(j<2?.093:-.081)*s,z+s*(j===1||j===2?t:.082)]
      const v=o.put(p,j===0?front:j===1?unit([n[0],1.103,n[2]]):j===3?[0,-1,0]:n,colour,830)
      if(i&&j)o.quad(v-5,v-4,v-1,v)
    }
  }
  const curl=[[.158,.183,.156],[.194,.164],[.225,.133],[.257,.117],[.296,.113],
    [.311,.125],[.311,.141],[.304,.145],[.297,.14],[.3,.132,.334]]
  chase(o,flowing(curl.map(([x,t,k])=>[a*x*s,b+.0935*s,z+t*s,k])),.0028*s,brass,31)
  const bud=[]
  for(let i=0;i<=28;i++){
    const t=i*pi/14,r=(i%2?.016:.029)*s
    bud.push([a*.168*s+r*cos(t),b+.0935*s,z+.138*s+r*sin(t)])
  }
  chase(o,bud,.0037*s,umber,31)
  o.disc(a*.168*s,b+.094*s,z+.138*s,.0098*s,brass,31,12)
}

export function marbleClock(o,top,flat=false,style=.4){
  const s=flat?.731:1,b=flat?.247:.241
  const body=style>.856?[.067,.111,.084]:marble
  const slab=(base,width,depth,h,c=body,m=830)=>o.box(0,b,top+s*base,s*width,s*depth,s*h,c,m)
  o.contact(0,b,top,.696*s,.209*s,.017,.693)
  slab(0,.691,.199,.011)
  slab(.01,.712,.219,.009,brass,31)
  slab(.019,.712,.219,.047)
  slab(.066,.716,.221,.006,umber,31)
  slab(.072,.697,.217,.015)
  slab(.087,.686,.212,.008,brass,31)
  slab(.095,.673,.208,.008)
  const center=top+.238*s
  for(const a of sides){
    shoulder(o,a,b,top,s,body)
    const stem=[[.051,.042,.691],[.081,.031],[.107,.046],[.131,.054],
      [.167,.046],[.193,.034],[.231,.034],[.265,.051],[.296,.051,.157]]
    chase(o,flowing(stem.map(([x,t,k])=>[a*x*s,b+.10985*s,top+t*s,k])),.0017*s,gilt,31)
    for(const [x,t] of [[.078,.031],[.166,.046],[.249,.041]]){
      const f=[[x,t,.1],[x+.013,t+.009],[x+.029,t+.01,.079]]
      chase(o,flowing(f.map(([X,T,k])=>[a*X*s,b+.10985*s,top+T*s,k])),.0036*s,brass,31)
    }
  }
  const profile=(shape,c,m,n=48)=>nozzle(o,0,b,center,shape.map(([r,d,g])=>[s*r,s*d,g]),c,m,n)
  profile([[0,-.091],[.134,-.091],[.152,-.089],[.161,-.081],[.162,.086],
    [.159,.099],[.155,.108],[.148,.11],[.127,.11]],body,830)
  profile([[.139,.11],[.139,.113],[.136,.116],[.129,.116],[.127,.113],
    [.124,.119],[.119,.123],[.116,.122],[.115,.117]],brass,31)
  dial(o,b+.118*s,center,s)
  // Pull catch at three o'clock, just proud of the stepped bezel.
  o.box(.131*s,b+.115*s,center-.011*s,.018*s,.008*s,.022*s,umber,31)
  o.disc(.137*s,b+.121*s,center,.0042*s,gilt,31,8)
}


// The marble's calcite follows a coarse warped band through the block.
// A second, finer vein wanders across the larger flakes. The jointing
// uses the face's own masonry coordinates, including along the splays.
export const hearthFS=`
  }else if(kind==830){
    // A continuous slice of the block wraps the jamb, carved face,
    // arris and shelf without jumping between axis projections.
    vec2 stone=vec2(local.x+.876*local.y,local.z+.076*local.x-.321*local.y)+vec2(.219,.027);
    vec2 slab=vec2(dot(stone,vec2(.837,.541)),dot(stone,vec2(-.541,.837)));
    vec3 vein=tex(patina,slab*vec2(.812,.529));
    vec3 salts=tex(wear,slab*vec2(2.213,.856));
    vec3 dust=tex(patina,slab*vec2(7.342,3.719));
    // Broad slip planes and faults through an anisotropic metamorphic
    // stone. Adjacent grains share a fold but not the same fracture.
    vec2 block=slab*vec2(4.861,2.788)+.126*(vein.gb-.5);
    vec2 a=floor(block),b=fract(block);
    b=b*b*(3.-2.*b);
    float field=mix(mix(hash(a),hash(a+vec2(1,0)),b.x),
      mix(hash(a+vec2(0,1)),hash(a+vec2(1,1)),b.x),b.y);
    float fold=3.884*field+1.062*(vein.g-.456);
    float fracture=12.831*slab.x+2.01*slab.y+fold;
    float grain=.663*(salts.b-.47)+.311*(dust.g-.47);
    float path=fracture+grain;
    float base=.786+.144*field+.193*vein.b+.143*salts.g+.081*(dust.g-.46);
    float calcite=.334*line(sin(path),.059)+.148*line(sin(path-.254),.108);
    calcite*=.657+.517*smoothstep(.16,.813,field);
    float slate=.179*line(sin(path-.114),.063)+.117*line(sin(path-.19),.167);
    slate*=.194+.924*smoothstep(.13,.796,.761+grain-.602*field);
    float fine=line(sin(fracture*1.478-1.742*grain+1.236*field),.041);
    float fade=smoothstep(.036,.55,length(fwidth(slab))*10.);
    c=vec3(base-.136*muck)+mix(vec3(.94,1.173,1.221)*calcite-
        vec3(slate+.117*fine),vec3(.017),fade);
    vec3 r=reflect(-v,normalize(n+.009*(dust.gbr-.48)));
    float zone=exp(-6.07*abs(r.z-.38));
    float gloss=(1.-.33*soil-.28*abrasion)*smoothstep(.0,.13,L.g);
    spec=gloss*vec3(.021,.022,.023)*(.918*zone+1.26*pow(1.-facing,3.));
    highlight(r,.046+.082*abrasion+.061*soil,.32-.107*soil);
  }else if(kind==831){
    vec3 dust=tex(patina,plane*3.771);
    vec3 lime=tex(carpet,plane*1.683);
    bool bed=uv.y< -1.5;
    float course=floor(uv.y/.065),width=mod(course,2.)<.5?.22:.108;
    vec2 brick=(uv+.0023*(dust.gb-.47))/vec2(width,.065);
    brick.x+=.216*course;
    vec2 gap=(.5-abs(fract(brick)-.5))*vec2(width,.065);
    float joint=line(edge(gap),.0025);
    float firing=.739+.526*hash(floor(brick));
    float smoke=bed?.653:.351+.621*smoothstep(.113,.784,uv.y+.217*(lime.r-.47));
    c=vec3(.414+.554*dust.g+.669*lime.b)*firing;
    c.g+=.219+.361*smoke;
    c.b+=.359+.489*smoke;
    c*=1.-.466*smoke-.146*muck-.443*joint;
    c+=vec3(.046,.089,.133)*joint;
    if(bed)c*=.758+.752*lime.g;
    if(uv.y< -2.5)c=vec3(.558+.593*dust.g+.29*lime.r);
    vec3 r=reflect(-v,normalize(n+.16*(dust.gbr-.48)));
    highlight(r,.287,.058);

  }else if(kind==832){
    if(uv.x< -1.5){
      // The enamel dial uses the traditional four strokes for four
      // and the brass chapter ring encloses a sixty-division minute track.
      vec2 p=uv+vec2(4.,0.);
      float r=length(p);
      float a=atan(p.x,p.y+.000001);
      float sector=floor(a*1.909859+.5);
      float A=sector*.52359878;
      float sn=sin(A),cs=cos(A);
      float x=dot(p,vec2(cs,-sn));
      float z=dot(p,vec2(sn,cs))-.796;
      float tick=line(sin(a*30.)*r,.173)*smoothstep(.891,.917,r)*(1.-smoothstep(.948,.966,r));
      float dot5=1.-smoothstep(.009,.025,length(vec2(x,z-.137)));
      float numeral=mod(sector+11.,12.)+1.;
      bool ten=numeral>8.5,five=numeral>4.5&&!ten;
      float sticks=ten?abs(numeral-10.):five?numeral-5.:numeral;
      float glyphs=(five||ten)?.145:0.;
      float start=-.5*(glyphs+.067*sticks);
      bool before=numeral==9.;
      float px=x-start-(before?0.:glyphs);
      float ix=px-.067*clamp(floor(px/.067),0.,max(0.,sticks-1.))-.0335;
      float hair=abs(ix)-.011;
      hair=min(hair,max(abs(ix)-.027,abs(abs(z)-.087)-.004));
      float trace=sticks>0.?hair:1.;
      if(ten||five){
        float xx=x-start-.0725-(before?.067:0.);
        float slope=ten?.484*z:.307*(z+.086);
        float stem=min(abs(xx-slope)-.007,abs(xx+slope)-.014);
        float serif=max(abs(abs(xx)-abs(slope))-.023,abs(abs(z)-.087)-.004);
        trace=min(trace,min(stem,serif));
      }
      float thickness=max(.003,.71*length(fwidth(p)));
      float mark=clamp(.5-max(trace,abs(z)-.092)/thickness,0.,1.);
      mark*=min(1.,.049/thickness);
      float edgeRing=line(r-.99,.014)+line(r-.96,.006)+line(r-.898,.005)+line(r-.684,.009);
      c=vec3(1.039-.049*soil-.047*finish.b-.106*pow(r,6.));
      c*=1.-.903*min(1.,mark+dot5+tick+.895*edgeRing);
      vec3 lens=normalize(n+.153*(p.x*vec3(-n.y,n.x,0.)+vec3(0.,0.,p.y)));
      highlight(reflect(-v,lens),.031,.422);
    }else{
      vec3 grain=tex(patina,plane*8.224);
      vec3 dust=tex(wear,plane*2.613);
      float oxide=smoothstep(.636,.849,.653*dust.r+.64*finish.g)*abrasion;
      c=vec3(.924+.419*grain.g+.16*dust.b-.227*muck)*vec3(.93,1.,1.1);
      c*=1.+vec3(.49,.121,-.169)*oxide;
      vec3 r=reflect(-v,normalize(n+.068*(grain.gbr-.495)));
      float cold=exp(-5.4*abs(r.z-.33));
      float angle=pow(1.-facing,2.);
      float bright=smoothstep(.001,.043,L.g)*(.031*cold+.057*angle);
      spec=vec3(.824,.882,1.)*bright*(1.-.626*oxide);
      highlight(r,.134+.121*grain.g,.44-.19*oxide);
    }
`

// A central shell over the frieze with a pair of opposed laurel stems.
// On a small apartment mantel this is cut back to the width of the field.
function carvedMarble(o,flat,style,ornament){
  if(ornament<.153)return
  const s=flat?.61:1,Z=flat?1.001:1.142,D=flat?.49:.423
  const pigment=scale(stoneStock(style),1.18)
  const base=(u,t=0,k=1)=>[u*s,D+.0006,Z+s*t,k]
  const n=ornament>.537?9:7
  for(let i=0;i<n;i++){
    const a=(i/(n-1)-.5)*2.354,sn=sin(a),cs=cos(a)
    for(let j=0;j<=7;j++){
      const t=j/7,l=.161*t,sz=sin(t*pi*1.011)
      const R=max(0,sz)**.51
      for(let k=-1;k<=1;k++){
        const w=.021*k*R*t**.56
        const x=sn*l+cs*w,y=.18*l*t+cos(a*.817)*l*.66-sn*w
        const d=(.003+.026*R*(1-.793*Math.abs(k)))*s
        const N=unit([.92*k*cs-.361*sn,1,.71*k*sn-.486*cs+.68*t])
        const v=o.put([s*x,D+d,Z+s*(y-.055)],N,pigment,830,0,0,.842+.213*N[0]+.31*N[2])
        if(k>-1&&j)o.quad(v-4,v-3,v-1,v)
      }
    }
  }
  for(const a of sides){
    const wave=[[.052,-.007,.352],[.128,-.023],[.187,.007],[.164,.036],
      [.137,.012],[.183,-.029],[.277,.004],[.367,.029],[.478,.006],
      [.54,-.007],[.623,.017,.19]]
    chase(o,flowing(wave.map(([x,y,k])=>base(a*x,y,k))),s*.009,pigment,830)
    if(ornament<.33)continue
    for(let i=0;i<8;i++){
      const t=i/8,x=.207+t*.381,z=.025*sin(t*5.338-.944)
      const sign=i%2?-1:1
      const points=[[0,0,.073],[.03,.024,1.11],[.053,.028,.761],[.076,.016,.063]]
      const leaf=points.map(([u,h,k])=>base(a*(x+u),z+h*sign,k))
      chase(o,flowing(leaf,2),s*.0133,pigment,830,1.147)
    }
  }
}

// Recessed stone fillets and a central lozenge set into the original slab.
function inlay(o,flat,z,style){
  const d=flat?.607:.608,w=flat?.762:.931,inside=[.054,.06,.053]
  const c=style>.4?[.612,.534,.417]:[.246,.092,.057]
  o.shelf(0,d,z+.00041,2*w,.042,c,830)
  for(const s of sides){
    o.shelf(0,d+s*.023,z+.00053,2*w+.009,.004,inside,830)
    o.shelf(w*s,d,z+.00059,.008,.051,inside,830)
    const p=(flat?.485:.554)*s
    o.shelf(p,.53,z+.00056,.037,.113,c,830)
    o.shelf(p,.531,z+.00062,.018,.112,inside,830)
  }
  for(let j=-2;j<=2;j++){
    const X=j*w*.365
    for(const [x,y] of [[-.086,0],[0,-.017],[0,.017],[.086,0]]){
      const v=o.put([X+x,d+y,z+.00094],[0,0,1],inside,830)
      if(x===.086)o.quad(v-3,v-2,v-1,v)
    }
  }
}

// The paired garniture is seldom intact in a ruined drawing room.
// A finial is carried on the lid, with a square plinth below the foot.
export function garniture(o,top,flat,style,clutter,damage=0){
  if(clutter<.381||damage>.56)return
  const s=flat?.803:1,C=style<.546?[.084,.178,.168]:[.121,.089,.057]
  for(const a of sides){
    if(a>0&&(damage>.296||clutter<.479))continue
    const u=a*(flat?.54:.733),d=(flat?.283:.234)+.016*a*style
    o.contact(u,d,top,.157*s,.157*s,.013,.719)
    o.box(u,d,top,.153*s,.153*s,.021*s,marble,830)
    o.box(u,d,top+.02*s,.157*s,.157*s,.007*s,brass,31)
    const trace=(p,c,m,N=14)=>o.turn(u,d,top,p.map(([r,h,g])=>[r*s,h*s,g]),c,m,N)
    trace([[.073,.027],[.067,.035],[.058,.039],[.039,.042],[.021,.067],
      [.016,.081],[.034,.093],[.05,.095]],umber,31)
    trace([[.041,.09],[.058,.111],[.072,.141],[.074,.159],[.066,.194],[.051,.221],
      [.031,.239],[.024,.265],[.039,.277]],C,830,18)
    trace([[.057,.104],[.063,.115],[.062,.121]],brass,31)
    trace([[.029,.263],[.038,.269],[.042,.277],[.041,.282],[.033,.286],
      [.018,.294],[.013,.301],[.026,.321],[.019,.331],[0,.346]],umber,31)
    for(const k of sides){
      const curl=[[.046,.134,.027],[.074,.127],[.097,.162],[.099,.203],
        [.086,.215],[.061,.177],[.051,.21,.157]]
      const points=curl.map(([x,h])=>[u+k*x*s,d,top+h*s])
      kitchenTube(o,flowing(points,2).map(p=>p.slice(0,3)),s*.0062,brass,31,5)
    }
  }
}

export function stoneStock(style){
  const blocks=[[.304,.206,.138],[.619,.571,.493],[.281,.119,.076],
    [.129,.196,.156],[.172,.153,.143]]
  return blocks[Math.min(blocks.length-1,Math.floor(style*blocks.length))]
}
