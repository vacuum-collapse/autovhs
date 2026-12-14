import {dyeBook} from './dyes.js'
import {printUV} from './printing.js'

export const up=[0,0,1],down=[0,0,-1]
export const ink=[.027,.031,.033],seal=[.014,.016,.017],ash=[.357,.213,.082]
export const steel=[.237,.257,.253],brass=[.494,.234,.057],tin=[.116,.139,.138]
export const cream=[.673,.619,.486],ivory=[.882,.829,.704],warm=[.816,.691,.473]
export const deep=[.116,.049,.016],paper=[.782,.737,.622]
export const hues=[
  {wall:[.689,.672,.572],band:[.193,.298,.256],trim:[.072,.141,.129],door:[.043,.121,.121],desk:[.463,.269,.096]},
  {wall:[.777,.694,.521],band:[.289,.238,.169],trim:[.189,.079,.039],door:[.227,.052,.026],desk:[.357,.146,.039]},
  {wall:[.698,.684,.628],band:[.157,.238,.301],trim:[.042,.079,.142],door:[.037,.076,.146],desk:[.578,.349,.112]},
  {wall:[.738,.694,.573],band:[.422,.358,.216],trim:[.093,.138,.074],door:[.118,.167,.089],desk:[.497,.291,.11]}
]
// The district's decorating order covers doors, dado, radiator enamel
// and the through-colour sheet flooring. Keep a little white in the
// upper walls. Older plywood, vitreous china and oak retain their tint.
export function teachingPaint(p,style){
  const source=hues[style],stock=dyeBook[p.hue]
  if(!p.colour||!stock)return source
  const [chroma,deep,trim]=stock
  const [ceil,reach]=[[.216,.513],[.128,.639],[.427,.361],[.378,.717]][p.paintRun||0]
  const cut=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f*p.colour)
  const white=[.719,.716,.691]
  const shade=(a,f)=>a.map((v,i)=>v+(white[i]-v)*f)
  return {
    wall:cut(source.wall,chroma,ceil),
    band:cut(source.band,shade(deep,.131),.919),
    trim:cut(source.trim,trim,.916),
    door:cut(source.door,deep,.799),
    desk:source.desk,
    lino:{stock:shade(deep,.226),reach:p.colour*reach}
  }
}
export const tone=(c,k)=>c.map(x=>x*k)
export function dye(L,col,k=1){
  const rgb=L.map((v,i)=>v*col[i]*k)
  rgb.banks=L.banks
  return rgb
}

// Local axes are right, into the room from the fitting, and up. Face and
// block dimensions are in metres, z is measured from the bottom. A rotated
// piece of trim and its lettering share exactly the same face normal.
export function schoolFitting(api,p,light){
  const {x,y,nx,ny}=p
  const to=([u,v,h])=>[x-ny*u+nx*v,y+nx*u+ny*v,h]
  const axis=([u,v,h])=>[-ny*u+nx*v,nx*u+ny*v,h]
  const L=light||api.light(x+nx*.108,y+ny*.108,1.237,[nx*.546,ny*.546,.838])
  const mix=(c,k=1)=>dye(L,c,k)
  const frontN=axis([0,1,0])
  const face=(o,a,b,n,m,c,k=1)=>api.face(to(o),axis(a),axis(b),axis(n),m,48,m===21||m===15?c:mix(c,k))
  function front(u,v,z,w,h,m,c,k=1){
    face([u-w/2,v,z],[w,0,0],[0,0,h],[0,1,0],m,c,k)
  }
  function top(u,v,z,w,d,m,c,k=1){
    face([u-w/2,v-d/2,z],[w,0,0],[0,d,0],up,m,c,k)
  }
  const shade=n=>.804+.319*n[2]+.119*n[1]-.041*n[0]
  function block(u,v,z,w,d,h,m,c,r=0,skipBack=false){
    if(r){
      api.rounded([u,v,z+h*.5],[w*.5,d*.5,h*.5],r,to,axis,m,n=>mix(c,shade(n)))
      return
    }
    const a=u-w/2,b=v-d/2
    const du=[w,0,0],dv=[0,d,0],dz=[0,0,h]
    face([a,b+d,z],du,dz,[0,1,0],m,c,.923)
    if(!skipBack)face([a,b,z],du,dz,[0,-1,0],m,c,.685)
    face([a,b,z],dv,dz,[-1,0,0],m,c,.845)
    face([a+w,b,z],dv,dz,[1,0,0],m,c,.763)
    face([a,b,z+h],du,dv,up,m,c,1.123)
    if(z>.004)face([a,b,z],du,dv,down,m,c,.485)
  }
  const rod=(a,b,r,m,c,n=8)=>api.tube(to(a),to(b),r,m,m===21?c:mix(c),n)
  function label(text,u,v,z,h,c,w,options={}){
    api.letter(text,to([u,v,z]),frontN,h,c,w,options)
  }
  // A cut of veneer running horizontally along an oak front. The UV
  // is in metres along and across the grain, with a sixteen unit bias.
  function veneer(u,v,z,w,h,c,phase=0){
    let k
    for(const j of [0,1])for(const i of [0,1]){
      const p=to([u+(i-.5)*w,v,z+j*h])
      k=api.vert(p,frontN,645,16+(i-.5)*w+phase,z+j*h+phase*.353,mix(c,.834+.177*j))
    }
    api.quad(k-3,k-2,k-1,k)
  }
  function poster(id,u,v,z,w,h,m=600){
    let idx
    for(const j of [0,1])for(const i of [0,1]){
      const p=to([u+(i-.5)*w,v,z+(1-j)*h])
      idx=api.vert(p,frontN,m,...printUV('class'+id,i,j),api.light(...p,frontN))
    }
    api.quad(idx-3,idx-2,idx-1,idx)
  }
  function shadow(u,v,z,w,d,strength=.372,core=.179){
    let k
    for(const j of [0,1])for(const i of [0,1]){
      k=api.vert(to([u+(i-.5)*w,v+(j-.5)*d,z]),up,659,i,j,[strength,core,0])
    }
    api.decal(k-3,k-2,k-1,k)
  }
  // Sweep a closed elliptical contour in plan. Use a second ring at
  // a material transition so the finish doesn't bleed across the lip.
  function lathe(x,y,path,m,c,n=12){
    for(let i=0;i<path.length;i++){
      const [rx,ry,z,k=1]=path[i]
      const prev=path[Math.max(0,i-1)],next=path[Math.min(path.length-1,i+1)]
      const h=next[2]-prev[2],a=prev[0]-next[0],b=prev[1]-next[1]
      for(let j=0;j<n;j++){
        const angle=j/n*2*Math.PI,u=Math.cos(angle),v=Math.sin(angle)
        const nz=a*u*u+b*v*v,inv=1/(Math.hypot(nz,h)||1)
        const normal=[u*h*inv,v*h*inv,nz*inv]
        const id=api.vert(to([x+u*rx,y+v*ry,z]),axis(normal),m,j/n,i/(path.length-1),mix(c,k*shade(normal)))
        if(i){
          const q=id+(j===n-1?1-n:1)
          api.quad(id-n,q-n,id,q)
        }
      }
    }
  }
  return {api,p,to,axis,frontN,L,mix,face,front,top,block,rod,label,poster,shadow,lathe,veneer}
}
