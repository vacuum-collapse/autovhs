// Pressed steel, high pressure laminate and the improvised repairs in
// the older school section. A numbered changing key hangs on a split ring.
// Only its edge breaks the surface of the main bath.
import {trainLane} from './learner-line.js'
import {rinseRoom} from './learner-rinse.js'
import {foldedBathTowels,bathDrape} from './pool-changing.js'
const {abs,min,max,hypot,sin,cos,PI,ceil,floor}=Math
const H=2.76,deck=.205,up=[0,0,1],front=[0,-1,0]
const both=[-1,1],white=[1,1,1],cream=[.839,.815,.688]
const black=[.013,.018,.02],steel=[.461,.478,.457],tin=[.77,.781,.733],brass=[.517,.329,.123]
const coral=[.886,.127,.057],lemon=[.887,.566,.069],blue=[.062,.193,.362],mint=[.434,.676,.548]
const oak=[.362,.194,.074],navy=[.024,.061,.092]
const scale=(a,k)=>a.map(v=>v*k)

// The return bends and tap necks all live in their own YZ planes.
// A fixed local across-axis and bisected unit tangents keep the rolled
// section continuous through vertical portions and the long straight.
export function bathTube(g,path,r,color,kind,n=12){
  let along=0
  for(let i=0;i<path.length;i++){
    const [x,y,z]=path[i],a=path[max(0,i-1)],b=path[min(path.length-1,i+1)]
    const p=hypot(y-a[1],z-a[2]),q=hypot(b[1]-y,b[2]-z)
    const U=(y-a[1])/(p||1)+(b[1]-y)/(q||1),V=(z-a[2])/(p||1)+(b[2]-z)/(q||1)
    const k=1/(hypot(U,V)||1)
    along+=p
    for(let j=0;j<=n;j++){
      const angle=2*PI*j/n,u=cos(angle),v=sin(angle)
      const normal=[u,v*V*k,-v*U*k]
      const at=[x+r*u,y+r*normal[1],z+r*normal[2]]
      const id=g.vertex(at,normal,kind,j/n,along,color)
      if(i&&j)g.api.quad(id-n-2,id-n-1,id-1,id)
    }
  }
}


function bubble(f,m,u,v,x,y,z,r){
  const n=7
  for(let i=0;i<5;i++){
    const a=PI*(i/4-.5),h=sin(a),rho=cos(a)
    for(let j=0;j<=n;j++){
      const b=j*2*PI/n,dx=rho*cos(b),dy=rho*sin(b)
      const idx=f.vertex([x+r*dx,y+r*dy,z+r*h],[dx,dy,h],m,u,v,white,1,[.66,.745,.67])
      if(i&&j)f.api.quad(idx-n-2,idx-n-1,idx-1,idx)
    }
  }
}

