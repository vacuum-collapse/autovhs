import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {sectionPanels,sectionMix} from './dist/overlook.js'
import {routeFoley} from './dist/incidents.js'

const near=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} vs ${b}`)
let fronts=0,turned=0,ramps=0,bags=0,contacts=0,ends=0
const layouts=new Set(),styles=new Set(),hands=new Set()
for(const seed of [0,1,2,7,8,9]){
  const r=plan({id:13,seed,choose:'sorting',controls:{density:1,complexity:1,clutter:1}})
  const c=r.custom
  layouts.add(c.benchLayout)
  hands.add(c.sign)
  function probe(x,y,z,stock,parts){
    const room={...r,profile:{...r.profile,clutter:stock},custom:{...c,chutes:[],racks:[],...parts}}
    const f={kind:'sorting',x,y,z:z-3.2}
    const panels=[]
    sectionPanels(f,room,sectionMix(f,room),(...a)=>panels.push(a))
    assert.equal(panels.length,1)
    assert(panels[0].every(Number.isFinite))
    return panels[0]
  }
  for(const p of c.racks){
    const {x,y,dx,dy}=p
    near(dx*dx+dy*dy,1)
    if(dy)turned++
    styles.add(p.style)
    for(const edge of [1,-1]){
      const [a,b,u,v]=probe(x+2*dx*edge,y+2*dy*edge,.803,1,{racks:[p]})
      near((a-x)*dx+(b-y)*dy,edge*1.495)
      near(Math.hypot(u,v),1.076)
      ends++
    }
    for(let i=0;i<p.levels;i++){
      const h=.858+(i+.5)*(p.top-.03-.858)/p.levels
      const hit=(v,stock)=>probe(x-v*dy,y+v*dx,h,stock,{racks:[p]})
      const [a,b,u,v,g]=hit(-1,1)
      const [X,Y,,,back]=hit(1.3,1)
      const clear=hit(-1,0)[4]
      near((b-y)*dx-(a-x)*dy,.025+(p.style==='inward'?.017*i:0))
      near((Y-y)*dx-(X-x)*dy,.51)
      near(u,2.938*dx);near(v,2.938*dy)
      assert(g>0&&g<clear&&clear<back&&back<1)
      fronts++
    }
  }
  for(const p of c.chutes){
    // Known point halfway around the bend on the outfeed.
    const lift=p.long?.164:0
    const h=(2.079+lift+3*(1.727+lift*.84+1.174+lift*.061)+1.132)/8
    const [x,y,,w,g]=probe(p.x-3*c.sign,p.y,h,1,{chutes:[p]})
    const u=(.152+3*(.463+.664)+1.149)/8
    assert(Math.abs((p.x-x)*c.sign-u)<.005)
    near(y+w*.5,p.y)
    assert(g>0&&g<.74)
    ramps++
    if(p.bag){
      const bag=probe(p.x-3*c.sign,p.y,.69,1,{chutes:[p]})
      near(bag[4],.178)
      bags++
    }
  }
}
assert(layouts.size===4&&hands.size===2&&styles.size===4&&turned>0&&bags>0)

// The metal plate travels 6.1 mm, then returns. The matching audible
// pressure change is still identifiable from above the opening.
const smooth=(a,b,t)=>{
  const k=Math.max(0,Math.min(1,(t-a)/(b-a)))
  return k*k*(3-2*k)
}
for(const kind of ['dispatch','delivery']){
  const air=[]
  routeFoley(kind,0,null,{ring:()=>{},rush:(...v)=>air.push(v),uni:(a,b)=>(a+b)/2})
  assert.equal(air.filter(q=>q[1]===1410).length,3)
  for(const [t,hz] of air){
    const phase=(t-.18)%1.2
    const drop=.0061*(smooth(0,.06,phase)-smooth(.196,.241,phase))
    if(hz===2690){
      near(drop,.0061)
      assert(smooth(0,.115,phase)>.5)
      contacts++
    }else if(hz===1410)near(drop,0)
  }
  const handle=air.find(q=>q[1]===369||q[1]===1326)
  near(handle[0],3.25)
  if(kind==='delivery')near(air.find(q=>q[1]===2109)[0],3.873)
}
assert.equal(contacts,6)
console.log({fronts,turned,ramps,bags,contacts,ends})
