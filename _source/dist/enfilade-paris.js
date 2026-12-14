// The mirrored mantel, striped paper between raised fields, crossed
// gilt bindings and stepped cornice follow late Parisian interiors.
// Decoration is fitted to every surviving bay of wall, including the
// narrow surfaces left after a door has been cut at an odd position.
import {fitting} from './domestic.js'
import {kitchenTube} from './cabinetry.js'
import {nozzle} from './plumbing.js'
import {hearth,marbleClock,stoneStock,garniture} from './hearth.js'
import {tableMail} from './house-paper.js'

const {min,max,cos,sin,abs,hypot,floor,round}=Math
const tau=2*Math.PI
const antique=[.237,.119,.037],gilt=[.526,.346,.113],bronze=[.314,.176,.059]
const enamel=[.768,.703,.536],iron=[.077,.059,.044],char=[.039,.028,.022]
const blue=[.013,.09,.04],paper=[.824,.772,.649]
const ivory=[.746,.679,.56],brass=[.647,.402,.131]
const unit=([x,y,z])=>{const m=hypot(x,y,z);return [x/m,y/m,z/m]}
const sides=[-1,1]
const tint=(c,g)=>c.map(x=>g*x)
const field=[[0,0],[.004,.003],[.008,.007],[.012,.003],[.016,.005],
  [.022,.006],[.026,.004],[.032,.002]]
const shadow=[[0,.001],[.003,.004],[.008,.003],[.013,.001]]
const wire=[[0,0],[.002,.003],[.005,.003],[.007,0]]
const cornice=[[0,-.254],[.018,-.251],[.019,-.226],[.013,-.225],[.016,-.181],[.023,-.176],
  [.028,-.156],[.029,-.146],[.047,-.138],[.055,-.119],[.051,-.114],[.067,-.09],
  [.089,-.067],[.119,-.048],[.146,-.041],[.151,-.036],[.154,-.027],[.145,-.024],
  [.142,-.018],[.17,-.017],[.171,0]]
const dado=[[0,0],[.023,.001],[.022,.008],[.029,.011],[.031,.017],[.022,.021],
  [.02,.041],[.032,.057],[.035,.068],[.028,.072],[.024,.083],[0,.083]]
export const salonRails={cornice,dado}

function roundel(o,u,z,c,gold,d=.008,N=9){
  const ring=[[.043,0],[.043,.005],[.04,.008],[.035,.005],[.03,.004],
    [.031,.007],[.023,.01],[.018,.006],[.013,.011],[0,.013]]
  nozzle(o,u,d,z,ring,gold?gilt:c,gold?31:362,N)
}
export function carvedField(o,l,r,H,c,p,below=true){
  if(p.ornament<.147)return
  const w=r-l,m=(r+l)*.5
  if(w<.242)return
  const {trim,plaster}=c
  const lower=.19,z=.973
  const n=Math.max(1,round(w/(1.328+.36*(1-p.ornament))))
  const wide=w/n
  if(w>.43&&below)for(let i=0;i<n;i++){
    const x=l+wide*(i+.5),B=wide-.117
    o.frame(x,.008,lower,B,.594,field,tint(trim,1.116),362)
    if(p.ornament>.48)o.frame(x,.01,lower+.041,B-.082,.512,wire,brass,31)
  }
  if(w<.394||H-z<.851)return
  const h=H-z-.312,W=w-.098
  o.frame(m,.007,z,W,h,field,trim,362)
  if(p.ornament>.312)o.frame(m,.006,z+.036,W-.072,h-.072,wire,gilt,31)
  if(p.ornament>.711&&w>1.131){
    for(const s of sides)for(const y of [z+.108,z+h-.108]){
      const x=m+s*(W*.5-.109)
      o.disc(x,.009,y,.047,tint(plaster,.731),362,10)
      o.disc(x,.011,y,.041,trim,362,10)
      for(let j=0;j<6;j++){
        const a=tau*j/6
        o.disc(x+.022*cos(a),.012,y+.022*sin(a),.009,gilt,31,6)
      }
    }
  }
}

export function header(o,u,w,h,H,c,p){
  if(p.ornament<.266||H<h+.435)return
  const b=h+.131,t=H-.276,K=t-b
  if(K<.132)return
  const width=w+.124,mid=b+.5*K
  o.panel(u,.005,b,width,K,c.trim,362)
  o.frame(u,.007,b,width,K,field,c.plaster,362)
  if(p.ornament>.438&&K>.267){
    const R=min(.19,K*.282)
    for(const s of sides){
      const path=[]
      for(let j=0;j<=11;j++){
        const v=j/11,x=u+s*(.06+(width*.443-.06)*v)
        path.push([x,.012,mid+.019+R*(.36-.773*sin(v*Math.PI))])
      }
      kitchenTube(o,path,.0048,gilt,31,5)
    }
    roundel(o,u,mid,c.plaster,true)
  }
}

