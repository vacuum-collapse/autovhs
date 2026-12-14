// Minute and duplicate. A ledger turns from folio 217 to folio 217.
// Six other documents share names, lot numbers and the two courts.
import {printUV} from './printing.js'
import {bureauLamp} from './banker.js'

const up=[0,0,1],front=[0,1,0],tau=Math.PI*2
const brass=[.524,.314,.111],old=[.254,.127,.039],bronze=[.328,.197,.068]
const walnut=[.23,.099,.042],mahogany=[.117,.044,.023],dark=[.054,.025,.014]
const baize=[.035,.112,.081],cordovan=[.162,.023,.013],sage=[.088,.162,.09]
const black=[.014,.011,.009],blue=[.016,.031,.083],ivory=[.86,.8,.69]
const linen=[.646,.594,.464],paper=[.824,.782,.696],ink=[.945,.941,.92]
const tint=(c,a)=>c.map(x=>a*x)
const unit=arr=>{const h=Math.hypot(...arr)||1;return arr.map(v=>v/h)}
const lerp=(a,b,u)=>a+(b-a)*u
const join=(p,q,t)=>p.map((x,i)=>lerp(x,q[i],t))

// Precompute atlas coordinates on the JS side, preserving offline packing.
// The outer edge moves twice the leaf width. An arc of constant length is
// integrated from the gutter to the fore-edge, with a different curvature
// along the head and the tail. A corner stirs before the leaf turns over.
const uv0=printUV('depot',0,0),uv1=printUV('depot',1,1)
export const folioVS=`
  if(kind==829){
    float age=encounter<0.?0.:encounter<100.?6.:encounter-100.;
    float u=mod(uv.x,2.),t=uv.y;
    float fold=step(1.5,mod(uv.x,4.));
    float side=1.-2.*fold;
    float q=.076*(t*t-.3);
    float time=age+q;
    float startle=.184*(smoothstep(.62,1.02,time)-.813*smoothstep(.95,1.19,time)
            -.187*smoothstep(1.17,1.47,time))*(.36+.98*t*t);
    float theta=3.14159265*smoothstep(1.17,2.48,time)+startle;
    float seat=max(0.,age-2.43);
    theta-=.041*max(0.,sin(18.14*seat))*exp(-9.84*seat)*smoothstep(2.43,2.51,age);
    float turn=max(.0,sin(theta));
    float wave=.77*turn*(.84+.16*cos(7.43*theta+3.09*t))-1.39*startle;
    if(uv.x<4.){
      float k=wave*u;
      float len=.28*u*(abs(k)>.0001?sin(k)/k:1.);
      float phi=theta+wave-k;
      float normal=phi-k;
      float flutter=turn*.011*sin(t*5.61+theta*6.28);
      vec3 tilt=vec3(-sin(normal),flutter,cos(normal));
      P.xz+=len*vec2(cos(phi),sin(phi))-vec2(.28*u,0.)+side*.00024*tilt.xz;
      N=normalize(side*tilt+(norm-vec3(0.,0.,1.))*(1.-turn));
      L*=(1.-.33*turn-.17*turn*u)*(.861+.139*abs(N.z));
    }else{
      // The passing sheet occludes the neighbouring leaf most near
      // the hinge, and for a moment shades one of the ruled columns.
      // Project from the banker's lamp, 611 mm to the left of the
      // fold. A large opal shade widens the shadow as the edge rises.
      float x=side*u*.28;
      float farEnd=.28*(.274*cos(theta)+.611*turn)/max(.036,.274-.28*turn);
      float blur=.009+.092*turn;
      float covered=smoothstep(min(0.,farEnd)-blur,min(0.,farEnd)+blur,x)
        *(1.-smoothstep(max(0.,farEnd)-blur,max(0.,farEnd)+blur,x));
      L*=1.-.49*covered-.21*turn*exp(-6.3*u);
    }
    uv=mix(vec2(${uv0.map(x=>x.toFixed(7)).join(',')}),vec2(${uv1.map(x=>x.toFixed(7)).join(',')}),vec2(.5+side*.5*u,t));
    kind=600;
  }`
