// Indoor planting. Curved blades and compound fronds share a two-sided
// ribbon mesh. x and y are world coordinates. z is either the top of
// the soil (foliage) or the supporting surface (pottedPlant).
import {domesticSeed} from './domestic.js'

const pi=Math.PI,tau=2*pi,golden=2.39996323
const up=[0,0,1],soil=[.064,.042,.024],clay=[.413,.141,.064],bottle=[.031,.083,.059]
const iron=[.034,.029,.026],oak=[.398,.207,.079],brass=[.411,.219,.061]
const scale=(a,w)=>a.map(v=>w*v)
const unit=([x,y,z])=>{const s=1/Math.hypot(x,y,z);return [x*s,y*s,z*s]}
const level=n=>Math.min(2,Math.max(0,Math.round(n??1)))
const clamp=x=>Math.min(1,Math.max(0,x))

export const plantShader=`
  }else if(kind>=380&&kind<=383){
    // Local blade coordinates keep the stripes and veins on the curved
    // surface, including the curled tips of the outer leaves.
    float t=fract(.5*uv.y)*2.,x=uv.x*2.-1.,d=abs(x);
    vec3 grain=tex(patina,uv*vec2(.127,.59));
    float stem=1.-smoothstep(.0,.072,d);
    float rib=.5+.5*sin(x*17.64+.42*grain.g);
    float dry=upkeep.y*(.38+.38*grain.b)+.24*soil;
    float tip=smoothstep(.932,1.016,t+.034*dry-.028*grain.r);
    float edgeRoll=smoothstep(.78,1.,d);
    c=vec3(.864+.172*grain.g+.139*grain.b+.043*rib-.077*edgeRoll);
    if(kind==380){
      // Narrow creamy stripe of the spider plant. Some crowns have
      // inverted variegation, or flush green leaves on the younger shoots.
      float width=.348+.121*grain.g+.04*sin(t*7.19);
      float stripe=1.-smoothstep(width-.061,width+.061,d);
      if(uv.y>3.5)stripe=0.;
      else if(uv.y>1.5)stripe=smoothstep(.697,.778,d);
      float detail=1.-smoothstep(.127,.651,fwidth(uv.x));
      c*=mix(vec3(1.),vec3(4.475,2.218,4.387),mix(.389,stripe,detail));
      c*=1.-.19*stem+.079*(1.-edgeRoll);
    }else if(kind==381){
      // Peacock plant. Paired oval patches run beside a pale midrib.
      float axis=t*7.47-.953*d+.114*grain.b+.131*x;
      float dotY=fract(axis)-.5;
      float patchLength=(d-.478)/.514;
      float mark=1.-smoothstep(.56,1.02,patchLength*patchLength+dotY*dotY*12.061);
      float fine=1.-smoothstep(.117,.55,fwidth(axis));
      float veins=.5+.5*cos(axis*25.133);
      c*=vec3(1.374,1.226,1.274)-vec3(.874,.669,.912)*mix(.38,mark,fine);
      c*=1.-.32*smoothstep(.878,1.,d)-fine*.103*veins;
      c=mix(c,vec3(1.28,1.214,1.009),stem);
      if(dot(n,v)<0.)c*=vec3(.973,.739,.783);
    }else{
      c*=1.+.29*stem+.047*rib-.171*edgeRoll;
    }
    c=mix(c,c*vec3(2.415,.73,.279),tip*dry);
    c*=1.-.25*soil*max(0.,n.z)*grain.r;
    float glaze=(.093+.154*pow(1.-facing,2.))*smoothstep(.001,.043,L.g);
    highlight(reflect(-v,n),.098+.077*grain.g+.08*soil,glaze);
  }else if(kind==384){
    float band=fract(uv.y*8.15+.016*sin(uv.x*12.566));
    float seam=1.-smoothstep(.018,.075,abs(band-.125));
    float fibre=tex(patina,uv*vec2(4.32,.81)).g;
    c=vec3(.68+.452*fibre+.172*finish.b-.23*seam);
    c+=vec3(.161,.123,.062)*line(band-.194,.04);
    highlight(reflect(-v,n),.133,.043);
  }else if(kind==385||kind==386){
    // Thrown terracotta, or a glazed pot over the same earthen body.
    // Water evaporating through unglazed clay leaves an uneven salt line.
    vec3 pores=tex(patina,uv*vec2(2.17,.992));
    float scaleMark=abs(uv.y-.319-.164*pores.g+.085*pores.b);
    float wet=1.-smoothstep(.0,.196,scaleMark);
    float wheel=sin(uv.y*157.08)*(1.-smoothstep(.006,.021,fwidth(uv.y)));
    float wearMark=upkeep.y*(.25+.75*soil);
    c=vec3(.769+.251*pores.g+.131*pores.b+.03*wheel-.188*finish.r);
    if(kind==385){
      float salt=wet*wearMark*smoothstep(.275,.591,pores.b);
      c+=vec3(.447,1.151,1.751)*salt;
      c*=1.-.374*wearMark*(1.-smoothstep(.0,.363,uv.y));
      highlight(reflect(-v,n),.237,.038);
    }else{
      float rim=pow(1.-facing,3.);
      c*=.93+.18*rim;
      spec=vec3(.071,.061,.041)*rim*smoothstep(.006,.046,L.g);
      highlight(reflect(-v,n),.064+.101*finish.r+.044*pores.r,.318);
    }
  }else if(kind==387){
    vec3 mulch=tex(carpet,plane*3.116);
    c=vec3(.519+.837*mulch.g+.418*mulch.r);
    c+=vec3(1.817,1.517,1.333)*smoothstep(.69,.789,mulch.b);
    c*=.596+.52*smoothstep(.05,.81,uv.y);
  }else if(kind==388){
    c=vec3(.737+.384*finish.g+.219*finish.b);
    float loss=abrasion*smoothstep(.587,.776,finish.r);
    c+=vec3(1.633,.91,.417)*loss;
    spec=vec3(.039,.036,.032)*pow(1.-facing,3.)*smoothstep(.001,.032,L.g);
    highlight(reflect(-v,n),.121+.11*finish.r,.291);
`

