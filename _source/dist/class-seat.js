// Pressed beech, continuous bent steel and two deep screw heads in the
// back. The same chair can stand in rows or rest upside down on its rim.
// Its frame always touches the seat in exactly the same four places.
import {ink,steel,seal,brass,tone} from './class-fit.js'
const across=[-1,-.88,-.43,0,.43,.88,1],depth=[-1,-.75,0,.76,1]
const TAU=Math.PI*2

export function schoolSeat(f,c,item,u,v,inverted,reverse,rock=-1){
  const {api}=f
  const slant=inverted?item.tilt*.28:item.tilt
  const sn=Math.sin(slant),cs=Math.cos(slant)
  const ez=inverted?-1:1,az=inverted?1.154:0
  const flip=reverse?-1:1
  const wide=item.kind==='chair'&&c.style===2
  const frame=c.style%2?steel:ink
  const stain=tone(c.paint.desk,.772+.196*item.drop)
  const wood=c.style===2&&item.kind==='chair'?[.064,.133,.146]:stain
  const leg=c.style%2?646:644,mat=wide?644:645
  const turn=f.axis([-sn*flip,cs*flip,0])
  const phase=rock+(Math.atan2(turn[1],turn[0])+TAU)%TAU
  function vert(x,y,z,n,m,col){
    const p=f.to([u+cs*x-sn*y*flip,v+sn*x+cs*y*flip,az+z*ez])
    const q=f.axis([cs*n[0]-sn*n[1]*flip,sn*n[0]+cs*n[1]*flip,n[2]*ez])
    const L=f.mix(col,.787+.277*q[2]+.086*n[1]-.083*n[0])
    if(rock>=0){
      return api.vert(p,q,655,phase,(m===645?1:-1)*(.37+y+.157),L)
    }
    return api.vert(p,q,m,x,y,L)
  }
  // Sweep one turned plywood sheet. Top and underside share a plan,
  // with a thin strip of end grain connecting their edges.
  function sheet(back){
    const count=across.length,N=count*depth.length
    for(const side of [1,-1]){
      for(let j=0;j<depth.length;j++)for(let i=0;i<count;i++){
        const a=across[i],b=depth[j]
        const width=back?.186:.182
        const pinch=back?.053*(a*b)**4:.109*(a*b)**6
        const x=width*a*(1-pinch)
        const y=back?.192+.023*b-.03*a*a+side*.007:.176*b*(1-pinch)
        const z=back?.68+.088*b-.009*a*a-.008*b*pinch:
          .43-.022*(1-a*a)*(.925-b*b*.761)-.016*(side<0)
        const n=back?[.307*a,.944,-.238]:[-.19*a*(1-b*b),-.157*b*(1-a*a),.985]
        const k=vert(x,y,z,n.map(t=>t*side),mat,wood)
        if(i&&j)api.quad(k-count-1,k-count,k-1,k)
        if(side<0){
          if(i===0&&j||i===count-1&&j)api.quad(k-count-N,k-N,k-count,k)
          if(i&&(j===0||j===depth.length-1))api.quad(k-1-N,k-N,k-1,k)
        }
      }
    }
  }
  sheet(false)
  sheet(true)
  function bent(x,pts,m,col,n=6){
    for(let i=0;i<pts.length;i++){
      const [y,z,r]=pts[i]
      const [l,h]=pts[Math.max(0,i-1)],[L,H]=pts[Math.min(pts.length-1,i+1)]
      const t=1/(Math.hypot(H-h,L-l)||1)
      for(let j=0;j<n;j++){
        const a=TAU*j/n,nx=Math.cos(a),ny=Math.sin(a)*(H-h)*t,nz=Math.sin(a)*(l-L)*t
        const k=vert(x+r*nx,y+r*ny,z+r*nz,[nx,ny,nz],m,col)
        if(i){
          const q=k+(j===n-1?1-n:1)
          api.quad(k-n,q-n,k,q)
        }
      }
    }
  }
  function crossbar(y,z){
    for(const side of [-1,1])for(let i=0;i<6;i++){
      const a=i/6*TAU,Y=Math.cos(a),Z=Math.sin(a)
      const k=vert(side*.142,y+.01*Y,z+.01*Z,[0,Y,Z],leg,frame)
      if(side>0){
        const q=k+(i===5?-5:1)
        api.quad(k-6,q-6,k,q)
      }
    }
  }
  crossbar(-.077,.368)
  crossbar(.081,.368)
  for(const s of [-1,1]){
    const x=s*.141
    bent(x,[[-.183,.016,.013],[-.129,.354,.013],[-.115,.38,.013],[-.084,.388,.013],
      [.096,.388,.013],[.122,.38,.013],[.135,.354,.013],[.196,.016,.013]],leg,frame)
    bent(x,[[-.186,0,.017],[-.181,.037,.016]],644,seal)
    bent(x,[[.198,0,.017],[.192,.037,.016]],644,seal)
    bent(x,[[.125,.382,.011],[.177,.414,.011],[.178,.548,.011],[.17,.659,.011]],leg,frame)
    // Steel screw plate on the back of the veneer.
    const py=.192-.03*(x/.186)**2+.013
    const n=[s*.223,.939,-.233]
    const center=vert(x,py,.674,n,646,steel)
    for(let j=0;j<=6;j++){
      const a=j*TAU/6,Y=Math.sin(a),X=Math.cos(a)
      const k=vert(x+X*.007,py+Y*.002-X*.0018*s,.674+Y*.007,n,646,brass)
      if(j)api.quad(center,k-1,center,k)
    }
  }
  if(inverted)f.shadow(u,v,.7253,.42,.377,.396,.207)
  else{
    f.shadow(u,v,.0012,.562,.544,.242,.193)
    for(const x of [-.141,.141])for(const y of [-.183,.196]){
      f.shadow(u+x*cs-y*sn,v+x*sn+y*cs,.0019,.136,.13,.551,.08)
    }
  }
}

