// Drawn brocade over the dual casements. The old offices reuse the same
// curtain cutter as the house, with longer goods, a shaped valance and
// ornate fittings. Every station follows the material as the cords take up.
import {wingCut,dressWing} from './drapery.js'
import {fitting} from './domestic.js'

const {abs,sin,cos,min,max,hypot,PI:pi}=Math
const tau=2*pi
const brass=[.47,.275,.093],old=[.206,.108,.043],dark=[.069,.036,.021]
const ivory=[.712,.671,.561],iron=[.137,.128,.116]
const tint=(c,a)=>c.map(x=>a*x)
const mix=(c,b,t)=>c.map((x,i)=>x+t*(b[i]-x))
const cloths=[
  [[.168,.218,.204],[.142,.201,.214],[.089,.147,.154]],
  [[.337,.226,.139],[.231,.082,.043],[.217,.034,.027]],
  [[.246,.258,.172],[.103,.162,.084],[.072,.141,.116]],
  [[.235,.259,.313],[.134,.136,.207],[.118,.051,.094]],
  [[.286,.177,.129],[.197,.084,.052],[.248,.035,.031]]
]
const bead=[[0,0],[.005,.011,.694],[.012,.013,1.083],[.023,.004,.849],[.029,0]]
const sub=(a,b)=>a.map((v,i)=>v-b[i])
function norm([x,y,z]){
  const d=hypot(x,y,z)||1
  return [x/d,y/d,z/d]
}
function normal([a,b,c],[x,y,z]){
  const n=norm([b*z-c*y,c*x-a*z,a*y-b*x])
  return n[1]<0?tint(n,-1):n
}

export const casementVS=`
  if(kind==826&&uv.x<5.5){
    // A pressure change reaches the free edge before the wall end.
    float hem=smoothstep(.534,.989,uv.y);
    float t=(encounter<10.?encounter:encounter-19.8)-.052*abs(point.y-gameBall.y);
    float pulse=smoothstep(.137,1.74,t)*(1.-smoothstep(4.01,7.41,t));
    float sweep=.014*pulse*hem;
    float phase=3.63*t+local.y*2.813+uv.y*5.03;
    P.x-=gameBall.z*(.8+sin(phase))*sweep;
    P.z+=.242*sweep*(1.+cos(phase));
  }
`
export const casementFS=`
  }else if(kind==826){
    // Jacquard and old gauffré velvet. Work in the loom's coordinates
    // so the woven gilt threads follow each fold and scallop.
    bool head=uv.x>5.5;
    float panel=uv.x-(head?6.:0.);
    float pattern=floor(panel*.5);
    float a=panel-2.*pattern;
    vec2 g=vec2(a,uv.y),q=g*(head?vec2(2.612,.559):vec2(1.103,3.396));
    vec3 silk=tex(carpet,q*vec2(1.313,.926));
    float acanthus=tex(brocade,q/vec2(.397,.516)).g;
    float turn=pow(1.-facing,1.47);
    float repeatX=fract(q.x/.1985+.061);
    float braid=line(repeatX-.5,.076)+.76*line(abs(repeatX-.5)-.119,.011);
    float doubleLine=line(uv.y-.937,.006)+.48*line(uv.y-.914,.002);
    float cord=head?doubleLine:line(uv.y-.966,.0019);
    float edgeY=min(a,1.-a);
    float rib=head?0.:line(edgeY-.034,.002)+.45*line(edgeY-.021,.001);
    float lightTuft=pow(abs(dot(n,v)),.67)*(.238+.762*silk.b);
    c=vec3(.764+.387*silk.r+.108*finish.g-.229*muck);
    c*=1.-.232*exp(-49.*edgeY)-.173*exp(-47.*uv.y);
    c+=vec3(.341,.326,.298)*turn;
    float gold=pattern>1.5?.898:pattern>.5?.431:.104;
    float motif=acanthus*gold*(.742+.61*turn+.273*silk.r);
    float trim=(pattern>1.5?.763*braid:0.)+.841*cord+rib;
    c+=vec3(.883,.667,.329)*motif+vec3(.706,.427,.212)*trim;
    float thread=clamp(.24*motif+.891*trim,0.,1.);
    float tint=max(max(irradiance.r,irradiance.g),irradiance.b);
    irradiance=mix(irradiance,vec3(1.39,.886,.34)*tint,thread);
    spec=vec3(.073,.042,.016)*(motif+.83*trim)*lightTuft*smoothstep(.005,.184,tint);
    highlight(reflect(-v,n),.231,.031+.032*trim);
  }else if(kind==827){
    // Thick coats of lead paint bridge an iron seam, with a dry rough
    // crown and a rolled edge that still feels smooth.
    vec3 coat=tex(patina,plane*vec2(7.451,2.638));
    float scaling=tex(wear,plane*5.268).r;
    float breakage=smoothstep(.683,.928,.714*scaling+.431*coat.r)*upkeep.z;
    float oxidized=(.194+.757*upkeep.z)*breakage;
    c=vec3(.814+.279*coat.g+.141*finish.b-.166*muck);
    c*=1.-vec3(.269,.473,.583)*oxidized;
    float seam=max(exp(-179.*abs(uv.y-.143)),exp(-136.*abs(uv.y-.492)));
    c*=1.-.124*seam-.151*smoothstep(.524,.739,coat.b)*upkeep.z;
    vec3 b=normalize(n+.039*(coat.gbr-.52));
    highlight(reflect(-v,b),.096+.164*coat.r,.154*(1.-oxidized));
`

