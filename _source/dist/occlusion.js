import {W,H,classicRooms} from './plan.js'

// The ordinary office builder encloses these plans in an opaque floor,
// ceiling and two side walls. Never infer visibility from proxy walls in
// halls, pools, raised rooms, glass interiors or an open ceiling.
const enclosed=new Set([...classicRooms,'witness','shutter','assembly','cubicles','undercroft','arcade'])
const groups=new WeakMap()
function panels(room){
  if(groups.has(room))return groups.get(room)
  const list=[]
  let west=false,east=false
  for(const a of room.walls){
    if(a.z>0||a.Z<H||a.drum)continue
    if(a.y===0&&a.Y===room.depth){
      west||=a.x<-W&&a.X===-W
      east||=a.X>W&&a.x===W
    }
    // Leave twice the corner radius inside the straight plaster skin.
    if(a.X-a.x>.05&&a.Y-a.y>.05)list.push([a.x+.024,a.y+.024,a.X-.024,a.Y-.024])
  }
  const opaque=west&&east?list:null
  groups.set(room,opaque)
  return opaque
}

// Project the inner wall rectangles onto a line across the *whole*
// office, two metres short of the far seam. Only a continuous shadow
// from wall to wall can hide another section. Keep every nearby source,
// including the reflection of a pool out to 24 m.
export function screened(room,{x,y,z}){
  if(!room||room.large||!enclosed.has(room.kind)||room.custom?.plaster||room.custom?.floorRuns)return false
  const gap=room.depth-y
  if(gap<=24.05||gap>35||Math.abs(x)>=W-.08||z<=.05||z>=H-.05)return false
  const walls=panels(room)
  if(!walls)return false
  const end=gap-2,edge=(W+.02-x)/end
  let reach=(-W-.02-x)/end
  const spans=[]
  for(const wall of walls){
    const l=wall[0]-x,r=wall[2]-x,b=Math.max(.35,wall[1]-y),f=Math.min(end,wall[3]-y)
    if(f<=b)continue
    const a=l/(l<0?b:f),v=r/(r>0?b:f)
    if(a<edge&&v>reach)spans.push([a,v])
  }
  spans.sort((a,b)=>a[0]-b[0])
  for(const [a,b] of spans){
    if(a>=reach-.00045)return false
    if(b>edge+.00045)return true
    reach=Math.max(reach,b)
  }
  return false
}
