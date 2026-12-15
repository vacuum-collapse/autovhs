// Swing through a pressure cycle, independently of the observer. The
// starting angle is built into the mesh. Its two hinge coordinates are
// available even after a cut, an upload or a long floating-origin walk.
// No change of state is needed while the suite is out of sight.
export const draughtVS=`
  if(kind==989||kind==990){
    float side=sign(uv.x);
    vec2 pin=uv-vec2(side*64.,0.);
    float t=.026*seconds+.166*pin.x-.074*pin.y;
    float phase=fract(t-.035*side);
    float open=smoothstep(.04,.31,phase)*(1.-smoothstep(.59,.87,phase));
    float angle=-side*(.941*open+.041*sin(2.7*seconds+.49*pin.x)*open);
    float co=cos(angle),si=sin(angle);
    mat2 swing=mat2(co,si,-si,co);
    vec2 arm=point.xy-pin;
    P.xy+=swing*arm-arm;
    N.xy=swing*N.xy;
    L*=.904+.187*open+.128*N.x*open;
    uv=vec2(0.);
    kind=kind==989?179:182;
  }
  if(kind==991){
    float side=uv.x>=16.?1.:-1.;
    if(side>0.)uv.x-=16.;
    float t=seconds*.48-point.y*.62;
    float gust=smoothstep(.23,.94,sin(t+.371*sin(.851*t)));
    float hem=smoothstep(.535,.994,uv.y);
    float draw=hem*gust*(1.+sin(t*3.1+uv.y*4.6));
    P.x+=.013*side*draw;
    P.z+=.003*draw;
    kind=826;
  }
`

// Same pressure curve as the vertex shader. The loose leaves can be
// several rooms off the walked line and have no encounter clock.
const {min,max,sin,cos,hypot}=Math
function fade(a,b,x){
  const u=min(1,max(0,(x-a)/(b-a)))
  return u*u*(3-2*u)
}
export function draughtAngle(x,y,side,t){
  const time=.026*t+.166*x-.074*y-.035*side
  const p=time-Math.floor(time)
  const open=fade(.04,.31,p)*(1-fade(.59,.87,p))
  return -side*open*(.941+.041*sin(2.7*t+.49*x))
}

export function suitePanels(c,f,add){
  for(const g of c.suite.ports){
    if(g.kind!=='leaves'||f.z>g.h)continue
    for(const side of [-1,1]){
      const arm=side*(g.w*.5-.036)
      const x=g.x-g.ny*arm-.109*g.nx,y=g.y+g.nx*arm-.109*g.ny
      const angle=-side*g.angle+(g.moving?draughtAngle(x,y,side,f.t??0):0)
      const u=-side*(g.w*.5-.05)*cos(angle),d=side*(g.w*.5-.05)*sin(angle)
      add(x,y,g.nx*d-g.ny*u,g.ny*d+g.nx*u,.809)
    }
  }
}

// Cross-fade through the reveal. The floor above the missing ceiling
// and the pitched glass lantern have substantially longer returns.
export function suiteVolume(c,f){
  let weight=0,height=0,air=0
  for(const q of c.suite.rooms){
    const dx=max(q.x-f.x,0,f.x-q.X),dy=max(q.y-f.y,0,f.y-q.Y)
    if(dx>.81||dy>.81)continue
    const u=1-fade(.018,.81,hypot(dx,dy))
    let h=q.h+(q.loft?.h||0)
    if(q.lantern){
      const {w,d}=q.lantern
      const along=fade(-.18,.18,d*.5-Math.abs(q.my-f.y))
      h+=along*(.413+.071*w)*max(0,1-2*Math.abs(f.x-q.mx)/w)
    }
    air+=u*(.436+.691*fade(43,327,h*q.w*q.L)-.131*fade(0,7,q.stock))
    height+=u*h
    weight+=u
  }
  return weight?{height:height/weight,air:air/weight}:{height:c.height,air:1}
}
