// Ordinary rooms leave traces of a specific failure. Start at a
// missing ceiling tile, a desk or the mouth of a filing cabinet.
// The worker will fit the contents to the unoccupied floor.
export function vacated(room,r){
  const {profile:p,length,kind}=room
  if(p.classic||room.ceiling||room.inversion||p.density<=0)return
  const damage=Math.min(1,p.wear*(.55+.72*p.age)+.31*(1-p.cleanliness))
  const form=p.theme==='dispatch'||kind==='archive'?'records':p.theme==='house'?'living':p.theme
  const items=[]
  const envelope=(x,y,w,d)=>{
    const l=Math.max(-room.width+.043,x-w/2),h=Math.min(room.width-.043,x+w/2)
    const a=Math.max(.71,y-d/2),b=Math.min(room.depth-.73,y+d/2)
    if(h-l<.29||b-a<.29)return
    return [[l,a],[h,a],[h,b],[l,b]]
  }
  const add=(anchor,w,d,stock,amount,dmg,height=.371)=>{
    const polygon=envelope(anchor.x,anchor.y,w,d)
    if(polygon)items.push({polygon,seed:Math.floor(4294967296*r()),kind:form,stocks:stock,
      source:anchor.type,amount,damage:dmg,height})
  }
  // Dry all the way through at one end. A ceiling failure leaves little
  // separated pieces of plaster directly below its particular opening.
  if(damage>.36&&p.rubble>.01)for(const l of room.lights){
    if(l.type!=='hole'||r()>.19+damage*.8)continue
    add(l,1.518+.951*r(),.856+.944*r(),['plaster','wood','plaster','glass'],.452+.52*r(),damage,.173)
    if(items.length>1)break
  }
  if(p.clutter>=.065&&p.disorder>=.163){
    const stock={
      desk:['paper','books','paper'],cart:['paper','boxes'],files:['files','paper','paper'],
      copier:['paper','paper','files'],dolly:['boxes','files'],boxes:['boxes','paper'],
      sideboard:['household','cloth','paper'],lockers:['cloth','books','classroom'],
      monitor:['paper','paper','contents']
    }
    const arc=.27+.414*p.clutter+.316*p.disorder
    for(const a of room.props){
      if(a.upside||!stock[a.type]||r()>Math.min(.788,.96*arc*p.disorder))continue
      const b=1.054+.223*r()
      add({...a,x:a.x-b*Math.sin(a.a),y:a.y-b*Math.cos(a.a)},2.026,1.728,stock[a.type],arc,0,.517)
      if(items.length>=Math.min(5,Math.round(1.69+length*.075)))break
    }
  }
  if(items.length)room.spills=items
}
