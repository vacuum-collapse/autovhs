// One fitter, one box height per household. A missing escutcheon shows
// the earlier paint line and folded fixing strap. A crowded jamb is
// skipped instead of running the plate through a moulding or a print.
import {domesticSeed,fitting} from './domestic.js'
import {nozzle} from './plumbing.js'

const {min,max,abs,hypot,sin,cos}=Math
const halves=[-1,1]
const bronze=[.426,.251,.096],metal=[.732,.721,.673],slot=[.034,.026,.021]
const cocoa=[.111,.063,.041],sable=[.048,.027,.014],ivory=[.801,.724,.572]
const tau=Math.PI*2
const tint=(c,k)=>c.map(x=>x*k)

export function switchBox(q,f,g,p){
  if(q.vestibule||!g||q.outgoing!==g.id||g.sill)return
  const family=domesticSeed(p.seed^0xbef45178)
  const roll=domesticSeed(q.seed^0x7f4a8f55)
  const catalog=family()
  const finish=q.paris?catalog<.68?'fluted':'bakelite':
    catalog<.347?'rocker':'toggle'
  const french=q.paris,cast=finish==='fluted'
  const height=french?.094:.115
  const module=french?.089:.046
  const multiplier=p.weirdness>.411&&family()<.531
  const maxCount=cast||finish==='rocker'?1:french?2:3
  const count=multiplier?min(1+Math.floor(q.id*.72),maxCount):1
  const w=(french?.095:.071)+module*(count-1)
  const z=(french?1.272:1.168)+family()*.088
  const side=family()>.527?-1:1
  const gap=(french?.236:.164)+.08*family()
  const half=.5*w
  const l=f.min??-f.w*.5,r=f.max??f.w*.5
  const missing=p.rubble>0&&q.damage>.488&&roll()<.681&&finish==='toggle'
  const angle=(roll()-.5)*(.022+q.damage*q.damage*.106)
  const reversed=multiplier&&count===maxCount&&q.id>0
  for(const sign of [side,-side]){
    const u=f.u+sign*(g.width*.5+gap+half)
    const clearance=half+(french?.143:.071)
    if(u<l+clearance||u>r-clearance)continue
    if(q.window?.wall===f.index&&abs(u-q.window.u)<q.window.width*.5+half+.496)continue
    if(q.print?.wall===f.index&&abs(u-q.print.u)<q.print.width*.5+half+.312)continue
    if(q.rifts?.some(s=>s.wall===f.index&&abs(u-s.u)<s.w*.5+clearance+.181))continue
    const x=f.x+f.ux*u,y=f.y+f.uy*u
    const blocked=q.used.some(({rect:[a,b,A,B],type})=>type!=='clear'&&
      hypot(max(0,a-x,x-A),max(0,b-y,y-B))<half+.061)
    if(blocked)continue
    return {x,y,u,z,w,height,module,count,finish,angle,missing,reversed}
  }
}

function screw(o,x,d,z,body,k,a,r=.0029){
  o.disc(x,d,z,r*1.12,k===20?tint(body,.471):slot,20,8)
  nozzle(o,x,d,z,[[r,0],[r,.0006],[r*.78,.0011],[0,.0013]],body,k,8)
  const U=.92*r*cos(a),Z=.92*r*sin(a)
  o.plane([x-U,d+.00143,z-Z-.00031],[U*2,0,Z*2],[0,0,.00062],[0,1,0],slot)
}

// Bevelled pressed plate. Recesses have their own returns, so the slim
// shadow behind a rocker moves with the angle at which it is seen.
const lip=[[0,0,.487],[0,.0016,.720],[.001,.0035,.944],
  [.0035,.0051,1],[.0061,.0058,1]]
function plate(o,w,h,d,c){
  const n=lip.length
  // Follow the small radius left where the sides of the die meet.
  const cap=o.put([0,d+.00583,0],[0,1,0],c,20,.5,.5)
  for(let i=0;i<=12;i++){
    const quadrant=Math.floor(i/3),a=quadrant*tau/4,b=a+tau/8*(i%3)
    const X=Math.sign(cos(a+.783)),Z=Math.sign(sin(a+.783))
    const cs=cos(b),sn=sin(b)
    for(let j=0;j<n;j++){
      const [inset,t,gain]=lip[j]
      const [A,B]=lip[max(0,j-1)],[C,D]=lip[min(n-1,j+1)]
      const k=1/hypot(D-B,C-A),dx=(D-B)*k,dy=(C-A)*k
      const x=X*(w*.5-inset-.0027)+cs*.0027
      const z=Z*(h*.5-inset-.0027)+sn*.0027
      const v=o.put([x,d+t,z],j===n-1?[0,1,0]:[cs*dx,dy,sn*dx],c,20,.5+x/w,.5+z/h,gain)
      if(i&&j)o.quad(v-n-1,v-n,v-1,v)
      if(i&&j===n-1)o.quad(cap,cap,v-n,v)
    }
  }
}

