// The menu collects visually related approaches. An actual opening
// always goes into the URL so revisiting a saved shot does not depend on
// which other approaches the picker has acquired in the meantime.
const families={
  corridors:['narrow','dogleg','gallery','blind','switchback','columns','islands'],
  records:['archive','arches'],
  works:['plant','ramp','stairs'],
  exchanges:['phone','extension']
}
export const pickerGroups=[
  ['Offices',['lobby','offices','corridors','reception','exchanges','survey','salon','records']],
  ['Public buildings',['school','classrooms','pool','municipal','library','gates','ferry','cloakroom']],
  ['Shops and leisure',['mall','promenade','showroom','cinema','projection','studio','banquet','bowling','glasshouse']],
  ['Living spaces',['house','enfilade','hotel','atrium','bathroom','laundry']],
  ['Back of house',['overflow','sorting','works','security','door','hide','jump','forks']]
]
export function pickerValue(name){
  for(const key in families)if(families[key].includes(name))return key
  return name
}
export function tapeEntrance(option,seed,pin){
  const pool=families[option]
  if(!pool)return option
  if(pin&&pin.seed===(seed>>>0)&&pool.includes(pin.name))return pin.name
  // A fresh roll changes only the starting room, leaving the room's
  // own sequence of random decisions untouched.
  let x=(seed>>>0)^0x3f79c7af
  x=Math.imul(x^(x>>>16),0x7feb352d)
  x=Math.imul(x^(x>>>15),0x846ca68b)
  return pool[((x^(x>>>16))>>>0)%pool.length]
}
