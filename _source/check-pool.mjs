// node check-pool.mjs [seed ...]
// Full mesh checks on every profile with ALL_MESH=1. Each real walk
// includes both levels of the footbath, the turn and the dry return.
import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {walker} from './test-choreography.mjs'
import {build} from './dist/build.js'
import {poolHeight} from './dist/pool.js'
import {poolCeiling} from './dist/pool-plan.js'
import {classicProfile} from './dist/profile.js'
import {reflectiveFloor,reflectionPlan} from './dist/varnish.js'
import {rays} from './mesh-rays.mjs'

const {sin,cos,hypot,abs,min,max,exp,PI}=Math
const ids=process.argv.slice(2).map(Number),seeds=ids.length?ids:[2592,14,4,11,3]
const limits=[
  {material:'tile',age:0,wear:0,cleanliness:1,density:1,disorder:0,clutter:0,complexity:1,ornament:1,lighting:1,weirdness:1,rays:0},
  {material:'wood',age:1,wear:1,cleanliness:0,density:1,disorder:1,clutter:1,complexity:1,ornament:1,lighting:.1,weirdness:1,rays:0},
  {...classicProfile,rays:0}
]
let routes=0,probes=0,meshes=0,frames=0,peak=0,headroom=10,wetCorners=0,anchors=0
const clocks={},plans={},deck=.205,surface=.042
const tag=k=>plans[k]=(plans[k]||0)+1
function free(room,x,y,z){
  const c=room.custom
  if(c.island)assert.ok(x<=c.island.l-.31||x>=c.island.r+.31||y<=c.island.a-.31||y>=c.island.b+.31)
  if(c.gallery)assert.ok(x*c.gallery.dir<=abs(c.gallery.x)-c.gallery.width-.31||y<=c.gallery.a-.31||y>=c.gallery.b+.31)
  if(c.court&&y>c.court.a-.15&&y<c.court.b+.15)assert.ok(abs(x-c.court.x)<.49)
  for(const a of c.basins)assert.ok(x<=a.l-.31||x>=a.r+.31||y<=a.a-.31||y>=a.b+.31)
  if(c.cart)assert.ok(hypot(x-c.cart.x,y-c.cart.y)>1.24)
  if(c.notice)assert.ok(hypot(x-c.notice.x,y-c.notice.y)>1.06)
  const head=poolCeiling(room,x,y)-z
  headroom=min(headroom,head)
  assert.ok(head>1.91)
  for(const w of room.walls){
    if(w.Z<=z+.37||w.z>=z+1.846)continue
    assert.ok(x<=w.x-.283||x>=w.X+.283||y<=w.y-.283||y>=w.Y+.283)
  }
}
function planChecks(){
  for(let seed=0;seed<840;seed++){
    const entry=[-9.56,6,-6,9.3,.32,-.82,0][seed%7]
    const controls=seed%5===0?limits[Math.floor(seed/5)%limits.length]:{}
    const room=plan({id:8,seed,choose:'pool',entry,controls}),c=room.custom
    if(room.kind!=='pool')continue
    tag(c.roof.kind);tag('channel'+c.channel)
    for(const k of ['island','gallery','court','board','cart','shower'])if(c[k])tag(k)
    if(c.court?.dryer)tag('dryer')
    if(c.booth)tag(c.booth.type)
    if(c.court)assert.ok(c.court.b-c.court.a>1.92)
    for(const a of c.basins)assert.ok(a.b-a.a>=3&&a.l<a.r&&a.b<27&&a.l>=-12&&a.r<=12)
    if(c.board){
      const q=c.board,b=c.basins[0]
      assert.equal(q.number,c.court.collection+6)
      const clearance=min(q.x-b.l,b.r-q.x,q.y-b.a,b.b-q.y)
      assert.ok(clearance>.47)
      if(b.lanes){
        const x=c.sign>0?b.l+(b.r-b.l)/3:b.r-(b.r-b.l)/3
        assert.ok(abs(x-q.x)>.36)
      }
    }
    if(c.gallery){
      const q=c.gallery
      for(let j=0;j<q.count;j++)for(const d of [0,.5,1]){
        const x=q.x-.744*q.dir*(j+d)
        const gap=poolCeiling(room,x,q.a)-deck-.303*(q.count-j)
        assert.ok(gap>=1.918+(c.roof.kind==='low'?0:.181),'gallery clearance')
      }
    }
    if(c.shower){
      const q=c.shower
      assert.ok(c.openings.some(o=>o.y>22&&abs(o.x-q.x)+q.width*.5<o.radius))
      assert.ok(q.y-1.42>c.court.a&&q.y+.12<c.court.b)
      if(c.channel===2)assert.ok((q.x-c.B)*(room.exit-c.B)<0)
    }
    if(c.notice){
      for(const d of [-1,1]){
        const x=c.notice.x+cos(c.notice.a)*d*.557
        const y=c.notice.y-sin(c.notice.a)*d*.557
        assert.ok(abs(poolHeight(room,x,y)-deck)<1e-8)
        assert.ok(abs(x)<=11.86&&y<2.8)
        anchors++
      }
    }
    if(c.cart){
      const {x,y,a}=c.cart
      for(const u of [-.614,.713])for(const v of [-.461,.461]){
        const X=x+cos(a)*u+sin(a)*v,Y=y+cos(a)*v-sin(a)*u
        assert.ok(abs(X)<12&&abs(Y-c.bend)<1.17,'reel footprint '+seed)
        anchors++
      }
    }
    if(room.profile.classic){
      assert.ok(!c.court&&!c.booth&&!c.notice&&!c.cart&&!c.clock&&!c.shower)
      assert.equal(c.roof.kind,'low')
    }
    if(room.profile.weirdness===1&&c.court)assert.ok(c.board&&c.receiver&&c.duplicate)
    for(let s=.021;s<room.length;s+=.126){
      const [x,y]=at(room,s)
      free(room,x,y,poolHeight(room,x,y))
    }
  }
  for(const k of ['low','barrel','lantern','fold','channel0','channel1','channel2',
    'island','gallery','court','board','cart','shower','dryer','shelf','dial'])assert.ok(plans[k]>=12,'unreachable '+k)
}
planChecks()


