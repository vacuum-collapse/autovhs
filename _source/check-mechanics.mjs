import {marketMix,marketRain} from './dist/promenade-audio.js'
import {busMotion,landingMotion,shuttersMotion} from './dist/promenade.js'
import {overflowMix} from './dist/overflow-audio.js'
import {apronPath} from './dist/gate-audio.js'
import {poolMix} from './dist/pool-audio.js'
import {poolCeiling} from './dist/pool-plan.js'
import {theatreMix,filmStrip} from './dist/cinema-audio.js'
import {household,houseMix,houseClock} from './dist/house-audio.js'
import {transport} from './dist/media-deck.js'
// Run with node check-mechanics.mjs. Exercise the actual walker and audio
// graph against a strict clock. PCM checks use the same dry contact model.
import assert from 'node:assert/strict'
import {libraryCeiling} from './dist/library.js'
import {railTravel} from './dist/cloakroom.js'
import {surveyDolly} from './dist/survey.js'
import {roomField,footSurface} from './dist/field.js'
import {plan} from './dist/plan.js'
import {opening} from './dist/opening.js'
import {walker} from './test-choreography.mjs'
import {itinerary} from './dist/itinerary.js'
import {ballAt,mechanicalCues,mechanism,movingMechanism} from './dist/mechanics.js'
import {chamberMix,reflections,transmission} from './dist/acoustic.js'
import {makeAudio} from './dist/sound.js'
import {localSound} from './dist/partition-sound.js'

const finite=(...a)=>{for(const x of a)assert(Number.isFinite(x))}
function playback(kind,seed,controls={},ahead=1){
  const {first,choose}=opening(new URLSearchParams({seed,start:kind}),{})
  const route=itinerary(seed,first,choose,controls),rooms=[]
  for(let id=first-1;id<=first+ahead;id++){
    const prev=rooms.at(-1)
    rooms.push(plan({seed,id,choose:route(id),part:route.part(id),controls,
      entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}))
  }
  assert.equal(rooms[1].kind,kind==='gates'?'concourse':kind)
  return rooms
}
for(const kind of ['municipal','salon']){
  for(const seed of [0,2592,4194304,3571908897]){
    const rooms=playback(kind,seed,{layout:kind==='salon'?'original':undefined,density:seed%2,complexity:seed%2,wear:seed%2})
    const room=rooms[1],c=room.custom
    const voices=mechanicalCues(room)
    assert.deepEqual(voices,mechanicalCues(structuredClone(room)))
    const f={id:room.id,kind,x:c.centerX??c.c,y:c.centerY??c.stops.find(q=>q.type==='enfilade').y,z:1.55,yaw:0,encounter:-1}
    const taps=reflections(f,room),mix=chamberMix(f,room)
    const door=c.landings?.before?{...f,x:room.exit,y:room.depth-1.3}:{...f,x:room.entry,y:1.3}
    const near=chamberMix(door,room)
    assert(mix.space>near.space&&mix.tail>near.tail)
    const height=kind==='municipal'?c.top:c.height
    assert(Math.abs(taps[4].delay*343-2*(height-f.z)-.12)<1e-5)
    assert(taps[4].delay>reflections(door,room)[4].delay)
    for(const cue of voices){
      finite(cue.at,cue.x,cue.y,cue.z,cue.variant,cue.level)
      const path=transmission(cue,f,rooms)
      assert(path.gain>0&&path.hz>320&&Math.abs(path.pan)<.8)
    }
    if(kind==='municipal'){
      assert.deepEqual(voices.slice(0,4).map(q=>q.at),[.55,.8,2.49,3.28])
      assert.equal(voices[3].z,c.board.z)
      assert.equal(voices.length,c.service?5:4)
      const d=c.stops.find(q=>q.type==='call')
      const glass=reflections({...f,x:d.x,y:d.y},room)
      const shortest=Math.min(...glass.slice(0,4).map(q=>q.delay))
      assert(Math.abs(shortest-(2*1.52+.12)/343)<.0001)
    }else{
      const moving=voices.filter(q=>q.kind==='hinge')
      assert.equal(moving.length,12)
      for(const [a,b,angle,h,l] of c.motions){
        assert(moving.some(q=>q.at===a&&q.span===b-a&&q.arc===angle))
        assert(moving.some(q=>q.at===20+h&&q.span===l-h&&q.arc===-angle))
        assert(voices.some(q=>q.kind==='seat'&&q.at===20+l))
      }
      const open=reflections({...f,encounter:7},room)
      const shut=reflections({...f,encounter:24},room)
      // Once the centre clears, the nearest return is an angled leaf.
      assert(open[2].delay>taps[2].delay+.007&&open[2].pan*c.sign>.43)
      assert.equal(shut[2].delay,taps[2].delay)
    }
  }
  const cue=mechanicalCues(playback(kind,2592)[1]).find(q=>q.span)
  const continuous=mechanism(cue)()
  const tick=mechanism(cue)
  let data,parts=0
  while(!data){data=tick(0);assert(++parts<1000)}
  assert(parts>10)
  assert.deepEqual(continuous,data)
  assert.notDeepEqual(data,mechanism({...cue,variant:cue.variant^0x4305})())
  let peak=0,power=0
  for(const v of data){peak=Math.max(peak,Math.abs(v));power+=v*v}
  const rms=Math.sqrt(power/data.length)
  assert(peak<.161&&peak>.049&&rms>.003&&rms<.026)
  assert(Math.abs(data[0])<.000001&&Math.abs(data.at(-1))<.001)
  console.log({kind,parts,peak,rms})
}

