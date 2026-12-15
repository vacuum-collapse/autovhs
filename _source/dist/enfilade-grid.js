// Lay out the domestic wings in two passes. Keep a path of adjoining
// cells, attach side rooms and light wells, then let individual tenants
// take in unused bays or move their party walls. The door builder will
// measure the remaining overlap on both sides of each connection.
import {domesticSeed} from './domestic.js'

const {min,max,abs,round,ceil,floor}=Math
const dirs=[[1,0],[-1,0],[0,-1],[0,1]]
const touches=([x,y],[X,Y])=>abs(x-X)+abs(y-Y)===1
const shared=([x,y],[X,Y])=>x===X&&y===Y
const extent=a=>max(...a.map(p=>p[0]))-min(...a.map(p=>p[0]))
function shuffled(items,r){
  const out=items.slice()
  for(let i=out.length-1;i>0;i--){
    const j=floor(r()*(i+1))
    ;[out[i],out[j]]=[out[j],out[i]]
  }
  return out
}

export function subdivideFlat(p,chains){
  if(p.original||p.classic)return
  const r=domesticSeed(p.seed^0x9ee55236)
  const pick=a=>a[floor(r()*a.length)]
  // Some apartments still tell the original whole-house story.
  if(!p.paris&&r()<.233)return
  const odd=.14*p.weirdness+.263*p.decoherence
  const mode=r()<odd?'return':pick(['court','crossing','gallery','spine','service','suite'])
  const quiet=r()<(p.paris?.672:.513)+.114*(1-p.weirdness)
  const span=mode==='spine'||mode==='service'
  const n=mode==='return'?6+Number(r()<.418):span?3+floor(3.21*r()):
    max(2,min(7,round(1.42+3.311*r()+p.complexity*1.436+p.scale*.714)))
  const {plain,loop,long}=chains(n)
  let pool=plain
  if(span)pool=long
  if(mode==='court'&&loop.length)pool=loop
  if(mode==='return')pool=loop.filter(path=>path.some((a,i)=>i&&a[1]<path[i-1][1]))
  if(mode==='crossing'){
    const cross=plain.filter(path=>extent(path)>=min(2,n-1))
    if(cross.length)pool=cross
  }
  const route=pick(pool.length?pool:loop.length?loop:plain)
  const points=route.map(p=>p.slice())
  const ymax=max(...route.map(q=>q[1]))
  const windows=[],branches=[],glass=new Set()
  function connect(a,b,window){
    if(window&&!glass.has(a)&&!glass.has(b)){
      windows.push([a,b])
      glass.add(a);glass.add(b)
    }else branches.push([a,b])
  }
  // Old shortcuts between non-consecutive rooms. From here one can see
  // a chamber that the walked line only reaches much later in the take.
  const neighbors=[]
  for(let a=0;a<n;a++)for(let b=a+2;b<n;b++)
    if(touches(route[a],route[b]))neighbors.push([a,b])
  for(const [a,b] of shuffled(neighbors,r)){
    if(r()<.57+.408*p.complexity)connect(a,b,r()<.621)
  }
  // A choked service corridor can have several large salons all on
  // one side. Each annex has a single parent, including on split floors.
  const candidates=[]
  const side=r()<.5?1:-1
  for(const [a,[x,y]] of route.entries())for(const [dx,dy] of dirs){
    const t=[x+dx,y+dy]
    if(t[1]<0||t[1]>ymax||route.some(q=>shared(q,t)))continue
    if(mode==='service'&&dx!==side)continue
    candidates.push([a,t])
  }
  const count=mode==='service'?2:r()<.25+.446*p.complexity?
    1+Number(r()<.174+odd+.33*p.complexity):0
  for(const [a,t] of shuffled(candidates,r)){
    if(points.length>=min(8,n+count))break
    if(extent([...points,t])>3||points.some(q=>shared(q,t)))continue
    connect(a,points.length,r()<.433)
    points.push(t)
  }

  const left=min(...points.map(p=>p[0]))
  const x=[0],y=[2.783+1.719*r()]
  const narrow=mode==='service'?0:mode==='crossing'?pick(points)[0]:null
  const transverse=mode==='gallery'?floor((ymax+1)*r()):null
  for(let i=0;i<=extent(points);i++){
    const w=i+left===narrow?3.873+.444*r():
      min(8.816,4.736+.843*p.scale+(mode==='court'?2.653:3.708)*r())
    x.push(x.at(-1)+w)
  }
  for(let i=0;i<=ymax;i++){
    const L=i===transverse?4.196+.339*r():
      min(ymax>4?7.612:10.047,4.547+1.176*p.scale+(span?3.2:4.036)*r())
    y.push(y.at(-1)+L)
  }
  const bounds=points.map(([a,b])=>{
    const i=a-left
    return {l:x[i],r:x[i+1],b:y[b],t:y[b+1],narrow:a===narrow||b===transverse}
  })
  // Move an internal party wall within a single row. Every old doorway
  // still has a shared pier after the neighbouring row moves separately.
  if(!span){
    for(const [i,[a,b]] of points.entries()){
      const j=points.findIndex(([u,v])=>a+1===u&&b===v)
      if(j<0)continue
      const L=bounds[i],R=bounds[j]
      const shift=(r()-.5)*min(2.94,L.r-L.l-3.816,R.r-R.l-3.816)
      L.r+=shift;R.l+=shift
    }
    const occupied=points.slice()
    for(const [i,[a,b]] of shuffled([...points.entries()],r)){
      const q=bounds[i]
      if(q.narrow||r()>(mode==='suite'?.896:.621))continue
      for(const s of shuffled([-1,1],r)){
        const key=[a+s,b],j=a+s-left
        if(j<0||j>=x.length-1||occupied.some(p=>shared(key,p)))continue
        const reach=min(13.612-q.r+q.l,(x[j+1]-x[j])*(.251+.722*r()))
        if(s<0)q.l-=reach
        else q.r+=reach
        occupied.push(key)
        break
      }
    }
  }
  // The tradesmen's corridor can creep sideways with each party
  // wall, keeping the side rooms on the same side. A former reception
  // room sometimes opens right in its middle, on the unoccupied side.
  const skew=mode==='service'&&r()<.471+.234*p.complexity
  if(skew){
    const shift=(.494+.273*r())*side
    const turn=r()<.396?1+floor(r()*(n-2)):n
    for(const [i,[,row]] of points.entries()){
      const offset=shift*(row<=turn?row:2*turn-row)
      bounds[i].l+=offset
      bounds[i].r+=offset
    }
    if(r()<.714){
      const hall=bounds[1+floor(r()*(n-2))]
      if(side>0)hall.l-=3.21+2.457*r()
      else hall.r+=3.21+2.457*r()
      hall.narrow=false
    }
  }
  const depth=1.2*ceil((y.at(-1)+3.27)/1.2)
  const graph=route.map(p=>p.join('.')).join('/')
  return {points,n,windows,branches,bounds,left,x,y,depth,graph,long:span&&!skew,mode,quiet,skew}
}

// The two wall centres may be several metres apart along their common
// face. Both the width of the reveal and its off-centre position are
// limited by the actual intersection of the rooms, in world space.
export function sharedPier(A,B,f,ix,graph,paris,borrowed,branch,p,roll){
  const across=f.ny!==0
  const a=across?max(A.x0,B.x0):max(A.y0,B.y0)
  const b=across?min(A.x1,B.x1):min(A.y1,B.y1)
  const broad=branch||graph.quiet&&roll()<.373
  const size=borrowed?1.321+1.084*roll():
    broad?2.176+1.798*roll():(paris?1.736:1.659)+.704*roll()
  const width=min(size,b-a-1.189)
  const spare=b-a-width-1.181
  const off=(roll()-.5)*spare*(.466+.534*p.complexity)
  const u=graph.long&&!branch?
    min(b-width*.5-.588,max(a+width*.5+.588,ix)):(a+b)*.5+off
  return {width,offset:(u-(across?f.x:f.y))*(across?f.ux:f.uy)}
}
