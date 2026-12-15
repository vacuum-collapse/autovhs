import {foliage,pottedPlant} from './plants.js'
import {domesticSeed} from './domestic.js'

const {PI,sin,cos,atan2,round,min,max,hypot}=Math
const TAU=2*PI,both=[-1,1]
const up=[0,0,1],front=[0,-1,0]
const verdi=[.103,.183,.148]
const notice=[.442,.047,.034]
const scale=(a,w)=>a.map(v=>w*v)

// The old bed shares the ground plane's polished reflection. All heights
// below are relative to the grout, including flex, loose change and lamp
// feet. Each branch occupies one radial sector of the distributor.
const enamel=[
  [.05,.152,.246],[.073,.161,.183],[.074,.12,.233],[.179,.227,.232]
]
const clamp=t=>max(0,min(1,t))

export function fountainHardware(c,profile){
  const r=domesticSeed(c.shopSeed^0x382a2)
  const {complexity,disorder,ornament}=profile
  const bays=complexity+r()*.265>.753?4:complexity>.254?3:2
  const heads=bays*(complexity<.652?2:3),lights=[]
  // A branch comes off halfway between two jets. Its lateral excursion
  // is less than the half-pitch, even in the four-light installation.
  const phase=c.sign*PI*.5+.193*(r()-.5)
  for(let i=0;i<bays;i++){
    const a=phase+TAU*i/bays,y=.97+.158*r()
    const tilt=.241+.304*r(),bow=(i%2?-1:1)*(.158+.103*disorder*r())
    const flex=[[0,.453,.062],[0,.538,.05],[bow*.23,.592,.013],
      [bow*.563,.619,.009],[bow*.92,.658,.009],[bow,.727,.009],
      [bow*.831,.785,.009],[bow*.416,(y+.753)*.5,.009],
      [.026,y-.091,.019],[.005,y-.062,.061],[0,y-.026,.078]]
    lights.push({a,y,bow,tilt,flex})
  }
  const drains=[]
  for(let i=0;i<(complexity>.464?2:1);i++){
    const a=phase+TAU*(i+.48)/bays
    drains.push({a,y:1.142+.181*r()})
  }
  const style=ornament<.127?0:ornament<.605?1:2
  const plate=.00164
  return {phase,heads,style,lights,drains,plate}
}
function clearance(x,y,hardware,rad){
  for(const {a,y:v,flex} of hardware.lights){
    const u=x*cos(a)-y*sin(a),d=x*sin(a)+y*cos(a)
    if(hypot(u,d-v)<.201+rad)return false
    for(let i=1;i<flex.length;i++){
      const [x0,y0]=flex[i-1],[x1,y1]=flex[i]
      const dx=x1-x0,dy=y1-y0
      const t=clamp(((u-x0)*dx+(d-y0)*dy)/(dx*dx+dy*dy))
      if(hypot(u-x0-t*dx,d-y0-t*dy)<.039+rad)return false
    }
  }
  for(const {a,y:v} of hardware.drains){
    if(hypot(x-v*sin(a),y-v*cos(a))<.192+rad)return false
  }
  return true
}
export function tossedChange(c,profile,hardware=fountainHardware(c,profile)){
  const r=domesticSeed(c.photoSeed),used=[]
  const R=(c.fountain.r-.266)*cos(PI/c.fountain.sides)
  for(let i=0;i<round(52*profile.clutter);i++){
    const a=TAU*r(),u=.583+(R-.641)*r(),x=sin(a)*u,y=-cos(a)*u
    const radius=.009+.005*r()
    if(!clearance(x,y,hardware,radius))continue
    if(used.some(q=>hypot(q.x-x,q.y-y)<radius+q.radius+.0016))continue
    used.push({x,y,radius,brass:r()<.637})
  }
  return used
}
// A shallow brass bowl projects between two separate cheeks. Rotate the
// bowl and glass about the same pair of trunnions, leaving the feet level.
function floodlight(g,d){
  const p=g.palette,r=g.rel(0,d.y),s=sin(d.tilt),c=cos(d.tilt)
  const L=r.lit([0,0,.127],up,p.white)
  const t=(x,y,z)=>[x,y*c-z*s,.093+y*s+z*c]
  const n=(x,y,z)=>[x,y*c-z*s,y*s+z*c]
  const shell=(profile,color,m,count=16)=>{
    for(let i=0;i<profile.length;i++){
      const [radius,h,light]=profile[i]
      const [a,b]=profile[max(0,i-1)], [u,v]=profile[min(i+1,profile.length-1)]
      const k=1/(hypot(a-u,b-v)||1)
      for(let j=0;j<=count;j++){
        const x=cos(TAU*j/count),y=sin(TAU*j/count)
        const N=n(x*(v-b)*k,y*(v-b)*k,(a-u)*k)
        const shade=light*(.696+.223*N[2]-.107*N[1])
        const id=r.vertex(t(x*radius,y*radius,h),N,m,j/count,i/(profile.length-1),color,1,
          [color[0]*L[0]*shade,color[1]*L[1]*shade,color[2]*L[2]*shade])
        if(i&&j)r.api.quad(id-count-2,id-count-1,id-1,id)
      }
    }
  }
  r.spot(0,0,.001,.551,.452)
  r.block(0,.01,.012,.302,.141,.024,verdi,330)
  for(const k of both){
    r.block(k*.112,.003,.065,.022,.104,.117,p.zinc,330)
    r.rod([k*.093,0,.093],[k*.134,0,.093],.017,p.brass,330,6)
    r.lathe(k*.138,.032,.024,[[.008,0],[.008,.009],[0,.009]],p.brass,330,6)
  }
  shell([[.024,-.057,.51],[.072,-.051,.72],[.091,-.021,.9],[.094,.023,1],[.105,.056,1]],verdi,330)
  shell([[.107,.046,.68],[.117,.05,.97],[.119,.061,1],[.112,.067,1.12],[.095,.068,1.08],[.09,.063,.76]],p.stainless,330)
  shell([[.093,.062,.56],[.082,.064,1.03],[.035,.066,1],[.026,.067,1.3],[0,.067,1.56]],p.navy,32)
  for(let i=0;i<6;i++){
    const x=.103*cos(TAU*i/6),y=.103*sin(TAU*i/6)
    r.rod(t(x,y,.067),t(x,y,.072),.007,p.bronze,330,6)
  }
}
function lead(g,d){
  const p=g.palette,flex=d.flex,path=[flex[0]]
  for(let i=0;i<flex.length-1;i++){
    const a=flex[max(0,i-1)],b=flex[i],u=flex[i+1],v=flex[min(i+2,flex.length-1)]
    for(let j=1;j<=3;j++){
      const t=j/3
      const q=b.map((x,k)=>x+.5*t*(u[k]-a[k]+t*(2*a[k]-5*x+4*u[k]-v[k]+t*(3*(x-u[k])+v[k]-a[k]))))
      q[2]=max(.009,q[2])
      path.push(q)
    }
  }
  g.rod([0,.447,.062],[0,.523,.056],.022,p.bronze,330,8)
  g.rod([0,.483,.06],[0,.503,.058],.027,p.brass,330,6)
  g.pipe(path,.009,p.rubber,331,5)
  g.rod([0,d.y-.079,.049],[0,d.y-.027,.075],.014,p.zinc,330,6)
  // Contact follows the loop even if the free end bows the other way.
  for(let j=3;j<path.length-3;j+=2){
    const [x,y,z]=path[j]
    if(z<.018)g.spot(x,y,.00076,.095,.114)
  }
}
function drain(g){
  const p=g.palette
  g.spot(0,0,.0007,.416,.453)
  g.block(0,0,.003,.257,.25,.006,p.zinc,330)
  g.rect(0,0,.0068,.218,.204,p.ink)
  for(let i=0;i<10;i++)g.rect(0,(i-4.5)*.021,.008,.221,.009,p.stainless,330)
  g.rect(0,0,.0088,.014,.219,p.zinc,330)
  for(const k of both)g.lathe(k*.117,0,.006,[[.005,0],[.005,.003],[0,.003]],p.bronze,330,6)
}
function manifold(g,h){
  const p=g.palette
  g.spot(0,0,.00093,1.439,1.439)
  g.lathe(0,0,0,[[.405,0,.38],[.406,.031],[.389,.044],[.333,.046],
    [.304,.137],[.331,.144],[.339,.17],[.324,.182],[.12,.185]],verdi,330,24)
  g.lathe(0,0,0,[[.301,.182],[.297,.194],[.278,.198],[.271,.192]],p.brass,330,24)
  g.lathe(0,0,0,[[.188,.184],[.19,.21],[.18,.222],[.127,.227],[.122,.317],
    [.099,.36],[.097,.403],[.113,.414],[.113,.455],[.092,.46],[.089,.42]],p.bronze,330,18)
  g.lathe(0,0,0,[[.131,.267],[.132,.291],[.129,.299],[.098,.305]],p.brass,330,8)
  g.lathe(0,0,0,[[.09,.422],[0,.421]],p.iron,20,16)
  const ring=[]
  for(let i=0;i<=36;i++){
    const a=TAU*i/36
    ring.push([.454*sin(a),.454*cos(a),.067])
  }
  g.pipe(ring,.024,verdi,330,7)
  const a=TAU/h.heads
  for(let i=0;i<h.heads;i++){
    const q=g.rel(0,0,0,h.phase+(i+.5)*a)
    q.lathe(0,.231,.181,[[.021,0],[.02,.022],[0,.024]],p.zinc,330,6)
    q.rod([0,.326,.081],[0,.454,.073],.022,verdi,330,7)
    q.lathe(0,.454,0,[[.046,0],[.046,.029],[.031,.04],[.03,.115],[.042,.125],[.042,.143],[.024,.149]],p.bronze,330,8)
    q.rod([0,.454,.144],[0,.401,.221],.021,p.brass,330,7)
    q.rod([0,.409,.205],[0,.395,.224],.028,p.bronze,330,6)
    q.rod([0,.397,.222],[0,.388,.236],.014,p.zinc,330,7)
  }
}