// A canopy needs light from both faces of each blade. Interpolate two
// sets of directional irradiance probes instead of tracing from each tip.
// Weights for switchable banks are combined in linear irradiance space.
function frame(api,x,y,z,height,light,occlusion,radius=0,drop=0){
  const directions=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],up,[0,0,-1]]
  const lobes=[.086,.824].map(h=>directions.map(n=>api.light(x,y,z+h*height,n)))
  const at=(u,d,h)=>[x+u,y+d,z+h]
  function paint(n,h,col,gain=1,leaf=false){
    const t=clamp((h/height-.086)/.738)
    const w=light*gain*(leaf?1-occlusion*.51*(1-t):1)
    const l=[0,0,0],banks=[0,0,0,0]
    for(let i=0;i<6;i++){
      const axis=i>>1,side=i%2?-1:1
      const a=n[axis]*side
      const wr=(a<0?(leaf?.347:.072):leaf?.631:.843)*a*a+(i===4?.211:.004)
      if(wr<.0001)continue
      const low=lobes[0][i],high=lobes[1][i]
      const b=wr*(1-t),u=wr*t
      for(let j=0;j<3;j++)l[j]+=b*low[j]+u*high[j]
      if(low.banks&&high.banks)for(let j=0;j<4;j++)banks[j]+=b*low[1]*low.banks[j]+u*high[1]*high.banks[j]
    }
    const a=col.map((v,i)=>v*w*(l[i]+(leaf?.027:.008)))
    if(lobes[0][0].banks)a.banks=banks.map(r=>r/(l[1]+.0001))
    return a
  }
  function put(q,n,m,u,v,col,g=1){
    // Ease the last few centimetres of an arch into the allotted
    // planting envelope. The crown must never cross a nearby aisle.
    if(radius){
      const d=Math.hypot(q[0],q[1])/radius
      if(d>.842){
        const k=(.842+.154*Math.tanh((d-.842)/.154))/d
        q[0]*=k;q[1]*=k
      }
      if(q[2]<-drop)q[2]=-drop
      if(q[2]>.93*height)q[2]=height*(.93+.069*Math.tanh((q[2]/height-.93)/.069))
    }
    return api.vert(at(...q),n,m,u,v,paint(n,q[2],col,g,m>=380&&m<=383))
  }
  function bar(a,b,r,col,m=388,N=6){
    api.tube(at(...a),at(...b),r,m,paint(up,(a[2]+b[2])*.5,col),N)
  }
  function shadow(u,d,h,width,alpha=.61){
    api.face(at(u-width*.5,d-width*.5,h+.00076),[width,0,0],[0,width,0],up,15,4,[-.236,.236,-alpha])
  }
  function turn(u,d,profile,col,m,N){
    const h=profile.at(-1)[1]||height
    for(let j=0;j<profile.length;j++){
      const [r,t,g=1]=profile[j]
      const [a,b]=profile[Math.max(0,j-1)],[A,B]=profile[Math.min(j+1,profile.length-1)]
      const inv=1/Math.hypot(B-b,a-A)
      for(let i=0;i<=N;i++){
        const theta=tau*i/N,c=Math.cos(theta),s=Math.sin(theta)
        const n=[c*(B-b)*inv,s*(B-b)*inv,(a-A)*inv]
        const id=put([u+r*c,d+r*s,t],n,m,i/N,t/h,col,g)
        if(i&&j)api.quad(id-N-2,id-N-1,id-1,id)
      }
    }
  }
  return {at,put,bar,shadow,turn,quad:api.quad}
}

