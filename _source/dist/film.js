import {weights} from './film-weights.js'

// Five spatial passes, all in the recorder's WebGL context. A 4-channel
// map at the end carries RGB offsets and local detail gain. The source
// camera remains the guide for details above the network's sample rate.
const entry=`
uniform highp sampler2D camera;
uniform float cameraLod, stock;
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){
 vec3 a=textureLod(camera,uv,cameraLod).rgb;
 vec3 b=textureLod(camera,uv,cameraLod+2.).rgb;
 vec3 c=textureLod(camera,uv,cameraLod+3.).rgb;
 vec3 ab=2.*(a-b),bc=2.*(b-c);
 vec4 v0=vec4((a-.35)*2.,ab.r);
 vec4 v1=vec4(ab.gb,bc.rg);
 vec4 v2=vec4(bc.b,lum(a)*lum(a),lum(c),stock);
`
const spatial=`
uniform highp sampler2D bank0,bank1,bank2;
uniform vec2 radius;
vec4 surround(highp sampler2D tex){
 vec2 a=radius,b=radius*vec2(1.,-1.);
 return .25*(texture(tex,uv+a)+texture(tex,uv-a)+texture(tex,uv+b)+texture(tex,uv-b));
}
void main(){
 vec4 v0=texture(bank0,uv),v1=texture(bank1,uv),v2=texture(bank2,uv);
 vec4 v3=surround(bank0),v4=surround(bank1),v5=surround(bank2);
`
function shader(i){
 const layer=weights[i]
 let code='#version 300 es\nprecision highp float;\nin vec2 uv;\n'
 for(let j=0;j<layer.length;j++)code+='layout(location='+j+') out vec4 m'+j+';\n'
 code+=i?spatial:entry
 for(const [j,row] of layer.entries()){
  code+='m'+j+'=vec4('+row.slice(0,4)+')'
  for(let k=4;k<row.length;k+=16)code+='\n+mat4('+row.slice(k,k+16)+')*v'+((k-4)/16)
  code+=';\n'
 }
 return code+'}'
}
export function makeFilm(gl,program,vertex){
 const tex=gl.TEXTURE_2D, fb=gl.FRAMEBUFFER
 const layers=weights.map((_,i)=>program(vertex,shader(i)))
 const radii=[0,.5,1.5,2.5,.5]
 let width=0,height=0
 function bank(count){
  const buffer=gl.createFramebuffer()
  const images=Array.from({length:count},()=>gl.createTexture())
  return {buffer,images}
 }
 // No float attachments, extensions, CPU readback or frame history.
 const pool=[bank(3),bank(3),bank(1)]
 function resize(w,h){
  width=w;height=h
  gl.activeTexture(gl.TEXTURE15)
  for(const {buffer,images} of pool){
   gl.bindFramebuffer(fb,buffer)
   gl.drawBuffers(images.map((img,i)=>{
    const target=gl.COLOR_ATTACHMENT0+i
    gl.bindTexture(tex,img)
    gl.texImage2D(tex,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(tex,p,gl.CLAMP_TO_EDGE)
    for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(tex,p,gl.LINEAR)
    gl.framebufferTexture2D(fb,target,tex,img,0)
    return target
   }))
   if(gl.checkFramebufferStatus(fb)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Film processing buffer unavailable')
  }
 }
 return (w,h,stock=0)=>{
  const scale=Math.min(1,Math.sqrt(19200/(w*h)))
  const nx=Math.max(1,Math.round(w*scale)),ny=Math.max(1,Math.round(h*scale))
  if(nx!==width||ny!==height)resize(nx,ny)
  const lod=Math.max(0,Math.log2(1/scale))
  gl.viewport(0,0,width,height)
  for(let i=0;i<layers.length;i++){
   const pass=layers[i]
   gl.useProgram(pass.id)
   gl.bindFramebuffer(fb,pool[i===4?2:i%2].buffer)
   if(!i){
    gl.uniform1i(pass.camera,4)
    gl.uniform1f(pass.cameraLod,lod)
    gl.uniform1f(pass.stock,stock)
   }else{
    for(let k=0;k<3;k++){
     gl.activeTexture(gl.TEXTURE0+12+k)
     gl.bindTexture(tex,pool[(i-1)%2].images[k])
     gl.uniform1i(pass['bank'+k],12+k)
    }
    gl.uniform2f(pass.radius,radii[i]/width,radii[i]/height)
   }
   gl.drawArrays(gl.TRIANGLES,0,3)
  }
  gl.bindFramebuffer(fb,null)
  gl.activeTexture(gl.TEXTURE15);gl.bindTexture(tex,pool[2].images[0])
  return lod
 }
}
