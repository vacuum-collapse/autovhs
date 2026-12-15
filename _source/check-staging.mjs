// Drive the idle queue by hand, including a GPU that stays busy for two
// turns, an abandoned upload and interleaved print and mesh transfers.
import assert from 'node:assert/strict'
import {staging,stageBuffers,stageSheet,sheetReader,shaderTables} from './dist/staging.js'
import {press} from './dist/press.js'
const idle=[],timers=[]
globalThis.requestIdleCallback=(f,options)=>{
  assert(options.timeout>0)
  idle.push(f)
}
globalThis.setTimeout=(f,ms)=>{
  assert(ms>0)
  timers.push(f)
}
const rows=[],dest=new Map(),sets=new Map()
let buffer,texture,bytes=0,pieces=0,turns=0,polls=0,timeout=2,fences=0,deleted=0
const gl={
  COPY_WRITE_BUFFER:13,STATIC_DRAW:14,DYNAMIC_DRAW:15,TEXTURE_2D:16,TEXTURE14:17,TIMEOUT_EXPIRED:18,
  bindBuffer(target,b){assert.equal(target,this.COPY_WRITE_BUFFER);buffer=b},
  bufferData(target,n,usage){
    assert(buffer&&!dest.has(buffer))
    dest.set(buffer,new Uint8Array(n))
    if(buffer===scratch)assert.equal(usage,this.DYNAMIC_DRAW)
  },
  bufferSubData(target,at,data,offset,n){
    assert.equal(target,this.COPY_WRITE_BUFFER)
    assert(buffer!==scratch&&n<=524288&&n>0)
    dest.get(buffer).set(data.subarray(offset,offset+n),at)
    bytes+=n;pieces++
  },
  fenceSync(){fences++;assert(fences-deleted<=2);return {}},
  deleteSync(){deleted++},flush(){},isContextLost(){return false},
  clientWaitSync(fence,a,b){
    assert.equal(a+b,0)
    polls++
    return timeout-->0?this.TIMEOUT_EXPIRED:0
  },
  activeTexture(t){assert.equal(t,this.TEXTURE14)},
  bindTexture(t,v){assert.equal(t,this.TEXTURE_2D);texture=v},
  texStorage2D(target,levels,fmt,w,h){
    assert.equal(levels,1+Math.floor(Math.log2(Math.max(w,h))))
    sets.set(texture,new Uint8Array(4*w*h))
  },
  texSubImage2D(t,k,x,y,w,h,format,type,data){
    assert.equal(x+k,0)
    assert(data.length===w*h*4&&data.byteLength<=524288)
    sets.get(texture).set(data,y*w*4)
    bytes+=data.byteLength;pieces++;rows.push(y)
  }
}
function tick(time=8){
  bytes=0;pieces=0
  if(timers.length)timers.shift()()
  else{
    assert.equal(idle.length,1)
    idle.shift()({timeRemaining:()=>time,didTimeout:time===0})
    const cap=time===0||time>8?8:time<2?1:4
    assert(bytes<=524288*cap&&pieces<=cap)
    assert(!buffer&&!texture)
  }
  assert(++turns<100)
}
const stage=staging(gl),scratch={},mesh={},index={},page={count:1},sheet={}
const array=new Uint8Array(3555821).map((_,i)=>i*173)
const vertices=array.subarray(9,3409098),indices=array.subarray(1301,1521427)
const pixels={width:1091,height:713,bytes:array.slice(0,1091*713*4).buffer}
let ready=false
const first=stage(stageBuffers(gl,[[mesh,vertices],[index,indices],[scratch,new Float32Array(199),gl.DYNAMIC_DRAW]],()=>true))
const second=stage(stageSheet(gl,page,pixels,sheet))
const all=Promise.all([first,second]).then(()=>{ready=true})
assert.equal(dest.size,0)
tick(1)
assert(!ready&&dest.has(mesh)&&!rows.length)
tick(1)
assert(!ready&&rows.length===1&&polls===0)
tick();tick();tick()
assert.equal(polls,2)
assert.equal(bytes,0)
while(idle.length||timers.length)tick(turns%2?8:13)
await all
assert.deepEqual(dest.get(mesh),vertices)
assert.deepEqual(dest.get(index),indices)
assert.equal(dest.get(scratch).length,796)
assert.deepEqual(sets.get(sheet),new Uint8Array(pixels.bytes))
assert.equal(fences,deleted)
assert(ready&&rows.length>3)
// A busy page sometimes receives only expired callbacks. Allow more
// than one chunk on those turns while respecting the two-ms CPU cap.
let work=0,now=0
const clock=globalThis.performance
globalThis.performance={now:()=>now}
const late=stage((function*(){
  while(work<18){work++;now+=work<=8?.031:.8;yield}
})())
tick(0)
assert.equal(work,8)
tick(0)
assert.equal(work,11)
while(idle.length||timers.length)tick(0)
await late
globalThis.performance=clock
assert.equal(fences,deleted)
// A final row must release its promise in this turn, even if it is
// the only operation that fits before the next exposure.
const one=stage(stageSheet(gl,page,{width:3,height:1,bytes:array.buffer},{}))
tick(1)
assert.equal(idle.length,0)
await one
const dead={},part={count:1}
let live=true
const a=stage(stageBuffers(gl,[[dead,vertices]],()=>live))
const b=stage(stageSheet(gl,part,pixels,{}))
tick(1);live=false;part.count=0
while(idle.length||timers.length)tick()
await Promise.all([a,b])
assert(dest.get(dead).every(x=>x===0))
const broken=stage((function*(){throw Error('rejected')})())
let attempts=0
const later=stage((function*(){attempts++;yield 'pending';attempts++})())
// Give the failed upload its own turn. If it uses the CPU budget,
// the next job's status query and completion still need two more.
tick(1)
assert.equal(attempts,0)
tick()
assert.equal(attempts,1)
tick()
assert.equal(attempts,2)
await assert.rejects(broken,/rejected/)
await later
assert.equal(fences,deleted)

