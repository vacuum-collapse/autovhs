import assert from 'node:assert/strict'
import {lotModel} from './dist/lot-kit.js'
import {lotBody,lotDrop,lotStable} from './dist/lot-contact.js'
import {lotSupported} from './dist/lot-skin.js'
import {lotBed,lotRect} from './dist/lot-fit.js'
import {lotsByName,turnLot} from './dist/lot-arrange.js'
import {debrisLots} from './dist/debris-kit.js'

// An old bow-lounger proxy used to give a book a perfectly level
// resting place 16 cm forward of the upholstered back. Keep the case
// even if the proxy changes. Also require a true contact to pass.
const seat=lotsByName['bow-lounger'],book=lotsByName['street-directory']
const proxy={...seat,cells:[[0,0,.2,.56,.6,.4],[0,.203,.608,.56,.246,.42]]}
const x=.2625517478374125,y=.0879000505568984
const rot=turnLot(Math.atan2(.837858148423,-.545888013351))
const a=lotDrop(lotBody(proxy,0,0),[])
const b=lotDrop(lotBody(book,x,y,rot),[a])
assert(lotStable([a,b]))
assert(!lotSupported(b))
const bed=lotBed({polygon:lotRect(0,0,3,3)})
assert(bed.drop(seat,0,0))
assert(!bed.drop(book,x,y,rot)?.bearing.some(p=>p.z>.799))
const library=lotBed({polygon:lotRect(0,0,3,3)})
assert(library.drop(lotsByName['tanker-desk'],0,0))
for(let i=0;i<6;i++)assert(library.drop(book,0,0,turnLot(i*.04)))
const all=[...Object.values(lotsByName),...debrisLots]
for(const item of all){
  const p=lotModel(item)
  assert(p===lotModel(item))
  assert(p.vertices.length>0&&p.indices.length>0)
  const q=lotDrop(lotBody(item,0,0),[])
  assert(lotSupported(q))
}
console.log('Skin check rejected invisible shelf, retained six books on a desk and checked',all.length,'renderable models')
