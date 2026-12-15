// node check-forecast.mjs
// Exercise both halves of a two-message worker handoff. No graphics
// driver is required, and no decode may begin twice for one sheet.
import assert from 'node:assert/strict'
import {tapeStream} from './dist/stream.js'
import {createView} from './dist/view.js'
import {finishSource,selectFinishes,finishMask} from './dist/palette.js'

const pause=()=>new Promise(resolve=>setImmediate(resolve))
const toy=id=>({id,depth:60,entry:0,exit:0,kind:'room',emitters:[],props:[],custom:{}})
const note=id=>({id,forecast:true,kind:'room',finishes:1})
function queue(first=0,pair=true){
  const workers=[],rooms=[],requests=[],live=new Set(),done=[],errors=[]
  const hold=id=>{
    const ref={id}
    live.add(ref)
    return ()=>assert(live.delete(ref),'double release')
  }
  const stream=tapeStream({rooms,first,pair,
    requestRoom:prev=>({id:prev?prev.id+1:0}),
    createWorker(){
      const worker={
        postMessage(s){assert(s.forecast);requests.push(s.id)},
        terminate(){this.stopped=true}
      }
      workers.push(worker)
      return worker
    },
    upload(data){done.push(data.id);data.mesh={free(){}}},
    forecast:data=>hold(data.id),
    change(){},fail:e=>errors.push(e)})
  return {stream,workers,requests,errors,live,hold,done}
}
{
  const {stream,workers,requests,errors,live,hold,done}=queue()
  stream.start()
  stream.warm(s=>hold(s.id))
  const [main,helper]=workers
  assert.deepEqual(requests,[0,1])
  main.onmessage({data:note(0)})
  helper.onmessage({data:note(1)})
  assert.equal(live.size,2)
  assert(!helper.stopped)
  helper.onerror({preventDefault(){}})
  assert.equal(live.size,1)
  assert(helper.stopped)
  helper.onmessage({data:toy(1)})
  main.onmessage({data:toy(0)})
  assert.equal(live.size,0)
  assert.deepEqual(requests,[0,1,1])
  // A cached previous worker may send only the final mesh.
  main.onmessage({data:toy(1)})
  assert.deepEqual(done,[0,1])
  main.onmessage({data:note(2)})
  assert.equal(live.size,1)
  main.onerror(Error('stopped'))
  main.onmessage({data:toy(2)})
  assert.deepEqual(done,[0,1])
  assert.equal(live.size,0)
  assert.equal(errors.length,1)
}
{
  const {stream,workers,requests,live,errors,done}=queue(2,false)
  const window=Array.from({length:5},(_,id)=>{
    const room=toy(id)
    if(id)room.mesh={free(){}}
    return {room,spec:{id},ready:id!==0}
  })
  const frame={id:2,x:0,y:1,z:1.55,yaw:0,roll:0,pitch:0,zoom:1,t:2}
  stream.start(window,frame,640,480)
  const [main]=workers
  assert.deepEqual(requests,[0])
  main.onmessage({data:note(0)})
  stream.move(3)
  assert.equal(live.size,0)
  main.onmessage({data:toy(0)})
  assert.deepEqual(requests,[0,5])
  assert.deepEqual(done,[])
  assert.deepEqual(errors,[])
}
function driver(parallel,reject){
  const programs=new Set(),textures=new Set(),sources=[]
  const aniso={TEXTURE_MAX_ANISOTROPY_EXT:1,MAX_TEXTURE_MAX_ANISOTROPY_EXT:2}
  const extension={COMPLETION_STATUS_KHR:0x91b1}
  const count={caps:0,polls:0,links:0,reads:0,peak:0}
  let texture
  const gl=new Proxy({
    getParameter(k){if(k===2)count.caps++;return 8},
    getExtension(k){return k==='EXT_texture_filter_anisotropic'?aniso:parallel==null?null:extension},
    createProgram(){
      const p={}
      programs.add(p)
      return p
    },
    deleteProgram(p){assert(programs.delete(p))},
    createShader(){return {}},
    shaderSource(shader,s){sources.push(s);shader.film=s.includes('out vec4 m0')},
    attachShader(p,s){p.film||=s.film},
    linkProgram(){count.links++},
    getProgramParameter(p,t){
      assert(programs.has(p))
      if(t===extension.COMPLETION_STATUS_KHR){count.polls++;return parallel}
      if(t===gl.ACTIVE_UNIFORMS)return 0
      assert.equal(t,gl.LINK_STATUS)
      count.reads++
      if(reject==='film'&&p.film||reject==='base'&&!p.film)return false
      return true
    },
    createTexture(){return {}},
    bindTexture(_,t){texture=t},
    texImage2D(...params){
      const name=params.at(-1)?.src
      if(name?.startsWith('./print-')){
        assert(!textures.has(texture))
        textures.add(texture)
        count.peak=Math.max(count.peak,textures.size)
      }
    },
    deleteTexture(t){assert(textures.delete(t))}
  },{get(t,k){return t[k]??(/^[A-Z]/.test(k)?k:()=>{})}})
  return {gl,count,textures,programs,sources}
}
const mask=(...kinds)=>kinds.reduce((s,k)=>s|finishMask([0,0,0,0,0,0,k]),0)
const loads=[]
let gate,miss=false
globalThis.Image=class{
  async decode(){
    loads.push(this.src)
    if(gate)await gate
    if(miss)throw Error('missing print')
  }
}
function room(kind='mall'){
  return {id:0,kind,finishes:mask(320,600),opaque:0,waterCount:0,i:new Uint16Array(3),
    lots:{count:1,printed:true,tubes:true,groups:[],vertices:new Float32Array(12),indices:new Uint32Array(3)}}
}
for(const state of [null,false,true]){
  const {gl,count,textures,programs}=driver(state)
  loads.length=0
  const view=createView({getContext:()=>gl})
  assert(count.links>=4&&!count.reads)
  await view.ready
  const startup=count.links
  assert.equal(startup,count.reads)
  assert.equal(loads.length,10)
  const early=view.warm('mall'),data=room(),cool=view.forecast(data)
  early()
  assert.equal(count.links,startup+2)
  assert.equal(count.reads,startup)
  const posted=view.upload(data)
  cool()
  await posted
  assert.equal(count.reads,startup+(state?2:0))
  assert.equal(count.polls,state==null?0:2)
  assert.equal(textures.size,3)
  assert.equal(loads.length,13)
  assert.equal(count.caps,1)
  data.mesh.free()
  assert.equal(textures.size,0)
  const held=['mall','house','cinema','offices','salon'].map(kind=>view.forecast(room(kind)))
  await pause()
  assert.equal(textures.size,7)
  const released=held.shift()
  released()
  const more=view.forecast(room('promenade'))
  await pause()
  assert.equal(count.peak,7)
  for(const release of [...held,more])release()
  assert.equal(textures.size,0)
  let resume
  gate=new Promise(resolve=>{resume=resolve})
  view.forecast(room())()
  resume()
  await pause()
  assert.equal(textures.size,0)
  gate=undefined
  miss=true
  const unused=view.forecast(room())
  await pause()
  const required=room()
  await assert.rejects(view.upload(required),/missing print/)
  required.mesh.free()
  unused()
  miss=false
  for(let i=1;i<=27;i++){
    view.forecast({id:i,kind:'narrow',finishes:i})()
    assert(programs.size<=startup+1+12)
  }
  assert.equal(count.caps,1)
  let begin
  const maps=new Promise(done=>{begin=done})
  const hidden=room()
  const pending=view.forecast(hidden,maps)
  const before=loads.length
  const result=view.upload(hidden)
  pending()
  await pause()
  assert.equal(loads.length,before+3,'visible mesh did not promote a hidden sheet')
  begin()
  await result
  hidden.mesh.free()
  assert.equal(textures.size,0)
}
for(const [search,passes] of [
  ['?clean',5],['?look=original&transfer=camera',5],['?look=original',6],
  ['?clean&look=fluorescent',10],['?aa=msaa',10],['',11]
]){
  globalThis.location={search}
  const {gl,count}=driver(false)
  const view=createView({getContext:()=>gl})
  assert.equal(count.reads,0)
  await view.ready
  assert.equal(count.links,passes,search)
  assert.equal(count.links,count.reads)
}
{
  const {gl,programs}=driver(false,'film')
  const warn=console.warn
  let fallback=0
  console.warn=()=>{}
  try{
    await createView({getContext:()=>gl},{look:'auto',strength:1,transfer:'potato',onError:()=>fallback++}).ready
  }finally{console.warn=warn}
  assert.equal(fallback,1)
  assert.equal(programs.size,6)
  const required=driver(null,'base')
  await assert.rejects(createView({getContext:()=>required.gl}).ready,/link the scene/)
}

