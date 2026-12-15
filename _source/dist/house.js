import {cartonShader} from './house-paper.js'
import {householdTrim,panelShader,partitionPlan} from './door-casings.js'
import {rentalPlan,houseClearance} from './house-plan.js'
import {houseFittings} from './house-fittings.js'
import {annex,annexShader} from './house-annex.js'
import {answerShader,answeringMachine} from './answer-phone.js'
import {sideboardShader,sideboard} from './sideboard.js'
import {diningShader,supper,diningOccluders} from './dining.js'
import {windowShader,dressedWindow,wallAlbum,duplex} from './window-dress.js'
import {ovenGlass} from './microwave.js'
import {lightFittings,floorFixture,standardFlex} from './lamps.js'
import {loungeShader,domesticBays,personalEffects,hiddenRoom} from './lounge.js'
import {kitchen,kitchenShader} from './kitchen.js'
import {tenantDetails,fitting} from './domestic.js'
import {television,cabinetFlex} from './receiver.js'
import {televisionPane} from './picture-tube.js'
import {suite,parlorPlan,parlorOccluders,upholsteryShader} from './upholstery.js'

// Keep the published drawing and its random stream intact.
function original(r,c,side){
  const w=4.02+.8*r(),start=4.61+r()*1.15,split=13.45+r()*2,end=23.17+1.32*r()
  const door=c+side*(w-1.54),seat=c-side*(.65+r()*.62)
  const exit=c-side*Math.min(5+c*side,w-1.58)
  const oven=c+side*(.56+.72*r()),pass=1.6+.5*r()
  const turn=2.28+r()*.36,long=split-(2.96+.64*r())
  return {w,start,split,end,door,seat,exit,oven,pass,turn,long,vestibule:seat,opening:1.56}
}

