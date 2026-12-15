import assert from 'node:assert/strict'
import {entrances,opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {openingRooms,plan} from './dist/plan.js'
import {walker} from './dist/walker.js'
import {lightPlan} from './dist/fittings.js'
import {sectionSpec} from './dist/cue.js'

const flat=k=>k==='salon'||k==='enfilade'
const book=(start,seed,controls={})=>{
  const {first,choose}=opening(new URLSearchParams({seed,start}),{})
  return {first,choose,story:itinerary(seed,first,choose,controls)}
}
// Audit the rooms actually reached from every entrance. Gear changes
// are independent of the decoration, lens, lighting and running clocks.
let routes=0,least=Infinity,largest=0,short=0,longest=0,mixed=0,pairs=0,era=0,ordinary=0
const examples=[],linkages=new Set(),editions=new Map()
for(const start of entrances){
  const second=new Set(),paths=new Set(),seen=new Set()
  for(let seed=0;seed<128;seed++){
    const {first,choose,story}=book(start,seed)
    assert.equal(story(first),choose)
    const again=itinerary(seed,first,choose,{wear:1,density:1,panic:1,lighting:0,zoom:.9})
    const path=[]
    let last,previous,run=0,visit=0
    for(let i=0;i<21;i++){
      const id=first+i,name=story(id)??openingRooms[id],part=story.part(id)
      assert.equal(again(id)??openingRooms[id],name)
      assert.deepEqual(again.part(id),part)
      assert(name&&part&&part.span>=2&&part.span<=10&&part.step<part.span)
      if(name===last)assert(part.paris&&previous.paris&&part.parisKey===previous.parisKey)
      assert.equal(story.part(id-6),undefined)
      if(i){
        if(!part.step){
          assert.equal(previous.epoch+1,part.epoch)
          assert.equal(previous.span,previous.step+1)
          era++
        }else{
          assert.equal(previous.step+1,part.step)
          assert.equal(previous.edition,part.edition)
          assert.equal(previous.theme,part.theme)
        }
      }
      run=flat(name)?run+1:0
      assert(run<=4,start+' excessive Paris run '+run)
      if(run===i+1)visit=run
      if(part.paris){
        assert(part.span<=4&&part.parisIndex===part.step)
        assert(flat(name)&&Number.isSafeInteger(part.parisKey)&&part.parisKey>0)
        if(part.parisIndex){
          assert.equal(previous.parisIndex+1,part.parisIndex)
          assert.equal(previous.parisKey,part.parisKey)
        }
      }
      if(part.seam){
        assert.equal(name,'forks')
        assert.equal(part.seam.from,previous.theme)
        assert.equal(part.seam.to,part.theme)
        assert.notEqual(part.seam.from,part.seam.to)
        assert.equal(part.step,0)
        linkages.add(part.seam.from+' '+part.seam.to)
        mixed++
      }else if(!part.step&&i)ordinary++
      if(i===1)second.add(name)
      if(i===6&&path[0]==='house'&&path[1]==='bathroom'&&path[2]==='house')pairs++
      if(i<5)path.push(name)
      const used=editions.get(part.theme)||new Set()
      editions.set(part.theme,used.add(part.edition))
      last=name;previous=part
      seen.add(name)
    }
    paths.add(path.join('/'))
    routes++
    if(flat(start)){
      if(visit===4){if(examples.length<5)examples.push([start,seed]);longest++}
      else short++
    }
  }
  least=Math.min(least,second.size)
  largest=Math.max(largest,second.size)
  assert(second.size>=7&&paths.size>=25,start+' '+[second.size,paths.size])
  assert(seen.size>=35,start+' '+seen.size)
}
assert([...editions.values()].every(s=>s.size===4))
assert(mixed>era*.064&&mixed<era*.39&&ordinary>mixed*2)
assert.equal(linkages.size,30)
assert(short>longest&&longest>20&&pairs)
console.log({routes,least,largest,mixed,ordinary,era,pairs,short,longest,examples})

// A high-consistency start gets the longest visit. It still has an
// exit. Long recordings can return to different apartments later.
for(const start of ['salon','enfilade']){
  const controls={consistency:1,mixedness:0,panic:0}
  const {first,story}=book(start,12775,controls)
  const key=story.part(first).parisKey
  let entry=0,prior,last,together=0,run=0,returns=0
  for(let i=0;i<12500;i++){
    const id=first+i,name=story(id),part=story.part(id)
    if(i<4){
      assert(flat(name))
      assert.equal(part.parisIndex,i)
      assert.equal(part.parisKey,key)
    }else if(i<7)assert(!flat(name))
    run=flat(name)?run+1:0
    assert(run<=4)
    if(part.paris&&part.step===0&&i)returns++
    if(name===last){assert.notEqual(name,prior);together++}
    prior=last;last=name
    assert.equal(story.part(id-6),undefined)
    if(i<8){
      const room=plan({id,seed:12775,entry,choose:name,part,controls})
      if(i<4)assert(room.profile.paris&&room.profile.parisKey===key&&room.profile.parisIndex===i)
      assert(Number.isFinite(room.length+room.exit)&&room.length>1)
      entry=room.exit
    }
  }
  assert(together>10&&returns>10)
}
// Traverse some full connections including the arrivals, linked rooms,
// intervening flights of stairs, and the next seam on a long recording.
const recorded=new Set()
for(const [start,seed] of [...examples.slice(0,1),['house',71],['pool',44],['hotel',83]]){
  const controls={panic:0,mixedness:start==='salon'?0:1,consistency:0}
  const {first,story}=book(start,seed,controls),rooms=[]
  const camera=walker(seed,()=>{},first,true)
  let id=first,last,changes=0
  for(let i=0;i<18*60*24;i++){
    while(rooms.length&&rooms[0].id<id-2)rooms.shift()
    while(!rooms.length||rooms.at(-1).id<id+2){
      const spec=sectionSpec(rooms.at(-1),first,story,seed,controls)
      const room=lightPlan(spec).room
      if(spec.part?.seam){
        const {from,to}=spec.part.seam,g=room.custom.circulation
        assert.equal(g.from,from)
        assert.equal(g.to,to)
        recorded.add(from+' '+to)
      }
      rooms.push(room)
    }
    const f=camera.advance(1/24,rooms)
    assert(Number.isFinite(f.x+f.y+f.z+f.yaw+f.pitch+f.zoom+f.speed))
    if(id!==f.id){
      const r=rooms.find(w=>w.id===id)
      const distance=Math.hypot(f.x-last.x,f.y+r.depth-last.y,f.z-last.z)
      assert(distance<.45,JSON.stringify({seed,start,id,distance,where:r.kind,after:f.kind}))
      changes++;id=f.id
    }
    last=f
  }
  assert(changes>=7,start+' stalled at '+id)
}
assert(recorded.size>2)
console.log('Mixed crossings walked',recorded.size)
