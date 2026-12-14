import {glyphSheet} from './glyphs.js'
// Equipment assembled from local mouldings, marked with the same type as
// the signs. The world frame can sit on a station, a pedestal or a cart.
const tau=2*Math.PI
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],front=[0,-1,0],zero=[0,0,0]
const ink=[.018,.017,.015],graphite=[.081,.074,.061],silver=[.38,.354,.301]
const ivory=[.762,.726,.612],bone=[.598,.551,.447],smoke=[.041,.033,.026]
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-b[1]*a[2],a[2]*b[0]-b[2]*a[0],a[0]*b[1]-b[0]*a[1]]
const unit=a=>mul(a,1/(Math.sqrt(dot(a,a))||1))
const offset=(p,u,s,v,t)=>[p[0]+u[0]*s+v[0]*t,p[1]+u[1]*s+v[1]*t,p[2]+u[2]*s+v[2]*t]
const lerp=(a,b,t)=>a+(b-a)*t

// Six light samples per assembly. Retain the directional contribution
// of switched tubes when interpolating across a compound radius.
function bench(api,at,dir,centre){
  const lamps=[]
  for(const a of [X,Y,Z])for(const s of [-1,1]){
    const n=mul(a,s),l=api.light(...at(add(centre,mul(n,.083))),dir(n))
    lamps.push(l)
  }
  function dye(n,c,gain=1){
    const U=lamps[+(n[0]>0)],V=lamps[2+(n[1]>0)],W=lamps[4+(n[2]>0)]
    const u=n[0]**2,v=n[1]**2,w=n[2]**2
    const l=[u*U[0]+v*V[0]+w*W[0],u*U[1]+v*V[1]+w*W[1],u*U[2]+v*V[2]+w*W[2]]
    const fill=.174+.21*Math.max(0,-n[2]),sky=lamps[5]
    const b=l[1]*(1-fill)+sky[1]*fill
    const out=[(l[0]*(1-fill)+sky[0]*fill)*c[0]*gain,b*c[1]*gain,(l[2]*(1-fill)+sky[2]*fill)*c[2]*gain]
    if(U.banks)out.banks=U.banks.map((a,i)=>((a*u*U[1]+V.banks[i]*v*V[1]+W.banks[i]*w*W[1])*(1-fill)+sky.banks[i]*sky[1]*fill)/(b+.000001))
    return out
  }
  function put(p,n,m,c,u=0,v=0,gain=1){
    return api.vert(at(p),dir(n),m,u,v,m===21||m===51?c:dye(n,c,gain))
  }
  // Some incidental desks have non-uniform variant scales. Apply the
  // same scale to plate vectors, impressions and decal dimensions.
  const origin=at(zero)
  const span=q=>sub(at(q),origin)
  function plate(p,u,v,m,c,n=unit(cross(u,v)),gain=1){
    api.face(at(offset(p,u,-.5,v,-.5)),span(u),span(v),dir(n),m,3,m===21||m===51?c:dye(n,c,gain))
  }
  function text(str,p,n,h,c,w,up=Z,font='bold',emissive=false){
    const sy=Math.hypot(...span(up)),sx=Math.hypot(...span(cross(up,n)))
    api.letter?.(str,at(p),dir(n),h*sy,c,w*sx,{up:dir(up),font,emissive})
  }
  function shadow(x,y,z,w,d,pad=.025,alpha=.59){
    const width=w+2*pad,depth=d+2*pad
    api.face(at([x-width*.5,y-depth*.5,z+.00054]),span([width,0,0]),span([0,depth,0]),dir(Z),15,3,[-pad/width,pad/depth,alpha])
  }
  return {put,plate,text,shadow,quad:api.quad}
}

// Rounded rectangular sections. Each profile is [depth, width, length,
// radius, normal tilt toward the cap, shading]. Widths are full widths.
function mould(f,origin,u,v,w,rows,m,c,corners=1,cap=true){
  const arc=(corners+1)*4
  let start
  for(let i=0;i<rows.length;i++){
    const [z,width,depth,r,tilt=0,shade=1,raise=0]=rows[i]
    const centre=offset(origin,w,z,v,raise)
    for(let j=0;j<arc;j++){
      const side=Math.floor(j/(corners+1)),a=(side+(j%(corners+1))/corners)*tau/4
      const x=Math.cos(a),y=Math.sin(a)
      const dx=(width*.5-r)*(side===0||side===3?1:-1)+x*r
      const dy=(depth*.5-r)*(side<2?1:-1)+y*r
      const n=offset(mul(w,Math.sin(tilt)),u,x*Math.cos(tilt),v,y*Math.cos(tilt))
      const id=f.put(offset(centre,u,dx,v,dy),n,m,c,.5+dx/width,.5+dy/depth,shade)
      if(!j)start=id
      if(i){
        const prev=j?id-1:id+arc-1
        f.quad(prev-arc,id-arc,prev,id)
      }
    }
  }
  // Opposite corners correspond, so strips close the face without
  // duplicate centre vertices or a fan of long thin triangles.
  if(cap)for(let k=0;k<arc/2-1;k++)f.quad(start+k,start+k+1,start+arc-1-k,start+arc-2-k)
}

// A rotation-minimising frame keeps a true helix around a draped cord.
function along(path,point){
  let side
  for(let j=0;j<path.length;j++){
    const p=path[j],normal=unit(sub(path[Math.min(j+1,path.length-1)],path[Math.max(0,j-1)]))
    const ref=side||(Math.abs(normal[2])>.94?Y:Z)
    side=unit(sub(ref,mul(normal,dot(normal,ref))))
    point(p,side,cross(normal,side),j)
  }
}
function lead(f,path,r,c,sides=5,m=420){
  along(path,(p,u,v,i)=>{
    for(let j=0;j<sides;j++){
      const a=j*tau/sides
      const n=offset(zero,u,Math.cos(a),v,Math.sin(a))
      const id=f.put(add(p,mul(n,r)),n,m,c,j/sides,i)
      if(i){
        const prev=j?id-1:id+sides-1
        f.quad(prev-sides,id-sides,prev,id)
      }
    }
  })
}
function bends(points,pieces){
  const line=[points[0]]
  for(let i=1;i<points.length;i++){
    const a=points[Math.max(0,i-2)],b=points[i-1],c=points[i],d=points[Math.min(points.length-1,i+1)]
    for(let k=1;k<=pieces;k++){
      const t=k/pieces,T=1-t
      line.push(b.map((x,j)=>lerp(x,c[j],t*t*(3-2*t))+.5*((c[j]-a[j])*t*T*T-(d[j]-x)*t*t*T)))
    }
  }
  return line
}
export function coiledFlex(f,guide,turns,c,detail,hung){
  const rough=bends(guide,11),length=[0]
  for(let i=1;i<rough.length;i++){
    const weight=hung?1:.73+.42*Math.max(0,1-rough[i][2]/.071)
    length.push(length[i-1]+weight*Math.hypot(...sub(rough[i],rough[i-1])))
  }
  const samples=turns*(detail?8:6)
  let k=1
  const path=[]
  for(let i=0;i<=samples;i++){
    const d=length.at(-1)*i/samples
    while(k<length.length-1&&length[k]<d)k++
    path.push(rough[k].map((x,j)=>lerp(rough[k-1][j],x,(d-length[k-1])/(length[k]-length[k-1]))))
  }
  const spiral=[]
  along(path,(p,u,v,i)=>{
    if(!hung)p[2]=Math.max(.00775,p[2]-.0014)
    if(i%8===0&&p[2]<.068&&p[0]>-.221&&p[0]<-.125){
      const size=.0087+p[2]*.29
      const contact=.152*(1-Math.min(1,p[2]*15))
      f.shadow(p[0],p[1]+p[2]*.21,0,size,size,size*.43,-contact)
    }
    const phase=i*tau*turns/samples
    const radius=.0058*Math.min(1,i*.14,(samples-i)*.14)
    spiral.push(offset(p,u,radius*Math.cos(phase),v,radius*Math.sin(phase)))
  })
  lead(f,spiral,.00196,c,detail?5:4,421)
}

