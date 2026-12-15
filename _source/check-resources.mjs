// node --expose-gc check-resources.mjs [sections=20] [seed=2592] [start=school]
// Set CONTROLS='panic=1&runAt=0' to start in a sustained run.
// Drive the real player and mesh builder with a mock DOM and WebGL ledger.
// Bytes here are live mesh payloads, excluding render targets and driver overhead.
// --expose-gc additionally checks that evicted rooms and CPU arrays are collectible.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {lotBuffers} from './dist/lot-stream.js'
import {routeBuffers} from './dist/flight-path.js'
import {opening} from './dist/opening.js'

const count=Number(process.argv[2]||20),seed=Number(process.argv[3]||2592),start=process.argv[4]||'school'
assert(Number.isInteger(count)&&count>=5)
const query=new URLSearchParams(process.env.CONTROLS||'')
query.set('seed',seed);query.set('start',start)
const {first}=opening(query,{})
const noop=()=>{}
const buffers=new Map(),arrays=new Map(),bound=new Map(),retired=[]
let vao=null,total=0,peak=0,peakRooms=0,heaviest='',heaviestBytes=0,draws=0,indices=0,uploaded=0,freed=0
const gl=new Proxy({
  checkFramebufferStatus:()=>0,getParameter:()=>4,getShaderParameter:()=>true,getProgramParameter:()=>true,
  getActiveUniform:()=>({name:'stub'}),ARRAY_BUFFER:1,ELEMENT_ARRAY_BUFFER:2,UNSIGNED_INT:3,UNSIGNED_SHORT:4,
  createVertexArray(){
    const a={}
    arrays.set(a,{buffers:[],bytes:0})
    assert(arrays.size<=10,'extra room or furniture buffers')
    return a
  },
  bindVertexArray(a){if(a)assert(arrays.has(a),'stale VAO');vao=a},
  createBuffer(){
    const b={}
    buffers.set(b,0)
    return b
  },
  bindBuffer(target,b){
    if(b)assert(buffers.has(b))
    bound.set(target,b)
    if(vao&&target===gl.ELEMENT_ARRAY_BUFFER)arrays.get(vao).index=b
  },
  bufferData(target,data){
    const b=bound.get(target),a=arrays.get(vao)
    assert(buffers.has(b)&&data.byteLength>0)
    assert(!buffers.get(b),'buffer already uploaded')
    buffers.set(b,data.byteLength)
    a.buffers.push(b)
    a.bytes+=data.byteLength
    total+=data.byteLength
    peak=Math.max(peak,total)
  },
  bufferSubData(target,offset,payload){
    const b=bound.get(target),a=arrays.get(vao)
    assert(a?.lots&&a.buffers.includes(b)&&target===gl.ARRAY_BUFFER)
    assert(offset===0&&payload.byteLength<=buffers.get(b)&&payload.byteLength%a.rowBytes===0)
    a.visible=payload.byteLength
  },
  vertexAttribPointer(loc,n,type,normalized,step,offset){
    if(step!==112&&step!==176)return
    const a=arrays.get(vao)
    assert.equal(a.rowBytes,step)
    assert(a.lots&&n===4&&offset>=0&&offset%16===0)
    if(loc===4)a.base=offset
    assert(offset===a.base+16*(loc-4))
  },
  drawElementsInstanced(mode,n,type,offset,size){
    const a=arrays.get(vao)
    assert(a?.lots&&size>0&&a.base+size*a.rowBytes<=a.visible)
    gl.drawElements(mode,n,type,offset)
    indices+=n*(size-1)
  },
  deleteVertexArray(a){
    const record=arrays.get(a)
    assert(record,'double VAO release')
    if(!record.lots){retired.push(record.ref);freed++}
    arrays.delete(a)
  },
  deleteBuffer(b){
    assert(buffers.has(b),'double buffer release')
    total-=buffers.get(b)
    buffers.delete(b)
  },
  drawElements(mode,n,type,offset){
    const a=arrays.get(vao)
    assert(a&&a.buffers.every(b=>buffers.has(b)),'drawing released mesh')
    const width=type===gl.UNSIGNED_INT?4:type===gl.UNSIGNED_SHORT?2:0
    assert(width&&n>=0&&n%3===0&&offset>=0&&offset%width===0&&offset+n*width<=buffers.get(a.index),'draw range')
    draws++
    indices+=n
  }
},{get:(obj,p)=>obj[p]??(/^[A-Z]/.test(p)?0:noop)})
let tick,pending,lastId=first-1,iteration=0,delay=0,held=0,firstUploads
const delivered=new Set(),backdrops=new Map()
class Worker{
  postMessage(spec){
    assert(!pending,'concurrent worker queue')
    pending=spec
    // Exercise late mesh delivery without starving forward progress.
    delay=uploaded>=4&&uploaded%4===0?37:0
    worker=this
  }
  deliver(){
    const room=build(pending)
    pending=null
    if(!uploaded)assert.equal(room.id,first,'opening mesh must arrive first')
    assert(!delivered.has(room.id),'duplicate upload')
    assert(room.id>=Math.max(0,first-1)&&room.id<=lastId+1,'unexpected forward gap')
    delivered.add(room.id)
    lastId=Math.max(lastId,room.id)
    const raw=[room.v.buffer,room.i.buffer,room.banks.buffer,room.runs.buffer,...lotBuffers(room.lots),...routeBuffers(room)]
    const data=structuredClone(room,{transfer:raw})
    assert(raw.every(b=>!b.byteLength),'worker retained payload')
    const refs=[data.v,data.i,data.banks].map(a=>new WeakRef(a.buffer))
    if(data.lots?.count)refs.push(new WeakRef(data.lots.vertices.buffer),new WeakRef(data.lots.indices.buffer))
    if(data.backlight)backdrops.set(data.backlight.id,new WeakRef(data.backlight))
    const rowBytes=data.lots?.stride*4
    this.onmessage({data})
    retired.push(...refs)
    const a=arrays.get(data.mesh.vao)
    const lots=arrays.get(data.mesh.lots?.vao)
    if(lots){
      lots.lots=true
      assert([112,176].includes(rowBytes));lots.rowBytes=rowBytes
      assert.equal(lots.buffers.length,3)
      assert(!data.lots,'instance geometry retained on CPU')
    }
    assert(a&&a.index&&a.bytes>0)
    assert(!data.v&&!data.i&&!data.banks,'CPU arrays still attached')
    a.ref=backdrops.get(data.id)||new WeakRef(data)
    backdrops.delete(data.id)
    const bytes=a.bytes+(lots?.bytes||0)
    if(bytes>heaviestBytes){heaviestBytes=bytes;heaviest=data.kind}
    uploaded++
  }
}
let worker
const node=()=>({style:{},dataset:{},addEventListener:noop,replaceChildren:noop,
  classList:{add:noop,remove:noop,contains:()=>false},
  clientWidth:640,clientHeight:480,getContext:k=>k==='2d'?{fillRect:noop,beginPath:noop,rect:noop,fill:noop}:gl})
