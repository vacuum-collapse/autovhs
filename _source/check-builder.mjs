// Run selected entrances in the worker's own build path. For example,
//   BASELINE=../prior/dist/build.js ROUNDS=2 node --expose-gc check-builder.mjs school offices cinema:17
//   PACKED=../index.html node check-builder.mjs school:69 atrium:61 salon:11
// BASELINE must point to a complete earlier tree, including its imports.
// The same entrance specs are passed to both. Output comparisons include
// every typed payload, metadata and lamp-bank byte, before GPU upload.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {PerformanceObserver} from 'node:perf_hooks'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {isolated,builderSource} from './offline-context.mjs'
import {build} from './dist/build.js'
import {routeBuffers} from './dist/flight-path.js'
import {opening,entrances} from './dist/opening.js'
import {readControls} from './dist/profile.js'
import {itinerary} from './dist/itinerary.js'
import {sectionSpec} from './dist/cue.js'
import {lotBuffers} from './dist/lot-stream.js'

const {BASELINE,ROUNDS,CONTROLS,RAW,PACKED}=process.env
const versions=[['current',build]]
if(BASELINE)versions.unshift(['baseline',(await import(pathToFileURL(resolve(BASELINE)))).build])
if(PACKED){
  let posted
  const self={postMessage:(data,transfer)=>{posted=structuredClone(data,{transfer})}}
  isolated(builderSource(readFileSync(PACKED,'utf8')),{self,atob,Math,Float32Array,Uint32Array,Uint8Array})
  versions.push(['packed',spec=>{
    self.onmessage({data:spec})
    const result=posted
    posted=null
    assert.equal(result?.id,spec.id)
    return result
  }])
}
const tags=process.argv.length>2?process.argv.slice(2):entrances
const idle=()=>new Promise(resolve=>setImmediate(resolve))
const cpu=t=>Math.round((t.user+t.system)*.001)
const mib=x=>+(x/1048576).toFixed(2)
let collected=0,major=0
const observer=new PerformanceObserver(entries=>{
  for(const entry of entries.getEntries()){
    collected++
    if(entry.detail.kind===4)major++
  }
})
observer.observe({entryTypes:['gc']})

function specFor(tag){
  const [start,seedText]=tag.split(':')
  const query=new URLSearchParams(CONTROLS||'')
  const seed=+(seedText??query.get('seed')??2592)
  assert(entrances.includes(start),start+' is not an entrance')
  assert(Number.isInteger(seed))
  query.set('seed',seed);query.set('start',start)
  const {first,choose}=opening(query,{}),controls=readControls(query)
  const path=itinerary(seed,first,choose,controls)
  const section=prev=>sectionSpec(prev,first,path,seed,controls)
  const prior=first?section(null):null
  const spec=prior?{...section(prior),lead:[prior],backlight:true}:section(null)
  spec.compact=RAW!=='1'
  spec.traceReport={}
  return spec
}

function inspect(room){
  const {v,i,banks,runs,lots,...metadata}=room
  const hash=createHash('sha256')
  const buffers=[v,i,banks,runs,...lotBuffers(lots).map(a=>new Uint8Array(a))]
  let bytes=0
  for(const view of buffers){
    hash.update(view.constructor.name+' '+view.byteLength+' ')
    hash.update(new Uint8Array(view.buffer,view.byteOffset,view.byteLength))
    bytes+=view.byteLength
  }
  if(lots){
    const {vertices,indices,groups,...rest}=lots
    metadata.lots={...rest,groups:groups.map(({poses,...props})=>({...props,rows:poses.length}))}
  }
  return {signature:{sha256:hash.digest('hex'),metadata:PACKED?structuredClone(metadata):metadata},bytes,
    weak:buffers.map(a=>new WeakRef(a.buffer))}
}

async function timed(tag,[label,builder],round){
  const spec=specFor(tag)
  if(global.gc){await idle();global.gc();await idle();await idle()}
  collected=major=0
  const mem=process.memoryUsage(),start=performance.now(),p=process.cpuUsage()
  const t=process.threadCpuUsage?.()
  let room=builder(spec)
  // The actual worker also transfers the precomputed footpaths.
  if(PACKED&&label!=='packed')routeBuffers(room)
  const thread=t?cpu(process.threadCpuUsage(t)):null,all=cpu(process.cpuUsage(p))
  const elapsed=Math.round(performance.now()-start)
  const after=process.memoryUsage()
  await idle();await idle()
  const {bytes,weak,signature}=inspect(room)
  const {megabytes,...rays}=spec.traceReport
  signature.rays=rays
  const stats={tag,v:label,round,kind:room.kind,verts:room.banks.length/4,faces:room.opaque/3,
    thread,all,elapsed,gc:collected,major,working:mib(after.arrayBuffers-mem.arrayBuffers),
    heap:mib(after.heapUsed-mem.heapUsed),shadowMB:megabytes?+megabytes.toFixed(2):0,
    probes:rays.probes||0,rays:rays.rays||0,bytes,hash:signature.sha256}
  room=null
  if(global.gc){
    await idle();global.gc();await idle();global.gc();await idle()
    stats.retained=weak.filter(ref=>ref.deref()!=null).length
    assert.equal(stats.retained,0,tag+' retained a completed mesh')
  }
  console.log(JSON.stringify(stats))
  return signature
}
for(const [n,tag] of tags.entries()){
  let expected
  for(let round=0;round<+(ROUNDS||1);round++){
    const order=(round+n)%2?[...versions].reverse():versions
    for(const version of order){
      const result=await timed(tag,version,round)
      expected??=result
      assert.equal(result.sha256,expected.sha256,tag+' typed payload')
      assert.deepEqual(result.metadata,expected.metadata,tag+' room metadata')
      assert.deepEqual(result.rays,expected.rays,tag+' visibility probes')
    }
  }
}
observer.disconnect()
