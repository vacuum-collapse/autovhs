import {basket} from './drum.js'
import {washPrint} from './wash-print.js'
import {fascia} from './wash-controls.js'
// Service-floor washer extractor. Front at local y=0, drum on a horizontal
// shaft. Fixed door and hose connections surround the open rotating basket.
export function washer(api,x,y,number,model){
  const {face,box,tube,light,rounded,vert,quad}=api
  const pt=([a,b,c])=>[x+a,y+b,c],front=[0,-1,0],up=[0,0,1]
  const black=[.022,.025,.024],seal=[.063,.059,.054],enamel=[.254,.39,.363]
  const nickel=[.83,.865,.868],active=number===17
  // Keep the bank weights so the front goes dark with its actual fitting.
  function tint(l,c){
    const rgb=l.map((v,i)=>c[i]*v)
    rgb.banks=l.banks
    return rgb
  }
  const main=light(x,y-.18,1.37,front)
  const slab=(a,b,z,w,d,h,c,m=20)=>box(x+a-w*.5,y+b,z,x+a+w*.5,y+b+d,z+h,m,4,tint(main,c))
  const trim=(a,b,z,w,h,c,m=20)=>face(pt([a-w*.5,b,z]),[w,0,0],[0,0,h],front,m,4,tint(main,c))
  function shell(a,b,z,w,d,h,r,c,m){
    rounded([a,b+d*.5,z+h*.5],[w*.5,d*.5,h*.5],r,pt,n=>n,m,
      (n,p)=>tint(light(...pt(p),n),c))
  }
  face(pt([-1.26,-.59,.003]),[2.52,0,0],[0,2.1,0],up,15,4,black)
  slab(0,.028,0,1.345,1.09,.121,black)

  function label(key,a,b,z,w,h,m){
    washPrint(api,key,pt([a-.5*w,b,z]),w,h,front,main,m)
  }
  function display(a,b,z,w,h){
    const v=(u,t)=>vert(pt([a-.5*w+u*w,b,z+t*h]),front,863,u,t,main)
    quad(v(0,0),v(1,0),v(0,1),v(1,1))
  }
  const drum=.823
  slab(0,.851,.101,1.416,.294,1.574,enamel,40)
  slab(0,.018,.101,1.416,.843,.191,enamel,40)
  slab(0,.018,1.274,1.416,.843,.402,enamel,40)
  for(const s of [-1,1])slab(s*.55,.018,.288,.316,.84,.99,enamel,40)
  shell(0,-.013,1.661,1.433,1.16,.057,.015,nickel,107)
  // The presswork has a real opening. Sample each rectangular corner
  // exactly, continuing the same brushed grain across the flat areas.
  for(let i=0;i<4;i++){
    const corner=j=>[(j===0||j===3)?.68:-.68,j<=1?.51:-.51]
    const [u,v]=corner(i),[U,V]=corner((i+1)%4)
    for(let j=0;j<=16;j++){
      const a=u+(U-u)*j/16,b=v+(V-v)*j/16,r=.349/Math.hypot(a,b)
      for(const w of [r,1]){
        const id=vert(pt([w*a,0,drum+w*b]),front,107,.5+w*a/1.36,.5+w*b/1.02,tint(main,nickel))
        if(j&&w===1)quad(id-3,id-2,id-1,id)
      }
    }
  }
  slab(0,.001,.149,1.36,.025,.165,nickel,107)
  for(const s of [-1,1]){
    slab(s*.682,.001,.154,.008,.024,1.177,seal)
    slab(s*.689,.002,.147,.009,.021,1.19,nickel,43)
  }
  // Toe access, drain vents, quarter turn fasteners.
  slab(0,-.01,.161,1.319,.016,.155,seal)
  slab(0,-.017,.169,1.302,.01,.14,nickel,107)
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      trim(s*.383,-.019,.19+.021*i,.367,.011,black)
      trim(s*.383,-.02,.198+.021*i,.367,.003,nickel,43)
    }
  }
  // Separate normals at each crease of the rolled lip. A dished door
  // gets the same animated occlusion and light banks as the metal rim.
  function spin(a,z,m,c,profile,N=64){
    const glass=m===104||m===105,add=glass?api.decal:quad
    for(let i=0;i<profile.length;i++)for(let j=0;j<=N;j++){
      const [r,b,k,h]=profile[i],t=2*Math.PI*j/N,u=Math.cos(t),v=Math.sin(t)
      const n=[u*k,h,v*k],p=pt([a+u*r,b,z+v*r])
      const irradiance=(m===43||m===865)?light(...p,n):main
      const id=vert(p,n,m,m===862?j/N:.5+u*r/.66,.5+v*r/.66,tint(irradiance,c))
      if(i&&j)add(id-N-2,id-N-1,id-1,id)
    }
  }
  basket(api,x,y,main,active,(number-17)*2.12)
  spin(0,drum,20,black,[[.497,.003,1,0],[.489,-.024,.5,-.87],[.343,-.025,0,-1]])
  spin(0,drum,865,nickel,[[.479,-.017,1,0],[.478,-.036,.947,-.32],[.463,-.047,.36,-.933],
    [.458,-.052,.998,-.06],[.456,-.09,.867,-.498],[.448,-.101,.51,-.86],
    [.427,-.109,.177,-.984],[.402,-.107,-.217,-.976],[.391,-.102,-.67,-.74],
    [.388,-.098,-.2,-.98],[.381,-.098,-.36,-.933],[.371,-.086,-.899,-.437],[.368,-.066,-1,0]])
  spin(0,drum,20,seal,[[.38,-.068,0,-1],[.357,-.09,.1,-.99],[.343,-.086,-.42,-.91],
    [.336,-.075,-.95,-.31],[.332,-.075,.25,-.97],[.327,-.079,-.47,-.883],
    [.324,-.047,-1,0],[.323,.014,-1,0],[.329,.029,-.72,.69],[.363,.045,-.1,.995]])
  spin(0,drum,active?104:105,nickel,[[.33,-.066,.51,-.859],[.318,-.079,.41,-.912],
    [.282,-.088,.18,-.984],[.177,-.098,.089,-.996],[.087,-.101,.05,-.999],[0,-.102,0,-1]])
  // Stainless hinge pin and curved over-centre latch.
  for(const z of [.652,.879]){
    slab(-.499,-.055,z,.165,.062,.105,nickel,42)
    slab(-.468,-.112,z+.011,.132,.066,.081,nickel,865)
    for(const a of [-.541,-.455])spin(a,z+.052,43,nickel,[[.013,-.113,1,0],[.011,-.119,.32,-.947],[0,-.119,0,-1]],6)
  }
  tube(pt([-.492,-.083,.637]),pt([-.492,-.083,1.001]),.029,865,tint(main,nickel))
  for(const z of [.71,.885]){
    slab(.514,-.134,z,.194,.139,.058,nickel,865)
    spin(.458,z+.029,43,nickel,[[.014,-.134,1,0],[.012,-.14,.32,-.947],[0,-.14,0,-1]],6)
    trim(.458,-.141,z+.027,.014,.003,black)
  }
  shell(.56,-.169,.651,.089,.059,.341,.021,black,20)
  for(let j=0;j<7;j++)trim(.56,-.17,.728+j*.031,.054,.003,seal)
  for(const s of [-1,1]){
    for(const z of [.23,.348,1.299]){
      const a=s*.635,b=z<.3?-.021:-.003
      spin(a,z,43,nickel,[[.012,b+.006,1,0],[.012,b,.53,-.849],[.009,b-.003,.18,-.98],[0,b-.004,0,-1]],10)
      trim(a,b-.005,z-.0015,.013,.003,black)
    }
  }
  label('washRate',-.55,-.003,.39,.189,.142)
  label('washWarn',.548,-.003,.39,.181,.136)
  label('washStamp',.54,-.003,1.106,.198,.1485)
  slab(-.55,-.007,1.12,.162,.014,.162,seal)
  label('washID'+number,-.55,-.008,1.121,.16,.16,601)
  label('washStripe',0,-.019,.205,.251,.041)
  fascia({slab,spin,shell,label,pt,main,face,trim,tint,display},model,active,number)
}
export const washerShader=`
  }else if(kind==104||kind==105){
    // Reflections and the thin film of rinse water remain fixed to the
    // dished door while the load moves freely behind them.
    vec2 p=uv*2.-1.;
    float radius=length(p);
    vec3 ray=reflect(-v,n);
    float fres=pow(1.-facing,3.);
    vec2 sheet=p*vec2(23.,17.);
    float d=hash(floor(sheet));
    vec2 bead=fract(sheet)-.5+.41*vec2(d-.5,hash(floor(sheet)+124.)-.5);
    float size=clamp(.15-fwidth(radius),.02,.15)*d;
    float rim=line(length(bead)-size,.021)*step(.78,d)*(1.-smoothstep(.043,.164,fwidth(radius)));
    float haze=tex(plaster,p*.54).g;
    float lip=smoothstep(.85,1.,radius);
    float edgeLight=exp(-abs(radius-.956)*190.);
    float wet=kind==104&&encounter<1500.?1.:.09;
    float tide=wet*(.061*line(p.y+.69,.013)+.053*line(radius-.794,.015)*smoothstep(.13,.74,-p.y));
    float pickup=wet*rim*(.37+.63*step(-.13,-p.y));
    coverage=clamp(.129+.041*haze+.168*lip+.57*fres+pickup*.59+tide,0.,.78);
    c=mix(vec3(.123,.167,.178),vec3(.02,.026,.031),lip);
    c+=vec3(.164,.184,.159)*(pickup*.83+edgeLight+tide);
    highlight(ray,.034+.061*finish.r,1.82+fres);
    float arc=abs(p.y+.49*p.x*p.x-.62-.15*v.z+.035*p.x);
    float panel=(1.-smoothstep(.034,.083,arc))*
      (1.-smoothstep(.26,.497,abs(p.x+.15+.33*v.x)));
    coverage=min(.74,coverage+.213*panel+.019*wet);
    spec+=vec3(1.11,1.22,1.03)*panel*(1.+.33*haze);
    float bands=line(arc-.057,.006)+line(arc-.031,.004);
    spec+=vec3(1.021,1.08,.917)*(.17*bands*panel+.25*edgeLight);
    spec+=vec3(.27,.29,.26)*line(arc-.197,.021)*(1.-smoothstep(.41,.97,abs(p.x+.21*v.x)));
    spec+=vec3(.018,.024,.021)*(.18+fres+smoothstep(.26,.48,ray.z));
  }else if(kind==106||kind==864){
    float onCycle=kind==106?1.-smoothstep(2.35,2.48,encounter)+smoothstep(4.27,4.35,encounter)-smoothstep(5.1,5.19,encounter):0.;
    vec2 p=(uv-.5)*25.;
    float lens=.91+.18*line(fract(p.x*7.)-.5,.17)+.14*line(fract(p.y*8.)-.5,.147);
    c=vec3(1.,.317,.025)*(.064+3.26*onCycle*facing)*lens;
    irradiance=vec3(1.);
    highlight(reflect(-v,n),.057,.51);
  }else if(kind==107){
    float grain=tex(wear,plane*vec2(.23,4.1)).g;
    float lip=1.-smoothstep(.003,.051,edge(.5-box));
    float grime=finish.r*.24+lower*.21+muck*.15;
    c=vec3(.525,.56,.54)*(.914+.35*grain-.35*lip-grime);
    c+=vec3(.143,.056,.011)*lower*finish.b;
    highlight(reflect(-v,n),.158+.067*finish.r,(.29+.17*grain));
  }else if(kind==862){
    c=vec3(.98-.41*line(fract(uv.x*33.)-.5,.19));
    highlight(reflect(-v,n),.169,.19);
  }else if(kind==863){
    vec2 q=vec2(uv.x*4.,uv.y);
    int which=int(q.x);
    int digit=which==3?7:which==1&&encounter<2.39?1:0;
    vec2 s=fract(q)-.5;
    float rows=.0;
    if(digit==0||digit==7)rows+=line(s.y-.34,.038)*line(s.x,.242);
    if(digit==0)rows+=line(s.y+.34,.038)*line(s.x,.242)+line(s.x+.267,.055)*line(s.y,.292);
    rows+=line(s.x-.267,.055)*line(s.y,.292);
    c=vec3(.008,.015,.013)+vec3(1.,.137,.029)*min(rows,1.)*(encounter<1500.?1.13:0.);
    irradiance=vec3(.81);
    highlight(reflect(-v,n),.107,.11);
  }else if(kind==865){
    vec3 r=reflect(-v,n);
    float brush=tex(wear,plane*vec2(3.13,.77)).g;
    float ground=1.-smoothstep(-.42,.09,r.z);
    float horizon=smoothstep(.13,.4,r.z);
    float glint=pow(abs(r.x),18.)+pow(max(0.,r.z),21.);
    vec3 nickel=mix(vec3(.114,.129,.113),vec3(.51,.524,.489),horizon);
    nickel=mix(nickel,vec3(.127,.196,.181),ground);
    float pipe=1.-smoothstep(.004,.045,abs(r.z-.14-.05*r.y));
    c=(nickel*(.61+.62*brush)+vec3(.34,.32,.294)*glint+.17*pipe)*(.93-.36*finish.r);
    highlight(r,.046+.092*finish.r,1.67);
    spec+=vec3(.049,.05,.043)*pow(1.-facing,3.);
`
