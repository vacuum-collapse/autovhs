// Clerical stations. All origins sit on a supporting plane. +X is right
// when looking at an object from -Y. A station may be turned as a unit.
import {lotBasis} from './lot-basis.js'
import {lotProfiles} from './lot-office.js'
const {bridge,cap,sweep,skin,slab,post}=lotProfiles
const {plus,minus,rotate,scale,cross,unit,spin}=lotBasis
const {PI,sin,cos,sqrt,abs}=Math
const tau=2*PI,both=[-1,1],X=[1,0,0],Y=[0,1,0],Z=[0,0,1]
const rows=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const cloth=['#425965','#717473','#4c6352','#833939','#534959','#366964']
const vinyl=['#4b372a','#37534d','#3f4754','#6f3731','#302f2c','#806c52']
const laminate=['#ab7950','#885832','#a79373','#814e3b','#665242','#b4865e']
const cream=['#cac5b4','#c9c5b7','#c3bcaa','#c5c4bc']
const moulding=['#454441','#303734','#414244','#292826']
const top=.742,cartTop=.921
const workstationGlass=[-.045,-.081,.343,.271,.204]
const videoGlass=[-.027,-.237,.247,.382,.286]

function model(id,kind,size,mass,colors,cells,draw,com){
  return {id,kind,size,mass,colors,cells,draw,com:com||[0,0,size[2]/2]}
}
const seatFeet=(x,y,w,d,h)=>both.flatMap(s=>both.map(t=>[s*x,t*y,h/2,w,d,h]))
const depositCells=[
  [-.14,.161,.093,.31,.18,.184],[.138,.079,.084,.093,.111,.168],
  [.15,-.125,.008,.288,.215,.016],[.207,.024,.044,.091,.17,.088]
]
export const clericalLots=[
  model('task-chair','chair',[.62,.62,.904],11,cloth,[
    [0,0,.071,.586,.578,.142],[0,.015,.247,.093,.092,.288],
    [0,-.015,.423,.462,.442,.096],[0,.204,.751,.42,.212,.306],[0,.206,.508,.077,.136,.328],[0,.021,.365,.202,.24,.046],[.139,-.125,.328,.178,.111,.075]
  ],taskChair,[0,.035,.43]),
  model('visitor-chair','chair',[.578,.608,.836],9,vinyl,[
    ...both.flatMap(s=>[[s*.267,-.004,.022,.044,.596,.044],
      [s*.267,-.245,.258,.044,.107,.456],[s*.265,.018,.537,.048,.464,.264]]),
    [0,-.034,.43,.544,.496,.072],[0,.217,.636,.50,.174,.4],[0,.267,.015,.526,.072,.03]
  ],visitorChair,[0,.045,.434]),
  model('hearing-chair','armchair',[.59,.608,.902],13,vinyl,[
    ...seatFeet(.238,.208,.062,.105,.424),[0,-.018,.423,.548,.49,.084],
    [0,.222,.677,.554,.164,.45],...both.map(s=>[s*.267,-.014,.566,.056,.506,.222])
  ],hearingChair,[0,.031,.439]),
  model('typing-desk','desk',[1.52,.78,top],44,laminate,[
    [0,0,.723,1.52,.78,.038],...both.map(s=>[s*.703,0,.352,.04,.692,.704]),
    [0,.304,.487,1.372,.036,.434],[-.487,-.055,.472,.397,.628,.464]
  ],typingDesk,[-.117,.04,.529]),
  model('hearing-table','desk',[1.83,.75,top],51,laminate,[
    [0,0,.723,1.83,.75,.038],...seatFeet(.835,.301,.056,.055,.704),
    [0,.305,.49,1.645,.055,.424],[0,-.303,.658,1.64,.045,.093],
    ...both.map(s=>[s*.835,0,.644,.043,.594,.093])
  ],hearingTable,[0,.058,.576]),
  model('meeting-table','desk',[2.4,1.02,top],83,laminate,[
    [0,0,.722,2.4,1.02,.04],...both.flatMap(s=>[
      [s*.733,0,.351,.066,.70,.702],[s*.733,0,.35,.395,.072,.7]
    ]),[0,0,.586,1.468,.054,.21]
  ],meetingTable,[0,0,.557]),
  model('waiting-beam','sofa',[1.83,.66,.86],41,vinyl,[
    ...both.flatMap(s=>[[s*.591,0,.033,.052,.636,.066],[s*.591,0,.193,.055,.07,.312]]),
    [0,.034,.326,1.776,.084,.11],[0,-.04,.412,1.82,.55,.11],
    [0,.221,.63,1.82,.218,.46],...both.map(s=>[s*.89,-.018,.482,.05,.462,.324])
  ],waitingBeam,[0,.024,.434]),
  model('slip-counter','desk',[1.44,.62,1.03],67,laminate,[
    [0,0,1.007,1.44,.62,.046],[0,.015,.49,1.015,.431,.98],
    [0,.015,.048,1.1,.434,.096],[0,0,.985,1.372,.566,.04]
  ],slipCounter,[0,0,.572]),
  model('deposit-tray','file',[.6,.502,.185],2.2,moulding,depositCells,depositTray,[0,.068,.069]),
  model('loose-pen','file',[.6,.502,.185],2.2,moulding,depositCells,
    (g,lod)=>depositTray(g,lod,true),[0,.068,.069]),
  model('av-cart','cabinet',[.66,.6,cartTop],21,moulding,[
    [0,0,.899,.66,.6,.044],[0,0,.492,.66,.6,.045],[0,0,.145,.66,.6,.047],
    ...seatFeet(.268,.244,.117,.102,.887),[0,.04,.57,.435,.346,.12],
    [0,.252,.523,.399,.087,.708],[-.17,.245,.663,.242,.042,.08]
  ],avCart,[0,.014,.45]),
  model('av-monitor','box',[.554,.504,.455],24,moulding,[
    [0,-.122,.232,.554,.23,.446],[0,.1,.238,.544,.274,.429],
    [0,-.003,.014,.436,.377,.028],[-.064,.231,.079,.077,.042,.158]
  ],avMonitor,[0,-.075,.205]),
  model('pc-terminal','box',[.608,.692,.516],23,cream,[
    [-.045,.128,.057,.414,.426,.114],[-.045,.118,.15,.23,.192,.076],
    [-.045,.015,.342,.374,.192,.348],[-.045,.218,.348,.358,.258,.33],
    [-.048,-.24,.023,.47,.193,.046],[.226,-.229,.02,.092,.136,.04],
    [.189,.096,.018,.146,.485,.035],[.068,.339,.174,.091,.012,.27]
  ],terminal,[-.045,.102,.198]),
  model('electronic-typewriter','box',[.414,.362,.292],5.5,cream,[
    [0,0,.034,.405,.362,.068],[0,.064,.089,.414,.218,.079],
    [0,.126,.21,.252,.089,.164]
  ],typewriter,[0,.055,.067]),
  model('multi-line','box',[.256,.246,.107],1.18,cream,[
    [0,0,.034,.244,.234,.068],[-.076,0,.075,.069,.235,.064]
  ],telephone),
  model('in-tray','file',[.272,.363,.145],1.7,moulding,[
    [0,0,.028,.272,.363,.056],[0,0,.119,.272,.363,.052]
  ],inTray),
  model('personal-effects','file',[.293,.219,.103],.46,['#456464','#764339','#4e546e','#b78e4f'],[
    [-.066,.004,.008,.161,.185,.016],[.077,.033,.0515,.138,.106,.103],
    [.066,-.059,.004,.097,.086,.008]
  ],effects,[.055,.019,.049]),
  model('china-cup','file',[.293,.219,.103],.38,['#e2dbca','#d6d8d1','#dfd1ca','#c7d6d0'],[
    [-.064,0,.006,.136,.212,.012],[.076,.042,.0515,.139,.092,.103],
    [.042,-.059,.002,.116,.093,.004]
  ],chinaCup,[.059,.028,.042]),
  model('dictation-unit','box',[.264,.367,.332],1.07,moulding,[
    [0,.037,.029,.264,.259,.058],[-.066,-.053,.196,.03,.255,.272]
  ],dictation,[-.023,.022,.067])
]
export const clericalByName=Object.fromEntries(clericalLots.map(item=>[item.id,item]))

// A planning pass can reserve a complete station without building any
// meshes. The seated edge faces -Y on both hearing desks and typing desks.
export const clericalBounds={
  typing:[-.76,-1.08,.76,.39],hearing:[-.915,-1.13,.915,.375],
  waiting:[-.915,-.33,.915,.33],bank:[-.72,-.31,.72,.31],
  trolley:[-.33,-.30,.33,.30],visitor:[-.305,-.33,.305,.33],
  armchair:[-.305,-.33,.305,.33],task:[-.33,-.33,.33,.33],
  meeting:[-1.2,-1.26,1.2,1.26]
}

function random(seed){
  let n=seed|0
  return ()=>{
    n=(n+0x9e3779b9)|0
    let x=Math.imul(n^(n>>>16),0x21f0aaad)
    x=Math.imul(x^(x>>>15),0x735a2d97)
    return ((x^(x>>>15))>>>0)/4294967296
  }
}

function screen(index,{origin,axes},[x,y,z,w,h]){
  const right=axes[0],normal=scale(axes[1],-1),up=axes[2]
  const center=plus(origin,rotate(axes,[x,y-.0018,z]))
  const points=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>
    plus(center,plus(scale(right,u*w*.5),scale(up,v*h*.5))))
  return {index,center,normal,right,up,w,h,points}
}

