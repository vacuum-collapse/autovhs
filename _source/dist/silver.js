// In the vertex shader the lens applies jitter, subtracts the centre
// of the cropped image and scales the pane to the 384px target. Use
// those same four edges to reject geometry outside its tilted cone.
function panePlanes(forward,right,up,lx,ly,l,r,b,t,pad){
  const planes=[]
  function side(axis,scale,d){
    const x=forward[0]*d+scale*axis[0],y=forward[1]*d+scale*axis[1],z=forward[2]*d+scale*axis[2]
    planes.push(x,y,z,Math.abs(x),Math.abs(y),Math.abs(z))
  }
  side(right,lx,pad-l);side(right,-lx,pad+r)
  side(up,ly,pad-b);side(up,-ly,pad+t)
  return planes
}

// Project a small piece of vertical silver into the current camera.
// Only the part under the glass is rendered. When two cabinets can be
// seen, prefer the larger image and let the others keep the misted
// low-detail reflection calculated from the dimensions of their bay.
export function silverPlan(rooms,shot,encounter=-1,overscan=0){
  const [x,y,z]=shot.eye
  let best=null,area=0
  for(const room of rooms){
    if(!room.custom?.mirrors)continue
    for(const mirror of room.custom.mirrors){
      // Adjacent apartments can share this mesh. Fade a reflector
      // beyond its own threshold to keep a hidden pane behind a wall
      // from taking the image of the visible glass.
      let local=1
      if(mirror.region){
        const [l,b,r,t]=mirror.region,py=y-room.offset
        const margin=Math.min(x-l,r-x,py-b,t-py)
        if(margin<=-.96)continue
        const u=Math.min(1,1+margin/.96)
        local=u*u*(3-2*u)
      }
      const [mx,my,mz]=mirror.point
      const [u,v]=mirror.normal,len=Math.hypot(u,v)
      if(len<.01)continue
      const nx=u/len,ny=v/len
      const dx=mx-x,dy=my+room.offset-y,dz=mz-z
      const planeDistance=-dx*nx-dy*ny
      if(planeDistance<=.036)continue
      const curved=mirror.coating==='crt',limit=mirror.coating==='store'?13:7
      const length=Math.hypot(dx,dy,dz)
      if(length>=limit)continue
      let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity
      let rear=0
      for(const row of [-1,1])for(const col of [-1,1]){
        const px=dx-ny*mirror.width*.5*col,py=dy+nx*mirror.width*.5*col,pz=dz+mirror.height*.5*row
        const dot=axis=>px*axis[0]+py*axis[1]+pz*axis[2]
        const d=dot(shot.forward)
        if(d<=.03){rear++;continue}
        const u=dot(shot.right)*shot.lx/d,v=dot(shot.up)*shot.ly/d
        l=Math.min(l,u);r=Math.max(r,u)
        b=Math.min(b,v);t=Math.max(t,v)
      }
      if(rear===4)continue
      if(rear){l=-1;r=1;t=1;b=-1}
      if(l>=1||r<=-1||b>=1||t<=-1)continue
      l=Math.max(-1.04,l-.036);r=Math.min(1.04,r+.036)
      b=Math.max(-1.04,b-.036);t=Math.min(1.04,t+.036)
      const extent=(r-l)*(t-b)*local
      const borrow=mirror.borrow
      const now=borrow&&room.id===shot.id&&(borrow.after==null||encounter>=borrow.after)
      // A pane directly under the reticle takes precedence over a
      // larger window at the edge while the operator studies it.
      const central=now?Math.max(0,1-4*Math.max(0,l,-r,b,-t)):0
      const score=extent+local*central*central*4.44
      if(score<=area)continue
      const weight=local*Math.max(0,Math.min(1,(limit-length)*.67,(extent-.007)/.027))
      if(weight<=0)continue
      area=score
      const flip=axis=>{
        const d=2*(nx*axis[0]+ny*axis[1])
        return [axis[0]-d*nx,axis[1]-d*ny,axis[2]]
      }
      const code=curved?3:mirror.coating==='smoke'?1:mirror.coating==='store'?2:mirror.coating==='silver'?4:0
      // A CRT looks into a wider cone than a flat mirror of the same
      // width. Reserve room around the image for the curved edge rays.
      const kx=curved?shot.lx*.447:0,ky=curved?shot.ly*.314:0
      const cx=(l+r)/2,cy=(b+t)/2
      l-=kx;r+=kx;b-=ky;t+=ky
      best={borrow:now?borrow:null,surface:[mx,my+room.offset,nx,weight],axis:[nx,ny],
        pane:[mz,mirror.width*.5,mirror.height*.5,code],
        eyeX:x-2*planeDistance*nx,eyeY:y-2*planeDistance*ny,room,
        aperture:[cx,cy,2/(r-l),2/(t-b)],
        planes:panePlanes(flip(shot.forward),flip(shot.right),flip(shot.up),shot.lx,shot.ly,l,r,b,t,.006+overscan)}
    }
  }
  if(best?.borrow)throughGlass(best,shot)
  if(best){
    // The fragment shader discards the far side of the glass. A whole
    // run can be skipped only when even the nearest corner is beyond it.
    const {surface,axis}=best.other||best
    const [nx,ny]=axis,x=surface[0],y=surface[1]-best.room.offset
    const ax=Math.abs(nx),ay=Math.abs(ny)
    best.behind=(u,v,dx,dy)=>nx*(u-x)+ny*(v-y)+ax*dx+ay*dy<-.012
  }
  return best
}

