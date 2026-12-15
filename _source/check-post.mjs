// Run alongside check-sorting.mjs (eye and footing rays) and the packed
// worker smoke test. These checks cover combinations not in the route test.
import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {build} from './dist/build.js'
import {readControls} from './dist/profile.js'
import {hasPrinting} from './dist/palette.js'
import {printUV} from './dist/printing.js'
import {rays} from './mesh-rays.mjs'
import {postRoll} from './dist/post-plan.js'
import {postTub} from './dist/post-assets.js'
import {letterPile,parcelSeat} from './dist/post-stock.js'

const extreme={density:1,clutter:1,age:1,wear:1,cleanliness:0,disorder:1,complexity:1,lighting:1}
const bare=readControls(new URLSearchParams('classic'))
const request=(seed,controls,entry=0)=>({seed,choose:'sorting',id:13,entry,controls})
const styles=new Set(),sides=new Set(),bags=new Set(),orders=new Set()
const near=(x,y)=>Math.abs(x-y)<1e-6
// Test placement in the local frame as well as in the final mesh. The
// tightest cases are the thirteen-cell dividers and two adjacent desks.
function checkPostage(){
  const r=postRoll(451939),noop=()=>{}
  let leaves=0,standing=0,parcels=0
  for(let i=0;i<512;i++){
    const narrow=i%2,half=narrow?.106:2.866/26-.008
    const w=narrow?.177:half*2-.009,d=narrow?.122:.142
    const bay=[half,.039,.466]
    const check=([x,y])=>assert(Math.abs(x)<half+.000001&&y>=.038999&&y<.466001)
    const sheet=(name,x,y,z,w,d,a)=>{
      leaves++
      for(const s of [-1,1])for(const v of [-1,1]){
        check([x+.5*(s*w*Math.cos(a)-v*d*Math.sin(a)),y+.5*(s*w*Math.sin(a)+v*d*Math.cos(a))])
      }
    }
    const face=(p,u,v)=>check(p)
    letterPile({face,sheet,shadow:noop},r,0,.088+r()*.072,.03,w,d,r()*.127,1,3,i,false,bay)
    const [W,D,H]=[[.415,.314,.161],[.565,.383,.185],[.596,.417,.218]][i%3]
    const feet=[],blocks=[]
    function print(name,p,u,v){
      standing++
      for(const s of [-.5,.5])for(const t of [-.5,.5]){
        const x=p[0]+s*u[0]+t*v[0],y=p[1]+s*u[1]+t*v[1],z=p[2]+s*u[2]+t*v[2]
        assert(Math.abs(x)<.5*W-.027&&Math.abs(y)<.5*D-.027)
        if(t>0)feet.push([x,y,z])
      }
    }
    postTub({print,shadow:noop,label:noop,block:(...v)=>blocks.push(v)},r,0,0,0,W,D,H)
    for(const [x,y,z] of feet){
      assert(blocks.some(([a,b,c,w,d,h])=>near(z,c+h)&&Math.abs(x-a)<w*.5&&Math.abs(y-b)<d*.5))
    }
  }
  assert(leaves>1000&&standing>3000)
  for(let i=0;i<512;i++){
    let b={x:r(),y:r(),a:(r()-.5)*Math.PI*2,w:.346+.512*r(),d:.331+.316*r()}
    assert.equal(parcelSeat(b,b.w+.001,b.d,0,0,0),null)
    for(let j=0;j<4;j++){
      const p=parcelSeat(b,b.w*(.673+.327*r()),b.d*(.648+.352*r()),(r()-.5)*.51,r(),r())
      const c=Math.cos(b.a),s=Math.sin(b.a)
      for(const u of [-.5,.5])for(const v of [-.5,.5]){
        const x=p.x-b.x+p.w*u*Math.cos(p.a)-p.d*v*Math.sin(p.a)
        const y=p.y-b.y+p.w*u*Math.sin(p.a)+p.d*v*Math.cos(p.a)
        assert(Math.abs(c*x+s*y)<b.w*.5+1e-8)
        assert(Math.abs(c*y-s*x)<b.d*.5+1e-8)
      }
      b=p;parcels++
    }
  }
  return {leaves,standing,parcels}
}
let surveyed=0,frames=0,lamps=0,throats=0,barrows=0,turned=0,minimum=10
function survey(q){
  const c=q.custom,s=c.sign
  sides.add(s);surveyed++
  orders.add(c.benchLayout)
  const boxes=[]
  const box=(x,y,w,d,label)=>boxes.push({x,y,w:w/2,d:d/2,label})
  box(c.cart.x,c.cart.y,1.08,1.91,'cage')
  if(c.site?.outfeed&&q.profile.density){
    const {x,y}=c.site.outfeed
    box(x,y,1.142,2.911,'roller table')
  }
  if(c.site?.station){
    const {a,b,y,Y}=c.site.station
    // Include the print deck on the stair side and both projecting sills.
    box(s*(a+b-.456)/2,(y+Y)/2,b-a+.456,Y-y+.484,'weigh station')
  }
  for(const x of [-9.6,9.6])for(const y of [19.25,26.86])box(x,y,.474,.474,'pier')
  if(!q.profile.density)assert.equal(c.racks.length+c.chutes.length+c.barrows.length,0)
  for(const p of c.barrows){
    barrows++
    assert(near(p.dx*p.dx+p.dy*p.dy,1))
    const x=Math.abs(p.dx),y=Math.abs(p.dy)
    box(p.x,p.y,1.878*x+.911*y,1.878*y+.911*x,'barrow')
  }
  for(const p of c.racks){
    assert.equal(p.dx*p.dx+p.dy*p.dy,1)
    const masks=c.occluders.filter(([b,w])=>w>2.91&&Math.abs(b.x-p.x)<.29&&Math.abs(b.y-p.y)<.29)
    assert.equal(masks.length,2)
    for(const [b,w,d,z,Z] of masks){
      assert(near(Math.cos(b.a),p.dx)&&near(Math.sin(b.a),-p.dy))
      const offset=(b.y-p.y)*p.dx-(b.x-p.x)*p.dy
      if(d<1)assert(offset-d*.5>0&&near(Z,p.top-3.2))
      else assert(near(offset,0)&&near(Z,.839-3.2))
    }
    box(p.x,p.y,p.dx?3.015:1.114,p.dx?1.114:3.015,'frame')
    frames++;styles.add(p.style)
    if(p.dy)turned++
    assert.equal(p.lamps.length,2)
    assert(near(p.lamps[1].ox-p.lamps[0].ox,1.426))
    for(const l of p.lamps){
      const lights=c.practicals.filter(([x,y,z])=>near(x,p.x+l.ox*p.dx-l.oy*p.dy)&&near(y,p.y+l.oy*p.dx+l.ox*p.dy)&&near(z,p.bar-3.253))
      assert.equal(lights.length,l.power?1:0)
      if(l.power){
        assert.equal(lights[0][3],l.power)
        assert.equal(lights[0][7],p.dx?.62:.06)
        assert.equal(lights[0][8],p.dx?.06:.62)
        lamps++
      }
    }
  }
  for(const p of c.chutes){
    box(p.x-s*1.017,p.y,2.035,1.314,'hopper')
    assert(p.y>14&&p.y<33.36)
    const lights=c.practicals.filter(([x,y,z])=>near(x,p.x-.648*s)&&near(y,p.y)&&near(z,p.lampHeight-3.36))
    assert.equal(lights.length,p.lit?1:0)
    if(p.lit)assert.deepEqual(lights[0].slice(7,9),[.075,.591])
    throats++;bags.add(p.bag)
  }
  for(const [i,a] of boxes.entries())for(const b of boxes.slice(i+1)){
    if(Math.abs(a.x-b.x)<a.w+b.w&&Math.abs(a.y-b.y)<a.d+b.d)
      assert.fail('Overlapping equipment '+JSON.stringify([q.profile.seed,a,b]))
  }
  for(let i=1;i<q.path.length;i++){
    const a=q.path[i-1],b=q.path[i]
    if(Math.max(a.y,b.y)<13||Math.min(a.y,b.y)>34)continue
    const n=Math.max(1,Math.ceil((b.s-a.s)/.133))
    for(let k=0;k<=n;k++){
      const x=a.x+(b.x-a.x)*k/n,y=a.y+(b.y-a.y)*k/n
      for(const p of boxes){
        const d=Math.hypot(Math.max(0,Math.abs(p.x-x)-p.w),Math.max(0,Math.abs(p.y-y)-p.d))
        minimum=Math.min(d,minimum)
        if(d<.334)assert.fail('Walking gap '+JSON.stringify([q.profile.seed,p,x,y,d]))
      }
    }
  }
}
for(const seed of [0,1,7,17,42,303,845,2578,2592,59101,3571908897,4294967295]){
  for(const entry of [-8,-1,0,1,8]){
    const normal=plan(request(seed,{},entry)),original=plan(request(seed,{layout:'original'},entry))
    survey(normal)
    for(const profile of [bare,extreme,{density:0,clutter:0}]){
      const r=plan(request(seed,profile,entry))
      assert.deepEqual(normal.custom.stops,r.custom.stops)
      assert.deepEqual(normal.custom.cart,r.custom.cart)
      // The classic preset keeps the shorter passage to the old desk.
      // Furniture controls can still neither add nor erase a corner.
      assert.deepEqual((profile===bare?original:normal).path,r.path)
      assert.equal(normal.exit,r.exit)
      survey(r)
    }
  }
}
assert.deepEqual([...styles].sort(),['inward','letters','packets','walks'])
assert.deepEqual([...orders].sort(),['fingers','parallel','returns','staggered'])
assert(turned>0&&barrows>0)
assert.equal(sides.size,2)
assert.equal(bags.size,2)
const canon=plan(request(2592))
assert(near(canon.custom.cart.x,-.0248222))
assert(near(canon.custom.cart.y,23.419213))
assert.equal(canon.custom.sign,1)
assert(near(canon.exit,5.56071))
assert(canon.custom.racks.some(p=>p.lastRun&&p.priority))
const geometry=[]
function check(seed,controls){
  const room=build(request(seed,controls))
  assert(hasPrinting(room.finishes))
  const {v,i,custom:c}=room
  const materials=new Set()
  let spans=0,ties=0
  const tubes=[]
  for(let j=0;j<v.length;j+=12){
    const m=v[j+6]
    materials.add(m)
    const length=Math.hypot(v[j+3],v[j+4],v[j+5])
    if(!Number.isFinite(length)||Math.abs(1-length)>.001)assert.fail('normal '+m)
    for(let k=0;k<12;k++)if(!Number.isFinite(v[j+k]))assert.fail('material '+m)
    if(m===850)ties++
    if(m===839)tubes.push([v[j],v[j+1],v[j+2]])
    if(m===81)spans++
    if(m>=600&&m<=602||m===838||m===850){
      assert(v[j+7]>0&&v[j+7]<1&&v[j+8]>0&&v[j+8]<1)
    }
  }
  assert.equal(ties,4)
  // The maximum swing of the tag is under 50 mm. The cut between two
  // runs may fall on a latch or a wire, so check the envelope in each.
  const {runs}=room
  for(let k=0;k<runs.length;k+=8)for(let j=runs[k];j<runs[k+1];j++){
    const a=12*i[j],m=v[a+6]
    if(m<848||m>850)continue
    assert(Math.abs(v[a+1]-runs[k+3])+.055<runs[k+6])
    assert(Math.abs(v[a+2]-runs[k+4])+.016<runs[k+7])
  }
  for(const p of c.racks)for(const l of p.lamps)for(const k of [-1,1]){
    const u=l.ox+.59*k,X=p.x+p.dx*u-p.dy*l.oy,Y=p.y+p.dy*u+p.dx*l.oy
    // Measure both ends of each actual glass tube in addition to the
    // emitters. This catches a rotated fitting with a stationary mesh.
    const match=tubes.some(([x,y,z])=>Math.abs(p.dx*(x-X)+p.dy*(y-Y))<.00002&&
      Math.abs(Math.hypot(x-X,y-Y,z-(p.bar-3.224))-.019)<.00002)
    assert.equal(match,!!l.power)
  }
  assert(spans>=96)
  for(const material of [81,839,844,848,849,850])assert(materials.has(material))
  if(controls.density===0){
    assert(!materials.has(838))
    assert.equal(c.occluders.length,5) // four columns and the cart deck
  }
  assert(v.length/12<226000)
  const [u,s]=printUV('postBay17',0,0)
  let plate=false
  for(let j=0;j<v.length;j+=12)if(v[j+6]===601&&near(v[j+7],u)&&near(v[j+8],s)){
    assert(near(v[j],c.cart.x-.211)&&near(v[j+1],c.cart.y-.8664))
    plate=true
  }
  assert(plate)
  // Two passage returns and their bevel-free inner skins must remain
  // present even when plan() rounds the connector in opposite directions.
  if(seed===2592||seed===2578){
    const cast=rays(room)
    for(const k of [-1,1]){
      for(const [a,y,w] of [[room.entry,3.8,1.8],[room.exit,48.49,1.14]]){
        const hit=cast([a,y,1.335],[a+k*2.7,y,1.335])
        assert(hit&&hit.m===82&&Math.abs(hit.t*2.7-w)<.0001)
      }
    }
  }
  geometry.push([seed,v.length/12,i.length/3])
  return room
}
if(!process.env.PLANS_ONLY){
  const a=check(2592,{}),b=build(request(2592,{}))
  assert(Buffer.from(a.v.buffer).equals(Buffer.from(b.v.buffer)))
  assert(Buffer.from(a.i.buffer).equals(Buffer.from(b.i.buffer)))
  check(2578,bare)
  check(303,extreme)
  check(0,extreme)
  check(17,{density:.95,clutter:0,lighting:0})
}
console.log({surveyed,frames,turned,throats,barrows,lamps,minimum,geometry,...checkPostage()})
