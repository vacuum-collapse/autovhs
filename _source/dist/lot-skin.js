// A compound box can contain a sliver of air, for example between
// the scrolled arms of a chair. After resolving the conservative drop
// test, check that the load path touches the visible skin on BOTH sides.
// Plane and edge equations are cached in model space once per item.
import {lotModel} from './lot-kit.js'
import {lotBasis} from './lot-basis.js'
const {abs,min,max}=Math
const {minus,unit,cross,dot,transposed}=lotBasis
const sheets=new WeakMap()
function sheet(item){
  let skin=sheets.get(item)
  if(skin)return skin
  const {vertices:v,indices:T}=lotModel(item,0)
  const planes=new Float32Array(T.length/3*22)
  let m=0
  const at=i=>[v[i*12],v[i*12+1],v[i*12+2]]
  const line=(u,p)=>{
    planes[m++]=u[0];planes[m++]=u[1];planes[m++]=u[2];planes[m++]=dot(u,p)
  }
  for(let i=0;i<T.length;i+=3){
    const a=at(T[i]),b=at(T[i+1]),c=at(T[i+2])
    const A=minus(b,a),B=minus(c,b),C=minus(a,c)
    const n=unit(cross(A,B))
    if(dot(n,n)<.9)continue
    for(let j=0;j<3;j++){
      planes[m++]=min(a[j],b[j],c[j])
      planes[m++]=max(a[j],b[j],c[j])
    }
    line(n,a)
    line(unit(cross(n,A)),a)
    line(unit(cross(n,B)),b)
    line(unit(cross(n,C)),c)
  }
  skin=planes.subarray(0,m)
  sheets.set(item,skin)
  return skin
}
function nearSkin(b,p){
  if(!b.item.draw)return true
  const [x,y,z]=transposed(b.axes,minus(p,b.origin))
  const f=sheet(b.item)
  const d=min(.018,.0064+.00057*b.item.mass)
  for(let i=0;i<f.length;i+=22){
    if(x<f[i]-d||x>f[i+1]+d||y<f[i+2]-d||y>f[i+3]+d||z<f[i+4]-d||z>f[i+5]+d)continue
    if(abs(x*f[i+6]+y*f[i+7]+z*f[i+8]-f[i+9])>d)continue
    if(x*f[i+10]+y*f[i+11]+z*f[i+12]<f[i+13]-d)continue
    if(x*f[i+14]+y*f[i+15]+z*f[i+16]<f[i+17]-d)continue
    if(x*f[i+18]+y*f[i+19]+z*f[i+20]<f[i+21]-d)continue
    return true
  }
  return false
}
function planted(b){
  if(!b.item.draw||b.axes[2][2]>.99999)return true
  const {vertices:v}=lotModel(b.item,0)
  const a=b.axes[0][2],c=b.axes[1][2],d=b.axes[2][2],z=b.origin[2]-.012
  for(let i=0;i<v.length;i+=12)if(a*v[i]+c*v[i+1]+d*v[i+2]+z<0)return true
  return false
}
export function lotSupported(b){
  if(!b.bearing?.length)return false
  let contacts,ground=false
  for(const p of b.bearing){
    if(!p.other){ground=true;continue}
    if(!contacts)contacts=new Map()
    let cell=contacts.get(p.other)
    if(!cell)contacts.set(p.other,cell={x:0,y:0,z:0,sum:0,points:[]})
    const w=p.weight||1
    cell.sum+=w
    cell.x+=p.x*w;cell.y+=p.y*w;cell.z+=p.z*w
    cell.points.push(p)
  }
  if(ground&&!planted(b))return false
  if(!contacts)return ground
  for(const [other,cell] of contacts){
    const meets=p=>nearSkin(other,p)&&nearSkin(b,p)
    const x=cell.x/cell.sum,y=cell.y/cell.sum,z=cell.z/cell.sum
    if(meets([x,y,z]))continue
    // A seat on four neighbouring feet may have no middle surface.
    // Test the corners and the near ends of each bearing, too.
    let visible=0
    for(const p of cell.points){
      if(meets([p.x,p.y,p.z])||
        meets([.92*p.x+.08*x,.92*p.y+.08*y,.92*p.z+.08*z])){
        visible+=p.weight||1
      }
    }
    if(visible<.29*cell.sum)return false
  }
  return true
}
