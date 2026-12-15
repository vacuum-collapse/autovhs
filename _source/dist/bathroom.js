import {bathVanity,vanityShader} from './vanity.js'
import {plumbingShader,bathPlumbing} from './plumbing.js'
import {bathroomLayout,tileShader,bathPassages,bathEnvelope,bathNiche} from './washroom.js'
import {planBaths} from './bath-plan.js'
import {fittedBath,showerShader} from './bath-service.js'
// Jack-and-Jill bathrooms. Every door on the far side is the same door
// from the other side. The floor and bath panels share a local tile datum.
export function planBathroom(ctx){
  const {entry,node,wall,depth,r,ri,profile,H}=ctx
  if(profile&&!profile.original)return planBaths(ctx)
  const density=profile?.density??.51,odd=profile?.weirdness??.44
  const side=Math.abs(entry)>2?Math.sign(entry):r()<.5?-1:1
  const c=Math.max(-3.33,Math.min(3.33,entry-.82*side+(r()-.5)*5.8))
  const half=2.1+.36*r(),lane=.975+.13*r()
  const a=4.46+.76*r(),b=depth-3.13-r()
  const count=odd>.61||r()<.34?4:3
  const tone=profile?.family!=null?profile.family%4:ri(0,3)
  const focus=odd>.71&&r()<.65?1:0
  const gates=[],bays=[],lights=[],practicals=[],stops=[]
  const lo=Math.min(c-half,entry-1.42),hi=Math.max(c+half,entry+1.42)
  wall(lo-.11,.015,lo,a)
  wall(hi,.015,hi+.11,a)
  const first=c+side*lane
  if(Math.abs(entry-first)>.34){
    node(entry,a*.49,.96)
    node(first,a*.49,.96)
  }
  lights.push([entry,a*.47,.52])
  if(Math.abs(entry-first)>2.17)lights.push([first,a*.48,.44])
  const width=1.56+.11*r()
  let prev
  for(let i=0;i<=count;i++){
    const s=i%2?-side:side,x=c+s*lane
    const y=a+i*(b-a)/count+(i>0&&i<count?(r()-.5)*.81:0)
    wall(i?c-half:lo,y,x-width*.5,y+.156)
    wall(x+width*.5,y,i?c+half:hi,y+.156)
    wall(x-width*.5,y,x+width*.5,y+.156,2.139,H)
    gates.push({x,y})
    if(i){
      const start=prev.y+.156,end=y,hand=-s
      const variant=i===focus+1,mid=(start+end)*.5
      const vanity=start+1.092+r()*.24,fold=variant?.37+r()*.24:.18+.79*r()
      const lightOn=variant||r()>.39
      const color=r()<.22*(profile?.mixedness??.3)?ri(0,3):tone
      const bay={start,end,hand,vanity,fold,color,lightOn,variant,
        towels:ri(1,2),bottles:1+Math.floor(4*density+r()),tint:r(),shelf:r()<density}
      bays.push(bay)
      const cross=end-1.984-.414*r()
      if(i===count)stops.push({type:'drain',device:'mirror',x:prev.x,y:start+.861,
        atX:c-hand*(half-.13),atY:vanity,z:1.524,sign:s})
      node(prev.x,cross,.75)
      node(x,cross,.75)
      if(variant)stops.push({type:'drain',x:prev.x,y:cross+.055,atX:c+.659*hand,atY:y-.217,z:.739,sign:s})
      // An incandescent wall bar and a separate opaline ceiling fixture.
      const cool=color===0||color===3
      if(lightOn)practicals.push([c-hand*(half-.302),vanity,2.022,.31,1.44,.992,.63,.084,.56])
      practicals.push([c,mid,2.572,.53+.26*r(),cool?.964:1.28,1.056,cool?1.03:.78,.245,.245])
      practicals.push([c+hand*.952,y-.56,2.569,variant?.36:.155,.87,1.061,1.18,.187,.17])
    }
    prev={x,y}
  }
  const exit=prev.x
  const details=bathroomLayout({c,a,b,lo,hi,half,bays,gates,width,exit,depth,wall,H,profile,practicals})
  for(const s of [-1,1])wall(exit+s*1.14,b+.156,exit+s*1.31,depth-.22)
  node(exit,depth-1.45)
  lights.push([exit,(b+depth)*.5,.51])
  return {exit,door:1.83,custom:{type:'bathroom',...details,c,half,lane,side,width,bays,gates,lights,practicals,stops,noAuto:true,sign:side}}
}

const glaze=[[.272,.488,.492],[.617,.301,.248],[.342,.427,.234],[.216,.314,.54]]

