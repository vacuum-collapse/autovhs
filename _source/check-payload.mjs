// Verify the exact data the worker transfers to WebGL2. Use Node 24+
// for the additional independent half-float reference check.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {compress,halfBits} from './dist/payload.js'
import {materialCapacity} from './dist/palette.js'
import {random} from './dist/plan.js'
const rng=random(0xe9241)
const h=typeof Float16Array!=='undefined'?new Float16Array(1):null
const bits=h&&new Uint16Array(h.buffer)
for(let k=0;k<materialCapacity;k++){
  if(h){h[0]=k;assert.equal(h[0],k);assert.equal(halfBits(k),bits[0])}
  if(k)assert(halfBits(k)>halfBits(k-1))
}
for(let i=0;i<200000&&h;i++){
  const x=Math.fround((rng()-.5)*Math.pow(10,rng()*14-10))
  h[0]=x
  assert.equal(halfBits(x),bits[0])
}
const decode=x=>((x<<22)>>22)/511
let vertices=0,byteTotal=0,rawTotal=0,maxDN=0,small=0,maxE=0
for(const [id,choose] of [undefined,'glasshouse','bowling','municipal','salon','offices','columns','school','archive','below','pool','laundry','ramp','house','hotel','gallery','bathroom','atrium','assembly','shutter','concourse','sorting','forks','stairs','narrow','ferry','studio'].entries()){
  const args={id:id===0?0:13,seed:id===1?10:2592,choose}
  const a=build(args),v=a.v,n=v.length/12
  assert(a.i.BYTES_PER_ELEMENT===(n<65536?2:4))
  assert(a.i.every(i=>i<n))
  if(a.i.BYTES_PER_ELEMENT===2)small++
  const raw=v.byteLength+a.i.byteLength+a.banks.byteLength
  const indices=a.i,runs=a.runs,banks=a.banks
  compress(a)
  assert(a.packed&&a.v.byteLength===32*n)
  assert(a.i===indices&&a.runs===runs&&a.banks===banks)
  const f=new Float32Array(a.v.buffer),u=new Uint32Array(f.buffer),s=new Uint16Array(f.buffer)
  for(let i=0,j=0;i<v.length;i+=12,j+=8){
    if(f[j]!==v[i]||f[j+1]!==v[i+1]||f[j+2]!==v[i+2]||f[j+4]!==v[i+7]||f[j+5]!==v[i+8])assert.fail('position or UV changed')
    const word=u[j+3],scale=Math.max(1,Math.abs(v[i+3]),Math.abs(v[i+4]),Math.abs(v[i+5]))
    for(let k=0;k<3;k++){
      maxDN=Math.max(maxDN,Math.abs(decode(word>>>(10*k))-v[i+3+k]/scale))
      const q=v[i+9+k],code=s[2*j+12+k]
      if(code!==halfBits(q)||!Number.isFinite(q))assert.fail(choose+' invalid energy '+q)
      if(h){
        bits[0]=code
        maxE=Math.max(maxE,Math.abs(q-h[0])/Math.max(.000064,Math.abs(q)))
      }
    }
    if(s[2*j+15]!==halfBits(v[i+6]))assert.fail('changed material')
  }
  vertices+=n
  rawTotal+=raw
  byteTotal+=a.v.byteLength+a.i.byteLength+a.banks.byteLength
}
assert(maxDN<=.5/511+1e-8&&maxE<.0005)
assert(byteTotal<rawTotal*.8)
console.log({vertices,small,byteTotal,rawTotal,maxDN,maxE,halfReference:!!h})
