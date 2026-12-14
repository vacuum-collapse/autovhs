import {stacksHeight,stacksZone,stacksCeiling} from './stacks-plan.js'

const {min,max,abs,sin,cos,PI}=Math
const clip=x=>max(0,min(1,x))
function ease(t,a,b){
  const u=clip((t-a)/(b-a))
  return u*u*(3-2*u)
}
const absorptance={carpet:.36,tile:.034,stone:.037,resin:.083,paving:.062,glass:.041,oak:.112}
const surveys=new WeakMap()
function read(c){
  let map=surveys.get(c)
  if(map)return map
  const stairs=c.stairs.map(s=>({...s,lower:min(s.start,s.end),upper:max(s.start,s.end)}))
  const rooms=c.rooms.map(q=>{
    const stair=stairs.find(p=>p.name===q.name)
    const w=q.x1-q.x0,d=q.y1-q.y0
    // A tall well with a pitched roof has less air above it than a box
    // of the same height. A return from its soffit is still much closer.
    const well=c.link&&q.name==='court'
    const h=well?.5*(q.roof+c.link.roof):stair?stair.cover:q.roof-q.z
    const width=well?c.link.a+c.link.b:w
    const inside=p=>p.x>=q.x0-.13&&p.x<=q.x1+.13&&p.y>=q.y0-.13&&p.y<=q.y1+.13&&abs(p.z-q.z)<.41
    let books=0
    for(const p of c.shelves)if(inside(p))books+=2.057*p.width*(p.occupied?.367:.136)
    for(const p of c.cases)if(inside(p))books+=p.width*(p.open?.83:.44)
    const soft=c.seats.filter(inside).length*.89
    const floor=absorptance[q.material]??.072
    const area=width*d,wall=2*h*(width+d)
    const a=area*(floor+(q.link?.056:.177))+wall*(q.link?.063:.129)+books+soft
    const seconds=.161*area*h/a
    const live=clip((seconds-.43)/2.41)
    const brightness=clip(.894-.77*floor-.43*clip(books/(.314*wall)))
    return {q,stair,space:.234+.566*live,tail:.038+.181*live,bright:brightness}
  })
  const sides=[]
  for(const p of c.partitions){
    if(p.kind==='wall')continue
    const pane=p.kind==='glass'
    // The backs of the iron stacks are already in the wall survey.
    const blocked=p.kind==='stacks'&&p.finish==='roller'
    const a=p.x2-p.x1,b=p.y2-p.y1
    sides.push({x:p.x1,y:p.y1,z:p.z,top:p.top,a,b,pane,blocked,
      level:pane?.851:p.finish==='metal'?.526:blocked?.66:.43})
  }
  map={rooms,stairs,sides,slabs:c.slabs.filter(p=>p.underside)}
  surveys.set(c,map)
  return map
}
export function archiveFloor(r,f){
  if(!f)return 'tile'
  const {x,y,progress:s}=f
  const c=r.custom
  for(const p of read(c).stairs){
    if(abs(x-p.x)>p.w||y<p.lower-.1||y>p.upper+.1)continue
    if(!p.open||stacksHeight(r,x,y,s)>.016)return 'stone'
  }
  // The glass panels and iron grid are structural. A finish override
  // changes the adjoining floors without covering the light well.
  const q=stacksZone(r,x,y,s)
  if(!q)return 'stone'
  if(q.name==='glass walk')return 'glass'
  return q.material==='paving'?'concrete':q.material
}
export function archiveMix(r,f){
  const {x,y,progress:s}=f
  const c=r.custom,z=stacksHeight(r,x,y,s)
  const map=read(c)
  let weight=.037,space=.32*weight,tail=.056*weight,bright=.65*weight
  const collect=(w,a,b,v)=>{
    weight+=w;space+=w*a;tail+=w*b;bright+=w*v
  }
  // Resolve overlapping plans at the true elevation. Crossfade through
  // the opening while measuring the first return to the exact ceiling.
  for(const p of map.rooms){
    const q=p.q
    let edge=min(x-q.x0,q.x1-x,y-q.y0,q.y1-y)
    if(edge<-.88)continue
    if(q.link)edge=min(edge,c.link.h-abs(y-c.link.mid-c.sign*c.link.slope*(x-c.centerX)))
    const floor=p.stair?1:1-ease(abs(z-q.z),.14,2.38)
    collect(ease(edge,-.88,.88)*floor,p.space,p.tail,p.bright)
  }
  for(const stair of map.stairs)if(stair.open){
    const edge=min(stair.w-abs(x-stair.x),y-stair.lower,stair.upper-y)
    if(edge>-.98)collect(1.42*ease(edge,-.98,.653),.511,.117,.729)
  }
  return {space:space/weight,tail:tail/weight,bright:bright/weight,
    roof:stacksCeiling(r,x,y,s)}
}
export function archivePanels(f,c,add){
  for(const p of read(c).sides)
    if(f.z>=p.z&&f.z<p.top)add(p.x,p.y,p.a,p.b,p.level)
}
// Plane intersection in the actual span of the inclined glass passage.
// A high reading light in another storey only leaks through an aperture.
// The glass and the volumes in the cases filter the bright edge first.
export function archivePath(c,f,dx,dy,dz){
  const map=read(c)
  let loss=0,glass=0
  if(abs(dz)>.01){
    for(const p of map.slabs){
      const t=(p.z-.5*p.depth-f.z)/dz
      if(t<=.001||t>=.993)continue
      const x=f.x+t*dx,y=f.y+t*dy
      if(x<p.x0||x>p.x1||y<p.y0||y>p.y1)continue
      if(p.link&&abs(y-p.intercept-p.slope*(x-c.centerX))>p.h)continue
      loss+=1.17
      break
    }
  }
  for(const p of map.sides){
    if(p.blocked)continue
    const den=dx*p.b-dy*p.a
    if(abs(den)<1e-8)continue
    const a=p.x-f.x,b=p.y-f.y,t=(a*p.b-b*p.a)/den
    if(t<=.001||t>=.993)continue
    const u=(a*dy-b*dx)/den,h=f.z+t*dz
    if(u<0||u>=1||h<p.z||h>p.top)continue
    if(p.pane)glass=1-(1-glass)*.394
    else loss+=.49
  }
  return {loss,glass}
}
export function archiveField(r,air,lights){
  const {id,custom:c}=r
  // Basement strips are below the building datum. Read their switches
  // and fixture positions directly, including failed lamps.
  lights.length=0
  for(const p of c.fixtures){
    if(p.kind==='strip'&&p.power>.001)
      lights.push({x:p.x,y:p.y,z:p.z,energy:Math.sqrt(p.power),bank:-1,id})
    if(p.kind==='pavement')air(p.x,p.y,p.z,.81,172,.071)
    if(p.kind==='window')air(p.x,p.y,p.z,.89,317,.068)
  }
  if(c.link){
    const q=c.link
    for(const k of [-.78,.78]){
      const x=.5*k*(q.a+q.b)
      air(c.centerX+c.sign*x,q.mid+q.slope*x+k*q.h,c.deck+1.963,.648,624,.0)
    }
  }
  if(c.annex){
    const p=c.annex
    air(c.centerX+c.sign*2.85,p.door-.09,2.164,1.31,213,.24)
  }
}

