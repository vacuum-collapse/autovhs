import {scenery} from './scenery.js'
import {locationPlan} from './on-location.js'
import {buildVehicleDeck} from './motor-deck.js'
import {cabinTrim,restaurant} from './mess-deck.js'
import {fittings,lobby} from './weather-deck.js'
import {buildCrossing} from './crossing.js'

const aft=70.31
export function ferryPlan(context){
  const {entry,sign,depth,node,wall,r,ri}=context
  const exit=-sign*(2.76+1.23*r()),e=entry*sign
  const {event,glance,full,show}=locationPlan(context)
  const variant=ri(0,7),practicals=[],walkBlocks=[]
  const intro=4.41+Math.abs(e+1.55)
  const custom={type:'ferry',sign,intro,show,variant,mist:.11+.58*r(),partitions:[],
    noAuto:true,practicals,walkBlocks,walkMargin:.45,stops:[]}
  const move=(x,y,radius=1.41)=>node(sign*x,y,radius)
  const part=(x,y,X,Y,z=0,Z=3.62)=>wall(sign*x,y,sign*X,Y,z,Z)
  function door(a,b,u,y,w=2.28,h=2.25,Z=3.62){
    if(a===-10&&b===9.3&&y>0)
      custom.partitions.push([y+.0915,[[u*sign-w*.5,u*sign+w*.5,h]]])
    part(a,y,u-w*.5,y+.183,0,Z)
    part(u+w*.5,y,b,y+.183,0,Z)
    part(u-w*.5,y,u+w*.5,y+.183,h,Z)
  }
  door(-10,9.3,e,0,2.4)
  part(-10.2,0,-10,21);part(9.3,0,9.5,21)
  door(-10,9.3,-1.55,5,3.04,2.62)
  door(-10,9.3,3.43,20.8)
  part(1.947,20.982,2.11,32.393,0,2.49)
  part(4.79,20.982,4.96,32.393,0,.812)
  part(4.79,20.982,4.96,32.393,2.112,2.49)
  door(-6.23,6.93,3.43,32.21,2.53,2.32,2.94)
  part(-6.43,32.21,-6.23,48.48,0,2.94)
  part(6.88,32.21,7.08,48.48,0,.745)
  part(6.88,32.21,7.08,48.48,2.447,2.94)
  door(-6.23,6.93,1.98,48.3,2.37,2.24,2.94)
  part(-.64,48.47,-.43,66.18,0,3.32)
  part(6.93,48.47,7.1,66.18,0,.129)
  door(-7.3,7.13,1.98,66.0,2.37,2.24,3.3)
  part(-7.51,66.17,-7.3,depth,0,2.71);part(7.13,66.17,7.33,depth,0,2.71)
  // The aft entrance has a wind lobby. Overlap the two returns so
  // that even the most oblique view from the rail ends inside it.
  part(.497,66.183,.671,68.292,0,2.62)
  part(-7.3,68.129,.499,68.292,0,2.62)
  part(exit*sign+1.174,aft,7.13,aft+.174,0,2.62)
  door(-7.3,7.13,exit*sign,depth-.183,2.4,2.28,2.71)
  move(e,2.42,.97);move(-1.55,2.42,1.13)
  move(-1.55,6.55);move(-1.59,12.43);move(-1.53,18.42,1.41)
  move(3.43,18.42,1.41);move(3.43,23.21)
  move(3.59,28);move(3.38,33.23)
  move(1.71,36.03);move(1.72,41);move(1.99,46.6)
  move(1.99,50.14,1.14);move(5.83,54.46,1.87)
  move(5.91,58.41);move(5.12,60.89,1.21)
  move(1.98,63.41,1.31);move(1.98,69.21,1.38);move(exit*sign,69.21)
  const block=(a,y,b,Y)=>walkBlocks.push({x:Math.min(sign*a,sign*b),X:Math.max(sign*a,sign*b),y,Y,z:0,Z:1.9})
  for(const [a,b] of [[-9.16,-3.57],[-.32,9.19]])block(a,6.12,b,16.78)
  block(-6.23,34.3,.28,46.95);block(2.94,36.54,6.86,45.21)
  block(-.62,51.11,1.28,63.86)
  const lamp=(x,y,z,energy,r,g,b,w,h)=>practicals.push([x*sign,y,z,energy,r,g,b,w,h])
  for(const y of [2.41,69.31])for(const x of [-6.4,-2,2.44,6.58])
    lamp(x,y,2.451,y>66?.574:1.01,1.02,1.051,.91,.573,.16)
  for(const x of [-8.61,-4.59,-1.52,1.72,6.51])for(const y of [7.4,11.44,15.47,19.44])
    lamp(x,y,2.923,x===-1.52?1.13:.974,.84,1.19,1.11,.162,.683)
  for(let i=0;i<5;i++){
    lamp(3.362,22.15+i*2.235,2.317,i===3?.274:.482,1.32,.93,.577,.482,.182)
    lamp(4.66,22.15+i*2.235,1.961,.104,.321,.616,1.47,.36,.25)
  }
  for(const x of [-4.6,-1.45,1.46,4.9])for(const y of [34.39,37.46,40.5,43.53,46.53])
    lamp(x,y,x>4?1.96:2.69,x>4?.743:x>0?.523:.701,1.29,.979,.612,.482,.214)
  for(const y of [50.81,54.87,58.93,62.99]){
    lamp(-.15,y,2.34,1.32,1.56,1.108,.57,.204,.124)
    lamp(6.42,y,3.53,.39,.62,.919,1.6,.59,.22)
  }
  lamp(5.831,65.561,2.821,.861,1.347,1.021,.651,.261,.181)
  lamp(1.99,65.842,2.156,.321,1.136,1.047,.791,.657,.078)
  const car=full||r()<.54,service=full||r()<.46,
    mug=full||r()<.57,passing=full||r()<.65
  if(car){
    event(0,'dryWipers',-1.55,6.57,.74,12.97,.94,6.73,1.65)
    if(full||r()<.74)glance('windscreen',-1.55,11.71,.69,13.07,1.14,0,0,.86)
  }
  if(service){
    event(1,'cabinBells',3.43,19.92,2.25,22.886,1.81,8.31,1.55)
    if(r()<.59)glance('cabin',3.43,26.83,2.17,28.733,1.81,0,0,.66)
  }
  if(mug){
    event(3,'slipSaucer',1.72,35.9,3.37,40.5,.841,6.83,1.57)
    if(full||r()<.81)glance('tray',1.72,39.19,3.37,40.5,.858,full||r()<.52?2.16:0,.53,.95)
  }else if(r()<.57)glance('canteen',1.71,39.35,-3.3,42.71,1.57,0,0,.76)
  if(passing){
    event(2,'sisterShip',1.84,42.4,32.9,91,2.7,30.34,3.8)
    const stop=full||r()<.82
    glance('otherDeck',5.86,55.89,32.9,58.44,2.13,stop?6.61+r()*1.11:0,stop?.271:0,1)
  }else{
    if(r()<.7){
      // The bank is already there from the cabin windows. The horn
      // can be heard from the rail but the other ship never resolves.
      custom.mist+=1
      event(-1,'fogSignal',3.52,51.94,8,66,2.6,13.36,1.96)
    }
    if(r()<.8)glance('fairway',5.86,55.89,34.7,59.42,.63,r()<.43?3.9:0,.61,.92)
  }
  return {exit,door:2.4,custom}
}