function tag(b,number,moving=false){
  const resin=moving?796:543,alloy=moving?797:31
  const label={emissive:moving,material:moving?798:129,tracking:.044}
  // Values below the tape highlight knee keep the dark ink from
  // disappearing into the halo at the moment of contact.
  const enamel=moving?[.821,.092,.012]:coral
  const z=0,hole=-.066
  const field=moving?[.462,.221,.039]:null
  b.block(0,0,z,.138,.016,.173,enamel,resin,.0076,moving?enamel:null)
  for(const s of both){
    const c=b.rel(0,0,0,s===1?0:PI),light=moving?[.361,.324,.228]:cream
    c.card(0,-.0086,.021,.131,.089,light,resin,moving?light:null)
    c.label(String(number),0,-.0093,.023,moving?.067:.058,moving?[.004,.012,.017]:navy,.113,label)
    c.label('BATHS',0,-.0095,-.039,.014,cream,.111,label)
    c.disc(0,-.0091,hole,.012,brass,alloy,14,field)
    c.disc(0,-.0097,hole,.007,black,resin,12,moving?black:null)
    c.disc(0,-.0097,.071,.011,brass,alloy,10,field)
    c.disc(0,-.0103,.071,.005,black,resin,9,moving?black:null)
    for(const k of [-1,1])c.card(k*.062,-.0092,-.019,.0016,.091,cream,resin,moving?[.392,.352,.297]:null)
  }
  // Stretchy round wrist cord. Both ends are sealed under the crimp
  // on the side of the enamel plate. The water need only carry the loop.
  const cord=moving?[.027,.149,.56]:blue
  for(let i=0;i<=26;i++){
    const angle=i*2*PI/26,U=cos(angle),V=sin(angle)
    const dy=.009*V-.003*U
    for(let j=0;j<=7;j++){
      const a=2*PI*j/7,u=cos(a),v=sin(a)
      const n=[u*U,v,u*V],r=.0041
      const k=b.vertex([-.107+U*(.05+r*u),dy+v*r,-.014+V*(.063+r*u)],n,resin,3+.5-.5*U,j/7,cord,1,moving?cord:null)
      if(i&&j)b.api.quad(k-9,k-8,k-1,k)
    }
  }
  b.block(-.068,0,-.014,.016,.018,.021,brass,alloy,.002,field)
  // Split ring and the smaller link rotate on perpendicular axes.
  function ring(c,h,r,wire,depth){
    const n=22,m=6
    for(let i=0;i<=n;i++){
      const a=i/n*PI*2.52,X=cos(a),Z=sin(a)
      for(let j=0;j<=m;j++){
        const angle=2*PI*j/m,u=cos(angle),v=sin(angle)
        const y=wire*v+depth*(i/n-.5),radius=r+wire*u
        const k=c.vertex([radius*X,y,h+radius*Z],[u*X,v,u*Z],alloy,i/n,j/m,brass,1,field)
        if(i&&j)c.api.quad(k-m-2,k-m-1,k-1,k)
      }
    }
  }
  ring(b.rel(0,0,0,PI/2),-.091,.026,.0026,.006)
  ring(b,-.124,.016,.002,.0036)
  const k=b.rel(.003,0,-.154)
  // Rounded brass bow, broached groove and stamped shoulders. The eye
  // has separate lips on both faces as it rolls under the plate.
  k.rod([0,-.0031,0],[0,.0031,0],.021,brass,alloy,15,field)
  const rim=moving?[.684,.451,.119]:null
  for(const s of both){
    const c=s===1?k:k.rel(0,0,0,PI)
    c.disc(0,-.0032,0,.021,brass,alloy,15,field)
    c.disc(0,-.0037,0,.0184,oak,alloy,15,moving?[.296,.115,.023]:null)
    c.disc(0,-.004,0,.0169,brass,alloy,15,field)
    c.disc(0,-.0044,.013,.006,brass,alloy,9,rim)
    c.disc(0,-.0052,.013,.0044,black,resin,9,moving?black:null)
    c.card(.0016,-.0037,-.053,.0029,.062,black,resin,moving?[.082,.041,.016]:null)
  }
  k.block(.0021,0,-.023,.022,.0063,.0045,brass,alloy,.001,rim)
  k.block(.0018,0,-.03,.018,.0065,.0039,brass,alloy,.001,rim)
  k.block(0,0,-.049,.011,.006,.089,brass,alloy,.001,field)
  k.block(.006,0,-.078,.009,.0059,.032,brass,alloy,0,field)
  for(const [i,w] of [.01,.004,.007,.008].entries())
    k.block(.01+.5*w,0,-.064-.0086*i,w,.006,.006,brass,alloy,0,i%2?field:rim)
  if(!moving)return
  for(let i=0;i<39;i++){
    const t=.106+2.996*(i/39),v=.5+.5*sin(i*7.636)
    bubble(b,799,t,v,.059*sin(i*13.657),.057*cos(i*24.171),.041+.037*sin(i*4.77),.004+.0056*v)
  }
}

