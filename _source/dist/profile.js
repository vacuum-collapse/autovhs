import {dyeOrder,hueNames} from './dyes.js'
// Three independent streams. A building has a palette and purchasing habits,
// each room has deviations, and changing one object cannot reroll the next.
function mix32(x){
  x=Math.imul(x^x>>>16,0x7feb352d)
  x=Math.imul(x^x>>>15,0x846ca68b)
  return (x^x>>>16)>>>0
}
// Only an explicit control overrides a roll. The camcorder's previous
// ?clean flag still bypasses tape processing, independently of cleanliness.
export const profileKeys=['cleanliness','age','wear','density','clutter','disorder','rubble',
  'complexity','ornament','lighting','bounce','rays','consistency','weirdness','mixedness','decoherence','drift','zoom','colour','panic']
export const materialNames=['auto','yellow','paint','wood','tile']
export const classicProfile={classic:true,material:'yellow',cleanliness:1,age:.18,wear:.02,
  density:0,clutter:0,disorder:0,rubble:0,complexity:.4,ornament:0,lighting:.75,
  consistency:.97,weirdness:0,mixedness:0,decoherence:0}
export function readControls(query){
  const values=query.has('classic')?{...classicProfile}:{}
  if(query.get('sequence')==='full')values.sequence='full'
  const panicAt=query.get('runAt')
  if(panicAt?.trim()&&Number.isFinite(+panicAt))values.runAt=Math.min(600,Math.max(0,+panicAt))
  const hue=query.get('hue')
  if(hueNames.includes(hue)&&hue!=='auto')values.hue=hue
  const layout=query.get('layout')
  if(layout==='original'||layout==='linked')values.layout=layout
  const material=query.get('material')
  if(material==='auto')delete values.material
  else if(materialNames.includes(material))values.material=material
  for(const key of profileKeys){
    const value=query.get(key)
    if(value==='auto')delete values[key]
    else if(value!==null&&value.trim()!==''&&Number.isFinite(+value))values[key]=Math.max(0,Math.min(1,+value))
  }
  return values
}
export function roomProfile(seed,id,kind,part={},override={}){
  const themes={ferry:'hotel',studio:'house',glasshouse:'school',bowling:'hotel',promenade:'hotel',overflow:'service',cinema:'dispatch',showroom:'house',banquet:'hotel',classrooms:'school',school:'school',pool:'school',stairs:'school',hotel:'hotel',atrium:'hotel',concourse:'hotel',
    enfilade:'house',bathroom:'house',house:'house',sorting:'dispatch',reception:'dispatch',arcade:'dispatch',
    laundry:'service',undercroft:'service',ramp:'service',security:'service',assembly:'service'}
  const theme=part.theme||themes[kind]||'office'
  const bias={office:1,school:2,service:3,house:4,dispatch:5,hotel:6}[theme]
  const family=mix32(seed^Math.imul(part.epoch||0,14581097)^Math.imul(bias,4133443))
  // Layout, condition and contents are separate decisions. Adjacent
  // rooms share an architectural period without sharing a floor plan.
  const original=!!(override.classic||override.layout==='original'||(seed===2592&&!part.epoch))
  const edition=part.edition??(mix32(family^0x4329c358)>>>30)
  const key=mix32(seed^Math.imul(id+17,0x2cab4675)),unit=x=>mix32(x)/4294967296
  const base=n=>unit(family+n),local=n=>unit(key+n)
  const consistency=override.consistency??(.37+.6*base(44))
  const vary=n=>base(n)*consistency+local(n)*(1-consistency)
  // Drift increases toward an exit. Strong violations are local, so
  // a room upside down needn't make the next ten rooms upside down.
  const span=part.span||1,step=part.step||0,progress=span>1?step/(span-1):.34
  const density=override.density??Math.min(1,vary(31)*1.14)
  const weirdness=override.weirdness??Math.min(1,.79*vary(19)+.21*progress)
  const mixedness=override.mixedness??Math.min(1,.64*vary(75)**2+progress*.27)
  const decoherence=override.decoherence??Math.min(1,local(101)**4*(.54+weirdness)+.12*mixedness)
  // Give the extremes some breathing room. A polished floor in an old
  // building and a littered floor in a new one are both valid outcomes.
  const condition=n=>{
    const x=Math.max(0,Math.min(1,(vary(n)-.08)/.84))
    return x*x*(3-2*x)
  }
  return {seed:key,family,theme,density,consistency,weirdness,mixedness,decoherence,span,step,original,edition,
    ...(part.paris?{paris:true,parisIndex:part.parisIndex,parisKey:part.parisKey}:{}),
    ...dyeOrder(override,base,local,weirdness,consistency),
    panic:override.panic??.22,runAt:override.runAt,
    warmth:vary(517),style:base(247),scale:vary(93),zoom:override.zoom??.24,drift:override.drift??(.644+.347*local(1085)),
    cleanliness:override.cleanliness??condition(712),age:override.age??vary(682),
    wear:override.wear??vary(64),clutter:override.clutter??condition(843),
    rubble:override.rubble??(.151+.849*condition(882)),
    disorder:override.disorder??condition(911),complexity:override.complexity??vary(573),
    ornament:override.ornament??vary(672),lighting:override.lighting??(.35+.3*vary(763)),
    bounce:override.bounce??1,rays:override.rays??.58,material:override.material??'auto',classic:!!override.classic}
}
export function dress(room){
  if(!room.id)return
  const p=room.profile
  for(const prop of room.props){
    const seed=mix32(p.seed^Math.imul(Math.round(1000*prop.x),35257)^Math.imul(Math.round(1000*prop.y),977))
    const roll=n=>mix32(seed+n)/4294967296
    // At full and zero settings honour the limit on every piece. Within
    // that range, items on the same desk can have different vintages.
    const varied=(v,n)=>v+Math.min(v,1-v)*.68*(2*roll(n)-1)
    prop.variant={seed,width:.86+.14*(p.consistency*p.scale+(1-p.consistency)*roll(1)),
      fullness:varied(p.clutter,2),age:varied(p.age,3),
      style:roll(4)<p.consistency?p.style:roll(5)}
  }
}
