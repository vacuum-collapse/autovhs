// Dense clearance probes on the extractor before and after the brake.
// Verify the real mesh down to normals and the dry return through the seal.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {opening} from './dist/opening.js'
import {rays} from './mesh-rays.mjs'
import {drumVS} from './dist/drum.js'
import {printUV} from './dist/printing.js'
const spin=5.277876
const seeds=[2592,4,0,13]
let points=0,probes=0,maxRadius=0,depth=[1,0],front=0,back=0
let glass=0,programs=new Set(),peak=0,reverses=0
const step=(a,b,x)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
assert(drumVS.includes('if(encounter>1500.)theta=0.'))
assert(drumVS.includes('if(encounter>1500.){d=vec2(0.)'))
for(const seed of seeds){
  const {first}=opening(new URLSearchParams({seed,start:'laundry'}),{})
  const r=build({id:first,seed,entry:0,choose:'laundry'})
  const [X,Y]=r.custom.source
  const {v,i,opaque}=r
  assert(v.length/12<(r.custom.annex?380000:176000))
  peak=Math.max(peak,v.length/12)
  const masks=new Set()
  for(let j=0;j<i.length;j++){
    const m=v[12*i[j]+6]
    if(m===104||m===105){
      assert(j>=opaque,'door in opaque pass')
      glass++
    }
  }
  for(let j=0;j<v.length;j+=12){
    const m=v[j+6]
    if(m===601)for(const kind of ['hydra40','hydra45']){
      const [u,t]=printUV(kind,0,0)
      if(Math.hypot(u-v[j+7],t-v[j+8])<1e-5)programs.add(kind)
    }
    assert(m!==85,'old terminal text in linen service')
    if(m<855||m>859)continue
    masks.add(m)
    const x=v[j]-X,z=v[j+2]-.823,b=v[j+1]-Y
    const radius=Math.hypot(x,z)
    maxRadius=Math.max(radius,maxRadius)
    assert(radius<.335&&b>0&&b<.793,[x,z,b,m,radius])
    assert(Math.abs(Math.hypot(v[j+3],v[j+4],v[j+5])-1)<.001,'cloth normal '+[j,m,x,z,b])
    depth=[Math.min(depth[0],b),Math.max(depth[1],b)]
    points++
    if(seed!==2592)continue
    for(let k=0;k<57;k++){
      const age=k*.105,c=Math.min(.9,Math.max(0,age-1.5))
      const turn=Math.min(age,1.5)+c*(1-c/1.8)
      const theta=-spin*(7.5+turn)+2.513274*step(4.3,5.1,age)
      const drop=step(.55,2.38,age)-.51*step(4.3,4.92,age)+.51*step(5,5.73,age)
      const lag=.45+.55*Math.sin(6.283*v[j+7]+(m-855)*2.09)
      const h=b+.022*drop*lag
      const u=x*Math.cos(theta)-z*Math.sin(theta)
      let w=z*Math.cos(theta)+x*Math.sin(theta)
      w-=(.109+drop*(.342+.091*lag))*(w+Math.sqrt(Math.max(.002,.1122-u*u)))
      assert(h<.793&&h>0&&Math.hypot(u,w)<.336,'clearance '+[k,m,u,w,h])
      probes++
    }
  }
  assert.equal(masks.size,5)
  const opaqueRay=rays(r)
  const dead=new Uint32Array(opaque)
  let n=0
  for(let j=0;j<opaque;j+=3){
    const m=v[12*i[j]+6]
    if(m<855||m>859)for(let k=j;k<j+3;k++)dead[n++]=i[k]
  }
  const empty=rays({v,i:dead.subarray(0,n),opaque:n})
  const eye=[X,Y-1.65,.823]
  for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++){
    const goal=[X+j*.038,Y+1.123,.823+k*.038]
    const loaded=opaqueRay(eye,goal),still=empty(eye,goal)
    assert(loaded&&loaded.m>=855&&loaded.m<=859,'real load sightline '+[seed,j,k,loaded?.m])
    assert.equal(still?.m,860,'empty basket '+[seed,j,k,still?.m])
    front++;back++
  }
  assert(opaqueRay([X+.5656,Y-.38,1.5034],[X+.5656,Y,1.5034])?.m===106)
  reverses++
}
assert.equal(programs.size,2)
assert(peak<380000)
console.log({points,probes,maxRadius,depth,front,back,glass,programs,reverses,peak})
