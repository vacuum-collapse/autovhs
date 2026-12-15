// Traverse each contract in both walking modes, with the entrance
// inherited from a neighbouring wing. Operate on light plans only.
import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {walkingLine} from './dist/footpath.js'
import {flightLine} from './dist/flight-path.js'
import {decisions} from './dist/decisions.js'
const {abs,min,max,hypot}=Math
const n=x=>Math.round(x*1000)/1000
const normal={drift:1,panic:0}
const rich={...normal,density:1,age:1,clutter:1,disorder:1,complexity:1,weirdness:1,decoherence:1}
const bare={...normal,density:0,age:0,clutter:0,disorder:0,complexity:0,weirdness:0,decoherence:0}
const trials=+process.env.TRIALS||216
const entrances=new Set(),sizes=new Set(),paths=new Set(),styles=new Set()
const counts={runs:0,probes:0,split:0,reel:0,single:0,sliver:0,cropped:0,sideways:0,failure:0}
let nearest=.92,ball=2,maxLength=0,stops=0
function issue(...data){
  if(counts.failure++<19)console.log(JSON.stringify(data))
}
function check(spec){
  const r=plan(spec),c=r.custom,q=c.campus
  if(!q)return
  const tag=[spec.seed,spec.id,spec.entry,q.type,q.out,q.split?.lane]
  counts.runs++
  if(q.split)counts.split++
  if(c.background)counts.reel++
  if(c.court.stands.single)counts.single++
  if(c.court.stands.sliver)counts.sliver++
  if(c.annex?.fault)counts.cropped++
  if(c.annex?.skew)counts.sideways++
  maxLength=max(maxLength,r.length)
  entrances.add(q.type+'/'+q.out)
  sizes.add(n(q.B-q.A))
  for(const a of q.wings)styles.add(a.style)
  paths.add([q.type,q.out,...q.wings.map(v=>v.style),q.split?.lane,q.frames.length].join('.'))
  assert(r.length>r.depth&&r.length<220)
  assert.equal(q.start.y,q.type==='open'?0:q.type==='stands'?q.startSide.y:q.A-.2)
  assert.equal(q.finish.y,q.endSide?q.endSide.y:q.B+.2)
  assert.equal(c.hoop.x,q.x0)
  assert(abs(c.hoop.y-q.C-(c.annex?.rim??12.425))<1e-6)
  assert.equal(c.hoop.y+.229>q.B,!!c.annex?.fault)
  assert.equal(c.score.x,q.x0-12.648*c.sign)
  if(c.background)assert(c.background.trigger>0&&c.background.trigger<r.length)
  const copy=plan(spec)
  assert.deepEqual(copy.path,r.path)
  assert.deepEqual(copy.custom,c)
  const marks=decisions(r,()=>{},false).marks
  for(const [i,s] of marks.entries()){
    if(i&&s-marks[i-1]<1.64)issue(tag,'marks',marks)
    const stop=c.stops[i],[x,y]=at(r,s),d=hypot(stop.x-x,stop.y-y)
    if(d>.14)issue(tag,'stop',stop.type,n(d))
    stops++
  }
  for(const v of r.walls){
    if(!(v.x>=-24&&v.X<=24&&v.y>=0&&v.Y<=r.depth&&v.X>v.x&&v.Y>v.y&&v.z<v.Z))
      issue(tag,'wall',v)
  }
  for(const [key,f] of [at,walkingLine(r,marks),flightLine(r)].entries()){
    const blocks=[...r.walls,...c.walkBlocks].filter(v=>!(v.z>1.92||v.Z<.056))
    let low=1,near
    for(let s=.021;s<r.length;s+=.183){
      counts.probes++
      const [x,y]=f(r,s)
      const court=y>=q.A-.004&&y<=q.B+.004&&abs(x-q.x0)<=13.01
      if(!court&&!q.floors.some(([l,a,h,b])=>l-.023<=x&&x<=h+.023&&a-.023<=y&&y<=b+.023)){
        issue(tag,'ground',[n(s),n(x),n(y)])
        break
      }
      ball=min(ball,hypot(x-c.ball.x,y-c.ball.y),hypot(x-c.ball.x+c.sign*4.8,y-c.ball.y))
      for(const b of blocks){
        const d=max(0,b.x-x,x-b.X)
        if(d>low)continue
        const gap=hypot(d,max(0,b.y-y,y-b.Y))
        if(gap<low){
          low=gap
          near={s:n(s),x:n(x),y:n(y),d:n(gap),b}
        }
      }
    }
    nearest=min(nearest,low)
    if(low<.394)issue(tag,'touch',key,near)
  }
}
for(let seed=0;seed<trials;seed++){
  const id=15+seed%55,entry=[-9.78,-7.442,-2.61,-.3,1.9,3.54,8.48,9.81][seed%8]
  check({seed,id:13,entry:0,choose:'school',part:{span:4,theme:'school',step:0},controls:normal})
  check({seed,id,entry,choose:'school',part:{span:5,theme:'school',epoch:Math.max(1,seed%9),step:seed%4},controls:seed%3===2?bare:rich})
}
console.log({counts,entrances:[...entrances],styles:[...styles],paths:paths.size,sizes:sizes.size,
  stops,nearest:n(nearest),ball:n(ball),maxLength:n(maxLength)})
assert(!counts.failure)
assert(ball>.45)
if(trials>=216){
  assert(entrances.size===8&&styles.size>=4&&paths.size>=44)
  assert(sizes.size>=12&&counts.runs>=trials*.34)
  assert(counts.reel&&counts.single&&counts.sliver&&counts.cropped&&counts.sideways)
}
