import {glyphSheet} from './glyphs.js'
import {furnishingTools,nearbyFurniture} from './joinery.js'
// The first red chair keeps its original stance, pad silhouette and
// two covered buttons. Later buildings draw from several period frames.
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],back=[0,-1,0],down=[0,0,-1]
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const scale=(a,s)=>[a[0]*s,a[1]*s,a[2]*s]
const unit=a=>scale(a,1/Math.hypot(...a))
const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
const sq=x=>x*x
const {sin,cos,abs,exp}=Math
const black=[.023,.022,.021],graphite=[.052,.049,.043],chrome=[.71,.692,.631]
const steel=[.274,.253,.215],birch=[.242,.119,.047],cherry=[.146,.053,.025]
const oak=[.287,.171,.089],hunter=[.029,.064,.043],brass=[.64,.426,.146]
const red=[.378,.0211,.0136],umber=[.131,.046,.023],midnight=[.036,.068,.096]
const upholstery=[[.097,.21,.115],[.122,.151,.208],[.304,.174,.059],[.187,.093,.037],
  [.259,.095,.082],[.194,.071,.037],[.045,.047,.044],[.229,.234,.23],[.052,.089,.092]]
const seedPhase=(p,q)=>13.17*p.x+28.61*p.y+(q.seed||0)*.000067

export function chairDesign(room,p){
  const q=p.variant||{},classic=room.id===0
  const phase=classic?1.55:seedPhase(p,q)
  const style=classic?0:q.style??(.5+.49*sin(phase))
  const family=style<.32?'stack':style<.523?'sled':style<.752?'swivel':
    style<.921?'shell':'spindle'
  const worn=room.profile?.wear??.39
  const age=classic?.5:q.age??room.profile?.age??.45
  const near=classic||nearbyFurniture(room,p)
  const detail=classic?2:near?1:0
  const textile=upholstery[style<.37?0:style<.415?1:style<.46?2:style<.488?3:
    style<.523?4:style<.648?5:style<.69?6:style<.735?7:8]
  const vinyl=family==='stack'||(family==='swivel'&&style<.608)
  const cloth=family==='stack'?(style<.173?red:style<.253?umber:midnight):
    family==='shell'?(style<.831?[.11,.092,.068]:[.028,.051,.041]):
    family==='spindle'?(style>.96?hunter:oak):vinyl?[.071,.058,.042]:textile
  const tuft=family==='sled'||family==='stack'
  const pad=family!=='shell'&&family!=='spindle'
  return {phase,family,style,detail,age,worn,vinyl,cloth,tuft,pad,
    width:classic?1:.7+.3*(q.width??1),
    half:classic?.139:.123+.035*(.5+.5*cos(phase*.79))}
}

