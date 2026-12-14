import assert from 'node:assert/strict'
import {luggageSchedule} from './dist/luggage.js'
import {plan,random} from './dist/plan.js'
import {noticeSpots} from './dist/notice.js'
const samples=Number(process.argv[2]||5000),r=random(13)
const list=new Set()
let corners=0,worst=100,loads=0
for(let seed=0;seed<samples;seed++){
  const prop={variant:{seed,fullness:seed%9?r():0,width:.86+.14*r()}}
  const cart=luggageSchedule(prop)
  assert.deepEqual(cart,luggageSchedule(prop))
  if(!prop.variant.fullness)assert.equal(cart.list.length,0)
  const boxes=[]
  for(const q of cart.list){
    const c=Math.cos(q.angle),s=Math.sin(q.angle)
    let x=1,X=-1,y=1,Y=-1
    for(const i of [-1,1])for(const j of [-1,1]){
      const u=i*(q.w*.5+.004),v=j*(q.d*.5+.004)+(j<0&&q.kind==='cloth'?-.032:j<0&&q.kind==='pilot'?-.02:0)
      const a=q.x+c*u+s*v,b=q.y+c*v-s*u
      const gap=Math.min(cart.D-.027-Math.abs(a),.313-Math.abs(b))
      worst=Math.min(worst,gap)
      assert(gap>=-.001,seed+' overhang '+gap)
      x=Math.min(x,a);X=Math.max(X,a);y=Math.min(y,b);Y=Math.max(Y,b);corners++
    }
    for(const box of boxes)assert(X<box.x||box.X<x||Y<box.y||box.Y<y,seed+' cases touch')
    boxes.push({x,y,X,Y})
    list.add(q.kind);loads++
  }
}
assert.equal(list.size,4)
let posters=0
const range=new Set()
for(let seed=0;seed<24;seed++){
  const spec={id:13,seed,choose:'reception',controls:{layout:'linked',ornament:1,density:1}}
  const room=plan(spec)
  const a=noticeSpots(room)
  assert.deepEqual(a,noticeSpots(room))
  for(const q of a){
    assert(room.walls.some(b=>b.edge===q.edge&&Math.max(b.X-b.x,b.Y-b.y)>q.w+.2))
    range.add(q.art);posters++
  }
  assert(!noticeSpots({...room,profile:{...room.profile,density:0}}).length)
  assert(!noticeSpots({...room,profile:{...room.profile,classic:true}}).length)
}
assert.equal(range.size,4)
console.log({samples,loads,corners,worst,posters,range:[...range]})
