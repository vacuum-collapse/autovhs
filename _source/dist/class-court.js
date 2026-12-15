// A covered yard is a real break in the run of rooms. Its bridge can be
// followed, seen from a neighbouring junction or missed entirely.
import {random} from './plan.js'
import {pottedPlant} from './plants.js'
import {schoolFitting,ink,ash,deep,steel,brass,tin,cream,ivory,up,down,tone,dye} from './class-fit.js'
import {yardPoint} from './class-yard.js'

const {min,max,abs,ceil,floor,sin,cos,PI}=Math
const iron=[.065,.102,.107],ochre=[.691,.408,.081]
function sideFrame(f,u,v,side){
  const [x,y]=yardPoint(f.p,u,v)
  return schoolFitting(f.api,{x,y,nx:side*f.p.ny,ny:-side*f.p.nx})
}
function pavement(f,a,b,v,w,z,m,paint){
  const {api}=f,n=ceil((b-a)/.341),k=ceil((w-v)/.341)
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
    const p=f.to([a+(b-a)*i/n,v+(w-v)*j/k,z])
    const L=api.light(...p,up,true)
    const index=api.vert(p,up,m,p[0],p[1],dye(L,paint))
    if(i&&j)api.quad(index-n-2,index-n-1,index-1,index)
  }
}

// Cast-iron shoes and uprights sit outside the clear span. The return
// length is measured to the inner face of each lintel, not the boundary.
function barrier(f,u,v,w,z,c){
  const n=ceil((w-v)/1.47),m=.5*(v+w),d=w-v
  f.block(u,m,z,.111,d,.139,644,c.trim)
  for(const h of [.221,.554,.941])f.block(u,m,z+h,.032,d,.036,646,iron)
  f.block(u,m,z+.974,.096,d,.066,645,deep)
  f.block(u,m,z+1.038,.071,d,.014,645,ash)
  for(let i=0;i<=n;i++){
    const y=v+d*i/n
    f.block(u,y,z+.102,.068,.068,.872,644,c.trim)
    f.block(u,y,z+.138,.092,.092,.058,646,tin)
    f.block(u,y,z+.877,.092,.092,.061,646,brass)
    for(let j=1;j<=4&&i<n;j++)f.block(u,y+d*j/(n*5),z+.218,.017,.017,.74,644,iron)
  }
}
function bridge(f,b,paint){
  const {lo,hi,L,radius,z}=b.court
  const oak=b.floor==='parquet'
  const tile=b.court.exhibit==='garden'?[.173,.257,.212]:[.369,.353,.316]
  pavement(f,-radius,radius,0,L,0,oak?641:642,oak?[.422,.233,.102]:tile)
  for(const sign of [-1,1]){
    const u=sign*radius,edge=sign>0?hi-.176:lo+.176
    const l=min(edge,u),h=max(edge,u),w=h-l
    pavement(f,l,h,.176,L-.176,z,642,[.29,.298,.268])
    f.block(u,L*.5,z,.093,L-.352,-z,644,tone(paint.trim,.776))
    f.block(edge,L*.5,z,.032,L-.352,-z,642,paint.band)
    for(const y of [.176,L-.176])f.block((h+l)*.5,y,z,w,.032,-z,642,paint.band)
    barrier(f,u,.212,L-.212,0,paint)
    // Continuous strip of darker tiles and a narrow yellow nosing.
    f.top(u-sign*.173,L*.5,.002,.235,L-.392,644,paint.trim)
    f.top(u-sign*.292,L*.5,.003,.031,L-.392,644,ochre)
  }
}

// Deep steel roof trusses, light baffles and individual panes. The clear
// band along the top of a wall is broken up at every structural bay.
function canopy(f,b,paint){
  const {lo,hi,L,exhibit}=b.court,H=b.height
  const span=hi-lo-.352,depth=L-.352,mid=(lo+hi)*.5
  const n=ceil(depth/2.91),d=depth/n,w=span/ceil(span/1.544)
  const dusk=exhibit==='landing'
  const glass=dusk?[.392,.562,.713]:exhibit==='gallery'?[1.154,1.046,.829]:[.798,1.008,1.128]
  f.api.face(f.to([lo+.176,.176,H]),f.axis([span,0,0]),f.axis([0,depth,0]),down,658,1.187,glass)
  for(let i=1;i<span/w-.01;i++){
    f.block(lo+.176+w*i,L*.5,H-.082,.056,depth,.082,644,tin)
  }
  for(let i=0;i<=n;i++){
    const y=.176+d*i
    f.block(mid,y,H-.117,span,.101,.117,644,iron)
    f.block(mid,y,H-.523,span,.101,.076,644,iron)
    const count=ceil(span/1.428)
    for(let j=0;j<count;j++){
      const a=lo+.176+span*j/count,h=span/count
      f.rod([a,y,H-.486],[a+.5*h,y,H-.097],.021,644,tin,4)
      f.rod([a+.5*h,y,H-.097],[a+h,y,H-.486],.021,644,tin,4)
    }
    for(const s of [-1,1]){
      const u=s>0?hi-.176:lo+.176
      f.block(u-s*.071,y,0,.138,.132,H-.074,644,paint.trim)
      if(i===n)continue
      const mid=y+d*.5,Z=H-.677,z=exhibit==='landing'?Z-.93:2.779
      const pane=sideFrame(f,u,mid,s)
      pane.block(0,.057,z,d-.341,.09,Z-z,644,paint.trim,0,true)
      for(const a of [-1,1]){
        const x=a*(d-.414)*.246
        pane.api.face(pane.to([x-(d-.528)*.239,.112,z+.116]),pane.axis([.478*(d-.528),0,0]),
          [0,0,Z-z-.222],pane.frontN,658,5,tone(glass,.931))
      }
      pane.block(0,.137,z+.687*(Z-z),d-.363,.08,.066,644,cream,0,true)
      pane.block(0,.132,z-.074,d-.19,.254,.099,645,deep)
    }
  }
  for(const s of [-1,1]){
    const u=s>0?hi-.337:lo+.337
    f.block(u,L*.5,H-.692,.197,depth,.214,644,paint.trim)
  }
}

