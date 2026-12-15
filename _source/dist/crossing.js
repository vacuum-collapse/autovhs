// The opposite ferry is built in ship coordinates. The water stays
// level while the vessel pitches around its centre at (27,50,-.6).
const navy=[.014,.042,.058],steel=[.177,.234,.279],ivory=[.489,.514,.508],
  cream=[1.761,1.18,.534],white=[1.56,1.799,1.67],black=[.006,.012,.02],
  rust=[.523,.062,.015],jade=[.013,.152,.126],orange=[.87,.183,.034]
const port=[-1,0,0]
const ribs=[[-19.45,.04,1.14],[-18.93,.998,.763],[-18.36,1.793,.476],[-17.77,2.44,.35],
  [-16.4,3.54,.18],[-14.45,4.35,.04],[-11.3,4.69,0],[12.52,4.69,0],[16.65,4.39,0],[17.71,3.76,0]]
function station(j,h,s=-1){
  const [y,w,z]=ribs[j],rise=(h+3.46)/4.3
  return [27+s*w*(.83+.17*rise),50+y+(1-rise)*(j<5?1.13:-.13),h+rise*z]
}

function shell({skin,rod,stock,disk,ring,label}){
  for(let i=1;i<ribs.length;i++){
    for(const s of [-1,1]){
      const f=(j,h)=>station(j,h,s)
      for(const [z,Z,paint] of [[-4.34,-3.04,rust],[-3.04,-.619,navy],[-.619,-.48,jade],[-.48,.63,ivory]])
        skin(f(i-1,z),f(i,z),f(i,Z),f(i-1,Z),paint,940)
      rod(f(i-1,.661),f(i,.661),.042,steel,940,5)
      const raised=(k,h)=>{const a=f(k,.65);a[2]+=h;return a}
      if(i<=5||i>=8){
        for(const z of [.411,.852])rod(raised(i-1,z),raised(i,z),.027,ivory,940,4)
        rod(raised(i,0),raised(i,.861),.043,ivory,940,4)
        if(i===8){
          const p=raised(i-1,0),q=raised(i,0)
          for(let n=0;n<4;n++){
            const mid=p.map((v,k)=>v+(q[k]-v)*.25*n)
            rod(mid,[mid[0],mid[1],mid[2]+.861],.041,ivory,940,4)
          }
        }
      }
      for(const h of [-.698,-2.36]){
        const end=j=>{const a=f(j,h);a[0]+=s*.048;return a}
        rod(end(i-1),end(i),.079,black,940,6)
      }
    }
    skin(station(i-1,.631,-1),station(i-1,.631,1),station(i,.631,1),station(i,.631,-1),steel,940)
  }
  stock(27,67.49,-4.23,7.36,.441,4.88,navy,940)
  stock(27,67.548,.061,7.25,.337,.598,ivory,940)
  // Scuppers, hawse pipe, draught marks, bollards and mooring winch.
  disk(23.629,33.87,-.918,.384,[-.806,-.592,0],black,940,16)
  ring(23.608,33.87,-.918,.388,.058,port,steel,940,16)
  for(const [y,x] of [[33.91,24.597],[65.1,23.41],[66.94,24.43]]){
    for(const d of [0,.45]){
      rod([x,y+d,.693],[x,y+d,1.156],.138,black,940,6)
      disk(x,y+d,1.16,.19,[0,0,1],steel,940,8)
    }
  }
  rod([25.54,34.67,1.021],[28.51,34.67,1.021],.439,steel,940,10)
  for(let j=0;j<10;j++)stock(22.696+.029*j,39.42,-1.472-j*.16,.046,j%2?.13:.211,.05,ivory,940)
  for(let i=0;i<34;i++){
    const y=38.84+i*.71
    disk(22.398,y,-.066,.15,port,navy,940,8)
    if(i%7!==0)disk(22.371,y,-.066,.099,port,i%3?cream:steel,941,8)
    if(i%2===0&&i!==12&&i!==14&&i!==16)stock(22.55,y,-1.014,.098,.8,.171,black,940)
  }
  label('NORTH SOUND',22.699,48.76,-1.37,[-1,0,-.18542],.625,[.643,.66,.654],8.06,
    {emissive:true,material:943,tracking:.12})
  for(const y of [41.86,57.43,62.12]){
    stock(22.388,y,-2.12,.197,.297,1.958,black,940)
    rod([22.315,y,-.282],[22.379,y+.6,.66],.05,steel,940,4)
    rod([22.315,y,-.282],[22.379,y-.6,.66],.05,steel,940,4)
  }
}

