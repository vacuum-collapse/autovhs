// Lay-in fluorescent luminaires, old wraparound strips and service panels.
// Local X runs along the long edge [cos(a),-sin(a),0]. All construction
// dimensions below are metres down from the face of the acoustic panel.
const down=[0,0,-1],up=[0,0,1],both=[-1,1]
const tau=2*Math.PI
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
function mix(x){
  x=Math.imul(x^x>>>16,0x7feb352d)
  x=Math.imul(x^x>>>15,0x846ca68b)
  return (x^x>>>16)>>>0
}
const at=(key,n)=>mix(key+Math.imul(n,0x523d719f))*2.3283064365386963e-10
const columnKey=(x,y)=>Math.round(1000*x)+','+Math.round(1000*y)
const label=(x,y)=>(Math.imul(Math.round(1000*x),58691)^Math.imul(Math.round(1000*y),34117))>>>0
const hash=(x,y,z)=>mix(label(x,y)^Math.imul(Math.round(1000*z),9923))
function scale(rgb,t){
  const c=[t*rgb[0],t*rgb[1],t*rgb[2]]
  if(rgb.banks)c.banks=rgb.banks
  return c
}
function pair(a,b,t){
  const c=[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t]
  if(a.banks||b.banks){
    const u=a.banks||[],v=b.banks||[],m=1/(c[1]+.00001)
    c.banks=Array.from({length:4},(_,i)=>m*((u[i]||0)*a[1]+(v[i]||0)*b[1]*t))
  }
  return c
}

// Walk distances determine which fittings the operator could examine
// closely. A partition can hide the closest path segment, but leave an
// equally close view from the next aisle. Test each approach in turn.
function routeDistance(room,p){
  const path=room.path
  if(!path?.length)return 0
  if(path.length===1)return Math.hypot(path[0].x-p.x,path[0].y-p.y)
  let best=82
  const walls=room.walls||[]
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],x=a.x-p.x,y=a.y-p.y
    const u=b.x-a.x,v=b.y-a.y
    const t=clamp(-(u*x+v*y)/(u*u+v*v+.00001),0,1)
    const U=x+u*t,V=y+v*t,d=U*U+V*V
    if(d>=best)continue
    let visible=true
    for(const w of walls){
      if(w.Z<1.78||w.z>p.height-.04)continue
      const x=w.x-p.x,X=w.X-p.x,y=w.y-p.y,Y=w.Y-p.y
      if(x>0&&U<x||X<0&&U>X||y>0&&V<y||Y<0&&V>Y)continue
      const l=U?x/U:0,r=U?X/U:1,s=V?y/V:0,t=V?Y/V:1
      if(Math.max(0,Math.min(l,r),Math.min(s,t))<Math.min(1,Math.max(l,r),Math.max(s,t))){
        visible=false
        break
      }
    }
    if(visible)best=d
  }
  return Math.sqrt(best)
}

function styleOf(room,type,key){
  const p=room.profile||{},original=room.kind==='lobby'||p.classic
  // One refit contract usually covers a whole wing. A few old units
  // survive it, especially in the service aisles and around remade walls.
  const owner=at(key,1)<.75+.235*(p.consistency??.5)?p.family??room.seed:key
  const q=at(owner,11),s=p.theme==='service'||p.theme==='dispatch'
  if(type==='vent')return original?'return':q<.36?'return':q<.81?'supply':'slot'
  if(type==='hole')return !original&&at(key,23)>.28+.6*(p.wear??.55)?'patch':'missing'
  if(original)return 'prismatic'
  const k=at(owner,18)
  if(room.kind==='reception'&&k>.776&&p.ornament>.3||p.theme==='hotel'&&k>.741)return 'downlight'
  if(s&&k<.42||!s&&k<.131)return 'wrap'
  if(k<(s?.68:.507))return 'louvred'
  return 'prismatic'
}

