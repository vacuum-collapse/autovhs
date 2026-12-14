/** Export the same geometry, material assignments and 24 fps camera track
 * the WebGL player uses. Distances are in metres, Z is up. */
import fs from 'node:fs'
import {build} from '../../dist/build.js'
import {walker} from '../../dist/walker.js'
import {plan} from '../../dist/plan.js'
const seed=2578
const first=build({id:0,seed,entry:0,exportMesh:true}),next=plan({id:1,seed,entry:first.exit,last:first.kind,chairCount:1})
const walk=walker(seed,()=>{})
const {v,i,lights,walls,emitters,props,opaque}=first
const frames=[]
for(let j=0;j<15*24;j++){
  const f=walk.advance(1/72,[first,next])
  frames.push(f)
  for(let n=0;n<2;n++)walk.advance(1/72,[first,next])
}
fs.mkdirSync('cache',{recursive:true})
fs.writeFileSync('cache/points.raw',new Uint8Array(v.buffer))
fs.writeFileSync('cache/indices.raw',new Uint8Array(i.buffer,0,opaque*4))
fs.writeFileSync('cache/camera.json',JSON.stringify({seed,lights,walls,emitters,props,frames}))
console.log('vertices',v.length/12,'triangles',opaque/3,'frames',frames.length)
