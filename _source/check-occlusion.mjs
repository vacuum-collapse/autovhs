// node check-occlusion.mjs [seedCount=8]
// Projected wall intervals use angular slopes. Test those decisions
// independently by clipping individual line segments in world space.
import assert from 'node:assert/strict'
import {H,W,plan,at,classicRooms} from './dist/plan.js'
import {screened} from './dist/occlusion.js'
import {exposureWindow} from './dist/exposure.js'

const wall=(x,y,X,Y,z=0,Z=H)=>({x,y,X,Y,z,Z})
function slab(...parts){
  return {id:2,kind:'offices',width:W,offset:0,depth:30,
    walls:[wall(-W-.3,0,-W,30),wall(W,0,W+.3,30),...parts]}
}
const shot={id:2,x:0,y:.5,z:1.55,yaw:.03,pitch:.01,roll:-.02,zoom:1}
const solid=slab(wall(-W,4,W,4.2))
assert(screened(solid,shot))
assert(!screened(slab(wall(-W,4,0,4.2),wall(.0001,4,W,4.2)),shot))
assert(!screened(slab(wall(-W,4,W,4.2,.03,H)),shot))
assert(!screened(slab(wall(-W,4,W,4.2,0,H-.1)),shot))
assert(!screened(slab({...wall(-W,4,W,4.2),drum:true}),shot))
assert(!screened({...solid,walls:solid.walls.slice(1)},shot))
assert(!screened({...solid,kind:'pool'},shot))
assert(!screened({...solid,custom:{plaster:true}},shot))
assert(!screened({...solid,large:true},shot))
assert(!screened(solid,{...shot,y:6.1}))
assert(!screened(solid,{...shot,z:H+.1}))
assert(!screened(solid,{...shot,x:W}))
const look=exposureWindow(shot,640,480,[solid])
assert(look.covered&&!look.inShot({...solid,id:3,offset:30}))
assert(look.inShot(solid))

const hits=(w,x,y,X,Y)=>{
  const left=w.x+.013,right=w.X-.013,bottom=w.y+.013,top=w.Y-.013
  if(left>=right||bottom>=top||w.z>0||w.Z<H||w.drum)return false
  let near=Math.max(.001,(bottom-y)/(Y-y)),far=Math.min(1,(top-y)/(Y-y))
  if(near>=far)return false
  if(Math.abs(x-X)<1e-10)return x>left&&x<right
  const p=(left-x)/(X-x),q=(right-x)/(X-x)
  return Math.max(near,Math.min(p,q))<Math.min(far,Math.max(p,q))
}
let inspected=0,hidden=0,rays=0
const families=[...classicRooms,'witness','shutter','assembly','cubicles','undercroft','arcade']
for(let seed=1;seed<=+(process.argv[2]||8);seed++)for(const choose of families){
  const settings=seed%3===0?{complexity:1,layout:'linked',material:'wood'}:
    seed%3===1?{classic:true,cleanliness:1,density:0}:{complexity:0,material:'tile',layout:'legacy'}
  const room=plan({id:13,seed,choose,entry:((seed%5)-2)*1.2,controls:settings})
  for(let s=.48;s<Math.min(room.length,48);s+=1.141){
    const [u,y]=at(room,s)
    if(room.depth-y>35||room.depth-y<24)continue
    for(const x of [u,u+.193,u-.227]){
      inspected++
      if(!screened(room,{x,y,z:1.6}))continue
      hidden++
      const test=(X,Y)=>{
        rays++
        assert(room.walls.some(b=>hits(b,x,y,X,Y)),[seed,choose,x,y,X,Y])
      }
      for(let i=0;i<=96;i++)test(-W+2*W*i/96,room.depth-2)
      // Also probe the edges that a coarse grid might miss.
      for(const b of room.walls)if(b.y-y>.1&&b.y<room.depth-2){
        for(const target of [b.x,b.X]){
          const X=x+(target-x)*(room.depth-2-y)/(b.y-y)
          if(X>-W&&X<W)test(X,room.depth-2)
        }
      }
    }
  }
}
assert(hidden>0&&rays>=97*hidden)
console.log({inspected,hidden,rays})