// Only programs submitted before the completed frame may be read.
// The first attempt times out. A retired program must never be touched.
const reads=[]
const tables=shaderTables(gl,p=>reads.push(p))
gl.ALREADY_SIGNALED=0
gl.CONDITION_SATISFIED=1
timeout=1
tables.add('hall')
tables.afterFrame()
tables.beforeFrame()
assert.deepEqual(reads,[])
tables.add('cancelled')
tables.afterFrame()
tables.drop('cancelled')
tables.add('court')
tables.beforeFrame()
assert.deepEqual(reads,['hall'])
tables.afterFrame()
tables.beforeFrame()
assert.deepEqual(reads,['hall','court'])
tables.afterFrame()
assert.equal(fences,deleted)

// Consistently one or two frames behind. Only the fence that has
// actually passed can authorize a read, and no program gets stranded.
const attemptsAtStart=fences
timeout=5
tables.add('lounge')
tables.afterFrame()
for(let i=0;i<5;i++){
  tables.beforeFrame()
  if(i===2)tables.add('stage')
  tables.afterFrame()
  assert.equal(fences,attemptsAtStart+1)
  assert.deepEqual(reads,['hall','court'])
}
tables.beforeFrame()
assert.deepEqual(reads,['hall','court','lounge'])
tables.afterFrame()
tables.beforeFrame()
assert.deepEqual(reads,['hall','court','lounge','stage'])
assert.equal(fences,deleted)
tables.add('retired')
tables.afterFrame()
tables.drop('retired')
timeout=3
tables.beforeFrame()
assert.equal(fences,deleted)
assert(!reads.includes('retired'))

// Dropping a sheet cancels only its request. Deliver a late response
// and reverse two live responses on the same worker.
let decoders=0,stopped=0,decoded=0,codec
const posts=[]
globalThis.OffscreenCanvas=class{}
globalThis.createImageBitmap=()=>{}
globalThis.document={baseURI:'https://example.org/tape/'}
globalThis.Worker=class{
  constructor(){decoders++;codec=this}
  postMessage(request){posts.push(request)}
  terminate(){stopped++}
}
globalThis.Image=class{async decode(){decoded++}}
Object.assign(gl,{createTexture:()=>({}),texImage2D(){},texParameteri(){},generateMipmap(){},deleteTexture(){}})
const paper=press(gl,null,null,1,stage)
const early=paper.acquire('school',null,true)
const pool=paper.acquire('pool',null,true)
early.drop()
await early.ready
const school=paper.acquire('school',null,true)
assert.equal(decoders,1);assert.equal(stopped,0)
assert.equal(posts[0].url,'https://example.org/tape/print-school.webp')
assert.deepEqual(posts[2],{id:posts[0].id})
assert.equal(posts[3].url,posts[0].url)
assert.notEqual(posts[3].id,posts[0].id)
function arrive({id},value){
  codec.onmessage({data:{id,width:1,height:1,bytes:new Uint8Array(4).fill(value).buffer}})
}
arrive(posts[0],13)
arrive(posts[3],74)
arrive(posts[1],95)
await Promise.resolve()
while(idle.length||timers.length)tick()
await Promise.all([school.ready,pool.ready])
assert.equal(sets.get(school.texture)[0],74)
assert.equal(sets.get(pool.texture)[0],95)
school.drop();pool.drop()
assert.equal(decoded+stopped,0)
// A failed worker releases all outstanding reads and falls back once
// per page. A startup refusal must not keep retrying every room.
const next=paper.acquire('mall',null,true),last=paper.acquire('library',null,true)
codec.onerror()
await Promise.all([next.ready,last.ready])
next.drop();last.drop()
assert.equal(stopped,1);assert.equal(decoded,2)
globalThis.Worker=class{constructor(){throw Error('Worker blocked')}}
const readSheet=sheetReader()
assert.equal(await readSheet({},'./print-school.webp'),null)
assert.equal(readSheet({},'./print-pool.webp'),null)
const fallback=paper.acquire('school',null,true)
await fallback.ready
assert.equal(decoded,3);assert(fallback.texture)
fallback.drop()
console.log({turns,polls,fences,rows:rows.length,stopped,decoded})
