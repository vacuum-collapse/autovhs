// A brass return flap, sewn reference volume and single turning leaf.
// Act clocks offset the shader's encounter time, keeping all movement
// anchored to the actual stop even after an unusually long approach.
export const libraryVS=`
  if(kind==248){
    float angle=1.374*smoothstep(.74,1.23,encounter)*(1.-smoothstep(2.49,3.24,encounter));
    float t=max(0.,encounter-3.24);
    angle+=.057*sin(33.*t)*exp(-17.*t);
    vec2 h=uv;
    mat2 swing=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
    P.yz+=swing*h-h;
    N.yz=swing*N.yz;
    kind=31;
  }else if(kind>=249&&kind<=252){
    float age=clamp((encounter-1.19)/1.09,0.,1.);
    float travel=.444*mix(age*age,1.-(1.-age)*(1.-age),.407);
    float t=max(0.,encounter-2.28);
    float settle=sin(38.*t)*exp(-15.*t);
    P.y-=travel-.007*settle;
    P.z+=.0031*settle;
    if(kind==251)kind=31;
    if(kind==252)kind=129;
  }else if(kind==257){
    float age=encounter-195.68;
    float press=smoothstep(-.105,0.,age)*(1.-smoothstep(.013,.218,age));
    P.z-=.026*press;
    kind=242;
  }else if(kind==259){
    if(encounter<195.68)P.z-=.008;
    kind=129;
  }else if(kind==253){
    // Describe the leaf by arc length. The fold moves from the fore
    // edge towards the stitching, and the trailing corner straightens
    // later than the head. No scale animation or image-space curl.
    float turn=smoothstep(193.12,194.94,encounter);
    float wave=sin(turn*3.14159265);
    float leaf=uv.x*.169;
    float bend=(.77+uv.y*.27)*wave;
    float a=3.116*turn+wave*(.193-.28*uv.y);
    float theta=a+uv.x*bend;
    float u=.5*(theta-a);
    float radial=leaf*(1.-u*u/6.+u*u*u*u/120.);
    P.x+=radial*cos(a+u)-leaf;
    P.z+=radial*sin(a+u);
    N=vec3(-sin(theta),.044*wave,cos(theta));
  }
`

