import {at} from './plan.js'
import {domesticSeed} from './domestic.js'

// The director gives every recorded incident a separate time window.
// An earlier door stays open when the next television loses its picture.
export const flatTimes={
  flatGate:[5.76,1.173],flatRibbon:[6.81,1.19],flatTV:[4.14,1.904],flatSilver:[4.94,1.524],flatSash:[4.73,1.842],
  flatAlbum:[3.94,1.843],flatPile:[3.83,1.914],flatMissing:[2.64,1.562]
}
const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x))
const pulse=(t,a,b,d)=>ease((t-a)/d)*ease((b-t)/d)
const project=(route,[x,y])=>{
  let best=Infinity,point
  for(let i=1;i<route.path.length;i++){
    const a=route.path[i-1],b=route.path[i]
    const len=b.s-a.s
    const u=Math.max(0,Math.min(1,((b.x-a.x)*(x-a.x)+(b.y-a.y)*(y-a.y))/(len*len)))
    const X=a.x+(b.x-a.x)*u,Y=a.y+(b.y-a.y)*u
    const d=(X-x)**2+(Y-y)**2
    if(d<best){point={x:X,y:Y,s:a.s+u*len};best=d}
  }
  return point
}
// Catch piled furniture at an oblique angle. Look for an earlier
// position on the same line with a little room around the first seat.
function oblique(q,route,mark){
  const {x:X,y:Y,nx,ny}=q.pile
  let best=mark,score=Infinity
  for(let offset=0;offset<=1.56;offset+=.13){
    const s=mark.s-offset
    const [x,y]=at(route,s)
    if(Math.min(x-q.x0,q.x1-x,y-q.y0,q.y1-y)<1.213)continue
    const a=x-X,b=y-Y,d=Math.hypot(a,b)
    const lateral=Math.abs(a*ny-b*nx)/d
    const cost=Math.abs(lateral-.421)+.31*Math.abs(d-3.85)+.038*offset
    if(cost<score){best={s,x,y};score=cost}
  }
  return best
}
export function directApartment(custom,p,route){
  const A=custom.apartment,{rooms,n,links}=A
  const r=domesticSeed(A.seed^0x2a3050c)
  const choose=a=>a[Math.floor(r()*a.length)]
  const single=n<3?0:1+Math.floor((n-2)*r())
  const ribbon=!A.quiet&&A.axis&&n>=3&&p.weirdness>.125
  const gate=A.quiet?-1:ribbon?Math.min(single,n-3):single
  const series=ribbon?rooms.slice(gate,Math.min(n-1,gate+3)).map(q=>links[q.outgoing]):[]
  const views=rooms.filter(q=>q.window?.internal&&q.id!==gate&&!q.annex)
  const nearestGlass=A.home.pattern>.413?views.at(-1):views[0]
  const act=new Set([0,n-1])
  if(gate>=0)act.add(gate)
  if(nearestGlass)act.add(nearestGlass.id)
  if(n>4&&act.size<4)act.add(choose(rooms.slice(1,n-1)).id)
  if(A.mode){
    const first=links[rooms[0].incoming]
    const threshold=project(route,[first.x,first.y])
    const lower=domesticSeed(A.seed^0x9ac4b25)
    const target=lower()<.349?1.031+lower()*1.17:threshold.s+.206+1.226*lower()
    custom.intro=Math.max(.56,Math.min(target,project(route,rooms[0].watch).s-1.294))
  }
  const glances=A.glances=[]
  // A sideways glimpse of a neighbour can happen in mid-stride. Exact
  // timings depend on which optional inspections survive the edit.
  for(const g of links){
    if(!g.branch||!rooms[g.b].flight)continue
    const q=rooms[g.a]
    const mark=project(route,[g.x+g.nx*1.792,g.y+g.ny*1.792])
    if(mark.x<q.x0||mark.x>q.x1||mark.y<q.y0||mark.y>q.y1)continue
    glances.push({...mark,atX:g.x-.751*g.nx,atY:g.y-.751*g.ny,
      z:1.591,sign:g.nx||g.ny})
  }
  let last
  for(let i=0;i<n;i++){
    const q=rooms[i],g=links[q.outgoing]
    let mark=project(route,q.watch)
    const candidates=[]
    const add=(type,a,z)=>{if(a)candidates.push({type,atX:a.x,atY:a.y,z:z??a.z})}
    if(q.pile&&(i===n-1||!rooms[n-1].pile&&last!=='flatPile'))add('flatPile',q.pile)
    if(q===nearestGlass)add('flatSash',q.window,1.395)
    if(q.tv&&q.tv.state!=='off')add('flatTV',q.tv.screen)
    if(!q.print?.gone)add('flatAlbum',q.print)
    if(q.rifts.length)add('flatMissing',q.rifts[0])
    if(q.window&&!q.window.internal)add('flatSash',q.window,1.378)
    add('flatMissing',g,1.217)
    let target
    if(i===gate&&ribbon){
      target={type:'flatRibbon',atX:g.x,atY:g.y,z:1.21}
    }else if(i===gate&&p.weirdness>.106){
      g.kind='pair'
      target={type:'flatGate',atX:g.x,atY:g.y,z:1.04}
    }else if(q===nearestGlass)target=candidates.find(t=>t.type==='flatSash')
    else if(q.pile&&i===n-1)target=candidates[0]
    else if(q.damage>.62&&q.rifts.length&&r()>.39)target=candidates.find(t=>t.type==='flatMissing')
    else if(!i&&q.tv&&r()<.714)target=candidates.find(t=>t.type==='flatTV')
    const eligible=candidates.filter(c=>c.type!==last)
    target=target||choose(eligible.length?eligible.slice(0,3):candidates)
    if(target.type==='flatPile')mark=oblique(q,route,mark)
    const sign=(target.atX-mark.x)*g.ny-(target.atY-mark.y)*g.nx<0?1:-1
    const alt=choose(candidates)
    if(act.has(i)){
      const slot=custom.stops.length
      const cue={...target,...mark,sign,slot,room:i,alt,
        pivot:[g.x,g.y],advance:[g.x-g.nx*1.13,g.y-g.ny*1.13],
        variation:r(),distance:Math.hypot(target.atX-mark.x,target.atY-mark.y)}
      if(target.type==='flatRibbon'){
        cue.leaves=series.map((leaf,index)=>{
          leaf.slot=slot;leaf.kind='pair';leaf.sequence=series.length-index
          return {gateId:leaf.id,x:leaf.x,y:leaf.y,z:.492*leaf.h,sequence:leaf.sequence}
        })
      }
      if(target.type==='flatGate')g.slot=slot
      if(target.type==='flatTV'){
        q.tv.slot=slot
        const lamp=custom.practicals[q.tv.supply]
        lamp[9]='raster'
        lamp[10]=slot
      }
      if(target.type==='flatSash'){
        q.window.slot=slot
        if(q.window.internal)links[q.faces[q.window.wall].gate].slot=slot
      }
      if(target.type==='flatAlbum')q.print.slot=slot
      custom.stops.push(cue)
      q.events.push({kind:target.type,slot,at:slot*120,x:target.atX,y:target.atY,z:target.z,
        ...(cue.leaves?{leaves:cue.leaves}:{})})
      last=target.type
    }else{
      if(!A.mode||!glances.some(a=>Math.abs(a.s-mark.s)<3.73))glances.push({...target,...mark,sign})
    }
  }
}

