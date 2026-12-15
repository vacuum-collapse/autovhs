// With a packed HTML file, also execute its actual Blob worker and
// compare the compressed vertex stream to the module build.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {isolated,builderSource} from './offline-context.mjs'
import {opening} from './dist/opening.js'
import {readControls} from './dist/profile.js'
import {itinerary} from './dist/itinerary.js'
import {lightPlan} from './dist/fittings.js'
import {walker} from './dist/walker.js'
import {cuePosition,sectionSpec} from './dist/cue.js'
import {rasterGain,rasterVS} from './dist/enfilade-tube.js'
import {build} from './dist/build.js'

const {abs}=Math
const n=Number(process.env.PLANS)||288
const positions=new Set()
let channels=0,clocks=0,cuts=0,packed=0,vertices=0,tones=0
function tape(seed,profile=''){
  const url=opening(new URLSearchParams({seed,start:'enfilade'}),{})
  const {first,choose}=url
  const controls=readControls(new URLSearchParams(profile))
  const next=itinerary(seed,first,choose,controls)
  const spec=prev=>sectionSpec(prev,first,next,seed,controls)
  const prev=lightPlan(spec()).room,request=spec(prev)
  const room=lightPlan(request).room
  const after=lightPlan(spec(room)).room
  return {room,spec,request,first,rooms:[prev,room,after]}
}
for(let i=0;i<n;i++){
  const seed=2400+i
  const {room}=tape(seed,i%6===5?'density=1&weirdness=1':'')
  const sources=room.emitters.filter(e=>e.raster!=null)
  const cues=room.custom.stops.filter(s=>s.type==='flatTV')
  assert.equal(sources.length,cues.length)
  assert.equal(room.lights.length,0,'banks reserved by fitted lights')
  for(const s of cues){
    const l=sources.find(a=>a.raster===s.slot)
    assert(l&&l.practical&&abs(s.z-l.z)<.001)
    assert(abs(l.x-s.atX)<.133&&abs(l.y-s.atY)<.133)
    let last=1
    for(let i=0;i<64;i++){
      const now=rasterGain(s.slot,120*s.slot+1.385+i*.006)
      assert(now>=0&&now<=last)
      if(i<14)assert.equal(now,1)
      if(i>=42)assert.equal(now,0)
      last=now;clocks++
    }
    assert.equal(rasterGain(s.slot,-1),1)
    assert.equal(rasterGain(s.slot,1000),0)
    positions.add(s.slot);channels++
  }
}
assert((n<216||positions.size===4)&&rasterVS.includes('1.482,1.637'))
const workerPath=process.argv[2]
let packedBuilder
if(workerPath){
  const html=readFileSync(workerPath,'utf8')
  const src=builderSource(html)
  let posted
  const self={postMessage:(data,transfer)=>{posted=structuredClone(data,{transfer})}}
  isolated(src,{self,atob,Math,Float32Array,Uint32Array,Uint8Array})
  packedBuilder=request=>{posted=null;self.onmessage({data:request});return posted}
}
for(const [seed,layout] of [[2585,'layout=original'],[2595,'layout=original'],[1,'density=1&clutter=1']]){
  const profile='zoom=1&panic=0&'+layout
  const {room,request,spec,first,rooms}=tape(seed,profile)
  const camera=()=>walker(seed,()=>{},first,false,undefined,'full')
  const live=camera(),marks=room.custom.stops.filter(s=>s.type==='flatTV')
  const seen=new Set()
  const full=process.env.NO_MESH?room:build(request)
  assert.deepEqual(room.emitters,full.emitters)
  if(full.packed){
    const tags=new Set(marks.map(s=>s.slot))
    let lit=0,blue=0,trip=0
    const a=full.banks
    assert.equal(a.length*8,full.v.byteLength)
    for(let i=0;i<a.length;i+=4){
      if(a[i+3]===0)continue
      const slot=Math.floor(4*a[i+3]/255-.5)
      assert(tags.has(slot))
      const q=marks.find(s=>s.slot===slot)
      if(a[i]+a[i+1]+a[i+2]>15)lit++
      if(room.custom.apartment.rooms[q.room].tv.state==='blue'&&a[i+2]>a[i]+36)blue++
      trip++
    }
    assert(lit>180&&blue>90)
    vertices+=a.length/4;tones+=lit
    if(packedBuilder){
      const built=packedBuilder(request)
      assert(built.packed)
      for(const field of ['v','i','banks']){
        const x=full[field],y=built[field]
        assert.equal(Buffer.compare(Buffer.from(x.buffer,x.byteOffset,x.byteLength),Buffer.from(y.buffer,y.byteOffset,y.byteLength)),0,
          'packed worker differs in '+field)
      }
      packed++
    }
  }
  rooms[1]=full
  for(let f=0;f<72*85;f++){
    const frame=live.advance(1/72,rooms)
    if(frame.id!==first)break
    for(const s of marks){
      const age=frame.encounter-s.slot*120
      if(age<1.38||age>1.81)continue
      const index=age<1.482?0:age<1.637?1:2
      const key=s.slot+'_'+index
      if(seen.has(key))continue
      seen.add(key)
      const seek=cuePosition(frame.t,first,camera(),spec)
      let lookup
      do{lookup=seek()}while(!lookup.done)
      const resumed=lookup.frame
      for(const k of ['encounter','t','x','y','z','yaw','pitch','lit','exposure','zoom'])
        assert(abs(resumed[k]-frame[k])<1e-7,'cue '+k+' '+seed+' '+key)
      assert.equal(rasterGain(s.slot,frame.encounter),rasterGain(s.slot,resumed.encounter))
      cuts++
    }
  }
  assert.equal(seen.size,3*marks.length)
  global.gc?.()
}
console.log({plans:n,channels,positions:[...positions],clocks,vertices,tones,cuts,packed})

