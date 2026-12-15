// A single joinery section travels around different parts of the
// tenancy. The ribs on the cast columns line up with the rolled base.
import {leaseNotices} from './notice.js'
import {officeJoinery} from './office-joinery.js'
import {hatchSide} from './hatches.js'
import {specification} from './interiors.js'
import {printUV} from './printing.js'
const {abs,min,max,ceil,cos,sin,hypot,PI}=Math
const TAU=2*PI
export function leaseDistances(room){
  if(!room.lease)return null
  const p=room.path
  // Only for changing the density of light samples. A conservative
  // bound is enough since the route never changes after construction.
  const path=[]
  let last=-2
  for(const a of p)if(a.s-last>.729){path.push(a);last=a.s}
  path.push(p.at(-1))
  // The straight portions of the new survey can be an entire rank
  // long. Keep the fittings between the turns at close detail too.
  if(room.lease.scheme)for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i],length=b.s-a.s
    for(let s=.729;s<length-.36;s+=.729){
      path.push({x:a.x+(b.x-a.x)*s/length,y:a.y+(b.y-a.y)*s/length})
    }
  }
  return (l,b,r,t)=>{
    let d=99
    for(const a of path){
      const x=max(0,l-a.x,a.x-r),y=max(0,b-a.y,a.y-t)
      d=min(d,x*x+y*y)
    }
    return d<23?0:d<73?1:2
  }
}
export function drumPost(room,{vert,quad,light},column,lod){
  const {x,y,X,Y,Z}=column
  const {cap}=specification(room)
  const radius=(X-x)*.5,cx=x+radius,cy=y+radius
  const n=lod===0?32:lod===1?20:14
  const ring=(r,h,R,H,m,rows=1)=>{
    const l=hypot(R-r,H-h),lift=(r-R)/l,out=(H-h)/l
    for(let i=0;i<=n;i++){
      const a=i*TAU/n,c=cos(a),s=sin(a)
      const normal=[out*c,out*s,lift]
      for(let j=0;j<=rows;j++){
        const d=radius+r+(R-r)*j/rows
        const p=[cx+d*c,cy+d*s,h+(H-h)*j/rows]
        const id=vert(p,normal,m,radius*a,p[2],light(...p,normal))
        if(i&&j)quad(id-rows-2,id-rows-1,id-1,id)
      }
    }
  }
  const sample=lod===0?10:lod===1?6:4
  ring(0,.01,0,Z,740,sample)
  const section=[
    [.027,.001],[.027,.007],[.012,.022],[.012,.108],[.015,.113],[.01,.12],[0,.12]
  ]
  if(lod===2)section.splice(1,4)
  for(let i=1;i<section.length;i++)ring(...section[i-1],...section[i],i<4?3:4)
  if(cap&&!room.ceiling){
    ring(0,cap-.045,.029,cap-.035,128)
    ring(.029,cap-.035,.029,cap+.018,128)
    ring(.029,cap+.018,0,cap+.024,128)
  }
  ring(0,Z-.088,.006,Z-.084,127)
  ring(.006,Z-.084,.021,Z-.036,127)
  ring(.021,Z-.036,.056,Z-.028,127)
  ring(.056,Z-.028,.056,Z,127)
}

