// The numbered fobs, clocks and carpet edges are room-specific geometry.
// Check both orientations, including an entry near the old outer wall.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {plan,at} from './dist/plan.js'
import {rays} from './mesh-rays.mjs'

const maintained={cleanliness:1,wear:0,age:0,disorder:0,clutter:0,ornament:0,density:0}
const disused={cleanliness:0,wear:1,age:1,disorder:1,clutter:1,ornament:1,density:1}
const floorTypes=new Set(),numbers=new Set(),clocks=new Set(),directions=new Set()
let probes=0,peak=0,fobs=0,letters=0,rooms=0
for(const [seed,entry,controls] of [[2592,8,maintained],[2592,-8,disused],[7,0],[845,0],
  [0,-5,maintained],[2578,6,disused],[21,-7],[18,8]]){
  const spec={id:5,seed,entry,controls,choose:'hotel'}
  const room=build(spec)
  const {v,i,opaque,custom:c}=room
  const label=seed+' from '+entry+' '
  peak=Math.max(peak,v.length/12)
  const {desk,doorA,doorB,decor}=c
  assert.equal(doorA.number,doorB.number,label+'room numbers')
  assert.equal(desk.roomFobs,2,label+'paired fobs')
  assert.equal(desk.books,Math.round(room.profile.clutter*desk.copies),label+'guest books')
  if(!room.profile.clutter)assert.equal(desk.mail,0,label+'cleared mail')
  fobs+=desk.keyCount
  assert.deepEqual(plan(spec).custom.suite,c.suite,label+'stable door schedule')
  numbers.add(String(doorA.number).length)
  clocks.add(desk.digit?'LED':'dial')
  directions.add(c.sign)
  floorTypes.add(decor.rug+4*decor.weave)
  assert(v.every(Number.isFinite),label+'non-finite vertex')
  let sleeves=0,gap=0,edge=0,marked=0
  for(let k=0;k<v.length;k+=12){
    const m=v[k+6]
    if(m===96)gap++
    if(m===53)sleeves++
    if(m===129)marked++
    if(m===216){
      if(Math.abs(v[k+8])!==1+decor.rug+4*decor.weave)assert.fail(label+'carpet')
      if(Math.abs(v[k+7])>1)assert.fail(label+'runner bounds')
      edge++
    }
  }
  assert(sleeves>0&&gap===4&&edge>12000&&marked>200,label+'missing detail')
  for(let k=0;k<opaque;k+=3){
    const material=v[i[k]*12+6]
    if(material===129)assert.fail(label+'decal depth')
    // Keep the drape mesh continuous across every brass clip. Each
    // triangle belongs to a single material including the heading tape.
    if(v[i[k+1]*12+6]!==material||v[i[k+2]*12+6]!==material)assert.fail(label+'split triangle')
  }
  letters+=marked/4
  const hit=rays(room)
  for(let d=.28;d<room.length-.28;d+=.17){
    const [x,y]=at(room,d),[u,w]=at(room,d+.025)
    const n=Math.hypot(u-x,w-y)
    for(const step of [-.25,0,.25]){
      const a=x+(w-y)*step/n,b=y-(u-x)*step/n
      const floor=hit([a,b,1.94],[a,b,-.06])
      assert(floor&&floor.t>.96,label+'walkway at '+a+', '+b+' '+JSON.stringify(floor))
      probes++
    }
  }
  rooms++
}
assert(clocks.size===2&&numbers.size===2&&directions.size===2&&floorTypes.size>=4)
console.log({rooms,probes,fobs,letters,peak})
