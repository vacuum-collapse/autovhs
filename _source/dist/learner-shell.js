// The retaining walls continue behind the fascia of the deck. Looking
// from below, it is possible to see the same ladder feet, painted markings
// and floating discs that were visible from above.
import {teachingCourts} from './learner-courts.js'
import {workshop} from './library-craft.js'
import {bathFittings,bathTube} from './learner-fittings.js'
const {abs,min,max,hypot,sin,cos,PI,exp}=Math
const H=2.76,W=12,deck=.205,surface=.042,down=[0,0,-1]
const both=[-1,1],white=[1,1,1],porcelain=[.817,.813,.737],lime=[.639,.673,.554]
const soft=[.431,.519,.506],grout=[.137,.142,.133],blue=[.104,.167,.178]
const bitumen=[.012,.018,.02],steel=[.431,.487,.455],ochre=[.573,.281,.041]
const ink=[.038,.052,.051],vinyl=[.013,.044,.055]

// An opaque concrete slab separates the two lighting fields, including
// the upper deck immediately above the tunnel floor. Aperture lamps on
// the wet side have diffuse transmission and a long cyan penumbra.
function lowerField(g){
  const c=g.c,p=c.tunnel,profile=g.profile,{gz,zTop}=p
  const level=2**(1.33*(profile.lighting-.5)),day=c.night?.69:1
  const blend=profile.bounce
  function light([x,y,z],[nx,ny,nz]){
    const lower=max(0,min(1,min(y-p.a,p.b-y)/(.55*p.steps*p.run)))
    const recess=max(0,min(1,(min(y-p.A,p.B-y)+2.34)*.491))
    const xr=(x-p.inner)*p.dir
    const edge=min(abs(xr),abs(p.gw-xr))
    const exposure=.21+.63*(1-recess)
    const hemi=.73+.22*nz+.062*nx
    const base=day*exposure*hemi
    let r=base*.732+.024*blend,b=base*1.061+.041*blend,v=base*.884+.035*blend
    for(const a of c.glass){
      const dy=a.y-y
      if(abs(dy)>4.39)continue
      const u=a.x-x,w=.5*(a.z+a.Z)-z
      const h=max(abs(dy)-a.w*.462,0),k=max(abs(w)-(a.Z-a.z)*.42,0)
      const dist=.149+.51*u*u+1.79*h*h+1.43*k*k
      const dot=max(0,(u*nx+dy*ny+w*nz)/hypot(u,dy,w,.176))
      const q=day*min(.936,(a.short?.31:.741)*(.137*blend+.813*dot)/dist)
      r+=q*.111;v+=q*.914;b+=q*1.103
    }
    for(const a of c.fluorescents){
      if(!a.live)continue
      const dy=a.y-y
      if(abs(dy)>5.1)continue
      const u=a.x-x-p.dir*.024,w=a.z-z
      const h=max(abs(dy)-.417,0),dist=.312+u*u+h*h+w*w
      const dot=max(0,(u*nx+dy*ny+w*nz)/hypot(u,dy,w,.033))
      const q=.75*(.811+.126*day)*(.113*blend+dot*.81)/dist
      r+=q*1.131;v+=q*1.012;b+=q*.743
    }
    const contact=1-.28*exp(-abs(z-gz)*17)-.197*exp(-edge*8.74)-
      .118*exp(-abs(zTop-z)*9.02)*recess
    const s=max(.17,contact)*level
    return [s*r,s*v,s*b]
  }
  return workshop(g.room,g.api,light,g.palette)
}

function servicePlate(b,width,heading,sub,night=false){
  const hue=night?[1.182,.94,.361]:[1.136,1.121,.957]
  b.block(0,.012,0,width+.039,.029,.234,steel,793)
  b.card(0,-.004,0,width,.213,vinyl,792)
  b.label(heading,0,-.0052,.026,.067,hue,width-.091,{tracking:.026})
  b.label(sub,0,-.0057,-.064,.026,hue,width-.094,{font:'regular',tracking:.067})
  for(const s of both)for(const d of both)b.disc((width*.5-.021)*s,-.0058,d*.08,.006,steel,793,6)
}

