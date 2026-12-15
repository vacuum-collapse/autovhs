const {min,max,sin,cos,hypot,exp,abs,PI}=Math
const unit=x=>max(0,min(1,x))
function ramp(x,l,h){
  const u=unit((x-l)/(h-l))
  return u*u*(3-2*u)
}
function blind(t){
  const last=max(0,t-2.833)
  return 1.16*ramp(t,1.054,2.833)+.051*sin(27.5*last)*exp(-5.41*last)
}
function swing(side,n){
  return {close:.12+.548*(n-1)+(side>0?.134:0),open:3.18+.252*n+(side>0?.258:0)}
}
function leafAngle(side,t,n){
  const pair=n?swing(side,n):null
  const a=pair?pair.open:side<0?.852:2.14
  const b=pair?pair.open+1.637:side<0?3.014:4.075
  const before=pair?1-ramp(t,pair.close,pair.close+1.15):0
  const settle=max(0,t-(pair&&t<=a?pair.close+1.15:b))
  return .061+1.494*(before+ramp(t,a,b))+.032*sin(9.71*settle)*exp(-3.78*settle)
}
// World-space hinge and free edge, including the first catch against
// the stop. Each leaf obstructs only rays crossing the swinging wood.
function leaf(g,s,t){
  const a=leafAngle(s,t,g.sequence),half=g.width*.5
  const pin=s*(half-.038),length=half-.057
  const slide=-s*length*cos(a),lift=-length*sin(a)
  return {x:g.x-g.ny*pin,y:g.y+g.nx*pin,
    u:-g.ny*slide+g.nx*lift,v:g.nx*slide+g.ny*lift}
}
function crossed(p,f,s,h,base){
  const a=p.x-f.x,b=p.y-f.y,x=s.x-f.x,y=s.y-f.y
  const den=x*p.v-y*p.u
  if(abs(den)<1e-6)return 0
  const u=(a*p.v-b*p.u)/den,v=(a*y-b*x)/den
  if(u<0||u>.997)return 0
  const z=(f.z??1.55)*(1-u)+(s.z??1.3)*u
  if(z<base+.021||z>h-.026)return 0
  return ramp(v,-.171,.108)*(1-ramp(v,.854,1.172))
}
function doorway(g){
  const z=g.z??0
  const d={...g,h:g.h+z,sill:(g.sill??0)+z}
  const age=t=>g.slot!=null?t-120*g.slot:-1
  if(g.kind==='pair'){
    d.gap=t=>unit(1.014-.419*(cos(leafAngle(-1,age(t),g.sequence))+cos(leafAngle(1,age(t),g.sequence))))
    d.panels=(t,add)=>{
      for(const s of [-1,1]){
        const p=leaf(g,s,age(t))
        add(p.x,p.y,p.u,p.v,.84)
      }
    }
    d.barrier=(t,f,s)=>{
      if(s.gateId===g.id)return 0
      const left=crossed(leaf(g,-1,age(t)),f,s,d.h,z)
      const right=crossed(leaf(g,1,age(t)),f,s,d.h,z)
      return 1.021*unit(left+right)
    }
  }else if(g.kind==='window'){
    // A borrowed-light opening has slats across it. Exterior bays,
    // which do have panes, are modelled separately at the frame.
    d.gap=t=>.106+.274*blind(age(t))
    d.barrier=(t,f,s)=>s.gateId===g.id?0:.584-.426*blind(age(t))
    d.panels=(t,add)=>add(g.x+g.ny*g.width*.5,g.y-g.nx*g.width*.5,
      -g.ny*g.width,g.nx*g.width,.473-.39*blind(age(t)))
  }
  return d
}
// A short stair projects into the lower room. The higher room itself
// may have carpet or a rug, but its risers are oak or dressed stone.
// Progress and nosing positions share the walker's arc-length scale.
function treadAt(c,f){
  if(!c.steps?.length||!Number.isFinite(f?.progress))return
  for(const step of c.steps){
    const u=(step.s-f.progress)*Math.sign(step.rise)
    if(u<-.097||u>.142+(step.count-1)*step.tread)continue
    return step
  }
}
function stepFloor(c,f){
  const step=treadAt(c,f)
  if(step)return c.apartment.links[step.gateId].paris?'stone':'oak'
}
function stairEdge(c,f,t,heel,side,{ring,rush,dry}){
  const step=treadAt(c,f)
  if(!step||step.count<2||c.apartment.links[step.gateId].paris)return
  const mark=step.marks[step.rise>0?0:step.count-1]
  const delta=f.progress-mark-.029*Math.sign(step.rise)
  const contact=1-ramp(abs(delta),.024,.142)
  if(contact<=.01)return
  // Only the lower oak tread has a brass protector. A patch of two
  // rubber ribs just behind its front edge takes the toe more softly.
  const key=(step.gateId+3)*4111,level=heel*contact
  const at=t+(delta<0?.044:.006)
  rush(at,2140,711,1.421,.114*level,.004,.119,side,dry,(key%411)/107)
  ring(at+.002,1137,1089,.013*level,.196,side,dry,.002)
  ring(at+.005,519,481,.023*level,.126,side,dry,.003)
}
function layout(c){
  const A=c.apartment
  const cells=[...A.rooms,...A.vestibules].map(q=>{
    const panels=[],base=q.z??0
    let extra=0,rug
    function front(p,w,d,z,Z,reflect){
      panels.push({x:p.x+p.nx*d+p.ny*w*.5,y:p.y+p.ny*d-p.nx*w*.5,
        u:-p.ny*w,v:p.nx*w,z,Z,reflect})
    }
    const a=q.window
    if(a&&!a.internal){
      front(a,a.width-.416,-a.depth,a.sill,a.head,.874)
      extra+=.616*a.width*(a.head-a.sill)*(q.damage>.691?.55:1)
    }
    if(q.table?.rug){
      const p=q.table,x=p.x+p.nx*.31,y=p.y+p.ny*.31
      const w=p.nx?1.243:1.4058,h=p.ny?1.243:1.4058
      rug=[x-w,y-h,x+w,y+h]
      extra+=w*h*(q.floor==='carpet'?.27:1.234)
    }
    if(q.print&&!q.print.gone){
      const p=q.print,h=.5*((p.width-.205)/1.52+.205)
      front(p,p.width,.004,p.z-h,p.z+h,.784)
    }
    if(q.pile){
      const [x,y,X,Y]=q.pile.rect
      const z=0,Z=q.pile.z/.6,reflect=.34
      for(const a of [x,X])panels.push({x:a,y,u:0,v:Y-y,z,Z,reflect})
      for(const b of [y,Y])panels.push({x,y:b,u:X-x,v:0,z,Z,reflect})
      extra+=.573*((X-x)+(Y-y))*Z
    }
    if(q.flight){
      front(q.flight,q.flight.w-.184,.559,.01,q.h*.61,.842)
      extra+=q.flight.runner?1.98:.717
    }
    if(q.divider&&!q.divider.view&&!q.divider.moving){
      const d=q.divider
      front(d,d.w-.139,.043,.073,d.h,d.type==='screen'?.471:.879)
      extra+=d.type==='screen'?2.23:.563
    }
    if(q.stock){
      const a=q.stock,soft=a.type==='sleep'
      front(a,a.w-.161,a.b*.42,.056,a.h,soft?.236:.648)
      extra+=soft?2.16:a.type==='winter'?1.178:.475
    }
    if(q.sofa)extra+=.751+q.sofa.count*.897
    if(q.reading)extra+=.843
    if(q.cabinet)extra+=.301
    for(const a of q.corners||[]){
      const f=q.faces[a.i],g=q.faces[(a.i+1)%4]
      const n=a.curve?7:1
      let x=a.x-f.nx*a.R,y=a.y-f.ny*a.R
      for(let i=1;i<=n;i++){
        const t=PI*.5*i/n
        const X=a.x-a.R*(f.nx*cos(t)+g.nx*sin(t))
        const Y=a.y-a.R*(f.ny*cos(t)+g.ny*sin(t))
        panels.push({x,y,u:X-x,v:Y-y,z:0,Z:q.h,reflect:.851})
        x=X;y=Y
      }
    }
    if(base)for(const p of panels){p.z+=base;p.Z+=base}
    return {id:q.id,x:q.x0-.09,X:q.x1+.09,y:q.y0-.09,Y:q.y1+.09,
      floor:q.floor,rug,base,roof:q.h+base,panels,extra,
      plaster:.073+.031*q.damage,ceiling:.108}
  })
  const hall={floor:cells[0].floor,bright:.42,space:.24,tail:.047,roof:2.76,panels:[]}
  return {cells,doors:A.links.map(doorway),hall,tread:c.steps?.length?f=>stepFloor(c,f):null}
}
function fixtures(r,air,lights,vents){
  const c=r.custom,id=r.id
  for(const q of c.apartment.rooms){
    const p=q.window
    if(p&&!p.internal){
      // A worn seal whistles beside the frame. The blind shields
      // some of the steady leak until its vanes tilt out of the way.
      const level=.386+.638*q.damage
      vents.push({x:p.x+.053*p.nx,y:p.y+.053*p.ny,z:(q.z??0)+p.sill+.27,
        level,hz:519+337*q.damage,id,motor:0,spread:1,
        shade:p.slot==null?null:p.slot*120})
    }
    if(q.tv&&q.tv.state!=='off'){
      const {state,slot}=q.tv,white=state==='snow'
      const screen={...q.tv.screen,z:q.tv.screen.z+(q.z??0)}
      const cut=slot==null?null:slot*120+1.482
      vents.push({...screen,id,spread:1,hz:white?2470:364,
        level:white?.893:.251,motor:white?.036:.81,cut})
      lights.push({...screen,id,cut,energy:.391,bank:-1})
    }
  }
}
function level(p,t){
  if(p.cut!=null)return 1-ramp(t,p.cut,p.cut+.222)
  if(p.shade!=null)return .671+.283*blind(t-p.shade)
  return 1
}

