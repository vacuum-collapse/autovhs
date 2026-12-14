
// The bearing points come from the same unequal radial survey as the
// ground floor. Heights here are structural, so a bay can hold a second
// storey, a stone vault or a roof truss without stretching the fittings.
const {sin,cos,hypot,sqrt,min,max,round,abs,PI}=Math
const both=[-1,1],down=[0,0,-1],up=[0,0,1],front=[0,-1,0]
const zinc=[.574,.587,.565],dark=[.054,.05,.042],ebony=[.025,.022,.019]
const verdigris=[.116,.189,.127],brass=[.494,.321,.135],bronze=[.173,.096,.043]
const oak=[.294,.134,.056],wood=[.423,.219,.098],blackwood=[.132,.074,.04]
const old=[.654,.612,.527],plaster=[.824,.787,.698],stone=[.671,.612,.512]
const cement=[.423,.439,.439],green=[.042,.174,.123],sea=[.082,.229,.224]
const red=[.401,.136,.092],blue=[.093,.146,.204],white=[1,1,1]
const mix=(p,q,t)=>p.map((x,i)=>x+t*(q[i]-x))
const scale=(v,s)=>v.map(x=>s*x)
const minus=(p,q)=>p.map((x,i)=>x-q[i])
const unit=p=>scale(p,1/(hypot(...p)||1))
const tileUV=v=>[v[0],v[2]]
const floorUV=q=>[q[0],q[1]]
const span=(b,y)=>b.inner+(b.outer-b.inner)*(y-b.start)/(b.end-b.start)
const norm=(a,b,c)=>{
  const [x,y,z]=minus(b,a),[u,v,w]=minus(c,a)
  return unit([y*w-z*v,z*u-x*w,x*v-y*u])
}

function globe(g,x,y,h,r,emission){
  const {p,d,api}=g
  const n=14,rows=7
  for(let i=0;i<=rows;i++){
    const t=-PI*.5+PI*i/rows
    for(let j=0;j<=n;j++){
      const a=j*2*PI/n
      const u=sin(a)*cos(t),v=cos(a)*cos(t),w=sin(t)
      const idx=api.vert(p(x+r*u,y+r*v,h+r*w),d(u,v,w),712,j/n,i/rows,emission)
      if(i&&j)api.quad(idx-n-2,idx-n-1,idx-1,idx)
    }
  }
}


// From below, the reflector and its baffle are both round. Filling a
// circular can with a square panel leaves an impossible open corner.
function baffle(g,x,y,z,r,light){
  const n=20
  for(let i=0;i<=n;i++){
    const a=2*PI*i/n
    g.api.vert(g.p(x+r*cos(a),y+r*sin(a),z),down,21,.5+.5*cos(a),.5+.5*sin(a),light)
    const idx=g.api.vert(g.p(x,y,z),down,21,.5,.5,light)
    if(i)g.api.quad(idx-3,idx-2,idx-1,idx)
  }
}
export function radialLight(c,bay,g,power){

  const f=g.sub(0,0,-bay.arc),h=c.height,z=h-.48
  if(c.family===2){
    // Pendant cans have an opaque baffle above the reflector throat.
    f.rod([0,3.77,z+.12],[0,3.77,h],.026,zinc,43)
    f.rod([0,3.77,z-.016],[0,3.77,z+.28],.241,dark,40,16)
    f.rod([0,3.77,z-.031],[0,3.77,z],.251,zinc,43,16)
    baffle(f,0,3.77,z-.031,.246,[.018,.021,.023])
    baffle(f,0,3.77,z-.032,.191,scale([1.54,1.743,1.776],power*2.8))
  }else{
    const tint=c.family===1?[1.627,1.265,.794]:c.family===3?[.934,1.113,1.162]:[1.078,1.042,.946]
    f.rod([0,3.77,z+.126],[0,3.77,h],.016,bronze,31,8)
    f.rod([0,3.77,z+.136],[0,3.77,z+.256],.081,brass,31,14)
    f.rod([0,3.77,z+.131],[0,3.77,z+.169],.121,bronze,31,14)
    globe(f,0,3.77,z,.198,scale(tint,power*2.31))
  }
}

