// The department is open above its display partitions. A low local
// return changes with the rugs and cartons independently of the roof.
const sat=x=>Math.max(0,Math.min(1,x))
const ramp=x=>{x=sat(x);return x*x*(3-2*x)}
const pull=t=>ramp((t-24.91)/2.95)
const depression=t=>{
  const rest=Math.max(0,t-1.18)
  return ramp(t/1.18)+.075*Math.sin(13.6*rest)*Math.exp(-3.59*rest)
}
function inside(rects,f){
  let reach=-10
  if(f)for(const [x,y,X,Y] of rects)
    reach=Math.max(reach,Math.min(f.x-x,X-f.x,f.y-y,Y-f.y))
  return reach
}
export function displayFloor(c,f,material){
  if(inside(c.rugs,f)>=0)return 'carpet'
  if(inside(c.floors,f)>=0)return material==='yellow'?'carpet':material==='tile'?'tile':'oak'
  return 'stone'
}
export function displayMix(c,f,material){
  const built=ramp((inside(c.floors,f)+.89)/1.46)
  const carpet=ramp((inside(c.rugs,f)+.86)/1.57)
  const back=ramp((f.y-c.back+.76)/1.52)*ramp((35.2-f.y)/1.54)
  let stock=0
  if(back)for(const rack of c.racks)stock+=rack.cartons.length
  const floor=material==='yellow'?.627:material==='tile'?.217:.42
  const soft=floor*built+.27*carpet+.71*back*sat(stock/114)
  return {space:.434-.171*soft,tail:.112-.053*soft,roof:5.28,bright:.88-.51*soft}
}
export function displayGlass(c,f,p){
  const x=c.rod.x-.221*c.sign
  if((x-f.x)*(x-p.x)>=0)return 0
  const u=(x-f.x)/(p.x-f.x)
  const y=Math.abs(f.y+u*(p.y-f.y)-c.win)
  const z=(f.z??1.55)*(1-u)+(p.z??1.3)*u
  if(y>1.42||z<.446||z>2.384)return 0
  const open=1.136*pull(f.encounter??-1)
  return .49+.37*ramp((y-open+.162)/.186)
}
export function displayReturns(c,f,add){
  const open=1.136*pull(f.encounter??-1)
  if(Math.abs(f.y-c.win)<6){
    add(c.rod.x-.221*c.sign,c.win-1.42,0,2.84,.85)
    for(const d of [-1,1])add(c.rod.x,c.win+d*open,0,d*(1.42-open),.28)
  }
  if(f.y>c.back-3.1)for(const rack of c.racks){
    const filled=sat(rack.cartons.length/17)
    const inner=rack.x-.486*rack.side
    add(inner,rack.y-.5*rack.pickup,0,rack.pickup,.77-.47*filled)
  }
}

export function displayCues(room){
  const c=room.custom,key=c.key
  const out=[]
  function cue(at,kind,p,span,variant,level,side=0){
    out.push({...p,id:room.id,at,kind,span,variant,level,side,mechanical:true,display:true})
  }
  // The repeated price card has the very same paper, fold and sleeve.
  // Only distance, cloth and the intervening pane can change its voice.
  cue(.94,'priceCard',c.card,2.08,key,.73)
  for(const d of [-1,1])cue(24.91,'drawnShade',c.rod,2.95,key^(d*1797041),.8,d)
  cue(28.68,'priceCard',c.copyCard,2.08,key,.73,1)
  cue(49.58,'mattress',c.mattress,2.08,key^0x49185,.9)
  return out
}
export function displayMotion(q,c,age){
  const t=Math.max(0,age-q.at)
  if(q.kind==='priceCard'){
    const p=q.side?c.copyCard:c.card
    const a=.46*Math.exp(-1.045*t)*Math.sin(6.43*t)
    const h=1.594-p.z,s=h*Math.sin(a)
    return {x:p.x+(q.side?c.sign*s:0),y:p.y-(q.side?0:s),z:p.z+h*(1-Math.cos(a))}
  }
  if(q.kind==='drawnShade')return {x:c.rod.x,y:c.rod.y+q.side*1.136*pull(age),z:c.rod.z}
  const p=c.mattress
  return {x:p.x,y:p.y,z:p.z-(.138+.034*Math.exp(-.042*.042*22-.24*.24*7.1))*depression(t)}
}