export const bathroomShader=`
  }else if(kind==118){
    // Trace in metres from the mirror towards the other wall. Mirror
    // hands swap X alone. The origin of Y is the centre of the basin.
    vec3 ray=reflect(-v,n);
    ray.x=abs(ray.x);
    vec3 origin=vec3(0.,uv.x,P.z);
    float span=L.x,midX=(span-.119)*.5,midY=L.y*.5-uv.y;
    float depth=span/max(.001,ray.x);
    float endY=ray.y>0.?L.y-uv.y-.032:.032-uv.y;
    float sideDepth=abs(endY-uv.x)/max(.001,abs(ray.y));
    vec3 hit=origin+ray*min(depth,sideDepth);
    float along=depth<sideDepth?hit.y+uv.y:hit.x+.119;
    float h=hit.z;
    int style=int(L.z+.5),paint=style%4;
    const vec3 glaze[4]=vec3[4](${glaze.map(rgb=>'vec3('+rgb.join(',')+')').join(',')});
    vec3 tile=glaze[paint],ivory=vec3(.745,.695,.545);

    // Slightly clearer at the perimeter. The condensation and drips
    // stay on the glass while the reflected fixtures slide underneath.
    float rim=min(.485-abs(uv.x),.3585-abs(P.z-1.5345));
    float streak=tex(patina,plane*vec2(4.72,.38)).g;
    float fog=smoothstep(.002,.119,rim)*(.24+.23*finish.r+.17*streak);
    float blur=.014+.052*fog+min(.045,.5*fwidth(h));
    float course=smoothstep(1.139-blur,1.139+blur,h)-smoothstep(1.328-blur,1.328+blur,h)
                +smoothstep(1.895-blur,1.895+blur,h)-smoothstep(2.084-blur,2.084+blur,h);
    vec3 wall=mix(tile,vec3(.83,.789,.693),smoothstep(1.328-blur,1.328+blur,h));
    wall=mix(wall,tile*.61,course);
    vec2 grid=vec2(along/(L.y/ceil(L.y/.208)),(h-.005)/.189);
    vec2 joints=abs(fract(grid+.5)-.5);
    wall*=1.-.12*(1.-smoothstep(.0,.148,edge(joints)))*(1.-smoothstep(2.06,2.13,h));
    wall=mix(wall,vec3(.57,.52,.414),smoothstep(2.084-blur,2.084+blur,h));
    wall*=.64+.36*smoothstep(0.,.39,abs(depth-sideDepth));
    if(sideDepth<depth){
      float frame=max(abs(hit.x-midX+sign(ray.y)*1.04)-.78,h-2.1);
      wall=mix(wall,vec3(.19,.168,.126),1.-smoothstep(-blur,blur,frame));
    }
    wall=mix(wall,ivory*.53,1.-smoothstep(-blur,blur,h));
    wall=mix(wall,ivory*.66,smoothstep(2.685-blur,2.685+blur,h));

    // The chrome and the nearer fold stand proud of the grout.
    vec2 bar=origin.yz+ray.yz*((span-.118)/max(.001,ray.x));
    float rail=max(abs(bar.x)-.627,abs(bar.y-1.354)-.015);
    wall=mix(wall,vec3(.17,.204,.21)+.74*smoothstep(1.34,1.37,bar.y),1.-smoothstep(-blur,blur,rail));
    vec2 cloth=origin.yz+ray.yz*((span-.174)/max(.001,ray.x));
    int count=1+(style/4)%2;
    for(int j=0;j<count;j++){
      float x=cloth.x-(float(j)-.5*float(count-1))*.527;
      float sd=max(abs(x)-.2165,abs(cloth.y-1.087)-.306);
      vec3 towel=j==0?glaze[(paint+2)%4]:ivory;
      towel=mix(towel,ivory,.62*(1.-smoothstep(.01,.048,abs(cloth.y-.869))));
      towel*=.82+.13*cos(x*36.)+.25*smoothstep(1.31,1.39,cloth.y);
      wall*=.74+.26*smoothstep(-.04,.088,sd);
      wall=mix(wall,towel,1.-smoothstep(-blur,blur,sd));
    }

    // Square opal diffuser, with a broader pool of light on the plaster.
    vec3 lamp=vec3(midX,midY,2.555);
    vec3 diff=hit-lamp;
    float spill=1./(1.+.21*dot(diff,diff));
    vec2 offset=abs(origin.xy+ray.xy*((lamp.z-P.z)/max(.001,ray.z))-lamp.xy);
    float r=max(offset.x,offset.y);
    vec3 scene=wall*(.115+.42*spill)*vec3(.89,1.,.992);
    scene+=vec3(1.22,1.27,1.12)*(1.-smoothstep(.228-blur,.228+blur,r)+.23*exp(-4.*r));
    float glow=style>=8?smoothstep(1.52,1.95,P.z):0.;
    vec3 mist=vec3(.201,.239,.226)*(.72+.38*streak+.26*finish.b)+glow*vec3(.174,.089,.028);
    c=mix(scene,mist,fog)+.051*glow;
    c*=.53+.47*smoothstep(.0,.019,rim);
    irradiance=vec3(1.);
  ${tileShader}
  ${plumbingShader}
  ${vanityShader}
  ${showerShader}
`

export function buildBathroom(room,api){
  const {bays}=room.custom
  bathPassages(room,api)
  for(const [index,bay] of bays.entries()){
    if(room.custom.suites){
      const local={...room,custom:{...room.custom,c:bay.c,half:bay.half}}
      bathEnvelope(api,local,bay,index,glaze)
      bathNiche(api,local,bay,glaze)
      for(const unit of bay.basins)
        bathVanity(api,local,{...bay,...unit},glaze,index===bays.length-1&&unit===bay.basins.at(-1))
      for(const {x,hand} of bay.ends){
        const end={...room,custom:{...room.custom,c:x,half:bay.base}}
        bathPlumbing(api,end,{...bay,hand,variant:bay.variant&&hand===bay.hand},glaze)
      }
      fittedBath(api,local,bay,glaze)
      continue
    }
    bathEnvelope(api,room,bay,index,glaze)
    bathNiche(api,room,bay,glaze)
    bathPlumbing(api,room,bay,glaze)
    bathVanity(api,room,bay,glaze,index===bays.length-1)
  }
}