function cubiclePanel(c,x,dx,h,m){
  // UV stores the metric vector back to the hinge. All points belonging
  // to the door share one rigid pivot, including the latch tongue.
  const f=c.rel(x,0,0)
  function panel(x,y,z,w,d,h,col,t=2,part=0){
    const uv=q=>{
      const v=f.d(q[0],q[1],0)
      if(m>=800)v[0]+=4*(part|| (col===coral?1:col===chrome?2:0))
      return v
    }
    const u=x-w/2,v=x+w/2,l=y-d/2,r=y+d/2,a=z-h/2,b=z+h/2
    for(const i of both){
      const U=i<0?u:v,V=i<0?l:r,Y=i<0?a:b
      f.surface([u,V,a],[v,V,a],[u,V,b],[v,V,b],[0,i,0],m,col,t,null,uv)
      f.surface([U,l,a],[U,r,a],[U,l,b],[U,r,b],[i,0,0],m,col,t,null,uv)
      f.surface([u,l,Y],[v,l,Y],[u,r,Y],[v,r,Y],[0,0,i],m,col,1,null,uv)
    }
  }
  const main=[mint,cream,[.522,.624,.665],[.84,.723,.44]][f.c.finish]
  const edge=[.287,.339,.329],chrome=[.632,.687,.666]
  panel(.5*dx,0,h*.5,dx,.027,h,main,.366)
  for(const X of [.014,dx-.014])panel(X,0,h*.5,.024,.032,h+.001,edge)
  for(const Z of [.009,h-.009])panel(dx*.5,0,Z,dx-.041,.032,.016,chrome)
  panel(dx-.081,-.017,h*.487,.083,.01,.111,edge)
  panel(dx-.081,-.023,h*.487,.068,.011,.096,chrome)
  panel(dx-.081,-.032,h*.49,.04,.021,.023,navy)
  panel(dx-.091,-.049,h*.486,.099,.014,.032,chrome,2,3)
  panel(dx-.136,-.049,h*.486,.012,.021,.034,edge,2,3)
  panel(dx-.097,-.058,h*.482,.061,.006,.007,edge,2,3)
  panel(dx-.081,-.032,h*.513,.047,.009,.021,navy)
  panel(dx-.081,-.037,h*.513,.039,.005,.014,coral)
  function stud(x,y,z){
    const detail=m>=800?m:794
    const n=7
    for(let i=0;i<3;i++)for(let j=0;j<=n;j++){
      const a=j*2*PI/n,U=cos(a),V=sin(a)
      const r=[.0051,.0045,.0][i],d=[.0,.0013,.0013][i]
      const at=[x+U*r,y-d,z+V*r],h=f.d(at[0],at[1],0)
      const N=i===0?[.68*U,-.733,.68*V]:front
      const k=f.vertex(at,N,detail,h[0]+(m>=800?8:0),h[1],i===2?navy:chrome)
      if(i&&j)f.api.quad(k-n-2,k-n-1,k-1,k)
    }
  }
  for(const i of both)stud(dx-.081+i*.024,-.029,h*.463)
  for(const Z of [h-.19,.192]){
    panel(.046,-.024,Z,.079,.009,.063,chrome)
    panel(.064,-.031,Z,.018,.006,.011,edge)
    for(const i of both)stud(.043,-.029,Z+.019*i)
  }
}

function booths(f,q){
  const {count:n,step,dir,nx,z,Z,moving}=q
  const height=Z-z
  const {ink,teal}=f.palette
  for(let i=0;i<n;i++){
    const X=(i-.5*(n-1))*step*dir*nx,p=f.rel(X,0,0)
    // A short cantilever shoe perch sits behind the hinge. Even at
    // maximum overshoot the outer edge of the leaf clears both the
    // timber and the cotton folded on its top by several centimetres.
    p.block(-.196,.537,.416,.328,.243,.041,oak,544)
    p.block(-.196,.58,.357,.293,.177,.119,ink,543)
    p.block(-.148,.593,1.419,.362,.069,.056,teal,543)
    p.rod([-.148,.573,1.45],[-.148,.49,1.482],.011,tin,794,9)
    p.rod([-.148,.49,1.473],[-.148,.49,1.525],.011,steel,794,9)
    if(i===0&&p.profile.density>.055){
      p.block(.261,.641,1.496,.104,.074,.142,teal,543)
      p.rod([.261,.628,1.506],[.261,.546,1.506],.007,tin,794,8)
      tag(p.rel(.261,.574,1.435),q.base)
    }
    if(p.profile.clutter>.331&&p.profile.density>.118&&(i===1||i===n-1))
      bathDrape(p.rel(-.148,.542,1.492),i===1?cream:coral,q.base+i,.643+.11*p.profile.disorder,.301)
    if(i===n-2&&p.profile.density>.152&&p.profile.clutter>.462)
      foldedBathTowels(p.rel(-.198,.534,.437,.069*p.profile.disorder),1+floor(1.71*p.profile.clutter),.251,.182,q.base+i)
    p.spot(0,.36,.002,.652,.685)
    for(const d of both){
      const x=d*(step*.5-.006)
      if(i===0||d===nx*dir){
        p.block(x,.331,1.02,.024,.653,1.516,cream,543)
        p.block(x,0,.998,.039,.049,1.682,steel,43)
        p.block(x,-.025,1.028,.018,.008,1.614,tin,43)
        p.rod([x,.026,0],[x,.026,.283],.016,tin,43,8)
        p.rod([x,.026,.001],[x,.026,.019],.05,steel,43,10)
      }
      const Y=d<0?.459:1.425
      p.rod([-.354,-.032,Y-.087],[-.354,-.032,Y+.09],.016,tin,43,8)
      p.block(-.356,0,Y,.038,.057,.118,steel,43)
    }
    const num=q.base+i
    p.block(0,0,1.782,.161,.044,.108,ink,543)
    p.label(String(num),0,-.024,1.781,.061,cream,.133)
    cubiclePanel(p.rel(0,0,.273),-.354,.708,height,moving?800+i:543)
  }
  f.block(0,.004,1.781,step*n,.039,.041,steel,43)
}

