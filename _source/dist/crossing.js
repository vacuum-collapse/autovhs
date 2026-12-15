// The crossing has its own moving waterline. The second vessel is a
// full three-dimensional hull with flared bow, recessed promenade, two
// banks of windows and a raked funnel. Y=50 is the pitch pivot.
export function buildCrossing(g){
  const {stock,skin,rod,disk}=g
  const voidColor=[.21,.23,.27],navy=[.019,.043,.06],steel=[.167,.211,.242],
    ivory=[.37,.415,.43],lit=[1.43,1.091,.592],black=[.006,.013,.024],
    rust=[.41,.039,.014],jade=[.016,.138,.119]
  // Looking back over the wind lobby from the rail can bring the
  // inboard sky into frame. Enclose the whole deck on all six sides.
  const corners=[[-16,-96],[71,-96],[71,183],[-16,183],[-16,-96]]
  for(let i=1;i<corners.length;i++){
    const a=corners[i-1],b=corners[i]
    skin([...a,-96],[...b,-96],[...b,101],[...a,101],voidColor,938)
  }
  for(const z of [-96,101])
    skin([-16,-96,z],[71,-96,z],[71,183,z],[-16,183,z],voidColor,938)

  const ribs=[[-19.2,.079,.801],[-18.58,1.28,.511],[-17.77,2.44,.35],[-16.4,3.54,.18],
    [-14.45,4.35,.04],[-11.3,4.69,0],[12.52,4.69,0],[16.65,4.39,0],[17.71,3.76,0]]
  const station=(j,h,s)=>{
    const [y,w,z]=ribs[j],rise=(h+3.46)/4.3
    return [27+s*w*(.83+.17*rise),50+y+(1-rise)*(j<4?1.13:-.13),h+rise*z]
  }
  for(let i=1;i<ribs.length;i++){
    for(const s of [-1,1]){
      const f=(j,h)=>station(j,h,s)
      for(const [z,Z,paint] of [[-3.52,-3.16,rust],[-3.16,-.619,navy],[-.619,-.48,jade],[-.48,.63,ivory]])
        skin(f(i-1,z),f(i,z),f(i,Z),f(i-1,Z),paint,940,[s,0,.13])
      rod(f(i-1,.661),f(i,.661),.036,steel,940,5)
    }
    skin(station(i-1,.631,-1),station(i-1,.631,1),station(i,.631,1),station(i,.631,-1),steel,940)
  }
  stock(27,67.49,-3.47,7.36,.441,4.09,navy,940)
  // Low portholes, vents in the vehicle deck and an outside stair.
  for(let i=0;i<34;i++){
    const y=38.84+i*.71
    disk(22.423,y,-.066,.148,[-1,0,0],black,940,8)
    if(i%7!==0)disk(22.398,y,-.066,.112,[-1,0,0],i%3?lit:ivory,941,8)
    if(i%2===0)stock(22.55,y,-1.014,.091,.8,.171,black,940)
  }
  for(const [y,z,w,d] of [[50, .651,7.386,27.534],[49.41,3.17,7.51,25.102]]){
    const x=27-w/2
    stock(27,y,z,w,d,2.4,ivory,940)
    stock(27,y,z+1.193,w+.076,d+.084,.962,black,940)
    stock(27,y,z+2.271,8.983,d+1.19,.233,ivory,940)
    stock(27,y,z+2.301,9.061,d+1.231,.059,jade,940)
    const n=z<3?22:20
    for(let i=0;i<n;i++){
      const v=y+d*(.5-(i+.5)/n)
      const glow=(i*17+(z<3?1:3))%9
      if(glow>=2){
        stock(x-.067,v,z+1.217,.064,1.014,.914,
          glow>6?[1.681,1.622,1.276]:glow===3?[.137,.25,.251]:lit,941)
        stock(x-.133,v,z+1.231,.039,.042,.92,navy,940)
      }
      if(z<3){
        if(i%2===0)stock(22.78,v+.22,z,.112,.156,2.31,ivory,940)
        stock(22.59,v,z,.061,.071,1.049,steel,940)
      }
    }
    for(let j=0;j<6;j++)
      stock(24.23+j*1.103,y-d*.5-.065,z+1.227,.973,.064,.874,lit,941)
  }
  for(const z of [1.104,1.328,1.637])rod([22.59,35.87,z],[22.59,64.14,z],.043,steel,940,5)
  // Bridge windows rake outwards. A wing projects past the side of
  // the hull, so the first white light is visible around the bow.
  stock(26.97,40.31,5.595,7.746,5.01,1.868,ivory,940)
  stock(26.97,39.83,6.486,10.367,5.142,.498,navy,940)
  stock(26.97,39.84,7.367,10.553,5.34,.204,ivory,940)
  for(let j=0;j<8;j++){
    const x=22.156+1.233*j
    skin([x,37.49,6.497],[x+1.112,37.49,6.497],[x+1.112,37.258,7.36],[x,37.258,7.36],
      j===1?lit:black,941)
  }
  for(let j=0;j<4;j++)stock(21.817,38.29+j*1.111,6.537,.111,.993,.754,j===1?lit:black,941)
  stock(22.149,38.49,6.097,.814,1.487,.306,[.17,1.54,.55],941)
  // The funnels on both ships share the two pale rings.
  const corner=(s,v,h)=>[27+s*(1.576-.069*h),54.21+v*1.821+h*.36,5.664+h]
  for(const [z,Z,color] of [[0,1.54,rust],[1.54,1.87,ivory],[1.87,2.09,navy],[2.09,2.27,ivory],[2.27,3.21,navy]]){
    for(const u of [-1,1]){
      skin(corner(u,-1,z),corner(u,1,z),corner(u,1,Z),corner(u,-1,Z),color,940,[u,0,0])
      skin(corner(-1,u,z),corner(1,u,z),corner(1,u,Z),corner(-1,u,Z),color,940,[0,u,0])
    }
  }
  for(const [y,bottom,h] of [[41.39,7.51,11.216],[60.381,5.66,9.183]]){
    rod([27,y,bottom],[27,y,h],.107,steel,940,7)
    for(const s of [-1,1])rod([27+2.22*s,y-1.11,bottom],[27,y,h-.52],.023,ivory,940,5)
    rod([25.15,y,h-1.01],[28.842,y,h-1.01],.058,steel,940,6)
    stock(27,y,h,.226,.226,.266,[2.24,.148,.019],942)
  }
  for(let j=0;j<3;j++){
    const y=46.046+j*4.344
    for(const t of [-1,1]){
      stock(22.986,y+t*1.22,5.287,.125,.129,1.62,steel,940)
      rod([22.995,y+t*1.22,6.811],[22.328,y+t*1.22,6.171],.053,steel,940,5)
    }
    stock(22.88,y,5.642,1.191,3.44,.602,[.654,.159,.031],940)
    stock(22.88,y,6.24,1.076,3.12,.189,ivory,940)
  }
  stock(26.94,58.107,5.633,5.364,4.9,.881,steel,940)
}
