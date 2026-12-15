import {fitting,domesticSeed} from './domestic.js'
import {serviceCounter} from './cabinetry.js'
import {provisions} from './house-paper.js'
import {dishStack,teaCup} from './washup.js'
import {pottedPlant} from './plants.js'
import {stackVHS} from './media-deck.js'
import {pictureTube,tubeStyle} from './picture-tube.js'

const brass=[.464,.251,.086]
const china=[.854,.806,.714],blue=[.041,.103,.188],green=[.045,.139,.103]
const linen=[.711,.676,.549],clay=[.484,.167,.077]
const tint=(C,k)=>C.map(x=>x*k)
const edge=[[0,0],[.007,.014],[.017,.02,1.21],[.024,.012,.791],[.046,.009]]
const {PI,floor,min,max}=Math

// Place one occupation on each run. Packing, washing up and making
// tea leave different bands of spare working space by the front lip.
function worktop(api,room,station,o,seed){
  const r=domesticSeed(seed),{clutter,disorder}=room.profile
  const {w,fold=0,load,upper}=station
  if(!fold&&clutter<.067)return
  const z=.941,u=-fold*.54,span=w-(fold?1.08:0)
  const band=room.custom.home.china>.41?green:blue
  if(load==='stock'){
    const n=min(floor(span/.216),2+floor(clutter*8))
    const row=r()<.5
    for(let i=0;i<n;i++){
      const mint=row||r()<.361
      const x=u+(i-(n-1)*.5)*.216
      const d=.258+(r()-.5)*disorder*.171
      provisions(o,x,d,z,.171,.112,mint?.196:.297,mint?'mint':'oats')
      if(i%3===2&&clutter>.532)provisions(o,x,.496,z,.16,.118,.176,'mint')
    }
  }else if(load==='tea'){
    provisions(o,u-.233,.244,z,.153,.104,.219,'mint')
    teaCup(o,u+.091,.429,z,china,1,1,false,true)
    if(clutter>.38)teaCup(o,u-.101,.501,z,band,-1,2)
  }else if(load==='china'){
    const n=min(floor(span/.321),1+floor(3*clutter))
    for(let i=0;i<n;i++){
      const x=u+(i-(n-1)*.5)*.321,d=.339+(r()-.5)*disorder*.19
      o.shade(x,d,z+.001,.315,.285)
      dishStack(o,x,d,z,.098+.028*r(),1+floor(r()*4),china,band,seed+i,i%2===0)
    }
  }else{
    const n=min(floor(span/.533),1+floor(2.36*clutter))
    for(let i=0;i<n;i++){
      const x=u+(i-(n-1)*.5)*.533
      pottedPlant(api,...o.at(x,.313,z),{kind:i%2?'calathea':'spider',
        color:i%2?clay:green,seed:seed+i,detail:0,scale:(upper?.397:.484)+.118*r()})
    }
  }
}

function counter(api,room,station,seed){
  const {x,y,nx,ny,w,upper,island,fold:s}=station
  const o=fitting(api,x,y,nx,ny,.008)
  o.contact(0,.321,0,w,.548,.101,.883)
  serviceCounter(api,o,room,w,upper,island)
  worktop(api,room,station,o,seed)
  if(!s)return
  // The ply returns up the wall, follows the ceiling and ends over the
  // same counter. Mouldings and cupboard doors follow the bend as well.
  // Stop the inverted worktop short of the aisle even on a small lot.
  const ceiling=room.custom.rental.tiled?2.697:2.721
  const back=fitting(api,x+s*w/2,y,nx,ny,(ceiling+.008)*.5,s*PI/2)
  const over=fitting(api,x,y,nx,ny,ceiling,PI)
  serviceCounter(api,back,room,ceiling-.008-2*.941-.033,false,true)
  serviceCounter(api,over,room,w,false,true)
  // Half a matching tea service, still warm, on the upper surface.
  const u=s*.572
  teaCup(over,u,.435,.941,china,s,1,false,true)
  if(w>2.271)provisions(over,u-s*.268,.267,.941,.166,.133,.266,'mint')
  if(w>2.867)provisions(over,u-s*.466,.309,.941,.172,.143,.318,'oats')
}

