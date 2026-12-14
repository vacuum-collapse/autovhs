// Fit storage and salvage to the actual return walls. A patch belongs to
// its source, so a change of classroom moves the contents and exclusions
// together. No floor coordinates here are tied to the order of the walk.
import {wallPoint,localPoint,footprint} from './class-catalogue.js'
import {random} from './plan.js'

const {abs,max,min,hypot,floor}=Math
const clamp=x=>max(0,min(1,x))
const dist=(a,b)=>hypot(max(0,b.x-a.X,a.x-b.X),max(0,b.y-a.Y,a.y-b.Y))
const rectangle=(p,a,b,d,e)=>{
  const q=localPoint(p,(a+b)*.5,(d+e)*.5)
  return footprint({...q,nx:p.nx,ny:p.ny},abs(b-a),abs(e-d))
}
const spans=(b,side)=>side%2?b.Y-b.y:b.X-b.x
function pathSegments(c){
  return c.points.slice(1).map(([x,y],i)=>{
    const [X,Y]=c.points[i]
    return {x:min(x,X),y:min(y,Y),X:max(x,X),Y:max(y,Y)}
  })
}
function storage(c,b,p,path,r){
  const w=spans(b,b.returnWall)
  const list=b.cases=[]
  if(p.density<.081)return
  const side=r()<.5?-1:1
  const teacher=b.use==='lesson'||b.use==='high'
  const wet=b.use==='wash'
  for(const s of [side,-side]){
    if(r()>p.density*(s===side?1.524:.793))continue
    const outer=w*.5-(b.use==='assembly'?1.477:b.use==='cook'?1.003:.709)
    const inner=1.332
    const width=min(outer-inner,.837+1.191*r())
    if(width<.691)continue
    const u=s*(inner+width*.5+max(0,outer-inner-width)*r())
    const point=wallPoint(b,b.returnWall,u)
    const tall=wet||!teacher&&r()<.363||s!==side&&r()<.681
    const kind=wet?'bins':tall?'wardrobe':'drawers'
    const height=wet?1.72:tall?1.917:.923
    for(const depth of tall?[.37,.292,.239]:[.327,.267,.204]){
      const area=rectangle(point,-width*.5,width*.5,0,depth+.045)
      if(path.some(a=>dist(a,area)<1.02))continue
      if(b.furniture.some(q=>dist(q.area,area)<.054))continue
      if(b.booth&&dist(b.booth.area,area)<.147)continue
      const x=.5*(area.x+area.X),y=.5*(area.y+area.Y)
      const seed=floor(4294967296*r())>>>0
      list.push({...point,side:s,u,area,width,depth,kind,height,seed})
      c.occluders.push([{x,y},area.X-area.x,area.Y-area.y,.043,height])
      break
    }
  }
}

function loose(c,b,p,path,r){
  const area=[...b.furniture,...b.cases].map(q=>q.area)
  if(b.booth)area.push(b.booth.area)
  const at=wallPoint(b,b.returnWall)
  area.push(rectangle(at,-1.173,1.173,0,.203))
  if(b.use==='cook'||b.use==='wash'||b.use==='assembly'){
    area.push(rectangle(b.origin,-b.w*.5,b.w*.5,0,b.use==='assembly'?1.283:.773))
  }else if(b.piano)area.push(rectangle(b.origin,-2.116,-.219,0,1.268))
  const wear=.45*p.wear+.29*p.age+.47*(1-p.cleanliness),rubble=p.rubble??.32
  if(p.classic||p.cleanliness>.945&&rubble<.841&&p.wear<.837)return
  const quantity=clamp((.143+.774*wear)*(.361+.701*rubble))
  const damage=clamp((.039+.967*wear)*(.491+.514*p.disorder))
  const kind=b.use==='cook'?'kitchen':'school'
  function place(anchor,u,w,front,depth,stocks,large){
    const box=rectangle(anchor,u-w*.5,u+w*.5,front,front+depth)
    const {x,y,X,Y}=box
    const blocked=area.filter(q=>dist(q,box)<.052).map(q=>[q.x-.041,q.y-.041,q.X+.041,q.Y+.041])
    // Keep an extra gap for drift before the shared settle pass tests
    // individual supports. This also covers a bent leg near a doorway.
    if(path.some(q=>dist(q,box)<1.036))return
    const pile=large&&p.wear>.563&&rubble>.611&&r()<.59
    const seed=floor(4294967296*r())>>>0
    const material={parquet:'wood',lino:'vinyl',tile:'tile'}[b.floor]
    c.debris.push({seed,kind,stocks,blocked,pile,damage,floor:material,amount:quantity,
      polygon:[[x,y],[X,y],[X,Y],[x,Y]],height:pile?1.427:.393,z:0})
  }
  const side=b.cases[0]?.side||(r()<.5?-1:1)
  if(b.cases.length){
    const a=b.cases[0],source=b.use==='cook'?['crockery','cloth','wood']:
      b.use==='wash'?['cloth','tile','household']:['classroom','books','paper','wood']
    place(a,0,min(a.width+.22,1.81),a.depth+.057,1.121,source,true)
  }
  const fallen=b.use==='high'?['glass','plaster','wood','paper']:
    b.use==='wash'?['tile','cloth']:['plaster','wood','classroom']
  place(at,-side*.428,1.378,.247,1.131,fallen,false)
  if((b.use==='lesson'||b.use==='high')&&(p.clutter>.423||p.wear>.61)){
    place(b.origin,side*.682,1.491,.213,1.361,['classroom','plaster','pens'],false)
  }
}

