// node check-stacks.mjs [seed ...]
// Retain check-library.mjs for the original helix. Here both the link
// and its lower passage occupy the same XY coordinates.
import assert from 'node:assert/strict'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {libraryHeight,libraryCeiling} from './dist/library.js'
import {stacksZone} from './dist/stacks-plan.js'
import {plan,at} from './dist/plan.js'
import {build} from './dist/build.js'
import {walker} from './test-choreography.mjs'
import {fullLens} from './test-telephoto.mjs'
import {rays} from './mesh-rays.mjs'
import {printUV} from './dist/printing.js'
import {reflectionPlan} from './dist/varnish.js'
import {walkingLine} from './dist/footpath.js'
import {flightLine} from './dist/flight-path.js'
import {decisions} from './dist/decisions.js'
const {abs,min,max,hypot}=Math
const ids=process.argv.slice(2).map(Number)
const seeds=ids.length?ids:[15,2,11,17,4,12]
const booked=new Map([[2592,null],[13,null],[16,null],[19,null],[15,'vault'],[11,'annex'],[4,'link']])
const low={material:'yellow',cleanliness:1,age:0,wear:0,density:0,clutter:0,disorder:0,complexity:0,ornament:0,lighting:1,weirdness:0,zoom:0}
const high={material:'wood',cleanliness:0,age:1,wear:1,density:1,clutter:1,disorder:1,complexity:1,ornament:1,lighting:0,weirdness:1}
const extras=[{},low,high,{material:'paint',density:1,weirdness:.7,clutter:.18},{material:'tile',age:1,cleanliness:1,wear:0,zoom:1}]
const key=(u,v)=>[u.toFixed(5),v.toFixed(5)].join()
const print=new Map()
for(const item of ['history','branch','thursday','friday','northgate','rules','pressEvents','pressNotices'])
  for(const u of [0,1])for(const v of [0,1])print.set(key(...printUV(item,u,v)),item)
assert.equal(print.size,32,'eight separate 4-corner spreads')
const variants=new Set(),styles=new Set(),direction=new Set(),surfaces=new Set(),lengths=[],levels=[]
let runs=0,deviation=0,layouts=0,frames=0,routes=0,meshes=0,checks=0,headroom=Infinity,peak=0,cases=0,volumes=0

