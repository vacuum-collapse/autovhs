import {officeDyes} from './dyes.js'
import {materialCapacity} from './palette.js'
// Static visibility, in metres in the worker's room coordinates. The grid
// accelerates ray/triangle tests. It never substitutes a filled cell for a
// surface, so a ray can pass between two chair legs in the same cell.
// Do not freeze doors, curtains, carriers or trolley motion in a bake.
// Transmissive panes, lamp faces and packed shader controls also stay out.
const exclude=new Uint8Array(materialCapacity)
for(const m of [
  // Floating tag, moving racks, ball, scoring displays, glass, water, petals,
  // spray, louvers, fan and the animated basketball net.
  590,591,593,989,990,991,1014,
  992,995,996,997,998,999,
  980,981,982,983,984,985,986,987,
  933,934,935,936,937,938,939,940,941,942,943,944,945,946,947,948,949,
  953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,977,978,979,
  796,797,798,799,901,902,903,905,906,907,910,912,914,915,916,917,920,921,922,923,924,925,926,
  1000,1001,1018,
  1010,1011,
  81,839,844,848,849,850,851,854,
  648,649,650,652,653,654,655,658,659,
  748,
  5,6,7,8,14,15,21,24,27,44,50,51,53,54,55,61,62,63,66,68,71,74,79,80,85,86,87,88,89,90,91,92,94,
  111,112,113,114,115,116,117,118,129,130,132,133,153,154,155,156,157,158,159,
  201,202,203,204,211,212,213,218,232,239,254,255,257,259,262,266,269,270,275,276,278,286,
  310,314,317,324,329,332,334,336,338,339,348,363,366,372,
  401,405,408,412,413,414,424,441,443,455,459,462,464,470,471,472,473,475,476,477,479,
  483,484,490,491,492,496,497,499,500,501,502,503,504,505,506,507,508,
  542,549,550,551,556,557,558,559,560,561,562,572,600,601,602,682,683,684,685,686,687,688,689,690,691,692,693,694,695,699,745,752,753,
  706,710,712,713,714,715,716,717,718,719,
  760,769,770,777,780,781,782,783,786,787,788,789,
  880,883,884,885
])exclude[m]=1
for(const [a,b] of [[104,106],[855,860],[868,869],[871,871],[875,876],[829,829],[826,826],[810,818],[720,739],[670,675],[160,177],[220,229],[248,253],[289,299],[301,307],[350,357],[390,395],[620,639]]){
  exclude.fill(1,a,b+1)
}

