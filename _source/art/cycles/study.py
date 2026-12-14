"""Save a packed 15-second Cycles camera study and two stills. Run after bake.py."""
from studio import *
out=folder.parent
# Film a second angle with the same room and feed this frame to the tube.
# The browser captures a moving feed of the next room instead.
s.frame_set(1)
monitor=obj(bpy.data.cameras.new('Relay'),'Relay')
monitor.location=(-1.5,15.95,1.58)
monitor.rotation_euler=(math.radians(79),0,.05)
monitor.data.lens=17
s.camera=monitor
s.render.resolution_x=576;s.render.resolution_y=432
s.render.filepath=str(folder/'relay.png')
s.cycles.samples=6
bpy.ops.render.render(write_still=True)
s.camera=cam
mat=materials[27]
tree=mat.node_tree
nodes=tree.nodes
b=nodes.get('Principled BSDF')
def create(kind,x,y):
 o=nodes.new('ShaderNode'+kind)
 o.location=(x,y)
 return o
link=tree.links.new
uvs=create('UVMap',-1320,305);uvs.uv_map='Print'
screen=create('TexImage',-1070,300)
screen.image=bpy.data.images.load(str(folder/'relay.png'))
link(uvs.outputs[0],screen.inputs[0])
gray=create('RGBToBW',-727,275);link(screen.outputs[0],gray.inputs[0])
ramp=create('ValToRGB',-535,275);link(gray.outputs[0],ramp.inputs[0])
ramp.color_ramp.elements[0].color=(.018,.034,.027,1)
ramp.color_ramp.elements[1].position=.72
ramp.color_ramp.elements[1].color=(.31,.71,.535,1)
link(ramp.outputs[0],b.inputs['Emission Color'])
for j,vv in [(1,1.37),(346,1.37),(348,.46),(349,1.5),(354,.12),(355,.001),(360,.001)]:
 inp=b.inputs['Emission Strength'];inp.default_value=vv;inp.keyframe_insert(data_path='default_value',frame=j)
s.cycles.samples=int(os.getenv("SPP",40))
s.render.resolution_x=int(os.getenv('W',1600))
s.render.resolution_y=s.render.resolution_x*9//16
s.frame_set(24)
s.render.filepath='//film/'
s.render.threads_mode='AUTO'
s.render.use_persistent_data=True
s.render.use_file_extension=True
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(out/'No-Through-Way.blend'),compress=True)
for j in os.getenv('STILLS','24,326').split(','):
 if j:still(int(j))

