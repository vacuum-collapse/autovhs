// Run at the project root. With NO_MESH=1 only the graph, walking,
// settling and cue tests run. PLANS=2400 drives a longer layout sweep.
import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {lightPlan} from './dist/fittings.js'
import {itinerary} from './dist/itinerary.js'
import {opening} from './dist/opening.js'
import {readControls,classicProfile} from './dist/profile.js'
import {walker} from './test-choreography.mjs'
import {walkingLine} from './dist/footpath.js'
import {build} from './dist/build.js'
import {placeDebris} from './dist/debris.js'
import {lotIntersection} from './dist/lot-contact.js'
import {onFace} from './dist/enfilade.js'
import {apartmentHeight} from './dist/enfilade-level.js'

const {min,max,abs,hypot}=Math
const n=max(216,Number(process.env.PLANS)||288)
const clearance=([x,y],[a,b,c,h])=>hypot(max(0,a-x,x-c),max(0,b-y,y-h))
const hit=([a,b,c,h],[x,y,X,Y])=>x<c&&X>a&&y<h&&Y>b
const finite=(...a)=>a.every(Number.isFinite)
const kinds=new Set(),counts=new Set(),forms=new Set(),graphs=new Set()
let stepped=0,probes=0,rooms=0,piles=0,borrowed=0,flats=0,vertices=0,frames=0,settled=0
let stockGap=Infinity,wallGap=Infinity,doorGap=Infinity
const full=readControls(new URLSearchParams('cleanliness=0&age=1&wear=1&density=1&clutter=1&rubble=1&disorder=1&complexity=1&ornament=1&weirdness=1&drift=1'))
const settings=[{},full,{density:0,clutter:0,drift:1},{...classicProfile},{rubble:0,drift:1,material:'wood'},
  {drift:1,consistency:0,complexity:0,material:'tile',lighting:0},{drift:1,wear:0,age:0,cleanliness:1,material:'paint'}]
function start(seed,controls={}){
  const u=opening(new URLSearchParams({seed,start:'enfilade'}),{})
  const next=itinerary(seed,u.first,u.choose,controls)
  const spec=id=>({id,seed,choose:next(id),part:next.part(id),controls})
  const first=u.first
  assert.equal(next(first),'enfilade')
  return {first,spec:spec(first),prev:spec(first-1),after:spec(first+1)}
}
const solids=A=>A.rooms.flatMap(q=>q.used).filter(a=>a.type!=='clear').map(a=>a.rect)
const walls=r=>r.walls.filter(w=>w.z<2&&w.Z>.02).map(w=>[w.x,w.y,w.X,w.Y])

