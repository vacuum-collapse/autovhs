// Confirm each rejected draw range is outside at least one clip plane.
// Also check every indexed corner and each animated extreme against the
// worker bounds, including the reflected camera and very narrow zooms.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {random} from './dist/plan.js'
import {lensPlanes,visibleRuns} from './dist/frustum.js'

let corners=0,probes=0,rejected=0
const rng=random(657)
for(const [id,seed,choose] of [[10,2,'stairs'],[13,2592,'school'],[8,2592,'pool'],
   [6,2578,'atrium'],[12,2592,'concourse'],[5,2592,'hotel'],[13,2578,'sorting'],[1,7,'shutter'],[13,2592,'salon'],[13,2592,'municipal'],[13,10,'house']]){
  const room=build({id,seed,choose}),{v,i,runs,opaque}=room
  let next=0
  for(let k=0;k<runs.length;k+=8){
    const [start,end,x,y,z,X,Y,Z]=runs.subarray(k,k+8)
    assert.equal(start,next);next=end
    assert.equal(end%3,0)
    for(let n=start;n<end;n++){
      const p=12*i[n],kind=v[p+6]
      let dx=0,dz=0
      if(kind===66){dx=5.04;dz=.24}
      if(kind===61||kind===62)dx=.225
      if(kind>=89&&kind<=92)dx=1.332
      if(kind===74)dz=5.4
      if(kind===114||kind===115)dz=.016
      if(kind===53)dz=.13
      if(kind===54||kind===55){dx=1.01;dz=.6}
      if(Math.abs(v[p]-x)+dx>X+.00001||Math.abs(v[p+1]-y)+(kind===53?.05:0)>Y+.00001||Math.abs(v[p+2]-z)+dz>Z+.00001)
        assert.fail([choose,k,n,kind])
      corners++
    }
  }
  assert.equal(next,opaque)
  for(let shot=0;shot<56;shot++){
    const eye=[(rng()-.5)*16,rng()*room.depth,rng()*4-1],mirror=shot%2===0
    const a=6.28*rng(),p=(rng()-.5)*2.3,r=rng()*6.28
    const ca=Math.cos(a),sa=Math.sin(a),cp=Math.cos(p),sp=Math.sin(p)
    const forward=[sa*cp,ca*cp,sp],right=[ca,-sa,0],up=[-sa*sp,-ca*sp,cp]
    const axis=t=>right.map((x,j)=>Math.cos(t)*x+Math.sin(t)*up[j])
    const planes=lensPlanes(forward,axis(r),axis(r+Math.PI/2),.9+rng()*3,1.3+rng()*3)
    const draws=new Set(),mirrorZ=[0,.01,.016,.084,.063][shot%5]
    let last=0
    visibleRuns(runs,planes,...eye,mirror,(first,count)=>{
      assert(first>=last&&count>0&&first+count<=opaque)
      last=first+count
      for(let k=0;k<runs.length;k+=8)if(runs[k]>=first&&runs[k]<last){
        assert(runs[k+1]<=last);draws.add(k)
      }
    },mirrorZ)
    for(let k=0;k<runs.length;k+=8){
      probes++
      if(draws.has(k))continue
      rejected++
      let common=15
      for(let b=0;b<8;b++){
        const w=j=>runs[k+2+j]+((b>>j)&1?1:-1)*runs[k+5+j]
        const x=w(0)-eye[0],y=w(1)-eye[1],z=(mirror?mirrorZ-w(2):w(2))-eye[2]
        let beyond=0
        for(let l=0;l<4;l++){
          if(planes[l*6]*x+planes[l*6+1]*y+planes[l*6+2]*z<0)beyond|=1<<l
        }
        common&=beyond
      }
      assert(common>0)
    }
  }
}
assert(rejected>probes*.2)
console.log({corners,probes,rejected})
