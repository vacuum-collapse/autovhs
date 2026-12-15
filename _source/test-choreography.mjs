// Use the complete sequence for tests which assert that each particular
// prop was approached and operated. The normal player deals optional scenes.
import {walker as camera} from './dist/walker.js'
export function walker(seed,send,first,shuffle,zoom){
  return camera(seed,send,first,shuffle,zoom,'full')
}