// The glass sits behind the ribs. Small bulbs under the overhang pool
// onto the deck and warm the paint between the ribs.
function promenade({stock,rod,skin,ring},y,z,w,d,n){
  const x=27-w/2
  stock(27,y,z,w,d,2.4,ivory,940)
  stock(27,y,z+1.123,w+.076,d+.084,1.084,black,940)
  stock(27,y,z+2.271,8.983,d+1.19,.233,ivory,940)
  stock(27,y,z+2.301,9.061,d+1.231,.059,jade,940)
  stock(22.545,y,z+2.216,.164,d+1.185,.071,navy,940)
  for(let i=0;i<n;i++){
    const v=y+d*(.5-(i+.5)/n)
    const glow=(i*17+(z<3?1:3))%9
    for(const k of [-1,1]){
      const a=v+k*.259
      skin([x-.067,a-.24,z+1.174],[x-.067,a+.24,z+1.174],[x-.067,a+.24,z+2.137],
        [x-.067,a-.24,z+2.137],glow<2?[.05,.094,.116]:glow>6?white:glow===3?[.21,.39,.45]:cream,941,port)
    }
    if(i%2===0){
      stock(22.784,v+.521,z,.12,.17,2.294,ivory,940)
      rod([22.773,v+.531,z+1.944],[22.535,v+.531,z+2.267],.053,steel,940,4)
    }
    stock(22.47,v,z,.054,.064,.998,ivory,940)
  }
  for(const h of [.46,.695,.991])rod([22.462,y-d*.5,z+h],[22.462,y+d*.5,z+h],.031,steel,940,5)
  for(let j=0;j<6;j++){
    stock(24.23+j*1.103,y-d*.5-.065,z+1.227,.973,.064,.874,j%3===0?white:cream,941)
    stock(24.23+j*1.103,y+d*.5+.061,z+1.227,.973,.064,.874,j%3===2?navy:cream,941)
  }
  for(let j=0;j<5;j++){
    const u=39.55+j*4.953
    stock(22.589,u,z+2.126,.238,.398,.099,white,941)
    glow(skin,22.341,u,z+2.143,.884,[2.08,1.586,.871])
    if(j%2===1){
      ring(22.376,u+1.17,z+.686,.336,.131,port,orange,940,16)
      stock(22.392,u+1.17,z+.141,.075,.119,.911,ivory,940)
    }
  }
}

function glow(skin,x,y,z,r,light){
  skin([x,y-r,z-r],[x,y+r,z-r],[x,y+r,z+r],[x,y-r,z+r],light,944,port)
}
function pilothouse({stock,rod,skin,disk}){
  stock(26.97,40.31,5.595,7.746,5.01,1.868,ivory,940)
  stock(26.97,39.83,6.148,10.367,5.142,.374,steel,940)
  stock(26.97,39.84,7.367,10.553,5.34,.204,ivory,940)
  for(let j=0;j<8;j++){
    const x=22.156+1.233*j
    skin([x,37.49,6.497],[x+1.112,37.49,6.497],[x+1.112,37.258,7.36],[x,37.258,7.36],
      j===1?cream:black,941)
    rod([x,37.49,6.491],[x,37.256,7.36],.059,ivory,940,4)
  }
  for(let j=0;j<4;j++){
    const y=37.351+j*1.246
    skin([21.94,y,6.498],[21.94,y+1.221,6.498],[21.691,y+1.221,7.377],[21.691,y,7.377],
      j===1?cream:[.016,.047,.061],941,port)
    rod([21.916,y,6.491],[21.68,y,7.36],.064,ivory,940,5)
    rod([23.46,y,5.619],[21.943,y,6.214],.091,steel,940,5)
  }
  stock(21.662,38.49,6.061,.451,.631,.443,navy,940)
  stock(21.419,38.49,6.126,.127,.477,.279,[.068,3.89,.747],941)
  glow(skin,21.337,38.49,6.293,1.49,[.021,1.68,.514])
  // Scanner, radome, yardarms and stays.
  for(const [y,bottom,h] of [[41.39,7.51,11.216],[60.381,5.66,9.183]]){
    rod([27,y,bottom],[27,y,h],.107,steel,940,7)
    for(const s of [-1,1])rod([27+2.22*s,y-1.11,bottom],[27,y,h-.52],.029,ivory,940,5)
    rod([25.15,y,h-1.01],[28.842,y,h-1.01],.058,steel,940,6)
    rod([27,y-.72,h-1.33],[27,y+.72,h-1.33],.069,steel,940,6)
    stock(27,y,h,.226,.226,.266,[2.26,.096,.008],942)
    glow(skin,26.795,y,h+.121,1.236,[1.44,.054,.004])
    stock(27,y-.831,h-1.438,.264,.321,.323,white,941)
    glow(skin,26.774,y-.831,h-1.281,1.37,white)
  }
  for(let j=0;j<4;j++)rod([22.38+1.51*j,41.91,7.543],[22.38+1.51*j,41.91,8.43+.377*j],.032,steel,940,5)
  stock(26.98,39.89,7.546,.513,.561,.571,steel,940)
  stock(26.98,39.89,8.12,.425,2.33,.192,ivory,940)
  rod([23.28,41.721,7.538],[23.28,41.721,8.162],.404,ivory,940,12)
  disk(23.28,41.721,8.165,.401,[0,0,1],ivory,940,12)
  rod([27,41.39,10.239],[27,50.747,8.57],.023,navy,940,4)
  rod([27,50.747,8.57],[27,60.381,8.914],.023,navy,940,4)
}

