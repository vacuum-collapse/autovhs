// The glazing is centred in the actual reveal. A line of curtain track
// runs behind the bulkhead, and the same two-tone vinyl is used on the
// backs of the restaurant seats and below the windows.
const up=[0,0,1],toward=[0,-1,0],out=[1,0,0],inside=[-1,0,0]
const hide=[.084,.053,.024],wood=[.387,.171,.044],oak=[.469,.294,.13],
  steel=[.141,.186,.19],steelEdge=[.424,.424,.389],teal=[.026,.111,.113],
  ivory=[.679,.61,.452],linen=[.418,.326,.187],seal=[.012,.019,.018],
  paper=[.817,.779,.638],brass=[.517,.261,.079]

export function cabinTrim(g){
  const {rod,stock,skin,disk,shadow,label}=g
  // Inset perimeter channels, door returns and armoured rail brackets.
  stock(2.162,26.563,2.328,.149,11.284,.152,wood,949)
  stock(4.654,26.563,2.331,.264,11.286,.147,wood,949)
  for(const x of [2.431,4.369])
    rod([x,21.028,2.465],[x,32.179,2.465],.023,brass)
  for(let i=0;i<5;i++){
    const y=22.15+2.235*i
    stock(3.355,y,2.307,.991,.011,.014,steel,40)
    for(const d of [-1,1]){
      stock(2.179,y+.554*d,.069,.073,.043,2.161,wood,949)
      stock(2.187,y+.466*d,.044,.024,.021,2.083,seal)
      stock(2.166,y+.368*d,.449,.014,.025,1.528,steel,40)
      stock(4.695,y+.947*d,.771,.063,.071,1.312,wood,949)
      stock(4.711,y+.898*d,.857,.052,.049,1.253,seal)
    }
    for(const z of [.459,1.979])stock(2.178,y,z,.022,.751,.027,steel,40)
    for(const z of [.331,1.732])
      rod([2.192,y+.471,z],[2.192,y+.471,z+.126],.021,brass)
    stock(2.185,y,.061,.041,.901,.051,brass,40)
    shadow(2.196,y,.0,.161,1.161,.179,.78)
    stock(2.181,y+.716,.069,.076,.544,.298,wood,949)
    stock(2.151,y+.719,.382,.079,.539,.027,wood,949)
    for(let i=0;i<5;i++)stock(2.184,y+.716,.093+i*.047,.083,.466,.013,seal)
    disk(2.221,y,1.289,.039,out,brass,40,9)
    disk(2.224,y,1.289,.022,out,seal,20,9)
    for(const u of [-.559,.424])
      rod([4.681,y+u,.851],[4.794,y+u,.783],.021,brass,40,6)
    // Double gasket, narrow header and an uninterrupted view of the sea.
    for(const z of [.853,2.058])stock(4.782,y,z,.113,2.071,.041,seal)
    stock(4.71,y,2.074,.146,2.08,.145,wood,949)
    skin([4.783,y-1.024,.822],[4.783,y+1.024,.822],[4.783,y+1.024,2.106],
      [4.783,y-1.024,2.106],[.029,.048,.057],939,inside)
    stock(4.721,y,.219,.154,2.079,.371,[.222,.152,.083],949)
    for(const z of [.096,.177,.594])stock(4.667,y,z,.052,2.14,.022,brass,40)
    stock(4.684,y-.914,1.396,.061,.193,.199,metalLatch,40)
    if(i===2){
      stock(2.206,y+.765,.929,.067,.41,.534,teal)
      stock(2.247,y+.764,.963,.031,.376,.468,ivory)
      label('DECK   2',2.271,y+.764,1.365,out,.056,teal,.318)
      for(let j=0;j<7;j++)stock(2.276,y+.755,1.039+j*.034,.016,.271-.032*(j%3),.011,steel)
    }
  }
  stock(3.452,32.159,2.295,2.671,.08,.19,brass,40)
  stock(3.452,32.1,2.313,2.617,.071,.149,ivory)
  // Narrow left and right soffit vents.
  for(let i=0;i<5;i++){
    const y=21.794+2.235*i
    for(let j=0;j<4;j++)stock(3.382,y-.839+j*.062,2.477,.714,.028,.013,steel)
  }
}
const metalLatch=[.229,.171,.081]