// Adapt the domestic curtain fittings to the existing gilt and painted
// wood finishes. Only the original salon shader is required by this bay.
function textileShop(api,wall,u){
  const kind=m=>m===440?826:m===31?182:m===265?179:m
  const at={...api,
    vert:(p,n,m,a,b,L)=>api.vert(p,n,kind(m),a,b,m===265?tint(L,.683):L),
    tube:(p,q,r,m,...args)=>api.tube(p,q,r,kind(m),...args)
  }
  const [x,y]=wall.at(u,0,0),[nx,ny]=wall.rot([0,1,0])
  return fitting(at,x,y,nx,ny)
}

// At a return the lining glows rather than going black. Backlight is
// weighted into the baked sample, including the switched lamp fractions.
function transmit(api,o,p,n,f){
  if(!(f>.003))return
  const at=o.pos(p),a=api.light(...at,o.vec(n))
  const b=api.light(...at,o.vec([-.11*n[0],-.982,.093-.062*n[2]]))
  const c=a.map((x,i)=>x+f*b[i])
  if(a.banks&&b.banks){
    const t=f*b[1]/max(.001,c[1])
    c.banks=a.banks.map((v,i)=>v+(b.banks[i]-v)*t)
  }
  return c
}

function hang(o,api,n,m,sample,colour){
  const grid=[],step=n+1
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)grid.push(sample(i/n,j))
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const k=j*step+i,[p,g,u,v,f]=grid[k]
    const du=sub(grid[i===n?k:k+1][0],grid[i===0?k:k-1][0])
    const dv=sub(grid[j===m?k:k+step][0],grid[j===0?k:k-step][0])
    const N=normal(du,dv)
    const vtx=o.put(p,N,colour,826,u,v,g,transmit(api,o,p,N,f))
    if(i&&j)o.quad(vtx-step-1,vtx-step,vtx-1,vtx)
  }
}

// A stepped timber board carries the return of each scallop. The free
// bottom edge takes a heavier braid. It sags further away from the pole.
function valance(o,api,bay,wing,cloth,n){
  const {style,phase,edge}=wing
  const top=bay.head+.098,w=2*edge+.131
  o.box(0,.239,top-.037,w+.041,.477,.047,dark,179)
  o.box(0,.467,top-.028,w+.073,.049,.036,old,182)
  o.box(0,.494,top-.009,w+.084,.012,.014,brass,182)
  const rows=[0,.146,.543,.842,.933,.969,1]
  function cut(u,j){
    const s=rows[j]
    const lobe=abs(sin(pi*u*n))
    const fold=tau*((6*n+.413)*u+.028*sin(phase+u*7.42)+.029*cos(4.79*s+11.44*u))
    const a=cos(fold),z=top-.04
    const drop=.289+.081*sin(pi*u)+.219*lobe**.677+.011*cos(2.238*fold+phase)
    const depth=.449+.048*s+.017*lobe+.029*a
    return [[w*(u-.5),depth,z-s*drop],(.768+.268*a)*(.813+.263*s),
      6+2*style+u,s,.077*s]
  }
  const spans=n*24,lowest=rows.length-1
  hang(o,api,spans,lowest,cut,cloth)
  for(const s of [-1,1]){
    const [x,y,z]=cut(s<0?0:1,rows.length-1)[0]
    o.plane([x,.024,z],[0,y-.024,0],[0,0,top-.044-z],[s,0,0],cloth,179,.673)
    o.bar([x,y,z],[x,.026,z],.005,old,182,6)
  }
  // Hang the fringe from the actual mesh edge. The analytic cut
  // can fall clear of that chord near the dip of a short scallop.
  const teeth=spans*2
  for(let i=0;i<teeth;i++){
    const t=(i+.5)/teeth*spans,a=Math.floor(t),b=t-a
    const [x,y,z]=mix(cut(a/spans,lowest)[0],cut((a+1)/spans,lowest)[0],b)
    const drop=.028+.008*cos(phase+i*1.717),width=.214*w/teeth
    const c=tint(wing.jute,.682+.437*sin(phase+i*3.47)**2)
    const k=o.put([x-width,y+.002,z+.003],[-.27,.99,0],c,179)
    o.put([x+width,y+.002,z+.003],[.32,.964,0],c,179)
    o.put([x-.61*width,y+.001,z-drop],[-.26,.91,-.14],c,179)
    o.put([x+.69*width,y+.001,z-drop],[.23,.99,-.069],c,179)
    o.quad(k,k+1,k+2,k+3)
  }
}

