const black=[.009,.014,.021],slate=[.071,.096,.117],wood=[.351,.206,.098],
  band=[.059,.097,.097],trim=[.316,.362,.322],iron=[.063,.068,.071],wall=[.363,.294,.218],
  poppy=[.279,.024,.021],ochre=[.752,.424,.129],white=[.653,.624,.556],teal=[.026,.127,.106]
const face=[0,-1,0],up=[0,0,1]

// A terrace with a depth of twelve centimetres. The center front door
// opens into the dock. The backs of the neighbouring windows expose
// the muslin and the work lights providing their glow.
function terrace(g,c){
  const {panel,stock,block,skin,rod,label,disk,shadow}=g
  for(let i=0;i<3;i++){
    const x=1.34+(i-1)*6.26,left=x-3.13
    const paint=[teal,poppy,band][i]
    const width=i===1?2.12:1.425
    if(i===1){
      for(const k of [-1,1])panel([x+(k<0?-3.1285:.994),52.276,0],[2.1336,0,0],[0,0,2.553],face,wall,970,.54)
      panel([left,52.276,2.553],[6.26,0,0],[0,0,3.368],face,wall,970,.54)
    }else{
      panel([left,52.276,0],[6.26,0,0],[0,0,5.921],face,i===0?[.391,.235,.133]:[.229,.171,.143],970,.496)
    }
    const a=width*.5
    doorTrim(g,x,a,i===1)
    stock(x,52.153,2.576,width+.437,.418,.211,white)
    stock(x,52.111,2.792,width+.641,.613,.091,slate)
    stock(x,52.089,2.899,width+.391,.571,.093,white)
    for(const dir of [-1,1]){
      stock(x+dir*a,52.185,0,.165,.262,2.59,white)
      stock(x+dir*a,52.07,.064,.187,.417,.352,slate)
      stock(x+dir*a,52.099,2.291,.234,.341,.23,white)
      stock(x+dir*(a-.091),52.118,0,.035,.329,2.542,band)
    }
    if(i!==1){
      stock(x,52.154,.013,width-.123,.108,2.551,paint)
      for(const k of [-1,1])for(const z of [.222,1.263]){
        stock(x+k*.259,52.077,z,.447,.083,.941,black)
        stock(x+k*.259,52.041,z+.022,.401,.069,.891,paint)
      }
      stock(x,51.908,.001,1.621,.753,.16,[.192,.18,.163])
      stock(x,52.001,1.104,.399,.066,.099,ochre,40)
      disk(x+.481,51.974,1.064,.051,face,ochre,40,12)
    }else{
      // The unlatched front door is propped against the reverse flat.
      stock(2.412,53.414,.01,.127,1.868,2.467,paint)
      for(const z of [.369,1.286])for(const y of [52.951,53.818])
        stock(2.342,y,z,.055,.663,.799,[.186,.016,.018])
    }
    stock(x,52.21,2.979,width+.072,.171,.473,paint)
    label(String(21+i*2),x,52.117,3.212,face,.281,white,.674,{font:'serif',emissive:true})
    stock(x,51.824,2.383,.389,.326,.187,black)
    stock(x,51.824,2.396,.321,.344,.142,[1.86,1.363,.562],968)
    for(const h of [.402,3.454,5.401,5.804]){
      if(i===1&&h<1){
        for(const k of [-1,1])stock(x+k*2.09,52.164,h,2.041,.176,.106,trim)
      }else stock(x,52.164,h,6.214,.176,.106,trim)
    }
    for(const k of [-1,1])for(const z of [.771,3.968]){
      const u=x+k*2.157,bright=(i!==2||z<2)&&!(i===0&&k>0&&z<2)
      windowTrim(g,u,z)
      stock(u,52.151,z-.084,1.512,.243,1.541,slate)
      stock(u,52.008,z-.121,1.616,.381,.139,trim)
      stock(u,52.079,z+1.406,1.628,.409,.114,trim)
      stock(u,52.019,z,1.267,.067,1.337,bright?[.851,.494,.172]:[.016,.031,.071],972)
      for(const v of [-1,0,1])stock(u+.376*v,51.966,z,.041,.083,1.367,black)
      stock(u,51.966,z+.876,1.326,.083,.059,black)
      for(const t of [-1,1])stock(u+t*.692,52.812,z-.092,.088,.642,1.565,wood)
      stock(u,53.138,z-.061,1.414,.037,1.42,bright?[.574,.533,.384]:slate)
      if(bright){
        rod([u,53.237,z+.937],[u,53.237,z+1.7],.008,black)
        stock(u,53.231,z+.849,.127,.123,.209,[1.413,1.29,.761],960)
      }
    }
    const downpipe=x-2.962
    rod([downpipe,52.048,.084],[downpipe,52.048,5.785],.067,iron)
    for(let j=0;j<4;j++)stock(downpipe,52.064,.211+1.37*j,.187,.161,.048,black)
    for(let j=0;j<5;j++){
      const X=left+j*1.561
      if(i===1&&Math.abs(X-x)<1.02)continue
      stock(X,52.594,.011,.106,.167,5.87,wood)
      if(i!==1||X>x+2.01){
        rod([X,52.681,3.78],[X,54.628,.086],.059,wood,20,5)
        stock(X,54.151,.016,.458,1.458,.098,wood)
        block(X,54.417,.109,.424,.771,.267,slate,20,.054)
      }
    }
    for(const z of [3.21,5.76])stock(x,52.667,z,6.243,.127,.092,wood)
    if(i===1){
      for(const k of [-1,1])shadow(x+k*2.21,52.267,0,2,.246,.576,.8)
    }else shadow(x,52.267,0,6.22,.246,.74,.87)
  }
  stock(-1.879,51.876,2.072,2.616,.126,.52,teal)
  label('BAY   ROAD',-1.879,51.799,2.339,face,.26,white,2.421,{emissive:true})
  const x=-2.673,y=49.364
  g.lathe(x,y,.007,[[.328,0],[.313,.17],[.258,.216],[.25,1.26],[.319,1.291],[.324,1.371],[.216,1.45],[0,1.458]],poppy,951,20)
  stock(x,y-.244,1.046,.274,.083,.083,black)
  stock(x,y-.25,.719,.229,.036,.218,white)
  g.shadow(x,y,0,.51,.51,.24)
}

