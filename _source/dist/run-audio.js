import {dryImpact} from './footsteps.js'
const unit=x=>Math.max(0,Math.min(1,x))
function ramp(x,a,b){
  const u=unit((x-a)/(b-a))
  return u*u*(3-2*u)
}
const tau=2*Math.PI
function draws(seed){
  let x=seed^0x78a9e3
  return ()=>{
    x=Math.imul(x,1664525)+1013904223|0
    return (x>>>0)/4294967296
  }
}

// The first two fingers land unevenly, then the heel of the palm can
// take the weight. The contact stays on the wall as the sleeve passes
// the microphone. Bending modes have [Hz, 1/e seconds, strength].
const surfaces={
  wall:[[74,.051,.081],[147,.033,.053],[304,.018,.029],[632,.013,.012]],
  concrete:[[127,.009,.023],[351,.008,.024],[836,.003,.022],[1544,.003,.013]],
  rail:[[252,.026,.049],[553,.037,.031],[1136,.039,.011],[1984,.022,.006]],
  wood:[[146,.034,.064],[239,.031,.055],[426,.019,.027],[989,.013,.013]]
}
export function palmPrint(out,key,material,force){
  const r=draws(key),{mode,brush}=dryImpact
  const hard=material==='concrete',rail=material==='rail'
  const pitch=.867+.27*r(),shove=.67+.57*r()
  const seat=.021+.021*r(),scrub=.114+.086*r()
  const slip=.54+.46*r(),reach=.783+.401*r()
  const grain=hard?1.27:rail?.58:material==='wood'?.77:.97
  for(let i=0;i<3;i++){
    const at=.001+i*(.003+.004*r())
    brush(out,at,.0012,.0043,723,2943,.019+.037*r(),(key^Math.imul(i+1,275161))|1)
  }
  brush(out,.009,.0094,.024,124,1378,.109,key^38562)
  brush(out,seat-.009,.011,.029,47,322,.312*shove,key^76153)
  brush(out,seat,.0027,.011,350,2102,.107*shove,key^87311)
  mode(out,seat,112*reach,.019,.051*shove)
  mode(out,seat+.017,78*reach,.024,-.042)
  for(const [hz,decay,gain] of surfaces[material]??surfaces.wall){
    const freq=hz*pitch
    mode(out,.004,freq,decay,.31*gain)
    mode(out,seat,freq,decay,shove*gain)
    if(rail)mode(out,seat+.007,freq*1.013,decay,-.63*gain)
  }
  // The hand checks its slide, then lets go. Dry concrete sands the
  // cuff in a broad band. A palm on a rail can slip off very quickly.
  const length=(rail?.47:1)*(.64+.54*r())
  brush(out,seat+.007,.042,.063*length,142,1078,.145*grain,key^81893)
  brush(out,scrub*.55,.046,.039*length,573,2850,.127*grain*slip,key^348570)
  for(let i=0;i<6;i++){
    const at=seat+.043+length*(.037*r()+scrub*i/6)
    brush(out,at,.007,.018,138,1675,(.025+.092*r())*grain*slip,(key^Math.imul(i+1,7731151))|1)
  }
  let peak=0
  for(let i=0;i<out.length;i++)peak=Math.max(peak,Math.abs(out[i]))
  const scale=(.166+.131*unit(force))*(.738+.348*r())/(peak+.047)
  for(let i=0;i<out.length;i++)out[i]*=scale*Math.min(1,(out.length-1-i)/173)
}