// Rebase one cropped view on another vertical plane. The reflected
// cones and all four culling planes undergo the same rigid transform.
// There is still just one capture, with ordinary parallax on either side.
function throughGlass(plan,shot){
  const [a,b]=plan.axis,[x,y]=plan.surface,[z]=plan.pane
  const [u,v]=plan.borrow.normal,[X,Y,Z]=plan.borrow.point
  const offset=plan.room.offset
  const c=a*u+b*v,s=a*v-b*u
  const rotate=([i,j,k])=>[i*c-j*s,i*s+j*c,k]
  const move=([i,j,k])=>[X+c*(i-x)-s*(j-y),Y+offset+s*(i-x)+c*(j-y),Z+k-z]
  const r=plan.planes
  for(let i=0;i<r.length;i+=6){
    const l=r[i],m=r[i+1]
    r[i]=l*c-m*s;r[i+1]=m*c+l*s
    r[i+3]=Math.abs(r[i]);r[i+4]=Math.abs(r[i+1])
  }
  plan.pane[3]+=.25
  const [ex,ey]=move([plan.eyeX,plan.eyeY,z])
  plan.eyeX=ex;plan.eyeY=ey
  plan.other={eye:move(shot.eye),forward:rotate(shot.forward),right:rotate(shot.right),
    up:rotate(shot.up),surface:[X,Y+offset,u,plan.surface[3]],axis:[u,v]}
}

export function throughCamera(gl,main,view){
  gl.uniform3f(main.eye,...view.eye)
  gl.uniform3f(main.forward,...view.forward)
  gl.uniform3f(main.rt,...view.right)
  gl.uniform3f(main.up,...view.up)
  gl.uniform4fv(main.cabinet,view.surface)
  gl.uniform2f(main.glassAxis,...view.axis)
}

// Allocate a single colour and depth pair on the first visit. A cropped
// reflection of the bay is enough, even on a large desktop display.
export function silverTarget(gl){
  let target=null,texture=null
  const side=384
  return (draw,dummy)=>{
    gl.activeTexture(gl.TEXTURE12)
    if(!target){
      target=gl.createFramebuffer();texture=gl.createTexture()
      gl.bindFramebuffer(gl.FRAMEBUFFER,target)
      gl.bindTexture(gl.TEXTURE_2D,texture)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,side,side,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0)
      const depth=gl.createRenderbuffer()
      gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
      // Narrow reveals and poster film can be only 2 mm in front of
      // their backing at the far end of the reflected sightline.
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,side,side)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Cabinet image unavailable')
    }else gl.bindFramebuffer(gl.FRAMEBUFFER,target)
    gl.bindTexture(gl.TEXTURE_2D,dummy)
    gl.viewport(0,0,side,side)
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
    draw()
    gl.activeTexture(gl.TEXTURE12)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.bindTexture(gl.TEXTURE_2D,texture)
    gl.generateMipmap(gl.TEXTURE_2D)
  }
}

