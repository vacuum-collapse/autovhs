import {mallRise} from './mall.js'

// Each machine is assembled from the level combs outwards. Handrail
// returns are circular in elevation. Their rubber follows the length of
// the guide, including the underside where it disappears into the skirt.
const {PI,sin,cos,min,max,hypot}=Math
const both=[-1,1],up=[0,0,1]
const treadWidth=1.062,outer=.802,root=.578,radius=.411,axle=.559
const guide=[
  [-.034,-.023],[-.045,-.014],[-.046,.009],[-.036,.022],
  [0,.025],[.036,.022],[.046,.009],[.045,-.014],[.034,-.023],
  [.027,-.023],[.027,-.046],[-.027,-.046],[-.027,-.023],[-.034,-.023]
]
function handrail(g,k,path){
  const c=g.c,p=g.palette,x=k*c.rail
  const curve=[]
  for(let i=0;i<11;i++){
    const a=PI*(i/10-.5)
    curve.push([-root-radius*cos(a),axle+radius*sin(a)])
  }
  for(const [y,z] of path.slice(1,-1))curve.push([y,z+axle+radius])
  for(let i=0;i<11;i++){
    const a=PI*(.5-i/10)
    curve.push([c.run+root+radius*cos(a),c.upper+axle+radius*sin(a)])
  }
  let along=0
  for(let j=0;j<curve.length;j++){
    const [y,z]=curve[j],before=curve[max(0,j-1)],after=curve[min(curve.length-1,j+1)]
    const u=after[0]-before[0],v=after[1]-before[1],s=1/hypot(u,v)
    if(j)along+=hypot(y-before[0],z-before[1])
    const ny=-v*s,nz=u*s
    const light=g.lit([x,y,z],up,p.white)
    for(let i=0;i<guide.length;i++){
      const n=guide.length-1
      const a=guide[(i+n-1)%n],b=guide[(i+1)%n]
      const U=b[0]-a[0],V=b[1]-a[1],inv=1/hypot(U,V)
      const normal=[-V*inv,U*inv*ny,U*inv*nz]
      const [dx,dz]=guide[i]
      const metal=i>8&&i<13,color=metal?p.zinc:p.rubber
      const lit=g.paint(light,color,.717+.267*normal[2])
      // Positive distances above 1.5 select the photo strip's moving
      // shadow in material 331. Keep the rubber visible along the rail.
      const row=g.vertex([x+dx,y+dz*ny,z+dz*nz],normal,metal?330:331,metal?along:-along,i/n,color,1,lit)
      if(i&&j)g.api.quad(row-n-2,row-n-1,row-1,row)
    }
  }
}

function window(g,k,path){
  const c=g.c,p=g.palette,x=k*c.rail,N=[-k,0,0]
  // Laminate the two semicircular ends into the same flat glass panel.
  const sheet=(a,b,d,e)=>{
    const start=g.vertex([x,...a],N,71,0,0,p.white,1,p.white)
    g.vertex([x,...b],N,71,1,0,p.white,1,p.white)
    g.vertex([x,...d],N,71,0,1,p.white,1,p.white)
    g.vertex([x,...e],N,71,1,1,p.white,1,p.white)
    g.api.decal(start,start+1,start+2,start+3)
  }
  for(let i=1;i<path.length;i++){
    const [a,z]=path[i-1],[b,t]=path[i]
    sheet([a,z+.184],[b,t+.184],[a,z+.945],[b,t+.945])
  }
  for(const u of both){
    const y=u<0?-root:c.run+root,z=u<0?axle:c.upper+axle
    const q=(a,v)=>[y+u*.384*sin(a),z+v*.384*cos(a)]
    for(let i=0;i<7;i++){
      const a=PI*i/14,b=PI*(i+1)/14
      sheet(q(a,-1),q(b,-1),q(a,1),q(b,1))
    }
  }
}

