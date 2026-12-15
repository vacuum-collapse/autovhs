// Follow the real operator through each kind of campus, including short
// approaches from the far side. Compare the mesh to the survey, then
// solve the full arc of the pendulum independently of the shader.
import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {build} from './dist/build.js'
import {walker} from './dist/walker.js'
import {yardPoint} from './dist/class-yard.js'
import {rayGrid} from './dist/ray-field.js'
import {obstacles} from './mesh-clearance.mjs'
import {compress,halfBits} from './dist/payload.js'

const {min,max,abs,sin,cos,hypot}=Math
const paths=new Set(),exhibits=new Set(),axes=new Set(),fronts=new Set()
let frames=0,probes=0,swings=0,walks=0,peak=0,minGap=Infinity,jolt=0,side=0
function pendulum(room){
  const {v,i,runs}=room
  const mesh={v};compress(mesh)
  const bits=new Uint16Array(mesh.v.buffer)
  for(let k=0;k<runs.length;k+=8){
    const [a,b,x,y,z,dx,dy,dz]=runs.subarray(k,k+8)
    for(let j=a;j<b;j++){
      const index=i[j],p=12*index
      if(v[p+6]!==1014)continue
      assert.equal(bits[16*index+15],halfBits(1014))
      const X=v[p],Y=v[p+1],Z=v[p+2],pin=v[p+7],across=v[p+8]>8
      const lever=v[p+8]-(across?12:4)
      const q=room.custom.blocks.find(b=>b.court?.exhibit==='pendulum'&&
        X>b.x&&X<b.X&&Y>b.y&&Y<b.Y)?.court
      assert(q&&q.nx!==undefined)
      assert.equal(across,!!q.nx)
      axes.add(across)
      const [cx,cy]=yardPoint(q,q.centre,q.pivot)
      assert(abs(lever-(across?X-cx:Y-cy))<.00001)
      assert(abs(lever)<=.252&&pin>4.7&&pin<=7.62)
      for(const t of [-.207,-.11,0,.11,.207]){
        const displacement=lever*cos(t)-(Z-pin)*sin(t)-lever
        const u=X+(across?displacement:0),w=Y+(across?0:displacement)
        const h=pin+lever*sin(t)+(Z-pin)*cos(t)
        assert(abs(u-x)<=dx&&abs(w-y)<=dy&&abs(h-z)<=dz)
        assert(h>1.031)
        assert(abs((u-q.x)*q.ny-(w-q.y)*q.nx)>q.radius+.057)
        assert(hypot(u-cx,w-cy)<1.55)
        swings++
      }
    }
  }
}
function thresholds(room){
  const grid=rayGrid(room)
  for(const b of room.custom.blocks)if(b.court){
    side+=Number(!!b.sideYard)
    const q=b.court
    exhibits.add(q.exhibit)
    for(const u of [-.513,0,.513]){
      for(let v=-.61;v<q.L+.61;v+=.217){
        const [x,y]=yardPoint(q,u,v)
        const d=grid.trace(x,y,1.982,0,0,-1,2.18)
        assert(d>=1.969&&d<1.986,JSON.stringify({x,y,d,seed:room.seed}))
        probes++
      }
      const [x,y]=yardPoint(q,u,-.667)
      const d=grid.trace(x,y,1.83,q.nx,q.ny,0,q.L+1.334)
      assert(d>=q.L+1.33,'impassable '+q.exhibit+' entrance')
    }
  }
}

function walk(spec){
  const room=build({...spec,compact:false}),{v,i,custom:c}=room
  assert.deepEqual(c,plan(spec).custom)
  assert(c.campus)
  paths.add(c.campus.mode)
  for(const q of c.campus.fronts)fronts.add(q.type)
  assert(v.every(Number.isFinite)&&i.every(j=>j<v.length/12))
  peak=max(peak,v.length/12)
  assert(peak<277000)
  thresholds(room)
  if(c.blocks.some(b=>b.court?.exhibit==='pendulum'))pendulum(room)
  const distance=obstacles(room)
  const before=plan({id:12,seed:spec.seed}),after=plan({id:14,seed:spec.seed,choose:'offices',entry:room.exit})
  for(const sprint of [false,true]){
    const profile={...room.profile,panic:+sprint,runAt:sprint?.291:undefined}
    globalThis.matchMedia=()=>({matches:sprint})
    const poses=[before,{...room,profile},after]
    const camera=walker(spec.seed,()=>{},13,false,undefined,sprint?undefined:'full')
    let exited=false,old,top=0
    for(let frame=0;frame<180*72;frame++){
      const f=camera.advance(1/72,poses)
      if(f.id!==13){exited=true;break}
      const {x,y,z,pitch,yaw}=f
      assert(Number.isFinite(x+y+z+pitch+yaw))
      if(old)jolt=max(jolt,hypot(x-old.x,y-old.y,z-old.z))
      frames++;old=f;top=max(top,f.speed)
      if(frame%2)continue
      const {gap,closest}=distance(x,y,min(.573,minGap))
      if(gap<.293)throw Error(JSON.stringify({spec,sprint,x,y,z,t:f.t,gap,closest}))
      minGap=min(minGap,gap)
    }
    assert(exited)
    if(sprint)assert(top>2.05)
    walks++
  }
}
for(const [seed,entry] of [[1,8],[2,-8],[7,8],[13,8],[14,-8],[14,8],[15,8],[19,8],[20,-8],[20,8],[35,8]]){
  walk({seed,entry,id:13,choose:'classrooms',controls:{density:1,clutter:1,drift:1,ornament:1}})
  globalThis.gc?.()
}
delete globalThis.matchMedia
assert.equal(paths.size,8)
assert.equal(exhibits.size,5)
assert.equal(fronts.size,4)
assert.equal(axes.size,2)
assert(swings>12000&&probes>600&&side>0&&jolt<.159)
console.log({walks,frames,peak,swings,side,probes,jolt,minGap,paths:[...paths],exhibits:[...exhibits]})
