// The studio kitchen is a standing set. Carry the domestic colours
// through the window returns and appliances, but leave the top open
// to the lighting grid. Everything beyond the window is on stage two.
const face=[0,-1,0],out=[1,0,0],side=[-1,0,0],up=[0,0,1]
const cream=[.749,.704,.546],teal=[.094,.208,.196],dark=[.038,.036,.027],
  oak=[.296,.167,.072],foil=[.389,.363,.301],terracotta=[.501,.106,.019],
  copper=[.627,.242,.067],ochre=[.612,.317,.072],duck=[.191,.296,.233]

function wallClock(g){
  const {disk,ring,rod}=g
  const x=4.858,h=2.641
  disk(x,35.382,h,.319,face,teal,951,32)
  ring(x,35.368,h,.331,.032,face,copper,975,32)
  disk(x,35.362,h,.281,face,cream,951,32)
  for(let i=0;i<12;i++){
    const a=2*Math.PI*i/12
    rod([x+.243*Math.sin(a),35.348,h+.243*Math.cos(a)],
        [x+(i%3?.215:.172)*Math.sin(a),35.348,h+(i%3?.215:.172)*Math.cos(a)],
        i%3?.008:.015,teal,20,5)
  }
  rod([x-.094,35.344,h+.111],[x+.024,35.344,h-.026],.016,dark,20,5)
  rod([x+.035,35.341,h-.015],[x-.192,35.341,h+.068],.011,dark,20,5)
  rod([x+.047,35.335,h+.023],[x-.142,35.335,h-.17],.006,terracotta,20,4)
  disk(x,35.326,h,.024,face,terracotta,20,8)
}

function crockery(g){
  const {stock,rod,ring,disk,label,lathe}=g
  // A pair of narrow plate racks, seen first from the missing wall.
  for(const z of [1.451,1.924]){
    stock(9.447,30.694,z,.391,2.074,.054,oak,971)
    for(const d of [-1,1]){
      const y=30.694+d*.913
      rod([9.34,y,z],[9.627,y,z-.237],.032,teal,40,4)
      rod([9.285,y,z],[9.285,y,z+.167],.017,foil,40,6)
    }
    rod([9.285,29.784,z+.169],[9.285,31.605,z+.169],.017,foil,40,6)
  }
  for(let i=0;i<5;i++){
    const y=29.984+i*.354
    const glaze=i%2?teal:terracotta
    disk(9.513,y,2.146,.169,side,cream,951,18)
    ring(9.499,y,2.146,.151,.012,side,glaze,951,18)
    ring(9.493,y,2.146,.116,.007,side,glaze,951,16)
    disk(9.491,y,2.146,.041,side,glaze,951,10)
  }
  for(let i=0;i<3;i++){
    const y=30.256+.406*i
    lathe(9.462,y,1.509,[[0,0],[.121,.013],[.126,.21],[.109,.261],[0,.267]],cream,951,14)
    lathe(9.462,y,1.758,[[.114,0],[.123,.041],[.049,.057],[.042,.089],[0,.096]],teal,951,14)
    label(['TEA','FLOUR','SUGAR'][i],9.333,y,1.657,side,.046,dark,.172)
  }
  // Old copper pans hung over a towel rail.
  for(const v of [33.172,34.41])rod([9.471,v,1.968],[9.62,v,1.968],.021,foil)
  rod([9.472,33.053,1.968],[9.472,34.48,1.968],.021,foil)
  for(let i=0;i<3;i++){
    const y=33.247+i*.451,h=1.48+i*.051,r=.17-i*.024
    rod([9.487,y,h],[9.487,y,1.983],.029,dark,20,6)
    rod([9.394,y,h],[9.537,y,h],r,copper,975,12)
    disk(9.389,y,h,r,side,copper,975,18)
    disk(9.383,y,h,r*.549,side,oak,975,16)
    ring(9.485,y,1.939,.05,.012,side,foil,40,10)
  }
  stock(9.597,27.977,1.373,.056,1.121,.757,teal)
  stock(9.554,27.977,1.427,.047,1.014,.643,oak,971)
  for(let i=0;i<4;i++){
    const y=27.625+i*.234,h=1.521+.061*(i%3)
    stock(9.513,y,h,.032,.222,.308,i%2?cream:[.611,.478,.302])
    for(let j=0;j<4;j++)stock(9.491,y,h+.058+.032*j,.012,.137,.007,teal)
    disk(9.484,y,h+.28,.02,side,terracotta,20,6)
  }
}

