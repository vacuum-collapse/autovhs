// Brass door furniture. The handle moves in the unrotated leaf frame
// before the hinge carries the complete fitting into the second room.
const {hypot,min,max,sin,cos,abs,PI:pi}=Math
const tau=2*pi
const brass=[.529,.317,.113],old=[.273,.131,.039],dark=[.054,.031,.017]
const ink=[.009,.008,.006],enamel=[.156,.009,.023]
const height=1.006
const unit=(x,y,z)=>{const a=hypot(x,y,z)||1;return [x/a,y/a,z/a]}
const ease=(t,a,b)=>(t=min(1,max(0,(t-a)/(b-a))),t*t*(3-2*t))

// Lever profiles carry offsets in the unused UVs of the gilding.
// The spindle is not transformed twice when a late leaf starts moving.
export const handleVS=`
    int finishIndex=(kind-160)%3;
    vec2 shift=vec2(0.);
    if(finishIndex==1&&uv.x>5.5){
      float age=encounter-a.x;
      float press=smoothstep(-.218,.016,age)*(1.-smoothstep(.184,.539,age));
      float angle=-side*(leaf%2==0?.436:.314)*press;
      mat2 spindle=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
      vec2 lever=uv-vec2(6.,0.);
      vec2 change=spindle*lever-lever;
      P.z+=change.y;
      shift.x=change.x;
      N.xz=spindle*N.xz;
      uv=vec2(0.);
    }
`
export function handleDrop(index,age){
  return (index%2===0?.436:.314)*ease(age,-.218,.016)*(1-ease(age,.184,.539))
}
export function lockStyle(ctx){
  return ctx.wood<.362?0:ctx.ornament>.708?2:1
}

function escutcheon(o,x,d,z,w,h,face,col,material){
  const k=[[-1,-1],[1,-1],[1,1],[-1,1]]
  const plate=[[0,-.001],[0,.001],[.002,.002],[.004,.003],[.005,.004],[.006,.0025],[.008,.003]]
  for(let j=0;j<4;j++){
    const [a,b]=k[j],[A,B]=k[(j+1)%4]
    const right=(a+A)*.5,top=(b+B)*.5
    for(let i=0;i<plate.length;i++){
      const [inset,rise]=plate[i]
      for(const [u,v] of [[a,b],[A,B]]){
        const N=unit(right*(i===0?1:.379),face*(i===0?.375:1),top*(i===0?1:.379))
        const key=o.put([x+u*(w*.5-inset),d+face*rise,z+v*(h*.5-inset)],N,
          i<2?old:col,material,i===4?.619:1)
        if(i&&u===A&&v===B)o.quad(key-3,key-2,key-1,key)
      }
    }
  }
}

function washer(o,x,d,z,a,f,col,m,n=10){
  const center=o.put([x,d+f*.001,z],[0,f,0],col,m)
  for(let i=0;i<=n;i++){
    const t=tau*i/n,v=sin(t),u=cos(t)
    const k=o.put([x+a*u,d,z+a*v],[u*.43,f,v*.43],col,m)
    if(i)o.quad(center,center,k-1,k)
  }
}
function screw(o,x,d,z,f,g){
  washer(o,x,d,z,.0043,f,brass,g,7)
  const X=.0027*cos(38.1*x+73.4*z),Z=.0027*sin(38.1*x+73.4*z)
  for(const a of [-1,1])for(const b of [-1,1]){
    const k=o.put([x+a*X+b*Z*.198,d+f*.0011,z+a*Z-b*X*.198],[0,f,0],dark,g)
    if(a>0&&b>0)o.quad(k-3,k-2,k-1,k)
  }
}

function keyhole(o,x,d,z,f,g,k){
  washer(o,x,d,z,.009,f,brass,g,10)
  washer(o,x,d+f*.0012,z,.006,f,ink,k,9)
  for(const j of [0,1])for(const s of [-1,1]){
    const v=o.put([x+s*(j?.006:.002),d+f*.002,z-.001-j*.016],[0,f,0],ink,k)
    if(j&&s===1)o.quad(v-3,v-2,v-1,v)
  }
}

function oval(put,damask){
  const rings=[[.011,.016,.028],[.024,.039,.037],[.026,.041,.046],[.025,.04,.051],
    [.021,.036,.053],[.019,.034,.051],[.016,.031,.048],[.013,.024,.054],[.008,.014,.059],[0,0,.061]]
  const n=20
  for(let j=0;j<rings.length;j++){
    const [x,z,r]=rings[j]
    for(let i=0;i<=n;i++){
      const a=i*tau/n,y=sin(a),u=cos(a)
      const t=damask?.0023*cos(5*a):0
      const gain=[1,1,.97,.539,.111,-.619,-.482,.923,.481,0][j]
      const N=unit(u*gain,j<3?.314:1,.59*y*gain)
      put(i,j,[x*u,r+(j===6||j===7?t:0),z*y],N,
        j<2?old:j===5||j===6?damask?old:dark:brass,1,n)
    }
  }
}

