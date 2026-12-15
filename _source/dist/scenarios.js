import {ground} from './levels.js'
import {at,random,clamp,classicRooms} from './plan.js'
import {reach} from './gaze.js'

// Keep the published director's walk available as a continuous take.
export function fixedTake(room,seed,first,sequence){
  return room.profile?.classic||sequence==='full'||seed===2592&&room.id-first<3
}

// A location can have several visits in one tape. Deal without repeating
// the last treatment, independently of layout, lens and incident dice.
export function takes(seed,first,sequence){
  const previous=new Map()
  return room=>{
    const {id,kind,custom:c}=room
    if(fixedTake(room,seed,first,sequence))return null
    const name=kind==='assembly'&&c.cctv?'security':kind
    let key=seed^Math.imul(id+47,0x732f5d17)
    // Different entrances can share the same numbered section.
    if(kind!=='school')for(const letter of name)key=Math.imul(key^letter.charCodeAt(0),0x1000193)
    const roll=random(key)
    const last=previous.get(name)
    const deck=kind==='school'?['ball','clock','net','whistle','quiet']:
      ['original','cut','answer','listen','original','interrupt']
    const options=deck.filter(x=>x!==last)
    const style=options[Math.floor(roll()*options.length)]
    previous.set(name,style)
    if(style==='original')return null
    return {style,roll,name}
  }
}

const ease=x=>(x=clamp(x,0,1),x*x*(3-2*x))
const pulse=(t,a,b,d)=>ease((t-a)/d)*ease((b-t)/d)

// The regular stop coordinates have already been projected in route
// order. Removing a scene must not move later cues to an earlier aisle.
function court(room,queue,{style,roll}){
  const c=room.custom
  if(c.damp)return queue
  const keepBell=roll()<.54,echo=style==='ball'&&roll()<.52
  const sign=c.sign
  return queue.flatMap(q=>{
    if(q.type==='schoolBell')return keepBell?[q]:[]
    if(q.type==='echoBell')return echo?[q]:[]
    if(q.type==='awayCup')return roll()<.73?[q]:[]
    if(q.type!=='gym'||style==='ball')return [q]
    if(style==='quiet')return []
    const shot={s:q.s,sign,aside:true,back:.41}
    if(style==='net'){
      // Get ahead of the practice net. From the ball stop the white
      // top band can fall exactly across the moving basketball rim.
      if(c.crossing?.screens.some(q=>q.kind==='net'&&q.x*sign>0)){
        while(shot.s>q.s-10&&at(room,shot.s)[1]>20.34)shot.s-=.16
      }
      return [{...shot,type:'emptyNet',atX:c.hoop?.x??sign*12.425,atY:c.hoop?.y??29,z:c.hoop?.z??2.86,hold:4.85}]
    }
    if(style==='clock')return [{...shot,type:'scoreFault',atX:c.score?.x??c.bleachers.x,atY:c.score?.y??41.648,z:c.score?.z??5.04,hold:5.37}]
    return [{...shot,type:'shortWhistle',atX:c.bleachers.x,atY:c.bleachers.y,z:c.bleachers.z,
      reply:c.reply??{x:sign*c.far,y:41.87,z:1.61},hold:4.36}]
  })
}

// Alternate sounds belong to the equipment in the room. A reply is
// placed on the actual route, on the other side of the operator.
const scenes={
  lobby:['channelHunt','chairFeet'],shutter:['chainSet','heelPair'],
  cubicles:['busyLine','paperFeed'],hotel:['roomKeys','chairFeet'],
  assembly:['badSplice','chairFeet'],security:['channelHunt','boltDrop'],
  pool:['pipeKnock','wetSlap'],arcade:['paperFeed','heelPair'],
  stairs:['cableBrake','heelPair'],undercroft:['pipeKnock','motorCut'],
  concourse:['gateTone','wheelSkip'],promenade:['chainSet','gateTone'],
  overflow:['wheelSkip','chairFeet'],cinema:['badSplice','seatSpring'],
  showroom:['seatSpring','channelHunt'],banquet:['glassRing','wheelSkip'],
  cloakroom:['roomKeys','wheelSkip'],survey:['paperFeed','glassRing'],
  salon:['busyLine','roomKeys'],enfilade:['boltDrop','channelHunt'],
  municipal:['gateTone','paperFeed'],library:['pageTurn','chairFeet'],
  mall:['chainSet','gateTone'],classrooms:['chalkSnap','chairFeet'],
  atrium:['cableBrake','glassRing'],ramp:['wheelSkip','motorCut'],
  sorting:['paperFeed','chainSet'],laundry:['motorCut','pipeKnock'],
  house:['channelHunt','seatSpring'],bathroom:['wetSlap','pipeKnock'],
  forks:['heelPair','gateTone'],islands:['busyLine','chairFeet'],
  dogleg:['heelPair','boltDrop'],reception:['glassRing','busyLine'],
  archive:['pageTurn','wheelSkip'],switchback:['heelPair','chainSet'],
  columns:['chairFeet','cableBrake'],narrow:['pipeKnock','boltDrop'],
  offices:['paperFeed','busyLine'],gallery:['glassRing','heelPair'],
  blind:['boltDrop','chairFeet']
}

