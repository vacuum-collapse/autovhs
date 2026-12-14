import {workshop,libraryPalette} from './library-craft.js'
import {stacksDesk,stacksService} from './stacks-service.js'
import {libraryDesk,libraryReturn} from './library-fittings.js'
import {readingField} from './stacks-light.js'
import {stacksShell} from './stacks-shell.js'
import {stacksBuilding} from './stacks-buildings.js'
import {stacksRecords} from './stacks-records.js'
import {stacksCases} from './stacks-cases.js'

export function buildStacks(room,api){
  const g=workshop(room,api,readingField(room),libraryPalette(room))
  stacksShell(g)
  stacksBuilding(g)
  stacksService(g)
  libraryReturn(g)
  for(const a of g.c.seats){
    libraryDesk(g,a.x,a.y,a.z,a.kind)
    stacksDesk(g.frame(a.x,a.y,a.z,0),a.kind)
  }
  stacksRecords(g)
  stacksCases(g)
}
