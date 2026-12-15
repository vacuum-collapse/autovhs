// Cue clocks belong to the chamber that supplied the object. UVs on
// moving pieces carry the phase and the hinge distances at each corner.
export const classVS=`
  if(kind==1014){
    // The pendulum is already in flight when this chamber arrives.
    // Bend neither the steel rod nor the reflection on its brass bob.
    bool across=uv.y>8.;
    vec2 dir=across?vec2(1.,0.):vec2(0.,1.);
    float lever=uv.y-(across?12.:4.);
    float angle=.207*sin(seconds*sqrt(9.81/(uv.x-1.354))+uv.x*1.17);
    float c=cos(angle),s=sin(angle);
    mat2 R=mat2(c,s,-s,c);
    vec2 span=vec2(lever,point.z-uv.x),delta=R*span-span;
    P+=vec3(dir*delta.x,delta.y);
    vec2 normal=vec2(dot(norm.xy,dir),norm.z);
    delta=R*normal-normal;
    N+=vec3(dir*delta.x,delta.y);
    kind=646;
  }else if(kind==652){
    float age=encounter-uv.x;
    if(uv.y< -1.){
      // A bead accelerates from rest, taps its neighbour twice and
      // remains there. The mouth of the guide stays on the steel rod.
      age=encounter-floor(uv.x/192.)*192.;
      float x=mod(uv.x,192.)-.5,angle=-uv.y-2.;
      float first=clamp((age-1.19)/.83,0.,1.);
      float bounce=clamp((age-2.02)/.17,0.,1.);
      float dx=.472*first*first-.046*bounce*(1.-bounce);
      P.xy+=vec2(cos(angle),sin(angle))*dx;
      P.z+=.014*((x-dx)*(x-dx)-x*x)/(.471*.471);
      kind=656;
    }else{
      float push=smoothstep(1.27,1.31,age)-smoothstep(3.128,3.221,age);
      P.z-=.011*push*uv.y;
      kind=656;
    }
  }else if(kind==653){
    float age=encounter-uv.x;
    float fall=age<1.38?age-1.071:age-2.731;
    if(fall>=0.&&fall<=.209){
      P.z-=4.905*fall*fall;
      kind=656;
    }
  }else if(kind==654){
    float age=encounter-uv.x;
    float pull=smoothstep(1.08,1.73,age)-.47*smoothstep(1.787,2.14,age);
    float dir=mod(uv.y,8.),flex=floor(uv.y/8.)/255.;
    P.xy+=vec2(cos(dir),sin(dir))*pull*.071*flex;
    kind=651;
  }else if(kind==655){
    float start=floor(uv.x/192.)*192.,age=encounter-start;
    float rock=smoothstep(1.17,1.221,age)-.24*smoothstep(1.221,1.39,age)+.24*smoothstep(1.39,1.559,age);
    vec2 axis=vec2(cos(uv.x-start),sin(uv.x-start));
    float lever=abs(uv.y)-.37,height=P.z-.724;
    float angle=(1.-rock)*.052,s=sin(angle),c=cos(angle);
    P.xy+=axis*(lever*(c-1.)-height*s);
    P.z+=lever*s+height*(c-1.);
    kind=uv.y<0.?646:645;
  }
`

