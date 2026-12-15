import {offsetHall} from './mall-hall.js'
import {upperMarket} from './mall-bridge.js'
import {roofHeight} from './mall-plan.js'
import {workshop} from './library-craft.js'
import {precinctPalette,precinctLight} from './mall-light.js'
import {machines} from './mall-escalator.js'
import {shopFront} from './mall-shop.js'
import {photoCabinet} from './mall-print.js'
import {mallCourt} from './mall-court.js'
import {lightbox} from './mall-lightbox.js'

const {PI,sin,cos,min,max,abs,round,exp,hypot}=Math
const TAU=2*PI,both=[-1,1]
const down=[0,0,-1],up=[0,0,1],front=[0,-1,0]
const clip=t=>max(0,min(1,t))
const scaled=(a,m)=>[a[0]*m,a[1]*m,a[2]*m]
const shade=(d,w,p=.57)=>1-p*exp(-max(0,d)/w)

function floorPlate(g,left,right,start,end,z,service=false){
  const c=g.c,p=g.palette
  const floor=(q)=>{
    const x=q[0],y=q[1],u=abs(x-c.centerX)
    if(service)return shade(1.446-u,.151,.57)
    let factor=shade(c.retail-u,.222,.561)
    if(u>1.49)factor*=shade(min(y-c.south,c.north-y),.174)
    if(z>0){
      const cross=max(abs(y-c.centerY)-c.bridge,0)
      const court=min(y-c.wellStart,c.wellEnd-y)
      if(cross>0&&court>0)factor*=shade(u-c.voidWidth,.104,.387)
      else if(u<c.voidWidth)factor*=shade(abs(min(abs(y-c.centerY)-c.bridge,court)),.134,.344)
      return factor
    }
    const ramp=max(c.inStart-y,y-c.outEnd)
    if(ramp<1.589){
      const high=max(0,min(y-c.inStart,c.outEnd-y))
      factor*=shade(max(ramp-1.071,u-1.594),.181+.106*high,.616*clip(1.13-.106*high))
    }
    const b=y<c.centerY?c.first:c.last
    factor*=shade(max(abs(x-b.x)-.836,abs(y-b.y-.438)-.44),.237,.807)
    const dx=abs(x-c.desk.x)-1.77,dy=abs(y-c.desk.y)-1.132
    factor*=shade(max(dx,dy,(dx+dy+.523)*.707),.164,.832)
    factor*=shade(hypot(x-c.fountain.x,y-c.fountain.y)-c.fountain.r,.197,.711)
    return factor
  }
  const uv=([x,y])=>[x-c.centerX+64*(service?3:p.floorMat===320?c.chevron:-1),y-c.centerY]
  const step=c.wing?(z?.48:.361):(z?.428:.323)
  g.surface([left,start,z],[right,start,z],[left,end,z],[right,end,z],up,
    service?320:p.floorMat,service?scaled(p.stone,.717):p.floor,service?.31:step,floor,uv)
}
function soffit(g,left,right,start,end,z,lit=true){
  const p=g.palette
  g.slab((left+right)*.5,(start+end)*.5,z,right-left,end-start,p.ceiling,323,.527,
    (q)=>shade(min(q[0]-left,right-q[0],q[1]-start,end-q[1]),.163,lit?.399:.174),down)
}

