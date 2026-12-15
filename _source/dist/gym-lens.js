// The long passage sees the gym through several separated runs of
// glass. In the opposite wall only the away entrance is open. Project
// those openings into the horizontal view cone. The same cone bounds
// the polished floor's reflection because the mirror only changes Z.
const {abs,min,max}=Math
const cached=new WeakMap()
function throats(r){
  if(cached.has(r))return cached.get(r)
  const {entry,exit,depth,custom:c}=r
  if(c.campus)return c.campus.cuts
  const {turn,far,sign,crossing:q}=c
  const a=sign*far,b=sign*turn
  const end=q?.inlet?.frontage==='end',centre=q?.inlet?.frontage==='centre'
  const gym=end?[]:[[b-1.07,b+1.07,2.31]]
  const returnWay=end&&(sign>0?[18.54,q.inlet.r,2.76]:[q.inlet.l,-18.54,2.76])
  if(end)gym.push(returnWay)
  for(const g of q?.panes||[{left:-10.7,right:turn-1.51,top:2.32}]){
    gym.push(sign>0?[g.left,g.right,g.top]:[-g.right,-g.left,g.top])
  }
  const store=[[a-1.83,a+1.83,2.76]]
  if(q?.outlet)store.push([q.outlet.mouth-1.16,q.outlet.mouth+1.16,2.284])
  const mouth=q?.inlet?.mouth??entry
  const out=[
    [15.88,gym],
    [42.1,[[a-1.1,a+1.1,2.31]]],
    [49.64,store],
    [54.03,[[exit-1.83,exit+1.83,2.76]]],
    [depth-.1,[[exit-1.2,exit+1.2,2.24]]],
    [.1,[[entry-1.2,entry+1.2,2.24]]]
  ]
  if(!centre)out.push([11.34,[end?returnWay:[mouth-1.83,mouth+1.83,2.76]]])
  cached.set(r,out)
  return out
}
export function schoolLens(frame,rooms,planes){
  const room=rooms.find(r=>r.id===frame.id)
  if(room?.kind!=='school'||!room.custom?.court)return null
  return gateLens(frame,room,planes,throats(room))
}

// The car hold and both enclosed sound stages share the gym's door
// geometry test. Never extend the ship's bulkheads across open water.
export function locationLens(frame,rooms,planes){
  const room=rooms.find(r=>r.id===frame.id)
  const spans=room?.arrival||(room?.kind==='studio'||room?.kind==='ferry'?room.custom?.partitions:null)
  if(!spans?.length||!Number.isFinite(room.offset))return null
  if(room.kind==='ferry'&&frame.y-room.offset>=20.8)return null
  const lens=gateLens(frame,room,planes,spans)
  // An end wall screens other rooms. A balcony or the far courtyard
  // seen through a window can extend past that plane in this very mesh.
  if(room.arrival)lens.screen=null
  return lens
}

function gateLens(frame,room,planes,openings){
  const x=frame.x,y=frame.y-room.offset,z=frame.z
  const gates=[]
  // Include each opening's reveal, the inverted view down to the
  // underside of the lintel and a little headroom for lens jitter.
  function visible(l,r,Y,h){
    for(let i=0;i<planes.length;i+=6){
      const U=planes[i],V=planes[i+1],W=planes[i+2]
      if(U*((U<0?l:r)-x)+V*(Y-y)+abs(V)*.164+abs(W)*(h+.37)-W*z<-.076)return false
    }
    return true
  }
  let north=[[-Infinity,Infinity]],south=[[-Infinity,Infinity]]
  for(const [Y,panes] of openings){
    const side=Y<y?-1:1,t=abs(Y-y)
    if(t<.493)continue
    const arcs=[],horizon=side<0?south:north,next=[]
    for(const [a,b,h] of panes){
      const l=a-.169,r=b+.169
      if(!visible(l,r,Y,h))continue
      const left=(l-x)/t,right=(r-x)/t
      arcs.push(left,right)
      for(const [p,q] of horizon)if(p<=right&&q>=left)next.push([max(p,left),min(q,right)])
    }
    if(side<0)south=next
    else north=next
    gates.push({side,edge:t+.229,arcs})
  }
  function screen(cx,cy,hx,hy){
    for(const g of gates){
      const d=(cy-y)*g.side
      if(d-hy<g.edge)continue
      let within=false
      for(let j=0;j<g.arcs.length;j+=2){
        const l=g.arcs[j],r=g.arcs[j+1]
        if(cx+hx-x>=l*(d+(l<0?hy:-hy))&&cx-hx-x<=r*(d+(r<0?-hy:hy))){
          within=true
          break
        }
      }
      if(!within)return true
    }
    return false
  }
  const eligible=o=>room===o||!!(o.id>room.id?north.length:south.length)
  return {room,eligible,screen,water:true,buried:false}
}
