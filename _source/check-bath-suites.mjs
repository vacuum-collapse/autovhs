// Exercise both hands of each drawn room with a small cover of real
// meshes. Include the sightlines, the three legs of a return, and the
// two sounds that can start with the operator facing somewhere else.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {plan,at} from './dist/plan.js'
import {lightPlan} from './dist/fittings.js'
import {build} from './dist/build.js'
import {walker} from './dist/walker.js'
import {ticksPerSecond as hz} from './dist/transport.js'
import {backgroundState} from './dist/background.js'
import {obstacles} from './mesh-clearance.mjs'
import {rays} from './mesh-rays.mjs'

const {max,min,hypot,abs}=Math
const forms=new Set(),orders=new Set(),surface=new Set(),sizes=new Set(),required=new Set()
const high={weirdness:1,decoherence:1,density:1,complexity:1,ornament:1,clutter:1,disorder:1}
const calm={weirdness:0,decoherence:0,complexity:0,clutter:0,density:0}
const candidates=[],effects=new Set(),shots=[]
let plain=0,live=0,turns=0,reverse=0,wide=0,short=Infinity,long=0
let frames=0,probes=0,views=0,runs=0,peak=0,gap=.62,jolt=0
function chain(seed,controls){
  const {first,choose}=opening(new URLSearchParams({seed,start:'bathroom'}),{})
  const route=itinerary(seed,first,choose,controls),rooms=[],specs=[]
  for(let id=first-1;id<=first+1;id++){
    const prev=rooms.at(-1),spec={seed,id,controls,choose:route(id),part:route.part(id),
      entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}
    specs.push(spec);rooms.push(plan(spec))
  }
  return {room:rooms[1],specs}
}
for(let n=0;n<480;n++){
  const seed=Math.imul(n,0x9e3779b9)>>>0
  const controls=n%8===1?high:n%8===3?calm:{}
  const {room,specs}=chain(seed,controls),c=room.custom
  assert.deepEqual(c,plan(specs[1]).custom)
  assert(c.suites&&c.gates.length===c.bays.length+1&&abs(room.exit)<5)
  assert.equal(c.bays.filter(b=>b.variant).length,1)
  assert.equal(c.mirrors.length,c.bays.reduce((n,b)=>n+b.basins.length,0))
  assert.equal(c.stops.length,2)
  assert.equal(c.stops[1].device,'mirror')
  const labels=new Set(),extra=(cond,label)=>{if(cond)labels.add(label)}
  if(c.background){
    assert(c.background.trigger>0&&c.background.trigger<room.length)
    labels.add(c.background.kind);live++
  }
  if(c.quiet){assert(!c.background);labels.add('quiet');plain++}
  if(c.gates.some(g=>g.width>2.2)){wide++;labels.add('open')}
  extra(c.landings.length,'landing')
  extra(abs(c.gates.at(-1).x-room.exit)>2,'exit')
  for(const [i,b] of c.bays.entries()){
    const {role,hand:s,surface:key}=b
    assert(abs(b.c)+b.half+(b.recess?.depth||0)<room.width-.1)
    assert.equal(b.end,c.gates[i+1].y)
    assert(b.end-b.start>2.82)
    if(controls===calm)assert(!b.inverted&&!b.crown)
    forms.add(role);labels.add(role+s);surface.add(key);labels.add(key)
    extra(b.pair,'pair');extra(b.crown,'ceiling');extra(b.transom,'transom')
    extra(b.basins.length>=3,'cabinets')
    if(b.recess)labels.add(b.recess.role)
    if(b.bank)labels.add(b.bank.style)
    if(b.inverted){labels.add('inverted');reverse++}
    extra(b.inverted&&b.row.some(q=>q.live),'spray')
    if(role==='turn'){
      assert.equal(b.screens.length,2)
      for(const p of b.screens)
        assert(room.walls.some(q=>q.x===p.x-.072&&q.y===p.y&&q.Y===p.Y))
      assert(room.path.some((q,i,P)=>i&&q.y>b.start&&q.y<b.end&&q.y<P[i-1].y))
      turns++
    }
  }
  for(const [i,a] of c.walkBlocks.entries())for(const b of c.walkBlocks.slice(i+1))
    assert(min(min(a.X,b.X)-max(a.x,b.x),min(a.Y,b.Y)-max(a.y,b.y))<.066)
  for(let d=.31;d<room.length-.31;d+=.177){
    const [x,y]=at(room,d)
    for(const p of c.walkBlocks){
      const dx=max(0,p.x-x,x-p.X),dy=max(0,p.y-y,y-p.Y)
      if(dx<.49&&dy<.49)assert(hypot(dx,dy)>.49)
    }
  }
  orders.add(c.bays.map(b=>b.role+''+b.hand).join('/'))
  sizes.add(c.bays.length);short=min(short,room.length);long=max(long,room.length)
  for(const k of labels)required.add(k)
  candidates.push({seed,controls,labels:[...labels]})
}
assert.equal(forms.size,7);assert.equal(surface.size,4);assert.equal(sizes.size,4)
assert(orders.size>220&&plain>41&&live>72&&turns>56&&reverse>18&&wide>8&&long-short>12)
for(const [seed,controls] of [[2592,{}],[0,{layout:'original'}],[6,{classic:true}]])
  assert(!chain(seed,controls).room.custom.suites)

