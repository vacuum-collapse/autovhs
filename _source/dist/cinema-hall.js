// The auditorium is set out twice. The second runs the other way
// through the picture window. Keep the floor, lamps, screen and rows on
// precisely the same marks, even when the small details are omitted.
import {fitting} from './domestic.js'
import {stalls,housePoint} from './cinema.js'
import {stallsSeating} from './cinema-seating.js'

const {PI,sin,cos,min,max,hypot,sqrt,ceil,abs}=Math
const black=[.023,.022,.021],metal=[.299,.296,.278],brass=[.646,.431,.198]
const ivory=[.832,.771,.598],enamel=[.427,.361,.283],gold=[1.239,.653,.238]
const red=[.486,.044,.023],glow=[2.448,1.39,.592]
const up=[0,0,1],toward=[0,1,0],pair=[-1,1]
const tint=(c,k)=>c.map(x=>x*k)
const mix=(a,b,t)=>a+(b-a)*t
const unit=a=>tint(a,1/(hypot(...a)||1))

// Four finishes from the front-of-house joinery to the last row.
const covers=[
  [[.447,.066,.059],[.112,.039,.037],[.256,.079,.047],[.246,.039,.035],[.273,.114,.079]],
  [[.348,.046,.039],[.174,.051,.035],[.306,.107,.067],[.391,.051,.048],[.231,.097,.054]],
  [[.055,.186,.203],[.471,.243,.086],[.376,.134,.042],[.054,.155,.171],[.239,.267,.218]],
  [[.248,.064,.136],[.126,.083,.086],[.438,.122,.069],[.214,.047,.115],[.237,.148,.166]]
]
export function cinemaColours(c,p){
  const [velour,shell,arm,curtain,wall]=covers[c.design]
  const yellow=p.material==='yellow',wood=p.material==='wood'
  return {velour,shell,arm,curtain,wall:yellow?[.428,.368,.174]:wall,
    plate:[.043,.038,.033],cream:yellow?[.741,.635,.407]:[.768,.669,.572],
    lining:wood?[.379,.156,.06]:[.17,.085,.044],
    carpet:yellow?[.411,.327,.137]:tint(velour,.456),
    rail:wood?[.436,.233,.075]:[.232,.101,.047]}
}
function auditorium(api,c,copy,tone,profile){
  const {width:W,front:F,rear:R,drop,H,stage,apron,wing}=c
  const p=(u,v,z)=>housePoint(c,u,v,z,copy)
  const [x,y]=p(0,0,0)
  const o=fitting(api,x,y,copy?-c.sign:0,copy?0:-1)
  const V=(u,v,z)=>o.vec([u,-v,z])
  const box=(u,v,z,w,d,h,col,m=468,r=0)=>o.box(u,-v,z,w,d,h,col,m,r)
  const wall=(u,v,z,w,h,col,m=466,g=1)=>o.panel(u,-v,z,w,h,col,m,g,.634)
  const rod=(a,b,r,col=brass,m=474,n=8)=>o.bar([a[0],-a[1],a[2]],[b[0],-b[1],b[2]],r,col,m,n)
  const emit=(u,v,z,n,m,a,b,col)=>api.vert(p(u,v,z),V(...n),m,a,b,col)
  const grid=(M,N,surface)=>{
    for(let j=0;j<=N;j++)for(let i=0;i<=M;i++){
      const index=surface(i/M,j/N,i,j)
      if(i&&j)api.quad(index-M-2,index-M-1,index-1,index)
    }
  }
  const dressing=profile.ornament
  const stageZ=.683-drop,body=profile.material==='yellow'?tone.cream:tint(tone.wall,.694)
  const segment=(a,b)=>ceil(abs(a)/b)
  const atFloor=(u,v,z=0)=>stalls(c,v)+z
  const breaks=[R,c.start,c.end,F]
  const pile=.886+c.baize*.241,style=2+Math.min(2,Math.floor(c.stripes*3))
  // The cut-pile centre runner and its brass channels follow the rake
  // continuously. Small coloured lenses are inset into the channels.
  for(let k=1;k<breaks.length;k++){
    const a=breaks[k-1],b=breaks[k],grade=(stalls(c,a)-stalls(c,b))/(b-a)
    const n=unit([0,-grade,1])
    const lane=(u0,u1,col,m,z,res)=>{
      grid(segment(u1-u0,res),segment(b-a,res),(s,t)=>{
        const u=mix(u0,u1,s),v=mix(a,b,t),Z=atFloor(u,v,z)
        const g=tint(col,1-.21*expEdge(u,W))
        // Repeat the carpet in house coordinates. The projected hall
        // has exactly the same run of pattern into its gangways.
        if(m===460)return o.put([u,-v,Z],n,g,m,u*pile,v*pile+100*style)
        return o.put([u,-v,Z],n,g,m,u,v)
      })
    }
    const edge=c.aisle-.041
    lane(-edge,edge,tone.carpet,460,.008,copy?.422:.208)
    for(const dir of pair){
      const offset=dir*edge
      const tile=profile.material==='tile'
      lane(offset,W*dir,tile?tone.cream:tint(tone.wall,.461),tile?467:460,0,copy?.457:.282)
      lane(offset-dir*.026,offset+dir*.028,tone.lining,463,.012,.514)
      lane(offset+dir*.026,offset+dir*.039,brass,474,.013,.839)
      if(k===2){
        for(let j=0;j<21;j++){
          const v=a+.26+j*(b-a-.52)/20
          const color=j%3===0?[2.492,1.118,.277]:[2.307,.188,.07]
          grid(1,1,(s,t)=>{
            const d=v+(t-.5)*.084
            return emit(offset+(s-.5)*.022,d,atFloor(offset,d,.014),n,21,s,t,color)
          })
        }
      }
    }
  }
  function expEdge(u,w){return Math.exp(-4.61*(w-abs(u)))}
  // The upper walls turn into the ceiling in a rolled plaster quadrant.
  // Coved and ribbed versions use the same arch centres.
  const roll=.227+1.443*profile.complexity
  const ceiling=tint(tone.cream,c.design===2?.416:.693)
  o.plane([-W+roll,-F,H],[2*(W-roll),0,0],[0,F-R,0],[0,0,-1],ceiling,468,1,.637)
  for(const s of pair){
    const cove=(v,Vr,r,w,col,segments)=>{
      grid(segments,12,(q,t)=>{
        const a=q*PI/2,u=s*(W-roll+r*sin(a)),z=H-roll+r*cos(a)
        return o.put([u,-mix(v,Vr,t),z],[-s*sin(a),0,-cos(a)],col,w,q,t,.88+.13*cos(a*5))
      })
    }
    cove(R,F,roll,468,ceiling,15)
    for(let i=0;i<c.bays;i++){
      const period=(F-R)/c.bays,a=R+i*period,b=a+period
      const v=a+period*.53,h=stalls(c,v)
      const ribbed=c.wallType===2&&i%2===0
      const M=copy?7:11,N=copy?10:17
      grid(M,N,(q,t)=>{
        const y=mix(a,b,q),z=mix(stalls(c,y),H-roll,t)
        return o.put([W*s,-y,z],[-s,0,0],body,466,q,t,.894+.126*sin(q*PI))
      })
      // A carpeted dado, rail, ribbed sound trap and a separate brass
      // divider at each joint. Each stave reaches the correct floor level.
      for(const [z,d,w,col,m] of [[.055,.11,.056,tone.lining,463],[.919,.108,.096,tone.rail,463],[.998,.016,.105,brass,474]]){
        grid(M,1,(q,t)=>{
          const y=mix(a,b,q)
          return o.put([s*(W-w),-y,stalls(c,y)+z+(t-.5)*d],[-s,0,0],col,m,q,t)
        })
      }
      const base=max(stalls(c,a),h)+1.104,height=H-roll-base-.239
      if(c.wallType>0){
        const inset=(s>0?1:-1)
        const [X,Y]=p((W-.013)*s,v,0)
        const [nx,ny]=V(-inset,0,0)
        const f=fitting(api,X,Y,nx,ny)
        f.panel(0,.012,base,period-.291,height,tone.wall,466,1,.479)
        f.frame(0,.017,base,period-.272,height,[[0,0],[.019,.021],[.067,.043],[.086,.034],[.11,.009]],tone.rail,463)
        if(ribbed){
          const ribs=11
          for(let j=0;j<ribs;j++){
            const l=(j/(ribs-1)-.5)*(period-.659)
            f.box(l,.073,base+.194,.039,.078,height-.388,tint(tone.cream,.48),468)
          }
        }
        if(!copy&&dressing>.41){
          f.frame(0,.053,base+.071,period-.414,height-.142,[[0,0],[.005,.011],[.013,.009]],brass,474)
        }
      }
      if(i!==0){
        const h=stalls(c,a)
        box(s*(W-.082),a,h,.172,.181,H-roll-h,tone.lining,463)
        box(s*(W-.171),a,h+.06,.024,.076,H-roll-h-.06,brass,474)
        if(c.wallType!==0)cove(a-.079,a+.078,roll-.086,468,tone.cream,13)
      }
      if(!copy||i%2===0){
        const [X,Y]=p((W-.323)*s,v,h+2.139)
        const [nx,ny]=V(-s,0,0)
        const f=fitting(api,X,Y,nx,ny,h+2.139)
        f.box(0,-.183,-.276,.282,.127,.551,brass,474,.013)
        for(const z of [-.202,.202]){
          f.box(0,-.104,z-.021,.291,.211,.041,tone.rail,463)
          f.box(0,.011,z-.011,.314,.021,.022,brass,474)
        }
        const col=c.failed[i]?tint(ivory,.224):glow
        for(let k=-1;k<=1;k++){
          f.turn(k*.094,-.036,-.185,[[.036,0],[.047,.031],[.047,.342],[.039,.37]],col,471,8)
        }
      }
    }
    // Warm cove lighting behind a cornice lip.
    box(s*(W-.126),(F+R)*.5,H-roll-.288,.311,F-R,.186,tone.cream,468)
    box(s*(W-.284),(F+R)*.5,H-roll-.217,.016,F-R,.047,gold,471)
  }
  for(let i=0;i<=c.bays;i++){
    const v=R+i*(F-R)/c.bays
    if(i>0&&i<c.bays&&c.wallType!==0)
      box(0,v,H-.106,2*(W-roll)+.038,.169,.108,tone.cream,468)
  }
  // Diffusers and the stamped round returns above the two banks.
  for(const dir of pair)for(let i=0;i<4;i++){
    if(i===0&&c.circle)continue
    const u=dir*3.48,v=R+2.211+3.655*i
    o.turn(u,-v,H-.174,[[.001,0],[.279,.028],[.312,.067],[.317,.164]],gold,471,18)
    o.turn(u,-v,H-.078,[[.311,0],[.341,.021],[.342,.052],[.421,.078]],brass,474,18)
  }
  for(const v of [R+4.16,R+11.36]){
    o.turn(0,-v,H-.086,[[.002,0],[.402,.003],[.496,.079]],black,465,24)
    for(let j=0;j<4;j++){
      const r=.089+j*.098
      o.turn(0,-v,H-.118,[[r,.008],[r+.023,.012],[r+.043,.078]],tone.cream,468,22)
    }
  }
  // The back wall of the second auditorium opens into the operating box.
  if(!copy){
    const f=fitting(api,c.x,R,0,1)
    for(const s of pair)f.panel(s*(W+1.092)/2,0,0,W-1.092,H,tone.wall,466,1,.371)
    f.panel(0,0,2.371,2.184,H-2.371,tone.wall,466)
    for(const s of pair){
      f.box(s*1.114,.061,0,.116,.176,2.466,tone.rail,463)
      f.box(s*.946,.092,2.608,.46,.107,.301,black,465)
    }
    f.box(0,.043,2.366,2.302,.083,.086,tone.rail,463)
    f.box(0,.039,3.129,.736,.094,.418,black,465)
    f.disc(0,.088,3.361,.089,metal,43,22)
    f.disc(0,.091,3.361,.061,[2.994,2.62,1.829],21,22)
  }else{
    const j=c.rearY
    // Apertures are cut in a single two-sided masonry wall. Both
    // jambs continue the full depth to the brass bead at the front.
    const hatch=(a,b,z,Z)=>{
      const [x,y]=p(0,R-.098,0)
      const f=fitting(api,x,y,c.sign,0)
      f.box((a+b)*.5*c.sign,0,z,b-a,.196,Z-z,tone.wall,466)
    }
    const lower=c.upper+.866,top=c.upper+2.036
    hatch(-W,W,0,lower);hatch(-W,W,top,H)
    hatch(-W,-.294,lower,top)
    hatch(.294,.583,lower,top)
    hatch(1.898,W,lower,top)
  }
  if(c.circle){
    // Curved front of the upper circle. The diamond inlays and light
    // slot follow the curve, including their returns at the ends.
    const lip=(q,d=0)=>[q*W,R+3.211-1.385*q*q+d]
    const strip=(z,h,d,col,m,N=44)=>grid(N,1,(s,t)=>{
      const [u,v]=lip(2*s-1,d)
      return o.put([u,-v,z+h*t],unit([.368*(2*s-1),-1,0]),col,m,s,t)
    })
    for(const [z,h,d,col,m] of [[3.676,.186,.0,tone.cream,468],[3.86,.655,.003,tone.rail,463],[4.512,.086,.031,brass,474],
      [3.809,.041,.018,gold,471],[3.727,.022,.011,brass,474]])strip(z,h,d,col,m)
    grid(32,3,(s,t)=>{
      const [u,v]=lip(2*s-1)
      return o.put([u,-mix(R,v,t),3.676],[0,0,-1],tone.cream,468,s,t)
    })
    for(let j=0;j<23;j++){
      const a=(j-11)/11.5,d=.0419
      const k=tint(j%2?tone.curtain:tone.cream,.732)
      const points=[[a-d,4.173],[a,3.902],[a,4.443],[a+d,4.173]]
      let idx
      for(const [t,z] of points){
        const [u,v]=lip(t,.009)
        idx=o.put([u,-v,z],[0,-1,0],k,468,t,z)
      }
      api.quad(idx-3,idx-2,idx-1,idx)
    }
    for(const s of pair){
      o.turn(s*3.48,-(R+2.211),3.512,[[.01,0],[.136,.045],[.153,.091],[.132,.165]],glow,471,16)
    }
    // The second projection port opens underneath the balcony.
    if(!copy)for(let k=0;k<2;k++){
      const v=R+.482+.746*k
      box(0,v,3.802,W*1.772,.814,.287-.175*k,tone.rail,463)
      for(let j=-13;j<=13;j++){
        const u=j*.541
        box(u,v,4.087-.18*k,.514,.209,.857,tint(tone.velour,1+.123*cos(j)),461)
        box(u,v+.078,4.206-.18*k,.474,.201,.45,tone.shell,463)
      }
    }
  }
  stallsSeating(api,c,copy,tone,profile)
  // Stage wing exits. Only the one in the first auditorium can be used.
  const apronW=wing-1.107
  for(const s of pair){
    wall(s*wing,F,-drop+2.157,2.035,H+drop-2.157,tone.wall)
    wall(s*(W-.144),F,-drop,.291,H+drop,tone.wall)
    for(const hand of pair){
      box(s*wing+hand*1.008,F-.036,-drop,.119,.162,2.198,tone.rail,463,.012)
      box(s*wing+hand*.94,F-.06,-drop,.029,.133,2.136,brass,474)
    }
    box(s*wing,F-.052,2.134-drop,2.119,.129,.117,tone.rail,463)
    box(s*wing,F-.111,2.348-drop,.738,.147,.283,black,465,.012)
    o.panel(s*wing,-F+.186,2.37-drop,.696,.244,[.072,.489,.241],21)
    o.text('EXIT',s*wing,-F+.189,2.497-drop,.156,[2.663,2.968,2.149],.613,{emissive:true,tracking:.097})
    if(copy||s!==c.sign){
      box(s*wing,F+.037,-drop,1.927,.081,2.148,tone.rail,463)
      for(const k of pair){
        const u=s*wing+k*.452
        box(u,F-.029,-drop,.876,.041,2.096,tone.lining,463)
        box(u,F-.109,.883-drop,.768,.091,.037,brass,474,.009)
        box(u,F-.066,.041-drop,.849,.023,.174,brass,474)
      }
    }
  }
  wall(0,F,-drop,2*(apronW+.128),H+drop,tone.wall)
  box(0,(apron+F)/2,-drop,2*apronW,F-apron,.669,tone.rail,463)
  box(0,(apron+F)/2,stageZ-.026,2*apronW+.071,F-apron+.051,.031,brass,474)
  // A continuous black acoustic cavity behind the panels, broken by
  // a narrow brass stile between neighbouring perforated grilles.
  wall(0,apron-.012,-drop+.047,apronW*2-.037,.541,black,466)
  const grilles=ceil(apronW/.58),period=apronW*2/grilles
  for(let i=0;i<grilles;i++){
    const u=period*(i+.5)-apronW
    grid(5,2,(s,t)=>o.put([u+period*(s-.5),-apron+.021,.071-drop+t*.522],toward,
      tint(tone.rail,1.093),466,2+s,t,1.126))
    box(u-period*.5,apron-.038,.043-drop,.026,.037,.572,tone.lining,463)
    box(u-period*.5,apron-.058,.101-drop,.007,.012,.462,brass,474)
  }
  box(0,apron-.031,.591-drop,apronW*2,.047,.029,tone.lining,463)
  box(0,apron-.054,.607-drop,apronW*2,.011,.007,brass,474)
  for(const s of pair){
    const u=s*(apronW-.866)
    for(let j=0;j<4;j++){
      const v=apron-.819+j*.263
      box(u,v,-drop,1.066,.278,.171*(j+1),tone.rail,463)
      box(u,v-.119,.171*(j+1)-drop-.018,1.07,.043,.023,brass,474)
      box(u,v-.139,.171*(j+1)-drop-.084,.48,.016,.029,gold,471)
    }
  }
  // The sprung arch is a sweep through two quarter-circles with a
  // genuine soffit. It stops short of the gaps into the stage wings.
  const a=c.screenW*.5+.437,top=c.screenZ+c.screenH*.5+.491
  const bend=.151+1.023*profile.complexity
  const maxDepth=apronW-a-.076
  const curve=[]
  const station=(u,z,n,h)=>curve.push({u,z,n,h})
  station(-a,stageZ,-1,0)
  for(const s of [-1,1]){
    for(let j=0;j<=14;j++){
      const phi=(s<0?14-j:j)*PI/28
      station(s*(a-bend+bend*sin(phi)),top-bend+bend*cos(phi),s*sin(phi),cos(phi))
    }
    if(s<0)for(let k=1;k<16;k++)station((a-bend)*(k/8-1),top,0,1)
    else station(a,stageZ,1,0)
  }
  const cols=curve.length-1
  const arch=(low,high,d,D,col,m)=>{
    const face=mix(0,1,D-d)
    grid(cols,1,(s,t,i)=>{
      const q=curve[i],r=mix(low,high,t),v=mix(d,D,t)
      const norm=unit([q.n*face,high-low,q.h*face])
      return o.put([q.u+q.n*r,-v,q.z+q.h*r],norm,col,m,s,t,1.019-.056*t)
    })
  }
  const v=stage+.09
  arch(0,.0,c.screenY+.158,v,brass,474)
  arch(0,.093,v,v-.034,tone.cream,468)
  arch(.093,.14,v-.034,v-.071,brass,474)
  arch(.14,maxDepth,v-.071,v+.081,tint(tone.curtain,1.23),468)
  const ribs=2+roundN(5*dressing+profile.complexity*2)
  for(let j=0;j<ribs;j++){
    const p=(j+.423)/ribs,r=.192+(maxDepth-.238)*p,D=mix(v-.072,v+.079,p)-.024
    arch(r-.013,r,D,D-.041,j%2?tone.cream:brass,j%2?468:474)
    arch(r,r+.019,D-.041,D-.026,j%2?brass:gold,j%2?474:471)
  }
  arch(maxDepth-.018,maxDepth,v+.074,v+.017,tone.cream,468)
  arch(maxDepth,maxDepth,v+.017,F-.012,tint(tone.cream,.646),468)
  screen(api,c,copy,tone,p,o,V,emit,grid)
}
const roundN=Math.round

