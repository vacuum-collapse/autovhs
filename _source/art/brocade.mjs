// Original block-print masters for the interiors. Run from the project root:
//   node art/brocade.mjs [output.webp] [optional proof directory]
// Drawing, periodic scan conversion and supersampling are independent of
// the host's SVG and font libraries. ImageMagick 7 encodes the lossless WebP.
// Each channel is one continuous ink / pile height field, not sRGB colour.
import {spawnSync} from 'node:child_process'
import {writeFileSync,mkdirSync,mkdtempSync,unlinkSync,rmdirSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const side=1024,SS=4,pitch=side*SS
const plate=new Uint8Array(pitch*pitch)
const PI=Math.PI,tau=2*PI,sin=Math.sin,cos=Math.cos
let a=1,b=0,c=0,d=1,tx=0,ty=0
function place(x,y,angle,u,v,draw){
  const A=a,B=b,C=c,D=d,X=tx,Y=ty,h=cos(angle),k=sin(angle)
  a=u*(A*h+C*k);b=u*(B*h+D*k)
  c=v*(C*h-A*k);d=v*(D*h-B*k)
  tx+=x*A+y*C;ty+=x*B+y*D
  draw()
  a=A;b=B;c=C;d=D;tx=X;ty=Y
}
const at=(x,y,draw)=>place(x,y,0,1,1,draw)
const pair=fn=>{fn();place(0,0,0,-1,1,fn)}
const radial=(n,fn,offset=0)=>{
  for(let i=0;i<n;i++)place(0,0,offset+tau*i/n,1,1,()=>fn(i))
}
const warp=([x,y])=>[SS*(tx+a*x+c*y),SS*(ty+b*x+d*y)]
const mix=(x,y,t)=>x+(y-x)*t
const lerp=([x,y],[u,v],t)=>[mix(x,u,t),mix(y,v,t)]
const len=([x,y],[u,v])=>Math.hypot(u-x,v-y)
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h))

// Even/odd outlines on a torus. Keep an unwrapped list of intersections
// until the last step, so a curve crossing a corner is still a single cut.
function polygon(points,value){
  let low=Infinity,high=-Infinity
  const p=points.map(warp)
  for(const [,y] of p){low=Math.min(low,y);high=Math.max(high,y)}
  const base=Math.ceil(low-.5),rows=Array(Math.ceil(high-.5)-base)
  for(let i=0;i<p.length;i++){
    let [x,y]=p[i],[u,v]=p[(i+1)%p.length]
    if(y===v)continue
    if(v<y){[x,u]=[u,x];[y,v]=[v,y]}
    const slope=(u-x)/(v-y)
    for(let j=Math.ceil(y-.5);j<v-.5;j++)
      (rows[j-base]??=[]).push(x+(j+.5-y)*slope)
  }
  for(let i=0;i<rows.length;i++){
    const row=rows[i]
    if(!row)continue
    if(row.length===2){if(row[0]>row[1])[row[0],row[1]]=[row[1],row[0]]}
    else row.sort((a,b)=>a-b)
    const offset=((i+base)&(pitch-1))*pitch
    for(let j=0;j<row.length;j+=2){
      const x=Math.ceil(row[j]-.5),end=Math.ceil(row[j+1]-.5),left=x&(pitch-1)
      if(end<=x)continue
      const n=end-x
      plate.fill(value,offset+left,offset+Math.min(pitch,left+n))
      if(left+n>pitch)plate.fill(value,offset,offset+left+n-pitch)
    }
  }
}
function oval(x,y,u,v,value,rot=0){
  const p=[],m=Math.max(10,Math.ceil(8*Math.sqrt(Math.max(u,v))))
  const h=cos(rot),k=sin(rot)
  for(let j=0;j<m;j++){
    const t=j*tau/m,r=u*cos(t),s=v*sin(t)
    p.push([x+h*r-k*s,y+k*r+h*s])
  }
  polygon(p,value)
}
const dot=(x,y,r,value)=>oval(x,y,r,r,value)
const cut=(x,y,w,h,value)=>polygon([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],value)
const cubic=(o,a,b,p,t)=>{
  const s=1-t,w=s*s*s,u=3*s*s*t,v=3*s*t*t,k=t*t*t
  return [o[0]*w+a[0]*u+b[0]*v+p[0]*k,o[1]*w+a[1]*u+b[1]*v+p[1]*k]
}
// A contour starts with a point. Every subsequent station is a straight
// endpoint or a pair of cubic control points followed by the endpoint.
function path(o,...segments){
  const p=[o]
  for(const s of segments){
    if(s.length===2){p.push(s);continue}
    const q=p.at(-1),a=s.slice(0,2),b=s.slice(2,4),c=s.slice(4,6)
    const step=Math.ceil(2.85*Math.sqrt(len(q,a)+len(a,b)+len(b,c)))+2
    for(let i=1;i<=step;i++)p.push(cubic(q,a,b,c,i/step))
  }
  return p
}
function ink(outline,v){polygon(path(...outline),v)}
function trace(p,w,value,weight=()=>1){
  const left=[],right=[]
  let total=0
  for(let i=1;i<p.length;i++)total+=len(p[i-1],p[i])
  let step=0
  for(let i=0;i<p.length;i++){
    const [x,y]=p[i],q=p[Math.max(i-1,0)],s=p[Math.min(i+1,p.length-1)]
    if(i)step+=len(p[i-1],p[i])
    const r=w*.5*weight(step/total)/Math.max(.0001,len(q,s))
    const dx=r*(s[1]-q[1]),dy=r*(q[0]-s[0])
    left.push([x+dx,y+dy]);right.push([x-dx,y-dy])
  }
  polygon([...left,...right.reverse()],value)
}
const stroke=(d,w,v)=>trace(path(...d),w,v)
const brush=(d,w,v,taper=.56)=>trace(path(...d),w,v,t=>Math.pow(Math.max(0,sin(PI*t)),taper))

