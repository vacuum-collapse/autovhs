// Softwood laths stand clear of the scratch coat where the gypsum
// keys have failed. We use 39 mm laths on 406 mm centres and let real
// space, including splits at their ends, show between the boards.
import {fitting,domesticSeed} from './domestic.js'
import {clothGrid} from './seatwork.js'

const {cos,sin,abs,min,max,hypot,floor,round}=Math
const plaster=[.742,.659,.489],lime=[.792,.751,.622],umber=[.314,.222,.117]
const crack=[.108,.071,.044],board=[.357,.23,.143],iron=[.105,.074,.05]
const front=[0,1,0],Z=[0,0,1]
const tint=(c,g)=>c.map(x=>x*g)
const tau=2*Math.PI
const pitch=.051
const unit=(x,y,z)=>{const a=hypot(x,y,z);return [x/a,y/a,z/a]}

function fracture(o,r,x,z,dx,dz,breadth=.0023,branch=true){
  const n=10+floor(r()*8)
  const t=r()*tau
  const side=(a,k)=>{
    const nx=a[0]-k[0],ny=a[1]-k[1]
    return unit(-ny,nx,.00001)
  }
  let prev
  for(let i=0;i<=n;i++){
    const u=i/n,h=sin(Math.PI*u)
    const v=.063*h*(sin(7*u+t)+.43*sin(19*u+t)+1.08*(r()-.5))
    const b=[x+u*dx-v*dz,z+u*dz+v*dx]
    const normal=prev?side(b,prev):unit(-dz,dx,.00001)
    const w=breadth*(.51+r())*(1.-u*.87)
    for(const k of [-.9,.8,1.66]){
      const [a,c]=b
      const color=k>1?lime:crack
      const id=o.put([a+normal[0]*w*k,.0017,c+normal[1]*w*k],front,color,669)
      if(i&&k>0)o.quad(id-4,id-3,id-1,id)
    }
    prev=b
    if(i===5&&branch&&r()>.41)
      fracture(o,r,...b,(dx-dz)*.34,(dx+dz)*.34,breadth*.647,false)
  }
}

function laths(api,f,a){
  const {w,h,u,z}=a
  const r=domesticSeed(a.seed^0x2baad7f)
  // The receiving plane is inside a light-blocking wall proxy. Pull
  // direct samples forward to just outside the original finish.
  const source={...api,light:(x,y,z,n)=>api.light(x+f.nx*.119,y+f.ny*.119,z,n)}
  const o=fitting(source,f.x,f.y,f.nx,f.ny)
  const l=u-w*.5,b=z-h*.5
  const studs=[u-.406,u,u+.406].filter(x=>x>l+.021&&x<l+w-.021)
  o.panel(u,-.087,b,w,h,[.058,.039,.025],669,.794)
  for(const x of studs){
    o.box(x,-.063,b,.046,.039,h,umber,668,0,.941)
    o.panel(x+.014,-.042,b,.007,h,board,668)
  }
  const impact=.25+.49*r(),radius=.078+.129*r(),edge=.327+.341*r()
  const exposed=r()>.428
  const first=b+.008
  for(let j=0,k=first;k<b+h-.011;j++,k+=pitch){
    const t=.037+.007*r()
    const m=(k-b)/h
    const omit=exposed&&abs(m-impact)<radius&&r()>.137
    const hinge=u+w*(edge-.5)
    const gap=omit?.084+.379*r():0
    const c=tint(board,.679+.56*r())
    const strips=omit?[[l,hinge-gap*.56,1],[hinge+gap*.44,l+w,-1]]:[[l,l+w,0]]
    for(const [x,X,s] of strips){
      if(X-x<.018)continue
      const d=-.031+.004*(r()-.5)
      const width=X-x,center=(x+X)*.5
      o.box(center,d,k,width,.019,t,c,676)
      if(s){
        const tip=s>0?X:x
        const reach=.017+.042*r()
        for(let i=0;i<4;i++){
          const length=reach*(.293+.639*r())
          const zz=k+t*.25*i
          const v=o.put([tip,d+.0096,zz],front,c,676)
          o.put([tip+s*length,d+.011+length*r()*.394,zz+.004],front,board,676)
          o.put([tip,d+.0096,zz+.25*t],front,c,676)
          o.quad(v,v+1,v+2,v+2)
        }
      }
      o.plane([x,d+.012,k+t],[width,0,0],[0,-.013,.002],Z,plaster,669,.827)
      if(r()>.582){
        const x0=x+width*.057,w0=width*(.353+.518*r())
        o.panel(x0+w0*.5,d+.0104,k+.001,w0,.0036,iron,676)
      }
      for(const pin of studs)if(pin>x+.017&&pin<X-.017&&r()>.273){
        const v=pin+.012*(r()-.5)
        o.disc(v,d+.0117,k+t*(.4+.25*r()),.0041,iron,669,6)
      }
    }
  }
}

