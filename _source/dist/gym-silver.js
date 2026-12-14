// Spun cup and salver metal. Follow the reflected ray into the display
// case. It can meet the underside of a shelf, the green cloth, a dark
// stile, the lit header or the corridor beyond the glass. The cup on
// the vault uses the same metal above a tan pad and a draped towel.
export const awardFinish=`
    vec3 scratches=tex(wear,vec2(P.z*4.227,(local.x+local.y)*5.382));
    vec3 ray=reflect(-v,normalize(n+.007*(scratches.brg-.49)+.005*(finish.grb-.51)));
    float fp=clamp(.321*length(fwidth(ray)),.0021,.187);
    float decay=(.166*soil+.142*upkeep.z)*(finish.g+.51*scratches.r);
    float mint=1.-decay;
    if(uv.x>2.5&&uv.y>1.5){
      float station=floor(.25*uv.x+.5),cabinet=floor((station-1.)*.25);
      int axis=int(station-1.)&3;
      vec2 front=axis==0?vec2(1.,0.):axis==1?vec2(0.,1.):axis==2?vec2(-1.,0.):vec2(0.,-1.);
      vec2 side=vec2(-front.y,front.x);
      float u=uv.x-4.*station,d=uv.y-2.;
      vec3 r=vec3(dot(ray.xy,side),dot(ray.xy,front),ray.z);
      float nearWall=cabinet<2.?3.96:4.69;
      float horizon=P.z+nearWall*r.z/max(.224,r.y);
      float broad=.047+.835*fp;
      float stripe=1.-smoothstep(.047,.154+broad,abs(horizon-1.228));
      float upper=smoothstep(1.184-broad,1.184+broad,horizon);
      vec3 hall=mix(vec3(.146,.264,.216),vec3(1.391,1.324,1.181),upper);
      hall*=1.-.736*stripe;
      float t=clamp((2.76-P.z)/max(.091,r.z),.01,8.);
      float lane=abs(fract((u+t*r.x)/2.16)-.5);
      float grid=abs(fract((t*r.y+.31)/1.21)-.5);
      float lamp=(1.-smoothstep(.072,.144+fp,lane))*(1.-smoothstep(.113,.311+fp,grid));
      float rolled=smoothstep(2.694-broad,2.786+broad,horizon);
      vec3 roof=vec3(.523,.546,.491)+vec3(3.82,3.911,3.706)*lamp;
      hall=mix(hall,roof,rolled);
      float floorZone=1.-smoothstep(-.137-broad,.087+broad,horizon);
      // The polished cream corridor floor carries a dark green strip at
      // the edge of the walkway and a broad return from a run of tubes.
      float slope=P.z/max(.042,-r.z);
      float reach=slope*r.y;
      float border=abs(abs(reach-1.947)-1.134);
      float band=1.-smoothstep(.119,.176+.514*fp,border);
      float buff=exp(-19.*abs(abs(r.z)-.464));
      float tube=exp(-18.*abs(.246-abs(.701*r.x-.256*r.y)));
      vec3 floorColour=mix(vec3(.576,.49,.333),vec3(.056,.136,.112),band);
      floorColour+=vec3(.766,.821,.795)*buff*(.312+1.732*tube);
      hall=mix(hall,floorColour*(.713+.55*scratches.g),floorZone);
      float rail=1.-smoothstep(.039,.112+.283*fp,abs(abs(r.x)-.411));
      float flank=smoothstep(.132,.621,r.y);
      hall*=1.-.633*rail*flank;
      float reveal=1.-smoothstep(.017,.068+.262*fp,abs(abs(r.x)-.492));
      hall+=vec3(1.47,1.479,1.423)*flank*reveal;
      float upright=1.-smoothstep(.042,.114+fp,abs(abs(r.x)-.623));
      float mouth=1.-smoothstep(.127,.314+fp,abs(r.z));
      hall*=1.-.817*upright*mouth;
      // The rolled bead around the lip catches a narrow strip at the
      // edge of the diffuser. Broaden it over a sensor sample.
      float bar=(1.-smoothstep(.004,.041+.781*fp,abs(r.z-.596)))*(1.-.667*fp);
      hall+=vec3(1.121,1.162,1.076)*bar;
      vec3 reflectedRoom=hall;
      if(cabinet<2.){
        float base=P.z<1.146?.667:P.z<1.573?1.167:1.592;
        float cap=P.z<1.146?1.146:P.z<1.573?1.573:2.022;
        float axial=max(.001,r.y>=0.?.319-d:d-.076)/max(.001,abs(r.y));
        float shelf=max(.001,r.z>=0.?cap-P.z:P.z-base)/max(.001,abs(r.z));
        float cheek=max(.001,1.131*(.987-sign(r.x)*u))/max(.001,abs(r.x));
        float hit=min(axial,min(shelf,cheek));
        float x=u+hit*r.x*.884,w=d+hit*r.y;
        float edge=.004+fp*hit;
        float nick=abs(fract((x*.5+.5)*(2.+cabinet)+.5)-.5);
        float mullion=1.-smoothstep(.017,.041+edge,nick);
        float depthGate=smoothstep(-edge,edge,min(cheek,shelf)-axial);
        float glass=step(.0,r.y)*depthGate;
        vec3 rear=vec3(.252,.207,.158)*(.614+.52*abs(r.z));
        // A reflective punch bowl sees dark plinths to either side. The
        // small area at the top of each plinth faces its own reflection.
        float other=smoothstep(.657,.946,abs(r.x));
        float angle=r.z+.267*abs(r.y);
        float row=1.-smoothstep(.197,.267+.35*fp,abs(angle+.236));
        float pin=1.-smoothstep(.027,.069+.2*fp,abs(angle-.101));
        rear=mix(rear,vec3(.042,.028,.018),other*row);
        rear+=vec3(1.721,1.437,.963)*other*pin;
        vec3 clear=hall*(1.-.904*mullion)+vec3(.046,.047,.039);
        float sideWall=smoothstep(-edge,edge,min(shelf,axial)-cheek);
        float metal=1.-smoothstep(.002,.011+edge,abs(w-.281));
        vec3 under=vec3(.102,.079,.047)+vec3(2.28,2.31,2.22)*metal;
        float lit=1.-smoothstep(.032,.057+edge,abs(w-.118));
        under+=vec3(2.731,2.613,2.336)*step(1.589,base)*lit;
        float cloth=smoothstep(.121,.177+edge,w)*(1.-smoothstep(.249,.281+edge,w));
        vec3 deck=mix(vec3(.352,.381,.348),vec3(.051,.143,.098),cloth);
        float rimEdge=exp(-65.*abs(w-.257));
        deck*=1.-.763*rimEdge;
        deck+=vec3(.523,.544,.492)*exp(-45.*abs(w-.223));
        deck+=vec3(1.551,1.459,1.188)*metal;
        vec3 board=mix(deck,under,step(.0,r.z));
        float along=smoothstep(-edge,edge,min(axial,cheek)-shelf);
        vec3 interior=mix(rear,board,along);
        interior=mix(interior,vec3(.137,.108,.073),sideWall);
        reflectedRoom=mix(interior,clear,glass);
        // Long, imperceptibly bowed walls in the silver. Give each
        // change of surface a slender dark edge and a bright return.
        float turn=max(.0001,abs(shelf-axial));
        float bead=exp(-turn/(.004+.286*edge));
        reflectedRoom+=vec3(.826,.808,.704)*bead;
      }else{
        float down=d/max(.002,-r.z);
        vec2 p=vec2(u,0.)+r.xy*down;
        float blur=.014+.209*fp;
        float outside=max(abs(p.x)-.676,abs(p.y)-.251);
        float pad=(1.-smoothstep(-blur,blur,outside))*step(r.z,.0);
        float sideSign=cabinet==2.?-1.:1.;
        float towel=1.-smoothstep(.123,.176+blur,abs(p.x-.387*sideSign));
        vec3 hide=mix(vec3(.854,.508,.223),vec3(.354,.068,.041),towel);
        hide*=1.-.73*(1.-smoothstep(.067,.126+blur,length(p)));
        reflectedRoom=mix(hall,vec3(.384,.297,.165),1.-smoothstep(-.16,.007,r.y));
        reflectedRoom=mix(reflectedRoom,hide,pad);
        float edge=1.-smoothstep(.0,.018+blur,abs(outside));
        reflectedRoom*=1.-.683*edge;
      }
      float flare=pow(1.-facing,3.);
      float sweep=1.-smoothstep(.01,.19+fp,abs(r.z+.021));
      float vertical=1.-smoothstep(.024,.068+fp,abs(abs(r.x)-.853));
      float mirror=1.-.746*vertical*(.291+.71*sweep);
      float streak=1.-smoothstep(.012,.036+.331*fp,abs(abs(r.x)-.785));
      reflectedRoom+=vec3(.763,.811,.796)*streak;
      float pupil=smoothstep(.984-fp*.12,1.,dot(ray,v));
      reflectedRoom*=mirror*(1.-.764*pupil);
      c=(1.143*reflectedRoom+.034+.082*flare)*mint;
      c*=.936+.108*finish.g+.037*scratches.r;
      float rim=exp(-45.*abs(abs(r.x)-.862));
      spec+=vec3(.251,.263,.277)*(.161*flare+rim)*mint;
      highlight(ray,.033+.038*decay+.058*fp,1.247-.612*fp);
    }else{
      // The fine handles and engraved presentation plates share the
      // same finish, with broader highlights for subpixel filigree.
      float sky=smoothstep(.119,.463,ray.z);
      float low=1.-smoothstep(-.591,.064,ray.z);
      float bar=abs(fract(ray.x*1.86-ray.y*.43)-.5);
      float strip=1.-smoothstep(.063,.12+fp,bar);
      float edge=exp(-22.*abs(bar-.132));
      float band=exp(-16.*abs(ray.z+.24));
      float bright=.763+.987*low+1.137*sky-.427*strip-.318*band;
      c=vec3(max(.048,bright)*mint);
      spec+=vec3(.312,.331,.326)*(edge+.38*sky)*mint*(1.-fp);
      highlight(ray,.063+.089*decay+.096*fp,.862);
    }
`

