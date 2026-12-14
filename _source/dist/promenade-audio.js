import {busMotion,landingMotion,shuttersMotion,promenadeHeight} from './promenade.js'

const {min,max,sin,cos,hypot,abs,atan2,PI}=Math
const tau=2*PI
const unit=x=>max(0,min(1,x))
const mix=(x,y,k)=>x+(y-x)*k
function ramp(x,a,b){
  const u=unit((x-a)/(b-a))
  return u*u*(3-2*u)
}

// Trace the centre of each curved street, including the rising ones.
// A landing above the cross passage and the passage itself may have the
// same plan coordinates, but they have different clear heights.
const plans=new WeakMap()
function survey(c){
  if(plans.has(c))return plans.get(c)
  const lanes=[],skies=[],shops=[],steps=[]
  function run(p,q,w,cap,glass,street,cross){
    const u=q.x-p.x,v=q.y-p.y,s=u*u+v*v
    if(s<1e-5)return
    lanes.push({x:p.x,y:p.y,u,v,s,width:w/2,cap,glass,street,cross,
      z:p.z||0,dz:(q.z||0)-(p.z||0)})
  }
  for(const arc of c.arcs){
    const a=arc.points
    let prior=a[0].z
    for(let i=1;i<a.length;i++){
      const p=a[i-1],h=(p.z+a[i].z)*.5
      run(p,a[i],arc.w,arc.cap,arc.glass)
      if(abs(h-prior)>.001){
        const grain=((c.shopSeed^Math.imul(i,943471))>>>9&255)/255
        steps.push({x:p.x,y:p.y,z:max(h,prior),w:arc.w*.5,rising:h>prior,
          nx:sin(p.a),ny:cos(p.a),grain})
      }
      prior=h
    }
  }
  for(const q of c.streets)
    run({x:q.x,y:c.low,z:q.z},{x:q.x,y:c.high,z:q.z},q.w,q.cap,q.glass,q)
  for(const q of c.spurs)run({x:q.startX,y:q.startY},q,q.w,q.cap,q.glass)
  if(c.cross){
    const q=c.cross
    run({x:q.left,y:q.y},{x:q.right,y:q.y},q.w,q.cap,q.glass,null,q)
  }
  for(const p of c.fixtures)if(p.kind==='sky')skies.push(p)
  for(const s of c.stores){
    const a=cos(s.angle),b=-sin(s.angle)
    const inset=s.closed?-.036:s.inset
    const x=s.x-b*inset+a*s.offset,y=s.y+a*inset+b*s.offset
    shops.push({x:x-.5*a*s.open,y:y-.5*b*s.open,u:a*s.open,v:b*s.open,
      z:s.z,h:s.H,level:s.closed?.77:s.vacant?.91:.684})
  }
  const courts=c.courts.map(q=>{
    const area=q.n*q.r*q.width/2
    const gallery=q.mezz?max(0,area-PI*q.radius*q.radius):0
    const volume=area*q.cap+.39*PI*q.sky*q.sky*q.pitch
    const surround=q.n*q.width*(q.mezz?q.soffit:q.cap)
    const absorption=area*.157+gallery*.39+surround*.186
    return {q,rt:.161*volume/absorption}
  })
  const data={lanes,skies,shops,courts,steps}
  plans.set(c,data)
  return data
}
function streetAt(c,f,floor){
  const {lanes}=survey(c)
  let near,rank=Infinity
  for(const q of lanes){
    const dx=f.x-q.x,dy=f.y-q.y
    const i=unit((dx*q.u+dy*q.v)/q.s)
    const score=(dx-i*q.u)**2+(dy-i*q.v)**2+3.19*(floor-q.z-i*q.dz)**2
    if(score>=rank)continue
    near=q;rank=score
  }
  return near
}
export function marketMix(f,r){
  const c=r.custom
  const floor=promenadeHeight(r,f.x,f.y,f.progress)
  const opening=ramp(min(f.y-c.south,c.north-f.y),-1.719,1.267)
  const lane=opening&&streetAt(c,f,floor)
  let roof=lane?.cap||2.76
  let bright=lane?.glass?.87:.618
  let space=.466+.067*bright,tail=.092+.041*bright
  let overhead=0
  for(const {q,rt} of survey(c).courts){
    const dx=f.x-q.x,dy=f.y-q.y,d=hypot(dx,dy)
    const angle=atan2(dx,dy)
    const edge=d*cos(angle-Math.round(angle/q.da)*q.da)
    const k=1-ramp(edge,q.r-1.014,q.r+1.153)
    if(!k)continue
    const deck=q.mezz?ramp(d,q.radius-.34,q.radius+.34):0
    const skylight=1-ramp(d,q.sky*.14,q.sky+.162)
    const height=mix(q.cap+q.pitch*skylight,q.soffit,deck)
    roof=mix(roof,height,k)
    space=mix(space,.591+.083*skylight-.147*deck,k)
    bright=mix(bright,.832+.089*skylight-.179*deck,k)
    tail=mix(tail,.141+.18*unit((rt-1.29)/3.1)-.087*deck,k)
    overhead=max(overhead,k*skylight)
  }
  // On the landing the outside street is separated from the crossing
  // only by the balustrade. Its large open side admits late energy
  // from the lower floor before the operator reaches the rail.
  const cross=c.cross
  if(cross){
    const dx=max(0,cross.left-f.x,f.x-cross.right)
    const dy=abs(cross.y-f.y)
    const linked=(1-ramp(dx,.284,7.63))*(1-ramp(dy,cross.w*.5-.418,cross.w*.5+2.227))
    if(linked>0){
      const floorArea=cross.length*cross.w
      const wall=2*cross.cap*cross.length+(cross.under?cross.w*(c.raised.z-.662):0)
      const uptake=.144*floorArea+.173*wall+(cross.counter?3.77:0)
      const rt=.161*floorArea*cross.cap/uptake
      const live=unit((rt-1.071)/2.438)
      const strength=linked*(.873-.183*ramp(floor,.8,3.2))
      tail=mix(tail,.141+.083*live,strength)
      space=mix(space,.527+.077*live,strength)
    }
  }
  // Soften the walk under the balcony, then let the upper volume
  // return at the next opening. Do not feed the crossed floor itself.
  return {space:mix(.294,space,opening),tail:mix(.056,tail,opening),
    bright:mix(.51,bright,opening),roof:max(floor+2.42,mix(2.76,roof,opening)),
    floor,overhead,lane}
}
// The stop looks a few centimetres behind a shopfront. Use the actual
// facade tangent for each moving runner, even on an oblique approach.
function frontage(c,q){
  for(const t of c.courts)for(const p of t.ports)if(p.mark===q.mark)return p.a
  for(const p of c.spurs)if(p.mark===q.mark)return p.a
  for(const p of c.streets)if(p.mark===q.mark)return p.wall*PI/2
  if(c.cross?.mark===q.mark)return 0
  return atan2(q.atX-q.x,q.atY-q.y)
}
export function marketPanels(f,r,state,add){
  const c=r.custom
  for(const p of survey(c).shops){
    if(f.z<p.z||f.z>p.h||abs(f.x-p.x)>12||abs(f.y-p.y)>12)continue
    add(p.x,p.y,p.u,p.v,p.level)
  }
  const q=state.lane
  if(q){
    const length=Math.sqrt(q.s),k=q.width/length
    const h=((f.x-q.x)*q.u+(f.y-q.y)*q.v)/q.s
    if(h>-.3&&h<1.3)for(const d of [-k,k]){
      const wall=Math.sign(d)
      const x=q.x+q.v*d,y=q.y-q.u*d
      if(q.street&&c.cross&&wall===-q.street.k){
        // No shop wall across the opening. The upper glass screen
        // ends just below the rail. The painted shutter is below it.
        const level=f.z-q.street.z
        if(!q.street.z)continue
        if(level>=.131&&f.z<min(c.cross.cap,q.cap)-.271){
          if(level<1.087)add(x-.067*wall,y,q.u,q.v,.896)
          continue
        }
      }
      const lift=q.street?.event==='landingDoors'&&wall===q.street.wall||
        q.cross?.event==='landingDoors'&&wall<0
      if(lift&&f.z<2.197){
        const inset=.865/length,l=.5-inset,r=.5+inset
        add(x,y,l*q.u,l*q.v,.78)
        add(x+r*q.u,y+r*q.v,l*q.u,l*q.v,.78)
      }else add(x,y,q.u,q.v,.748)
    }
  }
  const link=c.cross
  if(link?.under){
    const {counter:d}=link
    if(f.z<3.016){
      const x=link.under>0?link.right-.046:link.left+.046
      add(x,link.y-link.w*.5,0,link.w,.789)
    }
    if(d&&f.z>2.005&&f.z<2.423){
      const width=d.w-.508,a=cos(d.a),b=sin(d.a)
      for(const depth of [.193-.1165,.193+.1165])
        add(d.x+depth*b-a*width*.5,d.y+depth*a+b*width*.5,a*width,-b*width,.816)
    }
  }
  for(const stop of c.stops){
    if(stop.type!=='landingDoors')continue
    if(hypot(stop.atX-f.x,stop.atY-f.y)>6.19)continue
    const angle=frontage(c,stop)
    const gap=landingMotion((f.encounter??-1)-stop.mark)
    if(gap>.112&&f.z<2.189){
      // A silvered panel sits at the rear of the open car.
      const a=cos(angle),b=sin(angle)
      add(stop.atX+b*1.999-a*gap,stop.atY+a*1.999+b*gap,2*a*gap,-2*b*gap,.899)
    }
    for(const d of [-1,1]){
      const a=cos(angle)*d,b=-sin(angle)*d
      add(stop.atX+a*gap,stop.atY+b*gap,a*(.865-gap),b*(.865-gap),.91)
    }
  }
}

