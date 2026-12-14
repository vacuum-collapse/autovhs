// Blown opal, spun brass and a wiring tube bent in one piece.
// The centres are the practical positions of the original rooms. The
// gallery, both offices and the matching sconces use one inventory.
const {sin,cos,hypot,max,min}=Math,tau=2*Math.PI
const old=[.179,.093,.027],brass=[.423,.236,.071],gilt=[.58,.383,.172]
const steel=[.045,.027,.018],milk=[.662,.611,.532]
const unit=n=>{const h=hypot(...n)||1;return n.map(v=>v/h)}
const forms=[
  // Lamp chimneys stand in the lip of the gallery. The pressed upper
  // collar steps back twice before turning out over its hollow neck.
  [[-.117,.073],[-.098,.097],[-.079,.119],[-.061,.128],[-.04,.132],[-.016,.131],[.006,.125],
   [.044,.102],[.071,.066],[.083,.062],[.101,.068],[.108,.061],
   [.122,.066],[.142,.081],[.143,.076],[.105,.056],[.077,.058],[.059,0]],
  // Frosted tulip. A rolled wave stiffens the wide, open mouth.
  [[-.116,.046],[-.095,.055],[-.074,.069],[.018,.091],[.068,.109],
   [.092,.137],[.098,.144],[.104,.142],[.101,.138],[.09,.129],[.061,.099],
   [.009,.081],[-.027,0]],
  // A sealed globe for the later electric installations.
  [[-.117,.059],[-.094,.088],[-.067,.111],[-.028,.127],[.008,.131],
   [.046,.127],[.085,.108],[.118,.074],[.134,.043],[.14,0]],
  // Passage pendant. The ventilator sits above the folded lip.
  [[-.141,.017],[-.132,.053],[-.115,.071],[-.105,.071],[-.098,.089],
   [-.074,.147],[-.046,.179],[-.013,.191],[.032,.187],[.073,.164],
   [.1,.132],[.111,.087],[.11,0]]
]

export function opalPattern(c){
  // Identical rooms receive the same refit, including the dark shades.
  const key=(Math.imul(c.key,0x243f6a89)>>>0)/4294967296
  return key<.326?1:key<.721?0:2
}

function diffuser(o,u,d,z,type,on,col,arm=false){
  const shape=forms[type]
  const n=type===1?(arm?25:35):type===3?28:arm?16:26
  const size=arm?.831:1
  const lamp=on?184:179,tone=on?col:milk
  for(let j=0;j<shape.length;j++){
    const [h,r]=shape[j],a=shape[max(0,j-1)],b=shape[min(shape.length-1,j+1)]
    const da=b[0]-a[0],db=b[1]-a[1]
    const flute=type===1&&j>3&&j<11
    const radius=type===3?1.026:size
    const t=(h+.148)/.294
    const z0=z+(arm?.011:0)+h*size
    for(let i=0;i<=n;i++){
      const v=i*tau/n,c=cos(v),s=sin(v)
      const wave=flute?.017*max(0,min(1,(h-.044)*19)):0
      const curl=5*wave*cos(5*v)/max(.036,r)
      const N=unit([c*da-db*s*curl,s*da+db*c*curl,-db])
      const k=o.put([u+radius*r*c,d+radius*r*s,z0+sin(5*v)*wave],N,
        tone,lamp,.89+.12*s,i/n,2+2*type+t)
      if(i&&j)o.quad(k-n-2,k-n-1,k-1,k)
    }
  }
}

