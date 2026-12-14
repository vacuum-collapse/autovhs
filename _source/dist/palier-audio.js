import {carMotion,gateMotion} from './palier.js'

const tau=Math.PI*2
const sat=x=>Math.min(1,Math.max(0,x))
function move(t,a,b){
  const u=sat((t-a)/(b-a))
  return u*u*(3-2*u)
}
const inverse=u=>.5-Math.sin(Math.asin(1-2*sat(u))/3)

// The landing can be either side of the paired salons. The doorway
// clocks stay at zero and twenty even for an arrival on the way in.
export function cageCues(room,queue){
  const c=room.custom,h=c.landings,p=h.lifts[0]
  const visit=h.before?0:1,mark=h.cue.start
  for(const q of queue){q.visit=1-visit;q.mark=0}
  const cue=(kind,x,y,z,t,span,level,k,car=0)=>{
    queue.push({x,y,z,at:t+mark,span,kind,visit,mark,level,car,id:room.id,
      variant:c.key^Math.imul(k,0x27d4eb2d),mechanical:true,lift:true})
  }
  // Motor, indicator and shoe have distinct attachment points. The
  // guide, not the motor above it, descends with the car.
  cue('drumBrake',p.x,p.y+.804,h.height-.473,.05,3.012,.98,1)
  cue('cageDial',p.x,p.y-.107,p.z+2.424,.521,1.816,.511,2)
  cue('trellis',p.x-.583,p.y-.175,p.z+1.095,3.026,2.087,.977,3)
  for(const [i,b] of h.lifts.entries())if(b.moving){
    const t=i?.996:.213
    cue('guideWheel',b.x,b.y+.804,b.z+.314+carMotion(t,!!i),t,
      i?3.691:2.846,i?.714:1.04,4+i,i)
  }
  return queue.sort((a,b)=>a.visit-b.visit||a.at-b.at)
}

export function cageMotion(s,c,age){
  const a=c.landings,t=age-s.mark,p=a.lifts[s.car]
  if(s.kind==='guideWheel')return {x:p.x,y:p.y+.804,z:p.z+.314+carMotion(t,!!s.car)}
  if(s.kind==='trellis')return {x:p.x-.583+gateMotion(t),y:p.y-.175,z:p.z+1.095}
}

// One fixture contributes a short cluster of contacts. Jitter inside a
// contact is seeded. The first strike stays locked to the visible motion.
function knock(impulse,rate,rand){
  return (time,amplitude,span,cut)=>{
    const at=Math.floor(time*rate),length=Math.ceil(span*rate)
    let pad=0
    for(let i=0;i<length&&i+at<impulse.length;i++){
      const n=rand()-.5
      pad+=cut*(n-pad)
      const u=i/length
      impulse[i+at]+=amplitude*(.22+.78*sat(31*u))*(1-u)**3*(pad+.22*cut*n)
    }
  }
}

function motor(q,rate,impulse,wave,rand){
  const modes=[[73,4,.34],[161,6,.46],[246,8,.343],[473,9,.284],
    [829,12,.232],[1679,11,.138],[2784,17,.11]]
  const hit=knock(impulse,rate,rand)
  hit(.001,.81,.049,.46)
  hit(.024,.7,.021,.62)
  hit(.166,.41,.057,.27)
  hit(.194,.33,.041,.43)
  hit(2.637,.63,.089,.29)
  hit(2.692,.74,.048,.42)
  hit(2.839,.51,.034,.76)
  // 50 Hz winding, unbalanced sheave and a rack of gears. The driven
  // shaft turns once per circumference. Torque falls as the car brakes.
  const radius=.198+.041*rand(),gear=18+Math.floor(rand()*5)
  let grain=0,body=0
  const rest=tau*rand()
  return {modes,target:.0168,emit(first,end){
    for(let i=first;i<end;i++){
      const t=i/rate+.05,u=sat((t-.282)/2.438)
      const speed=4*u*(1-u)
      const power=move(t,.085,.311)*move(t,2.909,2.686)
      const d=3.12*u*u*(3-2*u),sheave=rest+d/radius
      const n=rand()-.5
      grain+=.12*(n-grain)
      body+=.037*(grain-body)
      const ac=t*tau*50
      const force=.46+.47*speed+.142*Math.cos(sheave)
      const hum=.033*Math.sin(2*ac+.109*speed)+.008*Math.sin(3*ac+.18)+.014*Math.sin(ac)
      const mesh=gear*sheave+.049*Math.sin(2*sheave)+body
      impulse[i]+=power*((.217*grain+.032*n)*force+.011*speed*Math.sin(mesh))
      wave[i]+=power*(force*(hum+.391*body)+speed*(.011*Math.sin(mesh*2)+.006*Math.sin(mesh*4)))
    }
  }}
}

