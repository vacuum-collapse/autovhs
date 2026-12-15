// The occupied pier and the far terminal share the same bounded slice
// between walkable rooms. Sky, haze and runway lights are angular, so a
// long lateral pan never exposes the short ends of this piece of apron.
export const apronFS=`
  }else if(kind==499){
    vec3 reach=-v;
    float high=reach.z;
    vec2 horizon=vec2(atan(reach.x,reach.y),high);
    float dome=1./max(.41,high+.54);
    vec3 cloud=tex(wear,reach.xy*dome*.63+vec2(.392,.118));
    float glow=exp(-6.43*max(high,0.));
    float ring=exp(-8.*abs(high-.034));
    vec3 night=L*(.46+.33*glow+.59*ring+.536*cloud.r+.178*cloud.g);
    float haze=exp(-19.*abs(high-.198))*(.36+.44*cloud.g);
    night+=vec3(.113,.071,.047)*haze;
    float az=horizon.x;
    float strip=az*14.37;
    float hangar=-.038+.024*hash(vec2(floor(strip),.377));
    vec3 low=vec3(.066,.081,.099)+.079*L;
    night=mix(low,night,smoothstep(hangar-.002,hangar+.001,high));
    float sector=az*123.7;
    float terminal=hash(vec2(floor(sector),.77));
    float point=length(vec2((fract(sector)-.5)*.008,high+.031+.014*terminal));
    vec3 city=mix(vec3(.58,.316,.171),vec3(.496,.561,.613),step(.72,terminal));
    night+=city*exp(-point*455.)*step(.337,terminal);
    if(background.w>=0.&&background.z!=0.){
      // Backlighting finds the edge of a bank of cloud. The channel
      // stays on the same bearing as the camera passes the uprights.
      float intensity=abs(background.z);
      float slope=reach.y/max(.14,abs(reach.x));
      float bank=exp(-2.39*abs(slope-.792))*smoothstep(-.03,.12,high);
      vec2 field=vec2(slope,high)*vec2(.42,.91);
      vec3 vapour=tex(patina,field+.381*cloud.r);
      float light=.25+bank*(.64+.47*vapour.g+.42*vapour.r);
      light*=mix(.31,1.,step(.0,reach.x*background.z));
      float kink=tex(wear,vec2(.37,high*6.4)).r-.414;
      float channel=abs(slope-.58-.63*high-.092*kink-.038*sin(high*51.));
      float glowLine=exp(-97.*channel)*smoothstep(.51,.89,intensity);
      night+=vec3(.48,.622,.94)*(intensity*light+glowLine*.68)*smoothstep(hangar-.011,hangar+.006,high);
    }
    outColor=vec4(night,1.);
    return;
  }else if(kind==500){
    vec2 station=uv,slab=station/vec2(4.2,3.8);
    vec2 seams=(fract(slab+.5)-.5)*vec2(4.2,3.8);
    vec3 wash=tex(patina,station*vec2(.133,.369));
    float joints=max(line(seams.x,.013),line(seams.y,.013));
    float runoff=.64+.26*wash.g+.39*wash.b-.36*joints;
    c=vec3(runoff*(.72+.273*hash(floor(slab))));
    float guide=max(line(uv.x-4.43,.061),line(uv.x-20.7,.063));
    c=mix(c,vec3(3.63,2.017,.451),guide);
    float wet=clamp(.17+.52*wash.g+.24*dirt.r,0.,1.);
    float streak=exp(-1.3*abs(uv.x-8.8+.26*(finish.g-.5)));
    float rim=pow(1.-facing,3.);
    spec+=vec3(.04,.053,.064)*wet*rim;
    spec+=vec3(.127,.083,.045)*wet*streak;
    spec+=vec3(.086,.192,.33)*abs(background.z)*wet;
  }else if(kind==501){
    // Repainted nose, thin pinstripes, oval cabin windows. UV uses
    // distance aft from the radome and height on the actual curved skin.
    float station=uv.x,z=uv.y;
    float join=line(station-1.11,.013);
    float panel=line(fract(station/2.39)-.5,.003);
    float reveal=line(station-1.11,.043);
    float stepLine=line(z-.528,.004)*smoothstep(3.43,4.52,station);
    float lip=line(station-1.085,.009);
    vec3 coat=tex(patina,uv*vec2(.186,.276));
    vec3 ray=reflect(-v,n);
    float sweep=.173+.827*pow(max(0.,cos(3.61*seconds-.72-1.02*station)),6.);
    // The paint is glossy at a grazing angle. A broad sodium wash
    // and a pair of white floodlamps stay put as the viewer turns.
    vec3 mirrored=vec3(abs(ray.x),ray.yz);
    float lamp=max(dot(mirrored,vec3(.522,.069,.849)),0.);
    float lamp2=max(dot(mirrored,vec3(.575,.143,.805)),0.);
    float warm=max(dot(mirrored,vec3(.401,-.49,.773)),0.);
    float glint=pow(lamp,317.)+.66*pow(lamp2,264.);
    float sodium=pow(warm,65.);
    float wash=pow(lamp,14.);
    float rivet=line(fract(station/.113)-.5,.054)*line(z-.514,.006);
    c=vec3(.729+.14*coat.g+.132*coat.b-.133*panel-.413*join-.081*reveal+.193*lip);
    c*=1.-.249*stepLine-.157*rivet;
    c*=.948+.104*smoothstep(-.13,.19,ray.y);
    c*=mix(1.,.839+.147*coat.b,1.-smoothstep(1.04,1.112,station));
    c*=mix(vec3(.137,.209,.258),vec3(1.),smoothstep(-.79,-.738,z));
    c=mix(c,vec3(.077,.17,.247),step(-.671,z)*step(z,-.572));
    c=mix(c,vec3(.68,.421,.098),line(z+.535,.018));
    float bay=abs(fract((station-5.489)/.518)-.5)*.518;
    vec2 aperture=vec2(bay,max(abs(z-.075)-.089,0.));
    float port=length(aperture),win=step(5.52,station)*step(station,22.69);
    c=mix(c,vec3(.084,.131,.17),win*(1.-smoothstep(.119,.133,port)));
    c+=vec3(.25)*win*line(port-.147,.012);
    float lit=hash(vec2(floor((station-5.489)/.518),2.34));
    spec+=vec3(.214,.121,.043)*win*(1.-smoothstep(.074,.106,port))*step(.662,lit);
    vec2 g=abs(vec2(station-4.687,z+.266))-vec2(.303,.788);
    float door=length(max(g,vec2(0.)))+min(0.,max(g.x,g.y))-.121;
    c*=1.-.56*line(door,.017);
    c*=1.-.87*(1.-smoothstep(.077,.092,length(vec2(station-4.687,z-.099))));
    spec+=vec3(.037,.045,.049)*exp(-6.3*abs(ray.z-.67))*(.49+coat.b);
    spec+=vec3(.076,.097,.117)*wash+vec3(.417,.403,.368)*glint;
    spec+=vec3(.29,.144,.069)*sodium;
    spec+=vec3(.093,.004,.001)*sweep*exp(-.51*station);
    spec+=vec3(.296,.471,.728)*abs(background.z)*smoothstep(-.52,.62,n.z);
  }else if(kind==502){
    vec3 ray=reflect(-v,n);
    float dist=edge(.5-box);
    float seal=1.-smoothstep(.037,.063,dist);
    float frame=line(dist-.017,.009);
    float metal=line(dist-.06,.011);
    float wash=tex(patina,uv*vec2(.693,.371)).g;
    float eyeLight=smoothstep(.03,.93,uv.y);
    float sky=smoothstep(.033,.913,ray.z);
    float sheen=max(0.,dot(vec3(abs(ray.x),ray.yz),vec3(.67,.37,.644)));
    float strip=exp(-16.1*abs(ray.y-.215));
    c=vec3(.271+.241*wash+.076*finish.b);
    c*=1.-seal*.63;
    c+=frame*.96+metal*.761;
    spec+=vec3(.014,.028,.044)*sky*(.36+.75*eyeLight)*(1.-seal);
    spec+=vec3(.009,.013,.014)*pow(1.-facing,3.);
    spec+=vec3(.085,.096,.117)*strip*eyeLight*(1.-seal);
    spec+=vec3(.29,.251,.193)*pow(sheen,146.)*(1.-seal);
    spec+=vec3(.151,.29,.517)*abs(background.z)*(1.-seal);
  }else if(kind==503){
    float angle=6.283185*uv.x+3.61*seconds;
    float beam=pow(max(0.,cos(angle)),7.);
    float fresnel=1.-facing;
    float lens=.63+.37*fract(uv.y*4.);
    c=vec3((.151+1.179*beam)*lens*(1.+.38*fresnel));
    float sweep=pow(max(0.,cos(3.61*seconds+.21)),11.);
    spec+=vec3(.219,.037,.011)*beam;
    spec+=vec3(1.16,.411,.107)*sweep*pow(facing,14.);
  }else if(kind==504){
    float inward=smoothstep(-.3,.7,n.z);
    vec3 ray=reflect(-v,n);
    c=vec3(.614+.232*finish.g+.263*inward-.187*finish.r);
    float sky=smoothstep(.14,.83,ray.z);
    float light=dot(vec3(abs(ray.x),ray.yz),vec3(.622,.073,.778));
    float warm=pow(max(0.,light),34.);
    spec+=vec3(.014,.02,.031)*sky;
    spec+=vec3(.082,.069,.052)*warm+vec3(.031,.035,.039)*pow(1.-facing,4.);
    irradiance+=vec3(.21,.41,.69)*abs(background.z)*(.33+.57*inward);
  }else if(kind==505){
    // The opposite jamb, apron, rail and ceiling reflected at the
    // correct depth, mixed with the bridge's real fluorescent sources.
    vec3 ray=reflect(-v,n);
    float path=(3.266+L.g)/max(abs(ray.x),.053);
    float farZ=P.z+path*ray.z,farY=L.r+path*ray.y;
    vec2 pane=vec2(L.r,P.z);
    float wash=tex(patina,pane*vec2(.653,.253)+.072*finish.r).r;
    float drip=tex(wear,pane*vec2(2.83,.14)).g;
    float edgeLoss=1.-smoothstep(.0,.056,edge(.5-box));
    float smear=wash*wash+.324*drip*edgeLoss;
    float trim=min(min(abs(farY-25.67),abs(farY-27.88)),min(abs(farY-21.49),abs(farY-30.41)));
    float opening=smoothstep(.991,1.022,farZ)*(1.-smoothstep(2.297,2.334,farZ));
    opening*=smoothstep(.048,.108,trim)*smoothstep(20.1,20.23,farY)*(1.-smoothstep(31.799,31.89,farY));
    if(L.g>.1)opening*=smoothstep(23.49,23.69,farY)*(1.-smoothstep(29.48,29.69,farY));
    vec3 ghost=mix(vec3(.426,.427,.377),vec3(.087,.132,.149),opening);
    ghost=mix(ghost,vec3(.39,.433,.413),line(farZ-.886,.032));
    ghost=mix(ghost,vec3(.13,.086,.049),line(farZ-.702,.057));
    ghost=mix(ghost,vec3(.064,.094,.1),1.-smoothstep(-.012,.021,farZ));
    vec3 glare=sheen(ray,.047+.04*wash);
    float gleam=clamp(dot(glare,vec3(.276,.565,.159)),0.,1.);
    float glareAngle=pow(1.-facing,3.3);
    float frost=.093+.147*edgeLoss+.388*glareAngle+.082*smear+.053*soil;
    vec3 coat=mix(ghost,vec3(.383,.446,.423),.177+.34*smear);
    float roll=exp(-24.*abs(farZ-2.662))*(.37+.63*step(.28,fract(farY/3.8)));
    coat+=vec3(.179,.167,.105)*roll;
    if(background.w>=0.&&L.b<.5){
      // Beads drag thin, uneven trails down the exterior of each pane.
      // They catch the outside light long before thunder reaches the pier.
      float age=background.w,weather=smoothstep(.04,1.55,age);
      vec2 cell=pane*vec2(14.,2.34);
      float seed=hash(vec2(floor(cell.x),2.753));
      vec2 wet=fract(cell+vec2(.0,seed+age*(.07+.36*seed*seed)))-.5;
      wet.x+=.189*sin(3.2*pane.y+52.*seed)+.061*sin(31.*pane.y+seed);
      float fine=1.-smoothstep(.016,.047+fwidth(cell.x),abs(wet.x));
      float trail=fine*(1.-smoothstep(.01,.38,wet.y))*smoothstep(-.053,.0,wet.y)*step(.45,seed);
      float bead=exp(-111.*dot(wet*vec2(1.,3.2),wet*vec2(1.,3.2)));
      float rain=weather*(trail+.91*bead);
      coat+=vec3(.226,.379,.583)*(rain*(.24+abs(background.z))+.29*abs(background.z));
      frost+=rain*.193;
    }
    outColor=vec4(coat+.617*glare,clamp(frost+.361*gleam,.038,.65));
    return;
  }else if(kind==508){
    if(L.r<.001){
      // A low contact field under a bank of seats. A second tight
      // occlusion around each foot anchors it to the actual floor.
      float x=smoothstep(L.b,.491,box.x),y=smoothstep(.028,.476,box.y);
      outColor=vec4(.019,.016,.009,L.g*(1.-x)*(1.-y));
      return;
    }
    float r=length(box);
    float beam=L.g<.1?pow(max(0.,cos(3.61*seconds+.21)),7.):.4;
    float halo=exp(-r*8.6);
    float ray=exp(-abs(uv.y-.5)*53.)*exp(-abs(uv.x-.5)*4.9);
    outColor=vec4(L,(.43+.647*beam)*(.861*halo+.227*ray));
    return;
  }else if(kind==509){
    float foot=1.-smoothstep(.013,.263,P.z);
    vec3 streak=tex(patina,plane*vec2(.51,.228));
    c=vec3(.683,.694,.647)*(.79+.293*streak.g+.117*finish.b-.158*finish.r-.171*foot);
    c*=1.-vec3(.093,.17,.239)*muck;
    c*=1.-.21*exp(-126.*abs(P.z-.129));
    highlight(reflect(-v,n),.143+.037*finish.g,.149);
`