function paddle(o,x,d,z,w,h,depth,t,c){
  const vertices=[[-1,-1],[1,-1],[1,1],[-1,1]]
  const forward=(s,k)=>d+depth*k-.5*s*h*t*k
  for(let i=0;i<4;i++){
    const [a,b]=vertices[i],[A,B]=vertices[(i+1)%4]
    const normal=[(B-b)*.5,0,(a-A)*.5]
    for(const k of [0,1]){
      const a1=o.put([x+a*w*.5,forward(b,k),z+b*h*.5],normal,c,20,0,k,.722)
      o.put([x+A*w*.5,forward(B,k),z+B*h*.5],normal,c,20,1,k,.722)
      if(k)o.quad(a1-2,a1-1,a1,a1+1)
    }
  }
  const q=1/hypot(1,t)
  o.plane([x-.5*w,forward(-1,1),z-.5*h],[w,0,0],[0,-t*h,h],
    [0,q,q*t],c)
}

function rocker(o,body,s){
  const c=tint(body,1.08),d=.0073
  o.panel(0,d,-.033,.031,.066,slot)
  o.box(0,d+.00081,-.0317,.029,.0014,.0634,c)
  o.panel(0,d+.0018,.001,.0275,.029,tint(sable,.843))
  paddle(o,0,d+.0021,.0155,.0267,.0282,.0038,.189*s,c)
  for(const px of halves){
    const x=px*.00638
    o.panel(x+.00024,d+.0018,-.0205,.0029,.00894,tint(body,.69))
    o.panel(x,d+.0021,-.02,.00213,.008,slot)
    o.panel(x+.00087,d+.00235,-.0197,.0004,.0076,metal,43)
  }
  o.disc(0,d+.00187,-.026,.00281,slot,20,10)
  o.panel(0,d+.0021,-.028,.00562,.002,slot)
  for(const v of halves)screw(o,0,d,v*.0445,body,20,.147*v)
}

// The front of a wall toggle is a little pressed wedge. Its mounting
// moves around the central pivot. The polished corners catch the light.
function finger(o,x,d,s,body,wide=1){
  const angle=s*.474,cs=cos(angle),sn=sin(angle)
  const stations=[[0,.0063,.0045,.758],[.0036,.0051,.0044,.834],
    [.0128,.0038,.0043,1],[.0137,.0034,.0042,1.05],[.0141,.0029,.0036,1.074]]
  const n=stations.length
  const cap=o.put([x,d+.0142*cs,.0142*sn],[0,cs,sn],body)
  for(let i=0;i<=8;i++){
    const a=Math.floor(i*.5)*tau*.25
    const u=Math.sign(cos(a+.682)),v=Math.sign(sin(a+.682))
    const b=a+(i%2)*tau*.25,k=cos(b),l=sin(b)
    for(let j=0;j<n;j++){
      const [t,H,W,gain]=stations[j]
      const dx=wide*(u*(W-.00079)+.00079*k)
      const dz=wide*(v*(H-.00079)+.00079*l)
      const m=[-.026,.098,.189,.558,1.52][j]
      const N=[k*cos(m),sin(m),l*cos(m)]
      const id=o.put([x+dx,d+t*cs-dz*sn,t*sn+dz*cs],
        [N[0],N[1]*cs-N[2]*sn,N[1]*sn+N[2]*cs],body,20,k,l,gain)
      if(i&&j)o.quad(id-n-1,id-n,id-1,id)
      if(i&&j===n-1)o.quad(cap,cap,id-n,id)
    }
  }
}
function toggle(o,x,d,s,body,open=false){
  const c=tint(body,.839)
  o.panel(x,d,-.0121,.0129,.0242,slot)
  o.box(x,d+.0012,-.0114,.0112,.0023,.0228,c)
  o.panel(x,d+.0025,-.0093,.0094,.0186,slot)
  finger(o,x,d+.0038,s,body)
  for(const v of halves){
    if(open)o.disc(x,d-.0029,v*.03,.00174,slot,20,7)
    else screw(o,x,d,v*.0301,body,20,.521*sin(v+x*61),.00263)
  }
}

function tornBack(o,w,h,body){
  const card=tint(body,.713)
  o.panel(0,.0013,-h*.5,w,h,card)
  // The cut was made behind a cover. Its knife line wanders, leaving
  // a narrow jagged rim of exposed plaster at the corners.
  const key=o.put([0,.00185,0],[0,1,0],slot)
  const l=.5*w-.0131
  const path=[[-l+.004,-.043],[-l,-.039],[-l,.028],[-l-.002,.034],
    [-l+.004,.043],[-.009,.044],[.011,.043],[l-.005,.043],
    [l-.001,.041],[l,.023],[l,-.026],[l-.001,-.031],[l+.001,-.043],
    [l-.016,-.043],[l-.018,-.045],[-.01,-.043]]
  for(let i=0;i<=path.length;i++){
    const [u,z]=path[i%path.length]
    const b=o.put([u,.0019,z],[0,1,0],slot)
    o.put([u*1.043,.00151,z*1.064],[0,1,0],tint(card,.592))
    if(i){
      o.quad(key,key,b-2,b)
      o.quad(b-2,b-1,b,b+1)
    }
  }
}

