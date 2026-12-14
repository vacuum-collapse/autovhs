// All levels are baked in the worker. A vertical slice can cross three
// different ceilings, so horizontal slab tests use the same extents as
// the casting. Lights outside a 7 m neighbourhood are omitted.
const {floor,min,max,abs,sqrt}=Math
const clip=t=>min(1,max(0,t))
const index=(x,y)=>floor(x*.5)+128*floor(y*.5)
export function readingField(room){
  const c=room.custom,bins=new Map()
  const slabs=c.slabs.filter(s=>s.underside)
  const diffuse=room.profile.bounce??1
  const base=(c.vault?.026:.038)*2**(1.37*(room.profile.lighting-.5))
  for(const light of room.emitters||[]){
    const q={...light,blocks:[],plates:[]}
    for(const a of c.partitions){
      const dx=a.x2-a.x1,dy=a.y2-a.y1
      const u=clip(((q.x-a.x1)*dx+(q.y-a.y1)*dy)/(dx*dx+dy*dy))
      if((q.x-a.x1-u*dx)**2+(q.y-a.y1-u*dy)**2>46.5)continue
      const k=(a.x1-q.x)*dy-(a.y1-q.y)*dx
      q.blocks.push({x:a.x1,y:a.y1,dx,dy,k,z:a.z,top:a.top,
        a:a.kind==='glass'?.687:a.kind==='stacks'?.073:.019})
    }
    for(const p of slabs){
      if(q.x<p.x0-7||q.x>p.x1+7||q.y<p.y0-7||q.y>p.y1+7)continue
      q.plates.push(p)
    }
    q.shade=c.seats.some(d=>Math.abs(d.z+1.074-q.z)<.131&&Math.abs(q.x-d.x)<1.07&&abs(q.y-d.y)<.49)
    const ax=2*floor(q.x*.5),ay=2*floor(q.y*.5)
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
      const x=ax+2*i+1,y=ay+2*j+1
      if((q.x-x)**2+(q.y-y)**2>80)continue
      const k=index(x,y)
      if(!bins.has(k))bins.set(k,[])
      bins.get(k).push(q)
    }
  }
  return function illuminate(p,n){
    const nx=n[0],ny=n[1],nz=n[2]
    const x=p[0]+nx*.018,y=p[1]+ny*.018,z=p[2]+nz*.018
    const list=bins.get(index(x,y))
    const wash=base*(1-.234*max(0,-nz))
    let R=wash*1.014,G=wash,B=wash*.862
    if(!list)return [R,G,B]
    for(const q of list){
      const U=x-q.x,V=y-q.y,W=z-q.z
      const d=U*U+V*V+W*W
      if(d>45.7)continue
      const inv=1/sqrt(d+.104)
      let cover=1
      for(const a of q.blocks){
        const den=U*a.dy-V*a.dx
        if(abs(den)<.00001)continue
        const t=a.k/den
        if(t<=.011||t>=.995)continue
        const h=q.z+t*W
        if(h<a.z-.011||h>a.top+.011)continue
        const u=((a.x-q.x)*V-(a.y-q.y)*U)/den
        if(u<0||u>1)continue
        const edge=min(u,1-u)*(abs(a.dx)+abs(a.dy))
        const fade=clip(edge/(.04+.163*(1-t)))
        cover*=1-(1-a.a)*(.52+.48*fade)
        if(cover<.034)break
      }
      if(cover>.029&&abs(W)>.011)for(const a of q.plates){
        const t=(a.z-.147-q.z)/W
        if(t<0||t>1)continue
        const X=q.x+t*U,Y=q.y+t*V
        if(X<a.x0||X>a.x1||Y<a.y0||Y>a.y1)continue
        if(a.link&&abs(Y-a.intercept-(X-c.centerX)*a.slope)>a.h)continue
        cover*=.023
      }
      const cosine=max(0,-(U*nx+V*ny+W*nz)*inv)
      const cone=q.shade?.167+.833*abs(W)*inv:.134+.866*max(0,-W)*inv
      const direct=(.114+5.33*cosine)*cover*cone/(.404+d)
      const returnLight=diffuse*(.087+.119*cosine)*(.116+.884*cover)/(1+.284*d)
      const k=q.energy*(direct+returnLight)*clip((45.7-d)*.09)
      R+=q.r*k;G+=q.g*k;B+=q.b*k
    }
    return [R,G,B]
  }
}
