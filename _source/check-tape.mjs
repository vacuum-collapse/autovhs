// Exercise the actual recorder state with WebGL object identities. The optical
// response is measured independently on rendered fields in art/stills.
import {recorder,fieldTime,tapeSize} from './dist/tape.js'
import assert from 'node:assert/strict'
assert.deepEqual(tapeSize(1024,768),[704,480])
assert.deepEqual(tapeSize(2048,1536),[704,480])
assert.deepEqual(tapeSize(1080,1920),[298,480])
assert.deepEqual(tapeSize(1920,1080),[938,480])
assert.deepEqual(tapeSize(8192,400),[1452,480])
let current=null,pass=null,unit=0,calls=[],count=0,allocated=0,viewport
const textures=new Map(),outputs=new Map()
const gl=new Proxy({
  createTexture:()=>({id:count++}),createFramebuffer:()=>({}),checkFramebufferStatus:()=>1,
  FRAMEBUFFER_COMPLETE:1,TEXTURE12:12,TEXTURE13:13,
  activeTexture(n){unit=n},
  bindTexture(_,id){textures.set(unit,id)},
  bindFramebuffer(_,id){current=id},
  framebufferTexture2D(_a,_b,_c,id){outputs.set(current,id)},
  texImage2D(_a,_b,_c,w,h){allocated+=w*h*4},
  useProgram(p){pass=p},
  uniform1f(field,x){assert(Number.isFinite(x));pass[field]=x},
  uniform1i(field,x){pass[field]=x},
  viewport(x,y,w,h){assert.equal(x+y,0);viewport=[w,h]},
  drawArrays(){
    const out=outputs.get(current)
    for(const sampler of ['camera','present','previousField']){
      if(pass[sampler]==null)continue
      const input=textures.get(pass[sampler])
      assert(input&&input!==out,'texture feedback')
    }
    calls.push({pass:pass.index,history:pass.history,field:pass.field,clean:pass.clean,
      output:out?.id??'screen',input:textures.get(pass.present)?.id,viewport})
  }
},{get:(target,name)=>name in target?target[name]:()=>{}})
let stages=0
function program(v,f){
  const id={index:stages++}
  return new Proxy({id},{get:(target,name)=>name in target?target[name]:name})
}
const record=recorder(gl,program,'vertex')
let previous,dimensions=[1024,768]
function resize(w,h){
  dimensions=[w,h]
  record.resize(w,h)
  gl.viewport(0,0,w,h)
}
function sample(f,clean=false,id=2,blackout=0){
  const t=(f+.25)*fieldTime
  const shot={clean,id,t,lx:1,ly:1,blackout,eye:[0,t,1.65],right:[1,0,0],up:[0,0,1],forward:[0,1,0]}
  calls=[]
  if(!clean&&record.repeated(t,...dimensions))return calls
  record.expose(...dimensions,{turn:-.5,tilt:.05,focus:0,dropOut:0,t},shot,previous)
  previous=shot
  return calls
}
resize(1024,768)
assert.equal(allocated,3*704*480*4)
let first=sample(0)
assert.deepEqual(first.map(q=>q.pass),[0,1,2])
assert.deepEqual(first.map(q=>q.viewport),[[704,480],[704,480],dimensions])
assert.equal(first.at(-1).history,0)
assert.equal(first[1].output,first[2].input)
assert.deepEqual(sample(.2),[first[2]])
let second=sample(1)
assert.notEqual(first[1].output,second[1].output)
assert.equal(second[2].history,1)
assert.equal(sample(3)[2].history,0)
assert.equal(sample(6)[2].history,0)
assert.equal(sample(7)[2].history,1)
assert.equal(sample(8,false,3)[2].history,0)
assert.equal(sample(9,false,3,1)[2].history,0)
assert.equal(sample(10,false,3,1)[2].history,1)
assert.deepEqual(sample(10,true).map(f=>[f.output,f.clean]),[['screen',1]])
assert.equal(sample(10)[2].history,0)
resize(1280,960)
assert.equal(sample(10)[2].history,0)
assert.equal(allocated,3*704*480*4)
resize(1920,1080)
assert.deepEqual(sample(11).map(q=>q.viewport),[[938,480],[938,480],dimensions])
assert.equal(count,3)
for(const fps of [24,30,50,59.94,60,75,90,120,144,240]){
  let developed=0,current=-1
  for(let i=0;i<fps*10;i++){
    let field=Math.floor(i/fps/fieldTime)
    const listed=sample(field)
    if(field!==current){assert.equal(listed.length,3);developed++}
    else assert.equal(listed.length,1)
    current=field
  }
  assert(Math.abs(developed-10*Math.min(fps,1/fieldTime))<1)
}
console.log('Recorder passed 10 refresh rates, field reuse, cuts, dropped fields, clean mode and resize')
