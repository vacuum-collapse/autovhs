import {rasterVS} from './enfilade-tube.js'
import {looseDoorVS} from './enfilade-partition.js'
import {printUV} from './printing.js'

const sky=printUV('lake',0,0),bank=printUV('lake',1,1)

// XY screen positions are never used as hinges. The open leaf, blind
// slat and frame stay attached to their own pivots through a replay.
export const flatVS=`
  ${rasterVS}
  if(kind==670||kind==671){
    float code=floor(uv.x/64.+.5),side=uv.y>96.?1.:-1.;
    float slot=mod(code,8.),sequence=floor(code/8.);
    vec2 pin=vec2(uv.x-code*64.,uv.y-(side>0.?128.:0.));
    float t=encounter-slot*120.;
    float open=side<0.?smoothstep(.852,3.014,t):smoothstep(2.14,4.075,t);
    float catchTime=max(0.,t-(side<0.?3.014:4.075));
    if(sequence>.5){
      float a=.12+.548*(sequence-1.)+(side>0.?.134:0.);
      float b=3.18+.252*sequence+(side>0.?.258:0.);
      open=1.-smoothstep(a,a+1.15,t)+smoothstep(b,b+1.637,t);
      catchTime=max(0.,t-(t>b?b+1.637:a+1.15));
    }
    float settle=sin(9.71*catchTime)*exp(-3.78*catchTime);
    float a=-side*(.061+1.494*open+.032*settle);
    ${looseDoorVS}
    mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
    P.xy=pin+R*(point.xy-pin)+vec2(0.,offset);
    N.xy=R*norm.xy;
    kind=kind==670?668:31;
  }else if(kind==672||kind==673){
    float code=floor(uv.x/64.+.5);
    float slot=mod(code,8.),edge=mod(floor(code/8.),4.);
    vec2 forward=edge<.5?vec2(0.,1.):edge<1.5?vec2(-1.,0.):
                 edge<2.5?vec2(0.,-1.):vec2(1.,0.);
    vec2 basis=kind==672?forward:vec2(-forward.y,forward.x);
    float time=encounter-slot*120.;
    float layer=floor(uv.y/8.);
    vec2 anchor=vec2(uv.x-code*64.,uv.y-layer*8.);
    float t=max(time-(kind==672?2.833:1.846),0.);
    float a=kind==672?
      1.16*smoothstep(1.054,2.833,time)+.051*sin(27.5*t)*exp(-5.41*t):
      -.236*smoothstep(1.621,1.846,time)+.046*sin(18.4*t)*exp(-5.5*t);
    mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
    vec2 bar=vec2(dot(point.xy,basis),point.z);
    vec2 shift=anchor+R*(bar-anchor)-bar;
    vec2 dir=vec2(dot(norm.xy,basis),norm.z);
    vec2 delta=R*dir-dir;
    P+=vec3(basis*shift.x,shift.y);N+=vec3(basis*delta.x,delta.y);
    if(kind==672)kind=442;
    else if(mod(layer,4.)>1.5){
      kind=601;
      uv=mix(vec2(${sky}),vec2(${bank}),vec2(step(31.5,code),step(3.5,layer)));
    }else{
      kind=mod(layer,4.)>.5?20:668;
      uv=vec2(.5);
    }
  }else if(kind==674){
    float slot=floor(uv.x/8.);
    float time=encounter-slot*120.;
    if(time<1.482||time>1.74){
      kind=116;
      uv.x=mod(uv.x,8.);
      if(time>1.74)uv.x=6.+mod(uv.x,2.);
    }
  }`