// Plane equations for the distance and two barycentric coordinates.
export function rayGrid({v,i,opaque},cutoff=.00115){
  const count=opaque/3
  const refs=new Uint32Array(count)
  const receivers=new Uint8Array(v.length/12)
  let x0=1e6,y0=1e6,z0=1e6,x1=-1e6,y1=-1e6,z1=-1e6
  let size=0
  for(let j=0;j<opaque;j+=3){
    const a=12*i[j],m=v[a+6]
    if(exclude[m]||m<0||m===359&&v[a+8]<-1.5)continue
    const b=12*i[j+1],c=12*i[j+2]
    const x=v[a],y=v[a+1],z=v[a+2]
    const dx=v[b]-x,dy=v[b+1]-y,dz=v[b+2]-z
    const ex=v[c]-x,ey=v[c+1]-y,ez=v[c+2]-z
    const p=dy*ez-dz*ey,q=dz*ex-dx*ez,r=dx*ey-dy*ex
    if(p*p+q*q+r*r<4*cutoff*cutoff)continue
    refs[size++]=j
    receivers[i[j]]=receivers[i[j+1]]=receivers[i[j+2]]=1
    x0=Math.min(x0,x,v[b],v[c]);x1=Math.max(x1,x,v[b],v[c])
    y0=Math.min(y0,y,v[b+1],v[c+1]);y1=Math.max(y1,y,v[b+1],v[c+1])
    z0=Math.min(z0,z,v[b+2],v[c+2]);z1=Math.max(z1,z,v[b+2],v[c+2])
  }
  if(!size)return null
  let spacing=.29,X,Y,Z
  // Leave two cells on all sides. Coarsen the grid for exceptionally
  // tall rooms without changing the triangles or the intersections.
  do{
    X=5+Math.ceil((x1-x0)/spacing)
    Y=5+Math.ceil((y1-y0)/spacing)
    Z=5+Math.ceil((z1-z0)/spacing)
    if(X*Y*Z<1200000)break
    spacing*=1.33
  }while(true)
  x0-=2*spacing;y0-=2*spacing;z0-=2*spacing
  const R=1/spacing,P=X*Y
  const cells=new Int32Array(P*Z+1)
  const data=new Float32Array(size*12)
  const bounds=new Uint32Array(size*3)
  for(let k=0;k<size;k++){
    const j=refs[k],a=12*i[j],b=12*i[j+1],c=12*i[j+2]
    const x=v[a],y=v[a+1],z=v[a+2]
    const dx=v[b]-x,dy=v[b+1]-y,dz=v[b+2]-z
    const ex=v[c]-x,ey=v[c+1]-y,ez=v[c+2]-z
    const p=dy*ez-dz*ey,q=dz*ex-dx*ez,r=dx*ey-dy*ex
    const norm=1/(p*p+q*q+r*r),t=12*k
    data[t]=p;data[t+1]=q;data[t+2]=r
    // Keep an origin on the triangle to avoid subtracting two large
    // barycentric distances on a narrow lip near the end of a gallery.
    data[t+3]=x;data[t+4]=y;data[t+5]=z
    data[t+6]=(ey*r-ez*q)*norm
    data[t+7]=(ez*p-ex*r)*norm
    data[t+8]=(ex*q-ey*p)*norm
    data[t+9]=(q*dz-r*dy)*norm
    data[t+10]=(r*dx-p*dz)*norm
    data[t+11]=(p*dy-q*dx)*norm
    const xa=Math.floor((Math.min(x,v[b],v[c])-x0-.00001)*R)
    const xb=Math.floor((Math.max(x,v[b],v[c])-x0+.00001)*R)
    const ya=Math.floor((Math.min(y,v[b+1],v[c+1])-y0-.00001)*R)
    const yb=Math.floor((Math.max(y,v[b+1],v[c+1])-y0+.00001)*R)
    const za=Math.floor((Math.min(z,v[b+2],v[c+2])-z0-.00001)*R)
    const zb=Math.floor((Math.max(z,v[b+2],v[c+2])-z0+.00001)*R)
    bounds[k*3]=xa+xb*65536
    bounds[k*3+1]=ya+yb*65536
    bounds[k*3+2]=za+zb*65536
    for(let w=za;w<=zb;w++)for(let y=ya;y<=yb;y++){
      const index=P*w+X*y
      for(let x=xa;x<=xb;x++)cells[index+x]++
    }
  }
  let slots=0
  for(let j=0;j<cells.length;j++){slots+=cells[j];cells[j]=slots}
  const faces=new Uint32Array(slots)
  for(let k=0;k<size;k++){
    const a=bounds[k*3],b=bounds[k*3+1],c=bounds[k*3+2]
    // Every face occupies twelve floats. The two unused low bits of
    // its aligned address mark exact axis planes such as ceilings and
    // door leaves. Keep even very slightly tilted triangles general.
    const at=k*12,nx=data[at],ny=data[at+1],nz=data[at+2]
    const axis=ny===0&&nz===0?1:nx===0&&nz===0?2:nx===0&&ny===0?3:0
    const code=at+axis
    for(let w=c&65535;w<=(c>>>16);w++)for(let y=b&65535;y<=(b>>>16);y++){
      const index=P*w+X*y
      for(let x=a&65535;x<=(a>>>16);x++)faces[--cells[index+x]]=code
    }
  }
  let last=-1
  // DDA from an interior point. Ray directions are unit length. The
  // optional first-hit path is for visibility where only a yes/no matters.
  function trace(x,y,z,dx,dy,dz,limit,any=false){
    last=-1
    let a=Math.floor((x-x0)*R),b=Math.floor((y-y0)*R),c=Math.floor((z-z0)*R)
    if(a<0||b<0||c<0||a>=X||b>=Y||c>=Z)return limit
    const sx=dx<0?-1:1,sy=dy<0?-1:1,sz=dz<0?-1:1
    const tx=spacing/Math.abs(dx),ty=spacing/Math.abs(dy),tz=spacing/Math.abs(dz)
    let u=dx?(x0+(a+(sx>0?1:0))*spacing-x)/dx:Infinity
    let w=dy?(y0+(b+(sy>0?1:0))*spacing-y)/dy:Infinity
    let h=dz?(z0+(c+(sz>0?1:0))*spacing-z)/dz:Infinity
    for(;;){
      const cell=c*P+b*X+a,end=cells[cell+1]
      for(let j=cells[cell];j<end;j++){
        const code=faces[j],axis=code&3,f=code-axis
        let d
        if(axis){
          const delta=data[code+2]-(axis===1?x:axis===2?y:z)
          const direction=axis===1?dx:axis===2?dy:dz
          if((delta<0)!==(direction<0))continue
          // Keep the original multiplications so the first face at
          // a shared edge wins a floating-point tie in the same order.
          const n=data[code-1],den=direction*n
          if(den===0)continue
          d=delta*n/den
        }else{
          const nx=data[f],ny=data[f+1],nz=data[f+2]
          const den=dx*nx+dy*ny+dz*nz
          if(den===0)continue
          d=-((x-data[f+3])*nx+(y-data[f+4])*ny+(z-data[f+5])*nz)/den
        }
        if(d<=.005||d>=limit)continue
        const A=x-data[f+3],B=y-data[f+4],C=z-data[f+5]
        const q=A+d*dx,r=B+d*dy,s=C+d*dz
        const u=q*data[f+6]+r*data[f+7]+s*data[f+8]
        if(u<-.00001||u>1.00001)continue
        const v=q*data[f+9]+r*data[f+10]+s*data[f+11]
        if(v<-.00001||u+v>1.00001)continue
        limit=d;last=f/12
        if(any)return limit
      }
      if(u<=w&&u<=h){
        if(u>=limit)break
        a+=sx;if(a<0||a>=X)break
        u+=tx
      }else if(w<=h){
        if(w>=limit)break
        b+=sy;if(b<0||b>=Y)break
        w+=ty
      }else{
        if(h>=limit)break
        c+=sz;if(c<0||c>=Z)break
        h+=tz
      }
    }
    return limit
  }
  return {trace,face:()=>last<0?-1:refs[last],size,slots,receivers,scratch:bounds,
    bytes:refs.byteLength+receivers.byteLength+data.byteLength+cells.byteLength+faces.byteLength+bounds.byteLength}
}

