import {promenadeHeight} from './promenade.js'
import {cinemaHeight} from './cinema.js'
import {apartmentHeight} from './enfilade-level.js'
import {sortingHeight} from './sorting.js'
import {poolHeight} from './pool.js'
import {mallHeight} from './mall.js'
import {libraryHeight} from './library.js'
import {rampHeight} from './ramp.js'
import {climb} from './stairs.js'

// The sound source and the operator can be on different landings.
export function ground(room,x,y,s){
  switch(room.kind){
    case 'promenade':return promenadeHeight(room,x,y,s)
    case 'salon':
    case 'enfilade':return apartmentHeight(room,s)
    case 'cinema':return cinemaHeight(room,x,y)
    case 'mall':return mallHeight(room,x,y,s)
    case 'library':return libraryHeight(room,x,y,s)
    case 'sorting':return sortingHeight(room,x,y)
    case 'stairs':return climb(room,x,y)
    case 'pool':return poolHeight(room,x,y)
    case 'ramp':return rampHeight(room,x,y)
    default:return 0
  }
}
