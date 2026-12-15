import assert from 'node:assert/strict'
import {bench} from './art/audio/bench.mjs'
import {mechanicalCues} from './dist/mechanics.js'
import {routeFoley} from './dist/incidents.js'
import {salonAngle} from './dist/salon.js'

const near=(x,y)=>assert(Math.abs(x-y)<1e-8,`${x} vs ${y}`)
const signs=new Set(),routes=new Set()
let presses=0,returns=0
for(const seed of [2592,2587,2599,2590,2591,4194304,0,3571908897]){
  const room=bench('salon',seed,'layout=original&panic=0&drift=1&zoom=1').room
  const c=room.custom,q=mechanicalCues(room)
  signs.add(c.sign)
  routes.add(c.landings?.before)
  assert.equal(q.filter(s=>s.kind==='hinge').length,12)
  assert.equal(q.filter(s=>s.kind==='seat').length,6)
  const handle=q.filter(s=>s.kind.startsWith('lever'))
  assert.equal(handle.length,12)
  const down=handle.filter(s=>s.kind!=='leverReturn')
  const up=handle.filter(s=>s.kind==='leverReturn')
  let shared=0
  for(const [i,[start]] of c.motions.entries()){
    const s=c.sign*(i%2?-1:1)
    const bank=c.c+c.sign*c.pitch*(i<2?1:i<4?-1:0)
    const press=down[i],release=up[i]
    near(press.at,start-.091)
    near(release.at,start+.539)
    assert.equal(press.variant,release.variant)
    assert.equal(press.kind,i%2?'leverFollower':'lever')
    assert(release.level<press.level)
    if(i%2)assert(release.level<up[i-1].level&&press.level<down[i-1].level)
    for(const a of [press,release]){
      const angle=salonAngle(i,a.at),co=Math.cos(angle),si=-s*Math.sin(angle)
      near(a.x,bank+s*.896-s*.82*co+.028*si)
      near(a.y,c.hinge-s*.82*si-.028*co)
      near(a.z,1.006)
      assert.equal(a.span,0)
      const rings=[],noise=[]
      routeFoley(a.kind,a.at,{},{
        ring:(...args)=>rings.push(args),
        rush:(...args)=>noise.push(args)
      },a.variant)
      for(const [time,f,to,level,span] of rings){
        assert(time>=a.at&&time+span<a.at+.92&&level>0&&f>0&&to>0)
      }
      for(const [time,f,to,q,level,rise,span,pos,out,offset] of noise){
        if(offset==null)shared++
        else assert(offset>=0&&offset<4)
        assert(time>=a.at&&time+span+rise<a.at+.92&&level>0)
      }
      if(a===press){
        near(rings[1][0],start+.016)
        near(noise[1][0]+noise[1][5],start+.016)
        presses++
      }else{
        near(noise[0][0],start+.539)
        returns++
      }
    }
  }
  assert.equal(shared,6)
}
assert.equal(signs.size,2)
assert.equal(routes.size,3)
console.log({presses,returns,orientations:signs.size,itineraries:routes.size})
