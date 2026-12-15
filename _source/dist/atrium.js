import {crossing} from './atrium-plan.js'
import {bridgeFixtures,rotateWalk} from './atrium-service.js'

// The exchange. Spans hang in a sixteen-storey light well between two
// service lobbies. Even a long look along the galleries stays inside this
// section, so the next room is always out of sight when it loads.
const half=1.64,north=9.5,south=46.5,storey=3.85
function dogleg({r,ri,sign}){
  const A=sign*(6.8+r()*2.1),B=-sign*(7.4+r()*2.34)
  const exit=-sign*(1.2*ri(1,4)),mid=ri(0,1)?28.8:31.2
  const liftX=A-sign*(15.44+r()*2.82)
  const liftY=north+(mid-half-north)*4.5/8
  return {A,B,exit,mid,liftX,liftY}
}
export function planAtrium(ctx){
  const {r,ri,entry,sign,wall,node,depth}=ctx
  const base=dogleg(ctx),{exit}=base
  const plan=crossing(ctx,base,half,north,south)
  const {A,B,mid,liftX,liftY}=plan
  const stops=[
    {type:'atrium',x:A,y:liftY,atX:liftX,atY:liftY,z:-4.15,sign:-sign},
    {type:'vista',x:B+sign*1.04,y:mid,atX:B-sign*75,atY:mid,z:1.55,sign:-sign}
  ]
  const nodeAt=(x,y)=>node(x,y,1.21)
  nodeAt(entry,4.7);nodeAt(A,4.7)
  for(const [x,y] of plan.route||[[A,mid],[B,mid]])nodeAt(x,y)
  nodeAt(B,depth-4.7);nodeAt(exit,depth-4.7)
  const partitions=[]
  function part(x,y,X,Y,z=0,Z=2.76){
    wall(x,y,X,Y,z,Z)
    partitions.push([Math.min(x,X),Math.min(y,Y),z,Math.max(x,X),Math.max(y,Y),Z])
  }
  for(const [x,p,y,k] of [[entry,A,0,1],[exit,B,depth,-1]]){
    const l=Math.min(x,p)-2.11,h=Math.max(x,p)+2.11
    part(l-.24,y,l,y+k*north)
    part(h,y,h+.24,y+k*north)
    part(l,y,x-1.17,y+k*.165)
    part(x+1.17,y,h,y+k*.165)
    part(x-1.17,y,x+1.17,y+k*.165,2.25)
    part(l,y+k*2.85,Math.min(x,p)-1.44,y+k*3.08)
    part(Math.max(x,p)+1.44,y+k*2.85,h,y+k*3.08)
    part(l,y+k*(north-.27),p-1.43,y+k*north)
    part(p+1.43,y+k*(north-.27),h,y+k*north)
    part(p-1.43,y+k*(north-.27),p+1.43,y+k*north,2.32)
  }
  // The clear glass starts above a solid upstand. Keep collision rails
  // low enough that a gaze through a window remains a valid sightline.
  const sides=plan.sides||[
    [A-sign*half,north,A-sign*half,mid-half,8],
    [A+sign*half,north,A+sign*half,mid-half,8],
    [A+sign*half,mid-half,A+sign*half,mid+half,1],
    [A-sign*half,mid-half,B+sign*half,mid-half,6],
    [A+sign*half,mid+half,A-sign*half,mid+half,1],
    [A-sign*half,mid+half,B+sign*half,mid+half,6],
    [B+sign*half,mid-half,B-sign*half,mid-half,1],
    [B-sign*half,mid-half,B-sign*half,mid+half,1],
    [B+sign*half,mid+half,B+sign*half,south,7],
    [B-sign*half,mid+half,B-sign*half,south,7]
  ]
  for(const [x,y,X,Y] of sides)wall(Math.min(x,X)-.04,Math.min(y,Y)-.04,Math.max(x,X)+.04,Math.max(y,Y)+.04,0,.79)
  const lights=[],practicals=[],directions=[]
  for(const [x,p,y,k] of [[entry,A,0,1],[exit,B,depth,-1]]){
    lights.push([x,y+k*1.65,.53],[p,y+k*7.42,.48])
    const count=Math.ceil(Math.abs(x-p)/3)
    for(let i=0;i<=count;i++){
      const dim=count>=3&&i===Math.floor(count*.5)
      lights.push([x+(p-x)*i/count,y+k*4.68,dim?0:i%2?.54:.69,dim?'dead':'light'])
    }
    // The operator enters each lobby from one end and crosses to the
    // opposite opening. Keep a lit direction box on the wall ahead.
    const delta=Math.abs(x-p),from=k>0?x:p,to=k>0?p:x
    if(delta>3.74){
      const v=k>0?north-.27:depth-.165
      directions.push([from,v,Math.sign(to-from)])
      practicals.push([from,v-.27,1.76,.21,1.25,1.13,.77,.94,.18])
    }
    practicals.push([p,y+k*9.39,1.73,.79,.69,.88,1.01,1.2,.37])
  }
  for(const p of plan.stations||[]){
    // The light boxes do double duty as task lighting for the bays.
    for(const dy of [-1.04,1.04])practicals.push([p.outer-1.228*p.d,
      (p.y+p.Y)*.5+dy,1.978,.718,1.117,1.052,.892,.184,.731])
  }
  const spans=plan.spans||[[A,north,A,mid-half,4],[A,mid,B,mid,4],[B,mid+half,B,south,3]]
  const lamps=[]
  for(const [x,y,X,Y,count] of spans){
    for(let i=0;i<count;i++){
      const s=(i+.5)/count,u=x+(X-x)*s,v=y+(Y-y)*s
      const lit=r()>.19
      lamps.push({x:u,y:v,lit,across:y===Y})
      if(lit)practicals.push([u,v,2.677,.91,1.,.976,.77,.41,.19])
    }
  }
  return {exit,door:2.34,custom:{type:'atrium',...plan,sign,partitions,sides,lamps,
    stops,lights,practicals,directions,noAuto:true,blue:r()>.42,tone:r(),stairSide:ri(0,1)?-1:1}}
}

