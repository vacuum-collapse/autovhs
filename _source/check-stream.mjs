// node check-stream.mjs
// Exercise the real queue and camera, with asynchronous mesh and paper
// delivery but no GPU. check-resources.mjs additionally builds every mesh.
import assert from 'node:assert/strict'
import {tapeStream,spareWorker} from './dist/stream.js'
import {monitorShot,exposureWindow,stageDepth} from './dist/exposure.js'
import {opening,entrances} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {readControls} from './dist/profile.js'
import {walker} from './dist/walker.js'
import {transport} from './dist/transport.js'
import {sectionSpec,joinSection} from './dist/cue.js'
import {reflectionPlan,reflectiveFloor} from './dist/varnish.js'
import {press} from './dist/press.js'
import {lightPlan} from './dist/fittings.js'

const high={deviceMemory:8,hardwareConcurrency:8}
assert(spareWorker(high))
for(const low of [{},{deviceMemory:4},{hardwareConcurrency:4},{maxTouchPoints:3},
  {connection:{saveData:true}},{userAgentData:{mobile:true}}]){
  if(Object.keys(low).length)assert(!spareWorker({...high,...low}))
  else assert(!spareWorker(low))
}

const camera=(id,y=.51,yaw=.01)=>({id,y,x:0,z:1.55,yaw,roll:.005,pitch:-.017,zoom:1,t:2})
const toy=(id,depth)=>({id,depth,kind:'room',entry:0,exit:0,width:14,props:[],emitters:[],custom:{}})
const ready=(stream,f)=>stream.exposed(f,640,480)
const defer=()=>{
  let done
  const page=new Promise(resolve=>{done=resolve})
  return {page,resolve:async()=>{done();await page}}
}
// Keep hidden images off the critical download path. A speculative page
// acquires exactly one reference, even if a real mesh arrives first.
{
  const original=globalThis.Image
  const requests=[]
  let made=0,dropped=0
  globalThis.Image=class{async decode(){requests.push(this.src)}}
  try{
    const gl=new Proxy({createTexture(){made++;return {}},deleteTexture(){dropped++}},{get:(t,k)=>t[k]??(()=>{})})
    const ink=press(gl,null,{})
    const maps=defer(),page=ink.acquire('concourse',maps.page)
    assert.equal(requests.length,0)
    const release=ink.warm('cinema'),poster=ink.acquire('cinema')
    release()
    await poster.ready
    assert.deepEqual(requests,['./print-cinema.webp'])
    assert.equal(dropped,0)
    poster.drop()
    await maps.resolve();await page.ready
    assert.equal(requests.length,2)
    page.drop()
    const pending=defer(),unused=ink.acquire('pool',pending.page)
    unused.drop();await pending.resolve();await unused.ready
    assert.equal(requests.length,2)
    assert.equal(ink.warm('offices'),undefined)
    assert.equal(made,2)
    assert.equal(dropped,2)
  }finally{
    if(original===undefined)delete globalThis.Image
    else globalThis.Image=original
  }
}

// A hidden painted landing may fade the current floor before the eye
// can see its mesh. The loaded floor must have the same finish.
for(const kind of ['mall','promenade','pool','house','classrooms','bathroom']){
  const room={id:1,kind,offset:-60,depth:60,custom:{above:true,low:12,high:48,raised:{z:2},centerY:30,bridge:14,upper:2,wet:[[0]]}}
  const loaded={...room,mesh:{waxed:reflectiveFloor(room,0),water:kind==='pool'}}
  for(const y of [.5,9,16.9,24.1])
    assert.deepEqual(reflectionPlan([room],y,1),reflectionPlan([loaded],y,1),kind+' floor changed')
}

