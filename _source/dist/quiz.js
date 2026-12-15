// A mechanical draw board. Three ten-sided drums turn inside an actual
// proscenium. Only the facet in the aperture can be read from the floor.
const ink=[.009,.013,.024],midnight=[.013,.028,.081],gold=[.751,.412,.092],
  bone=[.921,.791,.513],peach=[1.29,.818,.36],jade=[.013,.272,.25],
  cherry=[.492,.027,.087],plum=[.122,.016,.099],sky=[.057,.096,.264]
const face=[0,-1,0],up=[0,0,1],against=[-1,0,0]
const center=-2.86
function marquee(g,x,y,z,r,pattern=0){
  const {disk,ring,skin}=g
  disk(x,y,z,r,face,pattern?[3.08,1.533,.516]:[3.321,2.079,1.13],953,10)
  ring(x,y+.012,z,r*1.529,r*.548,face,gold,975,10)
  // The bulbs sit in fluted brass sockets. A translucent spread of
  // light on the mounting doesn't obscure the chase in the lenses.
  const R=r*4.716
  skin([x-R,y-.013,z-R],[x+R,y-.013,z-R],[x+R,y-.013,z+R],[x-R,y-.013,z+R],peach,977,face)
}
function dais(g){
  const {skin,stock,shadow,rod,disk}=g
  const p=(a,r,h)=>[center+r*Math.cos(a),20.31-.548*r*Math.sin(a),h]
  // Three concentric rolled edges with an inset amber guide strip.
  for(const [r,h,z,tint] of [[8.39,.005,.146,midnight],[7.907,.146,.299,jade],[7.412,.299,.431,sky]]){
    for(let i=0;i<36;i++){
      const a=i/36*Math.PI,b=(i+1)/36*Math.PI
      skin(p(a,r,h),p(b,r,h),p(b,r,z),p(a,r,z),tint,951,[Math.cos(a),-Math.sin(a),0])
      skin(p(a,r,z),p(b,r,z),p(b,.01,z),p(a,.01,z),[.051,.039,.096],950,up)
      skin(p(a,r+.003,z-.056),p(b,r+.003,z-.056),p(b,r+.003,z-.028),p(a,r+.003,z-.028),
        [1.32,.522,.127],953,face)
      if(i%2===0)marquee(g,...p(a,r+.014,z-.089),.019)
      skin(p(a,r-.04,z+.003),p(b,r-.04,z+.003),p(b,r-.117,z+.003),p(a,r-.117,z+.003),
        gold,40,up)
    }
  }
  stock(center,20.756,.01,14.958,.897,.422,midnight)
  for(const k of [-1,0,1]){
    const x=center+k*4.68,y=k===0?16.872:17.996,paint=k===0?jade:k<0?cherry:sky
    shadow(x,y,.435,2.369,1.251,.328)
    stock(x,y,.431,2.306,1.106,.198,midnight)
    stock(x,y,.614,2.176,.932,.966,paint,951)
    g.block(x,y,1.567,2.31,1.045,.111,gold,975,.041)
    g.block(x,y,1.665,2.364,1.071,.061,ink,951,.026)
    stock(x,y-.477,.674,2.139,.119,.039,gold,975)
    for(const z of [.538,1.502])stock(x,y-.556,z,2.207,.058,.031,gold,975)
    for(const s of [-1,1]){
      const xx=x+s*.949
      for(const d of [-1,1])rod([xx+d*.093,y-.514,.712],[xx+d*.093,y-.514,1.499],.034,gold,975)
      stock(xx,y-.503,.732,.137,.074,.752,midnight,951)
      for(let j=0;j<3;j++)marquee(g,xx,y-.554,.861+.236*j,.037)
      stock(x+s*.815,y-.545,.789,.032,.066,.671,gold,975)
      for(const h of [.741,1.48])disk(xx,y-.578,h,.022,face,gold,975,6)
    }
    for(const z of [.787,1.427])stock(x,y-.547,z,1.621,.06,.037,gold,975)
    // A card of cues lies on the desk beneath the mic leads.
    stock(x-.472,y-.104,1.73,.441,.322,.007,[.783,.76,.653])
    for(let i=0;i<5;i++)stock(x-.486,y-.205+i*.044,1.737,.333,.009,.002,ink)
    stock(x,y-.477,.787,1.621,.056,.654,midnight)
    stock(x,y-.511,.831,1.532,.035,.561,ink,954)
    for(const dir of [-1,1]){
      stock(x+dir*.925,y-.47,.653,.062,.054,.94,gold)
      g.rod([x+dir*.914,y,1.722],[x+dir*.791,y+.117,2.071],.017,ink,40)
    }
    g.lathe(x,y,1.717,[[.131,0],[.131,.064],[.112,.083],[.011,.108]],redButton,40,10)
    for(let i=0;i<7;i++)marquee(g,x-.79+i*.263,y-.586,1.635,.028)
    g.ring(x,y,1.773,.139,.032,up,ink,40,16)
    for(const s of [-1,1]){
      const X=x+s*.914
      g.lathe(X,y,1.722,[[.088,0],[.073,.04],[.023,.074]],ink,40,10)
      rod([X-s*.124,y+.117,2.07],[X-s*.176,y+.21,2.134],.049,ink,971,8)
      rod([X-s*.126,y+.117,2.069],[X-s*.147,y+.153,2.096],.053,gold,975,8)
    }
  }
}
const redButton=[.673,.044,.023],steelBlue=[.132,.193,.227]
function drum(g,slot){
  const x=center+(slot-1)*1.311,cy=20.373,z=3.128,r=1.511
  const side=(u,k)=>{
    const a=2*Math.PI*k/10
    return g.p([x+u,cy-r*Math.cos(a),z+r*Math.sin(a)])
  }
  for(let i=0;i<10;i++){
    const a=i*.628319,n=[0,-Math.cos(a),Math.sin(a)]
    // The ink is a separate print, tangent to each moving face.
    const k=g.vertex(side(-.588,i-.5),n,956,0,0,bone)
    g.vertex(side(.588,i-.5),n,956,1,0,bone)
    g.vertex(side(-.588,i+.5),n,956,0,1,bone)
    g.vertex(side(.588,i+.5),n,956,1,1,bone)
    g.quad(k,k+1,k+2,k+3)
    const radius=r*Math.cos(Math.PI*.1)+.009
    g.label(String(i),x,cy+radius*n[1],z+radius*n[2],n,.689,[.014,.016,.027],.678,
      {up:[0,Math.sin(a),Math.cos(a)],emissive:true,font:'bold',material:979})
  }
}
function drawBoard(g,c){
  const {stock,rod,ring,disk,label,skin}=g
  stock(center,22.189,.431,15.567,.318,5.641,midnight)
  for(const dir of [-1,1]){
    const tint=dir<0?jade:cherry
    for(let i=0;i<8;i++){
      const x=center+dir*(2.63+i*.671),h=5.417-i*.308
      stock(x,20.271-i*.081,.43,.664,1.91,h,i%2?tint:plum,951)
      const front=19.29-i*.081
      for(const s of [-1,1]){
        const a=x+s*.271,b=x+s*.333
        skin([a,front,.447],[b,front+.139,.447],[b,front+.139,h+.413],[a,front,h+.413],
          i%2?tint:plum,951,[.922*s,-.388,0])
        rod([a,front-.009,.553],[a,front-.009,h+.391],.019,gold,975,6)
      }
      stock(x,front,.613,.086,.058,h-.316,gold,975)
      for(let j=0;j<4;j++)marquee(g,x,19.221-i*.081,1.071+j*(h-.922)/3,.076,1)
    }
    const x=center+dir*5.247
    disk(x,18.469,3.636,1.303,face,midnight,951,48)
    ring(x,18.421,3.636,1.217,.1,face,plum,951,42)
    ring(x,18.388,3.636,1.071,.019,face,gold,975,42)
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18,p=(t,r,v)=>[x+r*Math.cos(t),v,3.636+r*Math.sin(t)]
      const b=a+Math.PI/18
      skin(p(a,1.311,18.422),p(b,1.311,18.422),p(b,1.372,18.528),p(a,1.372,18.528),gold,975)
      skin(p(a,1.372,18.528),p(b,1.372,18.528),p(b,1.372,18.843),p(a,1.372,18.843),midnight,951)
    }
    ring(x,18.446,3.636,1.327,.105,face,gold,975,40)
    ring(x,18.426,3.636,1.13,.027,face,peach,953,40)
    label(dir<0?'4':String(c.home.day),x,18.409,3.655,face,.896,bone,1.861,{emissive:true,font:'serif'})
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6
      marquee(g,x+Math.cos(a)*1.22,18.361,3.636+Math.sin(a)*1.22,.056)
    }
    // A fan of metallic gold blades behind the crown.
    for(let i=0;i<8;i++){
      const x=center+dir*(.86+.372*i),X=center+dir*(1.025+.698*i)
      skin([x,20.793,4.876],[x+dir*.21,20.793,4.876],[X+dir*.293,20.793,6.53-.217*i],
        [X,20.793,6.53-.217*i],i%2?cherry:gold,40,face)
    }
  }
  stock(center,18.716,3.935,4.777,.364,.326,gold)
  stock(center,18.685,2.202,4.777,.36,.241,gold)
  stock(center,19.813,4.121,5.531,2.803,1.299,midnight)
  stock(center,19.812,.451,4.813,2.775,1.861,sky,951)
  for(const s of [-1,1]){
    stock(center+s*2.166,19.628,2.287,.529,2.536,1.818,cherry,951)
    for(const a of [1.894,2.074,2.344,2.416]){
      const x=center+s*a
      rod([x,18.342,2.331],[x,18.342,4.131],a>2.4?.058:.023,gold,975,8)
    }
    for(const h of [2.41,3.978])stock(center+s*2.16,18.282,h,.532,.123,.064,gold,975)
    for(let j=0;j<4;j++)marquee(g,center+s*2.17,18.271,2.636+.392*j,.064)
  }
  for(const h of [2.315,2.426,3.852,4.036]){
    rod([center-1.92,18.467,h],[center+1.92,18.467,h],.043,gold,975,8)
  }
  for(let i=-6;i<7;i++){
    stock(center+i*.345,18.381,.487,.306,.122,1.721,i%2?midnight:sky,951)
    stock(center+i*.345,18.306,.608,.018,.041,1.417,gold,975)
  }
  for(let j=0;j<4;j++){
    const x=center+1.311*(j-1.5)
    stock(x,18.711,2.312,.113,.322,1.772,midnight)
    rod([x,18.54,2.312],[x,18.54,3.91],.026,gold,975,6)
    for(const z of [2.572,3.651])disk(x,18.489,z,.034,face,gold,975,8)
  }
  for(let j=0;j<3;j++)drum(g,j)
  // Recesses above and below the visible digits.
  for(const h of [2.414,3.617])stock(center,18.936,h,3.941,.774,.194,ink)
  for(const j of [-1,1]){
    stock(center,18.371,4.68+j*.521,5.671,.151,.117,gold,40)
    stock(center+j*2.729,18.317,4.177,.131,.13,1.101,gold,40)
  }
  for(const z of [4.041,4.314,5.183,5.363]){
    rod([center-2.852,18.288,z],[center+2.852,18.288,z],.031,gold,975,8)
  }
  for(const s of [-1,1]){
    const x=center+s*2.782
    for(let j=0;j<3;j++)marquee(g,x,18.201,4.413+.326*j,.051)
  }
  label('LATE   DRAW',center,18.348,4.745,face,.693,[1.033,.813,.462],4.974,{emissive:true,font:'serif',tracking:.048})
  for(let j=0;j<=28;j++){
    const a=j*Math.PI/28
    const pt=t=>[center+2.663*Math.cos(t),18.564,5.361+1.129*Math.sin(t)]
    if(j){
      const b=a-Math.PI/28
      rod(pt(a),pt(b),.117,gold,975,7)
      const foot=t=>[center+2.663*Math.cos(t),18.699,5.289]
      skin(pt(a),pt(b),foot(b),foot(a),j%2?plum:midnight,951,face)
      if(j%2===0)rod([center,18.447,5.319],pt(a),.02,gold,975,5)
    }
    const p=pt(a)
    marquee(g,p[0],p[1]-.103,p[2],.067)
  }

}

