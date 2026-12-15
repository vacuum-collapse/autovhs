import {postKit} from './post-kit.js'
import {postRoll} from './post-plan.js'
import {activity,enamel,moving,reserve,serviceOrder,serviceRoute} from './service-kit.js'

const {fixture,front,gold,ink,ceramic,silver,zinc,rubber,red,brass,tint,sides}=postKit
const redLead=[.506,.082,.041],oxide=[.137,.263,.236],dull=[.241,.259,.234]
const cold=[.758,1.067,1.284],warm=[1.431,.882,.338]

// Select the air gallery first, then a linked path through the pier grid.
// A wheel, louvre or cabinet can only use an unselected cell. The fan,
// crouch, elbows, sightline and emitters all move with the survey.
export function planPlenum({entry,profile:p,sign,wall,node,aim,depth,W,H}){
  const r=postRoll(p.seed^0x215d7151),equipment=postRoll(p.seed^0x93af92c2)
  const route=serviceRoute(entry,node),order=serviceOrder(p)
  const mouth=['pumps','returns','split','tunnel','tunnel'][Math.floor(r()*5)]
  const move=mouth==='pumps'||mouth==='returns'
  const shift=move?(entry*sign< -4.13?1:-1)*(3.531+1.714*r()):0
  const axis=entry+shift*sign
  const left=-W-axis*sign,right=W-axis*sign
  const X=u=>axis+sign*u
  const go=(u,y,radius)=>route.via(X(u),y,radius)
  const cut=(a,b,x,y,z=0,Z=H)=>wall(X(a),b,X(x),y,z,Z)
  const lights=[],practicals=[],stops=[],piers=[],tubes=[],bays=[]
  const light=(x,y,n)=>lights.push([x,y,n])
  const practical=(u,y,z,e,c,w=.107,h=.086)=>practicals.push([X(u),y,z,e,...c,w,h])
  const c={type:'undercroft',sign,lights,practicals,stops,noAuto:true,walkMargin:.378,
    piers,tubes,bays,axis,mouth,order}
  const angle=move?2.36+.974*r():0
  const throat=move?angle+(mouth==='pumps'?1.889:1.523):.307
  const height=1.542+.197*r()
  const y=move?angle+3.267+.267*r():4.238+1.424*r()
  const Y=y+1.76+r()*1.232
  const ceiling={y,Y,z:height}
  const near=Y+1.213,low=2.237+.27*r()
  const pitch=3.148+.594*r()
  const fan=Math.max(12.343,near+4.755+.538*r())
  const first=fan-2.131
  const deep=fan+5.371,tail=fan+9.125
  const lanes=[]
  for(let i=-6;i<=6;i++)if(i*pitch-1.595>left&&i*pitch+1.595<right)lanes.push(i)
  // Across the compressor intake first. The second row blocks this
  // sightline. Each crossover takes a different side of the final drum.
  const roll=(list)=>list[Math.floor(r()*list.length)]
  const start=lanes.includes(-1)&&r()<.411?-1:2
  const second=roll(lanes.filter(k=>Math.abs(k-start)>=1&&Math.abs(k-start)<=2&&Math.abs(k)<=2))
  const third=roll(lanes.filter(k=>Math.abs(k)<=2&&Math.abs(k-second)<=2&&
    (k!==second||p.complexity<.28)))
  const out=roll(lanes.filter(k=>Math.abs(X(pitch*k))<=7.416&&Math.abs(k-third)<=3))
  const finish=pitch*out
  const gates=[start,second,third]
  Object.assign(c,{ceiling,Y:fan,pitch,low,finish,near,deep,tail,gates})
  if(move){
    const u=-shift,L=Math.min(-1.384,u-1.765),R=Math.max(1.384,u+1.765)
    cut(L-.224,.236,L,throat+.254)
    cut(R,.236,R+.224,throat+.254)
    cut(L,.237,u-1.22,.461)
    cut(u+1.22,.237,R,.461)
    cut(L,throat,-1.122,throat+.254)
    cut(1.122,throat,R,throat+.254)
    go(u,angle,1.254)
    go(0,angle,1.171)
    c.forebay={x:entry,y:throat}
    const wide=mouth==='pumps'
    reserve(c,entry,throat-(wide?.449:.234),wide?2.185:1.576,wide?.908:.47,0,2.127)
    light(entry,angle-.478,.554)
    light(axis,angle+.173,.628)
    practical(u,throat-.644,2.117,.148,order.tube,.339)
  }else if(mouth==='split'){
    // Two low ducts share the near hall. Only one goes through.
    cut(-1.367,.309,-1.122,Y+.293)
    cut(3.553,.309,3.806,Y+.293)
    cut(1.122,2.096,1.365,Y+.293)
    cut(1.365,y,3.553,Y,height)
    cut(1.365,Y,3.553,Y+.286)
    c.secondMouth=2.459
    practical(2.459,y-.64,2.059,.234,order.tube,.54)
    practical(2.459,Y-.287,1.079,.089,warm)
    light(entry,1.91,.714)
  }else{
    light(entry,2.21,.552)
  }
  if(mouth!=='split'){
    cut(-1.352,throat,-1.122,Y+.293)
    cut(1.122,throat,1.352,Y+.293)
  }
  cut(-1.122,y,1.122,Y,height)
  go(0,y-.806,1.048)
  go(0,Y+.411)
  go(0,first,1.042)
  // Keep the sound off stage until the turn at the blower. A louvre bank
  // one row back then closes under its own weight as the motor runs down.
  const wake=route.length(X(pitch*start),first)
  go(pitch*start,first,1.532)
  const rows=[fan,fan+3.667,fan+7.128]
  for(let j=0;j<3;j++){
    const u=pitch*gates[j],v=pitch*(gates[j+1]??out)
    const b=j<2?(rows[j]+rows[j+1])*.5+.084:tail
    if(u!==v){
      go(u,b,1.384)
      go(v,b,1.348)
    }
  }
  go(finish,depth-1.31)
  cut(left,tail+1.354,finish-1.234,tail+1.657)
  cut(finish+1.234,tail+1.354,right,tail+1.657)
  for(const a of [-1,1])cut(finish+1.234*a,tail+1.657,finish+1.449*a,depth-.22)
  stops.push({type:'crush',x:axis,y:y-1.595,atX:axis,atY:y+.03,z:height+.037})
  stops.push({type:'machine',x:axis-sign*.037,y:first-.184,atX:axis+sign*.026,atY:fan-.18,z:1.191})
  aim(axis,fan-.21)
  light(X(finish),depth-1.289,.625)
  practical(0,y-.61,2.147,.204,[1.26,.904,.545])
  practical(0,fan-.62,1.04,.216,[1.76,.45,.146],.57,.14)
  const anomaly=r()<.257*p.weirdness+.726*p.decoherence
  const live=r()<.384+.313*p.weirdness
  const spread=r()<.718
  const duty=['coils','drums','panel','louvre'][order.edition]
  for(const [row,b] of rows.entries()){
    for(let i=-8;i<=8;i++){
      const u=pitch*(i+.5)
      if(u<left+.552||u>right-.552)continue
      const w=.381+.311*r(),d=spread&&row===1?.832:w
      piers.push([u,b+.213,w,d])
      cut(u-w*.5,b+.213-d*.5,u+w*.5,b+.213+d*.5)
    }
    for(const lane of lanes){
      if(gates[row]===lane)continue
      const u=lane*pitch,fanBay=row===0&&lane===0,hush=row===1&&lane===start
      const forced=fanBay||hush||row===0&&lane===1||row===2&&lane===second
      if(!forced&&(Math.abs(lane)>3||equipment()>.117+.597*p.density))continue
      const key=Math.floor(equipment()*0xffffffff),e=postRoll(key)
      const kind=fanBay?'fan':hush?'louvre':row===0&&lane===1?'panel':
        e()<p.consistency*.554?duty:['drums','coils','panel'][Math.floor(e()*3)]
      const w=pitch-.681
      const depth=kind==='drums'||kind==='coils'?.953:.43
      const x=X(u),Y=b+.419-depth
      cut(u-w/2,b,u+w/2,b+.457)
      reserve(c,x,Y+(depth-.448)*.5,w,depth+.448,0,low,false)
      const crooked=hush&&anomaly
      const active=live&&hush
      bays.push({x,y:b,w,kind,key,crooked,active})
      if(active)c.background=activity('motorCut',x,b-.223,1.181,sign,wake-1.476-.387*r(),1.769)
      if(kind==='louvre')practical(u,b-.572,1.386,.177,crooked?warm:cold,.617)
      if(kind==='panel'&&e()<.638)practical(u,b-.56,1.524,.093,order.tube,.321)
    }
  }
  for(const b of [first,(rows[1]+rows[0])*.5+.041,deep+.086,tail]){
    for(const lane of lanes){
      if(Math.abs(lane)>3)continue
      const u=lane*pitch
      if(lane!==0&&!gates.includes(lane)&&lane!==out&&equipment()>.352)continue
      const power=equipment()<.153&&lane!==start?.049:.227+.311*equipment()
      const tone=equipment()<.27?order.tube:cold
      tubes.push([u,b,power,tone])
      practical(u,b,low-.082,power,tone,.443,.075)
    }
  }
  return {exit:X(finish),door:2.266,custom:c}
}

