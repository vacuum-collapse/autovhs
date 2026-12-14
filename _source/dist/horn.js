// Stationary wall yoke, cast driver and a down-tilted folded metal horn.
// Local b measures throw from the wall. h is relative to the pivot.
export function pagingHorn(api,x,y,z,dir,ceiling){
  const {light,tube,vert,quad,rounded}=api
  const ivory=[.73,.659,.471],grey=[.263,.283,.264],black=[.02,.024,.021]
  const oxide=[.264,.106,.049],silver=[.59,.589,.533],green=[.105,.178,.166]
  const {cos,sin,hypot,PI}=Math,co=cos(.18),si=sin(.18)
  const wall=([a,b,h])=>[x+a,y+dir*b,z+h]
  const rot=([a,b,h])=>[a,dir*(co*b+si*h),co*h-si*b]
  const axis=([a,b,h])=>wall([a,.141+(b-.141)*co+h*si,h*co-(b-.141)*si])
  const fixed=([a,b,h])=>[a,b*dir,h]
  const front=[0,dir,0]
  function paint(p,n,c,k=1){
    const l=light(...p,n)
    const rgb=c.map((v,i)=>v*l[i]*k)
    rgb.banks=l.banks
    return rgb
  }
  function block(a,b,h,w,d,t,c,r=.004){
    rounded([a,b,h],[w/2,d/2,t/2],r,wall,fixed,40,
      (n,q)=>paint(wall(q),fixed(n),c))
  }
  function wire(a,b,r,c,m=20){
    tube(wall(a),wall(b),r,m,paint(wall(a),front,c),8)
  }
  // Conduit and a flexible lead with enough slack to pivot the horn.
  const top=ceiling-z
  block(.302,.034,.099,.149,.068,.142,grey,.009)
  block(.302,.07,.099,.144,.012,.137,green)
  wire([.307,.028,.163],[.307,.028,top],.013,silver,42)
  for(let h=.193;h<top-.031;h+=.82){
    wire([.307,.028,h-.014],[.307,.028,h+.014],.019,grey,42)
    block(.307,.01,h,.056,.02,.023,grey)
  }
  for(const s of [-1,1]){
    wire([.302+s*.053,.076,.099+s*.049],[.302+s*.053,.08,.099+s*.049],.006,silver,42)
  }
  const jack=[[.3,.037,.036],[.3,.037,-.092],[.287,.039,-.149],
    [.251,.047,-.179],[.202,.061,-.19],[.156,.083,-.175],
    [.113,.111,-.133],[.072,.141,-.068],[.053,.145,-.046]]
  for(let i=1;i<jack.length;i++)wire(jack[i-1],jack[i],.006,black)
  wire(jack[0],[.3,.037,.008],.014,grey,42)
  // Bolted U bracket, broad washers and the pivot pins.
  block(0,.009,0,.353,.018,.137,green)
  for(const s of [-1,1]){
    block(.106*s,.093,0,.017,.155,.066,grey,.005)
    wire([.084*s,.141,0],[.121*s,.141,0],.024,black)
    wire([.121*s,.141,0],[.132*s,.141,0],.017,silver,42)
    wire([.15*s,.018,0],[.15*s,.031,0],.011,oxide,42)
  }
  // Each section is a round-corner rectangle (a circle at the throat).
  // Rings store setback, half spans, corner radius, radial and axial
  // normal weights, paint and occlusion from the preceding lip.
  const K=5,N=4*K
  function cap(b,w,h,r,s,c){
    const n=rot([0,s,0]),p=axis([0,b,0]),l=paint(p,n,c)
    const mid=vert(p,n,20,.5,.5,l)
    for(let j=0;j<=N;j++){
      const side=Math.floor((j%N)/K),t=PI*.5*(side+j%K/(K-1))
      const a=(side===0||side===3?1:-1)*(w-r)+cos(t)*r
      const u=(side<2?1:-1)*(h-r)+sin(t)*r
      const id=vert(axis([a,b,u]),n,20,.5+.5*a/w,.5+.5*u/h,l)
      if(j)quad(mid,id-1,mid,id)
    }
  }
  function flare(rings,m){
    for(let i=0;i<rings.length;i++){
      const [b,w,h,r,out,f,c,k]=rings[i]
      for(let j=0;j<=N;j++){
        const side=Math.floor((j%N)/K),t=PI*.5*(side+j%K/(K-1))
        const u=cos(t),v=sin(t),a=(side===0||side===3?1:-1)*(w-r)+u*r
        const l=(side<2?1:-1)*(h-r)+v*r
        const p=axis([a,b,l]),len=hypot(out,f)
        const n=rot([u*out/len,f/len,v*out/len])
        const id=vert(p,n,m,j/N,i/(rings.length-1),paint(p,n,c,k))
        if(i&&j)quad(id-N-2,id-N-1,id-1,id)
      }
    }
  }
  flare([
    [.054,.058,.058,.055,1,-1,grey,.52],
    [.074,.086,.086,.083,1,-.38,grey,.77],
    [.146,.093,.093,.09,1,0,green,.88],
    [.162,.098,.098,.095,1,0,black,1],
    [.185,.098,.098,.093,1,0,grey,1],
    [.223,.113,.099,.083,1,-.32,grey,.77],
    [.275,.136,.105,.068,1,-.51,ivory,.84],
    [.37,.199,.129,.054,1,-.63,ivory,.94],
    [.502,.352,.19,.055,1,-.88,ivory,1],
    [.51,.369,.202,.064,.84,-1,grey,.9],
    [.524,.368,.201,.064,1,.65,ivory,1.14],
    [.529,.36,.193,.059,.22,1,ivory,1.09],
    [.528,.342,.175,.048,-.48,1,ivory,1],
    [.52,.339,.172,.047,-1,.71,grey,.59],
    [.509,.333,.169,.046,-1,.81,ivory,.92],
    [.373,.185,.115,.051,-1,.69,ivory,.64],
    [.301,.134,.093,.052,-1,.42,ivory,.5],
    [.258,.106,.084,.063,-1,.32,green,.68],
    [.226,.083,.079,.077,-1,.3,black,.65]
  ],404)
  // Three stiffening beads follow each side wall from the rounded throat
  // to the mouth. Each bead lies on its own curved face, with a drawn lip
  // and a dark compression seam. Four screw holes sit beyond the beads.
  for(const s of [-1,1]){
    for(const row of [-1,0,1]){
      const wallEdge=[[.303,.135,.039],[.373,.185,.054],[.464,.284,.065],[.504,.328,.074]]
      const cross=[[-.001,.008,.42],[-.007,.005,.79],[-.009,0,1.14],[-.005,-.006,.67],[.001,-.009,.29]]
      for(let j=0;j<wallEdge.length;j++){
        const [b,a,h]=wallEdge[j]
        for(let i=0;i<cross.length;i++){
          const [k,dh,shade]=cross[i]
          const p=axis([s*(a+k),b,row*h+dh])
          const n=rot([-s*.66,.53,.461*Math.sign(dh)])
          const id=vert(p,n,404,i*.25,j/3,paint(p,n,ivory,shade*(.31+.183*j)))
          if(i&&j)quad(id-6,id-5,id-1,id)
        }
      }
    }
    for(const h of [-.139,.139]){
      const q=axis([s*.342,.531,h])
      const f=rot([0,1,0])
      tube(axis([s*.342,.507,h]),q,.0084,131,paint(q,f,grey),7)
      api.face(axis([s*.342-.005,.532,h-.005]),rot([.01,0,0]),rot([0,0,.01]),f,20,1,paint(q,f,black))
    }
  }
  // The rolled end of the phase plug carries a stamped foil disc. Keep
  // its secondary lettering on the axis so it tilts with the horn.
  const f=rot([0,1,0])
  cap(.226,.083,.079,.077,1,black)
  for(let i=-5;i<=5;i++){
    const l=.014*i,a=Math.sqrt(.084**2-l*l)
    const p=axis([-a,.231,l])
    tube(p,axis([a,.231,l]),.0028,20,paint(p,f,grey,.61),6)
  }
  flare([
    [.231,.071,.071,.07,1,0,black,.7],
    [.344,.072,.072,.071,1,0,ivory,.49],
    [.428,.066,.066,.065,1,.08,ivory,.77],
    [.457,.066,.066,.065,1,.09,ivory,.84],
    [.465,.061,.061,.06,.65,.71,ivory,.94],
    [.467,.054,.054,.053,.17,1,ivory,1],
    [.466,.049,.049,.048,-.71,.69,grey,.62]
  ],404)
  cap(.465,.051,.051,.05,1,silver)
  const red=[.397,.017,.007],position=rot([0,0,1])
  api.letter('PUBLIC',axis([0,.467,.017]),f,.013,red,.076,{tracking:.014,up:position})
  api.letter('PA 30',axis([0,.467,-.012]),f,.016,red,.067,{font:'regular',up:position})
  api.face(axis([-.041,.467,.003]),rot([.082,0,0]),rot([0,0,.005]),f,20,1,paint(axis([0,.466,0]),f,red))
  api.face(axis([-.025,.467,-.028]),rot([.05,0,0]),rot([0,0,.003]),f,20,1,paint(axis([0,.466,0]),f,grey))
  cap(.054,.058,.058,.055,-1,grey)
  // Mounting and contact shadows fall behind the U bracket and lead.
  api.face(wall([-.282,.001,-.262]),[.628,0,0],[0,0,.439],front,15,2,black)
  api.face(wall([.151,.001,-.051]),[.304,0,0],[0,0,.232],front,15,2,black)
}
