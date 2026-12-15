import {domesticSeed} from './domestic.js'

// The long wall with the VCR is the origin of the kitchen. q is measured
// towards the bay, d from the wall into the kitchen. Reverse the drawing,
// including its furniture and approach, with a single change of hand.
const {floor,min,max,abs,cos,sin,PI}=Math
const pick=(r,items)=>items[floor(r()*items.length)]
const living=['bay','den','screening','front']
const kitchens=['gallery','island','peninsula','hatch','passage','open']
const uses=['garden','utility','pantry','dining','tapes','plain']

// The tenant chooses one plan. The builder on the other side of the
// bathrooms gets the same fittings and a different set of measurements.
export function rentalPlan(p,returning,entry,c,s){
  if(p.original)return
  const family=domesticSeed(p.family^0x324ec67)
  const shape=domesticSeed(p.seed^0x9fe451)
  const furnish=domesticSeed(p.seed^0xd85112)
  const lot=domesticSeed(p.seed^0x8abaa61)
  const inside=domesticSeed(p.seed^0x31c8e32)
  const service=domesticSeed(p.seed^0x1afbf3)
  const strange=min(1,.682*p.weirdness**2+.782*p.decoherence)
  const space=lot(),small=space<.216,large=space>.813-.273*strange
  const crowd=large&&lot()<(.896+.103*p.density)*strange
  const climb=!small&&lot()<.827*strange
  const tiled=lot()<.816*strange
  const album=lot()<.713*strange
  const choose=items=>{
    const i=floor(family()*items.length)
    const offset=returning?1+floor(shape()*(items.length-1)):0
    return items[(i+offset)%items.length]
  }
  const lounge=choose(living),form=small?'compact':choose(kitchens)
  const watch=lounge==='screening',den=lounge==='den',bay=lounge==='bay'
  const w=4.23+.664*shape()+.223*inside(),start=3.96+.738*shape()
  const split=small?16.764+1.045*shape():max(start+(watch?9.13:8.06),12.69+1.62*shape())
  const end=small?split+5.271+1.004*shape():large?25.673+.348*shape():23.95+1.36*shape()
  const pass=1.61+.4*shape(),turn=1.918+.481*shape()
  const x=q=>c+s*q
  const tv=(den?-1.132:bay&&!small?-.407:-.773)-.618*shape(),seat=x(tv)
  const front=watch?w-1.63:den?-w+1.731:bay?-.467-shape():tv-.545*shape()
  const vestibule=x(front),long=split-2.86-.437*shape()
  const through=small?2.283:max(tv+3.01,w-1.57-.641*shape())
  const door=x(through)
  const wide=!small&&shape()>.463+.286*p.complexity
  const opening=wide?min(through-tv-2.073,1.067+.495*shape())*2:1.56+.134*shape()
  const exit=x(-min(5+c*s,small?1.978:w-1.33-.831*shape()))
  const stove=small?.721+.154*shape():.651+.732*shape(),oven=x(stove)
  const tables=[],stations=[],stools=[],lights=[],walls=[],openings=[]
  const path=[]
  function move(q,y,radius=1.11){path.push([x(q),y,radius])}
  const lit=(q,y,e,k=0,cold=false)=>lights.push([x(q),y,e,k,cold])

  // The shorter kitchen can leave room for a second sitting room.
  // The television may be visible through the two openings or stay
  // behind the dividing wall until we are most of the way through.
  let receiving
  if(small&&inside()<.806){
    const gap=inside()<.331?tv:.399+.337*inside()
    const y=split-6.02+.231*inside(),width=1.61+.526*inside()
    const slot=w-1.304
    receiving={gap,y,x:x(slot),w:1.576,sill:.916,head:2.141,rail:inside()>.49}
    const rise=(a,b,z,Z)=>walls.push([x(a),y,x(b),y+.16,z,Z])
    rise(-w,gap-width/2)
    rise(gap-width/2,gap+width/2,2.14)
    rise(gap+width/2,slot-.788)
    rise(slot-.788,slot+.788,0,receiving.sill)
    rise(slot-.788,slot+.788,receiving.head)
    rise(slot+.788,w)
    openings.push({x:x(gap),y,width})
    lit(gap,y-1.167,.467,.091)
    lit(tv,y+1.314,.359)
  }

  // Each settee, runner, low table, remote and pile of guides travels
  // as a group. On one entrance we pass the end of it, on another the
  // only way to the television is right around its back.
  const tableQ=bay?w-2.61:watch?tv+.254:den?1.827:1.705
  const tableY=start+(bay?2.447+.242*shape():2.485+.238*shape())
  const seating={x:x(tableQ),y:tableY,a:bay?s*PI/2:0}
  const window={y:start+2.686+.931*shape(),width:2.584+1.06*shape()}
  const crossing=tableY+1.379+.18*shape()
  if(watch){
    move(front,crossing,1.24)
    move(receiving?.gap??tv,crossing,.956)
  }else if(den){
    move(front,start+2.179,.95)
    move(tv,start+3.689)
  }else if(receiving||abs(front-tv)>.131)move(front,start+1.14)
  if(receiving){
    const {gap,y}=receiving
    move(gap,y-1.12,.837)
    move(gap,y+1.337,.806)
    if(gap!==tv)move(tv,y+1.337,.709)
  }
  const firstMark=path.length
  move(tv,long,.688)
  move(through,long,1.167)
  lit(tableQ,tableY,.682,.121+.134*shape())
  lit(through,split-1.417,.34)
  let screen
  if(den){
    screen={x:x(-.264),y:start+.16,Y:start+2.926+.477*shape(),side:s,
      spindles:p.complexity>.359||furnish()>.62}
    walls.push([screen.x-.078,screen.y,screen.x+.078,screen.Y,0,.92])
  }
  // Put the hall cupboard in the angle left by the two legs of a
  // long approach. Keep the near corner clear of the door casing.
  const span=abs(vestibule-entry)
  const closet=span>2.65&&p.density>.114&&furnish()<.738?
    {x:entry+Math.sign(vestibule-entry)*.457,y:start,w:min(2.265,span-1.237)}:null

  // The recess has its own purpose, independent of how we cross the
  // kitchen. A blank side wall has no hole, frame, lamp or hidden floor.
  const use=crowd?'plain':choose(small?['garden','utility','pantry','plain']:uses)
  const deep=use==='dining'||use==='tapes'
  const width=use==='plain'?0:use==='pantry'?1.581+.626*shape():
    use==='utility'?2.19+.687*shape():2.744+.841*shape()
  const depth=use==='plain'?0:use==='pantry'?.675+.173*shape():
    use==='garden'?1.017+.622*shape():use==='utility'?1.017+.527*shape():
    use==='tapes'?1.873+.437*shape():2.88+.403*shape()
  // The kitchen can be narrower or wider than the lounge. Both wings,
  // including the entire recessed room, fit inside the worker's shell.
  const left=small?3.071+.142*shape():large?min(11.59+c*s-depth,crowd?8.145:6.42+2.085*shape()):w
  const right=small?3.443+.319*shape():large?min(11.59-c*s,6.426+2.213*shape()):w
  const sideY=end-(small?2.52:3.316+.208*shape())
  const annex={use,side:-s,y:sideY,width,depth,head:deep?2.26:2.175,
    sill:use==='garden'?.63:0,encore:false}
  // The utility cabinets can turn to face the passage or the window.
  // Their rear datum is always against the wall, or under the overhang
  // of a freestanding top. All of these points also feed walk clearance.
  function work(q,y,nx,ny,w,upper=false,island=false,draw=furnish){
    const load=pick(draw,['tea','stock','china','garden'])
    stations.push({x:x(q),y,nx:nx*s,ny,w,upper,island,load})
  }
  function dinner(q,y,cross=false,recess=false){
    tables.push({x:x(q),y,nx:cross?s:0,ny:cross?0:-1,recess,duplicate:false})
  }
  const stop=end-(small?2.473+.241*shape():3.21+.201*shape())
  const lean=stop-split
  const openingWidth=1.59+.495*shape()
  let hatch,pocket
  if(small){
    // The first turn through the door is also the approach to the
    // microwave. In some apartments the far alcove has a hallway of
    // its own. Only a galley, one worktop wide, fits beside that hall.
    move(through,split+1.281,.73)
    move(stove,split+1.281,.747)
    if(service()<.59){
      const q=-.786-.073*service(),width=1.583+.323*service()
      pocket={x:x(q),y:stop,nx:s,width}
      const jamb=(a,b,z)=>walls.push([x(q),a,x(q-.16),b,z])
      jamb(split+.16,stop-width/2)
      jamb(stop-width/2,stop+width/2,2.14)
      jamb(stop+width/2,end)
      const length=stop-width/2-split-.424
      work(q,split+.267+length/2,1,0,length,p.density>.291)
    }else work(-1.062,split+.166,0,1,2.528,p.density>.291)
  }else if(form==='gallery'){
    // A tall spine down the middle and a separate strip of floor
    // opening to the exit. Look back through the gap to see its use.
    const spine=-.578-.223*shape(),Y=end-4.659-.567*shape()
    walls.push([x(spine-.16),split+.16,x(spine),Y])
    const length=min(3.018+.814*shape(),Y-split-.564)
    work(spine,split+.324+length/2,1,0,length,true)
    move(through,split+1.198)
    move(stove,split+min(4.361,lean-1.883),1.287)
    lit(1.47,split+2.447,.533,.045,true)
    lit(-2.798,split+2.096,.424,.13)
  }else if(form==='peninsula'||form==='island'){
    // Feed the services from either side. Go right around the island
    // or cross in front, then turn back behind the peninsula.
    const attached=form==='peninsula'
    const a=attached?.27+.341*shape():-1.453-.793*shape()
    const b=attached?right-.051:min(through-1.062,.992+.352*shape())
    const breakfast=!crowd&&!(attached&&climb)&&service()<.124+.59*p.density
    const Y=split+2.834+.442*shape()+(breakfast&&attached?.317:0),u=(a+b)*.5
    work(u,Y+.337,0,-1,b-a,false,true)
    if(attached&&climb)stations.at(-1).fold=s
    if(breakfast){
      const count=min(floor((b-a-.321)/.798),1+floor(3*service()))
      for(let i=0;i<count;i++){
        const q=u+(i-(count-1)*.5)*.811
        stools.push({x:x(q),y:Y-.794-.079*p.disorder*service()})
      }
    }
    const count=furnish()<.471?1:2
    for(let i=0;i<count;i++)lit(u+(i-.5*(count-1))*1.28,Y-(attached&&climb?1.12:0),.754/count,
      count===1?.176:.045,p.warmth<.431)
    if(attached){
      const cross=a-1.223-.441*shape()
      move(through,split+1.369,.867)
      move(cross,split+1.369,.973)
      move(cross,Y+1.479,1.171)
      move(stove,Y+1.479,.872)
    }else{
      move(through,Y+1.526,1.239)
      move(stove,Y+1.526,.941)
    }
  }else if(form==='hatch'||form==='passage'){
    // A second cross wall has a real serving opening and a separately
    // cased door. Sometimes both doors line up. Sometimes we walk the
    // whole width of the front room before turning the corner.
    const back=form==='passage'
    const gap=back?-w+1.518+.532*shape():shape()<.47?through:.013+.306*shape()
    const Y=split+3.269+.36*shape()
    const a=back?gap+openingWidth/2+.496:-w+.541
    const b=back?w-.541:gap-openingWidth/2-.496
    const length=min(b-a,1.956+1.207*shape())
    const mid=a+length*.5+(b-a-length)*shape()
    const sill=.911,head=1.967+.17*shape()
    const reveal=(q,Q,z,Z)=>walls.push([x(q),Y,x(Q),Y+.16,z,Z])
    let from=-left
    for(const [low,high,z,Z] of [[mid-length/2,mid+length/2,sill,head],
      [gap-openingWidth/2,gap+openingWidth/2,0,2.14]].sort((a,b)=>a[0]-b[0])){
      reveal(from,low)
      if(z)reveal(low,high,0,z)
      reveal(low,high,Z)
      from=high
    }
    reveal(from,right)
    openings.push({x:x(gap),y:Y,width:openingWidth})
    hatch={x:x(mid),y:Y,w:length,sill,head,rail:furnish()>.56}
    if(abs(gap-through)>.581){
      move(through,split+1.671,.826)
      move(gap,split+1.671,.962)
    }
    move(gap,Y+1.506,.958)
    if(abs(stove-gap)>.401)move(stove,Y+1.506,.914)
    lit(mid,split+1.797,.543,.172)
    lit(gap,Y-.829,.249)
    if(back)lit(mid,Y+.997,.353,.045)
  }else{
    // An open single room, with the working run turning the corner
    // onto either long wall. The drift between the two doors is oblique.
    const length=2.21+1.151*shape()
    if(!climb)work(right,end-1.216-length/2,-1,0,length,p.density>.326)
    move(through,split+1.664,1.312)
    move(stove,split+lean*.717,1.246)
    lit(.36,split+2.76,.516)
  }
  move(stove,stop,.777)
  move((exit-c)*s,stop,.974)
  if(climb&&form!=='peninsula'){
    const b=right-.051,a=max(stove+.929,b-3.669)
    work((a+b)*.5,end-1.906,0,-1,b-a,false,true)
    stations.at(-1).fold=s
  }
  // Furnish the untraversed side of the front room. Do not leave a
  // compulsory, smaller version of the same table in another corner.
  const diningRoom=use==='dining'
  const clear=form==='gallery'||form==='open'||form==='hatch'&&
    (openings[0].x-c)*s>1
  const sit=clear&&!crowd&&furnish()<(diningRoom?.727*p.weirdness:.21+.396*p.density)
  if(sit){
    const cross=form!=='hatch'&&furnish()<.45
    dinner(form==='open'?-1.553:-w+1.757,split+(form==='hatch'?1.641:2.067+.609*shape()),cross)
  }else if(clear&&form!=='gallery'&&!crowd&&p.density>.229){
    const length=1.63+1.048*shape()
    work(-left,split+1.766,1,0,length,form==='open'&&p.density>.63)
  }
  if(diningRoom){
    dinner(-left-depth*.467,sideY,true,true)
    annex.encore=tables.at(-1).duplicate=sit
  }
  if(use==='plain'&&!small&&!crowd&&form!=='passage'){
    const length=1.934+1.044*shape()
    work(-left,sideY,1,0,length,p.density>.268)
  }
  if(crowd){
    // A row of family meals is laid out at intervals longer than the
    // swept width of two chair backs. Never straddle the serving wall.
    const q=-left+1.626
    const cross=lot()<.42,step=cross?2.638:2.189
    for(let y=split+1.533;y<end-1.293;y+=step){
      if(hatch&&abs(y-hatch.y-.08)<1.398)continue
      dinner(q,y,cross)
      if(tables.length%2)lit(q,y,.492,.239)
    }
    if(form!=='peninsula'&&right>7.662){
      for(let y=split+1.586;y<end-5.643;y+=2.581){
        if(hatch&&abs(y-hatch.y-.08)<1.36)continue
        dinner(right-1.454,y,true)
        if(tables.length%2)lit(right-1.454,y,.438,.164)
      }
    }
  }else if(large){
    lit(-left+1.036,sideY-.399,.369,.135)
    lit(right-1.747,end-4.137,.342,.045,true)
  }
  // An extra run can fill the wall opposite the hatch or turn an
  // attached peninsula into a galley. Leave the far dining row clear.
  if(!crowd&&p.density>.178){
    if(form==='peninsula'||form==='gallery'&&!sit&&p.density>.631)
      work(-left,split+1.797,1,0,1.962+.738*service(),p.density>.456,false,service)
    if(hatch&&!clear&&service()<.728)
      work(-w+1.899,split+.166,0,1,2.426+.55*service(),p.density>.463,false,service)
  }
  if(large){
    // Larger rooms sometimes wrap a second bank around the exit.
    // It stops short of the last chair and of the hanging door trim.
    const a=-left+(crowd?3.013:.168),b=(exit-c)*s-.987
    const leftRun=min(b-a,3.628),rightRun=right-w-.339
    if(leftRun>1.356&&(climb||rightRun<1.294||service()<.714)){
      const q=b-leftRun/2
      work(q,end-.012,0,-1,leftRun,p.density>.237,false,service)
      lit(q,end-1.567,.321,.093)
    }else if(rightRun>1.294){
      const q=(w+right)*.5
      work(q,end-.012,0,-1,rightRun,p.density>.237,false,service)
      if(!climb)lit(q,end-1.569,.371,.12)
    }
  }
  const vinyl=pick(furnish,['diamond','terrazzo','squares','band'])
  // The recorder switches on a cycle while the operator is elsewhere.
  // Use the walked length between the two appliance marks. A kitchen
  // reached through two doors is considerably farther from the deck.
  let event
  if(!returning&&(use==='garden'||use==='utility')){
    let distance=0
    for(let i=firstMark;i<path.length-2;i++){
      const [x,y]=path[i],[X,Y]=path[i+1]
      distance+=Math.hypot(X-x,Y-y)
    }
    const washer=use==='utility'
    const at=Math.round(distance*.629+(washer?5.122:7.864))
    event={kind:washer?'rinse':'driveBy',at,span:washer?8:6,
      x:x(-left-depth+(washer?.836:.094)),y:washer?sideY-s*.391:sideY,z:washer?.437:1.324}
  }
  const lampSide=inside()<.491?s:-s
  const media=inside()<.715*strange?'echo':watch?'studio':den?'frames':
    pick(inside,['flat','flat','frames','studio','panels'])
  return {lounge,form,window,annex,vinyl,vestibule,opening,seating,screen,closet,
    lampSide,media,receiving,
    scale:small?'small':large?'large':'normal',left,right,crowd,tiled,album,event,
    w,start,split,end,turn,pass,seat,long,door,exit,oven,stop,
    path,lights,tables,stations,stools,walls,openings,hatch,pocket}
}

