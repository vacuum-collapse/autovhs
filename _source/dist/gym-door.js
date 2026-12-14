// Steel fire doors. Dimensions in metres, with each leaf anchored at its
// hinge pin. q points into the corridor when the door is shut. The outside
// lever, inside push pad, closer and actual pane remain on their own faces.
const up=[0,0,1],down=[0,0,-1],both=[-1,1]
const black=[.014,.016,.018],rubber=[.036,.039,.037],nickel=[.58,.59,.56],aluminium=[.407,.419,.406],grey=[.228,.255,.24]
const mul=(a,b)=>a.map((v,i)=>v*(typeof b==='number'?b:b[i]))
const minus=(a,b)=>a.map((v,i)=>v-b[i])
function sample(light,p,n,col){
  const l=light(...p,n),c=mul(l,col)
  c.banks=l.banks
  return c
}

// A lightweight fixture builder on an arbitrary horizontal axis. Hardware
// is shaded at its centre, but each larger sheet receives a grid of light
// samples so the corridor circuit and spill from the court stay separate.
function fixture(api,point){
  const {face,tube,vert,quad,light,rounded}=api,origin=point(0,0,0)
  const dir=(x,y,z)=>minus(point(x,y,z),origin)
  function panel(x,q,z,w,h,side,col,m=20,step=5,shade){
    const n=dir(0,side,0),nx=Math.ceil(w/step),ny=Math.ceil(h/step)
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny,a=x+w*(u-.5),b=z+h*v,p=point(a,q,b)
      const l=sample(light,p,n,shade?mul(col,shade(a,b)):col)
      const id=vert(p,n,m,m===130?a:u,m===130?b:v,l)
      if(i&&j)quad(id-nx-2,id-nx-1,id-1,id)
    }
  }
  function block(x,q,z,w,d,h,c,m=20,r=0){
    const l=sample(light,point(x,q,z+h*.5),up,c)
    if(r){
      rounded([x,q,z+h*.5],[w*.5,d*.5,h*.5],r,a=>point(...a),a=>dir(...a),m,()=>l)
      return
    }
    const a=dir(w,0,0),b=dir(0,d,0),t=[0,0,h]
    for(const k of both){
      face(point(x-.5*w,q+k*d*.5,z),a,t,dir(0,k,0),m,4,l)
      face(point(x+k*w*.5,q-.5*d,z),b,t,dir(k,0,0),m,4,l)
      face(point(x-.5*w,q-.5*d,z+(k>0?h:0)),a,b,k>0?up:down,m,4,l)
    }
  }
  function bar(a,b,r,c,m=131,count=8){
    tube(point(...a),point(...b),r,m,sample(light,point(...a),up,c),count)
  }
  // Mitred trim sections follow a rectangle around an aperture. Each pair
  // of samples defines a different backband, splay or glazing stop.
  function trim(x,z,w,h,sections,side){
    const ring=(u,q)=>[
      [x-w*.5-u,side*q,z-u],[x+w*.5+u,side*q,z-u],
      [x+w*.5+u,side*q,z+h+u],[x-w*.5-u,side*q,z+h+u]]
    let prev=ring(...sections[0])
    for(const [u,q,c,m=20] of sections.slice(1)){
      const next=ring(u,q)
      for(let j=0;j<4;j++){
        const a=prev[j],b=prev[(j+1)%4],t=next[j],k=next[(j+1)%4]
        const dr=j%2?Math.abs(t[0]-a[0]):Math.abs(t[2]-a[2])
        const rise=t[1]-a[1],length=Math.hypot(dr,rise)
        const n=dir([0,-1,0,1][j]*side*rise/length,side*dr/length,[1,0,-1,0][j]*side*rise/length)
        const color=sample(light,point(...a),dir(0,side,0),c)
        const id=vert(point(...a),n,m,0,0,color)
        vert(point(...b),n,m,1,0,color)
        vert(point(...t),n,m,0,1,color)
        vert(point(...k),n,m,1,1,color)
        quad(id,id+1,id+2,id+3)
      }
      prev=next
    }
  }
  const label=(txt,x,q,z,k,h,c,w,options)=>api.letter(txt,point(x,q,z),dir(0,k,0),h,c,w,options)
  return {point,dir,block,bar,panel,trim,label}
}
export function doorway(api,frame,open,paint,dice,approach=false){
  const {face,light}=api,fr=fixture(api,frame.at)
  const {block,panel}=fr
  const sidePaint=mul(paint,.66),jamb=paint.map((v,i)=>.42*v+.42*grey[i])
  const width=1.006,hinge=1.011,y0=.054,bottom=.019,top=2.258
  // Double-rebated folded steel frame wraps the masonry reveal. Compressible
  // smoke seals and the daylight line below the doors should remain distinct.
  if(!open)panel(0,.006,.003,2.1,2.274,1,black)
  block(0,-.074,2.264,2.23,.235,.067,jamb,40)
  block(0,.048,2.274,2.22,.024,.055,jamb,40)
  block(0,-.009,2.251,2.028,.028,.018,rubber)
  for(const s of both){
    block(s*1.065,-.076,0,.074,.228,2.305,jamb,40)
    block(s*1.065,.044,0,.093,.027,2.328,jamb,40)
    block(s*1.112,.012,0,.009,.021,2.326,black)
    block(s*1.022,-.011,0,.018,.037,2.263,rubber)
    if(open){
      block(s*1.072,-.194,0,.093,.034,2.326,jamb,40)
      block(s*1.044,-.061,.012,.018,.018,2.242,sidePaint,40)
    }
  }
  if(open){
    block(0,-.207,.001,2.042,.158,.008,aluminium,131)
    for(let i=0;i<6;i++)block(0,-.266+i*.024,.009,2.006,.005,.002,grey)
  }
  // The top hinge on each door is adjusted independently. Smaller angles
  // are limited by the width of the crossing and the operator's shoulder.
  for(const s of both){
    const first=approach&&s===-Math.sign(frame.at(0,0,0)[0])
    const phi=open?Math.PI*.5+(.116*dice()-.08)+(first?.119:0):0,S=Math.sin(phi),C=Math.cos(phi)
    const point=(a,q,z)=>frame.at(s*(hinge-C*a+S*q),y0+S*a+C*q,z)
    const leaf=fixture(api,point),{dir,trim,panel:f,block:b,bar:t,label}=leaf
    const glassW=.225,glassH=.727,gx=.666,gz=1.216
    const xa=gx-glassW*.5,xb=xa+glassW,zt=gz+glassH
    const sides=open?both:[1],padSide=open?-1:1
    const tone=mul(paint,(open?1.08:2.08)+dice()*.108)
    // Return the edge of the skin into the latch stile. The vision light
    // has a real opening through both faces. No opaque card behind the pane.
    for(const k of sides){
      const cover=(x,z)=>.99-.28*Math.exp(-x*9)-.23*Math.exp(-z*10)-.16*Math.exp((z-top)*13)
      const plate=(x,X,z,Z)=>f(.5*(x+X),k*.023,z,X-x,Z-z,k,tone,130,open?.31:.74,cover)
      plate(.003,xa,bottom,top)
      plate(xa,xb,bottom,gz)
      plate(xa,xb,zt,top)
      plate(xb,width-.003,bottom,top)
      const bead=mul(paint,.83)
      const sections=open?[
        [0,.013],[.003,.022,black],[.007,.027,rubber],[.019,.037,grey,131],
        [.037,.037,aluminium,131],[.042,.023,bead,40],[.045,.0235,sidePaint]
      ]:[[0,.023],[.007,.026,black],[.032,.03,grey,131],[.036,.023,sidePaint]]
      trim(gx,gz,glassW,glassH,sections,k)
      if(open){
        for(const m of both)for(const z of [gz-.026,zt+.026]){
          f(gx+m*(glassW*.5+.027),k*.0378,z-.004,.008,.008,k,rubber)
        }
      }
      // Brushed kick plates terminate above the finished floor. The narrow
      // return at the head and the small screw heads catch grazing light.
      f(.504,k*.024,.039,.978,.247,k,rubber)
      f(.504,k*.025,.042,.973,.242,k,nickel,131,.51)
      if(open){
        f(.504,k*.0254,.282,.972,.0022,k,nickel)
        for(const a of [.036,.351,.657,.969])for(const z of [.055,.268])
          f(a,k*.026,z,.007,.007,k,grey)
      }
    }
    if(open){
      face(point(xa,0,gz),dir(glassW,0,0),[0,0,glassH],dir(0,1,0),68,3,grey)
      for(const a of [xa,xb]){
        face(point(a,-.017,gz),dir(0,.034,0),[0,0,glassH],dir(a===xa?1:-1,0,0),20,2,black)
      }
      for(const z of [gz,zt])
        face(point(xa,-.017,z),dir(glassW,0,0),dir(0,.034,0),z===gz?up:down,20,2,black)
      // A folded edge, striker, mortised hinges and service label.
      for(const a of [0,width]){
        const end=a?1:-1,n=dir(end,0,0)
        const tint=sample(light,point(a,0,1.3),n,sidePaint)
        face(point(a,-.02,bottom),dir(0,.04,0),[0,0,top-bottom],n,40,4,tint)
        for(const k of both)face(point(a,k*.02,bottom),dir(-end*.003,k*.003,0),[0,0,top-bottom],dir(.707*end,.707*k,0),40,4,tint)
      }
      face(point(.003,-.023,top),dir(width-.006,0,0),dir(0,.046,0),up,40,3,sidePaint)
      b(width+.001,0,.895,.006,.033,.223,nickel,131)
      b(width+.006,0,.989,.012,.019,.027,grey,131)
      for(const z of [.209,1.11,1.985]){
        b(.027,.025,z,.057,.006,.109,aluminium,131)
        t([0,.021,z-.005],[0,.021,z+.114],.011,nickel)
        for(const h of [.031,.07])t([0,.021,z+h],[0,.021,z+h+.004],.0116,rubber,20)
      }
      f(.119,-.024,2.003,.133,.042,-1,grey)
      f(.119,-.025,2.007,.122,.034,-1,nickel)
      if(approach)label('FIRE DOOR',.119,-.026,2.024,-1,.012,black,.107)
      if(approach&&!first){
        // A small screen-printed fire notice, below the closer, on one leaf.
        f(.253,-.024,1.473,.198,.113,-1,rubber)
        f(.253,-.025,1.477,.19,.105,-1,[.71,.733,.657])
        f(.253,-.026,1.542,.183,.034,-1,[.326,.025,.014])
        label('FIRE DOOR',.253,-.027,1.559,-1,.017,[.88,.831,.748],.166)
        label('KEEP CLEAR',.253,-.027,1.509,-1,.017,black,.165)
      }
      // Outside pull on a stainless escutcheon. Separate from the inside
      // push pad so the door reads correctly from both approaches.
      f(.865,.025,.79,.119,.451,1,sidePaint)
      f(.865,.026,.805,.104,.424,1,nickel,131)
      for(const z of [.879,1.148])t([.864,.026,z],[.864,.094,z],.014,nickel)
      t([.864,.089,.865],[.864,.089,1.162],.015,nickel)
      b(.865,.031,1.01,.04,.019,.04,grey,131,.005)
    }else{
      f(gx,.019,gz,glassW,glassH,1,[.572,.636,.614],133)
    }
    // Rim exit device with finger clearances at either end, covered latch
    // case and black stop. The moving pad stands proud of its support rail.
    const q=padSide
    f(.526,q*.024,.915,.916,.151,q,sidePaint)
    b(.52,q*.043,.943,.903,.038,.083,grey,131)
    b(.56,q*.075,.951,.622,.045,.067,nickel,131,open?.008:0)
    b(.154,q*.054,.931,.157,.062,.109,aluminium,131,open?.01:0)
    b(.937,q*.059,.924,.123,.074,.121,aluminium,131,open?.011:0)
    f(.559,q*.098,.957,.591,.049,q,grey,131)
    if(open){
      f(.527,q*.099,.96,.159,.044,q,rubber)
      label('PUSH',.527,q*.1,.982,q,.024,nickel,.127)
      for(const a of [.098,.204,.904,.969])for(const z of [.947,1.02])f(a,q*.097,z,.006,.006,q,rubber)
      // Surface-mounted hydraulic closer. Its two arms meet at the elbow.
      b(.204,q*.057,2.117,.326,.065,.092,grey,131,.008)
      b(.139,q*.057,2.209,.057,.055,.027,aluminium,131)
      const elbow=[.227,q*.293,2.248]
      t([.139,q*.057,2.224],elbow,.012,rubber,20)
      const elbowWorld=point(...elbow)
      const joint=frame.at(s*.752,.078,2.291)
      api.tube(elbowWorld,joint,.011,131,nickel,7)
      t([.227,q*.293,2.23],[.227,q*.293,2.271],.017,aluminium)
      block(s*.752,.064,2.268,.091,.053,.041,grey,131)
      // An elongated contact shadow under the undercut. Both the metal
      // shoe and the floor retain their own reflections.
      face(point(-.421,-.186,.002),dir(width+.842,0,0),dir(0,.372,0),up,15,4,black)
      for(const a of [.06,.947])face(point(a-.181,-.12,.0023),dir(.362,0,0),dir(0,.24,0),up,15,4,black)
    }else{
      b(.201,.081,2.125,.311,.046,.078,aluminium,131)
      t([.153,.086,2.193],[.368,.196,2.23],.011,rubber,20)
      t([.368,.196,2.23],[.374,0,2.292],.011,rubber,20)
    }
  }
}

