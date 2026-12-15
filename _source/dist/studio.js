import {sceneDock,servicePassage} from './scene-dock.js'
import {scenery} from './scenery.js'
import {locationPlan} from './on-location.js'
import {tenantDetails} from './domestic.js'
import {kitchen} from './kitchen.js'
import {kitchenProps,flatBack,kitchenGlass,setFinish} from './set-dressing.js'
import {drawFloor,drawVS,drawFS} from './quiz.js'
import {backlot,backlotVS,backlotFS} from './backlot.js'
import {buildGallery,studioGear} from './studio-gear.js'

// The set is viewed from the audience aisle. Cross the gallery in
// front of the quiz rostrum, walk through the missing fourth wall and
// come round the side of the kitchen to see the back of the scenery.
export function studioPlan(context){
  const {entry,sign,depth,node,wall,r,ri,profile}=context
  const exit=sign*(-3.27-1.42*r()),e=entry*sign
  const {event,glance,full,show}=locationPlan(context)
  const variant=ri(0,3),practicals=[],walkBlocks=[]
  const intro=4.83+Math.abs(e+2.86)
  const home=tenantDetails(profile),number=ri(0,9),result=400+home.day
  const draw=full||r()<.72,weather=full||r()<.56,shower=full||r()<.72,relay=full||r()<.53
  const air=ri(0,1),rain=full?27.2:17.2+15.79*r()
  const custom={type:'studio',sign,intro,show,variant,number,result,rain,air,partitions:[],
    noAuto:true,practicals,walkBlocks,walkMargin:.45,stops:[],home}
  const move=(x,y,radius=1.48)=>node(sign*x,y,radius)
  const part=(x,y,X,Y,z=0,Z=7.6)=>wall(sign*x,y,sign*X,Y,z,Z)
  function door(a,b,u,y,w=2.28,h=2.25,Z=7.6){
    // Full-height partitions only. The street is open at both sides
    // and above the roofline, even when its centre door is out of shot.
    if(a===-14.6&&b===13.2&&y>0&&y<depth-1)
      custom.partitions.push([y+.0815,[[u*sign-w*.5,u*sign+w*.5,h]]])
    part(a,y,u-w*.5,y+.163,0,Z)
    part(u+w*.5,y,b,y+.163,0,Z)
    part(u-w*.5,y,u+w*.5,y+.163,h,Z)
  }
  door(-14.6,13.2,e,0,2.4)
  part(-14.8,0,-14.6,depth);part(13.2,0,13.4,depth)
  door(-14.6,13.2,-2.86,5.08,3.126,2.702)
  door(-14.6,13.2,7.36,23.61,4.608,5.914)
  // Two incomplete plywood returns. No solid wall across the front.
  part(.963,26.24,1.102,30.577,0,3.25)
  part(.963,33.329,1.102,35.63,0,3.25)
  part(9.642,26.24,9.78,35.63,0,3.25)
  part(.997,35.47,2.013,35.63,0,3.25)
  part(2.013,35.47,4.18,35.63,0,.89)
  part(2.013,35.47,4.18,35.63,2.384,3.25)
  part(4.18,35.47,9.721,35.63,0,3.25)
  // Just one street door goes anywhere. The two houses next door
  // are twelve centimetres deep, terminating in the scene dock.
  door(-8.04,11.38,1.34,52.34,1.978,2.54,5.92)
  door(-14.6,13.2,4.73,61.217,2.88,2.53)
  door(-14.6,13.2,exit*sign,depth-.163,2.4)
  move(e,2.48,1.196);move(-2.86,2.48,1.161)
  move(-2.86,8.39);move(-2.85,13.46,1.91)
  move(3.41,13.32,1.41);move(7.21,14.61,1.84)
  move(7.53,18.86);move(7.33,24.38)
  move(6.553,28.79);move(6.301,31.794,1.85)
  move(2.58,31.961,1.14);move(-3.113,31.93,1.83)
  move(-3.293,37.641,1.48);move(-1.35,39.041,1.425)
  move(1.75,40.099,1.647);move(2.18,43.377,1.286)
  move(1.279,47.956);move(1.34,54.508)
  move(2.031,56.555);move(4.716,58.332,1.369)
  move(4.73,64.146,1.86);move(exit*sign,64.239,1.72)
  const block=(a,y,b,Y)=>walkBlocks.push({x:Math.min(sign*a,sign*b),X:Math.max(sign*a,sign*b),y,Y,z:0,Z:1.946})
  block(-11,15.26,4.617,21.82)
  block(-11.46,5.44,-4.417,12.41);block(-1.38,5.91,8.82,11.622)
  block(9.583,12.04,12.67,22.94)
  block(2.228,27.893,4.91,29.89)
  block(4.63,34.614,9.68,35.46)
  block(-10.01,27.23,-4.768,36.64)
  block(1.09,35.58,9.76,37.441)
  block(-8.64,41.08,-1.587,50.041);block(6.484,39.427,10.81,51.097)
  block(-1.238,53.174,.116,56.002);block(3.041,52.714,9.01,55.168)
  const lamp=(x,y,z,energy,r,g,b,w=.415,d=.141)=>practicals.push([x*sign,y,z,energy,r,g,b,w,d])
  for(const x of [-10.37,-6.76,-3.15,.46,4.07,7.68,11.29]){
    lamp(x,2.37,2.53,.614,.97,1.068,.92)
    lamp(x,64.397,2.52,.968,1.073,1.026,.941)
  }
  for(const x of [-9.58,-5.69,-1.8,2.09,5.98,9.87]){
    lamp(x,10.114,4.852,1.014,.823,.916,1.114)
    for(const y of [16.29,19.37]){
      const cue=(y<18)===(x<0)
      lamp(x,y,5.042,2.25,...(cue?[1.09,.438,.671]:[.316,.764,1.52]),.428,.337)
    }
  }
  for(const x of [-7.58,-2.86,1.86])lamp(x,17.11,2.687,.78,1.26,.907,.56,.319,.157)
  lamp(8.63,17.12,3.854,1.59,.671,1.01,1.48)
  lamp(8.63,21.448,3.854,1.62,.686,1.08,1.47)
  lamp(7.31,24.967,3.818,1.03,1.13,.97,.714)
  for(const [x,y] of [[6.38,28.17],[6.68,33.219],[2.67,31.443]])lamp(x,y,2.786,.733,1.208,.978,.689)
  lamp(3.41,28.63,2.785,.387,1.17,.836,.516)
  lamp(6.62,34.91,1.514,.089,1.47,1.033,.493,.753,.119)
  lamp(3.22,35.531,1.943,.277,.56,.943,1.478)
  lamp(9.124,30.83,2.562,.336,1.324,.943,.469,.246,.393)
  for(const [x,y] of [[-2.84,29.88],[-3.61,35.06],[.72,39.05],[5.41,37.69],[-3.77,47.81],[3.32,43.79],[7.72,47.79],[1.73,51.16],[3.69,57.12],[4.86,60.9]]){
    lamp(x,y,4.487,1.42,.619,.824,1.342)
  }
  for(const x of [1.414,4.672,7.309])
    lamp(x,36.16,3.296,.534,1.481,.986,.534,.28,.126)
  // Softboxes in the wings. Keep the lamp on the active camera
  // brighter than the nearby monitors even if the transfer clips.
  for(const y of [29.683,33.47,43.58]){
    lamp(y===43.58?-1.899:-4.589,y+.641,3.251,.813,.766,.911,1.293,.39,.357)
  }
  lamp(-7.117,31.832,2.338,.664,1.25,1.061,.709,.173,.484)
  lamp(5.34,45.21,3.801,2.447,1.743,.913,.267,.29,.219)
  for(const x of [-4.92,1.34,7.6])lamp(x,51.42,2.491,.748,1.694,.873,.353)
  for(const x of [-6.01,4.42,8.041])lamp(x,54.841,1.944,.873,1.3,.873,.471)
  for(const x of [-1.77,1.42,6.949])
    lamp(x,x>3?58.27:57.62,3.344,.914,1.353,1.057,.689,.544,.154)
  lamp(4.723,60.386,2.684,.57,.971,1.136,1.09)
  if(draw)event(0,'drumDraw',-2.86,5.84,-2.86,19.017,2.593,9.104,1.7,10*result+number)
  if(full||draw&&r()<.77)glance('draw',-2.86,11.613,-2.86,19.217,2.704,
    full||r()<.71?3.968:0,.297,1)
  if(weather)event(1,'weatherMap',.71,13.36,10.207,17.536,2.22,9.72,1.73)
  if(full||r()<.67)glance('forecast',7.489,16.137,10.207,18.83,1.967,0,0,.824)
  if(shower)event(2,'rainRig',6.613,26.881,5.39,45.27,1.37,rain+3.99,2.526,rain)
  if(full||r()<.764)glance('setWindow',3.249,31.96,5.46,45.45,1.862,
    full||r()<.35?2.36:0,.689,1)
  if(relay)event(3,'tallyChain',2.52,31.961,-5.62,33.74,1.738,9.31,1.816)
  if(relay&&r()<.74)glance('tallyLamp',-1.226,31.972,-5.61,33.97,1.57,0,0,.759)
  if(full||r()<.688)glance('flats',-.671,39.29,3.571,35.72,1.619,
    full||r()<.24?2.4:0,.271,.928)
  if(full||shower||r()<.473)glance('street',2.02,42.819,5.25,45.634,1.676,
    full||r()<.678?3.476:0,0,.961)
  return {exit,door:2.4,custom}
}

