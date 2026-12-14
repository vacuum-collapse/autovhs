import assert from 'node:assert/strict'
import {queueVisit,visitAge} from './dist/cue-order.js'

function permutations(a){
  if(a.length<2)return [a]
  return a.flatMap(x=>permutations(a.filter(y=>y!==x)).map(rest=>[x,...rest]))
}
let schedules=0
for(const marks of [...permutations([0,400,800,1200]),[0,400],[200,0]]){
  const queue=marks.flatMap((mark,visit)=>[.273,.961,1.53].map(t=>({visit,mark,at:mark+t})))
  for(const [i,mark] of marks.entries()){
    for(const delta of [0,.001,.34,1,7.23,69.94]){
      const t=mark+delta,j=queueVisit(queue,t)
      assert.equal(j,i)
      for(const q of queue){
        const age=visitAge(q,t,j,-1)
        if(q.visit>i)assert.equal(age,-1)
        if(q.visit<i)assert.equal(age,Infinity)
        if(q.visit===i)assert.equal(age,t)
      }
    }
  }
  assert.equal(queueVisit(queue,-1),-1)
  schedules++
}
assert.equal(visitAge({visit:3,waterClock:true},1200.34,4,2.1),2.1)
assert.equal(visitAge({visit:3,waterClock:true},1200.34,2,2.1),-1)
assert.equal(queueVisit([],125),-1)
assert.equal(visitAge({at:1.168},35,-1,12),35)
console.log({schedules})
