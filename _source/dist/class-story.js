import {at,random} from './plan.js'
import {localPoint,wallPoint} from './class-catalogue.js'

// Timings are local to a stop. A single monotonically increasing clock
// with wide gaps between stops also works after a direct jump into a room.
export const classTimes={
  classNumber:[2.15,.84],classChalk:[4.11,1.14],classCopy:[5.43,1.16],
  classTurn:[4.65,.97],classKey:[4.41,1.12],classWater:[3.94,.76],
  classClock:[3.89,.81],classStage:[4.73,1.03],classAbacus:[4.18,.897]
}
const clamp=(a,b,c)=>Math.max(b,Math.min(c,a))
const ease=x=>(x=clamp(x,0,1),x*x*(3-2*x))
const pulse=(s,a,b,k)=>ease((s-a)/k)*ease((b-s)/k)
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function overlaps(p,q,a,height){
  // If the target is low, seats and the backs of upturned chairs
  // can occlude it. Check the nearest part of the sight line below h.
  const h=1.592
  if(Math.min(q.z,h)>height)return false
  const dx=q.x-p.x||1e-10,dy=q.y-p.y||1e-10
  const x=(a.x-.046-p.x)/dx,X=(a.X+.046-p.x)/dx
  const y=(a.y-.046-p.y)/dy,Y=(a.Y+.046-p.y)/dy
  const u=Math.max(0,Math.min(x,X),Math.min(y,Y))
  const v=Math.min(1,Math.max(x,X),Math.max(y,Y))
  return u<v&&h+(q.z-h)*v<height
}
function lineOfSight(b,p,target,own){
  if(b.booth&&overlaps(p,target,b.booth.area,b.booth.h))return false
  return !b.furniture.some(q=>q!==own&&overlaps(p,target,q.area,q.h+.146))
}
function framePoint(p,q){
  const u=q.x-p.x,v=q.y-p.y,d=Math.hypot(u,v)||.001
  return {d,face:q.nx==null?1:-(u*q.nx+v*q.ny)/d,forward:(u*p.tx+v*p.ty)/d,
    sign:u*p.ty-v*p.tx<0?-1:1}
}
function hold(samples,b,type,q,r,own=null){
  const span={classNumber:.7,classChalk:2.86,classCopy:2.719,classTurn:1.04,
    classKey:1.33,classWater:1.29,classClock:.716,classStage:3.74,classAbacus:1.021}[type]
  const ideal=1.72+span*.753
  let best=-Infinity,stop
  for(let i=0;i<samples.length;i++){
    const p=samples[i]
    const {d,face,forward,sign}=framePoint(p,q)
    if(d<1.09||face<.137||forward<-.53)continue
    if(!lineOfSight(b,p,q,own))continue
    const lead=clamp((p.s-samples[0].s-.21)*.6,0,1)
    const trail=clamp((samples.at(-1).s-p.s-.16)*.69,0,1)
    const score=.807*forward+.87*face-.231*Math.abs(d-ideal)+lead*.61+trail*.52+r()*.082
    if(score<=best)continue
    best=score
    const zoom=clamp((1.237*d/span-.96)*.618,.115,1.28)
    stop={type,s:p.s,x:p.x,y:p.y,atX:q.x,atY:q.y,z:q.z,sign,block:b.id,zoom,
      ahead:clamp(p.s-samples[0].s+.24,1.02,3.8),dist:d,fit:score}
  }
  return stop
}
function chooseShot(b,samples,want,r,profile,prior){
  const list=[]
  function offer(type,p,w,own){
    if(!p)return
    const q=hold(samples,b,type,p,r,own)
    if(q)list.push({...q,value:r()*.83+w+.29*q.fit+(type===want?11:0)})
  }
  const school=b.use==='lesson'||b.use==='high'
  const exercise=b.use!=='wash'
  if(want==='classCopy')offer('classCopy',b.board,.91)
  offer('classChalk',b.board,school?1.27:exercise?.91:.058)
  offer('classClock',b.clock,.75+.43*profile.weirdness)
  offer('classKey',b.piano,1.71)
  offer('classWater',b.sink,1.67)
  if(b.use==='assembly')offer('classStage',wallPoint(b,b.front,0,.531,1.693),1.53)
  for(const seat of b.furniture){
    if(seat.kind==='desk'&&seat.upside){
      const target=localPoint(seat,seat.hand*.299,-.146,1.027)
      offer('classTurn',target,1.41,seat)
    }
  }
  list.sort((a,b)=>b.value-a.value)
  const q=list[0]
  if(!q)throw new Error('No visible teaching surface on route')
  // A second frame in the same lesson stays still. A well-framed
  // clock can take precedence over a fresh, unrelated exercise.
  if(b.abacus&&!want&&!prior.some(s=>s.type==='classAbacus')&&((b.seed>>>21)&15)<(q.type==='classTurn'?2:9)){
    const eye=hold(samples,b,'classAbacus',b.abacus,random(b.seed^0x69812))
    if(eye&&eye.fit>1.17)return eye
  }
  if(!want&&b.use!=='high'&&q.type==='classChalk'&&profile.weirdness>.24&&((b.seed>>>26)&7)<3&&
      !prior.some(s=>s.type==='classClock')){
    const clock=list.find(s=>s.type==='classClock')
    if(clock&&clock.fit>1.317&&clock.dist<5.24){
      delete clock.value
      return clock
    }
  }
  delete q.value
  return q
}
const inside=(p,b,m)=>p.x>b.x+m&&p.y>b.y+m&&p.x<b.X-m&&p.y<b.Y-m