// Every item is directly usable by lotStream.place after the room adds
// its transform and irradiance. Seed the suite once per run of matching
// furniture. Each desk retains its own chair posture and accessories.
export function clericalStation(kind,seed,profile={},options={}){
  const bounds=clericalBounds[kind]?.slice()
  if(!bounds)throw Error('Unknown clerical station '+kind)
  const items=[],screens=[]
  let height=0,look=null
  const d=profile.disorder??.43,c=profile.clutter??.5
  const rng=random(seed),tint=random(seed^0x2a1325)
  const watch=options.effects==='china-cup'||(options.effects==null&&random(seed^0x7d46121)()<.38)
  const effectsName=watch?'china-cup':'personal-effects'
  const wiggle=k=>(2*rng()-1)*k*(.12+.88*d)
  const suite=random(options.suite??seed),wood=suite(),fabric=suite()
  function put(name,x=0,y=0,z=0,a=0){
    const item=clericalByName[name],colors=item.colors
    const tone=colors===laminate?wood:colors===cloth||colors===vinyl?fabric:tint()
    const color=colors[Math.floor(tone*colors.length)]
    const entry={item,origin:[x,y,z],axes:spin([0,0,a]),color,id:tint(),shade:z?.988:1,contacts:[]}
    if(name==='pc-terminal'||name==='av-monitor'){
      const lens=screen(items.length,entry,name==='pc-terminal'?workstationGlass:videoGlass)
      screens.push(lens)
      look=lens.center
    }
    items.push(entry)
    height=Math.max(height,item.size[2]+z)
    return entry
  }
  // The two contact vec4s normally contain radial areas. A negative
  // first radius selects a stationary support shape instead. The desk
  // only needs three sines and the offset of one loose cluster.
  const sineYaw=p=>p.axes[0][1]
  function extras(desk,x,y,a){
    const group=put(effectsName,x,y,top,a)
    desk.contacts.push([x,y,sineYaw(group),watch?2:1])
  }
  switch(kind){
    case 'typing':{
      const machine=options.machine??'crt'
      const desk=put('typing-desk'),load=[2,2,2,-3]
      desk.contacts.push(load)
      if(options.chair!==false)put('task-chair',.118+wiggle(.064),-.614+wiggle(.066),0,PI+wiggle(.216))
      if(machine==='crt'){
        load[0]=sineYaw(put('pc-terminal',.074,.003,top,wiggle(.057)))
        load[3]=-1
      }else if(machine==='typewriter'){
        load[0]=sineYaw(put('electronic-typewriter',.063,-.116,top,wiggle(.094)))
        load[3]=-2
        look=[.063,.014,top+.219]
      }else if(machine!=='empty')throw Error('Unknown typing machine '+machine)
      if(rng()<.72*c){
        load[2]=sineYaw(put('in-tray',-.526,.161,top,wiggle(.229)))
      }
      if(rng()<1.31*c){
        load[1]=sineYaw(put('multi-line',-.463,-.215,top,-.134+wiggle(.141)))
      }
      if(options.effects??rng()<.5*c){
        extras(desk,.565,-.125+wiggle(.056),.073+wiggle(.105))
        look??=[.57,-.113,top+.04]
      }
      break
    }
    case 'hearing':{
      const desk=put('hearing-table'),load=[0,0,0,-4]
      desk.contacts.push(load)
      for(const s of both){
        if(options.chair!==false)put('hearing-chair',s*.428+wiggle(.042),-.692+wiggle(.042),0,PI+wiggle(.149))
        load[s<0?0:1]=sineYaw(put('dictation-unit',s*.427,.057,top,s*.105+wiggle(.095)))
      }
      if(options.effects??rng()<.32*c)extras(desk,.026,-.175,wiggle(.296))
      look=[.371,-.12,top+.319]
      break
    }
    case 'meeting':{
      put('meeting-table')
      const seats=options.seats??6
      if(seats!==4&&seats!==6)throw Error('Meeting seats must be 4 or 6')
      for(const s of both){
        const mode=(s<0?options.front:options.back)??(s<0?'task':'visitor')
        if(mode==='empty'){
          bounds[s<0?1:3]=s*.51
          continue
        }
        if(mode!=='visitor'&&mode!=='task')throw Error('Unknown meeting seat '+mode)
        for(const x of seats===4?[-.592,.592]:[-.773,0,.773]){
          put(mode+'-chair',x+wiggle(.024),s*(.798+wiggle(.061)),0,(s<0?PI:0)+wiggle(.149))
        }
      }
      break
    }
    case 'bank':
      put('slip-counter').contacts.push([0,0,0,-5])
      for(const s of both)put(rng()<.72*d*c?'loose-pen':'deposit-tray',s*.343,.028,1.03)
      look=[-.266,.077,1.12]
      break
    case 'trolley':{
      const cart=put('av-cart')
      const monitor=put('av-monitor',0,0,cartTop,wiggle(.168))
      cart.contacts.push([sineYaw(monitor),0,0,-6])
      break
    }
    case 'visitor':put('visitor-chair');break
    case 'armchair':put('hearing-chair');break
    case 'task':put('task-chair');break
    case 'waiting':put('waiting-beam');break
  }
  return {items,bounds,height,screens,look:look??[0,0,height*.762]}
}

const darken=(c,k)=>[...c.slice(0,5),c[5]*k]
const trim=g=>g.paint('#33312f','rubber')
const chrome=g=>g.paint('#c6c3b9','chrome')
const brass=g=>g.paint('#bd945a','chrome')
const shell=g=>g.paint('#232225','steel')
const extent=(u,v)=>{const a=u**8,b=v**8;return a+b-a*b}
const whole=[-1,1],thirds=[-1,0,1],fifths=[-1,-.82,0,.82,1]
const rounds=[-1,-.91,-.61,0,.61,.91,1]
const radials=[-1,-.949,-.79,-.433,0,.433,.79,.949,1]

// A castering fork changes angle independently of the spoke. Wheels
// carry two rubber tyres and a dark space at the centre for the shank.
function castor(g,lod,x,y,yaw,r,tyre,fork,twin=true){
  if(lod===1){
    g.box([x,y,1.22*r],[r*1.94,r*1.54,r*2.44],tyre,0,[0,0,yaw])
    return
  }
  g.group([x,y,r],[0,0,yaw],()=>{
    const axle=(a,b,k,coat,sides=8,caps=true)=>g.rod([0,a*r,0],[0,b*r,0],r*k,coat,sides,caps)
    if(twin){
      for(const s of both)axle(s*.185,s*.81,1,tyre)
      g.box([r*.32,0,r*.593],[r*1.52,r*.433,r*1.64],fork)
    }else{
      axle(-.404,.404,1,tyre,12)
      for(const s of both){
        g.box([r*.303,s*.483*r,r*.497],[r*.623,.17*r,1.62*r],fork,0,[0,.443,0])
        axle(s*.553,s*.634,.182,fork,5)
      }
    }
  })
}

function taskChair(g,lod){
  const near=lod===0,far=lod===2
  const hard=g.paint('#323235','plastic'),metal=shell(g),tyre=trim(g),trimRing=chrome(g)
  const fabric=g.paint('#ffffff','fabric',1)
  // The rolled front edge drops away below the knees. The back is
  // narrower at the shoulders than at the raised lumbar bolster.
  const pan=(u,v,t)=>{
    const rim=extent(u,v)
    const x=.232*u*(1-.141*v**4-.037*v),y=-.022+.221*v*(1-.126*u**4)
    const crown=.471-.006*v-.011*(1-u*u)*(1-v*v)-rim*.039
    return [x,y,t*crown+(1-t)*(.375+.026*rim-.004*v)]
  }
  const pad=(u,v,t)=>{
    const x=.196*u*(1-.161*v**4-.061*v)
    const z=.751+.153*v*(1-.149*u**4)
    const y=.256+.033*v+.012*v**2-.051*u*u
      -t*(.092-.044*extent(u,v)+.01*(1-v*v)-.013*v)
    return [x,y,z]
  }
  const face=near?rounds:far?thirds:fifths,height=near?rounds:far?whole:thirds
  for(const f of [pan,pad])skin(g,f,face,near&&f===pan?fifths:height,fabric,hard,darken(fabric,.83),near&&darken(hard,.74))
  if(far){
    post(g,[0,0,.074],[0,0,.386],.036,.033,hard,false)
    post(g,[0,.167,.381],[0,.24,.714],.031,.02,hard,false)
  }else{
    g.box([0,.021,.365],[.203,.239,.045],metal)
    g.box([0,.166,.363],[.06,.142,.03],metal)
    post(g,[0,.214,.357],[0,.253,.697],.033,.013,hard)
    g.rod([0,0,.076],[0,0,.275],.034,hard,near?10:5)
    g.rod([0,0,.272],[0,0,.361],.022,trimRing,near?8:4,false)
    if(near){
      // Adjuster, lock washer, chair-back clamp and stippled hand lever.
      g.lathe([0,0,0],[[.038,.246],[.038,.265],[.039,.266],[.038,.276],[.024,.276]],tyre,8)
      g.rod([0,.231,.541],[0,.27,.541],.025,metal,8)
      g.rod([0,.258,.541],[0,.28,.541],.031,hard,8)
      g.rod([0,.274,.541],[0,.283,.541],.012,metal,4)
      const reach=[.158,-.123,.321]
      g.rod([.032,-.041,.36],reach,.006,trimRing,6,false)
      g.rod([.158,-.123,.321],[.213,-.159,.305],.016,hard,6)
    }
  }
  for(let i=0;i<5;i++){
    const a=PI*.5+i*tau/5
    g.group([0,0,0],[0,0,a],()=>{
      if(far){
        const ring=(x,z)=>[[x,-.024,z],[x,.024,z],[x,0,z+.061]]
        bridge(g,ring(.013,.081),ring(.276,0),hard)
        return
      }
      const branch=(x,w,z,t)=>[[x,-w,z],[x,w,z],[x,w,t],[x,-w,t]]
      const p=branch(.016,.03,.075,.137),q=branch(.285,.017,.053,.096)
      if(near){
        const k=branch(.245,.019,.058,.104)
        bridge(g,p,k,hard);bridge(g,k,q,hard);cap(g,q,hard)
      }else bridge(g,p,q,hard)
      castor(g,lod,.261,0,[.48,.88,-.43,-.64,1.48][i],.025,tyre,metal)
    })
  }
}

// One continuous chromed tube from the end of each arm to a U-shaped
// runner. Short bridge pieces support the sling and protect the braid.
function visitorChair(g,lod){
  const near=lod===0,far=lod===2
  const tube=g.paint('#a8a6a2','chrome'),pad=g.paint('#ffffff','vinyl',1),grip=trim(g),edge=darken(pad,.644)
  const seat=(u,v,t)=>[
    .254*u*(1-.042*v**6),-.034+.238*v*(1-.037*u**6),
    .394+.021*u*u-.009*v+t*(.054-.031*extent(u,v))-.004*v*v
  ]
  const back=(u,v,t)=>[
    .243*u*(1-.069*v**6),.245+.048*v-.036*u*u-t*(.055-.028*extent(u,v)),
    .669+.167*v*(1-.071*u**6)
  ]
  if(far){
    g.box([0,-.028,.432],[.52,.484,.054],pad,0,[-.061,0,0])
    g.box([0,.218,.666],[.488,.058,.332],pad,0,[-.276,0,0])
  }else{
    for(const f of [seat,back])skin(g,f,near?rounds:fifths,
      near?fifths:thirds,pad,edge,darken(pad,.865),near&&grip)
  }
  for(const s of both){
    const x=.269*s
    if(far){
      const a=[x,.267,.015],b=[x,-.266,.015],c=[x,-.217,.443],d=[x,.199,.427]
      const e=[x,.216,.635],f=[x,-.192,.635]
      for(const [p,q] of [[a,b],[b,c],[c,d],[d,e],[e,f]])g.rod(p,q,.017321,tube,3,false)
      continue
    }
    const route=near?[
      [-.194,.621],[-.165,.647],[.166,.647],
      [.215,.613],[.236,.57],[.233,.488],[.193,.438],[.14,.422],
      [-.206,.432],[-.237,.427],[-.256,.406],[-.267,.359],[-.288,.085],[-.28,.051],
      [-.264,.03],[-.227,.019],[.239,.019]
    ]:[
      [-.179,.643],[.154,.643],[.234,.571],[.215,.463],[.139,.422],
      [-.231,.432],[-.268,.376],[-.279,.044],[-.217,.015],[-.18,.015],[.255,.015]
    ]
    sweep(g,route.map(([y,z])=>[x,y,z]),.015,tube,X,near?6:4,near)
    g.box([x,-.011,.653],[.04,.321,.029],grip,near?.006:0)
    g.rod([x,.137,.426],[s*.22,.269,.801],.0115,tube,near?7:4,false)
    if(near){
      for(const y of [-.202,.189])g.box([x,y,.007],[.03,.057,.014],grip)
      for(const z of [.558,.75]){
        const d=(z-.426)/.375,x=s*(.269-.049*d),y=.137+.132*d
        g.rod([s*.215,y-.01,z],[x+.009*s,y+.002,z],.0075,tube,5)
      }
    }
  }
  if(near){
    for(const y of [-.191,.125])g.rod([-.27,y,.418],[.27,y,.418],.01,tube,6,false)
    // 40 mm return bends at the two rear corners of the sled.
    sweep(g,[[-.269,.236,.019],[-.263,.264,.019],[-.238,.28,.019],
      [.238,.28,.019],[.263,.264,.019],[.269,.236,.019]],.015,tube,Z,6)
  }else g.rod([-.269,.255,.015],[.269,.255,.015],.015,tube,far?3:4,false)
}