// These surfaces use a cooler daylight basis than the corridors. Haze
// belongs to the deep well alone. The ring of distant windows is still
// actual geometry, with perspective and occlusion from every viewpoint.
export const atriumShader=`
  }else if(kind==100){
    // Worn vinyl composite tile. Traffic has buffed off patches of wax.
    vec2 grid=abs(fract(local.xy/.4572+.5)-.5);
    float seam=max(line(grid.x,.004),line(grid.y,.004));
    float speck=tex(carpet,local.xy*1.23).r;
    float touch=tex(wear,local.xy*vec2(.21,.45)).r;
    float fleck=tex(plaster,local.xy*1.41).r;
    float wax=smoothstep(.22,.74,touch+.12*finish.b);
    c=vec3(.39,.412,.397)*(.36+.51*speck+.45*fleck+.22*finish.g-.28*seam-.25*finish.r);
    polished=(.31+.66*wax)*(1.-.79*seam);
    highlight(reflect(-v,n),.066+.21*(1.-wax),(.06+.19*wax));
    spec+=vec3(.02,.031,.034)*pow(1.-facing,3.);
  }else if(kind==101){
    // Laminated wainscot with faded paint above the handrail.
    float split=line(fract(plane.x/1.218)-.5,.003);
    float rub=tex(wear,plane*vec2(.35,2.4)).r;
    float foot=(1.-smoothstep(.15,.43,P.z));
    float scuffed=foot*(.16+.63*rub)+.49*exp(-abs(P.z-.995)*12.)*rub;
    vec3 paint=mix(vec3(.325,.38,.357),vec3(.72,.687,.604),step(1.146,P.z));
    c=paint*(.71+.28*finish.g+.22*dirt.g-.22*finish.r-.32*split-scuffed);
    c*=1.-.41*exp(-abs(nearEdge)*11.);
    highlight(reflect(-v,n),.22,.061);
  }else if(kind==102){
    float stripe=abs(fract(local.y*58.)-.5);
    float ribs=mix(line(stripe,.22),.44,smoothstep(.14,.66,fwidth(local.y)*58.));
    c=vec3(.056,.067,.062)*(.55+.84*finish.g+.46*dirt.g-.33*ribs);
  }else if(kind>=70&&kind<=76){
    if(kind==71){
      // Rain marks, old cleaning swipes and a dim reflection of the real
      // suspended lamps. Render as glazing after the opaque depth pass.
      vec2 glass=vec2(plane.x,P.z);
      float wash=tex(patina,glass*vec2(.57,.256)+.046*finish.r).r;
      float drip=tex(wear,glass*vec2(2.1,.15)).g;
      float border=1.-smoothstep(.0,.101,edge(.5-box));
      vec3 mirror=reflect(-v,n);
      vec3 glare=sheen(mirror,.047+.028*wash);
      float gleam=clamp(dot(glare,vec3(.276,.565,.159)),0.,1.);
      float frost=.037+.088*border+.29*pow(1.-facing,3.8)+.065*wash*wash+.096*drip*border;
      vec3 tint=mix(vec3(.135,.205,.211),vec3(.617,.754,.734),smoothstep(.46,.79,wash)*.45);
      outColor=vec4(tint+.62*glare,clamp(frost+.31*gleam,.038,.62));
      return;
    }
#ifdef NTW_ATRIUM
    // Someone is opening up the gallery on the far side of the well.
    // The switching runs in banks of three offices. It doubles back one
    // floor up, leaving a single lit bay behind after the breakers fall.
    float shift=0.,powerDown=0.;
    if(background.w>=0.&&abs(background.z)>.5&&abs(P.y-background.y)<2.78&&(kind==70||kind==73||kind==76)){
      float x=(floor(P.x*.46)+.5)/.46;
      float zone=(x-background.x)*background.z;
      float floorNo=floor((P.z+.17)/3.85);
      if(zone> -8.7&&zone<41.3&&floorNo>=-1.&&floorNo<=1.){
        float bank=floor((zone+8.7)/6.522);
        float delay=floorNo==1.?7.51-.49*bank:.31+.938*bank+.71*abs(floorNo);
        float relay=background.w-delay-.21*hash(vec2(x,floorNo));
        float cut=background.w-9.63-.23*bank+.29*floorNo;
        powerDown=smoothstep(.04,.37,cut);
        shift=smoothstep(.01,.38,relay)*(1.-powerDown);
        if(floorNo==0.&&zone>24.&&zone<=26.18)shift+=smoothstep(12.1,12.58,background.w);
      }
    }
    if(kind==70){
      // Precast concrete, form joints, leaching under parapets.
      vec2 cp=vec2(plane.x,P.z);
      vec2 joint=abs(fract(cp/vec2(4.,3.85)+.5)-.5);
      float gap=max(line(joint.x,.0029),line(joint.y,.0036));
      float streak=tex(wear,cp*vec2(.529,.047)).r;
      float grime=smoothstep(.35,.76,streak)*(.27+.67*pow(fract(cp.y*.26+.15),3.));
      c=vec3(.713+.245*finish.g+.127*dirt.b-.212*grime-.321*gap);
      c*=.93+.166*n.z+.059*n.x;
      // Amber spill across the deck, underside of the gallery and rail.
      irradiance+=shift*vec3(.558,.342,.143)*(.27+.67*abs(n.z));
    }else if(kind==72){
      // Buffed composite floor with a shadow band cast by each bay upright.
      vec2 ft=local.xy*1.67;
      vec2 seam=abs(fract(ft+.5)-.5);
      float gx=max(line(seam.x,.004),line(seam.y,.004));
      float mottled=tex(plaster,local.xy*1.45).r;
      float sparkle=tex(carpet,local.xy*.88).g;
      c=vec3(.49+.284*mottled+.26*sparkle+.154*finish.g-.126*gx);
      highlight(reflect(-v,n),.143+.075*finish.b,.097);
      spec+=vec3(.042,.056,.063)*pow(1.-facing,3.);
      if(uv.x>1.5){
        float polish=(.64+.63*mottled)*pow(1.-facing,2.);
        spec+=vec3(.132,.167,.178)*polish*(uv.x-2.);
        float dark=line(uv.y-.263,.042);
        c*=1.-.56*dark;
      }
    }else if(kind==73){
      // A recessed wall of independently occupied service windows. The
      // ceiling lamps are visible through the top of the panes at an angle.
      vec2 p=vec2(P.x*.46,P.z/3.85);
      float seed=hash(floor(p)+floor(P.y*.39));
      vec2 k=fract(p);
      float bay=smoothstep(.04,.052,k.x)*(1.-smoothstep(.942,.954,k.x))
        *smoothstep(.18,.22,k.y)*(1.-smoothstep(.77,.8,k.y));
      float sash=max(line(k.x-.5,.015),line(k.y-.62,.018));
      vec3 glazed=mix(vec3(.037,.053,.064),vec3(.134,.177,.177),seed*.7);
      float lit=max(step(.73,seed)*(1.-powerDown),shift);
      vec3 warm=mix(vec3(.32,.43,.423),vec3(.609,.477,.252),hash(vec2(seed,.17)));
      float blind=.78+.15*cos(k.y*94.)*(1.-smoothstep(.009,.058,fwidth(k.y)));
      glazed=mix(glazed,warm*blind*(.71+.46*k.y),lit);
      glazed+=vec3(.83,.79,.611)*line(k.y-.699+.045*v.z,.039)*lit;
      glazed+=vec3(3.54,1.98,.528)*shift*(.82+.38*seed)*blind*(.36+k.y);
      c=mix(vec3(.247,.246,.197)*(.8+.34*finish.r),glazed*(1.-.77*sash),bay);
      c*=1.-.48*smoothstep(.51,1.,k.y);
    }else if(kind==74){
      c=vec3(.94+.11*finish.b);
      c*=1.-.20*line(edge(.5-box)-.033,.012);
    }else if(kind==75){
      vec2 grid=abs(fract(P.xy*vec2(.28,.59)+.5)-.5);
      float frame=max(line(grid.x,.012),line(grid.y,.019));
      float frost=tex(wear,P.xy*.042).b;
      c=vec3(1.+.21*frost-.896*frame);
    }else{
      c=vec3(.69+.19*finish.g+.157*dirt.b+.07*n.z-.081*n.y);
      irradiance+=shift*vec3(.39,.21,.068);
    }
    // Diffuse roof light dies towards the bottom of the shaft.
    float air=1.-exp(-.0095*max(0.,dist-6.)-.00016*dist*dist);
    vec3 mist=vec3(.357,.434,.486)*(.38+1.54*smoothstep(-29.,32.,P.z));
    c=mix(c*irradiance,mist,air);
    irradiance=vec3(1.);
#endif
`

