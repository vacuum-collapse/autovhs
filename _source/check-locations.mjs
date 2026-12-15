// Walk both mirrored arrangements and validate the generated mesh, not
// just the boxes used to build the path. Turning the camera around must
// have no influence on either the route or the machinery.
import assert from 'node:assert/strict'
import {location} from './test-opening.mjs'
import {rays} from './mesh-rays.mjs'
import {obstacles} from './mesh-clearance.mjs'
import {build} from './dist/build.js'
import {plan} from './dist/plan.js'
import {walker} from './dist/walker.js'
import {itinerary} from './dist/itinerary.js'
import {sectionSpec} from './dist/cue.js'
import {lightPlan} from './dist/fittings.js'
import {finishMask,selectFinishes} from './dist/palette.js'
import {crossingAt,locationTime} from './dist/on-location.js'
import {reflectionPlan,reflectiveFloor} from './dist/varnish.js'
import {locationLens} from './dist/gym-lens.js'

const {min,max,sin,cos,hypot}=Math
const choices={ferry:['dryWipers','cabinBells','slipSaucer','sisterShip'],
  studio:['drumDraw','weatherMap','rainRig','tallyChain']}
const seeds=[2592,...Array(+process.argv[2]||8).keys()]
const settings={panic:0,drift:1,zoom:1,clutter:1}
let paths=0,frames=0,fast=0,most=0,clearance=1,markers=0

// Check both sides of the opaque cut. A pane accidentally submitted as
// a wall will hide the rain rig or the seats behind the windscreen.
function surfaces(mesh){
  const {kind,id,depth,custom,v,i,opaque}=mesh
  const transparent=kind==='ferry'?[933,939,943,944,945]:[959,967,977,978,979]
  const counts=new Uint32Array(980)
  for(let k=0;k<i.length;k+=3){
    const m=v[i[k]*12+6]
    if(m<930)continue
    counts[m]++
    if((k>=opaque)!==transparent.includes(m))assert.fail(kind+' material '+m+' in wrong pass')
  }
  for(const m of transparent)assert(counts[m],kind+' missing material '+m)
  // Each printed face must have a matching rotating backing. A new
  // mask must preserve the physical print on every side of each drum.
  if(kind==='studio')assert.equal(counts[956],counts[979])
  const offset=217.406,finish={waxed:reflectiveFloor(mesh,0)}
  const room={kind,id,depth,custom,offset,mesh:finish}
  const sample=(x,y,level=.8,at=id)=>reflectionPlan([room],offset+y,level,{id:at,x:x*custom.sign})
  const mask=(x,y)=>locationLens({id,x:x*custom.sign,y:offset+y,z:1.55},[room],[])
  const visible=(lens,x,y)=>!lens.screen(custom.sign*x,y,.023,.023)
  if(kind==='studio'){
    assert.deepEqual(sample(-2.85,9.1),[0,.8])
    assert.deepEqual(sample(2.18,43.377),[0,.8])
    // Both sides of the production entrance. The weather board is
    // on the near side and the kitchen shows through the opening.
    const gallery=mask(7.36,18.86)
    assert(visible(gallery,10.2,17.54))
    assert(visible(gallery,7.36,34.41))
    assert(!visible(gallery,-5.43,29.683))
    assert(visible(mask(3.21,31.95),5.36,45.21))
    assert(visible(mask(4.73,64.14),4.73,58.4))
  }else{
    const hold=mask(-1.55,9.24)
    assert(visible(hold,-1.55,2.4))
    assert(!visible(hold,-7.11,2.4))
    assert.equal(mask(5.83,54.46),null,'nothing hides the crossing')
    assert.deepEqual(sample(-1.55,9.1),[0,.8])
    assert.deepEqual(sample(3.43,29.5),[0,0])
    assert.deepEqual(sample(1.98,50.14),[0,.8])
    const passing=custom.show.events.some(e=>e.kind==='sisterShip')
    assert.deepEqual(sample(5.83,54.46),passing?[-6.98,.8]:[0,0])
    assert.deepEqual(sample(5.83,54.46,0),[0,0])
    assert.deepEqual(sample(5.83,54.46,.8,id+1),[0,.8])
    assert.deepEqual(sample(1.98,63.41),[0,.8])
    for(const x of [3.62,3.64])assert(sample(x,53)[1]<.001,'fade before changing plane')
  }
}
for(const [start,full] of Object.entries(choices)){
  const signs=new Set(),variants=new Set(),optional=new Set()
  // The reference roll has a complete opening, then rejoins the
  // ordinary mix. An explicit full sequence still reaches every cue.
  const later=new Set()
  for(let epoch=1;epoch<=12;epoch++){
    const spec={choose:start,id:13+epoch*7,seed:2592,part:{epoch,theme:start==='ferry'?'hotel':'house'}}
    const cues=controls=>plan({...spec,controls}).custom.show.events.map(d=>d.kind)
    later.add(cues({}).join(' '))
    assert.deepEqual(cues({sequence:'full'}),full)
  }
  assert(later.size>2)
  for(const seed of seeds){
    const {spec,room}=location(start,seed,settings)
    const mesh=build({...spec,exportMesh:true,trace:false,compact:false})
    assert.deepEqual(room.path,mesh.path)
    assert.deepEqual(room.custom,mesh.custom)
    const verts=mesh.v.length/12
    assert(verts<245000&&mesh.opaque&&mesh.runs.length)
    most=max(most,verts)
    const scan=obstacles(mesh),ray=rays(mesh)
    surfaces(mesh)
    if(start==='ferry'){
      const side=room.custom.sign
      const sky=ray([side*5.91,56,1.58],[-side*18,96,26])
      assert.equal(sky?.m,938,'sky above the inboard wind lobby')
      for(const x of [.81,1.98,3.15])for(const edge of [-1.17,0,1.17]){
        const lobby=ray([side*x,66.19,1.68],[room.exit+edge,73.01,1.43])
        assert(lobby,'wind lobby must close the sight line to the next room')
      }
    }
    const mask=finishMask(mesh.v)
    assert(selectFinishes(mask,'#version 300 es\n').includes('NTW_'+start.toUpperCase()))
    const planned=room.custom.show.events.map(d=>d.kind)
    variants.add(planned.join(' '))
    signs.add(room.custom.sign)
    if(seed===2592)assert.deepEqual(planned,full)
    for(const k of full)if(!planned.includes(k))optional.add(k)
    const timeline=[]
    function walk(runAt,turned=false){
      const params=runAt==null?settings:{...settings,panic:1,runAt}
      const {room,rooms,first}=location(start,seed,params),c=room.custom
      const events=[]
      if(start==='studio'){
        const after=rooms.at(-1)
        if(seed===2592)assert.equal(after.kind,'house')
        if(after.kind==='house')assert.deepEqual(after.custom.home,c.home)
        assert.equal(c.result,400+c.home.day)
      }
      const op=walker(seed,(key,d)=>{
        if(key==='route'&&d.background&&d.id===first)events.push([d.kind,d.t])
      },first)
      if(turned)op.drag(2.94,-.4,true)
      assert.deepEqual(locationTime(c,0,9).tracks,[-100,-100,-100,-100])
      let exited=false
      for(let i=0;i<120*72;i++){
        const f=op.advance(1/72,rooms)
        if(f.id!==first){exited=true;break}
        frames++
        if(f.panicAge>=0)fast++
        assert(Number.isFinite(f.x+f.y+f.z+f.yaw+f.pitch+f.roll+f.progress+f.speed))
        if(i%4===0&&!turned){
          const {gap,closest}=scan(f.x,f.y,.56)
          clearance=min(clearance,gap)
          if(gap<.29)assert.fail(JSON.stringify({start,seed,runAt,x:f.x,y:f.y,t:f.t,gap,closest}))
        }
        if(i%72===0&&!turned){
          assert(ray([f.x,f.y,.118],[f.x,f.y,-.087]),'no floor at '+[start,seed,f.t,f.x,f.y])
          const {state,tracks,motion}=locationTime(c,f.t,8.14)
          assert.deepEqual(state.slice(0,2),[c.sign,8.14])
          assert([...tracks,...motion,...state].every(Number.isFinite))
          for(const d of c.show.events)if(d.slot>=0)
            assert.equal(tracks[d.slot],d.t==null?-100:f.t-d.t)
          if(start==='ferry')assert.equal(motion[0],crossingAt(tracks[2]))
        }
        if(runAt==null&&i%60===0){
          const pose=[f.x,f.y,f.progress]
          if(turned)assert.deepEqual(pose,timeline[i/60])
          else timeline.push(pose)
        }
        if(runAt==null&&seed===2592&&!turned&&f.action==='setWindow'&&f.speed<.05&&i%24===0){
          const x=c.sign*4.86,y=45.35,z=1.664,dx=x-f.x,dy=y-f.y,dz=z-f.z
          const dot=(cos(f.pitch)*(sin(f.yaw)*dx+cos(f.yaw)*dy)+sin(f.pitch)*dz)/hypot(dx,dy,dz)
          if(dot>.95){
            assert(!ray([f.x,f.y,f.z],[x,y,z]),'sightline through the kitchen')
            markers++
          }
        }
      }
      assert(exited,JSON.stringify({seed,start,runAt}))
      assert.deepEqual(events.map(([k])=>k),planned)
      assert.deepEqual(events,c.show.events.map(d=>[d.kind,d.t]))
      paths++
      return events
    }
    const main=walk(null)
    assert.deepEqual(walk(null,true),main)
    walk(0)
    walk(9.8)
  }
  console.log(start,variants.size,signs,optional)
  assert(variants.size>2&&signs.size===2)
  assert.equal(optional.size,4)
}
assert(fast>0&&markers>0)
console.log({paths,most,frames,markers,fast,clearance})

