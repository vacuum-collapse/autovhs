// Confirm a real bridge crossing and the two matching pieces of luggage.
import assert from 'node:assert/strict'
import {rays,dot,sub} from './mesh-rays.mjs'
import {plan} from './dist/plan.js'
import {build} from './dist/build.js'
import {fullLens} from './test-telephoto.mjs'
import {location} from './test-opening.mjs'

let runs=0,probes=0,checks=0
const dirs=new Set(),courts=new Set()
for(const varied of [false,true])for(const seed of varied?[0,2,3,4,7,10,14,22,25,33,53]:[0,1,7,2592,2578,59101,3571908897,4194304]){
  const start=varied?location('gates',seed):null
  const prev=varied?start.rooms[0]:plan({id:11,seed})
  const room=build(varied?{...start.spec,compact:false}:{id:12,seed,entry:prev.exit})
  const next=plan({id:13,seed,entry:room.exit,choose:'school'})
  const {A,B,dir,cases}=room.custom
  assert.equal(!!room.custom.journey,varied)
  if(varied){
    courts.add(room.custom.journey.back)
    assert.ok(room.v.length<226000*12)
  }
  dirs.add(dir)
  assert.ok(Math.abs(B-A)>2.78+2.3,"track overlaps the split-flap housing")
  const {v}=room
  let moving=0,leaves=0,machinery=0
  for(let n=0;n<v.length;n+=12){
    const kind=v[n+6]
    if(kind===1010||kind===1011)machinery++
    if(kind===87||kind===88){moving++;assert.ok(v[n+1]<19)}
    if(kind>=89&&kind<=92){
      leaves++
      const sign=kind%2?-1:1
      assert.ok((v[n]-B)*sign+1.332>1.28,'gate not fully clear')
      v[n]+=sign*1.332
    }
  }
  assert.equal(moving,48)
  assert.ok(leaves>0)
  assert.equal(machinery>0,!!room.custom.background)
  const hit=rays(room)
  for(const mild of [false,true]){
    globalThis.matchMedia=()=>({matches:mild})
    const events=[],seen=new Set(),walk=fullLens(seed,(type,d)=>{if(type==='route')events.push(d.kind)},12)
    let exit=false
    for(let i=0;i<72*(varied?130:85);i++){
      const f=walk.advance(1/72,[prev,room,next])
      if(f.id!==12){exit=true;break}
      const {x,y,z,action,encounter,yaw,pitch}=f,eye=[x,y,z]
      const label=[seed,mild,action,f.t.toFixed(2),x.toFixed(2),y.toFixed(2)].join(' ')
      if(y>18.4&&y<19.2)assert.ok(f.screenTime>2.45&&Math.abs(x-B)<.85,label)
      if(!mild&&i%14===0&&y<room.depth-.25){
        for(const u of [x-.23,x,x+.23]){
          const floor=hit([u,y,2],[u,y,-.04])
          assert.ok(floor&&floor.t>.95,label+' obstacle or missing floor '+JSON.stringify(floor))
          probes++
        }
      }
      function check(key,target,min=.98){
        if(seen.has(key))return
        const d=sub(target,eye)
        const look=[Math.sin(yaw)*Math.cos(pitch),Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch)]
        if(dot(d,look)<min*Math.hypot(...d))return
        const obstacle=hit(eye,target)
        if(obstacle) return
        seen.add(key);checks++
      }
      if(action==='tag')check('first tag',[cases[0].x+.06,12.39,.47])
      if(action==='board'&&encounter>2.32&&f.zoom>1.3)check('boarding',[A,18.68,2.13])
      if(action==='release'&&f.screenTime>2.5)check('threshold',[B,20,1.45])
      if(action==='apron'&&f.speed<.05)check('apron',[B+dir*4.98,29.4,1.75],.995)
      if(action==='duplicate'&&f.speed<.05){
        check('second board',[B,47.48,2.13])
        if(f.zoom>1.4)check('second tag',[cases[1].x+.06,41.19,.47],.995)
      }
    }
    assert.ok(exit)
    assert.deepEqual(events,['board','release'])
    assert.deepEqual([...seen],['first tag','boarding','threshold','apron','second board','second tag'],seed+' '+mild+' '+[...seen])
    runs++
  }
}
assert.equal(dirs.size,2)
assert.equal(courts.size,3)
console.log({runs,probes,checks})
