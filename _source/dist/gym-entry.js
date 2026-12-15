// The members' entrance belongs to the later addition. It reaches the gym
// either at half court, through a registration room, or through the narrow
// return outside a basket. Dimensions in this survey are signed in X until
// the last assignment. The building, eyeline and collision plan share them.
const {abs,min,max,ceil,floor,hypot}=Math
const sides=[-1,1]

export function membersEntrance(p,entry,sign,r){
  const end=r(202)<.43+.257*p.complexity
  const E=sign*entry,X=x=>x*sign
  const door=end?18.342+.734*r(213):1.342*(r(213)-.5)
  const F=end?20.493+.21*r(214):door
  const l=end?E-2.215-.842*r(211):min(E-2.37,-7.481-3.54*r(211))
  const R=end?2*F-18.54:7.476+3.173*r(212)
  const hall={entry,mouth:X(F),a:.2,b:end?11.24:15.8,l:min(X(l),X(R)),r:max(X(l),X(R)),
    frontage:end?'end':'centre',door,doors:[],walls:[],cells:[],sides:[],floors:[],lights:[],
    path:[],counters:[],extras:0,steps:0,indices:[]}
  const wall=(x,y,U,Y,z=0,Z=2.76)=>hall.walls.push({x:min(X(x),X(U)),y,X:max(X(x),X(U)),Y,z,Z})
  const floorPlan=(x,y,U,Y)=>hall.floors.push({x:min(X(x),X(U)),y,X:max(X(x),X(U)),Y})
  const side=(x,a,b,d)=>{
    if(b-a>.557)hall.sides.push({x:X(x),y:.5*(a+b),w:b-a,nx:X(d),ny:0,cell:0})
  }
  const path=(x,y,k=1.228)=>{
    const [u,v]=hall.path.at(-1)||[entry,0]
    if(hypot(u-X(x),v-y)>.012)hall.path.push([X(x),y,k])
  }
  const lamps=(x,y,U,Y)=>{
    const nx=ceil((U-x)/4.3),ny=ceil((Y-y)/3.96)
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
      const u=x+(U-x)*(i+.5)/nx,v=y+(Y-y)*(j+.5)/ny
      if(hall.walls.some(a=>abs(X(u)-a.x)<1.02&&v>a.y-.526&&v<a.Y+.526))continue
      hall.lights.push([X(u),v,.617+.225*r(262+hall.lights.length)])
    }
  }
  // Score spare counter faces after fitting an uninterrupted pedestrian
  // channel. Each has a rear cupboard and a passage on at least one side.
  const counter=(x,y,nx,ny,w,d)=>{
    const W=min(w,5.91)
    if(W<1.837)return
    const a=hall.counters.length
    const type=['GALA','FINALS','KIT','MEMBERS'][(p.edition??floor(4*r(272)))%4]
    const colour=r(277+a)<p.consistency?p.edition??0:floor(4*r(281+a))
    const q={x:X(x),y,nx:X(nx),ny,w:W,d,type,colour,phase:r(292+a),index:a}
    const cx=q.x-.5*d*q.nx,cy=y-.5*d*ny,hx=.5*(nx?d:W),hy=.5*(nx?W:d)
    q.block={x:cx-hx,y:cy-hy,X:cx+hx,Y:cy+hy}
    hall.counters.push(q)
  }
  wall(l-.21,.2,l,hall.b)
  wall(R,.2,R+.21,hall.b)
  side(l,.2,hall.b,1)
  side(R,.2,hall.b,-1)
  floorPlan(l,0,R,end?hall.b:16)
  if(end){
    // Work along the old facade. Each transverse pier has a separate
    // opening. One of its two faces can carry a serving hatch instead
    // of another run of lockers. The last nine metres are the turn into
    // an entirely different pair of fire doors in the end wall.
    const back=F-9.642,d=back-E
    const n=max(1,min(3,floor(d/(4.55+2.25*r(215)))))
    const landing=8.54+.514*r(216),near=2.319+.716*r(217)
    let y=r(218)<.48?near:5.186+2.718*r(219)
    let x=E
    for(let j=0;j<n;j++){
      const U=j+1===n?back:E+d*(j+1)/n+.447*(r(224+j)-.5)
      const u=(x+U)*.5,h=.995+.536*r(232+j)
      const cuts=[{y,half:h,h:2.156+.29*r(237+j),used:true,j}]
      if(abs(landing-near)>5&&r(241+j)<.25+.46*p.complexity){
        const alt=y>5.1?near:landing
        if(abs(y-alt)>3.745){
          cuts.push({y:alt,half:1.021,h:2.353,used:false,j:-1})
          hall.extras++
        }
      }
      cuts.sort((a,b)=>a.y-b.y)
      const section=(a,b)=>{
        if(b-a<.021)return
        // A freestanding kiosk sometimes takes the place of a pier.
        // Leave the second bank of the next aisle free for its caster.
        const depth=min(1.47,(U-x)*.5-1.383)
        if(b-a>3.383&&depth>.85&&!hall.counters.length&&r(247+j)<.872){
          counter(u-.118,(a+b)*.5,-1,0,b-a-.142,depth)
          wall(u-.112,a,u+.112,b,2.38)
          return
        }
        wall(u-.112,a,u+.112,b)
        side(u-.112,a,b,-1);side(u+.112,a,b,1)
      }
      let start=.2
      for(const q of cuts){
        const a=q.y-q.half,b=q.y+q.half
        section(start,a)
        wall(u-.112,a,u+.112,b,q.h)
        hall.doors.push({...q,x:X(u),d:.112})
        start=b
      }
      section(start,hall.b)
      path(x,y);path(U,y)
      hall.cells.push({x:X(x),occupied:true})
      x=U;y=j+1===n?landing:y>5.11?near:landing
    }
    hall.steps=n
    hall.indices.push('end',n,hall.extras)
    path(back,landing)
    const at=F-5.988
    path(at,landing,.4);path(F,landing,1.681)
    hall.bell={x:X(F-3.656),y:11.144,z:2.05}
    hall.stop={x:X(at),y:landing,sign}
    // Separate service doors and a waiting bench in the long bay before
    // the corner. Keep people queuing away from the swing of the door.
    counter(F-5.872,5.736,0,1,5.827,1.973)
    const last=door+2.428+.384*r(252)
    hall.sideEnd=last
    floorPlan(18.3,11.24,R,last)
    wall(R,11.24,R+.21,last+.2)
    wall(18.54,last,R,last+.2)
    lamps(18.54,11.24,R,last)
    hall.threshold={x:X(18.54),y:door,nx:sign,ny:0}
  }else{
    // The short approach omits the observation corridor entirely. The
    // district can use one counter island, two opposing lanes, or offset
    // the gates of two rows so the route crosses the room between them.
    const dir=r(218)<.5?-1:1,far=F+dir*(3.216+1.024*r(219))
    const mode=floor(3*r(216))
    const near=mode===0?far:mode===1?F-dir*(3.148+.911*r(220)):F
    const turn=6.9+.216*r(221)
    const row=(axis,y,deep,full)=>{
      for(const [a,b] of [[l+.767,axis-1.653],[axis+1.653,R-.767]]){
        if(!full&&b-a<3.243)continue
        const w=min(b-a,3.588+2.137*r(251+hall.counters.length))
        const x=axis>b?b-w*.5:a+w*.5
        counter(x,y,0,-1,w,deep)
      }
    }
    path(E,2.116,1.068);path(near,2.116,1.068)
    if(mode){
      row(near,3.689,1.653,true)
      path(near,turn,1.233);path(far,turn,1.233)
    }
    row(far,mode?8.582:5.41,mode?1.812:2.041,!!mode)
    path(far,13.139,.238)
    path(F,13.168,1.025)
    hall.bell={x:X(F+1.303*dir),y:15.704,z:2.05}
    hall.stop={x:X(far),y:13.139,sign:-sign*dir}
    hall.threshold={x:X(F),y:15.8,nx:0,ny:-1}
    hall.steps=mode+1
    hall.indices.push('desk',mode,dir)
    hall.cells.push({x:X(near),occupied:true},{x:X(far),occupied:true})
    // Leave the short return beside the gong unglazed. Narrow solid
    // piers separate the viewing panels next to the central doorway.
    const a=max(-11.285,l+.474),b=F-1.942,count=1+floor(2.64*p.complexity*r(224))
    const pitch=(b-a+.787)/count
    hall.panes=Array.from({length:count},(_,i)=>({left:a+pitch*i,right:a+pitch*(i+1)-.787,
      bottom:1.116+.087*r(228),top:2.194+.118*r(229)}))
  }
  lamps(l,.2,R,hall.b)
  return hall
}

