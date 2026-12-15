// Terminal casework, equipment and stamped extrusions. Normals and
// brushed highlights are shared by both lounges and all three sleeves.
export const stationFS=`
  }else if(kind==480){
    vec3 ray=reflect(-v,n);
    float brush=tex(patina,plane*vec2(.21,3.83)).g;
    float cut=.76+.18*finish.g+.22*brush-.11*finish.r;
    float rim=pow(1.-facing,3.);
    float panel=smoothstep(.085,.18,ray.z)-smoothstep(.45,.88,ray.z);
    c=vec3(cut*(.75+.29*smoothstep(-.4,.74,ray.z)+.24*panel));
    spec+=vec3(.049,.052,.054)*(.31+panel+1.79*rim)*(.71+.51*brush);
    highlight(ray,.068+.058*finish.g+.032*abrasion,.39);
  }else if(kind==481){
    c=vec3(.843+.217*finish.g+.066*finish.b-.085*finish.r-.128*muck);
    spec+=vec3(.047,.046,.039)*pow(1.-facing,2.);
    highlight(reflect(-v,n),.138+.045*abrasion,.164);
  }else if(kind==482){
    vec2 cuts=plane.yx*vec2(2.07,.19);
    cuts.x+=.057*(finish.b-.5)+.047*sin(cuts.y*14.3);
    vec3 grain=tex(patina,cuts);
    float warm=.87+.18*grain.g+.23*grain.b-.14*finish.r;
    float fibre=sin(cuts.x*117.+grain.g*4.);
    c=vec3(warm+.076*fibre)*(.746+.463*tex(carpet,cuts*.46).g);
    highlight(reflect(-v,n),.089+.053*abrasion,.143);
  }else if(kind==483){
    vec2 scaled=(uv-.5)*vec2(1.46,1.);
    float corner=pow(abs(uv.x*2.-1.),9.)+pow(abs(uv.y*2.-1.),9.);
    float band=1.-smoothstep(.72,1.1,corner);
    vec3 ray=reflect(-v,normalize(n+vec3(.118*scaled.x,0.,.157*scaled.y)));
    c=vec3(.56+.75*band);
    spec+=vec3(.066,.142,.126)*smoothstep(.15,.83,ray.z)*band;
    highlight(ray,.043+.044*finish.g,.391);
  }else if(kind==485){
    vec3 resin=tex(patina,plane*3.13);
    c=vec3(.674+.33*resin.g+.26*resin.b+.49*pow(1.-facing,3.));
    highlight(reflect(-v,n),.193,.064);
  }else if(kind==486||kind==487){
    vec2 k=abs(uv-.5)-vec2(.397,.391);
    float seam=.073-length(max(k,vec2(0.)))-min(0.,max(k.x,k.y));
    vec3 grain=tex(patina,plane*vec2(1.19,1.56)),yarn=tex(carpet,plane*2.35);
    float tension=exp(-19.*abs(seam));
    float seamLine=1.-smoothstep(.002,.012+.4*fwidth(seam),abs(seam-.023));
    float pressed=(1.-smoothstep(.065,.414,length(uv-.5)));
    float fade=.094*upkeep.y+.16*abrasion*pressed;
    c=vec3(.895+.13*grain.g+.13*yarn.g-.174*muck-.35*seamLine);
    c=mix(c,c.bgr*vec3(1.41,.84,.72),fade);
    if(kind==487){
      vec2 stitch=(uv-.5)*vec2(12.,9.);
      vec2 lo=fract(stitch)-.5;
      float arch=abs(lo.y+abs(lo.x)*.55-.25);
      float braid=(1.-smoothstep(.031,.107,arch))*(1.-smoothstep(.28,.4,abs(lo.x)));
      float alpha=1.-smoothstep(.19,.62,length(fwidth(stitch)));
      c=mix(c,vec3(2.36,1.48,.67),braid*alpha*.73);
      c*=.561+.793*yarn.g;
      highlight(reflect(-v,n),.278,.071);
    }else{
      // Debossed piping throws a narrow shadow. Scratches are strongest
      // on the rolled front edge and on the middle of worn back pads.
      vec3 r=reflect(-v,normalize(n+.044*(grain-.5)));
      float rim=pow(1.-facing,3.);
      c*=1.+.118*tension-.236*grain.r*abrasion;
      spec+=vec3(.041,.045,.047)*(1.+rim)*smoothstep(.016,.68,r.z)*(.67+.34*grain.b);
      highlight(r,.1+.074*grain.b+.035*fade,.233+.148*rim);
    }
  }else if(kind==488||kind==489){
    bool hide=kind==489;
    vec3 grain=tex(patina,plane*vec2(1.63,2.1));
    float pores=tex(carpet,plane*3.13).g;
    float rub=abrasion*(.51+.65*lower);
    float scar=grain.r*rub*.693;
    c=vec3(.817+.118*grain.g+.13*grain.b+.101*pores);
    c*=1.-.24*muck-.24*rub*grain.r-.078*lower;
    c+=vec3(.285,.205,.127)*scar;
    float rim=pow(1.-facing,3.);
    vec3 ray=reflect(-v,normalize(n+.027*(grain-.5)));
    spec+=vec3(.043,.037,.029)*(.22+.49*pores+.27*smoothstep(-.19,.67,ray.z))*rim;
    highlight(ray,(hide?.173:.101)+grain.b*.045+rub*.045,hide?.137:.255);
  }else if(kind==490){
    vec3 ray=reflect(-v,n);
    float rim=pow(1.-facing,3.),d=min(.5-box.x,.5-box.y);
    float soilage=muck*.17+finish.r*.16;
    float shadow=1.-smoothstep(.0,.034,d);
    float wash=tex(patina,plane*vec2(1.11,.22)).b;
    c=vec3(.39+.34*wash+.24*smoothstep(-.13,.53,ray.z)-shadow*.66);
    spec+=vec3(.018,.021,.022)*(soilage+rim+wash*.27);
    highlight(ray,.037+.039*soilage,.336+.481*rim);
    coverage=clamp(.65+.25*rim+.115*soilage+.29*shadow,0.,.999);
  }else if(kind==484){
    float on=step(.5,L.r)*smoothstep(2.2,2.4,encounter);
    float r=length(box);
    float specular=1.-smoothstep(.04,.18,length(uv-vec2(.365,.694)));
    irradiance=vec3(1.);
    c=mix(vec3(.091,.003,.001),vec3(3.43,.137,.035),on)*(.34+.68*(1.-r));
    c+=specular*vec3(.52,.38,.31);
    if(r>.5)discard;
    c*=1.-smoothstep(.39,.5,r);
`