function stool(api,p,home,wood){
  const o=fitting(api,p.x,p.y,0,-1,.008)
  const vinyl=home.cloth<.414?clay:home.cloth>.667?green:blue
  const painted=home.casework<.537
  const legs=painted?wood:linen,M=painted?361:370
  o.shade(0,0,.001,.57,.57)
  for(const s of [-1,1])for(const t of [-1,1]){
    o.bar([s*.154,t*.154,.006],[s*.101,t*.101,.579],.018,legs,M,8)
    o.turn(s*.154,t*.154,0,[[.022,0],[.021,.028],[.017,.033]],legs,M,8)
  }
  o.turn(0,0,0,[[.191,.209],[.197,.205],[.205,.211],[.204,.223],
    [.196,.226],[.19,.221],[.191,.209]],legs,M,22)
  o.turn(0,0,0,[[0,.547],[.191,.552],[.213,.567],[.213,.579],[.196,.587]],legs,M,22)
  o.turn(0,0,0,[[.188,.579],[.211,.591],[.218,.631],[.209,.665],[.187,.676],
    [.103,.679],[0,.673]],vinyl,448,22)
}

function linenPress(api,{x,y,w},wood){
  const o=fitting(api,x,y),door=w/4
  o.box(0,.329,.042,w,.572,2.184,tint(wood,.624),361)
  o.box(0,.339,0,w-.068,.496,.049,wood,361)
  o.box(0,.342,2.221,w+.027,.67,.063,wood,361)
  for(let i=0;i<4;i++){
    const u=(i-1.5)*door,side=i%2?-1:1
    o.box(u,.624,.09,door-.005,.018,2.115,linen,362)
    for(const z of [.163,1.14]){
      o.frame(u,.635,z,door-.061,.909,edge,linen,362)
      o.panel(u,.634,z+.041,door-.141,.825,tint(linen,.24),362)
      for(let j=0;j<21;j++)o.panel(u,.641,z+.049+.039*j,door-.14,.031,linen,362)
    }
    const a=u+side*(door/2-.038)
    o.bar([a,.626,1.081],[a,.662,1.081],.012,brass,31)
    o.disc(a,.664,1.081,.018,brass,31)
  }
}

function balusters(o,width,d,z,height,wood){
  const count=max(1,floor((width-.131)/.267))
  const profile=[[.029,0],[.029,.073],[.022,.088],[.034,.107],[.033,.131],
    [.019,.161],[.013,.44],[.019,.752],[.031,.798],[.027,.834],[.019,.862],
    [.024,.89],[.024,1]].map(([r,t])=>[r,height*t])
  for(let j=0;j<=count;j++)o.turn((j/count-.5)*(width-.122),d,z,profile,wood,361,8)
}

function divider(api,{x,y,Y,side:s,spindles},wood){
  const o=fitting(api,x,(y+Y)/2,s,0),length=Y-y
  o.box(0,0,.917,length,.243,.059,wood,361)
  o.box(0,0,.961,length+.016,.267,.026,wood,361)
  o.box(s*(length/2-.046),0,.017,.089,.215,.91,wood,361)
  for(const hand of [-1,1])o.box(0,hand*.084,.05,length,.021,.081,wood,361)
  if(spindles){
    balusters(o,length,0,.987,1.661,wood)
    o.box(0,0,2.647,length,.175,.074,wood,361)
  }
}

