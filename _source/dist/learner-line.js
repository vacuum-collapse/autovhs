// In an older installation the footbath also admitted the shallow
// training lane behind the half-height partition. Walk the two sides in
// opposite directions. The visit to the tap still runs towards the hall.
const {abs,min,max,cos,sin,PI,floor}=Math
const deck=.205,surface=.042,both=[-1,1]
const ice=[.891,.878,.762],blue=[.016,.082,.182],red=[.827,.064,.021],black=[.015,.026,.031]
const steel=[.483,.527,.521],tin=[.957,.924,.887],grey=[.183,.211,.228],brass=[.529,.317,.108]

export function training(c,b,p,r){
  const traffic=c.bands.reduce((n,q)=>n+q.route.length+(q.rinse?1:0),0)
  if(traffic>=7||c.count>=13||r(647)>.161+.366*p.complexity+.397*p.weirdness)return
  const {x,dir:s}=b
  const mid=x-s*(3.52+.241*r(648))
  const outer=s*max(-10.116,s*mid-3.916-2.057*r(649))
  if(abs(mid-outer)<3.632)return
  const l=min(outer,mid)+1.143,h=max(outer,mid)-1.143
  const a=b.a+3.156+.531*r(650),end=b.b-3.143
  const d=[.4,.6,.8][floor(3*r(651))]
  const q={l,r:h,a,b:end,d,teaching:true}
  c.basins.push(q);b.baths.push(q)
  c.walkBlocks.push({x:l,y:a,X:h,Y:end})
  b.route=r(652)<.5?[x,mid,outer]:[outer,mid,x]
  const reel=p.density>.13&&end-a>3.417
  const moving=reel&&p.weirdness>.037&&!c.bands.some(q=>q.rinse?.live)&&r(653)<.224+.863*p.weirdness
  const X=(h+l)*.5
  if(reel)c.walkBlocks.push({x:X-.472,X:X+.472,y:end-.186,Y:end+.637})
  b.lane={tank:q,x:X,outer,reel,moving,direction:s}
}

export function winch(c,b,progress){
  const k=b.lane
  if(!k?.moving)return
  // The float nearest the motor is already climbing the guide rollers.
  // Place the sound near the return gear, not at the operator's shoulder.
  const y=k.tank.b
  c.background={kind:'chainSet',x:k.x,y,z:.524,level:1.524,span:3.251,
    sign:1,trigger:progress+max(.2,y-b.a-1.529-6.253)}
}

export const takeupVS=`
  if(kind==999){
    // Three rows pass over an eased incline into the service slot.
    // Once inside, each link parks out of view. There is no jump on
    // the frame immediately before or after the motor starts.
    float age=max(.0,background.w);
    float u=clamp(age/2.016,.0,1.);
    float links=(sqrt(.019881+.084*min(age,2.016))-.141)/.042;
    float travel=.164*links;
    float loading=clamp((uv.y+travel+1.316)/1.249,.0,1.);
    float tilt=atan(.412*6.*loading*(1.-loading)/1.249);
    mat2 R=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt));
    N.yz=R*N.yz;
    P.y+=min(travel,.416-uv.y);
    P.z+=.412*loading*loading*(3.-2.*loading);
    float loose=1.-loading,after=max(.0,age-2.016);
    float shift=uv.y*4.867+seconds*2.761;
    P.z+=.023*sin(shift)*loose;
    P.x+=loose*(.054*sin(.637*shift)+.081*sin(9.*age+uv.y)*sin(3.14159*u));
    P.z+=.026*sin(23.*after)*exp(-4.263*after)*loose;
    kind=44;
  }
`
export const takeupWater=`
    if(background.w>=0.&&background.z==1.){
      vec2 p=q-background.xy;
      if(p.y<.0&&p.y>-4.7&&abs(p.x)<1.427){
        float r=length(p+vec2(.0,1.224));
        float a=background.w-.8*r;
        float rip=sin(21.*a)*smoothstep(.0,.37,a)*(1.-smoothstep(2.17,3.14,a));
        ripple+=1.36*rip*p/(length(p)+.02)*exp(-1.83*r);
        wake+=.57*rip*exp(-1.36*r);
      }
    }
`

function laneRope(g,k){
  const n=10,q=k.tank
  const count=floor((q.b-q.a-.324)/.164),step=.164
  const f=g.frame(k.x,q.b,surface+.027,0)
  const lift=y=>{
    const v=min(1,max(0,(y+1.316)/1.249))
    return .412*v*v*(3-2*v)
  }
  function section(y,Y,r,R,color){
    for(let i=0;i<=n;i++){
      const a=i*PI*2/n,u=sin(a),v=cos(a),N=[u,0,v]
      for(const s of both){
        const d=s<0?y:Y,h=s<0?r:R
        const z=k.moving?0:lift(d)
        const id=f.vertex([u*h,d,v*h+z],N,k.moving?999:44,i/n,d,color)
        if(i&&s>0)f.api.quad(id-3,id-2,id-1,id)
      }
    }
  }
  for(let i=0;i<count;i++){
    const y=-(count-i)*step+.042
    const hue=i<4||i>=count-4?red:i%6<3?blue:ice
    section(y,y+.026,.016,.063,hue)
    section(y+.026,y+step-.041,.063,.063,hue)
    section(y+step-.041,y+step-.017,.063,.012,hue)
    section(y+step-.017,y+step,.012,.012,tin)
  }
}

export function trainLane(g,b){
  const k=b.lane
  if(!k||!k.reel)return
  const {ink,teal}=g.palette
  const {tank:q}=k
  const f=g.frame(k.x,q.b,deck,0)
  // The small return motor is built around the slot. Spent lengths
  // disappear through two rolls behind a pressed enamel safety cover.
  f.spot(0,.248,.001,1.239,.751)
  f.block(0,.314,.029,.822,.531,.058,black,543)
  f.block(0,.31,.104,.766,.63,.099,ink,543)
  f.block(0,.31,.576,.787,.633,.331,teal,543)
  f.block(0,.591,.316,.713,.067,.441,ink,543)
  for(const s of both){
    f.block(.291*s,.291,.252,.158,.647,.342,ink,543)
    f.block(.382*s,.302,.526,.039,.672,.471,steel,794)
    f.rod([-.216,.015,.284+.118*s],[.216,.015,.284+.118*s],.037,tin,43,9)
    f.rod([s*.146,-.071,.258],[s*.146,.096,.264],.011,tin,43,8)
    f.disc(s*.291,-.042,.293,.025,brass,43,9)
    for(let j=0;j<4;j++)f.card(s*.278,-.009,.524+.032*j,.121,.011,black)
  }
  f.card(0,-.011,.568,.391,.198,ice,543)
  f.label('RETURN',0,-.012,.588,.084,blue,.347)
  f.label('KEEP CLEAR',0,-.012,.521,.034,red,.271)
  f.block(0,.303,.739,.783,.658,.014,steel,43)
  f.rod([.184,.252,.748],[.184,.252,.773],.046,black,43,10)
  f.rod([.184,.252,.766],[.184,.252,.787],.028,red,543,10)
  for(let i=0;i<5;i++)f.rect(-.166,.218+.048*i,.748,.267,.019,black,543)
  laneRope(g,k)
}
