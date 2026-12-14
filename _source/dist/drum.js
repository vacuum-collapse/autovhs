// The basket is open at the door. Back, hoop and lifters meet behind
// the rubber throat. The wet load sits in pressed layers.
// Their pile loops and borders are woven in the travelling coordinates.
const tau=2*Math.PI
const axis=.823
const sub=(a,b)=>a.map((v,i)=>v-b[i])
function norm(a,b){
  const n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  const l=Math.hypot(...n)||1
  return n.map(v=>v/l)
}
export function basket(api,x,y,main,active,phase){
  const {vert,quad}=api
  const p=(r,t,b)=>[x+r*Math.cos(t),y+b,axis+r*Math.sin(t)]
  const m=active?860:861
  const N=active?64:48
  // The six rows of the back pan form two drawn stiffening beads.
  const pan=[[.352,.006,-1,0],[.36,.097,-1,0],[.36,.751,-1,0],
    [.349,.79,-.67,-.74],[.325,.805,-.1,-.995],[.301,.805,0,-1],
    [.277,.795,.52,-.85],[.254,.79,.06,-1],[.243,.801,-.52,-.85],
    [.13,.801,0,-1],[.118,.786,.72,-.7],[.102,.78,.1,-1],
    [.096,.79,-.63,-.78],[.048,.76,.53,-.85],[0,.76,0,-1]]
  for(let i=0;i<pan.length;i++){
    const [r,b,k,h]=pan[i]
    for(let j=0;j<=N;j++){
      const t=tau*j/N
      const id=vert(p(r,t,b),[k*Math.cos(t),h,k*Math.sin(t)],m,j/N*2.262,b,main)
      if(i&&j)quad(id-N-2,id-N-1,id-1,id)
    }
  }
  for(let j=0;j<3;j++){
    const a=phase+j*tau/3
    for(const [i,d] of [-.112,-.067,-.042,.042,.067,.112].entries()){
      const r=[.362,.347,.338,.338,.347,.362][i]
      const k=[1.,.75,.28,-.28,-.75,-1.][i]
      const n=a+d+k
      for(const [b,z] of [[.107,.023],[.14,0],[.72,0],[.759,.023]]){
        const id=vert(p(r+z,a+d,b),[-Math.cos(n),0,-Math.sin(n)],m,(a+d)*.36,b,main)
        if(i&&b>.107)quad(id-5,id-4,id-1,id)
      }
    }
  }
  if(!active)return
  // Three wrung lengths in front and two behind. In a transverse
  // section the upper and lower towels share the two edges of the blue
  // towel. The crease coordinates depend on depth as well as position.
  // This lets the material tuck underneath while keeping a finite gap.
  for(let i=0;i<5;i++){
    const back=i>=3,row=[2,0,1,1,0][i],seed=5.3*i+phase
    const U=56,V=28
    function point(u,v){
      const theta=tau*v,angle=(2*u-1)*Math.PI*.5
      const x0=.322*Math.sin(angle)
      const R=Math.sqrt(.330*.330-x0*x0)
      const t=theta+.416*Math.sin(11*u+seed)+.18*Math.sin(19*u+.117*seed)
      const pinch=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.29)
      const transverse=y=>Math.sign(y)*Math.pow(Math.abs(y),.83)
      const crest=transverse(-Math.sin(t)),lip=transverse(Math.cos(t))
      const bias=Math.sin(1.33*seed+9*u+3*t)+.47*Math.sin(13*u+seed+8*t)
      const roll=3*t+2.67*Math.sin(8*u+.25*seed)+4.73*u+seed
      const fold=7*t+2.3*Math.sin(10*u+seed)+1.4*Math.cos(17*u+seed)
      const width=.128+.02*Math.cos(11*u+seed)
      const arc=(.021*Math.cos(fold)+.032*Math.sin(roll)+.011*bias)
      const offset=.019*Math.sin(seed+6*u)+.014*Math.cos(12*u+seed*.41)
      const b=(back?.569:.188)+offset+pinch*(width*lip+arc)
      const cross=.11*Math.sin(8*u+5*b)+.158*Math.sin(4*u-4*b+1.6)+.047*Math.sin(21*u+15*b)
      const a=back?[ -1,.052+cross,1]:[-1,-.38+cross+.043*Math.sin(23*u-18*b),.33+.13*Math.cos(8*u+7*b)-.081*Math.cos(16*u-3*b),1]
      const f=crest+.09*Math.sin(fold+1.97)+.154*Math.cos(roll+.36)
      const v0=.5+.496*pinch*Math.tanh(f*1.72)/.977
      const z=R*(a[row]+(a[row+1]-a[row])*v0)
      const theta0=phase+(back?.96:-.51)+.38*Math.cos(13.9*z+2.7*x0)+.21*Math.sin(10*x0+7*b)
      const xx=x0*Math.cos(theta0)-z*Math.sin(theta0)
      const zz=z*Math.cos(theta0)+x0*Math.sin(theta0)
      return [x+xx,y+Math.max(back?.403:.001,b),axis+zz]
    }
    const grid=[]
    for(let j=0;j<=U;j++){
      const row=[]
      for(let k=0;k<V;k++)row.push(point(j/U,k/V))
      grid.push(row)
    }
    for(let j=0;j<=U;j++)for(let k=0;k<=V;k++){
      const u=j/U,v=k/V
      const pt=grid[j][k%V],along=sub(grid[Math.min(j+1,U)][k%V],grid[Math.max(j-1,0)][k%V])
      const ring=grid[Math.max(1,Math.min(U-1,j))]
      const across=sub(ring[(k+1)%V],ring[(k+V-1)%V])
      const normal=norm(along,across)
      const id=vert(pt,normal,855+i,u,v,main)
      if(j&&k)quad(id-V-2,id-V-1,id-1,id)
    }
  }
}
export const drumVS=`
  if(kind>=855&&kind<=860){
    float age=max(0.,encounter);
    float coast=clamp(age-1.5,0.,.9);
    float turn=min(age,1.5)+coast*(1.-coast/1.8);
    float theta=-5.277876*(seconds-age+turn)+2.513274*smoothstep(4.3,5.1,age);
    if(encounter>1500.)theta=0.;
    mat2 spin=mat2(cos(theta),sin(theta),-sin(theta),cos(theta));
    vec2 center=vec2(story.x,.823);
    vec2 d=spin*(P.xz-center);
    N.xz=spin*N.xz;
    if(kind!=860){
      // A soaked load slumps in the basket when the power goes. The
      // reverse carries part of the load back up the near shoulder.
      float drop=smoothstep(.55,2.38,age)-.51*smoothstep(4.3,4.92,age)+.51*smoothstep(5.,5.73,age);
      float lag=.45+.55*sin(6.283*uv.x+float(kind-855)*2.09);
      float limit=sqrt(max(.002,.1122-d.x*d.x));
      float bend=.109+drop*(.342+.091*lag);
      N.xz=vec2((1.-bend)*N.x-(d.x/limit)*bend*N.z,N.z);
      d.y-=bend*(d.y+limit);
      P.y+=.022*drop*lag;
      if(encounter>1500.){d=vec2(0.);P.y=story.y+offset+.822;}
    }
    P.xz=center+d;
  }`
