import {motor} from './coachwork.js'
const rim=[.213,.234,.22],rubber=[.012,.013,.012],cream=[.592,.579,.468],red=[.318,.012,.006]
const paints=[[.082,.222,.242],[.361,.027,.02],[.544,.481,.376],[.056,.096,.137],
  [.313,.357,.288],[.148,.134,.103],[.252,.249,.287],[.459,.236,.062]]

export function buildVehicleDeck(g,room){
  const {stock,rod,label,panel}=g
  const white=[.554,.524,.445],green=[.055,.15,.143],yellow=[.79,.432,.054]
  const steel=[.16,.19,.174],aqua=[.121,.285,.232]
  const {variant}=room.custom
  services(g)
  panel([-10,5.1,0],[19.3,0,0],[0,15.9,0],[0,0,1],[.084,.147,.129],930,.48)
  panel([-10,5.1,3.62],[19.3,0,0],[0,15.9,0],[0,0,-1],white,20,.89)
  for(const a of [-8.591,-6.11,-3.63,-.423,2.039,4.519,7.004]){
    stock(a,12.97,.005,.067,15.38,.003,white)
  }
  for(const x of [-2.888,-.166]){
    stock(x,12.966,.006,.078,14.67,.003,yellow)
    for(let i=0;i<10;i++){
      const y=6.64+i*1.42
      g.ring(x,y,.012,.1,.041,[0,0,1],rim,40,12)
      stock(x,y,.005,.113,.029,.012,rubber)
    }
  }
  let n=0
  for(const x of [-7.35,-4.87,.74,3.28,5.76,8.05])for(const y of [8.52,13.89]){
    const live=x===.74&&y>10
    if(!live&&Math.abs(x)>5.5&&((n++ +variant)%4===1))continue
    const van=x===-4.87&&y>10
    const paint=live?paints[1]:paints[(++n*3+variant)%paints.length]
    motor(g,x,y,van?[.436,.449,.391]:paint,
      !live&&!van&&n%3!==0,live,Math.abs(x+1.5)<3.89,van)
  }
  for(const x of [-9.83,9.11]){
    stock(x,13,.04,.28,15.78,.85,green)
    for(let j=0;j<7;j++){
      const y=5.56+j*2.415
      stock(x,y,.02,.317,.22,3.51,steel)
      stock(x,y,.211,.339,.251,.781,yellow)
    }
    for(const z of [1.32,1.55,2.65])rod([x,5.29,z],[x,20.78,z],.086,z>2?red:white)
  }
  for(let i=0;i<8;i++){
    const y=5.78+i*2.04
    stock(-.35,y,3.21,19.28,.123,.408,steel)
    stock(-.35,y,3.197,19.28,.264,.04,white)
  }
  for(const x of [-6.91,-2.63,-1.02,3.41,7.51]){
    rod([x,5.27,3.09],[x,20.78,3.09],.063,x===-1.02?red:steel,40,9)
  }
  for(const x of [-8.61,-4.59,-1.52,1.72,6.51])for(const y of [7.4,11.44,15.47,19.44]){
    stock(x,y,2.988,.407,1.53,.145,steel)
    stock(x,y,2.923,.374,1.499,.066,[.447,.571,.493])
    for(const k of [-.089,.089])stock(x+k,y,2.903,.106,1.39,.041,[1.776,2.213,1.896])
    for(const a of [-.48,0,.48])stock(x,y+a,2.917,.394,.021,.116,steel)
  }
  // Keep the striped foot of B on the parking line, clear of the
  // pedestrian aisle even on the inside of a turn towards the cabins.
  for(const [x,letter] of [[-8.97,'D'],[-3.57,'C'],[-.423,'B'],[6.22,'A']]){
    for(const y of [6.18,16.56]){
      if(y<8&&Math.abs(x)<2)continue
      stock(x,y,0,.347,.351,3.24,white)
      stock(x,y,1.019,.367,.372,1.44,aqua)
      label(letter,x,y-.193,1.836,[0,-1,0],.296,cream,.298,{emissive:true})
      for(let j=0;j<5;j++)stock(x,y,.074+j*.187,.397,.407,.084,j%2?rubber:yellow)
    }
  }
  stock(-4.11,20.766,.019,11.72,.068,1.04,aqua)
  stock(6.946,20.766,.019,4.69,.068,1.04,aqua)
  label('2',-.39,20.774,2.04,[0,-1,0],1.29,green,1.68)
  stock(3.43,20.72,2.327,3.531,.141,.434,green)
  label('PASSENGERS',3.43,20.641,2.55,[0,-1,0],.228,[1.32,1.42,1.31],2.96,{emissive:true})
  for(const x of [2.236,4.625]){
    stock(x,20.76,.03,.146,.26,2.28,white)
    for(let j=0;j<5;j++)stock(x,20.615,.21+j*.281,.15,.033,.131,yellow)
  }
  for(let i=0;i<4;i++)stock(-1.56,7.62+i*2.58,.009,.118,1.07,.004,white)
  for(const k of [-1,1])g.skin([-1.56,15.97,.013],[-1.56+.316*k,15.51,.013],[-1.56+.219*k,15.51,.013],[-1.56,15.826,.013],white,20,[0,0,1])
}