export function leaseFittings(room,api,distance){
  if(!room.lease||room.profile.classic)return
  const {box,light,tube,vert,quad}=api
  const p=room.profile
  const wood=p.material==='wood'||p.material==='auto'&&p.style>.478
  const frame=wood?741:742
  const up=[0,0,1]
  function counter(q){
    const {at,vertical,a,b,head:h,hatch,thick}=q
    const o=thick*.5
    const point=(u,w,z)=>vertical?[at+w,u,z]:[u,at+w,z]
    const normal=(d,s=0)=>vertical?[d,s,0]:[s,d,0]
    const lod=distance(...point(a,0,0).slice(0,2),...point(b,0,0).slice(0,2))
    const part=(x,X,y,Y,z,Z,m,step=1.42)=>{
      if(x>=X||y>=Y||z>=Z)return
      box(...point(x,y,z),...point(X,Y,Z),m,step)
    }
    const wrap=(u,t,z,Z,m)=>{
      part(u-t,u+t,-o-.013,o+.013,z,Z,m)
    }
    const base=hatch?.957:0
    const fascia=lod===0?.767:1.291
    // Rebated hardwood reveals and the narrow return of the stop.
    for(const x of [a,b]){
      const j=x===a?1:-1
      wrap(x,.028,base,h,frame)
      if(!lod)part(x+j*.029-.002,x+j*.029+.002,-o*.48,o*.48,base,h-.03,743)
    }
    part(a-.028,b+.028,-o-.013,o+.013,h-.029,h+.024,frame,fascia)
    if(lod===2&&!hatch)return
    for(const s of [-1,1]){
      const strip=(x,X,y,Y,z,Z,m)=>s===1?
        part(x,X,o+y,o+Y,z,Z,m,fascia):part(x,X,-o-Y,-o-y,z,Z,m,fascia)
      strip(a-.071,b+.071,.012,.024,h-.024,h+.072,frame)
      if(!lod)strip(a-.072,b+.072,.024,.027,h+.057,h+.065,frame)
      for(const x of [a,b]){
        const j=x===a?-1:1,mid=x+j*.027
        strip(mid-.046,mid+.046,.012,.024,base,h-.024,frame)
        if(!lod){
          strip(x+j*.059-.004,x+j*.059+.004,.024,.027,base,h-.024,frame)
          strip(mid-.047,mid+.047,.024,.031,base,base+.14,frame)
          // A dark hairline never continues across the head board.
          strip(mid-.045,mid+.045,.024,.0249,h-.0255,h-.0238,743)
          for(const z of [max(.294,base+.179),h-.203]){
            const u=point(mid,s*(o+.024),z),n=normal(s)
            tube(u,point(mid,s*(o+.025),z),.0037,744,light(...u,n),6)
          }
        }
      }
    }
    if(!hatch)return
    // A thick writing shelf passes through the opening. Its edge is
    // built up underneath, with worn pin-strip on the polished top.
    const d=o+.173
    part(a-.094,b+.094,-d,d,.945,.978,741,.651)
    for(const s of [-1,1]){
      const w=d*s
      part(a-.073,b+.073,(d*.96)*s-.005,(d*.96)*s+.005,.977,.979,744)
      part(a-.094,b+.094,w-.004,w+.004,.947,.976,frame)
      if(!lod)for(const u of [a+.158,b-.158]){
        const n=normal(s),C=light(...point(u,s*(o+.061),.92),n)
        part(u-.017,u+.017,min(s*o,s*(o+.134)),max(s*o,s*(o+.134)),.934,.945,747)
        tube(point(u,s*(o+.007),.813),point(u,s*(o+.131),.937),.0083,747,C,6)
      }
    }
    // A sliding pane of wired glass catches light from the floor on
    // the other side. One jamb is open, with twin metal guide channels.
    const side=hatchSide(q.edge)
    const lo=side===1?(a+b)*.5-.094:a+.035,hi=side===1?b-.035:(a+b)*.5+.094
    part(a+.03,b-.03,-.022,.022,.978,.985,747)
    part(a+.03,b-.03,-.022,.022,h-.053,h-.03,747)
    part(lo,hi,-.004,.004,.994,h-.062,745,.483)
    for(const u of [lo,hi])part(u-.012,u+.012,-.011,.011,.982,h-.048,747)
    part(lo,hi,-.009,.009,.982,1.005,747)
    part(lo,hi,-.009,.009,h-.072,h-.047,747)
    const tab=side===1?lo+.061:hi-.061
    part(tab-.016,tab+.016,-.024,.023,1.123,1.205,747)
    if(q.edge===room.lease.shutter?.edge){
      // The clear half accepts a second matching panel on the inside
      // track. Both stiles clear the laminate and enter the same rebate.
      const metal=753,pane=752,wo=side*.035
      part(lo,hi,wo-.004,wo+.004,.994,h-.062,pane,.423)
      for(const u of [lo,hi])part(u-.011,u+.011,wo-.01,wo+.01,.982,h-.048,metal)
      for(const z of [.985,h-.072])part(lo,hi,wo-.01,wo+.01,z,z+.019,metal)
      const handle=side===1?lo+.037:hi-.037
      part(handle-.014,handle+.014,wo-.023,wo+.023,1.182,1.294,metal)
      part(a+.031,b-.031,wo-.011,wo+.011,.978,.985,747)
      part(a+.031,b-.031,wo-.011,wo+.011,h-.052,h-.029,747)
    }
    if(lod||p.clutter<.164||((p.seed^q.edge)&7)>p.clutter*8)return
    // The form is on the clerk's side of the glass, pinched under
    // the front retaining lip. Keep the sheet inside the ledge.
    const center=side===1?lo-.211:hi+.211
    const w=.103,t=.079,along=vertical?-1:1
    const x=center,y=side*(d-.092)
    part(x-w,x+w,y-t,y+t,.978,.981,742)
    const topic=['transfer','memo','register','timecard'][(q.edge+(p.seed&31))%4]
    const l=light(...point(x,y,.985),up)
    const A=(a,b,u,v)=>vert(point(a,b,.98144),up,600,...printUV(topic,u,v),l)
    quad(A(x-w,y+t*along,0,0),A(x+w,y+t*along,1,0),
         A(x-w,y-t*along,0,1),A(x+w,y-t*along,1,1))
  }
  for(const q of room.lease.trims)counter(q)
  if(room.lease.joinery)officeJoinery(room,api,distance)
  leaseNotices(room,api)
}