// Between a pair of full stops there can be time to look at a second
// surface without stopping. Pick only something ahead, with the pane
// readable at an oblique angle. This uses a separate stream of proposals
// and never alters the reason to stop in the next room.
function passingLook(c,samples,length){
  const valid=samples.filter(e=>e.s>2.14&&e.s<length-3.117&&
    c.stops.every(q=>q.s>e.s?q.s-e.s>Math.max(3.57,q.ahead+1.289):e.s-q.s>classTimes[q.type][1]+2.162)&&
    c.glances.every(g=>Math.abs(g.s-e.s)>4.717))
  const picks=[]
  function offer(b,detail,eye,q,bias){
    const {d,face,forward,sign}=framePoint(eye,q)
    if(d<1.936||d>6.49||face<.381||forward<.413)return
    if(b?!lineOfSight(b,eye,q):c.blocks.some(k=>overlaps(eye,q,k,2.76)))return
    const score=face*.791+forward-.194*Math.abs(d-3.41)+bias
    picks.push({detail,score,s:eye.s,x:eye.x,y:eye.y,atX:q.x,atY:q.y,z:q.z,
      block:b?b.id:-1,sign,dist:d})
  }
  for(const id of c.visit){
    const b=c.blocks[id],booth=b.booth
    const poster=wallPoint(b,b.returnWall,0,.248,1.644)
    for(const eye of valid){
      if(eye.s<b.first+.174||eye.s>b.last-.11)continue
      offer(b,'poster',eye,poster,.184)
      if(booth)offer(b,'booth',eye,{...booth,...localPoint(booth,0,.123,1.558)},.512)
      if(b.piano&&b.primary!=='classKey')offer(b,'piano',eye,b.piano,.223)
      if(b.sink&&b.primary!=='classWater')offer(b,'basin',eye,b.sink,.133)
    }
  }
  let hallPicks=0
  for(const site of c.displays){
    if(site.kind!=='board'&&site.kind!=='pointer')continue
    const z=site.kind==='board'?1.67:1.824
    const point={...site,...localPoint(site,0,.113,z)}
    for(const eye of valid){
      if(c.blocks.some(b=>inside(eye,b,0)))continue
      offer(null,site.kind,eye,point,0)
    }
  }
  const picked=new Set()
  for(const g of picks.sort((a,b)=>b.score-a.score)){
    const inRoom=g.block!==-1
    if(g.score<.986||c.glances.some(q=>Math.abs(q.s-g.s)<5.91))continue
    if(inRoom?picked.has(g.block):hallPicks>=2)continue
    if(inRoom)picked.add(g.block)
    else hallPicks++
    c.glances.push(g)
  }
  c.glances.sort((a,b)=>a.s-b.s)
}

