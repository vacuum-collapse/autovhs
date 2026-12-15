// Run with node check-profiles.mjs. Cover profiles, the site solver, the
// resulting floor plans, then the actual view through the rendered mesh.
import assert from 'node:assert/strict'
import {readControls,roomProfile,dress} from './dist/profile.js'
import {itinerary} from './dist/itinerary.js'
import {at,plan,random,classicRooms,openingRooms} from './dist/plan.js'
import {packSites,reach} from './dist/gaze.js'
import {build} from './dist/build.js'
import {fullLens} from './test-telephoto.mjs'
import {dot,sub,rays} from './mesh-rays.mjs'

const parse=s=>readControls(new URLSearchParams(s))
assert.deepEqual(parse('density=-1&weirdness=2&consistency=.1&mixedness=0&decoherence=1&seed=2'),
  {density:0,weirdness:1,consistency:.1,mixedness:0,decoherence:1})
assert.deepEqual(parse('density=&consistency=+&weirdness=b&mixedness=Infinity&decoherence=NaN'),{})

// Exhaustive subsets, in original order. Include equal scores, tight budgets,
// a pair exactly on the clearance boundary and a case where greedy fails.
const gap=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
const conflict=(a,b)=>a.bin===b.bin||gap(a,b)<2.13
let trials=0
function verifySolver(sites,budget){
  const copy=structuredClone(sites)
  const {chosen,edges,best}=packSites(sites,budget)
  assert.deepEqual(sites,copy)
  assert(chosen.length<=budget&&chosen.every(p=>sites.includes(p)))
  assert(!chosen.some((p,i)=>chosen.slice(i+1).some(q=>conflict(p,q))))
  assert.equal(edges,sites.reduce((n,p,i)=>n+sites.slice(i+1).filter(q=>conflict(p,q)).length,0))
  assert.equal(best,chosen.reduce((n,p)=>n+p.value,0))
  let optimal=0
  subsets: for(let mask=1;mask<2**sites.length;mask++){
    let count=0,value=0
    for(let i=0;i<sites.length;i++)if(mask&(1<<i)){
      if(++count>budget)continue subsets
      for(let j=0;j<i;j++)if(mask&(1<<j)&&conflict(sites[i],sites[j]))continue subsets
      value+=sites[i].value
    }
    optimal=Math.max(value,optimal)
  }
  assert.equal(best,optimal,'packing trial '+trials++)
}
verifySolver([{bin:0,x:0,y:0,value:6},{bin:1,x:1,y:0,value:9},{bin:2,x:2.13,y:0,value:6}],2)
verifySolver([{bin:0,x:0,y:0,value:1},{bin:1,x:0,y:3,value:-1}],2)
const rng=random(0xd4e70121)
for(let i=0;i<256;i++){
  const sites=Array.from({length:i%14},()=>({x:8*rng(),y:8*rng(),bin:Math.floor(8*rng()),value:1+Math.floor(16*rng())}))
  verifySolver(sites,Math.floor(rng()*9))
}

const local={
  school:['lockers','chair','desk','cart'],hotel:['sideboard','phone','cart','monitor'],
  house:['sideboard','fan','monitor','chair'],dispatch:['boxes','files','dolly','desk'],
  service:['dolly','cart','fan','boxes'],office:['desk','copier','files','boxes','monitor','phone','fan','cart']
}
const themes=Object.keys(local),borrowed=['lockers','sideboard','dolly']
const fallback={seed:0,id:14},order=classicRooms.slice()
assert.deepEqual(plan(fallback),plan(fallback))
assert.deepEqual(classicRooms,order)