// Lamination follows the tangent through the bend at the wrist. The flat
// section is the same at the front stile, hand rest and rear tenon.
function bentRail(g,x,w,h,path,coat){
  let P
  for(let i=0;i<path.length;i++){
    const [y,z]=path[i],a=path[i-1]??path[i],b=path[i+1]??path[i]
    const dy=b[0]-a[0],dz=b[1]-a[1],t=h/Math.hypot(dy,dz)
    const ring=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([u,v])=>[x+u*w,y-v*dz*t,z+v*dy*t])
    if(P)bridge(g,P,ring,coat);else cap(g,ring,coat,true)
    P=ring
  }
  cap(g,P,coat)
}

function hearingChair(g,lod){
  const near=lod===0,far=lod===2
  const pad=g.paint('#ffffff','leather',1),piping=darken(pad,.57)
  const frame=g.paint('#7c4728','wood'),postWood=g.paint('#7c4728','upright'),returnWood=darken(frame,.78)
  const pin=brass(g)
  const seat=(u,v,t)=>[
    .238*u*(1-.073*v**6-.023*v),-.024+.239*v*(1-.07*u**6),
    .391-.006*v+t*(.063-.023*extent(u,v)+.008*u*u)
  ]
  const rear=(u,v,t)=>{
    const x=.243*u*(1-.042*v**6),z=.711+v*(.176-.019*u*u)
    const tuck=Math.exp(-((abs(u)-.466)**2)*527)*(1-v**4)
    const y=.244+.043*v-.024*u*u+.003*v*v
      -t*(.074-.033*extent(u,v)-.012*tuck)
    return [x,y,z]
  }
  if(far){
    g.box([0,-.024,.423],[.498,.446,.09],pad)
    g.box([0,.222,.715],[.49,.062,.357],pad,0,[-.241,0,0])
  }else{
    skin(g,seat,near?rounds:fifths,near?fifths:thirds,pad,returnWood,pad,near&&piping)
    const us=near?[-1,-.923,-.558,-.466,-.395,0,.395,.466,.558,.923,1]:fifths
    skin(g,rear,us,near?fifths:thirds,pad,frame,pad,near&&piping)
  }
  for(const s of both){
    const x=s*.253
    if(far){
      post(g,[x,-.238,0],[x,-.142,.649],.025,.022,postWood,false)
      post(g,[x,.255,0],[x,.271,.88],.025,.022,postWood,false)
      g.box([x,0,.649],[.052,.404,.041],frame)
      continue
    }
    const coat=g.paint('#67412b','wood',0,.87)
    const front=[x,-.239,near?.012:0],back=[x,.245,near?.012:0]
    post(g,front,[x,-.196,.426],.021,.02,postWood)
    post(g,back,[x,.193,.425],.021,.02,postWood)
    post(g,[x,.193,.405],[x,.283,.876],.021,.021,postWood)
    bentRail(g,x,.023,.019,near?[
      [-.187,.416],[-.186,.561],[-.176,.6],[-.158,.623],
      [-.119,.645],[-.03,.654],[.118,.649],[.24,.65]
    ]:[[-.187,.416],[-.183,.611],[-.117,.648],[.24,.65]],frame)
    g.box([x,-.006,.403],[.038,.402,.055],returnWood)
    if(near){
      for(const [a,b] of [front,back])g.rod([a,b,0],[a,b,.015],.019,pin,7)
      for(const [y,z] of [[-.19,.398],[.194,.392],[.236,.651]]){
        g.rod([s*.271,y,z],[s*.276,y,z],.0075,pin,6)
      }
      post(g,[s*.221,.16,.414],[s*.221,.195,.596],.018,.016,coat)
      g.box([0,s*.199,.386],[.472,.033,.039],returnWood)
      g.box([x,.037,.675],[.054,.253,.022],pad,.009,[-.024,0,0])
    }
  }
  if(far)return
  const capRow=(t,b)=>{
    const [x,y,z]=rear(t,1,0)
    return [x*1.092,y-.024+.021*t*t,z+(b?.015:-.007)]
  }
  const span=near?rounds:thirds
  for(let i=1;i<span.length;i++){
    const p=span[i-1],q=span[i]
    const segment=u=>[plus(capRow(u,0),[0,-.021,0]),plus(capRow(u,0),[0,.021,0]),
      plus(capRow(u,1),[0,.021,0]),plus(capRow(u,1),[0,-.021,0])]
    bridge(g,segment(p),segment(q),frame)
  }
}

// Three replaceable, individually pressed slings on a single extruded
// aluminium beam. The bend has a smaller inside than outside radius.
function waitingBeam(g,lod){
  const near=lod===0,far=lod===2
  const pad=g.paint('#ffffff','vinyl',1),edge=darken(pad,.672)
  const frame=g.paint('#93908d','steel'),alloy=g.paint('#aeadac','chrome')
  const plug=trim(g)
  const sling=(u,v,t)=>{
    let y,z,a
    if(v<-.1){
      a=-.091
      y=.108+(v+.1)*.451
      z=.377-(v+.1)*.042
    }else if(v<.2){
      a=-.091+(v+.1)*(1.402/.3)
      y=.108+.075*(sin(a)+sin(.091))
      z=.377+.075*(cos(.091)-cos(a))
    }else{
      a=1.311
      y=.108+.075*(sin(a)+sin(.091))+(v-.2)*.139
      z=.377+.075*(cos(.091)-cos(a))+(v-.2)*.521
    }
    const bend=Math.max(0,(-v-.1)/.9),back=Math.max(0,(v-.2)/.8)
    const b=t*(.041-.016*extent(u,v))+.02*u*u
    // A taut sheet hooked over each end of the aluminium frame. Roll
    // the front edge under and give the load-bearing middle a slight sag.
    y+=.008*back+.013*back**12-.011*bend
    z+=.032*bend*bend-.054*bend**18-.011*back**18
    const corner=(bend**12+back**12)*u**8
    return [.284*u*(1-.048*corner),y-b*sin(a)-.007*corner*v,z+b*cos(a)-.005*back*corner]
  }
  for(const x of [-.597,0,.597]){
    g.group([x,0,0],null,()=>{
      skin(g,sling,near?fifths:far?whole:thirds,near?[-1,-.933,-.539,-.1,.041,.2,.602,.925,1]:far?thirds:[-1,-.1,.2,1],pad,edge,edge)
    })
  }
  g.box([0,.034,.326],[1.776,.084,.11],frame)
  for(const s of both){
    const x=s*.591
    if(far){
      post(g,[x,0,0],[x,.03,.337],.034,.107,frame,false)
      continue
    }
    post(g,[x,0,.037],[x,.034,.305],.025,.036,frame)
    g.box([x,0,near?.035:.027],[.056,.636,near?.038:.054],frame)
    if(near)for(const k of both)g.box([x,k*.266,.011],[.055,.065,.022],plug)
    if(near){
      for(const k of both){
        post(g,[x,k*.219,.045],[x,.034,.156],.018,.021,alloy,false)
      }
      const bolt=(y,z,r,x)=>cap(g,rows(8,j=>[s*x,y+cos(j*tau/8)*r,z+sin(j*tau/8)*r]),plug,s<0)
      bolt(.034,.326,.032,.8885)
      bolt(-.274,.441,.012,.9094)
      bolt(.296,.828,.012,.9094)
    }
    for(const j of [.2985,.891]){
      const route=near?[[-.296,.425],[-.267,.45],[-.092,.429],[.091,.398],[.156,.409],[.188,.441],[.24,.661],[.304,.85]]:
        [[-.289,.43],[.151,.39],[.308,.85]]
      if(near)bentRail(g,s*j,.018,.02,route,frame)
      else g.rod([s*j,.147,.378],[s*j,.295,.846],.021,frame,4,false)
      if(near)post(g,[s*j,.04,.35],[s*j,.04,.403],.021,.038,frame,false)
    }
    const end=s*.891
    bentRail(g,end,.017,.019,near?[
      [-.189,.416],[-.167,.521],[-.142,.574],[-.106,.592],[.187,.592]
    ]:[[-.194,.411],[-.127,.59],[.19,.59]],frame)
    if(near)mouldingX(g,end,.048,[[-.162,.601],[.183,.601],[.183,.619],[.051,.629],[-.121,.629],[-.166,.617]],plug)
    else g.box([end,.012,.613],[.048,.343,.033],plug)
  }
}

// Quarter-round corner segments and a series of edge profiles let the
// tabletop skin run right into its vinyl bumper or beveled wood nosing.
function tableTop(g,lod,w,d,h,levels,face,liner,r=.027){
  if(lod===2){
    slab(g,w,d,h+levels[0][0],-levels[0][0],levels[0][2],face,liner)
    return
  }
  const corners=lod===0?3:1
  const rim=(z,inset)=>rows(4*(corners+1),i=>{
    const j=Math.floor(i/(corners+1)),a=(j+(i%(corners+1))/corners)*PI*.5
    return [(j===1||j===2?-1:1)*(w*.5-r)+cos(a)*(r-inset),
      (j<2?1:-1)*(d*.5-r)+sin(a)*(r-inset),z+h]
  })
  let last
  for(const [z,inset,coat] of levels){
    const row=rim(z,inset)
    if(last)bridge(g,last,row,coat)
    else cap(g,row,liner,true)
    last=row
  }
  cap(g,last,face)
}
const woodSet=g=>[g.paint('#ffffff','wood',1),g.paint('#ffffff','upright',1)]

