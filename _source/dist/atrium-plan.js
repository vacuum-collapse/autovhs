import {hotelDraw} from './hotel-floor.js'

const {abs,min,max,hypot,ceil,PI}=Math
const order=(x,y)=>x-y

// Join the spans and waiting rooms before setting out a single window.
// A branch can touch the middle of another bridge. Internal edges disappear
// and the exposed perimeter is shared by the glass, handrails and sound.
function floorPlan(rectangles,c,half,north,south){
  const stops=axis=>[...new Set(rectangles.flatMap(r=>[r[axis],r[axis+2]]))].sort(order)
  const xs=stops(0),ys=stops(1),bands=new Map(),decks=[]
  const filled=ys.slice(1).map((Y,j)=>xs.slice(1).map((X,i)=>
    rectangles.some(([x,y,u,v])=>x<=xs[i]&&y<=ys[j]&&u>=X&&v>=Y)))
  function edge(vertical,o,a,b,inward){
    const key=[vertical,o,inward].join()
    if(!bands.has(key))bands.set(key,[])
    const band=bands.get(key),last=band.at(-1)
    if(last?.b===a)last.b=b
    else band.push({vertical,o,a,b,inward})
  }
  for(const [j,row] of filled.entries()){
    const y=ys[j],Y=ys[j+1]
    let start
    for(let i=0;i<row.length;i++){
      if(!row[i])continue
      const x=xs[i],X=xs[i+1]
      if(y!==north&&!filled[j-1][i])edge(false,y,x,X,1)
      if(Y!==south&&!filled[j+1][i])edge(false,Y,x,X,-1)
      if(!row[i-1]){
        edge(true,x,y,Y,1)
        start=x
      }
      if(!row[i+1]){
        edge(true,X,y,Y,-1)
        const above=decks.find(r=>r[0]===start&&r[2]===X&&r[3]===y)
        if(above)above[3]=Y
        else decks.push([start,y,X,Y])
      }
    }
  }
  // Give the lift and the two ends of the crossing uninterrupted picture
  // windows. Short branch returns should never grow a negative-width pane.
  const sides=[]
  const {A,B,liftY,mid,turn,sign}=c
  for(const band of bands.values())for(const {vertical,o,a,b,inward} of band){
    const cuts=[a,b]
    function window(p,r){
      if(p<=a||p>=b)return
      if(p-r>a+.78)cuts.push(p-r)
      if(p+r<b-.78)cuts.push(p+r)
    }
    if(vertical&&o===A-sign*half)window(liftY,1.538)
    if(vertical&&o===B-sign*half)window(mid,half)
    if(!vertical&&o===turn+half)window(A,half)
    cuts.sort(order)
    for(let i=1;i<cuts.length;i++){
      const lo=cuts[i-1],hi=cuts[i]
      const count=hi-lo<3.41?1:ceil((hi-lo)/2.364)
      const ends=vertical?[o,lo,o,hi]:[lo,o,hi,o]
      sides.push([...ends,count,inward])
    }
  }
  return {decks,sides}
}