function survey(seed,controls,mesh=false){
  const {first,choose}=opening(new URLSearchParams({seed,start:'library'}),{})
  const n=itinerary(seed,first,choose,controls)
  const before=plan({id:first-1,seed})
  const spec={seed,id:first,choose:n(first),part:n.part(first),entry:before.exit,last:before.kind,controls}
  const hall=(mesh?build:plan)(spec)
  const c=hall.custom
  if(booked.has(seed))assert.equal(c.branch||null,booked.get(seed),seed+' changed branch')
  if(!c.branch)return []
  const after=plan({seed,id:first+1,choose:n(first+1),part:n.part(first+1),entry:hall.exit,last:hall.kind,controls})
  assert.equal(hall.kind,'library')
  assert.deepEqual(c,plan(spec).custom,seed+' changed layout on re-entry')
  const note=seed+' '+c.branch+' '+(controls.material||'auto')
  const desired=['bookDrop','readingLight','dateDue']
  if(c.turn)desired.push('lateEdition')
  assert.deepEqual(c.stops.map(q=>q.type),desired)
  assert.ok(c.rooms.every(r=>r.x0<r.x1&&r.y0<r.y1&&r.roof>r.z+2.291),note+' invalid volume')
  assert.ok(c.slabs.every(r=>r.x0<r.x1&&r.y0<r.y1&&Number.isFinite(r.z+r.depth)))
  assert.equal(c.flights.length,4)
  assert.ok(abs(c.flights.reduce((a,f)=>a+f.rise*f.count,0))<1e-6,note+' grades')
  assert.ok(c.exitStart<hall.depth-2.962,note+' short exit')
  assert.ok(c.vault?c.deck< -2.52:c.deck>3.1)
  if(controls.weirdness===0)assert.ok(!c.turn)
  if(c.link){
    const q=c.link
    assert.ok(q.stepFace-q.Y1>q.h+.33&&q.Y0-q.h>c.south+2.5)
  }
  if(c.vault){
    assert.ok(c.vault.panes.columns===3&&c.vault.panes.rows>4)
    for(const a of c.cases){
      assert.ok(a.width>.525&&a.length>2.91)
      assert.ok(a.y+a.width*.5<c.vault.end-2.001)
      for(const b of c.cases)if(a!==b&&a.side===b.side){
        assert.ok(abs(a.y-b.y)>(a.width+b.width)*.5)
      }
    }
  }
  layouts++
  lengths.push(hall.length)
  levels.push(c.deck)
  variants.add(c.branch)
  styles.add(c.mode)
  direction.add(c.sign)
  cases=max(cases,c.shelves.length)
  if(mesh){
    const {v,i,banks,opaque}=hall
    assert.ok(v.every(Number.isFinite)&&v.length%12===0&&i.length%3===0,note+' invalid vertices')
    assert.ok(banks.length===v.length/3&&i.every(k=>k<v.length/12),note+' invalid indices')
    const parts=new Map(),plates=new Set(),carriages=new Set(),floorTiles=new Set()
    let count=0
    for(let n=0;n<v.length;n+=12){
      const m=v[n+6],u=v[n+7],w=v[n+8]
      parts.set(m,(parts.get(m)||0)+1)
      if(m===244&&w===0&&Number.isInteger(u))count++
      if(m===600||m===781||m===782){
        const id=print.get(key(u,w))
        if(id)plates.add(id)
      }
      if(m===783){
        assert.ok(u>=0&&u<=.162&&w===c.sign,note+' dangling chain')
        assert.ok(abs(v[n+2]+u-c.lamp.z+.042)<.00001,note+' broken chain')
      }
      if(m===784)carriages.add(Math.floor(.5*u+.5))
      if(m===760&&v[n+5]>.9)floorTiles.add(Math.floor(u*.5)+','+Math.floor(w*.5))
      if(m===780){
        assert.ok(u>=0&&u<=1&&w>=0&&w<=1)
        assert.ok(abs(v[n]-c.paper.x-.432*u)<.00001,note+' fold slips off its hinge')
      }
    }
    for(const m of [129,242,244,246,247,248,249,250,251,252,253,257,600,777,783])
      assert.ok(parts.has(m),note+' missing material '+m)
    assert.equal(parts.has(780),c.turn,note+' page')
    assert.equal(parts.has(782),c.turn,note+' facing issue')
    assert.equal(parts.has(259),hall.profile.weirdness>.24,note+' stamp')
    assert.ok(plates.has('rules')&&plates.has('thursday')&&plates.has('northgate'),note+' posters '+[...plates])
    assert.ok(plates.has('pressEvents'),note+' events page')
    assert.equal(plates.has('friday'),c.turn,note+' publication date')
    if(c.vault){
      assert.ok(parts.has(760)&&parts.has(769)&&parts.has(784),note+' glass floor and shelving')
      assert.equal(carriages.size,c.cases.length,note+' wheel carriers')
      assert.equal(floorTiles.size,c.vault.panes.columns*c.vault.panes.rows,note+' tile count')
    }else assert.ok(parts.has(773)&&parts.has(774),note+' acoustic tiles')
    volumes=max(volumes,count)
    peak=max(peak,v.length/12)
    assert.ok(v.length/12<223000,note+' mesh budget')
    hall.ray=rays({v,i,opaque})
    meshes++
  }
  const elevation=(x,y,s)=>libraryHeight(hall,x,y,s)
  assert.ok(abs(elevation(hall.entry,0,0))<1e-5&&abs(elevation(hall.exit,hall.depth,hall.length))<1e-5)
  let last=0,lastPolish=null
  const projector={...hall,offset:8.51,mesh:{waxed:true}}
  const reflected=[projector]
  const layers=new Set()
  for(let s=.021;s<hall.length;s+=.126){
    const [x,y]=at(hall,s),z=elevation(x,y,s),H=libraryCeiling(hall,x,y,s)
    const station=note+' '+JSON.stringify([s,x,y,z].map(n=>n.toFixed(3)))
    assert.ok(H-z>2.283,station+' headroom')
    assert.ok(abs(z-last)<.106,station+' step from '+last)
    last=z
    headroom=min(headroom,H-z)
    const zone=stacksZone(hall,x,y,s)
    assert.ok(zone,station+' left the building')
    surfaces.add(zone.material)
    if(!mesh)continue
    const lens={id:hall.id,x,progress:s}
    const [plane,amount]=reflectionPlan(reflected,y+projector.offset,1,lens)
    assert.ok(amount>=0&&amount<=1,station+' floor polish')
    assert.ok(plane===0||plane===2*c.deck,station+' reflection height')
    if(abs(z/c.deck-.5)<.076)assert.equal(amount,0,station+' reflection between floors')
    if(lastPolish&&lastPolish.amount>0&&amount>0)assert.equal(plane,lastPolish.plane,station+' plane jump')
    if(amount>.951)layers.add(plane)
    lastPolish={plane,amount}
    const floor=hall.ray([x,y,z+.227],[x,y,z-.227])
    const shift=floor?.t*.454-.227
    assert.ok(floor&&abs(shift)<.113,station+' floor '+JSON.stringify(floor))
    checks++
    const [X,Y]=at(hall,min(s+.063,hall.length)),edge=.201/max(.00001,hypot(X-x,Y-y))
    for(const k of [0,-1,1]){
      const U=x+k*edge*(Y-y),V=y-k*edge*(X-x)
      const collision=hall.ray([U,V,z+(k?.367:.167)],[U,V,z+(k?1.887:1.946)])
      assert.ok(!collision,station+' shoulder '+k+' '+JSON.stringify(collision))
      checks++
    }
  }
  if(mesh){
    if(controls.material!=='yellow'){
      assert.ok(layers.has(0),note+' entrance has no level reflection')
      if(c.vault||c.annex||controls.material==='wood')assert.ok(layers.has(2*c.deck),note+' upper mirror')
    }
    const zero=reflectionPlan(reflected,projector.offset+2,0,{id:hall.id,x:hall.entry,progress:2})
    assert.equal(zero[1],0)
  }
  return [before,hall,after]
}

