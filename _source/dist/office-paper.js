import {printUV} from './printing.js'

// UV space starts at the top left of each piece of artwork. Geometry is
// specified from the bottom left, with U rightwards and V towards its head.
const up=[0,0,1],down=[0,0,-1],front=[0,-1,0],back=[0,1,0],left=[-1,0,0],right=[1,0,0]
const white=[1,1,1],cream=[.856,.809,.706],buff=[.686,.504,.269],brass=[.534,.321,.091]
const graphite=[.055,.052,.044],ink=[.024,.025,.025],nickel=[.581,.573,.539]
const maroon=[.196,.024,.021],denim=[.031,.066,.138],spruce=[.025,.107,.081]
const scaled=(c,g)=>[c[0]*g,c[1]*g,c[2]*g]
const pick=(r,items)=>items[Math.floor(r()*items.length)]
const both=[-1,1]
const xy=(x,y,w,d,z)=>[[x-.5*w,y-.5*d,z],[w,0,0],[0,d,0],up]
const xz=(x,z,w,h,y)=>[[x-.5*w,y,z-.5*h],[w,0,0],[0,0,h],front]
const shift=(p,u)=>[p[0]+u[0],p[1]+u[1],p[2]+u[2]]
const unit=(x,y,z)=>scaled([x,y,z],1/Math.hypot(x,y,z))
function print(f,name,p,n,s,t,c=white,m=600){
  const [u,v]=printUV(name,s,1-t)
  return f.vertex(p,n,u,v,c,m)
}
export function paperPrint(f,name,p,u,v,n,c=white,m=600){
  const b=shift(p,u),d=shift(p,v)
  f.quad(print(f,name,p,n,0,0,c,m),print(f,name,b,n,1,0,c,m),
    print(f,name,d,n,0,1,c,m),print(f,name,shift(b,v),n,1,1,c,m))
}

// The envelope of the object is the same one the settling pass used.
// Folded stock is creased inwards from that envelope. The hinge, side
// grain, leaves and front label are all part of one bound volume.
const jackets={
  catalogue:[.341,.069,.043],ledger:[.216,.026,.037],survey:[.618,.539,.387]
}
function folio(f,p,paper,r){
  const {w,d,h,kind}=p,col=jackets[kind]
  const x=w*.5,y=d*.5,lip=Math.min(h*.11,kind==='catalogue'?.0011:.00265)
  const g=pick(r,[.792,.906,.95,1])
  const light=scaled(white,g)
  const {block,face,tile}=f
  const gap=kind==='catalogue'?.0012:.003
  const k=kind==='catalogue'?601:600
  face([-x,-y,0],[w,0,0],[0,d,0],down,scaled(col,.66),144)
  for(const s of both){
    const n=s<0?front:back
    for(const z of [0,h-lip])face([-x,s*y,z],[w,0,0],[0,0,lip],n,col,144)
  }
  block(.001,0,lip,w-2*gap-.002,d-2*gap,h-2*lip,scaled(paper,.964),143,0)
  for(const z of [0,h-lip])face([x,-y,z],[0,d,0],[0,0,lip],right,col,144)
  const ox=.0032
  face([-x+ox,-y,0],[-ox,0,lip],[0,d,0],unit(-lip,0,-ox),col,144)
  face([-x,-y,h-lip],[ox,0,lip],[0,d,0],unit(-lip,0,ox),col,144)
  paperPrint(f,kind+'End',[-x,y,lip],[0,-d,0],[0,0,h-2*lip],left,light)
  // Two narrow creases catch a glancing light where the board turns
  // over the binding. Use shared texture coordinates across the hinge.
  const profile=[[ox,h],[.012,h],[.015,h-.48*lip],[.018,h],[w,h]]
  let prev
  for(const [i,[q,z]] of profile.entries()){
    const n=i===1?unit(.14,0,1):i===3?unit(-.084,0,1):up
    const c=i===2?scaled(light,.71):light
    const a=print(f,kind,[-x+q,-y,z],n,q/w,0,c,k)
    const b=print(f,kind,[-x+q,y,z],n,q/w,1,c,k)
    if(i)f.quad(prev[0],a,prev[1],b)
    prev=[a,b]
  }
  if(kind!=='catalogue'&&r()<.32){
    const Y=y-r()*.09-.021
    const ribbon=r()>.5?maroon:spruce
    tile(x-.012,Y,h-lip-.00012,.022,.009,ribbon)
    face([x-.001,Y-.0045,h*.215],[0,.009,0],[0,0,h*.785-lip],right,ribbon,144)
  }
}

