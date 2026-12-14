import {workshop} from './library-craft.js'
import {poolSoffit} from './pool-plan.js'

// Height over the original deck remains 2.555 metres at both doors.
// Glazing begins *above* the arcade spring. Its sill is high enough to
// hide any outside horizon on the reflected pass as well as in camera.
const {abs,min,max,hypot,sin,cos,ceil,floor,PI}=Math
const H=2.76,deck=.205,surface=.042,up=[0,0,1],down=[0,0,-1]
const both=[-1,1]
const black=[.013,.018,.021],rubber=[.046,.058,.062],ivory=[.778,.774,.683]
const white=[1,1,1],stainless=[.953,.931,.907],slate=[.212,.247,.251],paint=[.426,.459,.418]
const mixes=[
  [[.024,.179,.214],[.035,.336,.347],[.087,.152,.174],[.497,.251,.079]],
  [[.037,.091,.231],[.17,.352,.569],[.052,.084,.144],[.676,.43,.115]],
  [[.214,.062,.032],[.534,.229,.147],[.085,.106,.08],[.551,.398,.157]],
  [[.486,.321,.068],[.617,.479,.173],[.146,.117,.062],[.384,.204,.102]]
]
const woods=[[.428,.236,.103],[.354,.141,.064],[.522,.327,.159],[.291,.167,.078]]
export function poolShop(room,api){
  const c=room.custom
  const [ink,teal,iron,ochre]=mixes[c.trim],oak=woods[c.finish]
  const light=(p,n)=>api.light(p[0],p[1],p[2],n,n[2]>.7&&p[2]<.29)
  return workshop(room,api,light,{ink,teal,iron,ochre,oak,nickel:stainless,slate,ivory,rubber})
}

// Build the intrados and both side cheeks of a tapered/curved truss. A
// tiny overlap at the joints hides seams between the chordal segments.
function truss(g,x,z,X,Z,y,width,h,color){
  const t=hypot(X-x,Z-z)
  const n=[(Z-z)/t,0,(x-X)/t]
  const d=width/2,a=y-d,b=y+d
  g.surface([x,a,z-h],[X,a,Z-h],[x,b,z-h],[X,b,Z-h],n,20,color,1.08)
  for(const s of both){
    const Y=y+s*d
    g.surface([x,Y,z-h],[X,Y,Z-h],[x,Y,z+.008],[X,Y,Z+.008],[0,s,0],20,color,1.28)
    const v=Y+.004*s
    g.surface([x,v,z-h+.019],[X,v,Z-h+.019],[x,v,z-h+.036],[X,v,Z-h+.036],[0,s,0],20,slate,2.1)
  }
}

function luminousWindows(g,xs){
  const {roof:r,night}=g.c,{iron}=g.palette
  const h=x=>poolSoffit(r,x)
  const tone=night?[.084,.144,.184]:[1.518,2.013,2.232]
  const step=1.17
  // Smallest unit is a single pane. The compression gasket is recessed
  // behind the metal front flange, with a deeper structural mullion at
  // every fourth unit. No visible exterior on the other side.
  for(const sign of both){
    const y=sign>0?r.a:r.b,n=[0,sign,0]
    for(let i=1;i<xs.length;i++){
      const x=xs[i-1],X=xs[i],z=h(x),Z=h(X)
      const flux=(1+.09*sin(i*10.731+sign))*(sign<0?1:.864)
      const glow=tone.map(v=>v*flux)
      g.surface([x,y,H-.016],[X,y,H-.016],[x,y,z+.004],[X,y,Z+.004],n,542,white,2.51,null,null,glow)
      // Glazing bars clip the swept profile, never extend through it.
      for(let j=1;H+j*step<max(z,Z);j++){
        const w=H+step*j
        const l=z>=w?x:x+(w-z)/(Z-z)*(X-x)
        const v=Z>=w?X:x+(w-z)/(Z-z)*(X-x)
        if(v-l>.01)g.block((l+v)/2,y+sign*.044,w,v-l+.002,.097,.04,iron)
      }
    }
    for(let j=1;j<xs.length-1;j++){
      const x=xs[j],top=h(x)-.038,height=top-H
      const post=j%4===0
      if(height>.07)g.block(x,y+sign*(post?.079:.043),H+height/2,post?.123:.047,post?.174:.107,height,post?paint:iron)
      if(post)g.block(x,y+sign*.147,H+.061,.164,.126,.118,slate)
    }
    g.block(0,y+.045*sign,H-.004,r.half*2,.183,.154,paint)
    g.block(0,y+.111*sign,H-.071,r.half*2,.131,.037,iron)
    // The sill turns the corner, then returns along the side clerestory.
    const x=-sign*r.half,X=x+sign*.056,depth=r.b-r.a,Y=(r.a+r.b)*.5
    const cap=h(x),height=cap-H
    g.block(X,Y,H-.012,.15,depth,.17,paint)
    g.block(X+.042*sign,Y,H-.094,.098,depth,.037,iron)
    const parts=ceil(depth/1.15),bay=depth/parts
    for(let i=0;i<parts;i++){
      const y0=r.a+bay*i,y1=y0+bay
      const glow=tone.map(v=>v*(.38+.14*sin(i*.296+.33*sign)))
      g.surface([x,y0,H-.008],[x,y1,H-.008],[x,y0,cap],[x,y1,cap],[sign,0,0],542,white,2.3,null,null,glow)
      const post=i%3===0
      g.block(X,y0,H+height*.5,.144,post?.106:.046,height,post?paint:iron)
    }
    for(let j=1;j*step<height;j++)g.block(X-.007*sign,Y,H+step*j,.116,depth,.036,iron)
  }
}