const spillShape={
  prismatic:[.194,.153,.72],louvred:[.097,.188,.84],wrap:[.872,.224,.406],downlight:[.186,.15,1]
}
export function ceilingSchedule(room,fittings=room.lights||[]){
  const seed=room.profile?.seed??room.seed
  const list=[],sources=new Map()
  const original=room.kind==='lobby'||room.profile?.classic
  for(const p of fittings){
    const {x,y,a=0,w=1.2,d=.6}=p
    const height=p.height??(p.z??2.734)+.026,z=p.z??height-.026
    const key=p.key??mix(seed^hash(x,y,height))
    const type=p.type??(p.energy?'light':'dead')
    let style=p.style||styleOf(room,type,key)
    if(!p.style&&!room.custom&&room.inversion&&room.props?.some(item=>
      item.upside&&Math.abs(item.x-x)<.713+w*.5&&Math.abs(item.y-y)<.713+d*.5)){
      if(type==='hole')style='patch'
      else if(type!=='vent')style='prismatic'
    }
    const active=!!p.energy&&type==='light'&&!!spillShape[style]
    const c=Math.cos(a),s=Math.sin(a)
    const fixture={x,y,z,height,w,d,key,type,style,c,s,active,original,source:p}
    const distance=p.lod==null?routeDistance(room,fixture):0
    const lod=p.lod??(distance<3.36?0:distance<7.94?1:2)
    fixture.lod=lod
    fixture.distance=distance
    if(active){
      const shape=spillShape[style]
      const width=.5*(style==='downlight'?Math.min(w,.205):w)
      const depth=.5*(style==='wrap'?Math.min(d,.223):style==='downlight'?Math.min(d,.205):d)
      // A room may pass below another part of itself. Neighbouring
      // floors need their own luminous strip at identical plan centres.
      const id=columnKey(x,y)
      if(!sources.has(id))sources.set(id,[])
      const twin=style==='downlight'&&w>.922?w*.25:0
      sources.get(id).push([width,depth,c,s,...shape,height,twin])
    }
    list.push(fixture)
  }
  // Draw neighbours consecutively. A 2304-index culling run can then
  // retire a whole cove or side corridor as the lens turns away.
  list.sort((a,b)=>Math.floor(a.y/3.6)-Math.floor(b.y/3.6)||a.x-b.x||a.y-b.y)
  const patches=new Map()
  for(const p of room.emitters||fittings){
    const set=sources.get(columnKey(p.x,p.y))
    if(!set||!p.energy)continue
    let best=.38
    for(const q of set){
      const distance=Math.abs(q[7]-(p.z??p.height??2.734))
      if(distance<best){best=distance;patches.set(p,q)}
    }
  }
  return {list,patches}
}

// Leakage through the exposed sides of a wrap lens is much stronger than
// the small return from a recessed louvre. The caller has already checked
// visibility. Add this to that emitter's share of its own circuit.
export function ceilingSpill(patches,p,x,y,z){
  const m=patches.get(p)
  if(!m||Math.abs(m[7]-z)>.185)return 0
  // A pair of small recessed lamps returns light at the mouths of the
  // reflectors. Avoid a bright spot in the blank board between them.
  const u=Math.max(0,Math.abs(Math.abs(m[2]*x-m[3]*y)-m[8])-m[0])
  const v=Math.max(0,Math.abs(m[3]*x+m[2]*y)-m[1])
  const h=m[5],r=h*h,q=u*u+v*v
  return m[4]*(r/(r+q))*(1-(1-m[6])*u/(h+u+v))
}