// With the far track already occupied, a closing wicket can use the
// incident clock. Find the first place the walker will cross its sightline.
// Set the trip point back along the route, not on the front of the desk.
export function closingTime(c,p){
  const q=c.crossing,v=q.inlet
  if(p.weirdness<=.03||!q.screens.some(s=>s.x*c.sign<0))return
  const path=[[v.entry,0],...v.path]
  let best
  for(const a of v.counters){
    if(a.phase>.244+.771*p.weirdness)continue
    let s=0
    for(let i=1;i<path.length;i++){
      const [x,y]=path[i-1],[u,w]=path[i]
      const dx=u-x,dy=w-y,d=hypot(dx,dy)
      const t=min(1,max(0,((a.x-x)*dx+(a.y-y)*dy)/(d*d)))
      const rx=x+dx*t-a.x,ry=y+dy*t-a.y
      const range=hypot(rx,ry),approach=(rx*a.nx+ry*a.ny)/range
      if(approach>.443&&range<5.722){
        const along=s+t*d,score=approach*1.35-.13*range+.34*a.phase
        if(!best||score>best.score)best={score,along,a}
      }
      s+=d
    }
  }
  if(!best)return
  const {a,along}=best
  a.shutter=a.phase<.244?'raise':'lower'
  c.background={kind:'cableBrake',x:a.x,y:a.y,z:2.101,level:1.36,span:2.65,
    trigger:max(.12,along-3.654-2.117*a.phase),sign:c.sign}
}

