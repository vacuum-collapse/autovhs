import {marketMix,marketPanels} from './promenade-audio.js'
import {overflowMix,overflowPanels} from './overflow-audio.js'
import {linenMix,linenPanels} from './linen-audio.js'
import {gateMix,gatePanels,gateFloor} from './gate-audio.js'
import {poolMix,poolPanels} from './pool-audio.js'
import {theatreMix,theatrePanels,theatreFloor} from './cinema-audio.js'
import {houseMix,housePanels} from './house-audio.js'
import {rampHeight,rampLights} from './ramp.js'
import {swell} from './loading.js'
import {localSound,localMix,localPanels,localFloor} from './partition-sound.js'

const unit=x=>Math.min(1,Math.max(0,x))
function fade(x,a,b){
  const u=unit((x-a)/(b-a))
  return u*u*(3-2*u)
}

// Follow the illuminated lift cage or the moving pools of light inside
// the shaft, using the same clock, angle and bob as the vertex shaders.
export function shaftSource(s,f,c){
  const t=Math.max(0,f.encounter??0)
  if(s.kind==='atrium'||s.kind==='guideShoes')
    return {...s,z:-4.15+5.4*fade(t,.04,2.81)}
  const [along,z]=rampLights(t),a=along/4.86
  return {...s,x:c.centerX+c.sign*4.86*Math.sin(a),y:c.centerY-4.86*Math.cos(a),z}
}

