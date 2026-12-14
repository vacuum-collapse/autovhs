// All identical parts in a row of furniture share one integer index
// stream. The camera, reflection and viewfinder can ask for different
// detail levels without changing any of the settled poses.
const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 pigment;
layout(location=3) in vec3 model;
layout(location=4) in vec4 axisX;
layout(location=5) in vec4 axisY;
layout(location=6) in vec4 axisZ;
layout(location=7) in vec4 dye;
layout(location=8) in vec4 light;
layout(location=9) in vec4 loadA;
layout(location=10) in vec4 loadB;
layout(location=11) in vec4 firstLight;
layout(location=12) in vec4 secondLight;
layout(location=13) in vec4 fraction;
layout(location=14) in vec4 programme;
flat out vec4 listing;
uniform vec4 power;
uniform float localLights;
flat out vec4 firstPanel,secondPanel;
// Circuit and energy share the fourth component of each fixed lamp.
vec4 panel(vec4 source,float sectionY){
  if(source.w<3.99)return vec4(0.);
  float code=floor(source.w*.25);
  return vec4(source.x,source.y+sectionY,source.z,(source.w-4.*code)*power[int(code)-1]);
}
flat out vec4 supportA,supportB;
uniform vec3 eye,rt,up,forward;
uniform vec2 lens,jitter;
uniform float offset,reflected,encounter;
out vec3 local,P,N,F,ink,flux;
flat out int kind;
flat out vec2 label;
void main(){
  mat3 basis=mat3(axisX.xyz,axisY.xyz,axisZ.xyz);
  vec3 o=vec3(axisX.w,axisY.w+offset,axisZ.w);
  local=point;F=normal;N=basis*normal;
  vec3 pos=point;
  if(dye.w<0.){
    float time=max(encounter-2.15,0.);
    float give=smoothstep(.0,.28,time)-.34*smoothstep(.31,.43,time);
    pos.x+=give*.042;
    pos.z+=.006*sin(3.141593*smoothstep(.15,.295,time));
  }
  P=basis*pos+o;
  kind=int(model.x+.1);
  ink=pigment*mix(vec3(1.),dye.rgb,model.y);
  flux=light.rgb*model.z*light.w;
  label=vec2(abs(dye.w),light.w);
  supportA=loadA;supportB=loadB;
  listing=localLights>.5?programme:vec4(0.);
  if(localLights>.5){
    flux*=max(.033,1.-dot(fraction,1.-power));
    firstPanel=panel(firstLight,offset);secondPanel=panel(secondLight,offset);
  }else{
    firstPanel=vec4(0.);secondPanel=vec4(0.);
  }
  vec3 ray=P-eye;
  if(reflected>=0.)ray.z=reflected-P.z-eye.z;
  float z=dot(ray,forward);
  gl_Position=vec4(dot(ray,rt)*lens.x,dot(ray,up)*lens.y,z*1.00004-.080002,z);
  gl_Position.xy+=z*jitter;
}`

const fragment=`#version 300 es
precision highp float;
in vec3 local,P,N,F,ink,flux;
flat in int kind;
flat in vec2 label;
flat in vec4 supportA,supportB;
flat in vec4 firstPanel,secondPanel;
flat in vec4 listing;
uniform sampler2D allotment,signal;
uniform float walk,clock;
uniform vec4 phosphor;
uniform float localLights;
uniform vec3 eye,grid;
uniform vec4 upkeep;
uniform vec2 gain;
uniform sampler2D printed;
uniform float reflected,longWalk;
out vec4 outColor;
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float cloud(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);
}
float stripe(float v,float size){
  float width=fwidth(v)+.0001;
  float w=abs(fract(v)-.5);
  return mix(1.-smoothstep(size-width*.5,size+width*.5,w),2.*size,smoothstep(.32,.89,width));
}
// Approximate the finite rectangle seen in curved chrome and the
// dark glass of a tube. The spread grows in metres with viewing range
// and roughness. A warm diffuse fill remains outside the reflection.
vec3 tubeResponse(vec4 lamp,vec3 p,vec3 n,vec3 r,float rough){
  vec3 d=lamp.xyz-p;
  float dd=dot(d,d)+.04;
  vec3 l=d*inversesqrt(dd);
  float w=lamp.w*l.z/(dd+.43);
  float t=clamp(d.z/max(.017,r.z),.0,12.);
  vec2 hit=abs(d.xy-r.xy*t);
  float blur=.069+min(2.4,t*(.023+1.491*rough*rough));
  vec2 edge=1.-smoothstep(vec2(.544,.258)-blur,vec2(.544,.258)+blur,hit);
  float strip=.704+.296*cos(38.1*hit.y)*(1.-smoothstep(.064,.221,blur));
  float panel=smoothstep(.04,.31,r.z)*edge.x*edge.y*strip;
  float corr=lamp.w*panel/(1.+8.89*blur*blur);
  return vec3(max(.0,dot(n,l))*w,w,corr);
}
// The glass follows the CRT moulding in model space through all
// view angles. Safe area and phosphor persist across changes of detail.
vec3 raster(float pixel,float fine){
  bool lesson=listing.x>2.5;
  vec2 panel=lesson?(local.xz-vec2(-.027,.247))/vec2(.382,-.286):
                     (local.xz-vec2(-.045,.343))/vec2(.271,-.204);
  vec2 q=panel*(.992+.079*dot(panel,panel))+.5;
  float border=length(pow(abs(panel*2.),vec2(6.)));
  float mask=1.-smoothstep(.825,1.097,border);
  bool timed=listing.y>0.;
  float day=timed?walk-listing.y:-99.;
  float beam=1.;
  vec2 index=vec2(0.);
  if(lesson)index=vec2(1.);
  else if(listing.x>1.5)index.y=1.;
  else{
    float gate=timed?smoothstep(-.075,.009,day-.061*q.y):0.;
    index.x=step(.51,gate);
    // Let the amber terminal acquire the new page from the top down.
    beam*=1.-.176*sin(gate*3.141592);
    if(timed)beam*=smoothstep(-2.324,-2.163,day);
  }
  float hold=timed&&lesson?smoothstep(.153,.254,day)-smoothstep(4.,4.18,day):0.;
  float unlock=lesson&&timed?smoothstep(-.029,.018,day)-smoothstep(.147,.292,day)+
                     smoothstep(4.,4.082,day)-smoothstep(4.126,4.244,day):0.;
  float grain=hash(floor(q*vec2(300.,240.))+floor(clock*26.73));
  float flutter=hash(vec2(floor(q.y*210.),floor(clock*21.74)));
  q.x+=unlock*(flutter-.5)*.167;
  vec2 pos=.5*(index+clamp(q,vec2(.006),vec2(.994)));
  vec3 video=textureLod(allotment,pos,clamp(log2(max(pixel,1.)),0.,6.)).rgb;
  if(lesson){
    vec2 scan=vec2(q.x,1.-q.y);
    vec3 reel=textureLod(signal,clamp(scan,vec2(.0),vec2(1.)),.0).rgb;
    float grey=dot(reel,vec3(.29,.588,.122));
    reel=mix(vec3(grey),reel,.61)*vec3(.898,1.,1.129);
    video=mix(video,reel,hold);
    video=mix(video,vec3(.112+.53*grain+.21*flutter),.86*unlock);
    video*=1.-smoothstep(4.126,4.25,day);
    video+=.018*(grain-.5);
  }
  float scan=sin(6.283185*q.y*(lesson?221.:285.));
  beam*=1.-.132*scan*fine+.013*sin(23.5*q.y+9.13*clock+listing.z*6.28);
  return max(vec3(0.),pow(max(video,vec3(.0)),vec3(2.12))*beam*listing.w*mask);
}

