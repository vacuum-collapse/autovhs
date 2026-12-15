// Some changing courts were extended at right angles to the cubicles.
// This chamber has a door at either end of a shared shower run. It can
// precede the cubicles or come after them, facing the other way.
const {abs,min,max,sin,cos,floor,PI}=Math
const H=2.76,deck=.205,both=[-1,1]
const ice=[.891,.878,.762],blue=[.016,.082,.182],red=[.661,.083,.043]
const steel=[.483,.527,.521],tin=[.957,.924,.887],grey=[.183,.211,.228],black=[.015,.026,.031]
const brass=[.633,.482,.149],mint=[.457,.682,.589]

export function washHouse(c,b,ctx,r){
  const {profile:p,wall}=ctx
  const {front,extra}=b
  const y=front?b.a+1.529+.5*extra:b.b-1.529-.5*extra
  const x=(r(607)-.5)*1.336
  const count=4+floor(3.43*r(608))
  const width=10.926+r(609)*1.832
  const l=x-width*.5,h=x+width*.5
  const sign=r(610)<.5?-1:1,ny=r(611)<.5?-1:1
  const gaps=[l-1.78,h+1.78]
  if(sign<0)gaps.reverse()
  const rinse=b.rinse={x,y,front,enter:gaps[0],leave:gaps[1],sign,rows:[]}
  const run=p.weirdness>.038&&r(614)<.316+.754*p.weirdness
  const height=r(615)<.831?H:2.266
  for(const s of [-ny,ny]){
    // One bank sometimes stops short, making a deep open sidelight
    // towards the previous row of lockers.
    const inset=s===ny?r(616)*3.948:0
    const u=l+(sign<0?inset:0),v=h-(sign>0?inset:0)
    const k=2.267+r(617+s)*.271
    const a=y+s*k,d=a+s*.157
    wall(u,a,v,d,deck,height)
    c.walkBlocks.push({x:u,X:v,y:min(a-s*1.116,d),Y:max(a-s*1.116,d)})
    const wet=s!==ny||r(620)<.347
    const n=wet?count:3
    const flow=run&&s!==ny?1+floor((n-2)*(.51+.441*r(622))):-1
    const row={x:(u+v)*.5,y:a,w:v-u,height,ny:-s,n,wet,flow,
      flip:wet&&p.weirdness>.238&&r(625+s)<.47*p.weirdness+.236*p.decoherence,
      curtains:wet&&r(629+s)<.918*p.density}
    rinse.rows.push(row)
    if(flow>=0){
      const X=sign>0?u+(v-u)*(flow+.5)/n:v-(v-u)*(flow+.5)/n
      rinse.live={kind:'pipeKnock',x:X,y:a+.603*ny,z:2.168,level:1.482,span:3.328,sign:ny}
    }
  }
  for(const s of both){
    const U=x+s*width*.295
    c.practicals.push([U,y,2.567,c.night?.46:.879,.979,1.128,1.071,.99,.132])
  }
}

export function throughRinse(c,b,move,progress){
  const k=b.rinse
  move(k.enter,k.y,1.141)
  if(k.live)c.background={...k.live,trigger:max(.103,progress()+abs(k.live.x-k.enter)-4.673)}
  move(k.leave,k.y,1.141)
}

