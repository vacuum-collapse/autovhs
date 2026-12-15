import {nozzle} from './plumbing.js'
import {domesticSeed,fitting,tenantDetails} from './domestic.js'

// Cabinet coordinates run from the exit side of the kitchen to the end
// wall. The oven stays on its original world datum regardless of handedness.
const ash=[.413,.217,.092],ivory=[.762,.715,.593],ivoryTile=[.803,.783,.714]
const steel=[.633,.679,.735],brass=[.498,.276,.092],iron=[.121,.122,.103]
const black=[.023,.024,.021],brick=[.426,.118,.053],teal=[.094,.245,.199]
const sage=[.263,.283,.168],brown=[.113,.072,.054],cream=[.708,.659,.539]
const pi=Math.PI
const tint=(c,k)=>c.map(x=>x*k)
const lightLevel=p=>Math.max(0,Math.min(1,(p.lighting-.119)*1.917))
const defProfiles=[
  {name:'sage',body:sage,top:[.599,.441,.264],wall:brick,pull:iron,finish:361},
  {name:'linen',body:cream,top:[.621,.572,.475],wall:ivoryTile,pull:brass,finish:362},
  {name:'ash',body:ash,top:[.207,.198,.177],wall:[.519,.582,.598],pull:steel,finish:378},
  {name:'utility',body:[.729,.723,.679],top:[.458,.483,.426],wall:teal,pull:steel,finish:362}
]

export function kitchenPlan(room){
  const {w,c,oven,side:s,home}=room.custom,p=room.profile
  const space=Math.min(w,room.custom.rental?.right??w)-s*(oven-c)
  const fridge=home.casework<.773||p.density>.47||home.sill>.787
  const left=-1.421,right=space-(fridge?1.014:.155)
  // The narrow stove still needs the 1.034 m breakfast run to its left.
  const cooker=right>(room.custom.rental?1.697:1.682)&&(p.density>.128||home.machine>.36)
  const full=right>2.066&&home.china<.86
  const stoveWidth=full?.763:.612
  const stove=cooker?Math.min(full?1.476:1.381,right-.5*stoveWidth-.044):0
  const cookLeft=cooker?stove-stoveWidth*.5-.004:right
  const cookRight=cooker?stove+stoveWidth*.5+.004:right
  return {s,X:t=>s*t,space,left,right,cooker,stove,stoveWidth,full,fridge,cookLeft,cookRight,
    ...caseStyle(home,p)}
}

function caseStyle(home,p){
  const style=p.material==='wood'?2:p.material==='paint'?1:p.material==='tile'?3:
    p.material==='yellow'?0:Math.min(3,Math.floor(home.casework*4))
  const profile=defProfiles[style]
  const body=tint(profile.body,.974+.22*home.pattern-.085*p.wear)
  const wood=tint(ash,.842+.241*home.sill)
  const stone=tint(profile.top,.81+.249*home.glass)
  const paint=tint(ivoryTile,.899+.143*(1-p.age))
  const shade=tint([1.13,.888,.556],lightLevel(p))
  return {style,...profile,body,wood,stone,paint,shade}
}

