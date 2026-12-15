// node check-municipal.mjs [seed ...]
// The encounter keeps the same receipt number on a physical paper path,
// a second slip at the window, and both faces of the suspended display.
import assert from 'node:assert/strict'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {at,plan} from './dist/plan.js'
import {build} from './dist/build.js'
import {walker} from './test-choreography.mjs'
import {fullLens} from './test-telephoto.mjs'
import {rays} from './mesh-rays.mjs'
import {printUV} from './dist/printing.js'

const options=[
  {cleanliness:1,wear:0,density:0,clutter:0,complexity:0,lighting:1,ornament:0,weirdness:0,zoom:0},
  {cleanliness:0,wear:1,density:1,clutter:1,complexity:1,lighting:0,ornament:1,weirdness:1}
]
const seeds=process.argv.length>2?process.argv.slice(2).map(Number):[2592,3,4,13,11,31,130,10]
let routes=0,frames=0,checks=0,peak=0,seats=0,layouts=0,minimum=Infinity,visits=0
const sweep=[
  {material:'tile',weirdness:1,cleanliness:0,wear:1,age:1,clutter:1,disorder:1,complexity:1,ornament:1,density:1},
  {material:'yellow',weirdness:0,cleanliness:1,wear:0,age:0,clutter:0,disorder:0,complexity:0,ornament:0,density:0},
  {material:'wood',weirdness:.9,complexity:.069,density:1,wear:0,cleanliness:0,age:.14,ornament:.089},
  {material:'paint',weirdness:.87,density:.03,complexity:.93,clutter:.98,ornament:.86},
  {weirdness:1,density:1,complexity:1},
  {}
]
const star=new Set(),turn=new Set(),families=new Set(),stories=new Set()
const near=(x,y,note)=>assert.ok(Math.abs(x-y)<1e-6,note||x+' vs '+y)
const itineraryFor=c=>c.trace?.visit?['ticket','call','counterpart','recheck']:['ticket','call','recheck']