function spread(f,p,paper,r){
  const {w,d,h}=p,X=w*.5,Y=d*.5
  const {vertex,quad}=f
  const twist=(r()-.5)*.064
  // Offset each leaf edge slightly. The uncoated banks turn up into a
  // rolled gutter. Changing normals carry the reading lamp across them.
  const turn=[[0,.221],[.014,.476],[.047,.774],[.124,.926],[.221,.912],[.438,.692],[.81,.476],[1,.368]]
  f.face([-X,-Y,0],[w,0,0],[0,d,0],down,maroon,144)
  for(const s of both){
    const art=s<0?'kestrel12':'kestrel13'
    const X1=X-(s>0?.002:.001)
    let prev
    for(const [i,[t,peak]] of turn.entries()){
      const [a,z0]=turn[Math.max(i-1,0)],[b,z1]=turn[Math.min(i+1,turn.length-1)]
      const n=unit(-s*h*(z1-z0)/(X1*(b-a)),0,1)
      const x=s*X1*t,z=h*peak,u=s>0?t:1-t
      const light=scaled(white,i===0?.37:i===1?.71:i===2?.932:.998)
      const pair=[]
      for(const k of both){
        const ax=k<0?front:back
        const rise=z+twist*h*k*t,edge=[x,k*(Y-.001),rise]
        const top=print(f,art,edge,n,u,k<0?0:1,light,600)
        const leaves=vertex(edge,ax,u,1,paper,143)
        const foot=vertex([x,k*Y,0],ax,u,0,scaled(paper,.598),143)
        pair.push(top,leaves,foot)
      }
      if(prev){
        quad(prev[0],pair[0],prev[3],pair[3])
        quad(prev[1],pair[1],prev[2],pair[2])
        quad(prev[4],pair[4],prev[5],pair[5])
      }
      prev=pair
    }
    const n=s<0?left:right,L=h*turn.at(-1)[1]
    quad(vertex([s*X1,-Y,0],n,0,0,paper,143),vertex([s*X1,Y,0],n,1,0,paper,143),
      vertex([s*X1,-Y+.001,L-h*twist],n,0,1,paper,143),vertex([s*X1,Y-.001,L+h*twist],n,1,1,paper,143))
    f.face([s*X,-Y,0],[0,d,0],[0,0,.0013],n,maroon,144)
    f.tile(s*(X-(X-X1)*.5),0,.0013,X-X1,d,maroon,144)
  }
}

const packs={
  ream:[.84,.821,.758],folders:[.692,.319,.058],ivory:[.019,.091,.077],
  pencils:[.809,.527,.067],clips:[.704,.716,.703],staples:[.625,.426,.267]
}
function parcel(f,p,paper,r){
  const {w,d,h,kind}=p,x=w/2,y=d/2,edge=packs[kind]
  const large=d>w,ink=scaled(white,.914+.084*r())
  const {face,tile}=f
  const thick=kind==='folders',soft=kind==='ream'||kind==='ivory'
  face([-x,-y,0],[w,0,0],[0,d,0],down,scaled(edge,.71),140)
  // Longitudinal seam under the package, pressed end flaps on the short
  // faces. The repeated product name is visible in stacked arrangements.
  const bevel=soft?.0013:.00062
  const m=soft?600:601
  for(const s of both){
    const a=large?[s*x,-s*y,0]:[-s*x,-s*y,0],dir=large?[0,s*d,0]:[s*w,0,0]
    const normal=large?s<0?left:right:s<0?back:front
    const head=[0,0,h-bevel]
    paperPrint(f,kind+'End',a,dir,head,normal,ink,m)
    const q=large?[s*x,s*y,0]:[-s*x,s*y,0],along=large?[-s*w,0,0]:[0,-s*d,0]
    const n=large?s<0?front:back:s<0?right:left
    face(q,along,[0,0,h],n,edge,140)
    if(soft||thick){
      const offset=s*(y+.00032)
      f.face([-x,offset,.12*h],[w,0,0],[0,0,h*.437],n,scaled(edge,.97),140)
      for(const j of both)f.face([j*(x-.0004),offset,.93*h],[.0014,0,0],[-j*h*.427,0,-.415*h],n,scaled(edge,.716))
      f.face([-x,offset+s*.00031,.526*h],[w,0,0],[0,0,.019*h],n,scaled(edge,.578))
    }else{
      f.face([-s*(x+.00026),-.32*d,.745*h],[0,.64*d,0],[0,0,.084*h],n,scaled(edge,.392))
    }
    const v=large?[-s*bevel,0,bevel]:[0,s*bevel,bevel]
    face(shift(a,head),dir,v,unit(normal[0],normal[1],1),scaled(edge,1.14),140)
  }
  if(thick)for(const y0 of [-y+.007,y-.007])tile(0,y0,h-.001,w-.003,.001,maroon)
  paperPrint(f,kind,...xy(0,0,large?w-2*bevel:w,large?d:d-2*bevel,h),ink,m)
}

export function printStock(f,p,paper,r){
  if(p.kind==='spread')spread(f,p,paper,r)
  else if(jackets[p.kind])folio(f,p,paper,r)
  else parcel(f,p,paper,r)
}

