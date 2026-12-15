// Real route, lightPlan, worker mesh, motion clocks and clearances.
// Test each stage twice with the ordinary and reduced-motion operators.
import assert from 'node:assert/strict'
import {itinerary} from './dist/itinerary.js'
import {opening} from './dist/opening.js'
import {sectionSpec} from './dist/cue.js'
import {readControls} from './dist/profile.js'
import {build} from './dist/build.js'
import {lightPlan} from './dist/fittings.js'
import {walker} from './test-choreography.mjs'
import {hasPrinting,selectFinishes} from './dist/palette.js'
import {reflectiveFloor} from './dist/varnish.js'
import {rayGrid} from './dist/ray-field.js'
import {placeDebris} from './dist/debris.js'
import {chalk,slateSize} from './dist/class-chalk.js'
import {classTimes} from './dist/class-story.js'

const full='density=1&wear=1&cleanliness=0&age=1&complexity=1&clutter=1&rubble=1&drift=1&disorder=1&weirdness=1'
const clear='density=0&wear=0&cleanliness=1&age=0&complexity=0&clutter=0&rubble=0&drift=0&disorder=0&weirdness=0'
const cases=[[1],[5],[8],[12],[0],[15],[9],[2592],[25],[5,'layout=original'],[16],[35],[40],[41,full],[223,clear],[593,full+'&lighting=0&material=tile&hue=red&colour=1&zoom=0'],[1279,full+'&lighting=1&material=wood&hue=blue&colour=.91&zoom=1']]
const wanted=process.argv.slice(2).map(Number)
const runs=wanted.length?wanted.map(n=>cases.find(([x])=>x===n)||[n]):cases
const details={walks:0,frames:0,sights:0,probes:0,markCount:0,chairs:0,maxMesh:0,maxTriangles:0,maxLoose:0,totalLoose:0,transoms:0,windows:0}
const actions=new Set(),areas=new Set()
function route(seed,params){
  const query=new URLSearchParams(params)
  query.set('start','classrooms')
  query.set('seed',seed)
  const {first,choose}=opening(query,{})
  const controls=readControls(query)
  const next=itinerary(+seed,first,choose,controls)
  const spec=p=>sectionSpec(p,first,next,+seed,controls)
  const prev=lightPlan(spec(null)).room,args=spec(prev),fast=lightPlan(args).room,after=lightPlan(spec(fast)).room
  const room=build({...args,compact:false})
  return {room,fast,prev,after,first}
}
function verifyMesh(room,fast){
  const {v,i,custom:c,profile:p}=room
  assert.equal(room.kind,'classrooms')
  assert.deepEqual(c,fast.custom)
  assert.deepEqual(room.path,fast.path)
  assert.deepEqual(room.lights,fast.lights)
  assert.deepEqual(room.emitters,fast.emitters)
  assert.ok(v.every(Number.isFinite)&&i.every(k=>k<v.length/12))
  assert.ok(hasPrinting(room.finishes))
  assert.match(selectFinishes(room.finishes,'#version 300 es\n'),/NTW_CLASSES/)
  assert.ok(reflectiveFloor(room,0))
  details.maxMesh=Math.max(details.maxMesh,v.length/12)
  details.maxTriangles=Math.max(details.maxTriangles,i.length/3)
  assert.ok(v.length<277000*12)
  // A malformed index can remain in range by winding up as zero,
  // joining a fitting to the first ceiling triangle across the walk.
  for(let k=0;k<i.length;k+=3){
    const a=12*i[k],b=12*i[k+1],d=12*i[k+2]
    const m=v[a+6]
    if(m>=640&&m<=659||m===1014)assert.ok(v[b+6]===m&&v[d+6]===m,'mixed face '+[k,m,v[b+6],v[d+6]])
  }
  const pieces=new Uint32Array(1024)
  for(let k=6;k<v.length;k+=12)pieces[v[k]]++
  assert.equal(pieces[1014]>0,c.blocks.some(b=>b.court?.exhibit==='pendulum'))
  assert.ok(pieces[649]===4*(c.visit.length+c.blocks.filter(b=>b.booth).length))
  assert.ok(pieces[600]>=4*c.visit.length)
  assert.ok(pieces[640]+pieces[641]+pieces[642]>2000&&pieces[643]>4000)
  assert.ok(pieces[653]===c.stops.filter(q=>q.type==='classWater').length*28)
  if(c.stops.some(q=>q.type==='classAbacus'))assert.ok(pieces[652]>=35)
  if(c.stops.some(q=>q.type==='classTurn'))assert.ok(pieces[655]>200)
  if(c.stops.some(q=>q.type==='classStage'))assert.ok(pieces[654]>120)
  details.transoms+=c.panels.filter(q=>q.transom).length
  details.windows+=c.panels.filter(q=>q.window).length
  for(const id of c.visit){
    const b=c.blocks[id]
    areas.add(b.use)
    for(const seat of b.furniture)if(seat.kind==='chair'||seat.kind==='desk')details.chairs++
    if(b.primary==='classChalk'||b.primary==='classCopy'){
      let t=-1
      chalk({},b,c,...slateSize(b),(points,len,start,duration,width)=>{
        assert.ok(points.length===len.length*2&&start>t&&duration>0&&width>.002)
        assert.ok(start>=b.cue*192&&start+duration<=b.cue*192+classTimes[b.primary][0])
        t=start
        details.markCount++
      })
      assert.ok(t>b.cue*192)
    }
  }
  const loose=placeDebris(room,(stack,patch)=>{
    for(const o of stack){
      for(const [x,y,X,Y] of patch.blocked)assert.ok(o.X<=x||o.x>=X||o.Y<=y||o.y>=Y)
      assert.ok(o.Z<=patch.height+.001)
    }
  })
  details.maxLoose=Math.max(details.maxLoose,loose.objects)
  details.totalLoose+=loose.objects
  if(p.density===0&&p.clutter===0&&p.rubble===0)assert.equal(loose.objects,0)
  if(loose.objects>0)assert.deepEqual(room.salvage,loose)
}

