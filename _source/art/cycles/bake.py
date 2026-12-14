"""Store diffuse irradiance at the actual WebGL vertex positions."""
from studio import *
ob,ids=parts
m=ob.data
for mat in materials.values():
 tree=mat.node_tree
 inp=tree.nodes.get('Principled BSDF').inputs['Normal']
 for link in list(inp.links):tree.links.remove(link)
bpy.ops.object.select_all(action='DESELECT')
ob.select_set(True)
bpy.context.view_layer.objects.active=ob
c=m.color_attributes.new(name='Bounce',type='FLOAT_COLOR',domain='POINT')
m.color_attributes.active_color_index=list(m.color_attributes.keys()).index('Bounce')
s.render.bake.target='VERTEX_COLORS'
s.render.bake.use_clear=True
s.cycles.use_adaptive_sampling=False
print('Baking',len(ids),'vertices at',s.cycles.samples,'samples')
t=time.time()
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},target='VERTEX_COLORS',use_clear=True)
a=np.empty(len(ids)*4,dtype=np.float32)
m.color_attributes['Bounce'].data.foreach_get('color',a)
a=a.reshape(-1,4)[:,:3].copy()
print('Bake elapsed',round(time.time()-t,2))
np.savez(folder/'bounce.npz',rgb=a,ids=ids)
for k in arch:
 f=(kinds[ids]==k)
 if f.any():print(k, f.sum(), np.percentile(a[f,1],[1,20,50,75,90,98,100]).round(3), np.mean(a[f],axis=0).round(3), 'current',np.mean(v[ids[f],9:],axis=0).round(3))

