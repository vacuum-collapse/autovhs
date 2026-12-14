// Fabrication coordinates for the library. X runs along a counter or
// tangent to a bay. Positive Y runs into the bookcase. Z is always up.
const {PI,sin,cos,min,max,ceil,abs,hypot,sqrt,exp,atan2}=Math
const TAU=2*PI,both=[-1,1]
const up=[0,0,1],down=[0,0,-1],front=[0,-1,0]
const white=[1,1,1],black=[.02,.022,.021]
const unit=([a,b,c])=>{const k=1/(hypot(a,b,c)||1);return [a*k,b*k,c*k]}
const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-d*b]
const scale=(a,w)=>[w*a[0],w*a[1],w*a[2]]
const mix=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])]
const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
const paint=(L,c,k=1)=>[L[0]*c[0]*k,L[1]*c[1]*k,L[2]*c[2]*k]
const clamp=x=>max(0,min(1,x))
const dyes=[
  [[.253,.119,.047],[.092,.056,.031],[.082,.182,.139],[.361,.359,.326],[.364,.216,.139]],
  [[.354,.192,.076],[.103,.055,.021],[.079,.138,.169],[.38,.348,.291],[.516,.352,.137]],
  [[.178,.079,.047],[.074,.039,.027],[.186,.097,.083],[.281,.306,.295],[.291,.159,.119]],
  [[.237,.131,.068],[.078,.044,.024],[.137,.143,.081],[.413,.397,.318],[.478,.32,.151]]
]

export function libraryPalette(room){
  const {age,material}=room.profile
  const [oak,walnut,green,stone,trim]=dyes[room.custom.styleIndex]
  const yellow=material==='yellow',wood=material==='wood'
  return {oak,walnut,green,stone,trim,
    ivory:[.818,.793,.707],cream:[.631,.574,.491],
    brass:[.498,.307,.121],bronze:[.219,.142,.066],nickel:[.568,.572,.536],
    steel:[.245,.256,.264],paper:[.837,.808,.676],cloth:[.354,.059,.041],
    ink:black,rubber:[.037,.034,.027],white,
    floor:yellow?[.456,.381,.213]:wood?oak:stone,
    floorMat:wood?242:material==='paint'?241:240,
    wall:yellow?[.678,.564,.258]:mix([.703,.677,.583],[.509,.432,.318],age),
    wallMat:yellow?0:241,rail:wood?walnut:green}
}