function basin(g){
  const c=g.c,p=g.palette,f=c.fountain
  const h=fountainHardware(c,g.profile)
  const q=g.frame(f.x,f.y,0,0),n=f.sides,R=f.r,w=R*cos(PI/n),floor=h.plate
  const wet=scale(enamel[c.styleIndex],1.186-.363*g.profile.wear)
  const cap=[p.pier,p.granite,p.slate,p.pier][c.styleIndex]
  const angle=PI/n,half=R*sin(angle)
  for(let i=0;i<n;i++){
    const a=TAU*i/n
    const point=(k,d,z)=>{
      const t=a+k*angle
      return [(R-d)*sin(t),-(R-d)*cos(t),z]
    }
    const N=[sin(a),-cos(a),0]
    const strip=(d,z,D,Z,color,m,oc=null)=>{
      const dz=Z-z,dr=D-d,k=1/hypot(dz,dr)
      const normal=[N[0]*dz*k,N[1]*dz*k,dr*k]
      const uv=m===322?(_,u,v)=>[u+2,v]:null
      q.surface(point(-1,d,z),point(1,d,z),point(-1,D,Z),point(1,D,Z),normal,m,color,.58,oc,uv)
    }
    strip(.027,.001,.027,.059,p.slate,322,(_,u,v)=>.577+.423*v)
    strip(.027,.059,.009,.071,p.bronze,330)
    strip(.009,.071,.009,.092,p.paint,322)
    strip(.009,.092,.012,.097,p.pier,322)
    strip(.012,.097,.012,.289,p.granite,322,(_,u,v)=>.866+.134*v)
    strip(.012,.289,.011,.303,p.pier,322)
    strip(.011,.303,.011,.356,verdi,327)
    strip(.011,.356,.011,.373,p.bronze,330)
    // Slabs abut at a mitre. Run the chamfer around the inside too,
    // with an undercut shadow beneath the polished roll.
    strip(.011,.373,-.018,.373,p.granite,322)
    strip(-.018,.373,-.034,.389,cap,322)
    strip(-.034,.389,-.034,.423,cap,322)
    strip(-.034,.423,-.03,.435,cap,322)
    strip(-.03,.435,-.016,.445,cap,322)
    strip(-.016,.445,.229,.447,cap,322)
    strip(.229,.447,.248,.439,cap,322)
    strip(.248,.439,.257,.422,cap,322)
    strip(.257,.422,.257,.391,cap,322)
    strip(.257,.391,.245,.377,cap,322)
    strip(.245,.377,.228,.377,p.granite,322)
    strip(.228,.377,.228,floor,wet,327,(_,u,v)=>.66+.431*Math.sin(PI*v))
    const A=point(-1,.227,floor),B=point(1,.227,floor)
    const floorUV=([x,y])=>[x+8*h.style,y]
    const floorAO=(_,u,v)=>(.449+.551*clamp(v*4.77))*(1-.419*clamp((v-.576)*4.036))
    q.surface(A,B,[0,0,floor],[0,0,floor],up,327,wet,.267,floorAO,floorUV)
    const local=q.rel(w*sin(a),-w*cos(a),0,-a)
    const pieces=half>.732?3:2
    for(let j=1;j<pieces;j++){
      const x=half*(2*j/pieces-1)
      local.card(x,.009,.194,.005,.187,scale(p.border,.467))
    }
    if(h.style){
      const inlays=h.style===2?5:3
      for(let j=0;j<inlays;j++){
        const x=half*(2*(j+.5)/inlays-1)
        local.card(x,.008,.329,.052,.051,p.ivory,322)
      }
    }
  }
  const b=q.rel(0,0,floor)
  manifold(b,h)
  for(const d of h.lights){
    const u=b.rel(0,0,0,d.a)
    floodlight(u,d)
    lead(u,d)
  }
  for(const d of h.drains)drain(b.rel(0,0,0,d.a).rel(0,d.y))
  for(const {x,y,radius,brass} of tossedChange(c,g.profile,h)){
    b.lathe(x,y,.0007,[[radius,0],[radius,.002],[0,.002]],brass?p.brass:p.stainless,330,7)
  }
  const sign=q.rel(0,-w+.097,.447)
  for(const k of both){
    sign.lathe(k*.17,0,-.001,[[.031,0],[.031,.006],[.013,.011]],p.bronze,330,9)
    sign.rod([k*.17,0,0],[k*.17,0,.324],.01,p.zinc,330,6)
  }
  sign.block(0,.001,.205,.495,.026,.284,p.zinc,330,.007)
  sign.card(0,-.014,.205,.474,.261,notice,20)
  sign.label('PLEASE',0,-.017,.271,.039,p.paper,.425,{tracking:.119})
  sign.label('KEEP OUT OF',0,-.017,.205,.037,p.paper,.422)
  sign.label('THE FOUNTAIN',0,-.017,.137,.037,p.paper,.432)
  for(const k of both)for(const d of both)sign.screw(k*.219,-.0146,.205+d*.111,.004)
}

