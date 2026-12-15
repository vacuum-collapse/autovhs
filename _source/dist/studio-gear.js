const iron=[.015,.019,.027],trim=[.138,.156,.141],steel=[.38,.387,.376],wire=[.007,.009,.012]
const tan=[.419,.353,.236],red=[.721,.028,.011],white=[.692,.643,.51],amber=[.727,.412,.071]
const up=[0,0,1]

// A pedestal with a steerable three-wheel base. In the studio the
// operator passes behind a pair of viewfinders, then faces a lens on
// the far side of the kitchen. Use the same camera in each orientation.
function pedestal(g,x,y,no,side=0){
  const {stock,rod,lathe,disk,ring,shadow,label}=g
  const p=(u,v,z)=>side?[x+side*v,y-side*u,z]:[x+u,y+v,z]
  const b=(u,v,z,w,d,h,paint,m=20)=>{
    const [X,Y]=p(u,v,z)
    stock(X,Y,z,side?d:w,side?w:d,h,paint,m)
  }
  const r=(a,b,t,c,m=40,k=7)=>rod(p(...a),p(...b),t,c,m,k)
  shadow(x,y,0,1.05,1.12,.41)
  lathe(x,y,.113,[[.339,0],[.369,.16],[.208,.224],[.208,.529],[.127,.613],[.11,1.099]],trim,40,12)
  lathe(x,y,.231,[[.327,0],[.307,.09],[.227,.113]],iron,20,12)
  for(const a of [-1,0,1]){
    const u=.601*Math.sin(2.094*a),v=.601*Math.cos(2.094*a)
    r([0,0,.231],[u,v,.133],.087,iron,20)
    b(u,v,.037,.24,.221,.106,iron)
    for(const dir of [-1,1])r([u+dir*.069,v,.071],[u+dir*.11,v,.071],.071,trim,40,8)
  }
  ring(x,y,.823,.335,.043,up,iron,20,22)
  for(const t of [0,2.1,4.2])r([0,0,.801],[.32*Math.cos(t),.32*Math.sin(t),.821],.021,steel)
  b(0,0,1.154,.381,.46,.151,iron)
  b(0,0,1.292,.46,.772,.404,steel)
  b(0,-.071,1.329,.47,.621,.321,trim)
  b(0,-.409,1.361,.421,.084,.173,iron)
  // Wide rubber lens hood and recessed objective, with concentric
  // graphite rings and one green coating reflection.
  b(0,.558,1.224,.607,.453,.522,iron)
  const n=side?[side,0,0]:[0,1,0],back=n.map(t=>-t)
  for(const d of [-1,1]){
    b(d*.309,.566,1.229,.028,.48,.511,trim,40)
    b(d*.267,.803,1.237,.043,.041,.469,trim)
    b(d*.207,.326,1.177,.081,.088,.088,wire)
    b(0,.816,1.485+d*.231,.589,.044,.023,trim)
    b(d*.219,.823,1.69,.041,.017,.041,steel)
    r([d*.332,.384,1.432],[d*.366,.258,1.426],.037,wire,20,6)
  }
  b(0,.529,1.756,.527,.486,.072,trim)
  b(0,.572,1.825,.378,.321,.036,wire)
  b(0,.763,1.788,.316,.072,.118,wire)
  disk(...p(0,.791,1.485),.21,n,wire,20,24)
  for(const [d,z] of [[.204,.799],[.166,.81],[.136,.821]])ring(...p(0,z,1.485),d,.014,n,trim,40,20)
  disk(...p(0,.822,1.486),.124,n,[.006,.032,.031],963,20)
  disk(...p(-.036,.825,1.543),.026,n,[.213,.575,.431],40,10)
  b(0,-.289,1.696,.412,.487,.32,iron)
  b(0,-.537,1.747,.332,.021,.218,trim)
  b(0,-.551,1.764,.307,.009,.187,[.081,.167,.119],962)
  b(0,-.242,2.023,.161,.161,.093,red,no===3?964:965)
  b(0,.839,1.808,.247,.067,.083,red,no===3?964:965)
  for(const dir of [-1,1]){
    const normal=side?[0,-side*dir,0]:[dir,0,0]
    b(dir*.208,-.259,1.698,.018,.308,.32,tan)
    label(String(no),...p(dir*.221,-.252,1.862),normal,.192,iron,.173)
    for(let i=0;i<8;i++)b(dir*.24,.164-i*.044,1.409,.018,.023,.172,iron)
    r([dir*.196,-.094,1.269],[dir*.346,-.781,1.041],.022,trim)
    r([dir*.346,-.78,1.039],[dir*.387,-.993,1.016],.043,wire,20)
    b(dir*.384,-.961,1.063,.078,.117,.034,red)
    let old
    for(let j=0;j<=10;j++){
      const t=j/10,k=dir*(.143+.058*t+.119*Math.sin(3.142*t))
      const q=[k,-.431-.016*t-.245*Math.sin(2.37*t),1.389-.561*t-.351*Math.sin(3.14*t)]
      if(old)r(old,q,.014,wire,20,5)
      old=q
    }
  }
  for(const u of [-.133,-.064,.029,.094])b(u,-.457,1.424,.031,.013,.046,red)
  for(const z of [.762,.833,.991,1.123])ring(x,y,z,.152,.051,up,steel,40,16)
  for(const u of [-.127,.106]){
    r([u,-.379,1.694],[u,-.447,1.725],.018,steel)
    b(u,-.532,1.713,.033,.016,.027,amber)
  }
  if(side)label(String(no),...p(-.197,.842,1.359),n,.088,white,.083,{emissive:true})
}

