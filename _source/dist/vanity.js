import {domesticSeed,fitting} from './domestic.js'
import {bathBottle,nozzle} from './plumbing.js'

const ivory=[.745,.695,.545],enamel=[.83,.789,.693],oak=[.437,.211,.085]
const steel=[.794,.853,.916],ink=[.035,.034,.027],chrome=[.611,.676,.731]
const light=[1.49,1.158,.792],tea=[.411,.118,.043],sage=[.153,.304,.229]
const pi=Math.PI,tint=(a,f)=>a.map(k=>k*f)
const unit=a=>{const length=Math.hypot(...a)||1;return a.map(v=>v/length)}

// The elliptical well blends into a flat rectangular deck and the lip
// remains continuous where the bowl projects beyond the case underneath.
// Every ring follows the same section at the drain. Only the outer edge
// changes between the three fitting patterns.
function basin(o,stand){
  const center=.304,flat=.666,wide=.515,depth=.436
  const shape=[
    [0,.654,0,.446],[.151,.66,0,.471],[.306,.731,0,.713],
    [.346,.797,.0,.914],[.357,.829,.064,.982],[.358,.831,.962,.768],
    [.365,.837,.993,.969],[.365,.863,1,1.082],[.357,.871,.972,1.103],
    [.337,.872,.387,1],[.301,.872,0,1.021],[.289,.865,0,.869],
    [.276,.843,0,.793],[.251,.796,0,.638],[.194,.766,0,.614],
    [.111,.741,0,.669],[.043,.731,0,.744],[0,.729,0,.653]
  ]
  const N=32
  const rows=shape.map(([r,z,mix])=>Array.from({length:N},(_,i)=>{
    const a=pi*2*i/N,c=Math.cos(a),s=Math.sin(a)*flat
    const ratio=Math.min(wide/Math.max(.0001,Math.abs(c)),(s<0?center-.003:depth-center)/Math.max(.0001,Math.abs(s)))
    const R=r+mix*(stand?Math.max(0,ratio-.365):0)
    return [R*c,center+R*s,z]
  }))
  for(let j=0;j<rows.length;j++)for(let i=0;i<=N;i++){
    const [x,y,z]=rows[j][i%N]
    const [a,b]=rows[j][(i+N-1)%N],[A,B]=rows[j][(i+1)%N]
    const [u,d,h]=rows[Math.max(0,j-1)][i%N]
    const [U,D,H]=rows[Math.min(j+1,rows.length-1)][i%N]
    const n=j===0?[0,0,-1]:j===rows.length-1?[0,0,1]:
      unit([(B-b)*(H-h),-(A-a)*(H-h),(A-a)*(D-d)-(B-b)*(U-u)])
    const k=o.put([x,y,z],n,enamel,273,i/N,j/(rows.length-1),shape[j][3])
    if(i&&j)o.quad(k-N-2,k-N-1,k-1,k)
  }
  // A rear ledge, downstand, waste plug and overflow rim.
  if(!stand)o.box(0,.061,.771,.474,.128,.099,enamel,273,.024)
  o.box(0,.021,.84,stand?1.008:.466,.042,.062,enamel,273,.011)
  o.turn(0,center,.73,[[.033,0],[.034,.006],[.032,.008],[.024,.006],[.022,.004],[0,.004]],steel,43)
  o.turn(0,center,.734,[[.021,0],[.019,.003],[0,.003]],ink,260)
  o.turn(0,center,.738,[[.013,0],[0,.002]],chrome,43,9)
  nozzle(o,0,.116,.823,[[.016,0],[.017,.014],[.014,.016],[0,.017]],steel,43,12)
  o.disc(0,.135,.823,.011,ink,260,11)
}

// A tapered spout swept along the vertical plane of the basin.
function spout(o,shape){
  const N=12
  for(let j=0;j<shape.length;j++){
    const [d,z,r]=shape[j],[a,b]=shape[Math.max(0,j-1)],[A,B]=shape[Math.min(j+1,shape.length-1)]
    const [dd,dz]=unit([A-a,B-b])
    for(let i=0;i<=N;i++){
      const angle=pi*2*i/N,cs=Math.cos(angle),sn=Math.sin(angle)
      const n=[cs,-sn*dz,sn*dd]
      const k=o.put([r*n[0],d+r*n[1],z+r*n[2]],n,chrome,43,i/N,j/(shape.length-1))
      if(i&&j)o.quad(k-N-2,k-N-1,k-1,k)
    }
  }
}

