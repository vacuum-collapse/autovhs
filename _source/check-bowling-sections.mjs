// Compare the laid floor with the join survey, pin room and independently
// timed mechanisms. Real approaches include non-zero adjoining doorways.
import assert from 'node:assert/strict'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {sectionSpec} from './dist/cue.js'
import {lightPlan} from './dist/fittings.js'
import {walker} from './dist/walker.js'
import {build} from './dist/build.js'
import {rays} from './mesh-rays.mjs'
import {obstacles} from './mesh-clearance.mjs'
import {backgroundState} from './dist/background.js'
import {footSurface} from './dist/field.js'
import {returningBall} from './dist/bowling-motion.js'
import {venueTimes} from './dist/venue.js'
import {ticksPerSecond} from './dist/transport.js'
const {abs,cos,sin,hypot,max,min}=Math
const n=x=>Math.round(1000*x)/1000
const normal={panic:0,drift:1,zoom:1}
const high={...normal,density:1,clutter:1,weirdness:1,decoherence:1,disorder:1,complexity:1}
const styles=new Set(),motion=new Set(),views=new Set()
let peak=0,blinks=0,off=0,cases=0,entries=0,flights=0,frames=0,base=0,nearest=1,worst=0

function record(start,seed,controls){
  const {first,choose}=opening(new URLSearchParams({start,seed}),{})
  const id=start==='bowling'?first:first+1
  const next=itinerary(seed,first,choose,controls)
  const rooms=[]
  let spec,room
  while(!rooms.length||rooms.at(-1).id<=id){
    const p=sectionSpec(rooms.at(-1),first,next,seed,controls)
    const r=lightPlan(p).room
    if(r.id===id){room=r;spec=p}
    rooms.push(r)
  }
  return {first,id,spec,room,rooms}
}
function check(start,seed,controls){
  const walk=record(start,seed,controls)
  const {room:r,spec,rooms}=walk
  const {club,rolling}=r.custom
  assert(club)
  styles.add(club.style)
  assert.equal(rooms.at(-1).entry,r.exit)
  const mesh=build({...spec,exportMesh:true,trace:false,compact:false})
  assert.deepEqual(mesh.path,r.path);assert.deepEqual(mesh.custom,r.custom)
  const ray=rays(mesh),scan=obstacles(mesh)
  const size=mesh.v.length/12
  assert(size<245000)
  peak=max(peak,size)
  const vertices=mesh.v
  for(let i=0;i<vertices.length;i+=12){
    const m=vertices[i+6],u=vertices[i+7],v=vertices[i+8]
    if(m===590||m===591||m===593)motion.add(m)
    if(m===905){
      const x=vertices[i],y=vertices[i+1],z=vertices[i+2],angle=Math.floor(u*.5)
      assert.equal(angle,club.banks[0].angle)
      assert(abs(hypot(x-rolling.x,y-rolling.y,z-.502)-.108)<.002)
    }
    if(m===590||m===591)assert(abs(hypot(u,v)-1)<.001)
  }
  cases++
  let enterTime
  for(const run of [false,true]){
    const p=run?record(start,seed,{...controls,panic:1,runAt:enterTime+1.3}):walk
    const {room,first,id}=p,c=room.custom
    const events=[]
    const op=walker(seed,(key,d)=>{if(key==='route'&&d.id===id)events.push(d.kind)},first)
    let prior,exited=false,ran=false,hits=0
    for(let i=0;i<388*ticksPerSecond;i++){
      const f=op.advance(1/ticksPerSecond,p.rooms)
      if(f.id>id){exited=true;break}
      if(f.id!==id)continue
      enterTime??=f.t
      frames++
      const {x,y,z,t}=f
      if(f.panicAge>=0)ran=true
      assert(Number.isFinite(x+y+z+f.pitch+f.yaw))
      if(prior)worst=max(worst,hypot(x-prior.x,y-prior.y,z-prior.z))
      prior=f
      if(i%4===0){
        const {gap,closest}=scan(x,y,.669)
        nearest=min(nearest,gap)
        if(gap<.298)assert.fail(JSON.stringify({seed,start,t,gap,x,y,m:closest.m}))
      }
      if(i%41===0){
        const floor=ray([x,y,.091],[x,y,-.107])
        assert(floor,'no support '+JSON.stringify({seed,start,t,x,y}))
        if(floor.m===908||floor.m===909||floor.m===592)
          assert.equal(footSurface(room,f),floor.m===908?'carpet':'oak')
        base++
      }
      const bg=room.background
      if(bg?.t!=null&&bg.local){
        const state=backgroundState(bg,t,-19)
        assert.deepEqual(state,[bg.x,bg.y-19,bg.sign,t-bg.t])
        if(bg.kind==='returnRoll'&&i%7===0&&state[3]<4.9){
          const d=returningBall(state[3])
          const bx=bg.x-bg.dx*d,by=bg.y-bg.dy*d
          assert(hypot(bx-x,by-y)>1.32)
          if(!hits&&!run&&state[3]>.2){
            const D=hypot(bx-x,by-y,.108-z)
            const dot=(cos(f.pitch)*(sin(f.yaw)*(bx-x)+cos(f.yaw)*(by-y))+sin(f.pitch)*(.108-z))/D
            const hit=ray([x,y,z],[bx,by,.108],591)
            if(dot>.84&&!hit){views.add(seed);hits++}
          }
        }
      }
      if(!run&&f.aside?.unseen)off++
      if(f.aside){
        const slot=c.venueCues.indexOf(f.aside.unseen??f.action)
        if(slot>=0)assert.equal(venueTimes(c,t)[slot],f.aside.age)
      }
    }
    assert(exited)
    if(ran)flights++
    if(!run)for(const s of c.stops)assert(events.includes(s.type))
    if(c.background){
      assert.equal(events.filter(s=>s===c.background.kind).length,1)
      blinks++
    }
  }
}
for(const seed of [0,1,2,4,5,7,9,11,12,25,31,35])check('bowling',seed,normal)
for(const seed of [48,62,279])check('bowling',seed,high)
// Find actual adjoining routes rather than pinning a neighbour's geometry.
for(const start of ['promenade','hotel'])for(let seed=0;seed<85;seed++){
  const {first,choose}=opening(new URLSearchParams({start,seed}),{})
  const next=itinerary(seed,first,choose,normal)
  if(next(first+1)!=='bowling')continue
  const r=record(start,seed,normal)
  if(r.room.kind!=='bowling'||abs(r.room.entry)<.35)continue
  check(start,seed,normal)
  entries++
  break
}
for(let t=0,v=0;t<6;t+=.01){
  const d=returningBall(t)
  assert(d>=v&&d<16.28)
  v=d
}
console.log({cases,styles:[...styles],frames,base,flights,entries,peak,motion:[...motion],views:[...views],
  nearest:n(nearest),worst:n(worst),off,blinks})
assert(entries>=1&&motion.size===3&&styles.size===6&&off&&blinks>=6&&worst<.17&&flights>=11&&views.size)
