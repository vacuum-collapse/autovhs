
// The photograph is taken freehand. The camera gets to a physical noise
// a little after it starts and drifts towards the next thing of interest.
const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x))
const pulse=(a,x,y,f)=>ease((a-x)/f)*ease((y-a)/f)
const blend=(a,b,t)=>a+(b-a)*t
export function counterLook(c,q,t,mild){
  const device=c.service,copy=c.copy
  const tube=device.kind==='tube',shutter=device.kind==='shutter'
  const returnTrip=tube&&device.reverse
  const back=returnTrip?3.51:shutter?2.16:2.61
  const pause=mild?.79:.594
  const attention=pulse(t,.32,back+.72,pause)
  const reading=ease((t-back-1.11)/.723)
  let z=device.z,zoom=.224*pulse(t,.03,back+1.25,.84)
  if(tube){
    z+=.47*(1-ease((t-1.146)/.643))
    if(returnTrip)z+=.51*ease((t-2.924)/.673)
    zoom+=.53*pulse(t,.688,back+.233,.692)
  }else if(shutter){
    z+=.228*pulse(t,.38,2.52,1.091)
    zoom+=.199*pulse(t,1.32,2.83,.692)
  }else{
    z+=.299*(1-ease((t-.97)/.552))
    zoom+=.826*pulse(t,.631,back+.173,.773)
  }
  const drift=(x,y,n)=>blend(blend(x,y,attention),n,reading)
  const until=q.hold-.15
  return {
    atX:drift(q.atX,device.x,copy.x),atY:drift(q.atY,device.y,copy.y),
    Z:drift(q.z,z,copy.z),lean:.154*pulse(t,.42,back+.516,.934)+.217*pulse(t,back+1.07,until,.871),
    kick:(shutter?.012:.023)*pulse(t,tube?1.63:1.352,tube?2.04:1.746,.141),lower:0,
    zoom:zoom+1.8*pulse(t,back+1.63,until,.914),hush:.82*pulse(t,.152,until,.574)
  }
}

// From the old sill, first locate the surviving fittings and only then
// read the familiar mark. The focus lock lasts a little longer on paper.
export function counterpartLook(c,q,t,mild){
  const first=c.trace.first
  const glance=ease((t-.382)/(mild?1.12:.841))
  const paper=c.trace.kind==='wicket',key=c.trace.kind==='turnstile',book=c.trace.kind==='ledger'
  const until=q.hold-.073
  const amount=pulse(t,.324,until,mild?1.09:.833)
  return {
    atX:blend(first.x,q.atX,glance),atY:blend(first.y,q.atY,glance),Z:blend(first.z,q.z,glance),
    lean:(book?.241:paper?.21:.137)*amount,lower:(book?0:paper?.096:.064)*amount,kick:0,
    zoom:(book?1.728:paper?1.98:key?1.81:1.482)*pulse(t,.691,until,mild?1.21:.96),
    hush:.81*pulse(t,.16,until,.678)
  }
}

// From just clear of the dispenser look up through the old roof, or
// find the opposing counter across the central opening. Release before
// the turn to read the reverse of the sign.
export function municipalGlance(c,last,away,distance,mild,out){
  if(last==='ticket'&&c.family&&c.clockFace>.32){
    const w=.647*pulse(away,1.36,4.27,mild?1.31:1.074)*ease((distance-4.7)/1.44)
    if(w>0)return {...out,type:'lantern',atX:c.centerX+1.46*c.sign,atY:c.centerY+.53,Z:c.top-.17,
      weight:w,zoom:0,lean:0,kick:0,lower:0,sign:c.sign}
  }
  if(last==='recheck'&&c.postbox){
    // Leave the returning number behind. The stand beside the way out
    // passes on the right or left according to the survey of the bay.
    const w=.818*pulse(away,.971,4.573,mild?1.612:1.324)
    if(w>0)return {...out,type:'collection',atX:c.postbox.x,atY:c.postbox.y,Z:c.postbox.z,
      weight:w,zoom:.284*w,lean:0,kick:0,lower:0,sign:c.sign}
  }
  if(last==='call'&&c.trace){
    const o=c.trace
    const w=.874*pulse(away,1.31,5.86,mild?1.55:1.1)*ease((distance-4.7)/1.44)
    if(w>0)return {...out,type:'oldBay',atX:o.first.x,atY:o.first.y,Z:o.first.z,
      weight:w,zoom:(o.visit?.32:.63)*w,lean:0,kick:0,lower:0,sign:c.sign}
  }
}