// The bronze nosing and inset slate strip turn with each riser.
// Locate the contact across the width of the curved step. An ordinary
// strike in the centre of its tread keeps the regular floor sound.
export function marketStep(c,f,t,heel,foot,{ring,rush,dry}){
  if(!c.raised)return
  let nearest,dist=.136
  for(const p of survey(c).steps){
    if(f.z-p.z<.573||f.z-p.z>2.283)continue
    const x=f.x-p.x,y=f.y-p.y
    if(abs(p.nx*y-p.ny*x)>p.w)continue
    const d=abs(p.nx*x+p.ny*y)
    if(d<dist){dist=d;nearest=p}
  }
  if(!nearest)return
  const p=nearest,gain=heel*(1-ramp(dist,.012,.136))
  const strike=t+(p.rising?.026:.004),size=.97+.06*p.grain
  ring(strike,1638*size,1466*size,.009*gain,.135,foot,dry,.002)
  rush(strike+.005,1386,624,1.172,.081*gain,.004,.093,foot,dry,p.grain*3.69)
}

export function marketField(c,id,air,lamps){
  const desk=c.cross?.counter
  if(desk)lamps.push({x:desk.x+.193*sin(desk.a),y:desk.y+.193*cos(desk.a),
    z:2.214,energy:.224,id,bank:-1})
  for(const p of c.fixtures){
    if(p.kind==='sky'){
      const wet=1-ramp(c.day,0,.32)
      air(p.x,p.y,p.z,.391+.52*wet,553+648*wet,0,.17)
    }else if(p.kind==='inset'&&p.power)
      lamps.push({x:p.x,y:p.y,z:p.z,energy:.253*Math.sqrt(p.power),id,bank:-1})
  }
  for(const stop of c.stops)if(stop.type==='landingDoors')
    air(stop.atX,stop.atY,stop.z+.46,.818,232,.876)
  for(const s of c.stores)if(!s.closed&&s.family==='tv'&&s.lit&&!s.vacant)
    air(s.x,s.y,s.z+1.34,.527,1843,.026)
}

