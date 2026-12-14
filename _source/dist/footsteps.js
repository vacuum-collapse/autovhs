// A shoe moving against the floor has three contacts. Either edge can
// catch first. The weight crosses the insole and the toe unloads as the
// other foot takes over. The operator's gait sets the clock. Only the pressure
// within that contact varies here.
const hz=16000
const tau=2*Math.PI
const unit=x=>Math.max(0,Math.min(1,x))
const clip=seconds=>Math.floor(seconds*hz)

// One damped bending mode. Start at the zero crossing. The short
// cosine recurrence has no oscillator or automation left after the step.
function mode(data,t,f,decay,gain){
  const w=tau*f/hz,r=Math.exp(-1/(hz*decay))
  const a=2*r*Math.cos(w),b=r*r
  const start=clip(t),end=Math.min(data.length,start+clip(6.87*decay))
  let p=0,q=r*Math.sin(w)*gain
  for(let i=start;i<end;i++){
    data[i]+=q
    const v=a*q-b*p
    p=q;q=v
  }
}

// A patch of fibres in sliding contact. The two time constants
// delimit its roughness spectrum. The irregular contact pressure is
// independent for each patch and never repeats a noise-buffer offset.
function brush(data,t,rise,release,low,high,gain,key){
  const start=clip(t),attack=clip(rise)
  const n=Math.min(data.length-start,attack+clip(5*release))
  const a=1-Math.exp(-tau*high/hz),b=1-Math.exp(-tau*low/hz)
  const edge=Math.exp(-1/(hz*release))
  let x=0,y=0,pressure=0,p=0
  for(let i=0;i<n;i++){
    key^=key<<13;key^=key>>>17;key^=key<<5
    const w=key/2147483648
    pressure+=.024*(w-pressure)
    x+=a*(w-x)
    y+=b*(x-y)
    p=i<attack?gain*i/attack:p*edge
    data[start+i]+=(x-y)*p*(1+1.31*pressure)
  }
}

// Shared dry contact primitives for a hand bracing against a wall.
export const dryImpact={mode,brush,hz}