function gateWorks(g){
  const {face,box}=g.api,{teal,ink:navy}=g.palette
  const {c}=g
  // Continuous sides meet the window apron on the curved cross roof.
  for(const s of both){
    const x=s*W,N=[-s,0,0]
    face([x,0,0],[0,g.room.depth,0],[0,0,H],N,22,.427)
    face([x-.003*s,0,deck],[0,g.room.depth,0],[0,0,.112],N,540,.581,g.lit([x,1.53,.39],N,teal))
  }
  for(const [i,t] of c.gates.entries()){
    const {x,a,b,z,half}=t,l=x-half,r=x+half
    for(const [u,v] of [[-W,l],[r,W]])if(v>u)box(u,a,0,v,b,H,22,.446)
    box(l,a,z,r,b,H,22,.623)
    for(const s of both){
      const y=s===-1?a-.023:b+.023
      if(y<0||y>g.room.depth)continue
      const f=g.frame(x,y,0,s===1?PI:0)
      for(const d of both){
        f.block(d*(half+.014),.018,z*.5,.087,.063,z,teal,543)
        f.block(d*(half-.013),0,z*.5,.013,.046,z,steel,43)
        f.block(d*(half+.065),-.009,.518,.026,.061,.992,vinyl,543)
      }
      f.block(0,.016,z,2*half+.116,.06,.073,teal,543)
      f.block(0,-.015,z-.021,2*half+.118,.049,.016,steel,43)
      const next=c.bands.find(q=>Math.abs((s<0?q.a:q.b)-t.y)<.1)
      if(!next)continue
      const word=next.type==='change'?'Changing rooms':next.type==='hall'?'Swimming hall':'Instruction bath'
      const sub=next.type==='hall'?'LOWER GALLERY':next.type==='nursery'?'LEARNERS ONLY':'THIS WAY'
      const sign=f.rel(0,-.009,z+.168)
      servicePlate(sign,1.281,word,sub)
    }
  }
}

