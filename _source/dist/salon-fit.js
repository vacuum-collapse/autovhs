// Allocate scarce wall space after the complete walk is known. A swept
// door sector is conservatively reserved as a rectangle. Walkers can
// choose a second line at speed, bounded by the same footprints.
import {random,at} from './plan.js'
import {salonPoint} from './salon-grid.js'

const {min,max,abs,floor}=Math
const rect=(x,y,w,d)=>[x-w*.5,y-d*.5,x+w*.5,y+d*.5]
function against(f,u,t,w,d){
  const [x,y]=salonPoint(f,u,t)
  return f.nx?rect(x,y,d,w):rect(x,y,w,d)
}
const crosses=([a,b,c,d],[x,y,X,Y],p=.079)=>x<c+p&&X>a-p&&y<d+p&&Y>b-p
const near=([x,y],[a,b,c,d])=>max(0,a-x,x-c)**2+max(0,b-y,y-d)**2
const inside=(q,[x,y,X,Y])=>x>=q.x-.001&&X<=q.X+.001&&y>=q.y-.001&&Y<=q.Y+.001

function sitePlan(c,q,points){
  const used=q.used=[]
  function fits(box,gap=.871){
    return inside(q,box)&&!used.some(a=>crosses(a.rect,box))&&!points.some(p=>near(p,box)<gap*gap)
  }
  function keep(type,box){
    used.push({type,rect:box})
    if(type==='opening')return
    const [x,y,X,Y]=box
    c.walkBlocks.push({x,y,X,Y,z:0,Z:2.6})
  }
  // Start on the axis of the bay and walk towards either stile. This
  // can fit an object in a left-over pier between two other openings.
  function fit(type,w,d,faces=q.order,shift=0){
    for(const f of faces){
      const edge=(f.w-w)*.5-.16
      if(edge<0)continue
      const start=min(edge,max(-edge,shift))
      for(let j=0;j<=2+4*edge/.206;j++){
        const u=start+(j%2?1:-1)*Math.ceil(j/2)*.206
        if(abs(u)>edge)continue
        const base=type==='hearth'?0:.076
        const box=against(f,u,base+d*.5,w,d)
        if(!fits(box))continue
        keep(type,box)
        const [x,y]=salonPoint(f,u,base)
        const a={type,x,y,w,d,nx:f.nx,ny:f.ny,u,face:f.index}
        q.items.push(a)
        return a
      }
    }
  }
  // A second pass can give a wide, empty floor an island of furniture.
  // Reserve the rotated corners, including the pulled-back chair. Look
  // for a position near the travelled side of the room and face it.
  function island(type,w,d,r,offset=0){
    let best
    for(let i=0;i<36;i++){
      const x=q.x+.513+(q.w-1.026)*r(),y=q.y+.513+(q.L-1.026)*r()
      let gap=Infinity,angle=0
      for(let j=0;j<points.length;j+=4){
        const [u,v]=points[j],s=(u-x)**2+(v-y)**2
        if(s<gap){gap=s;angle=Math.atan2(u-x,v-y)}
      }
      angle+=(r()-.5)*c.disorder*.536
      const nx=Math.sin(angle),ny=Math.cos(angle)
      const box=rect(x,y,abs(ny)*w+abs(nx)*d,abs(ny)*d+abs(nx)*w)
      const cost=near([q.mx,q.my],box)*.046+abs(Math.sqrt(min(gap,9))-1.91)
      if((!best||cost<best.cost)&&fits(box,.943))best={cost,x,y,nx,ny,box}
    }
    if(!best)return
    const {x,y,nx,ny,box}=best
    const a={type,x:x-offset*nx,y:y-offset*ny,nx,ny,w,d,face:4}
    keep(type,box)
    q.items.push(a)
    return a
  }
  return {fits,keep,fit,island}
}

function windows(c,q,r,budget,fit,emit){
  const {fits,keep}=fit
  const side=q.faces.filter(f=>f.court)
  if(side.length===2&&r()<.411)side.reverse()
  const garden=q.role==='garden'
  const dress=!garden&&q.h>3.797&&r()<.834
  for(const [j,f] of side.entries()){
    if(j&&(!garden||r()<.519))continue
    // Allow door furniture to project past the adjacent casing.
    const span=f.w-1.144
    const full=dress&&budget.draped>0
    const n=max(1,min(full?budget.draped:4,floor(span/(full?2.381:1.877)),1+floor(3.71*r())))
    const pitch=span/n,w=min(full?2.279:1.817,pitch*(.584+.179*r()))
    for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*pitch
      const box=against(f,u,full?.317:.122,full?pitch-.116:w+.402,full?.634:.244)
      if(!fits(box,.814))continue
      keep('window',box)
      ;(f.bays??=[]).push({u,w,pitch,full})
      if(full)budget.draped--
      const [x,y]=salonPoint(f,u,.24)
      emit(x,y,2.214,(c.day?2.07:.846)*(w/1.76)*(full?.96:1.25),
        ...(c.day?[.713,.866,1.128]:[.407,.658,1.264]),.21,w*.42)
    }
  }
}

