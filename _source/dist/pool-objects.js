import {railPipe} from './pool-shell.js'
import {printUV} from './printing.js'

// Poolside small fittings are modelled in metres from the finished deck.
const {PI,abs,min,max,hypot,sin,cos,sqrt,round}=Math
const deck=.205,surface=.042,up=[0,0,1],down=[0,0,-1],front=[0,-1,0]
const both=[-1,1]
const black=[.009,.014,.017],navy=[.019,.05,.106],rubber=[.058,.061,.061]
const white=[1,1,1],ivory=[.838,.829,.693],inox=[.96,.97,.96],steel=[.567,.579,.546]
const yellow=[.966,.674,.027],coral=[.827,.123,.039],foam=[.034,.339,.288]
const unit=([x,y,z])=>{const k=hypot(x,y,z)||1;return [x/k,y/k,z/k]}

// A laminated float. Each section intersects the two finger slots in
// exactly the same place on all four layers. The dry duplicate leans
// against the locker, including the same crooked strip of repair tape.
export function kickboard(g,wet=false,number=g.c.board?.number){
  const half=.142,R=.073,tail=.022,thick=.018
  const p=[0,.011,.018,.0193,.0215,.025,.03,.033,.048,.069,.079,.102,.107,.112,.116,.1178,.12,.128,.134,.139,.141,.142]
  const sections=[...p.slice(1).reverse().map(v=>-v),...p]
  const dep=g.c.basins[0].d,code=wet?20*dep:0
  const m=wet?550:552
  const dir=wet?q=>q:([x,y,z])=>[x,.159*y-.98728*z,.98728*y+.159*z]
  const L=g.lit([0,0,0],wet?up:front,white)
  // Water in the porous surface makes the dye noticeably deeper. A
  // broad wet highlight is added separately by the finish shader.
  const body=wet?.886/max(1,L[1]*1.137):1
  function vert(q,n,c,tape=false){
    const N=dir(n),k=max(.36,.767+.21*n[2]+.16*N[2]-.109*N[1])
    const dye=L.map((v,i)=>c[i]*v*min(1,k)*body)
    return g.vertex(dir(q),N,m+(tape?1:0),code+.5+q[0],.5+q[1],c,1,dye)
  }
  function section(x){
    const a=abs(x),start=max(0,a-half+R),end=max(0,a-(half-tail))
    const b=-.191-.026*min(1,(a/(half-tail))**2)+tail-sqrt(max(0,tail*tail-end*end))
    const t=.146+sqrt(max(0,R*R-start*start))
    const q=.135-.336*a
    const radius=sqrt(max(0,.015**2-max(0,.033-a,a-.1028)**2))
    return {x,b,t,lo:q-radius,hi:q+radius}
  }
  const main=g.c.finish%2===0?[.904,.565,.024]:coral
  function panel(x,X,a,A,b,B,z,c,tape=false){
    const n=z>0?up:down
    g.api.quad(vert([x,a,z],n,c,tape),vert([X,A,z],n,c,tape),
      vert([x,b,z],n,c,tape),vert([X,B,z],n,c,tape))
  }
  function side(x,y,X,Y,s){
    const n=unit([(y-Y)*s,(X-x)*s,0])
    for(const [a,b,c] of [[-thick,-.009,foam],[-.009,0,navy],[0,.009,ivory],[.009,thick,main]]){
      const A=vert([x,y,a],n,c),B=vert([X,Y,a],n,c)
      const C=vert([x,y,b],n,c),D=vert([X,Y,b],n,c)
      g.api.quad(A,B,C,D)
    }
  }
  for(let i=1;i<sections.length;i++){
    const a=section(sections[i-1]),b=section(sections[i])
    const x=a.x,X=b.x
    for(const z of [-thick,thick]){
      const color=z>0?main:foam
      panel(x,X,a.b,b.b,a.lo,b.lo,z,color)
      panel(x,X,a.hi,b.hi,a.t,b.t,z,color)
    }
    side(x,a.b,X,b.b,-1);side(x,a.t,X,b.t,1)
    if(a.hi>a.lo+.00001||b.hi>b.lo+.00001){
      side(x,a.hi,X,b.hi,-1);side(x,a.lo,X,b.lo,1)
    }
  }
  for(const s of both){
    const q=section(s*half)
    side(q.x,q.b,q.x,q.t,-s)
  }
  // Old centre stripe, a second narrow ply, and the repair return over
  // the edge. Paint spans the entire circumference of the float.
  for(const [a,b,c] of [[-.152,-.106,navy],[-.098,-.084,ivory]]){
    for(const d of both)panel(-half,half,a,a,b,b,d*(thick+.00065),c)
    for(const d of both){
      const x=d*(half+.00046),n=[d,0,0]
      g.api.quad(vert([x,a,-thick],n,c),vert([x,b,-thick],n,c),
        vert([x,a,thick],n,c),vert([x,b,thick],n,c))
    }
  }
  panel(-half,-.071,.024,.044,.059,.079,thick+.00076,ivory,true)
  panel(-half,-.097,.024,.037,.059,.072,-thick-.00076,ivory,true)
  const X=-half-.00057,N=[-1,0,0]
  g.api.quad(vert([X,.024,-thick],N,ivory,true),vert([X,.059,-thick],N,ivory,true),
    vert([X,.024,thick],N,ivory,true),vert([X,.059,thick],N,ivory,true))
  const glyph=wet?558+[1,1.2,1.5,1.6].indexOf(dep):129
  g.label(String(number),...dir([.014,-.004,thick+.0018]),.053,wet?[.009,.024,.044]:navy,.144,
    {normal:dir(up),top:dir([0,1,0]),material:glyph,tracking:.046})
}

