// node check-promenade.mjs  |  ALL_MESH=1 node check-promenade.mjs
// Test the graph first. Then test complete builds with a moving camera,
// an actual body envelope on the tread mesh and sightlines into each cue.
import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {build} from './dist/build.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {profileKeys} from './dist/profile.js'
import {walker} from './test-choreography.mjs'
import {decisions} from './dist/decisions.js'
import {walkingLine} from './dist/footpath.js'
import {rays,dot} from './mesh-rays.mjs'
import {promenadeHeight,across,promenadeExtent,promenadeTimes,
  shuttersMotion,busMotion,landingMotion,townClockMotion} from './dist/promenade.js'
import {placeDebris} from './dist/debris.js'
import {silverPlan} from './dist/silver.js'
import {modelScale} from './dist/promenade-fittings.js'
import {precinctPalette} from './dist/mall-light.js'
import {promenadePalette} from './dist/promenade-scene.js'
import {diagramPoint,tenantName,guideUnits} from './dist/promenade-kits.js'

const {abs,min,max,hypot,sin,cos,floor,round,PI}=Math
const counts={plans:0,walks:0,runs:0,skipped:0,frames:0,probes:0,shots:0,rides:0,slides:0,mirrors:0,models:0,counters:0,stores:0,objects:0,layers:0,trips:0,peak:0}
const sizes={depth:new Set(),roofs:new Set(),patterns:new Set(),courts:new Set(),decks:new Set(),
  streets:new Set(),routes:new Set(),events:new Set(),crossings:new Set(),shops:new Set()}
const errors=[]
const check=(condition,...why)=>{if(!condition)errors.push(why)}
const pack=(n,v={},keep=false)=>{
  if(n==null)return v
  const p=Object.fromEntries(profileKeys.map(k=>[k,n]))
  if(!keep)p.drift=1
  return {...p,...v}
}
function select(seed,controls={},entry){
  const {first,choose}=opening(new URLSearchParams({seed,start:'promenade'}),{})
  assert.equal(choose,'promenade')
  const order=itinerary(seed,first,choose,controls)
  const prev=plan({id:first-1,seed,choose:order(first-1),part:order.part(first-1)})
  const args={id:first,seed,entry:entry??prev.exit,choose:order(first),part:order.part(first),controls}
  const room=plan(args),next=plan({id:first+1,seed,entry:room.exit,choose:'gallery'})
  assert.equal(room.kind,'promenade')
  assert.equal(room.entry,room.exit)
  const [width,depth]=promenadeExtent(room.profile)
  assert.equal(width,room.width)
  assert.equal(depth,room.depth)
  assert.ok(abs(round(depth/1.2)*1.2-depth)<1e-6)
  return {args,room,prev,next}
}
function graph(room){
  const c=room.custom,{vertices,edges}=c.graph
  assert.ok(c.courts.length===2&&c.arcs.length===2*c.streets.length)
  assert.ok(c.walkMargin>.59&&c.walkMargin<1)
  const seen=new Set([0])
  for(let i=0;i<edges.length;i++){
    for(const {from,to} of edges){
      if(seen.has(from))seen.add(to)
      if(seen.has(to))seen.add(from)
    }
  }
  assert.equal(seen.size,vertices.length)
  // Traverse each marked edge from the current node. Spur returns use
  // the same edge in reverse. No tour is allowed to jump to a new lane.
  let current=c.courts[0].vertex
  for(const id of c.route){
    const e=edges[id]
    assert.ok(e&&(e.from===current||e.to===current))
    current=e.to===current?e.from:e.to
  }
  assert.equal(current,c.courts[1].vertex)
  if(c.transverse)assert.ok(c.cross&&!c.raised&&c.route.includes(c.cross.edge))
  if(c.cross)for(const a of c.streets)assert.ok(!a.event||a.wall===a.k)
  sizes.depth.add(room.depth)
  sizes.decks.add(c.above)
  sizes.streets.add(c.streets.length)
  sizes.crossings.add(c.transverse?'taken':c.cross?.under?'bridge':c.cross?'side':'none')
  sizes.routes.add(c.stops.map(q=>q.type).join('/'))
  const scored=decisions(room,()=>{},false).marks
  assert.equal(scored.length,c.stops.length)
  assert.ok(c.stops.length>=2&&c.stops.length<=5)
  let last=0
  for(const [i,q] of c.stops.entries()){
    assert.equal(q.mark,96*i)
    assert.ok(promenadeTimes[q.type]&&scored[i]-last>2.64)
    assert.ok(q.echo.every(Number.isFinite))
    last=scored[i]
    sizes.events.add(q.type)
  }
  for(const t of c.courts){
    assert.ok(t.n>=8&&t.n<=14)
    assert.ok(t.roof>=0&&t.roof<=3&&t.sky<=t.r-.812&&t.gallery>2.739)
    assert.ok(t.r>6&&t.r<13.2&&t.width>4.5)
    assert.ok(t.deck<t.cap-2.42||!t.mezz)
    assert.ok(t.ports.every(p=>Number.isFinite(p.w)&&p.w>4.1))
    sizes.courts.add(t.n)
    sizes.roofs.add(t.roof)
    sizes.patterns.add(t.pattern)
  }
  const units=guideUnits(c)
  assert.equal(units.length,c.stores.length+c.stops.filter(s=>['landingDoors','halfDay'].includes(s.type)).length)
  for(const [i,q] of units.entries()){
    assert.equal(i,q.i)
    assert.ok(tenantName(q)?.length>3)
    const [u,v]=diagramPoint(c,q.x,q.y)
    assert.ok(u>-.641&&u<-.011&&v>.761&&v<1.891)
    if(!q.label)sizes.shops.add(tenantName(q))
    counts.stores++
  }
  if(c.cross?.counter)counts.counters++
  for(const w of c.sights){
    if(w.type!=='model')continue
    counts.models++
    const span=w.w-.545,depth=1.514,scale=modelScale(c,span,depth)
    assert.ok(scale>0&&scale<=.0396)
    for(const {x,y} of c.graph.vertices){
      assert.ok(abs(x-c.centerX)*scale<=depth*.331+.001)
      assert.ok(abs(y-(c.north+c.south)*.5)*scale<span/2-.021)
    }
  }
  for(const q of c.arcs){
    let prev=q.points[0]
    for(const t of q.points.slice(1)){
      assert.ok(t.y>prev.y&&t.s>prev.s)
      const curve=.5*q.w*abs(t.a-prev.a)/(t.s-prev.s)
      assert.ok(curve<.999,'folded inside kerb')
      for(const k of [-1,1]){
        const [u,v]=across(prev,k*q.w/2),[x,y]=across(t,k*q.w/2)
        assert.ok((x-u)*sin(t.a)+(y-v)*cos(t.a)>.001)
      }
      if(q.rise)assert.ok(q.tread>.297&&abs(t.z-prev.z)<.173)
      prev=t
    }
  }
  if(counts.plans%8===0){
    const line=walkingLine(room,scored)||at
    let h=0
    for(let s=.38;s<room.length-.17;s+=.129){
      const [x,y]=line(room,s)
      const current=promenadeHeight(room,x,y,s)
      assert.ok(abs(current-h)<.129&&abs(x)<room.width)
      h=current
    }
  }
  counts.plans++
}

