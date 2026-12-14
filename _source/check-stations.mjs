// Validate both the footprint promised to the lease and the actual
// chairs, casters and cords inside it. Check route clearance against the
// operator, including sidesteps, instead of just a plan centreline.
import assert from 'node:assert/strict'
import {plan,classicRooms,at} from './dist/plan.js'
import {walkingLine} from './dist/footpath.js'
import {flightLine} from './dist/flight-path.js'
import {placeDebris} from './dist/debris.js'
import {lotBasis} from './dist/lot-basis.js'
import {lotModel} from './dist/lot-kit.js'
import {recordsPlan} from './dist/records.js'
import {walker} from './dist/walker.js'
import {opening} from './dist/opening.js'
import {sectionSpec} from './dist/cue.js'
import {itinerary} from './dist/itinerary.js'
const {plus,rotate}=lotBasis
const {max,min,hypot}=Math
const n=+(process.argv[2]||32)
const gap=(x,y,b)=>hypot(max(b.x-x,x-b.X,0),max(b.y-y,y-b.Y,0))
const overlap=(a,b)=>a.x<b.X&&a.X>b.x&&a.y<b.Y&&a.Y>b.y
const quiet=()=>{}
function checkRoom(room,station){
  const boxes=[],items=[]
  const clip=placeDebris(room,quiet,o=>{
    boxes.push(o.box)
    for(const v of o.seats)items.push([v.item.id,v.origin,v.axes,v.color,v.id,v.shade])
    station?.(o)
  })
  assert.equal(clip.furnishings,items.length)
  return {boxes,items}
}
const sizes=new Set(),roles={},kinds={}
let areas=0,objects=0,departments=0,screenCount=0,closest=99,points=0,shots=0,actor=99,vertices=0
for(const choose of classicRooms)for(let seed=0;seed<n;seed++){
  const controls={layout:'linked',density:1,clutter:seed%3===0?0:1,disorder:seed%2,
    drift:1,complexity:seed%4<1?0:1,consistency:seed%5===3?0:1}
  const spec={id:13,seed,choose,entry:(seed%5-2)*1.944,controls}
  const a=plan(spec)
  const tag=choose+' '+seed
  const files=recordsPlan(a).map(f=>f.area)
  const {boxes,items}=checkRoom(a,o=>{
    const b=o.box
    assert(!a.walls.some(p=>p.z<1.53&&p.Z>.006&&overlap(p,b)),tag+' wall')
    assert(!files.some(p=>overlap(p,b)),tag+' files')
    for(const seat of o.seats){
      const {item,axes,origin}=seat
      if(controls.clutter===0)assert(!['multi-line','personal-effects','china-cup','in-tray'].includes(item.id))
      if(seed>2)continue
      const {vertices:v}=lotModel(item,0)
      for(let j=0;j<v.length;j+=12){
        const [x,y,z]=plus(origin,rotate(axes,[v[j],v[j+1],v[j+2]]))
        if(z<-.0015||z>1.55||gap(x,y,b)>.001){
          assert.fail(JSON.stringify({tag,item:item.id,b,x,y,z}))
        }
        vertices++
      }
    }
    for(const face of o.screens){
      assert.equal(face.points.length,4)
      for(const [x,y,z] of face.points)assert(gap(x,y,b)<.001&&z>0&&z<1.5)
      screenCount++
    }
    roles[o.purpose]=(roles[o.purpose]||0)+1
    kinds[o.kind]=(kinds[o.kind]||0)+1
  })
  if(seed<=3){
    assert.deepEqual(checkRoom(plan(spec)).items,items)
    assert.equal(checkRoom(plan({...spec,controls:{...controls,classic:true}})).items.length,0)
    assert.equal(checkRoom(plan({...spec,controls:{...controls,density:0}})).items.length,0)
    assert.equal(checkRoom(plan({...spec,controls:{...controls,layout:'original'}})).items.length,0)
  }
  assert(items.length<=230,tag)
  areas++
  departments+=boxes.length;objects+=items.length;sizes.add(items.length)
  for(const [i,b] of boxes.entries())assert(!boxes.slice(0,i).some(c=>overlap(c,b)),tag+' double lease')
  for(const path of [walkingLine(a)||at,flightLine(a)||at]){
    for(let s=.021;s<a.length;s+=.089){
      const [x,y]=path(a,s)
      for(const b of boxes){
        if(x<b.x-.8||x>b.X+.8||y<b.y-.8||y>b.Y+.8)continue
        const d=gap(x,y,b)
        assert(d>.344,tag+' shoulder at '+s+' '+d)
        closest=min(closest,d)
      }
      points++
    }
  }
}
console.log({areas,objects,departments,screenCount,closest,points,vertices,sizes:sizes.size,roles,kinds})
assert.equal(Object.keys(roles).length,6)
assert(objects>areas*32&&screenCount>areas*.4)
for(const choose of ['reception','offices','columns','switchback','blind'])for(const seed of [0,4,13,35,2592]){
  for(const panic of [0,1]){
    const controls={layout:'linked',density:1,disorder:1,clutter:1,drift:1,panic}
    const {first}=opening(new URLSearchParams({start:choose,seed}),{})
    const tape=itinerary(seed,first,choose,controls)
    const rooms=[]
    while(!rooms.length||rooms.at(-1).id<first+1){
      rooms.push(plan(sectionSpec(rooms.at(-1),first,tape,seed,controls)))
    }
    const a=rooms[1]
    assert.equal(a.kind,choose)
    const {boxes}=checkRoom(a)
    const walk=walker(seed,quiet,first)
    let f
    for(let i=0;i<241*72;i++){
      f=walk.advance(1/72,rooms)
      if(f.id>first)break
      for(const b of boxes){
        if(f.x<b.x-.8||f.x>b.X+.8||f.y<b.y-.8||f.y>b.Y+.8)continue
        const d=gap(f.x,f.y,b)
        actor=min(actor,d)
        if(d<.294)assert.fail(JSON.stringify({choose,seed,panic,t:f.t,d,b,x:f.x,y:f.y}))
      }
      shots++
    }
    assert.equal(f.id,first+1)
  }
}
console.log({shots,actor})