function oakBed(g,length,count,seed,seats=true){
  const p=g.palette,r=domesticSeed(seed)
  const plants=max(1,round(count*(.552+.461*g.profile.density)))
  const w=.664
  const depth=.547
  g.spot(0,0,.005,length*1.418,w*2.174)
  g.block(0,0,.054,length-.106,w-.07,.108,p.slate,322)
  g.block(0,0,.237,length,w,.326,p.granite,322)
  g.block(0,0,.429,length+.034,w+.034,.058,p.pier,322)
  g.rect(0,0,.46,length-.114,depth,[.094,.064,.029],20)
  for(const k of both){
    g.block(0,k*(w*.5-.022),.474,length+.043,.076,.05,p.pier,322)
    g.block(k*(length*.5-.019),0,.473,.078,depth,.052,p.pier,322)
  }
  for(let j=0;j<plants;j++){
    const x=(j+.5-plants*.5)*(length-.12)/plants,y=.092*(r()-.5)
    foliage(g.api,...g.p(x,y,.462),{kind:j%3?'cane':'calathea',detail:0,seed:seed+713*j,
      spread:.573+.121*r(),height:.353+.273*r(),occlusion:.364})
  }
  if(!seats)return
  const n=length>3.1?3:2
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*(length-.448)/(n-1)
    g.block(x,-.503,.334,.057,.454,.102,p.paint,20)
    g.block(x,-.692,.189,.058,.062,.371,p.zinc,330)
    g.block(x,-.692,.026,.096,.117,.052,p.iron,331)
  }
  for(let i=0;i<6;i++){
    const y=-w*.5-.048-i*.072
    g.block(0,y,.416,length-.019,.065,.052,p.oak,333,.007)
    for(const k of both)g.lathe(k*(length*.5-.224),y,.443,[[.006,0],[0,.001]],p.zinc,330,6)
  }
}
function planting(g){
  const c=g.c,X=c.centerX,k=c.sign,W=c.voidWidth
  if(g.profile.density<.074)return
  const move=c.wing&&Math.abs(c.fountain.x-X)+c.fountain.r>W-.777
  oakBed(g.frame(X-k*(W+(move?2.179:.073)),12.898,0,-k*PI*.5),3.621,7,c.shopSeed)
  oakBed(g.frame(X+k*(W+.51),c.outEnd-.429,0,k*PI*.5),2.621,5,c.shopSeed+398)
  if(g.profile.density>.47){
    for(const s of both){
      oakBed(g.frame(X+s*(W+.746),s>0?14.512:46.525,c.upper,s*PI*.5),3.116,5,c.shopSeed+192*s,false)
    }
  }
  const palm=(x,y,j)=>pottedPlant(g.api,x,y,0,{kind:'palm',seed:c.shopSeed+j*2337,scale:.993+.087*j,detail:j===1?1:0,occlusion:.391})
  palm(X-k*(W+.081),15.387,0)
  palm(c.last.x+(c.lastSide??k)*1.378,c.last.y-.197,1)
  if(g.profile.density>.641)palm(X-k*(W+.436),c.inEnd-2.484,2)
}