// Advance the actual vertices with the three rotations used in the
// vertex shader. Check the floor, side walls, lip and lane line during
// the full ascent and rebound, plus a long-settled position.
function buoyancy(c,moving){
  const q=c.board,b=c.basins[0]
  if(!q){assert.equal(moving.length,0);return}
  assert.ok(moving.length>400)
  const lane=c.sign>0?b.l+(b.r-b.l)/3:b.r-(b.r-b.l)/3
  for(let j=0;j<=96;j++){
    const t=j===96?155:j/24
    const u=min(1,max(0,(t-.36)/1.78)),a=max(0,t-2.14),damp=exp(-2.87*a)
    const turn=.24*sin(PI*u)+.083*sin(1.41*a)
    const trim=.67*sin(PI*u*u)-.417*sin(12.6*a)*damp+.022*sin(3.3*a)
    const bank=.39*sin(PI*u)+.294*sin(14.1*a)*damp+.018*sin(3.1*a)
    const X=q.x-c.sign*(.29*(1-u)+.232*(1-exp(-.592*a)))
    const Y=q.y+.084*sin(u*PI)+.163*(1-exp(-.47*a))
    const Z=surface-(b.d-.032)*(1-u*(.29+u*.71))+.079*sin(13.71*a)*damp+.0041*sin(4.21*a)
    const ca=cos(turn),sa=sin(turn),cb=cos(trim),sb=sin(trim),cc=cos(bank),sc=sin(bank)
    for(const [x,y,z] of moving){
      const U=x*ca-y*sa,V=x*sa+y*ca
      const w=V*sb+z*cb,v=V*cb-z*sb
      const i=X+U*cc-w*sc,k=Z+U*sc+w*cc
      assert.ok(i>b.l+.148&&i<b.r-.148&&Y+v>b.a+.148&&Y+v<b.b-.148)
      assert.ok(k>surface-b.d+.006)
      if(b.lanes&&k>surface-.067)assert.ok(abs(i-lane)>.076)
      wetCorners++
    }
  }
}
function geometry(room){
  const c=room.custom,{v,i,opaque,banks,waterCount}=room
  assert.ok(v.every(Number.isFinite)&&v.length%12===0&&i.length%3===0)
  assert.ok(i.every(k=>k<v.length/12)&&banks.length===v.length/3)
  assert.ok(waterCount>0&&waterCount%3===0&&opaque%3===0)
  const counts=new Map(),moving=[]
  for(let n=0;n<v.length;n+=12){
    const x=v[n],y=v[n+1],z=v[n+2],m=v[n+6],u=v[n+7],w=v[n+8]
    counts.set(m,(counts.get(m)||0)+1)
    if(m===550||m===551||m>=558&&m<=561){
      const depth=m<558?Math.floor(u*.5)/10:[1,1.2,1.5,1.6][m-558]
      assert.equal(depth,c.basins[0].d)
      moving.push([x-c.board.x,y-c.board.y,z-surface])
    }
    if(m===562)assert.ok(hypot(u,w)<.309,'arm outside clock')
    if(m===600||m===601)assert.ok(u>=0&&u<=1&&w>=0&&w<=1,'print atlas')
  }
  for(const k of [22,23,24,129])assert.ok(counts.has(k),'missing material '+k)
  assert.equal(counts.get(562)||0,c.clock?32:0)
  assert.equal(counts.has(601),!!c.notice)
  assert.equal(counts.has(600),!!c.notice)
  assert.equal(counts.has(556),!!c.board)
  assert.equal(counts.has(557),!!c.board)
  if(c.board){
    assert.ok(counts.has(552)&&counts.has(553))
    assert.ok(counts.has(558+[1,1.2,1.5,1.6].indexOf(c.basins[0].d)))
  }
  for(let n=0;n<i.length;n+=3){
    const j=i[n]*12,m=v[j+6]
    assert.equal(m===24,n>=opaque&&n<opaque+waterCount)
    if(m===24)assert.ok(abs(v[j+2]-surface)<1e-6)
    if(n<opaque)assert.ok(m!==129&&(m<558||m>561),'letter in opaque pass')
  }
  buoyancy(c,moving)
  meshes++
  peak=max(peak,v.length/12)
  const ray=rays(room)
  const label=room.seed+' channel '+c.channel
  for(let s=.021;s<room.length;s+=.126){
    const [x,y]=at(room,s),z=poolHeight(room,x,y)
    free(room,x,y,z)
    const floor=ray([x,y,z+.257],[x,y,z-.257])
    assert.ok(floor&&abs(floor.t*.514-.257)<.029,label+' unsupported '+s+' '+JSON.stringify(floor))
    const body=ray([x,y,z+.111],[x,y,z+1.946])
    assert.ok(!body,label+' torso '+s+' '+JSON.stringify(body))
    probes+=2
    const [u,v]=at(room,min(room.length,s+.061))
    const offset=.224/max(.0001,hypot(u-x,v-y))
    for(const d of [-1,1]){
      const X=x+d*offset*(v-y),Y=y-d*offset*(u-x)
      const collision=ray([X,Y,z+.352],[X,Y,z+1.882])
      assert.ok(!collision,label+' shoulder '+s+' '+JSON.stringify(collision))
      probes++
    }
  }
  return ray
}

