// Turned wrought-iron standards, returned oak grip and a shallow
// fire-gilt appliqué at the centre of every cast panel.
const {abs,min,max,sin,cos,hypot,PI:pi}=Math
const black=[.029,.025,.021],oak=[.143,.056,.021]
const gold=[.462,.264,.063],bronze=[.277,.142,.037]
const stone=[.674,.617,.536],marble=[.484,.41,.327]
const up=[0,0,1],down=[0,0,-1]
const edge=[[-.232,.008],[-.194,.057,.612],[-.153,.063,.87],[-.092,.024],[0,.008,1.18]]

// Fluting dies into a smooth fillet at each end of the taper.
// These are tall enough to need a lighting sample along each flute.
function shaft(o,base){
  const profile=[[.169,.151],[.216,.143],[.225,.158],[.263,.151],[.318,.126],[.384,.105],
    [.416,.104,.007],[.863,.103,.007],[1.414,.102,.007],[1.982,.1,.007],
    [2.468,.096,.007],[2.491,.096],[2.525,.111],[2.579,.102],[2.657,.133],[2.687,.166],[2.721,.158]]
  const n=36,flutes=9
  for(let j=0;j<profile.length;j++){
    const [z,r,a=0]=profile[j]
    const [u,R]=profile[j?j-1:0],[v,S]=profile[min(j+1,profile.length-1)]
    const rise=(R-S)/(v-u)
    for(let i=0;i<=n;i++){
      const t=2*pi*i/n,x=cos(t),y=sin(t),g=.5-.5*cos(flutes*t)
      const radius=r-g*a
      const slope=a*.5*flutes*sin(flutes*t)/radius
      const d=hypot(1,slope,rise)
      const N=[(x-slope*y)/d,(y+slope*x)/d,rise/d]
      const k=o.put([radius*x,radius*y,base+z],N,stone,825,(1-.169*g*a/.007)*(j===0?.73:1))
      if(i&&j)o.quad(k-n-2,k-n-1,k-1,k)
    }
  }
}

function cast(o,u,v,x,h,c,d,m,curve,steps,thick){
  // The flattened strap has two rolled edges. Sloped panels take
  // their rake from the actual nosing line.
  let a=curve(0)
  for(let i=0;i<=steps;i++){
    const b=curve((i+1)/steps),r=[x+a[0],h+a[1]+a[0]*v]
    const du=b[0]-a[0],dz=b[1]-a[1]+du*v,q=hypot(du,dz)||1
    for(let j=0;j<2;j++){
      const s=j===0?1:-1
      const k=o.put([u+r[0]+s*dz*thick/q,d,r[1]-s*du*thick/q],[.627*s*dz/q,.789,-.627*s*du/q],c,m,1+s*.213)
      if(i&&j)o.quad(k-3,k-2,k-1,k)
    }
    a=b
  }
}

function hand(o,u,v,z,Z,d,ornament){
  const n=Math.max(1,Math.round(abs(v-u)/.519)),slope=(Z-z)/(v-u)
  const point=(s,h=0)=>[u+(v-u)*s,d,z+(Z-z)*s+h]
  for(const [h,r,col,m] of [[.094,.019,black,820],[.781,.017,black,820],[.884,.013,bronze,182],[.943,.037,oak,821]])
    o.bar(point(0,h),point(1,h),r,col,m,m===821?10:5)
  for(let i=0;i<=n;i++){
    const edge=i===0||i===n
    const [x,,h]=point(i/n)
    if(i%3===0||edge){
      o.turn(x,d,h,[[0,.049],[.08,.04],[.103,.035],[.138,.022],[.773,.019],[.826,.029],[.884,.02],[.951,.029]],
        black,820,5)
      o.turn(x,d,h+.839,[[-.044,.033],[-.022,.047],[.004,.036],[.036,.025]],gold,182,6)
    }else o.bar([x,d,h],[x,d,h+.925],.014,black,820,5)
    if(!i)continue
    const [a,,H]=point((i-.5)/n)
    const w=abs(v-u)/(2*n)
    const run=(c,m,f,k=.009,N=12,delta=0)=>cast(o,a,slope,0,H,c,d+delta,m,f,N,k)
    run(black,820,t=>[w*.572*sin(t*2*pi),.442+.334*cos(t*2*pi)],.011,18)
    for(const side of [-1,1]){
      run(black,820,t=>[side*w*(.418+.582*t),.527+.212*t+.043*sin(pi*t)],.009,7)
      if(ornament>.354){
        const shape=t=>[side*w*(.424+.266*sin(t*2*pi)),.722+.061*cos(t*2*pi)]
        run(gold,182,shape,.006,8,.014)
      }
    }
    o.bar([a,d,H+.108],[a,d,H+.782],.01,black,820,4)
    if(i%3!==2||ornament>.341){
      const shape=t=>[.049*sin(t*2*pi)*(.81+.32*cos(t*2*pi)),.435+.121*cos(t*2*pi)]
      run(gold,182,shape,.012,10,.012)
      o.turn(a,d+.012,H+.459,[[-.066,0],[-.027,.023],[.016,.031],[.048,0]],gold,182,6)
    }
  }
}