// The listener is inside the glazed bridge. Light from a distant
// gallery is visible through a panel which is missing from collision.
function bridge(f){
  const open=fade(Math.min(f.y-9.5,46.5-f.y),-.83,.94)
  return {space:.32+.177*open,tail:.051+.044*open,roof:2.76,bright:.68+.27*open}
}
function loadingBay(f,r){
  const p=r.custom.arcs[f.y>26?1:0]
  const u=(f.x-p.cx)*p.dx,v=(f.y-p.cy)*p.dy,rho=Math.hypot(u,v)
  const turn=Math.atan2(u,-v)/Math.PI
  const outside=9.62+(p.siding?.width||0)*swell(turn)
  const curve=u>=0&&rho>=4.86&&rho<outside
  const island=p.siding?.width&&turn>=26/64&&turn<=38/64
  const screened=p.siding?.wall==='screens'&&turn<40/64
  const inward=island&&rho>9.441?9.441:screened?4.867:f.z<-.49?-5.62:-4.86
  const outward=island&&rho<8.068?8.068:outside
  const roof=curve?rampHeight(r,f.x,f.y)+3.75:v>=0?.764:v< -9.62?2.76:3.75
  // Both wells continue more than twenty metres below the visible deck.
  const entrance=fade(v,-10.59,-8.22)
  const voidMix=(1-fade(rho,5.63,10.02))*fade(u,-4.75,.69)
  const dock=fade(-u,-2.14,3.54)*fade(v,2.43,5.47)
  return {space:.307+entrance*.301+voidMix*.233+dock*.113,
    tail:.051+entrance*.104+voidMix*.119+dock*.063,roof,bright:.81+entrance*.13,
    arc:curve?p:undefined,rho,inward,outward}
}
// The frames along the loading floor can turn a quarter turn. Work in
// each frame's coordinates. Local -Y is the open side facing the sorter.
function postFrames(f,r,add){
  const c=r.custom,h=f.z+3.2
  if(h<.13||h>3.32)return
  const full=unit(r.profile?.clutter??.5)
  for(const p of c.racks){
    if(p.dx==null){
      if(h>.88&&h<1.99)add(p.x-1.469,p.y+.507*p.dir,2.938,0,(f.y-p.y)*p.dir<0?.39:.74)
      continue
    }
    const {x,y,dx,dy,top}=p
    if(h<.782||h>top)continue
    const u=(f.x-x)*dx+(f.y-y)*dy,v=(f.y-y)*dx-(f.x-x)*dy
    const rim=p.wood?.57:.734
    const board=h<=.839
    const half=board?1.495:1.469
    if(Math.abs(u)>half){
      // Narrow end cheek between the last divider and the back.
      const a=(board?half:1.4775)*Math.sign(u)
      const depth=board?1.076:.502,edge=board?-.538:.02
      add(x+dx*a-dy*edge,y+dy*a+dx*edge,-dy*depth,dx*depth,rim)
      continue
    }
    const face=v<.25
    let d=face?.025:.51,gain=rim
    if(board){
      d=face?-.538:.538
    }else if(face){
      // The guide rails on an inward frame retreat 17 mm per shelf.
      // Stacks of mail damp the return from the backs of the slots.
      const height=(h-.858)/(top-.03-.858)
      const row=Math.min(p.levels-1,Math.floor(p.levels*unit(height)))
      if(p.style==='inward')d+=.017*row
      if(h>.858&&h<top-.03){
        const edge=height*p.levels-row
        const lip=fade(Math.min(edge,1-edge),.014,.14)
        const cavity=.572-.226*full+.066*(12-p.bins)/6
        gain*=1-lip*(1-cavity)
      }
    }
    add(x-half*dx-dy*d,y-half*dy+dx*d,2*half*dx,2*half*dy,gain)
  }
  if(!c.chutes)return
  // The receiving chutes face into the building. At ear height the
  // curved metal bed throws much of the sound upwards. Trace the same
  // Bezier section as the outfeed and weight its horizontal component.
  for(const p of c.chutes){
    const across=Math.abs(p.y-f.y)
    if(across>.623)continue
    const lift=p.long?.164:0
    if(h>2.079+lift){
      if(h<3.171+lift)add(p.x-.154*c.sign,p.y-.622,0,1.244,h<2.875+lift?.297:.71)
    }else if(h>=1.132){
      const a=2.079+lift,b=1.727+lift*.84,d=1.174+lift*.061
      let lo=0,hi=1
      for(let i=0;i<8;i++){
        const t=(lo+hi)*.5,v=1-t
        const z=v*v*v*a+3*v*t*(v*b+t*d)+t*t*t*1.132
        if(z>h)lo=t
        else hi=t
      }
      const t=(lo+hi)*.5,v=1-t
      const w=.496*v+(p.bag?.286:.404)*t
      const u=v*v*v*.152+3*v*t*(v*.463+t*.664)+t*t*t*1.149
      const dz=v*v*(a-b)+2*v*t*(b-d)+t*t*(d-1.132)
      const du=v*v*.311+2*v*t*.201+t*t*.485
      add(p.x-u*c.sign,p.y-w,0,2*w,.739*dz*dz/(dz*dz+du*du))
    }else if(p.bag&&h<.99)add(p.x-1.613*c.sign,p.y-.368,0,.736,.178)
  }
}
function postOffice(f,r){
  const floor=fade(Math.min(f.y-13.23,34-f.y,f.x*r.custom.sign+14),-1.11,1.08)
  const flight=fade(Math.min(f.y-13,42.71-f.y),-1.21,.93)
  const absorb=.4+.6*unit(r.custom.racks.length/18)
  return {space:.24+.193*flight+floor*(.48-.088*absorb),
    tail:.036+.041*flight+floor*(.191-.039*absorb),roof:2.76,
    bright:.35+.561*flight-.14*absorb*floor}
}
export function sectionMix(f,r){
  if(!r)return
  if(f.kind==='narrow'&&r.ceiling){
    const c=r.ceiling,low=fade(Math.min(f.y-c.y,c.Y-f.y),-.61,.63)
    return {space:.278-.148*low,tail:.037-.02*low,roof:2.76+low*(c.z-2.76),bright:.33+.13*low}
  }
  if(!r.custom)return
  if(f.kind==='laundry')return linenMix(f,r.custom)
  if(f.kind==='promenade')return marketMix(f,r)
  if(f.kind==='overflow')return overflowMix(r,f)
  if(f.kind==='concourse')return gateMix(r.custom,f)
  if(f.kind==='cinema')return theatreMix(f,r)
  if(f.kind==='pool')return poolMix(f,r)
  if(f.kind==='house'&&r.custom?.home)return houseMix(f,r)
  if(localSound(f.kind))return localMix(r,f)
  if(f.kind==='atrium')return bridge(f)
  if(f.kind==='ramp')return loadingBay(f,r)
  if(f.kind==='sorting')return postOffice(f,r)
  if(f.kind==='assembly'&&r.custom.stops?.[0]?.type==='projector'){
    const open=fade(Math.min(f.y-4.266,20.25-f.y),-.84,1.12)
    const seats=unit(r.custom.seats.length/72)
    return {space:.28+open*(.173-.065*seats),tail:.045+open*(.068-.031*seats),
      roof:2.76,bright:.36+open*(.273-.229*seats)}
  }
  if(f.kind==='stairs'){
    const [down,up]=r.custom.flights
    const stair=fade(Math.min(f.y-down.top,up.top-f.y),-1.04,1.49)
    const landing=fade(Math.min(f.y-down.base,up.base-f.y),-.76,.93)
    return {space:.26+.217*stair+.148*landing,tail:.038+.058*stair+.054*landing,
      roof:2.76,bright:.32+.32*stair+.23*landing}
  }
}
export function sectionPanels(f,r,mix,add){
  if(f.kind==='laundry')return linenPanels(f,r.custom,add)
  if(f.kind==='promenade')return marketPanels(f,r,mix,add)
  if(f.kind==='overflow')return overflowPanels(r,f,add)
  if(f.kind==='concourse')return gatePanels(r.custom,f,add)
  if(f.kind==='house'&&r.custom.home)return housePanels(f,r,add)
  const c=r.custom
  if(localSound(f.kind))return localPanels(f,r,mix,add)
  if(f.kind==='cinema')theatrePanels(f,c,add)
  else if(f.kind==='pool')poolPanels(f,c,add)
  else if(f.kind==='assembly'&&f.y>=4.266&&f.y<20.08){
    add(c.center-1.28,20.08,2.56,0,.49)
    for(const s of [-1,1])add(c.center+s*1.576,20.04,s*1.927,0,.186)
  }
  else if(f.kind==='atrium'&&f.y>=9.5&&f.y<=46.5){
    for(const [x,y,X,Y] of c.sides)add(x,y,X-x,Y-y,.893)
  }else if(f.kind==='ramp'&&mix.arc){
    const {arc:p,rho}=mix
    // At the island use the face in the listener's own lane. At a bare
    // parapet the extra sound path continues across the open shaft.
    const u=(f.x-p.cx)/rho,v=(f.y-p.cy)/rho
    const radial=(d,g)=>add(p.cx+d*u-v,p.cy+d*v+u,2*v,-2*u,g)
    radial(mix.outward,.94)
    radial(mix.inward,mix.inward>0?.81:.52)
  }else if(f.kind==='sorting'){
    if(f.z>.68&&f.z<2.48)add(r.entry-2.55,13.12,5.1,0,.91)
    postFrames(f,r,add)
  }
}
export function sectionSurface(r,f){
  const c=r.custom
  if(localSound(r.kind))return localFloor(r,f)
  if(r.kind==='cinema')return theatreFloor(c,f)
  if(r.kind==='pool')return 'quarry'
  if(r.kind==='house'&&c?.home)return f&&f.y>=c.split+.16&&f.y<c.end?'linoleum':'carpet'
  if(r.kind==='concourse'&&c)return gateFloor(c,f)
  if(r.kind==='overflow')return 'concrete'
  if(r.kind==='promenade')return r.profile?.material==='wood'?'oak':'stone'
  if(r.kind==='atrium')return 'vinyl'
  if(r.kind==='ramp')return 'concrete'
  if(r.kind==='sorting')return f&&(f.y<13||f.y>46.25)?'carpet':'concrete'
  if(r.kind==='stairs'&&c){
    const [down,up]=c.flights
    if(!f)return 'quarry'
    return f.y<down.top||f.y>up.top?'carpet':f.y<down.base||f.y>up.base?'rubber':'quarry'
  }
}

