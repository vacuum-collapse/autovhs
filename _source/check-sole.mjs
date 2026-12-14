import assert from 'node:assert/strict'
import {random} from './dist/plan.js'
import {shoes,shoePressure,shoeSurface,makeFootsteps} from './dist/footsteps.js'
const near=(x,y)=>assert(Math.abs(x-y)<1e-8,`${x} vs ${y}`)
const newStock={seed:6318,cleanliness:1,wear:0,age:.14}
const oldStock={...newStock,cleanliness:0,wear:1,age:.92}
const tile={kind:'offices',id:13,profile:newStock,phaseY:18.2854}
const civic={...tile,kind:'municipal',custom:{},phaseY:3.74}
const salons={...tile,kind:'salon',custom:{c:1.75,hinge:15.42}}
const at=(r,material,x,y)=>shoeSurface(r,material,x,y)
const joint=(r,material,x,y)=>at(r,material,x,y).joint

// A real one-foot tile, a one-metre-twenty brass division and two
// alternate five-finger packet sizes, as laid out by the floor shaders.
for(const [r,s,w] of [[tile,'tile',.3048],[civic,'tile',.3048],[civic,'stone',1.2]]){
  for(const n of [-17,-3,0,9,21]){
    near(joint(r,s,.5*w,w*n-r.phaseY),1)
    near(joint(r,s,w*n,.5*w-r.phaseY),1)
    near(joint(r,s,.5*w,w*(n+.42)-r.phaseY),0)
    near(joint({...r,phaseY:r.phaseY+.63},s,w*.5,w*n-r.phaseY-.63),1)
  }
}
for(const [r,w] of [[tile,.347],[civic,.346]]){
  const edge=(x,y)=>joint(r,'oak',x*w,w*y-r.phaseY)
  near(edge(.4,.51),1)
  near(edge(.31,.51),0)
  near(edge(1.46,.4),1)
  near(edge(1.31,.51),0)
}
for(const side of [-1,1]){
  const h=salons.custom
  const x=h.c+side*.263,z=.122*8
  const y=h.hinge-.263+z
  near(joint(salons,'oak',x,y),1)
  near(joint(salons,'oak',x,y+.061),0)
}
const gym={...tile,kind:'school',entry:4.7,exit:-3,custom:{far:4.8,sign:-1}}
near(joint(gym,'oak',2,29-.037+.05715*6),1)
near(joint(gym,'tile',gym.entry+.1524,2.1),1)
near(joint(gym,'tile',1.22,13.72+.1524),1)
near(joint(gym,'tile',-4.8+.1524,45.71),1)
near(joint(gym,'tile',-1.11,51.835-.1524),1)
near(joint(gym,'tile',gym.exit-.1524,58.4),1)
const block={...tile,kind:'classrooms',custom:{}}
near(joint(block,'linoleum',1.82*5,.7),1)
near(joint(block,'tile',.25,8*.204-block.phaseY),1)
const cross=(a,b)=>joint(block,'oak',(a-b)*.0395/.707107,(a+b)*.0395/.707107)
near(cross(.5,0),1)
near(cross(.5,.5),0)
near(cross(3,.5),1)
near(cross(3.5,.5),0)
let grit=0,polish=0,lay=0
for(let i=0;i<320;i++){
  const x=6*Math.sin(i*.273),y=i*.1543
  const fresh=at(tile,'tile',x,y),loose=at({...tile,profile:oldStock},'tile',x,y)
  const next=at(tile,'tile',x+.0001,y-.0001)
  assert(Math.abs(fresh.texture-next.texture)<.003)
  near(fresh.grit,0)
  near(loose.grip,0)
  near(fresh.texture,loose.texture)
  if(loose.grit>.12)grit++
  if(fresh.grip>.12)polish++
  const thick=at(tile,'carpet',x,y)
  const thin=at({...tile,profile:oldStock},'carpet',x,y)
  assert(thick.pile>thin.pile)
  near(thin.grit,0)
  near(thick.grip,0)
  lay+=thick.pile-thin.pile
}
assert(grit>44&&grit<181&&polish>44&&polish<181&&lay>179)

const print=(q)=>{
  const data=new Float32Array(q.count)
  shoePressure(data,q)
  return data
}
const r=random(71),a=random(91),b=random(91)
let draws=0
const step=shoes(741,(x,y)=>{draws++;return x+(y-x)*a()})
const other=shoes(741,(x,y)=>x+(y-x)*b())
const surfaces=['carpet','stone','tile','concrete','oak','resin','linoleum','quarry','tread','vinyl','rubber']
let peak=0,trials=0,changed=0,same=0,heelFirst=0,ballFirst=0
for(const surface of surfaces){
  for(let i=0;i<64;i++){
    const speed=[0,.036,.42,.71,1.21,1.81,2.4,4.7][i%8]
    const profile=i%4===0?{...newStock,classic:true}:i%4===1?undefined:
      i%4===2?oldStock:newStock
    const room={...civic,profile}
    const pose={x:18*r()-6,y:36*r(),vx:r()-.5,vy:r()-.5,turn:r()*5-2.5,yaw:6*r()}
    const d={speed,side:i%3===0?1:-1}
    const q=step(d,pose,surface,room),p=other(d,pose,surface)
    near(q.start,p.start)
    assert(q.start>=0&&q.start<.031&&q.toe>.012&&q.lift>q.toe)
    const data=print(q)
    if(!profile||profile.classic||surface==='tread'||surface==='rubber'){
      assert.equal(q.trace,undefined)
      assert.deepEqual(data,print(p))
      same++
    }else{
      assert(q.trace)
      if(q.trace.land>q.toe)ballFirst++
      else heelFirst++
      assert(q.trace.land<q.lift&&q.trace.land>=0)
      assert(Math.min(q.toe,q.trace.land)<.108)
      if(i<11)assert.deepEqual(data,print(q))
      changed++
    }
    assert.equal(data[0],0)
    assert(Math.abs(data.at(-1))<.003)
    for(const x of data)peak=Math.max(peak,Math.abs(x))
    trials++
  }
}
assert(peak>.031&&peak<.46)
assert(heelFirst>65&&ballFirst>32)
assert.equal(draws,7*trials)
near(a(),b())

// Looking away changes the projection of the shoe into the camera's
// left and right channels. The same patches of floor bear the weight.
function capture(yaw){
  let pan,starts=0
  const rng=random(33)
  const A={
    createBuffer:(n,size,hz)=>{assert(n===1&&hz===16000);return {getChannelData:()=>new Float32Array(size)}},
    createBufferSource:()=>({start(){starts++},stop(){}})
  }
  const play=makeFootsteps({A,init:s=>s,pan:x=>{pan=x},transient:()=>({gain:{}}),
    seed:841,uni:(x,y)=>x+(y-x)*rng()})
  const q=play(1,{speed:1.12,side:1},{yaw,x:2,y:4,vx:0,vy:1.12},'tile',1,.109,tile)
  assert.equal(starts,1)
  return [pan,q.trace.heel,q.trace.toe]
}
const front=capture(0),back=capture(Math.PI),side=capture(Math.PI*.5)
assert.deepEqual(front.slice(1),back.slice(1))
assert.deepEqual(front.slice(1),side.slice(1))
near(front[0],-back[0])
assert(front[0]>0&&side[0]<0)
console.log({trials,changed,same,peak,grit,polish,draws,heelFirst,ballFirst})
