// The operator's kinematics live at 72 Hz, so an exposure is also
// meaningful on a still, a bookmark, or the first frame after a pause.
export function motionMeter(){
  let last
  return (dt,id,depth,x,y,z,roll,zoom)=>{
    const a=last
    last={id,depth,x,y,z,roll,zoom}
    if(!a||dt<=0||id<a.id||id>a.id+1)return {vx:0,vy:0,vz:0,bankRate:0,focalRate:0}
    const dy=y-a.y+(id===a.id?0:a.depth)
    return {vx:(x-a.x)/dt,vy:dy/dt,vz:(z-a.z)/dt,
      bankRate:(roll-a.roll)/dt,focalRate:Math.log(a.zoom/zoom)/dt}
  }
}

export function shutterTime(mode,clean,light,grade){
  if(mode==='off')return 0
  if(mode==='120'||mode==='60'||mode==='30')return 1/Number(mode)
  if(clean)return 0
  const iris=Math.min(1,Math.max(0,((light??1)-.806)/.588))
  // The cheap LP camera can integrate past one field in poor light.
  // A more expensive body normally holds close to a field.
  const length=grade>2?1.174+.672*iris:grade>0?.886+.119*iris:.816+.09*iris
  return length*1001/60000
}

export function shutterMotion(frame,shot,mode,generation){
  const half=.5*shutterTime(mode,shot.clean,shot.exposure,generation)
  const {right,up,forward,lx,ly}=shot
  const {turn=0,tilt=0,bankRate=0,focalRate=0,pitch=0,roll=0,vx=0,vy=0,vz=0}=frame
  const velocity=a=>(a[0]*vx+a[1]*vy+a[2]*vz)*half
  const c=Math.cos(roll),s=Math.sin(roll),h=turn*Math.cos(pitch)
  // Rates in the camera basis. A yaw with the lens pitched up also
  // turns the image about its centre. Project translation separately
  // so its contribution falls off with distance to the surface.
  return {
    spin:[half*(h*c+tilt*s),half*(tilt*c-h*s),half*(bankRate+turn*Math.sin(pitch)),half*focalRate],
    advance:[velocity(right),velocity(up),velocity(forward)],
    scale:[.5*lx,.5*ly]
  }
}