function shoes(q,rate,impulse,wave,rand){
  const modes=[[84,4,.42],[141,6,.53],[272,8,.344],[557,13,.258],
    [924,22,.169],[1542,19,.082],[2378,16,.049]]
  const second=!!q.car,a=second?1.07:.282,b=second?4.27:2.72,span=b-a
  const hit=knock(impulse,rate,rand)
  const begin=q.at-q.mark
  // The travelling car has separate top and bottom shoes. Both feel
  // each rail joint, in reverse order when travelling upwards.
  for(const edge of [2.236,3.12,5.324])for(const shoe of [.314,2.097]){
    const up=(edge-shoe)/3.12
    if(up<0||up>1)continue
    const t=a+span*inverse(second?up:1-up)-begin
    hit(t,.43+.196*rand(),.023,.39)
    hit(t+.013,.163,.027,.29)
  }
  const rebound=b-begin,mass=second?.676:1
  hit(rebound+.022,1.12*mass,.08,.28)
  hit(rebound+.037,.58*mass,.046,.64)
  hit(rebound+.169,.341*mass,.032,.47)
  const lean=.41+.28*rand(),groove=.029+.014*rand(),start=tau*rand()
  let grain=0,body=0,air=0
  return {modes,target:.0142,emit(first,end){
    for(let i=first;i<end;i++){
      const t=i/rate+begin,u=sat((t-a)/span)
      const speed=4*u*(1-u)
      const d=u*u*(3-2*u),load=.35+.549/(1+84*(d-lean)**2)
      const turn=start+d*3.12/groove
      const n=rand()-.5
      air+=.284*(n-air)
      grain+=.076*(air-grain)
      body+=.019*(grain-body)
      const high=.052*(air-grain)+.066*grain
      const brush=.38+.21*Math.sin(turn)+.121*Math.sin(2*turn+.21)
      impulse[i]+=speed*(.56*high+load*(brush*.24*n+.098*(air-grain)))
      wave[i]+=speed*(.74*body+.251*grain+load*.071*air)
    }
  }}
}

function dial(q,rate,impulse,wave,rand){
  const modes=[[419,3,.134],[956,7,.224],[1641,16,.332],[2133,16,.311],
    [3717,34,.227],[5311,15,.094]]
  const hit=knock(impulse,rate,rand),start=q.at-q.mark
  for(const [a,b] of [[.54,.861],[1.11,1.462],[1.719,2.073]]){
    hit(a-start,.364,.014,.657)
    for(let j=1;j<=7;j++){
      const t=a+(b-a)*inverse((j-.39)/7)-start
      hit(t,.108+.047*rand(),.011,.457)
    }
    hit(b-start,.479+.19*rand(),.013,.89)
    hit(b-start+.013,.244,.017,.594)
  }
  // A small dashpot lets the hand overrun its last detent.
  hit(2.133-start,.116,.017,.71)
  hit(2.256-start,.067,.014,.63)
  return {modes,target:.0072,emit(){}}
}

function grille(q,rate,impulse,wave,rand){
  const modes=[[132,7,.2],[267,9,.256],[519,14,.32],[874,23,.298],
    [1374,31,.311],[2216,44,.158],[3591,19,.135]]
  const hit=knock(impulse,rate,rand),begin=q.at-q.mark
  hit(.004,.621,.024,.69)
  hit(.046,.318,.041,.476)
  // Fifteen unequal shares of travel. Every second upright has a
  // shoe, so the very same pits in the runner catch several shoes
  // at different instants. Pinned braces take up slack overhead.
  const scars=[-.477,-.151,.042,.214,.307,.428,.558].map(x=>x+.084*(rand()-.5))
  for(let j=0;j<15;j++){
    const x=-.5775+j*.077,d=.907*(1-j/15)
    const t=3.11-begin+1.67*inverse((j+.19)/15)
    hit(t,.113+.091*rand(),.011+.008*rand(),.54)
    if(j%2)continue
    for(const scar of scars){
      if(scar<=x||scar>=x+d)continue
      const time=3.11-begin+1.67*inverse((scar-x)/d)
      hit(time,.13+.181*rand(),.017,.61)
      hit(time+.009+.004*rand(),.091,.011,.486)
    }
  }
  hit(4.78-begin,.86,.036,.51)
  hit(4.822-begin,.51,.027,.61)
  hit(4.917-begin,.22,.031,.41)
  const worn=.13+.63*rand(),seize=.28+.38*rand(),pin=737+386*rand()
  let creak=0
  let grain=0,load=0,joint=0,wear=0
  return {modes,target:.0129,emit(first,end){
    for(let i=first;i<end;i++){
      const t=i/rate+begin,u=sat((t-3.11)/1.67)
      const speed=4*u*(1-u),d=u*u*(3-2*u)
      const force=.21+.71/(1+146*(d-worn)**2)+.52*d*d
      const n=rand()-.5
      grain+=.135*(n-grain)
      load+=.035*(grain-load)
      joint+=.014*(load-joint)
      const grab=1/(1+284*(d-seize)**2)
      wear+=.0023*(load-wear)
      creak+=tau*pin*(1-.092*grab+.09*grain+.79*wear)/rate
      impulse[i]+=speed*(.248*grain+.121*(n-grain))*force
      wave[i]+=speed*(.248*load+.241*joint+.036*n+
        .023*grab*grab*Math.sin(creak)*(.79+.48*Math.cos(creak)+19*wear))
    }
  }}
}