function grid(o,U,V,put){
  for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
    const k=put(i/U,j/V,i,j)
    if(i&&j)o.quad(k-U-2,k-U-1,k-1,k)
  }
}
function print(o,key,pos,right,bottom,n,mat=600,gain=1,U=1,V=1){
  grid(o,U,V,(u,v)=>{
    const p=pos.map((x,i)=>x+u*right[i]+v*bottom[i])
    return o.put(p,n,ink,mat,gain,...printUV(key,u,v))
  })
}
export function archiveTab(o,n,x,d,z,w=.099,h=.04){
  print(o,'depot'+(n%6),[x-w*.5,d,z+h*.5],[w,0,0],[0,0,-h],front)
}
function top(o,key,x,d,z,w,h,gloss=600,gain=1){
  print(o,key,[x-w/2,d-h/2,z],[w,0,0],[0,h,0],up,gloss,gain)
}
function face(o,key,x,d,z,w,h,gloss=600,gain=1){
  print(o,key,[x-w/2,d,z+h/2],[w,0,0],[0,0,-h],front,gloss,gain)
}
function shadow(api,o,x,y,z,w,h,a=.48,feather=.043){
  api.face(o.at(x-w/2,y-h/2,z),o.rot([w,0,0]),o.rot([0,h,0]),up,15,20,
    [Math.min(.5,feather/w),Math.min(.5,feather/h),-a])
}
function swing(api,o,shop,x,y,a=0){
  const [u,d]=o.at(x,y,0),[nx,ny]=o.rot([Math.sin(a),Math.cos(a),0])
  return shop(api,u,d,nx,ny)
}
// Leather-covered boards over five sewn cords. Headbands turn under the
// pastedowns and the lower corners are starting to fan out of registration.
const spine=-.044,centre=.012
function register(api,o,moving){
  const d=centre,x=spine
  shadow(api,o,x+.013,d-.017,.7781,.649,.433,.617,.051)
  shadow(api,o,x,d,.7784,.612,.388,.701,.018)
  for(const s of [-1,1]){
    o.box(x+s*.146,d,.7805,.292,.36,.006,cordovan,149)
    o.box(x+s*.144,d,.7992,.278,.344,.0315,linen,143)
    o.box(x+s*.281,d,.799,.005,.341,.029,tint(linen,.88),143)
    for(const i of [0,1,2,3]){
      const z=.785+i*.008
      o.panel(x+.145*s,d+.1724+i*.0001,z,.273,.0015,tint(paper,.78+i*.069),143)
    }
    // Page edges under the lift of the sewn gutter. The head has a
    // narrower register offset than the tail of the block.
    for(const edge of [0,1])grid(o,moving?18:10,1,(u,v)=>{
      const h=.009-.007*Math.exp(-u*16)+.0018*Math.sin(u*4.9)
      return o.put([x+s*.28*u,d+.169*(2*edge-1),.8148+v*h],[0,edge?1:-1,0],linen,143,.62+.35*v,u,v)
    })
    grid(o,9,1,(v,t)=>{
      const h=.009+.0018*Math.sin(4.9)+.00028*Math.sin(v*7.9+3.1)
      return o.put([x+s*.28,d+(v-.5)*.338,.8148+t*h],[s,0,0],linen,143,.71+.246*t,v,t)
    })
    if(s>0)for(const j of [0,1,2,3,4]){
      const y=d-.143+j*.071
      o.bar([x-.002,y,.788],[x+.002,y,.788],.011,old,182)
    }
    // The flyleaf lifts, revealing exactly the same figures.
    const leaf=(surface,side)=>grid(o,moving?22:14,moving?10:4,(u,v)=>{
      const upper=surface<4
      const z=.824-.007*Math.exp(-u*16)+.0018*Math.sin(u*4.9)+.00028*Math.sin(v*7.9+u*3.1)
      const point=[x+side*u*.28,d+(v-.5)*.338,z+(upper?.00096:0)]
      const face=surface===2?-1:side
      const normal=unit([-face*(.4*Math.exp(-u*16)+.032*Math.cos(u*4.9)),.0,1])
      const ao=.992-.315*Math.exp(-u*14)-.026*Math.pow(u,4)
      if(!moving)return o.put(point,normal,ink,600,ao,...printUV('depot',.5+side*u*.5,v))
      // The reverse is lit at its destination, not at the initial
      // right-hand position. The clerk's lamp stands on the left.
      const base=surface===2?api.light(...o.at(x-u*.28,point[1],point[2]),o.rot(normal)):null
      return o.put(point,normal,ink,829,ao,surface+u,v,base)
    })
    leaf(s<0?6:4,s)
    if(moving)leaf(s<0?2:0,1)
  }
  for(const side of [-1,1]){
    const y=d+side*.173
    o.bar([x-.009,y,.815],[x+.009,y,.815],.0035,cordovan,149)
    for(let i=0;i<5;i++){
      const u=x-.007+i*.0034
      o.bar([u,y,.815],[u+.0016,y,.815],.0036,linen,143,5)
    }
  }
  // Fine satin reading ribbon hangs just over the edge of the volume.
  const path=[[.156,.811],[.175,.811],[.179,.801],[.182,.787],[.192,.779],[.209,.7782],[.248,.7782]]
  grid(o,1,path.length-1,(u,t,i,j)=>{
    const [y,z]=path[j]
    return o.put([x+.124+.012*u+.018*t*t,d+y,z],j===2?front:up,cordovan,149,.86,u,t)
  })
}


