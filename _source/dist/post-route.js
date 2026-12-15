import {postKit} from './post-kit.js'
import {mainFloor,postRoll} from './post-plan.js'
import {activity,enamel,moving,reserve,serviceOrder,tubeReceiver} from './service-kit.js'
import {staffHatch} from './service-landing.js'

const {fixture,ink,zinc,silver,red,gold,rubber,ceramic,paper,brass,tint,sides}=postKit

// The original port, dispatch window, bell plate, duty recorder, two
// stairs and final door stay put. Survey three intervening passages on
// their own seed. Clearing a building cannot change the path to the lamp.
export function postalWay(p,e,sign,cart,move,route,cut,lights,practicals){
  const r=postRoll(p.seed^0x478f2f24),fit=postRoll(p.seed^0xa73827b2)
  const X=u=>sign*u
  const hall=['wicket','intake','desks','passage'][Math.floor(r()*4)]
  const offset=hall==='passage'?0:3.296+3.174*r(),left=e-offset-1.8
  const across=hall==='wicket'||hall==='intake'
  const first=2.616+.636*r(),last=8.472+.557*r()
  const gate=r(),pass=gate<.378?'transfer':gate<.704?'screens':'direct'
  const shop=['direct','inward','rollers'][Math.floor(3*r())]
  const order=serviceOrder(p)
  const site={left,hall,pass,shop,order}
  const fixtures={walkBlocks:[],occluders:[]}
  const lamp=(u,y,z,n)=>practicals.push([X(u),y,z,n,...order.tube,.447,.081])
  const light=(u,y,n)=>lights.push([X(u),y,n])
  if(offset){
    light(e-offset,first,.576)
    light(e-offset,last-1.493,.71)
  }
  if(across){
    const y=first+1.853,Y=last-1.311
    // A solid returns office or a low sorting counter. Both terminate
    // before the gallery and leave a passage behind the collecting desk.
    const desk=hall==='intake'
    const a=e-1.348,b=e+1.8
    cut(a,y,b,Y,0,desk?.914:2.76)
    const x=X(e)
    site.booth={x,y,Y,a,b,desk}
    lamp(e,y-.71,2.218,.169)
    if(desk){
      reserve(fixtures,x,y-.059,2.537,.131,0,.988,false)
      cut(b-.123,y,b,Y,.914)
    }else{
      reserve(fixtures,x,y-.188,1.973,.391,.703,1.501,false)
    }
    move(e,first,1.249)
    move(e-offset,first,1.289)
    move(e-offset,last,1.333)
    move(e,last,1.207)
  }else if(offset){
    // A parallel service run can be seen over the ends of the frames.
    const u=e-offset
    site.desks={x:X(u),y:4.996}
    cut(u-1.424,4.996,u+1.427,5.931,0)
    if(p.density)reserve(fixtures,X(u),4.696,.933,.608,.184,1.918,false)
    cut((e+u)*.5-.114,.213,(e+u)*.5+.114,2.485,0)
  }
  function gallery(){
    if(pass==='direct')return
    const y=9.821+.34*r(),join=-3.864-.882*r()
    move(e-1.372,11.67,.961)
    move(Math.min(e-2.72,join+.582),y,1.096)
    if(pass==='transfer'){
      const u=-8.183-.566*r()
      const crooked=fit()<.371*p.weirdness+.715*p.decoherence
      const x=X(u),live=p.clutter>0&&p.density>0&&crooked&&fit()<.817
      const wake=route.length(x,y)
      // The guide wall determines the passage even in a stripped office.
      cut(u-1.114,11.719,u+3.036,12.958,0,.367)
      site.rail={x,y:12.33,crooked,live}
      reserve(fixtures,X(u+.728),12.28,4.614,1.166,0,crooked?2.749:1.021,false)
      lamp(u-.138,11.774,1.611,.142)
      if(live)fixtures.background=activity('wheelSkip',x,12.33,1.328,sign,wake-5.181+.836*fit(),1.72)
      move(u-1.473,y+.013,1.288)
      move(u-3.891,11.67,1.172)
    }else{
      const a=join-1.314,b=a-3.817
      cut(a-.146,11.29,a+.147,13,0)
      cut(b-.149,8.48,b+.147,10.38,0)
      site.screens=[a,b]
      move(a-1.288,y,.96)
      move(b+1.017,11.67,1.148)
    }
    light(join-.618,y,.628)
    light(-11.371,y,.716)
  }
  // Select an approach to the cart after crossing the lower service door.
  // The inward benches and plate retain their own completely separate dice.
  function court(){
    const r=postRoll(p.seed^0x4156b175)
    if(r()>=.568)return false
    const below=r()<.524
    const a=-9.119+.296*r(),b=-5.183+.374*r()
    const y=21.526+.321*r(),Y=y+2.128+.213*r()
    const mid=(y+Y)*.5
    const crooked=r()<.293*p.weirdness+.679*p.decoherence
    const live=!fixtures.background&&p.clutter>0&&p.density>0&&r()<.682
    const wake=route.length(X(-11.51),22.64)
    cut(a,y,b,Y,mainFloor,mainFloor+2.814)
    site.station={a,b,y,Y,below,crooked,live}
    reserve(fixtures,X(a-.218),mid,.475,1.976,mainFloor+.239,2.167,false)
    lamp(a-.694,mid,mainFloor+1.904,.245)
    const x=-10.986
    move(x,22.64,1.146)
    if(below){
      move(x,Y+1.168,1.191)
      move(b+1.279,Y+1.168,1.273)
    }else move(x,y-1.176,1.263)
    move(b+1.279,y-1.176,1.156)
    if(live)fixtures.background=activity('paperFeed',X(a-.336),mid,mainFloor+1.213,sign,wake-1.726,1.518)
    return true
  }
  function floor(u){
    if(shop==='rollers'){
      // Short reversible run on the inside of the corner. The beam at
      // the far end of the run trips just before the rollers stop.
      const x=X(9.263+.131*r()),y=24.787+.089*r(),direction=r()<.5?1:-1
      const live=!fixtures.background&&p.clutter>0&&p.density>0&&fit()<.69
      const wake=route.length(X(10.879),cart.y-2.174)
      site.outfeed={x,y,direction,live}
      reserve(fixtures,x,y,1.142,2.911,mainFloor,1.526,false)
      if(p.density>0)fixtures.occluders.push([{x,y,a:0},1.032,2.883,mainFloor+.626,mainFloor+.807])
      if(live){
        // On wide entries the cage lies much nearer this corner. Keep
        // the next contact clear of the latch and its three releases.
        const lead=Math.min(9.244-1.719*fit(),10.775-u)
        fixtures.background=activity('wheelSkip',x,y,mainFloor+.917,sign,wake-lead,1.74)
      }
      move(10.879,cart.y-2.174,1.512)
      move(10.738,28.337,1.496)
      // Round the end of the run before turning back to the glass.
      // A turn on the viewing mark itself folds the look across pi.
      move(6.312,28.621,1.381)
    }else if(shop==='inward'){
      move(7.561,cart.y-.929,1.287)
      move(6.17,28.518,1.516)
    }else move(u+2.91,cart.y+2.95,1.47)
  }
  function apply(c){
    c.site=site
    c.walkMargin=.191
    // The light survey only needs the decks and the actual loaded bags.
    // Give the walk survey the steel envelope, including the outer wheels.
    const stock=(x,y,w,d)=>reserve(fixtures,x,y,w,d,mainFloor,2.183,false)
    stock(cart.x,cart.y,1.08,1.91)
    for(const x of [-9.6,9.6])for(const y of [19.25,26.86])stock(x,y,.474,.474)
    for(const {x,y,dx} of c.racks)stock(x,y,dx?3.015:1.114,dx?1.114:3.015)
    for(const q of c.chutes)stock(q.x-sign*1.017,q.y,2.035,1.314)
    for(const q of c.barrows){
      const a=Math.abs(q.dx),b=Math.abs(q.dy)
      stock(q.x,q.y,1.878*a+.911*b,1.878*b+.911*a)
    }
    c.walkBlocks=fixtures.walkBlocks
    c.occluders.push(...fixtures.occluders)
    if(fixtures.background)c.background=fixtures.background
  }
  return {left,gallery,court,floor,apply}
}

