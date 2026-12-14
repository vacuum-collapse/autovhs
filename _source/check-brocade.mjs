// node check-brocade.mjs — exercise the original print plates without GL.
// ImageMagick, when installed, also verifies every packed ink value.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {printPlates} from './art/brocade.mjs'

const width=1024,filename='dist/map9.webp'
const file=readFileSync(filename)
assert.equal(file.toString('ascii',0,4),'RIFF')
assert.equal(file.toString('ascii',8,16),'WEBPVP8L','lossy colour subsampling would mix the designs')
assert.equal(file.readUInt32LE(4),file.length-8)
assert.equal(file[20],0x2f)
const dimensions=file.readUInt32LE(21)
assert.equal((dimensions&0x3fff)+1,width)
assert.equal((dimensions>>>14&0x3fff)+1,width)
const raw=printPlates()
assert.equal(raw.length,width*width*3)
const dx=317,dy=499,shifted=printPlates(dx,dy)
let max=0,changed=0
for(let y=0;y<width;y++)for(let x=0;x<width;x++){
  const i=3*(y*width+x)
  const j=3*(((y+dy)%width)*width+(x+dx)%width)
  for(let k=0;k<3;k++){
    const d=Math.abs(raw[i+k]-shifted[j+k])
    if(d)changed++
    max=Math.max(max,d)
  }
}
// Subpixel ties at exact half-sample coordinates can round to either side.
assert(max<=20&&changed<200,'print is discontinuous across the repeat boundary: '+[max,changed])
for(const [k,name] of ['trellis','damask','botanical'].entries()){
  const m=(k+1)%3,n=width*width
  let sum=0,square=0,other=0,otherSquare=0,cross=0,levels=new Set()
  for(let i=0;i<raw.length;i+=3){
    const a=raw[i+k]/255,b=raw[i+m]/255
    sum+=a;square+=a*a;other+=b;otherSquare+=b*b;cross+=a*b
    levels.add(raw[i+k])
  }
  const mean=sum/n,deviation=Math.sqrt(square/n-mean**2)
  const r=(cross/n-mean*other/n)/(deviation*Math.sqrt(otherSquare/n-(other/n)**2))
  assert(mean>.09&&mean<.52&&deviation>.15&&levels.size>35)
  assert(Math.abs(r)<.14,'ink plates are correlated')
  console.log(name,{coverage:mean.toFixed(3),levels:levels.size,r:r.toFixed(3)})
}
const decoded=spawnSync('magick',[filename,'-depth','8','rgb:-'],{maxBuffer:raw.length+4096})
if(decoded.error?.code==='ENOENT')console.log('Install ImageMagick 7 to compare decoded pixels as well.')
else{
  assert.equal(decoded.status,0,decoded.stderr?.toString())
  assert(raw.equals(decoded.stdout),'the shipped wallcovering differs from the original plates')
  console.log('Lossless round trip matched all',raw.length,'ink values.')
}
