import {neighbourhoods} from './districts.js'
import {random,openingRooms} from './plan.js'

// Plan one neighbourhood at a time. An episode has a stable material
// family. Only after a run of related spaces can another family take over.
export function itinerary(seed,first,choose,controls={}){
  const dice=random(seed^0xb12c48ad)
  const pick=list=>list[Math.floor(dice()*list.length)]
  if(controls.classic){
    // No set pieces on this reel, including behind the operator.
    const empty=['columns','islands','offices','gallery','archive','switchback','dogleg','reception','narrow','blind']
    let name=choose||'columns',cursor=first
    const next=id=>{
      if(id<first)return 'islands'
      if(id===first)return choose||'columns'
      while(cursor<id){name=pick(empty.filter(k=>k!==name));cursor++}
      return name
    }
    next.part=id=>({theme:'office',epoch:Math.max(0,Math.floor((id-first)/6)),step:Math.max(0,(id-first)%6),span:6})
    return next
  }
  const routes={
    school:['school','pool','stairs'],
    hotel:['hotel','atrium','concourse'],
    service:['security','ramp','undercroft'],
    office:['cubicles','shutter','witness','below'],
    dispatch:['assembly','arcade','sorting','reception'],
    house:['house','bathroom','house']
  }
  const tails={
    school:['gallery','offices','reception','columns'],
    hotel:['reception','gallery','dogleg','narrow'],
    service:['narrow','blind','archive','switchback'],
    office:['islands','offices','dogleg','switchback','blind','columns'],
    dispatch:['archive','reception','offices','columns'],
    house:['gallery','blind','dogleg','offices']
  }
  const names=Object.keys(routes),start=choose||openingRooms[first]
  let theme=names.find(k=>routes[k].includes(start))||(start==='laundry'?'service':'office')
  if(start==='ferry')theme='hotel'
  if(start==='studio')theme='house'
  if(start==='overflow')theme='service'
  if(start==='bowling'||start==='promenade')theme='hotel'
  if(start==='glasshouse'||start==='classrooms')theme='school'
  if(start==='cinema')theme='dispatch'
  if(start==='showroom'||start==='enfilade')theme='house'
  if(start==='cloakroom'||start==='banquet')theme='hotel'
  // Authored chapter order is available for existing tapes and the
  // Original layout. New tapes use connected neighbourhoods instead.
  if(seed!==2592&&controls.layout!=='original')
    return neighbourhoods(seed,first,choose,start,theme,controls)
  const queue=[],parts=new Map(),recent=[]
  let pos=first,epoch=0,bag=[]
  function append(set){
    const sequence=set.filter((k,i)=>k!==(i?set[i-1]:recent.at(-1)))
    sequence.forEach((name,step)=>queue.push({name,part:{theme,epoch,step,span:sequence.length}}))
  }
  const intro=routes[theme],i=intro.indexOf(start)
  // Reproducible hero sequences. Quiet passage and choice points stay
  // on the same side of each change in architecture.
  let initial=start==='lobby'?['lobby','shutter','cubicles','witness','below']:
    start==='ferry'?['ferry','hotel','atrium']:
    start==='studio'?['studio','house','bathroom']:
    start==='glasshouse'?['glasshouse','gallery','library']:
    start==='bowling'?['bowling','promenade','cinema']:
    start==='laundry'?['laundry','dogleg','laundry','narrow','laundry']:
    start==='overflow'?['overflow','gallery','showroom','house']:
    start==='cinema'?['cinema','gallery','hotel']:
    start==='enfilade'?['enfilade','gallery','bathroom','house']:
    start==='showroom'?['showroom','gallery','house']:
    start==='survey'?['survey','columns','forks','offices']:
    start==='cloakroom'?['cloakroom','gallery','hotel']:
    start==='promenade'?['promenade','cinema','gallery']:
    start==='mall'?['mall','showroom','banquet','archive']:
    start==='classrooms'?['classrooms',...pick([['school','pool','stairs'],['library','gallery'],['offices','school'],['school','library']])]:
    start==='library'?['library','gallery','municipal','archive']:
    start==='banquet'?['banquet','hotel','atrium','concourse']:
    start==='municipal'?['municipal','salon','archive','sorting']:
    start==='salon'?['salon','municipal','gallery']:
    start==='forks'?['forks','archive','offices','switchback']:
    start==='bathroom'?['bathroom','house','gallery']:
    start==='concourse'?['concourse','school','pool','stairs']:
    i<0?[start,...(start==='narrow'?['offices','forks']:['forks','reception'])]:intro.slice(i)
  if(initial.length<3&&start!=='sorting')initial.push(pick(tails[theme]))
  if(start!=='concourse'&&start!=='laundry'&&start!=='lobby'&&start!=='forks'){
    if(dice()<.67&&!initial.includes('forks'))initial.push('forks')
    initial.push(pick(tails[theme].filter(k=>!initial.includes(k))))
  }
  append(initial)
  if(start==='concourse')for(let k=1;k<queue.length;k++)queue[k].part.theme='school'
  function refill(){
    if(!bag.length)bag=names.filter(k=>epoch||k!==theme)
    const candidates=bag.filter(k=>k!==theme)
    theme=pick(candidates.length?candidates:bag)
    bag.splice(bag.indexOf(theme),1)
    epoch++
    const coherent=controls.consistency??dice(),cross=controls.mixedness??dice()
    const wing=routes[theme].slice()
    // A counter can sit on the public side of a sorting floor. The
    // flanking rooms belong to an adjacent wing of the same building.
    // Sample variants on their own stream to preserve existing walks.
    const variant=random(seed^Math.imul(epoch,0x5223ef5d))
    if(theme==='office'){
      if(dice()<.51)wing.splice(1,1)
      if(epoch%2===0||dice()<.38)wing.pop()
      if(variant()<.68)wing.splice(1,0,'survey')
    }
    if(theme==='dispatch'){
      if(dice()<.48)wing.shift()
      if(dice()<.29)wing.splice(wing.indexOf('sorting'),1)
      if(variant()<.65)wing.unshift('municipal')
      if(variant()<.28)wing.splice(wing.indexOf('arcade'),1,'salon')
      if(variant()<.52)wing.splice(1,0,'cinema')
    }
    if(theme==='hotel'){
      if(variant()<.61)wing.splice(1,0,'salon')
      if(variant()<.53)wing.splice(wing.indexOf('concourse'),0,'cloakroom')
      if(variant()<.68)wing.splice(1,0,'banquet')
    }
    if(theme==='hotel'&&variant()<.56)wing.splice(1,0,variant()<.52?'mall':'promenade')
    if(theme==='hotel'&&variant()<.54)wing.splice(1,0,'bowling')
    if(theme==='school'&&dice()<.37)wing.splice(2,1)
    if(theme==='school'&&variant()<.56)wing.splice(1,0,'library')
    if(theme==='school'&&variant()<.67)wing.unshift('classrooms')
    if(theme==='school'&&variant()<.51)wing.push('glasshouse')
    if(theme==='service'&&dice()<.36)wing.shift()
    if(theme==='service'&&variant()<.728)wing.splice(1,0,'overflow')
    if(theme==='house'&&dice()<.61)wing.pop()
    if(theme==='house'&&variant()<.686)wing.unshift('showroom')
    // After leaving the family bathroom, the next sitting room may
    // be the start of a whole inaccessible row of flats.
    if(theme==='house'&&variant()<.73){
      if(wing.at(-1)==='house')wing[wing.length-1]='enfilade'
      else wing.push('enfilade')
    }
    if(theme!=='office'&&theme!=='house'&&dice()<.38)wing.reverse()
    if((theme==='service'||theme==='school')&&dice()<.61)wing.push('laundry')
    // Do not perturb the earlier wing variants. A production kitchen
    // can lead into the house it copies, or follow it on another walk.
    if(theme==='house'&&variant()<.65)wing.splice(variant()<.49?0:1,0,'studio')
    if(theme==='hotel'&&variant()<.62)wing.splice(wing.indexOf('concourse')+1,0,'ferry')
    const length=1+Math.floor(2.4*coherent+.93*dice())
    const passages=tails[theme].filter(k=>k!==wing.at(-1))
    if(dice()<.48)passages.push('forks')
    for(let n=0;n<length&&passages.length;n++){
      const eligible=passages.filter(k=>!recent.includes(k))
      const q=pick(eligible.length?eligible:passages)
      passages.splice(passages.indexOf(q),1)
      // Keep at most ten consecutive rooms in one material family,
      // even with both the shopping centre and banquet wing booked.
      if(wing.length<10)wing.push(q)
    }
    // A foreign threshold can foreshadow the next part of the building.
    if(dice()<.38*cross&&wing.length<10)wing.push(pick(['bathroom','laundry','forks','reception']))
    append(wing)
  }
  const record=(id,item)=>{
    parts.set(id,item.part)
    parts.delete(id-6)
    recent.push(item.name)
    if(recent.length>7)recent.shift()
  }
  record(first,queue.shift())
  const next=id=>{
    if(id<first)return undefined
    if(id===first)return choose
    while(pos<id){
      if(!queue.length)refill()
      const item=queue.shift()
      if(item.name===recent.at(-1))continue
      record(++pos,item)
    }
    return recent.at(-1)
  }
  next.part=id=>parts.get(id)
  return next
}