const cream=[.584,.562,.493],ivory=[.786,.733,.554],blue=[.035,.112,.127],
  metal=[.207,.229,.226],brass=[.498,.266,.066],black=[.015,.026,.027],red=[.213,.026,.008]
const up=[0,0,1],down=[0,0,-1],front=[0,-1,0],inward=[1,0,0]

function companionway(g,c){
  const {panel,stock,disk,label,rod}=g
  panel([2.11,20.89,0],[2.68,0,0],[0,11.48,0],up,red,931,.31)
  panel([2.11,20.89,2.49],[2.68,0,0],[0,11.48,0],down,cream)
  for(const x of [2.13,4.77]){
    stock(x,26.56,.002,.091,11.36,.108,blue)
    stock(x,26.56,.733,.059,11.32,.068,metal)
    if(x>4)rod([x-.087,21.07,.864],[x-.087,32.11,.864],.033,brass)
  }
  for(let i=0;i<5;i++){
    const y=22.15+2.235*i,x=2.12
    stock(3.362,y,2.33,1.1,.396,.161,brass)
    stock(3.362,y,2.31,.968,.331,.033,[2.47,2.021,1.39])
    stock(3.454,y-1.057,2.448,2.681,.034,.048,metal)
    for(const s of [-1,1]){
      stock(x,y+s*.512,.019,.153,.083,2.118,blue)
      stock(4.841,y+s*1.056,.782,.161,.136,1.362,cream)
      stock(4.87,y+s*.77,.827,.136,.047,1.29,metal)
      stock(4.816,y,.887+s*.035,.118,2.056,.035,blue)
    }
    stock(4.774,y-1.07,.746,.124,.091,.156,brass)
    stock(4.825,y,.768,.297,2.157,.081,ivory)
    stock(x,y,2.12,.154,1.098,.089,blue)
    stock(x,y,0,.113,.973,2.114,i%2?[.263,.113,.041]:[.287,.139,.043],949)
    stock(x+.062,y,1.51,.018,.344,.159,brass,40)
    label(String(21+c.variant*10+i*2),x+.081,y,1.592,inward,.105,ivory,.259,{emissive:true})
    disk(x+.058,y,1.306,.021,inward,metal,40,9)
    stock(x+.075,y-.371,.934,.03,.096,.244,metal,40)
    rod([x+.124,y-.398,1.104],[x+.124,y-.178,1.104],.023,brass)
    // Three-sided call lenses stand proud of the wall so a passenger
    // looking down the passage can read them almost edge-on.
    stock(x+.061,y+.736,1.634,.119,.326,.346,blue)
    for(const z of [1.661,1.924])stock(x+.156,y+.736,z,.198,.278,.029,brass,40)
    stock(x+.163,y+.736,1.69,.176,.241,.234,[.104,.026,.009],937)
    for(const z of [1.759,1.836])stock(x+.165,y+.736,z,.178,.249,.009,metal,40)
    for(let j=0;j<7;j++)stock(x+.068,y,.162+j*.032,.018,.502,.021,black)
  }
  cabinTrim(g)
  label('CAFETERIA',3.446,32.059,2.397,front,.131,blue,1.824)
}

function coffeeBar(g){
  const {block,stock,label,lathe,rod}=g
  const ink=[.004,.022,.021]
  g.shadow(-4.729,40.38,0,3.14,11.67,.318,.743)
  stock(-4.729,40.38,.009,2.91,11.44,.976,blue)
  stock(-4.738,40.38,.969,3.2,11.58,.087,ivory,40)
  stock(-3.137,40.38,.153,.041,11.43,.033,brass)
  for(let i=0;i<29;i++)stock(-3.266,34.99+i*.39,.107,.041,.088,.816,[.083,.207,.196])
  stock(-3.459,40.38,2.16,1.011,11.57,.716,blue)
  stock(-3.454,40.38,2.134,1.037,11.6,.056,brass)
  label('NIGHT    SERVICE',-2.94,40.396,2.513,inward,.381,ivory,6.11,{emissive:true})
  for(const y of [35.044,37.694,40.344,42.994,45.644]){
    stock(-3.844,y,1.056,.083,.073,1.146,brass)
    stock(-3.893,y-.137,2.086,.529,1.933,.061,[1.923,1.71,1.138])
    stock(-5.96,y,1.4,.175,1.9,.738,ink)
    for(let i=0;i<7;i++)stock(-5.86,y+(i%2?.13:-.09),1.481+i*.082,.026,1.18+(i%3)*.17,.026,cream)
  }
  for(let j=0;j<3;j++){
    const y=38.716+j*.571
    lathe(-4.056,y,1.057,[[.169,0],[.193,.083],[.192,.574],[.215,.586],[.132,.634],[.021,.651]],metal,40,14)
    block(-3.842,y,1.176,.199,.051,.041,black)
    rod([-3.766,y,1.107],[-3.766,y,1.318],.023,metal)
    block(-4.056,y,1.699,.137,.049,.048,black)
  }
  for(const y of [36,42.63,43.81]){
    stock(-3.997,y,1.056,.66,.824,.133,black)
    for(let j=0;j<4;j++)for(const d of [-.14,.14])
      lathe(-3.967+d,y-.279+j*.179,1.194,[[.049,0],[.079,.106],[.079,.11],[.068,.11],[.043,.05]],cream,20,9)
  }
}

