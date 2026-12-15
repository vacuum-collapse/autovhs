import {hotelColours,hotelDraw} from './hotel-floor.js'

const {min,max,abs,hypot}=Math
const both=[-1,1]

// One side of a winter garden. The same ordered outline sets out the
// openings, clerestory, reflection planes, curtains and roof trusses.
function perimeter(name,roll){
  let flank
  if(name==='court'){
    flank=[[11.84,6.4],[11.84,28.4]]
  }else{
    const front=7.02+roll()*2.673,rear=7.31+roll()*2.402
    const a=9.74+roll()*1.658,b=23.83+roll()*1.389
    if(name==='bow'){
      // Fan out from both doors into a twelve-sided palm house.
      flank=[[front,6.4],[front+(11.84-front)*.702,7.462],[11.84,a],
        [11.84,b],[rear+(11.84-rear)*.702,27.298],[rear,28.4]]
    }else if(name==='bays'){
      // Retreat in between the two sun rooms and return at the lift.
      const recess=10.382+roll()*.399
      flank=[[front,6.4],[11.84,a],[11.84,13.119],[recess,14.68],
        [recess,18.549],[11.84,20.231],[11.84,b],[rear,28.4]]
    }else flank=[[front,6.4],[11.84,a],[11.84,b],[rear,28.4]]
  }
  return [...flank,...flank.slice().reverse().map(([x,y])=>[-x,y])]
}

