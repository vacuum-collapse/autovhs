// Seed, entrance, clearance and independent machinery checks.
// Run with node check-service.mjs. No GPU or audio device needed.
import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {walker} from './dist/walker.js'
import {ground} from './dist/levels.js'
import {reach} from './dist/gaze.js'
import {walkingLine} from './dist/footpath.js'
import {flightLine} from './dist/flight-path.js'
import {swell} from './dist/loading.js'
import {backgroundScene,advanceBackground,backgroundState} from './dist/background.js'

const sections=[
  ['shutter',1,5,c=>[c.lanes.separate,c.lanes.outer!==c.cross,c.lanes.end!==c.cross],c=>c.lanes.rotated],
  ['arcade',9,9,c=>[c.gallery,c.lead,c.focus,c.loop],c=>c.arches.some(a=>a[5])],
  ['stairs',10,7,c=>[c.landing.hall,c.landing.crossing],c=>c.landing.inverted],
  ['undercroft',11,17,c=>[c.mouth,...c.gates],c=>c.bays.some(q=>q.crooked)],
  ['ramp',13,10,c=>[c.dock.gate,...c.arcs.map(a=>a.siding.take)],c=>c.arcs.some(a=>a.siding.inverted)],
  ['sorting',13,19,c=>[c.site.hall,c.site.pass,c.site.shop,c.site.station?.below],
    c=>c.site.rail?.crooked||c.site.station?.crooked]
]
const entries=[-8.5,-6.8,-3.45,-1.37,0,1.87,3.54,6.91,8.5]
const rounded=x=>Math.round(x*1000)/1000
let routes=0,poses=0,frames=0,starts=0,gap=Infinity,playing=0
const variations={}
function checkRun(q,seed){
  const next=plan({id:q.id+1,seed,entry:q.exit,choose:'narrow'})
  const rooms=[q,next]
  const sounds=[]
  const w=walker(seed,(type,d)=>{if(type==='route'&&d.background)sounds.push(d.kind)},q.id,true)
  const blocks=q.walls.concat(q.custom.walkBlocks||[])
  let f=w.advance(1/72,rooms)
  assert(reach(q,f.x,f.y,f.yaw)>3,q.kind+' faces a wall on '+seed)
  for(let i=0;i<32*150;i++){
    const prev=f
    f=w.advance(1/32,rooms)
    if(f.id!==q.id){
      const machine=q.custom.background?.kind
      if(machine)assert.deepEqual(sounds,[machine],q.kind+' '+seed)
      starts++
      return
    }
    const d=Math.hypot((f.x-prev.x),(f.y-prev.y),(f.z-prev.z))
    assert(d<.334,q.kind+' camera discontinuity '+seed+' '+f.t)
    clearance(q,blocks,f.x,f.y,f.z,seed,true)
    frames++
  }
  assert.fail('Failed to exit '+q.kind+' '+seed)
}

function clearance(q,blocks,x,y,z,seed,camera=false){
  poses++
  let min=Infinity
  for(const a of blocks){
    if(!camera&&a.z>1.5)continue // actual duck is measured on the timed walk
    const d=Math.hypot(Math.max(0,x-a.X,a.x-x),Math.max(0,y-a.Y,a.y-y),Math.max(0,a.z-z,z-a.Z))
    min=Math.min(min,d)
  }
  if(q.kind==='ramp'){
    const a=q.custom.arcs[Number(y>26)],u=(x-a.cx)*a.dx,v=(y-a.cy)*a.dy
    if(u>=0&&v<9.62){
      const f=Math.atan2(u,-v)/Math.PI,r=Math.hypot(u,v)
      min=Math.min(min,r-5.054,9.62+swell(f)*a.siding.width-r)
      // Distance to a sector, with a conservative angular allowance at
      // the ends of the island where the line swings into the other lane.
      if(a.siding.width&&Math.abs(f-.5)<6/64+.009)
        min=Math.min(min,Math.max(8.068-r,r-9.441))
    }
  }
  gap=Math.min(gap,min)
  if(!(min>(camera?.176:.304)))assert.fail([q.kind,seed,x,y,z,min].join(' '))
}

function machine(q){
  const c=q.custom.background
  if(!c)return
  const scene=backgroundScene(q,[])
  assert.equal(scene.kind,c.kind)
  assert(c.trigger>0&&c.trigger<q.length)
  const sent=[]
  const run=(s,t)=>advanceBackground(scene,q,0,0,s,t,(key,d)=>sent.push([key,d.kind]))
  run(c.trigger-.01,1)
  assert(!sent.length)
  run(c.trigger,2)
  run(c.trigger+1,2.1)
  run(0,4)
  assert.deepEqual(sent,[['route',c.kind]])
  // Replay from before the cue, then look back through the adjacent
  // room. Only world Y changes when a room is rebased.
  assert(!(backgroundState(scene,1.5)?.[3]>=0))
  assert.deepEqual(backgroundState(scene,3,17),[c.x,c.y+17,c.sign,1])
  assert.deepEqual(backgroundState(scene,11),[c.x,c.y,c.sign,9])
  playing++
}

for(const [kind,id,minimum,identity,odd] of sections){
  const forms=new Set(),modes=new Set()
  let faults=0
  for(let seed=0;seed<54;seed++){
    const controls={density:1,clutter:1,drift:1,complexity:1,panic:seed%2,
      weirdness:1,decoherence:1,mixedness:1,zoom:1}
    if(controls.panic)controls.runAt=0
    const spec={id,seed,entry:entries[seed%entries.length],choose:kind,controls}
    const room=plan(spec),c=room.custom
    const quiet=plan({...spec,controls:{...controls,weirdness:0,decoherence:0}})
    const original=plan({...spec,controls:{...controls,layout:'original'}})
    if(seed%8===0){
      const other=plan(spec)
      assert.deepEqual(other.path,room.path)
      assert.deepEqual(other.custom,c)
    }
    assert.equal(room.entry,spec.entry)
    if(kind!=='undercroft')assert.equal(room.exit,original.exit)
    else assert(Math.abs(room.exit)<=7.417)
    assert.equal(original.custom.background,undefined)
    assert(!odd(quiet.custom))
    if(odd(c))faults++
    forms.add(identity(c).join('/'))
    modes.add(c.background?.kind||'quiet')
    machine(room)
    const blocks=room.walls.concat(c.walkBlocks||[])
    for(const line of [at,walkingLine(room),flightLine(room)])if(line){
      for(let s=.053;s<room.length;s+=.202){
        const [x,y]=line(room,s)
        assert(Number.isFinite(x+y)&&Math.abs(x)<room.width)
        clearance(room,blocks,x,y,ground(room,x,y,s)+1.4,seed)
      }
    }
    if(seed%5===0)checkRun(room,seed)
    routes++
  }
  assert(faults>0,kind+' no architectural variation')
  assert(forms.size>=minimum,kind+' too few routes '+forms.size)
  assert(modes.size>1&&modes.has('quiet'),kind+' background activity cannot be compulsory')
  variations[kind]=forms.size
  const hero=plan({id,seed:2592,choose:kind})
  const classic=plan({id,seed:2592,choose:kind,controls:{layout:'original'}})
  assert.deepEqual(hero.path,classic.path)
  assert.deepEqual(hero.custom,classic.custom)
}
console.log({routes,variations,starts,playing,frames,poses,gap:rounded(gap)})