function cafeteria(g,c){
  const {panel,stock,block,rod,lathe,label,ring}=g
  panel([-6.23,32.36,0],[13.162,0,0],[0,16.087,0],up,[.061,.119,.101],931,.37)
  panel([-6.23,32.36,2.94],[13.162,0,0],[0,16.087,0],down,cream,20,.75)
  const seat=c.variant%2?[.297,.043,.027]:[.052,.17,.176]
  const timber=[.417,.201,.068],ash=[.093,.052,.025]
  for(let i=0;i<10;i++){
    const y=32.484+i*1.584
    stock(6.921,y,.724,.218,.14,1.779,cream)
    stock(6.82,y,.769,.069,.077,1.659,blue)
    stock(.311,y,2.871,13.16,.071,.061,metal)
    stock(6.892,y+.806,1.623,.147,.027, .036,metal)
  }
  stock(6.872,40.34,.712,.352,16.12,.071,timber)
  stock(6.87,40.34,2.411,.392,16.12,.116,blue)
  stock(6.85,40.34,.065,.092,16.12,.415,seat)
  for(const x of [-4.6,-1.45,1.46,4.9])for(const y of [34.39,37.46,40.5,43.53,46.53]){
    if(x>4){
      rod([x,y,1.969],[x,y,2.923],.018,metal)
      lathe(x,y,1.939,[[.322,.029],[.341,.091],[.144,.248],[.069,.274]],brass,40,16)
      lathe(x,y,1.937,[[0,0],[.295,.02],[.322,.061]],[2.5,1.923,.938],20,16)
    }else{
      stock(x,y,2.712,1.124,.467,.218,metal)
      stock(x,y,2.688,1.034,.414,.058,[2.23,1.963,1.59])
    }
  }
  for(const [x,y,width] of [[4.83,37.46,3.54],[4.83,40.5,3.54],[4.83,43.53,3.54],[-.81,37.46,1.604],[-.81,43.53,1.604]]){
    const long=width>2
    g.shadow(x,y,0,width,2.44,.38,.55)
    for(const dir of [-1,1]){
      const u=x+dir*width*.299
      stock(u,y,.007,.337,.407,.073,ash)
      rod([u,y,.044],[u,y,.769],.077,metal,40,9)
      const v=y+dir*.912
      g.shadow(x,v,0,width,.559,.15,.86)
      stock(x,v,.057,width-.121,.489,.351,ash)
      block(x,v,.386,width,.58,.122,seat,949,.049)
      block(x,v+dir*.258,.434,width,.177,.558,seat,949,.06)
      stock(x,v+dir*.337,.993,width,.132,.066,timber,949)
      for(let i=1;i<(long?6:3);i++)
        stock(x+width*(i/(long?6:3)-.5),v+dir*.164,.502,.018,.021,.463,ash)
    }
    block(x,y,.731,width,.858,.074,timber,20,.026)
    stock(x,y,.805,width-.036,.824,.009,[.389,.343,.215],946)
    g.shadow(x+.26*width,y,.815,.289,.264,.063,.87)
    const edge=x+.26*width
    stock(edge,y,.814,.181,.258,.141,metal,40)
    stock(edge,y,.948,.138,.197,.026,ivory)
    for(const d of [-1,1]){
      lathe(edge-.17,y+.063*d,.814,[[.036,0],[.038,.077],[.029,.099],[0,.105]],d<0?cream:ash,20,7)
    }
  }
  // Weighted china. Slide the whole assembly across the laminate.
  const x=3.96,y=40.5,m=936
  lathe(x,y,.814,[[.082,.001],[.127,.02],[.127,.029],[.121,.031],[.09,.023],[.065,.017],[.036,.017],
    [.051,.059],[.056,.139],[.055,.144],[.05,.144],[.049,.102],[.032,.043]],ivory,m,22)
  lathe(x,y,.814,[[0,.113],[.051,.114],[.052,.119]],[.047,.015,.004],m,19)
  lathe(x,y,.814,[[.056,.124],[.056,.132]],blue,m,22)
  lathe(x,y,.814,[[.054,.106],[.055,.11]],brass,m,22)
  ring(x,y,.845,.121,.005,up,blue,m,24)
  for(let i=0;i<12;i++){
    const handle=t=>[x-.057-.044*Math.sin(t*.262),y-.016*Math.sin(t*.262),.899+.041*Math.cos(t*.262)]
    rod(handle(i),handle(i+1),.01,ivory,m,7)
  }
  stock(3.627,37.41,.816,.454,.31,.02,blue)
  stock(3.637,37.415,.836,.391,.226,.003,cream)
  coffeeBar(g)
  restaurant(g,c)
}

function deck(g){
  const {panel,stock,rod,label,lathe}=g
  const enamel=[.357,.397,.394],teal=[.023,.085,.081]
  panel([-.49,48.42,0],[7.54,0,0],[0,17.74,0],up,[.13,.221,.209],930,.398)
  panel([-.43,48.432,3.22],[2.34,0,0],[0,17.71,0],down,cream)
  stock(.731,57.22,3.24,2.37,17.59,.131,teal)
  for(const y of [50.81,54.87,58.93,62.99]){
    stock(-.377,y,2.123,.203,.326,.398,brass)
    blockLamp(g,y)
    stock(-.241,y,2.298,.062,.357,.034,metal)
    rod([-.37,y+.723,2.432],[1.213,y+.723,3.211],.037,enamel)
    stock(1.213,y+.723,.01,.101,.121,3.227,enamel)
  }
  fittings(g)
  for(const y of [53.32,57.29,61.32]){
    g.shadow(.405,y,0,1.29,2.16,.22,.85)
    stock(.405,y,.021,1.236,2.14,.912,cream)
    stock(.405,y,.146,1.255,2.164,.286,teal)
    stock(.405,y,.916,1.306,2.19,.079,enamel,40)
    for(const v of [-.79,.79]){
      stock(.405,y+v,.039,1.321,.062,.964,metal)
      stock(1.082,y+v,.476,.041,.086,.174,brass)
    }
    label('LIFEJACKETS',1.039,y,.679,inward,.105,blue,1.64)
  }
  const x=6.9,y=65.67
  rod([x,y,.031],[x,y,4.32],.064,enamel)
  rod([x,y,3.11],[x-1.42,y,3.11],.042,enamel)
  lathe(x,y,3.91,[[.156,0],[.139,.231],[.081,.302]],red,40)
  lathe(x,y,4.21,[[.081,0],[.081,.163],[0,.211]],[1.91,.121,.023],20)
  for(const y of [48.497,65.984]){
    stock(.137,y,.001,1.27,.035,.43,teal)
    stock(4.979,y,.001,3.607,.035,.43,teal)
  }
  stock(1.98,65.93,2.34,2.493,.114,.331,blue)
  label('CAR   DECK',1.98,65.857,2.513,front,.219,ivory,2.12,{emissive:true})
}