// The shell, clips, lamp and reflector of a fitting share a small set of
// lighting samples. Preserve the circuit weights on every tinted part.
const unit=(x,y,z)=>{const s=1/Math.hypot(x,y,z);return [x*s,y*s,z*s]}
function body(api,p){
  const {vert,quad,tube}=api
  const {x,y,c,s,height,active,source,key}=p
  const warm=source.warm??.5
  const tone=p.original?[1+.09*warm,1,.83+.14*warm]:[.983+.121*warm,1,.965-.149*warm]
  const ambient=api.light(x,y,height-.102,down)
  const lit=active?scale(tone,source.energy):ambient
  if(active&&source.circuit!=null){
    lit.banks=[0,0,0,0]
    lit.banks[source.circuit&3]=1
  }
  const enamel=active?pair(ambient,lit,.167):ambient
  const dark=scale(ambient,.223)
  const point=([u,v,h])=>[x+u*c+v*s,y-u*s+v*c,height-h]
  const norm=([u,v,w])=>[u*c+v*s,v*c-u*s,w]
  function vertex(q,n,m,uv,l){
    return vert(point(q),norm(n),m,uv[0]+(m===720||m===721?2*(key&63):0),uv[1],l)
  }
  function panel(a,b,e,g,n,m,l){
    const nw=norm(n),base=m===720||m===721?2*(key&63):m===731&&p.style==='slot'?2:0
    quad(vert(point(a),nw,m,base,0,l),vert(point(b),nw,m,base+1,0,l),
      vert(point(e),nw,m,base,1,l),vert(point(g),nw,m,base+1,1,l))
  }
  function flat(x,y,w,d,h,l,m=724){
    const a=x-.5*w,b=x+.5*w,e=y-.5*d,g=y+.5*d
    panel([a,e,h],[b,e,h],[a,g,h],[b,g,h],down,m,l)
  }
  // Bent sheet metal. Each section specifies the lateral offset then
  // the depth below the ceiling, with an optional relative brightness.
  function strip(a,b,u,v,section,l,m=724,advance=0,repeat=1){
    for(let i=0;i<section.length;i++){
      const [x,z,k=1,vv=i/(section.length-1)]=section[i]
      const prev=section[Math.max(0,i-1)],next=section[Math.min(section.length-1,i+1)]
      const dx=next[0]-prev[0],dz=next[1]-prev[1]
      const n=unit(-u*dz,-v*dz,-dx),q=scale(l,k)
      const id=vertex([a[0]+x*u,a[1]+x*v,z],n,m,[advance,vv],q)
      vertex([b[0]+x*u,b[1]+x*v,z],n,m,[repeat+advance,vv],q)
      if(i)quad(id-2,id-1,id,id+1)
    }
  }
  // A continuous mitred fold around a rectangular aperture. Shared
  // profile normals change direction as each return catches the light.
  function rim(w,d,profile,l,m=724,ox=0,oy=0){
    for(const axis of [0,1])for(const side of both){
      const vx=axis?side:0,vy=axis?0:side
      for(let i=0;i<profile.length;i++){
        const [edge,h,k=1]=profile[i]
        const prev=profile[Math.max(0,i-1)],next=profile[Math.min(profile.length-1,i+1)]
        const dx=next[0]-prev[0],dh=next[1]-prev[1]
        const X=w*.5-edge,Y=d*.5-edge
        const n=unit(dh*vx,dh*vy,-dx),q=scale(l,k)
        const id=vertex([ox+(axis?vx*X:-X),oy+(axis?-Y:vy*Y),h],n,m,[0,i/(profile.length-1)],q)
        vertex([ox+(axis?vx*X:X),oy+(axis?Y:vy*Y),h],n,m,[1,i/(profile.length-1)],q)
        if(i)quad(id-2,id-1,id,id+1)
      }
    }
  }
  // Turned circular trims are open in the centre. The insert covers
  // the small return at the back, leaving no coincident metal faces.
  function turning(x,y,profile,l,m=724,k=18){
    for(let j=0;j<profile.length;j++){
      const [r,h,t=1]=profile[j],q=scale(l,t)
      const prev=profile[Math.max(0,j-1)],next=profile[Math.min(profile.length-1,j+1)]
      const dr=next[0]-prev[0],dh=next[1]-prev[1]
      for(let i=0;i<=k;i++){
        const a=tau*i/k,u=Math.cos(a),v=Math.sin(a)
        const id=vertex([x+r*u,y+r*v,h],unit(dh*u,dh*v,dr),m,[i/k,j/(profile.length-1)],q)
        if(i&&j)quad(id-k-2,id-k-1,id-1,id)
      }
    }
  }
  function wire(a,b,r,l,m=725,k=6){
    tube(point(a),point(b),r,m,l,k)
  }
  return {vertex,panel,flat,rim,strip,turning,wire,lit,enamel,dark,ambient,quad}
}

// A shallow channel surrounds the old diffuser door. Two projecting
// catches sit opposite a pair of rolling hinge knuckles.
function door(f,p,w,d,h){
  const {enamel,ambient,dark,flat,rim,wire,strip}=f
  const small=p.lod===1
  const profile=small?[[0,.003,.43],[.001,h,.82],[.021,h,1.3],[.023,h-.011,.48]]:
    [[0,.003,.343],[0,h-.006,.817],[.003,h-.001,1.01],[.006,h,1.26],
      [.014,h,.897],[.015,h-.0017,.474],[.016,h,1.153],[.022,h,.938],[.025,h-.003,.704],[.025,h-.014,.42]]
  if(p.style==='louvred')profile.push([.025,.016,.68])
  rim(w,d,profile,enamel)
  if(small)return
  const side=at(p.key,33)<.5?-1:1
  for(const a of both){
    const x=a*(.5*w-Math.min(.119,.135*w)),y=side*(.5*d-.013)
    const steel=scale(ambient,1.62)
    flat(x,y,.058,.021,h+.00051,dark)
    strip([x-.025,y],[x+.025,y],0,side,[[-.008,h+.001,.61],[-.008,h+.004,1.27],
      [.001,h+.006,1.3],[.01,h+.005,.61],[.013,h+.002,.88]],steel,725)
    flat(x,y,.017,.003,h+.0065,dark)
    wire([x-.038,-y,h-.001],[x+.038,-y,h-.001],.0048,steel,725,7)
    for(const b of both){
      const u=x+b*.028
      flat(u,-y,.018,.018,h+.00046,enamel)
      strip([u-.008,-y],[u+.008,-y],0,1,[[-.0056,h],[-.003,h+.0046],[.003,h+.0046],[.0056,h]],enamel)
    }
  }
}

