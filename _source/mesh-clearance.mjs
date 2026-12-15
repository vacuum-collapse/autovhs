// Narrow-phase validator for flight corridors. Clip each opaque mesh triangle
// to standing height. Measure the shortest XY distance to its actual polygon.
const {min,max,floor}=Math
function clip(poly,z,up){
  const next=[]
  let [u,v,w]=poly.at(-1),inside=up?w>=z:w<=z
  for(const [x,y,h] of poly){
    const keep=up?h>=z:h<=z
    if(keep!==inside){
      const t=(z-w)/(h-w)
      next.push([u+(x-u)*t,v+(y-v)*t,z])
    }
    if(keep)next.push([x,y,h])
    inside=keep;u=x;v=y;w=h
  }
  return next
}
function near2(x,y,p){
  let [a,b]=p.at(-1),lo=Infinity,hi=-Infinity,m=Infinity
  for(const q of p){
    const u=q[0]-a,v=q[1]-b,dx=x-a,dy=y-b
    const cross=dx*v-dy*u
    lo=min(lo,cross);hi=max(hi,cross)
    const t=max(0,min(1,(dx*u+dy*v)/(u*u+v*v||1)))
    m=min(m,(dx-u*t)**2+(dy-v*t)**2)
    a=q[0];b=q[1]
  }
  return lo>=-1e-8&&hi>1e-7||hi<=1e-8&&lo< -1e-7?0:m
}
export function obstacles(room,z=.088,Z=1.896){
  const {v,i,opaque}=room,cell=new Map()
  const xyz=j=>[v[j],v[j+1],v[j+2]]
  for(let n=0;n<opaque;n+=3){
    const a=12*i[n],b=12*i[n+1],c=12*i[n+2],kind=v[a+6]
    if(kind===15)continue
    const low=min(v[a+2],v[b+2],v[c+2]),high=max(v[a+2],v[b+2],v[c+2])
    if(low>Z||high<z)continue
    let poly=[xyz(a),xyz(b),xyz(c)]
    if(low<z)poly=clip(poly,z,true)
    if(high>Z)poly=clip(poly,Z,false)
    if(!poly.length)continue
    const xs=poly.map(q=>q[0]),ys=poly.map(q=>q[1])
    const x=min(...xs),X=max(...xs),y=min(...ys),Y=max(...ys)
    const tri={p:poly,x,X,y,Y,m:kind}
    for(let j=floor(x-.85);j<=X+.85;j++)for(let k=floor(y-.85);k<=Y+.85;k++){
      const id=k*512+j
      if(!cell.has(id))cell.set(id,[])
      cell.get(id).push(tri)
    }
  }
  return (x,y,limit=.85)=>{
    let gap=limit,closest
    for(const a of cell.get(floor(y)*512+floor(x))||[]){
      if(a.X+gap<x||a.x-gap>x||a.Y+gap<y||a.y-gap>y)continue
      const d=Math.sqrt(near2(x,y,a.p))
      if(d<gap){gap=d;closest=a}
    }
    return {gap,closest}
  }
}