function packageOn(t,x,y,z,tone){
  const {block}=t
  block(x,y,z,.409,.496,.248,tone,842)
  block(x,y,z+.189,.416,.501,.059,tint(tone,.859),842)
  for(const s of sides)block(x+s*.136,y,z,.019,.505,.253,[.321,.122,.043])
  block(x,y,z+.248,.166,.183,.002,paper,842)
  block(x,y-.252,z+.061,.179,.01,.091,paper,842)
  block(x+.019,y-.257,z+.119,.088,.007,.011,ink,840)
  block(x-.046,y-.257,z+.089,.044,.007,.012,red)
}

function feed(room,api){
  const {site:{order,outfeed:{x,y,direction,live}}}=room.custom
  const {paint}=order,t=fixture(api,x,y,mainFloor),{block,rod,shadow}=t
  const end=.741*direction
  shadow(0,0,0,1.46,3.286,.532)
  for(const k of sides){
    for(const a of [-1.227,0,1.227]){
      block(k*.431,a,0,.128,.139,.733,zinc)
      block(k*.431,a,.002,.209,.198,.051,rubber)
      block(k*.431,a,.226,.139,.181,.044,paint)
    }
    block(k*.459,0,.627,.114,2.883,.18,paint)
    block(k*.495,0,.79,.048,2.865,.056,gold)
    rod([k*.448,-1.382,.831],[k*.448,1.382,.831],.024,silver)
    block(0,1.384*k,.697,.932,.051,.157,rubber)
    block(k*.449,end,.805,.091,.131,.477,paint)
    block(k*.394,end,.923,.057,.055,.059,rubber)
  }
  block(0,end,1.232,1.027,.149,.153,paint)
  block(0,end,1.366,.152,.151,.12,rubber)
  const lamp=()=>block(0,end,1.385,.141,.161,.075,[.263,1.438,.362],21)
  if(live)moving(t,6,lamp)
  else lamp()
  for(let i=-10;i<=10;i++){
    const a=.128*i
    rod([-.425,a,.749],[.425,a,.749],.058,i%4?zinc:silver,836,9)
    for(const k of sides)rod([.515*k,a,.748],[.53*k,a,.748],.016,ink)
  }
  if(room.profile.clutter<=0)return
  const baggage=()=>packageOn(t,.086,-.738*direction,.807,[.621,.469,.246])
  if(live)moving(t,6,baggage,direction)
  else baggage()
  if(!live&&room.profile.clutter>.54)packageOn(t,-.079,end,.807,ceramic)
}

