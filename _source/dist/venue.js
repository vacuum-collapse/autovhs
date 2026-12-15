// Local X is mirrored with the entrance. Signage always uses a world
// normal so the lettering reads the right way on either approach.
export function venue(room,api){
  const {sign}=room.custom
  const p=([x,y,z])=>[sign*x,y,z]
  const tint=(color,l)=>{
    const a=color.map((k,i)=>k*l[i])
    a.banks=l.banks
    return a
  }
  function block(x,y,z,w,d,h,color,m=20,r=0){
    if(r){
      api.rounded([x,y,z+h*.5],[w*.5,d*.5,h*.5],r,p,p,m,
        n=>color.map(k=>k*(.84+.16*n[2]+.07*n[0])))
    }else{
      const a=sign*x
      api.box(a-w*.5,y-d*.5,z,a+w*.5,y+d*.5,z+h,m,4,color)
    }
  }
  function panel(o,u,v,n,color,m=20,step=.63){
    if(!color){api.face(p(o),p(u),p(v),p(n),m,step);return}
    const a=Math.max(1,Math.ceil(Math.hypot(...u)/step))
    const b=Math.max(1,Math.ceil(Math.hypot(...v)/step))
    const normal=p(n)
    for(let i=0;i<=a;i++)for(let j=0;j<=b;j++){
      const point=p(o.map((x,k)=>x+u[k]*i/a+v[k]*j/b))
      const q=api.vert(point,normal,m,i/a,j/b,tint(color,api.light(...point,normal,n[2]>0)))
      if(i&&j)api.quad(q-b-2,q-b-1,q-1,q)
    }
  }
  function rod(a,b,r,color,m=40,k=8){api.tube(p(a),p(b),r,m,color,k)}
  function label(text,x,y,z,n,size,color,width,options={}){
    api.letter(text,p([x,y,z]),p(n),size,color,width,{tracking:.064,...options})
  }
  function lathe(x,y,z,profile,color,m=20,count=12){
    for(let i=0;i<profile.length;i++){
      const [radius,h]=profile[i],lo=profile[Math.max(i-1,0)],hi=profile[Math.min(i+1,profile.length-1)]
      const slope=Math.atan2(lo[0]-hi[0],hi[1]-lo[1])
      for(let j=0;j<=count;j++){
        const angle=2*Math.PI*j/count,a=Math.cos(angle),b=Math.sin(angle)
        const normal=p([a*Math.cos(slope),b*Math.cos(slope),Math.sin(slope)])
        const k=api.vert(p([x+radius*a,y+radius*b,z+h]),normal,m,j/count,i/(profile.length-1),
          color.map(v=>v*(.75+.25*normal[2]-.137*a)))
        if(i&&j)api.quad(k-count-2,k-count-1,k-1,k)
      }
    }
  }
  function walls(paint,material=20){
    for(const {x,y,X,Y,z,Z} of room.walls){
      const a=Math.min(x*sign,X*sign),b=Math.max(x*sign,X*sign)
      for(const s of [-1,1]){
        panel([s<0?a:b,y,z],[0,Y-y,0],[0,0,Z-z],[s,0,0],paint,material)
        panel([a,s<0?y:Y,z],[b-a,0,0],[0,0,Z-z],[0,s,0],paint,material)
      }
      if(z>0)panel([a,y,z],[b-a,0,0],[0,Y-y,0],[0,0,-1],paint)
    }
  }
  return {block,panel,rod,label,lathe,walls,p}
}

// Each machine runs from its own recorded start, even if the operator
// walks past it or looks away. Nothing starts just because it is drawn.
export function venueTimes(c,t){
  return c.venueCues.map(name=>c.started[name]==null?-1:t-c.started[name])
}
