// Standards on two tracks. Each post travels a different fraction
// of one metre. A pinned link cannot get shorter as the gate folds.
// Its two ends move a little further apart in Z on the sliding shoes.
export const palierVS=`
  if(kind>=810&&kind<=817){
    bool first=gameBall.y>19.;
    float t=first?(encounter<0.?-1.:encounter<199.?1000.:encounter-200.):encounter-400.;
    if(kind==810||kind==811){
      float a=max(0.,t-4.78);
      float open=.907*smoothstep(3.11,4.78,t)+.0123*sin(32.*a)*exp(-10.*a);
      P.x+=open*uv.x;
      if(kind==811){
        float pitch=.077-open/15.;
        P.z+=uv.y*(sqrt(.152*.152+.077*.077-pitch*pitch)-.152);
      }
      L*=1.-.25*smoothstep(.15,.83,open);
      kind=kind==810&&uv.y>.5?182:820;
    }else if(kind==812){
      float sweep=smoothstep(.54,.861,t)+smoothstep(1.11,1.462,t)+smoothstep(1.719,2.073,t);
      float a=max(0.,t-2.073);
      float turn=.496*sweep+.048*sin(26.47*a)*exp(-5.4*a);
      float c=cos(turn),s=sin(turn);
      P.xz+=mat2(c,-s,s,c)*uv-uv;
      N.xz=mat2(c,-s,s,c)*norm.xz;
      kind=820;
    }else{
      bool second=uv.x>6.;
      if(second)uv.x-=8.;
      float a=max(0.,t-(second?4.27:2.72));
      float ht=3.12*(second?smoothstep(1.07,4.27,t):1.-smoothstep(.282,2.72,t));
      ht+=(second?1.:-1.)*.0145*sin(28.6*a)*exp(-9.2*a);
      P.z+=ht;
      if(kind!=816)L*=1.-.113*ht;
      if(kind==815)kind=second?822:329;
      else kind=kind==813?821:kind==814?182:kind==816?184:823;
    }
  }else if(kind==818)kind=329;
`

