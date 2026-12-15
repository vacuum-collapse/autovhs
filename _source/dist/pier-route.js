import {postRoll} from './post-plan.js'
import {activity,reserve,serviceRoute} from './service-kit.js'
import {backgroundScene} from './background.js'
import {phoneReceiver} from './public-phone.js'

// id 12 is also the unseen predecessor for direct starts in other wings.
// It owns the door position and the stream of random draws in that room.
export function pierSurvey({id,entry,profile:p,part,sign}){
  if(p.original||id===12&&(!part||part.hidden))return
  const r=postRoll(p.seed^0x3381e53c)
  const A=+Math.max(-4.56,Math.min(4.56,(r()<.4?.81*entry:0)+8.78*(r()-.5))).toFixed(5)
  const dir=Math.abs(A)>1.4?-Math.sign(A):sign
  // Both ends still need the complete counter, poster and phone bank.
  const gap=5.36+r()*(Math.min(10.79,7.362-dir*A)-5.36)
  const B=A+dir*gap
  const sidetrack=r()<.5?-1:1
  const u=[0,3.11*sidetrack,7.437*sidetrack,7.437*sidetrack,10.26][Math.floor(5*r())]
  const portal=A+dir*u,throat=Math.min(13.86-Math.abs(portal),1.48+r()*1.403)
  const mouth=2.031+.525*r(),cross=5.994+.281*r()
  const claim=Math.abs(u)>5?portal:A+dir*7.437
  const sleeve=r()<.54?2.39+2.14*r():0
  const returnLane=r()
  const back=returnLane<.31?'straight':returnLane<.61?'aisle':'exchange'
  const span=Math.max(10.99,gap+2.613)+r()*.816
  const office=B-dir*(span+6.68)/2
  const officeWidth=span-6.68-2.38
  const lofts=[]
  for(const [x,d] of [[A,0],[B,28.8]]){
    if(r()<.32)continue
    const width=2.384+2.16*r(),roof=4.799+4.197*r()
    const flip=r()<.126*p.weirdness+.473*p.decoherence
    const side=flip&&width>2.937&&roof>6.524?(d?dir:-dir):0
    lofts.push({x,d,width,roof:flip?Math.max(5.884,roof):roof,flip,side})
  }
  // A shared operator keeps the same colours. Lost property, oversized
  // luggage, parcel freight and currency exchange trade places locally.
  const home=(p.edition+(p.family>>>30))%4
  const edition=r()<.45*p.mixedness?(home+1+Math.floor(3*r()))%4:home
  const siding=Math.max(-13.71,Math.min(13.71,B-dir*(span+1.726+1.419*r())))
  return {A,B,dir,portal,throat,mouth,cross,claim,sleeve,back,span,office,officeWidth,lofts,edition,
    siding,lockers:[],posters:[]}
}

