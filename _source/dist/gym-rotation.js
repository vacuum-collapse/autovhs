// The carpenters and the basket installer use dimensions along the court.
// At the drawing boundary map their points and directions to the school
// survey. This rotates real hardware, including tube normals, lettering,
// mounting plates and the beam ends. Corridor pieces already face world X/Y.
import {courtLight,installFrame,installRebound,installClock,installBenches,installLights,installSeating} from './gym-hall.js'
import {schoolPlate} from './gym-door.js'
import {furnish} from './gym-passage.js'
import {dividePractice} from './gym-practice.js'
const {abs,ceil,floor,min,max}=Math
const up=[0,0,1],down=[0,0,-1]

function courtAxes(c){
  const {sign:s,campus:{x0,C}}=c
  const p=([u,v,z])=>[x0-s*(v-29),C+s*u,z]
  const n=([u,v,z])=>[-s*v,s*u,z]
  const point=([x,y,z])=>[s*(y-C),29-s*(x-x0),z]
  const normal=([x,y,z])=>[s*y,-s*x,z]
  return {p,n,point,normal}
}
export function campusLight(room,api){
  const c=room.custom,{p,n,point,normal}=courtAxes(c)
  const l=courtLight((u,v,z,r,f)=>api.light(...p([u,v,z]),n(r),f),c.court.panes)
  return (x,y,z,r,f)=>y<c.campus.A||y>c.campus.B||abs(x-c.campus.x0)>13?
    api.light(x,y,z,r,f):l(...point([x,y,z]),normal(r),f)
}

function auditorium(room,api,g){
  const c=room.custom,{sign:s,campus:q,court}=c
  const {p,n,point}=courtAxes(c)
  const light=(u,v,z,r,flat)=>g.light(...p([u,v,z]),n(r),flat)
  const a={
    quad:api.quad,
    face:(origin,u,v,r,...args)=>api.face(p(origin),n(u),n(v),n(r),...args),
    letter:(text,origin,r,h,colour,width,opts)=>api.letter(text,p(origin),n(r),h,colour,width,
      opts?.up?{...opts,up:n(opts.up)}:opts),
    vert:(origin,r,kind,u,v,col)=>{
      // Only the active ring moves. Leave its material and travel
      // bounds intact. A negative cord ID selects the rotated impulse.
      if(kind===920){
        if(origin[0]*s<0)kind=20
        else u=-1-u
      }
      return api.vert(p(origin),n(r),kind,u,v,col)
    }
  }
  const kit={...g,light,
    wallFrame:(u,v,nx,ny)=>{
      const [x,y]=p([u,v,0]),[rx,ry]=n([nx,ny,0])
      const f=g.wallFrame(x,y,rx,ry)
      return {...f,at:(a,b,z)=>[u-ny*a+nx*b,v+nx*a+ny*b,z],normal:[nx,ny,0],along:[-ny,nx,0]}
    },
    block:(x,y,z,w,d,...args)=>g.block(...p([x,y,z]),d,w,...args),
    rod:(u,v,...args)=>g.rod(p(u),p(v),...args),
    shadow:(u,v,w,d)=>{const [x,y]=p([u,v,0]);g.shadow(x,y,d,w)}
  }
  const highBays=c.highBays.map(b=>{
    const [x,y]=point([b.x,b.y,0])
    return {...b,x,y}
  })
  const bleachers={x:s*(c.score.y-q.C)}
  const local={...room,custom:{...c,bleachers,highBays}}
  installSeating(local,a,kit)
  installClock(local,a,kit)
  installRebound(local,a,kit)
  installFrame(local,a,kit)
  installLights(local,a,kit)
  installBenches(local,a,kit)

  // Keep the 35-bit illuminated roof mask in survey order. Floor
  // material 993 uses the same high words, with the old inset bit
  // identifying which half of a division carries an extra basket.
  const bits=[(court.shape+8*court.scheme+32*(c.annex?.type||0))*131072,
    (floor(court.scale*8)+(court.echoes?8:0)+(q.split?16:0)+(q.split?.lane<0?32:0))*262144]
  for(const [k,b] of highBays.entries())if(b.power)bits[k<17?0:1]+=2**(k<17?k:k-17)
  const h=q.B-q.A,w=26,cols=76,rows=ceil(h/.346)
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=[q.x0-13+w*i/cols,q.A+h*j/rows,0]
    const id=api.vert(u,up,993,...bits,g.light(...u,up,true))
    if(i&&j)api.quad(id-cols-2,id-cols-1,id-1,id)
  }
  api.face([q.x0-13,q.A,8.6],[w,0,0],[0,h,0],down,994,.74)
}

