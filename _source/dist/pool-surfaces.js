import {takeupVS,takeupWater} from './learner-line.js'
import {sprayVS,sprayFS} from './learner-rinse.js'
import {learnerVS,learnerFS,learnerWindowFS} from './learner-finish.js'
// The same low-frequency motion moves the inflated shell, its reflected
// view, the contact shadow and the trailing ripples. gameBall.xy are
// signed offsets, so changing the absolute origin leaves this intact.
const undertow=`
    bool tube=gameBall.x>64.;
    vec2 rest=splash.xy+vec2(gameBall.x-(tube?96.:32.),gameBall.y);
    float phase=seconds*.239+3.173*rest.x;
    vec2 pull=vec2(.269*sin(phase)+.086*cos(phase*1.873),
                   .419*cos(phase*.83)-.114*sin(phase*1.245));
`
// Movement is driven by the very same water clock as the pressure
// disturbances and the recording heard in the changing court.
export const poolVS=`
  ${learnerVS}
  ${sprayVS}
  ${takeupVS}
  if(kind==996){
    ${undertow}
    vec3 hub=vec3(rest,tube?.098:.205);
    vec3 off=P-hub;
    float spin=phase*.683+.216*sin(phase);
    float tilt=(tube?.077:.321)*sin(2.139*phase)+.046*sin(seconds*2.39);
    float beat=.068*cos(phase*2.78)+.023*sin(seconds*2.873);
    mat2 R=mat2(cos(spin),sin(spin),-sin(spin),cos(spin));
    mat2 T=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt));
    mat2 B=mat2(cos(beat),sin(beat),-sin(beat),cos(beat));
    off.xy=R*off.xy;off.xz=T*off.xz;off.yz=B*off.yz;
    N.xy=R*N.xy;N.xz=T*N.xz;N.yz=B*N.yz;
    P=hub+off+vec3(pull,.0097*sin(seconds*2.021+rest.x)-.0034*cos(seconds*3.13));
    local=off;
  }
  if(kind==550||kind==551||(kind>=558&&kind<=561)){
    float side=gameBall.z;
    vec3 anchor=vec3(splash.xy+vec2(.316*side,-.436),.042);
    bool glyph=kind>=558;
    float depth=glyph?(kind==558?1.:kind==559?1.2:kind==560?1.5:1.6):.1*floor(uv.x*.5);
    if(!glyph)uv.x-=20.*depth;
    float t=splash.z;
    float u=clamp((t-.36)/1.78,0.,1.);
    float a=max(0.,t-2.14);
    float damp=exp(-2.87*a);
    vec3 q=P-anchor;
    // The aft end hangs up for a moment. When it breaks the meniscus,
    // buoyancy lets it overshoot, rock, then settle just proud of the water.
    float turn=.24*sin(3.14159*u)+.083*sin(1.41*a);
    float trim=.67*sin(3.14159*u*u)-.417*sin(12.6*a)*damp+.022*sin(3.3*a);
    float bank=.39*sin(3.14159*u)+.294*sin(14.1*a)*damp+.018*sin(3.1*a);
    mat2 R=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
    mat2 T=mat2(cos(trim),sin(trim),-sin(trim),cos(trim));
    mat2 B=mat2(cos(bank),sin(bank),-sin(bank),cos(bank));
    q.xy=R*q.xy;q.yz=T*q.yz;q.xz=B*q.xz;
    N.xy=R*N.xy;N.yz=T*N.yz;N.xz=B*N.xz;
    q.z-=(depth-.032)*(1.-u*(.29+u*.71));
    q.z+=.079*sin(13.71*a)*damp+.0041*sin(4.21*a);
    q.x-=side*(.29*(1.-u)+.232*(1.-exp(-.592*a)));
    q.y+=.084*sin(u*3.14159)+.163*(1.-exp(-.47*a));
    P=anchor+q;local=q;
    kind=glyph?129:kind+2;
  }
  if(kind==562){
    // Four arms share one sweep motor. The minute on the pace dial is
    // continuous, including across saved starting offsets.
    float a=seconds*.1047197551;
    vec2 d=mat2(cos(a),-sin(a),sin(a),cos(a))*uv-uv;
    P.xy+=vec2(-N.y,N.x)*d.x;
    P.z+=d.y;
    local+=vec3(-N.y*d.x,N.x*d.x,d.y);
    kind=20;
  }
  if(kind==556||kind==557){
    float t=splash.z-uv.y;
    if(kind==556){
      float a=clamp(t/uv.x,0.,1.);
      P.xy+=vec2(.014*sin(31.*a+uv.y*7.),.023*sin(13.*a+uv.x*9.));
      P.z+=a*(.042-P.z);
      if(t<0.||t>uv.x)P.z-=3.;
    }else{
      if(t<0.||t>min(.427,uv.x/4.9))P.z-=3.;
      else{
        P.xy+=(P.xy-splash.xy-vec2(.316*gameBall.z,-.436))*2.5*t;
        P.z+=uv.x*t-4.9*t*t;
      }
    }
  }
`