// A stepped timber reveal and steel casement, catches and stay arm.
// The thin glazing is drawn with the rest of the translucent trim.
export function kitchenGlass({skin}){
  for(const [a,b] of [[2.033,2.708],[2.756,4.161]]){
    for(const [z,Z] of [[.923,1.948],[1.999,2.353]]){
      skin([a,35.519,z],[b,35.519,z],[b,35.519,Z],[a,35.519,Z],teal,978,face)
    }
  }
}

function casement(g){
  const {stock,skin,rod,ring,disk,shadow}=g
  for(const z of [.922,1.944,2.012,2.327])stock(3.094,35.432,z,2.156,.062,.032,cream,951)
  for(const x of [2.052,2.68,2.782,4.137]){
    stock(x,35.436,.932,.032,.071,1.406,cream,951)
    for(const h of [1.141,1.779]){
      stock(x,35.394,h,.058,.032,.129,foil,40)
      disk(x,35.373,h+.033,.009,face,dark,20,7)
    }
  }
  stock(3.693,35.354,.907,.311,.074,.037,foil,40)
  rod([3.81,35.364,.944],[3.451,35.187,.944],.019,foil)
  for(const h of [1.31,1.512]){
    stock(2.728,35.418,h,.064,.071,.074,foil,40)
    rod([2.731,35.348,h],[2.821,35.301,h-.046],.024,foil)
  }
  for(const x of [1.893,4.327]){
    stock(x,35.383,.674,.079,.153,.201,teal)
    stock(x,35.321,2.437,.052,.485,.048,oak,40)
    rod([x,35.291,2.423],[x,35.056,2.532],.016,foil)
  }
  for(const x of [1.676,4.603])disk(x,35.036,2.543,.058,face,oak,40,12)
  for(const x of [2.329,2.587,3.869]){
    shadow(x,35.287,.911,.149,.158,.061,.55)
    ring(x,35.287,.931,.095,.017,up,terracotta,951,15)
  }
  // Scalloped net at the top leaves the wider pane unobstructed.
  for(let i=0;i<24;i++){
    const end=j=>[2.05+j*.087,35.169+.019*Math.cos(1.71*j),2.251+.078*Math.cos(.7854*j)]
    const a=end(i),b=end(i+1)
    skin(a,b,[b[0],b[1],2.401],[a[0],a[1],2.401],cream,974,face)
  }
}

function counter(g){
  const {stock,rod,lathe,disk,ring,shadow,label}=g
  // Spoon, napkin, jam, and buttered toast at different places.
  const xx=3.538,y=28.834
  for(const s of [-1,1]){
    const x=xx+s*.537
    stock(x+s*.021,y-.084,.853,.182,.153,.022,oak,971)
    stock(x+s*.021,y-.084,.876,.155,.132,.007,ochre)
    stock(x+s*.014,y-.091,.886,.08,.063,.01,s<0?cream:terracotta)
    const X=x-.202*s
    rod([X,y-.21,.817],[X+s*.024,y-.021,.822],.008,foil)
    disk(X+s*.024,y+.003,.821,.026,up,foil,40,9)
    stock(x,y+.221,.812,.181,.105,.006,cream)
  }
  lathe(xx-.152,y-.183,.803,[[.048,.0],[.056,.023],[.055,.141],[.044,.161],[.044,.169]],terracotta,951)
  lathe(xx-.152,y-.183,.957,[[.054,.0],[.051,.023],[0,.027]],cream,951)
  stock(xx-.152,y-.238,.838,.094,.013,.067,cream)
  label('JAM',xx-.152,y-.249,.874,face,.024,terracotta,.086)
  ring(xx-.152,y-.183,.816,.061,.012,up,oak,20,12)
  shadow(xx-.152,y-.183,.803,.106,.114,.041,.86)
  for(const s of [-1,1])rod([xx-.686,y+s*.314,.227],[xx+.686,y+s*.314,.227],.015,foil)
  // The wall by the director's opening: a tea towel on a brass hook
  // and a set of wooden pegs which still carry a spare apron.
  stock(1.186,34.428,1.891,.141,1.257,.137,oak,971)
  for(let i=0;i<5;i++){
    const u=33.952+.238*i
    rod([1.23,u,1.968],[1.381,u,1.997],.014,foil)
    disk(1.386,u,1.997,.034,out,foil,40,10)
  }
  for(const [u,z,w,c] of [[34.19,1.316,.289,cream],[34.666,.618,.482,duck]]){
    const edge=(j,t)=>[1.289+.041*Math.cos(.92*j)+.075*t,
      u+(j/18-.5)*w*(1.-.812*t),z+(2.-z)*t+.016*Math.sin(1.41*j)]
    for(let i=0;i<18;i++){
      const a=edge(i,0),b=edge(i+1,0),p=edge(i,1),q=edge(i+1,1)
      g.skin(a,b,q,p,i%5===1?teal:c,974)
    }
  }
  // Slim radiator below the sill, no heat source on the sound stage.
  stock(3.128,35.402,.192,1.728,.123,.548,duck)
  for(let j=0;j<18;j++)stock(2.346+.092*j,35.336,.193,.062,.123,.542,cream,951)
  for(const x of [2.251,3.994]){
    rod([x,35.322,.041],[x,35.322,.309],.022,foil)
    rod([x,35.322,.306],[x+(x<3?.129:-.108),35.322,.306],.021,foil)
  }
  shadow(3.128,35.361,.011,1.683,.169,.294,.512)
}

