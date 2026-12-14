// The survey line supplies progress, turns and cue distances. The walker
// chooses a separate line through the available floor on each approach.
// Solve for the whole section at once. A desk around a bend can make
// the operator change sides several paces before reaching it.
import {at,classicRooms,clamp,random} from './plan.js'
const {abs,floor,hypot,max,min}=Math
const ease=t=>(t=clamp(t,0,1),t*t*(3-2*t))
const widths={chair:.42,desk:.953,cart:.571,monitor:.582,files:.65,
  copier:.91,fan:.41,lockers:.843,boxes:.83,dolly:.716,sideboard:.99,door:1.04}

export function lateralRoom(room,x,y,rx,ry,limit,r=.514){
  if(!(limit>0))return 0
  const u=rx||1e-10,v=ry||1e-10
  const walls=room.custom?.walkBlocks
  for(let i=0,end=room.walls.length+(walls?.length||0);i<end;i++){
    const a=i<room.walls.length?room.walls[i]:walls[i-room.walls.length]
    if(a.z>1.92||a.Z<.056)continue
    const x0=(a.x-r-x)/u,x1=(a.X+r-x)/u,y0=(a.y-r-y)/v,y1=(a.Y+r-y)/v
    const start=max(min(x0,x1),min(y0,y1),0)
    if(start<limit&&min(max(x0,x1),max(y0,y1))>start)limit=start
  }
  for(const p of room.props){
    if(p.upside)continue
    const a=p.x-x,b=p.y-y,c=a*rx+b*ry,q=a*ry-b*rx
    const radius=(p.radius??widths[p.type]??.736)+.426
    if(abs(q)>=radius||c+radius<0)continue
    const h=Math.sqrt(radius*radius-q*q)
    if(c+h>=0)limit=min(limit,max(0,c-h))
  }
  return limit
}

// Lateral acceleration is bounded over distance, not time. Pauses,
// manual looks and a retreat will therefore stay on the same footpath.
export function walkingLine(room,marks=[],mild=false){
  const {profile,custom,length}=room
  const allowance=custom?.walkMargin??(classicRooms.includes(room.kind)?1.06:0)
  const control=profile?.drift??.8
  if(!allowance||!control||length<3.51)return null
  const r=random(profile.seed^0xb2c403af)
  const count=Math.ceil(length/.194),ds=length/count
  const safe=[0,length,...marks]
  for(const q of [room.cable,room.inversion,room.branch,room.roomOdd])if(q?.s!=null)safe.push(q.s)
  let side=r()>.5?1:-1
  const target=()=>{
    if(r()<.638)side=-side
    return side*(.261+.837*r())
  }
  let from=target(),to=target(),start=-1.173,end=3.12+5.293*r()
  const rows=[]
  let a=new Float64Array(count+1),b=new Float64Array(count+1)
  for(let i=0;i<=count;i++){
    const s=i*ds,[x,y]=at(room,s)
    if(s>end){
      start=end;end+=4.65+7.13*r();from=to;to=target()
    }
    const [xa,ya]=at(room,s-.38),[xb,yb]=at(room,s+.38)
    const len=hypot(xb-xa,yb-ya)||1,rx=(yb-ya)/len,ry=(xa-xb)/len
    const [a0,b0]=at(room,s-1.42),[a1,b1]=at(room,s+1.42)
    // Inside a sharp turn there is very little space to cut the corner.
    let gate=ease((hypot(a1-a0,b1-b0)/2.84-.841)/.154)
    for(const mark of safe)gate*=ease((abs(s-mark)-.764)/2.21)
    const cap=allowance*gate*control*(mild?.69:1)
    const l=lateralRoom(room,x,y,-rx,-ry,cap),h=lateralRoom(room,x,y,rx,ry,cap)
    const desired=from+(to-from)*ease((s-start)/(end-start))
    // A close wall or loaded cabinet leaves more room on the other
    // side. This changes the line without starting a separate event.
    const want=desired*cap+.29*(h-l)
    a[i]=clamp(want,-l,h)
    rows.push({rx,ry,lo:-l,hi:h})
  }
  // Two-sided rate limit, followed by short diffusion steps respecting
  // hard clearances. Adjacent steps cannot jump from edge to edge.
  const maxStep=ds*(mild?.178:.256)
  for(let pass=0;pass<2;pass++){
    for(let k=1;k<=count;k++){
      const i=pass?count-k:k,j=i+(pass?1:-1)
      a[i]=clamp(clamp(a[i],a[j]-maxStep,a[j]+maxStep),rows[i].lo,rows[i].hi)
    }
  }
  for(let pass=0;pass<15;pass++){
    for(let i=1;i<count;i++){
      const {lo,hi}=rows[i]
      b[i]=clamp(.24*a[i-1]+.52*a[i]+.24*a[i+1],lo,hi)
    }
    const old=b;b=a;a=old
  }
  const xy=new Float32Array(2*rows.length)
  for(let i=0;i<=count;i++){
    xy[i*2]=a[i]*rows[i].rx;xy[i*2+1]=a[i]*rows[i].ry
  }
  return (roomHere,s)=>{
    const p=at(roomHere,s)
    if(roomHere.id!==room.id||s<=0||s>=length)return p
    const u=s/ds,i=min(count-1,floor(u)),k=i*2,t=u-i
    p[0]+=xy[k]+(xy[k+2]-xy[k])*t
    p[1]+=xy[k+1]+(xy[k+3]-xy[k+1])*t
    return p
  }
}