// Fundamental of a simply supported opaline pane. The clear span omits
// the angle iron at both edges. A step over an iron member gives less
// glass flex, then a short contact in the frame below the pane.
export function archivePane(v,x,y){
  const {rows,columns,half,center,thickness,joint}=v.panes
  const w=2*half/columns,d=(v.finish-v.end)/rows
  const u=(x-center+half)/w,a=(y-v.end)/d
  const sx=abs(sin(PI*u)),sy=abs(sin(PI*a))
  const bend=thickness*Math.sqrt(70e9/(12*2490*(1-.22*.22)))
  const hz=.5*PI*bend*((w-joint)**-2+(d-joint)**-2)
  const edge=min(w*abs(u-Math.round(u)),d*abs(a-Math.round(a)))
  return {hz,level:sx*sy,iron:1-ease(edge,joint*.5,.087)}
}
export function archiveStep(c,f,t,sign,heel,tip,toe,foot,{ring,rush,dry}){
  const x=f.x+.118*sign*cos(f.yaw),y=f.y-.118*sign*sin(f.yaw)
  const p=archivePane(c.vault,x,y)
  const q=archivePane(c.vault,x+.164*sin(f.yaw),y+.164*cos(f.yaw))
  const sharp=max(p.iron,q.iron)
  const offset=(abs(x*37+y*41)%4)
  rush(t+.002,2316,674,1.02,.124*heel,.004,.161,foot,dry,offset)
  ring(t+.009,p.hz,p.hz*.999,.032*heel*(.194+.806*p.level),.259,foot,dry,.004)
  ring(t+.012,139,112,.031*heel,.318,-foot,dry,.013)
  ring(t+toe+.002,q.hz,q.hz*.997,.019*tip*(.112+.888*q.level),.194,foot,dry,.003)
  if(sharp>.093)ring(t+.008,1216,1173,.012*heel*sharp,.143,foot,dry,.002)
}

