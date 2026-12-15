import assert from 'node:assert/strict'
import {build} from './dist/build.js'
import {plan} from './dist/plan.js'
import {opening} from './dist/opening.js'
import {itinerary} from './dist/itinerary.js'
import {parlorPlan} from './dist/upholstery.js'
import {sideboardPlan} from './dist/sideboard.js'
import {phonePlan} from './dist/answer-phone.js'
import {partitionPlan} from './dist/door-casings.js'
import {diningPlan} from './dist/dining.js'
import {printUV} from './dist/printing.js'
import {rays} from './mesh-rays.mjs'

const low={density:0,ornament:0,disorder:0,clutter:0,cleanliness:1,wear:0,lighting:1,age:0}
const high={density:1,ornament:1,disorder:1,clutter:1,cleanliness:0,wear:1,lighting:0,age:1}
const profiles=[{},low,high,{...high,lighting:.64,material:'wood'},
  {...low,density:.39,ornament:.8,clutter:.57,material:'paint'}]
const doors=new Set(),styles=new Set(),cuts=new Set(),pieces=new Set(),dining=new Set()
const names=['lake','tvweek','directory','oats','mint','fresh','envelope','portrait']
const printAreas=names.map(name=>({name,low:printUV(name,0,0),high:printUV(name,1,1)}))
const printed=new Set()
let plans=0,books=0,leans=0,glimpses=0,issues=0,probes=0,meshes=0,peak=0,phones=0,throws=0,leaves=0,letters=0

function layout(room){
  plans++
  const {c,w,start,seat,pass,side:s,bays,long,split,seats}=room.custom
  const p=room.profile,near=parlorPlan(room),cabinet=sideboardPlan(room)
  const {main,reading,table,stack,remote}=near
  const label=p.seed+' '+near.fabric
  assert.deepEqual(parlorPlan(room),near)
  assert.deepEqual(sideboardPlan(room),cabinet)
  styles.add(near.fabric)
  cuts.add(near.frame)
  if(near.blanket){
    throws++
    assert(p.clutter>.188)
    assert(near[near.blanket])
  }
  pieces.add(reading?.count||0)
  assert.equal(!!reading,p.density>.203)
  const door=partitionPlan(room)
  assert.deepEqual(door,partitionPlan(room))
  if(door){
    doors.add(door.finish)
    assert.equal(door.leaves.length,2)
    for(const leaf of door.leaves){
      leaves++
      assert(leaf.tip>.497,label+' centre clearance '+leaf.tip)
      assert([9,13].includes(leaf.tracks.length))
      for(const [i,[u,d]] of leaf.tracks.entries()){
        assert(u*leaf.s>leaf.tip)
        assert(Math.abs(d)<.057)
        if(!i)continue
        const [U,D]=leaf.tracks[i-1]
        assert(Math.abs(Math.hypot(u-U,d-D)-door.length)<1e-8)
      }
    }
  }
  const {answer}=room.custom
  assert.equal(!!answer,!!cabinet.modules)
  if(answer){
    phones++
    assert.equal(answer.triggerY,start+.34)
    assert(Math.abs(s*(answer.x-cabinet.x)-.218)<1e-6)
    assert(Math.abs(s*(answer.y-cabinet.y)-.018)<1e-6)
    assert(answer.y-answer.triggerY>3.9)
    assert(Math.abs(answer.x-seat)>2.24)
    const {toWall}=phonePlan(room)
    // The rotated corners and the contact end of the coil fit on a single case.
    const corners=[[-.115,.129],[-.144,.101],[-.103,.144],[-.147,.057],[-.093,-.064],[-.086,.146]]
    for(const i of [-1,1])for(const j of [-1,1])corners.push([.078*i,.104*j])
    for(const [u,d] of corners){
      const [U,D]=toWall(u,d,0)
      assert(.218+D+.009<.3875&&.218+D-.009>.0385,label+' overhang '+[u,d,U,D])
      assert(.018+Math.abs(U)+.009<.3525*cabinet.modules)
    }
  }
  // Rotated envelope leaves room for both hands of the camera path.
  const dx=main.width*.5*main.ny+.453*Math.abs(main.nx)
  const dy=main.width*.5*Math.abs(main.nx)+.453*main.ny
  const q=(main.x-c)*s
  assert(q-dx>(seat-c)*s+pass*.5+.107,label+' entry')
  if(near.blanket==='main')assert(q-dx-.081>(seat-c)*s+pass*.5+.021,label+' throw clearance')
  assert(q+dx<w-.391,label+' curtain wall')
  assert(main.y-dy>start+.288)
  assert(main.y+dy+.272<table.y-table.b*.5,label+' knees')
  assert(table.y+table.b*.5<long-.619,label+' operator turn')
  if(reading){
    const edge=bays[0].y+bays[0].width*.5
    assert(reading.y-reading.width*.5>edge+.298,label+' curtain')
    assert(reading.y+reading.width*.5<split-.396)
    assert((reading.x-room.custom.door)*s>.922)
  }
  assert.equal(table.z,.452)
  assert.equal(remote.z,table.z)
  assert(Math.abs(remote.x-table.x)<table.w*.5-.135)
  let z=table.z
  for(const [i,t] of stack.entries()){
    issues++
    assert.equal(t.z,z)
    z+=t.t
    assert(t.x+.19<remote.x-.11)
    assert(Math.abs(t.x-table.x)+.187<table.w*.5)
    assert(Math.abs(t.y-table.y)+.187<table.b*.5)
    // Each copy's centre projects inside its predecessor under any yaw.
    if(i)assert(Math.hypot(t.x-stack[i-1].x,t.y-stack[i-1].y)<.104)
  }
  let baseHeight=table.z
  for(const [i,b] of near.mail.entries()){
    letters++
    assert.equal(b.z,baseHeight)
    baseHeight+=b.t
    const radius=Math.hypot(b.w,b.b)*.5
    assert(Math.abs(b.y-table.y)+radius<table.b*.5)
    assert(b.x+radius<remote.x-.11)
    assert(b.y-radius>table.y+.022)
    if(i){
      const a=near.mail[i-1]
      const c=Math.cos(a.yaw),s=Math.sin(a.yaw)
      const dx=b.x-a.x,dy=b.y-a.y
      assert(Math.abs(dx*c+dy*s)<a.w*.38)
      assert(Math.abs(dx*s-dy*c)<a.b*.49)
    }
    for(const a of stack)assert(b.x-radius>a.x+.129)
  }
  for(const [i,b] of cabinet.books.entries()){
    books++
    const base=.705*(b.col-(cabinet.modules-1)*.5)
    const high=b.z+b.h*Math.cos(b.angle)+b.W*Math.sin(b.angle)
    assert(b.u>=base-.325&&b.u+b.W*Math.cos(b.angle)<=base+.325)
    assert(high<(b.row?.654:.368))
    assert(b.depth-b.b>.069&&b.depth<.337)
    if(!b.angle)continue
    leans++
    const prev=cabinet.books[i-1]
    assert.equal(b.row,prev.row)
    assert.equal(b.col,prev.col)
    const tip=b.u-b.h*Math.sin(b.angle)
    assert(Math.abs(tip-prev.u-prev.W)<.00001,label+' unsupported book')
    assert(b.h*Math.cos(b.angle)<=prev.h)
  }
  for(const duplicate of [false,true]){
    if(duplicate&&!bays[1].encore)continue
    const plan=diningPlan(room,duplicate)
    assert.deepEqual(plan,diningPlan(room,duplicate))
    dining.add(plan.shape)
    assert.equal(plan.chairs.length,seats)
    assert.equal(plan.chairs.filter(a=>a.missing).length,Number(duplicate))
    for(const [i,a] of plan.chairs.entries()){
      assert(Math.abs(a.u)+.371<(duplicate?bays[1].width/2:1.415),label+' dining width')
      assert(Math.abs(a.x)-.188>.098)
      for(const b of plan.chairs.slice(i+1)){
        if(a.s===b.s)assert(Math.abs(a.y-b.y)>.558)
      }
    }
  }
  if(bays[1].encore)glimpses++
}

