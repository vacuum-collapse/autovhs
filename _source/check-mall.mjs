// node check-mall.mjs [seed ...]
// The two stopped machines change level twice. Probe both landings,
// the mouths of all four flights and the camera above each tread.
import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {walker} from './test-choreography.mjs'
import {build} from './dist/build.js'
import {mallHeight,mallCeiling,mallRise} from './dist/mall.js'
import {reflectiveFloor,reflectionPlan} from './dist/varnish.js'
import {rays} from './mesh-rays.mjs'

const ids=process.argv.slice(2).map(Number)
const seeds=ids.length?ids:[2592,13,12]
const limits=[
  {material:'paint',age:0,wear:0,cleanliness:1,density:0,clutter:0,lighting:1,disorder:0,complexity:0,ornament:0,weirdness:0},
  {material:'wood',age:1,wear:1,cleanliness:0,density:1,clutter:1,lighting:0,disorder:1,complexity:1,ornament:1,weirdness:1}
]
let frames=0,probes=0,routes=0,meshes=0,peak=0,headroom=Infinity
const directions=new Set(),lengths=[],risers=new Set(),stores=new Set(),clocks={}
const {abs,min,max,hypot,sin,cos}=Math
const clip=t=>max(0,min(1,t))
function setup(seed,controls,mesh){
  const {first,choose}=opening(new URLSearchParams({seed,start:'mall'}),{})
  const next=itinerary(seed,first,choose,controls)
  const before=plan({id:first-1,seed})
  const spec={seed,id:first,choose:next(first),part:next.part(first),entry:before.exit,last:before.kind,controls}
  const hall=(mesh?build:plan)(spec)
  const after=plan({seed,id:first+1,choose:next(first+1),part:next.part(first+1),entry:hall.exit,last:hall.kind,controls})
  assert.equal(hall.kind,'mall')
  assert.equal(after.kind,hall.profile.original?'showroom':next(first+1))
  assert.equal(after.entry,hall.exit)
  const c=hall.custom
  assert.deepEqual(c,plan(spec).custom,'same seed must reproduce hall and stops')
  assert.deepEqual(c.stops.map(q=>q.type),['passport','precinct','develop'])
  assert.deepEqual(c.mirrors.map(m=>m.coating),['store','silver','silver'])
  assert.equal(c.stores.length,c.bays*4)
  assert.ok(c.stores.filter(s=>s.hero).length===1&&c.hero.family==='furnishings')
  for(const s of c.stores){
    assert.ok(abs(s.offset)+s.open/2<c.bay/2-.333,'glass outside retail bay')
    assert.ok(s.z+3.311<s.H,'fascia height')
  }
  directions.add(c.sign)
  lengths.push(hall.length)
  stores.add(c.stores.length)
  risers.add(c.steps)
  assert.ok(c.upper>3.74&&c.upper<4.76&&c.upper===c.levels[c.steps])
  const X=c.centerX
  assert.equal(mallHeight(hall,X,0,0),0)
  assert.equal(mallHeight(hall,X,c.centerY,0),c.upper)
  assert.equal(mallHeight(hall,X,hall.depth,hall.length),0)
  for(let i=0;i<c.steps;i++){
    assert.ok(c.levels[i+1]>c.levels[i]&&c.levels[i+1]-c.levels[i]<.206,'riser exceeds tread limit')
    assert.equal(mallRise(c,i),c.levels[i])
    assert.ok(abs(mallRise(c,i+.5)-.5*(c.levels[i+1]+c.levels[i]))<1e-8)
  }
  // The same planar target serves both pavements, fading at the risers.
  const offset=217.65,room={...hall,offset,mesh:{water:false,waxed:reflectiveFloor(hall,0)}}
  const floor=y=>reflectionPlan([room],offset+y,1)
  assert.deepEqual(floor(c.first.y),[0,1])
  assert.deepEqual(floor(c.centerY),[2*c.upper,1])
  assert.deepEqual(floor(c.last.y),[0,1])
  assert.deepEqual(reflectionPlan([room],offset+c.centerY,0),[0,0])
  for(const y of [c.inEnd-1.12,c.outStart+1.12])assert.ok(floor(y)[1]<1e-8)
  let ray
  if(mesh){
    const {v,i,opaque,banks}=hall
    assert.ok(v.every(Number.isFinite)&&v.length%12===0&&i.length%3===0)
    assert.ok(i.every(k=>k<v.length/12)&&banks.length===v.length/3)
    const counts=new Map(),moving=[]
    for(let n=0;n<v.length;n+=12){
      const m=v[n+6]
      counts.set(m,(counts.get(m)||0)+1)
      if(m===338)moving.push([v[n]-c.last.x,v[n+1]-c.last.y,v[n+2],v[n+7],v[n+8]])
      if(m===332){
        const index=Math.round(v[n+8]/3),z=v[n+8]-3*index
        assert.ok(abs(v[n+1]-c.desk.y+.002+abs(index)*.006)<.00001,'clock depth order')
        assert.ok(hypot(v[n+7],z)<.313,'hand outside rim')
        if(abs(index)===2)assert.equal(index<0,hall.profile.weirdness>.683,'escapement direction')
      }
    }
    for(const k of [129,320,321,322,323,324,325,326,327,328,329,330,331,332,333,336,337,338]){
      assert.ok(counts.has(k),'missing surface '+k)
    }
    assert.equal(counts.has(334),c.sails,'cloth canopy')
    assert.equal(counts.has(339),c.flags,'court banners')
    assert.equal(counts.get(332),12,'clock')
    assert.equal(counts.get(338),123,'print')
    for(let n=0;n<opaque;n+=3){
      const m=v[i[n]*12+6]
      assert.ok(m!==329&&m!==71&&m!==15,'glass in opaque pass '+m)
      if(m===331)assert.ok(v[i[n]*12+7]<=1.5,'handrail uses photo strip shadow')
    }
    // Trace the emulsion around its spindle all the way to the end of
    // the drive cycle. It must leave the slit before turning downwards.
    for(let j=0;j<=146;j++){
      const time=j/60,s=clip(time/1.22),t=max(0,time-1.22)
      const feed=.236*(.77*s+.23*s*s*(3-2*s))
      for(const [x,y,z,u,v] of moving){
        const d=feed-.059-.181*v,theta=max(0,min(d/.018,Math.PI*.5))
        const b=max(0,d-.028274334),hang=clip(b/.1487)
        const bend=hang*(.047+.076*hang+.096*Math.exp(-5.3*t)*sin(20.1*t))
        const X=x,Y=y-min(0,d)-.018*sin(theta)-b*sin(bend)-.0023*(2*u-1)**2*hang
        const Z=z-.018*(1-cos(theta))-b*cos(bend)
        assert.ok(abs(X+.41)<.024&&Y>-.139&&Z>.684&&Z<.858)
        if(Z<.817)assert.ok(Y<-.0956,'paper catches the lip')
        if(!j)assert.ok(Y>-.03,'strip visible before motor')
      }
    }
    meshes++
    peak=max(peak,v.length/12)
    ray=rays({v,i,opaque})
    hall.ray=ray
  }
  let last
  for(let s=.021;s<hall.length;s+=.128){
    const [x,y]=at(hall,s),z=mallHeight(hall,x,y,s),roof=mallCeiling(hall,x,y,s)
    assert.ok(roof-z>2.116,`headroom ${seed} s=${s} z=${z} ceiling=${roof}`)
    headroom=min(headroom,roof-z)
    if(last!=null)assert.ok(abs(z-last)<.102,'abrupt step '+s)
    last=z
    if(z>.11&&z<c.upper-.11){
      const k=y<c.centerY?c.sign:-c.sign
      assert.ok(abs(x-X-k*c.lane)<.198,`outside flight ${seed} s=${s}`)
    }
    assert.ok(hypot(x-c.fountain.x,y-c.fountain.y)>c.fountain.r+.277,'crosses basin')
    for(const b of [c.first,c.last]){
      assert.ok(abs(x-b.x)>1.103||abs(y-b.y-.446)>.726,'crosses booth')
    }
    if(!ray)continue
    const floor=ray([x,y,z+.277],[x,y,z-.277])
    const height=floor?.t*.554-.277
    assert.ok(floor&&abs(height)<.112,`support ${seed} s=${s} x=${x} y=${y} z=${z} ${JSON.stringify(floor)}`)
    const body=ray([x,y,z+.152],[x,y,z+1.941])
    assert.ok(!body,`through body ${seed} s=${s} ${JSON.stringify(body)}`)
    probes+=2
    const [X1,Y1]=at(hall,min(hall.length,s+.061))
    const offset=.212/max(.0001,hypot(X1-x,Y1-y))
    for(const dir of [-1,1]){
      const u=x+dir*offset*(Y1-y),v=y-dir*offset*(X1-x)
      const collision=ray([u,v,z+.442],[u,v,z+1.864])
      assert.ok(!collision,`shoulder ${seed} s=${s} x=${u} y=${v} z=${z} ${JSON.stringify(collision)}`)
      probes++
    }
  }
  return [before,hall,after]
}

