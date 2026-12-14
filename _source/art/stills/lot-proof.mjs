// Inspect the exact GPU geometry, finishes, normals and instanced draw
// path on a neutral turntable. LOTS can point to an unregistered lot
// module. Use a comma-separated selection of part IDs with ITEMS.
import {lotStream} from '../../dist/lot-stream.js'
import {lotProgram,lotUpload} from '../../dist/lot-view.js'
import {lotBasis} from '../../dist/lot-basis.js'
import {press} from '../../dist/press.js'
import {resolve} from 'node:path'
const {unit,cross,minus,spin}=lotBasis

function shader(gl,a,b){
  const id=gl.createProgram()
  for(const [type,src] of [[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]]){
    const s=gl.createShader(type)
    gl.shaderSource(s,src);gl.compileShader(s);gl.attachShader(id,s)
  }
  gl.linkProgram(id)
  const p={id}
  for(let i=0;i<gl.getProgramParameter(id,gl.ACTIVE_UNIFORMS);i++){
    const k=gl.getActiveUniform(id,i).name
    p[k]=gl.getUniformLocation(id,k)
  }
  return p
}
export async function lotStudy(gl,commands,width,times){
  const height=Math.round(width*.75)
  const names=process.env.ITEMS?.split(',')
  const all=[]
  for(const path of process.env.LOTS.split(',')){
    const lib=await import(resolve(path))
    for(const entries of Object.values(lib))if(Array.isArray(entries)){
      for(const item of entries)if(!names||names.includes(item.id))all.push(item)
    }
  }
  if(!all.length)throw Error('No matching lot prototype')
  const plate=gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER,plate)
  for(const [fmt,attach] of [[gl.RGBA8,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){
    const rb=gl.createRenderbuffer()
    gl.bindRenderbuffer(gl.RENDERBUFFER,rb)
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,fmt,width,height)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,attach,gl.RENDERBUFFER,rb)
  }
  gl.enable(gl.DEPTH_TEST)
  gl.viewport(0,0,width,height)
  gl.clearColor(.39,.406,.411,1)
  const p=lotProgram((a,b)=>shader(gl,a,b))
  const paper=press(gl,null,null)
  const page=paper.acquire('overflow')
  if(page){await page.ready;paper.bind(page)}
  const stream=lotStream(),views=[]
  let x=0
  for(const item of all){
    const radius=.5*Math.hypot(...item.size)
    const dye=Math.min(item.colors.length-1,+(process.env.COLOR||0))
    stream.place(item,[x,0,.002],spin([0,0,0]),item.colors[dye],[1.33,1.3,1.25],.68)
    views.push({x,radius,H:item.size[2]})
    console.log(views.length-1,item.id)
    x+=200
  }
  const data=stream.finish()
  const gpu=lotUpload(gl,p,data)
  for(const t of times){
    const idx=Math.floor(t),{x,radius:r,H}=views[idx]
    const phi=(t-idx)*Math.PI*2,pitch=+(process.env.PITCH??.198)
    const zoom=+(process.env.ZOOM||1)
    const aim=[x,0,H*.5],d=r*3.59/zoom
    const eye=[x+Math.sin(phi)*d*Math.cos(pitch),-Math.cos(phi)*d*Math.cos(pitch),H*.5+Math.sin(pitch)*d]
    const forward=unit(minus(aim,eye)),right=unit(cross(forward,[0,0,1])),up=cross(right,forward)
    const camera={eye,right,up,forward,lx:2.271,ly:3.028,exposure:1,blackout:0}
    gl.bindFramebuffer(gl.FRAMEBUFFER,plate)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    gpu.draw(camera,{planes:[],grid:[x+1.9,-2.16,H+2.32],lod:+(process.env.LOD||0),upkeep:[.86,.24,.31,0]})
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null)
    gl.blitFramebuffer(0,0,width,height,0,0,width,height,gl.COLOR_BUFFER_BIT,gl.NEAREST)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    commands.push(['shot',t])
  }
  page?.drop()
}