function setup(seed,controls,mesh,start='pool'){
  const {first,choose}=opening(new URLSearchParams({seed,start}),{})
  const next=itinerary(seed,first,choose,{...(controls.classic?{}:controls),layout:'original'})
  const rooms=[plan({id:first-1,seed})]
  const id=first+(start==='pool'?0:1)
  let hall,spec
  for(let n=first;n<=id+1;n++){
    const before=rooms.at(-1),q={seed,id:n,choose:next(n),part:next.part(n),entry:before.exit,last:before.kind,controls}
    if(n===id){
      spec=q
      hall=(mesh?build:plan)(q)
      rooms.push(hall)
    }else rooms.push(plan(q))
  }
  assert.equal(hall.kind,'pool')
  assert.equal(rooms.at(-1).kind,'stairs')
  const c=hall.custom,copy=plan(spec)
  assert.deepEqual(c,copy.custom,'same seed must reproduce hall and stops')
  const baseline=plan({...spec,controls:{}})
  assert.equal(hall.length,baseline.length)
  assert.equal(hall.exit,baseline.exit)
  for(let s=0;s<hall.length;s+=.57)assert.deepEqual(at(hall,s),at(baseline,s),'changed walk')
  assert.equal(poolHeight(hall,hall.entry,0),0)
  assert.equal(poolHeight(hall,hall.exit,hall.depth),0)
  assert.equal(poolHeight(hall,c.A,c.bend),deck)
  if(c.wash)assert.ok(abs(poolHeight(hall,c.A,c.wash.a+c.wash.slope)-(surface-.06))<1e-7)
  const offset=217.65,r={...hall,offset,mesh:{water:true,waxed:reflectiveFloor(hall,0)}}
  assert.deepEqual(reflectionPlan([r],offset+c.bend,1),[.084,1])
  assert.deepEqual(reflectionPlan([r],offset+c.bend,0),[.084,0])
  if(mesh)hall.ray=geometry(hall)
  return rooms
}