function waterRig(g,api){
  const {stock,rod,lathe,shadow}=g
  const head=[5.34,45.21],z=4.242
  // Rusting swan-neck lamp. The windward side of the street finishes
  // abruptly at the standpipe. All droplets start on this manifold.
  lathe(6.91,45.21,.01,[[.229,0],[.19,.33],[.137,.491],[.111,1.05],[.061,1.191],[.051,4.35]],band,40,12)
  shadow(6.91,45.21,.001,.395,.395,.32)
  rod([6.91,45.21,4.319],[5.34,45.21,4.319],.054,band)
  rod([6.91,45.21,3.731],[6.162,45.21,4.319],.031,band)
  lathe(...head,3.978,[[.269,0],[.347,.045],[.317,.164],[.104,.268],[.063,.361]],band,40,16)
  lathe(...head,3.793,[[0,0],[.147,.037],[.239,.146],[.231,.194]],[2.413,1.392,.426],968,18)
  for(const x of [3.317,6.47]){
    rod([x,44.063,z],[x,46.619,z],.05,trim,40,7)
    for(const y of [44.067,46.626])rod([x,y,z],[x,y,7.56],.021,iron,40,5)
  }
  for(const y of [44.14,44.713,45.757,46.53]){
    rod([3.312,y,z],[6.449,y,z],.04,trim,40,7)
    for(let i=0;i<11;i++)stock(3.43+i*.289,y,z-.076,.051,.056,.046,black)
  }
  rod([6.469,46.53,z],[8.081,46.53,z-.114],.053,black)
  rod([8.081,46.53,z-.114],[8.821,46.53,.129],.057,black)
  // Correlate each streak with its own short-lived impact. No giant
  // camera-facing sheet. Sight lines through the set window and from
  // the wing see the same confined shower.
  const light=[.653,.621,.417]
  for(let i=0;i<888;i++){
    const x=3.429+Math.floor(api.rand()*11)*.289
    const y=[44.14,44.713,45.757,46.53][i%4]
    const phase=api.rand(),rate=api.rand()
    for(let k=0;k<4;k++){
      const a=g.vertex(g.p([x,y,z-.082]),[0,0,1],959,k%2,+(k>=2),[phase,rate,api.rand()])
      if(k===3)g.decal(a-3,a-2,a-1,a)
    }
    if(i%3)continue
    for(let k=0;k<4;k++){
      const a=g.vertex(g.p([x,y,.026]),up,967,k%2,+(k>=2),[phase,rate,light[2]])
      if(k===3)g.decal(a-3,a-2,a-1,a)
    }
  }
}