const types=['transfer','memo','register','timecard']
const folders=[buff,[.518,.381,.191],[.347,.391,.274],[.497,.406,.139],[.227,.294,.307]]
export function paperwork(f,p,paper,r,firstSheet,free){
  const {w,d,h,kind}=p,x=w*.5,y=d*.5
  const {block,tile,face,vertex,quad}=f
  const color=scaled(white,.864+.131*r())
  if(kind==='folder'){
    // The reinforcement on the folded edge is thicker than the die-cut
    // board. Stagger the thirds on the exposed index tabs.
    const stock=pick(r,folders),backing=scaled(stock,.839)
    const lip=Math.min(h*.147,.0012),edge=.012,tab=pick(r,[-.29,0,.29])*w
    face([-x,-y,0],[w,0,0],[0,d-edge,0],down,stock,140)
    block(.001,-.004,lip,w-.011,d-.024,h-2*lip,scaled(paper,.963),143,0)
    face([-x,-y,0],[0,d-edge,0],[0,0,h],left,stock,140)
    tile(0,-edge/2,h,w,d-edge,stock,140)
    tile(-x+.012,-edge/2,h+.00018,.0012,d-edge,backing)
    tile(-x+.015,-edge/2,h+.00018,.0011,d-edge,backing)
    face([-x,-y,h-lip],[w,0,0],[0,0,lip],front,stock,140)
    const z=h-.00008,T=w*.138
    quad(vertex([tab-T,y-edge,z],up,0,0,stock,20),vertex([tab+T,y-edge,z],up,1,0,stock,20),
      vertex([tab-T+.003,y,z],up,0,1,stock,20),vertex([tab+T-.003,y,z],up,1,1,stock,20))
    if(firstSheet){
      tile(tab,y-.006,h+.00026,T*1.665,.0085,paper)
      f.label(String((p.seed>>>4)%76+1)+' / '+String(80+p.seed%17),[tab,y-.006,h+.00056],up,.0044,ink,T*1.443,{up:back,font:'regular'})
      const size=w*.647
      paperPrint(f,'case'+p.seed%6,...xy(.005,d*.207,size,size*.372,h+.00029),color)
      if(r()<.37){
        const strap=pick(r,[[.463,.289,.096],[.353,.117,.081],graphite])
        tile(.042,-.006,h+.00049,.0031,d-.012,strap)
        face([.0405,-y-.00013,0],[.0031,0,0],[0,0,h],front,strap)
      }
    }
    return
  }
  block(0,0,0,w,d,h,scaled(paper,.849+.133*r()),143,2)
  const art=p.art||pick(r,types)
  // Hide duplicate letterheads between sheets. The exposed face alone
  // carries the full drawing, including a slightly lifted leading edge.
  if(!firstSheet){
    tile(0,0,h,w,d,paper,r()>.46?142:20)
    return
  }
  if(!free||r()<.36){
    paperPrint(f,art,...xy(0,0,w,d,h),color)
    return
  }
  const theta=r()>.5?1:-1,warp=.0012+.0031*r()
  const profile=[[0,1],[.09,.4],[.169,.05],[.312,0],[1,0]]
  let last
  for(const [i,[q,k]] of profile.entries()){
    const s=theta<0?q:1-q,X=w*(s-.5)
    const rise=warp*k,n=unit(-theta*rise/.023,rise/.076,1)
    const a=print(f,art,[X,-y,h+rise],n,s,0,color)
    const b=print(f,art,[X,-y+.061,h+.183*rise],n,s,.061/d,color)
    const c=print(f,art,[X,y,h],up,s,1,color)
    if(i){
      quad(last[0],a,last[1],b)
      quad(last[1],b,last[2],c)
    }
    last=[a,b,c]
  }
}

