import {arcadeWindow,informationDesk} from './promenade-fittings.js'
import {across} from './promenade.js'

const {sin,cos,hypot,PI,abs,max,min,ceil,round}=Math
const sides=[-1,1]
const up=[0,0,1],down=[0,0,-1]
const mix=(x,y,t)=>x+(y-x)*t
const dye=(color,t)=>color.map(v=>v*t)
const fix=(p,u,z)=>[...across(p,u),z]
const edge=d=>.447+.553*min(1,max(0,d)*6)
const join=(g,A,B,r,color,m=330,N=6)=>g.rod(A,B,r,color,m,N)
function panel(g,a,b,u,v,z,Z,h,H,n,m,color,step=1.242,uv=null,oc=null){
  g.surface(fix(a,u,z),fix(b,v,Z),fix(a,u,h),fix(b,v,H),n,m,color,step,oc,uv)
}
function slab(g,a,b,l,r,z,n,m,color,step=.656,uv=null,oc=null){
  g.surface(fix(a,l,z),fix(a,r,z),fix(b,l,z),fix(b,r,z),n,m,color,step,oc,uv)
}
const roofLight=g=>dye([1.107,1.267,1.361],(.908+.298*g.c.day)*(.76+.463*g.profile.lighting))

// Narrow corridors and broad stairs use the same pair of offset kerbs.
// A riser spans two consecutive half steps around the surveyed height.
function paving(g,a,b,w,prev,code){
  const p=g.palette,r=w/2,h=(a.z+b.z)/2
  const mat=p.floorMat===320?681:p.floorMat
  const uv=([x,y],u,v)=>[u*w-r+(mat===681?32*code:-64),mix(a.s,b.s,v)+(mat===681?64*g.c.styleIndex:0)]
  slab(g,a,b,-r,r,h,up,mat,p.floor,.623,uv,(_,u,v)=>
    edge((.5-abs(u-.5))*w)*(abs(a.z-b.z)>.021?.764+.236*min(1,v*6):1))
  if(abs(h-prev)>.001){
    const l=min(h,prev),top=max(h,prev)
    const n=[-sin(a.a)*Math.sign(h-prev),-cos(a.a)*Math.sign(h-prev),0]
    g.surface(fix(a,-r,l),fix(a,r,l),fix(a,-r,top),fix(a,r,top),n,322,p.trim,1.21,
      (_,u,v)=>.586+.317*v)
    join(g,fix(a,-r,top),fix(a,r,top),.013,p.bronze,330,6)
    const q=h>prev?1:-1
    const stripe=(u,d)=>[a.x+cos(a.a)*u+sin(a.a)*q*d,a.y-sin(a.a)*u+cos(a.a)*q*d,top+.0018]
    g.surface(stripe(-r,.014),stripe(r,.014),stripe(-r,.078),stripe(r,.078),up,331,p.slate,1.124)
  }
  return h
}

