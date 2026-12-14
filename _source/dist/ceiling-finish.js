// The old 1200 x 600 rock-fibre board and the new cut panels share the
// same fissured surface. Turn and offset the texture at the nearest tee
// so large areas cannot repeat one distinctive water mark.
export const acousticFinish=`
    bool square=kind==730&&uv.x<-.5;
    bool punched=kind==730&&uv.y<-.5;
    vec2 grid=vec2(square?.6:1.2,.6);
    vec2 tile=kind==737?grid*uv:vec2(square?-1.-uv.x:uv.x,punched?-1.-uv.y:uv.y);
    vec2 cell=floor(tile/grid);
    vec2 q=tile-cell*grid;
    float tone=hash(cell+vec2(2.56,7.63));
    vec2 grain=vec2(tone,fract(tone*19.7))+
      vec2(tone>.5?-q.x:q.x,fract(tone*9.3)>.5?-q.y:q.y)/1.2;
    vec3 fibre=tex(ceiling,grain);
    float wear=upkeep.z,age=upkeep.y;
    float edgeDist=edge(min(q,grid-q));
    vec3 mat=fibre*(.853+(.681+.577*age)*(fibre.g-.746));
    if(punched){
      // Round perforations in a painted pinboard tile. Integrate the
      // dark part of a pore into the tone once it falls below a pixel.
      vec2 pin=q/.014;
      float limit=max(fwidth(pin.x),fwidth(pin.y));
      float size=clamp(.441*limit,.016,.147);
      float drill=1.-smoothstep(.119-size,.119+size,length(fract(pin)-.5));
      drill*=smoothstep(.027,.037,edgeDist);
      mat=.61+.208*fibre;
      mat*=1.-.895*mix(drill,.044,smoothstep(.22,.86,limit));
    }
    mat*=.938+.131*tone;
    mat*=1.-vec3(.273,.421,.577)*finish.r;
    mat*=1.+.118*(finish.b-.5);
    float seam=edgeDist-.012;
    float seep=1.-smoothstep(.0,.117,seam);
    float bruised=smoothstep(.525,.896,finish.g+.23*tone);
    mat*=1.-seep*vec3(.073,.159,.217)*(.49+2.*age)*bruised*soil;
    mat*=1.-vec3(.139,.281,.46)*muck;
    float curl=wear*bruised;
    mat*=1.-(.432+.212*curl)*exp(-abs(seam)*145.);
    mat*=1.-.317*line(seam-.004-.003*curl,.002+.001*curl);
    mat*=1.-.245*line(seam-.009,.003)*smoothstep(.563,.938,tone);
    mat+=.062*line(seam+.004,.004)*(.68+.42*v.x);
    c=max(mat,vec3(.037,.034,.029));`

export const flangeFinish=`
    float t=kind==729||P.z>2.75173?uv.x:uv.y;
    float edgeDist=min(t,1.-t);
    vec2 grid=abs(fract(local.xy/vec2(1.2,.6)+.5)-.5);
    float joint=kind==729?abs(fract(uv.y/1.2+.5)-.5):P.z>2.75173?grid.y:grid.x;
    float join=line(joint-.009,.0023);
    vec3 epoxy=vec3(.648,.635,.581);
    epoxy*=.891+.192*finish.g-.461*finish.r;
    epoxy*=1.-.313*line(edgeDist,.068);
    epoxy*=1.-join*(.571+.24*upkeep.z);
    epoxy+=.132*line(t-.152,.052)+.052*line(t-.842,.042);
    c=epoxy;
    highlight(reflect(-v,n),.176,.092);`