// The car and guide rollers pass the same joints in order. The upper
// and lower rollers hit the same blemish 2.45 metres apart. On the lower
// road the second axle reaches the same slab joint a little later.
export function shaftCue(r){
  const lift=r.kind==='atrium'
  const cue={x:r.custom.liftX,y:r.custom.liftY,kind:lift?'guideShoes':'axles',id:r.id,shaft:true,mechanical:true,
    span:lift?2.77:2.56,at:lift?.04:0,variant:r.profile?.seed??r.seed,
    level:(lift?1:.82)*(.73+.43*(r.profile?.wear??.43))}
  return shaftSource(cue,{encounter:cue.at},r.custom)
}
export function shaftDrive(cue,n,rate,impulse,wave,rand){
  const lift=cue.kind==='guideShoes'
  const modes=lift?
    [[103,7,.54],[162,8,.35],[319,11,.42],[674,20,.34],[1016,16,.22],[1628,14,.18]]:
    [[71,5,.64],[127,6,.45],[241,4,.38],[459,9,.23],[969,5,.21],[1491,5,.14]]
  const target=lift?.0136:.0133
  const tau=Math.PI*2
  const offset=rand(),run=lift?5.4:7.9,pitch=lift?3.85:3.16
  const spacing=lift?2.45:2.37+.24*rand()
  const contacts=[]
  for(let i=0;i<5;i++){
    const seam=i*pitch+(lift?1.55:.29+.16*rand())
    const joint=.59+.51*rand()
    for(const lead of [0,spacing]){
      const x=lift?seam-lead:seam+lead
      if(x>0&&x<run)contacts.push({x,level:joint*(lead?.81:1)})
    }
  }
  contacts.sort((a,b)=>a.x-b.x)
  let next=0,pressure=0,filtered=0,pitchDrift=0
  const emit=(first,last)=>{
    for(let i=first;i<last;i++){
      const u=i/n,rest=1-u,t=i/rate
      const x=lift?run*u*u*(3-2*u):run*(1-rest**1.54)
      const velocity=lift?4*u*rest:rest**.54
      const spin=offset+x*(lift?1.96:.527)
      const load=Math.sqrt(velocity)*fade(t,0,.051)*fade(cue.span-t,0,.143)
      const rng=rand()-.5
      filtered+=.067*(rng-filtered)
      pitchDrift+=.009*(filtered-pitchDrift)
      let knock=0
      if(next<contacts.length&&x>=contacts[next].x){
        pressure=contacts[next++].level*(lift?.43:.34)
        knock=.13*pressure
      }
      const axle=1+.184*Math.sin(tau*spin)+.097*Math.sin(tau*spin*2.013)
      const chatter=lift?.018*Math.sin(tau*spin*17.27+7.13*pitchDrift):.21*filtered
      const bump=pressure*(.131+.57*rng)
      const patch=.7+.17*Math.sin(13.71*x)+.13*Math.cos(23.62*x+.74)
      impulse[i]=load*(knock+bump+axle*patch*(.049*rng+.138*filtered))
      wave[i]=load*(.24*filtered+chatter+.43*pitchDrift)
      pressure*=lift?.993:.997
    }
  }
  return {emit,target,modes}
}