// A valve in the return line hammers three times. The head spits once,
// then the water runs briefly and dwindles. Emission, ballistic fall and
// the small crown at the drain all use the same local pipe clock.
export const sprayVS=`
  if(kind==997||kind==998){
    float age=background.w,seed=uv.x;
    float t=.658*fract(age/.658+seed);
    bool bounce=kind==998;
    if(bounce)t+=.613;
    float born=age-t;
    float pressure=max(smoothstep(.04,.19,born)*(1.-smoothstep(.425,.577,born)),
      smoothstep(.615,.772,born)*(1.-smoothstep(1.768,1.951,born)));
    float a=seed*746.658;
    float opening=.073+.191*abs(sin(seed*94.71));
    vec2 spread=vec2(cos(a),.68*sin(a))*opening+vec2(.0,.451*background.z);
    if(pressure<.063||t>.831||!bounce&&t>.613){
      P.xy=background.xy;P.z=2.168;
    }else{
      float w=bounce?.613:min(.613,t+.038*pressure*uv.y);
      P.xy+=spread*w+.007*sin(a+vec2(8.7,21.3)*w);
      P.z-=.191*w+4.905*w*w;
      if(bounce){
        float lag=t-.613;
        P.xy+=lag*.472*vec2(cos(a),sin(a));
        P.z+=lag*(1.056-4.9*lag);
      }
    }
  }
`
export const sprayFS=`
  if(kind==997||kind==998){
    float shine=pow(1.-facing,2.);
    c=vec3(.454,.792,.852)+vec3(.913)*shine;
    highlight(reflect(-v,n),.047,.461);
  }
`

function spray(f){
  for(let i=0;i<167;i++){
    const seed=i/167,a=seed*746.658
    const x=.047*cos(a),y=-.603+.037*sin(a),r=.0027+.0047*abs(sin(i*1.351))
    const z=2.168-deck
    const N=[sin(a),-.721,cos(a)]
    for(const kind of [997,998]){
      for(const row of [0,1])for(const s of both){
        const id=f.vertex([x+s*r,y+s*(r*.69),z+(kind===998?row*r*1.724:0)],N,kind,seed,row,ice)
        if(row&&s>0)f.api.quad(id-3,id-2,id-1,id)
      }
    }
  }
}

function curtain(f,w,i){
  const col=i%2?mint:ice
  const width=min(.871,w*.383),front=-1.047
  const n=25
  const edge=-w*.5+.116
  f.rod([-w*.5,front,1.921],[w*.5,front,1.921],.014,steel,43,7)
  const point=(k,z)=>[edge+width*k/n,front+.055*sin(k*1.643)+.019*sin(z*3+i),z]
  for(let k=0;k<n;k++){
    const u=k/n
    const N=[-.935*cos((k+.5)*1.643),-.691,0]
    const normal=N.map(v=>v/Math.hypot(...N))
    for(const [a,b,c] of [[.217,.271,blue],[.271,.299,ice],[.299,.332,blue],[.332,1.873,col]])
      f.surface(point(k,a),point(k+1,a),point(k,b),point(k+1,b),normal,543,c,1.554)
    if(k%5===0)f.rod([edge+width*u,front,1.947],point(k,1.854),.009,tin,43,5)
  }
}

function shower(f,w,active,turned,capped){
  const {teal,ink}=f.palette
  const T=turned?-1:1
  const lineZ=z=>turned?2.36-z:z
  const stem=lineZ(.997),top=lineZ(2.093)
  f.card(0,-.013,1.131,.295,1.991,ink,540)
  f.card(0,-.018,1.131,.246,1.931,ice,540)
  f.rod([0,-.092,stem],[0,-.092,top],.018,tin,43,9)
  f.rod([0,-.092,top],[0,-.603,top],.022,tin,43,9)
  f.rod([0,-.603,top+.018*T],[0,-.603,top-.097*T],.026,tin,43,9)
  f.rod([0,-.603,top-.074*T],[0,-.603,top-.114*T],.083,steel,794,13)
  f.rod([0,-.603,top-.114*T],[0,-.603,top-.13*T],.072,black,543,13)
  for(const z of [lineZ(1.242),lineZ(1.913)])f.rod([0,-.01,z],[0,-.119,z],.031,steel,43,7)
  f.block(0,-.096,stem,.334,.14,.123,steel,794)
  for(const s of both){
    f.rod([s*.119,-.134,stem],[s*.119,-.264,stem],.043,tin,43,8)
    f.disc(s*.119,-.265,stem,.03,s===T?blue:red,543,9)
  }
  if(active)spray(f)
  if(capped)return
  f.block(.314,-.086,1.117,.197,.16,.297,ice,543)
  f.card(.314,-.168,1.106,.151,.172,teal,543)
  f.card(.314,-.169,1.106,.026,.101,ice)
  f.block(.314,-.143,.956,.062,.044,.032,grey,43)
}

