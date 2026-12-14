// Some plans visit independently animated objects in a different order
// on every walk. Each object owns an interval of the animation clock.
// A jump from 800 to 0 can be forward progress through the building.
export function queueVisit(queue,age){
  if(age<0||queue[0]?.visit==null)return -1
  let visit=-1,highest=-1
  for(const q of queue){
    if(q.mark>age+1e-6||q.mark<=highest)continue
    highest=q.mark;visit=q.visit
  }
  return visit
}

export function visitAge(q,age,current,waterTime){
  if(q.visit==null)return age
  if(q.visit>current)return -1
  // Water can keep moving after the operator has turned to a new cue.
  if(q.waterClock&&waterTime>=0)return waterTime
  return q.visit<current?Infinity:age
}
