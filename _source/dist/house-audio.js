import {sideboardPlan} from './sideboard.js'
import {parlorPlan} from './upholstery.js'
import {tubeStyle} from './picture-tube.js'
import {kitchenPlan} from './cabinetry.js'

const tau=2*Math.PI
const sat=x=>Math.min(1,Math.max(0,x))
function smooth(t,a,b){
  const u=sat((t-a)/(b-a))
  return u*u*(3-2*u)
}

// All coordinates are on the hardware. Only the later digital
// receiver tunes 91.80 FM. A bare shelf cannot play it.
const mounted=new WeakMap()
export function household(room){
  if(mounted.has(room))return mounted.get(room)
  const {home,seat,split,oven,end}=room.custom
  // Match media-deck's three slots. check-mechanics compares all
  // three against the drawing, whose test export shares a player name.
  const slot=home.pattern<.54?-.061:home.pattern>.796?-.001:-.012
  const front=.410,hinge=.495
  const deck={x:seat+slot,y:split-.44-front,z:hinge-.02}
  const style=tubeStyle(home)
  const screen=style===2?[{x:seat+.28,y:split-.731,z:.868,side:0}]:
    [-1,1].map(side=>({x:seat+side*(style?.374:.224),y:split-.736,z:style?1.031:.751,side}))
  const speaker=room.profile.density>.413||home.casework<.3
  const receiver=speaker&&home.casework<=.594&&home.note<.4
  const stereo=receiver?[-1,1].map(side=>({
    x:seat+side*.608,y:split-.55,z:.798,side,cloth:home.sill<=.42})):[]
  const g=kitchenPlan(room)
  const fridge=g.fridge?{x:oven+g.X(g.space-.531),y:end-.742,z:.063}:null
  // Borrow the case and seat dimensions before discarding the drawing
  // lists. A velvet sofa damps more of a close return than a leather one.
  const board=sideboardPlan(room),suite=parlorPlan(room)
  const clock=board.clock?{x:board.x+board.side*.128,y:board.y,z:1.615}:null
  const soft=suite.fabric==='velvet'?1:suite.fabric==='leather'?.48:.82
  const seats=[]
  for(const name of ['main','reading']){
    const piece=suite[name]
    if(piece)seats.push({...piece,soft:soft+(name===suite.blanket?.19:0)})
  }
  const {c,w,bays}=room.custom,bay=bays[0]
  const tied=room.profile.ornament>.385||home.cloth<.239
  const edge=c+bay.side*w,D=bay.depth-.077
  const half=.5*bay.width,side=Math.min(.633,.173+.331*bay.depth)
  const rebate={x:edge+bay.side*(D-.071),y:bay.y,z:bay.sill+(bay.head-bay.sill)*.448}
  const bayFrame={edge,half,side,D,tied,rebate}
  // Keep the open volumes, their average occupancy and the drape
  // coverage. Every further room gets to discard these with its mesh.
  const books=board.modules?board.books.length/(24*board.modules):0
  const fabric=sat(seats.reduce((a,p)=>a+p.width*p.soft,0)/4.2)
  const dead=sat(.49*fabric+.17*sat(books)+.18*room.profile.density+(tied?.086:.16))
  const layout={deck,screen,stereo,fridge,clock,bayFrame,seats,dead}
  mounted.set(room,layout)
  return layout
}
// Return only the tick about to happen. A muted spell or a long
// frame cannot send the movement through a backlog of missed seconds.
export function houseClock(room,f,last){
  const second=Math.floor(f.t+.067)
  if(second===last||f.t-second>.119)return
  const p=household(room).clock
  if(!p)return
  const d=Math.hypot(f.x-p.x,f.y-p.y)
  const reach=1-smooth(d,1.51,6.21)
  if(!reach)return
  return {...p,id:room.id,kind:'quartz',mechanical:true,variant:second,level:.61*reach}
}
// Glass sits behind the inner sill, with two splayed side lights. A
// gathered drape returns very little; the thin sheer passes a quieter,
// later reflection of the sash behind it.
export function housePanels(f,r,add){
  const c=r.custom,b=c.bays[0]
  if(f.y<c.start||f.y>c.split)return
  const {bayFrame,seats,clock}=household(r)
  if(f.z<b.head){
    const {edge,half,side,D,tied}=bayFrame
    const outer=half-side,s=b.side,glass=edge+s*(D+.024)
    const gap=half-.019-b.width*(.297+c.home.china*.093)*1.04
    if(f.z>b.sill){
      add(glass,b.y-outer,0,2*outer,Math.abs(f.y-b.y)<gap?.896:.611)
      for(const u of [-1,1])add(edge,b.y+u*half,s*D,-u*side,.56)
    }
    const a=half+.171,t=1-f.z/b.head
    const waist=t<.53?(1-t/.53)**1.41:((t-.53)/.47)**.94
    const span=.786+.148*c.home.pattern
    const width=tied?.3+waist*(span-.3):.958*span
    for(const u of [-1,1])add(edge-.288*s,b.y+u*a,0,-u*width,.18)
  }
  if(clock&&f.z>=1.09&&f.z<=1.81)add(clock.x,clock.y-.156,0,.312,.72)
  if(f.z<=.893)for(const p of seats){
    const x=p.x-p.nx*.293,y=p.y-p.ny*.293
    add(x-p.ny*p.width*.5,y+p.nx*p.width*.5,p.ny*p.width,-p.nx*p.width,.44-.239*p.soft)
  }
}
export function houseMix(f,r){
  const {start,split,end,bays}=r.custom
  const lounge=smooth(Math.min(f.y-start,split-f.y),-.86,.93)
  const kitchen=smooth(Math.min(f.y-split,end-f.y),-.86,.93)
  const {dead,seats,bayFrame}=household(r)
  let near=0
  for(const p of seats){
    const dx=f.x-p.x,dy=f.y-p.y
    const h=Math.max(0,Math.abs(dx*p.ny-dy*p.nx)-.5*p.width)
    const v=dx*p.nx+dy*p.ny
    near=Math.max(near,p.soft*(1-smooth(h*h+v*v,.22,6.61)))
  }
  const drapes=(bayFrame.tied?.61:1)*(1-smooth(Math.abs(f.y-bays[0].y),1.53,2.4))*
    (1-smooth(Math.abs(f.x-bayFrame.edge),.34,2.71))
  const absorb=sat(.79*dead+.26*near+.19*drapes)
  return {space:.191-(.018+.064*absorb)*lounge+.101*kitchen,
    tail:.029-.011*absorb*lounge+.024*kitchen,
    bright:.344-.127*absorb*lounge+.282*kitchen,roof:2.76}
}
export function houseCues(room){
  const c=room.custom
  if(!c.home)return []
  const family=room.profile.family??room.seed
  const item=(kind,p,at,span,level)=>({...p,kind,at,span,level,id:room.id,
    family,variant:family^Math.imul(p.side??0,0x714f67),domestic:true,mechanical:true})
  if(c.returning){
    if(!c.answer)return []
    const {x,y,z}=c.answer
    return [item('messages',{x,y,z},.66,1.417,.97)]
  }
  const {deck,screen,stereo}=household(room)
  const cues=[item('loadTape',deck,.204,1.396,.86+.22*room.profile.wear)]
  // The head locks and the screen noise changes after the gate seats.
  for(const p of screen)cues.push(item('lockRaster',p,1.501,2.18,screen.length>1?.68:1))
  for(const p of stereo)cues.push(item('emptyBand',p,1.591,1.96,.89))
  const event=c.rental?.event
  if(event)cues.push(item(event.kind,event,event.at,event.span,.86))
  return cues
}
export function tapeMotion(q,c,t){
  const take=smooth(t,.204,1.121),seat=smooth(t,.979,1.223)
  const meet=smooth(t,1.156,1.31)
  const lift=1-smooth(t,1.11,1.31)
  const tap=smooth(t,1.31,1.36)*(1-smooth(t,1.36,1.46))
  const a=lift*1.567+.079*tap
  const y=c.split-.872+.104*take+.0014*seat,z=.4765-.020*seat
  return {x:q.x,y:y+meet*(c.split-.85+.017*Math.sin(a)-y),z:z+meet*(.495-.017*Math.cos(a)-z)}
}

