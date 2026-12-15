// A classroom can be part of an old boarding school, a row of post-war
// workshops, a long low annexe or a school built round a covered yard.
// Keep this decision independent of the state of the furniture.
import {random} from './plan.js'

const {floor,round,ceil}=Math
const snap=x=>round(x*10)/10
const wings=[
  ['quadrangle','workshop','gallery','annex'],
  ['annex','pavilion','quadrangle','crank'],
  ['workshop','crossing','pavilion','gallery'],
  ['crank','crossing','quadrangle','annex']
]
export function schoolCampus(p){
  if(p.original||p.classic||p.seed==null)return
  const r=random(p.seed^0xc4737df8)
  if(r()<.187)return
  const set=wings[(p.edition||0)&3]
  const mode=r()<.119*p.weirdness+.221*p.decoherence?'reverse':set[floor(r()*set.length)]
  const across=mode==='gallery'||mode==='crossing'
  const odd=mode==='reverse',long=mode==='workshop'
  const transverse=across||odd
  const slim=long||mode==='pavilion'
  const nx=slim?1:transverse?3:2
  const ny=long?3+Number(r()<p.complexity*.81):
    across||odd?2:mode==='annex'?2+Number(r()<.641):3
  const scale=p.scale
  const W=long?11.1+.3*floor(6*r()):nx<=2?
    12.6+.3*floor(7*r()+5*scale):16.5+.3*floor(6*r()+5*scale)
  const depth=1.2*ceil((ny*9.96+3.6+1.84*scale+r()*5.51)/1.2)
  const publicHeight=mode==='gallery'||mode==='quadrangle'||r()<.208?
    3.426+.943*r():2.76
  return {mode,nx,ny,W:snap(W),depth:snap(depth),publicHeight}
}

function pitch(a,b,n,gaps,r){
  // Complete the enclosure exactly. Every remaining frontage still
  // accommodates a pair of folded leaves and a run of teaching desks.
  const weights=Array.from({length:n},()=>.187+r())
  const extra=b-a-n*6.017-gaps.reduce((s,v)=>s+v,0)
  const sum=weights.reduce((s,v)=>s+v,0)
  const strips=[]
  let x=a
  for(let i=0;i<n;i++){
    const X=i===n-1?b:snap(x+6.017+extra*weights[i]/sum)
    strips.push([x,X])
    x=X+(gaps[i]||0)
  }
  return strips
}

// Each row can have a different number of classrooms and a different
// rhythm of cross passages. A single uninterrupted room across a whole
// row is reserved for a long glazed court, a hall or an open workshop.
export function schoolRows(campus,root,line,r){
  const {mode,nx,ny}=campus
  const [south,east,north,west]=root.edge
  const gap=()=>2.4+.3*floor(r()*3.9)
  const widths=Array.from({length:ny-1},()=>gap())
  if(mode==='gallery'||mode==='crank')widths[0]+=1.53
  const rows=pitch(root.y,root.Y,ny,widths,r)
  const grid=[],lanes=[south]
  const count=Array(ny).fill(nx)
  if(mode==='pavilion')count[0]=2
  if(mode==='quadrangle'||mode==='pavilion')count[1]=1
  if(mode==='gallery')count[1]=2
  if(mode==='annex'&&ny===3&&r()<.468)count[1]=1
  for(let j=0;j<ny-1;j++){
    const road=line(0,rows[j][1]+widths[j]*.5,west.p,east.p,widths[j])
    road.lo=root.x;road.hi=root.X
    lanes.push(road)
  }
  lanes.push(north)
  let previous
  for(let j=0;j<ny;j++){
    const n=count[j]
    const gapSizes=Array.from({length:n-1},()=>gap())
    const [y,Y]=rows[j]
    const align=previous?.length===n&&r()<.51
    const files=align?previous:pitch(root.x,root.X,n,gapSizes,r)
    const edges=[west]
    for(let i=1;i<n;i++){
      const a=files[i-1][1],b=files[i][0]
      const road=line(1,(a+b)*.5,lanes[j].p,lanes[j+1].p,b-a)
      road.lo=y;road.hi=Y
      edges.push(road)
    }
    edges.push(east)
    grid.push(files.map(([x,X],col)=>({x,y,X,Y,row:j,col,
      edge:[lanes[j],edges[col+1],lanes[j+1],edges[col]]})))
    previous=files
  }
  return grid.flat()
}

// Direction pairs are doors on the south, east, north and west walls.
// The old shortest-path solver still owns each intervening corridor.
// A court is a physical room crossed on its long or short axis.
export function schoolCircuit(campus,blocks,r,sign){
  const {mode,ny}=campus
  const order=[]
  const L=sign*(r()<.5?-1:1)
  const east=L>0?1:3,west=4-east
  const rows=Array.from({length:ny},(_,j)=>blocks.filter(b=>b.row===j))
  if(L<0)for(const row of rows)row.reverse()
  function place(row,i,a,b,court=false){
    const q=rows[row][i]
    order.push({b:q,start:q.ports[a],end:q.ports[b],court})
  }
  if(mode==='workshop'){
    const through=ny===4?1+floor(2*r()):r()<.65?1:-1
    for(let j=0;j<ny;j++)place(j,0,0,2,j===through)
  }else if(mode==='pavilion'){
    place(0,0,west,east,true)
    place(0,1,west,2)
    place(1,0,0,2,r()<.48)
    place(2,0,0,2)
  }else if(mode==='quadrangle'){
    place(0,0,0,r()<.354?east:2)
    place(1,0,0,2,true)
    if(r()<.546)place(2,0,0,east)
    place(2,1,r()<.5?0:west,2)
  }else if(mode==='gallery'||mode==='crossing'){
    const first=r()<.361
    place(0,0,0,east)
    place(0,1,west,east,!first)
    if(!first||r()<.437)place(0,2,west,2)
    if(mode==='gallery')place(1,1,0,2,first)
    else{
      place(1,2,0,west)
      if(first)place(1,1,east,west,true)
    }
  }else if(mode==='reverse'){
    place(0,0,0,2)
    place(1,0,0,east)
    place(1,1,2,0,true)
    place(0,1,2,east)
    place(0,2,west,2)
  }else if(mode==='crank'){
    place(0,0,0,2)
    place(1,0,0,east)
    place(1,1,west,2)
    place(2,1,0,west)
  }else return
  return order
}