function displays(c,p,path,r){
  const sites=c.displays=[]
  const offers=[]
  for(const q of c.panels){
    const gap=q.width*.5
    const blank=q.visible?[[q.lo+.269,-gap-.269],[gap+.832,q.hi-.367]]:
      [[q.lo+.672,q.hi-.672]]
    const spans=q.window?blank.flatMap(([a,b])=>[[a,min(b,q.window.lo-.16)],[max(a,q.window.hi+.16),b]]):blank
    for(const [a,b] of spans){
      if(b-a<1.138)continue
      const w=min(2.741,b-a-.187)
      const u=(a+b)*.5+(b-a-w)*(r()-.5)*.81
      const point={...localPoint(q,u,0),nx:q.nx,ny:q.ny}
      const box=rectangle(point,-w*.5,w*.5,0,.154)
      const d=min(...path.map(t=>dist(t,box)))
      if(d<.961||d>7.23)continue
      const chance=r()-.071*d
      offers.push({...point,w,d,chance,axis:q.face%2,block:q.block,face:q.face})
    }
  }
  offers.sort((a,b)=>b.chance-a.chance)
  const maxSites=3+floor(p.ornament*5+p.density*3+c.visit.length*.57)
  for(const site of offers){
    if(sites.length>=maxSites)break
    if(sites.some(a=>hypot(a.x-site.x,a.y-site.y)<3.15))continue
    const cards=sites.filter(a=>a.kind==='board').length
    const to=c.doors.filter(d=>d.open&&d.block!==site.block)
      .map(d=>({...d,aside:-(d.x-site.x)*site.ny+(d.y-site.y)*site.nx,
        facing:(d.x-site.x)*site.nx+(d.y-site.y)*site.ny}))
      .filter(d=>abs(d.aside)>1.43&&d.facing>-.3&&d.facing<3.86)
      .sort((a,b)=>abs(a.aside)-abs(b.aside))
    const roll=r()
    const label=to[0]
    const kind=cards===0?'board':label&&roll<.271?'pointer':site.w>1.63&&roll<.632&&p.density>.118?'cabinets':
      roll>.736&&cards<3?'board':'pins'
    const target=kind==='pointer'?{toward:label.aside<0?-1:1,destination:label.use,number:label.number}:null
    sites.push({...site,kind,target,seed:floor(4294967296*r())>>>0})
  }
}

