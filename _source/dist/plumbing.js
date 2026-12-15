import {domesticSeed,fitting} from './domestic.js'

const ivory=[.753,.697,.546],porcelain=[.816,.81,.738],steel=[.794,.853,.916]
const ink=[.026,.028,.027],red=[.417,.043,.018],pale=[.389,.563,.611]
const pi=Math.PI
const tint=(rgb,a)=>rgb.map(k=>k*a)

export const plumbingShader=`
  }else if(kind==274||kind==279){
    // Woven terry and translucent printed shower vinyl. The fold normals
    // and hemlines come from the drape, away from any world-space grid.
    bool terry=kind==279;
    vec2 p=uv;
    float style=floor(p.x*.5);
    p.x-=2.*style;
    vec3 loops=tex(carpet,plane*2.661);
    vec3 nap=tex(patina,plane*vec2(4.274,.93));
    float seam=edge(min(p,1.-p));
    float welt=line(seam-.023,.004)+.71*line(seam-.031,.003);
    float base=.704+.336*loops.g+.207*nap.b-.146*muck;
    float hem=.951-.307*welt-.22*exp(-51.*seam);
    if(terry){
      float rows=abs(fract(p.y*6.37)-.5);
      base+=.076*line(rows-.3,.026);
      c=vec3(hem*base)*(.684+.647*loops.g);
      c+=vec3(.243,.196,.137)*line(p.y-.151,.023);
      c+=vec3(.329,.296,.203)*line(p.y-.086,.007);
      c+=vec3(.33,.31,.267)*line(p.y-.117,.008);
      c+=.129*pow(1.-facing,3.);
    }else{
      vec2 paper=p*vec2(9.,11.);
      vec2 leaf=fract(paper)-.5;
      float petals=length(leaf)*1.13+.14*sin(atan(leaf.y,leaf.x+.001)*4.+.55);
      float drawn=line(petals-.344,.023);
      // Loose outlines borrowed from block printed mid-nineties curtains.
      vec2 book=p*vec2(4.,4.);
      book.x+=.39*floor(book.y)+.034*sin(p.y*18.);
      vec2 q=fract(book)-.5;
      q.y+=q.x*.159*sin(floor(book.y)*2.3)+.008*sin(q.x*51.);
      vec2 petal=vec2(q.x,q.y-.131);
      float a=atan(petal.y,petal.x+.0002);
      float circle=length(petal);
      float pet=line(circle-.143-.041*cos(a*5.+.017),.009)+line(circle-.046,.007);
      float stalk=step(q.y,.0)*step(-.381,q.y)*line(q.x-.052*sin(q.y*13.),.01);
      float frond=line(length(vec2((abs(q.x)-.104)*.7,(q.y+.242)*1.7))-.092,.008);
      float stripe=pet+stalk+frond;
      float border=line(p.y-.073,.023)+line(p.y-.136,.007)+line(p.y-.938,.026);
      float pattern=style<.5?border:style<1.5?stripe:drawn+.65*border;
      float fade=1.-smoothstep(.049,.637,length(fwidth(paper)));
      c=vec3(hem*base)*(1.-.592*pattern*fade);
      c=max(c,.193);
      c*=1.-.279*muck*(1.-smoothstep(.024,.403,p.y));
      vec3 R=reflect(-v,normalize(n+.063*(nap.gbr-.51)));
      highlight(R,.143+.086*nap.r,.063);
    }
  }else if(kind==275||kind==276){
    // Each drop falls 257 mm to the still surface below. Release and
    // impact use the route's audio clock and its exact seeded cue spacing.
    float gap=.32+.054*float((int(gameBall.x+.5)>>3)&7);
    float elapsed=gameBall.y>.5?-1.:encounter;
    float r=length(uv);
    float ripples=0.,head=0.,bead=2.;
    for(int i=0;i<4;i++){
      float t=elapsed-(i>=2?2.3:0.)-(i%2==1?gap:0.);
      if(t>=0.&&t<=.212){
        float z=.675-.19376*t-4.905*t*t;
        bead=min(bead,abs(P.z-z));
      }
      t-=.21;
      if(t>=0.&&t<1.74){
        float a=r-.492*t;
        float gain=(i>=2?.58:1.)*exp(-2.39*t-158.*a*a);
        ripples+=gain*sin(a*243.);
        head+=gain*exp(-128.*abs(a));
      }
    }
    if(kind==275){
      if(bead>.0145-.006*(1.-facing))discard;
      float rimLight=pow(1.-facing,2.);
      c=mix(vec3(.267,.472,.597),vec3(.91,.982,1.),rimLight);
      spec=vec3(.18,.208,.217)*pow(abs(n.y),11.);
      highlight(reflect(-v,n),.047,.493);
    }else{
      // The short growl in the trap sends a second disturbance across
      // the bath. The ring dissipates before the last two drops arrive.
      vec3 slick=tex(patina,plane*.852);
      vec2 trap=uv+vec2(.0,.109)+.006*(slick.gb-.512);
      float drain=length(trap);
      float air=(smoothstep(1.34,1.66,elapsed)-smoothstep(1.89,2.52,elapsed))*exp(-7.71*drain);
      float pulse=.743*sin(116.*drain-elapsed*38.+trap.y*9.);
      pulse+=.276*sin(drain*191.-elapsed*61.+trap.x*4.);
      vec2 slope=.121*ripples*uv/max(.004,r)+.108*pulse*air*trap/max(.008,drain)+.017*(slick.gb-.512);
      vec3 R=reflect(-v,normalize(n+vec3(slope,0.)));
      c=vec3(.944,.891,.763)*(.783+.263*slick.b+.187*ripples+.106*pulse*air);
      float plug=1.-smoothstep(.032,.05,drain-.021*slope.y);
      c*=1.-.451*exp(-19.*drain)-.347*plug-.104*muck;
      c+=vec3(.187,.204,.221)*line(drain-.041,.005);
      spec=vec3(.047,.063,.071)*pow(1.-facing,2.);
      spec+=vec3(.231,.256,.264)*(1.14*head+.439*air*pow(abs(pulse),9.));
      highlight(R,.044+.067*air,.419);
    }
`