// A direct opening skips the entrance dogleg. Approach through the
// preceding room too, with its own turn, stride and running state.
// On this roll the turn by pillar B used to pass within 28 cm.
{
  const seed=49,first=13,story=itinerary(seed,first,'school',{...settings,layout:'original'})
  const specs=[],visited=new Set()
  let prev
  for(let i=0;i<54;i++){
    const spec=sectionSpec(prev,first,story,seed,settings)
    specs.push(spec)
    prev=plan(spec)
  }
  for(let i=2;i<specs.length-2;i++){
    const spec=specs[i]
    if(!choices[spec.choose])continue
    const scan=obstacles(build({...spec,exportMesh:true,trace:false,compact:false}))
    for(const controls of [settings,{...settings,panic:1,runAt:6.43}]){
      const rooms=specs.slice(i-2,i+3).map(s=>lightPlan({...s,controls}).room)
      const op=walker(seed,()=>{},spec.id-1)
      let entered=false,exited=false
      for(let j=0;j<196*72;j++){
        const f=op.advance(1/72,rooms)
        if(f.id>spec.id){exited=true;break}
        if(f.id!==spec.id)continue
        entered=true
        if(j%3)continue
        const {gap}=scan(f.x,f.y,.56)
        assert(gap>=.29,JSON.stringify({name:spec.choose,seed,id:f.id,x:f.x,y:f.y,gap}))
      }
      assert(entered&&exited)
    }
    visited.add(spec.choose)
  }
  assert.deepEqual(visited,new Set(Object.keys(choices)))
}
