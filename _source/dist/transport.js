// One simulation clock for live playback, bookmarks and stills. Irregular
// refresh rates must not change the order of the operator's decisions.
export const ticksPerSecond=72
const continuous=['x','y','z','yaw','pitch','roll','zoom','exposure','focus','turn','tilt','blackout','t']
const rates=['vx','vy','vz','bankRate','focalRate','operatorYaw','operatorPitch','progress','speed']
const running=['touch','panicAge','pushTime','hatchTime','ringTime','screenTime','waterTime','encounter','underTime']

export function transport(walk){
  let remainder=0,prior=null
  return (elapsed,rooms,latest)=>{
    remainder+=Math.max(0,elapsed)*ticksPerSecond
    let ticks=Math.max(0,Math.floor(remainder+1e-8))
    // Prime the very first exposure even on a 144 Hz panel, then
    // repay the borrowed fraction before advancing another tick.
    if(!latest&&!ticks)ticks=1
    remainder-=ticks
    if(Math.abs(remainder)<1e-8)remainder=0
    while(ticks-->0){
      prior=latest
      latest=walk.advance(1/ticksPerSecond,rooms)
    }
    // A one-tick buffer interpolates the optical pose for the screen.
    // Object switches, contacts and sound still use exact authored ticks.
    // Never blend across local origins, a tape cut or a wrapped pan.
    if(!prior||prior.id!==latest.id||prior.lostTime!==latest.lostTime||
        Math.abs(prior.yaw-latest.yaw)>.42)return {latest,picture:latest}
    const picture={...latest}
    for(const k of continuous)picture[k]=prior[k]+remainder*(latest[k]-prior[k])
    for(const k of rates)if(prior[k]!=null&&latest[k]!=null)picture[k]=prior[k]+remainder*(latest[k]-prior[k])
    for(const k of running){
      if(prior[k]>=0&&latest[k]>=0&&Math.abs(latest[k]-prior[k])<.025)
        picture[k]=prior[k]+remainder*(latest[k]-prior[k])
    }
    return {latest,picture}
  }
}

// A fixed-size sample avoids treating the occasional driver startup stall
// as sustained overload. Recover gradually after a dense section or resize.
export function resolutionGovernor(){
  let scale=1,frames=0,slow=0,fast=0,seconds=0,cooldown=0
  return dt=>{
    if(!Number.isFinite(dt)||dt<=0)return scale
    cooldown=Math.max(0,cooldown-dt)
    frames++;seconds+=dt
    if(dt>.034)slow++
    if(dt<.022)fast++
    if(seconds>=1.8&&frames>=30){
      if(slow>=frames*.56&&scale>.56){
        scale=Math.max(.56,scale*.83)
        cooldown=9
      }else if(!cooldown&&fast>=frames*.92&&scale<1){
        scale=Math.min(1,scale*1.103)
        cooldown=5.5
      }
      frames=fast=slow=seconds=0
    }
    return scale
  }
}
