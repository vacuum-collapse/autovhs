import {promenadeAmenity} from './promenade-fittings.js'
import {workshop} from './library-craft.js'
import {precinctPalette} from './mall-light.js'
import {dyeBook} from './dyes.js'
import {shopFront} from './mall-shop.js'
import {service,twinTube} from './mall-scene.js'
import {lightbox} from './mall-lightbox.js'
import {promenadeLight} from './promenade-light.js'
import {centrePoint} from './promenade.js'
import {walkways} from './promenade-arcade.js'
import {centrePiece,landing,shortHours} from './promenade-kits.js'

const {abs,max,min,sin,cos,PI,round,hypot}=Math
const TAU=2*PI,both=[-1,1]
const up=[0,0,1],down=[0,0,-1],front=[0,-1,0]
const shade=(p,k)=>p.map(v=>k*v)
const ease=t=>(t=max(0,min(1,t)),t*t*(3-2*t))
const shadeIn=(d,f=.271,low=.58)=>low+(1-low)*ease(d/f)
const paper=(t,at,r,h)=>[...centrePoint(t,at,r),h]

// One sweep handles both the polygonal clerestory and the smooth apron
// of a circular mezzanine. Each field is subdivided to catch its own
// border shadow. Radial panels continue under the first line of rail.
function ring(g,t,inside,z,normal,m,color,step){
  const n=t.round?4:2,w=t.width
  const p=g.palette
  for(const f of t.ports){
    const q=g.frame(t.x,t.y,z,f.a)
    for(let i=0;i<n;i++){
      const left=w*(i/n-.5),right=left+w/n
      const start=t.da*(i/n-.5),end=start+t.da/n
      const a=[sin(start)*inside,cos(start)*inside,0],b=[sin(end)*inside,cos(end)*inside,0]
      q.surface(a,b,[left,t.r,0],[right,t.r,0],normal,m,color,step,(_,u,v)=>
        shadeIn(v,.066,.671)*shadeIn(1-v,.142,.54))
    }
  }
}

function courtFloor(g,t){
  const p=g.palette,mat=p.floorMat===320?680:p.floorMat
  for(const port of t.ports){
    const {w,a}=port
    const f=g.frame(t.x,t.y,0,a)
    const b=t.feature==='bench'?1.337:t.feature==='lastBus'?.773:t.feature==='directory'?.478:-1
    const oc=([u,v])=>{
      const edge=port.span&&abs(u)<port.span*.5?.92:shadeIn(t.r-v,.441,.311)
      const shadow=.514+.486*ease((hypot(u,v)-b+.27)/.716)
      return edge*shadow
    }
    const uv=([u,v])=>{
      const x=u*cos(a)+v*sin(a),y=v*cos(a)-u*sin(a)
      return mat===680?[8*x/t.r+t.pattern*32,8*y/t.r+64*g.c.styleIndex]:[x-64,y]
    }
    f.surface([0,0,0],[0,0,0],[-w/2,t.r,0],[w/2,t.r,0],up,mat,p.floor,.531,oc,uv)
  }
  if(t.mezz){
    ring(g,t,t.gallery,t.deck,up,322,p.pier,.82)
    ring(g,t,t.gallery,t.soffit,down,323,p.ceiling,.674)
  }
  ring(g,t,t.sky,t.cap,down,t.roof===1?323:321,p.ceiling,.873)
}