// The reeded lever swells at the crook and finishes in a return.
// Narrow crossed ribbons stand just above the grooves in the casting.
function lever(put){
  const profile=[[-.016,.036,.000,.001],[-.013,.044,.001,.012],[-.006,.052,.001,.016],
    [.006,.061,.001,.016],[.021,.067,.002,.014],[.044,.069,.004,.014],
    [.068,.071,.006,.015],[.091,.072,.005,.014],[.108,.071,.001,.012],
    [.119,.068,-.002,.013],[.126,.061,-.005,.011],[.131,.059,-.006,.001]]
  const n=16
  for(let j=0;j<profile.length;j++){
    const [x,y,z,r]=profile[j]
    const before=profile[max(0,j-1)],after=profile[min(profile.length-1,j+1)]
    const a=after[1]-before[1],b=after[0]-before[0],d=hypot(a,b)||1
    for(let i=0;i<=n;i++){
      const t=i*tau/n,flute=i%2?.813:1
      const u=cos(t),v=sin(t),radius=r*flute
      const p=[x-u*radius*a/d,y+u*radius*b/d,z+radius*v]
      const k=unit(-a*u-(after[3]-before[3]),b*u,d*v)
      put(i,j,p,k,i%2?old:brass,flute,n)
    }
  }
  for(const twist of [-1,1]){
    for(let j=0;j<=13;j++){
      const t=j/13,a=.17+twist*tau*t*1.25,u=cos(a),v=sin(a)
      const x=.033+.074*t,y=.068+.004*sin(pi*.7*t),z=.003+.003*sin(pi*t)
      const r=.0154-.002*t**3-.0019*(1-sin(t*pi)**.32)
      for(let i=0;i<=1;i++)put(i,j,[x+.008*(i-.5),y+u*r,z+v*r],
        unit(i?.234:-.176,u,v),brass,i?.912:1.168,1)
    }
  }
}

export function salonLock(o,s,f,d,g,k,style){
  const x=s*.076,a=height,plate=d+f*.004
  const panel=(u,h,w,H,c,m)=>o.panel(u,plate,h,w,H,c,m,1,1,[0,f,0])
  if(style===2){
    // Gilt frame, burgundy enamel and an oval on the latch side.
    panel(s*.083,.976,.128,.06,enamel,k)
    escutcheon(o,s*.083,d,height,.142,.074,f,brass,g)
    keyhole(o,s*.039,d+.005*f,a+.006,f,g,k)
    screw(o,s*.134,d+.005*f,a,f,g)
  }else if(style===1){
    const c=1.023
    panel(x,.986,.049,.077,dark,k)
    escutcheon(o,x,d,c,.057,.091,f,old,g)
    panel(x,.89,.038,.049,old,g)
    escutcheon(o,x,d,.912,.046,.057,f,old,g)
    keyhole(o,x,d+f*.006,.919,f,g,k)
    for(const z of [.897,1.053])screw(o,x,d+f*.005,z,f,g)
  }else{
    panel(x,.873,.04,.252,old,g)
    escutcheon(o,x,d,1,.053,.271,f,brass,g)
    for(const z of [.886,1.11])screw(o,x,d+f*.005,z,f,g)
    keyhole(o,x,d+f*.006,.926,f,g,k)
  }
  washer(o,x,d+f*.006,a,.022,f,old,g,12)
  washer(o,x,d+f*.008,a,.017,f,brass,g,12)
  o.bar([x,d+f*.006,a],[x,d+f*.046,a],.011,old,g,9)
  o.bar([x,d+f*.017,a],[x,d+f*.023,a],.0145,brass,g,10)
  const put=(i,j,[u,y,z],N,col,gain,n)=>{
    const vertex=o.put([x+s*u,d+f*y,a+z],[s*N[0],f*N[1],N[2]],col,g,gain,6+s*u,z)
    if(i&&j)o.quad(vertex-n-2,vertex-n-1,vertex-1,vertex)
  }
  if(!style)lever(put)
  else oval(put,style===2)
}

export function shoe(o,s,g){
  const x=s*.254
  o.box(x,.049,.081,.423,.003,.071,old,g)
  o.panel(x,.051,.052,.414,.061,brass,g,.48,.866)
  for(const u of [-.192,.192])for(const z of [.057,.105]){
    washer(o,x+u,.0512,z,.004,1,old,g,6)
  }
}
