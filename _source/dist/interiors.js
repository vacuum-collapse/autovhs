// The building specification follows its owner through the quieter
// passages. A custodial floor wax and freshly washed wall are independent
// of the installation date and the wear on the edges of the wood.
export function specification(room){
  const p=room.profile
  if(!p||room.custom||room.sight||!room.id||room.kind==='below')return {stock:0,cap:0}
  const grade=p.style
  let stock={yellow:1,paint:2,wood:3,tile:4}[p.material]
  if(!stock){
    const type=p.theme
    stock=type==='hotel'||type==='house'?grade>.56?3:0:
      type==='dispatch'||type==='service'||type==='school'?grade<.37?4:grade>.73?2:0:
      grade>.94?3:grade>.82?2:0
  }
  const cap=stock!==1&&p.ornament>.21&&(stock===3||p.theme!=='office'||grade<.15||p.ornament>.72)
    ?.77+.39*p.style:0
  return {stock,cap}
}

// Profiles are in metres from the wall face. Carry each pair of bevels
// around a mitred corner rather than overlapping four separate strips.
export function cornice(room,{vert,quad,light},distance){
  const {stock,cap}=specification(room),p=room.profile
  if(!cap||room.ceiling)return
  const rails=[[[.007,-.048],[.016,-.042],[.021,-.023],[.029,-.021],[.033,-.015],[.033,.013],[.027,.023],[.003,.024]]]
  if(p.ornament>.57)rails.push([[.001,-.127],[.009,-.124],[.011,-.119],[.006,-.113],[.001,-.112]])
  if(p.ornament>.71||stock===3)rails.push([[.002,-.107],[.017,-.103],[.022,-.095],[.022,-.081],[.031,-.072],[.043,-.055],[.064,-.041],[.081,-.038],[.084,-.023],[.089,-.018],[.089,-.001]])
  for(const {x,y,X,Y,z,Z,drum} of room.walls){
    if(drum||z>.01&&!room.lease||Z<2.6||Math.min(X-x,Y-y)<.015)continue
    const lod=distance?.(x,y,X,Y)??0
    for(const section of rails){
      const high=section.length>8,h=high?Z:cap
      if(z>h-.13||lod>0&&section.length<6)continue
      const rail=lod===0?section:lod===2?[section[0],section[2],section.at(-1)]:
        section.filter((_,i)=>!(i%2)||i===section.length-1)
      for(let axis=0;axis<2;axis++)for(const side of [-1,1]){
        const a=axis?y:x,b=axis?Y:X,base=axis?side<0?x:X:side<0?y:Y
        if(!axis&&(base===0&&side<0||base===room.depth&&side>0))continue
        if(axis&&base*side>=room.width+.2)continue
        const steps=Math.max(1,Math.ceil((b-a)/1.44))
        for(let i=1;i<rail.length;i++){
          const [u,v]=rail[i-1],[U,V]=rail[i],len=Math.hypot(U-u,V-v)
          const out=side*(V-v)/len,up=(u-U)/len
          const n=axis?[out,0,up]:[0,out,up]
          for(let j=0;j<=steps;j++)for(const [d,t] of [rail[i-1],rail[i]]){
            const along=a-d+(b-a+2*d)*j/steps,edge=base+side*d
            const pt=axis?[edge,along,h+t]:[along,edge,h+t]
            const k=vert(pt,n,high?127:128,along,t,light(...pt,n))
            if(j&&d===U&&t===V)quad(k-3,k-2,k-1,k)
          }
        }
      }
    }
  }
}

