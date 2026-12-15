import {mallHeight,mallCeiling} from './mall.js'

const tau=2*Math.PI
const clamp=x=>Math.min(1,Math.max(0,x))
const ramp=(x,a,b)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
export function mallFloor(c,f){
  const y=f?.y
  const flight=(y>c.inStart-.64&&y<c.inEnd+.64)||(y>c.outStart-.64&&y<c.outEnd+.64)
  return flight?'tread':'stone'
}
export function mallMix(room,f){
  const c=room.custom
  const roof=mallCeiling(room,f.x,f.y,f.progress)
  const rise=mallHeight(room,f.x,f.y,f.progress)/c.upper
  const open=ramp(Math.min(f.y-c.south,c.north-f.y),-1.11,1.37)
  const well=ramp(Math.min(f.y-c.wellStart,c.wellEnd-f.y),-1.53,1.66)
  const atrium=well*ramp(c.voidWidth-Math.abs(f.x-c.centerX),-1.91,1.84)
  const cloth=(c.flags?.051:0)+(c.sails?.11:0)
  return {space:.31+open*(.25+.117*atrium),tail:.054+open*(.081+.172*atrium)*(1-.24*rise),
    roof,bright:.89-.17*rise-cloth}
}
export function mallBarrier(c,f,s){
  // The kiosk fan can be directly below the balcony. The same ray
  // going through the open well reaches the other floor unimpeded.
  const floor=(c.upper+c.soffit)*.5
  const z=f.z??1.55,Z=s.z??1.3
  if((z-floor)*(Z-floor)>=0)return 0
  const a=(floor-z)/(Z-z)
  const x=Math.abs(f.x+a*(s.x-f.x)-c.centerX)
  const y=f.y+a*(s.y-f.y)
  const slab=Math.max(x-c.voidWidth,c.bridge-Math.abs(y-c.centerY),c.wellStart-y,y-c.wellEnd)
  return 1.17*ramp(slab,-.44,.32)
}
export function mallReturns(c,f,add){
  if(f.y<c.south||f.y>c.north)return
  for(const s of c.stores){
    if(f.z<s.z||f.z>s.H)continue
    // A drawn shutter sits just in front of the glazing. The display
    // has a different setback and width for every occupied tenancy.
    const inset=s.closed?-.038:s.inset
    const front=s.x+s.k*inset
    const start=s.y+s.offset-s.open*.5
    add(front,start,0,s.open,s.closed?.77:s.vacant?.92:.81)
    add(s.x,s.y-.5*c.bay,0,c.bay*.5+s.offset-s.open*.5,.69)
    add(s.x,start+s.open,0,c.bay*.5-s.offset-s.open*.5,.69)
  }
}
export function mallField(c,id,air,lights){
  for(const p of [c.first,c.last]){
    air(p.x-.411,p.y-.093,.54,.97,438,.71)
    lights.push({x:p.x+.239,y:p.y-.037,z:1.838,energy:.37,bank:-1,id})
  }
  for(const s of c.stores)if(s.lit&&!s.vacant)
    lights.push({x:s.x,y:s.y+s.offset,z:s.z+2.55,energy:s.closed?.14:.41,bank:-1,id})
}
export function mallCues(room){
  const c=room.custom,key=c.photoSeed
  const queue=[]
  function cue(at,kind,p,level,span=0,variant=key){
    queue.push({...p,id:room.id,kind,variant,level,span,at,mechanical:true,precinct:true})
  }
  const point=type=>{
    const stop=c.stops.find(q=>q.type===type)
    return {x:stop.atX,y:stop.atY,z:stop.z}
  }
  const lens=point('passport'),slot=point('develop')
  cue(1.948,'boothRelay',lens,.73)
  cue(2.106,'photoTrip',lens,.61)
  cue(2.29,'filmWind',{...lens,z:1.216},.87,.77)
  const stop=c.stops.find(q=>q.type==='precinct'),p=c.pa
  cue(97.293,'storeContact',p,.76)
  // Reflect the ceiling chime in the far display window. The actual
  // extra path determines the delay instead of a fixed second call.
  // The entrance and the upstairs gallery can be handed independently.
  // Reflect across the court from the actual speaker.
  const x=c.centerX+Math.sign(c.centerX-p.x)*(c.retail-.031)
  const eye=c.upper+1.54
  const span=Math.abs(2*x-p.x-stop.x)
  const k=Math.abs(x-p.x)/span
  const reply={x,y:p.y+k*(stop.y-p.y),z:p.z+k*(eye-p.z)}
  const depth=stop.y-p.y,rise=eye-p.z
  const delay=(Math.hypot(span,depth,rise)-Math.hypot(stop.x-p.x,depth,rise))/343
  for(const [at,note] of [[97.48,698.46],[97.91,523.25]]){
    cue(at,'shopCall',{...p,note},.79)
    cue(at+delay,'shopCall',{...reply,note},.23)
  }
  cue(193.31,'filmFeed',slot,.87,1.53)
  cue(194.87,'boothRelease',slot,.87)
  return queue
}