// Horizontal-section contour of an injection moulded desk set. There is
// a break in the slope behind the number plate where the cradle begins.
function casework(f,C,cap,high){
  const rows=[
    [.096,-.103,.111,.012,0,.005,-.59,.094],
    [.099,-.106,.114,.016,0,.014,0,.21],
    [.108,-.113,.121,.016,0,.014,-.74,.44],
    [.113,-.118,.125,.017,0,.017,-.36,.74],
    [.114,-.119,.126,.017,0,.021,0,.83],
    [.114,-.119,.126,.017,0,.024,0,.54],
    [.114,-.119,.126,.017,0,.025,0,.88],
    [.112,-.116,.123,.018,1,-.011,.036,1],
    [.111,-.114,.122,.018,1,-.006,.32,1],
    [.108,-.111,.119,.018,1,-.002,.86,1],
    [.103,-.106,.114,.017,1,0,tau*.25,1]
  ]
  const count=high?4:2,half=2*count+3,total=half*2
  for(let i=0;i<rows.length;i++){
    const [w,b,t,r,slope,d,pitch,gain]=rows[i]
    let start
    for(let j=0;j<total;j++){
      const side=j<half?1:-1,k=side>0?j:total-j-1
      const a=k<=count?tau*.25*(k/count-1):Math.max(0,k-count-2)*tau*.25/count
      const x=side*(w-r+r*Math.cos(a))
      const y=k<=count?b+r+r*Math.sin(a):k===count+1?.031:t-r+r*Math.sin(a)
      const n=unit([side*Math.cos(a)*Math.cos(pitch),
        Math.sin(a)*Math.cos(pitch)-(y<=.031?.309:0)*Math.sin(pitch)*slope,Math.sin(pitch)])
      const id=f.put([.012+x,y,d+cap(y)*slope],n,421,C,2+x,y,gain)
      if(!j)start=id
      if(i){
        const prev=j?id-1:id+total-1
        f.quad(prev-total,id-total,prev,id)
      }
    }
    if(i===rows.length-1)for(let j=0;j<half-1;j++)f.quad(start+j,start+j+1,start+total-j-1,start+total-j-2)
  }
}

function keypad(f,cap,high,onHook,number){
  const Yp=unit([0,1,.309]),N=cross(X,Yp),origin=[.003,-.041,cap(-.041)]
  const at=(x,y,z)=>offset(add(origin,mul(X,x)),Yp,y,N,z)
  function tablet(x,y,z,w,d,h,r,C,m=421){
    mould(f,at(x,y,z),X,Yp,N,[
      [0,w,d,r,0,.61],[h*.73,w,d,r,.16,1],
      [h,w-r*.55,d-r*.55,r*.71,tau*.25,1]
    ],m,C)
  }
  tablet(0,0,-.0002,.153,.134,.0032,.008,smoke)
  tablet(0,0,.0029,.15,.131,.0016,.007,silver)
  tablet(0,0,.0044,.147,.128,.0016,.006,graphite,422)
  const chars=['1','2','3','4','5','6','7','8','9','*','0','#']
  const abc=['','ABC','DEF','GHI','JKL','MNO','PRS','TUV','WXY','','OPER','']
  for(let j=0;j<12;j++){
    const x=(j%3-1)*.031,y=.0475-.026*Math.floor(j/3)
    const low=j===4||j===10
    f.plate(at(x,y,.0061),mul(X,.0258),mul(Yp,.0227),422,ink,N)
    tablet(x,y,.006,.0228,.0196,.0067,.0019,low?[.071,.064,.057]:[.092,.086,.073])
    f.text(chars[j],at(x,y-.0019,.01303),N,.0083,ivory,.015,Yp)
    if(abc[j]&&high)f.text(abc[j],at(x,y+.0052,.01309),N,.00349,ivory,.0173,Yp)
  }
  tablet(0,-.0513,.0059,.088,.016,.00156,.0024,smoke)
  f.plate(at(0,-.0513,.00764),mul(X,.084),mul(Yp,.0131),420,bone,N)
  f.text('EXT.  '+number,at(0,-.0513,.00813),N,.00687,ink,.07,Yp,'regular')
  for(const side of [-1,1]){
    const x=.063*side
    tablet(x,.049,.006,.0053,.0053,.0013,.0021,silver)
    f.plate(at(x,.049,.0075),mul(X,.00356),mul(Yp,.00065),422,graphite,N)
  }
  // The lens uses the ring clock of the original set, visible through
  // its burgundy surround even while the lamp behind it is dark.
  if(onHook){
    const x=.0992,y=-.038
    tablet(x,y,-.0002,.0312,.0201,.0052,.004,smoke)
    tablet(x,y,.0049,.0271,.0161,.0042,.0033,[.49,.018,.009])
    f.plate(at(x,y,.00931),mul(X,.0236),mul(Yp,.0129),51,[2.6,.07,.012],N)
    f.plate(at(x,y+.00577,.00946),mul(X,.021),mul(Yp,.00052),421,[.628,.177,.12],N)
    f.text('MESSAGE',at(x,y+.0156,.0007),N,.00358,bone,.0276,Yp)
  }
}