function traceFurniture(room){
  meshes++
  const {v,exit}=room
  const {bays,c,w,split}=room.custom
  peak=Math.max(peak,v.length/12)
  const {table,remote,main,reading,stack,blanket,arm,mail}=parlorPlan(room)
  for(let i=0;i<v.length;i+=12){
    if(v[i+6]!==600&&v[i+6]!==601)continue
    const u=v[i+7],r=v[i+8]
    const art=printAreas.find(({low,high})=>u>=low[0]-.00001&&u<=high[0]+.00001
      &&r>=low[1]-.00001&&r<=high[1]+.00001)
    assert(art,'print outside bleed '+[u,r])
    printed.add(art.name)
  }
  const cab=sideboardPlan(room)
  const trace=rays(room)
  function down(x,y,z,Z,ignore){
    probes++
    const hit=trace([x,y,z],[x,y,Z],ignore)
    assert(hit,'missing surface at '+[x,y,z,Z])
    return [hit.m,z+(Z-z)*hit.t]
  }
  const [m,z]=down(table.x,table.y,.911,.416)
  assert.equal(m,450)
  assert(Math.abs(z-.452)<.00031)
  // Coincident bottom and top faces can win the nearest-hit test in
  // either order. Trace them separately and compare their heights.
  const [under,h]=down(remote.x,remote.y,.4511,.4529,260)
  const [plastic,base]=down(remote.x,remote.y,.4511,.4529,450)
  assert.equal(plastic,260)
  assert(Math.abs(h-base)<.00021)
  assert.equal(under,450)
  assert(Math.abs(h-.452)<.00021)
  const [,r]=down(remote.x,remote.y,.573,.4522)
  assert(r>.466)
  if(stack.length){
    const issue=stack.at(-1),[,cover]=down(issue.x,issue.y,.688,.4523)
    assert(Math.abs(cover-issue.z-issue.t)<.002)
  }
  if(mail.length){
    const sheet=mail.at(-1),[m,z]=down(sheet.x,sheet.y,.531,.4521)
    assert.equal(m,600)
    assert(Math.abs(z-sheet.z-sheet.t)<.0004)
  }
  assert.equal(down(table.x+1.15,table.y,.051,-.002)[0],449)
  for(const piece of [main,reading]){
    if(!piece)continue
    const {x,y,nx,ny,width,count}=piece
    const u=(.5-.5*count)*(width-2*arm+.004)/count
    const hasThrow=blanket===(piece===main?'main':'reading')
    if(hasThrow){
      const U=room.custom.side*(width*.5-arm*.501),D=.111
      const [m,z]=down(x-U*ny+D*nx,y+U*nx+D*ny,1.04,.302)
      assert.equal(m,573)
      assert(z>.644&&z<.799)
    }
    for(const [U,D,lo,hi] of [[u,.206,.366,.891],[u,-.241,.825,.991],[width*.5-.106,.113,.629,.715]]){
      const [m,z]=down(x-U*ny+D*nx,y+U*nx+D*ny,1.04,.302)
      if(m===573&&hasThrow){assert(z>.621&&z<.799);continue}
      assert(m>=444&&m<=448,'seat '+[m,z,U,D])
      assert(z>lo&&z<hi,'seat height '+[z,lo,hi])
    }
  }
  if(room.custom.answer){
    const {x,y,nx,ny}=phonePlan(room)
    const at=(u,d,z=1.069,Z=.826)=>down(x+nx*d-ny*u,y+ny*d+nx*u,z,Z)
    assert.equal(at(-.0577,0)[0],570)
    assert.equal(at(-.0056,-.023)[0],459)
    assert.equal(at(.027,-.066)[0],572)
    assert.equal(at(.012,.042)[0],570)
    for(const i of [-1,1])for(const j of [-1,1]){
      const [m,h]=at(.067*i,.083*j,.825,.829)
      assert([361,570].includes(m)&&Math.abs(h-.826)<.0003)
      const [n,k]=at(.067*i,.083*j,.827,.823)
      assert([361,570].includes(n)&&Math.abs(k-.826)<.0003)
    }
  }
  const {x:X,y:Y}=room.custom.posts[1]
  const [trim,high]=down(X,Y+.162,.03,-.013)
  assert.equal(trim,370)
  assert(high>.011&&high<.015)
  for(const s of [-1,1]){
    const hit=trace([X+s*.488,Y-.374,1.494],[X+s*.488,Y+.48,1.494])
    probes++
    assert.equal(hit,undefined)
  }
  if(cab.clock){
    const {x,y,side}=cab
    const hit=trace([x+side*.463,y+.037*side,1.654],[x,y+.037*side,1.654])
    probes++
    assert.equal(hit?.m,458)
  }
  for(const duplicate of [false,true]){
    const bay=bays[1]
    if(duplicate&&!bay.encore)continue
    const x=duplicate?c+bay.side*(w+bay.depth*.467):exit,y=duplicate?bay.y:split+2.147
    const nx=duplicate?-bay.side:0,ny=duplicate?0:-1
    const at=(u,d)=>down(x-u*ny+d*nx,y+u*nx+d*ny,1.017,.691)
    const plan=diningPlan(room,duplicate)
    const [top,h]=at(0,.587)
    assert.equal(top,452)
    assert(Math.abs(h-(duplicate?.762:.77))<.0004)
    for(const chair of plan.chairs){
      const [m,h]=at(chair.x,chair.d)
      assert.equal(m,chair.missing?453:plan.bowl?369:454)
      assert(h>.763&&h<.855)
    }
  }
}