function verifyRoute(seed,{prev,room,fast,after,first},mild,grid){
  const {custom:c}=room
  const hits=[],seen=new Set(),attempts=[]
  for(const q of c.stops)attempts.push([])
  globalThis.matchMedia=()=>({matches:mild})
  const walk=walker(seed,(type,d)=>{if(type==='route')hits.push(d.kind)},first)
  const quick=walker(seed,()=>{},first)
  const rooms=[prev,room,after],lite=[prev,fast,after]
  let ended=false
  for(let n=0;n<72*320;n++){
    const f=walk.advance(1/72,rooms)
    const test=quick.advance(1/72,lite)
    if(f.id!==first){
      assert.equal(test.id,f.id)
      assert.equal(f.id,first+1)
      ended=true;break
    }
    const {x,y,z,yaw,pitch,t,action,encounter}=f
    details.frames++
    if(n%30===0)for(const key of ['x','y','z','yaw','pitch','zoom','encounter','action','exposure'])assert.equal(test[key],f[key])
    assert.ok([x,y,z,yaw,pitch,f.zoom,encounter].every(Number.isFinite))
    if(n%13===0&&y>.31&&y<room.depth-.31){
      for(const [a,d] of [[0,0],[.257,0],[-.257,0],[0,.257],[0,-.257]]){
        const distance=grid.trace(x+a,y+d,2,0,0,-1,2.067)
        assert.ok(distance>=1.975&&distance<=2.008,
          'ground '+JSON.stringify({seed,mild,t,x,y,a,d,distance,face:grid.face()}))
        details.probes++
      }
    }
    if(!action||encounter<0||f.speed>.171)continue
    const stage=Math.floor(encounter/192)
    const q=c.stops[stage]
    if(!q||action!==q.type||seen.has(stage)||encounter-stage*192<.956||n%7)continue
    const at=q.type==='classKey'?.802:q.type==='classWater'?.881:q.z
    const X=q.atX-x,Y=q.atY-y,Z=at-z
    const d=Math.hypot(X,Y,Z),flat=Math.cos(pitch)
    const cos=(Math.sin(yaw)*flat*X+Math.cos(yaw)*flat*Y+Math.sin(pitch)*Z)/d
    const end=grid.trace(x,y,z,X/d,Y/d,Z/d,d)
    const allowance=q.type==='classTurn'?.224:q.type==='classStage'?.096:.074
    if(cos<.898||d-end>allowance){
      attempts[stage].push({cos:+cos.toFixed(3),blockedBy:+(d-end).toFixed(3),face:grid.face()})
      continue
    }
    seen.add(stage);actions.add(q.type);details.sights++
  }
  assert.ok(ended)
  assert.deepEqual(hits,c.stops.map(q=>q.type))
  for(const [i,q] of c.stops.entries()){
    if(!seen.has(i))console.log('unseen',seed,mild,q,attempts[i].slice(0,4))
    assert.ok(seen.has(i))
  }
  details.walks++
}
for(const [seed,params] of runs){
  const data=route(seed,params)
  verifyMesh(data.room,data.fast)
  const grid=rayGrid(data.room,.000114)
  for(const mild of [false,true])verifyRoute(seed,data,mild,grid)
  console.log(seed,data.room.v.length/12,data.room.custom.stops.map(q=>q.type.slice(5)).join('/'))
}
if(!wanted.length){
  assert.equal(actions.size,Object.keys(classTimes).length)
  assert.equal(areas.size,6)
  assert.ok(details.windows>0&&details.transoms>0&&details.totalLoose>0)
}
console.log(details)