// Slats feed in from behind the nameplate. The aluminium edge strikes
// the sill at 1.71 seconds, in step with the brake, and rebounds twice.
export const shutterVS=`
  if(kind==992){
    float age=background.w,lag=max(0.,age-1.71);
    float coast=clamp((age-.021)/1.689,0.,1.);
    float rise=1.-pow(1.-coast,1.67)-.025*abs(sin(29.*lag))*exp(-7.2*lag);
    float draw=uv.x<0.?1.-rise:rise;
    P.z-=1.044*draw*uv.y;
    uv=vec2(abs(uv.x)-1.,(1.044*draw+.084)*(1.-uv.y));
  }
`
export const shutterFS=`
  }else if(kind==992){
    float pitch=fract((uv.y-.053)*16.42);
    float lip=1.-smoothstep(.043,.046,uv.y);
    float tooth=line(pitch-.082,.043);
    float polish=.832+.126*sin(pitch*3.14159)-.3*tooth;
    c=vec3(.927,.936,.913)*polish*(.853+.271*finish.b);
    c=mix(c,vec3(.104,.267,.262),lip);
    c*=1.-.52*smoothstep(.587,.867,dirt.r+finish.r*.33)*upkeep.z;
    vec3 n1=normalize(n+vec3(0.,0.,.164*sin(6.283185*pitch)));
    highlight(reflect(-v,n1),.16,.19);
`