// Exact minimum distance to each segment, including the long, straight
// sections between rounded corners and the outward and return legs of a spur.
function segment(p,a,b){
  const dx=b.x-a.x,dy=b.y-a.y
  const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)))
  return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)
}
let plans=0,placed=0,minWall=Infinity,minPath=Infinity,branches=0,inversions=0
const upsideTypes=new Set()
function checkPlan(room){
  const {packing,props,profile,path,walls,branch,cable,inversion}=room
  const tag=[room.seed,room.id,room.kind,profile.theme].join(' ')
  const items=props.filter(p=>p.placed)
  plans++
  if(!packing){
    assert(!items.length&&!inversion,tag)
    return items
  }
  assert.equal(packing.selected,items.length,tag)
  assert(items.length<=packing.target&&packing.target<=8&&items.length<=packing.candidates,tag)
  assert.equal(items.filter(p=>p.upside).length,Number(!!inversion),tag)
  if(room.ceiling||profile.decoherence===0||profile.density===0)assert(!inversion,tag)
  if(branch)branches++
  placed+=items.length
  for(const p of items){
    const v=p.variant
    assert(v.width>=.86&&v.width<=1&&[v.age,v.fullness,v.style].every(n=>n>=0&&n<=1),tag)
    if(profile.consistency===1)assert.equal(v.style,profile.style,tag)
    assert(Math.abs(Math.sin(2*p.a))<=Math.sin(.08+.52*profile.weirdness)+1e-10,tag)
    assert(p.y>=1.46&&p.y<=room.depth-1.6&&Math.abs(p.x)<=10.98,tag)
    for(const q of props)if(p!==q)assert(gap(p,q)>=(q.placed?2.13:2.09),tag+' prop collision')
    for(const w of walls){
      const d=Math.hypot(Math.max(w.x-p.x,0,p.x-w.X),Math.max(w.y-p.y,0,p.y-w.Y))
      minWall=Math.min(minWall,d)
      assert(d>=.97,tag+' wall '+d)
    }
    for(let i=1;i<path.length;i++){
      const d=segment(p,path[i-1],path[i])
      minPath=Math.min(minPath,d)
      // Side trips probe every 18 cm at a 1.52 m radius.
      const spur=branch&&(path[i].s===branch.s||path[i-1].s===branch.s)
      assert(d>=(spur?Math.sqrt(1.52**2-.09**2):1.63)-1e-9,tag+' path '+d)
    }
    if(cable){
      const end=t=>({x:cable.x+t*cable.u,y:cable.y+t*cable.v})
      assert(Math.hypot(cable.X-p.x,cable.Y-p.y)>=1.86,tag)
      assert(segment(p,end(-cable.left),end(cable.right))>=1.14,tag)
    }
    if(!p.upside)continue
    inversions++;upsideTypes.add(p.type)
    assert.deepEqual([inversion.type,inversion.atX,inversion.atY],['ceiling',p.x,p.y])
    assert(!branch&&inversion.s>3.1&&(!cable||Math.abs(cable.s-inversion.s)>3.8),tag)
    const [x,y]=at(room,inversion.s)
    const heading=Math.atan2(p.x-x,p.y-y),radius=gap(p,{x,y})
    assert(radius>=2.32&&radius<=4.45,tag+' camera distance')
    for(const z of [1.48,inversion.z])for(const offset of [-.1,0,.1])
      assert(reach(room,x,y,heading+offset,z)>radius,tag+' obstructed sightline')
    for(const q of props)if(q!==p)assert(segment(q,{x,y},p)>=.93,tag+' occluder')
    for(const l of room.lights)
      assert(Math.hypot(Math.max(0,Math.abs(p.x-l.x)-.65),Math.max(0,Math.abs(p.y-l.y)-.34))>=.94,tag+' light')
  }
  return items
}

// Identical empty, local and mixed room requests isolate each control.
// Only the purchased objects should change when the mix changes.
let dense=0,foreign=0
for(const theme of themes){
  const own=new Set(),other=new Set()
  for(const choose of classicRooms)for(const seed of [0,2592,3571908897]){
    const spec={seed,id:13,choose,part:{theme,epoch:1,step:2,span:4}}
    const controls={density:1,mixedness:0,consistency:1,weirdness:0,decoherence:0}
    const make=override=>plan({...spec,controls:{...controls,...override}})
    assert.equal(checkPlan(make({density:0})).length,0)
    const room=make(),a=checkPlan(room),b=checkPlan(make({mixedness:1}))
    assert.deepEqual(make(),room)
    const location=({x,y,a,variant})=>[x,y,a,variant]
    assert.deepEqual(a.map(location),b.map(location))
    for(const p of a)own.add(p.type)
    for(const p of b)other.add(p.type)
    dense+=a.length;foreign+=b.length
    // Reordering a room and inserting an unrelated object cannot reroll its contents.
    const copy={...room,props:[{x:0,y:0},...a.map(({x,y})=>({x,y})).reverse()]}
    dress(copy)
    assert.deepEqual(copy.props.slice(1).reverse().map(p=>p.variant),a.map(p=>p.variant))
    checkPlan(make({mixedness:1,consistency:0,weirdness:1,decoherence:1}))
  }
  assert.deepEqual(own,new Set(local[theme]))
  assert.deepEqual(other,new Set(borrowed.filter(k=>!own.has(k))))
}
assert(dense>themes.length*classicRooms.length*3*4&&foreign===dense)
assert(inversions>100&&branches>20)
assert.deepEqual(upsideTypes,new Set(['desk','chair','files','boxes']))

