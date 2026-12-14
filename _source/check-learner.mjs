// Real route, real mesh, light plan parity and emergency detours. The
// standing cylinder follows the operator down both flights. Looking up
// through the observation light must still hit the lane from above it.
import assert from 'node:assert/strict'
import {itinerary} from './dist/itinerary.js'
import {opening} from './dist/opening.js'
import {sectionSpec} from './dist/cue.js'
import {readControls} from './dist/profile.js'
import {lightPlan} from './dist/fittings.js'
import {walker} from './dist/walker.js'
import {build} from './dist/build.js'
import {at} from './dist/plan.js'
import {ticksPerSecond} from './dist/transport.js'
import {poolHeight} from './dist/pool.js'
import {poolCeiling} from './dist/pool-plan.js'
import {rays} from './mesh-rays.mjs'
const {abs,min,max,hypot,floor,sqrt}=Math
const n=x=>Math.round(x*1000)/1000
const rich='density=1&weirdness=1&complexity=1&age=1&wear=1&rubble=1&disorder=1&clutter=1&cleanliness=0'
const poor='density=0&weirdness=0&complexity=0&age=0&wear=0&rubble=0&disorder=0&clutter=0&cleanliness=1'
function clip(poly,z,up){
  const next=[]
  let [u,v,w]=poly.at(-1),inside=up?w>=z:w<=z
  for(const [x,y,h] of poly){
    const keep=up?h>=z:h<=z
    if(keep!==inside){
      const t=(z-w)/(h-w)
      next.push([u+(x-u)*t,v+(y-v)*t,z])
    }
    if(keep)next.push([x,y,h])
    inside=keep;u=x;v=y;w=h
  }
  return next
}
function near2(x,y,p){
  let [a,b]=p.at(-1),lo=Infinity,hi=-Infinity,m=Infinity
  for(const q of p){
    const u=q[0]-a,v=q[1]-b,dx=x-a,dy=y-b
    const cross=dx*v-dy*u
    lo=min(lo,cross);hi=max(hi,cross)
    const t=max(0,min(1,(dx*u+dy*v)/(u*u+v*v||1)))
    m=min(m,(dx-u*t)**2+(dy-v*t)**2)
    a=q[0];b=q[1]
  }
  return lo>=-1e-8&&hi>1e-7||hi<=1e-8&&lo< -1e-7?0:m
}
function obstacles(room){
  const {v,i,opaque}=room,cell=new Map()
  const xyz=j=>[v[j],v[j+1],v[j+2]]
  for(let n=0;n<opaque;n+=3){
    const a=12*i[n],b=12*i[n+1],c=12*i[n+2],kind=v[a+6]
    if(kind===15)continue
    const low=min(v[a+2],v[b+2],v[c+2]),high=max(v[a+2],v[b+2],v[c+2])
    if(low>2.079||high< -3.2)continue
    const x=min(v[a],v[b],v[c]),X=max(v[a],v[b],v[c])
    const y=min(v[a+1],v[b+1],v[c+1]),Y=max(v[a+1],v[b+1],v[c+1])
    const tri={p:[xyz(a),xyz(b),xyz(c)],x,X,y,Y,m:kind,low,high}
    for(let j=floor(x-.49);j<=X+.49;j++)for(let k=floor(y-.49);k<=Y+.49;k++){
      const id=k*512+j
      if(!cell.has(id))cell.set(id,[])
      cell.get(id).push(tri)
    }
  }
  return (x,y,z,Z,limit=.49)=>{
    let gap=limit,closest
    for(const a of cell.get(floor(y)*512+floor(x))||[]){
      if(a.X+gap<x||a.x-gap>x||a.Y+gap<y||a.y-gap>y||a.low>Z||a.high<z)continue
      let p=a.p
      if(a.low<z)p=clip(p,z,true)
      if(a.high>Z)p=clip(p,Z,false)
      if(!p.length)continue
      const d=sqrt(near2(x,y,p))
      if(d<gap){gap=d;closest=a}
    }
    return {gap,closest}
  }
}
let meshes=0,walks=0,frames=0,anchors=0,support=0,peak=0,cancels=0
let clearance=10,roof=10
let doorCuts=0,poses=0,minDot=1
function sweep(mesh,c,ray){
  const q=c.doorBank
  if(!q?.moving)return
  for(let i=0;i<q.count;i++){
    const y=q.y+q.dir*q.step*(i-(q.count-1)*.5)-.354*q.nx
    for(const angle of [.176,.466,.726,.797,.851]){
      const u=Math.cos(angle),v=Math.sin(angle)
      const point=(d,z)=>[q.x-q.nx*v*d,y+q.nx*u*d,z]
      // Drape, cantilever seat, latch, folded cloth and the wall peg
      // all have to clear the final overshoot inside a 685 mm stall.
      for(const z of [.621,.653,.721,1.173,1.536,1.692]){
        const hit=ray(point(.112,z),point(.706,z),800+i)
        assert.ok(!hit,'leaf contact '+JSON.stringify({seed:mesh.seed,i,angle,z,hit}))
        doorCuts++
      }
    }
  }
}
function keyVisible(f,c,ray,seed){
  const echo=f.action==='poolReturn',sec=echo?f.encounter-1200:f.waterTime
  const stop=echo?2.611:1.689
  if(Math.abs(sec-stop)>=.00691)return
  const clamp=x=>max(0,min(1,x))
  const ease=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
  const u=echo?.651*ease(.398,2.51,sec):ease(.09,1.72,sec)*(1-ease(1.72,3.37,sec))
  const p=c.key
  const x=p.x+c.sign*.147*u*Math.sin(sec*2.612)
  const y=p.y+.091*u*Math.sin(sec*3.411)+.109*u
  const z=p.z+(p.d-.328)*u+(echo?.027*Math.sin(3.52*sec)*u:.017*Math.sin(11*sec)*u)
  const origin=[f.x,f.y,f.z],target=[x,y,z]
  const dot=(Math.sin(f.yaw)*Math.cos(f.pitch)*(x-f.x)+Math.cos(f.yaw)*Math.cos(f.pitch)*(y-f.y)+Math.sin(f.pitch)*(z-f.z))/
    hypot(x-f.x,y-f.y,z-f.z)
  const hit=ray(origin,target)
  assert.ok(dot>.913&&!hit,'key lost '+JSON.stringify({seed,echo,sec,dot,origin,target,hit}))
  minDot=min(minDot,dot)
  poses++
}

