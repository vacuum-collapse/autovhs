import assert from 'node:assert/strict'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {plan} from './dist/plan.js'
import {readControls} from './dist/profile.js'
import {silverPlan,throughCamera} from './dist/silver.js'

const {abs,min,max,hypot}=Math
const n=Number(process.env.PLANS)||600
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
const sub=(a,b)=>a.map((v,i)=>v-b[i])
const unit=a=>a.map(v=>v/hypot(...a))
const near=(x,y)=>assert(abs(x-y)<1e-8,'projection '+x+' v '+y)
const at=(point,dy)=>[point[0],point[1]+dy,point[2]]
const axisPoint=(point,[nx,ny],u,d,z)=>[point[0]-ny*u+nx*d,point[1]+nx*u+ny*d,point[2]+z]
const targets={},turns=new Set()
let shots=0,raised=0,silver=0,tubes=0,matched=0,pairs=0,centered=0
function project(p,eye,view){
  const k=sub(p,eye),w=dot(k,view.forward)
  return [dot(k,view.right)/w,dot(k,view.up)/w]
}
function camera(room,q,mark,mirror,drift,zoom){
  const eye=[mark.x+drift*mirror.normal[1],mark.y+room.offset-drift*mirror.normal[0],
    q.z+(mark.type==='flatTV'?1.461:1.591)]
  const forward=unit(sub(at(mirror.point,room.offset),eye)),[a,b,c]=forward
  const right=unit([b,-a,0]),up=unit([-a*c,-b*c,a*a+b*b])
  return {id:room.id,eye,forward,right,up,lx:1.18*zoom,ly:1.573*zoom}
}

for(let i=0;i<n;i++){
  const seed=2400+i
  const controls=readControls(new URLSearchParams(i%11===5?'weirdness=1&density=1&material=wood':''))
  const url=opening(new URLSearchParams({seed,start:'enfilade'}),{})
  const next=itinerary(seed,url.first,url.choose,controls)
  const spec=id=>({id,seed,choose:next(id),part:next.part(id),controls})
  const prev=plan(spec(url.first-1))
  const room=plan({...spec(url.first),entry:prev.exit,last:prev.kind})
  const c=room.custom,A=c.apartment
  const options=c.mirrors.filter(m=>m.borrow)
  const s=c.stops.find(s=>s.recall!=null)
  assert.equal(!!options.length,!!s)
  assert(options.length<=1)
  if(!s)continue
  const mirror=options[0],alt=mirror.borrow
  const q=A.rooms[s.room],source=A.rooms[s.recall]
  assert.equal(source.id,alt.source)
  assert(q!==source&&!source.annex)
  assert(q.events.some(e=>e.kind===s.type&&e.slot===s.slot))
  if(source.z!==q.z)raised++
  if(s.type==='flatTV'){
    assert.equal(q.tv.slot,s.slot)
    assert.equal(alt.after,s.slot*120+1.528)
    tubes++
  }else{
    assert.equal(s.type,'flatSilver')
    assert(!!q.mantel&&q.print?.slot==null&&alt.after==null)
    silver++
  }
  targets[alt.kind]=(targets[alt.kind]||0)+1
  const [a,b]=mirror.normal,[u,v]=alt.normal
  turns.add([a*u+b*v,a*v-b*u].join(','))
  for(const t of [-1,1])for(const w of [-1,1]){
    const [x,y,z]=axisPoint(alt.point,alt.normal,t*mirror.width*.5,0,w*mirror.height*.5)
    assert(min(x-source.x0,source.x1-x,y-source.y0,source.y1-y,z-source.z,source.h+source.z-z)>.048)
  }
  room.offset=(i%2?.472:-.393)*i
  for(const drift of [-.176,0,.128])for(const zoom of [1,2.4]){
    const shot=camera(room,q,s,mirror,drift,zoom)
    const single=[{...room,custom:{mirrors:[mirror]}}]
    if(alt.after!=null)assert(!silverPlan(single,shot,alt.after-.071)?.other)
    const full=silverPlan([room],shot,s.slot*120+2.41)
    if(full?.other)matched++
    if(!drift&&full?.other)centered++
    const cut=silverPlan(single,shot,s.slot*120+2.41)
    assert(cut?.other,'failed to acquire '+seed)
    assert(cut.pane[3]===(s.type==='flatTV'?3.25:4.25))
    const {other}=cut
    const base=at(mirror.point,room.offset),remote=at(alt.point,room.offset)
    const uniforms=[]
    const gather=(key,...values)=>uniforms.push(...values.flat())
    throughCamera({uniform2f:gather,uniform3f:gather,uniform4fv:gather},{},other)
    assert.equal(uniforms.length,18)
    assert(uniforms.every(Number.isFinite))
    const eye=other.eye,d=dot(sub(eye,remote),[u,v,0])
    near(eye[0]-2*d*u,cut.eyeX)
    near(eye[1]-2*d*v,cut.eyeY)
    for(const z of [-.52,.343])for(const t of [-.29,.19]){
      const normalRay=project(axisPoint(base,[a,b],t,-2.14,z),shot.eye,shot)
      const remoteRay=project(axisPoint(remote,[u,v],t,-2.14,z),eye,other)
      near(normalRay[0],remoteRay[0]);near(normalRay[1],remoteRay[1])
      pairs++
    }
    const p=sub(remote,[cut.eyeX,cut.eyeY,eye[2]])
    for(let i=0;i<cut.planes.length;i+=6){
      const k=cut.planes.slice(i,i+3)
      assert(dot(k,p)>0)
      for(let j=0;j<3;j++)near(abs(k[j]),cut.planes[i+j+3])
    }
    shots++
  }
}
assert(turns.size===4&&tubes>0&&silver>0&&raised>0)
console.log({plans:n,shots,matched,centered,pairs,raised,tubes,silver,targets,turns:[...turns]})
assert(matched>=shots*.89)

