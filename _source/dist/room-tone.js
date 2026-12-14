// Pressure in the building moves on three different scales. A fan
// cycles, air takes a little time to reach each register and the grille
// colour changes as the microphone moves past it. Interpolate between
// seeded values so a still shot has no imposed musical beat.
const limit=x=>Math.min(1,Math.max(0,x))
function point(key,index){
  let x=key^Math.imul(index,0x9e3779b9)
  x=Math.imul(x^x>>>16,0x21f0aaad)
  x=Math.imul(x^x>>>15,0x735a2d97)
  return (x^x>>>15)/2147483648
}
function drift(key,time){
  const i=Math.floor(time),v=time-i
  return point(key,i)+(point(key,i+1)-point(key,i))*v*v*(3-2*v)
}

// Only one white buffer is allocated. Give each sustained path its
// own splice points and clock, with a slow irregular change of speed.
// The largest starting offset used elsewhere is four seconds.
export function continuousNoise(source,key){
  const start=.129+.108*point(key,167)
  const end=4.753+.241*point(key,92)
  source.loopStart=start
  source.loopEnd=end
  const p=source.playbackRate
  let next=-1
  const step=.307+.081*point(key,27)
  return t=>{
    if(!p||t<next)return
    next=t+step
    const rate=1.011+.054*drift(key,t*.407)+.018*drift(key^732,t*1.63)
    p.setTargetAtTime(rate,t,.18)
  }
}

export function makeRoomTone({seed,noise,filter,gain,pan,nudge,oscillator,air,master,ballast,uni}){
  // Keep the original three random choices per band. The two
  // characteristic times now describe a range of pressure changes.
  // The return directly overhead has a separate path. Sound from
  // the rest of the plenum has already travelled through the room,
  // losing more treble in carpet and upholstery than in hard tile.
  const plenum=filter('highshelf',452,.61,air)
  plenum.gain.value=-2
  const beds=[]
  const bed=(hz,q,vol,pos,dest=plenum)=>{
    const g=gain(vol,pan(pos,dest))
    const b=filter('bandpass',hz,q,g),n=noise(b)
    const key=seed^Math.imul(beds.length+1,198731)
    const move=continuousNoise(n,key)
    n.start(0,uni(0,4))
    const slow=uni(.04,.19),fast=uni(.03,.16)
    beds.push({hz,vol,g,b,key,move,slow,fast})
  }
  bed(98,1.19,.219,-.079)
  bed(181,1.62,.109,.16)
  bed(593,1.29,.0192,.073)
  bed(1480,1.63,.0063,-.17)
  bed(6400,1.26,.0047,0,master)

  // A shared mains drift for the bank. Loose laminations and the
  // particular mounting vary the upper partials from one fitting to
  // the next. The underlying supply stays present throughout the shot.
  const lamps=[]
  for(const [hz,vol] of [[60,.017],[120,.018],[120.7,.006],[240,.0054],[359.81,.0041],[600,.0017],[719.3,.0019],[1802,.00057]]){
    const g=gain(vol,pan(uni(-.215,.215),ballast))
    const source=oscillator('sine',hz,g),lag=uni(.12,.48)
    lamps.push({source,g,hz,vol,lag,key:seed^Math.imul(48239,lamps.length+39)})
  }
  let due=-1
  return function pressure(f,field,section,t,reset){
    if(!reset&&t<due)return
    due=t+.182
    const room=seed^Math.imul(f.id,28241)
    const draft=field?.draft||0
    const x=f.x||0,y=f.y||0
    const high=limit(((section?.roof??2.81)-2.81)/6.43)
    const refill=drift(seed^1934,t*.062)
    const wake=drift(room^341,(x*.71+y)*.237)
    const bright=section?.bright??field?.live??.5
    const absorb=limit(.73*(1-bright)+.44*(field?.absorb??.3))
    const scatter=.945-.273*absorb
    nudge(plenum.gain,-.54-3.71*absorb,.37,.036)
    const airspeed=(1+.156*refill+.119*wake+.057*draft)*scatter
    const scale=1-.134*high
    for(let i=0;i<beds.length;i++){
      const {key,hz,vol,move,slow,fast,b,g}=beds[i]
      move(t)
      // The top layer belongs to the recorder. Closing a door in
      // the room cannot change its tonal balance.
      if(i===4)continue
      const position=drift(room^key,(x*.28+y)*.173)
      const band=point(room^key,117)
      const tint=.178*band+.047*position+.071*drift(key,t*slow)
      const pressure=.161*band+.094*position+.203*drift(key^13874,t*fast)
      nudge(b.frequency,hz*(1+tint)*scale,.704,.73)
      nudge(g.gain,vol*(1+pressure)*airspeed,.63,vol*.004)
    }
    const mains=.78*drift(seed^3614,t*.19)+.17*drift(seed^491,t*1.46)
    const rattle=(field?.rough||0)*(field?.lamp||0)
    for(const {g,source,hz,vol,key,lag} of lamps){
      const mode=point(key^room,19)
      const edge=drift(key^room,(x+y*.52)*.381)
      const flex=drift(key,t*lag)
      const loose=rattle*(.28*edge+.37*mode)
      const partial=hz<=120?.11:hz<241?.61:1
      nudge(source.detune,mains+partial*(.53*flex+.32*mode),.31,.127)
      nudge(g.gain,vol*(1+.127*flex+partial*loose),.28,.012*vol)
    }
  }
}
