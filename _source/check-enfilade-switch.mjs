import assert from 'node:assert/strict'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {plan} from './dist/plan.js'
import {readControls} from './dist/profile.js'
import {switchBox,lightSwitch} from './dist/enfilade-switch.js'

const {min,max,abs,hypot}=Math
const n=Number(process.env.PLANS)||288
const count={},materials=new Set()
const examples=new Map()
let installed=0,probes=0,maxMesh=0,minDepth=1,maxDepth=0,rooms=0,missing=0
for(let i=0;i<n;i++){
  const seed=2592+i
  const url=opening(new URLSearchParams({seed,start:'enfilade'}),{})
  const controls=readControls(new URLSearchParams(i%3!==2?'':i%4?
    'complexity=1&weirdness=1&wear=1&rubble=1':'material=wood&ornament=1&rubble=0'))
  const next=itinerary(seed,url.first,url.choose,controls)
  const id=url.first
  const room=plan({id,seed,choose:next(id),part:next.part(id),controls})
  const p=room.profile,A=room.custom.apartment
  let vertices=0
  for(const q of [...A.vestibules,...A.rooms]){
    let fittings=0
    rooms+=!q.vestibule&&!q.annex
    for(const f of q.faces){
      const g=A.links[f.gate]
      const site=switchBox(q,f,g,p)
      if(!site)continue
      assert.equal(g.id,q.outgoing)
      assert(!q.vestibule&&!g.sill)
      assert.deepEqual(site,switchBox(q,f,g,p))
      fittings++
      const {x,y,z,u,finish,w,height}=site
      const type=site.missing?'strap':finish
      assert(!site.missing||p.rubble>0)
      if(site.missing)missing++
      if(!Object.keys(controls).length&&!examples.has(type))examples.set(type,[seed,q.id])
      count[type]=(count[type]||0)+1
      const api={
        light:()=>[1,1,1],
        vert([X,Y,Z],N,m,s,t,c){
          const U=(X-f.x)*f.ux+(Y-f.y)*f.uy
          const D=(X-f.x)*f.nx+(Y-f.y)*f.ny
          assert(Number.isFinite(X+Y+Z+s+t+c[0]+c[1]+c[2]))
          assert(abs(hypot(...N)-1)<.001,'surface normal')
          assert(0<D&&D<.071,seed+' clip '+D)
          assert(U>(f.min??-f.w/2)+.052&&U<(f.max??f.w/2)-.052)
          assert(abs(U-f.u)>g.width/2+.143)
          assert(abs(U-u)<w/2+.009&&abs(Z-z)<height/2+.011)
          assert(Z>1.084&&Z<q.h-.317)
          minDepth=min(minDepth,D);maxDepth=max(maxDepth,D)
          materials.add(m)
          probes++
          return vertices++
        },
        quad(...args){assert(args.every(v=>Number.isInteger(v)&&v>=0&&v<vertices))}
      }
      if(installed<72||!examples.has(type)||site.missing||site.count>1)
        lightSwitch(api,q,f,g,p)
      installed++
    }
    assert(fittings<=1)
  }
  maxMesh=max(maxMesh,vertices)
}
assert(installed>rooms*.73&&missing>0&&Object.keys(count).length===5)
assert(maxMesh<8000)
console.log({installed,rooms,count,examples:Object.fromEntries(examples),materials:[...materials],probes,maxMesh,minDepth,maxDepth})

