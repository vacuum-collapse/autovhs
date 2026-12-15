// Keep timing tied to the same 72 Hz encounter clock as footsteps.
// Per-vertex hinge distance is continuous. The two integer parts are
// the call time in half ticks and the angle and spring constant.
export const cinemaVS=`
  if(kind>=460&&kind<=479){
    local=point;
    if(kind==462||kind==464||kind==477){
      bool stub=kind==477;
      float code=floor(uv.y);
      float phi=floor(code/32.)/192.;
      float rise=(mod(code,32.)+64.)/144.;
      float start=floor(uv.x)/144.+(abs(phi)>1.?121.6:36.);
      float age=max(0.,encounter-start),t=max(0.,age-rise);
      float a=1.214*(1.-cos(1.57079633*min(1.,age/rise)));
      a-=.104*exp(-8.14*t)*abs(sin(t*22.18));
      vec2 axis=vec2(sin(phi),cos(phi));
      mat2 rot=mat2(cos(a),sin(a),-sin(a),cos(a));
      vec2 arm=fract(uv)-vec2(.19,.191);
      vec2 slip=stub?vec2(.132*smoothstep(.57,1.356,age/rise),0.):vec2(0.);
      vec2 stepP=rot*(arm-slip)-arm;
      P.xy+=axis*stepP.x;P.z+=stepP.y;
      vec2 perp=vec2(dot(norm.xy,axis),norm.z);
      vec2 stepN=rot*perp-perp;
      N.xy+=axis*stepN.x;N.z+=stepN.y;
      L*=.93+.26*max(0.,N.z);
      kind=stub?478:kind-1;
      uv=vec2(.5);
    }
    if(kind==470){
      // The top carriers start first. The leading edge bunches into
      // deeper folds while the bottom braid drags behind then settles.
      bool second=uv.y>1.5;
      float below=uv.y-(second?2.:0.);
      float age=encounter-(second?124.64:72.62)-.153*below;
      float open=smoothstep(.0,2.52,age);
      float coast=max(.0,age-2.52);
      float sway=.077*below*sin(7.7*coast)*exp(-2.039*coast);
      float pull=uv.x*open+sway*sign(uv.x);
      float billow=.092*sin(4.*uv.x+2.6*age)*sin(3.14159265*open)*below;
      vec2 across=second?vec2(0.,-gameBall.z):vec2(1.,0.);
      vec2 axis=vec2(-across.y,across.x);
      P.xy+=across*pull+axis*billow;
      P.z+=.028*below*sin(3.14159265*open);
      N.xy+=across*dot(norm.xy,across)*(3.847*open);
      L*=1.-.337*(1.-abs(dot(norm.xy,across)))*open;
      uv.y=below;
      kind=469;
    }
    if(kind==473){
      // Clear lettering on a timed leader. The ink goes through the
      // same aperture as the photographed rings, including gate weave.
      float tick=floor(24.*(encounter-(energy.y>.5?126.57:74.67)));
      if(abs(energy.x-4.+floor(tick/24.))>.22)P.z-=180.;
      vec2 j=(fract(71.043*sin(vec2(1.397,9.442)*tick+.226))-.5)*.0035;
      vec2 across=energy.y>.5?vec2(0.,-gameBall.z):vec2(1.,0.);
      P.xy-=across*j.x*energy.z;P.z-=j.y*energy.z;
      L=vec3(.022,.019,.016);
      kind=129;
    }
    if(kind==475||kind==476){
      bool lesson=kind==475;
      float run=seconds;
      if(lesson&&story.y>=.534)run-=story.y-.534;
      bool dial=uv.y>3.;
      float rate=uv.y>1.?1.374:2.276;
      vec2 q=vec2(uv.x,uv.y-(dial?4.:uv.y>1.?2.:0.));
      float a=run*rate*(lesson?1.13:gameBall.z);
      if(dial)a=.10471976*gameBall.z*(floor(seconds)+smoothstep(.871,.972,fract(seconds)));
      mat2 wheel=mat2(cos(a),sin(a),-sin(a),cos(a));
      vec2 change=wheel*q-q;
      if(lesson){P.yz+=change;N.yz=wheel*N.yz;}
      else {P.xz+=change;N.xz=wheel*N.xz;}
      if(!dial)uv=vec2(16.+q.x,q.y);
      kind=465;
    }
    // Dim the lamps in the house only. Leave enough power on the aisle
    // and stair lights to see the nosings at the edge of each step.
    if(kind>=460&&kind<=471&&point.y>=8.56&&point.y<26.54&&abs(point.x-gameBall.x)<10.391){
      float down=smoothstep(72.,73.47,encounter)*(1.-.66*smoothstep(79.4,81.79,encounter));
      float spill=smoothstep(74.38,74.77,encounter)*(1.-smoothstep(77.73,78.67,encounter));
      L*=vec3(1.)-.682*down+vec3(.14,.226,.32)*spill*max(0.,norm.y+.28);
    }
  }`

