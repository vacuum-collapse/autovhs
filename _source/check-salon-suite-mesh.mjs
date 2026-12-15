// Independent geometric tests of the new apartments. Walk the actual
// visible mesh at normal and sprint speeds, including mirrored entries.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {plan} from './dist/plan.js'
import {walker} from './dist/walker.js'
import {draughtAngle} from './dist/salon-draught.js'
import {compress,halfBits} from './dist/payload.js'
import {obstacles} from './mesh-clearance.mjs'
import {rays} from './mesh-rays.mjs'

const {min,max,abs,hypot,sin,cos}=Math
const modes=new Set(),features=new Set(),materials=new Set()
let frames=0,worst=1,jolt=0,poses=0,takes=0,peak=0,floorRays=0
function animate(room,seed){
  const {v,i,runs}=room
  const mesh={v};compress(mesh)
  const bits=new Uint16Array(mesh.v.buffer)
  for(let k=0;k<runs.length;k+=8){
    const [, ,x,y,z,dx,dy,dz]=runs.subarray(k,k+8)
    for(let j=runs[k];j<runs[k+1];j++){
      const index=i[j],p=index*12,kind=v[p+6]
      if(kind<988||kind>991)continue
      materials.add(kind)
      assert.equal(bits[16*index+15],halfBits(kind))
      const [X,Y,Z]=[v[p],v[p+1],v[p+2]]
      if(kind===991){
        assert(abs(X-x)+.026<=dx&&abs(Z-z)+.006<=dz)
      }
      if(kind!==989&&kind!==990)continue
      const side=Math.sign(v[p+7]),a=v[p+7]-side*64,b=v[p+8]
      assert(abs(a)<=22&&b>0&&b<room.depth)
      for(const t of [0,4.27,11.1,18.3,25.9,32.4,39.17,3914.23]){
        const theta=draughtAngle(a,b,side,t)
        const u=(X-a)*cos(theta)-(Y-b)*sin(theta)+a
        const d=(X-a)*sin(theta)+(Y-b)*cos(theta)+b
        assert(abs(u-x)<=dx&&abs(d-y)<=dy,seed+' loose leaf clipped')
        poses++
      }
    }
  }
}

function thresholds(room){
  const ray=rays(room)
  const {suite}=room.custom
  for(const g of suite.ports){
    if(!g.path||g.b==null)continue
    for(const s of [-.31,0,.31]){
      const x=g.x-g.ny*s,y=g.y+g.nx*s
      const hit=ray([x,y,1.968],[x,y,-.132],15)
      assert(hit&&hit.t*2.1>1.91,'floor under '+room.seed+' gate '+g.id)
      assert.equal(ray([x-.63*g.nx,y-.63*g.ny,1.57],[x+.63*g.nx,y+.63*g.ny,1.57],15),undefined)
      floorRays++
    }
  }
}

function shoot(seed,entry,dense){
  const controls=dense?{density:1,clutter:1,ornament:1,disorder:1,drift:1}:{drift:1}
  const spec={id:13,seed,choose:'salon',entry,controls}
  const room=build(spec)
  const {custom:c,v,i}=room,s=c.suite
  assert(s,seed+' no apartment')
  assert.deepEqual(c,plan(spec).custom)
  const vertices=v.length/12
  assert(Number.isInteger(vertices)&&vertices<465000)
  assert(i.length%3===0&&i.every(index=>index<vertices)&&v.every(Number.isFinite))
  peak=max(peak,vertices)
  modes.add(s.mode)
  if(s.rooms.some(q=>q.loft))features.add('loft')
  if(s.rooms.some(q=>q.lantern))features.add('lantern')
  if(c.landings)features.add('landing')
  if(c.stops.some(q=>q.type==='folio'))features.add('register')
  for(const g of s.ports)features.add(g.kind)
  animate(room,seed)
  thresholds(room)
  const distance=obstacles(room)
  const prev=plan({id:12,seed}),next=plan({id:14,seed,entry:room.exit,choose:'offices'})
  for(const flee of [false,true]){
    const sequence=flee?undefined:'full'
    const profile={...room.profile,panic:Number(flee),runAt:flee?.273:undefined}
    globalThis.matchMedia=()=>({matches:flee})
    const poses=[prev,{...room,profile},next]
    const walk=walker(seed,()=>{},13,false,undefined,sequence)
    let last,finished=false,peakSpeed=0
    for(let frame=0;frame<144*72;frame++){
      const f=walk.advance(1/72,poses)
      if(f.id!==13){finished=true;break}
      const {x,y,z,pitch,yaw}=f
      assert(Number.isFinite(x+y+z+pitch+yaw))
      if(last)jolt=max(jolt,hypot(last.x-x,last.y-y,last.z-z))
      last=f
      peakSpeed=max(peakSpeed,f.speed)
      frames++
      // The stepped lift lobby is swept separately in check-palier-mesh.
      if(y<s.A-.29||y>s.B)continue
      const {gap,closest}=distance(x,y,min(.591,worst))
      if(gap<.301)throw Error(JSON.stringify({seed,entry,t:f.t,gap,x,y,z,closest}))
      worst=min(worst,gap)
    }
    assert(finished,seed+' did not exit')
    if(flee)assert(peakSpeed>2.05)
    takes++
  }
}

// Include the cramped halls, narrowest turns and the long unbroken axis.
for(const [seed,dense] of [[1,true],[3,false],[5,true],[14,true],[24,false],[32,true],[44,true],[12,false],[60,true]]){
  shoot(seed,seed%2?-8:8,dense)
  if([14,24,44].includes(seed))shoot(seed,-8,dense)
}
delete globalThis.matchMedia
assert.equal(modes.size,7)
assert(['loft','lantern','breach','fan','arcade','leaves','guichet','landing','register','columns'].every(k=>features.has(k)))
assert.deepEqual([...materials].sort(),[988,989,990,991])
assert(poses>8000&&jolt<.154)
console.log({takes,frames,features:[...features],worst,jolt,poses,floorRays,peak})