export function flatDirection(out,custom,s,q,active,t,mild){
  if(!q){
    const p=custom.apartment.glances.find(a=>Math.abs(a.s-s)<1.956)
    if(!p)return out
    const weight=(mild?.52:.76)*pulse(s-p.s,-1.899,1.56,1.19)
    return {...out,weight,atX:p.atX,atY:p.atY,Z:p.z,type:'flatPassing',
      lean:0,kick:0,zoom:.148*weight,lower:0,sign:p.sign}
  }
  const {type,sign,variation:v}=q,d=q.s-s
  const arrival=q.t==null,leaving=!active&&!arrival
  const age=arrival?-1:t-q.t
  let weight=arrival?ease((2.931-d)/2.224):leaving?1-ease((-d/q.back-.16)/.84):1
  let atX=q.atX,atY=q.atY,Z=q.z,zoom=0,lower=0,lean=0,hush=0
  if(type==='flatRibbon'){
    const study=pulse(age,-.74,2.833,1.14)
    const chase=pulse(age,3.892,6.863,1.154)
    const end=q.leaves.at(-1)
    const depth=.741*study+.629*chase
    atX+=(end.x-atX)*depth;atY+=(end.y-atY)*depth
    zoom=(1.174+.62*v)*study+.429*chase
    lower=.073*study
    lean=.118*chase
    hush=pulse(age,.089,4.522,.842)
  }else if(type==='flatGate'){
    const p=pulse(age,.21,2.994,.82)
    const onward=ease((age-3.119)/1.661)
    atX+=(q.advance[0]-atX)*onward
    atY+=(q.advance[1]-atY)*onward
    Z+=.391*onward
    zoom=(.243+.413*v)*p
    lean=.091*p
    hush=.681*p
  }else if(type==='flatTV'){
    const focus=pulse(age,.079,3.718,.819)
    zoom=(.608+.137*q.distance+.331*v)*focus
    lower=.127*focus
    lean=.131*focus
    hush=pulse(age,.792,3.437,.371)
    Z+=.101*ease((age-2.85)/.76)
    if(q.recall!=null){
      const look=pulse(age,1.63,3.682,.718)
      zoom+=(.71+.473*v)*look
      lean+=.097*look
    }
  }else if(type==='flatSilver'){
    // The operator checks whether the room behind the silver changes
    // when the camera moves from one side of the glass to the other.
    const near=pulse(age,.209,4.442,1.058)
    const again=ease((age-1.621)/1.686)
    const shift=(.177-.412*again)*near*sign
    const [nx,ny]=q.axis
    atX-=ny*shift
    atY+=nx*shift
    lean=(.121+.087*again)*near
    lower=.087*again*near
    zoom=(.421+.157*q.distance+.214*v)*near
    hush=.756*near
  }else if(type==='flatSash'){
    const near=pulse(age,.356,4.212,.974)
    atX+=(q.atX-q.x)*.276*near
    atY+=(q.atY-q.y)*.276*near
    Z+=.174*near
    zoom=(.462+.32*v)*near
    lean=.135*near
  }else if(type==='flatAlbum'){
    const w=pulse(age,.066,3.514,.877)
    zoom=(.238+.093*q.distance+.287*v)*w
    lean=.078*w
    Z-=.078*ease((age-1.42)/.51)
  }else if(type==='flatPile'){
    const rising=ease((age-.427)/2.371)
    Z*=.419+.807*rising
    lower=.112*(1-rising)
    zoom=.161*pulse(age,1.327,3.579,.827)
  }else{
    Z-=.319*pulse(age,.157,2.048,.713)
    zoom=.317*pulse(age,.151,2.083,.663)
  }
  if(mild){zoom*=.711;lean*=.48}
  return {...out,type,weight,atX,atY,Z,zoom:zoom*weight,lower:lower*weight,
    lean:lean*weight,hush:hush*weight,kick:0,sign}
}