// The white timber rails are screwed to sockets through the stone cap.
// Outside the rail, profiled fascia panels conceal the slab edge and a
// two-part air return below the cap. The glass never reaches the floor.
function parapet(g,length){
  const p=g.palette,c=g.c
  const drop=c.upper-c.soffit
  const n=max(1,round(length/1.316)),pitch=length/n
  const left=-length*.5
  g.panel(0,-.021,-drop*.5,length,drop,p.wall,322,.477)
  g.block(0,.034,-.078,length,.134,.116,p.pier,322)
  g.block(0,.039,-.183,length,.131,.054,p.wall,321)
  g.card(0,-.023,-.247,length,.041,p.iron,328)
  g.block(0,.021,-drop+.081,length,.137,.137,p.pier,322)
  g.block(0,.044,-drop+.013,length,.161,.021,p.paint,20)
  g.block(0,.144,.069,length,.254,.138,p.granite,322)
  g.block(0,.144,.156,length,.277,.038,p.pier,322)
  g.block(0,.141,.196,length,.072,.054,p.bronze,330)
  g.block(0,.141,1.005,length,.06,.044,p.bronze,330)
  g.rod([left,.141,1.064],[-left,.141,1.064],.046,p.cherry,333,10)
  for(let i=0;i<=n;i++){
    const x=left+pitch*i
    g.block(x,.141,.619,.034,.064,.874,p.zinc,330)
    g.block(x,.141,.241,.069,.081,.12,p.bronze,330)
    if(i<n)g.glaze(x+pitch*.5,.141,.602,pitch-.027,.779,71)
  }
}
function decks(g){
  const c=g.c,{centerX:X,voidWidth:W,retail:R,south,north,wellStart:A,wellEnd:B,inEnd:U,outStart:D,upper,soffit:S}=c
  const panel=(l,r,s,e)=>{
    floorPlate(g,X+l,X+r,s,e,upper)
    soffit(g,X+l,X+r,s,e,S)
  }
  floorPlate(g,X-R,X+R,south,north,0)
  for(const [s,e] of [[south,A],[U,D],[B,north]])panel(-R,R,s,e)
  for(const k of both){
    const l=k<0?-R:W,r=k<0?-W:R
    soffit(g,X+l,X+r,south,north,c.cap)
    for(const [s,e] of [[A,U],[D,B]]){
      panel(l,r,s,e)
      parapet(g.frame(X+k*W,(s+e)*.5,upper,k*PI*.5),e-s)
    }
  }
  for(const [y,a] of [[A,PI],[B,0]])parapet(g.frame(X,y,upper,a),2*W)
  for(const [y,a] of [[U,0],[D,PI]]){
    const opening=1.647
    for(const k of both)parapet(g.frame(X+k*(W+opening)*.5,y,upper,a),W-opening)
  }
}

function pier(g,h,top){
  const p=g.palette
  const r=top?.201:.244
  g.lathe(0,0,0,[[r+.047,.002,.57],[r+.047,.161],[r+.036,.176],[r+.011,.186]],p.slate,322,12)
  g.lathe(0,0,0,[[r+.013,.164,.621],[r+.013,.196],[r,.214],[r,.688],
    [r,h-.514],[r,h-.228],[r+.033,h-.194],[r+.054,h-.176],[r+.054,h]],p.pier,322,12)
  for(const z of [.762,h-.394]){
    g.lathe(0,0,z,[[r+.004,0],[r+.006,.019],[r+.004,.031]],p.bronze,330,12)
  }
  if(!top)g.spot(0,0,.0055,1.16,1.16)
}
function columns(g){
  const c=g.c
  for(const k of both){
    const y=[c.wellStart+.39,c.inStart+2.123,c.inEnd-.486,c.outStart+.486,c.outEnd-2.123,c.wellEnd+.674]
    for(const u of y){
      const x=c.centerX+k*(c.voidWidth+.629)
      pier(g.frame(x,u,0,0),c.soffit,false)
      pier(g.frame(x,u,c.upper,0),c.cap-c.upper,true)
    }
  }
}