export const cabinetShader=`
  }
  if(kind==360){
    // Rolled high-pressure laminate tops carry their own coordinates
    // across cutouts, returns, side strips and the curved front edge.
    vec2 p=uv;
    float code=floor(p.y*.5);
    float hand=code>=4.?-1.:1.;
    float style=code>=4.?code-4.:code;
    p.y-=2.*code;
    vec2 q=vec2(p.x*hand,p.y);
    vec3 fill=tex(carpet,p*4.83),fleck=tex(wear,p*1.72);
    vec3 clouds=tex(patina,p*.931);
    float aggregate=smoothstep(.467,.73,fill.b+.097*fleck.g);
    float change=.807+.084*fleck.b+.12*clouds.g+.091*fill.r+.173*aggregate;
    if(style<.5){
      float blade=floor(p.y*11.);
      float offset=hash(vec2(blade,.817));
      float warp=.006*sin(p.x*7.836+offset*11.)+.011*(clouds.g-.471);
      vec2 grain=vec2((p.y+warp)*3.47,p.x*.297+offset);
      float strip=fract(p.y*11.);
      vec3 timber=tex(patina,grain);
      change=.641+.236*timber.b+.21*timber.g+.136*clouds.r+.096*offset;
      change*=1.-.164*line(strip-.018,.011);
    }
    float seam=1.-smoothstep(.017,.133,p.y-.041);
    float splashes=smoothstep(.454,.82,fleck.r+.237*fill.g)*muck;
    float smear=upkeep.z*(.6+.4*fleck.g);
    c=vec3(change)*(1.-.225*seam-.131*smear-.243*splashes);
    vec3 R=reflect(-v,normalize(n+(.013+.031*smear)*(fill.bgr-.512)));
    // Intersect the actual underside of the two batten diffusers. A
    // narrow enamel radius on the lip catches them before the flat top.
    float travel=(1.448-P.z)/max(.038,R.z);
    vec2 hit=q+vec2(R.x*hand,-R.y)*travel;
    float strip=max(abs(hit.y-.337)-.032,min(abs(hit.x+.934)-.378,abs(hit.x-.275)-.638));
    float soften=.027+.086*smear+.071*length(fwidth(hit));
    float lamp=(1.-smoothstep(-.017,soften,strip))*step(.041,R.z);
    float caustic=exp(-19.*abs(p.y-.302));
    c+=vec3(.103,.087,.047)*caustic*smoothstep(.071,.451,L.g);
    spec+=vec3(.169,.117,.077)*lamp*smoothstep(.07,.53,L.g)*(1.-.549*smear);
    highlight(R,.102+.094*smear+.036*clouds.g,.109);
  }else if(kind==361||kind==362||kind==378){
    // The varnish has its own highlight, independent of the tree rings
    // and tiny fibres below. Knots are local to the sliced veneer, with
    // a warped taper where growth lines sweep past the branch.
    bool raw=kind==378;
    vec2 q=abs(n.z)>.66?vec2(local.y,local.x):plane;
    vec3 stain=tex(patina,q*vec2(.831,.471));
    vec3 varnish=tex(wear,plane*2.761);
    vec2 trunk=q*vec2(4.271,1.31);
    vec2 cell=floor(trunk),localTrunk=fract(trunk)-.5;
    float seed=hash(cell);
    vec2 branch=localTrunk-vec2(seed-.5,hash(cell+7.)-.5)*.406;
    float radius=length(branch*vec2(.91,2.184));
    float knot=step(.657,seed)*exp(-9.24*radius);
    float warp=.012*sin(q.y*7.254+q.x*.573)+.052*(stain.b-.473);
    warp+=.218*knot*branch.x;
    vec2 fibres=vec2((q.x+warp)*2.617,q.y*.238);
    vec3 grain=tex(patina,fibres);
    float rings=radius*144.+grain.b*2.836+seed*3.97;
    float arc=sin(rings)*(1.-smoothstep(.72,3.8,fwidth(rings)));
    float ray=sin(fibres.x*142.+grain.g*1.268)*(1.-smoothstep(.6,3.4,142.*fwidth(fibres.x)));
    float ribbons=.923+.392*(grain.g-.51)+.253*(grain.b-.492)+.137*stain.g;
    ribbons+=.076*ray+.273*arc*knot-.641*knot;
    float satin=.887+.126*varnish.g+.094*stain.b;
    float wood=mix(satin,ribbons,raw?1.:.56);
    float wear=upkeep.z*smoothstep(.42,.711,varnish.r+.093*grain.g)*(.341+.591*lower);
    c=vec3(kind==362?satin:wood)*(1.-.25*muck-.114*wear);
    c+=vec3(.167,.081,.029)*wear;
    vec3 R=reflect(-v,normalize(n+.027*(varnish.rbg-.52)));
    float sheenBand=line(R.z-.42,.086)*smoothstep(.01,.432,L.g);
    spec+=vec3(.029,.026,.018)*sheenBand*(1.-.611*wear);
    highlight(R,.112+.108*upkeep.z+.058*stain.g,raw?.151:.09);
    spec+=vec3(.012)*pow(1.-facing,3.);
  }else if(kind==363){
    // A gingham curtain behind a thin pane. The folds shift relative to
    // the glazing bars and the highlights stay on the face of the glass.
    vec2 p=uv+vec2(v.x,v.z)*vec2(.032,.016);
    float a=43.98*p.x+.244*sin(p.y*8.);
    vec2 check=abs(fract(p*vec2(6.6,13.)+vec2(.13*sin(a),.067*cos(a)))-.5);
    float bands=step(.24,check.x)+step(.24,check.y);
    float linen=.733+.211*sin(a)+.082*cos(a*2.04)+.172*finish.g;
    float hem=.926-.627*exp(-16.*edge(min(uv,1.-uv)));
    c=vec3(1.,.918,.817)*linen*hem*(1.-.227*bands);
    vec3 R=reflect(-v,normalize(n+.021*(finish.rbg-.5)));
    spec+=vec3(.017,.023,.029)*pow(1.-facing,2.);
    highlight(R,.072+.105*finish.r,.317);
  }else if(kind==364){
    // White biscuit under a patchy glaze. The bevel loses energy once
    // the joint is narrower than a pixel.
    vec2 p=uv;
    float emblem=step(1.5,p.x);
    p.x-=2.*emblem;
    vec2 delta=p-.5;
    vec2 d=min(p,1.-p);
    float joint=line(edge(d),.013);
    vec3 glaze=tex(wear,plane*2.784),skin=tex(patina,plane*1.547);
    c=vec3(.779+.218*glaze.g+.174*skin.r-.192*muck);
    if(emblem>.5){
      float a=atan(delta.y,delta.x+.001);
      float rose=line(length(delta)-.083*cos(4.*a)-.183,.029);
      float leaf=line(abs(delta.x)+abs(delta.y)-.412,.018);
      c*=1.-vec3(.526,.312,.437)*(.867*rose+.68*leaf);
    }
    c*=1.-joint*(.459+.32*upkeep.z+.147*muck);
    vec2 lip=sign(delta)*(1.-smoothstep(vec2(.002),vec2(.043),d));
    vec3 R=reflect(-v,normalize(n+vec3(lip.x,.0,lip.y)*.083+.024*(skin.gbr-.537)));
    highlight(R,.087+.071*finish.r+.05*upkeep.z,.185*(1.-.875*joint));
`