for(const seed of [0,2592,4194304,3571908897]){
  const rooms=playback('survey',seed,{density:seed%2,wear:seed%2})
  const room=rooms[1],c=room.custom
  const queue=mechanicalCues(room)
  assert.deepEqual(queue.map(q=>q.at),[1.32,2.46,6.32,6.85,31.64])
  assert.deepEqual(queue.map(q=>q.kind),['pilotOn','dolly','modelTrip','pilotOff','wallTrip'])
  const [pilot,mover,small,end,real]=queue
  assert.equal(small.variant,real.variant)
  assert(real.level>small.level&&end.level<pilot.level)
  const a=surveyDolly(c,mover.at),b=surveyDolly(c,mover.at+mover.span)
  assert(Math.hypot(a.x-pilot.x,a.y-pilot.y)<.00001)
  assert(Math.hypot(b.x-end.x,b.y-end.y)<.00001)
  assert(Math.sign(b.x-a.x)===c.sign&&Math.abs(b.x-a.x)>.32)
  const f={id:room.id,kind:'survey',x:c.lamp.x,y:c.lamp.y-1.6,z:1.55,yaw:0}
  const lit=roomField({...f,encounter:31.63},rooms)
  const dark=roomField({...f,encounter:31.64},rooms)
  assert(lit.lamp>dark.lamp)
  assert.equal(footSurface(room),'carpet')
  checkedRoll(mover)
}

for(const seed of [0,2592,4194304,3571908897]){
  const rooms=playback('cloakroom',seed,{density:seed%2,clutter:seed%2})
  const room=rooms[1],c=room.custom
  const queue=mechanicalCues(room)
  assert.deepEqual(queue.map(q=>q.at),[.64,.84,2.43,3.15,3.89,5.18,5.37,6.17])
  const motor=queue[1]
  assert.equal(railTravel(motor.at),0)
  assert.equal(railTravel(motor.at+motor.span),motor.arc)
  for(const q of queue.slice(2)){
    assert(Math.abs(Math.hypot(q.x-c.x,q.y-c.y)-c.radius)<.00001)
  }
  const f={id:room.id,kind:'cloakroom',x:c.x,y:c.rail.y-1.6,z:1.55,yaw:0}
  const hall=chamberMix(f,room)
  assert(Math.abs(hall.roof-c.height-c.rise)<.0001)
  assert(hall.tail>chamberMix({...f,y:1},room).tail)
  assert(hall.roof>chamberMix({...f,x:c.left+.61},room).roof)
  assert.equal(footSurface(room),'stone')
  checkedRoll(motor)
}

function checkedRoll(cue){
  const tick=mechanism(cue)
  let data,parts=0
  while(!data){data=tick(0);assert(++parts<1000)}
  assert.deepEqual(data,mechanism(cue)())
  let peak=0,power=0
  for(const x of data){peak=Math.max(peak,Math.abs(x));power+=x*x}
  assert(peak<.161&&peak>.047&&Math.sqrt(power/data.length)>.004)
  assert(Math.abs(data[0])<.000001&&Math.abs(data.at(-1))<.001)
}

for(const seed of [2592,13,16,19]){
  const rooms=playback('library',seed,{density:seed%2,clutter:seed%2})
  const room=rooms[1],c=room.custom
  const queue=mechanicalCues(room)
  assert.deepEqual(queue.map(q=>q.at),[.41,.74,1.19,2.31,2.49,3.24,96.84,96.95,97.74,193.12,195.68])
  const [book,page]=queue.filter(q=>q.span)
  checkedRoll(book);checkedRoll(page)
  const ending=movingMechanism(book,c,2.28)
  assert(Math.abs(c.drop.y-ending.y-.359)<.00001)
  assert(movingMechanism(page,c,194.03).z>c.ledger.z+.1)
  assert(movingMechanism(page,c,194.94).x<c.ledger.x-.1)
  assert(queue.at(-1).level<queue[0].level)
  const f={id:room.id,kind:'library',x:c.centerX,y:c.centerY+c.radius,z:c.upper*.5+1.55,
    progress:c.front+c.radius*Math.PI,yaw:0}
  const up={...f,z:c.deck+1.55,progress:c.front+c.radius*2*Math.PI+7}
  assert.equal(footSurface(room,f),'stone')
  assert.equal(footSurface(room,up),'oak')
  const roof=libraryCeiling(room,f.x,f.y,f.progress)
  assert(Math.abs(chamberMix(f,room).roof-roof)<.001)
  assert(chamberMix(up,room).roof>roof+3)
  assert(reflections(f,room)[4].delay<reflections(up,room)[4].delay)
}

for(const seed of [0,2592,4194304,3571908897]){
  const rooms=playback('banquet',seed,{density:seed%2,clutter:seed%2})
  const room=rooms[1],c=room.custom
  const queue=mechanicalCues(room)
  assert.deepEqual(queue,mechanicalCues(structuredClone(room)))
  for(const q of queue)finite(q.at,q.x,q.y,q.z,q.level,q.variant)
  const clips=queue.filter(q=>q.span)
  assert.deepEqual(clips.map(q=>q.at),[100.72,102.22,106.65,200.89,200.89])
  if(seed===2592)for(const q of clips)checkedRoll(q)
  const [shutter,cart,close,left,right]=clips
  const end=(q)=>movingMechanism(q,c,q.at+q.span)
  assert(Math.abs(end(shutter).y-22.539)<.001)
  assert(Math.abs(end(close).y-21.6)<.001)
  assert(Math.abs(end(cart).x-2.37*c.sign)<.001)
  assert(Math.abs(end(left).x+3.36*(1-Math.cos(1.469)))<.001)
  assert.equal(end(left).x,-end(right).x)
  for(const q of queue.filter(q=>q.kind==='caster')){
    const p=movingMechanism(cart,c,q.at)
    assert(Math.abs(q.x-p.x)<.001)
  }
  const first=queue.find(q=>q.kind==='dishRise')
  assert.equal(first.at,300.63)
  assert.equal(first.x,2.59*c.sign)
  const f={id:room.id,kind:'banquet',x:0,y:32.84,z:1.55,yaw:0,encounter:200}
  const open={...f,encounter:206}
  const source={...first,x:0}
  assert(transmission(source,f,rooms).hz<transmission(source,open,rooms).hz*.43)
  assert(chamberMix(open,room).tail>chamberMix(f,room).tail+.04)
  assert(reflections(f,room)[2].delay<reflections(open,room)[2].delay)
  assert.equal(footSurface(room),c.parquet?'oak':'stone')
  const near={...f,x:c.sign*3.18,y:21.6,encounter:100}
  assert(transmission(cart,near,rooms).hz<transmission(cart,{...near,encounter:102.3},rooms).hz*.43)
}

