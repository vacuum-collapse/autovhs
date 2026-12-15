// Physical and story checks for the clerk's register. Run from repository
// root with node --expose-gc check-salon-registre.mjs.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {plan,at} from './dist/plan.js'
import {build} from './dist/build.js'
import {folioArc} from './dist/salon-registre.js'
import {printUV} from './dist/printing.js'
import {compress,halfBits} from './dist/payload.js'
import {lightPlan} from './dist/fittings.js'
import {opening} from './dist/opening.js'
import {readControls} from './dist/profile.js'
import {itinerary} from './dist/itinerary.js'
import {cuePosition,sectionSpec} from './dist/cue.js'
import {walker} from './test-choreography.mjs'

const {min,max,abs,hypot,sin,cos}=Math
const proof=readFileSync('dist/print-registre.webp')
assert.equal(proof.subarray(8,12).toString(),'WEBP')
assert(proof.length<500000)
const keys=['cadastre','requisition','depot','volume','lettre','fiche','plume','tampon','depotBound','depotTable',...Array.from({length:6},(_,i)=>'depot'+i)]
const panes=keys.map(key=>[...printUV(key,0,0),...printUV(key,1,1)])
for(const [i,[x,y,X,Y]] of panes.entries()){
  assert(x>0&&y>0&&x<X&&y<Y&&X<1&&Y<1)
  for(const [a,b,A,B] of panes.slice(0,i)){
    assert(x>A||a>X||y>B||b>Y)
  }
}
const inside=(u,v)=>panes.some(([x,y,X,Y])=>u>=x-.00001&&u<=X+.00001&&v>=y-.00001&&v<=Y+.00001)
const folio=c=>c.stops.find(q=>q.type==='folio')
const clearance=(x,y,d)=>{
  const a=max(0,abs(x-d.x)-1.023),b=max(0,abs(y-d.y)-.477)
  return min(hypot(a,b),hypot(x-d.x-.21,y-d.y-.961)-.361)
}
let aperture=10,steps=0,stops=0,quiet=0,arc=0,maxLengthError=0
let low=1,high=-1
// Width is the arc length even through the curved section. At no point
// should the reverse intersect the stationary paper or the nearby kit.
for(let j=0;j<=10;j++){
  const t=j/10
  for(let k=-15;k<=316;k++){
    const age=k/90
    let x=0,z=0,length=0
    for(let i=1;i<=22;i++){
      const u=i/22,[X,Z,angle]=folioArc(age,u,t)
      assert(Number.isFinite(X+Z+angle)&&Z>-.000001&&Z<=.28001&&abs(X)<=.28001)
      if(age<.53)assert(abs(X-.28*u)<.00001)
      if(age>3.32)assert(abs(X+.28*u)<.00001)
      length+=hypot(X-x,Z-z)
      x=X;z=Z
      low=min(z,low);high=max(z,high);arc++
    }
    const error=abs(length-.28)
    assert(error<.00012)
    maxLengthError=max(maxLengthError,error)
  }
}
assert(high>.244)
const direct=plan({id:13,seed:2592,choose:'salon'})
assert.deepEqual(direct.custom.stops.map(q=>q.type),['enfilade','reprise'])
const plans=416
for(let i=0;i<plans;i++){
  const seed=(i*383+2578)%297149
  const p=plan({id:13,seed,entry:[-9,0,9,3,-6][i%5],choose:'salon',
    controls:{layout:'original',...(i%5===0?{density:1,weirdness:1,clutter:1,drift:1}:i%5===1?{density:0}:i%5===2?{clutter:0}:{})}})
  const c=p.custom,q=folio(c)
  if(!q){quiet++;continue}
  assert(!c.landings&&c.clutter>.18&&c.density>.075)
  assert.deepEqual(c.stops.map(e=>e.type),['folio','enfilade','reprise'])
  const [a,b]=c.desks
  assert(a.x===b.x&&abs(b.y-a.y-c.run)<.00001)
  assert(abs(q.atX-a.x+.044)+abs(q.atY-a.y+.012)<.00001)
  stops++
  for(let s=.38;s<p.length-.31;s+=.089){
    const [x,y]=at(p,s)
    const gap=min(clearance(x,y,a),clearance(x,y,b))
    aperture=min(aperture,gap)
    assert(gap>.356,seed+' furniture '+gap)
    steps++
  }
}
assert(stops>32&&quiet>220)
console.log({plans,stops,quiet,aperture,steps,arc,maxLengthError,high})
let frames=0,marks=0,cuts=0,flights=0
for(const seed of [2578,2580,2584,2595,2596,2607]){
  const {first,choose}=opening(new URLSearchParams({seed,start:'salon'}),{})
  for(const mode of [0,1,2]){
    const mild=mode===1,urgent=mode===2,hz=mode===1?38:72
    globalThis.matchMedia=()=>({matches:mild})
    const controls=readControls(new URLSearchParams(urgent?'drift=1&panic=1&runAt=1.08':mode?'zoom=0&drift=1&panic=0':'zoom=1&panic=0'))
    controls.layout='original'
    const next=itinerary(seed,first,choose,controls)
    const request=prev=>sectionSpec(prev,first,next,seed,controls)
    const rooms=[]
    for(let i=0;i<4;i++)rooms.push(lightPlan(request(rooms.at(-1))).room)
    const room=rooms[1],c=room.custom,q=folio(c)
    assert(q)
    const marker=[]
    const walk=walker(seed,(key,info)=>{if(key==='route')marker.push(info.kind)},first)
    const clocks=[.91,1.82,2.77]
    let end=false,cross=false,last,look=0
    for(let i=0;i<72*hz;i++){
      const f=walk.advance(1/hz,rooms)
      const {x,y,z,encounter}=f
      if(f.id!==first){end=true;break}
      const test=(ok,key)=>{if(!ok)throw Error(key+' '+seed+' '+mode+' at '+f.t)}
      test(Number.isFinite(f.pitch+f.yaw+z),'camera')
      if(last)test(hypot(last.x-x,last.y-y,last.z-z)<.194,'continuity')
      last=f
      frames++
      const gap=min(...c.desks.map(d=>clearance(x,y,d)))
      test(gap>.244,'clearance '+gap)
      aperture=min(aperture,gap)
      if(f.panic>.5)flights++
      if(abs(y-c.hinge)<.761){
        cross=true
        test(encounter>6.25&&encounter<19,'doors')
      }
      const age=encounter-100
      if(age<0||age>3.9||urgent)continue
      if(age>.62&&age<2.77){
        const dx=q.atX-x,dy=q.atY-y,dz=q.z-z
        const score=(sin(f.yaw)*cos(f.pitch)*dx+cos(f.yaw)*cos(f.pitch)*dy+sin(f.pitch)*dz)/hypot(dx,dy,dz)
        look=max(look,score)
        test(f.speed<.013,'speed at book')
      }
      if(mode!==0||seed!==2584||!clocks.length||age<clocks[0])continue
      clocks.shift()
      const seek=cuePosition(f.t,first,walker(seed,()=>{},first),request)
      let tick
      do{tick=seek()}while(!tick.done)
      for(const field of ['x','y','z','yaw','pitch','lit','exposure','encounter','zoom'])test(abs(f[field]-tick.frame[field])<1e-6,'seek '+field)
      cuts++
    }
    assert(end&&cross)
    if(!urgent){
      assert.deepEqual(marker,['folio','enfilade','reprise'])
      assert(look>.951,seed+' gaze '+look)
      marks++
    }
  }
}
delete globalThis.matchMedia
assert(cuts===3&&marks===12&&flights>0)
console.log({marks,cuts,frames,flights,aperture})