function frameAngle(t){
  const u=max(0,t-1.846)
  return -.236*ramp(t,1.621,1.846)+.046*sin(18.4*u)*exp(-5.5*u)
}
// Keep the printed picture attached to the surviving hook, and the
// latch attached to its own rotating escutcheon. Replaying a bookmark
// during the movement starts directly at that position.
function motion(p,c,age){
  const q=c.apartment.rooms[p.cell],t=age-p.mark
  if(p.sequence){
    const g=c.apartment.links[p.gateId]
    const left=leaf(g,-1,t),right=leaf(g,1,t)
    return {x:g.x+.383*(left.u+right.u),y:g.y+.383*(left.v+right.v),z:(g.z??0)+1.168}
  }
  if(p.kind==='leafLoad'){
    const g=c.apartment.links[p.gateId],a=leaf(g,p.side,t)
    const cut=p.side<0?3.014:4.075
    const radius=.159+.721*(1-ramp(t,p.begin+.033,p.begin+.19)+ramp(t,cut-.32,cut))
    return {x:a.x+radius*a.u,y:a.y+radius*a.v,z:(g.z??0)+.917+.13*(1-radius)}
  }
  if(p.kind==='printDrop'){
    const a=q.print,H=(a.width-.205)/1.52+.205
    const angle=a.lean+frameAngle(t)
    const u=a.width*(.846*cos(angle)-.36)+H*sin(angle)
    return {x:a.x-a.ny*u,y:a.y+a.nx*u,z:(q.z??0)+a.z+.5*H-H*cos(angle)+.846*a.width*sin(angle)}
  }
  if(p.kind==='shadeTilt'){
    const a=q.window,half=a.width*.5-(a.internal?.061:.261)
    const u=(half-.087)*(1-ramp(t,1.136,1.631)+ramp(t,2.526,2.862))
    const z=(q.z??0)+a.head-.079-(a.head-a.sill)*.49*ramp(t,1.173,1.764)*(1-ramp(t,2.526,2.853))
    const d=a.internal?.023:.128-a.depth
    return {x:a.x-a.ny*u+a.nx*d,y:a.y+a.nx*u+a.ny*d,z}
  }
}

