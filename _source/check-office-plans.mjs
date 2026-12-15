// Sweep both the empty floor plan and real visits after leasing,
// including the operator's two actual lines through the occupied bays.
import assert from 'node:assert/strict'
import {at,plan,random,roundPath,classicRooms} from './dist/plan.js'
import {roomProfile,classicProfile} from './dist/profile.js'
import {leaseSpaces,jointKey} from './dist/lease.js'
import {leaseDistances} from './dist/lease-fit.js'
import {officePlate} from './dist/office-plan.js'
import {turnedPassage} from './dist/office-return.js'
import {lightPlan} from './dist/fittings.js'
import {reach} from './dist/gaze.js'
import {decisions} from './dist/decisions.js'
import {walkingLine} from './dist/footpath.js'
import {flightLine,routeBuffers} from './dist/flight-path.js'
import {recordsPlan} from './dist/records.js'
import {placeDebris} from './dist/debris.js'
import {lotModel} from './dist/lot-kit.js'
import {lotBasis} from './dist/lot-basis.js'
import {walker} from './dist/walker.js'
import {location} from './test-opening.mjs'

const {abs,min,max,hypot}=Math
const deep=process.argv.includes('--deep'),n=deep?500:64
const counts={},routes={},schemes={},gaps={},examples=new Map()
const models=new Set()
const silent=()=>{}
const bump=(name,n=1)=>counts[name]=(counts[name]||0)+n
const gap=(x,y,q)=>max(0,q.x-x,x-q.X)**2+max(0,q.y-y,y-q.Y)**2
const overlap=(a,b)=>a.x<b.X&&a.X>b.x&&a.y<b.Y&&a.Y>b.y
function nearest(x,y,walls){
  let g=100
  for(const q of walls)if(q.z<1.53&&q.Z>.06)g=min(g,gap(x,y,q))
  return Math.sqrt(g)
}
function clearance(name,d,limit,tag){
  gaps[name]=min(gaps[name]??99,d)
  if(!(d>limit))assert.fail([tag,name,d,limit].join(' '))
}

// Test the actual moving sections of all three warped recesses in
// local coordinates, including the back of the door and the far tees.
function inspectReturn(room,q,tag){
  const {at,thick,a,b,sill,h,vertical,recess:{side,depth,roll}}=q
  let vertices=0
  turnedPassage(room,{tube:silent,letter:silent,light:()=>[1,1,1],
    vert(p,n,m,u,v,l){
      const d=side*((vertical?p[0]:p[1])-at),w=vertical?p[1]:p[0],z=p[2]
      assert(min(w-a,b-w,z-sill,h-z,d+thick*.5,depth-d)>=-.00001,tag)
      assert(abs(hypot(...n)-1)<1e-6&&Number.isFinite(m+u+v+hypot(...l)),tag)
      return vertices++
    },
    quad(a,b,c,d){assert(a>=0&&d===vertices-1&&b===a+1&&c===b+1)}
  },q)
  assert(vertices>=1100)
  bump(roll)
}

function furniture(room,tag){
  const boxes=recordsPlan(room).map(q=>({...q.area,height:q.h,type:'shelf'}))
  const loose=[]
  bump('shelves',boxes.length)
  const report=placeDebris(room,stack=>{
    for(const q of stack){
      assert(!boxes.some(b=>overlap(q,b)),tag+' stock')
      assert(!room.walls.some(b=>b.z<q.Z&&b.Z>q.z&&overlap(q,b)),tag+' debris')
      if(q.Z>.08)loose.push({...q,type:'debris'})
      bump('loose')
    }
  },o=>{
    const b={...o.box,height:1.55,type:'station'}
    assert(!boxes.some(q=>overlap(q,b)),tag+' station')
    for(const p of room.props)if(p.upside)assert(gap(p.x,p.y,b)>1)
    for(const q of o.screens)for(const [x,y,z] of q.points)assert(gap(x,y,b)<1e-6&&z>0&&z<1.55)
    for(const {item,axes,origin} of o.seats)if(!models.has(item.id)){
      models.add(item.id)
      const {vertices:v}=lotModel(item,0)
      for(let j=0;j<v.length;j+=12){
        const [x,y,z]=lotBasis.plus(origin,lotBasis.rotate(axes,[v[j],v[j+1],v[j+2]]))
        assert(z>=-.0015&&z<1.55&&gap(x,y,b)<1e-6,tag+' '+item.id)
        bump('vertices')
      }
    }
    boxes.push(b)
    bump('stations')
  })
  for(const b of boxes)assert(!room.walls.some(q=>q.z<b.height&&q.Z>.006&&overlap(q,b)),tag+' fitted over wall')
  assert(report.furnishings<=230)
  return boxes.concat(loose)
}

const widths={chair:.42,desk:.953,cart:.571,monitor:.582,files:.65,
  copier:.91,fan:.41,lockers:.843,boxes:.83,dolly:.716,sideboard:.99,door:1.04}
