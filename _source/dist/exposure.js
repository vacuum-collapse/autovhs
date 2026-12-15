import {screened} from './occlusion.js'
import {at} from './plan.js'
import {schoolLens,locationLens} from './gym-lens.js'
import {learnerLens} from './learner-lens.js'
import {lensPlanes} from './frustum.js'
// Both the mesh queue and the renderer use this exact shutter, including
// the two-pixel temporal overscan. The floor reflection reverses Z only.
// Keep lamps and wax on either side of the door even when all four rays
// point away from the adjacent section.
export const stageDepth=35
export function exposureWindow(frame,w,h,rooms){
  const {x,y,yaw,pitch,roll,zoom}=frame
  // The channel extends beyond both ends of this section. Buildings
  // behind the bulkheads must neither appear offshore nor hold the
  // exposure while their buffers are being filled. The scene dock
  // also hides the next room behind two offset doorways.
  const offshore=frame.kind==='ferry'&&y>20.98&&y<68.13
  const a=Math.sin(yaw),b=Math.cos(yaw),c=Math.sin(pitch),d=Math.cos(pitch)
  const e=Math.sin(roll),f=Math.cos(roll)
  const fl=zoom/Math.min(.99,Math.max(.567,.645*h/w))
  const forward=[a*d,b*d,c],right=[b*f-a*c*e,-a*f-b*c*e,d*e],up=[-a*c*f-b*e,-b*c*f+a*e,d*f]
  const planes=lensPlanes(forward,right,up,fl*h/w/(1+2/w),fl/(1+2/h))
  // Use the draw pass's actual doorway tests in the loading queue as
  // well. A turn behind a locker or a bank of cubicles can expose the
  // bounding box of another hall while none of it is visible.
  const study=!rooms?null:frame.kind==='pool'?learnerLens(frame,rooms,planes):
    frame.kind==='school'?schoolLens(frame,rooms,planes):
    frame.kind==='studio'||frame.kind==='ferry'?locationLens(frame,rooms,planes):null
  const covered=offshore||frame.kind==='studio'&&y<55.11||study&&!study.eligible({id:frame.id+1})||
    screened(rooms?.find(r=>r.id===frame.id),frame)
  const span=(Math.abs(-a*f-b*c*e)*(w+2)+Math.abs(-b*c*f+a*e)*(h+2))/(h*fl)+.005
  const near=r=>r.offset<=y+stageDepth&&r.offset+r.depth>=y-stageDepth
  function facing(r){
    const extent=r.kind==='atrium'?146:r.kind==='hotel'?81:r.width+1
    const sx=(a>0?extent:-extent)-x,sy=r.offset+(b>0?r.depth+.7:-.7)-y
    return d*(a*sx+b*sy)+Math.abs(c)*8>0
  }
  function inShot(r){
    // Leave room for thresholds, lamp lips and the skirting behind the
    // eye. A pan, wide crop, roll or steep tilt can bring them back.
    if(covered&&r.id>frame.id||offshore&&r.id<frame.id)return false
    if(r.offset+r.depth<y-.44&&b*d>span)return false
    if(r.offset>y+.7&&b*d<-span)return false
    return !study||study.eligible(r)
  }
  return {near,facing,inShot,covered,study,planes,forward,right,up,fl}
}

const step=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t))
// A close study can deliberately frame the running tube. The glass is
// placed by the mesh worker after the walk has been planned. During a
// normal take let the programme play in passing. Redirecting the view
// here would override both the stride limits and the inspection clock.
export function officeAttention(frame,rooms){
  if(!frame.study)return frame
  const current=rooms.find(q=>q.id===frame.id)
  const log=current?.mesh?.recording
  if(!log||frame.operatorYaw==null||frame.progress<log.at-2.37||frame.progress>log.at+3.36)return frame
  const {x,y,z,progress,operatorYaw,operatorPitch,turn,tilt,vx,vy,vz}=frame
  const lens=step(((current.profile?.zoom??.24)-.76)/.219)
  const calm=step((.772-(frame.run||0))/.58)*step((.217-(frame.panic||0))/.182)
  const free=calm*step((1.42-frame.zoom)/.42)*step((2.02-frame.speed)/.65)
  if(free<=0)return frame
  function aim(delta){
    const dx=log.x-x-delta*vx,dy=log.y-y-delta*vy,dz=log.z-z-delta*vz
    const a=progress+delta*frame.speed-log.at,d=Math.hypot(dx,dy)
    const error=Math.atan2(dx,dy)-operatorYaw-delta*turn
    const angle=Math.atan2(Math.sin(error),Math.cos(error))
    const across=step((1.942-Math.abs(angle))/.762)*step((d-.7)/.84)
    const envelope=step((a+2.37)/1.782)*step((3.36-a)/1.93)
    const weight=envelope*across*free
    const hold=(.637+.324*lens)*weight
    const angleP=Math.atan2(dz,d)-operatorPitch-delta*tilt
    // Default keeps a wide field. Only a deliberate long-lens setting
    // brings the visitor book or playing tape up to legible size.
    const magnification=1+lens*weight*step((a+1.756)/1.44)*step((2.41-a)/1.19)*2.34
    return [hold*angle,hold*angleP,magnification]
  }
  const [pan,tip,scale]=aim(0)
  const [old,oldPitch,prior]=aim(-1/72)
  return {...frame,yaw:frame.yaw+pan,pitch:Math.max(-1.19,Math.min(1.18,frame.pitch+tip)),
    zoom:frame.zoom*scale,turn:turn+(pan-old)*72,tilt:tilt+(tip-oldPitch)*72,
    focalRate:frame.focalRate+Math.log(scale/prior)*72}
}