function route(seed,controls,mesh){
  const {first,choose}=opening(new URLSearchParams({seed,start:'municipal'}),{})
  const next=itinerary(seed,first,choose,controls)
  const before=plan({id:first-1,seed})
  const spec={seed,id:first,choose:next(first),part:next.part(first),entry:before.exit,last:before.kind,controls}
  const hall=(mesh?build:plan)(spec)
  const after=plan({seed,id:first+1,choose:next(first+1),part:next.part(first+1),entry:hall.exit,last:hall.kind,controls})
  assert.equal(hall.kind,'municipal')
  assert.deepEqual(hall.custom,plan(spec).custom,'same seed must reproduce hall and slip')
  const {bays,sign,number,stops,selected}=hall.custom
  layouts++
  if(hall.custom.trace?.visit)visits++
  star.add(bays.length)
  turn.add(sign)
  assert.ok([6,8,10].includes(bays.length))
  assert.equal(bays.filter(b=>b.portal).length,2)
  assert.equal(bays.find(b=>b.main).station,selected)
  assert.ok(Number.isInteger(number)&&number>10&&number<100)
  const c=hall.custom
  families.add(c.lineage)
  stories.add(c.service?.reverse&&c.service.kind==='tube'?'return':c.anomaly)
  assert.deepEqual(stops.map(q=>q.type),itineraryFor(c))
  near(bays.reduce((sum,b)=>sum+b.arc,0),Math.PI)
  near(bays[0].angle,0)
  near(bays[bays.length/2].angle,Math.PI)
  for(const [k,b] of bays.entries()){
    const n=bays[(k+1)%bays.length]
    near(b.angle+b.arc,n.angle-n.arc+(n.k?0:Math.PI*2))
    near(Math.hypot(b.inner,b.start),c.notch)
    assert.ok(b.counter>b.start+(b.portal||!c.family?1.24:2.56)&&b.outer>1.91,seed+' short arm '+JSON.stringify([b.start,b.counter,b.outer]))
    assert.ok(!b.feature||!b.main&&!b.portal)
    if(b.primary)assert.equal(c.trace.station,b.station)
  }
  assert.equal(!!c.trace,bays.some(b=>b.primary))
  assert.ok(c.reverseStation===selected||c.trace?.visit&&c.reverseStation===c.trace.station)
  if(c.reverseClock)assert.ok(c.clock&&(c.trace?.visit||c.service?.reverse))
  assert.equal(!!c.service,c.anomaly!=='copy')
  if(c.service){
    const d=c.service
    assert.ok(Number.isFinite(d.x+d.y+d.z+d.source.z))
    assert.ok(Math.hypot(d.x-stops[1].x,d.y-stops[1].y)<1.86)
  }
  if(c.trace?.visit)assert.ok((c.service||c.trace.kind==='ledger')&&c.trace.kind)
  if(controls.weirdness===0)assert.equal(c.anomaly,'copy')
  // Conservative plan clearances are checked independently of the AABB
  // approximations used by the lighting worker.
  for(let s=0;s<hall.length;s+=.089){
    const [x,y]=at(hall,s),c=hall.custom
    const radius=Math.hypot(x-c.centerX,y-c.centerY)
    const machine=Math.hypot(x-c.dispenser.x,y-c.dispenser.y)
    assert.ok(machine>.691,'dispenser in path '+seed)
    if(radius<c.notch-.54)continue
    let clearance=-Infinity
    for(const bay of bays){
      const U=x-c.centerX,V=y-c.centerY,cs=Math.cos(bay.angle),sn=Math.sin(bay.angle)
      const u=U*cs-V*sn,v=V*cs+U*sn
      if(v<bay.start-.59)continue
      const w=bay.inner+(bay.outer-bay.inner)*(Math.min(v,bay.end)-bay.start)/(bay.end-bay.start)
      const reach=bay.feature==='turnstile'?1.668:bay.feature==='stacks'?.953:bay.feature==='ledger'?1.036:.456
      const gap=bay.portal?Infinity:bay.counter-v-reach
      const edge=bay.portal&&v>bay.end-.318?1.47:w
      clearance=Math.max(clearance,Math.min(edge-Math.abs(u),gap))
      const dx=u+bay.inner,dy=v-bay.start
      assert.ok(Math.hypot(dx,dy)>.845,seed+' at pier '+s)
      for(const q of bay.seats){
        const d=Math.hypot(Math.max(0,Math.abs(u-q.u)-.346),Math.max(0,Math.abs(v-q.mid)-q.n*.305))
        assert.ok(d>.39,'seat in footpath '+seed+' '+s)
      }
    }
    minimum=Math.min(minimum,clearance)
    assert.ok(clearance>.361,seed+' '+c.lineage+' route clearance '+[s,x,y,clearance])
  }
  if(mesh){
    const {v,i,opaque,banks}=hall
    assert.ok(v.every(Number.isFinite)&&v.length%12===0&&i.length%3===0)
    assert.ok(i.every(k=>k<v.length/12)&&banks.length===v.length/3)
    const tickets=new Set(),artwork=new Set(),materials=new Set()
    const marks=new Map()
    const key=(u,v)=>[u.toFixed(5),v.toFixed(5)].join()
    for(let i=0;i<4;i++)for(const u of [0,1])for(const v of [0,1])marks.set(key(...printUV('civic'+i,u,v)),i)
    let led=0,keys=0,moving=0
    for(let n=0;n<v.length;n+=12){
      const m=v[n+6]
      materials.add(m)
      if(m===600){
        const index=marks.get(key(v[n+7],v[n+8]))
        assert.notEqual(index,undefined,'print outside trimmed civic image')
        artwork.add(index)
      }
      if(m===153||m===154)assert.equal(Math.floor(v[n+7]),number,'printed and called numbers must agree')
      if(m===153&&v[n+8]<3.5)tickets.add(v[n+8]>1?'copy':'issue')
      if((m===717||m===153)&&v[n+8]>=4&&v[n+7]>10){
        assert.equal(Math.floor(v[n+7]),number,'number on key must match queue')
        if(m===717)moving++
        else keys++
      }
      if(m===154)led++
    }
    assert.ok(artwork.has(0)&&artwork.has(c.family))
    assert.ok(materials.has(c.family?699+c.family:150))
    if(c.service){
      const ids=c.anomaly==='tube'?(c.reverse?[715,716]:[713,714]):c.anomaly==='key'?[717,718]:[719]
      for(const id of ids)assert.ok(materials.has(id),'missing moving part '+id)
    }else{
      for(let i=713;i<=719;i++)assert.ok(!materials.has(i))
    }
    if(c.anomaly==='key')assert.equal(moving,4)
    if(c.trace?.kind==='turnstile')assert.equal(keys,4)
    assert.equal(tickets.size,2)
    assert.equal(led,8)
    peak=Math.max(peak,v.length/12)
    assert.ok(v.length/12<230000,'mesh budget exceeded')
    const count=bays.flatMap(b=>b.seats).reduce((s,q)=>s+q.n,0)
    seats=Math.max(seats,count)
    const ray=rays({v,i,opaque})
    for(let s=.24;s<hall.length-.1;s+=.294){
      const [x,y]=at(hall,s)
      const floor=ray([x,y,.84],[x,y,-.04])
      assert.ok(floor&&[150,31,152,700,701,702].includes(floor.m)&&Math.abs(.84-.88*floor.t)<.012,'no walkable finish '+seed+' at '+s+' '+JSON.stringify(floor))
      checks++
    }
    hall.testRay=ray
  }
  return [before,hall,after]
}

