import {random} from './plan.js'

// The director chooses where to look. A different, tape-long decision
// controls the rocker. Keep this stream separate from posture, gait and
// route choices so a manual lens setting cannot change a single footfall.
const evidence=new Set(['bathNumber','palmGlass','scoreFault','emptyNet','pinsetter','moonFlower','onAir','messages','dateDue','develop','lotNumber','pickup','miniature','boxOffice','camera','prediction','extension','claim','counterpart','directory'])
const reading=new Set(['lastFrame','ramp','ticket','call','ascent','duplicate','swingCard','board','flatAlbum','readingLight','dispatch','tag','awayCup','recognise','surveillance','bookDrop','halfDay','classCopy','classAbacus','classNumber'])
const incidental=new Set(['irrigation','houseBall','walk','choosePath','listen','shy','arch','water','flatPassing','flatGate','inspection','seeking','precinct','enfilade','poolLine','gallery','oldBay','lantern','skywalk'])
export function operatorLens(seed,emit,override){
  const r=random(seed^0x9aca113)
  let amount,openAt=0,priorityAt=0,started=0,live=false,taken=false,last=0,scale=1,previous=0
  function select(profile){amount=override??profile?.zoom??.24}
  function send(key,d){
    if(key!=='motor'||amount===1)emit(key,d)
  }
  function target(t,request,breath,run,subject){
    if(amount===1)return 1+request+breath-.083*run
    if(!amount)return 1
    // A tiny change in focal length at every stop reads as hunting. Hold
    // wide until there is a positive request to inspect something.
    if(request<.038){
      if(t-last>.18){live=false;taken=false}
    }else{
      last=t
      if(!live&&request>.185-.11*amount){
        live=true
        const prized=evidence.has(subject),detail=reading.has(subject)
        const chance=prized?1:detail?.55:incidental.has(subject)?.059:.238
        const bias=amount/.24
        const nearFull=Math.max(0,(amount-.24)/.76)
        const accept=Math.min(1,chance*bias+nearFull**1.4)
        const ready=t>=(prized?priorityAt:openAt)
        taken=ready&&r()<accept
        if(taken){
          started=t
          scale=(prized?.97:detail?.81:.72)+(prized?.03:.17)*r()
          scale+=(1-scale)*nearFull
          // The pause carries through every doorway including short links.
          priorityAt=t+33*(1-nearFull)**1.68
          openAt=t+(38+22*r())*(1-nearFull)**1.68
          emit('motor',{duration:.46+.29*r()})
        }
      }
    }
    // One sustained pull per opportunity. A second press in a scripted
    // double take can still reframe the shot by hand, but stays wide.
    if(taken&&request<.08&&previous>=.08)taken=false
    previous=request
    const onset=Math.min(1,(t-started)/.16)
    const release=Math.max(0,Math.min(1,8.35-(t-started)))
    const pull=taken?request*scale*onset*release:0
    return 1+pull+amount*amount*(breath-.083*run)
  }
  return {select,send,target}
}
