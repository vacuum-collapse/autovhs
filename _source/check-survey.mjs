// Run node check-survey.mjs. Exercise the real walker and intersect its
// view of both fluorescent fittings with each scale of the actual mesh.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {plan} from './dist/plan.js'
import {walker} from './test-choreography.mjs'
import {surveyDolly} from './dist/survey.js'
import {opening} from './dist/opening.js'
import {profileKeys} from './dist/profile.js'
import {rays,dot} from './mesh-rays.mjs'

const sides=new Set(),shapes=new Set()
let passes=0,steps=0,shots=0,peak=0,frames=0,error=0,edge=0
function inFrame(f,p){
  const a=Math.sin(f.yaw),b=Math.cos(f.yaw),c=Math.sin(f.pitch),d=Math.cos(f.pitch),
    e=Math.sin(f.roll),g=Math.cos(f.roll)
  const ray=[p.x-f.x,p.y-f.y,p.z-f.z]
  const depth=dot([a*d,b*d,c],ray)
  assert.ok(depth>0)
  const x=dot([b*g-a*c*e,-a*g-b*c*e,d*e],ray),y=dot([-a*c*g-b*e,-b*c*g+a*e,d*g],ray)
  const margin=Math.max(Math.abs(x)*.75,Math.abs(y))*f.zoom/(.567*depth)
  edge=Math.max(edge,margin)
  return margin
}
function matchScale(room){
  const {v,banks,custom:c}=room
  const fixtures=[[],[],[],[]],plans=[[],[],[],[]]
  let pilot=0
  for(let i=0;i<v.length;i+=12){
    const kind=v[i+6],stage=Math.floor(v[i+7]*.25)
    if(kind===204)pilot++
    if(kind!==199&&kind!==200)continue
    const scale=8**stage
    const metric=[(v[i]-c.c)*scale,(v[i+1]-c.cy)*scale,v[i+2]*scale-.852*(scale-1)*8/7]
    if(kind===199){
      fixtures[stage].push(metric)
      assert.equal(banks[i/3+3],Math.round(255*.972))
    }else{
      plans[stage].push(metric)
      assert.ok(banks[i/3+3]>0)
    }
  }
  assert.ok(pilot>=24)
  for(const [stage,fitting] of fixtures.entries()){
    assert.equal(fitting.length,8)
    for(let i=0;i<fitting.length;i++)
      for(let j=0;j<3;j++)assert.ok(Math.abs(fitting[i][j]-fixtures[0][i][j])<.00075)
    for(const fn of [Math.min,Math.max])for(let j=0;j<3;j++){
      const span=list=>fn(...list.map(p=>p[j]))
      assert.ok(Math.abs(span(plans[stage])-span(plans[0]))<.00075)
    }
  }
}
function checkTrack(room){
  const {custom:c,path}=room
  assert.deepEqual(surveyDolly(c,0),c.dollyStart)
  assert.deepEqual(surveyDolly(c,8),c.dollyEnd)
  for(let tick=0;tick<=320;tick++){
    const p=surveyDolly(c,2.46+tick/100)
    const x=(p.x-c.c)*8+c.c,y=(p.y-c.cy)*8+c.cy
    let best=Infinity
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j]
      const dx=b.x-a.x,dy=b.y-a.y
      const u=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy)))
      best=Math.min(best,Math.hypot(x-a.x-u*dx,y-a.y-u*dy))
    }
    error=Math.max(error,best)
    assert.ok(best<.0012,'dolly out of register')
    // Even the front caster clears the corner of the model plinth.
    assert.ok(Math.max(Math.abs(x-c.c)-c.tableW/2,Math.abs(y-c.cy)-c.tableD/2)>.35)
  }
}
function checkStock(c){
  if(!c.rack)return
  const tubes=c.rack.tubes
  for(const [i,t] of tubes.entries()){
    const bottom=t.z-t.r
    const base=.427+.188*Math.floor((bottom-.427+.0001)/.188)
    let support=0
    assert.ok(t.z+t.r<base+.17)
    assert.ok(t.y<0&&t.y>-.6)
    for(const [j,q] of tubes.entries())if(i!==j){
      const gap=Math.hypot(q.x-t.x,q.z-t.z)-q.r-t.r
      assert.ok(gap>=-1e-8,'interpenetrating plan rolls')
      if(gap<1e-8&&q.z<t.z) support++
    }
    assert.ok(Math.abs(bottom-base)<1e-8||support===2,'unsupported plan roll')
  }
}
function check(seed,entry,value,material){
  const {first,choose}=opening(new URLSearchParams({seed,start:'survey'}),{})
  assert.equal(choose,'survey')
  const controls=value==null?{}:Object.fromEntries(profileKeys.map(k=>[k,value]))
  // This checks the three deliberate stops. A forced flight skips them.
  controls.panic=0
  if(material)controls.material=material
  const prev=plan({id:first-1,seed})
  const args={id:first,seed,entry:entry??prev.exit,choose,controls}
  const room=build(args),next=plan({id:first+1,seed,entry:room.exit,choose:'offices'})
  assert.equal(room.kind,'survey')
  assert.deepEqual(room.custom,plan(args).custom)
  const {custom:c}=room
  if(value===0)assert.equal(c.cases.length+c.desks.length,0)
  if(value===1)assert.ok(c.cases.length>=7&&c.desks.length===2)
  sides.add(c.sign);shapes.add(c.U+'/'+c.V+'/'+c.columns.length)
  peak=Math.max(peak,room.v.length/12)
  matchScale(room)
  checkTrack(room)
  checkStock(c)
  const cast=rays(room)
  for(const mild of [false,true]){
    globalThis.matchMedia=()=>({matches:mild})
    const heard=[]
    const walk=walker(seed,(key,data)=>{if(key==='route')heard.push(data.kind)},first)
    const actions=new Set(),seen=new Set(),samples=[1.93,3.83,6.21,6.59,9.58,31.54,31.78]
    let reached=false,last
    const hz=mild?37:72
    for(let i=0;i<80*hz;i++){
      const f=walk.advance(1/hz,[prev,room,next])
      if(f.id!==first){reached=true;break}
      frames++
      const {x,y,z,encounter:t,t:elapsed,action}=f
      const tag=seed+' at '+elapsed.toFixed(2)
      if(last)assert.ok(Math.hypot(x-last.x,y-last.y,z-last.z)<.19,tag+' discontinuity')
      last=f
      if(i%Math.round(hz/2)===0&&y<room.depth-.31&&y>.31){
        for(const [u,v] of [[x,y],[x-.29,y],[x+.29,y],[x,y-.27],[x,y+.27]]){
          const q=cast([u,v,1.988],[u,v,-.081])
          assert.ok(q&&q.t*2.069>1.952,tag+' headroom / floor '+JSON.stringify(q))
          steps++
        }
      }
      if(!['measure','miniature','prediction'].includes(action)||f.speed>.02)continue
      actions.add(action)
      if(samples.length&&t>=samples[0]){
        const test=samples.shift()
        assert.ok(t-test<.05,tag+' missed cue')
        if(t<5){
          const p=surveyDolly(c,t)
          p.x+=.047/8;p.y-=.225/8;p.z+=.078/8
          assert.ok(inFrame(f,p)<.81&&z<1.32,tag+' missed pilot')
        }else{
          const light=t<7?c.miniLamp:c.lamp
          const hit=cast([x,y,z],[light.x,light.y+.0005,light.z])
          assert.equal(hit?.m,199,tag+' obstructed lamp')
          assert.ok(inFrame(f,light)<.84,tag+' lamp out of frame')
        }
        seen.add(test)
      }
    }
    assert.ok(reached,'never reached exit')
    const expected=['measure','miniature','prediction']
    assert.deepEqual([...actions],expected)
    assert.equal(samples.length,0)
    assert.deepEqual(heard.filter(k=>expected.includes(k)),expected)
    shots+=seen.size;passes++
  }
}
for(const args of [[2592],[2578],[0,-9,0,'paint'],[1,9,1,'tile'],[59101,0,undefined,'wood'],[3571908897,3]])check(...args)
delete globalThis.matchMedia
for(let seed=0;seed<64;seed++){
  const survey=clutter=>plan({id:13,seed,choose:'survey',controls:{density:1,clutter,disorder:1}}).custom
  const empty=survey(0),full=survey(1)
  assert.deepEqual(empty.fixtures,full.fixtures)
  assert.deepEqual(empty.shell,full.shell)
  assert.deepEqual(empty.desks.map(d=>d.chair),full.desks.map(d=>d.chair))
  assert.equal(empty.rack.tubes.length,0)
  checkStock(full)
}
assert.equal(sides.size,2)
assert.ok(shapes.size>=3)
console.log({passes,shots,steps,frames,peak,shapes:shapes.size,edge,error})