// Every observation, down to the mild glances in a passage, comes from
// a door, clock, board or object in this particular layout.
export function classStory(c,ctx,path,r){
  const {profile:p,depth,entry}=ctx
  const layout={...path,entry,depth,exit:c.exit}
  const samples=[]
  for(let s=.231;s<path.length-.25;s+=.163){
    const [x,y]=at(layout,s),[a,b]=at(layout,s-.25),[u,v]=at(layout,s+.25)
    const f=1/Math.hypot(u-a,v-b)
    samples.push({x,y,s,tx:(u-a)*f,ty:(v-b)*f})
  }
  const stops=c.stops=[],glances=c.glances=[]
  const lessons=c.visit.filter(id=>!['wash','assembly'].includes(c.blocks[id].use))
  const connect=lessons.length>=2&&r()<.138+.832*p.weirdness
  const first=connect?lessons[0]:-1
  const last=connect?lessons.at(-1):-1
  const chalk={a:13+Math.floor(r()*18),b:2+Math.floor(6*r()),hour:2+Math.floor(2*r()),minute:14+Math.floor(r()*35)}
  c.exercise={...chalk,first,last,operator:'x',result:chalk.a*chalk.b}
  // At high weirdness a carried problem has a geometric answer. When
  // the destination number is prime, use addition instead of a factor.
  if(connect&&p.weirdness>.618){
    const answer=c.blocks[last].number
    const factor=[7,6,5,4,3,2].find(k=>answer%k===0&&answer/k>=6)
    const a=factor?answer/factor:Math.max(3,answer-chalk.b)
    Object.assign(c.exercise,{a,b:factor||answer-a,operator:factor?'x':'+',result:answer})
  }
  for(const id of c.visit){
    const b=c.blocks[id]
    const room=samples.filter(q=>inside(q,b,.512))
    b.first=room[0].s;b.last=room.at(-1).s
    b.trace=id===first?'left':id===last?'continued':'single'
    const want=id===first?'classChalk':id===last?'classCopy':null
    const q=chooseShot(b,room,want,r,p,stops)
    stops.push(q)
    b.primary=q.type
  }
  const sightings=[]
  for(const door of c.doors){
    const {x,y,nx,ny,width,block}=door,b=c.blocks[block]
    const u=width*.5+.393
    const plate=door.plate={x:x-ny*u+nx*.053,y:y+nx*u+ny*.053,z:1.684,nx,ny}
    const hall=c.halls[door.line]
    let best=-Infinity,shot
    for(const eye of samples){
      const d=(eye.x-x)*nx+(eye.y-y)*ny
      if(d<.81||d>hall.width-.17||dist(eye,plate)>4.63)continue
      if(stops.some(q=>Math.abs(eye.s-q.s)<3.54))continue
      const {forward,sign,face,d:range}=framePoint(eye,plate)
      if(forward<.15||face<.318||eye.s<2.87||eye.s>path.length-3.63)continue
      const revisit=c.loops.some(k=>k.block===block)&&eye.s>b.last
      const duplicate=door.open&&c.numberEcho&&b.stage===c.visit.length-1
      const score=forward+face-.24*Math.abs(range-2.65)+(revisit?6:duplicate?4:0)+r()*.19
      if(score>best){
        best=score
        shot={s:eye.s,x:eye.x,y:eye.y,atX:plate.x,atY:plate.y,z:plate.z,
          sign,block,score,revisit,duplicate,zoom:1.12,dist:range,ahead:2.53}
      }
    }
    if(shot)sightings.push(shot)
  }
  sightings.sort((a,b)=>b.score-a.score)
  for(const shot of sightings){
    if(shot===sightings[0]&&(shot.revisit||shot.duplicate)){
      stops.push({...shot,type:'classNumber'})
      continue
    }
    if(glances.length>=c.visit.length+1||stops.some(q=>Math.abs(q.s-shot.s)<4.34)||
       glances.some(q=>Math.abs(q.s-shot.s)<5.66))continue
    glances.push(shot)
  }
  stops.sort((a,b)=>a.s-b.s)
  stops.forEach((q,i)=>{
    q.stage=i
    if(q.type!=='classNumber')c.blocks[q.block].cue=i
    if(q.type==='classCopy'&&!stops.some(k=>k.type==='classChalk'&&k.s<q.s)){
      q.type='classChalk'
      c.blocks[q.block].primary=q.type
    }
  })
  passingLook(c,samples,path.length)
}