// Sample each rib forward and across. The transverse axis rolls along
// the blade. A shallow fold raises the flanks above its gutter.
function blade(o,spine,cols,m,col,fold,variant=0){
  const steps=spine.length-1
  for(let i=0;i<=steps;i++){
    const [x,y,z,r,roll,g]=spine[i],a=spine[Math.max(0,i-1)],b=spine[Math.min(i+1,steps)]
    const X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],h=Math.hypot(X,Y)||.00001
    const l=1/Math.hypot(h,Z),c=Math.cos(roll),s=Math.sin(roll)
    const R=[-Y/h,X/h,0],N=[-X*Z*l/h,-Y*Z*l/h,h*l]
    const axis=R.map((v,j)=>v*c+N[j]*s),normal=N.map((v,j)=>v*c-R[j]*s)
    for(let j=0;j<cols;j++){
      const w=j/(cols-1),k=2*w-1
      const q=axis.map((v,a)=>v*r*k+normal[a]*r*Math.abs(k)*fold)
      const n=unit(normal.map((v,a)=>v-axis[a]*Math.sign(k)*fold))
      const id=o.put([x+q[0],y+q[1],z+q[2]],n,m,w,i/steps+variant*2,col,g*(1-.111*Math.abs(k)))
      if(i&&j)o.quad(id-cols-1,id-cols,id-1,id)
    }
  }
}


