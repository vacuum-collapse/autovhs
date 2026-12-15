import {mallWing,hallLights,hallWalls,roofHeight} from './mall-plan.js'

// The last picture kiosk. Dimensions in metres. A public upper landing
// spans the two courts. Two pairs of stopped machines descend from it,
// one returning to the entrance and one to another copy of the precinct.
const {abs,min,max,round,floor,PI}=Math
const clip=t=>max(0,min(1,t))
const smooth=t=>(t=clip(t),t*t*(3-2*t))
const pulse=(t,a,b,d)=>smooth((t-a)/d)*smooth((b-t)/d)
const pairs=[-1,1]
const names=['NORTHGATE','TOWNGATE','THE PRECINCT','KINGSGATE','QUEENSWAY','THE GALLEYS']
const families=[
 ['furnishings','W H Barnes','FURNISHINGS'],
 ['books','Day & Page','BOOKSELLERS'],
 ['shoes','Hemmings','FOOTWEAR'],
 ['tv','Civic Audio','HI-FI & VIDEO'],
 ['travel','Sea Air','TRAVEL'],
 ['gifts','Sundays','CARDS & GIFTS'],
 ['photo','Colourfast','ONE HOUR PHOTOS'],
 ['music','Double A','RECORDS & TAPES'],
 ['glasses','Leigh & Cole','OPTICIANS'],
 ['office','Penwork','STATIONERY'],
 ['clock','Key Shop','WATCH REPAIRS'],
 ['print','The Print Room','DESIGN & COPY']
]
const hot=[1.298,.908,.51],pearl=[1.036,1.017,.827],milk=[.932,1.032,1.026]
const sky=[.718,.864,1.136],amber=[1.264,.783,.43]

// Going from the level comb to the full 30 degree incline takes three
// shallow rises. Both the stainless skirts and the operator follow the
// same surveyed tread heights. No step discontinuity reaches the eye.
export function mallRise(c,t){
  const u=c.levels,i=floor(t)
  if(i<0)return 0
  if(i>=c.steps)return c.upper
  const p=t-i
  return u[i]+(u[i+1]-u[i])*(p+.35*p*(1-p)*(2*p-1))
}
export function mallHeight(room,x,y,s){
  const c=room.custom
  return mallRise(c,(y<c.centerY?y-c.inStart:c.outEnd-y)/c.tread)
}
export function mallCeiling(room,x,y,s){
  const c=room.custom
  if(y<c.south||y>c.north)return 2.76
  const u=abs(x-c.centerX),h=mallHeight(room,x,y,s)
  if(h<.02&&(u>c.voidWidth||y<c.wellStart||y>c.wellEnd))return c.soffit
  if(u>c.voidWidth+.095)return c.cap
  if(c.roof)return roofHeight(c,u/c.voidWidth)
  return c.cap+c.pitch*(1-u/c.voidWidth)
}

export function planMall(ctx){
  const {entry,sign,r,ri,depth,profile}=ctx
  const {complexity,style,scale,wear,density,ornament,seed}=profile
  const centerX=entry,centerY=depth/2
  const south=6,north=depth-6,wellStart=south+3.08,wellEnd=north-3.08
  const tread=.372+.026*r(),rise=.194+.009*r(),steps=23+round(1.37*scale+.32*r())
  const levels=[0]
  for(let i=0;i<steps;i++){
    const blend=[.219,.689,.937][min(i,steps-1-i)]??1
    levels.push(levels[i]+rise*blend)
  }
  const upper=levels[steps],soffit=upper-.471-.157*r()
  const run=tread*steps,bridge=4.107+.29*r()
  const inEnd=centerY-bridge,inStart=inEnd-run,outStart=centerY+bridge,outEnd=outStart+run
  const voidWidth=4.188+.661*scale+.38*r(),retail=voidWidth+4.512+.687*r()
  const cap=upper+3.61+.426*scale+.251*r(),pitch=1.267+1.561*complexity+.48*r()
  const bays=complexity+r()>.989?9:7,bay=(north-south)/bays
  const width=1.625,rail=.682,lane=width/2
  const house=names[ri(0,names.length-1)],styleIndex=floor(style*4)%4
  const shopSeed=seed^0x40a20e29,stamp='P'+ri(10,49)+' / '+ri(2,7)
  const shutters=r(),canopy=ri(0,2),sails=r()<.17+.46*ornament
  const flags=ornament>.3&&r()<.65,chevron=ri(0,2),way=ri(0,1)
  const pa={x:entry-sign*(voidWidth+1.264),y:centerY+1.64,z:cap-.042}
  const fountain={x:entry-sign*(.273+.339*r()),y:11.746,r:1.955+.256*r(),sides:r()<.61?8:12}
  const desk={x:entry-sign*(2.673+.348*r()),y:outEnd+4.7,a:0,finish:r()}
  const first={x:entry+sign*(4.601+.403*r()),y:inStart-2.23,z:0}
  const last={x:first.x,y:outEnd+5.801,z:0}
  const photoSeed=seed^0x1052b601
  const c={type:'mall',sign,centerX,centerY,upper,soffit,tread,rise,steps,levels,run,inStart,inEnd,
    outStart,outEnd,south,north,wellStart,wellEnd,bridge,voidWidth,retail,cap,pitch,bays,bay,
    width,rail,lane,house,styleIndex,shopSeed,stamp,shutters,canopy,sails,flags,chevron,way,
    pa,fountain,desk,first,last,photoSeed,stores:[],fixtures:[],practicals:[],stops:[],mirrors:[],
    noAuto:true,photo:true,cctv:{x:entry+sign*.21,y:south+.073,z:1.569,
    lookX:entry,lookY:inStart+2.641,lookZ:2.748}}
  mallWing(ctx,c)
  return surveyMall(ctx,c)
}

