const iron=[.068,.071,.074],dark=[.016,.021,.022],galvanised=[.311,.327,.294],
  oak=[.322,.194,.083],birch=[.503,.377,.215],red=[.477,.024,.009],
  paper=[.667,.609,.502],cream=[.43,.418,.364],duck=[.137,.253,.231],tape=[.794,.483,.033]
const face=[0,-1,0],out=[1,0,0]

// The stencil shares the number on the rotating draw board and the
// date on the next kitchen calendar. Keep the case in the doorway's
// sightline so the coincidence is visible before entering the dock.
function flight(g,c){
  const {stock,rod,disk,label,shadow}=g
  const x=1.444,y=59.128
  shadow(x,y,.002,2.573,1.58,.286,.942)
  stock(x,y,.071,2.356,1.465,1.507,oak,971)
  for(const s of [-1,1]){
    for(let i=0;i<11;i++){
      const u=x+(i-5)*.212
      stock(u,y+s*.741,.129,.207,.024,1.396,i%3?birch:[.411,.307,.183],971)
    }
    for(const z of [.082,1.431]){
      stock(x,y+s*.779,z,2.457,.093,.173,oak,971)
      stock(x+s*1.193,y,z,.144,1.516,.171,oak,971)
      for(let j=0;j<4;j++)disk(x-.992+j*.651,y+s*.834,z+.084,.022,face,iron,40,7)
    }
    for(const d of [-1,1]){
      stock(x+1.123*s,y+d*.721,.157,.128,.139,1.341,oak,971)
      stock(x+1.093*s,y+d*.446,.013,.19,.218,.153,iron)
    }
    const a=x+s*.872
    for(const d of [-1,1])stock(a,y+d*.848,.099,.071,.024,1.531,galvanised,40)
    stock(a,y,1.613,.071,1.707,.023,galvanised,40)
    stock(a,y-.876,1.197,.113,.054,.107,iron,40)
    stock(x+s*1.23,y,.726,.061,.419,.319,dark)
    rod([x+s*1.266,y-.173,.931],[x+s*1.266,y+.173,.931],.031,galvanised)
  }
  stock(x,58.239,.468,1.739,.065,.671,birch,971)
  for(const d of [-1,1])for(const s of [-1,1])disk(x+d*.793,58.196,.798+.267*s,.022,face,iron,40,7)
  label('SET   '+c.result,x,58.199,.862,face,.29,dark,1.487)
  label('STUDIO   4',x,58.199,.61,face,.074,dark,1.202)
  label('THIS  WAY  UP   ↑',x,58.357,1.288,face,.076,dark,1.42)
  label('FRAGILE',x+1.201,y,1.147,out,.147,dark,1.09)
}

// Canvas folded over a stack of flats. Use stations across the long
// axis to keep real folds and irregular hems in profile.
function dustSheet(g,x,y,w,d,h){
  const {skin,stock,shadow}=g
  shadow(x,y,0,w+.171,d+.184,.362,.781)
  stock(x,y,.069,w,d,h,iron)
  const station=(i,k)=>{
    const t=i/22,a=.041*Math.sin(i*1.93)+.036*Math.sin(i*.71)
    const drop=h*.087*Math.sin(.631*i)
    const cross=[[-.544*d+a,.191+drop],[-.534*d+.7*a,.653],
      [-.51*d+.46*a,h+.05],[-.467*d,h+.11],[-.139*d,h+.114],
      [.458*d,h+.119],[.539*d,h-.056],[.537*d,.282+drop]]
    const [v,z]=cross[k]
    return [x+w*(t-.5)*1.018,y+v,z+.43*a]
  }
  for(let i=0;i<22;i++)for(let j=0;j<7;j++){
    skin(station(i,j),station(i+1,j),station(i+1,j+1),station(i,j+1),
      [.119,.169,.197],974)
  }
  for(const a of [-1,1]){
    const u=x+a*.344*w
    stock(u,y-.599*d,.151,.057,.044,h-.024,iron)
    stock(u,y-.063,h+.143,.057,d*1.121,.044,iron)
  }
}

function shelves(g){
  const {stock,rod,lathe,shadow,label}=g
  const y=59.865
  for(const x of [-4.3,-2.588,-.849])for(const d of [-1,1])
    stock(x,y+d*.377,.006,.064,.071,3.019,galvanised,40)
  for(const z of [.178,1.053,1.927,2.876]){
    stock(-2.586,y,z,3.53,.843,.089,oak,971)
    stock(-2.586,y-.411,z,3.533,.079,.094,iron)
  }
  for(let i=0;i<4;i++){
    const x=-3.767+.786*i,h=i%2?.498:.63
    stock(x,y,.271,.692,.722,h,i===1?iron:birch,971)
    stock(x,y-.366,.344,.429,.026,.188,paper)
    label('TK  '+(2+i),x,y-.39,.441,face,.081,dark,.31)
    for(const z of [1.157,2.026]){
      if(i<2)stock(x,y,z,.631,.647,.416+i*.118,i?duck:dark,976)
      else lathe(x,y,z,[[.259,.0],[.263,.187],[.204,.198],[.207,.378],[.261,.394],[.26,.481],[0,.481]],i===2?duck:oak,951,10)
    }
  }
  rod([-4.179,y+.418,.101],[-.932,y+.418,2.961],.032,iron)
  shadow(-2.597,y,0,3.511,.898,.289,.925)
  // Wheeled flat rack with a glimpse of a scenic door, spare jambs
  // and a second canvas-wrapped prop behind them.
  stock(8.791,59.263,.074,2.82,1.36,.134,iron)
  for(let j=0;j<4;j++){
    const x=7.923+.458*j,y=58.771+.201*j
    stock(x,y,.211,1.252,.169,2.26,[duck,cream,red,oak][j],976)
    stock(x-.57,y-.1,.221,.1,.108,2.257,oak,971)
    stock(x+.57,y-.1,.221,.1,.108,2.257,oak,971)
    stock(x,y-.119,2.381,1.121,.062,.083,birch,971)
  }
  shadow(8.79,59.222,0,3.01,1.489,.489,.892)
  dustSheet(g,7.823,56.363,1.31,1.007,1.842)
  dustSheet(g,-1.371,57.741,1.514,1.114,1.164)
}

