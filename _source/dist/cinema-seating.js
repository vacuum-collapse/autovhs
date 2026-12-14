// Tip-up cinema chair. The pan and its ply backing are one rigid body.
// Every pedestal is shared by the two seats either side. Its foot is cut
// to the actual local rake instead of standing on a horizontal platform.
import {seatSite,seatRest,stalls,housePoint} from './cinema.js'
import {fitting} from './domestic.js'

const {sin,cos,hypot,abs,max,min,round}=Math
const pair=[-1,1]
const black=[.023,.022,.023],dark=[.038,.031,.027],brass=[.64,.407,.138]
const ivory=[.87,.822,.653],warm=[1.926,.716,.254],steel=[.092,.085,.081]
const mix=(a,b,t)=>a+(b-a)*t
const tint=(rgb,k)=>[rgb[0]*k,rgb[1]*k,rgb[2]*k]
const random=(i,s)=>((Math.imul(i^s,0x572a1f7b)>>>6)&65535)/65536
const rotate=(x,y,nx,ny)=>[ny*x+nx*y,-nx*x+ny*y]

// The smaller meshes use the same end points and the same knife edge
// between cloth and timber. Only unseen piping and fasteners are omitted.
const back=[
  [-.211,-.108,.58],[-.093,-.064,.54],[-.091,.073,.79],
  [-.106,.371,1.12],[-.134,.601,1.072],[-.163,.633,1.17],
  [-.227,.631,.916],[-.261,.603,.87],[-.214,.062,.77]
]
const rear=[
  [-.262,.586,.76],[-.267,.609,1.141],[-.287,.606,.82],
  [-.254,.111,.716],[-.227,-.101,.551],[-.209,-.106,.61]
]
const pad=[
  [-.036,.017,.607],[.376,.017,.673],[.388,.052,.728],
  [.378,.081,.884],[.344,.095,1.107],[.043,.082,.891],[-.031,.063,.713]
]
const base=[
  [-.026,-.036,.521],[.369,-.036,.63],[.382,-.024,.814],
  [.385,.011,1.017],[.364,.024,.958],[-.032,.024,.774]
]
const lowBack=[[-.225,-.084,.61],[-.093,-.054,.72],[-.109,.364,.99],[-.143,.606,1.097],
  [-.198,.636,1.183],[-.26,.604,.944],[-.239,.306,.761]]
const lowPan=[[-.036,-.024,.553],[.37,-.024,.693],[.391,.063,.864],[.36,.097,1.1],
  [.056,.091,.971],[-.029,.064,.714]]
