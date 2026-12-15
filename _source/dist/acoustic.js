import {theatrePath} from './cinema-audio.js'
import {sectionMix,sectionPanels,shaftSource} from './overlook.js'
import {mallMix,mallBarrier,mallReturns} from './mall-audio.js'
import {learnerRay} from './learner-audio.js'
import {displayGlass,displayMix,displayReturns} from './showroom-audio.js'
import {foldAngle,halfGap,carGap} from './catering.js'
import {libraryHeight,libraryCeiling} from './library.js'
import {archiveMix,archivePanels,archivePath} from './stacks-audio.js'
import {localSound,localPath,localMix} from './partition-sound.js'
import {palierMix,palierPanels,cageLoss} from './palier-audio.js'
import {suitePanels,suiteVolume} from './salon-draught.js'
import {leaseGlass,leaseReturns} from './lease-audio.js'

// The audio thread sees a small rolling set of meshes. Work in the
// listener's coordinates, even while the worker is preparing new rooms.
const sat=x=>Math.min(1,Math.max(0,x))
function ramp(x,a,b){
  const u=sat((x-a)/(b-a))
  return u*u*(3-2*u)
}
export function hallMix(y,room,x=0){
  const q=room?.custom?.campus
  if(q)return ramp(y,q.A-1.69,q.A+1.64)*(1-ramp(y,q.B-1.54,q.B+1.82))*(1-ramp(Math.abs(x-q.x0),11.41,14.53))
  return ramp(y,14.31,17.64)*(1-ramp(y,40.46,43.82))
}
// Intersect a finite segment with an architectural slab, including its
// height. Exclude the last centimetres so a wall-mounted source is audible.
function crosses(b,x,y,z,u,v,w,h){
  let a=.001
  const p=(b.x-x)/u,q=(b.X-x)/u
  a=Math.max(a,Math.min(p,q));h=Math.min(h,Math.max(p,q))
  if(h<=a)return false
  const l=(b.y-y)/v,m=(b.Y-y)/v
  a=Math.max(a,Math.min(l,m));h=Math.min(h,Math.max(l,m))
  if(h<=a)return false
  const j=(b.z-z)/w,k=(b.Z-z)/w
  return Math.max(a,Math.min(j,k))<Math.min(h,Math.max(j,k))
}
// Only retain slabs reachable from the listener's six-metre cell.
// Longer paths use the full survey. Moving to a new cell does not
// change any intersection, including a light in the next room.
const nearby=new WeakMap()
function candidates(r,x,y,u,v){
  if(r.walls.length<96||Math.abs(u)>9.7||Math.abs(v)>9.7)return r.walls
  let cells=nearby.get(r.walls)
  if(!cells||cells.sizeAtBuild!==r.walls.length){
    cells={sizeAtBuild:r.walls.length,bounds:new Map()}
    nearby.set(r.walls,cells)
  }
  const i=Math.floor(x/6),j=Math.floor(y/6),key=i+j*65536
  let result=cells.bounds.get(key)
  if(!result){
    const l=6*i-9.71,h=6*i+15.71,a=6*j-9.71,b=6*j+15.71
    result=r.walls.filter(f=>f.x<=h&&f.X>=l&&f.y<=b&&f.Y>=a)
    cells.bounds.set(key,result)
  }
  return result
}
// A partial vinyl divider has open mesh above and gathered folds at
// one end. Keep the opaque segments registered to the collision slabs.
// The open practice net never closes a path across the court.
function vinylLoss(room,b,x,y,z,u,v,w){
  if(room.kind!=='school'||b.z!==.064)return .67
  const p=room.custom?.crossing?.screens?.find(q=>
    q.kind==='divide'&&q.h===b.Z&&Math.abs(q.x-(b.x+b.X)*.5)<.0001)
  if(!p)return .67
  const t=sat((p.x-x)/u),a=y+v*t,h=z+w*t
  const distance=Math.min(a-b.y,b.Y-a,h-b.z,b.Z-h)
  return (b.X-b.x>.3?.407:.201)*ramp(distance,-.12,.33)
}
// The approach looks through different bands of wired glass on each plan.
// An omitted survey is the old continuous strip. An empty one is masonry.
function courtWindow(c,x,z){
  if(c.campus)return false
  const panes=c.crossing?.panes
  if(!panes)return x>=-10.7&&x<=c.turn-1.51&&z>=.99&&z<=2.32
  for(const p of panes)
    if(x>=p.left&&x<=p.right&&z>=p.bottom&&z<=p.top)return true
  return false
}
export function transmission(s,f,rooms=[]){
  const r=rooms.find(q=>q.id===s.id),here=rooms.find(q=>q.id===f.id)
  const adjacent=s.id!==f.id
  if(adjacent&&(!r||!here||Math.abs(s.id-f.id)>1))return {pan:0,hz:320,gain:0}
  if(r?.custom&&!adjacent&&s.kind===r.kind&&(s.kind==='atrium'||s.kind==='ramp'))
    s=shaftSource(s,f,r.custom)
  const offset=adjacent?(s.id<f.id?-r.depth:here.depth):0
  const x=f.x,y=f.y,z=f.z??1.55
  const dx=s.x-x,dy=s.y+offset-y,dz=(s.z??1.3)-z
  const distance=Math.hypot(dx,dy,dz)
  let az=Math.atan2(dx,dy),loss=0,glass=0,bend=0,level=1
  const u=dx||1e-8,v=dy||1e-8,w=dz||1e-8
  const l=Math.min(x,x+u),h=Math.max(x,x+u)
  const low=Math.min(z,z+w),high=Math.max(z,z+w)
  // Oblique shopfronts use narrow stepped collision slabs. A runner
  // on the face of the shutter can be inside the last such slab.
  const end=s.mount?Math.min(.993,1-s.mount/Math.max(.01,distance)):.993
  const test=(q,off)=>{
    const a=y-off,near=Math.min(a,a+v),far=Math.max(a,a+v)
    if(q.lease){
      const age=off<0?Infinity:off>0?-1:f.hatchTime??-1
      glass=Math.max(glass,leaseGlass(q.lease,f,a,dx,dy,dz,age))
    }
    const walls=loss>1.3?q.walls:candidates(q,x,a,u,v)
    for(const b of walls){
      if(b.x<=h&&b.X>=l&&b.y<=far&&b.Y>=near&&(b.z>b.Z||b.z<=high&&b.Z>=low)&&
        crosses(b,x,a,z,u,v,w,end))loss+=vinylLoss(q,b,x,a,z,u,v,w)
      if(loss>1.3)break
    }
  }
  if(r){
    test(r,offset)
    if(adjacent)test(here,0)
    if(!adjacent&&localSound(r.kind)){
      const bent=localPath(r,f,s,loss,distance,az)
      if(bent){loss=bent.loss;az=bent.az}
    }
    // The roller box is inside the glazed counter. The clear tube
    // and key trough sit on the visitor's side of the screen.
    if(s.lift&&!adjacent&&r.custom?.landings)loss+=cageLoss(r.custom.landings,f,s)
    if(r.kind==='municipal'&&s.kind==='steelBlind')glass=.326
    if(r.kind==='library'&&r.custom?.branch&&!adjacent){
      const a=archivePath(r.custom,f,dx,dy,dz)
      loss+=a.loss;glass=Math.max(glass,a.glass)
    }
    if(r.kind==='mall'&&!adjacent)loss+=mallBarrier(r.custom,f,s)
    if(r.kind==='banquet'&&!adjacent){
      const age=f.encounter??-1
      if((s.y-34.6)*(f.y-34.6)<0){
        const cross=x+dx*(34.6-y)/dy
        loss+=.84*ramp(Math.abs(cross)-halfGap(age),-.36,.06)
      }
      const edge=5.94*r.custom.sign
      if((s.x-edge)*(x-edge)<0){
        const cross=y+dy*(edge-x)/dx-21.6
        if(Math.abs(cross)<.93)loss+=.92*ramp(Math.abs(cross)-carGap(age),-.21,.03)
      }
    }
    if(r.kind==='cinema'&&s.theatre&&!adjacent){
      const path=theatrePath(s,f,r.custom)
      level=path.gain;glass=path.glass
    }
    if(r.kind==='pool'&&!adjacent&&r.custom?.learner){
      const path=learnerRay(r.custom,s,f,loss,az)
      loss=path.loss;az=path.az;glass=path.glass;level=path.level
    }
    if(r.kind==='showroom'&&!adjacent)glass=displayGlass(r.custom,f,s)
    if(r.kind==='atrium'&&(s.kind==='atrium'||s.kind==='guideShoes'||s.kind==='vista'))glass=.47
    if(r.kind==='school'&&!r.custom.campus){
      const a=y-offset
      if((a-15.88)*(s.y-15.88)<0){
        const {turn,sign}=r.custom
        const u=(15.88-a)/dy,cross=(x+dx*u)*sign
        // Wired panes admit more bass than high frequencies. At the
        // open jamb blend into the direct ray instead of snapping.
        const shut=ramp(Math.abs(cross-turn),.86,1.22)
        const weight=s.y>16?shut*(1-ramp(a,15.75,16.05)):0
        if(weight>0){
          if(courtWindow(r.custom,cross,z+dz*u)){
            glass=weight
            bend=.48*glass
          }else if(r.custom.crossing?.panes&&cross<=turn-1.51){
            // Behind the full-height piers more of the sound reaches
            // the microphone indirectly, through the open end jamb.
            loss+=.69*weight
            bend=.71*weight
          }
          const delta=Math.atan2(turn*sign-x,15.9-a)-az
          az+=bend*Math.atan2(Math.sin(delta),Math.cos(delta))
        }
      }
      // When leaving the fountain lobby the last signal bends around
      // the return wall and spills along the axis of the locker passage.
      if(s.kind==='pageEnd'||s.kind==='pageReply'){
        bend=ramp(a,53.42,55.58)
        const edge=Math.atan2(r.exit-x,53.95-a)
        az+=bend*Math.atan2(Math.sin(edge-az),Math.cos(edge-az))
        loss=.63*bend+.38*ramp(a,58.4,62.2)
      }
    }
  }
  // Project against the same three camera axes as the renderer. A
  // ceiling source directly above the lens used to jump from hard left
  // to hard right in a single step. A canted camera also rolls the pair.
  const rel=az-f.yaw,pitch=f.pitch||0,roll=f.roll||0
  const horizontal=Math.hypot(dx,dy)
  const side=Math.sin(rel)*horizontal,depth=Math.cos(rel)*horizontal
  const rise=dz*Math.cos(pitch)-depth*Math.sin(pitch)
  const axis=depth*Math.cos(pitch)+dz*Math.sin(pitch)
  const front=sat(.5+.5*axis/Math.max(.13,distance))
  const lateral=(side*Math.cos(roll)+rise*Math.sin(roll))/Math.max(1,distance)
  const dull=1/(1+loss*3.25+glass*3.84)
  const base=s.kind==='shopCall'?2160+2170*front:s.kind==='inside'?612+579*front:s.kind==='dispatch'?838+952*front:2510+6170*front
  const hz=320+(base-320)*dull/(1+.049*distance)
  const pan=.79*lateral*(1-.17*loss)
  const gain=level*(1-.39*glass)*Math.exp(-.72*loss)/(1+.085*Math.max(0,distance-1.6))
  return {pan,hz,gain,glass,loss,distance}
}

