// Run from the repository root with node check-salon.mjs. Intersect the actual
// animated door mesh at both stops and in the middle of the crossing.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {plan} from './dist/plan.js'
import {walker} from './test-choreography.mjs'
import {salonAngle} from './dist/salon.js'
import {opening} from './dist/opening.js'
import {rays} from './mesh-rays.mjs'

const sides=new Set(),hues=new Set()
let shots=0,steps=0,turns=0,peak=0,frames=0
function pose(room,t){
  const v=room.v.slice(),{pitch,hinge,c,sign}=room.custom
  for(let k=0;k<v.length;k+=12){
    const material=v[k+6]
    if(material<160||material>177)continue
    const id=Math.floor((material-160)/3)
    const s=sign*(id%2?-1:1)
    const x=c+sign*pitch*(id<2?1:id<4?-1:0)+s*.896
    const angle=-s*salonAngle(id,t)
    const u=v[k]-x,d=v[k+1]-hinge
    v[k]=x+Math.cos(angle)*u-Math.sin(angle)*d
    v[k+1]=hinge+Math.sin(angle)*u+Math.cos(angle)*d
  }
  return rays({v,i:room.i,opaque:room.opaque})
}
function check(seed,entry,controls){
  const {first,choose}=opening(new URLSearchParams({seed,start:'salon'}),{})
  assert.equal(choose,'salon')
  const prev=plan({id:first-1,seed})
  const args={id:first,seed,entry:entry??prev.exit,choose,controls:{...controls,layout:'original'}}
  const room=build(args),next=plan({id:first+1,seed,entry:room.exit,choose:'offices'})
  assert.equal(room.kind,'salon')
  assert.deepEqual(room.custom,plan(args).custom)
  const {pitch,c,sign,hinge,palette}=room.custom
  sides.add(sign);hues.add(palette)
  const label=seed+' '+room.entry
  peak=Math.max(peak,room.v.length/12)
  const shut=pose(room,-1),open=pose(room,8)
  for(const s of [-1,0,1])for(const offset of [-.35,.35]){
    const x=c+pitch*s+offset
    const hit=shut([x,hinge-1,1.3],[x,hinge+1,1.3])
    assert.ok(hit&&hit.m>=160&&hit.m<=177,label+' unsealed pair '+s)
    if(!s)assert.equal(open([x,hinge-1,1.3],[x,hinge+1,1.3]),undefined,label+' blocked passage')
  }
  const motion=room.custom.motions
  assert.equal(motion.length,6)
  assert.equal(new Set(motion.map(([a])=>a)).size,6)
  for(let id=0;id<6;id++){
    const [a,b,delta,d,e]=motion[id]
    assert.equal(salonAngle(id,a-.02),0)
    assert.ok(Math.abs(salonAngle(id,b)-delta)<1e-5,label+' hinge')
    assert.equal(salonAngle(id,20+e+.02),0)
    assert.ok(salonAngle(id,20+d)>.1)
  }
  for(const mild of [false,true]){
    globalThis.matchMedia=()=>({matches:mild})
    const heard=[]
    const walk=walker(seed,(key,data)=>{if(key==='route')heard.push(data.kind)},first)
    const actions=new Set(),seen=new Set(),passes=[]
    let reached=false,last
    const hz=mild?37:72
    for(let i=0;i<80*hz;i++){
      const f=walk.advance(1/hz,[prev,room,next])
      if(f.id!==first){reached=true;break}
      frames++
      const {x,y,z,encounter:t,t:elapsed,yaw,pitch:tilt,action}=f
      const tag=label+' at '+elapsed.toFixed(2)
      if(last)assert.ok(Math.hypot(x-last.x,y-last.y,z-last.z)<.18,tag+' discontinuity')
      last=f
      if(i%Math.round(hz/6)===0&&y<room.depth-.31&&y>.31){
        const hit=y>hinge-1.11&&y<hinge+1.15?open:shut
        for(const [u,v] of [[x,y],[x-.29,y],[x+.29,y],[x,y-.27],[x,y+.27]]){
          const q=hit([u,v,1.988],[u,v,-.081])
          assert.ok(q&&q.t*2.069>1.952,tag+' headroom / floor '+JSON.stringify(q))
          steps++
        }
      }
      if(y>hinge-.56&&y<hinge+1.11){
        assert.ok(t>=6.3&&t<20,tag+' doors moving in the path')
        passes.push(t)
      }
      if(!['enfilade','reprise'].includes(action)||f.speed>.02)continue
      actions.add(action)
      if(t<4.64||action==='reprise'&&t<22.14)continue
      const d=Math.hypot(c-x,hinge-y)
      if(Math.cos(tilt)*((c-x)*Math.sin(yaw)+(hinge-y)*Math.cos(yaw))/d>.958)seen.add(action)
    }
    assert.ok(reached&&passes.length,label+' stopped short')
    const expected=['enfilade','reprise']
    assert.deepEqual([...actions],expected)
    assert.deepEqual([...seen],expected)
    assert.deepEqual(heard.filter(k=>expected.includes(k)),expected)
    shots+=seen.size;turns++
  }
}
for(const [seed,entry,control] of [[2592],[2578],[0,-9,0],[1,9,1],[59101,0],[3571908897,3]]){
  const controls=control==null?{}:Object.fromEntries(['lighting','ornament','density','wear','cleanliness','age','complexity','clutter','disorder'].map(k=>[k,control]))
  check(seed,entry,controls)
}
delete globalThis.matchMedia
assert.equal(sides.size,2)
assert.ok(hues.size>1)
console.log({turns,shots,steps,frames,peak,palettes:hues.size})
