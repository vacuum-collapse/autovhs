import assert from 'node:assert/strict'
import {bench} from './art/audio/bench.mjs'
import {cartHead,portableReels,makeProjector} from './dist/projector-audio.js'
import {mechanism} from './dist/mechanics.js'
import {sectionMix} from './dist/overlook.js'
import {transmission,reflections} from './dist/acoustic.js'
import {roomField} from './dist/field.js'

const near=(a,b)=>assert(Math.abs(a-b)<1e-6,[a,b])
const rate=24000
const power=(a,t,d)=>{
  let w=0
  for(let i=0;i<Math.floor(d*rate);i++)w+=a[Math.round(t*rate)+i]**2
  return w
}
let turns=0,pulls=0,starts=0
const sides=new Set()
for(const seed of [2592,5,682]){
  const {room:r,rooms,step,steady,clips,clock}=bench('projection',seed,'sequence=full')
  const c=r.custom,p=cartHead(c)
  sides.add(p.side)
  near(p.x,c.center+p.side*.143)
  near(p.y,c.stops[0].atY+.061)
  near(p.z,1.074+.205)
  const {turn,splice,jam}=portableReels(r)
  let previous=null
  for(const q of [...turn,splice,jam]){
    const pcm=mechanism(q)()
    assert.equal(pcm.length,Math.ceil(q.span*rate)+Math.ceil(.086*rate))
    const peak=pcm.reduce((a,b)=>Math.max(a,Math.abs(b)),0)
    assert(peak>.029&&peak<.1601)
    if(q===jam||q===turn[0]){
      const tick=mechanism(q)
      let data
      do{data=tick(0)}while(!data)
      assert.deepEqual(data,pcm)
    }
    if(q===jam){
      for(const hit of [.534,1.182,1.308])assert(power(pcm,hit-jam.at,.017)>.003)
      assert(power(pcm,.534-jam.at,.017)>power(pcm,1.092-jam.at,.017)*19)
    }else if(q===splice){
      assert(power(pcm,.078-splice.at,.017)>.003)
    }else{
      // One perforation advances per frame. Count the early load above
      // the level at the trailing edge instead of zero crossings.
      for(let i=0;i<q.span*18;i++){
        const a=i/18
        assert(power(pcm,a+.001,.014)>power(pcm,a+.029,.014))
        pulls++
      }
      assert.notDeepEqual(previous,pcm)
      previous=pcm
      turns++
    }
  }
  const f={id:r.id,kind:r.kind,x:c.center,y:8.04,z:1.55,yaw:0}
  const farther={...f,y:16.18}
  const draft=roomField(f,rooms)
  assert(draft.draft>.47&&draft.windHz>520)
  assert(transmission(splice,f,rooms).hz>transmission(jam,farther,rooms).hz*2.6)
  assert(sectionMix(f,r).tail>sectionMix({...f,y:2},r).tail)
  near(reflections(farther,r)[2].delay*343,(20.08-16.18)*2+.12)
  let machine,screen
  for(let j=0;j<39*72;j++){
    const current=step()
    if(current.id!==r.id)break
    if(current.encounter>=0)machine??=current.t-current.encounter
    if(current.screenTime>=0)screen??=current.t-current.screenTime
  }
  assert(screen>machine)
  let clicks=0,failures=0,last
  for(const {buffer,frame,delay,offset} of clips){
    const t=frame.t+delay-offset
    if(buffer.duration<.49){
      near(t,machine+splice.at)
      clicks++
    }else if(buffer.duration>1.16){
      near(t,screen+jam.at)
      failures++
    }else{
      near(t,Math.round(t))
      if(last!=null)near(t,last+1)
      last=t
      assert(t<screen+.534)
    }
  }
  assert.equal(clicks,1)
  assert.equal(failures,1)
  assert(last>screen-.78)
  assert.equal(clock.active,steady)
  starts+=clock.started
  // Joining the projection after a mute must preserve the frame phase,
  // skip the splice and cut the final transport at the real jam time.
  const playing=new Set(),logs=[],stops=[]
  const update=makeProjector({playing,
    prepareClip(q){q.clip={}},
    route(q,t){playing.add(q);logs.push([q.kind,t,q.offset])},
    stop(q,t){playing.delete(q);stops.push(t)}})
  const advance=(t,skip=false)=>update({...farther,t,encounter:t-machine,
    screenTime:t<screen?-1:t-screen},t,r,skip)
  advance(screen-1.11,true)
  advance(screen-.19,true)
  advance(screen+.462)
  assert(stops.length)
  for(const t of stops)near(t,screen+.534)
  advance(screen+.888,true)
  assert.equal(logs.at(-1)[0],'filmJam')
  near(logs.at(-1)[1]-logs.at(-1)[2],screen+jam.at)
  const count=logs.length
  advance(screen+1.625,true)
  assert.equal(logs.length,count)
  assert(!logs.some(([name])=>name==='splice'))
}
assert.equal(sides.size,2)
assert.equal(cartHead({stops:[{type:'surveillance'}]}),undefined)
console.log({turns,pulls,starts})
