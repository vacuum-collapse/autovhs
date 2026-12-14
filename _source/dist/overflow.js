// Lots 417 and 417. The 54 m passage across the wing opens onto a 2.4 km
// auction floor. Measure the two introductions to the same stack from
// opposite ends of two different aisles.
const {round,abs,min,max}=Math
const ease=t=>(t=max(0,min(1,t)),t*t*(3-2*t))
const pulse=(d,a,b,r)=>ease((d-a)/r)*ease((b-d)/r)
export const overflowTimes={contents:[6.72,.99,0],lotNumber:[7.42,1.02,96],clearance:[6.88,1.16,192]}

export function planOverflow({entry,sign,node,r,ri,wall,depth,profile}){
  const {complexity,scale,wear,warmth}=profile
  const cx=entry,X=u=>cx+sign*u,turn=6*round(6+3*scale+1.12*complexity+.853*r())
  const h=8.51+2.27*scale+.551*r()
  const firstAisle=12,secondAisle=36,south=6,north=depth-6,half=1212
  const lot=ri(0,4)?417:[218,218,649,218,649][ri(0,4)]
  const grid=[cx,firstAisle,h-1.727],pa={x:X(turn+60),y:firstAisle,z:h-1}
  const c={type:'overflow',cx,sign,firstAisle,secondAisle,south,north,half,turn,h,lot,pa,grid,
    noAuto:true,stops:[],lights:[],practicals:[],centerX:cx,centerY:firstAisle,walkMargin:.326,
    bulbTone:.24*warmth+.13*r(),daylight:scale*.42+.38*r(),skylights:r()>.4*wear,
    columnPaint:ri(0,2),number:ri(3,14),batchSeed:profile.seed^0x21c024a7}
  const stop=(type,u,y,v,Y,z)=>c.stops.push({type,x:X(u),y,atX:X(v),atY:Y,z,sign})
  const walk=(d,y,curve)=>node(X(d),y,curve)
  walk(0,5.51,1.03)
  walk(-.151,9.59,1.13)
  walk(.04,11.86,1.41)
  walk(4.361,11.778,1.26)
  walk(7.47,12.181,.42)
  stop('contents',7.47,12.181,8.921,13.858,1.273)
  walk(10.98,12.043,.96)
  // Cross the marked strip while walking, keeping an eye on the lamps.
  for(let u=16;u<turn-6.01;u+=7.8+.51*r())walk(u,11.662+.651*r(),1.77)
  walk(turn-3,11.994,.6)
  stop('lotNumber',turn-3,11.994,turn+60,12,h-1)
  walk(turn,12.006,1.374)
  // Lay a route through the actual transfer lanes. Choice of cross
  // aisle is independent of every decision about goods and shelving.
  const crossings=c.crossings=[turn]
  const jogs=c.jogs=[]
  const lanes=[18,24,30]
  let u=turn
  const count=round((.44+complexity*1.52)*r()+.69*r())
  for(let j=0;j<count;j++){
    const i=ri(0,lanes.length-1)
    const y=lanes.splice(i,1)[0]
    jogs.push({y,by:(r()<.43?-1:1)*6*ri(1,2+round(complexity*2))})
  }
  jogs.sort((a,b)=>a.y-b.y)
  for(const y of [18,24,30]){
    const corner=jogs.find(j=>j.y===y)
    if(!corner){walk(u-.189+.378*r(),y-.32+.64*r(),1.96);continue}
    walk(u,y,1.51)
    const target=max(24,min(turn+24,u+corner.by))
    corner.from=u
    corner.to=target===u?u+(u>turn?-12:12):target
    const delta=corner.to>u?1:-1
    for(let i=6;i<abs(corner.to-u);i+=6)walk(u+delta*i,y-.279+.563*r(),1.48)
    u=corner.to
    crossings.push(u)
    walk(u,y,1.58)
  }
  c.home=u
  walk(u,36,1.593)
  for(let d=u-5.629;d>20.11;d-=8.715)walk(d,35.703+.595*r(),2.13)
  walk(16.53,35.819,.53)
  stop('clearance',16.53,35.819,15.079,34.142,1.273)
  walk(9.43,36.093,1.9)
  walk(4.613,35.799,1.76)
  walk(0,36.071,1.42)
  walk(.063,42.81,1.19)
  walk(0,48.36,.96)
  walk(0,depth-1.182,.78)
  for(const a of [-1,1]){
    const side=cx+1.287*a
    wall(side,0,side+a*.165,south,0,2.76)
    wall(side,north,side+a*.165,depth,0,2.76)
    wall(side,south-.231,cx+half*a,south,0,h)
    wall(side,north,cx+half*a,north+.231,0,h)
    wall(cx+half*a,south,cx+(half+.2)*a,north,0,h)
  }
  for(const y of [south-.231,north])wall(cx-1.287,y,cx+1.287,y+.231,2.634,h)
  for(const y of [1.71,4.417,depth-4.418,depth-1.71])c.lights.push([entry,y,.81])
  // Only close fixtures affect automatic gain, specular and acoustic
  // sampling. More distant fixtures are real rendered geometry.
  const west=min(...crossings),east=max(...crossings)
  // Clip shoulder travel against the complete allowed sweep of each
  // load. The quick walking plan is available before furniture settles.
  c.walkBlocks=[]
  for(let u=-3;u<=east+3;u+=6)for(let y=9;y<48;y+=6){
    c.walkBlocks.push({x:X(u)-2.295,X:X(u)+2.295,y:y-1.857,Y:y+1.857,z:0,Z:3.1})
  }
  for(let u=-12;u<=east+12;u+=6)for(let y=6;y<48;y+=6){
    if(u>12&&u<west-12&&abs(y-firstAisle)>6&&abs(y-secondAisle)>6)continue
    if(y===6)continue
    const type=bayLight(c,u,y)
    if(type)c.practicals.push([X(u),y,grid[2],type===1?2.16:1.923,...bayTint(type),.32,.32])
  }
  if(profile.density>0)for(const dir of [1,-1]){
    c.practicals.push([X(dir===1?9:15)+.463*dir,dir===1?14.637:33.363,1.613,.54,1.44,.801,.327,.15,.15])
  }
  return {custom:c,exit:cx,door:2.556}
}
export function bayLight(c,u,y){
  const h=Math.imul(round(u/6)+1203,1779033703)^Math.imul(round(y/6)+124,1720413743)^c.batchSeed
  const r=((h^(h>>>16))>>>0)/4294967296
  if((y===12||y===36)&&(u===0||u===6||u===18||u===c.turn))return 1
  return r<.076?0:r<.076+c.bulbTone?2:1
}
export function bayTint(type){
  return type===2?[1.337,.874,.43]:[.847,1.052,.953]
}
export function overflowDirection(room,s,xy,out,q,active,t,mild){
  const c=room.custom,[x,y]=xy,{turn,cx,sign}=c
  const u=(x-cx)*sign,X=d=>cx+sign*d
  const ahead=q&&q.t==null,back=q&&active!==q&&!ahead,age=active?t-active.t:-1
  function glance(type,atX,atY,Z,weight,zoom=0){
    return {...out,type,atX,atY,Z,weight,zoom:weight*zoom,sign,lower:0,lean:0,kick:0,hush:.41*weight}
  }
  if(!q||ahead&&q.s-s>3.18){
    if(y>6.774&&y<13&&u<4.2)return glance('openingAisle',X(21.3),12,2.81,
      .787*pulse(y,6.771,15,3.8)*ease((4.194-u)/2.62))
    if(y<13&&u>13.873&&u<turn-6.53){
      const walk=pulse(u,13.873,turn-6.53,3.34)
      const tilt=pulse(u,16.33,26.24,2.86)
      return glance('overhead',X(u+8.77),12-.55-1.84*tilt,1.716+3.46*tilt,.72*walk,.064*walk)
    }
    const turnPast=c.jogs.find(j=>abs(j.y-y)<1.17&&u>min(j.from,j.to)+1&&u<max(j.from,j.to)-1)
    if(turnPast){
      const w=pulse(abs(u-turnPast.from),1,abs(turnPast.to-turnPast.from)-1,1.91)
      const dir=turnPast.to>turnPast.from?1:-1
      return glance('otherLots',X(u+dir*6.37),turnPast.y+1.91,1.77,.68*w,.153*w)
    }
    if(y>16.91&&y<28.211&&!c.jogs.some(j=>abs(j.y-24)<7)){
      const check=pulse(y,16.91,28.211,3.64)
      return glance('crossAisle',X(u+31.7),24,1.631,(mild?.69:.984)*check,.342*check)
    }
    if(y>34&&y<37.13&&u>19.87){
      const scan=pulse(c.home-u,1.97,c.home-19.87,4.7)
      return glance('farEnd',X(u-53.27),36,1.663,.815*scan,.226*scan)
    }
    if(y>=36&&u<3&&y<46.09){
      const drift=pulse(y,37.123,46.09,2.91)
      return glance('lastAisle',X(-7.443),42.2,1.998,.69*drift,.031)
    }
    return out
  }
  const {type}=q
  let weight=ahead?ease((3.18-(q.s-s))/2.526):back?1-ease((s-q.s)/q.back):1
  let {atX,atY,z:Z}=q
  let lean=0,zoom=0,kick=0,lower=0
  if(type==='lotNumber'){
    // Let the eye acquire the vanishing point before the zoom runs up.
    const search=pulse(age,.94,7.13,1.84)
    atX=c.pa.x;atY=12
    Z=2.19+search*(c.h-3.34)
    zoom=(1.68+1.067*ease((age-2.83)/1.44))*search
    lean=.091*search
    out.hush=.87*search
  }else{
    const repeat=type==='clearance'
    const study=pulse(age,.145,6.314,1.71)
    const read=pulse(age,repeat?1.044:.491,repeat?5.916:3.413,1.021)
    const higher=repeat?0:pulse(age,3.471,6.56,1.232)
    atX+=sign*(repeat?-1:1)*(.083*read+.088*higher)
    Z+=.295*(1-study)-.151*read+1.233*higher
    lean=.19*study;lower=.151*read
    zoom=(repeat?1.118:.621)*read+.213*study
    kick=(mild?.003:.013)*pulse(age,2.183,2.543,.096)
    out.hush=.713*study
  }
  return {...out,type,sign,weight,atX,atY,Z,lean,zoom,kick,lower}
}
