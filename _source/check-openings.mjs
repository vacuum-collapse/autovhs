// Run with node check-openings.mjs. No GPU or browser required.
import assert from 'node:assert/strict'
import {entrances,opening} from './dist/opening.js'
import {plan,classicRooms,random} from './dist/plan.js'
import {reach} from './dist/gaze.js'
import {walker} from './dist/walker.js'
function route({first,choose,seed}){
  const rooms=[]
  for(let id=Math.max(first-1,0);id<=first+1;id++){
    const prev=rooms.at(-1)
    rooms.push(plan({id,seed:id===0?2578:seed,choose:id===first?choose:undefined,entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}))
  }
  return rooms
}
const dice=random(842243)
function browser(local){
  const values=new Map()
  return {
    crypto:{getRandomValues(a){a[0]=dice()*2**32;return a}},
    history:{state:{keep:true},replaceState(state){this.state=state}},
    get sessionStorage(){
      if(local)throw new Error('Storage disabled')
      return {getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}
    }
  }
}
function cycle(tab){
  const picks=entrances.map(()=>opening(new URLSearchParams('wide'),tab))
  assert.equal(new Set(picks.map(p=>p.name)).size,entrances.length)
  return picks
}
for(const local of [false,true]){
  const tab=browser(local)
  let prev
  for(let i=0;i<80;i++){
    for(const p of cycle(tab)){
      assert.ok(p.shuffle&&p.name!==prev)
      assert.ok(!classicRooms.includes(prev)||!classicRooms.includes(p.name))
      prev=p.name
    }
  }
  assert.ok(tab.history.state.keep)
  const pinned=opening(new URLSearchParams('start=door&seed=2578'),tab)
  assert.equal(pinned.shuffle,false)
  assert.equal(pinned.first,1)
  assert.deepEqual(opening(new URLSearchParams('start=door&seed=2578'),tab),pinned)
  assert.equal(opening(new URLSearchParams('seed=0'),tab).first,0)
}
// Use the renderer's vertical basis and widest portrait field of view.
// The centre of the latch must be below the image for both pulls.
function checkFraming(room,f,label){
  const bar=room.kind==='shutter'
  const dx=(bar?room.entry:f.contactX)-f.x
  const dy=(bar?room.custom.dead-.252:f.contactY)-f.y
  const dz=(bar?1.055:.996)-f.z
  const a=Math.sin(f.yaw),b=Math.cos(f.yaw),c=Math.sin(f.pitch),d=Math.cos(f.pitch)
  const e=Math.sin(f.roll),g=Math.cos(f.roll)
  const front=(a*dx+b*dy)*d+c*dz
  const up=-(a*dx+b*dy)*c*g+(-b*dx+a*dy)*e+d*g*dz
  const height=up*f.zoom/(front*.99)
  assert.ok(front<=0||height< -1.05,label+' exposed latch '+height+' at '+f.touch)
}
let tested=0,pulls=0
for(const mild of [false,true]){
  globalThis.matchMedia=()=>({matches:mild})
  for(const p of cycle(browser(false))){
    const {first,seed,name}=p,rooms=route(p),room=rooms.find(w=>w.id===first)
    const label=name+' '+seed,events=[]
    const walk=walker(seed,(type,d)=>{if(type==='route')events.push(d.kind)},first,true)
    let f,contacts=0,previous
    for(let i=0;i<50*240;i++){
      f=walk.advance(.02,rooms)
      assert.ok(Number.isFinite(f.x+f.y+f.z+f.yaw+f.roll+f.pitch),label)
      if(!i)assert.ok(reach(room,f.x,f.y,f.yaw)>3,label+' starts facing a wall')
      if(f.id!==first)break
      if(previous)assert.ok(Math.hypot(f.x-previous.x,f.y-previous.y)<.2,label+' discontinuity')
      previous=f
      for(const b of room.walls){
        const d=Math.hypot(Math.max(0,b.x-f.x,f.x-b.X),Math.max(0,b.y-f.y,f.y-b.Y),Math.max(0,b.z-f.z,f.z-b.Z))
        assert.ok(d>.13,label+' hit a wall')
      }
      if(f.touch>=0&&f.touch<=.91){checkFraming(room,f,label);contacts++}
    }
    assert.equal(f.id,first+1,label+' did not exit')
    if(name==='hotel'||name==='door'){
      const cue=name==='door'?'barred':'bolt'
      assert.deepEqual(events.filter(k=>k===cue||k==='sleeve'),['sleeve',cue],label)
      assert.ok(contacts>=44,label+' incomplete door action')
      pulls+=2
    }
    tested++
  }
}
console.log({tested,pulls,entrances:entrances.length})
