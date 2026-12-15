import {random} from './plan.js'

// Each line lists uses that might plausibly occupy a building together.
// No ordering is implied. A records office, for example, can belong to
// a town hall, a sorting floor, or a school. A wing is assembled from
// neighbours of the last place we saw, in the chosen building's idiom.
const groups={
  office:[
    'reception offices cubicles survey archive gallery columns',
    'shutter witness below cubicles narrow blind offices',
    'islands columns dogleg switchback offices blind archive',
    'survey municipal salon library reception archive cubicles'
  ],
  dispatch:[
    'municipal sorting reception survey offices archive',
    'arcade assembly cinema library gallery municipal',
    'sorting undercroft security arcade archive narrow',
    'salon survey municipal cloakroom columns assembly'
  ],
  school:[
    'school pool stairs classrooms laundry reception',
    'classrooms library offices assembly archive school',
    'glasshouse classrooms gallery pool library columns',
    'pool school bowling cloakroom stairs assembly glasshouse'
  ],
  hotel:[
    'hotel banquet cloakroom atrium salon reception',
    'atrium concourse ferry hotel overflow narrow',
    'promenade cinema mall bowling atrium showroom',
    'hotel laundry cloakroom banquet pool stairs'
  ],
  service:[
    'ramp undercroft security stairs narrow switchback',
    'overflow ramp sorting security archive shutter',
    'laundry undercroft blind stairs bathroom pool',
    'security shutter below witness dogleg narrow assembly'
  ],
  house:[
    'house bathroom enfilade salon gallery',
    'studio house showroom survey offices dogleg',
    'enfilade salon bathroom laundry house narrow',
    'showroom house mall studio blind reception'
  ]
}
const linked=[
  'shutter witness below undercroft',
  'gallery salon enfilade library',
  'offices archive cubicles survey',
  'hotel atrium banquet cloakroom',
  'sorting municipal archive reception',
  'stairs ramp below blind',
  'house bathroom laundry',
  'studio house showroom extension',
  'cinema assembly classrooms',
  'security ramp overflow',
  'assembly arcade survey cinema',
  'concourse ferry hotel overflow',
  'promenade mall bowling cinema',
  'library glasshouse gallery classrooms',
  'school pool stairs cloakroom',
  'hotel house salon bathroom',
  'stairs narrow dogleg shutter',
  'offices columns islands switchback',
  'archive sorting security undercroft'
].map(g=>g.split(' '))
const families=Object.keys(groups)
const plans={},all={}
for(const k of families){
  plans[k]=groups[k].map(list=>list.split(' '))
  all[k]=[...new Set(plans[k].flat())]
}
const alias=k=>k==='extension'?'cubicles':k==='security'?'assembly':k
const flat=k=>k==='salon'||k==='enfilade'
const related=(a,b)=>linked.some(set=>set.includes(a)&&set.includes(b))

