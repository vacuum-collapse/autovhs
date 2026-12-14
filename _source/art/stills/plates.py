"""Save the exact inputs of the optical stage for repeated transfer trials.

Use PLATES=1 LOSSLESS=1 with render.py on a tape take. Each .plate directory
can then be transferred again with the current recorder or a reference version.
This is a measurement tool. These textures never go into the shipped site.
"""
from egl import *
import json

def read_int(enum):
 v=I()
 G.glGetIntegerv(enum,byref(v))
 return v.value

def sensor_id(cmds):
 key=next(cmd[1] for cmd in cmds if cmd[0]=='shaderSource' and 'uniform float grade,splitX' in cmd[2])
 return next(cmd[1] for cmd in cmds if cmd[0]=='attachShader' and cmd[2]==key)

def save(target,cmds,index):
 groups=[]
 for cmd in cmds[index:]:
  if cmd[0]=='shot':break
  if cmd[0]=='useProgram':groups.append({})
  if cmd[0].startswith('uniform'):
   groups[-1][cmd[1].split('#')[1]]=[cmd[0],*cmd[2:]]
 assert cmd[0]=='shot' and len(groups)==3
 out=target/(str(cmd[1])+'.plate')
 out.mkdir(exist_ok=True)
 active=read_int(0x84e0)
 prior=read_int(0x8caa)
 frame=U()
 G.glGenFramebuffers(1,byref(frame))
 dims={}
 for unit in sorted(set(groups[0][k][1] for k in ('base','ambient','corrA','depthTex'))):
  G.glActiveTexture(0x84c0+unit)
  texture=read_int(0x8069)
  def dim(enum):
   v=I()
   G.glGetTexLevelParameteriv(0x0de1,0,enum,byref(v))
   return v.value
  w,h=dim(0x1000),dim(0x1001)
  depth=unit==5
  dims[str(unit)]=[w,h]
  G.glBindFramebuffer(0x8ca8,frame)
  attach=0x8d00 if depth else 0x8ce0
  G.glFramebufferTexture2D(0x8ca8,attach,0xde1,texture,0)
  G.glReadBuffer(0 if depth else 0x8ce0)
  assert G.glCheckFramebufferStatus(0x8ca8)==0x8cd5
  buf=create_string_buffer(w*h*4)
  G.glReadPixels(0,0,w,h,0x1902 if depth else 0x1908,0x1405 if depth else 0x1401,buf)
  err=G.glGetError()
  assert not err,(unit,hex(err))
  (out/str(unit)).write_bytes(buf.raw)
  G.glFramebufferTexture2D(0x8ca8,attach,0xde1,0,0)
 G.glBindFramebuffer(0x8ca8,prior)
 G.glDeleteFramebuffers(1,byref(frame))
 G.glActiveTexture(active)
 (out/'input.json').write_text(json.dumps(dict(programs=groups,sizes=dims)))

def shaders():
 # Ask the player's program factory for the complete, expanded GLSL text.
 source="""import {recorder} from './dist/tape.js'
 import {excessFS} from './dist/ccd.js'
 const programs=[]
 recorder({createTexture(){},createFramebuffer(){}},(_,frag)=>programs.push(frag))
 programs.push(excessFS)
 process.stdout.write(JSON.stringify(programs))
 """
 from subprocess import check_output
 return json.loads(check_output(['node','--input-type=module','-e',source]))

def program(fragment):
 vertex="""#version 300 es
out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}"""
 p=G.glCreateProgram()
 for stage,text in [(0x8b31,vertex),(0x8b30,fragment)]:
  obj=G.glCreateShader(stage)
  buf=S(text.encode())
  G.glShaderSource(obj,1,byref(buf),None)
  G.glCompileShader(obj)
  valid=I()
  G.glGetShaderiv(obj,0x8b81,byref(valid))
  if not valid.value:
   msg=create_string_buffer(6000)
   G.glGetShaderInfoLog(obj,len(msg),None,msg)
   raise ValueError(msg.value.decode())
  G.glAttachShader(p,obj)
  G.glDeleteShader(obj)
 G.glLinkProgram(p)
 ok=I()
 G.glGetProgramiv(p,0x8b82,byref(ok))
 assert ok.value
 return p

