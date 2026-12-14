import {printUV} from './printing.js'
// Local coordinates are in metres, Z is height from the feet of the
// fitting. Activity is on the -Y face. X is the reader's right.
const up=[0,0,1],down=[0,0,-1],front=[0,-1,0],back=[0,1,0]
const ink=[.026,.028,.027],rubber=[.046,.044,.042],paper=[.825,.78,.657]
const zinc=[.376,.397,.392],silver=[.568,.552,.494],brass=[.428,.314,.129]
const red=[.461,.036,.023],gold=[.824,.443,.034],ceramic=[.627,.604,.533]
const finishes=[[.131,.224,.239],[.182,.271,.231],[.058,.136,.227],[.283,.304,.278]]
const sides=[-1,1]
const tau=Math.PI*2
const tint=(c,a)=>[a*c[0],a*c[1],a*c[2]]
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
function unit(a){
  const n=Math.hypot(...a)
  return n>1e-8?tint(a,1/n):up
}
const white=[1,1,1]
function fixture(api,x,y,z,dx=1,dy=0,spill=null){
  const pt=([a,b,c])=>[x+a*dx-b*dy,y+a*dy+b*dx,z+c]
  const dir=([a,b,c])=>[a*dx-b*dy,a*dy+b*dx,c]
  const bins=new Map()
  // Cache directional irradiance across small hardware on the same
  // surface. A lamp or the floor on one side can't illuminate the back
  // of a letter pocket through the divider.
  function colour(c,n,p,shade=1,m=0){
    if(m===602)return tint(c,shade)
    if(m===839||m===21||m===81)return c
    const a=Math.round(p[0]*3),b=Math.round(p[1]*4),h=Math.round(p[2]*4)
    const key=(a*128+b)*128+h
    let field=bins.get(key)
    if(!field){
      const u=pt(p),l=api.light(...u,up)
      bins.set(key,field={u,samples:[,,,,,l]})
    }
    const axis=Math.abs(n[2])>.63?2:Math.abs(n[0])>Math.abs(n[1])?0:1
    const k=2*axis+(n[axis]>0?1:0),sky=field.samples[5]
    let l=field.samples[k]
    if(!l){
      const v=[0,0,0];v[axis]=n[axis]>0?1:-1
      field.samples[k]=l=api.light(...field.u,dir(v))
    }
    const mix=k===5?.079:k===4?.18:.245
    const t=shade*(.886+.138*n[2]-.083*n[1]+.052*n[0])
    const rgb=[
      t*c[0]*((1-mix)*l[0]+mix*sky[0]+.043),
      t*c[1]*((1-mix)*l[1]+mix*sky[1]+.038),
      t*c[2]*((1-mix)*l[2]+mix*sky[2]+.03)]
    if(spill){
      const extra=spill(n,p)
      if(extra)for(let i=0;i<3;i++)rgb[i]+=extra[i]*t*c[i]
    }
    if(l.banks)rgb.banks=l.banks
    return rgb
  }
  function quad(a,b,c,d,n,paint,m=835,shade=1,name=null){
    const l=colour(paint,n,tint(add(a,d),.5),shade,m)
    const v=dir(n),p0=name?printUV(name,0,0):[0,0],p1=name?printUV(name,1,1):[1,1]
    const first=api.vert(pt(a),v,m,p0[0],p0[1],l)
    api.vert(pt(b),v,m,p1[0],p0[1],l)
    api.vert(pt(c),v,m,p0[0],p1[1],l)
    api.vert(pt(d),v,m,p1[0],p1[1],l)
    api.quad(first,first+1,first+2,first+3)
  }
  function face(p,u,v,n,c,m=835,shade=1){
    const l=colour(c,n,add(p,tint(add(u,v),.5)),shade,m)
    api.face(pt(p),dir(u),dir(v),dir(n),m,16,l)
  }
  // Bits 0 to 5 omit hidden faces in order -X +X -Y +Y -Z +Z.
  function block(x,y,z,w,d,h,c,m=835,r=0,skip=0){
    const centre=[x,y,z+h*.5]
    if(r){
      api.rounded(centre,[w*.5,d*.5,h*.5],r,pt,dir,m,(n,q)=>colour(c,n,q,1,m))
      return
    }
    const dims=[w,d,h]
    for(let k=0;k<3;k++)for(let j=0;j<2;j++){
      if(skip&(1<<(2*k+j)))continue
      const p=[x-w/2,y-d/2,z],u=[0,0,0],v=[0,0,0],n=[0,0,0]
      if(j)p[k]+=dims[k]
      const a=(k+1)%3,b=(k+2)%3
      u[a]=dims[a];v[b]=dims[b];n[k]=2*j-1
      face(p,u,v,n,c,m)
    }
  }
  // Centre, reading vector and vertical measured from top to bottom.
  function print(name,p,u,v,n=front,m=600,shade=1){
    const a=sub(p,tint(add(u,v),.5))
    quad(a,add(a,u),add(a,v),add(a,add(u,v)),n,white,m,shade,name)
  }
  function label(name,x,y,z,w,h,m=600,shade=1,angle=0){
    const co=Math.cos(angle),si=Math.sin(angle)
    print(name,[x,y,z],[w*co,0,w*si],[h*si,0,-h*co],front,m,shade)
  }
  function sheet(name,x,y,z,w,d,angle=0,shade=1){
    const co=Math.cos(angle),si=Math.sin(angle)
    print(name,[x,y,z],[w*co,w*si,0],[d*si,-d*co,0],up,600,shade)
  }
  function rod(a,b,r,c,m=836,n=6){
    api.tube(pt(a),pt(b),r,m,colour(c,[0,-.8,.6],tint(add(a,b),.5),1,m),n)
  }
  function cap(p,n,r,c,m=836,segments=8){
    const side=unit(cross(Math.abs(n[2])>.94?[1,0,0]:up,n)),other=cross(n,side)
    const l=colour(c,n,p,1,m),v=dir(n)
    let first
    for(let j=0;j<segments;j++){
      const a=tau*j/segments,u=Math.cos(a),w=Math.sin(a)
      const q=add(p,add(tint(side,r*u),tint(other,r*w)))
      const id=api.vert(pt(q),v,m,.5+.5*u,.5+.5*w,l)
      if(!j)first=id
    }
    for(let a=first,b=first+segments-1;a+1<b;a++,b--)api.quad(a,a+1,b,b-1)
  }
  function cylinder(a,b,r,c,m=836,n=8){
    const v=unit(sub(b,a))
    rod(a,b,r,c,m,n)
    cap(a,tint(v,-1),r,c,m,n);cap(b,v,r,c,m,n)
  }
  function screw(x,y,z,r=.008,c=silver){
    cap([x,y,z],front,r*1.14,ink,840,8)
    cap([x,y-.0014,z],front,r,c,840,8)
    face([x-r*.58,y-.002,z-r*.17],[r*1.16,0,r*.31],[0,0,r*.19],front,ink,20)
  }
  // Material 15 accepts a separate falloff and peak alpha. A projecting
  // bench and the small rubber feet underneath must not cast equal shade.
  function shadow(x,y,z,w,d,a=.32,soft=.4){
    const r=Math.min(w,d)*soft
    api.face(pt([x-w*.5,y-d*.5,z+.0015]),dir([w,0,0]),dir([0,d,0]),up,15,12,[r/w,r/d,-a])
  }
  function noteShadow(x,y,z,w,h,a=.21){
    const r=Math.min(w,h)*.195
    api.face(pt([x-w*.5,y,z-h*.5]),dir([w,0,0]),[0,0,h],dir(front),15,12,[r/w,r/h,-a])
  }
  return {api,pt,dir,colour,face,quad,block,print,label,sheet,rod,cap,cylinder,screw,shadow,noteShadow}
}
export const postKit={up,down,front,back,ink,rubber,paper,zinc,silver,brass,red,gold,ceramic,finishes,sides,tau,tint,add,sub,cross,unit,fixture}
