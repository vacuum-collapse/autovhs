// Some of the doors are not on the same datum. A short stair, the
// lights on the raised deck, the cut for its casing and the operator's
// footfalls all follow this one set of nosing positions in metres.
import {domesticSeed,fitting} from './domestic.js'

const {min,max,abs,hypot}=Math
function along(route,g,inset=0){
  let distance=Infinity,t=0
  for(let i=1;i<route.path.length;i++){
    const a=route.path[i-1],b=route.path[i],d=b.s-a.s
    const from=(a.x-g.x)*g.nx+(a.y-g.y)*g.ny-inset
    const to=(b.x-g.x)*g.nx+(b.y-g.y)*g.ny-inset
    if(from<0||to>0||from===to)continue
    const u=from/(from-to)
    const x=a.x+(b.x-a.x)*u,y=a.y+(b.y-a.y)*u
    const test=(x-g.x)**2+(y-g.y)**2
    if(test<distance){t=a.s+u*d;distance=test}
  }
  return t
}

function raisedBay(A,p,r){
  const {n,rooms,links}=A
  // The door sequence needs an unbroken horizon. A borrowed window
  // can look across a corner, but stays at one height on both sides.
  if(p.classic||p.complexity<.214||A.axis||n<3||r()>.059+p.complexity*.483+.314*p.weirdness)return
  const options=[]
  const crossing=links.filter(g=>g.kind==='window'||g.branch)
  for(let lo=0;lo<=n-1;lo++)for(let hi=lo;hi<=min(n-1,lo+2);hi++){
    if(lo===0&&hi===n-1)continue
    const a=links[rooms[lo].incoming],b=links[rooms[hi].outgoing]
    if(a.kind!=='opening'||b.kind!=='opening')continue
    const inside=i=>i>=lo&&i<=hi
    if(crossing.some(g=>g.b<n&&inside(g.a)!==inside(g.b)))continue
    const low=[lo?rooms[lo-1]:A.vestibules[0],hi<n-1?rooms[hi+1]:A.vestibules[1]]
    const spare=min(...low.map(q=>q.h-(q.paris?.307:.149)-2.025))
    if(spare<.14)continue
    const count=spare>=.274?2:1
    const rise=min(.137+.029*r(),spare/count)
    const tread=.284+.041*r()
    const weight=.71*(lo!==0)+.76*(hi<n-1)+.26*(hi>lo)+.393*(count===2)+r()
    options.push({lo,hi,low,count,rise,tread,weight})
  }
  options.sort((a,b)=>b.weight-a.weight)
  return options[0]
}

export function assignLevels(custom,p,route){
  const A=custom.apartment,{links,rooms,n}=A
  const steps=custom.steps=[]
  for(const g of links)g.z=0
  const candidate=raisedBay(A,p,domesticSeed(A.seed^0x3eaf17d9))
  if(!candidate)return
  const {lo,hi,low,count,rise,tread}=candidate
  const height=count*rise
  for(let i=lo;i<=hi;i++)rooms[i].z=height
  for(const g of links)if((g.kind==='window'||g.branch)&&g.b>=n)rooms[g.b].z=rooms[g.a].z
  const at=i=>i<0?A.vestibules[-1-i]:rooms[i]
  for(const g of links){
    if(g.b===null)continue
    const a=at(g.a),b=at(g.b)
    g.z=max(a.z,b.z)
    if(a.z===b.z)continue
    const sign=a.z<b.z?1:-1
    const lower=low[sign>0?0:1]
    const f=lower.faces.find(f=>f.gate===g.id)
    f.rise=height
    g.h=min(g.h,lower.h-height-(lower.paris?.307:.149))
    if(g.arch)g.arch=min(g.arch,g.h-2.084)
    const s=along(route,g)
    const marks=Array.from({length:count},(_,i)=>
      along(route,g,sign*(.107+tread*(sign>0?count-1-i:i))))
    // Give the operator a view of the first nosing before climbing.
    if(g.a===-1&&A.mode)custom.intro=min(custom.intro,max(.34,s-2.214))
    const edge={x:g.x,y:g.y,s,gateId:g.id,count,rise:rise*sign,tread,marks}
    g.step=steps.length
    steps.push(edge)
  }
  // Furniture is authored in each chamber's own coordinate system.
  // Transfer independent light, contact, sound and camera records to
  // the joined plan once, before the worker emits a single vertex.
  for(const q of rooms){
    if(!q.z)continue
    const contains=(x,y)=>x>=q.x0-.001&&x<=q.x1+.001&&y>=q.y0-.001&&y<=q.y1+.001
    for(const light of custom.practicals)if(contains(...light))light[2]+=height
    for(const o of custom.occluders)if(contains(o[0].x,o[0].y)){
      o[3]+=height;o[4]+=height
    }
    for(const m of custom.mirrors)if(m.region===q.region)m.point[2]+=height
    for(const patch of custom.debris)if(contains(...patch.polygon[0]))patch.z=height
    for(const event of q.events)event.z+=height
    for(const cue of custom.stops)if(cue.room===q.id){
      cue.z+=height
      if(cue.leaves)for(const leaf of cue.leaves)leaf.z+=height
    }
    for(const g of A.glances)if(contains(g.x,g.y))g.z+=height
  }
}

// Transfer the weight over the ball of the foot before committing it
// to the step. The two eased lifts overlap slightly, as the leg carries
// the body between the treads without stopping at each nosing.
export function apartmentHeight(room,s){
  let h=0
  for(const step of room.custom.steps||[]){
    for(const t of step.marks){
      const u=min(1,max(0,(s-t+.257+step.rise*.4)/.514))
      h+=step.rise*u*u*(3-2*u)
    }
  }
  return h
}