// Fold marks are part of the survey as well as a disturbance of its surface.
// Edges lift near corners where the sheets have spent time in a wire tray.
function sheet(api,o,key,z,w,h,bend=.002,mark=false){
  shadow(api,o,.001,-.003,z+.00027,w+.016,h+.02,.47,.014)
  const U=mark?7:4,V=mark?12:6
  const lift=(u,v)=>{
    const a=2*u-1,b=2*v-1,roll=Math.pow(a,6)+Math.pow(b,8)
    const crease=.28*(1-Math.abs(2*((3*v)%1)-1))
    return z+.00078+bend*(roll*(.61+.28*a+.16*b)+crease)
  }
  grid(o,U,V,(u,v)=>{
    const n=unit([(lift(u-.01,v)-lift(u+.01,v))/(w*.02),(lift(u,v-.01)-lift(u,v+.01))/(h*.02),1])
    return o.put([(u-.5)*w,(v-.5)*h,lift(u,v)],n,ink,600,.978,...printUV(key,u,v))
  })
  if(mark){
    const Y=-h*.5,X=-w*.36
    const clip=[[0,.021,.0017],[0,.004,.0013],[.001,-.001,.001],[.005,-.001,.001],[.006,.004,.0002],
      [.006,.024,.0001],[.005,.028,.0001],[-.001,.028,.0001],[-.003,.024,.0002],[-.003,.012,.0006]]
    for(let i=1;i<clip.length;i++){
      const point=([x,d,h])=>[X+x,Y+d,z+h+.0011]
      o.bar(point(clip[i-1]),point(clip[i]),.00058,brass,182,5)
    }
  }
}
function volumes(api,o,shop,c,p,r){
  const count=Math.floor(7.5*c.clutter)
  let z=.7775
  const tone=[cordovan,[.044,.076,.114],sage,[.264,.138,.046]]
  for(let i=0;i<count;i++){
    const x=.707+(r()-.5)*.027*c.disorder,d=-.043+(r()-.5)*.058*c.disorder
    const w=.239+r()*.024,h=.036+r()*.021,b=.331+r()*.024,s=(r()-.5)*.238*c.disorder
    const col=i===count-1?cordovan:tone[Math.floor(r()*tone.length)]
    const book=swing(api,o,shop,x,d,s)
    shadow(api,book,0,0,z+.00024,w+.031,b+.033,.41,.026)
    // The spine runs along the long edge of a real, closed binding.
    const u=-w*.5
    book.box(.004,0,z+h*.5,w-.019,b-.011,h-.008,linen,143)
    for(const k of [.002,h-.002])book.box(0,0,z+k,w,b,.004,col,149)
    book.box(u+.004,0,z+h*.5,.014,b,h,col,149)
    for(const edge of [0,1])book.panel(u+.012+edge*.004,b*.5+.0004,z+.002,.002,h-.004,old,182)
    grid(book,7,3,(v,t)=>{
      const a=(v-.5)*Math.PI
      const x=u-.0023-.0076*Math.cos(a)
      const n=unit([-Math.cos(a),0,Math.sin(a)])
      return book.put([x,(.5-t)*b,z+h*(.5+.499*Math.sin(a))],n,ink,601,.87,...printUV(i%2?'depotTable':'depotBound',t,1-v))
    })
    for(const sy of [-1,1])for(const offset of [.016,.032]){
      const d=(b*.5-offset)*sy
      book.bar([u-.006,d,z+.002],[u-.008,d,z+h-.002],.0024,bronze,182,6)
    }
    const card=i===count-1
    if(card)top(book,'volume',.001,0,z+h+.00046,w-.008,b-.006,601,1.08)
    if(i===1||i===4){
      book.box(.063,b*.5+.004,z+h*.66,.07,.043,.001,ivory,20)
      top(book,'depot'+(i+p.copy)%6,.063,b*.5+.004,z+h*.66+.00074,.067,.039)
    }
    z+=h
  }
  if(!count&&c.clutter>.025){
    const note=swing(api,o,shop,.586,.04,-.11*c.disorder)
    sheet(api,note,'lettre',.7775,.241,.124,.0013)
  }
}
function papers(api,o,shop,c,p,r){
  const slip=swing(api,o,shop,.39,.066,.059+(.18*r()-.09)*c.disorder)
  const level=.7775
  if(c.clutter>.214){
    slip.box(0,0,.7805,.209,.266,.006,linen,143)
    shadow(api,slip,0,-.004,.77794,.239,.293,.48,.024)
  }
  sheet(api,slip,'requisition',level+(c.clutter>.214?.006:0),.21,.268,.0028,true)
  const letter=swing(api,o,shop,.625,.245,.031+(.31*r()-.155)*c.disorder)
  if(c.clutter>.32)sheet(api,letter,'lettre',level,.229,.114,.0013)
  const memo=swing(api,o,shop,p.copy?.375:-.23,p.copy?.274:.266,.132+c.disorder*.076)
  sheet(api,memo,'fiche',level,.13,.084,.0019)
  if(c.clutter>.474){
    const file=swing(api,o,shop,.085,-.275,-.097*c.disorder)
    file.box(0,0,.78,.316,.172,.0049,[.437,.311,.152],144)
    shadow(api,file,0,0,.7781,.352,.19,.39,.027)
    top(file,'depot'+(p.copy?4:2),-.09,.019,.783,.116,.058)
    for(const u of [-.103,.103]){
      file.bar([u,-.086,.7829],[u,.086,.7829],.0016,linen,20,5)
      file.bar([u,.086,.7775],[u,.086,.7829],.0016,linen,20,5)
    }
  }
}
// Most of the clerk's apparatus sits just outside the pool of green glass.
// Its moulded desk stamp is stained where the felt pad has leaked.
function tools(api,o,shop,c,r){
  const kit=swing(api,o,shop,-.5,-.047,.062+c.disorder*jitter(r,.12))
  shadow(api,kit,0,0,.778,.218,.173,.43,.031)
  kit.box(0,0,.786,.179,.137,.017,mahogany,821)
  kit.box(0,0,.796,.169,.129,.004,bronze,182)
  kit.box(0,0,.799,.162,.126,.003,walnut,821)
  for(const s of [-1,1]){
    kit.bar([s*.079,-.055,.801],[s*.079,.054,.801],.0021,brass,182)
    kit.bar([-.079,s*.057,.801],[.079,s*.057,.801],.0021,brass,182)
  }
  const pad=swing(api,kit,shop,-.019,.011,-.042)
  pad.box(0,0,.806,.107,.068,.011,black,20)
  pad.box(0,0,.813,.108,.069,.004,[.248,.021,.02],20)
  top(pad,'tampon',0,0,.8154,.094,.058,601)
  const s=swing(api,o,shop,-.437,.109,-.27+c.disorder*jitter(r,.27))
  shadow(api,s,0,-.006,.77793,.094,.07,.48,.023)
  s.box(0,0,.7793,.056,.031,.0036,cordovan,20)
  s.box(0,0,.7827,.061,.035,.0035,black,149)
  s.box(0,0,.79,.063,.036,.012,walnut,821)
  s.box(0,0,.797,.061,.035,.003,mahogany,821)
  s.turn(0,0,.797,[[0,.013],[.003,.014],[.006,.012],[.009,.008],[.024,.006],[.038,.0095],
    [.049,.015],[.055,.016],[.061,.014],[.063,.01],[.064,.0001]],cordovan,821,14)
  s.turn(0,0,.85,[[.001,.0163],[.003,.0161]],brass,182,14)
  s.turn(0,0,.861,[[0,.009],[.001,.009],[.001,.0001]],ivory,20,12)
  s.word('17',0,.0184,.79,.007,ivory,.046)
  // Viscous blue ink, nib and threaded cap in a ribbed pressed glass stand.
  const well=swing(api,o,shop,-.623,-.144,.271)
  shadow(api,well,0,0,.778,.093,.092,.48,.022)
  well.turn(0,0,.7775,[[0,.026],[.004,.03],[.033,.031],[.037,.028],[.041,.019],[.046,.016]],blue,147,10)
  well.turn(0,0,.823,[[0,.018],[.002,.019],[.012,.019],[.014,.016],[.014,.0001]],black,20,22,11,.05)
  well.panel(0,.031,.785,.04,.021,blue,147)
  face(well,'plume',0,.0312,.796,.039,.02)
  // Carbon pencil, ink pencil and six-lobed propelling pencil.
  const pot=swing(api,o,shop,-.742,-.083,-.045)
  shadow(api,pot,0,-.008,.77798,.133,.136,.54,.041)
  pot.turn(0,0,.7775,[[0,.043],[.003,.047],[.012,.047],[.017,.041],[.092,.039],[.101,.043],
    [.103,.041],[.104,.036],[.097,.034],[.009,.037],[.009,.001]],old,182,16)
  pot.turn(0,0,.7775,[[.02,.042],[.021,.042],[.024,.041],[.09,.041],[.093,.041]],mahogany,821,16)
  const pens=[sage,[.799,.34,.024],cordovan,blue,black,mahogany]
  const n=3+Math.floor(c.clutter*4)
  for(let i=0;i<n;i++){
    const a=tau*(i/n+.017*r()),R=.018+r()*.007
    const u=R*Math.cos(a),d=R*Math.sin(a)
    const A=[u*.34,d*.34,.788],B=[u*1.83,d*1.83,.93+.053*r()]
    const J=join(A,B,.93),K=join(A,B,.96)
    pot.bar(A,J,.0047,pens[i%pens.length],i%3?20:821,6)
    pot.bar(J,K,.0049,brass,182,7)
    pot.bar(K,B,.0048,i%2?cordovan:ivory,20,7)
  }
  const pen=swing(api,o,shop,.037,.272,-.183+c.disorder*jitter(r,.242))
  shadow(api,pen,0,0,.77796,.17,.027,.41,.013)
  const shaft=(a,b,h,col,m=20)=>pen.bar([a,0,.784],[b,0,.784],h,col,m,9)
  shaft(-.071,-.009,.0065,blue)
  shaft(-.069,-.066,.0068,brass,182)
  shaft(-.014,-.01,.0068,brass,182)
  shaft(-.01,.043,.0056,blue)
  shaft(.042,.046,.0058,brass,182)
  shaft(.046,.065,.004,black)
  shaft(.065,.073,.0014,brass,182)
  pen.bar([-.067,-.004,.789],[-.027,-.004,.793],.0015,brass,182,6)
}
const jitter=(r,n)=>(r()-.5)*n*2


