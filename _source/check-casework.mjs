import assert from 'node:assert/strict'
import {casePlan,officeCasework,officeHulls} from './dist/casework.js'
import {wastePlan} from './dist/desk-floor.js'
import {finishMask,selectFinishes} from './dist/palette.js'
import {signPainter} from './dist/lettering.js'
import {rays,sub} from './mesh-rays.mjs'

const families=new Set(),bins=new Set(),peaks={}
let trays=0,plans=0,contacts=0,builds=0,vertices=0
for(const type of ['desk','files'])for(let i=0;i<512;i++){
  const style=(i+.5)/512
  for(const fill of [0,.5,1])for(const disorder of [0,1]){
    const p={type,upside:i%2>0,variant:{style,seed:i,age:1,fullness:fill,width:.89}}
    const opts={disorder}
    const d=casePlan(p,opts)
    families.add(d.family);plans++
    assert(d.top===.742||d.files&&d.top<=1.3881)
    if(i%13===0)assert.deepEqual(d.chests,casePlan(p,opts).chests)
    const b=wastePlan(d)
    if(b){
      bins.add(b.type)
      assert(fill&&type==='desk'&&b.count>=0&&b.count<5)
      assert(b.x+b.radius<(d.twin?.201:.481)&&b.y+b.radius<.238)
      assert(b.height<.341)
      if(!disorder)assert.equal(b.count,0)
    }
    const hulls=officeHulls(p,disorder)
    assert(hulls.every(([x,y,w,b,z,t])=>Math.abs(x)+w*.5<.64&&
      Math.abs(y)+b*.5<.562&&z>=0&&z<t&&t<1.4))
    const opened=[]
    for(const c of d.chests){
      let prev
      for(const q of c.drawers){
        assert(q.x===c.x&&q.w<c.width&&q.z>c.base&&q.z+q.h<c.rim)
        if(prev)assert(prev.z+prev.h<q.z)
        if(q.gap>0)opened.push(q)
        prev=q
      }
    }
    assert.equal(opened.length,d.tray?1:0)
    if(!disorder)assert(!d.tray)
    if(d.tray){
      assert(!d.tray.slip&&d.tray.gap>0&&d.tray.gap<.24)
      assert.equal(opened[0],d.tray)
      trays++
    }
  }
}
assert.equal(families.size,6)
assert.equal(bins.size,3)
assert(trays>1200)

function sample(p,near,powered){
  const pos=[],indices=[],decals=[]
  const loc=([x,y,z])=>[x,y,p.upside?2.76-z:z]
  const dir=([x,y,z])=>[x,y,p.upside?-z:z]
  const layout=casePlan(p,{disorder:1})
  const tag=[layout.family,p.type,p.variant.seed,near,p.upside].join(' ')
  let low=Infinity,high=-Infinity,radius=0
  function vert(q,n,m,u,v,l){
    assert(Math.abs(Math.hypot(...n)-1)<1e-5,tag+' normal '+n)
    assert(l.every(x=>x>=0)&&l.banks.length===4)
    const [x,y,z]=loc(q)
    low=Math.min(low,z);high=Math.max(high,z)
    radius=Math.max(radius,Math.hypot(x,y))
    pos.push(...q,...n,m,u,v,...l)
    return pos.length/12-1
  }
  function quad(a,b,c,d){indices.push(a,b,c,b,d,c)}
  function tint(c){
    const l=c.map(x=>x*.72)
    l.banks=[.021,.17,.312,.019]
    return l
  }
  function light(){return tint([1,1,1])}
  function face(p,u,v,n,m,step,l){
    assert.equal(m,15)
    assert(l[0]<0&&l[1]>0&&l[2]>0)
    assert([...p,...u,...v,...n].every(Number.isFinite))
  }
  function foot(x,y,w,b){
    assert([x,y,w,b].every(Number.isFinite))
    assert(w>0&&b>0)
  }
  const opts={tint,at:loc,dir,foot,face,light,vert,quad,powered,disorder:1,
    letter:signPainter({vert,light,decals})}
  const x=near?1:5
  const room={path:[{x,y:-3},{x,y:3}]}
  const top=officeCasework(room,p,opts)
  assert.equal(top,layout.top)
  const size=pos.length/12
  const key=p.type+' '+(near||p.upside?'near':'far')
  peaks[key]=Math.max(peaks[key]||0,size)
  assert(size<5300,tag+' budget '+size)
  assert(low>=-1e-6&&low<.004,tag+' floor '+low)
  assert(Math.abs(top-high)<1e-6||p.type==='desk'&&high<=.757,tag+' highest '+high)
  assert(radius<(p.type==='desk'?.72:.68),tag+' clearance '+radius)
  for(const set of [indices,decals])for(let i=0;i<set.length;i+=3){
    const a=12*set[i],b=12*set[i+1],c=12*set[i+2]
    assert(pos[a+6]===pos[b+6]&&pos[b+6]===pos[c+6],tag)
    const u=sub(pos.slice(b,b+3),pos.slice(a,a+3)),v=sub(pos.slice(c,c+3),pos.slice(a,a+3))
    const area=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])
    assert(area>1e-12,tag+' degenerate triangle '+[a,b,c,area])
  }
  // Shoot a ray at each corner of the rectangular footprint the
  // placement solver relies on. The very top face must support it.
  const trace=rays({v:pos,i:indices,opaque:indices.length})
  for(const u of [-1,0,1])for(const v of [-1,1]){
    const x=(layout.files?.238:.5975)*u,y=layout.files?.05+.299*v:.321*v
    const hit=trace(loc([x,y,top+.018]),loc([x,y,top-.018]))
    assert(hit&&Math.abs(hit.t-.5)<1e-6,tag+' support '+[x,y,hit?.m,hit?.t])
    contacts++
  }
  if(layout.tray){
    const q=layout.tray,x=q.x-q.w*.318,z=q.z+q.h*.534
    const hit=trace(loc([x,q.y-.019,z]),loc([x,q.y+.013,z]))
    assert(hit&&[520,522].includes(hit.m),tag+' open tray')
    contacts++
  }
  if(p.upside){
    const z=p.type==='desk'?.61:.85
    for(const x of [-2.7,0,2.7]){
      assert(trace(loc([x,-2.83,1.31]),loc([0,0,z])),tag+' ceiling look')
      contacts++
    }
  }
  vertices+=size;builds++
}
for(const type of ['desk','files'])for(const [i,style] of [.034,.193,.38,.55,.72,.83,.979].entries()){
  for(const state of [0,1])for(const view of [0,1,2]){
    const upside=view===2,seed=(10+i*53)*347+view
    const p={type,x:0,y:0,upside,variant:{style,seed,age:state,fullness:state,width:1}}
    sample(p,view===1,Boolean(state))
  }
}
for(let m=520;m<=529;m++){
  const source=selectFinishes(finishMask([0,0,0,0,0,0,m]),'#version 300 es\n')
  assert(source.includes('NTW_OFFICE'))
}
console.log({plans,trays,bins:[...bins],families:[...families],builds,vertices,peaks,contacts})
