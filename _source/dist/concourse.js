import {amenityBay} from './gate-furniture.js'
import {pierShell,airlineClock,suspendedCeiling} from './gate-finish.js'
import {boardingSeats} from './gate-seats.js'
import {gateMarker,boardingDoors} from './gate.js'
import {boardingCounter} from './boarding.js'
import {hardCase} from './baggage.js'
import {buildJetway} from './jetway.js'
import {buildFlaps} from './flaps.js'
import {pierSurvey,tracePier,pierFootprints} from './pier-route.js'
import {transferCourt} from './transfer-court.js'

// Two physically separate lounges share a seating plan, gate number, and
// even the empty spaces in the seat banks. The bridge never teleports.
export function planConcourse(ctx){
  const {r,ri,entry,sign,wall,pillar,node,depth,H,W,profile}=ctx
  const journey=pierSurvey(ctx)
  const A=journey?.A??Math.max(-4.65,Math.min(4.65,entry))
  const dir=journey?.dir??(Math.abs(A)>1.4?-Math.sign(A):sign)
  // Leave space for the sliding leaves and track beside the board.
  const gap=5.4+.6*ri(0,1)
  const B=journey?.B??A+dir*gap,turn=15.84+r()*.33
  const gate=ri(1,9)*11,finish=ri(0,2),rowCount=ri(3,4),bankSize=ri(3,5)
  // Keep the original three draws even when a finish is prescribed.
  // Removing the early rows opens up the entrance without disturbing
  // the bag at the end of the aisle or the sequence of later stops.
  const scheme={tile:0,wood:1,paint:2}[profile.material]??finish
  const n=profile.density<.138?2:profile.density<.227?3:profile.density>.86?Math.min(5,bankSize+1):bankSize
  const rows=profile.density<.07?1:profile.density<.179?2:rowCount
  const bankWidth=n
  const benches=[],lights=[],cases=[],desks=[]
  const deck={A,B,dir,gate,scheme,rows,bankWidth,benches,lights,noAuto:true,cases,desks,trolley:ri(0,1)}
  const occluders=deck.occluders=[]
  const reach=Math.min(W+dir*A,W-dir*B)-6.604
  deck.booth=reach>1.196&&profile.complexity>.361?Math.min(3.12,reach):0
  deck.baggageCart=(deck.trolley||profile.density>.79)&&profile.density>.114
  const stops=deck.stops=[]
  const stop=(type,x,y,atX,atY,z)=>stops.push({type,x,y,atX,atY,z,sign:dir})
  if(journey){
    deck.journey=journey
    tracePier(ctx,deck,turn)
  }else{
    if(Math.abs(entry-A)>.1){node(entry,2.27,1.3);node(A,2.27,1.3)}
    node(A,6.96)
    node(A,turn,1.56);node(B,turn,1.32)
    node(B,36.1);node(B,turn+28.8,1.64);node(A,turn+28.8,1.36)
    lights.push([A,2.15,.61],[A,49.62,.62])
  }
  stop('board',A,13.72,A,18.69,2.13)
  stop('release',B,16.98,B,18.81,1.65)
  stop('apron',B,25.41,B+dir*5.2,29.57,1.75)
  stop('duplicate',B,38.04,B,47.49,2.13)
  Object.assign(stops.at(-1),{caseX:B+dir*1.43,caseY:41.36})
  function portal(x,y,Y,r,h){
    wall(-W,y,x-r,Y);wall(x+r,y,W,Y);wall(x-r,y,x+r,Y,h,H)
  }
  // A narrow predecessor may have no end wall outside its own aisle.
  if(journey)portal(entry,0,.192,1.2,2.25)
  for(const y of [21.2,25,28.8,32])lights.push([B,y,y===28.8?.38:.66])
  for(const side of [-1,1]){
    wall(side*W,0,side*(W+.24),19.33)
    wall(side*W,33,side*(W+.24),depth)
    for(let i=0;i<rowCount;i++){
      const y=journey?(rowCount===4?[7.69,9.55,11.47,13.66]:[7.69,11.47,13.66])[i]:7.11+i*(6.55/(rowCount-1))
      const seat={n,flip:i%2===1&&scheme===2,skip:r()<.17?ri(0,bankSize-1)%n:-1}
      if(i<rowCount-rows)continue
      const span=side*(1.56+bankWidth*.307)
      benches.push({...seat,x:A+span,y},{...seat,x:B-span,y:y+28.8})
    }
  }
  for(const [x,g,d,v] of [[A,B,0,dir],[B,A,28.8,-dir]]){
    const loft=journey?.lofts.find(b=>b.d===d)
    portal(d?x:journey?.portal??x,d?33:4.51,d+4.97,d?1.6:journey?.throat??1.89,2.32)
    portal(g,d+18.91,d+19.33,1.29,2.23)
    for(const s of [-1,1]){
      const u=x+s*5.15
      for(const y of [journey?7.69:5.94,10.45,13.54])pillar(u,y+d,.41,.53)
    }
    for(const u of [-7,-3.6,0,3.6,7])for(const y of [6.36,9.98,13.5,17.38]){
      // A practical pendant replaces each ceiling fitting in the cut.
      const lamp=Math.round((x+u-.6)/1.2)*1.2+.6
      if(loft&&y<16&&Math.abs(lamp-x)<loft.width+.558)continue
      const power=u===0?.81:Math.abs(u)>5?.39:.67
      lights.push([x+u,y+d,power*(d?.79:1)])
    }
    lights.push([g,d+17.18,.68])
    // Pools of light continue into the unoccupied ends of the hall.
    for(const s of [-1,1])for(const y of [8.52,15.92])
      if(Math.abs(x-11.75*s)>8)lights.push([11.75*s,d+y,.4])
    cases.push({x:x-v*1.43,y:d+12.56})
    desks.push({x,y:d+17.709})
    occluders.push(
      [{x:x-v*2.959,y:d+18.357,a:-v*.153},.711,.616,.012,1.884],
      [{x:x-v*3.77,y:d+15.679,a:-v*.299},.914,.143,.615,1.916])
    if(deck.booth)occluders.push([{x:x-v*(6.397+deck.booth*.5),y:d+18.153},deck.booth,1.461,.102,2.447])
    if(deck.baggageCart)occluders.push([{x:x-v*2.59,y:d+15.473,a:-v*(.144+.464*profile.disorder)},.531,.812,.189,.571])
  }
  for(const s of [-1,1])wall(A+s*1.47,48.13,A+s*1.7,depth)
  portal(A,depth-.22,depth,1.275,2.32)
  if(journey)pierFootprints(deck)
  return {exit:A,door:2.55,custom:deck}
}