// Reverse-painted enamel identification plates and a separate emergency
// box. The lettering on a normal room plate receives the wall lighting.
export function schoolPlate(api,frame,name,paint){
  const fr=fixture(api,frame.at),{block,bar,panel,label}=fr
  const exit=name==='EXIT',h=exit?.252:.215,w=exit?.54:1.168
  const enamel=exit?[.01,.116,.058]:paint.map((v,i)=>.036+v*.292)
  const white=[.808,.794,.709]
  const z=2.525,d=exit?.131:.033
  block(0,d*.42,z-.5*h,w,d*.84,h,exit?grey:rubber,40,.006)
  block(0,d*.87,z-.5*h+.004,w-.01,d*.26,h-.008,exit?rubber:aluminium,131,.004)
  panel(0,d+.001,z-.5*h+.011,w-.023,h-.022,1,enamel,20,.43)
  if(exit){
    panel(0,d+.003,z-.102,w-.059,.204,1,enamel,21)
    label(name,0,d+.004,z,1,.141,[1.026,1.47,1.076],w-.087,{emissive:true})
    for(const s of both){
      block(s*.306,.06,z-.055,.095,.117,.102,grey,40)
      bar([s*.306,.101,z],[s*.333,.176,z+.028],.041,nickel)
    }
  }else{
    for(const s of both){
      panel(0,d+.002,z+s*.082-.002,w-.076,.004,1,white)
      panel(s*(w*.5-.038),d+.002,z-.082,.004,.164,1,white)
      for(const k of both)panel(s*(w*.5-.062),d+.002,z+k*.051-.005,.01,.01,1,nickel,131)
    }
    label(name,0,d+.003,z,1,.103,white,w-.279,{tracking:.106})
  }
}

