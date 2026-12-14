import {reach} from './gaze.js'
import {printUV} from './printing.js'
import {random,at} from './plan.js'

const {min,max,abs,hypot}=Math

// Use a real uninterrupted interval of masonry seen from one of the
// public bays. Leave the meeting stile, corner posts and hatches clear.
export function noticeSpots(room){
  const p=room.profile
  if(!room.lease||p.classic||p.ornament<.16||p.density===0)return []
  const r=random(p.seed^0x72a19497)
  const {kind}=room
  const publicWing=kind==='reception'||kind==='gallery'
  const wanted=Math.floor(p.ornament*(publicWing?5.4:2.33)+.38*r())
  if(!wanted)return []
  const list=[]
  const positions=[]
  for(let d=1.6;d<room.length;d+=1.24){
    const [x,y]=at(room,d),[u,v]=at(room,d+1.3)
    const w=hypot(u-x,v-y)||1
    positions.push([x,y,(u-x)/w,(v-y)/w])
  }
  for(const a of room.walls){
    if(a.edge==null||a.z>.035||a.Z<2.55)continue
    const vertical=a.Y-a.y>a.X-a.x
    const span=vertical?a.Y-a.y:a.X-a.x
    if(span<1.53)continue
    for(const side of [-1,1]){
      const x=vertical?(side>0?a.X:a.x):(a.X+a.x)*.5
      const y=vertical?(a.Y+a.y)*.5:(side>0?a.Y:a.y)
      const nx=vertical?side:0,ny=vertical?0:side
      if(room.props.some(q=>hypot(q.x-x,q.y-y)<1.351))continue
      if(room.walls.some(b=>a!==b&&hypot(max(0,b.x-x,x-b.X),max(0,b.y-y,y-b.Y))<.702))continue
      let best=-9
      for(const [u,v,U,V] of positions){
        const dx=x-u,dy=y-v,d=hypot(dx,dy)
        if(d>7.44||d<1.186)continue
        const seen=-(dx*nx+dy*ny)/d,view=(U*dx+V*dy)/d
        if(seen<.433||view<.198)continue
        if(reach(room,u,v,Math.atan2(dx,dy),1.622,d)<d-.025)continue
        best=max(best,.713*seen+.437*view-.157*abs(3.43-d))
      }
      if(best>-.03)list.push({x,y,nx,ny,w:.674+.324*r(),z:1.55+.147*r(),edge:a.edge,score:best+.87*r()})
    }
  }
  const picked=[]
  const book=['address','cromer','trail','savings']
  for(const a of list.sort((a,b)=>b.score-a.score)){
    if(picked.some(b=>b.edge===a.edge||hypot(a.x-b.x,a.y-b.y)<5.71))continue
    a.art=book[Math.floor(4*r())]
    a.timber=p.material==='wood'||r()<.32
    picked.push(a)
    if(picked.length>=wanted)break
  }
  return picked
}

export function leaseNotices(room,{box,light,quad,vert}){
  for(const {x,y,z,nx,ny,w,art,timber} of noticeSpots(room)){
    const U=w*.5,V=w/3
    const spot=(u,v,d)=>[x-u*ny+d*nx,y+u*nx+d*ny,z+v]
    const piece=(a,b,c,e,d,D,m)=>{
      const p=spot(a,c,d),q=spot(b,e,D)
      box(min(p[0],q[0]),min(p[1],q[1]),p[2],max(p[0],q[0]),max(p[1],q[1]),q[2],m,.46)
    }
    const border=timber?741:747
    piece(-U-.012,U+.012,-V-.012,V+.012,.001,.018,743)
    piece(-U-.037,U+.037,-V-.037,V+.037,.012,.026,742)
    for(const k of [-1,1]){
      piece(-U-.063,U+.063,k*(V+.048)-.015,k*(V+.048)+.015,.009,.041,border)
      piece(k*(U+.048)-.015,k*(U+.048)+.015,-V-.033,V+.033,.009,.041,border)
    }
    const n=[nx,ny,0]
    const vertex=(u,v)=>{
      const p=spot((u-.5)*w,(.5-v)*w/1.5,.027)
      return vert(p,n,601,...printUV(art,u,v),light(...p,n))
    }
    quad(vertex(0,0),vertex(1,0),vertex(0,1),vertex(1,1))
  }
}