// The foam and the board share a curved perimeter. A user compresses
// the face of the pad without flattening the glued plywood below.
function cushion(o,d,backrest){
  const {detail,phase,cloth,tuft,vinyl,age,worn,family,pad}=d
  const tall=family==='swivel',shell=family==='shell',wood=family==='spindle'
  const nx=[10,14,24][detail],ny=(backrest?[8,10,16]:[8,12,16])[detail]
  const width=(backrest?.237:.238)*d.width*(tall?.95:shell?.933:1)
  const length=backrest?d.half*(tall?1.13:shell?.84:1):.213
  const along=backrest?Y:Z
  const lining=family==='stack'?scale(birch,.72):family==='sled'?[.429,.416,.349]:
    shell?cloth:wood?scale(cloth,.824):graphite
  const inner=family==='stack'||wood?516:519
  const cover=pad?(vinyl?510:512)+Number(backrest):shell?519:516
  const lift=backrest?.762+(tall?.041:shell?-.029:0):.438
  const dye=scale(cloth,1+.091*sin(phase))
  function shape(u,v){
    const U=abs(u),V=abs(v)
    if(wood){
      const x=u*width*(.996+.139*v-.084*v*v-.117*V**6)
      const y=v*length*(1-(.24-.066*v)*U**6)
      return [x,y+.006,.452+.011*u*u-.011*v-.002*v*v
        -.014*exp(-5*sq(u)-4*sq(v+.21))-.012*Math.max(0,v)**7]
    }
    const x=u*width*(1-(backrest?.037:.043)*v*v-(backrest?.052:.021)*V**9+(backrest?.025:.048)*v)
    const y=v*length*(1-(backrest?.16:.077)*U**8)
    if(backrest)return [x,-.237-.159*y+(shell?.061:.046)*u*u,lift+y-.009*u*u]
    return [x,y+.006,lift+.016*u*u-.009*v-.005*v*v-(shell?.016:.002)*Math.max(0,v)**7]
  }
  const pull=backrest&&tuft
  const serial=pad&&detail!==2?Math.floor(6*(.5+.49999*sin(phase*1.94))):0
  const cx=(pull?2:0)+(serial%2)*4,cy=2*Math.floor(serial/2)
  function skin(u,v){
    if(!pad)return shape(u,v)
    const U=abs(u),V=abs(v),full=(1-U**9)*(1-V**8)
    const squeeze=backrest?exp(-6*sq(u)-6*sq(v+.21)):exp(-4*sq(u-.092)-4.5*sq(v+.24))
    const dart=pull?exp(-59*sq(U-.425)-31*sq(v-.035)):0
    const wrinkle=sin(31*v-11*u+phase)+.46*sin(17*u+13*v)
    let h=.009+(backrest?.029:.044)*full-(backrest?.009:.019)*(.47+.57*age+.46*worn)*squeeze
    h-=.015*dart
    h+=(.38+1.23*worn)*(.0024*wrinkle*exp(-55*sq(U-.79))
      +.0021*sin(36*u-6*v+phase)*exp(-47*sq(V-.77)))
    h+=.0016*sin(8*u-6*v+phase)+.0011*cos(7*u+10*v)
    return add(shape(u,v),scale(along,h))
  }
  // Sample more densely at the corners. The skin, piping and backer
  // meet on the same perimeter even on distant chairs.
  const contour=[],ease=detail===2?.067:.263
  function axis(i,n){
    const t=2*i/n-1
    return t*(1+ease*(1-t*t))
  }
  for(let i=0;i<nx;i++)contour.push([axis(i,nx),-1])
  for(let j=0;j<ny;j++)contour.push([1,axis(j,ny)])
  for(let i=0;i<nx;i++)contour.push([axis(nx-i,nx),1])
  for(let j=0;j<ny;j++)contour.push([-1,axis(ny-j,ny)])
  const thickness=shell?.0065:wood?.034:.03
  const join=shell?.981:wood?.942:.953
  const bottom=(u,v)=>add(shape(u*join,v*join),scale(along,-thickness))
  const grid=[]
  for(let j=0;j<=ny;j++)grid.push(Array.from({length:nx+1},(_,i)=>skin(axis(i,nx),axis(j,ny))))
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const dx=sub(grid[j][Math.min(i+1,nx)],grid[j][Math.max(i-1,0)])
    const dy=sub(grid[Math.min(j+1,ny)][i],grid[Math.max(j-1,0)][i])
    const n=scale(unit(cross(dx,dy)),backrest?-1:1)
    const shadow=backrest?.64+.198*n[2]+.16*(j/ny):.71+.107*n[2]+.139*(j/ny)
    const u=.5+.5*axis(i,nx),v=.5+.5*axis(j,ny)
    const id=o.put(grid[j][i],n,cover,dye,u+cx,v+cy,shadow)
    if(i&&j)o.quad(id-nx-2,id-nx-1,id-1,id)
  }
  const seam=[]
  const n=contour.length
  for(let i=0;i<=n;i++){
    const [u,v]=contour[i%n],offset=(d,h)=>add(shape(u*d,v*d),scale(along,h))
    const normal=k=>unit(backrest?[u**7,k,v**7]:[u**7,v**7,k])
    const border=skin(u,v)
    const lip=offset(1.007,-.0018),fold=offset(.981,pad?-.0168:-.0019)
    const apron=offset(.966,pad?-.0198:-.0034),base=bottom(u,v)
    const edge=.691+.112*(backrest?v:u*.27)
    if(pad){
      seam.push(lip)
      const a=o.put(border,normal(.39),cover,dye,u*.5+.5+cx,v*.5+.5+cy,edge)
      const b=o.put(lip,normal(.01),cover,dye,u*.5+.5+cx,v*.5+.5+cy,edge*.73)
      o.put(fold,normal(-.57),cover,dye,u*.5+.5+cx,v*.5+.5+cy,edge*.38)
      if(i){
        o.quad(a-6,b-6,a,b)
        o.quad(b-6,b-5,b,b+1)
      }
    }
    if(wood){
      const a=o.put(border,normal(.874),inner,lining,i/n,0,.94)
      o.put(offset(1.015,-.007),normal(.05),inner,lining,i/n,.173,.89)
      o.put(offset(1.012,-.021),normal(-.17),inner,lining,i/n,.611,.87)
      o.put(base,normal(-.97),inner,lining,i/n,1,.634)
      if(i)for(let j=0;j<3;j++)o.quad(a-4+j,a-3+j,a+j,a+1+j)
    }else{
      const a=o.put(pad?fold:border,normal(.26),inner,lining,i/n,0,.68)
      o.put(apron,normal(-.041),inner,lining,i/n,.27,.87)
      o.put(base,normal(-.58),inner,lining,i/n,1,.62)
      const w=pad?6:3
      if(i){
        o.quad(a-w,a+1-w,a,a+1)
        o.quad(a+1-w,a+2-w,a+1,a+2)
      }
    }
  }
  if(pad&&detail)o.pipe(seam,.00283,515,scale(dye,.54),detail===2?6:4,along)
  // Matching underside. Folded fabric ends against the black liner.
  const ux=nx,vy=ny
  const backing=!backrest&&detail&&pad
  const side=Math.round(ux/6),end=Math.round(vy/6)
  const point=(i,j)=>bottom(axis(i,ux),axis(j,vy))
  const normal=(i,j)=>backrest?unit([.376*(i*2/ux-1),-1,-.16]):unit([.09*(i*2/ux-1),-.05,-1])
  const inset=(i,j)=>i>side&&i<=ux-side&&j>end&&j<=vy-end
  for(let j=0;j<=vy;j++)for(let i=0;i<=ux;i++){
    const id=o.put(point(i,j),normal(i,j),inner,lining,i/ux,j/vy,backrest?.89:.48)
    if(i&&j&&!(backing&&inset(i,j)))o.quad(id-ux-2,id-ux-1,id-1,id)
  }
  if(pull)for(const s of [-1,1]){
    // Seat the button on the triangles that will actually be drawn.
    // The compressed foam in a lower-resolution pad has a shallower
    // dimple than the analytic surface at full resolution.
    const u=s*.425,v=.035
    let i=0,j=0
    while(axis(i+1,nx)<u)i++
    while(axis(j+1,ny)<v)j++
    const a=(u-axis(i,nx))/(axis(i+1,nx)-axis(i,nx))
    const b=(v-axis(j,ny))/(axis(j+1,ny)-axis(j,ny))
    const k=a+b>1?1:0
    const centre=grid[j+k][i+k]
    const du=sub(grid[j][i+1],centre),dv=sub(grid[j+1][i],centre)
    const p=add(centre,add(scale(du,k?1-b:a),scale(dv,k?1-a:b)))
    o.turned(p,unit([-.145*s,1,.16]),[[-.004,.011,0,.29],[.003,.0098,.23,.64],
      [.0058,.0076,1.21,.82],[.0062,.0038,1.571,1]],515,dye,detail?12:8)
  }
  if(backing){
    const cover=[.067,.06,.049],w=ux-2*side
    for(let j=end;j<=vy-end;j++)for(let i=side;i<=ux-side;i++){
      const id=o.put(point(i,j),normal(i,j),518,cover,i/ux,j/vy,.65)
      if(i>side&&j>end)o.quad(id-w-2,id-w-1,id-1,id)
    }
    const under=(u,v,d)=>add(bottom(u,v),[0,0,-d])
    // A curled paper inspection slip on the stapled dust cover. Bend
    // both surfaces together so the plywood never cuts through the paper.
    for(let j=0;j<=2;j++)for(let i=0;i<=4;i++){
      const u=.126+.105*(i-2),v=.239-.137*(j-1)
      const id=o.put(under(u,v,.0012+.002*sq(u+v)),down,517,
        [.709,.658,.496],6+i*.25,j*.5,.71)
      if(i&&j)o.quad(id-6,id-5,id-1,id)
    }
    for(const s of [-1,1])for(let i=-3;i<=3;i++){
      const u=(1-side*2/ux-.023)*s,v=.152*i
      const strip=sub(under(u,v+.019,.0008),under(u,v-.019,.0008))
      o.plate(under(u,v,.0011),[.0014,0,0],strip,514,steel,down,.74)
    }
  }
}

