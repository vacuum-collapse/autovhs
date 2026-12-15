import {at,clamp,classicRooms,random} from './plan.js'
import {aisleClearance,surveyWalk} from './footpath.js'
const {abs,min,max,hypot,floor}=Math
const smooth=x=>(x=clamp(x,0,1),x*x*(3-2*x))
const cache=new WeakMap()

// Plan a second line over the traversable floor. A change of pace can
// take place anywhere between the ordinary and hurried lines.
function surveyFlight(room){
  const {length,kind,profile:p}=room
  const plain=classicRooms.includes(kind)||kind==='lobby'||kind==='witness'
  const chase=plain||kind==='shutter'||kind==='arcade'
  // The gym corridor has steel doors proud of the wall and some can
  // be ajar. Maintain the swept radius of the outermost leaf.
  const reserve=chase?1.944:kind==='school'?.46:kind==='cubicles'?.23:room.custom?.walkMargin??0
  if(!reserve||!p||length<4.2)return null
  const rand=random(p.seed^0x7f059bf2)
  const n=Math.ceil(length/.143),ds=length/n,rows=[],impulses=[],candidates=[]
  let from=0,to=0,start=0,end=0,sign=rand()>.5?1:-1
  const boundary=kind==='school'?1.288:chase?.487:.528
  const clearance=aisleClearance(room,reserve+(kind==='school'?.55:0),boundary)
  const targets=chase?room.walls.filter(a=>a.z<.88&&a.Z>1.49&&!a.drum&&!a.post&&max(a.X-a.x,a.Y-a.y)>1.224):[]
  for(let i=0;i<=n;i++){
    const s=i*ds,[x,y]=at(room,s)
    const [xa,ya]=at(room,s-.38),[xb,yb]=at(room,s+.38)
    const h=hypot(xb-xa,yb-ya)||1,rx=(yb-ya)/h,ry=(xa-xb)/h
    const [u,v]=at(room,s-1.6),[U,V]=at(room,s+1.6)
    let gate=smooth((hypot(U-u,V-v)/3.2-.838)/.146)
    gate*=smooth((min(s,length-s)-.76)/2.77)
    // Keep feet on the steps. Do not cut behind a swinging panel.
    if(!plain){
      const stops=room.custom.stops||[]
      for(const q of stops){
        if(q.s!=null)gate*=smooth((abs(q.s-s)-1.12)/2.24)
        if(q.x!=null&&q.y!=null)gate*=smooth((hypot(q.x-x,q.y-y)-.97)/1.69)
      }
      if(kind==='enfilade'||kind==='salon')for(const q of room.custom.steps||[])gate*=smooth((abs(q.s-s)-1.61)/1.81)
    }
    let cap=reserve*gate
    if(kind==='school'&&y>18.34&&y<39.46)cap+=.55*gate*smooth((y-18.34)/3)*smooth((39.46-y)/3)
    if(kind==='cubicles'&&room.custom.stations?.length){
      // Stay outside the pull-out chair and its work surface even
      // though neither belongs to the structural wall array.
      for(const q of room.custom.stations){
        if(abs(q.y-y)>q.size*.5+.612)continue
        const dx=(x-room.custom.center)*room.custom.sign-q.u
        cap=min(cap,max(0,abs(dx)-(dx*q.side>0?2.302:.554)))
      }
    }
    const [l,r]=clearance(x,y,rx,ry,cap)
    if(s>=end){
      from=to;sign=rand()<.86?-sign:sign
      to=sign*(.309+.612*rand())*(kind==='school'?1.103:min(1.38,reserve))
      start=end;end+=3.11+3.68*rand()
    }
    const aim=from+(to-from)*smooth((s-start)/(end-start))
    rows.push({s,x,y,rx,ry,lo:-l,hi:r,aim})
    if(!chase||gate<.48||i%2)continue
    for(const a of targets){
      // A shove needs a shoulder-height face that is still there when
      // the trailing hand leaves it. Reject thin corners and reveals.
      const vert=a.Y-a.y>a.X-a.x
      const k=vert?x:y,along=vert?y:x,low=vert?a.y:a.x,high=vert?a.Y:a.X
      const axis=vert?rx:ry,parallel=vert?ry:rx
      if(abs(axis)<.88)continue
      const face=vert?(x<a.x?a.x:a.X):(y<a.y?a.y:a.Y)
      const dir=face>k?1:-1,d=abs(face-k)
      if(d<.479||d>reserve+.503)continue
      const side=axis*dir>0?1:-1,offset=max(0,(d-.513)/abs(axis))
      if(offset>(side===1?r:l)+.035)continue
      const target=along+side*parallel*offset
      const rim=min(target-low,high-target)
      if(rim<.494)continue
      candidates.push({s,i,vert,face,low,high,side,offset,
        merit:min(1,rim*.397)+.88*rand()-.6*abs(offset-.51)+gate*.452})
    }
  }
  // Only steer into a contact we can reach without having to snap
  // sideways to clear a jamb beforehand or pull away too fast afterwards.
  const limit=ds*.42
  for(let pass=0;pass<2;pass++)for(let j=1;j<=n;j++){
    const i=pass?n-j:j,k=pass?i+1:i-1
    rows[i].lo=max(rows[k].lo-limit,rows[i].lo)
    rows[i].hi=min(rows[k].hi+limit,rows[i].hi)
  }
  let after=2.49+rand()*2.49,lastSide=0
  while(after<length-2.37){
    let choice,value=-Infinity
    for(const p of candidates){
      if(p.s<after)continue
      if(p.s>after+7.86)break
      const row=rows[p.i],gap=(p.side===1?row.hi:-row.lo)-p.offset
      if(gap<-.092)continue
      const score=p.merit+(p.side!==lastSide?.49:0)+min(.511,gap*4)
      if(score>value){choice=p;value=score}
    }
    if(!choice){after+=7.86;continue}
    const q=choice
    for(let i=max(0,q.i-39);i<=min(n,q.i+49);i++){
      const row=rows[i],d=row.s-q.s
      const cover=smooth((d+5.52)/3.45)*smooth((6.41-d)/3.74)
      // Plant the outside shoulder, then drive across the free floor.
      const target=q.side*(q.offset+.11-(q.offset+.96)*smooth((d-.113)/3.1))
      row.aim+=(target-row.aim)*cover
    }
    impulses.push(q);lastSide=q.side;after=q.s+7.83+rand()*6.97
  }
  let a=rows.map(k=>clamp(k.aim,k.lo,k.hi)),b=a.slice()
  for(let pass=0;pass<4;pass++)for(let j=1;j<=n;j++){
    const i=pass%2?n-j:j,k=pass%2?i+1:i-1
    a[i]=clamp(clamp(a[i],a[k]-limit,a[k]+limit),rows[i].lo,rows[i].hi)
  }
  for(let pass=0;pass<17;pass++){
    for(let i=1;i<n;i++)b[i]=clamp(.24*a[i-1]+.52*a[i]+.24*a[i+1],rows[i].lo,rows[i].hi)
    ;[a,b]=[b,a]
  }
  const xy=new Float32Array(2*n+2)
  for(let i=0;i<=n;i++){
    xy[2*i]=rows[i].rx*a[i]
    xy[2*i+1]=rows[i].ry*a[i]
  }
  const pushes=[]
  for(const q of impulses){
    const row=rows[q.i],x=row.x+xy[q.i*2],y=row.y+xy[q.i*2+1]
    const d=abs((q.vert?x:y)-q.face),u=q.vert?y:x
    if(d>.655||d<.469||min(u-q.low,q.high-u)<.387)continue
    const z=1.074+.312*rand()
    const rail=p.ornament>.3&&p.style>.52&&z<1.17
    const material=rail?'rail':p.material==='wood'?'wood':p.material==='tile'?'concrete':'wall'
    pushes.push({s:q.s,side:q.side,x:q.vert?q.face:x,y:q.vert?y:q.face,z,material})
  }
  return {xy,pushes}
}

// The builder can share its existing sprint survey with the live
// walker. On a seek the same calculation still works on a light plan.
export function flightLine(room){
  if(cache.has(room))return cache.get(room)
  const plan=room.routeData?room.routeData.flight:surveyFlight(room)
  if(!plan)return null
  const {xy,pushes}=plan,{length}=room,n=xy.length/2-1,ds=length/n
  function line(here,s){
    const p=at(here,s)
    if(here.id!==room.id||s<=0||s>=length)return p
    const k=min(n-1,floor(s/ds)),i=2*k,t=s/ds-k
    p[0]+=xy[i]+(xy[i+2]-xy[i])*t
    p[1]+=xy[i+1]+(xy[i+3]-xy[i+1])*t
    return p
  }
  line.pushes=pushes
  line.plan=plan
  cache.set(room,line)
  return line
}

export function routeBuffers(room){
  // The laundry changes its actual path with each visit, including
  // which side of a moving load is safe. Survey that one on entry.
  if(room.kind==='laundry')return []
  const walk=surveyWalk(room),flight=flightLine(room)?.plan
  if(!walk&&!flight)return []
  room.routeData={walk,flight}
  return [walk?.buffer,flight?.xy.buffer].filter(Boolean)
}