// Floor, bridge and helix can share the same horizontal coordinates.
// Test the actual elevation of each source before attributing its direct
// and bounced light to a surface. Binning this once per room also keeps
// the number of sources evaluated by a stack of books independent of the
// size of the far reading room.
function lightField(room){
  const c=room.custom,{centerX:cx,centerY:cy,deck,upper,inner,outer,drum,bridge:B}=c
  const level=2**(1.3*(room.profile.lighting-.5))
  const diffuse=room.profile.bounce??1
  const bins=new Map(),cell=(x,y)=>Math.floor(x/2)+128*Math.floor(y/2)
  const orbit=(x,y)=>{
    let a=atan2((x-cx)*c.sign,cy-y)
    if(a<0)a+=TAU
    return upper*clamp((a-c.cut)/(TAU-2*c.cut))
  }
  for(const light of room.emitters||[]){
    const q={...light,ring:orbit(light.x,light.y)}
    const a=2*Math.floor(q.x/2),b=2*Math.floor(q.y/2)
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
      const x=a+i*2+1,y=b+j*2+1
      if((q.x-x)**2+(q.y-y)**2>79)continue
      const k=cell(x,y)
      if(!bins.has(k))bins.set(k,[])
      bins.get(k).push(q)
    }
  }
  const i2=(inner+.023)**2,o2=(outer+.158)**2,wall2=(drum-.081)**2
  const entrance=c.south,reading=c.north,end=c.readingEnd
  const occluders=[
    [c.ledger.x,c.ledger.y,deck+.737,.829,.383],
    [c.lamp.x,c.lamp.y, .737,.882,.421],
    [cx-2.32*c.sign,cy-1.696,.737,.891,.422]
  ]
  function light(p,n){
    const nx=n[0],ny=n[1],nz=n[2]
    const x=p[0]+nx*.011,y=p[1]+ny*.011,z=p[2]+nz*.011
    const radius=(x-cx)**2+(y-cy)**2,ring=radius>i2*.38?orbit(x,y):0
    const dim=.036*level*(1-.27*max(0,-nz))
    let R=dim*1.04,G=dim,Blu=dim*.788
    if(y>=entrance&&y<=reading&&radius<wall2){
      const lantern=level*(.054+.069*nz)*max(0,1-radius/wall2)*(.31+.69*clamp(z/deck))
      R+=.523*lantern;G+=.681*lantern;Blu+=.893*lantern
    }
    const group=bins.get(cell(x,y))
    if(!group)return [R,G,Blu]
    for(const l of group){
      const u=l.x-x,v=l.y-y,w=l.z-z
      const d=u*u+v*v+w*w
      if(d>47.2)continue
      let pass=1
      if((y-entrance)*(l.y-entrance)<0){
        const t=(entrance-y)/v
        pass*=clamp(.5+(c.portal-abs(x+t*u-cx))*3)*clamp((upper-z-t*w-.081)*4)
      }else if((y-reading)*(l.y-reading)<0){
        const t=(reading-y)/v
        pass*=clamp(.5+(c.portal-abs(x+t*u-cx))*3)*clamp((z+t*w-deck+.17)*4)
      }else if((y-end)*(l.y-end)<0){
        const t=(end-y)/v
        pass*=clamp(.5+(1.39-abs(x+t*u-cx))*3)
      }
      if(pass>.01&&y>entrance-.6&&y<reading+.1){
        const t=(deck-.118-z)/(w||.00001)
        if(t>0&&t<1&&y+t*v>=c.stair.end-.091&&y+t*v<reading){
          pass*=clamp(.5+(abs(x+t*u-cx)-B)*3.76)
        }
        const b=(upper-.102-z)/(w||.00001)
        if(b>0&&b<1&&y+b*v>entrance&&y+b*v<c.stepY&&abs(x+b*u-cx)<c.portal)pass*=.043
        if(abs(l.ring-ring)<upper*.62&&max(radius,(l.x-cx)**2+(l.y-cy)**2)>i2){
          const q=(ring-.109-z)/(w+ring-l.ring||.00001)
          if(q>0&&q<1){
            const r=(x+q*u-cx)**2+(y+q*v-cy)**2
            if(r>i2&&r<o2)pass*=.041
          }
        }
      }
      if(pass>.04&&w>.04&&(z<.74||z>deck-.11&&z<deck+.74)){
        for(const box of occluders){
          const t=(box[2]-z)/w
          if(t<=0||t>=1)continue
          const a=abs(x+t*u-box[0])-box[3],b=abs(y+t*v-box[1])-box[4]
          pass*=clamp(.57+max(a,b)*(.054+.124*t)**-1)
        }
      }
      const inv=1/sqrt(d+.104)
      const normal=max(0,(nx*u+ny*v+nz*w)*inv)
      const cone=l.z<1.46?.226+.774*abs(w)*inv:.16+.84*max(0,w)*inv
      const direct=(.126+5.33*normal)*cone*pass/(.375+d)
      const bounce=diffuse*(.083+.132*normal)*(.081+.919*pass)/(1+.297*d)
      const e=l.energy*(direct+bounce)*clamp((47.2-d)*.083)
      R+=l.r*e;G+=l.g*e;Blu+=l.b*e
    }
    return [R,G,Blu]
  }
  return light
}

// Four-point ruled surfaces, sweep bends and lathed hardware all share
// one local basis. The helper is deliberately independent of room axes.
export function libraryShop(room,api){
  return workshop(room,api,lightField(room),libraryPalette(room))
}