export const classFS=`
  }else if(kind==640){
    // Through-colour vinyl with a slightly darker welded join and
    // grinding marks running in the direction of the last polish.
    vec2 k=uv;
    vec3 chips=tex(patina,k*vec2(2.523,1.917)+.159);
    vec3 smear=tex(patina,k*vec2(.31,.741));
    vec3 speckle=tex(carpet,k*2.9);
    float seam=line(fract(k.x/1.82+.5)-.5,.00108);
    float joint=line(fract(k.y/3.64+.5)-.5,.00047);
    float roll=hash(floor(k/vec2(1.82,3.64)));
    float fade=smoothstep(.72,.93,smear.b);
    float grit=.637+.223*chips.g+.212*speckle.g+.251*smear.g+.073*roll;
    vec2 marble=vec2(k.x+.071*smear.g,k.y-.093*chips.g);
    float vein=tex(patina,marble*vec2(.943,3.126)).b;
    grit+=.106*(vein-.5);
    grit+=.17*smoothstep(.606,.789,chips.b)-.154*smoothstep(.746,.949,speckle.r);
    float abrasionLine=tex(wear,k*vec2(.126,1.271)+.074*chips.g).r;
    float wheel=smoothstep(.236,.749,abrasionLine)*abrasion;
    c=vec3(grit*(1.-.34*seam-.144*joint-.188*muck-.231*wheel+.123*fade));
    c*=1.-vec3(.039,.108,.216)*upkeep.y;
    // Buffing gathers at the perimeter and misses the soft, grubby
    // black marks of the chair shoes. Let those soften the ceiling image.
    float coat=(1.-.436*wheel-.4*seam-.131*muck);
    polished=.921*coat;
    highlight(reflect(-v,normalize(n+vec3((smear.gb-.5)*.029,0.))),.061+.027*finish.g+.039*wheel,.882*coat);
  }else if(kind==641){
    // Oak strips alternate across a right-angled herringbone joint.
    vec2 st=vec2(uv.x+uv.y,uv.y-uv.x)*.707107;
    vec2 a=st/.079;
    float b=mod(floor(a.x)-floor(a.y)+13.,10.);
    bool vertical=b>=5.;
    float t=vertical?9.-b+fract(a.y):b+fract(a.x);
    float w=vertical?fract(a.x):fract(a.y);
    vec2 board=vertical?vec2(floor(a.x),floor(a.y)-floor(t)):vec2(floor(a.x)-floor(t),floor(a.y));
    float id=hash(board);
    vec2 grain=vec2(t*.079,w*.083);
    grain.y+=.004*sin(15.*grain.x+id*15.);
    vec3 wood=tex(patina,grain*vec2(.361,5.119)+id);
    vec3 pore=tex(wear,grain*vec2(.63,3.79)+id);
    vec2 gap=min(vec2(t,w),vec2(5.-t,1.-w));
    float linework=max(line(gap.x,.019),line(gap.y,.016));
    float edgeLight=line(min(gap.x,gap.y)-.039,.021);
    float k=.583+.408*id+.231*wood.g+.129*wood.b-.188*pore.r;
    float scratch=tex(patina,st*vec2(1.11,4.21)).r;
    c=vec3(k*(1.-.431*linework+.098*edgeLight-.19*abrasion*scratch-.132*muck));
    c*=mix(vec3(1.,.94,.823),vec3(.88,1.03,1.19),id);
    float film=1.-.76*linework-.216*abrasion;
    polished=.914*film;
    highlight(reflect(-v,normalize(n+.032*(wood-.5))),.054+.042*scratch+.071*linework,.891*film);
  }else if(kind==642){
    vec2 mm=plane;
    float floorPanel=step(.73,abs(n.z));
    float pitch=mix(.152,.204,floorPanel);
    vec2 st=mm/pitch;
    vec2 gutter=(fract(st+.5)-.5)*pitch;
    vec2 dx=max(fwidth(mm)*.553,vec2(.00027));
    vec2 joinMask=clamp((min(gutter+dx,.00186)-max(gutter-dx,-.00186))/(2.*dx),0.,1.);
    vec2 shifted=gutter+vec2(.0031,.00324);
    vec2 lipMask=clamp((min(shifted+dx,.00138)-max(shifted-dx,-.00138))/(2.*dx),0.,1.);
    float join=max(joinMask.x,joinMask.y);
    float lip=max(lipMask.x,lipMask.y);
    vec3 glaze=tex(patina,mm*.763);
    float tide=hash(floor(st));
    c=vec3(.82+.127*tide+.13*glaze.g+.092*finish.b-.129*muck-.053*lower);
    c*=mix(1.-.69*join+.186*lip,1.-.45*join+.102*lip,floorPanel);
    c*=mix(vec3(1.),vec3(.687,.839,.853),line(P.z-1.292,.037)*(1.-floorPanel));
    polished=.843*floorPanel*(1.-.815*join);
    highlight(reflect(-v,normalize(n+.051*(glaze-.5))),.049+.115*join+.024*floorPanel,.507+.263*floorPanel);
  }else if(kind==643){
    vec3 grain=tex(plaster,plane*vec2(.883,1.213));
    float wash=tex(patina,plane*vec2(.364,.289)).b;
    float grub=tex(wear,plane*vec2(.277,.492)).r;
    float rub=exp(-3.48*abs(P.z-.841));
    float layers=.741+.136*wash+.136*grain.g+.183*finish.b;
    c=vec3(layers*(1.-.173*muck-.13*grub*rub*abrasion-.122*grain.r*abrasion));
    c*=1.-vec3(.018,.11,.217)*upkeep.y*(.481+wash);
    highlight(reflect(-v,n),.247,.046);
  }else if(kind==644){
    // Eggshell over earlier coats. A thin orange peel scatters the
    // reflected rows of lamps at a grazing angle.
    vec3 enamel=tex(patina,plane*vec2(.815,1.672));
    c=vec3(.848+.219*enamel.g+.124*finish.b-.158*finish.r*abrasion-.138*muck);
    c*=1.-vec3(.022,.073,.156)*upkeep.y;
    float hands=exp(-5.71*abs(P.z-.959))*smoothstep(.589,.824,enamel.b);
    c*=1.-.116*hands*(1.-upkeep.x);
    spec+=vec3(.021,.022,.021)*pow(1.-facing,3.);
    highlight(reflect(-v,normalize(n+.032*(enamel-.5))),.103+.061*abrasion+.035*hands,.238);
  }else if(kind==645){
    bool cutVeneer=uv.x>8.;
    vec2 grain=cutVeneer?vec2(uv.x-16.,uv.y):abs(n.z)>.7?plane:plane.yx;
    grain*=cutVeneer?vec2(.767,1.489):vec2(.373,2.237);
    grain.y+=.034*sin(grain.x*5.31)+.063*finish.g;
    vec3 oak=tex(patina,grain);
    float streak=sin(grain.y*117.+oak.b*6.79+grain.x*8.);
    float cut=.641+.43*oak.g+.217*oak.b-.128*finish.r;
    float scratch=smoothstep(.393,.727,oak.r)*abrasion;
    float ring=sin(grain.y*163.+1.819*sin(grain.y*21.+grain.x*.783)+oak.b*6.37);
    c=vec3(cut*(1.+.039*streak+.033*ring-.108*muck-.083*scratch));
    c+=vec3(.107,.149,.246)*scratch;
    highlight(reflect(-v,n),.089+.053*finish.g+.054*scratch,.219);
  }else if(kind==646){
    vec3 r=reflect(-v,n);
    float a=r.z+.019*(finish.b-.5);
    float belt=smoothstep(-.286,-.213,a)-smoothstep(-.029,.028,a);
    float window=smoothstep(.033,.073,a)-smoothstep(.481,.716,a);
    float ceiling=smoothstep(.532,.85,a);
    c=vec3((.361+.137*finish.b+.566*window+.226*ceiling-.273*belt)*(1.-.283*muck));
    spec+=vec3(.076,.082,.084)*(window+1.23*pow(1.-facing,3.))*(.48+finish.g);
    highlight(r,.047+.036*finish.b+.056*muck,.737);
  }else if(kind==647){
    vec2 brush=plane*vec2(.627,2.76);
    brush.y+=.36*sin(brush.x*3.09+P.z*.819);
    vec3 dry=tex(patina,brush);
    vec3 paste=tex(plaster,plane*1.72);
    float frame=1.-smoothstep(.0,.051,.5-max(box.x,box.y));
    float dust=pow(max(0.,dry.b+.52*finish.g-.417),2.);
    float chalkHaze=smoothstep(.467,.65,dry.g+.143*paste.r-.067*finish.r);
    float contrast=.713+.277*dry.g+.182*paste.g-.143*muck;
    c=vec3(contrast*(1.-.51*frame)+dust*(1.17+.467*abrasion));
    spec+=vec3(.028,.03,.029)*(dust+pow(1.-facing,3.))+.011*chalkHaze;
    highlight(reflect(-v,n),.18+.062*dry.g,.174);
  }else if(kind==648){
    float grain=tex(patina,plane*vec2(9.71,6.41)).g;
    float dusty=tex(patina,plane*vec2(4.434,12.88)).r;
    float taper=1.-smoothstep(.237,.52,abs(uv.y-.5)+.192*(grain-.5));
    float drawn=uv.x<-.5?1.:smoothstep(uv.x-.067,uv.x+.006,encounter);
    c=vec3(.719+.42*grain+.135*finish.b);
    coverage=drawn*taper*(.834+.366*grain-.292*dusty);
  }else if(kind==649){
    vec2 k=uv-.5;
    float rad=length(k);
    if(rad>.499)discard;
    float t=atan(k.x,k.y)*9.5492966;
    float fine=line(fract(t+.5)-.5,.079)*smoothstep(.434,.437,rad);
    float heavy=line(fract(t/5.+.5)-.5,.038)*smoothstep(.402,.406,rad);
    float elapsed=encounter-L.b;
    float reverse=0.;
    for(int i=1;i<=3;i++)reverse+=smoothstep(.061,.108,elapsed-float(i));
    vec3 hand=vec3((L.r-reverse)/60.,L.g/60.,(floor(L.r/10.)+1.+L.g/60.)/12.)*6.283185307;
    vec3 ahead=sin(hand)*k.x+cos(hand)*k.y,across=cos(hand)*k.x-sin(hand)*k.y;
    float second=line(across.x,.0047)*step(-.091,ahead.x)*step(ahead.x,.399);
    float minute=line(across.y,.0147)*step(-.041,ahead.y)*step(ahead.y,.314);
    float hour=line(across.z,.022)*step(-.042,ahead.z)*step(ahead.z,.238);
    float dark=max(max(heavy,fine),max(minute,hour));
    c=mix(vec3(.755,.722,.608),vec3(.021,.023,.023),dark);
    c=mix(c,vec3(.47,.042,.024),max(second,1.-smoothstep(.019,.032,rad)));
    c*=1.-.74*smoothstep(.429,.466,rad);
    irradiance=vec3(.704);
    highlight(reflect(-v,n),.086,.164);
  }else if(kind==650){
    vec3 r=reflect(-v,n);
    vec2 p=plane;
    vec3 soilage=tex(patina,p*vec2(1.64,.829));
    float lens=exp(-22.*abs(r.z-.38+.051*(soilage.g-.5)));
    float lintel=exp(-11.*abs(r.z+.13));
    vec2 wire=fract(vec2(p.x+p.y,p.x-p.y)/.024)-.5;
    float wireFade=1.-smoothstep(.212,.852,length(fwidth(p))*42.);
    float grille=max(line(wire.x,.033),line(wire.y,.033))*wireFade;
    float dirt=.082*finish.r+.136*soilage.b+.113*soil;
    c=vec3(.814+.437*soilage.b-.418*grille-.413*lintel-.14*muck);
    spec+=vec3(.077,.086,.093)*lens*(.53+dirt)+vec3(.02,.022,.025)*pow(1.-facing,2.);
    if(uv.x>2.){
      float rebate=1.-smoothstep(.021,.107,min(min(uv.y,1.-uv.y),min(uv.x-3.,4.-uv.x)));
      float wipe=smoothstep(.625,.844,soilage.g+.179*soilage.b);
      coverage=.187+.462*pow(1.-facing,2.)+.081*soilage.b+.226*grille+.091*soil+.099*rebate;
      c*=1.-.273*rebate;
      spec+=vec3(.039,.042,.044)*(wipe*soil+.411*rebate);
      spec+=vec3(.039,.052,.066)*exp(-25.*abs(r.z-.24+.046*(finish.b-.5)));
    }
    highlight(r,.038+.066*dirt,.805);
  }else if(kind==651){
    vec3 weave=tex(carpet,plane*2.41);
    float fold=abs(dot(n,v));
    c=vec3((.489+.632*weave.g+.331*finish.b-.231*muck)*(.712+.442*fold));
    spec+=vec3(.043,.029,.019)*pow(1.-facing,2.);
    highlight(reflect(-v,n),.328,.071);
  }else if(kind==653){
    discard;
  }else if(kind==656){
    vec3 glaze=tex(patina,plane*1.637);
    c=vec3(.892+.146*glaze.g+.114*finish.b-.223*muck);
    c*=1.-vec3(.03,.086,.166)*upkeep.y;
    spec+=vec3(.046,.044,.039)*pow(1.-facing,3.);
    highlight(reflect(-v,n),.045+.038*glaze.r+.041*muck,.45);
  }else if(kind==657){
    vec3 fibre=tex(plaster,plane*vec2(2.612,3.109));
    c=vec3(.791+.248*fibre.g+.139*finish.b-.142*muck);
    c*=1.-vec3(.063,.194,.31)*upkeep.y;
    highlight(reflect(-v,n),.213,.064);
  }else if(kind==658){
    vec3 dust=tex(patina,plane*vec2(1.38,.481));
    float tint=.782+.292*dust.b+.247*finish.b-.12*muck;
    float pane=1.-smoothstep(.338,.524,max(box.x,box.y));
    float fluted=sin(plane.x*313.)*(1.-smoothstep(.012,.049,fwidth(plane.x)));
    c=vec3(tint*(.81+.21*pane+.051*fluted));
    spec+=vec3(.149,.177,.219)*(.53+.47*pane);
    highlight(reflect(-v,n),.116,.152);
  }else if(kind==659){
    float shade=(1.-smoothstep(L.g,.496,box.x))*(1.-smoothstep(.031,.489,box.y));
    outColor=vec4(.023,.017,.007,L.r*shade);
    return;
`