// A double-width rolled bezel closes over the glass. The rear box has a
// separate pressed-steel back and two straps down to the directory sign.
function dial(g,r,m,paint){
  const p=g.palette,n=40
  const rim=[[r-.021,.127,p.zinc],[r-.009,.115,p.iron],[r,.11,paint],
    [r,-.017,paint],[r-.004,-.043,paint],[r-.011,-.051,p.nickel],
    [r-.023,-.053,paint],[r-.033,-.049,p.bronze],[r-.037,-.044,p.iron],[r-.037,-.015,p.iron]]
  g.disc(0,.128,0,r-.02,p.paint,20,n)
  g.disc(0,-.015,0,r-.035,p.ivory,20,n)
  for(let i=1;i<rim.length;i++){
    const [R,Y,color]=rim[i-1],[S,Z]=rim[i]
    const q=1/hypot(R-S,Y-Z)
    for(let j=0;j<=n;j++){
      const a=TAU*j/n,u=sin(a),v=cos(a)
      const N=[u*(Y-Z)*q,(S-R)*q,v*(Y-Z)*q]
      g.vertex([u*R,Y,v*R],N,m,j/n,0,color)
      const k=g.vertex([u*S,Z,v*S],N,m,j/n,1,color)
      if(j)g.api.quad(k-3,k-2,k-1,k)
    }
  }
  for(let i=0;i<=n;i++){
    const a=TAU*i/n
    const u=sin(a),v=cos(a)
    g.vertex([u*(r-.034),-.047,v*(r-.034)],front,71,.5+.5*u,.5+.5*v,p.white,1,p.white)
    const k=g.vertex([0,-.047,0],front,71,.5,.5,p.white,1,p.white)
    if(i)g.api.decal(k-3,k-2,k-1,k)
  }
  for(const k of both)for(const h of both)g.screw(k*.249,-.054,h*.249,.006)
}