export const libraryShader=`
  }else if(kind==240){
    // Fine-grained marble aggregate. A worn coat of wax is interrupted
    // by saw cuts and light scatter in the larger hard white fragments.
    vec2 h=local.xy;
    vec2 tie=fract(h/.613+.5)-.5;
    float seam=max(line(tie.x,.0021),line(tie.y,.0021));
    float plate=hash(floor(h/.613));
    vec3 chips=tex(ceiling,h*3.74);
    vec3 fleck=tex(carpet,h*1.697);
    float stain=tex(wear,h*vec2(.159,.066)).r;
    float speck=smoothstep(.626,.734,.71*fleck.g+.34*chips.g);
    c=vec3(.409+.41*fleck.g+.382*chips.g+.139*plate+.33*speck+.134*finish.g);
    c*=1.-.386*seam-.25*muck-.114*stain*abrasion;
    float polish=.43+.416*finish.g-.376*stain*abrasion;
    vec3 B=normalize(n+vec3((fleck.rg-.5)*.021,0.));
    float cover=smoothstep(.019,.213,L.g)*(1.-.59*muck);
    highlight(reflect(-v,B),.086-.042*polish,(.419+.61*polish)*(1.-.69*seam)*cover);
    spec=vec3(.028,.026,.021)*pow(1.-facing,3.)*cover;
    if(abs(P.z)<.002)polished=cover*(.587+.539*polish);
  }else if(kind==241){
    // Rubbed painted plaster, broken down more at low level.
    vec2 h=abs(n.z)>.64?local.xy:vec2(dot(local.xy,vec2(n.y,-n.x)),P.z);
    vec3 bond=tex(plaster,h*vec2(.351,.412));
    float wash=tex(wear,h*vec2(.341,.121)).g;
    float low=1.-smoothstep(.041,.926,P.z);
    c=vec3(.558+.412*bond.g+.139*finish.b+.216*wash);
    c*=1.-.429*muck*(.61+.62*low)-.157*finish.r;
    highlight(reflect(-v,n),.187,.051*(1.-.73*muck));
  }else if(kind==242||kind==247){
    // Quarter-sawn oak. Offset the ray figure and varnish pits at each
    // stave. Brass rail highlights survive well into the dark turns.
    bool flatFace=abs(n.z)>.58;
    vec2 h=flatFace?local.xy:vec2(dot(local.xy,vec2(n.y,-n.x)),P.z);
    bool flooring=flatFace&&uv.x>1.3;
    float stave=.5,pin=0.;
    if(flooring&&uv.x>12.){
      // Narrow oak flooring. On the helix, follow the carpenter's
      // curved setting-out line around the inside handrail.
      if(uv.x>30.){
        vec2 radial=P.xy-rampEvent.xy;
        float angle=atan(radial.x,-radial.y);
        if(angle<0.)angle+=6.2831853;
        h=vec2(length(radial),angle*7.);
      }
      float col=floor(h.x/.126);
      float offset=hash(vec2(col,.413));
      float size=1.114+.614*offset;
      vec2 cut=vec2(h.x/.126,(h.y+1.717*offset)/size);
      stave=hash(floor(cut));
      vec2 join=fract(cut+.5)-.5;
      pin=max(line(join.x,.0087),line(join.y,.00092));
      h=fract(cut)*vec2(.126,size)+vec2(stave*1.418,stave*5.113);
    }else if(flooring){
      // Five narrow blocks to each square. Adjacent modules reverse
      // the ray figure and catch light on opposite sides of the grain.
      vec2 cut=(uv-vec2(4.,12.))/.392;
      vec2 q=floor(cut+.5);
      vec2 p=fract(cut+.5)-.5;
      if(mod(q.x+q.y,2.)> .5)p=p.yx;
      float board=floor((p.x+.5)*5.);
      stave=hash(q+vec2(.269,.858)*board);
      pin=max(line(fract((p.x+.5)*5.)-.5,.005),line(fract(p.y)-.5,.001));
      h=p*.392+vec2(3.12*stave,8.557*stave);
    }
    vec2 grain=h*vec2(1.48,.232);
    grain.x+=.018*sin(4.87*h.y+2.42*h.x)+.076*(finish.g-.51);
    vec3 rings=tex(patina,grain);
    float pores=tex(carpet,grain*vec2(.627,.124)).r;
    float ribbon=sin(grain.x*128.+3.28*rings.g+.544*rings.b);
    float crack=1.-smoothstep(.012,.311,abs(ribbon-.336));
    float seam=flooring?pin:0.;
    c=vec3(.437+.545*rings.g+.613*pores+.052*ribbon-.079*crack);
    c*=1.-.416*seam-.118*finish.r-.193*muck+.193*(stave-.5);
    float gloss=.313+.628*rings.g-.441*muck;
    highlight(reflect(-v,n),.144-.075*gloss,(.162+.21*gloss)*smoothstep(.019,.127,L.g));
    if(abs(P.z)<.002)polished=.323+.624*gloss;
    spec+=vec3(.043,.031,.023)*pow(1.-facing,3.);
    spec*=smoothstep(.019,.127,L.g);
    if(kind==247){
      vec2 distanceToShade=(uv-.5)*vec2(1.77,.836);
      float on=smoothstep(96.917,96.99,encounter);
      float spread=exp(-dot(distanceToShade,distanceToShade)*7.46);
      irradiance+=vec3(2.35,1.91,.891)*spread*on;
    }
  }else if(kind==243){
    // Slotted acoustic grilles above the continuous stacks.
    vec2 grid=uv*vec2(28.,38.);
    float slots=line(fract(grid.x)-.5,.256)*line(fract(grid.y)-.5,.393);
    slots=mix(slots,.397,smoothstep(.23,1.,fwidth(grid.x)));
    c=vec3(.676+.224*finish.b+.213*finish.g-.619*slots-.174*muck);
    highlight(reflect(-v,n),.117,.134*(1.-slots));
  }else if(kind==244){
    // Convex sewn spines. Their joint, bands and library label follow
    // each individual volume, including a volume leaning on its neighbour.
    float id=floor(uv.x+.03125);
    vec2 b=vec2(clamp((uv.x-id)/.9375,0.,1.),uv.y);
    float roll=hash(vec2(id,.348));
    float cloth=tex(carpet,plane*vec2(2.13,1.64)).g;
    float spine=1.-smoothstep(.267,.53,abs(b.x-.5));
    float hinge=line(abs(b.x-.5)-.368,.022);
    float strip=max(line(b.y-.883,.012),line(b.y-.201,.014));
    float edgeLight=1.-smoothstep(.003,.073,min(b.y,1.-b.y));
    float brass=strip*(.43+.56*step(.61,roll));
    float plate=step(.214,roll)*line(b.y-.131,.062)*line(b.x-.5,.417);
    float thin=hash(vec2(id,floor(b.y*53.)));
    float text=line(fract(b.y*53.)-.5,.244)*line(b.x-.5,.167+.168*thin);
    text*=step(.537,b.y)*step(b.y,.796)*step(.322,thin);
    float tag=plate*(.951-.759*line(fract(b.y*24.)-.5,.217));
    c=vec3(.557+.531*cloth+.42*spine-.196*hinge-.346*edgeLight);
    c*=1.-.24*finish.r-.221*muck;
    spec=vec3(.764,.591,.329)*(.125*brass+.129*text+.335*tag)*smoothstep(.004,.089,L.g);
    highlight(reflect(-v,n),.194,.096*(.274+.726*spine));
  }else if(kind==245||kind==253){
    vec2 q=uv;
    if(kind==253&&!gl_FrontFacing)q.x=1.-q.x;
    float edgeDist=min(min(q.x,1.-q.x),min(q.y,1.-q.y));
    float ruled=line(fract(q.y*26.)-.5,.033)*step(.084,q.y)*step(q.y,.841);
    float col=line(q.x-.154,.002)*step(.072,q.y)*step(q.y,.919);
    float margin=max(line(q.y-.877,.005),line(q.y-.893,.002));
    vec3 fibre=tex(patina,q*vec2(1.76,.39));
    c=mix(vec3(.943,.915,.827),vec3(.274,.402,.517),clamp(max(max(ruled,col),margin),0.,1.));
    c*=.758+.267*fibre.g+.194*finish.b-.149*muck;
    c*=.823+.166*smoothstep(.003,.063,edgeDist);
    if(kind==253){
      float a=smoothstep(193.12,194.94,encounter);
      float tilt=sin(a*3.14159265);
      c*=1.-tilt*(.33+.36*(1.-q.x));
    }
  }else if(kind==246){
    // The thin glass near the rolled lip transmits more of the bulb.
    // Thicker shoulders read deeper green, even when the light is out.
    float now=smoothstep(96.917,96.99,encounter);
    float on=uv.x<1.5?now:uv.x<3.5?1.:0.;
    float u=mod(uv.x,2.);
    float edgeLight=1.-smoothstep(.064,.511,abs(u-.5));
    float low=1.-smoothstep(.013,.997,n.z);
    float lit=on*(.497+.503*edgeLight)*(.463+.537*low);
    c=mix(vec3(.012,.049,.021),vec3(.118,.663,.269),lit);
    c*=.802+.311*finish.g+.127*finish.b;
    if(uv.y>1.5)c=mix(vec3(.101,.094,.084),vec3(2.31,1.973,1.2),on);
    irradiance=vec3(1.);
    highlight(reflect(-v,n),.037,.619);
    spec+=vec3(.043,.079,.049)*pow(1.-facing,2.);

  }else if(kind==249||kind==250){
    float linen=tex(carpet,plane*2.381).g;
    if(kind==250){
      float edgeInk=line(fract(local.z*126.)-.5,.118);
      c=vec3(.854+.292*linen-.217*edgeInk-.138*finish.r);
    }else{
      c=vec3(.548+.752*linen+.146*finish.g-.13*muck);
      highlight(reflect(-v,n),.126,.161);
    }
    irradiance*=.241+.791*smoothstep(1.22,2.14,encounter);
  }else if(kind==254){
    float fillet=line(fract(uv.x*13.)-.5,.039);
    float fabric=tex(diffuser,uv*vec2(2.074,1.29)).g;
    c=vec3(.734+.319*fabric+.128*finish.g-.121*muck-.149*fillet);
    spec=vec3(.093,.143,.162)*(.812+.341*fabric-.164*fillet);
    highlight(reflect(-v,n),.098,.147);
    if(uv.x>2.){
      // Narrow lead cames follow the radius of patterned roof lights.
      vec2 p=uv-8.;
      float d=length(p);
      float az=atan(p.y,p.x)*.15915494;
      float radial=line(fract(az*36.+.5)-.5,.036);
      float ring=line(fract(d*4.3+.5)-.5,.032);
      float lead=clamp(max(ring,radial),0.,1.);
      float frost=tex(diffuser,p*.947).g;
      float cloud=.74+.337*frost+.131*finish.g-.081*finish.r;
      spec=vec3(.183,.243,.291)*(.597+.41*exp(-.157*d*d))*cloud*(1.-.938*lead);
      c*=1.-.92*lead;
    }
  }else if(kind==157&&uv.x<3.5){
    // The small aluminium wall clock at the circulation desk.
    vec2 q=uv*2.-1.;
    float radius=length(q);
    float angle=atan(q.x,q.y)/6.2831853;
    float index=line(sin(angle*37.6991118),.087)*step(.752,radius)*step(radius,.948);
    float tick=line(sin(angle*188.49556),.092)*step(.887,radius)*step(radius,.957);
    float second=floor(seconds),minute=47.+second/60.;
    float a=minute*.104719755,b=(11.+minute/60.)*.523598776;
    float hand=line(dot(q,vec2(cos(a),-sin(a))),.023)*step(-.105,dot(q,vec2(sin(a),cos(a))))*step(radius,.725);
    float hour=line(dot(q,vec2(cos(b),-sin(b))),.043)*step(-.095,dot(q,vec2(sin(b),cos(b))))*step(radius,.519);
    float s=second*.104719755;
    float red=line(dot(q,vec2(cos(s),-sin(s))),.009)*step(-.23,dot(q,vec2(sin(s),cos(s))))*step(radius,.786);
    c=mix(vec3(.883,.848,.737),vec3(.054,.051,.041),max(max(index,tick),max(hand,hour)));
    c=mix(c,vec3(.415,.014,.006),max(red,1.-smoothstep(.045,.054,radius)));
    c*=1.-.36*smoothstep(.84,1.,radius);
    highlight(reflect(-v,n),.07,.23);
  }else if(kind==258){
    float turn=smoothstep(193.12,194.94,encounter);
    float wave=sin(turn*3.14159265);
    float centre=rampEvent.x+rampEvent.z*1.548;
    float bend=(.77+uv.y*.27)*wave;
    float a=3.116*turn+wave*(.193-.28*uv.y)+.5*bend;
    float reach=.169*cos(a)+.082*wave;
    float shadow=smoothstep(-.019,.004,P.x-centre)*smoothstep(-.018,.037,centre+reach-P.x);
    float attached=exp(-106.*abs(P.x-centre));
    c=vec3(.891+.198*finish.g-.081*finish.r);
    c*=1.-.52*attached-.34*shadow*wave;
  }else if(kind==256){
    float age=clamp((encounter-1.19)/1.09,0.,1.);
    float travel=.444*mix(age*age,1.-(1.-age)*(1.-age),.407);
    vec2 pad=(uv-.5)*vec2(.495,.474);
    vec2 q=abs(pad-vec2(.006,.398-travel))-vec2(.096,.126);
    float shadow=length(max(q,vec2(0.)));
    float wool=tex(carpet,pad*4.613).g;
    c=vec3(.513+.921*wool+.079*finish.g-.179*muck);
    c*=1.-.537*exp(-shadow*46.)-.19*exp(-shadow*115.);
    c*=1.-.323*exp(-29.*max(0.,edge(.5-box)));
  }else if(kind==255){
    float cell=tex(diffuser,uv).g;
    c=vec3(.763+.491*cell+.289*finish.g);
    c*=1.-.24*muck-.128*finish.r;
    highlight(reflect(-v,n),.087,.132);
`