// The cassette bucket takes 104 mm of rack travel and drops 20 mm.
// Its reduction train and the body of the machine are separate. A
// spring-loaded gate returns twice with a small rebound in between.
function carrier(cue,rate,impulse,wave,rand){
  const modes=[[133,5,.36],[256,8,.53],[602,11,.59],[1038,12,.42],
    [1935,8,.43],[3084,12,.31],[4636,9,.21]]
  const target=.0183
  const knocks=[
    [.218,.18,.013],[.243,.09,.007],[1.106,.12,.021],
    [1.207,.21,.023],[1.223,.39,.015],[1.31,.61,.009],
    [1.321,.18,.013],[1.46,.94,.018],[1.49,.21,.009]
  ]
  let next=0,pressure=0,release=0,prev=0,tilt=0,theta=0,step=0
  const ecc=rand()*tau
  const emit=(first,last)=>{
    for(let i=first;i<last;i++){
      const t=cue.at+i/rate,u=sat((t-.204)/.917),v=sat((t-.979)/.244)
      const advance=4*u*(1-u),lower=4*v*(1-v)
      const rack=52*u*u*(3-2*u)+8*v*v*(3-2*v)
      const load=Math.sqrt(advance+.71*lower)
      const noise=rand()-.5
      tilt+=.013*(noise-tilt)
      let knock=0
      if(next<knocks.length&&t>=knocks[next][0]){
        const [,level,width]=knocks[next++]
        pressure+=level;release=Math.exp(-4.9/(rate*width));knock+=.111*level
      }
      if(rack>=step+1){
        step++
        knock+=load*(.161+.117*rand())*(step%9===1?1.27:1)
      }
      const roll=1+.184*Math.cos(tau*rack/13+ecc)+.096*Math.sin(2.91*rack)
      const drag=noise+.31*(noise-prev)
      impulse[i]=knock+load*roll*(.048*drag+.032*noise)+pressure*(.082+.34*drag)
      const speed=(244+137*advance+49*lower)*(1+tilt*.23)
      theta+=tau*speed/rate
      const mesh=.091*Math.sin(theta)+.036*Math.sin(3.017*theta+.33*Math.sin(ecc+.41*rack))
      wave[i]=load*(roll*mesh+.039*drag)+pressure*(.253*noise+.19*prev)
      pressure*=release;prev=noise
    }
  }
  return {emit,target,modes}
}