export function fanlight(o,g,c){
  // Segmental head below the square casing. The curved soffit joins
  // both faces, leaving space for the tenon and the springing block.
  const sides=[-1,1],w=g.width*.5-.032,r=g.arch,h=g.h-r
  const n=28,trim=c.trim
  for(const s of sides){
    const profile=[[0,.084],[0,.104],[.009,.116],[.021,.111],
      [.025,.117],[.034,.112],[.046,.102],[.053,.089]]
    for(let i=0;i<=n;i++){
      const a=i*Math.PI/n,t=cos(a),q=sin(a)
      const normal=unit([t*r,0,q*w])
      const X=t*w,Z=h+r*q
      const k=o.put([X,.091*s,Z],[0,s,0],trim,362)
      o.put([X,.091*s,g.h],[0,s,0],trim,362)
      if(i)o.quad(k-4,k-3,k,k+1)
      const r0=o.put([X,.095*s,Z],tint(normal,-1),trim,362)
      o.put([X,0,Z],tint(normal,-1),trim,362)
      if(i)o.quad(r0-4,r0-3,r0,r0+1)
    }
    for(let i=0;i<=n;i++){
      const a=i*Math.PI/n,t=cos(a),q=sin(a)
      const [x,,z]=unit([t*r,0,q*w])
      for(let j=0;j<profile.length;j++){
        const [u,d]=profile[j],lo=profile[max(0,j-1)],hi=profile[min(profile.length-1,j+1)]
        const dy=hi[0]-lo[0],dx=lo[1]-hi[1]
        const col=j===4?gilt:c.plaster
        const k=o.put([t*w+x*u,d*s,h+r*q+z*u],unit([dx*x,s*dy,dx*z]),col,362)
        if(i&&j)o.quad(k-profile.length-1,k-profile.length,k-1,k)
      }
    }
    o.box(s*w,0,h-.039,.123,.241,.068,trim,362)
    o.box(s*w,0,h-.007,.132,.247,.012,brass,31)
    o.box(0,s*.119,g.h-.066,.112,.038,.151,trim,362,.011)
    roundel(o,s*w,h,c.plaster,true)
  }
}


function flower(api,o,H,p,c){
  // Use the down-facing plaster sample for the relief too. The inside of
  // a shallow hollow is mostly lit by the ceiling, with a much fainter lip.
  const face=api.light(...o.at(0,0,H),[0,0,-1])
  const plaster=c.plaster,n=14+2*floor(p.ornament*3)
  const shape=[[.068,-.076,.64],[.111,-.062,.83],[.121,-.046,.72],[.181,-.041,.59],
    [.329,-.017,.687],[.361,-.026,1.08],[.386,-.021,.76],[.413,-.019,.946],
    [.415,-.009,.692],[.428,-.003,.811]]
  for(let j=0;j<shape.length;j++){
    const [r,t,weight]=shape[j],a=shape[max(0,j-1)],b=shape[min(shape.length-1,j+1)]
    for(let i=0;i<=42;i++){
      const v=i*tau/42,x=cos(v),y=sin(v)
      const normal=unit([x*(b[1]-a[1]),y*(b[1]-a[1]),a[0]-b[0]])
      const k=o.put([x*r,y*r,H+t],normal,plaster,362,i/42,j/9,weight,face)
      if(i&&j)o.quad(k-44,k-43,k-1,k)
    }
  }
  if(p.ornament>.211){
    o.turn(0,0,H,[[.359,-.027],[.374,-.031],[.381,-.02]],gilt,31,42)
    for(let i=0;i<n;i++){
      const a=i*tau/n,x=cos(a),y=sin(a)
      for(let j=0;j<=7;j++){
        const s=j/7,t=sin(Math.PI*s)**.71,b=.121+.221*s
        const flare=[.19,.47,.77,.641,.986,.761,.831,.05][j]
        for(let l=-1;l<=1;l++){
          const r=.038*flare*l+.006*t,d=b-.006*abs(l)*t
          const z=H-.051+.019*s-.017*t*(2-abs(l))
          const k=o.put([x*d+y*r,y*d-x*r,z],unit([l*y,-l*x,-1]),plaster,
            362,s,(l+1)/2,.881+.246*l+.059*t,face)
          if(j&&l>-1)o.quad(k-4,k-3,k-1,k)
        }
      }
    }
  }
}