// Same plan for the mesh builder, the running line and fast bookmark
// reconstruction. Reserve the actual reach of doors, drawers and arms.
// Floor decals and the carpet fringe do not keep out a walker.
export function houseClearance(custom,suite,partition){
  const blocks=[]
  const {c,w,start,split,end,seat,oven,side:s,bays,rental,posts}=custom
  function block(x,y,dx,dy,z=0,Z=1.97){
    blocks.push({x:x-dx,X:x+dx,y:y-dy,Y:y+dy,z,Z})
  }
  for(const [i,p] of posts.entries()){
    for(const hand of [-1,1]){
      const throat=i===1&&partition?partition.leaves.find(a=>a.s===hand).tip-.021:p.width/2-.043
      const outer=p.width*.5+.057
      block(p.x+hand*(throat+outer)*.5,p.y+.08,(outer-throat)*.5,.147)
    }
  }
  for(const piece of [suite.main,suite.reading]){
    if(!piece)continue
    const {x,y,nx,ny,width}=piece,a=.5*width+.082
    block(x,y,a*abs(ny)+.493*abs(nx),a*abs(nx)+.493*abs(ny))
  }
  const {x,y,w:W,b,a}=suite.table
  block(x,y,(W*abs(cos(a))+b*abs(sin(a)))*.5,(W*abs(sin(a))+b*abs(cos(a)))*.5,0,.7)
  const [window,annex]=bays
  block(c+s*(w-.2),window.y,.2,window.width*.5+.279)
  block(c-s*(w-.217),split-2.981,.217,.745)
  block(seat,split-.5,1.988,.555)
  const edge=c+s*min(rental.right,w),begin=oven-s*1.451
  block((edge+begin)*.5,end-.433,abs(edge-begin)*.5,.433)
  if(annex.width)block(c-s*rental.left,annex.y,.112,annex.width/2+.101)
  for(const table of rental.tables)block(table.x,table.y,table.nx?.849:1.142,table.nx?1.142:.849)
  for(const p of rental.stools)block(p.x,p.y,.243,.243,0,.7)
  for(const {x,y,nx,ny,w} of rental.stations){
    const a=w/2+.029,b=.447
    block(x+.335*nx,y+.335*ny,nx?b:a,nx?a:b)
  }
  const {closet,screen,hatch}=rental
  if(closet)block(closet.x,start-.341,closet.w/2,.341)
  if(screen)block(screen.x,(screen.y+screen.Y)/2,.155,(screen.Y-screen.y)/2+.05)
  if(hatch)block(hatch.x,hatch.y+.08,hatch.w/2+.116,.276)
  if(rental.receiving){
    const {x,y,w}=rental.receiving
    block(x,y+.08,w/2+.116,.276)
  }
  if(rental.pocket){
    const {x,y,nx,width}=rental.pocket
    for(const hand of [-1,1])block(x-.08*nx,y+hand*width/2,.137,.057)
  }
  return blocks
}
