// Narrow-phase validator for flight corridors. Clip each opaque mesh triangle
// to standing height. Measure the shortest XY distance to its actual polygon.
import {itinerary} from './dist/itinerary.js'
import {opening} from './dist/opening.js'
import {sectionSpec} from './dist/cue.js'
import {readControls} from './dist/profile.js'
import {lightPlan} from './dist/fittings.js'
import {walker} from './dist/walker.js'
import {build} from './dist/build.js'
import {at} from './dist/plan.js'
import {ticksPerSecond} from './dist/transport.js'
const {abs,min,max,hypot,floor}=Math
const n=x=>Math.round(x*1000)/1000
const rich='density=1&weirdness=1&complexity=1&age=1&wear=1&rubble=1&disorder=1&clutter=1&cleanliness=0'
const poor='density=0&weirdness=0&complexity=0&age=0&wear=0&rubble=0&disorder=0&clutter=0&cleanliness=1'
function clip(poly,z,up){
  const next=[]
  let [u,v,w]=poly.at(-1),inside=up?w>=z:w<=z
  for(const [x,y,h] of poly){
    const keep=up?h>=z:h<=z
    if(keep!==inside){
      const t=(z-w)/(h-w)
      next.push([u+(x-u)*t,v+(y-v)*t,z])
    }
    if(keep)next.push([x,y,h])
    inside=keep;u=x;v=y;w=h
  }
  return next
}
function near2(x,y,p){
  let [a,b]=p.at(-1),lo=Infinity,hi=-Infinity,m=Infinity
  for(const q of p){
    const u=q[0]-a,v=q[1]-b,dx=x-a,dy=y-b
    const cross=dx*v-dy*u
    lo=min(lo,cross);hi=max(hi,cross)
    const t=max(0,min(1,(dx*u+dy*v)/(u*u+v*v||1)))
    m=min(m,(dx-u*t)**2+(dy-v*t)**2)
    a=q[0];b=q[1]
  }
  return lo>=-1e-8&&hi>1e-7||hi<=1e-8&&lo< -1e-7?0:m
}
function obstacles(room,z=.088,Z=1.896){
  const {v,i,opaque}=room,cell=new Map()
  const xyz=j=>[v[j],v[j+1],v[j+2]]
  for(let n=0;n<opaque;n+=3){
    const a=12*i[n],b=12*i[n+1],c=12*i[n+2],kind=v[a+6]
    if(kind===15)continue
    const low=min(v[a+2],v[b+2],v[c+2]),high=max(v[a+2],v[b+2],v[c+2])
    if(low>Z||high<z)continue
    let poly=[xyz(a),xyz(b),xyz(c)]
    if(low<z)poly=clip(poly,z,true)
    if(high>Z)poly=clip(poly,Z,false)
    if(!poly.length)continue
    const xs=poly.map(q=>q[0]),ys=poly.map(q=>q[1])
    const x=min(...xs),X=max(...xs),y=min(...ys),Y=max(...ys)
    const tri={p:poly,x,X,y,Y,m:kind}
    for(let j=floor(x-.85);j<=X+.85;j++)for(let k=floor(y-.85);k<=Y+.85;k++){
      const id=k*512+j
      if(!cell.has(id))cell.set(id,[])
      cell.get(id).push(tri)
    }
  }
  return (x,y,limit=.85)=>{
    let gap=limit,closest
    for(const a of cell.get(floor(y)*512+floor(x))||[]){
      if(a.X+gap<x||a.x-gap>x||a.Y+gap<y||a.y-gap>y)continue
      const d=Math.sqrt(near2(x,y,a.p))
      if(d<gap){gap=d;closest=a}
    }
    return {gap,closest}
  }
}
import {walkingLine} from './dist/footpath.js'
import {flightLine} from './dist/flight-path.js'
import {decisions} from './dist/decisions.js'
import assert from 'node:assert/strict'
import {rays} from './mesh-rays.mjs'
let frames=0,probes=0,smallest=.85,largest=0,walks=0,stops=0,awards=0,flights=0
let missing=0,missed=0
const assemblies=new Set(),routes=new Set(),errors=[]
function check(seed,r){
  const u=new URLSearchParams('drift=1&zoom=1&start=school&seed='+seed+'&'+r)
  if(!u.has('panic'))u.set('panic','0')
  const {first,choose}=opening(u,{}),p=readControls(u)
  const tag=seed+' '+(r===rich?'crowded':r===poor?'bare':p.panic?'flight':'auto')
  const next=itinerary(+seed,first,choose,p)
  const arg=prev=>sectionSpec(prev,first,next,+seed,p)
  const p0=lightPlan(arg(null)).room,spec=first?arg(p0):arg(null)
  const room=lightPlan(spec).room
  const mesh=build({...spec,exportMesh:true,trace:false,compact:false})
  const scan=obstacles(mesh),marks=decisions(room,()=>{},false).marks
  const c=room.custom,q=c.crossing,ray=rays(mesh)
  const {openLockers,...court}=mesh.custom.court
  assert.deepEqual(c,{...mesh.custom,court},tag+' headless walk diverges from mesh')
  assert(mesh.v.length/12<236000,tag+' vertex budget')
  largest=max(largest,mesh.v.length/12)
  assemblies.add(q?.subtype||'-');routes.add(c.court.route)
  const head=[walkingLine(room,marks)||at,flightLine(room)]
  const specs=[]
  for(const [index,fn] of head.entries()){
    let minD=.85,data
    for(let s=.021;s<room.length;s+=.126){
      probes++
      const [x,y]=fn(room,s)
      const {gap,closest}=scan(x,y,minD)
      if(gap<minD){
        minD=gap
        data={seed,index,s:n(s),x:n(x),y:n(y),d:n(gap),m:closest.m,points:closest.p.map(q=>q.map(n))}
      }
    }
    specs.push(n(minD));smallest=min(smallest,minD)
    if(minD<.311){console.log('CONTACT',data);errors.push(data)}
  }
  // Distinguish a visual collision from a shuttered look through glass.
  // Glazing uses the alpha pass. No other material should be in front of
  // a held subject, a basketball or the vacant place in the award case.
  let medal=0,knots=0
  for(let i=0;i<mesh.v.length;i+=12){
    if(mesh.v[i+6]===136&&mesh.v[i+8]<-1)medal++
    if(mesh.v[i+6]===139&&mesh.v[i+8]>=0)knots++
    if(mesh.v[i+6]===64){
      const nets=Boolean(q?.screens.some(a=>a.kind==='net'))
      assert.equal(mesh.v[i+8]>>22,Number(nets))
      assert.equal(mesh.v[i+8]>>21&1,Number(c.court.echoes))
    }
  }
  assert.equal(!!q?.away,medal>100)
  assert.equal(!!q?.screens.length,knots>0)
  const after=lightPlan(arg(room)).room
  const rooms=first?[p0,room,after]:[room,after]
  let now=0
  const log=[],op=walker(seed,(key,data)=>{if(key==='route')log.push({...data,t:now})},first)
  const held=new Set()
  let done=false,front=false,seen=false,live=0
  let body=.85
  for(let i=0;i<ticksPerSecond*274;i++){
    now=i/ticksPerSecond
    const f=op.advance(1/ticksPerSecond,rooms)
    if(f.id!==first){done=true;break}
    frames++
    const {x,y,z,zoom,pitch,yaw,t}=f
    assert([x,y,z,pitch,yaw,zoom].every(Number.isFinite))
    if(i%4===0){
      probes++
      const m=scan(x,y,body)
      if(m.gap<body){body=m.gap;if(body<.30)errors.push([seed,n(t),n(x),n(y),n(body),m.closest.m])}
    }
    if(f.action==='glimpse'&&q?.cabinet&&y<11.36&&i%7===0){
      const {atX,atY,z:H}=q.cabinet
      const line=ray([x,y,z],[atX,atY,H])
      if(!line||line.t>.96){
        const dx=atX-x,dy=atY-y
        const score=(Math.sin(yaw)*dx+Math.cos(yaw)*dy)/(hypot(dx,dy)||1)
        if(score>.843)front=true
      }
    }
    if(f.panic>.7)live++
    if(!['gym','echoBell','awayCup','schoolBell'].includes(f.action)||f.speed>.172||held.has(f.action))continue
    const mark=log.find(a=>a.kind===f.action)
    if(!mark)continue
    const age=t-mark.t
    let to
    if(f.action==='awayCup'&&f.encounter>384+1.11)to=[q.away.x,q.away.y,q.away.z]
    if(f.action==='echoBell'&&age>1.3)to=[c.ball.x-c.sign*4.8,c.ball.y,.126]
    if(f.action==='gym'&&f.encounter>1.616){
      const v=max(0,min(1,(f.encounter-.52)/3.2))
      to=[c.ball.x-4.8*c.sign*v*(2-v),c.ball.y,.125]
    }
    if(f.action==='schoolBell'&&age>.72)to=[c.bell.x,c.bell.y,c.bell.z]
    if(!to)continue
    const dx=to[0]-x,dy=to[1]-y,dz=to[2]-z
    const score=((Math.sin(yaw)*dx+Math.cos(yaw)*dy)*Math.cos(pitch)+Math.sin(pitch)*dz)/(hypot(dx,dy,dz)||1)
    if(score<.89)continue
    const hit=ray([x,y,z],to)
    const ok=!hit||hit.t>.925||hit.m===66&&f.action==='gym'||hit.m===419&&f.action==='schoolBell'||hit.m===136&&f.action==='awayCup'
    if(!ok){if(i%29===0)console.log('ray',seed,f.action,hit,n(t));continue}
    held.add(f.action);stops++
    if(f.action==='awayCup'){seen=true;awards++}
  }
  assert(done,tag+' traversal')
  assert.equal(!!live,!!p.panic,tag+' panic mode')
  if(live)flights++
  const expected=c.damp?['schoolBell']:['schoolBell','gym','echoBell']
  if(q?.away&&!c.damp)expected.push('awayCup')
  const missedTargets=expected.filter(key=>!held.has(key))
  if(!live&&missedTargets.length){console.log('missed',tag,missedTargets);missed+=missedTargets.length}
  if(!live&&seen&&!front){console.log('case',tag,'without a glance');missing++}
  smallest=min(smallest,body)
  walks++
  if(process.env.VERBOSE)console.log(tag,q?.subtype||'-',mesh.v.length/12,n(room.length),specs.join('/'),n(body),held.size,front,seen)
}
for(const seed of String(process.env.SEEDS||"0,1,2,7,8,9,13,17,28,31,45,48,55,59,101,2592").split(',').map(Number)){
  check(seed,process.env.PROFILE==='high'?rich:process.env.PROFILE==='bare'?poor:process.env.PROFILE==='flight'?'panic=1&runAt=4':'')
}
console.log({errors:errors.length,smallest:n(smallest),largest,walks,stops,awards,probes,frames,flights,assemblies:[...assemblies],routes:[...routes],missed,missing})
assert.equal(errors.length,0,JSON.stringify(errors.slice(0,4)))
assert.equal(missed,0)

