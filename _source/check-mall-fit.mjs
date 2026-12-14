// node check-mall-fit.mjs
// Test assembly before the expensive ray and walk probes in check-mall.
import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {fountainHardware,tossedChange} from './dist/mall-court.js'
import {precinctPalette} from './dist/mall-light.js'
import {workshop} from './dist/library-craft.js'
import {windowDressing} from './dist/mall-window.js'
import {printUV} from './dist/printing.js'

const {sin,cos,hypot,abs,min,max}=Math
function layout(seed,controls){
  const {first,choose}=opening(new URLSearchParams({seed,start:'mall'}),{})
  const next=itinerary(seed,first,choose,controls)
  const before=plan({id:first-1,seed})
  return plan({seed,id:first,choose:next(first),part:next.part(first),entry:before.exit,last:before.kind,controls})
}
const lightCounts=new Set(),styles=new Set(),codes=new Set(),directions=new Set()
let halls=0,coins=0,flexes=0,racks=0,prints=0
function fit(room){
  const c=room.custom,f=c.fountain,p=room.profile
  const h=fountainHardware(c,p),change=tossedChange(c,p,h)
  assert.deepEqual(h,fountainHardware(c,p))
  assert.deepEqual(change,tossedChange(c,p))
  assert.ok(h.plate>0&&h.plate<.002,'bed occludes the planar target')
  const points=[]
  for(const d of [...h.lights,...h.drains]){
    const x=d.y*sin(d.a),y=d.y*cos(d.a)
    assert.ok(hypot(x,y)+.198<(f.r-.26)*cos(Math.PI/f.sides),'fitting intersects basin')
    assert.ok(points.every(q=>hypot(x-q[0],y-q[1])>.39),'fittings collide')
    points.push([x,y])
    if(!d.flex)continue
    for(const [x,y,z] of d.flex){
      assert.ok(z>=.009&&z<.118,'unsupported flex')
      assert.ok(hypot(x,y)<d.y+.04)
    }
    const [u,v,z]=d.flex[0], [a,b,t]=d.flex.at(-1)
    assert.ok(hypot(u,v-.454,z-.067)<.02,'branch disconnected')
    assert.ok(hypot(a,b-d.y,t-.093)<.062,'lamp disconnected')
    flexes++
  }
  for(const [i,{x,y,radius:r}] of change.entries()){
    assert.ok(hypot(x,y)+r<(f.r-.24)*cos(Math.PI/f.sides))
    assert.ok(hypot(x,y)-r>.54)
    assert.ok(points.every(q=>hypot(x-q[0],y-q[1])>.19+r),'coin under lamp or drain')
    for(let j=0;j<i;j++){
      const q=change[j]
      assert.ok(hypot(x-q.x,y-q.y)>r+q.radius,'coin intersection')
    }
    coins++
  }
  if(!p.clutter)assert.equal(change.length,0)
  lightCounts.add(h.lights.length)
  styles.add(h.style)
  directions.add(c.sign)
  halls++
}
const sheets=Array.from({length:6},(_,i)=>[printUV('card'+i,0,0),printUV('card'+i,1,1)])
function display(room,s){
  if(s.hero)return
  const width=s.open,d=2.337-s.inset
  let index=0,faces=0
  // Local coordinates are relative to the actual display glass.
  function bound([x,y,z]){
    if(abs(x)>width*.5+.0001||y<0||y>d+.0001||z<-.002||z>2.432){
      assert.fail([s.seed,s.family,s.near?'near':'far',width,d,x,y,z].join(' '))
    }
  }
  const api={
    light:()=>[1,1,1],
    vert(q,n,m,u,v){
      bound(q)
      if(s.near&&s.family==='gifts'&&(m===600||m===601)){
        assert.ok(u>0&&u<1&&v>0&&v<1)
        const id=sheets.findIndex(([[x,y],[X,Y]])=>x<=u&&u<=X&&y<=v&&v<=Y)
        assert.ok(id>=0,'card inset sampled outside sheet')
        codes.add(id)
        prints++
      }
      return index++
    },
    quad(){faces++},decal(){},letter(){},
    face(q,a,b,n,m){
      if(m===15)return
      bound(q)
      bound(q.map((v,i)=>v+a[i]+b[i]))
    },
    rounded(q,half,r,point){
      for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1]){
        bound(point([q[0]+i*half[0],q[1]+j*half[1],q[2]+k*half[2]]))
      }
    },
    tube(a,b){bound(a);bound(b)}
  }
  const g=workshop(room,api,()=>[1,1,1],precinctPalette(room))
  windowDressing(g,s,width,d)
  if(room.profile.density===1)assert.ok(faces>1,'unstocked '+s.family)
  if(room.profile.density===0)assert.equal(faces,0)
  racks++
}

for(const seed of [2592,13,12,...Array.from({length:80},(_,i)=>i*787+1)]){
  for(const d of [null,0,1]){
    const controls=d==null?{}:{density:d,clutter:d,disorder:d,complexity:d,ornament:d}
    const room=layout(seed,controls)
    fit(room)
    for(const s of room.custom.stores)display(room,s)
  }
}
assert.deepEqual([...lightCounts].sort(),[2,3,4])
assert.deepEqual([...styles].sort(),[0,1,2])
assert.equal(directions.size,2)
assert.equal(codes.size,6)
console.log({halls,coins,flexes,racks,prints:prints/4,artworks:codes.size})

