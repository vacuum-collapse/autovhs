import {continuousNoise} from './room-tone.js'
// The original camcorder microphones remain upstream. Only transfers
// through another machine see this section, immediately before the limiter.
// Keep the two stereo fields coherent as the linear track approaches mono.
const tau=2*Math.PI
const clamp=x=>Math.min(1,Math.max(0,x))
export function tapeProfile(mode,amount=1){
  const n=Number(amount)
  const d=(mode==='potato'?1:mode==='copy'?.34:0)*(Number.isFinite(n)?clamp(n):1)
  return {d,width:1-.918*d**1.05,high:18+43*d,low:17000*.192**d,
    roll:16900*.281**d,shelf:-3.71*d,head:1.24*d,focus:.68*d,
    hiss:.0121*d**1.31,hum:.00077*d**1.56,flutter:d**1.23}
}

// Modulating delay by A*sin(2*pi*f*t) changes the instantaneous
// playback speed by 2*pi*f*A. Specify the components in speed fraction
// at the roller, capstan and drum, not in arbitrary milliseconds.
const speeds=[[.723,.00231],[7.864,.00103],[29.97,.00034]]
function head(A,input,output,hiss,seed){
  const voices=[]
  const gain=(v,dest)=>{
    const g=A.createGain()
    g.gain.value=v
    if(dest)g.connect(dest)
    return g
  }
  const eq=(type,hz,q,dest)=>{
    const n=A.createBiquadFilter()
    n.type=type;n.frequency.value=Math.min(A.sampleRate*.46,hz);n.Q.value=q;n.connect(dest)
    return n
  }
  const tone=(f,dest)=>{
    const n=A.createOscillator()
    n.type='sine';n.frequency.value=f;n.connect(dest)
    voices.push(n)
    return n
  }
  const volume=gain(0,output)
  const roll=eq('lowpass',10900,-3.01,volume)
  const low=eq('lowpass',12300,-3.01,roll)
  const shelf=eq('highshelf',1720,.71,low)
  const presence=eq('peaking',1027,.84,shelf)
  const bass=eq('peaking',159,.812,presence)
  const high=eq('highpass',73,-3.01,bass)
  const line=gain(1)
  const wide=gain(1,line),mono=gain(0,line)
  mono.channelCount=1
  mono.channelCountMode='explicit'
  mono.channelInterpretation='speakers'
  const gate=gain(1)
  input.connect(gate);gate.connect(wide);gate.connect(mono)

  // A soft symmetric knee on the recorded programme comes before
  // replay equalisation. No oversampling delay in the parallel branch.
  const plain=gain(1,high)
  line.connect(plain)
  let pressed
  if(A.createWaveShaper){
    const shaper=A.createWaveShaper(),curve=new Float32Array(4097)
    for(let i=0;i<curve.length;i++)curve[i]=Math.tanh(2.42*(i/2048-1))/2.42
    shaper.curve=curve
    pressed=gain(0,high)
    shaper.connect(pressed);line.connect(shaper)
  }
  let rest=.000021
  const flutter=speeds.map(([hz,speed])=>{
    const depth=speed/(tau*hz)
    const v=gain(0,input.delayTime)
    tone(hz,v)
    rest+=depth
    return {v,depth}
  })
  // Granular tape noise and faint NTSC supply leakage are on the
  // replay side. Borrow the existing white noise without drawing a
  // single extra value from the seeded acoustic scene.
  const dirt=gain(0,volume),mains=gain(0,volume)
  const dust=A.createBufferSource()
  dust.buffer=hiss;dust.loop=true
  const move=continuousNoise(dust,seed^179131)
  dust.connect(eq('highpass',741,-3.01,eq('lowpass',4820,-3.01,dirt)))
  tone(59.94,mains);tone(119.88,gain(.38,mains))
  const t=A.currentTime
  for(const n of voices)n.start(t)
  dust.start(t,.19+(seed>>>0)%3143*.001)
  voices.push(dust)
  let fresh=true
  function adjust(p,now){
    const set=(v,target)=>{
      if(fresh&&now===0)v.value=target
      else v.setTargetAtTime(target,now,.082)
    }
    const nyquist=A.sampleRate*.46
    set(wide.gain,p.width)
    set(mono.gain,1-p.width)
    set(high.frequency,p.high)
    set(low.frequency,Math.min(nyquist,p.low))
    set(roll.frequency,Math.min(nyquist,p.roll))
    set(shelf.gain,p.shelf)
    set(bass.gain,p.head)
    set(presence.gain,p.focus)
    const trim=10**(.059*p.d)
    set(plain.gain,trim*(pressed?1-p.d:1))
    if(pressed)set(pressed.gain,trim*p.d)
    set(input.delayTime,rest*p.flutter)
    for(const {v,depth} of flutter)set(v.gain,depth*p.flutter)
    set(dirt.gain,p.hiss*Math.sqrt(A.sampleRate/44100))
    set(mains.gain,p.hum)
    fresh=false
  }
  function stop(t){
    for(const n of voices)n.stop(t)
    for(const {v} of flutter)v.disconnect()
    input.delayTime.setValueAtTime(0,t)
    input.disconnect(gate);volume.disconnect()
  }
  return {volume,adjust,stop,move}
}

export function tapePath(A,input,output,hiss,seed){
  // One speed history for both branches prevents a comb notch
  // whenever a delayed copy crosses the direct microphone signal.
  const path=A.createDelay(.008),dry=A.createGain()
  dry.gain.value=1
  input.connect(path);path.connect(dry);dry.connect(output)
  let wet=null,retire=Infinity,depth=0
  function transfer(mode,amount=1){
    const profile=tapeProfile(mode,amount)
    if(depth===profile.d)return
    depth=profile.d
    const t=A.currentTime
    wet??=head(A,path,output,hiss,seed)
    wet.adjust(profile,t)
    // Both targets have the same time constant. Reversing a change
    // mid-fade therefore starts at the currently audible level.
    dry.gain.setTargetAtTime(depth?0:1,t,.048)
    wet.volume.gain.setTargetAtTime(depth?1:0,t,.048)
    retire=depth?Infinity:t+.72
  }
  function sweep(t){
    if(t<retire){wet?.move(t);return}
    wet.stop(t)
    wet=null;retire=Infinity
  }
  return {transfer,sweep}
}
