import {random,roundPath} from './plan.js'
import {campusArrival} from './class-yard.js'
import {schoolGraph} from './class-graph.js'
import {assignClassrooms} from './class-catalogue.js'
import {assignSites,preparation} from './class-sites.js'
import {classStory} from './class-story.js'

export function planClassrooms(ctx){
  const key=ctx.profile.seed
  const c=schoolGraph(ctx,random(key))
  assignClassrooms(c,ctx,random(key^0x24b438cd))
  preparation(c,ctx)
  for(let i=1;i<c.points.length-1;i++)ctx.node(...c.points[i])
  assignSites(c,ctx.profile)
  const route=roundPath(c.points)
  classStory(c,ctx,route,random(key^0x50854ad1))
  if(c.campus)campusArrival(c,ctx,route)
  return {exit:c.exit,door:2.43,custom:c}
}
