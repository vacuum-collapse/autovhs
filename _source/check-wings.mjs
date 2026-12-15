// Exercise the three continuous walks in STORYBOARD.md, including the
// preceding room that establishes each entrance. No browser is required.
import assert from 'node:assert/strict'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {build} from './dist/build.js'
import {plan} from './dist/plan.js'
import {fullLens} from './test-telephoto.mjs'

const stories=[
  {start:'school',rooms:['school','pool','stairs'],actions:['schoolBell','gym','echoBell','water','ascent'],
   sounds:['schoolBell','gym','bleachers','echoBell','water','landing']},
  {start:'hotel',rooms:['hotel','atrium','concourse'],actions:['bolt','atrium','vista','board','release','apron','duplicate'],
   sounds:['sleeve','bolt','atrium','vista','board','release']},
  {start:'security',rooms:['assembly','ramp','undercroft'],actions:['surveillance','camera','ramp','crush','machine'],
   sounds:['surveillance','camera','ramp','crush','machine']}
]
let meshes=0,frames=0,runs=0
function checkMesh(room){
  const {kind,v,i,banks,opaque,waterCount}=room
  const stop=opaque+waterCount
  assert.ok(v.length>0&&v.length%12===0&&v.every(Number.isFinite),kind+' vertex data')
  assert.ok(opaque>0&&stop<=i.length&&![i.length,opaque,waterCount].some(n=>n%3!==0),kind+' draw ranges')
  assert.equal(banks.length,v.length/3,kind+' lighting weights')
  const sources=new Set(),receivers=new Set()
  for(let n=0;n<i.length;n++){
    const j=i[n]*12,m=v[j+6]
    assert.ok(j<v.length,kind+' invalid index')
    assert.equal(m===24,n>=opaque&&n<stop,kind+' misplaced water')
    if(m===24)assert.ok(Math.abs(v[j+2]-room.custom.waterCue.z)<.001,'water at wrong elevation')
  }
  if(kind==='school'){
    for(let n=0;n<banks.length;n++)if(banks[n]>25){
      const m=v[(n>>2)*12+6]
      if(m===6)sources.add(n%4)
      else if(v[(n>>2)*12+2]<1.9)receivers.add(n%4)
    }
    assert.ok(sources.size>1&&receivers.size>1,'multiple working light banks needed')
  }
  if(kind==='pool'){
    assert.ok(waterCount>0&&room.custom.basins.length>=2,'empty baths')
    assert.ok(room.custom.ladders.length+room.custom.steps.length>=2,'missing pool access')
    assert.ok(v.some((z,n)=>n%12===2&&z<room.custom.waterCue.z-.65),'no submerged floor')
  }
  delete room.v;delete room.i;delete room.banks
  meshes++
  return {sources,receivers}
}
function generate(story,seed){
  const {first,choose}=opening(new URLSearchParams({seed,start:story.start}),{})
  const next=itinerary(seed,first,choose,{layout:'original'}),rooms=[]
  for(let id=first-1;id<=first+story.rooms.length;id++){
    const prev=rooms.at(-1),selected=id>=first&&id<first+story.rooms.length
    const spec={seed,id,choose:next(id),entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}
    const room=(selected?build:plan)(spec)
    assert.equal(room.entry,spec.entry,'misaligned join')
    if(selected){
      assert.equal(room.kind,story.rooms[id-first],story.start+' route')
      room.testPower=checkMesh(room)
    }
    rooms.push(room)
  }
  return rooms
}
// The dot product is independent of aspect ratio. Require that a target
// comes near the optical axis during a hold, allowing for handheld drift.
function facing(f,p){
  const dx=p.atX-f.x,dy=p.atY-f.y,dz=p.z-f.z
  const along=dx*Math.sin(f.yaw)+dy*Math.cos(f.yaw)
  return (along*Math.cos(f.pitch)+dz*Math.sin(f.pitch))/Math.hypot(dx,dy,dz)
}
function run(story,rooms,seed,mild){
  globalThis.matchMedia=()=>({matches:mild})
  const label=story.start+' '+seed+(mild?' reduced':' normal')
  const sounds=[],holds=new Set(),framed=new Set(),sideways=new Set(),zoomed=new Set()
  const first=rooms[1].id
  const walk=fullLens(seed,(type,d)=>{
    if(type==='route')sounds.push(d.kind)
    if(type==='step'&&d.wet)wetSteps++
    if(type==='relay')switches++
  },first)
  let prev,cut=false,restored=false,low=Infinity,wetSteps=0,switches=0,entered=false
  const hz=mild?96:72
  for(let j=0;j<hz*300;j++){
    const f=walk.advance(1/hz,rooms),r=rooms[f.id-first+1]
    frames++
    assert.ok([f.x,f.y,f.z,f.yaw,f.pitch,f.roll,f.zoom,f.focus,f.exposure].every(Number.isFinite),label+' camera')
    assert.ok(f.power.length===4&&f.power.every(p=>p>=0&&p<=1),label+' bad voltage')
    if(prev){
      const dy=f.y-prev.y+(f.id===prev.id?0:rooms[prev.id-first+1].depth)
      assert.ok(Math.hypot(f.x-prev.x,dy,f.z-prev.z)<.16,label+' camera jump in '+r.kind)
    }
    prev=f
    if(f.id===first+story.rooms.length){entered=true;break}
    if(r.kind==='school'){
      const bank=f.power.findIndex(p=>p<.65)
      if(bank>=0){
        assert.ok(f.power.some(p=>p>.9),'no lit bank')
        assert.ok(r.testPower.sources.has(bank)&&r.testPower.receivers.has(bank),'switch disconnected from scene')
        cut=true
      }else if(cut&&f.power.every(p=>p>.99))restored=true
    }
    if(['stairs','ramp'].includes(r.kind))low=Math.min(low,f.z)
    if(f.speed>.35&&Math.abs(Math.sin(f.yaw))>.87)sideways.add(r.kind)
    if(f.action&&f.speed<.015){
      holds.add(f.action)
      const aim=r.custom.stops?.find(p=>p.type===f.action)
      if(aim&&facing(f,aim)>.95)framed.add(f.action)
      if(f.zoom>1.3)zoomed.add(f.action)
    }
  }
  assert.ok(entered,label+' failed to leave wing')
  assert.deepEqual([...holds].filter(k=>story.actions.includes(k)),story.actions,label+' stops')
  const expected=story.sounds.map(k=>k==='landing'?rooms[3].custom.focal.scene:k)
  assert.deepEqual(sounds.filter(k=>expected.includes(k)),expected,label+' sound order')
  for(const k of ['school','atrium','ramp'])if(story.rooms.includes(k))assert.ok(sideways.has(k),label+' missing turn')
  for(const k of ['gym','echoBell','ascent','atrium','vista','surveillance','camera','ramp']){
    if(!story.actions.includes(k))continue
    assert.ok(framed.has(k),label+' missed target '+k)
    if(k!=='vista')assert.ok(zoomed.has(k),label+' missed zoom '+k)
  }
  if(story.start==='school'){
    assert.ok(cut&&restored&&switches>=2,label+' lights and relay')
    assert.equal(wetSteps>0,!!rooms[2].custom.wash,label+' wet footsteps')
    assert.ok(low<.5&&prev.z>1.1,label+' stairs failed to descend and return')
  }
  if(story.start==='security'){
    assert.ok(rooms[1].custom.cctv,label+' missing security camera')
    assert.ok(low< -1.05&&prev.z>1.1,label+' ramp failed to descend and return')
  }
  runs++
}
const seeds=process.argv.length>2?process.argv.slice(2).map(Number):[2592,2578]
for(const seed of seeds)for(const story of stories){
  const rooms=generate(story,seed)
  for(const mild of [false,true])run(story,rooms,seed,mild)
}
console.log({runs,meshes,frames,seeds})
