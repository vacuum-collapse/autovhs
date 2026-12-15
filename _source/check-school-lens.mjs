// Construct independent rays through physical walls on both sides of
// each gate. Sample the reflected scene too, at arbitrary zoom and tilt.
import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {lensPlanes} from './dist/frustum.js'
import {schoolLens} from './dist/gym-lens.js'
const {abs,min,max,sin,cos}=Math
let state=0x70db713
function draw(){
  state=Math.imul(state,1664525)+1013904223>>>0
  return state/4294967296
}
function exposed(planes,U,V,W){
  for(let i=0;i<planes.length;i+=6)if(planes[i]*U+planes[i+1]*V+planes[i+2]*W<0)return false
  return true
}
function passes(cuts,x,y,z,X,Y,Z){
  for(const [y0,parts,left,right] of cuts){
    if((y0-y)*(y0-Y)>=0)continue
    const f=(y0-y)/(Y-y)
    const u=x+f*(X-x),v=z+f*(Z-z)
    if(v<0||v>2.76||u<left||u>right)return false
    for(const q of parts)if(q.x<=u&&q.X>=u&&q.z<=v&&q.Z>=v)return false
  }
  return true
}
let shots=0,front=0,far=0,opaque=0,reflected=0,blocked=0,hidden=0,partitions=0
for(let seed=0;seed<143;seed++){
  const room=plan({id:13,seed,entry:16*draw()-8,choose:'school',part:{span:4,theme:'school',epoch:0,step:seed%3}})
  const c=room.custom
  room.offset=24*draw()-12
  const q=c.campus
  const rows=q?[.1,q.A-.1,q.B+.1,room.depth-.1,...q.frames.filter(f=>f.ny&&q.wings.some(r=>r.a<f.y&&r.b>f.y)).map(f=>f.y)]:
    [.1,11.34,15.88,42.1,49.64,54.03,room.depth-.1]
  const cuts=rows.map(y=>{
    const parts=room.walls.filter(a=>a.y<y&&a.Y>y)
    const tiles=q?.floors.filter(a=>a[1]<=y&&y<=a[3])
    return q?[y,parts,min(...tiles.map(a=>a[0])),max(...tiles.map(a=>a[2]))]:
      [y,parts,-18.3,18.3]
  })
  if(c.crossing?.panes)partitions++
  for(let s=.38;s<room.length;s+=1.46){
    const [x,y]=at(room,s)
    const z=1.073+.71*draw()
    const yaw=draw()*6.283,pitch=draw()*1.97-.96,roll=.187*(draw()-.5)
    const a=sin(yaw),b=cos(yaw),j=sin(pitch),d=cos(pitch),e=sin(roll),f=cos(roll)
    const planes=lensPlanes([a*d,b*d,j],[b*f-a*j*e,-a*f-b*j*e,d*e],[-a*j*f-b*e,-b*j*f+a*e,d*f],
      .679+1.79*draw(),1.1+2.617*draw())
    const frame={x,y:y+room.offset,z,id:room.id}
    const lens=schoolLens(frame,[room],planes)
    shots++
    function point(X,Y,Z,mirror){
      const U=X-x,V=Y-y,W=(mirror?.084-Z:Z)-z
      if(!exposed(planes,U,V,W)||!passes(cuts,x,y,mirror?.084-z:z,X,Y,Z))return
      // Embed each point in an arbitrary run containing it.
      const hx=draw()*1.788,hy=draw()*2.68
      const cx=X+hx*(draw()*2-1),cy=Y+hy*(draw()*2-1)
      if(lens.screen(cx,cy,hx,hy))throw new Error(JSON.stringify({seed,s,mirror,x,y,z,X,Y,Z,cx,cy,hx,hy}))
      if(Y<0||Y>room.depth){
        if(!lens.eligible({id:room.id+(Y<0?-1:1)}))throw new Error(JSON.stringify({seed,s,mirror,x,y,z,X,Y,Z}))
        if(Y<0)front++
        else far++
      }
      if(mirror)reflected++
      else opaque++
    }
    for(const edge of [0,1])if(!lens.eligible({id:room.id+(edge?1:-1)}))hidden++
    const entries=q?[[q.start.x,q.start.y],[q.finish.x,q.finish.y],...q.frames.map(g=>[g.x,g.y])]:
      [[c.sign*c.turn,15.71],[c.sign*c.far,42.26]]
    for(const [X,Y] of [[room.entry,-.4],[room.exit,room.depth+.4],...entries]){
      const v=X+1.5*(draw()-.5),h=1.66*draw()
      point(v,Y,h,false);point(v,Y,h,true)
    }
    for(const gate of c.crossing?.panes||[]){
      const X=c.sign*(gate.left+(gate.right-gate.left)*draw())
      const Y=15.88+(y<15.88?.19:-.19),Z=gate.bottom+(gate.top-gate.bottom)*draw()
      point(X,Y,Z,false);point(X,Y,Z,true)
    }
    for(let i=0;i<14;i++){
      const X=36*draw()-18,Y=room.depth*draw(),Z=draw()*5.28
      if(lens.screen(X,Y,.476,.663))blocked++
      point(X,Y,Z,false);point(X,Y,Z,true)
    }
  }
}
assert(shots>5000&&opaque>1000&&reflected>1000&&blocked>8000)
assert(partitions>32&&front>84&&far>84&&hidden>1000)
console.log({shots,partitions,front,far,opaque,reflected,hidden,blocked})

