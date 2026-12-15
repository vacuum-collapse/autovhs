import {classicRooms,openingRooms,random} from './plan.js'

// The IDs keep the first encounter choreography. Other office plans
// start at the first free slot in the endless route, after the concourse.
const chapters=['lobby','door','phone','hide','jump','hotel','projection',
  'narrow','pool','arches','stairs','plant','gates']
export const entrances=[...chapters,'promenade','overflow','cinema','extension','showroom','banquet','cloakroom','survey','salon','enfilade','municipal','library','mall','classrooms','school','atrium','ramp','security','sorting','laundry','house','bathroom','forks','bowling','glasshouse','ferry','studio',...classicRooms.filter(k=>!openingRooms.includes(k))]
const historyKey='ntw.openings.5'

// Some browsers block session storage for local files. The history
// entry can still retain a deck through a reload in that case.
function readDeck(tab){
  try{return JSON.parse(tab.sessionStorage.getItem(historyKey))}
  catch{try{return tab.history.state?.[historyKey]}catch{return null}}
}
function saveDeck(tab,state){
  try{tab.sessionStorage.setItem(historyKey,JSON.stringify(state))}
  catch{
    try{tab.history.replaceState({...tab.history.state,[historyKey]:state},'')}catch{}
  }
}
function setting(name){
  if(name==='extension')return 'phone'
  if(classicRooms.includes(name))return 'office'
  if(['door','hide','jump','plant'].includes(name))return 'corridor'
  return name
}
function draw(tab,seed){
  const r=random(seed^0x23ed91ac)
  const state=readDeck(tab)
  const left=Array.isArray(state?.left)?[...new Set(state.left.filter(k=>entrances.includes(k)))]:[]
  if(!left.length)left.push(...entrances)
  // Prefer a change of scenery even among the classic yellow rooms.
  const previous=setting(state?.last||'lobby')
  let choices=left.filter(k=>setting(k)!==previous)
  // Keep enough contrasting rooms in reserve to separate the last offices.
  for(const group of ['office','corridor']){
    const same=choices.filter(k=>setting(k)===group)
    if(same.length*2>left.length)choices=same
  }
  if(!choices.length)choices=left
  if(!state){
    // Put the viewer near an architectural reveal on their first visit.
    choices=['ferry','studio','glasshouse','bowling','overflow','showroom','survey','municipal','salon','library','mall','school','atrium','ramp','security','sorting','pool','stairs','house','forks','bathroom','hotel']
  }
  const name=choices[Math.floor(r()*choices.length)]
  saveDeck(tab,{left:left.filter(k=>k!==name),last:name})
  return name
}

export function opening(query,tab=window){
  const classic=query.has('classic')
  const requested=query.get('start')==='cubicles'?'phone':query.get('start')
  const named=classic&&!classicRooms.includes(requested)?'columns':requested,pinned=entrances.includes(named)
  const seeded=query.has('seed')&&query.get('seed').trim()!==''
  const seed=seeded?Number(query.get('seed'))>>>0:classic?1:tab.crypto.getRandomValues(new Uint32Array(1))[0]
  // A seed on its own preserves the original prologue for old links.
  const shuffle=!pinned&&!seeded
  const name=pinned?named:shuffle?draw(tab,seed):'lobby'
  const index=chapters.indexOf(name)
  const first=index<0?openingRooms.length:index
  return {seed,first,shuffle,name,choose:classic||index<0?name:undefined}
}