// A closed copper tube. Rings follow the tangent of the bend, including
// the two returns into the spun cup and the escutcheon.
function crook(o,u,d,z,x,y,path,col,n){
  for(let j=0;j<path.length;j++){
    const [t,h,r]=path[j],a=path[max(0,j-1)],b=path[min(path.length-1,j+1)]
    const span=hypot(b[0]-a[0],b[1]-a[1])||1
    const f=(b[1]-a[1])/span,g=(a[0]-b[0])/span
    for(let i=0;i<n;i++){
      const theta=tau*i/n,c=cos(theta),s=sin(theta)
      const N=[x*f*c-y*s,y*f*c+x*s,g*c]
      const k=o.put([u+t*x+r*N[0],d+t*y+r*N[1],z+h+r*N[2]],N,col,182,.881+.143*c)
      if(j){
        if(i)o.quad(k-1-n,k-n,k-1,k)
        if(i===n-1)o.quad(k-n,k-2*n+1,k,k-n+1)
      }
    }
  }
}

// A brass retaining screw in an arbitrary horizontal direction. The slot
// lies on its flat head, with the full shank passing into the fixture.
function button(o,u,d,z,x,y,theta,r=.0061){
  const at=(t,w,v)=>[u+t*x-w*y,d+t*y+w*x,z+v]
  const cap=o.put(at(0,0,0),[x,y,0],old,182)
  for(let j=0;j<=8;j++){
    const b=j*tau/8,c=cos(b),s=sin(b)
    const N=unit([.34*x-y*c,.34*y+x*c,s])
    o.put(at(-.013,r*c,r*s),N,old,182)
    const k=o.put(at(-.00029,.847*r*c,.847*r*s),unit([x-y*c,y+x*c,s]),gilt,182)
    if(j){
      o.quad(k-3,k-2,k-1,k)
      o.quad(cap,cap,k-2,k)
    }
  }
  for(const s of [-1,1])for(const w of [-1,1]){
    const e=.634*r*s,t=.115*r*w
    const k=o.put(at(.00011,e*cos(theta)+t*sin(theta),t*cos(theta)-e*sin(theta)),[x,y,0],steel,20)
    if(s>0&&w>0)o.quad(k-3,k-2,k-1,k)
  }
}

function rosePlate(o,u,z){
  const shape=[[1,.002,.394],[1,.018,.792],[.935,.025,1.43],[.831,.021,.577],
    [.778,.028,1.35],[.622,.036,.933],[.34,.039,.693],[.269,.052,1.19],[0,.055,.59]]
  const n=24
  for(let j=0;j<shape.length;j++){
    const [r,d,shade]=shape[j],a=shape[max(0,j-1)],b=shape[min(shape.length-1,j+1)]
    for(let i=0;i<n;i++){
      const t=tau*i/n,c=cos(t),s=sin(t)
      const X=c*.077,Z=s*.122
      const N=unit([c*(b[1]-a[1]),.077*(a[0]-b[0]),s*.63*(b[1]-a[1])])
      const k=o.put([u+X*r,d,z+Z*r],N,brass,182,shade)
      if(j&&i)o.quad(k-n-1,k-n,k-1,k)
      if(j&&i===n-1)o.quad(k-n,k-2*n+1,k,k-n+1)
    }
  }
  for(const s of [-1,1])button(o,u,.042,z+s*.081,0,1,.418*s,.0076)
}

function cup(o,u,d,z,type,arm){
  const r=[.083,.057,.068][type]*(arm?.831:1)
  const h=arm?-.085:-.116,n=arm?10:17
  const shape=arm?[[h-.074,.012],[h-.062,.022],[h-.043,.026],[h-.022,r*.86],
    [h-.016,r*1.022],[h-.009,r*.931],[h+.008,r*.967],[h+.011,r*.862]]:
    [[h-.073,.009],[h-.065,.024],[h-.052,.021],[h-.048,.033],
    [h-.041,.031],[h-.022,r*.81],[h-.019,r],[h-.013,r*1.025],
    [h-.009,r*.931],[h+.008,r*.967],[h+.011,r*.862]]
  o.turn(u,d,z,shape,brass,182,n)
  if(arm)return
  // Three radial screws hold the neck of the opaline inside the gallery.
  for(let i=0;i<3;i++){
    const a=1.177+i*tau/3,x=cos(a),y=sin(a)
    const q=r+.007
    button(o,u+q*x,d+q*y,z+h,x,y,.593+i*.379)
  }
}