for(const seed of [0,2592,4194304,3571908897]){
  const rooms=playback('school',seed,{density:seed%2})
  const room=rooms[1],c=room.custom
  const queue=mechanicalCues(room)
  assert.deepEqual(queue.map(q=>q.kind),c.crossing?.away?['courtRoll','medal']:['courtRoll'])
  const q=queue[0]
  assert.equal(q.at,.52)
  assert.equal(q.span,3.2)
  assert.equal(q.kind,'courtRoll')
  assert.equal(q.arc,-c.sign)
  const first=ballAt(c,.52),middle=ballAt(c,2.12),last=ballAt(c,3.72)
  assert.equal(first.x,c.ball.x)
  assert(Math.abs(first.x-middle.x-c.sign*3.6)<.00001)
  assert(Math.abs(first.x-last.x-c.sign*4.8)<.00001)
  checkedRoll(q)
  const f={id:room.id,kind:'school',x:.78,y:16.82,z:1.55,yaw:0}
  const duct=roomField(f,rooms),court=roomField({...f,x:0,y:29},rooms)
  const chiller=roomField({...f,x:-9.32*c.sign,y:51},rooms)
  assert(duct.draft>court.draft+.1)
  assert(court.lamp>0)
  assert(chiller.rotor>duct.rotor)
  c.damp=true
  assert.deepEqual(mechanicalCues(room),queue.slice(1))
}

for(const seed of [0,2592,4194304,3571908897]){
  const rooms=playback('showroom',seed,{density:seed%2,clutter:seed%2})
  const room=rooms[1],c=room.custom
  const queue=mechanicalCues(room)
  assert.deepEqual(queue.map(q=>q.at),[.94,24.91,24.91,28.68,49.58])
  const [card,left,right,copy,bed]=queue
  assert.deepEqual(mechanism(card)(),mechanism(copy)())
  if(seed===2592)for(const q of [card,left,right,bed])checkedRoll(q)
  const moved=movingMechanism(card,c,1.14),echo=movingMechanism(copy,c,28.88)
  assert(Math.abs((moved.y-c.card.y)+(echo.x-c.copyCard.x)*c.sign)<.00001)
  assert(Math.abs(moved.z-echo.z)<.00001&&moved.z>card.z)
  const l=movingMechanism(left,c,27.86),r=movingMechanism(right,c,27.86)
  assert(Math.abs(r.y-l.y-2.272)<.0001)
  const base=movingMechanism(bed,c,50.76)
  assert(base.z<bed.z-.138)
  const f={id:room.id,kind:'showroom',x:c.c-3.75*c.sign,y:c.win,z:1.55,yaw:-Math.PI*.5*c.sign}
  const glass=transmission(copy,{...f,encounter:27.86},rooms)
  const curtain=transmission(copy,{...f,encounter:24},rooms)
  assert(glass.glass>0&&glass.gain>curtain.gain)
  assert(reflections(f,room)[4].delay>.021)
  assert.equal(footSurface(room,{...f,x:c.c,y:2}),'stone')
  assert.equal(footSurface(room,bed),'oak')
  const cover=material=>({...room,profile:{...room.profile,material}})
  assert.equal(footSurface(cover('tile'),bed),'tile')
  assert.equal(footSurface(cover('yellow'),bed),'carpet')
  assert(chamberMix({...f,x:bed.x,y:bed.y},cover('tile')).tail>
    chamberMix({...f,x:bed.x,y:bed.y},cover('yellow')).tail)
  const [x,y,X,Y]=c.rugs[0],carpet={...f,x:(x+X)/2,y:(y+Y)/2}
  assert.equal(footSurface(room,carpet),'carpet')
  assert.equal(footSurface(cover('tile'),carpet),'carpet')
  assert(chamberMix(carpet,room).tail<chamberMix({...f,x:c.c,y:2},room).tail)
}

for(const seed of [0,2592,4194304,3571908897]){
  const rooms=playback('mall',seed,{density:seed%2,complexity:seed%2})
  const room=rooms[1],c=room.custom
  const queue=mechanicalCues(room)
  assert.deepEqual(queue,mechanicalCues(structuredClone(room)))
  const [wind,feed]=queue.filter(q=>q.span)
  assert.equal(wind.at,2.29)
  assert.equal(feed.at,193.31)
  assert.equal(wind.variant,feed.variant)
  checkedRoll(wind);checkedRoll(feed)
  const [near,far,second,reply]=queue.filter(q=>q.kind==='shopCall')
  assert.equal(near.at,97.48)
  assert.equal(second.at,97.91)
  assert(Math.abs(far.at-near.at-reply.at+second.at)<1e-6)
  assert(far.at>near.at+.04&&far.at<near.at+.144)
  assert.equal(near.x,c.pa.x)
  assert(Math.sign(near.x-c.centerX)===-Math.sign(far.x-c.centerX))
  const ear={...c.stops.find(s=>s.type==='precinct'),z:c.upper+1.54}
  const range=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
  const extra=range(near,far)+range(far,ear)-range(near,ear)
  assert(Math.abs(extra-(far.at-near.at)*343)<1e-6)
  const f={id:room.id,kind:'mall',x:c.centerX,y:c.inStart+1.31,z:1.55,yaw:0}
  const bridge={...f,y:c.centerY,z:c.upper+1.55}
  const store={...bridge,x:c.centerX+c.retail-1}
  assert.equal(footSurface(room,f),'tread')
  assert.equal(footSurface(room,{...f,y:c.outEnd-.31}),'tread')
  assert.equal(footSurface(room,bridge),'stone')
  assert(chamberMix(bridge,room).tail>chamberMix(store,room).tail)
  assert.equal(chamberMix(bridge,room).roof,c.cap+c.pitch*(c.roof?.[0]??1))
  if(c.roof)for(let i=0;i<c.roof.length-1;i++){
    const x=c.centerX+c.voidWidth*i/(c.roof.length-1)
    assert(Math.abs(chamberMix({...bridge,x},room).roof-(c.cap+c.pitch*c.roof[i]))<.001)
  }
  assert(reflections(bridge,room)[4].delay>reflections(store,room)[4].delay)
  const lower={...near,x:store.x,y:store.y,z:1.55}
  const under=transmission(lower,store,rooms)
  const gap={...bridge,y:c.inStart+1}
  const clear=transmission({...lower,x:gap.x,y:gap.y},gap,rooms)
  assert(under.gain<clear.gain*.58)
}

