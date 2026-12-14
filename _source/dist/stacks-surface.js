import {printUV} from './printing.js'

// A broadsheet folds over the ridge of a sloping newspaper stand. The
// rotation is integrated over the width of the paper. The fore edge
// catches first, followed by a travelling bend and a second soft impact.
export const stacksVS=`
  if(kind==780){
    float age=encounter-288.;
    float t=smoothstep(1.27,3.06,age);
    float wave=sin(3.14159265*t);
    float fore=smoothstep(.89,1.43,age)*(1.-smoothstep(1.42,2.29,age));
    float tail=max(0.,age-3.06);
    float recoil=.087*sin(18.9*tail)*exp(-9.1*tail);
    float beta=3.1324*t+wave*(.206*uv.y-.081)-recoil;
    float bend=(.911-.339*uv.y)*wave+.369*fore*uv.x;
    float arc=uv.x*bend;
    float theta=beta+arc;
    float span=.432*uv.x;
    float sinc=1.-arc*arc/24.+arc*arc*arc*arc/1920.;
    float reach=span*sinc;
    vec3 lift=vec3(0.,-.539632,.841901);
    P.x+=reach*cos(beta+.5*arc)-span;
    P+=lift*(reach*sin(beta+.5*arc));
    N=lift*cos(theta)-vec3(sin(theta),0.,0.);
  }else if(kind==783){
    // The escapement catches just before the bulb comes on. Each
    // vertex carries its distance from the suspension point.
    float age=encounter-96.;
    float t=max(.0,age-.963);
    float tug=smoothstep(.702,.963,age);
    float theta=tug*.262*cos(8.06*t)*exp(-2.87*t);
    float arm=uv.x*sin(theta);
    P.x+=.836*uv.y*arm;
    P.y+=.54873*arm;
    P.z+=uv.x*(1.-cos(theta)-.053*tug*exp(-39.*t));
  }
`
const page=(u,v,key='thursday')=>'vec2('+printUV(key,u,v).map(x=>x.toFixed(9)).join(',')+')'