export function backlot(g,c,api){
  const {stock,panel,rod,label}=g
  // The gutter is only bolted down where the camera can see it.
  panel([-8.1,40.31,.011],[19.4,0,0],[0,12.029,0],up,[.073,.092,.098],961,.53)
  for(const s of [-1,1]){
    const x=s>0?8.697:-4.971
    stock(x,46.284,.003,2.141,11.947,.123,slate)
    for(let i=0;i<12;i++){
      stock(x-s*1.049,40.832+i*.986,.016,.156,.971,.154,trim)
      stock(x,40.828+i*.986,.126,1.941,.966,.016,iron)
    }
  }
  for(let j=0;j<7;j++){
    stock(-1.297,40.975+j*1.432,.017,.089,.581,.002,wall)
  }
  for(const x of [3.848,6.474]){
    stock(x,44.012,.018,.172,.051,.005,ochre)
    stock(x,46.721,.018,.172,.051,.005,ochre)
  }
  pavement(g)
  waterRig(g,api)
  terrace(g,c)
  // A pair of barn doors on wheeled stands, aimed at the empty street.
  for(const [x,y,a] of [[-5.211,42.167,1],[9.36,49.83,-1]]){
    rod([x,y,.119],[x,y,3.57],.041,trim)
    for(let j=0;j<3;j++){
      const t=j*2.094
      rod([x,y,.681],[x+.647*Math.cos(t),y+.647*Math.sin(t),.1],.031,trim)
    }
    rod([x,y,3.57],[x+.371*a,y,3.38],.236,black)
    g.disk(x+.39*a,y,3.38,.171,[a,0,0],[.693,.862,1.238],960,14)
  }
}

export const backlotVS=`
  if(kind==959||kind==967){
    // Fixed emission times. A drop in flight when the pump is turned
    // off still completes its fall. Droplets and splashes share a seed.
    float fall=.831+.114*L.g,period=fall+.153;
    float phase=period*L.r+.041*(wing.x*point.x-3.41);
    float age=takes.z-phase,instant=phase+period*floor(age/period);
    float u=mod(age,period)/fall,impact=(u-1.)*fall/.149;
    bool spray=kind==959;
    if(instant<0.||instant>mechanism.w||(spray?u>=1.:impact<0.||impact>=1.)){
      gl_Position=vec4(-2.,-2.,2.,1.);return;
    }
    vec2 spread=vec2(wing.x*(L.g-.54),L.r-.5)*.59;
    vec2 breeze=vec2(.079*wing.x*sin(instant*1.1),-.119);
    float a=min(1.,u);
    P.xy+=a*(spread+breeze*a);
    if(spray){
      float away=smoothstep(5.1,14.4,length(eye-P));
      float streak=(.017+.143*u+.069*away)*(.73+.448*L.g);
      P.z+=streak*uv.y-4.134*u*(.081+.919*u);
      P.xy+=rt.xy*(uv.x-.5)*(.011+.012*L.g+.026*away)-uv.y*streak*.165*(spread+breeze);
      L=vec3(.189+.512*L.g,.327+.436*L.g,.432+.355*L.g)*(.361+.889*L.r+.474*away);
    }else{
      P.xy+=(uv-.5)*(.028+.261*impact);
      L=vec3(impact,.0,.0);
    }
  }`

