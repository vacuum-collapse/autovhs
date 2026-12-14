// Test the live Tape Lab net, its bounded grid and the recorder's handling
// of consecutive fields and paused changes. Draws are rasterized separately.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {readFilm,filmStock,filmSearch} from './dist/stock.js'
import {weights} from './dist/film-weights.js'
import {recorder} from './dist/tape.js'

const hash=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
assert.equal(hash('dist/film-weights.js'),'d4733cada4134c0207739c645f33465b190931207cb7b12b70782aad2451d9e3')
assert.equal(hash('dist/film.js'),'cc60db70af897c71a06c49f013e8a197948e6a5fbe11c28a8f18e414c534a24b')
const n=weights.flat(Infinity)
assert.equal(n.length,1156)
assert(n.every(Number.isFinite))
const parse=search=>readFilm(new URLSearchParams(search))
assert.equal(filmStock(parse(''),false),'fluorescent')
assert.equal(filmStock(parse(''),true),'original')
assert.equal(filmStock(parse('look=tungsten&clean'),true),'tungsten')
assert.equal(filmStock(parse('look=unknown'),false),'fluorescent')
assert.equal(parse('strength=999').strength,1)
assert.equal(parse('strength=-.01').strength,0)
assert.equal(parse('strength=0').strength,0)
assert.equal(parse('strength=NaN').strength,1)
assert.equal(parse('look=original&split').split,false)
assert.equal(parse('').transfer,'potato')
assert.equal(parse('transfer=nostalgia').transfer,'potato')
assert.equal(parse('tapeAudio=0').tapeAudio,0)
assert.equal(parse('tapeAudio=NaN').tapeAudio,1)
assert.equal(parse('tapeAudio=3').tapeAudio,1)
assert.equal(parse('tapeAudio=-.2').tapeAudio,0)
for(const transfer of ['camera','direct','copy','potato']){
  const p=parse('look=original&transfer='+transfer),q=new URLSearchParams()
  assert.equal(p.transfer,transfer)
  filmSearch(q,p)
  assert.deepEqual(readFilm(q),p)
}
for(const look of ['fluorescent','tungsten','original','auto']){
  for(const strength of [0,.45,1])for(const split of [false,true]){
    const p=parse('look='+look+'&strength='+strength+(split?'&split':''))
    const q=new URLSearchParams()
    filmSearch(q,p)
    assert.deepEqual(readFilm(q),p)
  }
}

let unit=0,frame=null,pass,slot=0,history=0
let draws=[],allocated=[],compiles=0,grids=[]
const handles=new Map(),outputs=new Map()
const gl=new Proxy({
  createTexture:()=>({index:slot++}),createFramebuffer:()=>({}),
  checkFramebufferStatus:()=>1,FRAMEBUFFER_COMPLETE:1,FRAMEBUFFER:3,COLOR_ATTACHMENT0:0,
  TEXTURE0:0,TEXTURE12:12,TEXTURE13:13,TEXTURE14:14,TEXTURE15:15,
  useProgram(id){pass=id},
  bindFramebuffer(k,f){frame=f},
  activeTexture(k){unit=k},
  bindTexture(k,image){handles.set(unit,image)},
  framebufferTexture2D(k,a,t,img){if(!outputs.has(frame))outputs.set(frame,[]);outputs.get(frame)[a]=img},
  drawBuffers(a){assert.deepEqual(a,a.map((_,j)=>j));grids.push(a.length)},
  texImage2D(t,l,k,w,h){if(unit===15)allocated.push([w,h])},
  uniform1f(k,a){assert(Number.isFinite(a));pass[k]=a},
  uniform1i(k,a){pass[k]=a},
  uniform2f(k,a,b){pass[k]=[a,b]},
  drawArrays(){
    for(const sampler of ['camera','present','previousField','memory','wells','bank0','bank1','bank2','corrA','base']){
      const u=pass[sampler]
      if(u==null||u===4)continue
      const input=handles.get(u)
      assert(input&&!outputs.get(frame)?.includes(input),'feedback on '+sampler)
    }
    draws.push({...pass})
  }
},{get:(target,k)=>k in target?target[k]:()=>{}})
function program(vertex,shader){
  const id={index:compiles++}
  return new Proxy({id},{get:(o,k)=>k in o?o[k]:k})
}
const film=parse('transfer=camera'),rec=recorder(gl,program,'vertex',film)
let w=1280,h=960,prior
const pose={id:1,eye:[0,0,1.63],right:[1,0,0],up:[0,0,1],forward:[0,1,0],lx:1,ly:1,blackout:0}
function render(t,clean=false){
  draws=[]
  const shot={...pose,t,clean}
  if(!clean&&rec.repeated(t,w,h))return draws
  rec.expose(w,h,{turn:0,tilt:0,focus:0,dropOut:0,t},shot,prior)
  prior=shot
  const p=draws.find(a=>a.index===0)
  assert(p)
  assert.equal(p.corrA,p.grade?15:4)
  assert.equal(draws.length,(clean?1:3)+(p.grade?5:0)+(p.generation>2?1:0))
  return draws
}
rec.resize(w,h)
let r=render(1)
assert.equal(r[0].stock,0)
assert(!rec.pyramid(true))
film.shutter='30'
assert(rec.pyramid(true))
assert.equal(render(1).length,8)
assert.equal(render(1).length,1)
film.shutter='auto'
assert.equal(r[5].generation,1)
assert.equal(r[6].generation,1)
for(const [mode,expected] of [['copy',1.61],['direct',0],['camera',1]]){
  film.transfer=mode
  const f=render(1)
  assert.equal(f.length,8)
  assert.equal(f[5].generation,expected)
  assert.equal(f[6].generation,expected)
  assert.equal(f[7].history,0)
  assert.equal(render(1).length,1)
}
assert.equal(r[5].grade,1)
assert.deepEqual(grids,[3,3,1])
assert.equal(allocated.length,7)
assert(allocated.every(([a,b])=>a===160&&b===120))
assert.equal(render(1).length,1)
film.look='tungsten';film.split=true
r=render(1)
assert.equal(r[0].stock,1)
assert.equal(r[5].splitX,.5)
assert.equal(r.at(-1).history,0)
film.strength=.29
r=render(1,true)
assert.equal(r[5].grade,.29)
assert.equal(r[5].generation,0)
assert.equal(render(1).length,8)
film.look='original'
assert.equal(render(1).length,3)
film.look='auto';film.split=false
assert.equal(render(1,true).length,1)
film.strength=0
assert.equal(render(1).length,3)
film.strength=1
for(const [a,b] of [[300,630],[2140,960],[768,576],[1280,960]]){
  w=a;h=b;rec.resize(w,h)
  r=render(2)
  assert.equal(r.length,8)
  const [u,v]=allocated.at(-1)
  assert(Math.abs(u*v-19200)<220)
  assert.equal(render(2).length,1)
}
assert.equal(compiles,8)
film.transfer='potato'
r=render(2)
assert.equal(r.length,9)
assert.equal(r[6].generation,2.29)
assert.equal(r[6].wells,13)
assert.equal(r[7].memory,13)
assert.equal(r[7].remanence,0)
assert.equal(render(2).length,1)
assert(render(2.018)[7].remanence>.6)
assert.equal(render(2.17)[7].remanence,0)
assert.equal(render(2.18,true).length,1)
assert.equal(compiles,9)
console.log('Tape Lab model passed,',n.length,'parameters,',compiles,'programs,',slot,'textures and',grids.length/3,'grid sizes')