// The transverse bulkhead carries the returns from the overhead mains.
// Keep the recesses shallow enough to leave the full cross-aisle clear.
function services(g){
  const {stock,rod,ring,disk,label,shadow}=g
  const enamel=[.435,.487,.401],oil=[.035,.112,.117],carbon=[.013,.018,.017]
  const iron=[.156,.184,.174],signal=[.724,.323,.012],blue=[.013,.078,.141]
  const face=[0,-1,0],up=[0,0,1]
  for(const x of [-9.48,-7.11,-4.75,-2.36,1.314,5.47,7.982]){
    stock(x,20.671,.054,.107,.216,3.257,enamel)
    stock(x,20.547,.067,.201,.041,3.221,enamel)
    stock(x,20.529,.01,.216,.043,1.042,oil)
    for(const z of [.138,1.352,2.911])stock(x,20.491,z,.236,.065,.067,iron,40)
  }
  for(const x of [-8.28,-6.008,-3.491,6.809]){
    // Louvred ventilation and service trunking under the deck beam.
    stock(x,20.663,1.903,1.258,.169,.619,iron)
    stock(x,20.557,1.94,1.181,.065,.536,carbon)
    for(let i=0;i<7;i++)stock(x,20.497,1.957+i*.071,1.163,.118,.023,enamel,40)
    for(const u of [-.547,0,.547])stock(x+u,20.42,1.941,.027,.039,.517,iron)
  }
  for(const x of [-2.895,8.589]){
    const a=20.378
    rod([x,a,.074],[x,a,3.19],.079,red)
    for(const z of [.146,.781,1.422,2.661])stock(x,a,z,.237,.241,.077,iron,40)
    rod([x,a,.721],[x,a-.238,.721],.061,red)
    ring(x,a-.251,.721,.176,.023,face,red,40,16)
    for(const s of [-1,1])rod([x-.111,a-.256,.721-.111*s],[x+.111,a-.256,.721+.111*s],.014,red)
    stock(x+.418,a+.037,1.117,.594,.391,.872,red)
    stock(x+.42,a-.169,1.146,.537,.053,.817,[.52,.042,.016])
    stock(x+.581,a-.223,1.454,.046,.054,.201,iron)
    stock(x+.414,a-.207,1.672,.283,.031,.18,cream)
    label('H 2',x+.414,a-.23,1.758,face,.096,red,.217)
    shadow(x+.21,a,.006,1.09,.451,.19)
  }
  // Protected switchboard mounted beside the doorway.
  stock(.927,20.643,1.061,.533,.254,.782,iron,40)
  stock(.928,20.493,1.087,.499,.077,.714,enamel)
  for(const j of [0,1,2]){
    const x=.792+.137*j
    disk(x,20.444,1.532,.042,face,carbon,20,10)
    disk(x,20.436,1.533,.027,face,j===0?[.434,1.091,.312]:red,40,10)
    rod([x,20.623,.129],[x,20.623,1.099],.023,iron)
    stock(x,20.439,1.653,.078,.038,.061,rubber)
  }
  stock(.893,20.421,1.276,.292,.041,.087,signal)
  label('HV',.892,20.397,1.318,face,.069,carbon,.237)
  for(const x of [-4.33,5.912]){
    stock(x,20.527,1.316,.614,.128,.462,blue)
    stock(x,20.452,1.382,.523,.015,.024,cream)
    label('P  2',x,20.445,1.578,face,.143,cream,.471)
  }
  for(const z of [2.91,3.069]){
    rod([-9.91,20.37,z],[9.219,20.37,z],.05,z>3?iron:enamel)
    for(let x=-8.94;x<9;x+=1.638)stock(x,20.383,z-.088,.053,.252,.175,iron)
  }
  // The aft end of each run is a bend, not an open cut pipe.
  for(const x of [-6.91,-2.63,-1.02,3.41,7.51]){
    const paint=x===-1.02?red:iron
    for(const y of [6.424,9.472,12.611,15.88,18.916]){
      rod([x,y-.041,3.09],[x,y+.041,3.09],.095,iron,40,8)
      stock(x,y,3.148,.051,.041,.403,iron)
    }
    rod([x,20.14,3.089],[x+.163,20.366,2.927],.068,paint,40)
  }
  // Low steel channels and tread marks are separate from the paint.
  for(const x of [-7.011,6.779])for(const y of [17.618,19.577]){
    stock(x,y,.005,1.788,.383,.017,iron,40)
    for(let i=0;i<17;i++)stock(x-.818+i*.102,y,.021,.047,.307,.007,carbon)
  }
  for(const y of [6.338,16.901])for(const x of [-3.57,-.423,6.22]){
    stock(x,y-.283,.017,.504,.558,.073,iron)
    for(const u of [-.173,.173])disk(x+u,y-.368,.099,.037,up,carbon,40,6)
    if(y>7)shadow(x,y-.315,0,.491,.496,.32,.71)
  }
  for(const s of [-1,1]){
    const x=3.43+1.273*s
    stock(x,20.39,.005,.384,.417,.093,iron,40)
    rod([x,20.38,.064],[x,20.38,.838],.112,signal)
    for(const z of [.172,.511])rod([x,20.38,z],[x,20.38,z+.127],.114,carbon)
    disk(x,20.38,.839,.113,up,iron,40,10)
  }
  // Painted warning on the approach and a shallow metal sill.
  stock(3.43,19.744,.007,2.247,.626,.008,[.074,.12,.099])
  label('KEEP   CLEAR',3.43,19.753,.019,up,.274,[.934,.54,.11],2.17)
  for(const x of [-5.13,7.141])stock(x,17.146,.008,3.617,.058,.006,signal)
  for(const x of [-8.391,-5.941,5.743,8.047]){
    for(let j=0;j<7;j++){
      const u=x-.94+j*.284
      g.skin([u,17.214,.016],[u+.073,17.214,.016],[u+.468,17.97,.016],
        [u+.395,17.97,.016],signal,20,up)
    }
  }
}