// Avoid repeatedly casting against every distant unit. Bin triangle
// footprints by square metre, discard vertical faces and evaluate the
// nearest obstruction from 1.94 m. Test the deck as well as solid ground.
function floorSamples({v,i,opaque}){
  const grid=new Map()
  for(let j=0;j<opaque;j+=3){
    const a=12*i[j],b=12*i[j+1],c=12*i[j+2]
    const x=v[a],y=v[a+1],z=v[a+2]
    const u=v[b]-x,w=v[b+1]-y,r=v[c]-x,s=v[c+1]-y
    const det=u*s-w*r
    if(abs(det)<1e-9)continue
    const t=[x,y,z,s/det,-r/det,-w/det,u/det,v[b+2]-z,v[c+2]-z,v[a+6]]
    for(let X=floor(x+min(0,u,r));X<=x+max(0,u,r);X++){
      for(let Y=floor(y+min(0,w,s));Y<=y+max(0,w,s);Y++){
        const key=X+128*Y
        if(!grid.has(key))grid.set(key,[])
        grid.get(key).push(t)
      }
    }
  }
  return (x,y,h)=>{
    let hit=-Infinity,m
    const cell=grid.get(floor(x)+128*floor(y))
    if(cell)for(const t of cell){
      const dx=x-t[0],dy=y-t[1]
      const a=dx*t[3]+dy*t[4],b=dx*t[5]+dy*t[6]
      if(a< -1e-7||b< -1e-7||a+b>1.0000001)continue
      const z=t[2]+a*t[7]+b*t[8]-h
      if(z<1.941&&z>hit){hit=z;m=t[9]}
    }
    return {z:hit,m}
  }
}