function servingHatch(api,room,{x,y,sill,head,w,rail},wood,parlor=false){
  const o=fitting(api,x,y+.08)
  for(const s of [-1,1]){
    o.box(s*(w/2-.014),0,sill,.031,.189,head-sill,wood,361)
    o.box(0,s*.113,sill+.022,w+.151,.039,.037,tint(wood,.79),361)
    const front=fitting(api,x,y+.08-s*.083,0,-s)
    front.frame(0,0,sill-.067,w+.131,head-sill+.132,edge,wood,361)
  }
  o.box(0,0,head-.027,w,.193,.026,wood,361)
  o.box(0,0,sill,w+.179,.485,.053,wood,361)
  if(rail)balusters(o,w-.064,0,sill+.053,head-sill-.079,wood)
  else if(parlor){
    stackVHS(o,-.281,0,sill+.053,room,room.profile.family^0x6dad13)
    if(room.profile.density>.226)
      pottedPlant(api,...o.at(.268,0,sill+.053),{kind:'calathea',seed:room.profile.family,detail:0,scale:.641})
  }else if(room.profile.clutter>.148){
    const u=.26*w
    dishStack(o,u,.036,sill+.053,.129,2,china,blue,room.profile.family)
    teaCup(o,u-.252,-.063,sill+.053,china,-1)
    if(room.profile.clutter>.46)
      pottedPlant(api,...o.at(-u,0,sill+.053),{kind:'spider',seed:room.profile.family,detail:0,scale:.644})
  }
}

// A built-in projection cabinet, still in service in the first
// sitting room. The two brackets pick up the case from the side
// walls, clear of the shared outlet and the access panel at the back.
function monitorRack(api,room,wood){
  const {seat,split,rental,home,returning}=room.custom
  const o=fitting(api,seat,split),{media}=rental
  const cloth=home.cloth>.496?green:blue
  const echo=media==='echo'
  o.box(0,.026,.713,1.968,.043,1.774,tint(wood,.51),361)
  for(let i=0;i<11;i++){
    const x=(i-5)*.167
    o.panel(x,.049,.731,.164,1.749,media==='panels'?wood:tint(cloth,.742),media==='panels'?361:265)
  }
  for(const s of [-1,1]){
    o.box(s*.967,.108,.163,.077,.218,2.351,wood,361)
    o.box(s*.946,.337,1.43,.037,.597,1.084,wood,361)
    o.bar([s*.956,.176,1.123],[s*.956,.572,1.466],.018,brass,31)
  }
  for(const z of [1.476,2.411]){
    o.box(0,.367,z,1.94,.671,.061,wood,361)
    o.panel(0,.704,z+.013,1.943,.004,tint(wood,1.429),361)
  }
  if(echo){
    // Both sets are bolted to a shelf. Only one shelf is underneath.
    const model=tubeStyle(home)
    pictureTube(fitting(api,seat-.443,split-.391,0,-1,1.537),model,returning?'off':'snow')
    pictureTube(fitting(api,seat+.443,split-.391,0,-1,2.411,PI),model,returning?'off':'blue')
    return
  }
  if(media==='studio'){
    const r=domesticSeed(room.profile.family^0x439876)
    for(let i=0;i<2;i++){
      const z=1.537+i*.386
      if(i)o.box(0,.223,z-.033,1.892,.367,.033,wood,361)
      for(let j=0;j<9;j++){
        if(r()>.573+.427*room.profile.clutter)continue
        const x=(j-4)*.201
        o.box(x,.217,z,.194,.307,.297,tint(linen,.593+.284*r()),20)
        o.box(x,.222,z+.267,.198,.327,.044,linen)
        o.panel(x,.372,z+.13,.152,.093,china)
        o.text('SET '+(home.day+400),x,.373,z+.165,.019,blue,.129)
        o.disc(x,.372,z+.046,.014,clay)
      }
    }
  }else{
    for(const s of [-1,1])stackVHS(o,s*.479,.491,1.537,room,room.profile.family^s*0x1af613)
    pottedPlant(api,...o.at(0,.337,1.537),{kind:'calathea',seed:room.profile.family,detail:0,scale:.849})
  }
}

export function houseFittings(api,room,wood){
  const {screen,closet,hatch,stations,media,receiving,stools}=room.custom.rental
  if(media!=='flat'&&media!=='frames')monitorRack(api,room,wood)
  if(screen)divider(api,screen,wood)
  if(closet)linenPress(api,closet,wood)
  if(hatch)servingHatch(api,room,hatch,wood)
  if(receiving)servingHatch(api,room,receiving,wood,true)
  for(const p of stools)stool(api,p,room.custom.home,wood)
  for(const [i,p] of stations.entries())counter(api,room,p,room.profile.seed^(i+1)*0x2785c4)
}
