// Validate the real geometry and bounded footprint of all four plants.
// A repeated mall bed can budget vertices independently of its seed.
import assert from 'node:assert/strict'
import {foliage,pottedPlant,plantStand} from './dist/plants.js'

const expected={
  palm:[[1266,4131,9381],[1491,4475,9991]],
  spider:[[288,1286,4122],[630,1810,5002]],
  calathea:[[297,1020,1875],[639,1544,2755]],
  cane:[[284,662,1418]]
}
let checked=0,vertices=0,lights=0
function sample(draw){
  const pos=[]
  let low=Infinity,high=-Infinity,radius=0,count=0,power=0,probes=0
  function spot(q){
    assert(q.every(Number.isFinite))
    radius=Math.max(radius,Math.hypot(q[0],q[1]))
    low=Math.min(low,q[2]);high=Math.max(high,q[2])
    pos.push(...q)
  }
  function unit(n){
    assert(Math.abs(Math.hypot(...n)-1)<1e-6,'invalid surface normal')
  }
  function colour(c){
    assert(c.every(x=>Number.isFinite(x)&&x>=0))
    assert(c.banks.length===4&&c.banks.every(x=>x>=0&&x<=1))
    power+=c[1]
  }
  const api={
    light(x,y,z,n){
      probes++;unit(n)
      const l=[.71+.19*n[0],.46+.26*n[1],.39+.29*n[2]]
      l.banks=[.3,.018,.4,.126]
      return l
    },
    vert(q,n,m,u,v,l){
      spot(q);unit(n);colour(l)
      assert([m,u,v].every(Number.isFinite))
      return count++
    },
    quad(...ids){
      assert(ids.length===4&&ids.every(i=>i>=0&&i<count))
    },
    tube(a,b,r,m,c,N){
      spot(a);spot(b);colour(c)
      assert(Math.hypot(...a.map((v,k)=>v-b[k]))>.00018)
      assert(r>0&&N>=4)
      count+=2*(N+1)
    },
    face(p,a,b,n,m,step,c){
      unit(n);assert.equal(m,15)
      assert(c[0]<0&&c[2]<0)
      count+=4
    }
  }
  const base=draw(api)
  checked++;vertices+=count;lights+=probes
  return {count,low,high,radius,power,pos,base,probes}
}
for(const [kind,budgets] of Object.entries(expected))for(const detail of [0,1,2]){
  for(let seed=0;seed<12;seed++)for(let pot=0;pot<budgets.length;pot++){
    const scale=seed%2?.79:1
    const spread=seed%2?.7:.5,height=seed%2?.55:.35
    const options={seed:Math.imul(seed+31,0x646ba59f),kind,detail,scale,height,spread}
    const run=(light,occlusion)=>sample(api=>(pot?pottedPlant:foliage)(api,0,0,0,{...options,light,occlusion}))
    const a=run(1,.27)
    assert.equal(a.count,budgets[pot][detail],kind+' '+detail+' vertex cost')
    assert.equal(a.probes,pot?24:12)
    const w=pot?(kind==='palm'?.77:.42)*scale:spread/2
    const h=pot?(kind==='palm'?2:.87)*scale:height
    assert(a.radius<=w+.002,kind+' radius '+a.radius)
    assert(a.high<=h+.002,kind+' height '+a.high)
    assert(a.low>-.005&&a.low<.011,kind+' base '+a.low)
    if(!seed){
      const b=run(.5,.27),c=run(1,.72)
      assert.deepEqual(a.pos,b.pos)
      assert.deepEqual(a.pos,c.pos)
      assert(Math.abs(a.power-2*b.power)<1e-6)
      assert(c.power<a.power)
    }
  }
}
for(const kind of ['beech','iron']){
  const p=sample(api=>plantStand(api,0,0,0,{kind}))
  assert.equal(p.base,kind==='iron'?.757:.37)
  assert(p.radius<.25&&p.low<.002&&p.low>-.001)
  assert(p.high>=p.base-.001)
}
console.log({checked,vertices,lights})