function body(room,boxes,x,y,tag,running){
  clearance('wall',nearest(x,y,room.walls),running?.326:.43,tag)
  for(const b of boxes){
    if(x<b.x-1||x>b.X+1||y<b.y-1||y>b.Y+1)continue
    clearance(b.type,Math.sqrt(gap(x,y,b)),running?.294:.344,tag)
  }
  const c=room.cable
  if(c?.stand)clearance('tripod',hypot(x-c.X,y-c.Y),running?.686:.771,tag)
  for(const p of room.props){
    const d=hypot(x-p.x,y-p.y)
    if(p.upside)clearance('hanging',d,running?1.09:1.19,tag)
    else clearance('stock',d-(p.radius??widths[p.type]??.736),running?.294:.334,tag)
  }
}

for(const [number,choose] of classicRooms.entries()){
  const kinds=new Set(),shapes=new Set()
  let tested=false
  for(let k=0;k<n;k++){
    const seed=Math.imul(k+7,0x84ba2d)>>>0,id=13+k%9,entry=(k%25-12)*.88
    const controls={density:k%6?1:0,complexity:k%5*.25,weirdness:k%3/2,
      decoherence:k%4===2?1:undefined,drift:1,clutter:1,disorder:k%2}
    const part={theme:k%4===2?'dispatch':'office',epoch:k%3,step:k%4,span:4}
    const spec={choose,seed,id,entry,controls,part}
    const profile=roomProfile(seed,id,choose,part,controls)
    const r=random(profile.seed^Math.imul(number+1,0x71fc1159))
    const plate=officePlate(choose,entry,profile,r)
    const {cells,nx,ny,route,marks,scheme,edges,depth,exit}=plate
    const tag=[choose,seed,id,entry,scheme].join(' ')
    const {walls,joinery}=leaseSpaces(plate,r)
    const found=new Set([route[0]])
    for(const c of found)for(const q of edges)if(q.open&&(q.a===c||q.b===c)){
      found.add(q.a);found.add(q.b)
    }
    assert.equal(found.size,nx*ny,tag+' disconnection')
    for(const q of edges){
      const d=nearest(q.x,q.y,walls)
      if(q.open){
        clearance('opening',d,.579,tag)
        bump('openings')
      }else assert(d<.001&&!q.walked,tag+' missing wall')
    }
    for(const q of joinery){
      if(q.recess)inspectReturn({profile},q,tag)
      if(!profile.weirdness)assert(!q.recess&&q.type!=='leaf')
    }
    if(joinery.some(q=>q.type==='leaf'))bump('repeated')
    assert(marks[0].x===entry&&marks[0].y===0&&marks.at(-1).x===exit&&marks.at(-1).y===depth)
    assert(abs(exit)<=6.38&&abs(depth/1.2-Math.round(depth/1.2))<1e-6)
    const passage={...roundPath(marks.map(p=>[p.x,p.y,p.radius])),entry,exit,depth}
    for(let s=.021;s<passage.length;s+=.144){
      const [x,y]=at(passage,s)
      clearance('centre',nearest(x,y,walls),.548,tag)
      bump('survey')
    }
    if(route.length>new Set(route).size)bump('revisits')
    const retreat=route.some((a,i)=>i>1&&route[i-2]===a)
    if(retreat)bump('retreats')
    if(route.some((a,i)=>i&&route[i-1]-a===nx))bump('back')
    // Count mirror images as the same shape. A different material,
    // a shifted wall or another door on the same aisle does not count.
    let first
    const steps=route.slice(1).map((a,i)=>{
      const b=route[i],q=plate.joints.get(jointKey(a,b))
      assert(q?.open&&q.walked,tag)
      if(abs(a-b)===nx)return a>b?'N':'S'
      first??=a-b
      return first===a-b?'R':'L'
    })
    shapes.add(steps.join(''))
    kinds.add(scheme)
    schemes[scheme]=(schemes[scheme]||0)+1
    bump('plates')
    const room=lightPlan(spec).room
    if(!room.lease?.scheme){bump('inherited');continue}
    if(retreat)assert(!room.branch,tag+' second retreat')
    assert.deepEqual(room.lease.route,route,tag)
    assert.deepEqual(room.lease.joinery,joinery)
    assert.equal(!!room.ceiling,choose==='narrow')
    if(!tested&&controls.density){
      assert.deepEqual(lightPlan(spec).room,room)
      const detail=leaseDistances(room)
      for(let s=.51;s<room.length;s+=.74){
        const [x,y]=at(room,s)
        assert.equal(detail(x,y,x,y),0,tag+' fittings')
      }
      const withControls=extra=>plan({...spec,controls:{...controls,...extra}})
      const bare=withControls({density:0,material:'wood',hue:'plum',ornament:0})
      assert.deepEqual(bare.lease.grid,room.lease.grid)
      assert(!bare.props.length&&!bare.cable&&!furniture(bare,tag).length)
      const classic=withControls(classicProfile)
      assert(!classic.lease?.scheme&&!classic.props.length&&!classic.cable)
      assert(!withControls({layout:'original'}).lease)
      const old=withControls({layout:'linked'})
      assert(old.lease&&!old.lease.scheme)
      tested=true
    }
    if(!examples.has(scheme))examples.set(scheme,spec)
    for(const q of joinery)if(q.recess||q.type==='leaf'){
      const key=q.recess?.roll||q.type
      if(!examples.has(key))examples.set(key,spec)
    }
    if(room.branch)bump('branches')
    if(room.roomOdd){
      assert(!room.inversion&&!room.branch&&!room.lease.shutter&&!room.ceiling)
      const {x,y,s}=room.roomOdd,[a,b]=at(room,s-3.46)
      assert(reach(room,a,b,Math.atan2(x-a,y-b),1.43)>=hypot(x-a,y-b)-.024)
      bump('knocks')
    }
    if(room.cable?.stand)bump('tripods')
    for(const l of room.lights){
      assert(!room.walls.some(b=>b.Z>2.66&&l.x>b.x-.646&&l.x<b.X+.646&&l.y>b.y-.352&&l.y<b.Y+.352),tag)
      assert(!l.fixed||l.energy>0,tag)
      bump('fittings')
    }
    for(const l of room.emitters){
      assert(Number.isFinite(l.x+l.y+l.z+l.energy)&&l.energy>0,tag)
      if(l.practical)assert(!room.walls.some(w=>w.z<l.z&&w.Z>l.z&&gap(l.x,l.y,w)<.094**2),tag)
    }
    const live=room.lights.filter(q=>q.energy)
    for(let s=.38;s<room.length;s+=.71){
      const [x,y]=at(room,s)
      const d=min(...live.map(l=>hypot(l.x-x,l.y-y)))
      assert(d<5.55,tag+' power at '+s+' '+d)
    }
    const boxes=k<Math.ceil(.26*n)?furniture(room,tag):[]
    const marksOnWalk=decisions(room,silent,false).marks
    for(const path of [walkingLine(room,marksOnWalk),flightLine(room)]){
      for(let s=.021;s<room.length;s+=.126){
        const [x,y]=path(room,s)
        body(room,boxes,x,y,tag,false)
        bump('samples')
      }
    }
  }
  routes[choose]=shapes.size
  assert(kinds.size>=3&&shapes.size>n*.54&&tested,choose)
}
console.log({counts,routes,schemes,gaps})
assert.equal(Object.keys(schemes).length,8)
assert(counts.back>counts.plates*.19&&counts.revisits>counts.plates*.12)
assert(counts.retreats<counts.plates*.32)
for(const name of ['side','over','pinch','repeated','branches','tripods','stations','shelves','loose','knocks','inherited'])
  assert(counts[name]>0,name)

