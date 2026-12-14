import assert from 'node:assert/strict'
import {reflectionPlan,reflectiveFloor} from './dist/varnish.js'

function section(kind,at=0,stock=0){
  return {kind,offset:at,depth:30,mesh:{water:kind==='pool'?6:0,waxed:reflectiveFloor({kind},stock)}}
}
const [pool,hall,house,bath]=['pool','municipal','house','bathroom'].map(k=>section(k))
for(const name of ['offices','columns','lobby','hotel','museum']){
  assert.deepEqual(reflectionPlan([section(name)],9,1),[0,0])
}
for(const name of ['salon','municipal','school','atrium','laundry']){
  const room=section(name)
  assert.deepEqual(reflectionPlan([room],12,.5),[0,.5])
  assert.deepEqual(reflectionPlan([room],-17,1),[0,0])
  assert.deepEqual(reflectionPlan([room],47,1),[0,0])
  assert.deepEqual(reflectionPlan([room],0,0),[0,0])
}
for(const stock of [2,3,4])assert.deepEqual(reflectionPlan([section('columns',0,stock)],0,1),[0,1])
assert.deepEqual(reflectionPlan([pool],0,0),[.084,0])
assert.deepEqual(reflectionPlan([pool],0,1),[.084,1])
assert.deepEqual(reflectionPlan([house],12,1),[.016,1])
assert.deepEqual(reflectionPlan([bath],12,1),[.01,1])
assert.deepEqual(reflectionPlan([hall,section('pool',30)],20,1),[.084,1])
let count=0
for(const [a,b] of [['school','pool'],['house','bathroom'],['house','laundry'],['municipal','gallery']]){
  const visible=[section(a),section(b,30)]
  for(const scale of [0,.5,1]){
    let z=0,coat=0
    for(let i=0;i<=6000;i++){
      const y=i*.01
      const [water,amount]=reflectionPlan(visible,y,scale)
      assert(water>=0&&water<=.084&&amount>=0&&amount<=scale)
      // No jump at either side of the door. The plane may move at up
      // to 21 mm per metre when a swimming pool comes into view.
      if(i){
        assert(Math.abs(water-z)<.00025)
        assert(Math.abs(amount-coat)<.0015)
      }
      z=water;coat=amount;count++
    }
  }
}
console.log(count,'reflection probes including shared water and wax targets')