function axes({x,y,z,roll,yaw,pitch,zoom}){
  const a=sin(yaw),b=cos(yaw),s=sin(pitch),t=cos(pitch),q=sin(roll),r=cos(roll)
  return {eye:[x,y,z],forward:[a*t,b*t,s],right:[b*r-a*s*q,-a*r-b*s*q,t*q],
    up:[-a*s*r-b*q,-b*s*r+a*q,t*r],lx:.75*zoom/.567,ly:zoom/.567}
}
function frame({eye,forward,right,up,lx,ly},p){
  const ray=eye.map((v,i)=>p[i]-v)
  const depth=dot(forward,ray)
  return depth>0?max(abs(dot(right,ray))*lx,abs(dot(up,ray))*ly)/depth:Infinity
}
function durationTests(){
  for(const m of [busMotion,landingMotion,shuttersMotion,townClockMotion]){
    assert.ok(abs(m(-2))<.00001&&abs(m(8))<.00001)
  }
  for(let j=0;j<620;j++){
    const a=j*.01
    assert.ok(abs(busMotion(a))<=.04501)
    assert.ok(landingMotion(a)>=0&&landingMotion(a)<=.79501)
    assert.ok(shuttersMotion(a)>=0&&shuttersMotion(a)<=.381)
  }
  assert.equal(landingMotion(3.12),.795)
  assert.equal(shuttersMotion(2.64),.38)
  assert.ok(townClockMotion(2.23)<-1.6)
  assert.equal(townClockMotion(5.04),0)
}
function movement(room){
  const c=room.custom,ride=c.courts.find(t=>t.feature==='lastBus')
  const lift=c.stops.find(q=>q.type==='landingDoors')
  const {v}=room
  let moving=0,labels=0,doors=0,trips=0
  const scene=c.sights.find(q=>q.type==='model')
  for(let i=0;i<v.length;i+=12){
    const m=v[i+6],u=v[i+7],w=v[i+8]
    if(m===683||m===684||m===688||m===699){
      const label=m===688||m===699
      const code=label?floor((w+40)/80):floor((w+1.5)/4)
      assert.equal(code*96,ride.mark)
      const a=PI*(label?(floor(w)-80*code)/32:w-code*4)
      const depth=(v[i]-ride.x)*sin(a)+(v[i+1]-ride.y)*cos(a)
      const back=label?floor(u)*.01:u-(u>1?2:0)
      assert.ok(abs(depth-back)<(label?.00501:.00001))
      if(label)labels++
      for(const s of [-1,1]){
        const r=s*.045,h=v[i+2]-.368
        const base=v[i+2]+sin(.718*r)*depth+(cos(.718*r)-1)*h+.524*r
        assert.ok(base>.181&&base<1.78)
      }
      moving++
    }
    if(m===695){
      const turn=floor((u+4)/8)
      const dx=cos(turn/256),dy=-sin(turn/256)
      const offset=(v[i]-scene.x)*dx+(v[i+1]-scene.y)*dy
      assert.ok(abs(u-turn*8-offset)<.00063)
      assert.ok(abs(w)>.329&&abs(w)<3)
      assert.ok(abs(offset)<scene.w/2-.246)
      assert.ok(abs(offset+w)<scene.w/2-.246)
      trips++
    }
    if(m===685){
      const code=floor((w+2)/4)
      assert.equal(code*96,lift.mark)
      assert.ok(abs(hypot(u,w-code*4)-1)<1e-5)
      doors++
    }
  }
  if(ride)assert.ok(moving>1900&&labels>150)
  if(lift)assert.ok(doors>190&&c.mirrors.filter(q=>q.coating==='silver').length===1)
  if(scene&&ride&&room.profile.weirdness>=.08)assert.ok(trips>80)
  counts.trips+=trips
  counts.rides+=moving
  counts.slides+=doors
}

function settlement(n){
  // The actual solver supplies rotating contact hulls as well as props.
  // Check every fallen item against the walking body's swept envelope.
  const dirty=pack(1,{cleanliness:0,age:.84,zoom:.44})
  for(let i=0;i<n;i++){
    const seed=4147+i*73883
    const {room}=select(seed,dirty,i%2?7.2:-6.3)
    const line=walkingLine(room,decisions(room,()=>{},false).marks)||at
    const sample=[]
    for(let s=.38;s<room.length-.17;s+=.246)sample.push(line(room,s))
    const left=placeDebris(room,(stack,q)=>{
      for(const b of stack){
        assert.ok(b.bearing.length>=3&&b.Z<=q.height+.0001)
        for(const [x,y] of sample){
          const dx=max(0,x-b.X,b.x-x),dy=max(0,y-b.Y,b.y-y)
          if(dx<.32&&dy<.32)assert.ok(hypot(dx,dy)>.319)
        }
      }
    })
    counts.objects+=left.objects
    counts.layers+=left.stories
    if(i===1)assert.deepEqual(placeDebris(room),left)
    const clean=select(seed,{...dirty,cleanliness:1}).room
    assert.ok(!clean.custom.debris?.length)
    assert.equal(placeDebris(clean).objects,0)
  }
  assert.ok(counts.objects>n*9)
}