// The local grain changes over centimetres. A second, broader field
// follows a patch of wax or worn pile across several contacts. Neither
// consumes the stream used by the original score and narrative events.
const ease=x=>{x=unit(x);return x*x*(3-2*x)}
function speck(x,y,key){
  let a=key^Math.imul(x,0x1f1f471b)^Math.imul(y,0x5c5927a9)
  a=Math.imul(a^(a>>>16),0x7feb352d)
  a=Math.imul(a^(a>>>15),0x846ca68b)
  return ((a^(a>>>16))>>>0)/4294967296
}
function patch(x,y,key){
  const i=Math.floor(x),j=Math.floor(y),u=ease(x-i),v=ease(y-j)
  const a=speck(i,j,key),b=speck(i+1,j,key)
  const c=speck(i,j+1,key),d=speck(i+1,j+1,key)
  return (a+u*(b-a))*(1-v)+(c+u*(d-c))*v
}
const rim=(x,width)=>Math.abs(x-Math.round(x))*width
const fraction=x=>x-Math.floor(x)
// Course-length variation comes from the same two strip numbers and
// single-precision hash as the varnished court in the floor shader.
function strip(ordinal,key){
  const f=Math.fround
  const x=fraction(f(ordinal*f(.1077))),y=fraction(f(key*f(.1089))),z=fraction(f(ordinal*f(.0973)))
  const sum=f(f(f(x*f(y+33.33))+f(y*f(z+33.33)))+f(z*f(x+33.33)))
  return fraction(f(f(f(x+sum)+f(y+sum))*f(z+sum)))
}
export function shoeSurface(room,surface,x,y){
  const p=room.profile,seed=p.seed??room.seed
  const age=p.age??.4,wear=p.wear??.4,clean=p.cleanliness??.65
  const soft=surface==='carpet',oak=surface==='oak',tile=surface==='tile'
  const resin=surface==='resin'||surface==='vinyl'||surface==='linoleum'
  const polished=surface==='stone'||surface==='quarry'||resin||tile||oak
  const wide=patch(x*.731,y*.731,seed^0x629f14d)
  const grain=patch(x*5.28,y*5.28,seed^0xc1827b47)
  const texture=.54*wide+.46*grain
  const grit=soft?0:(1-clean)*(.619+.212*wear+.169*age)*ease((texture-.503)/.245)
  const grip=polished?clean*(1-.57*wear)*ease((.493-texture)/.243):0
  const pile=soft?unit((1-.68*wear-.156*age)*(.66+.659*texture)):0

  // Joint coordinates match the building-space UVs, including room
  // rebasing at joins. The salon instead lays the chevrons from its doors.
  let edge=1,plank=.5
  const c=room.custom,municipal=room.kind==='municipal'
  if(room.kind==='school'&&c){
    if(y>=16&&y<42){
      const course=(y-29+.037)/.05715,row=Math.floor(course)
      const width=1.16+.86*strip(row,92)
      const board=x/width+1.88*strip(row,51)
      edge=Math.min(rim(course,.05715),rim(board,width))
      plank=speck(Math.floor(board),row,seed)
    }else{
      const across=y>=11.44&&y<16||y>=49.74&&y<53.93
      const centre=across?(y<16?13.72:51.835):
        y<11.44?room.entry:y<49.74?c.far*c.sign:room.exit
      const u=(across?y:x)-centre
      edge=Math.min(rim(u/.3048+.5,.3048),rim((across?x:y)/.3048,.3048))
    }
  }else if(room.kind==='classrooms'){
    if(tile)edge=Math.min(rim(x/.204,.204),rim((y+(room.phaseY??0))/.204,.204))
    else if(surface==='linoleum')edge=Math.min(rim(x/1.82,1.82),rim(y/3.64,3.64))
    else if(oak){
      const a=(x+y)*.707107/.079,b=(y-x)*.707107/.079
      const h=Math.floor(a),k=Math.floor(b),m=((h-k+13)%10+10)%10
      const vertical=m>=5
      const t=vertical?9-m+fraction(b):m+fraction(a)
      edge=Math.min(rim(vertical?a:b,.079),.079*Math.min(t,5-t))
      plank=speck(vertical?h:h-m,vertical?k-9+m:k,seed)
    }
  }else if(oak&&room.kind==='salon'&&c){
    const u=x-c.c,v=y-c.hinge,column=Math.floor(u/.561)
    const board=(v-((column&1)?1:-1)*u)/.122
    edge=Math.min(rim(u/.561,.561),rim(board,.086))
    plank=speck(column,Math.floor(board),seed)
  }else if(!c||municipal){
    y+=room.phaseY??0
    if(tile||municipal&&surface==='stone'){
      const w=tile?.3048:1.2
      edge=Math.min(rim(x/w,w),rim(y/w,w))
    }else if(oak){
      const w=municipal?.346:.347,i=Math.floor(x/w),j=Math.floor(y/w)
      const finger=((i+j)&1?y:x)*5/w
      edge=Math.min(rim(x/w,w),rim(y/w,w),rim(finger,w/5))
      plank=speck(i+Math.floor(finger)*47,j,seed)
    }
  }
  const joint=ease(1-edge/(oak?.0145:.028))
  const play=oak?(.24+.43*wear+.33*age)*(.62+.52*plank):0
  return {texture,grit,grip,pile,joint,play}
}

function printAt(room,surface,f,d,walk){
  if(!room?.profile||room.profile.classic||d.wet||d.reverse||!surface||
    surface==='tread'||surface==='rubber'||!Number.isFinite(f?.x+f?.y))return
  // A glance to the side moves the microphone, not the planted foot.
  const length=Math.hypot(f.vx??0,f.vy??0)
  const yaw=f.yaw??0,c=Math.cos(yaw),s=Math.sin(yaw)
  const dx=length>.22?f.vx/length:s,dy=length>.22?f.vy/length:c
  const lateral=d.side*(.093-.019*walk),ahead=.081+.155*walk
  const x=f.x+dx*ahead+dy*lateral,y=f.y+dy*ahead-dx*lateral
  const heel=shoeSurface(room,surface,x,y)
  const toe=shoeSurface(room,surface,x+.203*dx,y+.203*dy)
  return {heel,toe,front:c*dy+s*dx,side:c*dx-s*dy}
}

