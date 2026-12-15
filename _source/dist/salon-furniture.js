// Rosewood partner's desk altered for a municipal service. The visitor's
// seat has a low tub back, cane over a dark liner, a stitched leather pad
// and fluted feet with worn gilt collars.
const tau=2*Math.PI
const up=[0,0,1],front=[0,1,0],back=[0,-1,0]
const shade=(c,k)=>c.map(x=>x*k)
const brass=[.524,.314,.111],old=[.254,.127,.039],bronze=[.328,.197,.068]
const walnut=[.23,.099,.042],mahogany=[.117,.044,.023],dark=[.054,.025,.014]
const baize=[.035,.112,.081],ebony=[.013,.009,.006],ochre=[.517,.319,.126]
const unit=arr=>{const h=Math.hypot(...arr)||1;return arr.map(v=>v/h)}
function mesh(o,U,V,put){
  for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
    const k=put(i/U,j/V,i,j)
    if(i&&j)o.quad(k-U-2,k-U-1,k-1,k)
  }
}
// A double strand passes over and under the diagonal lacing. Fade the
// individual perforations before the pattern can beat against scanlines.
export const caningFS=`
  }else if(kind==183&&uv.x>7.){
    bool pad=uv.x>9.5;
    vec2 p=uv-vec2(pad?10.:8.,0.);
    vec2 scale=pad?vec2(1.815,.751):vec2(1.25,.44);
    vec3 caul=tex(patina,p*scale*vec2(2.38,4.91));
    vec3 pore=tex(carpet,p*scale*5.31);
    float margin=min(min(p.x,1.-p.x),min(p.y,1.-p.y));
    float seam=exp(-margin*(pad?73.:35.));
    float fold=pad?0.:sin(101.*p.x+7.*caul.b+.88*caul.g)*exp(-6.9*abs(p.y-.963));
    float flake=smoothstep(.587,.87,caul.r*.685+.48*finish.b)*upkeep.z;
    vec3 grain=caul.bgr-.5;
    vec3 bump=normalize(n+.063*grain+.019*(pore-.5)+vec3(.02*fold,-.019*fold,0.));
    vec3 r=reflect(-v,bump);
    c=vec3(.741+.373*caul.g+.209*pore.b+.22*flake+.19*seam-.071*fold-.21*muck);
    c+=vec3(.115,.053,.019)*flake;
    if(pad){
      // A sweep of pencil scratches and shallow dents at the front
      // where a cuff has rubbed through the last coat of dressing.
      float mark=tex(wear,p*vec2(3.43,1.56)).r;
      float cuff=exp(-abs(p.y-.913)*16.4)*exp(-abs(p.x-.411)*3.29);
      c*=.93+.18*mark+.075*cuff-.175*seam;
      highlight(r,.186+.064*caul.b,.041+.053*cuff);
    }else{
      // The tacked leather roll catches the high windows at the side.
      float edge=pow(1.-facing,2.);
      float windows=exp(-6.1*abs(r.z-.063))*(.21+.79*abs(r.x));
      spec=vec3(.019,.019,.021)*(windows+edge)*(.88+.24*pore.b);
      spec+=vec3(.009,.007,.004)*seam*(1.-flake);
      highlight(r,.163+.106*caul.b,.347+.13*edge);
    }
  }else if(kind==183&&uv.x>2.){
    vec2 weave=vec2(uv.x-4.,uv.y)*83.7;
    vec2 axis=abs(fract(weave)-.5);
    vec2 diagonal=abs(fract(vec2(weave.x-weave.y,weave.x+weave.y))-.5);
    float band=max(max(1.-smoothstep(.064,.12,abs(axis.x-.33)),1.-smoothstep(.06,.099,abs(axis.y-.32))),
      max(1.-smoothstep(.048,.107,diagonal.x),1.-smoothstep(.055,.108,diagonal.y)));
    float over=step(.49,fract(.5*(floor(weave.x)+floor(weave.y))));
    float wind=mix(axis.x,axis.y,over);
    float distanceFade=smoothstep(.22,.96,length(fwidth(weave)));
    float light=mix(.16+band*(.82+.24*wind),.778,distanceFade);
    c=vec3(light,.979*light,.93*light)*(.833+.334*finish.b-.23*muck);
    highlight(reflect(-v,n),.152,.167*light);
`
export function salonChair(o,c,near){
  const n=near?32:22
  const skin=c.palette===4?[.137,.041,.018]:c.palette===2?[.062,.084,.061]:[.056,.044,.036]
  const rail=c.ornament>.48?bronze:walnut
  const gilt=c.ornament>.48?brass:old
  for(const s of [-1,1])for(const f of [-1,1]){
    const x=s*.188,d=f*.163+.012
    if(near)o.turn(x,d,0,[[.007,.014],[.017,.017],[.038,.017],[.052,.014],[.233,.021],
      [.302,.025],[.314,.03],[.331,.031],[.355,.024],[.369,.028]],rail,821,12,6,.086)
    else o.turn(x,d,0,[[0,.014],[.051,.016],[.31,.026],[.369,.028]],rail,821,9)
    if(near)o.turn(x,d,0,[[0,.013],[.003,.015],[.023,.018],[.027,.017]],old,182,10)
    if(near)o.turn(x,d,0,[[.039,.016],[.045,.019],[.051,.016]],gilt,182,10)
    o.turn(x,d,0,[[.308,.028],[.315,.031],[.323,.032],[.328,.03]],gilt,182,10)
    o.shade(x,d,.004,.191,.197)
  }
  // An egg-shaped plan widens at the knees. Piping is swept on a
  // separate section so it catches the light along the upper edge.
  const pad=(z,r,col,m)=>{
    mesh(o,n,z.length-1,(u,v,i,j)=>{
      const a=u*tau,s=Math.sin(a),b=Math.cos(a),q=b*.5+.5
      const k=Math.max(0,j-1),l=Math.min(z.length-1,j+1)
      const normal=unit([s*(z[l]-z[k]),b*(z[l]-z[k]),r[k]-r[l]])
      const x=s*r[j]*(1+.032*q),d=b*r[j]*(.897+.093*q)+.012
      const top=Math.max(0,(z[j]-.46)/.02)
      const dent=top*.003*Math.sin(5.1*a+j*.61)*Math.min(1,r[j]*4)
      const gain=.817+.134*v+.068*b+.041*Math.cos(a*4.45)
      return o.put([x,d,z[j]+dent],normal,col,m===149?183:m,gain,m===149?8+u:u,v)
    })
  }
  pad([.351,.351,.357,.367,.391,.4,.405],[.001,.268,.284,.288,.286,.28,.266],rail,821)
  pad([.359,.363,.369],[.284,.291,.287],gilt,182)
  pad([.39,.394,.401],[.286,.29,.281],old,182)
  pad([.401,.41,.429,.452,.467,.472,.474,.487,.484,.478],
    [.24,.258,.262,.262,.259,.252,.24,.191,.102,.001],skin,149)
  pad([.453,.457,.462],[.262,.265,.261],shade(skin,1.67),149)
  // Barrel back. The two arm ends fall into turned wooden posts and
  // turn out slightly at the elbows. The lip sits proud of the leather.
  const shape=(u,t,r=0)=>{
    const a=4.27*(u-.5),s=Math.sin(a),b=-Math.cos(a),k=Math.abs(2*u-1)
    const drop=Math.pow(k,7)
    const h=.934-.089*k*k-.143*drop
    const radius=.286+r+.017*t*t
    const x=s*radius*(1-.025*drop)
    const d=b*radius*.899+.012-.026*t*t+.029*drop
    return [x,d,.384+(h-.384)*t]
  }
  const face=(depth,side,col,m)=>{
    mesh(o,n,5,(u,t)=>{
      const a=4.27*(u-.5),s=Math.sin(a),b=-Math.cos(a)
      const p=shape(u,t,depth-(m===149?.014*Math.sin(t*Math.PI):0))
      const normal=unit([side*s,.937*side*b,side<0?.089*t-.076*Math.cos(t*Math.PI):-.062*t])
      const gain=(.797+.219*t)*(.93+.057*b-.027*s)
      return o.put(p,normal,col,183,gain,m===183?4+u*1.274:8+u,m===183?p[2]:t)
    })
  }
  face(.007,1,ochre,183)
  face(-.027,-1,skin,149)
  const head=[[-.027,-.001],[-.021,.009],[-.009,.014],[.003,.011],[.011,.004],[.012,-.005]]
  mesh(o,n,head.length-1,(u,v,i,j)=>{
    const [r,h]=head[j],p=shape(u,1,r)
    const normal=unit([Math.sin(4.27*(u-.5))*(v-.5),-Math.cos(4.27*(u-.5))*(v-.5),.09+.35*Math.sin(v*Math.PI)])
    p[2]+=h
    return o.put(p,normal,skin,183,.879+.107*Math.sin(Math.PI*v),8+u,v)
  })
  // Folded leather piping, a brass tack strip and a lower wood rail.
  for(const [t0,t1,r,col,m] of [[.958,.996,.008,gilt,182],[.036,.1,.011,rail,821],[.102,.115,.008,gilt,182]]){
    mesh(o,n,2,(u,v)=>{
      const a=4.27*(u-.5)
      const n=unit([Math.sin(a),-Math.cos(a),v-.5])
      return o.put(shape(u,t0+(t1-t0)*v,r+.003*Math.sin(v*Math.PI)),n,col,m,.893+.16*v,u,v)
    })
  }
  for(const u of [0,1]){
    const p0=shape(u,0),p1=shape(u,1)
    o.bar(p0,p1,.022,rail,821,11)
    o.turn(p1[0],p1[1],p1[2]-.028,[[0,.02],[.013,.024],[.031,.02],[.037,.013],[.04,.002]],gilt,182,12)
    mesh(o,1,4,(_,t,i)=>o.put(shape(u,t,i?.009:-.026),unit([u?-.37:.37,.81,.19]),rail,821,.92,i,t))
  }
  if(near)for(let j=1;j<25;j++){
    const u=j/25,p=shape(u,.974,.009),q=shape(u,.974,.016)
    o.bar(p,q,.005,c.ornament>.56?gilt:old,182,5)
  }
  o.shade(0,0,.005,.895,.852)
}


