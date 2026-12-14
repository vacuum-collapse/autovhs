// Test the segment to a point of interest against the actual partitions.
// Rays at shoulder height can see through a reception hatch.
import {at} from './plan.js'
const wrap=n=>Math.atan2(Math.sin(n),Math.cos(n))
export function reach(room,x,y,theta,z=1.48,limit=17){
  const u=Math.sin(theta),v=Math.cos(theta)
  const ix=1/(u||1e-8),iy=1/(v||1e-8)
  for(const a of room.walls){
    if(z<a.z||z>a.Z)continue
    let x0=(a.x-x)*ix,x1=(a.X-x)*ix,y0=(a.y-y)*iy,y1=(a.Y-y)*iy
    const start=Math.max(Math.min(x0,x1),Math.min(y0,y1),0)
    if(start<limit&&Math.min(Math.max(x0,x1),Math.max(y0,y1))>start)limit=start
  }
  return limit
}
export function targets(room,x,y,heading,want=0,behind=false,seen=null){
  let rank=-1,target=null,choice
  const inspect=(p,weight,height,span,margin=.13)=>{
    const dx=p.x-x,dy=p.y-y,d=Math.hypot(dx,dy)
    const a=wrap(Math.atan2(dx,dy)-heading)
    if(d<1.6||d>15.5||Math.abs(a)>(behind?3.13:1.55)||seen?.has(p)||d>reach(room,x,y,heading+a)+margin)return
    if(behind&&Math.abs(a)<.61)return
    const val=weight+(want&&Math.sign(a)===Math.sign(want)?1:0)-Math.abs(a)*.62-d*.083+(behind?Math.abs(a)*1.32:0)
    if(val>rank){rank=val;target={x:p.x,y:p.y,z:height,span,aim:d,source:p}}
  }
  for(const p of room.props)inspect(p,p.type==='chair'?4.68:5.82,p.upside?2.16:p.type==='chair'?.63:p.type==='monitor'?1.18:1.1,p.type==='door'?2:1.2,.22)
  if(room.cable?.stand){const p=room.cable;inspect({x:p.X,y:p.Y},4.33,1.35,1.32)}
  for(const p of room.looks)inspect(p,2.88,1.23,1.9)
  for(const p of room.lights)if(p.type==='hole')inspect(p,3.8,2.55,1.34)
  for(let i=-16;i<=16;i++){
    const a=i*.189
    if(!behind&&Math.abs(a)>1.3||behind&&Math.abs(a)<.8)continue
    const theta=heading+a,L=reach(room,x,y,theta),w=Math.min(reach(room,x,y,theta-.085),reach(room,x,y,theta+.085))
    if(L<3.7||w<2.8)continue
    const val=Math.min(L,12)*.17+Math.min(w,8)*.16+(Math.sign(a)===Math.sign(want)?.85:0)+(behind?Math.abs(a)*.53:Math.min(.62,Math.abs(a)))
    if(val>rank){
      rank=val;target={x:x+Math.sin(theta)*(L-.6),y:y+Math.cos(theta)*(L-.6),z:1.45,span:3.47,aim:L,opening:true}
    }
  }
  return target
}
// A small 0/1 programme, solved exactly on a shortlist. A sightline can
// claim one piece, two overlapping footprints cannot both win, and the
// sum of the variables cannot exceed the furnishing budget. Bound a
// subtree by filling its remaining slots without considering conflicts.
export function packSites(sites,target){
  const sorted=sites.slice().sort((a,b)=>b.value-a.value)
  let edges=0,best=0,set=0
  const exclude=sorted.map((a,i)=>{
    let mask=1<<i
    for(let j=i+1;j<sorted.length;j++){
      const b=sorted[j]
      if(a.bin===b.bin||Math.hypot(a.x-b.x,a.y-b.y)<2.13){
        mask|=1<<j;edges++
      }
    }
    return mask
  })
  function visit(available,left,value,bits){
    if(value>best){best=value;set=bits}
    if(!available||!left)return
    let ceiling=value
    for(let free=available,n=left;free&&n;n--,free&=free-1)
      ceiling+=Math.max(0,sorted[31-Math.clz32(free&-free)].value)
    if(ceiling<=best)return
    const flag=available&-available,i=31-Math.clz32(flag)
    visit(available&~exclude[i],left-1,value+sorted[i].value,bits|flag)
    visit(available^flag,left,value,bits)
  }
  visit((1<<sorted.length)-1,target,0,0)
  return {chosen:sorted.filter((p,i)=>set&(1<<i)),edges,best}
}
function clearance(x,y,a,b){
  const u=b.x-a.x,v=b.y-a.y
  const t=Math.max(0,Math.min(1,((x-a.x)*u+(y-a.y)*v)/(u*u+v*v||1)))
  return Math.hypot(x-a.x-t*u,y-a.y-t*v)
}
export function arrange(room,r){
  const {depth,path,length,kind,walls,props,cable,profile:p}=room
  if(!room.id||kind==='witness')return []
  const target=Math.min(8,Math.max(0,Math.round(p.density*(5+length/14))-Math.floor(props.length*.28)))
  const invert=!room.ceiling&&target>0&&p.decoherence>.62&&r()<(p.decoherence-.62)/.38
  const bins=Array.from({length:10},()=>[])
  // Test visibility from an actual stop, not the closest point on an
  // infinite centre line. Keep even the swept volume of open doors clear.
  for(let k=0;k<200&&target;k++){
    const bin=k%bins.length,s=2.1+(bin+r())*(length-6.2)/bins.length
    const [a,b]=at(room,s),[A,B]=at(room,s+.43),sign=r()<.5?1:-1
    const angle=.49+r()*.84,heading=Math.atan2(A-a,B-b)+sign*angle
    const radius=2.32+r()*2.13,x=a+Math.sin(heading)*radius,y=b+Math.cos(heading)*radius
    if(y<1.46||y>depth-1.6||Math.abs(x)>10.98||reach(room,a,b,heading,1.31)<radius+.63)continue
    if(walls.some(q=>Math.hypot(Math.max(q.x-x,0,x-q.X),Math.max(q.y-y,0,y-q.Y))<.97))continue
    if(props.some(q=>Math.hypot(q.x-x,q.y-y)<2.09))continue
    if(cable){
      const end=t=>({x:cable.x+cable.u*t,y:cable.y+cable.v*t})
      if(Math.hypot(x-cable.X,y-cable.Y)<1.86||clearance(x,y,end(-cable.left),end(cable.right))<1.14)continue
    }
    if(path.some((q,i)=>i&&clearance(x,y,path[i-1],q)<1.63))continue
    const high=invert&&angle<1.16&&s>3.1&&(!cable||Math.abs(s-cable.s)>3.8)
      &&!room.lights.some(q=>Math.hypot(Math.max(0,Math.abs(q.x-x)-.65),Math.max(0,Math.abs(q.y-y)-.34))<.94)
      &&[1.65,2.1,2.47].every(z=>[-.125,0,.125].every(h=>reach(room,a,b,heading+h,z)>radius+.18))
    const value=100+Math.round(9*r()+7*(1.34-angle)+5*(1-Math.abs(3-radius)))+(high?23:0)
    bins[bin].push({x,y,heading,s,sign,bin,high,value})
  }
  const sites=bins.flatMap(row=>row.sort((a,b)=>b.value-a.value).slice(0,2))
  const {chosen,edges}=packSites(sites,target)
  room.packing={target,selected:chosen.length,candidates:sites.length,conflicts:edges}
  const local={
    school:['lockers','chair','desk','cart'],hotel:['sideboard','phone','cart','monitor'],
    house:['sideboard','fan','monitor','chair'],dispatch:['boxes','files','dolly','desk'],
    service:['dolly','cart','fan','boxes'],office:['desk','copier','files','boxes','monitor','phone','fan','cart']
  }
  const other=['lockers','sideboard','dolly'].filter(t=>!local[p.theme].includes(t))
  const pick=list=>list[Math.floor(r()*list.length)]
  // Avoid staring through a second cabinet on the same line of sight.
  return chosen.map(q=>{
    const {x,y,s,sign,heading}=q
    const [a,b]=at(room,s)
    const upside=q.high&&!room.inversion&&![...props,...chosen].some(t=>t!==q&&clearance(t.x,t.y,{x:a,y:b},q)<.93)
    let type=pick(r()<p.mixedness**1.49?other:local[p.theme])
    if(upside){
      type=pick(['chair','desk','files','boxes'])
      room.inversion={type:'ceiling',s,sign,atX:x,atY:y,z:type==='files'?1.91:2.23}
    }
    const turn=(r()-.5)*(.08+.52*p.weirdness)
    return {type,x,y,a:Math.round(heading*2/Math.PI)*Math.PI/2+turn,upside:!!upside,placed:true}
  })
}