// A standard gallery conveyor reaches a concrete return. Occasionally the
// plinth, rollers and parcel follow a quarter bend right into the ceiling.
function galleryLine(room,api){
  const {sign,site:{order,rail:{x,y,crooked,live}}}=room.custom
  const t=fixture(api,x,y,0),{block,rod}=t
  const {paint}=order
  const base=.689,R=.851
  if(crooked)block(1.495*sign,0,.367,2.99,.872,.213,rubber)
  else block(.958*sign,0,.367,4.065,.872,.213,rubber)
  for(const s of sides){
    block(-.81*sign,s*.462,.023,.074,.067,.622,paint)
    block(2.764*sign,s*.462,.023,.074,.067,.622,paint)
  }
  const corner=crooked?0:-.97
  for(let i=0;i<23+(crooked?0:8);i++){
    const u=sign*(corner+.129*i)
    rod([u,-.435,base-.054],[u,.435,base-.054],.054,i%4?zinc:silver,836,9)
  }
  for(const s of sides){
    block((corner+2.926)*.5*sign,s*.439,.519,2.926-corner,.076,.148,paint)
    block((corner+2.926)*.5*sign,s*.479,.619,2.926-corner,.022,.021,gold)
  }
  if(crooked){
    const turn=(angle,w,d)=>[-sign*d*Math.sin(angle),w,1.54-d*Math.cos(angle)]
    for(let i=1;i<=12;i++){
      const a=Math.PI*i/24,b=Math.PI*(i-1)/24
      rod(turn(a,-.435,R+.054),turn(a,.435,R+.054),.054,i%4?zinc:silver,836,9)
      const m=(a+b)*.5
      t.quad(turn(a,-.433,1.011),turn(a,.433,1.011),turn(b,-.433,1.011),turn(b,.433,1.011),
        [sign*Math.sin(m),0,Math.cos(m)],rubber)
      for(const s of sides){
        const face=s*.483
        t.quad(turn(a,face,1.014),turn(a,face,1.168),turn(b,face,1.014),turn(b,face,1.168),[0,s,0],zinc)
        t.quad(turn(a,face,1.168),turn(a,face,1.516),turn(b,face,1.168),turn(b,face,1.516),[0,s,0],paint)
        rod(turn(a,s*.439,.946),turn(b,s*.439,.946),.066,paint)
        rod(turn(a,s*.489,.916),turn(b,s*.489,.916),.018,gold)
      }
    }
    for(let i=1;i<=9;i++){
      const z=1.54+.128*i
      rod([-sign*.905,-.435,z],[-sign*.905,.435,z],.054,i%4?zinc:silver,836,9)
    }
    for(const s of sides){
      block(-sign*1.336,s*.463,1.54,.359,.04,1.22,paint)
      block(-sign*1.089,s*.463,1.54,.156,.04,1.22,zinc)
      rod([-sign*.946,s*.439,1.54],[-sign*.946,s*.439,2.76],.066,paint)
      rod([-sign*.916,s*.489,1.54],[-sign*.916,s*.489,2.76],.018,gold)
    }
    block(-sign*1.262,0,1.54,.495,.89,1.22,rubber)
    block(-sign*.884,0,2.647,.565,1.153,.117,ink)
    // The lower edge spans a chord between two roller crowns. Rotation
    // round their common centre keeps both corners on the track.
    if(room.profile.clutter>0&&room.profile.density>0){
      const theta=-sign*Math.asin(.2045/R)
      const bottom=1.54-R*Math.cos(theta)
      const carrier=()=>api.articulate(()=>packageOn(t,0,0,bottom,[.578,.349,.115]),(v,i)=>{
        const cs=Math.cos(theta),sn=Math.sin(theta)
        for(const j of [0,3]){
          const a=j?0:x,b=j?0:1.54
          const u=v[i+j]-a,h=v[i+j+2]-b
          v[i+j]=a+u*cs-h*sn
          v[i+j+2]=b+u*sn+h*cs
        }
      })
      if(live)moving(t,7,carrier)
      else carrier()
    }
  }
  if(room.profile.clutter>.51&&room.profile.density>0){
    for(const [u,col] of [[2.136,ceramic],[2.66,[.512,.368,.146]]])packageOn(t,u*sign,0,base,col)
  }
}