for(const seed of [0,2592,4194304,13,6,77,1996]){
  const rooms=playback('house',seed),r=rooms[1],c=r.custom
  const p=household(r),h=transport(c.home),q=mechanicalCues(r)
  const load=q.find(x=>x.kind==='loadTape')
  const near=(a,b)=>assert(Math.abs(a-b)<1e-6,`${a} vs ${b}`)
  assert.equal(load.at,.204)
  near(load.x,c.seat+h.slot)
  near(load.y,c.split-.85)
  near(load.z,.475)
  const at=t=>movingMechanism(load,c,t)
  near(at(.204).y,c.split-.872)
  near(at(.6625).y-at(.204).y,.052)
  near(at(1.11).z-at(.204).z,-.02*(x=>x*x*(3-2*x))((1.11-.979)/.244))
  near(at(1.31).y,c.split-.85)
  assert(at(1.36).y>at(1.31).y)
  near(at(1.46).y,c.split-.85)
  const f={id:r.id,kind:'house',x:c.seat,y:c.long,z:1.35,yaw:0}
  const oven={...f,x:c.oven,y:c.end-3.1}
  assert.equal(footSurface(r,f),'carpet')
  assert.equal(footSurface(r,oven),'linoleum')
  assert(houseMix(f,r).tail<houseMix(oven,r).tail)
  const tv=q.filter(x=>x.kind==='lockRaster')
  assert.equal(tv.length,c.home.casework<.59?2:1)
  for(const cue of [...tv,...q.filter(x=>x.kind==='emptyBand')]){
    const path=transmission(cue,f,rooms)
    assert(path.gain>.53)
    if(cue.side)assert(cue.side*path.pan>0)
  }
  assert.equal(q.filter(x=>x.kind==='emptyBand').length,
    c.home.casework<=.594&&c.home.note<.4&&(r.profile.density>.413||c.home.casework<.3)?2:0)
  if(p.fridge){
    const fridge={...p.fridge,id:r.id,kind:'house',yaw:0}
    assert(roomField(fridge,rooms).draft>.48)
  }
  const unplugged={...r,custom:{...c,returning:true}}
  const callbacks=mechanicalCues(unplugged)
  assert.deepEqual(callbacks.map(q=>q.kind),c.answer?['messages']:[])
  if(c.answer){
    for(const k of ['x','y','z'])near(callbacks[0][k],c.answer[k])
    if(seed===2592)checkedRoll(callbacks[0])
  }
  assert.deepEqual(mechanicalCues({...unplugged,custom:{...unplugged.custom,answer:null}}),[])
  if(seed===6||seed===2592){
    for(const cue of q){
      const pcm=mechanism(cue)(),blocks=mechanism(cue)
      let sample
      do{sample=blocks(.018)}while(!sample)
      assert.deepEqual(pcm,sample)
      let sum=0,peak=0
      for(const v of pcm){sum+=v*v;peak=Math.max(peak,Math.abs(v))}
      assert(Math.sqrt(sum/pcm.length)>.001&&peak<.161)
    }
  }
}