function inspect(rooms,mild,tele){
  const h=rooms[1],c=h.custom,note=h.seed+' '+c.branch+' '+(mild?'reduced':'normal')
  const calls=[],seen=new Set()
  globalThis.matchMedia=()=>({matches:mild})
  const w=(tele?fullLens:walker)(h.seed,(kind,d)=>{
    if(kind==='route'&&c.stops.some(q=>d.kind===q.type))calls.push(d.kind)
  },h.id)
  const hz=mild?96:72
  const shot=(f,p,name)=>{
    const dx=p.x-f.x,dy=p.y-f.y,dz=p.z-f.z
    const q=dx*Math.sin(f.yaw)+dy*Math.cos(f.yaw)
    const dot=(q*Math.cos(f.pitch)+dz*Math.sin(f.pitch))/hypot(dx,dy,dz)
    if(dot<.975||seen.has(name))return
    if(h.ray){
      const hit=h.ray([f.x,f.y,f.z],[p.x,p.y,p.z])
      assert.ok(!hit||hit.t>.918,note+' obscured '+name+' '+JSON.stringify(hit))
      checks++
    }
    seen.add(name)
  }
  let passed=false,last
  for(let i=0;i<151*hz;i++){
    const f=w.advance(1/hz,rooms)
    frames++
    assert.ok(Number.isFinite(f.x+f.y+f.z+f.roll+f.pitch+f.yaw+f.focus+f.zoom),note+' invalid frame')
    if(f.id!==h.id){passed=true;break}
    if(last){
      assert.ok(f.encounter>=last.encounter,note+' clock reversal')
      assert.ok(hypot(f.x-last.x,f.y-last.y,f.z-last.z)<.147,note+' camera skip')
    }
    last=f
    if(f.speed>.03)continue
    if(f.action==='bookDrop'&&f.encounter>3.32&&(!tele||f.zoom>1.63))shot(f,{...c.drop,y:c.drop.y-.285,z:1.003},'book')
    if(f.action==='readingLight'&&f.encounter>97.41&&(!tele||f.zoom>1.64))shot(f,c.lamp,'lamp')
    if(f.action==='dateDue'&&f.encounter>195.73&&(!tele||f.zoom>2.03))shot(f,{...c.ledger,x:c.ledger.x+.091,z:c.deck+.79},'stamp')
    if(f.action==='lateEdition'&&f.encounter>291.61&&(!tele||f.zoom>1.84))shot(f,
      {...c.paper,x:c.paper.x+.191,y:c.paper.y+.084,z:c.paper.z+.053},'edition')
  }
  assert.ok(passed,note+' stalled')
  assert.deepEqual(calls,c.stops.map(q=>q.type))
  assert.equal(seen.size,c.turn?4:3,note+' only saw '+[...seen])
  routes++
}
function offsetCheck(rooms){
  const [before,hall,after]=rooms
  const body={...hall,profile:{...hall.profile,drift:1}}
  const note=hall.seed+' '+body.custom.branch
  const marks=decisions(body,()=>{},false).marks
  const slow=walkingLine(body,marks),fast=flightLine(body)
  assert.ok(slow&&fast,note+' missing walking line')
  for(const line of [slow,fast]){
    let sweep=0
    for(let s=.021;s<body.length;s+=.202){
      const [x,y]=line(body,s),[A,B]=at(body,s),z=libraryHeight(body,x,y,s)
      const [X,Y]=line(body,min(body.length,s+.031))
      const q=.229/max(.00001,hypot(X-x,Y-y))
      const d=hypot(x-A,y-B)
      sweep=max(sweep,d)
      const station=note+' '+JSON.stringify([s,x,y,z].map(n=>n.toFixed(3)))
      assert.ok(d<=body.custom.walkMargin+.0001,station+' lateral shift')
      const support=hall.ray([x,y,z+.171],[x,y,z-.171])
      assert.ok(support&&abs(support.t-.5)<.377,station+' foot over edge')
      checks++
      for(const k of [-1,1]){
        const u=x+k*q*(Y-y),v=y-k*q*(X-x)
        const hit=hall.ray([u,v,z+.321],[u,v,z+1.903])
        assert.ok(!hit,station+' shoulder '+JSON.stringify(hit))
        checks++
      }
    }
    assert.ok(sweep>.038,note+' static footsteps')
    deviation=max(deviation,sweep)
  }
  // Start in an aisle or interrupt the operator during a close study.
  for(const runAt of [1.73,5.49,23.44,47.73]){
    globalThis.matchMedia=()=>({matches:false})
    body.profile={...body.profile,panic:1,runAt}
    const calls=[],walk=walker(body.seed,(kind,p)=>{
      if(kind==='route'&&body.custom.stops.some(q=>q.type===p.kind))calls.push(p.kind)
    },body.id)
    const actual=[before,body,after]
    let last,passed=false,peakSpeed=0
    for(let j=0;j<90*72;j++){
      const f=walk.advance(1/72,actual)
      frames++
      if(f.id!==body.id){passed=true;break}
      if(last){
        assert.ok(hypot(f.x-last.x,f.y-last.y,f.z-last.z)<.176,note+' skipped while fleeing')
        assert.ok(f.encounter>=last.encounter,note+' clock reversal on running')
      }
      last=f
      if(f.panic<.37)continue
      peakSpeed=max(peakSpeed,f.speed)
      const z=libraryHeight(body,f.x,f.y,f.progress)
      assert.ok(f.z>z+.724&&f.z<z+2.151,note+' eye height over stairs')
      if(j%9===0){
        const hit=hall.ray([f.x,f.y,z+.369],[f.x,f.y,z+1.925])
        assert.ok(!hit,note+' sprint into '+JSON.stringify(hit))
        checks++
      }
    }
    assert.ok(passed&&peakSpeed>2.381,note+' failed to run through at '+runAt)
    assert.equal(calls.length,new Set(calls).size,note+' repeated an abandoned cue')
    runs++
  }
}

for(const id of [2592,13,16,19])assert.equal(survey(id,{}).length,0)
for(let n=0;n<Number(process.env.SURVEY||168);n++)survey(n,extras[n%extras.length])
for(const id of seeds){
  for(const controls of [{zoom:1},low,high]){
    const rooms=survey(id,controls,!!process.env.ALL_MESH||controls.zoom===1)
    if(!rooms.length)continue
    for(const mild of [false,true])inspect(rooms,mild,controls.zoom===1)
    if(process.env.RUSH&&controls.zoom===1)offsetCheck(rooms)
  }
}
assert.ok(routes,'choose a seed from one of the new wings')
console.log({seeds,layouts,meshes,routes,runs,deviation,checks,frames,peak,cases,volumes,headroom,
  length:[min(...lengths),max(...lengths)],z:[min(...levels),max(...levels)],
  variants:[...variants],styles:[...styles],surfaces:[...surfaces],direction:[...direction]})