// A connected mechanism is one scene. Do not remove the first half of a
// telephone call, the release of a door, or a cause needed by a later cue.
const optional={
  lobby:['footsteps'],shutter:['junction'],cubicles:['extension','callback'],
  hotel:['inside'],assembly:['screen'],security:['camera'],
  pool:['poolTap','poolLock','poolLine'],arcade:['arch'],stairs:['ascent'],
  undercroft:['machine','crush'],concourse:['apron','duplicate'],
  promenade:['upperWalk','directory','lastBus'],overflow:['clearance','lotNumber'],
  cinema:['changeover','tipUp'],showroom:['pickup','untuck'],banquet:['coveredCourse','breakfast'],
  cloakroom:['leftCase'],survey:['prediction','measure'],salon:['reprise','folio','ceiling'],
  enfilade:['flatSash','flatPile','flatAlbum'],municipal:['recheck','counterpart'],
  library:['lateEdition','readingLight'],mall:['develop'],classrooms:['classNumber','classTurn','classStage'],
  atrium:['vista','atrium'],ramp:['ramp'],sorting:['watchdesk'],house:['family'],
  bathroom:['drain'],forks:['choosePath']
}

function sightline(room,s,dir){
  const [x,y]=at(room,s)
  let d=3.78,X,Y,location
  do{
    location=clamp(s+dir*d,0,room.length)
    ;[X,Y]=at(room,location)
    if(reach(room,x,y,Math.atan2(X-x,Y-y),1.39)>Math.hypot(X-x,Y-y)-.08)break
    d-=.47
  }while(d>1.36)
  return {x:X,y:Y,z:ground(room,X,Y,location)+1.32}
}

