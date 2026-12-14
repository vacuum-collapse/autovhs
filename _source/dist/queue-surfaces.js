// The pressure switch, print feed and blade share the same local clock
// as the contact, motor and scoring sounds in the acoustic model.
export const queueVS=`
  if(kind==883){
    float throwDistance=.0068*smoothstep(.454,.551,encounter)*(1.-smoothstep(.704,.799,encounter));
    P.y+=throwDistance;
    local.y+=throwDistance;
  }else if(kind==885){
    float cut=.0077*smoothstep(2.449,2.489,encounter)*(1.-smoothstep(2.504,2.593,encounter));
    P.z-=cut;
    local.z-=cut;
    kind=43;
  }
`

const figures=[
  [14,17,17,17,17,17,14], [4,12,4,4,4,4,14],
  [14,17,1,2,4,8,31], [30,1,1,14,1,1,30],
  [2,6,10,18,31,2,2], [31,16,16,30,1,1,30],
  [14,16,16,30,17,17,14], [31,1,1,2,4,8,8],
  [14,17,17,14,17,17,14], [14,17,17,15,1,1,14]
]
const word=list=>list.reduce((v,r,k)=>v+(r<<(k*5)),0)
const table=figures.map(rows=>'ivec3('+word(rows.slice(0,3))+','+word(rows.slice(3,6))+','+word(rows.slice(6))+')').join(',')

// Seven stagger-free rows on a removable display card. Keep component
// pitch in display coordinates. Distant shots see their average output.
export const dots=`
      vec2 cell=vec2(12.4*(p.x+(p.x<0.?.25:-.25))+2.5,3.5-6.82*p.y);
      ivec2 at=ivec2(floor(cell));
      const ivec3 rows[10]=ivec3[10](${table});
      ivec3 word=rows[clamp(digit,0,9)];
      bool inside=at.x>=0&&at.x<5&&at.y>=0&&at.y<7;
      int shift=clamp(4-at.x+5*(at.y%3),0,14);
      int band=at.y<3?word.x:at.y<6?word.y:word.z;
      float on=inside?float((band>>shift)&1):0.;
      float r=length(fract(cell)-.5);
      float blur=length(fwidth(cell));
      float a1=clamp(.467*blur,.016,.27);
      float disc=1.-smoothstep(.328-a1,.328+a1,r);
      float face=mix(disc,.354,smoothstep(.21,.777,blur));
      float cement=inside?(1.-smoothstep(.42-a1,.42+a1,r)):0.;
      c=vec3(.008,.015,.013)+cement*vec3(.014,.019,.016);
      c+=on*lamp*(vec3(.83,2.391,.182)*face+vec3(.138,.323,.016)*exp(-6.*r*r));
`

// The steel insert is stamped out of one sheet. Local brushing bends
// down the folded sides. A worn path runs from the opening towards
// the visitor and loses the fine horizontal grind of the steel.
export const trayFS=`
  }else if(kind==882&&uv.x>1.5){
    vec2 h=(uv-vec2(2.5,.5))*vec2(.623,.334);
    vec3 grain=tex(wear,h*vec2(2.7,23.12));
    vec3 pat=tex(patina,h*vec2(1.812,1.151));
    float path=exp(-19.*h.x*h.x)*( .389+.494*pat.r+.294*grain.g);
    float rub=abrasion*path;
    float detritus=smoothstep(.367,.711,pat.g+.127*grain.r);
    float stain=detritus*muck;
    float etched=(.021-.012*rub)*(grain.g-.507);
    vec3 b=normalize(n+vec3(etched*.4,etched,.003*(pat.r-.44)));
    vec3 r=reflect(-v,b);
    float panel=clamp(.377+.707*r.z,.058,1.);
    float softbox=pow(max(0.,r.z),4.)*.288;
    float edgeLight=exp(-9.33*abs(r.z-.071))*.329;
    float brushed=.861+.346*grain.g-.137*rub+.079*pat.r;
    float glint=panel*(.614+softbox)+edgeLight;
    c=vec3(.439,.453,.451)*(.665+.973*glint)*brushed;
    c*=1.-.44*stain-.18*smoothstep(.276,.299,abs(h.x));
    spec=vec3(.085,.093,.092)*glint*(1.-.573*stain);
    highlight(r,.162+.21*stain+.043*grain.g-.072*rub,1.091-.64*stain);
`

