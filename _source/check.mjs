import {itinerary} from './dist/itinerary.js'
import {walker} from './dist/walker.js'
import {plan,at} from './dist/plan.js'
import {build} from './dist/build.js'
import {strict as assert} from 'node:assert'
const seed=Number(process.argv[3]||0xd4e70121)
const nextSection=itinerary(seed,0)
const rooms=[],events={},kinds={}
const walk=walker(seed,(type,d)=>{if(type==='incident')events[d.kind]=(events[d.kind]||0)+1})
const decalMaterials=new Set([15,24,68,71,91,92,104,105,129,137,229,252,259,285,286,292,296,299,329,352,353,
  392,394,412,441,443,455,473,479,505,506,507,508,558,559,560,561,576,648,659,688,691,798,844,880,
  933,939,943,944,945,959,967,977,978,979])
function generate(){
 const prev=rooms.at(-1),id=prev?prev.id+1:0
 const params={seed,id,choose:nextSection(id),part:nextSection.part(id),entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}
 const a=id<18?build(params):plan(params)
 if(a.v){
   assert.ok(!a.v.some(v=>!Number.isFinite(v)))
   assert.ok(!a.i.some(i=>i>=a.v.length/12))
   assert.ok(a.opaque>0&&a.opaque<=a.i.length&&a.opaque%3===0)
   // A rug and its fringe share a material ID. A
   // ticket strip also shares its material with opaque booth controls.
   for(let j=0;j<a.i.length;j++){
     const off=a.i[j]*12,m=a.v[off+6],u=a.v[off+7]
     // Classroom panes share 650 with the oven and booth. The stitched
     // canvas on the gym divider has negative v, the open mesh does not.
     const isDecal=decalMaterials.has(m)||m===331&&u>1.5||m===650&&u>=3||
       m===139&&a.v[off+8]>=0||m===291&&u===285
     // The first row of the loose fringe coincides with the edge of
     // the rug. All other fringe vertices sit beyond that edge.
     if(m===449){
       const r=Math.abs(u)
       if(j<a.opaque)assert(r<=1.407)
       else assert(r>=1.404)
       continue
     }
     if(isDecal!==(j>=a.opaque))assert.fail(a.kind+' '+id+' material '+m+' @ '+j+' (u '+u+', opaque until '+a.opaque+')')
   }
   assert.ok(a.emitters.every(l=>[l.x,l.y,l.z,l.energy,l.r,l.g,l.b].every(Number.isFinite)))
   assert.equal(a.banks.length,a.v.length/3)
   delete a.v;delete a.i;delete a.banks
 }
 assert.equal(a.entry,params.entry)
 kinds[a.kind]=(kinds[a.kind]||0)+1
 rooms.push(a)
}
generate();generate();generate()
let drops=0,fallMax=0,quietFrames=0,minGap=10,gapProp=10,largest=0,vertMax=0,turnMax=0,fail=[],frames=0,prev,minute=Number(process.argv[2]||80)
const dt=1/50
while(frames++<minute*60/dt){
 const cam=walk.advance(dt,rooms),a=rooms.find(w=>w.id===cam.id)
 if(rooms.at(-1).id<cam.id+2)generate()
 if(rooms[0].id<cam.id-2)rooms.shift()
 const {x,y,z}=cam
 if(prev){
   largest=Math.max(largest,Math.hypot(x-prev.x,y-prev.y+(a.id!==prev.id?prev.depth:0)))
   if(cam.underTime>0&&cam.underTime<3.6){
     fallMax=Math.max(fallMax,Math.abs(z-prev.z))
     if(!prev.underTime)drops++
     if(z<0)assert.ok(y>6.4&&y<10.4)
   }else vertMax=Math.max(vertMax,Math.abs(z-prev.z))
   if(cam.sleep>.99){quietFrames++;assert.ok(z>-3.36&&z<-2.9)}
   turnMax=Math.max(turnMax,Math.abs(cam.yaw-prev.yaw)/dt)
 }
 prev={...cam,depth:a.depth}
 for(const b of a.walls){
   const d=Math.hypot(Math.max(0,b.x-x,x-b.X),Math.max(0,b.y-y,y-b.Y),Math.max(0,b.z-z,z-b.Z))
   minGap=Math.min(minGap,d)
   if(d<.13&&fail.at(-1)?.id!==cam.id)fail.push({id:cam.id,d,kind:a.kind,x,y,z,b})
 }
 for(const p of a.props)gapProp=Math.min(gapProp,Math.hypot(p.x-x,p.y-y))
 assert.ok(Number.isFinite(cam.yaw+cam.pitch+cam.z+x+y+cam.roll+cam.focus+cam.exposure))
}
console.log({sections:prev.id,seconds:prev.t,meters:prev.dist,events,kinds,drops,fallMax,restSeconds:quietFrames*dt,minGap,gapProp,largest,vertMax,turnMax,failCount:fail.length},fail.slice(0,2))
assert.ok(fallMax<.21&&largest<.2&&vertMax<.08&&minGap>.13&&gapProp>.54)