function guard(g,t){
  const p=g.palette
  const count=t.n*(t.round?4:2),r=t.gallery
  for(let i=0;i<count;i++){
    const a=TAU*(i+.5)/count,w=2*sin(PI/count)*r
    const face=r*cos(PI/count)
    const q=g.frame(...centrePoint(t,a,face),t.deck,a)
    const h=t.deck-t.soffit
    q.panel(0,0,-h/2,w,h,p.wall,322,.678,(_,u,v)=>shadeIn(.84-v,.13,.718))
    q.card(0,-.013,-h+.073,w,.026,p.bronze,330)
    q.card(0,-.007,-h+.109,w,.023,p.trim,322)
    q.card(0,-.009,-.071,w,.112,t.roof===1?p.granite:p.slate,322)
    q.block(0,.083,.061,w,.176,.129,p.granite,322)
    q.block(0,.076,.143,w,.076,.041,p.iron,330)
    q.block(-w/2,.092,.524,.043,.084,1.062,p.bronze,330)
    q.block(-w/2,.082,.201,.072,.113,.11,p.zinc,330)
    q.block(0,.074,1.016,w,.063,.048,p.bronze,330)
    q.rod([-w/2,.063,1.078],[w/2,.063,1.078],.057,t.piers?p.oak:p.cherry,333,9)
    q.glaze(0,.083,.609,w-.062,.892,329)
    for(const k of both)q.card(k*(w/2-.066),.057,.211,.086,.038,p.nickel,330)
  }
  for(const f of t.ports){
    const a=f.a-t.da*.5
    const [x,y]=centrePoint(t,a,t.r-.832)
    const q=g.frame(x,y,0,a)
    const foot=t.roof===2?.188:.154
    if(t.piers===2){
      q.block(0,0,t.soffit/2,.313,.373,t.soffit,p.pier,322,.019)
      q.block(0,0,.294,.427,.441,.588,p.granite,697)
      q.block(0,0,.605,.431,.461,.041,p.bronze,330)
      q.block(0,0,t.soffit-.158,.454,.481,.317,p.pier,322)
      q.block(0,0,t.soffit-.334,.467,.482,.068,p.trim,322)
      q.card(0,-.191,1.762,.102,2.214,p.slate,697)
      for(const k of both)q.card(k*.069,-.195,1.763,.017,2.216,p.brass,330)
    }else{
      q.lathe(0,0,0,[[foot+.068,.002],[foot+.068,.086],[foot+.054,.107],[foot+.041,.142],
        [foot+.029,.242],[foot,.269]],p.paint,697,12)
      q.lathe(0,0,0,[[foot,.232],[foot,.302],[foot,t.soffit-.253],[foot+.028,t.soffit-.223],
        [foot+.069,t.soffit-.106],[foot+.132,t.soffit-.092],[foot+.132,t.soffit]],p.pier,321,12)
      q.lathe(0,0,0,[[foot+.019,.267],[foot+.019,.316],[foot+.011,.327]],p.bronze,330,12)
      q.lathe(0,0,t.soffit,[[foot+.014,-.263],[foot+.027,-.241],[foot+.037,-.216]],p.trim,330,12)
      if(t.piers===1)for(let i=0;i<8;i++){
        const s=q.rel(0,0,0,TAU*i/8)
        s.card(0,-foot-.003,t.soffit/2,.019,t.soffit-.867,p.trim,322)
      }
    }
    q.spot(0,0,.005,1.236,1.283)
    q.lathe(0,0,t.deck,[[foot+.012,0],[foot+.012,.121],[foot-.021,.153],
      [foot-.021,t.cap-t.deck-.23],[foot+.117,t.cap-t.deck]],p.wall,321,10)
  }
}

function lantern(g,t){
  const p=g.palette
  const count=t.n*(t.round?4:2),w=t.sky,z=t.cap,H=t.pitch
  const sky=shade([1.107,1.277,1.331],(.917+.297*g.c.day)*(.76+.463*g.profile.lighting))
  const profile=[
    [[1,0],[.751,.276],[.751,.553],[.239,.881],[.239,1.027],[.038,1.229]],
    [[1,0],[.797,.496],[.533,.786],[.24,.947],[.046,1]],
    [[1,0],[1,.239],[.227,.973],[.039,1.064]],
    [[1,0],[.931,.307],[.757,.596],[.427,.865],[.182,.978],[.023,1.019]]
  ][t.roof]
  const trim=t.roof===2?p.evergreen:t.roof===3?p.iron:p.trim
  for(let i=0;i<count;i++){
    const a=i*TAU/count-t.da*.5,b=a+TAU/count
    const point=(angle,[R,Z],extra=0)=>paper(t,angle,w*R,z+H*Z+extra)
    const E=point(a,[1,0]),F=point(b,[1,0])
    g.surface([...E.slice(0,2),z-.122],[...F.slice(0,2),z-.122],E,F,
      [-sin((a+b)/2),-cos((a+b)/2),0],322,p.pier,4)
    for(let j=1;j<profile.length;j++){
      const u=profile[j-1],v=profile[j]
      const A=point(a,u),B=point(b,u),C=point(a,v),D=point(b,v)
      const h=(v[1]-u[1])*H,dr=(u[0]-v[0])*w,L=hypot(h,dr)
      const n=[-h*sin((a+b)/2)/L,-h*cos((a+b)/2)/L,-dr/L]
      const cols=max(1,round(w*TAU/count*u[0]/.746)),rows=max(1,round(L/.869))
      const uv=(_,x,y)=>[(x+i)*cols,j*3+y*rows]
      g.surface(A,B,C,D,n,682,p.white,32,null,uv,sky)
      const rib=i%2===0
      if(rib||j<=2)g.rod(A,C,rib?.038:.021,trim,330,6)
      g.rod(A,B,j===1?.054:.029,trim,330,6)
    }
  }
  // Truss feet return to the piers, under the sloping glass.
  if(t.spire){
    for(let i=0;i<t.n;i++){
      const a=i*t.da-t.da*.5,b=a+t.da
      const A=paper(t,a,t.sky+.049,z-.212),B=paper(t,b,t.sky+.049,z-.212)
      const M=paper(t,a,t.sky*.114,z+H*.676)
      g.rod(A,B,.056,p.trim,330,8)
      g.rod(A,M,.053,p.trim,330,8)
      const base=paper(t,a,t.sky*.116,z+H*.646)
      const tip=paper(t,b,t.sky*.116,z+H*.646)
      g.rod(base,tip,.059,p.iron,330,7)
      g.rod(base,pointOnRoof(t,a),.022,p.zinc,330,6)
    }
  }
  const cap=profile.at(-1)
  g.lathe(t.x,t.y,z+H*cap[1],[[0,-.083],[w*cap[0]+.02,-.029],[w*cap[0]+.027,.023]],trim,330,14)
}
function pointOnRoof(t,a){return paper(t,a,t.sky*.116,t.cap+t.pitch*.964)}