function shadeSail(g,x,start,end,index){
  const c=g.c,p=g.palette
  const width=2*c.voidWidth-1.041
  const a=c.cap-.119,b=c.cap+.056
  const profile=(u,v)=>a+(b-a)*v-.927*sin(PI*u)-.306*sin(PI*v)
  const point=(u,v)=>[x+(u-.5)*width,start+(end-start)*v,profile(u,v)]
  const mat=index%3?scaled(p.porcelain,.813):scaled(p.paint,1.74)
  const m=18,n=5
  for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
    const u=i/m,v=j/n
    const sx=-.927*PI*cos(PI*u)/width,sy=(b-a-.306*PI*cos(PI*v))/(end-start)
    const s=1/hypot(1,sx,sy),N=[sx*s,sy*s,-s]
    const row=g.vertex(point(u,v),N,334,u,v,mat,1,scaled(mat,.689+.271*sin(PI*u)))
    if(i&&j)g.api.quad(row-m-2,row-m-1,row-1,row)
  }
  for(const v of [0,1]){
    for(const u of [0,1]){
      const q=point(u,v)
      g.rod(q,[x+(u-.5)*c.voidWidth*2,q[1],c.cap-.08],.008,p.stainless,330,5)
    }
  }
}
function roof(g){
  const c=g.c,p=g.palette,{centerX:X,south:A,north:B,voidWidth:W,cap,pitch}=c
  const rise=x=>c.roof?roofHeight(c,x):cap+pitch*(c.canopy===2?1-x*(.401+.599*x):1-x)
  const rows=c.roof?c.roof.length-1:c.canopy===2?4:3,count=2*c.bays
  const edge=(x,k)=>X+k*x*W
  const haze=c.wing==='lantern'?.704:c.roof?.876:1
  for(const k of both){
    for(let i=0;i<rows;i++){
      const u=i/rows,v=(i+1)/rows
      const x=edge(u,k),y=edge(v,k),z=rise(u),t=rise(v)
      const slope=(t-z)/(y-x),f=1/hypot(1,slope)
      g.surface([x,A,z],[y,A,t],[x,B,z],[y,B,t],[f*slope,0,-f],324,p.white,5,null,
        ([dx,dy])=>[(dx-X)/W*rows,(dy-A)*count/(B-A)],scaled([.819,1.059,1.223],haze*(.847+.317*g.profile.lighting)))
      g.block(y,(A+B)*.5,t-.051,.064,B-A,.143,p.porcelain,20)
      for(const end of [A,B]){
        const n=end===A?[0,1,0]:front
        g.surface([x,end,cap],[y,end,cap],[x,end,z],[y,end,t],n,321,p.wall,.619)
      }
    }
    g.block(X+k*W,(A+B)*.5,cap-.148,.354,B-A,.315,p.wall,321)
    g.block(X+k*(W-.127),(A+B)*.5,cap-.297,.194,B-A,.051,p.paint,20)
    g.block(X+k*(W-.206),(A+B)*.5,cap-.231,.027,B-A,.093,p.pier,322)
  }
  g.block(X,(A+B)*.5,rise(0)-.037,.104,B-A,.179,p.porcelain,20)
  if(c.wing==='crossing'){
    g.block(X,(A+B)*.5,rise(0)-.168,.359,B-A,.196,p.zinc,330)
    for(const k of both)g.block(X+k*.167,(A+B)*.5,rise(0)-.047,.047,B-A,.096,p.bronze,330)
  }
  for(let j=0;j<=count;j++){
    const y=A+j*(B-A)/count
    for(const k of both){
      const segments=c.roof||c.canopy===2?rows:1
      for(let i=0;i<segments;i++){
        const s=i/segments,t=(i+1)/segments
        g.rod([edge(s,k),y,rise(s)-.067],[edge(t,k),y,rise(t)-.067],j%2?.037:.061,p.porcelain,20,6)
      }
      if(!(j%2)){
        g.rod([edge(1,k),y,cap-.227],[edge(.6,k),y,rise(.6)-.114],.046,p.pier,20,7)
        g.rod([edge(.62,k),y,rise(.62)-.123],[edge(.307,k),y,cap-.13],.023,p.zinc,330,6)
      }
    }
    if(j%2===0){
      g.rod([X-W,y,cap-.117],[X+W,y,cap-.117],.026,p.stainless,330,6)
      g.rod([X,y,cap-.117],[X,y,rise(0)-.06],.018,p.zinc,330,6)
    }
  }
  if(c.sails){
    for(const i of [1,c.bays-2]){
      const y=A+i*c.bay
      shadeSail(g,X,y+.184,y+c.bay-.166,i)
    }
  }
}

