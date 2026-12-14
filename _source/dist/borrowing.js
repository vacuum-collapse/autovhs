import {tableSet} from './table-set.js'
import {luggage} from './luggage.js'
// Whole, movable furnishings carried from one wing into another. The
// origin is on the floor, negative Y faces the aisle. Keep the swing of
// the open locker within the same 86 cm placement radius as its carcass.
export function borrowed(room,api,prop){
  const {face,tube,light,rounded}=api
  const {x,y,a=0,type,variant={}}=prop
  const {width=1,style=.4,age=.4,fullness=.5}=variant
  let state=variant.seed??room.profile?.seed??room.seed
  const roll=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
  const choice=list=>list[Math.min(list.length-1,Math.floor(style*list.length))]
  const {sin,cos,PI}=Math
  const scale=(c,k)=>c.map(v=>v*k)
  const ink=[.026,.028,.028],brass=[.57,.304,.085],cream=[.81,.759-.096*age,.608-.17*age]
  const steel=[.38,.387,.357],top=[0,0,1],front=[0,-1,0]
  const palette=[[.087,.211,.239],[.32,.066,.044],[.247,.306,.219],[.406,.306,.151],[.188,.192,.28]]
  const frame=(u,v,b)=>{
    const C=cos(b),S=sin(b)
    const dir=([i,j,k])=>[i*C+j*S,j*C-i*S,k]
    const point=p=>{const [i,j,k]=dir(p);return [u+i,v+j,k]}
    const cache=new Map()
    function color(c,z,n){
      const k=Math.round(z*4)*1000+Math.round(n[0]*3)*81+Math.round(n[1]*3)*9+Math.round(n[2]*3)
      let L=cache.get(k)
      if(!L){
        L=light(...point([0,0,Math.max(.11,z)]),dir(n))
        cache.set(k,L)
      }
      const result=c.map((v,j)=>v*L[j]*(.61+.39*Math.min(1,z*2.7)))
      result.banks=L.banks
      return result
    }
    const panel=(p,i,j,n,c,m=20)=>face(point(p),dir(i),dir(j),dir(n),m,4,color(c,p[2]+(i[2]+j[2])*.5,n))
    const strip=(u,v,z,w,h,c,m)=>panel([u-w/2,v,z],[w,0,0],[0,0,h],front,c,m)
    const block=(u,v,z,w,d,h,c,m=20,r=0)=>{
      if(r>0){
        rounded([u,v,z+h/2],[w/2,d/2,h/2],r,point,dir,m,(n,q)=>color(c,q[2],n));return
      }
      const p=[u-w/2,v-d/2,z],i=[w,0,0],j=[0,d,0],k=[0,0,h]
      panel(p,i,j,[0,0,-1],c,m);panel([p[0],p[1],z+h],i,j,top,c,m)
      panel(p,i,k,front,c,m);panel([p[0],v+d/2,z],i,k,[0,1,0],c,m)
      panel(p,j,k,[-1,0,0],c,m);panel([u+w/2,p[1],z],j,k,[1,0,0],c,m)
    }
    return {panel,point,strip,block,color,dir}
  }
  const {point,block,panel,strip,color,dir}=frame(x,y,a)
  const pipe=(p,q,r,c=brass,m=31,n=8)=>tube(point(p),point(q),r,m,lit(c,p),n)
  function lit(c,p){
    const L=light(...point(p),top),out=c.map((v,i)=>v*L[i])
    out.banks=L.banks
    return out
  }
  const shadow=(x,y,w,d)=>panel([x-w/2,y-d/2,.003],[w,0,0],[0,d,0],top,ink,15)
  if(type==='lockers'){
    const count=fullness>.47?4:3,w=.317*width,total=count*w,h=1.608+.24*roll()
    const coat=choice(palette),rows=roll()<.38?2:1,span=(h-.135)/rows
    const open=roll()<.22? -1:1+Math.floor(roll()*(count-2))
    shadow(0,0,total*1.12,.876)
    block(0,0,0,total-.058,.405,.112,scale(coat,.51),40)
    block(0,0,.105,total,.444,h-.105,scale(coat,.67),40,.012)
    block(0,0,h,total+.014,.466,.022,coat,40)
    for(let i=0;i<count;i++){
      const u=(i-(count-1)*.5)*w
      for(let j=0;j<rows;j++){
        const z=.116+j*span,paint=scale(coat,.84+.24*roll())
        strip(u,-.224,z,w-.009,span-.005,ink)
        const ajar=i===open&&j===rows-1
        const turn=ajar?.67+roll()*.76:0
        // A shallow metal pocket on the inside face of the ajar door.
        const origin=point([u-.5*w+.009,-.238,0])
        const door=frame(origin[0],origin[1],a+turn)
        const W=w-.018
        door.block(W/2,0,z+.006,W,.023,span-.017,paint,40,.005)
        if(ajar){
          door.block(W/2,.026,z+.12,W-.035,.035,.15,scale(paint,.72),40)
          door.block(W*.54,.019,z+.256,W-.083,.009,.074,cream)
        }
        for(const t of [.09,.78])pipe([u-w/2+.009,-.239,z+t*span],[u-w/2+.009,-.239,z+t*span+.066],.008,steel,43)
        for(let l=0;l<4;l++){
          const Z=z+span-.228-l*.029
          door.strip(W/2,-.012,Z,W*.61,.011,ink)
          door.strip(W/2,-.013,Z+.011,W*.61,.005,scale(paint,1.57),40)
        }
        door.strip(W/2,-.012,z+span-.12,.129,.054,steel,43)
        door.strip(W/2,-.013,z+span-.111,.11,.036,cream)
        door.strip(W*.46,-.014,z+span-.095,.035+roll()*.054,.008,ink)
        const q=z+span*.49
        door.block(W-.053,-.021,q,.055,.022,.122,steel,42)
        door.block(W-.053,-.04,q+.024,.032,.018,.059,ink,40)
        if(roll()<age)door.strip(.069,-.012,z+.046,.05,.006,steel)
      }
    }
  }else if(type==='dolly'){
    luggage(room,api,prop,{frame,point,block,pipe,shadow,roll,dir,color})
  }else if(type==='sideboard'){
    tableSet(room,api,prop)
  }
}