for(const seed of [0,2592,4194304,3571908897]){
  const rooms=playback('cinema',seed,{density:seed%2,complexity:seed%2,wear:seed%2})
  const r=rooms[1],c=r.custom,q=mechanicalCues(r)
  const f={id:r.id,kind:'cinema',x:c.x,y:17,z:1.55,yaw:0,encounter:-1}
  const foyer={...f,y:2},booth={...f,...c.view}
  assert.equal(footSurface(r,foyer),'tile')
  assert.equal(footSurface(r,f),'carpet')
  assert.equal(footSurface(r,booth),'linoleum')
  assert(theatreMix(f,r).bright<theatreMix(foyer,r).bright)
  assert.equal(theatreMix(f,r).roof,c.H)
  assert(reflections(f,r)[4].delay>reflections(booth,r)[4].delay)
  assert.equal(q.filter(d=>d.kind==='seatReturn').length,10)
  assert.equal(q.filter(d=>d.kind==='drawTabs').length,4)
  for(const [i,p] of c.returns.entries()){
    const [pan,copy]=q.filter(d=>d.kind==='seatReturn'&&d.index===i)
    assert.equal(pan.at,36+p.start)
    assert.equal(copy.at,120+c.repeats[i].start)
    assert(Math.abs(copy.at-pan.at-85.6)<1e-6)
    assert.equal(pan.variant,copy.variant)
    assert.equal(pan.rise,copy.rise)
    const at=t=>movingMechanism(pan,c,pan.at+t)
    const h=at(p.rise).z
    assert(h>at(0).z+.12)
    assert(Math.abs(h-at(p.rise+Math.PI/22.18).z)<1e-5)
    assert(at(p.rise+.04).z<h)
    assert(transmission(copy,booth,rooms).glass>.5)
    assert.equal(transmission(pan,f,rooms).glass,0)
    if(seed===2592){
      const samples=mechanism(pan)()
      assert.deepEqual(samples,mechanism(copy)())
      const energy=t=>{
        let sum=0
        const base=Math.round(t*24000)
        for(let i=base;i<base+1501;i++)sum+=samples[i]*samples[i]
        return sum
      }
      const bounce=Math.PI/22.18
      assert(energy(p.rise)>energy(p.rise+bounce)*2)
      assert(energy(p.rise+bounce)>energy(p.rise+bounce*2)*2)
    }
  }
  for(const d of q.filter(d=>d.kind==='drawTabs')){
    const begin=movingMechanism(d,c,d.at),end=movingMechanism(d,c,d.at+2.52)
    assert(Math.abs(Math.hypot(begin.x-end.x,begin.y-end.y)-.53*c.screen.w)<1e-6)
  }
  const twin=q.find(d=>d.film&&d.copy),roll=filmStrip(twin,{...booth,t:44.3,encounter:96},c)
  assert(Math.abs(roll.offset-.306)<1e-6)
  assert(!filmStrip(twin,{...booth,t:44.39,encounter:120},c))
  const next=filmStrip(twin,{...booth,t:45.98,encounter:121.59},c)
  assert(Math.abs(next.delay-.02)<1e-6&&next.offset<1e-6)
}


// The sight of the kickboard and a click from the receiver precede
// a distant, narrower transmission of the very same water.
{
  const variants=new Set()
  for(const seed of [1,2592,3,7,4,11,14,2]){
    const rooms=playback('pool',seed),r=rooms[1],c=r.custom
    const [surface,click,speaker]=mechanicalCues(r)
    const f={id:r.id,kind:r.kind,x:c.A,y:c.bend,z:1.55,yaw:0}
    assert.equal(surface.at,.09)
    assert.equal(surface.z,c.waterCue.z)
    assert.equal(footSurface(r,f),'quarry')
    const mix=poolMix(f,r)
    assert(mix.roof<=poolCeiling(r,f.x,f.y))
    assert(mix.tail>.21&&mix.tail<.4)
    if(c.court){
      const lock={...f,x:c.B,y:c.court.y}
      assert(poolMix(lock,r).tail<mix.tail-.07)
    }
    if(!c.receiver){
      assert(!click&&!speaker)
      variants.add('empty')
      continue
    }
    variants.add(c.booth.type)
    assert.equal(click.at,96.24)
    assert.equal(speaker.at,96.54)
    assert.equal(speaker.original,surface)
    assert.equal(speaker.variant,surface.variant)
    assert(movingMechanism(speaker,c,97)==null)
    for(const k of ['x','y','z']){
      assert.equal(c.receiver[k],speaker[k])
      assert.equal(movingMechanism(surface,c,2.14)[k],c.board[k])
    }
    if(seed===2592){
      checkedRoll(surface)
      const pcm=mechanism(surface)()
      assert.deepEqual(pcm,mechanism(speaker)())
      const power=t=>{
        let sum=0
        for(let i=Math.round(t*24000),n=i+2304;i<n;i++)sum+=pcm[i]**2
        return sum
      }
      assert(power(.04)>power(1.43)*100)
      assert(power(1.68)>power(1.43)*100)
      assert(power(2.11)>power(3.21)*100)
    }
  }
  assert(variants.has('empty')&&variants.has('dial')&&variants.has('shelf'))
}
let clock
class Param{
  constructor(){this.value=0}
  setValueAtTime(v,t){finite(v,t);this.value=v}
  setTargetAtTime(v,t,k){finite(v,t,k);assert(k>0);this.value=v}
  linearRampToValueAtTime(v,t){finite(v,t);this.value=v}
  exponentialRampToValueAtTime(v,t){this.linearRampToValueAtTime(v,t);assert(v>0)}
  cancelScheduledValues(t){finite(t)}
}
class AudioNode{
  constructor(){for(const k of 'delayTime frequency Q pan gain threshold knee ratio attack release detune'.split(' '))this[k]=new Param()}
  connect(dest){assert(dest);return dest}
  setPeriodicWave(){}
  start(t,offset=0){
    finite(t,offset);assert(!this.started)
    this.started=true;this.startAt=t;clock.unstopped++
    if(this.buffer?.sampleRate===24000){
      assert(offset>=0&&offset<this.buffer.length/24000)
      if(clock.frame.kind==='cinema')clock.takes.add(this.buffer)
      if(clock.frame.kind==='cinema'&&this.buffer.length===Math.ceil(2*24000)+Math.ceil(.086*24000))
        clock.reels.push({recorded:clock.frame.t+t-clock.currentTime-offset,y:clock.frame.y})
      else clock.clips.push({at:clock.frame.encounter+t-clock.currentTime-offset,offset})
    }
  }
  stop(t){
    assert(this.started&&!this.ended&&t>this.startAt)
    this.ended=true;clock.unstopped--
  }
}
class Context{
  constructor(){
    clock=this
    this.sampleRate=44100;this.currentTime=0;this.destination=new AudioNode()
    this.reels=[];this.takes=new Set();this.clips=[];this.unstopped=0
  }
  createBuffer(c,length,sampleRate){
    const data=Array.from({length:c},()=>new Float32Array(length))
    return {getChannelData:i=>data[i],length,sampleRate}
  }
  resume(){}
  suspend(){}
}
for(const n of 'Gain Delay BiquadFilter StereoPanner Oscillator Convolver BufferSource DynamicsCompressor PeriodicWave'.split(' '))
  Context.prototype['create'+n]=()=>new AudioNode()