function screen(api,c,copy,tone,p,o,V,emit,grid){
  const {screenW:W,screenH:H,screenZ:Z,screenY:y}=c
  const bottom=Z-H*.5,top=Z+H*.5
  o.box(0,-y-.058,bottom-.094,W+.248,.102,H+.188,black,465)
  grid(4,4,(s,t)=>emit((s-.5)*W,y,bottom+t*H,[0,-1,0],472,s+(copy?2:0),t,[1.011,.964,.843]))
  for(const s of [4,3,2,1]){
    api.letter(String(s),p(0,y-.006,Z),V(0,-1,0),H*.492,[s,copy?1:0,H],H*.733,
      {material:473,emissive:true,font:'regular'})
  }
  const w=W*.5+.413,d=y-.18,open=W*.53
  // A true pleat with a hem. Fold normals are transformed with the
  // pulley travel by the vertex shader. No texture stretch on opening.
  for(const hand of pair){
    const k=copy?18:26,bands=copy?9:16
    grid(k*7,bands,(s,t)=>{
      const f=s*PI*2*k+hand*.122+.241*t*sin(s*15+hand*.123)+t*.19
      const u=hand*(w*(1.-s)-.016),v=d+.052*sin(f)+.012*t*t*sin(5*s)
      const z=top+.166-(H+.364)*t-.017*(1.-cos(f))
      const weight=.782+.312*cos(f+.42)-.097*sin(13*s+t*.74)
      const n=unit([-.052*cos(f)*2*PI*k/w*hand,1.,.017*sin(f)])
      return o.put([u,-v,z],n,tone.curtain,470,hand*s*open,(copy?2:0)+t,weight)
    })
    o.box(hand*(w-.027),-y+.141,bottom-.173,.397,.319,H+.39,tint(tone.curtain,.611),469)
  }
  o.box(0,-d,top+.128,2*w,.146,.119,tone.rail,463)
  grid(121,3,(s,t)=>{
    const u=2*w*(s-.5),f=2*PI*31*s,z=top+.316-t*(.311+.104*abs(sin(PI*5*s)))
    return o.put([u,-d+.131+.042*sin(f),z],unit([-.85*cos(f),1,0]),tint(tone.curtain,.948),469,u,t,.871+.328*cos(f))
  })
  if(copy)return
  // A single, closed rectangular pyramid for analytic scattering.
  const O=[0,c.rear-.112,3.361],depth=y-.017
  const triangle=(A,B,C,D,n)=>{
    const put=q=>emit(...q,n,479,0,0,[W/2,H/2,Z])
    api.decal(put(A),put(B),put(C),put(D))
  }
  const q=(s,t)=>[s*W*.5,depth,Z+t*H*.5]
  triangle(q(-1,-1),q(1,-1),q(-1,1),q(1,1),[0,1,0])
  for(const s of pair){
    triangle(O,O,q(s,-1),q(s,1),unit([s,-W*.5/(depth-O[1]),0]))
    triangle(O,O,q(-1,s),q(1,s),unit([0,-s*(Z+s*H*.5-O[2])/(depth-O[1]),s]))
  }
}
export function cinemas(room,api,tone){
  for(const copy of [false,true])auditorium(api,room.custom,copy,tone,room.profile)
}

