// Sweep the plan space, then cover the features it actually deals
// with finished meshes. Use the same transient route as a fast seek.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {plan,at} from './dist/plan.js'
import {build} from './dist/build.js'
import {lightPlan} from './dist/fittings.js'
import {walker} from './dist/walker.js'
import {ticksPerSecond} from './dist/transport.js'
import {parlorPlan} from './dist/upholstery.js'
import {diningPlan} from './dist/dining.js'
import {mechanicalCues,mechanism} from './dist/mechanics.js'
import {obstacles} from './mesh-clearance.mjs'
import {rays} from './mesh-rays.mjs'

const {min,max,abs,hypot}=Math
const calm={weirdness:0,decoherence:0}
const high={density:1,disorder:1,complexity:1,clutter:1,ornament:1,decoherence:1,weirdness:1}
const seeds=[],forms=new Set(),styles=new Set(),purposes=new Set(),counts=new Set()
const labels=new Set(),arrangements=new Set()
const revealed=new Set()
let plans=0,empty=0,crowded=0,bars=0,folded=0,tiles=0,minimum=Infinity,maximum=0
let meshes=0,frames=0,runs=0,probes=0,peak=0,jolt=0,gap=.58,events=0
function chain(seed,controls={},start='house'){
  const {first,choose}=opening(new URLSearchParams({seed,start}),{})
  // Keep the two visits for this fixture. Pass the caller's untouched
  // controls to the planner so that only the itinerary stays constant.
  const route=itinerary(seed,first,choose,{...controls,layout:'original'})
  const rooms=[],specs=[]
  for(let id=first-1;id<=first+2;id++){
    const prev=rooms.at(-1),spec={seed,id,controls,choose:route(id),part:route.part(id),
      last:prev?.kind,entry:prev?.exit||0,chairCount:prev?.chairCount||0}
    specs.push(spec)
    rooms.push(plan(spec))
  }
  return {rooms,specs}
}
function checkPlan(room){
  const c=room.custom,r=c.rental,tag=[room.seed,r.lounge,r.form,r.annex.use,c.side].join(' ')
  assert(abs(room.exit)<=5,tag)
  const area=((r.pocket?abs(r.pocket.x-c.c):r.left)+r.right)*(r.end-r.split-.16)
  minimum=min(minimum,area);maximum=max(maximum,area)
  for(const [x,y,X,Y,z,Z] of r.walls){
    // The automatic route carving pass must not remove our partitions.
    assert(room.walls.some(b=>b.x===min(x,X)&&b.X===max(x,X)&&b.y===y&&b.Y===Y&&
      (z==null||z===b.z)&&(Z==null||Z===b.Z)),tag+' missing wall')
  }
  assert.equal(!!r.tables.length,!!c.seats)
  assert.equal(r.tables.filter(q=>q.recess).length,Number(r.annex.use==='dining'))
  if(!r.annex.width)assert.equal(r.annex.use,'plain')
  if(r.scale==='small')assert(area<44)
  if(r.scale==='large')assert(area>114)
  // The door reveals are part of the shell. The remaining envelopes
  // include the pulled chairs, drawer fronts and seat arms. Check
  // against one another even on the side the operator never visits.
  const overlap=(a,b)=>min(min(a.X,b.X)-max(a.x,b.x),min(a.Y,b.Y)-max(a.y,b.y))
  const pieces=c.walkBlocks.slice(2*c.posts.length)
  for(const [i,p] of pieces.entries())for(const q of pieces.slice(i+1))
    assert(overlap(p,q)<.015,tag+' overlapping furniture')
  for(const p of r.stations){
    const back=p.island?-.079:0,depth=.776
    const mid=(depth+back)/2,h=(depth-back)/2,w=p.w/2+.017
    const x=p.x+p.nx*mid,y=p.y+p.ny*mid
    const dx=p.nx?h:w,dy=p.nx?w:h
    const bench={x:x-dx,X:x+dx,y:y-dy,Y:y+dy}
    for(const wall of room.walls)if(wall.z<.949)
      assert(overlap(bench,wall)<.001,tag+' counter across wall')
  }
  for(let d=.21;d<room.length-.19;d+=.129){
    const [x,y]=at(room,d)
    for(const a of c.walkBlocks){
      const dx=max(a.x-x,x-a.X,0),dy=max(a.y-y,y-a.Y,0)
      if(dx<.411&&dy<.411)assert(hypot(dx,dy)>.411,tag+' blocked aisle')
    }
  }
  const arch=!!r.stations.find(a=>a.fold)
  plans++
  if(!r.tables.length&&!r.stools.length)empty++
  if(r.stools.length)bars++
  if(r.crowd)crowded++
  if(r.tiled)tiles++
  if(arch)folded++
  forms.add(r.form);styles.add(r.lounge);purposes.add(r.annex.use);counts.add(r.tables.length)
  arrangements.add([r.lounge,r.form,r.annex.use,r.media,r.vinyl,r.tables.length].join('.'))
  return [r.form+c.side,r.lounge,r.media,r.vinyl,r.annex.use,r.scale,
    r.tiled&&'tiled',r.pocket&&'pocket'+c.side,r.receiving&&'receiving',r.closet&&'closet',r.screen?.spindles&&'screen',
    arch&&'fold'+c.side,arch&&r.form==='peninsula'&&'arch',r.tables.length===2&&'pair',
    r.tables.length>=7&&'row',r.hatch?.rail&&'rail',r.stools.length&&'stools'].filter(Boolean)
}
for(let n=0;n<352;n++){
  const seed=Math.imul(n,0x9e3779b9)>>>0
  const controls=n%9===1?calm:n%9===2?high:{}
  const {specs,rooms}=chain(seed,controls)
  const [,a,,b]=rooms
  assert.deepEqual(a.custom.home,b.custom.home)
  assert(!a.custom.returning&&b.custom.returning)
  assert.notEqual(a.custom.rental.lounge,b.custom.rental.lounge)
  assert.deepEqual(plan(specs[1]).custom.rental,a.custom.rental)
  const traits=checkPlan(a)
  checkPlan(b)
  if(controls===calm)for(const {custom:{rental:r}} of [a,b]){
    assert(!r.tiled&&!r.album&&!r.crowd&&!r.stations.some(p=>p.fold))
    assert.notEqual(r.media,'echo')
  }
  for(const k of traits)labels.add(k)
  seeds.push({seed,controls,traits})
}
assert.equal(forms.size,7);assert.equal(styles.size,4);assert.equal(purposes.size,6)
assert(counts.has(0)&&counts.has(1)&&counts.has(2)&&max(...counts)>=7)
assert(minimum<24&&maximum>202&&arrangements.size>534)
assert(empty>.38*plans&&empty<.83*plans&&crowded>.025*plans&&bars>.024*plans)
assert(tiles>.09*plans&&folded>.06*plans)
for(const seed of [0,2592,5991]){
  const original=chain(seed,{layout:'original'}).rooms
  for(const i of [1,3])assert(!original[i].custom.rental)
  if(seed===2592)assert(!chain(seed).rooms[1].custom.rental)
  const studio=chain(seed,{},'studio').rooms
  assert.equal(studio[1].kind,'studio')
  assert.equal(studio[2].kind,'house')
  assert.deepEqual(studio[1].custom.home,studio[2].custom.home)
}