function skin(g,q,a,b,k,index){
  const p=g.palette,r=q.w/2,u=k*r
  const w=(a.a+b.a)*.5
  const n=[-k*cos(w),k*sin(w),0]
  const u0=a.z-.153,u1=b.z-.153,h0=a.z+.952,h1=b.z+.952
  panel(g,a,b,u,u,u0,u1,h0,h1,n,697,g.c.styleIndex===2?p.granite:p.trim,1.163)
  panel(g,a,b,u,u,h0,h1,q.cap,q.cap,n,321,p.wall,.821,null,
    (_,x,y)=>.669+.331*min(1,(1-y)*9,y*8))
  panel(g,a,b,u-k*.033,u-k*.033,u0,u1,a.z+.141,b.z+.141,n,322,p.slate)
  panel(g,a,b,u-k*.037,u-k*.037,h0-.053,h1-.053,h0+.047,h1+.047,n,322,p.pier)
  panel(g,a,b,u-k*.047,u-k*.047,q.cap-.16,q.cap-.16,q.cap,q.cap,n,321,p.trim)
  if(q.bands){
    const col=g.c.styleIndex===2?p.burgundy:p.evergreen
    panel(g,a,b,u-k*.032,u-k*.032,q.cap-.419,q.cap-.419,q.cap-.304,q.cap-.304,n,697,col)
    panel(g,a,b,u-k*.042,u-k*.042,q.cap-.324,q.cap-.324,q.cap-.296,q.cap-.296,n,330,p.brass)
    panel(g,a,b,u-k*.018,u-k*.018,a.z+.73,b.z+.73,a.z+.778,b.z+.778,n,697,col)
  }
  if(q.rise){
    const A=fix(a,u-k*.173,a.z+.924),B=fix(b,u-k*.173,b.z+.924)
    join(g,A,B,.041,p.oak,333,9)
    if(index%3===0){
      const tie=fix(a,u-k*.169,a.z+.819)
      join(g,tie,A,.014,p.brass)
      join(g,tie,fix(a,u,a.z+.819),.021,p.brass)
    }
  }else if(q.ornament){
    join(g,fix(a,u-k*.039,h0+.039),fix(b,u-k*.039,h1+.039),.021,p.bronze)
  }
  if(index%6===4){
    const f=g.frame(...across(a,u),a.z,a.a+k*PI/2)
    const height=q.cap-a.z
    f.block(0,-.041,height/2,.207,.161,height,q.rise?p.pier:p.wall,322)
    f.block(0,-.079,height-.226,.257,.219,.147,p.pier,322)
    if(q.bands){
      f.block(0,-.061,.152,.236,.208,.303,p.slate,322)
      f.card(0,-.124,height*.5,.087,height-.849,p.trim,697)
      f.block(0,-.111,height-.344,.241,.179,.086,p.bronze,330)
    }
  }
}
function vault(g,q,a,b,index){
  const p=g.palette,r=q.w/2,h=q.cap
  if(!q.glass){
    slab(g,a,b,-r,r,h,down,323,p.ceiling,.827)
    if(q.ornament&&index%8===1){
      const leg=g.frame(a.x,a.y,h,a.a)
      leg.block(0,0,-.039,q.w+.016,.247,.086,p.pier,322)
      leg.block(0,0,-.083,q.w-.026,.103,.057,p.wall,321)
      leg.rect(0,0,-.112,q.w-.027,.028,p.bronze,330)
    }
    return
  }
  const span=r*.781,H=h+.837
  const light=roofLight(g)
  const frame=g.c.styleIndex===2?p.iron:q.vault?p.pier:p.trim
  const theta=(a.a+b.a)*.5
  const shape=q.vault?[[1,0],[.81,.531],[.54,.824],[.259,.963],[0,1]]:[[1,0],[0,1]]
  const arch=index%10===4
  for(const k of sides){
    slab(g,a,b,k*r,k*span,h,down,321,p.ceiling,1.154)
    join(g,fix(a,k*span,h),fix(b,k*span,h),.053,frame)
    for(let i=1;i<shape.length;i++){
      const [x,z]=shape[i-1],[u,v]=shape[i]
      const w=(x-u)*span,d=(v-z)*.837,inv=1/hypot(w,d)
      const n=[-k*d*cos(theta)*inv,k*d*sin(theta)*inv,-w*inv]
      const uv=(_,s,t)=>[(1-mix(x,u,s))*2,mix(a.s,b.s,t)/1.328]
      const A=fix(a,k*span*x,h+.837*z),B=fix(b,k*span*x,h+.837*z)
      const C=fix(a,k*span*u,h+.837*v),D=fix(b,k*span*u,h+.837*v)
      g.surface(A,C,B,D,n,682,p.white,8,null,uv,light)
      if(i===2)join(g,A,B,.02,p.zinc)
      if(index%3===0)join(g,A,C,.039,frame)
    }
    if(!q.arch&&arch){
      join(g,fix(a,k*r,h-.476),fix(a,k*span,h),.055,frame)
      join(g,fix(a,k*r,h-.274),fix(a,0,h-.136),.028,p.zinc)
      if(q.truss){
        join(g,fix(a,k*span*.42,h-.169),fix(a,0,H),.03,frame)
        join(g,fix(a,k*span*.42,h-.169),fix(a,k*span,h),.024,frame)
      }
    }
  }
  join(g,fix(a,0,H),fix(b,0,H),.043,frame)
  if(q.arch&&arch)basketArch(g,a,r,h)
}