def transfer(programs,plate,folder,values,verify):
 from PIL import Image,ImageChops
 meta=json.loads((plate/'input.json').read_text())
 textures=[]
 frames=[]
 def texture(unit,w,h,raw=None):
  obj=U()
  G.glGenTextures(1,byref(obj))
  textures.append(obj)
  G.glActiveTexture(0x84c0+unit)
  G.glBindTexture(0xde1,obj)
  for wrap in (0x2802,0x2803):G.glTexParameteri(0xde1,wrap,0x812f)
  for filt in (0x2800,0x2801):G.glTexParameteri(0xde1,filt,0x2600 if unit in (5,6) else 0x2601)
  if unit==5:G.glTexImage2D(0xde1,0,0x81a6,w,h,0,0x1902,0x1405,raw)
  else:G.glTexImage2D(0xde1,0,0x8058,w,h,0,0x1908,0x1401,raw)
  if unit==4:
   G.glGenerateMipmap(0xde1)
   G.glTexParameteri(0xde1,0x2801,0x2703)
  assert not G.glGetError(),unit
  return obj
 for unit,dims in meta['sizes'].items():texture(int(unit),*dims,(plate/unit).read_bytes())
 W,H=meta['sizes']['4']
 w,h=meta['programs'][0]['gate'][1:]
 # An isolated still has no previous field. For field comparisons use render.py.
 sensor,record,display=meta['programs']
 display['history']=['uniform1f',0]
 record['remanence']=['uniform1f',0]
 record['memory']=['uniform1i',13]
 sensor['seconds']=record['seconds']
 if 'focal' not in sensor:
  # Older plates contain only a screen-space pan and the projected
  # translation. They cannot recover roll or a change of focal length.
  fx,fy=(.5*H/W/.567,.5/.567)
  x,y=sensor['pan'][1:]
  ax,ay,az=sensor['advance'][1:]
  sensor['focal']=['uniform2f',fx,fy]
  sensor['spin']=['uniform4f',x/fx,y/fy,0,0]
  sensor['advance']=['uniform3f',ax/fx,ay/fy,az]
 overload=values.get('generation',sensor.get('generation',[None,1]))[1]>2
 sensor['wells']=['uniform1i',13 if overload else 4]
 targets=[texture(u,w,h) for u in (8,9)]
 memory=texture(13,w,h)
 targets.append(texture(10,W,H))
 loc=func(G,'glGetUniformLocation',I,U,S)
 if overload:
  wells=texture(11,w//2,h//2)
  G.glActiveTexture(0x84cd)
  G.glBindTexture(0xde1,wells)
  buffer=U()
  G.glGenFramebuffers(1,byref(buffer))
  frames.append(buffer)
  G.glBindFramebuffer(0x8d40,buffer)
  G.glFramebufferTexture2D(0x8d40,0x8ce0,0xde1,wells,0)
  G.glViewport(0,0,w//2,h//2)
  G.glUseProgram(programs[3])
  G.glUniform1i(loc(programs[3],b'base'),4)
  G.glUniform2f(loc(programs[3],b'gate'),c_float(w),c_float(h))
  G.glDrawArrays(4,0,3)
  G.glBindFramebuffer(0x8d40,0)
  G.glGenerateMipmap(0xde1)
  G.glTexParameteri(0xde1,0x2801,0x2703)
  assert not G.glGetError()
 for stage,(shader,params,dest) in enumerate(zip(programs,meta['programs'],targets)):
  if stage:
   G.glActiveTexture(0x84cd)
   G.glBindTexture(0xde1,memory)
   G.glActiveTexture(0x84c0+12)
   G.glBindTexture(0xde1,targets[stage-1])
  buffer=U()
  G.glGenFramebuffers(1,byref(buffer))
  frames.append(buffer)
  G.glBindFramebuffer(0x8d40,buffer)
  G.glFramebufferTexture2D(0x8d40,0x8ce0,0xde1,dest,0)
  assert G.glCheckFramebufferStatus(0x8d40)==0x8cd5
  G.glViewport(0,0,*((w,h) if stage<2 else (W,H)))
  G.glUseProgram(shader)
  for key,(operation,*args) in {**params,**values}.items():
   position=loc(shader,key.encode())
   if position<0:continue
   if operation.endswith('f'):args=list(map(c_float,args))
   getattr(G,'glU'+operation[1:])(position,*args)
  G.glDrawArrays(4,0,3)
  assert not G.glGetError(),stage
 buf=create_string_buffer(W*H*4)
 G.glReadPixels(0,0,W,H,0x1908,0x1401,buf)
 assert not G.glGetError()
 pic=Image.frombytes('RGBA',(W,H),buf.raw).transpose(Image.Transpose.FLIP_TOP_BOTTOM).convert('RGB')
 name=plate.stem+'.png'
 pic.save(folder/name,compress_level=2)
 if verify:
  ref=Image.open(plate.parent/name).convert('RGB')
  diff=ImageChops.difference(pic,ref)
  assert not diff.getbbox(),(name,diff.getextrema())
 G.glBindFramebuffer(0x8d40,0)
 for buf in frames:G.glDeleteFramebuffers(1,byref(buf))
 for obj in textures:G.glDeleteTextures(1,byref(obj))
 print(name,flush=True)

if __name__=='__main__':
 import os
 destination=Path(sys.argv[1])
 destination.mkdir(parents=True,exist_ok=True)
 params={k:['uniform1f',float(v)] for k,v in json.loads(os.getenv('PARAMS','{}')).items()}
 programs=[program(s) for s in shaders()]
 for raw in sys.argv[2:]:transfer(programs,Path(raw),destination,params,os.getenv('VERIFY'))