export const backlotFS=`
  if(kind==959||kind==967){
    vec2 q=vec2(wing.x*P.x,P.y-wing.y)-vec2(5.34,45.21);
    float warm=exp(-dot(q,q)*.61-.23*(4.-P.z));
    if(kind==959){
      vec3 light=mix(L,vec3(1.887,1.097,.476),warm);
      float tip=1.-smoothstep(.203,1.,uv.y);
      float tail=1.-smoothstep(.136,.533,abs(uv.x-.5));
      float flash=exp(-19.*abs(uv.y-.107));
      irradiance=light*(.998+.889*tip+2.291*flash);
      coverage=min(.993,(.527+.678*tip+.237*flash)*tail)*smoothstep(.0,.126,1.-uv.y);
    }else{
      float rim=length(uv-.5);
      float arc=sin(21.*uv.x+17.1*uv.y+37.*L.r);
      float ripple=1.-smoothstep(.018,.099,abs(rim-.364+.016*arc));
      float splash=exp(-29.*rim)*(1.-smoothstep(.143,.776,L.r));
      coverage=min(1.,(.863+.373*arc)*ripple*(1.-L.r)+splash);
      irradiance=mix(vec3(.292,.51,.741),vec3(1.132,.694,.269),warm)*(.762+1.446*splash);
    }
    c=vec3(1.);
  }
  // Light scattered along the sightline to the sodium lamp and the
  // column of fine spray below it. A wall in front clips the ray, so
  // the mist is visible through the window and stays behind the frame.
  if(!reflected&&eye.y-wing.y>24.9&&eye.y-wing.y<52.78&&P.y-wing.y>38.3){
    vec3 at=eye-vec3(wing.x*5.34,45.21+wing.y,3.913);
    vec3 d=at-v*clamp(dot(at,v),.0,dist);
    float glow=exp(-4.323*length(d));
    float pumping=smoothstep(.22,1.23,takes.z)*(1.-smoothstep(mechanism.w+.23,mechanism.w+1.479,takes.z));
    at.z+=1.529;
    d=at-v*clamp(dot(at,v),.0,dist);
    float mist=exp(-.559*dot(d,d))*pumping;
    spec+=vec3(.347,.179,.046)*(glow+.136*mist);
  }
  if(kind==961){
    if(reflected)discard;
    vec2 p=vec2(P.x*wing.x,P.y-wing.y);
    vec2 e=vec2(eye.x*wing.x,eye.y-wing.y);
    vec3 grit=tex(carpet,p*1.87);
    vec3 water=tex(patina,p*.73);
    vec2 margin=abs(p-vec2(4.863,45.29))-vec2(1.873,1.66);
    float shape=max(margin.x,margin.y)+.796*(water.g-.5)+.113*(grit.b-.51);
    float wet=1.-smoothstep(-.32,.29,shape);
    float touched=smoothstep(.71,3.8,takes.z);
    float churn=touched*(1.-smoothstep(mechanism.w+.97,mechanism.w+1.25,takes.z));
    wet*=.083+.917*touched;
    float scatter=smoothstep(.392,.717,water.g+.311*grit.b-.116);
    float drip=smoothstep(.04,.77,p.y-40.707)*(1.-smoothstep(50.07,52.32,p.y));
    float pool=touched*drip*scatter*(.357+.641*exp(-.387*abs(p.x-4.414)));
    polished=min(1.,.234+.727*wet+.517*pool);
    vec2 ripple=tex(wear,p*1.958+vec2(.0162,-.627)*wing.z).rg;
    vec2 shift=(water.rg-.5)*.117+(grit.rg-.497)*.083+.177*churn*wet*(ripple-.5);
    vec3 ray=reflect(-v,normalize(n+vec3(shift,0.)));
    highlight(ray,.097,.083+.41*wet);
    vec2 d=(p-e)/max(eye.z,.21);
    vec2 a=p+(d+shift)*3.827-vec2(5.34,45.21);
    float lamp=exp(-1.351*length(a))+.916*exp(-4.1*dot(a,a));
    vec2 facade=p+(d+shift*1.827)*1.48;
    float wx=abs(abs(mod(facade.x-1.34+3.13,6.26)-3.13)-2.157);
    float pane=exp(-1.61*wx-.49*abs(facade.y-52.));
    float speck=.57+1.56*grit.b*water.b;
    spec+=vec3(.571,.323,.114)*(.21+wet)*speck*(1.843*lamp+.56*pane);
    spec+=vec3(.084,.102,.136)*(.49+.51*wet)*pow(1.-facing,3.);
    vec2 cell=p*vec2(2.94,5.63);
    cell.x+=.487*step(.5,fract(.5*cell.y));
    vec2 gap=abs(fract(cell)-.5);
    float joint=line(.5-max(gap.x,gap.y),.021);
    float chip=hash(floor(cell));
    float road=.397+.318*grit.r+.257*water.g-.368*wet-.163*pool;
    c=vec3(road*(.78+.341*chip-.314*joint));
    c*=.649+.351*smoothstep(.12,1.167,min(abs(p.x-7.56),abs(p.x+3.837)));
    spec+=vec3(.038,.023,.009)*drip*scatter*max(0.,1.-1.134*grit.r);
    spec+=vec3(.149,.079,.023)*wet*churn*pow(max(0.,sin(81.*p.y+31.*ripple.r)),17.);
  }
  if(kind==968){
    c=vec3(.83+.24*finish.g+.29*facing);
  }
  if(kind==970){
    // Stagger the courses at the joint. Variations in fired clay,
    // a shadow under the sill and vertical staining by the downpipe.
    float x=wing.x*P.x,z=P.z;
    vec2 brick=vec2(x/.296,z/.121);
    brick.x+=step(.5,fract(brick.y*.5))*.5;
    float tone=hash(floor(brick));
    float fade=smoothstep(-.13,.91,z);
    vec3 surface=tex(plaster,vec2(x*.83,z*.61));
    vec3 rust=tex(wear,vec2(x*.922,z*.158));
    vec2 tile=fract(brick+vec2(.082,.069)*(surface.gr-.481));
    vec2 joint=abs(tile-.5);
    float mortar=line(.5-joint.x,.027)+line(.5-joint.y,.057);
    float drip=smoothstep(.221,.791,rust.g+.38*finish.g-.237);
    float door=mod(x-1.34+3.13,6.26)-3.13;
    float sill=abs(abs(door)-2.157);
    float trim=1.-smoothstep(.72,.93,sill);
    float upper=1.-smoothstep(.123,.483,abs(z-3.676));
    float lower=1.-smoothstep(.107,.449,abs(z-.492));
    c=vec3(.249+.483*tone+.354*surface.g+.559*mortar-.116*tile.y);
    c*=vec3(1.,.648+.157*tone,.551+.216*finish.r)*(.389+.611*fade);
    c*=1.-.271*muck-.301*drip;
    c*=1.-.674*trim*max(lower,upper);
    c*=1.-.463*exp(-7.117*abs(door+2.94));
    c+=vec3(.647,.379,.141)*exp(-1.961*length(vec2(door,z-2.476)));
    spec+=vec3(.032,.024,.017)*drip*pow(1.-facing,3.);
  }
  if(kind==971){
    vec2 p=vec2(wing.x*P.x+P.y-wing.y,P.z);
    vec3 grain=tex(plaster,p*vec2(2.94,.322));
    vec3 fresh=tex(patina,p*vec2(.931,.183));
    float veneer=sin(176.*p.x+9.*grain.r+3.679*fresh.g)*.118;
    float board=hash(vec2(floor(p.x),23.17));
    c=vec3(.29+.761*grain.g+.323*fresh.r+.179*board+veneer);
    c*=vec3(1.,.876,.743)*(1.-.331*muck);
    if(P.y-wing.y>35.632&&P.y-wing.y<37.4){
      float y=P.y-wing.y;
      float shade=.441+.574*smoothstep(.04,.373,P.z);
      float ledge=exp(-19.*abs(2.414-P.z));
      c*=shade*(1.-.412*ledge);
      float pool=exp(-1.429*abs(mod(wing.x*P.x+.086,3.03)-1.515)-.848*abs(3.21-P.z));
      c+=vec3(.968,.729,.473)*pool;
    }
  }
  if(kind==972){
    // Roller shades behind painted sash frames. A table lamp or a
    // stack of books breaks the rectangle on a few of the windows.
    float x=wing.x*P.x;
    float u=uv.x;
    float t=uv.y;
    float id=floor((x+1.79)/6.26);
    float which=step(0.,mod(x-1.34+3.13,6.26)-3.13);
    float q=hash(vec2(id*2.+which,step(3.,P.z)));
    float shade=1.-smoothstep(.188,.509,abs(u-.5));
    float blind=line(fract(P.z*19.)-.5,.067);
    float loose=sin(t*3.1)*.056;
    float fold=cos(u*71.74+1.517*finish.b+loose*10.);
    float curtains=1.-smoothstep(.078,.168+loose,min(u,1.-u));
    float roller=smoothstep(.644+.286*q,.672+.286*q,t);
    float column=abs(u-.68);
    float stem=step(column,.016)*step(t,.364);
    float cone=step(column,.159-.31*(t-.314))*step(.311,t)*step(t,.489);
    float books=step(t,.016+.187*hash(vec2(floor(u*17.),q)))*step(.648,u);
    float stuff=q<.404?max(stem,cone):books;
    float grain=tex(plaster,vec2(u*5.2,t*.44)).g;
    c=vec3(.413+.336*shade+.146*grain-.177*blind);
    c*=.561+.689*(1.-smoothstep(.04,.691,length(uv-vec2(.438,.357))));
    c*=1.-.662*roller-.287*stuff;
    c*=1.-curtains*(.473-.276*fold);
    c*=vec3(.638+.256*q,.618+.217*q,.769+.317*q);
    if(irradiance.r>.272&&q<.404){
      spec+=vec3(.57,.309,.074)*exp(-7.516*distance(uv,vec2(.677,.393)));
    }
    spec+=vec3(.081,.109,.154)*pow(1.-facing,2.4);
    highlight(reflect(-v,n),.094,.157);
  }`

