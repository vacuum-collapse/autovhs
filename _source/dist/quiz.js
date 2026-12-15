// A mechanical draw board. Three ten-sided drums turn inside an actual
// proscenium. Only the facet in the aperture can be read from the floor.
const ink=[.009,.013,.024],midnight=[.013,.028,.081],gold=[.751,.412,.092],
  bone=[.921,.791,.513],peach=[1.29,.818,.36],jade=[.013,.272,.25],
  cherry=[.492,.027,.087],plum=[.122,.016,.099],sky=[.057,.096,.264]
const face=[0,-1,0],up=[0,0,1],against=[-1,0,0]
const center=-2.86
function marquee(g,x,y,z,r,pattern=0){
  const {disk,ring}=g
  disk(x,y,z,r,face,pattern?bone:peach,953,8)
  ring(x,y+.012,z,r+.046,.049,face,gold,40,8)
}
function dais(g){
  const {skin,stock,shadow}=g
  const p=(a,r,h)=>[center+r*Math.cos(a),20.31-.548*r*Math.sin(a),h]
  // Three concentric rolled edges with an inset amber guide strip.
  for(const [r,h,z,tint] of [[8.39,.005,.146,midnight],[7.907,.146,.299,jade],[7.412,.299,.431,sky]]){
    for(let i=0;i<36;i++){
      const a=i/36*Math.PI,b=(i+1)/36*Math.PI
      skin(p(a,r,h),p(b,r,h),p(b,r,z),p(a,r,z),tint,20,[-Math.cos(a),-Math.sin(a),0])
      skin(p(a,r,z),p(b,r,z),p(b,.01,z),p(a,.01,z),[.051,.039,.096],950,up)
      skin(p(a,r+.003,z-.056),p(b,r+.003,z-.056),p(b,r+.003,z-.028),p(a,r+.003,z-.028),
        [1.32,.522,.127],953,face)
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
    stock(x,y,1.58,2.31,1.045,.111,gold,40)
    stock(x,y,1.665,2.364,1.071,.061,ink)
    stock(x,y-.477,.787,1.621,.056,.654,midnight)
    stock(x,y-.511,.831,1.532,.035,.561,ink,954)
    for(const dir of [-1,1]){
      stock(x+dir*.925,y-.47,.653,.062,.054,.94,gold)
      g.rod([x+dir*.914,y,1.722],[x+dir*.791,y+.117,2.071],.017,ink,40)
      g.rod([x+dir*.791,y+.117,2.073],[x+dir*.739,y+.209,2.133],.047,ink,20)
    }
    g.lathe(x,y,1.717,[[.131,0],[.131,.064],[.112,.083],[.011,.108]],redButton,40,10)
    for(let i=0;i<7;i++)marquee(g,x-.79+i*.263,y-.586,1.635,.028)
  }
}
const redButton=[.673,.044,.023]
function drum(g,slot){
  const x=center+(slot-1)*1.311,cy=20.373,z=3.128,r=1.511
  const side=(u,k)=>{
    const a=2*Math.PI*k/10
    return g.p([x+u,cy-r*Math.cos(a),z+r*Math.sin(a)])
  }
  for(let i=0;i<10;i++){
    const a=i*.628319,n=[0,-Math.cos(a),Math.sin(a)]
    const u=2*i
    const k=g.vertex(side(-.588,i-.5),n,956,u,0,bone)
    g.vertex(side(.588,i-.5),n,956,u+1,0,bone)
    g.vertex(side(-.588,i+.5),n,956,u,1,bone)
    g.vertex(side(.588,i+.5),n,956,u+1,1,bone)
    g.quad(k,k+1,k+2,k+3)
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
      stock(x,19.29-i*.081,.613,.086,.058,h-.316,gold,40)
      for(let j=0;j<4;j++)marquee(g,x,19.221-i*.081,1.071+j*(h-.922)/3,.076,1)
    }
    const x=center+dir*5.247
    disk(x,18.469,3.636,1.303,face,midnight,20,40)
    ring(x,18.446,3.636,1.327,.105,face,gold,40,40)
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
  stock(center,19.812,.451,4.813,2.775,1.861,sky)
  for(const s of [-1,1])stock(center+s*2.166,19.628,2.287,.529,2.536,1.818,cherry)
  for(let j=0;j<4;j++)stock(center+1.311*(j-1.5),18.711,2.312,.113,.322,1.772,midnight)
  for(let j=0;j<3;j++)drum(g,j)
  // Recesses above and below the visible digits.
  for(const h of [2.414,3.617])stock(center,18.936,h,3.941,.774,.194,ink)
  for(const j of [-1,1]){
    stock(center,18.371,4.68+j*.521,5.671,.151,.117,gold,40)
    stock(center+j*2.729,18.317,4.177,.131,.13,1.101,gold,40)
  }
  label('LATE   DRAW',center,18.348,4.745,face,.693,[1.541,1.094,.469],4.974,{emissive:true,font:'serif',tracking:.048})
  for(let j=0;j<=28;j++){
    const a=j*Math.PI/28
    const pt=t=>[center+2.663*Math.cos(t),18.564,5.361+1.129*Math.sin(t)]
    if(j)rod(pt(a),pt(a-Math.PI/28),.117,gold,40,7)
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
  label('COASTAL   WEATHER',x-.28,y,4.118,against,.306,[1.241,1.376,1.231],6.412,{emissive:true})
  const notes=[['NORTH  PIER',-2.19,2.71],['BAY  ROAD',.51,1.819],['CHANNEL',2.212,2.94]]
  for(const [s,v,z] of notes){
    label(s,x-.325,y+v,z,against,.19,bone,1.784,{emissive:true})
    disk(x-.321,y+v,z-.191,.061,against,peach,20,10)
  }
  for(const [u,z] of [[-2.351,1.71],[-.169,3.063],[2.448,1.976]]){
    const Y=y+u
    disk(x-.441,Y,z,.358,against,[.906,.468,.092],957,24)
    ring(x-.448,Y,z,.281,.038,against,bone,957,24)
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4
      rod([x-.44,Y+.378*Math.cos(a),z+.378*Math.sin(a)],[x-.44,Y+.51*Math.cos(a),z+.51*Math.sin(a)],.023,gold,957,6)
    }
    for(const k of [-1,0,1]){
      disk(x-.46,Y+.189*k,z+.061+(k===0?.139:0),k===0?.242:.188,against,[.688,.751,.77],958,16)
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
  if(kind==956){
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
    highlight(ray,.126,.184);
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
    float sheenPaint=.79+.228*finish.b+.171*pow(1.-facing,2.);
    c=vec3(sheenPaint);
    highlight(reflect(-v,n),.13,.192);
  }
  if(kind==953){
    float t=takes.x;
    float lit=1.-smoothstep(6.39,7.19,t);
    float way=3.721*t-.674*floor(P.x*5.12)-.612*floor(P.z*4.76);
    float chase=.53+.469*cos(way);
    float power=smoothstep(.0,.63,t);
    c=vec3(.397+power*(.583+lit*(chase-.38))+.46*exp(-abs(t-6.519)*3.81));
  }
  if(kind==954&&abs(n.y)>.9){
    vec2 uv0=vec2((P.x+2.86*wing.x)/4.68,P.z-1.118);
    vec2 dotGrid=vec2(fract(uv0.x+.5)-.5,uv0.y);
    float rise=smoothstep(6.17,6.63,takes.x);
    float bar=step(abs(dotGrid.y),.143)*step(abs(dotGrid.x),.109);
    float lcd=step(.24,fract(P.z*24.))*step(.27,fract(uv.x*21.));
    irradiance+=vec3(.833,.241,.04)*bar*lcd*(.311+rise);
  }
  if(kind==955){
    vec2 map=uv;
    float g=tex(patina,map*vec2(1.64,.926)).b;
    float bay=.137*sin(7.*map.x-3.67*map.y)+.043*sin(23.61*map.y)
      +.053*cos(66.*map.x+26.*map.y)+.126*(g-.48);
    float field=.374-length((map-vec2(.429,.532))*vec2(1.352,.72))+bay;
    float land=smoothstep(-.004,.003,field);
    float grid=line(fract(uv.x*17.)-.5,.009)+line(fract(uv.y*7.)-.5,.009);
    vec3 paint=mix(vec3(.011,.082,.264),vec3(.042,.357,.238),land);
    float contour=line(fract(field*7.)-.5,.015);
    float t=smoothstep(.21,5.74,takes.y);
    float iso=length((uv-vec2(.016+t*.662,-.381))*vec2(1.487,.816))+.084*sin(9.*uv.x+uv.y);
    float pressure=line(fract(iso*4.013)-.5,.014);
    irradiance=paint*(.87+.28*g+.144*grid+.43*contour);
    irradiance+=vec3(.827,.704,.371)*(line(field,.00537)+.291*pressure);
    irradiance*=1.-.286*t;
    c=vec3(1.);
  }
  if(kind==956){
    int digit=int(floor(uv.x*.5));
    int bits=int[10](63,6,91,79,102,109,125,7,127,111)[digit];
    vec2 letter=vec2((fract(uv.x)-.5)*wing.x,(uv.y-.5)*.81);
    vec2 d=abs(letter);
    int h=letter.y>.156?1:letter.y<-.156?8:64;
    int b=letter.x<0.?(letter.y>0.?32:16):(letter.y>0.?2:4);
    float ink=.0;
    if((bits&h)!=0)ink=max(ink,(1.-smoothstep(.028,.052,min(d.y,abs(d.y-.302))))*(1.-smoothstep(.106,.151,d.x)));
    if((bits&b)!=0)ink=max(ink,(1.-smoothstep(.029,.053,abs(d.x-.174)))*(1.-smoothstep(.109,.151,abs(d.y-.15))));
    float turn=.57+.43*max(.0,-n.y);
    c=vec3(.882+.09*finish.r)*turn;
    irradiance=mix(vec3(.997,.753,.438),vec3(.014,.019,.032),ink);
    irradiance*=.44+.56*smoothstep(.004,.033,.405-d.y);
  }`