function fixtures(room,trace){
  const c=room.custom
  const [tap]=c.stops
  let water=0,drops=0,spray=0,dials=0
  for(let i=0;i<room.v.length;i+=12){
    const v=room.v,m=v[i+6]
    if(m===270)assert(abs(v[i+2]-.005)<1e-5)
    if(m===276){assert(abs(v[i]-v[i+7]-tap.atX)<1e-5);water++}
    if(m===275){assert(abs(v[i]-tap.atX)<.009);drops++}
    if(m===1002)spray++
    if(m===1003)dials++
  }
  assert(water>20&&drops>8)
  assert.equal(spray>0,c.background?.kind==='wetSlap')
  assert.equal(dials>0,c.bays.some(b=>b.role==='plant'))
  for(const m of c.mirrors){
    const {point:[x,y,z],normal:[s]}=m
    assert.equal(trace([x+s*1.21,y,z],[x-s*.013,y,z])?.m,118)
    assert.equal(trace([x+s*.273,y,1.04],[x+s*.273,y,.695])?.m,273)
  }
  for(const b of c.bays){
    for(const {x,hand} of b.ends){
      const u=x+hand*.659
      assert.equal(trace([u,b.end-.524,.743],[u,b.end-.032,.743])?.m,43)
    }
    if(b.crown){
      const x=b.origin+b.hand*.788+.336,y=b.start+1.314
      assert.equal(trace([x,y,1.941],[x,y,2.552])?.m,273)
    }
    for(const h of b.row||[]){
      if(b.role==='plant'){
        assert.equal(trace([h.x,h.y-1.38,1.156],[h.x,h.y-.52,1.156])?.m,1003)
      }else if(!h.glass){
        const z=b.inverted?1.942:.748
        // Probe the valve with the shader's spray turned off.
        assert.equal(trace([h.x,h.y-.611,z],[h.x,h.y-.08,z],1002)?.m,43)
      }
    }
  }
}
function walk(specs,trace,probe,sequence,runAt,mild){
  const controls={...specs[1].controls,zoom:1,drift:1,panic:runAt==null?0:1,runAt}
  const rooms=specs.map(spec=>lightPlan({...spec,controls}).room)
  const {seed,id,custom:c}=rooms[1],seen=new Set(),sounds=[]
  globalThis.matchMedia=()=>({matches:mild})
  const camera=walker(seed,(key,q)=>{if(key==='route'&&q.background)sounds.push(q)},id,false,1,sequence)
  let previous,last,ran=false
  for(let k=0;k<hz*77;k++){
    const f=camera.advance(1/hz,rooms),{x,y,z}=f
    if(f.id!==id){
      assert.equal(f.id,id+1)
      assert.equal(ran,runAt!=null)
      if(ran)runs++
      if(sequence&&!ran)assert.equal(seen.size,2,[seed,...seen].join(' '))
      if(!sequence&&!ran&&c.background){
        assert.equal(sounds.length,1)
        const [q]=sounds
        assert.equal(q.kind,c.background.kind)
        const [x,y,hand,age]=backgroundState(q,q.t+.5)
        assert.deepEqual([x,y,hand],[q.x,q.y,q.sign])
        assert(abs(age-.5)<1e-9)
        effects.add(q.kind)
      }
      return
    }
    if(f.panic>.5)ran=true
    if(previous)jolt=max(jolt,hypot(x-previous.x,y-previous.y,z-previous.z))
    frames++;previous=f
    if(f.action==='drain'&&f.speed<.06&&k%4===0){
      const [tap,mirror]=c.stops
      for(const [q,m] of [[tap,43],[mirror,118]]){
        if(seen.has(m))continue
        const dx=q.atX-x,dy=q.atY-y,dz=q.z-z
        const aim=Math.cos(f.pitch)*(dx*Math.sin(f.yaw)+dy*Math.cos(f.yaw))+dz*Math.sin(f.pitch)
        if(aim<.948*hypot(dx,dy,dz))continue
        const hit=trace([x,y,z],[q.atX,q.atY,q.z])
        if(hit?.m===m){seen.add(m);views++}
      }
    }
    if(last&&hypot(x-last.x,y-last.y)<.058)continue
    const hit=probe(x,y,gap);probes++;last=f
    assert(hit.gap>.286,[seed,runAt,x,y,hit.closest?.m,hit.gap].join(' '))
    gap=min(gap,hit.gap)
    if(y>.172&&y<rooms[1].depth-.22){
      const floor=trace([x,y,1.93],[x,y,-.033])
      assert(floor&&floor.t>.961,[seed,x,y,floor?.m,floor?.t].join(' '))
    }
  }
  assert.fail('stopped in '+seed)
}
const hash=r=>createHash('sha256').update(r.v).update(r.i).update(r.banks).digest('hex')
while(required.size){
  const count=s=>s.labels.filter(k=>required.has(k)).length
  const sample=candidates.reduce((a,b)=>count(a)>count(b)?a:b)
  assert(count(sample))
  for(const k of sample.labels)required.delete(k)
  const {seed,controls}=sample,{specs}=chain(seed,controls)
  const room=build(specs[1]),trace=rays(room)
  shots.push(seed);peak=max(peak,room.v.length/12)
  if(shots.length===1)assert.equal(hash(room),hash(build(specs[1])))
  fixtures(room,trace)
  const probe=obstacles(room,.073,1.935)
  walk(specs,trace,probe,'full',undefined,shots.length%2===1)
  walk(specs,trace,probe,undefined,undefined,false)
  walk(specs,trace,probe,undefined,0,true)
  walk(specs,trace,probe,'full',8.6,false)
}
assert(peak<235000&&effects.size===2&&jolt<.15&&runs===2*shots.length)
console.log({plans:candidates.length,orders:orders.size,short,long,plain,live,turns,wide,reverse,
  peak,frames,views,probes,runs,jolt,gap,effects,shots})