// A hanging file pedestal leaves an opening underneath instead of
// pretending the whole drawer stack extends to the floor.
function typingDesk(g,lod){
  const near=lod===0,far=lod===2
  const [grain]=woodSet(g),vinyl=trim(g),frame=g.paint('#474246','steel')
  const border=darken(grain,.693),lined=darken(frame,.536),shoe=darken(vinyl,.73)
  const levels=near?[[-.038,.004,border],[-.033,0,vinyl],[-.013,0,vinyl],
    [-.01,.002,shoe],[-.008,0,frame],[-.004,0,vinyl],[0,.004,grain]]:
    [[-.038,0,border],[0,0,vinyl]]
  tableTop(g,lod,1.52,.78,top,levels,grain,lined,.016)
  g.box([0,.304,.487],[1.376,.035,.434],lined)
  g.box([-.487,-.041,.47],[.386,.593,.46],frame)
  for(const s of both){
    const x=s*.703
    if(far){
      g.box([x,0,.352],[.04,.661,.704],frame)
      continue
    }
    g.box([x,.049,.374],[.036,.538,.661],frame)
    g.box([x,0,near?.037:.029],[.061,.692,near?.041:.058],frame)
    if(near){
      for(const y of [-.307,.307])g.rod([x,y,0],[x,y,.019],.023,shoe,8)
      for(const y of [-.219,.318])g.box([x,y,.372],[.04,.012,.648],vinyl)
      g.box([s*.722,.19,.376],[.005,.017,.625],lined)
      for(const y of [-.188,.286])g.rod([s*.72,y,.619],[s*.724,y,.619],.008,chrome(g),6)
      // A slotted cable plug is just below the top veneer.
      const ring=[s*.54,.294,top]
      g.lathe(ring,[[.031,0],[.03,.0004],[.023,.0004],[.022,.0001],[0,.0001]],vinyl,8)
    }
  }
  if(far){
    g.box([-.487,-.344,.47],[.365,.018,.44],grain)
    return
  }
  const front=darken(grain,.927),lip=darken(grain,.563)
  for(const [z,h] of [[.622,.133],[.399,.287]]){
    g.box([-.487,-.342,z],[.37,.024,h],front,near?.003:0)
    if(near){
      g.box([-.487,-.354,z+h*.5-.024],[.335,.004,.015],lip)
      g.box([-.487,-.36,z+h*.5-.018],[.34,.014,.006],frame)
    }
  }
  if(near){
    g.box([-.487,-.047,.701],[.414,.63,.009],lined)
    const lock=[-.357,-.357,.595]
    g.rod(lock,plus(lock,[0,.005,0]),.011,chrome(g),8)
    g.box([-.357,-.3574,.595],[.003,.001,.012],shoe)
    for(const z of [.282,.693])g.box([0,.314,z],[1.37,.031,.011],frame)
  }
}

// The writing surface is inlaid flush. No shimmering decal, and papers
// can share exactly the same support height as the microphone bases.
function inlay(g,width,depth,z,x0,x1,inset,veneer,mat){
  const A=width*.5,B=depth*.5
  const leaf=(a,b,c,d,coat)=>g.quad([a,c,z],[b,c,z],[b,d,z],[a,d,z],coat)
  const t=inset
  leaf(-A,A,-B,-t,veneer);leaf(-A,A,t,B,veneer)
  leaf(-A,-x1,-t,t,veneer);leaf(x1,A,-t,t,veneer);leaf(-x0,x0,-t,t,veneer)
  for(const s of both)leaf(s<0?-x1:x0,s<0?-x0:x1,-t,t,mat)
}

function hearingTable(g,lod){
  const near=lod===0,far=lod===2
  const [grain,stile]=woodSet(g),edge=darken(grain,.701),stem=darken(stile,.795)
  const gilt=brass(g),mat=g.paint('#3b3935','leather'),black=trim(g)
  const face=darken(grain,.856)
  g.box([0,0,far?.7225:.721],[1.83,.75,far?.039:.036],edge,near?.004:0)
  if(!far){
    g.box([0,0,.738],[1.818,.738,.006],grain)
    inlay(g,1.818,.738,top,.072,.786,.264,grain,mat)
  }
  g.box([0,.300,.492],[1.644,.027,.421],face)
  for(const s of both){
    if(near){
      // A brass ring and stepped foot keep the end grain off the carpet.
      for(const d of both){
        const x=s*.835,y=d*.301
        post(g,[x,y,.039],[x,y,.68],.026,.026,stile)
        g.box([x,y,.018],[.051,.051,.036],black)
        g.box([x,y,.039],[.055,.055,.017],gilt)
        g.box([x,y,.65],[.067,.067,.111],stem,.003)
      }
      g.box([s*.835,0,.644],[.039,.587,.093],face)
      g.box([s*.417,.318,.491],[.72,.012,.311],grain,.004)
      g.box([s*.417,.326,.491],[.678,.009,.268],edge)
      g.box([s*.417,.331,.491],[.659,.005,.248],grain)
    }else{
      for(const d of both)g.box([s*.835,d*.301,.352],[.055,.055,.704],stile)
    }
  }
  if(far)return
  g.box([0,-.301,.658],[1.64,.041,.093],face)
  g.box([0,.304,.296],[1.656,.046,.045],edge)
  if(near){
    g.box([0,-.323,.647],[1.611,.004,.004],gilt)
    g.box([0,.323,.673],[1.612,.006,.02],edge)
    for(const s of [-1,0,1])g.box([s*.789,.321,.493],[.036,.022,.37],stem)
  }
}

function meetingTable(g,lod){
  const near=lod===0,far=lod===2
  const [grain,stile]=woodSet(g),edge=darken(grain,.637),under=darken(grain,.439)
  const band=brass(g),glides=trim(g)
  const lip=near?[[-.04,.02,under],[-.036,.009,under],[-.029,0,edge],[-.018,0,edge],
    [-.017,.001,band],[-.015,.001,band],[-.014,0,edge],[-.006,0,grain],[0,.006,grain]]:
    [[-.04,.009,edge],[-.027,0,edge],[0,.002,grain]]
  tableTop(g,lod,2.4,1.02,top,lip,grain,under,.063)
  g.box([0,0,.586],[1.47,.049,.216],edge)
  for(const s of both){
    const x=s*.733
    if(far){
      g.box([x,0,.351],[.065,.692,.702],stile)
      g.box([x,0,.351],[.39,.068,.702],stile)
      continue
    }
    g.box([x,0,.363],[.06,.682,.68],stile,near?.006:0)
    g.box([x,0,.355],[.394,.071,.694],stile,near?.005:0)
    g.box([x,0,.025],[.066,.686,.043],under)
    g.box([x,0,.017],[.385,.066,.034],glides)
    if(near){
      for(const d of both){
        g.box([x,d*.339,.37],[.062,.02,.649],edge,.003)
        g.box([x,d*.349,.368],[.016,.002,.605],band)
        g.box([x,d*.283,.006],[.056,.107,.012],glides)
        g.box([x+d*.189,0,.357],[.021,.078,.678],edge,.004)
      }
      g.box([x,0,.697],[.407,.637,.015],under)
    }
  }
}

function slipCounter(g,lod){
  const near=lod===0,far=lod===2
  const [grain,stile]=woodSet(g),shadow=darken(grain,.575)
  const metal=brass(g),decoration=darken(metal,.677),edge=trim(g)
  const stone=g.paint('#dfdac9','ceramic'),pad=g.paint('#41514a','leather')
  g.box([0,.015,.526],[.984,.394,.907],stile,near?.007:0)
  g.box([0,.015,.048],[1.1,.434,.096],edge)
  g.box([0,0,.989],[1.372,.565,.048],shadow)
  g.box([0,0,far?1.0145:1.014],[1.44,.62,far?.031:.03],stone,near?.004:0)
  if(far)return
  inlay(g,1.432,.612,1.03,.024,.665,.274,stone,pad)
  g.box([0,.015,.099],[1.102,.438,.013],metal)
  g.box([0,0,.982],[1.375,.569,.012],metal)
  for(const s of both){
    const y=.015+s*.197
    for(const p of both){
      g.box([p*.441,y,.541],[.065,.035,.856],stile)
      if(!near)continue
      g.box([p*.441,y+s*.018,.55],[.018,.003,.757],decoration)
      g.box([p*.207,y,.538],[.368,.022,.729],shadow,.009)
      g.box([p*.207,y+s*.012,.538],[.339,.014,.696],stile,.005)
    }
    if(near){
      g.box([s*.49,.015,.539],[.021,.311,.751],shadow,.004)
      g.box([s*.502,.015,.539],[.014,.269,.704],stile,.004)
      for(const z of [.126,.951])g.box([0,y,z],[.917,.026,.027],grain)
    }
  }
}

function page(x,y,z,w,d){
  return [[x-w/2,y+d/2,z],[x+w/2,y+d/2,z],[x+w/2,y-d/2,z],[x-w/2,y-d/2,z]]
}
function panel(x,y,z,w,h){
  return [[x-w/2,y,z+h/2],[x+w/2,y,z+h/2],[x+w/2,y,z-h/2],[x-w/2,y,z-h/2]]
}
function marking(g,points,coat){g.quad(points[3],points[2],points[1],points[0],coat)}
const plastic=g=>g.paint('#ffffff','plastic',1)
const display=g=>g.paint('#242c2b','tube')
const lineInk=g=>g.paint('#48433b','print')
const section=(x,y,w,h,W,H)=>[(x-3)/(W-6),(y-3)/(H-6),(x+w-3)/(W-6),(y+h-3)/(H-6)]

// The keyboard is a single legible atlas plate at middle distance.
// Closer in, key rows rise separately and show their vertical skirts.
function keyboard(g,lod,key,w,d,z,a){
  const outer=key==='clerKeys'
  const W=outer?692:512,H=outer?256:164
  g.print(key,page(0,0,z,w,d),lod?.984:.719)
  if(lod)return
  const side=g.paint('#a6a191','plastic')
  function row(x,y,b,h,lift){
    const crop=section(x,y,b,h,W,H)
    const [u,v,U,V]=crop
    const front=k=>page(w*((u+U-1)/2),d*((1-v-V)/2),k,w*(U-u),d*(V-v))
    const low=front(z),high=front(z+lift)
    bridge(g,low.slice().reverse(),high.slice().reverse(),side)
    g.print(key,high,a,crop)
  }
  if(outer){
    for(let i=0;i<5;i++)row(16,75+i*29,435,28.6,.0062-.00028*i)
    for(const [x,b] of [[16,29],[73,116],[203.5,116],[334,116],[465,87]])row(x,31,b,29,.0065)
    row(465,75,87,58,.006)
    row(465,191,87,29,.0053)
    row(494,162,29,29,.0055)
    row(562,75,116,145,.0058)
  }else for(let i=0;i<5;i++)row(13.75,11.5+i*28.2,484.5,27.7,.0079-i*.0005)
}