// A rolled rim is continuous around the four curves and down to the
// sitting well. Stations run inwards from the skirt to the enamel floor.
export function enamelBath(o,u,d,w,col){
  const sections=[
    [0,.383,.082,.084,.631],[0,.406,.078,.426,.846],[0,.423,.059,.536,1.05],
    [.006,.425,.061,.564,1.09],[.023,.419,.068,.584,1.181],[.037,.402,.074,.589,1.11],
    [.078,.336,.085,.589,1.03],[.091,.323,.109,.578,.911],[.116,.309,.115,.538,.841],
    [.136,.293,.156,.438,.741],[.163,.262,.179,.337,.72],[.196,.237,.193,.283,.693],
    [.264,.193,.164,.243,.719],[.296,.167,.136,.234,.813],[w*.5-.014,.014,.014,.234,.793]
  ]
  const N=6,stride=4*(N+1)+1
  for(let j=0;j<sections.length;j++){
    const [inset,B,r,z,f]=sections[j]
    const [pre,,,low]=sections[Math.max(0,j-1)],[next,,,high]=sections[Math.min(j+1,sections.length-1)]
    const p=Math.atan2(next-pre,high-low),nx=Math.cos(p),nz=Math.sin(p)
    for(let i=0;i<stride;i++){
      const side=Math.floor(i/(N+1))%4,a=(side+(i%(N+1))/N)*pi*.5
      const cs=Math.cos(a),sn=Math.sin(a)
      const x=u+(w*.5-inset-r)*(side===0||side===3?1:-1)+r*cs
      const y=d+(B-r)*(side<2?1:-1)+r*sn
      const k=o.put([x,y,z],[cs*nx,sn*nx,nz],col,273,i/(stride-1),j/sections.length,f)
      if(i&&j)o.quad(k-stride-1,k-stride,k-1,k)
    }
  }
  o.shelf(u,d,.234,.031,.031,col,273)
}