// Upper units are actual recesses. From below the operator sees ceiling
// fluorescents and the ends of lifted blinds. Across a taller hall the
// backs of counters and files become visible through the glass.
function officeWindows(g,w,z,Z,bay){
  const p=g.palette,h=Z-z
  const side=w*.5,edge=.211,r=side-edge,W=2*r
  const panes=max(3,round(W/1.074)),unit=W/panes
  const l=z+min(.867,.213*h),u=l+min(h-(l-z)-.381,2.067)
  const H=u-l,c=(l+u)/2
  const j=(bay.i*3+g.c.styleIndex+1)%7
  const lit=j===0||j===2||j===4&&g.profile.lighting>.463
  const trims=[p.bronze,p.zinc,p.evergreen,p.navy,p.burgundy,p.paint,p.walnut]
  const metal=trims[j],desk=lit?[.478,.439,.28]:p.oak
  const glow=lit?shade(j===0?p.opal:p.honey,.796+.266*g.profile.lighting):[.165,.156,.141]
  const paper=lit?shade(glow,.432):[.066,.061,.047]
  const length=1.167+.134*(j%3)
  g.panel(0,0,(z+l)*.5,w,l-z,p.pier,322,.827)
  g.panel(0,0,(u+Z)*.5,w,Z-u,p.wall,321,.748,(_,x,y)=>shadeIn(1-y,.236,.51))
  g.block(0,.034,l-.017,W+.139,.468,.093,p.pier,322)
  g.block(0,.018,u-.011,W+.078,.198,.096,p.trim,322)
  g.block(0,-.093,l+.179,W+.017,.067,.196,metal,321)
  g.card(0,-.127,l+.186,W,.036,p.trim,330)
  g.panel(0,length,c,W+.036,H+.019,p.wall,321,.677,(_,x,y)=>shadeIn(y,.253,.34),shade(paper,.68))
  g.card(0,length-.013,u-.213,W,.073,metal,321)
  g.slab(0,length/2,l,W,length,desk,333,.818)
  g.slab(0,length/2,u,W,length,p.ceiling,323,.814,null,down,shade(paper,1.431))
  for(const k of both){
    const s=g.rel(k*r,length/2,0,k*PI/2)
    s.panel(0,0,c,length,H,p.wall,321,.856,(_,x,y)=>shadeIn(x,.171))
    g.block(k*(r+.062),.033,c,.128,.203,H,p.pier,322)
    g.block(k*W*.24,.717,u-.029,1.121,.246,.059,p.trim,696)
    g.block(k*W*.24,.717,u-.068,1.042,.184,.023,p.ivory,21,0,glow)
  }
  g.block(0,-.016,u-.398,W,.104,.052,metal,330)
  g.card(0,-.072,u-.414,W,.013,p.stainless,330)
  for(let i=0;i<=panes;i++){
    const x=-r+i*unit
    g.block(x,-.027,c,.053,.138,H,metal,330)
    g.card(x-.019,-.099,c,.008,H,p.zinc,330)
    if(i===panes)break
    const m=x+unit/2
    g.glaze(m,-.047,c,unit-.053,H-.031,329)
    // Cord, blind head and weighted rail keep one vertical alignment.
    const rib=lit?(i+j*7+bay.i)%5:(i===0?1:0)
    const drop=rib===0?.97:rib===1?.762:rib===2?.486:rib===3?.129:.246
    const b=u-H*drop
    const tone=lit?shade(glow,.416-.083*(i%2)):shade(paper,1.471+.21*(i%2))
    g.panel(m,.096,(u+b)*.5,unit-.032,u-b,p.wall,693,1.631,null,tone)
    g.block(m,.089,b,unit-.034,.049,.034,metal,321)
    if(rib===0||H<1.334)continue
    g.block(m,.717,l+.211,unit+.021,.667,.407,desk,333)
    g.block(m,.693,l+.413,unit+.021,.723,.049,p.trim,322)
    if(i%2===1){
      g.block(m,.978,l+.603,.418,.392,.346,p.porcelain,321)
      g.block(m,.929,l+.614,.489,.108,.397,p.paper,321)
      g.card(m,.868,l+.617,.411,.328,p.navy,321)
      g.card(m-.013,.864,l+.647,.377,.004,p.zinc,330)
    }else{
      for(let k=0;k<4;k++){
        const xx=m+(.067*k-.103)
        g.block(xx,.818,l+.592,.061,.237,.309,trims[(i+k+j)%trims.length],321)
        g.card(xx,.697,l+.642,.037,.089,p.ivory,20)
      }
    }
  }
}