function lab({first=10,pair=false,depth=60,plan,requestRoom,restored,focus,refuse,ink={}}={}){
  const issued=[],queue=[],workers=[],rooms=[],freed=new Set(),failures=[]
  let updates=0,live=0,peak=0,cooling=0
  function factory(){
    if(refuse&&workers.length===1)throw Error('refused')
    const worker={
      postMessage(spec){
        assert(!this.dead&&!queue.some(q=>q.worker===this))
        queue.push({worker:this,spec})
        issued.push(spec.id)
      },
      terminate(){this.dead=true}
    }
    workers.push(worker)
    return worker
  }
  const stream=tapeStream({rooms,first,requestRoom:requestRoom||(prev=>({id:prev?prev.id+1:Math.max(0,first-1)})),
    createWorker:factory,change:()=>{
      updates++
      if(!focus&&!plan&&rooms.some(r=>r.id===first))ready(stream,camera(first))
    },fail:e=>failures.push(e),pair,
    upload(data){
      live++;peak=Math.max(peak,live)
      data.mesh={free(){assert(!freed.has(data.id));freed.add(data.id);live--}}
      return ink[data.id]?.page
    }})
  stream.start(restored,focus,640,480)
  stream.warm(()=>()=>cooling++)
  function deliver(index=0,patch=()=>{}){
    const [{worker,spec}]=queue.splice(index,1)
    const make=plan||(s=>toy(s.id,depth))
    let prev
    for(const entry of spec.lead||[])prev=make(joinSection(entry,prev))
    const data=make(prev?joinSection(spec,prev):spec)
    if(spec.backlight)data.backlight=prev
    patch(data)
    worker.onmessage({data})
    assert.deepEqual(failures,[])
    assert(rooms.length<=5&&peak<=5)
    return data
  }
  const drain=()=>{while(queue.length)deliver()}
  return {rooms,workers,issued,queue,deliver,drain,stream,freed,get live(){return live},
    get peak(){return peak},get cooling(){return cooling},get updates(){return updates}}
}

// First the next section is missing, then its paint is slow. Neither
// may delay a shot behind the stage curtains or out over the water.
for(const [kind,depth,y] of [['ferry',73.2,56],['studio',68.4,42]]){
  const wait=defer(),t=lab({depth,ink:{11:wait}})
  const shot={...camera(10,y),kind},leaving={...shot,y:depth-2}
  t.deliver(0,room=>{room.kind=kind})
  if(kind==='ferry'){
    const back={...camera(10,14,Math.PI),kind}
    assert(!ready(t.stream,back),'the first passage is visible from the car deck')
  }
  assert(ready(t.stream,shot))
  assert(!ready(t.stream,leaving))
  t.drain()
  assert(ready(t.stream,shot))
  assert(!ready(t.stream,leaving))
  await wait.resolve()
  assert(ready(t.stream,leaving))
}

// A hidden print can be developing while the tape plays. A look back
// waits for the sheet and its mesh. A screen can require an unseen set.
{
  const rear=defer(),central=defer()
  const t=lab({ink:{9:rear,10:central}}),f=camera(10)
  assert.deepEqual(t.issued,[10])
  const opening=t.deliver()
  assert(!ready(t.stream,f))
  assert.equal(t.cooling,1)
  await central.resolve()
  assert(ready(t.stream,f))
  assert(!ready(t.stream,camera(10,1,Math.PI)))
  t.deliver()
  assert(ready(t.stream,f))
  assert(!ready(t.stream,camera(10,1,Math.PI)))
  await rear.resolve()
  assert(ready(t.stream,camera(10,1,Math.PI)))
  opening.props.push({type:'monitor',x:0,y:2})
  assert(!ready(t.stream,f))
  opening.custom.cctv={x:1}
  assert(ready(t.stream,f))
  delete opening.custom.cctv
  t.drain()
  assert.equal(monitorShot(f,t.rooms).feed.id,11)
  assert(ready(t.stream,f))
  assert.equal(t.live,4)
}

{
  const t=lab({first:0,pair:true,depth:25})
  assert.deepEqual(t.issued,[0,1])
  t.deliver(1)
  assert(!ready(t.stream,camera(0)))
  assert.deepEqual(t.rooms,[])
  assert(t.workers[1].dead)
  const lobby=t.deliver(0)
  lobby.props.push({type:'monitor',x:0,y:2})
  assert(ready(t.stream,camera(0)))
  assert.equal(monitorShot(camera(0),t.rooms).feed.id,1)
  assert.equal(monitorShot({...camera(0),t:23},t.rooms),undefined)
  t.drain()
  assert.deepEqual(t.rooms.map(r=>r.phaseY),[0,25,50])
}
for(const refuse of [true,false]){
  const t=lab({pair:true,depth:28,refuse})
  if(!refuse){
    const task=t.queue.pop()
    task.worker.onerror({preventDefault(){}})
    assert(task.worker.dead)
  }
  t.deliver()
  assert(!ready(t.stream,camera(10)))
  t.drain()
  assert(ready(t.stream,camera(10)))
  assert.equal(t.live,4)
}