export const cinemaFS=`
  }else if(kind==460){
    // Woven broadloom with a small two-colour diamond and a stripe at
    // each change of nap. Wear pulls the fine detail out of the pile.
    float family=floor(uv.y*.01);
    vec2 rug=family>1.?vec2(uv.x,uv.y-100.*family):local.xy;
    vec2 p=rug*vec2(3.9,4.16);
    vec2 d=abs(fract(p)-.5);
    float r=d.x+d.y;
    float aa=1.-smoothstep(.19,.63,max(fwidth(p.x),fwidth(p.y)));
    float motif=line(r-.467,.022)+.43*line(r-.37,.018);
    float dotP=1.-smoothstep(.036,.073,length(d));
    float thread=tex(carpet,rug*.638).g;
    float scuff=smoothstep(.431,.812,finish.r+.267*finish.g)*abrasion;
    float leaf=1.-smoothstep(.043,.061,length(vec2(d.x+d.y-.129,min(d.x,d.y)*1.46)));
    float key=.813*motif+.7*dotP+.384*leaf;
    if(family>3.5){
      // A paired circular shell and a narrow woven return.
      vec2 k=fract(p*vec2(1.,.51));
      float a=length(k-vec2(.5,.26)),b=length(k-vec2(.5,.74));
      key=.681*line(min(a,b)-.221,.015)+.344*line(abs(a-b)-.291,.02)
        +.462*(1.-smoothstep(.049,.081,min(a,b)));
    }else if(family>2.5){
      float bud=tex(brocade,rug*vec2(1.48,1.31)).g;
      key=.104*motif+.169*dotP+.736*bud;
    }
    float gold=mix(.174,key,aa);
    c=vec3(.633+.681*thread+.217*finish.g-.17*muck);
    c*=1.+vec3(1.13,1.56,1.911)*gold*(1.-.42*scuff);
    c+=.11*pow(1.-facing,3.8);
  }else if(kind==461){
    vec2 p=vec2(local.x+.773*local.y,local.z-.31*local.y);
    vec3 nap=tex(carpet,p*2.59);
    float mark=tex(patina,p*vec2(1.572,3.16)).g;
    float worn=abrasion*smoothstep(.47,.821,.64*mark+.407*nap.g+.213*finish.r);
    float plush=pow(1.-facing,2.61);
    float rib=p.x*896.+7.6*mark;
    float glint=.036*sin(rib)*(1.-smoothstep(.72,3.8,fwidth(rib)));
    c=vec3(.814+.583*nap.g+.317*mark-.14*muck+glint);
    c+=vec3(.66,.814,.976)*plush+.218*worn;
    if(uv.x>3.5){
      // Small woven check. The repeat follows the physical length of
      // the throw over the back of the upholstered seat.
      vec2 at=vec2(uv.x-4.,uv.y/.124)*1.62;
      vec2 stripe=abs(fract(at)-.5);
      float fine=max(max(fwidth(at.x),fwidth(at.y)),.009);
      vec2 bar=smoothstep(vec2(.18-fine),vec2(.18+fine),stripe);
      vec2 warp=1.-smoothstep(vec2(.023-fine),vec2(.023+fine),abs(stripe-.282));
      float ink=.5*(bar.x+bar.y);
      vec3 yarn=mix(vec3(.067,.253,.194),vec3(.764,.114,.083),ink);
      yarn*=1.-.56*bar.x*bar.y-.35*(1.-bar.x)*(1.-bar.y);
      yarn=mix(yarn,vec3(.913,.738,.339),.76*max(warp.x,warp.y));
      float twill=sin((at.x+at.y)*108.3)*(1.-smoothstep(.013,.052,fine));
      c*=yarn*(1.12+.128*twill);
    }else if(uv.x>1.5){
      vec2 pad=abs(uv-vec2(2.5,.5));
      vec2 q=pad-.25;
      float tuft=exp(-dot(q,q)*356.);
      float join=line(pad.y,.0047)+.31*line(q.x,.0057);
      float piping=line(max(pad.x,pad.y)-.489,.004);
      c*=1.-.268*tuft-.341*join-.244*piping;
    }
    highlight(reflect(-v,n),.439,.013+.021*plush);
  }else if(kind==463){
    vec2 p=abs(n.z)>.63?local.xy:plane;
    vec3 pore=tex(patina,p*vec2(1.561,4.396));
    float cut=p.y*1134.+11.*pore.b+6.*pore.g;
    float detail=1.-smoothstep(1.,5.,fwidth(cut));
    float mar=.14*muck+.074*finish.r;
    c=vec3(.739+.289*pore.b+.223*pore.g+.062*sin(cut)*detail-mar);
    highlight(reflect(-v,n),.105+.078*pore.g+.083*abrasion,.143);
  }else if(kind==465){
    float grime=finish.r+.27*finish.g;
    float chip=abrasion*smoothstep(.545,.768,grime);
    vec3 fleck=tex(patina,plane*vec2(3.46,4.662));
    c=vec3(.814+.217*fleck.g+.19*fleck.b-.117*muck+.191*chip);
    float edgeLight=pow(1.-facing,4.);
    vec3 ray=reflect(-v,normalize(n+.022*(fleck-.5)));
    highlight(ray,.167+.043*chip,.193);
    c+=.236*edgeLight;
    if(uv.x>15.){
      // Circumferential machining catches light on the swaged reel.
      vec2 q=vec2(uv.x-16.,uv.y);
      float t=length(q)*1217.;
      float groove=(1.-smoothstep(.731,2.859,fwidth(t)))*sin(t);
      float swipe=pow(abs(dot(ray.xy,vec2(.893,.45))),41.)+pow(abs(ray.z),56.);
      c*=1.+.094*groove+.169*swipe;
      spec+=vec3(.052,.047,.041)*swipe;
      highlight(ray,.099+.047*fleck.g,.289);
    }
  }else if(kind==466){
    vec3 thread=tex(carpet,plane*1.72);
    vec2 holes=fract(plane/.018)-.5;
    float pin=1.-smoothstep(.065,.14,length(holes));
    float fine=1.-smoothstep(.003,.018,max(fwidth(plane.x),fwidth(plane.y)));
    float edges=1.-smoothstep(.001,.036,edge(.5-box));
    c=vec3(.624+.441*thread.g+.271*finish.g-.247*edges-.108*muck);
    c*=1.-.431*mix(.033,pin,fine);
    if(uv.x>1.5){
      vec2 p=vec2(uv.x*16.,uv.y*8.);
      vec2 h=abs(fract(p)-.5);
      float radius=max(max(h.x,h.y),.724*(h.x+h.y));
      float aa=max(.02,.48*max(fwidth(p.x),fwidth(p.y)));
      float slot=smoothstep(.351-aa,.351+aa,radius);
      float bound=smoothstep(.0,.093,min(uv.y,1.-uv.y));
      c=vec3(.817+.402*thread.g-.12*muck);
      c*=1.-bound*(1.-slot)*.883;
    }
    highlight(reflect(-v,n),.297,.043);
  }else if(kind==467){
    // Terrazzo landing with paired brass setting strips.
    vec2 p=plane/.603,k=abs(fract(p+.5)-.5);
    float cut=max(line(k.x,.0037),line(k.y,.0037));
    vec3 grit=tex(carpet,plane*1.52);
    float chip=smoothstep(.513,.67,grit.r+.23*finish.g);
    float tile=hash(floor(p));
    c=vec3(.73+.34*grit.b+.146*tile+.348*chip-.156*muck);
    c*=1.-.531*cut;
    highlight(reflect(-v,n),.071+.12*finish.b+.068*abrasion,.187*(1.-cut));
    polished=.823-.62*cut;
  }else if(kind==468){
    vec3 coat=tex(patina,plane*vec2(.447,.64));
    vec3 scab=tex(plaster,vec2(plane.x*.186,clamp(.984-.264*abs(local.z),.067,.961)));
    float loss=abrasion*smoothstep(.581,.769,scab.r*.23+finish.r+.15*coat.g);
    c=vec3(.741+.187*coat.g+.24*scab.g+.129*scab.b-.155*muck-.098*loss);
    highlight(reflect(-v,n),.34,.039);
  }else if(kind==469){
    float fade=smoothstep(.869,1.,uv.y);
    vec2 q=vec2(abs(uv.x),uv.y*5.47);
    vec3 velvet=tex(carpet,q*vec2(1.93,2.381));
    float damask=tex(brocade,q/vec2(.676,.728)).r;
    float braid=line(uv.y-.961,.0046)+.52*line(uv.y-.947,.0021);
    float sheen=pow(1.-facing,2.2);
    c=vec3(.829+.452*velvet.g+.164*velvet.b+.231*damask+.632*sheen-.21*muck);
    c*=1.+vec3(.521,1.775,1.037)*braid-.177*fade;
    highlight(reflect(-v,n),.369,.039*sheen);
  }else if(kind==471){
    vec3 grain=tex(patina,plane*1.581);
    c=vec3(.647+.374*facing+.153*grain.g-.169*muck);
  }else if(kind==472){
    // Blank acetate, gate weave and the double-ring clock of a
    // projection leader, generated at 24 frames per second.
    bool second=uv.x>1.5;
    vec2 v0=uv-vec2(second?2.:0.,0.);
    float age=encounter-(second?126.57:74.67);
    float tick=floor(24.*age);
    vec2 j=(fract(71.043*sin(vec2(1.397,9.442)*tick+.226))-.5)*.0035;
    vec2 q=(v0-.5)*vec2(1.85,1.)+j;
    float radius=length(q);
    float rotor=fract(tick/24.);
    float angle=fract(atan(q.x,q.y)/6.28318531);
    float wipe=1.-smoothstep(rotor-.002,rotor+.002,angle);
    float lines=max(line(q.x,.00192),line(q.y,.00192));
    float rings=line(radius-.371,.0046)+line(radius-.336,.0051);
    float border=1.-smoothstep(.012,.019,edge(.5-abs(v0-.5)));
    float on=smoothstep(-.18,.016,age)*(1.-smoothstep(3.92,4.286,age));
    float mark=1.-smoothstep(3.98,4.,age);
    float emulsion=tex(patina,q*vec2(.84,1.37)+tick*.027).r;
    float film=.846-.403*wipe-.632*lines+.518*rings-.931*border;
    film*=.927+.075*emulsion+.061*hash(vec2(tick,21.7));
    float scratches=line(q.x-.414-.004*sin(tick*.113),.00068);
    float stain=.96+.084*finish.g-.11*muck;
    float cone=1.-.396*dot(q,q);
    c=vec3(.221,.206,.183)*stain;
    c+=vec3(1.016,.973,.919)*cone*on*max(.027,mark*film-.132*scratches);
  }else if(kind==474){
    vec3 r=reflect(-v,n);
    float spot=pow(abs(dot(r.xy,vec2(.526,.85))),54.);
    float rubbed=abrasion*smoothstep(.43,.68,finish.g+.078*finish.r);
    float glint=pow(abs(r.z),43.)+spot+.75*pow(abs(r.y),66.);
    c=vec3(.881+.342*finish.g-.223*muck);
    c*=1.+.367*glint-.279*rubbed;
    highlight(r,.061+.081*finish.g,.273);
    spec+=vec3(.143,.086,.041)*glint*(1.-rubbed*.5);
  }else if(kind==478){
    vec3 pulp=tex(patina,plane*vec2(3.38,3.11));
    c=vec3(.772+.236*pulp.b+.179*pulp.g-.126*finish.r-.058*muck);
    if(uv.x>1.5){
      vec2 p=uv-vec2(2.,0.);
      float side=min(p.x,1.-p.x),bite=length(vec2(2.*side,p.y-.5));
      float tooth=abs(fract(p.y*26.)-.5)*.009;
      if(side<tooth||bite<.031)discard;
      // Weak repeating security print and a rubbed hand stamp.
      vec2 q=vec2(1.969*p.x-.21*p.y,p.y);
      vec2 oval=fract(q*vec2(3.43,6.12))-.5;
      float echo=line(length(oval)-.359,.029);
      vec2 stamp=vec2(2.*(p.x-.617),p.y-.763);
      float r=length(stamp);
      float crest=line(r-.177,.005)+line(r-.142,.004);
      float body=abs(stamp.y+.321*stamp.x);
      float bar=(1.-smoothstep(.004,.012,abs(body-.039)))*(1.-smoothstep(.071,.098,r));
      float loss=smoothstep(.204,.53,pulp.r+.107*finish.g);
      c*=1.-.067*echo;
      c*=vec3(1.)-.317*(crest+bar)*vec3(.42,.968,.837)*(.35+.61*loss);
    }
    highlight(reflect(-v,n),.232,.026);
  }else if(kind==479){
    // Integrate the part of the viewing ray inside the projection throw.
    // Back faces only, so the cone still reads from inside the beam.
    if(dot(n,v)>0.)discard;
    vec3 origin=vec3(gameBall.x,gameBall.y-.112,3.361);
    vec3 b=local-origin,e0=b+eye-P;
    b.y/=17.06;e0.y/=17.06;
    b=vec3(b.x/L.x,(b.z-b.y*(L.z-origin.z))/L.y,b.y);
    e0=vec3(e0.x/L.x,(e0.z-e0.y*(L.z-origin.z))/L.y,e0.y);
    vec4 lo=vec4(e0.xy,-e0.xy)-e0.z;
    vec4 hi=vec4(b.xy,-b.xy)-b.z;
    vec4 along=max(vec4(0.),lo)/max(vec4(.00001),lo-hi);
    float enter=max(max(along.x,along.y),max(along.z,along.w));
    float lengthIn=dist*clamp(1.-enter,0.,1.);
    float mid=mix(e0.z,b.z,.5+.5*clamp(enter,0.,1.));
    float strength=smoothstep(74.49,74.73,encounter)*(1.-smoothstep(78.62,79.18,encounter));
    float amount=.016*lengthIn*exp(-1.26*mid)*strength*(.66+.89*soil);
    outColor=vec4(.817,.783,.669,min(.359,amount));
    return;
`