export const ceilingFinish=`
  }else if(kind==720||kind==721){
    float serial=floor(uv.x*.5);
    vec2 sheet=uv-vec2(serial*2.,0.);
    if(mod(serial,2.)>0.)sheet.x=1.-sheet.x;
    if(mod(floor(serial*.5),2.)>0.)sheet.y=1.-sheet.y;
    vec2 border=min(sheet,1.-sheet)*vec2(1.15,.544);
    float rim=edge(border);
    vec3 lens=tex(diffuser,vec2(.014,.034)+sheet*vec2(.972,.932));
    float age=upkeep.y,old=hash(vec2(serial,82.51));
    vec3 clean=mix(vec3(lens.g),lens,.486+.514*age);
    float cavity=.61+.39*smoothstep(-.003,.022,rim);
    cavity*=1.-.32*soil*finish.r-.181*muck;
    if(kind==720){
      float a=sheet.y;
      float endFade=1.-smoothstep(.014,.173,border.x);
      float stain=old*old*age;
      float dim=1.-.284*endFade*stain;
      float cold=smoothstep(.492,.841,a)*smoothstep(.792,.991,old);
      dim*=1.-.714*cold*age;
      vec3 glass=pow(clean,vec3(3.045))*vec3(3.775,3.862,4.521);
      glass*=dim*(.725+.543*facing);
      glass*=1.-stain*vec3(.036,.103,.232);
      c=glass*cavity;
    }else{
      c=(.064+.336*clean)*(.84+.206*finish.g)*cavity;
      c*=1.-vec3(.113,.149,.257)*age;
      highlight(reflect(-v,n),.148,.116);
    }
  }else if(kind==722||kind==723){
    float end=min(uv.y,1.-uv.y);
    float soot=(1.-smoothstep(.005,.108,end))*(.13+.59*upkeep.y);
    if(kind==722)c=vec3(4.62,4.81,5.346)*(.713+.314*facing)*(1.-soot);
    else{
      c=vec3(.765,.79,.805)*(.67+.273*facing)*(1.-soot);
      highlight(reflect(-v,n),.083,.112);
    }
    c*=.243+.757*smoothstep(.011,.026,end);
  }else if(kind==724||kind==725){
    vec3 ray=reflect(-v,n);
    float dent=smoothstep(.729,.914,finish.b+.21*finish.r)*abrasion;
    float salt=smoothstep(.537,.917,finish.r+.32*finish.g);
    float greasy=salt*(.42+.58*soil);
    if(kind==724){
      c=vec3(.716,.707,.675)*(.821+.23*finish.g);
      c*=1.-greasy*vec3(.371,.473,.52)-vec3(.041,.114,.21)*upkeep.y;
      c*=1.-.317*muck;
      highlight(ray,.138+.165*greasy,.097+.031*dent);
    }else{
      c=vec3(.287,.282,.258)*(.715+.331*finish.b);
      c*=.661+.386*smoothstep(-.25,.25,ray.z);
      c*=1.-greasy*vec3(.326,.415,.586)-.134*muck;
      c+=.137*pow(1.-facing,3.);
      highlight(ray,.074+.137*greasy,.298);
    }
  }else if(kind==726||kind==727){
    vec3 r=reflect(-v,n);
    float band=abs(2.*uv.y-1.);
    float strip=exp(-19.*abs(abs(r.z)-.546));
    float bright=pow(abs(dot(r.xy,vec2(.626,.78))),6.);
    // The polish of a transverse blade returns a narrow image of the
    // adjacent tube. A longer reflector returns the toes of the blades.
    vec2 axis=n.xy*inversesqrt(dot(n.xy,n.xy)+.0001);
    float slope=r.x*axis.y-r.y*axis.x;
    float cell=fract(uv.x+.165*slope*sign(uv.y-.5)/max(.196,abs(r.z)));
    float fade=1.-smoothstep(.171,.831,fwidth(uv.x));
    float echo=1.-smoothstep(.065,.181,abs(cell-.5));
    float toe=1.-smoothstep(.024,.091,min(cell,1.-cell));
    float seam=1.-.554*line(band-.966,.034);
    vec3 chrome=vec3(.976,.99,1.07)*(.92+.119*finish.g);
    chrome*=1.-.39*finish.r-.227*muck;
    float shine=.681*abs(r.z)+1.407*strip+.492*bright;
    if(uv.x>=9.){
      shine=(.154+.467*shine+1.553*fade*echo)*(1.-.412*toe*fade);
    }else{
      shine=(.515+1.184*shine)*(1.-.43*fade*toe);
    }
    if(kind==726){
      c=chrome*(.196+shine)*seam;
      c*=.567+.592*smoothstep(.058,.907,facing);
    }else{
      c=chrome*(.127+.361*shine)*seam;
      highlight(r,.061,.41);
    }
  }else if(kind==728){
    // Look past the revealed board edge into a shallow metal plenum.
    // Reconstruct its local axes from the actual mounted rectangle.
    mat2 du=mat2(dFdx(uv),dFdy(uv));
    mat2 ds=mat2(dFdx(P.xy),dFdy(P.xy));
    vec2 slant=du*inverse(ds)*(-v.xy/max(-v.z,.045));
    vec2 exitDistance=mix(uv,1.-uv,step(vec2(0.),slant))/max(abs(slant),vec2(.0001));
    float depth=min(.364,edge(exitDistance));
    vec2 hit=uv+depth*slant;
    float lip=1.-smoothstep(.006,.021,depth);
    float wall=1.-smoothstep(.352,.364,depth);
    float facingEdge=exitDistance.x<exitDistance.y?hit.y:hit.x;
    float rib=line(fract(facingEdge*4.)-.5,.017);
    float bands=.52+.335*finish.g+.16*finish.b;
    vec3 base=vec3(.087,.077,.061)*(.617+.762*tex(ceiling,hit*vec2(.714,.537)).r);
    base+=vec3(.186,.177,.153)*wall*(1.-smoothstep(.018,.343,depth));
    base*=1.-.73*lip-.54*wall*rib;
    float q=uv.x+.119*uv.y;
    float rail=abs(q+.152*(slant.x+.119*slant.y)-.346);
    float duct=line(rail-.026,.029)*smoothstep(.148,.154,depth);
    base=mix(base,vec3(.167,.157,.13)+vec3(.144)*line(rail-.042,.004),duct);
    float tube=uv.y+.209*slant.y-.15*(uv.x+.209*slant.x)-.303;
    float skirt=(1.-smoothstep(.059,.071,abs(tube)))*step(.209,depth);
    vec3 plated=vec3(.147,.152,.153)*(.721+.697*smoothstep(-.032,.022,tube));
    plated+=.107*line(tube+.013,.018);
    base=mix(base,plated,skirt*(1.-duct));
    float lead=uv.y+.237*slant.y+.32*(uv.x+.237*slant.x)-.791;
    base*=1.-.81*line(lead,.017)*step(.237,depth);
    c=base*bands;
  }else if(kind==731||kind==736){
    vec2 k=abs(fract(uv*vec2(2.,1.))-.5);
    bool slot=kind==731&&uv.x>1.5;
    float coord=kind==731?uv.y*(slot?4.:16.):max(k.x,k.y)*9.;
    float depth=fract(coord);
    float wave=slot?smoothstep(.071,.296,depth):smoothstep(.043,.813,depth);
    wave=mix(wave,.59,smoothstep(.265,.74,fwidth(coord)));
    c=vec3(.483,.476,.455)*(.204+.812*wave);
    c*=1.-.359*finish.r-.28*muck;
  }else if(kind==732||kind==733){
    float p=uv.y*118.;
    float transmission=1.-smoothstep(.212,.76,fwidth(p));
    float ripple=cos(p*6.283185);
    float edgeFade=smoothstep(.012,.137,edge(.5-box));
    float age=upkeep.y;
    float tube=exp(-sqr((box.y-.137)*9.4));
    float glow=.884+.116*ripple*transmission;
    c=vec3(1.,.997,1.058)*(1.-vec3(.051,.112,.227)*age);
    c*=glow*(.59+.42*edgeFade)*(1.-.15*finish.r-.229*muck);
    if(kind==732){
      float end=.732+.271*smoothstep(.009,.146,.5-box.x);
      c*=end*(1.231+tube*1.472)*(.724+.297*facing);
    }
    else{
      c*=.443+.092*tube;
      highlight(reflect(-v,n),.163,.095);
    }
  }else if(kind==734||kind==735){
    float depth=uv.y;
    float groove=.13+.63*sqr(sin(depth*46.));
    float cone=smoothstep(.373,.474,depth);
    if(kind==734){
      float hot=smoothstep(.483,.89,depth);
      float rim=.053+.417*groove+.23*pow(1.-facing,2.);
      c=vec3(1.208,1.048,.818)*mix(rim,2.184+4.817*hot,cone);
    }else{
      vec3 ray=reflect(-v,n);
      c=vec3(.63,.613,.564)*(.241+.366*groove+.186*ray.z+.328*cone);
      highlight(ray,.078,.276);
    }
  }else if(kind==738||kind==739){
    vec2 coord=uv*vec2(6.,3.);
    vec2 cell=.5-abs(fract(coord)-.5);
    float gap=.63+.41*smoothstep(.01,.161,edge(cell));
    gap=mix(gap,.91,smoothstep(.328,.93,fwidth(coord.y)));
    float bulb=smoothstep(.273,.465,cell.y);
    if(kind==738)c=vec3(1.012,1.,1.054)*(.961+1.28*facing+1.14*bulb)*gap;
    else c=vec3(.519,.537,.546)*gap;
    c*=1.-.213*finish.r-.17*muck;`