export const poolFS=`
  ${learnerFS}
  ${sprayFS}
  if(kind==996){
    float weld=line(min(uv.x,1.-uv.x),.014);
    float lip=line(abs(uv.y-.5)-.486,.006);
    vec3 tooth=tex(wear,local.xy*vec2(4.5,4.2));
    float dull=.088*finish.r+.037*tooth.r+.039*(1.-upkeep.x);
    c=vec3(1.034-.441*weld-.197*lip-.541*dull);
    vec3 N2=normalize(n+.012*(tooth-.5));
    float glaze=.187+.268*(1.-smoothstep(.068,.14,P.z));
    highlight(reflect(-v,N2),.047+dull,glaze);
    spec+=vec3(.11)*pow(1.-facing,3.)*smoothstep(.007,.31,L.g);
  }
  // Colors on m22 and m23 come from the ceramic body. m540 accepts
  // locally coloured straps, nosings and individual hand-set borders.
  if(kind==22||kind==23||kind==540){
    bool floorTile=kind==23;
    float family=mod(story.x,4.);
    float style=floor(story.x*.25);
    bool relief=mod(floor(story.z*.5),2.)>.5;
    bool ledge=abs(n.z)>.7;
    vec2 grid=plane;
    if(!ledge)grid.y-=.205;
    vec2 scale=floorTile?(family==0.||family==3.?vec2(4.36,8.72):vec2(6.56)):
       kind==540?vec2(12.5):vec2(6.56);
    bool schoolTile=floorTile&&uv.x>1.5&&uv.x<3.5;
    bool lockerTile=floorTile&&uv.x>3.5;
    if(schoolTile)scale=family<1.5?vec2(6.5617,13.1234):vec2(9.84);
    if(lockerTile)scale=vec2(8.1967);
    vec2 p=grid*scale;
    // Derivatives before the stagger, never across a running bond seam.
    vec2 fw=max(fwidth(p),vec2(.0001));
    if(floorTile&&family==3.)p.x+=.5*mod(floor(p.y),2.);
    vec2 tile=floor(p),f=fract(p)-.5,j=.5-abs(f);
    float toss=hash(tile);
    vec2 width=scale*(floorTile?.00174:.00126);
    vec2 lineWidth=(1.-smoothstep(.48*width,width+.53*fw,j))*width/(width+.17*fw);
    float joint=max(lineWidth.x,lineWidth.y);
    vec3 deposits=tex(wear,plane*vec2(.467,.21));
    float low=1.-smoothstep(.02,.58,P.z);
    float dirty=min(1.,.34*abrasion+soil*(1.72-1.6*deposits.r+.33*lower));
    float tide=exp(-abs(P.z-.068-.008*finish.b)*24.);
    vec3 glaze=floorTile?mix(vec3(.482,.559,.547),vec3(.57,.532,.429),step(1.5,style)):vec3(.823,.874,.843);
    if(floorTile&&family==1.)glaze*=vec3(.87,.982,1.07);
    if(schoolTile)glaze=family<.5?vec3(.397,.21,.128):family<1.5?vec3(.376,.415,.375):
      family<2.5?vec3(.222,.291,.361):vec3(.516,.461,.328);
    if(lockerTile)glaze=family<1.5?vec3(.216,.331,.392):vec3(.527,.448,.376);
    if(kind==540)glaze=vec3(1.);
    if(relief&&!ledge&&kind==22&&P.z>.87&&P.z<1.6){
      float band=1.-smoothstep(.47,.51,abs(p.y-7.5));
      float ribbon=.87*(1.-smoothstep(.02,.089,abs(p.y-6.64)));
      vec3 ink=style<.5?vec3(.03,.194,.223):style<1.5?vec3(.052,.109,.232):style<2.5?vec3(.342,.13,.083):vec3(.526,.349,.067);
      glaze=mix(glaze,ink,max(band,ribbon));
    }
    c=glaze*(.901+.102*toss+.094*dirt.g-.073*finish.r);
    c+=vec3(.026,.012,-.008)*smoothstep(.64,.93,toss);
    vec3 grout=mix(vec3(.566,.583,.542),vec3(.134,.138,.101),dirty);
    c=mix(c,grout,joint*(kind==540?.46:1.));
    c*=1.-vec3(.38,.33,.23)*tide*dirty;
    c*=1.-vec3(.084,.106,.129)*low*dirty;
    // A rubbed tread has a fine rough tooth. Vitreous wall tiles have
    // rolled edges, slight independent tilts and a little orange peel.
    float wet=1.-smoothstep(.08,.51,P.z);
    float sheenWet=wet*(.21+.79*smoothstep(.19,.62,finish.g+.22*dirt.b-.09*deposits.g));
    vec2 roll=(1.-smoothstep(vec2(.003),vec2(.046)+fw*.42,j))*sign(f);
    roll*=vec2(.045)/(vec2(.045)+fw);
    vec2 bump=.101*roll+.016*(vec2(toss,hash(tile+7.13))-.5)+.011*(deposits.bg-.5);
    vec3 X=ledge?vec3(1.,0.,0.):normalize(vec3(n.y,-n.x,.000001));
    vec3 N2=normalize(n+bump.x*X+bump.y*cross(n,X));
    float rough=(floorTile?.137:.058)+.071*finish.r+.031*deposits.b-.052*sheenWet;
    float shine=(.23+.46*sheenWet+.11*upkeep.x)*(1.-.946*joint);
    highlight(reflect(-v,N2),max(.029,rough),shine*smoothstep(.019,.15,L.g));
    float graze=pow(1.-clamp(dot(N2,v),0.,1.),3.8);
    spec+=vec3(.067,.093,.113)*graze*shine*min(1.,L.g*3.);
    if(P.z<.87){
      vec2 t=local.xy+vec2(.32,.23)*P.z;
      float time=seconds*.37;
      vec2 drift=sin(t.yx*6.2+time+.57*cos(t*4.73-time*.81));
      float rays=sin(t.x*9.41+t.y*3.55+drift.x*.87+time*.64)
               +cos(t.y*11.57-t.x*2.88+drift.y*1.14-time*.87);
      float lace=exp(-5.4*abs(rays+.37*drift.x));
      c+=vec3(.034,.12,.126)*lace*(1.-smoothstep(-.4,.87,P.z));
    }
    if(floorTile)polished=(.68+.26*sheenWet)*(1.-joint);
  }
  if(kind==541){
    // Slatted acoustic lining, porous dark backing visible between laths.
    float u=local.y*21.82;
    float resolved=1.-smoothstep(.19,.8,fwidth(u));
    float slot=mix(.122,line(fract(u+.5)-.5,.061),resolved);
    float lightFall=resolved*line(fract(u+.431)-.5,.031);
    float tint=mix(.51,hash(vec2(floor(u),floor((local.x+.3)/6.))),resolved);
    vec3 grain=tex(patina,vec2(local.x*.131,local.y*2.6));
    c=vec3((.76+.18*tint+.25*grain.g-.134*grain.r)*(1.-.852*slot)+.116*lightFall);
    highlight(reflect(-v,n),.138,.061);
  }else if(kind==542){
    // Translucent insulated glazing. Block out the horizon with a
    // stippled inner leaf, uneven sky and a dark gasket on each pane.
    float h=clamp((P.z-2.83)*.21,0.,1.);
    vec3 cloud=tex(wear,plane*vec2(.064,.12));
    float frost=tex(plaster,plane*vec2(1.86,.951)).r;
    float run=tex(patina,plane*vec2(.8,.119)).g;
    float mist=.67+.39*h+.19*cloud.g+.12*run+.19*frost;
    float gasket=1.-smoothstep(.0,.034,edge(.5-box));
    c=mix(vec3(.85,.89,.93),vec3(.987,1.,1.),h)*mist;
    c*=1.-.227*gasket-.088*soil*(1.-h)*run;
    highlight(reflect(-v,n),.143,.071);
  }else if(kind==543){
    // Powder-coated steel, phenolic partitions and the baked finish
    // around locker hinges. A polished return catches the light first.
    float rim=1.-smoothstep(0.,.037,edge(.5-box));
    float wipe=tex(wear,plane*vec2(.72,.37)).r;
    c=vec3(.862+.186*finish.b-.094*finish.r+.113*rim+.073*wipe);
    highlight(reflect(-v,n),.079+.078*finish.r,.317+.118*rim);
    spec+=vec3(.023,.026,.031)*(.71+.31*rim)*pow(1.-facing,3.);
  }else if(kind==544){
    // Wet iroko slats with small differences in grain, hard end seams
    // and isolated spots where residual water has filled the pores.
    vec2 q=(abs(n.z)>.72?local.yx:plane)*vec2(.26,2.4);
    vec3 grain=tex(patina,q);
    float fibre=tex(carpet,q*vec2(.47,1.41)).r;
    float pore=smoothstep(.48,.79,grain.g+.23*fibre);
    c=vec3(.724+.337*fibre+.232*grain.b-.176*grain.r-.092*finish.r);
    highlight(reflect(-v,n),.077+.116*grain.r,.312-.186*pore);
  }else if(kind==547){
    float u=P.z*61.;
    float louvre=line(fract(u+.5)-.5,.318);
    float fold=line(fract(u+.19)-.5,.075);
    c=vec3(.093+.823*louvre+.241*fold);
    highlight(reflect(-v,n),.072,.317*louvre);
  }else if(kind==549){
    float span=abs(uv.y-.5);
    float tubes=.28+.73*exp(-abs(span-.233)*6.13);
    float ribs=line(fract(uv.x*132.+.5)-.5,.077);
    c=vec3(.57+.41*tubes-.073*ribs);
    c*=1.-.189*smoothstep(.42,.51,abs(uv.x-.5))-.115*finish.r;
  }else if(kind==552||kind==553){
    vec3 foam=tex(carpet,local.xy*vec2(4.2,3.8));
    c=vec3(.897+.182*foam.r-.174*finish.r);
    highlight(reflect(-v,n),kind==552?.143:.047,kind==552?.154:.429);
  }else if(kind==563){
    float strand=uv.x*3.+uv.y*5.;
    float rib=line(fract(strand+.5)-.5,.233);
    c=vec3(.69+.19*rib-.17*finish.r);
    highlight(reflect(-v,n),.19,.084);
  }else if(kind==564){
    float seam=1.-smoothstep(.0,.012,abs(abs(fract(uv.x+.5)-.5)-.05555));
    float strip=1.-step(.056,abs(fract(uv.x+.5)-.5));
    float fade=smoothstep(.35,.8,finish.b)*abrasion;
    c=vec3(.93-.227*seam-.123*finish.r+.067*strip);
    c+=vec3(.069,.052,.032)*fade;
    highlight(reflect(-v,n),.138+.085*fade,.169+.192*strip);
  }else if(kind==565){
    // Soft polymer on a raised drainage grid, a wider band at the edge.
    vec2 p=plane*31.7,fw=max(fwidth(p),vec2(.0001));
    float l=1.-smoothstep(.31,.92,max(fw.x,fw.y));
    vec2 j=.5-abs(fract(p)-.5);
    float slot=smoothstep(.115,.145+l*.031,min(j.x,j.y));
    float inner=smoothstep(.012,.024,min(.5-abs(uv.x-.5),.5-abs(uv.y-.5)));
    float roll=1.-smoothstep(.0,.051,abs(min(j.x,j.y)-.122));
    float shade=mix(.53,(1.-.849*slot)+.241*roll,l);
    c=vec3(mix(.917,shade,inner)*(.887+.134*finish.r));
    highlight(reflect(-v,n),.167,.173*(1.-slot*l));
  }else if(kind==555){
    // Loop pile, doubled hems and a narrow contrasting woven band.
    vec3 nap=tex(carpet,uv*vec2(1.6,2.4));
    float seam=max(line(uv.y-.791,.016),line(uv.y-.858,.027));
    float hem=1.-smoothstep(.0,.038,edge(.5-box));
    c=vec3(.764+.373*nap.r-.071*finish.r+.096*hem+.116*(1.-facing));
    c*=1.-seam*vec3(.73,.59,.43);
    c*=1.-.317*line(uv.y-.892,.005);
  }else if(kind==556||kind==557){
    float edgeLight=pow(1.-facing,1.7);
    c=vec3(.19,.326,.334)*(1.-facing)+vec3(1.72)*edgeLight;
    highlight(reflect(-v,n),.047,.821);
  }
`