const iron=[.027,.036,.044],plank=[.362,.226,.122],chalk=[.646,.593,.476],
  dark=[.061,.049,.043],linen=[.326,.187,.109],red=[.389,.031,.026],
  casing=[.419,.361,.237],duck=[.112,.192,.189]
const face=[0,-1,0],up=[0,0,1]

// A Formica dinette, laid for a pair of presenters who never turn up.
function breakfastSet(g,c){
  const {stock,block,shadow,rod,disk,lathe,ring,label}=g
  const x=3.538,y=28.834
  const seat=c.air?red:duck,steel=[.343,.334,.296],top=[.626,.452,.263]
  shadow(x,y,.008,1.721,.91,.412,.523)
  for(const a of [-1,1])for(const b of [-1,1]){
    rod([x+a*.719,y+b*.367,.032],[x+a*.671,y+b*.319,.752],.027,steel)
    shadow(x+a*.719,y+b*.367,.009,.094,.084,.093)
  }
  block(x,y,.714,1.763,.953,.074,steel,40,.031)
  block(x,y,.771,1.738,.934,.03,top,951,.013)
  for(const a of [-1,1]){
    const u=x+a*(a>0?1.07:.972)
    shadow(u,y,.009,.481,.471,.173)
    for(const s of [-1,1])for(const d of [-1,1]){
      const b=[u+s*.227,y+d*.231,.014]
      rod(b,[u+s*.19,y+d*.184,.463],.018,steel)
      if(s===a)rod([u+s*.19,y+d*.184,.463],[u+s*.236,y+d*.184,1.031],.018,steel)
    }
    block(u,y,.424,.487,.511,.088,seat,951,.041)
    block(u+a*.223,y,.736,.094,.498,.259,seat,951,.033)
    stock(x+a*.519,y,.803,.446,.575,.006,casing)
    const X=x+a*.534,Y=y-.044
    lathe(X,Y,.812,[[0,.003],[.094,.006],[.163,.031],[.176,.036],[.18,.029],[.098,.004]],chalk,951,20)
    ring(X,Y,.849,.168,.006,up,duck)
    const U=x+a*.34,V=y+.179
    lathe(U,V,.812,[[.045,.0],[.073,.121],[.065,.128],[.063,.079]],chalk,951,14)
    disk(U,V,.921,.062,up,dark)
    ring(U+.07*a,V,.875,.046,.013,face,chalk,951,14)
  }
  stock(x,y+.059,.802,.276,.111,.402,duck)
  stock(x,y,.94,.278,.011,.106,top)
  label('OATS',x,y-.012,.993,face,.064,iron,.243)
  disk(x,y-.009,.883,.043,face,top)
}