const up=[0,0,1],down=[0,0,-1]
const grey=[.093,.108,.118],pale=[.168,.171,.178],ink=[.018,.021,.027],carbon=[.007,.009,.011]
const sodium=[1.43,.492,.108],mercury=[.63,.786,.951],ruby=[1.42,.022,.008]
const unit=([a,b,c])=>{const f=1/Math.hypot(a,b,c);return [a*f,b*f,c*f]}

function yard(api,B,s){
  const point=([x,y,z])=>[B+s*x,y,z]
  const axis=([x,y,z])=>[s*x,y,z]
  const face=(p,u,v,n,c,m=504)=>api.face(point(p),axis(u),axis(v),axis(n),m,64,c)
  function block(x,y,z,X,Y,Z,c,m=504){
    const l=B+s*x,h=B+s*X
    api.box(Math.min(l,h),y,z,Math.max(l,h),Y,Z,m,82,c)
  }
  const bar=(a,b,r,c,m=504,count=9)=>api.tube(point(a),point(b),r,m,c,count)
  const panel=(d,y,z,Y,Z,c,m=504)=>face([d,y,z],[0,Y-y,0],[0,0,Z-z],[-1,0,0],c,m)
  const cross=(y,a,z,b,Z,c,m=504)=>face([a,y,z],[b-a,0,0],[0,0,Z-z],[0,y>26?-1:1,0],c,m)
  const flat=(z,a,y,b,Y,c,m=504)=>face([a,y,z],[b-a,0,0],[0,Y-y,0],z>10?down:up,c,m)
  function quad(a,b,c,d,normal,color,m=504){
    let k
    for(const [p,u,v] of [[a,0,0],[b,1,0],[c,0,1],[d,1,1]])
      k=api.vert(point(p),axis(normal),m,u,v,color)
    api.quad(k-3,k-2,k-1,k)
  }
  function bloom(x,y,z,w,h,color){
    let k
    for(let j=0;j<2;j++)for(let i=0;i<2;i++)
      k=api.vert(point([x,y+(i-.5)*w,z+(j-.5)*h]),axis([-1,0,0]),508,i,j,color)
    api.decal(k-3,k-2,k-1,k)
  }
  return {api,point,axis,bar,face,panel,cross,flat,block,quad,bloom}
}

