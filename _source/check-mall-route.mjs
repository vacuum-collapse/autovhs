// node check-mall-route.mjs
// Exercise incoming offsets, both sides of the escalators, the upper
// island and the two returns with independent walking and flight paths.
import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {build} from './dist/build.js'
import {mallHeight} from './dist/mall.js'
import {decisions} from './dist/decisions.js'
import {walkingLine} from './dist/footpath.js'
import {flightLine} from './dist/flight-path.js'
import {walker} from './dist/walker.js'
import {backgroundScene,advanceBackground,backgroundState} from './dist/background.js'
import {obstacles} from './mesh-clearance.mjs'
import {rays} from './mesh-rays.mjs'
import {location} from './test-opening.mjs'

const {abs,min,max,hypot}=Math
const rich={density:1,complexity:1,clutter:1,disorder:1,drift:1,weirdness:1,decoherence:1,ornament:1,scale:1}
const bare=Object.fromEntries(Object.keys(rich).map(k=>[k,0]))
const wings=new Set(),kiosks=new Set(),merchants=new Set(),bars=new Set(),actions=new Set(),faults=new Set()
let plans=0,probes=0,frames=0,peak=0,gap=Infinity,runs=0
const paths=r=>[at,walkingLine(r,decisions(r,()=>{},false).marks),flightLine(r)].filter(Boolean)

function ambience(room,b){
  actions.add(b.kind)
  const e=backgroundScene(room,[])
  assert.equal(e.kind,b.kind)
  assert(b.trigger>=0&&b.trigger<room.length)
  let count=0
  for(const ds of [-.01,0,1.291]){
    advanceBackground(e,room,b.x,b.y,b.trigger+ds,7+ds,key=>{
      assert.equal(key,'route')
      count++
    })
    if(ds<0)assert.equal(backgroundState(e,7),undefined)
  }
  assert.equal(count,1)
  assert.deepEqual(backgroundState(e,8.25,-60),[b.x,b.y-60,b.sign,1.25])
  if(room.custom.balloons)assert(room.custom.balloons.rise+.071<6.47)
}

for(let seed=0;seed<240;seed++){
  const id=[13,16,29,43][seed%4],entry=[0,-9.7,9.7,.12,-4.86,5,7,-2.94][seed%8]
  const controls=[rich,bare,{}][seed%3],spec={seed,id,entry,choose:'mall',controls}
  const r=plan(spec),c=r.custom
  assert.deepEqual(c,plan(spec).custom)
  plans++
  if(!c.route)continue
  const {centerX:X,centerY:Y,sign:k,upper:U}=c
  assert.equal(c.halls[0].a,r.entry)
  assert.equal(c.halls[1].b,r.exit)
  assert(c.intro>0&&c.intro<r.length)
  assert(c.inStart>=15.67&&c.outEnd<=44.33)
  assert(c.retail+abs(X)+2.36<24)
  assert.equal(c.hero.k,c.heroSide)
  wings.add(c.wing)
  kiosks.add(c.approach.kind)
  bars.add(c.island.type)
  for(const s of c.stores)if(s.concession)merchants.add(s.concession)
  if(c.background)ambience(r,c.background)
  if(c.anomaly){
    assert.notEqual(controls,bare)
    faults.add(c.anomaly.kind)
  }
  const lower=[...r.walls,...c.walkBlocks].filter(q=>q.Z>.072&&q.z<1.934)
  for(const line of paths(r)){
    for(let s=.072;s<r.length-.072;s+=.21){
      const [x,y]=line(r,s),z=mallHeight(r,x,y,s)
      if(z<.123){
        for(const b of lower)assert(x<b.x-.318||x>b.X+.318||y<b.y-.318||y>b.Y+.318)
        assert(hypot(x-c.fountain.x,y-c.fountain.y)>c.fountain.r+.33)
      }else if(z<U-.123){
        assert(abs(x-X-(y<Y?k:-k)*c.lane)<.209)
      }else{
        const a=c.island
        assert(hypot(max(0,abs(x-a.x)-.79),max(0,abs(y-a.y)-.731))>.328)
      }
    }
  }
}
for(const [seed,controls] of [[2592,{}],[1,{layout:'original'}],[14,{classic:true}]]){
  const {room}=location('mall',seed,controls)
  assert(!room.custom.route&&!room.custom.background&&!room.custom.intro)
  assert.equal(room.exit,room.entry)
}
assert.deepEqual([wings,kiosks,bars,merchants,actions,faults].map(s=>s.size),[4,4,4,4,2,2])

function moving(room){
  const {v,i,runs,custom:c}=room
  let tagged=0
  for(let k=0;k<runs.length;k+=8){
    for(let j=runs[k];j<runs[k+1];j++){
      const p=12*i[j]
      if(v[p+6]!==1018)continue
      tagged++
      assert([20,328,330,331].includes(v[p+7]))
      assert.equal(v[p+8]<0,!!c.grille)
      const travel=[.336,.251,6.47]
      for(let a=0;a<3;a++)assert(abs(v[p+a]-runs[k+2+a])+travel[a]<runs[k+5+a]+.0001)
    }
  }
  assert.equal(tagged>0,!!c.background)
}

for(const seed of [0,1,2,3,4,5,6,7,8,12]){
  const controls={panic:1,runAt:0,drift:1}
  const {spec,room,rooms,first}=location('mall',seed,controls)
  const built=build({...spec,trace:false,compact:false}),c=built.custom
  peak=max(peak,built.v.length/12)
  moving(built)
  const below=obstacles(built,.088,1.925),above=obstacles(built,c.upper+.088,c.upper+1.925)
  const ray=rays(built)
  function check(x,y,s){
    const z=mallHeight(room,x,y,s)
    if(z>0&&z<c.upper){
      // Do not count the nosing ahead as an obstacle under the chest.
      for(const u of [-.225,0,.225])assert(!ray([x+u,y,z+.267],[x+u,y,z+1.917]))
    }else{
      const q=(z?above:below)(x,y,.62)
      assert(q.gap>.302,`seed ${seed} gap ${q.gap} at ${x} ${y} ${z} by ${JSON.stringify(q.closest)}`)
      gap=min(gap,q.gap)
    }
    probes++
  }
  for(const line of paths(room)){
    for(let s=.089;s<room.length-.09;s+=.173)check(...line(room,s),s)
  }
  globalThis.matchMedia=()=>({matches:seed%2===0})
  const op=walker(seed,()=>{},first)
  let last,left=false
  for(let i=0;i<72*125;i++){
    const f=op.advance(1/72,rooms)
    if(f.id!==first){left=true;break}
    if(last)assert(hypot(f.x-last.x,f.y-last.y,f.z-last.z)<.159,'camera jump')
    if(i%3===0)check(f.x,f.y,f.progress)
    last=f
    frames++
  }
  assert(left)
  runs++
}
console.log({plans,probes,frames,runs,peak,gap})