for(let i=0;i<n;i++){
  const seed=2391+i
  const controls=i%3===0?settings[(i/3)%settings.length]:{drift:1}
  const entry=i%7===0?0:((seed*71)%17-8)
  const spec={...start(seed,controls).spec,entry}
  const room=plan(spec),c=room.custom,A=c.apartment,L=A.links
  const name=seed+' at '+entry
  assert.equal(room.kind,'enfilade',name)
  assert(A.n>=2&&A.n<=7&&A.rooms.length>=A.n&&A.rooms.length<=min(8,A.n+(A.mode?2:1)),name)
  for(const g of A.links)if(g.branch){
    assert(g.a<A.n&&g.b>=0&&g.b<A.rooms.length,name+' unconnected side room')
    assert.equal(A.rooms[g.a].z,A.rooms[g.b].z,name+' detached floor')
    const normal=(a,b)=>abs((a.x-b.x)*g.nx+(a.y-b.y)*g.ny)
    for(const id of [g.a,g.b]){
      const f=A.rooms[id].faces.find(f=>f.gate===g.id)
      assert(f&&abs(normal(g,f)-.09)<.00001,name+' off-centre side wall')
      const [x,y]=onFace(f,f.u,-.09)
      assert(hypot(g.x-x,g.y-y)<.0001,name+' missing reveal')
    }
  }
  if(i<21){
    const alt=lightPlan(spec).room
    assert.deepEqual(alt.custom.apartment,A,name+' cueing must agree with the builder')
    assert.deepEqual(alt.custom.debris,c.debris,name+' duplicate debris plan')
    assert(alt.emitters.length>=A.n)
  }
  counts.add(A.n);forms.add(A.form);graphs.add(A.graph)
  if(A.paris)flats++
  const chain=[A.vestibules[0],...A.rooms.slice(0,A.n),A.vestibules[1]]
  const all=[...A.rooms,...A.vestibules]
  for(let k=1;k<chain.length;k++){
    const a=chain[k-1],b=chain[k]
    const g=L.find(v=>v.a===a.id&&v.b===b.id)
    assert(g&&g.sill===0&&g.width>1.61&&g.h>2.005,name+' inaccessible opening')
  }
  if(c.steps.length){
    stepped++
    assert.equal(c.steps.length,2)
    assert(apartmentHeight(room,0)===0&&abs(apartmentHeight(room,room.length))<1e-8,name+' vestibule levels')
    let end=0
    for(const step of c.steps){
      const g=L[step.gateId]
      assert.equal(g.kind,'opening')
      assert(step.count>0&&step.count<=2&&abs(step.rise)>=.136&&abs(step.rise)<=.169)
      assert(step.tread>=.284&&step.tread<=.325)
      for(const s of step.marks){assert(s>end);end=s}
      for(const [index,s] of [step.s,...step.marks].entries()){
        const [x,y]=at(room,s)
        const offset=(x-g.x)*g.nx+(y-g.y)*g.ny
        const lateral=(x-g.x)*g.ny-(y-g.y)*g.nx
        const edge=index===0?0:Math.sign(step.rise)*(.107+step.tread*(step.rise>0?step.count-index:index-1))
        assert(abs(offset-edge)<.00001&&abs(lateral)<.14,name+' stair line')
      }
      const climb=apartmentHeight(room,step.s+1)-apartmentHeight(room,step.s-1)
      assert(abs(climb-step.rise*step.count)<1e-7,name+' stair rise')
      assert(abs(g.z-abs(climb))<1e-7)
    }
    for(const q of A.rooms){
      assert(c.practicals.some(([x,y,z])=>hypot(x-q.fixture.x,y-q.fixture.y,z-q.z-q.fixture.z)<.002),name+' level light')
      for(const d of c.debris){
        const [x,y]=d.polygon[0]
        if(x>q.x0&&x<q.x1&&y>q.y0&&y<q.y1)assert.equal(d.z,q.z,name+' unsupported pile')
      }
    }
  }
  assert(c.stops.length>1&&c.stops.length<=4,name+' cue count')
  let previous=-Infinity
  for(const [index,s] of c.stops.entries()){
    assert.equal(s.slot,index)
    assert(s.s>previous+1.6&&s.s<room.length,name+' cue spacing')
    assert(finite(s.s,s.x,s.y,s.atX,s.atY,s.z),name+' target')
    const q=A.rooms[s.room]
    assert.equal(q.events[0].at,index*120)
    assert.equal(q.events[0].kind,s.type)
    assert(abs(apartmentHeight(room,s.s)-q.z)<.001,name+' level camera stop')
    assert(abs(q.events[0].z-s.z)<.001,name+' level sound')
    assert(s.z>=q.z-.01&&s.z<q.z+q.h,name+' target height')
    kinds.add(s.type);previous=s.s
    if(s.type==='flatGate')assert.equal(L[q.outgoing].slot,index)
    if(s.type==='flatRibbon'){
      assert(s.leaves.length>=2,name+' interrupted sight line')
      for(const row of s.leaves){
        const g=L[row.gateId]
        assert.equal(g.slot,index);assert.equal(g.sequence,row.sequence)
      }
    }
    if(s.type==='flatTV')assert.equal(q.tv.slot,index)
    if(s.type==='flatAlbum')assert.equal(q.print.slot,index)
    if(s.type==='flatSash')assert.equal(q.window.slot,index)
    if(s.type==='flatPile')assert(q.pile)
  }
  for(const q of A.rooms){
    rooms++
    if(q.pile)piles++
    if(q.window?.internal)borrowed++
    assert(q.x0>=-room.width&&q.x1<=room.width&&q.y0>0&&q.y1<room.depth,name+' enclosing bounds')
    assert(q.damage>=0&&q.damage<=1&&q.h>=2.28)
    if(controls.rubble===0)assert(!q.rifts.length,name+' dry wall override')
    if(controls.density===0)assert(!q.sofa&&!q.tv&&!q.table&&!q.cabinet&&!q.desk&&!q.pile,name+' empty override')
    for(const a of q.used)if(a.type!=='clear'){
      assert(!q.used.some(b=>a!==b&&hit(a.rect,b.rect)),name+' blocked '+a.type)
    }
    for(const f of q.faces){
      const cuts=[]
      if(f.gate!=null)cuts.push([f.u,L[f.gate].width])
      if(q.window?.wall===f.index&&!q.window.internal){
        const w=q.window
        cuts.push([w.u,w.width])
        for(const u of [-.5,0,.5]){
          const [x,y]=onFace(f,w.u+u*w.width,-.49)
          assert(!all.some(a=>x>a.x0&&x<a.x1&&y>a.y0&&y<a.y1),name+' bay intrudes')
        }
      }
      for(const a of q.rifts)if(a.wall===f.index)cuts.push([a.u,a.w])
      cuts.sort((a,b)=>a[0]-b[0])
      let edge=f.min??-f.w*.5
      for(const [u,w] of cuts){
        assert(u-w*.5>=edge-.0001&&u+w*.5<=(f.max??f.w*.5)+.0001,name+' overlapping plaster cuts')
        edge=u+w*.5
      }
    }
  }
  const route=walkingLine(room,c.stops.map(q=>q.s))||at
  const obstructions=solids(A),barriers=walls(room)
  for(let j=0;j<=room.length;j+=.1115){
    const p=route(room,j)
    probes++
    for(const w of barriers)wallGap=min(wallGap,clearance(p,w))
    for(const w of obstructions)stockGap=min(stockGap,clearance(p,w))
  }
  assert(wallGap>=.475&&stockGap>=.524,name+' blocked walk')
}
assert(stepped>20)
assert(graphs.size>50&&counts.size>=5&&forms.size===3&&kinds.size>=7)
assert(piles>10&&borrowed>20&&flats>20)

