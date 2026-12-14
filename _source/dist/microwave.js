import {fitting} from './domestic.js'

// The fascia, printed membrane and the cabinet are three different
// materials. The polymer on an older door has yellowed more than the
// protected ink behind the faceplate. The clock uses the VCR oscillator.
const enamel=[.804,.819,.799],smoke=[.033,.039,.043],dark=[.011,.012,.014]
const print=[.071,.079,.084],blue=[.106,.201,.302],maroon=[.411,.071,.036]
const graphite=[.212,.206,.179],aluminium=[.454,.451,.404],gold=[.526,.308,.108]
const multiply=(c,k)=>c.map(x=>x*k)
const tone=(a,b,k)=>a.map((x,j)=>x+(b[j]-x)*k)
const surface=.941

// Three common 1990s arrangements. Width, height and depth include
// feet and the push bar. Local depth points out of the cabinet.
export function appliance(machine){
  const satin=machine>=.29&&machine<.73,walnut=machine>=.73
  const w=satin?.566:walnut?.604:.535,h=satin?.312:walnut?.328:.303
  const b=satin?.399:walnut?.426:.389
  const keys=satin?.103:walnut?.109:.098
  const doorWidth=w-keys-.008,doorX=-keys*.5-.0005
  const top=h-.007,base=.022
  const glass={x:doorX,z:(top+base)*.5,
    w:doorWidth*(satin?.731:walnut?.771:.817),h:(top-base)*(satin?.629:walnut?.706:.74)}
  const depth=.568+.024*(machine-.5)
  const hud={x:(w-keys)*.5-.003,z:h-(walnut?.054:.049),k:satin?.311:.349,d:.0008}
  return {satin,walnut,w,h,b,keys,doorWidth,doorX,top,base,glass,depth,hud}
}

export function ovenGlass(home,oven,end){
  const {depth,glass}=appliance(home.machine)
  return {point:[oven+glass.x,end-depth+.003,surface+glass.z],
    width:glass.w,height:glass.h,normal:[0,-1,0],coating:'smoke'}
}

export const ovenShader=`
  }else if(kind==308||kind==309){
    // Drawn sheet metal and the moulded door return. Grease migrates
    // under the narrow ledge. Scratching and dirt have separate controls.
    vec3 nick=tex(patina,plane*vec2(4.3,1.14));
    vec3 fleck=tex(carpet,plane*5.87);
    float v1=step(308.5,float(kind));
    float used=.5+.5*upkeep.z;
    float chip=smoothstep(.72,.93,nick.r*.66+fleck.g*.5)*abrasion;
    float ridge=1.-smoothstep(.0,.13,edge(.5-box));
    float dirtier=(.061+.22*ridge)*soil*nick.r+.069*muck;
    c=vec3(.879+.143*fleck.g+.115*nick.b-dirtier);
    c*=1.-chip*(.52-.26*v1)*used;
    vec3 bump=normalize(n+(.008+.018*v1)*(fleck.gbr-.52));
    vec3 refl=reflect(-v,bump);
    highlight(refl,.091+.048*nick.g+.065*v1,.071-.028*v1);
    spec=vec3(.022,.021,.017)*(.4+.6*fleck.b)*pow(1.-facing,3.);
  }else if(kind==310||kind==262){
    // Staggered punched steel behind a smoked or white front pane.
    // Integrate unresolved holes to their average area before taping.
    vec2 grid=uv*vec2(185.,105.);
    vec2 span=fwidth(grid);
    float sampleSize=max(span.x,span.y);
    grid.x+=.5*mod(floor(grid.y),2.);
    float hole=1.-smoothstep(.271,.40,length(fract(grid)-.5));
    float openArea=mix(hole,.357,smoothstep(.19,.89,sampleSize));
    float lip=1.-smoothstep(.007,.091,edge(.5-box));
    vec3 smear=tex(patina,plane*vec2(1.7,4.52));
    float pale=kind==310?1.:0.;
    c=vec3((.87+.185*smear.g)*(1.-.86*openArea)*(1.-.45*lip));
    c*=1.-.152*soil*smear.r;
    vec3 refl=reflect(-v,normalize(n+.009*(smear.gbr-.52)));
    float rim=pow(1.-facing,3.8);
    highlight(refl,.063+.051*smear.r,.101+.074*rim);
    spec=vec3(.009,.011,.014)*(.94-.48*openArea)+rim*vec3(.016,.017,.021);
    spec+=vec3(.011,.013,.012)*smoothstep(.05,.46,refl.z)*(1.-.56*pale);
  }else if(kind==311){
    // Printed rounded membrane key. Fade the border into the ink when
    // the smallest printed line becomes a fraction of a sensor pixel.
    vec2 q=box-vec2(.416,.359);
    float d=length(max(q,0.))+min(0.,max(q.x,q.y))-.089;
    float pen=max(fwidth(d)*.5,.008);
    float key=1.-smoothstep(-pen,pen,d);
    float rim=1.-smoothstep(.018,.021+pen,abs(d+.036));
    c=vec3(.972-.61*rim+.061*finish.b);
    c*=1.-.144*soil*finish.r;
    c=mix(c,vec3(.764),1.-key);
    highlight(reflect(-v,n),.097,.031);
  }else if(kind==312){
    vec3 wipe=tex(wear,plane*vec2(3.1,1.87));
    c=vec3(.914+.118*wipe.b-.156*wipe.r*soil);
    highlight(reflect(-v,normalize(n+.011*(wipe.gbr-.5))),.064+.052*wipe.g,.082);
`