// Check the full floor plan for the first 256 rooms of each run, then use
// only the profile stream to look for long-term drift and skipped ordinals.
let profiles=0,epochs=0,within=0,between=0
const spans=[]
for(const [seed,controls] of [[0,{}],[3571908897,{}],[2578,{consistency:0}],[2578,{consistency:1}]]){
  const route=itinerary(seed,0,undefined,controls),same=itinerary(seed,0,undefined,{...controls,density:1,weirdness:1,decoherence:1})
  const rooms=new Set(),families=new Set()
  let prev,last,part,previousRoom
  for(let id=0;id<4096;id++){
    const choose=route(id),kind=choose??openingRooms[id],q=route.part(id)
    assert.equal(same(id),choose)
    assert.deepEqual(same.part(id),q)
    assert.equal(route.part(id-6),undefined)
    if(kind===last)assert(q.paris&&part.paris&&q.parisKey===part.parisKey)
    assert(q.step>=0&&q.step<q.span&&q.span<=10)
    const p=roomProfile(seed,id,kind,q,controls)
    assert.equal(p.theme,q.theme)
    assert.equal(p.step,q.step)
    assert.equal(p.span,q.span)
    for(const k of ['warmth','scale','wear','style','weirdness','density','mixedness','consistency','decoherence'])
      assert(p[k]>=0&&p[k]<=1,[seed,id,k,p[k]].join(' '))
    if(controls.consistency!=null)assert.equal(p.consistency,controls.consistency)
    rooms.add(kind);families.add(p.theme);profiles++
    if(!prev||part.epoch!==q.epoch){
      assert.equal(q.step,0)
      if(prev){
        assert.equal(q.epoch,part.epoch+1)
        assert.equal(part.step,part.span-1)
        assert.notEqual(p.family,prev.family)
        between+=Math.abs(p.warmth-prev.warmth)
      }
      epochs++
    }else{
      assert.equal(q.step,part.step+1)
      assert.equal(p.span,prev.span)
      for(const k of ['theme','family','style','consistency'])assert.equal(p[k],prev[k])
      const limit=1-p.consistency,step=1/(p.span-1)
      for(const k of ['warmth','scale','wear'])assert(Math.abs(p[k]-prev[k])<=limit+1e-12)
      assert(Math.abs(p.density-prev.density)<=1.14*limit+1e-12)
      assert(Math.abs(p.weirdness-prev.weirdness-.21*step)<=.79*limit+1e-12)
      assert(Math.abs(p.mixedness-prev.mixedness-.27*step)<=.64*(1-p.consistency**2)+1e-12)
      within+=Math.abs(p.warmth-prev.warmth)
    }
    if(id<256){
      const spec={id,seed,choose,part:q,controls,entry:previousRoom?.exit||0,last:previousRoom?.kind,chairCount:previousRoom?.chairCount||0}
      const room=plan(spec)
      assert.equal(room.entry,spec.entry)
      assert.equal(room.kind,kind==='security'?'assembly':kind)
      assert.deepEqual(room.profile,p)
      checkPlan(room)
      previousRoom=room
    }
    prev=p;part=q;last=kind
  }
  assert.deepEqual(families,new Set(themes))
  for(const k of [...classicRooms,...openingRooms,'house','school','bathroom','laundry','atrium','ramp','security','sorting','forks','municipal','salon','survey','cloakroom','library','banquet'])assert(rooms.has(k),k)
  spans.push(4096/(part.epoch+1))
}
within/=profiles-epochs;between/=epochs-spans.length
assert(spans[3]>spans[2]+1&&within>0&&within<.65*between)
console.log({trials,profiles,epochs,within,between,plans,placed,dense,foreign,inversions,branches,minWall,minPath})

// Find a representative of every ceiling object. Trace at two points in
// each held shot. Aim inside a seat, desktop, drawer or carton so that a
// missing mesh cannot pass simply because the ray travelled unobstructed.
const filmed=new Set()
let shots=0,hits=0
for(let seed=0;seed<32&&filmed.size<upsideTypes.size;seed++){
  const id=13,prev=plan({id:id-1,seed}),controls={density:1,decoherence:1,mixedness:1}
  const spec={id,seed,entry:prev.exit,choose:'gallery',controls}
  const p=plan(spec).props.find(p=>p.upside)
  if(!p||filmed.has(p.type))continue
  const room=build(spec),trace=rays(room)
  const next=plan({id:id+1,seed,entry:room.exit,choose:'islands'})
  const offset=p.type==='boxes'?.21:0
  const target=[p.x+offset*Math.cos(p.a),p.y-offset*Math.sin(p.a),{chair:2.34,desk:2.15,files:1.91,boxes:2.23}[p.type]]
  for(const mild of [false,true]){
    globalThis.matchMedia=()=>({matches:mild})
    const heard=[],walk=fullLens(seed,(key,d)=>{if(key==='route')heard.push(d.kind)},id)
    const tag=[seed,p.type,mild].join(' ')
    let held=0,passed=false
    for(let i=0;i<60*90;i++){
      const f=walk.advance(1/60,[prev,room,next])
      if(f.id!==id){passed=true;break}
      if(f.action!=='ceiling'||f.speed>.02||f.zoom<1.38)continue
      const {x,y,z,yaw,pitch}=f,eye=[x,y,z],d=sub(target,eye)
      const look=[Math.cos(pitch)*Math.sin(yaw),Math.cos(pitch)*Math.cos(yaw),Math.sin(pitch)]
      if(dot(d,look)<.985*Math.hypot(...d))continue
      held++
      if(held!==15&&held!==75)continue
      const hit=trace(eye,target)
      assert(hit&&Math.hypot(x-p.x+d[0]*hit.t,y-p.y+d[1]*hit.t)<.84,tag+' obstructed or missing object')
      hits++
    }
    assert(passed&&held>=75,tag+' held frames '+held)
    assert.deepEqual(heard,['ceiling'])
    shots++
  }
  filmed.add(p.type)
}
delete globalThis.matchMedia
assert.deepEqual(filmed,upsideTypes)
console.log({shots,hits,filmed:[...filmed]})