export function editStops(room,queue,take){
  if(room.custom?.venueCues){
    room.custom.started={}
    return queue.map(q=>({...q,aside:true,machine:true}))
  }
  if(!take||room.kind==='laundry'&&room.custom.silent)return queue
  if(room.kind==='forks'&&room.custom.circulation)
    return take.style==='cut'||take.style==='listen'?[]:queue
  if(room.kind==='school')return court(room,queue,take)
  const {style,name,roll}=take
  // Keep the upper-deck sighting and its return together. In a
  // one-way gallery there need not be a key incident at all.
  if(name==='pool'&&room.custom.learner&&!room.custom.key.upper&&style==='answer'){
    const c=room.custom,g=c.tunnel
    const pane=c.glass[c.key.slot]
    return queue.map(q=>q.submerged?{...q,type:'palmGlass',aside:true,
      atX:pane.x,atY:pane.y,z:clamp(g.gz+1.269,pane.z+.331,pane.Z-.31),hold:6.156,back:.72}:q)
  }
  // The recorder and projector can lose the picture in different
  // ways. Keep a splice on the screen and a retune on the live CRT.
  if((name==='assembly'||name==='security')&&style==='listen'){
    const booth=name==='security'
    return queue.map(q=>q.type===(booth?'surveillance':'screen')?
      {...q,aside:true,signal:true,type:booth?'channelHunt':'badSplice',hold:5.11,back:.52}:q)
  }
  const sounds=scenes[name]
  if(!sounds)return queue
  const eligible=queue.filter(q=>optional[name]?.includes(q.type)&&q.device!=='vcr')
  const pick=list=>list[Math.floor(roll()*list.length)]
  const old=pick(eligible)
  if(style==='cut'&&old)return queue.filter(q=>q!==old)
  // Prefer a quiet part of the approach when all stops are structural.
  let s=old?.s
  if(s==null){
    const bounds=[0,...queue.map(q=>q.s),room.length]
    let span=0
    for(let i=1;i<bounds.length;i++){
      const gap=bounds[i]-bounds[i-1]
      if(gap>span){s=bounds[i-1]+gap*(.39+.22*roll());span=gap}
    }
    if(span<10.5)return queue
  }
  const flat=classicRooms.includes(name)||['lobby','shutter','hotel','arcade','reception','cloakroom','house','bathroom'].includes(name)
  if(flat&&style==='listen'){
    const [x,y]=at(room,s),[u,v]=at(room,s+1.68)
    // Five prints lead toward the lens. Project them only onto an
    // unbroken patch of level floor, away from doors and furniture.
    const facing=Math.atan2(u-x,v-y)
    for(const offset of [0,.376,-.376,.718,-.718]){
      const theta=facing+offset,dx=Math.sin(theta),dy=Math.cos(theta)
      if([-.23,0,.23].some(d=>reach(room,x+d*dy,y-d*dx,theta,.126)<3.74))continue
      if(room.props.some(p=>Math.abs((p.x-x)*dy-(p.y-y)*dx)<1.02&&Math.hypot(p.x-x,p.y-y)<4.03))continue
      const shot={type:'wetSteps',aside:true,s,atX:x+3.46*dx,atY:y+3.46*dy,z:.012,
        sign:Math.sign(dx)||1,theta:theta+Math.PI,hold:5.72,back:.42}
      return [...queue.filter(q=>q!==old),shot].sort((a,b)=>a.s-b.s)
    }
  }
  const reply=style==='answer'?sightline(room,s,-1):null
  const target=old?{x:old.atX,y:old.atY,z:old.z}:sightline(room,s,1)
  const [x,y]=at(room,s)
  const option=style==='listen'?0:1
  const type=sounds[option]===room.custom?.background?.kind?sounds[1-option]:sounds[option]
  const shot={type,aside:true,s,atX:target.x,atY:target.y,z:target.z,
    reply,floor:ground(room,target.x,target.y,s),sign:Math.sign(target.x-x)||1,back:.47,hold:reply?4.37:3.18+roll()*.64}
  if(style==='interrupt'){
    // A bank cuts out in sequence, including the fixture above the stop.
    const lamps=room.lights.filter(p=>p.energy&&Math.hypot(p.x-x,p.y-y)<6)
    const lamp=lamps.sort((a,b)=>Math.hypot(a.x-target.x,a.y-target.y)-Math.hypot(b.x-target.x,b.y-target.y))[0]
    if(lamp)shot.fault=lamp
  }
  return [...queue.filter(q=>q!==old),shot].sort((a,b)=>a.s-b.s)
}

