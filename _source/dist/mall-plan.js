import {domesticSeed} from './domestic.js'

const {abs,min,max,sign:direction}=Math
const both=[-1,1]
const clip=(x,a,b)=>min(b,max(a,x))

// The incoming passage, axis of the escalators and door into the next
// section need not line up. Keep both offset halls inside the building.
export function mallWing(ctx,c){
  const {profile,entry,depth,sign}=ctx
  const draw=domesticSeed(profile.seed^0x706c616e)
  const t=draw()
  if(profile.original||t<.147)return
  const wing=c.wing=t<.371?'crossing':t<.572?'arcade':t<.799?'lantern':'exchange'
  const wide=wing==='lantern',outer=wing==='crossing',narrow=wing==='arcade'
  // Heights across half a glazed roof, starting above the centreline.
  // The outer route has two ridges and a valley for the central gutter.
  if(outer)c.roof=[.18,.59,1,.5,0]
  if(narrow)c.roof=[1,.972,.865,.674,.402,0]
  if(wide)c.roof=[1,.984,.312,.187,0]
  const W=wide?5.212+.826*draw():narrow?3.911+.412*draw():4.28+draw()*.997
  const R=W+(outer?5.28:wide?4.23:narrow?5.067:4.868)+.557*draw()
  const arrive=3.719+1.626*draw()
  const aim=abs(entry)>3.69?-direction(entry):draw()<.48?-1:1
  const X=entry+aim*arrive
  const leave=abs(X)>3.351?-direction(X):draw()<.5?-1:1
  const exit=Math.round((X+leave*(3.781+draw()*1.141))*1e4)/1e4
  const bridge=4.013+draw()*min(1.34,14.313-c.run-4.013)
  const Y=depth/2+(2*draw()-1)*min(1.194,14.317-c.run-bridge)
  const inEnd=Y-bridge,outStart=Y+bridge,inStart=inEnd-c.run,outEnd=outStart+c.run
  Object.assign(c,{centerX:X,centerY:Y,voidWidth:W,retail:R,bridge,inEnd,inStart,outStart,outEnd,exit})
  // The second deposit machine may be below the opposite bank of
  // windows. The information desk always has its own clear floor.
  const lastSide=c.lastSide=draw()<.52?sign:-sign
  const heroSide=c.heroSide=draw()<.54?sign:-sign
  c.first.x=X+sign*(wide?3.73+draw()*.596:W+(outer?1.176:.241)+.433*draw())
  c.first.y=inStart-(2.02+.386*draw())
  c.last.x=X+lastSide*(W+.147+.783*draw())
  c.last.y=outEnd+5.336+.527*draw()
  c.desk.x=X-lastSide*(3.216+.721*draw())
  c.desk.y=outEnd+4.733+.322*draw()
  c.fountain.x=X-sign*(wide?3.28+.279*draw():narrow?1.902+draw()*.263:.482+.711*draw())
  c.fountain.y=wide?12.283:narrow?11.421+.339*draw():10.693+.378*draw()
  c.pa.x=X+heroSide*(W+1.264)
  c.pa.y=Y+1.64
  Object.assign(c.cctv,{x:X+sign*.21,lookX:X,lookY:inStart+2.641})
  const dressing=domesticSeed(profile.seed^0x6e657773)
  const follow=dressing()<.777*profile.consistency
  if(follow)c.styleIndex=profile.edition
  const trade=follow?profile.edition:Math.floor(dressing()*4)
  const kind=['parcel','optics','tickets','lockers'][trade]
  c.approach={kind,x:entry,y:5.817}
  c.intro=dressing()<.29?arrive+3.74:.536+.919*dressing()
  c.halls=[[entry,X,0],[X,exit,c.north]].map(([a,b,y])=>{
    const left=min(a,b)-1.549,right=max(a,b)+1.549
    return {left,right,y,a,b}
  })
  c.island={type:narrow?'arcades':wide?'carousel':dressing()<.53?'hiFi':'travel',
    x:X+heroSide*(W+.184),y:Y,side:heroSide}
  c.walkMargin=.093
  c.walkBlocks=[]
  const reserve=(x,y,w,d,h)=>c.walkBlocks.push({x:x-w/2,y:y-d/2,X:x+w/2,Y:y+d/2,z:0,Z:h})
  reserve(entry,5.434,2.463,1.133,2.258)
  reserve(X,c.north+5.61,2.313,.764,2.379)
  for(const side of both)for(const y of [c.wellStart+.39,inStart+2.123,inEnd-.486,
    outStart+.486,outEnd-2.123,c.wellEnd+.674]){
    reserve(X+side*(W+.629),y,.588,.588,c.cap)
  }

  // Each upper shop has two approaches. The island lies *between*
  // them. Reserve uninterrupted combs on the two inclined machines.
  const a=outer?R-1.598:wide?1.34+draw()*.499:narrow?1.96+draw()*.577:2.986+.239*draw()
  const approach=outer?[[X,7.36,1.031],[X+sign*a,7.871,1.163],[X+sign*a,10.936,1.372]]:
    [[X+sign*.473,6.873,.96],[X+sign*a,wide?11.004:9.762,1.302]]
  c.route={
    in:[[entry,2.713+.31*draw(),.914],[X,3.513,1.351],[X,5.911,1.063],...approach],
    comb:[[X+sign*min(3.093,abs(c.first.x-X)-1.717),c.first.y-.865,1.061],
      [X+sign*c.lane,inStart-1.804,.978]],
    toShop:[[X+sign*c.lane,inEnd+1.944,.921],[X+heroSide*2.857,Y-2.029,1.287],
      [X+heroSide*(W+1.075),Y-1.987,1.274]],
    back:[[X+heroSide*(R-2.071),Y+.508,.47],
      [X+heroSide*(W+1.037),Y+1.982,1.26],[X+heroSide*2.563,Y+2.016,1.179]],
    deposit:[[X-sign*c.lane,outEnd+1.893,1.109],[X+lastSide*2.178,outEnd+2.602,1.123]],
    out:[[c.last.x-lastSide*1.728,c.last.y-.454,.873],
      [c.last.x-lastSide*1.998,c.last.y+1.056,1.39],[X,c.north-.674,1.098],
      [X,c.north+2.359,1.14],[exit,depth-2.347,1.268],[exit,depth-.79]]}

  const fault=dressing()
  if(fault<.411*profile.weirdness**2+.452*profile.decoherence){
    c.anomaly={kind:dressing()<.497?'tilted':'annexe',side:dressing()<.5?1:-1}
  }
  const night=domesticSeed(profile.seed^0x69736c65),chance=night()
  if(chance<.36){
    // Already in the air when the doors reveal the dried-up basin.
    const x=X-sign*clip(abs(c.fountain.x-X),1.31,2.187)
    const y=c.fountain.y+.422
    const rise=c.cap-(c.sails?3.711:2.737)
    c.balloons={x,y,rise}
    c.background={kind:'glassRing',x,y,z:1.353,span:7.124,sign,level:1.407,trigger:arrive+3.579}
  }else if(chance<.68){
    c.grille=true
    c.intro=.418+.266*night()
    c.background={kind:'chainSet',x:entry,y:5.022,z:1.479,span:3.36,sign,level:1.29,trigger:0}
  }
}

