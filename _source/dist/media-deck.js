import {fitting,domesticSeed} from './domestic.js'

// The carriage takes a full-size cassette. Dimensions are in metres.
// The case and the tape move on the same axis before the carriage drops.
// Each kind has a partner that uses an unmodified surface shader.
export const mediaVS=`
  if(kind>=390&&kind<=394){
    if(kind<=392){
      float take=smoothstep(.204,1.121,encounter);
      float seat=smoothstep(.979,1.223,encounter);
      P.y+=.104*take+.0014*seat;
      P.z-=.020*seat;
      local.y+=.104*take+.0014*seat;
      kind=kind==390?260:kind==391?20:129;
    }else{
      // Spring return on the cassette gate. The hollow stop comes
      // just before the second clack in the loading-motor recording.
      float lift=1.-smoothstep(1.11,1.31,encounter);
      float tap=smoothstep(1.31,1.36,encounter)*(1.-smoothstep(1.36,1.46,encounter));
      float a=lift*1.567+.079*tap;
      mat2 swing=mat2(cos(a),sin(a),-sin(a),cos(a));
      P.yz=gameBall.yz+swing*(P.yz-gameBall.yz);
      N.yz=swing*N.yz;
      kind=kind==393?260:129;
    }
  }`

export const mediaShader=`
  }else if(kind==395){
    // Lanced cooling slots in the pressed metal. Fade toward the
    // average opening area once a single slot stops resolving.
    vec2 grid=uv*vec2(23.,4.);
    float pitch=max(fwidth(grid.x),fwidth(grid.y));
    vec2 p=abs(fract(grid)-.5);
    float slits=(1.-smoothstep(.15,.26,p.x))*(1.-smoothstep(.349,.405,p.y));
    float dark=mix(slits,.317,smoothstep(.34,1.2,pitch));
    c=vec3(.919+.163*finish.g-.88*dark);
    highlight(reflect(-v,n),.134,.038*(1.-dark));
  }else if(kind==396){
    // Satin anodised fascia. A wider lobe follows horizontal tooling.
    vec3 warp=tex(patina,plane*vec2(.73,7.88));
    vec3 tooth=tex(carpet,plane*vec2(.79,15.2));
    float buff=clamp(1.13*tooth.g-.11*soil,.0,1.1);
    c=vec3(.938+.248*tooth.g+.107*warp.g-.146*muck);
    c*=1.+.139*n.z-.115*n.x;
    vec3 dir=normalize(n+vec3(.007,.01,.097)*(tooth.rgb-.49));
    highlight(reflect(-v,dir),.097+.106*buff,.106+.08*buff);
    spec+=vec3(.0057,.0064,.0066)*(.39+buff)+vec3(.026)*pow(1.-facing,3.);
  }else if(kind==397){
    // Soot on the flex, brushed clean only at the two plugs.
    c=vec3(.885+.23*finish.g);
    highlight(reflect(-v,n),.22,.013);
    spec=vec3(.007)*(.6+finish.g);
  }else if(kind==398){
    // Coloured acrylic over the VFD or the clear windows in a cassette.
    vec3 ray=reflect(-v,normalize(n+.007*(finish.gbr-.51)));
    float sky=smoothstep(.09,.579,ray.z);
    c=vec3(.682+.093*finish.g+.192*sky);
    highlight(ray,.075,.119+.106*pow(1.-facing,3.8));
    spec+=vec3(.009,.013,.016)*(.54+.72*sky);
  }else if(kind==399){
    // The timer lamp appears only once the transport is at rest.
    float lit=smoothstep(1.46,1.51,encounter);
    c=vec3(.035)+vec3(.21,1.04,.55)*lit;
    irradiance=vec3(1.);
`

