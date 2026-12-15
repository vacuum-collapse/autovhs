// Direct entrances and extreme controls. Traverse the actual geometry,
// including the recessed floors, the warm and cold valves, both stops
// and the mirror frame. check-domestic also covers the previous house.
import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {build} from './dist/build.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {walker} from './test-choreography.mjs'
import {rays} from './mesh-rays.mjs'

const min={density:0,clutter:0,wear:0,age:0,cleanliness:1,disorder:0,complexity:0,lighting:1,ornament:0,weirdness:0}
const max={density:1,clutter:1,wear:1,age:1,cleanliness:0,disorder:1,complexity:1,lighting:0,ornament:1,weirdness:1}
const seeds=[0,7,2591,2592,2594,16133,84549,4294967295]
const roles=new Set()
let walks=0,probes=0,mirrors=0,peak=0,corners=0
for(const [i,seed] of seeds.entries()){
  // Check the original Jack-and-Jill geometry at its fixed local
  // coordinates. check-bath-suites follows the moving wall lines.
  const controls={...[min,max,{},max,min,{...max,lighting:1},min,{}][i],layout:'original'}
  const {first,choose}=opening(new URLSearchParams({seed,start:'bathroom'}),{})
  const route=itinerary(seed,first,choose,controls),rooms=[]
  for(let id=first-1;id<=first+1;id++){
    const prev=rooms.at(-1),spec={seed,id,choose:route(id),part:route.part(id),controls,
      entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}
    const room=(id===first?build:plan)(spec)
    if(id===first){
      const other=plan(spec)
      assert.deepEqual(room.custom.bays,other.custom.bays)
      assert.deepEqual(room.custom.mirrors,other.custom.mirrors)
    }
    rooms.push(room)
  }
  const room=rooms[1],{custom:c,v}=room,trace=rays(room)
  peak=Math.max(peak,v.length/12)
  assert.equal(c.bays.length,c.mirrors.length)
  const tap=c.stops.find(s=>!s.device)
  const wet=c.bays.find(b=>b.variant)
  let bead=0,low=Infinity,high=0,water=0,glass=0
  for(let j=0;j<v.length;j+=12){
    const material=v[j+6]
    if(v[j+1]>c.gates[0].y+.16&&v[j+1]<c.gates.at(-1).y-.01)
      assert(![0,35,38].includes(material),'wallpaper behind a lined bath')
    if(material===270)assert(Math.abs(v[j+2]-.005)<1e-5)
    if(material===275){
      assert(Math.abs(v[j]-tap.atX)<.009)
      assert(Math.abs(v[j+1]-(wet.end-.249))<.009)
      low=Math.min(low,v[j+2]);high=Math.max(high,v[j+2])
      bead++
    }
    if(material===276){
      assert(Math.abs(v[j+2]-.418)<1e-5)
      assert(Math.abs(v[j]-v[j+7]-tap.atX)<1e-5)
      assert(Math.abs(v[j+1]-v[j+8]-wet.end+.249)<1e-5)
      water++
    }
    if(material===118){
      const plane=c.mirrors.find(m=>Math.abs(v[j+1]-m.point[1])<.49)
      assert(plane)
      assert(Math.abs(v[j]-plane.point[0])<1e-5)
      assert.equal(v[j+3],plane.normal[0])
      assert(Math.abs(Math.abs(v[j+1]-plane.point[1])-plane.width*.5)<1e-5)
      assert(Math.abs(Math.abs(v[j+2]-plane.point[2])-plane.height*.5)<1e-5)
      glass++
    }
  }
  assert(bead>8&&water>20)
  assert(Math.abs(high-.675)<1e-5&&Math.abs(low-.418)<1e-5)
  assert.equal(glass,4*c.bays.length)
  for(const [j,bay] of c.bays.entries()){
    if(bay.recess){
      const {side,mid,role,sill,start,end,head}=bay.recess
      assert(start>bay.vanity+.798&&end<bay.end-.5)
      const x=c.c+side*(c.half-.27),y=mid+.003
      const aperture=trace([x,y,sill+(head-sill)*.611],[x+side*.37,y,sill+(head-sill)*.611])
      assert(!aperture,seed+' blocked '+role+' '+JSON.stringify(aperture))
      roles.add(role)
    }
    const {point:[x,y,z],normal:[s]}=c.mirrors[j]
    const pane=trace([x+s*1.196,y,z],[x-s*.021,y,z])
    assert.equal(pane?.m,118,seed+' glass masked')
    const stem=c.c-bay.hand*(c.half-.032)
    const basinX=stem+bay.hand*.392
    const body=trace([basinX,bay.vanity,1.04],[basinX,bay.vanity,.695])
    assert(body&&body.m===273,seed+' washstand cut into basin '+JSON.stringify(body))
    mirrors++
    for(const side of [-1,1]){
      const target=[c.c+bay.hand*.659+side*.155,bay.end-.073,.743]
      const hit=trace([target[0],bay.end-.524,.743],target)
      assert(hit&&[43,273,129].includes(hit.m),seed+' no valve '+JSON.stringify(hit))
      corners++
    }
  }
  globalThis.matchMedia=()=>({matches:i%2===1})
  const heard=[]
  const player=walker(seed,(key,data)=>{if(key==='route'&&data.id===first)heard.push(data.kind)},first)
  let mark=-1,exited=false
  for(let k=0;k<75*60;k++){
    const f=player.advance(1/60,rooms)
    if(f.id!==first){exited=true;break}
    if(f.y<.241||f.y>room.depth-.241||Math.abs(f.dist-mark)<.381)continue
    for(const [x,y] of [[f.x,f.y],[f.x-.2,f.y],[f.x+.2,f.y],[f.x,f.y-.2],[f.x,f.y+.2]]){
      const hit=trace([x,y,1.93],[x,y,-.033])
      assert(hit&&hit.t>.97,seed+' clearance '+[x,y]+' '+JSON.stringify(hit))
      probes++
    }
    mark=f.dist
  }
  assert(exited,seed+' never left')
  assert.deepEqual(heard,['drain','mirror'])
  walks++
}
assert.deepEqual([...roles].sort(),['linen','wc','well'])
console.log({walks,probes,mirrors,corners,peak,roles:[...roles]})

