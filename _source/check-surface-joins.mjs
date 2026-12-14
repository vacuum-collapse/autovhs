// Test the actual opaque triangles at the problem joints. A surface can
// look fine at one angle yet flicker on the next step if two triangles
// cover the same point at the same depth.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'

let probes=0
function singleSurface(room,axis,point,description){
  const {v,i,opaque}=room,u=(axis+1)%3,w=(axis+2)%3
  const hits=[]
  for(let k=0;k<opaque;k+=3){
    const a=12*i[k],b=12*i[k+1],c=12*i[k+2]
    if(Math.abs(v[a+axis]-point[axis])>1e-5||
       Math.abs(v[b+axis]-point[axis])>1e-5||
       Math.abs(v[c+axis]-point[axis])>1e-5)continue
    const x=point[u]-v[a+u],y=point[w]-v[a+w]
    const bx=v[b+u]-v[a+u],by=v[b+w]-v[a+w]
    const cx=v[c+u]-v[a+u],cy=v[c+w]-v[a+w],det=bx*cy-cx*by
    if(!det)continue
    const s=(x*cy-y*cx)/det,t=(y*bx-x*by)/det
    if(s>0&&t>0&&s+t<1)hits.push(v[a+6])
  }
  assert.equal(hits.length,1,description+' at '+point+' materials '+hits)
  probes++
}
for(const choose of ['atrium','ramp']){
  const signs=new Set()
  for(const seed of [0,2592,4194304,3571908897]){
    const room=build({seed,id:13,choose,entry:0})
    const c=room.custom
    signs.add(c.sign)
    if(choose==='atrium'){
      for(const [x,y] of [[c.A,9.5],[c.B,46.5]]){
        for(const s of [-1,1]){
          for(const z of [.5341,1.6337,2.5141]){
            singleSurface(room,1,[x+s*1.871,y,z],'gallery wall')
            singleSurface(room,1,[x+s*1.493,y,z],'door reveal')
          }
        }
        singleSurface(room,1,[x+.391,y,2.461],'door header')
      }
    }else{
      for(const {cx,cy,dx,dy,portal} of c.arcs){
        for(const s of [-1,1])
          singleSurface(room,0,[portal+s*1.6,cy-dy*9.711,1.378],'ramp jamb')
        for(const angle of [3.39,3.8,4.142]){
          const x=cx+dx*Math.sin(angle)*5.166,y=cy-dy*Math.cos(angle)*5.166
          singleSurface(room,2,[x,y,-3.12],'loading floor')
        }
        singleSurface(room,2,[cx-dx*3.301,cy-dy*3.977,-3.12],'upper landing gallery below')
      }
    }
  }
  assert.equal(signs.size,2,choose+' should exercise both orientations')
}
console.log({probes})