export function trays(f,p,paper,r,disorder){
  const {w,d,h}=p,x=w/2-.009,y=d/2-.009
  const wire=pick(r,[ink,graphite,scaled(nickel,.48),scaled(maroon,.66)])
  const {face,block,line}=f
  // Two baskets on welded uprights. The short retaining lip at the
  // front leaves clearance to scoop a file out. Use ribbons for the
  // thinner mesh between the load-bearing rods.
  const metal=(a,b,t=.00235)=>line(a,b,t,wire,40,4)
  for(const k of both){
    const X=k*(x+.004)
    metal([X,-y+.017,.003],[X,y-.021,.003],.003)
    for(const s of both)metal([X,s*(y-.039),.003],[X,s*(y-.039),h-.022],.0024)
    for(const s of both)metal([X,s*(y-.041),.003],[X,s*(y-.023),.003],.0035)
  }
  for(const [i,z] of [.014,.094].entries()){
    const H=z+.048
    const light=scaled(white,.86+.13*i)
    for(const k of both){
      const X=k*x
      metal([X,-y,z],[X,y,z])
      metal([X,-y+.026,H],[X,y-.003,H])
      metal([X,-y,z],[X,-y+.026,H])
      metal([X,y,z],[X,y,H])
      for(let j=1;j<=7;j++){
        const Y=(j/8-.5)*y*2
        face([X,Y,z],[0,.00185,0],[0,0,H-z],k<0?left:right,wire,40)
      }
      metal([-x,k*y,z],[x,k*y,z])
    }
    metal([-x,y,H],[x,y,H])
    for(let j=1;j<=6;j++){
      const X=(j/7-.5)*x*2
      face([X,y,z],[.002,0,0],[0,0,H-z],back,wire,40)
      face([X,-y,z],[.002,0,0],[0,d-.02,0],up,wire,40)
    }
    for(const k of both)metal([-x,k*.088,z],[x,k*.088,z],.0017)
    const heap=.006+.027*r(),D=d-.044-.011*r(),Y=-.005+.014*r()*disorder
    block(0,Y,z+.002,.211,D,heap,scaled(paper,.819),143,2)
    const top=z+.002+heap,X=disorder*(r()-.5)*.009
    f.tile(0,Y,top,.212,D,pick(r,folders),140)
    block(X,Y-.009,top,.205,D-.008,.005,scaled(paper,.91),143,0)
    paperPrint(f,pick(r,types),...xy(X,Y-.009,.205,D-.008,top+.005),light)
    if(!i||r()<.41){
      f.card(.049,-y-.003,z,.086,.023,wire,40)
      paperPrint(f,i?'stamp2':'stamp3',...xz(.049,z,.078,.017,-y-.0035),light)
    }
  }
  if(r()<.42){
    const X=(r()-.5)*.123,Z=.094+.048
    f.card(X,y-.002,Z,.022,.021,ink,40)
    for(const k of both)metal([X+k*.008,y-.002,Z+.006],[X+k*.006,y-.002,Z+.017],.00081)
    metal([X-.006,y-.002,Z+.017],[X+.006,y-.002,Z+.017],.00089)
  }
}

export function expandingFile(f,p,paper,r){
  const {w,d,h}=p,x=w*.5,y=d*.5
  const cover=pick(r,[maroon,spruce,graphite,denim])
  const manila=scaled(buff,.814+.186*r())
  const {block,face,tile,card,label}=f
  const n=7,H=h-.031,Y=y-.005,X=x-.004
  for(const k of both){
    block(0,k*(y-.002),0,w,.004,H,cover,144)
    for(let j=0;j<n*2;j++){
      const s=j&1?-1:1,depth=Y/n
      const u=[-s*k*.011,depth,0]
      face([k*(X-(1-s)*.0055),-Y+j*depth,.008],u,[0,0,H-.013],unit(k*depth,s*.011,0),
        scaled(manila,s>0?.94:.74),140)
    }
  }
  face([-x,-y,0],[w,0,0],[0,d,0],down,cover,144)
  tile(0,0,H-.039,w-.031,d-.006,scaled(manila,.26))
  for(let j=0;j<n;j++){
    const T=(j/n-.5)*2*Y+.004,top=H+.003+.009*r()
    const X=(j%4-1.5)*.061,Tint=scaled(manila,.884+.279*r())
    card(0,T,top-.026,w-.014,.052,Tint,140)
    card(X,T,top+.007,.052,.014,Tint)
    card(X,T-.00044,top+.006,.048,.01,paper)
    label(['A–C','D–F','G–J','K–M','N–Q','R–T','U–Z'][j],[X,T-.00074,top+.0065],front,.0055,ink,.039)
    const dz=.005+r()*.02
    block((r()-.5)*.009,T+.007,H-.032,w-.048,.014,.032-dz,paper,143,1)
  }
  for(const v of [.436,.716])card(0,-y-.00036,H*v,.155,.0017,brass,31)
  label('INDEX',[0,-y-.00048,H*.582],front,.023,brass,.163,{font:'serif',tracking:.23})
}

// Vary width, crown and lower lip along the length of a metal pressing.
// A second pair of vertices around each rolled edge catches the reflected
// strip of light even on a dark painted finish.
function pressing(f,profile,c,m=40,radius=.002,offset=0){
  const {face,vertex,quad}=f
  const bothEnds=[0,profile.length-1]
  for(const [i,[x,b,t,w]] of profile.entries()){
    const r=Math.min(w*.41,radius,(t-b)*.36)
    const [a,y,z,W]=profile[Math.max(i-1,0)],[A,Y,Z,Q]=profile[Math.min(i+1,profile.length-1)]
    const scale=1/(A-a)
    const wall=(W-Q)*scale,base=(Y-y)*scale,top=(z-Z)*scale
    const points=[
      [-w+r,b,base,-.19,-1],[-w,b+r,wall,-1,-.19],[-w,t-r,wall,-1,.21],
      [-w+r,t,top,-.24,1],[w-r,t,top,.24,1],[w,t-r,wall,1,.21],
      [w,b+r,wall,1,-.19],[w-r,b,base,.19,-1]
    ]
    for(const [j,[v,h,n,u,k]] of points.entries()){
      const id=vertex([x,offset+v,h],unit(n,u,k),i/(profile.length-1),j/7,c,m)
      if(i){
        if(j)quad(id-9,id-8,id-1,id)
        if(j===7)quad(id-8,id-15,id,id-7)
      }
    }
    if(bothEnds.includes(i)){
      face([x,offset-w+r*.4,b+r*.35],[0,2*w-.8*r,0],[0,0,t-b-.7*r],i===0?left:right,c,m)
    }
  }
}