const unit=a=>{const len=Math.hypot(...a)||1;return a.map(v=>v/len)}
const cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X]

// Sweep a tube along an arbitrary bent centreline. Parallel transport
// keeps the section from flipping at the top of a tap or kettle handle.
export function kitchenTube(o,path,r,col,m=43,N=8){
  let A
  for(let i=0;i<path.length;i++){
    const p=path[i],[x,y,z]=p
    const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)]
    const t=unit(b.map((v,k)=>v-a[k]))
    const alternate=Math.abs(t[0])<.811?[1,0,0]:[0,1,0]
    let B=cross(t,A||alternate)
    if(Math.hypot(...B)<.042)B=cross(t,alternate)
    B=unit(B);A=unit(cross(B,t))
    for(let j=0;j<=N;j++){
      const angle=2*pi*j/N,c=Math.cos(angle),s=Math.sin(angle)
      const n=A.map((v,k)=>c*v+s*B[k])
      const key=o.put([x+r*n[0],y+r*n[1],z+r*n[2]],n,col,m,j/N,i/(path.length-1))
      if(j&&i)o.quad(key-N-2,key-N-1,key-1,key)
      if(j>1&&(i===0||i===path.length-1))o.quad(key-j,key-j,key-1,key)
    }
  }
}

// Extrude a moulding from its cross section. The edge normals change at
// each cutter station and the end caps fill the last visible end grain.
export function runMoulding(o,u,z,w,shape,color,m=361){
  const N=Math.max(1,Math.ceil(w/.36))
  for(let i=1;i<shape.length;i++){
    const [a,h]=shape[i-1],[b,H,g=1]=shape[i]
    const len=Math.hypot(H-h,b-a)||1,n=[0,(H-h)/len,(a-b)/len]
    for(let j=0;j<=N;j++)for(let k=0;k<=1;k++){
      const v=o.put([u+w*(j/N-.5),k?b:a,z+(k?H:h)],n,color,m,j/N,k,g)
      if(j&&k)o.quad(v-3,v-2,v-1,v)
    }
  }
  for(const s of [-1,1]){
    let start
    for(const [j,[d,h]] of shape.entries()){
      const k=o.put([u+s*w*.5,d,z+h],[s,0,0],color,m,d,h,.78)
      if(j>1)o.quad(start,start,k-1,k)
      if(!j)start=k
    }
  }
}