// Pierced palmettes and a twisted woven band on a ground of pinstripes.
function shell(){
  pair(()=>{
    ink([[0,56],[17,9,38,-27,96,-45],[75,-30,65,-10,52,15],[40,39,19,49,0,56]],177)
    brush([[10,46],[42,23,42,-5,80,-34]],5.1,18)
    ink([[28,48],[72,10,99,44,112,5],[119,25,107,48,90,49],[68,51,50,45,28,48]],150)
    brush([[36,45],[57,38,96,55,109,23]],3.8,16)
    ink([[8,6],[9,-44,27,-71,56,-82],[39,-48,42,-29,8,6]],214)
    brush([[13,-11],[20,-45,31,-55,49,-73]],4.1,27)
    stroke([[7,64],[49,45,71,69,101,56]],2.8,99)
    oval(56,73,20,5,183,.12)
    dot(80,76,3.8,179)
    dot(98,-9,4.6,218)
    dot(81,-72,5.1,123)
    dot(27,-92,3.4,171)
    oval(27,87,14,4,126,-.34)
  })
  ink([[0,12],[-4,-28,-41,-52,0,-127],[41,-52,4,-28,0,12]],245)
  brush([[0,-15],[0,-39,0,-66,0,-103]],6,42)
  oval(0,62,18,24,205)
  oval(0,65,11,15,12);dot(0,65,5,244)
  polygon([[0,84],[8,100],[0,119],[-8,100]],184)
  dot(0,-144,5,175)
}
function rose(){
  radial(4,()=>{
    ink([[-4,-36],[-54,-57,-34,-74,0,-109],[34,-74,54,-57,4,-36]],167)
    oval(0,-67,9,19,9)
    oval(0,-65,4,11,219)
    brush([[-26,-74],[-38,-63,-29,-56,-19,-54]],4.2,91)
  })
  radial(4,()=>{
    polygon([[0,-143],[13,-105],[6,-89],[18,-74],[0,-47],[-18,-74],[-6,-89],[-13,-105]],209)
    polygon([[0,-118],[5,-77],[0,-64],[-5,-77]],0)
    dot(0,-158,4.4,128)
  },PI/4)
  dot(0,0,37,156)
  dot(0,0,30,0)
  radial(8,()=>oval(0,-18,4,8,154))
  dot(0,0,7,228)
}
function trellis(){
  for(let i=0;i<32;i++){
    cut(i*32-1.6,0,3.2,1024,i%2?24:41)
    cut(i*32+4,0,1.3,1024,26)
    for(let j=0;j<32;j++)dot(i*32+16,j*32,1.9,42)
  }
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)at(i*512,j*512,()=>{
    pair(()=>{
      const band=()=>{
        const line=[[0,-256],[0,-165,69,-146,128,-128],[187,-110,256,-91,256,0]]
        stroke(line,29,100);stroke(line,24,9);stroke(line,16,167);stroke(line,10,28)
        for(let i=1;i<34;i++){
          const t=i/17
          const p=t<=1?cubic(line[0],[0,-165],[69,-146],[128,-128],t):
            cubic([128,-128],[187,-110],[256,-91],[256,0],t-1)
          dot(...p,3.2,231)
        }
        brush([[21,-194],[60,-132,148,-111,194,-97]],3.6,133)
        brush([[56,-148],[107,-98,142,-115,167,-62]],6,141)
        ink([[123,-107],[151,-107,182,-82,203,-51],[174,-68,142,-56,123,-107]],134)
        brush([[128,-103],[146,-83,162,-79,190,-61]],4.1,12)
        dot(158,-51,4.4,127);dot(177,-45,2.7,124)
        stroke([[0,-201],[6,-168,49,-117,27,-107]],2,135)
      }
      band();place(0,0,0,1,-1,band)
    })
    for(const [x,y] of [[256,0],[0,256]])at(x,y,()=>{
      polygon([[0,-41],[18,-14],[40,0],[18,14],[0,41],[-18,14],[-40,0],[-18,-14]],50)
      radial(4,()=>oval(0,-19,4,13,157))
      dot(0,0,7,210)
    })
    shell()
    at(256,256,rose)
  })
}