export function asideCue(q,s,t,active,out,mild,send,room){
  const {type,sign,reply,hold}=q
  const a=q.t==null?-1:t-q.t
  const arriving=q.t==null
  let {atX,atY,z:Z}=q
  const weight=arriving?.45*ease((2.72-q.s+s)/2.37):active?1-ease((a-hold+.72)/.72):0
  const watch=pulse(a,.34,hold-.38,.79)
  let zoom=.43*watch,kick=-.039*pulse(a,.06,.43,.17),lower=.096*watch
  if(q.signal){
    out.subject='onAir'
    zoom=(type==='channelHunt'?1.66:.73)*pulse(a,.32,4.76,.92)
    kick=-.053*pulse(a,1.53,1.92,.17)+.051*pulse(a,3.54,3.98,.16)
    lower=.144*watch
  }else if(type==='wetSteps'){
    const d=2.296*ease((a-.34)/3.18)
    atX+=d*Math.sin(q.theta);atY+=d*Math.cos(q.theta)
    zoom=.541*pulse(a,.24,3.54,.901)
    lower=.216*watch
    kick=.053*pulse(a,3.23,3.58,.16)
  }else if(type==='palmGlass'){
    const pan=ease((a-2.95)/.97)
    atY+=sign*(.134-.296*pan)
    Z+=.042-.126*ease((a-2.24)/2.31)
    zoom=1.382*pulse(a,.55,5.51,1.06)
    kick=-.086*pulse(a,1.21,1.63,.19)+.054*pulse(a,3.17,3.53,.168)
    lower=.213*watch
  }else if(type==='irrigation'){
    atY+=-2.67+5.73*ease((a-.34)/2.39)
    Z+=.65-1.3*ease((a-2.32)/1.31)
    zoom=.43*watch
    kick=.043*pulse(a,.46,.91,.18)
  }else if(type==='moonFlower'){
    lower=.24*pulse(a,.31,6.41,1.28)
    zoom=1.86*pulse(a,.36,6.12,1.24)
    Z+=.109*pulse(a,.44,3.54,1.42)
  }else if(type==='ventilator'){
    Z+=.38-.482*ease((a-.64)/1.51)
    zoom=.162*watch
    kick=.073*pulse(a,.347,.67,.149)
  }else if(type==='houseBall'){
    const ball=room.custom.rolling
    const offset=.628-.794*ease((a-.73)/1.26)
    atX+=(ball?.dx??sign)*offset
    atY+=(ball?.dy??0)*offset
    lower=.284*watch
    zoom=.64*watch
    kick=.058*pulse(a,1.99,2.32,.16)
  }else if(type==='pinsetter'){
    zoom=2.24*pulse(a,.14,5.78,1.14)
    Z+=.34*pulse(a,1.26,4.16,.83)
    kick=-.061*pulse(a,4.23,4.54,.15)
  }else if(type==='lastFrame'){
    zoom=1.09*watch
    const axis=room.custom.screenAxis
    const offset=.48-.96*ease((a-.43)/2.92)
    atX+=(axis?.x??0)*offset
    atY+=(axis?.y??sign)*offset
  }else if(reply){
    const reverse=ease((a-1.87)/1.07)
    if(a>=1.8&&!q.heard){
      q.heard=true
      send('route',{kind:type==='shortWhistle'?'soleAnswer':'answerKnock',...reply,id:room.id,sign:-sign})
    }
    // Turn the head on an arc. A linear interpolation between opposite
    // sounds would pass through the lens and flip a forward lean.
    const [x,y]=at(room,q.s)
    const start=Math.atan2(atX-x,atY-y)
    const delta=Math.atan2(reply.x-x,reply.y-y)-start
    const theta=start+Math.atan2(Math.sin(delta),Math.cos(delta))*reverse
    const d=Math.hypot(atX-x,atY-y)*(1-reverse)+Math.hypot(reply.x-x,reply.y-y)*reverse
    atX=x+d*Math.sin(theta);atY=y+d*Math.cos(theta);Z+=(reply.z-Z)*reverse
    zoom*=1-reverse
    kick+=.071*pulse(a,1.81,2.14,.16)
  }else if(type==='emptyNet'){
    zoom=1.87*pulse(a,.61,4.29,.94)
    Z-=.94*ease((a-3.13)/1.07)
    kick+=.064*pulse(a,1.41,1.75,.16)
  }else if(type==='scoreFault'){
    zoom=1.49*pulse(a,.47,4.81,.76)
    kick-=.062*pulse(a,3.54,3.89,.16)
    Z-=1.23*ease((a-4.01)/.86)
  }else if(q.fault){
    const glance=pulse(a,.3,2.97,.91)
    atX+=(q.fault.x-atX)*glance;atY+=(q.fault.y-atY)*glance;Z+=((q.fault.z??q.floor+2.68)-Z)*glance
    if(active&&a===0)out.fault=q.fault
    zoom=0
  }else if(['wheelSkip','wetSlap','chairFeet','heelPair','seatSpring'].includes(type)){
    Z+=(q.floor+.22-Z)*pulse(a,.28,2.79,.93)
    lower+=.163*watch
  }
  return {...out,type,aside:active?{age:a,x:q.atX,y:q.atY,z:q.z,sign,theta:q.theta}:null,atX,atY,Z,sign,weight,lean:.084*watch*(reply?1-ease((a-1.42)/.43):1),kick,lower,
    zoom:zoom*(mild?.58:1),hush:.73*watch}
}
