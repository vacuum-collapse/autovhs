// A bookmarked room starts as a light plan. Regular playback also gets
// a floor survey from the builder. Both must produce identical footage.
import assert from 'node:assert/strict'
import {location} from './test-opening.mjs'
import {entrances} from './dist/opening.js'
import {walkingLine} from './dist/footpath.js'
import {flightLine,routeBuffers} from './dist/flight-path.js'
import {takes} from './dist/scenarios.js'
import {decisions} from './dist/decisions.js'

let walks=0,runs=0,bytes=0,pushes=0
for(const start of entrances)for(const seed of [2592,13,91]){
  const {room,first}=location(start,seed,{panic:0,drift:1})
  const copy=structuredClone(room)
  if(seed===13)flightLine(copy) // Some furniture builds already test this line.
  const transfer=routeBuffers(copy)
  bytes=Math.max(bytes,transfer.reduce((n,a)=>n+a.byteLength,0))
  const live=structuredClone(copy,{transfer})
  assert(transfer.every(a=>a.byteLength===0))
  if(start==='laundry')assert.equal(live.routeData,undefined)
  const mild=seed%2===1
  const {marks}=decisions(room,()=>{},mild,takes(seed,first)(room))
  const a=walkingLine(room,marks,mild),b=walkingLine(live,marks,mild)
  const c=flightLine(room),d=flightLine(live)
  assert.deepEqual(c?.pushes,d?.pushes)
  pushes+=c?.pushes.length||0
  for(let s=-.1;s<room.length+.2;s+=.121){
    if(a||b){assert.deepEqual(a(room,s),b(live,s));walks++}
    if(c||d){assert.deepEqual(c(room,s),d(live,s));runs++}
  }
}
assert(bytes>0&&walks>10000&&runs>10000&&pushes>0)
console.log({walks,runs,pushes,bytes})
