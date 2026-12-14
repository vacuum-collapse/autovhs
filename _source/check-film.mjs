// Bookmark, camera and worker integration test. Runs the exact packed
// script and Blob, retaining the graphics ledger but skipping rasterization.
import {Script} from 'node:vm'
import {isolated} from './offline-context.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {opening} from './dist/opening.js'
import {readControls} from './dist/profile.js'
import {itinerary} from './dist/itinerary.js'
import {plan,classicRooms} from './dist/plan.js'
import {walker} from './dist/walker.js'
import {build} from './dist/build.js'
import {signPainter} from './dist/lettering.js'
import {specification} from './dist/interiors.js'

const query=s=>new URLSearchParams(s)
for(const start of classicRooms){
  const q=query('classic&start='+start),controls=readControls(q)
  const {first,seed,name,choose}=opening(q,{})
  assert.equal(name,start)
  const tape=itinerary(seed,first,choose,controls)
  let prev
  for(let id=first-1;id<first+25;id++){
    const kind=tape(id)
    assert(classicRooms.includes(kind))
    if(id===first)assert.equal(kind,start)
    const room=plan({id,seed,entry:prev?.exit||0,choose:kind,part:tape.part(id),controls})
    assert.equal(room.props.length,0)
    assert.equal(room.cable,null)
    assert(!room.lights.some(l=>l.type==='hole'))
    assert.deepEqual(specification(room),{stock:1,cap:0})
    prev=room
  }
}
const spec={id:13,seed:1,choose:'offices'}
const low=build({...spec,controls:{lighting:0}})
const high=build({...spec,controls:{lighting:1}})
assert.deepEqual(low.path,high.path)
assert.deepEqual(low.i,high.i)
assert.equal(low.emitters.length,high.emitters.length)
for(const [i,p] of low.emitters.entries())assert(high.emitters[i].energy>5*p.energy)
const vertices=[],decals=[]
const painter=signPainter({vert:(...v)=>vertices.push(v)-1,light:()=>[1,1,1],decals})
const name='GYMNASIUM'
assert(painter(name,[0,0,1],[0,-1,0],.14,[.7,.8,.9],.9)<=.900001)
assert.equal(vertices.length,name.length*4)
assert.equal(decals.length,name.length*6)
for(const [[x,y,z],normal,m,u,v] of vertices){
 assert(Math.abs(x)<.49&&Math.abs(z-1)<.1&&y===0)
 assert(m===129&&u>=0&&u<=1&&v>=0&&v<=1)
}
console.log('Classic, photometric controls and decals OK')
if(!process.argv[2])process.exit(0)

