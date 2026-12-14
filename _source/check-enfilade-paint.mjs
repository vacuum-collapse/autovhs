import assert from 'node:assert/strict'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {plan} from './dist/plan.js'
import {readControls} from './dist/profile.js'
import {dyeBook} from './dist/dyes.js'
import {orderFinish,paintFan} from './dist/enfilade-paint.js'
import {build} from './dist/build.js'

const base={cloth:[.193,.137,.107],wall:[.711,.646,.553],wood:[.221,.184,.076],
  trim:[.493,.481,.437],arch:[.311,.242,.193],floor:[.236,.168,.141],plaster:[.847,.812,.654]}
const hues=Object.keys(dyeBook),runs=new Set(),halls=new Set(),natural=new Map()
const distance=(a,b)=>a.reduce((s,v,i)=>s+(v-b[i])**2,0)
const channels=Object.keys(base),charged=new Set()
function start(seed,query=''){
  const url=opening(new URLSearchParams({seed,start:'enfilade'}),{})
  const controls=readControls(new URLSearchParams(query))
  const next=itinerary(seed,url.first,url.choose,controls)
  const id=url.first
  return {id,seed,choose:next(id),part:next.part(id),controls}
}
let colours=0,comparisons=0,booklets=0,samples=0,generated=0
for(let i=0;i<168;i++){
  const seed=2491+i,name=hues[i%hues.length],u=start(seed)
  const room=plan(u),A=room.custom.apartment
  if(room.profile.colour){
    if(!natural.has(room.profile.hue))natural.set(room.profile.hue,seed)
    assert(room.profile.colour>=.53&&room.profile.colour<=1)
    colours++
  }
  const dyed=plan(start(seed,'hue='+name))
  const profile=dyed.profile
  assert.equal(profile.hue,name)
  assert.equal(profile.colour,.94)
  assert.deepEqual(dyed.custom.apartment,A,seed+' plan moved')
  assert.deepEqual(dyed.custom.debris,room.custom.debris,seed+' pile changed')
  assert.deepEqual(dyed.custom.practicals,room.custom.practicals,seed+' light tint')
  assert.deepEqual(dyed.path,room.path,seed+' route moved')
  const last=Object.fromEntries(channels.map(k=>[k,-Infinity]))
  for(const q of [...A.rooms,...A.vestibules]){
    if(!q.vestibule)halls.add(q.floor)
    const result=orderFinish(profile,A,q,base)
    if(q.vestibule){assert.equal(result,base);continue}
    const cut={...profile,material:'yellow'}
    assert.equal(orderFinish(cut,A,q,base),base)
    assert.equal(orderFinish({...profile,colour:0},A,q,base),base)
    assert.equal(orderFinish({...profile,classic:true},A,q,base),base)
    assert.equal(result.stock.level,q.annex?1:q.id/(A.n-1))
    for(const k of channels){
      const diff=distance(result[k],base[k])
      assert(diff>=last[k]-1e-8,seed+' '+k+' moved backwards')
      assert(result[k].every(v=>v>=0&&v<=1&&Number.isFinite(v)))
      last[k]=diff
      comparisons++
      if(q.id===A.n-1&&diff>.013)charged.add(k)
    }
  }
  runs.add(profile.paintRun)
  if(i>=28)continue
  const heading=i%4*Math.PI*.5
  const stock=orderFinish(profile,A,A.rooms[i%A.n],base).stock
  const co=Math.cos(heading),si=Math.sin(heading)
  const point=[.532*co+.147*si,.532*si-.147*co,.452]
  let high=0,low=1,count=0
  paintFan({
    vert([x,y,z]){
      const u=x*co+y*si,d=x*si-y*co
      assert(u<.678&&u>.391&&Math.abs(d)<.312,seed+' fan clipped '+[u,d])
      low=Math.min(low,z);high=Math.max(high,z)
      samples++
      return count++
    },
    light(){return [1,1,1]},
    quad(){},face(){},letter(){}
  },point,heading,stock,A.home)
  assert(low===.452&&high<.466&&count>160)
  booklets++
}
assert(runs.size===4&&charged.size===7&&colours>18&&natural.size>=5)
if(!process.env.NO_MESH){
  for(const [seed,hue] of [[2592,'red'],[2596,'green']]){
    const wet=build(start(seed,'hue='+hue+'&colour=1&clutter=1'))
    const dry=build(start(seed,'hue=neutral&clutter=1'))
    assert(wet.v.every(Number.isFinite)&&wet.v.length>=dry.v.length)
    let pigment=0
    for(const room of [wet,dry]){
      const m=[]
      for(let i=0;i<room.v.length;i+=12){
        const id=room.v[i+6]
        if(id===660||id===661||id===662||id===677)m.push(room.v[i+9])
      }
      assert(m.length>500)
      if(room===wet)wet.tones=m
      else{
        assert.equal(m.length,wet.tones.length)
        for(let i=0;i<m.length;i++)if(Math.abs(m[i]-wet.tones[i])>.007)pigment++
      }
      generated+=room.v.length/12
    }
    assert(pigment>274,seed+' no dyed wall')
    global.gc?.()
  }
}
console.log({colours,natural:[...natural],runs:[...runs],halls:[...halls],comparisons,booklets,samples,generated})