// The second woodblock has flowing acanthus cuts. Each leaf is led by
// one curved midrib, so the teeth, incursions and recut veins all turn
// with the natural bend of the plant.
function guide(route){
  const chain=path(...route),dist=[0]
  for(let i=1;i<chain.length;i++)dist.push(dist.at(-1)+len(chain[i-1],chain[i]))
  const total=dist.at(-1)
  return (t,n=0)=>{
    const target=total*clamp(t,0,.999999999)
    let l=0,r=dist.length-1
    while(l+1<r){const i=(l+r)>>1;if(dist[i]<target)l=i;else r=i}
    const p=chain[l],q=chain[r],length=len(p,q)||.00001
    const [x,y]=lerp(p,q,(target-dist[l])/length)
    return [x+n*(q[1]-p[1])/length,y+n*(p[0]-q[0])/length]
  }
}
function leaf(route,r,n=5,tone=198,fold=1){
  const point=guide(route)
  const width=t=>r*Math.pow(Math.max(0,sin(t*PI)),.699)*(1.09-.31*t)
  for(const s of [-1,1]){
    const outline=[point(0)],cuts=[]
    for(let i=0;i<n;i++){
      const lo=.886*i/n,hi=.886*(i+1)/n
      const w=s*(s===fold?1:.86)*width((hi+lo)/2)
      const p=point(hi,s*width(hi)*.534)
      const tip=point(hi+.068,w*1.13)
      outline.push([...point(lo-.029,w*.697),...point(hi-.018,w*1.19),...tip])
      outline.push([...point(hi+.032,w*.712),...point(hi-.016,w*.644),...p])
      cuts.push([point(Math.max(0,lo-.077)),[...point(lo+.038,w*.357),...point(hi-.007,w*.926),...point(hi+.032,w*.988)]])
    }
    outline.push([...point(.906,s*width(.879)),...point(.989,s*width(.98)),...point(1)])
    const fill=path(...outline)
    polygon([...fill,...path(...route).reverse()],tone-(s===fold?0:46))
    for(const z of cuts)brush(z,r*.094,27,.56)
    trace(fill,r*.054,tone+18)
  }
  brush(route,r*.178,16,.47)
  brush(route.map((p,i)=>p.map((v,k)=>k%2?v:v-r*.074*fold)),r*.081,242,.5)
}
function blade(route,width,tone=184,shadow=true){
  brush(route,width,tone,.671)
  if(shadow)brush(route,width*.166,15,.783)
}
function curl(x,y,R,start,travel,w,tone=209){
  const p=[]
  const width=t=>(1-t)*.87+.28
  for(let i=0;i<=106;i++){
    const t=i/106,r=R*(1-.932*t)
    p.push([x+r*cos(start+t*travel),y+r*sin(start+t*travel)])
  }
  trace(p,w,tone,width)
  trace(p,w*.24,19,width)
  dot(...p.at(-1),w*.397,tone+18)
}
function cone(){
  const shell=[[0,-150],[54,-124,112,-64,97,5],[90,69,44,106,0,124],
    [-44,106,-90,69,-97,5],[-112,-64,-54,-124,0,-150]]
  ink(shell,122)
  stroke(shell,14,226);stroke(shell,6,9)
  pair(()=>{
    brush([[13,103],[95,66,119,-49,14,-129]],6,235)
    brush([[16,123],[93,103,143,-45,42,-124]],4,218)
  })
  // Staggered seed scales with the undercut on one side of each petal.
  for(const [j,N] of [1,2,3,4,5,4,3,2,1].entries()){
    const y=85-j*24
    for(let i=0;i<N;i++){
      at((i-(N-1)/2)*31,y,()=>{
        ink([[0,19],[15,11,23,-2,0,-25],[-23,-2,-15,11,0,19]],214)
        ink([[0,11],[10,4,13,-2,0,-17],[-14,-2,-10,5,0,11]],32)
        oval(-1,-1,4,8,183,.13)
      })
    }
  }
  pair(()=>{
    brush([[2,161],[46,115,91,117,127,45]],34,209)
    brush([[7,155],[44,119,95,107,117,68]],4.8,28)
    blade([[0,157],[42,91,19,73,4,15]],35,165)
    dot(86,114,7,172)
  })
  blade([[0,150],[0,121,0,106,0,83]],28,237)
}
function anthemion(){
  // Rising cup and a fan of deeply cut asymmetric fronds.
  pair(()=>{
    blade([[0,1],[48,-35,39,-68,17,-90]],21,154)
    ink([[10,-1],[49,-15,93,-10,101,-70],[112,-31,82,13,10,-1]],217)
    brush([[23,-2],[67,-6,86,-23,98,-49]],4,18)
    leaf([[2,-2],[23,-27,64,-26,83,-98]],18,3,202)
    blade([[8,-33],[33,-79,69,-95,44,-138]],22)
    blade([[2,-22],[0,-75,18,-87,14,-115]],14,204,false)
    dot(76,-110,4.6,238);dot(99,-85,3.8,180)
    dot(14,-122,3.6,164)
    brush([[0,5],[31,6,46,16,80,-1]],8,189)
    brush([[0,15],[31,23,56,17,70,8]],3.5,118)
  })
  blade([[0,16],[0,-52,0,-134,0,-164]],21,231)
  oval(0,13,17,24,235);oval(0,14,11,15,12);dot(0,11,6.1,181)
}
function scrolled(){
  // One side of the pointed ogee. Space left between the sprays admits
  // a second colour when the backing is seen at a grazing angle.
  const rail=[[0,387],[55,271,242,312,314,145],[388,-30,257,-175,155,-230],[85,-269,39,-291,0,-375]]
  brush(rail,23,176,.3);brush(rail,5,15,.34)
  const ribs=[[21,375],[102,274,252,304,327,144],[412,-55,229,-198,159,-244],[91,-288,37,-301,10,-391]]
  brush(ribs,4,127)
  const guideDots=guide(ribs)
  for(let j=1;j<62;j++)dot(...guideDots(j/62,-9),j%3===0?4.7:2.4,159)

  // A pair of opposed volutes and the toothed foliage around their tips.
  brush([[2,291],[83,188,253,291,270,140],[277,76,237,50,203,62]],23,229)
  curl(217,107,47,-1.89,-PI*2.18,19)
  leaf([[96,237],[195,231,173,127,140,110]],28,4,217)
  leaf([[82,242],[138,245,118,181,173,155]],22,4,182)
  leaf([[38,240],[80,161,152,198,120,105]],27,5,189)
  brush([[5,257],[24,186,72,177,76,130]],19,231)
  blade([[23,252],[83,201,60,162,100,140]],21,196)
  blade([[8,235],[6,202,18,176,49,147]],21,194)
  dot(18,162,6.6,174)
  dot(30,151,3.8,176)
  leaf([[228,221],[319,172,267,59,335,15]],22,4,225)
  leaf([[92,252],[179,262,224,234,256,198]],22,5,186)
  blade([[63,292],[108,237,204,267,228,237]],22,216)
  dot(224,175,8,122);dot(242,164,5,136)
  const foil=[[93,79],[163,-26,218,101,256,18],[283,-44,224,-106,168,-98]]
  brush(foil,22,210,.29);brush(foil,4,0)
  curl(171,-40,58,-1.62,-PI*2.33,21)
  leaf([[299,46],[263,-43,319,-83,222,-154]],32,5,186)
  blade([[124,67],[187,13,216,46,243,0]],25,143)
  brush([[113,42],[171,9,203,57,218,-7]],7,245)
  dot(229,1,6,211)
  // The cut behind the fruit turns into the very top of the frame.
  leaf([[117,5],[93,-105,264,-175,107,-204]],29,4,225)
  blade([[98,-51],[101,-150,147,-149,126,-186]],32,185)
  leaf([[105,-101],[29,-166,131,-217,57,-275]],28,4,216)
  blade([[56,-103],[8,-165,65,-209,9,-268]],28,229)
  brush([[148,-209],[81,-219,126,-266,44,-309]],15,172)
  leaf([[254,-114],[200,-204,115,-207,92,-248]],19,4,152)
  blade([[8,-253],[19,-297,43,-282,39,-313]],13,158)
  // Feathered outer leaf and a scalloped edge that meets the next block.
  leaf([[335,47],[374,-42,347,-68,392,-120]],25,4,207)
  brush([[352,84],[353,-6,438,-18,416,-86]],12,139)
  leaf([[327,132],[401,21,422,51,444,-29]],29,4,214)
  blade([[369,123],[401,70,448,65,461,-6]],15,175)
  dot(448,53,4.6,174)
  blade([[332,62],[384,-7,417,20,423,-34]],14,177)
  // Lower pendant and its trefoil.
  leaf([[6,321],[22,213,122,341,116,253]],24,3,224)
  brush([[16,358],[58,278,142,327,160,287]],17,188)
  blade([[5,362],[22,327,65,323,95,332]],20,229)
  blade([[6,331],[22,264,3,265,50,230]],32,164)
  dot(45,305,5.6,226)
}
// The outer garland is made from the same cuts on both sides. A row of
// small pointed calyces grows from the stem and curls around a roundel.
function bay(route,k){
  const pt=guide(route)
  brush(route,9*k,152,.27)
  brush(route,2.4*k,14)
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const t=.051+.113*i+.04*s
    const n=s*k*(32-.84*i)
    const shape=[pt(t),[...pt(t+.022,n*.62),...pt(t+.104,n*.322),...pt(t+.158,n)],
      [...pt(t+.097,n*.949),...pt(t+.016,n*1.52),...pt(t)]]
    ink(shape,i%2?184:158)
    brush([pt(t+.014),[...pt(t+.033,n*.821),...pt(t+.098,n*.67),...pt(t+.127,n*.862)]],3.2*k,48)
    if(i>1)dot(...pt(t+.028,n*1.4),3.7*k,193)
  }
  const [x,y]=pt(.94)
  place(x,y,.23,k,k,()=>{
    radial(6,()=>{
      ink([[-2,-8],[-18,-21,-11,-39,0,-47],[11,-39,18,-21,2,-8]],174)
      oval(0,-29,3.8,11,45)
      dot(0,-55,3.2,209)
    })
    dot(0,0,15,212);dot(0,0,10,7);dot(0,0,6,137)
  })
}
function garland(){
  pair(()=>{
    bay([[0,363],[188,357,95,232,231,173],[256,162,315,159,317,76]],1.08)
    bay([[0,-365],[129,-325,142,-231,227,-203],[293,-181,319,-157,330,-66]],.91)
    blade([[0,388],[96,374,60,441,133,467]],19,216)
    blade([[0,687],[82,688,66,603,130,598]],17,175)
    leaf([[2,428],[3,476,87,444,91,517]],14,4,175)
    leaf([[0,634],[0,575,85,621,101,546]],16,4,182)
    brush([[13,688],[41,724,100,719,101,746]],7,128)
    dot(46,728,4.7,161)
  })
  for(const [y,u] of [[359,31],[657,24]]){
    oval(0,y,u*.792,u,221);oval(0,y,u*.511,u*.687,0);oval(0,y,u*.239,u*.34,194)
  }
  blade([[0,394],[0,448,0,594,0,629]],27,153)
  at(0,531,()=>place(0,0,.785,.21,.21,rose))
}