// Chrome bezel and a slotted waste under the film of water.
function water(o,api,u,d,w,tap,live){
  o.turn(tap,.358,.235,[[.048,.0],[.045,.007],[.041,.008],[.038,.004],[0,.004]],steel,43,20)
  for(const a of [-1,0,1])o.shelf(tap+.018*a,.358,.244,.004,a?.041:.054,ink,260)
  if(!live)return
  const ref=o.at(tap,.249,.418)
  // Wave UV is in metres from the actual impact. The glassy plane
  // extends into the curved walls, safely behind their enamel surface.
  const n=Math.ceil(w/.167),m=5
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const x=u+(i/n-.5)*(w-.207),y=d+(j/m-.5)*.636
    const p=o.at(x,y,.418),N=[0,0,1]
    const k=api.vert(p,N,276,p[0]-ref[0],p[1]-ref[1],o.light(p,N,pale,276,.81))
    if(i&&j)api.quad(k-n-2,k-n-1,k-1,k)
  }
  o.bar([tap,.249,.675],[tap,.249,.418],.008,porcelain,275,9)
}


// Lathe on a tilted horizontal axis, used by the screw collars, valves
// and fluted spray rose as well as the four lamp holders by the basin.
export function nozzle(o,u,d,z,shape,c=steel,m=43,N=16,tilt=0){
  const co=Math.cos(tilt),si=Math.sin(tilt)
  for(let j=0;j<shape.length;j++){
    const [r,t,f=1]=shape[j],[a,b]=shape[Math.max(0,j-1)],[A,B]=shape[Math.min(j+1,shape.length-1)]
    const len=Math.hypot(B-b,A-a)||1,nx=(B-b)/len,ny=(a-A)/len
    for(let i=0;i<=N;i++){
      const cs=Math.cos(i*2*pi/N),sn=Math.sin(i*2*pi/N)
      const n=[cs*nx,co*ny-si*sn*nx,co*sn*nx+si*ny]
      const k=o.put([u+cs*r,d+co*t-si*sn*r,z+si*t+co*sn*r],n,m===21?tint(c,.353+.715*Math.max(0,n[1])):c,m,i/N,j/(shape.length-1),f)
      if(i&&j)o.quad(k-N-2,k-N-1,k-1,k)
    }
  }
}