function bubble(g,x,y,z,r,clock,time,droplet=false){
  // UV stores duration and delay. The glassy rim stays a geometric
  // ellipse at grazing angles while the bead approaches the surface.
  const sides=6,M=droplet?557:556
  const L=g.lit([x,y,z],up,white)
  for(let i=0;i<4;i++){
    const a=PI*(i/3-.5),h=sin(a),scale=cos(a)
    for(let j=0;j<=sides;j++){
      const b=j*2*PI/sides,u=cos(b)*scale,v=sin(b)*scale
      const k=g.vertex([x+r*u,y+r*v,z+1.24*r*h],[u,v,h],M,time,clock,white,1,L)
      if(i&&j)g.api.quad(k-sides-2,k-sides-1,k-1,k)
    }
  }
}

export function surfaced(g){
  const b=g.c.board
  if(!b)return
  const {x,y,z}=b,side=g.c.sign
  kickboard(g.frame(x,y,z,.704*side),true)
  const d=g.c.basins[0].d
  // Two small pockets of trapped air reach the surface before the
  // leading edge. A much shorter spray follows the breach.
  for(let i=0;i<15;i++){
    const h=surface-d*(.51+.27*cos(7*i))
    const delay=.46+.034*i
    bubble(g,x+.074*sin(i*7.31),y+.124*cos(i*5.2),h,.008+.005*sin(4.79*i),delay,.844+.32*cos(i*4.31))
  }
  for(let i=0;i<9;i++){
    const t=2.14+.034*cos(i*2.7)
    bubble(g,x+.101*sin(i*6.831),y+.19*cos(i*3.47),surface,.006+.002*sin(i),t,1.18+.416*sin(i*5.61),true)
  }
}

// Hydrostatic returns, slotted floor inlets and removable screen plates.
// The flange sits against the actual inside wall, below the waterline.
function jet(g){
  g.rod([0,.002,0],[0,-.013,0],.062,ivory,543,12)
  g.disc(0,-.0136,0,.062,ivory,543,14)
  g.disc(0,-.0145,0,.046,inox,43,14)
  g.disc(0,-.0158,0,.036,rubber,20,12)
  g.disc(.002,-.017,.002,.029,ivory,543,12)
  g.disc(.007,-.018,.006,.017,black,20,11)
  for(const s of both)g.disc(s*.052,-.0146,0,.004,steel,43,7)
}

function inlet(g){
  g.rect(0,0,.0019,.294,.266,rubber)
  g.rect(0,0,.0036,.287,.259,ivory,543)
  g.rect(0,0,.0049,.236,.195,black)
  for(let i=0;i<16;i++)g.rect((i-7.5)*.0145,0,.0063,.0075,.197,ivory,543)
  for(const s of both){
    g.rect(0,s*.044,.0069,.236,.012,ivory,543)
    for(const d of both)g.rod([s*.128,d*.112,.003],[s*.128,d*.112,.008],.005,inox,43,6)
  }
}

