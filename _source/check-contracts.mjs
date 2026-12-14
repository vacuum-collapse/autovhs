import assert from 'node:assert/strict'
import {plan,classicRooms} from './dist/plan.js'
import {roomProfile,readControls} from './dist/profile.js'
import {dyeBook,officeDyes} from './dist/dyes.js'
import {walker} from './dist/walker.js'
import {itinerary} from './dist/itinerary.js'
import {sectionSpec} from './dist/cue.js'
import {lightPlan} from './dist/fittings.js'
import {build} from './dist/build.js'
import {boundRuns} from './dist/frustum.js'
import {tapeSearch} from './dist/settings.js'

const parse=s=>readControls(new URLSearchParams(s))
assert.deepEqual(parse('hue=toString&colour=lilac'),{})
assert.deepEqual(parse('hue=red&colour=0'),{hue:'red',colour:0})
let dyed=0
const ranges=new Set(),types=new Set()
for(let i=0;i<3200;i++){
  const kind=classicRooms[i%classicRooms.length]
  const p=roomProfile(i,13,kind),room={id:13,kind,profile:p}
  const choice=officeDyes(room)
  if(choice){
    dyed++
    types.add(p.paintRun)
    ranges.add(p.hue)
    for(const k of ['wall','floor','rail'])assert(choice[k].every(v=>v>0&&v<1))
  }else assert.equal(p.hue,'neutral')
  room.profile=roomProfile(i,13,kind,{},parse('classic'))
  assert(!officeDyes(room))
  room.profile=roomProfile(i,13,kind,{},parse('colour=0'))
  assert(!officeDyes(room))
  assert(!officeDyes({...room,custom:{},profile:p}))
}
assert(dyed>501&&dyed<1600)
assert.equal(types.size,4)
assert.equal(ranges.size,7)
const master={id:13,seed:2592,choose:'reception'}
const base=plan({...master,controls:{layout:'linked'}})
for(const name of ['neutral',...Object.keys(dyeBook)]){
  const controls=parse('layout=linked&hue='+name)
  assert.deepEqual(parse(tapeSearch({name:'reception',seed:2592,controls})),controls)
  const room=plan({...master,controls})
  assert.equal(room.profile.hue,name)
  for(const key of ['walls','path','props','spills','lights','lease'])assert.deepEqual(room[key],base[key])
}

function window(seed,overrides){
  const controls={layout:'linked',...overrides},first=13
  const story=itinerary(seed,first,'reception',controls)
  const pre=lightPlan(sectionSpec(null,first,story,seed,controls)).room
  const spec=sectionSpec(pre,first,story,seed,controls),room=lightPlan(spec).room
  return {room,spec,pre,story}
}
let counters=0,sliding=0,visits=0
for(let seed=0;seed<133;seed++){
  const {room}=window(seed)
  const list=room.lease.trims.filter(q=>q.hatch)
  counters+=list.length
  const p=room.lease.shutter
  if(!p)continue
  sliding++
  if(p.revisit)visits++
  const q=list.find(q=>q.edge===p.edge)
  assert(q)
  assert(p.trigger>0&&p.trigger<room.length-1)
  if(p.revisit)assert(p.trigger>p.approach&&p.trigger<p.returnAt-3.1)
  assert(p.travel>0&&p.travel<1.98)
  assert.equal(p.vertical,q.vertical)
  // The moving pane never leaves the frame, even at full extension.
  const lo=p.side===1?(q.a+q.b)*.5-.094:q.a+.035
  const hi=p.side===1?q.b-.035:(q.a+q.b)*.5+.094
  for(const t of [0,.333,.77,1]){
    assert(lo-p.side*t*p.travel>=q.a+.0349)
    assert(hi-p.side*t*p.travel<=q.b-.0349)
  }
}
assert(sliding>50&&visits>=17)
let frames=0,vertices=0
for(const seed of [2592,35]){
  const {pre,room,spec,story}=window(seed)
  const p=room.lease.shutter
  assert(p)
  assert.equal(window(seed,{weirdness:0}).room.lease.shutter,undefined)
  const player=walker(seed,()=>{},13)
  const rooms=[pre,room,lightPlan(sectionSpec(room,13,story,seed,spec.controls)).room]
  let last=-1,ready=false
  for(let n=0;n<72*126;n++){
    const f=player.advance(1/72,rooms)
    frames++
    if(f.id!==13)break
    if(f.hatchTime>=0){
      assert(f.progress+.001>=p.trigger)
      if(!ready){assert.equal(f.hatchTime,0);ready=true}
      else assert(Math.abs(f.hatchTime-last-1/72)<1e-8)
      if(f.hatchTime>p.span+.3)break
      last=f.hatchTime
    }else assert(!ready)
  }
  assert(ready)
  const mesh=build({...spec,trace:false,compact:false})
  for(let i=6;i<mesh.v.length;i+=12)if(mesh.v[i]===752||mesh.v[i]===753)vertices++
  assert(vertices>0)
  assert(boundRuns(mesh))
}
console.log({dyed,ranges:[...ranges],counters,sliding,visits,frames,vertices})