// The outer rosette curls down over the rim. Younger leaves remain
// erect at the centre, with a second generation at the ends of runners.
function spider(o,random,H,R,detail,drop,variant){
  const n=[16,36,53][detail],steps=[5,9,13][detail]
  const phase=random()*tau
  for(let i=0;i<n;i++){
    const q=(i+random())/n,joint=phase+(i%3)*tau/3
    const a=phase+i*golden+(random()-.5)*1.169,c=Math.cos(a),s=Math.sin(a)
    const root=R*(i%3?.122:.028),lean=(i%3?.167:.052)*R
    const reach=R*(.262+.497*Math.sin(q*2.166))*(.731+.377*random())
    const width=R*(.019+.019*random())
    const arch=H*(.838-.428*q)*(.659+.396*random())*(i%3?.793:1.04)
    const fall=arch*(.058+q*(.27+.301*random()))+drop*q**1.4*(.312+.58*random())
    const curve=1.54+q*(.589+.261*random())
    const bend=(random()-.5)*R*.33,twist=(random()-.5)*2.669
    const col=scale([.118,.245,.063],(.748+.563*random())*(1.16-q*.26))
    const spin=(random()-.5)*.546
    const spine=[]
    for(let j=0;j<=steps;j++){
      const t=j/steps
      const r=R*(.008+.063*q)+reach*(.42*t+.731*t*t)*(1-.202*t**3)
      const w=width*(.649+.472*Math.sin(t*pi))*(1-.976*t**3)
      const d=bend*t*(.847+.319*Math.sin(5.17*t))
      const z=Math.max(-drop,arch*Math.sin(t*curve)-fall*t**2.082)
      const a=root+lean*(1.27*t-.27*t*t)
      spine.push([a*Math.cos(joint)+c*r-s*d,a*Math.sin(joint)+s*r+c*d,z,w,
        spin+t*twist+.083*Math.cos(6.12*t),.507+.634*Math.min(1,t*2.234)])
    }
    blade(o,spine,detail===2?5:3,380,col,.356,variant)
  }
  for(let i=0;i<detail;i++){
    const theta=phase+tau*(.64*i+.188),c=Math.cos(theta),s=Math.sin(theta)
    const length=R*(.761+.109*random())
    let a=[0,0,0]
    for(let j=1;j<=8;j++){
      const t=j/8,d=.052*R*Math.sin(5.5*t)
      const r=length*1.282*(1-Math.cos(1.34*t)),z=H*.387*Math.sin(t*(drop>0?3.09:2.616))-drop*.904*t*t*t
      const b=[c*r-s*d,s*r+c*d,z]
      o.bar(a,b,H*.0029,[.228,.283,.063],20,4)
      a=b
    }
    for(let j=0;j<7;j++){
      const b=theta+j*golden
      const reach=R*(.167+.082*random()),turn=random()*.616
      const spine=[]
      for(let k=0;k<=5;k++){
        const t=k/5,h=reach*(Math.sin(t*2.761)*.615-turn*t*t)
        const r=reach*(.267*t+.722*t*t)
        spine.push([a[0]+r*Math.cos(b),a[1]+r*Math.sin(b),a[2]+h,R*.016*(1-.98*t**3),turn*t,.61+.45*t])
      }
      blade(o,spine,3,380,[.139,.246,.048],.215,variant)
    }
  }
}

function calathea(o,random,H,R,detail){
  const n=[11,17,25][detail],steps=[6,9,12][detail],phase=random()*tau
  for(let i=0;i<n;i++){
    const q=(i+random())/n
    const a=phase+i*golden+(random()-.5)*.578,c=Math.cos(a),s=Math.sin(a)
    const root=R*(.044+.065*random())
    const reach=R*(.273+.657*q)*(.741+.325*random())
    const width=R*(.17+.116*random())*(.56+.484*Math.sin(pi*.815*q))
    const stalk=H*(.447-.219*q)*(.592+.379*random())
    const rise=(H-stalk)*(.694+.287*random())*(1.013-.723*q)
    const curl=(.084+.173*random())*q*H
    const twist=(random()-.5)*.485,roll=(random()-.5)*.712
    const col=scale([.171,.307,.127],(.748+random()*.519)*(1.119-q*.272))
    const bend=(random()-.5)*R*.286
    const point=(r,w,h,b,t,g)=>[r*c-w*s,r*s+w*c,h,b,t,g]
    const spine=[point(root,0,.001,R*.011,roll,.298),point(root+reach*.117,0,stalk*.58,R*.009,roll,.417)]
    for(let j=0;j<=steps;j++){
      const t=j/steps
      const r=root*(1-t)+reach*(.245+.613*t+.139*t*t)
      const z=stalk+rise*t+H*.084*Math.sin(pi*t)-curl*t**2.4
      const w=width*(.038+.962*Math.sin(pi*t**.886)**.729)*(1.027-.166*t)
      spine.push(point(r,bend*t*t,z,w,roll+t*twist+.098*Math.sin(8*t),.567+.498*Math.sin(2.44*t+.19)))
    }
    blade(o,spine,detail?5:3,381,col,.167+.232*random())
  }
}

