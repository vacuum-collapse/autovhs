import {venue} from './venue.js'

// Flat stock and cut profiles in the handed coordinates of a location.
// Points run around a face in order, while api.quad expects a strip.
export function scenery(room,api){
  const g=venue(room,api),{p}=g,sign=room.custom.sign
  const factor=(c,v)=>c.map(x=>x*v)
  function skin(a,b,c,d,ink,m=20,normal){
    const u=b.map((x,i)=>x-a[i]),v=d.map((x,i)=>x-a[i])
    const raw=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
    const L=Math.hypot(...raw)||1
    const n=p(normal||raw.map(x=>x/L))
    const k=api.vert(p(a),n,m,0,0,ink)
    api.vert(p(b),n,m,1,0,ink)
    api.vert(p(c),n,m,1,1,ink)
    api.vert(p(d),n,m,0,1,ink)
    api.quad(k,k+1,k+3,k+2)
  }
  // api.box omits caps above the office ceiling. Scenic pieces may
  // be suspended above the lamps, or extend below the waterline.
  function stock(x,y,z,w,d,h,ink,m=20){
    const a=x-w/2,b=x+w/2,l=y-d/2,r=y+d/2,H=z+h
    const side=factor(ink,.86),back=factor(ink,.63)
    skin([a,l,z],[b,l,z],[b,l,H],[a,l,H],ink,m)
    skin([b,r,z],[a,r,z],[a,r,H],[b,r,H],ink,m)
    skin([a,r,z],[a,l,z],[a,l,H],[a,r,H],side,m)
    skin([b,l,z],[b,r,z],[b,r,H],[b,l,H],side,m)
    skin([a,l,H],[b,l,H],[b,r,H],[a,r,H],ink,m)
    skin([a,r,z],[b,r,z],[b,l,z],[a,l,z],back,m)
  }
  function disk(x,y,z,r,axis,color,m=20,n=20){
    const v=i=>{
      const a=i*2*Math.PI/n,s=r*Math.sin(a),c=r*Math.cos(a)
      return axis[0]?[x,y+c,z+s]:axis[1]?[x+c,y,z+s]:[x+c,y+s,z]
    }
    const a=api.vert(p([x,y,z]),p(axis),m,.5,.5,color)
    for(let i=0;i<=n;i++){
      const t=2*Math.PI*i/n
      const k=api.vert(p(v(i)),p(axis),m,.5+.5*Math.cos(t),.5+.5*Math.sin(t),color)
      if(i&&i%2===0)api.quad(k-2,k-1,a,k)
      if(i===n&&n%2)api.quad(k-1,k,a,k)
    }
  }
  function ring(x,y,z,r,wall,axis,color,m=20,n=24){
    const a=p(axis)
    for(let i=0;i<=n;i++){
      const u=Math.cos(i*2*Math.PI/n),v=Math.sin(i*2*Math.PI/n)
      let k
      for(const d of [r-wall,r]){
        const b=axis[0]?[x,y+d*u,z+d*v]:axis[1]?[x+d*u,y,z+d*v]:[x+d*u,y+d*v,z]
        k=api.vert(p(b),a,m,.5+.5*d*u/r,.5+.5*d*v/r,color)
      }
      if(i)api.quad(k-3,k-2,k-1,k)
    }
  }
  function shadow(x,y,z,w,d,blur=.16,opacity=.71){
    const W=w+blur*2,D=d+blur*2
    api.face(p([x-W*.5,y-D*.5,z+.002]),p([W,0,0]),[0,D,0],[0,0,1],15,4096,
      [Math.min(.5,blur*1.67/W),Math.min(.5,blur*1.67/D),-opacity])
  }
  return {...g,vertex:api.vert,quad:api.quad,sign,skin,stock,disk,ring,factor,shadow}
}