function winterBeds(f,b,r){
  const {lo,hi,L,radius,z}=b.court
  for(const side of [-1,1]){
    const outer=side>0?hi-.176:-lo-.176,w=outer-radius
    const u=side*(radius+min(w*.5,1.564)),y=L*.5
    const d=min(w-.154,2.43),h=min(1.058,.577+r()*.818)
    f.block(u,y,z,d,L-1.041,h,642,[.363,.415,.325])
    f.block(u,y,z+h-.103,d+.045,L-.914,.137,645,ash)
    f.block(u,y,z+h+.033,d-.118,L-1.129,.025,644,[.065,.052,.028])
    const n=min(5,ceil((L-.95)/1.618))
    for(let i=0;i<n;i++){
      const [x,y]=yardPoint(b.court,u+(r()-.5)*.283*d,.567+(L-1.134)*(i+.5)/n)
      const kind=w>1.29&&r()>.517?'palm':r()<.43?'cane':'calathea'
      const scale=min(w*(kind==='palm'?.721:1.245),1.061+r()*.718)
      pottedPlant(f.api,x,y,z+h+.058,{kind,scale,light:1.057,detail:0,seed:floor(r()*4294967296)})
    }
  }
}

function pendulum(f,b){
  const {L,centre:u,z,sign,radius}=b.court
  const v=b.court.pivot,pin=b.height-.653
  const width=min(1.63,(abs(u)-radius)*1.663)
  f.block(u,L*.5,b.height-.597,.204,L-.352,.183,644,iron)
  f.block(u,v,pin,.37,.386,.16,646,steel)
  f.block(u,v,z,width,3.816,.918-z,644,iron)
  f.block(u,v,.918,width+.09,3.943,.104,645,deep)
  f.block(u,v,1.022,width-.045,3.825,.007,646,brass)
  for(let i=-18;i<=18;i++){
    const long=i%5===0
    f.top(u-sign*width*.247,v+.0971*i,1.03,width*(long?.329:.162),long?.017:.009,644,ink)
  }
  const [x,y]=yardPoint(b.court,u,v)
  const across=!!b.court.nx
  f.api.articulate(()=>{
    f.rod([u,v,pin],[u,v,1.433],.013,646,steel)
    const ball=[]
    for(let i=0;i<=16;i++){
      const a=PI*(i/16-.5),d=.251*cos(a)
      ball.push([d,d,1.354+.251*sin(a),1.236])
    }
    f.lathe(u,v,ball,646,[.733,.422,.083],25)
    f.lathe(u,v,[[.018,.018,1.063],[.052,.052,1.126],[.039,.039,1.154]],646,tin)
    f.lathe(u,v,[[.061,.061,1.581],[.061,.061,1.647],[.019,.019,1.665]],646,tin)
  },(a,i)=>{
    a[i+6]=1014;a[i+7]=pin
    a[i+8]=across?12+a[i]-x:4+a[i+1]-y
  })
}

// A school counting frame in the dimensions of a climbing frame. The
// same ten beads share each rail but split into two different groups.
function countingFrame(f,b,r){
  const {centre:u,sign,L,z}=b.court
  const g=sideFrame(f,u,L*.5,sign),w=min(6.87,L-1.48)
  const d=min(w/27,.218),h=2.441+2*d
  for(const s of [-1,1]){
    g.block(s*w*.5,0,z,.211,.238,h-z+.17,645,ash)
    g.block(s*w*.5,0,z,.296,.422,.262,646,steel)
  }
  for(const a of [h,.298])g.block(0,0,a,w,.214,.16,645,deep)
  const colours=[[.68,.041,.013],[.563,.363,.05],[.146,.246,.169],[.457,.084,.032],[.076,.151,.351]]
  for(let j=0;j<5;j++){
    const z=.746+j*(h-.961)*.25,count=floor(11*r())
    g.rod([-w*.5,0,z],[w*.5,0,z],.037,646,brass)
    for(let i=0;i<10;i++){
      const x=i<count?-w*.5+.143+(2*i+1)*d:w*.5-.143-(19-2*i)*d
      g.lathe(x,0,[[.01,.01,z-d],[.74*d,.74*d,z-.63*d],[d,d,z],
        [.74*d,.74*d,z+.63*d],[.01,.01,z+d]],644,colours[j],10)
    }
  }
}