export function cageDrive(q,n,rate,impulse,wave,rand){
  const driver=q.kind==='drumBrake'?motor:q.kind==='guideWheel'?shoes:q.kind==='cageDial'?dial:grille
  return driver(q,rate,impulse,wave,rand)
}

// A landing reached before the office keeps its ironwork open as we
// walk on. The other route has the same cage, still shut on approach.
function liftAge(h,t){
  if(t==null||t<0)return -1
  if(h.before&&t<199)return 1000
  return t-h.cue.start
}

export function palierMix(h,f){
  const y=f.y
  const into=move(y,h.start-.93,h.start+.92)*move(y,h.end+.82,h.end-.96)
  const open=move(y,h.middle+1.092,h.middle-.996)
  const height=h.otherHeight+open*(h.height-h.otherHeight)
  const flight=h.sideStair?.018:0
  const finish=h.marble?.017:0
  return {into,space:.46+open*(.23+flight),
    tail:.126+finish+open*(.131+flight+.025*(h.height-h.base-6.57)),
    roof:height,bright:.841+.046*open+finish}
}

export function palierPanels(h,f,add){
  if(f.y<h.start-.53||f.y>h.middle+.71)return
  const time=liftAge(h,f.encounter)
  const high=f.z>h.base+2.116||f.z<h.base+.019
  for(const p of h.lifts){
    const open=high||p.secondary?0:gateMotion(time)
    // Reflections jump to the mirror on the back of the car once the
    // sliding gate has uncovered its sightline.
    add(p.x-.601+open,p.y-.067,1.202-open,0,high?.38:.527+.24*open)
    const base=p.z+(p.moving?carMotion(time,p.secondary):0)
    if(f.z>=base&&f.z<base+2.142)add(p.x-.537,p.y+1.445,1.074,0,.842)
  }
  const x=h.sign>0?h.left+.047:h.right-.047
  for(const u of [.261,.693])add(x,h.start+(h.middle-h.start)*u-1.044,0,2.088,.81)
}

export function cageLoss(h,f,s){
  if(s.kind!=='guideWheel')return 0
  const p=h.lifts[s.car],front=p.y-f.y
  if(front<=0)return .067
  const u=front/(s.y-f.y)
  const x=f.x+u*(s.x-f.x)-p.x,z=(f.z??1.55)+u*(s.z-(f.z??1.55))-p.z
  const gap=gateMotion(liftAge(h,f.encounter))
  return p.secondary||z>2.116?.107:.131*move(x,gap-.664,gap-.481)
}

export function cageField(h,air){
  const x=h.sign>0?h.left+.193:h.right-.193
  for(const u of [.261,.693])
    air(x,h.start+(h.middle-h.start)*u,h.window,.89,627,0)
  for(const p of h.lifts)air(p.x,p.y+.295,p.z+3.22,.671,249,.094)
}

export function palierStep(h,f,t,heel,side,{rush,ring,dry}){
  for(const q of h.stair){
    if(Math.abs(f.x-q.x)>1.14)continue
    for(const [i,s] of q.marks.entries()){
      // A 73 mm brass repair let into the upper face of the stone.
      // A scuff across the ribbing excites two short brass modes.
      const up=q.rise>0
      const d=f.progress-s-(up?.041:-.041)
      const reach=move(Math.abs(d),.182,.043)
      if(!reach)continue
      const at=t+(d<0?.067:.014),k=heel*reach
      const p=1+.059*Math.cos(s+.392*i)
      rush(at,2140*p,602,.916,.086*k,.003,.121,side,dry,1.307+.37*i)
      ring(at+.004,1351*p,1299*p,.013*k,.083,side,dry,.0012)
      ring(at+.006,743*p,724*p,.017*k,.105,side,dry,.002)
      return
    }
  }
}
