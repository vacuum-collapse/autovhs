// Run from the project root with node check-banquet.mjs. Render-facing
// checks exercise the opaque mesh before and after the service sequence.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {plan,at} from './dist/plan.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {sectionSpec} from './dist/cue.js'
import {walker} from './test-choreography.mjs'
import {lightPlan} from './dist/fittings.js'
import {serviceTimes} from './dist/banquet.js'
import {rays} from './mesh-rays.mjs'

const rich={material:'wood',density:1,clutter:1,disorder:1,ornament:1,complexity:1,lighting:1,cleanliness:0,age:1,wear:1,weirdness:1}
const bare=Object.fromEntries(Object.entries(rich).map(([k,v])=>[k,k==='material'?'paint':1-v]))
const signs=new Set(),styles=new Set(),concertina=new Set()
let probes=0,peak=0,glass=0,pins=0,events=0
function animate(room,shutters){
  const v=room.v.slice(),s=room.custom.sign
  for(let i=0;i<v.length;i+=12){
    const x=v[i],y=v[i+1],m=v[i+6],u=v[i+7]
    if(m===293||m===294)v[i+1]+=(m===293?-.939:.939)*shutters
    if(m===290||m===291||m===292||m===296||m===299)v[i]-=4.74*s
    if(m===289){
      const side=Math.sign(u),j=Math.abs(u)-1,odd=j%2
      const angle=-side*(1-2*odd)*1.469
      const dx=x-side*(3.36-j*.56),dy=y-34.6
      v[i]=side*(3.36-j*.56*Math.cos(angle))+dx*Math.cos(angle)-dy*Math.sin(angle)
      v[i+1]=34.6+odd*.56*Math.sin(1.469)+dx*Math.sin(angle)+dy*Math.cos(angle)
      concertina.add(u)
      assert(Math.abs(v[i])>2.846,'folded panel in aisle')
    }
  }
  return {...room,v}
}
for(const [seed,entry,controls] of [[2592,0],[7,7.99,rich],[13,-7.95,bare],[921,0,rich]]){
  const spec={choose:'banquet',seed,id:13,entry,controls}
  const room=build(spec),{custom:c,v,i,opaque}=room,s=c.sign
  const label=seed+' from '+entry+' '
  signs.add(s)
  styles.add(c.colour)
  peak=Math.max(peak,v.length/12)
  assert.equal(c.type,'banquet')
  assert.equal(room.depth,64.8)
  assert.deepEqual(plan(spec).custom,c,label+'plan changed during build')
  assert.deepEqual(c.stops.map(q=>q.type),Object.keys(serviceTimes))
  assert.equal(c.urn.x,-.985*s)
  assert.equal(c.fan.x,7.92*s)
  const liftY=[s*5.49,21.6,1.683],car=[s*6.79,21.6,1.683]
  if(controls)assert.equal(c.parquet,controls.material==='wood')
  const closed=[]
  for(let j=0;j<opaque;j+=3){
    const m=v[i[j]*12+6]
    if(m===289||m===293||m===294)closed.push(i[j],i[j+1],i[j+2])
  }
  const before=rays({v,i:closed,opaque:closed.length})
  assert.equal(before([.117,33.96,1.637],[.117,35.17,1.637])?.m,289,label+'open too early')
  assert([293,294].includes(before(liftY,car)?.m),label+'shutters missing')
  const moved=animate(room,1)
  const after=rays(moved)
  assert.equal(after(liftY,car),undefined,label+'shutters failed to clear')
  assert.equal(after([.117,33.96,1.637],[.117,35.17,1.637]),undefined,label+'screen locked')
  assert.equal(after([s*2.37,21.6,2],[s*2.37,21.6,.01])?.m,291,label+'missing cart')
  for(let distance=.18;distance<room.length-.17;distance+=.207){
    const [x,y]=at(room,distance),[X,Y]=at(room,distance+.037)
    const span=Math.hypot(X-x,Y-y)
    for(const offset of [-.26,0,.26]){
      const a=x+(Y-y)*offset/span,b=y-(X-x)*offset/span
      const floor=after([a,b,1.966],[a,b,-.063])
      assert(floor&&floor.t>.953,label+'obstacle at '+a+', '+b+' '+JSON.stringify(floor))
      probes++
    }
  }
  // Match the worker's draw ranges against both the fully open screen
  // and samples along the lids' arcs. A hinge can project furthest in
  // the middle of its travel, even when both endpoint tests succeed.
  for(let k=0;k<room.runs.length;k+=8){
    const [start,end,x,y,z,X,Y,Z]=room.runs.subarray(k,k+8)
    for(let n=start;n<end;n++){
      const p=12*i[n],kind=v[p+6]
      if(kind<289||kind>295)continue
      const fits=(a,b,h)=>Math.abs(a-x)<X+.0001&&Math.abs(b-y)<Y+.0001&&Math.abs(h-z)<Z+.0001
      if(kind===295){
        const q=v[p+7],r=v[p+8],dy=v[p+1]-q,dz=v[p+2]-r
        for(const angle of [-.57,-1.24,q<27?-1.877:-1.69]){
          const C=Math.cos(angle),S=Math.sin(angle)
          if(!fits(v[p],q+C*dy-S*dz,r+S*dy+C*dz))assert.fail(label+'lid culling')
        }
      }else if(!fits(moved.v[p],moved.v[p+1],moved.v[p+2]))assert.fail(label+'moving object culling')
    }
  }
  const hinges=new Set()
  for(let j=0;j<v.length;j+=12){
    const m=v[j+6]
    if(m===295){
      const y=v[j+7],z=v[j+8]
      const k=z>1.536?2:z>1.166?1:0
      hinges.add(Math.round(y*1000)+'/'+k+'/'+(y>30?Math.sign(v[j]):0))
      pins++
    }
    if(m===285)glass++
  }
  assert.equal(hinges.size,49,label+'covered courses')
  for(let k=0;k<i.length;k+=3){
    const m=v[i[k]*12+6]
    if(v[i[k+1]*12+6]!==m||v[i[k+2]*12+6]!==m)assert.fail(label+'split triangle')
    if(k<opaque&&[15,129,285,286,292,296,299].includes(m))assert.fail(label+'opaque glass/decal')
  }
}
assert.equal(signs.size,2)
assert.equal(concertina.size,12)
assert(styles.size>1&&peak<176000&&glass>24000&&pins>9000)
for(const [seed,controls] of [[2592,{}],[11,rich],[836,bare],[7,{}]]){
  const {first,choose}=opening(new URLSearchParams({seed,start:'banquet'}),{})
  const route=itinerary(seed,first,choose,controls)
  const rooms=[]
  for(let j=0;j<4;j++)rooms.push(lightPlan(sectionSpec(rooms.at(-1),first,route,seed,controls)).room)
  const source=rooms[1],next=rooms[2]
  assert.equal(source.kind,'banquet')
  assert.equal(next.kind,'hotel')
  assert.equal(source.exit,next.entry)
  assert.equal(source.custom.roomNumber,next.custom.doorA.number)
  assert.equal(source.custom.roomNumber,next.custom.doorB.number)
  const seen=[]
  const camera=walker(seed,(type,v)=>{
    if(type==='route'&&v.id===first)seen.push(v)
  },first)
  let frame
  for(let i=0;i<121*72;i++){
    const n=seen.length
    frame=camera.advance(1/72,rooms)
    if(frame.id!==first)break
    if(![frame.x,frame.y,frame.z,frame.pitch,frame.yaw,frame.zoom].every(Number.isFinite))assert.fail('nonfinite camera')
    if(seen.length!==n){
      const event=seen.at(-1),target=source.custom.stops[n]
      assert.equal(event.kind,target.type)
      assert.equal(event.sign,target.sign)
      assert.equal(event.x,target.atX)
      assert.equal(event.y,target.atY)
      assert(Math.abs(frame.encounter-serviceTimes[event.kind][2])<.03)
      events++
    }
  }
  assert.equal(frame.id,first+1)
  assert.deepEqual(seen.map(e=>e.kind),Object.keys(serviceTimes))
}
console.log({probes,peak,glass,pins,events})
