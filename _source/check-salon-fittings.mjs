// Geometry and timing checks for curtain cuts and the six lock sets.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {compress,halfBits} from './dist/payload.js'
import {handleDrop,lockStyle} from './dist/salon-lock.js'
import {salonAngle} from './dist/salon.js'

const {abs,hypot,sin,cos,min,max}=Math
const styleSet=new Set(),clothSet=new Set()
let spindles=0,curtains=0,rollers=0,samples=0,total=0,peak=0,caps=0
for(const seed of [2592,2594,2595,2600,2586]){
  const mesh=build({id:13,seed,choose:'salon',controls:{layout:'original'}})
  const {v,custom:c,runs,i}=mesh
  const leafSet=new Set(),ends=new Set()
  styleSet.add(lockStyle(c))
  const held=new Set()
  const n=v.length/12
  const clear=Array.from({length:6},()=>[Infinity,-Infinity])
  const coverage=new Float32Array(n*6).fill(Infinity)
  let cloth=0,iron=0,hardware=0
  for(let k=0;k<runs.length;k+=8){
    for(let j=runs[k];j<runs[k+1];j++){
      const index=i[j],m=v[index*12+6]
      if(m===826||m>=161&&m<=176&&(m-161)%3===0){
        for(let q=0;q<3;q++){
          const p=index*6+q,center=runs[k+2+q],range=runs[k+5+q]
          coverage[p]=min(coverage[p],v[index*12+q]-center+range)
          coverage[p+3]=min(coverage[p+3],center+range-v[index*12+q])
        }
      }
    }
  }
  for(let k=0;k<v.length;k+=12){
    const x=v[k],y=v[k+1],z=v[k+2],m=v[k+6],u=v[k+7],b=v[k+8]
    if(!Number.isFinite(x+y+z+m+u+b+v[k+3]+v[k+4]+v[k+5]+v[k+9]+v[k+10]+v[k+11])){
      throw Error('Non-finite vertex in '+seed+' at '+k/12)
    }
    const p=k/2
    if(m===826){
      cloth++
      const head=u>5.5,style=Math.floor((u-(head?6:0))/2)
      const d=(c.c-x)*c.sign+c.half
      clothSet.add(style)
      assert(style>=0&&style<=2&&d>.003&&d<.667)
      if(head)continue
      if(b>.977){
        assert(z>.001&&z<.171,seed+' hem at '+z)
        assert(d>.198,seed+' hem touches radiator')
        const id=y<c.hinge?0:1,base=id?c.hinge:c.hinge-c.run
        const local=(y-base)*c.bays/c.L
        const bay=Math.floor(local)
        ends.add(id+':'+bay+':'+(local-bay>.5))
        assert(local>0&&local<c.bays)
      }
      if(b>.54){
        const margin=c.sign>0?coverage[p]:coverage[p+3]
        if(margin<.026||coverage[p+5]<.007)caps++
      }
    }
    if(m===827){
      iron++
      assert(z>-.001&&z<.591)
    }
    if(!(m>=161&&m<=176&&(m-161)%3===0&&u>5.5))continue
    hardware++
    const leaf=(m-161)/3
    leafSet.add(leaf)
    const X=c.c+c.sign*c.pitch*(leaf<2?1:leaf<4?-1:0)
    const side=c.sign*(leaf%2?-1:1)
    const start=c.motions[leaf][0]
    const axis=X+.076*side,pivot=X+.896*side
    const a=u-6
    assert(abs(z-b-1.006)<.000003)
    assert(abs(x-a-axis)<.000003)
    const sep=c.hinge-y-.028
    held.add(leaf+':'+(sep>0))
    assert(abs(sep)>.041&&abs(sep)<.144)
    const r=hypot(a,b)
    for(const age of [-.25,-.136,0,.016,.184,.441,.551,3,7,22]){
      const angle=-side*handleDrop(leaf,age)
      const hinge=-side*salonAngle(leaf,start+age)
      const ca=cos(angle),sa=sin(angle),cs=cos(hinge),sn=sin(hinge)
      const A=ca*a-sa*b,B=sa*a+ca*b
      assert(abs(hypot(A,B)-r)<.000001)
      const h=axis+A-pivot,j=y-c.hinge
      const U=pivot+cs*h-sn*j,V=c.hinge+cs*j+sn*h
      const P=pivot+cs*(axis-pivot)-sn*j,Q=c.hinge+cs*j+sn*(axis-pivot)
      assert(abs(hypot(U-P,V-Q,B)-r)<.000001)
      const dz=B-b
      assert(U-x>=-coverage[p]-.002&&U-x<=coverage[p+3]+.002)
      assert(V-y>=-coverage[p+1]-.002&&V-y<=coverage[p+4]+.002)
      if(dz< -coverage[p+2]-.002||dz>coverage[p+5]+.002)caps++
      clear[leaf][0]=min(clear[leaf][0],1.006+B)
      clear[leaf][1]=max(clear[leaf][1],1.006+B)
      samples++
    }
  }
  assert.equal(ends.size,4*c.bays)
  assert.equal(leafSet.size,6)
  assert.equal(held.size,12)
  for(const [a,b] of clear)assert(a>.909&&b<1.068)
  for(let j=0;j<6;j++){
    assert.equal(handleDrop(j,-.218),0)
    assert.equal(handleDrop(j,.016),j%2?.314:.436)
    assert.equal(handleDrop(j,.539),0)
  }
  compress(mesh)
  const f=new Float32Array(mesh.v.buffer),h=new Uint16Array(mesh.v.buffer)
  for(let i=0;i<n;i++){
    const k=12*i,m=v[k+6]
    if(m<160||m>185&&m<810||m>829)continue
    assert.equal(h[16*i+15],halfBits(m))
    assert.equal(f[8*i+4],v[k+7])
    assert.equal(f[8*i+5],v[k+8])
  }
  console.log({seed,n,hardware,cloth,iron,caps})
  total+=n;peak=max(peak,n)
  spindles+=hardware;curtains+=cloth;rollers+=iron
  global.gc?.()
}
assert.equal(styleSet.size,3)
assert.equal(clothSet.size,3)
assert(peak<325000)
assert.equal(caps,0)
console.log({total,peak,spindles,curtains,rollers,samples,caps})