function crystal(api,o,azimuth,z,h,r,color){
  // Each cut has its own normal. The little brass eye meets the wire
  // at a sampled point on the catenary, not on the circle above it.
  const u=.246*cos(azimuth),d=.246*sin(azimuth)
  const profile=[[.26,1],[1,.739],[.671,.29],[0,0]]
  o.bar([u,d,z+.001],[u,d,z-.008],.00176,gilt,31,5,.611)
  for(let i=0;i<6;i++){
    const a=azimuth+i*tau/6,t=a+tau/12
    for(let j=0;j<profile.length;j++){
      const [radius,b]=profile[j]
      const tilt=[.811,.284,-.278,-.513][j]
      const face=o.vec(unit([cos(t),sin(t),tilt]))
      for(const side of [a,a+tau/6]){
        const v=api.vert(o.at(u+cos(side)*radius*r,d+sin(side)*radius*r,
          z-.006-h*(1-b)),face,675,azimuth/tau,4+b,color)
        if(j&&side!==a)o.quad(v-3,v-2,v-1,v)
      }
    }
  }
}

function glass(api,o,z,color){
  const cut=[[.019,-.134],[.073,-.123],[.116,-.111],[.17,-.085],
    [.219,-.051],[.24,-.016],[.241,.029],[.232,.044],[.197,.057],
    [.081,.062],[0,.057]]
  const n=48
  for(let j=0;j<cut.length;j++){
    const [r,t]=cut[j],a=cut[max(0,j-1)],b=cut[min(cut.length-1,j+1)]
    for(let i=0;i<=n;i++){
      const v=i*tau/n,c=cos(v),s=sin(v)
      const normal=o.vec(unit([c*(b[1]-a[1]),s*(b[1]-a[1]),a[0]-b[0]]))
      const q=r+.00131*cos(v*24)
      const k=api.vert(o.at(c*q,s*q,z+t),normal,675,i/n,2+r/.243,color)
      if(i&&j)api.quad(k-n-2,k-n-1,k-1,k)
    }
  }
}

function spunMetal(api,o,z,shape,c,n,code,u=0,d=0){
  // The barrel and rolled rims are on the same pair of swages. Height,
  // rather than ring number, keeps the pressed repeat between the lips.
  const wash=api.light(...o.at(u,d,z),[0,-.8,.6])
  for(let j=0;j<shape.length;j++){
    const [r,t,ambient=1]=shape[j],a=shape[max(0,j-1)],b=shape[min(shape.length-1,j+1)]
    for(let i=0;i<=n;i++){
      const v=i*tau/n,x=cos(v),y=sin(v)
      const normal=unit([x*(b[1]-a[1]),y*(b[1]-a[1]),a[0]-b[0]])
      const h=code===8?(t+.026)/.079:j/(shape.length-1)
      const k=o.put([u+x*r,d+y*r,z+t],normal,c,675,i/n,code+h,
        ambient*(.417+.088*normal[2]+.051*normal[1]),wash)
      if(i&&j)o.quad(k-n-2,k-n-1,k-1,k)
    }
  }
}

export function parisPendant(api,q,A,p,c){
  const a=q.fixture,{z}=a,H=q.h
  const o=fitting(api,a.x,a.y)
  flower(api,o,H,p,c)
  const n=4+2*(A.home.day%2)
  o.turn(0,0,H,[[0,-.153],[.017,-.149],[.041,-.131],[.036,-.112],[.091,-.073],
    [.083,-.061],[.105,-.051],[.104,-.041]],bronze,31,18)
  o.bar([0,0,H-.133],[0,0,z+.023],.0078,antique,31,8)
  const cap=[[0,-.206],[.013,-.201],[.019,-.19],[.013,-.173,.53],[.028,-.168],
    [.026,-.157,.62],[.037,-.151],[.054,-.146],[.058,-.144,.61],[.063,-.139],[.062,-.131],[.049,-.129]]
  // The brass finial is in the shade of its own cup. It picks up the
  // warm rim of light reflected from the glass, never the exposed filament.
  spunMetal(api,o,z,cap,[.141,.089,.033],24,6)
  const shell=[[.23,-.025],[.24,-.024],[.245,-.019],[.25,-.016],[.251,-.009],
    [.246,-.006],[.247,.037],[.249,.041],[.246,.048],[.239,.049]]
  spunMetal(api,o,z,shell,bronze,48,8)
  spunMetal(api,o,z,[[.247,.025],[.251,.029],[.248,.035]],gilt,48,8)
  const shade=tint(a.cold?[1.471,1.829,2.117]:[2.048,1.521,.894],1-.314*q.damage)
  glass(api,o,z,shade)
  const loss=max(0,(q.damage-.214)*.55+.041*p.wear)
  for(let i=0;i<n;i++){
    const angle=i*tau/n,x=cos(angle),y=sin(angle)
    const at=(u,d,Z)=>[x*u+y*d,y*u-x*d,Z]
    const lo=at(.244,0,z+.037),hi=at(.032,0,H-.123)
    o.bar(hi,lo,.0042,gilt,31,6)
    spunMetal(api,o,z,[[.019,-.008],[.018,-.003],[.015,.033],[.017,.041],[.009,.051],
      [.008,.068],[.002,.073],[0,.072]],gilt,10,6,.244*x,.244*y)
    if(p.ornament>.436){
      const path=[]
      for(let j=0;j<=8;j++){
        const v=j/8,t=(i+v)*tau/n
        path.push([.246*cos(t),.246*sin(t),z-.011-.023*sin(Math.PI*v)])
      }
      kitchenTube(o,path,.00187,gilt,31,5)
      for(let k=0;k<4;k++){
        const t=(i+k/4)*tau/n,age=(4*i+k)*.618+A.home.sill
        if(age-floor(age)<loss)continue
        const h=k%2?.054:.069
        crystal(api,o,t,path[2*k][2],h,k%2?.0112:.0139,shade)
      }
    }
  }
}