function basinFaucet(o,pair){
  const d=.082
  o.turn(0,d,.87,[[.035,0,.5],[.039,.004],[.036,.01],[.031,.014],[.029,.026],[.032,.041]],steel,43)
  if(pair){
    const path=[[d,.906,.027],[d,.931,.022],[d,.939,.014],[d,1.027,.013]]
    for(let j=1;j<=10;j++){
      const a=j*pi/10
      path.push([d+.067*(1-Math.cos(a)),1.027+.058*Math.sin(a),.013])
    }
    path.push([d+.134,1.003,.014],[d+.134,.998,.016],[d+.134,.986,.015])
    spout(o,path)
    o.turn(0,d+.134,.986,[[0,0],[.014,0],[.015,.007]],steel,43,10)
    // Canted stems end in four lobes. The hot and cold indices sit in
    // the circular screw caps, off the axis of the water supply.
    for(const s of [-1,1]){
      const x=s*.087
      o.bar([0,d,.892],[x,d,.946],.016,steel,43,12)
      o.bar([x*.661,d,.928],[x*.824,d,.938],.021,steel,43,9)
      o.bar([x-s*.015,d,.974],[x+s*.017,d,.92],.007,steel,43)
      o.bar([x,d-.034,.947],[x,d+.034,.947],.008,steel,43)
      for(const sign of [-1,1])o.disc(x,d+sign*.035,.947,.009,steel,43,9)
      o.bar([x,d,.947],[s*.101,d,.956],.012,ivory,273,10)
    }
  }else{
    o.turn(0,d,.897,[[.031,0],[.028,.051],[.033,.061],[.028,.082],[.019,.086],[0,.086]],steel,43)
    spout(o,[[d,.92,.026],[.117,.931,.018],[.199,.953,.014],[.227,.953,.014],
      [.237,.95,.014],[.241,.941,.013],[.241,.927,.013]])
    o.turn(0,.241,.925,[[0,0],[.012,0],[.014,.007]],steel,43,10)
    o.box(.001,.12,.976,.036,.106,.011,steel,43,.005)
    o.disc(.002,d+.031,.969,.004,tea,260,9)
  }
}

// Recessed ash panels, the period white laminate or a floor pedestal.
function base(o,style,paint){
  o.shade(0,.28,.008,style?1.27:.723,style?.817:.774)
  if(!style){
    o.turn(0,.261,.005,[[.15,0,.53],[.152,.019,.862],[.139,.034,1.041],
      [.121,.063],[.096,.125],[.083,.371],[.097,.563],[.127,.661,.673],
      [.143,.698,.53]],enamel,273,20,.879)
    o.box(0,.053,.488,.128,.124,.236,enamel,273,.02)
    return
  }
  const rich=style===1,m=rich?263:260
  // The small gap under the fronts gives the two narrow rear feet a
  // readable shadow. The back is open behind the water traps.
  for(const s of [-1,1]){
    for(const t of [.064,.354])o.box(.452*s,t,.005,.044,.047,.208,paint,m)
    o.box(.476*s,.206,.177,.024,.401,.663,paint,m)
    o.box(.419*s,.245,.701,.116,.319,.139,paint,m)
  }
  o.box(0,.211,.151,.981,.418,.026,paint,m)
  o.box(0,.199,.177,.941,.388,.523,tint(paint,.44),m)
  // Stop the blind front at the arc of the bowl. A single wide
  // panel here would be visible inside the washbasin.
  for(const s of [-1,1])o.panel(.404*s,.394,.69,.145,.148,tint(paint,.554),m)
  for(const s of [-1,1]){
    const x=.237*s
    if(rich){
      const shape=[[0,-.013],[.006,.002,.652],[.013,.003,1.114],
        [.049,.003],[.055,-.002,.717],[.061,-.008,.611],[.069,-.01,.851]]
      o.frame(x,.419,.173,.466,.536,shape,paint,263)
      o.panel(x,.41,.242,.33,.4,tint(paint,.94),263)
      for(const h of [.239,.611])o.bar([.471*s,.421,h],[.471*s,.421,h+.046],.0032,steel,43,6)
      nozzle(o,.052*s,.42,.653,[[.016,0],[.008,.013],[.019,.024],[.018,.032],[0,.037]],ivory,273,10)
      o.disc(.052*s,.458,.653,.004,chrome,43,7)
    }else{
      o.box(x,.409,.173,.468,.033,.534,paint,260,.005)
      // Thin bent handles lift clear of the laminate.
      const k=.061*s
      o.bar([k,.421,.658],[k,.459,.658],.007,ivory,260)
      o.bar([k,.459,.658],[k+s*.049,.474,.628],.007,ivory,260)
      o.bar([k+s*.049,.474,.628],[k+s*.067,.452,.617],.007,ivory,260)
      o.bar([k+s*.067,.452,.617],[k+s*.039,.421,.635],.007,ivory,260)
    }
  }
}


