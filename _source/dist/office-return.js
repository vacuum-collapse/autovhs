// The carpet, skirting, grid tees and light fittings belong to the same
// twisted passage. Map each point on the moving section in metres. A
// silhouette assembled on the front plane would give no parallax as
// the operator walked past the corner.
const {abs,min,max,sin,cos,hypot,PI}=Math
const neg=a=>a.map(x=>-x)
const sub=(a,b)=>a.map((x,k)=>x-b[k])
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const unit=v=>{const d=hypot(...v);return v.map(x=>x/d)}
const across=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
const both=[-1,1]
export function turnedPassage(room,{vert,quad,tube,light,letter},q){
  const {a,b,at,h,sill,vertical,thick,recess:{side,tilt,roll,depth}}=q
  const W=(b-a)*.5-.003,H=(h-sill)*.5-.003
  const z=(sill+h)*.5,m=(a+b)*.5
  const normal=vertical?[-side,0,0]:[0,-side,0]
  const grade=2**(2.6*(room.profile.lighting-.5))
  const pinch=roll==='pinch'
  const turns=pinch?.197:roll==='over'?1:.5
  const power=tilt>0?[1,.854,.593]:[.727,.887,.918]
  const angle=t=>tilt*turns*t*t*(3-2*t)*PI
  // Leave the full first reveal in the jamb. Beyond it the apparent
  // depth increases towards the last door. Limit the sweep of each
  // corner to the inside of the boarded casing, including at 45 deg.
  const scale=t=>{
    const a=angle(t),c=abs(cos(a)),s=abs(sin(a))
    return min(1-(pinch?.76:.571)*t,W/(W*c+H*s),H/(H*c+W*s))
  }
  function point(t,u,v,proud=0){
    const phi=angle(t),c=cos(phi),s=sin(phi),k=scale(t)
    const squeeze=pinch?1-.428*sin(PI*t):1
    const l=at+side*(.018-thick*.5+t*(depth+thick*.5-.053)-proud)
    const shift=pinch?tilt*.23*sin(PI*t)*sin(PI*t):0
    const r=k*(u*W*c*squeeze-v*H*s)+shift
    const Z=z+k*(u*W*s*squeeze+v*H*c)
    return vertical?[l,m-side*r,Z]:[m+side*r,l,Z]
  }
  // Diffusers on the inside face of this pocket have no line of
  // sight to the occupied floor. Combine their light with the real
  // room sample at the reveal, including its switching circuitry.
  const lamps=[.153,.463,.735,.91]
  const patch=(t,u,v,n,mat,gain,pt)=>{
    if(mat===21)return power.map(q=>q*2.35*grade)
    const l=light(...pt,n)
    const lane=.31+.44*t
    let fill=0
    for(const k of lamps)fill+=.47/(1+146*(k-t)**2+u*u*1.41+.38*(1-v)**2)
    const shade=(.29+fill)*grade*(1-.23*t)
    const rgb=power.map((q,i)=>gain*(q*shade+l[i]*(1-lane)))
    if(l.banks)rgb.banks=l.banks.map(b=>b*l[1]*(1-lane)*gain/max(.001,rgb[1]))
    return rgb
  }
  function sweep(u,v,U,V,t,T,mat,gain=1,n=36){
    const d=hypot(W*(U-u),H*(V-v))
    for(let i=0;i<=n;i++){
      const s=t+(T-t)*i/n
      const x=point(s,u,v),y=point(s,U,V),mid=(u+U)*.5,high=(v+V)*.5
      const f=point(min(1,s+.003),mid,high),b=point(max(0,s-.003),mid,high)
      let normal=unit(across(sub(y,x),sub(f,b)))
      if(dot(normal,sub(point(s,0,0),x))<0)normal=neg(normal)
      for(const j of [0,1]){
        const p=j?y:x,a=j?U:u,h=j?V:v
        const l=patch(s,a,h,normal,mat,gain,p)
        const id=vert(p,normal,mat,j*d,s*8.4,l)
        if(i&&j)quad(id-3,id-2,id-1,id)
      }
    }
  }
  function panel(t,u,v,U,V,mat,gain=1,proud=0){
    for(const j of [0,1])for(const i of [0,1]){
      const x=i?U:u,y=j?V:v,p=point(t,x,y,proud)
      const id=vert(p,normal,mat,i,j,patch(t,x,y,normal,mat,gain,p))
      if(i&&j)quad(id-3,id-2,id-1,id)
    }
  }
  sweep(-1,-1,1,-1,0,1,1,1.19)
  sweep(-1,1,1,1,0,1,2)
  for(const s of both){
    sweep(s,-1,s,1,0,1,0)
    sweep(s*.98,-1,s*.98,-.884,0,1,3)
    sweep(s*.98,-.884,s,-.884,0,1,4)
    sweep(s*.993,-.143,s*.993,-.174,0,1,741)
    sweep(s*.979,.951,s,1,0,1,127)
    sweep(s*.489,.989,s*.507,.989,0,1,747)
  }
  for(let i=1;i<14;i++){
    const t=i/14
    sweep(-1,.984,1,.984,t-.002,t+.002,747,1,1)
  }
  for(const t of lamps){
    const d=t<.5?.046:.029
    sweep(-.553,.971,.553,.971,t-d,t+d,743,1,6)
    for(const k of [-.32,0,.32])sweep(k-.126,.943,k+.126,.943,t-d+.005,t+d-.005,21,1,6)
    panel(t-d,-.553,.939,.553,.993,742)
  }
  // Successive plaster reveals turn under the ceiling and narrow
  // towards the service door. Each has a real jamb and shadow line.
  for(const t of [0,.297,.608,.852]){
    const trim=t===0?741:742
    const w=pinch?.794:.899
    for(const s of both){
      panel(t,s*w,-1,s*1.002,1.002,trim)
      panel(t,s*(w+.027),-.986,s*(w+.038),.916,747,1,.001)
      sweep(s*w,-1,s*w,.906,t,t+.044,741,1,4)
    }
    panel(t,-w,.906,w,1.002,trim)
    sweep(-w,.906,w,.906,t,t+.044,741,1,4)
    panel(t,-w,-1,w,-.973,747)
  }
  panel(1,-1,-1,1,1,742)
  panel(1,-.563,-1,.563,.83,743,1,.005)
  panel(1,-.524,-.981,.524,.793,741,1,.009)
  panel(1,-.389,.127,.389,.635,743,1,.013)
  panel(1,-.353,.16,.353,.603,745,1,.016)
  panel(1,-.247,-.053,.247,.096,744,1,.017)
  const up=unit(sub(point(1,0,1),point(1,0,0)))
  letter('402',point(1,0,.013,.018),normal,.096*scale(1),[.051,.042,.033],.411*scale(1),{up})
  const handle=point(1,.407,-.196,.037)
  tube(point(1,.407,-.196,.009),handle,.013,744,[.441,.351,.126],10)
  tube(handle,point(1,.203,-.196,.037),.01,744,[.441,.351,.126],10)
}
