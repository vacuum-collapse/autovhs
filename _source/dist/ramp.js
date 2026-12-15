import {layOutRamp,layOutDock,loadingFloor,swell} from './loading.js'
import {serviceRoute} from './service-kit.js'

// The ground, lamp suspension points and operator's height all follow the
// same two half-helices. The cross-dock runs a full storey below the street.
const subdivisions=64
const pi=Math.PI, inside=4.86, outside=9.62, axis=7.24, level=3.12
const cap=t=>Math.max(0,Math.min(1,t))
const relief=t=>t<.08?t*t/.16:t>.92?.92-(1-t)*(1-t)/.16:t-.04
const fall=t=>-level*relief(cap(t))/.92
const up=[0,0,1],down=[0,0,-1]
function arc(p,a,r=axis,h=0){
  return [p.cx+p.dx*r*Math.sin(a),p.cy-p.dy*r*Math.cos(a),fall(a/pi)+h]
}
export function rampHeight(room,x,y){
  const p=room.custom.arcs[y>26?1:0]
  const u=(x-p.cx)*p.dx,v=(y-p.cy)*p.dy
  // The return aisles continue past the outer shoulder on level concrete.
  if(v>=outside)return -level
  if(u<=0)return v<0?0:-level
  return fall(Math.atan2(u,-v)/pi)
}
export function planRamp({entry,sign,r,wall,node,depth,W,profile}){
  const route=serviceRoute(entry,node)
  const exit=sign*(r()*6-1.6),centerX=sign*(5.32+1.6*r()),centerY=13.4
  const arcs=[{cx:centerX,cy:centerY,dx:sign,dy:1},{cx:-sign*(5.46+1.4*r()),cy:depth-centerY,dx:-sign,dy:-1}]
  const stops=[{x:centerX,y:centerY+5.59,type:'ramp',atX:centerX,atY:centerY-inside,z:-5.32,sign}]
  const practicals=[],partitions=[],fixtures=[],columns=[]
  const custom={type:'ramp',arcs,centerX,centerY,sign,stops,noAuto:true,practicals,partitions,fixtures,columns,
    band:r()<.5?[.083,.326,.298]:[.228,.351,.464],hue:r()}
  if(!profile.original)layOutRamp(custom,profile)
  function part(x,y,X,Y,z,Z){
    wall(x,y,X,Y,z,Z)
    partitions.push([Math.min(x,X),Math.min(y,Y),z,Math.max(x,X),Math.max(y,Y),Z])
  }
  function fixture(x,y,z,s,colour,e){
    fixtures.push([x,y,z,s,colour,e])
    if(e)practicals.push([x,y,z-.07,e,...colour,.53,.105])
  }
  const ivory=[1.11,1.08,.87],mint=[.78,1.09,1.07],sodium=[1.51,.76,.26]
  for(const [i,p] of arcs.entries()){
    const {cx,cy,dx,dy}=p,y=cy-dy*axis,portal=i?exit:entry,edge=i?depth:0
    const l=portal-dx*(2.6+r()*1.08)
    p.edge=l;p.portal=portal
    part(-W,edge,portal-1.2,edge+dy*.19,0,3.8)
    part(portal+1.2,edge,W,edge+dy*.19,0,3.8)
    part(portal-1.2,edge,portal+1.2,edge+dy*.19,2.29,3.8)
    part(l,edge,l-dx*.29,y+dy*2.39,0,3.8)
    part(l,y+dy*2.38,cx,y+dy*2.59,0,3.8)
    // Butt the returns against the outside of the jambs. The inner
    // reveal belongs only to the corridor, even when the plan flips.
    part(l,y-dy*2.38,portal-dx*1.82,y-dy*2.54,0,3.8)
    part(portal+dx*1.82,y-dy*2.38,cx,y-dy*2.54,0,3.8)
    for(const s of [-1,1])part(portal+s*1.6,edge,portal+s*1.82,y-dy*2.38,0,3.8)
    fixture(portal,edge+dy*1.86,2.63,0,ivory,.82)
    // The loading floor abuts the half-helix only on its low side.
    const dock=cy+inside*dy
    part(-W*dx,dock-dy*.27,cx-dx*inside,dock,-level,3.8)
    part(cx+dx*.02,cy+dy*outside,W*dx,cy+dy*(outside-.28),-level,3.8)
    for(let k=0;k<4;k++)fixture(cx-dx*(2.41+4.62*k),dock+dy*2.34,.31,0,k%2?mint:ivory,1.51)
    const n=Math.max(2,Math.ceil(Math.abs(l-cx)/3.3))
    for(let k=0;k<n;k++)fixture(l+(cx-l)*(k+.5)/n,y,3.08,0,i?mint:ivory,1.13)
    for(let j=0;j<7;j++){
      const a=(j+.52)*pi/7
      const {width=0,lamps=sodium}=p.siding||{},f=swell(a/pi)
      const [x0,y0,z0]=arc(p,a,axis-.19-(width ? .4*f : 0),3.21)
      fixture(x0,y0,z0,dx*dy*a,j===2||j===5?lamps:i?ivory:mint,j===4&&r()<.62?0:1.41)
      if(width&&f>.26){
        const [u,v,z]=arc(p,a,axis+1.6+width*f*.61,3.13)
        fixture(u,v,z,dx*dy*a,j%2?lamps:mint,1.26)
      }
    }
  }
  function point(p,a,radius){
    if(p.siding)radius+=p.siding.offset*swell(a/pi)
    const [x,y]=arc(p,a,radius)
    route.via(x,y,.76)
  }
  const [a,b]=arcs
  route.via(entry,a.cy-axis,1.96)
  for(let k=0;k<=17;k++)point(a,k*pi/18,axis-.34-.98*cap((k-13)/4))
  point(a,pi,5.59)
  const side=r()<.5?1:-1
  if(custom.order)layOutDock(custom,profile,route,wall,-level)
  else{
    route.via(a.cx-sign*2.58,20.64,1.8)
    route.via(sign*side*1.52,25.89,2.33)
    route.via(b.cx+sign*2.62,31.42,1.97)
  }
  for(let k=18;k>=0;k--)point(b,k*pi/18,axis+.42*Math.cos(k*.51))
  route.via(exit,b.cy+axis,1.53)
  for(const x of [-15.4,-9.6,-4.76,4.76,9.6,15.4]){
    const y=26
    columns.push([x,y]);wall(x-.32,y-.39,x+.32,y+.39,-level,3.8)
    fixture(x,y-2.57,.33,0,x<0?mint:ivory,r()<.18?0:1.24)
    fixture(x,y+2.57,.33,0,x>0?mint:ivory,r()<.18?0:1.24)
  }
  for(const s of [-1,1]){
    part(W*s,17.92,(W-.28)*s,34.08,-level,3.8)
    fixture(1.34*s,26+1.38*s,.33,0,sodium,1.35)
  }
  return {exit,door:2.4,custom}
}