export const doorShader=`
  }else if(kind==130){
    // Baked enamel loses gloss around the push pad. Map over the entire
    // folded leaf, keeping the wear continuous around the vision light.
    vec2 st=uv;
    vec2 windowEdge=abs(st-vec2(.666,1.5795))-vec2(.1565,.4065);
    float contact=exp(-max(0.,max(windowEdge.x,windowEdge.y))*51.);
    vec2 pad=abs(st-vec2(.532,.969))-vec2(.451,.081);
    float grip=exp(-max(0.,max(pad.x,pad.y))*15.);
    vec3 abrasion=tex(patina,vec2(st.x*.68,st.y*2.7));
    float grimy=(1.-upkeep.x)*(.41*muck+.257*dirt.r+.24*lower);
    float heel=1.-smoothstep(.277,.616,st.y);
    float dent=smoothstep(.62,.85,abrasion.r*.64+finish.b*.48);
    float loss=upkeep.z*dent*(.2+.65*heel+.6*grip);
    float buff=smoothstep(.35,.76,abrasion.b+.32*finish.r)*grip;
    float oxidized=upkeep.y*(.14+.26*(finish.g-.5));
    c=vec3(.963+.116*(finish.b-.5)+.063*(abrasion.g-.5)-grimy);
    c*=1.-.41*contact-.21*grip-.38*loss;
    c+=loss*vec3(.39,.21,.08);
    c*=1.-oxidized+.29*buff*upkeep.z;
    c+=vec3(.132,.108,.094)*upkeep.z*finish.r*(1.+heel+grip);
    vec3 r=reflect(-v,normalize(n+.012*(finish.gbr-.5)+.009*(abrasion.bgr-.5)));
    float aa=.071+.073*upkeep.y+.059*upkeep.z+.071*abrasion.r+.018*grip;
    highlight(r,aa,(.153+.37*pow(1.-facing,3.))*(1.-.77*grimy-.36*loss));
    spec+=vec3(.025,.034,.046)*smoothstep(.012,.061,L.g)*(.86+.38*r.z)*(1.-.64*facing);
    spec+=vec3(.025,.024,.021)*pow(max(0.,r.z),8.);
  }else if(kind==131){
    // Brushed metal. A broad, darker reflection at eye level marks the
    // opposing locker bank. On curved returns the lit ceiling sweeps in.
    vec3 polish=tex(wear,plane*vec2(.361,5.64));
    vec3 r=reflect(-v,normalize(n+.017*(polish.gbr-.5)));
    float tooth=.553+.507*polish.g+.368*finish.b;
    // The shallow radius of rolled steel picks up a narrow, moving band
    // of the light ceiling and a darker return from the opposite lockers.
    float lintel=r.z*1.35+.141*abs(r.x)+.084*(polish.b-.5);
    float edgeSheen=exp(-19.*abs(lintel-.53));
    float post=exp(-31.*abs(abs(r.y)-.51));
    float low=1.-smoothstep(-.69,-.061,r.z);
    float high=smoothstep(.042,.71,r.z);
    float slot=smoothstep(-.16,-.079,r.z)*(1.-smoothstep(.044,.094,r.z));
    float sweep=pow(max(0.,.58+.32*r.z+.131*abs(r.x)),6.);
    float soil=(1.-upkeep.x)*(.35*dirt.r+.26*lower+.26*muck);
    c=mix(vec3(.48,.507,.52),vec3(.974,.916,.796),low);
    c+=high*vec3(.884,.852,.759);
    c*=tooth*(1.-soil)*(1.-.437*slot);
    float taper=pow(abs(r.x),11.)*.091+pow(abs(r.y),9.)*.118;
    c+=taper*vec3(.42,.46,.54);
    c*=1.-.281*upkeep.z*smoothstep(.587,.886,polish.r+.447*finish.r);
    c+=vec3(.132,.144,.151)*(.63+.45*r.z)*sweep;
    highlight(r,.057+.079*finish.g+.068*soil,(.789+.492*polish.b));
    spec+=vec3(.143,.162,.179)*(.51*post+.941*edgeSheen)*tooth*(1.-soil)*smoothstep(.01,.09,L.g);
    spec+=vec3(.116,.13,.139)*pow(1.-facing,2.)*(1.-soil);
    spec+=vec3(.242,.229,.208)*sweep*(1.-.83*soil)*smoothstep(.019,.12,L.g);
`
export const glassShader=`
  }else if(kind==68||kind==133){
    // A gym backboard is toughened glass without an embedded safety
    // mesh. The white aiming box sits on its face. A faint double band
    // follows the polished lower edge as the operator walks underneath.
    if(kind==68&&L.b<-.5){
      vec3 ray=reflect(-v,normalize(n+.003*(finish.gbr-.5)));
      float border=1.-smoothstep(.001,.036,edge(.5-box));
      float fresnel=pow(1.-facing,3.);
      vec3 glint=sheen(ray,.059);
      float band=exp(-3.1*abs(ray.z-.125));
      vec3 body=vec3(.429,.51,.527)*(.63+.52*band-.161*muck);
      outColor=vec4(body+1.41*glint,clamp(.17+.423*fresnel+.621*border+.39*glint.g+.129*muck,0.,.926));
      return;
    }
    // Diamond mesh trapped in wired safety glass. Integrate both families
    // of wires before they reach a single pixel to suppress moving moiré.
    vec2 diagonal=vec2(plane.x+P.z,plane.x-P.z)*27.6;
    vec2 footprint=fwidth(diagonal);
    vec2 mesh=1.-smoothstep(vec2(.012),vec2(.016)+footprint*.57,abs(fract(diagonal)-.5));
    mesh=mix(mesh,vec2(.028),smoothstep(vec2(.034),vec2(.36),footprint));
    float wire=max(mesh.x,mesh.y);
    vec3 r=reflect(-v,normalize(n+.008*(finish.gbr-.5)));
    float haze=(1.-upkeep.x)*(.57*dirt.r+.64*muck+.27*finish.r);
    float fresnel=pow(1.-facing,4.);
    float edgeLight=1.-smoothstep(0.,.041,edge(.5-box));
    float reflection=.273+.452*fresnel+.397*haze+.23*edgeLight;
    vec3 glow=sheen(r,.047+.125*haze);
    vec3 pane=mix(vec3(.112,.166,.146),vec3(.456,.521,.483),smoothstep(-.046,.241,r.z));
    // The wall opposite the vision light is interrupted by the second
    // glazed leaf. Its steel frame and the ceiling are reflected in this one.
    if(abs(n.x)>.84){
      float y=P.z+r.z*1.95/max(abs(r.x),.16);
      float x=abs(1.95*r.y/max(abs(r.x),.16));
      float returnBar=1.-smoothstep(.027,.073,abs(x-.64));
      float cap=1.-smoothstep(.011,.074,abs(y-2.27));
      float tile=1.-smoothstep(.016,.052,abs(fract((x+.331)/.61)-.5));
      pane*=.839+.264*smoothstep(1.011,1.29,y)+.722*smoothstep(1.94,2.25,y);
      pane+=vec3(.548,.521,.483)*(cap+.353*returnBar);
      pane*=1.-.44*exp(-19.*abs(y-1.18))-.28*tile*smoothstep(2.26,2.61,y);
      reflection+=.112+.134*cap+.146*returnBar;
    }
    pane+=.048*haze;
    if(kind==68){
      vec3 rgb=mix(pane+glow*1.31,vec3(.061,.086,.084),wire*.88);
      outColor=vec4(rgb,clamp(reflection+.49*glow.g+.59*wire,0.,.921));return;
    }
    c=vec3(.179,.286,.247)*(.61+finish.b)*(1.-.53*edgeLight-.45*wire);
    spec=glow*.611+pane*(.091+.148*fresnel);
`

// Caged wall-light over a secondary set of doors. Its source is registered
// with the mesh worker before any of the floor illumination is sampled.
export function bulkhead(api,frame){
  const fr=fixture(api,frame.at),z=2.527
  fr.block(0,.026,z-.086,.402,.067,.172,rubber,40,.017)
  fr.block(0,.074,z-.071,.369,.073,.142,aluminium,131,.018)
  api.rounded([0,.108,z],[.167,.053,.058],.039,
    p=>fr.point(...p),n=>fr.dir(...n),21,()=>[1.23,1.062,.764])
  for(const s of both){
    fr.bar([-.205,.166,z+s*.038],[.205,.166,z+s*.038],.003,rubber,20,5)
    fr.bar([s*.201,.043,z-.025],[s*.201,.158,z-.025],.006,grey,131,5)
  }
  for(const x of [-.198,-.132,-.066,0,.066,.132,.198])
    fr.bar([x,.165,z-.041],[x,.165,z+.041],.003,rubber,20,5)
}