// Faceted surfaces that do not appear in the axis-aligned collision
// slabs. Cache the static survey only for the lifetime of the room.
const surveys=new WeakMap()
function starSurvey(c){
  if(surveys.has(c))return surveys.get(c)
  let floor=0,walls=0,seats=0,panels=[]
  for(const bay of c.bays){
    const {angle,inner,start,outer,end,counter,portal}=bay
    const a=Math.sin(angle),b=Math.cos(angle)
    const panel=(u,v,U,V)=>{
      const x=c.centerX+b*u+a*v,y=c.centerY+b*v-a*u
      const dx=b*(U-u)+a*(V-v),dy=b*(V-v)-a*(U-u)
      panels.push([x,y,dx,dy])
      walls+=Math.hypot(dx,dy)*c.height
    }
    const finish=portal?end:counter
    const width=inner+(outer-inner)*(finish-start)/(end-start)
    for(const sign of [-1,1])panel(sign*inner,start,sign*width,finish)
    if(!portal)panel(-width,counter,width,counter)
    floor+=start*inner+(inner+width)*(finish-start)
    for(const chair of bay.seats)seats+=chair.n
  }
  // Estimate the late-field decay from volume and absorbing area. The
  // empty terrazzo centre is live. Each occupied seating run damps it.
  const drum=Math.PI*3.4*3.4
  let volume=floor*c.height+drum*(c.top-c.height)
  let absorption=floor*(.023+.131)+walls*.074+seats*.35+13
  if(c.family){
    const below=c.gallery?Math.max(0,floor-Math.PI*(c.notch-1.041)**2):0
    const finish=[.023,.031,.111,.058,.084][c.floorIndex]??.041
    const lining=c.family===1?.091:c.family===2?.138:.119
    const stacks=c.bays.filter(b=>b.feature==='stacks').length
    volume-=.364*below
    absorption=floor*(finish+lining)+walls*.074+seats*.35+below*.213+stacks*2.39+13
  }
  const decay=.161*volume/absorption
  const result={panels,decay}
  surveys.set(c,result)
  return result
}
// The records exchange has a concrete mezzanine with a circular void.
// Its soffit takes over the ceiling reflection on entering any branch.
// The other two converted halls have a pointed vault and a timber pitch.
function underDeck(f,c){
  if(!c.gallery)return 0
  const gap=Math.hypot(f.x-c.centerX,f.y-c.centerY)-c.notch+1.041
  return ramp(gap,-.54,.59)
}
function starCanopy(f,c){
  if(!c.family)return c.height
  if(c.gallery)return c.height+(c.gallery-c.height)*underDeck(f,c)
  const x=f.x-c.centerX,y=f.y-c.centerY
  for(const b of c.bays){
    const sn=Math.sin(b.angle),cs=Math.cos(b.angle)
    const v=x*sn+y*cs
    if(v<b.start-.41)continue
    const width=b.inner+(b.outer-b.inner)*(v-b.start)/(b.end-b.start)
    const u=Math.abs(x*cs-y*sn)/width
    if(u>1.003)continue
    const a=.274+.726*u
    const z=c.family===1?
      3.386+Math.sqrt(Math.max(0,(1-a*a)/(1-.274*.274)))*(c.height-3.524):
      c.height-.078-.703*u
    return c.height+(z-c.height)*ramp(v-b.start,-.41,.63)
  }
  return c.height
}
function starMix(f,c){
  const reach=c.radius-Math.abs(f.y-c.centerY)
  return ramp(reach,-1.23,1.14)
}
function salonMix(f,c){
  return ramp((c.run??9.68)-.14-Math.abs(f.y-c.hinge+.14),-.86,.93)
}
function readingHall(c){
  if(surveys.has(c))return surveys.get(c)
  let occupied=0
  const bays=c.shelves.map(b=>{
    // A projecting bookcase fills part of a chord. An empty side room
    // returns the same sound from the back wall several metres later.
    const a=c.sign*Math.sin(b.angle),v=Math.cos(b.angle)
    const p=Math.sin(b.width*.5),q=Math.cos(b.width*.5)
    const d=c.drum*q+(b.open?b.depth:b.occupied?-.38:-.09)
    const w=c.drum*p
    const u=v*c.sign,h=a*c.sign
    if(b.occupied)occupied++
    return {panel:[c.centerX+a*d-u*w,c.centerY-v*d-h*w,2*u*w,2*h*w],
      z:b.z,absorption:b.open?.78:b.occupied?.49:.91}
  })
  const hall={bays,books:occupied/bays.length}
  surveys.set(c,hall)
  return hall
}
function libraryMix(f,room){
  const c=room.custom
  if(c.branch)return archiveMix(room,f)
  const height=libraryHeight(room,f.x,f.y,f.progress)
  const roof=libraryCeiling(room,f.x,f.y,f.progress)
  const rotunda=ramp(Math.min(f.y-c.south,c.north-f.y),-1.06,1.42)
  const gallery=ramp(Math.min(f.y-c.north,c.readingEnd-f.y),-.81,1.24)
  const stairs=ramp(Math.min(f.y-c.readingEnd,c.exitStart-f.y),-.75,.96)
  const damp=readingHall(c).books
  const high=rotunda*sat(height/c.deck)
  return {space:.27+rotunda*(.471-.18*damp)+.14*gallery+.17*stairs,
    tail:.047+rotunda*(.182-.087*damp)+.028*high+.036*gallery+.051*stairs,
    roof,bright:.87-.18*damp*rotunda}
}
function serviceMix(f){
  const breakfast=ramp(Math.min(f.y-6.4,28.4-f.y),-.81,.94)
  const dome=1-ramp(Math.hypot(f.x,f.y-17.4),1.36,8.29)
  const banquet=ramp(Math.min(f.y-34.6,59.2-f.y),-1.11,1.29)
  const passage=ramp(Math.min(f.y-28.4,34.6-f.y),-.83,.94)
  const roof=2.76+breakfast*(1.453+2.087*dome)+.534*passage+4.657*banquet
  // The microphone picks up the larger room as soon as the track
  // clears, while its own ceiling return is still the service vestibule.
  const gap=halfGap(f.encounter??-1)/halfGap(205.72)
  const leak=gap*(1-ramp(Math.abs(f.y-34.6),.83,6.17))*(1-banquet)*.58
  const spread=banquet+leak
  return {space:.29+.231*breakfast+.264*spread,tail:.047+.064*breakfast+.171*spread,
    roof,bright:.88-.27*banquet,gap}
}
function cloakMix(f,c){
  const open=ramp(Math.min(f.y-c.A,c.B-f.y),-.76,.92)
  // The barrel vault follows the same parabolic section as its ribs.
  // Winter coats hanging nearer the guide ring soak up the high return.
  const span=sat(1-((f.x-c.x)/c.span)**2)
  const lobby=f.y<c.A?2.76:c.endHeight
  const roof=lobby+open*(c.height+c.rise*span-lobby)
  let cloth=0
  for(const slot of c.slots)if(slot.worn)cloth++
  const d=Math.hypot(f.x-c.x,f.y-c.y)-c.radius
  const absorbed=cloth/c.slots.length*(.36+.64*(1-ramp(d,1.31,5.84)))
  return {space:.279+.38*open*(1-.53*absorbed),tail:.054+.151*open*(1-.47*absorbed),
    roof,bright:.88-.44*absorbed}
}
export function chamberMix(f,room){
  const c=room?.custom
  if(!c)return
  if(localSound(f.kind))return localMix(room,f)
  if(f.kind==='showroom')return displayMix(c,f,room.profile?.material)
  if(f.kind==='library')return libraryMix(f,room)
  if(f.kind==='mall')return mallMix(room,f)
  if(f.kind==='banquet')return serviceMix(f)
  if(f.kind==='cloakroom')return cloakMix(f,c)
  if(f.kind==='municipal'){
    const open=starMix(f,c)
    const echo=sat((starSurvey(c).decay-1.48)/(5.18-1.48))
    const shadow=underDeck(f,c)
    return {space:.39+open*(.46-.18*echo-.038*shadow),
      tail:.074+open*(.08+.31*echo)*(1-.537*shadow)}
  }
  if(f.kind==='salon'){
    const open=salonMix(f,c)*(c.suite?suiteVolume(c,f).air:1)
    const timber=1-.21*(c.density??room.profile?.density??.5)
    const mix={space:.264+.293*open*timber,tail:.051+.062*open*timber}
    if(c.landings){
      const hall=palierMix(c.landings,f)
      mix.space+=hall.into*(hall.space-mix.space)
      mix.tail+=hall.into*(hall.tail-mix.tail)
    }
    return mix
  }
}

