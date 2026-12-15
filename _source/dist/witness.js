// Coordinates are measured across the lane, positive towards the hiding place.
// The sightline is a wired glass service door, not a figure facing the lens.
const glassY=17.64
export function buildWitness(room,{box,face,tube}){
  const {x,sign:h,variant}=room.sight
  const p=(u,y,z)=>[x+h*u,y,z]
  const block=(u,y,z,v,Y,Z,m,tint)=>box(x+(h>0?u:-v),y,z,x+(h>0?v:-u),Y,Z,m,2,tint)
  const front=(u,v,y,z,Z,m,tint)=>face(p(u,y,z),[h*(v-u),0,0],[0,0,Z-z],[0,-1,0],m,2,tint)
  const enamel=[.186,.153,.102],seal=[.018,.017,.013]
  const nickel=[.24,.209,.141],steel=[.102,.088,.062]
  block(-.92,17.713,0,.92,17.843,2.369,20,seal)
  // Recessed glazing, shadow gaps, hinge knuckles and an offset push plate.
  front(-.61,.61,glassY,.46,2.13,52,variant===2?[.89,.71,.46]:[.753,.807,.61])
  for(const s of [-1,1]){
    const stile=(u,v,y,Y,z,Z,m,tint)=>block(s<0?-v:u,y,z,s<0?-u:v,Y,Z,m,tint)
    stile(.793,.897,17.529,17.83,0,2.337,40,steel)
    stile(.781,.805,17.514,17.537,0,2.261,43,nickel)
    stile(.765,.79,17.562,17.701,.019,2.238,20,seal)
    stile(.608,.768,17.552,17.737,.024,2.229,40,enamel)
    stile(.574,.614,17.546,17.649,.453,2.151,28,nickel)
    stile(.561,.578,17.573,17.652,.458,2.138,20,seal)
  }
  block(-.793,17.529,2.248,.793,17.83,2.337,40,steel)
  block(-.611,17.553,2.126,.611,17.735,2.23,40,enamel)
  block(-.614,17.547,2.094,.614,17.65,2.134,28,nickel)
  block(-.611,17.553,.024,.611,17.737,.469,40,enamel)
  block(-.614,17.547,.46,.614,17.65,.493,28,nickel)
  block(-.742,17.547,.046,.742,17.556,.295,43,steel)
  front(-.748,.748,17.565,.004,.024,20,[.66,.56,.31])
  block(.622,17.544,.851,.742,17.556,1.214,43,nickel)
  for(const z of [.902,1.162])tube(p(.675,17.451,z),p(.675,17.546,z),.015,43,nickel,8)
  tube(p(.675,17.463,.887),p(.675,17.463,1.177),.017,43,nickel,10)
  for(const z of [.17,1.06,2.01])tube(p(-.778,17.537,z),p(-.778,17.537,z+.094),.011,43,nickel,8)
  face(p(-1.28,17.064,.003),[2.56*h,0,0],[0,1.5,0],[0,0,1],15,2,[.57,.57,.57])
  // A screwed-on protector gives the operator a legible edge to lean around.
  const returnWall=room.walls.find(w=>w.y===6&&w.Y===6.43)
  if(!returnWall)return
  const edge=h*((h>0?returnWall.x:returnWall.X)-x)
  const metal=[.193,.165,.118]
  block(edge-.006,5.994,.119,edge+.074,6.003,1.386,40,metal)
  block(edge-.007,6,.119,edge+.001,6.081,1.386,40,metal)
  tube(p(edge-.003,5.998,.118),p(edge-.003,5.998,1.387),.005,43,nickel,8)
  for(const z of [.148,.532,.943,1.358]){
    block(edge+.028,5.992,z-.004,edge+.036,5.995,z+.004,43,steel)
    block(edge+.0295,5.991,z-.0007,edge+.0345,5.993,z+.0007,20,seal)
    block(edge-.009,6.036,z-.004,edge-.006,6.044,z+.004,43,steel)
  }
}

function ease(a,b,t){
  const u=Math.min(1,Math.max(0,(t-a)/(b-a)))
  return u*u*(3-2*u)
}

// Weight transfers, in metres relative to the last stride. Interpolate through
// contacts with a continuous velocity, but stop at reversals and planted feet.
const steps=[
  // time, across, forward, height, bank
  [0,0,0,0,0], [.31,.03,.24,-.026,-.008], [.62,.01,.294,.008,.01],
  [1.01,0,.29,-.014,.022], [1.74,0,.285,-.011,.013],
  [2.16,-.02,.246,-.036,-.018], [2.54,.136,-.184,-.14,-.138],
  [2.69,.314,-.226,-.169,-.124], [3.02,.852,.106,-.24,.058],
  [3.36,1.198,.686,-.298,-.081], [3.67,1.226,1.088,-.39,.012],
  [4.06,1.095,1.178,-.455,.034], [4.59,1.088,1.15,-.43,.026],
  [5.06,.958,1.166,-.427,.039], [5.53,.779,1.208,-.468,.072],
  [5.94,.634,1.254,-.439,.088], [6.36,.349,1.297,-.394,.129],
  [6.81,.303,1.301,-.371,.136], [7.28,.306,1.293,-.38,.116],
  [7.54,.54,1.226,-.462,.061], [7.85,.991,1.048,-.533,-.065],
  [8.14,1.066,.993,-.489,-.046], [8.83,1.049,1.04,-.468,.002],
  [9.44,.946,1.146,-.431,.034], [10.08,.912,1.208,-.43,.039],
  [10.71,.679,1.246,-.372,.064], [11.03,.582,1.29,-.323,.072],
  [11.47,.365,1.311,-.295,.103], [12.13,.252,1.277,-.246,.112],
  [12.82,.228,1.245,-.212,.084], [13.21,.203,1.22,-.188,.069],
  [13.78,.086,1.162,-.123,.042], [14.21,-.019,1.169,-.055,-.014],
  [14.62,0,1.22,0,0]
]
const slope=(a,b,k)=>(b[k]-a[k])/(b[0]-a[0])
const tangent=steps.map((b,i)=>b.map((_,k)=>{
  if(i===0)return k===2?1.12:0
  if(i===steps.length-1)return 0
  const p=slope(steps[i-1],b,k),q=slope(b,steps[i+1],k)
  return p*q>0?2*p*q/(p+q):0
}))
function pose(t){
  let i=0
  while(i<steps.length-2&&t>steps[i+1][0])i++
  const a=steps[i],b=steps[i+1],span=b[0]-a[0],u=(t-a[0])/span,v=1-u
  const coord=k=>v*v*((1+2*u)*a[k]+span*u*tangent[i][k])
    +u*u*((1+2*v)*b[k]-span*v*tangent[i+1][k])
  return [coord(1),coord(2),coord(3),coord(4)]
}