// Reframe before lifting the foot. A near vertical look once both feet
// are on the step is too late to judge the riser through the viewfinder.
export function checkTread(room,s,x,y){
  const ease=t=>(t=min(1,max(0,t)),t*t*(3-2*t))
  for(const step of room.custom.steps){
    const d=step.s-s
    if(d>2.897||d<=.027)continue
    const down=step.rise<0,g=step.gateId==null?step:room.custom.apartment.links[step.gateId]
    const fraction=step.count>1?1:.881
    const weight=ease((2.897-d)/1.283)*ease((d-.027)/(down?1.024:1.324))
    return {weight,angle:Math.atan2(g.x-.482*g.nx-x,g.y-.482*g.ny-y),
      tilt:-(down?.781:.661)*fraction*(1-.097*ease(d-1.228))}
  }
}

// The shared furniture and upholstery helpers use local floor Z.
// The pivot ordinates of the slats and landscape print travel too.
export function raised(api,dz){
  if(!dz)return api
  const up=([x,y,z])=>[x,y,z+dz]
  return {...api,
    vert:(p,n,m,u,v,l)=>api.vert(up(p),n,m,u,m===672||m===673?v+dz:v,l),
    light:(x,y,z,...args)=>api.light(x,y,z+dz,...args),
    rounded:(c,h,r,pos,dir,m,paint)=>api.rounded(c,h,r,p=>up(pos(p)),dir,m,paint),
    tube:(p,q,...rest)=>api.tube(up(p),up(q),...rest),
    face:(p,...rest)=>api.face(up(p),...rest),
    box:(x,y,z,X,Y,Z,...rest)=>api.box(x,y,z+dz,X,Y,Z+dz,...rest),
    letter:(s,p,...rest)=>api.letter(s,up(p),...rest)
  }
}

const dark=[.077,.056,.031],brass=[.512,.289,.081],nail=[.284,.141,.032]
const tint=(rgb,gain)=>rgb.map(k=>k*gain)

// Rounded beading, the fine shadow line under the lip and an overhang.
// The limestone version has a slight curve at the lower tread, following
// the old fan-shaped stairs used at the entrances to the Paris rooms.
function nose(o,b,d,z,w,bow,col,kind){
  const edge=[[-.023,-.038],[-.008,-.036],[-.006,-.03],[.002,-.029],
    [.008,-.025],[.012,-.018],[.012,-.009],[.008,-.004],[0,0],[b-d,0]]
  const n=18,L=edge.length
  for(let i=0;i<=n;i++){
    const t=2*i/n-1,u=w*t*.5,v=(1-t*t)*bow
    for(let j=0;j<L;j++){
      const lo=edge[max(0,j-1)],hi=edge[min(j+1,L-1)]
      const [x,y]=edge[j]
      const a=hi[1]-lo[1],h=lo[0]-hi[0],k=4*bow*t/w*a
      const len=hypot(k,a,h)
      const normal=[k/len,a/len,h/len]
      const gain=.819+.177*normal[2]+.057*(1-t*t)
      const p=[u,j===L-1?b:d+x+v,z+y]
      const key=o.put(p,normal,col,kind,u,y,gain)
      if(i&&j)o.quad(key-L-1,key-L,key-1,key)
    }
  }
}

export function threshold(api,g,step,c){
  const sign=Math.sign(step.rise),rise=abs(step.rise)
  const o=fitting(api,g.x,g.y,g.nx*sign,g.ny*sign)
  const w=g.width-.004
  const stone=g.paris
  const color=stone?[.549,.509,.421]:tint(c.wood,1.091)
  const kind=stone?679:668
  const face=stone?tint(color,.773):tint(c.arch,.728)
  const tail=-.09
  o.contact(0,.103+step.tread*(step.count-1),.0004,w+.047,.028,.054,.624)
  for(let j=0;j<step.count;j++){
    const z=j*rise,h=z+rise,last=j===step.count-1
    const front=.107+(step.count-j-1)*step.tread
    const depth=front-.013-tail
    const back=last?tail:front-step.tread-.015
    const bow=stone&&!last?.031:.003
    o.box(0,tail+.5*depth,z,w-.027,depth,rise-.023,face,kind)
    o.panel(0,front-.012,z+rise-.063,w-.023,.019,tint(face,.713),kind)
    const high=last?h-.0005:h
    nose(o,back,front,high,w,bow,color,kind)
    for(const s of [-1,1]){
      const x=s*(w*.5-.021)
      o.box(x,tail+depth*.5,z,.042,depth,rise-.001,color,kind,.004)
      o.box(x,front-.036,h-.049,.056,.077,.046,color,kind,.006)
      if(!last)o.box(x,front-.184,h-.004,.051,.23,.008,tint(color,.823),kind,.003)
    }
    if(!stone&&!last){
      // A brass edge protector, two rubber ribs and slotted screws.
      o.box(0,front-.029,h+.00027,w-.153,.048,.0021,brass,31)
      for(const d of [.017,.032])o.box(0,front-d,h+.0024,w-.251,.0056,.0012,dark,263)
      const holes=max(4,Math.round((w-.194)/.392))
      for(let i=0;i<=holes;i++){
        const x=(i/holes-.5)*(w-.194)
        o.bar([x,front-.024,h+.0024],[x,front-.024,h+.0031],.0042,nail,31,9)
        o.box(x,front-.024,h+.003,.0056,.001,.00062,dark,263)
      }
    }
  }
}