function chair(api,c,row,side,i,copy,tone,profile){
  const site=seatSite(c,row,side,i,copy)
  const {x,y,z,nx,ny,phi}=site
  const raised=row.i===c.focus&&side===-c.sign&&i<5
  const reverse=copy&&row.i===c.focus
  const moment=raised&&(copy?c.repeats:c.returns)[4-i]
  const detail=raised?2:row.i===c.focus||!copy&&(i<2||row.i===c.rows.length-1)?1:0
  const comfort=detail===2,half=c.pitch*.5-.036
  const index=(row.i+2)*32+i*2+(side>0?1:0)
  const shade=.893+.204*random(index,c.seed)
  const fabric=tint(tone.velour,shade*(1.-profile.age*.096))
  const shell=tint(tone.shell,shade)
  const yaw=round(phi*192)
  const time=moment?round(144*(moment.start-(copy?1.6:0))):0
  const rate=moment?round(144*moment.rise)-64:0
  const a=raised?0:seatRest-.016*random(index,3316)*profile.disorder
  const ca=cos(a),sa=sin(a)
  const normal=(u,d,h)=>[ny*u+nx*d,-nx*u+ny*d,h]
  // Sample the broad components of irradiance once per upholstery unit.
  // Bright grazing edges are evaluated against the lamp lobes in the shader.
  const lit=api.light(x,y,z+.13,[0,0,1])
  const up=api.light(x,y,z+.542,[0,0,1])
  const front=api.light(x+.128*nx,y+.128*ny,z+.338,[nx,ny,0])
  const rearLight=api.light(x-.264*nx,y-.264*ny,z+.441,[-nx,-ny,0])
  function put([u,v,w],n,panel,rgb,m,s,t,g=1){
    const d=panel?v*ca-w*sa:v,j=panel?v*sa+w*ca:w
    let [r,f,h]=n
    if(panel)[f,h]=[f*ca-h*sa,f*sa+h*ca]
    const len=hypot(r,f,h)||1
    const [X,Y]=rotate(u,d,nx,ny),N=normal(r/len,f/len,h/len)
    const top=min(1,max(0,j*1.627))
    // Sample a half-raised pan so the boxed underside does not go
    // black as it comes into view. Real-time highlights use its final N.
    const F=moment&&panel?.725*f-.689*h:f
    const H=moment&&panel?.725*h+.689*f:h
    const b=F>0?front:rearLight
    const face=.172+.401*abs(F/len),fill=.747+.241*H/len+.12*top
    const depression=.584+.373*min(1,max(0,j+.266))
    const light=rgb.map((v,k)=>
      v*g*depression*fill*(.016+.812*mix(mix(lit[k],up[k],top),b[k],face)))
    if(panel&&moment){
      s=time+.19+v
      t=32*yaw+rate+.191+w
      if(m!==477)m++
    }
    return api.vert([x+X,y+Y,z+j],N,m,s,t,light)
  }
  // Sweep a closed profile, then stitch the two compressed end caps.
  // The cover curves around the barrel. The hard rear moulding catches
  // a narrow travelling highlight as the camcorder walks down the aisle.
  function part(profile,width,panel,rgb,m,cols){
    const N=profile.length
    const shape=(j,s)=>{
      const [d,z,g]=profile[j%N],k=s*2-1,sk=Math.sign(k),edge=k*k
      const bevel=max(0,(abs(k)-.758)/.242)
      const [D,Z]=profile[(j+1)%N],[B,H]=profile[(j+N-1)%N]
      const a=Z-H,b=B-D
      const norm=hypot(a,b)||1
      const bulge=panel?.005:.028
      let h=z-(panel?.008:.047)*bevel**2
      let f=d+bulge*edge
      if(panel&&z>.07)h+=.007*(1-edge)
      const scale=1-.017*bevel-.023*(panel?max(0,d-.316):max(0,z-.507))*10
      const rim=panel?.007:.012
      if(cols>2){
        h-=rim*b/norm*bevel
        f-=rim*a/norm*bevel
      }
      return [[width*k*scale,f,h],[-2*bulge*k/width*a/norm+bevel*sk,a/norm,b/norm],g*(1-.18*bevel)]
    }
    const rim=[[],[]]
    for(let j=0;j<=N;j++)for(let k=0;k<=cols;k++){
      const s=k/cols,[p,n,g]=shape(j,s)
      const ply=!detail&&(panel?j<=1||j===N:j===5||j===6||j===0||j===N)
      const idx=put(p,n,panel,ply?shell:rgb,m,s,j/N,g)
      if(!k||k===cols)rim[k?1:0].push(idx)
      if(j&&k)api.quad(idx-cols-2,idx-cols-1,idx-1,idx)
    }
    const middle=profile.reduce((p,[a,b])=>[p[0]+a/N,p[1]+b/N],[0,0])
    for(const s of [0,1]){
      const normal=[s?1:-1,0,0]
      const center=put([(s?1:-1)*(width-.003),middle[0]+(panel?.004:.015),middle[1]],normal,panel,rgb,m,.5,.5,.67)
      if(!detail){
        for(let j=0;j<N;j++)api.quad(center,center,rim[s][j],rim[s][j+1])
        continue
      }
      for(let j=0;j<=N;j++){
        const [p,,g]=shape(j,s)
        const idx=put(p,normal,panel,rgb,m,s,j/N,g*.829)
        if(j)api.quad(center,center,idx-1,idx)
      }
    }
  }
  part(detail?back:lowBack,half+.003,false,fabric,461,comfort?12:detail?5:3)
  if(comfort||detail&&i===0){
    // Double padded squabs, compressed into two rows of tufts. The
    // ring around each draw thread follows the actual surface normal.
    const C=comfort?16:8,R=comfort?16:8,w=half-.017
    const nap=(k,t)=>{
      const h=.053+.381*t,x=w*k
      const u=Math.abs(k)-.5,j=Math.abs(2*t-1)-.5
      const button=Math.exp(-24*u*u-22*j*j)
      const lobe=Math.pow(Math.abs(sin(2*Math.PI*t)),.639)*Math.max(0,1-k**6)
      const y=-.086-.053*h+.028*k*k+.026*lobe-.024*button
      return [x,y,h-.018*(2*t-1)*k**6]
    }
    for(let b=0;b<=R;b++)for(let a=0;a<=C;a++){
      const s=a/C,t=b/R,k=2*s-1,p=nap(k,t)
      const du=(nap(k+.018,t)[1]-nap(k-.018,t)[1])/(.036*w)
      const dv=(nap(k,t+.012)[1]-nap(k,t-.012)[1])/(.024*.381)
      const idx=put(p,[-du,1,-dv],false,fabric,461,2+s,t,1.046-.204*k**8)
      if(a&&b)api.quad(idx-C-2,idx-C-1,idx-1,idx)
    }
  }
  if(detail)part(rear,half-.007,false,shell,463,comfort?5:3)
  part(detail?pad:lowPan,half,true,fabric,461,comfort?7:detail?4:2)
  if(detail)part(base,half-.008,true,shell,463,comfort?7:3)
  if(comfort){
    const patch=(u,d,w,b,h,col,m=463,sgn=-1)=>{
      let k
      for(const q of [-1,1])for(const s of [-1,1]){
        k=put([u+s*w*.5,d+q*b*.5,h],[0,0,sgn],true,col,m,(s+1)*.5,(q+1)*.5)
      }
      api.quad(k-3,k-2,k-1,k)
    }
    // A screwed steel hinge bar, pressed slots, screw heads and pads
    // on the back of the pan, all turning about the same actual axle.
    patch(.001,.069,.407,.054,-.043,steel)
    patch(.002,.047,.398,.006,-.0445,[.271,.237,.187])
    for(const s of pair){
      patch(s*.147,.067,.039,.037,-.046,black)
      patch(s*.148,.068,.018,.019,-.048,[.482,.469,.403])
      patch(s*.151,.31,.019,.018,-.044,[.226,.217,.217])
    }
    for(let k=0;k<6;k++){
      const u=(k-2.5)*.041
      patch(u,.207,.017,.106,-.042,tint(shell,1.497))
      patch(u,.212,.013,.103,-.044,black)
    }
    // The stub is loose. When the pan starts to rise it stays still
    // until the cloth loses grip, then slips into the hinge.
    if(i===0||c.opening){
      const U=.057-.019*i
      const stub=(u,d,w,b,h,col)=>patch(U+u,.237+d,w,b,h,col,477,1)
      stub(0,0,.172,.081,.114,[.907,.686,.347])
      for(const s of pair)stub(-.014,s*.032,.134,.004,.1156,[.347,.039,.032])
      stub(.051,0,.002,.081,.116,dark)
      stub(-.013,.003,.026,.016,.116,black)
      for(const u of [-.058,.023])stub(u,0,.028,.007,.116,dark)
    }
  }
  // Arm casting and pedestal are modelled once, at the joint. The aisle
  // end carries a separate side plate, row letter and a tiny courtesy light.
  const last=i===row.count-1
  function floor(u,d){
    const [U,D]=rotate(u,d,nx,ny)
    const forward=copy?c.sign*U:D
    return stalls(c,site.v+forward)-z
  }
  function block(u,d,low,w,b,h,col,m=465,foot=false){
    const at=(s,t,k)=>{
      const U=u+s*w/2,D=d+t*b/2
      const Z=low+k*h+(foot?floor(U,D):0)
      return put([U,D,Z],[s*.748,t*.747,k*.858-.138],false,col,m,(s+1)*.5,k,.673+.351*k)
    }
    let id
    for(let k=0;k<=1;k++)for(const t of [-1,1])for(const s of [-1,1])id=at(s,t,k)
    api.quad(id-3,id-2,id-1,id)
    api.quad(id-7,id-5,id-3,id-1);api.quad(id-6,id-4,id-2,id)
    api.quad(id-7,id-6,id-3,id-2);api.quad(id-5,id-4,id-1,id)
  }
  for(const out of last?[false,true]:[false]){
    const sign=side*(out?1:-1)*(reverse?-1:1)
    const u=sign*c.pitch*.5
    block(u,.007,-.002,.066,.213,.023,steel,465,true)
    block(u,.001,-.41,.039,.127,.582,steel)
    block(u,.081,.127,.046,.428,.071,dark)
    block(u,.083,.194,.074,.446,.033,tone.arm,463)
    if(i===0&&!out){
      const o=fitting(api,x,y,sign*ny,-sign*nx,z)
      const j=c.pitch*.5
      o.box(.051*sign,j,-.317,.299,.061,.445,dark,465,.018)
      o.box(.058*sign,j+.031,-.292,.253,.011,.384,shell,463,.008)
      o.disc(.061*sign,j+.04,-.026,.061,brass,43,17)
      o.disc(.061*sign,j+.043,-.026,.052,black,20,16)
      o.text(row.letter,.061*sign,j+.045,-.026,.061,ivory,.086,{font:'serif',emissive:true})
      o.panel(.062*sign,j+.039,-.239,.111,.068,black)
      o.panel(.063*sign,j+.04,-.216,.099,.034,warm,21)
      if(detail){
        o.box(.06*sign,j+.062,-.191,.139,.058,.021,brass,43,.003)
        for(const v of [-.041,.162]){
          o.disc(v*sign,j+.0375,.066,.009,steel,43,7)
          o.disc(v*sign,j+.0375,-.266,.009,steel,43,7)
        }
      }
    }
  }
  if(!detail){
    const o=fitting(api,x,y,-nx,-ny,z)
    o.panel(0,.257,.484,.086,.044,tone.plate)
    o.text(String(site.number),0,.259,.505,.027,ivory,.072,{font:'regular'})
  }
  if(detail){
    const o=fitting(api,x,y,-nx,-ny,z)
    const plate=String(site.number)
    if(comfort)o.box(0,.271,.484,.086,.011,.044,tone.plate,20,.003)
    else o.panel(0,.276,.484,.086,.044,tone.plate)
    o.text(plate,0,.278,.505,.027,ivory,.072,{font:'regular'})
    const facing=fitting(api,x,y,nx,ny,z)
    if(comfort)facing.box(0,-.116,.483,.088,.011,.049,tone.plate,20,.003)
    else facing.panel(0,-.111,.483,.088,.049,tone.plate)
    facing.text(plate,0,-.107,.507,.029,ivory,.071)
    if(comfort){
      // Embossed piping over the curved upholstery and the axle caps.
      // The lacquered arm curls over the support. A strip of dark
      // vinyl sits proud of the seam. The arm is shared with its neighbour.
      const u=side*c.pitch*.5*(reverse?-1:1)
      facing.box(u,.083,.194,.082,.459,.048,tone.arm,463,.016)
      facing.box(u,.099,.237,.073,.392,.023,tint(shell,.62),465,.011)
      for(const k of [-1,1])facing.bar([u+.041*k,-.078,.217],[u+.041*k,.298,.217],.0018,brass,474,5)
      const contour=k=>[(.5-k/8)*half*1.96,-.14+.028*(k/4-1)**2,.608-.023*(k/4-1)**6]
      for(let j=0;j<8;j++)facing.bar(contour(j),contour(j+1),.0037,tint(fabric,.53),461,5)
      for(const s of [-1,1]){
        facing.bar([s*half,.002,0],[s*(half+.056),.002,0],.024,steel,43,8)
        facing.bar([s*(half-.021),-.087,.177],[s*(half-.002),.263,.177],.0042,brass,43,6)
      }
    }
  }
  // Lost property stays in precisely the same place in the second
  // auditorium. The ragged ends of the scarf clear a rising seat pan.
  const things=profile.clutter
  if(comfort&&i===2&&things>.269){
    const edge=(u,t=0)=>.134*side+u*.124+.017*t*profile.disorder
    const wrap=[[-.055,.401],[-.074,.466],[-.101,.568],[-.116,.611],[-.151,.643],
      [-.194,.644],[-.222,.641],[-.264,.625],[-.282,.574],[-.289,.486],[-.281,.357],[-.264,.204],[-.273,.106]]
    const M=11,N=wrap.length-1
    const ash=[.854,.747,.581],sheet=[]
    let dist=0
    for(let j=0;j<=N;j++){
      const [d,h]=wrap[j],[p,H]=wrap[max(j-1,0)],[q,G]=wrap[min(N,j+1)]
      const len=hypot(q-p,G-H),nz=(p-q)/len,nd=(G-H)/len
      const demit=abs(2*j/N-1)
      dist+=hypot(d-p,h-H)
      for(let k=0;k<=M;k++){
        const s=k/M,u=edge(s-.5,j/N),hump=cos(17.317*s-.164*j+.327)
        const r=.004+.0038*hump*demit
        const roll=d+.026*(u/half)**2
        const v=roll+nd*r
        const fall=h-.012*max(0,(abs(u/half)-.72)/.28)+nz*r-.016*demit*(s-.5)
        const vtx=[u,v,fall],norm=[sin(17.317*s-.164*j+.327)*.36*demit,nd,nz]
        const id=put(vtx,norm,false,ash,461,4+s,dist,.886+.123*hump)
        if(k&&j)api.quad(id-M-2,id-M-1,id-1,id)
        if(j===0||j===N)sheet.push(vtx)
      }
    }
    for(const [j,[u,d,h]] of sheet.entries()){
      const a=sin(j*41.11),v=d+(j>M?-.006:.004)
      const length=j>M?.052:.031
      for(const s of [-1,1])for(const t of [0,1]){
        const id=put([u+s*.0023+.005*a*t,v,h+.005-t*(length+.004*a)],[.21,j>M?-1:1,.09],
          false,j%2?ash:tint(brass,.274),461,s*.5+.5,t)
        if(s===1&&t)api.quad(id-3,id-2,id-1,id)
      }
    }
  }
  if(comfort&&((i===3&&things>.195)||(i===1&&things>.404))){
    const U=(random(index,947)-.5)*.212
    const D=.472+profile.disorder*(random(index,9165)-.5)*.22
    const contact=floor(U,D)
    const uvw=(u,d,h)=>[u+U,d+D,h+floor(u+U,d+D)]
    const draw=(u,d,h,n,col,l=1,s=.5,t=.5)=>put(uvw(u,d,h),n,false,col,478,s,t,l*1.72)
    const dd=.224,p=uvw(-dd*.5,-dd*.5,.0029),a=rotate(p[0],p[1],nx,ny)
    const along=(u,d)=>[...rotate(u,d,nx,ny),uvw(u-dd*.5,d-dd*.5,.0029)[2]-p[2]]
    api.face([x+a[0],y+a[1],z+p[2]],along(dd,0),along(0,dd),[0,0,1],15,4,black)
    const red=[.631,.044,.037],paper=[.942,.882,.721]
    const letters=fitting(api,x,y,nx,ny,z)
    if(i===3){
      // Waxed paper, a rolled white lip and the shadowed interior.
      const cup=[[.028,0,1],[.031,.003,1],[.031,.008,.844],[.044,.114,.961],[.045,.121,1],
        [.048,.122,1],[.048,.126,.816],[.044,.126,.77],[.03,.004,.572],[0,.004,.416]]
      const N=17
      for(let j=1;j<cup.length;j++)for(const t of [0,1])for(let s=0;s<=N;s++){
        const [r,h,k]=cup[j-1+t]
        const d=2*Math.PI*s/N,a=cos(d),b=sin(d),inside=j>7?-1:1
        const id=draw(a*r,b*r,h,[a*inside,b*inside,j>5?.62:.044],j===3?red:paper,k)
        if(s&&t)api.quad(id-N-2,id-N-1,id-1,id)
      }
      letters.text('POP',-U,D+.042,contact+.069,.019,paper,.052,{font:'bold'})
    }else{
      // Pleated carton. Each crown is folded slightly out of line.
      for(let j=0;j<4;j++){
        const a=[1,0,-1,0][j],b=[0,1,0,-1][j]
        const face=[b,-a,.14]
        for(let band=0;band<11;band++){
          const stripe=band%2===0?red:paper
          for(const [A,B,col] of [[0,.057,stripe],[.057,.106,paper],[.106,.161,stripe]]){
            for(const h of [A,B])for(const k of [0,1]){
              const w=.044+.119*h,u=(2*(band+k)/11-1)*w
              const top=h+(h>.12?.0032*cos(3.14159*(band+k))+.002*a:0)
              const id=draw(a*u+b*w,b*u-a*w,top,face,col)
              if(h===B&&k)api.quad(id-3,id-2,id-1,id)
            }
          }
        }
      }
      letters.text('CORN',-U,D+.056,contact+.078,.024,red,.089,{font:'bold'})
      // Interior base and a handful of kernels.
      for(const d of pair)for(const u of pair){
        const id=draw(.044*u,.044*d,.005,[0,0,1],paper,.486)
        if(u===1&&d===1)api.quad(id-3,id-2,id-1,id)
      }
      for(let k=0;k<8;k++){
        const u=(random(924+k,c.seed)-.5)*.063,d=(random(195+k,17)-.5)*.064
        const h=.01+.012*random(954+k,311)
        for(const s of pair)for(const t of pair){
          const id=draw(u+.011*s,d+.007*t,h+.009*s*t,[s,t,1],[.93,.726,.419],1.061+.283*t)
          if(s===1&&t===1)api.quad(id-3,id-2,id-1,id)
        }
      }
    }
  }
  const da=1.177,db=1.15
  const [X,Y]=rotate(-da/2,-db/2,nx,ny)
  const f=floor(-da/2,-db/2)
  const vec=(u,d)=>[...rotate(u,d,nx,ny),floor(u-da*.5,d-db*.5)-f]
  api.face([x+X,y+Y,z+f+.0017],vec(da,0),vec(0,db),[0,0,1],15,4,black)
}
export function stallsSeating(api,c,copy,tone,profile){
  for(const row of c.rows)for(const side of [-1,1])for(let i=0;i<row.count;i++)
    chair(api,c,row,side,i,copy,tone,profile)
}

