import {leaseAudio} from './lease-audio.js'
import {apartmentAudio} from './enfilade-audio.js'
import {classAudio} from './class-audio.js'

const {sqrt,abs,min,max,hypot,sin,cos,atan2}=Math
const clip=x=>max(0,min(1,x))
function ramp(x,l,h){
  const u=clip((x-l)/(h-l))
  return u*u*(3-2*u)
}
export function localSound(kind){
  if(kind==='enfilade')return apartmentAudio
  if(kind==='classrooms')return classAudio
  if(kind==='lease')return leaseAudio
}

// A bay shares an opening only with the next bay. The vestibule,
// corridor and a room visible behind a blind are distinct volumes,
// even when the walker is looking all the way through several doors.
const buildings=new WeakMap()
const floors={oak:.12,linoleum:.082,carpet:.402,tile:.034,stone:.042}
function building(r){
  const c=r.custom
  if(buildings.has(c))return buildings.get(c)
  const data=localSound(r.kind).layout(c)
  const {cells,doors,hall}=data
  const byId=new Map(cells.map(q=>[q.id,q]))
  hall.doors=[]
  for(const q of cells){
    const w=q.X-q.x,d=q.Y-q.y,area=w*d,h=q.roof-(q.base??0)
    // Mid-band Sabine estimate. Account for the individual furniture
    // fitted into the room, not just the requested density.
    const wall=2*h*(w+d),floor=floors[q.floor]??.11
    const absorb=area*(floor+q.ceiling)+wall*q.plaster+q.extra
    const decay=.161*area*h/absorb
    const live=clip((decay-.32)/2.13)
    const cloth=clip(floor*1.41+q.extra/(area*.724))
    q.tail=.019+.178*live*live
    q.space=.172+.396*sqrt(live)+.039*clip((h-2.76)/1.34)
    q.bright=.454+.367*live-.272*cloth
    q.doors=[]
  }
  for(const d of doors){
    d.left=byId.get(d.a)??hall
    d.right=byId.get(d.b)??hall
    d.left.doors.push(d);d.right.doors.push(d)
  }
  data.screens=doors.filter(d=>d.barrier)
  buildings.set(c,data)
  return data
}
function locate(data,x,y){
  for(const q of data.cells)
    if(x>=q.x&&x<=q.X&&y>=q.y&&y<=q.Y)return q
  return data.hall
}

export function localFloor(r,f){
  const data=building(r)
  if(!f)return data.hall.floor
  const tread=data.tread?.(f)
  if(tread)return tread
  const q=locate(data,f.x,f.y)
  const rug=q.rug
  if(rug&&f.x>=rug[0]&&f.x<=rug[2]&&f.y>=rug[1]&&f.y<=rug[3])return 'carpet'
  return q.floor
}

export function localMix(r,f){
  const data=building(r)
  const {x,y}=f
  const q=locate(data,x,y)
  let {roof,space,tail,bright}=q
  const t=f.encounter??-1
  for(const d of q.doors){
    const dx=x-d.x,dy=y-d.y
    if(abs(dx)>3.2||abs(dy)>3.2)continue
    const depth=abs(dx*d.nx+dy*d.ny)
    const jamb=abs(d.nx*dy-d.ny*dx)-d.width*.5
    const k=(1-ramp(depth,0,1.628))*(1-ramp(jamb,0,.91))
    if(!k)continue
    const open=d.gap?d.gap(t):1
    const mix=.5*k*open
    const other=q===d.left?d.right:d.left
    space+=mix*(other.space-space)
    tail+=mix*(other.tail-tail)
    bright+=mix*(other.bright-bright)
    if(d.kind==='window')continue
    // The ceiling return descends under the lintel itself. A listener
    // half a pace back from a closed door keeps the room's own ceiling.
    const edge=(1-ramp(depth,.094,.468))*(1-ramp(jamb,-.033,.079))
    roof+=edge*(min(d.h,roof)-roof)
  }
  return {space,tail,bright,roof,cell:q}
}