{
  const f=camera(41,23,Math.PI),window=[39,40,41,42,43].map(id=>({spec:{id},room:toy(id,33)}))
  for(const s of window){s.room.phaseY=(11985+(s.spec.id-39)*33)%12000;s.room.custom.silent=true}
  const t=lab({depth:33,pair:true,restored:window,focus:f})
  assert.deepEqual(t.issued,[41,40])
  t.deliver(1);t.deliver()
  assert(ready(t.stream,f))
  t.drain()
  t.rooms.forEach((r,i)=>{
    assert.equal(r,window[i].room)
    assert(r.custom.silent)
    assert.equal(r.offset,(i-2)*33)
    assert.equal(r.phaseY,(11985+i*33)%12000)
  })
  t.stream.move(42);t.drain()
  assert.deepEqual([...t.freed],[39])
  assert.equal(t.rooms.at(-1).phaseY,150)
}

// Compare the full shutter at 4 m/s with a builder that intermittently
// takes longer than the approach. Hold the tape instead of drawing a gap.
let holds=0,passes=0,arrivals=0
{
  const t=lab({depth:24,pair:true})
  const f=camera(10)
  t.deliver();t.deliver()
  let delay=0,held=0
  for(let n=0;n<8700;n++){
    if(t.queue.length&&delay--<=0){
      t.deliver()
      arrivals++
      delay=arrivals%5===3?136:11
    }
    const loaded=ready(t.stream,f)
    if(!loaded){
      holds++;held++
      assert(held<150&&t.queue.length)
      continue
    }
    held=0;passes++
    const {near,facing,inShot}=exposureWindow(f,640,480,t.rooms)
    for(const r of t.rooms)if(near(r)&&facing(r)&&inShot(r))assert(r.mesh)
    const tail=t.rooms.at(-1)
    assert(tail.id===f.id+2||tail.offset+tail.depth>f.y+stageDepth)
    f.y+=.4
    if(f.y>=24){f.id++;f.y-=24;t.stream.move(f.id)}
    f.yaw=Math.sin(n*.091)*Math.PI
    f.t+=.1
  }
  t.drain()
  assert(holds>0&&passes>4200&&arrivals>90)
  assert.equal(t.live,5)
  assert.equal(t.live+t.freed.size,new Set(t.issued).size)
}

// Test the directional slab rejection against the actual corner rays,
// including pitch, camera roll, a portrait crop and an extreme wide crop.
let clipped=0
for(let n=0;n<1500;n++){
  const w=[390,640,1365,3840][n%4],h=[844,480,768,1024][n%4]
  const f={...camera(4,1,n*.173),pitch:Math.sin(n*.27)*1.17,roll:Math.sin(n*.157)*.89,zoom:1+n%8*.121}
  const look=exposureWindow(f,w,h),fl=f.zoom/Math.min(.99,Math.max(.567,.645*h/w))
  for(const sign of [-1,1]){
    const r={id:f.id+sign,offset:sign<0?-24:24,depth:24}
    if(look.inShot(r))continue
    clipped++
    for(const i of [-1,1])for(const j of [-1,1]){
      const a=i*(w+2)/(fl*h),b=j*(h+2)/(fl*h)
      const right=a*Math.cos(f.roll)-b*Math.sin(f.roll)
      const up=a*Math.sin(f.roll)+b*Math.cos(f.roll)
      const horizontal=Math.cos(f.pitch)-up*Math.sin(f.pitch)
      const dy=Math.cos(f.yaw)*horizontal-Math.sin(f.yaw)*right
      assert(sign*dy<0)
    }
  }
}
assert(clipped>100)

