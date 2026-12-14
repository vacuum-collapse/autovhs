// Service is timed by the four stops. Distances are measured in metres
// from the entrances, so the two buffet orientations share a performance.
const tau=Math.PI*2
const sat=x=>Math.max(0,Math.min(1,x))
const ease=x=>{x=sat(x);return x*x*(3-2*x)}
// The screen has six hinged leaves on either side. Its clearance,
// roller speed and acoustic reflections all follow the moving chord.
export const foldAngle=t=>1.469*ease((t-200.89)/4.83)
export const halfGap=t=>3.36*(1-Math.cos(foldAngle(t)))
export const carGap=t=>.939*(ease((t-100.72)/1.38)-ease((t-106.65)/1.2))

export function serviceCues(room){
  const c=room.custom,s=c.sign,key=room.profile?.seed??room.seed
  const queue=[]
  function cue(at,kind,p,level,span=0,side=0){
    const variant=key^Math.imul(queue.length+5,0x346d6e15)
    queue.push({...p,id:room.id,kind,variant,level,span,at,side,mechanical:true,service:true})
  }
  const lid={x:.65*s,y:13.61,z:1.1}
  cue(.83,'chafer',lid,.82)
  cue(.91,'coverHinge',lid,.7)
  cue(1.34,'steam',lid,.76)
  const lift={x:5.94*s,y:21.6,z:1.13}
  cue(100.06,'traction',lift,.8)
  cue(100.63,'arrival',lift,.73)
  cue(100.72,'liftSlide',lift,.93,1.38,1)
  cue(102.1,'liftLimit',lift,.72)
  const cart={x:7.11*s,y:21.6,z:.14}
  cue(102.22,'trolley',cart,.96,4.2,s)
  for(const [at,v] of [[103.6,.67],[106.4,.91]]){
    const p=serviceMotion(queue.find(q=>q.kind==='trolley'),c,at)
    cue(at,'caster',p,v)
    cue(at+.037,'saucers',{...p,z:.86},v)
  }
  cue(106.65,'liftSlide',lift,.82,1.2,-1)
  cue(107.85,'liftLimit',lift,.93)
  const rail={x:0,y:34.6,z:3.05}
  cue(200.51,'trackStart',rail,.87)
  for(const side of [-1,1]){
    cue(200.89,'concertina',rail,.79,4.83,side)
    cue(205.72+(side<0?.035:0),'trackLimit',{...rail,x:side*halfGap(205.72)},.71)
  }
  // The nearest settings speak separately. Several more distant rows
  // share a single, quieter impact to limit the number of ringing dishes.
  function dish(j,k,other){
    const at=300.63+.65*Math.abs(j-2)+.212*k+(other?.15:0)
    const p={x:s*(other?-1:1)*(2.59+3.57*k),y:38.4+2.10*j,z:.806+.474*k}
    const level=(k?.43:.71)*(other?.84:1)*(1-.071*Math.abs(j-2))
    cue(at,'dishRise',p,level)
    cue(at+1.18,'dishSeat',p,.78*level)
  }
  for(let row=0;row<8;row++)dish(row,0,false)
  for(const [row,tier,other] of [[2,0,true],[2,1,false],[2,2,true],[1,1,true],
    [3,0,true],[4,2,false],[5,1,true],[6,2,true],[7,2,false]])dish(row,tier,other)
  return queue.sort((a,b)=>a.at-b.at)
}

export function serviceMotion(q,c,age){
  const u=ease((age-q.at)/q.span)
  if(q.kind==='trolley')return {x:c.sign*(7.11-4.74*u),y:21.6,z:.14}
  if(q.kind==='concertina')return {x:q.side*halfGap(age),y:34.6,z:3.05}
  if(q.kind==='liftSlide')return {x:5.94*c.sign,y:21.6+carGap(age),z:1.13}
}

