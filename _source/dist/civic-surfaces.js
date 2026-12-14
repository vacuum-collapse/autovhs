
// The same survey coordinates continue right across the court. The
// stone tesserae and seams remain in the building's frame, not the bay's.
export const civicInlay=`
    if(kind==700){
      if(slab<.5){
        vec2 dotGrid=h*39.37;
        float close=1.-smoothstep(.34,.95,length(fwidth(dotGrid)));
        vec2 cut=dotGrid+.116*(tex(ceiling,h*3.1).gb-.5);
        vec2 tile=fract(cut+.5)-.5;
        float joint=max(line(tile.x,.03),line(tile.y,.03));
        float tessera=.654+.465*hash(floor(cut+.5))+.114*chips.r;
        vec3 mosaic=vec3(.98,.902,.791)*(.893+.184*grit.b);
        c=mosaic*mix(.911,tessera-.379*joint,close);
        gloss=1.074-.537*joint*close;
      }
      float r=radial-3.682;
      float ring=max(line(r,.222),line(abs(r)-.31,.025));
      float side=abs(survey.x)-.863;
      float stripe=max(line(side,.066),line(abs(side)-.111,.012));
      float isWay=smoothstep(3.964,4.044,survey.y);
      vec3 stone=vec3(.243,.28,.272);
      c*=mix(vec3(1.),stone,detail*max(ring,stripe*isWay));
      vec2 radialMark=vec2(survey.x,survey.y-3.688);
      float a=atan(radialMark.y,radialMark.x);
      float petals=length(radialMark)-(.125+.035*cos(a*6.));
      float flower=1.-smoothstep(-.012,.012,petals);
      vec3 terracotta=vec3(.826,.352,.163);
      c=mix(c,terracotta,detail*flower);
      c=mix(c,vec3(.094,.075,.062),detail*line(petals,.009));
      float eyelet=1.-smoothstep(.026,.036,length(radialMark));
      c=mix(c,vec3(.83,.758,.527),detail*eyelet);
      float run=fract((survey.y+.483)*1.13);
      c=mix(c,vec3(.819,.572,.29),detail*line(side,.022)*line(run-.5,.119)*isWay);
      strip*=.14;
    }else if(kind==701){
      // Scuffed double dashes where the counter line was moved. A band
      // of the old adhesive remains on the sheet floor.
      float base=abs(survey.x)-.972;
      float outline=line(base-.164,.021);
      float run=smoothstep(2.137,2.284,survey.y);
      float dash=line(fract(survey.y*.947)-.5,.302)*line(base,.059);
      float remnant=run*outline*smoothstep(.153,.513,rub);
      float paint=run*dash*(1.-abrasion*smoothstep(.416,.732,pressure));
      c=mix(c,vec3(1.47,.815,.228),paint*.857);
      c*=1.-remnant*.309;
      strip*=.09;
    }else if(kind==702){
      // Three narrow pool-lane stripes under the newer queue markings.
      float side=abs(survey.x)-.892;
      float track=max(line(side,.068),line(abs(side)-.102,.015));
      float run=smoothstep(3.714,3.862,survey.y);
      float ink=max(line(radial-3.543,.192),track*run);
      c*=mix(vec3(1.),vec3(.243,.609,.661),ink*(.65+.35*detail));
      float edge=line(radial-3.543,.014);
      c=mix(c,vec3(1.159,.933,.608),max(edge,run*line(side,.014)));
      strip*=.32;
    }
`