// Transverse spandrels below the glass roof. The lower edge is a true
// extruded arch and the weighted brass moulding follows the same spring.
function basketArch(g,a,r,h){
  const q=g.frame(a.x,a.y,h,a.a),p=g.palette
  const rise=min(1.46,r*.587)
  const stone=p.pier
  const tone=g.c.styleIndex%2?p.trim:p.wall
  const node=(i,d,k,width=0)=>{
    const angle=PI*i/18
    return [(r-.047+width)*cos(angle),d,(rise+width)*sin(angle)-rise-.092+k]
  }
  const points=[]
  for(let i=0;i<18;i++){
    const phi=(i+.5)*PI/18
    const n=[-cos(phi),0,-sin(phi)]
    const A=node(i,-.106,0),B=node(i+1,-.106,0)
    const C=node(i,.106,0),D=node(i+1,.106,0)
    q.surface(A,B,C,D,n,322,stone,1.146)
    for(const k of sides){
      const U=k<0?A:C,V=k<0?B:D
      q.surface(U,V,[U[0],U[1],0],[V[0],V[1],0],[0,k,0],321,tone,1.71)
      const d=k*.119
      q.surface(node(i,d,.01),node(i+1,d,.01),node(i,d,.052,.044),
        node(i+1,d,.052,.044),[0,k,0],322,i%2?stone:p.trim,1.806)
    }
    points.push(node(i,0,-.012))
  }
  points.push(node(18,0,-.012))
  q.pipe(points,.035,p.brass,330,6)
  for(const k of sides){
    q.block(k*(r-.04),0,-rise*.5,.147,.283,rise+.261,stone,322)
    q.block(k*(r-.097),0,-rise-.097,.234,.346,.182,p.trim,322)
  }
}

function display(g,q,ad,k,panelAd){
  const p=g.palette
  const index=max(2,min(q.points.length-3,round(ad*q.points.length)))
  const t=q.points[index]
  const target=g.frame(...across(t,k*(q.w/2-.157)),t.z,t.a+k*PI/2)
  const size=q.rise?.729:.839
  const art=k===1?(g.c.styleIndex%2?'film':'friends'):(g.c.styleIndex%2?'sale':'autumn')
  const h=k===1?size*1.364:size*.667
  target.block(0,.034,1.809,size+.108,.138,h+.143,p.zinc,330)
  panelAd(target,art,0,-.041,1.809,size,h,!q.rise)
  for(const x of [-.31,.31]){
    for(const z of [-1,1])target.screw(x,-.088,1.812+z*(h/2+.011),.005)
  }
}
function gallery(g,q,panelAd){
  const p=g.palette
  let prev=q.points[0].z
  const step=q.rise?0:g.c.styleIndex
  for(let i=1;i<q.points.length;i++){
    const a=q.points[i-1],b=q.points[i]
    prev=paving(g,a,b,q.w,prev,step)
    for(const k of sides){
      const s=q.windows?.find(p=>p.k===k&&i>p.first&&i<=p.last)
      if(!s){skin(g,q,a,b,k,i);continue}
      const u=k*q.w/2
      const v=j=>k*(.5-(j-s.first)/(s.last-s.first))*s.w
      const q0=across(s,v(i-1)),q1=across(s,v(i))
      // Fill the two crescents between the arc and the straight display
      // threshold. The underlap stays below the polished walking plane.
      for(const z of [-.002,q.cap+.004]){
        g.surface(fix(a,u,z),fix(b,u,z),[...q0,z],[...q1,z],z<0?up:down,
          z<0?322:323,z<0?p.trim:p.ceiling,.801)
      }
    }
    vault(g,q,a,b,i)
  }
  // A pair of brass pour stops seals the edge of each terrazzo run.
  // Leave the steel sill at the end of a lift recess unobstructed.
  for(const k of sides){
    if(k>0&&q.end)continue
    const a=k>0?q.points.at(-1):q.points[0]
    const strip=g.frame(a.x,a.y,a.z,a.a)
    const w=q.w-.038
    strip.rect(0,0,.0021,w,.152,p.slate,322)
    for(const j of sides)strip.rect(0,j*.07,.003,w,.012,p.brass,330)
    for(const j of sides)strip.rect(0,j*.052,.003,w,.009,p.granite,322)
  }
  for(const s of q.windows||[])arcadeWindow(g,s,q.cap)
  if(q.ad){
    if(!q.windows?.some(p=>p.k===1))display(g,q,.382,1,panelAd)
    if(g.profile.ornament>.318&&!q.windows?.some(p=>p.k===-1))display(g,q,.655,-1,panelAd)
  }
}