export function banquetFloor(ctx,c){
  const {profile,wall}=ctx,{entryU,sign,key}=c
  const roll=hotelDraw(key^0x74656173),p=roll()
  c.name='octagon'
  if(profile.original||p<.174)return
  const name=c.name=p<.365?'bays':p<.582?'bow':p<.802?'court':'lattice'
  const outer=perimeter(name,roll)
  const side=roll()<.45?-1:1,span=3.331+roll()*1.196
  const opening=span*(abs(entryU-span*side)>2.94?side:-side)
  const port=(roll()<.551?-1:1)*(.735+.948*roll())
  const left=min(entryU,opening)-2.142,right=max(entryU,opening)+2.142
  Object.assign(c,{outer,opening,port,entryLeft:left,entryRight:right,walkMargin:.296,walkBlocks:[]})
  const details=hotelDraw(key^0x63757473)
  if(details()<profile.consistency*.821&&profile.edition!=null){
    c.colour=profile.edition
    c.accent=hotelColours[c.colour]
  }
  c.title={court:'BREAKFAST COURT',bow:'PALM COURT',bays:'THE SUN ROOMS',lattice:'MORNING ROOM'}[name]
  c.approach={x:entryU,y:6.262,dir:Math.sign(opening-entryU),
    kind:details()<.51?'menu':'cloak'}
  // Sometimes the tape starts before the turn. Otherwise allow the
  // director to choose a view through the threshold into the garden.
  const approach=hotelDraw(key^0x77616c6b)
  if(approach()<.614)c.intro=.533+.682*approach()
  const hand=roll()<.46?-1:1
  const layout=roll(),stage=layout<.283?'piano':layout<.516?'rostrum':layout<.749?'colonnade':'aisle'
  const path=roll()<.5?1:-1
  const island=stage==='piano'||stage==='rostrum'
  const y=46.91+roll()*2.789
  c.functionRoom={stage,path,island,y}
  const fault=details(),tier=details()<.5?-1:1
  if(fault<.384*profile.weirdness**2+.416*profile.decoherence){
    c.anomaly={kind:details()<.514?'loft':'stair',tier}
  }

  // Step out from the aisle in both directions. Each bank owns its
  // tables, cutlery, chandeliers, beam positions, rises and shadows.
  const tiers=c.tiers={}
  for(const s of both){
    const first=island?3.77+.34*roll():2.992+.534*roll()
    const lower=first+1.927,upper=lower+3.377+.151*roll()
    const high=c.anomaly?.kind==='loft'&&tier===s
    tiers[s]=[
      {x:first,z:0,edge:lower},
      {x:lower+1.553,z:.474,edge:upper},
      {x:upper+1.471,z:high?2.36+details()*.426:.948,edge:13.54}]
  }

  function stock(x,y,w,d,h,partition=false){
    const u=x*sign
    c.walkBlocks.push({x:u-w/2,y:y-d/2,X:u+w/2,Y:y+d/2,z:0,Z:h})
    if(partition){
      wall(u-w/2,y-d/2,u+w/2,y+d/2,0,h)
      // Full-height partitions already cast a shadow in the lighting pass.
      if(h<=1.82)c.occluders.push([{x:u,y},w,d,.05,h])
    }
  }
  stock(entryU,5.846,1.714,.808,2.079)
  stock(0,13.946,4.946,1.414,1.757)
  stock(2.404,21.6,1.604,1.497,1.422)
  stock(1.957,33.421,.826,.482,1.786)
  for(const s of both)stock(s*tiers[s][0].x,45.75,1.667,16.789,1.114)
  const piers=c.piers=[]
  if(name==='lattice'||name==='bow'){
    // A broad colonnade can stand free of the glass wall. Shorter
    // returns form the corners of two enclosed dining alcoves.
    for(const s of both)for(const y of [10.08,13.774,17.607,25.543]){
      const x=s*(name==='lattice'?5.432:5.686)
      piers.push({x,y})
      stock(x,y,.556,.556,4.522,true)
    }
  }
  if(name==='bays'||name==='lattice'){
    const x=name==='bays'?5.968:5.432
    c.wings=[]
    const through=hand<0&&hotelDraw(key^0x64696e65)()<.753
    for(const s of both){
      const a=name==='bays'?9.36:10.08,b=name==='bays'?17.17:17.607
      // The public opening may be in either of the two glazed leaves.
      const split=roll()>.5||s<0&&through
      const lo=split?a+1.261:b-3.317,hi=lo+2.056
      if(s<0&&through)c.sideAisle={x:-x-.859,y:(lo+hi)*.5}
      for(const [y,Y] of [[a,lo],[hi,b]]){
        c.wings.push({x:s*x,y,Y})
        stock(s*x,(y+Y)/2,.144,Y-y,1.046,true)
      }
    }
  }
  if(island){
    // Leave room for the stool and microphone cable in the walkway,
    // but only the cabinet itself blocks the light.
    const piano=stage==='piano'
    stock(0,y-.332,piano?1.893:1.074,1.527,piano?1.351:1.482)
    c.occluders.push(piano?[{x:0,y:y+.081},1.63,.442,.05,1.273]:
      [{x:0,y},.593,.397,.05,1.07])
  }
  if(stage==='colonnade'){
    c.frames=[37.519,43.941,50.363,55.966]
    for(const y of c.frames)for(const s of both)stock(s*1.874,y,.329,.381,3.349,true)
  }
  if(c.anomaly?.kind==='stair')stock(tier*7.209,56.752,8.859,1.62,7.953,true)

  // Keep the travelling car and screen on the old clocks. The window
  // seats and the route into the hall have their own survey.
  const wide=name==='court'||name==='bow'
  const bend=wide?4.094+roll()*.479:3.58+roll()*.419
  const shift=roll()<.54&&!c.sideAisle
  const lift=hand<0?-.59:1.918
  const behind=shift?-3.176-roll()*.596:-.486+roll()*.473
  c.courseRoute={
    foyer:[[entryU,2.475,1.32],[opening,3.113,1.49],[opening,7.564,1.328]],
    buffet:[[hand*bend,11.771,1.321],[hand*(bend+.057),15.946,1.72],
      ...(hand<0?[[-2.71,17.681,1.331]]:[]),[lift,18.93,.648]],
    lift:[[hand<0?-1.026:.004,20.383,1.11],[behind,22.857,1.267],[behind,24.971,1.593],
      [port,27.388,1.21],[port,29.383,1.136]],
    hall:island?[[path*1.969,y-2.013,1.89],[path*1.961,y+1.834,1.87],
      [path*.679,54.584,1.197]]:[[path*.419,47.621,1.228],[path*.177,54.112,1.27]]}
  if(c.sideAisle){
    // Through a real doorway in the glass and back out around the last
    // post. The adjacent tables move towards the windows for this turn.
    const {x,y}=c.sideAisle
    c.courseRoute.buffet=[[-3.81,y,1.31],[x,y,.813],[x,18.947,.991],
      [-3.264,19.498,1.582],[lift,18.93,.658]]
  }
  const measure=points=>{
    let x=entryU,y=0,d=0
    for(const [X,Y] of points){
      d+=hypot(X-x,Y-y)
      x=X;y=Y
    }
    return d
  }
  const tape=hotelDraw(key^0x73657276)
  const chance=tape()
  if(chance<.31){
    // Wound down on its cable, or going back up after a lamp change.
    c.hoist=tape()<.53?1:-1
    c.background={kind:'chainSet',x:0,y:17.4,z:3.074,span:3.619,level:1.842,
      trigger:measure(c.courseRoute.foyer)-1.354,sign}
    return
  }
  const {foyer,buffet,lift:byCar}=c.courseRoute
  const through=measure([...foyer,[.25,11.859],...buffet,...byCar,[.31,31.12],[.208,36.73],[.64,40.19]])
  if(chance<.592){
    const side=island?-path:tape()<.5?1:-1
    const x=side*(tiers[side][0].x-1.026),y=48.901
    c.chair={x,y,side}
    stock(x-side*.302,y,1.229,.614,.993)
    c.background={kind:'chairFeet',x:sign*x,y,z:.278,span:2.516,level:1.761,
      trigger:through+.616,sign:sign*side}
  }else if(island&&chance<.867){
    // A loose programme starts on the cabinet, away from the microphone
    // and the score. The draught takes it towards the side being used.
    const piano=stage==='piano'
    const sheet=c.programme={x:piano?path*.561:-.144,y:y+(piano?.063:-.011),z:piano?1.341:1.131}
    c.background={kind:'pageTurn',x:sign*sheet.x,y:sheet.y,z:sheet.z,span:2.631,level:1.824,
      trigger:through+(y-46.91)+.626,sign:sign*path}
  }
}
