// Sweep both sections at ordinary and extreme control settings, then check
// the swept shoulder volume against the actual opaque triangles. Run with
// node check-hotel-floor.mjs from the source directory.
import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {build} from './dist/build.js'
import {serviceNumber} from './dist/banquet.js'
import {decisions} from './dist/decisions.js'
import {walkingLine} from './dist/footpath.js'
import {flightLine} from './dist/flight-path.js'
import {walker} from './dist/walker.js'
import {backgroundScene,advanceBackground,backgroundState} from './dist/background.js'
import {obstacles} from './mesh-clearance.mjs'
import {location} from './test-opening.mjs'

const {abs,min,max}=Math
const rich={density:1,complexity:1,clutter:1,disorder:1,drift:1,weirdness:1,decoherence:1,ornament:1}
const bare=Object.fromEntries(Object.keys(rich).map(k=>[k,0]))
const layouts=new Set(),stations=new Set(),anomalies=new Set(),events=new Set(),motion=new Set()
let plans=0,probes=0,frames=0,peak=0,gap=Infinity,panes=0,runs=0

function bridge(c,r){
  const {A,B,liftY,mid,decks,sides,sign}=c
  const inside=(x,y)=>decks.some(([a,b,X,Y])=>x>=a&&x<=X&&y>=b&&y<=Y)
  for(const p of c.stations)stations.add(p.type)
  for(let i=0;i<decks.length;i++){
    const [x,y,X,Y]=decks[i]
    assert(x<X&&y<Y&&y>=9.5&&Y<=46.5)
    for(const [a,b,u,v] of decks.slice(0,i))
      assert(max(x,a)>=min(X,u)||max(y,b)>=min(Y,v),'overlapping slabs')
  }
  for(const [x,y,X,Y,count,n] of sides){
    const l=Math.hypot(X-x,Y-y),dx=x===X?n*.01:0,dy=y===Y?n*.01:0
    assert(l>.439&&count>=1)
    for(let i=0;i<count;i++){
      const u=(i+.5)/count,a=x+u*(X-x),b=y+u*(Y-y)
      assert(inside(a+dx,b+dy)&&!inside(a-dx,b-dy),'internal pane')
      panes++
    }
  }
  // Check the actual uninterrupted panes at the lift and distant vista.
  for(const [x,y] of [[A,liftY],[B,mid]]){
    assert(sides.some(([a,b,u,v,n])=>n===1&&a===u&&a===x-sign*1.64&&b<y-1.42&&v>y+1.42))
  }
  for(let s=.17;s<r.length;s+=.246){
    const [x,y]=at(r,s)
    if(y>=9.5&&y<=46.5)assert(inside(x,y),'missing span')
  }
}

function activity(r){
  const e=backgroundScene(r,[])
  const {kind,trigger,sign,x,y}=r.custom.background
  events.add(kind)
  assert.equal(e.kind,kind)
  assert(trigger>0&&trigger<r.length)
  let calls=0
  for(const ds of [-.01,0,1.91]){
    advanceBackground(e,r,x,y,trigger+ds,11+ds,key=>{
      assert.equal(key,'route')
      calls++
    })
    if(ds<0)assert.equal(backgroundState(e,11),undefined)
  }
  assert.equal(calls,1)
  assert.deepEqual(backgroundState(e,12.25,-56),[x,y-56,sign,1.25])
  assert.equal(backgroundState(e,10.99),undefined)
}

for(const choose of ['hotel','atrium']){
  for(let seed=0;seed<216;seed++){
    const id=choose==='hotel'?5:13,entry=[-8.73,7.99,0,5.042,-2.16][seed%5]
    const controls=[rich,bare,{}][seed%3]
    const last=choose==='hotel'&&seed%2?'banquet':''
    const spec={id,choose,entry,seed,controls,last}
    const r=plan(spec),c=r.custom,again=plan(spec)
    assert.deepEqual(r.path,again.path)
    assert.deepEqual(c,again.custom)
    layouts.add(c.name)
    if(c.background)activity(r)
    if(c.anomaly){
      assert.notEqual(controls,bare)
      anomalies.add(c.anomaly.kind)
    }
    if(choose==='hotel'){
      const {doorA,doorB,suite}=c
      assert.equal(doorA.number,doorB.number)
      if(last)assert.equal(doorA.number,serviceNumber(seed,id-1))
      assert.equal(new Set(suite.map(p=>p.number)).size,suite.length-1)
      assert(!doorA.fit&&!doorB.fit&&doorB.ajar)
      assert.equal(c.stops[0].x,c.inlet)
      if(c.answered)assert.equal(c.stops[1].x,c.outlet)
    }else if(c.decks)bridge(c,r)
    plans++
  }
  const original=choose==='hotel'?'lounge':'dogleg'
  for(const [seed,controls] of [[2592,{}],[17,{layout:'original'}]]){
    const c=location(choose,seed,controls).room.custom
    assert.equal(c.name,original)
    assert(!c.background&&!c.anomaly)
  }
}
assert.equal(layouts.size,10)
assert.equal(stations.size,4)
assert.equal(anomalies.size,5)
assert.equal(events.size,5)

function animation(room){
  const {v,i,opaque,runs}=room
  const travel={980:[.741,0,0],981:[0,0,1.172],984:[.032,.077,3.206],985:[4.761,0,.013]}
  assert(v.every(Number.isFinite))
  for(let k=0;k<opaque;k+=3){
    const m=v[i[k]*12+6]
    if(v[i[k+1]*12+6]!==m||v[i[k+2]*12+6]!==m)assert.fail('split triangle')
  }
  for(let k=0;k<runs.length;k+=8){
    for(let j=runs[k];j<runs[k+1];j++){
      const p=12*i[j],m=v[p+6]
      if(m===982)motion.add(m)
      if(!travel[m])continue
      motion.add(m)
      for(let a=0;a<3;a++)
        assert(abs(v[p+a]-runs[k+2+a])+travel[m][a]<runs[k+5+a]+.0001,'unbounded motion')
    }
  }
}

for(const [start,seeds] of [['hotel',[3,5,8,11,26,51]],['atrium',[2,12,17,18,61]]]){
  for(const seed of seeds){
    const controls={panic:1,runAt:0,drift:1}
    const {spec,room,rooms,first}=location(start,seed,controls)
    const built=build({...spec,trace:false,compact:false})
    assert.equal(room.custom.name,built.custom.name)
    peak=max(peak,built.v.length/12)
    animation(built)
    const clear=obstacles(built,.072,1.925)
    const sample=(x,y)=>{
      const d=clear(x,y,.62).gap
      assert(d>.319,`${start} ${seed} gap ${d} m at ${x},${y}`)
      gap=min(gap,d)
      probes++
    }
    for(const line of [at,walkingLine(room,decisions(room,()=>{},false).marks),flightLine(room)]){
      if(line)for(let s=.089;s<room.length-.09;s+=.133)sample(...line(room,s))
    }
    globalThis.matchMedia=()=>({matches:seed%2===0})
    const op=walker(seed,()=>{},first)
    let last,left=false
    for(let i=0;i<72*105;i++){
      const f=op.advance(1/72,rooms)
      if(f.id!==first){left=true;break}
      if(last)assert(Math.hypot(f.x-last.x,f.y-last.y,f.z-last.z)<.16,'camera jump')
      if(i%3===0)sample(f.x,f.y)
      last=f
      frames++
    }
    assert(left)
    runs++
  }
}
assert.equal(motion.size,5)
console.log({plans,panes,probes,frames,runs,peak,gap})
