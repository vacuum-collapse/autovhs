from egl import *
from PIL import Image,ImageDraw
import json,time,os
import subprocess,tempfile
if len(sys.argv)<4:
 raise SystemExit("Run from project root: python3 -B art/stills/render.py school 2592 1,2.4,17,35.9 clean 640 /tmp/school")
name,seed,ts,*rest=sys.argv[1:]
style,width,folder=(rest+['tape','640','/tmp/ntw-stills'][len(rest):])[:3]
if style not in ['clean','tape'] or int(width)%4 or not 160<=int(width)<=2400:
 raise ValueError('Use clean or tape and a width between 160 and 2400 divisible by four')
target=Path(folder)
target.mkdir(parents=True,exist_ok=True)
scratch=tempfile.TemporaryDirectory()
directory=Path(scratch.name)
subprocess.run(['node',str(Path(__file__).with_name('export.mjs')),name,seed,ts,style,width,str(directory)],check=True)
cmds=json.loads((directory/'gl.json').read_text())
enum="""ARRAY_BUFFER 8892 ELEMENT_ARRAY_BUFFER 8893 STATIC_DRAW 88E4 FLOAT 1406 HALF_FLOAT 140B INT_2_10_10_10_REV 8D9F UNSIGNED_SHORT 1403 UNSIGNED_BYTE 1401 UNSIGNED_INT 1405 TRIANGLES 4 VERTEX_SHADER 8B31 FRAGMENT_SHADER 8B30 BLEND BE2 SRC_ALPHA 302 ONE_MINUS_SRC_ALPHA 303 DEPTH_TEST B71 FRAMEBUFFER 8D40 DRAW_FRAMEBUFFER 8CA9 RENDERBUFFER 8D41 DEPTH_ATTACHMENT 8D00 COLOR_ATTACHMENT0 8CE0 DEPTH_COMPONENT 1902 DEPTH_COMPONENT24 81A6 DEPTH_COMPONENT16 81A5 RGBA8 8058 RGBA 1908 TEXTURE_2D DE1 TEXTURE_WRAP_S 2802 TEXTURE_WRAP_T 2803 TEXTURE_MIN_FILTER 2801 TEXTURE_MAG_FILTER 2800 CLAMP_TO_EDGE 812F LINEAR 2601 LINEAR_MIPMAP_LINEAR 2703 NEAREST 2600""".split()
ids={k:int(v,16) for k,v in zip(enum[::2],enum[1::2])}
ids.update(DYNAMIC_DRAW=0x88E8)
ids.update({'TEXTURE'+str(k):0x84C0+k for k in range(16)})

def gen(kind):
 n=U()
 getattr(G,'glGen'+kind+'s')(1,byref(n))
 return n.value
def check():
 err=G.glGetError()
 if err:raise ValueError((i,hex(err),p,str(a)[:84]))
W,H=next(row[3:5] for row in cmds if row[0]=='viewport')
back=gen('Framebuffer');G.glBindFramebuffer(0x8D40,back)
r=gen('Renderbuffer')
G.glBindRenderbuffer(0x8D41,r)
G.glRenderbufferStorage(0x8D41,0x8058,W,H)
G.glFramebufferRenderbuffer(0x8D40,0x8CE0,0x8D41,r)
assert G.glCheckFramebufferStatus(0x8D40)==0x8CD5
lab=func(G,'glGetUniformLocation',I,U,S)
shots=[]
profiling=os.getenv("PROFILE")
collect=os.getenv('PLATES')
if collect:
 import plates
 source=plates.sensor_id(cmds)
start=t0=time.perf_counter()
for i,(p,*a) in enumerate(cmds):
 a=[ids.get(q,q) if type(q)==str else q for q in a]
 name='gl'+p[0].upper()+p[1:]
 if collect and p=='useProgram' and a[0]==ids[source]:
  plates.save(target,cmds,i)
 if p.startswith('create'):
  ids[a[0]]=getattr(G,name)(*a[1:]) if p in ['createShader','createProgram'] else gen(p[6:])
 elif p=='shot':
  buf=create_string_buffer(W*H*4)
  G.glReadPixels(0,0,W,H,0x1908,0x1401,buf)
  pic=Image.frombytes('RGBA',(W,H),buf.raw).transpose(Image.Transpose.FLIP_TOP_BOTTOM).convert('RGB')
  if os.getenv('LOSSLESS'):pic.save(target/(str(a[0])+'.png'),compress_level=2)
  else:pic.save(target/(str(a[0])+'.jpg'),quality=94)
  shots.append((str(a[0]),pic))
  if profiling:
   now=time.perf_counter()
   print(f'{a[0]} {now-t0:.3f}s for frame incl. readback, {now-start:.3f}s elapsed',flush=True)
   t0=now
  else:print(str(a[0]),end=' ',flush=True)
 else:
  if p=='shaderSource':
   src=S(a[1].encode());a=[a[0],1,byref(src),None]
  elif p=='drawBuffers':
   attachments=a[0]
   a=[len(attachments),(U*len(attachments))(*attachments)]
  elif p=='bufferData':
   raw=(directory/a[1]).read_bytes()
   a=[a[0],len(raw),S(raw),a[2]]
  elif p=='bufferSubData':
   raw=(directory/a[2]).read_bytes()
   a=[a[0],a[1],len(raw),S(raw)]
  elif p=='texImage2D':
   if type(a[-1])==dict:
    if 'src' in a[-1]:
     pic=Image.open('dist/'+a[-1]['src']).convert('RGBA')
     a=a[:3]+[pic.width,pic.height,0]+a[3:5]+[S(pic.tobytes())]
    else:a[-1]=S(bytes(a[-1].values()))
  elif p=='bindFramebuffer' and a[1] is None:a[1]=back
  elif p in ['vertexAttribPointer','drawElements']:a[-1]=P(a[-1])
  elif p=='drawElementsInstanced':a[3]=P(a[3])
  elif p=='clearColor':a=list(map(c_float,a))
  elif p.startswith('uniform'):
   pr,k=a[0][1:].split('#');a[0]=lab(ids[pr],k.encode())
   if p.endswith('fv'):
    arr=a[1];a=[a[0],len(arr)//int(p[7]),(c_float*len(arr))(*arr)]
   elif p.endswith('f'):a[1:]=list(map(c_float,a[1:]))
  getattr(G,name)(*a)
  if p in ['compileShader','linkProgram']:
   log=create_string_buffer(6000)
   getattr(G,'glGet'+('Shader' if p=='compileShader' else 'Program')+'InfoLog')(a[0],6000,None,log)
   status=I()
   if p=='compileShader':G.glGetShaderiv(a[0],0x8B81,byref(status))
   else:G.glGetProgramiv(a[0],0x8B82,byref(status))
   if not status.value:raise RuntimeError(log.value.decode())
   if log.value:print(log.value)
  if p in ['drawArrays','drawElements','drawElementsInstanced','blitFramebuffer']:
   assert G.glCheckFramebufferStatus(0x8CA9)==0x8CD5
 check()
grid=Image.new('RGB',(960,180*((len(shots)+3)//4)))
for j,(t,pic) in enumerate(shots):
 thumb=pic.resize((240,180));ImageDraw.Draw(thumb).text((4,4),t,fill='white',stroke_width=1,stroke_fill='black')
 grid.paste(thumb,(j%4*240,j//4*180))
grid.save(target/'overview.jpg',quality=92)
print(' complete')