export const silverFS=`
  if(kind==116&&(uv.x<3.5||uv.x>5.5)&&pane.w>2.5&&pane.w<3.5&&!backView&&!recording&&!reflected&&cabinet.w>0.){
    vec2 gap=P.xy-cabinet.xy;
    if(abs(dot(gap,glassAxis))<.058&&abs(dot(gap,vec2(-glassAxis.y,glassAxis.x)))<pane.y+.005&&abs(P.z-pane.x)<pane.z+.005){
      // Project the curved specular direction into the cropped view.
      // Blend finite parallax over the depth of a typical living room.
      vec3 r=reflect(-v,n);
      r.xy-=2.*dot(r.xy,glassAxis)*glassAxis;
      float align=dot(r,forward);
      vec2 ray=lens*vec2(dot(r,rt),dot(r,up))/max(.05,align);
      vec2 straight=2.*gl_FragCoord.xy/viewport-1.;
      float depth=abs(dot(eye.xy-cabinet.xy,glassAxis));
      float size=5.2/(5.2+depth);
      vec2 tc=.5+.5*(mix(straight,ray,size)-aperture.xy)*aperture.zw;
      float edgeWeight=smoothstep(.0,.072,edge(.5-abs(tc-.5)))*smoothstep(.05,.46,align);
      vec3 wipe=tex(patina,plane*vec2(.81,3.8));
      vec3 image=textureLod(cabinetMap,tc+.0019*(wipe.bg-.5),.715+soil*wipe.r).rgb;
      float coat=mix(uv.x>5.5?(pane.w>3.1?.237:.114):.081,.742,pow(1.-facing,4.))*cabinet.w*edgeWeight;
      vec3 surface=max(film,vec3(.0));
      film=sqrt(mix(surface*surface,image*image*vec3(.909,.992,.962),coat));
    }
  }
  if((kind==262||kind==310||kind==329||kind==880)&&!recording&&!backView&&!reflected&&cabinet.w>0.){
    vec2 gap=P.xy-cabinet.xy;
    float tangent=abs(dot(gap,vec2(-glassAxis.y,glassAxis.x)));
    bool selected=abs(dot(gap,glassAxis))<.021&&tangent<pane.y+.003&&abs(P.z-pane.x)<pane.z+.003;
    if(selected&&pane.w>.5){
      vec2 tc=.5+.5*(2.*gl_FragCoord.xy/viewport-1.-aperture.xy)*aperture.zw;
      vec3 wipe=tex(patina,plane*vec2(2.16,.862));
      float fresnel=pow(1.-facing,5.);
      float frost=soil*wipe.r;
      float sharp=kind==329||kind==880?.94:.64;
      vec2 warp=(.0011+.003*frost)*(wipe.gb-.5);
      vec3 seen=textureLod(cabinetMap,tc+warp,.431+frost*1.77+1.3*(1.-sharp)).rgb;
      float gloss=kind==329?.34:kind==880?.139:kind==310?.091:.125;
      float coat=mix(gloss,.774,fresnel)*cabinet.w*(1.-.52*frost);
      if(kind==329||kind==880){
        // The interior remains visible under a second, reflected
        // image of the walk. The frame and mullions are opaque.
        film=mix(film,seen*vec3(.923,.994,.985),pane.w>3.5?.96*cabinet.w:.84*cabinet.w);
        coverage=max(coverage,pane.w>3.5?.934*cabinet.w:coat);
      }else{
        // Add light at the clear air-glass interface over the grille.
        film=sqrt(mix(film*film,seen*seen*vec3(.934,.988,1.),coat));
      }
    }
  }
  if(kind==118&&pane.w<.5&&!recording&&!backView&&!reflected&&cabinet.w>0.){
    vec2 gap=vec2(P.x-cabinet.x,P.y-cabinet.y);
    if(abs(gap.x)<.018&&abs(gap.y)<.503){
      vec2 p=gl_FragCoord.xy/viewport;
      vec2 tc=.5+.5*(2.*p-1.-aperture.xy)*aperture.zw;
      float rim=min(.485-abs(uv.x),.3585-abs(P.z-1.5345));
      vec3 drip=tex(patina,vec2(uv.x*4.72,P.z*.38));
      float breath=smoothstep(.017,.136,rim);
      // A film of condensation broadens nearby highlights. Faint old
      // streaks and a residue at the silver edge stay on this side.
      float steam=breath*(.133+.27*drip.g+.21*muck+.08*drip.b);
      vec2 warp=.0047*(drip.gb-.5)*steam;
      vec3 room=textureLod(cabinetMap,tc+warp,.12+4.4*steam).rgb;
      vec3 frost=vec3(.513,.546,.542)*(.72+.38*drip.g+.18*finish.b);
      float silver=.881-.13*upkeep.y+.105*drip.b;
      float glow=L.z>7.5?smoothstep(1.53,1.96,P.z):0.;
      vec3 seen=room*silver*vec3(.949,1.,.992);
      seen=mix(seen,frost,.56*steam)+glow*vec3(.057,.041,.018);
      seen*=.54+.46*smoothstep(.0,.015,rim);
      float loss=smoothstep(.52,.9,drip.r*finish.r+.21*soil)*abrasion;
      seen*=1.-.49*loss*(1.-smoothstep(.0,.063,rim));
      film=mix(film,seen,cabinet.w);
    }
  }
`