// One town plan is hung over the drawers, backed on linen and held in
// a pair of restraining rails. The cord terminates at a wall escutcheon.
export function deedPlan(o,p,c){
  if(p.side===1||c.clutter<.081)return
  const w=Math.min(1.412,p.w*.914),h=w/1.549,z=2.315,d=-.244
  const profile=[[0,0],[.008,.016,.92],[.019,.022,1.08],[.028,.018,.699],[.036,.022,1.04],[.044,.009,.82]]
  const W=w+.186,H=h+.19
  o.box(0,d-.031,z,W,H*.037,H,mahogany,821,.29)
  o.panel(0,d-.005,z-h*.5-.062,w+.12,h+.124,linen,144,.29)
  o.frame(0,d-.002,z-H*.5,W,H,profile,walnut,821)
  o.frame(0,d+.014,z-H*.5+.03,W-.06,H-.06,[[0,0],[.004,.003],[.008,.0005]],bronze,182)
  o.frame(0,d+.001,z-h*.5-.008,w+.016,h+.016,[[0,0],[.007,.003],[.009,-.002]],old,182)
  print(o,'cadastre',[-w*.5,d+.002,z+h*.5],[w,0,0],[0,0,-h],front,601,.961,5,4)
  const hook=z+H*.5+.169
  for(const s of [-1,1])o.bar([0,d-.043,hook],[s*.34*W,d-.049,z+H*.498],.0035,bronze,182)
  o.bar([0,d-.119,hook],[0,d-.033,hook],.011,old,182)
}
export function archiveWork(api,p,c,o,shop,r){
  bureauLamp(api,p.x-.655,p.y-.165,.7775,.076+c.disorder*.085)
  cord(api,o)
  volumes(api,o,shop,c,p,r)
  if(c.clutter>.12){
    register(api,o,!p.copy&&c.stops.some(q=>q.type==='folio'))
    papers(api,o,shop,c,p,r)
    tools(api,o,shop,c,r)
  }
}