const ink=[.012,.013,.014],pitch=[.005,.005,.006],carbon=[.037,.041,.046]
const grey=[.122,.13,.134],enamel=[.204,.218,.221],silver=[.467,.462,.428]
const bone=[.764,.748,.663],print=[.605,.608,.571],ivory=[.849,.796,.685]
const copper=[.466,.252,.058],red=[.495,.056,.025],blue=[.023,.085,.282]
const yellow=[.806,.489,.071],brass=[.842,.542,.179]
const tint=(c,a)=>c.map(x=>x*a)
const label={font:'regular',tracking:.051}
const angles=Math.PI*2

// All three brands share a 17-inch rack. The outer two share the same
// front aperture tooling. A deck always returns with the same buttons.
export function transport(home){
  const jog=home.pattern<.54,compact=home.pattern>.796
  const w=compact?.396:.432
  const slot=jog?-.061:compact?-.001:-.012
  const k=jog?.402:.46
  const hud={x:jog?.097:slot-.016,d:.413,z:jog?.458:.439,k}
  return {w,jog,compact,slot,hud,hinge:.495,front:.410}
}

// A stamped centre, cap and felt ring, seen through the shell window.
// All rotations and slipcase lean come from the room's furniture stream.
function wheel(o,u,d,z,r,tone,m,count=14){
  const center=o.put([u,d,z],[0,0,1],tone,m,.5,.5)
  for(let i=0;i<=count;i++){
    const a=angles*i/count,x=Math.cos(a),y=Math.sin(a)
    const v=o.put([u+r*x,d+r*y,z],[0,0,1],tone,m,.5+.5*x,.5+.5*y)
    if(i)o.quad(center,center,v-1,v)
  }
}
function cassette(o,x,d,z,tag,used,showTop,moving=false){
  const body=moving?390:260,face=moving?391:20,letter=moving?392:129
  const top=z+.025,front=d+.0516,w=.188,b=.103
  const paper=used?[.612,.57,.417]:[.872,.847,.761]
  o.box(x,d,z,w,b,.025,ink,body)
  o.panel(x,front,z+.002,.186,.021,carbon,body)
  o.panel(x-.004,front+.0004,z+.0032,.161,.018,ink,body)
  o.panel(x-.004,front+.001,z+.0041,.157,.016,paper,face)
  o.panel(x-.075,front+.0012,z+.0044,.011,.015,used?blue:red,face)
  o.text(tag,x-.004,front+.00155,z+.0126,.0086,carbon,.117,{...label,material:letter})
  o.panel(x+.08,front+.0008,z+.013,.008,.007,pitch,body)
  if(!showTop)return
  o.shelf(x,d-.043,top+.00042,.186,.013,carbon,body)
  o.shelf(x,d-.0352,top+.00048,.182,.0014,pitch,body)
  o.shelf(x,d+.003,top+.0003,.17,.056,pitch,body)
  for(const s of [-1,1]){
    const center=x+s*.054
    o.shelf(x+s*.062,d+.002,top+.0005,.043,.049,grey,moving?391:398)
    wheel(o,center,d+.002,top+.00081,.021,ink,body)
    wheel(o,center,d+.002,top+.00112,s===1?.0183:.017,print,face)
    wheel(o,center,d+.002,top+.00141,.0097,ink,body)
    if(!moving){
      wheel(o,center,d+.002,top+.00165,.0079,bone,20)
      for(let j=0;j<6;j++)wheel(o,center+.005*Math.cos(j*angles/6),d+.002+.005*Math.sin(j*angles/6),
        top+.0019,.00131,ink,260,5)
    }
  }
  o.shelf(x,d+.002,top+.0018,.079,.049,paper,face)
  o.shelf(x,d-.017,top+.0021,.076,.005,used?blue:red,face)
  o.stamp(tag,x,d+.004,top+.0026,.0072,pitch,.071,{...label,material:letter})
  o.stamp('T-120',x+.066,d+.038,top+.00061,.004,print,.023,{material:letter})
}