function surveyMall({node,wall,depth,profile,sign},c){
  const {centerX:entry,centerY,upper,soffit,cap,pitch,south,north,retail,voidWidth,wellStart,wellEnd,inStart,
    inEnd,outStart,outEnd,first,last,desk,pa,shopSeed,lane,bays,bay,shutters,route}=c
  const {density,wear,seed}=profile
  const exit=c.exit??entry
  const heroSide=c.heroSide??-sign
  const follow=points=>{for(const p of points)node(...p)}
  const post=(type,x,y,atX,atY,z)=>c.stops.push({type,x,y,atX,atY,z,sign})
  const X=d=>entry+sign*d
  // Leave the service passage, keep to the right of the depleted pool,
  // then come back to the middle of the stationary flight.
  if(route)follow(route.in)
  else{
    node(entry,south-.662,1.01)
    node(X(.55),south+.718,.913)
    node(X(2.94),9.974,1.239)
  }
  node(first.x+.061,first.y-1.613,.346)
  post('passport',first.x+.061,first.y-1.613,first.x+.24,first.y-.006,1.376)
  if(route)follow(route.comb)
  else{
    node(X(3.203),inStart-2.397,.962)
    node(X(lane),inStart-1.676,1.063)
  }
  node(X(lane),inStart-.08,.416)
  node(X(lane),inEnd+.678,.38)
  if(route)follow(route.toShop)
  else{
    node(X(lane)-sign*.516,inEnd+1.977,1.106)
    node(X(-3.438),centerY-.907,1.638)
  }
  const stopX=entry+heroSide*(retail-1.948)
  node(stopX,centerY-.227,.71)
  post('precinct',stopX,centerY-.227,pa.x,pa.y,pa.z)
  if(route)follow(route.back)
  else{
    node(X(-retail+2.047),centerY+.462,.434)
    node(X(-4.063),centerY+1.749,1.396)
  }
  node(X(-lane),outStart-1.648,.866)
  node(X(-lane),outStart-.23,.464)
  node(X(-lane),outEnd+.506,.415)
  if(route)follow(route.deposit)
  else{
    node(X(-lane+.211),outEnd+1.853,1.094)
    node(X(2.112),outEnd+2.613,1.573)
  }
  const dx=last.x-.417,dy=last.y-.991
  node(dx,dy,.273)
  post('develop',dx,dy,last.x-.41,last.y-.094,.857)
  if(route)follow(route.out)
  else{
    node(X(3.267),last.y-.413,.848)
    node(X(2.842),last.y+.953,1.165)
    node(entry,north-.71,1.084)
    node(entry,north+.614,.84)
    node(entry,depth-.79)
  }

  if(route)hallWalls(c,wall)
  for(const k of pairs){
    const wallAt=(d,y,Y,z,Z)=>wall(entry+k*d,y,entry+k*(d+.119),Y,z,Z)
    if(!route){
      wallAt(1.446,0,south,0,2.76)
      wallAt(1.446,north,depth,0,2.76)
    }
    wallAt(retail+2.356,south,north,0,cap)
    for(const y of [south,north]){
      wall(entry+k*1.446,y-.091,entry+k*(retail+2.356),y+.091,0,cap)
      wall(entry-1.446,y-.091,entry+1.446,y+.091,2.327,cap)
    }
    wall(exit+k*1.192,depth-.111,exit+k*1.446,depth,0,2.76)
  }
  wall(exit-1.192,depth-.111,exit+1.192,depth,2.236,2.76)
  for(const p of [first,last])wall(p.x-.847,p.y,p.x+.847,p.y+.901,0,2.146)
  wall(desk.x-1.782,desk.y-1.156,desk.x+1.782,desk.y+1.156,0,1.06)

  // Keep the architecture and stop clocks independent of shop occupancy.
  // Choose display families without replacement in the near section.
  const roll=(n)=>{let a=Math.imul(n+shopSeed,0x297a2d39);a=Math.imul(a^(a>>>13),0x6a744fd7);return ((a^(a>>>16))>>>0)/4294967296}
  const place=(kind,x,y,z,power,color,w=.127,h=.126,a=0)=>{
    c.fixtures.push({kind,x,y,z,power,color,w,h,a})
    if(power)c.practicals.push([x,y,z,power,...color,w,h])
  }
  for(const f of [0,1]){
    const z=f*upper,H=f?cap:soffit
    for(const k of pairs){
      const x=entry+k*retail,angle=PI*.5*k
      const firstIndex=f*2+(k>0?1:0)
      for(let j=0;j<bays;j++){
        const i=firstIndex*bays+j,key=i*12
        const y=south+(j+.5)*bay
        const central=j===(bays-1)/2
        const hero=!!f&&central&&k===heroSide
        const near=central||(!f&&(j<3||j>=bays-2))
        const theme=hero?0:1+((i*5+(seed>>>13))%11)
        const [family,name,category]=families[theme]
        // Sharing a display with a second tenant is common in the
        // approach. Keep this independent of occupancy elsewhere.
        const shared=route&&near&&!hero&&family!=='gifts'&&
          roll(key+11)<(!f&&j===1&&k===sign?.851:.362)
        const busy=shared&&density>.3&&j===1
        const lit=hero||busy||roll(key)<.326+.293*density-.154*wear
        const closed=!hero&&!busy&&roll(key+1)<.244+.336*shutters-.208*density
        const vacant=!hero&&!lit&&roll(key+2)<.214+.226*wear
        const inset=.18+.17*roll(key+3),open=hero?min(bay*.733,bay-1.583):bay*(.528+.158*roll(key+4))
        const offset=(k*bay*.5-k*(open*.5+.34))
        const tile=floor(roll(key+5)*6)
        const store={i,j,f,k,x,y,z,H,angle,near,hero,family,name,category,lit,closed,vacant,
          inset,open,offset,tile,seed:(roll(key+6)*4294967295)>>>0}
        if(shared)store.concession=family==='music'||family==='tv'?'sound':
          family==='shoes'||family==='clock'?'leather':
          family==='travel'||family==='glasses'?'holiday':roll(key+11)<.18?'sound':'post'
        c.stores.push(store)
        if(hero){
          c.hero=store
          c.mirrors.push({point:[x+k*inset,y+offset,z+1.431],normal:[-k,0,0],width:open,height:2.46,coating:'store'})
        }
        if(lit&&!vacant){
          const color=roll(key+7)<.227?milk:hot
          c.practicals.push([x+k*.716,y+offset,z+2.55,hero?.471:.314,...color,.165,open*.34])
          if(hero)c.practicals.push([x+k*(inset+1.351),y+offset+k*(open*.5-.356),z+1.616,.044,...amber,.171,.171])
        }
        const center=entry+k*(voidWidth+(retail-voidWidth)*.579)
        for(const lane of [-1,1]){
          const on=hero||roll(key+9+lane)>.059+.332*wear
          place('inset',center,y+lane*.274*bay,H-.048,on?(f?.347:.436):0,roll(key+8)<.631?pearl:hot,.119,.119)
        }
      }
    }
  }
  if(route)hallLights(c,place,hot,milk)
  else for(const y of [1.672,south-1.12,north+1.313,depth-1.42]){
    place('strip',entry,y,2.684,.46,y<30?milk:pearl,.513,.147)
  }
  for(const y of [south+1.298,north-1.332,centerY-.18])for(const k of [-1,0,1]){
    place('inset',entry+k*2.995,y,soffit-.043,.37,k?pearl:hot)
  }
  for(const y of [wellStart+1.784,centerY-bay*.5-.958,centerY+bay*.5+.958,wellEnd-1.784]){
    place('globe',entry,y,cap-1.378,.419,pearl,.226,.226)
  }
  for(const p of [first,last]){
    c.mirrors.push({point:[p.x+.682,p.y-.047,1.464],normal:[0,-1,0],width:.172,height:.795,coating:'silver'})
    c.practicals.push([p.x+.239,p.y+.388,1.838,.086,...milk,.056,.147])
    c.practicals.push([p.x-.417,p.y-.127,1.574,.052,...pearl,.176,.027])
  }
  for(let i=0;i<bays;i++){
    const y=south+(i+.5)*bay
    c.practicals.push([entry,y,cap+.76*pitch,.618,...sky,voidWidth*.612,bay*.387])
  }
  return {exit,door:2.384,custom:c}
}