// Passenger aircraft parked nose-in at the next stand. All stations
// are measured in metres aft from the bridge. The cross sections change
// height, width and centre independently, especially over the radome.
function aircraft(f,palette){
  const {api,point,axis,block,quad,bar}=f
  const y=30.207
  const sections=[
    [6.82,.017,.021,-1.121],[6.867,.213,.169,-1.123],[6.981,.455,.337,-1.106],
    [7.175,.731,.567,-1.044],[7.471,1.102,.843,-.946],[7.853,1.397,1.144,-.832],
    [8.14,1.574,1.362,-.753],[8.49,1.739,1.576,-.664],[8.88,1.887,1.794,-.588],
    [9.27,1.987,1.957,-.521],[9.699,2.088,2.124,-.474],[10.132,2.146,2.221,-.436],
    [10.736,2.18,2.265,-.419],[12,2.18,2.265,-.419],[14.67,2.18,2.265,-.419],
    [19.78,2.18,2.265,-.419],[25.31,2.18,2.265,-.419],[28.33,2.145,2.201,-.393],
    [30.59,1.984,2.019,-.249],[32.476,1.741,1.711,-.042],[34.55,1.171,1.196,.294],
    [36.42,.683,.676,.579],[37.59,.281,.271,.754],[37.91,.083,.086,.791]
  ]
  const base=sections[0][0]
  const illuminate=(normal,d)=>{
    const [nx,ny,nz]=normal
    const light=Math.max(0,-nx*.31-ny*.73+nz*.54)
    const port=Math.max(0,-nx*.51+ny*.27+nz*.816)
    const warm=palette===1?.39:.18
    const sky=palette===2?.148:.191
    const fade=(.9+.154*nz)*(1.-.328*Math.min(1,(d-7)/17))
    return [.034+warm*light+sky*.46*port,.045+.126*light+sky*.683*port,.053+.101*light+sky*port].map(c=>c*fade)
  }
  const count=40
  for(let i=0;i<sections.length;i++){
    const [d,w,h,z]=sections[i]
    const prev=sections[Math.max(0,i-1)],next=sections[Math.min(i+1,sections.length-1)]
    for(let j=0;j<=count;j++){
      const a=j*2*Math.PI/count,q=Math.cos(a),r=Math.sin(a)
      const rise=((next[1]-prev[1])*q*q+(next[2]-prev[2])*r*r+(next[3]-prev[3])*r)/(next[0]-prev[0])
      const n=unit([-rise,q,r])
      const k=api.vert(point([d,y+q*w,z+r*h]),axis(n),501,d-base,z+r*h,illuminate(n,d))
      if(i&&j)api.quad(k-count-2,k-count-1,k-1,k)
    }
  }
  function section(d){
    let i=0
    while(sections[i+1][0]<d)i++
    const a=sections[i],b=sections[i+1],f=(d-a[0])/(b[0]-a[0])
    return a.map((v,j)=>v+(b[j]-v)*f)
  }
  // Wrap each pane around the actual double curvature of the nose.
  function window(side,a,b,c,d){
    const steps=4
    for(let i=0;i<=steps;i++)for(let j=0;j<=steps;j++){
      const v=i/steps,u=j/steps,mix=(a,b,k)=>a+(b-a)*k
      const [x,t]=[0,1].map(k=>mix(mix(a[k],b[k],u),mix(c[k],d[k],u),v))
      const [,w,h,z]=section(x)
      const angle=Math.asin(t/w)
      const n=unit([-.77+.39*(x-8.16),side*Math.sin(angle),Math.cos(angle)])
      const k=api.vert(point([x+n[0]*.026,y+side*t+n[1]*.03,z+h*Math.cos(angle)+.035]),axis(n),502,u,v,[.023,.033,.039])
      if(i&&j)api.quad(k-steps-2,k-steps-1,k-1,k)
    }
  }
  for(const s of [-1,1]){
    window(s,[8.11,.042],[8.481,.964],[8.732,.058],[9.008,1.093])
    window(s,[8.521,1.017],[9.027,1.528],[9.042,1.144],[9.361,1.451])
    window(s,[9.063,1.564],[9.793,1.903],[9.414,1.497],[9.947,1.76])
    // Windscreen wipers at rest. The two pivot blocks clear the
    // sealing compound and the blades follow the curved lower edge.
    const onPane=(x,t,h)=>{
      const [,w,hull,z]=section(x)
      const rz=z+hull*Math.sqrt(1-(t/w)**2)
      return [x-.033,y+s*t,rz+h]
    }
    const pivot=onPane(8.13,.669,.059),joint=onPane(8.41,.481,.127)
    bar(onPane(8.13,.669,0),pivot,.041,ink,504,8)
    bar(pivot,joint,.015,ink,504,7)
    bar(onPane(8.13,.67,.078),onPane(8.41,.481,.138),.004,grey,504,5)
    for(let i=0;i<5;i++){
      const blade=t=>onPane(8.251+.297*t,.139+.766*t,.081)
      bar(blade(i/5),blade((i+1)/5),.016,carbon,504,6)
    }
    bar(onPane(8.35,.351,.089),joint,.009,ink,504,6)
    bar(joint,onPane(8.453,.656,.084),.009,ink,504,6)
    // Swept fin and the small warm metal inlay from the airline's livery.
    const n=[0,s,0],Y=y+s*.075
    quad([27.26,Y,.789],[36.826,Y,.739],[34.428,Y,7.89],[36.49,Y,7.89],n,[.018,.042,.083])
    quad([30.75,Y+s*.008,4.24],[36.643,Y+s*.008,3.98],[31.122,Y+s*.008,4.69],[36.66,Y+s*.008,4.33],n,[.417,.237,.066])
    const root=y+s*1.387,tip=y+s*17.622
    quad([19.173,root,-.847],[26.74,root,-.975],[27.992,tip,.522],[29.753,tip,.556],up,grey)
    quad([19.173,root,-1.183],[26.74,root,-1.17],[27.992,tip,.407],[29.753,tip,.43],down,[.029,.035,.043])
    quad([19.173,root,-1.183],[19.173,root,-.847],[27.992,tip,.407],[27.992,tip,.522],[-1,0,0],pale)
    quad([19.301,root,-.863],[19.423,root,-.891],[28.021,tip,.543],[28.147,tip,.521],up,pale)
    block(28.1,tip-.059,.452,28.372,tip+.059,.589,s<0?ruby:[.109,.641,.427],21)
    const tail=y+s*6.663
    quad([32.085,y,.832],[35.448,y,.95],[36.177,tail,1.681],[37.441,tail,1.738],up,pale)
  }
  // A low nacelle in front of the wing. Deep shade inside the intake
  // is revealed gradually along the last two clear window bays.
  // Two spaced sides and a rounded front keep the pylon legible
  // even when the frame looks almost straight down the centreline.
  for(const s of [-1,1]){
    const a=23.486+s*.183,b=23.486+s*.11
    quad([17.17,a,-1.681],[19.451,a,-1.877],[20.186,b,-.544],[23.11,b,-.492],[0,s,0],grey)
    quad([17.17,a,-1.681],[17.083,23.486,-1.67],[20.186,b,-.544],[20.098,23.486,-.547],
      unit([-.47,s*.162,.87]),pale)
  }
  const nacelle=[[16.184,.892],[16.096,.978],[16.17,1.053],[16.854,1.146],[18.453,1.136],[19.174,.956],[20.137,.714]]
  for(let i=0;i<nacelle.length;i++)for(let j=0;j<=24;j++){
    const [x,r]=nacelle[i],a=j*Math.PI/12,u=Math.cos(a),v=Math.sin(a)
    const paint=i<3?[.19,.212,.231]:[.022,.051,.081]
    const k=api.vert(point([x,23.486+r*u,-2.681+r*v]),axis(unit([i<3?-.71:.09,u,v])),504,i/6,j/24,paint)
    if(i&&j)api.quad(k-26,k-25,k-1,k)
  }
  for(let i=0;i<12;i++){
    const rim=a=>[16.48,23.486+.978*Math.cos(a),-2.681+.978*Math.sin(a)]
    const a=i*Math.PI/6
    quad(rim(a),rim(a+Math.PI/12),rim(a-Math.PI/12),[16.48,23.486,-2.681],[-1,0,0],carbon)
  }
  // The intake catches only a muted trace of the terminal lights.
  // Leave the fan still throughout the inspection.
  const inside=(x,r,t)=>[x,23.486+r*Math.cos(t),-2.681+r*Math.sin(t)]
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9
    const light=i<9?[.017,.024,.031]:[.009,.013,.018]
    quad(inside(16.448,.218,a),inside(16.444,.218,a+.15),inside(16.438,.928,a+.317),inside(16.441,.927,a+.4),
      [-1,0,0],light)
    quad(inside(16.434,.247,a),inside(16.434,.247,a+Math.PI/9),inside(16.151,.053,a),inside(16.151,.053,a+Math.PI/9),
      unit([-.73,.53*Math.cos(a),.53*Math.sin(a)]),ink)
  }
  // Undercarriage remains in shadow under the boarding sill.
  for(const x of [10.959,22.731]){
    bar([x,y,-2.271],[x,y,-4.279],.107,grey,504,8)
    bar([x,y-.516,-4.311],[x,y+.516,-4.311],.127,ink,504,8)
    for(const s of [-1,1])bar([x,y+.141*s,-4.267],[x,y+.463*s,-4.267],.441,carbon,504,16)
  }
  const surface=point([15.496,y-1.911,.681])
  api.letter('VESTA  AIRWAYS',surface,axis([0,-.872,.49]),.397,[.013,.028,.052],5.843,{emissive:true,tracking:.081})
}