function stapler(f,r){
  const shell=pick(r,[ink,ink,graphite,spruce,[.143,.019,.012]])
  const {tile,face,block,line}=f
  pressing(f,[[-.069,0,.009,.021],[-.064,0,.012,.022],[.067,0,.011,.021],[.07,0,.008,.02]],shell)
  // Formed anvil, double channel, hinge shoe and nickel magazine.
  block(.047,0,.011,.022,.03,.002,nickel,43,1)
  for(const k of both)tile(.047,k*.0064,.01323,.0034,.008,graphite)
  pressing(f,[[-.068,.009,.013,.022],[-.061,.009,.036,.022],[-.034,.009,.036,.021],[-.032,.009,.015,.021]],shell)
  const lid=f.tilt(-.003,0,.022,-.096)
  lid.block(.013,0,0,.101,.027,.014,nickel,43,2)
  lid.card(.019,-.01389,.002,.088,.0014,graphite)
  lid.label('LIFT CAP TO LOAD',[.023,-.01412,.007],front,.0029,ink,.059,{font:'regular'})
  pressing(f,[[-.063,.033,.036,.016],[-.051,.032,.041,.018],[-.022,.031,.048,.019],
    [.036,.036,.055,.019],[.061,.037,.056,.019],[.067,.037,.053,.017]],shell,40,.0025)
  f.face([.007,-.014,.05185],[.055,0,.0047],[0,.028,0],unit(-.084,0,1),scaled(shell,.77),40)
  line([-.052,-.023,.026],[-.052,.023,.026],.0032,nickel,43,7)
  for(const k of both)face([-.054,k*.023,.024],[.004,0,0],[0,0,.004],k<0?front:back,nickel,43)
}

function dispenser(f,r){
  const color=pick(r,[ink,graphite,denim])
  const {line,face,vertex,quad}=f
  pressing(f,[[-.059,0,.012,.022],[-.052,0,.022,.026],[.036,0,.015,.025],[.058,0,.02,.023]],color)
  for(const k of both){
    pressing(f,[[-.058,.01,.038,.004],[-.052,.012,.046,.004],[-.024,.012,.045,.004],
      [.012,.01,.028,.004],[.024,.009,.025,.004],[.056,.009,.03,.004]],color,40,.0016,k*.022)
  }
  pressing(f,[[.039,.012,.021,.022],[.046,.012,.037,.022],[.055,.009,.041,.022],[.059,.004,.037,.023]],color)
  // A real open ring, cardboard core and a ribbon tangent to the roll.
  const X=-.022,Z=.038,R=.028,T=.013
  const n=14
  for(let i=0;i<=n;i++){
    const t=i*Math.PI*2/n,c=Math.cos(t),s=Math.sin(t)
    const p=(j,k)=>[X+c*j,k,Z+s*j]
    const normal=[c,0,s],axis=scaled(normal,-1)
    const a=vertex(p(R,-T),normal,i/n,0,cream,141)
    vertex(p(R,T),normal,i/n,1,cream,141)
    vertex(p(.009,-T),axis,i/n,0,buff,140)
    vertex(p(.009,T),axis,i/n,1,buff,140)
    // The ends have axial normals and their own material boundaries.
    // Avoid interpolation between the glossy tape and the fibre core.
    for(const k of both){
      const side=k<0?front:back
      vertex(p(R,k*T),side,i/n,0,cream,141)
      vertex(p(.0107,k*T),side,i/n,1,cream,141)
      vertex(p(.0107,k*T),side,i/n,0,buff,140)
      vertex(p(.009,k*T),side,i/n,1,buff,140)
    }
    if(i)for(let j=a;j<a+12;j+=2)quad(j-12,j-11,j,j+1)
  }
  line([X,-.023,Z],[X,.023,Z],.0079,ink,40,9)
  face([-.012,-.011,.0642],[.066,0,-.023],[0,.022,0],unit(.023,0,.066),[.634,.543,.403],141)
  f.block(.053,0,.04,.008,.036,.0018,nickel,43,1)
  for(let j=0;j<7;j++)face([.0575,-.016+.005*j,.04],[0,.002,0],[0,0,.0027],right,graphite)
}

