// Initial scatter uses two diffuse bands. Textiles and fittings absorb
// the shorter wavelengths a little more on each return. The distant
// score still passes through the original 5.18 second response.
export function roomResponse(imp,rate,secs,hz,start,allocated,uni){
  const close=secs<allocated
  const blend=1-Math.exp(-6.283*hz/rate)
  const low=1-Math.exp(-6369/rate)
  const rise=Math.exp(-45/rate),fall=Math.exp(-7.7/(rate*secs))
  const edge=Math.exp(-2.127/rate)
  for(let i=0;i<2;i++){
    const data=imp.getChannelData(i)
    let y=0,z=0
    // Re-anchor the running exponentials at block boundaries so the
    // fractional onset is stable at arbitrary audio rates.
    for(let j=Math.floor(rate*start);j<data.length;){
      const t=j/rate-start,end=Math.min(j+256,data.length)
      let a=Math.exp(-t*45),b=Math.exp(-t*7.7/secs)
      if(close){
        let h=Math.exp(-t*2.127)
        while(j<end){
          y+=(uni(-1,1)-y)*blend
          z+=(y-z)*low
          data[j++]=(z+h*(y-z))*(1-a)*b
          a*=rise;b*=fall;h*=edge
        }
      }else{
        while(j<end){
          y+=(uni(-1,1)-y)*blend
          data[j++]=y*(1-a)*b
          a*=rise;b*=fall
        }
      }
    }
    // Consume the omitted tail in the old seeded order, without
    // storing it. Every other pressure, shoe and score stays in phase.
    for(let j=data.length;j<Math.floor(rate*allocated);j++)uni(-1,1)
    for(let j=0;j<20;j++)data[Math.floor((start+uni(.002,.106))*rate)]+=uni(-1,1)*2.1
  }
  return imp
}

const unit=x=>Math.min(1,Math.max(0,x))
export function roomDecay(walls,tail,brightness,cell){
  // The partition solver uses the Sabine estimate for each cell.
  // Other sections provide a late send on the same scale. Calibrate
  // the energy ratio against measured decay of the two kernels.
  const life=cell ? .32+2.13*Math.sqrt(unit((tail-.019)/.178)) : .39+8.8*tail
  const u=unit((life-.698)/.539)
  const ratio=u*u*(3-2*u)*Math.min(.204,.036+.0191*(life-1.206))
  const high=2360+1270*unit(brightness)+442*unit((life-1.5)/2)
  const room=walls*(1.065+.124*unit((life-.71)/1.77))
  return {room,hall:room*ratio,high}
}
