// A section through the production meshes. Evaluate all six fittings,
// including both sides of each material boundary and both desk frames.
import assert from 'node:assert/strict'
import {ceilingLamp,standingLamp,floorFixture,standardFlex} from './dist/lamps.js'
import {bureauLamp} from './dist/banker.js'
import {lightPlan} from './dist/fittings.js'
import {deskLight} from './dist/contents.js'
let total=0,probes=0
const peak={}
function sample(label,fn){
  const vertices=[],materials=new Set()
  let low=Infinity,high=-Infinity,radius=0
  function spot(p){
    assert(p.every(Number.isFinite),label+' position')
    radius=Math.max(radius,Math.hypot(p[0],p[1]))
    low=Math.min(low,p[2]);high=Math.max(high,p[2])
  }
  function unit(n){
    assert(Math.abs(Math.hypot(...n)-1)<1e-6,label+' invalid shading normal')
  }
  const api={
    light(x,y,z,n){assert(Math.abs(Math.hypot(...n)-1)<.002);return [.123,.207,.19]},
    vert(p,n,m,u,v,l){
      spot(p);unit(n);materials.add(m)
      assert([m,u,v,...l].every(Number.isFinite),label+' invalid surface')
      assert(l.every(x=>x>=0),label+' negative emission')
      vertices.push(...p,...n,m,u,v,...l)
      return vertices.length/12-1
    },
    quad(...ids){
      assert(ids.length===4&&ids.every(i=>i>=0&&i<vertices.length/12))
    },
    tube(a,b,r,m,c,N){
      spot(a);spot(b);materials.add(m)
      assert(Math.hypot(...a.map((x,i)=>x-b[i]))>.00025,label+' short segment')
      assert(r>0&&N>=4)
    },
    face(p,u,v,n,m){unit(n);materials.add(m)}
  }
  fn(api)
  const verts=vertices.length/12
  total+=verts
  peak[label]=Math.max(peak[label]||0,verts)
  return {vertices,low,high,radius,materials}
}
const H=2.721
for(const tone of [0,.24,.31,.52,.73,.975,1]){
  for(const [style,m] of [['pleat',301],['vellum',302],['bowl',303]]){
    const draw=api=>standingLamp(api,0,0,style,tone)
    const p=sample(style,draw)
    assert.deepEqual(p.vertices,sample(style,draw).vertices)
    assert(p.materials.has(m)&&p.materials.has(21))
    assert(p.radius<.233&&p.low<.004&&p.low>=0&&p.high<1.793)
    assert(p.high>(style==='bowl'?1.76:1.518))
  }
  for(const [style,z,m] of [['plafond',2.601,303],['paper',2.214,304],['paper',2.42,304],['enamel',2.465,305]]){
    const p=sample(style,api=>ceilingLamp(api,0,0,z,style,tone,H,tone<.5))
    assert(p.low>2.036&&p.high>=H-.001&&p.high<=H+.0021)
    assert(p.radius<.215&&p.materials.has(m))
    if(style!=='plafond')assert(p.materials.has(21))
  }
  const p=sample('banker',api=>bureauLamp(api,0,0,0,tone*.21))
  assert(p.materials.has(306)&&p.materials.has(300))
  assert(p.low===0&&p.high<.431&&p.radius<.152)
}
for(const side of [-1,1]){
  const p=sample('flex',api=>standardFlex(api,side,.407*side,0,0))
  assert(p.low>=0&&p.high<=.273)
}
const families=new Set(),styles=new Set()
for(let seed=0;seed<64;seed++){
  const spec={id:13,seed,entry:0,choose:'house'}
  const {room}=lightPlan(spec),{custom:c,emitters}=room
  const fixture=floorFixture(c.home)
  families.add(fixture.style)
  const source=emitters.find(q=>q.x===c.lampX&&q.y===c.lampY)
  assert.equal(source.beam,fixture.style)
  assert.equal(source.z,fixture.z)
  for(const p of c.pendants){
    assert(emitters.some(q=>q.beam===p.style&&q.x===p.x&&q.y===p.y&&q.z===p.z))
    styles.add(p.style);probes++
  }
  const prop={x:.41,y:-.09,a:seed*.63,variant:{seed,width:.91}}
  const a=deskLight(prop),b=deskLight({...prop,upside:true})
  if(a){
    assert.equal(a[0],b[0]);assert.equal(a[1],b[1])
    assert(Math.abs(a[2]+b[2]-2.76)<1e-9)
  }else assert.equal(b,null)
}
assert.equal(styles.size,3)
assert.equal(families.size,3)
console.log({probes,total,peak})
