// These regression walks are specifically checking the closest framing
// of every subject and the timing of the corresponding motor sounds.
// Default-field and locked-lens walks are covered by check-zoom.mjs.
import {walker} from './test-choreography.mjs'
export function fullLens(seed,send,id=0,shuffle=false){
  return walker(seed,send,id,shuffle,1)
}