export function neighbourhoods(seed,first,choose,start,openingTheme,controls){
  const turn=random(seed^0x726f7574),draw=random(seed^0x6169736c),flats=random(seed^0x6772656e)
  const pick=(a,r=draw)=>a[Math.floor(a.length*r())]
  const decide=(items,weight,r=draw)=>{
    const weights=items.map(weight)
    let target=r()*weights.reduce((a,b)=>a+b,0)
    for(let i=0;i<items.length;i++){
      target-=weights[i]
      if(target<0)return items[i]
    }
    return items.at(-1)
  }
  // Preserve the longer Paris openings. Four linked sections usually
  // take a little over two minutes at a walk. Even the most consistent
  // building has an exit, followed by a change of use.
  const longVisit=flat(start)&&(flats()<.134||controls.consistency===1&&controls.mixedness===0)
  const parts=new Map(),history=[],pending=[],editions={}
  let nextId=first,epoch=-1,theme=openingTheme
  let bag=families.filter(k=>k!==openingTheme)
  const last=()=>history.at(-1)
  function changeWing(){
    if(!bag.length)bag=families.slice()
    const choices=bag.filter(k=>k!==theme)
    const next=decide(choices.length?choices:bag,k=>1+Number(all[k].includes(last()))*1.52,turn)
    bag.splice(bag.indexOf(next),1)
    return next
  }
  function edition(entrance){
    const choices=plans[theme].map((p,i)=>i).filter(i=>editions[theme]!==i)
    const close=choices.filter(i=>plans[theme][i].includes(entrance))
    const selected=pick(close.length&&turn()<.78?close:choices,turn)
    editions[theme]=selected
    return selected
  }
  function fill(){
    const initial=++epoch===0
    const old=theme
    if(!initial)theme=changeWing()
    const same=controls.consistency??(.17+.79*turn())
    const blend=controls.mixedness??(.11+.61*turn())
    const firstDoor=initial?start:null
    const recentFlat=history.slice(-3).some(flat)
    const Paris=initial?longVisit||flat(start)&&flats()<.62:
      (theme==='house'||theme==='office')&&flats()<(theme==='house'?.215:.046)&&!recentFlat
    const duration=Paris?flats():0
    const size=Paris?(initial&&longVisit||duration>.58?4:duration>.16?3:2):
      2+Math.floor(2.77*turn()+3.57*same)
    const wing=[]
    const push=(name,extras)=>wing.push({name,part:extras||{}})
    if(Paris){
      const flatKey=1+Math.floor(flats()*0x7ffffffe)
      const flatEdition=edition(firstDoor||'salon')
      let flatNumber=0,previousType,streak=0
      while(wing.length<size){
        // A whole suite can lead to another suite. Avoid a recognisable
        // alternation between the offices and the furnished apartments.
        let name=flats()<.56?'salon':'enfilade'
        if(!flatNumber&&firstDoor)name=firstDoor
        if(streak===2&&name===previousType)name=name==='salon'?'enfilade':'salon'
        streak=name===previousType?streak+1:1
        previousType=name
        push(name,{paris:true,parisIndex:flatNumber++,parisKey:flatKey,edition:flatEdition})
      }
    }else{
      const style=edition(firstDoor||last()),core=plans[theme][style]
      const guest=pick(families.filter(k=>k!==theme))
      const familiar=all[theme]
      const cross=all[guest].filter(k=>!familiar.includes(k))
      if(firstDoor)push(firstDoor)
      if(!initial&&blend>0&&turn()<.047+blend*.45&&!history.slice(-6).includes('forks')){
        // A live change of use. The old fittings turn into those of
        // the next wing halfway across the crossing. Most joins cut
        // straight from one use to another without a transitional room.
        push('forks',{seam:{from:old,to:theme}})
      }
      while(wing.length<size){
        const sequence=wing.map(v=>v.name)
        const prev=sequence.at(-1)||last()
        const used=k=>sequence.some(q=>alias(q)===alias(k))
        const options=new Set(familiar)
        if(blend>0&&draw()<blend*.49)for(const k of cross)options.add(k)
        if(!history.slice(-6).includes('forks')&&!used('forks')&&draw()<.16)options.add('forks')
        // Don't send the operator straight back through an apartment
        // door on the next landing, even on a mixed floor.
        let choices=[...options].filter(k=>alias(k)!==alias(prev)&&!used(k)&&
          !(flat(k)&&history.concat(sequence).slice(-3).some(flat)))
        const recent=history.slice(-4)
        const fresh=choices.filter(k=>!recent.some(q=>alias(q)===alias(k)))
        if(fresh.length>=3)choices=fresh
        const score=k=>{
          const main=core.includes(k)
          let w=main?1.54+3.46*same:familiar.includes(k)?.97:.37+1.12*blend
          if(related(prev,k))w*=1.83
          if(k==='forks')w=2.3
          if(history.includes(k))w*=.37
          if(k==='below'||k==='witness')w*=.43
          if(wantDoor(prev,k))w*=2.6
          return w
        }
        let name=decide(choices,score)
        // The studio's copied kitchen can have a real one behind it.
        // On some visits the family bathroom leads straight back into
        // the flat, or the same laundry shows up after an intervening room.
        if(prev==='studio'&&!used('house')&&draw()<.69)name='house'
        if(prev==='bathroom'&&sequence.at(-2)==='house'&&draw()<.61)name='house'
        if(sequence.at(-2)==='laundry'&&sequence[0]==='laundry'&&draw()<.53)name='laundry'
        push(name)
      }
      for(const q of wing)q.part.edition=style
    }
    for(const [step,item] of wing.entries()){
      Object.assign(item.part,{epoch,step,span:wing.length,theme})
      pending.push(item)
    }
  }
  function advance(){
    if(!pending.length)fill()
    const item=pending.shift()
    parts.set(nextId,item)
    parts.delete(nextId-6)
    nextId++
    history.push(item.name)
    if(history.length>13)history.shift()
  }
  advance()
  const next=id=>{
    if(id<first)return undefined
    while(nextId<=id)advance()
    return id===first?choose:parts.get(id)?.name
  }
  next.part=id=>parts.get(id)?.part
  return next
}

function wantDoor(a,b){
  return a==='school'&&b==='pool'||a==='pool'&&b==='stairs'||
    a==='house'&&b==='bathroom'||a==='atrium'&&b==='concourse'||
    a==='ferry'&&b==='concourse'||a==='ramp'&&b==='undercroft'||
    a==='security'&&b==='ramp'||a==='salon'&&b==='enfilade'
}