function anchor(g,x,y,h){
  g.lathe(x,y,h,[[.06,0],[.06,.007],[.055,.011],[.031,.014],[.027,.023],[.026,.041],[.021,.042]],
    inox,43,12)
  for(const d of both){
    g.rod([x+d*.041,y,.01+h],[x+d*.041,y,.017+h],.007,inox,43,6)
  }
  g.spot(x,y,h+.001,.221,.217)
}
export function hydraulics(g){
  const c=g.c
  for(const [i,p] of c.basins.entries()){
    if(i>1)continue
    const dir=i===0?c.sign:-c.sign
    const l=dir>0?p.l:p.r
    const z=surface-p.d
    let x=l+dir*(p.lanes?.632:1.02),y=i===0?p.b-2.833:p.b-1.566
    inlet(g.frame(x,y,z,0))
    if(p.lanes)inlet(g.frame(x+dir*(p.r-p.l)*.507,y,z,0))
    for(const s of both){
      const X=s<0?p.l:p.r
      const angle=s*PI/2
      for(const Y of [p.a+1.215,p.b-1.218]){
        if(!c.piers.some(f=>Y>f[1]-.08&&Y<f[3]+.08&&X>=f[0]&&X<=f[2]))
          jet(g.frame(X,Y,surface-.288,angle))
      }
    }
    const step=p.lanes?1/3:.5
    for(let v=step*.65;v<1;v+=step){
      const X=p.l+(p.r-p.l)*v
      for(const s of both){
        if(i===1&&s<0)continue
        const Y=s<0?p.a:p.b
        const b=g.frame(X,Y,surface-.231,s<0?PI:0)
        b.block(0,.001,0,.295,.018,.137,ivory,543)
        b.card(0,-.011,0,.257,.105,rubber,547)
        for(const d of both)b.card(.068*d,-.013,0,.011,.106,ivory)
      }
    }
  }
  if(c.wash){
    const p=c.wash
    inlet(g.frame(c.A,(p.a+p.b)*.5,surface-.06,0))
    if(g.profile.classic||g.profile.density<.09)return
    const x=c.A+.79*(c.tap?.nx??-c.sign),y=p.a+.21,Y=p.b-.21,h=deck+.824
    // Keep this on the opposite side to the encounter. The whole
    // channel below the walker's four footfalls stays unobstructed.
    const curve=[[x,y,deck],[x,y,h-.131],[x,y+.011,h-.081],[x,y+.039,h-.039],
      [x,y+.081,h-.011],[x,y+.131,h],[x,Y-.131,h],[x,Y-.081,h-.011],
      [x,Y-.039,h-.039],[x,Y-.011,h-.081],[x,Y,h-.131],[x,Y,deck]]
    railPipe(g,curve,.0218,12)
    anchor(g,x,y,deck);anchor(g,x,Y,deck)
    const n=round((Y-y)/2.079)
    for(let j=1;j<n;j++){
      const v=y+(Y-y)*j/n
      g.rod([x,v,deck],[x,v,h],.0188,inox,43,10)
      anchor(g,x,v,deck)
      g.rod([x,v-.036,h],[x,v+.036,h],.024,steel,43,10)
    }
  }
}

