/* A survey crew's temporary lighting. The crossing, the cable and the
 * walker's trip cue all use the same point on the room's route. */
export function rig(room,{face,tube,light,box,rand}){
  const c=room.cable
  if(!c)return
  const {x,y,u,v,m,X,Y,dir,stand,lit}=c
  const end=dir===1 ? -c.left : c.right
  const tints=[.974,.273,.024],enamel=[.737,.142,.006],rubber=[.028,.026,.023]
  const iron=[.116,.122,.127],brass=[.65,.405,.099],silver=[.522,.533,.532]
  const glow=!!(stand&&lit)
  const floor=light(x,y,.08,[0,0,1]),base=light(X,Y,.35,[0,0,1])
  const head=light(X,Y,1.66,[-u*dir*.44+v*.897,-v*dir*.44-u*.897,0])
  function tint(rgb,z=0,m=20){
    if(m===21)return rgb
    const light=z<.125?floor:z>1.3?head:base
    const spill=glow?(z>1.43?.47:.19):.014
    return rgb.map((q,i)=>q*(light[i]+spill*[1,.646,.27][i]))
  }
  function line(a,b,r,col=rubber,mat=20,n=7){
    tube(a,b,r,mat,tint(col,(a[2]+b[2])*.5,mat),n)
  }
  function chain(points,r,col=rubber,mat=20,n=7){
    for(let i=1;i<points.length;i++)line(points[i-1],points[i],r,col,mat,n)
  }
  const along=(t,k=0,z=.012)=>[x+u*t-v*k,y+v*t+u*k,z]
  const lead=[]
  const slack=.084+.068*rand()
  // Keep the crossing centred. Lift the insulation very slightly over an
  // old bend so there is a real obstruction when the walker is running.
  const bow=rand()*.36-.18
  for(let i=0;i<=36;i++){
    const t=i/36,d=end+(m-end)*t
    const bend=(.071*Math.sin(5.62*d)+slack*Math.sin(3.41*d))*Math.sin(Math.PI*t)
    const rise=(c.coil?.037:.012)*Math.exp(-((d-bow)**2)/.024)
    lead.push(along(d,bend,.011+rise))
  }
  const leadColor=rand()<.64?rubber:[.392,.071,.003]
  chain(lead,.0105,leadColor)
  if(c.coil){
    // Sample zero is exactly along(m). Prepending that endpoint again
    // would give the first tube a zero-length tangent.
    const turns=2+Math.floor(rand()*2),p=[]
    for(let i=0;i<=turns*22;i++){
      const a=i/22*Math.PI*2,t=i/(turns*22)
      p.push(along(m+dir*(.17+.024*t)*(Math.cos(a)-1)+.026*Math.sin(2*a),
        .139*Math.sin(a)-.11*t,.012+t*.028))
    }
    p.push(along(m,.014,.025))
    chain(p,.009,leadColor,20,6)
  }
  // In-line rubber connector with yellow collar and strain relief ribs.
  function connector(t,k,male){
    const p=(s,z=.022)=>along(t+s*k,0,z)
    line(p(-.063,.012),p(.003),.013,rubber)
    for(let i=0;i<4;i++)line(p(-.054+.01*i),p(-.05+.01*i),.016,iron)
    line(p(-.012),p(.063),.023,rubber,20,10)
    line(p(.022),p(.036),.024,tints)
    if(male){
      for(const h of [-.008,.008])line(along(t+.056*k,h,.024),along(t+.087*k,h,.024),.003,brass)
      line(p(.055,.014),p(.09,.014),.0035,brass)
    }else{
      line(p(.059),p(.126),.024,enamel,20,10)
      line(p(.125),p(.164,.011),.013,rubber)
      chain([p(.164,.011),along(t+.226*k,.047),along(t+.29*k,.149),along(t+.375*k,.242)],.009,rubber)
    }
  }
  connector(end,-dir,!glow)
  if(!stand){connector(m,dir,false);return}

  // The head assembly is rotated toward the approach. Local -Y is the
  // diffuser normal. The two floodlights pan in slightly different directions.
  const yaw=dir*(.47+rand()*.23)
  function vec([a,b,z],theta=yaw){
    const cs=Math.cos(theta),sn=Math.sin(theta),du=a*cs+b*sn,dv=-a*sn+b*cs
    return [du*u-dv*v,du*v+dv*u,z]
  }
  const plus=(p,q)=>[p[0]+q[0],p[1]+q[1],p[2]+q[2]]
  const pos=(a,b,z)=>plus([X,Y,0],vec([a,b,z]))
  const pole=(z,Z,r,col,mat=20)=>line(pos(0,0,z),pos(0,0,Z),r,col,mat,12)
  for(let j=0;j<3;j++){
    const a=2*Math.PI*j/3+.34,dx=Math.cos(a),dy=Math.sin(a)
    const foot=(r,z)=>pos(dx*r,dy*r,z)
    line(foot(.012,.572),foot(.425,.022),.018,enamel)
    line(foot(0,.202),foot(.249,.266),.009,iron)
    line(foot(.392,.068),foot(.428,.022),.022,rubber)
    line(foot(.393,.022),foot(.455,.022),.021,rubber)
  }
  pole(.138,.909,.027,enamel)
  pole(.848,1.412,.019,silver,11)
  for(const z of [.138,.519,.855,1.368])pole(z,z+.064,.038,rubber)
  line(pos(0,0,.896),pos(.089,0,.896),.011,silver,11)
  line(pos(.084,0,.869),pos(.084,0,.924),.013,rubber)
  line(pos(-.382,0,1.422),pos(.382,0,1.422),.023,enamel)
  chain([along(m),pos(.059,.071,.057),pos(.064,.101,.307),pos(.039,.042,.55),
    pos(-.026,.061,.752),pos(0,.04,.89),pos(.071,.058,1.21),pos(0,.033,1.44)],.007,rubber)
  for(const side of [-1,1]){
    const center=pos(.195*side,0,1.637),theta=yaw-.332*side
    const tilt=.093+rand()*.16
    function d([a,b,z]){
      const cs=Math.cos(tilt),sn=Math.sin(tilt)
      return vec([a,b*cs-z*sn,b*sn+z*cs],theta)
    }
    const p=(a,b,z)=>plus(center,d([a,b,z]))
    function panel(origin,w,h,n,col,mat=20){
      const o=p(...origin)
      const dir=d(n),sh=mat===21?1:.64+.32*dir[2]+.16*dir[0]-.073*dir[1]
      face(o,d(w),d(h),dir,mat,3,tint(col.map(q=>q*sh),o[2],mat))
    }
    function body(a,b,z,w,l,h,col){
      const x=a-w/2,y=b-l/2,z0=z-h/2
      const U=[w,0,0],V=[0,l,0],Z=[0,0,h]
      panel([x,y,z0],U,Z,[0,-1,0],col)
      panel([x,y+l,z0],U,Z,[0,1,0],col)
      panel([x,y,z0],V,Z,[-1,0,0],col)
      panel([x+w,y,z0],V,Z,[1,0,0],col)
      panel([x,y,z0],U,V,[0,0,-1],col)
      panel([x,y,z0+h],U,V,[0,0,1],col)
    }
    // Pivot yoke, tightening knobs and insulated handle.
    for(const k of [-1,1]){
      const bottom=pos(.195*side+.151*k,0,1.422)
      line(bottom,p(.153*k,0,0),.011,enamel)
      line(p(.141*k,0,0),p(.169*k,0,0),.019,rubber)
    }
    chain([p(-.083,.022,.074),p(-.083,.043,.144),p(.083,.043,.144),p(.083,.022,.074)],.008,enamel)
    line(p(-.076,.043,.144),p(.076,.043,.144),.012,rubber)
    body(0,.014,0,.284,.133,.188,enamel)
    body(0,.081,0,.209,.071,.148,iron)
    for(let j=-4;j<=4;j++)body(.021*j,.117,0,.008,.036,.151,iron)
    body(0,-.061,0,.298,.029,.215,tints)
    body(0,-.077,0,.273,.012,.191,rubber)
    panel([-.126,-.084,-.085],[.252,0,0],[0,0,.17],[0,-1,0],
      glow?[2.85,1.66,.57]:silver,glow?21:20)
    panel([-.104,-.086,-.013],[.208,0,0],[0,0,.026],[0,-1,0],
      glow?[5.07,3.8,2.1]:[.695,.643,.506],glow?21:20)
    for(let j=-3;j<=3;j++)line(p(.033*j,-.095,-.092),p(.033*j,-.095,.092),.0028,iron,20,5)
    for(const z of [-.072,0,.072])line(p(-.137,-.096,z),p(.137,-.096,z),.0027,iron,20,5)
    chain([p(.049,.089,-.05),p(.061,.154,-.118),p(.039,.149,-.209),pos(0,.034,1.433)],.006,rubber)
  }
}