const up=[0,0,1],down=[0,0,-1]
const mul=(v,s)=>v.map(x=>s*x)
const steel=[.113,.13,.129],coal=[.039,.041,.039],concrete=[.459,.461,.419]
const light=[1.69,1.63,1.34],cream=[.61,.62,.571],bronze=[.212,.167,.118]
export function buildAtrium(room,api){
  const {face,tube,rand,vert,quad}=api
  const {entry,exit,depth}=room
  const {A,B,mid,sign,liftX,liftY,partitions,sides,lamps,blue,tone,stairSide}=room.custom
  const accent=blue?[.065,.149,.158]:[.241,.085,.044]
  // Every face gets an explicit colour. Avoid applying the ceiling cut-off
  // used by normal rooms to the exposed undersides of elevated structures.
  function flat(x,y,z,X,Y,m,c,n=1,scale=512){
    face([x,y,z],[X-x,0,0],[0,Y-y,0],n>0?up:down,m,scale,c)
  }
  function side(x,y,z,X,Y,Z,m,c,n=1){
    const norm=x===X?[n,0,0]:[0,n,0]
    face([x,y,z],[X-x,Y-y,0],[0,0,Z-z],norm,m,512,c)
  }
  function block(x,y,z,X,Y,Z,m,c){
    if(X<x)[x,X]=[X,x]
    if(Y<y)[y,Y]=[Y,y]
    if(Z<z)[z,Z]=[Z,z]
    flat(x,y,Z,X,Y,m,c)
    flat(x,y,z,X,Y,m,mul(c,.68),-1)
    side(x,y,z,x,Y,Z,m,mul(c,.94),-1)
    side(X,y,z,X,Y,Z,m,mul(c,.94),1)
    side(x,y,z,X,y,Z,m,c,-1)
    side(x,Y,z,X,Y,Z,m,c,1)
  }
  // Light wells are bounded at both ends by an overexposed haze;
  // there is no black void, even when looking straight down the axis.
  const length=131,bottom=-30.8,top=30.8
  const haze=[.359,.437,.461],soffit=[.128,.162,.178]
  for(const s of [-1,1])side(s*length,north,bottom,s*length,south,top,76,haze,-s)
  flat(-length,north,bottom,length,south,70,[.057,.069,.069])
  flat(-length,north,top,length,south,75,[1.46+tone*.46,1.91,2.14],-1)
  // Daylight trusses, repeated every two structural bays.
  for(let x=-126;x<=126;x+=12){
    block(x-.211,north,top-3.48,x+.211,south,top-3.05,70,concrete)
    block(x-.162,north,top-.24,x+.162,south,top,70,concrete)
    for(let i=0;i<8;i++){
      const y=north+i*4.625,z=i%2?top-.19:top-3.17
      tube([x,y,z],[x,y+4.625,i%2?top-3.17:top-.19],.106,76,steel,4)
    }
  }
  // Two long banks of weathered galleries with recessed windows, projecting
  // slab edges, actual soffits and railings that occlude the panes in parallax.
  for(const [y,s,doorway] of [[north,1,A],[south,-1,B]]){
    const front=y+s*2.7
    for(let j=-8;j<8;j++){
      const z=j*storey,c=mul(concrete,.38+.92*(j+8)/16)
      const ranges=j===0?[[-length,doorway-half],[doorway+half,length]]:[[-length,length]]
      for(const [x,X] of ranges){
        side(x,y,z,X,y,z+storey,73,mul(cream,.51+j*.025+.155*rand()),s)
        if(j!==-8)flat(x,y,z,X,front,70,mul(c,.59))
        flat(x,y,z+.004+storey-.32,X,front,70,mul(c,.318),-1)
        side(x,front,z-.32,X,front,z+.75,70,c,s)
        side(x,front+s*.009,z+.62,X,front+s*.009,z+.718,76,mul(accent,1+j*.035),s)
        side(x,front-s*.04,z+.75,X,front-s*.04,z+1.06,76,mul(c,.23),-s)
        side(x,front+s*.042,z+1.052,X,front+s*.042,z+1.137,76,steel,s)
        for(let i=Math.ceil(x/6)*6;i<X-1;i+=6){
          const h=front-s*.57
          side(i,front,z+.75,i+.065,front,z+1.09,76,steel,s)
          if(rand()>.36){
            side(i+1.2,h,z+3.379,i+2.86,h,z+3.511,76,mul(light,.37+.92*rand()),s)
          }
        }
      }
      if(!j){
        // Extend across the gallery void above the revolving bridge doors.
        side(doorway-half,y,2.76,doorway+half,y,storey,70,c,s)
        side(doorway-half,front,2.97,doorway+half,front,storey-.32,70,c,s)
      }
    }
    for(let x=-126;x<=126;x+=6){
      if(Math.abs(x-doorway)<2.07)continue
      block(x-.32,front-s*.64,bottom,x+.32,front+s*.19,top,70,mul(concrete,.71))
      side(x-.162,front+s*.202,bottom,x+.162,front+s*.202,top,76,mul(steel,1.14),s)
    }
  }
  // Multiple parallel skywalks cross between the galleries. Aligned seams,
  // concrete encased columns and occasional overhead braces break the rhythm.
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const x=s*(25.9+i*21+rand()*2.2)
    const w=2.12+i%2*.214
    for(const a of [-1,1])block(x-.59,28+a*11-.59,bottom,x+.59,28+a*11+.59,top,70,mul(concrete,.65))
    const fault=room.custom.anomaly
    const tilted=fault?.kind==='sideBridge'&&s===-sign&&i<2
    for(let j=-7;j<8;j++){
      const extra=tilted&&i===0&&Math.abs(j)===1
      if(!extra&&((j+2*i)%3||j===0||rand()<.11))continue
      const z=j*storey,c=mul(concrete,.41+(j+7)*.043)
      function passage(){
        // Seat the slab ends inside the galleries, behind the fascia.
        block(x-w,north+2.58,z-.485,x+w,south-2.58,z,70,c)
        block(x-w,north+2.58,z+2.99,x+w,south-2.58,z+3.18,70,c)
        for(const dir of [-1,1]){
          const a=x+dir*w
          side(a,north+2.7,z,a,south-2.7,z+.76,70,c,dir)
          side(a,north+2.7,z+.76,a,south-2.7,z+1.02,76,mul(accent,.72),dir)
          if(i<2){
            for(let k=0;k<11;k++){
              const t=north+2.7+k*2.85
              side(a,t,z+1.02,a,t+.135,z+2.99,76,mul(steel,1.32),dir)
              if(rand()>.46)side(a-dir*.22,t+.87,z+2.83,a-dir*.22,t+2.04,z+2.968,76,mul(light,.84),dir)
            }
          }
        }
        for(const k of [-1,1])for(const dir of [-1,1]){
          tube([x+dir*w*.8,28+11*k,z-.4],[x+dir*w*.8,28+6*k,z-1.6],.103,76,steel,4)
          tube([x+dir*w*.8,28,z-.4],[x+dir*w*.8,28+6*k,z-1.6],.103,76,steel,4)
        }
      }
      if(tilted)rotateWalk(api,passage,x,z+1.36,fault.d)
      else passage()
    }
  }
  // A pair of switchback fire escapes. The treads meet a real landing at
  // both ends, joined on the inboard side to the gallery at every storey.
  for(const [x,y,k] of [[stairSide*18.4,south-2.7,-1],[-stairSide*36,north+2.7,1]]){
    const deck=mul(concrete,.77)
    for(let j=-6;j<=5;j++){
      const z=j*storey
      block(x-4.46,y,z-.19,x-2.97,y+3.75*k,z,70,deck)
      block(x+3,y,z+1.734,x+4.49,y+3.75*k,z+storey*.5,70,deck)
      for(const dir of [1,-1]){
        const lo=z+(dir===1?0:storey*.5)
        const back=y+(dir===1?.71:2.08)*k
        const rise=storey*.5/18,width=1.34
        const tread=[.364,.363,.346]
        for(let i=0;i<18;i++){
          const a=x+(i/3-3)*dir,b=a+dir/3,h=lo+(i+1)*rise
          flat(a,back,h,b,back+k*width,70,tread)
          side(a,back,h-rise,a,back+k*width,h,70,mul(tread,.58),-dir)
          side(a,back+k*width,h-.27,b,back+k*width,h,70,deck,k)
        }
        const u=x-dir*3,v=x+dir*3,Z=lo+storey*.5
        for(const lateral of [0,width]){
          const by=back+k*lateral
          tube([u,by,lo-.06],[v,by,Z-.06],.113,76,steel,4)
          tube([u,by,lo+.91],[v,by,Z+.91],.044,76,steel,4)
          for(let n=0;n<5;n++){
            const px=u+dir*n*1.5,h=lo+n*storey/8
            side(px,by,h,px+.047,by,h+.91,76,steel,k)
          }
        }
      }
      for(const [a,b,h] of [[x-4.46,x-3,z],[x+3,x+4.49,z+storey*.5]]){
        side(a,y+3.75*k,h,b,y+3.75*k,h+1.04,70,deck,k)
      }
    }
    for(const a of [x-4.19,x+4.19])block(a-.19,y+3.34*k,bottom,a+.19,y+3.71*k,6*storey,70,concrete)
  }
  // Opposite the first window, two glazed lifts travel on steel tracks.
  // The farther car remains parked six levels below. Only the near car
  // receives material 74 and the resulting rigid displacement.
  for(let i=0;i<2;i++){
    const y=liftY-i*3.59,x=liftX-sign*2.57
    block(x,y-1.82,bottom,x-sign*2.65,y+1.82,top,70,mul(concrete,.632))
    for(const d of [-1,1]){
      const line=y+1.64*d
      block(x,line-.094,bottom,liftX,line+.094,top,76,steel)
      block(liftX,line-.127,bottom,liftX+.158*sign,line+.127,top,76,mul(steel,1.4))
      block(x+.04*sign,y+1.04*d,bottom,x+.17*sign,y+1.08*d,top,76,coal)
    }
    for(let j=-7;j<8;j++){
      const z=j*storey
      block(x,y-1.64,z-.31,x+sign*.44,y+1.64,z,76,steel)
      block(liftX+.013*sign,y-1.7,z-.29,liftX+.177*sign,y+1.7,z-.107,76,steel)
      side(x+sign*.01,y-1.08,z,x+sign*.01,y+1.08,z+2.54,76,mul(coal,.69),sign)
      if(i){
        // Access to the towers from the galleries.
        block(x-2.57*sign,north+2.7,z-.31,x-3.99*sign,y+5.25,z,70,mul(concrete,.68))
        block(x-3.99*sign,north+2.7,z,x-3.84*sign,y+5.25,z+.91,70,concrete)
      }
    }
    const z=i?-23.1:-5.4,m=i?76:74,X=liftX-.171*sign
    block(x+.18*sign,y-1.504,z-.29,X,y+1.504,z,m,steel)
    block(x+.18*sign,y-1.504,z+2.57,X,y+1.504,z+2.84,m,steel)
    const lit=i?mul(concrete,.36):[.978,.576,.25]
    side(x+sign*.246,y-1.48,z,x+sign*.246,y+1.48,z+2.57,m,lit,sign)
    for(let p=-2;p<=2;p++){
      const a=y+p*.616
      side(x+sign*.291,a,z,x+sign*.291,a+.039,z+2.53,m,bronze,sign)
    }
    for(const d of [-1,1]){
      const a=y+1.498*d
      side(x+.184*sign,a,z,X,a,z+2.57,m,mul(lit,.62),d)
      block(X,a-.049,z,X+sign*.073,a+.049,z+2.57,m,steel)
    }
    flat(x+.18*sign,y-1.487,z+2.551,X,y+1.487,m,i?steel:[2.76,1.76,.7],-1)
    side(X,y-1.5,z,X,y+1.5,z+.568,m,mul(accent,1.53),sign)
    side(X,y-1.5,z+.861,X,y+1.5,z+.958,m,steel,sign)
    side(X,y-1.5,z+2.23,X,y+1.5,z+2.533,m,i?coal:[3.02,1.83,.87],sign)
    for(const u of [-.694,.694]){
      for(const [lo,hi] of [[.568,.861],[.958,2.23],[2.533,2.57]])
        side(X,y+u,z+lo,X,y+u+.067,z+hi,m,steel,sign)
    }
    for(const u of [-.71,.71])block(X-.13*sign,y+u-.034,z+2.84,X-.184*sign,y+u+.034,top+6,m,coal)
  }

  // Spanning decks and waiting rooms share a non-overlapping floor.
  const decks=room.custom.decks
  const pitch=decks?.161:.14
  for(const [x,y,X,Y] of decks||[[A-half,north,A+half,mid-half],[Math.min(A,B)-half,mid-half,Math.max(A,B)+half,mid+half],[B-half,mid+half,B+half,south]]){
    for(const [z,Z] of [[-.492,-.003],[2.77,3.124]]){
      if(decks){
        flat(x,y,Z,X,Y,70,concrete)
        flat(x,y,z,X,Y,70,mul(concrete,.68),-1)
      }else block(x,y,z,X,Y,Z,70,concrete)
    }
    // Fine-grained floor and corrugated ceiling, fixed atmospheric fill
    // mixed with spot light from the suspended fittings.
    const vertical=Y-y>X-x
    const nx=Math.ceil((X-x)/pitch),ny=Math.ceil((Y-y)/pitch)
    // Bake the narrow bands of diffuse shadow cast by the mullions. A
    // generous penumbra is appropriate for the large roof light overhead.
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=x+(X-x)*i/nx,v=y+(Y-y)*j/ny
      let sky=0,gap=20,reflected=0
      for(const [a,b,c,d,p] of sides){
        const across=b===d
        const reach=across?((u-a)/(c-a)):((v-b)/(d-b))
        if(reach<-.02||reach>1.02)continue
        const q=across?Math.abs(v-b):Math.abs(u-a)
        if(q>3.64)continue
        gap=Math.min(gap,q)
        const shadow=(reach*p-Math.round(reach*p))*Math.hypot(c-a,d-b)/p
        const spill=.84*Math.exp(-.32*q*q)*(1-Math.exp(-2.87*q))
        const post=.47*Math.exp(-shadow*shadow/(.018+.046*q*q))
        sky+=spill*(1-post)
        reflected+=spill*(1-1.6*post)
      }
      let incandescent=0
      for(const l of lamps)if(l.lit){
        const q=(u-l.x)**2+(v-l.y)**2
        if(q<29)incandescent+=.243/(1+q*.261)
      }
      const ao=1-.52*Math.exp(-gap*6.4)
      const energy=[.069+.233*sky+incandescent,.079+.286*sky+.966*incandescent,.09+.315*sky+.776*incandescent]
      const a=vert([u,v,0],up,72,2+Math.min(1,reflected),Math.min(2,gap),mul(energy,ao))
      if(i&&j)quad(a-nx-2,a-nx-1,a-1,a)
    }
    flat(x,y,2.76,X,Y,2,null,-1,.263)
    const n=Math.floor((vertical?Y-y:X-x)/.61)
    for(let i=0;i<n;i++){
      const v=i/n
      if(vertical)flat(x,y+v*(Y-y),2.746,X,y+v*(Y-y)+.022,76,steel,-1)
      else flat(x+v*(X-x),y,2.746,x+v*(X-x)+.022,Y,76,steel,-1)
    }
  }
  // A single continuous steel post owns each corner, including where
  // a picture window and a regular bay meet with different sill heights.
  const posts=new Set()
  for(const [x,y,X,Y,count,inward] of sides){
    const vertical=x===X,picture=count===1
    if(decks)for(const [z,Z] of [[-.492,-.003],[2.77,3.124]])
      side(x,y,z,X,Y,Z,70,vertical?mul(concrete,.94):concrete,-inward)
    const length=vertical?Math.abs(Y-y):Math.abs(X-x)
    const r=vertical?Math.sign(Y-y):Math.sign(X-x)
    function cuboid(a,b,z,Z,halfWidth,m,c,offset=0){
      if(vertical)block(x+offset-halfWidth,y+r*a,z,x+offset+halfWidth,y+r*b,Z,m,c)
      else block(x+r*a,y+offset-halfWidth,z,x+r*b,y+offset+halfWidth,Z,m,c)
    }
    for(const [u,v] of [[x,y],[X,Y]]){
      const key=u+','+v
      if(posts.has(key))continue
      posts.add(key)
      block(u-.096,v-.096,0,u+.096,v+.096,2.76,40,steel)
      block(u-.156,v-.156,2.57,u+.156,v+.156,2.758,76,steel)
      block(u-.156,v-.156,0,u+.156,v+.156,.17,76,steel)
    }
    const sill=picture?.373:.687
    const rail=(z,Z,width,m,c)=>{
      const inset=width>.096?.102:.046
      cuboid(inset,length-inset,z,Z,width,m,c)
    }
    rail(0,sill,.081,70,concrete)
    rail(0,.143,.104,76,steel)
    rail(.143,.163,.104,76,bronze)
    rail(sill-.022,sill+.016,.118,76,coal)
    rail(sill+.016,sill+.048,.141,40,steel)
    rail(2.581,2.755,.133,76,steel)
    if(!picture){
      rail(2.332,2.41,.054,40,steel)
      rail(2.413,2.45,.055,76,coal)
    }
    // Extruded window frames with rebates, gasket and lower drain slots.
    for(let i=0;i<count;i++){
      const p=length*i/count
      if(i>0){
        cuboid(p-.061,p+.061,sill,2.739,.043,76,coal)
        cuboid(p-.046,p+.046,sill+.038,2.718,.077,40,steel)
        cuboid(p-.017,p+.017,sill+.042,2.718,.082,76,mul(steel,1.52))
      }
      const a=p+.051,b=length*(i+1)/count-.051
      for(const [z,Z] of (picture?[[sill+.041,2.6]]:[[sill+.041,2.341],[2.43,2.6]])){
        side(vertical?x:x+a*r,vertical?y+a*r:y,z,vertical?X:x+b*r,vertical?y+b*r:Y,Z,71,cream)
        if(z>2)continue
        if(!picture){
          // Safety dots sit just below normal eye level and are only
          // obvious at close range. No marks on the panorama panes.
          const count=Math.floor((b-a)/.145)
          for(let k=0;k<count;k++){
            const t=a+(k+.5)*(b-a)/count,u=t+.014
            side(vertical?x:x+r*t,vertical?y+t*r:y,1.184,vertical?X:x+r*u,vertical?y+r*u:Y,1.199,76,mul(cream,.73))
          }
        }
      }
      // Framed transoms and a low handrail fastened to each upright.
      if(!picture){
        const offset=inward||(vertical?(Math.abs(x-A)<2?Math.sign(A-x):Math.sign(B-x)):Math.sign(mid-y))
        const axis=(t,h)=>vertical?[x+.201*offset,y+t*r,h]:[x+t*r,y+.201*offset,h]
        tube(axis(p,.815),axis(b+.05,.815),.032,31,steel,8)
        cuboid(p-.024,p+.024,.748,.78,.089,40,steel,.131*offset)
      }
    }
    for(const z of [.008,2.728]){
      rail(z,z+.016,.151,76,coal)
    }
  }
  for(const {x,y,lit,across} of lamps){
    const u=across?.738:.177,v=across?.177:.738
    block(x-u,y-v,2.642,x+u,y+v,2.733,40,steel)
    for(const s of [-1,1]){
      const dx=across?0:s*.084,dy=across?s*.084:0,hw=across?.682:.061,hh=across?.061:.682
      flat(x+dx-hw,y+dy-hh,2.639,x+dx+hw,y+dy+hh,21,lit?light:mul(cream,.18),-1)
    }
    // A soft ramp of light on the painted metal lip underneath each lamp.
    block(x-u-.012,y-v-.015,2.647,x+u+.012,y+v+.015,2.682,76,lit?cream:steel)
  }

  if(decks)bridgeFixtures(room,api,{flat,block,side,steel,cream,coal,bronze})

  // Service lobbies. Carry the steel crash rails through the door jambs.
  for(const [x,y,dir] of room.custom.directions){
    const white=[1.29,1.27,.99],amber=[1.58,.88,.12]
    block(x-1.026,y-.128,1.404,x+1.026,y+.004,2.046,40,steel)
    block(x-1.002,y-.144,1.425,x+1.002,y-.127,2.025,20,[.018,.044,.058])
    // Light box with a recessed divider, aircraft and directional arrow.
    const box=(a,z,b,Z,c)=>side(x+dir*a,y-.147,z,x+dir*b,y-.147,Z,21,c,-1)
    box(-.961,1.462,-.431,1.989,[.043,.201,.233])
    const stroke=(a,z,b,Z,w,c)=>{
      const scale=w*.5/Math.hypot(b-a,Z-z),dx=(Z-z)*scale,dz=(a-b)*scale
      face([x+dir*(a-dx),y-.149,z-dz],[dir*(b-a),0,Z-z],[dir*dx*2,0,dz*2],[0,-1,0],21,2,c)
    }
    // Top view of an aeroplane and a luggage pictogram.
    stroke(-.695,1.544,-.695,1.941,.053,white)
    for(const s of [-1,1]){
      stroke(-.695,1.798,-.695+s*.201,1.68,.052,white)
      stroke(-.695,1.589,-.695+s*.09,1.544,.029,white)
    }
    box(-.27,1.56,.116,1.81,white)
    box(-.156,1.81,-.13,1.872,white);box(-.027,1.81,-.001,1.872,white)
    box(-.156,1.862,-.001,1.889,white)
    for(const a of [-.202,.034])side(x+dir*a,y-.15,1.56,x+dir*(a+.019),y-.15,1.81,20,coal,-1)
    box(.237,1.454,.242,1.988,steel)
    box(.356,1.681,.863,1.762,amber)
    for(const k of [-1,1])stroke(.866,1.72,.682,1.72+k*.18,.079,amber)
    for(const a of [-.978,.978])for(const z of [1.451,1.998])
      tube([x+a,y-.145,z],[x+a,y-.153,z],.007,42,cream,6)
  }
  for(const [x,y,z,X,Y,Z] of partitions){
    for(const [p,n] of [[x,-1],[X,1]]){
      // A partition terminating against a parallel face has no exposed cap.
      if(partitions.some(([l,b,h,r,t,H])=>(n<0?r:l)===p&&b<=y&&Y<=t&&h<=z&&Z<=H))continue
      face([p,y,z],[0,Y-y,0],[0,0,Z-z],[n,0,0],101,.216)
      if(z===0){
        side(p+n*.006,y,.04,p+n*.006,Y,.146,76,steel,n)
        side(p+n*.007,y,1.124,p+n*.007,Y,1.211,76,accent,n)
        side(p+n*.007,y,1.225,p+n*.007,Y,1.245,76,accent,n)
      }
    }
    for(const [p,n] of [[y,-1],[Y,1]]){
      // The gallery window wall fills this plane outside the bridge
      // opening. Clip the outward lobby finish and its rails to the reveal.
      const centre=p===north?A:p===south?B:null
      const left=centre===null?x:Math.max(x,centre-half)
      const right=centre===null?X:Math.min(X,centre+half)
      if(right<=left)continue
      face([left,p,z],[right-left,0,0],[0,0,Z-z],[0,n,0],101,.216)
      if(z===0){
        side(left,p+n*.006,.04,right,p+n*.006,.146,76,steel,n)
        side(left,p+n*.007,1.124,right,p+n*.007,1.211,76,accent,n)
        side(left,p+n*.007,1.225,right,p+n*.007,1.245,76,accent,n)
      }
    }
    if(z>0)flat(x,y,z,X,Y,40,steel,-1)
  }
  for(const [x,p,y,k] of [[entry,A,0,1],[exit,B,depth,-1]]){
    const l=Math.min(x,p)-2.11,h=Math.max(x,p)+2.11
    flat(l,y,0,h,y+k*north,100,null,1,.175)
    // Recessed dirt trap in a narrow metal frame. No raised step.
    const join=y+k*8.15
    flat(p-1.17,join-.787,.003,p+1.17,join+.787,42,steel)
    flat(p-1.142,join-.756,.004,p+1.142,join+.756,102,null,1,.14)
    flat(l,y,2.76,h,y+k*north,2,null,-1,.33)
    // A return grille in the otherwise empty vestibule and service
    // cabinet next to the pressurised fire doors.
    const inset=Math.sign(x-p)
    const panel=(inset>0?h:l)+inset*.005
    const a=panel-.046*inset
    block(panel,y+k*3.2,.26,a,y+k*6.17,.82,40,steel)
    block(a,y+k*3.27,.311,a-.033*inset,y+k*6.1,.756,40,coal)
    for(let j=0;j<12;j++)block(a,y+k*3.27,.311+j*.035,a-.043*inset,y+k*6.1,.321+j*.035,40,steel)
    for(let j=0;j<4;j++)block(a,y+k*(3.25+j*.95),.312,a-.055*inset,y+k*(3.31+j*.95),.761,40,steel)
    const edge=y+k*(north-.29)
    for(const a of [-1,1]){
      block(p+1.452*a,edge,0,p+1.378*a,edge-.128*k,2.386,40,steel)
      block(p+1.389*a,edge-.012*k,0,p+1.336*a,edge-.111*k,2.361,76,coal)
      // Open swing door leaves parallel to the travel direction.
      const u=p+1.31*a
      // Vision panel cut through the leaf, with mechanically retained
      // glazing and narrow gaskets on both faces.
      const leaf=(s,t,z,Z)=>block(u,edge-k*s,z,u+.061*a,edge-k*t,Z,40,mul(steel,1.49))
      leaf(.016,1.28,.035,1.214)
      leaf(.016,1.28,2.079,2.289)
      leaf(.016,.184,1.214,2.079)
      leaf(1.105,1.28,1.214,2.079)
      const glass=u+.03*a
      side(glass,edge-.181*k,1.209,glass,edge-1.11*k,2.084,71,cream,a)
      for(const f of [-1,1]){
        const v=u+(f>0?.061*a:0),d=f*a
        const part=(s,t,z,Z,r,R,m,c)=>block(v+d*r,edge-k*s,z,v+d*R,edge-k*t,Z,m,c)
        for(const [t,T] of [[.148,.18],[1.109,1.141]])part(t,T,1.18,2.112,0,.026,40,cream)
        for(const [z,Z] of [[1.18,1.211],[2.081,2.112]])part(.18,1.109,z,Z,0,.026,40,cream)
        for(const t of [.18,1.1])part(t,t+.009,1.21,2.082,-.032,.023,20,coal)
        for(const z of [1.211,2.072])part(.189,1.1,z,z+.009,-.032,.023,20,coal)
        part(.016,1.264,.036,.302,0,.011,42,steel)
        part(.067,.321,2.164,2.261,0,.066,40,steel)
        if(f===-1){
          for(const j of [.14,1.143])part(j-.063,j+.063,.923,1.058,0,.117,40,coal)
          part(.088,1.203,.946,1.042,.073,.139,40,mul(steel,.592))
          part(.126,1.167,.967,1.022,.076,.154,42,cream)
        }else{
          for(const z of [.85,1.154])tube([v,edge-1.167*k,z],[v+d*.083,edge-1.167*k,z],.018,43,steel)
          tube([v+d*.083,edge-1.167*k,.843],[v+d*.083,edge-1.167*k,1.164],.02,43,steel)
        }
      }
      for(const z of [.16,.914,2.01])
        tube([u+.065*a,edge-.046*k,z],[u+.065*a,edge-.046*k,z+.149],.022,43,steel)
    }
    block(p-1.45,edge+.01*k,2.297,p+1.45,edge-.14*k,2.396,40,steel)
    block(p-.38,edge+.028*k,2.41,p+.38,edge-.178*k,2.598,40,coal)
    // Inset backlit EXIT stencil, legible from the push side.
    side(p-.346,edge-.18*k,2.427,p+.346,edge-.18*k,2.581,21,[.025,.233,.123],-k)
    const strokes=[
      [0,0,0,1],[0,1,.72,1],[0,.5,.56,.5],[0,0,.72,0],
      [1,1,1.74,0],[1,0,1.74,1],[2.13,0,2.13,1],[2.52,1,3.32,1],[2.92,1,2.92,0]]
    for(const [a,b,c,d] of strokes){
      const w=.103,t=.011/Math.hypot(c-a,d-b),u=t*(d-b),v=t*(a-c)
      face([p+k*((a-1.66)*w-u),edge-.182*k,2.451+w*b-v],
        [k*(c-a)*w,0,(d-b)*w],[2*u*k,0,2*v],[0,-k,0],21,1,[1.41,1.54,1.17])
    }
    for(const q of [-1,1])flat(p-1.464,edge+k*(.186+q*.029),.008,p+1.464,edge+k*(.204+q*.029),76,steel)
    // Fire cabinet, service handles and keyed latch on the blank end wall.
    const u=p-1.92*Math.sign(p-x)
    if(Math.abs(x-p)>3.84){
      block(u-.36,edge+.028*k,.384,u+.36,edge-.134*k,1.402,40,steel)
      block(u-.32,edge-.132*k,.419,u+.32,edge-.19*k,1.372,40,[.36,.063,.029])
      const X=u+.233
      block(X,edge-.188*k,.775,X+.037,edge-.23*k,1.039,31,coal)
      side(u-.236,edge-.194*k,1.043,u+.118,edge-.194*k,1.249,20,cream,-k)
      for(let j=0;j<3;j++)side(u-.205,edge-.196*k,1.093+j*.041,u+.063,edge-.196*k,1.105+j*.041,20,coal,-k)
      for(let j=0;j<4;j++)side(u-.227,edge-.192*k,.52+j*.04,u+.226,edge-.192*k,.538+j*.04,76,coal,-k)
    }
  }
}
