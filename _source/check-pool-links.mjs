// Linked baths at standard and extreme profiles. The compact survey
// (check-pool) and submerged sightline test (check-learner) remain separate.
import assert from 'node:assert/strict'
import {location} from './test-opening.mjs'
import {walker} from './dist/walker.js'
import {plan,at} from './dist/plan.js'
import {build} from './dist/build.js'
import {walkingLine} from './dist/footpath.js'
import {flightLine} from './dist/flight-path.js'
import {poolHeight} from './dist/pool.js'
import {poolCeiling} from './dist/pool-plan.js'
import {decisions} from './dist/decisions.js'
import {obstacles} from './mesh-clearance.mjs'
import {rays} from './mesh-rays.mjs'
import {backgroundState} from './dist/background.js'

const {abs,min,max,hypot,sin,cos}=Math
const n=x=>Math.round(x*1000)/1000
const normal={drift:1,panic:0,zoom:1}
const rich={...normal,density:1,complexity:1,clutter:1,disorder:1,weirdness:1,decoherence:1}
const trials=+process.env.TRIALS||264
const count={},shapes=new Set()
function add(kind){count[kind]=(count[kind]||0)+1}
let clearance=10,meshGap=10,head=10,frames=0,probes=0,peak=0

function current(c){
  const q=c.float
  if(!q)return
  add(q.ring?'ring':'ball')
  const {x,y,radius,ring}=q
  assert(abs(x-c.waterCue.x+(ring?96:32)-c.ball.x)<1e-6)
  assert(abs(y-c.waterCue.y-c.ball.y)<1e-6)
  const tank=c.basins.find(t=>t.l<x&&t.r>x&&t.a<y&&t.b>y)
  assert(tank)
  for(let second=0;second<155;second+=.214){
    const t=.239*second+3.173*x
    const u=x+.269*sin(t)+.086*cos(1.873*t),v=y+.419*cos(.83*t)-.114*sin(1.245*t)
    assert(min(u-tank.l,tank.r-u,v-tank.a,tank.b-v)>radius+.021)
    for(const [l,a,h,b] of c.piers)assert(hypot(max(0,l-u,u-h),max(0,a-v,v-b))>radius)
    if(tank.lanes){
      const lane=c.sign*(tank===c.basins[0]?1:-1)>0?tank.l+(tank.r-tank.l)/3:tank.r-(tank.r-tank.l)/3
      assert(abs(u-lane)>radius+.056)
    }
    if(c.board)assert(hypot(u-c.board.x,v-c.board.y)>radius+.557)
  }
}

function inspect(spec){
  const room=plan(spec),c=room.custom,k=c.links
  if(c.learner){
    const rinse=c.bands.find(b=>b.rinse)?.rinse
    if(rinse){
      add(rinse.front?'rinseIn':'rinseOut')
      assert(rinse.rows.length===2&&abs(rinse.enter-rinse.leave)>13)
    }
    const lane=c.bands.find(b=>b.lane)
    if(lane){
      add('training')
      assert.equal(lane.route.length,3)
      assert([lane.route[0],lane.route[2]].includes(lane.x))
    }
    if(c.background){
      const {kind,trigger}=c.background
      assert(kind==='chainSet'||kind==='pipeKnock')
      assert(trigger>=0&&trigger<room.length)
      add(kind)
    }
    return
  }
  current(c)
  if(!k){add('compact');return}
  const kind=k.paired?'loop':k.relay?'relay':'long'
  add(kind)
  if(k.cut)add('cut')
  assert.equal(room.large,true)
  assert(room.depth>46&&room.depth<57)
  assert.equal(k.legs.length,k.paired?6:4)
  assert.equal(k.tanks.length,k.relay||k.paired?2:1)
  assert(k.legs[0][0]===c.B&&k.legs.at(-1)[0]===c.B)
  assert(k.tanks.includes(k.end))
  shapes.add([kind,...k.legs.flat().map(n)].join(','))
  const copy=plan(spec)
  assert.deepEqual(room.path,copy.path)
  assert.deepEqual(c,copy.custom)
  assert.equal(c.wet.length,c.basins.length+Number(!!c.wash))
  for(const [i,tank] of c.basins.entries()){
    const {l,a,r,b}=tank
    assert.deepEqual(c.wet[i],[l,a,r,b])
    assert(l>-12&&r<12&&a>2.15&&b<room.depth-2.15&&l<r&&a<b)
    for(const o of c.basins)if(o!==tank)assert(l>o.r||r<o.l||a>o.b||b<o.a)
  }
  const lines=[at,walkingLine(room,decisions(room,()=>{},false).marks),flightLine(room)]
  const blocked=[...room.walls,...c.walkBlocks].filter(q=>!(q.z>2.013||q.Z<.205))
  for(const line of lines)for(let s=.081;s<room.length;s+=.191){
    const [x,y]=line(room,s),z=poolHeight(room,x,y)
    assert(poolCeiling(room,x,y)-z>1.91)
    for(const q of blocked){
      const d=max(0,q.x-x,x-q.X)
      if(d>clearance)continue
      const gap=hypot(d,max(0,q.y-y,y-q.Y))
      clearance=min(clearance,gap)
      if(gap<=.395)assert.fail(JSON.stringify([spec,s,x,y,q]))
    }
    probes++
  }
}

