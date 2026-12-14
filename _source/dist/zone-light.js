// The carpet should receive a narrow occlusion at every foot as well as
// the larger, weaker penumbra cast through the top of a desk or seat.
import {lotBasis} from './lot-basis.js'
const {abs,min,max}=Math
const {plus,rotate}=lotBasis
const up=[0,0,1]
// Sample the diffusers against the room, including the transom above
// an opening. A lamp on the other side of a partition cannot form a
// hard white rectangle on the door of a cabinet.
function uncovered(walls,x,y,z,X,Y,Z){
  const u=1/(X-x||1e-8),v=1/(Y-y||1e-8),w=1/(Z-z||1e-8)
  for(const a of walls){
    if(a.Z<=z||x<a.x&&X<a.x||x>a.X&&X>a.X||y<a.y&&Y<a.y||y>a.Y&&Y>a.Y)continue
    const l=(a.x-x)*u,r=(a.X-x)*u,b=(a.y-y)*v,t=(a.Y-y)*v
    const lo=max(0,min(l,r),min(b,t),(a.z-z)*w)
    const hi=min(1,max(l,r),max(b,t),(a.Z-z)*w)
    if(lo+.0001<hi)return false
  }
  return true
}
export function localPanels(room,x,y,z,level){
  const sources=[]
  for(const a of room.emitters||[]){
    if(a.practical||!a.energy||a.z<z+.115)continue
    const dx=a.x-x,dy=a.y-y,dz=a.z-z
    const d2=dx*dx+dy*dy+dz*dz
    if(d2>43)continue
    const flux=a.energy/level
    const score=flux*dz/(d2*Math.sqrt(d2))
    if(sources.length===2&&score<sources[1].score)continue
    const visible=(u,v)=>uncovered(room.walls,x,y,z,a.x+u,a.y+v,a.z)
    const coverage=.5*visible(0,0)+.25*visible(-a.w*.751,a.h*.72)+.25*visible(a.w*.751,-a.h*.72)
    if(!coverage)continue
    const code=4*((a.circuit??0)+1)+min(3.91,max(.001,flux*coverage))
    const record={score:score*coverage,source:[a.x,a.y,a.z,code]}
    if(!sources[0]||sources[0].score<record.score)sources.unshift(record)
    else if(!sources[1]||sources[1].score<record.score)sources[1]=record
    if(sources.length>2)sources.pop()
  }
  return sources.map(q=>q.source)
}
export function stationLights(room,api,stream,level,station){
  for(const entry of station.seats){
    const {item,axes,origin,color,id,shade,contacts}=entry
    const [x,y,z]=origin
    const [w,d,h]=item.size
    const sky=api.light(x,y,z+h*.744,up)
    const illum=sky.map(v=>.054+.908*min(1.85,v/level))
    illum.banks=sky.banks
    const sources=localPanels(room,x,y,z+.744*h,level)
    stream.place(item,origin,axes,color,illum,id,shade,contacts,sources,entry.programme)
    if(z>.01)continue
    const c=axes[0][0],s=axes[0][1]
    function contact([a,b],wide,deep,soft,strength,height){
      const W=wide+2*soft,D=deep+2*soft
      api.face([a-.5*c*W+.5*s*D,b-.5*s*W-.5*c*D,height],
        [c*W,s*W,0],[-s*D,c*D,0],up,15,4096,
        [min(.49,1.34*soft/W),min(.49,1.34*soft/D),-strength])
    }
    const desk=item.kind==='desk',seat=item.kind==='chair'||item.kind==='armchair'
    contact([x,y],w*.81,d*.811,.094+min(.19,h*.244),desk?.273:seat?.218:.26,.00091)
    for(const [a,b,t,X,Y,Z] of item.cells){
      const gap=t-.5*Z
      if(gap>.054||abs(a)>w||abs(b)>d)continue
      const center=plus(origin,rotate(axes,[a,b,0]))
      const spread=.024+.21*min(X,Y,.258)+.31*max(0,gap)
      contact(center,X,Y,spread,min(X,Y)<.3?.487:.308,.00113)
    }
  }
}