function sharpPencil(f,r){
  const body=pick(r,[[.674,.373,.027],maroon,denim,graphite,[.892,.579,.062]])
  const {vertex,quad}=f
  const Y=.0043
  const shape=[[-.081,.00028,graphite],[-.077,.0012,graphite],[-.0768,.0012,buff],
    [-.064,.00443,buff],[-.0638,.00443,body],[.062,.00443,body],[.0621,.0046,nickel,43],
    [.065,.00475,nickel,43],[.066,.00435,graphite,43],[.069,.00469,nickel,43],
    [.0692,.00422,[.587,.193,.112]],[.077,.00419,[.575,.171,.12]],[.079,.00345,[.668,.242,.19]]]
  for(const [j,[x,R,col,m=20]] of shape.entries()){
    const taper=R<=.0012?-.29:x>.078?.7:0
    for(let i=0;i<6;i++){
      const c=Math.cos(Math.PI*i/3),s=Math.sin(Math.PI*i/3)
      const id=vertex([x,c*R,Y+s*R],unit(taper,c,s),i/6,j/12,col,m)
      if(j&&shape[j-1][3]===shape[j][3]){
        if(i)quad(id-7,id-6,id-1,id)
        if(i===5)quad(id-6,id-11,id,id-5)
      }
    }
  }
  f.face([.079,-.0028,Y-.0028],[0,.0056,0],[0,0,.0056],right,[.581,.187,.124])
  f.label('No. 2',[.033,0,.00864],up,.00196,ink,.016,{up:back,font:'serif'})
}

export function desktopTool(f,p,paper,r,printed){
  const {block,turning,tile,face}=f
  if(p.kind==='calendar')deskCalendar(f,r)
  else if(p.kind==='stapler')stapler(f,r)
  else if(p.kind==='pencil')sharpPencil(f,r)
  else if(p.kind==='tape')dispenser(f,r)
  else if(p.kind==='stamp'){
    // A blackened natural-rubber plate below the varnished wood. A
    // different turned beech handle occasionally replaces the ebonite.
    const stain=pick(r,[[.291,.119,.042],[.466,.252,.093],ink])
    block(0,0,0,.064,.034,.004,graphite,12,2)
    block(0,0,.004,.067,.039,.003,maroon,20,0)
    block(0,0,.007,.068,.043,.016,[.469,.232,.063],29,1)
    if(printed)paperPrint(f,'stamp'+(p.seed%4),...xz(0,.015,.055,.011,-.0219),[.71,.644,.519])
    turning(0,0,[[.023,.012],[.026,.013],[.03,.01],[.039,.008],[.048,.008],[.063,.013],
      [.075,.0165],[.082,.0154],[.089,.011],[.092,.006],[.0926,.0001]],stain,148,10)
  }else if(p.kind==='disk'){
    const shell=pick(r,[ink,ink,graphite,denim])
    block(0,0,0,.09,.093,.0032,shell,40)
    tile(0,-.029,.00344,.058,.032,nickel,43)
    tile(-.012,-.029,.00365,.012,.023,ink)
    tile(-.012,-.029,.00384,.009,.019,graphite)
    if(printed)paperPrint(f,'system',...xy(0,.016,.072,.051,.00355),white,601)
    else tile(0,.016,.00355,.072,.051,paper,142)
    for(const s of both)tile(s*.04,.038,.00354,.0055,.0055,scaled(ink,.52))
    f.label('HD',[-.037,-.036,.00356],up,.005,cream,.012,{up:back})
  }else if(p.kind==='pad'){
    const message=printed&&r()<.59,leaf=!message&&printed&&r()<.476
    const col=message?[.794,.706,.296]:pick(r,[buff,cream,[.715,.665,.221],[.695,.431,.384]])
    const w=leaf?.061:.092
    p.sole=w
    block(0,0,0,w,.084,.025,leaf?cream:col,143,2)
    tile(0,0,.025,w,.084,leaf?cream:col)
    if(message)paperPrint(f,'message',...xy(0,0,.092,.063,.02541),white)
    else if(leaf)paperPrint(f,'dateLeaf',...xy(0,0,w,.084,.02541))
    else if(r()<.59){
      face([-.041,-.027,.02538],[.062,.006,0],[0,.0013,0],up,denim)
      f.label('17',[.002,-.008,.02558],up,.015,denim,.058,{up:back,font:'serif'})
    }
  }else return false
  return true
}