function paintOrders(){
  for(const seed of [13,51,96,2592]){
    const plain=select(seed).room,stock=precinctPalette(plain)
    assert.deepEqual(promenadePalette(plain),stock)
    for(const hue of ['blue','plum','green','gold']){
      const order=select(seed,{hue,colour:.819}).room
      assert.deepEqual(order.custom.graph,plain.custom.graph)
      assert.deepEqual(order.custom.stops,plain.custom.stops)
      const palette=promenadePalette(order)
      for(const field of ['wall','paint','floor','slate']){
        assert.notDeepEqual(palette[field],stock[field])
        assert.ok(palette[field].every(v=>v>0&&v<1))
      }
      for(const key of ['brass','zinc','paper','ivory','ink','opal']){
        assert.deepEqual(palette[key],stock[key])
      }
      const none=select(seed,{hue,colour:0}).room
      assert.deepEqual(promenadePalette(none),stock)
    }
  }
}

function planTests(n){
  for(let i=0;i<n;i++){
    const seed=Math.imul(564671,i+19)>>>0
    const {room}=select(seed,pack([0,null,1][i%3]),i%2?8.2:-8.2)
    try{graph(room)}catch(e){console.error({i,seed});throw e}
  }
  for(const [name,count] of Object.entries({depth:7,roofs:4,patterns:4,courts:4,decks:2,streets:2,
    routes:min(44,floor(n*.34)),events:6,crossings:4,shops:19})){
    assert.ok(sizes[name].size>=count,name+' '+sizes[name].size)
  }
}
function focalPoints(c){
  const anchors=[]
  const point=(x,y,a)=>(u,v,z)=>[x+cos(a)*u+sin(a)*v,y-sin(a)*u+cos(a)*v,z]
  const fix=(q)=>{
    for(const v of c.courts)for(const p of v.ports)if(p.mark===q.mark)return point(p.x,p.y,p.a)
    for(const p of c.spurs)if(p.mark===q.mark)return point(p.x,p.y,p.a)
    if(c.cross?.mark===q.mark)return point(c.cross.x,c.high,0)
    for(const a of c.streets)if(a.mark===q.mark)return point(a.x+a.wall*a.w/2,a.y,a.wall*PI/2)
  }
  for(const q of c.stops){
    const t=c.courts.find(t=>t.mark===q.mark),type=q.type
    const f=t?point(t.x,t.y,type==='lastBus'?round(t.facing*32/PI)*PI/32:t.facing):fix(q)
    const add=(a,p,materials,ignore)=>anchors.push({t:a+q.mark,type,p,materials,ignore})
    if(type==='halfDay'){
      for(const k of [-1,1])add(2.626,f(.085*k,.448,.021),[698,331],686)
    }else if(type==='landingDoors'){
      add(1.347,f(0,-.015,2.744),[20,696,689,21])
      add(3.253,f(0,2.11,1.482),[330,333],685)
    }else if(type==='directory'){
      const to=(a,b)=>{
        const [u,v]=diagramPoint(c,b.x,b.y)
        add(a,f(u,-.142,v),[692])
      }
      to(1.284,t)
      to(2.813,q.exchange?c.courts[+!t.north]:t)
    }else if(type==='townClock'){
      add(1.79,f(0,.01,t.clock),[20,687,330])
      add(3.577,f(0,.01,t.clock),[20,687,330])
    }else if(type==='lastBus'){
      add(.589,f(.021,-.557,1.209),[683,684,699])
      add(2.393,f(0,-.626,.59),[683,684])
      add(3.576,f(-.034,-.327,.779),[683,684])
    }else if(q.counter){
      const f=c.cross.counter
      add(1.876,point(f.x,f.y,f.a)(0,.202,2.214),[321,330,129])
    }else if(q.civic){
      add(1.847,[q.atX,q.atY,5.463],[322,330])
    }else{
      add(1.876,[q.atX,q.atY,q.z+.716],null)
    }
  }
  return anchors
}

