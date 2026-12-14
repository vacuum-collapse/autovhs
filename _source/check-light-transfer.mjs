// Confirm that the actual exported weights predict withheld Cycles samples,
// and that gain stays bounded, linear, local and independent of the path.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {recoverBounce} from './dist/transfer.js'
import {lobbyBounce} from './dist/bounce.js'
const examples=[]
const {v}=build({id:0,seed:2578,examples,exportMesh:true})
const y=Buffer.from(lobbyBounce,'base64')
let count=0,j=0,error=0,raw=0
for(let i=0;i<v.length;i+=12){
 const m=v[i+6],pos=v[i+1],g=v[i+10]
 if(m>4&&m!==38&&m!==39)continue
 if(examples[i/12]&&pos>=5.63&&pos<10.63&&g<1.6){
   const target=Math.sqrt(.013+3.2*(y[j+1]/255)**2)
   const [a,b,n,c,d,oc,key,local]=examples[i/12]
   const gain=recoverBounce(g,v[i+2],n,Math.max(0,Math.exp(c)-.02),d*d,oc,key*key,local)
   assert(gain>=.28&&gain<=1.58)
   raw+=Math.abs(Math.sqrt(g)-target)
   error+=Math.abs(Math.sqrt(gain*g)-target)
   count++
 }
 j+=3
}
assert.equal(j,y.length)
assert.equal(count,43225)
assert(error/count<.024&&error<raw*.3)
console.log({count,raw:raw/count,estimated:error/count})
for(const [id,choose] of [[0,undefined],[13,'offices'],[13,'house'],[13,'forks'],[13,'school']]){
 const spec={id,choose,seed:15}
 const a=build({...spec,controls:{bounce:0}}),b=build(spec)
 assert.deepEqual(a.path,b.path)
 assert.deepEqual(a.i,b.i)
 assert.deepEqual(a.banks,b.banks)
 let changed=0
 for(let i=0;i<b.v.length;i+=12){
   for(let j=0;j<9;j++)assert.equal(a.v[i+j],b.v[i+j])
   const y=a.v[i+10],z=b.v[i+10]
   if(y!==z){
     assert([0,1,2,38,39].includes(b.v[i+6]))
     assert(z/y>.683&&z/y<1.256)
     if(b.v[i+1]>.005&&b.v[i+1]<b.depth-.005)changed++
   }
 }
 if(['offices','house','forks'].includes(choose))assert(changed>500)
 else assert.equal(changed,0)
 console.log(a.kind,changed)
}
