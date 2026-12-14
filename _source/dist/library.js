import {libraryWing,stacksPlan,stacksHeight,stacksCeiling,stacksGlance,editionLook} from './stacks-plan.js'
// The Lending Library. A single helical walk reaches the gallery above
// its own entrance. The bridge crosses the ramp again, half a turn away.
// All dimensions are measured from the finished floors, in metres.
const {PI,sin,cos,atan2,asin,min,max,round,floor,abs,hypot}=Math
const TAU=2*PI
const clip=t=>max(0,min(1,t))
const smooth=t=>(t=clip(t),t*t*(3-2*t))
const pulse=(t,a,b,d)=>smooth((t-a)/d)*smooth((b-t)/d)
const pairs=[-1,1]
const names=['BOROUGH LIBRARY','PUBLIC LIBRARY','CENTRAL LIBRARY','CITY REFERENCE LIBRARY']
const bindings=['REFERENCE','LOCAL HISTORY','PERIODICALS','SPECIAL COLLECTIONS','CATALOGUES']
const warm=[1.29,.927,.538],opal=[1.02,1.016,.826],white=[.853,.981,1.083],cold=[.65,.819,1.16]

export function libraryPoint(c,theta,r=c.radius,z=0){
  return [c.centerX+c.sign*sin(theta)*r,c.centerY-cos(theta)*r,z]
}
export function libraryGrade(c,theta){
  return c.upper*clip((theta-c.cut)/(TAU-2*c.cut))
}
function polar(c,x,y){
  return atan2((x-c.centerX)*c.sign,c.centerY-y)
}
function ascent(c,x,y,s){
  if(y<c.south+.1)return 0
  let t=polar(c,x,y)
  if(t<0&&s>c.front+1.67*c.radius)t+=TAU
  return libraryGrade(c,t)
}
// Only the travel coordinate distinguishes the bridge from the ramp
// below it. The landing before the first riser is seen from both levels.
function onRamp(c,x,y,s){
  return s<c.front+5.25*c.radius||(x-c.centerX)*c.sign<-.91&&y<c.centerY-2
}
function treads(f,y){
  const u=min(f.count,max(0,(y-f.start)/f.run+.5)),b=u-floor(u)
  return f.z+(u+.34*b*(1-b)*(2*b-1))*f.rise
}
export function libraryHeight(room,x,y,progress){
  if(room.custom.branch)return stacksHeight(room,x,y,progress)
  const c=room.custom
  if(onRamp(c,x,y,progress))return ascent(c,x,y,progress)
  if(y<c.stair.end)return treads(c.stair,y)
  for(const f of c.flights)if(y<f.end)return treads(f,y)
  return 0
}
export function libraryCeiling(room,x,y,progress){
  if(room.custom.branch)return stacksCeiling(room,x,y,progress)
  const c=room.custom
  if(y<c.south)return y<c.lobby?2.76:3.13
  if(y>c.readingEnd){
    for(const f of c.flights)if(y<f.end)return treads(f,y)+3.19
    return 2.76
  }
  if(y<c.north){
    if(onRamp(c,x,y,progress)&&abs(x-c.centerX)<c.portal+.12){
      if(y<c.stepY+.21&&progress<c.front+3*c.radius)return c.upper-.238
      if(y>c.centerY)return c.deck-.244
    }
    const d=hypot(x-c.centerX,y-c.centerY)
    if(d<c.inner)return c.dome-(c.dome-c.top)*d/c.inner
  }
  return c.top
}