// Extrude a moulding from a sequence of nested rounded rectangles.
// Profile entries are width, height, radius, depth and shade. The inset
// is deeper on the long sides, like a pressed metal door skin.
function trim(o,x,z,profiles,colour,kind=309){
  const corner=5,n=corner*4
  function loop([w,h,r,d]) {
    const ring=[]
    for(let i=0;i<n;i++){
      const quadrant=Math.floor(i/corner)
      const theta=(quadrant+(i%corner)/(corner-1))*Math.PI*.5
      const u=Math.cos(theta),v=Math.sin(theta)
      const a=quadrant===0||quadrant===3?1:-1,b=quadrant<2?1:-1
      ring.push([x+a*(w*.5-r)+u*r,d,z+b*(h*.5-r)+v*r,u,v])
    }
    return ring
  }
  let ring=loop(profiles[0])
  for(let i=1;i<profiles.length;i++){
    const current=profiles[i],prev=profiles[i-1]
    const next=loop(current),profile=current[4]||1
    const rise=current[3]-prev[3]
    for(let j=0;j<=n;j++){
      const start=ring[j%n],end=next[j%n]
      const U=end[3],V=end[4]
      const run=U*(start[0]-end[0])+V*(start[2]-end[2])
      const a=1/Math.max(.0000001,Math.hypot(run,rise))
      const normal=[U*rise*a,run*a,V*rise*a]
      for(let f=0;f<=1;f++){
        const point=f?end:start
        const k=o.put(point,normal,colour,kind,j/n,.18+.64*f,profile)
        if(f&&j)o.quad(k-3,k-2,k-1,k)
      }
    }
    ring=next
  }
}