// A long bed can be planted directly, with an upright cane and a tier
// of long pointed leaves. Spread and height are independent in metres.
function cane(o,random,H,R,detail){
  const phase=random()*tau,n=[15,24,39][detail],steps=[5,8,11][detail]
  const lean=(random()-.5)*R*.241
  o.bar([0,0,0],[lean,0,H*.738],H*.024,[.14,.122,.054],384,6)
  for(let i=0;i<n;i++){
    const q=(i+random())/n,t=phase+i*golden+(random()-.5)*.607
    const c=Math.cos(t),s=Math.sin(t),a=.731-.602*q
    const reach=R*(.511+.451*Math.sin(q*2.68))*(.739+.268*random())
    const length=H*(.238+.096*random())
    const bend=(random()-.5)*R*.231
    const roll=(random()-.5)*.963,tip=.872+.467*random()
    const col=scale([.065,.169,.069],.814+random()*.541)
    const spine=[]
    for(let j=0;j<=steps;j++){
      const t=j/steps
      const r=reach*(.607*t+.383*t*t)
      const side=bend*t*t
      const z=H*a+length*(Math.sin(t*1.727)-tip*(.229+.782*q)*t*t-.157*t**3)
      spine.push([a*lean/.738+c*r-s*side,s*r+c*side,Math.max(H*.013,z),
        R*.071*(.277+.794*Math.sin(t*pi)**.65)*(1-.91*t**4),roll*t,.427+.653*t])
    }
    blade(o,spine,3,382,col,.387)
  }
}

