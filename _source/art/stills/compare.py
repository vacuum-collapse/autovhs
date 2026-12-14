"""Compare the release's room-specific shaders against the complete renderer.

Run in a fixed checkout from the project root. With no scene names, cover
all original opening families. Keeps the command log and actual GLES
images of both runs for independent inspection.
"""
from pathlib import Path
import math
import os
import subprocess
import sys
import time
from PIL import Image,ImageChops,ImageStat

tests={
 'municipal':'4,9.43,26.8,53,69,76.4',
 'school':'7,17,24,28,34,66,79.8',
 'salon':'1,6,9,15,22.4',
 'pool':'3,13,22,32',
 'lobby':'3,12,16,30',
 'stairs':'5,17,29,44',
 'house':'2,8,18,24,40',
 'bathroom':'2,7,17,26',
 'laundry':'2,8,12,20,36',
 'gates':'3,11,24,39',
 'ramp':'5,17,32,55',
 'sorting':'2,16,25,40',
 'atrium':'3,12,33',
 'hotel':'6,13,25,30,44',
 'forks':'2,14,32',
 'security':'4,13,28,42',
 'offices':'4,20,36',
 'archive':'1,13,28',
 'columns':'3,12,21',
 'jump':'3,15,29,46',
 'door':'6,19,37',
 'phone':'5,20,34',
 'hide':'3,14,26'
}

def run(folder,name,seed,width,options):
    seq=tests.get(name,'3,9,16,22,33')
    how='clean'
    results=[]
    for mode in ('full','local'):
        out=folder/mode
        out.mkdir(exist_ok=True,parents=True)
        args=[sys.executable,'-Bu',str(Path(__file__).with_name('render.py')),name,seed,seq,how,width,str(out)]
        env=dict(os.environ,PROFILE='1',CONTROLS=options+'&shader='+mode)
        start=time.monotonic()
        with (out/'run.log').open('w') as log:
            subprocess.run(args,stdout=log,stderr=subprocess.STDOUT,env=env,check=True)
        results.append(round(time.monotonic()-start,1))
    peak=0
    err=0
    diff=[]
    for t in seq.split(','):
        scene=t+'.jpg'
        with Image.open(folder/'full'/scene) as ref,Image.open(folder/'local'/scene) as alt:
            delta=ImageChops.difference(ref,alt)
            if delta.getbbox():
                diff.append(t)
                peak=max(peak,max(b for a,b in delta.getextrema()))
                err=max(err,max(ImageStat.Stat(delta).rms))
    db=round(20*math.log10(255/err),2) if err else 'identical'
    print(name,seed,'seconds',*results,'min PSNR',db,'peak',peak,'changed',diff,flush=True)
    # JPEG macroblock round-off near edges can amplify small differences.
    return err<1.6 and peak<64

if __name__=='__main__':
    folder=Path(sys.argv[1])
    seed=os.getenv('SEED','2592')
    width=os.getenv('WIDTH','480')
    options=os.getenv('CONTROLS','')
    fails=[]
    for scene in sys.argv[2:] or tests:
        try:
            if run(folder/scene,scene,seed,width,options):
                continue
        except subprocess.CalledProcessError:
            print('render failed',scene,folder/scene,flush=True)
        fails.append(scene)
    if fails:
        sys.exit('Inspect comparisons for '+', '.join(fails))
