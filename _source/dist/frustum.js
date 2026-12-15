// Fixed runs in the *original* index stream. Never reorder coplanar faces
// or alpha geometry. The worker bounds each run once, including full travel
// of vertex shader animation. The independent CCTV feed draws uncropped.
const stride=8
export function boundRuns({v,i,opaque}){
  const step=2304
  const runs=new Float64Array(Math.ceil(opaque/step)*stride)
  // Adjacent triangles usually revisit three to six vertices. A tiny
  // direct-mapped set may miss an old entry, but never a new index.
  const seen=new Uint32Array(2048)
  let last=NaN,travel=0,dx=0,dz=0
  for(let first=0,k=0;first<opaque;first+=step,k+=stride){
    seen.fill(0xffffffff)
    const end=Math.min(opaque,first+step)
    let l=Infinity,r=-Infinity,b=Infinity,t=-Infinity,n=Infinity,f=-Infinity
    for(let j=first;j<end;j++){
      const index=i[j],slot=index&2047
      if(seen[slot]===index)continue
      seen[slot]=index
      const p=12*index,m=v[p+6],x=v[p],y=v[p+1],z=v[p+2]
      if(m!==last){
        last=m
        travel=m===903?1.56:m===905?.81:m===920?.24:m>=855&&m<=859?.823:m>=796&&m<=799?1.69:m>=800&&m<=804?.631:m===805?.013:m===806?.122:m===809?.179:m===829?.564:m===826?.028:m===810||m===811?1.026:m===812?.422:m===695?3.:m===685?.797:m===687?1.64:m===683||m===684||m===688||m===699?.069:m===652?.486:m===654?.081:m===655?.042:m===752||m===753?1.98:m===725?.007:m>=670&&m<=673?1.39:m===562?.71:m===550||m===551||m>=556&&m<=561?.49:m===470?5.4:m===462||m===464||m===477?.481:m===475||m===476?.826:m===473?.02:m===332?.647:m===338?.247:m===336?.043:m===348?1.26:m>=350&&m<=359?.22:m>=390&&m<=394?.107:m===289?.67:m===293||m===294?1.06:m===295?.728:m>=248&&m<=253?.465:m>=220&&m<=229?2.1:m>=202&&m<=204?.48:m===53?.065:m>=160&&m<=177?1.28:0
        dx=m===868||m===869||m===871?.59:m>=855&&m<=860?.89:m===289?3.46:m===290||m===291?4.95:m===66?5.1:m>=89&&m<=92?1.34:m===61||m===62?.23:m===54||m===55?2:travel
        dz=m>=901&&m<=903?.74:m===920?.12:m>=855&&m<=860?.89:m>=796&&m<=799?3.29:m===806?.071:m===829?.289:m===826?.009:m>=161&&m<=176&&(m-161)%3===0?.064:m>=813&&m<=817?3.16:m===812?.412:m===811?.081:m===686||m===690?.39:m===687?1.64:m===683||m===684||m===688||m===699?.069:m===653?.515:m===652||m===655?.034:m>=670&&m<=673?.491:m===562?.71:m===550||m===551||m>=556&&m<=561?1.87:m===462||m===464||m===477?.481:m===470?.077:m===475||m===476?.826:m===473?.02:m===332?.647:m===338?.187:m===336?.013:m>=348&&m<=359?.19:m>=390&&m<=394?.042:m===295?.684:m===290||m===291?.081:m>=248&&m<=253?.29:m===257?.03:m>=220&&m<=229?.07:m===202?.30:m===74?5.41:m>=53&&m<=55?1:m===66?.25:m===114||m===115?.025:0
        // Draught through a secondary door and its casement.
        if(m===989||m===990){dx=travel=1.27;dz=0}
        if(m===991){dx=.027;dz=.007}
        // A silver fob can share a material run with the rigid bowl.
        if(m===1000||m===1001){travel=dx=0;dz=2.06}
        if(m===1014){dx=travel=1.62;dz=.286}
        // Grille and balloons in the two-storey precinct.
        if(m===1018){travel=.251;dx=.336;dz=6.47}
        if(m===1010||m===1011){travel=0;dx=2.031;dz=1.205}
        if(m===590){travel=dx=1.56;dz=.74}
        if(m===591){travel=dx=16.3;dz=0}
        if(m===593){travel=dx=.083;dz=.291}
        if(m===992)dz=1.045
        if(m===995){travel=.041;dz=.976}
        if(m===996){travel=1.33;dx=1.18;dz=.541}
        if(m===997||m===998){travel=.638;dx=.341;dz=2.01}
        if(m===999){travel=1.149;dx=.136;dz=.47}
        if(m===914){travel=dx=.33;dz=.35}
        if(m===915){travel=dx=.94;dz=2.31}
        if(m===916){travel=dz=2.48;dx=0}
        if(m===917){travel=0;dx=dz=.25}
        if(m===921||m===922){travel=0;dx=.24;dz=3.81}
        if(m>=923&&m<=925){travel=0;dx=7.08;dz=1.2}
        if(m===926){travel=dx=2.14;dz=.69}
        if(m===984){travel=.084;dx=.037;dz=3.218}
        if(m===985){travel=0;dx=4.77;dz=.016}
        if(m===983){travel=1.89;dx=1.73;dz=1.64}
        if(m===986){travel=.087;dx=.081;dz=1.054}
        if(m===987){travel=.031;dx=.612;dz=.029}
        if(m===980){travel=dz=0;dx=.744}
        if(m===981){travel=dx=0;dz=1.176}
        if(m===934){travel=dx=dz=.76}
        if(m===936){travel=.12;dx=.73;dz=.05}
        if(m>=940&&m<=945){travel=87;dx=10.6;dz=.82}
        if(m===956||m===979){travel=dz=3.04;dx=0}
        if(m===957||m===958){travel=dx=.72;dz=0}
        if(m===959||m===967){travel=dx=.56;dz=m===959?4.4:0}
        if(m===114||m===115)dz=.064
        if(m===136){travel=dx=.187;dz=.077}
        if(m>=848&&m<=850){travel=.056;dx=0;dz=.017}
        // Moving freight. Full travel of the clock hand, conveyor and blind.
        if(m===851||m===854){travel=1.49;dx=.946;dz=1.331}
      }
      l=Math.min(l,x-dx);r=Math.max(r,x+dx)
      b=Math.min(b,y-travel);t=Math.max(t,y+travel)
      n=Math.min(n,z-dz);f=Math.max(f,z+dz)
    }
    runs[k]=first;runs[k+1]=end
    runs[k+2]=(l+r)*.5;runs[k+3]=(b+t)*.5;runs[k+4]=(n+f)*.5
    runs[k+5]=(r-l)*.5;runs[k+6]=(t-b)*.5;runs[k+7]=(f-n)*.5
  }
  return runs
}