export const stacksFS=`
  }else if(kind==760){
    // Thick opaline glass. A cold lower store shows through the frosted
    // surface at the edges of the supporting angle irons.
    vec2 h=local.xy;
    vec2 field=floor(uv*.5);
    vec2 tile=uv-field*2.;
    // The lower flange of each iron bearer is 31 mm below the worn
    // top surface. The glass refracts the sightline towards the normal.
    vec2 below=tile-v.xy*vec2(.045,.057)*inversesqrt(1.33+v.z*v.z);
    vec2 lip=min(tile,1.-tile),rim=min(below,1.-below);
    float d=min(lip.x,lip.y);
    float ledge=min(rim.x,rim.y);
    float edge=1.-smoothstep(.0,.017,d);
    float scatter=smoothstep(.03,.127,ledge);
    float haze=tex(diffuser,h*.26).g;
    float old=hash(field+vec2(.61,.93));
    float bubbles=tex(ceiling,h*3.12).r;
    float grit=smoothstep(.657,.774,bubbles);
    float fissure=.217*grit+.19*finish.r;
    // The pair of tubes in the lower passage are seen through both
    // faces of the glass. Their reflection broadens as the floor is
    // crossed, leaving the worn upper face in sharp focus.
    vec2 axis=field+.023+.954*below-.071*v.xy/max(.234,v.z);
    float span=abs(axis.x-1.534);
    float diffusion=.354+.127*haze+.067*finish.r;
    float strip=1.-smoothstep(.069,diffusion,abs(span-.316));
    float cap=abs(fract((axis.y+.163)/3.652)-.5);
    float bulb=.89-.41*smoothstep(.382,.491,cap);
    float lightRun=bulb*(.47*exp(-span*span*1.737)+.736*strip);
    vec3 glass=vec3(.497,.581,.574)*(.652+.311*haze+.216*old+.132*bubbles);
    vec3 lipTone=vec3(.072,.103,.119)*(.636+.631*bubbles);
    c=mix(lipTone,glass,.17+.79*scatter);
    c*=1.-.313*muck-.426*edge-.239*fissure;
    vec3 b=normalize(n+vec3((finish.gb-.484)*.069,0.));
    highlight(reflect(-v,b),.047+.056*edge+.031*fissure,.651+.241*haze);
    polished=.436+.193*haze;
    float opal=(.573+.311*haze+.327*old+.253*bubbles)*(.733+.267*L.g)*(1.-fissure);
    spec=(vec3(.043,.061,.067)+vec3(.146,.146,.069)*lightRun)*opal*scatter*(1.-edge);
  }else if(kind>=761&&kind<=764){
    vec2 h=local.xy;
    vec3 dust=tex(carpet,h*2.7);
    float wearLine=tex(wear,h*vec2(.26,.08)).r;
    float wax=smoothstep(.13,.74,finish.g+.29*wearLine);
    float gloss=.36+.386*wax,slot=0.;
    if(kind==761){
      vec2 p=h/.3048;
      vec2 d=fract(p+.5)-.5;
      float shade=hash(floor(p));
      slot=max(line(d.x,.006),line(d.y,.006));
      float crumb=smoothstep(.64,.761,dust.b+.107*dust.g);
      c=vec3(.674+.139*dust.g+.164*finish.g+.104*shade+.166*crumb);
      c*=1.-.22*slot-.091*smoothstep(.69,.933,hash(floor(p*.5)));
    }else if(kind==762){
      vec2 p=h/1.524;
      vec2 d=fract(p+.5)-.5;
      slot=max(line(d.x,.0026),line(d.y,.0021));
      float speck=tex(plaster,h*2.91).r;
      c=vec3(.589+.214*speck+.18*dust.g+.291*finish.b);
      c*=1.-.23*slot-.18*wearLine*abrasion;
      gloss*=1.33;
    }else if(kind==763){
      vec2 p=h*vec2(1.64,2.437);
      p.x+=.5*mod(floor(p.y),2.);
      vec2 d=fract(p+.5)-.5;
      slot=max(line(d.x,.0063),line(d.y,.0091));
      float edge=max(line(d.x,.012),line(d.y,.015));
      float dye=hash(floor(p));
      float sand=tex(plaster,h*1.593).g;
      c=vec3(.451+.331*sand+.347*dye+.172*dust.g+.217*finish.g);
      c*=1.-.419*slot-.116*edge;
      gloss*=.31;
    }else{
      vec2 p=h/.5;
      vec2 d=fract(p+.5)-.5;
      slot=max(line(d.x,.003),line(d.y,.003));
      float axis=hash(floor(p));
      float tuft=tex(carpet,h*vec2(.881,2.847)).g;
      float cord=sin(1561.*mix(h.x,h.y,step(.51,axis)));
      cord*=1.-smoothstep(.0012,.0038,length(fwidth(h)));
      c=vec3(.419+.467*tuft+.456*dust.g+.192*axis+.067*cord);
      c*=1.-.214*slot-.131*wearLine;
      gloss=.017;
    }
    c*=1.-.293*muck-.165*wearLine*abrasion;
    vec3 b=normalize(n+vec3((dust.gr-.536)*.023,0.));
    // A shadow masks the local tube highlight before it masks the
    // image of the far skylight in the wax. Keep the two separate.
    float film=gloss*(1.-.561*slot)*(.193+.807*smoothstep(.007,.049,L.g));
    float tube=film*smoothstep(.019,.182,L.g);
    highlight(reflect(-v,b),.091-.047*film,tube*.671);
    spec=vec3(.037,.042,.044)*pow(1.-facing,3.)*film;
    if(kind!=764)polished=film;
  }else if(kind==765){
    // Cast wall units with shuttering joints, pale patches of exposed
    // aggregate and occasional dark run-off below the panel returns.
    vec2 p=plane/vec2(1.728,2.419);
    vec2 d=fract(p+.5)-.5;
    float seam=max(line(d.x,.004),line(d.y,.0029));
    float grout=max(line(d.x,.00171),line(d.y,.00134));
    vec3 chips=tex(ceiling,plane*vec2(2.237,2.414));
    float leaks=tex(wear,plane*vec2(1.73,.131)).r;
    float dye=hash(floor(p));
    float comb=line(fract(p.x*11.+.5)-.5,.017);
    c=vec3(.649+.174*dye+.389*chips.g+.161*finish.g);
    c*=1.-.249*seam-.321*grout-.066*comb-.412*leaks*soil-.297*muck;
    highlight(reflect(-v,n),.212,.082);
  }else if(kind==766||kind==767){
    bool glazed=kind==767;
    vec2 p=plane/(glazed?vec2(.229,.114):vec2(.226,.0761));
    float row=floor(p.y);
    p.x+=.5*mod(row,2.);
    vec2 d=abs(fract(p+.5)-.5);
    float seam=max(line(d.x,.013),line(d.y,glazed?.021:.048));
    float relief=max(line(d.x,.028),line(d.y,.069));
    float kiln=hash(floor(p));
    float grain=tex(plaster,plane*vec2(3.782,8.61)).g;
    vec3 base=glazed?vec3(.729+.14*kiln+.221*grain):vec3(.534+.389*kiln+.417*grain);
    c=mix(base,glazed?vec3(.746,.691,.621):vec3(.634,.617,.591),seam*.86);
    c*=1.-.249*muck-.081*relief;
    float bump=glazed?.074:.039;
    vec2 t=(fract(p)-.5)*bump;
    vec3 b=normalize(n+vec3(t.x*abs(n.y),t.x*abs(n.x),t.y));
    highlight(reflect(-v,b),glazed?.075:.28,(glazed?.384:.049)*(1.-.76*seam));
  }else if(kind==768){
    vec2 p=plane*vec2(1.043,.089);
    float cut=line(fract(p.x*13.+.5)-.5,.028);
    float grain=tex(plaster,p*vec2(8.914,1.437)).r;
    c=vec3(.538+.496*grain+.281*finish.g+.131*hash(floor(p.x*13.)*vec2(1.,.017)));
    c*=1.-.416*cut-.13*muck;
    highlight(reflect(-v,n),.163,.192);
  }else if(kind==769){
    // Square cast vault lights, four to each course, with thick glue
    // lines, chipped margins and a recessed field behind the lens.
    vec2 d=fract(uv*vec2(4.,2.));
    vec2 e=min(d,1.-d);
    float rim=1.-smoothstep(.043,.16,min(e.x,e.y));
    float cell=hash(floor(uv*vec2(4.,2.)));
    float glass=tex(diffuser,uv*vec2(1.03,1.427)).g;
    float wear=tex(ceiling,uv*vec2(1.91,.833)).g;
    vec3 dye=mix(vec3(.773,.949,.857),vec3(.431,.709,.936),cell);
    c=dye*(.577+.616*glass+.164*wear+.177*cell)*(1.-.526*rim-.311*muck);
    c*=1.-.137*sin((d.x+d.y)*14.)*rim;
  }else if(kind==770){
    vec2 p=uv*vec2(3.,1.);
    float grey=tex(diffuser,p*.386).g;
    float stain=tex(wear,p*vec2(1.86,.284)).g;
    c=vec3(.668,.797,.873)*(.727+.421*grey+.17*stain);
    c*=1.-.174*muck-.208*finish.r;
  }else if(kind==771||kind==772){
    float steel=kind==771?1.:0.;
    float scratch=tex(ceiling,plane*vec2(1.973,8.294)).b;
    float dust=tex(wear,plane*vec2(.536,.157)).g;
    c=vec3(.689+.346*finish.g+.262*scratch);
    c*=1.-.218*muck-.114*abrasion*dust;
    highlight(reflect(-v,n),.191-.112*steel,.203+.361*steel);
    spec=(.023+.041*steel)*vec3(.916,.991,1.)*pow(1.-facing,3.);
  }else if(kind==773){
    // A removable acoustic ceiling retains the powder-coated T rails
    // of the 1960s branch. A few replaced fibre tiles are brighter.
    vec2 a=uv;
    vec2 d=abs(fract(a+.5)-.5);
    float dye=hash(floor(a));
    float rail=max(line(d.x,.021),line(d.y,.021));
    float slot=max(line(d.x,.028),line(d.y,.028));
    float crumb=tex(ceiling,local.xy*vec2(2.893,2.273)).g;
    vec2 hole=fract(a*31.)-.5;
    float printDot=1.-smoothstep(.066,.123,length(hole));
    printDot*=1.-smoothstep(.002,.021,length(fwidth(a)));
    float mark=tex(wear,local.xy*vec2(.371,.473)).r;
    float tint=upkeep.y*(.47+.43*soil);
    vec3 wood=vec3(.869,.87,.872)+vec3(.082,.036,-.104)*tint;
    c=wood*(.668+.359*crumb+.192*dye-.338*slot-.56*printDot-.272*mark*soil);
    c=mix(c,vec3(.963,.974,.944)*(.927+.092*finish.g),rail);
    c*=1.-.247*muck;
    highlight(reflect(-v,n),.197,.073*rail);
  }else if(kind==774){
    vec2 d=min(uv,1.-uv);
    float m=min(d.x,d.y),slit=fract(m*18.);
    float hole=smoothstep(.018,.056,m)*(1.-smoothstep(.38,.423,m));
    float beam=1.-smoothstep(.001,.012,abs(d.x-d.y));
    float slot=mix(.19,line(slit-.49,.193),.92-smoothstep(.012,.036,fwidth(m))*.89);
    float screen=hole*slot;
    float baffle=hole*(1.-smoothstep(.031,.307,slit));
    c=vec3(.711+.38*finish.g-.662*screen-.277*baffle+.116*beam);
    c*=1.-.352*muck-.147*soil*m;
    highlight(reflect(-v,n),.127,.13*(1.-screen));
  }else if(kind==775){
    float slat=line(fract(uv.y*34.)-.5,.209);
    float seam=max(line(uv.x-.046,.007),line(uv.x-.954,.007));
    float spot=tex(wear,plane*vec2(1.8,.438)).r;
    c=vec3(.737+.39*finish.g-.489*slat-.213*seam-.131*spot);
    c*=1.-.266*muck;
    highlight(reflect(-v,n),.136,.16);
  }else if(kind==776){
    vec2 m=local.xy*vec2(41.,93.);
    float rib=line(fract(m.x)-.5,.18),gutter=line(fract(m.y)-.5,.22);
    float brush=tex(carpet,local.xy*3.31).g;
    c=vec3(.52+.369*brush+.163*finish.g-.184*rib-.081*gutter-.181*muck);
    highlight(reflect(-v,n),.19,.084*(1.-rib));
  }else if(kind==777){
    vec2 grid=uv*vec2(13.,3.);
    vec2 d=abs(fract(grid)-.5);
    float cell=max(d.x,d.y);
    float cut=smoothstep(.398,.493,cell);
    float recess=1.-smoothstep(.013,.109,min(min(uv.x,1.-uv.x)*4.3,min(uv.y,1.-uv.y)));
    float haze=tex(diffuser,uv).g;
    float tube=.82+.17*cos(uv.y*12.566-3.142);
    float beam=mix(.764,1.-.74*cut,(1.-smoothstep(.62,2.16,length(fwidth(grid)))));
    c=vec3((.881+.281*haze)*tube*beam*(1.-.679*recess));
  }else if(kind>=780&&kind<=782){
    // A moving shadow on the next issue follows the encroaching
    // fore-edge. Only a narrow strip at the binding remains occluded
    // once the reader can see both dates.
    float age=encounter-288.;
    float t=smoothstep(1.27,3.06,age);
    float b=sin(3.14159265*t);
    vec2 p=uv;
    if(kind==782){
      vec2 topLeft=${page(0,0,'friday')};
      p=(uv-topLeft)/(${page(1,1,'friday')}-topLeft);
    }
    if(kind==781){
      vec2 topLeft=${page(0,0,'pressEvents')};
      p=(uv-topLeft)/(${page(1,1,'pressEvents')}-topLeft);
    }
    float fold=kind==781?1.-p.x:p.x;
    float margin=1.-smoothstep(.0,.039,fold);
    float grain=tex(ceiling,plane*3.19).r;
    float turn=3.1324*t+b*(.206*p.y-.081);
    float bend=(.911-.339*p.y)*b+.369*(smoothstep(.89,1.43,age)*(1.-smoothstep(1.42,2.29,age)));
    float shadeAngle=turn+.5*bend;
    float extent=(1.-bend*bend/24.)*cos(shadeAngle);
    float lift=max(0.,sin(shadeAngle));
    float penumbraX=extent+.13*lift;
    float shadow=0.;
    if(kind!=780){
      float softness=.024+.228*lift;
      float reach=kind==781?-penumbraX:penumbraX;
      shadow=(1.-smoothstep(reach-softness,reach+softness,fold))*(.586-.321*lift);
      shadow=max(shadow,.341*lift*(1.-smoothstep(.0,.214,fold)));
    }
    // A mirror inverts winding. The print stays on the same side of
    // the paper in both the direct image and the polished floor.
    vec2 sheet=uv;
    bool front=gl_FrontFacing!=(reflected||backView);
    if(kind==780){
      if(front)sheet=mix(${page(0,0)},${page(1,1)},uv);
      else sheet=mix(${page(0,0,'pressNotices')},${page(1,1,'pressNotices')},vec2(1.-uv.x,uv.y));
    }
    vec3 ink=pow(max(texture(printed,sheet).rgb,vec3(.023)),vec3(2.173));
    c=vec3(.967,.951,.906)*(.013+.912*ink);
    if(kind==780)c*=.679+.321*abs(cos(turn+fold*bend));
    c*=(.861+.103*finish.g+.149*grain-.142*muck)*(1.-.232*margin-shadow);
    highlight(reflect(-v,n),.228,.038);
  }else if(kind==783){
    c=vec3(.933,.866,.794)*(.849+.244*finish.g+.164*n.z);
    spec=vec3(.126,.076,.022)*(.847+.327*finish.g)*
      (.31+pow(1.-facing,3.))*smoothstep(96.917,96.99,encounter);
    highlight(reflect(-v,n),.111,.583);
  }else if(kind==784){
    // The projected shadow follows each carriage's three-spoke handle.
    // The metal has a fine orange-peel finish beneath a harder clear coat.
    float index=floor(uv.x*.5+.5);
    float phi=index*1.611+.361;
    vec2 h=uv-vec2(2.*index,0.);
    vec2 p=h+vec2(.037*sin(index*3.71),.104);
    float radius=length(p);
    float rim=1.-smoothstep(.016,.067,abs(radius-.266));
    float angle=atan(p.y,p.x)-phi;
    float spokes=(1.-smoothstep(.021,.071,abs(sin(angle*1.5))*radius))*
      (1.-smoothstep(.223,.297,radius));
    float centre=1.-smoothstep(.031,.091,length(h+vec2(.0,.034)));
    float shade=min(1.,.51*rim+.39*spokes+.83*centre);
    float finishCoat=tex(patina,plane*vec2(1.67,.76)).g;
    float peel=tex(ceiling,plane*4.97).r;
    float streak=tex(wear,plane*vec2(2.613,.684)).g;
    c=vec3(.871+.126*finishCoat+.111*peel);
    c*=1.-.361*shade-.171*muck-.114*streak*abrasion;
    float delta=.024*(peel-.512)+.017*(finishCoat-.49);
    vec3 b=normalize(n+vec3(delta*abs(n.y),delta*abs(n.x),.037*(finish.r-.455)));
    highlight(reflect(-v,b),.082+.017*peel,.493-.16*shade);
    spec=vec3(.047,.048,.052)*pow(1.-facing,2.73)*(1.-shade);
  }
  if(kind==246&&gameBall.w<=-2048.&&uv.y<1.5){
    // Emerald over white. The glass is several times thicker at the
    // rolled edges and bears shallow flow marks in the pressed curve.
    float now=uv.x<1.5?smoothstep(96.917,96.99,encounter):uv.x<3.5?1.:0.;
    vec2 h=vec2(mod(uv.x,2.),uv.y);
    float lip=1.-smoothstep(.0,.112,min(h.y,1.-h.y));
    float shoulders=smoothstep(.367,.504,abs(h.x-.5));
    float tube=exp(-dot((h-vec2(.551,.327))*vec2(3.35,2.273),
      (h-vec2(.551,.327))*vec2(3.35,2.273)));
    vec3 glass=tex(patina,h*vec2(.61,.323)+vec2(.167,.319));
    float transmission=(.891+.184*glass.b+.059*glass.g-.186*muck)*
      (.561+.439*pow(facing,.72))*(1.-.72*lip-.421*shoulders);
    float light=now*(.267+1.481*tube+.173*max(0.,n.z));
    vec3 enamel=vec3(.0046,.061,.022)*(.68+.572*max(.0,n.z));
    c=(enamel+light*vec3(.022,.296,.127))*max(.113,transmission);
    spec=vec3(.021,.055,.036)*pow(1.-facing,3.8);
    spec+=vec3(.047,.154,.096)*now*pow(tube,5.)*transmission;
    vec3 bead=normalize(n+.027*(glass-.5));
    highlight(reflect(-v,bead),.033+.047*muck,1.114-.238*muck);
  }
  if(kind==242&&gameBall.w<=-2048.&&uv.x>15.98&&n.z>.97)
    polished=.537+.217*finish.g;
  // The desk shade is a small, close source. Unlike ceiling fixtures
  // it also lights vertical book edges, paper, cable and the switch.
  if(gameBall.w<=-2048.&&encounter>96.915&&kind!=246){
    vec3 lamp=gameBall.xyz-vec3(.0,.0,.042);
    vec3 d=lamp-P;
    float dd=dot(d,d);
    if(kind==247)irradiance=L;
    if(dd<1.38&&d.z>-.027&&d.z<.376){
      float trigger=smoothstep(96.917,96.99,encounter);
      float on=trigger*(1.-smoothstep(.316,.373,d.z));
      float dist=sqrt(.001+dd);
      vec3 axis=d/dist;
      vec2 p=-d.xy;
      float shaft=1.-smoothstep(.119,1.112,length(p*vec2(.846,1.219)));
      float down=smoothstep(-.123,.573,axis.z);
      float cosine=max(dot(axis,n),.0);
      float commonLight=.146/(.076+dd);
      float gain=on*shaft*down*commonLight*(.106+.894*cosine);
      vec3 tint=clamp(sqrt(max(L,vec3(.0)))*1.473,.026,.81);
      if(kind==247){
        float base=1.-smoothstep(.091,.141,length(p));
        float stock=clamp(-2048.-gameBall.w,0.,1.);
        float dark=.72*base;
        if(stock>.067){
          vec2 A=max(abs(p-vec2(-.493,.112))-vec2(.084,.109),vec2(.0));
          vec2 B=max(abs(p-vec2(.556,-.117))-vec2(.061,.086),vec2(.0));
          float edge=min(length(A),length(B));
          float pile=1.-smoothstep(.0,.043,edge);
          float angle=abs(p.y+.227*p.x);
          float far=1.-smoothstep(.063,.168,angle);
          float shadow=far*smoothstep(.363,.454,-p.x)*(.491+.427*stock);
          dark=max(dark,max(shadow,.72*pile));
        }
        tint=vec3(.976,.901,.717)*(1.-dark);
      }
      vec3 warm=vec3(1.,.765,.429);
      irradiance+=warm*tint*gain;
      float metal=(kind==43||kind==31||kind==783||kind==771)?1.:.0;
      float gloss=kind==247?.096:metal*.578;
      float alignment=clamp(dot(axis,reflect(-v,n)),0.,1.);
      spec+=warm*gloss*gain*pow(alignment,41.+37.*metal);
      if(kind==31&&dd<.149){
        // A turned brass stem picks up the narrow luminous opening
        // in the shade on one side and the warm desk on the other.
        vec3 ray=reflect(-v,n);
        vec2 tableHit=p+ray.xy*(d.z-.304)/min(-.011,ray.z);
        vec2 shadeHit=p+ray.xy*max(.0,d.z)/max(.011,ray.z);
        vec2 ext=max(abs(tableHit)-vec2(.862,.384),.0);
        float table=(1.-smoothstep(.0,.082,length(ext)))*smoothstep(.047,.212,-ray.z);
        float shade=(1.-smoothstep(.39,1.31,length(shadeHit*vec2(6.43,12.41))))*
          smoothstep(.032,.219,ray.z)*smoothstep(.004,.027,d.z);
        float pool=1.-smoothstep(.04,.571,length(tableHit));
        float facet=pow(1.-facing,3.8);
        spec*=.683;
        irradiance*=.394+.113*finish.g+.164*facet;
        spec+=on*vec3(.397,.221,.079)*table*(.074+.392*pool);
        spec+=on*vec3(1.,.817,.418)*shade*(.536+.48*facet);
      }
    }
`
