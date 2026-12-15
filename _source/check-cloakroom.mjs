// Static support, route clearance, shot framing and the moving inventory.
// Use --mesh to include full worker meshes, labels and culling bounds.
import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {railTravel,stowBaggage} from './dist/cloakroom.js'
import {walker} from './test-choreography.mjs'
import {reach} from './dist/gaze.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'

const {cos,sin,abs,hypot,min,max,PI}=Math
const n=192,stockModes=new Set(),variants=new Set(),actions=new Set()
let minimum=9,items=0,stacks=0,shoulders=0,ticks=0,peak=0
const close=(a,b)=>abs(a-b)<1e-6
const gap=(x,y,b)=>hypot(max(0,b.x-x,x-b.X),max(0,b.y-y,y-b.Y))
function caseGap(x,y,[p,w,d]){
  const X=x-p.x,Y=y-p.y,c=cos(p.a),s=sin(p.a)
  return hypot(max(0,abs(X*c-Y*s)-w*.5),max(0,abs(X*s+Y*c)-d*.5))
}
function checkStock(b,p){
  const stock=stowBaggage(b,p)
  const half=b.width*.5-.041
  assert.deepEqual(stowBaggage(b,{...p,clutter:0}),[])
  for(const [i,t] of stock.entries()){
    items++
    stockModes.add(t.kind)
    const dx=.5*(t.w*cos(t.a)+t.d*abs(sin(t.a)))
    const dy=.5*(t.d*cos(t.a)+t.w*abs(sin(t.a)))
    assert(abs(t.x)+dx<half,'luggage through shelf end')
    assert(t.y-dy>-.728&&t.y+dy<-.081,'case too deep')
    const level=[.154,.756,1.364,1.981]
    assert(t.z+t.h<=level[t.tier+1]-.041,'through shelf above')
    if(t.parent>=0){
      stacks++
      const base=stock[t.parent]
      assert(base&&t.parent<i&&close(base.z+base.h,t.z))
      assert(abs(t.x-base.x)<base.w*.38&&abs(t.y-base.y)<base.d*.38)
    }else assert(close(t.z,level[t.tier]))
    for(let j=0;j<i;j++){
      const u=stock[j]
      if(t.z>=u.z+u.h-1e-7||u.z>=t.z+t.h-1e-7)continue
      const w=.5*(u.w*cos(u.a)+u.d*abs(sin(u.a)))
      assert(abs(u.x-t.x)>w+dx,'two cases occupy the same space')
    }
  }
}

for(let i=0;i<n;i++){
  const seed=Math.imul(i+1,0x45621)>>>0
  const p={density:i%5===0?0:1,clutter:i%7?1:0,wear:i%2,
    complexity:(i>>1)%2,ornament:(i>>2)%2,disorder:(i>>3)%2,lighting:i%3*.5}
  const spec={id:13,seed,entry:(i%13-6)*1.44,controls:p,choose:'cloakroom'}
  const r=plan(spec),c=r.custom
  if(i<10)assert.deepEqual(c,plan(spec).custom)
  variants.add(c.sign+':'+c.sections+':'+c.night)
  assert.equal(c.slots.length,28)
  assert.equal(c.slots.filter(q=>q.hero).length,1)
  assert(!c.slots[0].worn&&c.slots[0].number===c.number)
  assert(!c.slots[1].hanger&&!c.slots.at(-1).hanger)
  if(!p.clutter||!p.density)assert(!c.slots.some(q=>q.worn))
  else assert(c.slots.some(q=>q.worn))
  assert.equal(c.stops.length,p.clutter&&p.density?2:1)
  for(const b of c.bays)if(b.mode==='racks')checkStock(b,r.profile)
  for(let s=0;s<r.length;s+=.121){
    const [x,y]=at(r,s)
    let d=hypot(x-c.x,y-c.y)-c.counter-.104
    for(const w of r.walls)if(w.z<1.997)d=min(d,gap(x,y,w))
    for(const b of c.occluders)d=min(d,caseGap(x,y,b))
    minimum=min(minimum,d)
    assert(d>.811,'route clipped in seed '+seed)
  }
}
assert.deepEqual([...stockModes].sort(),['hat','holdall','parcel','trunk','valise'])
assert(variants.size>8&&items>3000&&stacks>300)
assert(close(railTravel(-1),0)&&close(railTravel(.84),0))
assert(close(railTravel(5.18),3*PI/14)&&railTravel(900)===railTravel(5.18))
for(let t=0;t<6;t+=.037)assert(railTravel(t+.037)>=railTravel(t))
console.log({plans:n,variants:variants.size,minimum,items,stacks})