function startMark(q,seed,i){
  return (seed^Math.imul(i+1,174133)^Math.imul(q.mark,3619))|0
}
export function marketCues(r){
  const c=r.custom,queue=[]
  for(const [i,q] of c.stops.entries()){
    const mark=q.mark,variant=startMark(q,c.shopSeed,i)
    const moving=q.type==='landingDoors'||q.type==='halfDay'
    const angle=moving?frontage(c,q):atan2(q.atX-q.x,q.atY-q.y)
    const inset=moving?.162:0
    const source={x:q.atX-sin(angle)*inset,y:q.atY-cos(angle)*inset,z:q.z,mount:moving?.412:0}
    const [x,y,z]=q.echo
    function cue(kind,offset,level,span=0,point=source,opts={}){
      queue.push({...point,...opts,at:mark+offset,kind,level,span,mark,variant,id:r.id,
        dx:cos(angle),dy:-sin(angle),market:true,mechanical:true})
    }
    if(q.type==='lastBus'){
      cue('coinCutout',1.117,.81)
      cue('ride',1.215,1.116,4.267,{...source,z:.496})
    }else if(q.type==='landingDoors'){
      cue('liftBell',.79,.633,0,{...source,z:2.115})
      cue('leafOpen',1.422,.876,1.873)
      cue('leafShut',4.592,.924,2.016)
    }else if(q.type==='halfDay'){
      cue('slatsUp',1.003,.845,1.455)
      cue('slatsDown',3.333,.88,1.66)
    }else if(q.type==='townClock'){
      cue('pin',.81,.69,0,source,{missed:true})
      // Solve the four tooth releases on the accelerated hand.
      for(let j=1;j<=4;j++)
        cue('pin',3.13+(j-.81)*1.65/3.97,.886,0,source,{tooth:j})
      cue('pin',5,.872,0,source,{tooth:5})
    }else if(q.type==='directory'){
      const roof={x,y,z}
      const path=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z)
      const mic={x:q.x,y:q.y,z:1.55}
      const lag=(path(source,roof)+path(roof,mic)-path(source,mic))/343
      for(const [at,note] of [[.83,659.3],[1.381,554.2]]){
        cue('directoryTone',at,.679,0,source,{note})
        cue('directoryTone',at+lag,.32,0,roof,{note,distant:true})
      }
    }
  }
  return queue.sort((a,b)=>a.at-b.at)
}