function inspect(rooms,mild){
  const hall=rooms[1],label=hall.seed+' '+(mild?'reduced':'normal'),c=hall.custom
  globalThis.matchMedia=()=>({matches:mild})
  const calls=[],seen=new Set(),times=[]
  let t
  const w=walker(hall.seed,(kind,d)=>{
    if(kind==='route'&&c.stops.some(q=>q.type===d.kind)){
      calls.push(d.kind)
      times.push(+t.toFixed(2))
    }
  },hall.id)
  const hz=mild?96:72
  const look=(f,p,name)=>{
    const dx=p.x-f.x,dy=p.y-f.y,dz=p.z-f.z
    const along=dx*sin(f.yaw)+dy*cos(f.yaw)
    const cosine=(along*cos(f.pitch)+dz*sin(f.pitch))/hypot(dx,dy,dz)
    if(cosine<.971||seen.has(name))return
    if(hall.ray){
      const hit=hall.ray([f.x,f.y,f.z],[p.x,p.y,p.z])
      assert.ok(!hit||hit.t>.901,label+' obscured '+name+' by '+JSON.stringify(hit))
      probes++
    }
    seen.add(name)
  }
  let past=false,last,full=0,arcade=0,desk=0
  for(let j=0;j<hz*149;j++){
    t=(j+1)/hz
    const f=w.advance(1/hz,rooms)
    frames++
    assert.ok(Number.isFinite(f.x+f.y+f.z+f.yaw+f.pitch+f.roll+f.focus+f.zoom),label+' invalid camera')
    if(f.id!==hall.id){past=true;break}
    if(last){
      assert.ok(hypot(f.x-last.x,f.y-last.y,f.z-last.z)<.147,label+' camera jump')
      assert.ok(f.encounter>=last.encounter,label+' scene reset')
    }
    last=f
    if(f.action==='arcade')arcade+=1/hz
    if(f.action==='bureau')desk+=1/hz
    if(f.speed>.03)continue
    if(f.action==='passport'&&f.encounter>1.91&&f.encounter<2.31)
      look(f,{x:c.first.x+.257,y:c.first.y+.053,z:1.381},'flash')
    if(f.action==='precinct'&&f.encounter>96.31&&f.encounter<97.79)
      look(f,{x:c.hero.x+c.hero.k*(.791+c.hero.inset),y:c.hero.y+c.hero.offset,z:c.upper+1.106},'suite')
    if(f.action==='develop'&&f.encounter>194.89&&f.encounter<198.44){
      const x=c.last.x-.41,y=c.last.y-.115
      look(f,{x,y,z:.779},'print')
      let visible=true
      for(const vx of [-.023,.023])for(const z of [.691,.857]){
        const u=x+vx-f.x,v=y-f.y,w=z-f.z
        const d=u*sin(f.yaw)+v*cos(f.yaw)
        const right=u*cos(f.yaw)-v*sin(f.yaw)
        const up=w*cos(f.pitch)-d*sin(f.pitch)
        const depth=d*cos(f.pitch)+w*sin(f.pitch)
        const r=f.zoom/(.567*depth)
        if(depth<.05||abs(right*r*.75)>.944||abs(up*r)>.944)visible=false
      }
      if(visible)full+=1/hz
    }
  }
  assert.ok(past,label+' stalled walk')
  assert.ok(arcade>.81&&desk>.81,label+' no pause for the courts')
  assert.deepEqual(calls,c.stops.map(q=>q.type),label)
  assert.equal(seen.size,3,label+' saw only '+[...seen])
  assert.ok(full>1.1,label+' clipped strip '+full)
  if(!mild&&hall.profile.material==='auto')clocks[hall.seed]=times
  routes++
}
for(const seed of seeds){
  for(const controls of [{},...limits]){
    const rooms=setup(seed,controls,!Object.keys(controls).length||!!process.env.ALL_MESH)
    for(const mild of [false,true])inspect(rooms,mild)
  }
}
console.log({seeds,routes,meshes,frames,probes,peak,headroom,directions:[...directions],risers:[...risers],
  lengthRange:[min(...lengths),max(...lengths)],stores:[...stores],clocks})