function drying(f,w,index){
  const {oak,teal}=f.palette
  f.panel(0,-.009,1.313,w-.236,.524,oak,544,.53)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.178*w
    f.rod([x,-.013,1.421],[x,-.124,1.461],.016,tin,43,7)
    f.rod([x,-.124,1.438],[x,-.124,1.493],.014,brass,43,7)
    f.disc(x,-.018,1.424,.041,brass,43,7)
  }
  for(const s of both){
    const u=w*s*.357
    f.block(u,-.314,.191,.059,.322,.38,steel,43)
    f.block(u,-.312,.051,.081,.414,.075,teal,543)
    if(index)f.rod([u,-.069,.328],[u,-.513,.328],.027,steel,43,7)
  }
  for(let i=0;i<4;i++)f.block(0,-.196-.106*i,.414,w-.229,.099,.063,oak,544)
  f.spot(0,-.369,.003,w-.204,.643)
}

export function rinseRoom(g,b){
  const k=b.rinse
  if(!k)return
  const {ink,teal}=g.palette
  for(const row of k.rows){
    const {x,y,w,height,ny,n,wet,flip,curtains}=row
    const front=g.frame(x,y,deck,ny===1?PI:0)
    const rear=g.frame(x,y-.157*ny,deck,ny===1?0:PI)
    g.api.box(x-w*.5,min(y,y-.157*ny),deck,x+w*.5,max(y,y-.157*ny),height,22,.428)
    for(const [j,f] of [front,rear].entries()){
      f.panel(0,-.004,.112,w,.222,ink,540,.459)
      f.panel(0,-.005,1.704,w,.144,teal,540,.458)
      f.panel(0,-.005,1.606,w,.028,ink,540,.71)
      for(const d of both)f.block(d*(w*.5-.041),.072,(height-deck)*.5,.087,.182,height-deck,ink,543)
      if(!j)continue
      const title=wet?'Please shower before bathing':'Leave coats here'
      const signs=w>10?3:2
      for(let i=0;i<signs;i++){
        const u=(i+.5-.5*signs)*w/signs
        f.block(u,-.024,1.418,1.911,.041,.273,teal,543)
        f.label(title,u,-.046,1.426,.083,ice,1.744)
        f.card(u,-.047,1.317,1.834,.013,ice)
      }
    }
    const step=w/n
    if(wet){
      front.slab(0,-.821,.007,w,.428,teal,540,.426)
      front.slab(0,-.877,.0087,w,.288,black,543,.461)
      const bars=Math.ceil(w/.081)
      for(let i=0;i<bars;i++)front.rect((i+.5-.5*bars)*w/bars,-.877,.011,.036,.246,tin,43)
      for(let i=0;i<=n;i++){
        const d=(i-.5*n)*step,h=1.338+.475*((i%3)*.5)
        front.block(d,-.479,h*.5,.087,.931,h,ice,540)
        front.block(d,-.476,h+.017,.111,.966,.04,ink,543)
        front.block(d,-.982,.985,.068,.071,1.957,teal,543)
        front.block(d,-.982,.058,.103,.119,.118,steel,43)
      }
    }
    for(let i=0;i<n;i++){
      const u=(i+.5-.5*n)*step,f=front.rel(u,0,0)
      const active=!!k.live&&abs(f.X-k.live.x)<.001&&ny===k.live.sign
      if(wet){
        shower(f,step,active,!active&&flip&&i%2===1,g.profile.density<.268)
        if(!active&&curtains&&(i===1||i===n-1))curtain(f,step,i)
      }else drying(f,step,i)
    }
  }
  for(const d of both){
    const f=g.frame(k.x+d*k.rows[0].w*.295,k.y,2.674,0)
    f.block(0,0,0,1.946,.223,.126,grey,543)
    f.slab(0,0,-.064,1.848,.197,ice,21,2.5,null,[0,0,-1],
      g.c.night?[1.21,1.321,1.224]:[1.863,2.146,1.922])
  }
}
