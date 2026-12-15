// A loose fanfold printout. Find a strip of carpet across a straight
// run, using the same wall and furniture plan as the mesh worker. There
// is no camera cue. The draft can be over by the time anyone notices.
import {classicRooms,random,at,clamp} from './plan.js'
import {reach} from './gaze.js'

export function sheetSite(room){
  if(!room.id||room.profile.classic||room.sight||!classicRooms.includes(room.kind))return
  const draw=random(room.profile.seed^0x37ad19bb)
  if(draw()>.34)return
  const ahead=6.9+draw()*1.69,side=draw()<.5?1:-1
  const start=Math.min(room.length*.56,11.3+draw()*10.7)
  for(let i=0;i<13;i++){
    const s=start+(i%2===0?i:-i)*.87
    if(s<ahead+1.6||s>room.length-3)continue
    const [x,y]=at(room,s),[A,B]=at(room,s-ahead)
    const d=Math.hypot(x-A,y-B)
    if(d<ahead*.938||reach(room,A,B,Math.atan2(x-A,y-B),.54)<d-.12)continue
    const u=(y-B)/d*side,v=(A-x)/d*side
    let span=1.63
    // Reserve the entire swept strip, including the curl and diagonal
    // drift. A thin partition can fall between individual test rays.
    for(const wall of room.walls){
      if(wall.z>.51||wall.Z<0)continue
      const w=(wall.X-wall.x)*.5,h=(wall.Y-wall.y)*.5
      const dx=wall.x+w-x,dy=wall.y+h-y
      if(Math.abs(dx*v-dy*u)>Math.abs(v)*w+Math.abs(u)*h+.424)continue
      const clearance=Math.abs(dx*u+dy*v)-Math.abs(u)*w-Math.abs(v)*h
      span=Math.min(span,clearance-.406)
    }
    if(span<.76)continue
    const blocked=room.props.some(p=>{
      if(p.upside)return false
      const gap=p.type==='desk'||p.type==='sideboard'?1.68:1.04
      const dx=p.x-x,dy=p.y-y
      return Math.abs(dx*v-dy*u)<gap&&Math.abs(dx*u+dy*v)<span+gap
    })
    if(!blocked)return {x,y,u,v,span,trigger:s-ahead,side}
  }
}

const ease=t=>(t=clamp(t,0,1),t*t*(3-2*t))
export function sheetPosition(site,t){
  const {x,y,u,v,span}=site
  // Two gusts separated by a lull. The page sticks briefly, lifts over
  // one edge, then skids diagonally and lands with its back showing.
  const first=ease((t-.12)/1.44),second=ease((t-1.91)/1.53)
  const glide=ease((t-3.18)/1.18)
  const across=span*(-1+.673*first+.978*second+.349*glide)
  const drift=.094*first-.226*second+.044*glide
  const theta=Math.atan2(v,u)-.214+.581*first-.745*second+.615*glide
  return [x+u*across-v*drift,y+v*across+u*drift,theta]
}

export function buildSheet(room,{vert,quad,light}){
  const site=room.looseSheet
  if(!site)return
  const up=[0,0,1],{x,y}=site
  const lit=light(x,y,.031,up,true)
  for(let i=0;i<=18;i++)for(let j=0;j<=10;j++){
    const u=i/18,v=j/10
    const k=vert([x+.428*(u-.5),y+.303*(v-.5),.008],up,926,u,v,lit)
    if(i&&j)quad(k-12,k-11,k-1,k)
  }
}

export const sheetVS=`
  if(kind==926){
    if(background.w<-.75)P.z-=.69;
    else{
      // Bend a constant length of paper around a moving axis. A flat
      // projection would stretch the text as the sheet rolls on edge.
      float t=background.w,flip=-3.141593*smoothstep(2.07,2.88,t);
      float air=smoothstep(.04,.77,t)*(1.-smoothstep(3.12,4.59,t));
      float bend=cos(flip)*(.126+air*(.48+.274*sin(8.7*t+2.55*uv.y)));
      float u=uv.x*2.-1.,a=flip+bend*u;
      float sinc=1.-.0416667*bend*bend*u*u;
      float arc=flip+.5*bend*u;
      float width=.214*u*sinc;
      vec2 axis=vec2(cos(background.z),sin(background.z));
      vec2 crossAxis=vec2(-axis.y,axis.x);
      P.xy=background.xy+axis*(width*cos(arc))+crossAxis*((uv.y-.5)*.303);
      float ear=max(0.,max(uv.x+uv.y-1.746,.158-uv.x-uv.y));
      float tap=max(.0,t-2.88);
      float recoil=.066*abs(sin(tap*15.3))*exp(-5.4*tap);
      P.z=.007+.245*abs(sin(flip))+width*sin(arc)+.149*ear+recoil*uv.x;
      N=vec3(-axis*sin(a),cos(a));
      local.xy=P.xy;
    }
  }`

export const sheetFS=`
  if(kind==926){
    // Alternate pale-green stock, tractor perforations and carbon
    // impressions. Backlit print just shows through the reverse side.
    float holes=length(vec2((box.x-.473)*1.41,(fract(uv.y*24.)-.5)/24.));
    if(holes<.0085)discard;
    float tooth=abs(fract(uv.y*29.)-.5);
    float band=step(.5,fract(uv.y*14.5));
    float ink=hash(vec2(floor(uv.x*71.),floor(uv.y*29.)));
    float field=step(box.x,.406)*step(box.y,.401);
    float print=field*step(.24,ink)*(1.-smoothstep(.096,.29,tooth));
    float readThrough=dot(v,n)>.0?1.:.28;
    c=mix(vec3(.929,.934,.812),vec3(.554,.763,.576),field*band*readThrough);
    c*=1.-.63*print*readThrough-.27*line(box.x-.443,.003);
    c*=.53+.112*finish.g+.213*abs(n.z);
    c*=1.-.27*line(uv.x-.5,.005);
    // Thin uncoated stock. Fold back the direct pool of ceiling light
    // so the print survives the recorder's white clip.
    irradiance/=1.+.84*irradiance;
  }`

export const sheetContact=`
    if(looseSheet){
      vec2 p=P.xy-background.xy;
      if(dot(p,p)<.36){
        vec2 axis=vec2(cos(background.z),sin(background.z));
        float rise=sin(3.141593*smoothstep(2.07,2.88,background.w));
        vec2 rect=abs(vec2(dot(p,axis),dot(p,vec2(-axis.y,axis.x))))-vec2(.187-.085*rise,.139);
        float edgeD=length(max(rect,vec2(0.)));
        c*=1.-(.61-.442*rise)*(1.-smoothstep(.0,.063+.183*rise,edgeD));
      }
    }`
