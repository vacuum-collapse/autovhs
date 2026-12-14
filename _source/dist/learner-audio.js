import {bathTimes} from './learner-story.js'

// The children's baths. Stop order, floor and even which side of the
// glass we visit first vary with the plan. Only the water has a clock
// which survives the operator turning to a different mechanism.
const tau=Math.PI*2
const sat=x=>Math.min(1,Math.max(0,x))
function move(t,a,b){
  const u=sat((t-a)/(b-a))
  return u*u*(3-2*u)
}
const inBand=(t,a,b,d)=>move(t,a-d,a+d)*move(t,b+d,b-d)
const surface=.042,deck=.205
const flight=Math.sqrt((.652-surface)*.203874)

function blade(q,i,age){
  const axis=q.y+q.dir*q.step*(i-(q.count-1)*.5)-.354*q.nx
  const t=age-i*.334,d=Math.max(0,t-.91)
  const angle=.797*move(t,.34,.946)+.087*Math.exp(-5.41*d)*Math.sin(15.43*d)
  return {x:q.x-.686*q.nx*Math.sin(angle),y:axis+.686*q.nx*Math.cos(angle),
    z:deck+1.068,axis}
}
export function learnerCues(room,splash){
  const c=room.custom,key=c.key,bank=c.doorBank,out=[]
  const base={mechanical:true,id:room.id,bath:true,learner:true}
  for(const [visit,stop] of c.stops.entries()){
    const mark=bathTimes[stop.type]?.[2]??0
    const cue={...base,mark,visit}
    const variant=splash.variant
    if(stop.type==='water'){
      out.push({...splash,...cue,level:.864,waterClock:true,waterPath:true,depth:key.d})
    }
    if(stop.type==='water'||stop.type==='poolReturn'){
      const second=stop.type==='poolReturn'
      out.push({...cue,x:key.x,y:key.y,z:key.z,kind:second?'keyReturn':'bathKey',at:mark+(second?.398:.106),
        span:second?2.36:3.47,variant:variant^0x5a151fd3,level:second?.84:.68,
        depth:key.d,waterPath:true,waterClock:!second})
    }else if(stop.type==='poolLock'){
      for(let i=0;i<bank.count;i++){
        const p=blade(bank,i,0)
        out.push({...cue,...p,blade:i,kind:'cubicleLeaf',at:mark+.305+.334*i,
          span:1.034,wear:room.profile.wear,variant:variant^Math.imul(i+1,0x1cb7ce49),level:.74-.029*i})
      }
    }else if(stop.type==='poolTap'){
      const {x,y,z,nx}=c.tap
      out.push({...cue,x:x+.564*nx,y,z:.836,kind:'tapStem',at:mark+.072,
        span:2.916,variant:variant^0x4ca51f46,level:.548})
      out.push({...cue,x,y,z,kind:'tapStream',at:mark+.47,
        span:3.179,variant:variant^0x745a7de8,level:.647})
    }
  }
  return out
}

export function learnerMotion(s,c,age){
  const t=age-s.mark
  if(s.kind==='cubicleLeaf')return blade(c.doorBank,s.blade,t)
  if(s.kind==='tapStream'){
    const {x,y,z}=c.tap,a=sat((t-.47)/flight)
    return {x,y,z:z-(z-surface)*a*a}
  }
  if(s.kind==='keyReturn'||s.kind==='bathKey'){
    const {x,y,z}=c.key
    const u=s.kind==='keyReturn'?.65*move(t,.398,2.51):move(t,.116,1.738)*move(t,3.369,1.74)
    return {x,y,z:z+u*(surface-.038-z)}
  }
}

// A noisy contact has a short attack, an uneven force envelope and a
// tail carried by a bank of fixture modes. Excite the air in the panel
// with both the outside striker and a secondary, much lighter pin stop.
function strike(impulse,hz,rand,t,volume,span,hard=0){
  const at=Math.round(t*hz),count=Math.round(span*hz)
  let pad=0
  for(let i=0;i<count&&i+at<impulse.length;i++){
    const n=rand()-.5
    pad+=(.18+.54*hard)*(n-pad)
    const u=i/count
    impulse[i+at]+=volume*(.3+.7*sat(21*u))*(1-u)**3*(pad+hard*.41*n)
  }
}