// Excite one of three resonant structures. Each source shares the
// pressure solver's bounded render slices with the other moving rooms.
export function serviceDrive(q,n,rate,impulse,wave,rand){
  const cart=q.kind==='trolley',panels=q.kind==='concertina'
  const modes=cart?
    [[74,3,.68],[131,4,.36],[284,5,.42],[467,7,.51],[1227,14,.21],[2271,18,.18]]:
    panels?
    [[132,5,.24],[263,6,.36],[497,4,.31],[834,8,.49],[1429,9,.35],[2571,10,.31]]:
    [[109,6,.37],[214,9,.51],[327,8,.63],[641,11,.42],[1386,17,.36],[2182,13,.29]]
  const target=cart?.013:panels?.011:.015
  const distance=cart?4.74:.939
  const pitch=cart?.6096:panels?.407:.166
  const offsets=cart?[.081,.102,.492,.514]:panels?[.19,.286]:[.031,.057]
  const last=offsets.map(v=>Math.floor(v/pitch))
  const bearing=.94+.12*rand()
  let phase=0,rotor=0,prev=0,flex=0,ratchet=0,rumble=0,body=0
  function emit(first,end){
    for(let i=first;i<end;i++){
      const u=i/n,angle=panels?1.469*ease(u):0
      const x=panels?3.36*(1-Math.cos(angle)):distance*ease(u)
      const velocity=4*u*(1-u)*(panels?1.24*Math.sin(angle):1)
      const r=rand()-.5
      flex+=.008*(r-flex)
      let joints=0
      for(let j=0;j<last.length;j++){
        const cell=Math.floor((x+offsets[j])/pitch)
        if(cell!==last[j]){
          last[j]=cell
          joints+=(.27+.71*rand())*(cart?.43:panels?.63:.9)
        }
      }
      // A rubber tread wobbles on one castor. A hanging panel puts
      // its weight on successive upper rollers as it folds away.
      const turn=tau*x/(cart?.331:panels?.118:.142)
      const sway=1+.09*Math.sin(turn)+.071*Math.sin(turn*1.94)
      const effort=Math.sqrt(velocity)*(sway+flex*2)
      const grit=rand()<velocity*(cart?.0042:.0012)?.31*rand():0
      ratchet+=.013*(joints-ratchet)
      if(cart){
        // The soft wheel pattern sets the load. A bent spindle pulses
        // once per turn, exciting the frame and four casters separately.
        const tread=.79+.61*Math.max(0,Math.sin(turn*1.012))**4
        rumble+=(r-rumble)*(.053+.087*velocity)
        body+=.027*(rumble-body)
        impulse[i]=effort*(joints+grit+.29*rumble+.037*r)*tread
        wave[i]=effort*(1.71*body+1.24*rumble+.031*r)*tread
      }else{
        const load=panels?.83+.39*Math.sin(x*5+.68)+.17*Math.sin(x*11):1
        const mesh=panels?.153*r+.052*(r-prev):.104*r+.026*(r-prev)
        impulse[i]=effort*(joints+grit+load*mesh)
        phase+=tau/rate*bearing*(panels?172:302)*(1+.36*velocity+flex*.31)
        rotor+=tau/rate*(panels?118.7:121.3)
        wave[i]=effort*((panels?.012:.035)*Math.sin(phase)+(.042+ratchet)*r+
          (panels?.033:.048)*Math.sin(rotor))
      }
      prev=r
    }
  }
  return {emit,modes,target}
}

