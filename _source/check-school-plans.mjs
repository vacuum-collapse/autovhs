// Check the signed locker graph, the sightline back to the ball and
// both operator lines without constructing the render meshes.
import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {walkingLine} from './dist/footpath.js'
import {flightLine} from './dist/flight-path.js'
import {decisions} from './dist/decisions.js'
const {abs,min,max,hypot}=Math
const n=x=>Math.round(x*1000)/1000
const wide={drift:1,panic:0,age:1,wear:1,density:1,ornament:1,clutter:1,disorder:1,complexity:1,cleanliness:0,weirdness:1,rubble:1}
const bare={drift:1,age:0,wear:0,density:0,ornament:0,clutter:0,disorder:0,complexity:0,cleanliness:1,weirdness:0,rubble:0}
const regular={drift:1}
const counts={runs:0,campus:0,inlet:0,outlet:0,extra:0,twist:0,original:0,steps:0,cells:0,cuts:0,flyer:0,large:0,locker:0,case:0,bars:0,box:0,spring:0,mats:0,net:0,divide:0,awards:0,panes:0,closed:0,piers:0,probes:0}
const layouts=new Set(),ends=new Set(),types=new Set(),plans=new Set(),routes=new Set()
const gaps=[9,9,9]
const additions={centre:0,end:0,booths:0,shutters:0,small:0,long:0,clipped:0,sideways:0,aisle:0}
const sizes=new Set()
let fail=0,ray=10,ballGap=10
function check(seed,id,entry,controls){
  const room=plan({id,seed,entry,choose:'school',part:{span:5,step:0},controls})
  const c=room.custom,q=c.crossing
  if(c.campus){counts.campus++;return}
  routes.add(c.court.route)
  if(!q){counts.original++;return}
  counts.runs++
  const end=c.annex,v=q.inlet
  if(end){
    sizes.add(n(end.extension)+'/'+n(end.width))
    additions[['','small','long','clipped'][end.type]]++
    if(end.skew)additions.sideways++
    if(end.aisle)additions.aisle++
    assert.equal(c.hoop.x,c.sign*end.rim)
    assert.equal(c.hoop.y,29)
    assert.equal(c.hoop.z,2.86)
    assert(abs(c.hoop.x)<end.x&&end.a<c.hoop.y&&end.b>c.hoop.y)
    assert.equal(abs(c.hoop.x)+.229>end.x,end.fault)
    assert(end.width>11&&end.width<19)
    assert(c.homeWalls.some(([x,y,z,X,Y,Z])=>x<=c.sign*end.x&&X>=c.sign*end.x&&y<29&&Y>29&&z===0&&Z>8))
  }
  if(v?.frontage){
    additions[v.frontage]++
    const {threshold:a}=v
    const shifts=v.counters.filter(q=>q.shutter)
    additions.booths+=v.counters.length
    if(shifts.length){
      assert.equal(c.background.kind,'cableBrake')
      assert.equal(shifts.length,1)
      assert(c.background.trigger>=0&&c.background.trigger<room.length)
      additions.shutters++
    }
    assert(room.path.some(p=>hypot(a.x-p.x,a.y-p.y)<.79)||
      room.path.some((p,i)=>{
        if(!i)return false
        const u=room.path[i-1]
        if(a.nx)return (u.x-a.x)*(p.x-a.x)<=0&&max(abs(u.y-a.y),abs(p.y-a.y))<1.07
        return (u.y-a.y)*(p.y-a.y)<=0&&max(abs(u.x-a.x),abs(p.x-a.x))<1.07
      }),'unreached entrance '+seed)
    assert(v.counters.every(w=>q.blocks.includes(w.block)))
  }
  layouts.add(q.layout)
  types.add(q.subtype||'clear')
  plans.add([q.layout,c.sign,c.court.route,q.subtype,q.lead.toFixed(2),n(q.through?.y||0)].join('/'))
  ends.add(n(q.lead))
  if(q.panes){
    assert.equal(q.turn,c.turn)
    if(!q.panes.length)counts.closed++
    let prev=-12
    for(const a of q.panes){
      assert(a.left>prev+.573&&a.right>a.left+.534&&a.right<c.turn-1.48)
      assert(a.bottom>.96&&a.top>2.12&&a.top<2.39)
      prev=a.right
      counts.panes++
    }
    counts.piers+=max(0,q.panes.length-1)
  }
  if(q.inlet){
    counts.inlet++
    counts.extra+=q.inlet.extras
    counts.steps+=q.inlet.steps
  }
  if(q.outlet){
    counts.outlet++
    if(q.outlet.twist)counts.twist++
  }
  for(const [j,a] of q.projects.entries()){
    if(counts[a.type]!=null)counts[a.type]++
    const b=q.blocks[a.block]
    assert(b&&b.X>b.x&&b.Y>b.y)
    assert(abs(.5*(b.x+b.X)-a.x-.5*a.depth*a.nx)<.001)
    assert(abs(.5*(b.y+b.Y)-a.y-.5*a.depth*a.ny)<.001)
    for(let i=0;i<j;i++){
      const d=q.blocks[q.projects[i].block]
      assert(b.x>d.X||d.x>b.X||b.y>d.Y||d.y>b.Y)
    }
  }
  if(q.away){
    counts.awards++
    assert(q.cabinet)
    assert(q.projects.some(a=>a.type==='case'&&a.vacant))
    const b=q.projects.find(a=>a.type==='box'&&a.award)
    assert(b)
    assert(abs(q.away.x-b.x-.502*b.nx)<.00001)
    assert(abs(q.away.y-b.y-.502*b.ny)<.00001)
    assert(abs(q.away.base-(.042+.185*(3+(b.seed>>>3)%3)+.147))<.00001)
    assert.equal(c.stops.at(-1).type,'awayCup')
    assert(hypot(q.away.x-c.stops.at(-1).x,q.away.y-c.stops.at(-1).y)>1.21)
  }
  const last=c.stops.find(a=>a.type==='echoBell')
  const ball=c.stops.find(a=>a.type==='gym')
  assert.equal(last.atY,c.ball.y)
  assert.equal(ball.atY,c.ball.y)
  assert.equal(last.atX,c.ball.x-4.8*c.sign)
  for(const o of q.screens){
    counts[o.kind]++
    const u=(o.x-last.x)/(last.atX-last.x)
    if(u<0||u>1)continue
    const y=last.y+u*(last.atY-last.y)
    if(o.kind==='net'){
      ray=min(ray,abs(o.Y-y)-.116)
      assert(ray>.191)
    }else{
      for(const [a,b] of o.leaves){
        ray=min(ray,max(a-y,y-b)-.147)
        assert(ray>.191)
      }
    }
  }
  for(const v of [q.inlet,q.outlet])if(v){
    counts.cells+=v.cells.length
    counts.cuts+=v.doors.length
    for(const d of v.doors)for(const e of v.doors){
      if(d!==e&&abs(d.x-e.x)<.009)
        assert(abs(d.y-e.y)>e.half+d.half+.09,JSON.stringify([seed,id,d,e]))
    }
    for(const x of v.walls)assert(x.X>x.x&&x.Y>x.y&&x.Z>x.z,JSON.stringify([seed,id,x]))
  }
  const dec=decisions(room,()=>{},false)
  for(const [i,s] of dec.marks.entries()){
    if(i)assert(s-dec.marks[i-1]>1.61)
    const v=c.stops[i],[x,y]=at(room,s)
    assert(hypot(v.x-x,v.y-y)<.11,JSON.stringify([seed,id,v,x,y,s]))
  }
  const parts=[...room.walls,...q.blocks].filter(b=>!(b.z>=1.88||b.Z<=.05))
  const slow=walkingLine(room,dec.marks),run=flightLine(room)
  assert(slow&&run)
  for(let s=.021;s<room.length;s+=.202){
    for(const [i,fn] of [at,slow,run].entries()){
      counts.probes++
      const [x,y]=fn(room,s)
      if(y>26.4&&y<33.36){
        // Either position can be occupied when a chase suppresses the
        // cue. Keep a shoulder clear of both end points.
        ballGap=min(ballGap,hypot(x-ball.atX,y-ball.atY),hypot(x-last.atX,y-last.atY))
        if(ballGap<.441)throw new Error(JSON.stringify([seed,id,i,x,y,ball,last]))
      }
      if(q.through&&abs(x-q.through.x)<.115&&y>16&&y<42)
        assert(abs(y-q.through.y)<q.through.g-.283,JSON.stringify([seed,id,i,x,y,q.through]))
      for(const b of parts){
        const dx=max(0,b.x-x,x-b.X),dy=max(0,b.y-y,y-b.Y)
        if(dx>=gaps[i]||dy>=gaps[i])continue
        const d=hypot(dx,dy)
        gaps[i]=min(gaps[i],d)
        if(d<.398){
          console.log('contact',seed,id,n(entry),i,n(s),n(x),n(y),n(d),b)
          fail++
          if(fail>5)throw new Error('contacts')
        }
      }
    }
  }
}
for(const seed of [0,2592,13,31])assert(!plan({id:13,seed,choose:'school'}).custom.crossing)
const original=plan({id:13,seed:2592,choose:'school',entry:0,part:{span:4,step:0}})
assert(!original.custom.crossing)
assert(abs(original.length-91.238)<.002)
const total=+process.env.TRIALS||128
for(let s=0;s<total;s++){
  check(s,13,0,regular)
  check(s,16+s%11,[-9.44,-7.42,-3.03,-1,0,1.35,3.54,8.84,9.78][s%9],s%3===2?bare:wide)
}
console.log({counts,additions,sizes:sizes.size,layouts:layouts.size,ends:ends.size,plans:plans.size,routes:[...routes].sort(),types:[...types],
  gaps:gaps.map(n),ballGap:n(ballGap),ray:n(ray),fail})
assert.equal(fail,0)
if(total>=128){
  assert(sizes.size>=17&&Object.values(additions).every(Boolean))
  assert(routes.size===7&&types.size===6)
  assert(layouts.size>=24&&ends.size>=74)
  assert(counts.inlet>=total&&counts.outlet>=total*.61)
  assert(counts.extra>total*.62&&counts.awards>total*.14)
  assert(counts.panes>total&&counts.piers>total*.44&&counts.closed)
  assert(counts.net>total*.3&&counts.divide>total*.18)
  assert(counts.mats>total*.32&&counts.spring>total*.06)
}

