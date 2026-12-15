// Floor-space audit for the archive shelves. The walk, including any
// retracing, is sampled directly from the generated route. This is separate
// from the exact segment versus rectangle test used in recordsPlan.
import assert from 'node:assert/strict'
import {at,plan,random} from './dist/plan.js'
import {recordsFixtures,recordsPlan,recordsStock} from './dist/records.js'
import {rig} from './dist/maintenance.js'
import {signPainter} from './dist/lettering.js'
const near=(x,y)=>Math.abs(x-y)<1e-7
const gap=(x,y,b)=>Math.hypot(Math.max(0,b.x-x,x-b.X),Math.max(0,b.y-y,y-b.Y))
const modes=new Set()
let interior=0,ceilings=0,opened=0,tilted=0,count=0,rooms=0,maxCount=0,maxVerts=0
let returns=0,worktops=0
let minPath=Infinity,minProp=Infinity,minWall=Infinity,coils=0
function auditRows(b,p){
  const half=b.w*.5-.031
  const {rows,total}=recordsStock(b,p)
  assert.equal(total,rows.reduce((n,r)=>n+r.items.length,0))
  assert.equal(recordsStock(b,{...p,clutter:0}).total,0)
  assert.equal(rows.length,b.levels)
  assert(rows.at(-1).z+b.pitch<b.h)
  for(const row of rows){
    if(row.items.length)modes.add(row.mode)
    for(const [i,t] of row.items.entries()){
      assert(t.y>=-.115&&t.y+t.d<=b.d-.012)
      assert(t.z>=row.z&&t.z+t.h<=row.z+b.pitch-.024)
      if(t.mode==='index'&&t.y<0)opened++
      if(t.mode==='ledgers'||t.mode==='binders'){
        const {x,c,s,t:w,h,side}=t
        if(s>.001)tilted++
        const prev=row.items[i-1]
        assert(near(c*c+s*s,1)&&w>0)
        assert(x*side+s*h<=half+1e-8,'through end plate')
        assert(x*side-c*w>=-half-1e-8,'through left plate')
        assert(c*h+s*w<b.pitch-.024)
        if(prev)assert(near(side*(prev.x-x)*c,prev.t),'intersecting covers')
        else assert(near(x*side+s*h,half),'missing end support')
        continue
      }
      assert(Math.abs(t.x)+.5*t.w<=half+.001,row.mode+' side clearance')
      if(t.mode==='folders'&&t.z>row.z){
        const prev=row.items[i-1]
        assert(prev&&near(prev.z+prev.h,t.z))
        assert(Math.abs(prev.x-t.x)<.42*prev.w&&Math.abs(prev.y-t.y)<.42*prev.d)
      }
      for(let j=0;j<i;j++){
        const a=row.items[j]
        assert(a.z+a.h<=t.z+1e-7||Math.abs(t.x-a.x)>=(a.w+t.w)*.5-1e-8,
          'overlap '+row.mode)
      }
    }
  }
  return total
}

function checkFixtureMesh(room,expected){
  let n=0
  function vector(v){assert(v.every(Number.isFinite))}
  function normal(q){vector(q);assert(Math.hypot(...q)>.98,'invalid normal')}
  const light=()=>Object.assign([.43,.5,.49],{banks:[.12,.1,.2,.3]})
  function vert(p,q,m,u,v,l){
    vector(p);normal(q);vector([m,u,v,...l])
    return n++
  }
  const api={
    light,vert,quad:(...ids)=>assert(ids.every(i=>i>=0&&i<n)),
    letter:signPainter({vert,light,decals:[]}),
    face(p,u,v,q,m,step,l){
      vector([...p,...l]);normal(q)
      assert(Math.hypot(...u)>0&&Math.hypot(...v)>0)
      n+=4
    },
    tube(a,b,r,m,col,segments=12){
      const len=Math.hypot(...a.map((v,k)=>v-b[k]))
      assert(len>.000001,'zero-length tube')
      vector([...a,...b,...col])
      n+=2*(1+segments)
    }
  }
  const result=recordsFixtures(room,api)
  assert.equal(result.count,expected)
  if(room.cable?.coil){
    const was=n
    rig(room,{...api,rand:random(room.seed+19)})
    n=was
    coils++
  }
  return n
}

for(let seed=0;seed<104;seed++)for(const [choose,theme] of [['archive','office'],['offices','office'],['columns','dispatch'],['reception','dispatch']]){
  const controls={density:1,clutter:1,disorder:seed%4===0?0:1,complexity:seed%3*.5,
    mixedness:seed%2,decoherence:seed%4===2?1:0,material:seed%4===2?'wood':'auto'}
  const room=plan({id:13,seed,choose,entry:((seed%5)-2)*2.1,part:{theme},controls})
  const bays=recordsPlan(room),p=room.profile
  rooms++
  assert(bays.length<=9)
  if(seed%8===0){
    assert.deepEqual(recordsPlan(room),bays)
    for(const settings of [{classic:true},{density:0}]){
      assert.deepEqual(recordsPlan({...room,profile:{...p,...settings}}),[])
    }
  }
  if(room.inversion)ceilings++
  let pieces=0
  for(const [i,b] of bays.entries()){
    const s=b.area
    interior++
    if(b.free)returns++
    if(b.worktop)worktops++
    for(const w of room.walls)if(w.z<2.31){
      const d=Math.hypot(Math.max(0,w.x-s.X,s.x-w.X),Math.max(0,w.y-s.Y,s.y-w.Y))
      minWall=Math.min(minWall,d)
      assert(d>.0369,'wall clearance')
    }
    for(const q of room.props){
      const d=gap(q.x,q.y,s)
      minProp=Math.min(d,minProp)
      assert(d>=.592)
    }
    for(let t=0;t<room.length;t+=.138){
      const [x,y]=at(room,t)
      const d=gap(x,y,s)
      minPath=Math.min(minPath,d)
      assert(d>=.826-1e-7,'approach obstructed')
    }
    for(const q of bays.slice(0,i)){
      const a=q.area
      assert(a.x>=s.X||s.x>=a.X||s.y>=a.Y||a.y>=s.Y,'intersecting racks')
    }
    pieces+=auditRows(b,p)
  }
  count+=pieces
  maxCount=Math.max(maxCount,pieces)
  if(seed%5===0)maxVerts=Math.max(maxVerts,checkFixtureMesh(room,pieces))
}
assert.deepEqual([...modes].sort(),['binders','cartons','folders','index','ledgers','plans'])
assert(maxCount>500&&count>32000&&opened>0&&ceilings>0&&coils>0&&tilted>0)
assert(maxVerts<40000)
console.log({rooms,interior,returns,worktops,count,maxCount,maxVerts,minPath,minWall,minProp,tilted,opened,ceilings,coils})
if(process.argv.includes('--mesh')){
  const {build}=await import('./dist/build.js')
  // This coil belongs to the original archive. Mixed mode can give
  // the same seed a completely different set of cable crossings.
  const room=build({choose:'archive',seed:2592,id:13,entry:0,controls:{layout:'original'}})
  assert(room.cable?.coil)
  let nulls=0
  for(let i=3;i<room.v.length;i+=12)if(!(Math.hypot(room.v[i],room.v[i+1],room.v[i+2])>.01))nulls++
  assert.equal(nulls,0)
  console.log({kind:room.kind,seed:room.seed,verts:room.v.length/12,nulls})
}