function flight(api,shop,a,top,inside,wall){
  const {start,base,stair,sign}=a
  const foot=stair[0]
  const limit=foot?foot.y+(foot.count-1)*foot.tread+.407:start+.9
  const count=min(18,Math.floor((top-limit)/.256)+1)
  const rise=3.12/count,tread=min(.296,(top-limit)/(count-1))
  const y=top-tread*(count-1)
  const o=shop(api,(inside+wall)/2,0),w=abs(wall-inside)
  for(let i=0;i<count;i++){
    const z=base+rise*(i+1),d=-y-tread*i
    o.box(0,d-tread/2,z-rise*.5,w,tread,rise,marble,825,.468)
    o.box(0,d-.02,z-.023,w+.013,.087,.043,stone,825,.382)
    if(i%3===1)o.bar([-w*.47,d-.046,z+.002],[w*.47,d-.046,z+.002],.005,bronze,182,5)
  }
  const soffit=shop(api,inside,0,-sign,0)
  const A=-sign*y,B=-sign*top
  const grade=(B-A)/(3.12-rise)
  const r=-Math.sign(grade)
  soffit.plane([A,0,base-.17],[B-A,0,3.12-rise],[0,0,.26+rise],[0,1,0],marble,825,.578)
  soffit.plane([A,0,base-.17],[B-A,0,3.12-rise],[0,-w,0],[-r,0,-abs(grade)],stone,825,.431)
  for(const [z,d] of [[-.152,.018],[.078,.027],[.115,.02]]){
    soffit.bar([A,.02,base+z],[B,.02,base+3.12-rise+z],d,stone,825,5)
  }
  const run=shop(api,inside+sign*.076,0,-sign,0)
  hand(run,A,B,base+rise,base+3.12,0,.69)
}

export function palierGallery(room,api,T,serviceDoor){
  const ctx=room.custom,a=ctx.landings
  const {shop}=T
  const {left:l,right:r,middle:Y,sign:s,base,lifts,top}=a
  const height=base+3.12
  const wall=s>0?r:l,inside=wall-s*1.589
  const lower=min(...lifts.map(q=>q.x))-.866,upper=max(...lifts.map(q=>q.x))+.866
  const o=shop(api,0,Y)
  const ledge=shop(api,0,top)
  const can=a.sideStair
  if(can)flight(api,shop,a,top,inside,wall)
  const strip=(x,X,y,B)=>{
    const w=X-x,h=B-y
    const c=shop(api,.5*(x+X),.5*(y+B))
    c.box(0,0,height-.107,w,h,.214,stone,825,.584)
  }
  strip(l,r,top,Y-1.773)
  strip(l,lower,Y-1.773,Y)
  strip(upper,r,Y-1.773,Y)
  ledge.mould((l+r)*.5,0,height,r-l,edge,stone,825)
  // A buried girder follows the inner edge. The stone piers transfer
  // its reactions to the deck on both sides of the arch, clear of the car.
  ledge.box((l+r)*.5,-.177,height-.282,r-l,.303,.156,marble,825,.569)
  ledge.box((l+r)*.5,.008,height-.333,r-l,.061,.042,stone,825,.744)
  for(const u of a.columns){
    const o=shop(api,u,top+.177)
    o.box(0,0,base+.089,.322,.346,.178,marble,825)
    shaft(o,base)
    for(const z of [.29,2.525])o.turn(0,0,base+z,[[0,.121],[.007,.132],[.019,.129],[.022,.119]],gold,182,14)
    o.box(0,0,base+2.724,.376,.372,.088,stone,825)
    o.box(0,0,base+2.757,.473,.389,.044,marble,825)
    for(const s of [-1,1]){
      const x=.136*s
      o.bar([x,.142,base+2.653],[x,.183,base+2.653],.046,bronze,182,8)
      o.bar([x,.182,base+2.653],[x,.191,base+2.653],.027,gold,182,9)
    }
  }
  for(const [x,X] of [[l,lower],[upper,r]]){
    if(X-x>2.047)serviceDoor(o,(x+X)/2,height,43+Number(x>l),ctx)
  }
  hand(ledge,can&&s<0?inside-.076:l+.068,can&&s>0?inside+.076:r-.068,
    height,height,.017,ctx.ornament)
  // The floor above has a secured, closed grille. It remains occupied
  // by a car when the machine on the ground floor disappears.
  for(const q of lifts){
    o.box(q.x,1.712,height+1.074,1.513,.025,.029,black,820)
    for(const side of [-1,1]){
      const x=q.x+side*.573
      o.box(x,1.712,height+1.035,.037,.052,2.079,black,820,.816)
      o.box(x,1.741,height+1.035,.013,.024,2.067,bronze,182,.846)
    }
  }
}
