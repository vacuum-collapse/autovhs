import assert from 'node:assert/strict'
import {bench} from './art/audio/bench.mjs'
import {transmission,reflections} from './dist/acoustic.js'

const near=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} vs ${b}`)
let windows=0,piers=0,jambs=0,sealed=0
for(const seed of [48,52,1,2592]){
  const b=bench('school',seed,'panic=0&drift=1&zoom=1&layout=original')
  const r=b.room,c=r.custom
  const forward=(t,z)=>({x:t*c.sign,y:14.81,z,yaw:0,id:r.id,kind:r.kind})
  const ray=(t,z)=>{
    const f=forward(t,z)
    return transmission({...f,y:17},f,b.rooms)
  }
  const open=ray(c.turn,1.55)
  near(open.loss,0)
  near(open.glass,0)
  jambs++
  const panes=c.crossing?.panes
  if(seed===2592){
    assert.equal(panes,undefined)
    near(ray(0,1.55).glass,1)
    near(ray(0,2.52).glass,0)
    continue
  }
  const window=(t,z)=>{
    const a=ray(t,z)
    near(a.glass,1)
    near(a.loss,0)
    assert(a.hz<open.hz&&a.gain<open.gain)
    const f=forward(t,z)
    const rear={...f,y:16.87}
    near(reflections(f,r)[2].delay,(2*(15.88-f.y)+.12)/343)
    near(reflections(rear,r)[3].delay,(2*(rear.y-15.88)+.12)/343)
    windows++
    return a
  }
  const pier=(t,z,pane)=>{
    const a=ray(t,z)
    near(a.glass,0)
    assert(a.loss>1.3&&a.hz<pane.hz&&a.gain<pane.gain)
    const f=forward(t,z)
    near(reflections(f,r)[2].delay,(2*(15.8-f.y)+.12)/343)
    piers++
  }
  if(seed===1){
    assert.deepEqual(panes,[])
    pier(0,1.55,open)
    sealed++
    continue
  }
  let edge=-10.7
  for(const p of panes){
    const t=(p.left+p.right)*.5
    const a=window(t,1.55)
    pier(t,p.bottom-.1,a)
    pier(t,p.top+.1,a)
    if(p.left-edge>.35)pier((edge+p.left)*.5,1.55,a)
    edge=p.right
  }
}
// The later entrance turns the corner and seals the old observation
// door. Sound can still reach the passage through the new end opening.
for(let seed=0;seed<64;seed++){
  const b=bench('school',seed,'panic=0&drift=1&zoom=1')
  const r=b.room,c=r.custom,entry=c.crossing?.inlet
  if(entry?.frontage!=='end')continue
  const f={x:c.sign*19.412,y:entry.door,z:1.55,yaw:0,id:r.id,kind:r.kind}
  const a=transmission({...f,x:c.sign*17.66},f,b.rooms)
  near(a.loss,0)
  near(a.glass,0)
  const g={...f,x:c.sign*c.turn,y:14.81}
  assert(transmission({...g,y:17},g,b.rooms).loss>.6)
  jambs++
  break
}
assert.equal(jambs,5)
assert(windows>=4&&piers>2*windows&&sealed===1)
console.log({windows,piers,jambs,sealed})