function frieze(g,w,z,Z,f){
  const p=g.palette,h=Z-z,c=(Z+z)/2
  g.panel(0,0,c,w,h,p.wall,322,.627,(_,x,y)=>shadeIn(1-y,.169,.429))
  if(h<1.267)return
  const cut=w-.517,border=h*.276
  const tone=f.i%3===0?p.slate:g.c.styleIndex%2?p.granite:p.trim
  g.block(0,-.034,z+border-.136,w,.114,.171,tone,697)
  g.card(0,-.087,z+border-.219,w,.024,p.bronze,330)
  g.block(0,-.043,Z-border+.034,w,.161,.064,p.pier,322)
  const n=2*round(w/1.19)+1
  const radius=min(cut/n*.41,(h-2*border)*.346)
  const crest=g.profile.ornament>.321&&(f.i+g.c.styleIndex)%3
  if(crest){
    for(let i=0;i<n;i++){
      const centre=cut*((i+.5)/n-.5)
      const gem=(d,color,y)=>g.surface([centre-d,y,c],[centre,y,c-d],[centre,y,c+d],
        [centre+d,y,c],front,697,color,2)
      gem(radius,tone,-.015)
      gem(radius*.772,p.pier,-.018)
      gem(radius*.563,i%2?p.paint:p.granite,-.021)
      gem(radius*.197,p.brass,-.026)
    }
  }else{
    const width=min(3.621,w-.717),z0=c-.164
    g.card(0,-.034,z0,width+.087,.522,p.trim,322)
    g.card(0,-.049,z0,width,.433,p.iron,328)
    for(let i=0;i<6;i++)g.card(0,-.051,z0+.067*(i-2.5),width,.024,p.zinc,330)
    for(const k of both)g.block(k*width*.189,-.046,z0,.031,.067,.451,p.pier,322)
  }
}

function upperRooms(g,w,z,Z,f){
  const p=g.palette,h=Z-z
  if(h<.289)return
  if(f.upperKind==='office'&&h>1.883&&!f.span)officeWindows(g,w,z,Z,f)
  else if(f.crest&&h>2.101)fanlight(g,w,z,Z,f)
  else frieze(g,w,z,Z,f)
  g.card(0,-.015,z+.073,w,.103,p.trim,322)
  g.card(0,-.017,z+.151,w,.019,p.iron,330)
  for(const k of both){
    const x=k*(w-.164)/2
    g.block(x,-.061,z+h/2,.164,.148,h,p.pier,321)
    g.block(x,-.112,Z-.196,.221,.176,.329,p.pier,321)
  }
}

export function panelAd(g,name,x,y,z,w,h,lit=false){
  const p=g.palette,q=g.rel(x,y,z)
  q.block(0,.023,0,w+.089,.085,h+.087,p.iron,330)
  q.block(0,-.008,0,w+.057,.053,h+.046,p.zinc,330)
  lightbox(q,name,0,-.036,0,w,h,lit?[.931,.899,.812]:null)
  for(const k of both){
    q.card(0,-.044,k*(h/2+.011),w+.042,.011,p.iron,330)
    q.card(k*(w/2+.016),-.044,0,.018,h+.024,p.iron,330)
  }
}