function areca(o,random,H,R,detail){
  const trunks=[2,3,3][detail],fronds=[4,4,6][detail],pairs=[8,10,13][detail]
  const rows=[6,8,11][detail],zones=[6,8,10][detail],facets=[6,8,10][detail]
  const phase=random()*tau
  for(let i=0;i<trunks;i++){
    const angle=phase+i*tau/trunks,c=Math.cos(angle),s=Math.sin(angle)
    const crown=H*(.665-.135*i-.049*random()),lean=R*(.073+.124*random())
    const radius=H*(.009+.004*random())
    // A clump of ringed stems with a slight bow and a new spear at each
    // crown. The leaflets splay from the arching central rib in pairs.
    for(let j=0;j<=zones;j++){
      const t=j/zones,r=radius*(1.236-.492*t+.084*Math.sin(15*t))
      const w=R*.047+lean*(1.28*t-.28*t*t)
      for(let k=0;k<=facets;k++){
        const u=k/facets,a=tau*u,X=Math.cos(a),Y=Math.sin(a)
        const n=unit([X,Y,-(X*c+Y*s)*lean/crown])
        const v=o.put([w*c+r*X,w*s+r*Y,crown*t],n,384,u,t,[.212,.191,.109],.594+.451*t)
        if(k&&j)o.quad(v-facets-2,v-facets-1,v-1,v)
      }
    }
    const root=R*.047+lean
    for(let j=0;j<fronds;j++){
      const a=angle+j*golden+random()*.318,C=Math.cos(a),S=Math.sin(a),q=j/fronds
      const bend=(random()-.5)*R*.248
      const reach=R*(.262+.449*Math.sin(2.73*q))*(.811+.163*random())
      const lift=(H-crown)*(.821-.629*q)
      const drop=H*(.009+.386*q*q)
      const col=scale([.101,.238,.052],(.785+.551*random())*(1.175-.241*q))
      function arc(t){
        const r=reach*(t*.263+t*t*.734),k=bend*t*t
        const z=crown+lift*Math.sin(t*1.689)-drop*t*t*t
        return [root*c+C*r-S*k,root*s+S*r+C*k,z]
      }
      const spine=[]
      for(let k=0;k<rows;k++){
        const t=k/(rows-1)
        spine.push([...arc(t),H*(.0044-.00321*t),bend,.608+.512*t])
      }
      blade(o,spine,3,382,scale(col,1.473),.161)
      for(let k=0;k<pairs;k++)for(const side of [-1,1]){
        const t=.141+.806*(k+.391+.113*side+.156*random())/pairs
        const [x,y,z]=arc(t),p=arc(t-.005),b=arc(t+.005)
        const along=unit(b.map((v,l)=>v-p[l]))
        const len=R*(.306+.117*random())*(.393+.648*Math.sin(t*2.97))
        const width=R*(.0149+.011*random())*(1.327-.584*t)
        const bow=.099+.175*random(),wilt=.284+q*.488+.136*random()
        const twist=(random()-.5)*1.61,roll=side*(.097+.469*random())
        const leaflet=[]
        for(let l=0;l<=detail+3;l++){
          const v=l/(detail+3)
          const u=len*v*(.379+.538*t)
          const d=side*len*v*(.836-.366*t)*(1-.171*v*v)
          const h=len*(bow*Math.sin(v*2.93)-wilt*v*v)
          const w=width*(.171+.861*Math.sin(v*pi)**.57)*(1-.866*v**3)
          leaflet.push([x+u*along[0]-d*S,y+u*along[1]+d*C,z+u*along[2]+h,
            w,roll+twist*v,.785+.419*v])
        }
        blade(o,leaflet,detail?3:2,383,col,.233)
      }
    }
  }
}


export function foliage(api,x,y,z,options={}){
  const {kind='calathea',seed=1,height=.35,spread=.5,light=1,occlusion=.27,drop=0}=options
  const H=Math.max(.021,height),R=Math.max(.023,spread*.5),detail=level(options.detail)
  const o=frame(api,x,y,z,H,light,occlusion,R,drop),r=domesticSeed(seed^0x37b3924a)
  if(kind==='palm')areca(o,r,H,R,detail)
  else if(kind==='spider')spider(o,r,H,R,detail,drop,options.stripe??(seed%9===1?1:0))
  else if(kind==='cane')cane(o,r,H,R,detail)
  else calathea(o,r,H,R,detail)
}