// Architectural relief has to read from the kitchen sill as well as
// at arm's length. Each window has a deep painted reveal, drip sill,
// brass catch and lintel made of separate cut stones.
function windowTrim(g,x,z){
  const {stock,skin,rod}=g
  for(const d of [-1,1]){
    const v=x+d*.663
    stock(v,51.984,z-.04,.061,.084,1.426,trim,976)
    stock(v+d*.063,52.028,z-.033,.054,.147,1.451,iron)
    stock(v-d*.499,51.946,z+.033,.018,.036,.823,band)
    stock(x+d*.672,51.968,z-.217,.149,.216,.147,trim)
    stock(x+d*.193,51.948,z+1.191,.053,.051,.157,trim)
  }
  stock(x,51.931,z+.912,1.331,.066,.032,trim)
  stock(x,51.914,z+.884,.143,.073,.047,ochre,975)
  stock(x,51.941,z+.013,1.321,.132,.052,band)
  stock(x,51.81,z-.067,1.628,.061,.064,white)
  for(let i=0;i<7;i++){
    const u=i*.231-.799
    const cut=(a,t)=>[x+a*(1.+.164*t),52.036-.172*t,z+1.536+.206*t]
    skin(cut(u,0),cut(u+.221,0),cut(u+.221,1),cut(u,1),i===3?wall:wood,20,face)
  }
  // Extruded sides cast a deep return shadow along the frame.
  for(const z1 of [z-.163,z+1.432])rod([x-.783,51.944,z1],[x+.783,51.944,z1],.023,slate,40,4)
}