function grille(g,x,y,z,w,h){
  const p=g.palette
  g.card(x,y,z,w,h,p.zinc,328)
  for(const k of both){
    g.block(x,y-.009,z+k*h*.5,w+.039,.02,.021,p.pier,20)
    g.block(x+k*w*.5,y-.009,z,.02,.02,h,p.pier,20)
  }
}
// A corner case in the entrance court is only visible from the booth
// by way of the silvered panel. The same advert is on its right side.
function portraitCase(g,k){
  const c=g.c,p=g.palette,R=c.retail
  const w=min(1.043,(R-8.112)*.956),h=w*1.366,post=1.43-h*.5-.068
  const q=g.rel(k*(R-.521),-.608,1.43,k*PI*.25)
  // Keep the diffuser at the front of a hollow 14 cm case. A sheet
  // immediately over an opaque back would z-fight down the long,
  // reflected optical path on lower precision render targets.
  q.block(0,.102,0,w+.12,.037,h+.147,p.zinc,330,.009)
  for(const s of both){
    q.block(0,.016,s*(h*.5+.03),w+.12,.14,.06,p.iron,331)
    q.block(s*(w*.5+.03),.016,0,.06,.14,h,p.iron,331)
  }
  lightbox(q,'friends',0,-.058,0,w,h,[.629,.679,.651])
  q.glaze(0,-.065,0,w+.005,h+.005)
  for(const s of both){
    q.block(0,-.053,s*(h*.5+.019),w+.082,.029,.03,p.stainless,330,.005)
    q.block(s*(w*.5+.019),-.053,0,.03,.029,h+.01,p.stainless,330,.005)
    q.block(s*w*.307,.069,-1.427+post*.5,.059,.071,post,p.zinc,330)
    q.block(s*w*.307,.069,-1.398,.184,.174,.059,p.iron,331)
  }
  q.spot(0,.036,-1.425,w*1.51,.713)
}
function gable(g){
  const c=g.c,p=g.palette
  const R=c.retail,H=c.cap,bottom=c.soffit
  const span=1.446
  if(g.Y===c.south)portraitCase(g,-c.sign)
  for(const k of both){
    const width=R-span,x=k*(R+span)*.5
    g.panel(x,0,bottom*.5,width,bottom,p.wall,322,.436)
    g.block(x,-.036,.123,width,.081,.246,p.slate,322)
    g.block(x,-.038,.269,width,.094,.048,p.granite,322)
    g.block(x,-.019,1.137,width,.039,.037,p.border,322)
    g.block(x,-.013,1.19,width,.027,.014,p.bronze,330)
    g.block(k*1.451,-.037,1.173,.096,.117,2.346,p.zinc,330)
    grille(g,k*3.23,-.025,2.771,1.824,.34)
    for(let j=0;j<2;j++){
      const q=g.rel(k*(5.967+j*1.263),-.051)
      q.card(0,0,1.166,1.191,2.313,p.paint,20)
      q.block(0,-.022,1.694,.582,.042,.606,p.zinc,330)
      q.card(0,-.044,1.694,.524,.574,p.iron,32)
      q.block(k*.364,-.061,.954,.173,.072,.273,p.zinc,330)
      q.block(0,-.016,.156,1.163,.031,.251,p.stainless,43)
      for(const m of both)q.block(m*.598,-.042,1.166,.047,.076,2.313,p.zinc,330)
    }
  }
  g.panel(0,0,(bottom+2.327)/2,span*2,bottom-2.327,p.wall,322,.364)
  g.block(0,-.043,2.332,span*2,.123,.082,p.zinc,330)
  g.card(0,-.016,2.666,1.163,.293,p.evergreen,20,[.009,.143,.066])
  g.label('EXIT',0,-.023,2.665,.155,p.paper,1.047,{emissive:true,tracking:.138})
  const h=H-c.upper
  g.panel(0,0,c.upper+h*.5,2*R,h,p.wall,321,.496)
  g.block(0,-.031,c.upper+.183,2*R,.071,.366,p.slate,322)
  for(const side of both){
    const x=side*R*.638,w=R*.549
    const h=2.414,z=c.upper+h*.5+.35
    g.card(x,-.034,z,w,h,p.navy,32)
    for(let j=0;j<=4;j++)g.block(x+w*(j*.25-.5),-.069,z,.042,.093,h,p.zinc,330)
    for(const off of [-1,.623,1])g.block(x,-.069,z+off*h*.5,w,.094,.053,p.paint,20)
    for(let i=0;i<17;i++)g.card(x,-.036,c.upper+2.718-i*.121,w,.032,p.trim,20)
  }
  const z=c.upper+1.754
  g.block(0,-.047,z,5.763,.094,1.484,p.pier,322)
  g.block(0,-.109,z,5.579,.052,1.296,p.paint,20)
  g.label(c.house,0,-.141,z+.119,.354,p.ivory,5.261,{font:'serif',tracking:.131})
  g.label('SHOPPING CENTRE',0,-.141,z-.321,.127,p.ivory,4.412,{font:'regular',tracking:.29})
}
// The service doors stand back against the rails. Form a real opening
// for the long wired vision panel instead of applying a dark rectangle.
function holdOpen(g,k){
  const p=g.palette,c=g.c
  const side=k*(g.Y>c.centerY?1:-1)
  const q=g.rel(side*2.169,-.173,0,-side*(.014+.022*g.profile.age))
  const colour=[p.paint,p.wine,p.pier,p.granite][c.styleIndex]
  const coat=c.styleIndex===3?333:321
  const centre=-side*.315,left=centre-.106,right=centre+.106
  const leaf=(x,X,z,Z)=>q.block((x+X)*.5,0,(z+Z)*.5,X-x,.048,Z-z,colour,coat)
  leaf(-.681,left,.014,2.258)
  leaf(right,.681,.014,2.258)
  leaf(left,right,.014,1.158)
  leaf(left,right,1.947,2.258)
  // Sample the continuous skin on both sides of the vision panel.
  // A single light sample per structural stile leaves a false seam.
  const stain=([x,y,z])=>{
    const lip=max(abs(x-centre)-.113,abs(z-1.552)-.41)
    const plate=max(abs(x+side*.562)-.044,abs(z-1.046)-.15)
    return shade(z,.136,.293)*shade(lip,.042,.326)*shade(plate,.056,.321)
  }
  const X=[-.681,left,right,.681],Z=[.014,1.158,1.947,2.258]
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    if(i===1&&j===1)continue
    q.surface([X[i],-.025,Z[j]],[X[i+1],-.025,Z[j]],
      [X[i],-.025,Z[j+1]],[X[i+1],-.025,Z[j+1]],front,coat,colour,.217,stain)
  }
  // Brushed kick and push plates, a short return lever and an
  // enamelled circular notice. The edge strip catches the tube light.
  q.block(-side*.679,-.001,1.135,.006,.056,2.242,p.zinc,330)
  q.card(0,-.026,.156,1.317,.263,p.stainless,330)
  q.card(0,-.0266,.289,1.317,.004,p.nickel,330)
  const handle=-side*.562
  q.block(handle,-.031,1.046,.089,.012,.311,p.stainless,330)
  q.disc(handle,-.038,1.108,.019,p.iron,331,9)
  q.disc(handle,-.039,1.108,.016,p.nickel,330,9)
  q.card(handle,-.04,1.108,.003,.018,p.rubber)
  q.pipe([[handle,-.034,.989],[handle,-.071,.989],[handle+side*.005,-.083,.989],
    [handle+side*.018,-.091,.989],[handle+side*.129,-.091,.989],
    [handle+side*.141,-.085,.989],[handle+side*.146,-.071,.989],
    [handle+side*.146,-.049,.989]],.013,p.nickel,330,7)
  q.disc(side*.093,-.027,1.561,.096,p.paper,20,20)
  q.disc(side*.093,-.028,1.561,.091,[.024,.117,.274],20,20)
  for(const [j,label] of ['Automatic','fire door','keep clear'].entries()){
    q.label(label,side*.093,-.029,1.561+(1-j)*.033,.022,p.paper,.141,{font:'regular'})
  }
  for(const d of both){
    q.block(centre+d*.107,-.028,1.553,.031,.023,.852,p.trim,20)
    q.block(centre,-.028,1.553+d*.41,.186,.023,.032,p.trim,20)
    q.card(centre+d*.091,-.04,1.553,.004,.791,p.zinc,330)
    q.card(centre,-.04,1.553+d*.393,.182,.005,p.zinc,330)
    q.screw(handle,-.038,1.047+d*.135,.003)
    for(const z of [.052,.266])q.disc(d*.636,-.027,z,.004,p.iron,20,6)
  }
  let index
  for(const v of [0,1])for(const u of [0,1]){
    index=q.vertex([centre+(u-.5)*.212,-.018,1.158+v*.789],front,329,2+u,v,p.white,1,p.white)
  }
  q.api.decal(index-3,index-2,index-1,index)
  g.block(side*2.927,-.081,1.153,.117,.169,2.306,p.zinc,330)
  g.block(side*2.95,-.151,1.157,.041,.067,2.314,p.trim,20)
  for(const z of [.223,1.158,2.061]){
    q.card(side*.656,-.027,z,.057,.123,p.zinc,330)
    q.lathe(side*.689,-.019,z-.071,[[.012,0],[.016,.005],[.016,.068],[.012,.071],
      [.016,.073],[.016,.137],[0,.142]],p.stainless,330,7)
    for(const d of both)q.disc(side*.641,-.028,z+d*.041,.004,p.nickel,330,6)
  }
  const r=q.rel(side*.378,0,2.176)
  r.block(0,-.061,0,.319,.077,.079,p.zinc,330)
  r.card(0,-.101,0,.295,.052,p.stainless,330)
  r.card(-.096,-.102,0,.066,.029,p.ivory,20)
  r.rod([-.086*side,-.068,.022],[-.086*side,-.068,.073],.013,p.zinc,330,6)
  r.rod([-.086*side,-.068,.068],[.142*side,-.243,.068],.011,p.stainless,330,6)
  r.rod([.142*side,-.243,.068],[.401*side,-.277,.116],.011,p.zinc,330,6)
  r.block(side*.396,-.277,.122,.083,.047,.021,p.zinc,330)
}
function serviceBoxes(g,side){
  const p=g.palette
  const q=g.rel(side*.847,0,0)
  for(const k of both){
    const x=k*.158,w=k>0?.249:.297,h=k>0?.378:.483
    q.rod([x,-.027,1.739],[x,-.027,2.682],.0145,p.stainless,330,7)
    q.block(x,-.063,1.632,w,.114,h,p.zinc,330)
    q.card(x,-.121,1.632,w-.017,h-.017,p.iron,331)
    q.card(x,-.122,1.632,w-.023,h-.024,p.pier,321)
    q.card(x,-.123,1.702,w*.567,.057,p.paper)
    q.label(k>0?'SERVICES':'LIGHTING',x,-.124,1.702,.016,p.ink,w*.491)
    q.disc(x+.056,-.124,1.561,.014,p.zinc,330,7)
    q.card(x+.056,-.125,1.561,.003,.017,p.ink)
    for(const z of [1.971,2.339,2.574])q.block(x,-.023,z,.056,.046,.017,p.trim,330)
  }
}
export function service(g){
  const p=g.palette,enter=g.Y===0
  for(const k of both){
    const q=g.rel(k*1.446,3,0,k*PI*.5)
    q.panel(0,0,1.38,6,2.76,p.wall,321,.291,([x,y,z])=>
      shade(z,.271)*shade(2.76-z,.129,.333)*shade(abs(z-1.026),.089,.53))
    q.block(0,-.026,.085,6,.053,.17,p.slate,322)
    q.block(0,-.034,.169,6,.069,.023,p.paint,20)
    q.block(0,-.018,1.008,6,.036,.134,p.trim,20)
    q.block(0,-.057,1.008,6,.062,.093,p.walnut,333)
    q.rod([-3,-.068,1.046],[3,-.068,1.046],.027,p.oak,333,9)
    q.block(0,-.061,2.703,6,.123,.112,p.wall,321)
    q.block(0,-.061,2.628,6,.079,.014,p.trim,20)
    for(const x of [-2.57,-1.69,-.78,.09,.97,1.891,2.577]){
      q.card(x,-.089,1.0,.019,.069,p.zinc,330)
      q.disc(x,-.09,.998,.006,p.nickel,330,6)
    }
    if(k===g.c.sign){
      q.block(.19,-.038,1.703,1.054,.063,.664,p.zinc,330)
      q.card(.19,-.072,1.703,.995,.613,p.wall,20)
      q.card(.19,-.073,1.831,.951,.233,p.burgundy)
      q.label('STAFF ONLY',.19,-.075,1.826,.091,p.paper,.881)
      q.label('Keep this passage clear',.19,-.075,1.598,.059,p.ink,.861,{font:'regular'})
    }else if(g.profile.complexity>.236)serviceBoxes(q,enter?-k:k)
    holdOpen(q,k)
  }
  const lintel=g.rel(0,enter?5.901:.099,0,enter?0:PI)
  lintel.block(0,0,2.322,2.702,.112,.082,p.zinc,330)
  lintel.block(0,-.061,2.292,2.699,.014,.017,p.trim,20)
  lintel.rect(0,.026,.004,2.694,.167,p.zinc,330)
  for(const k of both)lintel.rect(0,k*.041,.005,2.663,.006,p.iron,331)
  g.slab(0,3,2.76,2.892,6,p.ceiling,323,.366,null,down)
}