function surround(o,w,h,c){
  const silk=[[0,-.001],[.009,.008],[.012,.013],[.017,.015],[.024,.012],
    [.031,.023],[.043,.021],[.051,.004],[.058,.001]]
  o.frame(0,.034,1.207,w,h,silk,gilt,31)
  o.frame(0,.048,1.245,w-.076,h-.076,wire,brass,31)
  for(const s of sides){
    o.box(s*(w*.5+.036),.029,1.134,.096,.052,h+.228,c.trim,362,.007)
    for(const t of [-1,0,1])o.box(s*(w*.5+.039)+t*.017,.052,1.19,.006,.007,h+.112,antique,31)
  }
  o.box(0,.039,1.207+h,w+.248,.07,.07,c.trim,362,.006)
  o.box(0,.056,1.237+h,w+.266,.096,.017,c.plaster,362)
  o.box(0,.056,1.253+h,w+.274,.104,.007,gilt,31)
}
export function mantel(api,q,c,p,home){
  const a=q.mantel,x=a.x-a.nx*a.d,y=a.y-a.ny*a.d
  const o=fitting(api,x,y,a.nx,a.ny)
  const style=home.sill,stone=stoneStock(style)
  const back=tint(stone,.527)
  o.contact(0,.277,0,1.614,.614,.071,.772)
  o.box(0,.322,.001,1.698,.643,.032,back,830,.008)
  for(const s of sides)o.box(s*.651,.218,.032,.201,.401,.935,stone,830)
  o.box(0,.218,.866,1.102,.401,.102,stone,830)
  o.box(0,.247,.948,1.541,.486,.119,stone,830)
  o.box(0,.261,1.054,1.577,.491,.046,tint(stone,1.114),830,.009)
  o.box(0,.272,1.089,1.626,.526,.057,stone,830,.008)
  const lip=[[0,0],[.014,.016],[.021,.031],[.043,.037],[.064,.029],[.082,.041],[.091,.033]]
  // Mitre only the three sides around the opening. The lower tips
  // die into the hearth slab without a raised sill over the drawer.
  for(const s of sides){
    for(let i=1;i<lip.length;i++){
      const [x,d]=lip[i-1],[X,D]=lip[i]
      const n=unit([s*(D-d),X-x,0]),N=unit([0,X-x,D-d])
      for(let j=0;j<=1;j++)for(let k=0;k<=1;k++){
        const w=.636-(k?X:x),z=.957-(k?X:x)
        const v=o.put([s*w,.4185+(k?D:d),j?z:.033],n,stone,830)
        if(j&&k)o.quad(v-3,v-2,v-1,v)
      }
      for(let j=0;j<=1;j++)for(let k=0;k<=1;k++){
        const w=.636-(k?X:x),z=.957-(k?X:x)
        const v=o.put([j*s*w,.4185+(k?D:d),z],N,stone,830)
        if(j&&k)o.quad(v-3,v-2,v-1,v)
      }
    }
  }
  o.frame(0,.486,.963,1.212,.09,field,bronze,31)
  for(const s of sides){
    const u=s*.673
    o.box(u,.455,.027,.169,.145,1.038,stone,830,.017)
    o.box(u,.486,.036,.196,.12,.145,stone,830,.006)
    o.box(u,.489,.933,.183,.111,.125,stone,830,.011)
    roundel(o,u,.989,stone,true,.544,18)
    // The grooves stop short of the capitals. The two lips have opposed
    // normals, which lets the row of flutes read even across the room.
    const rib=[[.211,.06],[.218,.851],[.226,1],[.906,1],[.917,.851],[.922,.06]]
    for(let i=-2;i<=2;i++)for(let j=0;j<rib.length;j++){
      const [z,g]=rib[j]
      for(let k=-3;k<=3;k++){
        const x=u+i*.0234+.0038*k,h=.0026*(1-cos(k*Math.PI/2))*g
        const n=unit([-1.23*sin(k*Math.PI/2)*g,1,j===1?-.169:j===4?.169:0])
        const v=o.put([x,.5278+h,z],n,stone,830,0,0,.91+h*42)
        if(k>-3&&j)o.quad(v-8,v-7,v-1,v)
      }
    }
    for(const z of [.192,.932])o.box(u,.497,z,.187,.119,.019,bronze,31)
  }
  hearth(o,{flat:true,style,key:p.seed,soil:1-p.cleanliness,ruin:q.damage,ornament:p.ornament})
  const W=1.202,H=1.377,Z=1.957-H*.5
  surround(o,W+.112,H+.124,c)
  // The actual reflected chamber is projected into the gilt frame.
  for(let j=0;j<=1;j++)for(let i=0;i<=1;i++){
    const k=o.put([(i-.5)*W,.052,Z+j*H],[0,1,0],paper,675,i+2,j)
    if(i&&j)o.quad(k-3,k-2,k-1,k)
  }
  if(q.density>.253&&q.damage<.68){
    marbleClock(o,1.146,true,style)
    garniture(o,1.146,true,style,p.clutter,q.damage)
  }
}

