// A row of parked estates and short saloons, drawn in section from
// bumper to bumper. Glass meets the rubber seals on the rake of the
// windscreen. The one live wiper uses that same plane in the shader.
const rubber=[.012,.013,.012],glass=[.025,.044,.049],rim=[.213,.234,.22],
      cream=[.592,.579,.468],amber=[.54,.169,.018],red=[.318,.012,.006]
const paints=[[.082,.222,.242],[.361,.027,.02],[.544,.481,.376],[.056,.096,.137],
  [.313,.357,.288],[.148,.134,.103],[.252,.249,.287],[.459,.236,.062]]

function motor(g,x,y,paint,estate,live,detail){
  const {skin,stock,block,rod,disk,factor}=g
  const p=(u,v,h)=>[x+u,y+v,h]
  const box=(u,v,h,w,d,a,c,m=20)=>stock(x+u,y+v,h,w,d,a,c,m)
  const rail=(a,b,r,c,m=40,k=7)=>rod(p(...a),p(...b),r,c,m,k)
  const tail=estate?1.616:.964,post=estate?1.827:1.524,h=estate?1.486:1.402
  const panels=[[-2.09,.779,.623],[-1.913,.842,.759],[-1.084,.841,.912],
    [-.416,.723,h],[tail,.724,h+.008],[post,.826,.918],[2.075,.816,.834]]
  const metal=factor(paint,.89)
  for(let i=1;i<panels.length;i++){
    const [a,w,z]=panels[i-1],[b,W,Z]=panels[i]
    const pane=i===3||i===5
    skin(p(-w,a,z),p(w,a,z),p(W,b,Z),p(-W,b,Z),pane?glass:paint,pane?933:932)
    if(i===3||i===5||i===4)for(const d of [-1,1]){
      const u=i===3?-1.07:a,v=i===5?1.831:b
      const L=i===3?.843:w,R=i===5?.829:W
      skin(p(d*L,u,.887),p(d*R,v,.891),p(d*W,b,Z),p(d*w,a,z),
        glass,933,[d,0,.19])
      rail([d*w,a,z],[d*W,b,Z],.027,paint,932)
    }
  }
  box(0,.025,.296,1.645,4.088,.416,metal,932)
  box(0,.194,.646,1.657,2.627,.232,paint,932)
  for(const s of [-1,1]){
    for(const i of [1,2,6]){
      const [a,w,z]=panels[i-1],[b,W,Z]=panels[i]
      skin(p(s*w,a,z),p(s*W,b,Z),p(s*.816,b,.634),p(s*.816,a,.634),
        paint,932,[s,0,.063])
    }
    for(const v of [-.786,.417,1.241])
      box(s*.834,v,.383,.017,.008,.477,rubber)
  }
  box(0,-2.083,.371,1.602,.106,.27,rubber)
  box(0,2.053,.294,1.641,.092,.524,metal,932)
  for(const s of [-1,1]){
    box(0,2.112*s,.268,1.748,.159,.178,rubber)
    box(0,2.195*s,.389,1.566,.013,.023,rim)
    box(s*.599,-2.143,.473,.387,.043,.144,cream,live?935:40)
    box(s*.792,-2.134,.476,.084,.058,.143,amber)
    box(s*.596,2.107,.523,.416,.043,.191,red)
    box(s*.676,2.132,.566,.209,.017,.052,amber)
    box(s*.829,.04,.56,.031,3.764,.078,rubber)
    box(s*.839,.234,.881,.024,3.42,.041,metal)
    rail([s*.84,.372,.891],[s*.724,.33,h],.037,rubber)
    if(estate)rail([s*.84,1.15,.894],[s*.723,1.163,h],.032,rubber)
    if(detail){
      for(const v of [.185,1.038])box(s*.84,v,.788,.023,.153,.045,rubber)
      box(s*.911,-.757,.881,.205,.152,.108,rubber)
      box(s*.923,-.673,.897,.143,.018,.074,rim,933)
      if(estate){
        rail([s*.594,-.28,h+.077],[s*.594,1.442,h+.077],.022,rubber)
        for(const v of [-.28,.6,1.442])box(s*.594,v,h,.059,.11,.08,rubber)
      }
    }
    for(const v of [-1.352,1.302]){
      const a=s*.951,normal=[s,0,0]
      rail([s*.707,v,.322],[a,v,.322],.323,rubber,20,14)
      disk(x+a,y+v,.322,.32,normal,rubber,20,14)
      disk(x+s*.958,y+v,.322,.219,normal,rim,40,12)
      if(detail){
        disk(x+s*.962,y+v,.322,.117,normal,cream,40,10)
        for(let i=0;i<8;i++){
          const q=i*Math.PI*.25
          disk(x+s*.964,y+v+.162*Math.sin(q),.322+.162*Math.cos(q),.036,normal,rubber,20,6)
        }
      }
    }
  }
  for(const s of [-1,1])box(0,s*2.206,.296,.449,.018,.101,s<0?cream:amber)
  for(let i=0;i<4;i++)box(0,-2.146,.46+.043*i,.687,.021,.011,rim)
  if(detail){
    for(const u of [-.293,.421]){
      const m=live?934:20
      rail([u,-1.099,.897],[u-.285,-1.019,.961],.011,rubber,m)
      rail([u-.517,-1.021,.966],[u-.037,-1.021,.966],.016,rubber,m)
    }
    const a=1.808
    for(const s of [-1,1])rail([s*.7,-1.278,.14],[s*1.181,-a,.019],.015,[.592,.331,.042])
  }
  // Diffuse tyre and undercarriage contact.
  g.shadow(x,y,.002,2.01,4.192,.39,.883)
}

export function buildVehicleDeck(g,room){
  const {stock,rod,label,panel}=g
  const white=[.554,.524,.445],green=[.055,.15,.143],yellow=[.79,.432,.054]
  const steel=[.16,.19,.174],aqua=[.121,.285,.232]
  const {variant}=room.custom
  panel([-10,5.1,0],[19.3,0,0],[0,15.9,0],[0,0,1],[.176,.252,.225],930,.48)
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
    motor(g,x,y,live?paints[1]:paints[(++n*3+variant)%paints.length],
      !live&&n%3!==0,live,Math.abs(x+1.5)<3.89)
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
    stock(x,y,2.925,.351,1.47,.064,[2.16,2.55,2.28])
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