// Both picture tubes have a rolled, separate bezel around a
// gently convex pane. Keep the centre tangent fixed through all LODs so
// a terminal event can use one stable, inset rectangle.
function tube(g,lod,tv,coat){
  const near=lod===0,far=lod===2
  const [x,y,z,w,h]=tv?videoGlass:workstationGlass
  const cx=tv?0:x,cz=tv?.238:.343
  const width=tv?.554:.374,height=tv?.434:.346,end=tv?.232:.333
  const face=display(g),black=trim(g),edge=darken(coat,.746),rear=darken(coat,.864)
  const hw=w*.53,hh=h*.54
  if(far){
    const length=end-y-.077
    g.box([cx,y+.002+length*.5,cz],[width,length,height],coat)
    g.box([cx,end-.047,cz],[width*.683,.094,height*.619],rear)
    marking(g,panel(x,y,z,w*1.014,h*1.015),face)
    return
  }
  const uGrid=near?fifths:thirds,vGrid=near?fifths:thirds
  const glass=(u,v)=>[x+u*hw*(1-.027*v**8),y+.0107*u*u+.0073*v*v,z+v*hh*(1-.037*u**8)]
  skin(g,glass,uGrid,vGrid,face)
  const contour=f=>[...uGrid.slice(0,-1).map(u=>f(u,-1)),
    ...vGrid.slice(0,-1).map(v=>f(1,v)),
    ...uGrid.slice(1).reverse().map(u=>f(u,1)),
    ...vGrid.slice(1).reverse().map(v=>f(-1,v))]
  const body=(d,a,b,r=.028)=>contour((u,v)=>[
    cx+u*a*width*.5*(1-r*v**8),d,cz+v*b*height*.5*(1-r*u**8)])
  const trimRing=(d,scale)=>contour((u,v)=>[
    x+u*hw*scale*(1-.027*v**8),d,z+v*hh*scale*(1-.037*u**8)])
  let prev=body(end,tv?.67:.63,tv?.623:.615)
  cap(g,prev,rear,true)
  const step=(next,c)=>{bridge(g,prev,next,c);prev=next}
  if(near){
    step(body(end-.019,tv?.72:.673,tv?.68:.661),rear)
    step(body(y+.159,.853,.832),rear)
    step(body(y+.124,.957,.961),rear)
    step(body(y+.12,.974,.972),edge)
  }
  step(body(y+.108,1,1),coat)
  if(near)step(body(y+(tv?.01:.004),1,1),coat)
  step(body(y+(tv?.004:0),tv?.984:.977,tv?.98:.981),coat)
  step(trimRing(y+(tv?.003:0),1.057),coat)
  if(near)step(trimRing(y+(tv?.005:.0042),1.024),edge)
  step(contour(glass),near?black:edge)
  if(!near)return
  // The set label sits on the back of the tapered shell, facing +Y.
  g.print('clerRating',panel(cx,end+.0006,cz-.017,-.119,.031),.729)
  const vent=section(111,6,113,36,512,52)
  for(const s of both){
    const p=(a,b)=>[cx+s*(width*.5+.0004),y+a,cz+b*height*.5]
    const strip=[p(.022,.546),p(.092,.546),p(.092,-.544),p(.022,-.544)]
    g.print('clerDrive',s>0?strip:[strip[1],strip[0],strip[3],strip[2]],tv?.044:.844,vent)
    // Slotted vents continue around the deep draw of the moulding.
    const wall=(t,v)=>[cx+s*(width*.5*(.853+(tv?-.133:-.18)*t)+.00031),
      y+.159+(end-.019-y-.159)*t,cz+v*height*.5]
    const grill=[wall(.16,.47),wall(.87,.47),wall(.87,.182),wall(.16,.182)]
    g.print('clerDrive',s>0?grill:[grill[1],grill[0],grill[3],grill[2]],tv?.045:.86,vent)
  }
}

function terminal(g,lod){
  const near=lod===0,far=lod===2
  const c=plastic(g),lower=darken(c,.77),rim=darken(c,.548)
  const cable=g.paint('#a5a18e','rubber')
  const [x,y]=workstationGlass
  g.box([x,.128,far?.057:.059],[.414,.426,far?.114:.11],c,near?.006:0)
  if(!near)g.box([x,.108,.142],[.213,.168,.058],rim)
  tube(g,lod,false,c)
  if(!far){
    g.box([x,.116,.004],[.369,.366,.008],rim)
    g.print('clerDrive',panel(x,-.0856,.073,.397,.053))
    if(near){
      g.lathe([x,.108,0],[[.119,.113],[.119,.124],[.08,.129],[.08,.141],[.12,.15],[.12,.172]],lower,9)
      g.box([x,-.085,.024],[.369,.005,.009],rim)
      g.box([x,.341,.068],[.371,.004,.064],rim)
      marking(g,panel(x,y-.0005,.197,.224,.022),lower)
      for(let i=0;i<5;i++)g.box([x-.056+i*.028,y-.002,.197],[.019,.005,.009],c)
      g.box([x+.144,y-.003,.205],[.022,.008,.015],lower)
      marking(g,panel(x+.12,y-.0009,.201,.006,.003),lineInk(g))
      g.print('clerDrive',panel(x-.142,y-.0009,.208,.035,.012),1,section(18,10,49,21,512,52))
      g.print('clerDrive',panel(-.147,.3436,.069,-.143,.053),.524,section(111,6,113,36,512,52))
      g.print('clerRating',panel(.002,.3436,.079,-.106,.029),.67)
      for(const [a,b] of [[.087,.072],[.111,.055],[.061,.037]]){
        g.box([a,.342,b],[.018,.007,.012],rim)
      }
      marking(g,panel(.06,.334,.301,-.038,.018),rim)
      sweep(g,[[.06,.332,.301],[.103,.343,.193],[.105,.342,.14],[.086,.343,.072]],.003,cable,X,4)
    }
  }
  // The key case is inclined at the front. Both the mouse and keyboard
  // leads return behind the desktop computer within its reserved depth.
  g.group([-.048,-.24,.01806],[.063,0,0],()=>{
    g.box([0,0,0],[.47,.193,.024],c,near?.003:0)
    if(!far)keyboard(g,lod,'clerKeys',.456,.172,.0126,.98)
  })
  if(!near)g.box([.232,-.237,.019],[.068,.114,.038],c)
  if(near){
    mouse(g,c,rim)
    for(const p of [
      [[.113,-.152,.019],[.134,-.113,.009],[.176,-.081,.003],[.194,.118,.003],
        [.189,.281,.003],[.169,.335,.021],[.113,.342,.059]],
      [[.232,-.181,.022],[.245,-.124,.005],[.231,-.053,.003],[.213,.013,.003],[.218,.202,.003],
        [.209,.306,.004],[.166,.34,.026],[.061,.342,.037]]
    ])sweep(g,p,.0027,cable,Z,4)
  }
}

function mouse(g,coat,groove){
  function dome(u,v,t){
    return [.232+.034*u*(1-.194*v**4),-.237+.057*v*(1-.136*u**4),
      t*(.042-.009*u*u-.017*v*v+.002*v)]
  }
  const co=[-1,-.82,0,.82,1]
  skin(g,dome,co,co,coat)
  const rim=t=>[...co.slice(0,-1).map(u=>dome(u,-1,t)),
    ...co.slice(0,-1).map(v=>dome(1,v,t)),
    ...co.slice(1).reverse().map(u=>dome(u,1,t)),
    ...co.slice(1).reverse().map(v=>dome(-1,v,t))]
  bridge(g,rim(0),rim(1),darken(coat,.876))
  for(const [a,b] of [[0,.82],[.82,1]]){
    g.quad(dome(-.018,a,1.016),dome(.018,a,1.016),dome(.018,b,1.016),dome(-.018,b,1.016),groove)
  }
  for(const u of [-.82,0])g.quad(dome(u,0,1.014),dome(u+.82,0,1.014),dome(u+.82,.026,1.014),dome(u,.026,1.014),groove)
}

function avMonitor(g,lod){
  const c=plastic(g),dark=trim(g),trimline=darken(c,.581)
  const near=lod===0,far=lod===2
  tube(g,lod,true,c)
  if(near){
    g.lathe([0,0,0],[[0,0],[.195,0],[.195,.012],[.173,.017],[.196,.021],[.205,.03],[.167,.044],[0,.044]],dark,16)
    const speaker=g.paint('#282726','rubber')
    g.box([.221,-.231,.237],[.072,.009,.351],trimline,.004)
    for(let i=0;i<18;i++){
      const z=.209+i*.0094
      marking(g,panel(.221,-.237,z,.055,.0043),speaker)
    }
    for(const [z,a] of [[.131,-.413],[.174,.712]]){
      g.rod([.221,-.23,z],[.221,-.236,z],.017,g.paint('#7b786f','steel'),12)
      g.rod([.221,-.2358,z],[.221,-.237,z],.0145,shell(g),12)
      g.group([.221,-.2373,z],[0,a,0],()=>marking(g,panel(0,0,.008,.002,.009),g.paint('#c2bca4','print')))
    }
    g.box([.222,-.233,.082],[.048,.008,.017],dark)
    g.print('clerRating',panel(.22,-.236,.106,.045,.0095),.6,section(7,7,93,15,192,48))
    marking(g,panel(.211,-.23732,.082,.01,.004),g.paint('#8a3820','plastic'))
    for(const [x,ink] of [[-.203,'#dcac49'],[-.18,'#b4b6a5'],[-.157,'#9b4036']]){
      g.rod([x,-.232,.057],[x,-.237,.057],.008,g.paint(ink,'plastic'),7)
      marking(g,panel(x,-.2374,.057,.006,.003),dark)
    }
    marking(g,panel(-.031,-.2375,.058,.06,.008),g.paint('#8a8275','print'))
    g.box([-.001,.228,.15],[.239,.017,.041],trimline)
    g.print('clerTag',panel(.084,.237,.15,-.062,.018),.75)
    for(const x of [-.088,-.055]){
      g.rod([x,.223,.149],[x,.237,.149],.01,chrome(g),8)
    }
    marking(g,panel(-.055,.2374,.149,-.009,.008),dark)
    // The short lead follows the swivel base down through a rubber eye.
    g.rod([-.088,.237,.149],[-.088,.248,.149],.0084,trimline,6,false)
    sweep(g,[[-.088,.245,.149],[-.087,.247,.139],[-.073,.245,.097],
      [-.071,.234,.049],[-.048,.217,.024],[-.046,.213,.001]],.0041,dark,X,5)
    g.lathe([-.046,.213,0],[[0,.0001],[.014,.0003],[.014,.002],[0,.002]],dark,9)
  }else{
    g.box([0,0,.013],[.365,.355,.026],dark)
    if(!far)g.box([.22,-.234,.252],[.056,.006,.283],trimline)
  }
}

