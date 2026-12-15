// Slow mesh test. Run with node --expose-gc check-palier-mesh.mjs
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {carMotion,gateMotion} from './dist/palier.js'
import {at} from './dist/plan.js'
import {apartmentHeight} from './dist/enfilade-level.js'
import {rays} from './mesh-rays.mjs'

const {abs,max,min,hypot,sqrt}=Math
let probes=0,stages=0,edges=0,total=0,peak=0,doors=0
function pose(mesh,age,gatesOnly=false){
  const v=mesh.v.slice(),i=[],pull=gateMotion(age)
  const dy=sqrt(.152**2+.077**2-(.077-pull/15)**2)-.152
  for(let k=0;k<v.length;k+=12){
    const material=v[k+6],x=v[k+7],y=v[k+8]
    if(material===810||material===811){
      assert(x>=0&&x<=1)
      v[k]+=pull*x
      if(material===811){
        assert.equal(abs(y),1)
        v[k+2]+=dy*y
      }
    }else if(material>=813&&material<=817)v[k+2]+=carMotion(age,x>6)
  }
  for(let j=0;j<mesh.opaque;j+=3){
    const k=mesh.i[j]*12,m=mesh.v[k+6]
    if(!gatesOnly||m===810||m===811)i.push(mesh.i[j],mesh.i[j+1],mesh.i[j+2])
    if(m!==811)continue
    for(let edge=0;edge<3;edge++){
      const a=mesh.i[j+edge]*12,b=mesh.i[j+(edge+1)%3]*12
      if(abs(mesh.v[a+7]-mesh.v[b+7])<.1)continue
      const length=r=>hypot(r[a]-r[b],r[a+2]-r[b+2])
      const L=length(mesh.v)
      // Two sides of the actual strap, excluding the diagonal across it.
      if(abs(L-2*hypot(.152,.077))<.000015){
        assert(abs(length(v)-L)<.00001)
        edges++
      }
    }
  }
  return rays({v,i,opaque:i.length})
}
for(const seed of [2587,2590,2593,2599,2600]){
  const room=build({id:13,seed,choose:'salon',controls:{layout:'original'}})
  total+=room.v.length/12
  peak=max(peak,room.v.length/12)
  const c=room.custom,a=c.landings,l=a.lifts[0]
  assert(a)
  const closed=pose(room,-1,true),open=pose(room,5.48,true),all=pose(room,5.48)
  let struck=0,pass=0
  // Sweep the clear opening up to the projecting trolley grip.
  for(let z=.318;z<1.947;z+=.129)for(let u=-.474;u<.266;u+=.0217){
    const A=[l.x+u,l.y-.739,l.z+z],B=[l.x+u,l.y+.163,l.z+z]
    if(closed(A,B))struck++
    assert(!open(A,B),JSON.stringify({seed,u,z,hit:open(A,B)}))
    assert(!all(A,B),JSON.stringify({seed,u,z,hit:all(A,B)}))
    pass++
  }
  assert(struck>.126*pass)
  doors+=pass
  for(let s=.38;s<room.length-.32;s+=.297){
    const [x,y]=at(room,s)
    if(y<a.start||y>a.end)continue
    const h=apartmentHeight(room,s)
    for(const [u,v] of [[x,y],[x-.273,y],[x+.273,y],[x,y-.196],[x,y+.196]]){
      if(v<a.start+.025||v>a.end-.025)continue
      const hit=all([u,v,h+2.013],[u,v,h-.577])
      assert(hit&&hit.t*2.59>1.744,seed+' clearance '+JSON.stringify({s,x,y,u,v,h,hit}))
      probes++
    }
  }
  for(const flight of a.stair){
    const h=abs(flight.rise)
    for(let i=0;i<flight.count;i++){
      const z=flight.rise>0?(i+1)*h:(flight.count-i)*h
      const y=flight.y+(i+.424*Math.sign(flight.rise))*flight.tread
      for(const u of [0,.383,-.63,.93,-.957]){
        const x=flight.x+u
        const hit=all([x,y,z+.38],[x,y,z-.03])
        assert(hit&&abs(.38-hit.t*.41)<.003,seed+' surface z '+JSON.stringify({x,y,z,hit}))
        stages++
      }
    }
  }
  console.log({seed,vertices:room.v.length/12,latched:struck,open:pass})
  global.gc?.()
}
assert(edges>1600&&peak<321000)
console.log({total,peak,probes,stages,edges,doors})