function writingDesk(c,q,r,points,site,aim,emit){
  const {fits,keep}=site
  // A turn across the room can take the walker along the front lip
  // of the writing table, where a register is close enough to read.
  const offer=!c.landings&&c.clutter>.18&&r()<.367+.476*c.weirdness
  const stand=(x,y)=>[x-1.05,y-.498,x+1.05,y+1.321]
  const available=(x,y)=>fits(stand(x,y),.818)
  const possible=offer?points.filter(([x,y])=>available(x,y+1.464)):[]
  let x,y,mark
  if(possible.length){
    mark=possible[floor(possible.length*.53)]
    x=mark[0];y=mark[1]+1.464
  }else{
    for(let j=0;j<68;j++){
      x=q.x+1.27+(q.w-2.54)*r()
      y=q.y+.966+(q.L-2.726)*r()
      if(available(x,y))break
      if(j===67)return
    }
  }
  keep('bureau',stand(x,y))
  c.desks.push({x,y,copy:false})
  c.occluders.push([{x,y},2.031,.937,.688,.778],[{x:x+.21,y:y+.961},.55,.47,.339,.491])
  emit(x-.655,y-.165,1.10,.387,1.31,.939,.541,.112,.066,'banker')
  if(mark)c.stops.push({type:'folio',x:mark[0],y:mark[1],s:mark[2],
    atX:x-.044,atY:y-.012,z:.826,sign:c.sign})
  aim(x,y)
}