// A glazed preparation room occupies a back corner in some of the
// wider chambers. Test the actual approach, heater, cupboard run and
// folded leaves before trading any loose seating for the new enclosure.
export function preparation(c,ctx){
  const p=ctx.profile,r=random(p.seed^0x27810f)
  if(p.complexity<.219||r()>.329+.68*p.complexity)return
  const path=pathSegments(c),offers=[]
  for(const id of c.visit){
    const b=c.blocks[id]
    if(b.w<7.6||b.d<6.78||b.use==='wash')continue
    for(const s of [-1,1]){
      const w=2.011+.614*r(),depth=1.647+.413*r()
      const a=s*(.5*b.w-.176-w*.5),v=b.d-.352-depth
      const point={...localPoint(b.origin,a,v),nx:-b.origin.nx,ny:-b.origin.ny}
      const area=rectangle(point,-w*.5,w*.5,-depth,0)
      if(path.some(q=>dist(area,q)<1.17))continue
      if(dist(area,rectangle(wallPoint(b,b.returnWall),-1.228,1.228,0,.241))<.154)continue
      // Keep observation windows, operating leaves and the side door
      // clear. A booth in this corner cannot occupy a through aperture.
      if(c.doors.some(q=>q.block===id&&dist(area,rectangle(q,-q.width-.097,q.width+.097,-.456,0))<.149))continue
      if(c.panels.some(q=>q.block===id&&q.window&&dist(area,rectangle(q,q.window.lo,q.window.hi,-.261,0))<.125))continue
      const touched=b.furniture.filter(q=>dist(q.area,area)<.183)
      if(touched.length>max(1,floor(b.furniture.length*.163)))continue
      if(touched.length&&touched.length===b.furniture.length)continue
      const h=b.height>3?2.492:2.331
      const booth={...point,w,depth,h,area,side:s,seed:floor(4294967296*r())>>>0}
      const value=1.26*r()+.061*b.w+.461*(b.use==='high')-.216*touched.length
      offers.push({b,booth,touched,value})
    }
  }
  if(!offers.length)return
  const {b,booth,touched}=offers.sort((a,b)=>b.value-a.value)[0]
  b.booth=booth
  b.furniture=b.furniture.filter(q=>!touched.includes(q))
  c.occluders=c.occluders.filter(([a])=>!touched.some(q=>a.x===q.x&&a.y===q.y))
  const {x,y,X,Y}=booth.area,{side:s,w,depth,h}=booth
  const add=(a,l,H)=>ctx.wall(a.x,a.y,a.X,a.Y,l,H)
  const front=rectangle(booth,-w*.5,w*.5,-.116,0)
  const side=rectangle(booth,s*(w*.5-.093),s*w*.5,-depth,0)
  add(front,0,1.089);add(front,2.067,h);add(side,0,h)
  add(booth.area,h-.071,h)
  c.occluders.push([{x:.5*(x+X),y:.5*(y+Y)},X-x,Y-y,h-.084,h])
  const at=localPoint(booth,0,-.469*depth)
  c.practicals.push([at.x,at.y,h-.118,.416,1.082,1.039,.898,booth.nx?.093:.487,booth.ny?.093:.487])
}

// A bag should come to rest directly below a peg. Small loose kit can
// also use the plywood top of a desk as a support. Reserve that half
// before drawing the static booklets on the other pupil's side.
function leftBehind(c,p,path){
  if(p.classic||p.clutter<.19||p.density<.09)return
  function support(box,stock,seed,z,height,amount){
    const {x,y,X,Y}=box
    const floor=z?'wood':{parquet:'wood',lino:'vinyl',tile:'tile'}[c.floor]
    c.debris.push({seed,kind:'school',stocks:[stock],blocked:[],pile:false,damage:0,
      floor,amount,z,height,polygon:[[x,y],[X,y],[X,Y],[x,Y]]})
  }
  for(const id of c.visit){
    const b=c.blocks[id]
    if(b.use!=='lesson')continue
    const r=random(b.seed^0x2592fc3)
    let available=Math.ceil(4*p.clutter)
    for(const unit of b.furniture){
      if(!available||unit.kind!=='desk'||r()>.382+p.clutter*.43)continue
      const s=unit.upside?-unit.hand:r()<.5?-1:1
      const box=rectangle(unit,.301*s-.233,.301*s+.233,-.407,.006)
      if(path.some(q=>dist(q,box)<1.02))continue
      unit.kitSide=s
      support(box,'pens',unit.seed^0x3fc7,.724,.168,.613)
      available--
    }
  }
  let bags=2
  for(const site of c.displays){
    if(site.kind!=='pins'||!bags)continue
    const d=min(.742,site.d-.893)
    if(d<.367)continue
    const box=rectangle(site,-site.w*.431,site.w*.431,.087,d+.087)
    if(path.some(q=>dist(q,box)<.981))continue
    support(box,'schoolbag',site.seed^0x79bd,0,.543,.427)
    bags--
  }
}

export function assignSites(c,p){
  const path=pathSegments(c)
  c.debris=[]
  for(const id of c.visit){
    const b=c.blocks[id],r=random(b.seed^0x238f751)
    storage(c,b,p,path,r)
    loose(c,b,p,path,r)
  }
  displays(c,p,path,random(p.seed^0x14dc63fe))
  leftBehind(c,p,path)
}

