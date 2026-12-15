// The same contactor heard from the gallery then from the floor. Three
// make/break actions, the heavy release and finally a little air on the
// loose end of the tie. Only the latch and flexible cage parts can move.
export const sortingMotion=`
  // Service machinery uses the same steel and lamp stock as the mail
  // frames. The room clock keeps running off screen and on a replay.
  if(kind==851||kind==854){
    float t=max(0.,background.w);
    int motion=int(uv.x+.5);
    bool lamp=kind==854;
    if(motion==1){
      // The capsule leaves the retainer, then hits the stop at 1.02 s.
      float drop=clamp((t-.186)/.834,0.,1.);
      float hit=max(t-1.02,0.);
      if(lamp)L*=.033+.967*smoothstep(1.02,1.14,t);
      else P.z+=.902*(1.-drop*drop)+.101*abs(sin(hit*19.))*exp(-5.4*hit);
    }else if(motion==2){
      // Inverse of the eight chain contacts at .141*i+.021*i*i.
      float link=clamp((sqrt(.019881+.084*t)-.141)/.042,0.,7.);
      float rest=max(0.,t-2.016);
      if(lamp)L*=1.-.946*smoothstep(1.99,2.13,t);
      else P.z+=min(uv.y,.181*link+.039*sin(16.*rest)*exp(-6.*rest));
    }else if((motion==3||motion==4)&&background.w>=0.){
      // The top vanes lose pressure first. Stagger the release, then
      // seat the stops together on the last contact of the motor.
      float swing=smoothstep(.15+.49*(2.-uv.y),1.71,t);
      float hit=max(t-1.71,0.);
      swing-=.126*abs(sin(hit*18.))*exp(-5.71*hit);
      float a=(motion==4?-1.5708:1.47)*swing;
      mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
      vec2 hinge=vec2(background.y,uv.y);
      P.yz=hinge+turn*(P.yz-hinge);
      N.yz=turn*norm.yz;
    }else if(motion==5&&background.w>=0.){
      // The clock ratchet advances on the same chain as the shutters.
      // A missed tooth can pull both hands backwards in the last bay.
      float link=clamp((sqrt(.019881+.084*t)-.141)/.042,0.,7.);
      float tick=floor(link)+smoothstep(.59,.99,fract(link));
      float settle=max(0.,t-2.016);
      float a=uv.y*(.418879*tick+.076*sin(settle*26.)*exp(-7.*settle));
      mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
      vec2 pivot=vec2(background.x,1.824);
      P.xz=pivot+turn*(P.xz-pivot);
      N.xz=turn*norm.xz;
    }else if(motion==6&&lamp){
      L*=.061+.939*smoothstep(1.47,1.58,t);
    }else if((motion==6||motion==7)&&background.w>=0.){
      // Eight roller contacts telescope as the transfer loses power.
      float link=clamp((sqrt(.019881+.084*t)-.141)/.042,0.,7.);
      if(motion==6)P.y+=uv.y*.21*link;
      else{
        // Westcross. Hold the parcel on its two lower corners even
        // where this piece of the gallery curls into the ceiling.
        float a=-background.z*(1.570796-2.*asin(.2045/.851))*link/7.;
        mat2 turn=mat2(cos(a),sin(a),-sin(a),cos(a));
        vec2 pivot=vec2(background.x,1.54);
        P.xz=pivot+turn*(P.xz-pivot);
        N.xz=turn*norm.xz;
      }
    }else if(motion==8){
      float feed=0.;
      for(int i=0;i<5;i++){
        float start=.04+.25*float(i);
        feed+=.058*smoothstep(start,start+.145,t);
      }
      if(lamp)L*=.071+.929*smoothstep(1.16,1.276,t);
      else P.z+=min(uv.y,.29-feed);
    }
    kind=lamp?21:835;
    local.z=P.z;
    uv=vec2(.5);
  }
  if(kind==848||kind==849||kind==850){
    float t=encounter;
    if(t>.18&&t<5.24){
      float a=mod(t-.18,1.2);
      float on=(smoothstep(.0,.06,a)-smoothstep(.196,.241,a))*(1.-step(3.21,t));
      float slam=max(0.,t-3.25);
      float spring=sin(73.*slam)*exp(-12.*slam);
      float play=.0027*spring*smoothstep(-2.87,-1.69,P.z);
      P.y-=play;
      if(kind==849)P.z-=.0061*on-.0041*spring;
      if(kind==850){
        float drop=max(0.,-1.995-P.z);
        float breath=max(0.,t-3.873);
        float tilt=.091*sin(21.*a)*exp(-6.*a)*(1.-step(3.21,t))+
          .138*sin(21.3*slam)*exp(-3.71*slam)+.211*sin(9.8*breath)*exp(-3.31*breath);
        P.y-=drop*tilt;
        P.z+=drop*.5*tilt*tilt-.0061*on+.0041*spring;
        N=normalize(N+vec3(0.,0.,tilt));
      }
    }
    kind=kind==850?600:835;
  }`