export function tracePier(ctx,c,turn){
  const {entry,node,id,seed,profile,wall}=ctx
  const {A,B,portal:P,throat,mouth,cross,claim,dir:v,sleeve,back,span,office,officeWidth,lofts}=c.journey
  const r=postRoll(profile.seed^0xbe47d372)
  const {via,length}=serviceRoute(entry,node)
  const distance=Math.abs(P-entry),left=Math.min(entry,P),right=Math.max(entry,P)
  if(distance>.1){
    via(entry,mouth,1.42)
    via(P,mouth,1.47)
  }
  const approach=length(P,4.557)
  if(P!==A){
    via(P,cross,1.314)
    via(A,cross,1.537)
  }
  const aisle=length(A,7.1)
  // Some openings are already among the banks, some still in the
  // underground approach, others look sideways along the claim belt.
  const pick=r()
  c.intro=pick<.29&&distance>3.98?2.37+(distance-2.13)*r():
    pick<.71?approach-2.079+r()*1.912:aisle-.81-r()*(P===A?1.41:Math.abs(P-A)*.784)
  c.walkMargin=.228
  c.practicals=[]
  c.lights.push([P,mouth,.76],[entry,mouth,.65],[A,49.62,.62])
  for(let x=left+3.41;x<right-1;x+=3.41)c.lights.push([x,mouth,.58])
  if(distance>3.58){
    // A baggage subway beside the pier turns across the whole front of
    // the first hall. Keep room for the incoming door and outgoing throat.
    const turnIn=Math.sign(P-entry)
    const jamb=entry-turnIn*(1.973+r()*1.203)
    if(Math.abs(jamb)<13.71)wall(jamb-.16,.03,jamb+.16,4.51)
    const end=P+turnIn*(throat+.497+r()*.684)
    if(Math.abs(end)<13.67)wall(end-.11,.03,end+.11,4.51)
    for(let x=entry;Math.abs(x-P)>throat+1.339;x+=turnIn*2.093){
      const y=4.465
      c.journey.lockers.push({x,y})
      reserve(c,x,y-.257,1.938,.612,0,2.137)
    }
  }
  const handed=Math.sign(A-P)
  for(let reach=throat+1;reach<Math.abs(P-A)+1.872;reach+=2.793){
    const x=P+handed*reach
    if(Math.abs(x-P)<throat||Math.abs(x)>13.29)continue
    c.journey.posters.push(x)
    reserve(c,x,5.047,1.113,.164,.547,1.692,false)
  }
  reserve(c,claim,8.3,3.403,1.89,0,2.2)
  c.practicals.push([claim,7.501,2.135,.431,1.17,1.139,.951,.617,.109])
  via(A,turn,1.56)
  via(B,turn,1.32)
  const crossing=length(B,25.41)
  if(sleeve){
    // The opposite side of the telescoping bridge opens into a small
    // observation bay. Keep the aircraft-side view clear at the beacon.
    const reach=1.334+sleeve*.439
    via(B,25.482,.911)
    via(B-v*reach,27.218,1.433)
    via(B,29.012,1.08)
    for(const y of [23.49,29.69])reserve(c,B-v*(1.61+sleeve/2),y,sleeve+.33,.189,0,2.76)
    c.lights.push([B-v*(1.39+sleeve*.54),26.4,.514])
  }
  for(const s of [-1,1]){
    for(const [y,Y] of [[19.33,23.49],[23.49,29.69],[29.69,33]]){
      const extra=y===23.49&&s===-v?sleeve:0
      reserve(c,B+s*(1.6+extra),(y+Y)*.5,.352,Y-y,0,2.76,false)
    }
  }
  via(B,36.1)
  const turnOut=turn+28.8
  let bureau
  if(back==='straight')via(B,turnOut,1.64)
  else{
    const lane=B-v*6.68
    via(B,41.36,1.29)
    bureau=length(lane,41.36)
    via(lane,41.36,1.22)
    if(back==='exchange'){
      // Turn against the passenger flow around the landside of the
      // exchange office, between the back of the booth and the jetway.
      via(lane,35.067,1.53)
      via(B-v*span,35.067,1.43)
      via(B-v*span,turnOut,1.71)
      // The rear corridor has its own staff lift and a door into the
      // blind end of the pier. It can be a very narrow passage.
      const x=c.journey.siding
      wall(x-v*.209,33.77,x,39.31)
      wall(x-v*.209,40.51,x,47.71)
      wall(x-v*.209,39.31,x,40.51,2.17)
      reserve(c,x+.141*v,35.442,.311,2.709,0,2.53)
      reserve(c,lane,33.935,1.964,.372,.621,1.835,false)
      for(const y of [35.02,39.63,43.69])c.lights.push([B-v*span,y,.512])
    }else via(lane,turnOut,1.21)
    reserve(c,office,39.957,officeWidth+.431,6.497,0,2.608)
  }
  via(A,turnOut,1.36)
  for(const loft of lofts){
    const {x,d,width,roof,flip}=loft
    loft.pendants=[]
    for(const y of [8.352,12.351]){
      // Leave the sightline through the inverted doorway open. Two
      // smaller fluorescent housings share the single ballast.
      for(const u of flip?[-width+.774,width-.774]:[0]){
        const size=flip?1.137:2.522
        loft.pendants.push({u,y,size})
        c.practicals.push([x+u,y+d,3.39,flip?.582:1.213,.954,1.103,1.164,size*.395,.186])
      }
      if(!flip)c.practicals.push([x-v*(width-.18),y+d,roof-1.243,.476,1.18,.984,.631,.131,.684])
    }
  }
  // Storms already in the programme keep their cue and the entire sky.
  // None of these activities asks the operator to stop or even turn.
  if(!backgroundScene({id,seed,kind:'concourse',custom:c},[])&&r()<.844){
    const trigger=approach-1.46+1.221*r()
    const pick=r()
    if(bureau&&pick<.391){
      const x=office+v*officeWidth*.5
      c.background={...activity('counterShutter',x,41.147,1.784,0,bureau-6.12,1.247),span:5.43}
    }else if(sleeve&&pick>.583){
      const line=phoneReceiver(B-v*(1.61+sleeve/2)+.226*sleeve,29.573,0,0,-1)
      c.background=activity('busyLine',line.x,line.y,line.z,0,crossing+.786+r(),1.333)
    }else c.background=activity('wheelSkip',claim,8.035,.883,0,trigger,1.52)
  }
}

export function pierFootprints(c){
  for(const {x,y,n} of c.benches)reserve(c,x,y,.614*n+.093,.846,0,1.127,false)
  for(const {x,y} of c.cases)reserve(c,x,y,.661,.52,0,.93,false)
  for(const {x,y} of c.desks)reserve(c,x,y,3.969,1.031,0,1.42,false)
  for(const [x,y] of [[c.B,17.895],[c.A,46.695]])
    for(const side of [-1,1])reserve(c,x+side*1.425,y,.376,1.458,0,1.034,false)
}
