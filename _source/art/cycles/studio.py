"""Rebuild the opening room from export.mjs, light it in Cycles, then shoot the 24 fps camera."""
from pathlib import Path
import math,json,sys,time,os
from math import sin,cos
import numpy as np
start=time.time()
import bpy
from mathutils import Matrix
root=Path(__file__).resolve().parents[2]/'dist'
folder=Path('cache').resolve()
params=json.loads((folder/'camera.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.render.threads_mode='FIXED'
s.render.threads=int(os.getenv("THREADS",8))
s.cycles.device='CPU'
s.cycles.max_bounces=6
s.cycles.diffuse_bounces=4
s.cycles.glossy_bounces=3
s.cycles.transparent_max_bounces=5
s.cycles.sample_clamp_indirect=5.
s.cycles.use_denoising=True
try:s.cycles.denoiser='OPENIMAGEDENOISE'
except TypeError:s.cycles.use_denoising=False  # Minimal Cycles builds omit OIDN.
s.cycles.use_adaptive_sampling=True
s.cycles.adaptive_threshold=.033
s.cycles.samples=int(os.getenv('SPP','8'))
s.render.resolution_x=int(os.getenv("W","896"))
s.render.resolution_y=int(s.render.resolution_x*9/16)
s.render.resolution_percentage=100
s.render.fps=24
s.render.use_persistent_data=True
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGB'
s.render.image_settings.compression=17
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=float(os.getenv('EXPOSURE','0.35'))
s.world=bpy.data.worlds.new('After closing')
s.world.use_nodes=True
s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.001,.001,.0008,1)
v=np.fromfile(folder/'points.raw',np.float32).reshape(-1,12)
i=np.fromfile(folder/'indices.raw',np.uint32).reshape(-1,3)
kinds=v[:,6].astype(np.int32)
# The refurbished lobby has separate stock for diffuser sheets, catches,
# ducts and return grilles. Keep the existing Cycles lamp calibration.
diffusers=np.isin(kinds,[720,721])
for part,finish in ((720,6),(721,7),(724,28),(725,11),(728,9),(731,8),(737,2)):
 kinds[kinds==part]=finish
def load(k):return bpy.data.images.load(str(root/('map%d.webp'%k)),check_existing=True)
def material(k,name,color,rough=.7,metal=0.,tex=None,strength=0.,em=None):
 m=bpy.data.materials.new(name)
 m.use_nodes=True
 tree=m.node_tree
 b=tree.nodes.get('Principled BSDF')
 b.inputs['Base Color'].default_value=(*color,1)
 b.inputs['Roughness'].default_value=rough
 b.inputs['Metallic'].default_value=metal
 def node(kind,x,y):
  o=tree.nodes.new('ShaderNode'+kind)
  o.location=(x,y)
  return o
 link=tree.links.new
 if tex is not None:
  img=node('TexImage',-970,320);img.image=load(tex)
  uv=node('UVMap',-1160,320);uv.uv_map='Print'
  link(uv.outputs[0],img.inputs[0])
  mod=node('MixRGB',-620,320);mod.blend_type='MULTIPLY'
  mod.inputs[0].default_value=1;mod.inputs[2].default_value=(*color,1)
  link(img.outputs[0],mod.inputs[1]);out=mod.outputs[0]
  if k in (0,1,2):
   wear=node('TexImage',-970,-83);wear.image=load(5 if k==0 else 3)
   uv2=node('UVMap',-1160,-72);uv2.uv_map='Age'
   link(uv2.outputs[0],wear.inputs[0])
   pat=node('MixRGB',-385,235);pat.blend_type='MULTIPLY'
   pat.inputs[0].default_value=.79 if k==0 else .19
   link(wear.outputs[0],pat.inputs[2]);link(out,pat.inputs[1])
   out=pat.outputs[0]
  link(out,b.inputs['Base Color'])
  if strength>0:
   bump=node('Bump',-359,-136)
   bump.inputs['Strength'].default_value=strength
   bump.inputs['Distance'].default_value=.0028 if k!=1 else .005
   link(img.outputs[0],bump.inputs['Height']);link(bump.outputs[0],b.inputs['Normal'])
 if k==20 or k==40:
  n=node('VertexColor',-560,265);n.layer_name='Pigment'
  link(n.outputs[0],b.inputs['Base Color'])
 if k in (36,37):
  b.inputs['Coat Weight'].default_value=.27;b.inputs['Coat Roughness'].default_value=.265
  noise=node('TexNoise',-746,-56);noise.inputs['Scale'].default_value=450
  p=node('TexCoord',-1050,-50);link(p.outputs['Object'],noise.inputs[0])
  bump=node('Bump',-370,-36);bump.inputs['Strength'].default_value=.27;bump.inputs['Distance'].default_value=.00067
  link(noise.outputs[0],bump.inputs['Height']);link(bump.outputs[0],b.inputs['Normal'])
 if em:
  b.inputs['Emission Color'].default_value=(*em[0],1)
  b.inputs['Emission Strength'].default_value=em[1]
  if k==6:
   col=node('VertexColor',-608,-210);col.layer_name='Pigment'
   a=node('MixRGB',-280,130);a.blend_type='MULTIPLY';a.inputs[0].default_value=1
   link(col.outputs[0],a.inputs[1]);link(out,a.inputs[2])
   link(a.outputs[0],b.inputs['Emission Color'])
   m.cycles.emission_sampling='NONE'
 return m
desc={
0:('Faded wheat paper',(1.26,1.37,1.16),.81,0,0,.49),
1:('Flax broadloom',(.762,.739,.647),.942,0,1,.87),
2:('Fissured panel',(.974,.999,1.056),.875,0,2,.56),
3:('Rubber cove',(.058,.034,.019),.4),
4:('Top bead',(.11,.065,.037),.44),
5:('Old nylon plate',(.52,.411,.27),.43),
6:('Diffuser',(.58,.57,.694),.34,0,7,.17,((1,.95,.8),5.45)),
7:('Unpowered fitting',(.24,.23,.23),.63,0,7,.21),
8:('Return air',(.31,.305,.296),.64),
9:('Duct',(.007,.005,.004)),11:('Hard chrome',(.619,.598,.563),.175,.93),
12:('Nitrile',(.013,.012,.01),.68),15:('Contact',(0,0,0)),
20:('Joinery',(.085,.069,.056),.59),21:('Standby',(.16,.33,.06),.3,0,None,0,((.24,1,.43),1.6)),
27:('Phosphor',(.014,.04,.027),.117,.18,None,0,((.125,.451,.328),1.35)),
28:('Enamel rail',(.413,.415,.375),.36,.21),29:('Ply backing',(.121,.048,.021),.46),
33:('Moulded ABS',(.461,.382,.279),.419),34:('Saturated backing',(.143,.078,.028)),35:('Curl',(.47,.329,.135)),
36:('Oxblood vinyl',(.245,.014,.0065),.355),37:('Worn vinyl',(.207,.008,.004),.319),
38:('Corner bead',(.538,.392,.18),.62),39:('Grid',(.54,.534,.474),.54,.12),
40:('Rack',(.082,.071,.061),.398,.14),45:('Control panel',(1.09,1.119,1.08),.58,0,6,.37),
46:('Prismatic lens',(.68,.66,.55),.45),47:('Rubber toe',(.071,.061,.041),.36),
48:('Tube diffuser',(1.,1.,1.),.38,0,7,.16,((1,.95,.81),8.)),
49:('Switch plate',(.59,.53,.44),.5)}
print('Cycles',bpy.app.version_string,'CPU',s.render.threads,'threads',flush=True)
matids=np.unique(kinds[i[:,0]])
materials={k:material(k,*desc.get(k,('Fitting %d'%k,(.21,.19,.15)))) for k in matids}
coords=v[:,0:3].copy()
norms=v[:,3:6].copy()
norms/=np.maximum(np.linalg.norm(norms,axis=1)[:,None],1e-8)
ax=np.abs(norms[:,0])>.7
u=np.where(ax,v[:,1],v[:,0]);h=v[:,2]
seed=np.where(ax,v[:,0],v[:,1])
uv=v[:,7:9].copy()
serial=np.floor(uv[diffusers,0]*.5).astype(np.int32)
sheet=uv[diffusers].copy()
sheet[:,0]-=serial*2
sheet[serial%2==1,0]=1-sheet[serial%2==1,0]
sheet[(serial//2)%2==1,1]=1-sheet[(serial//2)%2==1,1]
uv[diffusers]=sheet*[.972,.932]+[.014,.034]
age=np.stack([u*.161+seed*.315,np.clip((h-.119)/2.63,.002,.998)],axis=-1)
for k in (0,1,2):
 mask=kinds==k
 if k==0:
  uv[mask,0]=u[mask]/1.93+seed[mask]*.723
  uv[mask,1]=h[mask]/1.94-seed[mask]*.13
 else:
  uv[mask]=coords[mask,:2]*(.594 if k==1 else 1/1.2)
  age[mask]=coords[mask,:2]*.173
uv[np.isin(kinds,[6,7,45,48]),1]=1-uv[np.isin(kinds,[6,7,45,48]),1]
tri=coords[i]
cross=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0])
flip=(cross*norms[i[:,0]]).sum(1)<0
i[flip]=i[flip][:,[2,1,0]]
pigment=np.ones((len(v),4),np.float32)
pigment[:,:3]=np.clip(v[:,9:12]*1.63,.001,.79)
pigment[kinds==6,:3]=v[kinds==6,9:12]*np.array([.943,1.,.945])
pigment[(kinds==20)&(np.abs(v[:,0]-1.79)<.48),:3]=[.092,.0038,.0018]
def obj(data,name):
 o=bpy.data.objects.new(name,data);s.collection.objects.link(o);return o
def mesh(name,idx):
 mask=np.isin(kinds[i[:,0]],idx)
 f=i[mask]
 if not len(f):return
 ids,fi=np.unique(f.reshape(-1),return_inverse=True)
 m=bpy.data.meshes.new(name)
 m.vertices.add(len(ids));m.vertices.foreach_set('co',coords[ids].ravel())
 m.loops.add(fi.size);m.loops.foreach_set('vertex_index',fi.astype(np.int32))
 m.polygons.add(len(f));m.polygons.foreach_set('loop_start',np.arange(0,fi.size,3,dtype=np.int32))
 m.update()
 for k in matids:m.materials.append(materials[k])
 m.polygons.foreach_set('material_index',np.searchsorted(matids,kinds[f[:,0]]).astype(np.int32))
 m.polygons.foreach_set('use_smooth',np.ones(len(f),bool))
 m.normals_split_custom_set_from_vertices(norms[ids].tolist())
 for nm,val in [('Print',uv),('Age',age)]:
  layer=m.uv_layers.new(name=nm)
  layer.uv.foreach_set('vector',np.ascontiguousarray(val[f.ravel()],np.float32).ravel())
 col=m.color_attributes.new(name='Pigment',type='FLOAT_COLOR',domain='POINT')
 col.data.foreach_set('color',pigment[ids].ravel())
 m.update()
 return obj(m,name),ids
arch=[0,1,2,3,4,38,39]
parts=mesh('01   Ground floor',arch)
others=mesh('02   Furniture, electrical and lost surfaces',list(set(matids)-set(arch)))
for j,l in enumerate(params['lights']):
 if not l['energy']:continue
 light=bpy.data.lights.new('FL  %02d'%j,'AREA')
 light.shape='RECTANGLE';light.size=1.092;light.size_y=.468
 light.energy=41*l['energy']
 light.color=(.953+.037*l['warm'],1.,.871-.185*l['warm'])
 lamp=obj(light,light.name);lamp.location=(l['x'],l['y'],2.697)
# The lens is matched to the WebGL frustum. Two stops of headroom in the overheads.
cam=obj(bpy.data.cameras.new('Hand camera'),'03   Hand camera')
cam.data.sensor_fit='HORIZONTAL';cam.data.sensor_width=36;cam.data.clip_start=.038;cam.data.clip_end=66
cam.rotation_mode='QUATERNION'
s.camera=cam
s.frame_start=1;s.frame_end=len(params['frames'])
def shoot(f):
 a,b,c,d,e,g=sin(f['yaw']),cos(f['yaw']),sin(f['pitch']),cos(f['pitch']),sin(f['roll']),cos(f['roll'])
 cam.matrix_world=Matrix(((b*g-a*c*e,-a*c*g-b*e,-a*d,f['x']),(-a*g-b*c*e,-b*c*g+a*e,-b*d,f['y']),(d*e,d*g,-c,f['z']),(0,0,0,1)))
 cam.data.lens=18*f['zoom']/.567*9/16
for j,f in enumerate(params['frames']):
 shoot(f)
 cam.keyframe_insert(data_path='location',frame=j+1);cam.keyframe_insert(data_path='rotation_quaternion',frame=j+1)
 cam.data.keyframe_insert(data_path='lens',frame=j+1)
print('Mesh ready in',round(time.time()-start,2),'sec',flush=True)
def still(j):
 s.frame_set(j)
 s.render.filepath=str(folder/('f%03d.png'%j))
 before=time.time()
 bpy.ops.render.render(write_still=True)
 print('Frame',j,'took',round(time.time()-before,3),'sec',flush=True)
if __name__=='__main__':
 for j in os.getenv('STILLS','24,112').split(','):
  if j:still(int(j))