// Small contacts inside the one pressure buffer. A worn board can
// shift under load even when the custodian has just cleaned it.
function scuff(data,q){
  const {key,trace,toe,press,lift,weight,slip,pitch}=q
  const a=trace.heel,b=trace.toe
  // A low approach angle drags a small area during weight transfer.
  const drag=ease((slip-.14-.237*trace.strike-.157*trace.walk)/.673)
  if(drag>.061){
    const force=drag*weight*(q.soft?.84:1)
    const at=.002+trace.land+.16*press
    brush(data,at,.009+.026*drag,.038,481,2589,.074*force,key^0xf71)
    brush(data,at+press,.007,.021,264,1721,.059*force,key^0x7d05)
  }
  if(q.soft){
    // A broad push through the pile, then a short brush as the foot
    // rolls off. Walking lightly leaves more of the brushing audible.
    const fibres=1+.736*(1-trace.walk*trace.walk)
    const pressure=(.37+slip)*weight*(.49+.51*b.pile)*fibres
    brush(data,trace.land+.009,.017,.024,607,2130,.042*a.pile*weight*fibres,key^0x5c32e7)
    brush(data,toe+.004,.021,.036,527,2711,.041*pressure,key^0xba50c9)
    brush(data,lift-.038,.022,.021,1080,3210,.039*pressure,key^0x15c04a)
    return
  }
  const row=key^0x791ac581
  for(let k=0;k<2;k++){
    const patch=k?b:a,t=k?toe:trace.land+press*.33,level=k?q.tip:q.heel
    if(patch.joint>.04){
      const attack=patch.joint*(.51*level+.49*weight)
      const wood=patch.play
      brush(data,t,.0009,.006,781,3664,attack*(.044+.031*wood),row^(6871+k))
      mode(data,t+.0009,(973-548*wood)*pitch,.0036+.006*wood,.0141*attack)
    }
    // A few separate grains shift as the edge crushes them. Rare on
    // clean floors. They cannot accumulate between rooms or steps.
    if(patch.grit>.064){
      const n=Math.floor(.74+6.03*patch.grit)
      brush(data,t+.004,.013,.024,714,2897,.047*patch.grit*level,row^0x3139)
      for(let j=0;j<n;j++){
        const u=speck(k,j,row),v=speck(j,k,key)
        const at=t+.079*u*u+.0047*v
        const load=patch.grit*(.49+.73*v)*(.64*level+.36*weight)
        brush(data,at,.00037,.0014+.003*u,713+379*v,3413+910*v,.106*load,row^Math.imul(j+13*k,53771))
        mode(data,at+.00036,893+1211*v,.0016+.0011*u,.012*load)
      }
    }
  }
  // Release the tacky edge of the sole from a polished surface.
  const peel=b.grip*slip*(.63+.37*weight)
  if(peel>.057){
    const at=lift-.021+.017*a.texture
    brush(data,at,.0029,.0086,709,2319,.104*peel,row^0x3a5c)
    mode(data,at+.001,(1041+431*a.texture)*pitch,.0038,.017*peel)
    brush(data,at+.007,.0043,.009,1220,3554,.053*peel,key^0x43f)
    mode(data,at+.012,(782+285*b.texture)*pitch,.0041,.0081*peel)
  }
}

export function shoes(seed,uni){
  let prior=0,load=.5,step=0
  return function contact(d,f={},surface,room){
    const speed=Math.abs(d.speed)
    const walk=unit((speed-.49)/1.52)
    const pivot=unit(Math.abs(f?.turn||0)*.417)
    const change=unit(Math.abs(speed-prior)*1.47)
    prior=speed
    // Draw the same seven choices as the distant shoe. A step
    // cannot move the next musical accent, bell or telephone ring.
    const fit=uni(.91,1.12),length=uni(.83,1.12)
    const bearing=uni(0,1),bias=uni(0,1),pad=uni(0,1),curl=uni(0,1),drag=uni(0,1)
    load=.306*load+.694*bearing
    const key=(seed^Math.imul(++step,19145813))|1
    if(!surface&&room?.kind==='school'&&!room.profile?.classic&&f&&!d.squeak&&!d.wet)
      surface=f.y>=16&&f.y<42?'oak':'tile'
    const trace=printAt(room,surface,f,d,walk)
    const pile=trace?.heel.pile??0,joint=trace?.heel.joint??0
    const nap=trace?trace.toe.texture-trace.heel.texture:0
    const right=d.side>0
    const soft=surface==='carpet'||(!surface&&!d.hard)
    const hard=surface==='stone'||surface==='tile'||surface==='concrete'||surface==='quarry'
    const flat=unit(.986-1.026*bias+.161*pivot+.14*change-.063*walk+(right?-.078:.052))
    const weight=(.45+1.071*load)*(.84+.218*walk)
    if(trace){
      // A hard outside strike closes the space under the heel sooner.
      // Rolling onto the ball spreads the weight further up the sole.
      trace.walk=walk
      trace.strike=unit(.376+.29*walk-.39*flat+.719*(curl-.42)+.74*(trace.heel.texture-.5)+.23*change+.18*joint)
      trace.ball=unit(.321+.43*flat-.18*pivot+.81*(pad-.44)+.42*(trace.toe.texture-.5))
    }
    const heel=(1-.105*pile+.146*joint-.17*nap)*weight*(.118+1.16*(1-flat)**1.39)
    const tip=(1+.276*nap-.073*pile)*weight*(.33+1.102*flat)
    const stamp=(1+.131*pile-.18*nap)*length*(1.247-.419*walk)
    const press=stamp*(.011+.033*pad)*(trace?1.122-.47*trace.strike+.294*flat:1)
    // Testing a floor with the forefoot can reverse the order of
    // contact without moving the gait marker or adding another step.
    const roll=trace?ease((flat+.16*pivot+.14*change-.49)/.578):0
    const lead=stamp*roll*(.053+.066*bearing)
    if(trace)trace.land=lead
    const toe=Math.max(.013,stamp*(.046+.083*curl)*(1-.41*flat)*
      (trace?.87+.29*trace.ball-.41*roll:1))
    const lift=Math.max(toe,lead)+stamp*(.062+.094*pad)
    const rough=(soft?.54-.137*pile:hard?1:.75)*(trace?.53+.91*trace.strike:1)
    const slip=unit(.21+.719*pivot+.462*change+.47*flat+(right?0:.19)-.79*drag)
    const pitch=fit*(right?1.04:.943)*(1-.066*pile+.15*nap)
    const count=clip(lift+.212)
    const body=soft?.812-.085*pile+(trace?.185*(1-walk*walk):0):1
    return {key,soft,weight,heel,tip,stamp,press,toe,lift,rough,slip,pitch,count,
      start:.001+.022*curl+.005*flat,body,trace}
  }
}