const takes=[2592,2595,2596,2590,2593,2599,2598,2589,2588]
for(const [i,seed] of takes.entries()){
  const controls=i===6?settings[5]:i===7?full:{}
  const {first,spec,prev,after}=start(seed,controls)
  const before=plan(prev),room=plan({...spec,entry:before.exit,last:before.kind})
  const next=plan({...after,entry:room.exit,last:room.kind}),c=room.custom,A=c.apartment
  const stack=placeDebris(room,(items,patch,site)=>{
    for(const [index,b] of items.entries()){
      assert(b.Z<=patch.height+.001&&b.z>=-.001,seed+' heap envelope')
      assert(b.bearing.length>=3,seed+' missing supports')
      assert(b.x>=site.x-.001&&b.X<=site.X+.001&&b.y>=site.y-.001&&b.Y<=site.Y+.001)
      for(let j=0;j<index;j++)assert(!lotIntersection(items[j],b),seed+' debris overlap')
    }
  })
  settled+=stack.objects
  const obstructions=solids(A),barriers=walls(room)
  const gates=A.links.filter(g=>g.kind==='pair')
  const seen=[],checked=new Set()
  const camera=walker(seed,(key,q)=>{if(key==='route')seen.push(q.kind)},first)
  let crossed=false
  for(let j=1;j<=72*115;j++){
    const frame=camera.advance(1/72,[before,room,next])
    if(frame.id!==room.id){crossed=true;break}
    frames++
    const {x,y,z,yaw,pitch,encounter}=frame
    assert(finite(x,y,z,yaw,pitch,encounter),seed+' camera')
    for(const step of c.steps){
      const d=step.s-frame.progress
      if(d<1.88&&d>.82&&pitch<-.356)checked.add(step.gateId)
    }
    if(j%5)continue
    for(const w of barriers)assert(clearance([x,y],w)>.379,seed+' wall contact')
    for(const w of obstructions)assert(clearance([x,y],w)>.483,seed+' stock contact')
    for(const g of gates){
      const along=(x-g.x)*g.nx+(y-g.y)*g.ny
      const across=(x-g.x)*g.ny-(y-g.y)*g.nx
      if(along>.159||along<-1.29||abs(across)>g.width*.5)continue
      const age=encounter-120*g.slot
      assert(age>(g.sequence?5.84:4.074),seed+' moving door contact')
      doorGap=min(doorGap,g.width*.5-abs(across)-.131)
    }
  }
  assert(crossed,seed+' continuous exit')
  assert.equal(checked.size,c.steps.length,seed+' look down before stair')
  assert.deepEqual(seen,c.stops.map(s=>s.type),seed+' missed event')
}
assert(settled>75&&doorGap>.26&&doorGap<2)
if(!process.env.NO_MESH){
  for(const [seed,controls] of [[2592,{}],[2596,{layout:'original'}],[2595,{layout:'original'}],[2599,full],[2590,{}]]){
    const {spec}=start(seed,controls),room=build(spec)
    const v=room.v,n=v.length/12
    assert(n>10000&&n<640000&&Number.isInteger(n),seed+' mesh budget')
    assert(room.i.length%3===0&&room.i.every(i=>i<n),seed+' indices')
    assert(v.every(Number.isFinite),seed+' finite geometry')
    vertices+=n
    const present=new Set()
    for(let i=6;i<v.length;i+=12)present.add(v[i])
    assert(present.has(667)&&present.has(668))
    for(const q of room.custom.apartment.rooms){
      if(!q.z)continue
      let floor=0
      for(let j=0;j<v.length;j+=12){
        if(v[j]<=q.x0+.05||v[j]>=q.x1-.05||v[j+1]<=q.y0+.05||v[j+1]>=q.y1-.05)continue
        const m=v[j+6]
        if(m===664||m===665||m===666||m===678){
          assert(abs(v[j+2]-q.z)<1e-5,seed+' raised finish')
          floor++
        }
        assert(v[j+2]>q.z-.053,seed+' prop below floor '+m+' '+v[j+2])
      }
      assert(floor>120)
    }
    if(seed===2592)assert(present.has(672))
    // The parquet stays 678. The splayed hearth now uses cut stone
    // and a separate iron casting instead of the solid stone block.
    if(seed===2596)assert(present.has(678)&&present.has(830)&&present.has(832))
    if(seed===2595)assert(present.has(670)&&present.has(671)&&present.has(674))
    global.gc?.()
  }
}
console.log({plans:n,rooms,flats,stepped,graphs:graphs.size,visits:[...counts].sort(),
  kinds:[...kinds].sort(),borrowed,piles,settled,probes,frames,vertices,stockGap,wallGap,doorGap})
