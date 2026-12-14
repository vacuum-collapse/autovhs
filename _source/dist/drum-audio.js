import {continuousNoise} from './room-tone.js'

// Match the signed angle in drumVS, including scans into the middle of
// the turn. Use the same constants to avoid drift on very long tapes.
const tau=2*Math.PI,forward=5.277876/tau,backward=2.513274/tau
const clamp=x=>Math.min(1,Math.max(0,x))
const ramp=x=>{x=clamp(x);return x*x*(3-2*x)}
const slope=x=>6*x*(1-x)
export function washerClock(seconds,encounter){
  if(encounter>1500)return {turns:0,speed:0,sag:1,slide:0,pilot:0}
  const age=Math.max(0,encounter)
  const coast=clamp((age-1.5)/.9),reverse=clamp((age-4.3)/.8)
  const turn=Math.min(age,1.5)+.9*coast*(1-.5*coast)
  const turns=forward*(seconds-age+turn)-backward*ramp(reverse)
  const speed=1-coast-slope(reverse)*backward/(forward*.8)
  const a=clamp((age-.55)/1.83),b=clamp((age-4.3)/.62),c=clamp((age-5)/.73)
  const sag=ramp(a)-.51*ramp(b)+.51*ramp(c)
  const slide=slope(a)/1.83-.51*slope(b)/.62+.51*slope(c)/.73
  const pilot=1-ramp((age-2.35)/.13)+ramp((age-4.27)/.08)-ramp((age-5.1)/.09)
  return {turns,speed,sag,slide,pilot}
}
function toss(seed){
  let x=Math.imul(seed^seed>>>16,0x21f0aaad)
  x=Math.imul(x^x>>>15,0x735a2d97)
  return ((x^x>>>15)>>>0)/4294967296
}

// On the lower shoulder a wet fold can go past quietly, slide along
// the seal or fall against the dished door. The lifters are separated
// by 120 degrees. A pocket trails one slightly and precedes another.
export function washerContacts(from,to,mark,seed,emit){
  to=Math.min(to,mark+5.1)
  if(to<=from)return
  if(from<mark+2.4&&to>mark+4.3){
    washerContacts(from,mark+2.4,mark,seed,emit)
    washerContacts(mark+4.3,to,mark,seed,emit)
    return
  }
  const start=washerClock(from,from-mark),end=washerClock(to,to-mark)
  const sense=Math.sign(end.turns-start.turns)
  if(!sense)return
  const low=Math.min(start.turns,end.turns),high=Math.max(start.turns,end.turns)
  const lo=Math.floor(3*(low-.25)),hi=Math.ceil(3*(high-.25))
  for(let n=sense>0?lo:hi;n>=lo&&n<=hi;n+=sense){
    const pocket=((n%3)+3)%3
    const key=seed^Math.imul(n+1,15823)^(sense<0?89321:0)
    const phase=n/3+.25+(pocket===1?.031:pocket===2?-.032:0)+.032*(toss(key)-.5)
    if(sense*(phase-start.turns)<=0||sense*(phase-end.turns)>0)continue
    let a=from,b=to
    for(let i=0;i<22&&b-a>.000009;i++){
      const m=.5*(a+b)
      if(sense*(washerClock(m,m-mark).turns-phase)>0)b=m
      else a=m
    }
    const at=.5*(a+b),state=washerClock(at,at-mark)
    const speed=Math.abs(state.speed),release=toss(key^0x31c8)
    const prior=seed^Math.imul(n+1-sense,15823)^(sense<0?89321:0)
    if(speed<.14||release<.37+.143*toss(prior^0x31c8)+(pocket===0?.08:0))continue
    const weight=.71*release+.29*toss(key^0x19451)
    const wet=clamp(.17+.85*toss(key^0x9216)+.17*pocket-.18*state.sag)
    const level=(pocket===0?.83:pocket===1?1.12:.94)*
      (.32+.68*speed)*(.29+.81*ramp((weight-.27)*1.59))*(1-.34*state.sag)
    emit({at,key,level,wet,pocket,speed,sense})
  }
}