export function workshop(room,api,light,palette){
  function frame(X,Y,Z,a){
    const c=cos(a),s=sin(a)
    const p=(u,v,w)=>[X+c*u+s*v,Y+c*v-s*u,Z+w]
    const d=(u,v,w)=>[c*u+s*v,c*v-s*u,w]
    const rel=(x,y,z=0,angle=0)=>frame(...p(x,y,z),a+angle)
    const point=q=>p(...q),dir=n=>d(...n)
    const lit=(q,n,color=white,k=1)=>paint(light(point(q),dir(n)),color,k)
    function vertex(q,n,m,u,v,color=white,k=1,fixed=null){
      const at=point(q),N=dir(n)
      return api.vert(at,N,m,u,v,fixed||paint(light(at,N),color,k))
    }
    function surface(A,B,C,D,n,m,color=white,step=.41,oc=null,uv=null,fixed=null){
      const len=max(distance(A,B),distance(C,D)),dep=max(distance(A,C),distance(B,D))
      const nx=max(1,ceil(len/step)),ny=max(1,ceil(dep/step))
      for(let j=0;j<=ny;j++){
        const v=j/ny,a=mix(A,C,v),b=mix(B,D,v)
        for(let i=0;i<=nx;i++){
          const u=i/nx,q=mix(a,b,u)
          const tc=uv?uv(q,u,v):m<3?[n[0]?q[1]:q[0],n[2]?q[1]:q[2]]:[u,v]
          const index=vertex(q,n,m,tc[0],tc[1],color,oc?oc(q,u,v):1,fixed)
          if(i&&j)api.quad(index-nx-2,index-nx-1,index-1,index)
        }
      }
    }
    function panel(x,y,z,w,h,color,m=20,step=.41,oc=null,fixed=null){
      const l=x-w/2,r=x+w/2,b=z-h/2,t=z+h/2
      surface([l,y,b],[r,y,b],[l,y,t],[r,y,t],front,m,color,step,oc,null,fixed)
    }
    function slab(x,y,z,w,t,color,m=20,step=.41,oc=null,n=up,fixed=null){
      const l=x-w/2,r=x+w/2,b=y-t/2,f=y+t/2
      const boards=m===242&&n[2]>.99&&w>2.42&&t>1.24?(q,u,v)=>[16+u,v]:null
      surface([l,b,z],[r,b,z],[l,f,z],[r,f,z],n,m,color,step,oc,boards,fixed)
    }
    function card(x,y,z,w,h,color,m=20,fixed=null){
      panel(x,y,z,w,h,color,m,40,null,fixed||lit([x,y,z],front,color))
    }
    function rect(x,y,z,w,t,color,m=20,fixed=null){
      slab(x,y,z,w,t,color,m,40,null,up,fixed||lit([x,y,z],up,color))
    }
    function block(x,y,z,w,t,h,color,m=20,bevel=0,fixed=null){
      const center=[x,y,z],half=[w*.5,t*.5,h*.5],sun=fixed||lit(center,up,color)
      const sides=[]
      function shade(n){
        if(fixed)return fixed
        const k=abs(n[0])>.81?0:abs(n[1])>.81?1:2
        const sign=n[k]<0?-1:1,idx=2*k+(sign+1)/2
        if(!sides[idx]){
          const q=center.slice(),N=[0,0,0]
          q[k]+=sign*half[k];N[k]=sign
          sides[idx]=mix(lit(q,N,color),sun,k===2?.046:.126)
        }
        return sides[idx]
      }
      if(bevel>0){
        api.rounded(center,half,bevel,point,dir,m,shade)
        return
      }
      const l=x-w/2,b=y-t/2,r=z-h/2,A=d(w,0,0),B=d(0,t,0),C=[0,0,h]
      for(const sign of both){
        api.face(p(x+sign*w*.5,b,r),B,C,d(sign,0,0),m,64,shade([sign,0,0]))
        api.face(p(l,y+sign*t*.5,r),A,C,d(0,sign,0),m,64,shade([0,sign,0]))
        if(sign>0||Z+r>(room.custom?.vault?.z||0)+.007)api.face(p(l,b,z+sign*h*.5),A,B,sign>0?up:down,m,64,shade([0,0,sign]))
      }
    }
    function rod(A,B,r,color,m=43,n=8,fixed=null){
      api.tube(point(A),point(B),r,m,fixed||lit(mix(A,B,.5),up,color,.638),n)
    }
    function pipe(points,r,color,m=31,n=8){
      let along=0
      for(let j=0;j<points.length;j++){
        const a=points[max(0,j-1)],b=points[min(points.length-1,j+1)],q=points[j]
        if(j)along+=distance(a,q)
        const T=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]])
        const U=unit(cross(T,abs(T[2])>.974?[0,1,0]:up)),V=cross(T,U)
        const L=lit(q,up,color)
        for(let k=0;k<=n;k++){
          const a=k*TAU/n,u=cos(a),v=sin(a)
          const N=[U[0]*u+V[0]*v,U[1]*u+V[1]*v,U[2]*u+V[2]*v]
          const Q=[q[0]+r*N[0],q[1]+r*N[1],q[2]+r*N[2]]
          const i=vertex(Q,N,m,k/n,along,color,1,scale(L,.667+.293*N[2]))
          if(j&&k)api.quad(i-n-2,i-n-1,i-1,i)
        }
      }
    }
    function lathe(x,y,z,profile,color,m=31,n=12,fixed=null){
      for(let j=0;j<profile.length;j++){
        const [radius,dz,weight=1]=profile[j]
        const a=profile[max(0,j-1)],b=profile[min(profile.length-1,j+1)]
        const N=unit([b[1]-a[1],0,a[0]-b[0]])
        const L=fixed||lit([x,y,z+dz],up,color)
        for(let k=0;k<=n;k++){
          const u=k*TAU/n,X=cos(u),Y=sin(u)
          const normal=[X*N[0],Y*N[0],N[2]]
          const w=fixed?weight:(.726+.267*N[2]-.083*Y)*weight
          const i=vertex([x+radius*X,y+radius*Y,z+dz],normal,m,k/n,j/(profile.length-1),color,1,scale(L,w))
          if(j&&k)api.quad(i-n-2,i-n-1,i-1,i)
        }
      }
    }
    function disc(x,y,z,r,color,m=20,n=12,fixed=null){
      const L=fixed||lit([x,y,z],front,color)
      for(let i=0;i<=n;i++){
        const a=i*TAU/n
        vertex([x+r*cos(a),y,z+r*sin(a)],front,m,.5+.5*cos(a),.5+.5*sin(a),color,1,L)
        const k=vertex([x,y,z],front,m,.5,.5,color,1,L)
        if(i)api.quad(k-3,k-2,k-1,k)
      }
    }
    function screw(x,y,z,r=.004){
      const k=sin(x*21.43+z*307.1+y*128.9)
      disc(x,y,z,r,palette.nickel,43,9)
      rod([x-r*.66,y-.00048,z-r*.57*k],[x+r*.66,y-.00048,z+r*.57*k],r*.129,black,20,4)
    }
    const glaze=(x,y,z,w,h,m=71)=>api.face(p(x-w/2,y,z-h/2),d(w,0,0),d(0,0,h),dir(front),m,64,white)
    const spot=(x,y,z,w,t)=>api.face(p(x-w/2,y-t/2,z),d(w,0,0),d(0,t,0),up,15,64,black)
    function label(value,x,y,z,h,ink,w,opt={}){
      const n=opt.normal||front,top=opt.top||up
      const L=opt.emissive?ink:lit([x,y,z],n,ink)
      return api.letter(value,p(x,y,z),dir(n),h,L,w,{...opt,emissive:true,up:dir(top)})
    }
    return {api,p,d,point,dir,frame,rel,lit,vertex,surface,panel,slab,card,rect,block,rod,pipe,lathe,
      disc,screw,glaze,spot,label,X,Y,Z,a,paint,palette,room,c:room.custom,profile:room.profile}
  }
  return frame(0,0,0,0)
}
