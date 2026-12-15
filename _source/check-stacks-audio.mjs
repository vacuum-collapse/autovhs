import assert from 'node:assert/strict'
import {bench} from './art/audio/bench.mjs'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {plan} from './dist/plan.js'
import {walker} from './test-choreography.mjs'
import {libraryCeiling} from './dist/library.js'
import {archivePane,archivePath} from './dist/stacks-audio.js'
import {mechanicalCues,movingMechanism,mechanism} from './dist/mechanics.js'
import {chamberMix,reflections,transmission} from './dist/acoustic.js'
import {footSurface,roomField} from './dist/field.js'

const near=(a,b)=>assert(Math.abs(a-b)<.00001,[a,b])
const rate=24000
const fixtures=[
  [0,'vault'],[15,'vault'],[11,'annex'],[17,'annex'],[4,'link'],[12,'link']]
const surfaces=new Set()
let frames=0,turns=0,still=0,panels=0,peak=0,cold=0
for(const [seed,branch] of fixtures){
  const {first,choose}=opening(new URLSearchParams({seed,start:'library'}),{})
  for(const density of [0,1]){
    const controls={density,age:density,complexity:density,scale:density,weirdness:density}
    const next=itinerary(seed,first,choose,controls),rooms=[]
    for(let id=first-1;id<=first+1;id++){
      const prior=rooms.at(-1)
      rooms.push(plan({seed,id,choose:next(id),part:next.part(id),controls,
        entry:prior?.exit||0,last:prior?.kind,chairCount:prior?.chairCount||0}))
    }
    const r=rooms[1],c=r.custom
    assert.equal(c.branch,branch)
    const voice=mechanicalCues(r)
    near(voice.find(q=>q.kind==='pageBelow').z,c.lamp.z-.316)
    const sheet=voice.find(q=>q.kind==='lateSheet')
    assert.equal(!!sheet,c.turn)
    if(sheet){
      turns++
      const start=movingMechanism(sheet,c,288.89),mid=movingMechanism(sheet,c,290.13),end=movingMechanism(sheet,c,291.06)
      near(start.x-c.paper.x,.36)
      assert(mid.z>start.z+.251&&mid.y<start.y-.13)
      assert(end.x<c.paper.x-.354&&end.z<start.z+.005)
      const pcm=mechanism(sheet)(),render=mechanism(sheet)
      let tick
      do{tick=render(0)}while(!tick)
      assert.deepEqual(tick,pcm)
      const window=(a,b)=>{
        const i=Math.round((a+288-sheet.at)*rate),j=Math.round((b+288-sheet.at)*rate)
        let power=0
        for(let k=i;k<j;k++){
          assert(Math.abs(pcm[k])<.161)
          peak=Math.max(peak,Math.abs(pcm[k]))
          power+=pcm[k]**2
        }
        return Math.sqrt(power/(j-i))
      }
      const wash=window(1.46,2.52)
      assert(wash>.0013)
      assert(window(3.017,3.148)>wash)
      assert(window(3.221,3.343)>.0011)
      assert(window(3.433,3.497)<.0007)
    }else still++
    if(c.vault){
      const {panes:p,end,finish}=c.vault
      const w=(finish-end)/p.rows
      const edge=archivePane(c.vault,p.center,end+w)
      const pane=archivePane(c.vault,p.center,end+w*.5)
      assert(pane.hz>290&&pane.hz<890)
      assert(edge.level<.001&&edge.iron>.99)
      assert(pane.level>.99&&pane.iron<.001)
      panels+=p.rows*p.columns
    }
    if(c.link){
      const {mid,deck,h}=c.link,f={x:c.centerX,y:mid,z:deck+1.49}
      const path=archivePath(c,f,0,h+.222,0)
      assert(path.glass>.58)
      assert(archivePath(c,f,0,h-.19,0).glass===0)
      assert(archivePath(c,f,0,0,-deck).loss>1)
      assert(archivePath(c,{...f,y:mid+h+.213},0,0,-deck).loss===0)
    }
    if(c.annex){
      const {door,deck}=c.annex,f={x:c.centerX,y:door-.72,z:1.55}
      assert(archivePath(c,f,0,1.41,0).glass===0)
      assert(archivePath(c,{...f,x:c.centerX-1.42*c.sign},0,1.41,0).glass>.58)
      assert(archivePath(c,f,0,0,deck).loss>1)
    }
    const route=[]
    const walk=walker(seed,(type,d)=>{if(type==='route')route.push(d.kind)},first)
    let previous=null
    for(let i=0;i<149*72;i++){
      const f=walk.advance(1/72,rooms)
      if(f.id!==first)break
      if(i%5)continue
      frames++
      const q=chamberMix(f,r)
      near(q.roof,libraryCeiling(r,f.x,f.y,f.progress))
      assert(q.space>.14&&q.space<1&&q.tail>.025&&q.tail<.24&&q.bright>.13)
      if(previous)assert(Math.abs(previous.tail-q.tail)<.033)
      previous=q
      const taps=reflections(f,r)
      for(const p of taps)assert(p.delay>0&&p.delay<.14&&p.level>=0&&p.level<.15)
      const a=roomField(f,rooms)
      assert(Number.isFinite(a.lamp+a.windHz+a.draft+a.live+a.ventPan))
      if(f.z<0&&a.lamp>.16)cold++
      const p=transmission(voice[7],f,rooms)
      assert(p.gain>=0&&p.gain<=1&&p.hz>320)
      surfaces.add(footSurface(r,f))
    }
    assert.deepEqual(route,c.stops.map(q=>q.type))
  }
}
assert(cold>0&&turns===6&&still===6)
for(const name of ['oak','resin','carpet','glass','concrete','tile','stone'])assert(surfaces.has(name))
for(const [seed,mute] of [[0,false],[11,true],[4,false]]){
  const {room,step,clips,clock,steady}=bench('library',seed,'sequence=full')
  let active=true
  for(let i=0;i<134*72;i++){
    const f=step(active)
    if(f.id!==room.id)break
    active=!mute||f.encounter<288.58||f.encounter>=289.839
  }
  assert.equal(steady,clock.active)
  const late=clips.filter(p=>p.frame.encounter>=288)
  assert.equal(late.length,1)
  near(late[0].frame.encounter+late[0].delay-late[0].offset,288.846)
  if(mute)assert(late[0].offset>.961)
}
console.log({frames,turns,still,cold,panels,peak,surfaces:[...surfaces]})
