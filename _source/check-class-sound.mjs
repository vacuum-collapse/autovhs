// Match the survey, moving pressure and electrical contacts to the
// actual teacher's board, sink or keyboard in the current floor plan.
import assert from 'node:assert/strict'
import {opening} from './dist/opening.js'
import {plan} from './dist/plan.js'
import {itinerary} from './dist/itinerary.js'
import {roomField,footSurface} from './dist/field.js'
import {reflections,transmission} from './dist/acoustic.js'
import {classAudio} from './dist/class-audio.js'
import {localMix} from './dist/partition-sound.js'
import {chalk,slateSize} from './dist/class-chalk.js'
import {mechanicalCues,mechanism,movingMechanism} from './dist/mechanics.js'
function lesson(seed,controls={}){
  const {first,choose}=opening(new URLSearchParams({seed,start:'classrooms'}),{})
  const story=itinerary(seed,first,choose,controls)
  const room=(id,r)=>plan({seed,id,entry:r?.exit??0,last:r?.kind,controls,
    choose:story(id),part:story.part(id),chairCount:r?.chairCount??0})
  return room(first,room(first-1))
}
const finite=(...arr)=>arr.forEach(v=>assert(Number.isFinite(v)))
const close=(a,b)=>assert(Math.abs(a-b)<1e-5,`${a} vs ${b}`)
const rate=24000
function rms(wave,t,duration){
  const first=Math.floor(t*rate),length=Math.round(duration*rate)
  let power=0
  for(let i=first;i<first+length;i++)power+=wave[i]*wave[i]
  return Math.sqrt(power/length)
}
function fundamental(wave){
  const first=Math.round(.145*rate),end=first+rate
  let best=0,pitch=0
  for(let f=228;f<=264;f+=.25){
    const c=2*Math.cos(Math.PI*2*f/rate)
    let a=0,b=0
    for(let i=first;i<end;i++){
      const v=wave[i]+c*a-b
      b=a;a=v
    }
    const power=a*a+b*b-a*b*c
    if(power>best){best=power;pitch=f}
  }
  return pitch
}