// A remote glass-edged tower beyond the last gate lounge. The setback
// keeps it behind the real roof line throughout the camera movement.
function tower(f,x,y){
  const {block,bar,bloom,quad}=f
  bar([x,y,-4.71],[x,y,6.83],.946,[.148,.163,.169],504,12)
  bar([x,y,6.337],[x,y,6.671],1.247,ink,504,12)
  bar([x,y,6.592],[x,y,6.644],1.301,pale,504,12)
  bar([x,y,5.406],[x,y,5.642],1.147,grey,504,12)
  const ring=(r,k,z)=>[x+r*Math.cos(k*Math.PI/6),y+r*Math.sin(k*Math.PI/6),z]
  for(let i=0;i<12;i++){
    const n=[Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6),0]
    quad(ring(1.09,i,6.6),ring(1.09,i+1,6.6),ring(1.587,i,8.29),ring(1.587,i+1,8.29),n,i%3?[.083,.113,.139]:[.247,.126,.041])
    bar(ring(1.102,i,6.59),ring(1.602,i,8.3),.038,ink,504,5)
    bar(ring(1.328,i,7.27),ring(1.328,i+1,7.27),.027,ink,504,5)
    bar(ring(1.102,i,5.627),ring(1.102,i+1,5.627),.018,ink,504,5)
    const lamp=i%3===0?sodium:[.246,.371,.431]
    if(i===7||i===8||i===5||i===4){
      quad(ring(1.514,i,7.968),ring(1.514,i+1,7.968),
        ring(1.545,i,8.071),ring(1.545,i+1,8.071),n,lamp,21)
      bloom(...ring(1.636,i+.5,8.028),1.643,.913,[.967,.721,.416])
    }
  }
  bar([x,y,8.288],[x,y,8.514],1.738,ink,504,16)
  bar([x,y,8.486],[x,y,8.561],1.769,pale,504,16)
  block(x-.879,y-.787,8.497,x+.864,y+.809,8.977,grey)
  for(const s of [-1,1]){
    bar([x,y+s*.694,8.843],[x,y+s*.694,10.511],.034,ink,504,6)
    block(x-.077,y+s*.694-.074,10.456,x+.077,y+s*.694+.074,10.64,ruby,21)
    bloom(x-.093,y+s*.694-.051,10.541,1.958,1.327,[.99,.12,.038])
  }
  for(const h of [6.44,8.351]){
    block(x-1.496,y-1.214,h,x-1.352,y-.968,h+.162,mercury,21)
    bloom(x-1.524,y-1.132,h+.084,4.24,2.733,[.723,.821,.885])
  }
}

