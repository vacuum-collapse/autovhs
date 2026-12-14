// Run node check-thresholds.mjs. ALL_JOINS=1 also checks repeated
// sections deeper in the continuous walk. Uses the real 72 Hz walker.
import assert from 'node:assert/strict'
import {joinSection} from './dist/cue.js'
import {lightPlan} from './dist/fittings.js'
import {walker} from './dist/walker.js'
import {ticksPerSecond} from './dist/transport.js'

const clocks=['encounter','touch','ringTime','screenTime','waterTime']
const loaded=new Set()
let frames=0,worst=0,crossings=0

function through(seed,first,...family){
  const rooms=[]
  for(let n=-1;n<family.length;n++){
    const id=first+n,choose=family[n]||'gallery'
    const spec=joinSection({compact:true,id,seed,choose,controls:{panic:0,weirdness:.9,drift:1}},rooms.at(-1))
    rooms.push(lightPlan(spec).room)
  }
  const op=walker(seed,()=>{},first)
  let old
  for(let i=0;i<ticksPerSecond*family.length*172;i++){
    const f=op.advance(1/ticksPerSecond,rooms)
    frames++
    assert.ok(Number.isFinite(f.x+f.y+f.z+f.pitch+f.roll+f.focus+f.zoom))
    if(old&&old.id!==f.id){
      const prior=rooms[old.id-first+1],current=rooms[f.id-first+1]
      const at=seed+' '+prior.kind+' '+old.id+' into '+current.kind+' '+f.id
      assert.equal(current.entry,prior.exit,at)
      assert.equal(f.id,old.id+1,at)
      assert.equal(current.kind,f.kind,at)
      const gap=Math.hypot(f.x-old.x,f.y+prior.depth-old.y,f.z-old.z)
      worst=Math.max(worst,gap)
      assert.ok(gap<.15,at+' pose discontinuity '+gap)
      // The first sample with the new room ID drives its animation,
      // lighting and audio even before the next director is installed.
      for(const clock of clocks){
        if(old[clock]>=0)loaded.add(clock)
        assert.equal(f[clock],-1,at+' inherited '+clock)
      }
      assert.equal(f.action,undefined,at+' inherited action')
      assert.equal(f.contactX,undefined,at+' stale contact X')
      assert.equal(f.contactY,undefined,at+' stale contact Y')
      crossings++
      if(f.id===first+family.length-1)return
    }
    old=f
  }
  assert.fail('stalled on '+seed+' '+family.join(' / '))
}

through(2592,13,'library','municipal','gallery')
through(2592,13,'school','pool','stairs')
through(4,13,'library','library','municipal')
if(process.env.ALL_JOINS){
  through(15,13,'library','library','municipal')
  through(11,13,'library','library','municipal')
  through(2592,406,'library','library','library','municipal')
  through(439,1038,'library','library','municipal')
  through(2592,13,'mall','showroom','banquet','archive')
}
assert.ok(loaded.has('encounter')&&loaded.has('waterTime'),'the test must cross with live clocks')
console.log({frames,crossings,worst,loaded:[...loaded]})