function cable(g,x,y,X,Y,bend){
  let a
  for(let i=0;i<=19;i++){
    const u=i/19,v=1-u,d=4*u*v*bend
    const b=[x*v+X*u+d,y*v+Y*u+.217*Math.sin(7.43*u),.023]
    if(a)g.rod(a,b,.021,wire,20,5)
    a=b
  }
}

function flatCase(g,x,y,w,d,h,code){
  const {stock,shadow,label}=g
  shadow(x,y,.004,w,d,.18)
  stock(x,y,.089,w,d,h,iron)
  for(const z of [.104,.061+h,h-.156])stock(x,y,z,w+.023,d+.016,.041,trim,40)
  for(const v of [-1,1])for(const u of [-1,1]){
    stock(x+u*(w*.5-.071),y+v*(d*.5-.106),.013,.11,.149,.106,wire)
    stock(x+u*w*.5,y+v*d*.5,.12,.038,.038,h-.044,trim,40)
  }
  for(const d1 of [-.316,.316])stock(x+d1*w,y-d*.5-.023,.123+h*.57,.087,.033,.116,steel,40)
  if(code)label(code,x,y-d*.5-.016,.213+h*.34,[0,-1,0],.124,white,w*.463)
}

// The barn doors are real flagged shutters, so a nearby light vanishes
// when the operator steps out of the acceptance angle.
function fresnel(g,x,y,z,s,color){
  const {stock,rod,disk}=g
  stock(x,y,z,.509,.576,.478,iron)
  stock(x,y,z+.481,.124,.114,.217,trim)
  rod([x,y,z+.59],[x,y,7.043],.031,trim,20,5)
  for(const d of [-1,1])stock(x+.266*d,y,z+.147,.038,.136,.463,trim)
  const n=[0,s*.735,-.678]
  rod([x,y+.209*s,z+.12],[x,y+.424*s,z-.073],.244,iron,20,9)
  disk(x,y+.439*s,z-.09,.21,n,color,960,12)
  for(const d of [-1,1]){
    stock(x+.248*d,y+.449*s,z-.284,.039,.368,.439,iron)
    for(let i=0;i<3;i++)stock(x+d*.269,y-.151+i*.113,z+.012,.033,.038,.177,wire)
  }
}
function grid(g,a,b){
  const {stock,rod}=g
  for(let i=0;i<6;i++)stock(-12.426+i*4.77,(a+b)*.5,7.087,.13,b-a,.221,trim)
  for(let y=a+1.6;y<b;y+=4.138){
    for(const z of [6.91,7.31])stock(-.7,y,z,27.7,.11,.076,trim)
    for(let j=0;j<21;j++){
      const x=-14.3+j*1.306
      rod([x,y,6.939],[x+.661,y,7.339],.033,trim,40,4)
      rod([x+.661,y,7.339],[x+1.306,y,6.939],.033,trim,40,4)
    }
  }
}
function curtain(g,x,y,X,Y,h,color){
  const dist=Math.hypot(X-x,Y-y),n=Math.ceil(dist*6.99)
  const u=(X-x)/dist,v=(Y-y)/dist
  for(let j=0;j<=n;j++){
    const t=j/n,r=.11*Math.sin(t*dist*11.06)
    const p=g.p([x+(X-x)*t-v*r,y+(Y-y)*t+u*r,.033])
    const normal=g.p([v+.461*u*Math.cos(t*dist*11.06),-u+.461*v*Math.cos(t*dist*11.06),0])
    const k=g.vertex(p,normal,952,t,0,color)
    g.vertex([p[0],p[1],h],normal,952,t,1,color)
    if(j)g.quad(k-2,k-1,k,k+1)
  }
}