// A hollow grip with a crown along its length, deeply rounded finger side
// and flared transducers. Cast and twist-off cap meet at a hairline seam.
function handset(f,C,hung,detail){
  const reach=([x,y,z])=>hung?[-.286+y,z-.114,-.244-x]:[x+.012,y+.068,z]
  const rotate=([x,y,z])=>hung?[y,z,-x]:[x,y,z]
  const left=[
    [.000,.175,.021,.014],[.027,.174,.022,.014],[.05,.171,.023,.015],
    [.067,.167,.025,.017],[.078,.162,.031,.023],[.091,.157,.036,.027],
    [.104,.154,.038,.029],[.119,.15,.038,.029],[.133,.147,.035,.028],
    [.144,.145,.028,.026],[.15,.143,.019,.022],[.154,.142,.011,.014],
    [.155,.142,.001,.002]
  ]
  const sections=[...left.slice(1).reverse().map(([x,...rest])=>[-x,...rest]),...left]
  const rings=detail?20:12
  const toPoint=(i,j)=>{
    const [x,z,r,h]=sections[i]
    const theta=tau*j/rings
    const signed=q=>Math.sign(q)*Math.abs(q)**.738
    return [x,r*signed(Math.cos(theta)),z+h*signed(Math.sin(theta))]
  }
  for(let i=0;i<sections.length;i++)for(let j=0;j<rings;j++){
    const p=toPoint(i,j)
    const U=sub(toPoint(Math.min(i+1,sections.length-1),j),toPoint(Math.max(i-1,0),j))
    const V=sub(toPoint(i,j+1),toPoint(i,j-1)),n=unit(cross(V,U))
    const id=f.put(reach(p),rotate(n),421,C,p[0]/.31+.5,j/rings,.918+.12*n[2])
    if(i){
      const k=j?id-1:id+rings-1
      f.quad(k-rings,id-rings,k,id)
    }
  }
  const capSteps=detail?20:12
  for(const s of [-1,1]){
    const p=[s*.113,0,.129]
    const axis=unit([s*.265,0,1]),along=cross(Y,axis)
    // The transmitter has a slightly deeper moulding than the earpiece.
    const extra=s<0?.0015:0
    const lathe=[
      [.036,.013,.32,.94],[.037,.001,.05,1],[.0363,0,-.75,.74],
      [.0353,-.0005,-.35,.105],[.0367,-.0012,.55,.49],[.038,-.0023,0,.82],
      [.038,-.006-extra,-.41,.97],[.036,-.0079-extra,-1.34,.9],
      [.031,-.008-extra,-1.53,.81],[.027,-.0066-extra,-1.92,.67]
    ]
    for(let i=0;i<lathe.length;i++)for(let j=0;j<capSteps;j++){
      const [r,h,tone,gain]=lathe[i],a=tau*j/capSteps
      const radial=offset(zero,along,Math.cos(a),Y,Math.sin(a))
      const q=offset(p,axis,h,radial,r)
      const n=offset(zero,radial,Math.cos(tone),axis,Math.sin(tone))
      const id=f.put(reach(q),rotate(n),421,C,j/capSteps,i/lathe.length,gain)
      if(i){
        const k=j?id-1:id+capSteps-1
        f.quad(k-capSteps,id-capSteps,k,id)
      }
    }
    const grille=reach(add(p,mul(axis,-.0064-extra)))
    f.plate(grille,rotate(mul(along,.054)),rotate(mul(Y,.054)),423,C,rotate(mul(axis,-1)),.781)
    // A microphone cup lies under each end of the handle.
    for(const d of [-1,1]){
      const x=.012+s*.073,y=.068+d*.034
      const v=d>0?.108:.104
      mould(f,[x,y,v-.003],X,Y,Z,[
        [0,.025,.022,.006,0,.64],[.006,.023,.02,.005,0,.94],
        [.029,.016,.014,.004,.046,1],[.032,.012,.011,.004,tau*.25,1]
      ],421,C,1)
    }
    const x=.012+s*.074
    mould(f,[x,.068,.103],X,Y,Z,[
      [0,.021,.049,.004,0,.72],[.009,.02,.048,.004,.1,.79],
      [.012,.017,.042,.004,tau*.25,.74]
    ],421,C)
    const push=hung?.037:.033
    mould(f,[x,.068,.113],X,Y,Z,[
      [0,.013,.018,.005,0,.78],[push-.001,.012,.017,.004,0,1],
      [push,.009,.014,.003,tau*.25,1]
    ],421,ink,1)
  }
  return reach
}

export function deskTelephone(api,{hung=false,C=[.438,.021,.008],onHook=false,number='402',detail=true}={}){
  const at=p=>api.at(add(p,[0,0,.81]))
  const f=bench(api,at,api.dir,[0,0,.104])
  const cap=y=>.096+.309*Math.min(y,.031)
  f.plate(zero,[.477,0,0],[0,.443,0],428,[.4,.376,.31])
  mould(f,[.012,.003,0],X,Y,Z,[
    [.003,.208,.219,.013,0,.67],[.007,.214,.224,.014,.042,.98],
    [.016,.216,.224,.014,0,.79]
  ],422,smoke,2,false)
  for(const x of [-.079,.103])for(const y of [-.094,.101]){
    mould(f,[x,y,0],X,Y,Z,[[0,.022,.027,.005,0,.59],[.009,.021,.026,.004,0,.74]],422,ink,1,false)
  }
  casework(f,C,cap,detail)
  keypad(f,cap,detail,onHook,number)
  const reach=handset(f,C,hung,detail)
  const cable=mul(C,.489)
  const guide=hung?[
    reach([-.129,0,.134]),[-.298,.043,-.104],[-.293,.068,-.076],
    [-.28,.071,-.034],[-.268,.079,.006],[-.24,.099,.015],
    [-.206,.089,.009],[-.148,.074,.016],[-.101,.065,.033]
  ]:[
    [-.16,.068,.142],[-.177,.069,.136],[-.187,.067,.111],
    [-.194,.047,.046],[-.196,.024,.016],[-.192,-.027,.009],
    [-.204,-.101,.009],[-.201,-.138,.009],[-.178,-.156,.009],
    [-.153,-.142,.009],[-.145,-.101,.009],[-.154,-.056,.009],
    [-.151,.012,.009],[-.14,.047,.016],[-.101,.065,.033]
  ]
  coiledFlex(f,guide,hung?31:detail?66:48,cable,detail,hung)
  if(!hung){
    const strain=(x,r)=>[x,r,r,r*.44,0,1]
    mould(f,[-.139,.068,.142],Y,Z,mul(X,-1),[
      strain(0,.015),strain(.007,.015),strain(.008,.011),
      strain(.013,.012),strain(.014,.009),strain(.022,.007)
    ],421,cable,2,false)
  }
  lead(f,[[-.118,.06,.029],[-.098,.065,.033]],.00485,cable,7,421)
  lead(f,bends([[.065,.117,.034],[.065,.145,.031],[.067,.181,.009],[.065,.214,.009]],3),.0048,ink)
}