export function marketMotion(q,c,age){
  const t=age-q.mark,origin=q.origin??=({x:q.x,y:q.y,z:q.z})
  if(q.kind==='ride')return {...origin,z:origin.z+busMotion(t)}
  if(q.kind==='leafOpen'||q.kind==='leafShut'){
    const distance=landingMotion(t)*(q.kind==='leafOpen'?1:-1)
    return {x:origin.x+q.dx*distance,y:origin.y+q.dy*distance,z:origin.z-.31}
  }
  if(q.kind==='slatsUp'||q.kind==='slatsDown')return {...origin,z:.106+shuttersMotion(t)}
}

export function marketRain(devices,r,f,t,route){
  const c=r.custom
  if(c.day>=.32)return
  const n=Math.floor((f.t+.027)*6.37)
  if(devices.drop===n)return
  devices.drop=n
  let key=(c.shopSeed^Math.imul(n,0x76513))|1
  const random=()=>{
    key^=key<<13;key^=key>>>17;key^=key<<5
    return (key>>>0)/4294967296
  }
  const wet=1-ramp(c.day,0,.32)
  if(random()>.747*wet)return
  const sky=survey(c).skies
  let chosen,best=0
  for(const p of sky){
    const x=p.x-f.x,y=p.y-f.y,d=x*x+y*y
    if(d>93)continue
    const score=random()*(1-d/93)
    if(score>best){best=score;chosen=p}
  }
  if(!chosen)return
  const strong=.151+.519*random()**3
  const {x,y,z}=chosen
  route({kind:'pane',x,y,z,id:r.id,level:strong*best,variant:key,
    market:true,mechanical:true},t+.008+.061*random())
}