function prism(f,p){
  const w=p.w-.014,d=p.d-.014
  const h=.037+.014*at(p.key,34)
  const m=p.active?720:721
  if(p.lod>1){
    f.flat(0,0,w,d,h-.006,f.lit,m)
    return
  }
  door(f,p,w,d,h)
  const bow=at(p.key,13)*.0057
  const w1=w-.047,d1=d-.047
  const lamp=f.lit
  if(p.lod){
    f.flat(0,0,w1,d1,h-.009,lamp,m)
    return
  }
  // A slight bow in a heat-softened acrylic sheet. UVs remain continuous
  // and a less faded edge survives beneath the rolled channel.
  for(let i=0;i<=4;i++)for(let j=0;j<=2;j++){
    const u=i*.25,v=j*.5,A=4*u*(1-u),B=4*v*(1-v)
    const n=unit(4*bow*(2*u-1)*B/w1,4*bow*(2*v-1)*A/d1,-1)
    const id=f.vertex([(u-.5)*w1,(v-.5)*d1,h-.009+A*B*bow],n,m,[u,v],lamp)
    if(i&&j)f.quad(id-4,id-3,id-1,id)
  }
}

// The parabolic sheets roll down between the tubes. The narrower cross
// blades intercept them at right angles, so from a low grazing angle the
// operator sees the reflection in a cell before seeing the lamp itself.
function louvres(f,p){
  const w=p.w-.014,d=p.d-.014,h=.081
  const {lod,active,key}=p
  if(lod>1){
    f.flat(0,0,w,d,h-.011,f.lit,active?738:739)
    return
  }
  door(f,p,w,d,h)
  const {flat,strip,wire,lit,enamel,ambient}=f
  const channels=clamp(Math.round(d/.194),2,5),cells=clamp(Math.round(w/.196),3,9)
  const span=(d-.047)/channels,hx=.5*w-.024,hy=.5*d-.024
  const failed=active&&at(key,31)<.081?Math.floor(at(key,32)*channels):-1
  for(let j=0;j<channels;j++){
    const y=span*(j+.5-.5*channels),a=span*.5
    const on=active&&j!==failed,metal=on?lit:ambient
    const curve=lod?[[-a,.074],[-.63*a,.023],[.63*a,.023],[a,.074]]:
      [[-a,.074,.79],[-.898*a,.052],[-.72*a,.033],[-.43*a,.021],[0,.016],
        [.43*a,.021],[.72*a,.033],[.898*a,.052],[a,.074,.79]]
    strip([-hx,y],[hx,y],0,1,curve,metal,on?726:727,0,cells)
    wire([-hx,y,.041],[hx,y,.041],.0138,metal,on?722:723,lod?4:6)
    if(!lod)for(const sign of both){
      const x=sign*(hx-.015)
      flat(x,y,.021,.036,.055,scale(ambient,.95),725)
      strip([x,y-.018],[x,y+.018],sign,0,[[-.009,.055],[-.008,.058],[.012,.059]],enamel)
    }
    if(j){
      const Y=y-a
      strip([-hx,Y],[hx,Y],0,1,[[-.006,.068,.51],[-.004,.077,.82],[.004,.077,1.3],[.006,.068,.63]],enamel,725)
    }
  }
  for(let i=1;i<cells;i++){
    const x=(i/cells-.5)*2*hx
    const curve=lod?[[-.005,.051],[0,.073],[.005,.051]]:
      [[-.014,.055,.83],[-.007,.065,1.21],[-.002,.073,.68],[.002,.073,.46],[.007,.065,.981],[.014,.055,.88]]
    strip([x,-hy],[x,hy],1,0,curve,lit,active?726:727,10,channels)
  }
  if(!lod)for(const sign of both){
    const x=sign*(hx-.004)
    flat(x,0,.01,2*hy,.062,enamel,725)
  }
}

function conduit(f,p){
  if(p.d<.442||p.w<.784)return
  const {flat,rim,strip,wire,enamel}=f
  const s=p.style==='patch'||at(p.key,147)<.5?-1:1,Y=s*Math.min(.227,p.d*.5-.064)
  const x=.348*p.w,y=s*(Math.abs(Y)-.039)
  wire([-x,0,.023],[-x,y,.023],.0079,enamel,725,7)
  wire([-x,y,.023],[-x+.032,Y,.023],.0079,enamel,725,7)
  wire([-x+.032,Y,.023],[x,Y,.023],.0079,enamel,725,7)
  for(const a of [-.172,.152]){
    const u=p.w*a
    strip([u-.006,Y],[u+.006,Y],0,1,[[-.019,.008],[-.009,.025],[0,.033],[.009,.025],[.019,.008]],enamel,724)
  }
  rim(.104,.09,[[0,.003],[0,.034],[.005,.037],[.012,.037],[.012,.031]],enamel,724,x,Y)
  flat(x,Y,.082,.068,.034,f.ambient)
  for(const k of both)flat(x+k*.027,Y,.004,.004,.0346,f.dark)
}

