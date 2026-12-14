import assert from 'node:assert/strict'
import {plan,at,roundPath} from './dist/plan.js'
import {laundryRoute} from './dist/laundry.js'
import {walkingLine} from './dist/footpath.js'
import {flightLine} from './dist/flight-path.js'
import {decisions} from './dist/decisions.js'
const count=Number(process.argv[2])||480
const stats={layouts:0,bays:0,carriers:0,watched:0,returns:0,moves:0,lamps:0,stock:0,press:0,rail:0,bin:0,samples:0}
const heights=new Set(),sizes=new Set(),layouts=new Set(),zigzags=new Set()
let near=10,largest=0,longest=0,stacks=0,low=10
const {abs,min,max,hypot}=Math
function test(seed,id,entry,controls){
  const spec={seed,id,entry,choose:'laundry',controls}
  const base=plan(spec),c=base.custom,a=c.annex
  if(!a){
    assert.notEqual(controls.layout,'linked')
    assert.equal(base.depth,28.8)
    return
  }
  stats.layouts++
  assert.notEqual(controls.layout,'original')
  const other=plan(spec)
  assert.deepEqual(other.custom.annex,a)
  assert(abs(base.exit-a.exit)<.00051)
  assert(abs(base.depth-a.end-4.2)<1e-5)
  assert(abs(a.exit)<5.13)
  assert(a.bays.length>=1&&a.bays.length<=4)
  sizes.add(a.bays.length)
  layouts.add(a.bays.flatMap(p=>[p.H,p.a,p.b,p.c,p.hi,p.lo,p.D]).join(' '))
  zigzags.add(a.bays.flatMap(p=>[p.lanes.length,p.in,p.path,p.out]).join(' '))
  let gate=c.source[0],Y=24.6,carrier=0
  let lights=0
  largest=max(largest,a.stock.length)
  for(const p of a.bays){
    stats.bays++
    assert.equal(p.a,gate)
    assert.equal(p.A,Y)
    assert(p.lo> -16&&p.hi<16)
    assert(p.a-p.w>p.lo&&p.a+p.w<p.hi)
    assert(p.b-p.lo>1.28&&p.hi-p.b>1.28)
    assert(p.H>2.6&&p.H<5.5)
    heights.add(p.H)
    stats.moves+=+(p.a!==p.b)
    stats.returns+=+(p.a===p.b&&p.c!==p.a)
    for(const light of p.fixtures)if(light.e){
      assert(a.sources.some(q=>q[0]===light.x&&q[1]===light.y&&q[2]===light.z-.048))
      assert(light.z>2.48&&light.z<p.H)
      assert(light.x-.726>p.lo&&light.x+.726<p.hi)
      lights++
    }
    for(const q of p.bags){
      const offset=q.mobile?.585:0
      carrier+=+q.mobile
      assert(q.x-offset-q.width*.586>p.lo&&q.x+offset+q.width*.586<p.hi)
      for(const plant of p.plants)if(plant.tag==='press'){
        for(const s of [-1,1]){
          const tx=plant.x+s*.367,ty=plant.y+.657
          const a=hypot(max(0,abs(tx-q.x)-offset),ty-q.y)
          assert(a>max(q.depth,q.width)*.561+.206)
        }
      }
      low=min(low,q.z-.137-q.length)
      assert(q.z-.137-q.length>2.41)
    }
    for(const q of p.plants){
      stats[q.tag]++
      stats.stock++
      assert(q.x-q.rx>p.lo+.298&&q.x+q.rx<p.hi-.298)
      assert(q.y-q.ry>p.A+.15&&q.y+q.ry<p.B-.15)
      assert(q.lane!==p.path&&q.z<p.H-.071)
      for(const b of p.plants)if(b!==q){
        assert(abs(b.x-q.x)+.0001>=b.rx+q.rx||abs(b.y-q.y)+.0001>=b.ry+q.ry)
      }
      if(q.y>p.Y+1)stacks++
    }
    gate=p.b;Y=p.B
  }
  assert.equal(lights,a.sources.length)
  stats.lamps+=lights
  assert.equal(!!carrier,!!a.conveyor)
  assert(carrier<2)
  stats.carriers+=carrier
  assert.equal(a.exit,gate)
  assert.equal(a.end,Y)
  // All three ways to leave the five washers must still join the same
  // next room. Sample the full pose field in one of those approaches.
  for(const visit of [0,1,2]){
    const room={...base,custom:{...c}}
    laundryRoute(room,visit,roundPath)
    assert(hypot(...at(room,room.length).map((v,i)=>v-(i?base.depth:base.exit)))<1e-8)
    if(visit===2)assert.equal(room.custom.slingAt,null)
    if(visit===0&&room.custom.slingAt!=null)stats.watched++
    longest=Math.max(longest,room.length)
    const full=visit===seed%3
    if(!full)continue
    const director=decisions(room,()=>{},false)
    const walk=walkingLine(room,[room.custom.slingAt].filter(s=>s!=null))||at
    const flight=flightLine(room)||at
    const boxes=[...room.walls,...room.custom.walkBlocks].filter(b=>b.z<1.88&&b.Z>.07)
    for(let s=.021;s<room.length;s+=.144){
      const cue=director(s,s*.971,true)
      assert(cue.type!=='conveyor')
      for(const line of [walk,flight]){
        const [x,y]=line(room,s)
        stats.samples++
        for(const b of boxes){
          if(y<b.y-1||y>b.Y+1||x<b.x-1||x>b.X+1)continue
          const d=hypot(max(0,b.x-x,x-b.X),max(0,b.y-y,y-b.Y))
          near=min(near,d)
          if(d<.46)assert.fail(JSON.stringify({spec,visit,s,d,x,y,b,flight:line===flight}))
        }
      }
    }
  }
}
for(let s=0;s<count;s++){
  test(s,13,0,{})
  test(s,s%61+17,[-9.5,-5.1,-.38,4.87,8.66][s%5],{layout:'linked',density:s%2,drift:1,complexity:s%3?.998:0,wear:s%2,weirdness:1})
}
test(2592,13,0,{})
assert(!plan({id:13,seed:2592,choose:'laundry'}).custom.annex)
assert(!plan({id:13,seed:14,choose:'laundry',controls:{layout:'original'}}).custom.annex)
if(count>=96){
  assert(heights.size===6&&sizes.size===4)
  assert(layouts.size>count&&zigzags.size>count*.89)
  assert(stats.watched>count*.14&&stats.moves>count&&stats.returns>0)
  assert(stacks>=4)
}
console.log({...stats,near,low,largest,longest,stacks,plans:layouts.size,paths:zigzags.size,heights:heights.size})
