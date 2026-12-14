// Run node check-ceiling.mjs [--mesh]. The stub follows build.js's tube
// tessellation and reads every emitted face before any projected culling.
import assert from 'node:assert/strict'
import {ceilingSchedule,ceilingSpill,fitCeiling,ceilingGrid} from './dist/ceiling.js'
import {lightPlan} from './dist/fittings.js'

const down=[0,0,-1]
const add=(a,b)=>a.map((v,i)=>v+b[i])
const sub=(a,b)=>a.map((v,i)=>v-b[i])
const scale=(a,k)=>a.map(v=>v*k)
const cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X]
const unit=n=>scale(n,1/Math.hypot(...n))
const active=new Set([720,722,726,732,734,738])
function audit(fixture){
  const coords=[],mats={},sources=[0,0,0,0]
  let triangles=0,probes=0,maxDrop=0,overhang=0,digest=1892493
  const label=fixture?.style+' '+fixture?.key+' '+fixture?.lod
  const c=Math.cos(fixture?.a||0),s=Math.sin(fixture?.a||0)
  function vert(q,n,m,u,v,l){
    assert([...q,...n,...l,u,v,m].every(Number.isFinite),label+' nonfinite')
    assert(m>=720&&m<=739,label+' family')
    assert(Math.abs(Math.hypot(...n)-1)<.01,label+' normal')
    if(l.banks)assert(l.banks.length===4&&l.banks.every(t=>t>=0&&t<=1))
    if(active.has(m)){
      assert(l.banks)
      const idx=l.banks.indexOf(1)
      assert(idx>=0,label+' mixed live source')
      sources[idx]++
      if(fixture)assert.equal(idx,fixture.circuit)
    }
    if(m===720||m===721)assert(u>=0&&u%2<=1&&v>=0&&v<=1)
    if(fixture){
      const dx=q[0]-fixture.x,dy=q[1]-fixture.y,t=fixture.height-q[2]
      assert(t>=-.00001,label+' upper clearance '+t)
      maxDrop=Math.max(maxDrop,t)
      overhang=Math.max(overhang,Math.abs(c*dx-s*dy)-fixture.w*.5,Math.abs(s*dx+c*dy)-fixture.d*.5)
    }
    mats[m]=(mats[m]||0)+1
    for(const x of [...q,...l,m,u,v])digest=Math.imul(digest^Math.round(x*100000),16777619)>>>0
    return coords.push(q)-1
  }
  function triangle(i,j,k){
    const a=coords[i],b=coords[j],c=coords[k]
    assert(a&&b&&c,label+' invalid triangle')
    assert(Math.hypot(...cross(sub(b,a),sub(c,a)))>1e-12,label+' collapsed triangle')
    triangles++
  }
  function quad(a,b,c,d){triangle(a,b,c);triangle(b,d,c)}
  function tube(a,b,r,m,l,segments=12){
    const w=unit(sub(b,a)),u=unit(cross(Math.abs(w[2])>.94?[1,0,0]:down,w)),v=cross(w,u)
    for(let i=0;i<=segments;i++){
      const t=2*Math.PI*i/segments,n=add(scale(u,Math.cos(t)),scale(v,Math.sin(t)))
      const j=vert(add(a,scale(n,r)),n,m,i/segments,0,l)
      vert(add(b,scale(n,r)),n,m,i/segments,1,l)
      if(i)quad(j-2,j-1,j,j+1)
    }
  }
  const light=(x,y,z,n)=>{
    probes++
    assert([x,y,z,...n].every(Number.isFinite))
    return Object.assign([.316,.28,.234],{banks:[.12,.13,.23,.337]})
  }
  return {api:{vert,quad,tube,light},
    stats:()=>({vertices:coords.length,triangles,probes,sources,maxDrop,overhang,digest,mats})}
}
const styles=['prismatic','louvred','wrap','downlight','return','supply','slot','missing','patch']
const samples={seed:2592,id:16,kind:'maze',profile:{seed:15,family:2048,consistency:.71,wear:.61}}
const maxima=[]
let checked=0
for(const [i,style] of styles.entries()){
  const counts=[0,0,0]
  for(let key=0;key<14;key++){
    const type=i<4?key%3===0?'dead':'light':i<7?'vent':'hole'
    const w=[.54,1.2,1.51,.91][key%4],d=[.6,.25,.72,.44][(key+Math.floor(key/4))%4]
    const height=2.15+.18*key
    const base={style,key,x:1.817,y:-.844,a:.468*key,w,d,height,z:height-.026,
      type,circuit:key%4,energy:type==='light'?.928:0}
    const room={...samples,emitters:[base]}
    for(let lod=0;lod<3;lod++){
      const fixture={...base,lod}
      const run=()=>{
        const {api,stats}=audit(fixture)
        const plan=fitCeiling(room,api,[fixture])
        const spill=ceilingSpill(plan.patches,base,0,0,base.z)
        assert.equal(spill>0,type==='light')
        assert.equal(ceilingSpill(plan.patches,base,0,0,base.z-.5),0)
        return stats()
      }
      const result=run()
      const {vertices,triangles,sources,maxDrop,overhang}=result
      if(key===1)assert.deepEqual(result,run())
      assert.equal(sources.some(n=>n>0),type==='light')
      assert(overhang<.001,style+' width '+overhang)
      assert(maxDrop<.432)
      assert(triangles>=2&&vertices>=4)
      counts[lod]=Math.max(counts[lod],triangles)
      checked++
    }
  }
  assert(counts[0]>counts[1]&&counts[1]>counts[2],style+' level order '+counts)
  maxima.push({style,close:counts[0],medium:counts[1],far:counts[2]})
}
console.table(maxima)