function weather(g){
  const {stock,skin,label,disk,ring,rod,shadow}=g
  const x=10.294,y=18.302
  shadow(x,y,.001,1.331,8.678,.428)
  stock(x+.471,y,.032,1.286,8.137,4.4,midnight)
  stock(x-.213,y,1.076,.121,7.648,2.791,sky)
  // A hand-painted island chart under the forecast symbols.
  skin([x-.279,y-3.68,1.092],[x-.279,y+3.68,1.092],
    [x-.279,y+3.68,3.797],[x-.279,y-3.68,3.797],sky,955,against)
  for(const z of [.471,.569,1.021,3.826,4.307])stock(x-.19,y,z,.431,8.327,.056,gold,40)
  for(const dir of [-1,1]){
    stock(x-.143,y+dir*3.897,.033,.479,.203,4.323,jade)
    stock(x-.388,y+dir*3.897,.163,.019,.082,4.033,[.317,.854,.823])
  }
  for(const z of [1.052,3.825,4.413]){
    rod([x-.438,y-4.18,z],[x-.438,y+4.18,z],.032,gold,975,8)
  }
  for(const s of [-1,1]){
    const v=y+s*3.897
    stock(9.944,v,.006,.866,.568,.099,ink)
    stock(9.93,v,.109,.729,.473,.123,steelBlue,951)
    for(const d of [-1,1]){
      rod([9.877,v+d*.137,.172],[9.877,v+d*.137,4.387],.032,gold,975,8)
      for(const z of [.31,3.975,4.204])disk(9.812,v+d*.137,z,.041,against,gold,975,8)
    }
    for(const z of [.207,4.276])stock(9.934,v,z,.343,.412,.101,gold,975)
    for(let j=0;j<6;j++)stock(x-.207,v-s*(.536+.158*j),.633,.079,.063,.323,gold,975)
    shadow(x,v,0,.864,.691,.37,.721)
  }
  for(let i=0;i<3;i++){
    const v=y-2.37+i*2.37
    rod([10.327,v,4.394],[9.631,v,4.646],.027,ink,40,7)
    stock(9.629,v,4.614,.213,1.014,.133,ink)
    stock(9.629,v,4.61,.189,.944,.017,[1.34,1.486,1.367])
    const cord=j=>[9.713-.186*Math.sin(.53*j),v-.543-.036*j,4.665-.109*j]
    for(let j=0;j<4;j++)rod(cord(j),cord(j+1),.012,ink,40,4)
  }
  label('COASTAL   WEATHER',x-.28,y,4.118,against,.306,[1.241,1.376,1.231],6.412,{emissive:true})
  const notes=[['NORTH  PIER',-2.19,2.71],['BAY  ROAD',.51,1.819],['CHANNEL',2.212,2.94]]
  for(const [s,v,z] of notes){
    label(s,x-.325,y+v,z,against,.19,bone,1.784,{emissive:true})
    disk(x-.321,y+v,z-.191,.061,against,peach,20,10)
  }
  for(const [u,z] of [[-2.351,1.71],[-.169,3.063],[2.448,1.976]]){
    const Y=y+u
    // Each magnet has two faces mounted on the spindle.
    for(const h of [-.458,.391]){
      rod([x-.297,Y,z+h],[x-.451,Y,z+h],.023,ink,40,5)
      disk(x-.457,Y,z+h,.046,against,gold,975,10)
    }
    disk(x-.437,Y,z,.404,against,ink,957,24)
    disk(x-.441,Y,z,.363,against,[1.041,.46,.046],957,24)
    ring(x-.448,Y,z,.281,.038,against,bone,957,24)
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4
      rod([x-.44,Y+.378*Math.cos(a),z+.378*Math.sin(a)],[x-.44,Y+.51*Math.cos(a),z+.51*Math.sin(a)],.023,gold,957,6)
    }
    for(const k of [-1,0,1]){
      disk(x-.458,Y+.189*k,z+.043+(k===0?.139:0),k===0?.245:.193,against,[.072,.152,.173],958,16)
      disk(x-.465,Y+.189*k,z+.068+(k===0?.139:0),k===0?.242:.188,against,[.657,.723,.772],958,16)
      rod([x-.476,Y+k*.16,z-.161],[x-.476,Y+k*.16+.077,z-.362],.038,[.376,.694,1.214],958,7)
    }
  }
  rod([x-.648,y-3.611,1.357],[x-.648,y-3.611,2.999],.039,ink)
  stock(x-.651,y-3.617,2.961,.39,.396,.497,ink)
  label('4',x-.852,y-3.618,3.196,against,.261,peach,.26,{emissive:true})
}

