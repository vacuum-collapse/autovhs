// python3 pack-standalone.py /tmp/walk.html
// node check-pause-stream.mjs /tmp/walk.html
// Run a real packed worker and inspect draw submissions. The mock canvas
// never rasterizes. No network request or live browser is needed.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Script} from 'node:vm'
import {isolated} from './offline-context.mjs'

const html=readFileSync(process.argv[2],'utf8')
const source=html.match(/<script>([\s\S]*?)<\/script>/)[1]
const script=new Script(source+'\n;globalThis.audit=()=>({ready,frame,picture,rooms,paused,waiting,angle:walk.aim()})')
const noop=()=>{},queue=[],events={},calls=[],workers=[]
let tick,vao,loading,time=0
const gl=new Proxy({
  checkFramebufferStatus:()=>0,getParameter:()=>4,getShaderParameter:()=>true,getProgramParameter:()=>true,
  getActiveUniform:()=>({name:'stub'}),createVertexArray:()=>({id:loading}),bindVertexArray:v=>{vao=v},
  drawElements:()=>{calls.push(vao.id)}
},{get:(obj,p)=>obj[p]??(/^[A-Z]/.test(p)?0:noop)})
const node=()=>({style:{},dataset:{},setAttribute:noop,setPointerCapture:noop,addEventListener:noop,replaceChildren:noop,
  classList:{toggle:noop,add:noop,remove:noop,contains:()=>false},
  clientWidth:640,clientHeight:480,getContext:k=>k==='2d'?{fillRect:noop,beginPath:noop,rect:noop,fill:noop}:gl})
const element=()=>({...node(),nextElementSibling:node()})
const canvas=element()
class Worker{
  constructor(blob){
    workers.push(this)
    const self={postMessage:(data,transfer)=>{
      loading=data.id
      this.onmessage({data:structuredClone(data,{transfer})})
      loading=null
    }}
    isolated(blob,{self,atob,Math,Float32Array,Uint32Array,Uint8Array})
    this.run=self.onmessage
  }
  postMessage(data){queue.push({data,run:()=>this.run({data})})}
  terminate(){this.done=true}
}
const ctx={Math,Worker,window:{},location:{search:'?start=school&seed=2592&paused'},
  navigator:{deviceMemory:4,hardwareConcurrency:8},
  document:{body:node(),documentElement:{},getElementById:id=>id==='view'?canvas:element(),querySelector:element,
    createElement:element,addEventListener:noop},console:{error:e=>{throw e}},
  addEventListener:(name,f)=>{events[name]=f},requestAnimationFrame:f=>{assert(!tick);tick=f;return 1},clearTimeout,
  Blob:class{constructor([src]){this.src=src}},URL:{createObjectURL:b=>b.src},URLSearchParams,
  Image:class{async decode(){assert(this.src.startsWith('data:image/webp;base64,'))}}}
const state=isolated(script,ctx)
async function deliver(id){
  const job=queue.shift()
  assert.equal(job.data.id,id)
  job.run()
  await new Promise(resolve=>setImmediate(resolve))
}
function draw(){
  calls.length=0
  const f=tick;tick=null
  assert(f)
  f(time+=17)
  return state.audit()
}

assert.equal(workers.length,1)
await deliver(13)
const opening=draw()
assert(opening.ready&&opening.paused&&!opening.waiting)
assert(calls.includes(13)&&!calls.includes(12))
const {t,yaw,x,y,z}=opening.frame
assert(!tick)
canvas.onpointerdown({pointerId:1,clientX:560,clientY:100})
events.pointermove({clientX:560-640*Math.PI/2.47,clientY:100})
const held=draw()
assert(held.waiting&&!tick&&!calls.length)
await deliver(12)
const rear=draw()
assert(!rear.waiting&&rear.paused&&calls.includes(12))
assert.equal(rear.frame.t,t)
assert(Math.abs(rear.angle[0]-Math.PI)<1e-6&&rear.angle[1]===0)
assert(Math.abs(rear.frame.yaw-yaw-Math.PI)<1e-6)
assert.deepEqual([rear.frame.x,rear.frame.y,rear.frame.z],[x,y,z])
assert(!tick)
await deliver(14);await deliver(15)
assert(!tick&&!queue.length)
assert(state.audit().rooms.every(r=>r.mesh))
canvas.onlostpointercapture()
events.keydown({code:'Space',target:{tagName:'BODY'},preventDefault:noop})
const resumed=draw()
assert(resumed.ready&&!resumed.paused&&!resumed.waiting)
assert(resumed.frame.t>t&&resumed.frame.t<t+.016)
assert(Math.abs(resumed.frame.yaw-rear.frame.yaw)<.2)
assert(Math.abs(resumed.frame.turn)<14,'the frozen pan must not blur the next exposure')
console.log({frozen:t,after:resumed.frame.t,workers:workers.length,retained:resumed.rooms.map(r=>r.kind)})
