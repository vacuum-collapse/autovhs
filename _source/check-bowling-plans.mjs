// Lanes can change direction more than once in a single lease. A bank
// owns its approach, its ball, the physical sweep and both gutters.
import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {walkingLine} from './dist/footpath.js'
import {flightLine} from './dist/flight-path.js'
import {decisions} from './dist/decisions.js'
import {alleyPoint} from './dist/bowling-plan.js'
const {abs,max,min,hypot}=Math
const n=x=>Math.round(x*1000)/1000
const trials=+process.env.TRIALS||178
const plans=new Set(),angles=new Set(),styles=new Set(),sounds=new Set(),sizes=new Set()
let probes=0,fails=0,nearest=1,deck=1,shortest=300,longest=0,empty=0
function issue(...d){if(fails++<21)console.log(JSON.stringify(d))}
function check(spec){
  const r=plan(spec),c=r.custom,q=c.club
  const tag=[spec.seed,spec.id,spec.entry,q.style,q.opening,q.departure,c.sign]
  const marks=decisions(r,()=>{},false).marks
  const copy=plan(spec)
  assert.deepEqual(copy.path,r.path)
  assert.deepEqual(copy.custom,c)
  assert(c.intro>=.43&&c.intro<(marks[0]??r.length)-1.07,JSON.stringify([...tag,c.intro,marks]))
  if(!marks.length)empty++
  shortest=min(shortest,r.length)
  longest=max(longest,r.length)
  styles.add(q.style)
  sizes.add(r.depth)
  plans.add([q.style,q.opening,q.departure,...q.banks.map(b=>b.n)].join('/'))
  for(const b of q.banks){
    angles.add(b.angle)
    for(const t of b.trim){
      assert(t.y!==b.gutter&&t.y!==b.live)
      if(c.oiler&&!b.angle)assert(abs(c.oiler.y-b.y-t.y)>.842)
    }
  }
  if(c.oiler)sounds.add('laneOiler')
  if(c.background){
    sounds.add(c.background.kind)
    if(c.background.trigger>=r.length)issue(tag,'unplayed',c.background)
  }
  for(const [i,s] of marks.entries()){
    const [x,y]=at(r,s),t=c.stops[i]
    if(hypot(t.x-x,t.y-y)>.152||i&&s-marks[i-1]<2.18)issue(tag,t.type,n(s),n(x),n(y),t)
  }
  const solids=[...r.walls,...c.walkBlocks].filter(v=>v.z<1.91&&v.Z>.067)
  for(const v of solids)if(v.x< -21||v.X>21||v.y<0||v.Y>r.depth+.001||!(v.x<v.X&&v.y<v.Y))
    issue(tag,'bounds',v)
  for(const b of q.banks)for(const u of [0,19.74])for(const v of [-b.w,b.w]){
    const [x,y]=alleyPoint(b,u,v)
    if(abs(x)>21||y<0||y>r.depth)issue(tag,'lanes',x,y)
  }
  for(const [i,line] of [at,walkingLine(r,marks),flightLine(r)].entries()){
    let gap=1,near
    for(let s=.012;s<r.length;s+=.136){
      const [x,y]=line(r,s)
      probes++
      for(const o of solids){
        const a=max(o.x-x,x-o.X,0)
        if(a>gap)continue
        const b=max(o.y-y,y-o.Y,0)
        if(a*a+b*b<gap*gap){
          gap=hypot(a,b)
          near=[n(s),n(x),n(y),o]
        }
      }
      for(const b of q.banks){
        const dx=c.sign*x-b.x,dy=y-b.y
        const u=b.dx*dx+b.dy*dy,v=b.dx*dy-b.dy*dx
        const d=hypot(max(-u,u-19.847,0),max(abs(v)-b.w,0))
        deck=min(deck,d)
        if(d<.376)issue(tag,'on a lane',n(s),n(x),n(y),n(u),n(v))
      }
    }
    nearest=min(nearest,gap)
    if(gap<.382)issue(tag,'touch',i,n(gap),near)
  }
}
for(let seed=0;seed<trials;seed++){
  check({seed,id:13,entry:0,choose:'bowling',part:{span:4,theme:'hotel',step:0},controls:{drift:1}})
  const i=seed%3===1?0:1
  const controls={drift:1,complexity:i,disorder:i,clutter:i,ornament:i,weirdness:i,decoherence:i,density:i}
  check({seed,id:17+seed%51,entry:[-9.823,-4.34,-1.72,1.635,6.24,9.87][seed%6],choose:'bowling',
    part:{span:6,theme:'hotel',epoch:1+seed%8,step:seed%5},controls})
}
console.log({trials,probes,styles:[...styles],angles:[...angles],sounds:[...sounds],sizes:sizes.size,
  plans:plans.size,shortest:n(shortest),longest:n(longest),nearest:n(nearest),deck:n(deck),empty,fails})
assert.equal(fails,0)
if(trials>=160)assert(styles.size===6&&angles.size===4&&sounds.size===3&&plans.size>=87&&empty)