// Real first-room builds, both camera speeds and the rendered supporting
// faces. Enforce one emission per local mechanism even on a return path.
function exercise(seed){
  const {room,first,spec}=location('pool',seed,normal)
  const c=room.custom
  const mesh=build({...spec,trace:false,compact:false,exportMesh:true})
  const {v,i,waterCount}=mesh,verts=v.length/12
  assert.deepEqual(room.path,mesh.path)
  assert.deepEqual(c,mesh.custom)
  assert(verts<244000&&waterCount>0&&v.every(Number.isFinite)&&i.every(k=>k<verts))
  peak=max(peak,verts)
  const seen=new Set()
  for(let p=6;p<v.length;p+=12)seen.add(v[p])
  assert.equal(seen.has(996),!!c.float)
  assert.equal(seen.has(997),c.background?.kind==='pipeKnock')
  assert.equal(seen.has(998),seen.has(997))
  assert.equal(seen.has(999),c.background?.kind==='chainSet')
  const hit=c.learner?null:obstacles(mesh,.564,2.053)
  const ray=c.learner?null:rays(mesh)
  for(const run of [false,true]){
    const {rooms,room:copy}=location('pool',seed,run?{...normal,panic:1,runAt:1.55}:normal)
    const calls=[]
    const op=walker(seed,(key,q)=>{if(key==='route'&&q.background)calls.push(q)},first)
    let past=false,flight=false
    for(let i=0;i<72*310;i++){
      const f=op.advance(1/72,rooms)
      if(f.id!==first){past=true;break}
      const {x,y,z,t}=f
      assert(Number.isFinite(x+y+z+f.pitch+f.yaw))
      if(f.panicAge>=0)flight=true
      if(c.background&&calls.length){
        const scene=copy.background
        const b=backgroundState(scene,t,19.5)
        assert(abs(b[1]-c.background.y-19.5)<.00001&&abs(b[3]-(t-scene.t))<.00001)
      }
      if(hit&&i%3===0){
        const h=poolHeight(room,x,y)
        head=min(head,poolCeiling(room,x,y)-z)
        const {gap,closest}=hit(x,y,.81)
        meshGap=min(meshGap,gap)
        if(gap<=.293)assert.fail(JSON.stringify({seed,run,x,y,z,t,gap,m:closest?.m}))
        if(i%27===0)assert(ray([x,y,h+.171],[x,y,h-.164]),'unsupported '+seed+' '+t)
      }
      frames++
    }
    assert(past)
    if(run)assert(flight)
    if(c.background){
      assert.deepEqual(calls.map(q=>q.kind),[c.background.kind])
      assert(calls[0].local)
    }
    add('walks')
  }
}

for(let seed=0;seed<trials;seed++)for(const controls of [normal,rich]){
  const id=controls===normal?8:15+seed%46
  const entry=[-9.61,-6.14,0,.371,6.6,9.53][seed%6]
  inspect({id,seed,entry,choose:'pool',controls,
    part:{span:4,theme:'school',epoch:Math.max(0,Math.floor((id-8)/4)),step:seed%3}})
}
if(trials>=264){
  for(const kind of ['ring','ball','compact','long','relay','loop','cut','rinseIn','rinseOut','training','chainSet','pipeKnock'])
    assert(count[kind]>1,kind)
  assert(shapes.size>39)
}
for(const seed of String(process.env.SEEDS||'1,2,9,19,29,32,38,56,104').split(',').map(Number))exercise(seed)
assert(head>.209&&clearance>.395&&meshGap>.293)
console.log({count,shapes:shapes.size,peak,probes,frames,head:n(head),clearance:n(clearance),meshGap:n(meshGap)})