function play(seed,controls,entry,mildOnly=false,running=false){
  // Distinguish framing every landmark from deliberately running past it.
  controls={...controls,panic:running?1:0,runAt:running?.15:undefined}
  const {args,room:raw,prev,next}=select(seed,controls,entry)
  const room=build(args),c=room.custom
  assert.deepEqual(c,raw.custom)
  assert.ok(room.v.every(Number.isFinite)&&room.i.every(i=>i<room.v.length/12))
  counts.peak=max(counts.peak,room.v.length/12)
  if(process.env.PROFILE)console.log(seed,room.v.length/12,c.stores.length,c.ornaments.length,c.sights.length,room.salvage?.objects||0)
  const level=floorSamples(room),cast=rays(room)
  movement(room)
  const expected=c.stops.map(q=>q.type)
  for(const mild of mildOnly?[true]:[false,true]){
    globalThis.matchMedia=()=>({matches:mild})
    const heard=[],seen=new Set(),stills=focalPoints(c)
    const walk=walker(seed,(key,q)=>{if(key==='route')heard.push(q.kind)},room.id)
    let last,reached=false,progress=0,fast=0
    const hz=mild?37:72
    for(let i=0;i<190*hz;i++){
      const p=walk.advance(1/hz,[prev,room,next])
      if(p.id!==room.id){reached=true;break}
      const {x,y,z,t,action,encounter}=p
      if(last){
        const d=hypot(x-last.x,y-last.y,z-last.z)
        progress+=d
        check(d<.193,seed,t,'discontinuity',d)
      }
      last=p
      counts.frames++
      if(progress>.241&&y>.38&&y<room.depth-.38){
        progress=0
        for(const [u,v] of [[x,y],[x-.273,y],[x+.273,y],[x,y-.283],[x,y+.283]]){
          const h=promenadeHeight(room,u,v)
          const hit=level(u,v,h)
          check(hit.z>-.142&&hit.z<.132,seed,t,'body',u,v,h,hit)
          counts.probes++
        }
      }
      if(running){
        if(p.panicAge>.5&&p.panicAge<46){
          if(p.speed>2.65)fast++
          check(!expected.includes(action),seed,t,'stopped to inspect during flight',action)
        }
        continue
      }
      if(!expected.includes(action)||p.speed>.031)continue
      seen.add(action)
      while(stills.length&&stills[0].t<=encounter){
        const q=stills.shift(),camera=axes(p),cover=frame(camera,q.p)
        const msg=seed+' at '+t.toFixed(2)+' '+q.type+' @ '+encounter.toFixed(2)+(mild?' mild':'')
        check(q.type===action&&encounter-q.t<.051,msg,'missed shot',action,q.t)
        check(cover<.958,msg,'coverage',cover,q.p)
        if(q.ignore===685){
          const mirror=silverPlan([{...room,offset:0}],camera)
          check(mirror?.pane[3]===4&&mirror.surface[3]>.674,msg,'lift mirror',mirror?.surface)
          counts.mirrors++
        }
        if(q.materials){
          const hit=cast([x,y,z],q.p,q.ignore)
          check(q.materials.includes(hit?.m),msg,'ray',q.materials,q.p,hit)
        }
        counts.shots++
      }
    }
    assert.ok(reached)
    if(running){
      assert.ok(fast>hz*3)
      assert.ok(heard.length<expected.length)
      assert.deepEqual(heard,expected.filter(type=>heard.includes(type)))
      counts.runs++
      counts.skipped+=expected.length-heard.length
      continue
    }
    assert.equal(stills.length,0)
    assert.deepEqual(heard,expected)
    assert.deepEqual([...seen],expected)
    counts.walks++
  }
}
durationTests()
paintOrders()
planTests(Number(process.env.PLANS||(process.env.QUICK?60:180)))
if(!process.env.PLANS_ONLY){
  settlement(process.env.QUICK?2:process.env.ALL_MESH?40:5)
  play(2592,{zoom:1})
  play(13,{zoom:1})
  play(12,{zoom:1})
  play(51,{zoom:1})
  if(!process.env.QUICK){
    play(96,{zoom:0})
    play(3,pack(0,{material:'wood'}),-8.2)
    play(21,pack(1,{material:'yellow'}),8.2)
    play(21,pack(1,{material:'yellow'}),8.2,false,true)
    play(51,{drift:1},0,false,true)
  }
  if(process.env.ALL_MESH){
    for(let i=0;i<16;i++){
      const t=[0,1,null,1][i%4]
      const material=['tile','paint','wood','auto'][i%4]
      play((Math.imul(i+71,64133)>>>0),pack(t,{material}),i%2?-8.2:8.2,true)
    }
  }
}
console.log(counts,Object.fromEntries(Object.entries(sizes).map(([k,v])=>[k,v.size])))
if(errors.length){console.log(errors.slice(0,45));throw Error(errors.length+' failures')}