// A printed switch sheet with distinct graphics for time presets and
// numeric entry. Only the large spring-loaded release is a projecting key.
function membrane(o,a,frame,clock,returning){
  const {hud:h,keys:w,top,base,satin,walnut}=a
  const x=h.x,light=!walnut
  const baseInk=light?print:enamel
  o.box(x,-.015,base,w-.001,.029,top-base,frame,309,.004)
  const face=walnut?[.057,.05,.052]:satin?[.821,.841,.822]:[.614,.622,.585]
  const bottom=base+.044
  o.panel(x,.0001,bottom,w-.01,top-bottom-.013,face,312)
  o.frame(x,-.00015,bottom-.001,w-.009,top-bottom-.011,[[0,0],[.0014,.0008,.91],[.0024,.0004,.754]],multiply(frame,.92),309)
  const dim=light?graphite:aluminium
  function screen(value,u,z,size,c,maxWidth,font='regular'){
    o.text(value,u,.00161,z,size,c,maxWidth,{font,tracking:.046})
  }
  o.box(x,-.0003,h.z-.016,.077,.0015,.034,dark,312)
  o.frame(x,.00041,h.z-.016,.077,.034,[[0,0],[.002,.00029,.82],[.004,.0002,.86]],graphite,308)
  clock(o,x,h.d,h.z,h.k,returning)
  screen(walnut?'AUTO COOK':'SENSOR',x,h.z+.023,.00354,baseInk,.048,'bold')
  for(const [j,label] of ['DEF','COOK','TIME'].entries()){
    screen(label,x+(j-1)*.0223,h.z-.0211,.00264,dim,.018)
  }
  function key(v,X,Z,W,H,cap,ink=baseInk,paint=face,bold=false){
    o.panel(X,.00084,Z-H*.5,W,H,paint,311)
    screen(v,X,Z,cap,ink,W-.005,bold?'bold':'regular')
  }
  const span=h.z-.026-bottom-.004
  const baseZ=bottom+.002
  if(satin){
    for(let i=0;i<4;i++){
      const u=x+(i-1.5)*.0216
      const z=baseZ+.923*span
      key(i%2?'1':'10',u,z,.0202,.0201,.0062,print,multiply(face,.965),true)
      screen(i>1?'SEC':'MIN',u,z-.007,.00247,print,.018)
    }
    for(let j=0;j<6;j++){
      const z=baseZ+span*(.779-.111*j)
      const u=x-.0288
      key(['POWER','DEFROST','TIMER','CLOCK','QUICK','HOLD'][j],u,z,.0294,.0173,.00356,print)
      key(['AUTO REHEAT','VEGETABLES','POTATOES','FROZEN DINNER','POPCORN','BEVERAGES'][j],
        x+.0155,z,.0552,.0173,.00386,j===0?maroon:print,j===0?[.807,.624,.574]:[.684,.772,.828])
    }
    key('STOP / RESET',x-.0219,baseZ+span*.082,.0421,.021,.00378,maroon,tone(face,maroon,.146),true)
    key('START',x+.0219,baseZ+span*.082,.0421,.021,.00561,blue,tone(face,blue,.174),true)
  }else{
    const lightKey=walnut?[.091,.089,.082]:[.649,.696,.701]
    const row=span/7.42
    const width=w-.019
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      const u=x+(i-.5)*width*.5
      const z=baseZ+(6.83-j)*row
      key(['POPCORN','REHEAT','DEFROST','POWER'][i+j*2],u,z,width*.48,row*.849,.004,
        baseInk,walnut?smoke:[.38,.492,.614])
    }
    for(let j=0;j<4;j++)for(let i=0;i<3;i++){
      const u=x+(i-1)*width/3
      const z=baseZ+row*(4.75-j)
      key(j<3?String(i+1+3*j):['CLOCK','0','MIN +'][i],u,z,width*.31,row*.848,
        j===3&&i!==1?.00376:.0081,baseInk,lightKey)
    }
    for(let i=0;i<2;i++)key(i?'START':'CLEAR',x+(i-.5)*width*.5,baseZ+.593*row,width*.483,
      row*.912,.00472,enamel,i?[.039,.109,.177]:[.312,.067,.042],true)
  }
  // The heel of the push bar is hollowed to receive the thumb.
  o.box(x,-.0005,base+.006,w-.011,.002,.037,dark,312)
  const button=satin?multiply(frame,.962):walnut?graphite:frame
  o.box(x,.0023,base+.0078,w-.014,.007,.0335,button,309,.0026)
  o.disc(x+.027,.00591,base+.024,.0122,multiply(button,.88),309,20)
  o.disc(x+.0267,.00604,base+.0245,.0111,multiply(button,1.036),309,20)
  if(!satin)screen('OPEN',x-.018,base+.049,.0034,baseInk,.029)
}