// Shared flock, raised ink and vinyl backing. Each wall supplies a
// rollSize in metres, a channel selector, its ground, dye, tip and depth.
// Return a colour plus a bent normal and roughness for the fixture lobe.
export const rollFS=`
      // Butt each new drop to the same plumb line, but allow a few mm of
      // vertical drift at a join. Carry the print across rounded arrises.
      float start=.21+.37*channel.y+.11*channel.z;
      vec2 block=vec2(plane.x+.0018*(finish.g-.5),-plane.y)/rollSize+start;
      float strip=hash(vec2(floor(block.x),7.37));
      float joint=fract(block.x+.5)-.5;
      float nick=.6+1.6*abrasion*finish.b;
      float lip=line(joint-.0027,.00118);
      float slit=line(joint,.0009*nick);
      block.y+=(.003+.006*abrasion)*(strip-.5);
      float ink=dot(tex(brocade,block),channel);
      float rich=depth*(1.-sqr(1.-upkeep.w)*(1.-upkeep.w));
      float faded=1.-.52*abrasion*smoothstep(.57,.84,finish.b+.21*dirt.b);
      float printing=rich*faded;
      float rib=sin(P.z*2268.+1.9*finish.g)*(1.-smoothstep(.0008,.0021,fwidth(P.z)));
      vec3 stainInk=mix(dye,tip,smoothstep(.61,.96,ink));
      vec3 covering=mix(ground,stainInk,min(1.,1.43*ink)*printing);
      covering*=1.+.017*rib+.034*(strip-.5)-.217*slit+.095*lip;
      // Recover the slope of the pile in the plane of the wall from one
      // mip-filtered sample. Projecting it back into metres keeps the
      // embossing independent of screen size and viewing direction.
      vec2 dx=dFdx(plane),dy=dFdy(plane);
      float area=dx.x*dy.y-dx.y*dy.x;
      vec2 slope=dFdx(ink)*vec2(dy.y,-dy.x)+dFdy(ink)*vec2(-dx.y,dx.x);
      slope=clamp(slope*(.00051*sign(area)/max(abs(area),1e-8)),vec2(-.16),vec2(.16))*printing;
      covering*=1.-.41*slope.y;
      slope+=vec2(.055*(lip-slit),.018*rib)+.031*(finish.gb-.5);
      vec3 raised=normalize(n-vec3(abs(n.yx)*slope.x,slope.y));
      float polish=printing*ink*(1.-.63*abrasion);
      float rough=.234+.039*finish.g-.116*polish;
      float shine=(.056+.091*polish+.086*sqr(1.-facing))*(1.-.43*soil);
`

