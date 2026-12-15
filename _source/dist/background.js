// Things that happen in the building independently of the observer.
// The walker can be listening to another sound, looking away or running.
// A room owns one tape timestamp. Drawing a reflection, loading a mesh or
// seeking to an earlier frame never starts a second copy of the action.
import {random,clamp} from './plan.js'
import {sheetPosition} from './loose-sheet.js'

export function dividerSite(c){
  if(c.campus||c.crossing?.screens.some(q=>q.x*c.sign<0))return
  return -7.73*c.sign
}

export const oilerLane=20.475
export function oilerPosition(sign,age){
  // Integrate the motor speed. Accelerate over .68 s and coast for
  // 1.08 s after the foul-line sensor trips, without reversing.
  const ramp=(t,d)=>t<=0?0:t<d?.5*t*t/d:t-.5*d
  const t=clamp(age-.29,0,7.65)
  return sign*(.53+.965*(6.77-ramp(t,.68)+ramp(t-6.57,1.08)))
}

export function backgroundScene(room,queue,mild=false){
  const c=room.custom
  const draw=random(room.seed^Math.imul(room.id+31,0x85157af5))
  const chance=draw()
  function scene(kind,x,y,z,span,level=1){
    return {kind,x,y,z,span,level,id:room.id,sign:c?.sign||1,background:true}
  }
  // A local mechanism can be heard around a bend. Its trigger is a
  // distance along the route, so two passes by the same wall are distinct.
  if(c?.background){
    const b=c.background
    return {...scene(b.kind,b.x,b.y,b.z,b.span,b.level),...b,local:true}
  }
  if(room.looseSheet&&!queue.some(q=>q.type==='wetSteps'||Math.abs(q.s-room.looseSheet.trigger-2.7)<2.7)){
    const site=room.looseSheet,[x,y]=sheetPosition(site,0)
    return {...scene('printout',x,y,.11,5.25,1.67),site,sign:site.side}
  }
  if(room.kind==='school'){
    const x=dividerSite(c)
    if(x&&!c.damp&&!c.pageLive&&chance<.64&&!queue.some(q=>['gym','scoreFault','emptyNet'].includes(q.type)))
      return scene('divider',x,25.9,6.42,7.36,2.1)
  }
  if(room.kind==='atrium'&&chance<.54){
    // On the far wall of the well, visible through the bridge in front.
    // The operator doesn't turn or stop for the lights.
    return {...scene('lateShift',c.A,46.5,2.1,14.4,2.37),across:-c.sign}
  }
  if(room.kind==='bowling'&&c.oiler!==false&&chance<.71&&!queue.some(q=>q.type==='pinsetter')){
    const site=scene('laneOiler',oilerPosition(c.sign,0),c.oiler?.y??oilerLane,.32,10.26,1.59)
    if(c.oiler)site.trigger=c.oiler.trigger
    return site
  }
  if(room.kind==='concourse'&&chance<.49){
    return {...scene('distantStorm',c.B+c.dir*9.39,29.24,2.7,14.23,2.13),
      bridge:c.B,sign:c.dir,mild}
  }
  if(room.kind==='pool'&&!c.learner&&chance<.48&&!queue.some(q=>q.reply||q.type==='poolLine')){
    // The *second* tank. Leave the keeper's tag and the teaching baths
    // alone. A push from either wall can run the length of the water.
    const {a,b}=c.basins[1],inbound=draw()<.55
    const lane=c.B-c.sign*2.56
    if(c.piers.some(([x,y,X,Y])=>y<b&&Y>a&&lane>x-.89&&lane<X+.89))return
    const start=inbound?b:a,end=inbound?a:b
    return {...scene('washBack',lane,start,.042,8.79,1.48),
      from:start,travel:end-start,listen:draw()<.78}
  }
}

export function advanceBackground(scene,room,x,y,s,t,send){
  if(!scene||scene.t!=null)return
  if(scene.local&&s<scene.trigger)return
  if(scene.kind==='printout'&&s<scene.site.trigger)return
  if(scene.kind==='divider'&&y<15.26)return
  if(scene.kind==='lateShift'&&y<room.custom.mid-7.3)return
  if(scene.kind==='laneOiler'&&(scene.trigger==null?y<9.91:s<scene.trigger))return
  if(scene.kind==='distantStorm'&&y<19.63)return
  if(scene.kind==='washBack'&&(y<room.custom.bend-.28||Math.abs(x-room.custom.B)>1.86))return
  scene.t=t
  send('route',scene)
}

const ease=t=>(t=clamp(t,0,1),t*t*(3-2*t))
// Separate drum brakes. One cable snags, the other pays out and the
// bottom bar hangs at an angle until the first brake releases again.
export function dividerMotion(t){
  const pay=(start,end)=>ease((t-start)/(end-start))
  const near=2.19*pay(.24,3.04)+1.44*pay(4.34,5.63)
  const far=3.63*pay(.36,4.24)
  const recoil=at=>{
    const a=Math.max(0,t-at)
    return .119*Math.sin(10.3*a)*Math.exp(-3.3*a)
  }
  const swing=pay(.46,2.86)*Math.sin(t*2.08)*.077*Math.exp(-.94*Math.max(0,t-5.63))
  return [near+recoil(3.04)+recoil(5.63),far+recoil(4.24),swing]
}

export function backgroundState(scene,t,offset=0){
  if(scene?.local){
    if(scene.t==null||t<scene.t)return
    return [scene.x,scene.y+offset,scene.sign,t-scene.t]
  }
  if(scene?.kind==='printout'){
    const age=scene.t==null||t<scene.t?-.5:t-scene.t
    const [x,y,theta]=sheetPosition(scene.site,age)
    return [x,y+offset,theta,age]
  }
  if(scene?.kind==='laneOiler'){
    const age=scene.t==null||t<scene.t?-.5:t-scene.t
    const lamp=ease(age/.27)*(1-ease((age-8.42)/.51))
    return [oilerPosition(scene.sign,age),scene.y,lamp,age]
  }
  if(scene?.t==null||t<scene.t)return
  const a=t-scene.t
  if(scene.kind==='divider')return [...dividerMotion(a),a]
  if(scene.kind==='lateShift')return [scene.x,scene.y+offset,scene.across,a]
  if(scene.kind==='washBack'&&a<scene.span)return [scene.x,scene.from+offset,scene.travel,a]
  if(scene.kind==='distantStorm'){
    // Two distant discharges in a cloud bank. Broad rises and long
    // tails in the mist outside, never an alternating full-frame flash.
    const bloom=(start,peak,end)=>ease((a-start)/(peak-start))*(1-ease((a-peak)/(end-peak)))
    const glow=scene.mild?.21*bloom(.13,2.82,6.7):
      .54*bloom(.27,.61,2.34)+.27*bloom(2.94,3.55,5.63)+.73*bloom(3.43,3.74,4.85)
    return [scene.bridge,offset,scene.sign*glow,a]
  }
}