function damask(){
  garland()
  at(512,512,()=>{
    pair(scrolled)
    at(0,-337,anthemion)
    place(0,334,PI,.87,.94,anthemion)
    cone()
    blade([[0,271],[0,228,0,175,0,143]],25,231)
    for(const z of [178,214,238,270])dot(0,z,z===214?11:7,166)
  })
  at(0,0,()=>{
    pair(()=>{
      const vein=[[15,-301],[97,-274,65,-167,174,-123],[297,-73,188,125,106,159],[36,187,94,300,9,329]]
      brush(vein,15,187);brush(vein,4,3)
      leaf([[30,-226],[126,-194,45,-84,163,-67]],31,6,207)
      leaf([[39,-183],[53,-153,144,-148,131,-91]],18,3,180)
      leaf([[122,-130],[269,-65,114,40,208,57]],31,5,187)
      leaf([[30,237],[57,122,189,129,161,49]],28,5,211)
      blade([[23,225],[14,185,76,110,112,113]],26,212)
      curl(128,28,44,.19,2.1*PI,15)
      brush([[32,156],[51,98,108,76,136,68]],13,188)
      blade([[2,143],[39,69,72,103,87,20]],23,203)
      leaf([[3,158],[88,28,30,-63,129,-53]],21,4,168)
      blade([[6,-117],[70,-85,70,-35,88,-12]],18,175)
      brush([[15,-231],[67,-164,29,-112,101,-91]],8,191)
      dot(86,-147,6.5,182)
      dot(115,-127,3.9,221)
    })
    place(0,-102,0,.78,1.15,anthemion)
    place(0,159,PI,.6,.87,anthemion)
    blade([[0,149],[0,69,0,-41,0,-116]],42,236)
    for(let i=-1;i<=1;i++)dot(0,i*35,9,192)
  })
}


