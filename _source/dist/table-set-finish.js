// Older smoked glass carries a very low-contrast ceiling reflection.
// The sharper white streaks come from the nearest real area emitters.
export const tableSetFinish=`
  }else if(kind==748){
    bool burn=uv.x>1.5;
    vec2 faceplate=uv-vec2(burn?2.:0.,0.);
    vec2 off=faceplate-.5;
    float r=dot(off,off);
    float rim=smoothstep(.002,.061,edge(.5-abs(off)));
    float fade=smoothstep(.016,.257,L.g);
    vec3 ray=reflect(-v,n);
    float grazing=pow(1.-facing,3.);
    vec2 sampleTile=local.xy+ray.xy*(2.76-P.z)/max(.088,ray.z);
    vec2 grid=abs(fract(sampleTile/vec2(1.2,.6)+.5)-.5)*vec2(1.2,.6);
    float sill=1.-smoothstep(.0,.051,edge(grid));
    float high=smoothstep(.123,.531,ray.z);
    vec3 smoke=vec3(.071,.088,.104);
    vec3 grime=tex(patina,faceplate*vec2(.746,.517)+.192);
    float film=soil*grime.r+.213*soil*grime.g;
    vec3 glaze=tex(crt,vec2(.499,.423)+off*vec2(.788,-.622));
    c=(smoke*(.85+.149*grime.b)+.316*glaze*glaze)*(.38+.65*rim);
    c*=1.-.59*r-.134*upkeep.y;
    c+=vec3(.015,.014,.011)*film;
    if(burn){
      // A faint record of the same channel as the tape player's input.
      // Worn phosphor reflects a different green. It emits no light.
      vec2 p=(faceplate-vec2(.776,.784))*vec2(19.,11.6);
      vec2 q=vec2(fract(p.x),p.y)-.5;
      float ends=line(abs(q.y)-.384,.056)*step(abs(q.x),.296);
      float side=line(q.x-.287,.067)*step(abs(q.y),.38);
      float centre=p.x>1.?line(q.y,.053)*step(abs(q.x),.258):
        line(q.x+.291,.063)*step(abs(q.y),.371);
      float stroke=min(1.,ends+side+centre);
      stroke*=step(.0,p.x)*step(p.x,2.)*(1.-smoothstep(.146,.52,fwidth(p.y)));
      c+=vec3(.012,.036,.014)*stroke*(.46+.76*upkeep.y);
    }
    spec+=vec3(.029,.034,.036)*fade*(high*(1.-.433*sill)+1.5*grazing);
    spec+=vec3(.007,.005,.003)*fade*smoothstep(-.61,.03,ray.z);
    // Dark reflected horizon from nearby joinery, softened by polish.
    float belt=exp(-19.*abs(ray.z+.132));
    spec+=vec3(.009,.007,.006)*fade*(1.-belt);
    highlight(ray,.033+.038*film,.428+.544*grazing);
  }else if(kind==749){
    vec3 speck=tex(carpet,plane*4.123);
    vec3 stain=tex(patina,plane*vec2(.912,2.52));
    float grain=.733+.211*stain.g+.243*speck.g+.14*finish.b;
    float fade=smoothstep(.004,.066,L.g);
    float polish=upkeep.z*smoothstep(.413,.784,stain.r+.194*speck.r);
    float dust=soil*max(n.z,0.)*(.46+stain.r);
    c=vec3(grain*(1.-.218*muck+.349*polish));
    c*=1.-vec3(.023,.078,.152)*upkeep.y;
    vec3 ray=reflect(-v,n);
    spec+=vec3(.009,.009,.008)*fade*(.314+.416*ray.z+.424*dust+pow(1.-facing,3.));
    highlight(ray,.218+.089*dust+.156*stain.r-.104*polish,.058*fade);
  }else if(kind==750){
    float mode=floor(uv.x*.5);
    vec2 p=uv-vec2(2.*mode,0.);
    bool vertical=mode>.5&&mode<1.5;
    float ribs=mode<.5?p.y*31.:vertical?p.x*18.:(p.x+.239*p.y)*29.;
    float phase=fract(ribs);
    float rise=smoothstep(.28,.413,phase)*(1.-smoothstep(.846,.986,phase));
    float lip=line(phase-.427,.058);
    float shade=mix(.156+.853*rise+.378*lip,.629,smoothstep(.289,.842,fwidth(ribs)));
    float band=mode<.5?p.y*3.:vertical?p.y*2.:p.x*3.;
    shade=mix(shade,1.,1.-smoothstep(.014,.059,abs(fract(band+.5)-.5)));
    c=vec3(shade*(.91+.117*finish.g-.237*muck));
    highlight(reflect(-v,n),.225,.056*shade);
  }else if(kind==751){
    vec2 p=uv-vec2(uv.x>1.5?2.5:.5,.5);
    float r=length(p);
    float a=atan(p.x,p.y+.00001)*.15915494;
    float divs=uv.x>1.5?39.:13.;
    float tick=line(abs(fract(a*divs+.5)-.5),.084);
    tick*=smoothstep(.339,.365,r)*(1.-smoothstep(.399,.428,r));
    float circle=line(r-.324,.008)+.639*line(r-.441,.009);
    c=vec3((.037+.785*tick+.391*circle)*(.924-.186*muck));
    highlight(reflect(-v,n),.116,.041);`