// Reversible enamel wayfinding suspended on two threaded stays. Both
// faces point to locations that exist in the generated shopping centre.
function way(g,text,w,h,reverse=text){
  const p=g.palette,z=2.648,d=min(2.697,w-.419)
  g.block(0,0,z,d,.139,.429,p.iron,330,.018)
  for(const k of sides){
    const x=k*d*.403
    g.rod([x,0,z+.175],[x,0,h],.012,p.zinc,330,6)
    g.lathe(x,0,z+.204,[[.036,0],[.036,.051],[.021,.067]],p.brass,330,7)
    g.lathe(x,0,h-.061,[[.028,.002],[.047,.032],[.066,.033],[.066,.062]],p.trim,330,7)
    const s=g.rel(0,.071*k,z,k<0?0:PI),paint=g.c.styleIndex===2?p.navy:p.evergreen
    s.card(0,0,0,d-.046,.379,p.brass,330)
    s.card(0,-.003,0,d-.062,.366,paint,321)
    s.card(-d/2+.241,-.006,.002,.327,.321,p.paper,321)
    s.label(k<0?text:reverse,.157,-.012,.013,.182,p.paper,d-.591,{font:'regular'})
    const arrow=s.rel(-d/2+.241,-.012,0)
    arrow.card(0,0,-.018,.042,.209,paint,321)
    for(const k of sides){
      arrow.surface([k*.107,0,.019],[k*.078,0,-.008],[0,0,.123],[0,0,.065],
        [0,-1,0],321,paint,1.)
      s.disc(k*(d/2-.062),-.014,0,.013,p.stainless,330,7)
    }
  }
}

function door(g,unit){
  const p=g.palette,f=g.rel(0,-.061,0)
  const tone=unit?p.evergreen:p.burgundy
  f.block(0,-.063,1.103,1.396,.191,2.206,p.trim,322)
  f.card(0,-.163,1.083,1.257,2.166,p.iron,321)
  f.card(0,-.167,1.081,1.214,2.151,tone,321)
  f.card(0,-.171,.144,1.192,.229,p.zinc,696)
  for(const k of sides){
    const x=k*.638
    f.card(x,-.173,1.089,.061,2.179,p.zinc,330)
    f.block(x,-.159,2.187,.084,.093,.069,p.stainless,330)
  }
  f.block(-.393,-.174,1.473,.251,.061,.793,p.zinc,330)
  f.card(-.393,-.207,1.473,.207,.742,p.navy,321)
  for(let i=0;i<5;i++)f.card(-.393,-.211,1.21+.128*i,.204,.004,p.stainless,330)
  f.glaze(-.393,-.217,1.473,.203,.729,329)
  f.card(.107,-.186,1.625,.584,.193,p.iron,321)
  f.label(unit?'Centre office':'Staff only',.107,-.194,1.634,.062,p.paper,.557,{font:'regular'})
  f.block(.481,-.192,.981,.089,.056,.346,p.stainless,696)
  f.rod([.481,-.211,1.046],[.481,-.319,1.046],.024,p.zinc,330,7)
  f.rod([.481,-.303,1.046],[.321,-.303,1.046],.018,p.zinc,330,7)
  f.disc(.48,-.228,.919,.028,p.brass,330,9)
  f.card(.481,-.233,.919,.006,.02,p.iron,331)
  if(g.profile.clutter>.33){
    const packet=f.rel(.044,-.172,1.261)
    packet.card(0,0,0,.225,.312,p.paper,321)
    packet.card(0,-.001,.097,.192,.053,p.burgundy,321)
    packet.label('Opening hours',0,-.003,.097,.021,p.paper,.178)
    for(let i=0;i<6;i++)packet.card(0,-.003,.043-i*.029,.143,.005,p.zinc,321)
  }
}

