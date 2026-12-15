import {teachingPaint} from './class-fit.js'
import {teachingAbacus} from './class-abacus.js'
import {teachingBooth} from './class-booth.js'
import {schoolHall} from './class-hall.js'
import {teachingCases} from './class-casework.js'
import {cookingRoom} from './class-cook.js'
import {teachingStage} from './class-stage.js'
import {washFront} from './class-basin.js'
import {teachingPiano} from './class-music.js'
import {teachingTables} from './class-tables.js'
import {teachingFront} from './class-front.js'
import {teachingDoors} from './class-doors.js'
import {buildFronts} from './class-frontage.js'
import {campusFittings} from './class-court.js'
import {teachingShell} from './class-shell.js'

export function buildClassrooms(section,api){
  const {campus,style}=section.custom
  const scheme=teachingPaint(section.profile,style)
  const paint=campus?{...scheme,dado:campus.dado}:scheme
  const room={...section,custom:{...section.custom,paint}}
  teachingShell(room,api)
  teachingDoors(room,api)
  const c=room.custom
  schoolHall(api,c,room.profile)
  if(c.campus){campusFittings(api,c);buildFronts(api,c)}
  for(const id of c.visit){
    const b=c.blocks[id]
    teachingFront(api,b,c)
    if(b.abacus)teachingAbacus(api,b,c)
    if(b.booth)teachingBooth(api,b,c,room.profile)
    teachingCases(api,b,c,room.profile)
    if(b.use==='cook')cookingRoom(api,b,c,room.profile)
    if(b.use==='assembly')teachingStage(api,b,c,room.profile)
    if(b.use==='wash')washFront(api,b,c,room.profile)
    if(b.piano)teachingPiano(api,b,c,room.profile)
    teachingTables(api,b,c,room.profile)
  }
}