function cues(r){
  const c=r.custom,A=c.apartment,queue=[]
  for(const s of c.stops){
    const q=A.rooms[s.room],mark=120*s.slot
    function add(kind,begin,span,level,opts={}){
      const p={kind,begin,at:mark+begin,span,level,mark,cell:q.id,id:r.id,
        x:s.atX,y:s.atY,z:s.z,variant:(q.seed^Math.imul(opts.side??1,43201693))|1,
        mechanical:true,partition:r.kind,...opts}
      Object.assign(p,motion(p,c,p.at))
      queue.push(p)
    }
    const age=.69+.257*(r.profile?.wear??.376)+.331*q.damage
    if(s.type==='flatGate'){
      add('leafLoad',.738,2.756,age*.899,{gateId:q.outgoing,side:-1})
      add('leafLoad',2.013,2.531,age*.811,{gateId:q.outgoing,side:1})
    }else if(s.type==='flatRibbon'){
      const event=q.events.find(e=>e.slot===s.slot)
      for(const {gateId,sequence} of event.leaves){
        const {close,open}=swing(-1,sequence)
        const options={gateId,sequence,variant:(q.seed^Math.imul(sequence,9179431))|1}
        add('panelCatch',close,1.683,age*.816,options)
        add('panelYield',open,2.273,age*.684,options)
      }
    }else if(s.type==='flatSash'){
      const a=q.window,d=q.faces[a.wall],count=Math.floor((a.head-a.sill-.093)/.041)
      add('shadeTilt',1.054,2.279,.941,{gateId:d.gate,count,pitch:(a.head-a.sill-.093)/count})
    }else if(s.type==='flatAlbum'){
      add('printDrop',1.621,.843,.836,{width:q.print.width,lean:q.print.lean})
    }else if(s.type==='flatTV'){
      add('rasterTrip',1.482,.847,.831,{snow:q.tv.state==='snow'})
    }
  }
  return queue.sort((a,b)=>a.at-b.at)
}