function serviceWing(f,y,gate,side,scheme){
  const {cross,block,bar}=f
  const k=y>26?-1:1,far=21.63,H=y>26?2.978:4.363
  const air=scheme===1?[.082,.054,.03]:[.053,.066,.081]
  cross(y,1.617,-4.709,far,H,[.021,.028,.034])
  for(const z of [-3.942,-.267]){
    cross(y+.05*k,1.617,z-.173,far,z+.222,grey)
    for(let i=0;i<13;i++){
      const d=1.832+1.501*i
      const lit=(i*17+gate+Math.abs(Math.floor(z*3))+side+3)%11
      const behind=lit<4?air:[.011,.019,.027]
      cross(y+.073*k,d,z+.254,d+1.456,z+2.297,behind)
      if(lit<4){
        cross(y+.091*k,d+.111,z+2.054,d+1.314,z+2.169,lit===1?sodium:mercury,21)
        cross(y+.099*k,d+.2,z+.267,d+.689,z+.924,[.024,.029,.033])
        if(lit===2)for(let j=0;j<6;j++)cross(y+.101*k,d,z+1.294+j*.161,d+1.467,z+1.338+j*.161,grey)
      }
      cross(y+.118*k,d+.671,z+.245,d+.708,z+2.309,ink)
      cross(y+.118*k,d+.715,z+.245,d+.721,z+2.309,pale)
      cross(y+.085*k,d,z+2.306,d+1.477,z+2.565,[.059,.063,.071])
    }
    cross(y+.129*k,1.614,z+2.318,far,z+2.37,grey)
    cross(y+.174*k,1.615,z+2.635,far,z+2.738,[.124,.126,.118])
  }
  cross(y+.163*k,1.615,H-.187,far,H,grey)
  for(const d of [4.1,10.7,16.3,20.31]){
    bar([d,y,H-.06],[d,y,H+.172],.027,ink,504,6)
    block(d-.049,y-.049,H+.146,d+.049,y+.049,H+.251,ruby,21)
    f.bloom(d-.084,y+.111*k,H+.192,1.34,.607,[.839,.102,.018])
  }
  for(const d of [3.38,7.901,13.982,18.632])
    block(d-.138,y-.143,-4.709,d+.138,y+.143,H-.264,grey)
}