function windowAssembly(g,b){
  const {c}=g,p=c.tunnel,{edge,inner,outer,dir:s,gz,zTop,A,B}=p
  const bed=c.basins[0],z=surface-bed.d
  const dry=[s,0,0],wet=[-s,0,0]
  const top=zTop-.113
  function masonry(a,e,h,H){
    if(e<=a||H<=h)return
    b.surface([inner,a,h],[inner,e,h],[inner,a,H],[inner,e,H],dry,790,porcelain,.297)
    g.api.face([edge,a,h],[0,e-a,0],[0,0,H-h],wet,22,.396)
  }
  let last=bed.a
  for(const [i,q] of c.glass.entries()){
    const {a,b:end,y,w,z:h,Z:k}=q
    masonry(last,a,z,top)
    masonry(a,end,z,h)
    masonry(a,end,k,top)
    for(const d of both){
      const U=d===-1?a:end,depth=d===-1?h:k
      b.surface([edge,U,h],[inner,U,h],[edge,U,k],[inner,U,k],[0,-d,0],790,soft,.424)
      b.surface([edge,a,depth],[inner,a,depth],[edge,end,depth],[inner,end,depth],[0,0,-d],790,soft,.383)
    }
    const base=b.frame(inner,y,(h+k)*.5,-s*PI/2)
    const tall=k-h
    function anchor(x,z){
      const n=6
      // Conical lock washer, unpainted hex head and flat crown. Sharing
      // the vertices along each ring keeps long lines of panes affordable.
      const turn=sin(43.1*x+71.61*z)
      const rings=[[.024,-.043,0,792,bitumen],[.0231,-.0465,.893,792,grout],
        [.0169,-.0465,0,792,bitumen],[.0169,-.0466,0,794,steel],[.0169,-.058,.936,794,steel],
        [.0141,-.06,.481,794,lime],[0,-.06,0,794,steel]]
      for(const [j,[radius,y,side,m,col]] of rings.entries())for(let i=0;i<=n;i++){
        const a=i*2*PI/n+turn,u=cos(a),v=sin(a)
        const k=base.vertex([x+radius*u,y,z+radius*v],[side*u,-Math.sqrt(1-side*side),side*v],m,i/n,j/6,col)
        if(j&&j!==3&&i)base.api.quad(k-n-2,k-n-1,k-1,k)
      }
    }
    // Cast-iron frame drilled for square-head anchors, tarred bedding
    // compound, protective bronze rebate and a second pressure seal.
    for(const d of both){
      const x=d*(w*.5+.047),z=d*(tall*.5+.045)
      base.block(x,-.011,0,.104,.026,tall+.211,grout,792)
      base.block(0,-.013,z,w+.023,.026,.102,grout,792)
      base.block(x,-.029,0,.091,.029,tall+.181,steel,793)
      base.block(0,-.029,z,w,.028,.091,steel,793)
      base.block(x-d*.047,.018,0,.02,.128,tall+.011,blue,792)
      base.block(0,.015,z-d*.047,w,.124,.021,blue,792)
      for(const i of [-1,0,1]){
        anchor(x,i*(tall*.5-.006))
        anchor(i*(w*.42),z)
      }
      const D=p.gutter-.073
      base.block(d*(w*.5-.018),D,0,.042,.054,tall,bitumen,792)
      base.block(0,D,d*(tall*.5-.016),w,.054,.041,bitumen,792)
      base.block(d*(w*.5-.041),D-.019,0,.009,.023,tall-.047,steel,793)
      base.block(0,D-.022,d*(tall*.5-.04),w-.055,.024,.01,steel,793)
    }
    // A real transparent face belongs to the water resolve. The bed,
    // brass key, ladder and aerial reflections stay continuous on it.
    g.api.face([q.x,a,h],[0,w,0],[0,0,tall],dry,24,1.29,[.32,.611,.671])
    base.block(0,-.082,-tall*.5-.095,w+.284,.204,.062,lime,790)
    base.block(0,-.183,-tall*.5-.102,w+.289,.012,.031,blue,792)
    // Only the depth engravings change from one window to the next.
    // The operator stays on a level gallery throughout.
    const extra=p.deep?.47*(p.heading===1?i:p.count-1-i):0
    const plate=min(w,.823)
    const scale=base.rel(0,-.194,-tall*.5-.213)
    for(const d of both){
      scale.block(d*plate*.419,.126,-.035,.037,.199,.063,blue,792)
      scale.block(d*plate*.419,.175,-.035,.067,.042,.127,steel,794)
    }
    servicePlate(scale,plate,(bed.d+extra).toFixed(1)+' m','BAY '+String(i+1).padStart(2,'0'),true)
    last=end
  }
  masonry(last,bed.b,z,top)
  // Top course continues to the soffit on the dry side only.
  b.surface([inner,A,top],[inner,B,top],[inner,A,zTop],[inner,B,zTop],dry,790,soft,.462)
  const slot=b.frame(inner+s*.006,(A+B)*.5,gz+.112,-s*PI/2)
  slot.panel(0,0,0,B-A,.191,blue,790,.601)
  // Heavy return on the back of the corridor. Bright apron above the
  // lamp, two water marks, cable trunking and a removable access panel.
  const rear=b.frame(outer,(A+B)*.5,gz,s*PI/2)
  rear.panel(0,0,(zTop-gz)*.5,B-A,zTop-gz,soft,790,.28)
  rear.panel(0,-.006,.115,B-A,.199,blue,790,.641)
  rear.panel(0,-.004,1.142,B-A,.101,blue,790,.488)
  rear.panel(0,-.005,1.214,B-A,.014,ochre,792,.78)
  rear.block(0,-.026,zTop-gz-.251,B-A,.058,.097,soft,792)
  for(const {x,y,z,live} of c.fluorescents){
    const f=b.frame(x,y,z,s*PI/2)
    f.block(0,.009,0,1.347,.103,.155,grout,792)
    f.block(0,-.051,0,1.287,.081,.127,bitumen,792)
    f.block(0,-.089,-.011,1.238,.066,.094,porcelain,795,0,live?[2.719,2.447,1.779]:[.091,.119,.108])
    for(const d of both){
      f.block(d*.615,-.082,0,.036,.101,.146,steel,793)
      f.block(d*.369,-.091,.005,.024,.088,.131,ink,793)
    }
  }
  for(const q of c.drains){
    const f=b.frame(q.x,q.y,q.z,s*PI/2)
    f.block(0,0,0,.638,.055,.35,grout,792)
    f.card(0,-.037,0,.582,.31,bitumen,792)
    for(let i=0;i<11;i++)f.block(0,-.041,.133-i*.027,.554,.044,.012,steel,793)
    for(const d of both)for(const v of both)f.disc(d*.303,-.029,v*.155,.008,steel,793,6)
  }
  for(const q of c.glass.filter(q=>q.slot%4===2)){
    const f=b.frame(outer-s*.006,q.y,gz,s*PI/2)
    f.block(0,-.004,.691,.702,.029,1.064,blue,792)
    f.block(0,-.017,.691,.668,.021,1.032,soft,791)
    for(const d of both)for(const j of both)f.disc(d*.298,-.03,.69+j*.48,.011,steel,793,6)
    servicePlate(f.rel(0,-.049,.704),.496,'PLANT','RETURN  '+(q.slot+2))
  }
  // Diffuse reflected cyan on the upper surface, darker at the skirting.
  const {l,r}=p
  const rim=q=>1-.34*exp(-16*min(q[0]-l,r-q[0]))-.17*exp(-6*abs(q[0]-inner))
  b.slab(p.x,(A+B)*.5,gz,p.gw,B-A,lime,790,.166,rim)
  b.slab(p.x,(A+B)*.5,zTop,p.gw,B-A,porcelain,791,.302,rim,down)
  for(const d of both){
    const x=p.x+d*(p.gw*.5-.186)
    b.slab(x,(A+B)*.5,gz+.004,.079,B-A,blue,790,.368)
    for(const i of [0,1]){
      const x=p.x+d*(p.gw*.5-.134-i*.119)
      b.rod([x,A,zTop-.123],[x,B,zTop-.123],i?.018:.032,i?grout:lime,792,9)
      for(let j=0;j<p.count;j+=2){
        const y=A+(j+.531)*p.pitch
        b.block(x,y,zTop-.053,.029,.034,.1,blue,793)
        b.rod([x,y-.018,zTop-.123],[x,y+.018,zTop-.123],i?.026:.039,steel,793,8)
      }
    }
  }
}