export function tapSet(o,tap){
  // Chrome wall mixer and a screw-down stop on each side.
  nozzle(o,tap,.029,.743,[[.064,0,.53],[.063,.009],[.057,.012],[.051,.019],
    [.039,.021],[.036,.051],[.04,.061],[.037,.156],[.042,.174],[.043,.198],
    [.041,.221],[.033,.237],[.019,.249],[0,.253]])
  o.turn(tap,.249,.675,[[0,0],[.028,0],[.031,.003],[.031,.012],
    [.028,.014],[.028,.018],[.032,.019],[.035,.035],[.033,.071],[.014,.078]],steel,43)
  o.turn(tap,.249,.674,[[.015,.001],[.016,0],[0,0]],ink,260)
  o.turn(tap,.181,.761,[[.009,0],[.01,.036],[.022,.038],[.021,.052],[0,.053]],steel,43)
  for(const s of [-1,1]){
    const x=tap+s*.155,y=.145,h=.743
    nozzle(o,x,.029,h,[[.068,0,.43],[.064,.006],[.058,.01],[.057,.019],[.048,.025],
      [.044,.025],[.043,.032],[.034,.047],[.03,.083],[.023,.095],[.024,.119]])
    for(const angle of [pi*.051,pi*.551]){
      const cs=Math.cos(angle),sn=Math.sin(angle)
      o.bar([x-cs*.064,y,h-sn*.064],[x+cs*.064,y,h+sn*.064],.011,steel,43)
      for(const f of [-1,1]){
        const j=f*cs*.056,k=f*sn*.056
        o.bar([x+j*.84,y,h+k*.84],[x+j*1.197,y,h+k*1.197],.014,steel,43,9)
        o.disc(x+j*1.09,y+.007,h+k*1.09,.009,steel,43,7)
      }
    }
    nozzle(o,x,y-.027,h,[[.027,0],[.03,.014],[.031,.039],[.027,.049],[.026,.052],[0,.052]])
    o.disc(x,y+.053,h,.023,porcelain,273)
    o.text(s<0?'H':'C',x,y+.054,h,.019,s<0?red:[.024,.121,.277],.029,{font:'serif'})
  }
  // An old hose-less shower. The perforations share the slope of the rose.
  nozzle(o,tap,.029,1.938,[[.055,0,.43],[.054,.009],[.048,.013],[.048,.02],
    [.029,.025],[.019,.037],[.018,.183],[.024,.193],[.024,.226],[0,.237]])
  const angle=-.943
  nozzle(o,tap,.227,1.941,[[.021,0],[.021,.034],[.031,.042],[.03,.058],
    [.051,.083],[.071,.096],[.077,.104],[.078,.119],[.069,.123],[0,.123]],steel,43,20,angle)
  const co=Math.cos(angle),si=Math.sin(angle)
  nozzle(o,tap,.227,1.941,[[.066,.124],[0,.124]],tint(steel,.36),40,20,angle)
  for(let i=0;i<16;i++){
    const r=i===15?0:i<10?.049:.027,a=i<10?i*pi*.2:i*pi*.4+.33
    const u=tap+r*Math.cos(a),d=.227-r*si*Math.sin(a),z=1.941+r*co*Math.sin(a)
    nozzle(o,u,d,z,[[.004,.124],[0,.127]],ink,260,5,angle)
  }
}

// A drained soap tray and screw-cap bottles. Labels follow the curved
// surface and the bases sit on the same datum as the enamel shelf.
export function bathBottle(o,u,d,z,h,c,n,kind=260){
  const r=.03+.013*(n%3===0?1:n%3===1?.37:.56)
  const top=h-.028,cap=r*(n%3===2?.77:.539)
  o.turn(u,d,z,[[.881*r,0,.51],[r,.008,.78],[r,top*.804],
    [.943*r,top*.912],[cap*.969,top],[cap*.88,top+.011]],c,kind,12,.784)
  const lid=n%3===0?ivory:ink
  o.turn(u,d,z+top,[[.912*cap,0,.572],[cap,.002],[cap,.023],[.944*cap,.027],[0,.028]],lid,260,12)
  for(let i=0;i<=7;i++){
    const angle=(i/7-.5)*1.99,x=Math.sin(angle),y=Math.cos(angle)
    for(let j=0;j<=1;j++){
      const k=o.put([u+x*(r+.001),d+y*(r+.001)*.784,z+top*(.212+.502*j)],[x,y,0],ivory,20,i/7,j)
      if(i&&j)o.quad(k-3,k-2,k-1,k)
    }
  }
  o.disc(u,d+.784*r+.0014,z+top*.562,.0074,tint(c,.37),20,8)
  o.panel(u,d+.784*r+.0015,z+top*.438,r*.61,.0027,tint(c,.39),20)
  for(let j=0;j<2;j++)o.panel(u,d+.784*r+.0016,z+top*(.297+.063*j),r*(.58+.125*j),.0014,ink,20)
  o.shade(u,d,z+.0017,r*2.88,r*2.33)
}

