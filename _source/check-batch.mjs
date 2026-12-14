// node check-batch.mjs
// Expand each extension call and compare it with the original element
// order, byte offsets and depth state, including the final contact decals.
import assert from 'node:assert/strict'
import {createView} from './dist/view.js'

globalThis.Image=class{async decode(){}}
globalThis.document={body:{classList:{contains:()=>true}}}
globalThis.window={devicePixelRatio:1}
let submitted=0,expanded=0
async function trace(grouped){
  let lose,lost=false
  globalThis.location={search:grouped==='off'?'?multi=0':''}
  const ranges=[]
  let depth=true,batches=0
  const gl=new Proxy({
    drawElements(mode,count,type,offset){
      assert.equal(mode,gl.TRIANGLES)
      assert(count>0&&count%3===0)
      assert.equal(offset%(type===gl.UNSIGNED_INT?4:2),0)
      ranges.push([count,type,offset,depth])
    },
    depthMask(value){depth=value},
    getExtension(key){return grouped&&key==='WEBGL_multi_draw'?grouped==='partial'?{}:extension:null},
    getParameter(){return 4},
    getProgramParameter(_,kind){return kind===gl.ACTIVE_UNIFORMS?0:true},
    checkFramebufferStatus(){return gl.FRAMEBUFFER_COMPLETE}
  },{get(t,k){return t[k]??(/^[A-Z]/.test(k)?k:()=>{})}})
  const extension={
    multiDrawElementsWEBGL(mode,counts,a,type,starts,b,n){
      assert(n>1&&depth&&!lost)
      assert(counts instanceof Int32Array&&starts instanceof Int32Array)
      assert(a>=0&&b>=0&&a+n<=counts.length&&b+n<=starts.length)
      batches++
      for(let i=0;i<n;i++)gl.drawElements(mode,counts[a+i],type,starts[b+i])
    }
  }
  const view=createView({getContext:()=>gl,clientWidth:960,clientHeight:720,
    addEventListener(name,fn){if(name==='webglcontextlost')lose=fn}})
  await view.ready
  view.resize()
  const pose={id:0,kind:'room',x:0,y:1,z:1.55,yaw:0,pitch:0,roll:0,zoom:1,
    exposure:1,blackout:0,turn:0,tilt:0,focus:0,dropOut:0,power:[1,1,1,1],shade:[0,0,0,0],t:1}
  for(const Index of [Uint16Array,Uint32Array])for(const count of [0,1,2,95,96,97,195,512]){
    const runs=new Float64Array(16*count)
    for(let i=0;i<2*count;i++)runs.set([6*i,6*i+6,i%2?100:0,8,1.5,.1,.1,.1],i*8)
    const room={id:0,kind:'room',offset:0,phaseY:0,entry:0,width:20,depth:30,props:[],emitters:[],custom:{},
      i:new Index(12*count+12),opaque:12*count,waterCount:0,runs,finishes:0}
    view.upload(room)
    const prior=ranges.length
    view.render(pose,[room])
    assert.equal(ranges.length-prior,count+1)
    assert.equal(ranges.at(-1)[3],false)
    assert(depth)
    room.mesh.free()
    if(grouped==='loss'&&Index===Uint16Array&&count===97){lose();lost=true}
    pose.t+=.04
  }
  if(grouped===true||grouped==='loss'){
    assert(batches>0)
    submitted=batches
    expanded=ranges.length
  }else assert(!batches)
  return ranges
}
const expected=await trace(false)
for(const mode of ['off','partial','loss',true])assert.deepEqual(await trace(mode),expected)
console.log({submitted,expanded})
