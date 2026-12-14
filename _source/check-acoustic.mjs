// One complete school crossing in both camera modes. Check spatial
// continuity, physically visible PA hardware and the trailing sound.
import assert from 'node:assert/strict'
import {opening} from './dist/opening.js'
import {fullLens} from './test-telephoto.mjs'
import {plan} from './dist/plan.js'
import {build} from './dist/build.js'
import {rays,sub,dot} from './mesh-rays.mjs'
import {transmission,reflections,schoolMix} from './dist/acoustic.js'

const mirror=new Set()
let walks=0,probes=0,views=0,frames=0
for(const seed of [2592,2578,0,1,7,59101,3571908897,4194304]){
  const {first}=opening(new URLSearchParams({seed,start:'school'}),{})
  const prior=plan({id:first-1,seed})
  const gym=build({id:first,entry:prior.exit,seed,choose:'school'})
  const bath=build({id:first+1,entry:gym.exit,seed,choose:'pool'})
  const next=plan({id:first+2,entry:bath.exit,seed,choose:'stairs'})
  const rooms=[prior,gym,bath,next]
  const trace=rays(gym),poolRay=rays(bath)
  const c=gym.custom
  mirror.add(c.sign)
  for(const mild of [false,true]){
    globalThis.matchMedia=()=>({matches:mild})
    const heard={},seen=new Set()
    const walk=fullLens(seed,(key,d)=>{
      if(key==='route'&&(d.kind.startsWith('page')||d.kind==='lastBell')){
        assert.equal(heard[d.kind],undefined)
        heard[d.kind]=d
      }
    },first)
    let last,glass=0,open=0,turn=0,travel=0,passed=false
    for(let i=0;i<60*110;i++){
      const f=walk.advance(1/60,rooms),{x,y,z,yaw,pitch}=f
      const label=[seed,mild,f.t.toFixed(2),f.action].join(' ')
      if(f.kind==='stairs')break
      const room=f.kind==='school'?gym:bath
      frames++
      const mix=schoolMix(f,rooms)
      assert.ok(mix.tail>=.067&&mix.tail<.32)
      if(last)assert.ok(Math.abs(last.mix.tail-mix.tail)<.015,label+' abrupt reverb')
      if(i%5===0){
        const paths=reflections(f,room)
        for(const p of paths){
          assert.ok(Math.abs(p.pan)<.8&&p.level>=0&&p.level<.15&&p.delay>0&&p.delay<.14,label)
          probes++
        }
      }
      const eye=[x,y,z],look=[Math.cos(pitch)*Math.sin(yaw),Math.cos(pitch)*Math.cos(yaw),Math.sin(pitch)]
      if(f.action==='listen'&&f.zoom>1.21){
        const n=y<30?0:1,p=c.pages[n]
        const target=[p.x,p.y-.516,p.z-.067],d=sub(target,eye)
        if(!seen.has(n)&&dot(d,look)>.985*Math.hypot(...d)&&!trace(eye,target)){
          seen.add(n);views++
        }
      }
      if(heard.page&&y<14&&f.kind==='school')glass=Math.max(glass,transmission(heard.page,f,rooms).glass)
      if(heard.pageOpen&&f.kind==='school'&&y>16&&y<22)
        open=Math.max(open,transmission(heard.pageOpen,f,rooms).hz)
      if(heard.pageReply&&f.kind==='pool'){
        const sig=transmission(heard.pageReply,f,rooms)
        const entry=[gym.exit,0,1.56]
        if(!passed){
          const prev=transmission(heard.pageReply,last.f,rooms)
          assert.ok(Math.abs(sig.gain-prev.gain)<.02&&Math.abs(sig.pan-prev.pan)<.05,label+' lost at threshold')
          travel=sig.hz;passed=true
        }
        if(f.action==='answer'&&Math.cos(yaw)<-.98){
          turn=Math.max(turn,sig.hz)
          assert.ok(!poolRay(eye,entry)&&!trace([x,y+gym.depth,z],[gym.exit,55.3,1.56]),label+' exit blocked')
          if(!seen.has(2)){seen.add(2);views++}
        }
        if(y>4)break
      }
      last={f,mix}
    }
    assert.deepEqual(Object.keys(heard),['page','pageOpen','lastBell','pageEnd','pageReply'])
    assert.equal(heard.lastBell.x,c.bell.x)
    assert.equal(heard.lastBell.y,c.bell.y)
    assert.ok(glass>.94&&open>3100&&passed&&turn>1.4*travel,[seed,mild,glass,open,travel,turn].join(' '))
    assert.deepEqual([...seen],[0,1,2],seed+' '+mild+' '+[...seen])
    walks++
  }
}
assert.equal(mirror.size,2)
// Controlled orientation and occlusion, including a half height wall.
const s={x:2,y:4,z:1.55,id:2},f={x:0,y:0,z:1.55,yaw:0,id:2}
const rooms=[{id:2,walls:[]}]
const clear=transmission(s,f,rooms)
rooms[0].walls.push({x:-4,X:4,y:2,Y:2.2,z:0,Z:1})
assert.equal(clear.gain,transmission(s,f,rooms).gain)
rooms[0].walls[0].Z=2
const dull=transmission(s,f,rooms)
assert.ok(dull.gain<clear.gain*.7&&dull.hz<clear.hz*.48)
assert.ok(transmission(s,{...f,yaw:Math.PI},rooms).pan<0&&clear.pan>0)
console.log({walks,probes,views,frames})