const rate=16000
// One mono pressure trace for the contact. Several parts of the folded
// cloth land separately. The freely vibrating outer skin has the same
// 227 and 449 Hz modes as the original cabinet and the catch.
export function wetFold(data,hit){
  const {key,wet,speed,level}=hit
  let k=key|0
  const rand=()=>((k=Math.imul(k,1664525)+1013904223|0)>>>0)/4294967296
  const skin=.98+.04*rand()
  function mode(t,hz,life,attack,force){
    const from=Math.round(rate*t),end=Math.min(data.length,from+Math.ceil(rate*life*7.9))
    const omega=hz*tau/rate,c=2*Math.cos(omega)
    let y=Math.sin(omega),z=0,a=1,b=1
    const r=Math.exp(-1/(rate*life)),s=Math.exp(-1/(rate*attack))
    for(let j=from;j<end;j++){
      data[j]+=force*(a-b)*z
      const next=y*c-z;z=y;y=next
      a*=r;b*=s
    }
  }
  const pitch=.87+.21*rand()+.093*speed
  const push=level*(.78+.22*wet)
  const split=.007+.018*rand(),release=split+.011+.027*rand()
  mode(.001,84*pitch,.044,.005,.097*push)
  mode(split,63*pitch,.046,.006,.066*push)
  mode(release,112*skin,.032,.006,.044*push)
  mode(.003,227*skin,.034,.0017,.032*push)
  mode(split+.004,449*skin,.042,.002,.019*push)
  mode(.005,813*skin,.021,.0007,.008*push*wet)
  // At the seal a few pockets of water escape around the compressed
  // fold. Later droplets are smaller and arrive farther apart.
  const spray=push*clamp((wet-.493)*2.1)*speed
  if(spray>.11){
    let elapsed=split*.416
    for(let i=0;i<5;i++){
      const radius=.49+.47*rand()
      const at=Math.round(rate*elapsed)
      const span=Math.round(rate*(.005+.012*radius))
      const weight=.082*spray*radius*(1-.14*i)
      for(let j=1;j<span;j++){
        const u=j/span,t=j/rate
        const rise=1+.09*u
        const phase=tau*t*1243*rise/radius
        data[at+j]+=weight*ramp(u*8)*(1-u)**3*(Math.sin(phase)+.6*rand()-.3)
      }
      elapsed+=.002+.003*(1+i)*rand()
    }
  }
  // Air squeezed out of the cloth, followed by water brushing across
  // the rubber boot. Both ends of the trace settle at zero.
  let edge=0,body=0,low=0,last=0
  const tail=.098+.107*wet
  for(let i=0;i<rate*tail;i++){
    const t=i/rate,n=rand()-.5
    edge+=.721*(n-edge);body+=.104*(n-body);low+=.023*(n-low)
    const lay=ramp(t/.009)*ramp(1-t/.074)
    const brush=ramp((t-split)/.036)*ramp((tail-t)/(.91*tail))
    const pop=Math.max(0,1-Math.abs(t-.004)*238)
    data[i]+=push*((body-low)*.417*lay+(.093*brush+.176*pop)*wet*(edge-last))
    last=body
  }
}