function crossSections(g,k,path){
  const p=g.palette,c=g.c
  const section=[
    [.534,-.094,p.stainless,330],[.534,.141,p.iron,330],[.558,.171,p.stainless,330],
    [.624,.191,p.trim,330],[.647,.206,p.bronze,330],[.663,.217,p.iron,20],
    [.704,.217,p.trim,330],[.738,.193,p.zinc,330],[.791,.167,p.stainless,330],
    [outer,.147,p.porcelain,321],[outer,-.261,p.wall,321],[outer,-.298,p.zinc,330],
    [.769,-.343,p.porcelain,321],[.676,-.418,p.pier,321],[.676,-.457,p.stainless,330],
    [0,-.457,p.zinc,330]
  ]
  function curve(g,idx){
    const [x,z,color,m]=section[idx],[X,Z]=section[idx+1]
    const dx=X-x,dz=Z-z
    for(let i=1;i<path.length;i++){
      const [a,h]=path[i-1],[b,t]=path[i]
      const grade=(t-h)/(b-a)
      const normal=[-k*dz,-dx*grade,dx],n=hypot(...normal)||1
      const point=(u,y,v)=>[u*k,y,v]
      g.surface(point(x,a,h+z),point(X,a,h+Z),point(x,b,t+z),point(X,b,t+Z),
        normal.map(v=>v/n),m,color,1.874)
    }
  }
  for(let i=0;i<section.length-1;i++)curve(g,i)
  for(const [y,z] of path.slice(3,-3)){
    if(y<.764||y>c.run-.764)continue
    g.block(k*.536,y,z+.069,.008,.014,.137,p.zinc,330)
    g.block(k*outer,y,z-.047,.005,.012,.391,p.trim,330)
  }
}

function returnShoe(g,upper,k,lit){
  const p=g.palette,c=g.c,x=k*c.rail
  const q=upper?g.rel(x,c.run,c.upper,PI):g.rel(x,0,0)
  q.block(0,-.443,.092,.237,.897,.184,p.stainless,330,.018)
  q.block(0,-.891,.093,.162,.061,.118,p.rubber,331,.008)
  q.block(0,-.721,.157,.157,.317,.053,p.zinc,330)
  q.block(0,-.839,.144,.123,.111,.063,p.iron,20)
  q.card(0,-.923,.091,.106,.091,p.ink)
  q.disc(0,-.926,.096,.033,p.evergreen,20,12,lit?[.017,.262,.111]:[.157,.016,.012])
  if(lit){
    q.rod([0,-.929,.074],[0,-.929,.119],.002,p.paper,21,5,p.paper)
    for(const j of both)q.rod([0,-.929,.119],[j*.016,-.929,.098],.002,p.paper,21,5,p.paper)
  }else q.card(0,-.928,.096,.047,.009,p.ivory,21,p.paper)
  for(const j of both){
    q.disc(j*.083,-.893,.048,.008,p.rubber,20,6)
    q.disc(j*.083,-.895,.049,.004,p.stainless,330,6)
  }
  q.spot(0,-.374,.009,.486,1.576)
}

