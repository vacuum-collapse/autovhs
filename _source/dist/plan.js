import {bathBounds} from './learner-plan.js'
import {planClassrooms} from './classrooms.js'
import {classBounds} from './class-graph.js'
import {planEnfilade,enfiladeSize} from './enfilade.js'
import {chooseHatch} from './hatches.js'
import {leasePassage} from './lease.js'
import {officePassage} from './office-plan.js'
import {officeLights,emergencyPower} from './office-light.js'
import {officeOddity,clearEquipment} from './office-alterations.js'
import {planOverflow} from './overflow.js'
import {vacated} from './vacated.js'
import {promenadePlan,promenadeExtent} from './promenade.js'
import {cinemaPlan} from './cinema.js'
import {showroomPlan} from './showroom.js'
import {planCloakroom} from './cloakroom.js'
import {glasshousePlan} from './glasshouse.js'
import {ferryPlan} from './ferry.js'
import {studioPlan} from './studio.js'
import {bowlingPlan} from './bowling.js'
import {alleyBounds} from './bowling-plan.js'
import {surveyPlan} from './survey.js'
import {planBanquet} from './banquet.js'
import {planSalon} from './salon.js'
import {salonSize} from './palier.js'
import {planMall} from './mall.js'
import {planLibrary} from './library.js'
import {planMunicipal} from './municipal.js'
import {roomProfile,dress} from './profile.js'
import {planHouse} from './house.js'
import {planForks} from './forks.js'
import {planBathroom} from './bathroom.js'
import {planLaundry} from './laundry.js'
import {linenBounds} from './linen-plan.js'
import {planSorting} from './sorting.js'
import {planSchool} from './school.js'
import {planAtrium} from './atrium.js'
import {planRamp} from './ramp.js'
import {planDetour} from './detours.js'
import {planPlace} from './places.js'
import {sideTrip} from './turns.js'
import {planPool} from './pool.js'
import {planStairs} from './stairs.js'
import {planConcourse} from './concourse.js'
import {planHotel} from './hotel.js'
import {arrange} from './gaze.js'
/* Right-handed coordinates. Z is height. Each new floor joins the previous
   one at y = 0. Only the camera and a short neighbourhood stay in memory. */
export const H=2.76, W=12, clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export function random(seed){
  return ()=>{let a=seed=(seed+0x6d2b79f5)|0;a=Math.imul(a^(a>>>15),a|1);a^=a+Math.imul(a^(a>>>7),a|61);return ((a^(a>>>14))>>>0)/4294967296}
}
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export function roundPath(points){
  const path=[]
  let length=0,prev
  function mark(x,y){
    if(prev){const d=Math.hypot(prev.x-x,prev.y-y); if(d<.0001)return;length+=d}
    path.push(prev={x,y,s:length})
  }
  mark(...points[0])
  for(let i=1;i<points.length-1;i++){
    const a=points[i-1],b=points[i],c=points[i+1],db=dist(a,b),dc=dist(c,b)
    if(db<.001||dc<.001)continue
    // Two slightly offset doors often have a pair of square corners
    // between them. Rounding them individually leaves a sideways stride,
    // however small the offset. Cross the aisle on one forward curve.
    const d=points[i+2]
    if(d&&dc<=2.32&&a[0]===b[0]&&b[1]===c[1]&&c[0]===d[0]&&b[1]-a[1]>1.8&&d[1]-c[1]>1.8){
      const span=Math.min(.48*db,.48*(d[1]-c[1]),1.52*(b[2]||1.56),1.52*(c[2]||1.56),1.84)
      for(let n=0;n<=36;n++){
        const u=n/36
        mark(b[0]+(c[0]-b[0])*u*u*(3-2*u),b[1]+(2*u-1)*span)
      }
      i++
      continue
    }
    const radius=Math.min(.435*db,.435*dc,b[2]||1.56)
    const p=b.map((x,k)=>x+(a[k]-x)*radius/db),q=b.map((x,k)=>x+(c[k]-x)*radius/dc)
    for(let n=0;n<=18;n++){
      const u=n/18,v=1-u
      mark(v*v*p[0]+2*v*u*b[0]+u*u*q[0],v*v*p[1]+2*v*u*b[1]+u*u*q[1])
    }
  }
  mark(...points.at(-1))
  return {path,length}
}
export function at(room,s){
  const path=room.path
  if(s<0)return [room.entry,s]
  if(s>=room.length)return [room.exit,room.depth+s-room.length]
  let i=0,j=path.length-1
  while(j>i+1){const m=(i+j)>>1;if(path[m].s<=s)i=m;else j=m}
  const a=path[i],b=path[j],u=(s-a.s)/(b.s-a.s)
  return [a.x+u*(b.x-a.x),a.y+u*(b.y-a.y)]
}
function rectDist(x,y,b){return Math.hypot(Math.max(b.x-x,x-b.X,0),Math.max(b.y-y,y-b.Y,0))}
export const classicRooms=['islands','dogleg','reception','archive','switchback','columns','narrow','offices','gallery','blind']
export const openingRooms=['lobby','shutter','cubicles','witness','below','hotel','assembly','narrow','pool','arcade','stairs','undercroft','concourse']
// Only these departures already cover a full, standard-width room.
// A much wider hall may still leave by a two-metre service passage.
const completeWall=new Set([...classicRooms,...openingRooms.filter(k=>k!=='hotel'),
  'house','bathroom','school','ramp','forks','glasshouse'])