function strap(o,x,s,body){
  o.box(x,.002,-.044,.027,.0026,.088,metal,43)
  for(const v of halves){
    const z=.0404*v
    o.box(x,.0025,z-.0051,.033,.0028,.0102,metal,43)
    for(const u of halves)o.disc(x+.0128*u,.0041,z,.00155,sable,20,7)
    screw(o,x,.0043,z,metal,43,v*.904+x*42)
  }
  o.box(x,.0036,-.021,.021,.0043,.042,sable)
  o.panel(x,.00593,-.016,.016,.032,metal,43)
  toggle(o,x,.0066,s,body,true)
}


// The pressed rose is spun around the spindle, then crimped. The
// brass flutes twist toward the throat. Their normals follow both the
// depth of the crimp and the slope of the dome.
const spun=[
  [.036,0,0],[.036,.0032,.0002],[.032,.0058,.0012],
  [.027,.0101,.0024],[.017,.0143,.0018],[.013,.0146,.0003],
  [.012,.017,0],[.007,.019,0],[.007,.0167,0]
]
function rose(o,d,s){
  const n=51,N=spun.length
  for(let i=0;i<=n;i++){
    const a=tau*i/n,cs=cos(a),sn=sin(a)
    for(let j=0;j<N;j++){
      const [r,t,amp]=spun[j]
      const b=17*a+.609*j
      const [x,y,f]=spun[max(0,j-1)],[X,Y,F]=spun[min(N-1,j+1)]
      const dr=x-X,dt=Y-y+F*cos(b+.609)-f*cos(b-.609)
      const du=17*amp*dr*sin(b)/r
      const k=1/hypot(dr,dt,du)
      const normal=[(cs*dt-sn*du)*k,dr*k,(sn*dt+cs*du)*k]
      const gain=.828+amp*78*cos(b)+normal[2]*.201
      const v=o.put([cs*r,d+t+amp*cos(b),sn*r],normal,bronze,31,i/n,j/(N-1),gain)
      if(i&&j)o.quad(v-N-1,v-N,v-1,v)
    }
  }
  nozzle(o,0,d+.014,0,[[.006,0],[.005,.005],[.0036,.013],[.0038,.019],
    [.0065,.024],[.0062,.028],[.004,.031],[0,.032]],bronze,31,11,s*.498)
}

function die(o,x,d,s){
  const ring=[[-.032,-.032],[0,-.041],[.032,-.032],[.034,0],
    [.032,.032],[0,.041],[-.032,.032],[-.034,0]]
  const levels=[[1,0],[1,.009],[.943,.012],[.882,.014],[.84,.016],[.104,.016]]
  const n=levels.length
  for(let i=0;i<=ring.length;i++){
    const [u,z]=ring[i%ring.length],l=hypot(u,z)
    for(let j=0;j<n;j++){
      const [r,t]=levels[j]
      const [a,b]=levels[max(0,j-1)],[A,B]=levels[min(n-1,j+1)]
      const edge=(B-b)/l,q=1/hypot(B-b,(a-A)*l)
      const v=o.put([x+u*r,d+t,z*r],[q*u*edge,q*(a-A)*l,q*z*edge],
        j===2?bronze:cocoa,j===2?31:20,i/ring.length,j/(n-1))
      if(i&&j)o.quad(v-n-1,v-n,v-1,v)
    }
  }
  o.panel(x,d+.0164,-.014,.012,.028,slot)
  finger(o,x,d+.018,s,tint(ivory,.694),1.167)
  for(const a of halves)screw(o,x+.024*a,d+.0164,0,bronze,31,.418*a)
}

export function lightSwitch(api,q,f,g,p){
  const site=switchBox(q,f,g,p)
  if(!site)return
  const {x,y,z,angle,w,height:h,module,count,finish,missing,reversed}=site
  const o=fitting(api,x,y,f.nx,f.ny,z,angle)
  const signal=reversed?-1:1
  const body=tint(ivory,1-.207*q.damage-.163*p.age)
  const shade=[.179,.122,.084]
  o.panel(0,.00045,-h*.5-.0014,w-.0008,h+.0009,shade)
  if(q.paris){
    o.box(0,.0056,-h*.5,w,.01,h,finish==='bakelite'?body:sable,668)
    o.frame(0,.01,-h*.5,w,h,[[0,0],[.0021,.003],[.004,.003],[.006,0]],cocoa,668)
    if(finish==='fluted'){
      for(const s of halves)screw(o,.039*s,.0114,-.039*s,bronze,31,.225*s)
      rose(o,.011,signal)
    }else{
      for(let i=0;i<count;i++)die(o,module*(i-(count-1)*.5),.011,signal)
    }
  }else if(missing){
    tornBack(o,w,h,body)
    for(let i=0;i<count;i++)strap(o,module*(i-(count-1)*.5),signal,body)
  }else{
    plate(o,w,h,.0013,body)
    if(finish==='rocker')rocker(o,body,signal)
    else for(let i=0;i<count;i++)
      toggle(o,module*(i-(count-1)*.5),.00738,signal,body)
  }
}