function survey(seed,r=''){
  const q=new URLSearchParams(`panic=0&drift=1&zoom=1&start=pool&seed=${seed}&${r}`)
  const {first,choose}=opening(q,{}),p=readControls(q)
  const next=itinerary(+seed,first,choose,p)
  const arg=prev=>sectionSpec(prev,first,next,+seed,p)
  const p0=lightPlan(arg(null)).room,spec=first?arg(p0):arg(null)
  const room=lightPlan(spec).room,c=room.custom
  if(!c.learner)return
  const after=lightPlan(arg(room)).room
  const mesh=build({...spec,exportMesh:true,trace:false,compact:false})
  meshes++
  const verts=mesh.v.length/12
  peak=max(peak,verts)
  assert.deepEqual(room.path,mesh.path)
  assert.deepEqual(room.custom,mesh.custom)
  assert.ok(mesh.waterCount>0&&mesh.opaque>0&&mesh.runs.length>0)
  assert.ok(verts<244000,'mesh '+verts)
  const obs=obstacles(mesh),ray=rays(mesh),g=c.tunnel
  sweep(mesh,c,ray)
  for(const q of c.glass){
    const z=(q.Z+q.z)*.5
    assert.ok(!ray([g.x,q.y,z],[q.x-1.11*q.nx,q.y,z]),'bricked aperture '+q.slot)
    const cap=ray([g.x,q.y,g.zTop-.21],[g.x,q.y,.205])
    assert.equal(cap?.m,791)
    const bed=ray([g.x,q.y,g.gz+.23],[g.x,q.y,g.gz-.21])
    assert.equal(bed?.m,790)
    anchors++
  }
  const times=[]
  const tally=[]
  for(const runAt of [null,0,'interrupt']){
    const delay=runAt==='interrupt'?times.at(0)+.73:runAt
    const copy=lightPlan({...spec,controls:{...p,panic:delay==null?0:1,runAt:delay}}).room
    assert.deepEqual(room.path,copy.path)
    const rooms=[p0,copy,after]
    const op=walker(+seed,()=>{},first)
    const seen=new Set()
    let lastY=null,bottom=false,wet=false,exited=false,age=-1,flight=false,worst=.49,record
    for(let i=0;i<320*ticksPerSecond;i++){
      const f=op.advance(1/ticksPerSecond,rooms)
      if(f.id!==first){exited=true;break}
      frames++
      const {x,y,z,progress:s,t}=f,h=poolHeight(room,x,y),over=poolCeiling(room,x,y)
      assert.ok([x,y,z,s,t,f.pitch,f.yaw].every(Number.isFinite))
      if(h<-.5){
        assert.ok(!f.wet,JSON.stringify({seed,t,x,y,z,h}))
        if(h<=g.gz+.067)bottom=true
      }
      roof=min(roof,over-z)
      assert.ok(over-z>.134,'roof '+JSON.stringify({seed,t,x,y,z,over,runAt}))
      if(f.wet)wet=true
      if(runAt==null&&(f.action==='poolReturn'||f.action==='water'))keyVisible(f,c,ray,seed)
      if(f.panicAge>=0)flight=true
      if(f.encounter>=0&&abs(f.encounter-age)>.15){
        seen.add(f.action)
        if(runAt==null)times.push(f.t)
      }
      age=f.encounter
      if(i%4||f.speed<.013&&i%19)continue
      // Clear shoulders and head against the actual triangulated shape.
      // Stair nosings fall in the moving feet volume, below the knees.
      const {gap,closest}=obs(x,y,h+.346,z+.131,worst)
      if(gap<worst){
        worst=gap
        record={seed,r,runAt,s:n(s),t:n(t),x:n(x),y:n(y),z:n(z),h:n(h),m:closest.m,
          points:closest.p.map(q=>q.map(n)),phase:f.action}
      }
      if(i%96===0){
        const hit=ray([x,y,h+.151],[x,y,h-.166])
        assert.ok(hit,'unsupported '+JSON.stringify({seed,runAt,x,y,z,h,t}))
        support++
      }
    }
    assert.ok(exited&&bottom,'unfinished '+seed)
    assert.equal(!!c.wash,wet)
    if(runAt==null){
      assert.deepEqual([...seen],c.stops.map(q=>q.type))
    }else{
      assert.ok(flight)
      if(runAt==='interrupt')cancels++
    }
    if(worst<.286)throw Error('hit '+worst+' '+JSON.stringify(record))
    clearance=min(clearance,worst)
    tally.push(n(worst))
    walks++
  }
  console.log(seed,r===rich?'loaded':r===poor?'bare':'plain',n(room.length),verts,c.stops.map(q=>q.type).join(','),times.map(n).join(','),tally.join('/'))
}
const ids=process.argv.slice(2).map(Number)
for(const seed of ids.length?ids:[6,8,16,18,22,23,26,28,31,50,52,79,91,328]){
  survey(seed)
  if(!ids.length&&seed%3===1)survey(seed,rich)
}
if(!ids.length){
  for(const seed of [1,8,21,28,36,52,57,79])survey(seed,poor)
  assert.ok(meshes>=10&&walks>=30&&cancels>=10&&poses>=meshes&&doorCuts>180)
}
console.log('Pass',{meshes,walks,frames,anchors,support,peak,cancels,doorCuts,poses,minDot:n(minDot),clearance:n(clearance),roof:n(roof)})