export function buildGallery(g,c){
  const {stock,label,rod}=g
  grid(g,5.25,23.587);grid(g,23.77,61.217)
  for(const x of [-10.2,-6.32,-2.62,1.06,5.17,8.94]){
    fresnel(g,x,10.43,5.672,1,[.271,.391,.659])
    fresnel(g,x+.86,14.22,5.876,1,x>0?[1.23,.154,.344]:[.228,.421,1.43])
    fresnel(g,x,22.386,6.032,-1,[1.22,.759,.47])
  }
  for(const y of [26.54,34.8,43.761,49.94]){
    for(const x of [-6.91,-2.26,2.24,8.116])fresnel(g,x,y,5.347,y<36?1:-1,[.241,.37,.584])
  }
  for(const x of [-13.46,12.99]){
    curtain(g,x,5.46,x,23.57,7.19,[.051,.023,.078])
    curtain(g,x,23.87,x,60.897,7.19,[.022,.026,.041])
  }
  curtain(g,-14.5,23.38,4.86,23.38,6.873,[.081,.012,.024])
  curtain(g,9.757,23.38,13.16,23.38,6.873,[.081,.012,.024])
  curtain(g,-14.5,24.087,4.86,24.087,6.873,[.031,.028,.031])
  curtain(g,-14.5,60.831,3.126,60.831,6.873,[.033,.037,.058])
  curtain(g,6.328,60.831,13.071,60.831,6.873,[.033,.037,.058])
  pedestal(g,-5.293,8.841,1)
  pedestal(g,-.512,9.861,2)
  pedestal(g,5.726,9.021,5)
  for(let j=0;j<2;j++){
    const o=j*.12
    cable(g,-5.293+o,8.67,-12.331,6.38+o,.831)
    cable(g,-.512+o,9.861,9.146,6.78+o,.516)
  }
  for(const x of [-10.823,2.214]){
    for(let i=0;i<4;i++){
      const y=6.273+i*.79,z=.181*(3-i)
      stock(x,y,0,3.23,.783,z+.143,trim)
      for(let j=0;j<6;j++){
        const X=x+(j-2.5)*.527
        stock(X,y,z+.142,.084,.092,.341,trim)
        stock(X,y,z+.462,.496,.417,.093,j%2?velvet:cherry)
        stock(X,y-.207,z+.511,.492,.086,.457,velvet)
      }
    }
  }
  // The prompt box is high enough to be glimpsed above camera two.
  stock(3.471,11.94,3.758,2.944,.281,.686,wire)
  stock(3.471,11.795,3.83,2.737,.024,.52,[.331,.044,.017],966)
  label('APPLAUSE',3.471,11.769,4.091,[0,-1,0],.361,white,2.621,{emissive:true})
  for(const x of [2.351,4.591])rod([x,11.93,4.43],[x,11.93,7.4],.021,wire)
}