const code=readFileSync(process.argv[2],'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]
const script=new Script(code+'\n;globalThis.audit=()=>({ready,frame,rooms,paused})')
const noop=()=>{}
for(const search of ['?start=school&seed=2592&at=17&clean&paused',
  '?start=classrooms&seed=12&at=10.63&pan=-64.125&tilt=9&clean&paused',
  '?start=promenade&seed=13&zoom=1&at=47.51&clean&paused',
  '?start=classrooms&seed=12&zoom=1&at=28.1&paused',
  '?start=municipal&seed=4&zoom=1&at=68.79&clean&paused',
  '?start=enfilade&seed=2592&at=37.5&clean&paused',
  '?start=switchback&seed=16&layout=original&panic=1&at=10.72&paused&shutter=60',
  '?start=phone&seed=2592&runAt=25.15&at=26.42&clean&paused',
  '?start=overflow&seed=417&at=125.9&density=1&clutter=.88&disorder=.94&paused',
  '?start=cinema&seed=2592&at=8&clean&paused',
  '?start=school&seed=2592&at=46.6&paused',
  '?start=extension&seed=2592&at=41.28&clean&paused',
  '?start=mall&seed=2592&at=71.19&paused',
  '?start=municipal&seed=2592&at=26&paused',
  '?start=salon&seed=2592&at=22.4&clean&paused',
  '?start=salon&seed=2600&zoom=1&at=10.53&clean&paused',
  '?start=offices&seed=1&layout=linked&density=1&weirdness=1&clutter=.94&zoom=1&at=27.84&clean&paused',
  '?start=columns&seed=6&layout=linked&density=1&weirdness=1&clutter=.94&zoom=1&at=57.22&paused',
  '?start=reception&seed=2592&layout=linked&density=.82&clutter=.53&hue=red&at=2.4&clean&pan=9&paused',
  '?start=survey&seed=2592&at=12.6&paused&score=0',
  '?start=cloakroom&seed=2592&at=10.15&paused',
  '?start=house&seed=2592&at=9.18&clean&paused',
  '?start=house&seed=2592&at=94.82&paused',
  '?start=showroom&seed=1996&at=41.6&paused&split',
  '?start=library&seed=2592&at=71.1&clean&paused',
  '?start=banquet&seed=2592&at=54.29&paused&look=tungsten&strength=.65',
  '?start=hotel&seed=2592&at=16.3&paused',
  '?classic&at=90&paused']){
 const q=query(search),controls=readControls(q)
 if(process.argv.length>3&&!process.argv.slice(3).includes(q.get('start')||'classic'))continue
 const {first,seed,choose}=opening(q,{})
 const tape=itinerary(seed,first,choose,controls)
 const w=walker(seed,noop,first),reference=[]
 for(let id=first-1;id<first+8;id++){
   const prev=reference.at(-1)
   reference.push(plan({seed,id,choose:tape(id),entry:prev?.exit||0,last:prev?.kind,part:tape.part(id),chairCount:prev?.chairCount||0,controls}))
 }
 let target
 for(let i=0;i<Number(q.get('at'))*72;i++)target=w.advance(1/72,reference)
 if(q.has('pan')||q.has('tilt')){
   target.yaw+=Number(q.get('pan'))*Math.PI/180
   target.pitch=Math.min(1.18,Math.max(-1.19,target.pitch+Number(q.get('tilt'))*Math.PI/180))
 }
 let queue=[],tick,draws=0
 const gl=new Proxy({
   checkFramebufferStatus:()=>0,getParameter:()=>4,getShaderParameter:()=>true,getProgramParameter:()=>true,
   getActiveUniform:()=>({name:'stub'}),drawElements:()=>draws++
 },{get:(obj,p)=>obj[p]??(/^[A-Z]/.test(p)?0:noop)})
 const node=()=>({setAttribute:noop,style:{},dataset:{},addEventListener:noop,replaceChildren:noop,
    classList:{toggle:noop,add:noop,remove:noop,contains:()=>false},
    clientWidth:640,clientHeight:480,getContext:k=>k==='2d'?{fillRect:noop,beginPath:noop,rect:noop,fill:noop}:gl})
 const el=()=>({...node(),nextElementSibling:node()})
 class Worker{
   constructor(blob){
     const self={postMessage:(data,transfer)=>this.onmessage({data:structuredClone(data,{transfer})})}
     isolated(blob,{self,atob,Math,Float32Array,Uint32Array,Uint8Array})
     this.run=self.onmessage
   }
   postMessage(data){queue.push(()=>this.run({data}))}
 }
 const ctx={Math,Worker,window:{},location:{search},
   document:{body:node(),documentElement:{},getElementById:el,querySelector:el,
     createElement:el,addEventListener:noop},console:{error:e=>{throw e}},
   addEventListener:noop,requestAnimationFrame:f=>{tick=f;return 1},clearTimeout,
   Blob:class{constructor([src]){this.src=src}},URL:{createObjectURL:b=>b.src},URLSearchParams,
   Image:class{async decode(){}}}
 const sandbox=isolated(script,ctx)
 for(let i=0;i<22&&!tick;i++){
   await new Promise(resolve=>setImmediate(resolve))
   if(queue.length)queue.shift()()
 }
 assert(tick)
 tick(16)
 const {frame:f,rooms,paused,ready}=sandbox.audit()
 assert(ready&&paused&&draws)
 assert(rooms.length<=5)
 for(const key of ['t','x','y','z','yaw','pitch','roll','zoom','id','panicAge','pushTime'])assert(Math.abs(f[key]-target[key])<.00001,search+' '+key)
 console.log('Bookmark OK',search,f.kind,f.id,f.t,rooms.length)
}
