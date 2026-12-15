// Check the actual entrance, arbitrary neighbouring doorways and both
// travel lines. check-gates.mjs also shoots rays into the finished meshes.
import assert from 'node:assert/strict'
import {at,plan} from './dist/plan.js'
import {reach} from './dist/gaze.js'
import {walker} from './dist/walker.js'
import {walkingLine} from './dist/footpath.js'
import {flightLine} from './dist/flight-path.js'
import {backgroundScene,advanceBackground,backgroundState} from './dist/background.js'
import {gateMix,gatePanels} from './dist/gate-audio.js'
import {location} from './test-opening.mjs'

const branches=new Set(),styles=new Set(),approaches=new Set(),voices=new Set()
const entries=[-9.67,9.67,1.37,-5.74,2.33,0,-2.693,8.22]
let gap=Infinity,poses=0,flips=0,sideways=0,loops=0,doors=0
const busy={drift:1,zoom:1,complexity:1,clutter:1,density:1,panic:1,runAt:0,weirdness:1,decoherence:1}
const samePier=(r,s)=>{
  for(const key of ['entry','exit','chairCount','door','depth','width','walls','path','lights','props','custom'])
    assert.deepEqual(r[key],s[key],key+' in predecessor '+r.seed)
}

for(let seed=0;seed<128;seed++){
  // A direct start in the next room can still build a concourse behind
  // the camera. Every draw in that predecessor must retain its old value.
  const id=seed%2?12:13+seed%11,entry=entries[seed%entries.length]
  const spec={id,seed,entry,choose:'concourse',part:{edition:seed%4},controls:busy,chairCount:seed%7}
  const hidden={...spec,id:12,part:seed%2?undefined:{...spec.part,hidden:true}}
  samePier(plan(hidden),plan({...hidden,controls:{...busy,layout:'original'}}))
  const q=plan(spec),c=q.custom,j=c.journey
  assert(j)
  for(const x of [-13.79,q.entry-1.21,q.entry+1.21,13.79])
    assert(q.walls.some(t=>t.x<=x&&x<=t.X&&t.y===0&&t.z===0&&t.Z>=2.25))
  assert(q.walls.some(t=>t.x===q.entry-1.2&&t.X===q.entry+1.2&&t.z===2.25&&t.y===0))
  assert(Math.abs(c.B-c.A)>5.3&&Math.abs(c.B)<7.37)
  assert(q.walls.every(b=>Math.max(Math.abs(b.x),Math.abs(b.X))<=14.241&&b.Y<=q.depth))
  assert(Math.abs(j.portal)+j.throat<q.width)
  assert(c.intro>0&&c.intro<q.length-13)
  assert.equal(q.chairCount,spec.chairCount)
  const normal=plan({...spec,controls:{...busy,weirdness:0,decoherence:0}})
  assert(normal.custom.journey.lofts.every(l=>!l.flip))
  assert.deepEqual(normal.path,q.path)
  if(seed%9===0)samePier(q,plan(spec))
  const a=at(q,c.intro-.34),b=at(q,c.intro+1.53)
  const yaw=Math.atan2(b[0]-a[0],b[1]-a[1])
  const full={...q,walls:q.walls.concat(c.walkBlocks)}
  assert(reach(full,...at(q,c.intro),yaw)>2.24,'opening '+seed)
  approaches.add(Math.round((j.portal-c.A)*c.dir))
  branches.add([!!j.sleeve,j.back].join('/'))
  styles.add(j.edition)
  if(j.back==='exchange'){
    assert(q.path.some(({y},i)=>i>0&&y>35.13&&y<41&&q.path[i-1].y>y))
    loops++
  }
  for(const loft of j.lofts){
    const {x,d,roof,flip,side}=loft
    assert(Math.abs(gateMix(c,{x,y:d+9.63}).roof-roof)<1e-6)
    if(flip)flips++
    if(side)sideways++
  }
  const panels=[]
  gatePanels(c,{x:c.B,y:26,z:1.54},(x,y,u,v)=>{if(y<=26&&y+v>=26)panels.push(x)})
  assert.equal(panels.length,2)
  assert(panels.some(x=>Math.abs(x-c.B-c.dir*1.641)<1e-5))
  assert(panels.some(x=>Math.abs(x-c.B+c.dir*(1.641+j.sleeve))<1e-5))
  for(const line of [at,walkingLine(q),flightLine(q)]){
    assert(line)
    for(let s=.073;s<q.length;s+=.174){
      const [x,y]=line(q,s)
      assert(Math.abs(x)<q.width&&y>0&&y<q.depth+.001)
      for(const o of full.walls){
        if(o.z>1.72)continue
        const dx=Math.max(0,x-o.X,o.x-x),dy=Math.max(0,y-o.Y,o.y-y)
        if(dx>gap||dy>gap)continue
        gap=Math.min(gap,Math.hypot(dx,dy))
        assert(gap>.408,[seed,x,y,gap].join(' '))
      }
      poses++
    }
  }
  const scene=backgroundScene(q,[])
  voices.add(scene?.kind||'quiet')
  if(!c.background)continue
  const {x,y,sign,kind,trigger}=c.background
  assert(scene.local&&trigger>0&&trigger<q.length&&sign===0)
  assert.equal(scene.kind,kind)
  const heard=[]
  const move=(s,t)=>advanceBackground(scene,q,x,y,s,t,(key,d)=>heard.push(d.kind))
  move(trigger-.001,.1)
  assert.equal(heard.length,0)
  move(trigger,2)
  move(trigger+.1,3)
  move(0,5)
  assert.deepEqual(heard,[kind])
  assert.equal(backgroundState(scene,1),undefined)
  assert.deepEqual(backgroundState(scene,7,-73),[x,y-73,sign,5])
}

assert.equal(approaches.size,6)
assert.equal(branches.size,6)
assert.equal(styles.size,4)
assert.deepEqual([...voices].sort(),['busyLine','counterShutter','distantStorm','quiet','wheelSkip'])
assert(flips&&sideways&&loops)
const hero=location('gates',2592).spec
samePier(plan(hero),plan({...hero,controls:{layout:'original'}}))
assert(!plan({...hero,seed:6,controls:{classic:true}}).custom.journey)

// The newly fitted mechanisms run without an inspection. Dragging the
// camera just as the tape starts cannot move their cue along the route.
for(const seed of [3,33,36,53,87]){
  const play=(turn,run)=>{
    const controls={panic:0,zoom:1,...(run?busy:{})}
    const {room,first,rooms}=location('gates',seed,controls)
    const {background:cue,B}=room.custom
    const heard=[]
    const op=walker(seed,(key,d)=>{
      if(key==='route'&&d.background)heard.push([d.kind,d.t])
    },first)
    if(turn)op.drag(2.79,-.26,true)
    let door=false
    for(let i=0;i<72*129;i++){
      const f=op.advance(1/72,rooms)
      if(f.id!==first){
        assert(door)
        assert.equal(heard.length,1)
        assert.equal(heard[0][0],cue.kind)
        doors++
        return heard
      }
      assert.notEqual(f.action,cue.kind)
      if(f.y>18.57&&f.y<18.94){
        assert(f.screenTime>=2.45&&Math.abs(f.x-B)<.68)
        door=true
      }
    }
    assert.fail('did not leave '+seed)
  }
  for(const run of [false,true])assert.deepEqual(play(false,run),play(true,run))
}
console.log({poses,gap,flips,sideways,loops,doors,voices:[...voices]})