// The same rented house reassembled beyond the service corridor. The
// television and microwave have both lost power at some point tonight.
export function planHouse({last,entry,sign,r,ri,wall,node,depth,H,profile={}}){
  const returning=last==='bathroom'
  const c=Math.max(-3.1,Math.min(3.1,entry+sign*(2.5+r()*1.8)))
  const side=r()<.5?1:-1
  const rental=rentalPlan(profile,returning,entry,c,side)
  const {w,start,split,end,door,seat,exit,oven,pass,turn,long,vestibule,opening}=rental||original(r,c,side)
  const approach=[Math.min(entry,vestibule)-1.21,Math.max(entry,vestibule)+1.21]
  const L=c-w,R=c+w
  const A=c-(rental?(side===1?rental.left:rental.right):w)
  const B=c+(rental?(side===1?rental.right:rental.left):w)
  // The tenant and the building have separate seeds. The carpenter can
  // reassemble a room facing the other way without changing the tapes.
  const home=tenantDetails(profile)
  const floorRuns=[[approach[0]-.03,approach[1]+.03,0,start,.14],
    [L-.028,R+.028,start,split+.16,.118],[exit-1.128,exit+1.128,end,depth,.16]]
  const soffits=[[approach[0]-.03,approach[1]+.03,0,start],
    [L-.03,R+.03,start,end],[exit-1.13,exit+1.13,end,depth]]
  if(L!==A||R!==B){
    soffits[1][3]=split+.08
    soffits.push([A-.03,B+.03,split+.08,end])
  }
  // The return along the front of the lounge accommodates arrivals from
  // either edge of a previous building, with a continuous inner enclosure.
  const bays=domesticBays({home,profile,wall,floorRuns,soffits,c,w,side,start,end,H,rental})
  const posts=[]
  function divide(l,h,y,x,width){
    wall(l,y,x-width/2,y+.16)
    wall(x+width/2,y,h,y+.16)
    wall(x-width/2,y,x+width/2,y+.16,2.14,H)
    posts.push({x,y,width})
  }
  for(const s of [-1,1]){
    const a=approach[s===1?1:0]
    wall(a,.01,a+s*.16,start)
    wall(exit+s*1.11,end+.16,exit+s*1.27,depth-.22)
  }
  divide(Math.min(L-.16,approach[0]-.16),Math.max(R+.16,approach[1]+.16),start,vestibule,pass)
  divide(Math.min(A,L),Math.max(B,R),split,door,opening)
  divide(A-.16,B+.16,end,exit,1.53)
  if(Math.abs(entry-vestibule)>.55){node(entry,turn,.8);node(vestibule,turn,.85)}
  else node(vestibule,turn)
  if(rental){
    for(const bounds of rental.walls)wall(...bounds)
    posts.push(...rental.openings)
    for(const waypoint of rental.path)node(...waypoint)
  }else{
    node(seat,long,.52)
    node(door,long,.92)
    node(door,split+2.55,.9)
    node(oven,split+2.55,.92)
    node(oven,end-3.29,.71)
    node(exit,end-3.29,.85)
  }
  node(exit,depth-2)
  const stops=[{type:'family',device:'vcr',x:seat,y:long-.26,atX:seat,atY:split-.844,z:1.04,sign:side},
    {type:'family',device:'oven',x:oven,y:rental?rental.stop-.205:end-3.5,atX:oven+.14,atY:end-.59,z:1.156,sign:-side}]
  const sofa=ri(2,4),f=(profile.family??ri(0,200))%4
  const density=profile.density??r(),extra=profile.weirdness??r()
  const variant=ri(0,2),seats=ri(2,4),blind=ri(0,2),size=.89+r()*.26
  const lights=[],practicals=[],pendants=[]
  function bulb(x,y,e,drop=0,cold=false){
    const style=!drop?'plafond':drop===.045?'enamel':'paper'
    const z=style==='plafond'?2.601:2.51-drop
    practicals.push([x,y,z,e,...(cold?[.81,1.08,1.21]:[1.29,.89,.53]),.19,.19,style])
    pendants.push({x,y,z,cold,style})
  }
  bulb(entry,turn,.51)
  if(Math.abs(entry-vestibule)>3.4)bulb(vestibule,turn,.38)
  const lampX=seat-(rental?.lampSide??side)*1.51,lampY=split-.65
  const standard=floorFixture(home)
  practicals.push([lampX,lampY,standard.z,.409,1.414,.77,.377,.19,.19,standard.style])
  practicals.push([c+side*(w-.094),bays[0].y,1.562,.153+.36*home.glass,.321,.646,1.21,.17,1.033])
  const farther=bays[1],reach=rental?.left??w
  if(farther.encore||farther.use==='dining'||farther.use==='tapes')
    bulb(c-side*(reach+farther.depth*.467),farther.y,.531,.296,home.sill>.56)
  else if(farther.use==='garden')practicals.push([c-side*(reach+.371),farther.y,1.771,.48,.437,.753,1.24,.19,.859])
  else if(farther.use==='utility')practicals.push([c-side*(reach+.243),farther.y,1.796,.264,.871,1.07,1.193,.17,.736])
  else if(farther.width)practicals.push([c-side*(reach+.207),farther.y,1.899,.087,1.287,.926,.673,.089,.415])
  practicals.push([seat,split-.972,1.032,.094,...(returning?[1.24,1.35,1.63]:[.26,.58,2.34]),.286,.211])
  if(rental)for(const light of rental.lights)bulb(...light)
  else{
    bulb(c+side*1.35,start+2.87,.76,.14)
    bulb(door,split-1.28,.29)
  }
  bulb(oven,end-2.37,.78,.045,true)
  bulb(exit,rental?.scale==='small'?end-2.593:end-3.63,.43,.09)
  if(!rental)bulb(c,split+2.17,.54)
  bulb(exit,(end+depth)/2,.39)
  practicals.push([oven,end-.55,1.464,.117,1.36,.98,.53,.74,.1])
  for(const a of [-.946,1.26])practicals.push([oven+side*a,end-.413,1.451,.071,1.238,.983,.632,.473,.123])
  const custom={type:'house',noAuto:true,mirrors:[ovenGlass(home,oven,end),televisionPane(home,seat,split)],returning,home,floorRuns,soffits,bays,plaster:true,lights,practicals,pendants,stops,
    c,side,w,start,split,end,door,seat,oven,pass,turn,posts,long,lampX,lampY,
    sofa,f,density,extra,variant,seats,blind,size}
  if(density>.103)custom.answer={x:c-side*(w-.218),y:split-2.981+side*.018,z:.927,triggerY:start+.34}
  if(rental){
    custom.rental=rental
    if(!rental.tables.length)custom.seats=0
    const room={custom,profile}
    custom.walkMargin=.361
    custom.walkBlocks=houseClearance(custom,parlorPlan(room),partitionPlan(room))
    custom.occluders=[]
    if(rental.media!=='flat'&&rental.media!=='frames')
      custom.occluders.push([{x:seat,y:split-.34},1.95,.584,1.476,2.471])
    for(const p of rental.stools)custom.occluders.push([p,.395,.395,.557,.683])
    for(const {x,y,nx,ny,w,upper,fold} of rental.stations){
      custom.occluders.push([{x:x+.33*nx,y:y+.33*ny},nx?.591:w,nx?w:.591,.06,.94])
      if(upper)custom.occluders.push([{x:x+.19*nx,y:y+.19*ny},nx?.31:w,nx?w:.31,1.49,2.284])
      if(fold){
        custom.occluders.push([{x,y:y-.33},w,.591,1.78,2.694])
        custom.occluders.push([{x:x+fold*(w/2-.48),y:y-.33},.921,.591,.94,1.78])
      }
    }
  }
  custom.occluders=[...(custom.occluders||[]),...parlorOccluders({custom,profile}),...diningOccluders(custom,exit)]
  return {exit,door:1.76,custom}
}

