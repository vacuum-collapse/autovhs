// Sweep both visits with overlapping material and condition controls.
// Check solved footprints independently of the actual vertical rays,
// which catch protruding geometry even when a plan has good bounds.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {counterPlan} from './dist/breakfast.js'
import {kitchenPlan} from './dist/cabinetry.js'
import {itinerary} from './dist/itinerary.js'
import {opening} from './dist/opening.js'
import {plan} from './dist/plan.js'
import {rays} from './mesh-rays.mjs'

const min={density:0,clutter:0,disorder:0,wear:0,cleanliness:1,ornament:0,age:0,lighting:1}
const max={density:1,clutter:1,disorder:1,wear:1,cleanliness:0,ornament:1,age:1,lighting:0}
const profiles=[{},{...min,material:'wood'},{...max,material:'paint'},
  {...max,lighting:1,material:'tile'},{...min,density:.794,clutter:.469,material:'yellow'}]
const styles=new Set(),roles=new Set(),models=new Set()
let plans=0,placements=0,meshes=0,probes=0,peak=0

function checkPlan(room){
  const g=kitchenPlan(room),items=counterPlan(room,g)
  const {side:s,c,oven,w}=room.custom,{profile:p}=room
  const label=p.seed+' '+g.name
  plans++
  placements+=items.length
  styles.add(g.name)
  models.add(g.cooker?g.full?'wide':'narrow':'none')
  assert.deepEqual(counterPlan(room,kitchenPlan(room)),items)
  assert.equal(s,g.s)
  assert(Math.abs(oven+s*g.right-c)<w)
  assert((oven-room.exit)*s+g.left>1.015,label+' doorway')
  assert(g.cookLeft>1.034&&g.left< -1.381)
  if(g.cooker){
    assert(g.cookRight-g.cookLeft>g.stoveWidth+.007)
    assert(g.right>g.cookRight)
  }
  for(const [role,on] of [['brewer',p.density>.219],['toaster',p.density>.514],
    ['cup',p.clutter>.127],['receipt',p.clutter>.232]]){
    assert.equal(items.some(i=>i.type===role),on,label+' '+role)
  }
  for(const [i,a] of items.entries()){
    roles.add(a.type)
    assert(a.left>.505&&a.right<g.right,label+' oven or mains plug obstructed')
    assert(a.right<g.cookLeft||a.left>g.cookRight)
    assert(a.back>.086&&a.front<.672)
    for(const b of items.slice(i+1)){
      const gap=Math.max(b.left-a.right,a.left-b.right,b.back-a.front,a.back-b.front)
      assert(gap>=.0049,label+' '+a.type+' and '+b.type)
    }
  }
}

function checkMesh(room){
  const {side:s,oven,end}=room.custom,{v}=room
  const g=kitchenPlan(room),trace=rays(room)
  const items=counterPlan(room,g),label=room.profile.seed+' '+g.name
  meshes++
  peak=Math.max(peak,v.length/12)
  const vertical=(q,d,z,Z)=>{
    probes++
    const x=oven+s*q
    return trace([x,end-d,z],[x,end-d,Z])
  }
  const height=(q,d,z,Z)=>{
    const hit=vertical(q,d,z,Z)
    assert(hit,label+' missing surface '+[q,d])
    return z+(Z-z)*hit.t
  }
  // The cutout, rolled rim, strainer and faucet live on different levels.
  for(const q of [-1.183,-.702])for(const d of [.283,.399,.516]){
    const h=height(q,d,.987,.651)
    assert(h>.744&&h<.922,label+' interrupted sink '+[q,d,h])
  }
  assert.equal(vertical(-.932,.385,.985,.734).m,370)
  assert.equal(vertical(-.932,.607,1.01,.917).m,367)
  assert.equal(vertical(-.932,.121,1.297,1.02).m,370)
  for(const q of [-.25,.25])for(const d of [.21,.352]){
    const h=height(q,d,.946,.909)
    assert(Math.abs(h-.941)<.0011,label+' unsupported oven')
  }
  for(const a of items){
    // Avoid the object itself by firing upward through the underside.
    const z=height(a.q,a.d,.9401,.9415)
    assert(Math.abs(z-.941)<.00065)
    const c=Math.cos(a.angle),t=Math.sin(a.angle)
    // Paired cups leave the centre of their shared footprint empty.
    const hit=a.type==='cups'?
      vertical(a.q+s*(.049*c-.035*t),a.d+.049*t+.035*c,1.392,.9414):
      vertical(a.q,a.d,1.392,.9414)
    assert(hit,label+' empty footprint '+a.type)
  }
  if(g.cooker){
    const hit=vertical(g.stove,.327,1.07,.842)
    assert.equal(hit?.m,365,label+' stove')
  }
  const power=room.profile.lighting<.11
  let lights=0,carafe=0
  for(let i=0;i<v.length;i+=12){
    const q=(v[i]-oven)*s,d=end-v[i+1],h=v[i+2],kind=v[i+6]
    if(q>g.left&&q<g.right&&d>.24&&d<.41&&h>1.42&&h<1.486&&kind===21)lights++
    if(kind===360)assert(h>.87&&h<.943)
    if(kind===372)carafe++
  }
  assert.equal(!!carafe,items.some(a=>a.type==='brewer'))
  if(power)assert.equal(lights,0)
  if(room.profile.lighting>.37)assert(lights)
}

function sweep(seed,controls,mesh){
  const {first,choose}=opening(new URLSearchParams({seed,start:'house'}),{})
  const route=itinerary(seed,first,choose,{...controls,layout:'original'})
  let prev,home
  for(let id=first-1;id<=first+2;id++){
    const spec={id,seed,choose:route(id),part:route.part(id),controls,
      entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}
    const room=prev=(mesh&&id===first?build:plan)(spec)
    if(id!==first&&id!==first+2)continue
    assert.equal(room.kind,'house')
    checkPlan(room)
    if(id===first){
      home=room.custom.home
      if(mesh)checkMesh(room)
    }else{
      assert.deepEqual(home,room.custom.home)
      assert(room.custom.returning)
    }
  }
}
for(let n=0;n<384;n++)sweep(Math.imul(0x9e3779b9,n)>>>0,profiles[n%profiles.length],false)
for(const [i,seed] of [2592,0,2591,7,2595,2594,2593,4294967295].entries())sweep(seed,profiles[i%profiles.length],true)
assert.deepEqual([...styles].sort(),['ash','linen','sage','utility'])
assert.deepEqual([...models].sort(),['narrow','none','wide'])
assert.deepEqual([...roles].sort(),['brewer','canister','cup','cups','fruit','receipt','toaster'])
console.log({plans,placements,meshes,probes,peak,styles:[...styles],models:[...models],roles:[...roles]})