// The resolved buffer contains the real lining, lane marks, submerged
// handrails and treads. Reproject a refracted ray against that depth,
// then reject hits on dry coping or on an object above the meniscus.
export const poolWaterFS=`
  ${learnerWindowFS}
  if(kind==24){
    vec2 screen=gl_FragCoord.xy/viewport;
    vec2 q=P.xy;
    float tm=seconds*.68;
    float blur=smoothstep(.02,.21,max(fwidth(q.x),fwidth(q.y)));
    vec2 swell=tex(wear,q*.119+vec2(tm*.021,.0)).rg-.43;
    vec2 broad=vec2(sin(dot(q,vec2(4.,8.3))+tm),
                   sin(dot(q,vec2(-7.,6.5))-tm));
    vec2 small=vec2(sin(q.y*32.-tm)+.56*cos(q.x*51.-tm),
        cos(q.y*27.+tm)+.66*cos(q.x*22.+tm*2.));
    vec2 ripple=.41*broad+.23*small*(1.-blur)+swell*.91
               +.147*sin(q.yx*28.31+sin(8.7*q+tm)+tm*1.14);
    float wake=0.;
    for(int i=0;i<3;i++){
      float age=splash.z-(i==0?.09:i==1?1.72:2.14);
      bool pressure=i!=2;
      if(age>.0&&age<4.2&&(pressure||story.z>=24.)){
        vec2 shift=i==0?vec2(0.):i==1?vec2(.69*story.y,-.55):vec2(.316*story.y,-.436);
        vec2 delta=q-splash.xy-shift;
        float r=length(delta);
        float phase=r-1.08*age+.052*dot(swell,delta)+.026*ripple.x;
        float amp=exp(-3.8*abs(phase)-.55*age)*smoothstep(.0,.09,age);
        amp*=.77+.22*sin(4.1*delta.y+1.6*delta.x+.58*ripple.y);
        float crest=cos(31.*phase-6.*phase*phase)+.31*cos(44.*phase+.72*age);
        ripple+=(pressure?3.7:2.11)*delta/(r+.03)*crest*amp;
        wake+=amp*crest;
      }
    }
    float meniscus=0.;
    if(story.z>=24.&&splash.z>1.92){
      float a=max(0.,splash.z-2.14),s=story.y;
      float angle=.704*s-.083*sin(1.41*a);
      vec2 center=splash.xy+vec2(.316*s-.232*s*(1.-exp(-.592*a)),-.436+.163*(1.-exp(-.47*a)));
      vec2 t=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*(q-center);
      vec2 d=abs(t)-vec2(.102,.176);
      float rim=length(max(d,vec2(0.)))+min(max(d.x,d.y),0.)-.043;
      float contact=smoothstep(1.94,2.184,splash.z)*(1.-.725*exp(-3.21*a));
      ripple+=normalize(q-center+.00001)*.86*exp(-27.*abs(rim))*contact;
      meniscus=contact*exp(-max(.0,rim)*31.);
    }
    if(gameBall.x>8.){
      ${undertow}
      vec2 relative=q-rest-pull;
      float radius=length(relative);
      if(radius<1.528){
        float rim=tube?abs(radius-.269)-.087:radius-.151;
        meniscus+=.96*exp(-max(.0,rim)*31.);
        float push=exp(-19.*abs(rim));
        float trail=max(.0,rim);
        float bow=sin(43.*trail-4.1*seconds-.81*dot(relative,pull));
        vec2 rad=relative/(radius+.016);
        ripple+=rad*(push*1.42+.716*bow*exp(-3.78*trail));
        wake+=.341*bow*exp(-4.3*trail);
      }
    }
    // The tiny teaching pool is fed by an old drinking tap on a stand.
    // Successive wavefronts start at the foot of the jet, after its free
    // fall, and carry on spreading while the final drops disappear.
    if(encounter>=800.&&encounter<806.){
      float t=encounter-800.-.82264;
      vec2 from=q-rampEvent.xy;
      float radius=length(from)+.0001;
      float shape=.82*ripple.x+.224*sin(dot(from,vec2(11.,9.1))+3.8*t)+.381*ripple.y;
      float age=t-(radius+.019*shape*smoothstep(.021,.263,radius))/.492;
      float energy=smoothstep(.0,.194,age)*(1.-smoothstep(2.407,2.799,age));
      float impulse=energy*exp(-4.18*radius)*(.82+.21*shape);
      float fineWake=sin(38.613*age+.949*sin(12.49*age))+.43*sin(72.76*age+.77*shape);
      wake+=impulse*(.941*fineWake+3.478*exp(-31.*radius));
      ripple+=from/radius*impulse*(3.74*fineWake+1.13*sin(17.86*age));
      meniscus+=.58*impulse*exp(-22.*radius);
    }
    ${takeupWater}
    // A pressure wave crosses the unoccupied tank. Two trains of
    // transverse ripples trail the bow. At the coping their energy
    // spreads back into the water from a stationary point of impact.
    float aeration=0.;
    if(background.w>=0.&&abs(background.z)>1.5){
      vec2 p=q-background.xy;
      float dir=sign(background.z),run=abs(background.z);
      float along=p.y*dir;
      if(along>=0.&&along<=run&&abs(p.x)<3.18){
        float age=background.w,advance=(age-.32)/4.92;
        float behind=advance*run-along;
        float crossStream=p.x+.081*sin(along*1.684)+.03*ripple.x;
        float width=sqrt(.016+crossStream*crossStream);
        float ridge=width-.407*behind-.166+.047*ripple.y+.071*swell.y;
        float alive=smoothstep(.16,.71,age)*(1.-smoothstep(5.24,7.79,age));
        float tail=smoothstep(-.32,.19,behind)*exp(-.338*max(behind,0.));
        float bow=alive*tail*(1.-smoothstep(2.19,3.18,width));
        float crest=exp(-34.*ridge*ridge);
        float train=sin(21.*ridge)*exp(-4.3*ridge*ridge);
        float trough=cos(13.45*behind+.31*ripple.x)*exp(-7.3*width*width);
        vec2 lateral=vec2(crossStream/width,.429*dir);
        ripple+=bow*(lateral*(4.8*crest+3.1*train)+vec2(.0,dir*trough*4.74));
        float rim=length(vec2(crossStream,along-run));
        float phase=(age-5.24)*1.32-rim;
        float hit=smoothstep(-.09,.22,phase)*exp(-1.91*max(phase,0.)-.49*rim);
        ripple+=hit*vec2(crossStream,dir*(along-run))/(rim+.01)*sin(20.3*phase)*4.91;
        float churn=bow*(crest+.35*abs(trough))+.73*hit;
        float froth=tex(plaster,p*vec2(2.47,1.06)+vec2(.11,-.81*dir)*age).g;
        aeration=churn*(.031+.503*smoothstep(.421,.769,froth+.184*swell.x+.049*train));
        wake+=.73*churn;
      }
    }
    vec3 wave=normalize(vec3(.044*ripple.x,.042*ripple.y,1.));
    float l=1./gl_FragCoord.w;
    float planeDepth=gl_FragCoord.z;
    float below=textureLod(bedDepth,screen,0.).x;
    float path=clamp(.080002/(2.00004-2.*below)-l,0.,4.5)/max(.4,-dot(v,forward));
    vec3 ray=refract(-v,wave,.75);
    float distanceInWater=clamp(path*facing/max(.31,-ray.z),0.,4.);
    vec3 hit=P-eye+distanceInWater*ray;
    vec2 projected=.5+.5*vec2(dot(hit,rt),dot(hit,up))*lens/max(.31,dot(hit,forward));
    // The displacement must tend toward zero at a water/air edge:
    // moving a sample past the dry foreground can duplicate the lane T.
    vec2 displacement=clamp(projected-screen,vec2(-.028),vec2(.028));
    vec2 deflection=.19*displacement+ripple*vec2(.0027,.0068)*min(1.,path*1.6);
    vec2 lookup=screen+deflection;
    float depth2=textureLod(bedDepth,lookup,0.).x;
    if(depth2<planeDepth||any(lessThan(lookup,vec2(.001)))||any(greaterThan(lookup,vec2(.999))))lookup=screen;
    vec3 tiles=textureLod(bedMap,lookup,0.).rgb;
    float caustic=pow(max(0.,1.-abs(ripple.x+ripple.y)*1.48),4.);
    float shaft=.12+.74*smoothstep(.03,.61,L.g)*smoothstep(.06,.68,swell.g+.39+.13*ripple.x);
    vec3 absorption=exp(-distanceInWater*vec3(.946,.313,.203));
    vec3 haze=vec3(.025,.326,.383)*(.56+.651*sqrt(min(1.,L.g)));
    vec3 bed=mix(haze,tiles,absorption)*(.947+.21*caustic*shaft);
    vec2 offset=ripple*vec2(.013,.029)*smoothstep(.0,.29,facing);
    vec3 mirrored=texture(mirrorMap,clamp(screen+offset,.002,.998)).rgb;
    float fresnel=.059+.919*pow(1.-clamp(dot(wave,v),0.,1.),4.19);
    bed*=1.+.117*wake;
    vec3 glint=sheen(reflect(-v,wave),.027);
    vec3 water=sqrt(mix(bed*bed,mirrored*mirrored*vec3(.919,1.,1.029),fresnel));
    water+=.189*glint+.117*pow(mirrored,vec3(7.));
    water=mix(water,vec3(.814,.959,.972),min(.81,aeration));
    water*=1.-.22*meniscus;
    outColor=vec4(water,1.);return;
  }
`