// Arc evaluation for the rustle source and swept-mesh tests.
// age is local to the folio stop. Distances are measured from its spine.
export function folioArc(age,u=.79,t=.46){
  const step=(a,b,k)=>{const q=Math.min(1,Math.max(0,(k-a)/(b-a)));return q*q*(3-2*q)}
  const time=age+.076*(t*t-.3)
  const lift=.184*(step(.62,1.02,time)-.813*step(.95,1.19,time)-.187*step(1.17,1.47,time))*(.36+.98*t*t)
  const seat=Math.max(0,age-2.43)
  const angle=Math.PI*step(1.17,2.48,time)+lift-
    .041*Math.max(0,Math.sin(18.14*seat))*Math.exp(-9.84*seat)*step(2.43,2.51,age)
  const k=.77*Math.max(0,Math.sin(angle))*(.84+.16*Math.cos(7.43*angle+3.09*t))-1.39*lift
  const p=u*k,d=.28*u*(Math.abs(p)>.0001?Math.sin(p)/p:1),a=angle+k-p
  return [d*Math.cos(a),d*Math.sin(a),a-p]
}

// Ebonised flex disappears into an old brass cable eye. Both offices
// use the identical sweep, down to the little kick beside the cord lock.
function cord(api,o){
  const pt=[[-.655,.067,.7865],[-.655,.055,.784],[-.659,.038,.781],
    [-.667,.031,.7806],[-.688,.024,.7806],[-.727,.031,.7806],
    [-.765,.027,.7806],[-.801,.013,.78],[-.814,.012,.783],[-.824,.016,.785],[-.831,.018,.779]]
  for(let i=1;i<pt.length;i++){
    o.bar(pt[i-1],pt[i],.0032,black,20,6)
    if(i>2&&i<9)shadow(api,o,pt[i][0],pt[i][1],.77795,.059,.013,.226,.007)
  }
  o.turn(-.831,.018,.7775,[[0,.022],[.001,.023],[.002,.021],[.003,.014],[.002,.013]],bronze,182,14)
  o.turn(-.831,.018,.7776,[[.001,.014],[.001,.0001]],black,20,12)
}
