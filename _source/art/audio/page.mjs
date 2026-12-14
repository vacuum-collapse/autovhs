// Reproduce the isolated PA direct signal, before echo, room response and master.
// node art/audio/page.mjs 2592 /tmp/page.wav
// This small DSP reference uses the site's event times and spatial model.
// It approximates sample scheduling and uses independent seeded noise.
// Other cues, music and the browser's dynamics compressor are excluded.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {plan,random} from '../../dist/plan.js'
import {itinerary} from '../../dist/itinerary.js'
import {opening} from '../../dist/opening.js'
import {walker} from '../../dist/walker.js'
import {routeFoley} from '../../dist/incidents.js'
import {transmission} from '../../dist/acoustic.js'

const rate=44100,seconds=90,tau=2*Math.PI
const {seed,first,choose}=opening(new URLSearchParams({seed:process.argv[2]||2592,start:'school'}),{})
const route=itinerary(seed,first,choose),rooms=[],pages=[]
const rng=random(seed^66741)
const uni=(a,b)=>a+(b-a)*rng()
const mix=new Float32Array(2*rate*seconds)
const stereo=(n)=>[new Float64Array(n),new Float64Array(n)]
const frames=t=>Math.round(t*rate)
const db=x=>(20*Math.log10(Math.max(1e-8,x))).toFixed(2)
const range=a=>[Math.min(...a),Math.max(...a)].map(x=>Number(x.toFixed(3)))

// Cookbook bandpass for noise sweeps and the source's moving lowpass.
// The Web Audio lowpass resonance parameter is in decibels.
function filter(bandpass,Q){
  let x=0,x2=0,y=0,y2=0
  const q=bandpass?Q:10**(Q/20)
  return (v,hz)=>{
    const w=hz*tau/rate,c=Math.cos(w),a=Math.sin(w)/(2*q)
    const input=bandpass?a*(v-x2):.5*(1-c)*(v+2*x+x2)
    const out=(input+2*c*y-(1-a)*y2)/(1+a)
    x2=x;x=v;y2=y;y=out
    return out
  }
}
function source(page){
  const [L,R]=stereo(frames(page.duration))
  function note(t,f,to,level,attack,decay,pos,q,hold=false){
    const onset=frames(t),length=frames(attack+decay)
    assert.ok(onset>=0&&onset+length<=L.length,'cue outside its playback window')
    const left=Math.cos((pos+1)*tau/8),right=Math.sin((pos+1)*tau/8)
    const band=q&&filter(true,q)
    let phase=0
    for(let i=0;i<length;i++){
      const s=i/rate,hz=f*(to/f)**Math.min(1,s/(attack+decay*(q?.48:.43)))
      const amp=hold?level*Math.min(s/.011,1,(decay-s)/.012):
        s<attack?1e-6+(level-1e-6)*s/attack:level*(1e-6/level)**((s-attack)/decay)
      const sample=amp*(band?band(uni(-1,1),hz):Math.sin(phase))
      phase+=tau*hz/rate
      L[i+onset]+=sample*left;R[i+onset]+=sample*right
    }
  }
  routeFoley(page.kind,.012,null,{uni,
    ring:(t,f,to,v,span,pos,dest,attack=.005)=>note(t,f,to,v,attack,span,pos),
    rush:(t,f,to,q,v,a,d,pos)=>note(t,f,to,v,a,d,pos,q),
    held:(t,hz,v,span)=>note(t,hz,hz,v,0,span,0,0,true)})
  return [L,R]
}
function render(page){
  const [L,R]=source(page),offset=frames(page.time)
  const lp=filter(false,.67),rp=filter(false,.67)
  const {targets}=page
  let k=0,{pan,hz,gain}=targets[0],peak=0,total=0,bright=0,prevL=0,prevR=0
  const slew=dt=>1-Math.exp(-1/(rate*dt)),dp=slew(.072),df=slew(.093),dg=slew(.082)
  for(let i=0;i<L.length;i++){
    if(targets[k+1]?.at<=i)k++
    pan+=dp*(targets[k].pan-pan)
    hz+=df*(targets[k].hz-hz)
    gain+=dg*(targets[k].gain-gain)
    const a=lp(L[i],hz)*gain,b=rp(R[i],hz)*gain
    const theta=Math.abs(pan)*tau/4
    const l=pan>=0?a*Math.cos(theta):a+b*Math.sin(theta)
    const r=pan>=0?b+a*Math.sin(theta):b*Math.cos(theta)
    // Squared first differences favour high frequencies. Comparing
    // them to total energy removes the effect of distance on level.
    bright+=(l-prevL)**2+(r-prevR)**2
    prevL=l;prevR=r
    total+=l*l+r*r
    peak=Math.max(peak,Math.abs(l),Math.abs(r))
    const j=2*(offset+i)
    assert.ok(j+1<mix.length,'extend the test walk')
    mix[j]+=l;mix[j+1]+=r
  }
  assert.ok(peak>1e-5&&Number.isFinite(peak),'silent or invalid cue')
  console.log(page.kind,page.time.toFixed(2)+'s',db(peak)+' dBFS peak',db(Math.sqrt(.5*total/L.length))+' dBFS RMS',
    'difference/total',db(Math.sqrt(bright/total))+' dB','pan',range(targets.map(p=>p.pan)),'gain',range(targets.map(p=>p.gain)),'Hz',range(targets.map(p=>p.hz)))
}
let tick=0
const walk=walker(seed,(type,d)=>{
  if(type==='route'&&['page','pageOpen','pageEnd','pageReply'].includes(d.kind))
    pages.push({...d,time:tick/72,duration:d.kind==='pageReply'?4.6:6,targets:[]})
},first)
for(let id=first-1;id<=first+4;id++){
  const prev=rooms.at(-1)
  rooms.push(plan({seed,id,choose:route(id),entry:prev?.exit||0,last:prev?.kind,chairCount:prev?.chairCount||0}))
}
for(tick=1;tick<=seconds*72;tick++){
  const frame=walk.advance(1/72,rooms)
  let pos=0
  for(const r of rooms){r.offset=pos;pos+=r.depth}
  const offset=rooms.find(r=>r.id===frame.id).offset
  for(const r of rooms)r.offset-=offset
  for(const page of pages){
    const age=tick/72-page.time
    if(age>=page.duration||age>0&&tick%3)continue
    const {gain,hz,pan}=transmission(page,frame,rooms)
    assert.ok(Number.isFinite(gain+hz+pan)&&hz>0&&hz<rate/2&&gain>=0&&Math.abs(pan)<=1)
    page.targets.push({at:frames(age),gain,hz,pan})
  }
}
console.log('School direct PA, isolated pre-effects, seed',seed)
assert.deepEqual(pages.map(p=>p.kind),['page','pageOpen','pageEnd','pageReply'])
for(const page of pages)render(page)
const wav=Buffer.alloc(44+mix.length*2)
wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8)
wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(2,22)
wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*4,28);wav.writeUInt16LE(4,32)
wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(mix.length*2,40)
for(let i=0;i<mix.length;i++){
  assert.ok(Math.abs(mix[i])<1,'clipping or invalid sample')
  wav.writeInt16LE(Math.round(32767*mix[i]),44+2*i)
}
const path=process.argv[3]||'/tmp/page.wav'
writeFileSync(path,wav)
console.log(path)