function padBlock(o,p,u,v,w,width,length,h,r,m,c,detail=1){
  const fillet=Math.min(r,h*.38)
  o.panel(p,u,v,w,[
    [0,width-fillet,length-fillet,r*.78,-1.571,.68],
    [fillet,width,length,r,-.251,.82],
    [h-fillet,width,length,r,.13,.9],
    [h,width-fillet,length-fillet,r*.78,1.571,1]
  ],m,c,detail)
}

function bolt(o,p,n,r,code=0){
  const u=Math.abs(n[2])>.91?X:unit(cross(n,Z))
  const v=unit(cross(n,u))
  o.plate(p,scale(u,2*r),scale(v,2*r),517,chrome,n,.97,code)
}

// Straight chairs rest on four push-on shoes. One extra lip over
// each rim and a dulled section of tubing show the high-water mark
// where the vinyl softened and worked down over years of use.
function glides(o,d,x,y){
  const k=d.detail===2?12:d.detail?8:6
  o.turned([x,y,.0013],Z,[[0,.0134,-.54,.48],[.003,.0168,-.163,.58],
    [.008,.0164,.37,.79],[.01,.0152,.13,.74],[.037,.0151,0,.92],
    [.04,.0138,1.56,1]],518,black,k)
  if(d.detail){
    o.turned([x,y,.0084],Z,[[0,.0169,-.47,.84],[.0016,.0167,.57,1]],518,graphite,k,false)
    const p=[x-Math.sign(x)*.003,y-Math.sign(y)*.006,.0431]
    o.pipe([p,add(p,[0,0,.002])],.01329,514,steel,k,Z)
  }
}

