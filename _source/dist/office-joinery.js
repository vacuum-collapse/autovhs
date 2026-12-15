// Cast-in beams, cloth-covered dividers and venetian blinds. Fitted
// lengths come from the same post faces as the collision volumes.
import {random} from './plan.js'
import {turnedPassage} from './office-return.js'
const {min,max,round}=Math
const both=[-1,1]
const cloth=[[.169,.259,.281],[.354,.294,.214],[.225,.283,.227],[.313,.113,.126]]
const plastic=[[.039,.098,.119],[.199,.045,.033],[.094,.147,.122],[.111,.087,.067]]
const tinted=(l,ink)=>{
  const rgb=ink.map((x,i)=>x*l[i])
  rgb.banks=l.banks
  return rgb
}
export function officeJoinery(room,api,distance){
  const {lease,profile:p}=room
  const {box,face,letter,light,tube}=api
  const fabric=cloth[(p.family>>>8)&3]
  const paint=plastic[(p.family>>>10)&3]
  const wood=p.material==='wood'||p.material==='auto'&&p.style>.57
  const shell=wood?741:742
  let counter=0
  for(const q of lease.joinery){
    const {at,vertical,a,b,h,thick,type}=q
    if(q.recess){turnedPassage(room,api,q);continue}
    const o=thick*.5,m=(a+b)*.5
    const pos=(x,y,z)=>vertical?[at+y,x,z]:[x,at+y,z]
    const normal=s=>vertical?[s,0,0]:[0,s,0]
    const lod=distance(...pos(a,0,0).slice(0,2),...pos(b,0,0).slice(0,2))
    const part=(x,X,y,Y,z,Z,mat,step=1.27)=>{
      if(x>=X||y>=Y||z>=Z)return
      box(...pos(x,y,z),...pos(X,Y,Z),mat,step)
    }
    const panel=(x,X,y,z,Z,s,ink,mat=20)=>{
      const n=normal(s)
      const l=tinted(light(...pos((x+X)*.5,y,(z+Z)*.5),n),ink)
      face(pos(x,y,z),vertical?[0,X-x,0]:[X-x,0,0],[0,0,Z-z],n,mat,3,l)
    }
    const r=random(p.seed^Math.imul(q.edge,0x33c57b9d))
    if(type==='leaf'){
      const trim=wood?742:741,edge=q.side*(o+.012)
      for(const x of [a-.052,b+.052]){
        part(x-.055,x+.055,-o-.004,o+.004,.124,h-.003,trim)
        part(x-.019,x+.019,edge-.005,edge+.005,.123,h+.061,747)
      }
      part(a-.107,b+.107,-o-.004,o+.004,h-.003,h+.107,trim)
      part(a-.071,b+.071,edge-.005,edge+.005,h+.039,h+.072,747)
      // The old leaves have gone. The hinge plates are still here.
      for(const z of [.246,.76])part(b-.018,b+.002,-o*.68,o*.68,z*h,z*h+.114,744)
      continue
    }
    if(type==='beam'){
      part(a,b,-o-.021,o+.021,h-.025,h+.012,127)
      if(!lod)for(const s of both){
        const edge=s*o
        part(a,b,edge-.006,edge+.006,h+.047,h+.064,747)
      }
      continue
    }
    if(type==='screen'){
      part(a,b,-o-.021,o+.021,h-.014,h+.034,wood?741:747)
      if(lod===2)continue
      const n=max(1,round((b-a)/1.44))
      for(let i=0;i<=n;i++){
        const x=a+(b-a)*i/n
        part(max(a,x-.016),min(b,x+.016),-o-.017,o+.017,.119,h-.013,747)
      }
      for(const s of both){
        panel(a,b,s*(o+.004),.128,h-.011,s,fabric)
        if(!lod){
          const y=s*(o+.011)
          part(a,b,y-.005,y+.005,h-.158,h-.117,747)
          part(a,b,y-.005,y+.005,.128,.179,742)
        }
      }
      continue
    }
    if(type==='blind'){
      const bottom=q.sill
      part(a-.04,b+.04,-o-.035,o+.035,bottom-.03,bottom+.036,shell)
      part(a-.036,b+.036,-o-.029,o+.029,h-.058,h+.027,shell)
      for(const x of [a,b])part(x-.036,x+.036,-o-.021,o+.021,bottom+.036,h-.058,shell)
      const lifted=r()**1.7,drop=(h-bottom-.134)*(1-.72*lifted)
      const count=max(3,round(drop/(lod===2?.094:.057)))
      const front=h-.064,foot=front-drop
      const angle=.16+.72*r(),open=.055*angle
      // The late shift sometimes leaves one end of the bottom rail
      // caught in the ladder. Keep the bent stock inside the opening.
      const bend=p.disorder>.52&&r()<.32?min(.103*p.disorder,.67*drop):0
      for(let i=0;i<count;i++){
        const z=front-drop*(i+.33)/count
        const lift=bend*i/count
        const side=vertical?[0,b-a-.086,lift]:[b-a-.086,0,lift]
        for(const s of both){
          const norm=normal(s)
          norm[2]=s*(.057/open)
          norm[vertical?1:0]=-norm[2]*lift/(b-a-.086)
          const n=norm.map(v=>v/Math.hypot(...norm))
          const t=vertical?[.057,0,-open]:[0,.057,-open]
          const col=light(...pos(m,s*o,z),n)
          face(pos(a+.043,-.0285,z+open*.5+s*.0006),side,t,n,742,1.53,col)
        }
      }
      const steel=light(...pos(m,-o,foot),[0,0,1])
      tube(pos(a+.044,0,foot),pos(b-.044,0,foot+bend),.018,747,steel,6)
      if(lod===2)continue
      for(const x of [a+.207,b-.207]){
        const z=foot+(x-a)/(b-a)*bend
        for(const s of both)tube(pos(x,s*.032,z),pos(x,s*.032,front),.003,743,steel,5)
      }
      const t=r()<.5?a+.127:b-.127
      const base=bottom+.152+.141*r()
      tube(pos(t,.051,h-.043),pos(t,.051,base),.003,743,steel,6)
      tube(pos(t,.051,base),pos(t,.051,base-.054),.013,744,steel,8)
      continue
    }
    if(!p.density||p.ornament<.16||lod===2)continue
    const hatch=type==='counter'
    if(!hatch&&r()>(lease.scheme==='suites'?.78:.29)*p.ornament)continue
    const prefix=lease.scheme==='ranges'?'Range':lease.scheme==='suites'?'Room':'Office'
    const n=hatch?++counter:1+(q.edge%97)
    const label=hatch?String(n):prefix+' '+(300+n)
    const radius=hatch?.155:min(.537,(b-a)*.373)
    const z=h+.193
    for(const s of both){
      const offset=s*(o+.019)
      part(m-radius,m+radius,offset-.016,offset+.016,z-.112,z+.112,wood?744:747)
      const y=offset+s*.017
      panel(m-radius+.011,m+radius-.011,y,z-.099,z+.099,s,paint)
      letter(label,pos(m,y+s*.0016,z),normal(s),hatch?.127:.078,
        [.921,.899,.812],2*radius-.072,{font:hatch?'bold':'regular'})
    }
  }
}