function drive(p,n,rate,impulse,wave,rng){
  const shutter=p.kind==='shadeTilt',leaf=p.kind==='leafLoad'||p.sequence,crt=p.kind==='rasterTrip'
  const modes=shutter?[[370,4,.31],[714,4,.29],[1261,6,.47],[1638,8,.29],[2119,14,.316],[2494,16,.21],[3129,19,.17],[4274,26,.169]]:
    leaf?[[97,4,.39],[172,7,.56],[244,5,.36],[468,8,.251],[1173,17,.181],[2518,18,.157]]:
    crt?[[357,3,.193],[916,4,.332],[1371,4,.28],[2471,9,.32],[3827,14,.34],[4793,11,.267]]:
      [[147,4,.392],[317,6,.49],[565,8,.37],[873,10,.23],[1679,9,.21],[2819,13,.157]]
  const target=shutter?.0101:leaf?.0107:crt?.0089:.0113
  const hits=[]
  function hit(at,load){hits.push({sample:Math.round((at-p.begin)*rate),load})}
  let axis=()=>0
  if(p.sequence){
    const closing=p.kind==='panelCatch'
    for(const side of [-1,1]){
      const {close,open}=swing(side,p.sequence)
      const stop=closing?close+1.15:open+1.637
      hit(closing?close:open,closing?.099:.373)
      hit(stop,closing?(side<0?.346:.748):.327)
      hit(stop+.029+.03*rng(),.271)
      hit(stop+.111+.069*rng(),.031+.072*rng())
    }
    axis=t=>.5*(leafAngle(-1,t,p.sequence)+leafAngle(1,t,p.sequence))
  }else if(leaf){
    const latch=p.begin,stop=p.side<0?3.014:4.075
    axis=t=>leafAngle(p.side,t)
    hit(latch,.737)
    hit(latch+.0082+.0113*rng(),.367)
    hit(latch+.031+.014*rng(),.293)
    hit(latch+.112,.453)
    hit(latch+.148,.212)
    hit(stop+.012,.391+.467*rng())
    hit(stop+.051,.446)
    hit(stop+.113+.043*rng(),.168)
    hit(stop+.266,.129)
  }else if(shutter){
    axis=blind
    // Each slat has a rolled lip. It separates from its neighbour
    // when the projected width clears the actual pitch of the blind.
    hit(1.054,.296)
    hit(1.082,.32)
    for(let i=1;i<p.count;i++){
      const delta=.00054*(sin(i*.27)-sin((i-1)*.27))
      const angle=1.173-Math.asin(unit((p.pitch+delta)/.0502))
      let a=1.054,b=2.833
      for(let j=0;j<10;j++){
        const m=.5*(a+b)
        if(blind(m)>angle)b=m
        else a=m
      }
      const slack=.137*(rng()-.5)+.108*i/p.count
      hit(b+slack,.037+.174*rng()**2)
      hit(2.777+.119*rng(),.012+.172*rng()**3)
    }
    for(let i=0,u=.042;i<14&&u<1.14;i++){
      let a=1.054,b=2.833
      for(let j=0;j<10;j++){
        const m=.5*(a+b)
        if(blind(m)>u)b=m
        else a=m
      }
      hit(b,.103+.223*rng()**1.49)
      u+=.021+.127*rng()**1.463
    }
    hit(2.831,.378)
    for(let i=0;i<13;i++)hit(2.84+.322*rng()**2,.037+.121*rng())
  }else if(crt){
    hit(1.482,.718)
    hit(1.505,.421)
    hit(1.559,.296)
    hit(1.588,.118)
    // Residual charge leaves the face of the tube in a few distinct
    // snaps. The separate snow source is already fading at the screen.
    for(let i=0;i<15;i++){
      const k=rng()**1.87
      hit(1.611+.697*k,.269*(1-k)*rng())
    }
  }else{
    axis=frameAngle
    hit(1.621,.533)
    hit(1.677,.229)
    hit(1.851,.876)
    hit(1.877,.299)
    for(let j=1;j<=3;j++)hit(1.846+j*PI/18.4,.953*exp(-5.5*j*PI/18.4))
  }
  hits.sort((a,b)=>a.sample-b.sample)
  const tau=PI*2
  const rub=.24+.69*rng(),bias=.13+.87*rng()
  const hz=493+1278*rng(),slip=9+42*rng()
  const pinLoud=(p.sequence?.671:1)*(.033+.861*rng()**1.58)
  const offset=.243+.618*rng(),angle2=.758+.51*rng()
  const fibres=Array.from({length:35},()=>.18+rng()**1.74)
  let pin=0,pressure=0,edge=0,load=0,lpf=0,hpf=0,prior=0,floor=0
  let grain=0,step=.74,sustain=.513,fracture=0,attack=0,felt=0
  let next=0,angle=axis(p.begin),slope=0,speed=0,phase=0
  const emit=(first,end)=>{
    for(let i=first;i<end;i++){
      // Over 32 samples the curvature of these 1–2 s movements is
      // negligible. Resolve the endpoints on the actual angular law.
      if(!(i&31)){
        angle=axis(p.begin+i/rate)
        slope=(axis(p.begin+(i+32)/rate)-angle)/32
        speed=unit(rate*abs(slope))
      }
      const u=angle
      angle+=slope
      const x=rng()-.5
      lpf+=.086*(x-lpf)
      hpf+=.41*(x-hpf)
      let strike=0
      while(next<hits.length&&hits[next].sample<=i)strike+=hits[next++].load
      grain+=.0013*(x-grain)
      floor+=.011*(lpf-floor)
      pressure+=(crt?.097:.211)*strike
      edge+=.311*strike
      attack+=(leaf?.834:.624)*strike
      felt+=.176*(pressure-felt)
      let out=edge*(.42*lpf+.061*x)+attack*(.118*x+.167*(x-prior))
      let pulse=.208*strike+pressure*(.164+.311*x)+felt*(.439*lpf+.054*x)
      if(shutter){
        // The cord rubs against a felt guide between the slat taps.
        const cord=speed*(.26+.618*abs(grain*11.4)+.211*sin(11*u+rub))
        pulse+=cord*(.0081*x+.036*lpf)
        out+=cord*(.111*hpf+.031*x+.083*lpf)
      }else if(leaf){
        const patch=unit(1-abs(u-offset)/(.093+.156*rub))
        const wedge=unit(1-abs(u-angle2)/(.157+.113*bias))
        const front=.17+.83*patch+.39*wedge
        const stick=max(.061,front+4.16*grain)
        load+=slip*speed/rate/(.623+stick)
        let breakaway=0
        if(load>=step){
          load-=step
          step=.27+1.732*rng()**1.63
          sustain=.627+.496*rng()
          breakaway=.29+.72*rng()**2
          pin+=speed*stick*breakaway
        }
        // Strain at a worn spot on a pin sets the pitch. The latch
        // and the broad painted seal have their own shorter impulses.
        fracture+=.0013*(sustain-fracture)
        phase+=tau*hz*(.87+.121*fracture+.081*patch+.23*grain)/rate
        const contact=speed*stick
        pulse+=contact*(.213*breakaway+.041*lpf+.019*x+.011*(x-prior))
        out+=speed*(.21*floor+.073*lpf+.029*hpf)
        const hook=unit(1-abs(u-offset)/(.044+.038*rub))
        out+=pin*(.184*lpf+.128*hpf+.061*x)+contact*.077*pinLoud*hook*sin(phase)
        out+=attack*(.078*floor+.217*hpf+.177*x)
        pin*=.9861
      }else if(crt){
        const charge=exp(-6.371*i/rate)
        out+=.061*charge*x+(x-prior)*(.021*charge+edge*.398)
        pulse+=charge*(.038*lpf+.012*x)+.047*attack
      }else{
        const contact=speed*(.34+fibres[min(34,Math.floor(abs(u)*112))])
        pulse+=contact*(.036*lpf+.026*x)
        out+=contact*(.051*hpf+.027*x)+.176*edge*hpf
      }
      pressure*=leaf?.9971:crt?.9864:.9938
      edge*=shutter?.9971:leaf?.9979:crt?.9853:.9961
      attack*=crt?.951:leaf?.981:.974
      impulse[i]=pulse
      wave[i]=out
      prior=x
    }
  }
  return {emit,target,modes}
}

export const apartmentAudio={drive,motion,cues,layout,fixtures,level,stairEdge,buzz:.217,colour:.536}