function frame(o,d){
  const {detail,family}=d
  const ends=detail===2?12:detail?8:6
  const green=family==='sled',shell=family==='shell'
  const bend=detail===2?6:detail?4:3
  const tube=green?.0123:shell?.0082:.0132
  for(const s of [-1,1]){
    const p=(x,y,z)=>[x*s,y,z]
    const path=(points,r=tube,m=514,c=chrome,sides=ends,guide=X)=>o.pipe(points,r,m,c,sides,guide)
    if(!green){
      // A single inverted U, bent on a jig and spot-welded to the
      // crossbars. The open ends disappear inside the rubber feet.
      const leg=(b,z)=>p(.24-.074*z,b*(.25-.142*z),z)
      const height=shell?.433:.405
      const start=leg(-1,.341),end=leg(1,.341)
      path([leg(-1,.019),...o.bend(start,leg(-1,height),p(.21,-.117,height),bend),
        ...o.bend(p(.21,.115,height),leg(1,height),end,bend),leg(1,.019)])
      if(shell){
        path([leg(-1,.017),leg(1,.017)])
        for(const z of [-1,1])o.turned(p(.24,z*.245,.001),Z,
          [[0,.011,-.11,.6],[.004,.012,0,.84],[.017,.0108,1.56,1]],518,graphite,8)
      }else for(const z of [-1,1])glides(o,d,.24*s,.25*z)
    }else{
      // The forward bend of a cantilever frame returns under the
      // cushion. The steel runner rests on two replaceable skid blocks.
      path([p(.242,-.254,.019),...o.bend(p(.242,.169,.019),p(.242,.256,.019),p(.239,.25,.102),bend),
        ...o.bend(p(.222,.189,.34),p(.213,.18,.399),p(.209,.112,.399),bend),
        p(.209,-.138,.399)])
      for(const b of [-1,1]){
        padBlock(o,p(.24,.232*b,.0012),X,Y,Z,.034,.052,.014,.005,518,black)
        if(detail)o.pipe([p(.24,.222*b,.015),p(.24,.237*b,.015)],.0128,518,graphite,8,X,true)
      }
      // The seat arms are supported at one end. The short sleeve
      // is a soft moulding with rounded caps on both sides.
      path([p(.208,-.111,.398),...o.bend(p(.246,-.175,.467),p(.266,-.19,.608),p(.266,-.121,.608),bend),
        p(.266,.121,.608)],.0118)
      padBlock(o,p(.266,.007,.596),X,Y,Z,.048,.253,.039,.017,513,d.cloth,detail?2:1)
      if(detail)for(const y of [-.077,.092])bolt(o,p(.266,y,.5958),down,.0057)
    }
    const stalkX=shell?.194:.18
    const recline=z=>shell?
      -.201-.16*(z-.733)-.054*Math.max(0,Math.min(1,(.609-z)/.142)):
      -.251-.16*(z-.762)
    const top=shell?.814:.842
    const mid=shell?.431:.393
    path([p(stalkX,-.021,mid),...o.bend(p(stalkX,-.145,mid),
      p(stalkX,recline(.46),mid),p(stalkX,recline(.46),.468),bend),
      p(stalkX,recline(.59),.59),p(stalkX,recline(top),top)],shell?.0077:.0117)
    const tip=p(stalkX,recline(top),top)
    o.turned(tip,unit([0,-.16,1]),[[-.009,shell?.008:.012,0,.71],[.002,shell?.0083:.0122,.09,.89],
      [.005,shell?.0076:.0112,1.43,1]],518,black,ends)
    for(const z of shell?[.671,.785]:[.663,.817]){
      const y=recline(z)
      if(detail||shell)path([p(stalkX,y+(shell?.012:.021),z),
        p(stalkX,y-(shell?.008:.013),z)],shell?.0049:.0082,514,steel,8,X)
      bolt(o,p(stalkX,y-(shell?.0083:.0134),z),unit([0,-1,-.16]),shell?.005:.0071,s>0?0:1)
    }
    if(!shell)for(const b of [-1,1]){
      const y=.126*b
      if(detail)o.turned(p(.209,y,.401),Z,[[0,.014,0,.69],[.011,.016,.06,.71],
        [.018,.016,1.571,.72]],518,graphite,8)
      bolt(o,p(.209,y,.389),down,.0086,b>0?1:0)
    }
    if(shell)for(const y of [-.119,.119]){
      o.turned(p(.192,y,.426),Z,[[0,.013,0,.7],[y>0?.012:.024,.013,.21,.93]],518,black,6)
      bolt(o,p(.192,y,.4257),down,.0061)
    }
    const h=shell?.426:.397
    if(shell&&s>0){
      // The leading edge of the moulded seat rolls down. Its spreader
      // bows underneath, then curves back to meet both side tubes.
      path([[-.21,.142,h],[-.171,.142,.416],[-.122,.142,.412],
        [.122,.142,.412],[.171,.142,.416],[.21,.142,h]],.0068,514,chrome,ends,Y)
    }else path([[-.21,.142*s,h],[.21,.142*s,h]],shell?.0068:.011,514,chrome,ends,Y)
    if(detail){
      path([p(stalkX,-.099,mid),p(stalkX,-.087,mid)],shell?.0081:.012,514,steel,8)
      path([p(.18,-.087,mid),p(.21,-.087,mid+.006)],.0082,514,steel,8,Y)
    }
  }
  if(shell)o.pipe([[-.215,.218,.221],[.215,.218,.221]],.0057,514,chrome,6,Y)
}