// Real press sheets are sampled inside the bleed. The paper, brass
// retainers, acrylic front and folded aluminium surround are separate.
function paper(g,name,x,y,z,width,gloss=true){
  const u=width*.5,h=u/.707
  g.surface([x-u,y,z-h],[x+u,y,z-h],[x-u,y,z+h],[x+u,y,z+h],front,
    gloss?601:600,white,.219,null,(_,a,b)=>printUV(name,a,1-b))
}
export function notices(g){
  const n=g.c.notice,s=g.c.safety
  if(!n)return
  const p=g.frame(n.x,n.y,n.z,n.a)
  const {block,card,label}=p
  // The tenon enters the channel from below. Both posts end on the
  // flat landing, in front of the wash trough and the first tiled cove.
  const h=1.293,w=1.356
  for(const d of both){
    block(d*.557,.016,.733,.049,.051,1.466,steel,43,.003)
    block(d*.557,.016,.014,.133,.151,.023,steel,43,.003)
    block(d*.557,.016,.004,.142,.159,.008,black)
    p.spot(d*.557,.016,.001,.311,.32)
    for(const k of both){
      p.rod([d*.557+k*.044,-.029,.025],[d*.557+k*.044,-.029,.033],.009,inox,43,6)
    }
  }
  block(0,0,h,w,.088,.972,steel,43,.008)
  card(0,-.045,h,w-.038,.93,rubber)
  card(0,-.046,h,w-.058,.91,ivory)
  for(const d of both){
    const x=d*.317
    paper(p,d<0?'pool0':'pool1',x,-.049,h,.594,d<0)
    for(const k of both){
      block(x+k*.222,-.051,h+.416,.049,.006,.014,steel,43)
      block(x+k*.222,-.051,h-.416,.049,.006,.014,steel,43)
    }
    block(x,-.072,h+.481,.677,.053,.025,inox,43)
    block(d*(w/2-.012),-.07,h,.024,.054,.966,steel,43)
    block(d*.376,-.103,h+.477,.097,.016,.023,rubber)
  }
  block(0,-.073,h,.021,.051,.939,steel,43)
  block(0,-.079,h-.478,w-.014,.06,.025,steel,43)
  p.glaze(0,-.068,h,w-.062,.916)
  p.disc(.644,-.098,h,.019,rubber)
  p.disc(.644,-.1,h,.0135,inox,43)
  card(.644,-.101,h,.003,.014,black)
  block(0,-.005,h+.57,w,.093,.157,navy,543,.007)
  label('Riverside Leisure',0,-.054,h+.569,.073,[1.098,1.124,.935],1.213,{tracking:.026})
  block(0,-.091,h+.661,w+.016,.268,.025,steel,43,.004)
  block(0,-.219,h+.633,w+.009,.018,.062,navy,543)
  for(const d of both)block(d*.671,-.108,h+.632,.017,.231,.06,steel,43)
  block(0,-.185,h+.629,w-.057,.051,.041,ivory,n.live?549:543,0,n.live?[1.487,1.466,1.294]:null)
  if(s){
    const b=g.frame(s.x,s.y,s.z,0)
    b.block(0,0,0,.487,.018,.667,rubber,20,.003)
    b.card(0,-.01,0,.481,.661,ivory)
    paper(b,'pool2',0,-.011,0,.424,false)
    for(const d of both){
      b.block(.236*d,-.013,0,.014,.017,.647,steel,43)
      b.block(0,-.013,.323*d,.486,.017,.017,steel,43)
      b.screw(.224*d,-.012,.309,.0044)
      b.screw(.224*d,-.012,-.309,.0044)
    }
    b.glaze(0,-.016,0,.459,.629)
  }
}

// Elapsed-seconds training dial. The moulded surround and spindle stay
// put while the red, green, yellow and blue tips run together.
function paceDial(g){
  const q=g.c.clock
  if(!q)return
  const p=g.frame(q.x,q.y,q.z,q.a),r=.344
  p.rod([0,.086,0],[0,.008,0],r,navy,543,36)
  p.disc(0,.007,0,r,navy,543,36)
  p.disc(0,.0056,0,r-.009,inox,43,36)
  p.disc(0,.004,0,r-.017,rubber,543,36)
  p.disc(0,.002,0,r-.023,ivory,543,36)
  for(let i=0;i<60;i++){
    const a=PI*i/30,x=sin(a),z=cos(a)
    const A=i%5?.28:.261,t=i%5?.0021:.0042
    const v=(u,s)=>p.vertex([x*u+s*z*t,0,z*u-s*x*t],front,20,s,u,navy)
    p.api.quad(v(A,-1),v(A,1),v(.307,-1),v(.307,1))
    if(i%5===0)p.label(String(i||60),x*.208,-.001,z*.208,.054,navy,.092)
  }
  p.label('PACE',0,-.002,.087,.018,navy,.126,{tracking:.16})
  const tips=[[.924,.025,.014],[.014,.463,.198],yellow,[.019,.138,.72]]
  for(let i=0;i<4;i++){
    const a=(i*.5+.327)*PI,x=sin(a),z=cos(a)
    function vert(u,w,color){
      const X=x*u+z*w,Z=z*u-x*w
      return p.vertex([X,-.008,Z],front,562,X,Z,color)
    }
    const tip=tips[i]
    p.api.quad(vert(.008,-.004,navy),vert(.008,.004,navy),vert(.223,-.004,navy),vert(.223,.004,navy))
    p.api.quad(vert(.221,-.015,tip),vert(.221,.015,tip),vert(.303,-.002,tip),vert(.303,.002,tip))
  }
  p.disc(0,-.01,0,.022,navy,543)
  p.disc(0,-.011,0,.011,steel,43)
}

function caster(p){
  const [x,y,z]=[.012,0,.049]
  p.rod([0,0,.088],[0,0,.122],.023,steel,43)
  p.rod([x,-.017,z],[x,.017,z],.049,rubber,20,12)
  for(const d of both){
    const t=d>0?PI:0,b=p.rel(x,0,z,t)
    b.disc(0,-.017,0,.049,rubber)
    b.disc(0,-.018,0,.031,ivory,543)
    b.rod([0,-.024,0],[-.012,-.024,.047],.012,steel,43,6)
    b.disc(0,-.039,0,.009,inox,43,8)
  }
  p.spot(.01,0,.0017,.219,.149)
}

