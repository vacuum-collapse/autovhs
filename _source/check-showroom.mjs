// Run node check-showroom.mjs. Test physical support in the wire racks,
// sightlines into the second display and the walk beside the last bed.
import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {build} from './dist/build.js'
import {profileKeys} from './dist/profile.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {fullLens} from './test-telephoto.mjs'
import {rays,dot} from './mesh-rays.mjs'

let cartons=0,stages=0,shots=0,headroom=0,maxCover=0,frames=0,peak=0,passes=0,pressure=0
const sides=new Set(),styles=new Set(),stock=new Set()
function checkShelf(c){
  assert.equal(c.racks.length,6)
  for(const shelf of c.racks){
    const stack=new Map()
    for(const p of shelf.cartons){
      const lane=p.level*10+p.lane
      if(shelf.ID===2&&p.level===1)assert.ok(p.width>1.68&&p.length>.764)
      if(shelf.ID===2&&p.level===2)assert.ok(p.width>2.112&&p.length>.39)
      const ca=Math.cos(p.a),sa=Math.abs(Math.sin(p.a))
      const halfWidth=.5*(p.width*ca+p.length*sa)
      const halfDepth=.5*(p.length*ca+p.width*sa)
      assert.ok(Math.abs(p.u)+halfWidth<shelf.pickup/2-.051)
      assert.ok(Math.abs(p.d)+halfDepth<.491)
      const lower=stack.get(lane)
      if(lower){
        const x=p.u-lower.u,y=p.d-lower.d
        assert.ok(Math.abs(x*Math.cos(lower.a)+y*Math.sin(lower.a))<lower.width*.5)
        assert.ok(Math.abs(y*Math.cos(lower.a)-x*Math.sin(lower.a))<lower.length*.5)
        assert.ok(Math.abs(lower.z+lower.thick-p.z)<1e-8,'unsupported package')
      }else assert.ok(Math.abs(p.z-(.245+.845*p.level))<1e-8)
      for(const [key,q] of stack)if(key!==lane&&q.level===p.level){
        const half=Math.abs(Math.sin(q.a))*q.length*.5+Math.cos(q.a)*q.width*.5
        assert.ok(Math.abs(q.u-p.u)>half+halfWidth,'intersecting cartons')
      }
      assert.ok(p.z+p.thick-.245-.845*p.level<.753)
      stack.set(lane,p)
      cartons++
    }
  }
  stages++
}
function frame({x,y,z,roll,yaw,pitch,zoom},p){
  const a=Math.sin(yaw),b=Math.cos(yaw),s=Math.sin(pitch),t=Math.cos(pitch),
    q=Math.sin(roll),r=Math.cos(roll)
  const ray=[p.x-x,p.y-y,p.z-z]
  const depth=dot([a*t,b*t,s],ray)
  assert.ok(depth>0)
  const left=dot([b*r-a*s*q,-a*r-b*s*q,t*q],ray)
  const high=dot([-a*s*r-b*q,-b*s*r+a*q,t*r],ray)
  const occupancy=Math.max(Math.abs(left)*.75,Math.abs(high))*zoom/(.567*depth)
  maxCover=Math.max(maxCover,occupancy)
  return occupancy
}
// At full pressure, measure the depth of the hollow against the intact
// cut. A coarse flat mattress would stick through the moving fabric.
function compression({custom:c,v,i,opaque},before){
  const small=[],indices=[],ids=new Map()
  for(let n=0;n<opaque;n+=3){
    const m=v[i[n]*12+6]
    if(m<354||m>356)continue
    for(let k=n;k<n+3;k++){
      const j=i[k]*12
      if(!ids.has(j)){
        ids.set(j,small.length/12)
        const x=v[j]-c.ball.x,y=v[j+1]-c.ball.y
        const u=Math.max(0,Math.min(1,(v[j+2]-.284)/.188))
        const sink=m===356?u*u*(3-2*u):1
        const load=.138*Math.exp(-x*x*11.62-y*y*9.17)
        const tail=.034*Math.exp(-22*(x+.042*c.sign)**2-7.1*(y-.24)**2)
        small.push(...v.subarray(j,j+12))
        small[small.length-10]-=sink*(load+tail)
      }
      indices.push(ids.get(j))
    }
  }
  const after=rays({v:small,i:indices,opaque:indices.length})
  for(const u of [-.22,-.11,0,.11,.22])for(const d of [-.117,0,.067,.117]){
    const x=c.ball.x+u,y=c.ball.y+d
    const a=before([x,y,.905],[x,y,.18]),b=after([x,y,.905],[x,y,.18])
    assert.equal(a?.m,354,'duvet must be visible at rest')
    assert.equal(b?.m,354,'springs broke the cover')
    const drop=(b.t-a.t)*.725
    assert.ok(drop>(u||d?.059:.145)&&drop<.168,'unexpected pressure '+drop)
    pressure++
  }
}
function full(seed,entry,value,material){
  const {first,choose}=opening(new URLSearchParams({seed,start:'showroom'}),{})
  assert.equal(choose,'showroom')
  const controls=value==null?{}:Object.fromEntries(profileKeys.map(k=>[k,value]))
  // The furniture closeups need an uninterrupted walk past each set.
  controls.panic=0
  if(material)controls.material=material
  const order=itinerary(seed,first,choose,controls)
  const prev=plan({id:first-1,seed,choose:order(first-1),part:order.part(first-1)})
  const args={id:first,seed,entry:entry??prev.exit,choose:order(first),part:order.part(first),controls}
  const room=build(args),next=plan({id:first+1,seed,entry:room.exit,choose:'gallery'})
  const {custom:c}=room
  assert.equal(room.kind,'showroom')
  assert.deepEqual(c,plan(args).custom)
  assert.equal(c.displays.length,4)
  assert.equal(c.tubes.length,9)
  assert.equal(c.rod.y,c.win)
  assert.ok(room.large&&Math.abs(room.depth-37.2)<.01)
  assert.ok(Math.min(...c.walls.map(q=>q[0]))>-room.width&&Math.max(...c.walls.map(q=>q[2]))<room.width)
  if(value===0)assert.ok(c.racks.every(b=>b.cartons.length===0))
  if(value===1)assert.ok(c.racks.reduce((acc,b)=>acc+b.cartons.length,0)>84)
  peak=Math.max(peak,room.v.length/12)
  styles.add(c.style);sides.add(c.sign)
  checkShelf(c)
  let curtain=0,bed=0,card=0,copy=0
  for(let i=0;i<room.v.length;i+=12){
    const m=room.v[i+6]
    if(m===348)curtain++
    if(m===354)bed++
    if(m===352)card++
    if(m===353)copy++
  }
  assert.ok(curtain>=3000&&bed>=2200&&card>250&&card===copy)
  const cast=rays(room)
  compression(room,cast)
  for(const mild of [false,true]){
    globalThis.matchMedia=()=>({matches:mild})
    const heard=[]
    const walk=fullLens(seed,(key,data)=>{if(key==='route')heard.push(data.kind)},first)
    const expected=['swingCard','partCurtain','untuck','pickup']
    const moments=[1.29,2.59,24.51,27.87,28.94,29.52,49.29,50.96,51.61]
    const observed=new Set()
    let last,reached=false,check=0
    const hz=mild?37:72
    for(let i=0;i<84*hz;i++){
      const p=walk.advance(1/hz,[prev,room,next])
      if(p.id!==first){reached=true;break}
      const {x,y,z,t,action,encounter}=p
      const msg=seed+' at '+t.toFixed(2)+' ('+x.toFixed(2)+', '+y.toFixed(2)+')'
      if(last)assert.ok(Math.hypot(x-last.x,y-last.y,z-last.z)<.19,msg+' discontinuity')
      last=p
      frames++
      if(i%Math.round(hz/2)===0&&y<room.depth-.31&&y>.31){
        for(const [u,v] of [[x,y],[x-.29,y],[x+.29,y],[x,y-.27],[x,y+.27]]){
          const q=cast([u,v,1.988],[u,v,-.081])
          assert.ok(q&&q.t*2.069>1.952,msg+' headroom / floor '+JSON.stringify(q))
          headroom++
        }
      }
      if(!expected.includes(action)||p.speed>.02)continue
      observed.add(action)
      if(action==='pickup'&&p.zoom>2.61){
        if(!check){
          assert.ok(frame(p,c.pad)<.66,msg+' quantity off camera')
          const q=cast([x,y,z],[c.pad.x-c.sign*.023,c.pad.y,c.pad.z])
          assert.equal(q?.m,20,msg+' order obstructed '+JSON.stringify(q))
          shots++
        }
        check++
      }
      if(!moments.length||encounter<moments[0])continue
      const moment=moments.shift()
      const why=msg+' '+action+' @ '+encounter.toFixed(2)
      assert.ok(encounter-moment<.05,why+' missed cue')
      const target=moment<4?c.card:moment<27?{...c.rod,z:1.425}:moment<36?c.copyCard:c.mattress
      assert.ok(frame(p,target)<.84,why+' aim')
      const to=target===c.card?[target.x,target.y+.021,target.z]:
        target===c.copyCard?[target.x-c.sign*.021,target.y,target.z]:
        target===c.mattress?[target.x,target.y,target.z-.124]:
        [target.x-c.sign*.262,target.y,target.z]
      const hit=cast([x,y,z],to,target===c.copyCard?348:undefined)
      const required=target===c.card?350:target===c.copyCard?351:target===c.mattress?354:348
      assert.equal(hit?.m,required,why+' obstructed '+JSON.stringify(hit))
      shots++
    }
    assert.ok(reached)
    assert.equal(moments.length,0)
    assert.ok(check>hz*.61,'quantity was not legible long enough')
    assert.deepEqual([...observed],expected)
    assert.deepEqual(heard.filter(k=>expected.includes(k)),expected)
    passes++
  }
}

for(const seed of Array.from({length:64},(_,i)=>i)){
  const variant=clutter=>plan({id:13,seed,choose:'showroom',controls:{density:clutter,clutter,disorder:1}})
  const empty=variant(0),full=variant(1)
  assert.deepEqual(empty.path,full.path)
  assert.deepEqual(empty.custom.walls,full.custom.walls)
  assert.deepEqual(empty.custom.stops,full.custom.stops)
  assert.ok(empty.custom.racks.every(r=>!r.cartons.length))
  checkShelf(full.custom)
  stock.add(full.custom.order)
}
assert.ok(stock.size>60)
for(const args of [[1996],[2592],[3],[304], [0,-9,0,'paint'],[1,9,1,'tile'],[812641,0,1,'wood'],[4294967295,3]])full(...args)
delete globalThis.matchMedia
assert.equal(styles.size,4)
assert.equal(sides.size,2)
assert.ok(peak<320000)
console.log({passes,shots,headroom,frames,peak,maxCover,stages,cartons,pressure,styles:styles.size})