export const civicFS=`
  }else if(kind==703){
    // Fluted terracotta slips, where the stone shafts meet the impost.
    vec2 grid=uv*vec2(23.,2.845);
    float slot=fract(grid.x);
    float flute=.5-.5*cos(6.283185*slot);
    float split=line(fract(grid.y+.5)-.5,.0067);
    c=vec3(.637+.156*finish.g+.391*flute-.27*split-.19*muck);
    highlight(reflect(-v,n),.167,.076+.197*flute);
  }else if(kind==704){
    // Stencilled crosses on the intrados of the old barrel vault.
    // Paint sits above the plaster grain with no change of relief.
    vec2 wall=uv*vec2(3.13,3.47);
    vec2 station=floor(wall);
    vec2 q=abs(fract(wall)-.5);
    float small=min(q.x,q.y),wide=max(q.x,q.y);
    float outline=max(small-.105,wide-.372);
    float field=1.-smoothstep(-.014,.016,outline);
    float wash=tex(plaster,uv*.39).r;
    float wearoff=.96-.51*abrasion*(1.-wash)-.191*muck;
    float detail=smoothstep(.071,.613,upkeep.w)*wearoff;
    vec3 fill=mix(vec3(.781,.279,.106),vec3(.118,.327,.258),step(1.,mod(station.x+station.y,2.)));
    c=mix(vec3(.856,.697,.476),fill,field*detail);
    c=mix(c,vec3(.218,.131,.074),line(outline,.016)*detail);
    c*=.723+.23*wash+.246*finish.g-.32*muck;
  }else if(kind==705){
    vec2 q=uv*vec2(1.184,2.462);
    q.x+=.5*mod(floor(q.y),2.);
    vec2 d=fract(q+.5)-.5;
    float seam=max(line(d.x,.003),line(d.y,.006));
    float stone=hash(floor(q));
    float tooth=tex(ceiling,uv*vec2(.735,3.51)).g;
    float oxide=tex(patina,uv*vec2(.117,.283)).g;
    float bond=line(fract(uv.y*.614)-.748,.021);
    c=vec3(.71+.124*stone+.276*oxide+.141*tooth-.384*seam-.256*muck);
    c*=mix(vec3(1.),vec3(.515,.637,.733),bond);
    highlight(reflect(-v,n),.174,.056);
  }else if(kind==706){
    // The grooves in the etched partitions step twice at each corner.
    vec2 q=abs(fract(uv)-.5);
    float box=max(q.x-.406,q.y-.383);
    float t=.253+.093*(1.-smoothstep(.156,.173,q.x));
    float rail=abs(q.y-t);
    float engraving=max(line(box,.008),line(rail,.009)*step(q.x,.406));
    float textureA=tex(diffuser,uv*vec2(1.469,.948)).g;
    float textureB=tex(plaster,plane*vec2(.743,.04)).b;
    c=vec3(.847,.973,1.08)*(.573+.314*textureA+.31*textureB-.22*muck);
    c*=1.-.313*engraving;
    float backlight=.193+.077*sin(16.7*plane.x)+.278*textureB;
    float rear=.034+.139*textureB+.111*backlight+step(1.5,uv.y)*(.196+.323*backlight);
    irradiance=max(irradiance,vec3(.616,.832,1.)*rear);
    highlight(reflect(-v,n),.062,.484*(1.-engraving));
    spec=vec3(.033,.039,.043)*pow(1.-facing,3.);
  }else if(kind==707){
    // Sections of shuttering form the room-facing lip of each casting.
    vec2 form=uv*vec2(.841,2.327);
    vec2 gap=fract(form+.5)-.5;
    float join=max(line(gap.x,.00192),line(gap.y,.0056));
    float bleed=tex(patina,uv*vec2(.28,.11)).r;
    float pine=tex(wear,uv*vec2(.261,2.16)).g;
    float saw=line(fract(form.y*4.+.5)-.5,.013);
    vec2 tie=vec2(fract(form.x)-.231,fract(form.y)-.54)*vec2(1.189,.43);
    float socket=1.-smoothstep(.012,.017,length(tie));
    float bruise=exp(-length(tie)*27.);
    float stone=.794+.263*pine+.087*hash(floor(form))-.153*bleed;
    c=vec3(stone-.222*join-.089*saw-.316*socket-.243*bruise-.254*muck);
    highlight(reflect(-v,n),.29,.041);
  }else if(kind==708){
    vec2 cut=uv*vec2(18.74,.371);
    float kerf=line(fract(cut.x+.5)-.5,.053);
    vec2 seed=floor(cut);
    float tint=hash(seed);
    float pore=tex(carpet,uv*vec2(4.01,.094)+tint).g;
    float staple=line(fract(cut.y+.5)-.5,.003);
    c=vec3(.693+.337*pore+.128*tint+.099*finish.b-.137*muck);
    c*=1.-.795*kerf-.172*staple;
    highlight(reflect(-v,n),.119,.174*(1.-kerf));
  }else if(kind==709){
    // Old imperial wall tiles with rolled edges and uneven glaze.
    vec2 p=uv/.1524;
    vec2 t=fract(p+.5)-.5;
    float dy=hash(floor(p));
    float glaze=tex(ceiling,uv*.848).g;
    float age=tex(patina,plane*.163).b;
    float grout=max(line(t.x,.009),line(t.y,.009));
    float edgeRoll=max(line(t.x,.034),line(t.y,.034));
    c=vec3(.736+.198*dy+.186*glaze+.137*age-.38*muck);
    c*=1.-.187*grout-.141*edgeRoll;
    float lit=smoothstep(.022,.171,L.g);
    vec3 curve=n+vec3((glaze-.5)*.021,(dy-.5)*.008,(age-.5)*.025);
    highlight(reflect(-v,normalize(curve)),.031+.171*edgeRoll,.68*lit*(1.-grout));
    spec=vec3(.021)*pow(1.-facing,3.)*lit;
  }else if(kind==710){
    // A surviving leaded pane. Dark came follows pointed iris petals,
    // a pair of flanking leaves and a second leaf in the head border.
    vec2 w=vec2(abs(uv.x-.5)*2.,uv.y);
    float old=tex(ceiling,uv*vec2(.741,2.16)).g;
    float drawn=tex(patina,vec2(plane.x*3.1,plane.y*.196)+old*.021).g;
    float bead=max(line(w.x-.874,.012),line(abs(w.y-.5)-.444,.006));
    vec3 clear=vec3(.817,.879,.79)*(.776+.288*old+.281*drawn);
    vec3 amber=vec3(1.192,.601,.134),sea=vec3(.081,.464,.249);
    vec3 lapis=vec3(.079,.207,.403);
    vec3 tint=clear;
    vec2 field=w+vec2(.009,.0014)*(drawn-.466);
    float k=field.x,y=field.y;
    float wave=.837+.037*cos(k*6.28);
    float head=abs(y-wave)-.011;
    float eye=length((field-vec2(.521,.792))*vec2(3.83,13.43))-.74;
    float lead=max(bead,max(line(head,.005),line(eye,.066)));
    tint=mix(tint,lapis,1.-smoothstep(-.05,.03,eye));
    tint=mix(tint,amber,1.-smoothstep(-.004,.003,head));
    float stem=line(k,.014)*smoothstep(.096,.128,y)*(1.-smoothstep(.497,.544,y));
    float stem2=line(k-.174,.012)*(1.-smoothstep(.209,.219,y));
    lead=max(lead,max(stem,stem2));
    float a=clamp((y-.252)/.304,0.,1.);
    float r=pow(max(0.,sin(3.14159*a)),.817);
    float mid=.012+.274*r*(1.34-a);
    float core=k-r*(.231-.112*a);
    float bloom=abs(k-mid)-.118*r;
    float petals=smoothstep(.249,.254,y)*(1.-smoothstep(.55,.559,y));
    tint=mix(tint,amber,(1.-smoothstep(-.018,.01,min(core,bloom)))*petals);
    float came=max(line(core,.014),line(bloom,.016))*petals;
    float z=clamp((y-.193)/.196,0.,1.);
    float u=z*z*(3.-2.*z),lance=abs(k-.174-.7*u)-.123*sin(z*3.14159);
    float leaf=smoothstep(.19,.194,y)*(1.-smoothstep(.389,.394,y));
    tint=mix(tint,sea,(1.-smoothstep(-.018,.01,lance))*leaf);
    lead=max(lead,max(came,line(lance,.016)*leaf));
    float heel=abs(y-.141-.028*cos(7.23*k))-.017;
    tint=mix(tint,sea,(1.-smoothstep(-.007,.003,heel))*.779);
    lead=max(lead,line(heel,.004));
    float grain=tex(plaster,plane*vec2(2.42,1.94)).g;
    float grime=.677+.34*old+.226*grain-.24*muck;
    c=mix(tint,vec3(.05,.046,.039),lead)*grime;
    irradiance=max(irradiance,vec3(.176,.212,.233)*(.516+.686*old+.109*drawn));
    vec3 ray=reflect(-v,normalize(n+vec3((drawn-.5)*.069,(grain-.5)*.049,(old-.5)*.062)));
    highlight(ray,.054,.446*(1.-lead));
    spec=vec3(.043,.047,.049)*pow(1.-facing,3.)*(1.-lead);

  }else if(kind==711){
    vec2 p=uv*vec2(131.,61.);
    p.x+=.5*mod(floor(p.y),2.);
    vec2 q=fract(p)-.5;
    float slot=1.-smoothstep(.241,.376,length(q*vec2(1.,1.24)));
    slot=mix(slot,.232,smoothstep(.43,1.08,length(fwidth(p))));
    c=vec3(.846+.23*finish.g-.797*slot-.216*muck);
    highlight(reflect(-v,n),.124,.126*(1.-slot));
  }else if(kind==712){
    c=vec3(.914+.281*max(.0,-n.z)+.094*finish.g);
    highlight(reflect(-v,n),.071,.229);
`