function threshold(g,w,span,h,label,compact,cinema){
  const p=g.palette
  const head=compact?2.323:2.689
  for(const k of both){
    const x=k*(w+span)*.25
    g.block(x,.034,1.403,(w-span)*.5,.201,2.806,p.pier,697)
    g.block(k*(span/2+.031),-.058,head/2,.062,.157,head,p.trim,330)
    g.block(k*(span/2+.033),-.146,head/2,.037,.047,head,p.bronze,330)
    g.block(x,-.071,.103,(w-span)*.5,.083,.202,p.slate,322)
  }
  const c=head+.332
  g.block(0,.069,(head+h)*.5,w,.226,h-head,p.wall,321)
  g.block(0,-.104,head+.062,w,.227,.108,p.trim,322)
  g.block(0,-.082,c,w,.133,.469,p.pier,322)
  g.block(0,-.084,c+.253,w,.239,.052,p.ivory,322)
  const enamel=g.c.styleIndex%2&&g.profile.ornament>.132
  const tone=enamel?p.paint:p.pier,ink=enamel?p.ivory:p.paint
  const cut=min(3.683,w-.786)
  if(cinema){
    g.block(0,-.158,c,cut+.091,.094,.441,p.bronze,330)
    g.block(0,-.188,c,cut+.036,.061,.419,p.navy,321)
    lightbox(g,'crescent',0,-.221,c,min(2.774,cut),.388,[.313,.329,.474])
  }else if(enamel||compact){
    g.block(0,-.145,c,cut+.116,.129,.412,p.bronze,330,.018)
    g.card(0,-.212,c,cut+.047,.357,p.brass,330)
    g.card(0,-.217,c,cut,.33,tone,321)
    g.label(label,0,-.226,c+.007,.213,ink,cut-.337,{font:compact?'regular':'serif'})
    for(const k of both)g.disc(k*(cut*.5-.087),-.224,c,.027,p.brass,330,10)
  }else{
    g.label(label,.014,-.156,c-.011,.243,p.iron,w-.793,{font:'serif',tracking:.047})
    g.label(label,0,-.177,c+.008,.243,p.paint,w-.793,{font:'serif',tracking:.047})
    for(const k of both){
      const x=k*(w*.5-.261)
      g.disc(x,-.162,c,.109,p.trim,322,12)
      g.disc(x,-.168,c,.082,p.bronze,330,12)
      g.disc(x,-.184,c,.042,p.brass,330,12)
    }
  }
  g.card(0,-.224,head+.083,w-.037,.018,p.bronze,330)
  for(const k of both){
    const x=k*(w+span)*.25,W=(w-span)*.5
    if(W<.294)continue
    g.block(x,-.09,2.528,W+.016,.147,.209,p.pier,322)
    g.block(x,-.073,2.405,W+.027,.133,.039,p.bronze,330)
    if(W>.463)g.card(x,-.072,1.321,W-.379,1.892,p.trim,697)
  }
}
function sponsor(g,w,H,name){
  const p=g.palette
  g.panel(0,0,H/2,w,H,p.wall,321,.717,(_,x,y)=>shadeIn(y,.161)*shadeIn(1-y,.089,.42))
  g.block(0,-.031,.127,w,.096,.254,p.slate,322)
  g.block(0,-.048,.927,w,.104,.083,p.oak,333)
  for(const k of both){
    const x=k*(w-.174)*.5
    g.block(x,-.081,H/2,.174,.196,H,p.pier,322)
  }
  panelAd(g,name,0,-.088,1.934,1.806,1.204,true)
}

export function frontage(g,kind,w,H,mark,id){
  const p=g.palette
  if(kind==='shop'){
    const s=g.c.stores[id]
    shopFront({...g,c:{...g.c,bay:s.w}},s.signIndex==null?s:{...s,i:s.signIndex})
  }else if(kind==='landingDoors')landing(g,w,H,mark)
  else if(kind==='halfDay'||kind==='anchor')shortHours(g,w,H,mark)
  else sponsor(g,w,H,g.a%1>.5?'autumn':'sale')
}