function inspect(rooms,mild,profile){
  const hall=rooms.at(-2),c=hall.custom
  const label=hall.seed+' '+profile+' '+(mild?'reduced':'normal')
  const school=rooms[1]!==hall
  globalThis.matchMedia=()=>({matches:mild})
  const calls=[],times=[]
  let t
  const w=walker(hall.seed,(kind,d)=>{
    if(kind==='route'&&['water','poolLine'].includes(d.kind)){
      calls.push(d.kind)
      times.push(+t.toFixed(2))
    }
  },rooms[1].id)
  const hz=mild?96:72
  const cosine=(f,p)=>{
    const dx=p.x-f.x,dy=p.y-f.y,dz=p.z-f.z
    const along=dx*sin(f.yaw)+dy*cos(f.yaw)
    return (along*cos(f.pitch)+dz*sin(f.pitch))/hypot(dx,dy,dz)
  }
  let past=false,last,board=0,line=0,twin=0,pressure=0,seen=new Set()
  const check=(f,q,key)=>{
    if(seen.has(key)||!hall.ray)return
    const hit=hall.ray([f.x,f.y,f.z],[q.x,q.y,q.z])
    assert.ok(!hit||hit.t>.873,label+' obscured '+key+' by '+JSON.stringify(hit))
    seen.add(key);probes++
  }
  for(let j=0;j<hz*(school?197:102);j++){
    t=(j+1)/hz
    const f=w.advance(1/hz,rooms)
    frames++
    assert.ok(Number.isFinite(f.x+f.y+f.z+f.yaw+f.pitch+f.roll+f.focus+f.zoom),label+' invalid camera')
    if(f.id<hall.id)continue
    if(f.id>hall.id){past=true;break}
    if(last){
      assert.ok(hypot(f.x-last.x,f.y-last.y,f.z-last.z)<.072,label+' camera jump')
      assert.ok(f.waterTime>=last.waterTime,label+' pressure clock reset')
    }
    last=f
    if(f.action==='water'&&f.speed<.03&&f.waterTime>0){
      assert.ok(abs(f.waterTime-f.encounter)<.00001,label+' pressure clock')
      pressure+=1/hz
      if(c.board&&f.waterTime>2.27&&f.waterTime<3.86&&cosine(f,c.board)>.972){
        board+=1/hz
        check(f,c.board,'float')
      }
    }
    if(f.action==='float'&&c.duplicate&&cosine(f,c.duplicate)>.909){
      twin+=1/hz
      if(cosine(f,c.duplicate)>.971)check(f,c.duplicate,'twin')
    }
    if(f.action==='poolLine'&&f.speed<.03&&c.receiver&&f.encounter>96&&f.encounter<100){
      assert.ok(f.waterTime>9,label+' premature replay')
      if(cosine(f,c.receiver)>.971){
        line+=1/hz
        check(f,c.receiver,'receiver')
      }
    }
  }
  assert.ok(past,label+' stalled walk')
  assert.deepEqual(calls,c.board?['water','poolLine']:['water'],label)
  assert.ok(pressure>3.1,label+' pressure '+pressure)
  if(c.board){
    assert.ok(board>.73,label+' framed board '+board)
    assert.ok(twin>.29,label+' framed duplicate '+twin)
    assert.ok(line>1.3,label+' framed phone '+line)
  }
  if(!mild&&profile==='normal')clocks[(school?'school ':'pool ')+hall.seed]=times
  routes++
}
for(const seed of seeds){
  for(const [j,controls] of [{},...limits].entries()){
    const rooms=setup(seed,controls,!j||!!process.env.ALL_MESH)
    for(const mild of [false,true])inspect(rooms,mild,j?'profile'+j:'normal')
  }
}
const school=setup(2592,{},!!process.env.ALL_MESH,'school')
for(const mild of [false,true])inspect(school,mild,'normal')
console.log({seeds,routes,meshes,frames,probes,peak,headroom,wetCorners,anchors,plans,clocks})

