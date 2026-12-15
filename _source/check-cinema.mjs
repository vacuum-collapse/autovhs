// Run node check-cinema.mjs. Test the return of every called seat, the
// projectionist's sightline and floor clearance in both directions.
import assert from 'node:assert/strict'
import {plan} from './dist/plan.js'
import {build} from './dist/build.js'
import {profileKeys} from './dist/profile.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {fullLens} from './test-telephoto.mjs'
import {seatSite,tipAngle,seatRest,stalls,cinemaHeight} from './dist/cinema.js'
import {rays,dot} from './mesh-rays.mjs'
import {printUV} from './dist/printing.js'

let frames=0,stills=0,moves=0,headroom=0,maxCover=0,peak=0,seats=0,walks=0
const sides=new Set(),styles=new Set(),walls=new Set(),errors=[]
function ok(valid,msg){if(!valid)errors.push(msg)}
function frame({x,y,z,roll,yaw,pitch,zoom},p){
  const a=Math.sin(yaw),b=Math.cos(yaw),s=Math.sin(pitch),t=Math.cos(pitch),
    q=Math.sin(roll),r=Math.cos(roll)
  const ray=[p.x-x,p.y-y,p.z-z]
  const depth=dot([a*t,b*t,s],ray)
  const left=dot([b*r-a*s*q,-a*r-b*s*q,t*q],ray)
  const high=dot([-a*s*r-b*q,-b*s*r+a*q,t*r],ray)
  const cover=Math.max(Math.abs(left)*.75,Math.abs(high))*zoom/(.567*depth)
  maxCover=Math.max(cover,maxCover)
  return depth>0?cover:Infinity
}
function pair(c){
  assert.ok(c.rows.length>=7&&c.rows.length<=11)
  assert.ok(c.returns.length===5&&c.repeats.length===5)
  assert.equal(c.place,c.row+String(c.returns[4].number).padStart(2,'0'))
  let count=0,last
  for(const row of c.rows){
    if(last)assert.ok(row.v-last.v>.731)
    last=row
    for(const s of [-1,1])for(let i=0;i<row.count;i++){
      const a=seatSite(c,row,s,i),b=seatSite(c,row,s,i,true)
      assert.ok(Math.abs(a.u)<c.width-1.42)
      assert.ok(Math.abs(a.u)>=c.aisle+.256)
      assert.equal(a.z,stalls(c,a.v)+.416)
      assert.equal(a.z,b.z)
      assert.equal(a.number,b.number)
      assert.ok(Math.abs((b.x-c.rearX)*c.sign-a.y+c.rear)<1e-10)
      assert.ok(Math.abs((b.y-c.rearY)*c.sign+a.u)<1e-10)
      assert.equal(Math.sign(b.nx),row.i===c.focus?-c.sign:c.sign)
      assert.ok(a.ny>.94)
      count++
    }
  }
  assert.ok(count>=96&&count<=230)
  return count
}
function movement({custom:c,v}){
  let moving=0,match=new Set()
  for(let i=6;i<v.length;i+=12){
    if(v[i]!==462&&v[i]!==464)continue
    const code=Math.floor(v[i+2]),phi=Math.floor(code/32)/192
    const rise=(code-Math.floor(code/32)*32+64)/144
    const second=Math.abs(phi)>1
    const start=Math.floor(v[i+1])/144+(second?1.6:0)
    const p=(second?c.repeats:c.returns).find(q=>Math.abs(q.start-start)<.00001)
    assert.ok(p&&rise===p.rise&&Math.abs(phi-p.phi)<.003,'packed hinge phase')
    const u=v[i+1]-Math.floor(v[i+1])-.19,t=v[i+2]-code-.191
    assert.ok(Math.abs((v[i-6]-p.x)*p.nx+(v[i-5]-p.y)*p.ny-u)<.0001)
    assert.ok(Math.abs(v[i-4]-p.z-t)<.001)
    moving++
    match.add(start)
  }
  assert.ok(moving>1400)
  assert.equal(match.size,10)
  for(const p of c.returns){
    assert.equal(tipAngle(-.1,p.rise),0)
    assert.ok(Math.abs(tipAngle(p.rise,p.rise)-seatRest)<1e-6)
    const y=[0,1,2,3].map(i=>seatRest-tipAngle(p.rise+Math.PI*(i+.5)/22.18,p.rise))
    for(let i=1;i<4;i++)assert.ok(y[i]>0&&y[i]<y[i-1]*.34)
    assert.ok(p.start+p.rise<6.276)
    moves++
  }
}
let cassettes=0,spools=0,plans=0
function reelAxes({custom:c,v,kind}){
  const small=kind==='assembly',m=small?475:476,hub=[0,0]
  for(let k=6;k<v.length;k+=12){
    if(v[k]!==m)continue
    const a=v[k+1],b=v[k+2],feed=b>1
    const u=small?8.68+(feed?.247:-.247):c.gate.x+c.sign*(feed?-.019:-.038)
    const z=small?1.074+(feed?.491:.482):c.upper+(feed?2.284:.574)
    // Each spoke must turn about the actual shaft in the same room.
    assert.ok(Math.abs((v[k-(small?5:6)]-a)-u)<.00001)
    assert.ok(Math.abs((v[k-4]-b)+(feed?2:0)-z)<.00001)
    hub[+feed]++
  }
  for(const n of hub)assert.ok(n>740)
  spools+=2
}
function printedBills({custom:c,v},cast){
  let count=0
  for(let k=6;k<v.length;k+=12){
    if(v[k]!==602)continue
    const index=Math.floor(count/4),s=count&1,t=(count>>1)&1
    const [u,w]=printUV('cinema'+index,s,t)
    assert.ok(Math.abs(u-v[k+1])<1e-6&&Math.abs(w-v[k+2])<1e-6)
    const [x,y,nx,ny,d,width]=c.posters[index]
    const across=(v[k-5]-y)*nx-(v[k-6]-x)*ny
    assert.ok(Math.abs(across-(s-.5)*width)<.00001)
    assert.ok(Math.abs((v[k-6]-x)*nx+(v[k-5]-y)*ny-d)<.00001)
    count++
  }
  assert.equal(count,16)
  for(const [x,y,nx,ny,d] of c.posters){
    const toward=w=>[x+nx*(d+w),y+ny*(d+w),1.497]
    const centre=cast(toward(.46),toward(-.016))
    assert.equal(centre?.m,602)
    cassettes++
  }
}
function boundaries(){
  const choices=new Set(),styles=new Set(),profile=new Set()
  for(let k=0;k<80;k++){
    const seed=Math.imul(564671,k+19)>>>0
    const entry=k%2?-8.2:8.2
    const args={id:13,seed,entry,choose:'cinema',controls:{complexity:(k%5)/4,density:((k*3)%7)/6}}
    const room=plan(args),c=room.custom
    pair(c)
    assert.ok(c.rearX*c.sign+c.front-c.rear<room.width)
    assert.ok(c.up.end<32.815&&c.down.end<40.838)
    choices.add(c.design);styles.add(c.wallType);profile.add(c.circle)
    plans++
  }
  assert.equal(choices.size,4)
  assert.equal(styles.size,3)
  assert.equal(profile.size,2)
}
function assembly(seed){
  const prev=plan({id:5,seed})
  const room=build({id:6,seed,entry:prev.exit})
  assert.equal(room.kind,'assembly')
  assert.ok(room.v.every(Number.isFinite)&&room.i.every(k=>k<room.v.length/12))
  reelAxes(room)
  assert.deepEqual(room.custom.stops.map(x=>x.type),['projector','screen'])
}
function full(seed,entry,value,material){
  const {first,choose}=opening(new URLSearchParams({seed,start:'cinema'}),{})
  assert.equal(choose,'cinema')
  const controls=value==null?{}:Object.fromEntries(profileKeys.map(k=>[k,value]))
  // Measure each seat and projection cue without interrupting the visit.
  controls.panic=0
  if(material)controls.material=material
  const order=itinerary(seed,first,choose,controls)
  const prev=plan({id:first-1,seed,choose:order(first-1),part:order.part(first-1)})
  const args={id:first,seed,entry:entry??prev.exit,choose:order(first),part:order.part(first),controls}
  const room=build(args),next=plan({id:first+1,seed,entry:room.exit,choose:'gallery'})
  const {custom:c}=room
  assert.equal(room.kind,'cinema')
  assert.deepEqual(c,plan(args).custom)
  assert.ok(room.large&&Math.abs(room.depth-44.4)<.01)
  assert.ok(c.rearX*c.sign+c.front-c.rear<room.width)
  assert.ok(c.up.end<32.815&&c.down.end<40.838)
  assert.ok(c.up.n>c.down.n)
  assert.equal(cinemaHeight(room,room.entry,.301),0)
  assert.ok(Math.abs(cinemaHeight(room,room.exit,c.depth))<.00001)
  styles.add(c.design);sides.add(c.sign);walls.add(c.wallType)
  peak=Math.max(peak,room.v.length/12)
  seats+=2*pair(c)
  movement(room)
  const cast=rays(room)
  reelAxes(room)
  printedBills(room,cast)
  for(const mild of [false,true]){
    globalThis.matchMedia=()=>({matches:mild})
    const heard=[]
    const walk=fullLens(seed,(key,data)=>{if(key==='route')heard.push(data.kind)},first)
    const expected=['boxOffice','tipUp','leader','changeover']
    const cues=[{t:2.294,p:c.ticket,need:478}]
    for(const p of c.returns)cues.push({t:p.start+36.051,p,need:462})
    cues.push({t:75.59,p:c.screen,need:472})
    for(const p of c.repeats)cues.push({t:p.start+120.051,p,need:462})
    const observed=new Set()
    let last,reached=false,check=0
    const hz=mild?37:72
    for(let i=0;i<98*hz;i++){
      const p=walk.advance(1/hz,[prev,room,next])
      if(p.id!==first){reached=true;break}
      const {x,y,z,t,action,encounter}=p
      const msg=seed+' at '+t.toFixed(2)+' ('+x.toFixed(2)+', '+y.toFixed(2)+')'
      if(last)assert.ok(Math.hypot(x-last.x,y-last.y,z-last.z)<.193,msg+' discontinuity')
      last=p
      frames++
      if(i%Math.round(hz/2)===0&&y<room.depth-.31&&y>.31){
        for(const [u,v] of [[x,y],[x-.29,y],[x+.29,y],[x,y-.27],[x,y+.27]]){
          const h=cinemaHeight(room,u,v)
          const hit=cast([u,v,h+1.958],[u,v,h-.114])
          const step=(v>=c.up.y-.277&&v<c.up.end+.277)||(v>=c.down.y-.277&&v<c.down.end+.277)
          ok(hit&&hit.t*2.072>1.958-(step?.112:.041),msg+' floor '+u.toFixed(2)+' '+v.toFixed(2)+' '+JSON.stringify(hit))
          headroom++
        }
      }
      if(!expected.includes(action)||p.speed>.031)continue
      observed.add(action)
      if(action==='boxOffice'&&p.zoom>3.1)check++
      if(!cues.length||encounter<cues[0].t)continue
      const {t:moment,p:b,need}=cues.shift()
      const why=msg+' '+action+' @ '+encounter.toFixed(2)
      ok(encounter-moment<.05,why+' missed cue')
      const target=need===462?{x:b.x+.21*b.nx,y:b.y+.21*b.ny,z:b.z+.073}:b
      const cover=frame(p,target)
      ok(cover<.87,why+' off frame '+cover)
      const to=need===462?[target.x,target.y,target.z-.085]:
        need===478?[target.x+.049*c.sign,target.y+.003,target.z+.008]:[target.x,target.y+.037,target.z]
      const hit=cast([x,y,z],to,need===472?470:undefined)
      ok(hit?.m===need||need===462&&hit?.m===477,why+' expected '+need+' got '+JSON.stringify(hit))
      stills++
    }
    assert.ok(reached)
    assert.equal(cues.length,0)
    assert.ok(check>hz*.61,'ticket was not legible long enough')
    assert.deepEqual([...observed],expected)
    assert.deepEqual(heard,expected)
    walks++
  }
}
boundaries()
assembly(2592)
full(2592)
if(!process.env.QUICK){
  assembly(304)
  full(1996,8.2,0,'tile')
  full(304,-8.2,1,'yellow')
  full(1975,null,1,'wood')
}
console.log({walks,frames,stills,headroom,seats,moves,peak,maxCover,sides,styles,walls,plans,cassettes,spools})
if(errors.length){console.log(errors.slice(0,40));throw Error(errors.length+' failures')}

