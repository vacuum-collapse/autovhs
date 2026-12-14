import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {printRegister,wheatFinish,broadloomFinish} from './dist/paper.js'

const {width:firstRow,first,second,span,lead,repeat,cross}=printRegister
assert(first>188&&first+span<624,'first length crosses an old physical joint')
assert(second>628&&second+span<firstRow-20,'second length outside right clean cut')
assert(lead>0&&lead+repeat+cross<firstRow-16,'incomplete row in the upper splice')
assert(wheatFinish.includes('textureGrad(wallpaper')&&broadloomFinish.includes('normalize(weights)'))
// Test the exact printable sheet. Reading the image is optional for
// hosts that only have Node. A substitute texture must be registered
// again, irrespective of how similar the album thumbnail might look.
const picture=spawnSync('magick',['dist/map0.webp','-channel','G','-separate','+channel','-depth','8','gray:-'],{maxBuffer:3000000})
if(picture.error?.code==='ENOENT'){
  console.log('ImageMagick unavailable, checked registration limits only.')
}else{
  const sheet=picture.stdout
  assert.equal(picture.status,0)
  assert.equal(sheet.length,firstRow*firstRow)
  let raw=0,join=0,near=0,reserve=0,count=0
  for(const start of [first,second]){
    for(let i=0;i<span;i++){
      const x=Math.floor(start)+i
      const value=y=>sheet[x+y*firstRow]
      const film=y=>{
        const k=((y%repeat)+repeat)%repeat
        const t=Math.min(1,k/cross)
        const f=t*t*(3-2*t)
        const p=lead+k
        return f===1?value(p):value(p)*f+value(p+repeat)*(1-f)
      }
      assert.equal(film(0),film(repeat))
      assert.equal(film(-3),film(2*repeat-3))
      raw+=Math.abs(value(firstRow-1)-value(0))
      join+=Math.abs(film(-1)-film(0))
      for(let j=0;j<cross;j++){
        near+=Math.abs(film(j)-film(j+1))/cross
        reserve+=Math.abs(film(j+255)-film(j+254))/cross
      }
      count++
    }
  }
  console.log('Mean absolute green-channel jumps', {pixels:count,uncut:raw/count,boundary:join/count,overlap:near/count,elsewhere:reserve/count})
  assert(join<raw*.7&&Math.abs(join/reserve-1)<.25)
  assert(Math.abs(near/reserve-1)<.22)
}
let worst=0,reach=0
const add=(a,b)=>a.map((v,i)=>v+b[i])
// A contribution is keyed by a grid vertex. Compare both approaches
// to the horizontal and vertical grid lines, including negative cells.
function nap(x,y){
  const u=Math.floor(x),v=Math.floor(y),a=x-u,b=y-v
  const w=[1-Math.max(a,b),Math.abs(a-b),Math.min(a,b)].map(t=>t*t*(3-2*t))
  const length=Math.hypot(...w)
  const ids=[[0,0],a>=b?[1,0]:[0,1],[1,1]]
  const field=new Map()
  ids.forEach(([s,t],i)=>{
    reach=Math.max(reach,.305*Math.max(Math.abs(s-a),Math.abs(t-b))+.295*.5)
    field.set(add([u,v],[s,t]).join(','),w[i]/length)
  })
  return field
}
for(let i=-1000;i<1000;i++){
  const t=i*.00315
  const f=(a,b)=>{
    for(const k of new Set([...a.keys(),...b.keys()]))worst=Math.max(worst,Math.abs((a.get(k)||0)-(b.get(k)||0)))
  }
  f(nap(t,1e-8),nap(t,-1e-8))
  f(nap(-2-1e-8,t),nap(-2+1e-8,t))
  f(nap(t,t+1e-8),nap(t,t-1e-8))
}
console.log('Nap', {worst,reach})
assert(worst<2e-7&&reach<.46)