// Narrow RF hiss and a small shared mains component. The pair of
// cabinets shares a reception envelope but each cone carries its own
// noise. A cloth grille damps the upper partials of the same movement.
function speaker(cue,rate,impulse,wave,rand){
  const fm=cue.kind==='emptyBand',cloth=cue.cloth
  const modes=fm?[[167,4,.34],[483,3,.43],[942,5,.42],[1813,6,.34],[2860,4,.23]]:
    [[354,4,.21],[811,3,.27],[1690,4,.39],[2853,7,.38],[4061,9,.29]]
  const target=fm?.00384:.00567
  // A weak pilot briefly folds the decoder to mono. Keep the centre
  // component common to both channels during that interval.
  let shared=cue.family^0x9718d2
  let smoothNoise=0,last=0,older=0
  const emit=(first,end)=>{
    for(let i=first;i<end;i++){
      const t=i/rate
      const mono=fm?smooth(t,.661,.734)*smooth(1.412-t,0,.26):.43
      shared=(Math.imul(shared,1664525)+1013904223)|0
      const common=(shared>>>0)/4294967296-.5
      const n=(rand()-.5)*(.81-.52*mono)+common*(.29+.59*mono)
      const stop=smooth(cue.span-t,0,.276)
      const sync=smooth(t,.418,.439)*smooth(.509-t,0,.048)
      const yaw=cue.side*.034
      const dropout=smooth(t,.827+yaw,.854+yaw)*smooth(1.186-t,0,.129)
      const probe=smooth(t,1.367,1.43)*smooth(1.7-t,0,.041)
      const carrier=fm?
        smooth(t,.031,.087)*(.416+.393*probe+.12*sync)*(1-.91*dropout):
        smooth(t,0,.023)*(.089+.91*Math.exp(-t*3.48))*(1-.69*sync)
      const weight=stop*carrier
      smoothNoise+=(n-smoothNoise)*(cloth?.204:fm?.485:.81)
      const air=smoothNoise-.28*last-.083*older
      const beat=Math.sin(t*tau*59.94)
      const ripple=1+(fm?.037:.214)*beat+.031*Math.sin(t*tau*119.88)
      const mains=Math.sin(t*tau*119.88)+.34*Math.sin(t*tau*179.82)
      impulse[i]=weight*air*ripple
      wave[i]=weight*((fm?.138:.116)*mains+.306*air+.112*beat)
      older=last;last=smoothNoise
    }
  }
  return {emit,target,modes}
}