// Follow a real join from each entrance, with and without a run.
for(const [index,kind] of classicRooms.entries())for(let trial=0;trial<(deep?3:1);trial++){
  const start=index*7+trial*67
  let seed=start
  const controls={density:1,drift:1,disorder:1,clutter:1}
  while(seed<start+24&&!location(kind,seed,controls).room.lease?.scheme)seed++
  assert(seed<start+24,kind)
  for(const panic of [0,1]){
    const {first,room,rooms}=location(kind,seed,{...controls,panic,runAt:panic?0:undefined})
    assert.equal(room.entry,rooms[0].exit)
    assert.equal(room.exit,rooms[2].entry)
    const tag=[kind,seed,panic].join(' '),boxes=furniture(room,tag)
    const walk=walker(seed,silent,first)
    let f,last
    for(let i=0;i<241*72;i++){
      f=walk.advance(1/72,rooms)
      if(f.id!==first)break
      body(room,boxes,f.x,f.y,tag,true)
      assert([f.x,f.y,f.z,f.yaw,f.pitch,f.zoom].every(Number.isFinite))
      if(last)assert(hypot(f.x-last.x,f.y-last.y)<.173)
      for(const q of room.walls)if(q.z>1.53&&gap(f.x,f.y,q)===0)assert(f.z<q.z-.088,tag+' lintel')
      const c=room.ceiling
      if(c&&f.y>=c.y&&f.y<=c.Y&&f.x>=c.x&&f.x<=c.X)assert(f.z<c.z-.102)
      if(f.speed>2.5)bump('running')
      bump('frames');last=f
    }
    assert.equal(f.id,first+1,tag+' crossing')
  }
}
console.log({frames:counts.frames,running:counts.running,gaps})
assert(counts.running>0)
if(process.argv.includes('--mesh')){
  const {build}=await import('./dist/build.js')
  let peak=0
  for(const spec of new Set(examples.values())){
    const room=build(spec)
    const n=room.v.length/12
    peak=max(peak,n)
    assert(room.v.every(Number.isFinite)&&room.i.every(i=>i<n))
    for(let i=3;i<room.v.length;i+=12)assert(hypot(room.v[i],room.v[i+1],room.v[i+2])>.01)
    assert.equal(room.banks.length,n*4)
    assert.equal(routeBuffers(room).length,2)
  }
  console.log({peak,examples:[...examples.keys()]})
  assert(peak<362000)
}