// The narrow indicator under the cabinet latch drops back on its spring.
// Its timing is shared with the audible double click in the mirror stop.
export const vanityShader=`
  }else if(kind==277){
    vec2 p=uv-.5;
    float t=encounter-.43-.069*float(int(gameBall.x+.5)&7);
    float elapsed=gameBall.y>.5?max(t,0.):0.;
    float travel=.88*smoothstep(.0,.194,elapsed)-.33*smoothstep(.216,.38,elapsed);
    float bounce=.159*sin(41.*elapsed)*exp(-6.43*elapsed);
    float a=travel+bounce+.247;
    float s=sin(a),h=cos(a);
    vec2 key=mat2(h,s,-s,h)*p;
    float slot=max(abs(key.x)-.051,abs(key.y)-.281);
    float d=length(p);
    c=mix(vec3(.109,.13,.132),vec3(.766,.664,.441),smoothstep(.0,.036,slot));
    c*=1.-.461*line(d-.424,.026);
    c+=vec3(.289,.217,.187)*line(key.x-.068,.017)*(1.-smoothstep(.174,.3,abs(key.y)));
    vec3 n1=normalize(n+vec3(0.,p)*.415);
    highlight(reflect(-v,n1),.072+.135*finish.r,.437*smoothstep(.003,.051,slot));
`