globalThis.window={AudioContext:Context}
for(const [kind,seed,mild,mute] of [
  ...(localSound('enfilade').cues?[['enfilade',2592,false,true],['enfilade',2590,true,false]]:[]),
  ...(localSound('classrooms').cues?[['classrooms',12,false,true],['classrooms',2592,false,false],['classrooms',0,true,false]]:[]),
  ['cinema',2592,false,false],['cinema',0,true,true],
  ['pool',2592,false,false],['pool',4,true,true],['pool',3,false,false],
  ['house',2592,false,false],['house',0,true,true],['house',6,false,false],
  ['atrium',2592,false,false],['atrium',0,true,true],
  ['ramp',2592,false,false],['ramp',0,true,true],
  ['banquet',2592,false,false],['banquet',0,true,true],
  ['library',2592,false,false],['library',0,true,true],
  ['showroom',2592,false,false],['showroom',0,true,true],
  ['overflow',4,false,true],['overflow',417,false,false],
  ['promenade',13,false,true],['promenade',2592,false,false],['promenade',12,true,false],
  ['mall',2592,false,false],['mall',0,true,true],
  ['school',2592,false,false],['school',0,true,true],
  ['cloakroom',2592,false,false],['cloakroom',0,true,true],
  ['survey',2592,false,false],['survey',0,true,true],
  ['municipal',4,true,false],['municipal',31,false,true],['municipal',13,false,false],
  ['municipal',2592,false,false],['salon',2592,false,false],['salon',4194304,true,true],
  ['municipal',0,true,true],['salon',0,true,false]]){
  globalThis.matchMedia=()=>({matches:mild})
  const rooms=playback(kind,seed,kind==='salon'?{layout:'original'}:{}),room=rooms[1]
  const cues=mechanicalCues(room).filter(q=>q.span&&!q.film),calls=[]
  const a=makeAudio(seed),baseline=clock.unstopped
  let enabled=true,prior=null,quiet=0
  const resume=kind==='municipal'&&seed===31&&room.custom.service?cues.length-1:0
  const w=walker(seed,(type,d)=>{
    if(type==='route')calls.push(d.kind)
    if(enabled)a.event(type,d)
  },room.id)
  a.active(true)
  const span=kind==='promenade'?221:kind==='overflow'?193:118
  for(let i=0;i<span*60;i++){
    const f=w.advance(1/60,rooms)
    if(f.id!==room.id)break
    clock.frame=f
    if(mute&&f.encounter>=cues[resume].at-.21&&f.encounter<cues[resume].at+.66){
      if(enabled){a.active(false);enabled=false}
      quiet++
      continue
    }
    if(!enabled){a.active(true);enabled=true}
    clock.currentTime+=1/60
    a.modulate(f,rooms)
    if(i%4===0){
      const blend=chamberMix(f,room)
      if(prior&&blend)assert(Math.abs(prior.tail-blend.tail)<.033)
      prior=blend
      for(const p of reflections(f,room))
        assert(Math.abs(p.pan)<.8&&p.delay>0&&p.delay<.14&&p.level>=0&&p.level<.15)
    }
  }
  assert.equal(clock.unstopped,baseline,'unreleased source')
  const stops={
    overflow:['contents','lotNumber','clearance'],
    promenade:room.custom?.stops?.map(q=>q.type),
    mall:['passport','precinct','develop'],
    showroom:['swingCard','partCurtain','untuck',...(room.custom.stops?.at(-1)?.type==='pickup'?['pickup']:[])],
    school:['page','schoolBell','pageOpen','gym','bleachers','lastBell','echoBell',...(room.custom.crossing?.away?['awayCup']:[]),'pageEnd','pageReply'],
    cinema:['boxOffice','tipUp','leader','changeover'],
    pool:room.custom.receiver?['water','poolLine']:['water'],
    house:['vcr','oven'],
    atrium:['atrium','vista'],ramp:['ramp'],
    banquet:['breakfast','serviceLift','foldingRoom','coveredCourse'],
    library:room.custom?.stops?.map(q=>q.type),cloakroom:['claim','leftCase'],
    enfilade:room.custom?.stops?.map(q=>q.type),classrooms:room.custom?.stops?.map(q=>q.type),
    survey:['measure','miniature','prediction'],municipal:['ticket','call',...(room.custom?.trace?.visit?['counterpart']:[]),'recheck'],salon:room.custom?.stops?.map(q=>q.type)}
  assert.deepEqual(calls,stops[kind])
  if(kind==='cinema')for(const copy of [false,true]){
    const reels=clock.reels.filter(p=>(p.y>room.custom.front+1)===copy)
    assert.equal(clock.takes.size,10,'five chairs, two tabs, start contact and two projectors')
    assert(reels.length>=5)
    for(let i=1;i<reels.length;i++)assert(Math.abs(reels[i].recorded-reels[i-1].recorded-2)<1e-5)
  }
  assert.equal(clock.clips.length,cues.length,'missing or repeated contact')
  for(const cue of cues)assert(clock.clips.some(p=>Math.abs(p.at-cue.at)<.00001),cue.at)
  if(mute)assert(quiet>0&&clock.clips[resume].offset>.59)
  a.active(false)
  console.log({kind,seed,mild,mute,clips:clock.clips.length,offsets:clock.clips.filter(p=>p.offset>.11)})
}