function weighStation(room,api){
  const {sign,site:{order,station}}=room.custom
  const {a,b,y,Y,below,live,crooked}=station
  const t=fixture(api,sign*a,(y+Y)*.5,mainFloor,0,-sign)
  const {block,rod}=t,{paint}=order
  // A ticket machine and delivery plate opposite the lower stair. Five
  // advances through the mouth leave a docket hanging by the tear strip.
  block(0,-.077,.56,1.861,.143,1.811,paint)
  block(0,-.137,1.571,1.613,.066,.551,ink)
  t.label('postParcels',0,-.178,1.847,1.532,.487,601)
  rod([-.874,-.262,2.226],[.874,-.262,2.226],.033,tint(order.tube,1.41),21,9)
  for(const s of sides){
    block(s*.863,-.212,2.153,.077,.185,.134,zinc)
    block(s*.78,-.139,.063,.133,.206,.643,rubber)
    for(let i=0;i<3;i++)block(s*.78,-.252,.199+i*.159,.137,.037,.081,gold)
  }
  block(0,-.222,1.244,.711,.231,.197,rubber)
  block(0,-.304,1.242,.532,.132,.029,ink)
  const head=1.237
  const slip=()=>{
    block(0,-.331,head-.29,.271,.006,.29,paper,842)
    for(let i=0;i<7;i++){
      const z=1.179-.031*i
      block(-.017,-.336,z,.167,.006,.008,ink)
      block(.093,-.336,z,.028,.006,.008,i===5?red:ink)
    }
    block(-.027,-.336,1.204,.143,.006,.015,red)
  }
  if(live)moving(t,8,slip,(v,i)=>mainFloor+head-v[i+2])
  else if(room.profile.clutter>.41)slip()
  const lamp=()=>block(.249,-.348,1.321,.112,.021,.054,[.209,1.181,.374],21)
  if(live)moving(t,8,lamp)
  else lamp()
  block(0,-.25,.857,.991,.411,.061,zinc)
  t.shadow(0,-.076,0,2.188,.938,.413)
  // A squat office window reappears below knee height or is cut off at
  // the roof slab. All the glazing, mullions and sills follow the scale.
  const side=fixture(api,(a+b)*.5*sign,below?Y:y,mainFloor,below?-1:1)
  const w=b-a-.314
  side.block(0,-.049,.011,w+.289,.091,.18,rubber)
  function panels(z,h,n){
    side.block(0,-.056,z,w,.094,h,paint)
    const span=(w-.117)/n
    for(let i=0;i<n;i++){
      const x=-w/2+.061+i*span
      const col=tint(order.tube,i%3?.243:.071)
      side.face([x,-.11,z+.055],[span-.051,0,0],[0,0,h-.097],[0,-1,0],col,21)
      side.block(x-.018,-.119,z+.011,.041,.043,h-.022,zinc)
    }
    side.block(0,-.126,z-.028,w+.081,.229,.051,silver)
    side.block(0,-.143,z+.73*h,w,.058,.031,zinc)
  }
  panels(1.029,1.118,4)
  if(crooked){panels(.281,.607,8);panels(2.229,.567,11)}
}

