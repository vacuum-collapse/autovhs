export const hotelColours=[[.024,.117,.103],[.231,.036,.034],[.057,.069,.154],[.225,.112,.033]]

// Keep furniture choices independent of the itinerary and door cues.
export function hotelDraw(seed){
  let n=seed>>>0
  return ()=>{n=Math.imul(n^n>>>15,0x21f0aaad)+0x6d2b79f5|0;return ((n^n>>>15)>>>0)/4294967296}
}

// Lay out the guest passages first. The port inherited from the preceding
// section, the line of the first door, the second door and the outgoing
// port may be four different axes. All dimensions below are in metres.
const {abs,min,max,PI}=Math
const clamp=(x,a,b)=>max(a,min(x,b))
const both=[-1,1]

export function hotelFloor({entry,sign,profile,depth,wall,pillar,node,props,W},roll,base){
  const {complexity,scale,density,ornament}=profile
  const p=roll(),direct=profile.original||p<.15&&abs(entry)<=9.7
  const name=direct?'lounge':p<.36?'arcade':p<.58?'porter':p<.79?'office':'court'
  const office=name==='office',porter=name==='porter',court=name==='court'
  const first=!direct&&(roll()<.31+.46*complexity||abs(entry)>9.7)
  const last=!direct&&roll()<.179+.53*complexity
  const win=direct?4.96:5.24+scale*.6+roll()*.67
  const half=direct?base.half:1.168+roll()*.277
  const shift=first?(entry*sign< -2.45?1:-1)*sign*(3.74+1.88*roll()):0
  const inlet=entry+shift
  const bound=direct?6.7:W-win-.28
  const offset=direct?3.46:office?1.37+roll()*.55:3.095+roll()*.608
  const c=clamp(inlet+offset*sign,-bound,bound),px=u=>c+sign*u
  const outlet=px(direct?base.out:2.68+roll()*.83)
  const exit=last?outlet-sign*(3.42+roll()*2.5):outlet
  const a=direct?base.a:first?9.42+roll()*.62:7.39+.96*roll()
  const b=direct?base.b:last?20.17+roll()*.33:20.81+.77*roll()
  const start=first?4.17+roll()*.48:0,end=last?depth-3.91-roll()*.33:depth
  const areas=[],screens=[],lights=[],practicals=[],walkBlocks=[],occluders=[]
  const rest={name,c,win,half,inlet,outlet,start,end,lobbyStart:a,lobbyEnd:b,
    areas,screens,walkBlocks,occluders,practicals,lights}
  function reserve(x,y,w,d,h,shade=true){
    walkBlocks.push({x:x-w*.5,X:x+w*.5,y:y-d*.5,Y:y+d*.5,z:0,Z:h})
    if(shade)occluders.push([{x,y},w,d,.05,h])
  }
  function prop(type,x,y,angle=0){
    props.push({type,x,y,a:angle})
  }
  function arch(l,h,x,y,t,w=half){
    wall(l,y,x-w,y+t)
    wall(x+w,y,h,y+t)
    wall(x-w,y,x+w,y+t,2.24)
  }
  // An offset lobby can occur before either numbered corridor. In the
  // lift version the recess for the cab takes up part of the blind side
  // of the guest passage. There is no image plane behind the shutters.
  function landing(axis,port,y,Y,arrival){
    const l=min(axis,port)-1.77,h=max(axis,port)+1.77
    wall(l-.21,y,l,Y);wall(h,y,h+.21,Y)
    areas.push([(l+h)*.5,y,Y,(h-l)*.5+.01,1])
    const x=(port+axis)*.5,dir=Math.sign(axis-port)
    if(density>.272||!arrival){
      prop('phone',axis+dir*1.415,(y+Y)*.5,dir*PI/2)
      const phones=rest.phones??=[]
      phones.push({x:axis+dir*1.77,y:(y+Y)*.5,a:dir*PI/2})
      practicals.push([axis+dir*1.44,(y+Y)*.5,1.991,.142,1.171,1.02,.715,.112,.361])
    }
    lights.push([x,(y+Y)/2,.39],[axis,arrival?Y-.79:y+.79,.22])
    if(arrival){
      const car=roll()<.71
      rest.arrival={x:port,y:Y-.19,car}
      arch(l,h,port,.023,.163,1.19)
      if(car){
        // Keep the outside of each door pocket behind a finished jamb.
        const u=port+dir*1.52
        wall(u,Y-.19,axis-dir*half,Y)
        wall(axis+dir*half,Y-.19,dir>0?h:l,Y)
        wall(axis-half,Y-.19,axis+half,Y,2.24)
        wall(dir>0?l:h,Y-.19,port-dir*.728,Y)
        wall(port+dir*.728,Y-.19,u,Y)
        wall(port-.728,Y-.19,port+.728,Y,2.151)
        wall(port-1.08,Y,port-.981,Y+1.85)
        wall(port+.981,Y,port+1.08,Y+1.85)
        wall(port-.981,Y+1.72,port+.981,Y+1.85)
        practicals.push([port,Y+.786,2.239,.41,1.28,1.03,.722,.53,.27])
        if(density>.338)prop('dolly',port,Y+1.133,roll()*.17-.085)
      }else{
        arch(l,h,axis,Y,-.19)
        lights.push([port,(y+Y)/2,.303])
        practicals.push([port,Y-.514,2.114,.473,1.319,1.009,.631,.497,.089])
        if(density>.21)prop('dolly',port+dir*1.11,Y-.811,dir*.27)
      }
      node(entry,Y*.485,1.57);node(inlet,Y*.485,1.57)
    }else{
      arch(l,h,axis,y,.19)
      rest.departure={x:axis,y:Y-.221}
      practicals.push([axis,Y-.545,2.114,.473,1.319,1.009,.631,.497,.089])
      if(density>.16)prop(roll()<.57?'cart':'dolly',port,y+.826,.214+PI)
      node(outlet,y+1.88,1.39);node(exit,y+1.88,1.39)
    }
  }

  if(first)landing(inlet,entry,0,start,true)
  let windows=direct?[10.45,14.44,18.43]:b-a>12.2?[-3.903,0,3.903].map(u=>(a+b)*.5+u):
    [-2.218,2.218].map(u=>(a+b)*.5+u)
  if(name==='arcade'){
    // Keep an uninterrupted wall behind the inner screen, including
    // both curtain stacks and the sockets for their brass rods.
    const q=a+3.858
    windows=[a+1.958,...(b-q>7.81?[q+1.972,b-1.955]:[(q+b)*.5])]
  }
  for(const s of both){
    wall(inlet+s*half,first?start:.02,inlet+s*(half+.35),a)
    wall(outlet+s*half,b,outlet+s*(half+.35),last?end:depth-.22)
    const jamb=(y,Y,z,Z)=>wall(px(s*win),y,px(s*(win+.25)),Y,z,Z)
    jamb(a,b,0,.52);jamb(a,b,2.2,2.76)
    let edge=a
    for(const y of windows){
      jamb(edge,y-1.49,.52,2.2)
      edge=y+1.49
    }
    jamb(edge,b,.52,2.2)
    wall(px(s*(win-.83)),a,px(s*win),b,2.76-.39)
    const col=px(s*(direct?3.86:win-1.1))
    if(abs(col-inlet)>(direct?1.24:half+.236)&&!(office&&s===1))pillar(col,a+.78,.47)
    if(abs(col-outlet)>(direct?1.24:half+.236))pillar(col,b-.84,.47)
  }
  for(const [x,y,t] of [[inlet,a,-.28],[outlet,b,.28]])arch(c-win-.25,c+win+.25,x,y,t)
  // The runner at a shared door follows the outgoing port to the
  // same precision used at the entrance of the following section.
  const runner=last?outlet:Number(exit.toFixed(5))
  areas.push([inlet,start,a,half+.01,0],[c,a,b,win+.01,1],[runner,b,end,half+.01,0])
  const step=(u,y,r=1.59)=>node(px(u),y,r)
  // Low panel and transom have separate survey volumes. A sightline to
  // the desk can cross the panes at head height, not the uprights.
  function screen(u,y,U,Y){
    const x=px(u),X=px(U),w=x===X?.081:0,d=y===Y?.081:0
    screens.push({x,y,X,Y})
    for(const [z,Z] of [[0,.923],[2.227,2.76]])
      wall(min(x,X)-w,min(y,Y)-d,max(x,X)+w,max(y,Y)+d,z,Z)
  }
  if(direct){
    node(entry,a+2.3);node(c,a+2.3);node(c,b-3.54);node(outlet,b-3.54)
  }else if(office){
    // A bookable office occupies one corner. Staff have a separate
    // opening at the back, behind the return of the glazed partition.
    const u=.35+roll()*.382,y=a+4.4+roll()*.577
    screen(u,a,u,y);screen(u+.081,y,win-1.39,y)
    rest.office={x:px(u),y}
    prop('desk',px(u+2.256),a+2.49,PI)
    prop('chair',px(u+2.29),a+1.488,PI+.066)
    if(density>.257)prop(roll()<.5?'copier':'files',px(win-.97),a+.928,sign*PI/2)
    if(density>.49)prop('chair',px(u+1.095),a+3.433,-sign*PI*.29)
    lights.push([px(u+1.97),a+2.14,.523])
    node(inlet,a+.847,1.2);step(-1.59,y-.433,1.31)
    step(-.414,b-3.941);step((outlet-c)*sign,b-3.15)
  }else if(porter){
    // A secure island, independent of both side walls. A side door gives
    // access to the trolley and a view around the back of the counter.
    const y=a+3.996,u=roll()*.387-1.153
    rest.porter={x:px(u),y,a:sign*PI*.5}
    reserve(px(u+.951),y,2.609,3.077,1.079)
    prop('dolly',px(u+1.371),y,sign*PI*.5)
    practicals.push([px(u+.937),y,2.113,.417,1.254,.96,.58,.464,.233])
    node(inlet,a+.97);step(-2.884,y-.3);step(-2.418,b-4.28)
    step(.392,b-3.51);node(outlet,b-3.51)
  }else if(court){
    // Cross before the island or round its far end. One path looks back
    // through the foliage, the other at the lit office keys.
    const side=roll()<.55?1:-1
    rest.garden={x:px(-.11),y:a+4.21,side}
    reserve(px(-.11),a+4.21,1.46,2.43,.606)
    node(inlet,a+1.723,1.36)
    step(side*1.945,a+1.929,1.492);step(side*1.948,a+5.526,1.619)
    step(side*.51,b-3.57,1.22);node(outlet,b-3.34)
  }else{
    // One large lounge or two anterooms and an inner sitting room.
    const y=a+3.858,u=roll()*.796-.133,r=1.214+.375*roll()
    rest.arcade={x:px(u),y,r}
    screen(-win,y,u-r,y);screen(u+r,y,win,y)
    if(density>.164)prop(roll()<.62?'sideboard':'dolly',px(win-1.931),a+2.871)
    node(inlet,a+1.848,1.35);step(u,a+1.848,1.35)
    step(u,b-3.795);node(outlet,b-3.399)
  }
  if(last)landing(outlet,exit,end,depth,false)
  else node(outlet,depth-1.71)
  if(!direct){
    for(const [x,y,Y] of [[inlet,start,a],[outlet,b,end]]){
      const length=Y-y
      lights.push([x,y+.196*length,.266],[x,y+.777*length,.239])
      if(length>5.6)lights.push([x,y+.482*length,0,'vent'])
    }
    lights.push([c,a+1.662,.292],[c,b-3.694,.229])
    if(name!=='porter')lights.push([c,a+5.369,ornament<.28?.251:0,ornament<.28?'light':'dead'])
  }
  return {rest,exit,px,windows,reserve}
}

