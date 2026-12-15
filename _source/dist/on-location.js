// The machinery and the operator have separate schedules. Both are
// measured on the curved path, never from the direction of the lens.
// Once started, even an unseen movement stays on the tape clock.
export function locationPlan({sign,id,seed,controls,part}){
  const events=[],glances=[]
  // Keep the two bookmarked walks intact without forcing all the
  // equipment to run again if this location recurs later on the tape.
  const full=controls?.sequence==='full'||seed===2592&&!part?.epoch
  function event(slot,kind,nearX,nearY,x,y,z,span,level=1,variant=0){
    events.push({slot,kind,id,sign,nearX:sign*nearX,nearY,x:sign*x,y,z,span,level,variant,background:true})
  }
  function glance(type,x,y,atX,atY,z,hold=0,zoom=0,weight=1){
    glances.push({type,x:sign*x,y,atX:sign*atX,atY,z,hold,zoom,weight})
  }
  return {event,glance,full,show:{events,glances}}
}

const step=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x))
// The ferry is travelling in the opposite direction. Small heave and
// pitch about midships also move the reflections and the sound source.
export function crossingAt(age){
  return 110.35-4.17*Math.max(0,Math.min(35,age))
}
export function locationTime(c,t,offset){
  const {events,start}=c.show
  const tracks=[-100,-100,-100,-100]
  for(const d of events)if(d.t!=null&&d.slot>=0)tracks[d.slot]=t-d.t
  const clock=start==null?0:t-start
  const state=[c.sign,offset,clock,c.variant]
  const motion=c.type==='ferry'?
    [crossingAt(tracks[2]),.094*Math.sin(clock*.784),.012*Math.sin(clock*.763+.71),c.mist]:
    [c.number,c.result,c.air,c.rain]
  return {state,tracks,motion}
}

export function locationDirector(room,send,mild,locate,clock){
  const c=room.custom,{events,glances}=c.show
  const arc=(x,y)=>locate(room,{x,y},0).s
  for(const d of events){
    d.trigger=arc(d.nearX,d.nearY)
    delete d.t
  }
  for(const q of glances){
    q.s=arc(q.x,q.y)
    delete q.noticed
    delete q.arrived
    delete q.motor
  }
  c.show.start=null
  let next=0
  function direct(s,t,flee){
    c.show.start??=t
    for(const d of events)if(d.t==null&&s>=d.trigger){
      d.t=t
      send('route',d)
    }
    const out={encounter:-1,touch:-1,ringTime:-1,screenTime:-1,waterTime:-1,rush:0,
      brake:Infinity,limit:Infinity,hold:false,exclusive:true}
    while(next<glances.length){
      const q=glances[next],d=q.s-s
      if(flee){
        if(d>3.6)return out
        next++
        continue
      }
      if(d>3.5)return out
      const wait=q.hold>0
      if(clock&&!(q.noticed??=clock.take(t,q.type,wait?.92:.24))){
        next++
        continue
      }
      if(wait&&d<=.024)q.arrived??=t
      const elapsed=q.arrived==null?0:t-q.arrived
      const leaving=wait?elapsed>=q.hold:d<=-1.42
      if(leaving){next++;continue}
      const approach=step((3.47-d)/3.12)
      const release=wait?step((q.hold-elapsed)/(mild?1.64:1.26)):step((d+1.42)/2.13)
      const attention=approach*release*q.weight
      const zoom=q.zoom*step((elapsed-.24)/.91)*step((q.hold-elapsed-.41)/.98)
      if(zoom>.135&&!q.motor){q.motor=true;send('motor',{duration:.61})}
      let {type,atX,atY,z:Z}=q
      // Trace the shower back up to its pipework. The pump runs on
      // its own clock and can have stopped before we reach the street.
      if(type==='street'&&wait)Z+=1.674*step((elapsed-.168)/1.746)
      if(type==='otherDeck'){
        const ferry=events.find(p=>p.kind==='sisterShip')
        if(ferry?.t!=null){
          // Pick up the forward windows, then follow the bridge as
          // it draws level. Let it slip away past the rail.
          const age=t-ferry.t
          atY=Math.max(43,Math.min(72,crossingAt(age)-3.4+5.23*step((age-11)/4)))
          Z=1.81+.94*step((age-9.46)/2.62)
        }
      }
      if(wait){
        out.hold=q.arrived!=null
        out.limit=Math.max(0,d)
        out.brake=out.hold?0:Math.max(.18,Math.sqrt(Math.max(0,d)*3.49))
      }
      return {...out,nearby:true,type,weight:attention,atX,atY,Z,sign:c.sign,
        lean:0,kick:0,lower:0,pace:1-(wait?.18:.34)*attention,
        zoom:zoom*(mild?.58:1),hush:.52*attention}
    }
    return out
  }
  direct.marks=glances.map(q=>q.s)
  direct.firstStop=direct.marks[0]
  return direct
}
