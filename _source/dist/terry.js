// Three layers of towelling joined by two soft turns. The exposed
// edge curls back on itself. This is a closed sheet even when the
// camera can see right under the top towel of the load.
export function cleanFold(api,x,y,z,w,d,h,angle,seed,dye,near=true){
  const ca=Math.cos(angle),sa=Math.sin(angle)
  const tilt=([a,b,c])=>[a*ca-b*sa,b*ca+a*sa,c]
  const center=api.light(x,y,z+h*.66,[0,-.669,.743])
  const color=(shade,n)=>{
    const a=shade*(.802+.28*n[2]+.086*n[0]-.143*n[1])
    const c=dye.map((v,i)=>v*a*(.032+center[i]))
    c.banks=center.banks;return c
  }
  // depth, rise, tangent angle of the knit, local occlusion
  const path=[
    [-.45,0,-.8,.61],[.39,0,-.87,.6],[.478,.028,-.52,.62],[.49,.128,0,.81],[.481,.259,.53,.9],
    [.425,.317,1,.53],[.474,.374,-.52,.72],[.489,.458,0,.92],[.483,.622,.37,.85],
    [.416,.667,1,.52],[.487,.706,-.44,.68],[.499,.826,0,.89],[.482,.956,.62,.97],
    [.411,1,1,1],[-.416,1,1,1],[-.483,.961,1.42,.97],[-.493,.87,2,1],
    [-.48,.748,2.52,.81],[-.406,.682,3,.54],[-.473,.628,1.61,.62],
    [-.504,.516,2,.97],[-.487,.397,2.44,.75],[-.41,.331,3,.49],
    [-.479,.278,1.48,.69],[-.491,.145,2,.79],[-.473,.052,2.48,.74]
  ]
  const N=near?7:3
  const point=(u,[b,q])=>{
    const f=u*2-1,delta=Math.cos(u*9+seed+q*.48)*.006+Math.sin(u*19+.7*seed+q*3)*.002
    const fold=q+.022*Math.sin(u*12+seed+q)*Math.sin(q*Math.PI)
    const v=b*d+delta*Math.min(1,Math.abs(b*3))
    const [X,Y]=tilt([(w*.5-.005*Math.pow(Math.sin(3*Math.PI*q),2))*f,v,0])
    return [x+X,y+Y,z+h*fold]
  }
  for(const s of [-1,1]){
    const u=s*.5+.5,n=tilt([s,0,0])
    const v=api.vert(point(u,[0,.5]),n,866,u,.5,color(.608,n))
    for(let i=0;i<=path.length;i++){
      const b=path[i%path.length]
      const id=api.vert(point(u,b),n,866,u,b[1],color(.72*b[3],n))
      if(i)api.quad(v,id-1,v,id)
    }
  }
  for(let i=0;i<=path.length;i++){
    const row=path[i%path.length],[b,q,a,shade]=row
    for(let j=0;j<=N;j++){
      const u=j/N,phi=.5*Math.PI*a,lean=.068*Math.sin(seed+11*u+b)
      const n=tilt([lean,Math.cos(phi)*Math.cos(lean),Math.sin(phi)*Math.cos(lean)])
      const id=api.vert(point(u,row),n,866,u,(b+.5)+q*.083,color(shade,n))
      if(i&&j)api.quad(id-N-2,id-N-1,id-1,id)
    }
  }
}
export const terryFS=`
  }else if(kind==866){
    vec3 warp=tex(carpet,uv*vec2(.986,.91));
    float nap=.38+.82*warp.g+.27*tex(patina,uv*.71).g+.12*finish.b;
    nap*=1.-.21*line(uv.x-.041,.006)-.13*line(uv.x-.952,.003);
    c=vec3(nap);
    float woven=line(uv.x-.786,.017)+line(uv.x-.839,.008);
    c*=mix(vec3(1.),vec3(.11,.24,.315),woven);
    c+=vec3(.09,.084,.063)*pow(1.-facing,3.);
`
