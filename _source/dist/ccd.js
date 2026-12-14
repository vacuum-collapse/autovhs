// The very worn lens and extended-play dub have their own exposure
// stage. Filter excess charge, not the average colour. A bare lamp and
// a dark wall can average to grey long before the lens scatters the light.
export const excessFS=`#version 300 es
precision highp float;
uniform highp sampler2D base;
uniform vec2 gate;
in vec2 uv;
out vec4 fragColor;
vec4 well(vec2 xy){
  vec3 c=textureLod(base,xy,0.).rgb;
  float l=dot(c,vec3(.299,.587,.114));
  float peak=max(l,.74*max(c.g,max(c.r,c.b)));
  return vec4(smoothstep(.609,.899,peak),smoothstep(.786,.973,peak),l,l*l);
}
void main(){
  vec2 d=.5/gate;
  fragColor=.25*(well(uv+d)+well(uv-d)+well(uv+vec2(-d.x,d.y))+well(uv+vec2(d.x,-d.y)));
}`

// Half gate, eight-bit, mipmapped. Dropping out of LP keeps the small
// surface around for instant A/B comparison. No cost on other tapes.
export function newWell(gl,program,vertex){
  const pass=program(vertex,excessFS)
  const image=gl.createTexture(),back=gl.createFramebuffer()
  let w=0,h=0
  return function meter(cols,rows){
    gl.activeTexture(gl.TEXTURE13)
    gl.bindFramebuffer(gl.FRAMEBUFFER,back)
    if(w!==cols/2||h!==rows/2){
      w=cols/2;h=rows/2
      gl.bindTexture(gl.TEXTURE_2D,image)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
      for(const field of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,field,gl.CLAMP_TO_EDGE)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,image,0)
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Light meter unavailable')
    }
    gl.bindTexture(gl.TEXTURE_2D,null)
    gl.useProgram(pass.id)
    gl.uniform1i(pass.base,4)
    gl.uniform2f(pass.gate,cols,rows)
    gl.viewport(0,0,w,h)
    gl.drawArrays(gl.TRIANGLES,0,3)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.bindTexture(gl.TEXTURE_2D,image)
    gl.generateMipmap(gl.TEXTURE_2D)
  }
}

export const spillFS=`
uniform sampler2D wells;
uniform float seconds;
// Read the overloaded photosites down the transfer register. Across
// the gate this remains a few columns wide. As the trace grows fainter
// the far samples share more of their neighbours' charge.
float vertical(vec2 coord,float h,float level){
  vec2 d=vec2(0.,h/gate.y);
  vec2 limits=step(vec2(h/gate.y),vec2(coord.y,1.-coord.y));
  return dot(limits,vec2(textureLod(wells,coord-d,level).g,
                         textureLod(wells,coord+d,level).g));
}
vec4 overload(vec4 video,vec2 coord,vec2 motion,float r){
  vec4 meter=textureLod(wells,vec2(.5),6.75);
  float boost=1.-smoothstep(.1,.575,meter.b);
  vec2 hot=textureLod(wells,coord,.52).rg;
  vec2 near=textureLod(wells,coord,1.92).rg;
  vec2 mid=textureLod(wells,coord,3.04).rg;
  vec2 wide=textureLod(wells,coord,4.36).rg;
  float fog=textureLod(wells,coord,5.63).r;
  // Veiling glare is strongest when one small part of a dark frame
  // overloads. A wall of windows closes the mechanical iris instead.
  float black=1.-smoothstep(.018,.285,meter.r);
  float isolated=.35+.44*black+.41*boost;
  float smear=.103*vertical(coord,2.4,.11)+.145*vertical(coord,5.85,.67)
             +.184*vertical(coord,11.3,1.41)+.171*vertical(coord,20.1,2.06)
             +.146*vertical(coord,33.,2.74)+.119*vertical(coord,53.,3.26)
             +.082*vertical(coord,85.,3.91)+.052*vertical(coord,128.,4.39);
  // Transmission through a rubbed front element is fixed to the filter.
  // It only becomes visible as light passes through it. The streak on
  // the glass stays slightly diagonal even as the operator rolls.
  vec2 p=coord*vec2(gate.x/gate.y,1.);
  float greasy=.93+.087*sin(38.*p.y-9.*p.x+sin(11.*p.x)*2.1)
                    +.065*cos(61.*p.x+47.*p.y+sin(19.*p.y));
  vec2 rub=vec2(7.5,2.5)/gate;
  float wipe=textureLod(wells,coord+rub,1.68).g+textureLod(wells,coord-rub,1.68).g
            +.87*textureLod(wells,coord+rub*2.35,2.55).g+.61*textureLod(wells,coord-rub*2.35,2.55).g;
  float v=.142*near.r+.47*near.g+.32*mid.r+.45*mid.g+.207*wide.r+.276*wide.g+.153*fog;
  float trail=textureLod(wells,coord-1.9*motion,1.23).g
          +.57*textureLod(wells,coord-3.46*motion,1.92).g;
  float halo=isolated*(v*greasy+.131*wipe+.096*trail);
  float lamp=hot.r*.205+hot.g*.44+.208*near.r;
  float Y=dot(video.rgb,weights);
  vec3 start=video.rgb*vec3(1.,.992,1.018);
  float pumping=.035*sin(seconds*2.14+.24)+.018*cos(seconds*4.97);
  float iris=1.02+.167*boost-.097*smoothstep(.32,.68,meter.b)+pumping;
  start*=iris*(1.053-.433*r);
  start+=vec3(.982,1.,1.053)*lamp+vec3(.91,.929,1.046)*halo;
  start+=vec3(.641,.627,1.068)*.309*smear*isolated;
  vec2 delta=vec2(5.83,1.91)/gate;
  float blue=textureLod(wells,coord+delta,1.57).r;
  float yellow=textureLod(wells,coord-delta,1.57).r;
  float lead=textureLod(wells,coord+2.32*delta,2.6).g;
  float lag=textureLod(wells,coord-2.32*delta,2.6).g;
  float color=(.88*(blue-yellow)+.56*(lead-lag)+.087*wipe)*isolated;
  float shift=2.*(video.a-.5)+color;
  // The head amplifier clips separately per channel, leaving a hard
  // white centre, with only a short soft knee below it.
  vec3 over=max(start-.938,vec3(0.));
  start-=over*over/(over+.074);
  start+=vec3(.013,.016,.028)*boost*(1.-smoothstep(.08,.47,Y));
  return vec4(start,.5+.5*shift);
}`