function drapery(api,wall,u,w,z,h,ctx,first){
  const o=textileShop(api,wall,u)
  const pitch=ctx.L/ctx.bays
  const width=min(pitch-.602,w+.138),edge=width*.5+.171
  const head=z+h+.126
  const bay={head,width,sill:z}
  const ornament=ctx.ornament
  const score=.61*ornament+.39*ctx.drape
  const style=score>.616?2:score>.326?1:0
  const cloth=tint(cloths[ctx.palette][style],1.272-.363*ctx.age)
  const dressing={sill:ctx.court,pattern:ctx.recess,note:ctx.clerks,china:ctx.mantel,
    cloth:[.161,.635,.929][style]}
  const profile={family:ctx.key^Math.round((u+8)*4723)^(first?0:0xc881),
    ornament:style===2?max(.433,ornament):ornament,disorder:ctx.disorder}
  const valanced=style===2||score>.442&&ctx.pediment!==0
  const rod=min(pitch*.491,edge+.091)
  for(const s of [-1,1]){
    const x=(rod-.093)*s
    o.box(x,.031,head-.054,.069,.056,.139,old,182)
    o.bar([x,.047,head+.034],[x,.294,head+.051],.0125,brass,182,8)
    o.bar([x,.041,head-.037],[x,.241,head+.036],.0078,old,182,6)
    if(!valanced){
      o.bar([s*(rod-.014),.282,head+.053],[s*rod,.282,head+.053],.034,brass,182,9)
      o.disc(s*(rod-.009),.314,head+.053,.009,old,182,8)
    }
  }
  o.bar([-rod,.282,head+.053],[rod,.282,head+.053],.017,old,182,10)
  const rows=[0,.012,.028,.058,.103,.176,.282,.383,.457,.486,.5,.518,.554,
    .625,.731,.848,.938,.975,1]
  for(const s of [-1,1]){
    const wing=wingCut(profile,dressing,bay,s)
    const base=wing.drape
    // Keep the gathered hem on the room side of the radiator, and
    // let the outer pleat die against the moulding round the panel.
    wing.rows=rows
    wing.drape=(a,t)=>{
      const sample=base(a,t),p=sample[0]
      if(p[2]<.67)p[1]=max(p[1],.228-.055*max(0,abs(p[0])-.698))
      p[0]=max(-pitch*.483,min(pitch*.483,p[0]))
      if(valanced&&t<.151)sample[1]*=.635+.365*t/.151
      return sample
    }
    const n=wing.loops*(ctx.bays>3?5:6)
    hang(o,api,n,rows.length-1,(a,j)=>wing.drape(a,rows[j]),cloth)
    dressWing(o,bay,wing,cloth)
    if(s>0&&valanced)valance(o,api,bay,wing,cloth,w>2.110?5:3)
  }
}