function tubCurtain(o,bay,L,l,blue){
  const {hand:s,fold,variant}=bay
  const post=s*(l-.026),bar=.812,Z=2.108
  // The rod sockets are mounted to a return and the tile wall.
  o.box(post,.798,.004,.046,.078,2.185,ivory,260)
  o.box(post,.422,2.132,.047,.836,.057,ivory,260)
  o.box(post,.798,.005,.056,.097,.097,tint(ivory,.76),260)
  o.bar([post,bar,Z],[s*L,bar,Z],.013,steel,43,12)
  for(const x of [post,s*L]){
    o.bar([x-.017,bar,Z],[x+.017,bar,Z],.029,steel,43,10)
  }
  const edge=Math.max(variant?.971:l+.011,L-(L-l)*fold)
  const span=L-edge-.029,waves=10,segments=8,bands=11
  // A cloth simulation would run once for each bathroom, including
  // distant bays. Instead, use a fixed number of pinned gores with
  // gravity slack across the top and damped folds below each pin.
  for(let j=0;j<=waves;j++){
    const x=s*(edge+span*j/waves),h=2.068
    // Closed plastic ring, elliptical about the rod, and its brass eyelet.
    for(let k=0;k<=10;k++)for(let q=0;q<=4;q++){
      const theta=k*pi*.2,v=q*pi*.5,r=.028+.004*Math.cos(v)
      const co=Math.cos(theta),si=Math.sin(theta)
      const key=o.put([x+.004*Math.sin(v),bar+co*r,h+si*(r+.033)],
        [Math.sin(v),co*Math.cos(v),si*Math.cos(v)],ivory,260,q/4,k/10)
      if(k&&q)o.quad(key-6,key-5,key-1,key)
    }
    o.disc(x,bar+.002,2.012,.013,steel,43,9)
    o.disc(x,bar+.003,2.012,.006,ink,260,8)
  }
  const base=bay.tint<.386?tint(blue,1.626):bay.tint<.735?ivory:porcelain
  const strength=Math.min(.062,.066-.013*span)
  for(let i=0;i<=waves*segments;i++)for(let j=0;j<=bands;j++){
    const k=i/(waves*segments),v=j/bands,free=1-v
    const a=pi*2*k*waves,drift=.76*free*Math.sin(k*6.376)+free*.33*Math.sin(5.5*v)
    const phase=a+drift,fold=Math.sin(phase),wave=Math.cos(phase)
    const wr=.66+.29*free+.09*Math.sin(phase*1.366)
    const d=bar+strength*wr*fold-free*.027
    const z=.575+1.462*v+.014*Math.sin(phase*1.7)*free-.007*(1-wave)*v
    const x=s*(edge+k*span+free*.017*Math.sin(k*4*pi+.39))
    const dx=-s*(strength*wr*wave*2*pi*waves)/span
    const nz=.043*Math.cos(a*2.56),len=Math.hypot(dx,1,nz)
    const tint=.784+.17*fold+.086*v+.038*Math.cos(phase*.915)
    const id=o.put([x,d,z],[dx/len,1/len,nz/len],base,274,k+2*bay.print,v,tint)
    if(i&&j)o.quad(id-bands-2,id-bands-1,id-1,id)
  }
}