// Five sustained sources only while machine 17 is present and driven.
export function laundryDrive({A,init,gain,filter,pan,transient,noise,oscillator,
  position,nudge,smooth,dry,routeFoley,effects,seed}){
  let w
  const {ring,rush,uni}=effects
  function mount(frame,t){
    const [x,y]=frame.drum,key=seed^Math.imul(frame.id,13217)
    const point=(x,y,z,level)=>{
      const ear=pan(0,dry),range=gain(0,ear),tone=filter('lowpass',2200,.65,range)
      return {id:frame.id,x,y,z,level,ear,range,tone}
    }
    const bed=point(x,y-.074,.823,1.04)
    const boot=point(x,y-.094,.617,1.11)
    const control=point(x+.5656,y-.087,1.5034,.93)
    const motor=gain(0,bed.tone),brake=gain(.57,bed.tone)
    const belt=filter('bandpass',380,1.35,gain(.153,motor))
    const whirr=noise(belt),cloth=gain(0,bed.tone)
    const sleeve=filter('bandpass',591,.71,cloth),swash=noise(sleeve)
    whirr.start(t,3.8*toss(key));swash.start(t,3.8*toss(key^73191))
    const rotor=gain(.014,motor),coil=gain(0,bed.tone)
    const shaft=oscillator('sine',58.3,rotor)
    const winding=oscillator('sine',119.7,coil)
    const seam=oscillator('sine',352,gain(.0049,motor))
    const last=frame.encounter<0?-1:frame.encounter-.085
    return {...bed,key,boot,control,motor,brake,rotor,shaft,coil,seam,belt,cloth,sleeve,
      slip:1,slack:1,load:1,last,cycle:0,next:t+.254,to:frame.t,
      spin:continuousNoise(whirr,key),suds:continuousNoise(swash,key^574291),
      sources:[whirr,winding,seam,shaft,swash]}
  }
  function drive(f,t,state){
    const {turns,sag,slide,pilot}=state
    const theta=turns*tau,v=Math.abs(state.speed)
    const eccentric=Math.cos(theta-.644)
    const pad=.29*Math.sin(theta*.31)
    const pressure=.5+.176*Math.cos(theta*3-1.58+pad)+.181*Math.cos(theta*2+.48)+
      .143*Math.cos(theta-.44+.241*Math.sin(theta*.72))
    const shift=.73+.27*pressure
    nudge(w.motor.gain,Math.sqrt(v),.026,.00027)
    nudge(w.coil.gain,.0142*pilot*(.67+.33*v),.016,.00014)
    nudge(w.shaft.frequency,18+40.3*v*w.slip,.033,.036)
    nudge(w.rotor.gain,.0114*w.load*(1+.377*eccentric),.026,.00014)
    nudge(w.seam.frequency,101+251*v*w.slip,.037,.13)
    nudge(w.belt.frequency,140+228*v*w.slack*(.92+.19*shift),.043,.67)
    const drag=v*(.58+.42*pressure)*(.79-.276*sag+.166*eccentric)
    nudge(w.cloth.gain,.049*drag+.033*Math.abs(slide),.049,.00091)
    nudge(w.sleeve.frequency,279+451*shift*w.load-122*sag,.052,5)
    w.spin(t);w.suds(t)
    position(w,f)
    position(w.boot,f)
  }
  function fold(t,hit){
    const clip=A.createBuffer(1,Math.ceil(rate*.413),rate)
    wetFold(clip.getChannelData(0),hit)
    const g=transient(w.boot.tone,t+.438)
    g.gain.value=1
    const src=init(A.createBufferSource(),g)
    src.buffer=clip
    src.start(t);src.stop(t+.421)
  }
  function relay(f,t,age){
    position(w.control,f)
    const k=age>4.5?.71:age>4?.86:1
    const offset=3.8*toss(w.key^Math.round(age*149))
    const dest=w.control.tone
    rush(t,2170,1110,1.04,.061*k,.0016,.079,0,dest,offset)
    ring(t+.002,617,541,.016*k,.082,0,dest,.001)
    ring(t+.013,293,257,.008*k,.126,0,dest,.002)
  }
  function torque(){
    // The three draws that formerly scheduled a generic knock now
    // change the load on the drive. The score keeps its own sequence.
    w.slip=uni(.979,1.009)
    w.slack=uni(.93,1.084)
    w.load=uni(.81,1.19)
  }
  return function laundryTone(frame,t,resume){
    const age=frame.encounter,active=frame.drum&&age<5.94
    if(w&&(!active||frame.id!==w.id)){
      smooth(w.range.gain,0,.075)
      for(const src of w.sources)src.stop(t+.54)
      w=null
    }
    if(!active)return
    if(!w)w=mount(frame,t)
    drive(frame,t,washerClock(frame.t,age))
    const from=resume?frame.t:Math.max(frame.t-.093,w.to)
    w.to=frame.t+.077
    const mark=age<0?Infinity:frame.t-age
    washerContacts(from,w.to,mark,w.key,h=>fold(t+Math.max(.006,h.at-frame.t),h))
    for(const at of [2.39,4.31,5.134]){
      const then=mark+at
      if(then>from&&then<=w.to)relay(frame,t+Math.max(.006,then-frame.t),at)
    }
    if(age<0&&t>=w.next){
      torque()
      w.next=t+[.31,.88,1/.84][w.cycle++%3]
    }
    if(age>=0){
      const cue=(at,name)=>{
        if(w.last<at&&age>=at&&age-at<.16){
          if(name)routeFoley(name,t+.006,w.brake,effects)
          else torque()
        }
      }
      cue(.39);cue(.7);cue(1.59)
      cue(2.21,'beltSlip')
      cue(4.3,'beltSlip');cue(5.05,'catch')
    }
    w.last=age
  }
}
