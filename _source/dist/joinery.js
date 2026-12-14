// Small fitting geometry. Measurements are metres. The same builder
// accepts a chair's rigid transform and a desk with scaled local axes.
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],zero=[0,0,0],tau=Math.PI*2
const plus=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
const minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const times=(a,s)=>[a[0]*s,a[1]*s,a[2]*s]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const unit=a=>times(a,1/Math.sqrt(dot(a,a)))
const cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X]
const shift=(p,u,s,v,t)=>[p[0]+u[0]*s+v[0]*t,p[1]+u[1]*s+v[1]*t,p[2]+u[2]*s+v[2]*t]
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function nearbyFurniture(room,p){
  let nearest=Infinity
  const path=room.path||[]
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],x=p.x-a.x,y=p.y-a.y,u=b.x-a.x,v=b.y-a.y
    const t=Math.max(0,Math.min(1,(x*u+y*v)/(u*u+v*v+.00001)))
    nearest=Math.min(nearest,(x-u*t)**2+(y-v*t)**2)
  }
  return p.upside||nearest<3.12**2
}

export function furnishingTools(api,at,centre,ambient){
  const origin=at(zero)
  const offset=q=>minus(at(q),origin)
  const axes=[X,Y,Z].map(offset)
  const gradients=axes.map(a=>times(a,1/dot(a,a)))
  function dir(n){
    const [a,b,c]=gradients
    return unit([a[0]*n[0]+b[0]*n[1]+c[0]*n[2],
      a[1]*n[0]+b[1]*n[1]+c[1]*n[2],a[2]*n[0]+b[2]*n[1]+c[2]*n[2]])
  }
  // Diffuse measurements in the six face directions. Smooth normals
  // vary the illumination as well as the highlight at a bent corner.
  const lux=[]
  if(!api.paint)for(const a of [X,Y,Z])for(const s of [-1,1]){
    const n=times(a,s)
    const facing=dir(n)
    // The sample lies inside the broad seat or drawer proxy. The bent
    // surface has local occlusion built into each row of the mesh.
    if(!facing[2])facing[2]=.0001
    const sample=api.light(...at(plus(centre,times(n,.147))),facing)
    const l=ambient?sample.map((q,k)=>.56*q+.44*ambient[k]):sample
    if(ambient&&sample.banks)l.banks=sample.banks
    lux.push(l)
  }
  function dye(n,c,gain=1){
    const a=lux[+(n[0]>0)],b=lux[2+(n[1]>0)],d=lux[4+(n[2]>0)]
    const u=n[0]**2,v=n[1]**2,w=n[2]**2
    const y=a[1]*u+b[1]*v+d[1]*w
    const out=[(a[0]*u+b[0]*v+d[0]*w)*c[0]*gain,y*c[1]*gain,(a[2]*u+b[2]*v+d[2]*w)*c[2]*gain]
    if(a.banks){
      const U=u*a[1],V=v*b[1],W=w*d[1],r=1/(y+.000001)
      out.banks=a.banks.map((q,i)=>(q*U+b.banks[i]*V+d.banks[i]*W)*r)
    }
    return out
  }
  function put(p,n,m,c,u=0,v=0,gain=1){
    const lit=api.paint?api.paint(p,n,m,c,gain):dye(n,c,gain)
    return api.vert(at(p),dir(n),m,u,v,lit)
  }
  function plate(p,u,v,m,c,n=unit(cross(u,v)),gain=1,code=0){
    const normal=dir(n),l=api.paint?null:dye(n,c,gain)
    let id
    for(let i=0;i<4;i++){
      const s=i%2,t=i>>1
      const q=shift(p,u,s-.5,v,t-.5)
      id=api.vert(at(q),normal,m,s+2*code,t,l||api.paint(q,n,m,c,gain))
    }
    api.quad(id-3,id-2,id-1,id)
  }
  function shadow(p,u,v,pad=.025,alpha=.59){
    const w=Math.hypot(...u),d=Math.hypot(...v),U=times(u,1+2*pad/w),V=times(v,1+2*pad/d)
    api.face(at(shift(p,U,-.5,V,-.5)),offset(U),offset(V),dir(unit(cross(U,V))),
      15,8,[-pad/(w+2*pad),pad/(d+2*pad),alpha])
  }
  function ring(first,k){
    for(let j=0;j<k;j++){
      const a=first+j,b=first+(j+1)%k
      api.quad(a-k,b-k,a,b)
    }
  }
  function close(first,k){
    for(let i=0;i<k/2-1;i++)api.quad(first+i,first+1+i,first+k-1-i,first+k-2-i)
  }
  // A continuous extrusion along a path. Wall texture follows distance
  // rather than the number of segments used in each bend.
  function pipe(path,r,m,c,sides=8,guide,cap=false,tint=1,code=0){
    let axis,along=0
    for(let i=0;i<path.length;i++){
      const p=path[i]
      const t=unit(minus(path[Math.min(path.length-1,i+1)],path[Math.max(0,i-1)]))
      let u=guide||axis
      if(!u||Math.abs(dot(t,u))>.999)u=Math.abs(t[0])<.9?X:Y
      u=axis=unit(minus(u,times(t,dot(t,u))))
      const v=cross(t,u)
      if(i)along+=Math.hypot(...minus(p,path[i-1]))
      let first
      for(let j=0;j<sides;j++){
        const a=tau*j/sides
        const n=shift(zero,u,Math.cos(a),v,Math.sin(a))
        const b=put(plus(p,times(n,r)),n,m,c,j/sides+code*2,along,tint)
        if(!j)first=b
      }
      if(i)ring(first,sides)
      if(cap&&(i===0||i===path.length-1))close(first,sides)
    }
  }
  // Turned parts, such as a push-on shoe or roller tyre. Each row is
  // [coordinate along axis, radius, angle of surface normal, gain].
  function turned(p,w,rows,m,c,sides=10,cap=true,code=0){
    const u=unit(cross(w,Math.abs(w[0])<.9?X:Y)),v=cross(w,u)
    for(let i=0;i<rows.length;i++){
      const [h,r,theta=0,gain=1]=rows[i]
      const centre=plus(p,times(w,h))
      let first
      for(let j=0;j<sides;j++){
        const a=tau*j/sides
        const ray=shift(zero,u,Math.cos(a),v,Math.sin(a))
        const n=shift(zero,ray,Math.cos(theta),w,Math.sin(theta))
        const id=put(plus(centre,times(ray,r)),n,m,c,j/sides+code*2,h,gain)
        if(!j)first=id
      }
      if(i)ring(first,sides)
      if(cap&&(i===0||i===rows.length-1))close(first,sides)
    }
  }
  // A rounded rectangular moulding. Rows run from back to front and
  // describe the moulding's return, lip and face through its thickness.
  function panel(p,u,v,w,rows,m,c,k=1,cap=true,code=0,profile=false){
    const sides=4*(k+1)
    for(let i=0;i<rows.length;i++){
      const [h,width,depth,r,theta=0,gain=1]=rows[i]
      const centre=plus(p,times(w,h))
      let first
      for(let j=0;j<sides;j++){
        const b=Math.floor(j/(k+1))
        const a=(b+(j%(k+1))/k)*tau*.25
        const x=Math.cos(a),y=Math.sin(a)
        const dx=(b===0||b===3?1:-1)*(.5*width-r)+x*r
        const dy=(b<2?1:-1)*(.5*depth-r)+y*r
        const normal=shift(times(w,Math.sin(theta)),u,x*Math.cos(theta),v,y*Math.cos(theta))
        const t=profile?h/rows.at(-1)[0]:.5+dy/depth
        const id=put(shift(centre,u,dx,v,dy),normal,m,c,.5+dx/width+code*2,t,gain)
        if(!j)first=id
      }
      if(i)ring(first,sides)
      if(cap&&(i===0||i===rows.length-1&&cap!=='bottom'))close(first,sides)
    }
  }
  const bend=(p,q,r,k=4)=>Array.from({length:k+1},(_,i)=>{
    const t=i/k
    return lerp(lerp(p,q,t),lerp(q,r,t),t)
  })
  return {put,dye,plate,shadow,pipe,turned,panel,bend,ring,close,quad:api.quad}
}
