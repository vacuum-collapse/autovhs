import {marketField} from './promenade-audio.js'
import {gateField} from './gate-audio.js'
import {poolField} from './pool-audio.js'
import {household} from './house-audio.js'
import {cartHead} from './projector-audio.js'
import {cageField} from './palier-audio.js'
import {sectionSurface} from './overlook.js'
import {mallField,mallFloor} from './mall-audio.js'
import {displayFloor} from './showroom-audio.js'
import {specification} from './interiors.js'
import {archiveFloor,archiveField} from './stacks-audio.js'
import {transmission} from './acoustic.js'
import {localSound} from './partition-sound.js'

// The room build already carries a survey of powered fittings and
// mechanical openings. Retain only the compact acoustic sources while
// their room exists, independently of vertex and light-buffer streaming.
const surveys=new WeakMap()
const unit=x=>Math.min(1,Math.max(0,x))
// Match the floor the worker actually drew. Automatic finish choices
// are resolved by the same specification used in the material shader.
export function footSurface(room,f){
  if(!room)return
  const {kind,custom:c,profile:p}=room
  if(kind==='showroom'&&c)return displayFloor(c,f,p?.material)
  const section=sectionSurface(room,f)
  if(section)return section
  if(kind==='library'&&c){
    if(c.branch)return archiveFloor(room,f)
    // After the full turn the path doubles back on itself, reaching
    // a wooden bridge directly over the stone ramp.
    if(f&&f.y>=c.readingEnd)return 'stone'
    if(f&&f.progress>c.front+5.25*c.radius&&f.y>=c.stair.start&&f.y<c.north)
      return f.y<c.stair.end?'stone':'oak'
    return p?.material==='wood'?'oak':p?.material==='paint'?'resin':'stone'
  }
  if(kind==='mall'&&c)return mallFloor(c,f)
  if(kind==='banquet')return c.parquet?'oak':'stone'
  if(kind==='cloakroom')return 'stone'
  if(kind==='salon')return c?.landings&&f?.y>=c.landings.start&&f.y<=c.landings.end?'stone':'oak'
  if(kind==='municipal')return ['stone','tile','oak','resin','linoleum'][c?.floorIndex??0]
  if(kind==='ferry')return f&&f.y>=20.8&&f.y<48.43?'carpet':'resin'
  if(kind==='studio')return f&&f.y>=26.03&&f.y<=35.23?'linoleum':'concrete'
  if(kind==='glasshouse')return 'tile'
  if(kind==='bowling'&&c.club){
    if(f)for(const b of c.club.banks){
      const x=f.x*c.sign-b.x,y=f.y-b.y,u=b.dx*x+b.dy*y
      if(u>=-5.46&&u<=19.844&&Math.abs(b.dx*y-b.dy*x)<=b.w)return 'oak'
    }
    return 'carpet'
  }
  if(kind==='bowling')return f&&f.x*c.sign> -5.46?'oak':'carpet'
  if(kind==='survey')return p?.material==='wood'?'oak':p?.material==='tile'?'tile':'carpet'
  if(c||!room.id||kind==='below')return
  const {stock}=specification(room)
  return stock===3?'oak':stock===2||stock===4?'tile':'carpet'
}
function survey(r){
  if(surveys.has(r))return surveys.get(r)
  const {kind,profile:p={},id,custom:c}=r
  const lights=[],vents=[]
  const air=(x,y,z,level=1,hz=448,motor=.69,spread=1,slats=false)=>{
    if(Number.isFinite(x+y+z))vents.push({x,y,z,level,hz,motor,spread,slats,id})
  }
  for(const l of r.lights||[]){
    if(l.type==='vent')air(l.x,l.y,l.z??2.72,1,448,.69,1,true)
    if(l.type==='hole')air(l.x,l.y,l.z??2.72,.47,257,.27)
  }
  for(const l of r.emitters||r.lights||[]){
    // Small spills of light from screens, daylight and desk lamps
    // are not fluorescent ballasts.
    const highBay=l.practical&&(kind==='bowling'&&l.w===.97||kind==='overflow'&&l.z>=4.5||kind==='school'&&Math.abs(l.z-6.37)<.02||kind==='showroom'&&l.w===.754)
    // A pendant above a sunken road can be below the main datum.
    const lowBay=l.practical&&(kind==='sorting'&&(l.w===.62||l.h===.62||l.h===.591)||kind==='ramp'&&l.w===.53)
    if(!l.energy||l.type==='dead'||!highBay&&!lowBay&&l.practical&&(l.w<.39||l.z<1.92||l.w>.75))continue
    lights.push({x:l.x,y:l.y,z:l.z??2.72,energy:Math.sqrt(l.energy),
      bank:l.practical?-1:l.circuit??Math.floor(l.y/4.8)%4,id})
  }
  if(kind==='ferry'&&c){
    for(const y of [8.52,13.89,18.4])air(-4.81*c.sign,y,2.91,1.33,218,1.11)
    for(const y of [36,41,46])air(-3.9*c.sign,y,1.57,.83,478,.794)
  }else if(kind==='studio'&&c){
    air(-4.976*c.sign,8.73,2.37,1.11,431,.87)
    air(8.13*c.sign,23.41,3.26,.834,314,.59)
    air(3.1*c.sign,54.86,1.28,.742,289,.94)
  }else if(kind==='bowling'&&c){
    if(c.club)for(const [x,y] of c.club.vents)air(x,y,.91,.86,153,.81)
    else for(let i=0;i<7;i+=2)air(18.61*c.sign,8.1+3.3*i,.91,.86,153,.81)
  }else if(kind==='glasshouse'&&c){
    // Fine, diffuse rain on the panes, with a much closer filter pump.
    for(let y=7.5;y<36;y+=6)for(const dir of [-1,1])air(dir*5.96,y,5.63,1.04,1690,.013,1.57)
    air(2.93,21,.39,.883,202,.728)
  }else if(kind==='promenade'&&c){
    marketField(c,id,air,lights)
  }else if(kind==='mall'&&c){
    mallField(c,id,air,lights)
  }else if(kind==='banquet'&&c){
    const {urn,fan}=c
    if(urn)air(urn.x,urn.y,urn.z,1.53,1260,.079)
    if(fan)air(fan.x,fan.y,fan.z,1.79,307,.92)
  }else if(kind==='library'&&c){
    if(c.branch)archiveField(r,air,lights)
    else air(c.centerX,c.centerY,c.dome-.62,1.61,297,.13)
    lights.push({...c.lamp,energy:.54,bank:-1,id,on:96.95})
  }else if(localSound(kind)&&c){
    localSound(kind).fixtures(r,air,lights,vents)
  }else if(kind==='cinema'&&c){
    const {projection:head,gate}=c
    air(head.x,head.y,head.z,.83,367,.59)
    air(gate.x,gate.y,gate.z,.94,419,.79)
  }else if(kind==='assembly'&&c){
    // Air through the lamp chamber continues to cool the machine
    // after the claw has locked and the picture goes dark.
    const head=cartHead(c)
    if(head)air(c.center+.151*head.side,8.532,1.267,.94,566,.81)
  }else if(kind==='house'&&c?.home){
    // Air through the toe grille is local to the refrigerator. Static
    // returns with the snowy picture on the second visit.
    const {fridge,screen,bayFrame}=household(r)
    const p=bayFrame.rebate
    air(p.x,p.y,p.z,.47+.41*(r.profile.wear??.4),593,0)
    if(fridge)air(fridge.x,fridge.y,fridge.z,.98,226,.94)
    if(c.returning)for(const p of screen)
      air(p.x,p.y,p.z,.47/Math.sqrt(screen.length),1950,0)
  }else if(kind==='concourse'&&c){
    gateField(c,air)
  }else if(kind==='survey'&&c){
    for(const [x,y,,,,vent] of c.fixtures||[])if(vent)air(c.c+x,c.cy+y,2.71,.69,506,.43)
    lights.push({...c.lamp,energy:.93,bank:-1,id,cut:31.64})
  }else if(kind==='showroom'&&c){
    if(!r.emitters)for(const tube of c.tubes)if(!tube.dead)
      lights.push({...tube,energy:Math.sqrt(2.19),bank:-1,id})
  }else if(kind==='school'&&c){
    // Two rows of take-off grilles sit below the roof steel. Both
    // corridor walls obstruct the ducts until the listener passes.
    for(const y of [16.82,41.28])for(let i=-5;i<=5;i++){
      const x=i*3.09+.78
      if(c.campus){
        const {x0,C,B}=c.campus,Y=C+c.sign*x
        if(Y<B)air(x0-c.sign*(y-29),Y,6.172,1.41,361,.55)
      }else air(x,y,6.172,1.41,361,.55)
    }
    // The fountain pair shares a single compressor behind its right grille.
    if(!c.campus)air(-9.32*c.sign+.451,50.103,.68,1.23,226,.97)
    if(!r.emitters)for(const l of c.highBays||[])if(l.power)
      lights.push({x:l.x,y:l.y,z:6.37,energy:Math.sqrt(l.power),bank:-1,id})
  }else if(kind==='salon'&&c){
    if(c.landings)cageField(c.landings,air)
    // Wind leaks around the old casement frames at the outer wall.
    const run=c.run??9.68
    for(const dir of [-1,1])air(c.c+c.sign*((c.half??6.26)-.18),
      c.hinge-.14+dir*run*.5,2.1,1.35,728,0)
  }else if(kind==='pool'&&c?.waterCue){
    const {x,y,z}=c.waterCue
    air(x,y,z,1.01,1026,.13)
    poolField(c,air,lights,id)
  }else if(kind==='municipal'&&c){
    air(c.centerX,c.centerY,c.top-.12,2.64,318,.73)
  }else if(kind==='atrium'&&c){
    // Large corner panes have a continuous rebate. Air leaks around
    // the outer gasket rather than originating inside the remote shaft.
    for(const [x,y,X,Y,count] of c.sides)if(count===1)
      air(.5*(x+X),.5*(y+Y),1.08,.75,579,0)
  }else if(kind==='ramp'&&c){
    // Air rising from the service galleries on the two open wells.
    for(const p of c.arcs)for(const theta of [.24,.51,.78]){
      const a=theta*Math.PI
      air(p.cx+p.dx*4.74*Math.sin(a),p.cy-p.dy*4.74*Math.cos(a),-3.86,.94,269,.34)
    }
  }else if(kind==='bathroom'&&c){
    for(const bay of c.bays||[])air(c.c,bay.vanity,2.69,.74,638,.33)
  }
  const tiled=kind==='bathroom'||kind==='pool'||kind==='laundry'
  const high=kind==='promenade'||kind==='overflow'||kind==='school'||kind==='sorting'||kind==='concourse'||kind==='atrium'||kind==='ramp'||kind==='forks'
  const soft=kind==='cinema'||kind==='house'||kind==='hotel'||kind==='salon'
  const wear=p.wear??.4,age=p.age??.45
  const full=(p.density??.52)*(.74+.26*(p.clutter??.5))
  const floor=({stone:1,tile:.91,quarry:.81,oak:.53,resin:.79,linoleum:.38})[footSurface(r)]??0
  const bright=tiled?.93:high?.79:soft?.27:.22+.55*floor
  const absorb=unit(full*(soft?1:tiled||high?.37:.81))
  const cloth=kind==='cloakroom'?c.slots.filter(q=>q.worn).length/c.slots.length:0
  const live=unit(bright*(1-.36*absorb)*(1-.42*cloth))
  const rattle=p.classic?.89:.39+.38*wear+.23*age
  const buzz=kind==='promenade'?.639:kind==='overflow'?.83:kind==='cinema'?.37:kind==='mall'?.69:kind==='showroom'?.86:kind==='banquet'?.51:kind==='cloakroom'?.52:kind==='salon'?.16:kind==='house'?.2:kind==='hotel'?.55:p.classic?1.18:.93
  const colour=kind==='promenade'?.751:kind==='cinema'?.53:kind==='mall'?.82:kind==='showroom'?.74:kind==='banquet'?.7:kind==='library'?.62:kind==='salon'?.44:kind==='house'?.57:kind==='hotel'?.63:kind==='pool'?1.07:1
  const ambience={lights,vents,live,absorb,buzz,rattle,colour}
  const local=localSound(kind)
  if(local){
    ambience.buzz=local.buzz
    ambience.colour=local.colour
  }
  surveys.set(r,ambience)
  return ambience
}
// Add squared contributions from each source. Damage, cell failure,
// ballast circuits and viewpoint then contribute independently. Adjacent
// rooms share an opening. Work in the same coordinates on both sides.
export function roomField(f,rooms){
  const here=rooms.find(r=>r.id===f.id)
  if(!here)return
  let electric=0,pan=0,worn=0,wind=0,right=0,tone=0,drive=0,slats=0,shade=0
  for(const r of rooms){
    let off=0
    if(r.id!==here.id){
      if(r.id===here.id-1&&f.y<9)off=-r.depth
      else if(r.id===here.id+1&&f.y>here.depth-9)off=here.depth
      else continue
    }
    const a=survey(r)
    const local=localSound(r.kind),age=off<0?Infinity:off>0?-1:f.encounter??-1
    for(const p of a.lights){
      if(p.cut!=null&&(!off||local)&&age>=p.cut)continue
      if(p.on!=null&&(off||f.encounter<p.on))continue
      const x=p.x-f.x,y=p.y+off-f.y,z=p.z-(f.z??1.56)
      const d=x*x+y*y+z*z
      const powerDistance=r.kind==='overflow'&&p.z>=4.5?d*.279:d
      if(powerDistance>45)continue
      const power=off||p.bank<0?1:unit(f.power?.[p.bank]??1)
      if(!power)continue
      const path=transmission(p,f,rooms)
      const q=p.energy*a.buzz*power*path.gain*(1-powerDistance/45)/(1.11+powerDistance*.39)
      const w=q*q
      electric+=w;pan+=w*path.pan;worn+=w*a.rattle
    }
    for(const p of a.vents){
      const x=p.x-f.x,y=p.y+off-f.y,z=p.z-(f.z??1.56)
      const d=x*x+y*y+z*z*p.spread
      if(d>81)continue
      const path=transmission(p,f,rooms)
      const q=p.level*path.gain*(1-d/81)/(1+.15*d)*(local?.level?local.level(p,age):1)
      const w=q*q
      wind+=w;right+=w*path.pan;tone+=w*p.hz;drive+=w*p.motor
      if(p.slats){
        // A 1.06 × .438 m return with 14 tilted blades. Project each
        // 18 × 15 mm blade along the mic ray onto its 32 mm pitch.
        // Diffraction at the slot keeps most low air noise audible.
        const tilt=y*z/(z*z+.046)
        const closed=unit(Math.abs(.018+.015*tilt)/.032)
        const side=x*x/(d+.52)
        slats+=w
        shade+=w*(closed+(1-closed)*side)
      }
    }
  }
  const a=survey(here)
  return {
    lamp:unit(Math.sqrt(electric)),lampPan:pan/(electric+.015),rough:worn/(electric+.012),
    draft:unit(Math.sqrt(wind)),ventPan:right/(wind+.02),windHz:(tone+4.4)/(wind+.01),rotor:drive/(wind+.014),
    register:slats/(wind+.013),shade:shade/(wind+.013),absorb:a.absorb,
    air:a.colour*(1-.18*a.absorb),earlyHz:1480+4290*a.live,
    diffuse:a.buzz*(1-.18*a.absorb),live:a.live
  }
}
