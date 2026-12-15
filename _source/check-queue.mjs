// Compare a walked take to a first frame loaded at the teller's
// window. The reflected eye and its crop must agree even at a rolled
// angle and after the hall has moved relative to the floating origin.
import assert from 'node:assert/strict'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {readControls} from './dist/profile.js'
import {walker} from './test-choreography.mjs'
import {sectionSpec,cuePosition} from './dist/cue.js'
import {lightPlan} from './dist/fittings.js'
import {exposureWindow} from './dist/exposure.js'
import {silverPlan} from './dist/silver.js'
import {tapeAim,turnStill} from './dist/aim.js'
import {build} from './dist/build.js'
import {plan,at} from './dist/plan.js'
import {finishMask,hasPrinting,selectFinishes} from './dist/palette.js'
import {printUV} from './dist/printing.js'

const near=(x,y,note)=>assert(Math.abs(x-y)<1e-6,note||[x,y])
const materials=ids=>selectFinishes(finishMask(ids.flatMap(m=>[0,0,0,0,0,1,m,0,0,1,1,1])),'#version 300 es\n')
assert.match(materials([157,241]),/NTW_LIBRARY/)
assert.doesNotMatch(materials([157,241]),/NTW_REGISTRY/)
assert.match(materials([157,150]),/NTW_REGISTRY/)
assert.doesNotMatch(materials([157,150]),/NTW_LIBRARY/)
let frames=0,bookmarks=0,corners=0,clear=0,heads=0,peak=0
const models=new Set(),families=new Set(),ties=new Set()
let layouts=0,lanes=0,boxes=0,minimum=Infinity,collections=0
function clearance(hall){
  const c=hall.custom,b=c.bays.find(r=>r.main)
  layouts++
  const lanesHere=b.queue||[]
  if(hall.profile.material==='yellow'||hall.profile.density<.19)assert(!c.postbox&&!lanesHere.length)
  for(const q of lanesHere){
    ties.add(q.kind);lanes++
    assert(q.start>b.start+.69&&q.far<b.counter-1.24&&q.far>q.start+1.17)
    assert([1,2].includes(q.n))
    for(const seat of b.seats)assert(Math.abs(q.x-seat.u)>.718,'blocked bench')
  }
  if(c.postbox){
    const portal=c.bays[0],x=c.postbox.x-c.centerX,y=c.postbox.y-c.centerY
    const width=portal.inner+(y-portal.start)*(portal.outer-portal.inner)/(portal.end-portal.start)
    assert(Math.abs(x)+.67<width&&Math.abs(x)>=1.389)
    assert(!portal.seats.some(s=>Math.sign(s.u)===Math.sign(x)),'seat intersects collection')
    boxes++
  }
  if(!c.postbox&&!lanesHere.length)return
  const ca=Math.cos(b.angle),sa=Math.sin(b.angle)
  for(let s=.03;s<hall.length;s+=.121){
    const [x,y]=at(hall,s),u=(x-c.centerX)*ca-(y-c.centerY)*sa,v=(x-c.centerX)*sa+(y-c.centerY)*ca
    if(c.postbox)minimum=Math.min(minimum,Math.hypot(x-c.postbox.x,y-c.postbox.y)-.315)
    for(const q of lanesHere)minimum=Math.min(minimum,Math.hypot(q.x-u,Math.max(0,q.start-v,v-q.far))-.178)
  }
  assert(minimum>.43,'insufficient clearance '+hall.seed+' '+minimum)
}
function camera(frame,w,h){
  const {x,y,z,roll,yaw,pitch,zoom}=frame
  const a=Math.sin(yaw),b=Math.cos(yaw),c=Math.sin(pitch),d=Math.cos(pitch),e=Math.sin(roll),f=Math.cos(roll)
  const ly=zoom/Math.min(.99,Math.max(.567,.645*h/w))
  return {id:frame.id,eye:[x,y,z],forward:[a*d,b*d,c],right:[b*f-a*c*e,-a*f-b*c*e,d*e],
    up:[-a*c*f-b*e,-b*c*f+a*e,d*f],lx:ly*h/w,ly}
}