// The handle pivots off a vertical rod held by four wall straps. A
// shorter upright hook near the spindle captures it in the closed pose.
function espagnolette(o,u,z,h,ctx){
  const d=-.042,H=z+.829,s=ctx.pediment===1?-1:1
  o.bar([u,d,z+.061],[u,d,z+h-.072],.008,old,182,8)
  for(const a of [z+.103,H-.108,H+.113,z+h-.125]){
    o.box(u,d-.019,a,.069,.021,.033,old,182)
    o.box(u,d,a,.035,.024,.021,brass,182)
    for(const k of [-1,1])o.panel(u+.026*k,d-.006,a-.003,.006,.006,dark,820)
  }
  o.turn(u,d,H,[[-.097,.011],[-.086,.019],[-.068,.016],[-.046,.021],
    [-.038,.017],[-.027,.023],[.029,.023],[.037,.018],[.044,.021],[.068,.016],
    [.084,.018],[.096,.011]],old,182,9,4,.083)
  o.bar([u,d+.004,H],[u,d+.048,H],.02,brass,182,10)
  const shape=[[.005,.014],[.027,.011],[.061,.012],[.107,.023],[.128,.014],[.143,.007]]
  for(let i=0;i<shape.length;i++){
    const [x,w]=shape[i]
    for(let j=0;j<4;j++){
      const f=pi*(j/3-.5),y=cos(f),v=sin(f)
      const k=o.put([u+s*x,d+.044+.012*y,H+.131*x+v*w],
        [-.057*s,y,v],j===1||j===2?old:brass,182)
      if(i&&j)o.quad(k-5,k-4,k-1,k)
    }
  }
  const X=u+s*.154
  o.bar([X,d+.03,H+.019],[X,d+.069,H+.019],.023,brass,182,11)
  // A reeded, closed moulding covers the end of the handle.
  for(let k=0;k<=20;k++){
    const t=tau*k/20,v=cos(t),b=sin(t),flute=cos(10*t)
    const rings=[[.023,.069],[.018,.073],[.013,.071],[.006,.077],[0,.079]]
    for(let i=0;i<rings.length;i++){
      const [r,a]=rings[i]
      const key=o.put([X+v*r,d+a+.0013*flute,H+.019+b*r],
        [.26*v,.84+.11*flute,.26*b],i===2?old:brass,182,.881+.113*flute)
      if(i&&k)o.quad(key-6,key-5,key-1,key)
    }
  }
  o.bar([u+.041*s,d-.021,H-.014],[u+.041*s,d+.062,H-.014],.006,old,182,6)
  o.turn(u+.041*s,d+.062,H,[[-.018,.006],[.029,.005],[.041,.009],[.053,.004]],brass,182,7)
}

function glazing(o,u,w,z,h,ctx,lime,trim,casing){
  const slate=tint(trim,.648),span=w*.5,post=span-.042
  // Return the jamb into the wall. The glass sits 163 mm behind
  // the wainscot, with an independent reflected edge on every rail.
  const box=[[-.163,0],[-.158,.032],[-.134,.038],[-.127,.059],
    [-.076,.059],[-.068,.066],[-.059,.064],[-.052,.043]]
  for(const s of [-1,1]){
    o.plane([u+s*span,0,z],[0,-.17,0],[0,0,h],[-s,0,0],slate,179,.441)
    o.plane([u-span,0,z+(s>0?h:0)],[w,0,0],[0,-.17,0],[0,0,-s],lime,179,.4)
    for(let i=0;i<box.length;i++){
      const [d,b]=box[i],[D,B]=box[max(0,i-1)],dy=d-D,dx=b-B
      const N=norm([-s*dy,dx,.027])
      const X=u+s*(span-b)
      for(let j=0;j<=4;j++){
        const k=o.put([X,d,z+h*j/4],N,trim,179,.711+.06*i)
        if(i&&j)o.quad(k-6,k-5,k-1,k)
      }
    }
    o.box(u+.028*s,-.104,z+h*.5,.054,.096,h,trim,179,.471,false)
    const center=u+s*span*.5
    o.panel(u+s*.058,-.064,z+.037,.006,h-.079,lime,179,.464,1.173)
    for(const t of [z+.041,z+h-.038,z+h*.745]){
      o.box(center,-.109,t,span-.108,.088,.079,trim,179,.539,false)
      o.panel(center,-.062,t+.018,span-.132,.009,lime,179,.48)
      o.panel(center,-.067,t-.038,span-.132,.008,slate,179,.49)
    }
    for(const t of [z+h*.264,z+h*.498]){
      o.box(center,-.128,t,span-.104,.055,.028,trim,179,.446,false)
      o.panel(center,-.097,t+.007,span-.135,.006,tint(lime,1.13),179,.464)
    }
    if(ctx.shape>.287)o.box(center,-.113,z+h*.5,.026,.057,h-.12,lime,179,.471,false)
    // Paired mortise hinges on the outside stile.
    for(const t of [z+.214,z+h*.723,z+h-.209]){
      o.bar([u+s*post,-.044,t-.048],[u+s*post,-.044,t+.048],.009,old,182,7)
      o.box(u+s*post,-.046,t+.002,.033,.011,.036,trim,179)
    }
  }
  o.frame(u,.008,z-.093,w+.229,h+.21,casing,trim)
  o.panel(u,-.163,z,w,h,ctx.day?[.868,1.125,1.529]:[.202,.311,.526],181,.51)
  o.box(u,.006,z-.051,w+.292,.354,.058,tint(lime,1.172),179,.384,false)
  o.box(u,.131,z-.091,w+.25,.093,.027,trim,179,.461,false)
  o.box(u,.168,z-.027,w+.316,.04,.019,tint(lime,1.214),179,.461,false)
  espagnolette(o,u,z,h,ctx)
}

