// Follow a single take through three visits. Include the dished washer
// glass, but skip the observation panes so a sight line from the clean
// side must cross the actual opening between posts.
import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {build} from './dist/build.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {fullLens} from './test-telephoto.mjs'
import {rays,sub,dot} from './mesh-rays.mjs'

let walks=0,probes=0,frames=0,views=0,peak=0
const mirrors=new Set()
for(const seed of [2592,2578,0,1,7,59101,3571908897,4194304]){
  const {first,choose}=opening(new URLSearchParams({seed,start:'laundry'}),{})
  const layout=itinerary(seed,first,choose,{layout:'original'}),rooms=[],traces={}
  for(let id=first-1;id<=first+5;id++){
    const prev=rooms.at(-1),kind=layout(id)
    const r=(kind==='laundry'?build:plan)({id,seed,choose:kind,entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0})
    if(kind==='laundry'){
      const hit=rays({...r,opaque:r.i.length})
      traces[id]=(a,b)=>hit(a,b,68)
      peak=Math.max(peak,r.v.length/12)
      mirrors.add(r.custom.sign)
      assert.ok(r.v.length/12<(r.custom.annex?380000:176000))
      assert.equal(r.custom.machines.length,5)
      assert.equal(r.v.filter((v,i)=>i%12===6&&v===68).length,16)
    }
    rooms.push(r)
  }
  for(const mild of [false,true]){
    globalThis.matchMedia=()=>({matches:mild})
    const heard=[],seen=new Set(),routes=[]
    const w=fullLens(seed,(key,d)=>{
      if(key==='route'&&['spin','recognise'].includes(d.kind))heard.push(d.kind)
    },first)
    let exit=false,prior
    for(let i=0;i<60*490;i++){
      const f=w.advance(1/60,rooms)
      frames++
      if(f.id===first+5){exit=true;break}
      const r=rooms[f.id-first+1]
      const {x,y,z,yaw,pitch,encounter:a}=f
      const label=[seed,mild,f.t.toFixed(2),r.kind,x.toFixed(2),y.toFixed(2)].join(' ')
      if(prior)assert.ok(Math.hypot(prior.x-x,prior.y-y-(prior.id===r.id?0:rooms[r.id-first].depth))<.17,label)
      prior=f
      if(r.kind!=='laundry'||y<.12)continue
      const trace=traces[f.id],c=r.custom,v=c.visit,[X,Y]=c.source
      if(!mild&&i%13===0&&y<r.depth-.24&&y>.25){
        for(const [u,b] of [[x,y],[x-.23,y],[x+.23,y],[x,y+.23],[x,y-.23]]){
          const h=trace([u,b,1.93],[u,b,-.033])
          assert.ok(h&&h.t>.971,label+' clearance '+JSON.stringify(h))
          probes++
        }
      }
      if(y>12.46&&y<12.67&&routes.length===v)routes.push(Math.sign((x-X)*c.sign))
      if(v===2){
        assert.ok(!f.drum&&!f.action&&c.silent&&a<0&&f.speed>.28,label)
        continue
      }
      assert.ok(f.drum&&!c.silent,label)
      const verify=(key,target,material,limit)=>{
        if(seen.has(key))return
        const eye=[x,y,z],d=sub(target,eye)
        const look=[Math.cos(pitch)*Math.sin(yaw),Math.cos(pitch)*Math.cos(yaw),Math.sin(pitch)]
        if(dot(d,look)<limit*Math.hypot(...d)||trace(eye,target)?.m!==material)return
        seen.add(key);views++
      }
      if(v===0&&a>.9&&a<2&&f.zoom>1.45)verify('spin',[X,Y,.823],104,.985)
      if(v===0&&a>3.32&&a<4.2)verify('off',[X+.5656,Y,1.5034],106,.981)
      if(v===0&&a>4.6&&a<5.12)verify('reverse',[X,Y,.823],104,.97)
      if(v===1&&a>.91&&a<3.1&&f.zoom>2.42&&y<5)verify('threshold',[X,Y,.823],104,.991)
      if(v===1&&f.action==='throughGlass'&&y>8.15&&y<9.78&&Math.abs(x-X)>4.4)
        verify('window',[X,Y,.823],104,.977)
    }
    assert.ok(exit,seed+' route stalled')
    assert.deepEqual(heard,['spin','recognise'])
    assert.deepEqual(routes,[-1,1,-1])
    assert.deepEqual([...seen],['spin','off','reverse','threshold','window'],[seed,mild,...seen].join(' '))
    walks++
  }
}
assert.equal(mirrors.size,2)
console.log({walks,frames,probes,views,peak})