export function twinTube(g,x,y,z,lamp){
  const q=g.rel(x,y,z),p=g.palette
  q.block(0,0,.043,1.187,.342,.065,p.porcelain)
  q.block(0,0,.008,1.151,.319,.018,p.zinc,330)
  for(const k of both){
    q.block(0,k*.157,-.012,1.178,.025,.048,p.trim,20)
    q.block(k*.571,0,-.013,.028,.316,.049,p.trim,20)
    const v=k*.071
    q.rod([-.531,v,-.033],[.531,v,-.033],.017,p.paper,21,10,lamp)
    for(const j of both){
      q.block(j*.545,v,-.029,.026,.057,.063,p.porcelain,20)
      q.rod([j*.531,v,-.033],[j*.514,v,-.033],.019,p.zinc,330,6)
      const y=v+j*.069
      q.surface([-.53,v,0],[.53,v,0],[-.53,y,-.033],[.53,y,-.033],
        [0,-j*.435,-.9],21,p.white,2,null,null,scaled(lamp,j===k?.363:.54))
    }
  }
  for(const u of [-.491,0,.491]){
    q.block(u,0,-.059,.017,.32,.013,p.stainless,330)
    for(const k of both)q.block(u,k*.156,-.044,.017,.014,.026,p.zinc,330)
  }
}