function valance(c,b,g){
  const l=b.inner,r=b.start,h=c.height
  const p=g.sub(0,0,-b.arc)
  const stoneBay=c.family===1,wet=c.family===3
  const m=wet?709:stoneBay?705:707
  const dye=wet?sea:stoneBay?stone:cement
  const x=c.family===2?.38:.302
  p.block(0,c.notch,.5*h,x*2,.583,h,dye,m)
  p.block(0,c.notch,.109,2*x+.072,.66,.218,wet?green:dark,44)
  p.block(0,c.notch,1.191,2*x+.036,.628,.067,wet?sea:bronze,31)
  if(stoneBay){
    // Clustered engaged shafts on the face of the polygonal pier.
    const spring=3.386
    for(const s of [-1,0,1]){
      const u=.185*s,v=c.notch-(s?.322:.354),R=s?.076:.117
      p.rod([u,v,.22],[u,v,spring],R,stone,151,12)
      for(const [z,t,q] of [[.25,.126,1.23],[.397,.037,1.16],[3.068,.059,1.18],[3.167,.121,1.32]])
        p.rod([u,v,z],[u,v,z+t],R*q,z===.397?brass:old,z===.397?31:151,12)
    }
    p.block(0,c.notch-.083,3.327,.811,.816,.104,stone,151)
    p.block(0,c.notch-.084,3.403,.871,.903,.049,old,151)
    p.block(0,c.notch-.076,.137,.881,.954,.274,dark,44)
    p.block(0,c.notch-.076,.293,.826,.907,.054,old,151)
    p.panel(0,c.notch-.296,(h+3.45)*.5,.507,h-3.45,old,703,.39)
  }else{
    p.panel(0,c.notch-.295,(h+1.29)*.5,.492,h-1.29,dye,m,.39)
    p.block(0,c.notch,h-.174,x*2+.145,.784,.348,dye,m)
    if(wet)p.block(0,c.notch,1.284,.719,.681,.094,old,709)
  }
  p.block(0,(c.notch+3.26)/2,h-.159,.298,c.notch-3.14,.318,dye,m)
  p.block(0,(c.notch+3.26)/2,h-.342,.197,c.notch-3.144,.049,stoneBay?brass:dark,31)
  if(!stoneBay){
    g.block(0,r,h-.162,2*l+.12,.372,.322,dye,m)
    g.block(0,r,h-.354,2*l+.09,.291,.071,wet?wood:blue,40)
  }
}