function doorDrive(q,rate,impulse,wave,rand){
  const modes=[[105,3.3,.57],[194,5,.423],[353,6,.366],[667,9,.262],
    [1279,11,.214],[2261,18,.119],[3621,11,.089]]
  const stick=.174+.69*rand(),drag=.096+rand()**2*.292
  const duration=q.at-q.mark-q.blade*.334
  const latch=.41+.84*rand(),seat=.73+.64*rand()
  // The door sweeps air before the buffer is struck. Worn hinges
  // produce a short judder over one loaded section of the arc.
  const pin=447+947*rand(),catching=rand()<.3+q.wear*.31
  const stop=.014+.026*rand(),brush=.041+.019*rand(),worn=.19+.81*rand()
  strike(impulse,rate,rand,.946-duration+stop,worn*.48,.022,.76)
  if(worn>.5)strike(impulse,rate,rand,.966-duration+stop*.71,worn*.22,.009,.87)
  strike(impulse,rate,rand,.006,.56*latch,.017,.67)
  strike(impulse,rate,rand,.03,.24*latch,.031,.45)
  strike(impulse,rate,rand,.946-duration,seat,.043,.19)
  strike(impulse,rate,rand,.956-duration,.37*seat,.015,.98)
  strike(impulse,rate,rand,1.25-duration,.267*seat,.023,.55)
  let grain=0,phase=0,pattern=0,air=0,vane=0,slip=0
  return {modes,target:.0117,emit(first,end){
    for(let i=first;i<end;i++){
      const u=sat((duration+i/rate-.34)/.606),speed=4*u*(1-u)
      const theta=u*u*(3-2*u)
      const load=1/(1+391*(theta-stick)**2)
      const n=rand()-.5
      grain+=.051*(n-grain)
      air+=.025*(grain-air)
      vane+=.004*(air-vane)
      phase+=speed*(67+42*load)/rate
      let bind=0
      if(phase>pattern){
        pattern+=.49+rand()
        bind=.25+rand()
      }
      impulse[i]+=drag*(.28+load)*speed*(bind+.226*n+.291*grain)
      // Broad air and a softer turning pressure below the panel modes.
      wave[i]+=speed*(.39*(air-vane)+brush*grain)
      if(catching){
        slip+=tau/rate*pin*(1-.143*load+.056*grain+.03*Math.sin(138*theta))
        wave[i]+=.104*worn*load*load*speed*Math.sin(slip)*(1+.61*Math.cos(slip)+grain)
      }
    }
  }}
}

// Small irregular pockets of air entrained by falling water. Decay grows, while
// pitch falls with radius and rises with compression. Keep the
// list sorted so even the dense stream is emitted in small work units.
function bubble(t,r,v,d,rate,rand){
  const start=Math.floor(t*rate),length=Math.round((.004+.0051*r)*rate)
  return {start,end:start+length,w:tau*3280*Math.sqrt(1+.097*d)/(r*rate),
    v,life:1/length,rise:.023+.312*rand()}
}

// Two quarter turns pass the same tight spot in opposite directions.
// Keep the stem at its own position while the last water leaves the lip.
function spindle(q,rate,impulse,rand){
  const modes=[[261,6,.35],[548,11,.38],[937,13,.291],[1691,21,.192],[3197,26,.101]]
  const start=q.at-q.mark
  strike(impulse,rate,rand,.081-start,.271,.019,.39)
  strike(impulse,rate,rand,.455-start,.59,.028,.53)
  strike(impulse,rate,rand,2.553-start,.21,.023,.47)
  strike(impulse,rate,rand,2.887-start,.52,.034,.389)
  const spot=.288+.532*rand(),rough=.09+.16*rand()
  let grain=0,slip=0,next=.7
  return {modes,target:.0062,emit(first,end){
    for(let i=first;i<end;i++){
      const t=i/rate+start,u=t<1?sat((t-.08)/.39):sat((2.887-t)/.347)
      if(!u||u===1)continue
      const speed=4*u*(1-u),force=.21+.71/(1+127*(spot-u*u*(3-2*u))**2)
      const n=rand()-.5
      grain+=.169*(n-grain)
      slip+=speed*(191+47*force)/rate
      let catchUp=0
      if(slip>next){next+=.26+1.01*rand();catchUp=.41+.32*rand()}
      impulse[i]+=rough*force*speed*(grain+.12*n+catchUp)
    }
  }}
}

