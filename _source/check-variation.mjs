// Sweep cheap floor plans first, then test actual geometry in the galleries.
import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {build} from './dist/build.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {fullLens} from './test-telephoto.mjs'
import {rays,sub,dot} from './mesh-rays.mjs'

const counts={}
function record(key,value){
  const tally=counts[key]??={}
  tally[value]=(tally[value]||0)+1
}
for(let seed=0;seed<256;seed++){
  const school={id:13,seed,choose:'school'}
  const {court}=plan(school).custom
  assert.deepEqual(plan(school).custom.court,court)
  record('shape',court.shape)
  record('route',court.route)
  record('digits',court.scoreDigits)
  if(seed<6)record('open',build(school).custom.court.openLockers)
  const hotel={id:5,seed,choose:'hotel'}
  const {suite,desk,doorA,doorB}=plan(hotel).custom
  assert.deepEqual(plan(hotel).custom.desk,desk)
  assert.equal(doorA.number,doorB.number)
  assert.equal(new Set(suite.map(p=>p.number)).size,suite.length-1)
  record('rooms',suite.length)
  record('clocks',desk.clocks)
  record('digital',desk.digit)
  record('plate',String(doorA.number).length)
}
for(const [key,n] of Object.entries({shape:5,route:3,digits:2,open:2,rooms:6,clocks:5,digital:2,plate:2}))
  assert(Object.keys(counts[key]).length>=n,'lost variety '+key)
console.log(counts)

const signs=new Set(),routes=new Set()
let walks=0,probes=0,views=0
for(const seed of [2592,845,3,7,59101,0,1,3571908897]){
  const {first,choose}=opening(new URLSearchParams({seed,start:'forks'}),{})
  // The original galleries retain their paired sign choreography.
  // Generated crossings and hybrid floors are tested in check-passages.
  const controls={layout:'original'}
  const layout=itinerary(seed,first,choose,controls),rooms=[]
  for(let id=first-1;id<=first+1;id++){
    const prev=rooms.at(-1)
    rooms.push((id===first?build:plan)({id,seed,controls,choose:layout(id),part:layout.part(id),
      entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}))
  }
  const room=rooms[1],trace=rays(room),{banks,stops}=room.custom
  routes.add(banks.map(b=>b.choice).join())
  assert(banks.every(b=>b.lanes.length>=2&&b.choice!==b.alternate))
  for(const mild of [false,true]){
    globalThis.matchMedia=()=>({matches:mild})
    let index=-1,exited=false
    const seen=new Set(),passed=new Set()
    const walk=fullLens(seed,(key,d)=>{if(key==='route'&&d.kind==='choosePath')index++},first)
    const label=seed+' reduced='+mild
    for(let i=0;i<60*200;i++){
      const f=walk.advance(1/60,rooms)
      if(f.id!==first){exited=true;break}
      const {x,y,z,yaw,pitch}=f
      for(const b of banks)if(Math.abs(y-b.a)<.05){
        const door=b.lanes[b.choice]
        assert(Math.abs(x-door.mouth)<door.port-.2,label+' wrong exit')
        passed.add(b)
      }
      if(i%18===0&&y<room.depth-.25)for(const [u,v] of [[x,y],[x-.2,y],[x+.2,y],[x,y+.2],[x,y-.2]]){
        const floor=trace([u,v,1.96],[u,v,-.04])
        assert(floor&&floor.t>.971,label+' clearance '+[u,v,floor?.m])
        probes++
      }
      if(index<0||f.action!=='choosePath'||f.speed>.015)continue
      const q=stops[index],eye=[x,y,z]
      const look=[Math.sin(yaw)*Math.cos(pitch),Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch)]
      // Read the other sign, then settle and zoom on the one we follow.
      const chosen=seen.has(2*index),key=2*index+Number(chosen)
      if(seen.has(key)||chosen&&f.zoom<1.17)continue
      const target=[chosen?q.atX:q.otherX,q.atY,q.z],d=sub(target,eye)
      if(dot(d,look)<Math.hypot(...d)*(chosen ? .978 : mild ? .92 : .964))continue
      if(trace(eye,target))continue
      seen.add(key);views++;signs.add(q.sign)
    }
    assert(exited,label+' stalled')
    assert.equal(passed.size,banks.length,label+' missed opening')
    assert.equal(seen.size,2*stops.length,label+' framed '+[...seen])
    walks++
  }
}
assert.equal(signs.size,2)
assert(routes.size>=4)
console.log({walks,probes,views,routes:routes.size})