function shell(g){
  const c=g.c,X=c.centerX
  decks(g)
  roof(g)
  columns(g)
  gable(g.frame(X,c.south,0,PI))
  gable(g.frame(X,c.north,0,0))
  if(c.halls)for(const h of c.halls)offsetHall(g,h)
  else{
    service(g.frame(X,0,0,0))
    service(g.frame(X,c.north,0,0))
    for(const start of [0,c.north])floorPlate(g,X-1.446,X+1.446,start,start+6,0,true)
  }
  const q=g.frame(g.room.exit,g.room.depth-.04,0,0)
  for(const k of both)q.block(k*1.318,0,1.38,.256,.078,2.76,g.palette.wall,321)
  q.block(0,0,2.499,2.384,.078,.522,g.palette.wall,321)
}

function fixtures(g){
  const c=g.c,p=g.palette
  for(const f of c.fixtures){
    const {x,y,z,color,power}=f
    const lamp=scaled(color,power?1.688:.024)
    if(f.kind==='inset'){
      g.lathe(x,y,z,[[0,0],[.101,.003],[.111,.012],[.147,.01],[.148,.047]],p.zinc,330,8)
      g.lathe(x,y,z-.001,[[0,0],[.095,0],[.102,.003]],p.paper,21,8,lamp)
    }else if(f.kind==='globe'){
      const top=c.roof?roofHeight(c,0):c.cap+c.pitch
      g.rod([x,y,z],[x,y,top-.129],.011,p.bronze,330,6)
      g.lathe(x,y,z,[[0,-.174],[.053,-.165],[.104,-.138],[.144,-.097],[.171,-.028],
        [.172,.033],[.153,.084],[.104,.136],[0,.152]],p.paper,21,22,lamp)
      g.lathe(x,y,z,[[.139,.093],[.132,.112],[.046,.164],[.031,.252]],p.bronze,330,10)
    }else{
      twinTube(g,x,y,z,lamp)
    }
  }
  // Twin grilles on the upper ceiling share a voice-coil circuit.
  const {x,y,z}=c.pa
  for(const k of both){
    g.lathe(x,y+k*.222,z,[[0,.003],[.099,.003],[.118,0],[.142,.001],[.143,.039]],p.zinc,330,12)
    g.lathe(x,y+k*.222,z-.005,[[0,0],[.112,.001]],p.zinc,328,12)
  }
}
export function buildMall(room,api){
  const light=precinctLight(room)
  const kit={...api,light:(x,y,z,n)=>light([x,y,z],n)}
  const g=workshop(room,kit,light,precinctPalette(room))
  shell(g)
  fixtures(g)
  wayfinding(g)
  machines(g)
  for(const store of g.c.stores)shopFront(g,store)
  mallCourt(g)
  if(g.c.island)upperMarket(g)
  photoCabinet(g,g.c.first,false)
  photoCabinet(g,g.c.last,true)
}
// The art panel is made from printed sailcloth and hemmed over a
// weighted bar. It hangs in the void on each side of the light well.
function streamer(g,x,y,h){
  const p=g.palette,width=.841,H=h-.442
  const q=g.frame(x,y,g.c.cap-.321,0)
  q.rod([-.502,0,0],[.502,0,0],.022,p.bronze,330,7)
  for(const k of both){
    q.rod([k*.361,0,.216],[k*.361,0,0],.008,p.zinc,330,6)
    q.disc(k*.362,-.024,-.027,.017,p.brass,330,9)
  }
  const m=7,n=10
  for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
    const u=i/m,v=j/n
    const a=PI*u,b=PI*v
    const dy=.018*sin(3*a+.684*b)*sin(b)+.031*sin(b)*sin(a)
    const dx=.112*cos(3*a+.684*b)*sin(b)+.087*sin(b)*cos(a)
    const normal=[dx,-1,.056*cos(b)*sin(a)]
    const row=q.vertex([(u-.5)*width,dy,-H*v-.012*sin(a)*v],normal,339,u,1-v,p.white)
    if(i&&j)q.api.quad(row-m-2,row-m-1,row-1,row)
  }
  q.rod([-.408,0,-H],[.408,0,-H],.012,p.bronze,330,6)
}

