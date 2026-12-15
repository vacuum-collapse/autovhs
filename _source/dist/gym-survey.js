// The visitors' basket is the datum for an extension or a cut-down training
// hall. The old perimeter is still visible on both sides of some additions.
// The faulted plan puts the original ring just in front of a replacement
// wall. The glass, brackets and part of the net really continue through it.
const {abs,min,max,floor}=Math
const span=18.3
const changes=[null,[-4.033,.362],[2.934,.442],[-1.742,.498]]
export function goalSpacing(type,scale){
  const step=floor(scale*8)
  const [base,range]=changes[type],extension=base+step*range
  const rim=12.425+extension,x=rim+(type===1?3.18:type===2?4.494:.132)
  const width=15*(type===1?.836+.019*step:type===2?1.084+.016*step:.82+.059*step)
  return {type,rim,x,width,extension}
}
export function surveyEnd(c,p,roll,wall){
  const {court,sign,turn}=c,v=c.crossing?.inlet
  const side=v?.frontage==='end',X=u=>sign*u
  const extent=.212+.491*p.weirdness+.394*p.decoherence
  const change=!p.original&&!p.classic&&p.span>1&&!!c.crossing&&roll()<extent
  if(!change&&!side)return
  const boundaries=c.homeWalls=[]
  function part(x,y,u,Y,z=0,Z=8.6){
    if(Y<=y||u<=x)return
    const l=min(X(x),X(u)),r=max(X(x),X(u))
    wall(l,y,r,Y,z,Z)
    boundaries.push([l,y,z,r,Y,Z])
  }
  let x=span,a=29,b=29
  if(change){
    const fault=p.weirdness>.21&&roll()<.033+.411*p.weirdness+.397*p.decoherence
    const type=fault?3:roll()<.483?2:1
    const spacing=goalSpacing(type,court.scale)
    x=spacing.x
    // Keep an approach through the original end doors and return to the
    // old wall before it could run through the seats or a storage cart.
    const inset=side||x<max(13.68,turn+2.736)||roll()<.292+.487*p.complexity
    a=inset?22.847+.708*roll():16
    b=inset?35.447+1.516*roll():42
    const wrong=p.weirdness>.176&&roll()<.071+.39*p.weirdness+.265*p.decoherence
    c.hoop={x:X(spacing.rim),y:29,z:2.86}
    c.annex={...spacing,a,b,inset,fault,
      skew:fault||wrong?roll()<.5?-1:1:0,paired:fault&&roll()<.514}
    // A very occasional third practice board has been anchored across
    // the access aisle in the bleachers. There is no matching lane.
    c.annex.aisle=!!c.annex.skew&&roll()<.146+.24*p.weirdness+.41*p.decoherence
    if(inset){
      const l=min(span,x),r=max(span,x)+.24,k=x>span?1:-1
      part(l,a-.24*(k>0),r,a+.24*(k<0))
      part(l,b-.24*(k<0),r,b+.24*(k>0))
    }else if(x>span){
      part(span,15.8,x+.24,16)
      part(span,42,x+.24,42.2)
    }
    part(x,a,x+.24,b)
  }
  if(side){
    part(span,11.24,span+.24,v.door-1.07)
    part(span,v.door-1.07,span+.24,v.door+1.07,2.31)
    part(span,v.door+1.07,span+.24,a)
  }else part(span,11.24,span+.24,a)
  part(span,b,span+.24,54)
}

// Both 24-bit words are integers even on the mobile path. Two formerly
// unused bits in the first word distinguish the three occupied envelopes.
// A sixth bit in the second word records a stepped end for the shorter
// window bands. The steps are also the eight pitches of the court paint.
export const endPaint=`
    float work=mod(floor(courtCode/1024.),4.);
    bool shortWing=!turned&&courtCode>=4096.;
    float extra=0.;
    vec2 hPaint=h;
    if(work>.5){
      float unit=mod(floor(courtCode/32.),8.);
      extra=work<1.5?${changes[1][0]}+${changes[1][1]}*unit:
            work<2.5?${changes[2][0]}+${changes[2][1]}*unit:
            ${changes[3][0]}+${changes[3][1]}*unit;
      float breadth=work<1.5?.836+.019*unit:work<2.5?1.084+.016*unit:.82+.059*unit;
      // The jump circle moves with the midline. The equipment sockets
      // and the unaltered varnish still belong to the old floor.
      hPaint=(h-vec2(gameBall.z*extra*.5,0.))/vec2(1.+extra/24.85,breadth);
    }
`

export function homeSkirting(c,fit){
  const v=c.crossing?.inlet,a=c.annex
  const s=c.sign,X=u=>s*u
  const {cove,wallFrame}=fit
  const trim=(x,y,Y)=>{
    if(Y-y>.012)cove(wallFrame(X(x),.5*(y+Y),-s,0),Y-y)
  }
  let first=16
  if(v?.frontage==='end'){
    trim(span,first,v.door-1.07)
    first=v.door+1.07
  }
  if(!a){trim(span,first,42);return}
  trim(span,first,a.a)
  trim(a.x,a.a,a.b)
  trim(span,a.b,42)
  if(a.inset)for(const y of [a.a,a.b]){
    const normal=(a.x>span?1:-1)*(y===a.a?1:-1)
    cove(wallFrame(X((a.x+span)*.5),y,0,normal),abs(a.x-span))
  }
}

// Roll a whole extra goal onto one of its side rails. The net hangs
// along the wall, including the little enamel eyelets at every knot.
export function rolledGoal(f,s){
  const z0=3.048
  const at=(u,d,z)=>f.at(s*(z-z0),d,z0-s*u)
  return {at,normal:f.normal,along:[0,0,-s],vertical:f.along.map(q=>q*s),
    b:(u,d,z,w,D,h,...rest)=>f.b(s*(z+.5*h-z0),d,z0-s*u-.5*w,h,D,w,...rest),
    f:(u,d,z,w,h,...rest)=>f.f(s*(z+.5*h-z0),d,z0-s*u-.5*w,h,w,...rest),
    t:(a,b,...rest)=>f.t([s*(a[2]-z0),a[1],z0-s*a[0]],[s*(b[2]-z0),b[1],z0-s*b[0]],...rest)}
}