function wrap(f,p){
  const {lit,enamel,dark,flat,wire,strip,panel}=f
  const w=p.w-.032,d=Math.min(.223,p.d*.577),x=.5*w,y=.5*d
  const m=p.active?732:733
  if(p.lod>1){
    flat(0,0,w,d,.112,lit,m)
    return
  }
  const X=x-.012
  strip([-X,0],[X,0],0,1,[[-.76*y,.003,.4],[-y,.042,.86],[-y,.057],[y,.057],[y,.042,.89],[.76*y,.003,.4]],enamel)
  // Equal spacing of the pressed ribs along the unfolded length. The
  // broad centre and both rolled cheeks share one continuous pattern.
  const panelShape=[[-y,.049,.4,0],[-y,.095,.8,.133],[-.951*y,.111,.93,.188],[-.834*y,.116,1,.23],
    [0,.119,1,.5],[.834*y,.116,1,.77],[.951*y,.111,.93,.812],[y,.095,.8,.867],[y,.049,.4,1]]
  strip([-X,0],[X,0],0,1,panelShape,lit,m)
  for(const k of both){
    const a=k*x
    const cap=scale(enamel,.864)
    strip([k*(X-.003),0],[a,0],0,1,[[-y-.002,.008,.71],[-y-.002,.107],
      [-y+.005,.118],[y-.005,.118],[y+.002,.107],[y+.002,.008,.71]],cap)
    const b=y+.002
    panel([a,-b,.007],[a,b,.007],[a,-b,.109],[a,b,.109],[k,0,0],724,cap)
    panel([a,-b,.109],[a,b,.109],[a,-b+.007,.118],[a,b-.007,.118],[k,0,0],724,cap)
    if(!p.lod){
      const X=k*(x-.0065)
      flat(X,0,.008,.041,.11846,dark)
      wire([X,-.016,.1187],[X,.016,.1187],.0032,enamel,725,5)
      for(const s of both){
        const Y=s*.47*y
        panel([a+k*.0005,Y-.003,.062],[a+k*.0005,Y+.003,.062],[a+k*.0005,Y-.003,.068],
          [a+k*.0005,Y+.003,.068],[k,0,0],725,dark)
      }
    }
  }
  if(!p.lod&&at(p.key,149)<.516)conduit(f,p)
}

function downlight(f,p){
  const {enamel,lit,turning,vertex,quad}=f
  const double=p.w>.922,m=p.active?734:735
  for(const side of double?both:[0]){
    const x=p.w*.25*side,r=Math.min(.11,p.w*.363,p.d*.356)
    if(p.lod>1){
      // An octagonal opening when seen across the far end of the room.
      const ids=[]
      for(let i=0;i<8;i++){
        const a=tau*i/8
        ids.push(vertex([x+r*.82*Math.cos(a),r*.82*Math.sin(a),.024],down,m,[i/8,.541],lit))
      }
      for(let i=1;i<=5;i+=2)quad(ids[i],ids[0],ids[i+1],ids[i+2])
      continue
    }
    const k=p.lod?10:p.distance<1.6?24:19
    const ring=p.lod?[[r,.002,.421],[r,.024,.72],[r*.67,.03]]:[[r,.002,.421],[r,.023,.8],[r*.921,.028,1.08],[r*.697,.028,.679]]
    turning(x,0,ring,enamel,724,k)
    const cone=p.lod?[[r*.68,.03],[.00017,.009]]:
      [[r*.703,.028],[r*.452,.009],[.00017,.014]]
    turning(x,0,cone,lit,m,k)
  }
}