export function bureau(api,q,A,profile,lot){
  const {desk:a}=q
  const o=fitting(api,a.x,a.y,a.nx,a.ny)
  const chair=a.seat
  const seat=fitting(api,chair.x,chair.y,-chair.nx,-chair.ny)
  const desk=tint([.267,.092,.032],.746+.459*A.home.casework)
  lot(o,'writing-desk',desk)
  lot(seat,'spindle-chair',tint(desk,.87))
  o.shade(0,0,.0016,1.938,1.137)
  seat.shade(0,0,.0017,.842,.87)
  const z=a.z
  const lamp=fitting(api,a.glow.x,a.glow.y,a.nx,a.ny,z)
  lot(lamp,'bank-lamp',[.013,.117,.048],true)
  lamp.contact(0,0,0,.151,.146,.032,.611)
  kitchenTube(o,[[-.383,-.155,z+.031],[-.387,-.191,z+.008],[-.293,-.277,z+.0034],
    [-.211,-.315,z],[-.192,-.328,z-.038],[-.158,-.366,.318],[-.161,-.528,.27],
    [-.153,-.571,.257]],.0033,char,265,6)
  o.box(-.153,-.596,.189,.087,.021,.131,ivory,373,.004)
  nozzle(o,-.153,-.581,.257,[[.021,0],[.019,.005],[.013,.018],[.004,.022]],iron,373,9)
  o.box(.056,0,z,.496,.364,.007,blue,149,.004)
  o.shelf(.059,0,z+.0071,.456,.344,[.321,.298,.209],149)
  if(profile.clutter>.047){
    const angle=Math.atan2(a.nx,-a.ny)
    const pile=[]
    for(let i=0;i<4;i++){
      const [x,y,Z]=o.at(.049+.023*sin(i*1.771),-.021+.011*cos(2*i),z+.0076+i*.0022)
      pile.push({x,y,z:Z,t:.0022,yaw:angle+.179*sin(i*3.713+q.id*.611),w:.208,b:.104,top:i===3})
    }
    tableMail(api,pile)
    o.bar([-.103,.037,z+.013],[-.036,.163,z+.013],.0052,iron,261,8)
    o.bar([-.102,.041,z+.013],[-.093,.054,z+.013],.0058,brass,31,8)
    for(let i=0;i<3;i++){
      const h=z+i*.032
      o.box(.441,-.038,h,.172,.252,.032,blue,144)
      o.box(.442,-.037,h+.002,.169,.256,.028,paper,143)
      o.panel(.441,.094,h,.175,.032,i===1?antique:blue,144)
      o.text(i===2?'COURRIER':'VOLUME '+(i+1),.441,.095,h+.016,.008,gilt,.126,{font:'serif'})
    }
  }
}