function counterSkin(o,design,a,b,d,D){
  const {X,s,style,stone}=design,t=2*(style+(s<0?4:0))
  const N=Math.ceil((b-a)/.119),M=Math.ceil((D-d)/.121)
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
    const q=a+(b-a)*i/N,u=X(q),v=d+(D-d)*j/M
    const cover=Math.hypot(Math.max(0,Math.abs(q)-.297),Math.max(0,Math.abs(v-.338)-.191))
    const occlusion=1-.33*Math.exp(-14.76*cover)
    const k=o.put([u,v,.941],[0,0,1],stone,360,u,v+t,occlusion)
    if(i&&j)o.quad(k-N-2,k-N-1,k-1,k)
  }
  // The cut edges face the rebated flange of the sink.
  o.box(X((a+b)*.5),.5*(d+D),.891,b-a,D-d,.048,tint(stone,.751),264)
}

function lip(o,design,a,b){
  const {X,s,style,stone}=design,t=2*(style+(s<0?4:0))
  const shape=[[.677,.891,.688],[.688,.892,.886],[.692,.896,.947],
    [.693,.903,1],[.693,.928,1],[.691,.934,1.097],[.687,.939,1.11],[.68,.941,1.026]]
  const N=Math.ceil((b-a)/.217)
  for(let i=0;i<=N;i++)for(let j=0;j<shape.length;j++){
    const [v,z,g]=shape[j],[d,h]=shape[Math.max(0,j-1)],[D,H]=shape[Math.min(j+1,shape.length-1)]
    const u=X(a+(b-a)*i/N),len=Math.hypot(D-d,H-h)||1
    const k=o.put([u,v,z],[0,(H-h)/len,(d-D)/len],stone,360,u,v+t,g)
    if(i&&j)o.quad(k-shape.length-1,k-shape.length,k-1,k)
  }
  for(const u of [X(a),X(b)]){
    for(let i=0;i<shape.length;i++){
      const [d,z]=shape[i],n=[u===X(a)?-s:s,0,0]
      const k=o.put([u,d,z],n,stone,360,u,d+t)
      if(i>1)o.quad(k-i,k-i,k-1,k)
    }
  }
  const m=X((a+b)*.5)
  o.panel(m,.69,.892,b-a,.0028,tint(stone,.32),361)
  // The concave backsplash radius rises from the rear of the worktop.
  runMoulding(o,m,.941,b-a,[[.053,.0],[.079,.0],[.069,.004],[.063,.01],[.059,.024],[.054,.027]],stone,264)
}

function counter(o,g){
  const a=g.left-.013,b=g.cooker?g.cookLeft:g.right+.013
  // Opening dimensions match the pressed steel flange.
  const l=-1.2485,r=-.6155
  for(const [x,X] of [[a,l],[r,b]])counterSkin(o,g,x,X,.026,.68)
  counterSkin(o,g,l,r,.026,.178)
  counterSkin(o,g,l,r,.592,.68)
  lip(o,g,a,b)
  if(g.cooker&&g.right-g.cookRight>.023){
    counterSkin(o,g,g.cookRight,g.right+.013,.026,.68)
    lip(o,g,g.cookRight,g.right+.013)
  }
}


// Swing a slab about its hinge. For a closed cupboard no transform is
// necessary, and the back of the door can sit against a rubber stop.
function hinge(api,o,u,d,width,latch,opening){
  if(opening<.0009)return [o,u,d]
  const angle=latch*opening,c=Math.cos(angle),s=Math.sin(angle)
  const [x,y]=o.at(u+.5*width*latch*(c-1),d+.5*width*latch*s,0)
  return [fitting(api,x,y,-s,-c),0,0]
}