function blockLamp({block},y){
  block(-.247,y,2.211,.141,.288,.218,[2.42,1.54,.611],20,.051)
}

function windLobby(g,outlet){
  lobby(g,outlet)
  const {stock,rod,label}=g
  stock(.693,67.237,.016,.047,2.11,.292,blue)
  stock(.693,67.237,.827,.048,2.11,.054,metal)
  stock(.682,68.263,.007,.098,.093,2.54,metal)
  stock(-3.35,68.312,.007,7.884,.054,.299,blue)
  const left=outlet+1.174,w=7.13-left,mid=(left+7.13)*.5
  stock(mid,aft-.039,.007,w,.087,.297,blue)
  stock(mid,aft-.031,.828,w,.072,.077,metal)
  rod([left+.079,aft-.162,.924],[6.951,aft-.162,.924],.032,brass)
  for(let i=0;i<6;i++)rod([left+.079+w*.18*i,aft-.02,.924],[left+.079+w*.18*i,aft-.163,.924],.024,metal)
  stock(1.031,aft-.061,1.333,3.796,.118,.673,blue)
  stock(1.031,aft-.132,1.348,3.719,.037,.036,brass)
  label('NORTH   PIER',1.332,aft-.146,1.681,front,.284,ivory,2.747,{emissive:true})
  for(const side of [-1,1]){
    const x=-.351
    const chevron=(i,j)=>[x+i,aft-.162,1.682+side*j]
    g.skin(chevron(-.356,0),chevron(-.134,.186),chevron(-.039,.186),chevron(-.261,0),ivory,20,front)
  }
  stock(-.405,aft-.161,1.646,.586,.014,.072,ivory)
  stock(outlet,72.983,2.299,1.257,.122,.231,blue)
  label('EXIT',outlet,72.901,2.418,front,.164,ivory,.946,{emissive:true})
}

export function buildFerry(room,api){
  const g=scenery(room,api)
  const {walls,stock,panel,label,rod}=g
  walls(cream,948)
  for(const [a,b,x,X] of [[0,5.12,-10,9.3],[66.17,73.2,-7.3,7.13]]){
    panel([x,a,0],[X-x,0,0],[0,b-a,0],up,[.173,.244,.24],930,.524)
    panel([x,a,2.62],[X-x,0,0],[0,b-a,0],down,cream)
    for(const u of [-6.4,-2,2.44,6.58]){
      const y=a?69.31:2.41
      stock(u,y,2.457,1.02,.37,.166,metal)
      stock(u,y,2.439,.994,.332,.024,[1.821,1.91,1.692])
    }
  }
  for(const [x,y,width] of [[-1.55,5,3.04],[3.43,20.8,2.28],[3.43,32.21,2.53],[1.98,48.3,2.37],[1.98,66,2.37]]){
    for(const s of [-1,1]){
      stock(x+s*(width*.5+.031),y+.091,0,.104,.261,2.252,blue)
      const a=x+s*(width*.5+.216)
      rod([a,y-.091,.929],[a,y-.091,1.53],.023,metal)
      for(const z of [.929,1.53])rod([a,y-.091,z],[a,y,z],.023,metal)
    }
    stock(x,y+.094,.002,width,.416,.02,metal)
  }
  buildVehicleDeck(g,room)
  companionway(g,room.custom)
  cafeteria(g,room.custom)
  deck(g)
  windLobby(g,room.custom.sign*room.exit)
  label('OPEN    DECK',1.98,48.26,2.567,front,.193,blue,2.21)
  buildCrossing(g)
}

export const ferryVS=`
  if(kind==934){
    // Pivot in the plane of the raked windscreen, around two spindles.
    float w=point.x*wing.x<.545?-.293:.421;
    float t=takes.x;
    float a=1.36*(smoothstep(.41,.938,t)-smoothstep(1.047,1.617,t)
                  +smoothstep(3.086,3.636,t)-smoothstep(3.802,4.478,t));
    vec2 u=vec2(wing.x*point.x-.74-w,(point.y-12.791)/.789);
    vec2 v=mat2(cos(a),-sin(a),sin(a),cos(a))*u;
    P.x+=wing.x*(v.x-u.x);P.yz+=vec2(.789,.614)*(v.y-u.y);
  }
  if(kind==936){
    float t=takes.w;
    float d=.224*smoothstep(.32,1.73,t)+.486*smoothstep(2.26,4.66,t);
    P.x-=wing.x*d;
    P.y+=.084*sin(4.041*d);
  }
  // Below the waterline the reflected lens sees only the other
  // vessel and the sky. The underside of our own ship is behind it.
  if(reflected&&mirrorZ< -6.&&(kind<938||kind==939||kind>945)){
    gl_Position=vec4(-2.,-2.,2.,1.);return;
  }
  if(kind>=938&&kind<=945){
    float y=eye.y-wing.y;
    if(y<12.2||y>68.13||kind>=940&&(takes.z<0.||takes.z>34.)){
      gl_Position=vec4(-2.,-2.,2.,1.);return;
    }
    if(kind>=940){
      local=vec3(point.x*wing.x,point.yz);
      P.x+=10.2*wing.x;
      float a=mechanism.z;
      vec2 uv=point.yz-vec2(50.,-.6);
      P.yz=vec2(mechanism.x+wing.y,mechanism.y-.6)+mat2(cos(a),sin(a),-sin(a),cos(a))*uv;
      if(kind==945){
        // Foam runs back along the hull, independently of its pitch.
        P.yz=vec2(mechanism.x+wing.y+uv.x,point.z);
      }
    }
  }`