function wicket(room,api,g,q,poster){
  const {x,y,nx,ny,w,d,colour,type,index,phase}=q
  const {letter,vert,quad}=api
  const {ink,honey,oak,steel,white,tint,light,wallFrame,shadow}=g
  const {b,f,t,at,normal}=wallFrame(x,y,nx,ny)
  const lamp=light(...at(0,.24,1.493),normal)
  const hues=[[.028,.187,.219],[.121,.163,.093],[.356,.081,.042],[.132,.14,.245]]
  const paint=tint(hues[colour],lamp),wood=tint(honey,lamp),trim=tint(steel,lamp)
  const dark=tint(ink,lamp),paper=tint(white,lamp),back=tint(oak,lamp)
  const plaster=tint([.604,.541,.415],lamp)
  const half=w*.5,slots=max(1,floor(w/1.49)),span=(w-.117)/slots
  const bottom=1.006,top=2.134
  // Plywood upstand and toe recess. A continuous hardwood sill is worn
  // pale just at the pass-throughs. The booth has a proper shaded back.
  b(0,-d*.5,.014,w-.133,d-.138,.143,dark,404)
  b(0,-d*.5,.119,w,d,.817,paint,404)
  b(0,-d*.5,.936,w+.025,d+.032,.07,wood,403)
  b(0,-d*.5,top,w+.045,d+.048,.298,paint,404)
  b(0,-d*.5,2.432,w+.087,d+.075,.036,trim,131)
  b(0,-d+.045,1.002,w,.087,1.134,back,403)
  b(0,-d+.095,1.005,w-.054,.019,1.116,tint(plaster,.796),404)
  b(0,.008,.846,w,.029,.026,trim,131)
  b(0,.017,.962,w+.027,.02,.018,back,403)
  b(0,.027,2.162,w-.027,.012,.008,tint(paper,.89),131)
  const title={GALA:'SWIM GALA',KIT:'KIT RETURN',FINALS:'DISTRICT FINALS',MEMBERS:'MEMBERS'}[type]
  letter(title,at(0,.026,2.294),normal,.142,white,min(w-.238,2.816),{tracking:.167})
  const rear=wallFrame(x-d*nx,y-d*ny,-nx,-ny)
  rear.b(0,.011,1.164,w-.296,.038,.872,tint([.328,.192,.098],lamp),403)
  if(room.profile.ornament>.124){
    const cards=w>2.588?3:2
    for(let i=0;i<cards;i++){
      const u=(i-(cards-1)*.5)*.698
      const p=rear.at(u,.038,1.264)
      poster(api,g,wallFrame(p[0],p[1],-nx,-ny),(index+i)%3,.479,1.248,.014)
    }
  }
  for(const s of sides){
    b(s*(half-.04),-.5*d,1.006,.08,d,1.128,back,403)
    b(s*(half-.041),.004,.126,.041,.013,.802,trim,131)
    b(s*(half-.064),-d+.06,0,.086,.084,2.744,trim,131)
    const [sx,sy]=at(s*half,-d*.5,0)
    const panel=wallFrame(sx,sy,-ny*s,nx*s),nw=min(1.088,d-.161)
    // The short ends carry a lane marker and punched ventilation panel.
    // These are usually the only faces visible in a passing side view.
    panel.b(0,.011,1.205,nw,.022,.743,tint(trim,.714),131)
    panel.f(0,.023,1.227,nw-.043,.7,paint,404)
    panel.f(0,.024,1.261,nw-.09,.019,paper,404)
    letter(String(index+1).padStart(2,'0'),panel.at(0,.025,1.617),panel.normal,.343,white,nw-.216)
    for(let i=0;i<5;i++){
      panel.f(0,.002,.327+.061*i,nw-.18,.032,tint(dark,.681),404)
      panel.b(0,.013,.349+.061*i,nw-.18,.031,.013,trim,131)
    }
    const p=at(s*(half-.041),-.079,.004)
    shadow(p[0],p[1],.722,.618)
  }
  const lampOn=phase<.66&&room.profile.density>.114
  if(lampOn)b(0,-.331,2.082,w-.284,.089,.036,[1.382,1.198,.927],135)
  // Matching key hooks and claim numbers on the inside. Some bays are
  // locked, while their neighbours still have forms out for collection.
  for(let i=0;i<slots;i++){
    const u=(i+.5-.5*slots)*span,number=1+i+index*4
    b(u,.005,.215,span-.049,.018,.517,tint(paint,.767),404)
    f(u,.016,.248,span-.116,.451,tint(paint,1.173),404)
    b(u,-d+.118,1.74,span-.145,.031,.081,paint,404)
    for(let j=0;j<4;j++){
      const a=u+(j-1.5)*.191
      b(a,-d+.149,1.743,.018,.064,.021,trim,131)
      if((j+number)%5/5>room.profile.density)continue
      b(a,-d+.178,1.645,.021,.024,.098,trim,131)
      b(a,-d+.184,1.558,.062,.015,.106,j%2?wood:paint,404)
    }
    const label='0'+number
    const cap=u-.5*span+.184
    b(cap,-.052,1.873,.217,.022,.169,paint,404)
    letter(label.slice(-2),at(cap,-.039,1.959),normal,.102,white,.16)
    const free=span-.084
    for(const s of sides)b(u+s*free*.5,-.137,1.006,.028,.093,1.131,trim,131)
    if(q.shutter&&i===floor(slots*.5)){
      const mode=q.shutter==='raise'?-1:1
      for(const row of [0,1])for(const s of sides){
        const p=at(u+.5*free*s,-.119,top-.084*row)
        const id=vert(p,normal,992,mode*(1.5+s*.5),row,paper)
        if(row&&s>0)quad(id-3,id-2,id-1,id)
      }
    }else if((i+phase*2+index)%3>1.47){
      const h=phase>.273?1.127:.381
      b(u,-.142,top-h,free,.048,h,plaster,404)
      for(let j=0;j<h-.041;j+=.083)f(u,-.117,top-h+j+.012,free,.009,tint(trim,.819),131)
      b(u,-.124,top-h,.013+free,.071,.036,trim,131)
    }else{
      const k=1+floor(3*room.profile.clutter)
      for(let j=0;j<k;j++){
        b(u-.112+j*.021,-.45,1.006+j*.012,.328,.241,.011,j%2?paint:paper,403)
      }
      const m=.258+u
      t([m,-.359,1.006],[m,-.359,1.024],.071,dark,404,10)
      t([m,-.359,1.024],[m,-.359,1.226],.011,trim,131,7)
      for(let j=0;j<5;j++)b(m,-.359,1.026+.004*j,.086,.147,.004,j%2?wood:paper,404)
    }
  }
}