function mirrorUnit(api,o,room,bay,paint,style){
  const {c,half}=room.custom,{start:a,end:b,hand:s,vanity:y,color,lightOn}=bay
  const raised=style===1,sides=bay.opal<.414
  const panel=raised?263:260
  o.box(0,.049,1.121,1.062,.109,.829,tint(paint,.904),panel)
  o.panel(0,.109,1.163,.993,.744,tint(steel,.257),43)
  // The pane remains continuous underneath its two movable leaves.
  const key=color+4*(bay.towels-1)+(lightOn?8:0)
  const dimensions=[2*(half-.032)-.119,b-a,key]
  const pane=(u,z)=>api.vert([c-s*(half-.151),y+u,z],[s,0,0],118,u,y-a,dimensions)
  api.quad(pane(-.485,1.176),pane(.485,1.176),pane(-.485,1.893),pane(.485,1.893))
  const cutter=[[0,-.013],[0,.008,.763],[.004,.012,1.236],[.014,.012],[.017,.006,.681],[.019,-.007,.52]]
  o.frame(0,.12,1.158,1.006,.753,cutter,steel,43)
  const section=[[0,-.012],[.006,.007,.589],[.012,.013,1.11],[.026,.013,.969],[.034,.006,.623],[.036,0,.487]]
  o.frame(0,.117,1.118,1.076,.836,section,paint,panel)
  o.box(0,.109,1.119,1.164,.227,.039,ivory,273,.008)
  o.box(0,.219,1.124,1.137,.014,.026,steel,43)
  const join=s*.096
  o.box(join,.122,1.167,.013,.015,.735,steel,43)
  for(const sign of [-1,1]){
    const x=join+.033*sign,z=1.237
    nozzle(o,x,.121,z,[[.019,0],[.016,.005],[.009,.013],[.017,.023],[.016,.038],[0,.042]],raised?oak:ivory,panel,10)
    o.disc(x,.164,z,.004,steel,43,9)
    for(const z of [1.223,1.793]){
      o.box(.494*sign,.126,z,.026,.018,.062,steel,43)
      for(const h of [.014,.048])o.disc(.494*sign,.137,z+h,.004,ink,260,8)
    }
  }
  nozzle(o,join,.131,1.37,[[.036,0],[.036,.007],[.031,.014],[.029,.015],[0,.016]],steel,43,16)
  o.disc(join,.148,1.37,.0293,steel,277,18)
  o.box(0,.071,1.944,1.134,.151,.032,paint,panel)
  // A pair of slim chrome-capped opal tubes beside the glass, or
  // separate globe sockets on the varnished lip above it.
  if(sides){
    for(const sign of [-1,1]){
      const x=.618*sign
      o.box(x,.042,1.548,.081,.093,.259,tint(paint,.739),panel)
      const glass=[[.048,.008,.481],[.05,.021,.681],[.05,.079,1],[.05,.231,1],[.05,.278,.699],[.047,.298,.448]]
      for(let j=0;j<glass.length;j++)for(let i=0;i<=16;i++){
        const [radius,z,gain]=glass[j],a=i*pi/8,cs=Math.cos(a),sn=Math.sin(a)
        const col=lightOn?tint(light,gain*(.312+.803*Math.max(0,sn))):ivory
        const k=o.put([x+radius*cs,.117+radius*sn,1.527+z],[cs,sn,0],col,lightOn?21:273,i/16,j/5)
        if(j&&i)o.quad(k-18,k-17,k-1,k)
      }
      for(const z of [1.527,1.813])
        o.turn(x,.117,z,[[0,0],[.049,0],[.052,.005],[.052,.013],[.047,.016],[0,.016]],steel,43,16)
    }
    if(raised){
      // A low segmental pine crest and small return under the shelf.
      for(let j=0;j<=16;j++){
        const x=(j/8-1)*.551,z=.079*(1-(x/.551)**2)
        for(const v of [0,1]){
          const k=o.put([x,.129,1.976+v*z],[0,1,0],paint,263,j/16,v)
          if(v&&j)o.quad(k-3,k-2,k-1,k)
        }
      }
      o.box(0,.053,1.091,1.114,.112,.031,paint,263)
    }
  }else{
    o.box(0,.054,1.939,1.133,.116,.139,paint,panel,.012)
    const n=bay.opal<.675?3:4
    for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*(.784/(n-1))
      nozzle(o,x,.104,2.01,[[.051,0],[.048,.019],[.038,.023],[.038,.047]],steel,43,12)
      nozzle(o,x,.146,2.01,[[.032,0],[.049,.011],[.063,.03],[.067,.061],[.061,.088],
        [.042,.108],[.018,.12],[0,.122]],lightOn?light:ivory,lightOn?21:273,16)
      nozzle(o,x,.174,2.01,[[.067,0],[.069,.004],[.069,.013],[.067,.014]],chrome,43,16)
    }
  }
}

function medicine(o,x,paint){
  // A pressed-steel first aid cupboard. The cross-shaped swages are
  // raised by two millimetres. Slotted hinges and lock fittings are metal.
  o.box(x,.053,1.324,.241,.109,.346,paint,260)
  o.box(x,.114,1.321,.249,.018,.355,enamel,260)
  const edge=[[0,0],[.015,.001],[.023,.008,1.191],[.03,.008],[.038,.001,.729]]
  o.frame(x,.126,1.322,.247,.353,edge,enamel,260)
  for(let i=-1;i<=1;i++)for(let j=-2;j<=2;j++){
    const u=x+.051*i,z=1.497+j*.051
    o.panel(u,.127,z-.015,.011,.03,tint(paint,.67),260)
    o.panel(u,.127,z-.007,.03,.011,tint(paint,.67),260)
    o.panel(u,.129,z-.012,.011,.029,tint(enamel,1.074),260)
    o.panel(u,.129,z-.005,.029,.011,tint(enamel,1.074),260)
  }
  for(const h of [1.354,1.592])o.bar([x+.124,.128,h],[x+.124,.128,h+.041],.0037,steel,43,7)
  nozzle(o,x-.096,.133,1.503,[[.012,0],[.011,.008],[0,.009]],steel,43,12)
  o.panel(x-.096,.143,1.497,.0025,.013,ink,260)
}