// Air is either returned through a fixed bank of angled blades, supplied
// on four sides by a nest of cones, or taken through a pair of line slots.
function ventilation(f,p){
  const w=p.w-.014,d=p.d-.014
  const {flat,rim,strip,enamel,dark}=f
  const stain=scale(enamel,.771+.384*at(p.key,66))
  const supply=p.style==='supply',slot=p.style==='slot'
  if(p.lod>1){
    flat(0,0,w,d,.031,stain,supply?736:731)
    return
  }
  rim(w,d,p.lod?[[0,.003,.4],[0,.03],[.031,.03],[.033,.016,.41]]:
    [[0,.003,.332],[0,.025,.78],[.005,.03,1.18],[.016,.031],[.029,.03,.87],[.033,.026],[.033,.015,.327]],stain)
  flat(0,0,w-.061,d-.061,.015,dark,725)
  const X=w*.5-.031,Y=d*.5-.031
  if(supply){
    const count=Math.max(1,Math.min(3,Math.round(w/d)))
    const width=2*X/count
    const n=p.lod?2:4
    for(let i=0;i<count;i++){
      const x=-X+width*(i+.5)
      const delta=.71*Math.min(width*.5,Y)/n
      for(let j=0;j<n;j++){
        const step=.0028+j*delta
        const rise=.041+.013*(j/n)
        rim(width-2*step,2*Y-2*step,[[0,rise,.573],[.011,rise+.003,1.104],[delta+.007,.018,.569]],stain,724,x,0)
      }
      const step=n*delta
      flat(x,0,width-2*step,2*(Y-step),.047,stain)
      rim(width-2*step,2*(Y-step),[[0,.021,.34],[0,.046,.74],[.003,.048]],stain,724,x,0)
      if(!p.lod){
        flat(x,0,.009,.009,.04734,dark,725)
        flat(x,0,.007,.006,.04757,stain,725)
      }
    }
  }else if(slot){
    const n=Math.max(2,Math.round(d/.154)),pitch=2*Y/n
    for(let i=0;i<n;i++){
      const y=-Y+pitch*(i+.5)
      strip([-X,y],[X,y],0,1,[[-pitch*.5,.029,.44],[-pitch*.414,.033,1.06],[pitch*.197,.033],
        [pitch*.217,.031,.75],[pitch*.25,.015,.31]],stain)
      const mid=y+.371*pitch
      if(p.lod)flat(0,mid,X*1.95,.007,.023,stain)
      else{
        const flip=at(p.key,i+74)<.5?-1:1
        strip([-X,mid],[X,mid],0,flip,[[-.079*pitch,.017,.217],[.016*pitch,.032,.577],
          [.048*pitch,.032,.84],[.073*pitch,.017,.315]],stain)
        for(const k of both)flat(k*.526*X,mid,.007,pitch*.262,.0325,stain)
      }
    }
  }else{
    const n=Math.max(6,Math.round(2*Y/.033)),pitch=2*Y/n
    const k=at(p.key,163)<.5?-1:1
    for(let i=0;i<n;i++){
      const y=-Y+pitch*i,a=k>0?y:y+.97*pitch,b=a+k*.657*pitch
      const t=.037+.0018*at(p.key,247+i)
      strip([-X,0],[X,0],0,k,[[k*a,.018,.483],[k*b,t,1.197]],stain)
      if(!p.lod)flat(0,b-k*.0018,2*X,.0037,t+.00037,scale(stain,1.078))
    }
    const div=Math.ceil(w/.31)
    for(let i=0;i<=div;i++){
      const x=(i/div*2-1)*(X-.006)
      strip([x,-Y],[x,Y],1,0,[[-.006,.022,.33],[-.004,.044],[.004,.044,1.15],[.006,.022,.54]],stain)
    }
  }
  if(!p.lod)for(const u of both)for(const v of both){
    const x=u*(X-.013),y=v*(Y+.015)
    flat(x,y,.0075,.0075,.03153,dark,725)
    flat(x,y,.0058,.0058,.03196,stain,725)
    flat(x,y,.0048,.00153,.03242,dark)
  }
}

function hanging(f,p,k,drops){
  const {ambient,vertex,quad}=f
  const coat=scale(ambient,k<0?.778:1.482)
  const turn=at(p.key,76+k),n=p.lod?9:13
  const x0=.024-.5*p.w,x1=-x0
  const y0=k*.165*p.d,y1=-k*.198*p.d,dy=y1-y0
  const span=x1-x0
  const radius=k<0?.0054:.0043
  const dim=p.lod?4:6
  const stations=Array.from({length:n+1},(_,i)=>i/n)
  // Two raised ridges of insulating tape on one continuous sheath.
  // Position, tangent and profile are shared by every vertex in a ring.
  if(!p.lod)stations.splice(3,1,.21,.213,.25,.253)
  const tape=scale(ambient,1.237)
  if(!p.lod)for(const sign of both){
    // Folded saddle at the rim. A hanging lead must not stop in the
    // middle of the apparent void when viewed directly from below.
    const x=sign*x1,y=sign>0?y1:y0
    f.strip([x,y-.012],[x,y+.012],-sign,0,[[-.007,.019,.71],[-.006,.026],
      [.006,.029,1.21],[.011,.023,.82],[.009,.013,.66]],f.enamel,725)
    f.flat(x,y,.006,.007,.02974,f.dark,725)
  }
  for(const [i,t] of stations.entries()){
    const s=4*t*(1-t),bend=.133*turn*Math.sin(t*tau)
    const x=x0+span*(t+bend),y=y0+t*dy+s*.034*k,h=.016+drops*s
    const dx=span*(1+.133*turn*tau*Math.cos(t*tau)),dY=dy+.136*k*(1-2*t)
    const D=Math.hypot(dx,dY),u=dx/D,v=dY/D
    const z=4*(1-2*t)*drops,inv=1/Math.hypot(z,D),a=z*inv,b=D*inv
    const band=t>=.213&&t<=.25
    const r=band?radius+.00147:radius
    for(let j=0;j<dim;j++){
      const phi=tau*j/dim,c=Math.cos(phi),d=Math.sin(phi)
      const nx=v*c+u*a*d,ny=-u*c+v*a*d,nz=d*b
      const id=vertex([x+r*nx,y+r*ny,h-r*nz],[nx,ny,nz],725,[-1-t,turn],band?tape:coat)
      if(i){
        if(j)quad(id-dim-1,id-dim,id-1,id)
        if(j===dim-1)quad(id-dim,id-2*dim+1,id,id-dim+1)
      }
    }
  }
}