function paperSet(g,x,y,wanted){
  const {skin,stock,shadow,label}=g
  const p=(a,b,h)=>[x+a*.979-b*.205,y+b*.979+a*.205,h]
  shadow(x,y,.816,.372,.236,.043,.68)
  skin(p(-.164,-.121,.82),p(.164,-.121,.82),p(.164,.121,.821),p(-.164,.121,.82),paper)
  skin(p(-.164,.071,.822),p(.164,.071,.822),p(.164,.116,.823),p(-.164,.116,.822),teal)
  for(let j=0;j<8;j++){
    const b=-.091+j*.017
    const a=j===3?.04:.096
    skin(p(-.146,b,.822),p(a,b,.822),p(a,b+.004,.822),p(-.146,b+.004,.822),steel)
  }
  if(wanted){
    label('NORTH PIER',x-.016,y+.093,.825,up,.021,ivory,.172,{up:[-.205,.979,0]})
    skin(p(.04,-.118,.823),p(.171,-.118,.823),p(.169,.117,.866),p(.143,.113,.84),linen)
    stock(x+.131,y+.019,.823,.029,.047,.016,teal)
  }
}

function place(g,x,y,type){
  const {lathe,shadow,rod,block,stock,disk}=g
  const z=.815
  shadow(x,y,z,.239,.226,.06,.85)
  lathe(x,y,z,[[.104,.0],[.143,.021],[.144,.032],[.139,.035],[.107,.018],[.071,.014],[.0,.014]],ivory,20,22)
  g.ring(x,y,.847,.138,.006,up,teal,20,23)
  if(type){
    disk(x,y,.831,.071,up,[.161,.048,.013],20,16)
    for(let i=0;i<11;i++){
      const a=i*4.549,l=.029+.078*(i%4)/3
      block(x+l*Math.cos(a),y+l*Math.sin(a),z+.017,.019,.014,.009,wood)
    }
    block(x+.079,y-.041,z+.024,.037,.046,.026,brass)
    stock(x+.079,y-.041,z+.051,.039,.048,.003,paper)
  }
  const X=x-.171
  rod([X-.043,y-.103,z+.007],[X+.031,y+.047,z+.017],.009,steelEdge)
  disk(X+.038,y+.053,z+.017,.024,up,steel,40,11)
  const X2=x+.169
  rod([X2,y-.119,z+.007],[X2,y+.024,z+.014],.011,hide)
  stock(X2,y+.067,z+.011,.024,.082,.006,steelEdge,40)
}

