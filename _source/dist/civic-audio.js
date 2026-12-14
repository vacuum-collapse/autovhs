// The service clock is local to the counter visit. A pneumatic carrier
// can return uphill after the second bounce. Render its whole operation
// as one pressure trace, so returning from mute never retriggers a catch.
const {sqrt,abs,min,max,cos,PI}=Math
const clip=u=>max(0,min(1,u))
function ramp(x,l,h){
  const u=clip((x-l)/(h-l))
  return u*u*(3-2*u)
}
export function civicService(r){
  const a=r.custom.service
  const p={...a.source,variant:r.profile?.seed??r.seed,id:r.id,mechanical:true,
    wear:r.custom.wear??.39,civic:true,reverse:!!a.reverse}
  if(a.kind==='shutter')return {...p,kind:'steelBlind',at:96.53,span:2.469,level:1}
  if(a.kind==='key')return {...p,kind:'lockerFob',at:96.9,span:1.034,level:.98}
  return {...p,kind:'airTube',at:96.43,span:a.reverse?3.381:1.803,level:1}
}

// The upper housing drives the shutter. The other two sources ride
// the moving part through the chute, including each visible rebound.
export function civicMotion(s,c,age){
  const a=c.service
  if(a.kind==='shutter')return a.source
  const tube=a.kind==='tube',start=tube?.94:1.04,span=tube?.67:.297
  const travel=tube?.85:.431,first=tube?.186:.146,next=tube?.094:.069
  const t=age-96,d=t-start-span
  const u=clip((t-start)/span),k=clip(d/first),j=clip((d-first)/next)
  const fall=travel*(1-u*u)+(tube?.142:.104)*k*(1-k)+(tube?.031:.023)*j*(1-j)
  const rise=tube&&s.reverse?.85*ramp(t,2.81,3.52):0
  return {x:a.x,y:a.y,z:a.z+fall+rise}
}

// Each folded section turns behind the lintel when its top edge
// reaches 2.344 m. Invert the smooth drive, preserving the slow ends.
export function slatTime(i){
  const u=(.004+.052*i)/1.196
  return .53+2.11*(.5-Math.sin(Math.asin(1-2*u)/3))
}