function inspect(rooms,mild,optical){
  const hall=rooms[1],label=hall.seed+' '+(mild?'reduced':'normal')
  const c=hall.custom
  let calls=[],saw=new Set(),previous,passed=false
  globalThis.matchMedia=()=>({matches:mild})
  const walk=(optical?fullLens:walker)(hall.seed,(kind,d)=>{
    if(kind==='route'&&itineraryFor(c).includes(d.kind))calls.push(d.kind)
  },hall.id)
  const hz=mild?96:72
  const shot=(f,p,name)=>{
    const dx=p.x-f.x,dy=p.y-f.y,dz=p.z-f.z
    const a=dx*Math.sin(f.yaw)+dy*Math.cos(f.yaw)
    const cos=(a*Math.cos(f.pitch)+dz*Math.sin(f.pitch))/Math.hypot(dx,dy,dz)
    if(cos<.974||saw.has(name))return
    if(hall.testRay){
      const hit=hall.testRay([f.x,f.y,f.z],[p.x,p.y,p.z])
      assert.ok(!hit||hit.t>.89,label+' obscured '+name+' by '+JSON.stringify(hit))
      checks++
    }
    saw.add(name)
  }
  for(let j=0;j<hz*113;j++){
    const f=walk.advance(1/hz,rooms)
    frames++
    assert.ok(Number.isFinite(f.x+f.y+f.z+f.yaw+f.pitch+f.roll+f.focus+f.zoom),label+' invalid camera')
    if(f.id!==hall.id){passed=true;break}
    if(previous){
      assert.ok(Math.hypot(f.x-previous.x,f.y-previous.y,f.z-previous.z)<.146,label+' camera jump')
      assert.ok(f.encounter>=previous.encounter,label+' dispenser reset')
    }
    previous=f
    if(f.speed>.03)continue
    if(f.action==='ticket'){
      if(f.encounter>2.48&&f.encounter<3.41&&(!optical||f.zoom>1.55))shot(f,c.dispenser,'receipt')
      if(f.encounter>4.49&&(!optical||f.zoom>1.32))shot(f,c.board,'call')
    }
    if(f.action==='call'){
      const q=c.stops[1]
      shot(f,{x:q.atX,y:q.atY,z:q.z},'grille')
      if(c.service&&f.encounter>97.66&&f.encounter<98.56)shot(f,c.service,c.anomaly)
      if(!optical||f.zoom>1.58)shot(f,c.copy,'other slip')
    }
    if(f.action==='counterpart'&&(!optical||f.zoom>1.71))shot(f,c.trace,'counterpart')
    if(f.action==='recheck'&&(!optical||f.zoom>1.44))shot(f,c.board,'back')
  }
  assert.ok(passed,label+' stalled walk')
  assert.deepEqual(calls,itineraryFor(c),label)
  assert.equal(saw.size,5+(c.trace?.visit?1:0)+(c.service?1:0),label+' only saw '+[...saw])
  routes++
}
for(let n=0;n<Number(process.env.SURVEY||144);n++)route(n,sweep[n%sweep.length],false)
for(const seed of seeds){
  for(const controls of [{zoom:1},...options]){
    const rooms=route(seed,controls,!!process.env.HARD_MESH||controls.zoom===1)
    for(const mild of [false,true])inspect(rooms,mild,controls.zoom===1)
  }
}
console.log({seeds,layouts,visits,minimum,routes,frames,families:[...families],stories:[...stories],checks,arms:[...star],turn:[...turn],peak,seats})
