import {transport} from './dist/media-deck.js'
import {televisionPane} from './dist/picture-tube.js'
import {appliance} from './dist/microwave.js'
// Follow a single continuous traversal of the house, the tiled passage
// and the house on the other side. Trace against real opaque triangles.
import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {build} from './dist/build.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {walker} from './test-choreography.mjs'
import {rays,sub,dot} from './mesh-rays.mjs'

const seeds=[2592,2578,0,1,7,59101,3571908897,4194304]
const lounges=new Set(),tiles=new Set(),hands=new Set()
let walks=0,probes=0,views=0,frames=0,peak=0
for(const seed of seeds){
  const {first,choose}=opening(new URLSearchParams({seed,start:'house'}),{})
  // Pin the return visit while exercising the current room geometry.
  const layout=itinerary(seed,first,choose,{layout:'original'}),rooms=[],traces={}
  for(let id=first-1;id<=first+3;id++){
    const prev=rooms.at(-1),selected=id>=first&&id<=first+2
    const spec={id,seed,choose:layout(id),part:layout.part(id),entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}
    const room=(selected?build:plan)(spec)
    if(selected){
      const c=room.custom
      assert.equal(room.kind,id===first+1?'bathroom':'house')
      assert.equal(room.entry,prev.exit)
      assert.equal(room.profile.theme,'house')
      assert.equal(room.profile.step,id-first)
      if(id>first)assert.equal(room.profile.family,prev.profile.family)
      assert.ok(Math.abs(room.exit)<=5)
      peak=Math.max(peak,room.v.length/12)
      // A raw mesh contains a protruding tape and a closed gate. The
      // operator reads the display after the gate closes. Apply the
      // vertex shader's settled pose for that sightline.
      if(room.kind==='house'&&!c.returning){
        const moved=room.v.slice()
        for(let i=0;i<moved.length;i+=12){
          const m=moved[i+6]
          if(m>=390&&m<=392){moved[i+1]+=.1054;moved[i+2]-=.020}
        }
        traces[id]=rays({...room,v:moved})
      }else traces[id]=rays(room)
      if(room.kind==='house'){
        lounges.add([c.sofa,c.seats,c.variant,c.blind].join('/'))
        hands.add(c.side)
        assert.equal(c.returning,id===first+2)
        // The channel on the second TV changes even before we walk in.
        const firstGlass=room.v.findIndex((v,i)=>i%12===6&&v===116&&room.v[i+1]<3.5)
        assert(firstGlass>=0)
        assert.equal(room.v[firstGlass+1]>=2,c.returning)
      }else{
        tiles.add(c.bays.map(b=>b.color).join('/'))
        if(c.suites){
          assert(c.bays.length>=2&&c.bays.length<=5)
          assert.equal(c.bays.filter(b=>b.variant).length,1)
          assert.equal(c.bays.at(-1).role,'basin')
          assert.equal(c.mirrors.length,c.bays.reduce((n,b)=>n+b.basins.length,0))
        }else assert(c.bays.length>=3&&c.bays.length<=4)
        assert.equal(c.gates.length,c.bays.length+1)
      }
    }
    rooms.push(room)
  }
  for(const mild of [false,true]){
    globalThis.matchMedia=()=>({matches:mild})
    const heard=[],seen=new Set()
    const walk=walker(seed,(key,d)=>{
      if(key==='route'&&d.id<=first+2)heard.push(d.kind)
    },first)
    let exit=false,prior,lastProbe=-1
    for(let i=0;i<60*200;i++){
      const f=walk.advance(1/60,rooms),{x,y,z,yaw,pitch,id}=f
      const label=[seed,mild,id,f.t.toFixed(2),x.toFixed(2),y.toFixed(2)].join(' ')
      frames++
      if(prior){
        const off=prior.id===id?0:rooms[id-first].depth
        assert.ok(Math.hypot(prior.x-x,prior.y-y-off,prior.z-z)<.15,label+' camera discontinuity')
      }
      prior=f
      if(id===first+3){exit=true;break}
      const room=rooms[id-first+1],trace=traces[id],c=room.custom
      if(y>.25&&y<room.depth-.25&&Math.abs(f.dist-lastProbe)>.31){
        for(const [u,v] of [[x,y],[x-.2,y],[x+.2,y],[x,y+.2],[x,y-.2]]){
          const hit=trace([u,v,1.93],[u,v,-.033])
          assert(hit&&hit.t>.97,label+' floor or body clearance '+[u,v]+' '+JSON.stringify(hit))
          probes++
        }
        lastProbe=f.dist
      }
      if(f.speed>.05||i%4)continue
      const eye=[x,y,z],look=[Math.cos(pitch)*Math.sin(yaw),Math.cos(pitch)*Math.cos(yaw),Math.sin(pitch)]
      function framed(name,target,material,alignment){
        if(seen.has(name))return
        const d=sub(target,eye)
        if(dot(d,look)<alignment*Math.hypot(...d))return
        const hit=trace(eye,target)
        if(hit?.m===material&&hit.t>.94){seen.add(name);views++}
      }
      // Trace through the front, just behind a segment of each clock including the stuck 88:88.
      if(f.action==='family'){
        const lens=televisionPane(c.home,c.seat,c.split).point
        lens[1]+=.006  // pass through the lens rather than ending on the nominal tangent
        framed('tube',lens,116,.973)
        const drive=transport(c.home).hud
        if(f.encounter>=1.46)framed('deck',[c.seat+drive.x-.0555*drive.k,c.split-.44-drive.d-.0007,drive.z+.011*drive.k],117,.96)
        const {hud,depth}=appliance(c.home.machine)
        framed(id===first?'microwave':'return',[c.oven+hud.x-.0555*hud.k,c.end-depth-hud.d-.0007,.941+hud.z+.011*hud.k],c.returning?21:117,.973)
      }
      if(f.action==='drain'){
        const [tap,mirror]=c.stops
        framed('tap',[tap.atX,tap.atY,tap.z],43,.965)
        framed('mirror',[mirror.atX,mirror.atY,mirror.z],118,.969)
      }
    }
    assert(exit,seed+' did not leave the second lounge')
    assert.deepEqual(heard,['vcr','oven','drain','mirror','unplugged'])
    assert.deepEqual([...seen],['tube','deck','microwave','tap','mirror','return'],[seed,mild,heard,...seen].join(' '))
    walks++
  }
}
assert.equal(hands.size,2)
assert(lounges.size>=6&&tiles.size>=2)
console.log({walks,frames,probes,views,peak,lounges:lounges.size,tiles:tiles.size})
