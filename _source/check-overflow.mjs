import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {walkingLine} from './dist/footpath.js'
import {decisions} from './dist/decisions.js'
import {walker} from './test-choreography.mjs'
import {lightPlan} from './dist/fittings.js'
import {build} from './dist/build.js'
import {lotStable,lotIntersection} from './dist/lot-contact.js'
import {settleBay} from './dist/lot-arrange.js'
import {collectLots} from './dist/lot-view.js'
import {lensPlanes} from './dist/frustum.js'
import {lotBuffers} from './dist/lot-stream.js'
const {abs,min,max,round,hypot}=Math
const routes=new Set(),lots=new Set(),types=new Set()
const runs=Number(process.argv[2]||180)
let meters=0,gap=Infinity,short=Infinity,long=0,poses=0,tipped=0,upended=0,above=0,samples=0
for(let seed=0;seed<runs;seed++){
  const a=plan({id:13,seed,choose:'overflow',entry:(seed%13)-6,controls:{drift:1}})
  const c=a.custom,moved=walkingLine(a,decisions(a,()=>{},false).marks)
  routes.add(c.crossings.join(','))
  lots.add(c.lot);meters+=a.length
  short=min(short,a.length);long=max(long,a.length)
  assert.equal(2*c.half,2424)
  assert.deepEqual(c.stops.map(q=>q.type),['contents','lotNumber','clearance'])
  for(let s=0;s<a.length;s+=.053){
    const [x,y]=moved(a,s),u=c.sign*(x-c.cx)
    if(y<6.2||y>47.8)continue
    // Clearance measured to the most extreme allowed corner of every
    // bay, including the small rotation applied to the whole load.
    const d=hypot(max(.705-abs(u-6*round(u/6)),0),max(1.143-abs(y-6*round(y/6)),0))
    gap=min(gap,d);samples++
    assert(d>.509,JSON.stringify({seed,u,y,d,s}))
  }
}
assert(lots.size>=2&&routes.size>=12)
const p={density:1,disorder:.94,clutter:.88,drift:1}
for(let i=0;i<36;i++){
  const seed=417+i*3667
  const pile=settleBay(seed,p,{hero:i%9===0})
  if(i%9===0){
    assert(pile.some(q=>q.glow))
    assert(pile[0].ticket&&pile[1].slip)
    assert.equal(pile[1].z,pile[0].Z)
  }
  assert(lotStable(pile))
  for(const [j,b] of pile.entries()){
    assert(b.Z<=4.32&&b.z>=-1e-6&&b.bearing.length>=3)
    assert(b.load>=b.item.mass)
    if(!b.level)tipped++
    if(b.axes[2][2]<.01)upended++
    if(b.z>.19)above++
    types.add(b.item.id)
    poses++
    for(let n=0;n<j;n++)assert(!lotIntersection(pile[n],b))
  }
}
assert(tipped>1&&poses>965&&above>149&&upended>52&&types.size>=27)
console.log({meters,routes:routes.size,lots:[...lots],short,long,gap,samples,poses,tipped,upended,above,models:types.size})
for(const seed of [4,2592,417]){
  const controls=seed===4?{density:0,clutter:0}:seed===2592?{}:p
  const spec={id:13,seed,choose:'overflow',controls}
  const room=seed===417?build({...spec,trace:true}):lightPlan(spec).room
  const prev=plan({id:12,seed,choose:'offices',controls})
  const next=plan({id:14,seed,choose:'gallery',entry:room.exit,controls})
  const events=new Map()
  let now=0
  const w=walker(seed,(type,p)=>{if(type==='route')events.set(p.kind,now)},13)
  let t=0,last,peak=0
  const seen=new Set()
  for(let i=0;i<72*312;i++){
    now=(i+1)/72
    const f=w.advance(1/72,[prev,room,next])
    if(f.id===14){t=f.t;break}
    if(f.action)seen.add(f.action)
    assert(Number.isFinite(f.x+f.y+f.z+f.yaw+f.pitch+f.zoom))
    if(last)peak=max(peak,hypot(last.x-f.x,last.y-f.y))
    last=f
  }
  assert(t>60&&peak<.153,JSON.stringify({seed,t,peak}))
  for(const {type} of room.custom.stops)assert(seen.has(type)&&events.has(type),type)
  console.log({seed,t,events:[...events],peak})
  if(!room.lots)continue
  const {count,groups,vertices,indices}=room.lots
  const stock=room.custom.stocktake
  assert(stock.repeated===2&&stock.near>150&&stock.distant>1500)
  assert(vertices.every(Number.isFinite)&&indices.every(i=>i<vertices.length/12))
  assert(groups.every(g=>g.poses.length%28===0&&g.poses.every(Number.isFinite)))
  const planes=lensPlanes([1,0,0],[0,-1,0],[0,0,1],1.22,1.52)
  const temp=new Float32Array(count*28)
  let triangles=0
  const {batches,floats}=collectLots(groups,temp,[3,12,1.62],0,planes,1)
  assert(floats>0&&floats<temp.length)
  let head=0
  for(const [offset,n,size,base] of batches){
    assert.equal(base,head)
    head+=size*112
    assert(offset%4===0&&offset+4*n<=indices.byteLength&&n%3===0)
    triangles+=n*size/3
  }
  assert.equal(head,4*floats)
  const buffers=lotBuffers(room.lots)
  const copy=structuredClone(room.lots,{transfer:buffers})
  assert.equal(copy.count,count)
  assert(buffers.every(b=>b.byteLength===0))
  console.log({stock,count,visible:floats/28,triangles,draws:batches.length})
}
