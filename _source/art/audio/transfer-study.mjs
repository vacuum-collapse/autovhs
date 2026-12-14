// Standalone line-level test of the audio transfer. No speakers needed.
import assert from 'node:assert/strict'
import {tapePath} from '../../dist/tape-audio.js'
import {random} from '../../dist/plan.js'
const {OfflineAudioContext}=await import(process.env.AUDIO_ENGINE||'node-web-audio-api')
const rate=Number(process.argv[2]||44100)
const db=x=>20*Math.log10(x+1e-14)
const format=n=>Number(n.toFixed(2))
const seconds=.431,delay=.65
const hz=[60,100,180,360,997,1797,3000,4200,6500,9000,997,0]
const inputPeak=.145,ref=inputPeak/Math.SQRT2
const at=t=>Math.round(t*rate)
const tau=2*Math.PI
function make(seconds){
  const A=new OfflineAudioContext(2,at(seconds),rate)
  const src=A.createBufferSource(),program=A.createBuffer(2,at(seconds),rate)
  const hiss=A.createBuffer(1,at(5.03),rate)
  const data=hiss.getChannelData(0),rand=random(2592)
  for(let i=0;i<data.length;i++)data[i]=rand()*2-1
  const path=tapePath(A,src,A.destination,hiss,2592)
  const left=program.getChannelData(0),right=program.getChannelData(1)
  src.buffer=program
  return {A,program,src,path,left,right}
}
async function tones(mode,amount=1){
  const {A,src,path,left,right}=make(seconds*hz.length+delay)
  for(const [i,f] of hz.entries()){
    for(let n=at(delay+i*seconds);n<at(delay+(i+1)*seconds);n++){
      const v=inputPeak*Math.sin(tau*n*f/rate)
      left[n]=v
      right[n]=i===10?-v:v
    }
  }
  path.transfer(mode,amount)
  src.start(0)
  const out=await A.startRendering()
  const L=out.getChannelData(0),R=out.getChannelData(1)
  const result=[]
  for(const [i,f] of hz.entries()){
    let sum=0,b=0
    for(let n=at(delay+i*seconds+.103);n<at(delay+(i+1)*seconds-.021);n++){
      const v=(L[n]+R[n]*(i===10?-1:1))*.5
      sum+=v*v;b++
    }
    const rms=Math.sqrt(sum/b)
    result.push(format(db(rms/(f?ref:1))))
  }
  assert(result.every(Number.isFinite))
  const names=[...hz.slice(0,10),'side997','silence']
  console.log(mode,amount,Object.fromEntries(result.map((v,i)=>[names[i],v])))
  return result
}
async function changes(f){
  const {A,program,src,path,left,right}=make(6.7)
  const modes=['potato','camera','copy','potato','copy','direct','potato','camera']
  const changes=[.28,.47,.86,1.533,2.218,2.92,4.52,5.62]
  const waits=changes.map(q=>A.suspend(q))
  for(let i=0;i<program.length;i++){
    const v=inputPeak*Math.sin(tau*i*f/rate)
    left[i]=v
    right[i]=v
  }
  src.start(0)
  const render=A.startRendering()
  for(let i=0;i<waits.length;i++){
    await waits[i]
    path.sweep(A.currentTime)
    path.transfer(modes[i])
    await A.resume()
  }
  const signal=(await render).getChannelData(0)
  let min=0,max=-100,jump=0,where=0,low=0
  for(let i=at(.047);i<signal.length-at(.03);i+=at(.004)){
    let e=0
    for(let j=i;j<i+at(.027);j++){
      e+=signal[j]**2
      if(Math.abs(signal[j]-signal[j-1])>jump){where=j/rate;jump=Math.abs(signal[j]-signal[j-1])}
    }
    const v=db(Math.sqrt(e/at(.027))/ref)
    if(v<min){low=i/rate;min=v}max=Math.max(max,v)
    assert(Number.isFinite(v))
  }
  assert(min> -2.13&&max<2.13,'Unexpected level during transfer change')
  assert(jump<.072,'Audible discontinuity at transfer change')
  console.log({switchHz:f,min:format(min),max:format(max),maxStep:format(jump),where:format(where),low:format(low)})
}
const direct=await tones('direct')
const copy=await tones('copy')
const gentle=await tones('potato',.34)
const heavy=await tones('potato')
assert(Math.abs(direct[4])<.02&&direct[11]<-120)
assert(gentle.every((x,i)=>Math.abs(x-copy[i])<.12))
assert(heavy[4]>-.3&&heavy[4]<1.5)
assert(heavy[8]<-20&&heavy[10]<-18)
assert(heavy[11]>-53&&heavy[11]<-48&&copy[11]<-60)
for(const f of [440,997,1797])await changes(f)