// Each stamped hand rotates on a separate depth plane, including a
// one-second escapement. UV stores its signed distance from the pivot.
function clock(g){
  const p=g.palette
  dial(g,.372,330,g.c.desk.finish>.436?p.bronze:p.iron)

  for(let j=0;j<60;j++){
    const a=TAU*j/60,s=sin(a),v=cos(a)
    const d=j%5?.016:.04
    g.rod([s*.321,-.018,v*.321],[s*(.321-d),-.018,v*(.321-d)],j%5?.0019:.0043,p.ink,20,4)
  }
  for(const j of [3,6,9,12]){
    const a=TAU*j/12
    g.label(String(j),.25*sin(a),-.021,.25*cos(a),.059,p.ink,.117,{font:'regular'})
  }
  g.label('QUARTZ',0,-.021,.151,.02,p.iron,.213,{font:'regular',tracking:.23})
  const hand=(index,a,x,y,w,color)=>{
    const u=sin(a),v=cos(a)
    const encoded=index===2&&g.profile.weirdness>.683?-index:index
    let id
    for(const d of [x,y])for(const k of both){
      const X=d*u+k*v*w,Z=d*v-k*u*w
      id=g.vertex([X,-.024-index*.006,Z],front,332,X,Z+3*encoded,color)
    }
    g.api.quad(id-3,id-2,id-1,id)
  }
  const seconds=(g.c.photoSeed>>>11)%60,minute=16+seconds/60,hour=5+minute/60
  hand(0,TAU*hour/12,-.036,.203,.013,p.ink)
  hand(1,TAU*minute/60,-.046,.278,.008,p.ink)
  hand(2,TAU*seconds/60,-.059,.305,.003,notice)
  g.disc(0,-.043,0,.019,p.brass,330,13)
}
function kiosk(g){
  const c=g.c,p=g.palette,desk=c.desk
  const q=g.frame(desk.x,desk.y,0,desk.a)
  const w=1.744,d=1.122,bevel=.629
  function corners(h,z){
    const W=w-h,D=d-h,B=bevel-.5857864*h
    return [[-W+B,-D,z],[W-B,-D,z],[W,-D+B,z],[W,D-B,z],[W-B,D,z],[-W+B,D,z],[-W,D-B,z],[-W,-D+B,z]]
  }
  const bands=[
    [.096,.004,p.slate,322],[.096,.128,p.iron,20],[.018,.153,p.oak,333],
    [.018,.212,p.paint,20],[.027,.245,p.pier,322],[.027,.788,p.paint,20],
    [.011,.814,p.granite,322],[.011,.902,p.bronze,330],[-.062,.902,p.oak,333],
    [-.078,.914,p.cherry,333],[-.078,.976,p.oak,333],[-.053,.994,p.pier,322],
    [.421,.994,p.cherry,333],[.438,.97,p.walnut,333],[.438,.93,p.paint,20],
    [.301,.902,p.slate,322],[.301,.744,p.granite,322],[.631,.744,p.cherry,333],
    [.64,.702,p.paint,20],[.618,.139,p.slate,322],[.618,.014,p.ink,20]
  ]
  const sections=bands.map(a=>corners(a[0],a[1]))
  const edge=(i,h)=>sections[h][i%8]
  for(let i=0;i<8;i++){
    if(i===4)continue
    const a=edge(i,0),b=edge(i+1,0),dx=b[0]-a[0],dy=b[1]-a[1],L=hypot(dx,dy)
    for(let k=0;k<bands.length-1;k++){
      const [inset,z,color,m]=bands[k],next=bands[k+1]
      const u=next[0]-inset,v=next[1]-z,f=1/hypot(u,v)
      const normal=[dy/L*v*f,-dx/L*v*f,u*f]
      q.surface(edge(i,k),edge(i+1,k),edge(i,k+1),edge(i+1,k+1),normal,m,color,.5)
    }
  }
  q.spot(0,0,.005,4.89,3.54)
  for(const k of both){
    q.rod([k*1.18,.084,.749],[k*1.18,.084,2.073],.039,p.zinc,330,10)
    q.lathe(k*1.18,.084,.727,[[.082,0],[.082,.041],[.049,.057]],p.bronze,330,10)
    q.rod([k*.156,.059,2.119],[k*.156,.059,2.499],.022,p.bronze,330,7)
  }
  q.block(0,.088,1.976,2.654,.238,.354,p.bronze,330,.016)
  q.card(0,-.035,1.976,2.582,.311,p.paint,20)
  q.label('INFORMATION',.141,-.043,1.976,.139,p.ivory,2.022,{tracking:.148})
  q.disc(-1.063,-.042,1.976,.125,p.ivory,20,20)
  q.label('i',-1.063,-.046,1.97,.167,p.paint,.079,{font:'serif'})
  clock(q.rel(0,.022,2.565))
  // A directory and a few folded pamphlets survive the unattended desk.
  const box=q.rel(.74,-.994,.995,-.091)
  box.block(0,.04,.214,.436,.089,.42,p.zinc,330)
  box.card(0,-.008,.218,.407,.39,p.ivory,20)
  box.label(c.house,0,-.011,.373,.027,p.paint,.368,{font:'serif'})
  for(let i=0;i<5;i++){
    const z=.31-i*.059
    box.card(-.149,-.011,z,.047,.041,i%2?p.paint:p.border,20)
    box.label(['Shops','Car park','Food court','Toilets','Lifts'][i],.013,-.012,z,.022,p.ink,.222)
    box.label(i%2?'→':'←',.158,-.012,z,.024,p.ink,.046)
  }
  const r=domesticSeed(c.photoSeed+99)
  for(let i=0;i<3+round(9*g.profile.clutter);i++){
    const q1=q.rel(-.527+.227*r(),-.904+.056*r(),.996+i*.0022,(r()-.5)*g.profile.disorder)
    q1.block(0,0,.00081,.112,.209,.0019,p.paper,20)
    q1.rect(0,.053,.0019,.104,.075,i%2?p.evergreen:p.border,20)
  }
}

export function mallCourt(g){
  basin(g)
  planting(g)
  kiosk(g)
}