export function sceneDock(g,c){
  const {stock,rod,label}=g
  flight(g,c)
  shelves(g)
  for(const x of [-1.77,1.42,6.949]){
    const y=x>3?58.27:57.62
    for(const d of [-1,1])
      rod([x+d*.339,y,3.538],[x+d*.339,y,7.334],.016,iron)
    stock(x,y,3.431,1.171,.363,.133,iron)
    stock(x,y,3.389,1.104,.294,.046,[1.541,1.26,.811],960)
  }
  for(const x of [3.035,6.431]){
    stock(x,61.038,.017,.19,.337,2.868,duck)
    stock(x,60.951,.024,.236,.241,.414,iron)
    rod([x,60.748,.149],[x,60.748,.893],.057,tape,40)
    for(let i=0;i<3;i++)rod([x,60.748,.211+.233*i],[x,60.748,.319+.233*i],.059,dark,40)
  }
  stock(4.723,61.143,2.59,3.452,.187,.417,iron)
  stock(4.723,61.044,2.628,1.136,.064,.309,[.036,.324,.212])
  label('EXIT',4.723,60.987,2.792,face,.223,paper,.746,{emissive:true})
  for(const x of [3.228,6.234])stock(x,58.424,.003,.062,5.49,.004,tape)
}


export function servicePassage(g,exit){
  const {stock,rod,label,disk,shadow}=g
  // Skirting, wall guards and raceways turn around the clear exit.
  for(const [a,b,y] of [[-14.54,exit-1.21,68.193],[exit+1.21,13.16,68.193],
    [-14.54,3.257,61.409],[6.184,13.16,61.409]]){
    const x=(a+b)*.5
    stock(x,y,.014,b-a,.126,.184,iron)
    stock(x,y,.883,b-a,.106,.114,duck)
    stock(x,y,2.411,b-a,.166,.089,galvanised,40)
  }
  for(const x of [-10.37,-6.76,-3.15,.46,4.07,7.68,11.29]){
    for(const d of [-1,1]){
      stock(x+d*.598,64.397,2.519,.048,.348,.079,galvanised)
      stock(x+d*.671,66.094,2.473,.097,.717,.061,iron)
    }
    for(const d of [-.511,.511])rod([x+d,64.397,2.527],[x+d,64.397,2.726],.012,galvanised)
  }
  const names=['LIGHTING','WARDROBE','PROPS','REHEARSAL']
  for(let i=0;i<4;i++){
    const x=[-7.879,-.181,3.497,7.17][i]
    shadow(x,68.041,.001,2.332,.235,.388,.79)
    stock(x,67.904,2.021,1.719,.041,.221,iron)
    label(names[i],x,67.879,2.132,face,.125,paper,1.543,{emissive:true})
    stock(x,67.916,.013,2.161,.314,.014,galvanised)
    for(const s of [-1,1]){
      const u=x+s*.545
      stock(u,67.948,.098,1.016,.028,.357,galvanised,40)
      stock(x+s*.124,67.951,.754,.147,.038,.612,iron)
      stock(x+s*1.155,67.982,.011,.078,.167,2.291,galvanised,40)
      for(const z of [.91,1.261])rod([x+s*.131,67.957,z],[x+s*.131,67.886,z],.019,galvanised)
      for(let j=0;j<5;j++)rod([u-.227,67.886,1.527+.087*j],[u+.227,67.886,1.577+.087*j],.007,iron,40,4)
      for(const z of [.239,1.194,2.132])stock(u+s*.51,67.914,z,.037,.053,.138,galvanised)
    }
  }
  for(const x of [1.617,5.352,-9.491,-1.741]){
    stock(x,68.008,1.048,.443,.239,.727,iron)
    stock(x,67.869,1.078,.381,.066,.671,cream)
    stock(x,67.831,1.382,.306,.026,.162,tape)
    label('MAINS',x,67.808,1.459,face,.051,dark,.239)
    for(let i=0;i<3;i++)rod([x-.119+i*.107,68.091,1.757],[x-.119+i*.107,68.091,2.603],.023,galvanised,40,5)
    disk(x+.128,67.814,1.221,.034,face,red,20,7)
  }
  for(const d of [-1,1])stock(exit+d*1.224,68.091,0,.129,.19,2.31,duck)
  stock(exit,68.103,2.202,2.478,.209,.179,duck)
  stock(exit,68.031,2.318,.963,.138,.293,iron)
  label('EXIT',exit,67.951,2.461,face,.198,paper,.637,{emissive:true})
}
