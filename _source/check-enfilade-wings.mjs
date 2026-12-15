// Sweep a linked house through changing section indices, themes, entry
// offsets and tenant controls. Then test the visible triangles directly.
import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {build} from './dist/build.js'
import {sealedStair} from './dist/enfilade-flight.js'
import {walker} from './dist/walker.js'
import {obstacles} from './mesh-clearance.mjs'
import {rays} from './mesh-rays.mjs'

const {min,max,abs,hypot,sin,cos}=Math
const n=max(320,Number(process.env.PLANS)||480)
const key=742193
const dense={density:1,clutter:1,ornament:1,drift:1}
const spec=(seed,entry,controls=dense)=>({
  id:13,seed,entry,choose:'enfilade',controls,
  part:{epoch:1,theme:'house',paris:true,parisKey:key,parisIndex:1}
})
const frequent=new Set(),props=new Set(),uses=new Set(),shapes=new Set()
let gaps=0,spurs=0,returns=0,doors=0,open=0,deepest=0,twins=0,empty=0,detached=0,bent=0,staircases=0
let household,treadPoints=0
function checkFlight(q,A){
  const [x,y,X,Y]=q.flight.rect
  function inside([u,v,z],radius=0){
    assert(u-radius>x&&u+radius<X&&v-radius>y&&v+radius<Y)
    assert(z-radius>=0&&z+radius<=q.h)
    treadPoints++
  }
  const ivory=[.95,.87,.79]
  const api={
    light:()=>ivory,
    vert(p,n,m,u,v,c){
      inside(p)
      assert(Number.isFinite(c[0]+c[1]+c[2]+u+v))
      return treadPoints
    },
    tube(a,b,r){inside(a,r);inside(b,r)},
    face(){},quad(){}
  }
  sealedStair(api,q,{trim:ivory,arch:ivory,wood:ivory},A.home)
}
for(let i=0;i<n;i++){
  const input=spec(127+i%41,[-8,8,0][i%3],[dense,{},
    {complexity:1,material:'wood',density:0,clutter:0},
    {...dense,weirdness:1,decoherence:1,complexity:1,rubble:1},
    {density:.711,material:'paint',weirdness:0,decoherence:0,complexity:0}][i%5])
  input.id=13+i
  input.part={...input.part,epoch:1+i%19,parisIndex:i,theme:i%2?'house':'office'}
  const room=plan(input),c=room.custom,A=c.apartment
  assert(A.mode&&A.paris&&A.house===key&&A.level===i)
  assert.deepEqual(A.home,household??=A.home)
  assert(Number.isFinite(c.intro)&&c.intro>0&&c.intro<c.stops[0].s)
  assert(room.depth<=64&&A.n>=2&&A.n<=7&&A.rooms.length<=8)
  if(i<42){
    const repeat=plan(input)
    assert.deepEqual(repeat.custom,c)
    const changed=plan({...input,controls:{...input.controls,density:i%2?0:1,clutter:.163}})
    assert.deepEqual(room.path,changed.path)
    assert.equal(room.exit,changed.exit)
    assert.equal(room.depth,changed.depth)
  }
  deepest=max(deepest,room.depth)
  frequent.add(A.mode)
  shapes.add([A.graph,A.rooms.map(q=>q.use),A.links.map(g=>g.kind)].join('|'))
  const aliases=A.rooms.filter((q,j)=>j>0&&j<A.n&&q.cell[1]<A.rooms[j-1].cell[1])
  if(A.mode==='return')assert(aliases.length)
  if(A.skew){
    assert(A.mode==='service'&&!A.axis)
    assert(A.rooms.some(q=>!q.annex&&abs(q.mx-A.rooms[0].mx)>.48))
    bent++
  }
  if(A.quiet){
    assert(!A.links.some(g=>g.kind==='pair'))
    assert(!c.stops.some(s=>s.type==='flatGate'||s.type==='flatRibbon'))
    open++
  }
  for(const g of A.links){
    if(g.branch){
      if(g.b>=A.n)spurs++
      else if(g.kind==='opening')returns++
    }
    if(g.kind==='pair'){
      assert(g.width<2.53&&Number.isInteger(g.slot)&&g.slot<4)
      doors++
    }
    if(g.b==null||g.a<0||g.b<0)continue
    for(const j of [g.a,g.b]){
      const f=A.rooms[j].faces.find(f=>f.gate===g.id)
      assert(f&&abs(f.u)+g.width*.5<=f.w*.5-.575)
      gaps++
    }
    assert(g.width>(g.kind==='window'?1.21:1.61))
  }
  for(const q of A.rooms){
    assert(q.use&&q.paris)
    uses.add(q.use)
    for(const other of A.rooms){
      if(q===other)continue
      const x=max(q.x0-other.x1,other.x0-q.x1)
      const y=max(q.y0-other.y1,other.y0-q.y1)
      assert(max(x,y)>.17999,'overlapping tenant floors')
    }
    if(!q.density){assert(!q.stock&&!q.divider);empty++}
    if(q.flight){
      assert(q.annex&&A.links.some(g=>g.b===q.id&&g.branch&&g.kind==='opening'))
      assert(abs(q.flight.n*q.flight.rise-q.h+.024)<1e-8)
      assert(!q.stock&&!q.divider)
      checkFlight(q,A)
      staircases++
    }
    if(q.stock)props.add(q.stock.type)
    if(q.divider){
      props.add(q.divider.type)
      if(q.divider.moving)detached++
    }
    if(q.second){
      assert(q.twin&&q.second.style!=='basket')
      assert(c.practicals.some(([x,y,z])=>hypot(x-q.second.x,y-q.second.y,z-q.second.z-q.z)<.001))
      twins++
    }
    for(const a of [q.stock,q.divider])if(a){
      assert(a.h<q.h)
      assert(q.used.some(b=>b.rect===a.rect))
      const [x,y,X,Y]=a.rect
      assert(x>=q.x0-.005&&X<=q.x1+.005&&y>=q.y0-.005&&Y<=q.y1+.005)
    }
  }
}
assert(shapes.size>min(n,480)*.88&&frequent.size===7&&uses.size===9&&props.size===8)
assert(spurs>n*.4&&returns>n*.05&&twins>n*.3&&detached>n*.03&&doors>n*.11)
assert(staircases>n*.018&&bent>n*.028&&open>n*.54&&open<n*.9&&empty>n*.63)
console.log({plans:n,patterns:shapes.size,open,bent,staircases,treadPoints,doors,returns,spurs,detached,twins,empty,gaps,deepest})