// Bent wire, blue enamel or a shallow shell depending on the doors.
// The profiles start behind the recessed panel so every anchor is
// continuous even where the fixing lands on a moulded rail.
function grip(o,x,d,z,design,drawer,upper){
  const {style,pull}=design
  const screw=(a,b,y,brassBack=false)=>{
    const col=brassBack?brass:steel
    o.disc(a,y,b,.0033,col,brassBack?31:370,8)
    o.panel(a,y+.0005,b-.00051,.0042,.001,black,260)
  }
  if(style===1&&drawer){
    // A hollow shell, rolled underneath, with two flat-head screws.
    const N=14
    o.frame(x,d,z-.012,.139,.043,[[0,-.006],[.004,.001],[.009,.002]],pull,31)
    o.panel(x,d-.001,z-.009,.128,.034,tint(pull,.327),31)
    for(let i=0;i<=N;i++)for(let j=0;j<=5;j++){
      const a=i*pi/N,b=j*pi*.1,cs=Math.cos(a),sn=Math.sin(a)
      const r=Math.cos(b),depth=Math.sin(b)
      const n=[r*cs,depth,r*sn]
      const k=o.put([x+cs*.059*r,d+.033*depth,z-.008+.036*sn*r],n,pull,31,i/N,j/5)
      if(i&&j)o.quad(k-7,k-6,k-1,k)
    }
    const bead=[]
    for(let i=0;i<=11;i++){
      const a=i*pi/11
      bead.push([x+.059*Math.cos(a),d+.032*Math.sin(a),z-.008])
    }
    kitchenTube(o,bead,.0019,pull,31,5)
    for(const s of [-1,1])screw(x+s*.062,z+.006,d+.003,true)
    return
  }
  if(style===1||style===2&&!drawer&&upper){
    const metal=style===1?pull:steel,m=style===1?31:370
    nozzle(o,x,d,z,[[.016,-.013,.29],[.016,.002],[.014,.004],[.009,.005],
      [.006,.009],[.006,.016],[.012,.02],[.015,.026],[.014,.03],
      [.011,.032],[0,.032]],metal,m,11)
    nozzle(o,x,d,z,[[.011,.03],[.01,.033],[.006,.035],[0,.035]],ivory,273,10)
    return
  }
  const vertical=!drawer&&style===2
  const h=vertical?.06:.056
  const loc=(p,y)=>vertical?[x,y,z+p]:[x+p,y,z]
  const coat=style===0?iron:steel,m=style===0?367:370
  for(const s of [-1,1]){
    const [u,,H]=loc(s*h,d)
    nozzle(o,u,d,H,[[.01,-.013,.29],[.01,.001,.664],[.009,.004],
      [.007,.005],[.005,.006],[0,.006]],coat,m,8)
  }
  const v=h-.012
  const path=[[-h,.003],[-h,.021],[-h+.002,.026],[-v-.005,.031],[-v,.033],
    [v,.033],[v+.005,.031],[h-.002,.026],[h,.021],[h,.003]]
  kitchenTube(o,path.map(([u,f])=>loc(u,d+f)),style===3?.0051:.0057,coat,m,7)
}

function facePlate(api,o,u,d,z,w,h,g,drawer,latch,open,glass=false){
  const [front,x,t]=hinge(api,o,u,d,w,latch,drawer?0:open)
  const {body,finish,style}=g,upper=z>1.3
  const frame=style<2&&!drawer&&w>.25
  const paint=tint(body,.969+.053*Math.cos(u*47.531+z))
  const profile=frame?
    [[0,-.018],[0,-.003,.684],[.004,.003,1.211],[.011,.005,1.04],[.045,.005,.914],
      [.053,-.001,.677],[.06,-.005,.732],[.065,-.006,.831]]:
    [[0,-.017],[0,0,.689],[.003,.004,1.137],[.012,.006,1.019]]
  // Recesses large enough for a panel or glazing stay behind the rail.
  const margin=profile.at(-1)[0],height=h-2*margin,width=w-2*margin
  const field=frame?t-.006:t+.0059
  front.frame(x,t,z,w,h,profile,paint,finish)
  front.panel(x,t-.018,z,w,h,tint(paint,.446),finish)
  if(glass&&frame){
    front.panel(x,field,z+margin,width,height,[.412,.348,.236],363)
    if(style===0){
      front.box(x,field+.007,z+margin,.019,.016,height,paint,finish)
      for(const f of [.333,.666])front.box(x,field+.006,z+margin+height*f,width,.014,.019,paint,finish)
    }else{
      // The shallow double arc on the upper rails is a cutout, so its
      // lower edge remains visible from below cabinet height.
      const N=14
      for(const side of [-1,1])for(let i=0;i<=N;i++){
        const a=i/N,q=x+width*(a-.5),y=z+h*.5+side*height*.5
        const rise=.007+.061*(2*a-1)**2
        for(const [j,[D,Z]] of [[t-.004,y],[t-.004,y-side*rise],[t-.015,y-side*rise]].entries()){
          const n=j===2?[0,.107,-side]:[0,1,0]
          const k=front.put([q,D,Z],n,paint,finish,a,j/2,j===2?.71:1)
          if(i&&j)front.quad(k-4,k-3,k-1,k)
        }
      }
      front.box(x,field+.006,z+margin+height*.48,width,.015,.018,paint,finish)
    }
  }else if(frame){
    const level=style===1?.008:.001
    front.frame(x,field,z+margin,width,height,
      [[0,0],[.008,0,.771],[.021,level,1.136]],paint,finish)
    front.panel(x,field+level,z+margin+.021,width-.042,height-.042,tint(paint,1.061),finish)
  }else front.panel(x,field,z+margin,width,height,paint,finish)

  const vertical=style===2&&!drawer&&!upper
  const offset=style===0||style===3?.094:.047
  const xn=drawer?x:x+latch*(w*.5-Math.min(.403*w,offset))
  const H=vertical?.128:.055
  grip(front,xn,t+.008,z+(drawer?h*.517:upper?H:h-H),g,drawer,upper)
  if(!drawer&&frame)for(const e of [z+.069,z+h-.116]){
    const X=x-latch*(w*.5-.003)
    front.bar([X,t+.002,e],[X,t+.002,e+.049],.0038,brass,31,7)
    for(const Z of [e+.003,e+.027,e+.044])
      front.bar([X,t+.002,Z],[X,t+.002,Z+.004],.0045,tint(brass,.77),31,7)
  }
}