function apron(g,upper){
  const p=g.palette,c=g.c
  const q=upper?g.rel(0,c.run,c.upper,PI):g
  q.rect(0,-.713,.003,1.539,1.494,p.rubber,20)
  for(const k of both){
    q.rect(k*.376,-.751,.005, .745,1.356,p.stainless,325)
    q.rect(k*.754,-.714,.006,.029,1.467,p.zinc,330)
    for(const y of [-.096,-1.413]){
      const x=k*.714
      q.lathe(x,y,.0058,[[.012,0],[.01,.003],[.001,.003]],p.zinc,330,8)
      q.rect(x,y,.009,.013,.002,p.iron)
    }
  }
  q.rect(0,-.702,.0062,1.511,.012,p.iron)
  q.rect(0,-1.445,.007,1.519,.026,p.stainless,330)
  q.rect(0,0,.0073,treadWidth,c.tread*.68,p.stainless,325)
  q.rect(0,.039+c.tread*.25,.008,treadWidth,c.tread*.5-.078,p.stainless,325)
  q.block(0,.075,.011,treadWidth+.035,.081,.013,p.brass,330)
  q.rect(0,.126,.019,treadWidth,.062,p.brass,325)
  for(let i=-2;i<=2;i++){
    q.lathe(i*.181,.075,.0178,[[.008,0],[.006,.002],[0,.002]],p.zinc,330,7)
  }
}
function steps(g){
  const c=g.c,p=g.palette,T=c.tread
  const aluminium=[.484,.493,.472]
  for(let i=0;i<c.steps;i++){
    const z=c.levels[i],t=c.levels[i+1],y=(i+.5)*T
    g.panel(0,y,(z+t)*.5,treadWidth,t-z,aluminium,326,2)
    if(i<c.steps-1){
      g.slab(0,y+T*.5,t,treadWidth,T,aluminium,325,2)
      g.rect(0,y+.004,t+.0009,treadWidth,.008,p.iron,331)
      for(const k of both)g.rect(k*.519,y+T*.5,t+.0008,.017,T-.006,p.brass,330)
    }
  }
  apron(g,false)
  apron(g,true)
}
function machine(g,ascending){
  const c=g.c,T=c.tread,n=c.steps
  const path=[]
  for(const t of [-root/T,0,1,2,3,n*.281,n*.51,n*.72,n-3,n-2,n-1,n,n+root/T]){
    path.push([t*T,mallRise(c,t)])
  }
  steps(g)
  for(const k of both){
    crossSections(g,k,path)
    window(g,k,path)
    handrail(g,k,path)
    returnShoe(g,false,k,ascending)
    returnShoe(g,true,k,!ascending)
  }
}
export function machines(g){
  const c=g.c,p=g.palette
  for(const k of both){
    const x=c.centerX+k*c.lane
    machine(g.frame(x,c.inStart,0,0),k===c.sign)
    machine(g.frame(x,c.outEnd,0,PI),k===c.sign)
  }
  for(const y of [c.inStart,c.outEnd]){
    const s=y<c.centerY?1:-1
    rulePost(g.frame(c.centerX,y-1.071*s,0,s===1?0:PI))
  }
  for(const y of [c.inEnd,c.outStart]){
    const s=y<c.centerY?1:-1
    rulePost(g.frame(c.centerX,y+1.071*s,c.upper,s===1?PI:0))
    const q=g.frame(c.centerX,y,c.upper,y<c.centerY?0:PI),t=c.upper-c.soffit
    q.panel(0,.003,-t*.5,3.3,t,p.pier,322,.477)
    q.block(0,.022,-t+.051,3.3,.07,.111,p.slate,322)
  }
}
// Enamelled rule cards on the plate in the narrow gap between the
// moving rails. The old stop and proceed lamps have been left on.
function rulePost(g){
  const p=g.palette
  const stop=[.498,.031,.024]
  const white=[.921,.922,.873],blue=[.051,.193,.426]
  g.block(0,0,.481,.147,.122,.95,p.iron,331,.013)
  g.block(0,0,.046,.179,.149,.092,p.zinc,330,.01)
  g.block(0,0,.956,.139,.108,.026,p.zinc,330,.011)
  for(const z of [.884,.74,.591,.442]){
    g.card(0,-.062,z,.125,.129,p.paper,21,white)
  }
  g.disc(0,-.063,.884,.041,stop,21,16,stop)
  g.card(0,-.064,.884,.061,.013,p.ivory,21,white)
  g.disc(0,-.063,.74,.041,blue,21,16,blue)
  g.label((g.Y>g.c.centerY?-g.c.sign:g.c.sign)===1?'→':'←',0,-.064,.74,.045,p.ivory,.071,{emissive:true})
  const point=(x,z)=>[x,-.065,z]
  const line=(x,z,X,Z,r=.005,col=blue)=>g.rod(point(x,z),point(X,Z),r,col,21,5,col)
  line(-.036,.617,-.016,.613)
  line(-.017,.615,-.009,.579)
  line(-.009,.579,.027,.58)
  line(.024,.58,.033,.606)
  line(-.02,.605,.032,.605)
  for(const x of [-.008,.026])g.disc(x,-.067,.565,.006,blue,21,7,blue)
  line(-.041,.549,.041,.633,.007,stop)
  for(const [x,z,r] of [[-.017,.474,.01],[.019,.447,.007]]){
    g.disc(x,-.064,z,r,blue,21,9,blue)
    line(x,z-.012,x,.415,r*.81)
    line(x,.415,x-.007,.398)
    line(x,.415,x+.007,.398)
  }
  line(-.017,.447,.013,.431)
  g.card(0,-.062,.282,.088,.071,p.stainless,330)
  g.screw(0,-.065,.284,.008)
}

