import assert from 'node:assert/strict'
import {plan,at,roundPath} from './dist/plan.js'
import {laundryRoute} from './dist/laundry.js'
import {linenMix,slingContact,slingTravel,makeSling} from './dist/linen-audio.js'
import {sectionMix,sectionPanels} from './dist/overlook.js'
import {reflections} from './dist/acoustic.js'

const near=(x,y,e=1e-8)=>assert(Math.abs(x-y)<e,`${x} vs ${y}`)
const controls={layout:'linked',weirdness:1,complexity:1,density:1}
function floor(seed,over={}){
  const r=plan({id:13,seed,entry:0,choose:'laundry',controls:{...controls,...over}})
  laundryRoute(r,0,roundPath)
  return r
}
let cases=0,cloth=0,press=0,poses=0
const heights=new Set()
for(let i=0;i<72;i++){
  const r=floor(i),c=r.custom,shop=c.annex
  assert(shop.bays.length>=2)
  assert.equal(linenMix({x:r.entry,y:12},c),undefined)
  for(const b of shop.bays){
    const f={id:r.id,kind:r.kind,x:b.c,y:b.Y,z:1.55,yaw:0}
    const mix=sectionMix(f,r)
    near(mix.roof,b.H)
    near(reflections(f,r,mix)[4].delay,(2*(b.H-f.z)+.12)/343)
    assert(mix.space>.27&&mix.space<.8&&mix.tail>.04&&mix.tail<.29)
    heights.add(b.H)
    const either=k=>linenMix({...f,y:b.A+k},c)
    near(either(-.00001).tail,either(.00001).tail,.00001)
    const panels=[]
    sectionPanels(f,r,mix,(...a)=>panels.push(a))
    for(const p of b.plants){
      if(f.z>p.z)continue
      const edge=panels.find(([x,y,u])=>x===p.x-p.rx&&u===2*p.rx&&Math.abs(Math.abs(y-p.y)-p.ry)<1e-8)
      assert(edge)
      near(Math.abs(edge[1]-p.y),p.ry)
      if(p.tag==='press'){
        near(edge[4],.862)
        press++
      }else if(p.tag==='rail'){
        assert(edge[4]<.44)
        cloth++
      }
    }
    const empty={...b,plants:[],bags:[]}
    const bare=linenMix(f,{annex:{...shop,bays:[empty]}})
    assert(bare.tail>=mix.tail&&bare.bright>=mix.bright)
    cases++
  }
}
assert.equal(heights.size,6)
assert(cloth>0&&press>0)
const plain=floor(2592,{layout:'original'})
assert(!plain.custom.annex)
assert.equal(sectionMix({kind:plain.kind,y:25},plain),undefined)
for(let i=0;i<3000;i++){
  const t=i*.01481+(i%2?43100:0)
  const u=Math.max(0,Math.min(1,(Math.sin(t*.3141593)+.534)/1.068))
  const p=slingTravel(t)
  near(p.x,1.17*(u*u*(3-2*u)-.5))
  near(p.v,(slingTravel(t+.0001).x-slingTravel(t-.0001).x)/.0002,.00002)
  assert(Math.abs(p.x)<=.585&&Math.abs(p.v)<.517)
  poses++
}
function take(r,mark,hz,late=false){
  const c=r.custom,p=c.annex?.conveyor
  const hits=[],poses=[]
  const carrier=makeSling({
    pan:()=>({}),gain:()=>({}),filter:()=>({}),
    position:(a,f)=>poses.push({t:f.t,...a}),
    ring:(...args)=>hits.push(args),rush:(...args)=>hits.push(args)
  })
  for(let j=late?hz:-hz;j<3*hz;j++){
    const progress=c.slingAt==null?r.length*.5+j/hz:c.slingAt+j/hz
    const [x,y]=at(r,progress)
    const t=mark+j/hz
    carrier({id:r.id,t,x,y,z:1.55,progress},t,c)
  }
  if(!hits.length)return 0
  for(const q of poses){
    near(q.x,p.x+slingTravel(q.t).x)
    near(q.y,p.y)
    near(q.z,p.z-.063)
  }
  const start=hits[0][0]
  assert(start>=mark&&start<mark+.83)
  assert(hits.every(x=>x[0]>=start&&x[0]<start+.49))
  if(hits.length>2)assert(Math.abs(slingTravel(start).v)>.096)
  return hits.length
}
const r=floor(2592)
assert(r.custom.slingAt!=null)
for(const hz of [15,30,60,120]){
  assert.equal(take(r,38.15,hz),6)
  assert.equal(take(r,35,hz),2)
  assert.equal(take(r,38.15,hz,true),0)
}
near(slingContact(5,4).lag,.201+4/343)
laundryRoute(r,1,roundPath)
assert.equal(take(r,138.9,30),6)
laundryRoute(r,2,roundPath)
assert.equal(take(r,240,30),0)
assert.equal(take(plain,30,30),0)
console.log({poses,cases,heights:heights.size,press,cloth})