function pressed(f,n,number,detail){
  const {teal,ink}=f.palette
  const w=.384,width=w*n,top=2.112
  const color=[lemon,[.694,.614,.454],mint,[.374,.536,.544]][f.c.finish]
  f.block(0,-.099,.19,width-.114,.23,.38,ink,540)
  f.block(0,-.182,1.226,width,.342,1.749,navy,543)
  f.block(0,-.266,.343,width+.061,.536,.072,ink,543)
  f.block(0,-.19,top,width+.084,.398,.051,steel,43)
  f.spot(0,-.32,.001,width+.15,.339)
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*w
    const c=f.rel(x,-.371,0)
    const dye=scale(color,.883+.127*abs(sin(i*11.419+number)))
    const tall=1.682
    c.block(0,.008,1.226,w-.011,.038,tall,dye,543)
    c.card(-w*.5+.011,-.014,1.226,.009,tall-.01,tin,43)
    c.card(0,-.013,1.89,.116,.067,cream,543)
    c.label(String(number+i),0,-.0148,1.89,.043,black,.093)
    for(const u of [1.761,.485]){
      for(let j=-2;j<=2;j++){
        c.card(0,-.014,u+j*.021,.146,.011,navy)
        c.card(0,-.015,u+j*.021+.006,.14,.004,scale(dye,1.13),543)
      }
    }
    c.block(.113,-.024,1.079,.057,.032,.183,steel,43)
    c.block(.112,-.043,1.069,.041,.039,.106,navy,543)
    if(!detail)continue
    c.disc(.113,-.053,1.134,.025,brass,31,9)
    c.card(.111,-.054,1.135,.011,.019,black)
    c.rod([.11,-.071,.999],[.11,-.071,1.104],.009,tin,43,8)
    for(const z of [.594,1.327,1.883])c.block(-.164,-.021,z,.023,.019,.073,steel,43)
    for(const z of [1.89,1.757,.506])c.card(-.135,-.013,z,.008,.062,scale(dye,.79),543)

  }
}

function seat(f,width,paused){
  const n=3
  const plank=width+.14
  for(let i=0;i<n;i++)f.block(0,-.32-.107*i,.437,plank,.096,.037,oak,544)
  const legs=ceil(width/1.76)
  for(let j=0;j<=legs;j++){
    const x=width*(j/legs-.5)
    f.block(x,-.434,.39,.039,.331,.056,steel,43)
    f.block(x,-.391,.19,.037,.039,.383,steel,43)
    f.rod([x,-.391,0],[x,-.391,.023],.054,tin,43,9)
    f.spot(x,-.391,.001,.211,.211)
    f.block(x,-.097,.286,.031,.26,.034,steel,43)
  }
  f.block(0,-.034,1.629,plank,.062,.133,oak,544)
  const nHook=floor(width/.407)
  for(let i=0;i<nHook;i++){
    const x=(i-(nHook-1)*.5)*.407
    f.rod([x,-.053,1.632],[x,-.127,1.711],.012,steel,43,6)
    f.rod([x,-.127,1.685],[x,-.127,1.735],.012,tin,43,6)
    f.disc(x,-.068,1.625,.023,steel,43,7)
    if(i===1&&paused){
      foldedBathTowels(f.rel(x,-.416,.456),1+floor(2.321*f.profile.clutter),.356,.267,f.c.number)
      bathDrape(f.rel(x+.405,-.091,1.723),cream,f.c.number+1,.846,.348)
    }
  }
}

