// The steel and mosaic use dimensions in metres. Only the rubbers and
// shallow ribbing are filtered away before reaching a single pixel.
export const mallVS=`
  if(kind==1018){
    float age=max(0.,background.w);
    if(uv.y<0.){
      float pull=1.-pow(1.-clamp((age+.37)/2.386,0.,1.),1.52);
      P.z=min(2.096,P.z+1.173*(1.-pull));
    }else{
      float t=clamp(age/5.617,0.,1.);
      float loose=1.-smoothstep(0.,1.44,point.z);
      P.x+=.204*sin(2.766*age)*t+.121*loose*sin(3.837*age);
      P.y+=.148*sin(3.114*age)*t+.09*loose*sin(4.041*age);
      P.z+=uv.y*(1.-pow(1.-t,1.443))+.071*t*sin(3.37*age);
      L*=1.+.37*t;
    }
    kind=int(uv.x+.5);uv=vec2(.5);
  }
  if(kind==332){
    float index=floor(uv.y/3.+.5);
    vec2 h=uv-vec2(0.,3.*index);
    float elapsed=floor(seconds)+smoothstep(.955,1.,fract(seconds));
    float angle=6.28318530718*elapsed/(index<0.?-60.:index<.5?43200.:index<1.5?3600.:60.);
    mat2 motion=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
    P.xz+=motion*h-h;
    kind=20;
  }
  if(kind==336){
    float v=mod(uv.y,2.);
    float age=encounter;
    float fan=.51+.49*sin(.863*seconds+11.7*uv.x+.532*v);
    float t=max(0.,age-(uv.y>1.5?193.31:1.961));
    float wind=.008*fan+.014*sin(7.*t)*exp(-1.6*t);
    P.x-=(1.-v)*wind;
    P.y+=(1.-v)*wind*.64;
    uv.y=v;
  }
  if(kind==338){
    // Feed the emulsion around a circular pin. Paper already outside
    // the machine can rock for a moment when the drive train releases.
    float s=clamp((encounter-193.62)/1.22,0.,1.);
    float feed=.236*(.77*s+.23*s*s*(3.-2.*s));
    float d=feed-.059-.181*uv.y;
    float theta=clamp(d/.018,0.,1.57079633);
    float below=max(0.,d-.028274334);
    float hang=clamp(below/.1487,0.,1.);
    float t=max(0.,encounter-194.84);
    float bend=hang*(.047+.076*hang+.096*exp(-5.3*t)*sin(20.1*t));
    P.y-=min(0.,d)+.018*sin(theta)+below*sin(bend)+.0023*(2.*uv.x-1.)*(2.*uv.x-1.)*hang;
    P.z-=.018*(1.-cos(theta))+below*cos(bend);
    N=vec3(.118*(.5-uv.x)*hang,-sin(theta+bend),cos(theta+bend));
  }
`