export const palierFS=`
  }else if(kind==819||kind==825){
    // Blocks of Lutetian limestone laid in courses. Fine fossil traces
    // survive honing. The bevel keeps light along the mortar shadow.
    vec2 p=plane;
    float course=floor(p.y/.347);
    vec2 tile=p*vec2(1./.812,1./.347)+vec2(.5*course,0.);
    vec2 side=.5-abs(fract(tile)-.5);
    float gap=min(side.x*.812,side.y*.347);
    float rand=kind==819?hash(floor(tile))-.5:0.;
    vec3 chips=tex(plaster,p*vec2(1.746,2.387));
    vec3 salt=tex(patina,p*.688+rand);
    float ridge=kind==819?line(gap-.005,.002)-1.77*line(gap,.0022):0.;
    float tooth=.874+.145*salt.g+.112*chips.r+.135*rand+.139*ridge;
    float seam=abs(chips.r-.619-.062*(salt.g-.45)-.054*sin(p.x*11.+p.y*4.));
    float whorl=.35*smoothstep(.48,.803,salt.r)*exp(-31.*seam);
    c=vec3(tooth-whorl)*(1.-.184*muck-.216*lower);
    vec3 norm=normalize(n+.027*(salt.gbr-.48));
    highlight(reflect(-v,norm),.172+.109*salt.b,kind==819?.028:.129);

  }else if(kind==820){
    // Lacquered steel, black over hot rolled edges.
    vec3 r=reflect(-v,normalize(n+.023*(finish.gbr-.5)));
    float wear=tex(patina,plane*vec2(2.42,1.26)).g;
    float band=exp(-abs(r.z-.116)*10.);
    c=vec3(.712+.493*wear-.293*muck);
    spec=vec3(.021,.024,.027)*band*(.44+wear)+vec3(.006,.007,.008)*max(.0,r.z);
    lobeTint=vec3(.967,.94,.892);
    highlight(r,.057+.111*wear,.286*smoothstep(.001,.036,L.g));

  }else if(kind==821){
    // Book-matched polished mahogany with long pore lines beneath the
    // softer curl. Attach the grain to the cabin while it moves.
    vec2 wood=abs(n.z)>.649?local.xy:vec2(local.x+local.y,local.z);
    vec3 curl=tex(patina,wood*vec2(1.77,.582));
    vec2 board=wood*vec2(4.137,.691)+.049*(curl.gb-.5);
    vec3 pores=tex(carpet,board);
    float annual=sin(board.x*53.+1.97*curl.g+.91*pores.r);
    float cleft=exp(-9.*abs(annual+.308))*(1.-smoothstep(.028,.21,fwidth(board.x)));
    c=vec3(.712+.366*curl.g+.273*pores.g-.126*cleft-.174*muck);
    c.g*=.935+.132*curl.r;
    vec3 r=reflect(-v,normalize(n+.021*(curl.gbr-.5)));
    float ring=exp(-6.48*abs(r.z-.286));
    spec=vec3(.029,.017,.007)*ring*(.28+pow(1.-facing,2.));
    highlight(r,.077+.099*pores.b,.147);

  }else if(kind==329||kind==822){
    // Back-silvered misses near the putty line. The selected pane
    // receives a live image in the common vertical reflection pass.
    vec3 ray=reflect(-v,normalize(n+.011*(finish.gbr-.5)));
    float high=smoothstep(-.123,.43,ray.z);
    float edgeLoss=1.-smoothstep(.004,.045,edge(.5-box));
    float lineLight=exp(-abs(ray.z-.117)*7.);
    c=mix(vec3(.171,.15,.123),vec3(.411,.487,.453),high);
    c+=vec3(.47,.376,.267)*lineLight;
    c*=1.-.396*edgeLoss-.183*muck;
    highlight(ray,.132,.284);

  }else if(kind==823){
    vec3 pile=tex(carpet,plane*1.52);
    float inset=edge(.5-box);
    float welt=line(inset-.034,.003)+.62*line(inset-.044,.002);
    c=vec3(.588+.794*pile.r+.157*finish.b-.114*muck);
    c*=.653+.337*smoothstep(.03,.25,inset);
    c+=vec3(.38,1.198,.672)*welt;
    c*=1.+.167*pow(1.-facing,2.);
    highlight(reflect(-v,n),.274,.019);

  }else if(kind==824){
    // The light and dark diamonds come from different stone. Sawing
    // along the same vein yields a pair of opposed streaks per block.
    vec2 q=local.xy;
    bool blackWhite=uv.y>.5;
    float r=uv.x;
    vec2 rot=vec2(q.x+q.y,q.y-q.x)*.707107;
    vec2 tile=rot/(blackWhite?.473:.256);
    vec2 tileId=floor(tile),a=fract(tile);
    vec2 halfGap=.5-abs(a-.5);
    float gap=min(halfGap.x,halfGap.y)*(blackWhite?.473:.256);
    float grout=line(gap,.00183);
    float seed=hash(tileId),dark=mod(tileId.x+tileId.y,2.);
    vec3 crystal=tex(plaster,rot*2.381+vec2(seed,.19));
    vec3 cloud=tex(patina,q*.816+vec2(.368,seed));
    float vein=abs(cloud.r-.541+.097*(crystal.r-.505)+.043*sin(rot.x*11.83));
    float inclusion=exp(-vein*23.)*smoothstep(.369,.685,cloud.g);
    float ring=exp(-53.*abs(vein-.044));
    float tone=.793+.289*cloud.b+.156*seed+.118*(crystal.g-.5);
    if(blackWhite){
      vec3 ivory=vec3(.513,.486,.418)*(1.-.286*inclusion-.065*ring);
      vec3 carbon=vec3(.039,.042,.044)+vec3(.053,.055,.061)*inclusion;
      c=mix(ivory,carbon,dark);
    }else{
      float clip=1.-smoothstep(.173,.193,halfGap.x+halfGap.y);
      vec3 dune=mix(vec3(.525,.434,.328),vec3(.48,.373,.274),dark);
      c=mix(dune*(1.-.142*inclusion),vec3(.099,.051,.035),clip);
      grout=max(grout,line(halfGap.x+halfGap.y-.183,.006));
    }
    float field=smoothstep(.298,.308,r);
    vec3 edgeTone=abs(r-.192)<.055?vec3(.21,.126,.069):vec3(.517,.459,.37);
    c=mix(edgeTone,c,field);
    c*=1.-.436*line(r-.251,.009)-.413*line(r-.121,.008);
    c+=vec3(.142,.082,.038)*line(r-.179,.004);
    grout*=field;
    float scuff=smoothstep(.538,.798,crystal.g+.134*finish.r)*(.571+.53*soil);
    c=mix(c*tone,vec3(.109,.098,.081),.633*grout);
    c*=.971+.137*(cloud.g-.51)-.108*scuff;
    c*=1.-.241*muck;
    polished=(blackWhite?.991:.886)*(1.-grout)*(1.-.44*scuff);
    vec3 bump=normalize(n+.018*(cloud.gbr-.5));
    highlight(reflect(-v,bump),.045+.102*finish.b,.234*(1.-grout));
`

