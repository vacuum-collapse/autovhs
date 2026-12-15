// The kitchen, lounge and tiled suites use the same local axes for their
// fittings. u runs to the right, d towards the viewer, z up from the floor.
// Roll a small object about its contact point without rotating the room.
const top=[0,0,1],front=[0,1,0],black=[.015,.014,.013]
const normalize=a=>{const inv=1/(Math.hypot(...a)||1);return a.map(v=>v*inv)}
const emissive=m=>m===21||m===117
// A set built for the same production has the household's exact
// cabinet finish, china, note, calendar date and appliance choices.
export function tenantDetails(profile){
  const roll=domesticSeed((profile.family??13)^0x5d1ef2)
  return {day:11+Math.floor(roll()*17),pattern:roll(),glass:roll(),casework:roll(),
    sill:roll(),cloth:roll(),china:roll(),machine:roll(),note:roll()}
}
export function domesticSeed(key){
  return ()=>{
    key=(key+0x9e3779b9)|0
    let x=Math.imul(key^(key>>>16),0x7feb352d)
    x=Math.imul(x^(x>>>15),0x846ca68b)
    return ((x^(x>>>16))>>>0)/4294967296
  }
}
export function fitting(api,x,y,nx=0,ny=-1,z0=0,roll=0){
  const co=Math.cos(roll),si=Math.sin(roll)
  const vec=([u,d,z])=>{
    const v=co*u-si*z
    return [-ny*v+nx*d,nx*v+ny*d,z*co+u*si]
  }
  const pos=([u,d,z])=>{
    const v=co*u-si*z
    return [x-ny*v+nx*d,y+nx*v+ny*d,z0+z*co+u*si]
  }
  const at=(u,d,z)=>pos([u,d,z])
  function light(p,n,c,m,k=1,base){
    if(emissive(m))return c
    const l=base||api.light(...p,n)
    const ambient=.023+.008*n[2]
    const tint=c.map((v,i)=>v*k*(l[i]+ambient))
    if(l.banks)tint.banks=l.banks
    return tint
  }
  function put(q,N,c,m=20,u=0,v=0,g=1,base){
    const p=pos(q),n=vec(N)
    return api.vert(p,n,m,u,v,light(p,n,c,m,g,base))
  }
  function plane(q,a,b,n,c,m=20,g=1,step=5){
    const R=Math.max(1,Math.ceil(Math.hypot(...a)/step)),S=Math.max(1,Math.ceil(Math.hypot(...b)/step))
    for(let i=0;i<=S;i++)for(let j=0;j<=R;j++){
      const u=j/R,v=i/S
      const p=[q[0]+a[0]*u+b[0]*v,q[1]+a[1]*u+b[1]*v,q[2]+a[2]*u+b[2]*v]
      const k=put(p,n,c,m,u,v,g)
      if(i&&j)api.quad(k-R-2,k-R-1,k-1,k)
    }
  }
  const panel=(u,d,z,w,h,c,m=20,g=1,step=.43)=>
    plane([u-w/2,d,z],[w,0,0],[0,0,h],front,c,m,g,step)
  const shelf=(u,d,z,w,b,c,m=20,g=1,step=.37)=>
    plane([u-w/2,d-b/2,z],[w,0,0],[0,b,0],top,c,m,g,step)
  function box(u,d,z,w,b,h,c,m=20,r=0,g=1){
    if(r>0){
      const size=[w/2,b/2,h/2]
      api.rounded([u,d,z+h/2],size,r,pos,vec,m,(n,p)=>light(pos(p),vec(n),c,m,g))
    }else{
      const a=u-w/2,j=d-b/2,U=[w,0,0],D=[0,b,0],H=[0,0,h]
      plane([a,j,z+h],U,D,top,c,m,g,.467)
      if(z0+z>.003)plane([a,j,z],U,D,[0,0,-1],c,m,g*.77,.61)
      for(const s of [-1,1]){
        plane([u+s*w/2,j,z],D,H,[s,0,0],c,m,g,.48)
        plane([a,d+s*b/2,z],U,H,[0,s,0],c,m,g,.41)
      }
    }
  }
  // Mitred cut. Each station is the inset and projection of the next
  // cutter edge, with a small attenuation inside the deepest grooves.
  function frame(u,d,z,w,h,profile,c,m=20){
    const p=[[-1,-1],[1,-1],[1,1],[-1,1]]
    const base=api.light(...at(u,d+.031,z+h*.5),vec(front))
    for(let j=1;j<profile.length;j++){
      const [a,b]=profile[j-1],[i,f,g=1]=profile[j]
      for(let edge=0;edge<4;edge++){
        const s=[0,1,0,-1][edge],t=[-1,0,1,0][edge]
        const n=normalize([(f-b)*s,i-a,(f-b)*t])
        for(let l=0;l<=1;l++)for(let k=0;k<=1;k++){
          const [sx,sy]=p[(edge+k)%4],q=l?i:a
          const v=put([u+sx*(w/2-q),d+(l?f:b),z+h/2+sy*(h/2-q)],n,c,m,k,l,
            g*(.96+n[2]*.293+n[0]*.059),base)
          if(k&&l)api.quad(v-3,v-2,v-1,v)
        }
      }
    }
  }
  function bar(a,b,r,c,m=43,N=8,g=1){
    const p=pos(a),q=pos(b)
    api.tube(p,q,r,m,light(p,[0,-.63,.777],c,m,g),N)
  }
  // Profile pairs are [radius,height]. A third value models the shadow
  // just inside a lip, lip of a socket, turned brass foot or glazed bowl.
  function turn(u,d,z,shape,c,m=20,N=16,flatten=1){
    for(let j=0;j<shape.length;j++){
      const [r,t,g=1]=shape[j],[a,b]=shape[Math.max(0,j-1)],[A,B]=shape[Math.min(j+1,shape.length-1)]
      const base=api.light(...at(u,d,z+t),[0,-.521,.854])
      for(let i=0;i<=N;i++){
        const theta=Math.PI*2*i/N,cs=Math.cos(theta),sn=Math.sin(theta)
        const n=normalize([cs*(B-b),sn*(B-b)/flatten,a-A])
        const v=put([u+cs*r,d+sn*r*flatten,z+t],n,c,m,i/N,j/(shape.length-1),
          g*(.84+.21*n[2]+.16*n[1]-.061*n[0]),base)
        if(i&&j)api.quad(v-N-2,v-N-1,v-1,v)
      }
    }
  }
  function disc(u,d,z,r,c,m=20,N=14,k=1){
    const center=put([u,d,z],front,c,m,.5,.5,k)
    for(let i=0;i<=N;i++){
      const a=i*Math.PI*2/N,cs=Math.cos(a),sn=Math.sin(a)
      const v=put([u+r*cs,d,z+r*sn],front,c,m,.5+.5*cs,.5+.5*sn,k)
      if(i)api.quad(center,center,v-1,v)
    }
  }
  function text(value,u,d,z,h,c,w,options={}){
    const {up=top,...opts}=options
    api.letter(value,at(u,d,z),vec(front),h,c,w,{...opts,up:vec(up)})
  }
  function stamp(value,u,d,z,h,c,w,options={}){
    api.letter(value,at(u,d,z),vec(top),h,c,w,{...options,up:vec([0,-1,0])})
  }
  // Contact on a flat support. L.xy stores the penumbra as a
  // fraction of each dimension so long and short edges blur equally.
  function contact(u,d,z,w,b,pad=.031,opacity=.665){
    const W=w+pad*2,D=b+pad*2
    api.face(at(u-W/2,d-D/2,z+.00086),vec([W,0,0]),vec([0,D,0]),vec(top),15,4,[-pad/W,pad/D,opacity])
  }
  function shade(u,d,z,w,b){
    api.face(at(u-w/2,d-b/2,z),vec([w,0,0]),vec([0,b,0]),vec(top),15,4,black)
  }
  return {at,vec,pos,light,put,plane,panel,shelf,box,frame,bar,turn,disc,text,stamp,shade,contact,quad:api.quad}
}
