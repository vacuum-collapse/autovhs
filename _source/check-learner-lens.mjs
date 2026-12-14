// Compare the draw decisions against individual rays through the real
// doorways, including the mirror view and a manual look past each end.
import assert from 'node:assert/strict'
import {plan,at} from './dist/plan.js'
import {lensPlanes} from './dist/frustum.js'
import {learnerLens} from './dist/learner-lens.js'
import {poolHeight} from './dist/pool.js'
const {abs,min,max,sin,cos}=Math
const n=x=>Math.round(x*1000)/1000
let state=275623
function sample(){
  state=Math.imul(state,1664525)+1013904223>>>0
  return state/4294967296
}
function exposed(planes,U,V,W){
  for(let i=0;i<planes.length;i+=6)
    if(planes[i]*U+planes[i+1]*V+planes[i+2]*W<0)return false
  return true
}
function aperture(c,x,y,z,X,Y,Z){
  for(const gate of c.gates){
    if((y-gate.y)*(Y-gate.y)>=0)continue
    const t=(gate.y-y)/(Y-y)
    const h=z+t*(Z-z)
    if(h<0||h>gate.z||abs(x+(X-x)*t-gate.x)>gate.half)return false
  }
  return true
}
const visits=new Set()
let shots=0,under=0,wet=0,plates=0,opaque=0,reflected=0,doors=0,blocked=0,skips=0
for(let seed=0;seed<186;seed++){
  const room=plan({id:8,seed,entry:16*sample()-8,choose:'pool',part:{span:4,theme:'school',epoch:0,step:seed%3}})
  const c=room.custom
  if(!c.learner)continue
  room.offset=24*sample()-12
  const g=c.tunnel
  visits.add(seed)
  for(let s=.38;s<room.length;s+=1.38){
    const [x,y]=at(room,s)
    const z=poolHeight(room,x,y)+1.146+.558*sample()
    const yaw=sample()*6.283,pitch=sample()*1.97-.96,roll=.185*(sample()-.5)
    const a=sin(yaw),b=cos(yaw),j=sin(pitch),d=cos(pitch),e=sin(roll),f=cos(roll)
    const planes=lensPlanes([a*d,b*d,j],[b*f-a*j*e,-a*f-b*j*e,d*e],[-a*j*f-b*e,-b*j*f+a*e,d*f],
      .579+3.4*sample(),1.1+3.67*sample())
    const frame={x,y:y+room.offset,z,id:room.id}
    const lens=learnerLens(frame,[room],planes)
    shots++
    if(lens.buried){
      assert.ok(z<g.zTop&&y>g.A&&y<g.B&&x>g.l&&x<g.r)
      under++
    }
    if(!lens.water)skips++
    function point(X,Y,Z,kind,mirror){
      const U=X-x,V=Y-y,W=(mirror?.084-Z:Z)-z
      if(!exposed(planes,U,V,W)||!aperture(c,x,y,mirror?.084-z:z,X,Y,Z))return
      // Embed the point in a randomly offset frustum run which contains
      // it. This should survive even with an interior corner behind the gate.
      const hx=sample()*1.788,hy=sample()*2.68
      const cx=X+hx*(sample()*2-1),cy=Y+hy*(sample()*2-1)
      assert.ok(!lens.screen(cx,cy,hx,hy),[seed,n(s),kind,mirror].join(' '))
      if(Y<0||Y>room.depth){
        doors++
        assert.ok(lens.eligible({id:room.id+(Y<0?-1:1)}))
      }
      if(kind>0){
        assert.ok(lens.water)
        if(kind===1)wet++
        else plates++
      }else if(mirror)reflected++
      else opaque++
    }
    for(const [l,a,r,b] of c.wet){
      point(l,a,.042,1,false);point(r,b,.042,1,false)
      point(l+(r-l)*sample(),a+(b-a)*sample(),.042,1,false)
    }
    for(const p of c.glass){
      point(p.x,p.a,p.z,2,false);point(p.x,p.b,p.Z,2,false)
      point(p.x,p.y,(p.z+p.Z)*.5,2,false)
    }
    for(const gate of c.gates){
      const X=gate.x+(sample()*2-1)*gate.half
      const Y=gate.y+(gate.y>y?.18:-.18)
      const Z=.104+sample()*2.03
      point(X,Y,Z,0,false);point(X,Y,Z,0,true)
    }
    for(let i=0;i<11;i++){
      const X=24*sample()-12,Y=room.depth*sample(),Z=sample()*5.28
      if(lens.screen(X,Y,.476,.663))blocked++
      point(X,Y,Z,0,false);point(X,Y,Z,0,true)
    }
  }
}
assert.ok(shots>5000&&under>420&&wet>1000&&plates>2000&&doors>160&&skips>1000)
assert.ok(opaque>1000&&reflected>1000&&blocked>8000)
console.log('Pass',{seeds:visits.size,shots,under,wet,plates,doors,opaque,reflected,skips,blocked})