// Distance to the swept path, sampled on the room floor. Unseen corners
// need no extra bake. The field fades out over 2.4 m, also near portals.
function routeCoverage(room){
  const step=.4,reach=6.9,d=Math.ceil(reach/step)
  const ox=Math.ceil((room.width||12)/step)+2,oy=3
  const w=2*ox+1,h=Math.ceil(room.depth/step)+2*oy+1
  const cover=new Float32Array(w*h)
  const path=room.path
  if(!path?.length)return ()=>1
  for(let j=1;j<path.length;j++){
    const a=path[j-1],b=path[j]
    const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/.64))
    for(let k=0;k<=n;k++){
      const u=ox+(a.x+(b.x-a.x)*k/n)/step,v=oy+(a.y+(b.y-a.y)*k/n)/step
      for(let y=Math.max(0,Math.ceil(v-d));y<=Math.min(h-1,v+d);y++){
        const dy=(y-v)*step
        for(let x=Math.max(0,Math.ceil(u-d));x<=Math.min(w-1,u+d);x++){
          const dx=(x-u)*step
          const t=Math.max(0,Math.min(1,(reach*reach-dy*dy-dx*dx)/32))
          const i=y*w+x
          if(t>cover[i])cover[i]=t
        }
      }
    }
  }
  return (x,y)=>{
    const a=Math.round(ox+x/step),b=Math.round(oy+y/step)
    return a>=0&&a<w&&b>=0&&b<h?cover[b*w+a]:0
  }
}

// Four fixed cosine-weighted directions. Sampling the same projected
// hemisphere in every room keeps repeated architecture registered.
const cones=[[.29,.28],[-.34,-.53],[-.77,.27],[.78,-.31]].map(([x,y])=>[x,y,Math.sqrt(1-x*x-y*y)])
const aperture=[[-.62,-.51],[.61,-.43],[.06,.65]]