function breach(f,p){
  const {flat,panel,ambient,rim,dark,strip}=f
  const w=p.w-.033,d=p.d-.032,W=w*.5,D=d*.5
  const m=scale(ambient,.794)
  if(p.style==='patch'){
    // A paler replacement panel over a former air return, with a paint
    // ghost and a small metal cover where the old conduit terminated.
    flat(0,0,w,d,.012,m,725)
    flat(.003,0,w-.011,d-.009,.014,scale(m,1.17),737)
    if(p.lod>1)return
    const x=-w*.214,y=d*.121,W=w*.307,D=d*.449
    flat(x-.004,y+.006,W+.021,D+.018,.01447,scale(ambient,1.66),725)
    rim(W,D,[[0,.014,.59],[0,.022,.861],[.003,.025,1.055],[.01,.025]],ambient,724,x,y)
    rim(W-.02,D-.02,[[0,.025,.79],[.002,.022,.448],[.005,.022,.973],[.007,.023,1.121]],ambient,724,x,y)
    flat(x,y,W-.033,D-.033,.023,ambient)
    for(const a of both)for(const b of both){
      const U=x+a*(W*.5-.006),V=y+b*(D*.5-.009)
      flat(U,V,.0067,.0067,.02549,dark,725)
      flat(U,V,.0053,.0053,.02576,ambient)
      flat(U,V,.0048,.00142,.02605,dark,725)
    }
    if(!p.lod){
      const X=x+W*.312,Y=y-D*.209
      flat(X,Y,.017,.015,.02351,dark,725)
      flat(X,Y,.013,.012,.02382,m,724)
      flat(X,Y,.003,.009,.02412,dark,725)
      strip([x-W*.311,y],[x-W*.217,y],0,1,[[-.016,.023,.47],[-.016,.027],[.016,.027],[.016,.023,.46]],m,725)
      flat(x-W*.264,y,.009,.018,.02732,ambient,724)
    }
    if(!p.lod&&at(p.key,15)<.6)conduit(f,p)
    return
  }
  // Aperture depth is reconstructed in the material. The steel channel,
  // short hooks, loose edge and hanging loop all project below the grid.
  flat(0,0,w,d,.011,m,728)
  if(p.lod>1)return
  rim(w,d,[[0,.003,.441],[0,.023,.839],[.012,.024],[.014,.011,.384]],m,725)
  hanging(f,p,-1,.198+.171*at(p.key,105))
  if(p.lod)return
  const u=w*.207
  strip([u,-D],[u,D],1,0,[[-.018,.011,.47],[-.018,.026,.64],[.019,.026],[.019,.011,.36]],dark)
  for(const s of both){
    const x=s*W,y=s*D,v=y-s*.034
    panel([x*.425,v,.024],[x*.74,v,.024],[x*.425,y,.027],[x*.74,y,.027],down,725,m)
    const Y=y-s*.015
    flat(x*.47,Y,.009,.009,.0276,dark,725)
    flat(x*.696,Y,.009,.009,.0276,dark,725)
  }
  if(at(p.key,48)<.414)hanging(f,p,1,.115+.076*at(p.key,27))
  // Crooked edge of a broken return. A pair of short galvanised straps
  // still grips the fibre board where it rests on the flange.
  const extent=Math.min(.121,d*.254)
  const fragments=[[-.947,0,.026],[-.863,.79,.023],[-.511,.63,.039],
    [-.478,.792,.04],[-.261,.21,.046],[-.071,.11,.041],[.063,0,.026]]
  let last
  for(const [a,b,z] of fragments){
    const Y=D-.002-extent*b,X=a*W
    const id=f.vertex([X,D-.001,.0249],down,737,[a+.95,.04],ambient)
    f.vertex([X,Y,z],unit(0,-.213,-1),737,[a+.95,.043+b*.186],ambient)
    f.vertex([X,Y,z-.012],[0,-1,0],724,[a+.95,1],scale(m,.746))
    if(last){
      f.quad(last,id,last+1,id+1)
      f.quad(last+1,id+1,last+2,id+2)
    }
    last=id
  }
  flat(-W*.699,D-.019,.031,.042,.034,ambient,725)
  flat(-W*.314,D-.014,.019,.032,.048,f.enamel,725)
}