export function drawFloor(g,c){
  dais(g)
  drawBoard(g,c)
  weather(g)
}

export const drawVS=`
  if(kind==956||kind==979){
    float side=clamp(floor((point.x+2.86*wing.x)/1.311+1.5),0.,2.);
    float start=mod(mechanism.x+3.*side,10.);
    float digit=mod(floor(mechanism.y/pow(10.,2.-side)+.001),10.);
    float first=.24+.174*side,stop=3.63+1.31*side;
    float t=clamp((takes.x-first)/(stop-first),0.,1.);
    // The escapement first accelerates and then holds a constant speed
    // through most of the turn. The spring takes up the final tooth.
    float turn=t<.18?t*t/.36:t<.77?t-.09:.795-(1.-t)*(1.-t)/.46;
    float ring=max(0.,takes.x-stop);
    float theta=.62831853*(start+turn*(10.+mod(digit-start,10.))/.795)
      +.061*sin(ring*23.4)*exp(-7.82*ring);
    mat2 drum=mat2(cos(theta),sin(theta),-sin(theta),cos(theta));
    P.yz=vec2(20.373+wing.y,3.128)+drum*(point.yz-vec2(20.373,3.128));
    N.yz=drum*N.yz;
  }
  if(kind==957||kind==958){
    float slot=point.y<16.964?-1.:point.y<19.562?0.:1.;
    float t=takes.y-1.583*(1.+wing.x*slot);
    float theta=3.14159265*smoothstep(.868,1.543,t);
    float bounce=max(0.,t-1.543);
    theta+=.154*sin(15.*bounce)*exp(-4.731*bounce);
    // Each paddle revolves on a vertical pin. Its two signs sit on
    // opposite faces and are visible only from their own side.
    if((kind==957)==(cos(theta)<0.)){
      gl_Position=vec4(-2.,-2.,2.,1.);return;
    }
    float y=18.302+(slot<0.?-2.351:slot>0.?2.448:-.169);
    float a=kind==957?theta:theta-3.14159265;
    mat2 swivel=mat2(cos(a),sin(a),-sin(a),cos(a));
    vec2 h=swivel*(vec2(wing.x*point.x,point.y)-vec2(9.843,y));
    P.xy=vec2(wing.x*(9.843+h.x),h.y+y+wing.y);
    N.xy=swivel*N.xy;
  }`

