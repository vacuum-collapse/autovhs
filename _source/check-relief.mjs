import assert from 'node:assert/strict'
import {lotModel,makeModel,shadeModel} from './dist/lot-kit.js'
import {lotRelief} from './dist/lot-relief.js'
import {lotsByName} from './dist/lot-arrange.js'
import {clericalLots} from './dist/lot-clerical.js'
import {debrisLots} from './dist/debris-kit.js'
const catalogue=[...Object.values(lotsByName),...clericalLots,...debrisLots]
assert.deepEqual(Object.keys(lotRelief).sort(),catalogue.map(m=>m.id).sort())
let edited=0,probes=0,lit=0,labels=0,minimum=1,most=0
for(const item of catalogue)for(let level=0;level<3;level++){
  const mesh=makeModel(item,level)
  const {vertices:v,indices}=mesh
  const pristine=v.slice()
  const changed=mesh.vertices.slice()
  changed[0]+=.001
  assert.equal(shadeModel(item.id,level,{vertices:changed,indices}),false)
  assert.equal(shadeModel(item.id,level,mesh),true,item.id+' needs a fresh visibility bake')
  // The actual luminous diffuser uses the generated shed kit. Repeat
  // each mesh with the same geometry and fresh emissive material.
  const diffuser=pristine.slice()
  for(let i=9;i<diffuser.length;i+=12)diffuser[i]=17
  const expected=diffuser.slice()
  assert(shadeModel(item.id,level,{vertices:diffuser,indices}))
  assert.deepEqual(diffuser,expected)
  lit+=diffuser.length/12
  assert.deepEqual(mesh,lotModel(item,level),item.id+' cached model')
  assert.equal(lotModel(item,level),lotModel(item,level))
  for(let i=0;i<v.length;i+=12){
    probes++
    for(const k of [0,1,2,3,4,5,7,9,10])assert.equal(v[i+k],pristine[i+k])
    const material=v[i+9]
    if(material===16){
      labels++
      for(const k of [6,7,8])assert.equal(v[i+k],pristine[i+k])
    }
    const ratio=v[i+11]/pristine[i+11]
    minimum=Math.min(minimum,ratio)
    assert(ratio>0.28&&ratio<=1)
    if(material===17)assert.equal(ratio,1)
    if(ratio<.995)edited++
    most=Math.max(most,1-ratio)
  }
}
console.log({catalogue:catalogue.length,probes,edited,lit,labels,minimum,most})
assert(probes>120000&&lit===probes&&labels>0&&edited>.35*probes&&minimum<.32)