// The doors independently cover shelves or pairs of drawers. A drawer
// can be left ajar without moving the cutlery tray or its back through
// either of the adjacent fronts.
function baseRun(api,o,g,room,a,b,role){
  const p=room.profile,{side:s}=room.custom,{X,finish,body,wood}=g
  const w=b-a,u=X((a+b)*.5)
  if(w<.025)return
  const back=tint(body,.482)
  o.box(u,.323,.012,w,.456,.136,tint(body,.639),finish)
  o.panel(u,.554,.018,w,.011,tint(wood,.441),361)
  if(w<.193){
    o.box(u,.318,.142,w,.614,.749,body,finish)
    return
  }
  for(const value of [a+.011,b-.011])o.box(X(value),.325,.142,.022,.591,.749,body,finish)
  o.box(u,.326,.143,w,.584,.022,back,finish)
  o.box(u,.069,.154,w-.036,.079,.724,back,finish)
  // The sink case is hollow up to the false drawer. Other compartments
  // have a shadowed reveal between the doors and interior shelf edges.
  if(role==='sink'){
    o.box(u,.516,.166,w-.044,.122,.489,back,finish)
    o.box(u,.583,.656,w-.044,.038,.224,back,finish)
  }else o.box(u,.449,.162,w-.026,.296,.543,back,finish)
  const sections=role==='sink'?2:Math.max(1,Math.round(w/.485)),bay=w/sections
  for(let i=0;i<sections;i++){
    const x=X(a+bay*(i+.5)),latch=(i%2?-1:1)*s,wide=bay-.005
    const drawers=(role==='dry'&&i===0||role==='last')&&bay>.281
    const slack=drawers&&p.disorder>.481&&room.custom.home.note>.39?
      .012+.081*(p.disorder-.48)*1.89:0
    if(drawers){
      let z=.149
      for(const h of [.202,.177,.155]){
        facePlate(api,o,x,.63,z,wide,h,g,true,latch,0)
        z+=h+.005
      }
    }else facePlate(api,o,x,.63,.149,wide,.545,g,false,latch,0)
    if(slack>.011){
      const edge=.614+slack
      o.box(x,edge-.224,.719,wide-.037,.454,.012,wood,361)
      for(const k of [-1,1])o.box(x+k*(wide*.5-.027),edge-.222,.721,.019,.45,.135,wood,361)
      o.box(x,edge-.078,.731,wide-.073,.093,.027,ivory,260)
      const n=Math.min(6,Math.floor(wide/.061))
      for(let j=0;j<n;j++){
        const v=x+(j-(n-1)*.5)*.043
        o.bar([v,edge-.131,.761],[v+.013,edge-.024,.762],.0034,steel,43,6)
        o.turn(v+.011,edge-.043,.764,[[.009,0],[.012,.003],[0,.004]],steel,43,8,1.474)
      }
    }else o.box(x,.577,.701,wide-.026,.062,.17,back,finish)
    facePlate(api,o,x,.63+slack,.698,wide,.179,g,true,latch,0)
  }
}