// The rocking shell, lift and shutter use the renderer's motion law.
// A new roller bump occurs only when a real section crosses the guide.
// Reversing the shutter traverses the same defects in the opposite order.
export function marketDrive(q,n,rate,impulse,wave,rand){
  const bus=q.kind==='ride',door=q.kind.startsWith('leaf')
  const up=q.kind==='slatsUp'||q.kind==='leafOpen'
  const move=bus?busMotion:door?landingMotion:shuttersMotion
  const modes=bus?[[98,6,.37],[194,5,.42],[319,7,.54],[641,6,.29],[1084,7,.24],[1692,9,.17]]:
    door?[[83,6,.41],[156,7,.47],[249,8,.53],[463,11,.48],[809,9,.392],[1678,14,.224],[2741,8,.18]]:
      [[209,7,.38],[418,10,.53],[676,13,.44],[996,19,.49],[1241,17,.276],[2329,16,.21],[2884,13,.213]]
  const target=bus?.0156:door?.0141:.0134
  const start=q.at-q.mark
  const pitch=bus?.00837:door?.0377:.0523
  const wear=Array.from({length:41},()=>.27+1.173*rand()**2)
  const latches=bus?[[1.25,.36],[1.381,.18],[5.077,.21],[5.162,.78],[5.243,.42],[5.344,.161]]:
    door?up?[[1.479,.59],[1.542,.21],[2.857,.184],[2.921,.553],[2.971,.32]]:
      [[4.649,.414],[5.118,.11],[6.184,.29],[6.213,.912],[6.23,.41],[6.312,.23]]:
      up?[[1.036,.412],[1.137,.34],[1.984,.2],[2.219,.618]]:
        [[3.361,.29],[3.424,.22],[4.562,.87],[4.653,.49],[4.745,.244],[4.837,.077]]
  let last=move(start),lastV=0,pressure=0,ring=0,spin=0,bearing=0,low=0,edge=0,tick=0
  let pin=0,gear=0,shim=0
  const emit=(first,end)=>{
    for(let i=first;i<end;i++){
      const t=start+i/rate,u=move(t),v=rate*(u-last)
      const speed=unit(abs(v)*(bus?3.46:door?1.216:2.141))
      const x=rand()-.5
      low+=.032*(x-low)
      edge+=.32*(x-edge)
      let strike=0
      if(tick<latches.length&&t>=latches[tick][0])strike=latches[tick++][1]
      const section=Math.floor((u+.227)/pitch),prev=Math.floor((last+.227)/pitch)
      if(section!==prev){
        const index=max(section,prev)%wear.length
        strike+=(bus?.043:door?.131:.73)*wear[index]*speed
        if(!door&&!bus)shim=.44*wear[index]
      }
      if(bus&&v*lastV<0){
        pin=1
        strike+=(u>0?.52:.316)+.089*rand()
      }
      const rise=bus?ramp(t,1.241,1.464)*(1-ramp(t,5.044,5.289)):speed
      spin+=tau*(bus?49.11*(.447+.554*rise):36.72+63*speed)/rate
      bearing+=tau*(bus?397+109*speed:door?576-208*speed:1399-341*speed)/rate
      pressure+=strike*(bus?.241:door?.193:.217)
      ring+=strike*(bus?.28:.34)
      impulse[i]=(.079+.32*x)*pressure+.081*strike+speed*(.103*low+.02*x)
      let out=ring*(.116*x+.142*low)
      if(bus){
        // A 50 Hz induction motor winds up through the reduction drive.
        // The cradle creaks near each limit, where the pin reverses.
        const load=unit(abs(u)/.045)**5
        gear+=tau*(242+374*load+408*low)/rate
        const stick=1-ramp(pin,.139,.81)
        out+=.107*pin*sin(gear)*(stick+.226*edge)
        pin*=.99931
        out+=rise*(.117*sin(2*spin)+.042*sin(6.7*spin)+.106*low+.047*edge)
        out+=load*(.044*sin(bearing+.47*edge)+.039*x)
      }else if(door){
        const seal=1-ramp(abs(u),.011,.166)
        const roller=(.45+.53*sin(44*u+2.18))**2
        out+=speed*(.139*edge+.447*low+.058*sin(spin)+.013*sin(bearing))
        out+=speed*roller*(.081*x+.048*sin(bearing*1.72))
        out+=seal*speed*(.087*x+.119*edge)
      }else{
        const weight=1-ramp(shim,.118,.41)
        out+=shim*weight*(.58*edge+.77*x)
        shim*=.99791
        out+=speed*(.153*edge+.008*sin(bearing))
        out+=pressure*(.642*x+.372*edge)
      }
      pressure*=door?.9964:bus?.9941:.9911
      ring*=bus?.9983:.9961
      wave[i]=out
      last=u;lastV=v
    }
  }
  return {emit,target,modes}
}

export function marketFoley(q,t,dest,{rush,ring}){
  let key=(q.variant^218711)|1
  const tap=(at,hz,to,level,decay,attack=.002)=>{
    key^=key<<13;key^=key>>>17;key^=key<<5
    rush(t+at,hz,to,1.52,level,attack,decay,0,dest,(key>>>0)/1073741824)
  }
  const tone=(at,hz,level,decay,end=1,attack=.003)=>
    ring(t+at,hz,hz*end,level,decay,0,dest,attack)
  switch(q.kind){
    case 'pane':{
      const k=.74+.48*((q.variant>>>9)&255)/255
      tap(.001,3694*k,2180,.077,.068,.001)
      tone(.003,1432*k,.008,.117,.962,.0011)
      tone(.004,651*k,.006,.136,.911,.0016)
      return t+.197
    }
    case 'coinCutout':
      tap(.002,1420,611,.155,.091)
      tone(.003,483,.027,.154,.91)
      tap(.027,971,387,.081,.116)
      return t+.249
    case 'pin':{
      const missed=q.missed,k=q.tooth&1?.91:1
      tap(0,2271*k,1347,missed?.097:.148,.107)
      tone(.003,734*k,.013,.121,.91)
      if(!missed){
        tap(.024,1666,739,.103,.086)
        tone(.022,324*k,.023,.174,.913)
      }
      return t+.247
    }
    case 'liftBell':
      tap(0,3117,1617,.161,.132)
      tone(.003,726,.054,2.079,.998)
      tone(.004,1659,.029,1.118,.997)
      tone(.004,2742,.014,.85,.996)
      tone(.021,724.3,.011,1.76,.999,.013)
      return t+2.18
    case 'directoryTone':{
      const hz=q.note
      // The opposite ceiling adds path length and loses upper partials.
      tap(0,1701,1178,.043,.157)
      tone(.004,hz,.054,1.795,.998,.013)
      tone(.003,hz*2.013,q.distant?.005:.012,1.081,.999,.008)
      tone(.012,hz*3.917,q.distant?.002:.004,.631,.997,.011)
      return t+1.913
    }
  }
  return t+.1
}