function roofShell(g){
  const {roof:r}=g.c,{a,b,half}=r
  const low=(from,to)=>{
    if(g.c.learner){
      if(to-from>.01)g.slab(0,(from+to)*.5,H,2*half,to-from,ivory,791,.411,null,down)
    }else g.api.face([-half,from,H],[2*half,0,0],[0,to-from,0],down,22,.328)
  }
  if(r.kind==='low'){
    low(0,g.room.depth)
    return
  }
  low(0,a);low(b,g.room.depth)
  const xs=Array.from({length:25},(_,i)=>(i-12)*(half/12))
  if(r.kind!=='barrel'){
    // Insert the actual ridge rather than flattening the closest chord.
    const j=xs.findIndex(x=>x>=r.ridge)
    if(xs[j]-r.ridge<.22)xs[j]=r.ridge
    else if(r.ridge-xs[j-1]<.22)xs[j-1]=r.ridge
    else xs.splice(j,0,r.ridge)
  }
  const h=x=>poolSoffit(r,x)
  const spans=ceil((b-a)/3.43),pitch=(b-a)/spans
  const {oak}=g.palette
  const pale=g.profile.material==='paint'
  const color=pale?[.541,.548,.474]:oak
  const beam=r.kind==='barrel'?[.682,.658,.551]:[.57,.594,.527]
  for(let i=1;i<xs.length;i++){
    const x=xs[i-1],X=xs[i],z=h(x),Z=h(X),D=hypot(X-x,Z-z)
    const n=[(Z-z)/D,0,(x-X)/D]
    // Narrow cedar acoustic strips run *across* the roof span. The top
    // half of the transverse beams disappears into the ceiling void.
    g.surface([x,a,z],[X,a,Z],[x,b,z],[X,b,Z],n,541,color,.67,
      q=>.804+.196*min(1,abs((q[1]-a)/pitch-Math.round((q[1]-a)/pitch))*12))
    for(let j=0;j<=spans;j++){
      const end=j===0||j===spans,y=a+pitch*j+(j===0?.077:j===spans?-.077:0)
      truss(g,x,z,X,Z,y,end?.186:.147,end?.244:.167,beam)
    }
  }
  luminousWindows(g,xs)
  // End shoes, bolted plates, and repeated boxed rainwater collectors.
  for(let j=1;j<spans;j++){
    const y=a+j*pitch
    for(const s of both){
      const x=s*(half-.131),height=h(s*half)-H
      g.block(x,y,H+height*.5,.228,.228,height,paint)
      g.block(x-s*.092,y,H+.172,.116,.286,.252,slate)
      g.block(x,y,H-.127,.124,.224,.269,paint)
      g.rod([x-.056*s,y,H+.211],[x-.559*s,y,h(x-.559*s)-.12],.037,stainless,43,7)
    }
  }
  if(r.kind==='fold'){
    const z=h(r.ridge)-.16
    g.block(r.ridge,(a+b)*.5,z,.229,b-a,.153,paint)
    g.block(r.ridge,(a+b)*.5,z-.089,.247,b-a,.047,rubber)
  }
}