export function shoePressure(data,q){
  const {key,weight,heel,tip,stamp,press,toe,lift,rough,slip,pitch}=q
  // The head and the air chamber of the heel are coupled, with much
  // shorter high modes than the transmitted low-frequency thud.
  const spring=q.trace?.71+.56*q.trace.strike:1
  const heelAt=q.trace?.land??0,plant=Math.min(toe,heelAt)
  mode(data,heelAt+.002,137*pitch,.012*stamp*spring,.032*heel)
  mode(data,plant+press*.43,83*pitch,.022*stamp*spring,.041*weight)
  mode(data,plant+press,74*pitch,.027*stamp*spring,-.027*weight)
  mode(data,heelAt+press*.97,189*pitch,.011*stamp*spring,.015*heel)
  brush(data,heelAt,.0027,.011*stamp,463,2470,.069*heel*rough,key)
  brush(data,plant+.003,.013,.026*stamp,51,208,.242*weight,key^318731)
  brush(data,heelAt+press*.48,.006,.021*stamp,135,764,.078*heel,key^3167441)
  // Two contacts a few milliseconds apart as the ball flattens.
  mode(data,toe,97*pitch,.019*stamp,.024*tip)
  mode(data,toe+.011,194*pitch,.008*stamp,.011*tip)
  brush(data,toe-.007,.008,.013*stamp,184,1146,.084*tip,key^19371)
  brush(data,toe+.004,.016,.034*stamp,38,227,.147*tip,key^912741)
  for(let i=0;i<3;i++){
    const u=((key>>>(i*7))&127)/127
    const t=toe+i*.014*stamp+.006*u
    brush(data,t,.0031,.006*stamp,517,2720*pitch,(.011+.028*u)*tip*rough,key^(72373+i))
  }
  if(q.trace)scuff(data,q)
  // Release tension in the bent toe on a turn or a check in stride.
  if(slip>.09){
    const s=slip*rough*(q.trace?1.29:1)
    brush(data,lift-.021,.02,.026*stamp,581,3110,.034*s,key^166541)
    brush(data,lift,.009,.021*stamp,268,1147,.048*s,key^172951)
    brush(data,lift+.009,.014,.017*stamp,311,2430,.021*s,key^73437)
  }
}

export function makeFootsteps({A,init,transient,pan,dry,seed,uni}){
  const next=shoes(seed,uni)
  return function walk(t,d,f,surface,amp,foot,room){
    const q=next(d,f,surface,room)
    q.pan=q.trace?foot*q.trace.front+.104*q.trace.side:foot
    const buffer=A.createBuffer(1,q.count,hz)
    shoePressure(buffer.getChannelData(0),q)
    const start=t+q.start,end=start+q.count/hz
    const g=transient(pan(q.pan*.81,dry),end+.01)
    g.gain.value=amp*q.body
    const source=init(A.createBufferSource(),g)
    source.buffer=buffer
    source.start(start)
    source.stop(end+.004)
    return q
  }
}