export const ferryFS=`
  if(kind>=930&&kind<=937){
    vec2 loc=vec2(P.x*wing.x,P.y-wing.y);
    float time=takes.x;
    float live=smoothstep(.161,.303,time)*(1.-smoothstep(4.41,4.63,time));
    if(kind==930){
      // Rubberised non-slip paint. Narrow beads of light gather on
      // the wet deck, while the car hold is scuffed and dry.
      vec2 t=loc;
      bool outer=t.y>48.41&&t.y<66.17;
      polished=outer?.98:.84;
      vec2 grid=abs(fract(t*vec2(.42,.39)+.013)-.5);
      float gap=line(.5-max(grid.x,grid.y),.0042);
      vec3 enamel=tex(carpet,t*2.514);
      vec3 paint=tex(plaster,t*.82);
      vec2 comb=abs(fract(mat2(1.,1.,-1.,1.)*t*7.)-.5);
      float grip=(1.-smoothstep(.049,.086,min(comb.x,comb.y)))*(1.-smoothstep(.011,.046,fwidth(t.x)));
      c=vec3(.764+.21*finish.g+.36*enamel.g-.132*muck+.086*grip-.424*gap);
      if(!outer&&t.y>5.&&t.y<21.){
        vec2 st=vec2(t.x*.968,t.y*.192);
        vec3 wheel=tex(wear,st);
        float tracks=abs(fract((t.x-.784)*.399+.5)-.5);
        float lanes=1.-smoothstep(.028,.102,abs(tracks-.293)+.036*(wheel.g-.47));
        float track=lanes*(1.-smoothstep(15.91,17.119,t.y))+ .7*line(t.y-19.,.17);
        float grime=1.-smoothstep(.32,.68,.71*wheel.g+.62*enamel.r);
        float slick=smoothstep(.196,.678,paint.r+.58*finish.g-.17);
        c*=.93-.29*grime-.271*track-.169*slick;
        c*=mix(vec3(.498,.421,.333),vec3(1.),smoothstep(0.,.71,20.8-t.y));
        polished=.69+.291*slick-.236*track;
        vec2 cone=vec2(abs(t.x-.74),11.75-t.y);
        float beam=(1.-smoothstep(.0,.412+.218*max(0.,cone.y),abs(cone.x-.594)))*smoothstep(.0,.42,cone.y)
          *(1.-smoothstep(.6,5.48,cone.y));
        irradiance+=vec3(.56,.412,.192)*live*beam;
      }
      vec3 ray=reflect(-v,normalize(n+vec3(paint.xy-.508,.0)*(outer?.131:.064)));
      highlight(ray,outer?.095:.15,outer?.246:.126);
      if(outer){
        // Rain collects irregularly along the welded seams. Under the
        // shelter the grip pattern is more visible than the reflection.
        float pool=smoothstep(.372,.71,paint.g+.42*finish.b-.169+.271*gap)*smoothstep(1.55,3.54,t.x);
        c*=vec3(.665,.762,.791)*(1.-.431*pool);
        c*=.481+.519*smoothstep(.0,.617,min(abs(6.91-t.x),abs(66.-t.y)));
        polished=.627+.373*pool;
        spec+=vec3(.031,.091,.171)*pow(1.-facing,3.)*smoothstep(.1,.5,ray.x*wing.x);
        spec+=vec3(.117,.044,.011)*max(0.,-wing.x*ray.x)*pow(1.-facing,1.364)*paint.g;
      }
    }else if(kind==931){
      vec2 rib=fract(loc*vec2(4.1,2.1));
      float a=tex(carpet,plane*4.011).r;
      float weave=sin(29.*loc.x+cos(6.6*loc.y)*1.31);
      float band=step(abs(rib.x-.5)+abs(rib.y-.5),.241);
      c=vec3(.53+.84*a+.063*weave+.17*band);
      if(loc.y<32.3){
        float x=abs(loc.x-3.45);
        float edgeBand=line(x-.861,.037)+line(x-.94,.009)+line(x-.719,.01);
        irradiance=mix(irradiance,vec3(.69,.421,.139),edgeBand*.57);
      }
    }else if(kind==932||kind==933){
      // Intersect the surrounding bars of the car hold with a reflected
      // viewing ray. Crossing the crease at a wing splits the image.
      bool glass=kind==933;
      vec3 rv=reflect(-v,n);
      vec2 hot=vec2(wing.x*rv.x,rv.y)*(2.924-P.z)/max(.058,rv.z)+loc;
      vec2 pitch=vec2(3.18,4.04);
      vec2 bay=abs(fract((hot-vec2(1.72,7.4))/pitch+.5)-.5)*pitch;
      vec2 d=max(vec2(0.),bay-vec2(.153,.676));
      float roof=smoothstep(.04,.31,rv.z)*(1.-smoothstep(8.7,9.6,abs(hot.x)))
        *smoothstep(4.92,5.69,hot.y)*(1.-smoothstep(20.3,21.,hot.y));
      float spread=glass?.097:.213;
      float shine=roof/(1.+dot(d,d)/(spread*spread));
      float tubes=roof*exp(-5.4*bay.x-.76*bay.y);
      float girder=roof*(1.-smoothstep(.045,.174,abs(fract((hot.y-5.78)/2.04+.5)-.5)));
      float grazing=pow(1.-facing,3.8);
      float edge=1.-smoothstep(.0,.049,min(.5-box.x,.5-box.y));
      float bruise=.082+.243*abs(rv.z)+.093*rv.x*wing.x;
      vec3 reflection=vec3(.711,.957,1.017)*(shine+.29*tubes);
      reflection+=vec3(.097,.114,.103)*roof*(1.-.84*girder);
      reflection+=vec3(.096,.149,.153)*(bruise+.611*exp(-6.48*abs(rv.z-.087)));
      reflection+=vec3(.077,.059,.045)*smoothstep(.15,.74,-rv.z);
      if(glass){
        c=vec3(.68+.28*finish.g);
        float edging=1.-.73*edge;
        spec+=reflection*(.519+.451*grazing)*edging;
        coverage=clamp(.436+.42*grazing+.32*shine+.273*edge,.0,.93);
        highlight(rv,.034,.517);
      }else{
        c=vec3((.83+.291*finish.g)*(.418+.582*smoothstep(.031,.892,P.z)));
        spec+=reflection*(.143+.416*grazing);
        highlight(rv,.064,.348);
      }
    }else if(kind==935){
      float spot=exp(-19.*dot(uv-.5,uv-.5));
      irradiance+=vec3(2.04,1.331,.561)*live*(.68+2.67*spot);
    }else if(kind==937){
      float i=floor((loc.y-22.11)/2.235);
      float t=takes.y-.604*i;
      float lamp=smoothstep(.42,.51,t)*(1.-smoothstep(i<3.5?1.87:4.418,i<3.5?1.992:4.51,t));
      float ribs=.91+.09*cos(P.z*216.);
      irradiance+=vec3(2.213,.236,.009)*lamp*ribs;
    }
  }
  if(kind==935||kind==947){
    vec2 p=fract(uv*vec2(17.,6.))-.5;
    float rim=max(box.x,box.y);
    c=vec3((.811+.245*cos(5.3*p.x)*cos(3.87*p.y))*(1.-.47*smoothstep(.391,.493,rim)));
    highlight(reflect(-v,n),.047,.36);
  }
  if(kind==946){
    float t=takes.w;
    vec2 delta=vec2(wing.x*P.x-3.96,P.y-wing.y-40.5);
    float d=.224*smoothstep(.32,1.73,t)+.486*smoothstep(2.26,4.66,t);
    delta-=vec2(-d,.084*sin(4.041*d));
    vec2 p=vec2(wing.x*P.x,P.y-wing.y);
    vec3 grain=tex(plaster,p*vec2(.34,2.93));
    float oldRing=line(length(p-vec2(3.97,40.5))-.098,.004)*smoothstep(.41,1.71,t);
    float halo=exp(-.47*pow(abs(p.x-4.9),2.));
    float beam=exp(-1.78*abs(mod(p.y-40.5+1.516,3.033)-1.516));
    c=vec3((.468+.386*grain.g+.266*finish.g-.398*oldRing)*(.136+.864*smoothstep(.075,.146,length(delta))));
    c*=.623+1.052*beam*halo;
    highlight(reflect(-v,n),.153,.171);
  }
  if(kind==939){
    // See the water through the window. Project fittings in the cabin
    // and over the tables back onto the inside face of this pane.
    bool cabin=P.y-wing.y<32.3;
    vec2 q=vec2(P.y-wing.y,P.z);
    vec3 rain=tex(patina,q*vec2(1.46,.531));
    vec3 fog=tex(wear,q*vec2(.765,.48));
    vec3 r=reflect(-v,n);
    r.x*=wing.x;
    vec2 at=q+r.yz*((cabin?1.421:1.999)/max(.041,-r.x))+.018*(rain.gb-.49);
    float pitch=cabin?2.235:3.039;
    float by=abs(fract((at.x-(cabin?22.15:40.50))/pitch+.5)-.5)*pitch;
    vec2 w=vec2(by,at.y-(cabin?2.31:1.966));
    w=max(vec2(0.),abs(w)-(cabin?vec2(.191,.073):vec2(.249,.052)));
    float glow=exp(-21.*dot(w,w))+.391*exp(-4.78*dot(w,w));
    float beam=exp(-7.3*abs(at.y-(cabin?.77:.82)))+.227*exp(-9.71*by);
    float rim=max(box.x,box.y);
    float damp=smoothstep(.422,.507,rim+.048*(rain.g-.51));
    vec3 tint=vec3(.023,.042,.049)*(.481+1.361*fog.g);
    c=vec3(1.);
    irradiance=tint+vec3(.411,.301,.157)*glow+vec3(.068,.056,.031)*beam;
    spec+=vec3(.089,.119,.122)*damp*(.34+rain.g);
    coverage=clamp(.142+.368*pow(1.-facing,2.)+.321*damp+.394*glow,.11,.843);
  }
  if(kind==949){
    float x=wing.x*P.x;
    float y=P.y-wing.y;
    vec2 t=vec2(abs(n.z)>.66?x:y,P.z);
    vec3 oak=tex(plaster,t*vec2(2.93,.461));
    c=vec3(.581+.348*finish.g+.536*oak.r-.134*muck);
    if(y>48.41&&y<66.17&&x>6.61){
      vec3 grain=tex(plaster,vec2(y*.227,8.29*(x+P.z)));
      float segment=abs(mod(y-48.544+2.004,4.008)-2.004);
      c*=.668+.474*grain.r-.517*line(segment,.012);
      spec+=vec3(.039,.063,.078)*pow(max(0.,n.z),4.);
      float stripe=dot(reflect(-v,n),vec3(.877*wing.x,.0,.482));
      spec+=vec3(.117,.139,.161)*pow(max(0.,stripe),11.);
    }
    if(y>32.3&&P.z<.997&&x<6.641&&P.z>.374){
      // Deep vertical channels rolled into the seat backs.
      float u=fract((x-.017)*3.411)-.5;
      float groove=(1.-smoothstep(.307,.51,abs(u)));
      float band=1.-smoothstep(.026,.201,abs(P.z-.509));
      float shade=.532+.339*groove+.159*finish.b-.264*band;
      c*=shade;
      n=normalize(n+vec3(.784*wing.x*u,0.,0.));
    }
    highlight(reflect(-v,n),.172,.153);
  }
  if(kind==948){
    float y=P.y-wing.y;
    float x=wing.x*P.x;
    float z=P.z;
    bool hold=y<21.;
    bool open=y>48.41&&y<66.17;
    float u=abs(n.x)>.7?y:x;
    float board=fract(u/(hold?2.36:1.027)+.572);
    float join=line(board-.5,.0054);
    float returnEdge=line(board-.509,.004);
    float seam=line(z-.121,.02)+line(z-(hold?2.842:2.141),.008);
    vec3 streaks=tex(plaster,vec2(u*2.087,z*.298));
    vec3 pat=tex(wear,vec2(u*.682,z*.398));
    float grime=pow(1.-smoothstep(.031,.892,z),2.)*(.126+.756*pat.r);
    float zinc=.78+.187*streaks.r+.183*pat.g-.411*join+.112*returnEdge-.21*seam;
    float drip=smoothstep(.54,.91,streaks.g+.39*pat.r)*exp(-1.22*z);
    c=vec3(zinc*(1.-grime-.21*drip));
    if(hold||open)c*=vec3(.774,.819,.826);
    if(hold&&z<1.063)c*=vec3(.174,.432,.367);
    if(open)c*=vec3(.691,.71,.777);
    if(y>66.16)c*=vec3(.644,.719,.74);
    float ar=abs(2.26-z);
    float cap=1.-smoothstep(.12,.67,ar);
    c*=1.-.31*cap*smoothstep(.72,.981,pat.r);
    highlight(reflect(-v,n),.109+.089*streaks.g,.071);
  }
  if(kind==938){
    // Harbor lights belong to a continuous bearing, even across a
    // corner of the environment. The ferry travels past the quay and
    // the same perspective projection breaks up in the water.
    vec3 dir=-v;
    dir.x*=wing.x;
    float yaw=atan(dir.y,dir.x);
    float alt=dir.z/max(.001,length(dir.xy));
    float t=wing.z;
    float bearing=yaw+.0096*t+.63*wing.w;
    float mist=mechanism.w;
    vec2 q=vec2(bearing*.586,.611+alt);
    vec3 cover=tex(patina,q+vec2(.000744*t,.0));
    vec3 low=tex(wear,1.83*q+.263*cover.rb);
    vec3 sky=mix(vec3(.139,.199,.261),vec3(.024,.047,.093),smoothstep(.001,.47,alt));
    sky+=vec3(.049,.037,.039)*exp(-17.*abs(alt));
    sky*=.412+.52*cover.b+.366*low.g;
    vec3 wet=vec3(0.);
    float wobble=0.;
    vec2 water=vec2(0.);
    if(alt<0.){
      float along=(-3.49-eye.z)/dir.z;
      water=vec2(wing.x*eye.x,eye.y-wing.y)+along*dir.xy;
      // Surface slope, not a row of painted streaks. The broad wind
      // swell and fine capillary ripples run in different directions.
      vec2 w=water+vec2(.0,2.75)*t;
      vec3 s=tex(wear,w*vec2(.072,.048)+vec2(.016,.039)*t);
      vec3 a=tex(patina,vec2(w.x*.147+.033*w.y,w.y*.052)-vec2(.083,.027)*t);
      vec3 curls=tex(patina,w*vec2(.47,.196)-vec2(.056,.179)*t);
      float swell=sin(1.48*w.x+.435*w.y+2.18*t+5.73*s.g);
      float chop=.67*(a.g-.49)+.71*(curls.r-.48)+.568*(s.r-.47)+.067*swell;
      float roll=.749*(a.r-.5)+.488*(s.g-.48)+.882*(curls.g-.48);
      wobble=roll*(.047+.137*min(.73,-alt));
      float fresnel=.181+.76*exp(4.786*alt);
      float seaFoam=exp(-.51*abs(water.x-7.-.68*sin(water.y*.433)-.98*a.r));
      wet=vec3(.004,.018,.031)+sky*(.044+fresnel*.231+.39*chop);
      wet+=vec3(.192,.341,.375)*smoothstep(.525,.973,3.*chop+.443)*seaFoam;
      if(takes.z>0.&&takes.z<33.7){
        float shipY=eye.y-wing.y+(32.51-eye.x*wing.x)*dir.y/max(.04,dir.x)-mechanism.x;
        float width=1.-smoothstep(14.,21.,abs(shipY+3.1*chop));
        float height=-alt*(32.51-eye.x*wing.x)/max(.04,dir.x)-eye.z-6.98;
        float shadow=width*smoothstep(.22,.62,dir.x)*smoothstep(-6.,-3.,height);
        // Fallback for levels where planar reflections are disabled.
        wet*=1.-shadow*.653;
        float glints=smoothstep(.157,.468,hash(vec2(floor(.79*shipY+1.93*roll),3.24)));
        float spot=exp(-.55*abs(height-3.49-15.*chop));
        wet+=shadow*vec3(.169,.117,.058)*glints*spot;
        if(!reflected&&!backView&&!recording&&mirrorZ< -6.&&coatAmount>0.){
          vec2 bend=vec2(roll*.066,chop*.322)*(.442+clamp(-alt,.0,.68));
          vec2 st=gl_FragCoord.xy/viewport+bend;
          float lod=max(.37,log2(.0053*viewport.y));
          vec3 shine=textureLod(mirrorMap,st,lod).rgb*.585;
          vec2 spread=vec2(.001,.017+.074*abs(roll));
          shine+=.2075*(textureLod(mirrorMap,st+spread,lod+.4).rgb+
                       textureLod(mirrorMap,st-spread,lod+.4).rgb);
          vec3 below=vec3(.006,.018,.033)+(.274+.528*fresnel)*shine*shine;
          wet=mix(wet,below,coatAmount*shadow);
        }
      }
    }
    // Warehouses, derricks and off-shore sodium beacons. Two depths
    // slide at different rates. Reflected light follows each emitter.
    float h=abs(alt);
    for(int row=0;row<2;row++){
      float r=float(row);
      float lane=(bearing+.0071*r*t+2.18*r+wobble)*mix(62.,37.,r);
      float x=fract(lane)-.5;
      float group=floor(lane/4.);
      float occupied=hash(vec2(group,wing.w+r));
      float quay=hash(vec2(group,24.14));
      float top=.003+.005*r+.011*quay;
      float land=step(.46,occupied);
      float light=hash(vec2(floor(lane),r+4.11));
      float pole=step(.813,quay);
      float u=fract(lane*.25)-.5;
      float crane=step(abs(u),.0277)*step(h,.106)+step(abs(h-.087-.021*u),.003)*step(abs(u),.45);
      float H=top*(.43+.58*light)+.005;
      vec3 bulb=mix(vec3(1.124,.467,.112),vec3(.696,.86,1.01),step(.74,light));
      float shine=exp(-abs(x)*8.71-abs(h-H)*436.);
      if(alt>=0.){
        sky*=1.-.56*land*max(1.-smoothstep(top,top+.0018,h),min(1.,crane)*pole);
        sky+=land*bulb*(shine*2.94+.068*exp(-.83*abs(x)-58.*abs(h-H)));
        sky+=vec3(.68,.061,.012)*pole*exp(-abs(u)*39.-abs(h-.106)*371.);
      }else{
        float strip=exp(-6.01*abs(x))*exp(-h*(12.4+8.3*light));
        wet+=land*bulb*strip*(.171+.239*light);
      }
    }
    if(mist>1.){
      // Sliding gaps in low fog let a few sodium lights through. The
      // light on the breakwater and its reflection share a bearing.
      vec2 bank=vec2(1.973*yaw+.018*t+wing.w,.67+alt*.77);
      float veil=tex(patina,bank).g+.417*tex(wear,bank*2.174-.00167*t).r;
      float thick=clamp(.634+.392*(mist-1.)+.389*(veil-.63),.39,.963);
      vec3 grey=vec3(.116,.155,.191)*(.691+.43*veil);
      sky=mix(sky,grey,thick*(1.-smoothstep(.078,.418,alt)));
      wet=mix(wet,grey,thick*exp(-h*12.761));
      float arc=yaw-.601+.0111*t;
      float beacon=smoothstep(.57,.98,cos(1.629*t))-smoothstep(.777,.94,cos(1.629*t-.61));
      vec3 pulse=vec3(1.,.139,.021)*(.127+.839*max(.0,beacon));
      sky+=pulse*(.414*exp(-42.*length(vec2(arc,alt-.057)))+
                   1.47*exp(-319.*length(vec2(arc,alt-.057))));
      wet+=pulse*exp(-74.*abs(arc+wobble)-14.6*h)*.431;
    }
    irradiance=(alt>=0.?sky:wet)*vec3(.72,.814,.967)*(.818+.31*min(1.,mist));
    c=vec3(1.);
  }
  if(kind>=940&&kind<=945){
    float z=local.z;
    float y=local.y;
    if(kind==940){
      if(P.z< -2.942){
        vec2 st=vec2(y-2.742*wing.z,local.x+.416*wing.z);
        vec3 chop=tex(patina,st*vec2(.244,.617));
        float tide=P.z+3.497+.436*(chop.g-.48)+.062*sin(3.21*st.x+chop.r*9.2);
        if(tide<0.)discard;
        float spray=1.-smoothstep(.0,.139+.272*chop.r+.22*exp(-abs(y-32.)),tide);
        spec+=vec3(.241,.372,.398)*spray*chop.r;
      }
      // Ship-space plating and streaks stay riveted to the moving hull.
      vec2 surface=vec2(y+local.x,z);
      vec3 streaks=tex(wear,vec2(surface.x*.283,z*.057));
      vec3 chips=tex(patina,surface*vec2(.567,.31));
      float weld=line(fract(z*.974+.11)-.5,.009)+line(fract(y*.322)-.5,.005);
      float run=(1.-smoothstep(.136,.597,streaks.g+.312*chips.r))*smoothstep(-.49,.082,z);
      float above=.084+.149*abs(n.y)+.41*max(0.,n.z)+.193*smoothstep(-3.64,1.34,z);
      c=vec3(.601,.833,1.)*above*(.854+.38*chips.g-.211*weld);
      c*=1.-vec3(.162,.44,.47)*run;
      // Apart from the sky fill, light comes from the salon windows
      // and the small warm downlights set just under the overhang.
      float level=z<3.149?.651:3.17;
      float near=abs(mod(y-39.55+2.4765,4.953)-2.4765);
      float dy=level+2.152-z;
      float cone=1.-smoothstep(.016,.391+.541*max(dy,.0),near);
      float inside=smoothstep(35.2,36.69,y)*(1.-smoothstep(61.43,64.64,y));
      float pool=cone*inside*exp(-.538*abs(dy))*smoothstep(-.236,.03,dy);
      c+=vec3(1.773,1.141,.507)*pool;
      c+=vec3(.383,.26,.134)*inside*exp(-1.27*abs(dy-.712));
      c+=vec3(.237,.154,.059)*exp(-.563*abs(z+.39))*inside;
      c+=vec3(.054,.77,.312)*exp(-2.87*length(vec2(z-6.26,y-38.49)));
      if(z>5.5)c+=vec3(.384,.281,.167)*exp(-.589*abs(z-5.74));
      if(z< -2.96)c*=.34;
    }
    if(kind==941){
      vec2 id=vec2(floor(y*.414+.357),floor(z*.395+.119));
      float shade=hash(id);
      float blind=.094+.363*shade;
      float valance=1.-.548*smoothstep(.964-blind,.984-blind,uv.y);
      float curtain=smoothstep(.028,.071,abs(uv.x-.5))*.488;
      float light=.18+.417*shade+.52*exp(-3.51*abs(uv.y-.654));
      c=vec3(valance*light*(1.-.663*smoothstep(.361,.51,box.x)));
      c*=1.-.44*(1.-smoothstep(.0,.32,uv.y))-.179*curtain;
      if(z<.59||z>5.74||abs(z-2.835)<.117||abs(z-5.344)<.091)c=vec3(.868);
    }
    float pulse=.14+.86*smoothstep(.42,.71,sin(2.27*wing.z));
    if(kind==942)c*=pulse;
    if(kind==944){
      float r=length(uv-.5);
      coverage=.57*exp(-6.48*r)*(1.-smoothstep(.309,.5,r));
      if(irradiance.g<.12)coverage*=pulse;
    }
    if(kind==945){
      float u=y-31.66;
      float t=wing.z;
      vec2 at=vec2(local.x,y-3.41*t);
      vec3 salt=tex(wear,at*vec2(.68,.283)+t*vec2(.037,.013));
      vec3 wash=tex(patina,at*vec2(.288,.174)-t*vec2(.136,.031));
      float d=local.x-23.09;
      float bow=3.97*exp(-.34*max(0.,u))-.186*u;
      float noise=.918*(wash.g-.48)+.863*(salt.r-.47);
      float edge=abs(d-bow+noise+.253*sin(.67*at.y+6.78*wash.r));
      float swell=exp(-edge/(.561+.018*u));
      float froth=exp(-.642*abs(d+noise))*exp(-.011*abs(u-9.));
      float washout=smoothstep(-1.27,.64,u)*(1.-smoothstep(35.,61.,u));
      coverage=min(.891,(.868*swell+froth)*(.29+.778*smoothstep(.226,.871,noise+.51))*washout);
      irradiance=vec3(.289,.444,.541)*(.68+noise+.51*salt.g);
      c=vec3(.943);
    }
    float fog=mechanism.w*smoothstep(10.,49.,dist);
    irradiance=mix(irradiance,vec3(.082,.146,.204),.26*fog);
  }`