export const baizeFinish=`
      // A presentation liner separate from the metal shelf. Opaque
      // shading lets the shadow follow the instrument sitting on it.
      float type=floor(uv.x*.5);
      vec2 q=vec2(uv.x-2.*type-.5,-uv.y-6.5);
      float nap=tex(carpet,plane*vec2(3.41,2.615)).g;
      float fiber=tex(patina,plane*vec2(4.361,3.625)).g;
      float hem=1.-smoothstep(.451,.499,max(abs(q.x),abs(q.y)));
      float soft=clamp(.334*length(fwidth(q)),.013,.09);
      float d;
      if(type<.5)d=max(abs(q.x)-.334,abs(q.y)-.387);
      else if(type<1.5)d=max(abs(q.x)-.273,abs(q.y+.143)-.194);
      else if(type<2.5)d=max(abs(abs(q.x)-.237)-.063,abs(q.y)-.443);
      else d=max(abs(q.y-.377)-.06,abs(q.x)-.626);
      float spread=1.-smoothstep(-.062,.137+soft,d);
      float core=1.-smoothstep(-.053,.043+soft,d);
      float pile=.781+.47*nap+.326*fiber+.172*hem;
      c=vec3(max(.063,pile*(1.-.417*spread-.426*core)));
      if(type>2.5){
        float spot=length(q*vec2(1.31,1.));
        c*=.647+.63*smoothstep(.301,.349+soft,spot);
      }
      highlight(reflect(-v,n),.437,.067*hem);
`