const types=new Set(),modes=new Set(),uses=new Set(),surfaces=new Set()
let courts=0,panes=0,strokes=0,rooms=0,keys=0,cases=0,booths=0,echoes=0,frames=0
const starts=[2592,12,5,15,0,7,1,8,43,164]
for(const [i,seed] of [...starts,...Array.from({length:22},(_,i)=>i)].entries()){
  const extreme=i>=starts.length
  const p={material:['tile','wood','paint'][seed%3],complexity:seed%2,
    density:seed%3===1?0:1,wear:(seed%5)/4,cleanliness:seed%2,weirdness:seed%4===1?0:.93}
  const r=lesson(seed,extreme?p:{}),c=r.custom
  const mic={id:r.id,kind:r.kind,z:1.55,yaw:0,encounter:-1}
  const cues=mechanicalCues(r)
  assert.equal(r.kind,'classrooms')
  assert.deepEqual(cues,mechanicalCues(structuredClone(r)))
  for(const id of c.visit){
    const b=c.blocks[id],f={...mic,x:b.cx,y:b.cy}
    rooms++;uses.add(b.use)
    const mix=localMix(r,f),air=roomField(f,[r])
    close(mix.roof,b.height)
    assert(mix.space>0&&mix.tail>0&&mix.tail<.24)
    finite(air.windHz,air.ventPan,air.rotor,air.lamp,air.rough)
    for(const a of reflections(f,r))finite(a.delay,a.pan,a.level)
    const floor=footSurface(r,f)
    assert.equal(floor,b.floor==='lino'?'linoleum':b.floor==='parquet'?'oak':'tile')
    surfaces.add(floor)
    cases+=b.cases.length
    if(b.booth){
      const {x,y,nx,ny}=b.booth
      const glass=(z,d)=>transmission({id:r.id,x:x-d*nx,y:y-d*ny,z},
        {...mic,x:x+.744*nx,y:y+.744*ny,z},[r]).loss
      assert(glass(1.55,.427)>.716)
      assert.equal(glass(1.55,-.073),0)
      // Exercise each secondary clock even on a take where this
      // block was selected for a different action.
      if(b.clock){
        const stops=[{type:'classClock',stage:0,block:id}]
        const pair=mechanicalCues({...r,custom:{...c,stops}})
        const inside=pair.filter(q=>q.booth)
        assert.equal(inside.length,3)
        for(const [i,t] of inside.entries()){
          close(t.at,i+1.089);close(t.z,1.734)
          close((t.x-x)*nx+(t.y-y)*ny,.105-b.booth.depth)
        }
        echoes+=inside.length
      }
      booths++
    }
  }
  for(const b of c.blocks)if(b.court){
    const q=b.court
    const f={...mic,x:q.x+q.nx*q.L*.5,y:q.y+q.ny*q.L*.5}
    close(localMix(r,f).roof,b.height)
    assert.equal(footSurface(r,f),b.floor==='tile'?'tile':'oak')
    for(const s of [-1,1]){
      const {x,y}=b.ports[s===1?b.enter:b.leave]
      const ear={...mic,x:x-.84*s*q.nx,y:y-.84*s*q.ny}
      const source={...mic,x:x+1.2*s*q.nx,y:y+1.2*s*q.ny}
      assert.equal(transmission(source,ear,[r]).loss,0)
      close(localMix(r,{...mic,x,y}).roof,q.top)
      courts++
    }
  }
  for(const p of c.panels)if(p.open){
    const {x,y,nx,ny}=p
    const through=(u,z)=>{
      const f={...mic,x:x+nx*1.1-ny*u,y:y+ny*1.1+nx*u,z}
      const s={id:r.id,x:x-1.11*nx-ny*u,y:y-1.11*ny+nx*u,z}
      return transmission(s,f,[r]).loss
    }
    assert.equal(through(0,1.52),0)
    if(p.transom){
      assert(through(0,2.411)>.23)
      panes++
    }
    if(p.window){
      const w=p.window
      assert(through((w.hi+w.lo)/2,(w.z+w.Z)/2)>.414)
      panes++
    }
  }
  for(const [i,s] of c.stops.entries()){
    const mark=i*192,b=c.blocks[s.block]
    const scene=cues.filter(p=>p.mark===mark)
    assert.equal(s.stage,i)
    types.add(s.type)
    assert.equal(scene.length,s.type==='classClock'?(b.booth?6:3):s.type==='classWater'?2:1)
    for(const [index,p] of scene.entries()){
      finite(p.x,p.y,p.z,p.level,p.at,p.span,p.variant)
      assert(p.at+p.span<mark+5)
      const at=t=>movingMechanism(p,c,t+mark)
      if(!p.span){
        assert.equal(p.kind,'reversedTick')
        const tooth=b.booth?Math.floor(index/2):index
        close(p.at,mark+(s.type==='classNumber'?.817:tooth+1.089))
        if(p.booth){
          const {x,y,nx,ny,depth}=b.booth
          close((p.x-x)*nx+(p.y-y)*ny,.105-depth)
          close(p.z,1.734)
        }else{
          close(p.x,b.clock.x);close(p.y,b.clock.y)
        }
        const taps=[],notes=[]
        const end=classAudio.foley(p,5,{},{
          rush:(time,f,g,Q,a,r,d)=>taps.push([time,f,g,Q,a,r,d]),
          ring:(time,f,g,a,d)=>notes.push([time,f,g,a,d])})
        assert(taps.length===2&&notes.length===2)
        for(const row of [...taps,...notes]){finite(...row);assert(row[0]<end)}
        continue
      }
      if(p.kind==='slateTip'){
        const drawn=[]
        chalk({},b,c,...slateSize(b),(xy,dist,start,span)=>drawn.push({xy,dist,start,span}))
        assert.equal(p.lines.length,drawn.length)
        close(p.at,mark+(s.type==='classCopy'?1.41:.86))
        for(const [j,l] of p.lines.entries()){
          const a=drawn[j]
          assert.deepEqual(l.points,a.xy);assert.deepEqual(l.len,a.dist)
          close(l.start,a.start);close(l.duration,a.span)
          const k=at(l.start-mark),u=a.xy[0],{x,y,nx,ny}=b.board
          close(k.x,x-ny*u+nx*.0038);close(k.y,y+nx*u+ny*.0038)
          close(k.z,a.xy[1])
          strokes++
        }
        if(s.type==='classCopy')close(p.lines.at(-1).start,mark+2.85)
      }else if(p.kind==='countSlide'){
        const {x,y,z,x0,y0,travel,index}=b.abacus
        close(p.at,mark+1.19);close(p.z,b.abacus.z0??z)
        close(at(2.02).z,z)
        if(b.abacus.z0!=null){
          const u=-.4475+(index%10)*.047+travel*.75
          close(at(1.605).z,1.874-Math.floor(index/10)*.071-.014*(1-(u/.471)**2))
        }
        close(p.x,x0);close(p.y,y0)
        close(at(2.02).x,x);close(at(2.02).y,y)
        close(at(2.19).x,x);close(at(2.19).y,y)
        const d=t=>Math.hypot(at(t).x-x0,at(t).y-y0)
        close(d(1.605),travel*.25);close(d(2.105),travel-.0115)
        assert.equal(p.count,index%10)
        frames++
      }else if(p.kind==='chairRim'){
        close(p.z,.724);close(p.at,mark+1.17)
      }else if(p.kind==='brassRunner'){
        const a=at(1.08),m=at(1.744),e=at(2.16)
        close(a.z,b.height-.429)
        close(Math.hypot(m.x-a.x,m.y-a.y),.071)
        close(Math.hypot(e.x-a.x,e.y-a.y),.071*.53)
      }else if(p.kind==='upright'){
        const key=at(1.27),hammer=at(1.31)
        close(key.z,.801);close(hammer.z,.954)
        close(Math.hypot(hammer.x-key.x,hammer.y-key.y),.328)
        close(at(3.229).z,key.z)
      }else{
        assert.equal(p.kind,'bead')
        close(p.at,mark+(index?2.94:1.28))
        close(p.x,b.sink.x);close(p.y,b.sink.y);close(p.z,.74)
        assert.equal(p.steel,b.use==='cook')
      }
      const variant=p.kind+(p.steel?'-metal':'')+(s.type==='classCopy'?'-answer':'')
      if(modes.has(variant))continue
      modes.add(variant)
      const all=mechanism(p)(),render=mechanism(p)
      let sliced
      do{sliced=render(.061)}while(!sliced)
      assert.deepEqual(sliced,all)
      assert(all.every(v=>Number.isFinite(v)&&Math.abs(v)<.160001))
      assert(all.some(v=>Math.abs(v)>.031))
      if(p.kind==='upright'){
        const hz=fundamental(all)
        assert(Math.abs(hz-246.942)<2.13,hz)
        assert(rms(all,.341,.11)>rms(all,2.222,.11)*39)
        keys++
      }
      if(p.kind==='countSlide'){
        assert(rms(all,.83,.021)>rms(all,1,.021)*1.5)
        assert(rms(all,1,.021)>rms(all,1.22,.021)*21)
      }
      if(p.kind==='bead')assert(rms(all,0,.03)>rms(all,.16,.03)*15)
      if(s.type==='classCopy'){
        assert(rms(all,1.51,.116)>rms(all,1.267,.128)*10)
      }
    }
  }
}
assert.deepEqual([...surfaces].sort(),['linoleum','oak','tile'])
assert.deepEqual([...types].sort(),['classAbacus','classChalk','classClock','classCopy','classKey','classNumber','classStage','classTurn','classWater'])
assert.equal(uses.size,6)
assert(courts>8&&strokes>0&&panes>0&&keys&&cases>0)
assert.equal(modes.size,8)
assert(booths&&frames&&echoes)
console.log({rooms,courts,panes,cases,strokes,keys,booths,echoes,frames,pressures:modes.size})