const velvet=[.092,.018,.061],cherry=[.283,.026,.054]
export function studioGear(g,c){
  const {stock,label,rod}=g
  wings(g)
  pedestal(g,-5.665,33.47,3,1)
  pedestal(g,-5.433,29.683,4,1)
  pedestal(g,-3.39,43.58,6,1)
  for(const y of [29.683,33.47,43.58])for(const o of [0,.163])
    cable(g,y>40?-3.41:-5.5,y+o,-11,28.137+o,.923)
  flatCase(g,-6.89,36.03,1.776,1.057,.872,'VT   03')
  flatCase(g,-4.78,48.73,2.431,.934,1.041,'SOUND')
  flatCase(g,8.779,56.712,1.765,.913,.914,'UNIT  4')
  flatCase(g,10.81,56.713,1.956,.917,.913)
  flatCase(g,-3.338,57.319,1.362,.96,.797,'VISION')
  flatCase(g,-2.53,54.86,2.18,1.287,1.413,'STAND  BY')
  // Hanging boom pole and directional microphone above the missing wall.
  rod([-5.27,29.32,2.706],[4.13,30.763,4.26],.039,trim)
  rod([1.033,30.288,3.703],[1.033,30.288,7.331],.014,wire)
  rod([4.08,30.763,4.13],[4.041,31.152,3.709],.097,iron,20,10)
  stock(-5.257,29.343,.052,.11,.114,2.718,steel)
  for(let j=0;j<3;j++){
    const a=2.0944*j
    rod([-5.257,29.343,.649],[-5.257+.698*Math.cos(a),29.343+.698*Math.sin(a),.024],.034,trim)
  }
}

// In the wings the camera control units are on a wheeled rack behind
// the two pedestals. Keep the red tally lamps on the actual cameras.
function controlRack(g){
  const {stock,rod,skin,shadow,label,disk,ring}=g
  const x=-7.65,y=31.803,front=[1,0,0]
  shadow(x,y,0,1.116,2.211,.457,.923)
  stock(x,y,.177,.779,1.891,1.834,iron)
  for(const s of [-1,1]){
    for(const d of [-1,1]){
      const a=x+s*.342,b=y+d*.939
      rod([a,b,.118],[a,b,2.074],.031,steel,40,6)
      rod([a-.078,b,.091],[a+.08,b,.091],.089,wire,20,10)
    }
  }
  for(const z of [.163,.792,1.084,1.999])stock(x,y,z,.894,1.94,.054,trim,40)
  for(const v of [-1,1]){
    const Y=y+v*.461
    stock(x+.277,Y,1.148,.429,.902,.722,wire)
    stock(x+.466,Y,1.253,.079,.863,.614,trim)
    stock(x+.511,Y,1.277,.037,.812,.569,iron)
    skin([x+.539,Y-.364,1.31],[x+.539,Y+.364,1.31],[x+.539,Y+.364,1.822],
      [x+.539,Y-.364,1.822],[.208,.327,.278],v>0?962:969,front)
    label(v===1?'PREVIEW':'BARS',x+.399,Y,1.942,front,.058,white,.49,{emissive:true})
    stock(x+.382,Y,.961,.121,.843,.086,steel,40)
    for(let i=0;i<5;i++){
      const u=Y-.328+i*.152
      for(const h of [.321,.497,.684]){
        disk(x+.42,u,h,.057,front,trim,40,9)
        disk(x+.433,u,h,.039,front,wire,20,9)
      }
      stock(x+.497,u,1.183,.022,.077,.034,i===2?[.109,.974,.248]:trim)
      stock(x+.462,u,.971,.037,.062,.047,iron)
    }
  }
  for(const d of [-1,1]){
    stock(x+.231,y+d*.631,2.059,.137,.261,.183,iron)
    rod([x+.176,y+d*.627,2.239],[x+.176,y+d*.734,2.573],.012,wire,20,5)
  }
  for(let i=0;i<3;i++){
    stock(x+.367,y,2.052+.047*i,.239,.579,.045,i===1?amber:iron)
  }
  rod([-7.476,31.864,2.09],[-7.476,31.864,2.603],.021,trim)
  rod([-7.476,31.864,2.603],[-6.962,31.864,2.603],.021,trim)
  stock(-6.962,31.864,2.501,.211,.961,.112,iron)
  stock(-6.962,31.864,2.482,.182,.894,.024,[1.779,1.544,.992],960)
  // Coil beside the truck, with two cables trailing to the cameras.
  for(let i=0;i<5;i++)ring(-6.483,32.617,.024+.021*i,.344+.018*(i%2),.043,up,wire,20,18)
  cable(g,-5.665,33.47,-7.277,32.265,.23)
  cable(g,-5.433,29.683,-7.538,31.476,.33)
}