export function witness(room,mild,send,style){
  const {x,sign:h,variant}=room.sight
  const from=style==='answer'?h:variant===1?-h:h
  // The passing footfall is not a loop. The figure hears the operator move,
  // comes closer to the glass on the first check, then walks out of earshot.
  const pace=[1,1.104,.952][variant]||1
  const contacts=[
    [.273,.84], [2.51,1.14], [2.965,1.78], [3.301,1.56], [3.621,.98],
    [4.98,.43], [7.765,.95], [9.36,.38], [10.67,.42], [13.68,.56], [14.12,.46]
  ]
  const motors=[[.47,.89],[2.12,.55],[6.055,.5],[7.395,.36],[11.27,.75],[12.89,.71]]
  const duration=steps.at(-1)[0]
  let t=0
  send('incident',{kind:'sight',sign:-from,span:duration*pace})
  function advance(dt){
    const was=t
    t+=dt/pace
    if(t>=duration)return null
    const cross=at=>was<at&&t>=at
    const rise=(a,b)=>ease(a,b,t)
    const hold=(a,b,c,d)=>rise(a,b)-rise(c,d)
    let [u,dy,height,bank]=pose(t)
    for(let i=0;i<contacts.length;i++){
      const [at,speed]=contacts[i]
      const side=i%2?-1:1
      if(cross(at))send('step',{speed,run:Math.max(0,speed-1.28),side:side*h,reverse:t>2.42&&t<2.8||speed<.6})
      const compress=hold(at-.11,at+.049,at+.056,at+.213)*speed*(mild?.28:1)
      height-=.021*compress
      bank+=.022*compress*side
    }
    for(const [at,duration] of motors)if(cross(at))send('motor',{duration:duration*pace})
    if(cross(8.36))send('extra',{sign:-from})
    const first=hold(.08,.98,2.1,2.77),peek=hold(5.27,6.11,7.36,7.92),clear=hold(10.21,11.27,13.21,14.18)
    const cover=hold(2.42,3.8,5.08,6.18)+hold(7.43,7.97,10.03,11.16)
    const listen=hold(8.17,8.69,9.1,9.82)
    const threat=hold(.34,1.72,3.55,5.37)+hold(6.32,7.12,8.55,10.26)
    const peeking=(hold(.49,1.35,2.12,2.5)*1.78+hold(6.09,6.68,7.37,7.71)*1.34
      +hold(11.25,12.18,12.94,13.68)*1.81)*(mild?.63:1)
    // The operator looks at the lit pane, the near corner, then down the
    // lane off to the side. Lead the wrist when peeking around the trim.
    const seekCover=hold(2.09,2.56,2.78,3.49)
    const twist=h*(.387*seekCover-.782*cover-.55*listen-.031*peek-.025*clear
      -.087*hold(13.13,13.49,13.57,14.18))-.021*from*first
    const drop=.035*first+.072*peek+.054*clear-.182*cover-.129*seekCover
      -.115*hold(7.28,7.62,7.66,8.16)+.134*listen
    const show=hold(.07,.97,2.31,4.52),near=hold(4.62,6.95,7.48,8.43)
    const lean=.074+.862*show+.976*near+.145*hold(1.32,1.83,1.99,2.3)
    const root=-.996+.324*show+.359*near
    // Sometimes it has already gone on the second peek. Sometimes it
    // returns from the opposite end just as the operator stands.
    const returns=style==='answer'||style==='interrupt'
    if(returns&&cross(10.49))send('route',{id:room.id,kind:'heelPair',x:x-from,y:glassY,z:.12,sign:from})
    const reverse=returns&&t>9
    const visible=reverse?hold(10.81,11.31,12.27,12.68):
      style==='cut'?hold(.01,.4,3.54,4.12):hold(.01,.4,8.47,8.89)
    const side=reverse?-from:from
    // Cross the clear part of the window on the way back. The normal
    // resting pose is fully occluded by the steel stile at this time.
    const across=reverse?-.974+1.923*ease(10.52,12.92,t):root
    const shade=[x+side*across,glassY,.962*visible,side*(1+lean)]
    const phase=t<2.12?'listen':t<3.86?'duck':t<5.24?'hold':t<7.4?'peek':
      t<10.21?'shrink':t<13.21?'recheck':'release'
    return {dx:u*h,dy,height,twist,drop,rot:h*bank,peeking,cover,shade,phase,
      stress:.32*hold(.27,1.34,13.17,14.62)+.516*threat+.13*cover,
      hush:.89*hold(.48,1.3,12.29,13.57)}
  }
  advance.endOffset=steps.at(-1)[2]
  return advance
}
