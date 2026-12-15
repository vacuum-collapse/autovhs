// One centre of mass for the lens, the glass contacts, the submerged
// sound source and the rigid assembly in the vertex shader. Times are
// relative to the stop, never to the first frame that sees the window.
const smooth=(t,a,b)=>{
  const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
  return u*u*(3-2*u)
}
export const paneHit=2.62
export function tagPosition(c,t,returning=false){
  const {key:p,tunnel:g}=c
  const side=p.nx,dir=p.drift
  const start=p.upper&&!returning
  const surface=-.034
  // From the deck a pocket of air frees the tag and it stays afloat.
  // Leave it almost stationary by the time the operator gets downstairs.
  if(start){
    const u=smooth(t,.106,1.82),a=Math.max(0,t-1.82)
    return {x:p.x+.12*side*smooth(t,.47,4.52),y:p.y+.31*dir*smooth(t,.52,5.91),
      z:p.z+(surface-p.z)*u+.031*Math.sin(6*a)*Math.exp(-1.72*a),swing:u*Math.exp(-a)}
  }
  // The return current draws the tag against the inside of the pane.
  // The ring knocks a second time before the current lets go. There
  // is a long enough still interval to read the changing-room number.
  const a=Math.max(0,t-paneHit),lift=smooth(t,returning?.398:.106,2.1)
  const arrive=smooth(t,.58,paneHit),leave=smooth(t,4.23,7.27)
  const rebound=.083*Math.abs(Math.sin(8.8*a))*Math.exp(-3.91*a)
  const from=p.x+(returning?.12*side:0)
  const glass=g.edge-side*(.061+rebound)
  const x=from+(glass-from)*arrive-.58*side*leave
  const y=p.y+dir*((returning?.31:0)*(1-lift)+.19*lift-.47*arrive+.99*leave)
  const h=g.gz+1.31,base=returning?surface:p.z
  const z=base+(h-base)*lift+(surface-h)*leave+.037*lift*Math.sin(3.43*t)*Math.exp(-1.64*a)
  return {x,y,z,swing:lift*Math.exp(-2.2*a)+.46*Math.sin(Math.PI*leave)}
}