// Compare active source with the old all-blocks preprocessor for each
// individual family and a mix of combinations. Check the original line
// numbers too so that diagnostics still identify the right material.
function activeRows(source){
  const flags=new Set(),stack=[],out=[]
  let enabled=true
  for(const [i,row] of source.split('\n').entries()){
    if(row.startsWith('#define ')){flags.add(row.slice(8));continue}
    if(row.startsWith('#ifdef ')||row.startsWith('#if defined(')){
      const here=row.startsWith('#ifdef ')?flags.has(row.slice(7)):
        [...row.matchAll(/defined\((\w+)\)/g)].some(([,name])=>flags.has(name))
      stack.push(enabled)
      enabled=enabled&&here
    }else if(row==='#else')enabled=stack.at(-1)&&!enabled
    else if(row==='#endif')enabled=stack.pop()
    else if(enabled&&row.trim())out.push(i+' '+row)
  }
  assert.equal(stack.length,0)
  return out.join('\n')
}
const {gl,sources}=driver(null)
const view=createView({getContext:()=>gl})
await view.ready
view.forecast({id:0,kind:'school',finishes:-1})()
const flags=new Set([0,-1])
for(let i=0;i<32;i++){
  flags.add(1<<i)
  flags.add(Math.imul(0x9e3779b9,i))
}
for(const full of sources.slice(-2)){
  const raw=full.replace(/^#define NTW_\w+\n/gm,'')
  const compact=finishSource(raw)
  assert(compact(0).length<raw.length*.65)
  for(const value of flags){
    const changed=compact(value),prior=selectFinishes(value,raw)
    assert(activeRows(changed)===activeRows(prior),'changed active GLSL, mask '+value)
  }
}
console.log('Cancelled hints, helper failure, legacy response, 7-sheet limit, link readiness and '+flags.size+' material masks passed.')

// A renderer can receive the actual mesh before the idle submission of
// the forecast shaders has even begun. Include both furniture and paint.
globalThis.WebGL2RenderingContext=class{}
const idle=[]
globalThis.requestIdleCallback=callback=>idle.push(callback)
for(const polling of [true,false]){
  const {gl,count,programs}=driver(polling?true:null)
  const linked=new WeakSet()
  let validated=0,steps=0
  gl.linkProgram=p=>{assert(programs.has(p));count.links++;linked.add(p)}
  gl.validateProgram=p=>{assert(linked.has(p));validated++}
  const query=gl.getProgramParameter
  gl.getProgramParameter=(p,what)=>{assert(linked.has(p));return query(p,what)}
  const view=createView({getContext:()=>gl})
  await view.ready
  const startup=count.links
  const data={...room(),v:new Float32Array(12),banks:new Uint8Array(4)}
  const release=view.forecast(data,null,true)
  const sent=view.upload(data,null,true)
  release()
  let ready=false
  sent.then(()=>{ready=true})
  await pause()
  assert(!ready&&count.links===startup)
  while(idle.length){
    idle.shift()({timeRemaining:()=>.1})
    assert(++steps<100)
    await pause()
  }
  await sent
  assert(ready&&steps>10)
  assert.equal(count.links,startup+2)
  assert.equal(count.polls,polling?2:0)
  assert.equal(validated,polling?0:2)
  assert.equal(count.reads,startup+(polling?2:0))
  data.mesh.free()
  // Cache eviction before submission must not link a deleted program.
  for(let i=1;i<=19;i++)view.forecast({id:i,kind:'narrow',finishes:i},null,true)()
  while(idle.length){
    idle.shift()({timeRemaining:()=>9})
    assert(++steps<180)
  }
  assert.equal(count.links,startup+2+12)
}
console.log('Background shader submissions, visibility waits and early eviction passed.')