// A short hitch at the start of an out-breath. Mostly turbulent air,
// with just a few cycles of partial voicing when the throat catches.
// The mouth closes through the release. Interpolate the resonance at
// each block boundary and leave a quiet aperiodic tail.
export function* catchBreath(out,key,voice,late){
  const r=draws(key),rate=dryImpact.hz
  const span=out.length/rate
  const g=draws(voice),larynx=98+44*g(),throat=.897+.184*g()
  const base=larynx*(late?.923:1.034)*(.926+.13*r())
  const onset=(late?.045:.018)+.012*r(),release=(late?.491:.349)+.08*r()
  let phase=0,jitter=0,air=0,previous=0,fold=0
  for(let i=0;i<out.length;i++){
    const t=i/rate,u=t/span,n=r()-.5
    air+=.026*(n-air)
    const rasp=late?1-.69*ramp(u,.287,.46)*(1-ramp(u,.481,.597)):1
    const breath=ramp(t,0,late?.031:.024)*(1-ramp(u,late?.24:.163,.984))*rasp
    const voiced=ramp(t,onset,onset+.029)*(1-ramp(u,.217,release))+
      (late?.87*ramp(u,.417,.541)*(1-ramp(u,.557,.738)):0)
    if(phase>=1){
      phase--
      jitter=(r()-.5)*.219
      fold=.26+.77*r()
    }
    const p=phase<.431?phase/.431:1-(phase-.431)/.297
    const flow=p<0?0:p*p*(3-2*p)
    const pitch=late?1.27-.42*u:.95+.312*ramp(t,0,.079)-.178*u
    phase+=base*(pitch+jitter+.53*air)/rate
    out[i]=breath*((.261+.341*air)*n+.42*air+voiced*fold*(flow-previous)*6.73)
    previous=flow
    if((i&255)===255)yield
  }
  const filters=[[late?776:593,425,126,.81],[late?1402:1236,1116,223,.41],[2476,2371,317,.193],[3718,3402,469,.078]]
  const src=out.slice()
  for(let i=0;i<out.length;i++)out[i]*=.132
  for(const [first,last,width,strength] of filters){
    const radius=Math.exp(-Math.PI*width/rate)
    const gain=(1-radius)*strength
    let past=0,older=0
    let a=2*radius*Math.cos(tau*first*throat/rate)
    for(let i=0;i<out.length;){
      const j=Math.min(i+96,out.length)
      const hz=first+(last-first)*ramp(j/out.length,.073,.82)
      const end=2*radius*Math.cos(tau*hz*throat/rate)
      const da=(end-a)/(j-i)
      for(;i<j;i++){
        const w=a*past-radius*radius*older+src[i]
        out[i]+=gain*(w-older)
        a+=da;older=past;past=w
      }
      if(!(j%576))yield
    }
    yield
  }
  let peak=0
  for(let i=0;i<out.length;i++){
    peak=Math.max(peak,Math.abs(out[i]))
    if((i&1023)===1023)yield
  }
  const level=(late?.101:.091)/Math.max(.001,peak)
  for(let i=0;i<out.length;i++){
    out[i]*=level
    if((i&1023)===1023)yield
  }
}

