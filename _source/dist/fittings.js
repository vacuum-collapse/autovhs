import {plan,random,clamp} from './plan.js'
import {deskLight} from './contents.js'
import {sheetSite} from './loose-sheet.js'

// Both fast cueing and the mesh worker need the same mounted sources,
// broken fluorescent banks and practical lamps. No vertices are created
// here. The lamp list drives exposure and where the operator will look.
export function lightPlan(spec){
  if(spec.id===0&&!spec.choose)spec={...spec,seed:2578}
  const room=plan(spec),{lights,props,depth,custom,width}=room
  const roll=random(spec.seed^Math.imul(spec.id+1,81233))
  const pool=room.kind==='pool',hotel=room.kind==='hotel'
  // The number of fittings varies considerably. Ballasts share a bank,
  // so a dead circuit leaves a pool of shadow across several bays.
  const bank=Array.from({length:42},()=>roll())
  // Photometric dimming operates on actual emitters. Leave a small
  // amount of emergency power so the darkest route remains passable.
  const level=room.id===0&&spec.controls?.lighting==null?1:2**(2.6*(room.profile.lighting-.5))
  const live=[]
  for(const p of lights){
    if(!p.energy)continue
    const ix=Math.floor((p.x+width)/4.8),iy=Math.floor(p.y/4.8)
    const voltage=bank[(iy*5+ix)%bank.length]
    const protectedLight=p.fixed||room.sight&&Math.abs(p.y-16.5)<2.41
    if(room.id!==0&&!protectedLight){
      let broken=voltage<.175&&roll()<.88 || roll()<.085
      if(pool&&custom.shafts.some(q=>Math.hypot(p.x-q.x,p.y-q.y)<2.38))broken=true
      if(hotel&&p.y>custom.lobbyStart&&p.y<custom.lobbyEnd&&Math.abs(p.x-custom.c)>1.16)broken=true
      if(broken){p.type='dead';p.energy=0;continue}
      p.energy*=(.62+.38*voltage)*(hotel?.65:pool?(custom.night?.33:.63):.94)
    }
    p.energy*=level
    p.circuit=Math.floor(p.y/4.8)%4
    if(!protectedLight&&room.id!==0)p.warm=.39*p.warm+.61*room.profile.warmth
    const tone=p.warm
    live.push({...p,r:1.034+.18*(tone-.44),g:1.022,b:.85-.35*(tone-.43),w:.49,h:.225})
  }
  const lamp=(x,y,z,energy,r,g,b,w=.115,h=.115,beam,slot)=>{
    const source={x,y,z,energy:energy*level,r,g,b,w,h,practical:true}
    if(beam==='raster')source.raster=slot
    else if(beam)source.beam=beam
    live.push(source)
  }
  for(const args of custom?.practicals||[])lamp(...args)
  if(hotel){
    // Match the source to the centre of each pleated diffuser.
    for(const p of custom.lamps)if(p.lit)lamp(p.x,p.y,1.525,.84,1.36,.792,.417,.2,.2)
    for(const p of custom.suite)if(p.lit)lamp(p.x-.177*Math.sin(p.a),p.y+.95*Math.sin(p.a),1.608,.29,1.39,.81,.39,.075,.096)
  }
  for(const p of props)if(p.type==='monitor')lamp(p.x-.34*Math.sin(p.a),p.y-.34*Math.cos(p.a),1.14,.034,.34,1,.91)
  for(const p of props)if(p.type==='desk'&&room.id!==0){
    const source=deskLight(p)
    if(source)lamp(...source,p.upside?'inverted':'banker')
  }
  const density=clamp(1.13-Math.max(0,live.length*25/depth-25)*.008,.56,1)
  room.emitters=live
  const sheet=sheetSite(room)
  if(sheet)room.looseSheet=sheet
  return {room,level,density}
}