// The parlor remains a walk-through on return. The cabinet clears
// when the operator crosses the entrance, without a new camera stop.
for(const mute of [false,true]){
  const rooms=playback('house',2592,{},3)
  const home=rooms[3],box=home.custom.answer
  assert(home.custom.returning&&box)
  assert.equal(rooms[2].kind,'bathroom')
  const cues=mechanicalCues(home)
  assert.deepEqual(cues.map(q=>q.kind),['messages'])
  const walk=walker(2592,()=>{},rooms[1].id)
  const a=makeAudio(2592),baseline=clock.unstopped
  let enabled=true,last=-1,passes=0
  a.active(true)
  for(let i=0;i<60*121;i++){
    const f=walk.advance(1/60,rooms)
    if(f.id<home.id)continue
    if(f.id>home.id)break
    const age=Number.isFinite(box.triggerAt)&&box.triggerAt>=0?f.t-box.triggerAt:-1
    if(age>=0){
      if(last<0){
        assert(f.y>=box.triggerY-.05&&age<.04)
        passes++
      }else assert(age>=last)
      if(age>3)break
    }
    last=age
    if(mute&&age>=.49&&age<1.38){
      if(enabled){a.active(false);enabled=false}
      continue
    }
    if(!enabled){a.active(true);enabled=true}
    clock.currentTime+=1/60
    clock.frame={...f,encounter:age}
    a.modulate(f,rooms)
  }
  assert.equal(passes,1)
  assert.equal(clock.clips.length,1)
  assert(Math.abs(clock.clips[0].at-.66)<.00001)
  if(mute)assert(clock.clips[0].offset>.69)
  assert.equal(clock.unstopped,baseline)
  a.active(false)
  console.log({kind:'messages',mute,offset:clock.clips[0].offset})
}

// A bare wall, either mirrored drawing and a clock already in motion.
// For a hand that ticks in integer scene seconds, no missed time is owed.
for(const seed of [0,6,2592,98317]){
  const rooms=playback('house',seed),r=rooms[1],c=r.custom,h=household(r)
  const b=c.bays[0],x=c.c+b.side*(c.w-1),y=b.y
  const f={id:r.id,kind:r.kind,x,y,z:1.55,yaw:0}
  const k=b.side<0?1:0,sash=reflections(f,r)[k]
  const cloth=reflections({...f,y:y+b.width*.5+.02},r)[k]
  const length=q=>(q.delay*343-.12)*.5
  const level=q=>q.level*(1+length(q)*.38)
  assert(Math.abs(length(sash)-(1+b.depth-.077+.024))<1e-5)
  assert(Math.abs(length(cloth)-.712)<1e-5)
  assert(level(sash)>level(cloth)*3)
  assert(roomField(f,[r]).draft>.11)
  const blank={...r,profile:{...r.profile,ornament:0},
    custom:{...c,home:{...c.home,glass:.1}}}
  assert.equal(household(blank).clock,null)
  if(!h.clock)continue
  const on={...f,...h.clock,x:h.clock.x+c.side*1.14,t:8.946}
  const step=houseClock(r,on,8)
  assert.equal(step.variant,9)
  assert.equal(step.y,c.split-2.981)
  assert.equal(step.x,c.c-c.side*c.w+c.side*.128)
  assert.equal(houseClock(r,{...on,t:9.003},9),undefined)
  assert.equal(houseClock(r,{...on,t:25.48},9),undefined)
  assert.equal(houseClock(r,{...on,t:26.041},9).variant,26)
  assert.equal(houseClock(blank,on,8),undefined)
  assert.equal(houseClock(r,{...on,y:c.end},8),undefined)
}

// Both mirrored lounges share a gate number. Only while crossing
// the apron can the engine reach the operator through the sleeves.
for(const seed of [0,1,3,2592]){
  const rooms=playback('gates',seed),r=rooms[1],c=r.custom
  const p={id:r.id,kind:r.kind,x:c.B,y:16.98,z:1.55,yaw:0,screenTime:-1}
  const close=apronPath(c,p),open=apronPath(c,{...p,screenTime:2.46})
  assert(open.level>close.level*3&&open.hz>close.hz)
  assert.equal(footSurface(r,p),c.scheme===2?'carpet':'stone')
  const near={...p,y:25.41,screenTime:5},seam={...p,y:23.13,screenTime:4.7}
  assert.equal(footSurface(r,near),'carpet')
  assert.equal(footSurface(r,seam),'rubber')
  const middle=apronPath(c,near)
  assert(middle.level>open.level*3&&middle.hz>open.hz)
  assert(c.dir*transmission(middle.source,near).pan>.39)
  const pane=reflections(near,r),joint=reflections(seam,r)
  assert(Math.abs(pane[0].delay*343-2*1.641-.12)<1e-4)
  assert(joint[0].delay<pane[0].delay&&joint[4].delay<pane[4].delay)
  assert(roomField({...p,y:19.755,x:c.B+1.231},[r]).draft>.51)
  if(seed!==2592)continue
  const a=makeAudio(seed),baseline=clock.unstopped
  let engine=false
  const w=walker(seed,(key,data)=>a.event(key,data),r.id)
  a.active(true)
  for(let i=0;i<60*58;i++){
    clock.currentTime=i/60
    const f=w.advance(1/60,rooms)
    clock.frame=f
    if(f.id!==r.id)break
    a.modulate(f,rooms)
    if(f.y>14.3&&f.y<36.7){
      assert.equal(clock.unstopped,baseline+6)
      engine=true
    }
    if(f.y>37.3||f.y<13.7)assert.equal(clock.unstopped,baseline)
  }
  assert(engine)
  assert.equal(clock.unstopped,baseline)
  a.active(false)
}

