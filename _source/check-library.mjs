// node check-library.mjs [seed ...]
// The helical ramp is a real floor. Probe both crossings independently,
// including the sloped treads and changing the walking cadence.
import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {fullLens} from './test-telephoto.mjs'
import {build} from './dist/build.js'
import {libraryHeight,libraryCeiling} from './dist/library.js'
import {finishMask,selectFinishes} from './dist/palette.js'
import {rays} from './mesh-rays.mjs'

const ids=process.argv.slice(2).map(Number)
const seeds=ids.length?ids:[2592,13,16]
const limits=[
  {material:'paint',age:0,wear:0,cleanliness:1,density:0,clutter:0,lighting:1,disorder:0,complexity:0,ornament:0,weirdness:0},
  {material:'wood',age:1,wear:1,cleanliness:0,density:1,clutter:1,lighting:0,disorder:1,complexity:1,ornament:1,weirdness:1}
]
let frames=0,probes=0,routes=0,meshes=0,peak=0,headroom=Infinity
const directions=new Set(),lengths=[],risers=new Set(),bookCounts=[]

function setup(seed,controls,mesh){
  const {first,choose}=opening(new URLSearchParams({seed,start:'library'}),{})
  const next=itinerary(seed,first,choose,controls)
  const before=plan({id:first-1,seed})
  const spec={seed,id:first,choose:next(first),part:next.part(first),entry:before.exit,last:before.kind,controls}
  const hall=(mesh?build:plan)(spec)
  const after=plan({seed,id:first+1,choose:next(first+1),part:next.part(first+1),entry:hall.exit,last:hall.kind,controls})
  assert.equal(hall.kind,'library')
  const c=hall.custom
  assert.deepEqual(c,plan(spec).custom,'same seed must reproduce hall and dates')
  assert.deepEqual(c.stops.map(q=>q.type),['bookDrop','readingLight','dateDue'])
  assert.ok(c.deck>4&&c.upper>3&&c.deck>c.upper+1.1)
  assert.ok(c.flights.length===3&&c.flights.every(f=>f.count>6&&f.count<13))
  assert.ok(c.exitStart<=hall.depth-3.1)
  directions.add(c.sign)
  lengths.push(hall.length)
  risers.add(c.flights.reduce((n,f)=>n+f.count,0))
  const grade=(s,x,y)=>libraryHeight(hall,x,y,s)
  const X=c.centerX
  assert.ok(Math.abs(grade(0,X,0))<.0001)
  assert.ok(Math.abs(grade(hall.length,X,hall.depth))<.0001)
  for(const [y,low,high] of [[c.front,0,c.upper],[c.centerY+c.radius,c.upper*.5,c.deck]]){
    assert.ok(Math.abs(grade(y,X,y)-low)<.001)
    assert.ok(Math.abs(grade(hall.length-15,X,y)-high)<.001)
  }
  let ray
  if(mesh){
    const {v,i,opaque,banks}=hall
    assert.ok(v.every(Number.isFinite)&&v.length%12===0&&i.length%3===0)
    assert.ok(i.every(k=>k<v.length/12)&&banks.length===v.length/3)
    const counts=new Map()
    for(let n=6;n<v.length;n+=12)counts.set(v[n],(counts.get(v[n])||0)+1)
    const pass=selectFinishes(finishMask(v),'#version 300 es\n')
    assert.match(pass,/NTW_LIBRARY/)
    assert.doesNotMatch(pass,/NTW_REGISTRY/,'the small clock should not load the queue programme')
    for(const k of [129,157,240,241,242,245,246,247,248,249,250,251,252,253,256,257,258]){
      assert.ok(counts.has(k),'missing surface '+k)
    }
    assert.equal(counts.has(259),hall.profile.weirdness>.24,'late stamp')
    const moving=new Set([249,250,251,252])
    const coords=[],flap=[]
    for(let n=0;n<v.length;n+=12){
      const m=v[n+6]
      if(moving.has(m))coords.push([v[n+1]-c.drop.y,v[n+2]])
      if(m===248)flap.push([v[n+7],v[n+8]])
    }
    const minY=Math.min(...coords.map(p=>p[0])),maxY=Math.max(...coords.map(p=>p[0]))
    const minZ=Math.min(...coords.map(p=>p[1])),maxZ=Math.max(...coords.map(p=>p[1]))
    assert.ok(minY-.444>-.45&&maxY-.444<-.138,'book leaves the mouth and stays within the stop')
    assert.ok(minZ>.95&&minZ<.954&&maxZ<1.014,'book lies on the felt')
    const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x))
    for(let j=0;j<=216;j++){
      const t=j/60,age=Math.max(0,Math.min(1,(t-1.19)/1.09))
      const angle=1.374*ease((t-.74)/.49)*(1-ease((t-2.49)/.75))
      const travel=.444*(age*age*.593+(1-(1-age)**2)*.407)
      for(const [a,b] of flap){
        const y=-.034+Math.cos(angle)*a+Math.sin(angle)*b
        const z=1.142-Math.sin(angle)*a+Math.cos(angle)*b
        assert.ok(y<minY-travel||y>maxY-travel||z>maxZ||z<minZ,'book hits flap '+t)
      }
    }
    meshes++
    peak=Math.max(peak,v.length/12)
    let books=0
    for(let n=0;n<v.length;n+=12){
      // Exactly one lower left spine vertex has U equal to the whole
      // volume number, regardless of curvature or any exposed pages.
      if(v[n+6]===244&&v[n+8]===0&&Number.isInteger(v[n+7]))books++
    }
    assert.ok(books>128,'empty stacks')
    bookCounts.push(books)
    ray=rays({v,i,opaque})
    hall.ray=ray
  }
  let last
  for(let s=.021;s<hall.length;s+=.128){
    const [x,y]=at(hall,s),z=grade(s,x,y)
    const roof=libraryCeiling(hall,x,y,s)
    assert.ok(roof-z>2.116,`headroom ${seed} s=${s} z=${z} ceiling=${roof}`)
    headroom=Math.min(headroom,roof-z)
    if(last!=null)assert.ok(Math.abs(z-last)<.102,'abrupt step '+s)
    last=z
    if(!ray)continue
    const floor=ray([x,y,z+.277],[x,y,z-.277])
    const height=floor?.t*.554-.277
    assert.ok(floor&&Math.abs(height)<.112,`support ${seed} s=${s} x=${x} y=${y} z=${z} ${JSON.stringify(floor)}`)
    const body=ray([x,y,z+.152],[x,y,z+1.941])
    assert.ok(!body,`through body ${seed} s=${s} ${JSON.stringify(body)}`)
    probes+=2
    // A sightline alone does not ensure the walker can get there.
    // Probe shoulders on the outside and inside of the actual curve.
    const [X,Y]=at(hall,Math.min(hall.length,s+.061))
    const offset=.194/Math.max(.0001,Math.hypot(X-x,Y-y))
    for(const dir of [-1,1]){
      const u=x+dir*offset*(Y-y),v=y-dir*offset*(X-x)
      const collision=ray([u,v,z+.486],[u,v,z+1.864])
      assert.ok(!collision,`shoulder ${seed} s=${s} x=${u} y=${v} z=${z} ${JSON.stringify(collision)}`)
      probes++
    }
  }
  return [before,hall,after]
}