export function planLibrary(ctx){
  const {entry,sign,node,r,ri,wall,depth,profile}=ctx
  // The building type belongs to the site, independent of furnishings.
  const wing=libraryWing(profile)
  if(wing)return stacksPlan(ctx,wing)
  const {complexity,style,scale,wear,density,ornament,weirdness,seed}=profile
  const radius=6.46+.68*scale+.24*r(),half=1.09+.18*r()
  const inner=radius-half,outer=radius+half,drum=outer+.53
  const bridge=1.166+.131*r(),cut=asin(bridge/inner),portal=drum*sin(cut)
  const south=9.14+.86*r(),centerX=entry,centerY=south+drum*cos(cut)
  const north=centerY+drum*cos(cut),front=centerY-radius,stepY=centerY-inner*cos(cut)
  const rise=.161+.011*r(),run=.301+.019*r()
  const turns=ri(19,20),climb=ri(7,9),steps=turns+climb
  const upper=rise*turns,deck=rise*steps
  const stair={start:stepY,end:stepY+climb*run,z:upper,count:climb,run,rise}
  const top=deck+3.46+.66*scale+.61*r(),dome=top+1.07+1.58*complexity+.48*ornament
  const landing=1.41+.264*r()
  const readingEnd=min(north+6.84+.63*r()+.72*complexity,depth-3.14-steps*run-2*landing)
  const flights=[]
  let start=readingEnd,left=steps
  for(let i=0;i<3;i++){
    const count=i===2?left:round(left/(3-i))+(r()>.72?1:0)
    const end=start+count*run
    flights.push({start,end,z:left*rise,run,rise:-rise,count})
    start=end+landing;left-=count
  }
  const exitStart=flights.at(-1).end
  const lobby=3.67+.78*r(),foyer=3.18+.59*scale,gallery=5.41+1.06*r()+1.29*complexity
  const bays=10+round(2.94*complexity+2.6*r())
  const roomName=names[floor(style*4)%4],department=bindings[ri(0,bindings.length-1)]
  const stamp='912.'+String(ri(1,9))+String(ri(1,9))
  const styleIndex=(seed>>>9)%4,staffTurn=r(),copyRoll=r()
  const shelfSeed=seed^0x5ba41449
  const drop={x:centerX-sign*1.564,y:south-1.159,z:1.074}
  const lamp={x:centerX+sign*2.15,y:centerY+1.49,z:1.096}
  const ledger={x:centerX+sign*1.548,y:north+3.51,z:deck+.807}
  const c={type:'library',sign,centerX,centerY,radius,half,inner,outer,drum,cut,bridge,portal,
    front,stepY,south,north,upper,deck,stair,top,dome,readingEnd,flights,exitStart,
    lobby,foyer,gallery,bays,roomName,department,stamp,styleIndex,shelfSeed,
    drop,lamp,ledger,stops:[],practicals:[],fixtures:[],shelves:[],noAuto:true}
  function stop(type,x,y,at){
    c.stops.push({type,x,y,atX:at.x,atY:at.y,z:at.z,sign})
  }
  // Start in an ordinary office corridor and angle round the old
  // returns hatch. The body steps sideways to clear the projecting tray.
  node(entry,lobby-.35,.71)
  const sx=drop.x+.163*sign,sy=drop.y-1.36
  node(sx,sy,.294)
  stop('bookDrop',sx,sy,drop)
  node(entry-.137*sign,drop.y-1.119,.574)
  node(entry,south+.19,.974)
  node(entry,front,1.31)
  const samples=44,pause=round(samples*(.637+.065*r()))
  for(let i=0;i<=samples;i++){
    const theta=cut+i*(TAU-2*cut)/samples
    const lean=.57*Math.exp(-.164*(i-pause)**2)
    const [x,y]=libraryPoint(c,theta,radius-lean+.069*sin(i*.58))
    node(x,y,.481)
    if(i===pause)stop('readingLight',x,y,lamp)
  }
  node(entry,front,1.1)
  node(entry,stepY+.42,.633)
  node(entry,stair.end+.74,.819)
  node(entry+sign*(bridge-.529),centerY+1.06,1.16)
  node(entry,centerY+radius-.41,1.25)
  node(entry,north+.55,.677)
  const ax=ledger.x-.097*sign,ay=ledger.y-.962
  node(ax,ay,.213)
  stop('dateDue',ax,ay,ledger)
  node(entry+.123*sign,ay+.13,.53)
  node(entry-.362*sign,ledger.y+.87,.643)
  node(entry,readingEnd-.91,.981)
  node(entry,exitStart+.37,.864)
  node(entry,depth-1.13)
  // Chord lengths, not nominal diameters, define all openings. A solid
  // jamb on each level also keeps the neighbouring rooms out of sight.
  for(const k of pairs){
    const edge=(x,y,Y,z,Z)=>wall(entry+k*x,y,entry+k*(x+.171),Y,z,Z)
    edge(1.47,0,lobby,0,2.76)
    edge(foyer,lobby,south,0,3.13)
    edge(gallery,north,readingEnd,deck,top)
    edge(1.39,readingEnd,depth,0,top)
    wall(entry+k*1.445,lobby,entry+k*foyer,lobby+.156,0,3.13)
    wall(entry+k*portal,south,entry+k*foyer,south+.127,0,3.13)
    wall(entry+k*1.19,depth-.136,entry+k*1.39,depth,0,2.76)
  }
  wall(entry-1.47,lobby,entry+1.47,lobby+.146,2.387,3.13)
  wall(entry-1.192,depth-.136,entry+1.192,depth,2.23,2.76)
  wall(drop.x-.474,drop.y,drop.x+.474,drop.y+.618,0,1.83)
  // Sectioned bookcases, projecting bays and high borrowed lights.
  // Change shelf occupation without rerolling the geometry or the turn.
  const width=(PI-2*cut)/bays
  for(let side=0;side<2;side++)for(let j=0;j<bays;j++){
    const angle=cut+PI*side+width*(j+.5)
    const z=libraryGrade(c,angle)
    const roll=r(),open=j>0&&j<bays-1&&j%3===1&&roll<.47+.48*complexity
    const occupied=!open&&r()<.21+.84*density
    const bright=r()>.24+.43*wear
    c.shelves.push({i:bays*side+j,angle,width,z,open,occupied,bright,
      code:String.fromCharCode(65+(j+bays*side)%26),depth:1.57+r()*1.23,salt:r()})
  }
  c.mezzanine=complexity>.218&&top-upper>4.871?Math.max(top-2.487,upper+2.92):0
  c.missing=weirdness>.49&&r()<.28+.57*weirdness
  const reverse=c.shelves.find(b=>b.open&&b.angle>4.86&&b.angle<5.46)||
    c.shelves.find(b=>b.angle>5.016+.179*staffTurn)
  c.entranceCopy=-1
  if(reverse&&(reverse.open||copyRoll<.41+.55*weirdness)){
    reverse.open=true;reverse.occupied=false;reverse.bright=true
    c.entranceCopy=reverse.i
  }
  const place=(kind,x,y,z,power,color,w=.12,h=.12,a=0)=>{
    c.fixtures.push({kind,x,y,z,power,color,w,h,a})
    if(power>0)c.practicals.push([x,y,z,power,...color,w,h])
  }
  place('strip',entry,1.66,2.695,.418,opal,.493,.194)
  place('strip',entry,lobby+1.49,3.005,.446,white,.493,.194)
  place('strip',drop.x,drop.y-.61,2.84,.43,warm,.446,.113)
  place('sconce',entry+sign*2.738,south-.28,1.96,.14,opal)
  place('drop',drop.x,drop.y-.136,1.347,.029,warm,.19,.038)
  // Distinct fixtures illuminate the two passages through each crossing.
  place('inset',entry,front,upper-.302,.241,white)
  place('inset',entry,centerY+radius,deck-.319,.44,warm)
  for(let i=0;i<3;i++){
    const y=stair.end+.88+i*3.53
    place('strip',entry,y,deck-.322,.299,i%2?white:opal,.479,.173)
  }
  for(const b of c.shelves){
    const [u,v]=libraryPoint(c,b.angle,radius+(c.mezzanine?.177:.325))
    if(b.i%2===0){
      const on=b.bright||b.i%4===0
      place('globe',u,v,b.z+2.72,on?.378:0,b.i%3?warm:opal)
    }
    if(b.open&&b.bright){
      const [x,y]=libraryPoint(c,b.angle,drum+b.depth*.54)
      place('strip',x,y,b.z+2.43,.309,white,.346,.097,PI-b.angle*sign)
    }
  }
  const lamps=6+round(2*ornament)
  for(let i=0;i<lamps;i++){
    const a=TAU*(i+.381)/lamps
    const [x,y]=libraryPoint(c,a,inner-.531)
    const color=i%3===0?cold:opal
    place('ring',x,y,top-1.376,.304,color,.224,.224,a)
  }
  for(const k of pairs){
    place('globe',entry+k*1.697,centerY+.47,deck+2.21,.321,warm)
    place('strip',entry+k*2.116,north+1.376,deck+2.789,.468,white,.461,.203)
    place('strip',entry+k*3.014,readingEnd-1.478,deck+2.88,.304,opal,.516,.203)
  }
  place('strip',entry,centerY+radius+.614,deck+2.541,.455,warm,.494,.131)
  place('desk',ledger.x-.517,ledger.y+.109,deck+1.074,.095,warm,.13,.062)
  place('desk',entry-2.32*sign,centerY-1.696,1.104,.065,warm,.13,.062)
  place('globe',entry-.758*sign,readingEnd-.954,deck+2.44,.367,opal)
  for(let j=0;j<3;j++){
    const f=flights[j]
    const y=(f.start+f.end)*.5
    place('strip',entry,y,treads(f,y)+2.801,j===1?.186:.379,j===1?white:opal,.488,.112)
    if(j<2)place('inset',entry,f.end+.736,f.z+f.count*f.rise+3.024,.184,warm)
  }
  place('strip',entry,(depth+exitStart)*.5,2.688,.363,opal,.464,.143)
  return {exit:entry,door:2.38,custom:c}
}

