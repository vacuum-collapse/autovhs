import {ticksPerSecond} from './transport.js'
import {lightPlan} from './fittings.js'

// A five-section window moves forward in both playback and fast cue.
// Its first section starts immediately behind the opening, when possible.
export function joinSection(spec,prev){
  return {...spec,entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}
}
export function sectionSpec(prev,first,next,seed,controls){
  const id=prev?prev.id+1:Math.max(0,first-1)
  return joinSection({compact:true,trace:true,id,seed,choose:next(id),part:next.part(id),controls},prev)
}

export function cuePosition(seconds,first,walk,requestRoom){
  const rooms=[],requests=[]
  let frame
  function fill(){
    const id=frame?.id??first
    while(rooms.length&&rooms[0].id<id-2){rooms.shift();requests.shift()}
    while(!rooms.length||rooms.at(-1).id<id+2){
      const prev=rooms.at(-1),spec=requestRoom(prev)
      const {room}=lightPlan(spec)
      room.phaseY=prev?(prev.phaseY+prev.depth)%12000:0
      rooms.push(room)
      requests.push({spec,room})
    }
  }
  fill()
  // Keep the DOM responsive during longer seeks. The duration of each
  // slice is deliberately independent of the simulation clock.
  const chunks=typeof setTimeout==='function'&&typeof performance!=='undefined'
  return ()=>{
    const until=chunks?performance.now()+12:Infinity
    let steps=0
    do{
      const id=frame?.id??first
      frame=walk.advance(1/ticksPerSecond,rooms)
      if(id!==frame.id)fill()
      if(frame.t+.0001>=seconds)return {done:true,frame,window:requests}
    }while(!chunks||++steps%96||performance.now()<until)
    return {done:false,t:frame.t}
  }
}