export const sortingShader=`
  }else if(kind==81){
    // Fluted amber acrylic with a small tungsten source behind Fresnel
    // rings. The cold cover still catches a narrow fluorescent reflection.
    vec2 a=uv*vec2(61.,11.);
    vec2 phase=6.283185*a;
    vec2 fine=1.-smoothstep(vec2(.14),vec2(.74),fwidth(a));
    vec2 ribs=cos(phase)*fine;
    vec2 seams=pow(vec2(.5)+.5*sin(phase),vec2(7.))*fine;
    vec3 perturbed=normalize(n+.105*ribs.x*vec3(n.y,-n.x,0.)+vec3(0.,0.,.044*ribs.y));
    float face=max(0.,dot(perturbed,v));
    // Refraction shifts the projected bulb, socket and dish through
    // each prismatic rib. Keep the optically clear centre unobstructed
    // for the original dispatch and delivery sightline checks.
    vec3 o=P-vec3(rampEvent.xy,-1.43);
    vec3 r=refract(-v,perturbed,.881);
    float reach=max(.0,-dot(o.xy,r.xy)/max(.18,dot(r.xy,r.xy)));
    vec3 d=o+r*reach;
    vec2 bx=vec2(-r.y,r.x)*inversesqrt(max(.18,dot(r.xy,r.xy)));
    float side=dot(d.xy,bx);
    float shift=dot(vec2(.031,.024),bx);
    float dish=length(vec2((side-shift)/.057,(d.z-.009)/.052));
    float plug=(1.-smoothstep(.032,.039,abs(side)))*(1.-smoothstep(-.032,-.023,d.z));
    float bulb=length(vec2(side*1.52,d.z-.004));
    float glow=.731+.14*ribs.x+.053*ribs.y-.193*seams.x-.092*seams.y;
    float lamp=exp(-92.*bulb)+.33*exp(-155.*abs(d.z-.004))*pow(face,9.);
    float border=smoothstep(.0,.062,min(uv.y,1.-uv.y));
    float shell=.192+.36*face+.064*uv.y;
    shell*=.56+.44*smoothstep(.74,.97,dish);
    shell+=.284*exp(-17.*abs(dish-.938))+.232*exp(-377.*abs(bulb-.018));
    shell*=1.-.77*plug;
    irradiance=vec3(1.);
    c=vec3(.927,.217,.008)*shell*glow;
    c+=vec3(.13,.076,.032)*seams.x*face;
    c+=flash*(vec3(3.12,.836,.049)*glow*(1.-.26*plug)+lamp*vec3(12.7,6.1,2.1));
    c*=.5+.5*border;
    highlight(reflect(-v,perturbed),.058,.48);
  }else if(kind==82){
    vec2 h=plane*vec2(2.16,4.32);
    h.x+=.5*mod(floor(h.y),2.);
    vec2 joints=abs(fract(h+.5)-.5);
    float mortar=line(joints.x,.008)+line(joints.y,.013);
    float base=P.z+3.2;
    vec3 paint=mix(vec3(.124,.229,.202),vec3(.686,.679,.562),step(1.49,base));
    if(P.z>=0.&&P.z<.92)paint=vec3(.213,.308,.231);
    vec3 fleck=tex(plaster,plane*1.72);
    float spent=.62*abrasion*smoothstep(.674,.861,fleck.r*.76+finish.r*.78);
    float fillet=line(P.z+1.745,.022)+line(P.z-.937,.012);
    c=mix(paint,vec3(.386,.308,.22),spent);
    c*=.71+.36*finish.g+.29*dirt.g-.188*min(1.,mortar)-.111*finish.r;
    c*=1.-.33*exp(-abs(P.z+3.1)*9.)-.375*fillet-.083*muck;
    c*=.881+.19*fleck.g+.048*fleck.b;
    highlight(reflect(-v,n),.167+.129*finish.r,.043);
  }else if(kind==83){
    // Trowelled concrete, old wheel paths and islands of polished wax.
    vec2 h=plane*.529;
    vec2 seams=abs(fract(h+.5)-.5);
    float joint=line(seams.x,.0018)+line(seams.y,.0018);
    vec3 grain=tex(plaster,plane*.62);
    vec3 rough=tex(wear,plane*.31);
    vec2 path=P.xy-rampEvent.xy-vec2(0.,.804);
    float curve=path.x+.007*path.y*path.y;
    float run=abs(abs(curve)-.424);
    float tyre=(1.-smoothstep(.018,.089,run))*(1.-smoothstep(.9,5.3,abs(path.y)));
    float fade=smoothstep(.213,.74,finish.g+.39*rough.r)*(.136*abrasion+.317*soil);
    float broken=smoothstep(.593,.81,.52*grain.g+.43*finish.r+.32*rough.g);
    float patches=.93+.113*hash(floor(h+.5));
    float buff=smoothstep(.31,.76,dirt.g+.13*grain.r);
    c=vec3(.292,.307,.281)*(.595+.44*grain.g+.32*finish.b-.206*finish.r-.273*min(1.,joint));
    c*=patches*(1.-fade*tyre-.166*broken*abrasion-.074*muck);
    vec3 g=normalize(n+vec3((grain.rb-.5)*(.027+.106*finish.r),0.));
    highlight(reflect(-v,g),.08+.197*finish.r+.107*soil,(.036+.131*buff)*(1.-.64*broken));
  }else if(kind==84){
    vec3 grain=tex(wear,plane*1.037);
    float absent=abrasion*smoothstep(.41,.84,.83*finish.r+.41*grain.r+.35*(1.-grain.g));
    c=mix(vec3(.823,.469,.074),vec3(.24,.20,.143),absent);
    c*=.83+.28*finish.g-.31*muck;
    highlight(reflect(-v,n),.117+.149*abrasion,.072);
  }else if(kind==835||kind==836){
    // Worn baked enamel and dull galvanising. Polished flats catch the
    // overhead strip, while chips reveal a darker primer at the edges.
    float coat=kind==835?1.:0.;
    vec3 chip=tex(plaster,plane*vec2(3.71,3.13)+uv*.134);
    vec3 pick=tex(patina,plane*vec2(.991,1.52));
    float rim=1.-smoothstep(.0,.052,edge(.5-box));
    float scar=abrasion*smoothstep(.626,.821,pick.r*.62+chip.r*.57+.175*rim);
    float gloss=smoothstep(.032,.15,L.g+.68*L.r);
    vec3 bend=vec3((pick.rg-.5)*.032,(chip.g-.5)*.024);
    c=vec3(.787+.121*rim+.211*chip.g+.238*finish.g-.141*finish.r-.243*muck);
    c*=mix(vec3(1.),vec3(.571,.402,.228),scar*.93*coat);
    c*=.912+.132*pick.b;
    // At door and handle height some chips cut all the way through
    // the enamel. Let the neutral steel catch the same light as the
    // surrounding paint, preserving a dark scratch of primer around it.
    float bare=abrasion*coat*smoothstep(.725,.831,.46*chip.g+.841*pick.r+.213*rim);
    float zinc=max(L.r,max(L.g,L.b));
    irradiance=mix(irradiance,vec3(.792,.837,.826)*zinc,.897*bare);
    spec=gloss*vec3(.071,.077,.081)*(.31+scar)*pow(1.-facing,3.);
    if(flash>0.){
      vec3 beam=vec3(rampEvent.xy,-1.43)-P;
      float d2=dot(beam,beam);
      float spot=max(.0,dot(reflect(-v,n),beam)*inversesqrt(.001+d2));
      spec+=vec3(.121,.044,.009)*flash*pow(spot,18.)/(.21+d2);
    }
    highlight(reflect(-v,normalize(n+bend)),.061+.073*coat+.061*soil,(.306-.124*coat+.227*scar+.1*bare)*(.27+.73*gloss));
  }else if(kind==837||kind==845){
    vec3 grain=tex(plaster,plane*vec2(.51,7.36));
    vec3 fibre=tex(wear,plane*vec2(1.1,13.4));
    float lip=1.-smoothstep(.0,.062,edge(.5-box));
    c=vec3(.691+.421*grain.g+.23*fibre.g-.172*finish.r-.169*muck);
    c+=lip*(.092+.147*abrasion)*vec3(1.,1.05,1.18);
    c*=.89+.209*fibre.g;
    highlight(reflect(-v,n),.147+.092*soil,.091);
  }else if(kind==838){
    // Stencilled canvas. The warp, the print and their wear follow the
    // changing circumference of the bag up into the gathered neck.
    vec2 cloth=uv*vec2(4.,4.9777778);
    vec2 threads=cloth*vec2(423.,346.);
    vec2 weave=sin(6.283185*threads)*(1.-smoothstep(vec2(.126),vec2(.72),fwidth(threads)));
    vec3 fuzz=tex(plaster,cloth*2.7);
    vec3 crease=tex(wear,cloth*vec2(2.83,.91));
    float ink=.0;
#ifdef NTW_PRINT
    ink=1.-texture(printed,uv).r;
#endif
    float printWear=.88-.36*abrasion*fuzz.r-.17*finish.r;
    float grit=.69+.46*fuzz.g+.181*crease.g-.33*finish.r-.35*muck;
    c=vec3(grit*(1.+.118*weave.x+.118*weave.y-.067*weave.x*weave.y));
    c*=1.-printWear*ink;
    // The thin spring mesh cannot occlude the whole fluorescent field.
    // Its nearest wires only register on cloth pressed against the gate.
    vec2 d=P.xy-rampEvent.xy-vec2(0.,.804);
    vec2 gap=vec2(.476,.791)-abs(d);
    float reach=min(gap.x,gap.y);
    vec2 periods=vec2(d.x+.48,d.y+.794)/(vec2(.08727,.0934)*(1.+.18*max(vec2(0.),gap.yx)));
    float crosswire=(P.z+2.739+1.6*reach)/.106;
    vec2 grid=vec2(gap.x<gap.y?periods.y:periods.x,crosswire);
    vec2 filterWidth=.038+.75*fwidth(grid)+max(.006,reach)*1.46;
    vec2 wire=1.-smoothstep(.0*grid,filterWidth,abs(fract(grid+.5)-.5));
    float pressure=(.34-.18*min(1.,fwidth(grid.y)))*(1.-smoothstep(.01,.187,reach))*step(-.01,reach);
    c*=1.-pressure*max(wire.x,wire.y);
    spec=vec3(.027,.024,.021)*pow(1.-facing,3.)*smoothstep(.0,.31,L.g);
  }else if(kind==839){
    float roll=1.-.241*pow(1.-facing,2.);
    float end=1.-smoothstep(.0,.076,min(uv.y,1.-uv.y));
    c=vec3(roll*(1.-end*(.074+.312*upkeep.y))*(.996+.004*sin(628.319*seconds)));
  }else if(kind==840){
    vec3 grain=tex(plaster,plane*3.1);
    c=vec3(.804+.247*finish.b+.171*grain.g-.21*finish.r-.172*muck);
    highlight(reflect(-v,n),.14+.068*abrasion,.069);
  }else if(kind==841){
    float layer=P.z*119.+.13*sin(plane.x*93.)+.663*finish.g;
    float detail=1.-smoothstep(.18,.87,fwidth(layer));
    float tone=hash(vec2(floor(layer),floor(P.x*.3)));
    float slit=1.-smoothstep(.021,.161,abs(fract(layer)-.41));
    c=vec3(.863+.24*finish.g-.136*muck);
    float stack=fract(P.z*47.+.244*finish.g);
    c*=.93+.131*tone-detail*(.38*slit+.09*tone);
    c*=1.-.236*line(stack-.49,.042);
    c*=mix(vec3(1.),vec3(.923,.891,.79),step(.72,tone));
    c*=.839+.167*smoothstep(.0,.11,uv.y);
  }else if(kind==842){
    vec3 kraft=tex(plaster,plane*2.96+uv*.156);
    float tuck=1.-smoothstep(.0,.032,edge(.5-box));
    c=vec3(.729+.413*kraft.g+.228*finish.g-.216*finish.r-.192*muck);
    c*=1.-.163*tuck-.07*abrasion*kraft.r;
    highlight(reflect(-v,n),.23,.019);
  }else if(kind==843||kind==846){
    vec3 cloth=tex(wear,plane*2.31);
    c=vec3(.731+.312*cloth.g+.243*finish.g-.148*muck);
    c*=1.-.157*smoothstep(.42,.78,finish.r);
    highlight(reflect(-v,n),.145+.063*soil,kind==843?.123:.052);
  }else if(kind==844){
    // Wired fire glass in the dispatch gallery. Integrate wire width
    // before sampling so the view from the floor never crawls.
    vec2 grid=vec2(plane.x+P.z,plane.x-P.z)*31.2;
    vec2 pixel=max(fwidth(grid),vec2(.001));
    vec2 mid=fract(grid)-.5;
    vec2 metal=max(vec2(0.),min(vec2(.013),mid+.5*pixel)-max(vec2(-.013),mid-.5*pixel))/pixel;
    metal=mix(metal,vec2(.026),smoothstep(vec2(.16),vec2(.61),pixel));
    float wire=max(metal.x,metal.y);
    float border=1.-smoothstep(.0,.026,edge(.5-box));
    float haze=soil*(.198*dirt.r+.277*muck+.421*finish.r);
    vec3 ray=reflect(-v,normalize(n+.008*(finish.gbr-.5)));
    vec3 glow=sheen(ray,.051+.138*haze);
    vec3 pane=mix(vec3(.101,.137,.119),vec3(.345,.421,.38),smoothstep(-.046,.241,ray.z));
    float fog=.173+.384*pow(1.-facing,4.)+.24*haze+.191*border;
    outColor=vec4(mix(pane+glow*1.13,vec3(.056,.067,.053),wire*.76),clamp(fog+.34*glow.g+.459*wire,.0,.87));
    return;
  }else if(kind==852){
    float fold=fract(P.z*12.7),d=fold-.5;
    float rolled=.24*exp(-19.*abs(d));
    float seam=line(d,.043);
    vec3 wiped=tex(wear,plane*vec2(.73,.41));
    float ding=smoothstep(.56,.84,wiped.r*.67+.67*finish.r)*abrasion;
    c=vec3(.79+.227*finish.g+.246*wiped.g-.197*muck-.327*seam-.25*ding);
    c*=1.-.197*exp(-abs(P.z+3.03)*2.6);
    vec3 bend=normalize(n+vec3(0.,0.,sign(d)*rolled));
    highlight(reflect(-v,bend),.13+.078*finish.r,.196);
  }else if(kind==853){
    // Long polished tracks in the curved steel, grime retained along
    // the folded edges. Tiny high frequency scratches fade with distance.
    vec3 scuff=tex(wear,uv*vec2(3.77,.487)+plane*.19);
    vec3 cut=tex(plaster,uv*vec2(6.31,.91));
    float hem=min(uv.x,1.-uv.x);
    float rub=1.-smoothstep(.06,.388,abs(uv.x-.466-.109*scuff.r));
    float seam=1.-smoothstep(.0,.046,hem);
    float grit=smoothstep(.363,.824,scuff.r*.772+cut.r*.452+seam*.251);
    float abrasionMask=.87+.24*scuff.g+.132*finish.g-.234*grit*soil;
    float strike=sin(uv.x*1423.+cut.g*.92);
    float fine=1.-smoothstep(.0,.72,fwidth(uv.x)*226.);
    c=vec3(abrasionMask*(.819+.137*rub+.088*cut.g-.283*seam-.36*muck+.052*fine*strike));
    vec3 g=normalize(n+vec3((scuff.r-.5)*.021,(cut.g-.5)*.065+fine*.018*strike,(cut.r-.5)*.035));
    spec=vec3(.036,.039,.037)*(.67+.39*rub)*pow(1.-facing,3.);
    highlight(reflect(-v,g),.094+.11*grit+.104*finish.r,.197+.147*rub-.083*grit);
  }else if(kind==847){
    float band=uv.y*4.;
    c=vec3(.861+.233*dirt.g-.321*muck-.24*finish.r);
    c*=1.-.343*line(fract(band)-.5,.112);
    highlight(reflect(-v,n),.19,.095);
`
