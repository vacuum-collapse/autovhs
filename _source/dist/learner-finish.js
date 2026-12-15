// The recorder sees both halves of a plate in the same frame. Keeping
// the moving tag and the drinking fountain in absolute section time
// makes a seek or a camera turn independent of off-screen simulation.
export const learnerVS=`
  if(kind>=796&&kind<=799){
    float depth=gameBall.x;
    vec3 anchor=vec3(splash.xy,.042-depth+.249);
    float t=splash.z;
    float u=bathTag.w;
    float echo=encounter-1200.;
    vec3 d=P-anchor;
    float s=gameBall.z;
    if(kind==799){
      float a=echo>=0.?echo:t;
      float air=a-uv.x;
      float burst=clamp(air,0.,1.736);
      float drift=.026*sin(air*13.+uv.x*43.);
      float travel=(.322+.109*uv.y)*burst;
      vec3 off=vec3(.029*s*sin(uv.y*63.+air*5.),drift,travel);
      P=bathTag.xyz+d+off;
      // Collapse a whole bubble after it escapes, never just one of
      // its vertices while the others are still crossing the surface.
      float k=floor(.5+39.*(uv.x-.106)/2.996);
      float centre=bathTag.z+.041+.037*sin(k*4.77)+off.z;
      if(air<=0.||air>1.735||centre>.052)P=anchor+vec3(0.,0.,-.431);
      else P.z=min(P.z,.044);
    }else{
      float t0=echo>=0.?echo:max(0.,t);
      // The key trails the floating resin and swings on the loose
      // lower split ring. A separate narrow wrist cord wakes behind it.
      if(d.z<-.119){
        float lag=.587*(sin(t0*6.817)+.17*sin(t0*13.72))*smoothstep(.119,.147,-d.z)*u;
        mat2 J=mat2(cos(lag),sin(lag),-sin(lag),cos(lag));
        d.yz=J*(d.yz+vec2(.0,.128))-vec2(.0,.128);N.yz=J*N.yz;
      }
      if(kind==796&&uv.x>2.9){
        float w=clamp(uv.x-3.,0.,1.);
        d.z-=.101*w*u*cos(t0*2.091);
        d.x+=.018*s*w*u*sin(t0*9.471);
      }
      float turn=.21*sin(t0*3.1)*u;
      float bank=.13*sin(t0*3.7)*u;
      mat2 T=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
      mat2 B=mat2(cos(bank),sin(bank),-sin(bank),cos(bank));
      d.xy=T*d.xy;N.xy=T*N.xy;
      d.xz=B*d.xz;N.xz=B*N.xz;
      P=bathTag.xyz+d;local=d;
      if(kind==798)kind=129;
    }
  }
  if(kind>=800&&kind<=804){
    float t=encounter-400.-.334*float(kind-800);
    float f=max(0.,t-.91);
    float angle=.797*smoothstep(.34,.946,t)+.087*exp(-5.41*f)*sin(15.43*f);
    if(t>6.)angle=.797;
    if(encounter>=800.)angle=0.;
    float part=floor((uv.x+2.)*.25);
    uv.x-=4.*part;
    float vacant=encounter>=800.?0.:smoothstep(.22,.31,t);
    vec2 slide=vec2(0.);
    if(part==1.){
      L=mix(L,vec3(.039,.521,.31)*clamp(L.r+.279,.34,1.),vacant);
      P.z+=.002*vacant;
    }else if(part>=2.){
      if(part>2.)slide=normalize(uv)*.017*vacant;
      kind=794;
    }
    mat2 R=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
    P.xy+=R*(uv-slide)-uv;N.xy=R*N.xy;
  }
  if(kind==809){
    float sec=encounter-800.;
    float t=.5*3.141593*(smoothstep(.08,.47,sec)-smoothstep(2.54,2.887,sec));
    mat2 R=mat2(cos(t),sin(t),-sin(t),cos(t));
    P.xy+=R*uv-uv;N.xy=R*N.xy;kind=794;
  }
  if(kind==805||kind==806){
    float t=encounter-800.;
    float dz=clamp(.652-P.z,.0,.61);
    float flight=sqrt(dz*.203874);
    if(kind==805){
      P.x+=.0031*sin(t*34.-dz*29.)*dz;
      P.y+=.0026*sin(t*16.5+dz*48.)*dz;
    }else{
      float age=t-.82264;
      float duration=.089+.117*uv.y;
      float phase=age/duration+uv.x,a=fract(phase);
      float angle=uv.x*376.78+floor(phase)*9.137;
      float radial=.005+duration*a*(.216+.312*uv.y);
      P.xy+=radial*vec2(cos(angle),sin(angle));
      P.z+=4.905*duration*duration*a*(1.-a);
      uv.x=age-duration*a;
    }
  }
`
export const learnerFS=`
  if(kind==807){
    bool crest=uv.x>1.5;
    vec2 grid=crest?vec2(uv.x-2.,uv.y)*vec2(152.,42.):(plane-vec2(.0,.205))*6.56168;
    vec2 dd=max(fwidth(grid),vec2(.0001));
    vec2 cell=floor(grid),tile=fract(grid)-.5;
    vec2 gap=.5-abs(tile);
    vec2 joint=(1.-smoothstep(vec2(.003),vec2(crest?.044:.013)+.461*dd,gap));
    joint*=vec2(.021)/(.021+.148*dd);
    float seam=max(joint.x,joint.y);
    float dye=hash(cell);
    vec3 pat=tex(patina,plane*.29);
    vec3 base=vec3(1.);
    if(crest){
      // A brass sun, a swimming figure and three bands of water. The
      // image breaks up along the same joints as the glass tiles.
      vec2 q=(cell+.5)/vec2(42.)-vec2(1.81,.5);
      base=vec3(.014,.093,.174)*(.797+.46*dye);
      float waves=q.y+.038*sin(8.971*q.x);
      float line=abs(mod(waves,.091)-.0445);
      if(q.y<-.073&&waves>-.413&&waves<-.116&&line<.024)
        base=mix(vec3(.023,.367,.503),vec3(.75,.876,.712),.84+waves*1.76);
      if(length(q-vec2(-1.131,.134))<.192)base=vec3(.824,.431,.039);
      vec2 u=q-vec2(.227,.0);
      float y=.11+.186*(1.-abs((u.x+.139)*3.49));
      float back=.161+.137*u.x;
      bool arm=abs(u.y-y)<.061&&u.x>-.511&&u.x<.24;
      bool body=u.x>-.186&&u.x<.863&&abs(u.y+.067)<max(.0,.115-.15*u.x);
      bool reach=u.x>-.923&&u.x<-.08&&abs(u.y-.007+.123*(u.x+.293))<.042;
      if(arm||body||reach||length(u-vec2(.322,.117))<.104)base=vec3(.898,.816,.634);
    }
    vec2 roll=.044*sign(tile)*(1.-smoothstep(vec2(.014),vec2(.083)+dd*.37,gap));
    roll*=.053/(.053+dd);
    vec3 axis=abs(n.z)>.7?vec3(1.,0.,0.):vec3(n.y,-n.x,0.);
    vec2 bump=roll+(pat.rg-.5)*.021+.019*(dye-.5);
    vec3 N2=normalize(n+bump.x*axis+bump.y*cross(n,axis));
    c=base*(.833+.266*dye+.114*pat.b);
    c=mix(c,(crest?vec3(.029,.043,.059):vec3(1.583,1.411,1.262))*(1.-soil*.68),seam);
    highlight(reflect(-v,N2),.052+.072*pat.r,.51*(1.-seam));
    float low=1.-smoothstep(.234,.793,P.z);
    c*=1.-soil*low*(.103+.294*finish.r);
    spec+=vec3(.021,.039,.037)*(.26+pat.g)*pow(1.-facing,2.38)*(1.-seam);
  }
  if(kind==808){
    vec2 grid=plane*6.562;
    vec2 fw=max(fwidth(grid),vec2(.0001));
    vec2 d=fract(grid)-.5,cell=floor(grid);
    bool vertical=mod(cell.x+cell.y,2.)<.5;
    if(vertical){d=d.yx;fw=fw.yx;}
    vec2 gap=vec2(.421-abs(d.x),.159-abs(abs(d.y)-.219));
    vec2 hole=smoothstep(-fw*.51,fw*.51+.006,gap);
    float tall=smoothstep(.096,.419,max(fw.x,fw.y));
    float fill=mix(hole.x*hole.y,.536,tall);
    float lip=(1.-tall)*hole.x*hole.y*(1.-smoothstep(.011,.133,min(gap.x,gap.y)));
    float twist=.77+.24*sin((vertical?d.x:d.y)*5.);
    float hollow=1.-.91*fill+.226*lip*twist;
    float wash=tex(wear,plane*.427).g;
    c=vec3(hollow*(.891+.102*wash+.124*hash(cell)));
    c*=1.-soil*(.09+.144*fill)*wash;
  }

  if(kind==790){
    // Dry gallery pottery. Narrow roll at the glaze edge, ageing cement
    // and a little moisture in the grout just above the landing.
    vec2 grid=plane*vec2(7.85,7.85);
    vec2 coarse=abs(fract(grid)-.5);
    vec2 dd=max(fwidth(grid),vec2(.0001));
    float cell=hash(floor(grid));
    vec2 gap=.5-coarse;
    vec2 grout=(1.-smoothstep(vec2(.0036),vec2(.0127)+.456*dd,gap))*.014/(.014+.162*dd);
    float joint=max(grout.x,grout.y);
    vec3 wax=tex(plaster,plane*vec2(.739,.402));
    float fade=.924+.082*cell+.101*wax.g-.079*finish.r;
    float damp=.067+.48*soil*pow(clamp(.34+wax.g-dirt.r,0.,1.),1.81);
    c=vec3(fade)*mix(vec3(1.),vec3(.481,.524,.479),joint*(.72+.28*soil));
    c*=1.-damp*vec3(.25,.137,.129);
    vec2 lip=(1.-smoothstep(vec2(.0),.049+.29*dd,gap))*sign(fract(grid)-.5);
    vec2 bump=.072*lip*.047/(.047+dd)+.016*(wax.bg-.5)+.011*(cell-.47);
    vec3 X=abs(n.z)>.7?vec3(1.,0.,0.):normalize(vec3(n.y,-n.x,.000001));
    vec3 N2=normalize(n+bump.x*X+bump.y*cross(n,X));
    float graze=pow(1.-clamp(dot(N2,v),0.,1.),3.42);
    vec3 ref=reflect(-v,N2);
    float streak=.5+.5*cos(ref.y*3.98+P.z*.41);
    float high=pow(max(0.,1.-1.063*abs(ref.z-.281)),12.);
    float shine=(.031+.371*graze+.096*high*high)*(.72+.58*streak)*(1.-joint);
    spec+=vec3(.087,.132,.137)*shine;
    if(P.z<-.25){
      vec2 t=local.xy+vec2(.49,.21)*P.z;
      float wave=sin(t.y*1.98+1.11*seconds+.174*t.x)+.684*cos(t.x*3.11+.632*seconds);
      c*=1.+vec3(.0,.062,.07)*wave;
      vec3 scale=tex(wear,plane*vec2(.447,.673));
      float bloom=max(.0,soil*1.29-.14)*(.54+abrasion*.426);
      float height=max(.0,P.z+gameBall.x-.214);
      float toe=(1.-smoothstep(.056,.37+.31*scale.r,height))*(.36+.84*scale.b);
      float mineral=smoothstep(.331,.63,wax.r+.337*scale.g);
      float spill=(.46+.643*toe)*bloom*min(1.,.294*joint+.613*mineral);
      c*=1.-min(.91,spill)*vec3(.48,.447,.521);
      c+=vec3(.127,.045,.009)*min(.87,spill)*smoothstep(.38,.487,scale.r);
      if(abs(n.z)<.47){
        float leak=tex(patina,vec2(plane.x*2.412,P.z*.161)).r;
        float trace=smoothstep(.518,.71,leak+.305*scale.r)*bloom*(.46+.45*mineral);
        c*=1.-trace*vec3(.17,.347,.381);
      }
    }
    highlight(ref,.074+.176*wax.b,.152*(1.-joint));
  }
  if(kind==791||kind==792){
    vec3 oxide=tex(plaster,plane*vec2(.34,.79));
    float grit=.894+.097*finish.g+.134*oxide.g-.164*abrasion*oxide.r;
    c=vec3(grit);
    if(kind==792)highlight(reflect(-v,n),.125,.162);
  }
  if(kind==793||kind==794||kind==797){
    vec3 ref=reflect(-v,n);
    float pat=tex(patina,plane*vec2(.76,3.1)).g;
    float stripe=.179+.72*smoothstep(.014,.081,abs(ref.z-.32));
    float lit=exp(-19.*abs(ref.z-.612))+.66*exp(-17.*abs(ref.z+.11));
    c=vec3(.44+.134*pat+.39*abs(ref.x)+.11*stripe);
    spec+=vec3(.16,.18,.17)*(.086+.319*lit+.39*pow(1.-facing,3.31));
    bool tapHead=P.z>.148&&P.z<1.014&&distance(P.xy,rampEvent.xy)<.768;
    if(kind==794||kind==793&&tapHead){
      // Polished chrome follows the reflected scene. The low ring near
      // the tap sees the tiled rim and the water, the valve sees a slat
      // of the ceiling strips. Neither reflection is painted onto it.
      bool valve=tapHead;
      float shine=pow(1.-facing,3.8);
      float level=clamp(sqrt((L.r+L.g+L.b)*.34),.191,1.27);
      float dirtiness=.244*(soil+abrasion)*smoothstep(.42,.711,pat);
      vec3 u=normalize(ref+.0014*(vec3(.39,.71,.18)-tex(plaster,plane*16.)));
      float facet=atan(u.y,u.x);
      float bar=sin(5.*facet+.21)+.53*cos(10.*facet-.41);
      float rim=exp(-19.*abs(u.z-.731))*(.32+.68*smoothstep(-.4,.15,cos(u.x*35.)));
      float high=.48+.31*smoothstep(.03,.25,u.z)+.16*bar;
      vec3 image=mix(vec3(.019,.053,.064),vec3(.318,.349,.314),smoothstep(.149,.369,u.z));
      image*=.58+.39*smoothstep(-.24,.311,bar);
      float blur=1.+10.4*min(.43,fwidth(bar));
      image+=vec3(.182,.207,.19)*exp(-18.*abs(bar+.11)/blur)/sqrt(blur);
      image+=vec3(.89,.838,.586)*rim;
      if(valve){
        float fall=max(.0,P.z-.205)/max(.029,-u.z);
        vec2 point=P.xy+u.xy*min(8.,fall);
        vec2 g=abs(fract(point*6.5617)-.5);
        float resolve=1.-smoothstep(.043,.31,length(fwidth(point)));
        float tile=.968-.396*smoothstep(.414,.495,max(g.x,g.y))*resolve;
        float bankDist=(point.x-rampEvent.x)*sign(P.x-rampEvent.x);
        vec3 deck=mix(vec3(.031,.248,.231),tile*vec3(.343,.367,.313),smoothstep(.354,.417,bankDist));
        deck*=1.-.79*exp(-26.*abs(bankDist-.737));
        deck*=.67+.26*bar+.11*pat;
        image=mix(image,deck,smoothstep(.043,.417,-u.z));
        image*=1.-.71*exp(-29.*max(.0,P.z-.205));
        c=vec3(.067+.022*pat+.064*dirtiness);
        if(kind==793){image*=vec3(1.11,.63,.162);c*=2.38;}
        spec*=.36;
      }else c*=.567+.126*pat;
      spec+=max(0.,.854-.739*dirtiness)*max(vec3(.0),image)*level;
      spec+=vec3(.073,.104,.097)*shine*high;
    }
    if(kind==797){
      float split=exp2(-9.71*abs(ref.z-.48));
      float flash=exp2(-19.*abs(ref.z+.094))+.51*split;
      float shade=.532+.153*n.z+.186*abs(ref.y)+.221*abs(ref.x);
      float depth=exp(min(P.z-.042,.0)*.417);
      float glint=pow(.5+.5*cos(ref.x*19.7+ref.z*8.46+1.314),3.);
      c*=shade*mix(vec3(.427,.587,.697),vec3(.959,1.,1.05),depth);
      spec=spec*.29+vec3(.416,.245,.097)*(.79*flash+.37*glint)*(.238+.762*depth);
    }
    highlight(ref,.051+.138*abrasion*pat,kind==797?.364:.842);
  }
  if(kind==795){
    float rib=fract(local.y*113.);
    float resolved=1.-smoothstep(.21,.85,fwidth(local.y)*113.);
    c=vec3(.847+.142*resolved*cos(6.283*rib)+.096*finish.g);
  }
  if(kind==796||kind>=800&&kind<=804){
    float peel=tex(plaster,plane*1.623).g;
    c=vec3(.87+.16*peel+.12*finish.b-.194*soil*finish.r);
    highlight(reflect(-v,n),.053+.091*peel,.42);
    spec+=vec3(.021,.031,.034)*pow(1.-facing,2.961);
    if(kind==796){
      vec2 uv0=P.yz*16.5+vec2(1.7,-1.13)*seconds;
      float lace=exp(-5.3*abs(sin(uv0.x)+.62*cos(uv0.y)));
      c*=.849+.22*clamp(P.z+.64,0.,1.)+.126*sin(4.527*P.z+seconds)+.197*lace;
      spec+=vec3(.023,.076,.082)*lace;
    }
  }
  if(kind==799||kind==805||kind==806){
    if(kind==806&&(uv.x<0.||uv.x>2.417))discard;
    if(kind==805){
      float a=encounter-800.-sqrt(max(.0,.652-P.z)*.203874);
      if(a<.47||a>2.887)discard;
    }
    float rim=pow(1.-facing,1.21);
    c=vec3(.13,.41,.42)*(.37+.96*rim);
    vec3 ref=reflect(-v,n);
    spec+=vec3(.294,.417,.419)*(.203+.893*rim)*(.396+.761*abs(ref.z));
    if(kind==805){
      float time=encounter-800.-sqrt(max(.0,.652-P.z)*.203874);
      float passing=tex(wear,vec2(uv.x*2.7-time*7.61,uv.y*.34)).g;
      float body=.363+.079*sin(uv.y*39.+time*5.61)+.921*passing;
      c*=body;spec*=.6+.81*passing;
    }
    if(kind==799){
      float shell=pow(1.-facing,1.614);
      float split=exp(-19.*abs(ref.z-.628));
      c=vec3(.014,.129,.147)*(.91+.76*shell-.38*ref.y);
      spec=vec3(.391,.543,.594)*(.157*split+shell*(.587+.616*split));
    }
    if(kind==806){
      c=vec3(.241,.423,.471);
      spec+=vec3(.063,.093,.092)*rim;
    }
    highlight(ref,.032,.784);
  }
`
export const learnerWindowFS=`
  if(kind==24&&abs(n.z)<.5){
    vec2 screen=gl_FragCoord.xy/viewport;
    float t=seconds*.73;
    float path=clamp(.080002/(2.00004-2.*textureLod(bedDepth,screen,0.).x)-1./gl_FragCoord.w,0.,15.)/max(.35,-dot(v,forward));
    bool side=dot(n,v)>0.;
    vec3 normal=side?n:-n;
    vec3 ray=refract(-v,normal,.748);
    float travel=clamp(path*facing/max(.31,-dot(ray,normal)),0.,11.);
    vec3 hit=P-eye+ray*travel;
    vec2 projected=.5+.5*vec2(dot(hit,rt),dot(hit,up))*lens/max(.31,dot(hit,forward));
    vec2 warp=clamp(projected-screen,vec2(-.034),vec2(.034));
    vec3 grit=tex(patina,plane*vec2(.47,.63));
    vec3 erosion=tex(wear,plane*vec2(.617,.319));
    float boundary=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
    float gasket=smoothstep(.031,.153,boundary);
    vec2 lookup=screen+gasket*(.261*warp+.00067*(grit.rg-.5));
    float depth=textureLod(bedDepth,lookup,0.).r;
    if(depth<gl_FragCoord.z||any(lessThan(lookup,vec2(.001)))||any(greaterThan(lookup,vec2(.999)))){
      lookup=screen;
      depth=textureLod(bedDepth,screen,0.).r;
    }
    vec3 through=textureLod(bedMap,lookup,0.).rgb;
    float d=clamp(.080002/(2.00004-2.*depth)-1./gl_FragCoord.w,0.,16.)/max(.33,-dot(v,forward));
    float air=max(.0,dot(-v,vec3(.0,.0,1.)));
    float distToSurface=(.042-P.z)/max(.001,air);
    float edge=side?smoothstep(distToSurface-.144,distToSurface+.13,d):0.;
    float len=side?min(distToSurface,d):0.;
    vec2 x=local.xy-v.xy*min(distToSurface,8.);
    vec2 swell=tex(wear,x*.282+vec2(.037,-.043)*t).rg;
    // Two crossing trains of reflected wavelets drift at different
    // speeds. Project the ceiling and the backlit lane line through
    // their slopes, then attenuate fine ripples at grazing incidence.
    vec2 st=x*vec2(12.342,15.731)+(swell-.433)*2.214;
    vec2 small=tex(patina,x*.326+vec2(.036,-.018)*t).rg;
    float wave=sin(st.x*.347+st.y*.527+t)+.82*cos(st.y*.661-st.x*.533-.618*t);
    vec2 ripple=.53*sin(st+t+.674*sin(st.yx*.426-t*.71))+.36*cos(st.yx*.674-t*.918);
    float resolve=1.-smoothstep(.017,.168,length(fwidth(x)));
    float crest=sin(dot(st,vec2(.716,.781))+.732*ripple.y+.56*t+wave)
      +.797*cos(dot(st,vec2(.437,-1.172))-.413*t+1.13*ripple.x)
      +.53*sin(st.x*1.639-st.y*.693+.774*ripple.y-.67*t-.639*wave);
    float wavelet=crest+.487*wave+(1.6*small.g-.719)*resolve;
    float linen=pow(max(0.,1.-abs(wavelet)*1.403),4.)*resolve;
    float night=mod(story.z,2.);
    vec3 haze=mix(vec3(.029,.39,.442),vec3(.014,.253,.309),night);
    vec3 absorption=exp(-len*vec3(.457,.101,.091));
    vec3 tint=mix(haze,through,absorption)*mix(.964,1.04,erosion.g);
    vec2 back=local.xy-v.xy*min(12.,d)+vec2(.214,.417)*(P.z-v.z*d);
    vec3 shade=tex(wear,back*.134+vec2(-.011,.023)*t);
    float band=smoothstep(.17,.514,shade.g+.09*sin(back.x*5.312+.704*t));
    float pathWeight=smoothstep(.407,3.126,d);
    tint*=1.+pathWeight*vec3(.039,.157,.168)*(band-.541);
    vec3 underside=haze*(.582+.044*ripple.y+.117*linen+.037*wave);
    vec2 bent=screen+mix(.347,1.,resolve)*(.011*ripple+.002*wavelet);
    float test=textureLod(bedDepth,bent,0.).r;
    vec3 overhead=through;
    if(test>gl_FragCoord.z&&all(greaterThan(bent,vec2(.003)))&&all(lessThan(bent,vec2(.997))))
      overhead=textureLod(bedMap,bent,0.).rgb;
    float light=dot(overhead,vec3(.218,.676,.106));
    float sky=.152+.577*smoothstep(.606,.979,light);
    float glint=smoothstep(.724,1.184,small.g+.23*wavelet+.18*ripple.y)*resolve;
    underside+=overhead*vec3(.737,.927,1.)*sky*(.776+.136*ripple.x+.148*wave);
    underside+=vec3(.18,.24,.271)*glint*(.261+.71*light);
    tint=mix(tint,underside,edge);
    // Faint inner reflection of the opposing strip lights. The position
    // of the virtual image follows the lens, even on a backward pass.
    vec3 r=reflect(-v,normal);
    vec3 at=P+r*(2.61/max(.036,dot(r,normal)));
    float pitch=max(1.,abs(gameBall.y));
    float yr=at.y-splash.y+(gameBall.y<0.?pitch:0.);
    float delta=abs(mod(yr+pitch,2.*pitch)-pitch);
    float strip=exp(-19.*abs(at.z+.271))*(1.-smoothstep(.532,.692,delta));
    float curtain=.121+.051*erosion.g+.067*cos(at.z*2.3);
    vec3 refl=vec3(.641,.681,.589)*curtain+vec3(1.134,1.016,.724)*strip;
    float fresnel=.079+.872*pow(1.-facing,3.97);
    vec3 glass=sqrt(mix(tint*tint,refl*refl,fresnel));
    float residue=exp(-22.*boundary)*(.279+.724*soil)*(.09+erosion.g+.31*grit.b);
    glass=mix(glass,vec3(.365,.39,.34),min(.68,residue));
    glass+=vec3(.071,.077,.064)*soil*pow(max(0.,erosion.r+grit.r-.839),2.);
    if(imprint.w>.63&&imprint.w<16.&&abs(P.x-imprint.x)<.17){
      // Moisture on the pool side of this particular pane. The heel
      // leaves first, then the finger pads slip down the wet glass.
      for(int i=0;i<2;i++){
        float side=i==0?1.:-1.;
        float age=imprint.w-(i==0?1.209:3.17);
        float slip=smoothstep(.78,2.1,age);
        vec2 p=P.yz-imprint.yz;
        p.x*=gameBall.z*side;
        p.x+=.152;
        p.y+=.054*float(i)+.142*slip;
        p.x+=(.193+.209*float(i))*p.y;
        float mist=1.-smoothstep(.007,.31,length(p));
        float pressure=smoothstep(-.46,.06,age)*(1.-smoothstep(.39,1.862,age));
        glass*=1.-.33*mist*pressure;
        // The middle of a cupped hand misses the glass. Break contact
        // across the thumb pad, joints and heel at different times.
        vec2 stain=tex(wear,P.yz*3.27).rg;
        p+=.006*(stain-.5);
        float palm=length((p-vec2(-.006,.032))/vec2(.064,.024));
        palm=min(palm,length((p+vec2(.038,.013))/vec2(.024,.048)));
        palm=min(palm,length((p-vec2(.029,-.021))/vec2(.032,.047)));
        palm=min(palm,length((p+vec2(.007,.049))/vec2(.041,.019)));
        float fingers=2.,trails=0.;
        for(int k=0;k<5;k++){
          float f=float(k);
          vec2 A=vec2(-.046+.029*f,.043);
          vec2 B=vec2(-.074+(.047-.004*float(i))*f,
            .148-.016*abs(f-2.)-.009*max(0.,2.-f)+.007*sin(f*1.6+side));
          if(k==4){A=vec2(.051,-.017);B=vec2(.104,.047+.011*side);}
          vec2 u=B-A;
          float h=clamp(dot(p-A,u)/dot(u,u),0.,1.);
          float radius=(k==4?.018:.013-.002*step(f,.1))-.0037*h;
          float joint=exp(-196.*(h-.395)*(h-.395))+exp(-249.*(h-.719)*(h-.719));
          float touch=length(p-A-u*h)/radius+.52*joint-.189*smoothstep(.81,1.,h);
          fingers=min(fingers,touch);
          float trail=1.-smoothstep(.001,.017,abs(p.x-B.x));
          trails+=trail*smoothstep(-.024,.0,p.y-B.y)*smoothstep(-.009,.034,B.y+.138*slip-p.y);
        }
        float grit=tex(wear,P.yz*13.216).b;
        float edge=min(palm+.618*slip,fingers)+.773*(stain.r-.5)+.47*(grit-.5);
        float print=1.-smoothstep(.675,1.118,edge);
        float damp=smoothstep(-.019,.113,age)*(1.-smoothstep(3.,11.,age));
        glass*=1.-.37*damp*trails*(.28+stain.y);
        glass=mix(glass,vec3(.043,.112,.117),print*damp*(.41+.38*pressure)*(.41+.91*grit));
        glass+=vec3(.079,.118,.123)*exp(-6.*abs(1.-edge))*damp*stain.y;
      }
    }
    outColor=vec4(glass,1.);return;
  }
`