function fixtures(c,p,q,points,aim,budget){
  const r=random(q.key^0x5971f68)
  const {mx,my,h,role}=q
  const emit=(...args)=>c.practicals.push(args)
  const floor=sitePlan(c,q,points),{fits,fit,keep,island}=floor
  const usable=q.order
  for(const f of q.faces)for(const {id,u} of f.openings){
    const g=c.suite.ports[id]
    const aisle=g.sill?.472:.644
    if(g.kind==='leaves'&&q.id===g.b){
      const depth=g.w*.5+.108
      const swing=against(f,u,depth*.5,g.w+.287,depth)
      if(fits(swing,.973)){
        keep('swing',swing)
        g.moving=budget.drafts>0&&p.weirdness>.133&&r()<.527+.467*p.weirdness
        if(g.moving)budget.drafts--
        g.angle=g.moving?.116:.22+1.21*r()
        continue
      }
      g.kind='fan'
    }
    keep('opening',against(f,u,aisle*.5,g.w+.412,aisle))
  }
  windows(c,q,r,budget,floor,emit)
  const occupied=p.density>.055
  const block=(a,w,d,t,z,Z)=>{
    const [x,y]=salonPoint(a,0,t)
    c.occluders.push([{x,y,a:Math.atan2(a.nx,a.ny)},w,d,z,Z])
  }
  const thick=p.density>.342
  if(occupied&&q.service){
    const hooks=budget.stands&&fit('stand',1.538,.796)
    if(hooks)budget.stands--
    else{
      const seat=fit('chairs',1.713,.881)||fit('chairs',.857,.881)
      if(seat)seat.n=seat.w>1?2:1
    }
  }
  if(occupied&&role==='bureau')writingDesk(c,q,r,points,floor,aim,emit)
  if(occupied&&role==='music'){
    const a=fit('piano',1.852,1.296)
    if(a){
      block(a,1.671,.595,.337,.089,1.264)
      const [x,y]=salonPoint(a,0,.573)
      aim(x,y)
    }
  }
  if(occupied&&role==='supper'){
    const a=island('supper',2.968,1.978,r,1.009)||fit('supper',2.916,1.978,usable,(r()-.5)*1.127)
    if(a){
      block(a,1.621,.923,1.009,.692,.76)
      const [x,y]=salonPoint(a,0,1.009)
      aim(x,y)
    }
  }
  if(occupied&&role==='library'){
    const width=thick?3.443:2.511
    const a=fit('shelves',width,.98)||fit('shelves',1.819,.521)
    if(a){
      block(a,a.w-.07,.413,.225,.083,2.657)
      const [x,y]=salonPoint(a,0,.415)
      aim(x,y)
    }
  }
  if(!q.service&&budget.hearth>0&&role!=='garden'&&(role==='music'||r()<.32+.27*p.ornament)){
    const a=fit('hearth',2.482,.761)
    if(a){
      budget.hearth--
      const [x,y]=salonPoint(a,0,.058),H=q.h-2.065
      c.mirrors.push({point:[x,y,1.481+H*.5],normal:[a.nx,a.ny,0],coating:'silver',
        width:1.679,height:H,region:[q.x,q.y,q.X,q.Y]})
      block(a,2.096,.398,.221,1.09,1.299)
      aim(x,y)
    }
  }
  if(occupied&&(role==='bureau'||role==='library'||(role==='waiting'&&thick))){
    const a=fit('press',1.721,.792)
    if(a){
      const [x,y]=salonPoint(a,0,.351)
      c.presses.push({x,y,nx:a.nx,ny:a.ny,w:1.472,copy:true,side:-1})
      block(a,1.497,.55,.326,.047,.908)
    }
  }
  if(occupied&&!q.service&&(role==='waiting'||role==='music'||role==='garden'||p.density>.682)){
    const n=role==='waiting'&&thick?3:role==='music'?1:2
    const a=fit('chairs',.857*n,.96,usable,(r()-.5)*2.71)
    if(a){
      a.n=n
      block(a,a.w-.281,.541,.53,.366,.47)
    }
  }
  if(occupied&&(role==='garden'||r()<.661*p.density)){
    for(let j=0;j<(role==='garden'?1+Math.round(3*p.density):1);j++){
      const tall=!j
      const a=fit('plant',tall?1.553:1.129,tall?1.559:1.126,
        [...usable.slice(j),...usable.slice(0,j)],(r()-.5)*4.66)
      if(!a)continue
      a.tall=tall
    }
  }

  if(occupied&&budget.islands>0){
    const placed=q.used.filter(p=>!['window','opening','swing'].includes(p.type)).length
    const want=q.w*q.L*(.019+.037*p.density)+(q.visited?.776:0)
    const group={music:'score',garden:'fern',bureau:'files',library:'files',supper:'tea'}
    const first=group[role]||'luggage',next=first==='luggage'?'tea':'luggage'
    const size={score:[.898,1.438],luggage:[.96,.68],tea:[.78,.78],files:[1.483,.791],fern:[1.703,.913]}
    const R=random(q.key^0x66ce0ae)
    if(!placed||p.density>.149&&want>placed+R()*.38){
      const amount=min(budget.islands,!q.service&&want>placed+1.031?2:1)
      for(const type of [first,next].slice(0,amount)){
        const [w,d]=size[type]
        const a=island(type,w,d,R)
        if(a){
          budget.islands--
          if(type==='files')block(a,1.361,.679,0,.739,.796)
          if(type==='luggage')block(a,.789,.442,0,.023,.24)
          if(type==='tea')block(a,.586,.586,0,.614,.66)
        }
      }
    }
  }

  // The fixture plan and the mesh share all their mounting coordinates.
  // A closed wing may have only light through the tall court windows.
  const lamps=q.lamps=[]
  const lit=!q.faces.some(f=>f.bays)||r()>.115+.19*p.wear
  const broad=q.w>9.33
  if(q.loft){
    emit(mx,my,h+.16,2.14,.844,.883,1.17,.862,.641)
    const f=q.faces[q.loft.face]
    for(const s of [-1,1]){
      const [x,y]=salonPoint(f,s*f.w*.282,.224)
      emit(x,y,h+.912,.891,1.237,.931,.671,.146,.146)
    }
  }else if(role==='garden'){
    q.lantern={w:min(q.w-1.54,5.02),d:min(4.151,q.L-1.434)}
    emit(mx,my,h-.14,c.day?2.491:1.62,.692,.847,1.272,.938,.819)
  }else{
    const simple=q.service||role==='library'||role==='waiting'&&r()<.71
    const twin=broad&&(simple||r()>.71)
    for(const d of twin?[-1,1]:[0]){
      const x=mx+d*.228*q.w,z=h-(simple?.497:1.11)
      const on=simple||lit
      lamps.push({x,y:my,simple,on})
      if(on)emit(x,my,z,(simple?1.45:2.397)*(twin?.86:1.06),1.188,.964,.742,simple?.171:.561,simple?.171:.561)
    }
  }
  const count=role==='garden'?1:lit?1+Math.round(2*p.ornament):2
  for(let i=0;i<count;i++){
    const a=fit('sconce',.437,.371,usable,(r()-.5)*4.631)
    if(!a)break
    const [x,y]=salonPoint(a,0,.196),z=2.23+.151*r()
    a.z=z
    emit(x,y,z,.652,1.242,.916,.542,.14,.15)
  }
  delete q.order
}