// Two lights mounted one above the other in an overlapping route.
// Resolve against the actual emitter objects, including millimetre
// roundoff in their XY positions after a change of coordinate frame.
{
  const fixtures=[{x:1.55,y:3.71,z:2.364,energy:1,a:Math.PI*.5,style:'wrap'},
    {x:1.55,y:3.71,z:4.491,energy:.94,style:'prismatic'},
    {x:-1,y:-1,z:2.364,energy:0,style:'wrap'}]
  const emitters=fixtures.map(p=>({...p,x:p.x+.000017}))
  const {patches}=ceilingSchedule({...samples,emitters},fixtures)
  assert.equal(patches.size,2)
  const spill=(i,x,y,z=fixtures[i].z+.026)=>ceilingSpill(patches,emitters[i],x,y,z)
  assert(spill(0,.27,0)>1.18*spill(0,0,.76))
  assert(spill(0,0,0)>3*spill(1,0,0))
  assert.equal(spill(0,0,0,4.517),0)
  assert.equal(spill(2,0,0),0)
  assert.equal(spill(1,0,0,2.39),0)
  const twin={x:0,y:0,a:Math.PI*.5,style:'downlight',energy:.91}
  const glow=ceilingSchedule(samples,[twin])
  const at=y=>ceilingSpill(glow.patches,twin,0,y,2.76)
  assert(at(.3)>at(0)&&at(-.3)===at(.3))

}
// Rectangular cut panels at arbitrary yaw. The two optional finishes
// are independent, including on the four trimmed perimeter flanges.
for(const square of [false,true])for(const perforated of [false,true]){
  const panel={x:11.2,y:-3.04,w:1.61,d:2.419,z:3.319,a:.922,square,perforated}
  const {api,stats}=audit({...panel,height:panel.z})
  const emit=api.vert
  api.vert=(q,n,m,u,v,l)=>{
    if(m===730){
      assert.equal(square,u<-.5)
      assert.equal(perforated,v<-.5)
      assert.equal(q[2],panel.z)
    }
    return emit(q,n,m,u,v,l)
  }
  ceilingGrid(samples,api,[panel])
  const {overhang,maxDrop,mats}=stats()
  assert(overhang<1e-8&&maxDrop<.009)
  assert(mats[730]&&mats[729]&&mats[724])
}
// A loop can only sway at the suspended stations. At both ends every
// vertex of the round section has zero displacement at every time.
for(const lod of [0,1]){
  const {api}=audit(),loops=new Map()
  const emit=api.vert
  api.vert=(q,n,m,u,v,l)=>{
    if(m===725&&u<-.5){
      const t=-1-u
      assert(0<=t&&t<=1&&0<=v&&v<1)
      if(!loops.has(v))loops.set(v,new Map())
      const loop=loops.get(v)
      loop.set(t,1+(loop.get(t)||0))
    }
    return emit(q,n,m,u,v,l)
  }
  fitCeiling(samples,api,[{x:0,y:0,style:'missing',key:13,lod}])
  assert(loops.size>0)
  for(const loop of loops.values()){
    assert(loop.has(0)&&loop.has(1)&&loop.size>=8)
    for(const n of loop.values())assert.equal(n,lod?4:6)
  }
}