let frames=0,worst=1,jolt=0,poses=0,takes=0,peak=0,floorRays=0
const filmed=new Set(),seen=new Set()
function movingLeaves(room){
  const {v,i,runs}=room
  const leaves=room.custom.apartment.rooms.map(q=>q.divider).filter(a=>a?.moving)
  for(let k=0;k<runs.length;k+=8){
    const [start,end,x,y,,dx,dy]=runs.subarray(k,k+8)
    for(let j=start;j<end;j++){
      const p=i[j]*12,kind=v[p+6]
      if(kind!==670&&kind!==671)continue
      const s=v[p+8]>96?1:-1,u=v[p+7]-6*64,d=v[p+8]-(s>0?128:0)
      const a=leaves.find(a=>abs(a.x-u)<=.59&&abs(a.y-d)<=.59)
      assert(a,'hinge reservation')
      const [l,b,r,t]=a.rect
      const X=v[p]-u,Y=v[p+1]-d
      // The damped movement always lies in this angular interval.
      for(let j=0;j<=11;j++){
        const angle=-s*(.033+j*.097)
        const U=u+X*cos(angle)-Y*sin(angle),D=d+X*sin(angle)+Y*cos(angle)
        assert(abs(U-x)<=dx&&abs(D-y)<=dy,'clipped leaf')
        assert(l<U&&U<r&&b<D&&D<t,'unreserved swing')
        poses++
      }
    }
  }
}
function inspect(seed,entry){
  const input=spec(seed,entry)
  const room=build(input),{v,i,custom:c}=room,A=c.apartment
  const vertices=v.length/12
  assert(Number.isInteger(vertices)&&vertices<640000)
  assert(i.length%3===0&&i.every(j=>j<vertices)&&v.every(Number.isFinite))
  peak=max(peak,vertices)
  assert.deepEqual(c,plan(input).custom)
  assert(!c.steps.length&&A.quiet)
  filmed.add(A.mode)
  for(const q of A.rooms){
    if(q.stock)seen.add(q.stock.type)
    if(q.divider)seen.add(q.divider.type)
  }
  movingLeaves(room)
  const cast=rays(room)
  for(const g of A.links){
    if(g.b==null||g.sill)continue
    for(const s of [-.41,0,.41]){
      const x=g.x-g.ny*s,y=g.y+g.nx*s
      const hit=cast([x,y,1.968],[x,y,-.132],15)
      assert(hit&&hit.t*2.1>1.91,'floor under '+seed+' gate '+g.id)
      assert.equal(cast([x-.36*g.nx,y-.36*g.ny,1.57],[x+.36*g.nx,y+.36*g.ny,1.57],15),undefined)
      floorRays++
    }
  }
  const distance=obstacles(room)
  const prev=plan({id:12,seed}),next=plan({id:14,seed,entry:room.exit,choose:'offices'})
  for(const flee of [false,true]){
    const sequence=flee?undefined:'full'
    const profile={...room.profile,panic:Number(flee),runAt:flee?.273:undefined}
    globalThis.matchMedia=()=>({matches:flee})
    const poses=[prev,{...room,profile},next]
    const walk=walker(seed,()=>{},13,false,undefined,sequence)
    let last,finished=false,peakSpeed=0
    for(let frame=0;frame<144*72;frame++){
      const f=walk.advance(1/72,poses)
      if(f.id!==13){finished=true;break}
      const {x,y,z,pitch,yaw}=f
      assert(Number.isFinite(x+y+z+pitch+yaw))
      if(last)jolt=max(jolt,hypot(last.x-x,last.y-y,last.z-z))
      last=f
      peakSpeed=max(peakSpeed,f.speed)
      frames++
      const {gap,closest}=distance(x,y,min(.591,worst))
      if(gap<.301)throw Error(JSON.stringify({seed,entry,t:f.t,gap,x,y,z,closest}))
      worst=min(worst,gap)
    }
    assert(finished,seed+' did not exit')
    if(flee)assert(peakSpeed>2.05)
    takes++
  }
}
if(!process.env.NO_MESH){
  // The split stairs and the double gates have their own directed
  // sweeps in check-enfilade and check-flight-clearance.
  for(const seed of [3,4,9,10,13,18,30,41,46,54,61]){
    inspect(seed,seed%2?-8:8)
    if([4,10,41,46].includes(seed))inspect(seed,seed%2?8:-8)
    global.gc?.()
  }
  delete globalThis.matchMedia
  assert(filmed.size===7&&seen.size===8&&poses>8192&&jolt<.154)
  console.log({takes,frames,props:[...seen],worst,jolt,poses,floorRays,peak})
}