// A shaped hardwood spoke descends from the centre boss to its roller.
// Each row gives the station along the spoke, elevation and section size.
function carvedSpoke(o,angle,across,span,wood){
  const sections=[
    [.069,.231,.086,.057],[.166,.223,.09,.062],[.234,.206,.083,.061],
    [.45,.165,.066,.052],[.734,.139,.058,.046],[.887,.121,.064,.044],
    [.976,.102,.069,.043],[1.041,.091,.052,.041],[1.061,.086,.036,.034]
  ]
  const crossSection=[[.745,1],[-.745,1],[-1,.778],[-1,-.778],
    [-.745,-1],[.745,-1],[1,-.778],[1,.778]]
  for(let i=0;i<sections.length;i++){
    const [t,z,h,w]=sections[i]
    const before=sections[Math.max(i-1,0)],after=sections[Math.min(i+1,sections.length-1)]
    const incline=(after[1]-before[1])/((after[0]-before[0])*span)
    const up=unit(add(Z,scale(angle,-incline)))
    const gain=.69+.231*t
    const p=add(scale(angle,t*span),[0,0,z])
    let first
    for(let j=0;j<8;j++){
      const [x,y]=crossSection[j]
      const v=add(p,add(scale(across,x*.5*w),[0,0,y*.5*h]))
      let n=unit(add(scale(across,x**7),scale(up,y**7)))
      if(i===sections.length-1)n=unit(add(n,scale(angle,2.1)))
      const id=o.put(v,n,516,wood,t,j/8,gain)
      if(!j)first=id
    }
    if(i)o.ring(first,8)
    if(i===sections.length-1)o.close(first,8)
  }
}

function secretary(o,d,wood){
  const tone=d.cloth,green=wood===cherry
  // A fluted neck and cast collar sit between the legs and the tilt plate.
  o.turned([0,0,.157],Z,[[0,.039,-.52,.62],[.019,.053,-.08,.87],
    [.053,.057,.086,.96],[.109,.051,.041,1],[.122,.046,1.43,.97]],516,wood,12,true,1)
  o.turned([0,0,.273],Z,[[0,.044,-.72,.56],[.012,.052,-.21,.78],
    [.027,.05,.39,.961],[.036,.036,.19,.834],[.064,.028,.44,.74],
    [.081,.044,.74,.96]],518,black,12)
  const n=d.detail?20:14
  const arch=t=>[.185*cos(t),-.186-.055*sin(t),.714+.191*sin(t)]
  const path=[[.126,-.142,.431],[.15,-.156,.517],[.176,-.165,.636]]
  for(let i=0;i<=n;i++)path.push(arch(i*Math.PI/n))
  path.push([-.176,-.165,.636],[-.15,-.156,.517],[-.126,-.142,.431])
  o.pipe(path,.0162,516,tone,10,Y,false,.99,1)
  const count=green?1:2
  for(let i=-count;i<=count;i++){
    const p=arch(Math.acos((green?.474:.312)*i))
    const b=[(green?.062:.041)*i,-.155-.016*(1-Math.abs(i/count)),.432]
    const axis=sub(p,b)
    const length=Math.hypot(...axis)
    const rows=[[0,.0063,0,.56],[.052,.0072,.084,.832],[.246,.0067,0,.921],
      [.581,.0071,0,1],[.728,.0098,.207,.943],[.771,.0105,.348,.962],
      [.822,.0073,.168,.961],[1,.0058,.02,.56]]
    o.turned(b,unit(axis),rows.map(([t,...rest])=>[t*length,...rest]),516,
      green?scale(oak,1.47):wood,d.detail?8:6,false,1)
    if(d.detail)o.turned(b,Z,[[.016,.0084,-.01,.71],[.022,.008,.37,.79]],516,
      green?scale(oak,.94):wood,8,true,1)
  }
}

