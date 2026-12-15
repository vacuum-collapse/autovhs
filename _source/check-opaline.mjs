// Validate the real geometry and the positions used by the light plan.
// Run at the project root using node --expose-gc check-opaline.mjs.
import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {lightPlan} from './dist/fittings.js'
import {compress,halfBits} from './dist/payload.js'
import {opalPattern} from './dist/opaline.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {sectionSpec} from './dist/cue.js'

const {abs,hypot,max,min,cos,sin,PI,floor}=Math
function tape(start,seed,controls={}){
  controls={...controls,layout:'original'}
  const u=opening(new URLSearchParams({seed,start}),{})
  const route=itinerary(seed,u.first,u.choose,controls)
  const spec=r=>sectionSpec(r,u.first,route,seed,controls)
  const previous=lightPlan(spec()).room
  const request=spec(previous)
  const plan=lightPlan(request).room
  return {request,plan}
}
let active=0,unlit=0,seen=0,ukeys=0,packed=0,pairs=0,baskets=0,tears=0,gone=0
let fittings=0,lips=0,peak=0,peakFlat=0,raised=0,runs=0
const styles=new Set(),palettes=new Set(),powers=new Set(),tints=new Set()
function ceremony(room){
  const c=room.custom,{sign,L,run,pitch,half,hinge,landings:l}=c
  const type=opalPattern(c),fixtures=[]
  const mount=(x,y,z,on,kind=type,r=.147,dx=x,dy=y)=>{
    const lamp=room.emitters.find(a=>a.practical&&abs(a.z-z)<.003&&hypot(a.x-dx,a.y-dy)<.024)
    assert.equal(!!lamp,on,'lamp at '+[x,y,z,dx,dy])
    fixtures.push({x,y,z,on,kind,r,points:0,lo:1,hi:-1,reach:0})
  }
  const arms=(x,y,z,on,n)=>{
    for(let i=0;i<n;i++){
      const a=i*2*PI/n
      mount(x+.608*cos(a),y-.608*sin(a),z,on,type,.121,x,y)
    }
  }
  for(const first of [true,false]){
    const y=first?hinge-run:hinge
    const on=c.dark!==(first?1:2)
    arms(c.c,y+L/2,c.height-1.11,on,c.arms)
    for(const s of [-1,1]){
      mount(c.c+s*pitch/2,y+L-.272,2.34,on||sign===s)
      const u=first&&s===sign?s*c.outer:s*pitch/2
      mount(c.c-u,y+.272,2.34,on||sign===-s)
      mount(c.c-sign*(half-.272),y+L*(.5+s*.265),2.27,on)
    }
  }
  for(const light of room.emitters)if(light.practical&&
    (abs(light.w-.17)<.0001||abs(light.w-.351)<.0001))
    mount(light.x,light.y,light.z,true,3,.199)
  if(l){
    mount(l.sign>0?l.right-.272:l.left+.272,l.start+(l.middle-l.start)*.668,l.base+4.66,true)
    arms(...l.lamp,l.base+3.807,true,6)
  }
  assert.equal(fixtures.length,2*c.arms+16+(l?7:0))
  pairs+=2
  return fixtures
}
function glassware(room){
  const A=room.custom.apartment
  return A.rooms.filter(q=>q.fixture?.style==='basket').map(q=>{
    const f=q.fixture,z=f.z+q.z
    const lamp=room.emitters.find(a=>hypot(a.x-f.x,a.y-f.y,a.z-z)<.001)
    assert(lamp&&lamp.practical&&lamp.beam==='paper')
    assert.equal(f.cold,lamp.b>lamp.r)
    tints.add(f.cold)
    const capacity=room.profile.ornament>.436?4*(4+2*(A.home.day%2)):0
    return {...f,z,capacity,r:.264,drops:new Map(),points:0,lo:1,hi:-1,reach:0}
  })
}
for(let n=0;n<288;n++){
  const seed=2448+n
  const {plan}=tape('salon',seed,n%8?{}:{ornament:1,wear:1,lighting:0,complexity:1})
  const c=plan.custom
  styles.add(opalPattern(c))
  palettes.add(c.palette)
  powers.add(c.dark)
  ceremony(plan)
}
assert(styles.size===3&&palettes.size===5&&powers.size===3)
console.log({pairs,palettes:[...palettes],powers:[...powers]})