// A 24 by 32 metre floor with 80 fitted bays, a long aisle, a branch
// and two occluding partitions. Keep the fixture cost below the original
// 216-vertex door and 200-vertex return when averaged over this floor.
const lights=Array.from({length:80},(_,i)=>{
  const style=styles[[0,0,1,1,0,2,3,4,0,5,6,7,8][i%13]]
  const type=['return','supply','slot'].includes(style)?'vent':
    ['patch','missing'].includes(style)?'hole':i%11?'light':'dead'
  return {x:(i%8-3.5)*2.77,y:1.55+3.16*Math.floor(i/8),z:2.734,
    style,key:i+100,type,energy:type==='light'?.92:0,warm:.52,circuit:i%4}
})
const path=[{x:0,y:0},{x:0,y:12.81},{x:3.47,y:12.81},{x:3.47,y:24.51},{x:-1.17,y:32}]
const walls=[
  {x:-4.61,X:-4.48,y:2.12,Y:31,z:0,Z:2.76},
  {x:4.84,X:5.12,y:.42,Y:16.87,z:0,Z:2.76}
]
const office={...samples,width:12,depth:32,lights,path,walls,emitters:lights}
function cost(room,options={}){
  const {api,stats}=audit()
  const plan=fitCeiling(room,api)
  const fixtures=stats()
  const bands=[0,0,0]
  for(const p of plan.list)bands[p.lod]++
  ceilingGrid(room,api,[{x:0,y:16,w:24,d:32,z:2.76,...options}],plan)
  const all=stats()
  const fixtureMesh={vertices:fixtures.vertices,triangles:fixtures.triangles}
  const grid={vertices:all.vertices-fixtures.vertices,triangles:all.triangles-fixtures.triangles}
  return {fixtureMesh,grid,bands,digest:all.digest}
}
const measure=cost(office)
const uniform=lod=>cost({...office,lights:lights.map(p=>({...p,lod}))},{lod})
const coarse=uniform(2),shell=cost(office,{existing:true})
const fine=uniform(0)
console.log({checked,measure,supplemental:shell.grid,coarse,fine})
assert.deepEqual(measure,cost(office))
assert(measure.bands.every(n=>n>0))
assert(measure.fixtureMesh.vertices<80*200)
assert(measure.fixtureMesh.triangles<80*108)
assert(coarse.fixtureMesh.triangles*8<measure.fixtureMesh.triangles)
assert(measure.fixtureMesh.triangles*1.6<fine.fixtureMesh.triangles)
assert(coarse.grid.triangles*4<measure.grid.triangles)
// Even when a route has no bend for 30 m, nearby fixtures and the
// side faces of T rails remain detailed halfway down that straight.
{
  const room={...samples,path:[{x:0,y:0},{x:0,y:30}]}
  const lights=[{x:-1,y:15,energy:1},{x:2,y:15,energy:1}]
  const wall={x:.83,X:.97,y:.02,Y:29.98,z:0,Z:3.1}
  const plan=ceilingSchedule({...room,walls:[wall]},lights)
  assert.deepEqual(plan.list.map(p=>p.lod),[0,2])
  const {api,stats}=audit()
  ceilingGrid(room,api,[{x:0,y:15,w:3.6,d:3,z:2.76,existing:true}],plan)
  assert(stats().mats[724]>0)
}
const seeds=[]
for(let seed=0;seed<64;seed++){
  const {room}=lightPlan({id:13,seed,choose:'offices',entry:0})
  const plan=ceilingSchedule(room)
  assert.equal(plan.list.length,room.lights.length)
  assert.equal(plan.patches.size,room.emitters.filter(p=>!p.practical).length)
  const styles=new Set(plan.list.map(p=>p.style))
  for(const name of styles)if(!seeds.some(s=>s.name===name))seeds.push({name,seed})
  for(const p of room.emitters){
    if(p.practical)continue
    const a=ceilingSpill(plan.patches,p,.611,0,2.76)
    const b=ceilingSpill(plan.patches,p,.93,0,2.76)
    const d=ceilingSpill(plan.patches,p,1.56,0,2.76)
    assert(a>b&&b>d&&d>0)
  }
}
assert(styles.every(style=>seeds.some(sample=>sample.name===style)||style==='downlight'))
console.log({seeds})
if(process.argv.includes('--mesh')){
  const {build}=await import('./dist/build.js')
  const {selectFinishes}=await import('./dist/palette.js')
  const rooms=[[0,undefined,2578],[13,'offices',2592],[13,'archive',6],[13,'reception',17]]
  for(const [id,choose,seed] of rooms){
    const spec={id,choose,seed,entry:0}
    const expected=lightPlan(spec).room
    const result=build(spec)
    assert.deepEqual(result.emitters,expected.emitters)
    assert.deepEqual(result.lights,expected.lights)
    assert.deepEqual(result.path,expected.path)
    assert(selectFinishes(result.finishes,'#version 300 es\n').includes('NTW_OFFICE'))
    let count=0,sources=0
    for(let i=0;i<result.v.length;i+=12){
      const m=result.v[i+6]
      if(m<720||m>739)continue
      count++
      if(active.has(m))sources++
      assert(result.v.subarray(i,i+12).every(Number.isFinite))
      assert(Math.abs(Math.hypot(result.v[i+3],result.v[i+4],result.v[i+5])-1)<.01)
    }
    assert(count>128&&sources>32)
    console.log({kind:result.kind,seed,count,sources,vertices:result.v.length/12})
  }
}