// Alternating office casements and fluted pilasters continue above the
// small shops at the crossing. Lifted blinds expose the back of a light.
function clerestory(g,w,h,style){
  const p=g.palette,f=g.rel(0,-.043,3.456)
  const H=h-3.778
  if(H<.531)return
  const n=round(w/1.316),W=w-.297,dx=W/n
  const tone=style?p.paint:p.navy
  f.block(0,0,H*.5,W+.092,.113,H+.124,p.slate,322)
  f.block(0,-.042,-.042,W+.287,.184,.128,p.pier,322)
  f.card(0,-.109,.011,W+.187,.032,p.bronze,330)
  for(let i=0;i<n;i++){
    const x=-W/2+(i+.5)*dx
    const light=i%3===0&&style>0
    const lit=light?[.228,.214,.159]:[.042,.044,.043]
    const b=light?.536:.913
    f.panel(x,-.059,H*.5,dx-.056,H,p.ivory,321,1.62,null,lit)
    f.card(x,-.071,H*(1-b*.5),dx-.063,H*b,tone,693,dye(lit,light?1.38:2.361))
    f.card(x,-.081,H*(1-b),dx-.043,.041,p.zinc,330)
    f.glaze(x,-.094,H*.5,dx-.046,H,329)
    f.block(x-dx/2,-.08,H*.5,.051,.172,H+.027,p.bronze,330)
  }
  f.block(W/2,-.08,H*.5,.051,.172,H+.021,p.bronze,330)
  f.block(0,-.088,H*.744,W,.166,.057,p.bronze,330)
}

function jumper(g,a,frontage){
  const c=g.c,p=g.palette,q=g.frame(a.x,a.y,a.z,0)
  const w=a.w,r=w/2,L=a.length,h=a.cap-a.z
  const A={x:a.x,y:c.low,a:0,s:0},B={x:a.x,y:c.high,a:0,s:L}
  const mat=p.floorMat===320?681:p.floorMat
  slab(g,A,B,-r,r,a.z,up,mat,p.floor,.449,
    ([x,y])=>[x-a.x+(mat===681?c.styleIndex*32:-64),y-c.low+(mat===681?64*g.c.styleIndex:0)])
  q.slab(0,0,h,w,L,p.ceiling,323,.668,null,down)
  if(a.z||g.profile.ornament>.437)way(q.rel(0,-L*.296),c.courts[1].name,w,h,c.courts[0].name)
  for(const k of sides){
    const i=k<0?a.first:a.last,v=c.arcs[i]
    const head=max(h,v.cap-a.z+1.062)
    const y=k*L/2
    q.block(0,y,(head+3.068)/2,w,.187,head-3.068,p.wall,321)
    q.block(0,y,3.073,w,.247,.131,p.pier,322)
    const f=q.rel(k*r,0,0,k*PI/2)
    if(a.event&&k===a.wall){
      frontage(f,a.event,L,h,a.mark)
    }else if(c.cross&&k===-a.k){
      const gap=c.cross.cap-a.z
      if(a.z){
        f.block(0,-.021,-.327,L,.31,.662,p.granite,322)
        f.block(0,-.042,-2.208,L,.166,3.481,p.trim,322)
        f.block(0,-.117,.076,L,.211,.152,p.pier,322)
        const n=2*ceil((L/1.183-1)*.5)+1
        for(let i=0;i<n;i++){
          const x=(i/n-.5)*L,b=L/n
          f.block(x,-.076,.558,.046,.078,.933,p.bronze,330)
          f.glaze(x+b/2,-.067,.585,b-.043,.885,329)
          for(const j of sides)for(const z of [.23,.957]){
            const u=x+b*.5+j*(b/2-.058)
            f.block(u,-.069,z,.076,.056,.055,p.bronze,330)
            f.disc(u,-.099,z,.012,p.zinc,330,6)
          }
        }
        f.rod([-L/2,-.076,1.054],[L/2,-.076,1.054],.053,p.oak,333,10)
      }
      const top=min(h,gap)-.271,b=max(h,gap)+1.294
      f.block(0,0,(top+b)/2,L,.219,b-top,p.wall,321)
      f.block(0,-.072,top,L,.152,.108,p.pier,322)
      const header=f.rel(0,-.491)
      if(!a.z)way(header,c.cross.name,L,h,a.name)
    }else frontage(f,'shop',L,h,0,k<0?a.left:a.right)
  }
}