const startDrop=3.28,travelTime=1.08,fallPower=1.53,travelZ=2.72,slat=.289
// Each successive link runs through the guide a little sooner.
export const grilleContacts=Array.from({length:Math.floor(travelZ/slat)+1},(_,i)=>
  startDrop+travelTime*(i*slat/travelZ)**(1/fallPower))
export const grilleImpact=startDrop+travelTime

// Travel along the well in metres, height of the paired beams and
// projected height of the grille lip. Evaluate once for both the wall
// and the moving sound source. Braking pitches the suspension forward
// and it settles before the latch drops.
export function rampLights(t){
  const remaining=Math.max(0,1-t/2.56)
  const travel=1-remaining**1.54
  const road=(.069*Math.sin(6.7*t)+.029*Math.sin(14*t))*remaining
  const pitch=cap((t-2.19)/.37)
  const rest=Math.max(0,t-2.56)
  const dip=.186*pitch*pitch*(3-2*pitch)*Math.cos(10*rest)*Math.exp(-4.3*rest)
  const drop=cap((t-startDrop)/travelTime)
  const hit=Math.max(0,t-grilleImpact)
  const bounce=.135*Math.abs(Math.sin(18*hit))*Math.exp(-6.6*hit)
  return [7.9*travel-6.85,-5.32-road-dip,-3.54-travelZ*drop**fallPower+bounce]
}