export function crossing(ctx,base,half,north,south){
  const {entry,sign:s,profile:p,props}=ctx
  const draw=hotelDraw(p.seed^0x42726964),pick=draw()
  if(p.original||draw()>.76)return {...base,name:'dogleg'}
  const name=pick<.124+p.complexity*.233?'switchback':
    pick<.484?'relay':pick<.731?'circuit':'pavilion'
  const circuit=name==='circuit',single=name==='pavilion'
  const A=s*(9.962+draw()*1.834),B=-s*(7.459+draw()*3.099)
  const liftY=19.67+draw()*.876,liftX=A-s*(14.675+draw()*4.18)
  const first=single?26.281+draw()*8.69:25.385+draw()*1.062
  const other=first+7.631+draw()*2.884
  const late=circuit&&draw()<.524
  const mid=single?first:circuit?(late?other:first):name==='relay'?31.59+draw()*4.028:36.55+draw()*1.376
  const turn=circuit?other:first
  const rectangles=[],route=[],spans=[],stations=[],walkBlocks=[]
  const c={name,A,B,sign:s,first,mid,turn,liftX,liftY,route,spans,stations,walkBlocks,
    colour:p.edition??0,walkMargin:.475}
  const join=(x,y,X,Y)=>{
    rectangles.push([min(x,X)-half,max(north,min(y,Y)-half),max(x,X)+half,min(south,max(y,Y)+half)])
    const d=hypot(X-x,Y-y),e=min(half/d,.265)
    spans.push([x+(X-x)*e,y+(Y-y)*e,X+(x-X)*e,Y+(y-Y)*e,ceil((1-e*2)*d/4.2)])
  }
  const bends=[]
  if(name==='switchback'){
    // Two intermediate landings fold the passage back on itself. The
    // returns can be seen through each other's windows across the well.
    const u=-s*(1.67+draw()*1.857),v=s*(4.68+draw()*1.173),q=31.174+draw()*.614
    bends.push([A,first],[u,first],[u,q],[v,q],[v,mid])
  }else if(name==='relay'){
    const u=s*(4.23+draw()*1.157)
    bends.push([A,first],[u,first],[u,mid])
  }else bends.push([A,mid])
  bends.push([B,mid])
  if(circuit){
    join(A,north,A,other);join(A,other,B,other)
    join(A,first,B,first);join(B,first,B,south)
  }else{
    let last=[A,north]
    for(const point of [...bends,[B,south]]){
      join(...last,...point)
      last=point
    }
  }

  // Branch waiting rooms open *out* of the steel tube. One can cut
  // through the near waiting room, past the seats or the transfer booth.
  function station(x,y,d,width,type){
    const Y=y+4.255,outer=x+d*(half+width),u=outer-d*.823
    rectangles.push([min(x,outer),y,max(x,outer),Y])
    const seat={x,y,Y,d,outer,u,type}
    stations.push(seat)
    walkBlocks.push({x:u-.61,X:u+.61,y:y+.283,Y:Y-.283,z:0,Z:1.955})
    spans.push([outer-d*1.294,y+.612,outer-d*1.294,Y-.612,1])
    const prop=(type,t,distance=.823,tilt=0)=>
      props.push({type,x:outer-d*distance,y:y+t,a:d*PI/2+tilt})
    if(type==='phones'){
      prop('phone',1.112,.549)
      if(p.density>.219)prop('phone',3.182,.549)
    }else if(type==='store'){
      prop('lockers',1.265,.618)
      if(p.density>.215)prop(draw()>.36?'dolly':'cart',3.11,.965,.159*d)
    }else if(type==='transfer'){
      prop('chair',2.129,.677,.174*d)
      walkBlocks.push({x:outer-d*1.425-.278,X:outer-d*1.425+.278,y:y+.529,Y:Y-.529,z:0,Z:2.331})
    }
    return seat
  }
  const type=draw(),d=draw()<.489?s:-s
  const detour=draw()<.29+.296*p.complexity
  const near=station(A,12.689+draw()*.324,d,(detour?3.416:2.417)+draw()*.82,
    type<.277?'phones':type<.526?'store':type<.79?'seats':'transfer')
  if(detour){
    // Widen into a check-in room. A plant core takes the direct line
    // out of service, so travel around its signed face to the other side.
    const y=(near.y+near.Y)*.5
    near.cut=true
    const width=draw()<.5?1.893:2.386
    const x=A+d*(width*.5-1.383)
    near.core={x,y,width}
    ctx.wall(x-width*.5,y-.312,x+width*.5,y+.312)
    walkBlocks.push({x:x-width*.5,X:x+width*.5,y:y-.437,Y:y+.371,z:0,Z:2.735})
    route.push([A,near.y-.085],[A+d*2.761,y],[A,near.Y+.085])
  }else if(single||draw()<p.complexity*.714){
    const jump=near.type==='transfer'?1.31:1.431+draw()*.436
    route.push([A,near.y-.392],[A+d*jump,near.y+1.332],[A+d*jump,near.Y-1.332],[A,near.Y+.392])
    near.cut=true
  }
  route.push(...bends)
  if(single||mid<36.56&&draw()<.484){
    const far=station(B,39.057,abs(B)>8.449?s:draw()>.5?1:-1,2.674+draw()*.61,
      draw()<.64?'seats':'store')
    if(single&&draw()<.58){
      route.push([B,far.y-.392],[B+far.d*1.874,far.y+1.344],[B+far.d*1.874,far.Y-1.344],[B,far.Y+.392])
      far.cut=true
    }
  }
  Object.assign(c,floorPlan(rectangles,c,half,north,south))
  // Nothing waits for the operator to notice the service run. Let the
  // far gallery keep its own light shift when this crossing is quiet.
  const event=hotelDraw(p.seed^0x77696e64)
  if((!circuit||late)&&event()<.513){
    const cradle=event()<.569
    const x=A,y=turn+(cradle?2.581:3.37)
    const trigger=abs(A-entry)+turn-5.369+(detour?2.256:near.cut?.827:0)
    c.background={kind:cradle?'motorCut':'wheelSkip',x,y,z:1.314,sign:0,
      trigger,level:cradle?1.371:1.643,span:3.89}
    c.run={cradle,x,y,leaving:event()<.389}
  }
  if(event()<.373*p.weirdness**2+.42*p.decoherence){
    const twist=event()<.611
    c.anomaly={kind:twist?'twist':'sideBridge',d:event()<.5?1:-1}
    if(twist)c.walkMargin=.337
  }
  return c
}