function push(o,x,d,z,w,h,tone,id=260){
  o.panel(x,d,z-h/2-.001,w+.0023,h+.0021,pitch,260)
  o.box(x,d+.0016,z-h/2,w,.0036,h,tone,id)
  o.panel(x,d+.00351,z+h/2-.0013,w-.0013,.0009,silver,396,.69)
}
function dial(o,x,d,z,r,body,cap){
  o.disc(x,d+.0009,z,r+.003,pitch,260,20)
  o.bar([x,d+.001,z],[x,d+.012,z],r,body,396,24)
  o.disc(x,d+.0124,z,r,cap,396,24)
  o.disc(x,d+.0129,z,r*.864,body,396,24)
  o.panel(x-r*.42,d+.0134,z+r*.374,.0016,r*.35,print,20)
}
function input(o,x,d,z,color){
  o.disc(x,d,z,.0064,ink,260,12)
  o.disc(x,d+.0006,z,.0056,color,260,12)
  o.disc(x,d+.0011,z,.0043,silver,396,12)
  o.disc(x,d+.0017,z,.0026,pitch,260,10)
}
function powerButton(o,x,d,z){
  o.disc(x,d,z,.0087,pitch,260,14)
  o.disc(x,d+.001,z,.0072,enamel,396,14)
  o.disc(x,d+.0015,z+.003,.0014,[.74,.026,.008],21,8)
}
export function tapeDeck(o,room,clock){
  const {home,returning}=room.custom
  const {w,jog,compact,slot,hud,hinge,front}=transport(home)
  const dark=jog?carbon:compact?grey:[.062,.065,.067],d=front
  const floor=.397,bottom=floor+.009,top=.507
  // Leave the entire swept volume free around the tape transport.
  for(const s of [-1,1])for(const y of [.088,.35])o.box(s*(w/2-.038),y,floor,.043,.036,.009,ink,260)
  o.contact(0,.225,floor,w,.323,.037,.81)
  o.box(0,.159,bottom,w,.226,.098,carbon,260,.003)
  o.box(0,.341,bottom,w,.138,.038,dark,260)
  o.box(0,.404,.444,w,.012,.016,dark,260)
  o.box(0,.341,hinge+.001,w,.138,top-hinge-.001,dark,260)
  o.box(0,.221,top-.003,w-.003,.373,.003,carbon,260)
  o.box(0,.273,.444,w-.008,.0016,.052,pitch,260)
  for(const s of [-1,1]){
    const e=s*w/2,i=slot+s*.102
    o.box((e+i)/2,.335,.444,Math.abs(e-i),.126,.052,dark,260)
    o.box((e+i)/2,.404,.46,Math.abs(e-i),.012,.036,dark,260)
    o.shelf(s*.134,.119,top+.0005,.109,.066,dark,395)
  }
  o.panel(0,d+.0004,.409,w-.005,.0028,grey,396)
  o.panel(0,d+.0005,.502,w-.006,.0014,enamel,396)
  o.panel(0,d+.0003,.405,w-.007,.0037,ink,260)
  const gate=returning?260:393,inkId=returning?129:394
  o.box(slot,d-.0005,.462,.201,.003,.033,carbon,gate)
  o.panel(slot,d+.0013,.465,.198,.027,compact?grey:dark,gate)
  o.text('VHS',slot,d+.0017,.478,.0091,bone,.036,{tracking:.029,material:inkId})
  o.text('4 HEAD   Hi-Fi',slot+.062,d+.0017,.473,.0044,print,.065,{...label,material:inkId})
  o.panel(slot,d+.0018,.463,.197,.00081,grey,gate)
  if(!returning)cassette(o,slot,.432,.464,'18 OCT 96',false,true,true)
  const x=hud.x,h=hud.z,k=hud.k
  o.panel(x-.004,d+.0006,h-.019,jog?.132:.174,jog?.068:.039,pitch,260)
  o.panel(x-.004,d+.0011,h-.016,jog?.128:.171,jog?.065:.035,carbon,398)
  clock(o,x,hud.d,h,k,false)
  o.panel(x-.047,d+.0031,h+.008,.0061,.0024,print,399)
  o.text('TIMER',x-.047,d+.0033,h+.002,.0031,print,.014,label)
  o.text('SP',x+(jog?.047:.06),d+.0033,h-.009,.0037,[.1,.52,.279],.009,{emissive:true})
  const left=-w/2+.028
  powerButton(o,left,d+.001,.439)
  o.text('POWER',left,d+.001,.453,.0033,print,.022,label)
  const name=compact?'MATSU':jog?'RIVERTON':'SABLE'
  o.text(name,left+.003,d+.001,.489,.0063,bone,.045)
  o.text('HQ',left,d+.001,.476,.0056,brass,.019)
  if(jog){
    dial(o,.184,d+.001,.46,.023,grey,silver)
    o.text('SHUTTLE',.184,d+.001,.491,.0037,print,.041,label)
    o.text('AUTO TRACKING',x+.016,d+.002,.488,.0038,bone,.065,label)
    o.text('MULTI SYSTEM',x-.028,d+.002,.488,.003,copper,.035,label)
    for(let i=0;i<3;i++)input(o,-.151+.016*i,d+.0008,.429,[yellow,bone,red][i])
    o.text('VIDEO   L    R',-.135,d+.001,.442,.0037,print,.048,label)
    for(let i=0;i<6;i++){
      const left=-.092+.021*i
      push(o,left,d+.001,.432,.0173,.0088,i===5?red:grey)
      o.text(['REW','PLAY','F.F','STOP','II','REC'][i],left,d+.001,.444,.00355,bone,.017,label)
    }
    for(let i=0;i<3;i++)push(o,.088+.027*i,d+.001,.42,.023,.0057,grey)
  }else{
    const right=w*.5-.041
    for(const s of [-1,1]){
      push(o,right+s*.015,d+.001,.484,.0248,.0092,grey)
      push(o,right+s*.015,d+.001,.463,.02,.012,s<0?grey:carbon)
    }
    for(let i=0;i<3;i++)input(o,right-.018+.017*i,d+.0008,.429,[yellow,bone,red][i])
    o.text('AV INPUT',right,d+.001,.441,.0031,print,.038,label)
    for(let i=0;i<3;i++)push(o,x+.058+i*.009,d+.004,.44,.006,.0072,grey)
  }
}