// Folded flags and practical stands. Small patches of cloth tape mark
// the lens axis and the tripod feet for each shot on the same floor.
function wings(g){
  const {rod,stock,shadow,disk,label}=g
  for(const [x,y,z,sign] of [[-7.72,35.114,3.271,1],[-7.93,28.145,3.51,1],[11.68,25.79,3.107,-1],
    [5.719,9.413,3.73,-1],[-7.496,13.119,3.671,1],[-1.521,25.644,2.446,1]]){
    shadow(x,y,.002,.691,.689,.271,.581)
    rod([x,y,.032],[x,y,z+.167],.033,trim)
    for(let i=0;i<3;i++){
      const a=2.0944*i,u=x+Math.sin(a)*.577,v=y+Math.cos(a)*.577
      rod([x,y,.481],[u,v,.037],.027,trim)
      stock(u,v,.014,.119,.1,.041,wire)
    }
    for(const h of [1.124,2.112])stock(x,y,h,.122,.114,.104,iron)
    stock(x,y,z-.338,.514,.711,.686,wire)
    for(const d of [-1,1]){
      stock(x+sign*.358,y+d*.402,z-.407,.447,.072,.817,iron)
      stock(x+sign*.358,y,z+d*.362,.472,.717,.038,iron)
    }
    disk(x+sign*.285,y,z,.301,[sign,0,0],trim,40,16)
    disk(x+sign*.295,y,z,.239,[sign,0,0],y<30?[1.167,.879,.421]:[1.13,1.467,1.699],960,18)
  }
  // Weighted sound baffles and cases at the edge of the curtain.
  for(const [x,y] of [[-10.43,29.79],[-9.17,34.48],[10.732,29.28]]){
    stock(x,y,.133,.137,2.087,2.462,iron)
    stock(x+.066,y,.224,.046,1.941,2.284,[.054,.049,.043],952)
    for(const d of [-1,1]){
      stock(x,y+d*1.059,.048,.077,.078,2.591,trim)
      stock(x,y+d*1.059,.017,1.041,.175,.057,wire)
    }
  }
  flatCase(g,3.584,22.516,1.77,.972,.798,'GRIP')
  flatCase(g,10.692,25.352,1.278,.929,.684,'GELS')
  flatCase(g,-9.736,33.141,1.412,.947,.951,'SOUND')
  for(const [x,y,no] of [[-2.854,14.387,1],[1.83,14.217,2],[8.729,18.693,4],[-3.924,33.419,3],
    [-4.03,29.721,4],[-2.471,43.214,6]]){
    const c=no%2?amber:[.406,.493,.562]
    for(const d of [-1,1]){
      stock(x+d*.297,y,.013,.033,.23,.002,c)
      stock(x+d*.207,y-.097,.014,.179,.033,.002,c)
    }
    label(String(no),x,y,.015,up,.139,c,.183)
  }
  controlRack(g)
}