// Subdivide the bent part in the middle of each pair of control points.
// Preserve the original fixing heights and the end tangents.
function bend(points){
  const out=[]
  for(let i=0;i<points.length-1;i++){
    const a=points[max(0,i-1)],p=points[i],q=points[i+1],b=points[min(points.length-1,i+2)]
    out.push(p,p.map((x,j)=>(9*(x+q[j])-a[j]-b[j])/16))
  }
  out.push(points[points.length-1])
  return out
}

const bracket=bend([[.041,-.168,.017],[.081,-.168,.013],[.111,-.181,.012],
  [.123,-.21,.011],[.13,-.271,.011],[.147,-.299,.011],[.174,-.315,.012],
  [.201,-.32,.012],[.237,-.31,.012],[.261,-.284,.012],[.272,-.254,.012],[.272,-.176,.016]])
const leaf=bend([[.122,-.212,.008],[.144,-.205,.008],[.153,-.192,.007],[.146,-.181,.006],
  [.135,-.181,.005],[.132,-.19,.004],[.14,-.193,.003]])
const sconceLamp=[2.257,1.846,1.246]
export function fitSconce(o,u,z,active,c){
  const type=opalPattern(c)
  o.wallShade(u,.0047,z-.169,.264,.378,.679)
  if(active)o.wallShade(u,.00463,z-.411,.378,.591,.154)
  rosePlate(o,u,z-.168)
  crook(o,u,0,z,0,1,bracket,brass,8)
  if(c.ornament>.44)crook(o,u,0,z,0,1,leaf,gilt,5)
  o.turn(u,.272,z,[[-.247,.013],[-.239,.017],[-.232,.013]],gilt,182,11)
  cup(o,u,.272,z,type,false)
  diffuser(o,u,.272,z,type,active,sconceLamp)
}

const armCurve=[[.109,.04,.019],[.151,.048,.018],[.199,.035,.017],
  [.231,-.007,.014],[.26,-.087,.014],[.293,-.168,.014],[.349,-.233,.015],
  [.412,-.268,.015],[.476,-.276,.014],[.534,-.261,.013],[.575,-.232,.013],
  [.602,-.185,.013],[.608,-.135,.015]]
const link=bend([[.226,-.012,.011],[.277,.004,.011],[.294,.037,.01],
  [.283,.064,.009],[.253,.069,.008],[.24,.05,.007],[.251,.039,.005]])
const hanging=[2.064,1.874,1.53]
const candle=[2.288,1.929,1.468]

export function luminaire(o,H,c,simple=false,active=true){
  const z=H-(simple?.497:1.11)
  o.turn(0,0,H,[[-.215,.018],[-.191,.035],[-.185,.029],[-.126,.049],
    [-.082,.114],[-.058,.12],[-.049,.101],[-.023,.139],[0,.14]],old,182,16)
  if(simple){
    o.bar([0,0,z],[0,0,H-.117],.013)
    diffuser(o,0,0,z,3,true,hanging)
    o.turn(0,0,z,[[.085,.129],[.098,.144],[.104,.137],[.122,.13],
      [.166,.077],[.169,.067],[.177,.032],[.192,.02],[.192,0]],brass,182,23)
    o.turn(0,0,z,[[-.186,0],[-.177,.019],[-.159,.022],[-.15,.016],
      [-.14,.043],[-.133,.047],[-.126,.036]],old,182,17)
    return
  }
  o.bar([0,0,z-.233],[0,0,H-.094],.013)
  o.turn(0,0,z,[[-.327,0],[-.303,.029],[-.278,.036],[-.248,.021],[-.231,.047],
    [-.216,.054],[-.186,.104],[-.148,.138],[-.101,.145],[-.078,.139],[-.051,.105],
    [-.038,.154],[.021,.151],[.089,.112],[.157,.081],[.177,.075],[.185,.064],
    [.293,.029],[.341,.038],[.369,.069],[.412,.071],[.443,.098],[.46,.079],[.487,.018]],
    old,182,22)
  o.turn(0,0,z,[[-.223,.049],[-.194,.126],[-.156,.136]],gilt,182,48,8,.116)
  o.turn(0,0,z,[[-.041,.13],[-.029,.164],[-.016,.156]],gilt,182,18)
  const type=opalPattern(c)
  for(let j=0;j<c.arms;j++){
    const a=j*tau/c.arms,x=cos(a),y=sin(a)
    const p=(r,t)=>[r*x,r*y,z+t]
    crook(o,0,0,z,x,y,armCurve,brass,6)
    if(c.ornament>.48){
      crook(o,0,0,z,x,y,link,gilt,4)
      // Stay from the crown to the inside of the scroll.
      o.bar(p(.061,.441),p(.293,-.168),.0037,old,182,4)
    }
    const u=.608*x,d=.608*y
    cup(o,u,d,z,type,true)
    diffuser(o,u,d,z,type,active,candle,true)
  }
}