function shaver(o,u){
  o.box(u,.031,1.177,.114,.065,.187,ivory,260,.009)
  const ridge=[[0,.001],[.004,.002,.83],[.006,.001,1.12]]
  o.frame(u,.065,1.194,.087,.134,ridge,ivory,260)
  for(const k of [-1,1]){
    o.disc(u,.065,1.272+.073*k,.004,steel,43,8)
    for(const z of [1.222,1.274])o.panel(u+.014*k,.066,z,.006,.021,ink,260)
  }
  o.text('SHAVERS',u,.066,1.322,.008,ink,.079,{font:'regular'})
  o.box(u,.071,1.339,.029,.013,.009,tea,260)
}

// Ordinary things quietly repeat beside the washstands. In the last
// bay, a pair of brushes leans against opposite rims of one tumbler.
function toothbrushes(o,u,d,z,color){
  o.turn(u,d,z,[[.035,0,.588],[.038,.006],[.047,.089],[.046,.097],[.041,.097],
    [.039,.091,.66],[.03,.009,.32],[0,.007,.32]],ivory,273,16)
  o.shade(u,d,z+.001,.123,.123)
  for(const s of [-1,1]){
    const x=u+.032*s,t=z+.126
    o.bar([u+.004*s,d+s*.009,z+.012],[x,d,t],.0058,s<0?tea:color,260,7)
    o.bar([x,d,t],[x+.019*s,d-.008,z+.187],.0048,s<0?tea:color,260,7)
    o.box(x+.019*s,d-.008,z+.18,.011,.009,.032,s<0?tea:color,260)
    for(let i=0;i<4;i++)o.box(x+.019*s,d-.001,z+.18+.007*i,.01,.012,.006,ivory,260)
  }
}

function shelf(o,bay,color,blue,r,p,last){
  const sign=bay.tint<.48?1:-1,z=1.158
  if((p.density>.114||last)&&p.clutter>.013)toothbrushes(o,.381*sign,.174,z,blue)
  const n=Math.min(5,Math.round((.162*p.density+1.328*p.clutter)*bay.bottles))
  const positions=[-.487,-.367,-.263,.491,.254]
  const colors=[color,tint(enamel,.948),blue,sage,tea]
  for(let i=0;i<n;i++){
    const h=.077+.084*r(),x=(positions[i]+.014*(r()-.53)*p.disorder)*sign
    bathBottle(o,x,.175,z,h,colors[i],i,i===1?147:260)
  }
  if(p.clutter>.46&&bay.air>.22&&p.density>.25){
    o.box(.368*sign,.101,.872,.149,.106,.017,ivory,273,.008)
    o.box(.371*sign,.104,.889,.095,.058,.027,[.713,.448,.238],260,.013)
  }
}


