// Static contracts for the two piers. check-gates.mjs covers the moving
// camera and the opening interlock. check-wings.mjs starts in the hotel.
import assert from 'node:assert/strict'
import {plan,random} from './dist/plan.js'
import {build} from './dist/build.js'
import {readControls} from './dist/profile.js'
import {printUV} from './dist/printing.js'
import {hasPrinting,selectFinishes} from './dist/palette.js'
import {reflectiveFloor} from './dist/varnish.js'

const options=s=>readControls(new URLSearchParams(s))
const full=options('density=1&clutter=1&disorder=1&complexity=1&weirdness=1&cleanliness=0&age=1&wear=1')
const sparse=options('density=0&clutter=0&disorder=0&complexity=0&weirdness=0&cleanliness=1&age=0&wear=0')
const digits=' 0123456789:ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const glyphs=[...Array(6)].map((_,i)=>[printUV('air'+i,0,0),printUV('air'+i,1,1)].flat().map(Math.fround))
let vertices=0,labels=0,maxMesh=0,planes=0
const captures=[]
function inspect(seed,controls={},entry=null,id=12){
  const prev=plan({id:11,seed,controls})
  const args={id,seed,choose:'concourse',controls,entry:entry??prev.exit}
  const room=build(args),{custom:deck,v,i,opaque}=room
  const {A,B,dir,gate,scheme,benches,cases,rows,bankWidth,baggageCart:cart}=deck
  const stage=`seed ${seed} scheme ${scheme}`
  assert.equal(room.kind,'concourse')
  assert.deepEqual(deck,plan(args).custom,stage+' did not reproduce')
  assert.equal(room.exit,A)
  assert.equal(benches.length,rows*4)
  assert.equal(cases.length,2)
  assert.ok(Math.abs(cases[1].y-cases[0].y-28.8)<1e-6)
  assert.ok(Math.abs((cases[1].x-B)+(cases[0].x-A))<1e-6)
  assert.ok(benches.every(b=>b.n===bankWidth&&b.skip<bankWidth))
  assert.ok(gate%11===0&&gate>=11&&gate<=99)
  assert.ok(hasPrinting(room.finishes))
  assert.match(selectFinishes(room.finishes,'#version 300 es\n'),/NTW_STATION/)
  assert.equal(reflectiveFloor(room,0),scheme!==2)
  assert.ok(v.every(Number.isFinite),stage+' invalid mesh')
  assert.ok(v.length<226000*12,stage+' vertex budget')
  const count=new Uint32Array(1024),printed=new Uint16Array(6),flips=[],faces=new Set()
  const checkWing=new Set()
  for(let j=0;j<v.length;j+=12){
    const x=v[j],y=v[j+1],z=v[j+2],m=v[j+6],u=v[j+7],w=v[j+8]
    count[m]++
    if(m===87||m===88){
      assert.ok(y<19&&v[j+11]>.41&&v[j+11]<1.44,stage+' moving vane outside the first pier')
      if(u===0&&w===0)flips.push([v[j+9],v[j+10]])
    }
    const sleeve=(x-B)*dir<0&&y>=23.489&&y<=29.691?deck.journey?.sleeve||0:0
    if(m===93)assert.ok(y>=19.329&&y<=33.001&&Math.abs(x-B)<1.612+sleeve,stage+' bridge deck')
    if(m===506||m===507){
      const sign=m===506?-1:1
      assert.ok((x-B)*sign>0&&y<18.708&&z>1.3,stage+' displaced door label')
    }
    if(m===505){
      assert.ok(Math.abs(Math.abs(x-B)-1.641-sleeve)<1e-4&&z>.99&&z<2.32)
      const extra=y>23.49&&y<29.69?deck.journey?.sleeve||0:0
      assert.ok(Math.abs(v[j+10]-extra)<1e-5&&v[j+11]===Number(!!deck.background))
      checkWing.add(Math.sign(x-B))
    }
    if(m===501||m===502){
      assert.ok((x-B)*dir>6.7&&y>0&&y<room.depth,stage+' apron')
      if(m===502)assert.ok(z>.07&&z<2.6,stage+' cockpit glazing')
    }
    if(m>=600&&m<=602){
      const index=glyphs.findIndex(([l,t,r,b])=>(u===l||u===r)&&(w===t||w===b))
      assert.ok(index>=0,stage+' print outside its bleed')
      printed[index]++
    }
  }
  for(let j=0;j<i.length;j++){
    const m=v[i[j]*12+6]
    if(m===91||m===92||m===505||m===506||m===507||m===508)
      assert.ok(j>=opaque,stage+' translucent detail in solid pass')
    if(m===501)faces.add(i[j])
  }
  assert.equal(checkWing.size,2)
  assert.equal(faces.size,count[501])
  assert.ok(count[501]>870&&count[502]>=140&&count[503]>60)
  assert.equal(count[505],48)
  assert.equal(count[496],4)
  assert.equal(count[497],4)
  assert.equal(count[91]+count[92],8)
  assert.ok(count[506]&&count[507]&&count[483])
  assert.ok(count[[95,493,494][scheme]]>10000)
  assert.ok(count[[94,491,492][scheme]]>500)
  const seats=benches.reduce((sum,b)=>sum+b.n-(b.skip>=0?1:0),0)
  assert.ok(count[scheme===2?487:486]>=120*seats&&seats>0)
  assert.equal(count[85]+count[86]+count[87]+count[88],2*5*24*4)
  assert.deepEqual(flips.slice(0,4).map(cell=>cell[1]),[40,41,42,43])
  const text=k=>flips.slice(4).map(cell=>digits[cell[k]]).join('')
  assert.equal(text(0),'WAIT    ')
  assert.equal(text(1),'BOARDING')
  for(let id=0;id<6;id++){
    if(id===3&&room.profile.clutter<=.13)continue
    assert.ok(printed[id]>=8&&printed[id]%4===0,stage+' unprinted air'+id)
  }
  if(controls.density===0)assert.ok(rows===1&&bankWidth===2&&!cart&&!printed[3])
  if(controls.density===1)assert.ok(rows>=3&&bankWidth>=4&&cart)
  vertices+=v.length/12
  maxMesh=Math.max(maxMesh,v.length/12)
  labels+=(count[506]+count[507]+count[129])/4
  planes++
  captures.push({seed,id,gate,scheme,rows,bankWidth,cart,vertices:v.length/12})
  return deck
}
const first=inspect(2592),second=inspect(4),third=inspect(7)
assert.deepEqual([first.scheme,second.scheme,third.scheme],[0,1,2])
assert.ok(first.dir!==third.dir)
assert.equal(first.gate,88)
const empty=inspect(2592,{...sparse,material:'paint'})
const busy=inspect(2592,{...full,material:'wood'})
const other=inspect(13,{...full,material:'tile'},-4.65,13)
assert.deepEqual([empty.scheme,busy.scheme,other.scheme],[2,1,0])
assert.ok(busy.booth>1.2&&!empty.booth)
assert.deepEqual(first.stops,busy.stops)
assert.deepEqual(first.stops,empty.stops)
// Sample the ends of the jog as well as ordinary route entries. Thin
// seating must preserve the turn, contact timing and neighbouring rooms.
const rng=random(129),gates=new Set(),directions=new Set(),plans=256
let seatsChecked=0
for(let n=0;n<plans;n++){
  const seed=Math.floor(4294967296*rng()),id=n%2?12:Math.floor(13+rng()*264)
  const entry=[0,.1,1.399,1.4,1.4001,-1.4,-1.4001,4.7,-5.7,7.2][n]??19.2*(rng()-.5)
  const args={id,seed,entry,choose:'concourse'}
  const a=plan({...args,controls:full}),b=plan({...args,controls:sparse})
  for(const key of ['entry','exit','door','walls','path','width','depth'])assert.deepEqual(a[key],b[key])
  const p=a.custom
  for(const key of ['A','B','gate','dir','scheme','cases','stops','lights','trolley'])
    assert.deepEqual(p[key],b.custom[key])
  for(const row of p.benches){
    assert.ok(Math.abs(row.x)+row.n*.307+.052<a.width)
    assert.ok(Math.abs(row.x-(row.y>30?p.B:p.A))-.307*row.n>1.5)
    assert.ok(row.skip<row.n)
    seatsChecked+=row.n
  }
  for(const [x,s] of [[p.A,-p.dir],[p.B,p.dir]])
    for(const [u,w] of [[5.637,.552],[6.397,p.booth+.103],[4.43,.44],[3.77,.57]])
      assert.ok(Math.abs(x+s*u)+w<a.width)
  gates.add(p.gate)
  directions.add(p.dir)
}
assert.equal(gates.size,9)
assert.equal(directions.size,2)
console.table(captures)
console.log({planes,vertices,labels,maxMesh,plans,seatsChecked})