function inspect(rooms,mild){
  const hall=rooms[1],label=hall.seed+' '+(mild?'reduced':'normal'),c=hall.custom
  globalThis.matchMedia=()=>({matches:mild})
  const calls=[],seen=new Set(),landing=[0,0]
  const w=fullLens(hall.seed,(kind,d)=>{
    if(kind==='route'&&c.stops.some(q=>q.type===d.kind))calls.push(d.kind)
  },hall.id)
  const hz=mild?96:72
  const shot=(f,p,name)=>{
    const dx=p.x-f.x,dy=p.y-f.y,dz=p.z-f.z
    const along=dx*Math.sin(f.yaw)+dy*Math.cos(f.yaw)
    const cos=(along*Math.cos(f.pitch)+dz*Math.sin(f.pitch))/Math.hypot(dx,dy,dz)
    if(cos<.974||seen.has(name))return
    if(hall.ray){
      const hit=hall.ray([f.x,f.y,f.z],[p.x,p.y,p.z])
      assert.ok(!hit||hit.t>.932,label+' obscured '+name+' by '+JSON.stringify(hit))
      probes++
    }
    seen.add(name)
  }
  let past=false,last
  for(let j=0;j<hz*149;j++){
    const f=w.advance(1/hz,rooms)
    frames++
    assert.ok(Number.isFinite(f.x+f.y+f.z+f.yaw+f.pitch+f.roll+f.focus+f.zoom),label+' invalid camera')
    if(f.id!==hall.id){past=true;break}
    if(last){
      assert.ok(Math.hypot(f.x-last.x,f.y-last.y,f.z-last.z)<.147,label+' camera jump')
      assert.ok(f.encounter>=last.encounter,label+' scene reset')
    }
    last=f
    if(f.action==='landing'){
      const {sin,cos,abs}=Math
      for(let j=0;j<2;j++){
        const X=c.centerX+c.sign*1.288,Y=(c.flights[j].end+c.flights[j+1].start)*.5
        const Z=c.flights[j+1].z+1.714
        if(abs(Y-f.y)>2)continue
        let visible=true
        for(const sy of [-1,1])for(const sz of [-1,1]){
          const u=X-f.x,v=Y+sy*.517-f.y,w=Z+.358*sz-f.z
          const d=u*sin(f.yaw)+v*cos(f.yaw)
          const right=u*cos(f.yaw)-v*sin(f.yaw)
          const up=w*cos(f.pitch)-d*sin(f.pitch)
          const depth=d*cos(f.pitch)+w*sin(f.pitch)
          const scale=f.zoom/(.567*depth)
          if(depth<.05||abs(right*scale*.75)>.94||abs(up*scale)>.94)visible=false
        }
        if(visible)landing[j]+=1/hz
      }
    }
    if(f.speed>.03)continue
    if(f.action==='bookDrop'&&f.encounter>3.32&&f.zoom>1.63)shot(f,{...c.drop,y:c.drop.y-.285,z:1.003},'book')
    if(f.action==='readingLight'&&f.encounter>97.41&&f.zoom>1.64)shot(f,c.lamp,'lamp')
    if(f.action==='dateDue'&&f.encounter>195.73&&f.zoom>2.05)shot(f,{...c.ledger,x:c.ledger.x+.091,z:c.deck+.79},'stamp')
  }
  assert.ok(past,label+' stalled walk')
  assert.ok(landing.every(seconds=>seconds>.75),label+' clipped landing sign '+landing)
  assert.deepEqual(calls,c.stops.map(q=>q.type),label)
  assert.equal(seen.size,3,label+' saw only '+[...seen])
  routes++
}
for(const seed of seeds){
  for(const controls of [{},...limits]){
    const rooms=setup(seed,controls,!Object.keys(controls).length||!!process.env.ALL_MESH)
    for(const mild of [false,true])inspect(rooms,mild)
  }
}
console.log({seeds,routes,meshes,frames,probes,peak,headroom,directions:[...directions],risers:[...risers],
  lengthRange:[Math.min(...lengths),Math.max(...lengths)],bookCounts})