function apronCart(f,x,y,index){
  const {block,cross,panel,bar}=f
  const bottom=-4.71
  block(x-.923,y-.64,bottom+.231,x+.923,y+.641,bottom+.374,ink)
  for(const a of [-1,1])for(const s of [-1,1]){
    const u=x+.697*a,v=y+.54*s
    bar([u,v-.062,bottom+.164],[u,v+.061,bottom+.164],.164,carbon,504,8)
  }
  block(x-.863,y-.612,bottom+.396,x+.863,y+.612,bottom+1.628,index%2?grey:pale)
  f.flat(bottom+1.633,x-.875,y-.616,x+.875,y+.616,[.16,.183,.193])
  for(const s of [-1,1]){
    const a=y+.618*s
    cross(a,x-.847,bottom+.693,x+.847,bottom+1.47,grey)
    cross(a+.003*s,x-.842,bottom+1.127,x+.841,bottom+1.348,[.019,.043,.082])
    block(x-.867,a-.024,bottom+.381,x+.867,a+.024,bottom+.486,ink)
  }
  panel(x-.877,y-.609,bottom+1.12,y+.609,bottom+1.396,index%2?[.147,.044,.027]:[.028,.051,.081])
  bar([x+.804,y,bottom+.268],[x+1.33,y,bottom+.216],.049,ink,504,6)
}