function changingBays(g,b){
  const {teal,ink,iron}=g.palette,{c}=g
  const profile=g.profile
  for(const row of b.rows){
    const {x,a,b:end,y,half,dir:s,aisle:i}=row
    const length=end-a
    const pressedCount=min(12,floor((length-.61)/.384),4+floor(10.731*profile.density))
    let labelled=i===b.active?c.doorBank.count:0
    for(const d of both){
      if(i===0||d===b.rows[0].dir){
        const X=x+d*(half+.069)
        g.api.box(X-.069,a,deck,X+.069,end,H,22,.482)
        for(const z of [a-.017,end+.017])g.block(X,z,deck+1.236,.201,.069,2.473,teal,543)
      }
      const f=g.frame(x+d*half,y,deck,d*PI/2)
      f.block(0,-.019,.087,length,.039,.139,ink,540)
      if(c.court&&abs(c.court.x-x)<.002)continue
      if(i===b.active&&d===s){
        booths(f.rel(0,-.685,0),c.doorBank)
      }else if(profile.density>.055){
        const close=i===b.active||b.route.includes(x)
        if(d!==s&&(i===b.active||i%2===0)){
          labelled=max(labelled,pressedCount)
          pressed(f,pressedCount,row.startNumber,i===b.active)
        }else if(close||profile.density>.516)seat(f,min(3.876,length-.782),close&&profile.density>.422&&profile.clutter>.371)
      }
    }
    const sign=g.frame(x,a+.043,0,0)
    sign.block(0,0,2.586,2*half,.061,.041,iron)
    sign.block(0,-.021,2.548,1.831,.081,.204,ink,543)
    const sub=labelled?String(row.startNumber)+' - '+String(row.startNumber+labelled-1):
      c.court&&abs(c.court.x-x)<.002?'SHOWERS':'COATS'
    for(const k of both){
      sign.block(.891*k,-.045,2.552,.032,.063,.214,steel,43)
      sign.disc(.892*k,-.079,2.588,.007,tin,43,7)
      sign.block(0,-.061,2.548+.101*k,1.824,.017,.013,steel,43)
    }
    sign.label('BAY  '+String(i+1)+'    '+sub,0,-.064,2.547,.084,cream,1.683)
  }
}

