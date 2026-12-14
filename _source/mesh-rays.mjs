import assert from 'node:assert/strict'
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export function rays({v,i,opaque}){
  assert.ok(v.every(Number.isFinite)&&i.every(k=>k<v.length/12))
  const grid=new Map()
  const point=k=>[v[k],v[k+1],v[k+2]]
  for(let n=0;n<opaque;n+=3){
    const j=i[n]*12,a=point(j),b=point(i[n+1]*12),c=point(i[n+2]*12)
    const t=[a,sub(b,a),sub(c,a),v[j+6]]
    for(let k=Math.floor(Math.min(a[1],b[1],c[1]));k<=Math.max(a[1],b[1],c[1]);k++){
      if(!grid.has(k))grid.set(k,[])
      grid.get(k).push(t)
    }
  }
  return (from,to,ignore)=>{
    const d=sub(to,from)
    let hit
    for(let k=Math.floor(Math.min(from[1],to[1]));k<=Math.max(from[1],to[1]);k++)
      for(const [a,b,c,m] of grid.get(k)||[]){
        if(m===ignore)continue
        const h=cross(d,c),det=dot(b,h)
        if(Math.abs(det)<1e-10)continue
        const r=sub(from,a),u=dot(r,h)/det
        if(u< -1e-7||u>1.0000001)continue
        const q=cross(r,b),v=dot(d,q)/det
        if(v< -1e-7||u+v>1.0000001)continue
        const t=dot(c,q)/det
        if(t>0&&t<1&&(!hit||hit.t>t))hit={m,t}
      }
    return hit
  }
}