export function vapourLamp(g,x,y,z,live,side=false){
  const {block,rod}=g
  const b=g.rel(x,y,z,side?PI/2:0)
  const tint=live?[1.946,2.237,2.131]:[.121,.146,.138]
  // Pressed trough, opal acrylic, stainless retaining clips. Keep the
  // lamp face itself out of the ray field but let the trough occlude.
  b.block(0,0,0,1.526,.22,.077,paint,20)
  b.block(0,0,-.041,1.509,.211,.018,rubber)
  b.block(0,0,-.074,1.487,.198,.059,ivory,549,0,tint)
  for(const d of both){
    b.block(d*.747,0,-.048,.021,.216,.087,ivory)
    for(const s of both)for(const u of [.243,.56])b.block(d*u,s*.1,-.052,.028,.014,.078,stainless,43)
    const pt=b.p(d*.571,0,.033),Z=poolSoffit(g.c.roof,pt[0])
    if(z<H)continue
    rod(pt,[pt[0],pt[1],Z+.008],.008,stainless,43,6)
    block(pt[0],pt[1],Z-.034,.141,.082,.065,slate)
  }
}

function air(g){
  for(const {x,y,z,nx} of g.c.vents){
    const b=g.frame(x,y,z,-nx*PI/2)
    b.block(0,.04,0,1.619,.113,.25,rubber)
    b.card(0,-.021,0,1.554,.202,slate,547)
    for(const s of both){
      b.block(0,-.03,s*.115,1.61,.043,.027,ivory)
      b.block(.799*s,-.03,0,.031,.042,.25,ivory)
      b.block(.256*s,-.033,0,.018,.029,.21,paint)
    }
  }
  // An exposed feed staying on the warm side of each arcade. Elbows
  // return at the pilasters and carry a short brass bleed fitting.
  for(const d of both){
    const r=g.c.roof,y0=r.a+.127,y1=r.b-.127
    const x=d*(r.half-.249),h=g.c.roof.kind==='low'?2.495:2.639
    for(const k of [0,1]){
      const z=h-.131*k
      g.rod([x,y0,z],[x,y1,z],.041,paint,543,9)
      for(const y of [y0,y1]){
        g.rod([x,y,z],[x+.249*d,y,z],.041,paint,543,8)
        g.rod([x,y,z-.035],[x,y,z+.037],.05,paint,543,9)
      }
      const n=ceil((y1-y0)/2.46)
      for(let j=0;j<n;j++){
        const y=y0+(y1-y0)*(j+.5)/n
        g.rod([x,y-.031,z],[x,y+.031,z],.049,stainless,43,8)
        if(k===1)g.block(x+d*.117,y,z+.075,.256,.024,.021,slate)
      }
    }
  }
}

export function hallShell(g){
  roofShell(g)
  air(g)
  for(const {x,y,z,live} of g.c.bars)vapourLamp(g,x,y,z,live)
  if(g.c.court)vapourLamp(g,g.c.B,g.c.court.y,H-.041,true,true)
}

// A rail bent in a vertical plane has a fixed binormal. Carry it around
// the whole bend, including the vertical tangent at the deck socket.
export function railPipe(g,curve,r=.0218,sides=10){
  for(let i=0;i<curve.length;i++){
    const [x,y,z]=curve[i]
    const a=curve[max(0,i-1)],b=curve[min(curve.length-1,i+1)]
    const dy=b[1]-a[1],dz=b[2]-a[2],len=hypot(dy,dz)
    const L=g.lit([x,y,z],up,stainless)
    for(let k=0;k<=sides;k++){
      const A=PI*2*k/sides,u=cos(A),v=sin(A)*dz/len,w=-sin(A)*dy/len
      const j=g.vertex([x+r*u,y+r*v,z+r*w],[u,v,w],11,k/sides,z,stainless,1,L)
      if(i&&k)g.api.quad(j-sides-2,j-sides-1,j-1,j)
    }
  }
}

