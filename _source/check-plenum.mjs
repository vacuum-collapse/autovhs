import assert from 'node:assert/strict'
import {roomField} from './dist/field.js'
import {makeRoomTone} from './dist/room-tone.js'
import {makeRecorder} from './dist/recorder.js'

// The blade profile, spacing and elevation are the real ceiling dimensions.
const f={id:1,kind:'columns',x:0,y:5,z:1.55,yaw:0,roll:0,pitch:0,t:0,zoom:1,
  lit:1,stress:0,run:0,hush:0,blink:0,blackout:0,duck:0,power:[1,1,1,1]}
const vent={x:0,y:5,z:2.734,energy:0,type:'vent'}
const room={id:1,kind:'columns',depth:20,walls:[],lights:[vent]}
function field(y,x=0,z=f.z,r=room){
  return roomField({...f,x,y,z},[r])
}
const free=field(6.42),closed=field(3.58),under=field(5)
assert.equal(free.draft,closed.draft)
assert(free.register>.92&&closed.register>.92)
assert(free.shade<.06&&closed.shade>.891)
assert(under.shade>.5&&under.shade<.63)
assert(field(6.42,3).shade>free.shade)
const openCeiling=field(5,0,f.z,{...room,lights:[{...vent,type:'hole'}]})
assert(openCeiling.draft>0&&openCeiling.register===0&&openCeiling.shade===0)
const plugged=field(5,0,f.z,{...room,lights:[]})
assert(plugged.draft===0&&plugged.shade===0)
let rays=0,worst=0
for(const z of [.74,1.52,2.067,2.734,3.012]){
  let last
  for(let i=0;i<=2000;i++){
    const q=field(i*.01,.12,z)
    assert(q.shade>=0&&q.shade<=q.register&&q.register<1)
    if(last)worst=Math.max(worst,Math.abs(last.shade-q.shade))
    last=q
    rays++
  }
}
assert(worst<.021)
const enter={...room,id:2,lights:[]}
const side=roomField({...f,y:20},[{...room,lights:[{...vent,y:19}]},enter])
const after=roomField({...f,id:2,y:0},[{...room,lights:[{...vent,y:19}]},enter])
for(const k of ['shade','draft','register','windHz'])assert.equal(side[k],after[k])

// Separate hiss and return paths. Adding furniture changes the air reached
// through the room without changing pressure at the intake or tape head.
let draws=0
const blocks=[],value=x=>({value:x})
const node=(dest,type)=>({dest,type,gain:value(0),frequency:value(0),detune:value(0),
  pan:value(0),start(){},connect(){}})
const env={
  seed:841,
  noise(dest){const n=node(dest,'source');blocks.push(n);return n},
  filter(type,hz,q,dest){const n=node(dest,type);n.frequency.value=hz;blocks.push(n);return n},
  gain(vol,dest){const n=node(dest,'gain');n.gain.value=vol;return n},
  oscillator(type,hz,dest){return node(dest,type)},
  nudge(target,x,lag){assert(lag>0&&Number.isFinite(x));target.value=x},
  pan(p,dest){const n=node(dest,'pan');n.pan.value=p;return n},
  wobble(){},uni(a,b){draws++;return a+(b-a)*.5},
  master:node(),treble:node(),atmo:node(),ballast:node(),early:node(),glow:node(),air:node()
}
const update=makeRoomTone(env)
assert.equal(draws,31)
const shelf=blocks.find(b=>b.type==='highshelf')
const beds=blocks.filter(b=>b.type==='source')
assert.equal(beds.length,5)
assert.equal(shelf.dest,env.air)
for(const v of beds.slice(0,4))assert.equal(v.dest.dest.dest.dest,shelf)
const tape=beds[4].dest.dest
assert.equal(tape.dest.dest,env.master)
const level=tape.gain.value
const hard=field(5,0,f.z,{...room,profile:{material:'tile',density:0,clutter:0}})
const soft=field(5,0,f.z,{...room,profile:{material:'yellow',density:1,clutter:1}})
update(f,hard,undefined,0,true)
const upper=shelf.gain.value
update(f,soft,undefined,0,true)
assert(shelf.gain.value<upper-2)
assert.equal(tape.gain.value,level)
assert.equal(draws,31)
const recorder=makeRecorder(env)
const grille=blocks.filter(n=>n.type==='bandpass').find(q=>q.frequency.value===1520)
recorder.update(f,0,free,1,true)
const peak=grille.frequency.value,wind=grille.dest.gain.value
recorder.update(f,.41,closed,1,false)
assert(grille.frequency.value<peak*.81&&grille.dest.gain.value<wind*.73)
recorder.update(f,.82,openCeiling,1,false)
assert.equal(grille.dest.gain.value,.027)
console.log({rays,worst,loss:[upper,shelf.gain.value],beds:beds.length})