export const rampShader=`
  }else if(kind>=77&&kind<=79){
    vec2 p=plane;
    vec3 crust=tex(plaster,p*.283);
    float dirtBand=tex(wear,p*vec2(.33,.041)).g;
    float stain=.43+.53*finish.g+.31*crust.r+.18*dirtBand;
    if(kind==78){
      float joint=line(fract(p.x*.317)-.5,.0018)+line(fract(p.y*.316)-.5,.0021);
      float film=.56*dirt.g+.44*finish.g;
      c=vec3(.385,.39,.358)*stain*(.57+film*.77)*(1.-.24*joint);
      highlight(reflect(-v,n),.247-.21*film,(.04+.22*smoothstep(.52,.75,film)));
    }else{
      vec2 form=vec2(dot(local.xy,vec2(.78,.97)),P.z)/vec2(2.34,1.4);
      vec2 joint=abs(fract(form)-.5);
      float holes=length(abs(joint-vec2(.38,.31))*vec2(2.34,1.4));
      c=vec3(.64,.678,.619)*stain*(.71+.54*dirtBand);
      c*=1.-.218*line(min(joint.x,joint.y),.004)-.37*line(holes,.023);
      highlight(reflect(-v,n),.196,.034);
    }
    if(kind==79&&rampEvent.w>=0.&&rampEvent.w<5.96){
      vec2 q=P.xy-rampEvent.xy;
      float time=rampEvent.w;
      float t=atan(q.x*rampEvent.z,-q.y)*4.86;
      float lead=t-story.x;
      float h=P.z-story.y;
      // The grille is between the lamps and the opposite bay. Its
      // lower rail comes down first. Slots above it leak two displaced
      // pools of light, still broken up by the real pipes on the wall.
      float light=0.;
      for(int j=0;j<2;j++){
        float side=float(2*j-1);
        float offset=lead-.79*side;
        float lamp=exp(-2.87*offset*offset-5.31*h*h);
        float spread=exp(-.421*offset*offset-1.21*h*h);
        float power=smoothstep(.04,.67,time)*(1.-smoothstep(5.36,5.54,time-.273*float(j)));
        float rail=P.z-story.z+.028*side+.013*offset*(1.-offset);
        float width=.039+.013*abs(offset)+.66*fwidth(rail);
        float row=abs(fract((rail-.252)/${slat}+.5)-.5)*${slat};
        float seam=abs(fract((t+.297*side)/1.13)-.5)*1.13;
        float slot=(1.-smoothstep(.056-width,.056+width,row))*smoothstep(.021,.11,seam);
        float through=1.-smoothstep(-width,width,rail);
        through+=.79*slot*smoothstep(.133,.216,rail);
        light+=power*(.043+.957*through)*(1.78*lamp+.56*spread);
      }
      irradiance+=vec3(1.,.809,.522)*light;
    }
`
export function buildRamp(room,api){
  const {face,box,tube,light,vert,quad}=api
  const {arcs,partitions,fixtures,columns,band,hue}=room.custom
  for(const p of partitions)box(...p,77,.47)

  const yellow=[1.06,.589,.086],white=[.86,.836,.744],dark=[.038,.036,.034],steel=[.25,.25,.23]
  const gain=(c,k)=>c.map(x=>x*k)
  const tint=(a,b)=>a.map((v,i)=>v*b[i])
  const d=room.depth,w=room.width,g=-level
  // Ordered boxes and planes for a reflected bay. A box may be below
  // grade, so its underside is closed explicitly where it is visible.
  function block(x,y,z,X,Y,Z,m,c){
    box(Math.min(x,X),Math.min(y,Y),z,Math.max(x,X),Math.max(y,Y),Z,m,c?6:.46,c)
  }
  function plane(x,y,X,Y,z,normal,m,c,detail=.4){
    face([x,y,z],[X-x,0,0],[0,Y-y,0],normal,m,detail,c)
  }
  // Polygon strips have independent endpoint colours for the light spill
  // around a bend. Chords are short enough to follow the steel nosing.
  function panel(a,b,c,d,n,material,tintA,tintB=tintA){
    const fixed=tintA
    const put=(p,i,j,colour)=>vert(p,n,material,i,j,colour||light(...p,n))
    quad(put(a,0,0,fixed),put(b,1,0,tintB),put(c,0,1,fixed),put(d,1,1,tintB))
  }
  function railPost(x,y,z,colour){
    block(x-.076,y-.073,z,x+.076,y+.073,z+.034,40,gain(colour,.52))
    tube([x,y,z+.03],[x,y,z+.878],.036,40,colour,9)
    tube([x,y,z+.22],[x,y,z+.37],.037,20,gain(colour,.26),9)
  }
  function bend(p){
    const {dx,dy,cx,cy}=p
    const N=pi/subdivisions
    const siding=p.siding
    const extension=a=>siding?.width?siding.width*swell(a/pi):0
    const shoulder=(a,r)=>r+extension(a)*cap((r-axis)/(outside-axis))
    const road=(a,r,z)=>arc(p,a,shoulder(a,r),z)
    const inner=inside+.089
    for(let i=0;i<subdivisions;i++){
      const a=i*N,b=(i+1)*N,h=(a+b)*.5
      const cos=Math.cos(h),sin=Math.sin(h)
      const radial=[-dx*sin,dy*cos,0]
      let normal=radial
      if(siding?.width){
        const [x,y]=road(a,outside,0),[X,Y]=road(b,outside,0)
        const d=Math.hypot(X-x,Y-y)
        normal=[-dx*dy*(Y-y)/d,dx*dy*(X-x)/d,0]
      }
      const tilt=(fall(b/pi)-fall(a/pi))/(N*axis)
      const surface=[-tilt*dx*cos,-tilt*dy*sin,1]
      const bandFace=(radius,z,Z,n,m,c,c2)=>{
        panel(road(a,radius,z),road(b,radius,z),road(a,radius,Z),road(b,radius,Z),n,m,c,c2)
      }
      const horizontal=(r,R,z,n,m,c,c2)=>{
        panel(road(a,r,z),road(b,r,z),road(a,R,z),road(b,R,z),n,m,c,c2)
      }
      // The outside tyre marks and road line follow the widened shoulder.
      // Paint width and tyre spacing stay constant through the fork.
      const stripe=(r,w,z,m,c,d)=>{
        const x=r+(r>axis?extension(a):0),y=r+(r>axis?extension(b):0)
        panel(arc(p,a,x,z),arc(p,b,y,z),arc(p,a,x+w,z),arc(p,b,y+w,z),surface,m,c,d)
      }
      for(let j=0;j<12;j++){
        const s=(outside-inside)/12,r=inside+j*s
        horizontal(r,r+s,0,surface,78)
        horizontal(r,r+s,3.75,down,77)
      }
      // Continuous curved concrete wall with a two-colour enamel band.
      for(let j=0;j<9;j++)bandFace(outside,j*.42,(j+1)*.42,normal,77)
      const probe=(angle,r,z,n)=>light(...road(angle,r,z),n)
      const u1=probe(a,outside-.03,1,normal),u2=probe(b,outside-.03,1,normal)
      if(!siding?.inverted||i<5||i>55){
        bandFace(outside-.015,.62,1.09,normal,20,tint(u1,band),tint(u2,band))
        bandFace(outside-.016,1.138,1.192,normal,20,tint(u1,white),tint(u2,white))
      }else{
        // A second roadway bends up on the wall. The lane markings, wheel
        // tracks, drain and ankle-high kerb all make the quarter turn.
        bandFace(outside-.01,.096,3.408,normal,78,gain(u1,.62),gain(u2,.62))
        for(const z of [.614,1.34,2.14,2.923]){
          bandFace(outside-.018,z,z+.147,normal,78,gain(u1,.43),gain(u2,.43))
        }
        for(const z of [.313,1.821,3.18]){
          if(z===1.821&&i%8>=4)continue
          const c=z===1.821?yellow:white
          bandFace(outside-.028,z,z+.095,normal,20,tint(u1,c),tint(u2,c))
        }
        bandFace(outside-.152,3.41,3.611,normal,20,tint(u1,yellow),tint(u2,yellow))
        horizontal(outside-.152,outside,3.412,down,20,tint(u1,band),tint(u2,band))
        if(i%3===0)bandFace(outside-.014,.121,.219,normal,20,dark)
      }
      const q=probe(a,inner,.12,up),t=probe(b,inner,.12,up)
      const lip1=tint(q,yellow),lip2=tint(t,yellow)
      bandFace(inside,-.336,.178,radial,77,gain(q,.49),gain(t,.49))
      bandFace(inside+.194,0,.184,radial.map(x=>-x),20,lip1,lip2)
      horizontal(inside,inside+.194,.184,up,20,lip1,lip2)
      for(const z of [.63,1.043])tube(road(a,inner,z),road(b,inner,z),.033,40,gain(lip1,.87),9)
      if(i%4===0)railPost(...road(a,inner,.184),gain(lip1,.73))
      // White outer running lines and interrupted amber centre stripe.
      for(const k of [inside+.48,outside-.43,axis]){
        if(k===axis&&(i%8>=4))continue
        const hue=k===axis?yellow:white
        stripe(k,.098,.008,20,tint(hue,probe(a,k,.01,up)),tint(hue,probe(b,k,.01,up)))
      }
      for(const k of [inside+.94,inside+1.79,outside-1.24,outside-2.1]){
        stripe(k,.22,.006,78,gain(probe(a,k,0,up),.66),gain(probe(b,k,0,up),.66))
      }
      for(const [r,z,e,colour] of [[outside-.33,3.12,.131,steel],[outside-.22,2.81,.045,[.38,.074,.026]],[inside+.43,3.39,.051,steel]]){
        const c=tint(probe(a,r,z,down),colour)
        tube(road(a,r,z),road(b,r,z),e,40,gain(c,1.43),8)
        if(i%5===0){
          tube(road(a,r,z),road(a,r,3.77),.022,40,c,6)
          tube(road(a,r,z),road(a+.009,r,z),e+.018,40,gain(c,.72),10)
        }
      }
      if(siding){
        const rise=(r,z,Z,m,c,n=radial)=>{
          const pt=(angle,k)=>arc(p,angle,r,k)
          panel(pt(a,z),pt(b,z),pt(a,Z),pt(b,Z),n,m,c)
        }
        if(siding.wall==='screens'&&i<40){
          const rgb=gain(band,.367+.132*Math.cos(i*.257))
          rise(inner-.082,.15,3.749,40,rgb)
          if(i%4){
            rise(inner-.066,1.363,2.93,52,i%16>11?[.221,.275,.218]:[.052,.073,.064])
            rise(inner-.048,2.614,2.67,40,gain(steel,.71))
          }
          if(i%4===0)tube(arc(p,a,inner-.02,.222),arc(p,a,inner-.02,3.75),.057,40,steel,6)
        }
        if(siding.wall==='ribs'&&i%5===1&&i<49){
          const footing=road(a,inner+.062,.171),c=gain(steel,.79)
          const lintel=road(a,inner+.062,3.603)
          tube(footing,lintel,.086,40,c,8)
          tube(lintel,road(a,outside,3.603),.101,40,c,8)
          tube(road(a,inner+.062,2.881),road(a,inner+1,3.598),.064,40,c,8)
          if(i%10===1)tube(road(a,inner+.062,1.39),road(a,inner+.062,1.796),.087,21,gain(yellow,.933),8)
        }
        if(siding.width&&i>=26&&i<38){
          const glass=siding.booth==='office'
          const c=gain(probe(a,axis,1.1,radial),.74)
          const paint=k=>tint(c,k)
          for(const [k,r] of [[-1,8.068],[1,9.441]]){
            const normal=radial.map(v=>-k*v)
            rise(r,0,.253,20,paint(yellow),normal)
            rise(r,.253,3.746,77,c,normal)
            rise(r+k*.018,.355,1.08,20,paint(band),normal)
            rise(r+k*.019,1.12,1.181,20,paint(white),normal)
            if(glass){
              const glow=i===29||i===30?[.517,.437,.248]:[.083,.112,.13]
              rise(r+k*.024,1.214,2.36,52,glow,normal)
              rise(r+k*.026,2.127,2.193,40,paint(steel),normal)
              if(i%2===0)tube(arc(p,a,r+k*.044,1.21),arc(p,a,r+k*.044,2.379),.037,40,paint(steel),6)
            }
          }
          for(const k of [26,38])if(i===(k===26?26:37)){
            const theta=k*N,dir=k===26?-1:1
            const n=[dx*dir*Math.cos(theta),dy*dir*Math.sin(theta),0]
            const end=(l,r,z,Z,m,colour,d=0)=>{
              const at=(u,h)=>arc(p,theta+d*dir,u,h)
              panel(at(l,z),at(r,z),at(l,Z),at(r,Z),n,m,colour)
            }
            end(8.068,9.441,0,3.746,77,c)
            end(8.065,9.445,.061,1.109,20,paint(band),.002)
            for(let j=0;j<4;j++)end(8.18+.31*j,8.32+.31*j,.219,.942,20,paint(yellow),.003)
            if(glass)end(8.16,9.346,1.226,2.364,52,[.412,.334,.178],.002)
            end(8.14,9.363,2.465,2.91,20,paint(band),.002)
            api.letter(String(siding.number),arc(p,theta+dir*.003,8.75,2.69),n,.293,[.96,.935,.702],.991)
            for(const z of [1.681,2.023]){
              end(8.52,8.986,z,z+.173,40,steel,.004)
              end(8.576,8.93,z+.036,z+.137,21,z>2?[1.86,.13,.051]:[.017,.09,.032],.005)
            }
          }
        }
      }
      if(i%6===1&&!siding?.inverted){
        // Recessed wall reflectors and their cast-metal plate.
        const wall=outside-.034,A=a+.011,B=b-.003
        const at=(theta,z)=>road(theta,wall,z)
        panel(at(A,.625),at(B,.625),at(A,1.08),at(B,1.08),normal,20,gain(u1,.083))
        for(const [z,Z] of [[.703,.85],[.997,.85]]){
          const q=(theta,z)=>road(theta,wall-.005,z)
          panel(q(A+.005,z),q(B-.01,Z),q(A+.005,z+.043),q(B-.01,Z+.043),normal,20,gain(u1,1.61))
        }
      }
    }
    const a=pi
    railPost(...road(a,inner,.184),[.265,.153,.032])
    // Short rail continuing to the wall on the flat part of the landing.
    const y=cy+dy*inner
    for(const z of [.63,1.043])tube([cx,y,g+z],[cx-dx*inside,y,g+z],.034,40,[.39,.216,.043],9)
    block(cx,y-.097,g,cx-dx*inside,y+.097,g+.184,20,[.317,.197,.028])
    for(let k=1;k<=4;k++)railPost(cx-dx*k*inside/4,y,g+.184,[.41,.217,.024])
  }
  for(const p of arcs){
    const {cx,cy,dx,dy,edge,portal}=p,y=cy-dy*axis,gate=dy<0?d:0
    const low=cy+dy*inside,high=cy+dy*outside
    // High and low approaches close exactly on the same pair of radii.
    plane(edge,y-dy*2.38,cx,y+dy*2.38,0,up,78)
    plane(edge,y-dy*2.38,cx,y+dy*2.38,3.75,down,77)
    plane(portal-1.6,gate,portal+1.6,y-dy*2.38,0,up,78)
    plane(portal-1.6,gate,portal+1.6,y-dy*2.38,2.76,down,77)
    block(portal-1.6,y-dy*2.38,2.72,portal+1.6,y-dy*2.54,3.78,77)
    plane(-dx*w,low,cx,26,g,up,78)
    plane(cx,high,dx*w,26,g,up,78)
    plane(-dx*w,low,cx,26,.764,down,77)
    plane(cx,high,dx*w,26,.764,down,77)
    bend(p)
    well(p)
  }
  // Under the ramp, every deck has a slab edge, a recessed service
  // gallery and a concrete spandrel. The lamps across the first well
  // graze an arc of cast wall one floor below the observer.
  function well(p){
    const {cx,cy,dx,dy}=p
    const at=(a,r,z)=>[cx+dx*Math.sin(a)*r,cy-dy*Math.cos(a)*r,z]
    // Give the shaft and road identical chords, so the two linings meet
    // edge to edge along the slope instead of cutting through each other.
    const N=2*subdivisions,turn=2*pi/N
    for(let i=0;i<N;i++){
      const a=i*turn,b=(i+1)*turn,m=(a+b)*.5
      const n=[-dx*Math.sin(m),dy*Math.cos(m),0]
      function fascia(r,z,Z,material,c){
        panel(at(a,r,z),at(b,r,z),at(a,r,Z),at(b,r,Z),n,material,c)
      }
      function ring(r,R,z,normal,material,c){
        panel(at(a,r,z),at(b,r,z),at(a,R,z),at(b,R,z),normal,material,c)
      }
      ring(0,inside,-26.35,up,77,[.013,.018,.016])
      // A clerestory sits at the top of the shaft.
      const k=.061+.081*Math.sin(m*4)**4
      const shaft=[.74*k,1.05*k,1.07*k]
      ring(0,inside+.02,9.86,down,77,shaft)
      fascia(inside,8.35,9.86,77,gain(shaft,1.4))
      fascia(inside+.154,7.36,8.35,21,gain(shaft,4.7))
      ring(inside-.12,inside+.154,7.36,up,77,gain(shaft,.57))
      ring(inside,inside+.154,8.35,down,77,shaft)
      fascia(inside,3.72,7.36,77,gain(shaft,.91))
      if(i%6===0)tube(at(a,inside,7.36),at(a,inside,8.35),.059,40,steel,6)
      if(i<N/2){
        panel(arc(p,a,inside,3.716),arc(p,b,inside,3.716),at(a,inside,3.72),at(b,inside,3.72),n,77,gain(shaft,.79))
        panel(at(a,inside,-3.69),at(b,inside,-3.69),arc(p,a,inside,-.336),arc(p,b,inside,-.336),n,77,shaft)
      }else{
        // A crescent of slab closes the gap between the straight dock
        // parapet and the circular rim. End it against the abutment.
        const dockSide=i<3*N/4
        const outer=(angle,z)=>[cx+dx*Math.sin(angle)*inside,cy+(dockSide?dy:-dy)*inside,z]
        const base=dockSide?g:0
        for(const [z,n] of [[base,up],[base-.35,down]]){
          panel(at(a,inside,z),at(b,inside,z),outer(a,z),outer(b,z),n,77,gain(shaft,.56))
        }
        fascia(inside,.03,3.72,77,gain(shaft,.88))
        fascia(inside,-.49,.03,77,gain(shaft,.83))
        // Taper the recess into the dock. A full-radius return here would
        // project through the straight handrail and out onto the road.
        const recess=angle=>inside+(dockSide?Math.min(.76,inside*(1+Math.cos(angle))):.76)
        const r=recess(a),R=recess(b)
        panel(at(a,r,g),at(b,R,g),at(a,r,-.49),at(b,R,-.49),n,77,gain(shaft,.4))
        panel(at(a,inside,-.49),at(b,inside,-.49),at(a,r,-.49),at(b,R,-.49),down,77,gain(shaft,.58))
        // The lower crescent and loading floor already cover this ledge
        // on the dock side. Keep the exposed half under the high landing.
        if(!dockSide)ring(inside,inside+.76,g,up,77,gain(shaft,.58))
        fascia(inside,-3.69,-3.12,77,shaft)
        if((i-N/2)%6===0&&i!==N/2)tube(at(a,inside+.03,-3.12),at(a,inside+.03,-.49),.124,77,shaft,6)
      }
      // The stop faces across the dark well. A pair of independently
      // occluded beams from the gallery moves over the blank opposite bay.
      for(let j=0;j<7;j++){
        const z=-level*(2+j),q=inside-.013
        const base=(.089+.13*Math.cos(m*3-j*.9)**14)*.72**j
        const beam=[base*.89,base*1.04,base*.96]
        if(j===0&&Math.cos(m)>.054){
          fascia(inside,z,-3.69,dy===1?79:77,gain(beam,.69))
          if(i%6===1)tube(at(a,q,z),at(a,q,-3.69),.04,40,gain(beam,.61),6)
        }else{
          fascia(inside+1.57,z,z+2.56,77,gain(beam,.35))
          ring(inside,inside+1.57,z,up,78,gain(beam,.77))
          ring(inside,inside+1.57,z+2.56,down,77,gain(beam,.32))
          if(i%8===1)tube(at(a,inside+.11,z),at(a,inside+.11,z+2.56),.168,77,beam,5)
          if((i+3*j)%16===0){
            const glow=j%2?[.32,.42,.49]:[.63,.37,.11]
            fascia(inside+1.54,z+1.95,z+2.05,21,gain(glow,.85**j))
          }
          if(j<3)tube(at(a,q,z+.86),at(b,q,z+.86),.032,40,beam,5)
        }
        fascia(inside,z-.56,z,77,beam)
        fascia(inside-.013,z-.11,z-.04,20,tint(beam,yellow))
      }
    }
    // Carry the loading hall wall up to the ramp soffit.
    const rearmost=cx-dx*inside
    block(rearmost+dx*.012,cy-dy*(inside+.1),g-.6,rearmost-dx*.14,cy+dy*(inside-.1),3.83,77,[.055,.061,.061])
    // Caged drain risers attached to the shaft wall. Keep the centre of
    // the car headlights clear, with the pipe silhouettes at the edges.
    for(const angle of [1.01,2.1,4.52,5.25]){
      const r=inside-.173
      const paint=dy<0?[.061,.12,.15]:[.168,.052,.026]
      tube(at(angle,r,-26.6),at(angle,r,7.37),.117,40,paint,9)
      for(let z=6.9;z>-23;z-=level){
        tube(at(angle,r,z),at(angle,r,z+.087),.143,40,steel,9)
        tube(at(angle,r,z),at(angle,r+.32,z),.043,40,steel,6)
      }
    }
  }
  // Twin fluorescents in galvanised suspended hoods. A broken fitting
  // remains physically present and casts no light.
  for(const [x,y,z,theta,rgb,energy] of fixtures){
    const cos=Math.cos(theta),sin=Math.sin(theta)
    const XYZ=(u,v,h)=>[x+u*cos-v*sin,y+u*sin+v*cos,z+h]
    const cover=gain(rgb,energy?.36:.077)
    const bright=gain(rgb,energy?1.83:0.038)
    const span=(v,h,V,H,n,m,c)=>{
      panel(XYZ(-.68,v,h),XYZ(.68,v,h),XYZ(-.68,V,H),XYZ(.68,V,H),n,m,c)
    }
    span(-.11,.074,.11,.074,down,20,cover)
    for(const side of [-1,1]){
      const p=side*.056
      tube(XYZ(-.623,p,.02),XYZ(.623,p,.02),.031,21,bright,8)
      for(const s of [-1,1])tube(XYZ(.619*s,p,.02),XYZ(.66*s,p,.02),.036,40,steel,7)
      span(.107*side,.074,.14*side,-.012,[-sin*side,cos*side,0],40,cover)
      // Match the helix ceiling instead of dropping a wire into the void.
      const p0=XYZ(side*.49,0,.074)
      const top=z===.33||z===.31?.766:z===2.63?2.77:rampHeight(room,p0[0],p0[1])+3.77
      if(top>p0[2])tube(p0,[p0[0],p0[1],top],.009,40,steel,5)
    }
  }
  // Painted location numbers, a mechanical dock door and rubber buffers.
  // Plate glyphs follow the same camera-facing plane on mirrored plans.
  const digits=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
  function number(x,y,z,dir,k,rgb,scale=1){
    const w=.211*scale,h=.226*scale,t=.041*scale
    const bars={a:[0,2*h-t,w,t],b:[w-t,h,t,h],c:[w-t,0,t,h],d:[0,0,w,t],e:[0,0,t,h],f:[0,h,t,h],g:[0,h-t*.5,w,t]}
    for(const letter of digits[k]){
      const [a,b,u,v]=bars[letter]
      face([x+dir*(a-.5*w),y,z+b],[dir*u,0,0],[0,0,v],[0,-dir,0],20,1,rgb)
    }
  }
  for(const p of arcs){
    const {cx,cy,dx,dy,edge,portal}=p,y=cy-dy*axis,gate=dy<0?d:0
    const endY=y+dy*2.347
    const darken=gain(band,.51)
    for(const side of [-1,1]){
      const x=portal+side*1.597
      face([x,gate,.41],[0,dy*3.786,0],[0,0,.53],[-side,0,0],20,1,darken)
      tube([x-side*.067,gate,.259],[x-side*.067,y-dy*2.34,.259],.049,40,steel,8)
      for(let j=0;j<4;j++){
        const Y=gate+dy*(j+.45)
        tube([x-side*.068,Y,.26],[x+side*.01,Y,.26],.019,40,steel,5)
      }
    }
    block(edge,endY,.49,cx,endY+dy*.018,1.37,20,darken)
    // An arrow points along the actual direction of travel.
    const loc=(u,z)=>[portal+dx*u,endY-dy*.01,z+.934]
    const normal=[0,-dy,0]
    panel(loc(-.79,-.08),loc(.38,-.08),loc(-.79,.08),loc(.38,.08),normal,20,[.54,.56,.45])
    for(const s of [-1,1])panel(loc(.21,.32*s),loc(.82,.015*s),loc(.35,.15*s),loc(.58,0),normal,20,[.54,.56,.45])
    for(const h of [-1,1]){
      const x=portal+h*1.229
      block(x-.046,gate,0,x+.046,gate+dy*.268,2.31,40,gain(steel,.6))
      for(const z of [.21,.66,1.13,1.59,2.04])block(x-.047,gate+dy*.128,z,x+.047,gate+dy*.274,z+.137,20,gain(yellow,.44))
    }
    // Downpipes, lane dividers and overhead lintel.
    block(portal-1.28,gate,2.24,portal+1.28,gate+dy*.28,2.35,40,gain(steel,.66))
    for(const e of [-2.04,2.04])plane(edge+dx*.23,y+e,cx,y+e+.083,.009,up,20,gain(white,.38),10)
    // Roller shutters on the recessed front at either end of the dock.
    const dock=cy+dy*inside,normalY=[0,dy,0]
    for(let i=0;i<3;i++){
      const X=cx-dx*(7.58+i*4.76),Y=dock+dy*.041
      const tone=tint(light(X,Y,-1.7,normalY),i%2===0?band:steel)
      block(X-1.828,Y,g,X+1.828,Y+dy*.067,.046,20,gain(dark,.56))
      for(let j=0;j<25;j++){
        const a=g+.074+.111*j
        const stripe=gain(tone,.53+.084*Math.sin(j*4.33))
        face([X-1.7,Y+dy*.081,a],[3.4,0,0],[0,dy*.023,.093],normalY,40,4,stripe)
        face([X-1.7,Y+dy*.104,a+.093],[3.4,0,0],[0,-dy*.023,.018],normalY,40,4,gain(stripe,.32))
      }
      for(const s of [-1,1]){
        block(X+s*1.782,Y,g,X+s*1.668,Y+dy*.126,.02,40,gain(steel,.45))
        block(X+s*1.65,Y,g,X+s*1.38,Y+dy*.29,g+.3,20,dark)
        const A=X+s*1.97,B=Y+dy*.54
        block(A-.152,B-.156,g,A+.152,B+.156,g+.053,40,gain(steel,.37))
        tube([A,B,g+.05],[A,B,g+1.02],.085,40,gain(yellow,.5),10)
        for(const h of [.59,.83])tube([A,B,g+h],[A,B,g+h+.108],.088,40,gain(dark,.59),10)
        tube([A,B,g+1.01],[A,B,g+1.035],.078,40,gain(steel,.83),10)
        plane(A-.045,B,A+.045,B+dy*3.49,g+.006,up,20,gain(white,.42),5)
      }
      block(X-1.82,Y,g+2.86,X+1.82,Y+dy*.234,g+3.16,40,gain(steel,.68))
      const q=Y+dy*.25
      number(X,q,g+2.895,-dy,(i+2+Math.floor(hue*4))%10,[.637,.648,.55],.53)
      block(X-1.58,q,g+2.968,X-1.52,q+dy*.025,g+3.014,21,i===2?[.038,.257,.079]:[.56,.042,.026])
    }
  }
  // Twin lines of steel-jacketed pipe disappear behind the lintels.
  const span=w-.28
  for(const y of [24.36,27.67]){
    for(const [dy,z,r,c] of [[0,.327,.16,[.133,.148,.142]],[.293,.33,.068,[.196,.044,.035]],[-.32,.42,.071,[.139,.169,.175]]]){
      const a=y+dy
      tube([-span,a,z],[span,a,z],r,40,c,12)
      for(let j=-10;j<=10;j++){
        const x=2*j
        tube([x-.039,a,z],[x+.039,a,z],r+.022,40,gain(c,.62),10)
        tube([x,a,z+r],[x,a,.77],.015,40,steel,6)
      }
    }
  }
  for(const [i,[x,y]] of columns.entries()){
    const top=g+3.843
    block(x-.32,y-.39,g,x+.32,y+.39,top,77)
    block(x-.394,y-.453,g,x+.394,y+.453,g+.174,20,gain(dark,1.3))
    block(x-.332,y-.402,g+.756,x+.332,y+.402,g+1.97,40,gain(band,.51))
    block(x-.333,y-.403,g+2.047,x+.333,y+.403,g+2.108,40,gain(white,.395))
    block(x-.591,y-.713,.422,x+.591,y+.713,.77,77,gain(steel,.48))
    for(const s of [-1,1]){
      number(x,y+s*.408,g+1.17,-s,(i+1)%10,gain(white,.72))
      for(const u of [-1,1]){
        const A=x+.291*u,B=y+.354*s
        block(A-.052,B-.061,g+.175,A+.052,B+.061,g+.73,40,gain(yellow,.49))
        for(const z of [.278,.52])block(A-.054,B-.062,g+z,A+.054,B+.062,g+z+.117,20,gain(dark,.8))
      }
    }
  }
  if(room.custom.dock)loadingFloor(room,api,g)
  // Flush slot drain between the bays.
  plane(-w,25.79,w,25.916,g+.006,up,20,[.034,.035,.032],14)
  for(let j=-110;j<110;j++){
    const x=.171*j
    plane(x,25.79,x+.063,25.916,g+.011,up,40,[.156,.159,.148],1)
  }
}
