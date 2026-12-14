// Short-range ambient visibility measured in camera space. Reuse an
// RGBA8 target so no float colour extension is needed. The two middle
// components hold a logarithmic depth for the cross-bilateral filter.
// Both passes convert texel coordinates to pixel centres. On ES drivers
// that lower mediump integer conversions to half floats the half-pixel
// offset disappears beyond 1024, shearing shadows in a vertical band.
export const visibilityFS=`#version 300 es
precision highp float;
precision highp int;
uniform highp sampler2D depthTex;
uniform vec2 size,invLens;
in vec2 uv;
out vec4 fragColor;
vec3 positionAt(ivec2 cell){
  cell=clamp(cell,ivec2(0),ivec2(size)-1);
  vec2 nearest=(vec2(cell)+.5)/size;
  float z=.080002/(2.00004-2.*texelFetch(depthTex,cell,0).x);
  return vec3((nearest*2.-1.)*invLens,1.)*z;
}
void main(){
  // Choose the source pixel once. On e.g. a 7/8 render grid, separately
  // rounding uv and uv+pixel occasionally selected the very same texel.
  // This made the normal collapse and left bright columns in the result.
  ivec2 origin=ivec2(floor(uv*size));
  vec3 p=positionAt(origin);
  float stamp=clamp(log2(p.z*25.)*(255./12.),0.,254.999);
  fragColor=vec4(0.,floor(stamp)/255.,fract(stamp),0.);
  if(p.z>=22.)return;

  // Use one side of each derivative at discontinuities. A thin object
  // in front of a distant wall should never tip the wall's normal.
  vec2 pixel=1./size;
  vec3 a=positionAt(origin+ivec2(1,0))-p,b=p-positionAt(origin-ivec2(1,0));
  vec3 c=positionAt(origin+ivec2(0,1))-p,d=p-positionAt(origin-ivec2(0,1));
  vec3 norm=cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d);
  vec3 n=-norm*inversesqrt(max(dot(norm,norm),1.e-16));
  float gradient=max(min(abs(a.z),abs(b.z)),min(abs(c.z),abs(d.z)));
  fragColor.a=min(.96,gradient*82./p.z);

  // The golden angle spirals gradually away from the contact. Samples
  // follow a physical radius, including during an optical zoom.
  float noise=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
  vec2 ray=vec2(cos(6.28318*noise),sin(6.28318*noise));
  float reach=min(.215/(p.z*invLens.y),.168);
  float occ=0.;
  float bias=.00105+.00039*p.z;
  for(int i=0;i<20;i++){
    float s=(float(i)+.51+.43*noise)*.05;
    vec2 delta=ray*vec2(size.y/size.x,1.)*(1.16*pixel.y+reach*s*s);
    vec3 dir=positionAt(origin+ivec2(round(delta*size)))-p;
    float r2=dot(dir,dir);
    float elevation=max(dot(dir,n)-bias,0.)*inversesqrt(r2+.000001);
    occ+=elevation*(1.-smoothstep(.0,.158,r2));
    ray=mat2(-.73737,.67549,-.67549,-.73737)*ray;
  }
  fragColor.r=min(.56,occ*.082)*(1.-smoothstep(10.,22.,p.z));
}`

export const gatherVisibilityFS=`
precision highp int;
uniform highp sampler2D ambient;
float obscurance(vec2 tc,vec2 pixel){
  float z=.080002/(2.00004-2.*textureLod(depthTex,tc,0.).r);
  if(z>22.)return 1.;
  float target=log2(z*25.)*(255./12.);
  ivec2 extent=textureSize(ambient,0);
  vec2 q=tc*vec2(extent);
  ivec2 centre=ivec2(floor(q));
  vec2 sub=fract(q)-.5;
  float sum=0.,weight=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    ivec2 d=ivec2(x,y);
    vec4 raw=texelFetch(ambient,clamp(centre+d,ivec2(0),extent-1),0);
    float difference=(raw.g*255.+raw.b)-target;
    // Accommodate depth changing along a glancing floor. Keep the
    // shadow of a lamp behind the lamp, even at tape resolution.
    float limit=.245+.99*raw.a;
    vec2 r=vec2(d)-sub;
    float coverage=max(.0,1.-dot(r,r)*.281);
    float w=coverage*coverage*max(0.,1.-abs(difference)/limit);
    sum+=raw.r*w;
    weight+=w;
  }
  return 1.-sum/max(weight,.38);
}`

export function ambientTarget(gl,shader){
  const image=gl.createTexture(),buffer=gl.createFramebuffer()
  let cols=0,rows=0
  return (w,h,fl,clean)=>{
    const scale=Math.min(1,Math.sqrt((clean?720000:256000)/(w*h)))
    const width=Math.ceil(scale*w),height=Math.ceil(scale*h)
    gl.activeTexture(gl.TEXTURE6)
    gl.bindFramebuffer(gl.FRAMEBUFFER,buffer)
    if(width!==cols||height!==rows){
      cols=width;rows=height
      gl.bindTexture(gl.TEXTURE_2D,image)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,cols,rows,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE)
      for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,image,0)
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Contact shadow buffer unavailable')
    }
    gl.bindTexture(gl.TEXTURE_2D,null)
    gl.viewport(0,0,cols,rows)
    gl.useProgram(shader.id)
    gl.uniform1i(shader.depthTex,5)
    gl.uniform2f(shader.size,w,h);gl.uniform2f(shader.invLens,w/(h*fl),1/fl)
    gl.drawArrays(gl.TRIANGLES,0,3)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.bindTexture(gl.TEXTURE_2D,image)
    gl.viewport(0,0,w,h)
  }
}