export const flatFS=`
  }else if(kind>=660&&kind<=663){
    // Paper widths are half a metre. Front edges lift at the paste
    // line, with dark fibres on one lip and a pale edge on the other.
    vec2 k=vec2(uv.x,-P.z);
    // The old plaster map contains a complete skirting-to-ceiling
    // gradient with a chipped edge. It must not tile vertically.
    vec3 thread=tex(patina,k*vec2(1.264,1.58));
    float ledge=abs(.979-.288*(P.z-.119));
    vec3 base=tex(plaster,vec2(.497+.0784*uv.x,clamp(ledge,.023,.991)));
    vec3 tooth=tex(carpet,k*vec2(1.71,2.11));
    float distress=uv.y;
    float seam=fract((k.x+.0018*thread.g)/.53);
    vec3 leak=tex(wear,k*vec2(.272,.178)+vec2(.17,.53));
    float age=.739+.163*thread.g+.243*base.g+.17*(tooth.g-.53);
    vec2 warped=k+.0024*(thread.gb-.5);
    float relief=0.;
    c=vec3(age);
    if(kind==661){
      float f=tex(brocade,warped/vec2(.73,.82)).b;
      float sprig=smoothstep(.12,.349,f);
      float bud=smoothstep(.581,.812,f);
      vec3 ink=mix(vec3(.672,.761,.583),vec3(.817,.446,.411),bud);
      c*=mix(vec3(1.),ink,.731*sprig);
      relief=f;
    }else if(kind==662){
      float f=tex(brocade,warped/vec2(.53,.68)).g;
      c*=mix(vec3(1.),vec3(.673,.56,.451),f*.76);
      relief=f;
    }else if(kind==663){
      c*=.43+.916*tex(wallpaper,k*vec2(.427,.297));
    }
    if(kind!=660)c*=.998-.207*line(seam-.004,.0029)+.162*line(seam-.011,.0023);
    float wet=distress*(.21+.53*soil+.47*abrasion);
    float bloom=smoothstep(.327,.719,leak.b+.346*finish.r);
    float foot=(1.-smoothstep(.064,.719,P.z))*(.21+bloom);
    float tide=wet*(.477*bloom+.216*foot+.17*muck);
    float salt=smoothstep(.04,.453,.893-base.g);
    float decay=clamp((.513*distress+.52*soil+.28*abrasion)*salt,0.,1.);
    c*=1.-vec3(.846,.919,.992)*min(.86,tide);
    c=mix(c,base*vec3(.821,.766,.673),decay*.973);
    c*=1.-.21*decay;
    c*=.897+.103*smoothstep(.085,.317,P.z);
    highlight(reflect(-v,normalize(n+.063*(thread.gbr-.53))),.392-.113*relief,.035+.042*relief);
  }else if(kind>=664&&kind<=667){
    vec2 k=local.xy;
    vec3 fibre=tex(carpet,k*vec2(1.372,1.127));
    vec3 fleck=tex(patina,k*vec2(.672,.519));
    float distress=uv.x;
    float dragged=tex(wear,k*vec2(.161,.304)).b;
    float mark=smoothstep(.452,.712,dragged+.231*finish.r)*distress;
    if(kind==664){
      vec3 wool=tex(carpet,k*.183);
      // Broken, slightly oblique tracks left by brushing the pile.
      float sweep=16.52*k.y+8.77*wool.g+1.731*fleck.g+1.243*sin(2.19*k.x);
      float nap=.027*sin(sweep)*smoothstep(.261,.747,wool.r+.257*fleck.b)
        +.097*(fleck.g-.5)+.182*(fibre.r-.5);
      c=vec3(.375+.473*fibre.g+.28*wool.g+.315*wool.b+.218*fibre.b+nap);
      c*=1.-.265*mark-.128*muck;
      c+=vec3(.112,.097,.083)*pow(1.-facing,3.);
      highlight(reflect(-v,n),.733,.024);
    }else if(kind==665){
      // Six oak staves per basket. End grain catches the light at
      // ninety degrees to its partner across the next panel.
      vec2 p=k/.486;
      vec2 id=floor(p);
      bool turned=mod(id.x+id.y,2.)>.5;
      vec2 board=turned?p.yx:p;
      board.y*=6.;
      float shard=hash(floor(board));
      vec2 grain=(turned?k.yx:k)*vec2(.516,6.42)+shard;
      vec3 wood=tex(patina,grain);
      float wave=sin(grain.y*68.+wood.b*4.13+wood.g*1.7);
      float worn=.59*fleck.g+.353*shard;
      vec2 joint=(.5-abs(fract(board)-.5))*vec2(.486,.081);
      float gap=line(min(joint.x,joint.y),.00127);
      float detail=1.-smoothstep(.032,.219,fwidth(grain.y));
      c=vec3(.678+.218*wood.g+.323*shard+.141*fleck.g+.107*wave*detail);
      c*=1.-.64*gap-.127*mark;
      float rough=.104+.114*mark+.176*worn;
      polished=(.663-.2*distress)*(1.-gap)*step(P.z,.025);
      highlight(reflect(-v,normalize(n+.029*(wood.bgr-.5))),rough,.117);
    }else if(kind==666){
      vec2 tile=k/.303;
      float joint=line(edge(.5-abs(fract(tile)-.5)),.0064);
      float diamond=1.-smoothstep(.144,.163,dot(.5-abs(fract(tile)-.5),vec2(1.)));
      c=vec3(.816+.294*fibre.r+.252*fleck.b)*(1.-.76*diamond-.46*joint-.131*mark);
      polished=.524*(1.-joint)*step(P.z,.025);
      highlight(reflect(-v,n),.172+.093*mark,.139);
    }else{
      vec3 stipple=tex(patina,k*.914);
      vec3 grain=tex(carpet,k*.726);
      float spot=smoothstep(.569,.881,finish.r+.48*fleck.r);
      c=vec3(.732+.261*stipple.g+.296*grain.b);
      c*=1.-vec3(.611,.74,.813)*distress*(.631*spot+.296*mark);
      highlight(reflect(-v,n),.515,.037);
    }
  }else if(kind==668){
    vec2 q=abs(n.z)>.76?local.yx:plane;
    vec3 silk=tex(wear,q*vec2(1.3,.96));
    vec3 taper=tex(patina,q*vec2(.895,.697));
    float layer=floor(q.x*5.36);
    float crown=sin((q.y+layer)*4.673)*.041;
    float heart=abs(fract(q.x*5.36+.027*crown)-.5);
    float sweep=q.x+.013*(taper.b-.49)+crown*(.21+heart);
    vec3 ring=tex(patina,vec2(sweep*3.174,q.y*.274)+layer);
    float ripple=sweep*421.3+ring.g*6.738+silk.r*2.013;
    float detail=1.-smoothstep(.53,3.8,fwidth(ripple));
    float cut=.574+.382*ring.g+.391*ring.b+.089*silk.b;
    c=vec3(cut+.073*sin(ripple)*detail-.093*muck);
    vec3 R=reflect(-v,normalize(n+.027*(ring.gbr-.51)));
    highlight(R,.124+.086*abrasion,.143);
    spec+=vec3(.039,.032,.022)*line(R.z-.41,.126)*smoothstep(.006,.43,L.g);
  }else if(kind==669){
    vec3 chalk=tex(patina,plane*vec2(4.352,5.011));
    c=vec3(.39+.493*chalk.g+.291*finish.b+.328*chalk.b+.13*finish.g);
    c*=1.-.26*muck;
    highlight(reflect(-v,n),.561,.027);
  }else if(kind==674){
    float time=encounter-floor(uv.x/8.)*120.-1.482;
    vec2 p=2.*(vec2(mod(uv.x,2.),uv.y)-.5);
    float h=max(.009,1.-smoothstep(.0,.109,time));
    float w=max(.011,1.-smoothstep(.071,.154,time));
    float lineLight=(1.-smoothstep(.846,1.,abs(p.x)/w))*exp(-abs(p.y/h)*2.1);
    float last=exp(-dot(p,p)*917.)*(1.-smoothstep(.143,.255,time));
    c=vec3(.014,.019,.022)+vec3(.928,1.147,1.415)*
      (lineLight*(1.-smoothstep(.114,.162,time))+1.357*last);
    irradiance=vec3(1.);
  }else if(kind==675&&uv.y>1.5){
    // Bowl and drops remain separate from the room's mirrored plates.
    // The fluting of the pressed opal resolves into its average in motion.
    float turn=uv.x*6.2831853;
    vec3 beam=normalize(vec3(-cos(turn),sin(turn),.217));
    float graze=pow(1.-facing,3.);
    vec3 cloud=tex(patina,vec2(uv.x*2.,uv.y*.647));
    float oxide=(.183*soil+.211*finish.r)*(.737+.497*cloud.g);
    if(uv.y<3.5){
      float t=uv.y-2.;
      float arc=turn*48.+1.2*t;
      float fade=1.-smoothstep(.891,3.8,fwidth(arc));
      float rib=cos(arc);
      float rim=exp(-19.*abs(t-.948));
      float collar=exp(-11.*abs(t-.234));
      float wash=.438+.311*facing+.463*exp(-9.7*sqr(t-.574));
      float cut=1.+fade*(.143*rib-.048*cos(arc*2.));
      float ground=.869+.196*cloud.g-.223*oxide;
      c=vec3(ground*cut*wash*(1.-.196*rim-.417*collar));
      vec3 curl=vec3(n.y,-n.x,0.)*(.142*sin(arc)*fade);
      vec3 ray=reflect(-v,normalize(n+curl));
      float shine=pow(abs(ray.z),9.);
      spec=vec3(.123,.143,.169)*(shine+.615*graze);
      highlight(ray,.131+.091*oxide,.261);
    }else if(uv.y<5.5){
      // The glass is cut on six sides. Each facet returns either a
      // reflection of the bowl, a patch of ceiling or the dark furniture.
      vec3 ray=reflect(-v,n);
      vec3 facet=normalize(n+vec3(.07,.01,-.05));
      vec3 r=reflect(-v,facet);
      float edgeFlash=pow(abs(dot(beam,ray)),4.);
      float spark=pow(abs(dot(beam,r)),21.);
      vec3 path=refract(-v,dot(n,v)>0.?n:-n,.648);
      float view=dot(path,beam);
      float bowl=smoothstep(.15,.83,view);
      float split=sin(21.*path.z+7.*dot(ray.xy,beam.xy)+uv.y*13.);
      float shard=smoothstep(-.43,.47,split);
      float room=.486+.237*path.z+.127*cloud.b;
      float crest=1.-smoothstep(.2,.82,abs(uv.y-4.841));
      float flashline=.054+.106*room+.22*edgeFlash+.041*crest;
      float glow=bowl*(.336+.451*shard)+.111*max(0.,path.z);
      c=vec3(flashline+glow)*(1.-oxide);
      vec3 salt=vec3(.69,.78,.847);
      spec=salt*(.049*graze+1.246*spark+.107*edgeFlash*shard);
      irradiance=mix(irradiance,vec3(dot(L,vec3(.21,.72,.07))),.43);
      highlight(ray,.048,.449);
    }else{
      // The window and the dark rail leave broken streaks in aged brass.
      // Pressed leaves, above the bottom lip, alternate left and right.
      bool rim=uv.y>7.5;
      float height=uv.y-8.;
      float phase=turn*44.;
      float fade=1.-smoothstep(.79,3.8,fwidth(phase));
      float leaves=0.;
      if(rim){
        float arc=.454+.128*sin(phase);
        float vine=exp(-48.*abs(height-arc));
        float w=abs(sin(.5*phase+.61*(height-.46)));
        float leaf=smoothstep(.011,.059,w)*(1.-smoothstep(.059,.323,w));
        leaf*=1.-smoothstep(.063,.241,abs(height-.47));
        leaves=(vine+.86*leaf)*fade;
      }
      vec3 burnished=n+.026*(cloud.gbr-.51);
      burnished+=vec3(.138*n.y,-.138*n.x,.116*cos(phase))*leaves;
      vec3 ray=reflect(-v,normalize(burnished));
      float sky=pow(abs(ray.x),10.)*exp(-5.1*abs(ray.z-.13));
      float rail=exp(-16.*abs(ray.z+.11));
      float room=.219+.137*ray.z-.126*rail;
      float lightEdge=exp(-8.*abs(ray.z-.652));
      float strip=room+.84*lightEdge+.302*sky+.132*graze;
      c=vec3(.296+.47*leaves+.136*cloud.b)*(1.-.618*oxide);
      spec=vec3(.484,.309,.122)*strip*(1.-oxide);
      spec+=vec3(.444,.336,.123)*leaves*(.149+.341*lightEdge+.291*sky);
      lobeTint=vec3(1.,.817,.572);
      highlight(ray,.084+.076*oxide,.253);
    }
  }else if(kind==675){
    // A window reveals a cool, dark light well. A bevelled backed
    // pane above a mantel returns a much larger part of the room.
    bool silver=uv.x>1.5;
    vec2 glass=uv-vec2(silver?2.:0.,0.);
    vec2 rim=min(glass,1.-glass);
    vec2 samplePoint=silver?glass+dot(local.xy,n.xy)*vec2(.191,.327):plane;
    vec3 wipe=tex(wear,samplePoint*(silver?vec2(.748,.937):vec2(2.48,.44)));
    vec3 breath=tex(patina,samplePoint*(silver?vec2(.857,.932):vec2(1.47,.371)));
    float glow=.45+.41*smoothstep(-.26,.45,v.z)+.263*breath.g;
    float moisture=smoothstep(.417,.761,breath.r+.567*wipe.r)*soil;
    float pitting=0.;
    if(silver){
      // Soft haze from cleaning and tiny dark losses at the edge of
      // the backing. Coarse streaks should not repeat across one pane.
      float border=1.-smoothstep(.0,.118,edge(rim));
      moisture*=.387+.572*border;
      pitting=smoothstep(.644,.81,.38*wipe.g+.49*breath.r+.253*finish.b)*border*border;
    }
    vec3 sky=vec3(.014,.028,.051)+vec3(.027,.059,.113)*glow;
    c=sky*(.623+.46*finish.g+.283*wipe.g);
    if(silver){
      // A pane outside the single live capture keeps a hazy room
      // reflection. View-dependent plaster, satin and rail bands give
      // it depth as a second mirror crosses the edge of frame.
      vec3 back=reflect(-v,n);
      float depth=5.164/(.681+abs(back.x+back.y)*.319);
      vec2 spot=vec2(dot(back.xy,vec2(-n.y,n.x))*depth+glass.x*1.202,
                     P.z+depth*back.z);
      float band=1.-smoothstep(.023,.269,abs(spot.y-1.024));
      float upper=smoothstep(.922,1.176,spot.y)*(1.-smoothstep(3.21,3.54,spot.y));
      float corner=.583+.359*abs(sin(.692*spot.x+1.013));
      vec3 wall=mix(vec3(.151,.123,.082),vec3(.241,.128,.074),upper);
      c=(wall-vec3(.066,.047,.03)*band)*corner*(.731+.449*breath.b);
      c+=vec3(.18,.113,.067)*smoothstep(3.21,3.92,spot.y);
    }
    if(!backView&&!recording&&!reflected&&cabinet.w>0.){
      vec2 gap=P.xy-cabinet.xy;
      float tangent=abs(dot(gap,vec2(-glassAxis.y,glassAxis.x)));
      if(abs(dot(gap,glassAxis))<.021&&tangent<pane.y+.004&&abs(P.z-pane.x)<pane.z+.006){
        vec2 tc=.5+.5*(2.*gl_FragCoord.xy/viewport-1.-aperture.xy)*aperture.zw;
        vec2 warp=(wipe.gb-.5)*(.0017+.0078*moisture);
        vec3 image=textureLod(cabinetMap,tc+warp,.37+moisture*2.15).rgb;
        float coat=silver?.886:.234+.523*pow(1.-facing,3.);
        vec3 under=vec3(.867,.941,.879)*image*image;
        c=mix(c,under,coat*cabinet.w*(1.-.218*moisture));
      }
    }
    c*=.661+.339*smoothstep(.001,.043,edge(rim));
    c+=vec3(.021,.017,.007)*moisture;
    c*=1.-pitting*(.593*soil+.371*abrasion);
    highlight(reflect(-v,normalize(n+.017*(breath.gbr-.52))),.078+.18*moisture,.367);
    irradiance=vec3(.918);
  }else if(kind==676){
    vec2 q=plane*vec2(1.531,7.263);
    vec3 lath=tex(patina,q);
    vec3 lime=tex(patina,q*.29);
    float ledge=smoothstep(.494,.661,.52*lime.g+.352*lime.r+.374*finish.r);
    c=mix(vec3(.579+.819*lath.g),vec3(1.471,1.58,1.812)*(.747+.642*lime.g),ledge);
    highlight(reflect(-v,n),.542,.014);
  }else if(kind==677){
    // Woven silk alternates satin and grosgrain blocks. Damask changes
    // from a dark to a pale motif as the thread catches the window.
    vec2 q=vec2(uv.x,-P.z);
    vec3 thread=tex(patina,q*vec2(2.916,.873));
    vec2 k=q+.0028*(thread.gb-.5);
    float tuft=tex(brocade,k/vec2(.53,.68)).g;
    float rib=abs(fract((k.x+.00082*thread.g)/.142)-.5);
    float band=smoothstep(.211,.244,rib)+.24*line(rib-.183,.016);
    float sheen=pow(1.-facing,1.56);
    float lift=mix(-.127,.263,sheen)*tuft;
    float dirt=uv.y*(.13+.47*soil+.26*abrasion);
    c=vec3(.798+.271*thread.g+.058*finish.g+.126*band+lift);
    c*=1.-dirt*(.172+.487*finish.r+.188*muck);
    highlight(reflect(-v,normalize(n+.036*(thread.gbr-.5))),.347-.184*tuft,.057+.084*tuft);
    spec+=vec3(.044,.018,.009)*sheen*(.43+.388*tuft);
  }else if(kind==678){
    // Point de Hongrie. Mitred ends always land on a common axis,
    // interrupted at the edge by the dark keylines of the parquet.
    vec2 p=local.xy/.513;
    float lane=floor(p.x),u=fract(p.x);
    float side=mod(lane,2.)<.5?1.:-1.;
    vec2 board=vec2(u,(p.y-side*u)*4.);
    float tile=hash(vec2(lane,floor(board.y)));
    vec2 grain=vec2(p.x+side*p.y,p.y-side*p.x)*vec2(.187,2.573)+tile;
    float width=uv.y;
    bool border=width<.213;
    if(border){
      grain=vec2(local.x+local.y,width)*vec2(.377,5.63);
      tile=.376;
    }
    vec3 knot=tex(patina,grain);
    vec3 pores=tex(carpet,grain*vec2(.41,.761));
    float ripple=129.4*grain.y+knot.g*7.461+pores.b*3.827;
    float stripe=sin(ripple)*(1.-smoothstep(.416,3.713,fwidth(ripple)));
    float fibre=.694+.316*knot.g+.237*pores.g+.071*stripe;
    vec2 d=(.5-abs(fract(board)-.5))*vec2(.513,.09);
    float joint=border?0.:line(edge(d),.00134);
    float band=line(width-.137,.0047)+line(width-.17,.0037)+line(width-.212,.0019);
    float scar=uv.x*smoothstep(.268,.648,finish.r+.451*knot.r);
    c=vec3(fibre*(.721+.512*tile)+.066*finish.g);
    c*=1.-.631*joint-.187*scar-.094*muck;
    c*=border?.734:1.;
    c*=1.-.731*min(1.,band);
    c+=vec3(.029,.019,.011)*pow(1.-facing,3.);
    polished=(.721-.234*scar)*(1.-joint)*step(P.z,.025);
    vec3 R=reflect(-v,normalize(n+.033*(knot.gbr-.49)));
    highlight(R,.086+.051*tile+.127*scar,.149);
  }else if(kind==679){
    vec3 dust=tex(patina,plane*vec2(1.412,2.913));
    vec2 q=plane*vec2(2.841,.763)+.157*(dust.rg-.5);
    float vein=abs(sin(q.x+7.13*q.y+3.854*finish.b+2.416*dust.g));
    float fissure=(P.z<.37?.357:.787)*(1.-smoothstep(.01,.193,vein));
    c=vec3(.581+.473*dust.g+.312*finish.g+.108*dust.r+.163*fissure);
    c+=vec3(.328,.368,.397)*fissure;
    c*=1.-.216*muck;
    vec3 R=reflect(-v,normalize(n+.013*(dust.gbr-.5)));
    highlight(R,.115+.071*abrasion,.242);
`

