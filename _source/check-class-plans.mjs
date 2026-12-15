// The same floor supports the moving camera, manual looks and quick seeks.
// Scan every straight and bend including the allowed path offset.
import assert from 'node:assert/strict'
import {plan,at,random} from './dist/plan.js'
import {walkingLine} from './dist/footpath.js'
import {localPoint} from './dist/class-catalogue.js'
import {classTimes} from './dist/class-story.js'
import {schoolPart} from './dist/class-chalk.js'
import {teachingPaint} from './dist/class-fit.js'
const n=+(process.argv[2]||256),r=random(73808391)
const key=({x,y,X,Y})=>[x,y,X,Y].join('/')
const cuts=new Set(),words=new Set(),paragraphs=new Set(),actions=new Set()
const numbers=[0,0,0],stats={loops:0,cross:0,backtrack:0,desks:0,inverted:0,chairs:0,min:Infinity,max:0,glances:0,passes:0,booths:0,lessonAnswers:0,windows:0,stock:0}
const disjoint=(a,b)=>a.x>=b.X||a.X<=b.x||a.y>=b.Y||a.Y<=b.y
const blocked=(walls,p)=>walls.some(w=>w.x<p.x&&w.X>p.x&&w.y<p.y&&w.Y>p.y&&w.z<p.z&&w.Z>p.z)
const wings=new Set(),visits=new Set(),seating=new Set(),yardTypes=new Set(),openings=new Set()
let over=0,aside=0,street=0,ordinary=0,ambient=0
let hits=0,stops=0,chambers=0,tightest=Infinity,count=0
for(let test=0;test<n;test++){
  const seed=Math.floor(r()*4294967296),id=test%2?13:Math.floor(13+r()*139)
  const controls=test%7===1?{density:1,weirdness:1,wear:1,complexity:1,disorder:1,cleanliness:0,lighting:0}:
    test%7===2?{density:0,weirdness:0,complexity:0,wear:0,cleanliness:1,lighting:1}:{}
  controls.drift=test%5===1?0:1
  const args={id,seed,entry:Math.round((r()-.5)*1880000)/1e5,choose:'classrooms',controls}
  const a=plan(args),c=a.custom,b=c.blocks,v=c.visit
  const label=JSON.stringify(args)
  const points=c.points
  if(test%43===0){
    assert.deepEqual(c,plan(args).custom)
    // An override to glazing wear, rubbish, flooring or lighting cannot
    // change the floor plan, send a pupil elsewhere or move the clock.
    const changed={...args.controls,age:1,wear:1-a.profile.wear,clutter:0,
      rubble:0,cleanliness:1-a.profile.cleanliness,lighting:1,material:'wood',hue:'plum',colour:1}
    const contrast=plan({...args,controls:changed}).custom
    assert.deepEqual(c.points,contrast.points)
    assert.deepEqual(c.doors,contrast.doors)
    assert.deepEqual(c.stops,contrast.stops)
    assert.deepEqual(c.glances,contrast.glances)
    const neutral=teachingPaint({colour:0},c.style)
    const recoloured=teachingPaint(changed,c.style)
    assert.deepEqual(neutral.desk,recoloured.desk)
    for(const k of ['wall','band','door','trim'])assert.notDeepEqual(neutral[k],recoloured[k])
  }
  if(c.campus){
    const {mode,fronts}=c.campus
    wings.add(mode)
    assert(c.intro>.45&&c.intro<c.stops[0].s-2)
    openings.add(Math.round(c.intro))
    for(const id of v)seating.add(b[id].arrangement)
    assert(a.width>=11&&a.width<=20.1&&a.depth<=52.8)
    for(const f of fronts){
      assert(f.w>.896&&Math.abs(f.x)<=a.width&&f.y>0&&f.y<a.depth)
      assert(Math.hypot(f.nx,f.ny)===1)
      if(f.type==='lights')street++
      if(!a.profile.density)assert(f.type==='lights'||f.type==='vent')
    }
    if(c.background){
      const q=c.background
      assert(q.trigger>0&&q.trigger<a.length&&Number.isFinite(q.x+q.y+q.z))
      ambient++
    }
    for(const k of b)if(k.court){
      const q=k.court
      assert(k.use==='court'&&!v.includes(k.id))
      assert.equal((k.enter+2)%4,k.leave)
      assert(q.top>2.3&&q.gap>1.06&&q.radius>q.gap+.21)
      assert(q.lo<-q.radius-.53&&q.hi>q.radius+.53&&q.L>5.1)
      const plate={x:q.x+.088*q.nx,y:q.y+.088*q.ny,z:1.66}
      assert(!blocked(a.walls,plate))
      assert(blocked(a.walls,{...plate,z:q.top+.013}))
      const crossing=c.points.slice(1).some(([x,y],i)=>{
        const [X,Y]=c.points[i]
        return Math.max(x,X)>k.x+.41&&Math.min(x,X)<k.X-.41&&
          Math.max(y,Y)>k.y+.41&&Math.min(y,Y)<k.Y-.41
      })
      assert.equal(crossing,!k.sideYard)
      if(k.sideYard)aside++
      else over++
      yardTypes.add(q.exhibit)
      visits.add([mode,k.row,k.col,k.enter].join('/'))
    }
  }else ordinary++
  const ex=c.exercise
  const first=schoolPart(ex),answer=schoolPart(ex,true)
  assert.ok(first.length===7&&answer.length===7&&first.at(-1)===9&&answer[0]===9)
  assert.ok([...first,...answer].every(n=>Number.isInteger(n)&&n>=0&&n<=9))
  assert.equal(ex.result,ex.operator==='+'?ex.a+ex.b:ex.a*ex.b)
  if(ex.last!==-1&&a.profile.weirdness>.618){
    assert.equal(b[ex.last].number,ex.result)
    stats.lessonAnswers++
  }
  for(const panel of c.panels){
    if(panel.window){
      const w=panel.window
      const center=localPoint(panel,.5*(w.lo+w.hi),-.088,.5*(w.z+w.Z))
      assert.ok(!blocked(a.walls,center),label+' blocked observation window')
      assert.ok(blocked(a.walls,{...center,z:w.z-.05}))
      stats.windows++
    }
    if(panel.transom)assert.ok(!blocked(a.walls,localPoint(panel,0,-.088,2.4)))
  }
  for(const g of c.glances){
    assert.ok(g.s>1.8&&g.s<a.length-2.37)
    assert.ok(Number.isFinite(g.s+g.atX+g.atY+g.z))
    stats.passes+=g.detail?1:0
    assert.ok(!c.stops.some(q=>Math.abs(g.s-q.s)<2.78))
  }
  for(const cell of c.debris){
    assert.ok(cell.polygon.length===4&&cell.height>0)
    assert.ok(cell.amount>=0&&cell.amount<=1&&cell.damage>=0&&cell.damage<=1)
    if(cell.z>.1)assert.ok(cell.stocks.length===1&&cell.stocks[0]==='pens'&&cell.z===.724)
    stats.stock++
  }
  assert.equal(a.kind,'classrooms')
  assert.ok(c.walkMargin>.28&&c.walkMargin<.573)
  assert.equal(v.length,new Set(v).size)
  assert.ok(v.length>=2&&v.length<=4)
  assert.equal(b.filter(q=>q.use!=='closed'&&!q.court).length,v.length)
  numbers[v.length-2]++
  assert.ok(a.exit<=6&&a.exit>=-6)
  assert.deepEqual(points.at(-1).slice(0,2),[a.exit,a.depth])
  const h=c.halls.reduce((sum,h)=>sum+h.width*(h.hi-h.lo),0)
  const w=b.reduce((sum,k)=>sum+(k.X-k.x)*(k.Y-k.y),0)
  assert.ok(Math.abs((h+w)-2*a.width*a.depth)<.006,label+' split area')
  const visited=new Set([0])
  for(const id of visited)for(const edge of c.nodes[id].links){
    const l=c.links[edge]
    visited.add(id===l.a?l.b:l.a)
  }
  assert.equal(visited.size,c.nodes.length)
  for(const l of c.links)assert.ok(l.length>0&&l.passed>=0)
  assert.ok(c.links.length>c.nodes.length)
  assert.equal(c.doors.filter(d=>d.open).length,v.length*2)
  for(const d of c.doors)if(d.open)assert.ok(d.width>1.7)
  const pattern=v.map(id=>b[id].use).join('/')
  words.add(pattern)
  cuts.add(b.map(key).sort().join(';'))
  paragraphs.add(c.stops.map(q=>q.type).join('/'))
  stats.cross+=c.choices>0;stats.loops+=c.loops.length
  stats.backtrack+=a.path.some((q,i)=>i&&q.y<a.path[i-1].y-.13)
  stats.min=Math.min(stats.min,a.length)
  stats.max=Math.max(stats.max,a.length)
  stats.glances+=c.glances.length
  for(const id of v){
    const block=b[id]
    assert.ok(block.enter!==block.leave)
    assert.ok(![block.enter,block.leave].includes(block.front))
    assert.ok([block.clock,block.board,block.register].every(p=>Number.isFinite(p.x+p.y+p.z)))
    if(block.abacus){
      const a=block.abacus
      assert.ok(a.value===a.index+1&&a.value>0&&a.value<=100)
      assert.ok(Math.abs(Math.hypot(a.x-a.x0,a.y-a.y0)-a.travel)<.00014)
    }
    if(block.booth)stats.booths++
    const footprints=[...block.cases,...block.furniture,...(block.booth?[block.booth]:[])].map(q=>q.area)
    for(const [index,box] of footprints.entries()){
      assert.ok(box.x>block.x+.174&&box.y>block.y+.174&&box.X<block.X-.174&&box.Y<block.Y-.174)
      assert.ok(footprints.slice(index+1).every(q=>disjoint(q,box)),label+' support overlap')
    }
    if(args.controls.density===0)assert.equal(block.furniture.length,0)
    for(const obj of block.furniture){
      if(obj.kitSide)assert.ok(obj.kind==='desk'&&(!obj.upside||obj.hand!==obj.kitSide))
      stats.desks+=obj.kind==='desk';stats.chairs+=obj.kind==='chair';stats.inverted+=obj.upside?1:0
      const {x,y,X,Y}=obj.area
      assert.ok(x>=block.x+.394&&X<=block.X-.394&&y>=block.y+.394&&Y<=block.Y-.394)
      for(const q of block.furniture)if(q!==obj)
        assert.ok(x>q.area.X||y>q.area.Y||X<q.area.x||Y<q.area.y)
    }
  }
  chambers+=v.length
  assert.ok(c.stops.length>=v.length)
  let last=0
  for(const [j,q] of c.stops.entries()){
    assert.equal(q.stage,j)
    actions.add(q.type)
    assert.ok(q.s>last+1.6&&q.s<a.length-1.6,label+' stop gap '+JSON.stringify(c.stops))
    const [x,y]=at(a,q.s)
    assert.ok(Math.abs(x-q.x)+Math.abs(y-q.y)<.00014)
    assert.ok(classTimes[q.type]&&Number.isFinite(q.z+q.zoom+q.atX+q.atY))
    const block=b[q.block]
    if(q.type!=='classNumber'){
      assert.ok(q.s>=block.first&&q.s<=block.last)
      assert.equal(block.cue,j)
      assert.equal(block.primary,q.type)
      assert.ok(x>block.x&&x<block.X&&y>block.y&&y<block.Y)
    }
    last=q.s;stops++
  }
  const exact=walkingLine(a,c.stops.map(q=>q.s))
  const obstacles=a.walls.filter(q=>q.z<1.95&&q.Z>.06).concat(...v.map(id=>[...b[id].furniture,...b[id].cases,...(b[id].booth?[b[id].booth]:[])].map(k=>k.area)))
  for(let s=.021;s<a.length;s+=.126){
    const [x,y]=(exact||at)(a,s)
    for(const q of obstacles){
      if(x<q.x-.694||x>q.X+.694||y<q.y-.694||y>q.Y+.694)continue
      const d=Math.hypot(Math.max(q.x-x,x-q.X,0),Math.max(q.y-y,y-q.Y,0))
      if(d<.431){hits++;if(hits<3)console.log(label,{s,x,y,d,q})}
      tightest=Math.min(tightest,d)
    }
    count++
  }
}
assert.equal(hits,0)
if(n>=180){
  assert.equal(wings.size,8)
  assert.equal(yardTypes.size,5)
  assert.equal(seating.size,5)
  assert(over>n*.34&&aside>1&&street>n&&ambient>n*.17&&ordinary>n*.08)
  assert(openings.size>8&&visits.size>10)
  assert.ok(stats.loops>.12*n&&stats.cross>.21*n&&stats.backtrack>.18*n)
  assert.ok(cuts.size>.96*n&&words.size>38&&paragraphs.size>40)
  assert.equal(actions.size,Object.keys(classTimes).length)
  assert.ok(numbers.every(x=>x>n*.09))
  assert.ok(stats.booths>5&&stats.passes>12&&stats.lessonAnswers>9&&stats.windows>9&&stats.stock>24)
}
console.log({over,aside,street,ordinary,ambient,wings:[...wings],seating:[...seating],yardTypes:[...yardTypes]})
console.log({plans:n,cutPatterns:cuts.size,roomOrders:words.size,eventOrders:paragraphs.size,
  lengths:numbers,actions:actions.size,chambers,stops,count,tightest,...stats})