function sweep(seed,controls,mesh=false){
  // Probe the published floor plan at its original furniture coordinates.
  // check-house-plans follows the rotated suites and relocated tables.
  controls={...controls,layout:'original'}
  const {first,choose}=opening(new URLSearchParams({seed,start:'house'}),{})
  const route=itinerary(seed,first,choose,controls)
  let prev,firstStyle
  for(let id=first-1;id<=first+2;id++){
    const spec={id,seed,choose:route(id),part:route.part(id),controls,
      entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}
    const room=prev=(id===first&&mesh?build:plan)(spec)
    if(id!==first&&id!==first+2)continue
    layout(room)
    const style=[room.custom.home,parlorPlan(room).fabric,diningPlan(room).shape]
    if(id===first){
      firstStyle=style
      if(mesh)traceFurniture(room)
    }else assert.deepEqual(style,firstStyle)
  }
}
for(let n=0;n<320;n++)sweep(Math.imul(0x9e3779b9,n)>>>0,profiles[n%profiles.length])
for(const [i,seed] of [2592,8,2,3,7,10].entries())sweep(seed,profiles[i%profiles.length],true)
assert.equal(styles.size,5)
assert.equal(cuts.size,5)
assert.deepEqual(printed,new Set(names))
assert.equal(doors.size,4)
assert.equal(dining.size,3)
assert.equal(pieces.size,3)
console.log({plans,phones,throws,leaves,letters,books,leans,glimpses,issues,meshes,probes,peak,
  styles:[...styles],cuts:[...cuts],prints:[...printed],doors:[...doors],dining:[...dining],pieces:[...pieces]})