// A tuner, with amber station markings in the earlier cabinet and a
// bank of lit presets behind dark acrylic in the later one.
export function amplifier(o,home){
  const vintage=home.casework>.594,d=.393,z=.157,h=.127
  const plate=vintage?silver:grey,buttons=vintage?enamel:carbon
  for(const s of [-1,1])for(const y of [.12,.357])o.box(s*.157,y,.15,.052,.044,.007,ink,260)
  o.contact(0,.204,.15,.438,.364,.028,.78)
  o.box(0,.208,z,.433,.349,h-.002,carbon,260,.0036)
  o.box(0,d-.005,z+.003,.434,.012,h-.005,plate,396,.0016)
  o.panel(0,d+.0017,z+.006,.428,.003,ink,260)
  for(const s of [-1,1])o.shelf(s*.104,.173,z+h-.001,.162,.148,grey,395)
  const x=-.051
  o.panel(x,d+.0016,.218,.218,.05,ink,260)
  o.panel(x,d+.002,.221,.214,.044,carbon,398)
  const amber=[.913,.33,.041],words=vintage?carbon:print
  if(vintage){
    for(let j=0;j<=32;j++)o.panel(x-.096+j*.006,d+.0027,.233,.00064,j%4?.007:.014,print,20)
    for(let j=0;j<5;j++)o.text(''+(88+j*5),x-.096+j*.048,d+.003,.255,.0048,bone,.02,label)
    o.panel(x+.026,d+.0032,.224,.0011,.037,red,260)
  }else{
    o.text('FM   91.80',x-.033,d+.003,.244,.0115,amber,.087,{...label,emissive:true})
    for(let j=0;j<7;j++){
      o.panel(.001+j*.006,d+.0031,.239,.0047,.006+j*.0015,j<5?amber:red,21,.58)
      o.panel(.001+j*.006,d+.0031,.231,.0047,.003,print,260)
    }
  }
  o.text('STEREO RECEIVER',-.108,d+.0018,.274,.004,words,.119,label)
  o.text('VOLUME',.166,d+.0018,.267,.0043,words,.042,label)
  for(let j=0;j<7;j++){
    const u=-.136+.026*j
    push(o,u,d+.002,.191,.022,.009,buttons,396)
    o.text(['PHONO','VIDEO','TV','TAPE','AUX','TUNER','CD'][j],u,d+.002,.205,.0037,words,.021,label)
  }
  for(const [u,r,Z] of [[-.19,.011,.189],[.081,.01,.194],[.112,.01,.194],[.166,.032,.221]]){
    dial(o,u,d+.002,Z,r,plate,silver)
  }
  for(const s of [-1,1])input(o,.094+s*.011,d+.002,.24,s>0?red:bone)
  powerButton(o,-.19,d+.0016,.246)
}