function fixtures(room){
  const c=room.custom,r=c.rental,trace=rays(room)
  const down=(x,y,z,Z,ignore)=>trace([x,y,z],[x,y,Z],ignore)
  const {table,remote}=parlorPlan(room)
  assert.equal(down(table.x,table.y,.911,.416)?.m,450)
  assert.equal(down(remote.x,remote.y,.4511,.4529,450)?.m,260)
  for(const [i,t] of r.tables.entries()){
    const place=(u,d)=>down(t.x-u*t.ny+d*t.nx,t.y+u*t.nx+d*t.ny,1.017,.691)
    const top=place(0,.587)
    assert.equal(top?.m,452)
    assert(abs(1.017-.326*top.t-(t.recess?.762:.77))<.0004)
    const meal=diningPlan(room,t.duplicate,i)
    for(const q of meal.chairs)assert.equal(place(q.x,q.d)?.m,q.missing?453:meal.bowl?369:454)
  }
  for(const p of r.stools)assert.equal(down(p.x,p.y,.747,.537)?.m,448)
  // The tape cartons and shelf uprights stand on the carpet. In the
  // utility room the shelf standards and light attach to the back wall.
  const {annex:a}=r,s=c.side
  const here=(u,d,z)=>[c.c+s*(d-r.left-a.depth),a.y+s*u,z]
  for(const hand of [-1,1]){
    if(a.use==='tapes'){
      const end=(a.width-.302)*.5
      assert.equal(trace(here(hand*.682,.62,.009),here(hand*.811,.62,.009))?.m,20)
      assert.equal(trace(here(hand*(end-.12),.218,.009),here(hand*end,.218,.009))?.m,361)
    }else if(a.use==='utility'){
      const end=(a.width-.127)*.5-.099
      assert.equal(trace(here(hand*(end-.12),.005,1.261),here(hand*end,.005,1.261))?.m,361)
      assert.equal(trace(here(hand*.612,.005,2.127),here(hand*.51,.005,2.127))?.m,362)
    }
  }
  for(const {x,y,nx,ny,w,fold} of r.stations){
    const top=down(x+.481*nx,y+.481*ny,.927,.964)
    assert.equal(top?.m,264)
    assert(abs(.927+.037*top.t-.949)<.0002)
    if(!fold)continue
    // Trace the upside-down worktop and the upright one from inside
    // the opening. The same laminate must run along all three faces.
    const upper=(r.tiled?2.697:2.721)-.941
    assert.equal(down(x,y-.391,upper-.023,upper+.021)?.m,264)
    if(r.tiled)assert.equal(down(x-fold*w*.491,y-.081,2.704,2.694)?.m,269)
    const X=x+fold*(w/2-.941)
    assert.equal(trace([X-fold*.021,y-.361,1.37],[X+fold*.021,y-.361,1.37])?.m,264)
  }
  const v=room.v
  let floor=0,wall=0,ceiling=0,settings=0,clock=0
  for(let i=0;i<v.length;i+=12){
    if(v[i+6]===269){
      if(v[i+5]>.9)floor++
      else if(v[i+5]<-.9)ceiling++
      else if(v[i+3]*c.side<-.9)wall++
    }
    if(v[i+6]===452)settings++
    if((v[i+6]===578||v[i+6]===579)&&v[i+7]>1.5){
      clock++
      assert.equal(Math.floor((v[i+7]+.125)/2),r.event.at)
    }
  }
  assert(floor>640)
  assert.equal(wall>0,r.tiled);assert.equal(ceiling>0,r.tiled)
  assert.equal(!!settings,r.tables.length>0)
  assert.equal(!!clock,!!r.event)
  if(r.event){
    const p=mechanicalCues(room).find(q=>q.kind===r.event.kind)
    assert.equal(p.at,r.event.at)
    assert.equal(p.span,r.event.span)
    const samples=mechanism(p)(),tick=mechanism(p)
    let blocks
    do{blocks=tick(0)}while(!blocks)
    assert.deepEqual(samples,blocks)
    let power=0
    for(const x of samples){assert(abs(x)<.161);power+=x*x}
    assert(Math.sqrt(power/samples.length)>.001)
    events++
    return trace
  }
}