export function serviceFoley(q,t,dest,{ring,rush}){
  const pitch=.948+.0033*(q.variant&31)
  // The stereo position only needs tracking until the last release.
  // Seventeen settings can ring during one take of the long banquet.
  let end=t
  const hit=(dt,hz,vol,span,drop=.985,pan=0,attack=.003)=>{
    end=Math.max(end,t+dt+attack+span)
    ring(t+dt,hz*pitch,hz*pitch*drop,vol,span,pan,dest,attack)
  }
  const wash=(dt,hz,to,vol,span,attack=.004,Q=1.1,pan=0)=>{
    end=Math.max(end,t+dt+attack+span)
    rush(t+dt,hz,to,Q,vol,attack,span,pan,dest)
  }
  switch(q.kind){
    case 'chafer':
      wash(0,2371,746,.157,.13,.002)
      hit(.004,573,.047,.237,.82)
      hit(.035,1357,.019,.29)
      wash(.042,926,370,.166,.154)
      break
    case 'coverHinge':
      wash(0,726,1342,.078,.561,.068,2.4)
      hit(.27,823,.007,.442,1.21,0,.047)
      wash(.48,1804,813,.09,.649,.113,2.7)
      wash(1.456,1440,390,.152,.142)
      hit(1.471,329,.031,.377,.88)
      break
    case 'steam':
      wash(0,3428,2316,.066,2.32,.37,.73)
      wash(.071,1487,1049,.082,2.77,.57,1.06)
      wash(.686,2187,1641,.041,1.89,.51,1.63)
      wash(1.262,4840,2771,.021,1.42,.321,1.29)
      break
    case 'traction':
      hit(0,83,.047,1.46,.67,0,.135)
      wash(0,314,117,.37,1.034,.137,.84)
      wash(.407,547,175,.224,.375,.047)
      hit(.469,151,.058,.419,.83)
      break
    case 'arrival':
      wash(0,1990,952,.103,.119,.001)
      hit(.002,816,.059,1.904,.997)
      hit(.012,829,.018,1.342,.996)
      hit(.005,1884,.018,1.171)
      hit(.007,3271,.006,.743)
      break
    case 'liftLimit':
      wash(0,821,207,.219,.208,.007)
      hit(.006,156,.061,.356,.71)
      hit(.014,617,.022,.39)
      wash(.061,1621,470,.113,.132)
      break
    case 'caster':
      wash(0,793,241,.227,.232,.006)
      hit(.014,187,.058,.258,.67)
      wash(.051,418,174,.138,.164,.008)
      break
    case 'saucers':
      for(const dt of [0,.061,.147,.219]){
        const v=1-3.1*dt
        hit(dt,1292+391*dt,.027*v,.469,.992)
        hit(dt+.005,2377+647*dt,.016*v,.348,.997)
        wash(dt,3350,1873,.113*v,.083,.002,2.17)
      }
      break
    case 'trackStart':
      wash(0,2479,608,.111,.14)
      hit(.008,371,.044,.27,.87)
      wash(.134,627,237,.18,.46,.026)
      hit(.181,117,.036,.61,.981,0,.039)
      break
    case 'trackLimit':
      wash(0,361,131,.254,.293,.01)
      hit(.011,136,.043,.346,.82)
      wash(.091,1194,496,.092,.159,.005)
      break
    case 'dishRise':
    case 'dishSeat':{
      // Silver against a porcelain lip, with a second smaller click
      // on those hinges that have enough free travel to bounce back.
      const rise=q.kind==='dishRise',key=q.variant
      const grip=(key>>>6&255)/255,slack=(key>>>17&255)/255
      const dt=.009+.039*slack
      const weight=(rise?1:.87)*(.67+.33*grip)
      const hz=rise?1273:864
      wash(0,3671,1164,.152*weight,.14,.001,1.08)
      // Some bell-shaped lids keep ringing after the first catch.
      if(grip<.59||q.level>.61){
        hit(.001,2194,.013*weight,.48+.17*slack,.998)
        hit(.004,3507,.006*weight,.36,.995)
      }
      wash(.003,hz+171*grip,491,.206*weight,.206,.003,1.4)
      hit(.004,hz,.009*weight,.21+.16*slack,.997)
      hit(.005,2593,.011*weight,.193+.18*grip,.994)
      if(slack>.31){
        wash(dt,2414,684,.117*weight,.121,.002,1.61)
        hit(dt+.002,613,.011*weight,.25,.961)
      }
      break
    }
  }
  return end+.05
}
