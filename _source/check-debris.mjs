import assert from 'node:assert/strict'
import {plan,classicRooms} from './dist/plan.js'
import {debrisLots} from './dist/debris-kit.js'
import {lotModel} from './dist/lot-kit.js'
import {lotStable,lotIntersection} from './dist/lot-contact.js'
import {placeDebris} from './dist/debris.js'
import {lotRect} from './dist/lot-fit.js'
import {build} from './dist/build.js'
import {readControls} from './dist/profile.js'
import {walkingLine} from './dist/footpath.js'
for(const item of debrisLots)for(const lod of [0,1,2]){
  const {vertices:v,indices}=lotModel(item,lod)
  assert(indices.length>0&&v.every(Number.isFinite),item.id)
  assert(indices.every(i=>i<v.length/12))
  const [w,d,h]=item.size
  for(let i=0;i<v.length;i+=12){
    assert(Math.abs(v[i])<w*.5+.002&&Math.abs(v[i+1])<d*.5+.002&&
      v[i+2]>=-.001&&v[i+2]<h+.0011,JSON.stringify({item:item.id,x:v[i],y:v[i+1],z:v[i+2]}))
  }
}
const controls=readControls(new URLSearchParams('density=1&wear=1&rubble=1&clutter=.94&disorder=.91&drift=1&cleanliness=.02'))
let populated=0,items=0,failures=0,clear=99,rooms=0,stacked=0
const types=new Set()
for(let seed=0;seed<8;seed++)for(const choose of classicRooms){
  const spec={id:13,seed,choose,controls}
  const room=plan(spec)
  const route=walkingLine(room)
  const digest=[]
  const report=placeDebris(room,(stack,p,site)=>{
    assert(lotStable(stack))
    for(const [j,b] of stack.entries()){
      types.add(b.item.kind)
      digest.push([b.item.id,b.origin,b.axes])
      for(const a of stack.slice(0,j))assert(!lotIntersection(a,b))
      assert(b.Z<=p.height+.0001)
      for(let s=0;s<room.length;s+=.082){
        const [x,y]=route(room,s)
        const d=Math.hypot(Math.max(b.x-x,x-b.X,0),Math.max(b.y-y,y-b.Y,0))
        clear=Math.min(clear,d)
        assert(d>.351,JSON.stringify({seed,choose,d,s,x,y}))
      }
    }
  })
  if(!seed){
    const repeat=[]
    placeDebris(plan(spec),stack=>{for(const b of stack)repeat.push([b.item.id,b.origin,b.axes])})
    assert.deepEqual(digest,repeat)
  }
  const intact=placeDebris(plan({...spec,controls:{...controls,rubble:0}}))
  assert.equal(intact.fragments,0)
  const pristine=placeDebris(plan({...spec,controls:{...controls,rubble:0,clutter:0}}))
  assert.equal(pristine.objects,0)
  assert.equal(placeDebris(plan({...spec,controls:{...controls,classic:true}})).objects,0)
  if(report.objects)populated++
  if(!report.objects&&room.spills?.length)failures++
  items+=report.objects;stacked+=report.stories;rooms++
}
assert(items>300&&populated>rooms*.5)
console.log({populated,rooms,items,stacked,clear,emptySpills:failures,types:[...types]})
for(const kind of ['living','school','service','office','hotel','records','kitchen','mall','pool']){
  const a=plan({id:13,seed:2592,choose:'columns',controls})
  a.walls=[];a.props=[];a.cable=null;a.spills=null
  const sample={seed:451,kind,amount:1,pile:true,height:2.4,damage:.9,polygon:lotRect(17,12,3.8,3.9)}
  a.custom={debris:[sample]}
  const report=placeDebris(a,stack=>assert(lotStable(stack)))
  assert(report.objects>8,JSON.stringify({kind,report}))
}
const a=build({id:13,seed:0,choose:'offices',controls,compact:true})
assert(a.lots.count&&a.lots.count===a.salvage.objects+a.salvage.furnishings)
console.log({merged:a.lots.count,models:a.lots.groups.length,printed:a.lots.printed})