function pane(hall,f,w,h){
  hall.offset=0
  const r=exposureWindow(f,w,h,[hall])
  assert(r.near(hall)&&r.facing(hall)&&r.inShot(hall))
  const shot=camera(f,w,h)
  const plan=silverPlan([hall],shot,f.encounter)
  if(!plan)return null
  assert.equal(plan.room,hall)
  const [x,y,z]=hall.custom.mirrors[0].point,[nx,ny]=plan.axis
  const separation=(f.x-x)*nx+(f.y-y)*ny
  assert(separation>.036)
  near(plan.eyeX,f.x-2*separation*nx)
  near(plan.eyeY,f.y-2*separation*ny)
  near(plan.surface[0],x)
  near(plan.surface[1],y)
  assert.deepEqual(plan.pane,[z,1.698/2,1.241/2,2])
  const [cx,cy,a,b]=plan.aperture
  for(const s of [-1,0,1])for(const t of [-1,0,1]){
    const v=[x-ny*s*.849-f.x,y+nx*s*.849-f.y,z+t*.6205-f.z]
    const dot=p=>p[0]*v[0]+p[1]*v[1]+p[2]*v[2],dist=dot(shot.forward)
    if(dist<=.03)continue
    const px=shot.lx*dot(shot.right)/dist,py=shot.ly*dot(shot.up)/dist
    if(Math.max(Math.abs(px),Math.abs(py))>1)continue
    assert(Math.abs(px-cx)*a<=1&&Math.abs(py-cy)*b<=1,'window outside the silver crop')
    corners++
  }
  hall.offset=41.87
  const moved=silverPlan([hall],{...shot,eye:[f.x,f.y+hall.offset,f.z]},f.encounter)
  assert(moved)
  near(moved.eyeY-plan.eyeY,hall.offset)
  near(moved.eyeX,plan.eyeX)
  for(const i of [0,1,2,3])near(plan.aperture[i],moved.aperture[i])
  hall.offset=0
  if(plan.surface[3]>.95)clear++
  return plan
}

function cabinet(spec,expected){
  const hall=build({...spec,compact:false,trace:false})
  const {custom:c,v,i,opaque}=hall
  assert.deepEqual(c.issuer,expected)
  const mask=finishMask(v)
  assert(hasPrinting(mask))
  assert.match(selectFinishes(mask,'#version 300 es\n'),/NTW_REGISTRY/)
  const stamps=['civicPanelA','civicPanelB','civicPhone','civicRepair','civicBadge','civicHours']
  const match=stamps.map(k=>[k,...printUV(k,0,0)])
  const labels=new Set(),counts=new Map(),moving=[]
  const bins=new Set(),clocks=new Set()
  for(let n=0;n<i.length;n++)if(v[i[n]*12+6]===880){
    assert(n>=opaque,'the window must stay transparent')
    bins.add(i[n])
  }
  for(let n=0;n<v.length;n+=12){
    const m=v[n+6],u=v[n+7],t=v[n+8]
    counts.set(m,(counts.get(m)||0)+1)
    if(m===880){
      const {normal:[nx,ny],point:[x,y]}=c.mirrors[0]
      near(nx,v[n+3]);near(ny,v[n+4])
      assert(Math.abs((v[n]-x)*nx+(v[n+1]-y)*ny)<.00001)
    }
    if(m===883){
      assert(Math.abs(v[n]-c.dispenser.x-c.issuer.key)<.041)
      moving.push(v[n+1]-c.dispenser.y)
    }
    if(m===157){
      const offset=u-4*(c.family+1)
      const directed=offset>1.5
      const x=offset-(directed?2:0)
      assert(x>=0&&x<=1&&t>=0&&t<=1)
      clocks.add(directed)
    }
    if(m===885)assert(Math.abs(v[n+2]-1.174)<.011)
    if(m===884)assert.equal(Math.floor(u),c.issuer.wait)
    if(m===154){
      assert.equal(Math.floor(u),c.number)
      assert.equal(t>1.5,c.issuer.late)
    }
    if(m===601)for(const [name,x,y] of match)if(Math.hypot(u-x,t-y)<1e-5)labels.add(name)
  }
  for(const name of ['civicPhone','civicRepair','civicBadge',c.issuer.late?'civicPanelB':'civicPanelA'])assert(labels.has(name),name)
  assert.equal(labels.has('civicHours'),c.notice)
  assert.equal(clocks.size,c.clock?c.reverseClock?2:1:0)
  assert.equal(counts.get(880),4)
  assert.equal(bins.size,4)
  for(const m of [881,882,883,885])assert(counts.get(m)>96)
  assert.equal(counts.get(884)||0,c.issuer.late?0:4)
  near(Math.min(...moving),-.0046)
  assert(Math.min(...moving)+.0068<.0044)
  peak=Math.max(peak,v.length/12)
  heads++
}