// Same homogeneous half-spaces as the lens in view.js. No distance
// cutoff. A small margin retains all triangles straddling a plane.
export function lensPlanes(forward,right,up,lx,ly){
  const planes=[]
  for(const [axis,s] of [[right,lx],[right,-lx],[up,ly],[up,-ly]]){
    const a=forward[0]+s*axis[0],b=forward[1]+s*axis[1],c=forward[2]+s*axis[2]
    planes.push(a,b,c,Math.abs(a),Math.abs(b),Math.abs(c))
  }
  return planes
}

export function visibleRuns(runs,planes,x,y,z,mirror,draw,mirrorZ=.084,screen){
  let start=-1,end=0
  for(let k=0;k<runs.length;k+=stride){
    const dx=runs[k+2]-x,dy=runs[k+3]-y,dz=(mirror?mirrorZ-runs[k+4]:runs[k+4])-z
    let visible=true
    for(let j=0;j<planes.length;j+=6){
      if(planes[j]*dx+planes[j+1]*dy+planes[j+2]*dz+
        planes[j+3]*runs[k+5]+planes[j+4]*runs[k+6]+planes[j+5]*runs[k+7]<-.012){
        visible=false
        break
      }
    }
    if(visible&&screen?.(runs[k+2],runs[k+3],runs[k+5],runs[k+6]))visible=false
    if(visible){
      if(start<0)start=runs[k]
      end=runs[k+1]
    }else if(start>=0){draw(start,end-start);start=-1}
  }
  if(start>=0)draw(start,end-start)
}