function framed(r,p,q){
  const dx=q.x-p.x,dy=q.y-p.y,d=hypot(dx,dy),angle=Math.atan2(dx,dy)
  assert(reach(r,p.x,p.y,angle,q.z)>=d,'line of sight')
  const yaw=angle-p.yaw,pitch=Math.atan2(q.z-p.z,d)-p.pitch
  const u=Math.tan(yaw)*p.zoom/.756,v=Math.tan(pitch)*p.zoom/.567
  assert(cos(yaw)>0&&abs(u)<.635&&abs(v)<.631,'off frame '+[r.seed,u,v])
}
for(const [seed,hz] of [[2592,72],[11,30],[1,24],[4,60],[617,36],[28,50]]){
  const {first,choose}=opening(new URLSearchParams({seed,start:'cloakroom'}),{})
  const controls={density:1,clutter:1,disorder:seed%2}
  const next=itinerary(seed,first,choose,controls)
  const rooms=[]
  for(let id=first-1;id<=first+1;id++){
    const prev=rooms.at(-1)
    rooms.push(plan({seed,id,choose:next(id),part:next.part(id),controls,
      entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}))
  }
  const r=rooms[1],c=r.custom
  assert.equal(r.kind,'cloakroom')
  let t=0,marks={},seen=new Set(),joined=false
  const w=walker(seed,(key,d)=>{
    if(key!=='route')return
    if(d.kind==='claim'||d.kind==='leftCase'){
      assert(!(d.kind in marks))
      marks[d.kind]=t
    }
  },first)
  for(let i=1;i<=hz*75;i++){
    t=i/hz
    const a=w.advance(1/hz,rooms)
    ticks++
    if(a.id!==first){joined=true;break}
    assert([a.x,a.y,a.z,a.zoom,a.yaw,a.pitch,a.encounter].every(Number.isFinite))
    const {x,y}=a,d=hypot(x-c.x,y-c.y)-c.counter-.104
    assert(d>.704,'shoulder clipped a handrail')
    for(const b of c.occluders)assert(caseGap(x,y,b)>.69,'passing a loading bay')
    shoulders++
    if(a.action)actions.add(a.action)
    if(a.encounter>=0)assert(close(a.encounter,t-marks.claim))
    if(a.encounter>1&&a.encounter<1.2){
      framed(r,a,c.token)
      seen.add('counter')
    }
    if(a.encounter>5.52&&a.encounter<5.94){
      framed(r,a,{...c.rail,z:1.942})
      seen.add('rail')
    }
    if(t-marks.leftCase>1.91&&t-marks.leftCase<2.22){
      const q=c.instrument
      framed(r,a,{x:q.x+.092*c.sign,y:q.y+.362*c.sign,z:.612})
      seen.add('case')
    }
  }
  assert(joined&&seen.size===3)
}
assert(actions.has('claim')&&actions.has('leftCase'))
console.log({walks:6,ticks,shoulders})

if(process.argv.includes('--mesh')){
  const {build}=await import('./dist/build.js')
  const count={}
  for(const seed of [2592,1,11,86]){
    const r=build({id:13,seed,entry:0,choose:'cloakroom',controls:{clutter:1,density:1,disorder:1}})
    const {v,i,custom:c}=r
    assert(v.length/12<255000)
    peak=max(peak,v.length/12)
    let labels=0,coats=0
    // A vertex belongs to the nearest angular slot. No triangle in a
    // swinging garment can straddle the axis of two different pivots.
    const sector=k=>Math.round(Math.atan2(v[k]-c.x,c.y-v[k+1])*14/PI)
    for(let k=0;k<v.length;k+=12){
      const m=v[k+6],x=v[k],y=v[k+1],z=v[k+2]
      assert(v.subarray(k,k+12).every(Number.isFinite))
      assert(abs(hypot(v[k+3],v[k+4],v[k+5])-1)<.01,'normal')
      if(m===229)labels++
      if(m>=223&&m<=226)coats++
      if(m>=220&&m<=229){
        const d=hypot(x-c.x,y-c.y)*2*sin(.5*railTravel(6))
        assert(d+.11<2.1&&z<2.45)
      }
    }
    assert(labels>=8&&coats>6000)
    for(let k=0;k<i.length;k+=3){
      const [u,q,w]=[i[k]*12,i[k+1]*12,i[k+2]*12],m=v[u+6]
      if(m===229)assert(k>=r.opaque,'opaque check label')
      if(m>=221&&m<=229){
        assert((sector(u)-sector(q))%28===0&&(sector(u)-sector(w))%28===0)
      }
      if(m<220||m>239)continue
      const x=v[q]-v[u],y=v[q+1]-v[u+1],z=v[q+2]-v[u+2]
      const X=v[w]-v[u],Y=v[w+1]-v[u+1],Z=v[w+2]-v[u+2]
      assert(hypot(y*Z-z*Y,z*X-x*Z,x*Y-y*X)>1e-10,'zero face '+m)
    }
    count[seed]={vertices:v.length/12,labels}
  }
  console.log({peak,count})
}

