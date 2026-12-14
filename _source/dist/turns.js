// Search side passages after furnishings are final.
export function sideTrip(room,r){
  if(r()>.64)return
  const {path,walls,props,cable,roomOdd}=room
  const clear=(x,y)=>y>1&&y<room.depth-1&&
    !walls.some(b=>b.z<1.78&&Math.hypot(Math.max(0,b.x-x,x-b.X),Math.max(0,b.y-y,y-b.Y))<.79)&&
    !props.some(p=>Math.hypot(x-p.x,y-p.y)<(p.placed?1.52:1.17))&&
    (!cable||Math.hypot(x-cable.X,y-cable.Y)>1.21)
  const options=[]
  for(let i=1;i<path.length;i++){
    const p=path[i-1],q=path[i],d=q.s-p.s
    for(let k=.79;k<=d-.79;k+=1.13){
      const s=p.s+k,x=p.x+k*(q.x-p.x)/d,y=p.y+k*(q.y-p.y)/d
      if(s<3.6||s>room.length-3.6||cable&&Math.abs(cable.s-s)<2.7||roomOdd&&Math.abs(roomOdd.s-s)<2.5)continue
      for(const sign of [-1,1]){
        const a=Math.atan2(q.x-p.x,q.y-p.y)+sign*(1.17+.54*r())
        const u=Math.sin(a),v=Math.cos(a)
        let l=.18
        while(l<6.45&&clear(x+l*u,y+l*v))l+=.18
        if(l<3.34)continue
        const reach=l-.38,X=x+reach*u,Y=y+reach*v
        if(path.some(p=>Math.hypot(p.x-X,p.y-Y)<1.86))continue
        const score=(l<6.45?2:0)+r()*3.6
        options.push({s,i,x,y,X,Y,reach,score,sign})
      }
    }
  }
  if(!options.length)return
  const {s,i,x,y,X,Y,reach,sign}=options.sort((a,b)=>b.score-a.score)[0]
  const added=2*reach
  for(const p of path.slice(i))p.s+=added
  path.splice(i,0,{x,y,s},{x:X,y:Y,s:s+reach},{x,y,s:s+added})
  for(const p of [cable,roomOdd])if(p&&p.s>s)p.s+=added
  room.length+=added
  room.branch={s:s+reach,x:X,y:Y,atX:x,atY:y,type:'footsteps',z:1.43,sign}
}