// Long stock aisles. A marked lot number, changing speaker distance and
// mirrored signs use the same metre and second as the settled furniture.
for(const seed of [0,4,417,2592,98317]){
  const rooms=playback('overflow',seed),r=rooms[1],c=r.custom
  const queue=mechanicalCues(r)
  const built=q=>mechanism(q)()
  const call=queue.find(q=>q.kind==='lotVoice')
  const board=c.stops.find(q=>q.type==='lotNumber')
  const talk={id:r.id,kind:r.kind,x:board.x,y:board.y,z:1.55,yaw:c.sign*Math.PI/2}
  const walk={...talk,y:1.31}
  assert.equal(footSurface(r,talk),'concrete')
  assert(overflowMix(r,talk).tail>overflowMix(r,walk).tail+.129)
  assert(overflowMix(r,talk).roof>overflowMix(r,walk).roof+3)
  assert(call.at>96&&call.at<100)
  assert.equal(call.lot,c.lot)
  assert(Math.abs(call.at-96.786-Math.hypot(board.x-c.pa.x,board.y-c.pa.y,c.pa.z-1.53)/343)<1e-6)
  let last=-Infinity,distance=0
  for(const q of queue){
    finite(q.at,q.x,q.y,q.z,q.level,q.span)
    assert(q.at>=last)
    last=q.at
    if(q.kind==='caster'||q.kind==='looseChain'){
      const d=c.sign*(q.x-queue[0].x)
      assert(d>distance)
      distance=d
    }
    if(q.original){
      assert.equal(q.original.kind,q.kind)
      assert(Math.abs(q.at-q.original.at-192)<1e-6)
      assert.deepEqual(built(q),built(q.original))
    }
  }
  assert(Math.abs(distance-84)<1e-6)
  const high={x:talk.x,y:talk.y,z:9.55,w:1.23,h:.24,practical:true,energy:1.7}
  assert(roomField(talk,[{...r,emitters:[high]}]).lamp>0)
  assert.equal(roomField(talk,[{...r,emitters:[{...high,energy:0}]}]).lamp,0)
  if(seed!==2592)continue
  for(const lot of [417,523,689,720,777]){
    const q={...call,lot}
    const pcm=built(q),parts=mechanism(q)
    let cut
    do{cut=parts(.04)}while(!cut)
    assert.deepEqual(pcm,cut)
    let sum=0,peak=0
    for(const v of pcm){sum+=v*v;peak=Math.max(peak,Math.abs(v))}
    assert(Math.sqrt(sum/pcm.length)>.009&&peak<.16001)
  }
}

// Both promenade courts, rising streets, side branches, overcast
// and clear skies. The actual solver chooses the order of the cues.
{
  const kinds=new Set()
  let coverings=0
  for(let seed=0;seed<32;seed++){
    const rooms=playback('promenade',seed,{scale:seed%2,complexity:(seed%4)/3,wear:(seed%3)/2})
    const r=rooms[1],c=r.custom
    const queue=mechanicalCues(r)
    const mic={kind:r.kind,id:r.id,z:1.55,yaw:0}
    assert.equal(footSurface(r),'stone')
    assert.equal(footSurface({...r,profile:{material:'wood'}}),'oak')
    for(const court of c.courts){
      const f={...mic,x:court.x,y:court.y}
      const centre=marketMix(f,r)
      const edge=marketMix({...f,x:court.x+court.r-.696},r)
      assert(centre.roof>edge.roof)
      assert(centre.tail>=edge.tail)
      assert(roomField(f,[r]).draft>0)
    }
    for(const [i,s] of c.stops.entries()){
      assert.equal(s.mark,i*96)
      kinds.add(s.type)
      assert.equal(queue.some(p=>p.mark===s.mark),s.type!=='upperWalk')
    }
    for(const q of queue){
      finite(q.x,q.y,q.z,q.level,q.span,q.at)
      const t=q.at-q.mark
      assert(t>0&&t<7)
      if(q.kind==='directoryTone'&&q.distant){
        const src=queue.find(s=>!s.distant&&s.note===q.note&&s.mark===q.mark)
        assert(src&&q.at>src.at&&q.at<src.at+.17)
      }
      if(q.kind==='pin'&&q.tooth<=4){
        const age=.81+(t-3.13)*3.97/1.65
        assert(Math.abs(age-q.tooth)<1e-5)
      }
      if(!q.span)continue
      const elapsed=q.span*.492
      const p=movingMechanism(q,c,q.at+elapsed)
      finite(p.x,p.y,p.z)
      if(q.kind==='ride')assert(Math.abs(p.z-q.z-busMotion(t+elapsed))<1e-6)
      if(q.kind.startsWith('slats'))assert(Math.abs(p.z-.106-shuttersMotion(t+elapsed))<1e-6)
      if(q.kind.startsWith('leaf'))assert(Math.abs(Math.hypot(p.x-q.x,p.y-q.y)-landingMotion(t+elapsed))<1e-6)
      if(seed>1)continue
      const dry=mechanism(q)(),part=mechanism(q)
      let chunks
      do{chunks=part(.07)}while(!chunks)
      assert.deepEqual(dry,chunks)
      assert(dry.some(v=>Math.abs(v)>.018))
      assert(dry.every(v=>Number.isFinite(v)&&Math.abs(v)<.160001))
    }
    if(c.raised){
      const {x,y,z}=c.raised
      const f={...mic,x,y,z:z+1.55}
      const mix=marketMix(f,r)
      assert(mix.roof>f.z+.6)
      assert.equal(mix.floor,z)
      coverings++
    }
    if(seed===0){
      const f={...mic,x:c.courts[0].x,y:c.courts[0].y}
      const changes=day=>{
        const sounds=[],devices={}
        const room={...r,custom:{...c,day}}
        for(let i=0;i<30*10;i++){
          f.t=i/30
          marketRain(devices,room,f,f.t,(q,t)=>sounds.push([q,t]))
        }
        return sounds
      }
      const rain=changes(.019)
      assert(rain.length>4)
      assert.deepEqual(rain,changes(.019))
      assert.equal(changes(.43).length,0)
      for(const [p] of rain)assert(c.fixtures.some(q=>q.kind==='sky'&&q.x===p.x&&q.y===p.y&&q.z===p.z))
    }
  }
  assert(coverings>0)
  assert.deepEqual([...kinds].sort(),['directory','halfDay','landingDoors','lastBus','townClock','upperWalk'])
}
