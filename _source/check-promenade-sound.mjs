// Test the crossing from both levels, with and without a signed desk.
// Include the actual stepped approach and a fully open lift car.
import assert from 'node:assert/strict'
import {opening} from './dist/opening.js'
import {plan} from './dist/plan.js'
import {itinerary} from './dist/itinerary.js'
import {reflections} from './dist/acoustic.js'
import {marketField,marketStep,marketMix,marketPanels} from './dist/promenade-audio.js'
function centre(seed,controls={}){
  const {first,choose}=opening(new URLSearchParams({seed,start:'promenade'}),{})
  const story=itinerary(seed,first,choose,controls)
  const room=(id,r)=>plan({seed,id,entry:r?.exit??0,last:r?.kind,controls,
    choose:story(id),part:story.part(id),chairCount:r?.chairCount??0})
  return room(first,room(first-1))
}
const near=(a,b)=>Math.abs(a-b)<1e-5
const finite=(...p)=>p.forEach(x=>assert(Number.isFinite(x)))
let wells=0,steps=0,desks=0,lifts=0,streets=0
const levels=new Set(),sides=new Set()
for(const seed of [2592,13,12,...Array.from({length:42},(_,i)=>i)]){
  const extra={density:seed%4===0?0:1,complexity:1,ornament:seed%2,weirdness:(seed%5)/4}
  const r=centre(seed,seed>=14&&seed!==2592?extra:{}),c=r.custom
  const mic={id:r.id,kind:r.kind,z:1.55,yaw:0,encounter:-1}
  function panels(f){
    const traces=[],m=marketMix(f,r)
    marketPanels(f,r,m,(...row)=>traces.push(row))
    for(const row of traces)finite(...row)
    for(const p of reflections(f,r))finite(p.delay,p.pan,p.level)
    return traces
  }
  for(const s of c.stops)if(s.type==='landingDoors'){
    const faces=t=>panels({...mic,x:s.x,y:s.y,encounter:s.mark+t})
    assert(faces(3.21).some(a=>a[4]===.899))
    assert(!faces(5.89).some(a=>a[4]===.899))
    lifts++
  }
  const link=c.cross
  if(!link)continue
  for(const lane of c.streets){
    const f={...mic,x:lane.x,y:lane.y,z:lane.z+1.55}
    const view=panels(f),m=marketMix(f,r)
    assert.equal(m.floor,lane.z)
    assert(m.roof>f.z+.62)
    const gapX=lane.x-lane.k*lane.w*.5
    assert(!view.some(([x,y,u,v])=>near(x,gapX)&&near(y,c.low)&&near(u,0)&&near(v,c.high-c.low)))
    if(lane.z){
      assert(!view.some(a=>a[4]===.896))
      assert(panels({...f,z:lane.z+.882}).some(a=>a[4]===.896))
    }
    streets++
  }
  if(!link.under)continue
  const f={...mic,x:link.x,y:link.y}
  const lower=marketMix(f,r)
  assert.equal(lower.floor,0)
  assert.equal(lower.roof,link.cap)
  assert(panels(f).some(([x,y,u,v,w])=>near(w,.789)&&near(v,link.w)))
  wells++
  sides.add(link.under);levels.add(c.above)
  const d=link.counter
  if(d){
    const face=panels({...f,z:2.214}).filter(p=>p[4]===.816)
    assert.equal(face.length,2)
    for(const [x,y,u,v] of face)assert(near(Math.hypot(u,v),d.w-.508))
    const lamps=[]
    marketField(c,r.id,()=>{},lamps)
    const light=lamps.find(p=>p.z===2.214)
    assert(near(light.x,d.x+Math.sin(d.a)*.193))
    assert(near(light.y,d.y+Math.cos(d.a)*.193))
    desks++
  }
  for(const arc of c.arcs)if(arc.rise){
    for(const q of arc.points)if(q.step){
      const on={...mic,x:q.x,y:q.y,z:q.z+1.55}
      const notes=[]
      const emit=(t,f,g,v)=>notes.push([t,f,g,v])
      marketStep(c,on,0,.7,.08,{ring:emit,rush:emit})
      assert.equal(notes.length,2)
      for(const row of notes)finite(...row)
      steps++
    }
  }
}
assert(wells&&steps&&desks&&lifts&&streets)
assert.equal(levels.size,2)
assert.equal(sides.size,2)
console.log({wells,steps,desks,lifts,streets})