function fuses(t,order,key,top){
  const {block,cylinder,rod}=t,r=postRoll(key),paint=order.paint
  t.shadow(0,-.153,0,1.813,.783,.486)
  block(0,-.13,.027,1.539,.256,1.964,paint,835,.026)
  block(0,-.168,.046,1.565,.308,.181,ink)
  for(const k of sides){
    const x=k*.371
    block(x,-.271,.247,.714,.043,1.459,tint(paint,1.11),835,.014)
    block(x,-.301,1.005,.517,.028,.529,ink)
    block(x,-.319,1.037,.456,.023,.163,ceramic)
    for(let j=0;j<6;j++){
      const u=x-.17+j*.067
      rod([u,-.337,1.103],[u,-.351,1.166],.018,r()<.25?redLead:dull,835)
      block(x,-.301,.359+j*.058,.453,.019,.027,ink)
    }
    for(const i of [-1,0,1]){
      const live=r()>.462
      cylinder([x+i*.137,-.312,1.376],[x+i*.137,-.346,1.376],.04,zinc)
      cylinder([x+i*.137,-.347,1.376],[x+i*.137,-.356,1.376],.034,
        live?(i===1?[1.386,.152,.073]:[.229,.917,.471]):rubber,live?21:840,10)
    }
    cylinder([x-k*.287,-.297,.881],[x-k*.287,-.417,.881],.021,zinc)
    rod([x-k*.287,-.411,.881],[x-k*.287,-.411,.751],.022,silver)
    rod([x,-.127,1.977],[x,-.127,top],.068,zinc)
  }
  enamel(t,0,-.264,1.833,1.267,.186,ink,order.store+' '+order.number)
}