// A lane separator wound onto a mobile drum. All of the floats share
// one continuous helical path with the correct advance per turn. Leave
// an eighth of a turn for the ferrule and its end clip.
function lineReel(g){
  const c=g.c.cart||g.c.trainingReel
  if(!c)return
  const p=g.frame(c.x,c.y,c.z,c.a)
  const {density,disorder}=g.profile,iron=g.palette.iron
  const red=[.638,.036,.023],blue=[.043,.132,.446],amber=[.973,.587,.021]
  const coats=[blue,amber,blue,amber,blue,red,red,red]
  const h=.684,w=.436,R=.447,H=.144
  p.spot(0,0,.0011,1.667,1.264)
  p.rod([-.59,0,h],[.59,0,h],.023,steel,43,10)
  p.rod([-.424,0,h],[.424,0,h],.262,rubber,543,24)
  for(const s of both){
    p.rod([-.544,s*.404,H],[.544,s*.404,H],.02,steel,43,9)
    const x=s*.532,X=s*w
    p.rod([x,-.421,H],[x,.421,H],.022,steel,43,9)
    for(const d of both){
      p.rod([x,d*.387,H],[x,0,h],.023,inox,43,9)
      caster(p.rel(x,.384*d,0,.75*s*d+disorder*.19*d))
    }
    p.rod([x-s*.035,0,h],[x+s*.031,0,h],.056,iron,543,12)
    p.rod([x+s*.032,0,h],[x+s*.041,0,h],.037,inox,43,10)
    // Double flanges with a pressed stiffening rib and raised centre.
    const d=p.rel(X,0,h,-s*PI/2)
    d.rod([0,-.013,0],[0,.013,0],R,red,543,28)
    for(const j of both){
      d.disc(0,.013*j,0,R,red,543,28)
    }
    d.disc(0,-.014,0,.363,blue,543,28)
    d.disc(0,-.016,0,.209,amber,543,22)
    d.disc(0,-.018,0,.118,red,543,18)
    d.disc(0,-.019,0,.051,steel,43)
    for(let i=0;i<6;i++)d.disc(.080*sin(i*PI/3),-.021,.080*cos(i*PI/3),.007,steel,43,6)
  }
  p.rod([.574,0,h],[.574,.11,h+.157],.016,inox,43,9)
  p.rod([.567,.11,h+.157],[.701,.11,h+.157],.021,rubber,543,10)
  const loops=4+round(density*4)
  const radius=.348,pitch=.101,N=21,count=loops*N-3
  const side=g.c.finish%2?1:-1
  const start=-pitch*loops*.5
  const at=t=>{
    const a=t*2*PI/N+.76
    return [side*(start+t*pitch/N),-radius*cos(a),h+radius*sin(a)]
  }
  // The barrel between the two exposed ends is light, not solid black.
  const A=at(.05)[0],B=at(count-.05)[0]
  p.rod([A,0,h],[B,0,h],.319,navy,20,24)
  const n=7
  for(let j=0;j<count;j++){
    const color=coats[(Math.floor((count-j)/N)+g.c.finish)%8]
    // Compressed inner radius makes each separator a slight wedge.
    for(const [t,r] of [[.031,.033],[.094,.047],[.89,.047],[.969,.033]]){
      const u=j+t,pt=at(u),a=u*2*PI/N+.76
      const L=p.lit(pt,[0,-cos(a),sin(a)],color)
      for(let k=0;k<=n;k++){
        const w=k*2*PI/n
        const norm=[cos(w),-sin(w)*cos(a),sin(w)*sin(a)]
        const pos=pt.map((v,i)=>v+r*norm[i])
        const id=p.vertex(pos,norm,543,k/n,t,color,1,L.map(l=>l*(.714+.217*norm[2]+.051*sin(w))))
        if(t>.032&&k)p.api.quad(id-n-2,id-n-1,id-1,id)
      }
    }
  }
  const end=at(count)
  p.rod(end,[end[0],end[1]+.034,end[2]+.041],.022,steel,43)
  p.rod([end[0],end[1]+.034,end[2]+.041],[side*w,end[1]+.042,end[2]+.05],.009,black,20,7)
}

export function coaching(g){
  paceDial(g)
  lineReel(g)
}