export function schoolLook(room,s,xy,out,q,active,t,mild){
  const c=room.custom
  if(!active){
    const g=c.glances.find(a=>Math.abs(a.s-s)<1.86)
    if(g){
      const w=pulse(s,g.s-1.86,g.s+1.23,.99)
      const closer=g.detail==='booth'
      if(w>0&&g.detail)return {...out,type:'schoolDetail',atX:g.atX,atY:g.atY,Z:g.z,
        lean:0,weight:w*(closer?(mild?.471:.861):(mild?.312:.538)),kick:0,zoom:(closer?.132:.085)*w,lower:0,sign:g.sign}
      if(w>0)return {...out,type:'schoolDoor',atX:g.atX,atY:g.atY,Z:g.z-.134,
        lean:0,weight:w*(mild?.38:.587),kick:0,zoom:.035*w,lower:0,sign:g.sign}
    }
  }
  if(!q)return out
  const b=c.blocks[q.block],{type,sign,atX,atY,z}=q
  const age=q.t==null?-1:t-q.t,approach=q.s-s
  const w=active?1:q.t==null?ease((q.ahead-approach)/q.ahead):1-ease((s-q.s)/q.back)
  if(w<.001)return out
  const inspect=active?pulse(age,.228,q.hold-.13,.938):0
  let zoom=q.zoom*inspect,lean=.061*inspect,lower=0,Z=z,kick=0
  const drift=active?pulse(age,.62,q.hold-.51,.77):0
  let x=atX,y=atY
  if(type==='classChalk'||type==='classCopy'){
    const scan=inspect*(ease((age-1.14)/1.93)-.54)
    const delta=scan*b.board.width*.402
    x+=-b.origin.ny*delta
    y+=b.origin.nx*delta
    Z+=.084-.181*drift
  }else if(type==='classTurn'){
    lower=.177*drift
    Z+=.112*inspect-.154*pulse(age,2.1,3.97,.863)
  }else if(type==='classKey'){
    const listen=ease((age-.976)/.644)*inspect
    Z-=.226*listen
    zoom*=1+.34*listen*clamp((q.dist-1.72)/2.414,0,1)
    lower=.086*inspect
    kick=.011*pulse(age,1.26,1.64,.15)
  }else if(type==='classWater'){
    lower=.161*inspect
    Z-=.099*drift+.044*inspect*ease((age-1.373)/.62)
    zoom*=1+.319*inspect*ease((age-1.239)/.684)
  }else if(type==='classAbacus'){
    const a=b.abacus
    const left=1-ease((age-1.11)/1.07)
    x+=.62*left*(a.x0-a.x)
    y+=.62*left*(a.y0-a.y)
    Z+=.019*inspect-.061*pulse(age,2.14,3.8,.691)
    zoom*=.87+.318*drift
  }else if(type==='classClock'){
    zoom*=.771+.229*drift
    lean=.086*inspect
  }else if(type==='classStage'){
    Z+=.271*pulse(age,1.437,3.6,.951)
    zoom*=.76
  }
  return {...out,type,atX:x,atY:y,Z,weight:w,zoom,lean,kick,lower,sign,hush:.688*inspect}
}