function tug(f,x,y){
  const {block,bar,panel,cross,bloom}=f
  const ivory=[.23,.226,.199],black=[.015,.014,.013],z=-4.71
  // A low tractor in front of the luggage line. The amber centre
  // panel continues around both doors. Four tyres sit on the slab.
  block(x-1.771,y-.806,z+.239,x+1.722,y+.806,z+.458,black)
  block(x-1.721,y-.742,z+.445,x+1.705,y+.742,z+.897,ivory)
  block(x-.986,y-.714,z+.878,x+.606,y+.714,z+1.982,ivory)
  block(x-1.034,y-.763,z+1.976,x+.639,y+.763,z+2.056,pale)
  panel(x-.992,y-.667,z+1.102,y+.667,z+1.914,ink)
  panel(x-.998,y-.021,z+1.094,y+.021,z+1.944,pale)
  panel(x-1.727,y-.412,z+.478,y+.412,z+.822,ink)
  for(const s of [-1,1]){
    const a=y+.723*s
    cross(a,x-.914,z+1.049,x+.511,z+1.873,[.024,.037,.054])
    cross(a+.003*s,x-.348,z+1.024,x-.273,z+1.911,pale)
    cross(y+.748*s,x-1.711,z+.698,x+1.697,z+.798,[.439,.207,.039])
    panel(x-1.729,y+s*.571-.104,z+.579,y+s*.571+.104,z+.729,sodium,21)
    bloom(x-1.776,y+s*.571,z+.661,1.52,.88,[.973,.698,.329])
    for(const d of [-1,1]){
      const u=x+d*1.011
      bar([u,y+s*.637,z+.308],[u,y+s*.837,z+.308],.308,black,504,12)
      bar([u,y+s*.828,z+.308],[u,y+s*.849,z+.308],.142,grey,504,8)
    }
  }
  block(x-.129,y-.137,z+2.045,x+.129,y+.137,z+2.133,ink)
  bar([x,y,z+2.131],[x,y,z+2.268],.089,sodium,21,8)
}