function doorTrim(g,x,a,open){
  const {stock,rod,disk,shadow,ring}=g
  for(const d of [-1,1]){
    const u=x+d*a
    for(const z of [.29,2.218,2.318,2.473]){
      stock(u,52.011,z,.247,.235,.047,z<1?iron:trim)
    }
    for(const t of [-1,1])rod([u+.047*t,52.036,.397],[u+.047*t,52.036,2.249],.013,trim,40,6)
    stock(x+d*(a-.04),52.108,.028,.034,.186,2.481,black)
    stock(u,52.082,3.019,.043,.089,.391,ochre,975)
    for(const h of [3.056,3.382])disk(x+d*(a-.117),52.11,h,.023,face,ochre,975,7)
  }
  for(const z of [2.782,2.886,2.965,3.423])stock(x,52.024,z,a*2+.263,.267,.044,trim)
  // Bracket and clear glass sides of the short porch lantern.
  for(const s of [-1,1])for(const d of [-1,1])
    stock(x+s*.146,51.823+d*.163,2.391,.022,.035,.149,black)
  stock(x,51.805,2.341,.444,.402,.054,band,40)
  rod([x,51.823,2.527],[x,51.988,2.627],.037,black,20,6)
  if(open){
    stock(x,52.319,.008,1.949,.412,.018,slate)
    stock(x,52.184,.026,1.914,.051,.006,ochre,975)
    for(const y of [52.53,54.283])stock(2.316,y,.064,.076,.111,2.308,poppy)
    stock(2.309,54.214,.812,.062,.137,.487,ochre,975)
    rod([2.303,54.094,1.093],[2.237,54.094,1.096],.024,ochre,975)
    disk(2.228,54.094,1.093,.052,[-1,0,0],ochre,975,12)
    stock(2.296,53.423,.151,.039,1.694,.127,ochre,975)
    for(const z of [.284,1.313,2.176])stock(2.282,52.546,z,.128,.116,.239,trim,40)
  }else{
    stock(x,51.952,1.127,.329,.036,.031,black)
    stock(x,51.924,.227,1.29,.061,.083,ochre,975)
    disk(x,51.915,1.677,.051,face,ochre,975,10)
    ring(x,51.894,1.573,.126,.024,face,ochre,975,14)
    shadow(x,51.882,.012,1.641,.813,.317,.724)
  }
}

