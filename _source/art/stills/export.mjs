// Record the actual view.js draw calls for offline GLES stills. No browser is emulated.
import {writeFileSync as write, mkdirSync} from 'node:fs'
const root=process.cwd()+'/dist/'
const {build}=await import(root+'build.js'),{walker}=await import(root+'walker.js'),{itinerary}=await import(root+'itinerary.js'),{opening}=await import(root+'opening.js'),{createView}=await import(root+'view.js')
const {readControls}=await import(root+'profile.js')
const {tapeAim}=await import(root+'aim.js')
const [pan,tilt]=tapeAim(new URLSearchParams(process.env.CONTROLS||''))
const [,,start='school',param='2592',time='2',type='clean',width='640']=process.argv
const dir=process.argv[7]+'/'
mkdirSync(dir,{recursive:true})
const {seed,first,choose}=opening(new URLSearchParams({seed:param,start}),{})
const controls=readControls(new URLSearchParams(process.env.CONTROLS||''))
const next=itinerary(seed,first,choose,controls)
let roomList=[],current=first,events=[],t=0
let w=walker(seed,(key,d)=>{if(key==='route'||key==='relay')events.push([t.toFixed(2),key==='route'?d.kind:'relay'])},first,false,undefined,controls.sequence)
const cmds=[],shaders={},programs={},ids={}
// Shared intermediate texture units must return to the correct maps on
// every draw, including the first after a paused change of film stock.
let active=0,ink,print
const stages=new Map()
const gl=new Proxy({},{
 get(_,p){
 if(p==='COLOR_ATTACHMENT0')return 0x8CE0
 if(p==='TEXTURE0')return 0x84C0
 if(p==='COLOR_BUFFER_BIT')return 0x4000
 if(p==='DEPTH_BUFFER_BIT')return 0x0100
 if(/^[A-Z]/.test(p))return p
 return (...a)=>{
  if(p==='getParameter')return 4
  if(p==='getExtension')return null
  if(p==='getShaderParameter')return true
  if(p==='getProgramParameter')return a[1]==='ACTIVE_UNIFORMS'?programs[a[0]].length:true
  if(p==='getActiveUniform')return{name:programs[a[0]][a[1]]}
  if(p==='getUniformLocation')return '$'+a.join('#')
  if(p.startsWith('create')){
   const id=p.slice(6)+(ids[p]=(ids[p]||0)+1)
   if(p==='createProgram')programs[id]=[]
   cmds.push([p,id,...a]);return id
  }
  if(p==='activeTexture')active=typeof a[0]==='string'?Number(a[0].slice(7)):a[0]-0x84C0
  if(p==='bindTexture')stages.set(active,a[1])
  if(p==='texImage2D'){
   if(a.at(-1)?.src==='./map8.webp')ink=stages.get(active)
   if(a.at(-1)?.src==='./map9.webp')print=stages.get(active)
  }
  if(p==='drawElements'&&(stages.get(15)!==ink||stages.get(13)!==print))throw Error('Missing lettering or brocade on scene draw')
  if(p==='shaderSource')shaders[a[0]]=a[1]
  if(p==='attachShader'){
   for(let m of shaders[a[1]].matchAll(/uniform\s+(?:highp )?\w+\s+(.*?);/g))for(let name of m[1].split(','))programs[a[0]].push(name.trim().replace(/\[\d+\]/,'[0]'))
  }
  if(p==='checkFramebufferStatus')return 'FRAMEBUFFER_COMPLETE'
  if(p==='deleteBuffer'||p==='deleteVertexArray'||p==='deleteTexture')return
  if(p==='bufferData'){
    const name='buffer'+cmds.length+'.bin'
    write(dir+name,new Uint8Array(a[1].buffer,a[1].byteOffset,a[1].byteLength))
    a[1]=name
  }
  if(p==='bufferSubData'){
    const name='buffer'+cmds.length+'.bin'
    write(dir+name,new Uint8Array(a[2].buffer,a[2].byteOffset,a[2].byteLength))
    a[2]=name
  }
  if(p.startsWith('uniform')&&a[0]==null)throw Error('Missing uniform '+a)
  if(/uniform\dfv/.test(p))a[1]=Array.from(a[1])
  cmds.push([p,...a])
 }
 }
})
globalThis.location={search:process.env.CONTROLS||''}
globalThis.window={devicePixelRatio:1}
globalThis.document={body:{classList:{contains:()=>type==='clean'}}}
globalThis.Image=class{async decode(){}}
if(process.env.LOTS){
  const {lotStudy}=await import('./lot-proof.mjs')
  await lotStudy(gl,cmds,+width,time.split(',').map(Number))
  write(dir+'gl.json',JSON.stringify(cmds))
  process.exit(0)
}
const view=createView({getContext:()=>gl,clientWidth:+width,clientHeight:+width*.75})
await view.ready
view.resize()
async function prep(){
 while((roomList.at(-1)?.id??-1)<current+1){
  const prev=roomList.at(-1),id=prev?prev.id+1:Math.max(first-1,0)
  const r=build({compact:!process.env.RAW_MESH,trace:true,id,seed,choose:next(id),part:next.part(id),controls,entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0})
  r.phaseY=prev?(prev.phaseY+prev.depth)%12000:0
  if(id>=first)console.log(id,r.kind,r.custom?.focal?.scene??'',r.banks.length/4+' verts')
  view.upload(r);roomList.push(r)
 }
 await Promise.all(roomList.flatMap(r=>[r.mesh.paper?.ready,r.mesh.lotPage?.ready,r.mesh.tubePage?.ready]))
}
await prep()
let times=time.split(',').map(Number).sort((a,b)=>a-b)
// Hold an exact pose over successive fields to distinguish scan flicker,
// true camera motion and geometry aliases. The tape keeps running.
const freeze=Number(process.env.HOLD),slice=1001/60000
const samples=Number(process.env.FIELDS||1),stride=Number(process.env.STRIDE||1)
if(samples>1)times=Array.from({length:samples},(_,i)=>Number((times[0]+slice*i*stride).toFixed(6)))
if(samples>256)throw Error('Use up to 256 captures per run')
let fixed=null,preceding=null
if(!times.length||times.some(n=>n<0||!Number.isFinite(n)))throw Error("Supply elapsed seconds")
for(let f=1;times.length&&f<72*1500;f++){
 t=f/72
 const a=w.advance(1/72,roomList)
 if(a.id!==current){
   current=a.id
   while(roomList.length&&roomList[0].id<current-2)roomList.shift().mesh.free()
   await prep()
 }
 if(freeze&&!fixed&&t+.0001>=freeze)fixed=structuredClone(a)
 if(t+.0001>=times[0]){
   let p=0;for(let r of roomList){r.offset=p;p+=r.depth}
   const off=roomList.find(r=>r.id===current).offset
   for(let r of roomList)r.offset-=off
   if(process.env.UNCULLED)for(const r of roomList)delete r.mesh.runs
   // Interpolate the same continuous channels as the player. The
   // transport trails by one tick, so sample just ahead for exact bookmarks.
   const shot=samples>1?(fixed?{...fixed,t:times[0],turn:0,tilt:0,vx:0,vy:0,vz:0,bankRate:0,focalRate:0}:{...a,t:times[0]}):a
   if(samples>1&&!fixed&&preceding&&a.id===preceding.id&&a.lostTime===preceding.lostTime&&Math.abs(a.yaw-preceding.yaw)<.42){
     const u=Math.min(1,Math.max(0,(t-times[0])*72))
     for(const k of ['x','y','z','yaw','pitch','roll','zoom','exposure','focus','turn','tilt','blackout','vx','vy','vz','bankRate','focalRate'])
       shot[k]+=u*(preceding[k]-a[k])
     for(const k of ['touch','panicAge','pushTime','hatchTime','ringTime','screenTime','waterTime','encounter','underTime'])
       if(a[k]>=0&&preceding[k]>=0&&Math.abs(a[k]-preceding[k])<.025)shot[k]+=u*(preceding[k]-a[k])
   }
   view.render(pan||tilt?{...shot,yaw:shot.yaw+pan,pitch:Math.max(-1.19,Math.min(1.18,shot.pitch+tilt))}:shot,roomList)
   const frame=times.shift()
   console.log(frame,a.kind,a.action||'-',a.encounter.toFixed(2),a.y.toFixed(2))
   cmds.push(['shot',frame])
 }
 preceding=a
}
console.log(events.map(a=>a.join(' ')).join(', '))
write(dir+'gl.json',JSON.stringify(cmds))

