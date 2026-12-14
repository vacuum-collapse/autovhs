import {officeCasework} from './casework.js'
import {deskTelephone} from './office.js'
import {drawContents,washCart,deskLight} from './contents.js'
/*
 * All props use a single mesh with the room. Positive Z is up and a=0
 * faces -Y. Pass furnishings(room,{face,box,tube,light,rand,prop}) from
 * build(). Reserve 0.74 m around prop.x,prop.y and 1.7 m overhead.
 * 20 = tinted matte, 21 = phosphor, 11 = steel, 12 = rubber.
 */
export const footprints={copier:.67,files:.68,cart:.70,monitor:.55,desk:.72,phone:.45,boxes:.69,fan:.49}

export function furnishings(room,{face,tube,light,rand,prop,rounded,vert,quad,letter}){
  const {x,y,a=0,type}=prop
  // Every item gets its own stream. Moving a stack of books on one desk
  // cannot change the hardware, props or flicker pattern across the aisle.
  // Keep the fixed opening and the phone encounter independent of variants.
  const variant=prop.variant||{},fixed=room.id===0||prop.onHook
  let state=(variant.seed??((room.profile?.seed??room.seed)^Math.imul(Math.round(1000*x),58691)^Math.imul(Math.round(1000*y),34117)))>>>0
  if(!fixed)rand=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
  const age=fixed?0:variant.age??rand()
  const style=fixed?0:variant.style??rand()
  const fill=fixed?.55:variant.fullness??room.profile?.clutter??(.46*rand()+.54*(room.profile?.density??.53))
  const disorder=room.profile?.disorder??.48
  const width=fixed?1:variant.width??(.86+.14*rand())
  const depth=fixed?1:.9+.1*rand()
  const height=fixed||type==='monitor'?1:type==='fan'?.78+.28*rand():.925+.075*rand()
  const ca=Math.cos(a),sa=Math.sin(a)
  const dir=([u,v,w])=>[ca*u+sa*v,ca*v-sa*u,prop.upside?-w:w]
  const delta=([u,v,w])=>dir([u*width,v*depth,w*height])
  const at=p=>{
    const [dx,dy,z]=delta(p)
    return [dx+x,dy+y,prop.upside?2.76+z:z]
  }
  const scale=(v,s)=>v.map(c=>c*s)
  const pick=list=>list[Math.floor(rand()*list.length)]
  const finish=list=>list[Math.min(list.length-1,Math.floor(style*list.length))]
  const paper=[.86,.825-.14*age,.73-.25*age],putty=[.56,.54-.05*age,.442-.1*age],milk=[.74,.703-.04*age,.568-.103*age]
  const steel=[.275,.3,.28],olive=[.22,.257,.184],dark=[.054,.058,.053],black=[.019,.018,.017]
  const red=[.45,.025,.012],oxide=[.275,.064,.033]
  const wood=finish([[.295,.134,.061],[.143,.058,.029],[.48,.29,.12],[.295,.182,.123]])
  const yellow=finish([[.86,.481,.019],[.059,.172,.252],[.49,.066,.028]])
  const up=[0,0,1],down=[0,0,-1],front=[0,-1,0],back=[0,1,0],left=[-1,0,0],right=[1,0,0]
  const cache=new Map()
  // The desk lamp sees an object in a different light from one on the
  // far corner of the blotter. Cache a coarse lattice of probes on each
  // piece, including the contribution to each switchable lighting bank.
  function tint(c,z,n=up,m=20,q){
    if(m===21||m===27||m===15&&c[0]<0)return c
    const detail=!fixed&&q
    const X=detail?Math.round(q[0]*6):0,Y=detail?Math.round(q[1]*6):0
    const h=Math.round(z*(detail?7:4))
    const k=(((X+6)*13+Y+6)*16+h)*1000+Math.round(n[0]*4)*81+Math.round(n[1]*4)*9+Math.round(n[2]*4)
    let env=cache.get(k)
    if(!env){
      const world=dir(n),p=at(detail?[X/6,Y/6,Math.max(.043,h/7)]:[.13*n[0],.13*n[1],Math.max(.09,h*.25)])
      // A prop is inside its own broad floor-shadow proxy. Only use
      // the wall occluders here and add short-range contacts explicitly.
      if(detail&&!world[2])world[2]=.0001
      const direct=light(...p,world),indirect=light(...p,up)
      env=direct.map((q,i)=>(.76*q+.24*indirect[i])*(.63+.37*Math.min(1,z*2.7)))
      if(!fixed&&direct.banks)env.banks=direct.banks.map((v,k)=>
        (.76*direct[1]*v+.24*indirect[1]*indirect.banks[k])/(.76*direct[1]+.24*indirect[1]+.00001))
      cache.set(k,env)
    }
    const color=env.map((q,i)=>q*c[i])
    if(env.banks)color.banks=env.banks
    return color
  }
  function panel(p,u,v,n,c,m=20){
    if(m===20&&c===wood)m=29
    if(m===20&&type==='monitor'&&(c===milk||c===putty))m=33
    const q=p.map((t,i)=>t+.5*(u[i]+v[i]))
    face(at(p),delta(u),delta(v),dir(n),m,3,tint(c,q[2],n,m,q))
  }
  // Centre in XY, bottom in Z. Front, side, top and bottom faces have
  // independent irradiance. Lower surfaces receive a little self-shadow.
  function block(x,y,z,w,d,h,c,m=20){
    if(Math.min(w,d,h)>.019&&Math.max(w,d,h)>.091&&m!==21){
      if(m===20&&c===wood)m=29
      if(m===20&&type==='monitor'&&(c===milk||c===putty))m=33
      if(m===20&&c===steel)m=40
      const radius=m===33?.014:m===29?.004:.0048
      rounded([x,y,z+h*.5],[w*.5,d*.5,h*.5],radius,at,dir,m,(n,q)=>tint(c,q[2],n,m,q))
      return
    }
    let l=x-w*.5,b=y-d*.5
    const u=[w,0,0],v=[0,d,0],a=[0,0,h]
    panel([l,b,z+h],u,v,up,c,m)
    if(z>.01)panel([l,b,z],u,v,down,scale(c,.51),m)
    panel([l,b,z],u,a,front,c,m)
    panel([l,b+d,z],u,a,back,c,m)
    panel([l,b,z],v,a,left,c,m)
    panel([l+w,b,z],v,a,right,c,m)
  }
  function rod(a,b,r,c=steel,m=20,count=8){
    const q=a.map((t,i)=>.5*(t+b[i]))
    tube(at(a),at(b),r,m,tint(c,q[2],up,m,q),count)
  }
  function pipe(pts,r,c,m=20,n=7){
    for(let i=1;i<pts.length;i++)rod(pts[i-1],pts[i],r,c,m,n)
  }
  function rim(cx,cy,z,r,wire,col,n=24,horiz=false,m=20){
    const pts=[]
    for(let i=0;i<=n;i++){
      const u=i*Math.PI*2/n,v=r*Math.sin(u)
      pts.push([cx+r*Math.cos(u),cy+(horiz?v:0),z+(horiz?0:v)])
    }
    pipe(pts,wire,col,m,5)
  }
  function foot(x,y,w,d,pad=.066){
    if(fixed)return
    const a=w+pad*2,b=d+pad*2
    panel([x-a*.5,y-b*.5,.002],[a,0,0],[0,b,0],up,[-pad/a,pad/b,.715],15)
  }
  function wheel(x,y){
    foot(x,y,.031,.051)
    const axle=fixed?.044:.043/height
    rod([x-.02,y,axle],[x+.02,y,axle],.043,dark,12,fixed?10:12)
    block(x,y,.015,.045,.058,.057,black)
    block(x,y,.07,.032,.039,.037,steel)
    rod([x- .032,y,.046],[x+.032,y,.046],.012,putty)
  }
  function sheet(x,y,z,theta,c=paper,w=.211,h=.29){
    const u=Math.cos(theta),v=Math.sin(theta)
    panel([x-(w*u+h*v)/2,y-(h*u-w*v)/2,z],[w*u,-w*v,0],[h*v,h*u,0],up,c)
  }
  const tools={panel,at,dir,rod,vert,quad,tint,letter,paper,age,style,fill}
  const contents=top=>drawContents(room,prop,tools,top)
  function label(x,y,z,w=.107,value){
    panel([x-w*.5,y,z],[w,0,0],[0,0,.038],front,paper)
    const text=value||pick(['Accounts','A - D','Dispatch','Stores','Invoices','Archive','Personnel'])
    letter?.(text,at([x,y-.00073,z+.019]),dir(front),.011,dark,w*.906,{up:dir(up),font:'regular'})
  }
  function pull(x,y,z,w=.125){
    const metal=type==='desk'&&style<.5?31:43
    block(x,y,z,w+.023,.009,.048,dark)
    for(const k of [-1,1]){
      const a=x+k*w*.466
      block(a,y-.015,z+.021,.009,.031,.013,steel,metal)
      rod([a,y-.007,z+.013],[a,y-.012,z+.013],.0035,putty,metal,6)
    }
    block(x,y-.028,z+.021,w,.011,.013,steel,metal)
    panel([x-w*.5,y-.0339,z+.031],[w,0,0],[0,0,.002],front,milk)
  }
  function keys(x,y,z,n,pitch,dy,col){
    for(let i=0;i<n;i++)block(x+i*pitch,y,z,pitch*.78,dy,.007,col)
  }
  function cord(start,end){
    const [u,v,z]=start,[X,Y,Z]=end
    pipe([start,[u+.03,v+.068,z*.8],[u-.008,v+.088,z*.42],[u+.04,v+.08,.014],
      [(u+X)*.5,v+.033,.009],[X-.037,Y+.054,.008],end],.005,black,12)
  }

  if(type==='copier'){
    // Large two-cassette photocopier, left output tray and raised feeder.
    for(const i of [-1,1])for(const j of [-1,1])wheel(.239*i,.235*j)
    block(0,0,.103,.58,.555,.437,steel)
    for(let i=0;i<2;i++){
      let z=.121+i*.203
      block(0,-.288,z,.553,.052,.193,putty)
      pull(0,-.317,z+.116,.2)
      label(-.183,-.315,z+.043,.074,i?'LEGAL':'A4')
    }
    block(0,0,.537,.609,.584,.035,dark)
    block(0,0,.572,.648,.63,.314,milk)
    block(.014,-.318,.596,.526,.011,.251,putty)
    pull(.058,-.325,.78,.165)
    block(-.173,-.329,.74,.091,.012,.03,dark)
    for(let i=0;i<6;i++)block(.326,.092,.62+.016*i,.005,.286,.008,dark)
    block(-.331,.016,.754,.026,.354,.068,black)
    panel([-.576,-.177,.834],[.253,0,-.074],[0,.38,0],up,steel)
    if(fill>.28)panel([-.56,-.138,.836],[.232,0,-.068],[0,.282,0],up,paper,142)
    block(-.567,.014,.808,.013,.382,.044,steel)
    block(0,-.005,.882,.658,.65,.025,dark)
    block(0,-.017,.9,.688,.725,.078,milk)
    block(.056,-.301,.977,.514,.133,.008,steel)
    block(-.079,-.292,.985,.192,.082,.009,dark)
    block(-.079,-.292,.995,.17,.06,.003,[.022,.123,.078],21)
    for(let i=0;i<3;i++)keys(.067,-.343+i*.037,.984,4,.034,.027,putty)
    block(.246,-.318,.985,.049,.048,.009,[.018,.325,.141])
    block(.246,-.262,.985,.048,.022,.008,red)
    block(0,.053,.979,.646,.506,.053,putty)
    block(-.218,.063,1.03,.199,.441,.098,milk)
    block(-.025,.069,1.042,.236,.396,.061,dark)
    panel([-.11,-.112,1.113],[.37,0,.037],[0,.361,0],up,milk)
    if(fill>.49)panel([-.054,-.082,1.125],[.264,0,.026],[0,.261,0],up,paper,142)
    if(fill>.7&&disorder>.43)for(let i=0;i<3;i++)sheet(.29+.041*i,-.269,.001+.0007*i,(rand()-.5)*disorder)
    cord([.215,.279,.35],[.521,.115,.008])
  }else if(type==='files'||type==='desk'){
    const top=officeCasework(room,prop,{...tools,light,face,foot,disorder,
      powered:type==='desk'&&!!deskLight(prop)})
    contents(top)
  }else if(type==='cart'){
    // Janitor's trolley with press wringer, bucket and a long-handled mop.
    for(const i of [-1,1])for(const j of [-1,1])wheel(.227*i,.367*j)
    block(0,0,.105,.555,.843,.063,dark)
    for(let i of [-1,1]){
      pipe([[.249*i,.29,.145],[.249*i,.32,.85],[.249*i,.445,.936]],.016,steel,11)
      rod([.247*i,.048,.15],[.247*i,.089,.774],.014,steel,11)
    }
    rod([-.253,.443,.934],[.253,.443,.934],.021,dark)
    for(let z of [.379,.738]){
      block(0,.198,z,.532,.311,.048,steel)
      block(0,.046,z+.042,.532,.02,.031,dark)
    }
    washCart(prop,tools,yellow,room.profile?.cleanliness??.6)
    contents(.786)
    if(fill>.31)for(let i=0;i<1+Math.floor(fill*4);i++)
      block(.011*rand(),.205,.427+i*.044,.376,.217,.044,i%3===0?olive:milk,30)
  }else if(type==='monitor'){
    // CRT with a vented rear shell, curved safety glass, scanlines and a
    // separate deck. The wire trails down the back of a rolled steel rack.
    for(const i of [-1,1])for(const j of [-1,1]){
      wheel(i*.255,j*.211)
      block(i*.255,j*.211,.102,.034,.036,.812,steel)
    }
    for(const z of [.106,.491,.884]){
      block(0,0,z,.594,.52,.039,dark,40)
      block(0,-.26,z+.031,.589,.006,.005,steel,40)
      block(0,-.261,z+.006,.57,.003,.004,black)
      for(const i of [-1,1]){
        block(.277*i,-.253,z+.037,.026,.016,.005,steel,40)
        for(const h of [.013,.024])rod([i*.259,-.262,z+h],[i*.259,-.265,z+h],.0042,steel,11)
      }
    }
    // Vent slots and tape transport for the deck. A service tag hangs
    // just off centre on the front shelf rail.
    block(-.177,-.262,.895,.071,.002,.018,[.37,.331,.24])
    for(let i=0;i<16;i++)block(-.207+.003*i,-.2635,.897,.0007+.00054*(i%3),.001,.012,black)
    for(const i of [-1,1]){
      for(let j=0;j<18;j++)block(i*(.146+j*.004),.038,.627,.0027,.167,.001,black)
      for(let j=0;j<8;j++)block(.255*i,-.229,.219+j*.074,.006,.003,.017,dark)
    }
    block(0,-.163,.608,.436,.002,.004,dark)
    block(0,-.165,.611,.416,.002,.003,milk)
    block(.109,-.168,.576,.043,.009,.018,black)
    block(0,0,.924,.31,.272,.009,black)
    block(0,.007,.533,.46,.34,.094,steel)
    block(-.038,-.169,.554,.302,.015,.045,black)
    block(.158,-.17,.574,.022,.016,.009,[.08,.61,.173],21)
    // The shell tapers around the tube. A charcoal gasket separates the
    // rear casting from the detachable fascia, with vents on all three sides.
    block(0,.01,.923,.305,.266,.042,dark)
    block(0,.011,.946,.321,.266,.022,putty)
    block(0,.129,.996,.354,.212,.34,putty)
    const shell=[[-.237,.252,.221],[-.092,.252,.221],[-.083,.251,.22],
      [-.082,.249,.219],[-.079,.249,.219],[-.077,.25,.22],[.008,.247,.218],
      [.105,.217,.202],[.191,.185,.176],[.21,.179,.172]]
    for(let i=0;i<shell.length;i++){
      const [y,w,h]=shell[i], r=.015
      const slope=i<6?0:i===6?.15:.34
      for(let j=0;j<=28;j++){
        const a=Math.floor((j%28)/7),theta=(a+Math.min(6,j%7)/6)*Math.PI/2
        const nx=Math.cos(theta),nz=Math.sin(theta),n=[nx,slope,nz]
        const x=(a===0||a===3?1:-1)*(w-r)+r*nx,z=1.177+(a<2?1:-1)*(h-r)+r*nz
        const col=i===3||i===4?dark:i<3?milk:putty
        const k=vert(at([x,y,z]),dir(n),33,j/28,i/9,tint(col,z,n))
        if(i&&j)quad(k-30,k-29,k-1,k)
      }
    }
    block(0,-.167,.956,.504,.14,.442,milk)
    // The printed panel bends back around both the perimeter and the glass.
    const sx=.51/1230,sz=.443/1210
    const to3=(x,y,d)=>[(x-627)*sx,-.263-d,.955+(1232-y)*sz]
    const profile=(x,y)=>{
      const qx=Math.abs(x-626)-477,qy=Math.abs(y-530)-368
      const edge=Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)
      const outer=Math.min(x-12,1242-x,y-22,1232-y)
      return -.018*Math.min(1,Math.max(0,(67-edge)/49))-.013*Math.pow(Math.max(0,1-outer/38),2)
    }
    const grid=(a,b)=>[a+1,a+6,a+13,a+23,...Array.from({length:69},(_,i)=>a+38+i*(b-a-76)/68),b-23,b-13,b-6,b-1]
    const X=grid(12,1242),Y=grid(22,1232)
    for(let j=0;j<Y.length;j++)for(let i=0;i<X.length;i++){
      let x=X[i],y=Y[j]
      const dx=x-Math.max(49,Math.min(1205,x)),dy=y-Math.max(59,Math.min(1195,y))
      const pull=1-37/Math.max(37,Math.hypot(dx,dy))
      x-=pull*dx;y-=pull*dy
      const d=profile(x,y),q=to3(x,y,d)
      const n=[(profile(x-2,y)-profile(x+2,y))/(4*sx),-1,(profile(x,y+2)-profile(x,y-2))/(4*sz)]
      const unit=scale(n,1/Math.hypot(...n))
      const k=vert(at(q),dir(unit),45,x/1254,y/1254,tint([1,1,1],q[2],unit))
      if(i&&j)quad(k-X.length-1,k-X.length,k-1,k)
    }
    // A convex glass envelope with rounded corners, continuous normals
    // and a separate UV set for the live closed-circuit picture.
    for(let j=0;j<=28;j++)for(let i=0;i<=36;i++){
      let x=i/18-1,y=j/14-1
      const q=Math.max(Math.abs(x),Math.abs(y)),s=q/Math.max(1e-8,Math.pow(x**10+y**10,.1))
      x*=s;y*=s
      const depth=.020-.018*x*x-.013*y*y
      const p=to3(626+494*x,530-390*y,depth)
      const k=vert(at(p),dir([.176*x,-1,.182*y]),27,x*.5+.5,y*.5+.5,[.46,.848,.714])
      if(i&&j)quad(k-38,k-37,k-1,k)
    }
    // Project the cap artwork across two stepped, knurled tuning wheels.
    for(const x of [708,858]){
      const rings=[[34,0],[34,.0035],[29,.004],[29,.012],[27,.013],[.01,.013]]
      for(let i=0;i<rings.length;i++)for(let j=0;j<=48;j++){
        const a=j*Math.PI/24,nx=Math.cos(a),nz=Math.sin(a)
        const [r,d]=rings[i],rad=r+(i===3&&j%2?.92:0)
        const px=x+rad*nx,py=1103-rad*nz
        const n=i<4?[nx,-.14,nz]:front
        const k=vert(at(to3(px,py,d)),dir(n),45,px/1254,py/1254,tint(i<4?milk:[1.1,1.1,1.1],1.007,n))
        if(i&&j)quad(k-50,k-49,k-1,k)
      }
    }
    const [xLed,,zLed]=to3(1055,1071,0)
    rod([xLed,-.262,zLed],[xLed,-.265,zLed],.0037,[.116,1.14,.28],21,16)
    const [xSwitch,,zSwitch]=to3(1140,1101,0)
    block(xSwitch,-.265,zSwitch-.015,.021,.008,.03,dark)
    block(xSwitch,-.269,zSwitch+.006,.018,.002,.0017,milk)
    for(let i=-16;i<=16;i++){
      block(i*.012,-.149,1.397,.006,.078,.0015,dark)
      block(i*.009,.235,1.145,.0047,.002,.135,dark)
    }
    for(const s of [-1,1])for(let i=0;i<12;i++){
      const z=1.157+i*.014
      block(s*.252,-.154,z,.002,.089,.0062,dark)
      block(s*.253,-.154,z,.002,.089,.0016,putty)
    }
    block(.001,-.177,.546,.381,.006,.003,steel)
    for(let i=0;i<8;i++)block(-.122+i*.026,-.175,.552,.019,.012,.009,i===6?putty:dark)
    if(!fixed)for(let i=0;i<Math.floor(fill*7);i++){
      const dx=.042*(rand()-.5)
      block(dx,0,.145+i*.028,.187,.105,.028,black)
      block(dx,-.053,.151+i*.028,.116,.002,.013,i===2?oxide:putty)
    }
    cord([.04,.232,1.121],[.416,.164,.012])

  }else if(type==='phone'){
    // Red push-button desk telephone. Some handsets have been left hanging.
    const red=finish([[.45,.025,.012],putty,[.014,.085,.133],dark])
    foot(0,0,.421,.386)
    block(0,0,0,.421,.386,.046,dark)
    block(0,0,.045,.382,.348,.72,wood)
    block(0,-.175,.081,.337,.009,.643,scale(wood,.49))
    block(0,-.183,.274,.32,.026,.413,wood)
    block(0,-.203,.603,.092,.017,.016,steel)
    block(0,0,.762,.486,.449,.037,wood)
    block(0,0,.798,.479,.445,.0115,scale(putty,.58))
    block(0,-.2247,.788,.464,.001,.0026,scale(wood,.51))
    const hung=rand()<.59&&!prop.onHook
    deskTelephone({at,dir,face,letter,vert,quad,light},{
      hung,C:scale(red,.766),onHook:prop.onHook,number:prop.onHook?'402':String(102+(state>>>6)%876),
      detail:!!prop.onHook||!prop.placed
    })
    if(!prop.onHook)cord([.065,.214,.819],[.316,.206,.009])
  }else if(type==='boxes'){
    contents(0)
  }else if(type==='fan'){
    // Four-spoke stand, rotating head mount and concentric wire guard.
    const h=1.255
    for(let i of [-1,1])for(let j of [-1,1]){
      rod([0,0,.063],[i*.263,j*.206,.027],.024,steel)
      foot(i*.262,j*.207,.057,.054,.045)
      block(i*.262,j*.207,0,.057,.054,.026,dark)
    }
    rod([0,0,.036],[0,0,.711],.039,putty)
    rod([0,0,.7],[0,0,1.12],.017,steel,11)
    rod([0,0,.695],[0,0,.76],.043,dark)
    block(0,.02,1.053,.091,.108,.205,putty)
    block(0,.056,h-.074,.154,.196,.146,steel)
    block(0,.113,h+.073,.024,.024,.031,putty)
    const blades=style<.5?3:4,phase=rand()*6.28
    for(let i=0;i<blades;i++){
      let t=i*2*Math.PI/blades+phase
      const u=Math.cos(t),v=Math.sin(t)
      panel([.043*u+.027*v,-.065,h+.043*v-.027*u],[.179*u-.087*v,0,.179*v+.087*u],[-.081*v,0,.081*u],front,olive)
      panel([.126*u-.016*v,-.067,h+.126*v+.016*u],[.082*u-.051*v,0,.082*v+.051*u],[-.112*v,0,.112*u],front,olive)
    }
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6,x=.278*Math.cos(t),z=.278*Math.sin(t)
      pipe([[0,-.13,h],[x,-.087,h+z],[x,-.032,h+z],[0,.03,h]],.0026,steel,20,4)
    }
    for(let i=1;i<=5;i++)rim(0,-.136+i*.0096,h,.056*i,.0026,steel,24)
    rim(0,-.032,h,.28,.005,putty)
    rod([0,-.141,h],[0,-.003,h],.05,putty)
    block(0,-.138,h-.04,.081,.009,.081,putty)
    block(0,-.145,h-.006,.064,.006,.012,red)
    pipe([[0,.076,1.209],[.04,.105,.928],[.018,.059,.418],[.046,.072,.036],[.082,.141,.009],[.192,.165,.009],[.359,.08,.009]],.005,black,12)
  }
}
