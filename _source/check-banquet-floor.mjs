// Alternate hotel gardens, assembly halls and their unscheduled service.
// Run with node check-banquet-floor.mjs from the source directory.
import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {build} from './dist/build.js'
import {decisions,entryDistance} from './dist/decisions.js'
import {walkingLine} from './dist/footpath.js'
import {flightLine} from './dist/flight-path.js'
import {walker} from './dist/walker.js'
import {backgroundScene,advanceBackground,backgroundState} from './dist/background.js'
import {obstacles} from './mesh-clearance.mjs'
import {location} from './test-opening.mjs'

const {min,max,abs,hypot}=Math
const rich={density:1,complexity:1,clutter:1,disorder:1,drift:1,weirdness:1,decoherence:1,ornament:1}
const bare=Object.fromEntries(Object.keys(rich).map(k=>[k,0]))
const gardens=new Set(),stages=new Set(),scenes=new Set(),anomalies=new Set(),courses=new Set()
const approach=new Set(),movement=new Set(),sideAisles=new Set()
let plans=0,probes=0,frames=0,runs=0,gap=Infinity,peak=0

function schedule(room){
  const c=room.custom,{trigger,kind,sign,x,y}=c.background
  const scene=backgroundScene(room,[])
  assert.equal(scene.kind,kind)
  assert(trigger>0&&trigger<room.length)
  assert.equal(c.chair?'chairFeet':c.programme?'pageTurn':'chainSet',kind)
  const [u,v]=at(room,trigger)
  assert(v<y-2.71,'late background movement')
  if(c.programme){
    assert(c.functionRoom.island)
    assert.equal(c.programme.x*c.sign,x)
    assert.equal(sign,c.functionRoom.path*c.sign)
    assert.equal(c.programme.y,y)
  }
  let calls=0
  for(const s of [trigger-.11,trigger,trigger+.72]){
    advanceBackground(scene,room,u,v,s,21+s-trigger,event=>{
      assert.equal(event,'route')
      calls++
    })
    if(s<trigger)assert.equal(backgroundState(scene,21),undefined)
  }
  assert.equal(calls,1)
  const state=backgroundState(scene,22.94,64.8)
  assert.deepEqual(state.slice(0,3),[x,y+64.8,sign])
  assert(abs(state[3]-1.94)<1e-10)
  scenes.add(kind)
}

for(let seed=0;seed<300;seed++){
  const entry=[-8.73,7.99,0,4.812,-2.16][seed%5],controls=[rich,bare,{}][seed%3]
  const spec={choose:'banquet',seed,id:5+seed%11,entry,controls}
  const room=plan(spec),c=room.custom,again=plan(spec)
  plans++
  assert.deepEqual(c,again.custom)
  assert.deepEqual(room.path,again.path)
  gardens.add(c.name)
  if(!c.tiers){
    assert.equal(c.name,'octagon')
    assert(!c.anomaly&&!c.background&&!c.approach)
    continue
  }
  assert(abs(c.opening-c.entryU)>2.94)
  assert(abs(c.port)+1.733<3.78)
  if(c.intro){
    assert.equal(entryDistance(room),c.intro)
    assert(c.intro>.48&&c.intro<1.26)
    approach.add(c.approach.kind)
  }else approach.add('door')
  stages.add(c.functionRoom.stage)
  courses.add([c.approach.dir,Math.sign(c.courseRoute.buffet[0][0]),
    Math.sign(c.port),c.functionRoom.path].join('/'))
  // Every window has a nonzero number of panes. Check that the entire
  // radial roof is wound consistently, including the two recessed bays.
  assert.equal(c.planes.filter(q=>q.kind==='window').length,c.outer.length-2)
  for(let i=0;i<c.outer.length;i++){
    const [x,y]=c.outer[i],[X,Y]=c.outer[(i+1)%c.outer.length]
    assert(x*(Y-17.4)-X*(y-17.4)>0)
    assert(hypot(X-x,Y-y)>1.11)
  }
  if(c.sideAisle){
    sideAisles.add(c.name)
    const {x,y}=c.sideAisle
    assert(c.courseRoute.buffet.some(([u,v])=>x===u&&y===v))
    assert(x<c.wings[0].x-.81&&y>c.wings[0].Y+1&&y<c.wings[1].y-1)
  }
  if(c.wings)for(const s of [-1,1]){
    const [a,b]=c.wings.filter(q=>q.x*s>0)
    assert(b.y-a.Y>2)
  }
  for(const s of [-1,1]){
    let prev=0
    for(const {x,edge} of c.tiers[s]){
      assert(x>prev+1.414&&x+1.49<edge)
      prev=edge
    }
  }
  if(c.anomaly){
    assert.notEqual(controls,bare)
    anomalies.add(c.anomaly.kind)
  }
  if(c.background)schedule(room)
  const hand=c.sign
  for(let d=.084;d<room.length-.09;d+=.177){
    const [x,y]=at(room,d)
    if(abs(y-6.313)<.139)assert(abs(hand*x-c.opening)<.93)
    if(abs(y-28.454)<.139)assert(abs(hand*x-c.port)<1.296)
    if(abs(y-21.6)<.786)assert(hand*x<1.356,'service trolley')
    for(const b of c.walkBlocks){
      const dx=max(b.x-x,0,x-b.X),dy=max(b.y-y,0,y-b.Y)
      if(dx<.357&&dy<.357)assert(dx*dx+dy*dy>.357**2,'reserved fixture')
    }
  }
}
assert.equal(gardens.size,5)
assert.equal(stages.size,4)
assert.equal(sideAisles.size,2)
assert.equal(scenes.size,3)
assert.equal(anomalies.size,2)
assert.equal(approach.size,3)
assert.equal(courses.size,16)
for(const [seed,controls] of [[2592,{}],[13,{layout:'original'}]]){
  assert.equal(location('banquet',seed,controls).room.custom.name,'octagon')
}

