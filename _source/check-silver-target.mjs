import assert from 'node:assert/strict'
import {press} from './dist/press.js'
import {silverTarget} from './dist/silver.js'

// The reflection pass changes textures when the camera sees printed
// artwork. Exercise the real material-binding function in the callback.
let active,colour,next=0
const textures=new Map(),written=[]
const gl=new Proxy({
  createTexture:()=>++next,
  createFramebuffer:()=>++next,
  createRenderbuffer:()=>++next,
  activeTexture:unit=>{active=unit},
  bindTexture:(_,value)=>textures.set(active,value),
  generateMipmap:()=>written.push([active,textures.get(active)]),
  framebufferTexture2D:(a,b,c,texture)=>{colour=texture},
  checkFramebufferStatus:()=>'FRAMEBUFFER_COMPLETE'
},{get(o,key){return key in o?o[key]:/^[A-Z]/.test(key)?key:()=>{}}})

const blank=gl.createTexture(),art=gl.createTexture(),mirror=silverTarget(gl)
const paper=press(gl,null,blank)
for(const page of [null,{texture:art},null]){
  gl.activeTexture(gl.TEXTURE6)
  gl.bindTexture(gl.TEXTURE_2D,blank)
  mirror(()=>{
    paper.bind(page)
    assert.equal(textures.get(gl.TEXTURE12),blank,'render-target feedback')
  },blank)
  assert.equal(textures.get(gl.TEXTURE6),blank,'ground reflection alias')
  assert.equal(textures.get(gl.TEXTURE12),colour,'cabinet reflection not bound')
  assert.equal(textures.get(gl.TEXTURE14),page?art:blank)
  assert.deepEqual(written.at(-1),[gl.TEXTURE12,colour])
}
assert.equal(next,5)
console.log('Single cabinet target, three mip chains and independent floor, artwork and silver bindings passed.')