// The approach to the upper landing is also inexplicably marked "G".
function directory(g,x,y,z,drop){
  const q=g.frame(x,y,z,0),p=g.palette,c=g.c
  const background=c.way?p.wine:p.evergreen
  const firstFloor=z>c.upper&&g.profile.weirdness<.213
  for(const k of both){
    q.rod([k*1.094,0,.212],[k*1.094,0,drop],.013,p.zinc,330,7)
    q.lathe(k*1.094,0,.213,[[.053,0],[.053,.034],[.019,.051]],p.bronze,330,8)
  }
  q.block(0,0,0,2.673,.129,.451,p.bronze,330,.018)
  for(const k of both){
    const s=k>0?q:q.rel(0,0,0,PI)
    s.card(0,-.066,0,2.598,.398,background)
    s.card(-1.096,-.068,0,.324,.332,p.ivory)
    s.label(firstFloor?'1':'G',-1.096,-.07,0,.211,background,.278)
    s.label(c.way?'Central Court':'North Court',.058,-.068,.064,.148,p.ivory,1.744,{font:'regular'})
    s.label(firstFloor?'First floor':'Ground floor',.058,-.068,-.101,.079,p.ivory,1.632,{font:'regular',tracking:.086})
    s.label(c.way?'→':'←',1.081,-.068,0,.151,p.paper,.247)
  }
}
function wayfinding(g){
  const c=g.c
  if(c.flags){
    for(const k of both)for(const y of [c.south+c.bay,c.north-c.bay]){
      streamer(g,c.centerX+k*(c.voidWidth-.814),y,c.cap-c.upper-.607)
    }
  }
  const y=c.centerY+c.bay*.5,z=c.cap-.722
  directory(g,c.centerX,y,z,c.cap-z-.116)
  directory(g,c.centerX+c.sign*(c.voidWidth+2.223),c.first.y-.896,c.soffit-.603,.603)
}