function corridors(room,api,g){
  const {face,vert,quad}=api,{light,tint,wallFrame,block,steel,teal,white,ink,doorPaint}=g
  const {campus:q}=room.custom
  const trim=tint(steel,.681)
  for(const [x,y,X,Y] of q.floors){
    const w=X-x,d=Y-y,rows=ceil(d/.331),cols=ceil(w/.331)
    const cross=w>d
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const p=[x+w*i/cols,y+d*j/rows,0]
      const id=vert(p,up,67,cross?d*(j/rows-.5):w*(i/cols-.5),cross?-d*.5:w*.5,light(...p,up,true))
      if(i&&j)quad(id-cols-2,id-cols-1,id-1,id)
    }
    if(d<.31)continue
    face([x,y,2.76],[w,0,0],[0,d,0],down,415,.527)
    for(let u=1.2*ceil(x/1.2);u<X;u+=1.2)
      block(u,(y+Y)*.5,2.75,.019,d,.009,tint(steel,.47))
    for(let v=.6*ceil(y/.6);v<Y;v+=.6)
      block((x+X)*.5,v,2.75,w,.018,.009,tint(steel,.43))
  }
  for(const [x,y,z,X,Y,Z] of q.walls){
    const dx=X-x,dy=Y-y,across=dx>dy
    const high=Z>3
    api.box(x,y,z,X,Y,Z,high?994:65,high?.767:.653)
    if(z>.01||Z<2.1)continue
    // A black toe rail and a thin district stripe on each exposed
    // corridor face. Stop at every jamb and end of blockwork.
    const len=max(dx,dy)
    for(const s of [-1,1]){
      const f=across?wallFrame((x+X)*.5,s<0?y:Y,0,s):wallFrame(s<0?x:X,(y+Y)*.5,s,0)
      if(len<.2)continue
      const l=light(...f.at(0,.026,.64),f.normal)
      f.b(0,.008,.001,len,.016,.088,tint(ink,l),404)
      f.b(0,.009,.088,len,.017,.007,tint(steel,l),131)
      if(!high){
        f.f(0,.003,1.116,len,.058,tint(teal,l),404)
        f.f(0,.003,1.189,len,.012,tint(steel,l),131)
      }
    }
  }
  for(const {x,y,nx,ny,half,h} of q.frames){
    for(const s of [-1,1]){
      const f=wallFrame(x,y,s*nx,s*ny)
      for(const k of [-1,1]){
        const u=(half+.008)*k
        f.b(u,.065,.001,.079,.13,h+.048,trim,404)
        f.b(u,.136,.001,.041,.013,h+.04,tint(teal,.913),404)
        f.f(u,.143,.193,.041,.472,trim,131)
        for(const z of [.318,1.575,2.071])f.f(u,.144,z,.011,.011,ink,404)
      }
      f.b(0,.071,h-.006,2*half+.093,.137,.072,trim,404)
      f.f(0,.141,h+.024,2*half+.078,.02,tint(white,.65),131)
      f.b(0,.049,.001,2*half-.067,.104,.007,trim,131)
    }
  }
  for(const d of [q.start,q.finish]){
    if(d===q.start&&q.type==='open')continue
    const {x,y,nx,ny}=d
    const jamb=wallFrame(x,y,nx,ny)
    const reverse=wallFrame(x-.2*nx,y-.2*ny,-nx,-ny)
    g.doors(jamb,true,doorPaint)
    if(d!==q.start||q.type!=='end')schoolPlate(api,jamb,'GYMNASIUM',doorPaint)
    schoolPlate(api,reverse,'EXIT',doorPaint)
    // The paint changes at the inner side of the door. A thin metal
    // stop on the court floor catches the reflection at a grazing angle.
    reverse.b(0,.024,.002,2.05,.05,.006,tint(steel,.81),131)
  }
  if(q.type==='open'){
    const f=wallFrame(room.entry,.2,0,1)
    for(const s of [-1,1])f.b(s*1.204,-.081,0,.064,.221,2.272,trim,131)
    f.b(0,-.076,2.208,2.478,.223,.061,trim,131)
    schoolPlate(api,f,'HALL',doorPaint)
  }
  furnish(room,api,g,q)
}

export function buildCampus(room,api,g){
  auditorium(room,api,g)
  corridors(room,api,g)
  if(room.custom.campus.split)dividePractice(room,api,g)
}
