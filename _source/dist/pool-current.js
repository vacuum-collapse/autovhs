// In some baths there is something already afloat when the camera looks
// in. Use the same tape-time current in the water and in the two shells.
// A missed inspection, a sprint or a later return cannot reset the phase.
const {abs,min,max,hypot,sin,cos,PI}=Math
const TAU=2*PI

export function driftingToy(c,p,r){
  if(p.density<.128||p.weirdness<.043||r(561)>.139+.618*p.weirdness+.123*p.clutter)return
  const ring=r(562)<.52
  const {sign:s,waterCue:w,basins}=c
  const radius=ring?.392:.223
  // Leave the entire swept footprint clear of the divider rope, steps,
  // pier bases, the yellow board and the two jets from the original cue.
  const fits=(q,x,y)=>{
    const dx=.368+radius,dy=.541+radius
    const l=x-dx,h=x+dx,a=y-dy,b=y+dy
    if(l<q.l+.037||h>q.r-.037||a<q.a+.071||b>q.b-.071)return false
    if(c.piers.some(([u,v,U,V])=>u<h&&U>l&&v<b&&V>a))return false
    if(c.ladders.some(t=>t.x>l-.337&&t.x<h+.337&&t.y>a-.38&&t.y<b+.38))return false
    if(c.steps.some(t=>t.x>l-.5*t.width&&t.x<h+.5*t.width&&t.y+3.173>a&&t.y<b+.31))return false
    if(q.lanes){
      const rope=s*(q===basins[0]?1:-1)>0?q.l+(q.r-q.l)/3:q.r-(q.r-q.l)/3
      if(rope>l-.067&&rope<h+.067)return false
    }
    return hypot(x-w.x,y-w.y)>1.894&&(!c.board||hypot(x-c.board.x,y-c.board.y)>1.594)
  }
  const sites=[]
  function offer(q,x,y,priority){
    if(fits(q,x,y))sites.push({x,y,priority})
  }
  const lead=basins[0],back=basins[1]
  const x=c.A+s*(2.036+.688*r(563))
  offer(lead,x,lead.b-3.59-.218*r(564),r(565)+.23)
  offer(lead,x,5.984+.622*r(566),r(567)+.234)
  offer(back,c.B-s*(2.022+.593*r(568)),back.a+4.318+.534*r(569),r(570))
  for(const [i,q] of (c.links?.tanks||[]).entries()){
    const x=(q.l+q.r)*.5
    offer(q,x,q.a+.357*(q.b-q.a),r(573+i)+.021)
    if(q.b-q.a>6.58)offer(q,x,q.b-3.351,r(575+i))
  }
  if(!sites.length)return
  sites.sort((a,b)=>b.priority-a.priority)
  const {x:X,y}=sites[0]
  c.float={x:X,y,ring,radius}
  // The standard baths have two spare per-room scalars in gameBall.
  // Store signed offsets from the splash datum. Packed X also selects
  // the shape. Values below 8 belong to the separate learner apparatus.
  c.ball={x:X-w.x+(ring?96:32),y:y-w.y}
}

const ice=[.917,.879,.737],red=[.97,.071,.016],blue=[.014,.183,.57],yellow=[.992,.637,.042]
const hues=[[red,ice,blue,ice,yellow,ice],[blue,ice,red,ice,blue,ice],
  [yellow,ice,red,ice,yellow,ice],[red,ice,red,ice,red,ice]]
export function inflate(g,q){
  const {ring,x,y}=q
  const f=g.frame(x,y,ring?.098:.205,0)
  const col=hues[g.profile.edition??0]
  const steps=ring?12:19,n=ring?8:7
  // Slightly pinched welds between the heat-sealed gores. Share vertices
  // within a gore, split across the seam to preserve the print boundary.
  for(let i=0;i<6;i++)for(let j=0;j<=steps;j++){
    const b=ring?TAU*j/steps:(j/steps-.5)*PI
    for(let k=0;k<=n;k++){
      const a=TAU*(i+k/n)/6
      const u=cos(a),v=sin(a)
      const normal=[u*cos(b),v*cos(b),sin(b)]
      const pinched=!k||k===n
      const r=ring?.107-(pinched?.0032:0):.221-(pinched?.0027*abs(cos(b)):0)
      const h=(ring?.269:0)+r*cos(b),z=r*sin(b)
      const id=f.vertex([u*h,v*h,z],normal,996,k/n,j/steps,col[i])
      if(j&&k)g.api.quad(id-n-2,id-n-1,id-1,id)
    }
  }
  // Heat-bonded valve patch and short recessed plug. The tube wall
  // wraps round its own valve, unlike the nearly flat cap on the ball.
  const levels=ring?[[.045,.108],[.024,.113],[.012,.115],[.011,.133],[0,.134]]:
    [[.053,.218],[.048,.221],[.022,.222],[.012,.225],[.011,.237],[0,.237]]
  const axis=ring?.269:0
  for(let i=0;i<levels.length;i++){
    const [r,h]=levels[i]
    for(let j=0;j<=16;j++){
      const a=j*PI/8,u=cos(a),v=sin(a)
      const n=i===levels.length-2?[u,v,0]:[0,0,1]
      const id=f.vertex([axis+r*u,r*v,h],n,996,.5,.5,i+2<levels.length?ice:yellow)
      if(i&&j)g.api.quad(id-18,id-17,id-1,id)
    }
  }
}
