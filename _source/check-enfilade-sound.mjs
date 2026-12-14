// Confirm a latch, vane, picture and shutter against the procedural
// apartment that actually owns the mark, including an annex off axis.
import assert from 'node:assert/strict'
import {opening} from './dist/opening.js'
import {plan} from './dist/plan.js'
import {itinerary} from './dist/itinerary.js'
import {roomField,footSurface} from './dist/field.js'
import {reflections,transmission} from './dist/acoustic.js'
import {apartmentAudio} from './dist/enfilade-audio.js'
import {localMix} from './dist/partition-sound.js'
import {mechanicalCues,mechanism,movingMechanism} from './dist/mechanics.js'
function apartment(seed,controls={}){
  const {first,choose}=opening(new URLSearchParams({seed,start:'enfilade'}),{})
  const story=itinerary(seed,first,choose,controls)
  const room=(id,r)=>plan({seed,id,entry:r?.exit??0,last:r?.kind,controls,
    choose:story(id),part:story.part(id),chairCount:r?.chairCount??0})
  return room(first,room(first-1))
}
const finite=(...arr)=>arr.forEach(v=>assert(Number.isFinite(v)))
const close=(a,b)=>assert(Math.abs(a-b)<1e-5)
const kinds=new Set(),surfaces=new Set(),voices=new Set(),angles=new Set()
let slats=0,closures=0,studies=0,bays=0,steps=0,edges=0,terraces=0
for(const seed of [2592,2590,2595,2588,2599,2607,...Array.from({length:24},(_,i)=>i)]){
  const p={material:['tile','wood','yellow'][seed%3],complexity:seed%2,
    density:seed%5===1?0:1,wear:(seed%5)/4,cleanliness:seed%2,weirdness:seed%6===1?0:.93}
  const r=apartment(seed,seed<24?p:{}),c=r.custom,A=c.apartment
  assert.equal(r.kind,'enfilade')
  const mic={id:r.id,kind:r.kind,z:1.55,yaw:0,encounter:-1}
  const cues=mechanicalCues(r)
  assert.deepEqual(cues,mechanicalCues(structuredClone(r)))
  if(c.steps?.length){
    terraces++
    for(const step of c.steps){
      const g=A.links[step.gateId]
      const lower=step.rise>0?0:step.count-1
      const side=step.rise>0?1:-1
      const point={...mic,x:g.x,y:g.y,z:g.z+1.55,progress:step.s}
      const height=localMix(r,point).roof
      close(height,g.z+g.h)
      for(const [i,t] of step.marks.entries()){
        const on={...point,progress:t-.029*side}
        assert.equal(footSurface(r,on),g.paris?'stone':'oak')
        const notes=[]
        const hear=(t,f,g,v)=>notes.push([t,f,g,v])
        apartmentAudio.stairEdge(c,on,0,.68,.07,{ring:hear,rush:hear})
        const brass=!g.paris&&step.count>1&&i===lower
        assert.equal(notes.length,brass?3:0)
        if(brass)edges++
        for(const row of notes)finite(...row)
        steps++
      }
    }
    const lights=[],vents=[]
    apartmentAudio.fixtures(r,()=>{},lights,vents)
    for(const q of A.rooms){
      if(!q.z)continue
      const p=q.window
      if(p&&!p.internal){
        const v=vents.find(v=>Math.hypot(v.x-p.x,v.y-p.y)<.06)
        close(v.z,q.z+p.sill+.27)
      }
      if(q.tv&&q.tv.state!=='off'){
        const s=q.tv.screen
        const l=lights.find(a=>a.x===s.x&&a.y===s.y)
        close(l.z,s.z+q.z)
      }
    }
  }
  for(const q of A.rooms){
    bays++
    const f={...mic,x:q.mx,y:q.my,z:1.55+(q.z??0)}
    const mix=localMix(r,f),air=roomField(f,[r])
    close(mix.roof,q.h+(q.z??0))
    assert(mix.space>0&&mix.tail>0&&mix.tail<.24)
    finite(air.windHz,air.ventPan,air.rotor,air.lamp,air.rough)
    for(const a of reflections(f,r))finite(a.delay,a.pan,a.level)
    const floor=footSurface(r,{...f,x:q.x0+.025,y:q.y0+.025})
    assert.equal(floor,q.floor)
    surfaces.add(floor)
    const t=q.table
    if(t?.rug)assert.equal(footSurface(r,t),'carpet')
    const g=A.links[q.outgoing]
    if(g&&g.kind==='pair'){
      angles.add(g.angle)
      const off=(side,delta)=>({id:r.id,x:g.x+side*g.nx-g.ny*delta,y:g.y+side*g.ny+g.nx*delta,z:1.55+(g.z??0)})
      const read=t=>transmission(off(-1.28,-.427),{...mic,...off(1.38,-.427),encounter:120*g.slot+t},[r])
      if(g.sequence){
        const shut=read(.12+.548*(g.sequence-1)+1.426)
        assert(shut.gain<read(-1).gain*.62)
        assert(shut.hz<read(6.32).hz*.36)
        closures++
      }else{
        assert(read(.51).gain<read(2.89).gain*.62)
        assert(read(.51).hz<read(4.62).hz*.36)
      }
    }
  }
  for(const [i,s] of c.stops.entries()){
    kinds.add(s.type)
    const mark=i*120,q=A.rooms[s.room],a=q.events.find(a=>a.slot===i)
    assert.equal(s.slot,i)
    assert.equal(a.at,mark)
    const scene=cues.filter(p=>p.mark===mark)
    const expected=s.type==='flatGate'?2:s.type==='flatRibbon'?2*a.leaves.length:
      s.type==='flatPile'||s.type==='flatMissing'||s.type==='flatSilver'?0:1
    // A mirror study can replace the print. Nothing leaves the hook.
    if(s.type==='flatSilver')assert(q.mantel&&q.print?.slot==null)
    assert.equal(scene.length,expected)
    for(const p of scene){
      finite(p.x,p.y,p.z,p.level,p.at,p.span,p.variant)
      assert(p.at+p.span<mark+7)
      const at=t=>movingMechanism(p,c,t+mark)
      if(p.kind==='leafLoad'){
        close(p.at,mark+(p.side<0?.738:2.013))
        close(p.z,(A.links[p.gateId].z??0)+.917+.13*(1-.88))
        const b=at(p.begin),m=at(p.begin+1.031)
        assert(Math.hypot(m.x-b.x,m.y-b.y)>.367)
      }else if(p.kind==='shadeTilt'){
        close(p.at,mark+1.054)
        const w=q.window
        assert.equal(p.count,Math.floor((w.head-w.sill-.093)/.041))
        const m=at(2)
        close(m.x,w.x+(w.internal?.023:.128-w.depth)*w.nx)
        close(m.y,w.y+(w.internal?.023:.128-w.depth)*w.ny)
        assert(m.z>w.sill+(q.z??0)&&m.z<w.head+(q.z??0))
        slats++
      }else if(p.kind==='printDrop'){
        assert(at(1.621).z>at(1.846).z+.124)
        assert(at(1.924).z>at(1.846).z)
      }else if(p.kind==='rasterTrip'){
        close(p.at,mark+1.482)
        for(const k of ['x','y'])close(p[k],q.tv.screen[k])
        close(p.z,q.tv.screen.z+(q.z??0))
      }else{
        const g=A.links[p.gateId]
        assert.equal(g.sequence,p.sequence)
        const open=p.kind==='panelYield'
        close(p.at,mark+(open?3.18+.252*g.sequence:.12+.548*(g.sequence-1)))
        const m=at(p.begin+1.634)
        assert(Math.hypot(m.x-p.x,m.y-p.y)>.419)
      }
      if(voices.has(p.kind))continue
      voices.add(p.kind)
      const all=mechanism(p)(),render=mechanism(p)
      let sliced
      do{sliced=render(.17)}while(!sliced)
      assert.deepEqual(sliced,all)
      assert(all.every(v=>Number.isFinite(v)&&Math.abs(v)<.160001))
      assert(all.some(v=>Math.abs(v)>.036))
      studies++
    }
  }
}
assert.deepEqual([...surfaces].sort(),['carpet','oak','tile'])
assert.deepEqual([...voices].sort(),['leafLoad','panelCatch','panelYield','printDrop','rasterTrip','shadeTilt'])
assert.deepEqual([...kinds].sort(),['flatAlbum','flatGate','flatMissing','flatPile','flatRibbon','flatSash','flatSilver','flatTV'])
assert(slats&&closures&&angles.size>=2)
assert(terraces&&edges&&steps)
console.log({bays,slats,closures,studies,angles:angles.size,terraces,steps,edges})
