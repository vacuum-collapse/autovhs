// Rebuild the contact graph independently from the worker. Validate support
// and torque at every joint in the pile after the final object was dropped.
import assert from 'node:assert/strict'
import {settleContents,deskLight,deskFolio} from './dist/contents.js'
import {furnishings,footprints} from './dist/objects.js'
import {signPainter} from './dist/lettering.js'
const near=(x,y)=>Math.abs(x-y)<1e-8
const inside=(p,x,y)=>Math.abs((x-p.x)*p.c+(y-p.y)*p.s)<=p.w*.5+1e-9
  &&Math.abs((y-p.y)*p.c-(x-p.x)*p.s)<=p.d*.5+1e-9
const corners=p=>[-.5,.5].flatMap(a=>[-.5,.5].map(b=>[
  p.x+a*p.w*p.c-b*p.d*p.s,p.y+a*p.w*p.s+b*p.d*p.c]))
function apart(p,q){
  if(p.z+p.h<=q.z+1e-8||q.z+q.h<=p.z+1e-8)return true
  const P=corners(p),Q=corners(q)
  return [p,q].some(({c,s})=>[[c,s],[-s,c]].some(([u,v])=>{
    const proj=([x,y])=>u*x+v*y,A=P.map(proj),B=Q.map(proj)
    return Math.max(...A)<=Math.min(...B)||Math.min(...A)>=Math.max(...B)
  }))
}
let checked=0,loads=0,moved=0,maxItems=0
const types=new Set()
for(const kind of ['desk','boxes','files','cart']){
  const [w,d,y,base]={
    desk:[1.195,.642,0,.742],boxes:[1.046,.735,0,0],
    files:[.476,.598,.05,1.388],cart:[.463,.253,.209,.786]
  }[kind]
  for(let seed=0;seed<128;seed++)for(const disorder of [0,.48,1])for(const fill of [0,.01,.3,.76,1]){
    const options={top:base,inverted:kind==='boxes'&&seed%3===0}
    const items=settleContents(kind,seed,fill,disorder,options)
    const tag=[kind,seed,fill,disorder].join(' ')
    const deck={x:0,y,w,d,h:0,z:base,c:1,s:0}
    if(seed%8===0)assert.deepEqual(items,settleContents(kind,seed,fill,disorder,options))
    if(fill===0){
      if(kind==='desk')assert.deepEqual(items.map(p=>p.kind),['lamp','blotter'])
      else if(kind!=='boxes')assert.equal(items.length,0)
      else if(!options.inverted)assert.equal(items.length,1)
    }
    if(options.inverted){
      for(const width of [.86,1])for(const height of [.925,1]){
        const d=.53/height
        assert(items.some(p=>p.kind==='carton'&&p.z<d&&p.z+p.h>d+.001&&inside(p,.21/width,0)),
          tag+' missing ceiling zoom target')
      }
    }
    if(fill===1){
      if(kind==='desk')assert(items.length>=6,tag+' sparse desk')
      if(kind==='cart')assert(items.length>=6,tag+' sparse cart')
    }
    const moments=items.map(p=>[p.mass,p.mass*p.x,p.mass*p.y])
    for(let i=items.length-1;i>=0;i--){
      const p=items[i],base=p.on===-1?deck:items[p.on]
      types.add(p.kind)
      assert(p.on<i&&p.index===i&&p.mass>0&&p.h>0&&p.z>=0&&p.z+p.h<=1.7)
      assert(near(p.z,base.z+base.h),tag+' hovering')
      for(const [x,y] of corners(p))assert(inside(deck,x,y),tag+' over edge')
      for(let j=0;j<i;j++)assert(apart(p,items[j]),tag+' colliding footprints')
      const [m,mx,my]=moments[i]
      assert(near(p.load,m)&&near(p.mx,mx)&&near(p.my,my))
      assert(inside(base,mx/m,my/m)&&inside(p,mx/m,my/m),tag+' would fall')
      if(p.on>=0){
        for(let j=0;j<3;j++)moments[p.on][j]+=moments[i][j]
        loads++
      }
      if(disorder===0)assert.equal(Math.abs(p.angle),0)
      else if(Math.abs(p.angle)>.06)moved++
    }
    maxItems=Math.max(maxItems,items.length)
    checked++
  }
}
assert.deepEqual([...types].sort(),['lamp','blotter','pencil','form','folder','stamp','book','row','disk',
  'key','catalogue','spread','ledger','survey','ream','ivory','folders','clips','staples','pencils','accordion','tray',
  'pot','pad','calendar','mug','carton','open','tape','stapler','bottle'].sort())