export const enamelFS=`
    if(!injection&&uv.x>1.5){
      bool late=uv.x>3.5;
      vec2 h=uv-vec2(late?4.5:2.5,.5);
      vec2 reach=h*(late?vec2(.393,.344):vec2(.435,.325));
      vec2 key=late?vec2(.132,-.016):vec2(.161,-.021);
      vec2 t=reach-key;
      float sleeve=length(t*vec2(.84,1.24));
      float touch=exp(-145.*sleeve*sleeve);
      float edgeWear=smoothstep(.431,.48,max(abs(h.x),abs(h.y)));
      float fleck=smoothstep(.826,.905,peel.r+.377*grain.b);
      float scratch=grain.g*.51+hair*.572;
      float tear=smoothstep(.734,.891,scratch)*edgeWear;
      float scabs=abrasion*(fleck*.417+tear)*(.126+.68*touch+.42*edgeWear);
      float track=tex(wear,reach*vec2(12.,1.778)).g;
      float dirt=(.147+.139*track+.84*touch+.478*edgeWear)*soil*smoothstep(.393,.735,grain.g*.281+peel.r);
      c*=1.-.48*scabs-.225*dirt-.17*touch*abrasion*(.146+.87*hair);
      c*=mix(vec3(1.),vec3(1.,.876,.746),dirt*.79);
      spec+=vec3(.114,.112,.105)*scabs;
      rough-=.025*abrasion*touch;
    }
`

export const grilleFS=`
  }else if(kind==156&&uv.x>3.5){
    vec2 h=uv-vec2(4.5,.5);
    float radius=length(h);
    vec2 p=h*vec2(24.,27.72);
    p.x+=.5*mod(floor(p.y),2.);
    vec2 centre=fract(p)-.5;
    float d=length(centre);
    float blur=length(fwidth(h*vec2(24.,27.72)));
    float aa=clamp(.439*blur,.032,.263);
    float average=smoothstep(.473,1.,blur);
    float margin=1.-smoothstep(.425,.443,radius);
    float opening=mix(1.-smoothstep(.281-aa,.281+aa,d),.246,average)*margin;
    float lip=(1.-smoothstep(.036,.073+aa,abs(d-.316)))*(1.-average)*margin;
    float groove=line(radius-.458,.0054);
    vec3 brush=tex(wear,h*vec2(.394,4.87));
    vec3 b=normalize(n+vec3(.126*h+.183*lip*centre,0.).xzy+vec3(0.,.005,.014*(brush.g-.5)));
    vec3 ray=reflect(-v,b);
    float field=.872+.147*brush.g-.137*groove-.114*muck;
    c=vec3(.807,.819,.81)*field*(1.-.962*opening);
    c*=1.-.174*lip+.729*lip*centre.y;
    float angle=1.-smoothstep(.415,.5,radius);
    c*=.682+.351*angle-.116*soil*smoothstep(.397,.492,radius);
    spec=vec3(.052,.053,.052)*angle*(1.-opening);
    highlight(ray,.124,.864*(1.-opening));
`

export const dialFS=`
  }else if(kind==157&&uv.x>3.5){
    // Separate hour, minute and spring-driven second hands leave a
    // shadow on the enamel. Both faces start at 11.47 when the tape
    // begins. Only the return movement can run anticlockwise.
    float model=floor((uv.x+.125)*.25);
    bool reverse=uv.x-4.*model>1.5;
    bool gilt=model==2.;
    vec2 q=(uv-vec2(4.*model+(reverse?2.:0.),0.))*2.-1.;
    float radius=length(q);
    float angle=atan(q.x,q.y)/6.2831853;
    float index=line(sin(angle*37.6991118),.112)*step(.859,radius)*step(radius,.954);
    float tick=line(sin(angle*188.49556),.118)*step(.908,radius)*step(radius,.952);
    float scale=max(index,tick);
    scale=max(scale,line(radius-.961,.0046));
    if(gilt)scale=max(scale,line(radius-.648,.0063));
    float sec=floor(seconds),minute=47.+sec/60.;
    float reset=min(1.,fract(seconds)*7.19);
    sec-=exp(-6.43*reset)*cos(10.47*reset)*(1.-reset);
    if(reverse)sec=-sec;
    float a=minute*.104719755,b=(11.+minute/60.)*.523598776;
    float s=sec*.104719755;
    vec3 field=gilt?vec3(.031,.029,.028):vec3(.907,.859,.757);
    vec3 ink=gilt?vec3(1.019,.779,.382):vec3(.029,.032,.031);
    field*=.921+.141*finish.g-.063*muck;
    c=mix(field,ink,scale);
    float shadow=0.,body=0.,sweep=0.;
    for(int pass=0;pass<2;pass++){
      vec2 p=q+(pass==0?vec2(.012,.036):vec2(0.));
      vec3 reach=vec3(dot(p,vec2(sin(a),cos(a))),dot(p,vec2(sin(b),cos(b))),dot(p,vec2(sin(s),cos(s))));
      vec3 gap=vec3(dot(p,vec2(cos(a),-sin(a))),dot(p,vec2(cos(b),-sin(b))),dot(p,vec2(cos(s),-sin(s))));
      float hand=line(gap.x,.028-.019*reach.x)*step(-.105,reach.x)*step(reach.x,.693);
      float hour=line(gap.y,.049-.046*reach.y)*step(-.095,reach.y)*step(reach.y,.517);
      float red=line(gap.z,.011)*step(-.205,reach.z)*step(reach.z,.722);
      red=max(red,1.-smoothstep(.018,.032,length(vec2(gap.z,reach.z+.184))));
      if(pass==0)shadow=max(max(hand,hour),red);
      else{body=max(hand,hour);sweep=red;}
    }
    c*=1.-.29*shadow;
    c=mix(c,ink,body);
    c=mix(c,gilt?vec3(.978,.556,.181):vec3(.417,.014,.006),sweep);
    c*=1.-.47*smoothstep(.864,1.,radius);
    vec3 b0=normalize(n+vec3(.149*q.x,0.,.149*q.y));
    vec3 r=reflect(-v,b0);
    float glaze=smoothstep(.22,.269,r.z)*(1.-smoothstep(.316,.481,r.z));
    spec=vec3(.029,.034,.036)*(.286+.87*glaze);
    highlight(r,.066,.247);
`