function platform(f,active){
  const {block,bar,bloom}=f
  const d=active?5.2:8.33,y=active?29.57:22.3,bottom=-4.71
  const rail=[.237,.144,.036],metal=[.074,.095,.104]
  block(d-.61,y-.6,bottom,d+.61,y+.6,bottom+.42,ink)
  bar([d,y,bottom+.38],[d,y,1.579],.136,metal,504,12)
  block(d-.81,y-.75,.086,d+.81,y+.75,.221,ink)
  block(d-.818,y-.756,.219,d+.818,y+.756,.244,metal)
  block(d-.221,y-.222,.242,d+.221,y+.222,.271,grey)
  for(let i=0;i<14;i++){
    const u=d-.746+.114*i
    block(u-.027,y-.748,.242,u+.027,y+.748,.253,carbon)
    if(i%2===0)block(u-.012,y-.779,.141,u+.012,y-.748,.162,grey)
  }
  for(const k of [-1,1]){
    bar([d,y,-1.03],[d+.72*k,y,.089],.064,ink,504)
    for(const s of [-1,1]){
      bar([d+.74*k,y+.69*s,.228],[d+.74*k,y+.69*s,1.212],.029,rail,504)
      block(d+.74*k-.047,y+.69*s-.046,.243,d+.74*k+.047,y+.69*s+.046,.326,metal)
      for(const h of [.346,.761,1.193])
        bar([d+.74*k,y+.69*s,h],[d+.74*k,y+.69*s,h+.034],.034,grey,504,6)
    }
    for(const z of [.762,1.211]){
      bar([d+.74*k,y-.69,z],[d+.74*k,y+.69,z],.027,rail,504)
      bar([d-.74,y+.69*k,z],[d+.74,y+.69*k,z],.027,rail,504)
    }
    if(k>0)for(let j=0;j<5;j++){
      const h=.163+j*.292
      bar([d-.164,y-.009,h],[d-.164,y-.009,h+.27],.012,ink,504,6)
      bar([d-.163,y-.004,h],[d-.11,y+.005,h],.013,pale,504,6)
    }
  }
  bar([d-.058,y-.121,.272],[d-.058,y-.121,1.471],.014,carbon,504,6)
  block(d-.113,y-.177,.903,d+.043,y-.103,1.111,grey)
  block(d-.106,y-.189,.914,d+.037,y-.177,1.101,metal)
  for(const z of [.63,1.227,1.409])
    bar([d,y,z],[d,y,z+.055],.146,grey,504,10)
  block(d-.192,y-.192,1.499,d+.192,y+.192,1.59,ink)
  bar([d,y,1.564],[d,y,1.626],.159,metal,504,12)
  bar([d,y,1.626],[d,y,1.889],.14,[4.18,.067,.018],503,18)
  bar([d,y,1.886],[d,y,1.919],.154,ink,504,16)
  block(d-.096,y-.095,1.91,d+.096,y+.095,1.937,metal)
  for(let i=0;i<4;i++)bar([d,y,1.647+.065*i],[d,y,1.655+.065*i],.142,[1.34,.016,.002],503,16)
  bloom(d-.183,y-.144,1.751,1.991,1.293,[.978,.051,.021])
}

export function apron(room,api){
  const {B,dir,gate,scheme}=room.custom
  const floor=-4.71,H=18.41,far=43,lo=.01,hi=room.depth-.01
  const sky=[[.196,.251,.306],[.298,.228,.181],[.163,.201,.29]][scheme]
  for(const side of [-1,1]){
    const f=yard(api,B,side)
    const {panel,cross,flat,block,bar,point,bloom}=f
    panel(far,lo,floor,hi,H,sky,499)
    flat(H,1.608,lo,far,hi,sky,499)
    for(const y of [lo,hi]){
      cross(y,21.64,floor,far,H,sky,499)
      cross(y,1.608,4.55,21.64,H,sky,499)
      cross(y,1.608,floor,21.64,-.51,sky,499)
    }
    let k
    for(const y of [lo,hi])for(const x of [1.608,far])
      k=api.vert(point([x,y,floor]),up,500,x,y,[.044,.053,.061])
    api.quad(k-3,k-2,k-1,k)
    for(const y of [19.339,32.989])serviceWing(f,y,gate,side,scheme)
    const main=side===dir
    if(main){
      aircraft(f,scheme)
      tower(f,22.58,47.73)
    }else{
      tower(f,26.06,5.72)
      for(let j=0;j<6;j++){
        const d=21.27+j*2.347
        block(d,20.45,-4.709,d+2.312,31.378,1.627,grey)
        panel(d-.012,20.48,-1.821,31.362,.247,ink)
        for(let i=0;i<7;i++){
          const y=20.62+1.517*i
          panel(d-.024,y,-1.54,y+1.433,.197,[.072,.081,.087])
          panel(d-.028,y+.137,.029,y+1.26,.162,(i+j)%3===1?sodium:mercury,21)
        }
      }
    }
    tug(f,main?11.607:15.129,main?20.529:25.123)
    for(let i=0;i<5;i++){
      apronCart(f,14.7+2.112*(i%3),20.472+(i/3|0)*1.779,i+gate)
    }
    for(let j=0;j<4;j++){
      const y=20.67+j*3.13
      block(5.017,y-.074,floor,5.122,y+.074,floor+.158,carbon)
      block(5.029,y-.067,floor+.158,5.111,y+.067,floor+.213,[.043,.317,.753],21)
    }
    for(const x of [9.557,18.39]){
      const y=main?20.073:31.933
      bar([x,y,floor],[x,y,5.263],.061,grey,504,9)
      block(x-.19,y-.69,5.201,x+.132,y+.69,5.654,ink)
      for(const s of [-1,1]){
        panel(x-.194,y+.341*s-.259,5.231,y+.341*s+.259,5.606,s<0?mercury:sodium,21)
        bloom(x-.224,y+.341*s,5.409,2.947,2.164,s<0?[.97,.944,.883]:[.974,.696,.329])
      }
    }
    platform(f,main)
  }
}
