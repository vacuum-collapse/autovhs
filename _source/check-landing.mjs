// Exercise the landing in both directions. Use the actual door displacement
// when ray testing the cab and the outside position repeater.
import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {build} from './dist/build.js'
import {fullLens} from './test-telephoto.mjs'
import {rays,sub,dot} from './mesh-rays.mjs'
let runs=0,views=0,arms=new Set()
for(const seed of [1,2,9,28,30,34,3571908897,2592,59101]){
  const prior=plan({id:9,seed})
  const room=build({id:10,seed,entry:prior.exit})
  const c=room.custom,F=c.focal.floorZ,lift=c.focal.scene==='lift'
  const next=plan({id:11,seed,entry:room.exit})
  const rooms=[prior,room,next]
  const shut=rays(room)
  const {v}=room
  if(lift)for(let k=0;k<v.length;k+=12){
    if(v[k+6]===61)v[k]-=.225
    if(v[k+6]===62)v[k]+=.225
  }
  const open=lift?rays(room):shut
  arms.add(c.sign)
  for(const mild of [false,true]){
    globalThis.matchMedia=()=>({matches:mild})
    const heard=[]
    const w=fullLens(seed,(key,d)=>{if(key==='route')heard.push(d.kind)},10)
    const seen=new Set()
    let floor=0,passed=false
    for(let i=0;i<60*75;i++){
      const f=w.advance(1/60,rooms)
      if(f.id===11){passed=true;break}
      const {x,y,z,yaw,pitch,encounter:a}=f,eye=[x,y,z]
      const look=[Math.sin(yaw)*Math.cos(pitch),Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch)]
      if(i%20===0&&Math.abs(y-c.turn)<1.17){
        const hit=shut(eye,[x,y,F-.04])
        assert(hit&&Math.abs(z-hit.t*(z-F+.04)-F)<.032,seed+' landing step')
        floor++
      }
      if(!lift||a<0)continue
      const check=(name,target,trace,limit)=>{
        if(seen.has(name))return
        const d=sub(target,eye)
        if(dot(d,look)<limit*Math.hypot(...d))return
        const hit=trace(eye,target)
        if(!hit){seen.add(name);views++}
      }
      if(a>1.98&&a<2.58)check('cab',[room.entry,c.front+1.577,F+1.55],open,.989)
      if(a>4.65&&a<4.96&&f.zoom>1.65)check('B1',[room.entry,c.front-.137,F+2.364],shut,.98)
      if(a>5.18&&a<6.17&&f.zoom>1.74)check('B2',[room.entry,c.front-.137,F+2.364],shut,.98)
    }
    assert.ok(floor>5&&passed)
    assert.deepEqual(heard.filter(k=>['lift','booth','counterweight'].includes(k)),lift?['lift','counterweight']:['booth'])
    assert.deepEqual([...seen],lift?['cab','B1','B2']:[],[seed,mild,heard].join(' '))
    assert.equal(heard.filter(k=>k==='counterweight').length,lift?1:0)
    runs++
  }
}
assert.equal(arms.size,2)
console.log({runs,views})