export function loss(api,o,f,a,damage,color,kind){
  const r=domesticSeed(a.seed),{u,z,w,h}=a
  const cx=u+w*(r()-.5)*.117,cz=z+h*(r()-.5)*.148
  laths(api,f,a)
  const n=108,phase=r()*tau,theta=r()*tau
  const corner=2.76+4.31*r()
  const tear=[phase,theta].map(t=>[t,.162+.378*r()])
  // The harshest break tends to follow an existing horizontal joint.
  // Lower lobes detach first; small keys are left in the white rim.
  const rim=[]
  for(let i=0;i<n;i++){
    const t=i*tau/n,c=cos(t),s=sin(t),q=max(abs(c),abs(s))
    const x=u+c*.5*w/q,y=z+s*.5*h/q
    const X=x-cx,H=y-cz,L=hypot(X,H)
    const cover=(abs(c)**corner+abs(s)**corner)**(-1/corner)*q
    const wobble=.084*sin(3*t+phase)+.061*sin(2*t+theta)+.053*sin(5*t-theta)
    const base=cover*(.418+.359*damage+wobble)
    const top=abs(s)>.627,grain=top?H:X
    const g=top?cz-(z-h*.5)-.007:cx-u
    const R=base+(.003+.011*r())/L
    const snap=round((R*grain+g)/pitch)*pitch
    const shift=(snap-g)/grain-R
    const D=max(.338,min(.831,R+shift*(top?.917:.32)))
    const rip=(.011+.023*r()+.034*max(0,sin(3*t+phase)))/L
    const dust=(.005+.012*r())/L
    const paper=min(.978,D+rip+dust)
    const lift=max(0,...tear.map(([p,width])=>
      (1-max(0,min(1,(1-cos(t-p))/width**2)))**2))
    const curl=lift*(.017+.019*r())
    const point=(k,d,N,col,m,g=1)=>o.put([cx+X*k,d,cz+H*k],N,col,m,cx+X*k,damage,g)
    const normal=unit(-c,.14,-s)
    rim.push([
      point(1,0,front,color,kind),
      point(paper,0,front,color,kind),
      point(paper+.0001,.00023,front,plaster,669,.937),
      point(D+dust,.0015,front,lime,669,.879),
      point(D,.001,unit(-c,.48,-s),plaster,669,.933),
      point(D,-.015,normal,umber,669,.867),
      point(D-.016,-.024,normal,board,669,.72),
      point(paper,.00086,front,color,kind),
      point(paper-(.0012+curl*.74)/L,.0011+curl,unit(-c*curl*45,1,-s*curl*45),color,kind)
    ])
    if(i%11===3&&r()>.187){
      const near=D+dust
      const dx=X*near,dy=H*near,k=.32+.517*r()
      fracture(o,r,cx+dx,cz+dy,(X-dx)*k,(H-dy)*k,.0028)
    }
  }
  for(let i=0;i<n;i++){
    const a=rim[i],b=rim[(i+1)%n]
    for(const j of [0,2,3,4,5,7])o.quad(a[j],b[j],a[j+1],b[j+1])
  }
}


// Lift an actual width of paper, keeping the adhered edge flat. Two
// different curling radii separate the outer print from the torn lining.
export function peeled(o,a,damage,color,kind){
  const r=domesticSeed(a.seed^0x738fc5b)
  const {u,z,w,h}=a,b=z-h*.5
  const side=r()<.5?1:-1,start=u-side*w*.5
  const phase=r()*tau
  const rose=.228+.45*r(),loose=.436+.473*r()
  const strips=14,rows=28
  o.panel(u,-.0011,b,w,h,tint(plaster,.938),669)
  fracture(o,r,u,b+.015,w*.231,h*.895,.0026,true)
  fracture(o,r,u-.168*w,b+h*.957,-w*.186,-h*.679,.00184,true)
  function curl(i,j){
    const t=j/rows,s=i/strips
    const fade=Math.pow(sin(Math.PI*t),.613)
    const slip=.092*fade*sin(t*9.13+phase)
    const flutter=sin(t*11.517+phase)*.0117*fade
    const weak=1-loose*Math.exp(-((t-rose)**2)*14.78)
    const end=1-fade*Math.max(.003,.037+slip+.33*(1-weak))
    const q=s*end
    const looseWidth=Math.min(.167*w+.042,.19)*fade
    const length=q*w
    const begin=w*end-looseWidth
    const peel=Math.max(0,length-begin)
    const turns=(.77+1.79*(1-weak))*fade
    const radius=looseWidth/(turns+.0001)
    const x=length-peel+radius*sin(peel/(radius+.00001))
    const lift=radius*(1-cos(peel/(radius+.00001)))
    const crumple=.0086*(sin(28*q+9*t+phase)+.61*sin(39*q+5*t))
    const separation=Math.max(0,fade*(.003+.026*sin(Math.PI*s)**2+crumple+flutter))
    const d=.0007+Math.min(.198,lift+separation)
    const Z=b+h*t+fade*s*s*(.012*sin(q*5.31+t*3.1)+.003*cos(q*19.684))
    return [[start+side*x,d,Z],start+side*length,damage,1-.112*fade]
  }
  clothGrid(o,strips,rows,curl,color,kind,-side)
  for(let j=0;j<=rows;j++){
    const [p,x,y]=curl(strips,j)
    const k=o.put(p,front,lime,669)
    o.put([p[0]+side*.0027,p[1]-.0019,p[2]],front,plaster,669)
    if(j)o.quad(k-2,k-1,k,k+1)
  }
}