function waterDrive(q,n,rate,impulse,wave,rand){
  const tap=q.kind==='tapStream',repeat=q.kind==='keyReturn'
  const modes=tap?[[171,4,.37],[325,7,.28],[682,10,.316],[1274,15,.168],
    [2371,22,.114],[3439,11,.074]]:[[279,6,.24],[587,8,.33],[1177,12,.27],
    [1382,15,.28],[2181,17,.128],[3362,16,.077]]
  const start=q.at-q.mark,air=[]
  if(tap){
    const hit=.47+flight-start,tail=2.887+flight-start
    for(let t=hit;t<tail;){
      const cross=move(t,hit,hit+.17)
      const r=.77+4.42*rand()**2
      air.push(bubble(t,r,(.009+.058*rand())*(1.71-.71*cross),rand()*.082,rate,rand))
      t+=(.0018+.0082*rand())*(2.3-1.3*cross)
    }
    for(const delta of [.067,.142,.294])
      air.push(bubble(tail+delta,1.64+2.42*rand(),.097+.056*rand(),.021,rate,rand))
  }else{
    // One tag on a loose steel ring. The contact around 3.37 seconds
    // belongs to the first fall only. The return never reaches a stop.
    strike(impulse,rate,rand,.005,.58,.019,.78)
    strike(impulse,rate,rand,.049,.26,.012,.97)
    if(!repeat){
      strike(impulse,rate,rand,3.369-start,.94,.037,.39)
      strike(impulse,rate,rand,3.389-start,.41,.018,.82)
      strike(impulse,rate,rand,3.453-start,.23,.014,.61)
    }
    for(let i=0;i<(repeat?9:17);i++){
      const t=.051+rand()**1.67*(repeat?2.01:1.59)
      const depth=q.depth*(1-(repeat?.65:1)*move(t,.11,repeat?2.03:1.57))
      const r=1.46+4.27*rand()
      air.push(bubble(t,r,.018+.097*rand()**2,depth,rate,rand))
    }
    air.sort((a,b)=>a.start-b.start)
  }
  let begin=0,spray=0,choke=0,film=0,gas=0
  return {modes,target:tap?.00936:.0094,emit(first,end){
    while(begin<air.length&&air[begin].end<=first)begin++
    for(let k=begin;k<air.length&&air[k].start<end;k++){
      const b=air[k]
      for(let i=Math.max(first,b.start);i<Math.min(end,b.end);i++){
        const j=i-b.start,u=j*b.life
        wave[i]+=b.v*(1-u)**4*Math.sin(j*b.w*(1+.5*u*b.rise))
      }
    }
    for(let i=first;i<end;i++){
      const t=i/rate+start,n=rand()-.5
      spray+=.27*(n-spray);choke+=.053*(spray-choke)
      gas+=.006*(choke-gas);film+=.0012*(gas-film)
      if(tap){
        const body=move(t,.47,.662)*move(t,2.916,2.842)
        const basin=move(t,.47+flight,.502+flight)*move(t,3.412,2.877+flight)
        impulse[i]+=.049*body*(spray-choke)
        wave[i]+=basin*(.9+3.1*film+gas)*(.179*choke+.061*spray+.013*n)
      }else{
        const pull=repeat?move(t,.398,1.371)*move(t,2.51,1.371):
          move(t,.116,.904)*move(t,1.738,.904)+move(t,1.74,2.65)*move(t,3.369,2.65)
        wave[i]+=pull*(.213*choke+.031*spray)
      }
    }
  }}
}

export function learnerDrive(q,n,rate,impulse,wave,rand){
  if(q.kind==='tapStem')return spindle(q,rate,impulse,rand)
  if(q.kind==='cubicleLeaf')return doorDrive(q,rate,impulse,wave,rand)
  return waterDrive(q,n,rate,impulse,wave,rand)
}

// A descending observer loses the distant tiled return before the
// ceiling of the dry passage has come overhead. The glazed wall adds
// an early copy, but very little of the open hall's long tail.
export function learnerMix(f,c,roof){
  const g=c.tunnel,x=f.x,y=f.y
  let change=0,nursery=0
  for(const band of c.bands){
    if(band.type==='change')change=inBand(y,band.a,band.b,1.224)
    if(band.type==='nursery')nursery=inBand(y,band.a,band.b,1.19)
  }
  const low=c.ceiling,fold=c.roof.kind==='fold'?1:0
  const screen=low&&x>=low.x&&x<=low.X?inBand(y,low.y,low.Y,.53):0
  const cover=x>=g.l&&x<=g.r?inBand(y,g.A-1.42,g.B+1.42,2.1):0
  const open=(1-change-nursery)*(1-cover)
  const entry=inBand(y,.62,c.depth-.49,1.94)
  return {space:.44+entry*(.456*open+.096*change+.251*nursery-.121*screen+.026*cover),
    tail:.097+entry*((.229-.042*fold)*open+.048*change+.146*nursery-.104*screen-.019*cover),
    bright:.903-.198*change-.153*open*fold-.116*cover+.034*screen,roof}
}