function upperCase(o,x,d,z,w,h,body,finish,end=false){
  o.box(x,.066,z+.014,w,.037,h-.027,tint(body,.514),finish)
  for(const Z of [z,z+h-.019])o.box(x,.199,Z,w,.322,.019,tint(body,.884),finish)
  for(const s of [-1,1])o.box(x+s*(w*.5-.0095),.193,z,.019,.322,h,body,finish)
  if(end)o.panel(x,d,z+.021,w-.031,h-.033,tint(body,.531),finish)
}

function upperRun(api,o,g,room,a,b,kind,fill){
  if(b-a<.025)return
  const {profile:p,custom:{home}}=room,{X,body,finish,style,s}=g
  const x=X((a+b)*.5),w=b-a
  const lower=kind==='hood'?1.852:1.494,top=2.287,h=top-lower
  if(w<.231){
    o.box(x,.209,lower,w,.34,h,body,finish)
    return
  }
  const rack=kind==='open'&&(style<3||p.density>.663)&&p.density>.184
  const glass=kind==='sink'&&style<2&&(p.ornament>.21||p.density>.767)
  const ajar=kind==='middle'&&p.disorder>.47&&home.sill>.361
  upperCase(o,x,.313,lower,w,h,body,finish,!rack&&!ajar)
  if(rack||ajar){
    for(const h of [.257,.514])o.box(x,.207,lower+h,w-.025,.299,.019,body,finish)
    fill(o,x,w,lower+.019,room,g,rack)
    if(rack)return
  }
  const doors=Math.max(1,Math.round(w/.451))
  for(let i=0;i<doors;i++){
    const u=X(a+(i+.5)*w/doors),latch=s*(i%2?-1:1)
    const twist=ajar&&i===doors-1?.026+.317*(p.disorder-.47):0
    facePlate(api,o,u,.375,lower+.009,w/doors-.006,h-.018,g,false,latch,twist,glass)
  }
}

function underCounterLights(o,g,p){
  const {X,shade}=g
  for(const [q,w] of [[-.934,.756],[.275,1.276]]){
    const x=X(q),power=lightLevel(p),on=power>.061
    o.box(x,.292,1.452,w+.066,.141,.041,tint(steel,.488),260)
    o.box(x,.331,1.447,w,.061,.037,on?shade:tint(steel,.343),on?21:260,.007)
    for(const s of [-1,1]){
      o.box(x+s*(w*.5+.013),.326,1.451,.023,.087,.038,ivory,260)
      o.disc(x+s*(w*.5+.016),.371,1.467,.0036,steel,43,7)
    }
    o.box(x,.372,1.477,w+.074,.013,.018,g.body,g.finish)
    o.panel(x,.368,1.457,w-.042,.004,on?tint(shade,.668):iron,on?21:260)
  }
}

// The wall plate at q=.455 is also the datum for the oven flex.
// Reserve 318–495 mm along the counter for its unplugged end.
function receptacle(o,x,top=1.237){
  o.box(x,.064,top-.097,.081,.026,.13,tint(black,.854),260)
  o.box(x,.077,top-.091,.079,.029,.126,ivory,260,.005)
  for(const z of [top-.057,top]){
    o.disc(x,.092,z,.021,iron,260,16)
    o.disc(x,.093,z,.019,ivory,260,16)
    for(const f of [-1,1])o.panel(x+f*.007,.094,z-.003,.0022,.009,black,260)
    o.disc(x,.094,z-.01,.003,black,260,7)
  }
  o.disc(x,.094,top-.028,.0032,steel,43,9)
  o.panel(x,.095,top-.029,.004,.001,iron,260)
}

function backsplash(o,g,p){
  const {left,right,wall,style,X}=g
  const span=right-left,u=X((left+right)*.5)
  const rows=style===0?2:style===3?5:4
  const h=style===0?.139:.563/rows
  const count=Math.ceil(span/h),width=span/count
  const r=domesticSeed(p.family^0xca63a)
  o.box(u,.019,.916,span,.058,.686,tint(ivory,.621),28)
  for(let j=0;j<rows;j++)for(let i=0;i<count;i++){
    const x=X(left+(i+.5)*width)
    const z=.941+j*h
    const insert=style===1&&p.ornament>.312&&j===2&&i%4===2
    const accent=style===0&&r()<.107||style===3&&j===3&&i%2===1
    const col=tint(accent?ivoryTile:wall,.918+.134*r())
    for(let y=0;y<2;y++)for(let k=0;k<2;k++){
      const id=o.put([x+(k-.5)*width,.053,z+h*y],[0,1,0],col,364,k+(insert?2:0),y)
      if(y&&k)o.quad(id-3,id-2,id-1,id)
    }
  }
  for(const q of [left+.008,right-.008])
    o.box(X(q),.052,.94,.017,.013,rows*h+.006,tint(wall,.849),364)
  if(style===0)o.box(u,.052,.933+rows*h,span,.02,.018,tint(wall,.719),273)
  if(g.cooker){
    // A painted return extends behind the short wall cabinet over the hood.
    o.panel(X(g.stove),.05,1.495,g.stoveWidth+.009,.371,tint(ivory,.771),28)
  }
  for(const q of [-1.262,.455,.823])receptacle(o,X(q))
}