// A long-awaited rear room behind an opaque wall used to stop a live
// walk in the very first turn. Keep its lighting throughout. A manual
// look back through the open entrance still has to wait for its walls.
for(const [start,seed,seconds] of [['school',69,5],['house',584,5],['salon',11,12]]){
  const {first,choose}=opening(new URLSearchParams({seed,start}),{})
  const controls={panic:0},next=itinerary(seed,first,choose,controls)
  const paper=defer(),back=first-1
  const t=lab({first,requestRoom:prev=>sectionSpec(prev,first,next,seed,controls),
    plan:s=>lightPlan(s).room,ink:{[back]:paper}})
  t.drain()
  const passage=t.rooms[0]
  assert.equal(passage.kind,'concourse')
  const w=walker(seed,()=>{},first)
  let clipped=0
  for(let i=0;i<seconds*72;i++){
    const f=w.advance(1/72,t.rooms)
    const {study,near,facing,inShot}=exposureWindow(f,640,480,t.rooms)
    if(near(passage)&&facing(passage)&&!study?.eligible(passage)&&!inShot(passage))clipped++
    assert(ready(t.stream,f),'false loading stop at the '+start+' entrance at '+f.t)
  }
  assert(clipped>10)
  const reverse={...camera(first,1.35,Math.PI),kind:start,x:passage.exit}
  assert(!ready(t.stream,reverse))
  await paper.resolve()
  assert(ready(t.stream,reverse))
}

// Count opening meshes on the real itinerary. The old serial gate held
// every direct opening for the preceding, current and following meshes.
let direct=0,old=0,ordered=0,early=0,duals=0,cold=0
for(const [index,start] of entrances.entries()){
  const seed=2592,q=new URLSearchParams({seed,start})
  const {first,choose}=opening(q,{})
  const controls=readControls(q),next=itinerary(seed,first,choose,controls)
  const requestRoom=prev=>sectionSpec(prev,first,next,seed,controls)
  const canonical=itinerary(seed,first,choose,controls)
  const reference=[]
  for(let id=Math.max(first-1,0);id<=first+2;id++){
    const prev=reference.at(-1),spec=sectionSpec(prev,first,canonical,seed,controls)
    const {room}=lightPlan(spec)
    room.phaseY=prev?(prev.phaseY+prev.depth)%12000:0
    reference.push(room)
  }
  const tape=()=>transport(walker(seed,()=>{},first))
  const f=tape()(.016,reference).latest
  const pair=index%2===0
  const t=lab({first,pair,requestRoom,plan:s=>lightPlan(s).room})
  if(pair){t.deliver(1);duals++}
  t.deliver()
  const g=tape()(.016,t.rooms).latest
  for(const field of ['x','y','z','yaw','roll','pitch','zoom','exposure','encounter','kind','id','t'])
    assert.equal(f[field],g[field],start+' first '+field)
  t.drain()
  assert(ready(t.stream,g))
  assert.equal(t.rooms.length,reference.length)
  const {near,facing,inShot}=exposureWindow(g,640,480,t.rooms),feed=monitorShot(g,t.rooms)?.feed
  for(const [i,r] of t.rooms.entries()){
    if(r===feed||near(r)&&facing(r)&&inShot(r))ordered++
    for(const field of ['entry','exit','depth','phaseY','chairCount','kind','id'])
      assert.equal(r[field],reference[i][field],start+' '+field)
    assert.deepEqual(r.emitters,reference[i].emitters)
  }
  const needed=t.rooms.filter(r=>r===feed||near(r)&&facing(r)&&inShot(r)).length
  assert(needed>0)
  // Run a phone build too, including the case where the future plan
  // hasn't arrived and only the opening and its lamp spill are known.
  const route=itinerary(seed,first,choose,controls)
  const mobile=lab({first,requestRoom:prev=>sectionSpec(prev,first,route,seed,controls),
    plan:s=>structuredClone(reference.find(r=>r.id===s.id))})
  let count=0
  do{mobile.deliver();count++}while(!ready(mobile.stream,g))
  assert(count>=needed&&count<=3,start+' visible opening '+count+'/'+needed)
  cold+=count
  if(needed===1)direct++
  if(needed<(first?3:2))early++
  old+=first?3:2
}
assert(direct>=10&&early>=entrances.length*.8)
assert(ordered<=old*.68)
assert(cold<=old*.69)
console.log({openings:entrances.length,direct,early,duals,old,ordered,cold,clipped,holds,passes,arrivals})