export function learnerPanels(f,c,add){
  const g=c.tunnel
  if(f.x>=g.l&&f.x<=g.r&&f.y>=g.A&&f.y<=g.B){
    for(const w of c.glass)if(f.z>w.z&&f.z<w.Z)
      add(g.inner+.012*g.dir,w.a,0,w.b-w.a,.79)
    for(const p of c.fluorescents)add(p.x,p.y-.588,0,1.176,.65)
  }
  const bank=c.doorBank
  if(!bank)return
  for(const b of c.bands)if(b.rows&&f.y>=b.a&&f.y<b.b)for(const row of b.rows){
    if(Math.abs(row.x-f.x)>row.half)continue
    for(const side of [-1,1]){
      const x=row.x+side*(row.half-.685)
      if(!bank.moving||Math.abs(x-bank.x)>.01){
        add(x,row.a,0,row.b-row.a,.68)
        continue
      }
      const elapsed=(f.encounter??-1)-400
      for(let i=0;i<bank.count;i++){
        const p=blade(bank,i,elapsed)
        add(bank.x,p.axis,p.x-bank.x,p.y-p.axis,.73)
      }
    }
  }
}

export function learnerField(c,air,lights,id){
  for(const p of c.fluorescents)if(p.live)
    lights.push({x:p.x,y:p.y,z:p.z,id,bank:-1,energy:.93})
  for(const p of c.drains)air(p.x+p.nx*.024,p.y,p.z,.59,273,.153)
}

export function learnerRay(c,s,f,loss,az){
  const g=c.tunnel,z=f.z??1.55,Z=s.z??1.3
  const lower=f.x>=g.l&&f.x<=g.r&&f.y>=g.A&&f.y<=g.B&&z<g.zTop
  if(lower&&s.waterPath){
    // Collision geometry treats the tank as solid masonry. Through
    // the glazing, the energy enters through a finite opening lower
    // than the sound on the surface, then decays behind each jamb.
    const pane=c.glass[c.key.slot]
    const y=Math.min(pane.b,Math.max(f.y,pane.a))
    const offset=Math.hypot(f.y-y,Math.max(0,z-pane.Z,pane.z-z))
    const blind=move(offset,.014,1.49)
    return {az:Math.atan2(pane.x-f.x,.5*(pane.y+y)-f.y),
      loss:.093+.91*blind,glass:.417+.271*blind,level:.98-.23*blind}
  }
  // The concrete slab separates gallery fittings from the upper
  // room. Test the crossing at both slab faces with the true ray.
  for(const b of c.slabs){
    if((z<=b.z&&Z>=b.Z)||(Z<=b.z&&z>=b.Z)){
      for(const h of [b.z,b.Z]){
        const u=(h-z)/(Z-z),x=f.x+u*(s.x-f.x),y=f.y+u*(s.y-f.y)
        if(x>=b.x&&x<=b.X&&y>=b.y&&y<=b.Y){loss+=1.18;break}
      }
    }
  }
  if(s.waterPath&&!lower&&s.kind!=='water')
    loss+=.49+.44*move(surface-Z,.1,1.91)
  return {az,loss,glass:0,level:1}
}

export function learnerStep(t,f,c,amp,foot,{ring,rush,dry}){
  const g=c.tunnel
  if(f.x<g.l||f.x>g.r||f.y<=g.a||f.y>=g.b)return
  const u=Math.min(f.y-g.a,g.b-f.y)/g.run
  if(u>g.steps)return
  // A hard, rounded tiled nose followed by a rough tread. The steel
  // edge strip is only underfoot at the first and final step.
  const roll=Math.abs(Math.sin(u*Math.PI)),cut=amp*(1-.424*roll)
  const pad=.51+.5*Math.sin(Math.floor(u)*1.626)
  rush(t+.043,2381+218*pad,684,.73,.079*cut,.004,.099,foot,dry,2.06+pad)
  if(u<1||u>g.steps-1){
    ring(t+.022,1947,1930,.0063*cut,.063,foot,dry,.0016)
    ring(t+.024,1136,1119,.01*cut,.061,foot,dry,.002)
  }
}
