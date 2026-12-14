import {strict as assert} from 'node:assert'
import {plan,at,classicRooms,random} from './dist/plan.js'
import {walkingLine} from './dist/footpath.js'
import {decisions} from './dist/decisions.js'

const r=random(0xd887aa0b),rounds=Number(process.argv[2]||64)
let peak=0,gap=5,nearest=8,along=0,samples=0,moved=0,large=0,flip=0,turnMax=0
const examples=[]
for(let i=0;i<rounds;i++)for(const choose of classicRooms){
  const seed=Math.floor(r()*4294967296),id=13+i
  const controls={density:i%3===0?0:i%3===1?1:r(),complexity:r(),drift:i%3===0?1:r()}
  const a=plan({id,seed,choose,entry:12*r()-6,controls})
  const {marks}=decisions(a,()=>{},false)
  const route=walkingLine(a,marks),other=walkingLine(structuredClone(a),marks)
  assert.equal(walkingLine({...a,profile:{...a.profile,drift:0}},marks),null)
  for(const s of [0,a.length,...marks])assert.deepEqual(route(a,s),at(a,s))
  const total=Math.ceil(a.length/.092)
  let prev=null,max=0,lo=0,hi=0
  for(let j=0;j<=total;j++){
    const s=a.length*j/total,[x,y]=route(a,s),[A,B]=at(a,s)
    if(j%31===0)assert.deepEqual([x,y],other(a,s))
    const d=Math.hypot(x-A,y-B)
    if(prev){
      const speed=Math.hypot(x-A-prev[0],y-B-prev[1])*total/a.length
      turnMax=Math.max(turnMax,speed)
      assert(speed<.91,JSON.stringify({seed,choose,speed,s}))
    }
    prev=[x-A,y-B]
    samples++
    if(d>.15)moved++
    if(d>.4)large++
    const [C,D]=at(a,s+.033)
    const side=((x-A)*(D-B)-(y-B)*(C-A))/.033
    hi=Math.max(side,hi);lo=Math.min(side,lo)
    max=Math.max(max,d)
    for(const w of a.walls){
      if(w.z>1.3||w.Z<.1)continue
      const box=(x,y)=>Math.hypot(Math.max(w.x-x,0,x-w.X),Math.max(w.y-y,0,y-w.Y))
      const clear=box(x,y)
      if(clear<.44)assert(clear>=box(A,B)-.003,JSON.stringify({choose,seed,clear,s,w}))
      gap=Math.min(gap,clear)
      if(clear<.89&&d>.29)along++
    }
    for(const p of a.props){
      const clear=Math.hypot(p.x-x,p.y-y)
      if(!p.upside&&clear<.79)assert(clear>=Math.hypot(p.x-A,p.y-B)-.01)
      nearest=Math.min(nearest,clear)
    }
  }
  if(hi>.21&&lo<-.21)flip++
  peak=Math.max(peak,max)
  if(max>.68&&examples.length<3)examples.push({id,seed,choose,max,hi,lo})
}
assert(peak>.6&&flip>rounds&&large>samples*.009)
console.log({examples,rooms:rounds*classicRooms.length,samples,moved,large,flip,peak,gap,nearest,along,turnMax})