// A slightly pointed cross-section. Wedge width is sampled independently
// at each rib so it is still possible to use a splayed external wall.
function arch(c,b,y,t,reveal=0){
  const a=PI*(t-.5),u=sin(a)
  const width=span(b,y)-reveal
  const v=(.274+.726*abs(u)),f=sqrt(max(0,(1-v*v)/(1-.274*.274)))
  return [u*width,y,3.386+f*(c.height-3.524-reveal)]
}
function vault(c,b,g){
  const y=b.start,R=b.end,h=c.height,n=12+2*round(2*c.complexity)
  const end=b.portal?R:b.counter
  const spring=3.386
  for(let i=0;i<n;i++){
    const u=i/n,v=(i+1)/n
    const a=arch(c,b,y,u),d=arch(c,b,y,v),q=arch(c,b,end,u),f=arch(c,b,end,v)
    const m=norm(a,q,d)
    g.patch(a,d,q,f,m,704,old,.54,null,(p,l)=>[(i+l)*.671,p[1]])
    // Deep triangular spandrels terminate against the central roof.
    g.patch(a,d,[a[0],y,h],[d[0],y,h],front,705,stone,.42,null,tileUV)
  }
  const rings=[y,end-.09]
  if(end-y>4.86&&c.ornament>.175)rings.splice(1,0,(y+end)*.5)
  for(const [j,z] of rings.entries()){
    for(let i=0;i<n;i++){
      const u=i/n,v=(i+1)/n,thick=j===0?.177:.127
      const A=arch(c,b,z,u,thick),B=arch(c,b,z,v,thick)
      const P=arch(c,b,z,u,-.034),Q=arch(c,b,z,v,-.034)
      const a=[A[0],z-.112,A[2]],f=[B[0],z-.112,B[2]]
      const D=[P[0],z-.112,P[2]],E=[Q[0],z-.112,Q[2]]
      const shade=i%3?stone:old
      g.patch(a,f,D,E,front,151,shade,2)
      const e=[0,.234,0]
      g.patch(a,f,minus(a,scale(e,-1)),minus(f,scale(e,-1)),norm(a,A,f),151,shade,2)
      g.rod(a,f,.034,plaster,151,7)
      if(c.ornament>.42)g.rod(D,E,.027,bronze,31,6)
    }
    for(const s of both){
      const x=(span(b,z)-.091)*s
      g.block(x,z,2.284,.236,.297,2.212,stone,151)
      g.block(x,z,3.296,.326,.347,.18,stone,151)
      g.block(x,z,3.363,.374,.39,.066,old,151)
      g.block(x,z,1.205,.287,.338,.064,brass,31)
      g.panel(x,z-.154,2.229,.164,1.88,old,703,.462)
    }
  }
  if(!b.portal){
    // A fanlight occupies the blind arch above the restored timber screen.
    const sy=b.counter-.139
    const count=10
    for(let i=0;i<count;i++){
      const a=arch(c,b,sy,i/count,.231),q=arch(c,b,sy,(i+1)/count,.231)
      const l=[a[0],sy,2.961],r=[q[0],sy,2.961]
      g.patch(l,r,a,q,front,706,mix(verdigris,old,.221),1.81,null,(p,u,v)=>[u,v])
      g.rod(a,q,.033,blackwood,29,6)
      g.block(a[0],sy-.021,(a[2]+2.97)*.5,.042,.058,a[2]-2.97,blackwood,29)
    }
    g.block(0,sy,2.964,span(b,sy)*2-.36,.102,.069,oak,29)
  }
}