// Large rolled-rim planter, small glazed or unglazed pot with saucer.
// The two lip sections give the inside of a pot the right thickness.
export function pottedPlant(api,x,y,z,options={}){
  const {kind='spider',seed=1,light=1,occlusion=.27}=options
  const detail=level(options.detail),s=Math.max(.04,options.scale??1)
  const palm=kind==='palm',depth=(palm?.363:.218)*s,r=domesticSeed(seed^0x154d138e)
  const o=frame(api,x,y,z,depth,light,occlusion),N=[12,19,29][detail]
  const turned=(rows,col,m)=>o.turn(0,0,rows.map(([a,b,g])=>[a*s,b*s,g]),col,m,N)
  const glazed=options.glaze??(palm||r()>.613)
  const paint=options.color||(palm?bottle:glazed?[.413,.369,.257]:scale(clay,.81+.378*r()))
  const m=glazed?386:385
  if(options.shadow!==false)o.shadow(0,0,0,(palm?.68:.422)*s)
  if(palm){
    turned([[0,.001,.54],[.164,0,.49],[.177,.011],[.179,.026],
      [.173,.033,.64],[.195,.299],[.196,.324],[.213,.331],[.22,.345],
      [.22,.383],[.215,.39],[.197,.39],[.187,.383],[.186,.348,.52]],paint,m)
  }else{
    turned([[0,.001,.4],[.109,.001,.53],[.112,.006],[.132,.012],[.139,.031],
      [.139,.036],[.134,.038],[.131,.034],[.122,.017,.74],[.089,.014,.58],[0,.014,.45]],paint,m)
    turned([[.083,.014,.49],[.087,.018],[.088,.024],[.118,.182],[.12,.191,.59],
      [.13,.194],[.134,.197],[.136,.23],[.134,.235],[.121,.236],
      [.117,.232],[.115,.212,.46]],paint,m)
  }
  const R=palm?.194:.118,h=depth/s
  turned([[R,h+.001,.61],[R*.677,h],[0,h-.001,.78]],soil,387)
  // Milled bark and a little perlite lie on top of the dark mix. Keep
  // these well inside the opening, including on the smallest planter.
  if(detail===2)for(let i=0;i<24;i++){
    const a=tau*r(),u=R*Math.sqrt(r())*.802
    const col=i%5?scale([.191,.094,.048],.62+r()):[.382,.311,.237]
    const b=r()*.0041+.0041
    for(const k of [-1,1])for(const j of [-1,1]){
      const p=[u*Math.cos(a)+b*(j-k*.32),u*Math.sin(a)+b*(k*.63+j*.381),h+.002+k*.001]
      const id=o.put(scale(p,s),up,20,j*.5+.5,k*.5+.5,col)
      if(j===1&&k===1)o.quad(id-3,id-2,id-1,id)
    }
  }
  foliage(api,x,y,z+depth,{kind,seed,light,occlusion,detail,stripe:options.stripe,
    drop:depth*.713,height:(palm?1.633:.647)*s,spread:(palm?1.54:.84)*s})
}

// Flat wrought straps with a return at both ends. The profile lives in
// the radial plane. The broad and thin faces have independent normals.
function strap(o,a,rows,width,thickness){
  const c=Math.cos(a),s=Math.sin(a)
  for(let i=0;i<rows.length;i++){
    const [r,h]=rows[i],[A,B]=rows[Math.max(i-1,0)],[X,Y]=rows[Math.min(rows.length-1,i+1)]
    const e=1/Math.hypot(X-A,Y-B),normal=[(Y-B)*c*e,(Y-B)*s*e,(A-X)*e],side=[-s,c,0]
    for(let k=0;k<4;k++)for(let j=0;j<=1;j++){
      const sign=k>=2?-1:1,axis=k%2?normal:side,n=k%2?side:normal
      const u=(k%2?width:thickness)*.5*sign,w=(j-.5)*(k%2?thickness:width)
      const point=[r*c,r*s,h].map((v,index)=>v+n[index]*u+axis[index]*w)
      const id=o.put(point,scale(n,sign),388,j,i/rows.length,iron)
      if(i&&j)o.quad(id-9,id-8,id-1,id)
    }
  }
}

function ironStand(o,H,s){
  o.shadow(0,0,0,.782*s,.28)
  for(let i=0;i<3;i++){
    const a=pi*(.15+i*2/3),c=Math.cos(a),d=Math.sin(a)
    const b=a+tau/3,C=Math.cos(b),D=Math.sin(b)
    const rows=[[.183,.079],[.201,.055],[.219,.034],[.221,.019],[.216,.009],
      [.207,.003],[.198,.003],[.19,.008],[.186,.015],[.185,.035],
      [.177,.19],[.152,.757],[.149,.795],[.16,.842],[.173,.871],
      [.178,.893],[.177,.909],[.17,.919],[.159,.921],[.151,.917],
      [.147,.904],[.147,.891],[.145,.875]]
    strap(o,a,rows.map(([r,h])=>[r*s,h*H/.757]),.019*s,.005*s)
    o.shadow(.202*c*s,.202*d*s,0,.082*s,.46)
    for(const [z,r] of [[.188*H/.757,.177*s],[H-.011*s,.152*s]]){
      const A=[r*c,r*d,z],B=[r*C,r*D,z]
      const along=unit(B.map((v,k)=>v-A[k]))
      const n=[-along[1],along[0],0]
      const w=.003*s,h=.011*s
      for(const sign of [-1,1]){
        for(const v of [n,up])for(let q=0;q<2;q++)for(let j=0;j<2;j++){
          const cross=v===n?up:n
          const id=o.put((j?B:A).map((u,k)=>u+sign*v[k]*(v===n?w:h)+cross[k]*(q?1:-1)*(v===n?h:w)),
            scale(v,sign),388,j,q,iron)
          if(q&&j)o.quad(id-3,id-2,id-1,id)
        }
      }
      o.bar([r*c,r*d,z],[(r+.005*s)*c,(r+.005*s)*d,z],.0053*s,iron,388,7)
    }
  }
}

