// Linked school pool visits, both route operators and extreme profiles.
// Set TRIALS for an extended run. A bare plan keeps the original short bath.
import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {poolHeight} from './dist/pool.js'
import {poolCeiling} from './dist/pool-plan.js'
import {walkingLine} from './dist/footpath.js'
import {flightLine} from './dist/flight-path.js'
import {decisions} from './dist/decisions.js'
const {abs,min,max,hypot}=Math
const n=x=>Math.round(x*1000)/1000
const stable={drift:1,panic:0},wide={...stable,wear:1,age:1,complexity:1,disorder:1,ornament:1,material:'tile',lighting:1,density:1,clutter:1,cleanliness:0,weirdness:1,rubble:1},
  sparse={...stable,wear:0,age:0,complexity:0,disorder:0,ornament:0,material:'paint',lighting:0,density:0,clutter:0,cleanliness:1,weirdness:0,rubble:0}
const tc={visits:0,original:0,submerged:0,descending:0,turnbacks:0,washes:0,keys:0,repeats:0,taps:0,locks:0,rails:0,reels:0,checks:0}
const gaps={side:99,head:99,flight:99,lower:99,drift:.0,depth:0,steps:0,longest:0,dark:0,light:0}
const top=new Set(),sections=new Set(),routes=new Set(),orders=new Set()
function survey(seed,id,p,entry){
  const spec={id,seed,entry,choose:'pool',part:{span:4,theme:'school',epoch:Math.max(0,Math.floor((id-8)/4)),step:seed%3},controls:p}
  const room=plan(spec),c=room.custom
  if(!c.learner){
    tc.original++
    return
  }
  tc.visits++
  const copy=plan(spec)
  assert.deepEqual(copy.path,room.path)
  assert.deepEqual(copy.custom,c)
  assert.equal(room.large,true)
  const {tunnel:g}=c
  const head=g.zTop-g.gz
  assert.ok(head>2.067)
  sections.add(c.bands.map(b=>b.type[0]).join(''))
  routes.add(c.bands.map(b=>b.type[0]+b.route.length).join('-'))
  orders.add(c.stops.map(q=>q.type).join('-'))
  top.add([room.entry,...c.bands.flatMap(v=>v.route),room.exit,...c.glass.map(w=>w.w)].map(n).join(','))
  assert.ok(g.a>0&&g.b<room.depth&&g.A>g.a&&g.B<g.b&&g.B>g.A)
  assert.ok(g.l<g.r&&g.l>-11.5&&g.r<11.5)
  assert.equal(c.glass.length,c.count)
  assert.equal(c.glass.filter(q=>q.featured).length,1)
  assert.equal(c.glass[c.key.slot].y,c.key.y)
  assert.equal(c.number,c.key.number)
  if(c.returns){
    const q=c.returns
    const gate=c.gates.find(k=>Math.abs(k.y-q.lead)<.001)
    assert.ok(gate&&abs(q.x-gate.x)>gate.half+.821)
    assert.ok(c.doorBank&&q.key===c.doorBank.base&&q.missing>=2&&q.missing<=4)
    for(const v of c.showcases)if(abs(v.y-q.y)<.2)assert.ok(abs(v.x-q.x)>1.912)
    tc.rails++
  }
  if(c.trainingReel){
    const q=c.trainingReel,hall=c.bands.find(b=>b.type==='hall')
    assert.ok(abs(q.x)+.871<12&&q.y+.89<hall.b&&q.y-.89>g.b)
    assert.ok(min(...[hall.exit,...hall.route].map(x=>abs(q.x-x)))>1.726)
    tc.reels++
  }
  assert.ok(c.steps.every(q=>q.x-q.width*.5>c.basins[1].l&&q.x+q.width*.5<c.basins[1].r))
  let end=g.A
  for(const a of c.glass){
    assert.ok(a.a>end&&a.b<g.B&&a.Z<g.zTop&&a.z>g.gz&&a.z<a.Z)
    assert.ok(a.w>.642&&a.w<=g.pitch)
    end=a.b
  }
  for(const a of c.basins){
    assert.ok(a.l>-12&&a.r<12&&a.a>2.15&&a.b<room.depth-2.15)
    for(const b of c.basins)if(a!==b)assert.ok(a.l>b.r||b.l>a.r||a.a>b.b||b.a>a.b)
  }
  const main=c.basins[0]
  assert.ok(c.key.x>main.l&&c.key.x<main.r&&c.key.y>main.a&&c.key.y<main.b)
  assert.ok(c.key.z<g.gz+.224&&c.key.z>g.gz-.241)
  assert.ok(c.wet.length===c.basins.length+Number(!!c.wash))
  assert.equal(poolHeight(room,entry,0),0)
  assert.equal(poolHeight(room,room.exit,room.depth),0)
  const exec=decisions(room,()=>{},false)
  for(const [i,s] of exec.marks.entries()){
    if(i)assert.ok(s-exec.marks[i-1]>1.61)
    const v=c.stops[i],[x,y]=at(room,s)
    assert.ok(hypot(v.x-x,v.y-y)<.09,JSON.stringify([seed,id,v,x,y,s]))
    if(v.submerged)tc.submerged++
    if(v.type==='water')tc.keys++
    if(v.type==='poolReturn')tc.repeats++
    if(v.type==='poolLock')tc.locks++
    if(v.type==='poolTap')tc.taps++
  }
  tc.descending+=Number(g.heading<0)
  tc.turnbacks+=Number(c.bands.some(b=>b.route.length>1))
  tc.washes+=Number(!!c.wash)
  gaps.longest=max(gaps.longest,room.length)
  gaps.depth=max(gaps.depth,c.basins[0].d)
  gaps.steps=max(gaps.steps,c.stairCount)
  gaps[c.night?'dark':'light']++
  const blocked=[...room.walls,...c.walkBlocks]
  const slow=walkingLine(room,exec.marks),fast=flightLine(room)
  assert.ok(slow&&fast)
  let bottom=0
  for(let s=.081;s<room.length;s+=.193){
    const base=at(room,s)
    for(const path of [slow,fast]){
      tc.checks++
      const [x,y]=path(room,s),z=poolHeight(room,x,y),roof=poolCeiling(room,x,y)
      const dh=roof-z,d=hypot(base[0]-x,base[1]-y)
      gaps.drift=max(gaps.drift,d)
      gaps.head=min(gaps.head,dh)
      const emergency=path===fast?'flight':'side'
      if(z<-.3){
        gaps.lower=min(gaps.lower,dh)
        bottom+=Number(abs(z-g.gz)<.001)
      }
      assert.ok(dh>1.441&&d<.467)
      const under=c.ceiling&&x>c.ceiling.x&&x<c.ceiling.X&&y>c.ceiling.y-.59&&y<c.ceiling.Y+.57
      for(const q of blocked){
        if(q.z>(under?z+1.269:z+1.788)||q.Z<z)continue
        const dx=max(0,q.x-x,x-q.X),dy=max(0,q.y-y,y-q.Y)
        const gap=hypot(dx,dy)
        gaps[emergency]=min(gaps[emergency],gap)
        if(gap<.346)throw new Error(JSON.stringify({seed,id,s,x,y,z,gap,q,under}))
      }
    }
  }
  assert.ok(bottom>24)
}
for(const seed of [2592,2578,3,4,11,14]){
  const room=plan({id:8,seed,choose:'pool',part:{span:4},controls:wide})
  assert.equal(room.custom.learner,undefined)
}
for(let seed=1;seed<=(+process.env.TRIALS||340);seed++){
  const entry=[-9.61,-6.14,0,2.4,6.6,9.53][seed%6]
  survey(seed,8,stable,entry)
  survey(seed,15+seed%46,seed%3===0?sparse:wide,entry)
}
assert.equal(tc.keys,tc.visits)
assert.equal(top.size,tc.visits)
if(tc.visits>=280){
  assert.ok(tc.original>40&&tc.repeats>8&&tc.washes>50&&tc.submerged>90)
  assert.ok(sections.size>=9&&routes.size>=15&&orders.size>=8)
  assert.ok(tc.rails>20&&tc.reels>14)
}
console.log('Pass',tc,Object.fromEntries(Object.entries(gaps).map(([k,v])=>[k,n(v)])))
console.log('Unique plans',top.size,'sections',sections.size,'passages',routes.size,'cue orders',orders.size)