// A pier is refitted as a unit. The floor is laid out in the local
// co-ordinates of its own waiting room, in the same relation to the case.
export const terminalFS=`
  }else if(kind==93){
    float cell=local.x*82.;
    float rib=abs(fract(cell)-.5);
    float groove=mix(1.-smoothstep(.064,.191,rib),.27,smoothstep(.145,.73,fwidth(cell)));
    float edgeWear=smoothstep(.372,.446,box.x);
    vec3 nap=tex(carpet,local.xy*vec2(.89,.294));
    vec3 foot=tex(patina,local.xy*vec2(1.47,.279));
    float wash=(.24+abrasion*.55)*(.39+.61*foot.g)*(1.-edgeWear);
    c=mix(vec3(.061,.108,.122),vec3(.143,.159,.156),wash);
    c*=.514+.829*nap.g+.27*finish.g-.237*groove-.17*muck;
    c*=1.-edgeWear*.29;
    c=mix(c,vec3(.368,.27,.11),.61*line(box.x-.395,.0034));
    highlight(reflect(-v,n),.225,.041);
    if(background.w>=0.&&background.z!=0.){
      // Project the high cloud light through the real sill, the broken
      // runs of glazing and the wider bellows of the loading bridge.
      float reach=1.61-(P.x-background.x)*sign(background.z);
      float atPane=P.y-background.y+reach*.71;
      float frame=min(min(abs(atPane-25.67),abs(atPane-27.88)),
        min(abs(atPane-21.49),min(abs(atPane-20.18),abs(atPane-31.88))));
      float sleeve=min(abs(atPane-23.13),abs(atPane-30.05));
      float open=smoothstep(19.43,19.65,atPane)*(1.-smoothstep(32.75,33.,atPane));
      open*=smoothstep(.0,.143,frame)*smoothstep(.304,.482,sleeve);
      open*=smoothstep(.87,1.18,.82*reach)*(1.-smoothstep(2.15,2.64,.82*reach));
      irradiance+=vec3(.923,1.89,3.24)*abs(background.z)*(.19+open);
    }
  }else if(kind==94||kind==491||kind==492){
    vec3 ray=reflect(-v,n);
    float warm=upkeep.y*.62,clad=1.-smoothstep(.774,.789,P.z);
    vec2 h=plane/vec2(1.2,2.4);
    float joint=fract(h.x+.5)-.5;
    float seam=line(joint,.0025);
    float frame=line(joint-.004,.0016);
    float plate=hash(vec2(floor(h.x),floor(h.y*1.63)));
    vec3 enamel=vec3(.616,.643,.629);
    vec3 belt=vec3(.068,.137,.144);
    float rough=.117,gloss=.092;
    if(kind==491){
      enamel=vec3(.654,.58,.452);
      vec2 cut=plane*vec2(1.391,.173);
      cut.x+=.048*sin(plane.y*2.9)+finish.g*.095;
      vec3 grain=tex(patina,cut);
      float pore=sin(187.*cut.x+3.1*grain.g);
      belt=vec3(.177,.065,.028)*(.74+.29*grain.g+.233*grain.b+.035*pore);
      rough+=clad*.046;
    }else if(kind==492){
      enamel=vec3(.565,.543,.441);
      belt=vec3(.171,.21,.17);
      float fluting=fract(plane.x*26.)-.5;
      float cover=1.-smoothstep(.011,.09,fwidth(plane.x));
      enamel*=1.-.366*line(fluting,.061)*cover+.114*line(fluting+.089,.031)*cover;
      rough+=.066;
    }
    vec3 facingColor=mix(enamel,belt,clad);
    float wipe=tex(patina,plane*vec2(.63,.248)).b;
    c=facingColor*(.847+.087*plate+.123*finish.g+.127*wipe-.087*finish.r);
    c*=1.-warm*vec3(.031,.084,.173);
    c*=1.-.515*seam+.114*frame-.23*muck*(.361+lower);
    c*=1.-.37*line(P.z-2.418,.003);
    c*=1.-.48*line(P.z-.115,.005);
    float graze=pow(1.-facing,3.);
    spec+=vec3(.029,.031,.033)*graze*(.57+wipe);
    highlight(ray,rough+.069*abrasion,gloss+.052*graze);
  }else if(kind==95||kind==493){
    bool clay=kind==493;
    vec2 pitch=clay?vec2(.398,.397):vec2(.597,.597);
    vec2 unit=(uv+.5*pitch)/pitch;
    vec2 tile=floor(unit);
    vec2 joint=(fract(unit+.5)-.5)*pitch;
    float stone=hash(tile),turn=step(.49,stone);
    vec2 q=mix(uv.xy,uv.yx,turn);
    vec3 grain=tex(patina,q*vec2(1.33,.79)+vec2(.13,.74));
    vec3 scatter=tex(plaster,q*vec2(1.41,1.63));
    vec3 grit=tex(carpet,uv*vec2(2.07,2.76));
    float frost=.74+.25*grain.g+.25*scatter.g+.151*grit.b;
    vec3 hue=vec3(.349,.351,.322);
    if(clay){
      float grid=step(3.,mod(tile.x,4.))+step(2.,mod(tile.y,5.));
      hue=mix(vec3(.084,.041,.027),vec3(.158,.068,.036),step(1.23,grid));
      float wash=tex(patina,q*.416).b;
      float flow=tex(wear,q*vec2(.187,.344)+.074*wash).g;
      hue*=.483+.31*stone+.179*grain.b+.27*wash+.214*flow;
      float border=line(abs(uv.x)-1.393,.192);
      hue=mix(hue,vec3(.057,.025,.014),border*.659);
      hue+=vec3(.153,.079,.03)*line(abs(uv.x)-1.218,.014);
    }else{
      hue*=.845+.113*stone+.095*grain.b;
      // A brass fillet protects the edge of each contrasting terrazzo
      // border. Its transverse return is parallel to the gate counter.
      float turn=1.-smoothstep(14.53,14.61,uv.y);
      float stripe=turn*line(abs(uv.x)-1.054,.079);
      stripe=max(stripe,line(uv.y-14.548,.074));
      float trim=turn*line(abs(uv.x)-1.187,.012);
      trim=max(trim,line(uv.y-14.684,.011));
      float inlay=turn*line(abs(uv.x)-1.131,.004);
      inlay=max(inlay,line(uv.y-14.624,.004));
      hue=mix(hue,vec3(.06,.099,.108),stripe);
      hue=mix(hue,vec3(.132,.184,.171),.817*trim);
      hue=mix(hue,vec3(.381,.252,.098),inlay);
      vec3 chip=tex(plaster,q*vec2(4.44,4.37));
      hue*=.796+.416*chip.b;
      hue+=vec3(.036,.024,.021)*smoothstep(.637,.839,chip.g);
    }
    float jointWidth=clay?.0034:.00197;
    float seam=max(line(joint.x,jointWidth),line(joint.y,jointWidth));
    float bevel=max(line(joint.x+.003,.0015),line(joint.y+.003,.0015));
    float polish=.858-.417*upkeep.z+.098*finish.b;
    vec2 h=uv*vec2(1.721,.173);
    h.x+=.115*sin(h.y*3.37)+.067*finish.r;
    float buff=tex(patina,h).b;
    float traffic=(1.-smoothstep(.653,1.43,abs(uv.x)))*(.414+.586*buff);
    float wheel=tex(wear,h*vec2(2.877,.683)).r;
    float scuff=traffic*(.287+1.018*abrasion)*smoothstep(.345,.683,wheel);
    c=hue*frost*(1.-.169*muck-.098*grain.r*abrasion-.47*seam+.19*bevel);
    c*=1.+.163*(finish.b-.5)+.113*(buff-.5)-.271*scuff;
    vec3 ray=reflect(-v,normalize(n+.018*(grain-.5)));
    polished=(clay?1.:.897)*(1.-.82*seam-.25*scuff);
    highlight(ray,(clay?.091:.112)-polish*.075+.054*seam+.03*traffic,.219+.261*polish);
  }else if(kind==494){
    // Woven block repeat, burgundy and gold over a green-blue ground.
    vec2 unit=uv/vec2(.407,.486);
    vec3 weave=tex(carpet,uv*vec2(.86,.917));
    vec2 pin=abs(fract(unit+.5)-.5);
    float centre=abs(pin.x-.25)+abs(pin.y-.25);
    float wash=1.-smoothstep(.083,.426,length(fwidth(unit)));
    float ruby=1.-smoothstep(.03,.055,abs(centre-.148));
    float inner=1.-smoothstep(.022,.056,centre);
    float chain=line(centre-.239,.011);
    vec3 field=vec3(.043,.079,.078);
    vec3 grain=mix(field,vec3(.124,.063,.052),ruby*.739);
    grain=mix(grain,vec3(.262,.161,.064),inner);
    grain=mix(grain,vec3(.116,.097,.063),.62*chain);
    grain*=1.-.131*line(min(pin.x,pin.y),.013);
    vec3 ground=mix(vec3(.062,.077,.074),grain,wash);
    float swathe=tex(patina,uv*vec2(.837,.269)).b;
    float broadloom=1.-.12*line(fract(uv.x/3.663+.5)-.5,.001);
    float wearPath=(1.-smoothstep(.483,1.481,abs(uv.x)))*abrasion;
    c=ground*(.261+.994*weave.g+.213*finish.b+.293*swathe-.236*muck+.146*wearPath)*broadloom;
    highlight(reflect(-v,n),.243,.031);
  }else if(kind==495){
    // Seamed perforated steel trays catch warm reflected light on their
    // downturned edges. Spacing follows the real diffuser openings.
    vec2 cells=uv/vec2(1.2,.6);
    float tone=hash(floor(cells));
    vec2 joins=(fract(cells+.5)-.5)*vec2(1.2,.6);
    float joint=max(line(joins.x,.009),line(joins.y,.009));
    float lip=max(line(joins.x-.014,.004),line(joins.y-.014,.004));
    float flute=fract(uv.x/.12+.5)-.5;
    vec3 paint=tex(ceiling,uv/2.1);
    float rivet=1.-smoothstep(.062,.208,length(fract(uv*83.3)-.5));
    rivet*=1.-smoothstep(.244,.83,length(fwidth(uv))*83.3);
    c=mix(vec3(.615,.623,.578),paint,.46);
    c*=.93+.076*tone+.069*finish.g-.084*finish.r;
    c*=1.-.58*joint+.22*lip-.17*line(flute,.016)-.47*rivet;
    c*=1.-vec3(.08,.15,.25)*muck;
    highlight(reflect(-v,n),.161,.081);
  }else if(kind==496||kind==497){
    vec2 k=uv-.5;
    float radius=length(k);
    if(radius>.497)discard;
    float tick=atan(k.x,k.y)*9.5492966;
    float unit=fract(tick+.5)-.5,fifth=fract(tick/5.+.5)-.5;
    float marks=line(unit,.088)*smoothstep(.392,.402,radius);
    float hour=line(fifth,.053)*smoothstep(.333,.344,radius);
    float elapsed=kind==496?seconds:0.;
    vec3 hand=vec3(elapsed/60.,(47.+elapsed/60.)/60.,(11.+47./60.+elapsed/3600.)/12.)*6.283185307;
    vec3 offset=cos(hand)*k.x-sin(hand)*k.y;
    vec3 travel=sin(hand)*k.x+cos(hand)*k.y;
    float second=line(offset.x,.004)*step(-.117,travel.x)*step(travel.x,.404);
    float minute=line(offset.y,.013)*step(-.044,travel.y)*step(travel.y,.357);
    float clockHour=line(offset.z,.019)*step(-.041,travel.z)*step(travel.z,.268);
    float cover=max(max(minute,clockHour),max(marks,hour));
    c=mix(vec3(.736),vec3(.029),cover);
    c=mix(c,vec3(.531,.028,.011),max(second,1.-smoothstep(.021,.028,radius)));
    c=mix(c,vec3(.051),smoothstep(.424,.441,radius));
    c+=.226*line(radius-.471,.009);
    highlight(reflect(-v,n),.062,.193);
  }else if(kind==498){
    // Chromium picks up the low wall band, pale ceiling and dark carpet
    // as very different streaks along the tubular bends.
    vec3 ray=reflect(-v,n);
    float h=ray.z+.024*(finish.g-.5);
    float band=smoothstep(-.161,-.103,h)-smoothstep(-.018,.031,h);
    float bounce=smoothstep(.04,.087,h)-smoothstep(.325,.439,h);
    float roof=smoothstep(.691,.837,h);
    c=vec3(.117+.42*roof+.213*step(.0,h)+.121*finish.b);
    c*=1.-.58*band-.09*muck;
    spec=vec3(.19,.194,.197)*bounce*(.72+.43*finish.g);
    highlight(ray,.033+.038*muck,.875);
`