function courts(g){
  const p=g.palette,c=g.c
  for(const t of c.courts){
    courtFloor(g,t)
    if(t.mezz)guard(g,t)
    lantern(g,t)
    if(t.banner)hanging(g,t)
    for(const f of t.ports){
      const q=g.frame(f.x,f.y,0,f.a),w=f.w
      const h=t.mezz?t.soffit:min(t.cap,3.636)
      if(f.span){
        const staff=f.kind==='service'
        threshold(q,w,f.span,h,f.name||'Service passage',staff,staff&&t.north&&c.brand==='crescent')
        const ceiling=f.kind==='walk'?c.arcs[f.arc].cap+1.441:f.kind==='spur'?c.spurs[f.spur].cap+1.443:2.761
        const back=q.rel(0,.192,0,PI)
        const a=f.kind==='service'?2.323:2.689
        if(ceiling>h)back.panel(0,0,(h+ceiling)/2,f.span,ceiling-h,p.wall,321,.863)
        if(f.kind==='walk'&&c.arcs[f.arc].rise&&t.north)relief(back,f.span,c.arcs[f.arc].cap,t)
        const d=min(f.span-.166,3.257)
        back.block(0,-.007,a+.236,d+.044,.107,.416,p.bronze,330)
        back.card(0,-.063,a+.238,d-.01,.381,p.paint,321)
        back.label(t.name,0,-.07,a+.246,.194,p.ivory,d-.307,{font:'serif'})
        for(const k of both){
          back.card(0,-.067,a+.238+k*.156,d-.104,.009,p.brass,330)
          back.disc(k*(d/2-.078),-.071,a+.236,.012,p.brass,330,8)
        }
      }else frontage(q,f.kind,w,h,f.mark,f.shop)
      if(t.mezz){
        if(f.upper!=null)frontage(q,'shop',w,t.cap-t.deck,0,f.upper)
        else upperRooms(q,w,t.deck,t.cap,f)
      }else if(t.cap>h)upperRooms(q,w,h,t.cap,f)
    }
    centrePiece(g,t)
  }
}

function staff(g){
  const p=g.palette,c=g.c
  for(const y of [0,c.north]){
    const f=g.frame(c.centerX,y,0,0)
    service(f)
    f.surface([-1.446,0,0],[1.446,0,0],[-1.446,6,0],[1.446,6,0],up,320,p.stone,.327,
      ([u])=>shadeIn(1.446-abs(u),.216,.48),([u,v])=>[192+u,v])
  }
  const q=g.frame(c.centerX,g.room.depth-.04,0,0)
  for(const k of both)q.block(k*1.318,0,1.38,.256,.078,2.76,p.wall,321)
  q.block(0,0,2.499,2.384,.078,.522,p.wall,321)
}

function electrics(g){
  const p=g.palette
  for(const f of g.c.fixtures){
    const {x,y,z,kind,power,color}=f
    const light=shade(color,power?1.693:.037)
    if(kind==='strip')twinTube(g,x,y,z,light)
    if(kind==='inset'){
      g.lathe(x,y,z,[[0,0],[.106,.004],[.116,.007],[.137,.017],[.138,.061]],p.zinc,330,9)
      g.lathe(x,y,z-.001,[[0,0],[.098,.004],[.102,.008]],p.paper,21,9,light)
    }
  }
}

// A custom paint order coordinates the tile inlays, enamel signs and
// plaster while leaving the advertisements, lights and metalwork alone.
export function promenadePalette(room){
  const p=precinctPalette(room),q=room.profile
  const order=room.custom.ordered&&dyeBook[q.hue]
  if(!order)return p
  const [chroma,floor,rail]=order
  const mix=(base,target,portion)=>base.map((v,i)=>v+(target[i]-v)*portion*q.colour)
  const tint=[.53,.27,.68,.72][q.paintRun??0]
  p.wall=mix(p.wall,chroma,tint)
  p.pier=mix(p.pier,chroma,tint*.74)
  p.granite=mix(p.granite,chroma,.347)
  p.trim=mix(p.trim,chroma,.412)
  p.ceiling=mix(p.ceiling,chroma,.081)
  p.paint=mix(p.paint,rail,.914)
  p.slate=mix(p.slate,rail,.798)
  p.border=mix(p.border,rail,.697)
  p.floor=mix(p.floor,floor,q.material==='wood'?.207:q.paintRun===2?.369:.624)
  return p
}

export function buildPromenade(room,api){
  const light=promenadeLight(room)
  const kit={...api,light:(x,y,z,n)=>light([x,y,z],n)}
  const g=workshop(room,kit,light,promenadePalette(room))
  staff(g)
  courts(g)
  for(const q of g.c.ornaments)promenadeAmenity(g,q)
  walkways(g,frontage,panelAd)
  electrics(g)
}