// The flat lead has settled on the carpet. Keep the 6P plug and the
// empty mouth of the broken surface-mount jack in the same held frame.
export function unpluggedJack(api,x,y){
  const at=p=>add([x,y,0],p)
  const f=bench(api,at,n=>n,[.371,-.248,.128])
  const path=bends([
    [.065,.214,.819],[.072,.232,.814],[.105,.25,.798],[.212,.233,.731],
    [.253,.185,.639],[.267,.128,.471],[.3,.053,.172],[.314,.024,.044],
    [.32,.006,.008],[.327,-.02,.0032],[.339,-.094,.0032],[.37,-.148,.0032],
    [.461,-.226,.0032],[.612,-.305,.0032],[.685,-.41,.0032],[.657,-.505,.0032],
    [.552,-.522,.0032],[.463,-.474,.0032],[.426,-.457,.006],[.396,-.456,.0075]
  ],6)
  const sides=8
  for(let i=0;i<path.length;i++){
    const p=path[i]
    p[2]=Math.max(.0031,p[2])
    const tangent=unit(sub(path[Math.min(path.length-1,i+1)],path[Math.max(0,i-1)]))
    const across=unit(cross(tangent,Z)),top=cross(across,tangent)
    for(let j=0;j<sides;j++){
      const a=j*tau/sides
      const axis=offset(zero,across,Math.cos(a),top,Math.sin(a))
      const q=offset(p,across,.00329*Math.cos(a),top,.00173*Math.sin(a))
      const id=f.put(q,axis,421,[.031,.029,.026],j/sides,i,1.19)
      if(i){
        const prev=j?id-1:id+sides-1
        f.quad(prev-sides,id-sides,prev,id)
      }
    }
  }
  // Keep the tube indices contiguous. Contact faces go into the
  // translucent pass only after all of the opaque sections are in place.
  for(let i=1;i<path.length;i++){
    const p=path[i]
    if(p[2]<.02){
      const across=unit(cross(sub(p,path[i-1]),Z))
      const U=sub(p,path[i-1])
      U[2]=0
      const V=mul(across,.0178)
      const origin=at(offset(path[i-1],V,-.5,U,-.129))
      origin[2]=.00147
      api.face(origin,mul(U,1.258),V,Z,15,3,[-.126,.357,.513])
    }
  }

  const cream=[.499,.444,.338],chrome=[.72,.698,.618],gold=[.594,.349,.071]
  const green=[.016,.226,.083],red=[.391,.031,.009],yellow=[.609,.38,.032]
  function local(u,v,a){
    const c=Math.cos(a),s=Math.sin(a)
    const dir=([dx,dy,z])=>[dx*c-dy*s,dx*s+dy*c,z]
    return bench(api,q=>at(add([u,v,0],dir(q))),dir,[0,0,.097])
  }
  function shell(g,x,y,w,d,z,h,r,c,m=420){
    const e=Math.min(h*.213,r*.78)
    mould(g,[x,y,z],X,Y,Z,[
      [0,w,d,r,0,.53],[h-e,w,d,r,.224,.95],[h,w-e,d-e,r*.84,1.571,1]
    ],m,c,1)
  }
  function screw(g,x,y,z,r,angle){
    mould(g,[x,y,z],X,Y,Z,[
      [0,r*2,r*2,r*.993,0,.4],[.00149,r*1.83,r*1.83,r*.9,1.571,1.29]
    ],11,chrome,2)
    g.plate([x,y,z+.00164],[Math.cos(angle)*r*1.6,Math.sin(angle)*r*1.6,0],
      [-Math.sin(angle)*.00074,Math.cos(angle)*.00074,0],420,ink)
  }

  // Translucent-looking moulding. A crimp, the conductors under each
  // gold blade and the bent spring latch remain visible on the loose plug.
  const plug=local(.389,-.456,-.124)
  const clear=[.32,.361,.34]
  plug.shadow(0,0,.00062,.023,.013,.006,.67)
  shell(plug,0,0,.0184,.0124,.00189,.0079,.0011,clear,421)
  shell(plug,.005,0,.0063,.009,.00987,.00091,.00033,graphite,421)
  plug.plate([-.0031,0,.00986],[.0096,0,0],[0,.0108,0],422,[.131,.13,.106])
  for(let i=0;i<6;i++){
    const Y=(i-2.5)*.00164
    const dye=[yellow,ink,red,green,yellow,ink][i]
    plug.plate([-.001,Y,.01013],[.0084,0,0],[0,.00121,0],421,dye)
    plug.plate([-.0052,Y,.01032],[.0061,0,0],[0,.00088,0],31,gold)
  }
  plug.plate([.0021,0,.0122],[.012,0,.0029],[0,.0036,0],421,[.49,.516,.49])
  plug.plate([.0036,0,.01086],[.0019,0,0],[0,.0094,0],421,clear)
  plug.plate([.006,0,.01086],[.0013,0,0],[0,.0094,0],421,clear)

  // Telephone block and the slipped ivory cover. The wires lift into
  // the terminal row, then trail from the back with bare copper ends.
  const jack=local(.328,-.239,-.176)
  jack.shadow(0,0,.00076,.073,.073,.018,.761)
  shell(jack,0,0,.074,.073,.0014,.006,.0037,cream)
  shell(jack,0,0,.064,.064,.0074,.0026,.0012,chrome,11)
  for(const s of [-1,1]){
    shell(jack,s*.035,0,.0032,.062,.007,.011,.00065,cream)
    shell(jack,s*.023,0,.013,.045,.01,.006,.0018,bone)
    for(let k=0;k<3;k++){
      const y=(k-1)*.014
      shell(jack,s*.023,y,.0096,.0099,.016,.0018,.001,chrome,11)
      screw(jack,s*.023,y,.0178,.00353,k*2.7+s)
    }
  }
  const lines=[yellow,red,green,ink]
  for(let i=0;i<4;i++){
    const s=i<2?-1:1,yy=(i%2)*.014
    lead(jack,bends([[s*.022,yy,.018],[s*.017,yy+.003,.022],
      [s*.011,.005-.002*i,.021+i*.001],[s*.007,-.009,.017]],3),.00084,lines[i],5)
  }
  for(const s of [-1,1]){
    const circuit=[[s*.023,-.014,.018],[s*.028,-.005,.023],[s*.016,.021,.022],
      [s*.006,.034,.017],[s*.009,.046,.006],[s*.015,.072,.0035],[s*.011,.092,.006]]
    lead(jack,bends(circuit,4),.00127,s<0?red:green,5)
    lead(jack,[circuit.at(-1),[s*.009,.098,.006],[s*.004,.102,.008]],.00074,gold,5,31)
    screw(jack,s*.026,-.026,.01,.00291,s*1.93)
  }
  shell(jack,0,-.018,.021,.026,.01,.014,.0021,cream)
  jack.plate([0,-.03125,.016],[.012,0,0],[0,0,.009],422,ink)
  jack.plate([0,-.0314,.011],[.0062,0,0],[0,0,.003],422,ink)
  for(let i=-2;i<=2;i++)jack.plate([i*.00188,-.03152,.017],
    [.00073,0,0],[0,0,.003],31,gold)
  screw(jack,0,.019,.01,.0034,-.267)

  const cover=local(.235,-.297,.338)
  cover.shadow(0,0,.00075,.078,.075,.026,.611)
  shell(cover,0,0,.079,.077,.0018,.004,.0045,mul(cream,.632))
  shell(cover,0,0,.0788,.0767,.0058,.023,.0044,cream)
  cover.plate([0,-.03849,.0086],[.024,0,0],[0,0,.014],420,graphite)
  cover.plate([0,.007,.02892],[.041,0,0],[0,.015,0],420,[.23,.172,.106])
  cover.plate([0,.007,.02917],[.0396,0,0],[0,.0136,0],422,[.63,.589,.441])
  cover.text('402',[0,.007,.0295],Z,.00731,ink,.028,Y)
  screw(cover,0,-.019,.0288,.00349,.53)
}


// A 15-inch CRT on a low desktop enclosure. The cabinet narrows toward
// the neck, with air grills above the chassis and beside the flyback.
function swivel(f,p,rows,c,N){
  for(let i=0;i<rows.length;i++){
    const [z,r,a=0,gain=1]=rows[i]
    for(let j=0;j<N;j++){
      const x=Math.cos(tau*j/N),y=Math.sin(tau*j/N)
      const n=[Math.cos(a)*x,Math.cos(a)*y,Math.sin(a)]
      const id=f.put(add(p,[x*r,y*r,z]),n,420,c,j/N,i/rows.length,gain)
      if(i){
        const prev=j?id-1:id+N-1
        f.quad(prev-N,id-N,prev,id)
      }
    }
  }
}

function pitched(f,angle){
  const co=Math.cos(angle),si=Math.sin(angle)
  const rot=([x,y,z])=>[x,co*y+si*z,co*z-si*y]
  const at=p=>add([0,.149,.16],rot(sub(p,[0,.149,.148])))
  return {
    ...f,
    put:(p,n,...args)=>f.put(at(p),rot(n),...args),
    plate:(p,u,v,m,c,n=unit(cross(u,v)),gain=1)=>f.plate(at(p),rot(u),rot(v),m,c,rot(n),gain),
    text:(str,p,n,h,c,w,up=Z,...args)=>f.text(str,at(p),rot(n),h,c,w,rot(up),...args)
  }
}