export function plan({id,seed,entry=0,last='',chairCount=0,choose,part,controls}){
  let r=random(seed^Math.imul(0x9e3779b9,id+31)),ri=(a,b)=>a+Math.floor(r()*(b-a+1)),side=()=>r()>.5?1:-1
  const types=classicRooms,prologue=openingRooms
  const choices=types.filter(t=>t!==last)
  // The crossing follows the first encounter. Shuffle each later stretch
  // separately so changes to a prop cannot change the whole journey.
  const wings={ferry:ferryPlan,studio:studioPlan,glasshouse:glasshousePlan,bowling:bowlingPlan,promenade:promenadePlan,classrooms:planClassrooms,enfilade:planEnfilade,overflow:planOverflow,cinema:cinemaPlan,showroom:showroomPlan,banquet:planBanquet,cloakroom:planCloakroom,survey:surveyPlan,salon:planSalon,municipal:planMunicipal,mall:planMall,library:planLibrary,forks:planForks,house:planHouse,bathroom:planBathroom,laundry:planLaundry,sorting:planSorting,school:planSchool,atrium:planAtrium,ramp:planRamp,pool:planPool,stairs:planStairs,hotel:planHotel,concourse:planConcourse,
    shutter:planDetour,arcade:planDetour,undercroft:planDetour,assembly:planPlace,cubicles:planPlace}
  function nextWing(){
    if(id<prologue.length)return prologue[id]
    const slot=(id-prologue.length)%18,cycle=Math.floor((id-prologue.length)/18)
    const deck=random(seed^Math.imul(cycle+23,0xb7e15163))
    const events=['shutter','arcade','undercroft','assembly','cubicles','witness','hotel','pool','stairs','concourse']
    if(cycle%2===1||deck()<.46)events.push('below')
    const shuffle=a=>{
      for(let j=a.length-1;j>0;j--){
        const k=Math.floor(deck()*(j+1));[a[k],a[j]]=[a[j],a[k]]
      }
      return a
    }
    const route=shuffle([...events,...shuffle(types.slice()).slice(0,18-events.length)])
    return route[slot]===last?choices[ri(0,choices.length-1)]:route[slot]
  }
  const requested=choose||nextWing()
  const kind=requested==='security'?'assembly':requested==='extension'?'cubicles':requested
  const profile=roomProfile(seed,id,requested,part,controls)
  const hall=kind==='bowling'?alleyBounds(profile):kind==='laundry'?linenBounds(seed,profile,controls):kind==='pool'?bathBounds(seed,id,profile):kind==='promenade'?promenadeExtent(profile):kind==='classrooms'?classBounds(profile):kind==='enfilade'?enfiladeSize(profile):kind==='salon'?salonSize(profile):{ferry:[14,73.2],studio:[18,68.4],glasshouse:[13,42],overflow:[1221,54],cinema:[38,44.4],showroom:[19,37.2],banquet:[20,64.8],cloakroom:[19,34.8],survey:[18,28.8],municipal:[28,38.4],mall:[24,60],library:[25,50.4],forks:[16,1.2*(36+Math.floor(33*(.59*profile.scale+.41*profile.weirdness)))],concourse:[14,51.6],sorting:[18,50],school:[24,60],atrium:[24,56],ramp:[21,52]}[kind]
  const width=hall?.[0]||W
  const bespoke=!!wings[kind]||kind==='below'
  let custom,lease
  const leaseR=random(profile.seed^0x2148d39b),leaseRoll=leaseR()
  // Most neighbourhoods have had their offices converted together.
  // Leave one in four in the old mixed stock. Single-room surveys,
  // the original prologue and the explicitly booked plans keep their cut.
  const contract=Math.floor(random(profile.family^0x2148d39b)()*4)
  const converted=classicRooms.includes(kind)&&part?.theme&&!profile.original&&!profile.classic&&
    !controls?.layout&&contract!==2&&(id>=13||part.epoch>0||part.step===0&&contract%2)
  const walls=[],lights=[],props=[],points=[[entry,0]],looks=[],voids=[]
  let sight=null,cable=null,roomOdd=null,depth=1.2*ri(16,23),exit,door=1.2*ri(2,4),sign=Math.abs(entry)>2?-Math.sign(entry):side(),ceiling=null
  const aim=(x,y)=>looks.push({x,y})
  function wall(x,y,X,Y,z=0,Z=H){walls.push({x:Math.min(x,X),y:Math.min(y,Y),X:Math.max(x,X),Y:Math.max(y,Y),z,Z})}
  function pillar(x,y,w,d=w){wall(x-w/2,y-d/2,x+w/2,y+d/2)}
  function cross(y,x,gap,window=false){
    let a=x-gap/2,b=x+gap/2
    if(window){
      let left=x>0,lo=left?-W:b,hi=left?a:W,mid=(lo+hi)*.5
      mid=clamp(entry,lo+2.35,hi-2.35)
      wall(lo,y,mid-1.6,y+.28);wall(mid+1.6,y,hi,y+.28)
      wall(mid-1.6,y,mid+1.6,y+.28,0,.94);wall(mid-1.6,y,mid+1.6,y+.28,1.98,H)
      wall(mid-1.65,y-.052,mid+1.65,y+.342,.917,.971)
      if(left)wall(b,y,W,y+.28);else wall(-W,y,a,y+.28)
      aim(mid,y+2)
      return mid
    }
    wall(-W,y,a,y+.25);wall(b,y,W,y+.25)
    if(r()<.6)wall(a,y,b,y+.25,2.1+r()*.32,H)
  }
  function chair(x,y,a){props.push({type:'chair',x,y,a});chairCount++}
  function node(x,y,rad){points.push([x,y,rad])}
  let walk=()=>clamp(entry+sign*1.2*ri(4,8),-6,6)
  function shift(x,next,y){if(Math.abs(x-next)>.05){node(x,y);node(next,y)}else node(x,y)}
  let lightProb=.77+.14*r()
  if(!bespoke&&id>0&&kind!=='witness'){
    depth=1.2*Math.round(16+(depth/1.2-16)*.72+profile.scale*8)
    lightProb-=profile.wear*.13
  }
  if(bespoke){
    depth=hall?.[1]||28.8
    if(kind==='below'){
      exit=entry;door=2.2
      wall(entry-2.44,0,entry-1.94,16.9)
      wall(entry+1.94,0,entry+2.44,16.9)
      voids.push([entry,7.23,4.36])
    }else{
      const ctx={last,profile,controls,part,kind,id,seed,r,ri,entry,sign,wall,pillar,node,aim,props,voids,depth,H,W:width,security:requested==='security',extension:requested==='extension'}
      const planned=wings[kind](ctx)
      custom=planned.custom;exit=planned.exit;door=planned.door||2.4;ceiling=custom?.ceiling||null
    }
  }else if(kind==='lobby'){
    depth=22.8;exit=-2.4;door=2.4
    wall(-W,0,W,.19)
    wall(-8.1,.2,-3.48,5.32);wall(-3.48,1.2,-2.16,4.35)
    wall(3.43,1,7.26,6.45);wall(7.21,6.1,10.8,6.45)
    wall(-6.48,7.86,-3.44,8.52);wall(-3.96,8.2,-3.44,13.4)
    wall(.98,8.52,4.56,9.52);wall(1.0,9.35,1.42,12.42)
    pillar(7.0,9,.9);pillar(-7.3,12,1.25)
    wall(-W,15.26,-1.86,15.63);wall(-1.86,15.26,2.54,15.63,2.14,H)
    wall(2.54,12.9,3.54,15.63);wall(5.5,12.9,9.6,13.6)
    wall(2.4,18.48,8.7,19);wall(-8.3,17.51,-4.1,19.65)
    pillar(-.18,19.42,1.34)
    chair(1.79,7.45,3.57);aim(1.79,7.45)
    props.push({type:'monitor',x:-2.76,y:14.42,a:-.56})
    node(0,3.08);node(-.32,6.34);node(-1.32,9.61);node(-1.28,12.82)
    node(.56,14.48);node(.51,16.9);node(-2.28,17.83);node(exit,20.55)
    voids.push([-1.9,11.3,3.29],[6,9,2.7])
  } else if(kind==='witness'){
    // A real place to hide. The view along the lane is open until the
    // observer takes one step sideways behind the near partition.
    depth=25.2
    exit=entry+sign*5.34;door=2.49
    const px=x=>entry+x*sign
    wall(px(.59),6,px(5.62),6.43)
    wall(px(5.19),2.6,px(5.62),6.39)
    wall(px(-5.4),3.7,px(-2.01),4.4)
    wall(px(-2.41),4.39,px(-2.02),10.02)
    wall(px(-5.84),11.94,px(-1.28),12.54)
    wall(px(2.84),8.56,px(3.92),10.17)
    wall(px(-5.81),17.84,px(3.48),18.33)
    wall(px(3.28),17.87,px(3.76),22)
    wall(px(7.13),12.84,px(8.06),19.85)
    node(entry,4.87);node(entry,14.4);node(exit,14.4);node(exit,20.8)
    voids.push([entry,5.6,4.49],[entry,11,2.4])
    sight={x:entry,y:17.84,sign,variant:id===4?0:ri(0,2)}
  }else if(classicRooms.includes(kind)&&(converted||controls?.layout==='linked'||
      id>=13&&controls?.layout!=='original'&&leaseRoll<.52+.39*profile.complexity)){
    const plate=converted?
      officePassage(kind,entry,profile,random(profile.seed^Math.imul(classicRooms.indexOf(kind)+1,0x71fc1159))):
      leasePassage(kind,entry,profile,leaseR)
    depth=plate.depth;exit=plate.exit;door=plate.door
    ceiling=plate.low||null;lease=plate.trace
    walls.push(...plate.walls);looks.push(...plate.looks)
    for(const q of plate.marks.slice(1,-1))node(q.x,q.y,q.radius)
  }else if(kind==='dogleg'||kind==='gallery'||kind==='reception'){
    let x=walk()
    if(Math.abs(x-entry)<3.8)x=entry+sign*6
    const mid=depth*.43
    let win=cross(mid,x,kind==='gallery'?4.4:2.46,kind==='reception')
    let dx=entry+.98*sign
    if(win!==undefined){chair(win,mid+2.8,chairCount%2?0:Math.PI);node(entry,mid-2.03);node(x,mid-1.96)}
    else{
      let end=kind==='gallery'?mid-2.6:mid-3.85
      wall(entry-sign*(1.46+r()),1.5,entry-sign*(2.2+r()),mid-2.5)
      wall(entry+sign*1.6,1.3,entry+sign*2.15,end)
      if(kind==='gallery'){for(let i=0;i<Math.floor(depth/3.3);i++)pillar(entry-sign*4.5,i*3.3+2,.63)}
      shift(entry,x,mid-2.04);aim(entry-sign*6,mid-1.6)
    }
    exit=entry-sign*1.2*ri(0,1);exit=clamp(exit,-6,6)
    if(Math.abs(exit-x)<3)exit=entry
    const bend=mid+(depth-mid)*.53
    wall(x-1.46*sign,mid+.1,x-1.95*sign,bend-1.86)
    wall(x+1.84*sign,mid+1.7,x+2.84*sign,bend+1.18)
    wall(x-.98*sign,bend+1.61,x+3.46*sign,bend+2.57)
    shift(x,exit,bend)
    if(kind==='gallery'){
      for(let j=0;j<Math.round(1+profile.density*3);j++)chair(x+sign*1.04,mid+1+j*.82,-sign*1.57)
    }else if(kind==='dogleg') voids.push([x,bend,2.97])
    aim(x+sign*2.3,bend)
  }else if(kind==='switchback'||kind==='blind'){
    const a=entry+sign*4.36,b=entry+sign*8.46
    const turn=depth*.67,returnY=4.5+r()*1.84
    node(entry,turn);node(a,turn);node(a,returnY);node(b,returnY);node(b,depth-2)
    wall(entry+1.6*sign,.88,entry+2.44*sign,turn-2.03)
    wall(a+1.85*sign,returnY+1.9,a+2.51*sign,depth-.5)
    wall(entry-sign*1.46,4.37,entry-sign*2.72,turn+2.24)
    wall(entry-2.5*sign,turn+1.97,a+sign*1.28,turn+2.52)
    wall(a-1.39*sign,returnY-2,b+1.4*sign,returnY-2.56)
    if(kind==='blind'){
      voids.push([entry,turn,3.1]);props.push({type:'door',x:entry,y:turn+1.963,a:0})
      aim(entry,turn+1.95)
    }else{chair(a+.02,returnY-1.24,Math.PI);aim(a,returnY-1.24)}
    exit=b;door=2.2
  }else if(kind==='narrow'){
    const w=1.02+.45*r()
    const mid=depth*.61
    wall(entry-w-.76,1,entry-w,mid);wall(entry+w,1,entry+w+.72,mid-1.45)
    ceiling={y:3.74,Y:mid-1.1,z:1.55+r()*.37}
    wall(entry-w,ceiling.y,entry+w,ceiling.Y,ceiling.z,H)
    exit=walk()
    shift(entry,exit,mid+2.43)
    wall(entry-sign*2.14,mid+4.34,entry+sign*1.3,mid+5.25)
    aim(entry,mid+5.2)
  }else if(kind==='columns'||kind==='archive'){
    if(kind==='columns')depth=1.2*(ri(22,27)+Math.floor(profile.scale*13))
    const pitch=kind==='columns'?3.6:4.15,iy=3.85
    let n=ri(1,2),x=entry+pitch*n*sign
    let mid=ri(2,3)*iy
    if(mid>depth-4)mid-=iy
    let w=.54+r()*.65
    for(let i=-6;i<=6;i++)for(let j=0;j<Math.ceil(depth/iy);j++){
      const px=entry+pitch*(i+.5),py=(j+.5)*iy
      if(Math.abs(px)>W-1.1||py>depth-2||r()<.095)continue
      if(kind==='archive')pillar(px,py,w,Math.abs(py-mid)<iy?1.31:3.38)
      else pillar(px,py,w)
    }
    if(id===2||r()<profile.density*.78){
      for(let i=-5;i<=5;i++)for(let j=1;j<6;j++){
        const px=entry+i*pitch,py=iy*j
        if(Math.abs(px)>W-1.1||py>depth-2||Math.abs(py-mid)<1.5||Math.abs(px-(py<mid?entry:x))<1.6||r()<.73-.53*profile.density)continue
        chair(px,py,chairCount%17===2?0:Math.PI)
      }
    }
    shift(entry,x,mid);exit=x;aim(entry,mid+5)
    lightProb=.77
  }else{
    let x=entry
    for(let k=0;k<3;k++){
      const y=depth*(.19+k*.3),next=clamp(x+(Math.abs(x)>2?-Math.sign(x):side())*1.2*ri(3,5),-7,7)
      const dir=Math.sign(next-x)||1
      wall(x-1.75*dir,y-2.5,x-2.82*dir,y+1.57)
      wall(x+1.3*dir,y-2.99,x+2.42*dir,y-1.61)
      wall(x-1.61*dir,y+1.65,next-1.23*dir,y+(kind==='offices'?2.22:3.07))
      if(kind==='offices')wall(next+1.81*dir,y-.74,next+2.28*dir,y+3.46)
      if(k===1){aim(next+dir*1.23,y);if(r()<profile.density)chair(next+dir*1.12,y+.23,dir*1.57)}
      shift(x,next,y);x=next
    }
    exit=x
  }
  exit=Number(exit.toFixed(5))
  node(exit,depth)
  const path=roundPath(points)
  // Preserve the established stream for the cable and lights.
  if(!bespoke&&id>1)r()
  const nearRoute=(x,y,extra)=>{for(let s=0;s<path.length;s+=.33){let a=at({...path,entry,exit,depth},s);if(Math.hypot(a[0]-x,a[1]-y)<extra)return true}return false}
  // Fill the glimpses beyond the route. Keep a wide safe zone around curves.
  const extras=profile.complexity
  const partitions=lease?0:id===0?17:controls?.complexity!=null&&classicRooms.includes(kind)?Math.round(5+100*extras):47
  for(let i=0;i<partitions;i++){
    const x=ri(-18,18)*.6,y=ri(3,Math.floor(depth/.6)-3)*.6
    if(bespoke||kind==='witness'||id===0&&Math.abs(x)<6.8||kind==='columns'||kind==='archive')continue
    const a=r()<.5,w=a?ri(1,3)*.6:.39,d=a?.39:ri(1,3)*.6
    if(nearRoute(x,y,Math.hypot(w,d)+1.62)||walls.some(b=>rectDist(x,y,b)<Math.max(w,d)+.84)||props.some(p=>Math.hypot(x-p.x,y-p.y)<2.78))continue
    pillar(x,y,w*2,d*2)
  }
  // Remove only scenery that intrudes on a curved turn. The through-walls
  // and portal are placed afterwards, with matching world-space boundaries.
  if(!hall&&!lease)for(let s=0;s<path.length;s+=.09){
    const [x,y]=at({...path,depth,entry,exit},s)
    for(let k=walls.length-1;k>=0;k--)if(walls[k].z<1.5&&rectDist(x,y,walls[k])<.56)walls.splice(k,1)
  }
  let arrival
  if(!hall){
    wall(-W,depth-.22,exit-door/2,depth);wall(exit+door/2,depth-.22,W,depth)
    if(r()<.51)wall(exit-door/2,depth-.22,exit+door/2,depth,2.14+r()*.36,H)
    if(kind!=='hotel'){wall(-W-.3,0,-W,depth);wall(W,0,W+.3,depth)}
  }
  // Finish the receiving side with the same materials as the rest of
  // this room. A turn in a narrow vestibule can see across the entire
  // width behind it, even when the through path is perfectly straight.
  const home=kind==='house'||kind==='bathroom'
  const needsReturn=kind==='concourse'?!custom?.journey:
    !hall&&kind!=='hotel'&&(!completeWall.has(last)||home&&!profile.original)
  if(last&&needsReturn){
    const [half,h]=last==='enfilade'?[.9935,2.185]:home&&last!=='salon'?[.917,2.14]:[1.2,2.25]
    wall(-width,0,entry-half,.154);wall(entry+half,0,width,.154)
    wall(entry-half,0,entry+half,.154,h,H)
    arrival=[[.077,[[entry-half,entry+half,h]]]]
  }
  // These vestibules are part of the fitted interior. They already
  // enclose both ends, sometimes behind a sideways run of rooms.
  if(kind==='salon'||kind==='enfilade'){
    const [a,b,h]=kind==='salon'?[1.2,1.2,2.25]:[1.075,.9935,2.185]
    arrival=[[.08,[[entry-a,entry+a,h]]],[depth-.08,[[exit-b,exit+b,h]]]]
  }else if(kind==='concourse'&&custom?.journey){
    arrival=[[.096,[[entry-1.2,entry+1.2,2.25]]]]
  }
  // Position a real lead across a straight stretch of walkable carpet.
  // Clip its endpoints to the surrounding architecture.
  const layout={entry,exit,depth,...path}
  if(!bespoke&&(id===1||id>2&&r()<.41)&&kind!=='witness'&&kind!=='narrow'){
    for(let n=0;n<36&&!cable;n++){
      const s=id===1&&n===0?3.5:3+r()*(path.length-6)
      const [x,y]=at(layout,s),a=at(layout,s-1.4),b=at(layout,s+1.4)
      if(dist(a,b)<2.78||props.some(p=>Math.hypot(p.x-x,p.y-y)<2.45))continue
      const u=(b[1]-a[1])/2.8,v=(a[0]-b[0])/2.8
      const extent=k=>{
        let d=.18
        while(d<4.4){
          const X=x+d*k*u,Y=y+d*k*v
          if(Y<.62||Y>depth-.62||walls.some(q=>q.z<.7&&rectDist(X,Y,q)<.56))break
          d+=.1
        }
        return d-.1
      }
      const left=extent(-1),right=extent(1),dir=right>left?1:-1
      if(Math.max(left,right)<1.07||Math.min(left,right)<.56)continue
      const m=dir*Math.min(Math.max(left,right),1.25+r()*1.14)
      const X=x+m*u,Y=y+m*v
      if(nearRoute(X,Y,.93)||props.some(p=>Math.hypot(p.x-X,p.y-Y)<1.12))continue
      const stand=id===1||r()<.52
      cable={x,y,s,u,v,m,X,Y,dir,left,right,stand,lit:id===1||r()<.8,coil:r()>.4}
      if(stand){aim(X,Y);voids.push([X,Y,2.72])}
    }
  }
  if(classicRooms.includes(kind)){
    if(profile.classic||profile.density===0)cable=null
    if(profile.density===0){
      chairCount-=props.filter(p=>p.type==='chair').length
      props.length=0
    }
  }
  const taken=new Set()
  const insetX=lease?.scheme?.647:.58,insetY=lease?.scheme?.353:.31
  function fixture(x,y,energy,type='light',fixed=false){
    const a=Math.round((x-.6)/1.2)*1.2+.6,b=Math.round((y-.3)/.6)*.6+.3
    const key=Math.round(a*10)+':'+Math.round(b*10)
    if(taken.has(key)||Math.abs(a)>width-.47||b<.35||b>depth-.42||walls.some(q=>q.Z>2.66&&a>q.x-insetX&&a<q.X+insetX&&b>q.y-insetY&&b<q.Y+insetY))return
    taken.add(key);lights.push({x:a,y:b,z:H-.026,energy,type,warm:r(),fixed})
    return lights.at(-1)
  }
  for(const [x,y,e,type] of custom?.lights||[])fixture(x,y,e,type||'light',true)
  if(kind==='below'){
    fixture(entry,4.52,.68,'light',true)
    fixture(entry,11.42,1.14,'light',true)
    fixture(entry,8.15,0,'dead',true)
  }
  if(id===0&&!choose){
    for(const [x,y,e] of [[-.6,2.1,.88],[-.6,5.7,.86],[1.8,7.5,1.04],[-5.4,6.9,.92],[-3,14.1,.22],[1.8,13.5,.38],[6.6,11.7,.76],[.6,17.1,.86],[-4.2,21.3,.97],[9,4.5,.77],[9,15.9,.98],[-7.8,15.9,.68]])fixture(x,y,e)
    fixture(-1.8,6.9,0,'vent');fixture(4.2,7.5,0,'hole')
  }else if(lease?.scheme){
    officeLights({...layout,lease,profile,lights,walls,ceiling},fixture)
  }else if(!custom?.noAuto){
    if(sight){
      fixture(entry+.27,16.5,1.56)
      fixture(entry+sign*1.6,14.7,.86)
      fixture(entry-sign*.9,8.7,.43)
    }
    const stepX=ri(2,3)*1.2,stepY=ri(4,6)*.6
    for(let x=-10.2;x<W;x+=stepX)for(let y=1.5;y<depth;y+=stepY){
      if(voids.some(([a,b,rad])=>Math.hypot(a-x,b-y)<rad)||r()>lightProb)continue
      fixture(x,y,.77+.38*r())
    }
    for(let s=1.3;s<path.length;s+=3.21){
      const [x,y]=at({...path,entry,exit,depth},s)
      if(voids.some(([a,b,rad])=>Math.hypot(a-x,b-y)<rad))continue
      if(!lights.some(p=>Math.hypot(p.x-x,p.y-y)<2.6))fixture(x,y,.71+.4*r())
    }
  }
  if(!bespoke)for(let i=0;i<ri(18,30);i++)fixture(ri(-9,9)*1.2+.6,ri(1,Math.floor(depth/.6)-1)*.6+.3,0,r()<.12?'hole':r()<.38?'dead':'vent')
  if(profile.classic||profile.wear<.15)for(const l of lights)if(l.type==='hole')l.type='vent'
  const room={id,profile,kind,width,large:!!hall,seed,custom,lease,roomOdd,cable,sight,depth,walls,lights,props,looks,entry,exit,chairCount,ceiling,...path}
  if(arrival)room.arrival=arrival
  if(lease&&!converted)chooseHatch(room,at,random(profile.seed^0x9be715))
  if(!bespoke)props.push(...arrange(room,r))
  // Don't invent a second retreat in a passage with its own blind end.
  const blindEnd=converted&&lease.route.some((a,i)=>i>1&&a===lease.route[i-2])
  if(!bespoke&&!blindEnd&&!room.inversion&&!sight&&!ceiling&&id>0)sideTrip(room,random(seed^Math.imul(65539,id)))
  if(converted){
    chooseHatch(room,at,random(profile.seed^0x9be715))
    officeOddity(room)
    clearEquipment(room)
    emergencyPower(room,fixture)
  }
  dress(room)
  if(id>0&&classicRooms.includes(kind))vacated(room,random(profile.seed^0x91230ab))
  return room
}
