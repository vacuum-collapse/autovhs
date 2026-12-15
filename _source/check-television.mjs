import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {build} from './dist/build.js'
import {itinerary} from './dist/itinerary.js'
import {opening} from './dist/opening.js'
import {walker} from './dist/walker.js'
import {rays} from './mesh-rays.mjs'
import {geometry,tubeStyle,televisionPane} from './dist/picture-tube.js'
import {transport,mediaVS} from './dist/media-deck.js'
import {silverPlan} from './dist/silver.js'

const tests=[],screens=new Set(),styles=new Set()
let probes=0,poses=0
function smooth(t,a,b){
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
  return u*u*(3-2*u)
}
for(const token of ['.104*take+.0014*seat','smoothstep(.979,1.223,encounter)','lift*1.567','smoothstep(1.11,1.31,encounter)','1.36,1.46,encounter']){
  assert(mediaVS.includes(token),'update carriage motion test for '+token)
}
// Check the analytical sweep at 1 ms intervals. The top rotates inwards
// so it must have released the front of the cassette before it can drop.
for(let i=-1;i<=1600;i++){
  const t=i*.001,seat=smooth(t,.979,1.223)
  const d=.104*smooth(t,.204,1.121)+.0014*seat
  const tip=.4852-d,base=.464-.02*seat,top=base+.0276
  assert(.3805-d>.2738,'tape through rear drive stop')
  assert(base>.44399&&top<.495)
  assert(tip<.398||base>.4601,'front plate blocks cassette')
  const angle=1.567*(1-smooth(t,1.11,1.31))+.079*smooth(t,1.31,1.36)*(1-smooth(t,1.36,1.46))
  for(const off of [-.0018,.002])for(let n=0;n<=33;n++){
    const y=.410-off*Math.cos(angle)-.001*n*Math.sin(angle)
    const z=.495+off*Math.sin(angle)-.001*n*Math.cos(angle)
    assert(y>tip||z>top+.0001,'gate strikes cassette at '+[t,n,y,z,tip,top])
    poses++
  }
}
for(const seed of [2592,1,16]){
  const {first,choose}=opening(new URLSearchParams({seed,start:'house'}),{})
  const route=itinerary(seed,first,choose,{layout:'original'})
  const rooms=[]
  for(let id=first-1;id<=first+2;id++){
    const prev=rooms.at(-1),spec={seed,id,choose:route(id),part:route.part(id),entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}
    rooms.push((id===first?build:plan)(spec))
  }
  const main=rooms[1],{seat,split,home}=main.custom
  const s=tubeStyle(home),a=geometry(s),vcr=transport(home),glass=televisionPane(home,seat,split)
  screens.add(s)
  styles.add(vcr.jog?'jog':vcr.compact?'compact':'full')
  assert.deepEqual(rooms[3].custom.home,home)
  assert(main.custom.mirrors.some(t=>t.coating==='crt'))
  assert(Math.abs(vcr.slot)+.102<vcr.w/2)
  assert(a.w<.81&&a.h<.668&&a.b<.56)
  assert(a.width/a.height-4/3<1e-6)
  const [x,y,z]=glass.point
  main.offset=37.81
  for(const distance of [1.32,3.54,5.91]){
    const f=silverPlan([main],{eye:[x,y+main.offset-distance,z],forward:[0,1,0],up:[0,0,1],right:[1,0,0],lx:1.55,ly:2})
    assert(f?.pane[3]===3&&f.surface[3]>0,'lens missing')
    assert(Math.abs(f.eyeY-y-main.offset-distance)<.00001)
    assert(f.aperture[2]<distance*2/(a.width*1.55),'insufficient reflected cone')
  }
  main.offset=0
  const trace=rays(main)
  for(const u of [-.46,-.33,0,.33,.46])for(const v of [-.43,0,.43]){
    const start=[x+u*a.width,y-.56,z+v*a.height]
    const hit=trace(start,[start[0],y+.09,start[2]])
    assert.equal(hit?.m,116,'obstruction at '+[seed,u,v,hit?.m])
    assert(Math.abs(hit.t*.65-.56-4*(a.bulge*u*u+a.sag*v*v))<.00075)
    probes++
  }
  const plastic=[390,391,392,393,394]
  const found=new Set()
  for(let i=0;i<main.v.length;i+=12){
    const m=main.v[i+6]
    if(!plastic.includes(m))continue
    found.add(m)
    const X=main.v[i]-seat,Y=split-.44-main.v[i+1],Z=main.v[i+2]
    if(m<393){
      assert(Math.abs(X-vcr.slot)<.096&&Y>=.3804&&Y<.4854&&Z>=.4639&&Z<.4918)
    }else{
      assert(Math.abs(X-vcr.slot)<.101&&Math.abs(Y-.410)<.0021&&Z>.4619&&Z<.4951)
    }
  }
  assert.equal(found.size,5)
  let trigger,closing
  const walk=walker(seed,(key,payload)=>{if(key==='route'&&payload.kind==='vcr')trigger=true},first)
  for(let j=0;j<17*72;j++){
    const f=walk.advance(1/72,rooms)
    if(trigger===true){trigger=f.t;assert(Math.abs(f.encounter)<.00001)}
    if(f.encounter>=1.46){closing=f.t;break}
  }
  assert(Math.abs(closing-trigger-1.46)<.0141)
  tests.push({seed,style:s,start:trigger.toFixed(2),close:closing.toFixed(2),vertices:main.v.length/12})
}
assert(screens.size===3&&styles.size===3)
console.log({tests,screens:screens.size,styles:styles.size,poses,probes})
