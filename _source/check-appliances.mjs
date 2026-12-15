// Confirm that the controls, pane and flex are real registered items,
// with the same model on the far side of the bathroom.
import assert from 'node:assert/strict'
import {appliance,ovenGlass} from './dist/microwave.js'
import {build} from './dist/build.js'
import {plan} from './dist/plan.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {silverPlan} from './dist/silver.js'
import {rays,dot} from './mesh-rays.mjs'

const almost=(a,b,tolerance=.00001)=>assert(Math.abs(a-b)<tolerance,[a,b].join(' vs '))
const models=new Set()
let shots=0
for(let i=0;i<512;i++){
  const machine=i/512
  const {w,h,b,keys,depth,hud,doorX,doorWidth,glass}=appliance(machine)
  assert(w<.617&&h<.342&&depth-b>.092&&depth+.012<.632)
  assert(doorWidth*.5+Math.abs(doorX)<=w*.5)
  assert(Math.abs(hud.x)+.0386<w*.5&&hud.x-.0386>w*.5-keys)
  assert(glass.w+.031<doorWidth&&glass.h+.09<h)
}
for(const seed of [0,7,2592]){
  const {first,choose}=opening(new URLSearchParams({seed,start:'house'}),{})
  const route=itinerary(seed,first,choose,{layout:'original'})
  let prev,machine
  for(let id=first-1;id<=first+2;id++){
    const spec={id,seed,choose:route(id),part:route.part(id),entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}
    const room=prev=(id===first||id===first+2?build:plan)(spec)
    if(room.kind!=='house')continue
    room.offset=0
    const {oven:x,end,home,side,mirrors,returning}=room.custom
    if(!returning)machine=home.machine
    assert.equal(machine,home.machine)
    const a=appliance(machine),floor=.941
    models.add(a.satin?'porcelain':a.walnut?'walnut':'smoked')
    const trace=rays(room)
    const pane=ovenGlass(home,x,end)
    assert.deepEqual(mirrors.find(m=>m.coating==='smoke'),pane)
    const [X,Y,Z]=pane.point
    for(const u of [-.42,0,.42])for(const v of [-.42,0,.42]){
      const ray=[X+u*pane.width,Y-.5,Z+v*pane.height]
      const hit=trace(ray,[ray[0],Y+.02,ray[2]])
      assert.equal(hit?.m,a.satin?310:262,'blocked door')
      almost(ray[1]+hit.t*.52,Y,.0006)
    }
    const contact=trace([x,end-a.depth+a.b*.54,floor+.005],[x,end-a.depth+a.b*.54,floor-.006])
    assert(contact,'laminate absent')
    almost(floor+.005-contact.t*.011,floor,.0013)
    const plugX=x+side*.455
    const plugged=trace([plugX,end-.24,1.237],[plugX,end-.101,1.237])
    assert.equal(!!plugged,!returning,'outlet and flex disagree')
    if(returning){
      const onTop=trace([x+side*.386,end-.493,1.04],[x+side*.386,end-.493,.942])
      assert.equal(onTop?.m,309,'plug missing from the worktop')
    }
    const hot=trace([x+a.hud.x-.0555*a.hud.k,end-a.depth-.18,floor+a.hud.z+.011*a.hud.k],
      [x+a.hud.x-.0555*a.hud.k,end-a.depth,floor+a.hud.z+.011*a.hud.k])
    assert.equal(hot?.m,returning?21:117,'display behind a cover')
    for(const distance of [.6,1.41,2.96,4.02]){
      for(const offset of [0,103.84]){
        room.offset=offset
        const camera={eye:[X,Y+offset-distance,Z],forward:[0,1,0],up:[0,0,1],right:[1,0,0],lx:1.55,ly:2}
        const plan=silverPlan([room],camera)
        assert(plan)
        assert.deepEqual(plan.axis,[0,-1])
        almost(plan.eyeY-camera.eye[1],distance*2)
        almost(plan.eyeX,X)
        almost(plan.aperture[0],0)
        almost(plan.aperture[1],0)
        assert(plan.pane[3]===1&&plan.surface[3]>0)
        shots++
      }
    }
  }
}
assert.equal(models.size,3)

// A rotated display window in another wing can share the same target.
for(let i=0;i<360;i+=3){
  const u=Math.cos(i*Math.PI/180),v=Math.sin(i*Math.PI/180),point=[5.8,29.3,1.8]
  const mirror={point,normal:[u,v,0],width:3.72,height:2.55,coating:'store'}
  const room={offset:0,custom:{mirrors:[mirror]}}
  const camera={eye:[point[0]+u*4,point[1]+v*4,1.8],forward:[-u,-v,0],right:[-v,u,0],up:[0,0,1],lx:1.2,ly:1.73}
  const out=silverPlan([room],camera)
  almost(out.eyeX,point[0]-u*4)
  almost(out.eyeY,point[1]-v*4)
  almost(dot([u,v,0],[out.eyeX-point[0],out.eyeY-point[1],0]),-4)
  assert.equal(out.pane[3],2)
  assert.equal(silverPlan([room],{...camera,forward:[u,v,0]}),null)
  assert.equal(silverPlan([room],{...camera,eye:[out.eyeX,out.eyeY,1.8]}),null)
  shots++
}
console.log({models:[...models],shots,visits:6})