export const queueFS=`
  }else if(kind==880){
    // Remnants of circular wiping behind the speaking grille. The
    // selected pane gets the actual reflected hall in the silver pass.
    vec2 h=uv*vec2(1.698,1.241);
    vec3 drop=tex(patina,h*vec2(1.864,.619));
    float residue=tex(wear,h*vec2(.951,.611)).g;
    float rim=1.-smoothstep(.001,.036,edge(.5-box));
    float arc=length((uv-vec2(.504,.258))*vec2(1.368,1.));
    float wipe=.5+.5*cos(288.*arc+drop.g*7.53);
    wipe*=1.-smoothstep(.002,.012,fwidth(arc));
    wipe*=smoothstep(.29,.33,arc)*(1.-smoothstep(.335,.374,arc));
    vec3 b=normalize(n+vec3(.006*(drop.bg-.483),.0014*wipe));
    vec3 ray=reflect(-v,b);
    float frost=.037+.114*rim+.146*soil*residue+.114*wipe*soil;
    c=vec3(.177,.237,.229)*(.53+.628*drop.g+frost);
    irradiance=vec3(.514);
    float ice=.062+.33*pow(1.-facing,4.);
    coverage=clamp(frost+ice,.061,.477);
    highlight(ray,.034+.061*soil,.347);
  ${trayFS}
  }else if(kind==881||kind==882){
    // The paint is sprayed over a folded case. A separate, more
    // reflective moulded trim returns around the ticket aperture.
    bool injection=kind==882;
    vec3 grain=tex(ceiling,plane*5.42);
    vec3 peel=tex(patina,plane*2.824);
    float hair=tex(wear,plane*vec2(.71,7.3)).r;
    float old=upkeep.y;
    float scuff=abrasion*smoothstep(.39,.857,peel.b+.186*grain.r);
    float rub=scuff*(.617+.383*hair);
    float rough=(injection?.032:.059)+.031*peel.g+.065*rub+.037*muck;
    float delta=(injection?.011:.032)*(grain.r-.471)+.016*(peel.g-.493);
    vec3 b=normalize(n+vec3(delta*abs(n.y),delta*abs(n.x),.014*(grain.g-.488)));
    vec3 ray=reflect(-v,b);
    float mask=smoothstep(.006,.069,L.g+.43*L.r);
    c=vec3(.901+.083*peel.g+.128*grain.g);
    c*=1.-.264*muck-.118*rub-.087*finish.r;
    c*=vec3(1.,1.-.031*old,1.-.086*old);
    float grazing=pow(1.-facing,3.45);
    float opening=exp(-abs(ray.z-.16)*12.)*.46+smoothstep(.27,.75,ray.z)*.76;
    float glaze=(injection?.952:.721)*(1.-.58*muck-.4*rub);
    spec=vec3(.073,.086,.093)*(.093+grazing+.32*opening)*glaze*mask;
    spec+=vec3(.114,.129,.143)*grazing*opening*mask;
    ${enamelFS}
    highlight(ray,rough,glaze*(.63+.44*grazing)*mask);
  }else if(kind==883){
    // Pressed amber polycarbonate, two retaining ridges and a milky
    // diffuser over the filament. The pilot opens with the key contact.
    vec2 v0=uv-.5;
    float rim=max(abs(v0.x),abs(v0.y));
    float prisms=.911+.089*cos(v0.x*126.)*cos(v0.y*81.);
    float halo=exp(-8.*dot(v0,v0));
    float on=1.-smoothstep(.534,.601,encounter)+smoothstep(2.416,2.538,encounter);
    float glaze=smoothstep(.617,.93,-n.y);
    float ridge=1.-smoothstep(.01,.033,abs(rim-.364));
    vec3 diffuse=vec3(.222,.074,.021)*(.81+.142*prisms+.18*ridge);
    vec3 hot=vec3(2.827,.962,.117)*(.493+.513*halo+.176*ridge)*prisms;
    c=mix(diffuse,hot,on)*(.328+.672*glaze)*(1.-.53*smoothstep(.432,.495,rim));
    irradiance=vec3(1.);
    highlight(reflect(-v,n),.046,.59);
`