// The two booths share the same mechanism. The shorter wind advances
// one frame. At the second stop the rollers pull a four-picture strip.
export function kioskDrive(q,n,rate,impulse,wave,rand){
  const film=q.kind==='filmWind'
  const modes=[[141,5,.21],[269,7,.34],[471,7,.44],[858,11,.48],
    [1492,11,.42],[2430,13,.29],[3642,8,.21]]
  const target=film?.0139:.0146
  const pitch=.966+.068*rand()
  let prev=0,wobble=0,clutch=0,index=0,phase=0,mesh=0
  function emit(first,end){
    for(let i=first;i<end;i++){
      const t=i/rate,u=i/n
      const u0=film?u:clamp((t-.31)/1.22)
      const run=u0*u0*(3-2*u0)
      const shaft=(film?8:32)*run
      const power=ramp(t,0,.088)*(1-ramp(u,.86,1))
      const pull=4*u0*(1-u0),r=rand()-.5
      wobble+=.011*(r-wobble)
      let knock=0
      if(shaft>index+.47){
        index++
        knock=(.31+.51*rand())*(index%8?.7:1.08)
      }
      clutch+=.064*(knock-clutch)
      const tooth=.77+.23*Math.sin(tau*(shaft*.25+.053))
      const paper=film?0:pull*tooth
      const brush=.049*r+.036*wobble+.28*paper*(r-prev)
      impulse[i]=power*(knock+clutch*3.1+brush)
      phase+=tau/rate*pitch*(174+102*pull+31*wobble)
      mesh+=tau/rate*pitch*(661+467*pull+27*wobble)
      wave[i]=power*(.027*Math.sin(phase)+.021*tooth*Math.sin(mesh)+r*(.12+.27*paper))
      prev=r
    }
  }
  return {emit,modes,target}
}

export function mallFoley(q,t,dest,{ring,rush}){
  const pitch=1+.003*((q.variant&15)-7)
  const strike=(dt,f,v,d,factor=.98,a=.002)=>
    ring(t+dt,f*pitch,f*pitch*factor,v,d,0,dest,a)
  const rub=(dt,hz,to,v,d,attack=.002,Q=1.3)=>
    rush(t+dt,hz,to,Q,v,attack,d,0,dest)
  switch(q.kind){
    case 'boothRelay':
      rub(0,1931,741,.116,.087)
      strike(.005,531,.026,.188,.88)
      rub(.036,916,352,.114,.102)
      return t+.24
    case 'photoTrip':
      rub(0,2643,694,.238,.098,.001)
      rub(.015,743,324,.193,.117)
      strike(.027,329,.031,.241,.91)
      strike(.104,1980,.0036,.473,1.37,.071)
      return t+.72
    case 'storeContact':
      rub(0,1841,941,.131,.086)
      strike(.005,473,.022,.149,.92)
      rub(.032,2607,1378,.017,1.7,.092)
      return t+1.94
    case 'shopCall':{
      const f=q.note
      // Twin free reeds inside the paging box do not quite agree.
      // Keep the small pickup click and the resonant edge of the horn.
      strike(0,f,.052,1.84,.998,.009)
      strike(.006,f*1.005,.014,1.63,.999,.013)
      strike(.001,2.073*f,.013,.87,.997,.005)
      strike(.014,4.013*f,.005,.54,.998,.005)
      rub(.001,2977,974,.079,.161,.004)
      rub(.014,2.37*f,1.51*f,.024,.78,.024,2.37)
      return t+1.93
    }
    case 'boothRelease':
      rub(0,817,296,.171,.171)
      strike(.004,251,.031,.283,.89)
      rub(.019,2476,967,.147,.122)
      rub(.081,1688,729,.061,.16,.008)
      return t+.34
  }
  return t+.1
}
export function treadStrike(t,f,c,amp,foot,dest,{ring,rush}){
  const y=f.y<c.centerY?f.y-c.inStart:c.outEnd-f.y
  const i=Math.round(y/c.tread)
  const pitch=.95+.008*((i*13+c.steps)&15)
  // Heel against a cast tread and a brief scrub over the ribs. No
  // traction motor runs while the two escalators remain stopped.
  ring(t+.006,184*pitch,148*pitch,.039*amp,.359,foot,dest,.004)
  ring(t+.009,587*pitch,568*pitch,.021*amp,.347,foot,dest,.005)
  ring(t+.013,1013*pitch,1009*pitch,.008*amp,.277,foot,dest,.003)
  rush(t+.002,2384,817,1.16,.183*amp,.004,.119,foot,dest)
  const loose=((i*19+c.steps)&7)<=1
  if(loose){
    rush(t+.039,1006,372,1.72,.121*amp,.003,.138,-foot,dest)
    ring(t+.041,434*pitch,417*pitch,.018*amp,.317,-foot,dest,.003)
  }
  for(const dt of [.071,.089,.111])
    rush(t+dt,2231*pitch,1143,1.83,.061*amp,.004,.064,foot,dest)

}