const element=()=>({...node(),nextElementSibling:node()})
Object.assign(globalThis,{Worker,window:{},location:{search:'?'+query},
  document:{body:node(),documentElement:{},getElementById:element,querySelector:element,
    createElement:element,addEventListener:noop},addEventListener:noop,
  requestAnimationFrame:f=>{assert(!tick);tick=f;return 1},Image:class{async decode(){}}})
await import('./dist/main.js')
const pause=()=>new Promise(resolve=>setImmediate(resolve))
async function audit(){
  if(global.gc){
    await pause()
    global.gc()
    assert.equal(retired.filter(ref=>ref.deref()).length,0,'held evicted room or mesh array')
  }
  retired.length=0
  const rooms=[...arrays.values()].filter(a=>!a.lots).length
  peakRooms=Math.max(peakRooms,rooms)
  assert(rooms<=5,'more than two rooms ahead or behind')
  assert.equal(rooms,uploaded-freed)
  assert.equal([...arrays.values()].reduce((s,a)=>s+a.buffers.length,0),buffers.size,'GPU buffer leak')
  assert.equal([...arrays.values()].reduce((s,a)=>s+a.bytes,0),total)
}
while(lastId<first+count+1){
  if(pending&&delay--<=0){
    worker.deliver()
    await pause()
    await audit()
    if(!tick)continue
  }
  if(!tick&&pending){held++;continue}
  assert(tick&&iteration<count*3200,'stalled player')
  firstUploads??=uploaded
  const redraw=tick
  tick=null
  redraw(10+100*iteration++)
}
await audit()
assert.equal(peakRooms,5)
assert.equal(backdrops.size,0)
assert(firstUploads>=1&&firstUploads<=3)
for(let id=Math.max(first-1,0);id<=lastId;id++)assert(delivered.has(id),'skipped backdrop '+id)
assert.equal([...arrays.values()].filter(a=>!a.lots).length,5)
assert(freed>=count-3&&draws>0)
const MiB=n=>+(n/1048576).toFixed(2)
console.log({seed,start,firstUploads,held,uploaded,freed,peakRooms,liveBuffers:buffers.size,peakMiB:MiB(peak),
  heaviest,heaviestMiB:MiB(heaviestBytes),draws,trianglesPerFrame:Math.round(indices/3/iteration),
  seconds:Math.round(iteration*.1),checkedGC:!!global.gc})

// Present two animation frames within one NTSC field. The first can be
// either side of the boundary. Ten 1 ms intervals can only
// cross one field boundary.
let reused=0
for(let n=0;n<10;n++){
  const before=draws,redraw=tick
  tick=null
  redraw(10+100*(iteration-1)+n+1)
  if(draws===before)reused++
}
assert(reused>=9,'redrew a completed field on a fast display')
console.log({reused})