// Fanlight and masonry surround. The opening is a real fan cut out of
// the stone spandrel. Splayed muntins carry its opaque and opal panes.
function fanlight(g,w,z,Z,f){
  const p=g.palette,r=min(2.417,w*.397),h=min((Z-z)*.574,1.621)
  const base=(z+Z-h)/2,u=w*.5,edge=r+.155,top=h+.151
  const body=g.rel(0,0,base)
  body.panel(0,0,(z-base)/2,w,base-z,p.pier,322,.614)
  for(const k of both)body.panel(k*(edge+u)/2,0,(Z-base)/2,u-edge,Z-base,p.wall,321,.81)
  const n=20,j=f.i%4,crown=j===0||j===2?p.evergreen:p.burgundy
  const pane=shade(p.honey,.224+.574*g.profile.lighting)
  const sill=-.148
  body.block(0,-.134,sill,2*edge+.211,.307,.136,p.granite,322)
  body.block(0,-.191,-.053,2*edge+.126,.306,.057,p.ivory,322)
  body.block(0,-.19,-.241,2*edge+.089,.322,.036,p.bronze,330)
  const point=(i,R,H,d)=>[R*cos(i*PI/n),d,H*sin(i*PI/n)]
  for(let i=0;i<n;i++){
    const A=point(i,edge,top,0),B=point(i+1,edge,top,0)
    body.surface(A,B,[A[0],0,Z-base],[B[0],0,Z-base],front,321,p.wall,.921,
      (_,x,y)=>shadeIn(1-y,.18,.692))
    const a=point(i,r,h,-.127),b=point(i+1,r,h,-.127)
    const d=point(i,edge,top,-.128),e=point(i+1,edge,top,-.128)
    body.surface(a,b,d,e,front,322,i%2?p.pier:p.trim,1.142)
    body.surface(A,B,d,e,[cos((i+.5)*PI/n),0,sin((i+.5)*PI/n)],322,p.pier,1.024)
    const x=point(i,r-.014,h-.014,-.082),y=point(i+1,r-.014,h-.014,-.082)
    body.surface([0,-.082,0],[0,-.082,0],x,y,front,21,p.paper,4,null,null,
      i%5===0?shade(pane,.722):pane)
    body.rod(a,b,.027,crown,330,6)
    body.rod(d,e,.031,p.pier,322,6)
    const ca=point(i,r*.762,h*.762,-.111),cb=point(i+1,r*.762,h*.762,-.111)
    body.rod(ca,cb,.012,p.bronze,330,6)
    if(i%2===0)body.rod([0,-.112,0],a,.023,crown,330,6)
  }
  body.rod([-r,-.124,0],[r,-.124,0],.026,crown,330,7)
  body.disc(0,-.141,.089,.189,crown,321,24)
  body.disc(0,-.153,.089,.134,p.brass,330,24)
  body.disc(0,-.168,.089,.101,p.ivory,321,24)
}

// Dyed cotton pennants hang freely between two weighted rods. They stay
// above the sightline to the two-sided clock, with a folded lower hem.
function hanging(g,t){
  const p=g.palette
  const n=t.n>10?3:2
  const r=min(t.sky+.343,t.gallery-.291)
  const top=t.cap-.556,h=min(2.441,top-max(3.326,t.deck-.373))
  if(h<1.074||r<2.64)return
  const width=h*.497
  for(let j=0;j<n;j++){
    const a=(j===0?t.da*.51:j*TAU/n+t.da*.249)
    if(t.feature==='townClock'&&abs(cos(a-t.facing))>.662)continue
    const [x,y]=centrePoint(t,a,r)
    const q=g.frame(x,y,top,a+.219*t.travel)
    for(const k of both){
      q.rod([k*width*.456,0,.02],[k*width*.456,0,t.cap+t.pitch*1.022-top],.009,p.zinc,330,6)
      q.rod([-width*.567,0,k>0?.02:-h],[width*.567,0,k>0?.02:-h],.021,p.brass,330,8)
    }
    const nx=8,ny=6,variant=(j+t.roof)%4
    for(let b=0;b<=ny;b++){
      const v=b/ny
      for(let i=0;i<=nx;i++){
        const u=i/nx,fold=sin(PI*v)
        const x=width*(u-.5),y=.028*fold*sin(2*TAU*u+2*v)
        const z=-h*v-.047*sin(PI*u)*fold
        const n=[-.169*cos(2*TAU*u+2*v),-1,-.078*fold]
        const d=hypot(...n)
        const index=q.vertex([x,y,z],n.map(v=>v/d),694,u+4*variant,v,p.paper,.953-.117*fold)
        if(i&&b)q.api.quad(index-nx-2,index-nx-1,index-1,index)
      }
    }
  }
}

