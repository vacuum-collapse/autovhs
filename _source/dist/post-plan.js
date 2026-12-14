// The walking spline and its existing roll for each candidate are fixed.
// Fittings use stable keys so opening a full sorting frame cannot change
// the position or the contents of any other frame, or the next room.
export function postRoll(seed){
  return ()=>{
    seed=(seed+0x9e3779b9)|0
    let x=Math.imul(seed^seed>>>16,0x7feb352d)
    x=Math.imul(x^x>>>15,0x846ca68b)
    return ((x^x>>>16)>>>0)/4294967296
  }
}
export const mainFloor=-3.2
const cold=[.897,1.083,1.048],warm=[1.221,1.016,.724]
function operation(profile){
  const r=postRoll(profile.seed^0x73557e40)
  const layout=r()*Math.min(1,.17+1.43*profile.complexity)
  const floor=layout<.215?'parallel':layout<.396?'returns':layout<.635?'fingers':'staggered'
  return {floor,transfer:r()<.58,underWindow:r(),spare:r()}
}
// Direct-light and visibility proxies, in the same frame as the mesh.
// The task lamps sit above open worktops. A light ray to a letter run
// must not meet a solid box extending to the front of the worktop.
function shadows(p,sign,cart,racks,chutes,barrows){
  const boxes=[]
  const put=(x,y,a,w,d,h,H)=>boxes.push([{x,y,a},w,d,mainFloor+h,mainFloor+H])
  for(const {x,y,dx,dy,top} of racks){
    const a=Math.atan2(-dy,dx)
    put(x,y,a,2.994,1.076,.782,.839)
    put(x-.282*dy,y+.282*dx,a,2.916,.407,.858,top)
  }
  for(const {x,y,bag,long} of chutes){
    const lift=long?.164:0
    put(x-.183*sign,y,0,.296,1.176,1.734+lift,3.012+lift)
    put(x-.587*sign,y,0,.617,.987,1.129,1.594+lift)
    if(bag)put(x-1.349*sign,y,0,.496,.698,.184,.922)
    else put(x-1.524*sign,y,0,.931,.921,.966,1.103)
  }
  for(const {x,y,dx,dy} of barrows)put(x,y,Math.atan2(-dy,dx),1.584,.792,.244,.332)
  for(const x of [-9.6,9.6])for(const y of [19.25,26.86])put(x,y,0,.448,.448,0,5.96)
  // An empty wire cart casts almost no shadow above the deck. Filled
  // bags and packets cut out light in proportion to the actual load.
  const {x,y}=cart,c=p.clutter
  put(x,y,0,1.05,1.714,.209,.324)
  if(p.density&&c){
    put(x-.217*sign,y-.451,0,.393,.541,.324,1.082)
    if(c>.018)put(x+.214*sign,y-.458,0,.373,.541,.324,.993)
    if(c>.047)put(x-.217*sign,y+.105,0,.348,.383,.324,c>.56?1.146:.877)
    if(c>.064)put(x+.22*sign,y+.1,0,.364,.459,.324,1.051)
    if(c>.087)put(x,y+.565,0,.817,.347,.324,c>.49?1.451:1.168)
  }
  return boxes
}
export function sortFittings(r,profile,sign,cart,practicals){
  const u=cart.x*sign
  const racks=[],chutes=[],barrows=[],base=profile.seed^0x79849e31
  const p=profile,dress=postRoll(base)
  const {floor,transfer,underWindow,spare}=operation(p)
  function barrow(x,y,n){
    const key=base^Math.imul(n+1,0x514839bf),roll=postRoll(key)
    const angle=(roll()-.5)*(.055+.27*p.disorder)
    const hand=(roll()<.5?1:-1)*sign
    barrows.push({x:x*sign,y,key,dx:Math.cos(angle)*hand,dy:Math.sin(angle)*hand})
  }
  const depot=dress()<.24+.55*p.age?'teak':'steel'
  const paint=Math.floor(dress()*4)
  // Every row has a predominant operation. Adjacent frames are often
  // bolted onto the same old work run, with occasional replacement bays.
  const trades=['letters','walks','packets','inward']
  const trade=trades.map(()=>trades[Math.floor(dress()*4)])
  const headroom=.04+.24*p.complexity
  const rows=[16.78+dress()*.83,28.421+(dress()-.5)*.731,32.13+dress()*.61]
  const positions=[-11.4,-7.87,-4.34,-.81,2.72,6.25,9.78]
  for(let row=0;row<3;row++)for(let col=0;col<positions.length;col++){
    const a=positions[col]
    if(row===0&&Math.abs(a-u)<3.15||row===1&&a>u-.4||row===2&&a>6.3)continue
    const saved=r(),key=base^Math.imul(1+row*8+col,0x6327adf7)
    const rand=postRoll(key)
    // Keep an approach bay near the final turn and an occasional long
    // unbroken line at high densities. The clean empty variant has none.
    const near=row===2&&col===5,front=row===0&&col===1
    if(p.density<=0||saved<1-Math.pow(p.density,.345)&&!(near&&p.density>.09||front&&p.density>.22))continue
    // At the second intake a full-width bench would block the outfeed.
    // Leave space for a handler beside a barrow or turn this entire bay.
    const east=row===0&&col===6&&p.density>.38
    if(east&&transfer){barrow(9.58,rows[0]-.041,0);continue}
    const dir=row===0?-1:1
    const shift=(rand()*2-1)*headroom
    let x=sign*(a+(rand()-.5)*(.08+.27*p.complexity))
    let y=rows[row]+shift,dx=dir,dy=0
    const west=col===0&&floor==='returns'
    const end=row===1&&positions[col+1]>u-.4&&floor==='fingers'
    if(east||west||end){
      dx=0;dy=sign*(east?-1:1)
      if(east){x=sign*9.579;y=16.867+.37*shift}
      else if(west){
        x=sign*(-12.034+.31*shift)
        y=[16.744,28.021,31.638][row]+.35*shift
      }else y=28.416+.55*shift
    }else if(floor==='staggered'){
      const step=col%2?.262:-.261
      if(row===0)y=Math.min(17.721,y+step)
      if(row===1)y=Math.max(27.806,y-step)
      if(row===2&&col<5)y=Math.min(33.11,y+step)
    }
    const style=rand()<.61*p.consistency+.14?trade[row]:trades[Math.floor(rand()*4)]
    const bins=style==='packets'?6+(rand()<.58?1:0):style==='walks'?11+Math.floor(rand()*3):10+Math.floor(rand()*3)
    const levels=style==='packets'?4:style==='walks'?7:5+(rand()<.63?1:0)
    const wood=style==='walks'||style!=='inward'&&(rand()<.77?depot==='teak':rand()<p.age)
    const top=1.896+rand()*.134,bar=top+.077
    const shade=rand()<.39?Math.floor(rand()*4):paint
    const number=(2*col+row*4+Math.floor(p.style*8))%16
    const priority=near||front||row===0&&Math.abs(a-u)<6.38||row===2&&col>=4
    const lastRun=near&&p.weirdness>.578
    const rack={x,y,dir,dx,dy,key,row,col,style,bins,levels,wood,top,bar,shade,number,priority,lastRun,lamps:[]}
    racks.push(rack)
    // Two separate 4 ft battens. Position matches post-assets.taskLight.
    // Measured from the centre of the frame, never from the room origin.
    const off=rand()<.035+.31*p.wear
    const lit=rand()<.21+.53*p.age?warm:cold
    for(const k of [-1,1]){
      const working=(!off||near)&&rand()>.027+.092*p.wear
      const power=working?.118+.067*rand():0
      const tint=rand()<.12?(lit===warm?cold:warm):lit
      const ox=.713*k,oy=-.165
      rack.lamps.push({ox,oy,power,tint})
      if(power)practicals.push([x+dx*ox-dy*oy,y+dy*ox+dx*oy,mainFloor+bar-.053,power,...tint,dx?.62:.06,dx?.06:.62,'enamel'])
    }
  }
  // The receiving throats occupy the long eastern wall, clear of the
  // end of every sorting row and clear of the turn into the upper stair.
  // Local -Y is the outfeed and local X runs along the wall.
  const banks=[{c:30.872,max:3},{c:16.68,max:3}]
  for(let b=0;b<banks.length;b++){
    if(p.density<=(b?.38:.026))continue
    const {c,max}=banks[b],rand=postRoll(base^Math.imul(b+1,0x1af623c5))
    const count=Math.min(max,1+Math.floor(.45+1.41*p.density+.91*rand()+.48*p.complexity))
    const gap=1.36
    const centre=c+(rand()-.5)*.68
    const long=rand()<.39
    for(let i=0;i<count;i++){
      const ax=(i-(count-1)*.5)*gap
      const n=b?12+i:17+Math.floor(count*.5)-i
      const x=13.752*sign,y=centre-ax*sign
      const bag=count===1?rand()<.5:i===count-1||i===0&&count>2&&rand()<.32
      const key=base^Math.imul(1+b*4+i,0xef19dd41)
      const lit=postRoll(key^0x1019449c)()>.071+.187*p.wear
      const lampHeight=3.381+(long?.126:0)
      chutes.push({x,y,key,bank:b,index:i,count,number:n,bag,long,paint,lampHeight,lit})
      if(lit)practicals.push([x-.648*sign,y,mainFloor+lampHeight-.16,.255,.988,1.068,.982,.075,.591,'enamel'])
    }
  }
  if(p.density>.285&&underWindow<.141+.51*p.density)barrow(u-.91+1.89*spare,14.092,1)
  if(p.density>.654&&spare<.727)barrow(-12.482,25.101,2)
  const occluders=shadows(profile,sign,cart,racks,chutes,barrows)
  return {racks,chutes,barrows,depot,paint,benchLayout:floor,occluders}
}
