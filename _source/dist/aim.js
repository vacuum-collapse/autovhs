// Store the operator-relative angle of a still in degrees. Seeking
// reconstructs the ordinary walk before applying the viewer's offset.
const rad=Math.PI/180
function angle(v,limit){
  const n=Number(v)*rad
  return Number.isFinite(n)?Math.min(limit,Math.max(-limit,n)):0
}
export function tapeAim(query){
  return [angle(query.get('pan'),3.18),angle(query.get('tilt'),1)]
}
export function aimDegrees(v){
  return Math.round(v/rad*1000)/1000||0
}
export function aimSearch(query,aim){
  if(!aim)return
  const [pan,tilt]=aim.map(aimDegrees)
  if(pan)query.set('pan',pan)
  if(tilt)query.set('tilt',tilt)
}
export function turnStill(walk,frame,picture,dx,dy,down){
  const cap=p=>Math.max(-1.19,Math.min(1.18,p))
  const [yaw,pitch]=walk.drag(dx,cap(frame.pitch+dy)-frame.pitch,down,true)
  if(!yaw&&!pitch)return false
  frame.yaw+=yaw
  frame.pitch=cap(frame.pitch+pitch)
  if(picture&&picture!==frame){
    picture.yaw+=yaw
    picture.pitch=cap(picture.pitch+pitch)
  }
  return true
}