// Friction and impacts drive the same small banks of damped resonances
// as the doors and printer. The card repeats exactly down to its fibres.
export function displayDrive(q,n,rate,impulse,wave,rand){
  const sleeve=q.kind==='priceCard',ring=q.kind==='drawnShade'
  const modes=sleeve?
    [[403,3,.41],[971,5,.37],[1740,4,.61],[2411,5,.49],[3631,4,.37],[5233,4,.32]]:
    ring?
    [[269,5,.21],[673,16,.48],[1067,22,.55],[1831,24,.56],[2802,26,.42],[4117,21,.33]]:
    [[108,4,.34],[189,5,.42],[341,6,.47],[543,8,.46],[839,13,.32],[1379,12,.28]]
  const target=sleeve?.0105:ring?.012:.0117
  const loose=.9+.21*rand(),catchPitch=.96+.08*rand()
  let prev=0,grain=0,rumple=0,phase=0,drag=0,catchAt=.071+.037*rand()
  function emit(first,end){
    for(let i=first;i<end;i++){
      const u=i/n,t=i/rate,r=rand()-.5
      const contact=ramp(t/.009)*ramp((n-i)/(rate*.087))
      grain+=.17*(r-grain)
      rumple+=.032*(grain-rumple)
      const rasp=r-prev
      if(sleeve){
        const theta=6.43*t,decay=Math.exp(-1.045*t)
        const speed=Math.abs(Math.cos(theta)-.1625*Math.sin(theta))
        const flick=Math.exp(-Math.abs(Math.sin(theta))*(12+11*t))
        const flat=Math.max(0,1-speed*4.4)
        const body=.028+.019*speed+.067*flat
        const pinch=rand()<.0021*(.19+speed)*decay?.061+.18*rand():0
        impulse[i]=contact*decay*(body*r+pinch+.34*flick*(r+.15*rasp))
        wave[i]=contact*decay*(.33*grain+.11*rasp)*(.39+.61*speed)
      }else if(ring){
        const x=1.136*ramp(u),v=4*u*(1-u)
        let hit=0
        if(x>catchAt){
          // Each fold pulls the next ring along the steel rod.
          catchAt+=.109+.041*rand()
          hit=.59+.53*rand()
        }
        const brush=.8+.23*Math.sin(12*x)+.11*Math.sin(97*x)
        const load=contact*Math.sqrt(v)
        const sticks=rand()<.0019*v?.094*rand():0
        drag+=.008*(hit-drag)
        impulse[i]=load*(hit+sticks+.022*r*brush+.013*grain)
        wave[i]=load*(.317*grain+.071*rasp+drag*9*grain)*loose*brush
      }else{
        // Compression of the covered springs. Two late shifts in the
        // wooden slats ring through the ticking as the duvet settles.
        const depth=depression(t),v=Math.min(1,t/1.18)
        const strain=Math.abs(depth-.71)
        const friction=Math.exp(-Math.abs(depth-.49)*26)
        const bend=Math.exp(-strain*36)
        const spring=4*v*(1-v)+.32*Math.exp(-3.59*Math.max(0,t-1.18))*ramp((t-1.12)/.12)
        const support=Math.exp(-Math.abs(t-1.217)*63)+.39*Math.exp(-Math.abs(t-1.556)*67)
        const fibre=rand()<(.0038*spring+.024*support)?.64*rand():0
        const rub=.026*spring*(1+3.46*friction+3.52*bend)
        phase+=6.28318530718*(288+73*depth+132*friction+58*grain)*catchPitch/rate
        impulse[i]=contact*(rub*r+.192*grain*spring+fibre+.228*r*support)
        wave[i]=contact*((1.62*rumple+.41*grain+.132*rasp)*spring+.036*Math.sin(phase)*(friction+.83*bend))
      }
      prev=r
    }
  }
  return {modes,target,emit}
}
