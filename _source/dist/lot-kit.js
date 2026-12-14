import {lotBasis} from './lot-basis.js'
import {printUV} from './printing.js'
import {lotRelief} from './lot-relief.js'
const {plus,minus,scale,dot,cross,unit,identity,spin,rotate,combine}=lotBasis
const finishes=['wood','steel','chrome','plastic','rubber','fabric','vinyl','paper','leather','ceramic','shade','glass','print','tartan','ticking','damask','ink','light','section','stock','plaster','cloth','upright','tube']
const both=[-1,1]
const tau=Math.PI*2
export function lotColor(hex){
  if(!/^#[\da-f]{6}$/i.test(hex))throw Error('Use six-digit sRGB in the furniture kit')
  const value=parseInt(hex.slice(1),16)
  return [16,8,0].map(shift=>{
    const c=((value>>shift)&255)/255
    return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)
  })
}
// The contact validator and instance stream need the same geometry.
// Copy to the transferable room buffer only at the end of the build.
const models=new WeakMap()
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const blockage=new Float32Array(128)
for(let i=0;i<64;i++)blockage[alphabet.charCodeAt(i)]=i/63
// The same library entry can be carried into another room, placed on its
// side or covered by other furniture. Only self-shadow is invariant here.
// Leave emissive paint alone. Give warm light reflected inside the case
// a small allowance, particularly with the coarsest collision proxies.
export function shadeModel(name,lod,mesh){
  const record=lotRelief[name]?.[lod]
  if(!record)return false
  const {vertices:v,indices}=mesh
  const n=v.length/12
  if(record[1].length!==n)return false
  let fingerprint=n
  for(let i=0;i<v.length;i+=12)for(let k=0;k<3;k++){
    fingerprint=Math.imul(fingerprint^Math.round(v[i+k]*10000),16777619)
  }
  for(const i of indices)fingerprint=Math.imul(fingerprint^i,16777619)
  if(record[0]!==fingerprint)return false
  const data=record[1],gain=lod===0?.717:lod===1?.618:.509
  for(let i=0,j=0;i<n;i++,j+=12){
    const b=blockage[data.charCodeAt(i)]
    if(b===0||v[j+9]===17)continue
    const strength=1.-gain*b
    v[j+11]*=strength
    if(v[j+9]!==16){
      v[j+6]*=1.+.041*b*(1.-v[j+6])
      v[j+8]*=1.-.065*b
    }
  }
  return true
}
export function lotModel(item,lod=0){
  let levels=models.get(item)
  if(!levels)models.set(item,levels=[])
  if(levels[lod])return levels[lod]
  const mesh=makeModel(item,lod)
  shadeModel(item.id,lod,mesh)
  return levels[lod]=mesh
}
export function makeModel(item,lod){
  const v=[],idx=[]
  let base=[0,0,0],axes=identity
  const place=p=>plus(base,rotate(axes,p))
  const direct=n=>rotate(axes,n)
  function group(position,rotation,f){
    const prev=base,R=axes
    base=place(position)
    if(rotation)axes=combine(axes,spin(rotation))
    f()
    axes=R;base=prev
  }
  function paint(hex,finish='plastic',pigment=0,ambient=1){
    const id=finishes.indexOf(finish)
    if(id<0)throw Error(item.id+' unknown finish '+finish)
    return [...lotColor(hex),id,pigment,ambient]
  }
  function vertex(p,n,coat){
    const i=v.length/12
    v.push(...place(p),...direct(n),...coat)
    return i
  }
  function emit(points,coat,normals=null,centre=null){
    const [a,b,c]=points
    const flat=normals?null:unit(cross(minus(b,a),minus(c,a)))
    if(centre&&dot(flat,minus(a,centre))<0){
      points.reverse()
      for(let i=0;i<3;i++)flat[i]=-flat[i]
    }
    const start=v.length/12
    for(let i=0;i<points.length;i++){
      vertex(points[i],normals?normals[i]:flat,coat)
      if(i>=2)idx.push(start,start+i-1,start+i)
    }
  }
  const tri=(a,b,c,coat,normals)=>emit([a,b,c],coat,normals)
  const quad=(a,b,c,d,coat,normals)=>emit([a,b,c,d],coat,normals)
  function box(center,size,coat,bevel=0,rotation=null){
    const h=size.map(s=>s*.5)
    const k=Math.max(0,Math.min(bevel,.998*Math.min(...h)))
    const inner=h.map(r=>r-k),zero=[0,0,0]
    group(center,rotation,()=>{
      const corner=(signs,axis)=>signs.map((s,i)=>s*(axis===i?h[i]:inner[i]))
      for(let axis=0;axis<3;axis++){
        const j=(axis+1)%3,l=(axis+2)%3
        for(const s of both){
          const point=(a,b)=>{
            const P=[0,0,0]
            P[axis]=s;P[j]=a;P[l]=b
            return P
          }
          const cap=[point(-1,-1),point(1,-1),point(1,1),point(-1,1)]
          emit(cap.map(p=>corner(p,axis)),coat,null,zero)
          if(k)for(const t of both){
            const a=point(t,-1),b=point(t,1)
            emit([corner(a,axis),corner(b,axis),corner(b,j),corner(a,j)],coat,null,zero)
          }
        }
      }
      if(k)for(const x of both)for(const y of both)for(const z of both){
        emit([0,1,2].map(n=>corner([x,y,z],n)),coat,null,zero)
      }
    })
  }
  function rod(a,b,r,coat,sides=8,caps=true){
    const z=unit(minus(b,a))
    const x=unit(cross(Math.abs(z[2])>.91?[0,1,0]:[0,0,1],z)),y=cross(z,x)
    const top=[],bottom=[],start=v.length/12
    for(let i=0;i<sides;i++){
      const n=plus(scale(x,Math.cos(i*tau/sides)),scale(y,Math.sin(i*tau/sides)))
      const d=scale(n,r)
      bottom.push(plus(a,d));top.push(plus(b,d))
      vertex(bottom[i],n,coat);vertex(top[i],n,coat)
      const j=start+i*2,k=start+((i+1)%sides)*2
      idx.push(j,k,k+1,j,k+1,j+1)
    }
    if(caps){emit(bottom.reverse(),coat);emit(top,coat)}
  }
  function lathe(origin,profile,coat,sides=10){
    const ring=Array.from({length:sides},(_,i)=>[Math.cos(tau*i/sides),Math.sin(tau*i/sides)])
    group(origin,null,()=>{
      for(let j=1;j<profile.length;j++){
        const [r,z]=profile[j-1],[R,Z]=profile[j]
        if((r===R&&z===Z)||(!r&&!R))continue
        const [u,,w]=unit([Z-z,0,r-R])
        const start=v.length/12
        for(let i=0;i<sides;i++){
          const [x,y]=ring[i],n=[x*u,y*u,w]
          vertex([r*x,r*y,z],n,coat)
          vertex([R*x,R*y,Z],n,coat)
          const a=start+2*i,b=start+2*((i+1)%sides)
          if(r)idx.push(a,b,b+1)
          if(R)idx.push(a,b+1,a+1)
        }
      }
    })
  }
  // The ink channel is free to carry UVs on printed surfaces. Corner
  // order follows the page (TL TR BR BL) and faces the reader.
  function print(key,points,ambient=1,crop=null){
    const [tl,tr,br,bl]=points
    const n=unit(cross(minus(bl,tl),minus(tr,tl)))
    const at=(p,x,y)=>vertex(p,n,[...printUV(key,x,y),1,16,0,ambient])
    const [u,v,U,V]=crop??[0,0,1,1]
    const a=at(tl,u,v),b=at(tr,U,v),c=at(br,U,V),d=at(bl,u,V)
    idx.push(a,d,c,a,c,b)
  }
  item.draw({paint,box,rod,lathe,tri,quad,group,print},lod)
  if(v.length/12>65535||!idx.length||!v.every(Number.isFinite))throw Error('Invalid lot mesh '+item.id)
  return {vertices:new Float32Array(v),indices:new Uint16Array(idx)}
}