// A swivelling chair uses four stamped channels or solid hardwood
// spokes. Each wheel turns about its own offset kingpin, independently.
function rolling(o,d){
  const {detail,phase}=d,wood=d.family==='spindle'
  const hardwood=d.style>.96?cherry:oak
  const N=detail?10:6
  for(const sx of [-1,1])for(const sy of [-1,1]){
    const a=phase+sx*.627+sy*1.942
    const axis=[cos(a),sin(a),0],travel=[sin(a),-cos(a),0]
    const P=[sx*.24,sy*.25,.026]
    for(const s of [-1,1]){
      const p=add(P,scale(axis,.0097*s))
      const face=scale(axis,s)
      o.turned(p,face,[[-.008,.0244,-.12,.64],[.005,.025,.038,.87],
        [.008,.0229,1.541,1]],518,black,N)
      const hub=add(p,scale(face,.0083))
      bolt(o,hub,face,.0127,2)
    }
    if(wood)o.turned(P,Z,[[.001,.0268,-.25,.84],[.014,.0266,.23,.981],
      [.022,.0181,.74,.98],[.027,.0091,1.45,1]],514,brass,10)
    const q=add(P,scale(travel,.0134))
    o.turned(q,Z,[[0,.011,0,.65],[.034,.0122,.17,.74],[.048,.0102,.1,.78]],514,chrome,8)
    const stem=add(q,[0,0,.034])
    const span=Math.hypot(stem[0],stem[1]),angle=unit([stem[0],stem[1],0])
    const across=cross(Z,angle)
    if(wood)carvedSpoke(o,angle,across,span,hardwood)
    else o.panel([0,0,.086],across,Z,angle,[
      [.018,.064,.066,.007,0,.681,0],[span*.44,.054,.058,.007,0,.819],
      [span-.041,.043,.049,.004,0,.912],[span+.016,.041,.045,.004,.094,.961],
      [span+.023,.032,.039,.004,1.571,1]
    ],514,steel)
    if(detail&&!wood){
      const slope=unit(add(Z,scale(angle,.027)))
      const rising=unit(add(angle,[0,0,-.027]))
      padBlock(o,add(scale(angle,span*.537),[0,0,.113]),across,rising,slope,
        .023,span*.652,.0041,.004,518,graphite)
    }
  }
  if(wood)secretary(o,d,hardwood)
  else{
    const hub=.044
    o.turned([0,0,.04],Z,[
      [0,hub,-.2,.51],[.027,hub+.013,-.089,.78],[.075,hub+.008,.181,1],
      [.112,hub,.61,.89],[.116,.034,1.21,.86]
    ],514,steel,detail?14:10)
    o.turned([0,0,.147],Z,[[0,.032,0,.78],[.121,.031,0,.88],
      [.125,.034,.71,.96],[.13,.027,1.531,1]],518,graphite,N)
    o.turned([0,0,.25],Z,[[0,.0224,0,.59],[.091,.0224,.24,.89],
      [.096,.042,.068,.86],[.111,.042,1.462,.82]],514,chrome,N)
  }
  padBlock(o,[0,-.013,.343],X,Y,Z,.169,.26,wood?.081:.069,.006,518,graphite)
  if(detail){
    if(!wood)for(let i=0;i<4;i++){
      const z=.187+i*.017
      o.turned([0,0,z],Z,[[0,.0327,-.31,.91],[.004,.0329,.67,1]],518,black,8,false)
    }
    o.pipe([[.057,.042,.354],[.137,.034,.341],[.23,.041,.349]],.0057,514,steel,8,Y)
    padBlock(o,[.229,.042,.341],X,Y,Z,.055,.038,.017,.007,518,black)
    for(const i of [-1,1])for(const j of [-1,1])bolt(o,[.052*i,-.013+.091*j,.3427],down,.0074)
  }
  if(!wood){
    // Ribbed adjustment bracket, with a folded steel tongue and
    // shoulder washers where the back slides up and down.
    for(const s of [-1,1]){
      o.pipe([[s*.04,-.11,.375],...o.bend([s*.04,-.221,.365],
        [s*.04,-.246,.367],[s*.04,-.244,.472]),[s*.04,-.26,.792]],.0162,518,graphite,8,X)
    }
    padBlock(o,[0,-.243,.573],X,Z,back,.127,.255,.03,.012,518,graphite)
    // The mounting tongue climbs into the plastic back pan.
    o.plate([0,-.2736,.573],[.086,0,0],[0,0,.202],514,steel,back,.86)
    for(const y of [.516,.547,.578,.609])bolt(o,[0,-.2741,y],back,.0061,2)
    if(detail)for(const s of [-1,1]){
      for(let j=0;j<3;j++){
        const x=s*(.013+j*.012)
        o.plate([x,-.274,.522],[.003,0,0],[0,0,.087],518,black,back)
      }
    }
  }
}

export function vintageChair(api){
  const {room,p,loc,li}=api
  const d=chairDesign(room,p)
  const o=furnishingTools(api,q=>loc(...q),[0,-.082,.555],li)
  cushion(o,d,false)
  if(d.family!=='spindle')cushion(o,d,true)
  if(d.family==='swivel'||d.family==='spindle')rolling(o,d)
  else frame(o,d)
}

