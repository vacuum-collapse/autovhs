// An offset gate in the teaching block often screens an entire chamber.
// Test the actual open span at each partition. Since the reflection only
// flips Z, the same horizontal limits apply to its view of the next hall.
export function learnerLens(frame,rooms,planes){
  const room=rooms.find(r=>r.id===frame.id)
  const c=room?.custom
  if(!c?.learner)return null
  const x=frame.x,y=frame.y-room.offset,z=frame.z
  const {abs,min,max}=Math
  function inShot(l,a,h,r,b,H){
    for(let i=0;i<planes.length;i+=6){
      const u=planes[i],v=planes[i+1],w=planes[i+2]
      if(u*((u<0?l:r)-x)+v*((v<0?a:b)-y)+w*((w<0?h:H)-z)<-.072)return false
    }
    return true
  }
  const spans=[]
  let north=true,south=true
  let xl=-Infinity,xr=Infinity,bl=xl,br=xr
  for(const g of c.gates){
    const d=g.y-y,t=abs(d),s=d<0?-1:1
    if(t<.51)continue
    // Include the returns, and the mirrored image of the opening all
    // the way down to the underside of the door lintel.
    const delta=g.half+.162
    const l=(g.x-delta-x)/t,r=(g.x+delta-x)/t
    const visible=inShot(g.x-delta,g.y-.147,-g.z-.28,g.x+delta,g.y+.147,g.z+.28)
    spans.push({l,r,s,t:t+.223,visible})
    if(d>0){
      xl=max(xl,l);xr=min(xr,r)
      north=north&&visible&&xl<=xr
    }else{
      bl=max(bl,l);br=min(br,r)
      south=south&&visible&&bl<=br
    }
  }
  function screen(cx,cy,hx,hy){
    for(const g of spans){
      const d=(cy-y)*g.s
      if(d-hy<g.t)continue
      if(!g.visible||cx+hx-x<g.l*(d+(g.l<0?hy:-hy))||
          cx-hx-x>g.r*(d+(g.r<0?-hy:hy)))return true
    }
    return false
  }
  function eligible(other){
    return room===other||(other.id>room.id?north:south)
  }
  // An opaque slab over this part of the gallery hides the varnished
  // upper deck. The panes below it use the resolved bed colour and depth
  // instead of the reflection texture. Restore reflections before the
  // operator reaches either uncovered stair.
  const g=c.tunnel
  const buried=z<-.179&&x>g.l&&x<g.r&&y>g.A+.359&&y<g.B-.359
  let water=false
  for(const [l,a,r,b] of c.wet)
    if(inShot(l,a,.041,r,b,.043)&&!screen(.5*(l+r),.5*(a+b),.5*(r-l),.5*(b-a))){water=true;break}
  if(!water)for(const p of c.glass)
    if(inShot(p.x,p.a,p.z,p.x,p.b,p.Z)&&!screen(p.x,p.y,0,p.w*.5)){water=true;break}
  return {room,eligible,screen,water,buried}
}