export function localPanels(f,r,state,add){
  const q=state.cell
  if(!q)return
  for(const a of q.panels){
    if(f.z<a.z||f.z>a.Z)continue
    add(a.x,a.y,a.u,a.v,a.reflect)
  }
  for(const d of q.doors)if(d.panels&&f.z<d.h&&f.z>d.sill)
    d.panels(f.encounter??-1,add)
}

// Use the shortest path over the edge of a visible opening when the
// straight ray clips a jamb. The extra path length sets the loss and
// the apparent direction tends to the doorway. Do not bend around
// two solid partitions or across a sealed chamber.
export function localPath(r,f,s,loss,distance,az){
  const data=building(r)
  const ear=locate(data,f.x,f.y),emit=locate(data,s.x,s.y)
  const t=f.encounter??-1
  const x=f.x,y=f.y,z=f.z??1.55,Z=s.z??1.3
  const dx=s.x-x,dy=s.y-y,dz=Z-z
  const glass=data.panes&&(ear!==emit||data.interior)?data.panes(x,y,z,dx,dy,dz,ear===emit):0
  let best
  if(ear!==emit)for(const d of ear.doors){
    if(!((d.left===ear&&d.right===emit)||(d.right===ear&&d.left===emit)))continue
    const {nx,ny}=d
    const start=(x-d.x)*nx+(y-d.y)*ny,span=dx*nx+dy*ny
    if(abs(span)<.00001)continue
    const u=-start/span
    if(u<0||u>1)continue
    const centre=(y+u*dy-d.y)*nx-(x+u*dx-d.x)*ny
    const height=z+u*dz
    const width=d.width*.5-.056
    const margin=max(0,abs(centre)-width,d.sill-height,height-d.h)
    // Restrict corridor diffraction to the facing hall. A parallel
    // wall across the passage could otherwise appear transparent.
    if(d.aisle&&abs(ear===data.hall?start:start+span)>d.aisle+.028)continue
    if(margin>max(1.43,d.width*1.69))continue
    const a=min(width,max(-width,centre))
    const b=min(d.h,max(d.sill,height))
    const X=d.x-a*ny,Y=d.y+a*nx
    const p=hypot(X-x,Y-y,b-z),q=hypot(s.x-X,s.y-Y,Z-b)
    const extra=max(0,p+q-distance)
    const bend=ramp(margin,.016,.92)*ramp(p,.085,.671)*(1-ramp(margin,1.24,2.77))
    const delta=atan2(X-x,Y-y)-az
    // At a wavelength near 1 kHz, path excess of half a wavelength
    // already takes the edge off a tick. The low end bleeds through.
    const fringe=sqrt(2*extra/.343)
    const grazing=ramp(margin,.021,.347)
    const around=.169*grazing+.524*min(2,fringe)
    const leak=d.barrier?d.barrier(t,f,s,centre):0
    const obstruct=min(loss+glass,around)+leak
    if(best&&obstruct>=best.loss)continue
    best={loss:obstruct,az:az+bend*atan2(sin(delta),cos(delta))}
  }
  if(best)return best
  // On a long axial plan a source can be several rooms away, or in
  // the same room as an open leaf projecting out into the floor.
  let extra=0
  for(const d of data.screens){
    const l=d.kind==='pair'?d.width*.654:d.width*.5
    if(min(x,s.x)>d.x+l||max(x,s.x)<d.x-l||min(y,s.y)>d.y+l||max(y,s.y)<d.y-l)continue
    if(d.kind==='window'){
      const a=dx*d.nx+dy*d.ny
      if(abs(a)<1e-5)continue
      const u=((d.x-x)*d.nx+(d.y-y)*d.ny)/a
      if(u<=0||u>=1||z+dz*u<d.sill||z+dz*u>d.h)continue
      if(abs((x+dx*u-d.x)*d.ny-(y+dy*u-d.y)*d.nx)>l)continue
    }
    extra+=d.barrier(t,f,s)
  }
  if(extra||glass)return {az,loss:loss+extra+glass}
}