export function buildConcourse(room,api){
  pierShell(room,api)
  buildJetway(room,api)
  boardingDoors(room,api)
  // Reuse dimensional details, but bake the light at each actual point.
  lounge(room,api,false)
  lounge(room,api,true)
  if(room.custom.journey)transferCourt(room,api)
}
function lounge(room,api,second){
  const d=second?28.8:0
  const {scheme,gate}=room.custom
  const A=second?room.custom.B:room.custom.A,B=second?room.custom.A:room.custom.B
  const dir=room.custom.dir*(second?-1:1)
  const benches=room.custom.benches.filter(p=>second===(p.y>30)).map(p=>({...p,y:p.y-d}))
  const shift=([x,y,z])=>[x,y+d,z]
  const face=(p,...args)=>api.face(shift(p),...args)
  const box=(x,y,z,X,Y,Z,...args)=>api.box(x,y+d,z,X,Y+d,Z,...args)
  const tube=(p,q,...args)=>api.tube(shift(p),shift(q),...args)
  const light=(x,y,...args)=>api.light(x,y+d,...args)
  const letter=(text,p,...args)=>api.letter(text,shift(p),...args)
  const bay={face,box,tube,light,letter,quad:api.quad,decal:api.decal,
    vert:(p,...args)=>api.vert(shift(p),...args),
    rounded:(center,h,r,point,...args)=>api.rounded(center,h,r,p=>shift(point(p)),...args)}
  suspendedCeiling(bay,A,room.custom,room.profile,d)
  airlineClock(bay,A-dir*2.959,18.837,second)
  boardingSeats(bay,benches,A,dir,room.custom,room.profile,second)
  amenityBay(bay,A,B,dir,room.custom,room.profile,second)
  boardingCounter(bay,A,dir,room.custom,room.profile)
  buildFlaps({custom:{A,gate,frozen:second,scheme}},bay)
  gateMarker(bay,second?A:room.custom.journey?.portal??A,second?4.113:4.412,room.custom)
  gateMarker(bay,B,second?18.813:18.291,room.custom)
  hardCase(bay,A-dir*1.43,12.56,room.custom,room.profile)
}
