
// Four generations of one borough's public offices. The portal axes stay
// opposite. On each side the internal half angles divide exactly the arc
// left between them, so even unequal wedges meet on the same arris.
const {PI,sin,cos,min,max}=Math
const schemes=['registry','rates','records','baths']
const uses=[
  null,
  ['LOCAL TAXATION','COUNCIL TAX','RECEIPTS','HERE'],
  ['CIVIC CENTRE','PUBLIC RECORDS','REFERENCE','ONLY'],
  ['RIVERSIDE BATHS','ENQUIRIES','RETURN','KEYS HERE']
]
const services=[
  null,
  ['ARREARS','PAYMENTS','BENEFITS','VALUATION','RELIEF','REFUNDS','ASSESSMENT'],
  ['SEARCHES','DEEDS','PLANNING','LICENCES','TRANSFERS','COPIES','ARCHIVES'],
  ['MEMBERS','CLUBS','SLIPPER BATHS','SEASON TICKETS','LOST PROPERTY','SCHOOLS','LESSONS']
]
function field(n){
  let x=n|0
  x=Math.imul(x^x>>>16,0x7feb352d)
  x=Math.imul(x^x>>>15,0x846ca68b)
  return ((x^x>>>16)>>>0)/4294967296
}

export function charter(profile,n,baseRadius,baseHeight,baseNotch){
  const {style=.1,seed=0,complexity=.48,ornament=.52,scale=.48,weirdness=.5}=profile
  const hash=i=>field(seed+i)
  const family=style<.242?0:style<.483?1:style<.745?2:3
  const lineage=schemes[family]
  const angle=PI/n,half=n/2,weights=Array(n).fill(angle)
  if(family){
    for(const start of [0,half]){
      let sum=0
      for(let j=1;j<half;j++){
        const i=j+start
        weights[i]=1+(.169+complexity*.36)*(hash(164+i)-.5)
        sum+=weights[i]
      }
      const factor=angle*(half-1)/sum
      for(let j=1;j<half;j++)weights[start+j]*=factor
    }
  }
  let heading=0
  const notch=baseNotch+[0,-.224,.366,-.323][family]
  const wedges=weights.map((arc,i)=>{
    const angle=family?heading:i*Math.PI*2/n
    heading+=arc+weights[(i+1)%n]
    return {angle,arc,start:notch*cos(arc),inner:notch*sin(arc)}
  })
  const radius=baseRadius+[0,.64,-.29,.21][family]
  const height=baseHeight+[0,1.284+.33*scale,2.38+.175*scale,.76][family]
  const top=height+.86+complexity*1.41+[0,1.08,-.355,.72][family]
  const variant=Math.floor(hash(927)*4)
  const works=family===1?'tube':family===2?'shutter':family===3?'key':null
  const enabled=works&&weirdness>.055&&hash(78)<.81+.29*weirdness
  const history={
    family,lineage,variant,notch,radius,height,top,complexity,weirdness,
    gallery:family===2?3.12:0,
    follow:family?weirdness>.24&&(weirdness>.86||hash(721)<.1+.77*weirdness):
      variant===3&&weirdness>.46,
    anomaly:enabled?works:'copy',reverse:family===1&&weirdness>.33&&hash(606)<.4+.34*weirdness,
    clockFace:hash(13),boardDepth:3.31,
    // At some offices an earlier brass inventory number has survived.
    tag:!family&&variant<3?'T 82':'A174',
    frosted:profile.material!=='yellow'&&hash(114)<.56+.435*ornament,
    year:[1938,1895,1967,1908][family],
    refit:[1976,1981,1996,1986][family]+(variant%2)
  }
  if(history.refit>1996)history.refit=1996
  return {history,wedges,head:uses[family],desks:services[family]}
}

export function precinct(h,sector,index,portal,radius,w,length,seed){
  if(!h.family)return [w,length]
  if(portal)return [w,radius]
  const variation=field(seed+713+index)
  // Preserve 2.57 m ahead of the writing shelf. Otherwise the high
  // gallery of a short ten-arm plan can bring two strip lights together.
  const end=max(12.14,sector.start+4.94,min(17.25,length+.61+(variation-.5)*(.82+h.complexity*1.493)))
  const gap=.081+field(seed+349+index)*.54
  const requested=w+gap+(h.family===2?-.154:.163)
  return [min(requested,end*Math.tan(sector.arc)-.213),end]
}

export function amenity(h,bay,target,n){
  if(bay.main||bay.portal)return ''
  // The bay opposite the window preserves the building's earlier use.
  // A second recess can survive where a long counter was removed.
  const opposite=bay.k===(target+n/2)%n
  if(!h.family)return h.frosted&&opposite?'ledger':''
  if(!opposite&&(bay.k%2!==h.variant%2||bay.salt>.081+.21*h.complexity))return ''
  return h.family===1?'wicket':h.family===2?'stacks':'turnstile'
}

export function servicePoint(history,frame,s){
  if(history.anomaly==='copy')return null
  const kind=history.anomaly
  const u=kind==='shutter'?0:.662,v=kind==='shutter'?.048:-.206
  const [x,y]=frame.point(u,s+v)
  const z=kind==='tube'?1.335:kind==='key'?1.158:1.591
  const entry=kind==='tube'?2.185:kind==='key'?1.589:2.334
  return {kind,x,y,z,u,v,source:{x,y,z:entry},reverse:history.reverse}
}