// Foot traffic, active equipment and arbitrary furnishing details use
// different random streams. A changed pile of post never moves a door.
export function nightService({entry,profile},c,reserve,draw){
  c.walkMargin=.37
  for(const p of c.seats)reserve(p.x,p.y,.94,2.176,.915,false)
  for(const p of c.lamps)reserve(p.x,p.y,.665,.665,1.836,false)
  for(const p of c.tables)reserve(p.x,p.y,.664,1.48,.615,false)
  for(const p of c.suite){
    const s=Math.sign(p.a)
    reserve(p.x-.147*s,p.y+.95*s,.294,.335,1.871,false)
    reserve(p.x-.11*s,p.y,.22,1.143,1.157,false)
  }
  const {front,lobbyEnd:b,desk}=c
  reserve(front,b-1.26,desk.width,.816,1.166,false)
  if(desk.returnSide)reserve(front+desk.returnSide*(desk.width*.5-.414),b-2.085,.711,1.027,1.04,false)
  const {arrival,porter,office,arcade}=c,side=c.sign
  const u=c.c-side*2.849
  const y=arcade?.y??c.lobbyEnd
  const travel=c.lobbyStart+(arrival?abs(entry-c.inlet)-1.04:0)
  // The trip is measured along the passage. Hearing the brake or a
  // telephone is possible while turning away, or in the middle of a run.
  if(arrival?.car&&draw()<.69){
    const leaving=draw()<.61
    c.background={kind:'cableBrake',x:arrival.x,y:arrival.y+.111,z:1.86,
      trigger:.053,span:6.42,sign:leaving?-1:1,level:.787}
    arrival.leaving=leaving
  }else if(porter&&draw()<.77){
    c.background={kind:'chainSet',x:porter.x,y:porter.y,z:1.612,level:1.081,
      trigger:travel+.218,span:2.876,sign:draw()<.42?-1:1}
  }
  if(office||arcade||!c.background&&draw()<.75){
    // Use the unglazed pier at the inner opening, or the end of the
    // desk wall outside the rack. Leave clearance for every clock size.
    const x=arcade?u:front-side*(desk.width*.5+.682)
    if(arcade||abs(x-c.c)+.524<c.win-.182){
      c.board={x,y}
      if(!c.background&&draw()<.75)c.background={kind:'busyLine',x,y:y-.119,z:1.594,
        trigger:travel+(arcade?-1.548:4.311),span:3.71,sign:side,level:1.17}
    }
  }
  c.colour=profile.edition??0
  // Leave the two contacted doors untouched. A neighbouring passage
  // can meet the glass at right angles to gravity, or the odd door can
  // have been fitted at a different scale or from the ceiling down.
  if(draw()<.368*profile.weirdness**2+.416*profile.decoherence){
    const spare=c.suite.filter(p=>p!==c.doorA&&p!==c.doorB)
    const fault=draw()
    if(fault<.48||!spare.length){
      const wall=office?-side:side
      c.anomaly={kind:'crossFloor',wall,up:draw()<.5?1:-1}
      for(const p of c.windows)if(Math.sign(p.a)===wall){p.lit=false;p.pleats=4}
    }else{
      const p=spare[Math.floor(draw()*spare.length)]
      c.anomaly={kind:fault<.76?'ceilingDoor':'smallDoor',x:p.x,y:p.y}
      p.fit=fault<.76?-1:.465+draw()*.224
    }
  }
}