// This branch lives in the existing assembly-hall screen material.
export const portableFS=`
    // 18 fps. At the gate the picture stops before the film buckles.
    // The amber emulsion blisters in several places. Clear acetate
    // progressively lets light straight through, then the shutter drops.
    float age=story.y;
    float field=floor((seconds-max(.0,age-.534))*18.);
    float weave=hash(vec2(field,15.))-.5;
    float stuck=smoothstep(.494,.557,age);
    vec2 k=uv-.5;
    vec2 drift=vec2(.004*weave,.003*sin(field*6.2));
    vec2 projected=uv+drift+vec2(.001,.021)*stuck;
    float tear=0.,charred=0.,amber=0.,pearl=0.,bend=0.;
    if(age>.487){
      vec2 p=(uv-vec2(.384,.613))*vec2(1.33333,1.);
      vec3 grain=tex(patina,uv*2.628+vec2(.173,.521));
      vec3 gel=tex(patina,uv*.686);
      vec2 b=p+.112*(gel.rg-.5)+.063*(grain.rg-.5);
      b.y+=.037*sin(15.*b.x+.918)+.036*sin(4.4*b.x);
      float body=length(b*vec2(.754,1.462));
      float side=length((b-vec2(.231,-.184))*vec2(1.49,.918))+.066;
      float spur=length((b-vec2(-.212,-.167))*vec2(1.72,.811))+.127;
      float scar=min(body,min(side,spur));
      float run=smoothstep(.515,1.278,age)*.647;
      float lift=run-scar-.123*(gel.b-.5)-.046*(grain.r-.517);
      float warp=smoothstep(-.194,-.019,lift)*(1.-smoothstep(.0,.109,lift));
      vec2 edgeDir=normalize(b+vec2(.011));
      bend=warp*smoothstep(.514,.676,age);
      projected+=bend*(edgeDir*(.041+.071*grain.b)+.022*(gel.gb-.5));
      projected.y+=.024*bend*sin(p.x*21.2+3.1*age);
      // A broken brown fringe and pinpricks of clear blistered base.
      vec2 pocket=uv*vec2(67.,49.);
      vec2 cell=floor(pocket),q=fract(pocket)-.5;
      q+=.47*(vec2(hash(cell),hash(cell+7.13))-.5);
      float pin=(1.-smoothstep(.036,.16,length(q)))*step(.57,hash(cell+12.7));
      float lip=lift+.027*(grain.b-.5)+.122*pin;
      amber=smoothstep(-.069,-.021,lift)*bend;
      charred=smoothstep(-.027,.001,lift)*bend;
      tear=smoothstep(.002,.021,lip)*smoothstep(.6,.747,age);
      pearl=smoothstep(-.001,.009,lip)*(1.-smoothstep(.009,.027,lip))*bend;
    }
    // A bad join jumps a whole frame and drags the perforations into
    // the aperture. The next strip has been spliced in emulsion out.
    float splice=story.x;
    float seam=0.,holes=0.,end=1.;
    if(splice>=0.){
      float feed=smoothstep(.27,1.93,splice);
      float jump=floor(feed*54.)/54.;
      float frameLine=projected.y+3.*jump;
      seam=1.-smoothstep(.013,.029,abs(fract(frameLine+.5)-.5));
      projected.y=fract(frameLine);
      float slip=.142*sin(3.14159*feed)+.021*sin(field*6.121)*(1.-feed);
      projected.x-=slip;
      holes=(1.-smoothstep(.013,.022,abs(projected.x+.032)))*
        (1.-smoothstep(.208,.269,abs(fract(frameLine*7.)-.5)));
      if(splice>=1.918){
        // The joint catches in the gate. The loop gives a little,
        // recoils under tension and finally pulls the black leader in.
        float sag=.217*smoothstep(2.26,2.96,splice)-.052*smoothstep(2.96,3.16,splice)
          +1.02*smoothstep(3.38,3.796,splice);
        projected.x=1.-projected.x+.021*sag*k.y;
        projected.y+=sag*(1.+.113*k.x);
        end=1.043-projected.y+.091*k.x+.012*(tex(patina,uv*4.2).g-.51);
        seam=0.;
      }
    }
    vec3 reel=texture(monitorMap,clamp(projected,.003,.997)).rgb;
    float lum=dot(reel,vec3(.31,.59,.10));
    float off=1.-1.16*dot(k,k);
    float dust=hash(floor(uv*vec2(265.,186.))+field);
    float track=line(uv.x-.798+.00068*sin(field*3.),.00068);
    vec3 photo=vec3(1.,.945,.794)*(.069+lum*lum*1.76)
      *(1.+.11*weave+.18*step(.997,dust)-.184*track);
    if(splice>=0.){
      float reversal=smoothstep(1.89,1.979,splice);
      // Keep the detail of the reversed hallway through the camcorder's
      // high-gain shoulder. A strip of old cement catches the gate lamp.
      vec3 negative=vec3(.322,.406,.442)*max(.021,.803-lum*1.22);
      photo=mix(photo,negative,reversal);
      photo*=smoothstep(-.002,.005,projected.x)*(1.-.88*seam);
      photo+=vec3(.914,.878,.717)*holes;
      photo=mix(photo,photo*vec3(.79,.48,.21)+vec3(.031,.01,.004),1.-smoothstep(.021,.035,end));
      photo*=smoothstep(-.003,.011,end);
    }
    photo*=1.-.327*bend;
    photo=mix(photo,photo*vec3(1.223,.583,.222)+vec3(.156,.036,.012),amber);
    photo=mix(photo,vec3(.047,.021,.013),charred);
    photo=mix(photo,vec3(1.126,1.019,.827)*(.897+.113*finish.g),tear);
    photo+=vec3(.373,.156,.041)*pearl;
    float shutter=1.-smoothstep(1.182,1.225,age-.083*(1.-uv.y)+.006*k.x);
    c=vec3(.038,.037,.033)+shutter*off*photo;
`