function faceplate(o,a,caseColour,aged){
  const {satin,walnut,doorX:u,doorWidth:w,base,top,glass:g}=a
  const h=top-base,cz=g.z,x=g.x
  const surround=satin?tone(enamel,[.826,.749,.622],aged*.229):walnut?[.017,.017,.019]:smoke
  const border=walnut?multiply(smoke,.782):caseColour
  const textInk=satin?print:walnut?gold:enamel
  // The edge is deeper than the glass. The visible black slit between
  // the latches is a separate rubber perimeter below the moulding.
  o.box(u,-.023,base+.002,w-.003,.013,h-.004,dark,308,.004)
  trim(o,u,base+h*.5,[
    [w-.004,h-.004,.006,-.025],
    [w,h,.007,-.021,.76],
    [w,h,.007,-.002],
    [w-.001,h-.001,.007,.0008],
    [w-.005,h-.005,.006,.0031],
    [w-.009,h-.009,.0054,.0038],
    [w-.016,h-.038,.005,.0033]
  ],border)
  const frameW=w-.015,frameH=h-.037
  // Slightly asymmetric rim. The inset carries enamel paint behind the
  // glass while the surrounding ABS discolours in daylight.
  trim(o,u,base+h*.5,[
    [frameW,frameH,.004,.003],
    [frameW-.002,frameH-.002,.004,.00394,.849],
    [frameW-.004,frameH-.004,.0035,.00421],
    [g.w+.013,g.h+.013,.0069,.00421],
    [g.w+.007,g.h+.007,.0065,.00375],
    [g.w+.002,g.h+.002,.005,-.0017,.796],
    [g.w,g.h,.0048,-.0031,.66]
  ],surround,312)
  o.panel(u,-.0034,base+(h-g.h)*.5-.001,g.w+.002,g.h+.002,
    satin?[.778,.798,.786]:[.033,.043,.046],satin?310:262)
  const label=walnut?'WESTBURY':satin?'Riverton':'M  SERIES'
  const span=walnut?.063:.059
  o.text(label,u-w*.5+.026+span*.5,.0048,top-.036,satin?.0087:.0072,textInk,span,
    {font:'bold',tracking:walnut?.14:.015})
  o.text(satin?'Automatic':walnut?'Quick Touch':'ELECTRONIC',u-w*.5+.063,.0048,base+.037,
    satin?.0073:.00546,textInk,.068,{font:satin?'serif':'regular',tracking:.056})
  if(walnut){
    for(let i=0;i<3;i++)o.panel(u-.169+i*.004,.00488,base+.033,.002,.008,
      [maroon,[.692,.263,.056],gold][i],312)
  }
}

// A length of black flex leaves the rear of the cabinet. On the second
// visit the plug is lying on the laminate, but all four digits are on.
function flex(api,room,a){
  const {oven,end,side:s,returning}=room.custom
  const p=fitting(api,oven,end,0,-1,surface)
  const x=s*.455,t=.094
  const rubber=[.054,.051,.041]
  const lead=(u,d,z)=>[u*s,d,z]
  const start=[lead(.193,a.depth-a.b+.002,.075),lead(.201,.095,.075),
               lead(.301,.105,.043),lead(.333,.119,.024)]
  const path=returning?[...start,lead(.391,.141,.005),lead(.425,.221,.005),
    lead(.394,.282,.005),lead(.356,.317,.005),lead(.35,.394,.005),lead(.386,.469,.015)]:
    [...start,lead(.393,.156,.013),lead(.424,.215,.062),lead(.444,.223,.181),
      lead(.455,.191,.266),lead(.455,.142,.296)]
  let prev=path[0]
  for(let i=1;i<path.length;i++){
    const [u,q,j,l]=[path[Math.max(0,i-2)],path[i-1],path[i],path[Math.min(path.length-1,i+1)]]
    for(let k=1;k<=5;k++){
      const v=k/5
      const next=q.map((b,h)=>(2*b+v*(j[h]-u[h]+v*(2*u[h]-5*b+4*j[h]-l[h]+v*(3*(b-j[h])+l[h]-u[h]))))*.5)
      next[2]=Math.max(.0044,next[2])
      p.bar(prev,next,.0043,rubber,309,7)
      prev=next
    }
  }
  const u=returning?s*.386:x,d=returning?.493:t+.022,z=returning?.015:.296
  p.box(u,d,z-.0148,.031,.044,.0296,rubber,309,.006)
  for(const s of [-1,1])p.box(u+s*.0145,d,z-.009,.003,.026,.018,smoke,309,.001)
  if(returning){
    for(const j of [-1,1])p.box(u+j*.00636,d+.031,z-.0018,.00153,.019,.00675,gold,43)
    p.bar([u,d+.021,z-.008],[u,d+.042,z-.008],.00237,aluminium,43,9)
    p.shade(u,d,.00072,.071,.092)
  }else{
    for(let i=0;i<5;i++)p.box(u,d+.024+i*.003,z-.006,.013,.002,.012,rubber,309)
  }
}