export function kitchenCabinetry(api,o,room,g,fill){
  const {left,right,cookLeft,cookRight,cooker,X,s,body,finish}=g
  const span=right-left,u=X((left+right)*.5)
  const p=room.profile
  backsplash(o,g,p)
  baseRun(api,o,g,room,left,-.446,'sink')
  baseRun(api,o,g,room,-.446,cookLeft,'dry')
  if(cooker)baseRun(api,o,g,room,cookRight,right,'last')
  counter(o,g)
  const endOpen=cooker?cookLeft:Math.min(right,1.064)
  upperRun(api,o,g,room,left,-.449,'sink',fill)
  upperRun(api,o,g,room,-.449,.45,'middle',fill)
  upperRun(api,o,g,room,.45,endOpen,'open',fill)
  if(cooker)upperRun(api,o,g,room,cookLeft,cookRight,'hood',fill)
  upperRun(api,o,g,room,cooker?cookRight:endOpen,right,'tail',fill)
  runMoulding(o,u,2.284,span+.036,[[.024,0],[.38,0],[.383,.013],[.398,.016],
    [.402,.024],[.409,.049],[.418,.054],[.418,.063],[.024,.063]],body,finish)
  o.panel(u,.42,2.339,span+.04,.003,tint(body,1.273),finish)
  underCounterLights(o,g,p)
}

// A dry run in its own local frame. The datum is the middle of the
// back at floor level. No clock, wiring, labels or assumed world axes.
// The same carpenter can fit a serving counter in an adjoining room.
export function serviceCounter(api,o,room,w,upper=false,island=false){
  const p=room.profile,home=room.custom?.home||tenantDetails(p)
  const site={profile:p,custom:{home,side:1}}
  const g={...caseStyle(home,p),X:q=>q,s:1}
  const {body,finish,stone,wall}=g
  const half=.5*w
  o.box(0,.325,0,w-.018,.442,.017,tint(body,.544),finish)
  baseRun(api,o,g,site,-half,half,'dry')
  // An overhanging bullnose, with the underside of the overhang
  // and a fine dark line where the facing meets the composite core.
  const back=island?-.079:0
  o.box(0,.317,.887,w+.012,.614,.016,tint(body,.473),finish)
  runMoulding(o,0,.891,w+.033,[[back,0],[.682,0],[.69,.004],[.695,.011],
    [.695,.034],[.692,.044],[.687,.048],[.679,.05],[back,.05],[back,0]],stone,264)
  o.panel(0,.6955,.901,w+.022,.0027,tint(stone,.545),264)
  if(island){
    o.box(0,.018,.052,w,.036,.842,body,finish)
    const n=Math.max(2,Math.round(w/.663))
    for(let i=0;i<n;i++){
      const x=w*((i+.5)/n-.5)
      o.frame(x,-.001,.135,w/n-.065,.696,
        [[0,0],[.009,-.008],[.018,-.012],[.029,-.007],[.036,0]],tint(body,1.129),finish)
    }
  }
  if(upper){
    o.box(0,.021,.941,w,.042,.555,tint(wall,.761),28)
    const n=Math.ceil(w/.149)
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){
      const x=w*((i+.5)/n-.5)
      const shade=g.style===3&&j===2&&i%2===0?ivoryTile:wall
      o.panel(x,.043,.941+.139*j,w/n,.139,shade,364)
    }
    upperRun(api,o,g,site,-half,half,'sink')
    runMoulding(o,0,2.284,w+.031,[[.019,0],[.382,0],[.39,.018],
      [.404,.028],[.414,.056],[.012,.056]],body,finish)
    o.box(0,.32,1.466,w-.043,.083,.029,body,finish)
  }
}