float contactShadow(vec4 area){
  vec3 d=local-area.xyz;
  float fall=dot(d,d)/(area.w*area.w+.00001);
  return area.w<.001?.0:1.-smoothstep(.0,1.63,fall);
}
// Station contacts ride in the same eight floats as loose stock.
// Rotate into each item's footprint. Shadow penumbra grows with height.
vec2 seatLocal(vec2 p,float s){
  float c=sqrt(max(0.,1.-s*s));
  return mat2(c,-s,s,c)*p;
}
float seatContact(vec2 p,vec2 span,float spread){
  float d=length(max(abs(p)-span+.009,vec2(0.)))-.009;
  return 1.-.7*smoothstep(-.008,.34*spread,d)-.3*smoothstep(-.005,spread,d);
}
float stationContact(){
  vec4 a=supportA,b=supportB;
  vec2 p=local.xy;
  if(a.w< -5.5){
    float plinth=1.-smoothstep(.187,.245,length(p));
    return .69*plinth+.31*seatContact(seatLocal(p,a.x),vec2(.243,.185),.132);
  }
  if(a.w< -4.5){
    p-=vec2(p.x<0.?-.343:.343,.028);
    float t=seatContact(p-vec2(-.139,.157),vec2(.144,.091),.066);
    float r=seatContact(p-vec2(.15,-.125),vec2(.135,.084),.021);
    return max(max(t,r),1.-smoothstep(.037,.063,length(p-vec2(.138,.094))));
  }
  float k=0.;
  if(a.w< -3.5){
    vec2 h=seatLocal(p-vec2(p.x<0.?-.427:.427,.057),p.x<0.?a.x:a.y);
    k=seatContact(h-vec2(0.,.037),vec2(.13,.129),.047);
  }else{
    if(a.w> -1.5){
      vec2 m=seatLocal(p-vec2(.074,.003),a.x);
      k=seatContact(m-vec2(-.045,.128),vec2(.206,.212),.13);
      k=max(k,seatContact(m-vec2(-.048,-.24),vec2(.234,.096),.038));
      k=max(k,seatContact(m-vec2(.232,-.237),vec2(.034,.056),.027));
      if(m.x>.152&&m.x<.248&&m.y>-.11&&m.y<.308){
        vec2 cable=vec2(.176,.231)+clamp((m.y+vec2(.081,.053))*vec2(5.025,15.152),0.,1.)*vec2(.018,-.018);
        cable+=clamp((m.y-vec2(.118,.013))*vec2(6.135,5.291),0.,1.)*vec2(-.005,.005);
        cable.y-=.009*smoothstep(.202,.306,m.y);
        vec2 delta=abs(m.x-cable);
        float w=smoothstep(-.089,-.046,m.y)*(1.-smoothstep(.274,.308,m.y));
        k=max(k,.45*w*(1.-smoothstep(.0,.009,min(delta.x,delta.y))));
      }
    }else if(a.w> -2.5)k=seatContact(seatLocal(p-vec2(.063,-.116),a.x),vec2(.197,.177),.071);
    if(a.y<1.)k=max(k,seatContact(seatLocal(p-vec2(-.463,-.215),a.y),vec2(.116,.115),.059));
    if(a.z<1.)k=max(k,seatContact(seatLocal(p-vec2(-.526,.161),a.z)+vec2(0.,.008),vec2(.132,.172),.081));
  }
  if(b.w>.5){
    vec2 e=seatLocal(p-b.xy,b.z);
    k=max(k,1.-smoothstep(.027,.071,length(e-vec2(.069,.043))));
    if(b.w>1.5)k=max(k,.83*seatContact(seatLocal(e-vec2(-.067,.003),.458),vec2(.011,.096),.014));
    else k=max(k,.32*seatContact(e+vec2(.068,.038),vec2(.062,.019),.023));
  }
  return k;
}
void main(){
  vec3 n=normalize(N),eyeTo=P-eye;
  if(reflected>=0.)eyeTo.z=reflected-P.z-eye.z;
  float distanceTo=length(eyeTo);
  vec3 v=-eyeTo/max(distanceTo,.001);
  vec3 g=normalize(F);
  vec2 uv=abs(g.z)>.66?local.xy:vec2(abs(g.x)>.72?local.y:local.x,local.z);
  float footprint=max(length(dFdx(uv)),length(dFdy(uv)));
  float fine=1.-smoothstep(.001,.012,footprint);
  float detail=1.-smoothstep(.018,.09,footprint);
  float grime=1.-upkeep.x;
  float age=upkeep.y,wear=upkeep.z;
  float seed=fract(label.x);
  vec3 coat=ink;
  float rough=.27,strength=.039;
  vec2 m=uv+vec2(seed*1.33,seed*4.68);
  float blot=cloud(m*5.6);
  float fibre=hash(floor(m*647.));
  float facing=clamp(dot(n,v),.0,1.);
  if(kind==0||kind==22){
    // Figuring follows each rail through tumbles and inversions.
    vec2 w=kind==22&&abs(g.z)<=.66?m.yx:m;
    // Rotary veneer has fine longitudinal fibres riding on much wider
    // swells in the figure. Drift the cut through the log across panels.
    float swell=cloud(w*vec2(2.2,7.36));
    float arc=cloud(w*vec2(4.01,17.1));
    w.y+=swell*.068+.009*arc+.0027*cloud(w*vec2(8.11,21.3));
    float grain=cloud(w*vec2(7.21,96.7));
    float latewood=cloud(w*vec2(22.36,308.7)+grain);
    float pores=cloud(w*vec2(63.,713.));
    float ring=mix(.67,1.,smoothstep(.0,.27,abs(grain-.42)));
    coat*=.97+.19*(swell-.5)+.126*(blot-.5);
    coat*=mix(1.,.352+.707*ring+.192*(grain-.5),detail);
    coat*=1.+(.306*(latewood-.49)+.215*(pores-.5)+.076*(fibre-.5))*fine;
    coat=mix(coat,vec3(.61,.426,.21),.19*wear*smoothstep(.78,.97,blot));
    rough=.14+.092*wear;strength=.089;
  }else if(kind==1||kind==2){
    rough=kind==2?.048:.138;
    strength=kind==2?.81:.251;
    coat*=.84+.25*blot;
    if(kind==2){
      float a=reflect(-v,n).z;
      coat*=.38+.66*smoothstep(-.4,.09,a)+.51*smoothstep(.69,.94,a);
      coat+=.216*vec3(.727,.796,.791)*exp(-abs(a-.13)*33.);
    }
  }else if(kind==4){
    rough=.43;strength=.012;
  }else if(kind==5||(kind>=13&&kind<=15)){
    if(kind==13){
      vec2 k=uv*7.7;
      float chain=max(stripe(k.x,.105),stripe(k.y,.099));
      float red=max(stripe(k.x+.38,.029),stripe(k.y+.37,.03));
      coat*=1.-chain*.582;
      coat=mix(coat,vec3(.34,.119,.047),.55*red);
      coat+=.185*max(stripe(k.x,.011),stripe(k.y,.011));
    }else if(kind==14){
      vec3 f=abs(normalize(cross(dFdx(local),dFdy(local))));
      float u=f.x>.73?local.y:local.x;
      coat=mix(coat,vec3(.643,.567,.39),.72*stripe(u*43.2,.193));
    }else if(kind==15){
      vec2 k=uv*vec2(6.34,5.1);
      k.x+=.5*floor(k.y);
      k=fract(k)-.5;
      float phase=atan(k.y,k.x+.00001);
      float shape=length(k)*(.95+.154*cos(phase*6.)+.135*cos(phase*3.));
      float ornament=1.-smoothstep(.011,.013+footprint*4.,abs(shape-.27));
      coat+=detail*.138*vec3(.9,.663,.34)*(ornament+.72*(1.-smoothstep(.084,.153,shape)));
    }
    float weave=(stripe(uv.x*382.,.18)+stripe(uv.y*346.,.18))*.119;
    coat*=.91+fine*(weave-.081+.27*(fibre-.5))+.164*blot;
    coat+=vec3(.127,.109,.081)*pow(1.-facing,3.);
    rough=.45;strength=.019;
  }else if(kind==6||kind==8){
    coat*=.916+.155*blot+.12*fine*(fibre-.5);
    rough=kind==6?.157:.248;strength=.123;
  }else if(kind==7||kind==12){
    rough=kind==7?.46:.216;strength=kind==7?.012:.087;
    coat*=.956+.084*blot+.167*fine*(fibre-.5);
  }else if(kind==9||kind==11||kind==23){
    rough=kind==9?.138:.067;strength=kind==9?.237:.478;
    coat+=vec3(.077,.085,.103)*pow(1.-facing,2.);
  }else if(kind==10){
    float phi=atan(local.y,local.x+.000001);
    float reed=stripe(phi*13.114,.149);
    coat*=1.-.246*reed+.104*fine*(fibre-.5);
    rough=.44;strength=.037;
  }else if(kind==16){
    vec3 sheet=texture(printed,ink.xy).rgb;
    coat=pow(max(sheet,vec3(.025)),vec3(2.13));
    coat=mix(coat,vec3(.28,.225,.161),(.051*age+.063*wear)*(.45+blot));
    rough=.36;strength=.024;
  }else if(kind==17){
    rough=.44;strength=0.;
  }else if(kind==18){
    float loss=wear*(.217+.36*blot);
    coat=mix(coat,vec3(.23,.095,.044),loss*smoothstep(.668,.923,blot));
    rough=.172+.186*wear;strength=.121;
  }else if(kind==19){
    coat*=.887+.156*blot;
    rough=.44;strength=.006;
  }else if(kind==20||kind==21){
    coat*=.829+.327*blot+.216*(fibre-.5)*fine;
    rough=.61;strength=.009;
  }
  float soil=grime*(.074+.384*smoothstep(.62,.95,blot));
  coat*=vec3(1.,1.-.027*age,1.-.093*age)*(1.-soil);
  // Nearest warm/cool bay and broad overhead fill. Vertex energy is
  // already attenuated by the other solids in the same settled stack.
  vec2 dx=grid.xy+round((P.xy-grid.xy)/6.)*6.-P.xy;
  // Fade the horizontal component on a cell edge. No lighting seam
  // where the geometrically nearest lamp changes to the next bay.
  vec3 dir=normalize(vec3(2.24*sin(1.04719755*dx),max(.36,grid.z-P.z)));
  float key=max(0.,dot(n,dir));
  float sky=.427+.179*max(n.z,0.)+.098*max(n.y,0.)+.635*key;
  float gloss=max(dot(reflect(-v,n),dir),0.);
  float sheen=pow(gloss,1.4/(rough*rough+.001))*(.51+.068/(rough+.029));
  float ambient=longWalk>.5?.278+.722*smoothstep(.0,.119,P.z):.741+.259*smoothstep(.0,.079,P.z);
  if(supportA.w<-.5){
    if(detail>0.&&local.z>.73&&g.z>.66)ambient*=1.-.71*stationContact()*detail;
  }else ambient*=1.-.59*max(contactShadow(supportA),contactShadow(supportB))*detail;
  // Broad reflection of the workshop surrounding the polished object.
  // Keep the windows present in dark enamel and on rolled steel edges.
  vec3 r=reflect(-v,n);
  float rim=pow(1.-facing,3.);
  float lit=1.-.63*smoothstep(-.46,.0,-r.z);
  float glass=pow(max(0.,dot(r,normalize(vec3(.48,.44,.74)))),8.);
  vec3 environment=vec3(.864,.918,.953)*(.039+.086*glass+.04*lit);
  vec3 luster=environment*(strength*(.339+.964*rim)+.268*rim);
  float irradiance=.0;
  if(localLights>.5){
    vec3 contribution=tubeResponse(firstPanel,P,n,r,rough)+tubeResponse(secondPanel,P,n,r,rough);
    float lit=contribution.y;
    float lambert=contribution.x/max(.014,lit);
    float day=lit/(.039+lit);
    float hemi=.423+.298*max(.0,n.z)-.241*max(.0,-n.z);
    sky=mix(.87*hemi+.212,.743*hemi+.677*lambert,day);
    irradiance=contribution.z;
    // Ambient return from a dark floor, then the narrow strip above
    // the horizon and finally the white reflection of the diffuser.
    vec3 wall=vec3(.143,.126,.112)*(.39+.61*smoothstep(-.19,.07,r.z));
    luster=wall*(.35+.941*rim)*(.95*strength+.223*rim);
    sheen=1.86*irradiance+.113*sheen*day;
    ambient*=.548+.452*smoothstep(.0,.117,P.z);
    ambient*=1.-.148*(1.-smoothstep(.035,.49,P.z))*max(.0,-n.z);
    if(kind==2)coat*=.72+.236*smoothstep(-.014,.728,r.z);
  }
  vec3 a=(coat*sky+luster+strength*sheen*vec3(1.,.992,.938))*flux*ambient*gain.x;
  if(abs(phosphor.w)>.0001){
    vec3 ray=phosphor.xyz-P;
    float r2=dot(ray,ray);
    float hit=max(.0,dot(n,ray))*inversesqrt(r2+.004);
    vec3 color=phosphor.w<.0?vec3(.41,.638,1.):vec3(1.,.57,.14);
    float soft=(1.-smoothstep(.046,.843,r2))/(.039+r2);
    a+=gain.y*color*coat*abs(phosphor.w)*soft*(.113+.887*hit);
  }
  if(kind==23){
    if(listing.x>.5){
      float pixels=footprint*(listing.x>2.5?1361.:1894.);
      a+=(listing.x>2.5?.924:.744)*gain.y*raster(pixels,1.-smoothstep(.611,1.462,pixels));
    }
    // Smoked curved picture tube. Trace the reflected ray through a
    // diffuse band of partitions and back up to the nearest light bay.
    // These are view dependent, not paint baked onto the screen.
    vec2 wall=P.xy+3.46*r.xy-grid.xy;
    vec2 mullion=abs(fract(wall/3.05+.5)-.5);
    float post=smoothstep(.011,.077,min(mullion.x,mullion.y));
    float glow=smoothstep(-.51,.06,r.z)*(1.-smoothstep(.19,.44,r.z));
    float soft=(.5+.5*post)*glow*(.35+.65*cloud(wall*.69));
    float t=clamp((grid.z-P.z)/max(r.z,.042),0.,22.);
    vec2 bay=abs(fract((P.xy+t*r.xy-grid.xy)/6.+.5)-.5)*6.;
    float blur=.045+.0125*t;
    vec2 edge=smoothstep(vec2(.635,.218)-blur,vec2(.635,.218)+blur,bay);
    float panel=(1.-edge.x)*(1.-edge.y)*smoothstep(.04,.29,r.z)*(1.-smoothstep(8.,18.,t));
    if(localLights>.5)panel=irradiance*.633;
    a+=flux*ambient*gain.x*detail*(vec3(.019,.023,.027)*soft+
      vec3(.271,.287,.263)*panel+vec3(.009,.009,.006)*max(0.,-r.z));
  }
  a+=vec3(.0094,.00965,.00967)*(.716+.284*ambient)*gain.x;
  if(kind==17)a=coat*flux*(seed>.32?6.6:.74)*gain.x;
  if(label.x>1.&&kind==11)a+=vec3(8.6,4.76,1.98)*gain.x;
  vec3 film=1.236*sqrt(max(a,vec3(.0))*1.31/(.842+a))-.158;
  film*=vec3(1.008,1.024,.986);
  if(longWalk>.5){
    float haze=1.-exp(-(kind==17?.0049:.0058)*max(distanceTo-4.,0.));
    film=mix(film,vec3(.272,.29,.288)*gain.y,haze);
  }else{
    film=mix(film,vec3(.046,.044,.024),smoothstep(19.,43.,distanceTo));
  }
  outColor=vec4(max(vec3(.002),film),1.);
}`

export function lotProgram(program){
  return program(vertex,fragment)
}

// Return the visible transforms in submission order, grouped once per
// model and LOD. Large far stacks can represent a row of many objects.
export function collectLots(groups,temp,eye,offset,planes,zoom,reflected=-1,forced=-1){
  const batches=[]
  let k=0
  const [x,y,z]=eye
  const radii=[]
  for(let j=0;j<planes.length;j+=6)radii.push(Math.hypot(planes[j],planes[j+1],planes[j+2]))
  for(const g of groups){
    const {poses:a,radius:r,h,stride=28}=g
    const buckets=g.buckets??(g.buckets=[[],[],[]])
    for(const b of buckets)b.length=0
    for(let i=0;i<a.length;i+=stride){
      const dx=a[i+3]+h*a[i+8]-x,dy=a[i+7]+h*a[i+9]+offset-y
      const height=a[i+11]+h*a[i+10]
      const dz=(reflected>=0?reflected-height:height)-z
      const distance2=dx*dx+dy*dy+dz*dz
      if(distance2>g.far*g.far&&forced<0)continue
      let keep=true
      for(let j=0;j<planes.length;j+=6){
        const nx=planes[j],ny=planes[j+1],nz=planes[j+2]
        if(nx*dx+ny*dy+nz*dz<-(r+.05)*radii[j/6]){keep=false;break}
      }
      if(!keep)continue
      const d=distance2/(zoom*zoom)
      const lod=forced>=0?forced:d<g.near*g.near?0:d<g.middle*g.middle?1:2
      buckets[lod].push(i)
    }
    for(let lod=0;lod<3;lod++){
      const rows=buckets[lod]
      if(!rows.length)continue
      const layer=g.layers[lod]
      batches.push([layer.offset,layer.count,rows.length,k*4])
      for(const i of rows)for(let f=i;f<i+stride;f++)temp[k++]=a[f]
    }
  }
  return {batches,floats:k}
}

export function lotUpload(gl,program,data){
  const {vertices,indices,groups,count,stride=28,recording}=data
  const end=3+stride/4
  const vao=gl.createVertexArray()
  gl.bindVertexArray(vao)
  const v=gl.createBuffer(),i=gl.createBuffer(),rows=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,v)
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
  for(let n=0;n<4;n++){
    gl.enableVertexAttribArray(n)
    gl.vertexAttribPointer(n,3,gl.FLOAT,false,48,n*12)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW)
  const temp=new Float32Array(count*stride)
  gl.bindBuffer(gl.ARRAY_BUFFER,rows)
  gl.bufferData(gl.ARRAY_BUFFER,temp,gl.DYNAMIC_DRAW)
  for(let k=4;k<=end;k++){
    gl.enableVertexAttribArray(k)
    gl.vertexAttribDivisor(k,1)
  }
  gl.bindVertexArray(null)
  function draw(shot,options){
    const {eye,right,up,forward,lx,ly,exposure,blackout}=shot
    const {planes,grid,level=1,offset=0,jitter=[0,0],upkeep=[.55,.47,.42,0],
           zoom=1,encounter=-1,reflected=-1,lod=-1}=options
    const {batches,floats}=collectLots(groups,temp,eye,offset,planes,zoom,reflected,lod)
    if(!floats)return 0
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER,rows)
    gl.bufferSubData(gl.ARRAY_BUFFER,0,temp.subarray(0,floats))
    const m=program
    gl.useProgram(m.id)
    gl.uniform3f(m.eye,...eye);gl.uniform3f(m.rt,...right)
    gl.uniform3f(m.up,...up);gl.uniform3f(m.forward,...forward)
    gl.uniform2f(m.lens,lx,ly)
    gl.uniform2f(m.jitter,jitter[0]*2,jitter[1]*2)
    gl.uniform1f(m.offset,offset);gl.uniform1f(m.reflected,reflected)
    gl.uniform1f(m.encounter,encounter)
    gl.uniform3f(m.grid,grid[0],grid[1]+offset,grid[2])
    gl.uniform4f(m.upkeep,...upkeep)
    gl.uniform1i(m.printed,14)
    gl.uniform1i(m.allotment,15);gl.uniform1i(m.signal,7)
    const s=options.progress??-100,log=recording
    gl.uniform1f(m.clock,shot.t||0);gl.uniform1f(m.walk,s)
    if(log){
      const a=s-log.at
      const strength=log.kind==='lesson'?-.027*Math.min(1,Math.max(0,(4.25-a)*5)):
        (a<0?.008:.039)*Math.min(1,Math.max(0,(a+2.32)*6.13))
      gl.uniform4f(m.phosphor,log.x,log.y+offset,log.z,strength)
    }else gl.uniform4f(m.phosphor,0,0,0,0)
    gl.uniform2f(m.gain,level*exposure*(1.-.984*blackout),1.-.974*blackout)
    gl.uniform1f(m.longWalk,options.long?1:0)
    gl.uniform1f(m.localLights,stride>28?1:0)
    if(options.power)gl.uniform4fv(m.power,options.power)
    else gl.uniform4f(m.power,1,1,1,1)
    for(const [start,n,size,base] of batches){
      for(let k=4;k<=end;k++)gl.vertexAttribPointer(k,4,gl.FLOAT,false,stride*4,base+16*(k-4))
      gl.drawElementsInstanced(gl.TRIANGLES,n,gl.UNSIGNED_INT,start,size)
    }
    gl.bindVertexArray(null)
    return floats/stride
  }
  function free(){
    gl.deleteVertexArray(vao)
    gl.deleteBuffer(v);gl.deleteBuffer(i);gl.deleteBuffer(rows)
  }
  return {draw,free,vao}
}