assert(loads>6000&&moved>1000)
console.log({checked,loads,moved,maxItems,types:types.size})

// Independently inspect every point issued to the mesh builder. Include
// material coordinates, contact decals, rotated cases and upside-down desks.
let targets=0
const max={},radius={},heights={}
// A glance must land on rendered ink at the expected height. Test
// against the emitted paper triangles including the catalogue gutter.
function containsPoint(P,A,B,C){
  const u=B[0]-A[0],v=B[1]-A[1],a=C[0]-A[0],b=C[1]-A[1],q=u*b-v*a
  if(Math.abs(q)<1e-14)return false
  const dx=P.x-A[0],dy=P.y-A[1]
  const x=(dx*b-dy*a)/q,y=(u*dy-v*dx)/q
  const z=A[2]+x*(B[2]-A[2])+y*(C[2]-A[2])
  return x>=-1e-6&&y>=-1e-6&&x+y<=1.000001&&Math.abs(z-P.z)<1e-5
}
for(const type of ['desk','boxes','files','cart','copier'])for(let seed=0;seed<128;seed++){
  const upside=['desk','boxes','files'].includes(type)&&seed%2===1,theta=seed*1.748
  const prop={x:.814,y:5.25,a:theta,type,upside,variant:{seed,width:1,fullness:1,age:.38,style:(seed+.5)/128}}
  let n=0,r=0,h=0,hit=false
  const room={id:13,kind:'archive',seed,profile:{clutter:1,disorder:1}}
  const target=deskFolio(room,prop),points=new Map()
  assert.equal(!!target,type==='desk'&&!upside)
  if(target){
    targets++
    assert(near(Math.hypot(...target.normal),1)&&target.width>.13&&target.depth>.18)
    assert.equal(deskFolio({...room,profile:{clutter:0}},prop),null)
    for(const [x,y] of target.standing){
      assert((x-target.x)*target.normal[0]+(y-target.y)*target.normal[1]>.51)
    }
  }
  const vert=(p,q,m,u,v,l)=>{
    const dx=p[0]-prop.x,dy=p[1]-prop.y,z=upside?2.76-p[2]:p[2]
    assert([m,u,v,...p,...q,...l].every(Number.isFinite),type+' invalid vertex')
    assert(Math.hypot(...q)>.9,type+' degenerate normal')
    assert(z>=-1e-6&&z<1.702,type+' height '+z)
    if(m!==15)r=Math.max(r,Math.hypot(dx,dy))
    if(target&&(m===600||m===601))points.set(n,p)
    h=Math.max(z,h)
    return n++
  }
  const face=(p,u,v,d,m,step,l)=>{
    for(const a of [0,1])for(const b of [0,1])vert(p.map((x,j)=>x+u[j]*a+v[j]*b),d,m,a,b,l)
  }
  const tube=(p,q,w,m,color,k)=>{
    assert(Math.hypot(...p.map((v,j)=>v-q[j]))>.000001,type+' zero length tube')
    for(let i=0;i<=k;i++)for(const c of [p,q])vert(c,[0,0,1],m,i,0,color)
  }
  const quad=(...indices)=>{
    assert(indices.every(i=>i>=0&&i<n))
    if(!target||hit||!points.has(indices[0]))return
    const [a,b,c,d]=indices.map(i=>points.get(i))
    hit=containsPoint(target,a,b,c)||containsPoint(target,b,d,c)
  }
  const light=()=>Object.assign([.5,.7,.4],{banks:[.12,.1,.2,.3]})
  const rounded=(p,half,r,at,dir,m,tint)=>{
    for(const a of [-1,1])for(const b of [-1,1])for(const c of [-1,1]){
      const q=p.map((v,i)=>v+[a,b,c][i]*half[i])
      const normal=[0,0,c]
      vert(at(q),dir(normal),m,.5,.5,tint(normal,q))
    }
    n+=88
  }
  const letter=signPainter({vert,light,decals:[]})
  furnishings(room,{prop,face,light,tube,vert,quad,rounded,letter})
  if(target)assert(hit,seed+' missed page '+target.art)
  max[type]=Math.max(max[type]||0,n)
  radius[type]=Math.max(radius[type]||0,r)
  heights[type]=Math.max(heights[type]||0,h)
  assert(r<footprints[type]+.001,type+' oversize '+r)
  assert(n<10000,type+' vertices '+n)
  if(type==='desk'){
    const value=deskLight(prop)
    if(value)assert(Math.hypot(value[0]-prop.x,value[1]-prop.y)<.49)
  }
}
console.log({max,radius,heights,targets})