// Chamfered lengths of dressed timber. Rotate each rail around its own
// long axis. The diagonals of the folding stool pass beside one another.
function timber(o,a,b,width,depth,col){
  const axis=unit(b.map((v,k)=>v-a[k]))
  const transverse=Math.hypot(axis[1],axis[2])>.01?[1,0,0]:[0,1,0]
  const side=transverse[0]?[0,-axis[2],axis[1]]:[-axis[2],0,axis[0]]
  const e=Math.min(width,depth)*.113
  for(const sign of [-1,1])for(const i of [-1,1])for(const j of [-1,1]){
    const p=(sign===1?b:a).map((v,k)=>v+transverse[k]*j*(width/2-e*.5)+side[k]*i*(depth/2-e*.5))
    const id=o.put(p,scale(axis,sign),29,j*.5+.5,i*.5+.5,col,.776)
    if(i===1&&j===1)o.quad(id-3,id-2,id-1,id)
  }
  for(let j=0;j<=1;j++)for(let i=0;i<=8;i++){
    const q=(i%8)*pi/4+pi/8,c=Math.cos(q),s=Math.sin(q)
    const u=Math.sign(c)*(width/2-(Math.abs(c)<.5?e:0))
    const d=Math.sign(s)*(depth/2-(Math.abs(s)<.5?e:0))
    const p=(j?b:a).map((v,k)=>v+transverse[k]*u+side[k]*d)
    const n=transverse.map((v,k)=>v*c+side[k]*s)
    const id=o.put(p,n,29,i/8,j,col)
    if(i&&j)o.quad(id-10,id-9,id-1,id)
  }
}

function beechStand(o,H,s){
  o.shadow(0,0,0,.701*s,.292)
  const wood=scale(oak,1.211)
  for(const i of [-1,1]){
    for(const j of [-1,1]){
      const x=i*(.132+j*.011)*s,d=j*.154*s
      timber(o,[x,d,.0138*s],[x,-d*.855,H-.02*s],.021*s,.039*s,wood)
      o.shadow(x,d,0,.087*s,.444)
    }
    const p=.156*s*i
    o.bar([p*.941,0,.537*H],[p*1.029,0,.537*H],.008*s,brass,300,9)
    timber(o,[-.136*s,.102*i*s,.193*H],[.136*s,.102*i*s,.193*H],.024*s,.026*s,scale(wood,.82))
  }
  for(let j=0;j<5;j++){
    const d=(j-2)*.066*s
    timber(o,[-.177*s,d,H-.009*s],[.177*s,d,H-.009*s],.061*s,.018*s,scale(wood,.93+.029*j))
  }
}

// Returns the support elevation. A folding stand can hold a plant, a
// pile of books or a seat cushion without changing its local origin.
export function plantStand(api,x,y,z,{kind='iron',scale=1,light=1}={}){
  const s=Math.max(.1,scale),H=(kind==='iron'?.757:.37)*s
  const o=frame(api,x,y,z,H,light,0)
  if(kind==='iron')ironStand(o,H,s)
  else beechStand(o,H,s)
  return z+H
}