function concreteDeck(c,b,g){
  const underside=c.gallery,h=c.height,R=c.notch-1.041
  const end=b.portal?b.end-.105:b.counter
  const n=max(6,round(R*b.arc*4.2)),top=underside+.364
  const destination=b.portal?'LEVEL 1':b.primary?c.tag:'A'+String(170+2*b.station+1)
  const curve=(u,z,r=R)=>[r*sin(b.arc*(2*u-1)),r*cos(b.arc*(2*u-1)),z]
  const at=(u,z)=>[span(b,end)*(2*u-1),end,z]
  const band=(u,v,bottom,upper,r,dye,m,lightStep=.57)=>{
    const a=curve(u,bottom,r),f=curve(v,bottom,r)
    const A=curve(u,upper,r),B=curve(v,upper,r)
    const angle=(u+v-1)*b.arc
    g.patch(a,f,A,B,[-sin(angle),-cos(angle),0],m,dye,lightStep,null,(q,t)=>[(u+(v-u)*t)*2*b.arc*r,q[2]])
  }
  for(let i=0;i<n;i++){
    const u=i/n,v=(i+1)/n,t=(i+.5)/n
    for(const [z,N] of [[underside,down],[top,up]]){
      const a=curve(u,z),f=curve(v,z)
      g.patch(a,f,at(u,z),at(v,z),N,707,z===top?cement:old,.611,null,floorUV)
    }
    band(u,v,underside,top+.608,R,cement,707)
    band(u,v,underside+.051,underside+.112,R-.01,dark,40)
    band(u,v,top+.564,top+.627,R-.019,blue,40)
    const z=top+.627
    g.patch(curve(u,z,R-.019),curve(v,z,R-.019),curve(u,z,R+.152),curve(v,z,R+.152),up,40,old,2)
    g.rod(curve(u,z+.366,R+.072),curve(v,z+.366,R+.072),.034,zinc,43,7)
    if(i%2===0)g.rod(curve(u,z,R+.072),curve(u,z+.366,R+.072),.027,zinc,43,6)
    if(i===Math.floor(n/2)&&b.k%2===c.variant%2){
      const a=b.arc*(2*t-1)
      const panel=g.sub((R-.038)*sin(a),(R-.038)*cos(a),a)
      panel.block(0,0,top+.249,.697,.041,.242,blue,40)
      panel.label(destination,0,-.024,top+.251,.134,plaster,.568)
    }
  }
  // An accessible-looking return passage runs behind the high curved
  // parapet. One recessed door per bay has the same number as the file.
  const Y=b.start+.62*(end-b.start),width=span(b,Y),z=top+1.192
  const frame=g.sub(0,Y)
  frame.panel(0,0,(h+top)*.5,width*2,h-top,old,707,.58)
  const x=(width-.721)*(b.k%2?1:-1)
  frame.block(x,-.027,z,1.18,.076,2.384,dark,40)
  frame.block(x,-.079,z,1.063,.045,2.318,b.lit?blue:dark,152)
  frame.block(x+.411,-.125,z-.123,.047,.061,.215,zinc,43)
  frame.card(x,-.107,z+.366,.378,.202,plaster)
  frame.label(b.portal?'PRIVATE':destination,x,-.11,z+.365,.091,ebony,.346)
  if(h>z+1.546){
    frame.block(x,-.041,z+1.341,1.173,.066,.247,dark,40)
    frame.card(x,-.077,z+1.341,1.112,.199,zinc,711)
  }
  const w=2*width-1.497,mid=x<0?.642:-.642
  frame.block(mid,-.033,z+.232,w,.072,1.267,dark,40)
  const bars=max(3,round(w/.695))
  for(let k=0;k<bars;k++){
    const a=mid+w*((k+.5)/bars-.5)
    frame.card(a,-.073,z+.238,w/bars-.047,1.174,b.lit?old:cement,706,b.lit?[0,2,1,3]:[0,0,1,1])
  }
  for(let i=0;i<3;i++){
    const v=b.start+.48+i*(end-b.start-.63)*.5
    g.block(0,v,h-.261,span(b,v)*2,.36,.522,cement,707)
  }
  if(b.lit)g.rect(0,b.start+.49,h-.535,1.729,.238,white,21,down,[1.068,1.166,1.19])
}

function bathsRoof(c,b,g){
  const from=b.start,to=b.portal?b.end:b.counter
  const h=c.height
  for(const s of both){
    const l=span(b,from),w=span(b,to)
    const a=[0,from,h-.078],f=[l*s,from,h-.781],q=[0,to,h-.078],p=[w*s,to,h-.781]
    g.patch(a,f,q,p,scale(norm(a,q,f),s),708,wood,.52,null,floorUV)
  }
  for(const y of [from,(from+to)*.5,to-.131]){
    const w=span(b,y)
    g.block(0,y,h-.983,2*w,.138,.18,sea,40)
    for(const s of both){
      g.rod([0,y,h-.178],[w*s,y,h-.879],.073,green,40,7)
      g.rod([0,y,h-.243],[w*s*.534,y,h-1],.029,old,40,7)
      g.block(w*s*.538,y,h-.822,.04,.043,.384,zinc,43)
    }
    g.block(0,y,h-.657,.144,.101,.934,green,40)
    g.block(0,y-.089,h-.938,.378,.035,.244,old,40)
  }
  // Upper daylight fanlights in the old swimming-hall roof.
  if(!b.portal){
    const w=span(b,to),y=to-.057
    const count=max(4,round(2*w/.666))
    const z=h-1.472
    g.block(0,y,(z+2.945)*.5,2*w,.102,z-2.945,green,40)
    for(let i=0;i<count;i++){
      const x=w*(2*(i+.5)/count-1)
      g.card(x,y-.054,(z+2.945)*.5,2*w/count-.056,z-3.041,old,710)
    }
    g.block(0,y,z+.03,2*w,.136,.078,wood,29)
  }
}