function miniatureDoor(g,z,x,paint,number){
  const w=1.183
  g.block(x,.063,z,w,.152,2.338,644,paint.trim,0,true)
  g.block(x,.151,z+.051,w-.194,.044,2.192,645,paint.door,0,true)
  g.block(x,.182,z+1.135,.728,.049,.896,644,cream,0,true)
  g.front(x,.213,z+1.201,.604,.78,658,[.458,.556,.622],1.601)
  g.block(x,.185,z+.184,.736,.037,.661,645,deep)
  g.block(x+.391,.237,z+.937,.132,.089,.056,646,brass)
  g.block(x,.219,z+1.43,.486,.048,.273,644,ink)
  g.label(String(number),x,.255,z+1.486,.153,ivory,.39)
}

// Two landings face one another across an unbridged break. Their room
// numbers agree even though they are on opposite sides of the court.
function lostLanding(f,b,paint){
  const {lo,hi,L,z}=b.court
  const y=L*.5,height=2.838,w=hi-lo-.352,length=.362*w
  for(const side of [-1,1]){
    const u=side>0?hi-.176:lo+.176
    const g=sideFrame(f,u,y,side)
    g.block(0,.5*length,height-.236,2.037,length,.236,644,paint.trim)
    g.block(0,length,height-.16,2.132,.078,.194,645,ash)
    miniatureDoor(g,height,0,paint,b.number)
    for(const s of [-1,1]){
      barrier(g,s*.943,.193,length,height,paint)
      g.block(s*.931,.435,z,.176,.213,height-z-.236,644,paint.band)
      g.rod([s*.931,.435,height-1.917],[s*.931,length-.186,height-.196],.068,644,paint.trim)
    }
  }
}

function exhibition(f,b,r,side){
  const {lo,hi,L,z,radius}=b.court
  const width=(side<0?-lo:hi)-radius-.176
  const u=side*(radius+min(width*.65,1.346))
  const g=sideFrame(f,u,L*.5,side)
  const n=min(5,floor((L-.81)/1.593)),d=(L-.81)/n
  for(let i=0;i<n;i++){
    const x=(i+.5-.5*n)*d,w=min(d-.226,1.511),y=1.032+r()*.153
    for(const p of [-1,1]){
      g.block(x+p*w*.366,0,z,.062,.064,2.419-z,646,steel)
      g.block(x+p*w*.366,0,z,.172,min(.364,.69*width),.094,644,iron)
    }
    g.block(x,0,y-.098,w,.078,1.453,645,deep)
    g.front(x,.043,y-.012,w-.113,1.249,657,cream)
    g.poster((i+b.number)%4,x,.054,y+.065,w-.248,1.093)
    g.block(x,.072,y-.098,w,.076,.068,646,brass)
  }
}

function coveredYard(api,b,paint){
  const q=b.court,{exhibit}=q,r=random(q.seed)
  const f=schoolFitting(api,q,api.light(...yardPoint(q,0,q.L*.5),1.386,up))
  bridge(f,b,paint)
  canopy(f,b,paint)
  if(exhibit==='garden')winterBeds(f,b,r)
  else if(exhibit==='landing')lostLanding(f,b,paint)
  else{
    if(exhibit==='pendulum')pendulum(f,b)
    else if(exhibit==='scale')countingFrame(f,b,r)
    else exhibition(f,b,r,q.sign)
    exhibition(f,b,r,-q.sign)
  }
}
export function campusFittings(api,c){
  for(const b of c.blocks)if(b.court)coveredYard(api,b,c.paint)
  const H=c.campus.publicHeight
  if(H<=2.76)return
  // Short transverse architraves are revealed only in the higher wings.
  for(const h of c.halls){
    const span=h.hi-h.lo,step=span/ceil(span/4.876)
    for(let i=1;i<span/step-.01;i++){
      const p=h.lo+i*step
      const f=schoolFitting(api,{x:h.axis?h.p:p,y:h.axis?p:h.p,nx:h.axis?0:1,ny:h.axis?1:0})
      f.block(0,0,H-.091,h.width,.146,.091,644,c.paint.trim)
      for(const s of [-1,1]){
        const w=h.width*.5
        f.rod([s*(w-.05),0,H-.453],[s*(w-.418),0,H-.072],.047,646,tin,4)
      }
    }
  }
}
