// Look along actual displacement, including shoulders, changes of pace
// and handheld sway. Average over a quarter of a second so a single
// footfall can't masquerade as a change of travel direction.
import assert from 'node:assert/strict'
import {walker} from './dist/walker.js'
import {entrances} from './dist/opening.js'
import {location} from './test-opening.mjs'
import {strideLine} from './dist/stride.js'
import {roundPath} from './dist/plan.js'

const trials=+process.argv[2]||3,hz=40,lag=hz/4
const {min,max,sin,cos,hypot}=Math
// A pair of doorways that are only a step apart laterally should lead
// into a gentle S. There must never be a pure sideways leg between them.
for(const offset of [-1.59,-.34,.04,.48,1.59]){
  const {path}=roundPath([[0,0],[0,2.76,1.05],[offset,2.76,1.08],[offset,6.74]])
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    assert(b.y>a.y)
    assert((b.x-a.x)*offset>=0)
    assert(Math.abs(b.x-a.x)<b.y-a.y)
  }
}
const route=strideLine(),walk=(_,s)=>[0,s],fast=(_,s)=>[1.21,s]
let before=route.move({},10,walk,fast,0,.7)
for(let i=0;i<32;i++)assert.deepEqual(route.move({},10,walk,fast,1,0),before)
for(let i=0;i<240;i++){
  const p=route.move({},10+i*.064,walk,fast,i<120?1:0,.064)
  assert(Math.abs(p[0]-before[0])<.064*.236)
  if(i===119)assert.equal(p[0],1.21)
  before=p
}
assert.equal(before[0],0)
let walks=0,total=0,running=0,glances=0,widest=0,fastest=0
for(let k=0;k<trials;k++)for(const start of entrances)for(const panic of [0,1]){
  const seed=k===0?2592:Math.imul(k,623471)>>>0
  const {first,rooms}=location(start,seed,panic?{panic,runAt:1}:{panic})
  const w=walker(seed,()=>{},first),past=[]
  let exited=false
  for(let i=0;i<300*hz;i++){
    const f=w.advance(1/hz,rooms)
    if(f.id!==first){exited=true;break}
    assert(Number.isFinite(f.x+f.y+f.z+f.progress+f.yaw+f.speed))
    past.push(f)
    if(past.length<=lag)continue
    const a=past[lag/2],p=past.shift()
    // A deliberate retreat, hiding behind a wall and the fall through
    // the floor have their own directed motion.
    if(a.hiding||a.jumpPhase||a.tripping||a.speed<.75||f.progress<p.progress)continue
    const dx=f.x-p.x,dy=f.y-p.y,d=hypot(dx,dy),speed=d*hz/lag
    if(speed<.72)continue
    const dot=(dx*sin(a.yaw)+dy*cos(a.yaw))/d
    const angle=Math.acos(max(-1,min(1,dot)))*180/Math.PI
    total++
    if(angle>60)glances++
    widest=max(widest,angle)
    if(speed>2.3){running++;fastest=max(fastest,angle)}
    if(angle>=90||speed>2.3&&angle>=60)
      assert.fail(JSON.stringify({start,seed,panic,t:a.t,type:a.action,angle,speed}))
  }
  assert(exited,JSON.stringify({seed,start,panic}))
  walks++
}
assert(running>10000&&glances<total*.002)
console.log({walks,total,running,glances,widest,fastest})