// The projected point on the occupied side of the glass is independent
// of the physical sound source, a ceiling grille over the gallery.
export function mallDirection(room,s,xy,out,q,active,t,mild){
  const c=room.custom,[x,y]=xy,{sign}=c
  const glance=(type,atX,atY,Z,weight,zoom=0)=>({...out,type,sign,atX,atY,Z,
    weight,zoom:zoom*weight,lean:0,lower:0,kick:0,hush:.416*weight})
  const ahead=q&&q!==active&&q.t==null,back=q&&active!==q&&!ahead,age=active?t-active.t:-1
  if(!q||ahead&&q.s-s>2.91){
    if(y>c.south-.719&&y<10.287){
      const look=pulse(y,c.south-.719,10.287,1.485)
      return glance('court',c.fountain.x,c.fountain.y+1.754,2.244-.968*smooth((y-6.391)/2.701),(c.wing?.342:.789)*look)
    }
    if(y>c.inStart-1.942&&y<c.inStart+1.905){
      const w=pulse(y,c.inStart-1.942,c.inStart+1.905,1.35)
      return glance('comb',c.centerX+sign*c.lane,y+2.351,1.053,.56*w)
    }
    if(y>c.inStart+2.43&&y<c.inEnd+.439&&abs(x-c.centerX)<2.5){
      const w=pulse(y,c.inStart+2.43,c.inEnd+.439,1.796)
      return glance('arcade',c.centerX-sign*2.881,c.centerY+4.411,c.cap+.78,.682*w,.091)
    }
    if(y>c.outStart-.114&&y<c.outEnd-.873&&abs(x-c.centerX)<2){
      const w=pulse(y,c.outStart-.114,c.outEnd-.873,2.53)
      return glance('bureau',c.desk.x-.37*sign,c.desk.y,2.14,.86*w,.331)
    }
    return out
  }
  const {type}=q
  let weight=ahead?smooth((2.91-(q.s-s))/2.17):back?1-smooth((s-q.s)/q.back):1
  let {atX,atY,z:Z}=q
  let lower=0,zoom=0,kick=0,lean=0
  if(type==='passport'){
    const inspect=pulse(age,.13,4.46,1.079)
    const blink=pulse(age,2.125,2.738,.218)
    atX+=.064*inspect
    const empty=pulse(age,2.491,4.517,.738)
    Z+=.161*(1-inspect)-.687*empty
    zoom=.309*inspect-.319*empty
    lower=.127*inspect
    kick=.023*blink
    lean=.091*inspect
    out.hush=.742*inspect
  }else if(type==='precinct'){
    const listen=pulse(age,1.649,4.792,1.176)
    atX=c.hero.x+c.hero.k*(.793+.543*listen)
    atY=c.centerY+c.hero.offset*.671+1.535*listen
    Z=c.upper+1.226+.781*listen
    zoom=.48*pulse(age,.157,2.823,1.01)
    lean=.119*pulse(age,.253,3.98,1.68)
    out.hush=.619*listen
    // Walk back towards the balustrade gradually. The route makes an
    // almost complete U turn here, so ease off before taking a step.
    weight*=back?.062:1-.938*smooth((age-3.682)/1.13)
  }else if(type==='develop'){
    const lowerFace=pulse(age,.16,6.89,1.37),print=smooth((age-1.62)/1.209)
    const close=pulse(age,2.25,6.781,1.294)
    atY-=.008+.018*print
    Z+=.355*(1-lowerFace)-.072*print*lowerFace-(mild?.056:0)*close
    zoom=.561*lowerFace+3.173*close
    lower=.284*lowerFace
    lean=.133*lowerFace
    kick=.012*pulse(age,2.908,3.284,.167)
    out.hush=.856*lowerFace
  }
  return {...out,type,sign,weight,atX,atY,Z,lower,zoom,kick,lean}
}