export function catchall(f,p,paper,r,cleanliness){
  const {turning,line,vertex,quad}=f
  if(p.kind==='pot'){
    const col=pick(r,[[.341,.332,.267],maroon,denim,graphite])
    turning(0,0,[[0,.034],[.004,.038],[.093,.043],[.097,.044],[.099,.042],[.097,.039],[.036,.037]],col,40,16)
    turning(0,0,[[.086,.043],[.088,.043]],scaled(col,1.42),40)
    for(let j=0;j<7;j++){
      const t=j*Math.PI*2/7,a=Math.cos(t),b=Math.sin(t),z=.133+r()*.053,q=.032+.014*r()
      const pigment=pick(r,[maroon,denim,ink,[.581,.344,.037],spruce])
      const spot=d=>[a*(q+d*.2),b*(q+d*.2),z+d]
      line([.008*a,.008*b,.005],spot(0),.00375,pigment,20,5)
      if(j%2){
        const lid=scaled(pigment,.627)
        line(spot(-.009),spot(.007),.0044,lid,148,6)
        const [X,Y,Z]=spot(.007)
        f.tile(X,Y,Z,.0063,.0063,lid,148)
        const clip=spot(.006)
        line(clip,[clip[0]+a*.003,clip[1]+b*.003,z-.012],.00116,nickel,43,4)
      }else if(j===2){
        line(spot(0),spot(.009),.00265,buff,20,5)
        line(spot(.009),spot(.013),.0011,ink,20,4)
      }else{
        line(spot(0),spot(.005),.00392,nickel,43,5)
        const eraser=[.455,.171,.128]
        line(spot(.005),spot(.012),.00359,eraser,20,5)
        const [X,Y,Z]=spot(.012)
        f.tile(X,Y,Z,.0053,.0053,eraser)
      }
    }
    turning(0,0,[[.071,.04],[.071,.0001]],ink,20,10)
    return
  }
  const col=pick(r,[cream,scaled(paper,.95),denim,spruce,maroon])
  turning(-.016,0,[[0,.03],[.004,.031],[.007,.038],[.016,.041],[.095,.043],
    [.101,.044],[.104,.041],[.101,.039],[.028,.037],[.012,.03],[.012,.0001]],col,148,19)
  if(r()>.3)turning(-.016,0,[[.061,.0001],[.061,.039]],scaled(ink,.55),148,16)
  if(r()>cleanliness)turning(-.016,0,[[.085,.039],[.087,.0395]],scaled(brass,.67),148,16)
  if(r()<.59)turning(-.016,0,[[.086,.0432],[.09,.0434]],col===cream?denim:cream,148,19)
  // Continuous glazed handle. The radial section widens at both joints
  // where the clay was pressed back into the side of the cup.
  for(let i=0;i<13;i++){
    const a=3.63*i/12-.245,x=.03+.029*Math.sin(a),z=.054+.031*Math.cos(a)
    const radius=.0068+.0023*(Math.abs(i-6)/6)**4
    for(let k=0;k<8;k++){
      const v=k*Math.PI/4,N=[Math.sin(a)*Math.cos(v),Math.sin(v),Math.cos(a)*Math.cos(v)]
      const q=shift([x,0,z],scaled(N,radius))
      const id=vertex(q,N,k/8,i/12,col,148)
      if(i){
        if(k)quad(id-9,id-8,id-1,id)
        if(k===7)quad(id-8,id-15,id,id-7)
      }
    }
  }
}

export function padFrame(f,p,col){
  const {w,d,h}=p
  const side=scaled(col,.716)
  f.block(0,0,0,w,d,h,side,149,1)
  for(const s of both){
    f.tile(s*(w*.5-.012),0,h+.00027,.021,d-.001,col,149)
    f.tile(s*(w*.5-.025),0,h+.00013,.0014,d-.005,scaled(side,.649))
    for(const k of both)f.tile(s*(w*.5-.012),k*(d*.5-.004),h+.00046,.018,.006,scaled(brass,.541),31)
  }
}

