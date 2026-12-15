// Test the assembled mesh, including props and fixtures omitted by the floor plan.
import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {build} from './dist/build.js'
import {fullLens} from './test-telephoto.mjs'
import {sortingHeight} from './dist/sorting.js'
import {opening} from './dist/opening.js'

import {rays,dot,sub} from './mesh-rays.mjs'
let runs=0,steps=0
const signs=new Set()
function check(seed,entry){
  const {first,choose}=opening(new URLSearchParams({seed,start:'sorting'}),{})
  const prev=plan({id:first-1,seed})
  const room=build({id:first,seed,entry:entry??prev.exit,choose})
  const next=plan({id:first+1,seed,entry:room.exit,choose:'reception'})
  const hit=rays(room),seen=[],events=[]
  const w=fullLens(seed,(type,d)=>{if(type==='route')events.push(d.kind)},first)
  let look=0,exit=false
  // A wide approach through the wicket, around a weigh station and
  // back past the rollers can run to 128 m, including two staircases.
  const seconds=room.custom.site?120:100
  for(let i=0;i<72*seconds;i++){
    const f=w.advance(1/72,[prev,room,next])
    if(f.id!==first){exit=true;break}
    const {x,y,z,action,encounter,t,yaw,pitch}=f
    const here=[seed,room.entry,t.toFixed(2),x.toFixed(2),y.toFixed(2),action].join(' ')
    if(i%10===0&&y<room.depth-.25){
      for(const [u,v] of [[x,y],[x-.2,y],[x+.2,y],[x,y-.2],[x,y+.2]]){
        const h=sortingHeight(room,u,v)
        const floor=hit([u,v,h+2.01],[u,v,h-.103])
        assert.ok(floor&&floor.t*2.113>1.91,here+' footing or clearance '+JSON.stringify(floor))
        steps++
      }
    }
    if(action==='watchdesk'&&f.speed<.015)look++
    if(seen.includes(action)||!(action==='watchdesk'?look===115:
       ['dispatch','delivery'].includes(action)&&encounter>=1.48&&encounter<1.51))continue
    const {atX,atY,z:Z}=room.custom.stops.find(s=>s.type===action)
    const eye=[x,y,z],target=[atX,atY,Z],d=sub(target,eye)
    const dir=[Math.sin(yaw)*Math.cos(pitch),Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch)]
    assert.ok(dot(dir,d)/Math.hypot(...d)>.97&&f.zoom>1.15,here+' aim '+dot(dir,d)/Math.hypot(...d)+' zoom '+f.zoom)
    assert.equal(hit(eye,target,81),undefined,here+' obscured by '+JSON.stringify(hit(eye,target,81)))
    seen.push(action)
  }
  assert.ok(exit)
  assert.deepEqual(seen,['dispatch','delivery','watchdesk'])
  assert.deepEqual(events.filter(e=>seen.includes(e)),['dispatch','delivery'])
  signs.add(room.custom.sign);runs++
}
for(const s of [2578,2592,0,1,7,59101,3571908897,4194304])check(s)
for(const entry of [-8,-3,-1,0,1,3,8])check(2592,entry)
check(57,-8.5)
check(190,8.5)
assert.equal(signs.size,2)
console.log({runs,steps,sightlines:3*runs})