// Brass relief at the blind end of the tall flight. The tree is raised
// on short standoffs so the branches shadow the stone behind them.
// Each fork produces two new lengths of tubing and a chased leaf.
function relief(g,w,H,t){
  const p=g.palette,r=min(1.719,.399*w,(H-3.816)*.443)
  if(r<.967)return
  const z=5.463
  const q=g.rel(0,-.013,z)
  const gilt=t.piers===1?p.zinc:p.brass
  const forest=t.roof===1?p.navy:p.evergreen
  const crown=t.north?p.cherry:p.bronze
  const nodes=22
  const arc=(v,y,center,step)=>Array.from({length:step+1},(_,i)=>
    [r*v*cos(TAU*i/step),y,center+r*v*sin(TAU*i/step)])
  q.disc(0,-.021,0,r+.119,p.trim,322,36)
  q.disc(0,-.024,0,r+.069,p.pier,322,36)
  q.disc(0,-.027,0,r+.028,r>1.47?p.paper:p.granite,322,36)
  q.pipe(arc(1.034,-.047,0,nodes*2),.027,gilt,330,6)
  q.pipe(arc(.977,-.053,0,nodes*2),.013,forest,330,5)
  for(const k of both)q.rod([k*.13,-.044,-r*.71],[k*.13,-.136,-r*.71],.038,p.zinc,330,6)
  q.block(0,-.119,-r*.672,.711,.123,.114,crown,330)
  q.block(0,-.143,-r*.636,.846,.16,.067,gilt,330)
  q.disc(.41*r,-.07,.371*r,.239*r,p.granite,322,28)
  q.disc(.417*r,-.073,.393*r,.181*r,p.brass,330,28)
  function leaf(A,a,b,k){
    const l=.128*r
    const point=(u,w,offset)=>[A[0]+l*(u*sin(a)+w*cos(a)),A[1]+offset,A[2]+l*(u*cos(a)-w*sin(a))]
    const c=point(0,0,.001),d=point(1.34,0,.014)
    for(const s of both){
      const e=point(.493,.292*s,.012)
      q.surface(c,e,point(.601,0,-.026),d,[0,-.912,.41*s],330,b>0?gilt:k>0?forest:crown,1.)
    }
  }
  function branch(X,Z,len,dir,depth,k){
    const bend=.094*sin(X*4+Z*17+t.roof*.341)
    const A=[X*r,-.163+.013*depth,Z*r]
    const B=[(X+len*.5*sin(dir+bend))*r,-.168+.01*depth,(Z+len*.5*cos(dir+bend))*r]
    const C=[(X+len*sin(dir))*r,-.166+.007*depth,(Z+len*cos(dir))*r]
    const radius=.013+.013*depth
    q.pipe([A,B,C],radius,depth===0?forest:crown,330,6)
    if(depth===0||hypot(C[0],C[2])>.744*r){
      leaf(C,dir,k>0?.36:-.41,k)
      leaf(B,dir-.894*k,-.17,k)
      return
    }
    const angle=(depth>1?.593:.723)+.147*sin(k+dir)
    for(const s of both)branch(C[0]/r,C[2]/r,len*(s===k?.737:.78),
      .82*dir+s*angle+.166*bend,depth-1,s)
  }
  // The number of leaves depends on the span and use of applied work.
  q.pipe([[0,-.173,-.627*r],[.05,-.178,-.397*r],[-.04,-.178,-.177*r],[.023,-.163,.09*r]],
    .093,crown,330,8)
  const full=g.profile.ornament>.437
  for(const k of both){
    branch(.006,-.286,.374,k*.761,full?3:2,k)
    branch(.007,.047,.298,k*.319,2,k)
  }
  const plinth=q.rel(0,-.091,-r-.248)
  const span=min(.892,w-.573)
  plinth.block(0,0,0,span,.153,.296,forest,321)
  plinth.card(0,-.082,.14,span-.024,.021,gilt,330)
  plinth.card(0,-.082,-.14,span-.024,.021,gilt,330)
  const year=1993-round(g.profile.age*15)
  plinth.label(String(year),0,-.087,.011,.158,p.ivory,span-.223,{font:'serif',tracking:.14})
  for(const k of both)plinth.disc(k*(span/2-.066),-.089,0,.017,gilt,330,8)
}
