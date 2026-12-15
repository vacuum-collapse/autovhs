import assert from 'node:assert/strict'
import {location} from './test-opening.mjs'
import {rays} from './mesh-rays.mjs'
import {obstacles} from './mesh-clearance.mjs'
import {build} from './dist/build.js'
import {walker} from './dist/walker.js'
import {venueTimes} from './dist/venue.js'

let meshes=0,frames=0,poses=0,fast=0,clearance=1,most=0,leastCos=1
const {cos,sin,hypot,min}=Math
const proof={houseBall:2.17,pinsetter:2.04,lastFrame:2.43,
  irrigation:1.55,moonFlower:4.7,ventilator:3.26}
for(const start of ['bowling','glasshouse']){
  const seen=new Set(),variants=new Set()
  const seeds=process.argv[2]?[2592,...Array(+process.argv[2]).keys()]:[0,1,2,3,4,5,7,2592]
  for(const seed of seeds){
    const options={panic:0,drift:1,zoom:1,clutter:1}
    const {spec,room}=location(start,seed,options)
    const mesh=build({...spec,exportMesh:true,trace:false,compact:false})
    meshes++
    assert.deepEqual(room.path,mesh.path)
    assert.deepEqual(room.custom,mesh.custom)
    const verts=mesh.v.length/12
    assert(verts<245000&&mesh.opaque&&mesh.runs.length)
    most=Math.max(most,verts)
    const scan=obstacles(mesh),ray=rays(mesh)
    const c=room.custom,expected=c.stops.map(q=>q.type)
    variants.add(expected.join(' '))
    assert.deepEqual(venueTimes(c,1000),[-1,-1,-1])
    // The full take frames each contact. In an ordinary take a machine
    // can start several paces early, or be heard without looking over.
    for(const [runAt,sequence] of [[null,'full'],[null],[0],[9.8]]){
      const controls=runAt==null?options:{...options,panic:1,runAt}
      const {room,rooms,first}=location(start,seed,controls),c=room.custom
      const events=[],checks=[]
      const op=walker(seed,(key,data)=>{
        if(key==='route'&&c.venueCues.includes(data.kind))events.push(data.kind)
      },first,false,undefined,sequence)
      let exited=false
      for(let i=0;i<120*72;i++){
        const f=op.advance(1/72,rooms)
        if(f.id!==first){exited=true;break}
        frames++
        if(f.panicAge>=0)fast++
        if(i%3===0){
          const {gap,closest}=scan(f.x,f.y,.51)
          clearance=min(clearance,gap)
          if(gap<.29)assert.fail(JSON.stringify({start,seed,runAt,x:f.x,y:f.y,t:f.t,gap,closest}))
        }
        if(i%72===0)assert(ray([f.x,f.y,.118],[f.x,f.y,-.087]),'no floor')
        const elapsed=venueTimes(c,f.t)
        const slot=c.venueCues.indexOf(f.action||f.underway)
        if(f.aside&&slot>=0)assert.equal(elapsed[slot],f.aside.age)
        if(!sequence){
          // The operator may have walked on before a motor reaches
          // this position. The mechanism still crosses it exactly once.
          elapsed.forEach((age,i)=>{
            const kind=c.venueCues[i]
            if(Math.abs(age-proof[kind])<.00695)checks.push(kind)
          })
          continue
        }
        if(!f.aside||slot<0||Math.abs(elapsed[slot]-proof[f.action])>=.00695)continue
        checks.push(f.action)
        const {x,y,z}=f.aside,dx=x-f.x,dy=y-f.y,dz=z-f.z
        const dot=(cos(f.pitch)*(sin(f.yaw)*dx+cos(f.yaw)*dy)+sin(f.pitch)*dz)/hypot(dx,dy,dz)
        const hit=ray([f.x,f.y,f.z],[x,y,z])
        leastCos=min(leastCos,dot)
        assert(dot>.93&&(!hit||hit.t>.844),JSON.stringify({start,seed,kind:f.action,dot,hit}))
        seen.add(f.action+' '+c.sign)
        poses++
      }
      assert(exited)
      assert.deepEqual(Object.keys(c.started),events)
      assert.equal(new Set(events).size,events.length)
      for(const [i,t] of venueTimes(c,320).entries())assert.equal(t>=0,events.includes(c.venueCues[i]))
      if(runAt==null){assert.deepEqual(events,expected);assert.deepEqual(checks,expected)}
    }
  }
  console.log(start,variants.size,seen)
  assert(variants.size>2&&seen.size===6)
}
assert(fast>0)
console.log({meshes,most,frames,poses,fast,leastCos,clearance})