// A sparse irradiance cache on the surfaces themselves. A shelf above
// another gets its own plane and opposite faces never share a probe.
export function traceLighting(room,strength=.58,report){
  if(!(strength>0)||room.kind==='lobby')return
  const dyes=officeDyes(room)
  const grid=rayGrid(room)
  if(!grid)return
  const {v,i,opaque,emitters}=room,n=v.length/12
  const {trace,face,receivers}=grid
  const near=routeCoverage(room),extent=Math.min(.38,.206+.084*Math.max(0,n/150000-1))
  // After binning, the bounding indices can hold per-vertex probe
  // assignments. Keep a separate array only on very sparse meshes.
  const slots=new Map()
  const assign=grid.scratch.length>=n?grid.scratch.fill(0,0,n):new Uint32Array(n)
  let count=0,rays=0,stops=0,returns=0,direct=0
  const positions=new Float32Array(n*4+4),orientation=new Int8Array(n+1)
  for(let a=0;a<n;a++){
    if(!receivers[a])continue
    const j=a*12,x=v[j],y=v[j+1],z=v[j+2]
    const m=v[j+6]
    if(y<.08||y>room.depth-.08||v[j+10]<.004||v[j+10]>1.65||m===2||m===39||m===300)continue
    if(!near(x,y))continue
    const axis=Math.abs(v[j+5])>.972?2:Math.abs(v[j+3])>.972?0:Math.abs(v[j+4])>.972?1:-1
    if(axis<0)continue
    const side=v[j+3+axis]>0?1:0,normal=axis*2+side
    const a0=Math.round(v[j+axis]*21)
    const b0=Math.round(v[j+(axis+1)%3]/extent)
    const c0=Math.round(v[j+(axis+2)%3]/extent)
    const key=((a0*4096+b0)*4096+c0)*8+normal
    let index=slots.get(key)
    if(index===undefined){slots.set(key,index=++count);orientation[index]=normal}
    assign[a]=index
    const p=index*4
    positions[p]+=x;positions[p+1]+=y;positions[p+2]+=z;positions[p+3]++
  }
  // All fixtures use one shape in the flux loop. Preserve their order.
  const sources=emitters.map(p=>({x:p.x,y:p.y,z:p.z,w:p.w,h:p.h,
    energy:p.energy,practical:p.practical}))
  const shade=new Float32Array((count+1)*3)
  for(let j=1;j<=count;j++){
    const p=j*4,k=3*j,axis=orientation[j]>>1,s=orientation[j]&1?1:-1
    const nx=axis===0?s:0,ny=axis===1?s:0,nz=axis===2?s:0
    const inv=1/positions[p+3]
    const x=positions[p]*inv+.018*nx,y=positions[p+1]*inv+.018*ny,z=positions[p+2]*inv+.018*nz
    const fade=near(x,y)*Math.min(1,y*.91,(room.depth-y)*.91)
    if(fade<=0)continue
    // Pick the key by incident flux at this patch. Account for all
    // other sources as fill when weighting the three visibility tests.
    let key=null,power=0,sum=.006
    for(let i=0;i<sources.length;i++){
      const light=sources[i]
      const X=light.x-x,Y=light.y-y,Z=light.z-z
      const d=X*X+Y*Y+Z*Z
      if(d>52||d<.034)continue
      const cos=nx*X+ny*Y+nz*Z
      if(cos<.02)continue
      const angular=light.practical?.5+.5*Math.abs(Z)/Math.sqrt(d):.12+.88*Math.max(0,Z)/Math.sqrt(d)
      const flux=light.energy*angular*cos/((d+.44)*Math.sqrt(d))
      if(flux>power){key=light;power=flux}
      sum+=flux
    }
    let shadow=0
    if(key&&power>.004){
      const h=key.practical?Math.min(.32,.08+key.w):.072
      for(let a=0;a<aperture.length;a++){
        const u=aperture[a][0],w=aperture[a][1]
        const dx=key.x+key.w*u-x,dy=key.y+key.h*w-y,dz=key.z-z
        const range=Math.sqrt(dx*dx+dy*dy+dz*dz)
        const limit=Math.min(range-h,2.1)
        if(limit<=.055)continue
        const t=trace(x,y,z,dx/range,dy/range,dz/range,limit)
        rays++
        if(t===limit)continue
        shadow+=(1-.53*t/2.1)
        stops++
      }
      shadow*=.184*power/sum
      direct+=shadow
    }
    // A hit removes a little ambient sky and sends back diffuse colour
    // from the actual lit triangle, before any probe modifies the mesh.
    let blocked=0,R=0,G=0,B=0
    for(let d=0;d<cones.length;d++){
      const a=cones[d][0],b=cones[d][1],c=cones[d][2]
      const x1=axis===0?s*c:axis===1?b:a
      const y1=axis===0?a:axis===1?s*c:b
      const z1=axis===0?b:axis===1?a:s*c
      const t=trace(x,y,z,x1,y1,z1,1.28)
      rays++
      if(t===1.28)continue
      returns++
      const f=face(),j0=i[f]*12,j1=i[f+1]*12,j2=i[f+2]*12,m=v[j0+6]
      const tint=m===0||m===1||m===38||m===341?1:0
      const weight=.082*(1-t/1.28)**2
      blocked+=weight
      const gain=weight*.79/(.63+v[j0+10]+v[j1+10]+v[j2+10])
      let r=1+.11*tint,g=1,blue=1-.32*tint
      if(dyes&&tint){
        const colour=m===1?dyes.floor:dyes.wall
        const a=.87*dyes.strength
        r+=a*(Math.min(1.43,2.05*colour[0])-r)
        g+=a*(Math.min(1.43,2.05*colour[1])-g)
        blue+=a*(Math.min(1.43,2.05*colour[2])-blue)
      }
      R+=gain*(v[j0+9]+v[j1+9]+v[j2+9])*r
      G+=gain*(v[j0+10]+v[j1+10]+v[j2+10])*g
      B+=gain*(v[j0+11]+v[j1+11]+v[j2+11])*blue
    }
    const contact=shadow+blocked*(1-.6*shadow)
    const mix=fade*strength
    shade[k]=mix*(Math.min(R,.26)-contact)
    shade[k+1]=mix*(Math.min(G,.26)-contact)
    shade[k+2]=mix*(Math.min(B,.26)-contact)
  }
  // Blur just along connected faces, stopping at sharp corners and
  // long edges. No screen history or view-dependent coverage is involved.
  // Every probe position has been consumed. Reuse its four-lane
  // scratch table for RGB and accumulated blend weight per vertex.
  // Entries past count have never been written.
  const blend=positions
  blend.fill(0,0,(count+1)*4)
  function edge(a,b){
    const j=assign[a],k=assign[b]
    if(!j||!k||j===k||orientation[j]!==orientation[k])return
    const q=a*12,r=b*12,x=v[q]-v[r],y=v[q+1]-v[r+1],z=v[q+2]-v[r+2]
    const weight=1-(x*x+y*y+z*z)*4.6
    if(weight<=0)return
    const A=a*4,B=b*4
    for(let c=0;c<3;c++){
      blend[A+c]+=weight*shade[3*k+c]
      blend[B+c]+=weight*shade[3*j+c]
    }
    blend[A+3]+=weight;blend[B+3]+=weight
  }
  for(let j=0;j<opaque;j+=3){
    const a=i[j],b=i[j+1],c=i[j+2]
    edge(a,b);edge(b,c);edge(c,a)
  }
  let changed=0,loss=0
  for(let a=0;a<n;a++){
    const j=assign[a]
    if(!j)continue
    const k=3*j,index=12*a+9,t=a*4
    const s=1/(3+blend[t+3])
    for(let c=0;c<3;c++){
      const gain=(shade[k+c]*3+blend[t+c])*s
      v[index+c]*=1+gain
      if(c===1){loss-=gain;changed++}
    }
  }
  if(report)Object.assign(report,{faces:grid.size,slots:grid.slots,probes:count,rays,stops,returns,changed,loss:loss/Math.max(1,changed),
    dim:direct/Math.max(1,count),megabytes:(grid.bytes+(assign===grid.scratch?0:assign.byteLength)+positions.byteLength+orientation.byteLength+shade.byteLength)/1048576})
}