function test(seed,zoom,proof){
  const query=new URLSearchParams({seed,start:'municipal',zoom,paused:''})
  const {first,choose}=opening(query,{})
  const player=()=>{
    const controls=readControls(query),route=itinerary(seed,first,choose,controls)
    const walk=walker(seed,()=>{},first)
    const task=prev=>sectionSpec(prev,first,route,seed,controls)
    return {walk,task}
  }
  const live=player(),rooms=[]
  let spec
  while(!rooms.length||rooms.at(-1).id<first+2){
    const s=live.task(rooms.at(-1))
    if(s.id===first)spec=s
    rooms.push(lightPlan(s).room)
  }
  const hall=rooms.find(r=>r.id===first),c=hall.custom
  clearance(hall)
  models.add(c.issuer.late)
  families.add(c.lineage)
  assert.equal(c.mirrors.length,1)
  if(proof)cabinet(spec,c.issuer)
  let started,hit=0,replay,collection=false,exited=false
  for(let n=1;n<116*72;n++){
    const f=live.walk.advance(1/72,rooms)
    frames++
    if(f.id!==first){exited=true;break}
    if(f.action==='ticket')assert(!silverPlan([{...hall,offset:0}],camera(f,640,480),f.encounter),'distant glass pass')
    if(f.action==='collection'){
      collection=true
      assert(c.postbox)
    }
    if(replay||n%7)continue
    const silver=pane(hall,f,640,480)
    if(silver&&f.speed>.16)hit++
    if(f.action!=='call'||f.speed>.05)continue
    started??=f.t
    if(!replay&&f.t-started>.611&&silver&&silver.surface[3]>.98)replay=f
    if(f.t-started>1.84)assert(replay,'missing window during initial call')
  }
  assert(exited)
  assert.equal(collection,!!c.postbox)
  if(collection)collections++
  assert(hit>5,'reflection missing during the approach '+seed)
  assert(replay,'no clear view of the glass on seed '+seed)
  // Recreate the initial paused frame exactly as main.js does. Include
  // a pan offset so any mistake in the order of cue and drag is visible.
  query.set('at',String(replay.t))
  query.set('pan',String(c.sign*6.2))
  query.set('tilt','8.3')
  const still=player(),seek=cuePosition(+query.get('at'),first,still.walk,still.task)
  let got=seek()
  while(!got.done)got=seek()
  const frozen=got.frame,room=got.window.find(q=>q.room.id===first).room
  const [pan,tilt]=tapeAim(query)
  assert(turnStill(still.walk,frozen,null,-pan,tilt,false))
  near(frozen.yaw,replay.yaw+pan)
  near(frozen.pitch,replay.pitch+tilt)
  const directed={...replay,yaw:replay.yaw+pan,pitch:replay.pitch+tilt}
  for(const [w,h] of [[640,480],[896,504],[450,800]]){
    const one=pane(room,frozen,w,h),two=pane(hall,directed,w,h)
    assert(one&&two&&one.surface[3]>.94)
    for(const i of [0,1,2,3])near(one.aperture[i],two.aperture[i])
  }
  if(process.env.QUERIES)console.log('?'+query)
  bookmarks++
}
for(let seed=0;seed<Number(process.env.LAYOUTS||128);seed++){
  const {first,choose}=opening(new URLSearchParams({seed,start:'municipal'}),{})
  const controls=[{}, {density:1,complexity:1,clutter:1,disorder:1,weirdness:1},
    {density:1,complexity:0,clutter:0,weirdness:0},{density:.26,complexity:.77,ornament:0},
    {density:1,material:'yellow'},{density:0,ornament:1}][seed%6]
  const next=itinerary(seed,first,choose,controls)
  clearance(plan({id:first,seed,choose:next(first),part:next.part(first),controls}))
}
const ids=process.argv.slice(2).map(Number)
for(const seed of ids.length?ids:[2592,13,3,4,11,31,130,6]){
  test(seed,0,false)
  test(seed,1,!!process.env.HARD_MESH)
}
if(!ids.length){assert.equal(families.size,4);assert.equal(models.size,2);assert.equal(ties.size,3)}
console.log({bookmarks,frames,corners,clear,heads,peak,layouts,lanes,boxes,minimum,collections})