function terminalScreen(f,lit,C,level,shade,extension){
  const high=level>1,mid=level>0
  swivel(f,[0,.149,.112],[
    [0,.101,0,.37],[.008,.109,0,.76],[.013,.105,1.08,.88],
    [.015,.099,1.61,.71],[.015,.082,1.81,.58],
    [.017,.081,.11,.44],[.022,.085,.12,.74],[.052,.069,.71,.64]
  ],mul(C,.817),high?24:mid?13:9)
  f=pitched(f,.041+.059*shade)
  const base=[0,.002,.303]
  const shell=[
    [-.379,.227,.17,.014,-1.34,.73],[-.377,.243,.189,.016,-.6,.82],
    [-.36,.259,.201,.015,-.36,.86],[-.147,.361,.29,.02,-.188,.97],
    [-.114,.367,.302,.017,-.108,.96],[-.107,.369,.305,.015,0,.71],
    [-.104,.366,.302,.015,0,.314],[-.102,.367,.304,.015,0,.178],
    [-.101,.372,.308,.015,0,.96],[-.011,.373,.31,.014,0,1],
    [-.005,.371,.308,.014,.394,1],[-.001,.366,.304,.012,1.19,1],
    [0,.36,.298,.009,tau*.25,1],[0,.316,.242,.009,tau*.25,1,.014],
    [-.001,.314,.24,.009,1.98,.93,.014],[-.017,.292,.222,.008,2.25,.78,.014],
    [-.018,.29,.22,.006,2.85,.352,.014],[-.022,.289,.218,.006,3,.078,.014]
  ]
  const sections=mid?shell:[2,3,7,8,9,12,13,15,17].map(k=>shell[k])
  mould(f,base,X,Z,front,sections,420,C,high?3:1,false)
  f.plate([0,mid?.38:.361,.303],[.25,0,0],[0,0,.192],420,C,Y,.735)
  // Matching planes for the taper. Slot spacing lives in the side
  // casting so that the highlights and airflow slots recede together.
  f.plate([0,.253,.4271],[.221,0,0],[0,.146,-.0305],425,C)
  for(const s of [-1,1]){
    f.plate([s*.1564,.252,.31],[-s*.144*.2394,.144,0],[0,0,.093],
      425,C,unit([s,.2394,0]),.881)
  }
  // The glass is a second convex surface with rounded corners. Keep
  // screen coordinates separate from moulding coordinates and dirt.
  const nx=high?16:mid?10:6,ny=high?12:mid?8:4
  for(let i=0;i<=ny;i++)for(let j=0;j<=nx;j++){
    const u=j/nx,v=i/ny
    const x=2*u-1,z=2*v-1,corner=Math.abs(x*z)
    const p=[.148*x*(1-.021*corner**12),.013+.008*x*x+.006*z*z,.317+.112*z*(1-.023*corner**12)]
    const n=unit([.149*x,-1,.143*z])
    const id=f.put(p,n,424,[1,1,1],u+(extension?4:lit?2:0),v)
    if(i&&j)f.quad(id-nx-2,id-nx-1,id-1,id)
  }
  f.plate([0,.031,.317],[.303,0,0],[0,0,.228],422,ink)
  const lamp=lit?[.278,1.27,.181]:[.037,.064,.016]
  const fascia=(x,z,w,h,c,m=420,d=.0006)=>f.plate([x,.002-d,z],mul(X,w),mul(Z,h),m,c)
  fascia(.104,.168,.0064,.0042,lamp,lit?21:421)
  fascia(.138,.168,.0238,.0168,graphite)
  fascia(.138,.168,.022,.015,mul(C,.884),420,.001)
  fascia(.138,.17,.0014,.0061,graphite,420,.0014)
  fascia(-.14,.167,.046,.014,mul(C,.762))
  f.text('Series 15',[-.14,.00096,.1651],front,.0061,graphite,.034,Z,'regular')
  const controls=high?7:5
  fascia(.012,.162,.144,.012,graphite)
  for(let i=0;i<controls;i++){
    const x=.012+(i-(controls-1)/2)*.138/controls
    if(high){
      mould(f,[x,.001,.162],X,Z,front,[
        [0,.018,.01,.0015,0,.54],[.0023,.017,.009,.0015,.15,.87],
        [.003,.016,.008,.0015,tau*.25,1]
      ],420,C)
      f.text(['<','>','+','-','H','V','SET'][i],[x,-.00242,.162],front,.0039,graphite,.013,Z,'regular')
    }else fascia(x,.162,.126/controls,.009,C,420,.0013)
  }
  if(high){
    f.text('MULTI   SCAN',[-.14,.00152,.449],front,.00535,graphite,.058,Z,'regular')
    f.text('O   I',[.138,.00157,.1818],front,.0041,graphite,.024,Z,'regular')
  }
}

function systemUnit(f,lit,C,level){
  const high=level>1
  const rows=[
    [-.393,.408,.104,.006,-.4,.74],[-.371,.41,.104,.005,0,.8],
    [-.03,.41,.104,.005,0,.87],[-.027,.408,.094,.005,0,.38],
    [-.024,.416,.104,.006,0,.93],[.001,.416,.104,.006,.02,1],
    [.006,.41,.098,.005,1.26,.98],[.006,.404,.092,.004,tau*.25,1]
  ]
  f.shadow(0,.189,0,.408,.371,.029,.569)
  f.shadow(0,.153,.112,.217,.167,.064,-.49)
  f.shadow(0,.168,.112,.282,.223,.052,.197)
  mould(f,[0,0,.06],X,Z,front,level?rows:[rows[0],rows[2],rows[4],rows[5],rows[7]],420,C,high?2:1)
  f.plate([0,.3938,.06],[.407,0,0],[0,0,.103],420,C,Y,.731)
  f.plate([0,-.0003,.0075],[.389,0,0],[0,0,.012],422,graphite)
  for(const s of [-1,1]){
    f.plate([s*.173,.201,.11262],[0,.2,0],[.035,0,0],425,C,Z)
    f.plate([s*.2055,.162,.063],[0,.144,0],[0,0,.048],425,C,mul(X,s),.798)
  }
  const slot=(x,z,w,h,c=ink,d=0,m=420)=>f.plate([x,-.00644-d,z],mul(X,w),mul(Z,h),m,c)
  // Stepped optical drawer and the spring flap of a 3½-inch drive.
  slot(-.012,.077,.15,.039,graphite)
  slot(-.012,.077,.148,.037,mul(C,.861),.0004)
  slot(-.012,.08,.1324,.0184,mul(graphite,.742),.0009)
  slot(-.012,.08,.131,.017,C,.0014)
  slot(.041,.064,.016,.006,graphite,.0014)
  slot(.041,.064,.013,.0048,C,.0019)
  slot(-.011,.037,.152,.033,mul(C,.568))
  slot(-.011,.037,.149,.03,mul(C,.937),.0004)
  slot(.128,.078,.1078,.0278,graphite)
  slot(.128,.078,.106,.026,mul(C,.912),.0004)
  slot(.128,.081,.095,.007,ink,.0008)
  slot(.128,.081,.091,.0043,graphite,.0012)
  slot(.163,.07,.016,.005,smoke,.0008)
  slot(.163,.07,.014,.0038,C,.0013)
  slot(-.157,.041,.009,.0039,lit?[.22,.91,.15]:[.041,.071,.016],0,lit?21:420)
  slot(.168,.038,.0278,.021,graphite)
  slot(.168,.038,.026,.019,mul(C,.771),.0014)
  slot(.168,.04,.0015,.008,graphite,.0018)
  if(level){
    slot(-.152,.076,.057,.022,mul(C,.787))
    slot(.108,.036,.063,.021,C,.0003,425)
    f.text('SYSTEM 5',[-.152,-.00712,.076],front,.0074,graphite,.049,Z)
    f.text('CD-ROM',[-.012,-.00836,.08],front,.00461,graphite,.028,Z,'regular')
  }
  if(high){
    slot(-.071,.063,.0041,.0041,ink,.001)
    slot(-.054,.063,.012,.0035,smoke,.00093)
    slot(-.054,.063,.008,.0026,graphite,.00145)
    f.text('100  MHz',[-.152,-.007,.056],front,.0046,graphite,.032,Z,'regular')
    f.text('1.44', [.092,-.008,.069],front,.0041,graphite,.021,Z,'regular')
    f.text('POWER',[.168,-.00693,.055],front,.0041,graphite,.029,Z,'regular')
    slot(-.134,.041,.006,.0044,[.202,.122,.061])
  }
}

