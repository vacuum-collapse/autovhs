"""Regression for a band of false contact shadows beyond column 1024.

Run in the project root. Supply the old obscurance.js as the first argument
for comparison. Uses the same GLES driver and GLSL input as render.py.
"""
from egl import *
import json,subprocess
from array import array

def gen(name):
 n=U()
 getattr(G,'glGen'+name+'s')(1,byref(n))
 return n.value

def compile_shader(kind,source):
 key=G.glCreateShader(kind)
 src=S(source.encode())
 G.glShaderSource(key,1,byref(src),None)
 G.glCompileShader(key)
 ok=I()
 G.glGetShaderiv(key,0x8B81,byref(ok))
 if not ok.value:
  log=create_string_buffer(4096)
  G.glGetShaderInfoLog(key,len(log),None,log)
  raise ValueError(log.value)
 return key

module=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/obscurance.js').resolve().as_uri()
source=subprocess.check_output(['node','--input-type=module','-e',
 'import {visibilityFS} from '+json.dumps(module)+';process.stdout.write(visibilityFS)']).decode()
vs="""#version 300 es
precision highp float;
out vec2 uv;
void main(){
  uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}"""
p=G.glCreateProgram()
G.glAttachShader(p,compile_shader(0x8B31,vs))
G.glAttachShader(p,compile_shader(0x8B30,source))
G.glLinkProgram(p)
ok=I()
G.glGetProgramiv(p,0x8B82,byref(ok))
assert ok.value
G.glUseProgram(p)
loc=func(G,'glGetUniformLocation',I,U,S)
G.glUniform1i(loc(p,b'depthTex'),0)
G.glBindTexture(0x0de1,gen('Texture'))
for flag in (0x2800,0x2801):G.glTexParameteri(0x0de1,flag,0x2600)
G.glBindFramebuffer(0x8d40,gen('Framebuffer'))
r=gen('Renderbuffer')
G.glBindRenderbuffer(0x8d41,r)
G.glFramebufferRenderbuffer(0x8d40,0x8ce0,0x8d41,r)

def measure(width,height,angle,corner):
 # A perspective plane with a nonzero slope has affine window-space depth.
 # The positive control adds a perpendicular wall across one half of it.
 d=array('f',(.981+.006*((x/width-.5)*angle+(y/height-.5))-
              (.0018 if corner and x<width//2 else 0)
              for y in range(height) for x in range(width)))
 G.glTexImage2D(0x0de1,0,0x822e,width,height,0,0x1903,0x1406,d.tobytes())
 w,h=(round(v*.875) for v in [width,height])
 G.glRenderbufferStorage(0x8d41,0x8058,w,h)
 assert G.glCheckFramebufferStatus(0x8d40)==0x8cd5
 G.glUniform2f(loc(p,b'size'),c_float(width),c_float(height))
 G.glUniform2f(loc(p,b'invLens'),c_float(width/height*.487),c_float(.487))
 G.glViewport(0,0,w,h)
 G.glDrawArrays(4,0,3)
 buf=create_string_buffer(w*h*4)
 G.glReadPixels(0,0,w,h,0x1908,0x1401,buf)
 assert not G.glGetError()
 red=buf.raw[::4]
 return max(red),sum(v>2 for v in red),sum(red)/len(red)

false=0
for width,height,angle in [(960,720,1.),(1120,840,.5),(840,1120,-1.),(1968,880,1.)]:
 peak,bad,average=measure(width,height,angle,False)
 print(f'{width} x {height} peak {peak}, {bad} shadowed pixels, mean {average:.4f}')
 false+=bad
peak,count,_=measure(1120,840,.5,True)
print(f'Actual corner peak {peak}, {count} shadowed pixels')
assert peak>12 and count>100, 'real step casts no shadow'
assert false==0, 'flat wall has false contact shadows'