// Two service halls are built from these same six faces. The return
// opening always belongs to the next section, regardless of its width.
export function hallEdges({left,right,y,a,b}){
  return [[left,y+6,left,y],[right,y,right,y+6],[left,y,a-1.446,y],
    [a+1.446,y,right,y],[b-1.446,y+6,left,y+6],[right,y+6,b+1.446,y+6]]
}

export function hallWalls(c,wall){
  for(const hall of c.halls){
    const {y,a,b}=hall
    for(const [x,v,X,V] of hallEdges(hall)){
      const dx=direction(X-x),dy=direction(V-v)
      wall(x,v,X+dy*.093,V-dx*.093,0,2.76)
    }
    wall(a-1.446,y,a+1.446,y+.091,2.339,2.76)
    wall(b-1.446,y+5.909,b+1.446,y+6,2.33,2.76)
  }
}

export function hallLights(c,place,hot,milk){
  for(const {a,b,y} of c.halls){
    place('strip',a,y+1.327,2.679,.412,milk,.506,.15)
    place('strip',(a+b)*.5,y+2.748,2.679,.532,hot,.534,.15)
    place('strip',b,y+4.714,2.679,.438,milk,.506,.15)
  }
  place('inset',c.island.x,c.island.y,c.cap-.048,.506,hot)
  c.practicals.push([c.approach.x,4.683,2.317,.24,...milk,.677,.139])
}

// Shared truss, suspended fitting and headroom elevations.
export function roofHeight(c,u){
  const h=c.roof,a=clip(u,0,1)*(h.length-1),j=min(Math.floor(a),h.length-2)
  return c.cap+c.pitch*(h[j]+(a-j)*(h[j+1]-h[j]))
}