// The lobby tube loses the far rows first, then the fitting above the
// lens. Use the actual lighting circuits of the corridor in the feed.
export function monitorPower(t){
  return [14.14,13.69,13.32,12.94].map(at=>1-step((t-at)/.11))
}

// When the channel settles, a motorised head searches the far wall and
// comes back to the operator's mark. The tape shows the space unoccupied.
// The fixed mount, handedness and mark belong to the same security room.
function retune(room,camera,age){
  const mark=room.custom.stops.find(q=>q.type==='surveillance')
  const {x,y,lookX,lookY,lookZ}=camera
  const aim=Math.atan2(lookX-x,lookY-y)
  const sweep=step((age-.66)/.91)
  const lock=step((age-1.79)/1.34)
  const settle=lock+.021*(step((age-2.85)/.28)-step((age-3.13)/.24))
  const turn=aim+.534*room.custom.mirror*sweep*(1-settle)
    +(Math.atan2(mark.x-x,mark.y-y)-aim)*settle
  const distance=Math.hypot(lookX-x,lookY-y)*(1-lock)+Math.hypot(mark.x-x,mark.y-y)*lock
  const zoom=1+.512*step((age-2.22)/1.01)
  return {...camera,lookX:x+distance*Math.sin(turn),lookY:y+distance*Math.cos(turn),
    lookZ:lookZ+(mark.z-lookZ)*lock,zoom}
}

// A monitor may use a second mesh beyond the main camera's field.
export function monitorShot(frame,rooms){
  const {x,y,t}=frame
  // A staff training tape runs a short distance ahead on the same
  // route. Only the architectural pass was recorded. No rows of
  // rented chairs, and no TV showing its own output. The path is in
  // room coordinates, including when a bookmark has rebased the walk.
  const playing=rooms.find(r=>r.id===frame.id)
  const log=playing?.mesh?.recording
  if(log?.kind==='lesson'&&frame.progress>log.at-.2&&frame.progress<=log.at+4.27){
    const s=Math.min(playing.length-.5,frame.progress+1.522)
    const [X,Y]=at(playing,s),[lookX,lookY]=at(playing,s+1.798)
    if(Math.hypot(X-lookX,Y-lookY)>.09){
      const camera={x:X,y:Y,z:1.602,lookX,lookY,lookZ:1.267}
      return {receiver:playing,camera,feed:playing,lesson:true}
    }
  }
  const receiver=rooms.find(r=>r.id===frame.id&&(r.kind==='assembly'||r.custom?.photo&&frame.encounter>=192||r.custom?.focal?.scene==='booth'))||
    rooms.find(r=>r.props.some(p=>p.type==='monitor'&&Math.hypot(p.x-x,p.y+r.offset-y)<17))
  if(!receiver||receiver.id===0&&t>14.8&&t<28.9)return
  let camera=receiver.custom?.cctv
  if(receiver.kind==='assembly'&&receiver.id===frame.id){
    // Once the last scan line is dark or the leader fills the aperture,
    // discard the secondary pass and its demand on the streaming queue.
    // Leave the entire roll-off, including the low edge, on the screen.
    const age=receiver.signalTime==null?-1:t-receiver.signalTime
    if(camera){
      if(age>=4.07||age<0&&frame.encounter>=2.83)return
      if(age>.66)camera=retune(receiver,camera,age)
    }else if(age>=3.81||frame.screenTime>=1.32)return
  }
  const feed=camera?receiver:rooms.find(q=>q.id===receiver.id+1)||receiver
  return {receiver,camera,feed}
}