export function civicRoof(c,b,g){
  if(!c.family)return false
  const {inner:l,outer:w,start:r,end:R}=b
  const h=c.height,L=l*3.31/c.notch,V=r*3.31/c.notch
  const dye=c.family===2?cement:c.family===3?wood:old
  const m=c.family===2?707:c.family===3?708:705
  g.patch([-L,V,h],[L,V,h],[-l,r,h],[l,r,h],down,m,dye,.47,null,floorUV)
  g.patch([-l,r,h],[l,r,h],[-w,R,h],[w,R,h],down,m,dye,.618,null,floorUV)
  valance(c,b,g)
  if(c.family===1)vault(c,b,g)
  if(c.family===2){
    concreteDeck(c,b,g)
    coffers(c,b,g)
  }
  if(c.family===3)bathsRoof(c,b,g)
  return true
}


// The lower course changes with the retained building fabric. Refinished
// timber or paint covers the original facing without moving the wall.
export function historicWall(g,c,L,h,passage,palette){
  if(!c.family||c.material==='yellow')return false
  const {panel,block,rod}=g
  const shade=(q,u,v)=>(1-.47*Math.exp(-7*q[2])-.27*Math.exp((q[2]-h)*6))*
    (1-.32*Math.exp(-L*min(u,1-u)*7))
  const rates=c.family===1,exchange=c.family===2
  const masonry=rates?705:exchange?707:709
  const over=c.material==='paint'?152:masonry
  panel(0,0,h*.5,L,h,rates?stone:exchange?cement:old,over,.418,false,shade)
  const skin=c.material==='wood'?29:c.material==='paint'?152:rates?709:exchange?152:709
  const dye=c.material==='wood'?wood:rates?red:exchange?palette[0]:sea
  panel(0,-.013,.651,L,1.083,dye,skin,.342,false,shade)
  block(0,-.031,.076,L,.064,.152,exchange?dark:rates?blackwood:green,44)
  block(0,-.047,.149,L,.041,.019,exchange?zinc:bronze,31)
  if(rates){
    // Inlaid lozenges between two moulded stone courses.
    if(c.ornament>.133){
      const n=max(1,Math.floor(L/.674)),pitch=min(.741,L/n),r=.453*pitch
      const tile=(x,v,z,r,color)=>g.api.face(g.p(x,v,z-r),g.d(r,0,r),g.d(-r,0,r),g.d(0,-1,0),
        709,1,g.lit([x,v,z],front,color))
      for(let i=0;i<n;i++){
        const x=pitch*(i-(n-1)*.5)
        tile(x,-.015,.668,r+.012,old)
        tile(x,-.0167,.668,r,dark)
        tile(x,-.018,.668,r*.911,i%2?mix(stone,red,.43):mix(old,red,.45))
        tile(x,-.019,.668,.067,red)
      }
    }
    for(const z of [.244,1.076])block(0,-.025,z,L,.041,.039,stone,151)
    block(0,-.04,1.197,L,.087,.113,old,151)
    block(0,-.058,1.27,L,.109,.043,stone,151)
  }else if(exchange){
    block(0,-.024,1.182,L,.054,.045,blue,40)
    block(0,-.057,1.189,L,.071,.016,zinc,43)
    const n=max(2,round(L/.898))
    for(let i=1;i<n;i++)block(L*(i/n-.5),-.023,.657,.014,.025,1.021,dark,40)
    const band=g.sub(0,-.035)
    band.panel(0,0,1.942,L,.033,old,40,.787)
    band.panel(0,0,1.904,L,.047,blue,40,.787)
  }else{
    block(0,-.031,.224,L,.044,.127,green,709)
    block(0,-.029,1.036,L,.042,.127,old,709)
    block(0,-.028,1.122,L,.043,.029,green,709)
    block(0,-.047,1.231,L,.092,.102,green,709)
    block(0,-.066,1.295,L,.077,.022,old,709)
    if(!passage&&c.ornament>.23){
      const y=-.049,z=2.833
      rod([-L*.5,y,z],[L*.5,y,z],.033,green,40,8)
      for(const s of both){
        const x=.295*L*s
        rod([x-.024,y,z],[x+.024,y,z],.043,brass,31,9)
      }
    }
  }
  block(0,-.035,h-.071,L,.079,.142,exchange?dark:stone,40)
  if(!passage)block(0,-.046,h-.176,L,.094,.069,exchange?blue:rates?oak:green,40)
  return true
}