export function restaurant(g,c){
  const {stock,skin,rod,shadow,lathe,label,block}=g
  for(let i=0;i<10;i++){
    const y=32.484+i*1.584
    const a=y+.055,b=Math.min(48.231,y+1.53)
    if(b<=a)continue
    skin([6.901,a,.794],[6.901,b,.794],[6.901,b,2.416],[6.901,a,2.416],[.017,.041,.057],939,inside)
    for(const z of [.807,2.314])stock(6.802,y+.791,z,.092,1.584,.053,seal)
    stock(6.778,y,.799,.109,.063,1.551,wood,949)
    if(i%2===0){
      const drop=1.203+(i%3)*.164
      for(let j=0;j<10;j++){
        const point=(k,z)=>[6.604+.061*Math.cos(k*1.637),y-.147+.032*k+.041*Math.cos(z*2.347+k*.294),z]
        const height=2.283+Math.cos(j*2.396)*.021
        skin(point(j,height-drop),point(j+1,height-drop),point(j+1,2.448),point(j,2.448),
          j%4===0?[.284,.132,.066]:linen,949)
      }
      stock(6.528,y,1.321,.061,.353,.083,brass,40)
    }
  }
  for(const x of [-5.996,-3.101,.062,3.239,6.369]){
    stock(x,40.421,2.892,.072,15.92,.048,steel)
    for(const y of [35.983,39.12,42.373,45.339]){
      stock(x+.32,y,2.899,.469,.476,.031,teal)
      for(let j=0;j<6;j++)stock(x+.32,y-.201+j*.079,2.886,.459,.021,.022,steelEdge)
    }
  }
  for(const y of [34.39,37.46,40.5,43.53,46.53]){
    lathe(4.9,y,2.842,[[.047,.008],[.138,.061],[.153,.092]],hide,40,11)
    lathe(4.9,y,1.803,[[.0,.007],[.069,.037],[.077,.102],[.067,.159]],[1.84,1.34,.672],20,12)
    g.ring(4.9,y,1.957,.343,.023,up,brass,40,25)
  }
  // Seam piping and beech rails break up the large vinyl surfaces.
  for(const [x,y,w] of [[4.83,37.46,3.54],[4.83,40.5,3.54],[4.83,43.53,3.54],[-.81,37.46,1.604],[-.81,43.53,1.604]]){
    const l=x-w*.5,r=x+w*.5
    stock(x,y,.686,w-.051,.783,.064,hide)
    stock(x,y,.761,w+.012,.867,.027,brass,40)
    for(const side of [-1,1]){
      const v=y+side*.912
      for(const h of [.506,.95])rod([l+.039,v+side*.171,h],[r-.039,v+side*.171,h],.013,teal)
      rod([l+.063,v-.251*side,.49],[r-.063,v-.251*side,.49],.013,teal)
      for(const a of [l+.018,r-.018]){
        stock(a,v+side*.286,.131,.037,.101,.879,wood,949)
        stock(a,v,.287,.037,.549,.062,wood,949)
        stock(a,v+side*.265,.035,.056,.127,.123,steel,40)
      }
      stock(x,v-.228*side,.212,w-.097,.041,.028,brass,40)
    }
    // Chromium tissue box with an actual sheet curling out of its slot.
    const u=x+w*.26
    stock(u,y,.972,.052,.157,.007,seal)
    for(const d of [-1,1])skin([u,y-.073,.976],[u,y+.074,.976],[u+.04*d,y+.097,1.052],[u+.023*d,y-.099,1.024],ivory)
  }
  // Distinct tables, not a row of identical place settings.
  place(g,4.867,40.361,true)
  paperSet(g,4.371,40.66,true)
  paperSet(g,3.979,37.553,false)
  place(g,-1.137,37.478,false)
  place(g,5.448,43.38,true)
  stock(3.762,43.531,.816,.486,.389,.038,teal)
  stock(3.762,43.531,.854,.439,.342,.003,seal)
  for(const u of [3.685,3.876]){
    shadow(u,43.47,.859,.088,.084,.013)
    lathe(u,43.47,.86,[[.045,0],[.062,.137],[.039,.154],[.037,.192],[.043,.213]],u>3.7?red:oak,20,12)
    lathe(u,43.47,1.071,[[.044,0],[.051,.021],[.0,.024]],steel,40,8)
  }
  // Stagger the lit and unlit panels of the service counter.
  for(const y of [35.394,40.411,45.413]){
    stock(-3.058,y,1.971,.117,2.068,.217,teal)
    label(y<39?'TEA   COFFEE':y<43?'HOT   MEALS':'COLD   DRINKS',-2.989,y,2.079,out,.119,paper,1.889)
  }
  for(const x of [-.762,4.931]){
    stock(x,48.239,1.203,1.249,.097,.933,hide)
    stock(x,48.172,1.246,1.16,.031,.843,ivory)
    stock(x,48.136,1.488,1.114,.061,.544,teal)
    for(let j=0;j<3;j++)
      skin([x-.514,48.094,1.587+j*.064],[x+.441,48.094,1.708+j*.064],[x+.47,48.094,1.73+j*.064],[x-.514,48.094,1.611+j*.064],steelEdge)
    label(x<0?'THE   CHANNEL':'NORTH   PIER',x,48.135,1.35,toward,.108,teal,.979)
  }
  stock(1.989,48.182,2.257,2.821,.143,.093,wood,949)
  for(const x of [.708,3.252]){
    stock(x,48.203,.117,.1,.132,2.153,wood,949)
    block(x,48.114,1.981,.111,.109,.116,brass)
  }
}
const red=[.384,.032,.011]