export function furnishSuite(c,p,route,aim){
  const {itinerary,rooms,ports}=c.suite
  const pass=new Set(itinerary.map(step=>step.room))
  const r=random(p.seed^0x81ed7b1)
  const roles=['bureau','music','library','waiting','supper','garden']
  const work=['bureau','library','waiting'],home=['music','garden','supper']
  const aspect=r()<.475?work:home
  const samples=[]
  for(let s=.021;s<route.length;s+=.111)samples.push([...at(route,s),s])
  const budget={draped:c.landings?3:5,hearth:2,drafts:2,stands:1,islands:2+Math.round(6*p.density)}
  const tour=[...pass,...rooms.filter(q=>!pass.has(q.id)).map(q=>q.id)]
  for(const id of tour){
    const q=rooms[id],visiting=pass.has(id)
    const preferred=roles.filter(name=>aspect.includes(name))
    const pool=preferred.length&&r()<(visiting?.741:.314)?preferred:roles
    q.role=q.service?'passage':pool[floor(r()*pool.length)]
    if(!q.service)roles.splice(roles.indexOf(q.role),1)
    q.key=p.seed^Math.imul(id+17,0x1afef53)
    q.visited=visiting
    q.palette=r()<.295*(1.3-p.consistency)?floor(5*r()):c.palette
    q.stone=p.material==='tile'||p.material==='auto'&&
      (q.role==='garden'||q.role==='waiting'&&r()<.423)
    q.marble=!!(q.stone&&r()<.632)
    q.items=[]
  }
  // Sometimes the ceiling has been removed. There is a second set of
  // rooms above the cornice, with their own floor on the wrong side.
  // Leave the stairwells alone and keep this to a single wide salon.
  const odd=random(p.seed^0xad807d)
  const choose=a=>a[floor(odd()*a.length)]
  const high=itinerary.filter(({room})=>{
    const q=rooms[room]
    return !q.service&&q.role!=='garden'&&q.w+q.L>12.41
  })
  if(!c.landings&&high.length&&odd()<.177*p.weirdness+.358*p.decoherence){
    const {room,to}=choose(high),q=rooms[room]
    const face=q.faces.find(f=>f.openings.some(a=>a.id===to))
    q.loft={h:3.084+.31*odd(),face:face.index,stock:p.density>.055?odd()<.51?'piano':'chairs':null}
    aim(face.x,face.y)
  }
  const fragile=ports.filter(g=>g.b!==null&&g.w>2.274&&g.h>2.435&&!g.sill)
  if(p.rubble!==0&&fragile.length&&odd()<(.073*p.wear+.171*p.weirdness+.291*p.decoherence)){
    const g=choose(fragile)
    g.kind='breach'
    aim(g.x,g.y)
  }
  for(const q of rooms){
    const rank=random(q.key^0xb044b54c)
    const scores=q.faces.map(f=>rank()+(f.openings.length?0:1.371))
    q.order=q.faces.slice().sort((a,b)=>scores[b.index]-scores[a.index])
    const local=samples.filter(([x,y])=>x>q.x-1&&x<q.X+1&&y>q.y-1&&y<q.Y+1)
    fixtures(c,p,q,local,aim,budget)
    q.stock=q.used.filter(a=>!['opening','window','swing','sconce'].includes(a.type)).length
  }
  const above=rooms.find(q=>q.loft)
  if(above&&!c.stops.length&&odd()<.073+.363*p.weirdness){
    // Leave most of the second apartments unnoticed. Take a look only
    // from inside a room deep enough to see the upside-down floor.
    const q=above,f=q.faces[q.loft.face]
    const views=samples.filter(([x,y,s])=>s>c.intro+1.23&&
      min(x-q.x,q.X-x,y-q.y,q.Y-y)>1.161&&
      (x-f.x)*f.nx+(y-f.y)*f.ny>3.74)
    if(views.length){
      const [x,y,s]=views[floor(views.length*.34)]
      const [atX,atY]=salonPoint(f,0,.512)
      c.stops.push({type:'ceiling',s,x,y,atX,atY,z:q.h+q.loft.h-.781,sign:c.sign})
    }
  }
  if(c.stops[0]?.s)c.intro=min(c.intro,max(.54,c.stops[0].s-1.189))
  for(const g of ports)if(g.kind==='leaves'&&g.moving)aim(g.x,g.y)
}
