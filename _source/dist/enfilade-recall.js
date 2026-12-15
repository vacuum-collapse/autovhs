// Keep the plan intact. A reflection can remember the room before the
// last doorway, or anticipate a room not yet entered. The remote glass
// must lie wholly inside that room and have a clear view of its subject.
// The renderer can then use its one ordinary cropped mirror capture.
import {domesticSeed} from './domestic.js'
import {geometry} from './picture-tube.js'
const {abs,min,max,hypot}=Math

function unblocked(q,x,y,X,Y,target){
  // The lens can see over an occasional table, but avoid putting a
  // sideboard or a heap between the glass and the intended subject.
  const tall=q.used.filter(c=>['television','desk','pile','mantel','chamfer','divider','atelier','china','winter'].includes(c.type))
  for(let i=0;i<8;i++){
    const u=i*.119
    const a=x+(X-x)*u,b=y+(Y-y)*u
    for(const c of tall){
      if(c.type===target)continue
      const [l,f,r,t]=c.rect
      if(a>l-.1&&a<r+.1&&b>f-.1&&b<t+.1)return false
    }
  }
  return true
}

function subject(source,mirror,receiver,mark,tv){
  const [x,y,z]=mirror.point,[a,b]=mirror.normal
  const depth=a*(mark.x-x)+b*(mark.y-y)
  const drift=(-b*(mark.x-x)+a*(mark.y-y))/depth
  if(depth<1.17||abs(drift)>.753)return
  const lift=(receiver.z+(tv?1.476:1.602)-z)/depth
  // A salon made from two bays can place the glass beyond the
  // seven metre mirror capture limit. Allow for the moving shoulder.
  if(receiver.use){
    if(hypot(mark.x-x,mark.y-y,lift*depth)>6.573)return
    if(!unblocked(receiver,mark.x,mark.y,x,y,tv?'television':'mantel'))return
  }
  const candidates=[]
  const taste=domesticSeed(source.seed^receiver.seed^0x3e381782)()
  function tryView(kind,obj,fx,fy,fz,score){
    const nx=-obj.nx,ny=-obj.ny
    // At the director's mark a ray to the middle of the glass should
    // reach the earlier piece of furniture. As the operator moves its
    // neighbours enter naturally from the edges.
    for(const d of [3.781,3.112,2.407,1.96,1.613]){
      const X=fx-d*(nx+drift*ny),Y=fy-d*(ny-drift*nx)
      const safeX=.146+abs(ny)*mirror.width*.5,safeY=.146+abs(nx)*mirror.width*.5
      if(X<source.x0+safeX||X>source.x1-safeX||Y<source.y0+safeY||Y>source.y1-safeY)continue
      const pad=mirror.height*.5+.054
      const Z=max(pad,min(source.h-pad,fz+d*lift))
      const error=abs(fz-Z+d*lift)
      if(error>.416||!unblocked(source,X,Y,fx,fy,kind))continue
      candidates.push({source:source.id,kind,point:[X,Y,Z+source.z],normal:[nx,ny],
        score:score-error*.87-.104*abs(d-3.112)})
      return
    }
  }
  const screen=source.tv
  if(screen&&!screen.low&&screen.state!=='off'&&!(screen.slot!=null&&screen.slot<mark.slot)){
    const {x,y,z}=screen.screen
    tryView('television',screen,x,y,z,tv?(taste<.236?1.286:.836):1.348)
  }
  const desk=source.desk
  if(desk){
    const {x,y,z}=desk.glow
    tryView('desk',desk,x,y,z,source.print?.wall===desk.wall?1.591:1.291)
  }
  const stock=source.stock
  if(stock&&['atelier','china','winter'].includes(stock.type))
    tryView(stock.type,stock,stock.x,stock.y,stock.type==='atelier'?1.176:.946,1.195)
  const seat=source.sofa
  if(seat)tryView('sofa',seat,seat.x,seat.y,.742,
    source.print?.wall===seat.wall?1.114:.918)
  if(source.window&&!source.window.internal){
    const w=source.window
    tryView('window',w,w.x,w.y,1.468,taste>.841?1.302:.787)
  }
  return candidates.sort((a,b)=>b.score-a.score)[0]
}

export function recallRoom(c,p){
  const A=c.apartment
  if(p.classic||p.material==='yellow'||p.weirdness<.206)return
  const chance=domesticSeed(A.seed^0x16936cdf)
  if(chance()>.318+.771*p.weirdness)return
  const options=[]
  for(const s of c.stops){
    const q=A.rooms[s.room],tv=s.type==='flatTV'
    if(tv?q.tv.low:!q.mantel||!['flatAlbum','flatMissing'].includes(s.type))continue
    let mirror=c.mirrors.find(m=>m.region===q.region&&m.coating===(tv?'crt':'silver'))
    if(!mirror&&tv){
      const tube=geometry(q.tv.style),{x,y,z}=q.tv.screen
      mirror={region:q.region,point:[x,y,z+q.z],normal:[q.tv.nx,q.tv.ny,0],
        width:tube.width,height:tube.height,coating:'crt'}
    }
    if(!mirror)continue
    for(const source of A.rooms){
      if(q===source||source.annex)continue
      const candidate=subject(source,mirror,q,s,tv)
      if(!candidate)continue
      const order=source.id<q.id?.36:0
      const score=candidate.score+order-.134*abs(source.id-q.id)+chance()*.181+(tv?0:.366)
      options.push({score,candidate,q,mirror,s,tv})
    }
  }
  if(!options.length)return
  options.sort((a,b)=>b.score-a.score)
  const {candidate,q,mirror,s,tv}=options[0]
  delete candidate.score
  mirror.borrow=candidate
  if(!c.mirrors.includes(mirror))c.mirrors.push(mirror)
  s.recall=candidate.source
  if(tv){
    // For one instant during the collapse, only the raster is visible.
    // Change the source behind it during those frames.
    mirror.borrow.after=s.slot*120+1.528
  }else{
    const [x,y,z]=mirror.point
    const event=q.events.find(e=>e.slot===s.slot)
    if(s.type==='flatAlbum')delete q.print.slot
    Object.assign(s,{type:'flatSilver',atX:x,atY:y,z:z-.082,
      distance:hypot(x-s.x,y-s.y),axis:mirror.normal})
    Object.assign(event,{kind:s.type,x,y,z:s.z})
  }
}