function crossing(g,frontage,panelAd){
  const c=g.c,q=c.cross,p=g.palette
  if(!q)return
  const n=q.length/2,d=q.w/2,h=q.cap
  const f=g.frame(q.x,q.y,0,PI/2)
  const mat=p.floorMat===320?681:p.floorMat
  f.surface([-d,-n,0],[d,-n,0],[-d,n,0],[d,n,0],up,mat,p.floor,.462,null,
    ([u,v])=>[u+(mat===681?c.styleIndex*32:-64),v+(mat===681?64*g.c.styleIndex:0)])
  if(q.glass){
    const a={x:q.left,y:q.y,a:PI/2,s:0},b={x:q.right,y:q.y,a:PI/2,s:q.length}
    const n=ceil(q.length/1.116)
    for(let i=0;i<n;i++){
      const point=j=>({...a,x:mix(a.x,b.x,j/n),s:q.length*j/n})
      vault(g,q,point(i),point(i+1),i)
    }
  }else{
    f.slab(0,0,h,q.w,q.length,p.ceiling,323,.763,null,down)
  }
  for(const k of sides){
    const a=g.frame(q.x,q.y+k*d,0,k>0?0:PI)
    const target=k>0&&q.event
    const centre=target?5.241:0
    const span=n-centre/2
    if(target)frontage(a,q.event,centre,h,q.mark)
    for(const s of sides){
      const v=a.rel(s*(centre*.5+span*.5),0,0)
      v.panel(0,0,h/2,span,h,p.wall,321,.831,(_,x,y)=>edge(min(y,1-y)*h))
      v.block(0,-.042,.162,span,.097,.325,p.slate,322)
      v.block(0,-.031,1.014,span,.071,.089,p.oak,333)
      v.block(0,-.093,3.06,span,.221,.324,p.pier,322)
      const width=min(1.639,span-.572)
      if(k<0&&s<0)door(v,q.under)
      else if(k<0)panelAd(v,'autumn',0,-.093,1.829,width,width*.667,true)
      else if(s<0)panelAd(v,g.c.styleIndex%2?'film':'friends',0,-.073,1.881,1.016,1.377,false)
      else panelAd(v,'sale',0,-.071,1.868,width,width*.667,true)
      if(h>4.49)clerestory(v,span,h,s*k)
      const edgeX=s*(span-.147)*.5
      v.block(edgeX,-.063,h/2,.154,.191,h,p.pier,322)
      v.block(edgeX,-.098,.193,.196,.234,.386,p.slate,322)
    }
  }
  if(q.under){
    if(q.counter)informationDesk(g,q.counter)
    const r=f.rel(0,(n-.011)*q.under,0,q.under>0?0:PI)
    r.panel(0,-.035,1.498,q.w,3.016,p.trim,328,.426)
    r.block(0,-.117,2.786,q.w,.184,.314,p.pier,322)
    r.label('Store entrance',0,-.211,2.789,.176,p.paint,q.w-.532)
    for(const v of [-1.46,0,1.46]){
      const z=3.951
      f.rod([v,0,z],[v,0,h],.011,p.zinc,330,6)
      f.lathe(v,0,z,[[0,-.187],[.132,-.13],[.184,0],[.129,.138],[0,.163]],p.paper,21,14,[1.45,1.19,.87])
    }
  }
}

export function walkways(g,frontage,panelAd){
  const c=g.c
  for(const q of c.arcs)gallery(g,q,panelAd)
  for(const a of c.streets)jumper(g,a,frontage)
  crossing(g,frontage,panelAd)
  for(const f of c.spurs){
    const n=ceil(f.length/.597),points=[]
    for(let i=0;i<=n;i++){
      const s=i/n
      points.push({x:mix(f.startX,f.x,s),y:mix(f.startY,f.y,s),z:0,a:f.a,s:f.length*s})
    }
    gallery(g,{...f,points,ornament:true,ad:f.length>6.418},panelAd)
    const q=g.frame(f.x,f.y,0,f.a)
    frontage(q,f.end,f.w,f.cap,f.mark,f.shop)
    if(f.glass)q.panel(0,.024,f.cap+.53,f.w,1.081,g.palette.wall,321,.886)
  }
}