function coffers(c,b,g){
  const from=b.start+.098,to=(b.portal?b.end:b.counter)-.133
  const width=2*min(span(b,from),span(b,to))-.186
  const n=round(width/1.112),m=max(1,round((to-from)/1.048))
  const dx=width/n,dy=(to-from)/m,z=c.gallery-.153
  for(let i=0;i<=m;i++){
    const y=from+i*dy
    g.block(0,y,z+.077,width+.086,.086,.152,old,707)
  }
  for(let j=0;j<=n;j++){
    const x=width*(j/n-.5)
    for(let i=0;i<m;i++){
      const y=from+(i+.5)*dy
      g.block(x,y,z+.076,.086,dy-.086,.15,old,707)
      if(j===n)continue
      const u=x+.5*dx,W=dx*.5-.043,D=dy*.5-.043
      const f=g.sub(u,y)
      f.rect(0,0,c.gallery-.003,2*W,2*D,scale(cement,.73),707,down)
      for(const s of both){
        const w=s*W,d=s*D,v=s*(W-.089),k=s*(D-.089)
        const t=c.gallery-.012
        f.patch([-W,d,z],[W,d,z],[-W+.089,k,t],[W-.089,k,t],unit([0,-s,-.621]),707,old,2)
        f.patch([w,-D,z],[w,D,z],[v,-D+.089,t],[v,D-.089,t],unit([-s,0,-.621]),707,old,2)
      }
    }
  }
}

export function civicHeader(c,b,C,W){
  if(c.family||!c.frosted)return
  const {height:h}=c
  const x=W-.151,z=.5*(2.989+h-.252),H=h-3.241
  if(H<.572)return
  C.block(0,-.014,z,2*x,.14,H,blackwood,29)
  const n=max(4,round(2*x/.874)),m=H>1.616?3:2
  for(let i=0;i<n;i++){
    const a=2*x*((i+.5)/n-.5)
    for(let j=0;j<m;j++){
      const sz=z+H*((j+.5)/m-.5)
      C.card(a,-.087,sz,2*x/n-.044,H/m-.035,b.lit?old:cement,706)
    }
  }
  C.block(0,-.018,z-H*.5,2*x+.092,.184,.076,oak,29)
  C.block(0,-.04,z-H*.5-.045,2*x+.132,.196,.025,brass,31)
}


// Clerestories are part of the survey. A reconstruction can retain the
// existing steel collar even where its roof has been replaced entirely.
function headBand(c,b,g,lo,hi,material=706,column=bronze,beam=oak){
  const W=3.31*sin(b.arc),y=3.31*cos(b.arc)
  const n=max(2,round(2*W/(c.family===3?.573:.791)))
  const w=2*W/n
  g.block(0,y+.031,(lo+hi)*.5,2*W+.026,.092,hi-lo,column,40)
  g.block(0,y,lo+.045,2*W+.046,.209,.132,beam,woodKind(c))
  g.block(0,y-.023,hi-.019,2*W+.065,.218,.127,beam,woodKind(c))
  for(let i=0;i<n;i++){
    const x=(i+.5-.5*n)*w
    const diffuse=material===706&&b.lit?2:0
    g.card(x,y-.019,(lo+hi)*.5,w-.037,hi-lo-.153,old,material,[0,diffuse,1,diffuse+1])
    g.block(x-w*.5,y-.027,(lo+hi)*.5,.034,.084,hi-lo,column,31)
  }
  g.block(0,y-.061,lo+.131,2*W+.024,.081,.028,column,31)
}
const woodKind=c=>c.family===3?40:!c.family?151:29

