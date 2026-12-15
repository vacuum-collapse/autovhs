import {applianceShader,range,refrigerator,stoveContents} from './appliances.js'
import {cabinetShader,kitchenPlan,kitchenCabinetry} from './cabinetry.js'
import {breakfastShader,fillShelves,breakfast} from './breakfast.js'
import {fitting} from './domestic.js'
import {microwave} from './receiver.js'

// The appliance, cabinet, dish and brewer groups each open a fresh
// conditional. This bounds nesting on GLSL ES drivers, even when the
// domestic material family and its neighbours are visible together.
export const kitchenShader=`
  }else if(kind==264){
    // Finely speckled laminate. Patchy grazing highlights break at the lip.
    vec3 chips=tex(carpet,plane*5.61);
    vec3 chalk=tex(patina,plane*1.52);
    float fleck=smoothstep(.552,.718,chips.b+.14*chalk.r);
    float matte=.82+.17*chips.r+.12*chalk.g+.18*fleck-.183*muck;
    c=vec3(matte);
    c*=1.-.112*upkeep.y*(.641+chalk.r);
    vec3 r=reflect(-v,normalize(n+.039*(chalk.gbr-.52)));
    highlight(r,.105+.125*upkeep.z,.051);
    spec=vec3(.012)*pow(1.-facing,3.);
  }else if(kind==267||kind==269){
    // Glazed backsplash, or softer marbled sheet vinyl with welded joins.
    bool wall=kind==267;
    float g=edge(.5-box);
    float width=wall?.012:.00345;
    float joint=line(g,width);
    float shoulder=1.-smoothstep(.0,width*2.7,g);
    vec3 skin=tex(patina,plane*(wall?1.12:.81));
    vec3 vein=tex(wear,plane*1.63+.051*(skin.gb-.49));
    float tooth=tex(carpet,plane*2.83).g;
    c=vec3(.817+.16*skin.g+.11*tooth+.072*vein.r-.121*muck);
    if(!wall)polished=(.47+.25*skin.g)*(1.-.84*joint);
    if(!wall)c*=.812+.347*vein.g+.061*skin.b;
    c*=1.-(.271+.34*upkeep.z+.188*muck)*joint+.097*shoulder;
    vec3 r=reflect(-v,normalize(n+.032*(skin.bgr-.498)));
    float rough=(wall?.093:.178)+.067*upkeep.z+.048*skin.r;
    highlight(r,rough,(wall?.105:.043)*(1.-.84*joint));
    spec+=vec3(.016)*pow(1.-facing,3.)*smoothstep(.012,.173,L.g);
  ${cabinetShader}
  ${applianceShader}
  ${breakfastShader}
`

function originalVinyl(o,room,design){
  const {c,side:s,w,split,end,oven,home}=room.custom
  const X=t=>s*t
  const {left,right,fridge}=design
  // Minimise the seam at the carpet change. Dim the final strip of
  // vinyl under the cabinet toe kick and the outside wall.
  const nx=Math.round(2*w/.39),ny=Math.round((end-split-.16)/.39)
  const dx=2*w/nx,dy=(end-split-.16)/ny
  const tileTone=home.note>.48?[.491,.461,.376]:[.386,.423,.389]
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
    const tile=(i+j)%2?1:.876
    for(let t=0;t<=2;t++)for(let r=0;r<=2;r++){
      const x=c-w+dx*(i+r*.5)-oven,d=dy*(j+t*.5)
      const toe=fridge&&X(x)>right?.731:.556
      const gap=Math.hypot(Math.max(0,left-X(x)),Math.max(0,d-toe))
      const kick=1-.744*Math.exp(-3.97*gap)
      const edge=1-.293*Math.exp(-7*Math.min(x+oven-c+w,c+w-oven-x))
      const k=o.put([x,d,.008],[0,0,1],tileTone,269,r*.5,t*.5,tile*kick*edge)
      if(t&&r)o.quad(k-4,k-3,k-1,k)
    }
  }
}

