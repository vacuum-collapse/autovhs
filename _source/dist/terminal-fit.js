import {printUV} from './printing.js'

// An injection-moulded case swept from the rear face to the bezel.
// Each section describes half width and height in XZ, radius, depth,
// the longitudinal normal and a small change in finish at the blend.
export function mould({vert,quad},point,axis,sections,paint,m=481,samples=3){
  const count=4*samples
  let last
  for(const [w,h,r,v,along,gain=1] of sections){
    let start
    const radial=Math.sqrt(Math.max(0,1-along*along))
    for(let i=0;i<count;i++){
      const side=i/samples|0,t=(side+i%samples/(samples-1))*Math.PI*.5
      const a=Math.cos(t),b=Math.sin(t)
      const x=(side===0||side===3?1:-1)*(w-r)+r*a,z=(side<2?1:-1)*(h-r)+r*b
      const n=axis([a*radial,along,b*radial]),p=point([x,v,z])
      const c=paint.map(k=>k*gain*(.85+.22*n[2]-.086*n[1]))
      c.banks=paint.banks
      const k=vert(p,n,m,.5+.5*x/w,.5+.5*z/h,c)
      if(!i)start=k
      if(last!=null)quad(last+i,last+(i+1)%count,k,start+(i+1)%count)
    }
    if(last==null)cap(start)
    last=start
  }
  cap(last)
  function cap(k){
    for(let i=0;i<count/2-1;i++)quad(k+i,k+i+1,k+count-i-1,k+count-i-2)
  }
}

// A frame local to an item on the counter. Blank panels, backlit lines
// and offset cut lettering use the same return angle on either side.
export function frame(api,x,y,z,angle=0,light){
  const s=Math.sin(angle),c=Math.cos(angle)
  const axis=([u,v,h])=>[u*c+v*s,v*c-u*s,h]
  const point=([u,v,h])=>[x+u*c+v*s,y+v*c-u*s,z+h]
  const level=light||api.light(x,y,z,[0,0,1])
  const tint=(a,f=1)=>{
    const col=a.map((k,i)=>k*f*Math.max(.24,level[i]))
    col.banks=level.banks
    return col
  }
  const face=(p,u,v,n,color,m=481)=>api.face(point(p),axis(u),axis(v),axis(n),m,12,color)
  const tube=(p,q,r,color,m=480,sides=8)=>api.tube(point(p),point(q),r,m,color,sides)
  const front=(u,v,h,w,H,col,m=481)=>face([u-w/2,v,h],[w,0,0],[0,0,H],[0,-1,0],col,m)
  const top=(u,v,h,w,d,col,m=481)=>face([u-w/2,v-d/2,h],[w,0,0],[0,d,0],[0,0,1],col,m)
  const type=(text,p,size,col,w,opts={})=>api.letter(text,point(p),axis([0,-1,0]),size,col,w,{emissive:true,...opts})
  function block(u,v,h,w,d,H,col,m=481,r=0){
    if(r){
      api.rounded([u,v,h+H/2],[w/2,d/2,H/2],r,point,axis,m,n=>col.map(k=>k*(.84+.27*n[2]-.11*n[1])))
      return
    }
    if(angle===0){
      api.box(x+u-w/2,y+v-d/2,z+h,x+u+w/2,y+v+d/2,z+h+H,m,5,col)
      return
    }
    const a=u-w/2,b=v-d/2,dx=[w,0,0],dy=[0,d,0],dz=[0,0,H]
    face([a,b,h],dx,dz,[0,-1,0],col,m)
    face([a,b+d,h],dx,dz,[0,1,0],col,m)
    face([a,b,h],dy,dz,[-1,0,0],col,m)
    face([a+w,b,h],dy,dz,[1,0,0],col,m)
    face([a,b,h+H],dx,dy,[0,0,1],col,m)
    if(z+h>.001)face([a,b,h],dx,dy,[0,0,-1],col,m)
  }
  return {point,axis,tint,face,front,top,tube,type,block}
}

export const airlineColors=[
  {wood:[.172,.081,.037],skin:[.053,.121,.121],stripe:[.701,.279,.055],ink:[.028,.051,.056],shell:[.699,.663,.529]},
  {wood:[.189,.068,.033],skin:[.179,.046,.039],stripe:[.51,.299,.096],ink:[.081,.031,.023],shell:[.621,.558,.463]},
  {wood:[.283,.166,.081],skin:[.075,.11,.08],stripe:[.52,.392,.11],ink:[.019,.044,.031],shell:[.589,.565,.451]}
]

// The heavy contact beneath a heel only spans one shoe. Beneath an
// empty bank, the seat pan subtends a much smaller part of the sky.
export function contactPatch(api,point,x,y,z,w,d,strength=.29,edge=.15){
  let k
  for(const j of [0,1])for(const i of [0,1]){
    const p=point([x+(i-.5)*w,y+(j-.5)*d,z])
    k=api.vert(p,[0,0,1],508,i,j,[0,strength,edge])
  }
  api.decal(k-3,k-2,k-1,k)
}

// Print rectangles use their physical upper left and two tangent
// vectors so a paper on a seat and a wall placard share one layout.
export function airportPrint(api,id,p,u,v,n,m=601,fixed=null){
  let k
  for(const j of [0,1])for(const i of [0,1]){
    const at=p.map((a,b)=>a+i*u[b]+j*v[b])
    k=api.vert(at,n,m,...printUV('air'+id,i,j),fixed||api.light(...at,n))
  }
  api.quad(k-3,k-2,k-1,k)
}