// The stock suite in check-banquet.mjs verifies every hinge and the open
// partition. Here hold the other equipment at its greatest projection
// into the passage while exercising both the planner and the live camera.
function prepared(room){
  const {v,i,opaque,runs,custom:c}=room
  const travel={983:[1.59,1.76,1.57],986:[.042,.061,.979],987:[.579,.023,.013]}
  assert(v.every(Number.isFinite))
  for(let k=0;k<runs.length;k+=8)for(let j=runs[k];j<runs[k+1];j++){
    const p=12*i[j],m=v[p+6]
    if(!travel[m])continue
    movement.add(m)
    for(let a=0;a<3;a++)assert(abs(v[p+a]-runs[k+2+a])+travel[m][a]<runs[k+5+a]+.0001)
  }
  for(let k=0;k<i.length;k+=3){
    const p=12*i[k],m=v[p+6]
    if(v[i[k+1]*12+6]!==m||v[i[k+2]*12+6]!==m)assert.fail('split triangle')
    if(m===983){
      assert(k<opaque)
      assert(abs(v[p]-v[p+7]-c.programme.x*c.sign)<.0001)
      assert(abs(v[p+1]-v[p+8]-c.programme.y)<.0001)
      assert(abs(v[p+2]-c.programme.z)<.003)
    }
    if(m===986)assert.equal(k<opaque,v[p+7]!==285)
    if(m===987)assert.equal(k<opaque,v[p+7]>=0)
  }
  for(let p=0;p<v.length;p+=12){
    const m=v[p+6]
    if(m===289)v[p+6]=15 // ignore these moving leaves in the static test
    if(m===290||m===291)v[p]-=4.74*c.sign
    if(m===986)v[p+2]-=abs(v[p+8])
    if(m===987)v[p]-=.584*Math.sign(v[p])
  }
  return obstacles(room,.072,1.925)
}

for(const seed of [0,1,4,5,6,7,8,10,13,18,28]){
  const controls={panic:1,runAt:0,drift:1,...(seed%2===0?rich:{})}
  const {spec,room,rooms,first}=location('banquet',seed,controls)
  const built=build({...spec,trace:false,compact:false})
  assert.deepEqual(built.custom,room.custom)
  peak=max(peak,built.v.length/12)
  const clear=prepared(built)
  const sample=(x,y)=>{
    const d=clear(x,y,.82).gap
    assert(d>.319,`banquet ${seed} gap ${d} m at ${x},${y}`)
    gap=min(gap,d)
    probes++
  }
  for(const line of [at,walkingLine(room,decisions(room,()=>{},false).marks),flightLine(room)]){
    if(line)for(let s=.116;s<room.length-.09;s+=.137)sample(...line(room,s))
  }
  globalThis.matchMedia=()=>({matches:seed%2===0})
  const op=walker(seed,()=>{},first)
  let last,left=false,folded=false
  for(let i=0;i<72*105;i++){
    const f=op.advance(1/72,rooms)
    if(f.id!==first){left=true;break}
    if(last)assert(hypot(f.x-last.x,f.y-last.y,f.z-last.z)<.16,'camera jump')
    if(f.y>34.24&&f.y<35.49){
      assert(f.encounter>=205.72&&abs(f.x)<2.37,'folding partition')
      folded=true
    }
    if(i%3===0)sample(f.x,f.y)
    last=f
    frames++
  }
  assert(folded&&left)
  runs++
}
assert.equal(movement.size,3)
assert(peak<176000)
console.log({plans,courses:courses.size,probes,frames,runs,peak,gap})