function avCart(g,lod){
  const near=lod===0,far=lod===2
  const enamel=g.paint('#ffffff','steel',1),dark=trim(g),cap=darken(enamel,.718)
  const roller=g.paint('#272728','rubber'),fork=g.paint('#88857d','steel')
  const film=g.paint('#393838','plastic')
  const hardware=chrome(g)
  const shelves=far?[[.147,.044],[.499,.031],[.899,.044]]:[[.145,.047],[.492,.045],[.899,.044]]
  for(const [z,h] of shelves){
    g.box([0,0,z],[.66,.6,h],enamel,near?.004:0)
    if(near){
      for(const s of both)g.box([0,s*.297,z-.008],[.632,.006,.008],cap)
    }
  }
  for(const s of both)for(const d of both){
    const x=s*.287,y=d*.249
    if(far){
      g.box([x,y,.45],[.049,.049,.9],enamel)
      continue
    }
    g.box([x,y,.503],[.051,.051,.77],enamel)
    if(near){
      g.box([x,y,.115],[.083,.076,.022],fork)
      for(const z of [.184,.86])g.rod([x+s*.018,y,z],[x+s*.029,y,z],.0078,hardware,5)
    }
    castor(g,lod,x-.019*s,y-.005*d,-.42+.45*s+.56*d,.047,roller,fork,false)
  }
  if(far){
    g.box([0,.021,.573],[.43,.335,.117],film)
    return
  }
  // The recorder is captive between the second shelf and a rear service
  // loop. Leave the space below free for the cable when the cart rolls.
  g.box([0,.04,.57],[.434,.338,.11],film,near?.005:0)
  g.print('clerVCR',panel(0,-.1296,.571,.409,.101),.814)
  if(near){
    marking(g,panel(-.085,-.1299,.544,.207,.005),dark)
    for(const [x,w] of [[.171,.051],[.151,.019],[.184,.019]]){
      g.box([x,-.131,w>.03?.561:.587],[w,.005,.012],g.paint('#8f897e','plastic'))
    }
    g.box([-.17,.245,.663],[.242,.042,.08],cap)
    g.print('clerRating',panel(-.117,.2669,.666,-.106,.027),.85)
    g.print('clerTag',panel(.17,.2098,.588,-.066,.022),.731)
    for(const p of [
      [[-.002,.17,.881],[.004,.244,.837],[-.008,.263,.749],[-.058,.229,.69],[-.123,.207,.582]],
      [[.146,.21,.581],[.17,.268,.546],[.157,.274,.464],[.094,.262,.315],
        [.018,.267,.247],[-.091,.267,.248],[-.159,.265,.334],[-.166,.259,.54],[-.147,.242,.679]]
    ])sweep(g,p,.0056,dark,X,5)
    for(const x of [-.164,.164]){
      g.box([x,.264,.515],[.047,.042,.003],dark)
      g.box([x,.264,.469],[.047,.042,.003],dark)
    }
  }
}

// Extrude a convex side elevation. The contour starts low at the
// operator's side and walks around the outside counterclockwise in YZ.
function mouldingX(g,x,w,path,coat){
  const left=path.map(([y,z])=>[x-w*.5,y,z]),right=path.map(([y,z])=>[x+w*.5,y,z])
  bridge(g,left,right,coat)
  cap(g,left,coat,true);cap(g,right,coat)
}

function typewriter(g,lod){
  const near=lod===0,far=lod===2
  const hard=plastic(g),shell=darken(hard,.866),rim=darken(hard,.527)
  const black=trim(g),plate=g.paint('#f7f5eb','paper'),wire=chrome(g)
  const base=far?[[-.181,0],[.181,0],[.181,.119],[-.181,.045]]:
    [[-.167,.005],[.163,.005],[.179,.02],[.179,.101],[.164,.109],[-.174,.04],[-.181,.029],[-.181,.017]]
  mouldingX(g,0,.392,base,shell)
  const pitch=Math.atan(.205)
  g.group([0,-.093,.059],[pitch,0,0],()=>{
    g.box([0,0,0],[.36,.134,.009],near?rim:hard)
    if(!far)keyboard(g,lod,'clerType',.357,.128,.0049,1)
  })
  if(far){
    g.box([0,.001,.079],[.359,.044,.024],shell,0,[pitch,0,0])
    g.rod([-.207,.092,.102],[.207,.092,.102],.023,black,5,false)
  }else{
    g.box([0,0,.004],[.342,.297,.008],black)
    // Platen, return feed, hinged ribbon cover and the narrow LCD.
    g.box([0,.074,.096],[.355,.084,.013],black,0,[pitch,0,0])
    g.box([0,.147,.105],[.369,.064,.035],hard,near?.006:0)
    g.rod([-.192,.092,.105],[.192,.092,.105],.019,black,near?12:6,false)
    const cheeks=[[-.181,.029],[.178,.059],[.179,.11],[.161,.123],
      [.057,.122],[-.167,.058],[-.181,.046]]
    for(const s of both){
      mouldingX(g,s*.186,.023,cheeks,hard)
      g.rod([s*.189,.092,.106],[s*.207,.092,.106],.023,shell,near?16:6)
    }
    g.group([0,.01,.084],[pitch,0,0],()=>{
      g.box([0,0,0],[.35,.067,.017],hard,near?.003:0)
      g.print('clerLCD',page(0,0,.0089,.336,.039))
    })
    g.box([0,.111,.166],[.257,.008,.126],shell,0,[-.34,0,0])
  }
  if(near){
    g.rod([-.168,.065,.132],[.168,.065,.132],.0018,wire,8,false)
    for(const x of [-.137,-.072,.061,.142]){
      g.rod([x-.005,.065,.132],[x+.005,.065,.132],.0042,black,6)
    }
    for(const s of both){
      g.rod([s*.167,.065,.132],[s*.167,.018,.091],.0018,wire,6,false)
      g.box([s*.152,.058,.099],[.035,.035,.03],rim,.003)
      g.box([s*.186,-.078,.076],[.017,.043,.005],shell,0,[.28,0,0])
    }
    g.box([-.089,.047,.107],[.058,.026,.016],black,.003)
    g.print('clerRating',panel(.019,.1796,.066,-.141,.036),.79)
    g.box([-.137,.179,.048],[.036,.004,.013],rim)
    marking(g,panel(0,-.1811,.019,.366,.002),rim)
  }
  // The notice bends as it leaves the platen. The copy is only on the
  // front of the sheet, the back picks up light from behind the desk.
  const sheet=(u,v)=>[u*.106-.008,.073+(.065+.008*u*u)*(1-v)**1.39,
    .292-.181*v-.003*u*u]
  const us=near?fifths:whole,vs=near?[0,.55,.838,1]:whole.map(v=>(v+1)*.5)
  for(let i=1;i<us.length;i++)for(let j=1;j<vs.length;j++){
    const u=us[i-1],U=us[i],v=vs[j-1],V=vs[j]
    const patch=[sheet(u,v),sheet(U,v),sheet(U,V),sheet(u,V)]
    if(!far)g.print('clerMinutes',patch,1,[(u+1)*.5,v*.695,(U+1)*.5,V*.695])
    else marking(g,patch,plate)
    g.quad(...patch.map(p=>plus(p,[0,.0005,0])),plate)
  }
}

function telephone(g,lod){
  const near=lod===0,far=lod===2
  const ivory=plastic(g),lower=darken(ivory,.78),key=darken(ivory,.61)
  const cord=g.paint('#a09d8f','rubber')
  const pitch=Math.atan(.172)
  const side=far?[[-.106,0],[.106,0],[.106,.072],[-.106,.035]]:
    [[-.098,0],[.097,0],[.111,.014],[.111,.059],[.099,.071],
      [-.102,.036],[-.112,.028],[-.112,.012]]
  mouldingX(g,.005,.228,side,lower)
  g.group([.042,-.003,.0552],[pitch,0,0],()=>{
    g.box([0,0,0],[.155,.2,.01],ivory,near?.003:0)
    if(!far)g.print('clerPhone',page(.003,0,.0055,.146,.188),near?.728:1)
    if(near){
      function switches(x,y,w,h,t){
        const crop=section(x,y,w,h,200,256)
        const [u,v,U,V]=crop
        const pane=k=>page(.003+.073*(u+U-1),.094*(1-v-V),k,.146*(U-u),.188*(V-v))
        bridge(g,pane(.0056).reverse(),pane(t).reverse(),key)
        g.print('clerPhone',pane(t),1,crop)
      }
      switches(10,82,179,14,.0085)
      switches(143,102,47,143,.009)
      for(let j=0;j<4;j++)switches(11.6,102+j*36,117,34,.0105)
      marking(g,page(-.069,.018,.006,.003,.126),key)
    }
  })
  // Tapered handset with the earpiece standing higher on its cradle.
  const x=-.0715
  if(far){
    g.box([x,0,.073],[.059,.22,.038],ivory,0,[.124,0,0])
    return
  }
  g.box([x,0,.054],[.067,.137,.025],key,0,[pitch,0,0])
  const profile=near?[
    [-.112,.021,.036,.059],[-.107,.03,.028,.065],[-.086,.034,.027,.071],[-.067,.03,.032,.072],
    [-.054,.024,.044,.074],[-.036,.022,.063,.078],[.041,.022,.078,.092],
    [.058,.025,.066,.094],[.075,.033,.062,.1],[.098,.034,.063,.107],
    [.112,.029,.068,.106],[.117,.021,.079,.102]
  ]:[[-.111,.029,.03,.066],[-.076,.034,.033,.073],[-.04,.023,.058,.079],
    [.049,.023,.075,.096],[.08,.034,.062,.102],[.116,.03,.067,.107]]
  let last
  for(const [y,u,a,b] of profile){
    const r=near?.005:0
    const cut=near?[[x-u+r,y,b],[x+u-r,y,b],[x+u,y,b-r],[x+u,y,a+r],
      [x+u-r,y,a],[x-u+r,y,a],[x-u,y,a+r],[x-u,y,b-r]]:
      [[x-u,y,b],[x+u,y,b],[x+u,y,a],[x-u,y,a]]
    if(last){
      bridge(g,last,cut,ivory)
      if(near)for(const [i,j] of [[2,3],[6,7]]){
        const edge=(row,t)=>plus(plus(scale(row[i],1-t),scale(row[j],t)),[i===2?.00034:-.00034,0,0])
        g.quad(edge(last,.38),edge(last,.454),edge(cut,.454),edge(cut,.38),key)
      }
    }else cap(g,cut,ivory,true)
    last=cut
  }
  cap(g,last,ivory)
  if(near){
    // Wound lead, visible all the way down to the desk.
    const wire=rows(89,i=>[-.119+.0057*cos(i*PI*.5),-.085+.00162*i,.0075+.0057*sin(i*PI*.5)])
    sweep(g,wire,.00142,cord,Y,3)
    sweep(g,[[x,-.107,.045],[x,-.119,.043],[-.088,-.121,.024],
      [-.109,-.11,.011],wire[0]],.0019,cord,Z,5)
    sweep(g,[wire.at(-1),[-.12,.073,.008],[-.114,.088,.015],[-.104,.087,.031]],.0019,cord,Z,4)
    for(const s of both){
      const x=.005+.11423*s
      const line=[[x,-.105,.019],[x,.104,.032],[x,.104,.03],[x,-.105,.017]]
      marking(g,s>0?line:line.slice().reverse(),key)
    }
    for(const y of [-.055,.052])g.box([-.071,y,.058+y*.168],[.065,.017,.024],lower,.004)
    marking(g,panel(.026,.11155,.033,-.092,.018),key)
    g.print('clerRating',panel(.01,.112,.033,-.083,.019),.762)
  }else{
    sweep(g,[[x,-.104,.046],[-.117,-.101,.007],[-.118,.064,.007],[-.1,.083,.027]],.0057,cord,Z,4)
  }
}