// Drawer edge, cock bead and a small recessed field inside the inlay.
const fillet=[[0,-.013],[.003,.002,.776],[.007,.005,1.14],[.012,.003],[.016,.005],[.021,-.001,.81]]
const sunk=[[0,0],[.007,.01,.77],[.011,.012,1.156],[.016,.008,1.08],[.033,.013],[.042,.002,.61]]
function fob(o,x,d,z,side,near){
  if(!near){
    o.bar([x,d,z],[x,d+side*.015,z],.017,old,182,7)
    mesh(o,8,2,(u,v)=>{
      const h=tau*u,r=.017+v*.008
      const lift=.021-.006*(1-Math.cos(h))+.003*Math.sin(v*Math.PI)
      return o.put([x+Math.sin(h)*r,d+side*lift,z-.02+Math.cos(h)*r],[0,side,0],brass,182,.77+.28*v,u,v)
    })
    return
  }
  const ring=(r,k,col,m)=>{
    mesh(o,11,r.length-1,(u,v,i,j)=>{
      const a=u*tau,s=Math.sin(a),b=Math.cos(a)
      const l=Math.max(0,j-1),h=Math.min(j+1,r.length-1),t=k[l]-k[h]
      const normal=unit([s*t,side*(r[h]-r[l]),b*t])
      return o.put([x+s*r[j],d+side*k[j],z+b*r[j]],normal,col,m,.784+.183*b+.08*v,u,v)
    })
  }
  ring([.001,.009,.019,.024,.026],[.014,.016,.009,.011,.003],old,182)
  ring([.017,.02,.023],[.011,.012,.01],brass,182)
  o.bar([x,d+.007*side,z],[x,d+.025*side,z],.007,bronze,182,7)
  const loop=t=>[x+Math.sin(t)*.021,d+side*(.025-.006*(1-Math.cos(t))),z+.023*(Math.cos(t)-1)]
  for(let i=0;i<9;i++)o.bar(loop(tau*i/9),loop(tau*(i+1)/9),.0033,i<5?brass:bronze,182,5)
}
function topBand(o,w,b,z,d,col,m=182){
  for(const s of [-1,1]){
    o.plane([-w*.5,s*b*.5-d*.5,z],[w,0,0],[0,d,0],up,col,m,.381)
    o.plane([s*w*.5-d*.5,-b*.5+d*.5,z],[d,0,0],[0,b-d,0],up,col,m,.358)
  }
}
function pedestal(o,flank,x,c,near){
  const color=shade(walnut,.966-.19*c.wood)
  o.box(x,0,.378,.493,.812,.654,mahogany,821,.318)
  o.box(x,0,.056,.524,.851,.061,color,821,.286)
  o.box(x,0,.091,.507,.837,.025,mahogany,821)
  o.box(x,0,.078,.531,.855,.011,old,182)
  o.box(x,0,.032,.529,.859,.009,mahogany,821)
  for(const s of [-1,1])for(const f of [-1,1]){
    if(near)o.turn(x+s*.205,f*.365,0,[[0,.039],[.009,.041],[.014,.046],[.028,.051]],dark,821,9)
    else o.bar([x+s*.205,f*.365,0],[x+s*.205,f*.365,.029],.043,dark,821,7)
  }
  for(const f of [-1,1]){
    const d=f*.42,n=f===1?front:back
    for(const s of [-1,1]){
      const u=x+s*.228
      if(near&&f===1)o.turn(u,.399*f,.097,[[0,.021],[.022,.028],[.039,.021],[.538,.022],[.554,.027],[.58,.024]],color,821,12,6,.053)
      else o.turn(u,.399*f,.097,[[0,.026],[.038,.021],[.541,.022],[.58,.025]],color,821,8)
      if(near)for(const h of [.121,.636])o.turn(u,.399*f,h,[[0,.027],[.004,.028],[.012,.025]],bronze,182,10)
    }
    for(let j=0;j<3;j++){
      const z=.104+j*.191
      o.panel(x,d,z,.416,.184,shade(color,1.013+j*.044),821,.318,.966,n)
      o.frame(x,d,z,.416,.184,near?fillet:[fillet[0],fillet[2],fillet[5]],color,821,f)
      if(near||f===1)o.frame(x,d+f*.004,z+.013,.39,.158,[[0,0],[.003,.001]],old,182,f)
      o.panel(x,d-.003*f,z+.002,.428,.178,mahogany,821,.222,.88,n)
      fob(o,x,d,z+.103,f,near&&f===1)
      // Fine dark bands mark the shadow of each drawer, even if the
      // room is unlit. Only the top drawer has an independent lock.
      o.panel(x,d-.012*f,z+.186,.419,.006,ebony,20,.36,.83,n)
      if(j===2){
        o.bar([x,d,z+.145],[x,d+.006*f,z+.145],.011,bronze,182,9)
        o.panel(x,d+.0063*f,z+.138,.004,.011,ebony,20,.08,1,n)
      }
    }
  }
  // Mitre around the quartered side veneer and a narrow brass line.
  flank.panel(0,0,.114,.748,.546,color,821,.28)
  flank.frame(0,0,.114,.748,.546,sunk,walnut,821)
  flank.frame(0,.01,.132,.712,.51,[[0,0],[.006,.002]],old,182)
  o.shade(x,0,.006,.914,1.28)
}
export function archiveFurniture(api,p,c,o,shop){
  // The door route sees the desk only from across the room. Keep
  // silhouettes and repeated imagery but omit tiny interior mouldings.
  const near=!p.copy&&c.stops.some(q=>q.type==='folio')
  for(const s of [-1,1]){
    const x=s*.698
    pedestal(o,shop(api,p.x+x+s*.247,p.y,s,0),x,c,near)
  }
  o.box(0,0,.699,1.982,.891,.049,walnut,821,.33)
  o.box(0,0,.731,2.008,.913,.018,mahogany,821,.33)
  o.box(0,0,.741,2.019,.92,.008,bronze,182,.42)
  o.box(0,0,.755,2.033,.936,.022,shade(walnut,1.11),821,.328)
  o.box(0,0,.768,2.021,.928,.007,walnut,821,.32)
  for(const s of [-1,1]){
    o.mould(0,s*.457,.742,2.027,[[0,s*.002],[.004,s*.008],[.013,s*.013],[.021,s*.01],[.027,s*.005]],shade(walnut,1.22),821)
    o.bar([-.991,s*.45,.721],[.991,s*.45,.721],.0033,old,182)
  }
  o.box(0,.201,.492,.902,.045,.367,mahogany,821,.451)
  o.frame(0,.228,.338,.823,.317,sunk,walnut,821)
  o.frame(0,.238,.361,.777,.271,[[0,0],[.004,.002]],old,182)
  // Recessed writing leather and its two differently worn rules.
  const pad=c.palette===4?[.104,.031,.027]:baize
  o.box(0,0,.7742,1.815,.751,.0054,pad,149,2.1)
  mesh(o,9,4,(u,v)=>o.put([1.815*(u-.5),.751*(v-.5),.7775],up,pad,183,1,10+u,v))
  topBand(o,1.89,.815,.772,.0045,bronze)
  topBand(o,1.91,.833,.772,.0023,walnut,821)
  topBand(o,1.812,.748,.77788,.0046,old)
  topBand(o,1.763,.697,.7781,.0026,brass)
  topBand(o,1.747,.681,.7783,.0015,bronze)
  for(const s of [-1,1])for(const f of [-1,1]){
    const x=s*.873,d=f*.34
    o.turn(x,d,.778,[[0,.007],[.0005,.009],[.0005,.012],[0,.013]],bronze,182,10)
  }
  o.shade(0,.02,.004,2.86,1.49)
  salonChair(shop(api,p.x+.21,p.y+.961,.171,-.985),c,near)
}