// Keep the evidence inside the architecture. A slow inward look between
// the shelves, a short look over the bridge, and one pass over the stamp
// are enough. Every change of focus has a physical target in the model.
export function libraryDirection(room,s,xy,out,q,active,t,mild){
  const c=room.custom,[x,y]=xy
  if(c.branch&&(!q||q.t==null&&(q.s>s+3.48||q.type==='readingLight')))return stacksGlance(room,s,out,mild)
  if(q?.type==='lateEdition')return editionLook(room,s,out,q,active,t,mild)
  if(!q){
    const look=(type,X,Y,Z,w,zoom=0)=>({...out,type,atX:X,atY:Y,Z,weight:w,
      lean:0,kick:0,lower:0,sign:c.sign,zoom:zoom*w,hush:.376*w})
    if(onRamp(c,x,y,s)&&y>c.south){
      let a=polar(c,x,y)
      if(a<0&&s>c.front+c.radius*1.61)a+=TAU
      if(a>.49&&a<1.46){
        const [X,Y]=libraryPoint(c,a+.53,c.drum-.387)
        return look('shelves',X,Y,libraryGrade(c,a+.53)+1.23,.81*pulse(a,.49,1.46,.397),.21)
      }
      if(a>1.774&&a<2.861){
        return look('lantern',c.centerX,c.centerY+.463,c.dome-.237,.658*pulse(a,1.774,2.861,.436))
      }
      if(c.entranceCopy>=0){
        const b=c.shelves[c.entranceCopy],d=b.angle-a
        if(d>-.461&&d<.652&&a>PI+.2){
          const [X,Y]=libraryPoint(c,b.angle,c.drum+1.08)
          return look('annexe',X,Y,b.z+1.213,.993*pulse(d,-.461,.652,.343),.294)
        }
      }
    }
    if(!onRamp(c,x,y,s)&&y>c.stair.end+.67&&y<c.centerY+4.41){
      if(c.missing&&c.mezzanine){
        const bay=c.shelves[c.bays-3]
        const [u,v]=libraryPoint(c,bay.angle,c.drum-.336)
        return look('well',u,v,c.mezzanine+1.375,.941*pulse(y,c.stair.end+.67,c.centerY+4.41,2.724),.462)
      }
      const [u,v]=libraryPoint(c,1.982,c.radius+.423)
      return look('well',u,v,libraryGrade(c,1.982)+1.03,.82*pulse(y,c.stair.end+.67,c.centerY+4.41,2.723))
    }
    if(y>=c.readingEnd){
      for(let j=0;j<2;j++){
        const f=c.flights[j],next=c.flights[j+1],m=(f.end+next.start)*.5
        if(y>m-2.536&&y<m+1.092){
          const w=(j?.993:.936)*pulse(y,m-2.536,m+1.092,1.211)
          return look('landing',c.centerX+c.sign*1.281,m-.209,next.z+1.68,w,j?.067:0)
        }
      }
    }
    return out
  }
  const {type,sign}=q
  const ahead=q!==active&&q.t==null,back=active!==q&&!ahead,age=ahead?-1:t-q.t
  let {atX,atY,z:Z}=q
  let weight=ahead?smooth((3.47-(q.s-s))/2.35):back?1-smooth((s-q.s)/q.back):1
  let lower=0,zoom=0,kick=0,lean=0
  if(type==='bookDrop'){
    const slip=smooth((age-1.19)/1.179)
    atY-=.304*slip
    Z-=.094*slip
    const leanIn=pulse(age,.21,5.47,1.12)
    lean=.145*leanIn
    lower=(.104-.182*slip)*leanIn
    zoom=.657*pulse(age,.29,2.729,.706)+1.247*pulse(age,2.291,5.49,.936)
    kick=.032*pulse(age,3.21,3.66,.156)
    out.hush=.717*leanIn
  }else if(type==='readingLight'){
    weight=active?pulse(age,-.439,q.hold-.174,mild?1.53:1.281):0
    zoom=1.496*pulse(age,1.092,4.049,.847)
    lean=.091*weight
    out.hush=.86*weight
  }else if(type==='dateDue'){
    const detail=pulse(age,.038,5.91,1.12)
    atX+=.105*smooth((age-2.081)/.938)
    atY-=.027*smooth((age-2.66)/.913)
    lean=.243*detail
    zoom=.611*pulse(age,.12,3.41,.84)+2.489*pulse(age,2.66,5.84,1.04)
    lower=-.073*detail
    out.hush=.824*detail
    kick=.031*pulse(age,3.712,4.12,.195)
  }
  return {...out,type,sign,weight,atX,atY,Z,lower,zoom,kick,lean}
}