function steps(g,b){
  const c=g.c,p=c.tunnel,{inner,outer,dir:s,gz,zTop,gw,l,r,run,rise}=p
  const {teal,ink:navy}=g.palette
  const h=deck+.874
  for(const d of both){
    const start=d===1?p.a:p.b,end=d===1?p.A:p.B
    const y=k=>start+d*run*k
    const z=k=>deck-rise*k
    for(let i=0;i<p.steps;i++){
      const a=y(i),Y=y(i+1),top=z(i+.5)
      const glint=(i===0||i===p.steps-1)?ochre:blue
      b.slab(p.x,(a+Y)*.5,top,gw,run,porcelain,790,.291)
      b.slab(p.x,Y-.04*d,top+.0018,gw,.065,glint,790,.514)
      b.slab(p.x,Y-.008*d,top+.0023,gw,.012,grout,792,.573)
      b.surface([l,a,top],[r,a,top],[l,a,top+(i?rise:rise*.5)],[r,a,top+(i?rise:rise*.5)],
        [0,d,0],790,soft,.39)
      b.surface([l,Y-.003*d,top-.041],[r,Y-.003*d,top-.041],[l,Y-.003*d,top],[r,Y-.003*d,top],
        [0,d,0],790,glint,.428)
    }
    b.surface([l,end,gz],[r,end,gz],[l,end,gz+.51*rise],[r,end,gz+.51*rise],[0,d,0],790,soft,.32)
    b.surface([l,end,zTop],[r,end,zTop],[l,end,deck],[r,end,deck],[0,-d,0],790,lime,.351)
    for(const j of both){
      const x=j<0?l:r,Y0=min(start,end),Y1=max(start,end)
      const Y=Y1-Y0
      b.surface([x,Y0,gz],[x,Y1,gz],[x,Y0,deck],[x,Y1,deck],[-j,0,0],790,porcelain,.27)
      // Tiled upstand at both stairs. The rail below follows the pitch
      // for the full way down and returns to a closed elbow at each end.
      g.block(x+j*.094,(start+end)*.5,deck+.099,.191,Y,.198,teal,540)
      g.block(x+j*.094,(start+end)*.5,deck+.206,.207,Y+.046,.032,lime,540)
      const u=x-.111*j
      const rail=[[u,start-d*.189,h-.16]]
      // Both bends have the same radius. Their common tangent is the
      // measured pitch of this flight, which changes from visit to visit.
      const R=.1145,angle=PI*.5+Math.atan(rise/run)
      const upper=-.189+R*(1-cos(angle)),lower=.077+R*(1+cos(angle))
      const zEnd=h+gz-deck
      for(let i=0;i<=7;i++){
        const a=angle*i/7
        rail.push([u,start+d*(-.189+R*(1-cos(a))),h-upper*rise/run+R*(sin(a)-sin(angle))])
      }
      for(let i=0;i<=5;i++){
        const a=angle+(PI-angle)*i/5
        rail.push([u,end-d*(.077+R*(1+cos(a))),zEnd+lower*rise/run+R*(sin(a)-sin(angle))])
      }
      rail.push([u,end-d*.077,zEnd-.119])
      bathTube(b,rail,.022,white,793,14)
      const foot=start-d*.189
      b.rod([u,foot,deck],[u,foot,h-.159],.022,steel,793,10)
      b.rod([u,foot,deck],[u,foot,deck+.022],.048,lime,794,10)
      g.spot(u,foot,deck+.004,.154,.167)
      const tail=end-d*.077
      b.rod([u,tail,zEnd-.118],[x+j*.017,tail,zEnd-.118],.019,steel,793,9)
      b.rod([x-.017*j,tail,zEnd-.118],[x+.014*j,tail,zEnd-.118],.037,lime,794,9)
      for(let i=0;i<p.steps;i+=3){
        const a=y(i+.711),v=z(i+.711)+.84
        b.rod([x,a,v-.11],[u,a,v-.11],.014,steel,793,8)
        b.rod([u,a,v-.11],[u,a,v+.036],.013,steel,793,8)
        b.rod([x+.01*j,a,v-.11],[x-.025*j,a,v-.11],.039,lime,793,8)
      }
      // An upper parapet across the well prevents a return on the deck
      // from becoming a shortcut across empty space.
      const kx=x+.095*j,span=abs(end-start)
      for(let i=0;i<=4;i++){
        const a=start+d*(.092+(span-.184)*i/4)
        g.rod([kx,a,deck+.214],[kx,a,deck+1.014],.019,white,43,9)
        g.rod([kx,a,deck+.217],[kx,a,deck+.273],.041,steel,43,9)
      }
      for(const k of [.463,.722,1.014])g.rod([kx,start+.092*d,k+deck],[kx,end,k+deck],k>1?.028:.014,white,43,10)
      const bend=[]
      for(const s of both)for(let i=0;i<=6;i++){
        const a=(s===1?6-i:i)*PI/12
        bend.push([kx,start+d*(.092-.131*sin(a)),deck+(s===1?.594:.883)-s*.131*cos(a)])
      }
      bathTube(g,bend,.028,white,43,10)
    }
    const Y=end+d*.101
    for(const u of [l-.094,r+.094,p.x]){
      g.rod([u,Y,deck],[u,Y,deck+1.018],.02,white,43,8)
      g.rod([u,Y,deck],[u,Y,deck+.047],.043,steel,43,8)
    }
    for(const z of [.463,.722,1.014])g.rod([l-.12,Y,z+deck],[r+.12,Y,z+deck],.024,white,43,10)
    for(const u of [l-.094,r+.094])g.rod([u,Y,deck+1.014],[u,end,deck+1.014],.025,white,43,9)
  }
}

export function learnerShell(g){
  gateWorks(g)
  const lower=lowerField(g)
  windowAssembly(g,lower)
  steps(g,lower)
  bathFittings(g)
  teachingCourts(g)
}
