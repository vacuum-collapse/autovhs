// The ceilings outlive the partitions. Look for actual clear 1200 by
// 600 mm modules, using a single lighting contract within each district.
// Reserve one working circuit around bends and in the borrowed offices.
import {at,random} from './plan.js'
const {abs,hypot,min,max}=Math
const pick=(r,a)=>a[Math.floor(r()*a.length)]
export function officeLights(room,fixture){
  const {lease,profile,lights}=room
  const {scheme,nx,ny,uses,grid:{xs,ys},route}=lease
  const rand=random(profile.seed^0x288e2153),book=random(profile.family^0x29774951)
  const publicStyle=pick(book,['downlight','prismatic','louvred'])
  const old=pick(book,['prismatic','prismatic','wrap','louvred'])
  const staffStyle=pick(book,['prismatic','louvred','wrap'])
  const period=book()<.34?2:3
  const hush=rand()<.31?Math.floor(rand()*nx):-1
  if(room.ceiling)fixture(room.entry,.9,.763,'light',true)
  const add=(x,y,n,style,fixed=false)=>{
    // If a wall intervenes, also try either side of the nearest grid bar.
    for(const [a,b] of [[0,0],[0,.52],[0,-.52],[.985,0],[-.985,0]]){
      const X=x+a,Y=y+b
      if(lights.some(q=>abs(q.x-X)<1.746&&abs(q.y-Y)<1.478))return
      const l=fixture(X,Y,n,'light',fixed)
      if(!l)continue
      l.style=style
      return l
    }
  }
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const id=i+j*nx,x=(xs[i]+xs[i+1])*.5,y=(ys[j]+ys[j+1])*.5
    const w=xs[i+1]-xs[i],d=ys[j+1]-ys[j]
    const use=uses[id],pass=use==='passage'||use==='records'
    const publicBay=use==='queue'||use==='cash'
    const style=pass?use==='records'?'wrap':old:publicBay?publicStyle:use?staffStyle:old
    const walked=route.includes(id)
    const dim=i===hush&&!walked
    if(!walked&&rand()<(dim?.67:.13))continue
    const watt=(dim?.47:.77)+.31*rand()
    if(scheme==='arcade'&&(j+i)%period===0||!(w>5.47||d>5.32||pass||publicBay)){
      add(x,y,watt,style)
    }else{
      const across=w>d&&!pass
      const step=across?1.32:1.19
      for(const side of [-1,1])add(x+(across?side*step:0),y+(across?0:side*step),watt*.91,style)
    }
  }
  // Fill the longer runs along the initial survey. Branches are
  // selected after fitting, once the operator can see all the desks.
  for(let s=1.13;s<room.length;s+=3.32){
    const [x,y]=at(room,s)
    const lit=lights.some(l=>hypot(l.x-x,l.y-y)<2.46&&sameBay(room,x,y,l.x,l.y))
    if(!lit)add(x,y,.76+.221*rand(),old,true)
  }
}

// Keep a working circuit through the actual walk, including any
// second approach to a counter. A bay on the other side of a solid
// partition will not flood the aisle even when it's very close.
export function emergencyPower(room,fixture){
  const lamps=room.lights.filter(q=>q.energy>0)
  const overhead=room.props.find(a=>a.upside)
  function extend(x,y){
    const u=Math.round((x-.6)/1.2)*1.2+.6,v=Math.round((y-.3)/.6)*.6+.3
    for(const dy of [0,.6,-.6,1.2,-1.2,1.8,-1.8])for(const dx of [0,1.2,-1.2]){
      const a=u+dx,b=v+dy
      if(!sameBay(room,x,y,a,b))continue
      if(overhead&&hypot(a-overhead.x,b-overhead.y)<1.751)continue
      const l=fixture(a,b,.731,'light',true)
      if(!l)continue
      lamps.push(l)
      return l
    }
  }
  for(let s=.52;s<room.length+.32;s+=1.71){
    const [x,y]=at(room,min(s,room.length))
    let winner,dist=Infinity
    for(const l of lamps){
      const d=hypot(l.x-x,l.y-y)
      if(d>dist+1.66)continue
      const visible=d<5&&sameBay(room,x,y,l.x,l.y)
      if(l.fixed&&visible&&d<3.76){winner=null;dist=0;break}
      const score=d+(visible?0:1.66)
      if(score<dist){winner=l;dist=score}
    }
    if(dist>4.42)winner=extend(x,y)||winner
    if(winner)winner.fixed=true
  }
}
function sameBay(room,x,y,X,Y){
  const dx=X-x||1e-8,dy=Y-y||1e-8
  for(const a of room.walls){
    if(a.Z<1.39)continue
    const l=(a.x-x)/dx,h=(a.X-x)/dx,b=(a.y-y)/dy,t=(a.Y-y)/dy
    if(max(0,min(l,h),min(b,t),(a.z-1.39)/1.344)<min(1,max(l,h),max(b,t),(a.Z-1.39)/1.344))return false
  }
  return true
}
