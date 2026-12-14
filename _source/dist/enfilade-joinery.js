// Two housings correspond to the same spindle. The return lever and
// keyhole are mounted separately, through the broad lock stile.
import {nozzle} from './plumbing.js'
import {kitchenTube} from './cabinetry.js'
const brass=[.528,.311,.097],shadow=[.234,.137,.049],gold=[.637,.462,.218]
const recess=[.058,.047,.034],sides=[-1,1]
const {sin,cos,hypot}=Math
const tau=2*Math.PI
const shape=[[.0224,0,.54],[.024,.0016],[.024,.0043],[.022,.0063],[.017,.0068],
  [.015,.0089],[.014,.0117],[.012,.013],[.009,.0134],[.0082,.016],[.0082,.027],
  [.0107,.031],[.0118,.039],[.0092,.043],[.008,.051],[0,.058]]
const bead=[[.0042,0],[.0042,.002],[.0028,.0031],[0,.0036]]
const key=[[.014,0],[.015,.001],[.015,.004],[.013,.005],[.009,.005],[0,.0056]]
const unit=(x,y,z)=>{const a=hypot(x,y,z);return [x/a,y/a,z/a]}
function grip(o,u,d,z,s,side,reeded){
  const n=reeded?26:9,N=reeded?18:9

  for(let i=0;i<=n;i++){
    const t=i/n,A=Math.PI*t
    const centre=[u+s*(t*.132-.003),d+side*(.051+.015*sin(A*.973)+.004*sin(A*3.1)),
      z+.0048*sin(A*2.293)-.009*t]

    for(let j=0;j<=N;j++){
      const a=j*tau/N,l=sin(a),h=cos(a)
      const band=reeded&&Math.abs(sin(t*tau*2.29+a*.63))<.173
      const flute=reeded?sin(6*a+t*3.451):0
      const radius=.011-.0039*sin(A)-.0022*sin(A*4.)+.0012*flute
      const r=band?radius+.00163:radius
      const k=.438*flute
      const normal=unit(s*(t**11-.45*(1-t)**12),side*(h-k*l),l+h*k)
      const taper=i===0||i===n?.083:1
      const id=o.put([centre[0],centre[1]+side*h*r*taper,centre[2]+l*r*taper],
        normal,band?gold:brass,671,0,0,.914+flute*.194)
      if(i&&j)o.quad(id-N-2,id-N-1,id-1,id)
    }
  }
}

export function hardware(o,x,z,s,side,french=false){
  const d=side*.0216
  const tilt=side<0?Math.PI:0
  nozzle(o,x,d,z,shape,brass,671,14,tilt)
  for(const a of sides){
    const u=x+a*.0171
    nozzle(o,u,d+.006*side,z,bead,gold,671,7,tilt)
    o.box(u,d+.0098*side,z-.0005,.0049,.0006,.0011,recess,671)
  }
  grip(o,x,d,z,s,side,french&&side>0)

  const y=z-.089
  nozzle(o,x,d,y,key,shadow,671,11,tilt)
  o.disc(x,d+.006*side,y+.002,.0056,recess,671,9)
  o.box(x,d+.006*side,y-.011,.0056,.001,.012,recess,671)
}

export function lockEdge(o,u,z,s){
  o.box(u,0,z-.139,.003,.022,.189,brass,671)
  o.box(u-.0018*s,0,z-.027,.001,.017,.041,shadow,671)
  o.box(u-.0024*s,0,z-.012,.009,.013,.024,brass,671)
  o.box(u-.0018*s,0,z-.102,.001,.017,.024,recess,671)
  for(const h of [-.126,.034])
    kitchenTube(o,[[u,0,z+h],[u-.003*s,0,z+h]],.0028,shadow,671,7)
}

// Each carved run is a sweep, ending in real mitres on the straight
// rails. The upper and lower leaves both turn around the oval centre.
const lip=[[0,.001],[.004,.005],[.009,.007],[.013,.003],[.021,.003],
  [.025,.007],[.028,.008],[.034,.002]]
function carving(o,loop,profile,d,side,col){
  const count=loop.length,n=profile.length
  for(let i=0;i<=count;i++){
    const p=loop[i%count],a=loop[(i+count-1)%count],b=loop[(i+1)%count]
    const [dx,dz]=unit(a[1]-b[1],b[0]-a[0],0)
    for(let j=0;j<n;j++){
      const [x,y]=profile[j],lo=profile[Math.max(0,j-1)],hi=profile[Math.min(n-1,j+1)]
      const [t,v]=unit(hi[0]-lo[0],hi[1]-lo[1],0)
      const N=[-dx*v,side*t,-dz*v]
      const k=o.put([p[0]+x*dx,d+y*side,p[1]+x*dz],N,col,670,0,0,.915+.184*N[2])
      if(i&&j)o.quad(k-n-1,k-n,k-1,k)
    }
  }
}
export function carvedOval(o,u,side,span,h,col){
  const d=side*.0215
  const x=span*.366,z=.509*h
  const wide=x+.025,high=.206
  const loop=[]
  for(let i=0;i<36;i++){
    const a=tau*i/36
    loop.push([u+wide*cos(a),z+high*sin(a)])
  }
  carving(o,loop,lip,d,side,col)
  for(const s of sides){
    const rail=[]
    const top=s<0?.139:h-.087
    for(let j=0;j<=21;j++){
      const q=2*j/21-1
      rail.push([u+x*q,z+s*(.063+high*Math.sqrt(1-(q*x/wide)**2))])
    }
    const a=rail.at(-1),b=rail[0]
    rail.push([u+x,a[1]+s*.054],[u+x,top-.017*s],[u+x,top],[u+x-.039,top],
      [u-x+.039,top],[u-x,top],[u-x,top-.017*s],[u-x,b[1]+s*.054])
    if(s<0)rail.reverse()
    carving(o,rail,lip,d,side,col)
  }
}