function linen(rail,bay,accent,p,r){
  for(const s of [-1,1]){
    nozzle(rail,.616*s,0,1.354,[[.036,0],[.037,.011],[.029,.014],
      [.016,.019],[.015,.116],[.018,.126],[.019,.133],[0,.138]],chrome,43,12)
  }
  rail.bar([-.63,.118,1.354],[.63,.118,1.354],.015,steel,43,10)
  const stations=[
    [.096,.917,-1,.75],[.096,.978,-1,.74],[.091,1.211,-1,.664],[.09,1.354,-1,.634],
    [.099,1.381,-1,.534],[.117,1.389,.001,.546],[.138,1.38,1,.556],[.147,1.354,1,.633],
    [.147,1.311,1,.881],[.146,1.16,1,.741],[.151,.962,1,.44],[.15,.887,1,.23],
    [.153,.834,1,.09],[.154,.782,1,0],[.142,.782,1,0],[.142,.801,-1,.031]
  ]
  for(let i=0;i<bay.towels;i++){
    const color=i?ivory:accent,center=-bay.hand*(i-(bay.towels-1)*.5)*.527
    const offset=.092*(r()-.5)*p.disorder,twist=.19*(r()-.5)*p.disorder
    const N=20
    for(let j=0;j<stations.length;j++)for(let k=0;k<=N;k++){
      const [d,z,face,t]=stations[j],u=k/N-.5
      const front=j>5,free=Math.max(0,1.364-z)
      const phase=u*18.77+.67*Math.sin(11*u+free*2)+i
      const ripple=.012*Math.sin(phase)+.0032*Math.cos(phase*2.7+.13)
      const depth=d+ripple*(.33+free)+.017*free*(front?1:-1)
      const x=center+offset+u*.433+twist*free*.368+free*.017*Math.sin(u*6.37)
      const height=z+free*(.043*Math.sin(phase*.51)+u*twist+.064*Math.abs(u))
      const n=j===14?[0,0,-1]:unit([-.395*Math.cos(phase)*face,face,j===5?1.31:j===4||j===6?.54:j===13?-.41:0])
      const f=front?.904+.087*Math.sin(phase):.637
      const id=rail.put([x,depth,height],n,color,279,u+.5,t,f)
      if(j&&k)rail.quad(id-N-2,id-N-1,id-1,id)
    }
  }
}

function bathMat(o,blue,bay,p){
  o.shade(0,.719,.006,1.239,.943)
  o.box(0,.719,.005,.953,.662,.01,tint(blue,.581),260,.004)
  const N=14,M=9
  for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){
    const u=j/N-.5,v=i/M-.5
    const x=.954*u+.006*p.disorder*Math.sin(bay.tint*15+v*11)
    const d=.719+.664*v+.011*p.disorder*Math.sin(u*13+1.91)
    const z=.016+.007*p.disorder*Math.max(0,Math.sin(v*17+u*2.6))
    const id=o.put([x,d,z],[0,0,1],tint(blue,.771),279,j/N,i/M)
    if(i&&j)o.quad(id-N-2,id-N-1,id-1,id)
  }
}

export function radiator(o,u){
  for(const s of [-1,1]){
    const x=u+s*.418
    o.box(u+s*.299,.063,.224,.042,.127,.352,tint(enamel,.519),260)
    o.bar([x,.101,.006],[x,.101,.227],.014,steel,43)
    o.bar([x,.101,.227],[u+s*.322,.101,.227],.022,steel,43)
  }
  for(const z of [.222,.742])o.bar([u-.351,.101,z],[u+.351,.101,z],.043,ivory,40,9)
  for(let j=0;j<13;j++){
    const x=u+(j-6)*.054
    o.turn(x,.104,.172,[[.006,0],[.019,.009],[.023,.022],[.024,.561],
      [.021,.601],[.013,.628],[0,.629]],ivory,273,8,2.4)
  }
  o.turn(u-.417,.101,.232,[[.019,0],[.017,.043],[.027,.049],[.026,.092],[0,.092]],ivory,260,10)
}

export function bathVanity(api,room,bay,glaze,last){
  const p=room.profile,{c,half}=room.custom,{hand:s,vanity:y}=bay,wall=half-.032
  const o=fitting(api,c-s*wall,y,s,0),rail=fitting(api,c+s*wall,y,-s,0)
  const r=domesticSeed(bay.key^0x981af),blue=glaze[bay.color],accent=glaze[(bay.color+2)%4]
  const style=p.density<.25||bay.air<.22?0:bay.tint<.535?2:1
  const paint=style===1?oak:style===2?enamel:tint(blue,.731)
  base(o,style,paint)
  basin(o,style)
  basinFaucet(o,style===1||!style&&bay.opal>.467)
  mirrorUnit(api,o,room,bay,paint,style)
  if(p.density+bay.tint>.871||last)medicine(o,-s*.827,ivory)
  shaver(o,s*.714)
  shelf(o,bay,accent,blue,r,p,last)
  linen(rail,bay,accent,p,r)
  if(p.density>.178)bathMat(o,blue,bay,p)
  if((!bay.basins||bay.basins.length===1&&y<bay.end-2.69&&!bay.pair)&&
    bay.end-bay.start>4.5&&bay.recess?.side!==-s)radiator(o,s*(bay.end-y-1.2))
}

