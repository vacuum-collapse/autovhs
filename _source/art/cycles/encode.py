"""Quantise linear RGB illumination, retaining the underlying procedural light at doorways."""
from pathlib import Path
import numpy as np, base64
folder=Path('cache')
v=np.fromfile(folder/'points.raw',np.float32).reshape(-1,12)
tri=np.fromfile(folder/'indices.raw',np.uint32).reshape(-1,3)
z=np.load(folder/'bounce.npz')
a=z['rgb'].copy()
ids=z['ids']
mask=np.isin(v[:,6],[0,1,2,3,4,38,39])
assert np.array_equal(ids,np.where(mask)[0])
assert np.isfinite(a).all() and a.mean()>.01
# Filter along each surface only. No mixing across material boundaries,
# parallel walls, separate objects or the dark side of a partition.
e=tri[mask[tri[:,0]]]
u=np.searchsorted(ids,e.ravel())
w=np.searchsorted(ids,np.roll(e,1,axis=1).ravel())
x=np.r_[u,w];y=np.r_[w,u]
for _ in range(3):
 d=np.abs(a[x,1]-a[y,1])/(.056+.5*(a[x,1]+a[y,1]))
 weights=1./(1.+d*d*4)
 denom=np.bincount(x,weights,minlength=len(a))
 for c in range(3):
  b=np.bincount(x,a[y,c]*weights,minlength=len(a))
  a[:,c]=(b+3.1*a[:,c])/(denom+3.1)
print('Surface samples',len(ids),'ranges',np.percentile(a,[1,50,90,99,100]))
# Store three channels with square root companding.
data=np.rint(np.sqrt(np.clip(a/3.2,0,1))*255).astype('uint8')
code=base64.b64encode(data.tobytes()).decode()
out=Path(__file__).resolve().parents[2]/'dist'/'bounce.js'
out.write_text('// Cycles diffuse pass. Rebuild with art/cycles/encode.py.\nexport const lobbyBounce="'+code+'"\n')