// One of the Annex keys mentioned in the correspondence. Both the tag
// and the bow have a punched eye. The return loop runs through them.
export function taggedKey(f,p,r){
  const {vertex,quad,tile,label,face}=f
  const head=pick(r,[[.073,.176,.281],[.128,.239,.159],maroon,graphite])
  const bright=r()<.572,alloy=bright?scaled(brass,.724):nickel,m=43
  const tag=f.swivel(-.019,0,(r()-.5)*.24)
  function eye(frame,x,w,d,R,z,col,finish,offset,hole){
    const {vertex}=frame
    const outline=[[-w,-d+R],[-w+R,-d],[w-R,-d],[w,-d+R],[w,d-R],[w-R,d],[-w+R,d],[-w,d-R]]
    const ids=[]
    for(const [u,v] of outline){
      const theta=Math.atan2(v,u-offset),a=Math.cos(theta),b=Math.sin(theta)
      const point=[x+u,v,z],rim=[x+offset+a*hole,b*hole,z]
      const K=unit(u/w,v/d,8.7)
      const id=vertex(point,K,.5+.5*u/w,.5+.5*v/d,col,finish)
      vertex(rim,unit(-a,-b,7.9),.5,.5,col,finish)
      vertex([point[0],point[1],0],unit(u/w,v/d,-1),0,1,scaled(col,.71),finish)
      vertex([rim[0],rim[1],0],down,0,0,scaled(col,.28),finish)
      ids.push(id)
    }
    for(const [i,a] of ids.entries()){
      const b=ids[(i+1)%ids.length]
      quad(a,b,a+1,b+1)
      quad(a,b,a+2,b+2)
      quad(a+2,b+2,a+3,b+3)
      quad(a+1,b+1,a+3,b+3)
    }
  }
  eye(tag,-.037,.024,.011,.003,.0036,head,148,.018,.0025)
  tag.tile(-.041,0,.00371,.034,.016,scaled(cream,.51))
  tag.tile(-.041,0,.00384,.032,.014,cream)
  tag.label(String(p.mark??402),[-.041,0,.00412],up,.0084,ink,.028,{up:back,font:'regular'})
  eye(f,.012,.012,.011,.004,.0029,alloy,m,-.007,.0031)
  for(const s of both)tile(.015,.0068*s,.0031,.013,.00075,scaled(alloy,.51),m)
  label('ED',[.015,0,.00319],up,.0037,scaled(alloy,.317),.009,{up:back,font:'serif'})
  const teeth=[[.022,-.007],[.027,-.007],[.028,-.004],[.034,-.004],[.037,-.001],
    [.041,-.004],[.044,-.004],[.046,-.002],[.049,-.004],[.053,-.004],[.056,-.001],[.059,-.002]]
  let last
  for(const [x,y] of teeth){
    const z=.00239,Y=x===.059?.0012:.0044
    const a=vertex([x,y,z],up,x,.07,alloy,m)
    const b=vertex([x,Y,z],up,x,.67,alloy,m)
    const c=vertex([x,y,0],front,x,0,scaled(alloy,.69),m)
    const d=vertex([x,Y,0],back,x,1,scaled(alloy,.63),m)
    if(last){
      quad(last[0],a,last[1],b)
      quad(last[0],a,last[2],c)
      quad(last[1],b,last[3],d)
      quad(last[2],c,last[3],d)
    }
    last=[a,b,c,d]
  }
  quad(...last)
  face([.024,.0012,.00249],[.033,0,0],[0,.0013,0],up,scaled(alloy,.48),m)
  // Two turns of plated wire. The wire rises at the free sides of the
  // ring while the points at the ends descend into the holes.
  for(let i=0;i<=35;i++){
    const a=Math.PI*2*i/19,U=Math.cos(a),V=Math.sin(a)
    for(let j=0;j<4;j++){
      const c=Math.cos(j*Math.PI*.5),s=Math.sin(j*Math.PI*.5),R=.0118+.00082*c
      const id=vertex([-.007+U*R,V*R,.0022+.0029*V*V+.0021*i/35+s*.00084],
        [U*c,V*c,s],i/35,j/4,nickel,43)
      if(i){
        if(j)quad(id-5,id-4,id-1,id)
        if(j===3)quad(id-4,id-7,id,id-3)
      }
    }
  }
}

export function keyContact(f,pad){
  const gap=Math.min(.0041,pad)
  f.shade(-.037,0,0,.046,.017,gap,.447)
  f.shade(.012,0,0,.021,.017,gap,.446)
  f.shade(.041,0,0,.029,.005,gap,.413)
}

// Promotional desk set. Recess the paper date wheel below a rolled metal
// bezel. The removable pens sit in open swivelling brass ferrules.
function deskCalendar(f,r){
  const {block,tile,line,turning,label,quad}=f
  const bakelite=pick(r,[spruce,spruce,maroon,graphite])
  const rim=scaled(brass,.85+.238*r())
  block(0,0,0,.159,.098,.009,graphite,40,2)
  block(0,0,.009,.155,.095,.006,bakelite,40,1)
  for(const s of both){
    tile(0,.0448*s,.01523,.15,.00125,scaled(bakelite,.47))
    for(let i=0;i<7;i++)tile((.046+.00465*i)*s,0,.01523,.0016,.088,scaled(bakelite,.429))
  }
  turning(0,0,[[.015,.044],[.019,.0447],[.022,.0437],[.0225,.0419],[.0202,.0406]],rim,300,20)
  const ids=[]
  for(let i=0;i<20;i++){
    const t=i*Math.PI*.1,c=Math.cos(t),s=Math.sin(t)
    ids.push(print(f,'dateDial',[.041*c,.041*s,.02043],up,.5+.5*c,.5+.5*s,white,601))
  }
  for(let i=1;i<=17;i+=2)quad(ids[i],ids[0],ids[i+1],ids[i+2])
  label('16 OCT',[0,-.0027,.02109],up,.00658,cream,.029,{up:back,font:'regular'})
  for(const s of both){
    const x=.059*s,y=.024
    turning(x,y,[[.015,.01],[.018,.0106],[.022,.0069],[.036,.007],[.039,.0063],[.039,.0046],[.026,.0044]],rim,300,7)
    if(s>0&&r()<.306){
      tile(x,y,.02617,.007,.007,ink)
      continue
    }
    const a=1+r()*.471,b=.886+r()*.24
    const stem=z=>[x+(z-.036)*.071*a*s,y+(z-.036)*.105*b,z]
    line(stem(.031),stem(.134),.00486,ink,148,6)
    line(stem(.134),stem(.14),.00503,rim,300,6)
    line(stem(.14),stem(.167),.00493,ink,148,6)
    const [u,v]=stem(.167)
    line(stem(.167),stem(.169),.0046,rim,300,6)
    tile(u,v,.16925,.007,.007,rim,300)
    line([u,v-.004,.166],[u-.003*s,v-.009,.142],.00113,rim,300,4)
  }
}