// A small image-source approximation for sound made beside the microphone.
// Only solve four horizontal rays and the ceiling. Delay tracks round trip
// distance. Pan follows the wall even while the operator turns in place.
export function reflections(f,room,section=sectionMix(f,room)){
  const y=f.y,school=f.kind==='school',court=school?hallMix(y,room,f.x):0
  const hard=school||['municipal','salon','pool','stairs','concourse','laundry','ramp','sorting','atrium'].includes(f.kind)
  const {x,z,yaw}=f
  let soffit=Infinity
  const lengths=[19,19,19,19]
  for(const b of room?.walls||[]){
    if(z<b.z||z>b.Z){
      if(z<b.z&&b.x<=x&&x<=b.X&&b.y<=y&&y<=b.Y)soffit=Math.min(soffit,b.z)
      continue
    }
    if(b.y<=y&&y<=b.Y){
      if(b.x>x)lengths[0]=Math.min(lengths[0],b.x-x)
      if(b.X<x)lengths[1]=Math.min(lengths[1],x-b.X)
    }
    if(b.x<=x&&x<=b.X){
      if(b.y>y)lengths[2]=Math.min(lengths[2],b.y-y)
      if(b.Y<y)lengths[3]=Math.min(lengths[3],y-b.Y)
    }
  }
  if(school&&room&&courtWindow(room.custom,x*room.custom.sign,z)){
    const i=y<15.88?2:3
    lengths[i]=Math.min(lengths[i],Math.abs(15.88-y))
  }
  const facing=Math.cos(yaw),side=Math.sin(yaw)
  const stereo=[facing,-facing,-side,side,.09],reflect=[1,1,1,1,1]
  if(school&&room?.custom?.crossing&&z>.064){
    for(const p of room.custom.crossing.screens||[]){
      if(p.kind!=='divide'||z>p.h)continue
      const i=p.x>x?0:1
      for(const [a,b,stack] of p.leaves){
        if(y<a||y>b)continue
        const reach=Math.abs(p.x-x)-(stack?.176:.117)
        if(Math.abs(lengths[i]-reach)<.0001)reflect[i]=stack?.319:.53
      }
    }
  }
  if(room?.lease)leaseReturns(room.lease,f,lengths,reflect)
  let roof=2.76+court*5.84,returnLevel=hard?1:.27
  const c=room?.custom
  if(c&&f.kind==='cloakroom'){
    const mix=cloakMix(f,c)
    roof=mix.roof;returnLevel=mix.bright
  }
  if(section){
    roof=section.roof
    returnLevel=section.bright
  }
  if(c&&(section||f.kind==='mall'||f.kind==='showroom'||f.kind==='banquet'||f.kind==='municipal'||f.kind==='salon'||f.kind==='library')){
    // The perpendicular foot is the image-source return for sound
    // generated next to the microphone. Reject reflections outside the
    // physical width of a panel, then keep the strongest in each sector.
    const add=(a,b,u,v,level=1)=>{
      const h=((x-a)*u+(y-b)*v)/(u*u+v*v)
      if(h<0||h>1)return
      const dx=a+u*h-x,dy=b+v*h-y,d=Math.hypot(dx,dy)
      const k=Math.abs(dx)>Math.abs(dy)?(dx>0?0:1):(dy>0?2:3)
      if(d<lengths[k]&&d>.043){
        lengths[k]=d
        reflect[k]=level
        stereo[k]=(dx*facing-dy*side)/d
      }
    }
    if(section)sectionPanels(f,room,section,add)
    else if(f.kind==='mall'){
      const mix=mallMix(room,f)
      roof=mix.roof;returnLevel=mix.bright
      mallReturns(c,f,add)
    }else if(f.kind==='banquet'){
      const mix=serviceMix(f),t=f.encounter??-1
      roof=mix.roof;returnLevel=mix.bright
      if(y>6&&y<29){
        for(const b of c.planes)if(b.kind==='window')
          add(c.sign*b.x,b.y,c.sign*(b.X-b.x),b.Y-b.y,.85)
        const gap=carGap(t)
        if(z<2.197&&gap<.93)for(const d of [-1,1])
          add(c.sign*5.94,21.6+d*gap,0,d*(.93-gap),.91)
      }
      if(y>28.4&&y<43){
        const angle=foldAngle(t),w=.56*Math.cos(angle),h=.56*Math.sin(angle)
        for(const d of [-1,1])for(let i=0;i<6;i++)
          add(d*(3.36-i*w),34.6+(i%2)*h,-d*w,(i%2?-1:1)*h,.78)
      }
    }else if(f.kind==='showroom'){
      const mix=displayMix(c,f,room.profile?.material)
      roof=mix.roof;returnLevel=mix.bright
      displayReturns(c,f,add)
    }else if(f.kind==='library'){
      const mix=libraryMix(f,room)
      roof=mix.roof;returnLevel=mix.bright
      if(c.branch)archivePanels(f,c,add)
      else if(y>=c.south&&y<=c.north)for(const b of readingHall(c).bays){
        // The same XY point can lie on the ramp or the bridge. Only
        // the lower of those ears is at the height of the book spines.
        add(...b.panel,z>b.z&&z<b.z+2.51?b.absorption:.94)
      }
    }else if(f.kind==='municipal'){
      const mix=starMix(f,c)
      if(mix>.02)for(const panel of starSurvey(c).panels)add(...panel)
      const high=1-ramp(Math.hypot(x-c.centerX,y-c.centerY),2.79,4.01)
      roof=2.76+mix*(starCanopy(f,c)-2.76)+high*(c.top-c.height)
    }else{
      const mix=salonMix(f,c)
      roof=2.96+mix*((c.suite?suiteVolume(c,f).height:c.height)-2.96)
      if(c.suite)suitePanels(c,f,add)
      returnLevel=.81
      if(c.landings){
        const hall=palierMix(c.landings,f)
        roof+=hall.into*(hall.roof-roof)
        returnLevel+=hall.into*(hall.bright-returnLevel)
        palierPanels(c.landings,f,add)
      }
      // The centre pair briefly opens the two rooms into one acoustic
      // volume. Closing behind the operator shortens the return again.
      const t=f.encounter??-1
      for(const [i,[start,end,angle,shut,seat]] of c.motions.entries()){
        const a=angle*ramp(t,start,end)*(1-ramp(t-20,shut,seat))
        const hinge=c.sign*(i%2?-1:1)*.896
        add(c.c+c.sign*c.pitch*(i<2?1:i<4?-1:0)+hinge,c.hinge,
          -hinge*Math.cos(a),.896*Math.sin(a))
      }
    }
  }
  lengths.push(Math.max(.16,Math.min(roof,soffit)-z))
  return lengths.map((d,i)=>({
    delay:(2*d+.12)/343,
    pan:stereo[i]*.78,
    level:(i===4?.059:.142)*reflect[i]*returnLevel*(1-ramp(d,12,19))/(1+.38*d)
  }))
}
// Blend the two return corridors with the gym and baths in metres.
// The late send is separate from early wall taps so a struck note can
// keep ringing in the hall after the camera leaves it.
export function schoolMix(f,rooms){
  const i=rooms.findIndex(r=>r.id===f.id)
  if(f.kind==='school'){
    const court=hallMix(f.y,rooms[i],f.x)
    const tile=rooms[i+1]?.kind==='pool' ? .5*ramp(f.y,57.5,60) : 0
    return {space:.36+.54*court+.55*tile,tail:.068+.235*court+.246*tile}
  }
  if(f.kind==='pool'&&rooms[i-1]?.kind==='school'){
    const tile=.5+.5*ramp(f.y,0,2.5)
    return {space:.36+.55*tile,tail:.068+.246*tile}
  }
}
