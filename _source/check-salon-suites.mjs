// Sweep both hands of the floor plan at ordinary and extreme controls.
// Check the entire walkable tube, including the operator's faster line.
import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {entryDistance} from './dist/decisions.js'
import {salonPoint} from './dist/salon-grid.js'
import {suiteVolume,suitePanels} from './dist/salon-draught.js'
import {reflections} from './dist/acoustic.js'
import {mechanicalCues} from './dist/mechanics.js'
import {walkingLine} from './dist/footpath.js'
import {flightLine} from './dist/flight-path.js'

const {min,max,abs,hypot}=Math
const n=Number(process.argv[2]||840)
const ordinary={choose:'salon',id:13}
const packed={density:1,clutter:1,complexity:1,ornament:1,weirdness:1,decoherence:1}
const bare={density:0,clutter:0,complexity:0,ornament:0,weirdness:0,decoherence:0}
const seen={},count=k=>seen[k]=(seen[k]||0)+1
const gaps=new Set(),roles=new Set(),items=new Set(),visits=new Set(),layouts=new Set(),modes=new Set()
let center=Infinity,feet=Infinity,furthest=0,probes=0
const check=(condition,label,detail)=>{if(!condition)throw Error(label+' '+JSON.stringify(detail))}
const classic=plan({...ordinary,seed:2592})
assert(!classic.custom.suite)
assert.equal(classic.custom.motions.length,6)
for(const seed of [1,5,13,44,2600]){
  const old=plan({...ordinary,seed,controls:{layout:'original'}})
  assert.ok(!old.custom.suite&&old.custom.motions.length===6)
}
for(let i=0;i<n;i++){
  const seed=(i*58+1)*9379,entry=[-9,9,0,-3,3,7,-7][i%7]
  const controls={...(i%5===1?packed:i%5===3?bare:{}),drift:1}
  const spec={...ordinary,seed,entry,controls}
  const room=plan(spec),c=room.custom,s=c.suite
  if(!s){count('original');continue}
  count('suite')
  const label=seed+' at '+entry
  if(i%11===0){
    const same=plan(structuredClone(spec))
    assert.deepEqual(room.custom,same.custom)
    const bare=plan({...spec,controls:{...controls,density:0,clutter:0,rubble:0}})
    assert(!bare.custom.suite.ports.some(g=>g.kind==='breach'))
    assert.deepEqual(room.path,bare.path)
    assert.deepEqual(c.suite.itinerary,bare.custom.suite.itinerary)
  }
  check(room.depth<69&&room.length<127&&abs(room.exit)<10.3,label,[room.depth,room.length,room.exit])
  furthest=max(furthest,room.depth)
  assert.equal(entryDistance(room),c.intro)
  assert(c.intro>=.47&&c.intro<room.length-3)
  count(c.intro<s.A?'threshold':'inside')
  assert(c.motions.length===0&&!c.stops.some(a=>a.type==='enfilade'||a.type==='reprise'))
  assert(!mechanicalCues(room).some(a=>a.kind==='hinge'))
  if(!c.stops.length)count('noMark')
  if(c.landings)count(c.landings.before?'front':'rear')
  if(c.stops.some(a=>a.type==='ceiling'))count('up')
  if(c.stops.some(a=>a.type==='folio'))count('folio')
  const {itinerary,ports,rooms}=s
  assert(rooms.length>=2&&rooms.length<=6)
  assert.equal(new Set(itinerary.map(v=>v.room)).size,itinerary.length)
  assert.equal(ports.filter(g=>g.path).length,itinerary.length+1)
  visits.add(itinerary.length)
  layouts.add(itinerary.map(v=>rooms[v.room].role+':'+ports[v.to].kind+':'+ports[v.to].nx).join())
  modes.add(s.mode)
  if(s.mode==='fold'){
    assert.equal(itinerary.length,6)
    assert(ports.some(g=>g.path&&g.b!==null&&g.ny===1))
  }
  if(s.mode==='passage')assert(itinerary.filter(v=>rooms[v.room].service).length>=2)
  for(const [j,v] of itinerary.entries()){
    if(j)assert.equal(v.from,itinerary[j-1].to)
    for(const id of [v.from,v.to]){
      const g=ports[id]
      assert(g.path&&g.w>=1.82&&g.h>2.27&&!g.sill&&g.kind!=='leaves')
      assert(g.a===v.room||g.b===v.room)
    }
  }
  const appearances=ports.map(()=>0)
  for(const q of rooms){
    const f={id:13,kind:'salon',x:q.mx,y:q.my,z:1.55,yaw:0,t:i*.14}
    const height=q.h+(q.loft?.h||0)+(q.lantern?.413+.071*q.lantern.w:0)
    const air=suiteVolume(c,f)
    assert(abs(air.height-height)<.00001)
    assert(reflections(f,room).every(a=>Number.isFinite(a.delay+a.pan+a.level)))
    roles.add(q.role)
    if(q.loft)count('above')
    if(controls.density===0){
      assert(!q.items.some(a=>!['sconce','hearth'].includes(a.type)))
      assert(!q.loft?.stock&&!c.desks.length&&!c.presses.length)
    }
    for(const a of q.items)items.add(a.type)
    for(const f of q.faces){
      gaps.add(f.openings.length)
      let edge=-f.w*.5
      for(const {id,u} of f.openings){
        const g=ports[id]
        const [x,y]=salonPoint(f,u,-.14)
        check(hypot(x-g.x,y-g.y)<1e-6&&u-g.w*.5>edge+.201,label,{id,f,edge,g})
        edge=u+g.w*.5
        appearances[id]++
      }
      check(edge<=f.w*.5-.201,label,{q:q.id,f,edge})
    }
  }
  for(const g of ports){
    assert.equal(appearances[g.id],g.b==null?1:2)
    if(g.moving){assert.equal(g.kind,'leaves');assert(!g.path);count('swing')}
    if(g.kind==='breach')count('rough')
  }
  suitePanels(c,{t:i,z:1.61},(x,y,u,v)=>assert(Number.isFinite(x+y+u+v)))
  const solids=room.walls.concat(c.walkBlocks).filter(a=>a.z<1.92&&a.Z>.064)
  for(const path of [at,...(i%4?[]:[flightLine(room),walkingLine(room)])]){
    for(let d=0;d<room.length;d+=.143){
      const [x,y]=(path||at)(room,d)
      check(Number.isFinite(x+y),label,d)
      probes++
      for(const {x:a,y:b,X:r,Y:t} of solids){
        if(a>x+1||b>y+1||r<x-1||t<y-1)continue
        const gap=hypot(max(0,a-x,x-r),max(0,b-y,y-t))
        if(path===at)center=min(center,gap)
        else feet=min(feet,gap)
        check(gap>(path===at?.653:.402),label,{x,y,a,b,r,t,gap})
      }
    }
  }
}
assert(seen.suite>.73*n&&seen.original>.07*n)
assert(seen.noMark>.54*n&&seen.inside>.34*n&&seen.threshold>.11*n)
assert(['front','rear','folio','above','swing','rough','up'].every(k=>seen[k]>0))
assert.deepEqual([...gaps].sort(),[0,1,2,3,4,5])
assert.deepEqual([...visits].sort(),[2,3,4,5,6])
assert(modes.size>=7&&roles.size>=7&&items.size>=13&&layouts.size>n*.54)
const house=new Set(),floors=new Set()
let entry=0
for(let i=0;i<32;i++){
  const part={epoch:9+i,paris:true,parisKey:87383,parisIndex:i,theme:'house'}
  const room=plan({...ordinary,id:88+i,seed:913,entry,part})
  assert.equal(room.entry,entry)
  entry=room.exit
  const c=room.custom
  if(!c.suite)continue
  assert.equal(c.suite.level,i)
  house.add([c.suite.house,c.wood,c.court,c.mantel,c.palette].join())
  floors.add(c.suite.mode)
}
assert.equal(house.size,1)
assert(floors.size>4)
console.log({n,seen,modes:[...modes],distinctWalks:layouts.size,items:items.size,probes,center,feet,furthest})