function dictation(g,lod){
  const near=lod===0,far=lod===2
  const coat=plastic(g),dark=trim(g),trimline=darken(coat,.682),steel=shell(g)
  const felt=g.paint('#292a2b','fabric')
  const side=near?[[-.083,0],[.147,0],[.162,.014],[.162,.046],[.157,.057],
    [-.086,.037],[-.092,.031],[-.092,.007]]:
    [[-.092,0],[.162,0],[.162,.057],[-.092,.037]]
  mouldingX(g,0,.264,side,coat)
  const neck=near?[[.077,.047],[.077,.16],[.073,.195],[.062,.224],[.04,.245],
    [.014,.259],[-.043,.273],[-.117,.294]]:[[.077,.047],[.077,.211],[.028,.252],[-.117,.294]]
  const stem=-.072
  if(far){
    sweep(g,neck.map(([y,z])=>[stem,y,z]),.007,steel,X,3)
    g.rod([stem,-.115,.294],[stem,-.174,.312],.019,felt,5)
    return
  }
  sweep(g,neck.map(([y,z])=>[stem,y,z]),.0049,steel,X,near?8:5)
  g.group([stem,-.113,.292],[1.281,0,0],()=>{
    g.lathe([0,0,0],near?[[.005,0],[.01,.003],[.01,.014],[.016,.016],
      [.018,.027],[.018,.051],[.014,.06],[.01,.063],[0,.066]]:
      [[.009,0],[.016,.016],[.017,.059],[0,.065]],felt,near?10:6)
    if(near)g.lathe([0,0,0],[[.01,.007],[.011,.008],[.011,.011],[.01,.012]],chrome(g),8)
  })
  g.group([.042,.029,.049],[.082,0,0],()=>{
    g.box([0,0,0],[.159,.186,.014],trimline,near?.004:0)
    g.print('clerTape',page(0,0,.0077,.154,.174),1)
    if(near){
      for(let i=0;i<5;i++){
        const x=-.056+i*.028
        g.box([x,-.056,.0095],[.025,.033,.004],trimline)
        g.print('clerTape',page(x,-.056,.0118,.025,.033),1,section(11+i*34,118,32,33,192,162))
      }
      g.box([0,.034,.0083],[.142,.1,.004],steel)
      g.print('clerTape',page(0,.034,.0109,.138,.096),1,section(10,9,172,87,192,162))
    }
  })
  if(near){
    g.lathe([stem,.077,.047],[[.024,0],[.024,.012],[.015,.018],[.012,.03],[.005,.034]],steel,10)
    g.lathe([stem,.077,.111],[[.005,0],[.006,.002],[.006,.052],[.005,.054]],dark,7)
    for(let i=0;i<9;i++){
      const y=-.043+.0064*i
      marking(g,page(-.081,y,.045+.082*y,.053,.0033),dark)
    }
    g.print('clerRating',panel(.064,.1626,.03,-.097,.026),.772)
    g.box([-.092,-.066,.042],[.046,.026,.008],dark,0,[.082,0,0])
    g.box([-.103,-.066,.049],[.013,.018,.007],g.paint('#953e33','plastic'))
  }
}

function inTray(g,lod){
  const near=lod===0,far=lod===2
  const pan=plastic(g),edge=darken(pan,.73),wire=chrome(g)
  const paper=g.paint('#d6d2c2','paper'),buff=g.paint('#bf995e','paper')
  for(let i=0;i<2;i++){
    const y=i?.008:-.008,z=i*.08
    if(far){
      g.box([0,y,z+.024],[.27,.342,.048],pan)
      g.box([0,y,z+.049],[.244,.292,.012],paper)
      continue
    }
    const rim=[[-.172,.003],[.172,.003],[.172,.065],[-.124,.065],[-.172,.028]]
    g.group([0,y,z],null,()=>{
      g.box([0,0,.005],[.263,.344,.01],edge)
      g.box([0,.168,.034],[.26,.009,.059],pan)
      for(const s of both){
        mouldingX(g,s*.131,.01,rim,pan)
        if(near){
          // A shallow finger opening in the front return.
          g.box([s*.086,-.162,.014],[.086,.014,.028],pan,.003)
          g.rod([s*.131,-.121,.0618],[s*.131,.163,.0618],.003,wire,6,false)
        }
      }
      const top=.047-i*.004
      g.box([0,.017,.024],[.234,.29,.028],darken(paper,i?.89:.692))
      g.box([0,.008,(top+.038)/2],[.237,.299,top-.038],buff,0,[0,0,i?.012:-.02])
      if(near){
        for(const [x,p,a,h] of [[-.004,-.01,-.025,.00068],[.004,.003,.022,.00194]])
          g.box([x,p,top+h],[.218,.286,.0012],paper,0,[0,0,a])
        g.print('clerTag',page(.071,.155,top+.001,.073,.021))
      }
      g.group([i?.006:-.004,i?-.014:-.008,top+(near?.0028:.0005)],[0,0,i?.059:-.052],()=>{
        g.print('clerMinutes',page(0,0,0,.216,.279),i?1:.662)
        if(near&&i){
          const dark=trim(g)
          g.print('clerMessage',page(-.043,-.043,.0008,.064,.068),.947)
          g.box([-.068,.132,.003],[.031,.02,.006],dark)
          sweep(g,[[-.079,.136,.005],[-.076,.113,.008],[-.071,.102,.008],
            [-.065,.102,.008],[-.06,.113,.008],[-.057,.136,.005]],.001,wire,Z,4)
        }
      })
    })
  }
  for(const s of both){
    if(far)g.box([s*.127,.067,.067],[.013,.177,.09],pan)
    else for(const y of [-.088,.094]){
      g.rod([s*.131,y,.055],[s*.131,y,.091],.0045,wire,near?7:4,false)
      if(near)g.box([s*.131,y,.078],[.009,.012,.008],edge)
    }
  }
}

function effects(g,lod){
  const near=lod===0,far=lod===2
  const glaze=g.paint('#ffffff','ceramic',1),clay=g.paint('#d4cbb8','ceramic')
  const drink=g.paint('#4b2d1f','ceramic',0,.392),gold=brass(g),silver=chrome(g)
  const rim=g.paint('#4a342c','plastic')
  const base=[.069,.043,0]
  if(far){
    g.lathe(base,[[.034,0],[.043,.098],[.042,.103],[0,.103]],glaze,6)
    marking(g,page(-.066,.054,.001,.102,.062),g.paint('#cfb27a','paper'))
    return
  }
  g.lathe(base,near?[[0,0],[.032,0],[.034,.004],[.037,.005],[.04,.01],[.043,.098],[.042,.102],[.039,.103]]:
    [[0,0],[.037,0],[.043,.103],[.038,.103]],glaze,near?14:8)
  g.lathe(base,[[.039,.103],[.033,.052],[0,.052]],darken(clay,.737),near?14:8)
  g.rod([.069,.043,.053],[.069,.043,.055],.033,drink,near?12:7)
  const loop=near?[[.107,.087],[.127,.087],[.138,.077],[.139,.058],
    [.132,.04],[.108,.019]]:[[.107,.085],[.137,.079],[.137,.047],[.108,.025]]
  sweep(g,loop.map(([x,z])=>[x,.043,z]),.0068,glaze,Y,near?6:4)
  g.group([-.018,.044,.0004],[0,0,.043],()=>g.print('clerMessage',page(0,0,0,.076,.08)))
  g.group([-.077,.052,.0013],[0,0,-.157],()=>{
    g.box([0,0,-.0005],[.09,.054,.001],darken(clay,.726))
    g.print('clerPass',page(0,0,.0001,.089,.053))
  })
  // Folded wire spectacles. The two temples cross at different heights.
  g.group([-.068,-.038,.0022],[0,0,.23],()=>{
    for(const s of both){
      const n=near?16:7
      const ring=rows(n+1,i=>[s*.032+.026*cos(i*tau/n),.018*sin(i*tau/n),0])
      sweep(g,ring,.00175,rim,Z,near?4:3)
      if(!near)continue
      const h=.0085+s*.002
      const pad=s*.064
      sweep(g,[[s*.057,0,0],[pad,.002,.003],[pad,.006,h],
        [-s*.036,.013,h],[-s*.059,.006,h],[-s*.064,-.012,h]],.00146,rim,Z,4)
      g.rod([-.061*s,.004,h],[-.064*s,-.013,h],.0024,rim,5)
      g.rod([.011*s,.002,.002],[.011*s,-.005,.004],.0023,gold,5)
    }
    sweep(g,[[-.006,.002,0],[0,.006,.003],[.006,.002,0]],.00145,gold,Z,near?5:3)
  })
  // The keyring and two cut keys share one split loop.
  if(!near)return
  g.group([.087,-.052,.0016],[0,0,-.416],()=>{
    sweep(g,rows(14,i=>[.014*cos(i*tau/13),.014*sin(i*tau/13),0]),.00115,silver,Z,4)
    for(const [a,coat,h] of [[-.413,gold,.0006],[.427,silver,.0023]]){
      g.group([-.014*cos(a),-.014*sin(a),h],[0,0,a],()=>{
        g.rod([0,0,-.001],[0,0,.001],.01,coat,8)
        g.box([-.022,0,0],[.031,.007,.0021],coat)
        for(const [x,w] of [[-.022,.003],[-.029,.005],[-.035,.004]])g.box([x,.0046,0],[w,.0025,.0018],coat)
        g.rod([.004,0,.0008],[.004,0,.0013],.0028,rim,6)
      })
    }
  })
}

