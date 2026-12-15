// A small timeline recorder for dry contact tests. Capture starts against
// both clocks without rendering PCM or needing a sound device. Use
// study.mjs to hear the resulting mix in a native OfflineAudioContext.
import assert from 'node:assert/strict'
import {makeAudio} from '../../dist/sound.js'
import {readControls} from '../../dist/profile.js'
import {opening} from '../../dist/opening.js'
import {itinerary} from '../../dist/itinerary.js'
import {sectionSpec} from '../../dist/cue.js'
import {lightPlan} from '../../dist/fittings.js'
import {walker} from '../../dist/walker.js'

export function bench(start,seed,params=''){
  const q=new URLSearchParams(params)
  q.set('start',start);q.set('seed',seed);q.set('score',0)
  const {first,choose}=opening(q,{})
  const controls=readControls(q),next=itinerary(seed,first,choose,controls),rooms=[]
  for(let i=0;i<3;i++){
    const prev=rooms.at(-1),r=lightPlan(sectionSpec(prev,first,next,seed,controls)).room
    r.phaseY=prev?(prev.phaseY+prev.depth)%12000:0
    rooms.push(r)
  }
  let clock,recording=false,frame
  const clips=[],routes=[]
  class Value{
    setValueAtTime(v,t){assert(Number.isFinite(v+t));this.value=v}
    setTargetAtTime(v,t,k){assert(k>0);this.setValueAtTime(v,t)}
    exponentialRampToValueAtTime(v,t){assert(v>0);this.setValueAtTime(v,t)}
    linearRampToValueAtTime(v,t){this.setValueAtTime(v,t)}
    cancelScheduledValues(t){assert(Number.isFinite(t))}
  }
  class Node{
    constructor(){
      for(const field of 'delayTime frequency Q pan gain threshold knee ratio attack release detune playbackRate'.split(' '))
        this[field]=new Value()
    }
    connect(node){assert(node);return node}
    disconnect(){}
    setPeriodicWave(){}
    start(t,offset=0){
      assert(Number.isFinite(t+offset)&&this.began==null)
      this.began=t
      clock.trace?.push({source:this,t,offset})
      clock.started++;clock.active++
      if(this.buffer?.sampleRate===24000){
        assert(offset>=0&&offset<this.buffer.duration)
        clips.push({frame,delay:t-clock.currentTime,offset,buffer:this.buffer})
      }
    }
    stop(t){
      assert(t>this.began&&!this.ended)
      this.ended=true
      clock.active--
    }
  }
  class Context{
    constructor(){
      clock=this;this.currentTime=0;this.sampleRate=44100
      this.active=0;this.started=0;this.destination=new Node()
    }
    createBuffer(channels,length,sampleRate){
      const samples=Array.from({length:channels},()=>new Float32Array(length))
      return {sampleRate,length,duration:length/sampleRate,getChannelData:i=>samples[i]}
    }
    suspend(){}
    resume(){}
  }
  for(const name of 'Gain Delay BiquadFilter StereoPanner Oscillator Convolver BufferSource DynamicsCompressor PeriodicWave'.split(' '))
    Context.prototype['create'+name]=()=>new Node()
  globalThis.window={AudioContext:Context}
  globalThis.location={search:'?'+q}
  const a=makeAudio(seed),steady=clock.active
  const walk=walker(seed,(type,d)=>{
    if(type==='route')routes.push(d)
    if(recording)a.event(type,d)
  },first,false,undefined,controls.sequence)
  function step(on=true,dt=1/72){
    if(recording!==on)a.active(recording=on)
    if(on)clock.currentTime+=dt
    frame=walk.advance(dt,rooms)
    if(on)a.modulate(frame,rooms)
    return frame
  }
  return {audio:a,clock,clips,routes,rooms,room:rooms[1],step,steady}
}