export function fitCeiling(room,api,fittings=room.lights||[]){
  const plan=Array.isArray(fittings)?ceilingSchedule(room,fittings):fittings
  for(const p of plan.list){
    const f=body(api,p)
    switch(p.style){
      case 'supply':case 'return':case 'slot':ventilation(f,p);break
      case 'patch':case 'missing':breach(f,p);break
      case 'louvred':louvres(f,p);break
      case 'wrap':wrap(f,p);break
      case 'downlight':downlight(f,p);break
      default:prism(f,p)
    }
  }
  return plan
}

// An existing grid already has its flat flange below each joint. Leave
// those vertices intact for the calibrated first-room light transfer.
// A generated run can start at any yaw and at any ceiling elevation.
export function ceilingGrid(room,api,panels,plan=ceilingSchedule(room)){
  const {vert,quad,light}=api
  // Near a long uninterrupted walk, the midway point is just as
  // important as either end. Ignore invisible flanks in empty aisles.
  const path=room.path||[]
  function near(x,y){
    for(let i=0;i<path.length;i++){
      const a=path[i],b=path[i+1],u=x-a.x,v=y-a.y
      if(u*u+v*v<28.09)return true
      if(!b)break
      const dx=b.x-a.x,dy=b.y-a.y
      const t=dx*u+dy*v,d=dx*dx+dy*dy
      if(t>0&&t<d&&u*u+v*v-t*t/d<28.09)return true
    }
    return !path.length
  }
  for(const p of panels){
    const {x,y,z=2.76,w,d,a=0,lod=0,existing=false,square=false,perforated=false}=p
    const c=Math.cos(a),s=Math.sin(a)
    const X=x-.5*(c*w+s*d),Y=y+.5*(s*w-c*d)
    const point=(u,v,h)=>[X+u*c+v*s,Y+v*c-u*s,z-h]
    const sample=q=>light(q[0],q[1],q[2],down,false,plan.patches)
    if(!existing){
      const step=lod>1?.94:lod?.539:.365
      const nx=Math.ceil(w/step),ny=Math.ceil(d/step)
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
        const u=w*i/nx,v=d*j/ny,q=point(u,v,0)
        const id=vert(q,down,730,square?-1-u:u,perforated?-1-v:v,sample(q))
        if(i&&j)quad(id-nx-2,id-nx-1,id-1,id)
      }
    }
    if(lod>1)continue
    for(const axis of [0,1]){
      const across=axis?d:w,length=axis?w:d
      const pitch=axis||square?.6:1.2,h=axis?.0085:.008
      const U=axis?s:c,V=axis?c:-s
      const coord=axis?(i,j,t)=>point(j,i,t):(i,j,t)=>point(i,j,t)
      const count=existing?Math.floor((across+.001)/pitch):Math.ceil((across-.012)/pitch)
      for(let k=existing?1:0;k<=count;k++){
        if(existing&&!axis&&k*pitch>=across-.001)break
        const base=!existing&&k===count?across:k*pitch
        const l=Math.max(0,base-.012),r=Math.min(across,base+.012)
        if(r-l<.002)continue
        if(!existing){
          const n=Math.ceil(length/(lod?1.138:.681))
          for(let j=0;j<=n;j++){
            const t=length*j/n,L=sample(coord(base,t,h)),span=axis&&!square?t:2*t
            const id=vert(coord(l,t,h),down,729,0,span,L)
            vert(coord(r,t,h),down,729,1,span,L)
            if(j)quad(id-2,id-1,id,id+1)
          }
        }
        if(lod)continue
        const segments=Math.ceil(length/3.6)
        for(let j=0;j<segments;j++){
          const start=length*j/segments,end=length*(j+1)/segments
          const q=coord(base,(start+end)*.5,h)
          if(!near(q[0],q[1]))continue
          const A=scale(sample(coord(base,start,h)),.614)
          const B=scale(sample(coord(base,end,h)),.614)
          for(const k of both){
            const b=k<0?l:r,n=[k*U,k*V,0]
            quad(vert(coord(b,start,h),n,724,0,0,A),
              vert(coord(b,end,h),n,724,1,0,B),
              vert(coord(b,start,0),n,724,0,1,A),vert(coord(b,end,0),n,724,1,1,B))
          }
        }
      }
    }
  }
}
