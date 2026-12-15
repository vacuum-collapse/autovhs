// Plan in signed X. The physical wings are bounded by the doors they
// serve, including doors on the long sides of the hall. Preserve the
// side of each wall where a locker, poster or bench will actually fit.
const {abs,min,max,ceil,floor,hypot}=Math
const H=2.76
export function passages(c,q,p,wall,move,roll){
  const X=x=>c.sign*x
  const slots=[],blocks=c.walkBlocks
  const clamp=(a,b,h)=>max(b,min(a,h))
  function slab(u,a,v,b,z=0,Z=H){
    const l=min(X(u),X(v)),r=max(X(u),X(v))
    if(r-l<=.003||b-a<=.003)return
    wall(l,a,r,b,z,Z)
    q.walls.push([l,a,z,r,b,Z])
  }
  function slot(x,y,nx,ny,w){
    if(w>1.18)slots.push({x:X(x),y,nx:X(nx),ny,w})
  }
  function floorPlan(u,a,v,b){
    const l=min(X(u),X(v)),r=max(X(u),X(v))
    q.floors.push([l,a,r,b])
    const n=ceil((r-l)/4.21),m=ceil((b-a)/3.917)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const x=l+(r-l)*(i+.5)/n,y=a+(b-a)*(j+.5)/m
      c.lights.push([x,y,.61+.25*roll()])
    }
  }
  // The wall cuts rotate with the operating direction. A sideways cut
  // stays local to the corridor. Only a complete transverse cut can hide
  // the rest of the building from the renderer.
  function screen(cross,t,l,r,portal,second,spanning=true){
    const half=1.046+roll()*.34,h=2.163+roll()*.287
    const points=second?[portal,second].sort((a,b)=>a-b):[portal]
    const thickness=.105
    let edge=l
    function apron(a,b){
      if(b<=a)return
      if(cross)slab(a,t-thickness,b,t+thickness)
      else slab(t-thickness,a,t+thickness,b)
      for(const s of [-1,1]){
        const v=t+thickness*s
        if(cross)slot((a+b)*.5,v,0,s,b-a)
        else slot(v,(a+b)*.5,s,0,b-a)
      }
    }
    for(const axis of points){
      apron(edge,axis-half)
      if(cross)slab(axis-half,t-thickness,axis+half,t+thickness,h)
      else slab(t-thickness,axis-half,t+thickness,axis+half,h)
      q.frames.push({x:X(cross?axis:t),y:cross?t:axis,nx:cross?0:c.sign,ny:cross?-1:0,half,h})
      edge=axis+half
    }
    apron(edge,r)
    if(spanning&&cross)q.cuts.push([t,points.map(u=>[X(u)-half,X(u)+half,h])])
    q.openings+=points.length
  }
  function aisle(a,b,start,end,side,front){
    const d=b-a,w=abs(start-end),way=Math.sign(end-start)||1
    let l=min(start,end)-2.01-.922*roll(),r=max(start,end)+2.01+.922*roll()
    if(side){
      if(side.s<0)l=side.lo
      else r=side.hi
    }
    const long=d>9.75&&(w<4.76||roll()<.319+.211*p.complexity)
    const screens=!long&&w>4.18&&d>5.975&&roll()<.457+.551*p.complexity
    const axes=[]
    if(long){
      // A room at the end of one corridor can be the only way through
      // to the next. In deeper wings the route can come back along a
      // parallel line, instead of continuing on a single diagonal.
      const k=d>14.68&&roll()<.352+.562*p.complexity?2:1
      const dir=side?-side.s:roll()<.53?-1:1
      for(let j=0;j<k;j++){
        const f=(j+1)/(k+1)
        const target=w>8.38?start+way*w*f:
          w>4.76?(j===0?end:start):start+dir*(j%2?-1:1)*(3.76+roll()*2.58)
        const left=side?.s<0?l+2.046:-20.81,right=side?.s>0?r-2.046:20.81
        const u=clamp(target,left,right)
        l=min(l,u-2.041-.249*roll());r=max(r,u+2.041+.249*roll())
        axes.push(u)
      }
    }
    l=max(-23.56,l);r=min(23.56,r)
    floorPlan(l,front?0:a-.2,r,front?b+.2:60)
    slab(l-.2,a,l,b)
    slab(r,a,r+.2,b)
    slot(l,(a+b)*.5,1,0,d);slot(r,(a+b)*.5,-1,0,d)
    const result={l,r,a,b,start,end,front,style:long?'bays':screens?'aisles':w>4?'gallery':'short'}
    q.wings.push(result)
    if(long){
      const n=axes.length+1,rows=[start,...axes,end]
      for(let i=0;i<n;i++){
        const s=a+d*i/n,t=a+d*(i+1)/n,y=s+(t-s)*(.461+.073*roll())
        const u=rows[i],v=rows[i+1]
        if(i)screen(true,s,l,r,u)
        if(abs(v-u)>.15){
          move(u,y,1.095)
          move(v,y,1.095)
        }
        c.lights.push([X(u),y,.75],[X(v),y,.73])
      }
    }else if(screens){
      const n=max(1,min(4,floor(w/(4.176+1.84*roll()))))
      let u=start,y=0
      for(let i=0;i<n;i++){
        const v=start+(end-start)*(i+1)/n,t=(u+v)*.5
        const near=a+2.462+.298*roll(),far=b-2.462-.298*roll()
        if(!i)y=roll()<.5?near:far
        else if(roll()<.192+.536*p.complexity)y=y>(a+b)*.5?near:far
        y=clamp(y,near,far)
        const alt=y>(a+b)*.5?near:far
        const second=abs(y-alt)>3.245&&roll()<.124+.452*p.complexity?alt:0
        screen(false,t,a,b,y,second)
        move(u,y,1.049)
        move(v,y,1.049)
        u=v
      }
    }else{
      const y=(a+b)*.5+(roll()-.5)*max(0,d-5.162)
      move(start,y,1.25)
      if(w>.12)move(end,y,1.216)
    }
    return result
  }
  // A passage outside the seating is long enough to act as a second
  // frontage. Project the end wall past the open pair of doors so the
  // operator can see their reverse faces, and can look back through them.
  function flank(d,front){
    const {lo,hi,y,s,axis}=d
    const a=front?q.A:y-2.657,b=front?y+2.886:q.B
    floorPlan(s>0?lo-.2:lo,a,s<0?hi+.2:hi,b)
    if(s<0)slab(lo-.2,a,lo,b)
    else slab(hi,a,hi+.2,b)
    if(front)slab(lo,b,hi,b+.2)
    else slab(lo,a-.2,hi,a)
    const out=s<0?lo:hi
    const len=b-a
    // Open frames mark a run of changing bays. The last three metres
    // stay clear of the main door sweep and the turn onto the court.
    const count=floor((len-4.414)/(4.91+2.83*roll()))
    let cursor=a
    for(let i=0;i<count;i++){
      const v=front?a+(i+1)*(len-4.95)/count:a+4.87+i*(len-4.87)/count
      if(v<cursor+1.952||b-v<2.187)continue
      if(roll()<.239+.446*p.complexity)screen(true,v,lo,hi,axis,null,false)
      else continue
      slot(out,(cursor+v)*.5,-s,0,v-cursor-.287)
      cursor=v
    }
    slot(out,(cursor+b)*.5,-s,0,b-cursor-.14)
    if(front)move(axis,y,1.034)
    return {a,b}
  }
  function mount(){
    // The tight contour around the operator matters more than a nominal
    // aisle width. Reserve every open locker leaf and wheeled rack before
    // selecting artwork or measuring a neighbouring bay.
    let units=0,lockers=0
    const limit=7+floor(13*p.density)
    const order=['seat','bars','locker','door','locker','box','mats','seat']
    const pick=()=>order[(floor(8*roll())+(p.edition??0))%8]
    const points=q.path
    for(const side of slots){
      const count=max(1,floor((side.w-.24)/4.527))
      for(let i=0;i<count;i++){
        const {x,y,nx,ny}=side,w=side.w/count
        const centre=w*(i+.5-.5*count)
        const X=x-ny*centre,Y=y+nx*centre
        const depth={seat:.456,bars:.347,door:.18,locker:.824,box:1.03,mats:1.402,large:.051}
        let type=units<limit&&roll()<.522+.391*p.density?pick():'large'
        if(w<2.941||type==='locker'&&lockers>=5||type==='mats'&&nx)type='large'
        if(type==='large'&&roll()>.171+.527*p.ornament)continue
        for(let attempt=0;attempt<2;attempt++){
          const W=min(w-.652,type==='large'?.681:type==='door'?2.31:type==='box'?1.911:type==='mats'?2.366:4.942)
          if(W<.446)break
          const d=depth[type],r=nx?d:W,h=ny?d:W
          const a=X+.5*nx*d,b=Y+.5*ny*d
          const o={x:a-.5*r,y:b-.5*h,X:a+.5*r,Y:b+.5*h}
          let ok=true
          for(const [u,v,z,U,V,Z] of q.walls)if(z<1.977&&o.x<U-.001&&o.X>u+.001&&o.y<V-.001&&o.Y>v+.001)ok=false
          if(blocks.some(g=>o.x<g.X+.083&&o.X>g.x-.083&&o.y<g.Y+.083&&o.Y>g.y-.083))ok=false
          for(let j=1;ok&&j<points.length;j++){
            const [u,v]=points[j-1],[U,V]=points[j]
            const dist=hypot(max(0,min(u,U)-o.X,o.x-max(u,U)),max(0,min(v,V)-o.Y,o.y-max(v,V)))
            if(dist<1.148)ok=false
          }
          if(ok){
            q.projects.push({type,w:W,x:X,y:Y,nx,ny,depth:d,count:2+floor(3.76*p.density+.96*roll()),
              art:floor(4*roll()),seed:floor(4294967296*roll())})
            if(type!=='large'){units++;if(type==='locker')lockers++}
            blocks.push(o)
            break
          }
          if(type==='large')break
          type='large'
        }
      }
    }
  }
  return {slab,aisle,flank,mount}
}