// A standing set with no ceiling. The appliances and the china use
// exactly the same builders as the kitchen in the house on this roll.
function kitchenSet(room,api,g){
  const c=room.custom,s=c.sign
  const {panel,stock,block,rod,shadow,lathe,label,skin}=g
  const returnWall=[.432,.395,.258],paper=[.603,.54,.367]
  const flat=[[1.094,2.013,0,3.25],[2.013,4.18,0,.89],
    [2.013,4.18,2.384,3.25],[4.18,9.662,0,3.25]]
  for(const [a,b,z,h] of flat){
    panel([a,35.464,z],[b-a,0,0],[0,0,h-z],face,paper,973,.329)
    panel([a,35.637,z],[b-a,0,0],[0,0,h-z],[0,1,0],plank,971,.415)
  }
  for(const [x,a,b,d] of [[1.112,26.24,30.577,1],[1.112,33.329,35.461,1],[9.631,26.24,35.461,-1]]){
    panel([x,a,0],[0,b-a,0],[0,0,3.25],[d,0,0],returnWall,973,.419)
    stock(x,(a+b)*.5,0,.074,b-a,.137,duck)
    stock(x,(a+b)*.5,1.036,.051,b-a,.046,duck)
    stock(x,(a+b)*.5,3.153,.086,b-a,.103,casing)
    for(let i=0;i<=(b-a)/1.383;i++)stock(x-d*.19,a+.089+i*1.383,0,.14,.12,3.239,plank,971)
  }
  stock(3.282,35.431,.02,4.37,.102,.127,duck)
  stock(5.41,35.47,3.153,8.739,.19,.102,casing)
  for(const y of [30.552,33.339]){
    stock(1.026,y,0,.278,.113,2.45,duck)
    stock(1.17,y,.01,.052,.17,2.453,casing)
  }
  stock(1.05,31.945,2.422,.237,2.876,.789,plank,971)
  stock(1.179,31.945,2.421,.048,2.876,.11,casing)
  for(const x of [1.971,4.222]){
    stock(x,35.427,.819,.119,.265,1.63,casing)
    stock(x,35.319,.858,.057,.127,1.576,chalk)
  }
  stock(3.093,35.371,.829,2.459,.433,.08,chalk)
  stock(3.093,35.521,2.354,2.441,.296,.057,chalk)
  stock(3.105,35.499,1.974,2.206,.116,.044,chalk)
  stock(2.731,35.489,.91,.057,.109,1.459,chalk)
  rod([1.711,35.033,2.542],[4.562,35.033,2.542],.029,dark)
  for(const d of [-1,1]){
    for(let i=0;i<19;i++){
      const corner=(k,h)=>[3.097+d*(.875+k*.023+(h?.0:.029)),35.021+.084*Math.sin(1.317*k),h?2.492:.787+.014*Math.sin(k*2)]
      skin(corner(i,0),corner(i+1,0),corner(i+1,1),corner(i,1),
        i%9<3?linen:[.562,.471,.304],974)
      if(i%3===0)g.ring(...corner(i,1),.072,.009,[1,0,0],casing,40,12)
    }
  }
  // Pots of herbs sit inside the reveal, below the through sightline.
  for(const [x,f] of [[2.329,.72],[2.587,1],[3.869,.89]]){
    lathe(x,35.287,.911,[[.064,0],[.095,.126],[.106,.133],[.101,.161],[.079,.163]],linen)
    g.disk(x,35.287,1.068,.09,up,dark)
    for(let i=0;i<7;i++){
      const a=i*2.39,dx=.127*f*Math.cos(a),dy=.113*f*Math.sin(a),z=1.069+(.103+i*.039)*f
      rod([x,35.287,1.061],[x+dx*.44,35.287+dy*.44,z],.005,[.057,.111,.025],20,4)
      skin([x,35.287,z-.136],[x+dx*.43-dy*.31,35.287+dy*.43+dx*.31,z],
        [x+dx,35.287+dy,z+.032],[x+dx*.43+dy*.31,35.287+dy*.43-dx*.31,z],[.107,.171,.046])
    }
  }
  for(const [x,y,z] of [[6.38,28.17,2.783],[6.68,33.219,2.839],[2.67,31.443,2.737]]){
    rod([x,y,z+.218],[x,y,7.37],.013,iron)
    lathe(x,y,z,[[.373,0],[.367,.042],[.171,.199],[.078,.256],[.053,.311]],duck,951,18)
    g.disk(x,y,z-.002,.371,[0,0,-1],[1.71,1.321,.731],960,18)
    lathe(x,y,z-.123,[[.0,0],[.064,.026],[.09,.113],[.081,.127]],[1.86,1.394,.776],960)
  }
  kitchen(api,{...room,custom:{...c,c:5.372*s,w:4.27,split:26.08,end:35.47,
    oven:6.62*s,side:s,returning:false}})
  breakfastSet(g,c)
  kitchenProps(g)
  // Behind the wall the sill ends in unpainted studs and weighted
  // kickers. Leave the aperture clear all the way to the rain heads.
  for(const x of [1.116,1.958,4.237,5.441,6.716,7.796,8.921,9.606]){
    stock(x,35.723,.001,.097,.171,3.249,plank,971)
    if(x===1.958||x===4.237||x===6.716||x===8.921)continue
    rod([x,35.74,2.61],[x,37.286,.072],.081,casing,971,4)
    stock(x,36.534,.001,.187,1.714,.108,plank,971)
    block(x,37.176,.108,.634,.359,.231,iron,20,.066)
    shadow(x,37.109,0,.742,.512,.33)
  }
  for(const h of [.031,3.119])stock(5.36,35.784,h,8.741,.117,.086,casing,971)
  stock(5.36,35.783,2.403,8.741,.117,.086,casing,971)
  stock(3.129,35.746,.814,2.342,.091,.088,casing,971)
  for(const x of [1.543,4.835,6.08,7.232]){
    stock(x,35.655,1.423,.55,.027,.338,casing)
    label(x<2?'A':x<5?'B':x<7?'C':'D',x,35.676,1.589,[0,1,0],.211,dark,.31)
  }
  flatBack(g)
  shadow(5.391,35.681,0,8.721,.243,.336)
}

