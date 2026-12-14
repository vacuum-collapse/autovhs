// Confirm a shoulder-width path across the actual school mesh. This also
// protects the working high-bay reflection bit set, four open sight lights,
// two clear backboards and service fixtures from meshing and culling regressions.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {plan,at} from './dist/plan.js'
import {rays} from './mesh-rays.mjs'

const sides=new Set(),routes=new Set(),lampsSeen=new Set()
let panes=0,backboards=0,probes=0,maxVerts=0,lamps=0,fixtures=0,panels=0
function check(seed,entry,controls,last){
  const r=build({id:13,seed,entry:entry??plan({seed,id:12}).exit,choose:'school',controls,last})
  assert.equal(r.custom.towardPool,last!=='pool')
  const {v,i,opaque,custom:{highBays,court,sign}}=r
  maxVerts=Math.max(maxVerts,v.length/12)
  const hit=rays(r)
  sides.add(sign);routes.add(court.route)
  const label='school '+seed+' entrance '+r.entry+' '
  assert.equal(highBays.length,35)
  let panelCount=0,highPanes=0,letters=0,clocks=0,hangers=0,doors=0,mask
  const types=new Set()
  lampsSeen.add(court.pendants)
  for(let k=0;k<v.length;k+=12){
    types.add(v[k+6])
    if(v[k+6]===129)letters++
    if(v[k+6]===413)clocks++
    if(v[k+6]===414)doors++
    if(v[k+6]===419)hangers++
    if(v[k+6]===418)assert(v[k+7]>=0&&v[k+7]<=17,label+'notice column')
    if(v[k+6]===412){
      const {x,y}=r.custom.ball
      assert(Math.abs(v[k]-x)<.118&&Math.abs(v[k+1]-y+.12)<.001,label+'panel print')
    }
    if(v[k+6]===64){
      const a=v[k+7],b=v[k+8]
      assert(Number.isInteger(a)&&Number.isInteger(b)&&Math.max(a,b)<2**22)
      if(!mask)mask=[a,b]
      assert(mask[0]===a&&mask[1]===b)
    }
    if(v[k+6]!==68||Math.abs(v[k+3])<.9)continue
    // A real glazed leaf has no backing card. Trace in both directions
    // through the centre to catch accidentally sealed or misplaced panels.
    const center=[0,0,0],n=Array.from(v.subarray(k+3,k+6))
    for(let j=0;j<4;j++)for(let axis=0;axis<3;axis++)center[axis]+=.25*v[k+12*j+axis]
    const point=d=>n.map((a,j)=>center[j]+a*d)
    assert.equal(hit(point(-.071),point(.071)),undefined,label+'obscured glass')
    if(center[2]>2.75){
      assert.ok(Math.abs(Math.abs(center[0])-12.8)<.001&&Math.abs(center[1]-29)<.001)
      assert.ok(v[k+11]<-.5,label+'wired mesh embedded in backboard')
      highPanes++
    }else{
      assert.ok(v[k+11]>=0)
      panelCount++
    }
    k+=3*12
  }
  assert.equal(panelCount,4)
  assert.equal(highPanes,2)
  assert.ok(types.has(court.pendants?401:135),label+'missing high-bay lenses')
  for(const m of [402,403,404,405,406,409,410,411,412,413,414,415,417,418,419])assert.ok(types.has(m),label+'missing finish '+m)
  assert.equal(clocks,12,label+'clock faces')
  assert.equal(hangers,203,label+'bell pressings')
  assert.ok(doors>300&&doors%4===0,label+'locker hardware')
  if(court.scheme===3||controls?.material==='wood')assert.ok(types.has(407),label+'missing pine')
  for(const side of [-1,1]){
    for(const d of [-3.61,-2.36,-.712,.813,1.66,3.713]){
      const x=side*18.3,y=28.96+d
      const mark=hit([x-side*.591,y,.857],[x,y,.857])
      assert.equal(mark?.m,406,label+'uncovered rebound bay at '+[x,y])
      panels++
    }
    const x=-9.32*sign+side*.451,h=.834+.103*side
    assert.ok(hit([x,50.09,h+.39],[x,50.09,.15]),label+'missing water fountain')
    assert.ok(hit([side*4.54,15.46,.46],[side*4.54,15.81,.46])?.m===417,label+'missing radiator')
    const heater=hit([side*4.54,15.658,.865],[side*4.54,15.658,.127])
    assert.equal(heater?.m,417,label+'missing convection grille')
    fixtures+=3
  }
  panes+=panelCount
  backboards+=highPanes
  assert(letters>500,label+'missing mounted lettering')
  assert.equal(mask[0]>>17,court.shape+8*court.scheme)
  assert.equal(mask[1]>>21,Number(court.echoes))
  for(let k=0;k<35;k++){
    const bit=mask[k<17?0:1]>>(k<17?k:k-17)&1
    assert.equal(bit,+!!highBays[k].power,label+'high-bay lamp '+k)
    const light=highBays[k]
    if(light.power){
      const source=r.custom.practicals.find(([x,y,z])=>x===light.x&&y===light.y&&z===6.37)
      assert.equal(source[7],court.pendants?.302:.82,label+'emitting width')
      assert.equal(source[8],court.pendants?.302:.39,label+'emitting depth')
    }
    lamps++
  }
  for(let j=0;j<opaque;j+=3){
    const material=v[i[j]*12+6]
    if(material>=400&&material<=419){
      assert.equal(v[i[j+1]*12+6],material,label+'split material')
      assert.equal(v[i[j+2]*12+6],material,label+'split material')
    }
    assert(material!==68&&material!==129&&material!==412,label+'translucent surface in opaque pass')
  }
  for(let d=.31;d<r.length-.3;d+=.29){
    const [x,y]=at(r,d)
    const [X,Y]=at(r,d+.01)
    const norm=Math.hypot(X-x,Y-y)
    for(const delta of [-.235,0,.235]){
      const u=x+(Y-y)*delta/norm,w=y-(X-x)*delta/norm
      const support=hit([u,w,1.944],[u,w,-.05],66)
      assert(support&&support.t*1.994>1.91,label+'floor or clearance at '+[u,w,JSON.stringify(support)])
      probes++
    }
  }
  // The unlit service cavities are not drawn. Every outer wall seen from
  // an occupied hall must remain solid, even when the approach flips.
  for(const side of [-1,1]){
    for(const y of [12,16.3,25.9,29.4,39.6,41.55,53.35]){
      for(const z of y<16||y>42?[1.21,2.52]:[.213,1.21,3.8,5.3,7.77]){
        assert.ok(hit([side*17.27,y,z],[side*18.72,y,z]),label+'missing side wall at '+[y,z])
      }
    }
    for(const [x,y] of [[r.entry,1.02],[sign*r.custom.far,43.72],[r.exit,54.29]]){
      const wall=hit([x+side*1.76,y,2.408],[x+side*2.091,y,2.408])
      assert.ok(wall,label+'missing corridor wall at '+[x,y])
    }
  }
  if(controls?.disorder===0)assert.equal(court.openLockers,0)
}
const maintained={wear:0,cleanliness:1,age:0,density:0,clutter:0,disorder:0}
const disused={wear:1,cleanliness:0,age:1,density:1,clutter:1,disorder:1,weirdness:1,mixedness:1}
for(const seed of [2592,2578,0,1,7,59101])check(seed)
check(2592,-8,maintained,'pool')
check(2592,8,disused)
assert.equal(sides.size,2)
assert.equal(routes.size,3)
assert.equal(lampsSeen.size,2)
console.log({panes,backboards,lamps,fixtures,panels,probes,maxVerts})