// Follow a point 360 mm from the fold. Fore-edge curl and rebound
// use the same angular integration as the broad sheet in the vertex pass.
export function editionPoint(p,t){
  const u=.36/.432,v=.5
  const a=ease(t,1.27,3.06),w=sin(PI*a)
  const fore=ease(t,.89,1.43)*(1-ease(t,1.42,2.29)),tail=max(0,t-3.06)
  const beta=3.1324*a+w*(.206*v-.081)-.087*sin(18.9*tail)*Math.exp(-9.1*tail)
  const arc=u*((.911-.339*v)*w+.369*fore*u)
  const h=.36*(1-arc*arc/24+arc**4/1920),reach=h*sin(beta+.5*arc)
  return {x:p.x+h*cos(beta+.5*arc),y:p.y-.539632*reach,z:p.z+.841901*reach}
}

// Tensile creases travel from the lifting corner to the spine. A sheet
// with one hard crease produces groups of rasping releases. The broad
// landing and the small rebound also set the sloping oak rest in motion.
export function editionDrive(q,rate,impulse,wave,rng){
  const modes=[[183,4,.34],[271,5,.31],[531,5,.38],[1235,6,.49],
    [2118,5,.45],[3147,5,.36],[4463,4,.29]]
  const target=.0101,packets=[]
  const group=(t,spread,count,gain,length)=>{
    for(let i=0;i<count;i++){
      const start=t+spread*(rng()+rng()-1)
      packets.push({start,span:length*(.29+1.11*rng()),a:gain*(.24+.76*rng()**2)})
    }
  }
  group(1.074,.146,13,.058,.053)
  group(1.338,.084,11,.074,.043)
  for(let i=0;i<9;i++){
    const t=1.48+i*.153+.079*rng()
    group(t,.127,4,.027+.072*rng(),.131)
  }
  group(2.943,.131,11,.079,.063)
  group(3.094,.061,17,.084,.093)
  group(3.265,.046,10,.065,.044)
  packets.sort((a,b)=>a.start-b.start)
  let k=0,prior=0,low=0,air=0
  const active=[]
  const emit=(first,last)=>{
    for(let i=first;i<last;i++){
      const t=i/rate+q.at-288,n=rng()-.5
      const u=ease(t,1.27,3.06)
      let load=.019*sin(PI*u)+.014*ease(t,.89,1.26)*(1-ease(t,1.26,1.57))
      while(k<packets.length&&t>=packets[k].start)active.push(packets[k++])
      for(let j=active.length-1;j>=0;j--){
        const p=active[j],v=(t-p.start)/p.span
        if(v>=1){active.splice(j,1);continue}
        load+=p.a*min(1,v*8)*(1-v)**2
      }
      const slap=1/(1+((t-3.108)/.021)**2)
      const bow=sin(PI*u)
      low+=.296*(n-low);air+=.018*(low-air)
      impulse[i]=load*(.52*n+.23*low+.478*(n-prior))+.137*slap*(low+air)
      wave[i]=load*(.31*(n-prior)+.81*low)+.173*slap*(air+low)+.061*bow*air
      prior=n
    }
  }
  return {emit,target,modes}
}
