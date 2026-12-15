// Start in the gym or carry a nonzero entrance in from the gates. Both
// wings use one timeline. A dropped inspection must leave its sound and
// equipment clock intact, even if the observer is running at the time.
import assert from 'node:assert/strict'
import {opening} from './dist/opening.js'
import {sectionSpec} from './dist/cue.js'
import {lightPlan} from './dist/fittings.js'
import {itinerary} from './dist/itinerary.js'
import {walker} from './dist/walker.js'
import {build} from './dist/build.js'
import {rays} from './mesh-rays.mjs'
import {obstacles} from './mesh-clearance.mjs'
import {ticksPerSecond} from './dist/transport.js'
const {abs,sin,cos,max,min,hypot}=Math
const n=x=>Math.round(1000*x)/1000
const normal={panic:0,drift:1,zoom:1}
let entered=0,held=0,outside=0,flights=0,frames=0,minGap=1,peak=0,maxStep=0,base=0,blinds=0

function take(start,seed,controls){
  const {first,choose}=opening(new URLSearchParams({seed,start}),{})
  const story=itinerary(seed,first,choose,controls)
  const rooms=[]
  let school,spec
  for(let i=0;i<6;i++){
    const arg=sectionSpec(rooms.at(-1),first,story,seed,controls)
    const r=lightPlan(arg).room
    rooms.push(r)
    if(school)break
    if(r.kind==='school'){school=r;spec=arg}
  }
  assert(school&&school.custom.campus)
  assert.equal(rooms.at(-1).entry,school.exit)
  return {first,rooms,spec,school}
}
function record(start,seed){
  const plan=take(start,seed,normal)
  const {school:r,spec}=plan,{campus:q}=r.custom
  if(start==='gates'){
    assert(abs(r.entry)>.25)
    entered++
  }
  const mesh=build({...spec,exportMesh:true,trace:false,compact:false})
  const {openLockers,...court}=mesh.custom.court
  assert.deepEqual({...mesh.custom,court},r.custom)
  assert.deepEqual(mesh.path,r.path)
  const hit=obstacles(mesh),ray=rays(mesh)
  const size=mesh.v.length/12
  peak=max(size,peak)
  assert(size<214000&&mesh.v.every(Number.isFinite)&&mesh.i.every(i=>i<size))
  let enterTime
  for(const run of [false,true]){
    const {first,rooms,school:room}=run?take(start,seed,{...normal,panic:1,runAt:enterTime+1.45}):plan
    const log=[]
    const op=walker(seed,(key,d)=>{if(key==='route'&&d.id===room.id)log.push(d.kind)},first)
    let prior,done=false,shot=false,flight=false,missed=false
    const span=ticksPerSecond*319
    for(let i=0;i<span;i++){
      const f=op.advance(1/ticksPerSecond,rooms)
      if(f.id>room.id){done=true;break}
      if(f.id!==room.id)continue
      enterTime??=f.t
      ++frames
      const {x,y,z,t}=f
      if(prior)maxStep=max(maxStep,hypot(x-prior.x,y-prior.y,z-prior.z))
      prior=f
      assert(Number.isFinite(x+y+z+f.pitch+f.yaw+f.zoom))
      if(f.panicAge>=0)flight=true
      if(i%4===0){
        const {gap,closest}=hit(x,y,.84)
        minGap=min(minGap,gap)
        if(gap<.311)assert.fail(JSON.stringify({start,seed,t,gap,m:closest.m}))
      }
      if(i%41===0){
        const below=ray([x,y,.174],[x,y,-.072])
        assert(below,'support '+JSON.stringify({start,seed,x,y,t}))
        base++
      }
      if(f.aside?.unseen==='scoreFault')missed=true
      const age=f.action==='scoreFault'?3.34:f.action==='emptyNet'?2.76:Infinity
      if(!run&&!shot&&f.aside?.age>=age){
        const {x:a,y:b,z:h}=f.aside
        const target=f.action==='scoreFault'?room.custom.score:room.custom.hoop
        assert(a===target.x&&b===target.y&&h===target.z)
        const dx=a-x,dy=b-y,dz=h-z
        const dot=((sin(f.yaw)*dx+cos(f.yaw)*dy)*cos(f.pitch)+sin(f.pitch)*dz)/hypot(dx,dy,dz)
        const trace=ray([x,y,z],[a,b,h])
        assert(dot>.97&&(!trace||trace.t>.95),JSON.stringify({seed,t,trace,dot}))
        shot=true
        held++
      }
    }
    assert(done)
    assert.deepEqual(room.path,r.path)
    if(flight)flights++
    if(missed){
      assert(log.includes('scoreFault'))
      outside++
    }
    const called=log.filter(k=>k==='chainSet').length
    if(q.split?.moving){
      assert.equal(called,1)
      blinds++
    }else assert.equal(called,0)
  }
}
for(const seed of [1,6,9,13,44,52,94])record('school',seed)
// A concourse has many neighbours. These four go directly into a
// transverse school with offset entries, on both sides of the axis.
for(const seed of [1330,7532,9358,33689])record('gates',seed)
console.log({entered,held,outside,flights,frames,base,blinds,minGap:n(minGap),peak,maxStep:n(maxStep)})
assert(maxStep<.179&&held>=2&&outside>=1&&flights>=7&&blinds>0)