// Replace cassettes on top of the plinth one at a time. The footprint
// of each stays inside its support polygon or on the previous case.
export function stackVHS(o,x,d,z,room,seed,upper=false){
  const r=domesticSeed(seed),{day}=room.custom.home
  const {clutter,disorder}=room.profile
  const count=upper?1+Math.floor(clutter*1.26+r()*.71):1+Math.floor(clutter*3.23+r()*1.34)
  const first=room.custom.returning&&upper?'18 OCT 96':'AUG '+day
  let u=x,y=d
  for(let i=0;i<count;i++){
    const tag=i===count-1?first:i%2?'120':'COPY '+(i+1)
    cassette(o,u,y,z,tag,r()<.47,i===count-1)
    z+=.025
    u+=disorder*(r()-.5)*.021
    y+=disorder*(r()-.5)*.009
  }
  o.contact(x,d,z-count*.025,.192,.106,.017,.679)
}

export function remoteControl(api,point,angle,home){
  const o=fitting(api,point[0],point[1],Math.sin(angle),-Math.cos(angle),point[2])
  const plastic=home.pattern>.85?[.455,.443,.406]:carbon
  o.contact(0,.001,0,.053,.182,.014,.571)
  o.box(0,0,0,.058,.191,.014,ink,260,.0052)
  o.box(0,0,.012,.059,.19,.01,plastic,260,.0038)
  o.box(0,-.093,.008,.049,.008,.011,ink,398,.0028)
  o.shelf(0,-.012,.0222,.05,.122,carbon,260)
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const u=(j-1)*.0156,d=-.056+.014*i
    o.turn(u,d,.0224,[[.005,0],[.0045,.0029],[.00382,.0037],[0,.00371]],
      i>3?ink:grey,260,8,.794)
    if(i<=2)o.stamp(''+(i*3+j+1),u,d,.0265,.0031,bone,.0065,label)
  }
  for(const side of [-1,1]){
    o.box(side*.015,.028,.0225,.011,.03,.004,ink,260,.0014)
    for(const s of [-1,1])o.stamp(s>0?'-':'+',side*.015,.028+s*.01,.02693,.0043,bone,.0084,label)
  }
  wheel(o,-.017,-.079,.0228,.0058,red,260,10)
  for(const s of [-1,1])o.shelf(s*.013,.066,.0225,.017,.0078,grey,260)
  o.stamp('RIVERTON',0,.08,.0225,.0044,home.pattern>.85?ink:bone,.041)
}