// The operator can be standing still and yet be quite out of breath.
// Neck angle changes the colour. Once the stride breaks, a short draw
// often precedes a longer release. A separate seed leaves footfalls,
// other recordings and score choices in their existing order.
export function walkingBreath(seed,f,strain,interval){
  const key=seed^Math.imul(f?.id||0,52711)^Math.imul(Math.round(interval*4096),137107)
  const r=draws(key)
  const run=unit(f?.run||0),stop=1-ramp(Math.abs(f?.speed||0),.09,1.31)
  const tired=ramp(strain,.32,1),recovery=tired*(1-run)
  const chin=unit(.34-.77*(f?.pitch||0)+.29*(f?.duck||0))
  const steady=stop*(1-.64*tired)
  const sniff=r()<.105+.163*steady
  const soft=r()<.126+.24*recovery
  const parted=unit(.13+.36*r()+.47*run+.21*recovery-.196*chin)
  const air=unit(.26+.44*r()+.29*run)
  const jaw=.81+.22*parted+.13*r()
  const hold=.29*steady+.21*recovery
  return {
    level:(.648+.31*air-.096*tired)*(1-hold),
    pitch:.84+.16*r()+.082*parted-.106*chin,
    inLevel:(sniff?.92:.45+.37*r())*(1-.33*recovery),
    draw:sniff?.576+.144*r():.779+.33*r()-.15*recovery,
    release:sniff?-.096:.159*r()-.094+.04*steady,
    out:soft?.744+.23*r():.898+.189*r()+.248*recovery,
    lip:.191+.36*parted+.14*r(),chest:.36+.372*air,
    mouth:jaw,opening:.624+.496*parted,
    shape:{
      draw:sniff?.186:.28+.25*r(),
      release:.169+.21*r()+.061*recovery,
      leak:soft?.304:.564+.381*parted,
      pause:r()<.311?.237:.638+.21*r(),
      drift:.84+.356*r(),shoulder:.37+.47*r(),
      tail:.38+.36*r()+.21*recovery,
      constriction:.61+.52*r(),throat:119+33*air+54*r()
    }
  }
}
// When walking quickly the fabric sometimes drags on the strap and
// sometimes only the stitched edge catches. The camera moves most on
// the side that is checked by the hand during a change of heading.
export function sleeveBrush(key,f,side){
  const r=draws(key^0x21c73df)
  const lean=unit(.5+side*(1.79*(f.roll||0)+.204*(f.turn||0)))
  const pull=unit(Math.abs(f.turn||0)*.71+.36*Math.abs(f.tilt||0))
  const catchSeam=r()<.17+.28*lean+.14*pull
  const touch=unit(.14+.72*r()+.16*lean+.08*pull)
  const force=.22+.58*touch*touch
  return {
    low:force,high:force*(catchSeam?1.26:.39),
    delay:.003+.047*r()+.024*(1-lean),
    skew:.803+.468*r(),span:.65+.54*r(),
    rub:.013+.04*r(),edge:catchSeam?.006+.012*r():.024+.016*r()
  }
}
export function runningBreath(seed,age,v){
  const k=seed^Math.imul(Math.floor(age*5),1627893),r=draws(k)
  const fatigue=ramp(age,5.1,42),pace=.5+.5*Math.sin(age*.671+.032*seed)
  const heft=v*(.48+.38*pace+.14*r())
  const catchUp=r()<.17
  const jaw=.56*fatigue+.44*(.5+.5*Math.sin(age*.34+(seed&31)))
  return {key:k,level:1-v*.337+heft*(.186*fatigue+.438*r()-.272),
    pitch:1+heft*(.318*r()-.227-.132*fatigue),
    draw:1+heft*(catchUp?-.41:.46*r()-.133),release:heft*(catchUp?-.11:.143*r()-.059),
    out:1+heft*(.53*r()-.162+.12*fatigue),
    inLevel:1-v*(.138+.366*r()+(catchUp?.24:0)),
    opening:1-v*(.17+.28*jaw),mouth:1+heft*(jaw-.31),
    lip:1-v*(.76-.63*r()),chest:1-v*(.17+.43*r())}
}
export function makeRunner({seed,A,init,pan,transient,near,body,rush,route}){
  let stamp=-1,take
  const rate=dryImpact.hz
  function pressure(frame,t){
    const dt=frame.pushTime??-1
    if(dt<0||dt>.27||!Number.isFinite(frame.pushX+frame.pushY+frame.pushZ))return
    const at=frame.t-dt
    if(Math.abs(at-stamp)<.039)return
    stamp=at
    const key=seed^Math.imul(frame.id,7118131)^Math.imul(Math.round(72*at),711319)
    const r=draws(key),side=frame.pushSide||1
    const force=unit(.224*Math.abs(frame.speed??1)+.172*(frame.run??0)-.119)
    const clip=A.createBuffer(1,.48*rate,rate)
    palmPrint(clip.getChannelData(0),key,frame.pushMaterial,force)
    // The short lead inside the print absorbs one frame of latency.
    // After a late join, play only the falling scrape.
    const offset=Math.max(0,dt-.024)
    route({id:frame.id,kind:'hand',mechanical:true,level:.812,clip,span:.412,offset,
      x:frame.pushX,y:frame.pushY,z:frame.pushZ,mount:.14},t+.006)
    if(dt<.092){
      const stretch=.026+.039*r()
      rush(t+.011,1147,352,1.04,.057+.047*force,stretch,.269,side*.112,body,4*r())
      rush(t+.033,359,176,.87,.101+.051*force,.012,.181,side*.074,body,4*r())
    }
  }
  // Prepare the throat sound in small pieces during the approach.
  // Both attempts belong to this particular minute of the tape.
  function prepare(f){
    if(!(f.panicAge>=0)){
      take=undefined
      return
    }
    const age=f.panicAge
    const key=seed^Math.imul(Math.round((f.t-age)*72+1e-7),169157)
    const jumped=take?.key!==key||age-take.age>.226
    if(take?.key!==key)take={key,events:[
      {at:3.1+(key&63)*.051,span:.283},
      {at:31.6+((key>>>8)&127)*.103,span:.338,late:true}]}
    take.age=age
    for(const q of take.events){
      if(q.spent)continue
      if(age>=q.at+3.46||jumped&&age>=q.at){q.spent=true;q.clip=q.tick=null;continue}
      if(q.ready||age<q.at-6)continue
      const end=performance.now()+.49
      if(!q.tick){
        q.clip=A.createBuffer(1,Math.floor(rate*q.span),rate)
        q.tick=catchBreath(q.clip.getChannelData(0),key^(q.late?613:173281),seed,q.late)
      }
      do{
        if(q.tick.next().done){q.ready=true;q.tick=null;return}
      }while(performance.now()<end)
      return
    }
  }
  function effort(f,t,interval){
    if(!take||!(f?.panicAge>=0&&f.panic>0))return
    const age=f.panicAge,level=unit(f.panic)
    const pattern=runningBreath(take.key,age,level)
    const q=take.events.find(p=>p.ready&&!p.spent&&age>=p.at&&age<p.at+3.46)
    if(level>.59&&q){
      const start=t+interval*pattern.release+.012
      const g=transient(pan(-.073,near),start+q.span+.019),voice=init(A.createBufferSource(),g)
      g.gain.value=.89*level
      voice.buffer=q.clip
      voice.start(start);voice.stop(start+q.span+.012)
      q.spent=true;q.clip=null
      pattern.level*=.81
    }
    return pattern
  }
  return {pressure,prepare,effort}
}