function compressor(t,key,coils,top){
  const {rod,block,cylinder,shadow,cap}=t,r=postRoll(key)
  const paint=r()<.53?oxide:redLead
  shadow(0,-.312,0,2.31,1.73,.63)
  block(0,-.449,.017,2.164,.873,.157,ink)
  for(const k of sides){
    const x=k*.507
    if(coils){
      block(x,-.223,.174,.893,.441,1.896,oxide)
      for(let j=0;j<9;j++){
        const s=j%2?1:-1,z=.328+j*.177
        rod([x-.31,-.531,z],[x+.31,-.531,z],.05,j>6?zinc:brass,836,9)
        if(j<8)rod([x+.309*s,-.531,z],[x+.309*s,-.531,z+.177],.05,brass,836,9)
        for(const u of sides)rod([x+.226*u,-.527,z],[x+.226*u,-.438,z],.052,rubber)
      }
      continue
    }
    const a=-.419
    cylinder([x,a,.174],[x,a,1.689],.34,paint,835,18)
    cylinder([x,a,1.684],[x,a,1.786],.308,tint(paint,.877),835,14)
    cylinder([x,a,1.779],[x,a,1.921],.122,ink,840,12)
    rod([x,a,1.898],[x,a,top],.098,zinc,836,12)
    for(const z of [.227,.488,1.386,1.589])cylinder([x,a,z],[x,a,z+.039],.363,zinc,836,16)
    cylinder([x,-.745,1.11],[x,-.862,1.11],.164,ink,840,14)
    cap([x,-.865,1.11],front,.14,ceramic,842,18)
    for(let j=0;j<13;j++){
      const angle=(j-6)*.354
      const at=h=>[x+h*Math.sin(angle),-.869,1.11+h*Math.cos(angle)]
      rod(at(.117),at(.094),.005,ink)
    }
    const angle=r()*2.6-1.275
    rod([x,-.87,1.11],[x+.099*Math.sin(angle),-.87,1.11+.099*Math.cos(angle)],.009,red)
    cap([x,-.876,1.11],front,.018,brass)
  }
}

