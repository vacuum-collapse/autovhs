// Film the door on both sides of the desk. Use the actual opaque mesh,
// including pillars, window reveals, furniture, lamps and door hardware.
import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {build} from './dist/build.js'
import {fullLens} from './test-telephoto.mjs'
import {rays,sub,dot} from './mesh-rays.mjs'

let runs=0,samples=0,sights=0,peak=0
const sides=new Set()
for(const seed of [2592,2578,0,1,7,59101,3571908897,4194304]){
  const prev=plan({id:4,seed})
  const room=build({id:5,seed,entry:prev.exit})
  const next=plan({id:6,seed,choose:'atrium',entry:room.exit})
  const {doorA,doorB,suite}=room.custom
  peak=Math.max(peak,room.v.length/12)
  assert.equal(doorA.number,doorB.number)
  assert(suite.length>=4&&suite.length<=12)
  assert.equal(new Set(suite.map(p=>p.number)).size,suite.length-1)
  assert.deepEqual(suite.filter(p=>p.ajar),[doorB])
  assert.equal(room.v.filter((v,i)=>i%12===6&&v===96).length,4)
  const trace=rays(room)
  sides.add(Math.sign(doorB.a))
  for(const mild of [false,true]){
    globalThis.matchMedia=()=>({matches:mild})
    const heard=[],seen=new Set()
    const walk=fullLens(seed,(key,d)=>{if(key==='route')heard.push(d.kind)},5)
    let exit=false
    for(let i=0;i<72*60;i++){
      const f=walk.advance(1/72,[prev,room,next])
      if(f.id!==5){exit=true;break}
      const {x,y,z,yaw,pitch,encounter:a}=f
      const label=[seed,mild,f.t.toFixed(2),x.toFixed(2),y.toFixed(2)].join(' ')
      if(!mild&&i%8===0&&y<room.depth-.25){
        for(const [u,v] of [[x,y],[x-.2,y],[x+.2,y],[x,y+.2],[x,y-.2]]){
          const h=trace([u,v,1.93],[u,v,-.033])
          assert.ok(h&&h.t>.971,label+' clearance '+JSON.stringify(h))
          samples++
        }
      }
      const verify=(key,p,height,depth,limit)=>{
        if(seen.has(key))return
        const target=[p.x-Math.sign(p.a)*depth,p.y,height],eye=[x,y,z],d=sub(target,eye)
        const look=[Math.cos(pitch)*Math.sin(yaw),Math.cos(pitch)*Math.cos(yaw),Math.sin(pitch)]
        if(dot(d,look)<limit*Math.hypot(...d)||trace(eye,target))return
        seen.add(key);sights++
      }
      if(f.touch>=0&&f.touch<.9)verify('first',doorA,1.758,.13,.935)
      if(a>=0&&a<.83&&f.zoom>1.45)verify('again',doorB,1.758,.13,.988)
      if(a>1.78&&a<2.53)verify('lit',doorB,.01,.095,.99)
      if(a>2.69&&a<3)verify('dark',doorB,.01,.095,.985)
      if(a>3.74&&a<4.2)verify('glass',doorB,1.475,.13,.987)
    }
    assert.ok(exit)
    assert.deepEqual(heard,['sleeve','bolt','inside'])
    assert.deepEqual([...seen],['first','again','lit','dark','glass'],seed+' '+mild+' '+[...seen])
    runs++
  }
}
assert.equal(sides.size,2)
console.log({runs,samples,sights,peak})