export const trimFS=`
  if(kind==754||kind==755){
    // Brass and nickel over a dark hollow tube. The room reflection
    // sweeps from the carpet through the rail to the white grid above.
    vec3 ray=reflect(-v,n);
    float upper=smoothstep(.03,.34,ray.z);
    float strip=smoothstep(.67,.89,ray.z+.098*sin(3.9*ray.x));
    float high=smoothstep(.413,.71,ray.z)*smoothstep(.72,.93,cos(14.36*ray.x-5.73*ray.y));
    float low=1.-smoothstep(-.8,-.4,ray.z);
    float key=.262+.64*upper+.402*strip+.91*high+.24*low;
    float nick=upkeep.z*smoothstep(.76,.926,finish.b+finish.r*.216);
    c=vec3(key*(.93+.126*finish.g-.353*nick));
    vec3 metal=kind==754?vec3(.923,.68,.306):vec3(.799,.833,.858);
    spec+=metal*(.067*high+.022*strip+.006*lower)*smoothstep(.02,.19,L.g);
    lobeTint=metal;
    highlight(ray,.032+.047*nick+.009*finish.b,.329*smoothstep(.013,.218,L.g));
  }
  if(kind==756||kind==757){
    vec3 salt=tex(wear,plane*vec2(4.,3.));
    float rib=abs(fract(uv.x*13.)-.5);
    float fold=kind==756?1.-smoothstep(.031,.133,rib):.04;
    float scrape=upkeep.z*smoothstep(.682,.92,salt.r+.138*finish.r);
    c=vec3((.83+.19*salt.b+.15*finish.g)*(1.-.24*fold-.21*muck)+.16*scrape);
    c+=.093*line(rib-.173,.041)*step(.5,fold+.42);
    vec3 bump=normalize(n+vec3(n.y,n.x,0.)*(fold*.14+.025*(salt.g-.45)));
    highlight(reflect(-v,bump),.094+scrape*.091,kind==756?.104:.066);
  }
  if(kind>=740&&kind<=747){
    vec2 uv0=kind==740?uv:plane;
    vec3 grain=tex(wear,uv0*vec2(1.812,.246)+.28);
    float scar=upkeep.z*smoothstep(.57,.743,grain.b+.164*finish.r);
    float soot=(.712*muck+.18*soil*finish.r);
    float varnish=.183,shine=.114;
    if(kind==740){
      c=mix(vec3(.686,.644,.519),vec3(.69,.701,.652),stock.z);
      float joint=line(fract(uv.x*3.86)-.5,.0067);
      float seam=line(fract(uv.y*.795+.37)-.5,.003);
      c*=.93+.156*grain.r-.092*joint-.073*seam-.21*lower;
      c*=1.-.4*exp(-abs(P.z-.108)*18.)-.25*exp(-abs(P.z-2.67)*12.);
      c+=.04*finish.r;
      varnish=.38;shine=.05;
    }else if(kind==741){
      vec2 p=uv0*(abs(n.z)>.56?vec2(.237,2.4):vec2(1.78,.169));
      vec3 oak=tex(patina,p);
      float knot=sin(187.*p.x+3.46*oak.g+2.72*oak.b);
      c=mix(vec3(.229,.106,.066),vec3(.49,.244,.092),stock.z);
      c*=.813+.481*grain.r+.056*knot+.251*oak.g;
      c+=vec3(.164,.138,.101)*scar;
      varnish=.119;shine=.174;
    }else if(kind==742){
      c=mix(vec3(.71,.683,.536),vec3(.502,.576,.539),stock.z);
      c=mix(c,vec3(.302,.18,.093),scar*.49);
      varnish=.101;shine=.119;
    }else if(kind==743){
      c=vec3(.052,.049,.043);
      varnish=.31;shine=.016;
    }else if(kind==745){
      vec2 pane=uv0*56.;
      float wire=max(line(fract(pane.x)-.5,.014),line(fract(pane.y)-.5,.014));
      c=vec3(.461,.553,.534)*(.958+.14*grain.b-.47*wire);
      vec3 reflected=reflect(-v,n);
      c+=vec3(.082,.091,.119)*smoothstep(.0,.54,reflected.z);
      varnish=.081;shine=.251;
    }else{
      c=kind==744?vec3(.545,.381,.139):vec3(.298,.284,.254);
      c*=.642+.446*grain.g+.273*reflect(-v,n).z;
      varnish=.082;shine=.42;
    }
    c*=.911+.156*finish.g-.376*soot;
    highlight(reflect(-v,n),varnish+.103*upkeep.z+.034*grain.b,shine*(.68+.375*grain.g));
  }
  if(kind==127||kind==128){
    vec2 fiber=vec2(uv.x*.148,uv.y*4.11);
    vec3 grain=tex(wear,fiber+vec2(.31,0.));
    float joint=line(fract(uv.x/3.6)-.5,.00055);
    c=kind==127?vec3(.69,.634,.513):finishBand.rgb*.83;
    c*=.84+.26*grain.r+.2*grain.b-.31*joint-.38*muck;
    c*=.92+.19*n.z+.13*smoothstep(-.026,.018,uv.y);
    c+=vec3(.11,.076,.032)*upkeep.z*smoothstep(.71,.91,finish.b)*smoothstep(.37,.6,grain.g);
    highlight(reflect(-v,n),.084+.088*upkeep.z+.053*finish.b,.137*smoothstep(.01,.17,L.g));
  }
  // Alternate contracts for the non-scripted stretches. Only surfaces
  // actually belonging to those stretches share the finish.
  if(stock.y>1.5){
    float tile=step(3.5,stock.y);
    if((kind==0||kind==38)&&abs(n.z)<.5){
      float roller=.94+.112*finish.g+.068*(tex(patina,plane*1.13).g-.5);
      float stain=.58*muck+.2*finish.r+.24*lower*dirt.r;
      vec3 enamel=mix(vec3(.74,.725,.641),vec3(.584,.69,.65),stock.z);
      vec3 bumped=n;
      float grain=.128+.076*finish.g,coat=.04+.136*tile;
      if(stock.y>2.5&&stock.y<3.5){
        // Three print runs accompany the parquet contract. Pigments
        // change within a run even when the roll master is shared.
        float hue=fract(stock.z*3.);
        vec3 channel=stock.z<.333?vec3(1.,0.,0.):stock.z<.667?vec3(0.,1.,0.):vec3(0.,0.,1.);
        vec2 rollSize=vec2(.53,.66+.02*channel.y)+channel.z*vec2(.2,.16);
        vec3 ground=mix(vec3(.763,.664,.481),vec3(.781,.716,.602),hue);
        vec3 dye=mix(vec3(.419,.241,.124),vec3(.341,.313,.218),hue);
        vec3 tip=dye*vec3(.921,.812,.69);
        if(channel.y>.5){
          ground=mix(vec3(.646,.592,.401),vec3(.733,.505,.391),hue);
          dye=mix(vec3(.272,.343,.193),vec3(.442,.172,.12),hue);
          tip=mix(dye,vec3(.729,.473,.187),.24);
        }else if(channel.z>.5){
          ground=mix(vec3(.784,.681,.488),vec3(.78,.718,.587),hue);
          dye=mix(vec3(.219,.302,.13),vec3(.172,.294,.259),hue);
          tip=mix(vec3(.505,.179,.104),vec3(.402,.148,.113),hue);
        }
        float depth=.83;
        ${rollFS}
        enamel=covering;
        bumped=raised;grain=rough;coat=shine;
      }
      if(tile>.5){
        vec2 cell=plane*vec2(3.33,6.66);
        float edgeD=edge(.5-abs(fract(cell)-.5));
        float grout=line(edgeD,.012);
        enamel=vec3(.601,.663,.621)*(.982+.062*hash(floor(cell)));
        enamel=mix(enamel,vec3(.326,.343,.315),grout);
        enamel*=1.-line(edgeD-.019,.007)*.082;
      }
      c=enamel*roller*(1.-stain)*(1.-.33*exp(-abs(P.z-.108)*13.)-.36*exp(-abs(P.z-2.755)*10.));
      c*=vec3(1.,1.-.075*upkeep.y,1.-.175*upkeep.y);
      highlight(reflect(-v,bumped),grain,coat*smoothstep(.01,.23,L.g));
    }else if(kind==1){
      vec2 q=local.xy;
      float joint=0.,coat=.12;
      if(stock.y>2.5&&stock.y<3.5){
        // Five-finger parquet. Rotate the actual grain on each packet,
        // break between battens and offset the texture at the end grain.
        vec2 packet=q/.347;
        vec2 id=floor(packet);
        if(mod(id.x+id.y,2.)<.5)packet=packet.yx;
        vec2 wood=packet*vec2(1.,5.);
        float tone=hash(floor(wood)+vec2(44.,13.));
        float rise=.103*(finish.g-.5);
        vec2 f=vec2(q.x+q.y,.61*wood.y+rise)+tone*7.9;
        vec3 grain=tex(wear,f*vec2(.34,1.98));
        vec3 pore=tex(patina,f*vec2(.73,3.54));
        vec2 edgeD=(.5-abs(fract(wood)-.5))*vec2(.347,.0694);
        joint=line(edge(edgeD),.00068);
        c=mix(vec3(.272,.142,.058),vec3(.536,.287,.11),tone);
        c*=.613+.49*grain.r+.32*pore.g;
        c*=1.-.49*joint+.11*line(edge(edgeD)-.00139,.0006);
        coat=.21;
      }else{
        // Coloured chips in composition tile. Replace entire squares
        // from the same dye lot, then lay the dark perimeter inlay.
        vec2 cell=q/.3048,edgeD=.5-abs(fract(cell)-.5);
        vec2 id=floor(cell);
        float tint=hash(id);
        vec3 chip=tex(patina,q*1.78+tint);
        vec3 body=mix(vec3(.47,.432,.352),vec3(.535,.55,.49),stock.z);
        vec3 accent=mix(vec3(.214,.142,.079),vec3(.062,.164,.149),stock.z);
        vec2 mark=mod(id,10.);
        float stripe=float(mark.x==1.||mark.y==2.);
        float repeat=float((mark.x==8.&&mark.y==8.)||tint>.985);
        float pattern=mix(repeat,stripe,step(.6,upkeep.w));
        c=mix(body,accent,pattern*smoothstep(.19,.62,upkeep.w));
        c*=.83+.18*tint+.126*chip.g+.14*(chip.b-.5);
        c+=.053*smoothstep(.63,.9,chip.g);
        joint=line(edge(edgeD),.0031);
        c*=1.-.39*joint-.054*line(edge(edgeD)-.008,.003);
      }
      c*=1.-.35*muck-.24*finish.r;
      float scratch=tex(wear,vec2(q.x*2.7,q.y*.16)).b;
      float rough=.05+.13*finish.r+.13*upkeep.z*scratch+.06*muck;
      vec3 bump=normalize(n+vec3(.031*(finish.gb-.5),0.));
      highlight(reflect(-v,bump),rough,(coat+.23*sqr(1.-facing)));
      polished=(.52+coat)*(1.-.73*joint);
      lobeGain*=smoothstep(.014,.17,L.g)*(1.-.43*joint);
    }
  }
`