// The bank supplies retain the same footprint with the nib in its socket
// or left across the form. The bead chain has a distinct resting curve.
function depositTray(g,lod,loose=false){
  const near=lod===0,far=lod===2
  const hard=plastic(g),lip=darken(hard,.682),metal=brass(g),body=trim(g)
  const paper=g.paint('#e8e4d6','paper'),pad=g.paint('#725442','leather')
  const rack=-.139
  if(far){
    mouldingX(g,rack,.291,[[.068,0],[.249,0],[.249,.145],[.064,.054]],hard)
    for(let i=0;i<3;i++)g.box([rack,.099+i*.051,.076+.036*i],[.222,.032,.066],paper)
    g.box([.149,-.125,.003],[.268,.163,.006],paper)
    g.box([.138,.094,.009],[.071,.074,.018],metal)
    if(!loose)g.rod([.138,.094,.007],[.138,.037,.157],.007,hard,4)
    else g.rod([.099,-.168,.012],[.237,-.113,.012],.006,hard,4)
    return
  }
  g.box([rack,.157,.005],[.291,.181,.01],lip,near?.004:0)
  g.box([rack,.241,.077],[.286,.011,.141],hard)
  const rim=[[.065,.006],[.248,.006],[.248,.146],[.225,.146],[.065,.051]]
  const leaf=g.paint('#d6dbc0','paper')
  for(const s of both){
    mouldingX(g,rack+s*.14,.009,rim,hard)
    if(near){
      const x=rack+s*.14
      sweep(g,[[x,.064,.05],[x,.223,.145],[x,.247,.145]],.0024,metal,X,5)
    }
  }
  for(let i=0;i<3;i++){
    const y=.094+i*.051,z=.011+i*.035
    if(i>0)g.box([rack,y,z*.5],[.273,.05,z],lip)
    const w=i===1?.222:.204
    g.group([rack+(i===0?-.008:i===1?.004:.01),y+.008,z+.051],[-.261,0,0],()=>{
      g.box([0,0,0],[w,.021,.096],i===1?leaf:paper)
      if(near){
        g.box([0,-.0114,.0002],[w,.0016,.096],paper)
        for(const ay of [-.007,.001,.006]){
          marking(g,page(0,ay,.04826,w*.988,.0008),darken(paper,.727))
        }
      }
      g.print('clerSlip',panel(0,near?-.0126:-.0109,0,w,.096),1-i*.116)
    })
    for(const s of both){
      g.box([rack+s*.087,y-.025,z+.022],[.104,.006,.048],hard)
    }
    g.box([rack,y-.025,z+.013],[.073,.006,.03],hard)
    if(near)for(const s of both)g.box([rack+s*.087,y-.028,z+.044],[.1,.002,.003],metal)
  }
  g.box([.15,-.125,.0025],[.27,.169,.005],pad,near?.002:0)
  g.group([.15,-.125,.005],[0,0,loose?.074:-.01],()=>{
    g.box([0,0,.0011],[.218,.104,.0022],paper)
    g.print('clerSlip',page(0,0,.00256,.216,.102))
    if(near){
      g.box([-.001,.055,.003],[.088,.017,.006],body)
      g.box([-.001,.053,.0065],[.053,.014,.003],metal)
    }
  })
  const foot=[.138,.094,0],pivot=[.138,.094,.019]
  const nib=loose?[.125,-.161,.0136]:pivot
  const angle=loose?[0,PI/2,.803]:[.393,0,0]
  if(near){
    g.lathe(foot,[[.042,0],[.042,.006],[.036,.01],[.018,.011],[.011,.019],[0,.019]],metal,9)
    g.lathe(foot,[[.0424,.001],[.0424,.004]],body,9)
    g.group(pivot,[.393,0,0],()=>{
      g.lathe([0,0,0],[[.008,-.006],[.011,.034],[.008,.034],[.005,.014]],hard,7)
      g.lathe([0,0,0],[[.0109,.03],[.0111,.033]],metal,7)
    })
  }else{
    g.rod(foot,[.138,.094,.017],.039,metal,6)
    g.rod(pivot,[.138,.081,.05],.011,hard,5)
  }
  g.group(nib,angle,()=>{
    if(!near){g.rod([0,0,0],[0,0,.15],.006,body,5);return}
    g.lathe([0,0,0],[[.001,0],[.005,.019],[.005,.028]],metal,6)
    g.lathe([0,0,0],[[.005,.028],[.006,.032],[.006,.112],[.004,.145]],body,7)
    g.lathe([0,0,0],[[.0061,.038],[.0061,.041]],metal,7)
    g.lathe([0,0,0],[[.0043,.144],[.0043,.149],[0,.149]],metal,7)
  })
  if(!near)return
  const head=plus(nib,rotate(spin(angle),[0,0,.148]))
  const path=loose?[head,[.242,-.041,.008],[.249,-.028,.002],[.242,.005,.002],[.219,.031,.002],
    [.19,.06,.002],[.177,.074,.005],[.167,.091,.009]]:
    [head,[.147,.038,.146],[.153,.038,.118],[.158,.039,.061],[.162,.04,.019],
      [.166,.045,.002],[.18,.059,.002],[.179,.073,.003],[.167,.091,.009]]
  sweep(g,path,.00118,metal,loose?Z:X,4)
  for(let i=1;i<path.length;i++){
    const a=path[i-1],d=minus(path[i],a),m=Math.ceil(Math.hypot(...d)/.014)
    for(let j=0;j<m;j++)g.box(plus(a,scale(d,j/m)),[.0029,.0029,.0029],metal)
  }
}

function stoneware(g,base,rings,coat,n){
  const at=(i,t)=>{
    const [r,h]=rings[i]
    return [base[0]+r*cos(t),base[1]+r*sin(t),base[2]+h]
  }
  const along=(i,t)=>{
    const [r,z]=rings[i],[R,h]=rings[i+1]
    return unit([(h-z)*cos(t),(h-z)*sin(t),r-R])
  }
  const ring=i=>rows(n,j=>at(i,tau*j/n))
  const normals=i=>rows(n,j=>{
    const t=tau*j/n
    if(i===1||i===3)return along(i,t)
    if(i===rings.length-1)return along(i-1,t)
    return unit(plus(along(i-1,t),along(i,t)))
  })
  g.lathe(base,rings.slice(0,2),coat,n)
  let p=ring(1),v=normals(1)
  for(let i=2;i<rings.length;i++){
    const q=ring(i),w=normals(i)
    bridge(g,p,q,coat,v,w)
    p=q
    v=w
  }
}

// An enamelled mug has left a crescent on the message pad. The strap
// rests open on the laminate. The long hand stopped two minutes past.
function chinaCup(g,lod){
  const near=lod===0,far=lod===2
  const glaze=g.paint('#ffffff','ceramic',1),liner=g.paint('#e8ddc8','ceramic',0,.694)
  const drink=g.paint('#583722','ceramic',0,.432),gold=brass(g),silver=chrome(g)
  const cobalt=g.paint('#475782','print'),ink=g.paint('#222d4f','print')
  const leather=g.paint('#663828','leather'),base=[.069,.043,0]
  if(far){
    g.lathe(base,[[0,0],[.03,0],[.043,.044],[.04,.103],[0,.103]],glaze,8)
    marking(g,page(-.066,.001,.003,.022,.203),leather)
    marking(g,page(.042,-.059,.001,.08,.08),liner)
    return
  }
  const n=near?16:8
  const outside=near?
    [[0,0],[.031,0],[.032,.003],[.027,.007],[.027,.013],[.037,.023],[.043,.041],
      [.041,.07],[.038,.092],[.042,.101],[.041,.103],[.038,.103]]:
    [[0,0],[.031,0],[.028,.012],[.043,.041],[.038,.092],[.042,.103],[.037,.103]]
  if(near)stoneware(g,base,outside,glaze,n)
  else g.lathe(base,outside,glaze,n)
  g.lathe(base,near?[[.038,.103],[.033,.092],[.038,.054]]:[[.037,.103],[.036,.054]],liner,n)
  g.lathe(base,[[near?.038:.036,.054],[0,.054]],drink,n)
  const loop=near?
    [[.106,.084],[.121,.089],[.135,.084],[.139,.074],[.135,.06],[.125,.05],[.108,.039]]:
    [[.106,.084],[.135,.084],[.135,.06],[.108,.039]]
  sweep(g,loop.map(([x,z])=>[x,.043,z]),.006,glaze,Y,near?6:4)
  g.group([.043,-.058,.00036],[0,0,-.213],()=>{
    g.print('clerMessage',page(0,0,0,.076,.08))
    if(!near)return
    const stain=g.paint('#b19774','paper')
    const mark=(a,r)=>[.009+cos(a)*r,-.002+sin(a)*r,.00018]
    for(let i=0;i<13;i++){
      const a=i*.319+.417,b=a+.319
      g.quad(mark(a,.0304),mark(a,.0321),mark(b,.0321),mark(b,.0304),stain)
    }
  })
  if(near){
    // Scalloped cobalt transfer, bent over the actual polygonal body.
    g.lathe(base,[[.04045,.097],[.0413,.099]],cobalt,n)
    const leaf=g.paint('#517575','print')
    const draw=(u,z,r)=>{
      const a=u/.042,k=tau/n
      const x=a-k*(Math.floor(a/k)+.5)
      const R=(.043-(z-.041)*.002/.029)*cos(k*.5)/cos(x)+r
      return [.069+R*sin(a),.043-R*cos(a),z]
    }
    for(const [u,z,r] of [[-.001,.052,.007],[.008,.06,.0058],[-.012,.059,.0046]]){
      const on=(x,y)=>draw(u+x,z+y,.00043)
      for(let j=0;j<5;j++){
        const a=j*tau/5+.45
        const tip=(L,W)=>on(r*(L*cos(a)-W*sin(a)),r*(W*cos(a)+L*sin(a)))
        cap(g,[tip(.028,0),tip(.627,-.332),tip(.864,-.249),tip(1,0),
          tip(.864,.257),tip(.61,.353)],j%3?cobalt:ink)
      }
      g.quad(on(-r*.31,r*.56),on(-r*.55,r*1.019),on(-r*1.31,r*1.117),on(-r*.83,r*.71),leaf)
    }
  }
  // Slim rolled edges, gold crown, ear lugs, pin buckle and tapered strap.
  g.group([-.067,.003,0],[0,0,.476],()=>{
    for(const s of both){
      const band=(y,w,h)=>[[-w,s*y,h],[-w,s*y,h+.0028],[w,s*y,h+.0028],[w,s*y,h]]
      const p=band(.016,.01,.0024),q=band(.035,.009,0),end=band(s>0?.079:.112,.008,0)
      if(s>0){bridge(g,p,q,leather);bridge(g,q,end,leather)}
      else{bridge(g,q,p,leather);bridge(g,end,q,leather)}
      if(!near)continue
      cap(g,end,leather,s<0)
      for(const d of both){
        g.box([d*.0106,s*.0155,.0044],[.002,.01,.0039],silver,0,[0,0,-s*d*.214])
        const stitch=[[d*.0084-.00022,s*.035,.003],[d*.0084+.00022,s*.035,.003],
          [d*.0074+.00022,s*(s>0?.078:.11),.003],[d*.0074-.00022,s*(s>0?.078:.11),.003]]
        g.quad(...(s<0?stitch.reverse():stitch),g.paint('#a97045','leather'))
        g.box([d*.009,.084,.002],[.0016,.013,.0026],gold)
      }
    }
    const N=near?20:8
    g.lathe([0,0,0],near?[[0,0],[.014,0],[.018,.0025],[.018,.0057],[.0165,.0071]]:
      [[0,0],[.018,0],[.017,.007]],silver,N)
    g.lathe([0,0,0],[[.0166,.007],[.0144,.0077]],gold,N)
    g.lathe([0,0,0],[[.0144,.0077],[0,.0077]],ink,N)
    if(!near)return
    g.rod([.016,0,.0044],[.0202,0,.0044],.0023,gold,7)
    for(let j=0;j<12;j++)g.group([0,0,0],[0,0,-j*PI/6],()=>{
      marking(g,page(0,.012,.00788,j%3?.00107:.00176,j%3?.0022:.0032),gold)
    })
    for(const [a,L,r,z,coat] of [[4.033/12,.0082,.00065,.008,gold],[2/60,.0108,.00047,.0082,silver],[.709,.0123,.00024,.0084,gold]]){
      g.group([0,0,z],[0,0,-a*tau],()=>g.quad([-r,-.0017,0],[r,-.0017,0],[r*.44,L,0],[-r*.44,L,0],coat))
    }
    g.rod([0,0,.0083],[0,0,.0088],.0011,gold,6)
    for(const y of [.078,.09])g.box([0,y,.002],[.018,.0014,.0026],gold)
    g.box([0,.084,.0033],[.0012,.012,.0013],gold)
    g.box([0,.069,.0022],[.019,.005,.0044],darken(leather,.614))
    for(let j=0;j<6;j++)marking(g,page(0,-.058-.007*j,.003,.0019,.0023),trim(g))
  })
}