// Shallow spectator benches follow the actual free strip left by the
// bath. Each bench is accessible from the side via two half-risers.
export function gallery(g){
  const q=g.c.gallery
  if(!q)return
  const b=g.frame(q.x,(q.a+q.b)/2,deck,q.dir*PI/2)
  const {block,rod,card}=b
  const {iron,ink,oak}=g.palette
  const run=.744,rise=.303,len=q.b-q.a
  const w=len-1.071,m=.48
  const stepX=-len/2+.438,braces=ceil(w/1.49)
  // Damp sub-wall, two return edges and the transverse ventilation slot.
  block(0,q.rear*.5,rise*q.count*.5,len,q.rear,rise*q.count,slate)
  for(const z of [.47,.82])rod([-len*.5,.014,rise*q.count+z],[len*.5,.014,rise*q.count+z],.022,paint,543)
  for(let j=0;j<=braces;j++){
    const x=(j/braces-.5)*(len-.071)
    rod([x,.014,rise*q.count-.004],[x,.014,rise*q.count+.835],.022,paint,543)
  }
  for(let i=0;i<q.count;i++){
    const y=-run*i,Y=y-run,h=(q.count-i)*rise
    const cap=g.profile.material==='wood'?oak:[.587,.564,.492]
    block(m,y-run*.5,h*.5,w+.08,run,h,[.544,.551,.488],20)
    block(m,Y+.021,h-.025,w+.08,.087,.05,cap,544)
    block(m,Y-.011,h-.052,w+.08,.018,.014,ink,543)
    if(i===q.count-1){
      for(let j=0;j<braces;j++){
        const x=m+w*((j+.5)/braces-.5)
        if(abs(x-m)>.713)card(x,Y-.007,h-.164,min(.479,w/braces*.63),.115,slate,547)
      }
    }
    for(let j=0;j<=braces;j++){
      const x=m+(w-.236)*(j/braces-.5)
      block(x,y-.22,h+.045,.047,.31,.095,iron,543)
      block(x,y-.22,h+.086,.067,.35,.028,slate,543)
    }
    for(let j=0;j<3;j++)
      block(m,y-.082-.111*j,h+.119,w,.104,.047,oak,544)
    for(let j=0;j<2;j++){
      const a=y-j*run/2,z=h-j*rise/2
      block(stepX,a-run/4,z/2,.878,run/2,z,[.451,.448,.402])
      block(stepX,a-run/2+.018,z-.012,.89,.078,.026,ivory)
      block(stepX,a-run/2+.014,z+.003,.876,.021,.005,iron)
    }
  }
  for(const s of both){
    const x=stepX+.376*s
    const slope=rise/run
    const low=-q.width-.096,high=-.097
    const length=high-low
    const z=y=>.791+slope*(y-low)
    const points=[[x,low,0],[x,low,z(low)-.063],[x,low+.017,z(low)-.016],[x,low+.071,z(low+.071)],
      [x,high-.061,z(high-.061)],[x,high-.024,z(high)-.041],[x,high,z(high)-.101],[x,high,q.count*rise]]
    railPipe(b,points,.0217,10)
    for(let j=1;j<q.count;j+=2){
      const y=high-j*run
      rod([x,y,z(y)-.823],[x,y,z(y)],.017,stainless,43,8)
    }
    for(const [y,h] of [[low,0],[high,q.count*rise]])
      rod([x,y,h],[x,y,h+.046],.045,stainless,43,9)
  }
  // Tubular end rail. Return the grip to the concrete rather than
  // terminating it at hand height.
  const x=len*.5-.006
  for(let j=0;j<q.count;j++){
    const y=-run*j-.081,z=(q.count-j)*rise
    rod([x,y,z-.067],[x,y,z+.804],.021,paint,543)
  }
  for(const h of [.446,.799])
    rod([x,-.081,q.count*rise+h],[x,-q.width+run-.082,rise+h],.023,paint,543)
  b.label('SPECTATORS',m,-q.width-.006,.152,.073,iron,.91)
}