const tests=[
  [2592,'salon',{}],
  [2584,'salon',{lighting:0,clutter:0,cleanliness:0,wear:1}],
  [2601,'salon',{}],
  [2587,'salon',{density:1,clutter:1,complexity:1,ornament:1}],
  [2599,'enfilade',{ornament:.93,wear:.92}],
  [2594,'enfilade',{ornament:1}],
  [2600,'enfilade',{ornament:0,cleanliness:1}]]
for(const [seed,start,controls] of tests){
  const {request,plan}=tape(start,seed,controls)
  const mesh=build({...request,compact:false,trace:seed===2592||seed===2594})
  const {v,i}=mesh,n=v.length/12
  const flat=start==='enfilade'
  if(flat)peakFlat=max(peakFlat,n)
  else peak=max(peak,n)
  assert(i.length%3===0&&v.every(Number.isFinite)&&i.every(k=>k>=0&&k<n))
  const fixtures=flat?glassware(plan):ceremony(plan)
  const labels=[]
  for(let k=0;k<v.length;k+=12){
    const x=v[k],y=v[k+1],z=v[k+2],m=v[k+6],u=v[k+7],t=v[k+8]
    if(t<1.5||(flat?m!==675:m!==184&&m!==179))continue
    assert(u>=0&&u<=1)
    assert(abs(hypot(v[k+3],v[k+4],v[k+5])-1)<.0001)
    const f=fixtures.find(a=>hypot(x-a.x,y-a.y)<a.r&&abs(z-a.z)<(flat?.208:.146))
    assert(f,'unknown fixture '+[seed,x,y,z,m,u,t])
    const r=hypot(x-f.x,y-f.y),h=z-f.z
    labels.push(k/12)
    if(flat&&t>7.5){
      assert(r>=.229&&r<.252&&t>=8&&t<=9)
      assert(h>-.026&&h<.051)
      lips++
      continue
    }
    if(flat&&t>5.5){
      assert(t>=6&&t<=7)
      assert((r<.064&&h<-.127)||(r>.224&&r<.264&&h>-.009&&h<.075))
      fittings++
      continue
    }
    if(flat&&t>3.5){
      assert(r>.231&&r<.261&&t>=4&&t<=5)
      const ring=f.drops.get(u)||[1,-1,0]
      f.drops.set(u,[min(h,ring[0]),max(h,ring[1]),ring[2]+1])
      continue
    }
    f.points++
    f.lo=min(f.lo,h);f.hi=max(f.hi,h);f.reach=max(f.reach,r)
    if(flat){
      assert(t>=2&&t<=3)
      assert.equal(f.cold,v[k+11]>v[k+9])
    }else{
      assert.equal(f.on,m===184)
      assert.equal(f.kind,floor(t/2)-1)
      if(f.on)assert(v[k+10]>1.65)
      else assert(v[k+10]<.87)
    }
  }
  for(const f of fixtures){
    assert(f.points>=158&&f.reach>.105)
    assert(f.lo<-.075&&f.hi>.049)
    if(flat){
      baskets++
      assert(f.points===49*11&&f.drops.size<=f.capacity)
      gone+=f.capacity-f.drops.size
      for(const entry of f.drops.values()){
        assert(entry[2]===48)
        assert(abs(entry[1]-entry[0]-.054)<.00001||abs(entry[1]-entry[0]-.069)<.00001)
        tears++
      }
      if(plan.custom.apartment.rooms.find(q=>q.fixture.x===f.x)?.z>0)raised++
    }else if(f.on)active++
    else unlit++
  }
  if(!flat)ukeys+=fixtures.length
  seen+=labels.length
  compress(mesh)
  const floats=new Float32Array(mesh.v.buffer),halves=new Uint16Array(mesh.v.buffer)
  for(const j of labels){
    assert.equal(halves[16*j+15],halfBits(v[12*j+6]))
    assert.equal(floats[j*8+4],v[j*12+7])
    assert.equal(floats[j*8+5],v[j*12+8])
    packed++
  }
  console.log({seed,start,fixtures:fixtures.length,n})
  runs++
  globalThis.gc?.()
}
assert(active>70&&unlit>12&&active+unlit===ukeys)
assert(baskets>10&&tints.size===2&&tears>63&&gone>0)
assert.equal(seen,packed)
assert(lips===49*(10+3)*baskets&&fittings>300*baskets)
assert(peak<321000&&peakFlat<640000)
console.log({runs,active,unlit,baskets,tears,gone,raised,lips,fittings,peak,peakFlat,packed})