function louvres(t,b,order){
  const {block,rod,face}=t,w=b.w-.335
  const tone=b.crooked?warm:cold
  block(0,-.006,.263,w+.124,.008,1.828,ink)
  if(b.crooked){
    // A row of identical landings contracts into a hand's breadth of
    // concrete. The drain, jambs and ceiling strip follow each shrinking
    // surround. The open slats are the only view through the last one.
    for(let j=0;j<8;j++){
      const k=.777**j,y=-.126+.014*j,U=w*.44*k,H=.729*k
      const x=.284*(1-k),z=1.247+.397*(1-k)
      for(const s of sides)block(x+s*U,y,z-H,.087*k,.028,2*H,tint(order.paint,1.426))
      block(x,y,z+H-.053*k,2*U,.028,.072*k,silver)
      block(x,y,z-H,2*U,.028,.074*k,ceramic)
      block(x,y-.018,z+H-.122*k,U,.028,.062*k,tint(tone,1.391),21)
      for(const k of sides)rod([x+k*.622*U,y,z-H+.157*H],[x+k*.481*U,y+.022,z-H+.461*H],.014*H,gold)
    }
  }else{
    for(const k of [-1,0,1]){
      const x=k*w*.319
      face([x-w*.139,-.184,.366],[w*.278,0,0],[0,0,1.588],front,tint(tone,.776),21)
    }
  }
  for(const s of sides){
    block(s*w*.5,-.206,.273,.073,.114,1.794,order.paint)
    const z=s===1?2.021:.277
    block(0,-.215,z,w+.151,.118,.074,dull)
  }
  for(let i=0;i<10;i++){
    const height=.434+.165*i
    const closed=b.active&&b.crooked
    const blade=()=>block(0,-.223,height-(closed?.0735:.012),w-.069,
      closed?.024:.147,closed?.147:.024,tint(order.paint,1.378))
    if(b.active)moving(t,b.crooked?4:3,blade,height)
    else blade()
  }
}

export function buildPlenum(room,api){
  const c=room.custom,{order,low}=c
  if(c.forebay){
    const {x,y}=c.forebay,t=fixture(api,x,y,0)
    if(c.mouth==='returns')fuses(t,order,room.profile.seed,2.76)
    else compressor(t,room.profile.seed,true,2.76)
  }
  for(const b of c.bays){
    const t=fixture(api,b.x,b.y,0)
    if(b.kind==='panel')fuses(t,order,b.key,low)
    if(b.kind==='drums'||b.kind==='coils')compressor(t,b.key,b.kind==='coils',low)
    if(b.kind==='louvre')louvres(t,b,order)
  }
  if(c.secondMouth){
    const x=c.axis+c.secondMouth*c.sign
    const t=fixture(api,x,c.ceiling.y,0)
    t.block(0,-.031,c.ceiling.z,2.19,.063,2.758-c.ceiling.z,order.paint)
    for(const k of sides)t.block(k*.987,-.083,c.ceiling.z,.051,.041,1.129,zinc)
    enamel(t,0,-.093,2.181,1.68,.334,ink,order.store)
    t.rod([-.531,-.697,2.184],[.531,-.697,2.184],.033,tint(order.tube,1.677),21,12)
    for(const k of sides)t.rod([k*.53,-.697,2.184],[k*.53,-.697,2.74],.018,zinc)
    for(let j=0;j<14;j++)t.block(0,c.ceiling.Y-c.ceiling.y-.034,.013+j*.113,2.175,.024,.105,dull)
  }
  // Twin feeds jog around each bank rather than projecting through the
  // opening at eye height. Their clamps hang directly from the low roof.
  for(const b of [c.Y,c.Y+3.667,c.Y+7.128]){
    const t=fixture(api,0,b-.664,0)
    for(const [offset,height,radius,tone] of [[0,low-.117,.073,redLead],[.171,low-.073,.047,zinc]]){
      t.rod([-12,offset,height],[12,offset,height],radius,tone,835,10)
      for(let i=-5;i<=5;i++){
        const x=i*2.174
        t.rod([x-.042,offset,height],[x+.042,offset,height],radius+.017,ink)
        t.rod([x,offset,height],[x,offset,low],.013,zinc)
      }
    }
  }
}