export function islandBath(g){
  const q=g.c.island
  if(!q)return
  const {x,a,b,d,radius:R,dir}=q
  const {ink,teal}=g.palette
  const z=surface-d,bench=surface-.337,Y=(a+b)*.5
  const count=20,sides=[]
  // Cut two true semicircular coves into the upper surface. Each fan
  // between the coping and a square corner hides the underlying water.
  for(const s of both){
    const cy=s<0?a+R:b-R
    for(let i=0;i<=count;i++){
      const angle=(s<0?i:count-i)*PI/count
      const u=cos(angle),v=s*sin(angle)
      const p=[x+R*u,cy+R*v,u,v]
      if(i){
        const prev=sides.at(-1),corner=[x+(p[0]+prev[0]>2*x?R:-R),s<0?a:b,deck]
        g.surface([p[0],p[1],deck],[prev[0],prev[1],deck],corner,corner,up,23,white,1.14)
      }
      sides.push(p)
    }
  }
  const sill=q.radius>1.65?.479:.391
  g.slab(x,Y,z,2*R,b-a,white,22,.482)
  for(let i=0;i<sides.length;i++){
    const A=sides[i],B=sides[(i+1)%sides.length]
    const len=hypot(A[2]+B[2],A[3]+B[3])
    const n=[-(A[2]+B[2])/len,-(A[3]+B[3])/len,0]
    const p=(u,v,h)=>[u[0]+v*u[2],u[1]+v*u[3],h]
    const band=(v,h,V,H,c,m=540,norm=n)=>g.surface(p(A,v,h),p(B,v,h),p(A,V,H),p(B,V,H),norm,m,c,.913)
    band(-sill,z,-sill,bench,white,22)
    band(-sill,bench,0,bench,ivory,540,up)
    band(-sill,bench+.002,-sill+.067,bench+.002,teal,540,up)
    band(0,bench,0,deck-.024,white,22)
    band(-.003,surface-.048,-.003,surface+.054,teal)
    band(-.003,surface+.064,-.003,surface+.088,ink)
    band(0,deck-.026,.024,deck+.022,ivory)
    band(.024,deck+.022,.213,deck+.022,ivory,540,up)
    band(.213,deck+.022,.223,deck,ink,540,up)
    band(.228,deck+.004,.258,deck+.004,ink,540,up)
    if(i%5===1){
      const p0=p(A,-.003,bench+.16),p1=p(A,-.026,bench+.16)
      g.rod(p0,p1,.051,ivory,20,10)
      g.rod(p1,p(A,-.031,bench+.16),.036,stainless,43,10)
      g.rod(p1,p(A,-.034,bench+.16),.014,rubber,20,8)
    }
  }
  // Half-submerged step entry, stainless rail with a real kick plate.
  // Local positive Y is the direction into the cove.
  const stairs=g.frame(x-dir*R,Y,deck,dir*PI/2)
  const w=min(.942,b-a-2*R-.086),run=.274
  const steps=ceil((deck-z)/.179),rise=(deck-z)/steps
  for(let j=0;j<steps-1;j++){
    const h=(steps-1-j)*rise,high=-(j+1)*rise
    stairs.block(0,(j+.5)*run,high-h*.5,w,run,h,ivory,540)
    stairs.block(0,(j+.95)*run,high-.012,w,.052,.03,ink,540)
  }
  for(const s of both){
    const u=s*(w/2-.078),v=(steps-1.47)*run
    railPipe(stairs,[[u,-.276,0],[u,-.276,.643],[u,-.258,.698],[u,-.213,.738],[u,-.148,.761],
      [u,-.058,.742],[u,v,.752-v*rise/run],[u,v+.061,.672-v*rise/run],[u,v+.071,z-deck]],
      .023,10)
    stairs.rod([u,-.276,0],[u,-.276,.021],.064,stainless,43,10)
    stairs.rod([u,-.276,.021],[u,-.276,.042],.03,stainless,43,10)
  }
  const target=stairs.rel(0,-.483,.01)
  target.rect(0,0,0,.382,.154,ivory,540)
  target.label(d.toFixed(2)+' m',0,0,.0013,.087,ink,.359,{normal:up,top:[0,1,0]})
  g.api.face([q.l,q.a,surface],[q.r-q.l,0,0],[0,q.b-q.a,0],up,24,.312)
}