function writingDesk(room,api,booth){
  const {site:{order}}=room.custom,{x,y}=booth
  const t=fixture(api,x,y,0),{block,rod}=t
  block(0,-.013,.894,2.528,.214,.077,ink)
  block(0,.271,.971,2.516,.78,.043,ceramic,837)
  for(const k of sides){
    rod([k*1.14,.186,.962],[k*1.14,.186,2.272],.022,zinc)
    block(k*.614,.223,1.021,1.034,.215,.242,order.paint)
    for(let i=0;i<=4;i++)block(k*.614,.097,1.031+i*.046,1.017,.108,.015,ink)
  }
  block(0,.184,2.237,2.398,.131,.243,order.paint)
  rod([-1.064,.14,2.194],[1.064,.14,2.194],.026,tint(order.tube,1.731),21,12)
  t.label('postOutward',0,.112,2.356,1.413,.211,601)
  if(room.profile.density&&room.profile.clutter){
    t.sheet('postLabel',.647,.128,1.015,.228,.201,.276)
    t.sheet('postOrder',.622,.154,1.018,.204,.186,.12)
  }
}

export function postRouteDetails(room,api){
  const {sign:s,site}=room.custom
  const {order,booth,desks,screens,rail,outfeed}=site
  if(booth){
    if(booth.desk)writingDesk(room,api,booth)
    else staffHatch(fixture(api,booth.x,booth.y,0),order,'WESTCROSS')
  }
  if(desks&&room.profile.density)tubeReceiver(fixture(api,desks.x,desks.y,0),order,false)
  if(screens)for(const [i,u] of screens.entries()){
    const t=fixture(api,s*(u+.147),i?9.388:12.146,0,0,s)
    enamel(t,0,-.047,1.529,1.142,.374,order.paint,i?'DISPATCH':'SORTING')
    for(const k of sides)t.rod([k*.516,-.067,1.529],[k*.516,0,1.529],.024,brass)
  }
  if(rail)galleryLine(room,api)
  if(outfeed&&room.profile.density)feed(room,api)
  if(site.station)weighStation(room,api)
}