function tap(g,p){
  const s=-p.nx
  const f=g.frame(p.x,p.y,p.z,s*PI/2)
  const back=-.564
  const b=f.rel(0,back,deck-p.z),bright=[1.016,1.04,.967]
  b.spot(0,0,.0056,.257,.269)
  b.lathe(0,0,0,[[.079,.001],[.079,.005],[.065,.008]],black,543,18)
  b.lathe(0,0,0,[[.071,.005],[.077,.011],[.074,.019],[.047,.023],[.04,.031],[.033,.037],[.032,.529]],bright,794,24)
  b.lathe(0,0,.434,[[.034,0],[.043,.014],[.043,.028],[.034,.037],[.035,.069],[.044,.078],[.044,.089],[.034,.097]],brass,793,18)
  b.lathe(0,0,.468,[[.035,0],[.041,.006],[.041,.024],[.035,.028]],brass,793,6)
  for(const z of [.431,.536])b.lathe(0,0,z,[[.034,0],[.034,.005],[.024,.005]],navy,543,15)
  b.lathe(0,0,.53,[[.022,0],[.022,.023],[.015,.026],[.014,.078],[.021,.091],[.021,.108],[0,.11]],bright,794,12)
  // Two cast tees with rounded thumb pads. The datum for each rigid
  // segment is the stem rather than the centre of its bounding box.
  for(let i=0;i<4;i++){
    const a=i*PI/2+.63,u=sin(a),v=cos(a)
    for(const [j,[radius,width]] of [[.015,.009],[.037,.007],[.061,.009],[.069,.013],[.076,.012],[.082,.008],[.083,0]].entries()){
      for(let k=0;k<=8;k++){
        const t=k*PI/4,m=k===8?1:cos(t),n=sin(t)
        const x=u*radius+v*m*width,y=v*radius-u*m*width
        const reach=b.d(x,y,0),tip=max(0,(radius-.075)/.008)
        const N=[u*tip+v*m*(1-tip),v*tip-u*m*(1-tip),n*(1-tip)]
        const h=b.vertex([x,y,.631+width*n],N,p.live?809:794,reach[0],reach[1],bright)
        if(k&&j)b.api.quad(h-10,h-9,h-1,h)
      }
    }
  }
  b.lathe(0,0,.608,[[.029,0],[.032,.008],[.032,.041],[.024,.046],[0,.046]],bright,794,14)
  b.lathe(0,0,.651,[[.02,0],[.02,.003],[0,.003]],cream,543,12)
  b.label('C',0,0,.655,.016,blue,.024,{normal:up,top:[0,1,0]})
  const arc=[[0,back,.043],[0,-.084,.043]]
  for(let i=1;i<=9;i++){
    const t=i*PI/18
    arc.push([0,-.084+.084*sin(t),-.041+.084*cos(t)])
  }
  // The compression nut sets the elevation of the spout and the last
  // aired water drop. The short riveted stay supports the long overhang.
  for(const u of arc)u[2]+=.074
  arc.push([0,0,.017])
  bathTube(f,arc,.022,bright,794,16)
  f.lathe(0,0,0,[[.023,0],[.026,.004],[.026,.026],[.023,.031],[.022,.032]],steel,794,14)
  f.rod([0,0,-.001],[0,0,.003],.019,black,20,11)
  for(let i=0;i<4;i++){
    const x=.056*cos(i*PI*.5+.38),y=.056*sin(i*PI*.5+.38)
    b.lathe(x,y,.022,[[.011,0],[.011,.002],[.008,.003],[.008,.009],[0,.009]],steel,794,6)
  }
  f.rod([0,back+.041,.117],[0,back+.067,.117],.027,brass,793,8)
  for(const j of [0,.013,.024])
    f.rod([0,back+.042+j,.117],[0,back+.046+j,.117],.0284,bright,794,12)
  f.rod([0,back+.031,-.066],[0,back+.241,.103],.009,bright,794,9)
  f.rod([0,back+.221,.117],[0,back+.252,.117],.0241,steel,794,14)
  if(!p.live)return
  const slices=31,n=11
  for(let i=0;i<=slices;i++){
    const d=.615*(i/slices)**1.43,r=.0148*(.057/(.061+d))**.264
    for(let j=0;j<=n;j++){
      const t=2*PI*j/n,u=sin(t),v=cos(t)
      const k=f.vertex([u*r,v*r,-d],[u,v,-.014],805,i/slices,j/n,white,1,[.733,.821,.816])
      if(i&&j)g.api.quad(k-n-2,k-n-1,k-1,k)
    }
  }
  for(let i=0;i<27;i++){
    const u=i*.61803399%1,v=.5+.5*sin(i*137.219)
    bubble(f,806,u,v,0,0,-.611,.00151+.00278*v)
  }
}

function nursery(g,b){
  const c=g.c,{teal,ink,iron}=g.palette
  const {x,dir:s,a,b:end,sill:k}=b
  const y=(a+end)*.5
  g.api.box(min(k,k-.172*s),a+2.92,deck,max(k,k-.172*s),end-2.92,deck+1.237,22,.272)
  g.block(k-.086*s,y,deck+1.259,.214,end-a-5.826,.052,teal,540)
  if(c.ceiling){
    const h=c.ceiling
    for(const i of both){
      const X=x+i*1.052
      g.api.box(X-.073,h.y,deck,X+.073,h.Y,H,22,.186)
      g.block(X,h.y-.015,deck+.579,.166,.054,1.17,teal,540)
    }
    g.api.box(h.x,h.y,h.z+deck,h.X,h.Y,H,22,.167)
    const f=g.frame(x,h.y-.011,0,0)
    f.block(0,0,deck+h.z+.114,1.974,.049,.218,ink,543)
    f.label('Please use the footbath',0,-.027,deck+h.z+.113,.076,cream,1.674)
  }
  tap(g,c.tap)
  trainLane(g,b)
}

export function bathFittings(g){
  const c=g.c,{key:q}=c
  tag(g.frame(q.x,q.y,q.z,-PI*q.nx/2),q.number,true)
  for(const b of c.bands){
    if(b.type==='change'){
      changingBays(g,b)
      rinseRoom(g,b)
    }
    if(b.type==='nursery')nursery(g,b)
  }
}