export const mallShader=`
  }else if(kind==320){
    // Quartz aggregate tiles, interrupted by polished copper strips
    // and a border in a second stone. The extra coordinate chooses the
    // setter's bond without shifting the floor joints under a landing.
    float bond=floor((uv.x+30.)/64.);
    vec2 h=uv-vec2(64.*bond,0.);
    vec2 size=bond==0.?vec2(.61,.305):bond==2.?vec2(.61):vec2(.458);
    vec2 cut=h/size;
    float band=0.,secondary=0.,metal=0.;
    if(bond==0.){
      // Alternating long blocks and small dark inlays along the
      // main promenade. A large inlaid square frames the crossing.
      vec2 b=abs(h);
      float rim=max(b.x,b.y*.756);
      band=max(line(b.x-4.423,.15),line(rim-3.508,.138));
      secondary=line(b.x-4.094,.039)+line(rim-3.187,.038);
      metal=max(line(rim-3.342,.0031),line(b.x-4.264,.0036));
      cut.x+=.5*mod(floor(cut.y),2.);
    }else if(bond==1.){
      float frame=abs(fract(h.y/12.366+.5)-.5)*12.366;
      float rim=max(abs(h.x),frame);
      float diamond=abs(h.x)+frame;
      band=max(line(abs(h.x)-4.351,.222),line(diamond-3.435,.304));
      secondary=line(rim-2.519,.094)+line(abs(h.x)-4.81,.056);
      metal=line(diamond-3.094,.0051);
    }else if(bond==2.){
      float border=min(abs(abs(h.x)-4.576),abs(fract(h.y/9.76+.5)-.5)*9.76);
      band=1.-smoothstep(.119,.136,border);
      secondary=line(border-.304,.043);
      metal=line(border-.181,.0051);
    }
    vec2 id=floor(cut),joint=fract(cut+.5)-.5;
    float slab=hash(id);
    vec2 b=fract(cut)*size+vec2(slab*3.1,hash(id.yx+.151)*4.7);
    vec3 chips=tex(ceiling,b*3.628),grain=tex(carpet,b*1.41);
    vec3 stone=tex(patina,b*vec2(.693,1.289));
    float bed=tex(wear,b*.686+vec2(.469,.121)).g;
    float speck=smoothstep(.563,.765,.472*chips.g+.641*grain.g);
    float seam=max(line(joint.x,.00187/size.x),line(joint.y,.00179/size.y));
    float gleam=max(line(joint.x-.005,.0015),line(joint.y-.005,.0015));
    float fleck=.23*stone.g+.309*grain.g+.33*chips.g+.167*speck;
    float varied=.687+.564*slab-.112*slab*slab;
    if(bond<3.&&slab<.029)secondary=max(secondary,.527*(1.-band));
    c=vec3(.497+fleck+.124*bed-.03*finish.r)*varied;
    c*=mix(vec3(1.),vec3(.237,.446,.423),band);
    c*=mix(vec3(1.),vec3(.614,.403,.369),min(1.,secondary));
    c=mix(c,vec3(1.38,1.03,.451),metal);
    c*=1.-.582*seam-.228*muck-.137*abrasion*(1.-bed)+.147*gleam;
    c+=vec3(.149,.067,.041)*smoothstep(.774,.819,stone.g)*grain.b;
    float clear=smoothstep(.014,.152,L.g)*(1.-.63*muck);
    float smoothness=.465+.413*stone.b-.273*bed*abrasion;
    float polish=(.839+.741*smoothness)*(1.-.917*seam);
    vec3 B=normalize(n+vec3((grain.rg-.5)*.021,0.));
    highlight(reflect(-v,B),.053-.039*smoothness+.029*abrasion,polish*clear*(.946+.51*metal));
    spec=vec3(.037,.036,.034)*pow(1.-facing,3.)*clear;
    // Occluded fragments still reflect the space above them. Sheltered
    // tiles directly beneath a counter have the same finish as the aisle.
    polished=polish*(1.-.27*muck-.174*abrasion);
  }else if(kind==321){
    vec3 coat=tex(plaster,plane*vec2(.317,.433));
    float roll=tex(wear,plane*vec2(.412,.157)).g;
    c=vec3(.641+.424*coat.g+.133*finish.b+.159*roll);
    c*=1.-.283*muck-.124*finish.r;
    if(uv.x< -48.)polished=.643*(1.-.54*abrasion);
    highlight(reflect(-v,n),.176,.062*(1.-.83*muck));
  }else if(kind==322){
    // Saw-cut composite stone on the fascia and on the piers.
    vec2 h=abs(n.z)>.67?local.xy:vec2(dot(local.xy,vec2(-n.y,n.x)),P.z);
    vec2 cut=h/vec2(.624,.417);
    vec2 j=fract(cut+.5)-.5;
    float seal=max(line(j.x,.0021),line(j.y,.0028));
    // The fountain coping is cut to length and mitred at its ends.
    if(uv.x>1.5)seal=1.74*line(abs(uv.x-2.5)-.5,.0031);
    float tile=hash(floor(cut));
    vec3 flake=tex(carpet,h*2.568);
    vec3 chips=tex(ceiling,h*3.125);
    float large=tex(wear,h*vec2(.607,.397)).g;
    float speck=smoothstep(.629,.783,.66*flake.g+.472*chips.g);
    c=vec3(.449+.378*flake.g+.239*chips.g+.257*large+.156*tile+.327*speck);
    c*=1.-.373*seal-.231*muck-.125*finish.r;
    highlight(reflect(-v,n),.083+.083*abrasion,.297*(1.-seal)*smoothstep(.023,.132,L.g));
  }else if(kind==323){
    // Painted runners and pinholes in an acoustic lay-in panel.
    vec2 h=local.xy/vec2(1.216,.608);
    vec2 q=fract(h+.5)-.5;
    float bar=max(line(q.x,.0078),line(q.y,.0156));
    float pin=max(line(q.x-.009,.0016),line(q.y-.018,.0032));
    vec2 holes=local.xy/.018;
    float hole=(1.-smoothstep(.057,.139,length(fract(holes)-.5)))*(1.-smoothstep(.106,.557,fwidth(holes.x)));
    vec3 plasterDust=tex(ceiling,local.xy*.873);
    float panel=hash(floor(h));
    c=vec3(.581+.616*plasterDust.g+.137*panel-.289*hole);
    c=mix(c,vec3(.764+.21*finish.g),bar);
    c*=1.-.397*pin-.201*finish.r-.177*muck;
  }else if(kind==324){
    // Pearly north light. Collection of dust at the uphill edge of
    // each sash is visible even through the semi-opaque interlayer.
    vec2 sash=fract(uv+.5)-.5;
    float seam=max(line(sash.x,.0086),line(sash.y,.0061));
    float rim=min(abs(sash.x),abs(sash.y));
    vec3 streak=tex(wear,uv*vec2(.183,.751));
    float drip=tex(patina,uv*vec2(.08,1.376)).b;
    float fog=tex(plaster,uv*vec2(.116,.097)).g;
    float grime=(1.-smoothstep(.008,.127,rim))*(.061+.471*soil+.124*streak.g);
    c=vec3(.733+.284*fog+.146*streak.g+.132*drip+.063*hash(floor(uv)));
    c*=1.-.82*seam-.667*grime-.159*muck;
  }else if(kind==325||kind==326){
    float grooves=uv.x*116.;
    float rib=line(fract(grooves+.5)-.5,.187);
    rib=mix(rib,.374,smoothstep(.137,.759,fwidth(grooves)));
    float light=line(fract(grooves+.247)-.5,.096);
    light=mix(light,.192,smoothstep(.14,.81,fwidth(grooves)));
    float joint=line(uv.y-.012,.012);
    float edgeLight=1.-smoothstep(.041,.114,edge(.5-box));
    float yellow=1.-smoothstep(.009,.013,.5-box.x);
    vec3 brushed=tex(wear,plane*vec2(2.676,.213));
    vec3 ray=reflect(-v,n);
    float glint=.5+.5*ray.z;
    c=vec3(.596+.283*finish.g+.296*brushed.g+.126*glint);
    c=mix(c,vec3(1.531,1.111,.154),yellow);
    c*=1.-.643*rib-.43*joint+.207*light-.229*edgeLight-.247*muck;
    if(kind==326)c*=.65+.299*uv.y;
    highlight(ray,.097+.068*abrasion,.434*(1.-.844*rib)*smoothstep(.032,.197,L.g));
    spec+=vec3(.029,.032,.037)*pow(1.-facing,3.);
  }else if(kind==327){
    // Vitrified mosaics. Each sheet is set out from the centre of the
    // basin so the joints meet across the fan of paving triangles.
    bool bed=n.z>.72;
    float design=floor(uv.x*.125+.5);
    vec2 h=bed?uv-vec2(design*8.,0.):vec2(dot(local.xy,vec2(n.y,-n.x)),P.z-.00164);
    vec2 q=h/.052;
    vec2 j=fract(q+.5)-.5;
    float cut=max(line(j.x,.028),line(j.y,.028));
    float edge=max(line(j.x-.048,.014),line(j.y-.048,.014));
    float tile=hash(floor(q));
    float face=mix(tile,.5,smoothstep(.33,1.14,length(fwidth(q))));
    float slick=0.;
    vec3 chips=tex(ceiling,h*2.176);
    c=vec3(.579+.643*face+.217*chips.g+.243*edge);
    if(bed){
      vec2 centre=(floor(q)+.5)*.052;
      float radius=length(centre);
      // A restrained cream and ochre inlay around the distributor.
      float gold=1.-smoothstep(.021,.044,abs(radius-.716));
      float pearl=1.-smoothstep(.026,.05,abs(radius-.814));
      float petal=abs(abs(centre.x)-abs(centre.y));
      float diamond=min(min(abs(centre.x),abs(centre.y)),petal*.707);
      if(design>.5)c*=mix(vec3(1.),vec3(3.83,1.746,.745),gold);
      if(design>1.5){
        float spur=1.-smoothstep(.138,.165,diamond+abs(radius-.983)*.64);
        c*=mix(vec3(1.),vec3(5.41,2.754,1.681),max(pearl,spur));
      }
      // A shallow puddle has contracted around the copper casting.
      // Wicking leaves a damp band beyond the reflecting surface.
      vec3 film=tex(wear,h*vec2(.764,.578)+.451);
      vec3 trace=tex(patina,h*.297+.124);
      float bank=length(h*vec2(.9,1.184))-1.071-.794*(trace.g-.47)
                -.631*(film.g-.491)-.211*(finish.b-.472)-.066*(chips.g-.53);
      slick=1.-smoothstep(-.036,.022,bank);
      float damp=1.-smoothstep(.018,.19,bank);
      c*=1.-.327*damp-.076*slick;
      c*=1.-soil*(.187+.284*trace.r)*(1.-slick);
      polished=mix(.143*(1.-cut),1.47,slick);
      // The moist boundary is broken by individual mosaic edges. A
      // grazing glint follows the meniscus without filling the drain.
      float meniscus=1.-smoothstep(.0,.034,abs(bank));
      float grazing=pow(1.-facing,2.);
      float exposed=smoothstep(.011,.09,L.g);
      vec3 shine=vec3(.143,.197,.229)*exposed*grazing;
      spec+=shine*(.429*meniscus+(.178+.39*film.b)*slick);
    }else{
      // Lime leaches through the grout below the old water level.
      float level=P.z-.258+.014*(chips.g-.53)+.021*(finish.b-.52);
      float salt=(1.-smoothstep(.0,.034,abs(level)))*(.112+.397*upkeep.y+.357*soil);
      c=mix(c,vec3(4.16,2.361,1.591),salt);
      c*=1.-(.219+.387*soil)*(1.-smoothstep(.002,.026,abs(level+.037)));
    }
    c=mix(c,vec3(3.59,2.203,1.483)*(1.-.46*slick),cut);
    c*=1.-.419*muck-.196*finish.r;
    vec3 normal=normalize(n+vec3((chips.rg-.5)*(.038-.03*slick),0.));
    highlight(reflect(-v,normal),mix(.051+.076*abrasion,.017,slick),.693*(1.-cut)+.462*slick);
  }else if(kind==328){
    // Slatted aluminium shutters. A lapped hook at each joint leaves
    // a dark line with a highlight grazing its lower edge.
    vec2 h=abs(n.z)>.583?local.xy:vec2(local.x+local.y,P.z);
    float pitch=h.y/.0637;
    float u=fract(pitch),fall=1.-smoothstep(.216,.814,fwidth(pitch));
    float fw=max(.002,fwidth(pitch));
    vec2 a=pitch-.5*fw+vec2(.066,-.084);
    vec2 b=a+fw,w=vec2(.132,.086);
    vec2 aa=((floor(b)-floor(a))*w+min(fract(b),w)-min(fract(a),w))/fw;
    float seam=aa.x,hem=aa.y;
    float flute=sin(6.283*u)*fall;
    c=vec3(.886+.278*finish.b-.626*seam+.199*hem-.142*flute);
    c*=1.-.301*muck-.151*finish.r;
    vec3 ray=reflect(-v,normalize(n+vec3(0.,0.,.122*flute)));
    highlight(ray,.091+.067*abrasion,.376*smoothstep(.013,.18,L.g));
  }else if(kind==329&&uv.x>1.5){
    // A diamond mesh is cast into the panes of the passage doors. The
    // wire loses contrast when its pitch drops below two tape samples.
    vec2 h=(uv-vec2(2.5,.5))*vec2(.212,.789);
    vec2 grid=vec2(h.x+h.y,h.y-h.x)/.033;
    vec2 stripe=fract(grid+.5)-.5;
    float wire=max(line(stripe.x,.017),line(stripe.y,.017));
    wire=mix(wire,.064,smoothstep(.216,.769,length(fwidth(grid))));
    vec3 ray=reflect(-v,n);
    float wipe=tex(wear,h*vec2(2.56,.815)).g;
    c=vec3(.098,.121,.113)*(.733+.588*wipe-.234*muck);
    c=mix(c,vec3(.016,.017,.017),wire);
    coverage=clamp(.17+.37*pow(1.-facing,3.)+.512*wire+.143*muck,.11,.803);
    highlight(ray,.087+.261*muck,.318);
  }else if(kind==329){
    vec3 ray=reflect(-v,normalize(n+.007*(finish.gbr-.5)));
    float fog=.38*muck+.14*soil+.029*finish.b;
    float rim=1.-smoothstep(.0,.017,edge(.5-box));
    float angle=pow(1.-facing,4.);
    float high=smoothstep(-.123,.43,ray.z);
    float band=exp(-abs(ray.z-.117)*11.);
    c=mix(vec3(.055,.078,.067),vec3(.359,.418,.427),high);
    c+=vec3(.11,.087,.054)*band+.136*fog;
    c*=1.-.47*rim;
    // Only one cabinet has a live reflected camera. For distant glass,
    // intersect the ray with a simplified section through the mall.
    // The nearest pier, return lip and soffit move at different rates as
    // the camera crosses the frontage. The shop remains visible behind.
    float column=0.;
    if(abs(n.x)>.7){
      vec2 loc=P.xy-rampEvent.xy;
      float deck=P.z>4.?4.26:0.;
      float depth=4.46/max(.098,abs(ray.x));
      vec2 hit=vec2(loc.y,P.z-deck)+depth*ray.yz;
      float y=abs(hit.x);
      float gap=min(min(abs(y-4.77),abs(y-11.54)),abs(y-20.67));
      float soft=.024+.009*depth;
      float arch=(1.-smoothstep(3.55,3.8,hit.y))*smoothstep(-.133,.176,hit.y);
      float below=1.-smoothstep(-.286,.103,hit.y);
      column=(1.-smoothstep(.203,.237+soft,gap))*arch;
      vec3 walk=mix(vec3(.137,.112,.083),vec3(.053,.054,.047),arch);
      walk+=vec3(.091,.058,.032)*band*arch;
      walk+=vec3(.193,.187,.153)*column*(.96-.53*gap);
      walk+=vec3(.029,.03,.021)*below*line(fract(y*.151+.5)-.5,.049);
      float lintel=1.-smoothstep(.086,.176+soft,abs(hit.y-3.54));
      float curb=1.-smoothstep(.023,.076+soft,abs(hit.y-.25));
      walk+=vec3(.174,.169,.149)*lintel;
      walk*=1.-.467*curb;
      float roof=smoothstep(3.67,4.27,hit.y)*smoothstep(.083,.337,ray.z);
      float sash=1.-smoothstep(.016,.047+soft*.17,abs(fract(hit.x*.338+.5)-.5));
      walk=mix(walk,vec3(.336,.397,.407)*(1.-.429*sash),roof);
      c=(walk+.094*fog)*(1.-.62*rim);
    }
    coverage=clamp(.119+.507*angle+.223*fog+.128*rim+.073*column,.071,.843);
    highlight(ray,.054+.187*fog,.771);
  }else if(kind==330){
    // Brushed and tinted aluminium. A dark floor, amber shopfronts
    // and the broad cool roof are visible across the rolled sections.
    vec3 ray=reflect(-v,n);
    float band=1.-smoothstep(.0,.114,abs(ray.z-.097));
    float roof=smoothstep(.339,.723,ray.z);
    vec3 streak=tex(wear,vec2(plane.x*2.87,plane.y*.216));
    c=vec3(.482+.273*streak.g+.127*finish.g-.234*finish.r);
    c*=.623+.426*abs(ray.z)-.277*band+.316*roof-.137*muck;
    float clear=smoothstep(.012,.124,L.g);
    spec=vec3(.106,.119,.133)*roof*clear+vec3(.067,.041,.023)*band*clear;
    spec+=vec3(.059,.057,.044)*pow(1.-facing,3.);
    highlight(ray,.071+.094*abrasion,(.783+.232*streak.g)*clear);
    if(uv.x>1.5){
      vec3 draw=tex(wear,plane*vec2(4.436,47.73));
      vec3 grease=tex(patina,plane*vec2(5.631,14.61));
      float brush=.584+.39*draw.g+.26*grease.b;
      float rubbed=smoothstep(.456,.762,draw.r+.316*grease.g)*abrasion;
      float sheen=(.142+.631*upkeep.x)*(1.-.39*rubbed);
      c*=brush*(1.-.267*soil*grease.r);
      spec+=vec3(.113,.094,.069)*sheen*brush*max(0.,-ray.y);
      spec+=vec3(.193,.208,.229)*line(uv.y-.621,.036)*(.51+.49*draw.g);
      c+=.229*rubbed;
    }
  }else if(kind==331&&uv.x>1.5){
    // Reach through the guide roller, then swing into the light. The
    // shadow softens at each new distance from the edge of the strip.
    float feed=clamp((encounter-193.62)/1.22,0.,1.);
    float d=.236*(.77*feed+.23*feed*feed*(3.-2.*feed))-.059;
    float theta=clamp(d/.018,0.,1.57079633);
    float below=max(0.,d-.028274334);
    float t=max(0.,encounter-194.84);
    float bend=.123+.096*exp(-5.3*t)*sin(20.1*t);
    float tip=.018*(1.-cos(theta))+below*cos(bend);
    float gap=max(.002,uv.y+max(0.,.839-P.z)*sin(bend));
    float cone=.0017+.149*gap;
    float side=abs(uv.x-3.-gap*.056)-.023;
    float depth=.857-P.z-.417*gap;
    float reach=max(side,max(depth-tip,-depth));
    float density=(1.-smoothstep(-cone,cone,reach))*smoothstep(.0,.017,d);
    outColor=vec4(.012,.009,.006,density*(.544-.262*smoothstep(.011,.096,gap)));
    return;
  }else if(kind==331){
    vec3 rail=tex(patina,plane*vec2(1.91,.73));
    float polish=.378+.53*rail.b-.272*rail.r;
    c=vec3(.733+.417*rail.g+.174*dirt.g-.253*muck);
    spec=vec3(.034,.033,.031)*(.22+.78*polish)*pow(1.-facing,2.);
    highlight(reflect(-v,n),.128-.059*polish,.093+.257*polish);
  }else if(kind==333){
    vec2 h=vec2(plane.x*1.61,plane.y*.136);
    float boards=1.;
    if(uv.x< -48.){
      // Long staves with mismatched end joints run across the shops.
      vec2 b=vec2((uv.x+64.)/.134,uv.y/1.524);
      b.y+=hash(vec2(floor(b.x),13.1));
      float tint=hash(floor(b));
      h+=vec2(.788,.961)*tint;
      vec2 j=fract(b+.5)-.5;
      float joint=max(line(j.x,.0083),line(j.y,.00079));
      boards=(.773+.452*tint)*(1.-.63*joint);
      polished=(.866+.141*tint-.571*joint)*(1.-.46*abrasion);
    }
    h.x+=.024*sin(plane.y*2.45+plane.x)+.073*finish.g;
    vec3 stain=tex(patina,h);
    float grain=sin(h.x*154.+3.28*stain.g+.45*stain.b);
    float pore=tex(carpet,h*vec2(.583,.142)).g;
    c=vec3(.516+.316*stain.g+.586*pore+.069*grain-.231*stain.r);
    c*=boards*(1.-.157*muck-.184*finish.r);
    highlight(reflect(-v,n),.081+.058*stain.r,.237);
  }else if(kind==334){
    float seam=line(fract(uv.x*5.+.5)-.5,.0049);
    vec3 cloth=tex(carpet,uv*vec2(3.43,2.91));
    c=vec3(.737+.381*cloth.g-.185*seam-.171*finish.r);
    c*=.936+.063*sin(62.83*uv.x+.431*sin(uv.y*8.15));
    highlight(reflect(-v,n),.288,.081);
  }else if(kind==335){
    vec2 h=vec2(local.x+local.y*.6,P.z+.837*local.y)/.098;
    vec2 j=fract(h+.5)-.5;
    float band=max(line(j.x,.126),line(j.y,.126));
    float check=line(j.x,.126)*line(j.y,.126);
    float thread=max(line(j.x-.21,.011),line(j.y-.21,.011));
    vec3 textile=tex(carpet,plane*3.67);
    c=vec3(.637+.691*textile.g-.167*finish.r);
    c*=1.-.326*band-.267*check-.121*muck;
    c+=vec3(.627,.489,.233)*thread;
    c+=.173*pow(1.-facing,3.);
  }else if(kind==336||kind==337){
    float shutter=smoothstep(2.086,2.106,encounter)*(1.-smoothstep(2.122,2.363,encounter));
    if(P.y>rampEvent.y)shutter=0.;
    if(kind==336){
      float hem=1.-smoothstep(.007,.023,.5-box.y);
      float stitch=line(abs(uv.y-.5)-.482,.00086);
      stitch*=.783+.217*cos(uv.x*533.);
      float stripe=tex(wear,uv*vec2(4.532,.374)).g;
      float seam=1.-smoothstep(.012,.034,.5-box.x);
      float weave=tex(carpet,uv*vec2(1.776,4.173)).g;
      c=vec3(.571+.764*weave+.079*finish.b-.134*finish.r);
      c*=1.-.251*hem-.173*seam-.131*muck+.208*stitch;
      c*=.849+.326*stripe+.124*upkeep.y*(.64-uv.y);
      c+=.047*pow(1.-facing,2.);
      float scatter=.063+.079*pow(1.-facing,2.);
      float through=(1.-.53*hem)*(.64+.36*uv.y);
      spec=vec3(.71,.843,1.08)*(scatter*.216+shutter*through*.219);
      highlight(reflect(-v,n),.242,.039);
    }else{
      c=vec3(.871+.173*finish.g+.149*finish.b-.24*muck);
      irradiance+=shutter*vec3(1.107,1.23,1.41);
      highlight(reflect(-v,n),.173,.094);
    }
  }else if(kind==338){
    // The four exposures are crops of a single still of the first
    // court, developed from the room mesh. Keep its slight warm cast,
    // a paper rebate and a little variation between chemistry baths.
    vec2 h=vec2(uv.x,fract(uv.y*4.));
    float index=floor(uv.y*4.);
    vec2 crop=(h-.5)*vec2(.749,1.053)+.5;
    crop.x+=.006*sin(index*18.927);
    vec2 sampleAt=clamp(crop,.002,.998);
    vec2 pitch=vec2(.793,.504)/vec2(textureSize(monitorMap,0));
    vec3 plate=texture(monitorMap,sampleAt).rgb*.66;
    plate+=.17*(texture(monitorMap,sampleAt+pitch).rgb+texture(monitorMap,sampleAt-pitch).rgb);
    float reb=1.-smoothstep(.381,.409,max(abs(h.x-.5),abs(h.y-.5)*.877));
    float grain=hash(floor(uv*vec2(121.,468.))) -.5;
    vec3 print=vec3(.042,.035,.029)+plate*plate*vec3(.981,.902,.791);
    print*=1.027+.086*grain-.019*index-.137*dot(h-.5,h-.5);
    c=mix(vec3(.977,1.,.992),print,reb);
    c*=.976+.031*grain-.034*finish.g;
    c*=1.-.236*line(abs(uv.x-.5)-.498,.0039);
    spec+=vec3(.041,.062,.078)*pow(1.-facing,4.);
    // The recessed strip catches a little light from its own sign.
    irradiance+=vec3(.336,.348,.316)*(1.-.39*smoothstep(.844,1.,uv.y));
    highlight(reflect(-v,n),.045,.14);
  }else if(kind==339){
    // Gilt lining, interleaved folded ribbons and a small sun in the
    // top field. Deliberately faded, especially at the stitched edge.
    vec2 h=(uv-.5)*vec2(1.,2.74);
    float ribbon=abs(fract(h.y-abs(h.x)*.91+h.x*.19)-.5);
    float sun=length(h-vec2(-.167,.863));
    float trim=max(line(abs(h.x)-.469,.009),line(abs(h.y)-1.316,.012));
    float weave=tex(carpet,uv*vec2(.994,2.648)).g;
    vec3 silk=mix(vec3(.371,.047,.061),vec3(.118,.132,.197),smoothstep(.032,.463,ribbon));
    silk=mix(silk,vec3(.064,.217,.207),1.-smoothstep(.147,.164,ribbon));
    silk=mix(silk,vec3(.971,.581,.217),max(trim,line(ribbon-.226,.017)));
    silk=mix(silk,vec3(.993,.723,.344),1.-smoothstep(.121,.139,sun));
    c=silk*(.844+.426*weave-.203*finish.r+.154*trim);
    irradiance+=vec3(.196,.164,.143);

`