const lot=['SERIES 04','LOT 117-B','SEP  1978','INSPECTED 3'].flatMap(str=>Array.from({length:3},(_,j)=>{
  let word=0
  for(let k=0;k<4;k++)word|=glyphSheet[0].indexOf(str[4*j+k]||' ')<<(8*k)
  return (word>>>0)+'u'
})).join(',')
export const seatingShader=`
  }else if(kind>=510&&kind<=513){
    // Wiped vinyl and contract cloth. A sewn seam draws into the foam
    // around each covered button. The wear layer leaves the dye intact
    // in the hollows while the crests become smoother and lighter.
    vec2 id=floor(.5*uv);
    vec2 p=uv-2.*id;
    float flip=step(1.5,id.x);
    vec2 stain=vec2(flip*.276+id.y*.319,id.y*.211+flip*.167);
    vec2 xy=2.*p-1.;
    vec2 margin=.5-abs(p-.5);
    float edgeDist=edge(margin);
    float lip=1.-smoothstep(.0,.112,edgeDist);
    float use=upkeep.z;
    vec3 grain=tex(patina,p*vec2(1.33,.81)+.216+stain);
    vec3 tooth=tex(patina,p*vec2(4.41,3.83)+.115+stain.yx);
    vec3 crumbs=tex(wear,p*vec2(1.61,1.3)+stain);
    float stamp=mod(id.x,2.);
    vec2 tuck=vec2(abs(xy.x)-.425,(xy.y-.035)*.608);
    float radius=length(tuck);
    float crease=cos(atan(tuck.y,tuck.x)*8.+radius*14.)*exp(-radius*9.);
    float dimple=exp(-radius*16.);
    float fold=exp(-edgeDist*12.)*sin(xy.x*71.+xy.y*49.+grain.b*2.6);
    float polish=use*smoothstep(.16,.88,.47*grain.b+.618*(1.-lip)+.22*tooth.g);
    float rubbed=use*lip*smoothstep(.411,.847,.631*grain.r+.462*tooth.b+.43*crumbs.b);
    float seam=edge(margin*vec2(1.,kind==510||kind==512?.924:.641));
    float lineUp=1.-smoothstep(.002,.009,seam);
    float grime=soil*(.378*grain.r+.522*crumbs.r+.236*tooth.b);
    float grazing=pow(1.-facing,3.);
    vec3 bump=normalize(n+.07*(grain.gbr-vec3(.49,.53,.215))+.065*(tooth.gbr-.45));
    float lamp=smoothstep(.004,.098,max(L.r,L.g));
    vec3 ray=reflect(-v,bump);
    c=vec3(.932+.11*grain.g+.13*(grain.b-.5)+.095*(tooth.b-.5));
    c*=1.-.209*lip-.24*lineUp+.073*fold;
    c*=1.+stamp*(.204*crease-.567*dimple);
    c*=1.-.26*grime-.22*muck;
    if(kind==510||kind==511){
      // A faint nap of compressed grain around the sitting area and
      // fine fatigue cracks at the front roll, where the skin flexes.
      vec2 scar=vec2(mix(p.x,1.-p.x,flip),p.y);
      scar-=kind==510?vec2(.237,.927):vec2(.826,.613);
      scar-=(kind==510?vec2(.106,-.016):vec2(-.063,.107))*id.y;
      float channel=scar.y+.37*scar.x+.026*sin(scar.x*31.+.33);
      channel+=.006*sin(scar.x*159.-.45)+.014*(tooth.b-.5)+.006*(crumbs.r-.42);
      float stop=smoothstep(.125+.067*id.y,.544+.171*id.y,use)*(1.-smoothstep(.003,.077,abs(scar.x)));
      float fissure=line(channel,.0049+.0044*tooth.b)*stop;
      float branch=line(channel-.73*scar.x+.011,.0034)*stop*smoothstep(.0,.034,scar.x);
      float ridge=line(channel+.0038,.0026)*stop;
      float split=min(1.,fissure+branch);
      c*=1.-.787*split-.061*polish;
      c*=vec3(1.)+vec3(.31,1.91,2.38)*rubbed;
      c*=1.+.024*sin(132.*xy.y-11.638*xy.x)*lip;
      spec+=vec3(.113,.071,.038)*lamp*(ridge+(.411+.267*ridge)*split)*(.49+.64*tooth.b);
      spec+=vec3(.036,.024,.021)*lamp*(grazing+.312*pow(abs(ray.z),13.)+.834*rubbed);
      float rough=.104+.114*grain.g+.077*grime-.049*polish;
      highlight(ray,rough,(.088+.087*polish+.167*grazing)*lamp*(1.-.64*split));
    }else{
      // Two colours interleave in the fabric. Filter the individual
      // strands into a mottled weave before they can crawl on screen.
      vec2 thread=vec2(p.x+p.y*.63,p.x*.76-p.y)*233.;
      vec2 vis=1.-smoothstep(vec2(.12),vec2(.68),fwidth(thread));
      vec2 twill=cos(thread*6.283+.37*grain.g)*vis;
      vec3 lint=tex(carpet,p*1.04);
      float fibres=.41+.423*lint.g+.84*lint.b+.109*twill.x-.08*twill.y;
      float patchiness=smoothstep(.051,.146,abs(crumbs.r-.54));
      c*=fibres*(.884+.153*patchiness);
      c*=1.+.17*rubbed;
      spec+=vec3(.034,.031,.026)*grazing*(.62+fibres)*lamp;
      highlight(ray,.337,.022*lamp);
    }
  }else if(kind==514){
    // Chromium plating. A broad return from the yellow walls, bright
    // slots from the ceiling and the dark horizon move across the tube.
    vec3 grain=tex(patina,vec2(uv.x*1.31,uv.y*5.87));
    vec3 r=reflect(-v,n);
    float band=smoothstep(-.072,.42,r.z);
    float high=pow(max(0.,r.z),14.);
    float horizon=exp(-55.*abs(r.z-.063));
    float along=.614*pow(abs(r.x),27.)+.536*pow(abs(r.y),25.);
    float frost=upkeep.z*.71*grain.r+.249*soil;
    float low=1.-smoothstep(.014,.357,P.z);
    float pit=smoothstep(.617,.922,grain.b+.36*finish.r)*low*upkeep.z;
    c=vec3(.115,.101,.077)*(.67+.34*grain.g);
    c+=vec3(.571,.533,.438)*(.92*band+.679*high+.448*along-.114*horizon);
    c*=.81+.34*grain.g-.169*frost-.129*low;
    c=mix(c,vec3(.113,.049,.015),pit*.816);
    spec+=vec3(.096,.089,.073)*(along+.846*high+.52*horizon)*smoothstep(.017,.23,L.g);
    highlight(r,.032+.077*frost+.091*pit,1.781*smoothstep(.017,.243,L.g));
  }else if(kind==515){
    float sewn=step(.007,uv.y);
    float thread=uv.y*261.;
    float knot=cos(thread*6.283)*(1.-smoothstep(.291,.772,fwidth(thread)));
    c=vec3(.87+.16*finish.b+.203*knot*sewn);
    c*=1.-.147*soil;
    highlight(reflect(-v,n),.179,.093*smoothstep(.009,.058,L.r));
  }else if(kind==516){
    // Birch veneer over the curved plywood. The direction turns with
    // the board. The narrow edges pick up pale breaks in the lacquer.
    vec2 board=uv.x>1.5?vec2(uv.y,(uv.x-2.)*.171):uv;
    vec2 g=board*vec2(.267,1.82);
    vec3 streak=tex(patina,g);
    vec3 pore=tex(carpet,g*vec2(1.583,1.76));
    float ripple=board.y*321.+1.16*sin(board.x*9.39+board.y*5.31)+streak.b*7.31;
    float fade=1.-smoothstep(.76,2.4,fwidth(ripple));
    float rings=sin(ripple)*fade;
    float border=uv.x>1.5?.24:max(.0,edge(.5-abs(uv-.5)));
    float chip=upkeep.z*smoothstep(.414,.81,streak.r+.389*pore.b)*exp(-21.*border);
    c=vec3(.731+.354*streak.g+.173*streak.b+.367*(pore.g-.5)+.157*rings);
    c*=1.-.31*muck+.067*line(border-.037,.012);
    c+=vec3(1.39,1.76,2.44)*chip;
    highlight(reflect(-v,n),.143+.104*streak.r,.109*(1.-chip));
  }else if(kind==517){
    float code=floor(uv.x*.5);
    vec2 p=vec2(uv.x-code*2.,uv.y)-.5;
    if(code>2.5){
      float margin=edge(.5-abs(p));
      vec2 cell=(p-vec2(-.419,.387))*vec2(14.,-5.);
      const highp uint tag[12]=uint[12](${lot});
      int column=clamp(int(floor(cell.x)),0,11);
      int row=clamp(int(floor(cell.y)),0,3);
      highp uint chars=tag[row*3+column/4];
      int id=int((chars>>uint(8*(column%4)))&255u);
      vec2 grid=vec2(${glyphSheet[1]}.,${glyphSheet[2]}.);
      vec2 k=(vec2(id%${glyphSheet[1]},id/${glyphSheet[1]})+.5+(fract(cell)-.5)*.753)/grid;
      float ink=textureGrad(glyphAtlas,k,dFdx(cell)*.753/grid,dFdy(cell)*.753/grid).r;
      ink*=step(.0,cell.x)*step(cell.x,12.)*step(.0,cell.y)*step(cell.y,4.);
      float stripe=line(margin-.041,.011)+line(p.y+.215,.007)*step(.04,margin);
      c=vec3(.93-.442*stripe-.786*ink-.176*finish.r);
    }else{
      float r=length(p);
      if(r>.5)discard;
      vec2 axis=mix(vec2(.926,.378),vec2(-.493,.87),step(.5,code));
      float slot=line(dot(p,axis),.046)*step(r,.326);
      float ring=line(r-.369,.03);
      float bevel=smoothstep(.16,.48,r);
      if(code>1.5)slot=1.-smoothstep(.116,.16,r);
      c=vec3(.763+.82*p.y-.31*bevel-.412*ring+.151*finish.b);
      c*=1.-.894*slot;
      vec3 bump=normalize(n+.284*vec3(p.y,p.x,p.y));
      highlight(reflect(-v,bump),.067,.91*(1.-slot));
    }
  }else if(kind==518||kind==519){
    float handling=upkeep.z*tex(patina,plane*1.27).b;
    float dust=soil*max(n.z,0.);
    c=vec3(.874+.217*finish.g+.163*handling-.15*muck);
    c*=1.+.54*dust*finish.b;
    highlight(reflect(-v,n),.179+.093*finish.r-.07*handling,kind==518?.051:.112);
`