export const drumFS=`
  }else if(kind>=855&&kind<=859){
    vec3 cotton=kind==855?vec3(.558,.636,.609):kind==856?vec3(.718,.679,.533):
      kind==857?vec3(.106,.262,.312):kind==858?vec3(.117,.079,.063):vec3(.393,.416,.348);
    float ribs=tex(carpet,uv*vec2(1.33,2.37)).g;
    float edgeRib=min(uv.x,1.-uv.x);
    float rib=line(edgeRib-.034,.013)+line(edgeRib-.064,.004);
    float mark=kind==855?.287:.198;
    float hem=line(edgeRib-mark,.012)+line(edgeRib-mark-.043,.005);
    float wrinkle=tex(wear,uv*vec2(.71,.93)).g;
    cotton*=.42+.69*ribs+.49*wrinkle+.19*rib-.26*line(edgeRib-.049,.004);
    if(kind==855||kind==856)cotton=mix(cotton,vec3(.047,.093,.198),min(hem,1.));
    if(kind==857)cotton+=vec3(.21,.22,.187)*(hem+rib);
    vec2 p=vec2(P.x-story.x,P.z-.823);
    float ring=1.-.85*smoothstep(.17,.335,length(p));
    float deep=1.-.87*smoothstep(.187,.63,abs(uv.y-.5)+.2*float(kind>=858));
    float daylight=.104+.59*max(0.,dot(n,normalize(vec3(.21,-1.,.31))))+.14*max(0.,n.z);
    c=cotton*(.68*daylight+.055)*deep*ring;
    c*=1.-.56*smoothstep(.14,.306,p.y);
    c+=vec3(.023,.026,.025)*ring*pow(1.-facing,3.);
    highlight(reflect(-v,n),.192,.048*ring);
  }else if(kind==860||kind==861){
    vec2 steel=abs(n.y)<.45?uv:vec2(P.x,P.z);
    vec2 h=steel*57.;
    h.x+=.5*mod(floor(h.y),2.);
    float hole=length(fract(h)-.5);
    float aa=min(.29,max(.044,fwidth(hole)));
    float open=1.-smoothstep(.187-aa,.207+aa,hole);
    vec3 ray=reflect(-v,n);
    float recess=1.-.81*smoothstep(.051,.776,uv.y);
    float keel=1.-smoothstep(.36,.88,abs(n.y));
    float bright=.256+.28*max(0.,-n.y)+.4*max(0.,n.z);
    c=vec3(.208,.225,.228)*bright*recess*(1.-.92*open);
    float band=line(ray.z-.48+.1*ray.x,.102);
    spec+=vec3(.043,.047,.049)*(.18+band)*recess*(1.-open);
    highlight(ray,.123,(.12+.32*keel)*recess*(1.-open));
`