function dome(c,b,g){
  const z=c.height+.738,rise=c.top-z
  const w=3.31*sin(b.arc),d=3.31*cos(b.arc)
  headBand(c,b,g,c.height,z,710,bronze,blackwood)
  // Vary the profile between a compressed dome and an almost pointed
  // lantern. The metal ribs remain in contact at every pane boundary.
  const n=max(2,round(2*w/.831))
  const at=(u,v)=>{
    const y=v*d,t=cos(v*PI*.5)
    return [w*v*(2*u-1),y,z+rise*(.74*t+.26*(1-v))]
  }
  const rings=[0,.157,.451,.724,1]
  for(let i=0;i<n;i++){
    const u=i/n,v=(i+1)/n
    for(let j=1;j<rings.length;j++){
      const lo=rings[j-1],hi=rings[j]
      const a=at(u,lo),q=at(v,lo),l=at(u,hi),r=at(v,hi)
      const normal=norm(l,r,a)
      const mat=j===1?151:706
      const lit=b.lit&&j===3?2:0
      g.patch(l,r,a,q,normal,mat,j===1?old:stone,1.54,null,(p,x,y)=>[x,y+lit])
      g.rod(a,l,i?.028:.049,bronze,31,7)
      g.rod(l,r,j===1?.037:.019,j===1?brass:bronze,31,7)
    }
  }
  g.block(0,d-.091,c.height-.006,2*w+.035,.136,.092,old,151)
  g.block(0,d-.123,c.height-.066,2*w+.035,.111,.033,brass,31)
}

function skylight(c,b,g){
  const z=c.height+.51*(c.top-c.height)+.306
  const w=3.31*sin(b.arc),y=3.31*cos(b.arc)
  headBand(c,b,g,c.height,z,706,green,sea)
  const tip=[0,0,c.top],a=[-w,y,z],q=[w,y,z]
  const n=norm(a,q,tip)
  g.patch(a,q,tip,tip,n,708,wood,.471,null,floorUV)
  for(const s of [-1,-.333,.333]){
    const end=[s*w,y,z-.063]
    g.rod([0,0,c.top-.092],end,s===-1?.068:.035,green,40,8)
    g.rod(end,[0,0,c.height+.134],.019,sea,40,7)
  }
  g.block(0,y-.111,c.height+.071,2*w+.041,.132,.113,green,40)
  g.block(0,y-.114,c.height+.159,2*w+.024,.073,.027,old,40)
  if(!b.k)g.rod([0,0,c.height+.076],[0,0,c.top],.109,green,40,12)
}

