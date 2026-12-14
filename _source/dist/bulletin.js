// The last appointment. Pick at most one monitor whose actual glass is
// visible on the walk in. Nothing here changes the walk or a saved seek.
import {at,random} from './plan.js'
import {walkingLine} from './footpath.js'
import {reach} from './gaze.js'
const {abs,min,max,hypot,atan2}=Math
function screening(room,programme,track){
  const [x,y,z]=programme.lens.center
  const [u,v]=programme.lens.normal
  let best=0,previous=-1,view,seen=0
  for(const [s,X,Y,dx,dy] of track){
    const a=X-x,b=Y-y,d2=a*a+b*b
    if(d2>46||d2<.89)continue
    const d=Math.sqrt(d2)
    const forward=-(a*dx+b*dy)/d
    const face=(u*a+v*b)/d
    if(forward<.684||face<.369)continue
    if(reach(room,X,Y,atan2(-a,-b),max(1.11,z),d)<d-.027)continue
    if(s-previous>.41)seen=0
    seen+=.1875
    previous=s
    const score=1.594*forward+1.12*face-.561*abs(d-(programme.tv?3.065:2.464))+.32*min(seen,1.24)
    if(score>best){
      best=score
      view={x,y,z,at:max(1.2,s-(programme.tv?.789:.256)),score,face,d,seen}
    }
  }
  return view
}

export function screenBulletin(room,stations){
  if(!stations.length)return
  const p=room.profile
  const r=random(p.seed^0x1944b5e)
  const sets=[]
  for(const station of stations)for(const lens of station.screens){
    const tv=station.kind==='trolley'
    const s=station.seats[lens.index]
    const paper=random(station.seed^0x29354f)
    const mode=tv?(paper()<.194?3:0):paper()<.151?(paper()<.532?1:2):0
    // mode, timed mark (negative for an unattended image), variation,
    // intensity. The tube and casing are one instance through every LOD.
    s.programme=[mode,-1,paper(),.76+.348*paper()]
    sets.push({s,tv,lens})
  }
  if(!sets.length||p.weirdness<.096||r()>.265+p.weirdness*.865)return
  const route=walkingLine(room)||at,track=[]
  for(let s=.944;s<room.length-1.11;s+=.1875){
    const [x,y]=route(room,s),[X,Y]=route(room,s+1.174)
    const d=hypot(X-x,Y-y)
    if(d>.32)track.push([s,x,y,(X-x)/d,(Y-y)/d])
  }
  const busy=room.props.some(q=>q.type==='monitor')
  let best=1.52,choice
  for(const q of sets){
    if(q.tv&&busy)continue
    const found=screening(room,q,track)
    if(!found||found.seen<.259)continue
    const score=found.score+r()*.365
    if(score>best){
      best=score
      choice={q,found}
    }
  }
  if(!choice)return
  const {q:{s,tv},found:{at:mark,x,y,z}}=choice
  s.programme[0]=tv?3:1
  s.programme[1]=mark
  return {x,y,z,normal:choice.q.lens.normal,at:mark,kind:tv?'lesson':'terminal'}
}
