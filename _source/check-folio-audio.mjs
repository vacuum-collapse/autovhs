import assert from 'node:assert/strict'
import {bench} from './art/audio/bench.mjs'
import {folioArc} from './dist/salon-registre.js'
import {mechanicalCues,movingMechanism,mechanism} from './dist/mechanics.js'
import {queueVisit,visitAge} from './dist/cue-order.js'
import {transmission} from './dist/acoustic.js'

const params='layout=original&sequence=full&panic=0&drift=1&zoom=1'
const rate=24000
const near=(x,y)=>assert(Math.abs(x-y)<1e-8,`${x} vs ${y}`)
const db=(wave,t,d)=>{
  const left=Math.round((t-.62)*rate)
  const segment=wave.subarray(left,left+Math.round(d*rate))
  return 10*Math.log10(segment.reduce((v,s)=>v+s*s,0)/segment.length+1e-16)
}
const changes=new Set(),orientations=new Set()
let pages=0,poses=0,joins=0,doors=0
for(const seed of [2578,2580,2584,2595,2596,2607,2592,2587,2590]){
  const b=bench('salon',seed,params),r=b.room,c=r.custom
  const p=c.stops.find(q=>q.type==='folio'),q=mechanicalCues(r)
  const page=q.find(s=>s.kind==='folioPage')
  if(!p){
    assert([2592,2587,2590].includes(seed))
    assert(!page)
    continue
  }
  pages++
  orientations.add(c.sign)
  assert.equal(q[0],page)
  assert.equal(page.visit,0)
  assert.equal(page.mark,100)
  assert.equal(q.filter(s=>s.kind==='hinge').length,12)
  assert(q.slice(1).every(s=>s.visit===1&&s.mark===0))
  const press=q.find(s=>s.kind==='lever')
  assert.equal(visitAge(press,101,queueVisit(q,101)),-1)
  assert.equal(visitAge(page,.31,queueVisit(q,.31)),Infinity)
  assert.equal(visitAge(press,.31,queueVisit(q,.31)),.31)
  const data=mechanism(page)(),tick=mechanism(page)
  let ref
  while(!ref)ref=tick(0)
  assert.deepEqual(ref,data)
  assert(data.every(x=>Math.abs(x)<.161))
  assert(db(data,.65,.14)>-64)
  assert(db(data,1.52,.47)>-51)
  assert(db(data,2.4,.11)>db(data,2.53,.1)+7)
  assert(db(data,2.61,.12)<-55)
  changes.add(db(data,2.393,.122))
  const f={id:r.id,x:p.x,y:p.y,z:1.415,yaw:0}
  const source={...page}
  for(let i=0;i<172;i++){
    const a=page.at+i*page.span/171
    const [dx,dz]=folioArc(a-100)
    Object.assign(source,movingMechanism(source,c,a))
    near(source.x,p.atX+dx)
    near(source.y,p.atY+.338*.04)
    near(source.z,p.z+dz)
    assert(Math.abs(source.x-p.atX)<.224&&source.z>=p.z-.0005)
    assert(transmission(source,{...f,encounter:a},b.rooms).gain>.27)
    poses++
  }
  near(source.x,p.atX-.28*.79)
  if(seed===2578||seed===2596){
    const late=seed===2596
    let audible=!late,found=false,passed=false
    for(let i=0;i<72*45;i++){
      const frame=b.step(audible)
      if(frame.action==='folio'&&frame.encounter>101.42){
        audible=true
        found=true
      }
      if(frame.action==='enfilade'&&frame.encounter>6.48&&frame.encounter<7.3){
        passed=true
        break
      }
    }
    assert(found&&passed)
    const playing=b.clips.filter(v=>v.frame.action==='folio')
    assert.equal(playing.length,1)
    const active=playing[0]
    assert.equal(active.buffer.length,data.length)
    assert.deepEqual(active.buffer.getChannelData(0),data)
    if(late){
      // Cold-start rendering may take several animation callbacks.
      assert(active.offset>.798&&active.offset<page.span)
      near(active.offset,active.frame.encounter-page.at+active.delay)
      joins++
    }else assert(active.offset<.016)
    const pins=b.clips.filter(v=>v.frame.action==='enfilade')
    assert.equal(pins.length,6)
    doors+=pins.length
  }
}
assert.equal(changes.size,pages)
assert.equal(pages,6)
assert.equal(orientations.size,2)
assert.equal(joins,1)
console.log({pages,poses,doors,joins})