// Height bands in the second coordinate distinguish the four families
// while keeping light levels in linear RGB. Other diffusers stay unchanged.
export const opalFS=`
  }else if((kind==184||kind==179)&&uv.y>1.5){
    float design=floor(.5*uv.y)-1.;
    float t=uv.y-2.-2.*design;
    bool closed=design>1.5;
    float frequency=design<.5?38.:design<1.5?30.:design<2.5?10.:56.;
    float twist=design<.5?.24:design<1.5?.73:design<2.5?.049:-.64;
    float arc=6.2831853*(uv.x*frequency+twist*t);
    float ridges=design<.5?1.:design<1.5?.42:design<2.5?.16:1.;
    float fade=1.-smoothstep(.59,4.2,fwidth(arc));
    float rib=sin(arc);
    float low=1.-smoothstep(.104,.31,t);
    float high=smoothstep(design<.5?.653:.718,.961,t);
    ridges*=fade*(1.-.783*high-.742*low);
    vec3 bubbles=tex(patina,vec2(uv.x*3.,t*.743));
    float grains=.671*bubbles.g+.351*finish.b;
    float soot=(.176*finish.r+.434*soil*(.11+.54*high+.61*low))*(.561+grains);
    float reed=1.+ridges*(.169*rib-.062*cos(2.*arc));
    float pearl=.784+.134*grains+.109*bubbles.b-.312*soot;
    vec3 curl=vec3(-n.y,n.x,0.)*(.126*cos(arc)*ridges);
    vec3 ripple=normalize(n+curl+.018*(bubbles.gbr-.51));
    vec3 ray=reflect(-v,ripple);
    float glint=pow(1.-facing,3.);
    if(kind==184){
      float y=t-(closed?.482:.399)-.238*v.z;
      float core=exp(-19.*y*y-2.8*(1.-facing));
      float shell=(.273+.277*facing+.117*n.z)+.619*core;
      float lip=closed?.847:.469;
      float edgeLight=1.-.371*low-lip*high*.717;
      float collar=line(t-.795,.007)+line(t-.832,.006);
      if(design<.5)edgeLight+=.076*collar;
      if(design>2.5)edgeLight*=1.-.42*exp(-48.*t);
      c=vec3(1.,.876,.704)*shell*edgeLight+vec3(.039,.075,.146)*core;
      c*=pearl*reed;
      spec+=vec3(.062,.078,.115)*glint;
    }else{
      c=vec3(.818,.847,.904)*(.713+.229*reed)*(1.-.123*low-.2*high)*pearl;
      spec+=vec3(.049,.058,.068)*glint;
    }
    float sky=pow(abs(ray.x),8.)*exp(-6.3*abs(ray.z-.117));
    float stripe=exp(-18.*abs(ray.z-.378));
    spec+=vec3(.064,.091,.119)*(sky+.31*stripe);
    if(kind==179)spec*=.514+.486*smoothstep(.04,.211,L.g);
    highlight(ray,.103+.106*soot,.153+.36*glint);
`