let pages=0,painted=0,peak=0,swept=0
for(const [seed,controls] of [[2584,{}],[2595,{}],[2587,{complexity:1,ornament:1,density:1,clutter:1}],[2592,{density:0,clutter:0}]]){
  const mesh=build({id:13,seed,choose:'salon',controls:{...controls,layout:'original'}})
  const {v,runs,i,custom:c}=mesh,q=folio(c)
  let count=0,sides=new Set(),labels=0,material=0
  peak=max(peak,v.length/12)
  const n=v.length/12
  for(let k=0;k<v.length;k+=12){
    const m=v[k+6],u=v[k+7],t=v[k+8]
    if(!Number.isFinite(v[k]+v[k+1]+v[k+2]+v[k+3]+v[k+4]+v[k+5]+u+t+v[k+9]+v[k+10]+v[k+11]))throw Error('Non-finite '+seed+' '+k)
    if(m===600||m===601){
      assert(inside(u,t),seed+' unprinted '+u+','+t)
      labels++
    }
    if(m!==829)continue
    const side=Math.floor(u/2)
    assert(q&&u>=0&&u<=7&&u%2<=1&&t>=0&&t<=1)
    sides.add(side)
    assert(abs(v[k]-q.atX-(side===3?-1:1)*.28*(u%2))<.0000015)
    assert(abs(v[k+1]-q.atY+(t-.5)*.338)<.0000015)
    count++
  }
  for(let k=0;k<runs.length;k+=8){
    for(let j=runs[k];j<runs[k+1];j++){
      const index=i[j],m=v[index*12+6],u=v[index*12+7],t=v[index*12+8]
      if(m!==829||u>=4)continue
      for(const clock of [.53,.963,1.37,1.91,2.1,2.47,3.713]){
        const [dx,dz,angle]=folioArc(clock,u%2,t)
        const offset=u>1?.00024:-.00024
        const x=q.atX+dx+offset*sin(angle),z=v[index*12+2]+dz-offset*cos(angle)
        assert(abs(x-runs[k+2])<=runs[k+5]+.00001)
        assert(abs(z-runs[k+4])<=runs[k+7]+.00001)
        swept++
      }
    }
  }
  if(q)assert(sides.size===4&&count===4*23*11)
  else assert(count===0)
  if(controls.density===0)assert(!labels)
  else assert(labels>312)
  compress(mesh)
  const f=new Float32Array(mesh.v.buffer),h=new Uint16Array(mesh.v.buffer)
  for(let j=0;j<n;j++){
    const k=j*12,m=v[k+6]
    if(![600,601,829].includes(m))continue
    assert.equal(h[16*j+15],halfBits(m))
    assert.equal(f[8*j+4],v[k+7])
    assert.equal(f[8*j+5],v[k+8])
    material++
  }
  assert.equal(material,count+labels)
  console.log({seed,n,labels,count})
  pages+=count;painted+=labels
  global.gc?.()
}
assert(peak<321000&&pages===2024&&swept>12000)
console.log({pages,painted,peak,swept})
