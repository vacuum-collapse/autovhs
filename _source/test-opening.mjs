import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {sectionSpec} from './dist/cue.js'
import {lightPlan} from './dist/fittings.js'

// A live opening with its predecessor, successor and the build request
// for the room under test. Doors, signs and corridor widths depend on
// the previous room, even on a tape that starts at this entrance.
export function location(start,seed,controls={panic:0}){
  const {first,choose}=opening(new URLSearchParams({seed,start}),{})
  const story=itinerary(seed,first,choose,controls),rooms=[]
  let spec,room
  do{
    const args=sectionSpec(rooms.at(-1),first,story,seed,controls)
    const r=lightPlan(args).room
    rooms.push(r)
    if(r.id===first){spec=args;room=r}
  }while(rooms.at(-1).id<first+1)
  return {first,room,rooms,spec}
}