export const drawFS=`
  if(kind==950){
    vec2 p=vec2(wing.x*P.x,P.y-wing.y);
    // On the studio floor, taped crop marks break the loose reflection
    // of the bulbs. The dark paint changes to gloss on the rostrum.
    vec3 brushed=tex(plaster,p*.737);
    float gloss=smoothstep(.17,.79,finish.b)*.67+.26;
    float seams=line(fract(p.x*.62)-.5,.002)+line(fract(p.y*.316)-.5,.001);
    c=vec3(.69+.26*brushed.g+.24*gloss+.097*seams-.11*finish.r);
    vec3 ray=reflect(-v,normalize(n+vec3(brushed.rb-.52,.0)*.057));
    highlight(ray,.112,.156);
    if(n.z>.97&&P.z<.028){
      polished=p.y<23.58?.97:.56;
      c*=p.y<23.58?.489:.71;
    }
    if(p.y<23.62&&n.z>.8){
      vec2 eyeQ=vec2(eye.x*wing.x,eye.y-wing.y);
      vec2 a=p+(p-eyeQ)*max(0.,(3.127-P.z)/max(.26,eye.z-P.z));
      float bloom=exp(-.47*abs(a.y-18.7)-.039*abs(a.x+2.86));
      float bars=pow(.5+.5*sin(a.x*6.41+.84*finish.r),4.);
      spec+=vec3(.32,.147,.036)*bloom*(.18+.653*bars)*gloss;
      spec+=mix(vec3(.094,.021,.022),vec3(.019,.046,.128),step(-2.87,a.x))
        *gloss*exp(-.216*abs(a.y-18.7));
      c*=.93+.26*smoothstep(-10.,4.,p.x);
    }
  }
  if(kind==951){
    float sheenPaint=.728+.287*finish.b+.171*pow(1.-facing,2.);
    c=vec3(sheenPaint);
    if(P.y-wing.y<22.6){
      float x=wing.x*P.x+2.86,z=P.z;
      // Gelled footlights skim the bevels, with occlusion under the
      // curved cap, arched surround and overhanging lectern tops.
      float rib=abs(fract((abs(x)-2.63)/.671+.5)-.5);
      float cap=1.-smoothstep(.0,.418,abs(z-4.137));
      float wash=.217+.87*exp(-.371*abs(z-1.446))+.539*smoothstep(4.42,5.51,z);
      float skirt=exp(-4.42*abs(z-.497));
      c*=wash*(.875-.473*cap);
      if(P.y-wing.y>18.367&&abs(x)>2.47){
        c*=.661+.728*smoothstep(.15,.487,rib);
        c+=vec3(1.17,.469,.136)*exp(-17.47*rib);
      }
      vec3 gel=mix(vec3(.672,.117,.121),vec3(.039,.243,.613),smoothstep(-2.,2.,x));
      spec+=gel*skirt*.337;
      spec+=vec3(.062,.047,.034)*pow(1.-facing,3.54);
      spec+=vec3(.083,.039,.017)*exp(-3.21*abs(z-1.655))*(1.-smoothstep(17.97,18.3,P.y-wing.y));
    }
    highlight(reflect(-v,n),.107,.249);
  }
  if(kind==975){
    // Polished brass: dark studio flags alternating with ribbons of
    // white and tungsten reflected in the rounded rolled edges.
    vec3 r=reflect(-v,n);
    float studio=r.z+.1*sin(6.7*r.x)+.013*(finish.b-.5);
    float flags=.476+.318*sin(11.*studio)+1.146*smoothstep(.414,.63,studio)
      +1.272*exp(-39.*abs(studio-.243))+.951*exp(-21.*abs(studio+.157));
    float fleck=.7+.131*finish.g+.164*dirt.g;
    c=vec3(max(.146,flags)*fleck);
    spec+=vec3(.163,.123,.064)*pow(1.-facing,3.);
    highlight(r,.048,.751);
  }
  if(kind==953||kind==977){
    float t=takes.x;
    float lit=1.-smoothstep(6.39,7.19,t);
    float way=3.721*t-.674*floor(P.x*5.12)-.612*floor(P.z*4.76);
    float chase=.53+.469*cos(way);
    float power=smoothstep(.0,.63,t);
    float surge=.263+power*(.543+lit*(chase-.421))+.538*exp(-abs(t-6.519)*3.81);
    float r=length(uv-.5);
    c=vec3(surge*(.396+.934*exp(-9.01*r*r)));
    if(kind==977)coverage=.589*exp(-8.63*r)*(1.-smoothstep(.372,.5,r));
  }
  if(kind==954&&abs(n.y)>.9){
    // Amber LED modules behind smoked acrylic. The centre repeats the
    // final draw, while the two side counters show the two components.
    float slot=floor((P.x+2.86*wing.x)/4.68+.5);
    float xx=P.x+2.86*wing.x-slot*4.68;
    float value=slot*wing.x<-.5?4.:slot*wing.x>.5?mod(mechanism.y,100.):mechanism.y;
    float rise=smoothstep(6.167,6.598,takes.x);
    vec2 grid=vec2(xx,P.z-1.116)*vec2(36.,36.);
    vec2 led=fract(grid)-.5;
    vec2 pin=(floor(grid)+.5)/36.;
    float column=floor(pin.x/.337+.5);
    vec2 st=vec2(pin.x-column*.337,pin.y);
    int number=int(mod(floor(value/pow(10.,1.-column)),10.));
    int bits=int[10](63,6,91,79,102,109,125,7,127,111)[number];
    vec2 d=abs(st);
    int h=st.y>.076?1:st.y<-.076?8:64;
    int b=st.x<0.?(st.y>0.?32:16):(st.y>0.?2:4);
    float lit=.0;
    if((bits&h)!=0)lit=max(lit,step(min(d.y,abs(d.y-.167)),.031)*step(d.x,.099));
    if((bits&b)!=0)lit=max(lit,step(abs(d.x-.097),.025)*step(abs(d.y-.082),.058));
    float dotLight=mix(1.-smoothstep(.242,.436,length(led)),.517,smoothstep(.491,1.3,fwidth(grid.x)));
    float frame=1.-smoothstep(.359,.471,max(box.x,box.y));
    float leading=column<-.5&&value<100.||column<.5&&value<10.?0.:1.;
    float level=.024+1.073*lit*leading*step(abs(column),1.01)*rise;
    irradiance+=vec3(1.652,.473,.021)*frame*dotLight*level;
    c=vec3(.873);
    highlight(reflect(-v,n),.086,.092);
  }
  if(kind==955){
    // Layered tins, stencilled coastline and contour sheets. Keep
    // the field stationary while the pressure chart advances.
    vec2 map=uv;
    vec3 surface=tex(patina,map*vec2(1.64,.926));
    vec3 haze=tex(plaster,map*vec2(3.91,1.582));
    float g=surface.b;
    float bay=.137*sin(7.*map.x-3.67*map.y)+.043*sin(23.61*map.y)
      +.053*cos(66.*map.x+26.*map.y)+.126*(g-.48);
    float field=.374-length((map-vec2(.429,.532))*vec2(1.352,.72))+bay+.071*(haze.r-.511);
    float land=smoothstep(-.004,.003,field);
    float grid=line(fract(uv.x*17.)-.5,.011)+line(fract(uv.y*7.)-.5,.012);
    float high=smoothstep(.094,.331,field+.1*surface.g);
    vec3 deep=mix(vec3(.006,.039,.159),vec3(.023,.246,.388),exp(-9.*abs(field)));
    vec3 grass=mix(vec3(.018,.222,.142),vec3(.279,.392,.191),high);
    vec3 paint=mix(deep,grass,land);
    float contour=line(fract(.11+field*9.5)-.5,.024);
    float t=smoothstep(.21,5.74,takes.y);
    float iso=length((uv-vec2(.016+t*.662,-.381))*vec2(1.487,.816))+.084*sin(9.*uv.x+uv.y);
    float pressure=line(fract(iso*4.013)-.5,.024);
    irradiance=paint*(.71+.25*g+.269*haze.g+.231*grid+.43*contour);
    irradiance+=vec3(.751,.626,.311)*(line(field,.00537)+.391*pressure);
    irradiance*=1.-.221*t;
    vec2 q=vec2(P.y-wing.y-18.302,P.z);
    float shade=1.;
    for(int h=-1;h<=1;h++){
      float i=float(h);
      vec2 at=vec2(h<0?-2.351:h>0?2.448:-.169,h<0?1.71:h>0?1.976:3.063);
      float a=smoothstep(.868,1.543,takes.y-1.583*(1.+wing.x*i));
      vec2 delta=q-at+vec2(.074,.131);
      delta.x/=max(.157,abs(cos(3.14159*a)));
      shade*=.271+.729*smoothstep(.272,.563,length(delta));
    }
    float light=exp(-2.128*abs(mod(q.x+1.185,2.37)-1.185)-1.601*(3.816-q.y));
    shade*=.461+.611*smoothstep(.0,.309,min(3.68-abs(q.x),1.354-abs(q.y-2.441)));
    c=vec3(shade*(.91+1.357*light));
    highlight(reflect(-v,n),.158,.096);
  }
  if(kind==957||kind==958){
    c=vec3(.764-.127*box.x+.218*uv.y);
    highlight(reflect(-v,n),.127,.18);
  }
  if(kind==956){
    // Tungsten spill, face of the shutter, grime along the edge of
    // the laminated label. The print itself uses the actual type atlas.
    float turn=.179+.821*max(.0,-n.y);
    float span=1.-smoothstep(.317,.497,box.x);
    float aperture=1.-smoothstep(.283,.576,abs(P.z-3.117));
    float falloff=.24+.741*span*aperture;
    c=vec3(.824+.232*finish.r)*turn;
    irradiance=vec3(.866,.647,.402)*falloff;
    irradiance*=.13+.87*smoothstep(.003,.019,.5-box.y);
    irradiance*=.86+.069*cos(6.282*uv.x)+.096*finish.g;
    highlight(reflect(-v,n),.182,.087);
  }
  if(kind==979){
    c=vec3(.877+.231*finish.g);
  }`