export function bathPlumbing(api,room,bay,glaze){
  const {c,half}=room.custom,s=bay.hand,blue=glaze[bay.color]
  const o=fitting(api,c,bay.end)
  const l=.241,L=half-.037,u=s*(l+L)*.5,w=L-l,tap=s*.659
  const r=domesticSeed(bay.key^0x955ab4)
  const body=room.custom.paint<.411?ivory:porcelain
  enamelBath(o,u,.447,w,body)
  water(o,api,u,.447,w,tap,bay.variant)
  o.box(u,.442,.005,w-.078,.74,.196,tint(blue,.37),260)
  o.shade(u,.747,.008,w*1.379,.627)
  // The tub either sits in a tiled installation or has its original
  // pressed apron, ending just above a row of dark perimeter tiles.
  if(bay.air>.51){
    o.box(u,.842,.091,w-.071,.062,.447,tint(blue,.65),273)
    const steps=Math.round(w/.193)
    for(let j=0;j<2;j++)for(let i=0;i<steps;i++){
      const x=u+((i+.5)/steps-.5)*(w-.082)
      o.panel(x,.875,.097+j*.216,(w-.082)/steps,.216,body,271,.944+.05*r())
    }
    o.box(u,.865,.527,w-.062,.031,.023,body,273)
    o.box(u,.859,.088,w-.062,.036,.014,tint(body,.653),273)
  }else{
    for(const z of [.131,.174])o.box(u,.837,z,w-.114,.022,.021,body,273,.008)
    o.box(u,.834,.053,w-.101,.022,.041,tint(body,.48),273)
  }
  // An overflow plate on the short side, below the lip.
  const overflow=fitting(api,c+s*(l+.092),bay.end-.446,s,0)
  nozzle(overflow,0,0,.473,[[.048,.0],[.047,.042],[.045,.047],[.036,.051],[0,.053]])
  overflow.panel(0,.054,.451,.046,.006,ink,260)
  overflow.disc(0,.055,.478,.006,steel,43,8)
  o.box(u,.067,.577,w-.026,.072,.016,body,273)
  tapSet(o,tap)
  if(bay.shelf&&room.profile.clutter>.084)caddy(o,s*1.109,tint(blue,1.51),glaze[(bay.color+2)%4],bay,r)
  else if(bay.tint<.584){
    o.box(s*.979,.047,1.017,.214,.057,.168,ivory,273,.018)
    o.panel(s*.979,.076,1.039,.169,.116,tint(body,.594),273)
    o.box(s*.979,.113,1.021,.18,.091,.022,ivory,273,.009)
    o.box(s*.979,.111,1.043,.114,.057,.034,ivory,273,.016)
  }
  if(bay.grille<.412){
    // Porcelain pull toggle hangs clear of the curtain and its return.
    const x=s*(l+.155)
    o.turn(x,.236,2.638,[[0,0],[.027,.007],[.053,.018],[.053,.047]],body,273,12)
    o.bar([x,.236,2.646],[x,.236,1.447],.0018,tint(ivory,.51),20,6)
    o.turn(x,.236,1.381,[[0,0],[.014,.003],[.016,.009],[.008,.061],[0,.068]],body,273,12)
  }
  tubCurtain(o,bay,L,l,blue)
}


// Twin shelves bend back to the support wires. The lower tray is shallow
// enough to lift out a soap bar with one hand.
function caddy(o,u,blue,accent,bay,r){
  const zinc=tint(steel,1.128)
  const H=1.173,w=.179
  const wire=(a,b)=>o.bar(a,b,.0047,zinc,43,6)
  nozzle(o,u,.031,H+.423,[[.021,0],[.018,.027],[.026,.028],[.024,.039],[0,.039]],steel,43,10)
  let last
  for(let i=0;i<=10;i++){
    const a=pi*i/10,point=[u+Math.cos(a)*w,.057,H+.274+Math.sin(a)*.169]
    if(last)wire(last,point)
    last=point
  }
  for(const s of [-1,1])wire([u+s*w,.057,H+.279],[u+s*w,.057,H-.211])
  for(const z of [H,H-.188]){
    for(let j=0;j<5;j++)wire([u-w,.058+j*.033,z],[u+w,.058+j*.033,z])
    for(const s of [-1,1]){
      const x=u+s*w
      wire([x,.057,z],[x,.194,z])
      wire([x,.057,z+.066],[x,.194,z+.066])
      wire([x,.194,z],[x,.194,z+.065])
      wire([u+s*.116,.057,z],[u+s*.116,.194,z])
    }
    wire([u-w,.194,z+.064],[u+w,.194,z+.064])
  }
  o.box(u-.069,.119,H-.183,.119,.076,.034,ivory,273,.016)
  const brush=[.746,.427,.167]
  o.box(u+.072,.133,H-.183,.116,.077,.025,brush,260,.009)
  for(let i=0;i<5;i++)o.box(u+.069+.021*(i-2),.129,H-.16,.015,.069,.023,ivory,30)
  const colors=[[.744,.322,.111],ivory,[.667,.651,.358],accent,blue]
  for(let j=0;j<3;j++){
    const h=.163+.079*r(),col=colors[(j+bay.color)%colors.length]
    bathBottle(o,u+.113*(j-1),.115+.014*r(),H+.005,h,col,4+j)
  }
}