function concreteMonitor(c,b,g){
  // The replacement square roof cuts across the previous polygon.
  // Split a wedge whenever its clipping ray passes a square corner.
  const h=c.height,d=3.31*cos(b.arc),r=1.881
  const edges=[-b.arc,b.arc]
  for(let i=-1;i<5;i++){
    const a=PI*(.25+.5*i)-b.angle
    if(a> -b.arc+.0001&&a<b.arc-.0001)edges.push(a)
  }
  edges.sort((a,b)=>a-b)
  const pos=(u,square)=>{
    const a=b.angle+u
    const l=square?r/max(abs(sin(a)),abs(cos(a))):d/cos(u)
    return [sin(u)*l,cos(u)*l,h]
  }
  for(let i=1;i<edges.length;i++){
    const a=edges[i-1],q=edges[i]
    g.patch(pos(a,0),pos(q,0),pos(a,1),pos(q,1),down,707,old,.449,null,floorUV)
  }
  if(b.k)return
  const t=c.top-h,width=2*r
  for(let i=0;i<4;i++){
    const f=g.sub(0,0,PI*i*.5)
    f.block(0,r+.107,h+t*.5,width+.217,.214,t,cement,707)
    f.block(0,r-.014,h+.038,width+.301,.291,.19,cement,707)
    f.block(0,r-.049,h-.059,width+.244,.171,.033,dark,40)
    f.block(0,r-.012,c.top-.036,width+.25,.173,.121,blue,40)
    const count=4
    for(let j=0;j<count;j++){
      const x=width*((j+.5)/count-.5)
      f.card(x,r-.003,h+t*.5,width/count-.064,t-.192,stone,706,[0,2,1,3])
      f.block(x-width/(2*count),r-.014,h+t*.5,.051,.081,t,zinc,43)
    }
  }
  g.rect(0,0,c.top,width,width,old,707,down)
  const n=4
  for(let j=1;j<n;j++){
    const x=width*(j/n-.5)
    g.block(x,0,c.top-.093,.116,width,.18,cement,707)
    g.block(0,x,c.top-.097,width,.119,.162,old,707)
  }
  for(const s of both)for(const t of both){
    const x=s*1.41,y=t*1.41
    g.block(x,y,c.top-.021,.734,.734,.043,blue,40)
    g.rect(x,y,c.top-.044,.674,.674,white,21,down,[.829,.87,.91])
  }
}

export function civicLantern(c,b,g){
  if(!c.family&&!c.frosted)return false
  if(c.family===1)dome(c,b,g)
  else if(c.family===2)concreteMonitor(c,b,g)
  else if(c.family===3)skylight(c,b,g)
  else{
    const h=c.height,z=c.top,w=3.31*sin(b.arc),d=3.31*cos(b.arc)
    headBand(c,b,g,h,z,706,bronze,old)
    g.patch([0,0,z],[0,0,z],[-w,d,z],[w,d,z],down,151,old,.527)
    for(let j=0;j<3;j++){
      const edge=3.31-.114*j
      g.block(0,edge*cos(b.arc),z-.12+.041*j,2*edge*sin(b.arc)+.064,.14,.071,plaster,151)
      g.block(0,(3.39+.135*j)*cos(b.arc),h-.042+.015*j,2*(3.39+.135*j)*sin(b.arc)+.069,.153,.083,plaster,151)
    }
    g.block(0,d-.041,(h+z)*.5,2*w,.083,.045,brass,31)
  }
  return true
}


// The date of the building and that of the refit survive on different
// objects. The plaque is on the wall across from the active noticeboard.
export function foundation(g,c){
  const face=[bronze,blackwood,cement,green][c.family]
  const ink=c.family===2?dark:plaster
  const trim=c.family===2?zinc:brass
  const metal=c.family===2?43:31
  const title=['REGISTRY','RATES OFFICE','CIVIC CENTRE','PUBLIC BATHS'][c.family]
  const opt={font:c.family===2?'bold':'serif',tracking:.096}
  const z=1.762
  g.block(0,-.041,z,.764,.052,.501,dark,40,.008)
  g.block(0,-.071,z,.739,.018,.479,trim,metal,.006)
  g.card(0,-.081,z,.711,.451,face,c.family===3?152:40)
  g.label('RIVERDALE BOROUGH',0,-.083,z+.141,.036,ink,.619,opt)
  for(const s of both){
    g.card(0,-.082,z+s*.093,.573,.005,trim,metal)
    for(const v of both)g.screw(s*.329,-.083,z+v*.193,.0063)
  }
  g.label(title,0,-.083,z+.012,.059,ink,.607,opt)
  g.label('Opened '+c.year,0,-.083,z-.145,.039,ink,.514,opt)
}