function corridors(g){
  const {stock,panel,rod,label}=g
  for(const [y,Y,l] of [[0,5.221,2.37],[61.271,68.4,64.397]]){
    panel([-14.6,y,2.737],[27.8,0,0],[0,Y-y,0],[0,0,-1],[.214,.23,.228])
    for(const x of [-10.37,-6.76,-3.15,.46,4.07,7.68,11.29]){
      stock(x,l,2.571,1.264,.383,.166,iron)
      stock(x,l,2.546,1.169,.313,.031,[1.284,1.479,1.346],960)
    }
    for(const d of [-.21,0,.257])rod([-14,l+1.69+d,2.562],[12.68,l+1.69+d,2.56],.061,d===0?red:iron,40)
  }
  for(const [x,y,w,h] of [[-2.86,5.08,3.126,2.702],[4.73,61.217,2.88,2.53]]){
    for(const d of [-1,1]){
      stock(x+d*(w*.5+.059),y+.078,.0,.146,.271,h,duck)
      for(let j=0;j<5;j++)stock(x+d*(w*.5+.091),y-.075,.154+j*.228,.154,.047,.118,casing)
    }
    stock(x,y+.079,.002,w,.304,.019,[.293,.281,.247],40)
  }
  for(const [x,y,k] of [[-.206,4.986,'STUDIO  4'],[2.26,61.068,'STAGE   DOOR']]){
    stock(x,y,1.364,1.451,.129,.404,iron)
    label(k,x,y-.081,1.566,face,.148,chalk,1.321,{emissive:true})
    stock(x,y,1.848,1.284,.197,.238,[.92,.043,.018],964)
    label('RECORDING',x,y-.111,1.971,face,.113,[.936,.721,.346],1.137,{emissive:true})
  }
  // Close on an ordinary service passage, in warm work lights.
  for(const x of [-7.879,-.181,3.497,7.17]){
    stock(x,68.126,.006,2.29,.19,2.358,iron)
    for(const s of [-1,1]){
      const u=x+s*.545
      stock(u,68.016,.031,1.078,.084,2.271,duck)
      stock(u,67.947,1.432,.53,.069,.542,casing)
      stock(u,67.906,1.477,.474,.023,.47,[.039,.056,.067])
      rod([x+s*.131,67.892,.861],[x+s*.131,67.892,1.291],.022,casing)
    }
  }
  stock(.317,61.437,.992,3.591,.131,1.261,plank)
  for(let i=0;i<6;i++)stock(-1.143+i*.529,61.521,1.561-.061*(i%3),.433,.062,.589,chalk)
  label('CALL    SHEETS',.318,61.529,1.301,[0,1,0],.141,dark,2.91)
}