// Each course is a strip cut from one roll. Carry the pattern over the
// two right angles, so that a dark square on the wall continues the
// light one at your feet. Both outside edges end on whole tiles.
function floorCovering(api,room,g){
  const {side:s,c,end,split,oven,rental:r,home}=room.custom
  const o=fitting(api,c,end),from=-r.left,to=r.right-(r.tiled?.038:0)
  const W=to-from,B=end-split-.16,H=2.697-.008
  const {round,floor,min,max,hypot,exp}=Math
  const pitch=r.vinyl==='band'?.338:r.vinyl==='terrazzo'?.529:.433
  const nx=round(W/pitch),ny=round(B/pitch),nz=round(H/pitch)
  const dx=W/nx,dy=B/ny,dz=H/nz
  const cream=home.note>.48?[.594,.553,.427]:[.487,.529,.485]
  const accent=home.cloth<.33?[.237,.103,.057]:home.cloth<.66?[.071,.19,.172]:[.133,.148,.157]
  const limit=floor((r.hatch?end-r.hatch.y-.246:B-.127)/dy)
  const width=r.pocket?to-s*(r.pocket.x-c)-.103:W
  // The ceiling plinth must bear on one continuous surface, even
  // when the peninsula spans more than half of the back wall.
  const arch=r.stations.find(p=>p.fold)
  const support=arch?to-s*(arch.x-c)+arch.w*.5+.079:0
  const reach=min(floor(width/dx),max(round(nx*(.477+.472*home.glass)),Math.ceil(support/dx)))
  const turn=nx+nz
  for(let j=0;j<ny;j++){
    const wrap=r.tiled&&j>=1&&j<limit
    for(let i=0;i<(wrap?turn+reach:nx);i++){
      const base=i<nx,wall=!base&&i<turn
      const n=base?[0,0,1]:wall?[-s,0,0]:[0,0,-1]
      const edge=min(i,j,(wrap?turn+reach:nx)-i-1,ny-j-1)
      const even=(i+j)%2===0
      const inlay=r.vinyl==='band'?edge===1||edge>1&&i%5===3&&j%5===2:
        r.vinyl==='terrazzo'?wrap&&j%5===2:r.vinyl==='diamond'?even&&i%2:even
      const tone=inlay?accent:cream
      const dim=r.vinyl==='terrazzo'?1-.091*((i*17+j*31)%7)/6:even?.936:.843
      const N=base||wall?2:1
      for(let b=0;b<=N;b++)for(let a=0;a<=N;a++){
        const u=a/N,v=b/N,d=dy*(j+v)
        const x=!wrap&&i+u===nx?r.right:from+dx*(i+u)
        const q=base?x:wall?to:to-dx*(i+u-turn)
        const z=base?.008:wall?.008+dz*(i+u-nx):2.697
        let shade=dim
        if(base){
          const local=q-s*(oven-c)
          const toe=g.fridge&&local>g.right?.731:.556
          const gap=hypot(max(0,g.left-local,local-g.space),max(0,d-toe))
          shade*=1-.744*exp(-3.97*gap)
          shade*=1-.281*exp(-7*min(q-from,to-q))
        }else if(wall)shade*=1-.288*exp(-6*min(z,2.7-z))
        if(r.vinyl==='diamond'&&a===1&&b===1&&N===2)shade*=inlay?1.271:.538
        const k=o.put([s*q,d,z],n,tone,269,u,v,shade)
        if(a&&b)o.quad(k-N-2,k-N-1,k-1,k)
      }
    }
  }
}

export function kitchen(api,room){
  const {oven,end,rental}=room.custom
  const o=fitting(api,oven,end)
  const design=kitchenPlan(room)
  const {cooker,fridge}=design
  if(rental)floorCovering(api,room,design)
  else originalVinyl(o,room,design)
  kitchenCabinetry(api,o,room,design,fillShelves)
  breakfast(api,o,room,design)
  if(cooker){range(o,room,design);stoveContents(o,room,design)}
  if(fridge)refrigerator(api,o,room,design)
  microwave(api,room)
}
