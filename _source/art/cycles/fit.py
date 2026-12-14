"""Refit the small indirect illumination network. Run from the project root."""
import os,subprocess
from pathlib import Path
os.environ['OPENBLAS_NUM_THREADS']='1'
os.environ['OMP_NUM_THREADS']='1'
import numpy as np
from sklearn.neural_network import MLPRegressor
data=np.frombuffer(subprocess.check_output(['node','art/cycles/training.mjs']),np.float32).reshape(-1,13).astype(float)
pos,kind,target=data[:,:3].T
x=data[:,3:]
raw=np.exp(x[:,0])-.01
valid=(pos>1.3)&(pos<21.52)&(raw<1.6)
# Hold out a continuous 5 m slice including the corner and the chair.
test=(pos>=5.63)&(pos<10.63)&valid
train=valid&~test
y=np.log(target+.01)-x[:,0]
mu=x[train].mean(axis=0)
sd=x[train].std(axis=0).clip(.09)
X=(x-mu)/sd
model=MLPRegressor(hidden_layer_sizes=(12,),activation='relu',batch_size=1024,random_state=2578,
                   learning_rate_init=.01,max_iter=135,tol=.00002,n_iter_no_change=9)
model.fit(X[train],y[train])
print('Train',train.sum(),'holdout',test.sum(),'epochs',model.n_iter_)
pred=model.predict(X)
gain=(np.exp(pred+x[:,0])-.01)/np.maximum(.001,raw)
relit=raw*np.clip(gain,.28,1.58)
base=np.zeros_like(target)
for k in np.unique(kind):
 a=train&(kind==k)
 if a.any():base[kind==k]=raw[kind==k]*np.exp(np.median(y[a]))
def mae(arr,mask):
 return round(np.abs(np.sqrt(arr[mask])-np.sqrt(target[mask])).mean(),6)
for k in ['all',0,1,2,38,39]:
 a=test if k=='all' else test&(kind==k)
 print(k,a.sum(),'raw, material exposure, model',*[mae(t,a) for t in (raw,base,relit)])
assert mae(relit,test)<mae(base,test)
# Fold standardisation into the first layer. Export only scalar operations.
A,B=model.coefs_
A=A/sd[:,None]
a,b=model.intercepts_
a=a-mu@A
lines=['export function recoverBounce(g,z,nz,bleed,d,oc,key,localBank){',
 '  const a=Math.log(.01+g),b=z/2.76,c=nz,m=Math.log(.02+bleed),e=Math.sqrt(d),',
 '    f=oc,h=Math.sqrt(key),i=localBank,j=Math.exp(-z*3),k=Math.exp((z-2.76)*3)',
 '  const delta='+str(round(b[0],8))]
for t in range(len(a)):
 s=''.join(f'{v:+.8f}*{var}' for v,var in zip(A[:,t],'abcmefhijk'))
 lines.append(f'    {B[t,0]:+.8f}*Math.max(0,{a[t]:.8f}{s})')
lines+=['  return Math.max(.28,Math.min(1.58,(Math.exp(a+delta)-.01)/Math.max(.001,g)))','}']
p=Path('dist/transfer.js')
p.write_text(p.read_text().split('export function recoverBounce')[0]+'\n'.join(lines)+'\n')