export function buildStudio(room,api){
  const g=scenery(room,api),c=room.custom
  g.walls([.167,.178,.182],976)
  g.panel([-14.6,0,0],[27.8,0,0],[0,68.4,0],up,[.103,.115,.129],950,.643)
  g.panel([-14.6,0,7.6],[27.8,0,0],[0,68.4,0],[0,0,-1],[.043,.056,.061],20,1.24)
  corridors(g)
  sceneDock(g,c)
  servicePassage(g,room.exit*c.sign)
  buildGallery(g,c)
  drawFloor(g,c)
  kitchenSet(room,api,g)
  studioGear(g,c)
  backlot(g,c,api)
  kitchenGlass(g)
}

export const studioVS=`
  ${drawVS}
  ${backlotVS}`

export const studioFS=`
  ${drawFS}
  ${backlotFS}
  ${setFinish}
  if(kind==952){
    float z=P.z;
    float x=wing.x*P.x,y=P.y-wing.y;
    float across=abs(n.x)>.71?y:x;
    float crease=cos(11.06*across+.193*finish.b);
    float bright=smoothstep(.583,.981,crease);
    float uplight=exp(-.893*abs(z-.173)-1.21*abs(mod(across+.061,3.54)-1.77));
    c=vec3(.347+.396*facing+.249*crease+.188*finish.g-.091*muck);
    c*=.418+.626*smoothstep(.03,1.621,z);
    c*=.754+.591*bright;
    spec+=mix(vec3(.147,.039,.249),vec3(.016,.047,.097),step(23.62,y))*uplight*(.21+bright);
  }
  if(kind==960){
    c=vec3(.746+.254*facing);
  }
  if(kind==962){
    // Cropped monochrome image of the rostrum in the little CRT hoods.
    vec2 p=uv-.5;
    float lines=.83+.17*cos(uv.y*129.);
    float post=step(abs(p.x),.362)*step(abs(p.y-.127),.091);
    float lectern=step(abs(fract(p.x*3.47+.5)-.5),.251)*step(abs(p.y+.28),.105);
    float bars=.14+1.14*post+.73*lectern+.123*step(.37,abs(p.x));
    float finder=line(p.x,.006)*step(abs(p.y),.071)+line(p.y,.007)*step(abs(p.x),.056);
    c=vec3(lines*bars+finder+.086*hash(floor(uv*83.)));
  }
  if(kind==969){
    vec2 p=uv-.5;
    float x=wing.x*p.x+.5;
    float d=length(p);
    vec3 bar=vec3[7](vec3(.67,.66,.623),vec3(.69,.544,.041),vec3(.031,.431,.48),
      vec3(.034,.371,.114),vec3(.43,.031,.416),vec3(.392,.027,.016),vec3(.026,.058,.399))
      [int(clamp(x*7.,0.,6.))];
    float mask=1.-smoothstep(.414,.536,max(abs(p.x),abs(p.y))+.238*d*d);
    c=vec3(.917+.083*sin(uv.y*176.)+.033*hash(floor(uv*63.)));
    irradiance=mix(vec3(.016,.022,.031),bar*(uv.y<.164?.097:.593),mask);
    highlight(reflect(-v,n),.072,.194);
  }
  if(kind==963){
    float radius=length(uv-.5);
    c=vec3(.326+2.317*line(radius-.316,.037)+1.226*(1.-facing));
    float lobe=exp(-19.*length(uv-vec2(.337,.649)));
    spec+=vec3(.283,.476,.548)*(lobe+.163*line(radius-.237,.02));
    highlight(reflect(-v,n),.063,.31);
  }
  if(kind==964||kind==965){
    float t=takes.w;
    float run=smoothstep(.156,.237,t)-smoothstep(5.821,6.037,t);
    float hall=step(60.,P.y-wing.y);
    float call=1.-step(5.07,P.y-wing.y);
    float live=kind==964?mix(run,1.-hall,max(hall,call)):0.;
    if(kind==965){
      if(P.y-wing.y<12.)live=step(-.1,takes.x)*(1.-step(7.826,takes.x));
      else if(P.y-wing.y<32.)live=step(-.1,t)*(1.-run)*(1.-step(8.773,t));
      else live=step(.0,takes.z)*(1.-step(mechanism.w,takes.z));
    }
    c=vec3(.061+3.516*live);
    spec+=vec3(.639,.019,.011)*live*exp(-19.*dot(uv-.5,uv-.5));
  }
  if(kind==966){
    float ask=smoothstep(6.357,6.553,takes.x)-smoothstep(8.38,8.574,takes.x);
    c=vec3(.237+3.638*ask);
  }
  if(kind==973){
    vec2 q=vec2(abs(n.x)>.7?P.y-wing.y:P.x,P.z);
    vec2 paper=fract(q*vec2(4.35,3.98))-.5;
    float weave=length(paper*vec2(1.,.79));
    float seed=line(weave-.234,.018)+line(abs(paper.x)+abs(paper.y)-.456,.011);
    float lath=abs(paper.y)+abs(paper.x);
    vec3 petals=vec3(.099,.173,.108)*(1.-smoothstep(.079,.193,lath));
    vec3 pad=vec3(.161,.197,.167)*(seed+.61*line(abs(paper.x)-.424,.011));
    c=vec3(.823+.249*finish.g-.087*muck)-pad-petals;
    float corner=min(abs(wing.x*P.x-5.374),4.3);
    c*=1.-.487*smoothstep(3.606,4.249,corner)*smoothstep(34.79,35.481,P.y-wing.y);
    if(P.z<1.064)c*=vec3(.639,.74,.92);
  }
  if(kind==974){
    float stripe=line(fract(P.z*4.74)-.5,.146);
    c=vec3(.42+.47*facing+.117*finish.g-.227*stripe);
  }`