export function buildMembersHall(room,api,g,v,poster){
  const {face,quad,vert}=api
  const up=[0,0,1],down=[0,0,-1]
  const {block,wallFrame,tint,steel,light}=g
  const s=room.custom.sign
  for(const {x,y,X,Y} of v.floors){
    const w=X-x,d=Y-y,rows=ceil(d/.331),cols=ceil(w/.331)
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const p=[x+w*i/cols,y+d*j/rows,0]
      const long=w>d
      const id=vert(p,up,67,long?d*(j/rows-.5):w*(i/cols-.5),long?-d*.5:w*.5,light(...p,up,true))
      if(i&&j)quad(id-cols-2,id-cols-1,id-1,id)
    }
    face([x,y,2.76],[w,0,0],[0,d,0],down,415,.528)
  }
  const center=v.frontage==='centre'
  if(!center){
    const fr=wallFrame(v.mouth,v.sideEnd,0,-1)
    g.doors(fr,false,g.doorPaint)
    const f=wallFrame(s>0?v.r:v.l,15.137,-s,0)
    if(room.profile.density>.113)poster(api,g,f,1,.778,.904,.034,true)
    for(const a of [v.mouth-.619,v.mouth+.619]){
      block(a,16.506,2.741,.024,10.478,.016,tint(steel,.63),404)
    }
    const arrow=wallFrame(v.mouth,16.246,0,-1)
    arrow.b(0,0,2.238,1.813,.083,.32,tint(g.teal,1.18),404)
    for(const u of [-.732,.732])arrow.b(u,0,2.552,.023,.023,.208,steel,131)
    api.letter(s>0?'<  GYMNASIUM':'GYMNASIUM  >',arrow.at(0,.043,2.397),arrow.normal,.154,g.white,1.658)
  }
  for(const q of v.counters)wicket(room,api,g,q,poster)
}