// A short rewind in the answering machine. The capstan, idler and
// light take-up spool coast at different speeds. The relay is quiet
// against the case. The return catch closes just as the counter clears.
function rewind(cue,rate,impulse,wave,rand){
  const modes=[[176,5,.31],[314,7,.37],[641,9,.41],[1123,12,.53],
    [1707,11,.33],[2611,9,.281],[4124,7,.117]]
  const target=.0143
  const strikes=[[.661,.43,.011],[.682,.173,.006],[.721,.238,.017],
    [1.759,.158,.019],[1.861,.729,.014],[1.883,.193,.007],[1.914,.087,.019]]
  const gear=Array.from({length:17},()=>.11+.46*rand()**2)
  const speed=7.1+2.17*rand(),load=.19+.59*rand()
  let spindle=0,motor=0,teeth=0,base=0,last=0,pressure=0,release=0,next=0
  const emit=(first,end)=>{
    for(let i=first;i<end;i++){
      const t=cue.at+i/rate,noise=rand()-.5
      const power=smooth(t,.72,.861)*(1-smooth(t,1.66,1.79))
      const pull=.32+.68*smooth(t,.82,1.149)
      base+=.041*(noise-base)
      spindle+=power*speed*(1-.114*pull+.014*base)/rate
      const eccentric=Math.sin(tau*spindle)
      motor+=tau*(83+63*power+5*pull)*(1+.016*eccentric+.058*base)/rate
      let hit=0
      if(next<strikes.length&&t>=strikes[next][0]){
        const [,level,width]=strikes[next++]
        pressure+=level;release=Math.exp(-4.9/(rate*width));hit=.146*level
      }
      if(spindle*17>=teeth+1)hit+=power*gear[++teeth%17]*(.067+.019*eccentric)
      const scrape=(noise-last)*(.008+.009*load)+.067*base
      impulse[i]=hit+pressure*(.033+.206*noise)+power*(scrape+.007*noise*pull)
      wave[i]=power*(.032*Math.sin(motor)+.0108*Math.sin(5.961*motor)+.156*base)*(1+.16*eccentric)+
        pressure*(.073*noise+.23*base)
      last=noise;pressure*=release
    }
  }
  return {emit,target,modes}
}
// One wet load, one low thump per turn. The tumbler winds up over
// 1.15 seconds and brakes from 6.4, as on the other side of the glass.
function rinse(cue,rate,impulse,wave,rand){
  const modes=[[84,5,.31],[182,9,.42],[318,12,.21],[914,6,.17]]
  let motor=0,base=0
  function emit(first,end){
    for(let i=first;i<end;i++){
      const t=i/rate,n=rand()-.5
      const a=Math.min(1.15,t),b=Math.max(0,t-6.4)
      const spin=4.23*(a*(t-.5*a)/1.15-b*b/3.2)
      const speed=a/1.15-b/1.6
      const load=1-.31*Math.cos(spin)
      const impact=Math.exp(24*(Math.cos(spin-3.66)-1))
      base+=.028*(n-base)
      motor+=tau*(77.6+46.31*speed+3.16*load+.92*base)/rate
      impulse[i]=speed*(base*(.23+.72*impact)+n*(.019+.21*impact))
      wave[i]=speed*(load*(.19*Math.sin(motor)+.047*Math.sin(2.013*motor))+.519*base)
    }
  }
  return {emit,target:.0081,modes}
}

// Tyre noise passes the wet window with two briefly audible wheel
// strikes. The engine pitch falls just as the headlights cross the sill.
function passingCar(cue,rate,impulse,wave,rand){
  const modes=[[141,4,.28],[339,5,.21],[863,5,.16],[1382,4,.11]]
  let engine=0,base=0,spray=0
  function emit(first,end){
    for(let i=first;i<end;i++){
      const t=i/rate,x=t-3.1,n=rand()-.5
      const reach=smooth(t,0,.68)*smooth(cue.span-t,0,.71)/(1+1.23*x*x)
      const over=Math.exp(-21*Math.abs(x+.144))+Math.exp(-21*Math.abs(x-.103))
      base+=.017*(n-base)
      spray+=.339*(n-spray)
      engine+=tau*(93.47-7.7*Math.atan(4.4*x)+.51*base)/rate
      impulse[i]=reach*(.48*base+(.71*over+.086)*spray)
      wave[i]=reach*(.12*Math.sin(engine)+.046*Math.sin(engine*3.04)+.31*spray+.071*n)
    }
  }
  return {emit,target:.0059,modes}
}

export function domesticDrive(q,n,rate,impulse,wave,rand){
  if(q.kind==='rinse')return rinse(q,rate,impulse,wave,rand)
  if(q.kind==='driveBy')return passingCar(q,rate,impulse,wave,rand)
  return (q.kind==='messages'?rewind:q.kind==='loadTape'?carrier:speaker)(q,rate,impulse,wave,rand)
}