function walk(specs,probe,runAt,mild,trace){
  const controls={...specs[1].controls,zoom:1,drift:1,panic:runAt==null?0:1,runAt}
  const rooms=specs.map(q=>lightPlan({...q,controls}).room)
  const {id,seed}=rooms[1]
  globalThis.matchMedia=()=>({matches:mild})
  const camera=walker(seed,()=>{},id,false,1,runAt===0?undefined:'full')
  const {side,rental:{event}}=rooms[1].custom
  let prev,last,ran=false,offscreen
  for(let i=0;i<ticksPerSecond*80;i++){
    const f=camera.advance(1/ticksPerSecond,rooms)
    if(f.id!==id){
      assert.equal(f.id,id+1);assert.equal(ran,runAt!=null)
      if(ran)runs++
      return
    }
    frames++
    if(f.panic>.5)ran=true
    const {x,y,z}=f
    assert(Number.isFinite(x+y+z+f.yaw+f.pitch+f.roll+f.speed))
    if(prev)jolt=max(jolt,hypot(x-prev.x,y-prev.y,z-prev.z))
    prev=f
    // At least one of each effect must begin out of frame, then be
    // visible through the opening while its own motor is still running.
    if(trace&&f.encounter>=event.at&&f.encounter<event.at+event.span&&!revealed.has(event.kind)){
      const {yaw,pitch}=f,dx=event.x-x,dy=event.y-y,dz=event.z-z
      const aim=(Math.cos(pitch)*(dx*Math.sin(yaw)+dy*Math.cos(yaw))+dz*Math.sin(pitch))/hypot(dx,dy,dz)
      if(offscreen==null)offscreen=aim<.46
      if(offscreen&&aim>.866&&i%4===0){
        const hit=trace([x,y,z],[event.x-side*.042,event.y,event.z])
        if(hit?.m===(event.kind==='rinse'?578:579))revealed.add(event.kind)
      }
    }
    if(last&&hypot(x-last.x,y-last.y)<.047)continue
    last=f
    const hit=probe(x,y,gap)
    assert(hit.gap>.286,[seed,runAt,x,y,hit.closest?.m,hit.gap].join(' '))
    gap=min(gap,hit.gap);probes++
  }
  assert.fail('walk stopped in '+seed)
}
function digest(room){
  const h=createHash('sha256')
  for(const part of [room.v,room.i,room.banks])h.update(part)
  return h.digest('hex')
}
const shots=[]
while(labels.size){
  // A greedy cover keeps the expensive triangle and PCM passes small
  // while exercising every form mirrored, plus the rarer combinations.
  const score=s=>s.traits.filter(k=>labels.has(k)).length
  const sample=seeds.reduce((a,b)=>score(b)>score(a)?b:a)
  const {seed,traits,controls}=sample
  assert(score(sample))
  for(const label of traits)labels.delete(label)
  const {specs,rooms}=chain(seed,controls)
  const room=build(specs[1])
  shots.push(seed);meshes++
  peak=max(peak,room.v.length/12)
  assert.deepEqual(room.custom.rental,rooms[1].custom.rental)
  if(meshes===1)assert.equal(digest(room),digest(build(specs[1])))
  const trace=fixtures(room)
  const probe=obstacles(room,.078,1.929)
  walk(specs,probe,undefined,false,trace)
  walk(specs,probe,0,true)
  walk(specs,probe,meshes%2?8.9:21.2,meshes%2===0)
}
assert(events>1&&runs===2*meshes&&jolt<.154)
assert.equal(revealed.size,2)
assert(peak<380000)
console.log({plans,minimum,maximum,empty,bars,crowded,tiles,folded,arrangements:arrangements.size,
  meshes,peak,frames,runs,probes,gap,jolt,events,revealed,shots})