export const houseShader=`
  ${windowShader}
  }else if(kind==574){
    // A timber skirting board with a separate quarter-round shoe,
    // shellacked bead and a rubbed cove below the cap.
    float run=local.x+local.y;
    vec3 grain=tex(patina,vec2(P.z*8.15,run*.376));
    vec3 pore=tex(carpet,vec2(P.z*5.869,run*.814));
    float wave=sin(P.z*401.+grain.g*8.79+.837*sin(run*6.87));
    float shade=.697+.364*grain.b+.173*grain.g+.128*pore.r+.039*wave;
    float rim=line(P.z-.104,.002)+line(P.z-.013,.003);
    float gap=line(P.z-.018,.0018)+line(P.z-.096,.0017);
    c=vec3(.241,.107,.041)*(shade+.179*rim-.341*gap-.103*muck);
    c*=.713+.281*smoothstep(.002,.051,P.z);
    c+=vec3(.127,.081,.047)*rim*upkeep.z;
    highlight(reflect(-v,normalize(n+.012*(pore.rbg-.51))),.147+.086*upkeep.z,.097);
  }else if(kind==117){
    // Identical mains-synchronised flashes on separate pieces of hardware.
    float lit=1.-smoothstep(.44,.55,abs(fract(seconds*.72)-.5)*2.);
    c=vec3(.04+lit*1.69);
  ${kitchenShader}
  ${loungeShader}
  ${upholsteryShader}
  ${diningShader}
  ${sideboardShader}
  ${answerShader}
  ${panelShader}
  ${cartonShader}
  ${annexShader}
`

export function buildHouse(room,api){
  const {face}=api
  const {exit}=room
  const {side:s,split,seat,lampX,lampY,f}=room.custom
  const wood=[[.309,.157,.068],[.189,.071,.036],[.396,.192,.07],[.151,.083,.045]][f]
  const cloth=[[.127,.211,.166],[.29,.129,.102],[.303,.215,.12],[.123,.174,.26]][f]
  // Plastered ceilings and broadloom are clipped to the occupied plan.
  for(const [x,X,y,Y] of room.custom.soffits)
    face([x,y,2.721],[X-x,0,0],[0,Y-y,0],[0,0,-1],28,.286)
  householdTrim(api,room,wood)
  lightFittings(api,room)
  personalEffects(api,room,wood)
  dressedWindow(api,room,wood,cloth)
  wallAlbum(api,room,wood)
  suite(api,room,wood,cloth)
  sideboard(api,room,wood)
  answeringMachine(api,room)
  // Matching plugs share a yellowed duplex outlet. Leave a lazy loop
  // on the carpet between the standard lamp and the back of the cabinet.
  const hand=room.custom.rental?.lampSide??s
  const jack=seat-hand*1.103
  duplex(fitting(api,jack,split),wood)
  standardFlex(api,hand,jack,lampX,lampY)
  cabinetFlex(api,room,jack,.348,hand)
  television(api,room,wood)
  kitchen(api,room,wood)
  const {rental}=room.custom
  if(rental){
    houseFittings(api,room,wood)
    annex(api,room,wood)
    for(const [i,q] of rental.tables.entries())
      supper(api,fitting(api,q.x,q.y,q.nx,q.ny),room,wood,cloth,q.duplicate,!q.recess,i)
  }else supper(api,fitting(api,exit,split+2.147),room,wood,cloth)
  hiddenRoom(api,room,wood,cloth)
}