export function kitchenProps(g){
  wallClock(g)
  crockery(g)
  casement(g)
  counter(g)
  const {stock,shadow}=g
  for(const [x,a,b,d] of [[1.112,26.24,30.577,1],[1.112,33.329,35.461,1],[9.631,26.24,35.461,-1]]){
    const mid=(a+b)*.5
    shadow(x,mid,.011,.239,b-a,.284,.426)
    for(const z of [.154,1.114,3.121])stock(x+d*.036,mid,z,.052,b-a,.031,cream)
    stock(x,mid,.168,.049,b-a,.852,duck,976)
  }
  shadow(5.36,35.379,.011,8.48,.324,.38,.54)
  for(const x of [1.357,9.383])stock(x,30.846,.012,.06,8.794,.002,teal)
  for(const y of [26.479,35.117])stock(5.373,y,.012,8.023,.061,.002,teal)
  for(const x of [1.201,9.544])stock(x,26.298,.012,.127,.106,3.171,duck)
}

export const setFinish=`
  if(kind==269){
    vec2 p=vec2(wing.x*P.x,P.y-wing.y);
    // Warm vinyl under the three real pendant positions. Under a flat
    // and at the edge of the patch the camera sees the cooler wing.
    float falloff=exp(-.618*distance(p,vec2(6.38,28.17)))
                 +exp(-.691*distance(p,vec2(6.68,33.219)))
                 +exp(-.743*distance(p,vec2(2.67,31.443)));
    c*=vec3(.691,.596,.514)*(.622+.872*falloff+.093*finish.r);
    polished=.257+.286*finish.g;
  }
  if(kind==976){
    float x=wing.x*P.x,y=P.y-wing.y;
    float vertical=abs(n.x)>.7?y:x;
    float joint=fract(vertical*6.163)-.5;
    vec3 grain=tex(plaster,vec2(vertical*2.634,P.z*.122));
    c=vec3(.691+.447*grain.r+.179*grain.b-.364*line(joint,.037)+.116*line(joint-.047,.031));
    c*=.464+.536*smoothstep(.02,.61,P.z);
    highlight(reflect(-v,n),.193,.067);
  }
  if(kind==978){
    vec2 q=vec2(wing.x*P.x,P.z);
    vec3 r=reflect(-v,n);
    float side=sign(r.y);
    float lampDepth=4.114/max(.067,abs(r.y));
    vec2 projected=q+vec2(wing.x*r.x,r.z)*lampDepth;
    vec2 s=projected-vec2(2.67,2.737);
    float bulb=exp(-7.321*length(s));
    float cone=1.-smoothstep(.313,.369,abs(s.x)+.931*max(.0,s.y));
    bulb+=cone*(1.-smoothstep(.106,.151,abs(s.y-.068)))*.457;
    vec3 soil=tex(wear,q*vec2(.702,.583));
    vec3 drops=tex(patina,q*vec2(4.211,3.638));
    float edge=max(box.x,box.y);
    float dew=smoothstep(.293,.521,edge)*(.39+.53*soil.g+.24*drops.r);
    float rest=1.-smoothstep(.643,.951,soil.r+drops.b*.49);
    float streak=line(fract(q.x*24.4)-.5,.047)*smoothstep(.436,.71,soil.g);
    c=vec3(.881+.232*drops.g);
    irradiance=vec3(.046,.098,.127)+vec3(.232,.211,.144)*dew;
    irradiance+=vec3(1.467,.961,.413)*bulb*step(side,0.);
    spec+=vec3(.072,.093,.132)*(1.-rest+.686*streak);
    coverage=clamp(.082+.203*dew+.396*bulb+.093*streak+.359*pow(1.-facing,2.),.082,.844);
  }`