const codes=glyphSheet[0]
// Full-size 101-key layout. Positions and widths are key units. Keep the
// space beside Esc, the separate navigation block and the double-height
// return and plus keys on the accounting pad.
const keys=[]
function row(y,x,values){
  for(const entry of values){
    const [legend,width=1,depth=1]=Array.isArray(entry)?entry:[entry]
    if(legend)keys.push({x:x+width*.5,y:y+(depth-1)*.5,width,depth,legend})
    x+=width
  }
}
row(0,0,['Esc'])
for(let i=0;i<3;i++)row(0,2+4.5*i,Array.from({length:4},(_,j)=>'F'+(1+j+4*i)))
row(0,15.5,['Prt','Scr','Brk'])
row(1,0,[...'\`1234567890-=', ['Back',2]])
row(2,0,[['Tab',1.5],...'QWERTYUIOP[]',['\\',1.5]])
row(3,0,[['Caps',1.75],..."ASDFGHJKL;'",['Enter',2.25]])
row(4,0,[['Shift',2.25],...'ZXCVBNM,./',['Shift',2.75]])
row(5,0,[['Ctrl',1.5],['',.75],['Alt',1.5],[' ',7.5],['Alt',1.5],['',.75],['Ctrl',1.5]])
row(1,15.5,['Ins','Home','Pg'])
row(2,15.5,['Del','End','Pg'])
row(4,16.5,['↑'])
row(5,15.5,['←','↓','→'])
row(1,19,['Num','/','*','-'])
row(2,19,['7','8','9',['+',1,2]])
row(3,19,['4','5','6'])
row(4,19,['1','2','3',['Ent',1,2]])
row(5,19,[['0',2],'.'])

const strips=[]
for(let j=0;j<keys.length;j++){
  const {x,y,width,depth}=keys[j],previous=strips.at(-1),start=x-width*.5
  if(width===1&&depth===1&&previous?.y===y&&previous.width===previous.n&&
    previous.depth===1&&start===previous.x+previous.width){
    previous.width++;previous.n++
  }else strips.push({start:j,x:start,y,width,depth,n:1})
}

function typing(f,C,level,shift){
  const high=level>1
  const p=[shift*.004,-.155,.0145],U=unit([1,shift*.027,0])
  const V=unit([-U[1],U[0],.073]),W=cross(U,V)
  const at=(x,y,z)=>offset(add(p,mul(W,z)),U,x,V,y)
  const xx=col=>(col-11.5)*.0185,yy=r=>(2.5-r)*.0185+(r===0?.0105:0)-.002
  f.shadow(p[0],p[1],0,.439,.149,.019,.448)
  mould(f,p,U,V,W,[
    [-.008,.449,.156,.006,-.25,.515],[-.005,.452,.159,.006,.02,.72],
    [.006,.452,.159,.006,.14,.907],[.009,.448,.155,.005,tau*.25,1]
  ],420,C,high?2:1)
  // The keyboard shell bridges the gaps between the key groups.
  function well(x,y,w,d){
    f.plate(at(xx(x+w*.5),yy(y+(d-1)*.5),.00929),
      mul(U,w*.0185+.002),mul(V,d*.0185+.002),422,mul(graphite,1.08),W)
  }
  if(level){
    well(0,1,15,5)
    well(15.5,1,3,2)
    well(15.5,5,3,1)
    well(16.5,4,1,1)
    well(19,1,4,5)
    for(const x of [0,2,6.5,11,15.5])well(x,0,x===0?1:x===15.5?3:4,1)
  }
  for(const s of [-1,0,1]){
    f.plate(at(xx(21+s),.059,.00934),mul(U,.006),mul(V,.0026),421,[.056,.116,.018],W)
  }
  function top(x,y,w,d,h,value,color,count=1){
    const code=typeof value==='number'?value:value?.length===1?codes.indexOf(value):200
    let start
    for(let i=0;i<4;i++){
      const u=i%2,v=i>>1
      const id=f.put(at(x+w*(u-.5),y+d*(v-.5),h),W,426,color,
        lerp(.001,count-.001,u),code+lerp(.001,.999,v))
      if(!i)start=id
    }
    f.quad(start,start+1,start+2,start+3)
  }
  if(level)for(const {x,y,width,depth,legend} of keys){
    const alpha=legend.length===1
    const u=xx(x),v=yy(y),w=.0185*width-.0011,d=.0185*depth-.0011
    const c=alpha&&!legend.includes('←')?C:mul(C,.664)
    const h=.018+.0012*Math.abs(y-3)
    if(high){
      let first
      for(let j=0;j<2;j++)for(let k=0;k<4;k++){
        const dx=k===1||k===2?.5:-.5,dy=k>=2?.5:-.5
        const n=unit(offset(mul(W,.224+.22*j),U,dx,V,dy))
        const q=at(u+dx*(w-.0028*j),v+dy*(d-.0028*j),j?h:.0094)
        const id=f.put(q,n,420,c,dx+.5,dy+.5,j?.87:.42)
        if(k===0)first=id
        if(j){
          const prev=k?id-1:first+3
          f.quad(prev-4,id-4,prev,id)
        }
      }
      top(u,v,w-.0028,d-.0028,h,legend,c)
      if(!alpha)f.text(legend,at(u,v,h+.00039),W,.00389,graphite,w-.0041,V,'regular')
    }else top(u,v,w,d,.012,legend,c)
  }else{
    for(const {x,y,start,width,depth,n} of strips){
      top(xx(x+width*.5),yy(y),width*.0185,depth*.0185,.0119,256+start,C,n)
    }
  }
  const route=[at(-.181,.078,.001),[-.207,-.064,.015],[-.244,-.022,.008],
    [-.247,.067,.004],[-.265,.273,.004],[-.213,.354,.009],[-.204,.356,.023]]
  lead(f,bends(route,high?4:2),.00255,mul(C,.641),high?5:3)
}