export function buildOven(api,room,clock){
  const {oven,end,home,returning}=room.custom
  const a=appliance(home.machine)
  const {satin,walnut,w,h,b,depth}=a
  const o=fitting(api,oven,end-depth,0,-1,surface)
  const age=room.profile.age
  const surround=walnut?multiply(smoke,.69):tone(enamel,[.723,.555,.267],.042+.64*age)
  const shell=walnut?[.262,.12,.064]:tone(enamel,[.737,.637,.451],age*.54)
  // Four turned rubber feet. The floor pan floats above the laminate,
  // and a folded lip laps the end of the outer steel case.
  o.shade(0,-b*.493,.0009,w*1.57,b*1.48)
  for(let s of [-1,1])for(let f of [-1,1]){
    const x=s*(w*.5-.056),d=f<0?-b+.049:-.055
    o.turn(x,d,0,[[.0146,0],[.0165,.002],[.0165,.01],[.0185,.011],[.0185,.014]],smoke,309,10)
    o.shade(x,d,.0012,.084,.085)
  }
  o.box(0,-.5*(b+.023),.012,w-.011,b-.026,.019,graphite,308,.004)
  o.box(0,-.5*(b+.03),.023,w,b-.03,h-.023,shell,walnut?263:308,.009)
  o.box(0,-.032,.021,w-.002,.0083,h-.025,multiply(surround,.516),308,.0032)
  o.box(0,-.027,.023,w-.003,.005,h-.03,dark,308,.002)
  for(const s of [-1,1]){
    const x=s*(w*.5+.0004)
    for(let j=0;j<3;j++){
      const z=j===2?h-.059:.046
      const d=j===0?-.079:-b+.033
      const n=[s,0,0]
      o.plane([x,d-.003,z-.003],[0,.006,0],[0,0,.006],n,graphite,308)
      o.plane([x+s*.0004,d-.0023,z-.0005],[0,.0046,0],[0,0,.001],n,dark,308)
    }
    for(let i=0;i<15;i++)o.plane([x,-b+.064+i*.0073,h-.091],[0,.0036,0],[0,0,.051],[s,0,0],smoke,308)
    o.plane([x,-.068,.035],[0,.0016,0],[0,0,h-.049],[s,0,0],multiply(shell,.66),308)
  }
  for(let i=0;i<17;i++){
    const x=-w*.5+.042+.0094*i
    o.shelf(x,-b+.101,h+.0004,.0051,.078,multiply(shell,.66),308)
    o.shelf(x-.00055,-b+.101,h+.0007,.00351,.076,dark,308)
  }
  o.shelf(0,-.068,h+.00055,w-.021,.0013,multiply(shell,.49),308)
  o.panel(0,-.022,.015,w-.026,.006,multiply(smoke,.51),309)
  faceplate(o,a,surround,age)
  membrane(o,a,surround,clock,returning)
  flex(api,room,a)
}