export function civicDrive(p,n,rate,impulse,wave,rng){
  const casing=p.kind==='airTube',blind=p.kind==='steelBlind'
  const start=p.at-96
  // A soft impact spreads pressure across more samples. Loose scraps
  // in each contact excite the same frame and sockets at lower energy.
  function hit(at,weight,ms,grain=.16){
    const from=Math.round((at-start)*rate)
    const length=max(4,Math.round(ms*rate*.001))
    const sign=rng()<.5?-1:1
    // The dry channel temporarily holds the start of each rattling tail.
    wave[from]+=weight
    for(let i=0;i<length;i++){
      const u=i/length,v=1-u
      const contact=(u-.21)*u*v*v*v*31
      impulse[from+i]+=sign*weight*(contact*(casing?.041:blind?.042:.112)+grain*min(1,u*7)*v*v*(rng()-.5))
    }
  }
  const wear=p.wear
  if(blind){
    hit(.53,.71,2.88)
    hit(.574,.34,1.52)
    for(let i=0;i<23;i++){
      const t=slatTime(i),load=1-abs(t-1.585)*.52
      const v=load*(.31+1.173*rng())*(i%4===0?1.31:.921)
      hit(t,v,1.17+.8*rng(),.37)
      hit(t+.004+.01*rng(),v*(.34+.21*wear),1.01)
      if(i%4===1)hit(t+.023,.31,.78)
      if(rng()<.417)hit(t+.019+rng()*.021,v*(.211+.32*wear),.85)
    }
    hit(2.64,.82,4.81)
    hit(2.72,1.34,2.93)
    hit(2.749,.38,1.04)
  }else if(casing){
    hit(.43,.32,1.97)
    hit(.469,.22,1.03)
    hit(.937,.57,3.18)
    hit(.974,.26,2.11)
    // Rubber lip crosses the guide, then the heel reaches the lower
    // felt pad. A pair of much lighter contacts settle into the socket.
    hit(1.571,.31,4.1)
    hit(1.61,1.81,6.18,.083)
    hit(1.637,.63,2.92,.14)
    hit(1.796,.82,3.93,.079)
    hit(1.89,.38,2.83,.078)
    if(p.reverse){
      hit(2.708,.43,1.34)
      hit(2.81,.44,3.04)
      hit(3.52,1.16,4.31)
      hit(3.543,.52,1.96)
      hit(3.632,.32,1.31)
    }
  }else{
    hit(.90,.46,1.42)
    hit(.957,.21,2.19)
    hit(1.04,.323,.87)
    for(let i=0;i<6;i++)hit(1.04+.297*sqrt(.057+.155*i),.087+.117*rng(),.92)
    for(const [t,w] of [[1.337,1],[1.483,.529],[1.552,.266]]){
      hit(t,w*1.57,2.37,.273)
      hit(t+.004+rng()*.003,w,.704,.24)
      hit(t+.012+rng()*.007,w*.41,.471,.28)
      hit(t+.031,w*.41,3.54,.18)
      hit(t+.024+rng()*.012,w*.26,.724)
    }
    hit(1.64,.146,.54)
    hit(1.706,.088,.64)
  }
  let air=0,eddy=0,low=0,band=0,last=0,phase=0,strike=0,clatter=0
  const rateHz=2*PI/rate
  function emit(first,end){
    for(let i=first;i<end;i++){
      const t=i/rate+start,x=2*rng()-1
      air+=.033*(x-air)
      eddy+=.341*(x-eddy)
      const impact=wave[i]
      strike+=impact
      clatter+=.135*impact
      impulse[i]+=(.188*strike+.261*clatter)*(x-.477*air)
      wave[i]=(.36*strike+.519*clatter)*(.513*x+.927*eddy)
      strike*=.991
      clatter*=blind?.99873:.99791
      if(casing){
        // The air cushion sounds through the changing column below
        // the carrier. On return the same resonance moves downwards.
        const f=clip((t-.94)/.67)
        const up=p.reverse?ramp(t,2.81,3.52):0
        const send=ramp(t,.441,.639)*(1-ramp(t,1.554,1.74))
        const intake=p.reverse?ramp(t,2.729,2.958)*(1-ramp(t,3.473,3.617)):0
        const hz=343/(4*(.146+.85*(1-f*f+up)))
        const a=hz*rateHz
        low+=a*band
        band+=a*(x-low-.39*band)
        const level=send*(.62+f*.45)+intake
        wave[i]+=level*(.87*band+.39*(eddy-air)+.104*x)
        impulse[i]+=level*(.032+.043*wear)*eddy
      }else if(blind){
        const f=clip((t-.53)/2.11),v=4*f*(1-f)
        phase+=rateHz*(46+120*v+2*eddy)
        // The guide shoes scrape hardest at half travel. A loaded
        // reduction motor is audible between the passing slats.
        wave[i]+=v*(.319*air+.313*eddy+.117*cos(phase)+.038*cos(phase*2.013))
        const drag=.42+.41*cos(51*f*f)+.17*cos(286*f)
        impulse[i]+=v*((.061+.117*wear)*drag*(x+.48*eddy)+.048*air)
      }else{
        const f=clip((t-1.04)/.297)
        const slide=3*f*f*(1-ramp(f,.89,1))
        impulse[i]+=slide*(.013+.026*wear)*(x-last)
      }
      if(i<24){
        wave[i]*=i/24
        impulse[i]*=i/24
      }
      last=eddy
    }
  }
  const modes=blind?
    [[81,4,.34],[179,7,.54],[366,11,.61],[827,21,.58],[1370,24,.55],[2758,28,.32],[4080,23,.23]]:
    casing?
    [[103,6,.47],[164,7,.54],[346,13,.44],[614,15,.31],[1217,19,.24],[2530,17,.17]]:
    [[244,6,.63],[571,9,.64],[938,12,.64],[1818,31,.51],[3163,51,.49],[4427,57,.32],[5731,77,.18]]
  return {modes,emit,target:blind?.0167:casing?.016:.011}
}