// The indigo block is an untidy espalier. Each branch has its own bend,
// each leaf its own aspect ratio and one side shaded by under-printing.
// The brightest pigment is reserved for blossoms and mature seed heads.
function almond(route,r,tone=132,fold=1,teeth=6){
  const pt=guide(route)
  const span=t=>Math.pow(Math.max(0,sin(t*PI)),.93)*r*(1.21-.48*t)
  for(const s of [-1,1]){
    const outline=[pt(0)],veins=[]
    for(let i=0;i<teeth;i++){
      const lo=.82*i/teeth,hi=.82*(i+1)/teeth
      const w=t=>span(t)*s*(s===fold?1:.79)
      const u=hi+.036,v=hi-.047
      outline.push([...pt(lo+.021,w(lo+.031)),...pt(v,w(v)*1.12),...pt(u,w(hi)*1.072)])
      outline.push(pt(hi,w(hi)*.915))
      veins.push([pt(Math.max(0,lo-.135)),[...pt(lo-.077,w(lo)*.231),
        ...pt(hi-.061,w(hi)*.834),...pt(hi,w(hi)*.933)]])
    }
    outline.push([...pt(.881,wedge(.865)),...pt(.946,wedge(.972)),...pt(1)])
    const fill=path(...outline)
    polygon([...fill,...path(...route).reverse()],tone-(s===fold?0:38))
    for(const z of veins){
      brush(z,r*.083,31)
      brush(z.map(p=>p.map((v,k)=>k%2?v:v-r*.066)),r*.051,tone+30)
    }
    trace(fill,r*.099,165)
    function wedge(t){return s*span(t)*1.132}
  }
  brush(route,r*.138,9,.54)
  brush(route.map(p=>p.map((v,k)=>k%2?v:v-r*.081*fold)),r*.073,171,.6)
}
function apple(x,y,scale,phase=0,count=5){
  place(x,y,phase,scale,scale,()=>{
    radial(count,i=>{
      const h=1+.101*sin(i*1.72+phase)
      place(0,0,.071*cos(i*4.31),1,h,()=>{
        const petal=[[0,-2],[-9,-27,-46,-26,-39,-66],
          [-36,-84,-16,-98,-5,-84],[-3,-82,3,-80,5,-86],
          [35,-93,44,-69,35,-46],[27,-26,13,-17,0,-2]]
        ink(petal,201)
        stroke(petal,3.8,94)
        ink([[-2,-16],[-16,-39,-39,-28,-35,-67],
          [-26,-56,-16,-66,-12,-75],[-13,-46,-19,-44,-2,-16]],242)
        brush([[-3,-19],[-6,-38,0,-39,-4,-74]],4.13,141)
        brush([[5,-16],[11,-42,29,-35,26,-66]],4.56,241)
        brush([[6,-13],[17,-41,34,-42,33,-66]],3.28,155)
        brush([[-5,-19],[-12,-36,-21,-46,-29,-57]],3.96,136)
        brush([[6,-28],[16,-50,13,-59,17,-73]],2.72,238)
        oval(-3,-34,3,7,153,.08)
      })
    })
    dot(0,0,20,127)
    radial(17,i=>{
      const l=25+4*sin(5*i+phase)
      stroke([[0,-8],[0,-l]],1.8,91)
      oval(0,-l,2.77,3.85,246)
    })
    dot(0,0,14,237)
    radial(6,()=>dot(0,-8,2.4,86))
    dot(0,0,3.67,153)
  })
}
function bloom(x,y,scale,phase=0){
  place(x,y,phase,scale,scale*.93,()=>{
    for(let row=0;row<3;row++){
      const k=[1,.72,.44][row],m=[10,9,7][row]
      radial(m,i=>{
        const twist=.132*sin(phase+i*3.67+row)
        place(0,0,twist,k,k*(1+sin(i*1.61+row)*.081),()=>{
          const cup=[[-9,-18],[-13,-41,-68,-72,-40,-96],[-23,-111,-17,-97,-10,-106],
            [-1,-118,15,-118,21,-101],[31,-102,42,-94,39,-72],
            [38,-49,14,-37,9,-18]]
          ink(cup,195+row*6);stroke(cup,4.7,91)
          ink([[-36,-95],[-22,-104,-15,-97,-8,-103],[5,-113,16,-110,19,-99],
            [21,-89,28,-95,33,-89],[26,-89,10,-71,-2,-87],
            [-11,-96,-19,-73,-36,-95]],246)
          brush([[-7,-23],[-22,-55,-31,-58,-31,-84]],4.42,129)
          brush([[4,-24],[2,-46,-10,-56,-4,-85]],5.8,248)
          brush([[-5,-32],[-3,-51,-20,-66,-15,-84]],3.8,128)
          brush([[4,-34],[12,-50,11,-77,28,-87]],3.65,132)
          brush([[14,-39],[27,-56,31,-81,35,-88]],3.9,239)
          brush([[8,-31],[11,-47,34,-56,31,-74]],3.65,241)
        })
      },row*.37)
    }
    dot(0,0,24,97)
    radial(14,()=>oval(0,-18,2.76,6,249))
    radial(8,()=>oval(0,-9,2,4.7,231),.5)
    dot(0,0,4.3,247)
  })
}
function bud(x,y,rot,k=1){
  place(x,y,rot,k,k,()=>{
    ink([[0,0],[-13,-3,-30,-24,-23,-58],[-16,-77,7,-90,26,-61],
      [40,-42,11,-6,0,0]],213)
    blade([[-6,-12],[-15,-50,-11,-56,13,-72]],8,136,false)
    blade([[-12,-21],[-19,-50,-11,-66,-3,-73]],6.8,243,false)
    blade([[2,-13],[12,-32,23,-34,20,-65]],11,247,false)
    pair(()=>{
      ink([[0,-1],[7,-39,28,-26,45,-62],[31,-39,43,-17,0,-1]],143)
      blade([[0,2],[13,-3,34,-23,34,-38]],8,118,false)
    })
    almond([[0,4],[5,-18,-9,-24,7,-48]],10,121,1,3)
    dot(0,2,6.1,81)
  })
}
function limb(route,w=12,v=146){
  stroke(route,w,v)
  stroke(route,w*.381,59)
  stroke(route.map(p=>p.map((v,k)=>k%2?v:v+w*.194)),w*.111,173)
}
function bract(x,y,angle,u,v=u){
  place(x,y,angle,u,v,()=>{
    limb([[0,0],[12,-53,51,-85,63,-141]],7)
    almond([[9,-30],[3,-73,-60,-70,-49,-151]],28,113)
    almond([[23,-54],[54,-96,128,-87,148,-149]],32,126,-1)
    almond([[39,-80],[28,-117,-21,-159,27,-216]],27,148)
    almond([[58,-119],[103,-156,42,-204,109,-254]],32,131,-1)
  })
}
function stems(){
  limb([[232,1024],[375,950,431,873,362,736],[283,578,61,627,70,362],[74,231,89,74,232,0]],18)
  limb([[335,696],[247,602,289,480,422,451],[545,424,624,313,506,185]],10)
  limb([[76,436],[72,324,137,259,232,279],[307,295,312,353,270,386]],11)
  limb([[388,835],[395,933,268,925,177,856],[109,801,109,770,137,728]],10)
  limb([[74,312],[86,122,257,96,349,155],[389,180,421,205,486,184]],12)
}
function hips(x,y,angle,u,v=u){
  place(x,y,angle,u,v,()=>{
    const berry=(x,y,k,r)=>{
      place(x,y,r,k,k,()=>{
        dot(0,0,17,159)
        dot(1,1,14,217)
        oval(-5,5,6.6,4.7,251,-.55)
        brush([[-1,-10],[10,-9,16,2,7,10]],5.8,94)
        radial(5,()=>oval(0,3.8,1.96,4.7,103),.17)
        dot(0,0,2.4,241)
      })
    }
    limb([[0,0],[12,-42,14,-78,2,-129]],6)
    limb([[4,-20],[-9,-50,-32,-53,-53,-63]],4)
    limb([[10,-42],[18,-55,39,-67,57,-87]],4.7)
    limb([[10,-70],[-4,-80,-19,-84,-35,-101]],3.9)
    almond([[7,-20],[-6,-29,-42,-1,-83,-31]],15,141)
    almond([[9,-43],[32,-64,51,-19,93,-49]],15,146,-1,4)
    almond([[4,-25],[35,-50,37,-12,74,-8]],11.6,123,1,4)
    berry(-53,-63,.85,.1)
    berry(57,-87,1.05,.47)
    berry(-35,-101,1.02,-.26)
    berry(2,-129,.79,.64)
    berry(11,-78,.81,1.54)
  })
}
function noctua(x,y,angle,u){
  place(x,y,angle,u,u,()=>{
    pair(()=>{
      const up=[[5,-2],[18,-35,66,-57,94,-62],[86,-35,97,5,21,6],[9,9,7,5,5,-2]]
      const down=[[5,6],[20,12,56,-17,60,26],[63,66,23,49,10,40],[7,33,5,10,5,6]]
      ink(down,131);stroke(down,3.8,51)
      blade([[23,38],[42,37,48,44,55,18]],13,195,false)
      oval(31,21,12,8,207,.21);dot(30,21,6,36)
      ink(up,206);stroke(up,4.7,77)
      brush([[10,-1],[38,-14,48,-34,85,-47]],4.7,87)
      brush([[11,-4],[38,-13,62,-4,81,-29]],4.2,116)
      blade([[48,1],[72,-9,80,-14,87,-42]],6.8,72,false)
      oval(57,-29,11,8,141,-.51)
      oval(57,-29,7,5,62,-.51)
      dot(56,-29,2.4,229)
      for(let j=0;j<4;j++)dot(27+j*6,-27-j*3,2.8,96)
      stroke([[1,-18],[6,-37,2,-40,21,-59]],1.8,164)
      dot(21,-59,3.5,179)
    })
    oval(0,16,6.1,29,79)
    oval(0,-5,9.3,17,142)
    dot(0,-21,6.2,151)
    for(let i=0;i<4;i++)oval(0,12+i*7,5,1.81,223)
  })
}
function botanical(){
  const sprays=(variant)=>{
    stems()
    almond([[130,126],[172,50,239,96,301,25]],37,145,variant)
    almond([[184,42],[242,-45,284,22,386,-8]],32,104,-1)
    almond([[110,215],[210,163,227,156,312,169]],26,143,1)
    limb([[176,272],[249,247,299,236,362,243]],6)
    almond([[207,263],[243,225,250,169,322,202]],16,99,1,4)
    bud(339,241,1.06,.57)
    almond([[89,339],[69,397,153,491,172,510]],26,153)
    almond([[99,322],[179,264,163,333,229,343]],22,129)
    bract(170,574,1.35,.49)
    almond([[290,534],[376,409,422,542,564,368]],38,119)
    almond([[288,564],[348,500,411,576,490,499]],29,149)
    bract(366,473,.22,.53)
    almond([[466,434],[503,383,436,327,513,288]],21,103)

    almond([[373,789],[365,699,283,768,218,715]],32,132)
    almond([[305,900],[239,816,329,824,265,771]],25,147)
    almond([[292,899],[195,893,200,810,156,791]],17,114)
    limb([[375,877],[474,770,298,673,368,592],[407,547,432,619,419,638]],8)
    almond([[358,625],[347,693,443,692,449,779]],22,129)
    almond([[390,762],[411,827,443,798,505,811]],21,105,variant)
    hips(414,611,2.58,.51)
    almond([[505,414],[559,374,578,395,620,358]],17,114)
    limb([[521,398],[555,367,587,353,590,318]],5)
    bud(578,348,.74,.62)
    hips(201,913,-1.91,.73)
    limb([[350,895],[261,973,219,902,170,906]],7)
    almond([[337,905],[232,921,268,986,142,988]],26,104)
    almond([[281,940],[410,901,433,1027,479,971]],29,138)
    bract(86,466,-.92,.68)
    almond([[73,283],[62,192,-42,221,-56,70]],32,135,-1)
    almond([[95,200],[129,107,21,105,73,3]],29,157,1)
  }
  sprays(1)
  at(512,512,()=>sprays(-1))
  noctua(518,499,-.18,.79)
  limb([[34,885],[65,908,43,993,97,1049]],4.7)
  almond([[54,962],[69,942,80,960,126,934]],14,137)
  almond([[65,995],[56,969,7,967,-16,949]],12,153,-1,5)
  bud(73,1010,2.24,.71)
  bloom(504,186,1.14,-.24)
  apple(270,391,.82,-.79)
  apple(133,738,.87,.63,6)
  bloom(1016,698,.91,.32)
  apple(782,903,.87,-.57)
  bloom(645,226,.74,.57)
}
function bake(draw){
  plate.fill(0);draw()
  const data=Buffer.alloc(side*side)
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
    let ink=0
    const base=SS*(x+pitch*y)
    for(let i=0;i<SS;i++)for(let j=0;j<SS;j++)ink+=plate[base+i*pitch+j]
    data[y*side+x]=Math.round(ink/(5*SS*SS))*5
  }
  return data
}
function encode(pixels,w,h,name,proof=false){
  const folder=mkdtempSync(join(tmpdir(),'ntw-print-'))
  const src=join(folder,'plate.rgb')
  writeFileSync(src,pixels)
  try {
    const cmd=spawnSync('magick',['-size',w+'x'+h,'-depth','8',src,'-strip',
      ...(proof?[]:['-define','webp:lossless=true','-quality','100']),name],
      {env:{...process.env,MAGICK_THREAD_LIMIT:'1'}})
    if(cmd.status!==0)throw Error(cmd.stderr?.toString()||String(cmd.error))
  }finally{unlinkSync(src);rmdirSync(folder)}
}
function proof(mask,dir,name,base,dyed,top){
  mkdirSync(dir,{recursive:true})
  const w=1024,h=704,record=Buffer.alloc(3*w*h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const half=x>=704
    const k=half?6.4:1024/704
    const i=Math.round((x-(half?704:0))*k),j=Math.round(y*k)
    const n=half?6:2
    let a=0
    for(let v=0;v<n;v++)for(let u=0;u<n;u++)a+=mask[((j+v)&1023)*1024+((i+u)&1023)]
    const t=a/(255*n*n)
    for(let q=0;q<3;q++){
      const c=mix(mix(base[q],dyed[q],clamp(t*1.71,0,1)),top[q],clamp((t-.668)*3,0,1))
      record[(w*y+x)*3+q]=Math.round(c)
    }
  }
  encode(record,w,h,dir+'/'+name+'.png',true)
}
// The offset exposes arbitrary repeat boundaries to the regression test.
export function printPlates(x=0,y=0,dir){
  const [red,green,blue]=[trellis,damask,botanical].map(draw=>bake(()=>at(x,y,draw)))
  if(dir){
    proof(red,dir,'trellis',[202,188,144],[163,115,67],[99,53,32])
    proof(green,dir,'damask',[195,169,121],[132,69,56],[84,36,24])
    proof(blue,dir,'botanical',[225,202,157],[97,109,74],[144,53,43])
  }
  const rgb=Buffer.alloc(side*side*3)
  for(let i=0;i<side*side;i++){
    rgb[3*i]=red[i]
    rgb[3*i+1]=green[i]
    rgb[3*i+2]=blue[i]
  }
  return rgb
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [,,output='dist/map9.webp',dir]=process.argv
  encode(printPlates(0,0,dir),side,side,output)
}
