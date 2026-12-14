// Distance to ground joints and line paint is integrated over a pixel.
// The wax catches light at the reflection of each actual pendant, even
// when the sightline runs beyond the normal six-source camera window.
export const overflowFS=`
  if(kind>=620&&kind<=625){
    vec2 q=P.xy-rampEvent.xy;
    q.x*=rampEvent.z;
    float z=P.z;
    vec2 cell=q/6.;
    vec2 mid=6.*(cell-round(cell));
    vec2 a=abs(mid);
    vec2 point=abs(n.z)>.66?q:vec2(q.x+q.y,z);
    vec3 chips=tex(wear,point*.807+vec2(.427,.149));
    vec3 dust=tex(patina,point*.093);
    float grit=dot(chips-.5,vec3(.29,.397,.238));
    float cover=smoothstep(.22,.686,dirt.g);
    float dirtier=soil*(.36*muck+.53*(1.-cover)+.14*finish.r);
    float old=upkeep.y;
    float spot=exp(-dot(mid,mid)*.139);
    float sidelight=story.y*max(.0,cos(q.x*.5235988));
    if(kind==620||kind==625){
      vec2 cut=abs(mod(q+vec2(1.387,1.273),3.)-1.5);
      float saw=max(line(cut.x,.006),line(cut.y,.005));
      float lip=max(line(cut.x-.01,.003),line(cut.y-.011,.004));
      vec2 batch=floor((q+vec2(-.113,-.227))/3.);
      float sectionHue=hash(batch);
      float dull=clamp(.17+.37*abrasion+.38*dust.g+.384*dirtier,.0,1.);
      vec3 base=mix(vec3(.29,.294,.265),vec3(.31,.259,.199),.57*old);
      base*=.876+.112*sectionHue+.123*grit+.151*finish.g+.127*(dirt.b-.5);
      // Old forklift arcs, trolley lines, numbered standing rectangles.
      float radius=length(abs(mid)-vec2(1.794,1.236));
      float scuff=line(radius-.962,.045)+.613*line(radius-.892,.019);
      float skirt=1.-smoothstep(.0,.32,min(abs(q.y+6.),abs(q.y-36.)));
      float edgeGrime=(1.-smoothstep(.0,.59,min(a.x,a.y)))*.098;
      float tyre=exp(-sqr((a.y-.422)*12.))+exp(-sqr((a.y-.367)*19.));
      float dirtMark=(scuff*.079*step(.621,sectionHue)+tyre*.172+skirt*.18+edgeGrime)*abrasion;
      base*=1.-dirtMark-.462*dirtier;
      float paintHorizontal=line(a.y-1.082,.041)*(1.-line(a.x,.843));
      float paintVertical=line(a.x-.826,.036)*(1.-line(a.y,1.117));
      float outline=max(paintHorizontal,paintVertical);
      float hatch=abs(fract((q.x-.55*q.y)*1.681)-.5);
      float bar=(1.-smoothstep(.19,.21+fwidth(hatch),hatch))*
        (1.-smoothstep(.09,.34,fwidth(q.x)))*line(a.y-.868,.161);
      float returns=max(line(q.y-24.,.96),line(q.y,.96));
      float marking=max(outline,bar*returns*line(a.x-1.061,.312));
      float occlusion=1.-.317*smoothstep(.69,1.811,a.y)*smoothstep(.53,1.34,a.x);
      float yellow=max(returns,1.-smoothstep(.63,1.01,abs(q.x)));
      if(kind==625){
        marking=line(abs(q.x)-.927,.027);
        yellow=.148;
        occlusion=1.-.481*smoothstep(1.047,1.294,abs(q.x));
        base*=vec3(1.19,1.17,1.046);
      }
      float pock=smoothstep(.351,.683,chips.b-.142*grit);
      float loss=clamp(abrasion*(.08+.863*pock+.32*dirtier),.0,.993);
      vec3 paint=mix(vec3(.712,.659,.504),vec3(.91,.527,.064),yellow);
      c=mix(base,paint*(.93+.131*grit-.28*dirtier),marking*(.96-loss));
      c*=1.-.682*saw+.138*lip;
      float footprint=max(fwidth(q.x),fwidth(q.y));
      float surface=(1.-smoothstep(.003,.018,footprint))*(hash(floor(q*536.))-.5);
      vec3 aggregate=tex(wear,q*1.491);
      c*=.948+.162*(aggregate.b-.494)+.125*surface+.066*chips.g;
      vec3 bounce=vec3(.463,.499,.486)+spot*vec3(.415,.513,.441)+
                  sidelight*vec3(.383,.474,.53);
      if(kind==620){
        vec3 ray=reflect(-v,up);
        vec2 image=q+vec2(ray.x*rampEvent.z,ray.y)*story.x/max(.051,ray.z);
        vec2 source=round(image/6.);
        // Same 32-bit lattice as bayLight, including failed ballasts.
        highp uint lattice=(uint(int(source.x)+1203)*1779033703u)^(uint(int(source.y)+126)*1720413743u);
        lattice^=uint(gameBall.x)|(uint(gameBall.y)<<16u);
        float chance=float(lattice^(lattice>>16u))/4294967296.;
        float d=source.x*6.;
        bool live=(source.y==.0||source.y==4.)&&(d==.0||d==6.||d==18.||d==gameBall.w);
        vec3 bulb=live||chance>=.076+gameBall.z?vec3(.847,1.052,.953):vec3(1.337,.874,.43);
        vec2 delta=image-6.*source;
        vec2 projected=q-vec2(eye.x-rampEvent.x,eye.y-rampEvent.y)*vec2(rampEvent.z,1.);
        vec2 tangent=projected/max(.002,length(projected));
        vec2 scatter=delta-tangent*dot(tangent,delta)*(1.-max(.219,ray.z));
        float glint=exp(-dot(scatter,scatter)/(.165+1.23*dull*dull));
        glint*=1.-smoothstep(2.22,3.,max(abs(delta.x),abs(delta.y)));
        if(source.y>=0.&&source.y<=5.&&(chance>.076||live))
          spec+=bulb*glint*(.174-.113*dull)*irradiance*occlusion*(1.-smoothstep(19.,59.,dist));
        irradiance*=bounce*occlusion;
        highlight(reflect(-v,n),.106+.115*dull,.075+.091*pow(1.-facing,3.));
      }else{
        irradiance*=occlusion;
        highlight(reflect(-v,n),.134+.144*dull,.14);
      }
    }else if(kind==621){
      float endWall=abs(n.x)>.5?1.:0.;
      vec2 g=point*vec2(2.222222,4.444444);
      g.x+=.5*mod(floor(g.y),2.);
      vec2 mortar=abs(fract(g+.5)-.5);
      float grout=max(line(mortar.x,.0097),line(mortar.y,.0191));
      vec3 low=story.z<.5?vec3(.101,.221,.172):story.z<1.5?vec3(.271,.224,.151):
        story.z<2.5?vec3(.127,.219,.246):vec3(.308,.163,.104);
      float white=smoothstep(1.341,1.352,z);
      c=mix(low,vec3(.627,.599,.481),white)*(.961+.131*grit+.086*hash(floor(g)));
      c*=1.-.244*grout-.414*dirtier-.061*old;
      c=mix(c,vec3(.501,.436,.342),.42*abrasion*smoothstep(.673,.878,dust.r));
      float floorShade=.333+.667*smoothstep(.0,.263,z);
      float column=1.-.233*exp(-abs(mid.x)*1.477);
      float falloff=1.-.615*smoothstep(story.x-.73,story.x+1.64,z);
      float cone=1.-smoothstep(.0,2.38+max(.0,story.x-z)*.44,a.x);
      irradiance*=.773+.202*cone+.143*cos(.524*q.x+.42*z);
      irradiance*=1.-.103*line(z-story.x+1.38,.127);
      irradiance*=floorShade*falloff*mix(column,1.,endWall)*(.894+.21*spot);
      highlight(reflect(-v,n),.241-.077*(1.-white),.073);
    }else if(kind==622){
      // Corrugated fibre-cement and alternating wired-glass roof lights.
      vec2 t=q*vec2(6.29921,.83333);
      vec2 g=abs(fract(t+.5)-.5),fw=fwidth(t);
      float thin=smoothstep(.12,.77,fw.x);
      float rib=mix(line(g.x,.12),.24,thin);
      float cap=mix(line(g.y,.018),.036,smoothstep(.16,.71,fw.y));
      float d=abs(mod(q.x+6.,12.)-6.);
      float panel=story.y>0.?line(d-2.614,1.042):.0;
      float frame=max(cap,mix(line(g.x,.023),.046,thin));
      frame=max(frame,line(abs(d-2.614)-1.04,.086));
      frame=max(frame,line(q.y-19.51,.063));
      c=vec3(.432,.417,.368)*(.854+.199*grit-.224*rib-.216*cap);
      c*=1.-.347*dirtier;
      c=mix(c,vec3(.809,.86,.898)*(1.-.64*frame),panel);
      irradiance*=.479+.167*spot+.323*cover+panel*story.y*(4.46-.873*dirtier);
      irradiance*=1.-.45*exp(-abs(d)*3.76);
      highlight(reflect(-v,n),.326,.059);
    }else{
      c=vec3(1.)*(.89+.137*grit-.26*dirtier);
      c*=.661+.339*max(.0,n.z)+.119*max(.0,n.y);
      highlight(reflect(-v,n),.131+.127*abrasion,.142);
    }
  }`