function ballMouse(f,C,level,shift,shade){
  const high=level>1,mid=level>0
  const mat=shade>.53?[.054,.107,.194]:[.133,.154,.144]
  if(mid){
    mould(f,[.315,-.149,0],X,Y,Z,[
      [.0003,.151,.177,.012,0,.36],[.0033,.15,.176,.012,tau*.25,1]
    ],422,mat,2)
  }else f.plate([.315,-.149,.00328],[.15,0,0],[0,.176,0],422,mat)
  const x=.313+shift*.012,y=-.152+.014*(shade-.5)
  f.shadow(x,y,.00334,.057,.091,.022,-.71)
  const sections=[
    [-.054,.006,.015],[-.051,.016,.02],[-.04,.024,.027],
    [-.019,.0288,.032],[.002,.03,.032],[.026,.031,.028],
    [.048,.031,.024],[.054,.028,.021],[.055,.023,.016]
  ]
  const rows=mid?sections:[0,2,4,6,8].map(i=>sections[i])
  const sides=high?16:mid?10:8
  for(let i=0;i<rows.length;i++){
    const [v,w,h]=rows[i]
    for(let j=0;j<sides;j++){
      const a=j*tau/sides
      const dx=w*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.748
      const dz=Math.max(.001,.011+(h-.011)*Math.sin(a))
      const q=[x+dx,y+v,.0033+dz]
      const n=unit([Math.cos(a),i===0?-.921:i===rows.length-1?.912:v<0?-.268:.178,Math.sin(a)])
      const id=f.put(q,n,427,C,.5+dx/.062,.5+v/.11)
      if(i){
        const prev=j?id-1:id+sides-1
        f.quad(prev-sides,id-sides,prev,id)
      }
    }
  }
  const path=[[x,y+.05,.017],[x+.003,y+.072,.013],[.337,-.016,.005],
    [.329,.087,.004],[.283,.20,.004],[.26,.299,.0045],[.23,.35,.006],[.201,.364,.023]]
  lead(f,bends(path,high?4:2),.0021,mul(C,.793),high?5:3)
}

// Origin at the leading edge of the desktop enclosure, z on the worktop.
// The footprint leaves both ends of a 1.8 metre desk free for stationery.
export function officeStation(api,x,y,z,a,{lit=false,level=1,age=.34,shade=.5,disorder=.48,extension=false}={}){
  const c=Math.cos(a),s=Math.sin(a)
  const dir=([u,v,h])=>[u*c+v*s,v*c-u*s,h]
  const at=q=>add([x,y,z],dir(q))
  const f=bench(api,at,dir,[0,.045,.243])
  const tan=Math.min(.91,age*(.49+.86*shade))
  const C=mul([.628,.609-.097*tan,.537-.192*tan],.84+.13*shade)
  const shift=Math.sin(11.76*shade)*disorder
  systemUnit(f,lit,mul(C,.943),level)
  terminalScreen(f,lit,C,level,shade,extension)
  typing(f,mul(C,1.08),level,shift)
  ballMouse(f,mul(C,.946),level,shift,shade)
}

// Five short rows are packed into shader constants once. The existing
// lettering atlas already has the metrics and filtering for this face.
const keyInk=Array.from({length:26},(_,j)=>{
  let row=0
  for(let i=0;i<4;i++){
    const cap=keys[j*4+i]?.legend
    row|=(cap?.length===1?codes.indexOf(cap):200)<<(i*8)
  }
  return (row>>>0)+'u'
}).join(',')
const terminalInk=['  CONSOLE  04','  EXT.    402','  NO CARRIER','  RINGING','  CONNECTED'].flatMap(str=>
  Array.from({length:4},(_,j)=>{
    let row=0
    for(let i=0;i<4;i++)row|=codes.indexOf(str[j*4+i]||' ')<<(i*8)
    return (row>>>0)+'u'
  })).join(',')