function pavement(g){
  const {stock,rod,ring,disk,label,shadow}=g
  const x=-2.673,y=49.364
  // Cast foot, collection plate, hood and letter slot.
  g.lathe(x,y,.012,[[.339,0],[.341,.104],[.309,.119],[.299,.282]],black,40,16)
  for(const z of [.317,1.219,1.362])ring(x,y,z,.334,.084,up,black,40,16)
  stock(x,y-.296,.662,.264,.063,.331,black)
  stock(x,y-.328,.687,.227,.029,.28,white)
  for(let i=0;i<5;i++)stock(x,y-.348,.732+.033*i,.176,.01,.009,black)
  stock(x,y-.276,1.123,.337,.137,.052,poppy)
  label('LETTERS',x,y-.303,1.216,face,.049,white,.329)
  for(const u of [-2.967,-.804])for(const z of [2.157,2.494])
    disk(u,51.794,z,.023,face,trim,40,7)
  for(const z of [2.078,2.548])stock(-1.879,51.794,z,2.584,.04,.021,white)
  // A pair of gratings and a cast-iron cover in the road. They sit
  // just above the shallow puddle so the water still catches light.
  for(const x of [7.383,-3.641])for(const y of [42.641,46.469,49.731]){
    stock(x,y,.012,.329,.517,.011,black)
    for(let i=0;i<8;i++)stock(x,y-.217+i*.062,.023,.271,.029,.008,iron,40)
    for(const s of [-1,1])stock(x+s*.144,y,.023,.029,.513,.011,slate,40)
  }
  ring(.141,48.919,.021,.394,.037,up,iron,40,24)
  disk(.141,48.919,.019,.372,up,black,20,24)
  for(let i=-5;i<=5;i++){
    const W=Math.sqrt(.124-i*i*.00427)
    stock(.141,48.919+i*.064,.019,2*W,.036,.01,iron,40)
  }
  // The working stop valve and feed pipe are on the side of the rig.
  const X=6.91,Y=45.21
  for(const z of [.271,.47,.964,1.236,2.974,3.63,4.104]){
    const r=z<.5?.22:z<1.23?.146:.091
    rod([X,Y,z],[X,Y,z+.061],r,slate,40,10)
  }
  for(let i=0;i<8;i++){
    const a=2*Math.PI*i/8
    rod([X+.114*Math.cos(a),Y+.114*Math.sin(a),.592],[X+.098*Math.cos(a),Y+.098*Math.sin(a),1.031],.014,trim,40,5)
  }
  stock(X-.132,Y,.591,.049,.169,.242,iron)
  rod([X-.169,Y,.715],[X-.266,Y,.715],.041,trim)
  ring(X-.271,Y,.715,.121,.022,[-1,0,0],poppy,20,12)
  for(const d of [-1,1])rod([X-.272,Y-.08,.715+d*.073],[X-.272,Y+.08,.715-d*.073],.013,poppy,20,4)
  shadow(X,Y,.012,.498,.487,.186,.759)
  for(const yy of [44.067,46.626])for(const xx of [3.317,6.47]){
    stock(xx,yy,4.161,.171,.171,.163,iron)
    rod([xx,yy,4.361],[xx,yy,4.586],.044,trim,40,6)
  }
  for(const x of [4.149,5.61])rod([x,44.067,4.248],[x,46.626,4.251],.021,iron,40,6)
  for(let j=0;j<12;j++){
    const a=j*.523599
    rod([5.34+.236*Math.cos(a),45.21+.236*Math.sin(a),4.049],[5.34+.193*Math.cos(a),45.21+.193*Math.sin(a),3.824],.009,band,40,4)
  }
  for(const z of [3.824,3.957])ring(5.34,45.21,z,.233,.021,up,iron,40,16)
}
