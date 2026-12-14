import {printUV} from './printing.js'
const normal=[0,-1,0],white=[1,1,1]

// Printed film behind a front sheet of opal acrylic. The rolled edge
// cuts off part of the tube light at the returns. An unpowered film
// still picks up the shop lights, including spill from the skylight.
export function lightbox(g,name,x,y,z,w,h,power=null,method=601){
  const {min,max,ceil,exp,cos}=Math
  const cols=max(4,ceil(w/min(.37,w*.118))),rows=max(4,ceil(h/min(.083,h*.241)))
  for(let j=0;j<=rows;j++){
    const v=j/rows
    for(let i=0;i<=cols;i++){
      const u=i/cols,at=[x+w*(u-.5),y,z+h*(.5-v)]
      const side=min(u,1-u)*w,end=min(v,1-v)*h
      const shade=(1-.266*exp(-side/.048))*(1-.18*exp(-end/.029))
      const broad=w>h
      const tube=(broad?v-.5:u-.5)*Math.PI*2
      const spill=shade*(.94+.082*cos(tube*(min(w,h)>.46?2:1))+.059*cos(u*10.4-1.11))
      const L=g.lit(at,normal,white,power?.186:.93*shade)
      if(power)for(let k=0;k<3;k++)L[k]+=power[k]*spill
      const [s,t]=printUV(name,u,v)
      const a=g.vertex(at,normal,power?602:method,s,t,white,1,L)
      if(i&&j)g.api.quad(a-cols-2,a-cols-1,a-1,a)
    }
  }
}