export const officeEquipmentShader=`
  }else if(kind>=420&&kind<=423){
    vec3 ray=reflect(-v,n);
    float use=upkeep.z;
    float dust=soil*max(n.z,0.);
    vec3 grain=tex(patina,plane*vec2(4.942,5.171));
    float speck=tex(wear,plane*vec2(1.63,2.77)).g;
    float rubbed=use*smoothstep(.33,.86,speck+.26*grain.b);
    float stain=min(.91,.34*soil*speck+.53*muck+.22*dust);
    float lustre=smoothstep(.007,.062,L.r+L.g*.654);
    float rough=.117+.043*grain.b+.041*stain-.051*rubbed;
    float glint=.062+.066*rubbed;
    c=vec3(.895+.164*grain.g+.128*(grain.b-.5));
    c*=1.-stain*vec3(.149,.211,.277);
    c*=1.-.17*finish.r+.037*finish.b;
    if(kind==421||kind==423){
      // Polished phenolic. In the compound radius a dark floor, bright
      // wall band and switchable ceiling fittings move independently.
      float fresnel=pow(1.-facing,3.);
      float band=smoothstep(-.044,.18,ray.z);
      float horizon=.043*exp(-49.*abs(ray.z+.033));
      float tube=.048*pow(abs(dot(ray.xy,vec2(.707,.707))),31.);
      rough=.033+.041*grain.g+.057*stain-.017*rubbed;
      glint=.292+.53*fresnel+.144*rubbed;
      c*=.948+.079*finish.g+.078*band;
      spec+=vec3(.951,.904,.813)*lustre*(.151*fresnel+.009*band+horizon+tube)*(.79-.36*stain);
      if(kind==421&&uv.x>1.5){
        vec2 facePos=uv-vec2(2.,0.);
        float lip=length(max(abs(facePos-vec2(-.009,-.041))-vec2(.068,.056),vec2(0.)));
        float ridge=exp(-106.*max(lip-.007,0.));
        float ends=length(vec2(abs(facePos.x)-.111,facePos.y-.067));
        float shade=.29*exp(-max(0.,ends-.026)*64.);
        shade+=.32*exp(-abs(facePos.y-.072)*29.);
        float press=exp(-max(.0,length(vec2(abs(facePos.x)-.072,facePos.y-.068))-.034)*118.);
        c*=1.-(.158*ridge+shade+.18*press)*max(0.,n.z);
        glint*=1.-shade;
      }
      if(kind==423){
        vec2 p=uv-.5;
        float radial=length(p);
        if(radial>.499)discard;
        vec2 grid=p*12.;
        grid.x+=.5*mod(floor(grid.y),2.);
        float dots=1.-smoothstep(.194,.317,length(fract(grid)-.5));
        dots=mix(dots,.202,smoothstep(.397,1.34,fwidth(radial)*12.));
        c*=1.-.94*dots*(1.-smoothstep(.33,.39,radial));
      }
    }else if(kind==422){
      c*=.78+.38*grain.b+.097*speck;
      glint=.027;
      rough=.212;
    }
    spec+=vec3(.036,.030,.026)*dust*.29*lustre;
    highlight(ray,rough,glint*lustre);
  }else if(kind==428){
    // Worn laminate and a small penumbra cast by the telephone base.
    vec2 p=(uv-.5)*vec2(.477,.443);
    vec2 footprint=abs(p-vec2(.012,.003))-vec2(.093,.099);
    float d=max(.0,length(max(footprint,vec2(.0)))-.015);
    float occlusion=.55*exp(-d*137.)+.25*exp(-d*44.);
    vec2 spill=abs(p-vec2(.012,.041))-vec2(.084,.079);
    occlusion+=.21*exp(-max(0.,length(max(spill,vec2(0.)))-.025)*27.);
    float edgeLight=exp(-min(.2385-abs(p.x),.2215-abs(p.y))*228.);
    float fleck=tex(patina,plane*vec2(2.1,1.8)).b;
    c=vec3(.864+.205*fleck+.137*edgeLight-.171*finish.r);
    c*=1.-min(.921,occlusion);
    c*=1.-vec3(.24,.29,.37)*soil*(.44*finish.g+.51*muck);
    highlight(reflect(-v,n),.143+.09*finish.r,.084*(1.-occlusion));
  }else if(kind==424){
    // Curved lead glass, reflected tubes and a dim green-screen terminal
    // running on the same line state as the unplugged telephone.
    float lit=step(1.5,uv.x);
    float extension=step(3.5,uv.x);
    vec2 k=uv-.5-vec2((lit+extension)*2.,0.);
    vec3 ray=reflect(-v,n);
    float fresnel=.063+.47*pow(1.-facing,4.);
    float dust=soil*max(n.z,0.);
    float edgeLight=exp(-19.*abs(ray.z-.021));
    float band=smoothstep(.03,.46,ray.z);
    float edgeFade=1.-smoothstep(.415,.511,max(abs(k.x),abs(k.y)));
    float roll=sin(6.283*(seconds*1.35+k.y));
    vec3 glass=tex(patina,plane*.661);
    c=vec3(.034,.045,.052)*(.64+.17*glass.b+.22*band);
    c*=.81+.19*edgeFade+.14*(glass.g-.5);
    c+=dust*vec3(.077,.061,.041);
    spec+=vec3(.63,.655,.673)*fresnel*(.32*band+.17*edgeLight+.11*glass.g);
    // Reflect the desk edge and the key bank. The screen faces across
    // the aisle, so its horizontal axis follows the sign of the normal.
    vec2 horizontal=vec2(ray.y,-ray.x)*sign(n.x);
    vec2 hit=vec2(.296*k.x,.018)+horizontal*(.305+.223*k.y)/max(.044,-ray.z);
    float desk=smoothstep(-.301,-.242,hit.y)*(1.-smoothstep(.451,.719,abs(hit.x)));
    desk*=1.-smoothstep(-.26,-.04,ray.z);
    vec2 mask=abs(hit-vec2(0.,-.156))-vec2(.224,.083);
    float keys=1.-smoothstep(.0,.012,max(mask.x,mask.y));
    float bars=cos(hit.y*339.)*(1.-smoothstep(.002,.011,fwidth(hit.y)));
    float rolloff=1.-smoothstep(.45,.512,max(abs(k.x),abs(k.y)));
    spec+=vec3(.029,.026,.021)*desk*(.91-.31*keys+.062*keys*bars);
    spec+=vec3(.023,.026,.027)*(1.-rolloff)*edgeFade;
    highlight(ray,.035+.037*finish.g,.382+fresnel);
    if(lit>.5){
      vec2 p=k*(1.+dot(k,k)*.117)*vec2(1.,-1.)+.425;
      vec2 cell=p*vec2(42.,22.);
      vec2 grid=fract(cell);
      vec2 size=vec2(${glyphSheet[1]}.,${glyphSheet[2]}.);
      vec2 dx=dFdx(cell)*.739/size,dy=dFdy(cell)*.739/size;
      ivec2 tile=ivec2(floor(cell));
      int row=tile.y==2&&story.x>=0.?3:tile.y;
      if(tile.y==2&&extension>.5&&encounter>=1.23)row=4;
      const highp uint text[20]=uint[20](${terminalInk});
      int column=clamp(tile.x,0,15);
      highp uint pack=text[clamp(row,0,4)*4+column/4];
      int id=int((pack>>uint((column%4)*8))&255u);
      vec2 glyph=(vec2(id%${glyphSheet[1]},id/${glyphSheet[1]})+.5+(grid-.5)*.739)/size;
      float mark=textureGrad(glyphAtlas,glyph,dx,dy).r;
      if(tile.y<0||tile.y>2||tile.x<0||tile.x>=16)mark=0.;
      float cursor=step(.51,fract(seconds*1.37));
      if(tile.x==0&&tile.y==4)mark=cursor*line(grid.y-.74,.053);
      float raster=cos(cell.y*75.398+floor(seconds*30.)*3.14159);
      float dots=1.-smoothstep(.023,.081,fwidth(cell.y));
      float phosphor=(.011+.004*roll+mark*1.42)*(.91+.14*raster*dots);
      spec+=vec3(.27,1.,.61)*phosphor*edgeFade;
    }
  }else if(kind==425){
    float pitch=uv.x*26.;
    float rib=abs(fract(pitch)-.5);
    float slot=1.-smoothstep(.14,.211,rib);
    float gloss=1.-smoothstep(.0,.068,abs(rib-.258));
    float far=smoothstep(.311,1.278,fwidth(pitch));
    slot=mix(slot,.359,far);
    c=vec3(.912+.11*finish.g-.88*slot+.151*gloss*(1.-far));
    c*=.91+.09*smoothstep(.0,.28,uv.y)-.14*muck;
    highlight(reflect(-v,n),.133,.063*(1.-slot));
  }else if(kind==426){
    vec2 cap=fract(uv);
    float edgeTop=edge(.5-abs(cap-.5));
    float far=smoothstep(.228,.786,max(fwidth(uv.x),fwidth(uv.y)));
    float bevel=smoothstep(.027,.121,edgeTop);
    float ridge=1.-smoothstep(.0,.052,abs(edgeTop-.124));
    float slope=.813+.216*smoothstep(.04,.29,cap.y);
    float lightKey=(.881+.166*finish.g+.126*ridge-.516*(1.-bevel))*slope;
    float strike=0.;
    float code=floor(uv.y);
    vec2 size=vec2(${glyphSheet[1]}.,${glyphSheet[2]}.);
    vec2 face=(cap-.5)*vec2(1.34,-1.34);
    vec2 dx=dFdx(uv)*1.341/size,dy=dFdy(uv)*1.341/size;
    if(code>255.){
      // A distant bank is one strip. The cap markings remain those of
      // its actual keys, looked up in the same atlas as the near model.
      const highp uint keys[26]=uint[26](${keyInk});
      int key=clamp(int(code)-256+int(floor(uv.x)),0,100);
      highp uint quartet=keys[key/4];
      code=float((quartet>>uint((key%4)*8))&255u);
    }
    if(code<${Math.min(200,glyphSheet[0].length)}.&&max(abs(face.x),abs(face.y))<.489){
      vec2 glyph=(vec2(mod(code,size.x),floor(code/size.x))+.5+face)/size;
      strike=textureGrad(glyphAtlas,glyph,dx,dy).r;
    }
    c=vec3(mix(lightKey-.848*strike,.698,far))*(1.-.17*muck);
    highlight(reflect(-v,n),.092+.069*finish.g,.071*smoothstep(.01,.14,L.g));
  }else if(kind==427){
    vec2 p=(uv-.5)*vec2(62.,110.);
    vec2 q=vec2(abs(abs(p.x)-11.)-4.,20.-p.y);
    float button=length(max(q,vec2(.0)))+min(max(q.x,q.y),0.)-5.;
    float gap=line(button,.61)*smoothstep(.23,.77,n.z);
    float rim=line(button+.96,.37)*smoothstep(.23,.77,n.z);
    float polished=upkeep.z*step(button,.0)*smoothstep(.14,.82,n.z);
    c=vec3(.923+.148*finish.b-.681*gap+.152*rim-.057*polished-.16*muck);
    highlight(reflect(-v,n),.153-.061*polished,.079+.121*polished);
`