// From behind the kitchen the same window and sill are fastened to
// rough flats with hardboard gussets, wiring and sandbags at the feet.
export function flatBack(g){
  const {stock,rod,skin,shadow,label,disk}=g
  const rear=[0,1,0],iron=[.079,.084,.085],cloth=[.171,.174,.133]
  for(const x of [1.116,1.958,4.237,5.441,6.716,7.796,8.921,9.606]){
    for(const z of [.181,2.273,2.579,3.073]){
      stock(x,35.86,z-.044,.125,.043,.095,iron,40)
      disk(x,35.893,z,.023,rear,foil,40,7)
    }
    for(const z of [.128,3.094]){
      const a=x>9?-1:1,b=z<1?1:-1
      const pt=(u,v)=>[x+a*u,35.841,z+b*v]
      skin(pt(.016,0),pt(.422,.033),pt(.161,.244),pt(.018,.403),oak,971,rear)
    }
  }
  for(const x of [1.116,5.441,7.796,9.606]){
    stock(x,35.891,2.624,.194,.093,.231,iron,40)
    rod([x-.13,35.914,2.603],[x+.13,35.914,2.603],.037,foil,40,7)
    rod([x,35.781,1.314],[x,36.778,.924],.037,oak,971,4)
    for(const d of [-1,1]){
      const a=x+d*.182
      stock(a,37.18,.107,.041,.37,.242,cloth,974)
      rod([a,36.991,.348],[a,37.36,.348],.019,cloth,20,5)
      shadow(a,36.441,.012,.179,1.311,.121,.461)
    }
    rod([x-.214,37.169,.341],[x-.069,37.169,.396],.022,cloth,20,5)
    rod([x-.069,37.169,.396],[x+.142,37.169,.339],.022,cloth,20,5)
  }
  for(const x of [2.019,4.173])stock(x,35.691,.852,.061,.099,1.671,oak,971)
  stock(3.094,35.719,.842,2.129,.226,.069,oak,971)
  // The slack run clips to the bottom rail beneath the glazing.
  for(let i=0;i<32;i++){
    const cable=(j,k)=>[1.096+j*.265,35.91+.013*Math.sin(j),.527-.161*Math.abs(Math.sin(.393*j))+.039*k]
    for(const k of [0,1])rod(cable(i,k),cable(i+1,k),.017,k?iron:dark,20,5)
    if(i%8===0)stock(1.093+i*.265,35.811,.467,.062,.243,.16,foil,40)
  }
  for(const x of [1.592,4.755,6.934]){
    stock(x,35.711,.573,.326,.128,.26,iron)
    stock(x,35.803,.589,.291,.051,.23,foil,40)
    for(const d of [-1,1])disk(x+d*.076,35.839,.703,.046,rear,dark,20,8)
    stock(x,35.715,.822,.042,.098,1.476,iron)
  }
  for(let i=0;i<8;i++){
    const a=4.321+i*.171
    stock(a,35.812,2.919,.089,.073,.131,i%2?dark:ochre)
  }
  stock(3.37,35.692,2.772,1.371,.077,.326,cream)
  label('FLAT   4   /   KITCHEN',3.37,35.742,2.933,rear,.096,dark,1.222)
  for(const x of [1.621,4.879,7.516]){
    const x0=x-.207
    rod([x,35.77,3.208],[x0,36.236,3.428],.032,iron)
    stock(x0,36.247,3.394,.603,.238,.122,iron)
    stock(x0,36.247,3.377,.543,.206,.026,[1.784,1.036,.479],960)
  }
}
