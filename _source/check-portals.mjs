// The same room pair with an empty opening, blind or pair of leaves.
// Keep the test independent of the order in which the director visits.
import assert from 'node:assert/strict'
import {footSurface,roomField} from './dist/field.js'
import {reflections,transmission} from './dist/acoustic.js'
import {localMix} from './dist/partition-sound.js'
const wall=(x,X,z=0,Z=3.7)=>({x,X,y:5.91,Y:6.09,z,Z})
function pair(kind){
  const first={id:0,x0:-3,x1:3,y0:.09,y1:5.91,h:2.564,floor:'carpet',damage:.13,
    sofa:{count:3},table:{x:1,y:2,nx:1,ny:0,rug:true}}
  const second={id:1,x0:-3,x1:3,y0:6.09,y1:11.91,h:3.71,floor:'tile',damage:.17}
  const link={id:0,a:0,b:1,x:0,y:6,nx:0,ny:-1,width:2,h:2.132,
    kind,sill:kind==='window'?.872:0,slot:1}
  const walls=[wall(-3,-1),wall(1,3),wall(-1,1,2.132)]
  if(link.sill)walls.push(wall(-1,1,0,link.sill))
  return {id:13,kind:'enfilade',walls,depth:12,custom:{
    apartment:{rooms:[first,second],links:[link],vestibules:[]}}}
}
const mic={id:13,kind:'enfilade',x:-.53,y:4,z:1.55,yaw:0,encounter:120}
const max=(x,y)=>Math.abs(x-y)<1e-6
for(const type of ['opening','window','pair']){
  const r=pair(type)
  const send=(x,t=0)=>transmission({id:13,x,y:8,z:1.55},{...mic,x,encounter:120+t},[r])
  const shut=send(.531),open=send(.531,5)
  if(type==='opening')assert.deepEqual(shut,open)
  else{
    assert(shut.hz<open.hz*.6)
    assert(open.gain>shut.gain*1.36)
  }
  if(type==='pair'){
    assert(send(-.531,2.52).hz>send(.531,2.52).hz*2.7)
    assert(send(0).gain<send(0,5).gain*.65)
    const delay=t=>reflections({...mic,encounter:t},r)[2].delay
    assert(delay(120)<delay(124.7)*.517)
    assert.equal(delay(-1),delay(120))
    const third=pair('pair')
    const A=third.custom.apartment
    A.rooms.push({...A.rooms[1],id:2,y0:12.09,y1:17.91})
    A.links.push({...A.links[0],id:1,a:1,b:2,kind:'opening',y:12})
    const behind={id:13,x:-.53,y:14,z:1.55}
    const early=transmission(behind,mic,[third])
    const late=transmission(behind,{...mic,encounter:125},[third])
    assert(early.gain<late.gain*.63)
  }
  const left=localMix(r,mic),right=localMix(r,{...mic,y:9})
  assert(left.tail<right.tail&&left.bright<right.bright)
  assert.equal(footSurface(r,mic),'carpet')
  assert.equal(footSurface(r,{...mic,y:8}),'tile')
  const near=localMix(r,{...mic,y:5.999,encounter:125})
  const far=localMix(r,{...mic,y:6.001,encounter:125})
  if(type!=='window'){
    assert(max(near.roof,far.roof))
    assert(Math.abs(near.tail-far.tail)<.001)
  }
  // The acoustic cache may refer to a room, but must never add
  // objects, callbacks or cycles to data sent to the mesh worker.
  assert.deepEqual(r,pair(type))
  assert.doesNotThrow(()=>JSON.stringify(r))
  assert.deepEqual(structuredClone(r),r)
  for(let i=0;i<127;i++)for(const d of [-1,1]){
    const x=2.88*d*i/127
    const a=send(x,i/22),b=send(x+.00001,i/22)
    assert(Number.isFinite(a.gain+a.pan+a.hz))
    assert(Math.abs(a.gain-b.gain)<.013)
    assert(a.gain>0&&a.hz>320&&Math.abs(a.pan)<=.8)
  }
}
{
  const r=pair('opening')
  const direct={id:13,x:1.62,y:8,z:1.55}
  const clear=transmission(direct,mic,[r])
  const bend=transmission(direct,{...mic,x:1.233},[r])
  const solid=transmission(direct,{...mic,x:2.916},[r])
  assert(clear.gain>bend.gain&&bend.gain>solid.gain)
  assert(bend.pan<0)
  const tv={...r,custom:structuredClone(r.custom)}
  tv.custom.apartment.rooms[0].tv={screen:{x:0,y:3,z:1.1},state:'snow',slot:1}
  const start=roomField(mic,[tv]),late=roomField({...mic,encounter:121.82},[tv])
  assert(start.lamp>0&&start.draft>0)
  assert.equal(late.lamp+late.draft,0)
}
{
  const room={
    id:13,kind:'classrooms',depth:12,walls:[wall(-4,-1),wall(1,4)],
    custom:{floor:'lino',halls:[{width:3.1}],doors:[{x:0,y:6,width:2,nx:0,ny:-1,open:true,line:0,block:3}],
      blocks:[{id:3,x:-4,X:4,y:6,Y:12,height:4.7,use:'high',floor:'parquet',furniture:[]}],practicals:[]}}
  const under={...mic,kind:room.kind,y:8}
  const passage={...under,y:4.7}
  assert.equal(footSurface(room,passage),'linoleum')
  assert.equal(footSurface(room,under),'oak')
  assert(localMix(room,under).tail>localMix(room,passage).tail)
  assert(reflections(under,room)[4].delay>reflections(passage,room)[4].delay*2)
  const s={id:13,x:1.8,y:8,z:1.74}
  assert(transmission(s,passage,[room]).gain>transmission(s,{...passage,x:2},[room]).gain)
}
console.log('Doorways, path loss, floor finishes, moving leaves and chamber scale checked')