// A complete cast section is hollow in the middle. Join its two
// uprights over the manifold and continue the outside ones into feet.
const section=[
  [.171,.173, .94,-.32], [.175,.275,1,0], [.175,.431,1,0],
  [.166,.493,.862,.531], [.154,.516,.59,.809], [.128,.527,0,1],
  [.108,.516,-.672,.741], [.088,.493,-.86,.533], [.081,.438,-1,0],
  [.081,.188,-1,0], [.088,.132,-.746,-.666], [.125,.123,0,-1],
  [.158,.132,.737,-.676], [.171,.173,.94,-.32]
]
function radiator(o,u,w,ctx,trim){
  const count=12+Math.floor(ctx.complexity*4),base=min(.586,w*.327)
  const step=2*base/(count-1),radius=min(.021,step*.283)
  const darkIron=ctx.mantel<.298
  const paint=darkIron?mix(iron,trim,.243):mix(iron,trim,.882)
  const glow=tint(paint,1.174)
  for(const z of [.143,.493])o.bar([u-base-.021,.126,z],[u+base+.021,.126,z],
    .033,paint,827,9)
  for(let i=0;i<count;i++){
    const x=u+step*(i-(count-1)*.5)
    const foot=i===0||i===count-1
    // Both ends of the loop have identical position, normal, lighting
    // and enamel height. Also share the circumferential seam. The shader
    // follows the cast height, with no printed image around the section.
    let first
    const n=6
    for(let k=0;k<section.length-1;k++){
      const [d,z,dx,dz]=section[k]
      const cap=k===5?.031:.022
      const mass=k===3||k===4||k===6||k===7?1.115:1
      const gain=.452+.528*max(0,dx)+.449*max(0,dz)
      for(let j=0;j<n;j++){
        const t=tau*j/n,xr=sin(t),yr=cos(t)
        const r=radius*xr*mass,v=cap*yr
        const normal=[xr,dx*yr,dz*yr]
        const key=o.put([x+r,d+dx*v,z+dz*v],normal,glow,827,gain*(.841+.207*yr),0,z)
        if(!k&&!j)first=key
      }
    }
    for(let k=0;k<section.length-1;k++){
      const a=first+n*k,b=k+2===section.length?first:a+n
      for(let j=0;j<n;j++){
        const next=(j+1)%n
        o.quad(a+j,a+next,b+j,b+next)
      }
    }
    if(!foot)continue
    for(const s of [-1,1]){
      const d=.124+.041*s
      o.bar([x,d,.012],[x,d,.159],.016,paint,827,8)
      o.box(x,d,.012,.046,.054,.024,paint,827)
    }
    o.shade(x,.126,.0004,.093,.162,.814)
  }
  for(const sign of [-1,1]){
    const x=u+sign*base,X=x+sign*.077,z=sign<0?.493:.146
    const p=(s,d=.126)=>[x+sign*s,d,z]
    o.bar(p(0),p(.079),.014,old,182,8)
    for(const offset of [.031,.087])o.bar(p(offset-.01),p(offset+.005),.025,brass,182,6)
    o.bar([X,.126,.022],[X,.126,z+.027],.0145,paint,827,8)
    o.turn(X,.126,0,[[0,.034],[.008,.032],[.019,.025],[.031,.02]],dark,182,8)
    o.turn(X,.126,z,[[-.024,.018],[-.016,.031],[.008,.032],[.016,.021],[.042,.016]],old,182,8)
    if(sign<0){
      const shape=[[.017,.026],[.038,.031],[.056,.032],[.063,.026],[.064,.003]]
      o.turn(X,.126,z,shape,ivory,827,14,5,.069)
    }
    o.shade(X,.126,.0004,.083,.086,.576)
  }
}

export function salonWindow(api,wall,recess,u,w,ctx,first,paints,casing){
  const [lime,trim]=paints[ctx.palette]
  const z=.651,h=2.632+.401*(ctx.height-4.12)
  wall.panel(u,0,0,w,.651,tint(lime,.724),180,.264)
  wall.panel(u,0,z+h,w,ctx.height-h-z,lime,180,.306)
  wall.frame(u,.002,.091,w-.162,.452,bead,trim)
  wall.box(u,.028,.021,w,.056,.042,trim,179,.433,false)
  glazing(recess,u,w,z,h,ctx,lime,trim,casing)
  radiator(wall,u,w,ctx,trim)
  drapery(api,wall,u,w,z,h,ctx,first)
}