// The covered launches are seen in profile and end-on at the start of
// the crossing. Rounded ends, a rubbing strake and two steel davits.
function launch({skin,rod,stock},y){
  const stations=[[-1.972,.038,.258],[-1.52,.484,.063],[-.971,.653,0],[.916,.663,0],[1.469,.548,.019],[1.839,.04,.172]]
  for(let i=1;i<stations.length;i++){
    for(const s of [-1,1]){
      const f=(j,h,w)=>{
        const [u,r,rise]=stations[j]
        return [22.943+s*w*r,y+u*(1-.179*Math.max(h-.54,0)),5.72+rise+h]
      }
      for(const [z,Z,r,R,c] of [[0,.398,.32,1,rust],[.398,.489,1,1.036,black],
        [.489,.843,1.036,.819,orange],[.843,1.04,.819,.658,i===2||i===4?navy:orange],[1.04,1.186,.658,0,ivory]])
        skin(f(i-1,z,r),f(i,z,r),f(i,Z,R),f(i-1,Z,R),c,940)
    }
  }
  for(const t of [-1,1]){
    stock(23.647,y+t*1.17,5.615,.127,.148,1.673,steel,940)
    rod([23.647,y+t*1.17,7.233],[22.247,y+t*1.17,7.089],.079,ivory,940,5)
    rod([22.247,y+t*1.17,7.089],[22.247,y+t*1.17,6.129],.034,steel,940,4)
  }
}

function upperDeck(g){
  const {rod,stock,skin}=g
  for(let j=0;j<3;j++)launch(g,46.046+j*4.344)
  const corner=(s,v,h)=>[27+s*(1.576-.069*h),54.21+v*1.821+h*.36,5.664+h]
  for(const [z,Z,color] of [[0,1.54,rust],[1.54,1.87,ivory],[1.87,2.09,navy],[2.09,2.27,ivory],[2.27,3.21,navy]]){
    for(const u of [-1,1]){
      skin(corner(u,-1,z),corner(u,1,z),corner(u,1,Z),corner(u,-1,Z),color,940,[u,0,0])
      skin(corner(-1,u,z),corner(1,u,z),corner(1,u,Z),corner(-1,u,Z),color,940,[0,u,0])
    }
  }
  stock(26.99,55.372,8.739,3.026,3.829,.19,black,940)
  for(const y of [54.316,55.341,56.361])rod([26.49,y,8.731],[26.49,y+.151,9.17],.477,black,940,10)
  for(let j=0;j<4;j++)stock(25.555+.009*j,55.175+.033*j,8.048+.173*j,.063,2.816,.072,black,940)
  stock(26.94,58.107,5.633,5.364,4.9,.881,steel,940)
  for(let j=0;j<5;j++)stock(24.227,58.915,5.677+.172*j,.141,2.604,.075,navy,940)
  for(let i=0;i<14;i++){
    const z=.716+.178*i,y=66.127-.214*i
    stock(23.115,y,z,1.011,.243,.077,steel,940)
    if(i%3===0)rod([22.62,y,z],[22.62,y,z+1.068],.031,ivory,940,4)
  }
  for(const h of [0,.561,1.046])
    rod([22.62,66.135,.725+h],[22.62,63.329,3.047+h],.045,ivory,940,4)
  for(let j=0;j<5;j++)rod([22.676,56.98+j*1.191,5.655],[22.676,56.98+j*1.191,6.632],.047,ivory,940,4)
  for(const h of [6.054,6.586])rod([22.671,56.98,h],[22.671,61.937,h],.034,ivory,940,4)
}

export function buildCrossing(g){
  const {skin}=g
  const voidColor=[.21,.23,.27]
  // Looking back over the wind lobby from the rail can bring the
  // inboard sky into frame. Enclose the whole deck on all six sides.
  const corners=[[-16,-96],[71,-96],[71,183],[-16,183],[-16,-96]]
  for(let i=1;i<corners.length;i++){
    const a=corners[i-1],b=corners[i]
    skin([...a,-96],[...b,-96],[...b,101],[...a,101],voidColor,938)
  }
  for(const z of [-96,101])
    skin([-16,-96,z],[71,-96,z],[71,183,z],[-16,183,z],voidColor,938)

  shell(g)
  promenade(g,50,.651,7.386,27.534,22)
  promenade(g,49.41,3.17,7.51,25.102,20)
  pilothouse(g)
  upperDeck(g)
  // Narrow geometry over the visible water. Its long tail moves past
  // after the stern and widens in the fragment shader.
  skin([13,30,-3.45],[28,30,-3.45],[28,94,-3.45],[13,94,-3.45],ivory,945,[0,0,1])
}
