// Office stock for the overflow hall. Dimensions in metres, with the
// operator facing the fronts from -Y. The joins underneath are exposed
// again whenever the settling solver turns a piece on its side.
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],both=[-1,1]
const {sin,cos,sqrt,abs,exp,PI}=Math,tau=PI*2
const sum=([x,y,z],[a,b,c])=>[x+a,y+b,z+c]
const sub=([x,y,z],[a,b,c])=>[x-a,y-b,z-c]
const mul=([x,y,z],s)=>[x*s,y*s,z*s]
const unit=v=>mul(v,1/Math.hypot(...v))
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a]
const ladder=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const shade=(c,k)=>[...c.slice(0,5),c[5]*k]
const step=(u,v)=>unit(cross(u,v))
const chrome=g=>g.paint('#c6c1b6','chrome')
const bumper=g=>g.paint('#393634','rubber')
const brass=g=>g.paint('#d6a858','chrome')

// Consecutive profiles use the same number of stations. A sharp edge
// keeps its face normal, a bent tube carries normals around each bend.
function bridge(g,p,q,c,A,B){
  for(let i=0;i<p.length;i++){
    const j=(i+1)%p.length
    g.quad(p[i],p[j],q[j],q[i],c,A&&[A[i],A[j],B[j],B[i]])
  }
}
function cap(g,p,c,reverse=false){
  const n=p.length
  for(let i=1;i<n-1;i++){
    if(reverse)g.tri(p[0],p[i+1],p[i],c)
    else g.tri(p[0],p[i],p[i+1],c)
  }
}
function sweep(g,path,r,c,guide,n,caps=false,flatEnds=false){
  let P,N
  for(let i=0;i<path.length;i++){
    const t=sum(i?unit(sub(path[i],path[i-1])):[0,0,0],
      i<path.length-1?unit(sub(path[i+1],path[i])):[0,0,0])
    if(flatEnds&&(!i||i===path.length-1))t[0]=t[1]=0
    const v=step(t,guide),u=step(v,t)
    const normal=ladder(n,j=>sum(mul(u,cos(tau*j/n)),mul(v,sin(tau*j/n))))
    const q=normal.map(a=>sum(path[i],mul(a,r)))
    if(i)bridge(g,P,q,c,N,normal)
    if(caps&&(!i||i===path.length-1))cap(g,q,c,!i)
    P=q;N=normal
  }
}

// Curved sheet, including a separate return and reverse face. Coordinates
// are shared between the cushion, its binding and the button positions.
function skin(g,shape,us,vs,face,lining,rim,edge=null){
  const n=us.length-1,m=vs.length-1
  const grid=(h,flip,coat)=>{
    const rows=vs.map(v=>us.map(u=>shape(u,v,h)))
    const normals=vs.map(v=>us.map(u=>{
      const a=sub(shape(u+.0001,v,h),shape(u-.0001,v,h))
      const b=sub(shape(u,v+.0001,h),shape(u,v-.0001,h))
      return flip?step(b,a):step(a,b)
    }))
    for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){
      const segment=A=>[A[i-1][j-1],A[i-1][j],A[i][j],A[i][j-1]]
      const p=segment(rows),q=segment(normals)
      if(flip){p.reverse();q.reverse()}
      g.quad(...p,coat,q)
    }
  }
  grid(1,false,face)
  if(!lining)return
  grid(0,true,lining)
  function loop(h){
    return [...us.slice(0,n).map(u=>shape(u,-1,h)),
      ...vs.slice(0,m).map(v=>shape(1,v,h)),
      ...us.slice(1).reverse().map(u=>shape(u,1,h)),
      ...vs.slice(1).reverse().map(v=>shape(-1,v,h))]
  }
  if(edge){
    const seam=loop(.203)
    bridge(g,loop(0),seam,edge)
    bridge(g,seam,loop(1),rim)
  }else bridge(g,loop(0),loop(1),rim)
}

// The axis of the shoe is vertical even when the leg above it is raked.
function post(g,a,b,w,d,c,caps=true){
  const ring=([x,y,z])=>[[x-w,y-d,z],[x+w,y-d,z],[x+w,y+d,z],[x-w,y+d,z]]
  const low=ring(a),high=ring(b)
  bridge(g,low,high,c)
  if(caps){cap(g,low,c,true);cap(g,high,c)}
}

function slab(g,w,d,base,h,side,face,liner){
  const ring=z=>[[-w/2,-d/2,z],[w/2,-d/2,z],[w/2,d/2,z],[-w/2,d/2,z]]
  const low=ring(base),high=ring(base+h)
  bridge(g,low,high,side)
  cap(g,low,liner,true);cap(g,high,face)
}

function tubeStack(g,lod){
  const near=lod===0,far=lod===2
  const metal=chrome(g),black=bumper(g)
  const vinyl=g.paint('#ffffff','vinyl',1)
  const binding=g.paint('#d3c5b9','vinyl',1)
  const liner=g.paint('#453d34','fabric',0,.66)
  const board=g.paint('#835635','wood',0,.82)
  const pan=(u,v,t)=>{
    const x=.228*u*(1-.084*v**8),y=-.032+.21*v*(1-.081*u**8)
    const z=.412+t*(.056+.011*(1-u*u)*(1-v*v)-.013*Math.max(u**10,v**10))
    return [x,y,z]
  }
  const back=(u,v,t)=>{
    const x=.22*u*(1-.08*v**8),z=.719+.191*v*(1-.078*u**8)
    const dip=near?.023*exp(-94*((abs(u)-.42)**2+v*v)):0
    const y=.229+.02*v-.023*u*u-t*(.064-.019*Math.max(u**10,v**10)-dip)
    return [x,y,z]
  }
  if(far){
    g.group([0,-.032,0],null,()=>slab(g,.458,.42,.411,.068,binding,vinyl,liner))
    g.group([0,.193,.719],[PI*.5,0,0],()=>slab(g,.438,.382,-.031,.062,binding,vinyl,board))
  }else{
    const us=near?[-1,-.923,-.583,-.42,-.266,0,.266,.42,.583,.923,1]:[-1,-.84,0,.84,1]
    const vs=near?[-1,-.895,-.18,0,.18,.895,1]:[-1,0,1]
    skin(g,pan,near?[-1,-.915,-.43,0,.43,.915,1]:us,
      near?[-1,-.91,0,.91,1]:vs,vinyl,liner,shade(vinyl,.81),near&&binding)
    skin(g,back,us,vs,vinyl,board,shade(vinyl,.837))
  }
  for(const s of both){
    const x=.2425*s
    if(far){
      for(const t of both)post(g,[x,.2515*t,0],[x,.16*t,.409],.0145,.0145,metal,false)
      g.box([x,0,.406],[.029,.333,.026],metal)
      post(g,[.177*s,.158,.407],[.177*s,.228,.592],.012,.013,metal,false)
      continue
    }
    const route=near?
      [[-.2515,.02],[-.194,.367],[-.183,.391],[-.153,.402],
        [.129,.402],[.156,.389],[.17,.364],[.2515,.02]]:
      [[-.2515,0],[-.185,.376],[-.15,.402],[.129,.402],[.164,.374],[.2515,0]]
    sweep(g,route.map(([y,z])=>[x,y,z]),near?.012:.0145,metal,X,near?8:4,!near,!near)
    if(near)for(const t of both)g.rod([x,.2515*t,0],[x,.2515*t,.029],.0145,black,8)
    const upright=near?[[.113,.394],[.181,.411],[.209,.462],[.223,.547],[.232,.784]]:
      [[.132,.398],[.216,.48],[.231,.731]]
    sweep(g,upright.map(([y,z])=>[.177*s,y,z]),.011,metal,X,near?6:4,near)
    const p=back(.42*s,0,1)
    g.rod([p[0],p[1]+.002,p[2]],[p[0],p[1]-.008,p[2]],.013,binding,near?7:5)
    if(!near)continue
    for(const z of [.575,.76])g.rod([.177*s,.203,z],[.177*s,.244,z],.007,black,5)
  }
  if(far)return
  for(const y of [-.157,.12])g.box([0,y,.404],[.483,.021,.021],shade(metal,.73))
  if(near){
    // Worn inspector's ticket caught under one retaining strip.
    const ticket=g.paint('#d4c098','paper',0,.717)
    g.quad([-.116,.026,.411],[-.116,.122,.411],[-.05,.122,.411],[-.05,.026,.411],ticket)
    const ink=g.paint('#4b3825','print',0,.81)
    for(const [x,y,w,d] of [[-.102,.039,.037,.005],[-.102,.049,.043,.002],
      [-.102,.057,.032,.002],[-.102,.067,.017,.002],[-.081,.067,.021,.002],
      [-.102,.085,.043,.002],[-.102,.096,.039,.002]]){
      const z=.41062
      g.quad([x,y,z],[x,y+d,z],[x+w,y+d,z],[x+w,y,z],ink)
    }
    for(const x of [-.139,.139])
      g.quad([x-.018,-.158,.4112],[x-.018,.12,.4112],[x+.018,.12,.4112],[x+.018,-.158,.4112],black)
  }
}

// Pressed steel shell with a waterfall lip. The side wires bend from
// the backrest to the runners and return along the sides of the seat.
function wireShell(g,lod){
  const near=lod===0,far=lod===2
  const metal=chrome(g)
  const enamel=g.paint('#ffffff','steel',1)
  const edge=shade(enamel,.78)
  const seat=(u,v,t)=>{
    const x=.235*u*(1-.073*v**8)
    const y=-.048+.222*v*(1-.061*u**8)
    const z=.427+.008*t+.018*u*u-.027*Math.max(0,-v)**8+.009*v*v
    return [x,y,z]
  }
  const back=(u,v,t)=>{
    const x=.233*u*(1-.048*v**8)
    const z=.68+.142*v*(1-.041*u**8)
    const y=.246+.016*v+.008*v**4-.046*u*u-(far?0:.008*t)
    return [x,y,z]
  }
  const us=near?[-1,-.883,-.557,-.227,0,.227,.557,.883,1]:[-1,-.635,0,.635,1]
  const vs=near?[-1,-.856,-.491,0,.62,1]:[-1,0,1]
  skin(g,seat,us,vs,enamel,!far&&edge,edge)
  skin(g,back,us,near?[-1,-.814,0,.836,1]:vs,enamel,!far&&edge,edge)
  for(const s of both){
    const x=.239*s
    if(far){
      const h=.003*sqrt(3),p=[x,.196,h],q=[x,-.21,h],r=[x,-.131,.433],u=[x,.178,.433]
      for(const [a,b] of [[p,q],[q,r],[r,u],[p,[x,.211,.742]]])
        g.rod(s<0?b:a,s<0?a:b,.006,metal,3,false)
      continue
    }
    const route=near?
      [[.212,.746],[.186,.437],[.219,.053],[.218,.026],[.21,.012],
        [.193,.006],[.17,.006],[-.172,.006],[-.192,.006],[-.207,.014],
        [-.212,.031],[-.148,.399],[-.139,.421],[-.12,.433],[.186,.437]]:
      [[.212,.746],[.186,.437],[.217,.023],[.19,.006],[.16,.006],
        [-.18,.006],[-.21,.006],[-.146,.412],[-.119,.433],[.186,.437]]
    sweep(g,route.map(([y,z])=>[x,y,z]),.006,metal,X,near?8:4,true)
    if(near){
      for(const z of [.572,.722]){
        const y=.186+.026*(z-.437)/.309
        g.rod([.216*s,y,z],[.245*s,y,z],.0078,metal,6)
      }
      for(const y of [-.145,.144]){
        g.box([x,y,.005],[.012,.041,.01],bumper(g))
      }
    }else g.box([.229*s,.201,.673],[.027,.023,.02],metal)
  }
  if(far){
    g.rod([-.239,-.178,.231],[.239,-.178,.231],.005,metal,3,false)
    return
  }
  for(const y of [-.112,.129])g.rod([-.239,y,.425],[.239,y,.425],.008,metal,near?8:4,false)
  g.rod([-.239,-.177,.231],[.239,-.177,.231],.0042,metal,near?8:4,false)
  if(near){
    for(const s of both)for(const y of [-.112,.129]){
      g.box([s*.176,y,.427],[.026,.028,.018],shade(metal,.61))
    }
  }
}

// The secretary chair turns about a black collar above four hardwood
// spokes. Ball casters and thin guards share an axle at each end.
function spoke(g,lod,wood,black,gilt){
  const near=lod===0,far=lod===2
  if(far){
    const triangle=(x,z)=>[[x-.026,-.02,z],[x+.026,0,z],[x-.026,.02,z]]
    bridge(g,triangle(.271,0),triangle(.022,.218),wood)
    return
  }
  const stations=near?
    [[.024,.027,.115,.237],[.089,.023,.129,.232],
      [.182,.02,.095,.175],[.269,.018,.061,.137],[.292,.017,.058,.109]]:
    [[.019,.025,.113,.237],[.193,.022,.103,.17],[.292,.019,.052,.113]]
  let last
  for(const [x,w,z,h] of stations){
    const row=[[x,-w,z],[x,w,z],[x,w,h],[x,-w,h]]
    if(last)bridge(g,last,row,wood)
    last=row
  }
  cap(g,last,wood)
  g.rod([.271,-.018,.026],[.271,.018,.026],.026,black,near?8:4)
  g.rod([.271,0,.039],[.271,0,.075],.009,gilt,near?6:4,false)
  if(near){
    let prev
    for(let i=0;i<5;i++){
      const a=i*PI/4
      const x=.271+.026*cos(a),z=.031+.023*sin(a)
      const row=[[x,-.019,z],[x,.019,z]]
      if(prev)g.quad(prev[0],prev[1],row[1],row[0],gilt)
      prev=row
    }
  }
}

function spindleChair(g,lod){
  const near=lod===0,far=lod===2
  const body=g.paint('#ffffff','wood',1)
  const wood=g.paint('#82412c','wood'),gilt=brass(g)
  const black=bumper(g)
  for(let i=0;i<4;i++)g.group([0,0,0],[0,0,i*PI*.5],()=>spoke(g,lod,wood,black,gilt))
  if(near){
    g.lathe([0,0,0],[[0,.106],[.049,.106],[.051,.122],[.047,.236],
      [.039,.244],[.026,.245]],wood,8)
    g.lathe([0,0,0],[[.032,.237],[.033,.257],[.021,.269],[.021,.335],
      [.057,.359],[.071,.37],[.071,.384]],black,8)
    g.box([0,0,.392],[.142,.125,.029],black)
  }else if(!far){
    g.rod([0,0,.115],[0,0,.249],.051,wood,6)
    g.rod([0,0,.244],[0,0,.412],.039,black,6,false)
  }else g.rod([0,0,.117],[0,0,.411],.042,black,3,false)
  // An oval horn at the front gives way to a shallow saddle in the pan.
  const pan=(u,v,t)=>{
    const x=.227*u*sqrt(1-.437*v*v),y=-.016+.213*v*sqrt(1-.419*u*u)
    const z=.404+.029*t+.011*t*(u*u+v*v)+.006*(1-v*v)*t*exp(-23*u*u)
    const inset=near?.011*Math.max(0,1-t*4):0
    return [x-u*inset,y-v*inset,z]
  }
  if(far){
    const row=z=>[[-.205,-.161,z],[0,-.226,z],[.205,-.161,z],
      [.205,.131,z],[0,.192,z],[-.205,.131,z]]
    const low=row(.404),high=row(.451)
    bridge(g,low,high,shade(body,.817))
    cap(g,low,shade(body,.718),true);cap(g,high,body)
  }else{
    const levels=near?[-1,-.826,-.63,-.31,0,.31,.63,.826,1]:[-1,0,1]
    skin(g,pan,levels,near?[-1,-.52,0,.52,1]:levels,body,shade(body,.73),shade(body,.836),near&&shade(body,.573))
  }
  // The posts terminate inside the arched steam-bent hoop. Its centre
  // is higher and further back than its two shoulders.
  const count=near?12:far?4:6
  const hoop=ladder(count+1,i=>{
    const a=PI*(i/count-.5)
    return [.193*sin(a),.192+.03*cos(a),.716+.204*cos(a)]
  })
  const r=lod===1?.014:.028/sqrt(3)
  sweep(g,[[-.153,.125,.432],...hoop,[.153,.125,.432]],r,body,Y,near?6:far?3:4)
  for(const s of [-1,0,1]){
    const x=s*.086,h=.716+.204*sqrt(1-(x/.193)**2)
    const start=[x*.739,.136,.438],end=[x,.192+.03*(h-.716)/.204,h-.002]
    if(near){
      const [dx,dy,dz]=sub(end,start)
      const length=Math.hypot(dx,dy,dz)
      const rx=-Math.atan2(dy,dz),ry=Math.asin(dx/length)
      g.group(start,[0,ry,0],()=>{
        g.group([0,0,0],[rx,0,0],()=>{
          g.lathe([0,0,0],[[.009,0],[.009,.095],[.013,.177],
            [.008,.223],[.011,.245],[.007,.267],[.006,length]],wood,5)
        })
      })
    }else if(far&&s){
      const w=[.0087,0,0]
      g.quad(sub(start,w),sum(start,w),sum(end,w),sub(end,w),wood)
    }else g.rod(start,end,.0085,wood,far?3:4,false)
  }
}


// Profiles are [height, inset from the edge]. The outer face is rolled
// over the core and the final loop closes the writing surface.
function top(g,w,d,r,rows,paints,k){
  let previous
  for(const [j,[z,inset]] of rows.entries()){
    const points=ladder(4*(k+1),i=>{
      const side=Math.floor(i/(k+1))
      const a=(side+(i%(k+1))/k)*PI/2
      return [(side===0||side===3?1:-1)*(.5*w-r)+(r-inset)*cos(a),
        (side<2?1:-1)*(.5*d-r)+(r-inset)*sin(a),z]
    })
    if(!previous)cap(g,points,paints[0],true)
    else bridge(g,previous,points,paints[j])
    previous=points
  }
  cap(g,previous,paints.at(-1))
}

function plate(g,x,y,z,w,h,c){
  const u=w*.5,v=h*.5
  g.quad([x-u,y,z-v],[x+u,y,z-v],[x+u,y,z+v],[x-u,y,z+v],c)
}
function bow(g,x,y,z,w,chrome,slot=false){
  const height=slot?.0325:.03,r=slot?.0065:.007
  for(const s of both)plate(g,x+w*s*.5,y-.00067,z,.019,.024,shade(chrome,.737))
  const p=(u,v)=>[x+w*u*.5,y+.001-v*(height+.001),z-.008*v]
  sweep(g,[p(-1,0),p(-.807,.77),p(0,1),p(.807,.77),p(1,0)],r,chrome,Z,slot?8:6)
}

function tankerDesk(g,lod){
  const near=lod===0,far=lod===2
  const paint=g.paint('#ffffff','steel',1)
  const nickel=chrome(g),black=bumper(g)
  const laminate=g.paint('#9b9b8e','plastic',.254)
  const back=shade(paint,.689)
  if(near){
    top(g,1.375,.728,.024,[[.695,.007],[.7,.002],[.706,0],[.734,0],[.742,.006]],
      [back,nickel,shade(nickel,.68),black,shade(black,.836),laminate],2)
  }else slab(g,1.375,.728,.695,.047,black,laminate,back)
  g.box([0,.297,.478],[.622,.038,.44],back)
  if(near){
    g.box([0,.317,.265],[.592,.009,.014],shade(paint,.789))
    const enamel=shade(paint,.57)
    for(const s of both)for(const z of [.298,.652]){
      const x=.268*s,r=.0053,y=.31654
      g.quad([x-r,y,z],[x,y,z+r],[x+r,y,z],[x,y,z-r],enamel)
    }
  }
  for(const s of both){
    const x=.474*s
    g.box([x,.024,.42],[.355,.617,.554],paint,near?.007:0)
    for(const t of both){
      const y=.023+t*.253
      for(const sign of both){
        const a=x+.122*sign
        if(far){
          const ring=z=>[[a-.022,y-.022,z],[a+.022,y-.022,z],[a,y+.022,z]]
          bridge(g,ring(0),ring(.144),back)
          continue
        }
        g.box([a,y,near?.08:.072],[.044,.044,near?.134:.144],shade(paint,.828))
        if(near)g.rod([a,y,0],[a,y,.016],.0188,nickel,6)
      }
    }
    if(far)continue
    plate(g,x,-.28497,.419,.334,.527,black)
    // An additional shallow shelf retracts under the desktop.
    g.box([x,-.297,.667],[.319,.024,.032],shade(paint,.837))
    const count=s===1?3:2
    const pitch=.487/count
    for(let i=0;i<count;i++){
      const z=.16+(i+.5)*pitch
      g.box([x,-.297,z],[.325,.026,pitch-.006],paint,near?.004:0)
      const h=z+.107*pitch
      if(near)bow(g,x,-.31,h,.119,nickel)
      else g.box([x,-.323,h],[.121,.029,.015],nickel)
    }
    if(!near)continue
    g.rod([x,-.309,.621],[x,-.318,.621],.009,nickel,7)
    plate(g,x,-.3186,.621,.0025,.009,black)
    const a=x+s*.178
    for(const z of [.151,.68]){
      const y=.33317
      g.quad([x+.166,y,z],[x-.166,y,z],[x-.166,y,z+.003],[x+.166,y,z+.003],shade(paint,.511))
    }
    for(const y of [-.261,.31]){
      const low=[a,y,.164],high=[a,y,.678]
      const b=[a,y+.0023,.164],B=[a,y+.0023,.678]
      if(s>0)g.quad(low,b,B,high,back)
      else g.quad(high,B,b,low,back)
    }
    // Under the overhang a small formed return joins the pedestals.
    g.box([x*.699,-.018,.688],[.031,.578,.014],shade(paint,.58))
  }
}

// Pencil strokes on three index slips. The missing year leaves a dark
// opening between its neighbours, even if the case has fallen forward.
function year(g,x,y,z,digit,c){
  const paths={
    9:[[[.54,.59],[.38,.49],[.14,.49],[.03,.61],[.03,.86],[.15,1],[.41,1],
      [.53,.84],[.53,.39],[.45,.14],[.27,0],[.08,.04]]],
    1:[[[.071,.81],[.286,1],[.286,0]],[[.055,0],[.525,0]]],
    3:[[[.023,.888],[.156,1],[.397,1],[.506,.89],[.508,.676],[.338,.535],
      [.167,.52],[.392,.501],[.528,.36],[.484,.117],[.34,0],[.119,.012],[.033,.115]]],
    4:[[[.575,.26],[0,.26],[.412,1],[.412,0]]]
  }
  for(const [i,n] of [9,digit].entries()){
    for(const line of paths[n]){
      let p
      for(const [u,v] of line){
        const q=[x+.014*(i+u-.79),y,z+.017*(v-.5)]
        if(p){
          const r=mul(step(sub(q,p),Y),.00083)
          g.quad(sub(p,r),sub(q,r),sum(q,r),sum(p,r),c)
        }
        p=q
      }
    }
  }
}
function fileCabinet(g,lod){
  const near=lod===0,far=lod===2
  const paint=g.paint('#ffffff','steel',1)
  const shadow=shade(paint,.531),nickel=chrome(g),black=bumper(g)
  const ivory=g.paint('#ddd1af','paper')
  const print=g.paint('#65564d','print')
  g.box([0,near?.0315:.0325,.733],[.467,near?.592:.594,1.31],paint,near?.008:0)
  g.box([0,.034,near?.043:.04],[.434,.549,near?.074:.08],shadow)
  plate(g,0,-.2649,.736,.442,1.272,black)
  if(near){
    // Separate spot-welded return flanges and the kick plate.
    g.box([0,-.241,.013],[.425,.004,.012],black)
    for(const s of both){
      g.box([s*.221,.3215,.722],[.018,.016,1.249],shadow)
      for(const z of [.131,1.312])
        g.rod([s*.19,.327,z],[s*.19,.3293,z],.0053,nickel,5)
      g.box([s*.193,.03,.004],[.021,.504,.008],black)
      g.box([s*.223,-.264,.733],[.013,.003,1.28],shade(paint,.821))
    }
    g.box([0,-.271,1.375],[.087,.014,.017],nickel)
    plate(g,0,-.2784,1.375,.079,.011,black)
    g.rod([.193,-.263,1.375],[.193,-.277,1.375],.01,nickel,8)
    plate(g,.193,-.2776,1.375,.002,.011,black)
  }
  for(let i=0;i<4;i++){
    const z=.258+.316*i
    const y=-.2905,h=z-.062
    if(far)plate(g,0,-.266,z,.436,.307,paint)
    else g.box([0,-.2775,z],[.436,.026,.307],paint,near?.004:0)
    if(!near){
      if(!far){
        g.box([0,y-.003,z+.074],[.113,.006,.052],nickel)
        g.box([-.088,y-.003,h],[.017,.008,.02],nickel)
      }
      g.box([0,far?-.2975:-.3095,h],[.127,far?.064:.04,.017],nickel)
      plate(g,0,far?-.267:y-.0065,z+.074,.107,.041,i===1?black:ivory)
      continue
    }
    bow(g,0,y,h,.122,nickel,true)
    // Index frame and the separate thumb release to the left of the bow.
    g.box([-.088,y-.004,h],[.017,.009,.019],nickel)
    plate(g,-.088,y-.0089,h-.004,.013,.005,shadow)
    plate(g,0,y-.00038,z+.069,.114,.055,shadow)
    g.box([0,y-.002,z+.072],[.109,.006,.052],nickel)
    for(const s of both)plate(g,0,y-.00666,z+.072+.02*s,.101,.0026,nickel)
    plate(g,0,y-.0056,z+.072,.097,.04,shadow)
    if(i!==1){
      plate(g,0,y-.0061,z+.072,.093,.037,ivory)
      year(g,0,y-.00687,z+.072,i+1,print)
    }
    g.rod([0,y+.001,z-.131],[0,y-.002,z-.131],.0058,black,6)
  }
}


// The two front knees of the writing table swell into the aprons, then
// narrow toward a pad foot. The same profile continues around the rear.
function padFoot(g,lod,s,t,wood){
  const x=.517*s,y=.209*t
  if(lod===2){
    g.box([x,y,.292],[.058,.061,.584],wood)
    return
  }
  const rings=lod===0?
    [[0,.026,.014],[.014,.033,.019],[.042,.024,.011],[.171,.016,-.009],
      [.285,.018,-.015],[.458,.023,-.01],[.542,.032,.002],[.584,.035,-.003]]:
    [[0,.032,.016],[.248,.021,-.015],[.503,.026,-.008],[.584,.035,-.003]]
  const n=lod?4:6
  let prev,N
  for(const [i,[z,r,shift]] of rings.entries()){
    const origin=[x+.77*s*shift,y+t*shift,z]
    const normal=ladder(n,j=>[cos(j*tau/n),sin(j*tau/n),0])
    const ring=normal.map(v=>sum(origin,mul(v,r)))
    if(i)bridge(g,prev,ring,shade(wood,i<2?.83:1),N,normal)
    else cap(g,ring,shade(wood,.63),true)
    prev=ring;N=normal
  }
  cap(g,prev,wood)
}

function escutcheon(g,x,z,gilt){
  const y=-.255
  const p=(u,v)=>[x+.041*u,y-.003-.019*v,z-.026*v]
  const loop=t=>ladder(12,i=>{
    const f=i*tau/12
    const a=1-.19*cos(4*f)
    return [x+.057*a*cos(f)*t,y-.003+(t-.7)*.009,z+.024*a*sin(f)*t]
  })
  const a=loop(1),b=loop(.713)
  bridge(g,a,b,gilt)
  cap(g,b,shade(gilt,.78))
  sweep(g,[p(-1,0),p(-1,.341),p(-.661,.912),p(0,1),p(.661,.912),
    p(1,.341),p(1,0)],.0042,gilt,Y,5)
  for(const s of both)g.rod([x+.041*s,y,z],[x+.041*s,y-.012,z],.007,gilt,5)
}

function writingDesk(g,lod){
  const near=lod===0,far=lod===2
  const wood=g.paint('#ffffff','wood',1),dark=shade(wood,.668)
  const gilt=brass(g)
  const core=shade(wood,.413)
  if(near){
    top(g,1.212,.601,.014,[[.687,.006],[.698,.006],[.706,0],[.733,0],[.742,.006]],
      [dark,dark,core,shade(wood,.807),wood,wood],2)
  }else g.box([0,0,.7145],[1.212,.601,.055],wood)
  // Rails enclose the runners even when the drawers face the floor.
  g.box([0,.009,.632],[1.106,.484,.113],near?dark:wood)
  for(const s of both)for(const t of both)padFoot(g,lod,s,t,wood)
  if(near){
    g.box([0,.234,.57],[1.01,.026,.024],wood)
    for(const z of [.6,.669])plate(g,0,-.2335,z,1.075,.008,core)
    for(const s of both){
      g.box([.537*s,0,.57],[.027,.417,.023],wood)
      g.box([.251*s,0,.574],[.034,.456,.013],dark)
    }
  }
  for(const i of [-1,0,1]){
    const x=i*.364,w=i?.224:.492
    if(far)plate(g,x,-.234,.632,w,.094,wood)
    else g.box([x,-.244,.632],[w,.022,.097],wood,near?.004:0)
    if(near){
      plate(g,x,-.25543,.61,.087,.003,dark)
      escutcheon(g,x,.637,gilt)
      if(!i){
        g.rod([0,-.254,.663],[0,-.259,.663],.008,gilt,6)
        plate(g,0,-.2596,.663,.002,.008,core)
      }
    }else if(!far)g.box([x,-.262,.632],[.093,.016,.025],gilt)
  }
}


// The lower rails on the shell and the four caster patches on the
// secretary chair carry the load. The volume under each seat stays open.
export const officeLots=[
  {id:'tube-stack',kind:'chair',size:[.514,.532,.91],mass:7.7,com:[0,.048,.449],
    colors:['#973b31','#73362b','#8b302f','#296352','#3e5257','#5c4336','#304157'],
    cells:[
      [0,-.026,.43,.448,.412,.071],[0,.202,.69,.424,.086,.44],
      ...both.flatMap(s=>[
        [.2425*s,-.2385,.09,.029,.055,.18],[.2425*s,.2335,.09,.029,.065,.18],
        [.2425*s,-.132,.292,.024,.179,.235],[.2425*s,.142,.292,.024,.158,.235]
      ])
    ],draw:tubeStack},
  {id:'wire-shell',kind:'chair',size:[.49,.54,.822],mass:4.7,com:[0,.022,.417],
    colors:['#292827','#784034','#9f471f','#696354','#244951','#634946','#b5ada0'],
    cells:[
      [0,-.048,.426,.46,.444,.05],[0,.211,.68,.458,.05,.269],
      [0,.244,.68,.247,.052,.284],[0,-.177,.231,.478,.01,.01],
      ...both.flatMap(s=>[
        [.239*s,.001,.008,.012,.418,.016],
        [.239*s,-.178,.224,.012,.082,.424],[.239*s,.201,.378,.012,.051,.736]
      ])
    ],draw:wireShell},
  {id:'spindle-chair',kind:'chair',size:[.594,.594,.934],mass:13.6,com:[0,.038,.373],
    colors:['#243a31','#6c3629','#8d5434','#9e623b','#583428','#533728'],
    cells:[
      [0,-.016,.43,.425,.287,.05],[0,-.016,.43,.287,.403,.05],
      [0,0,.266,.227,.227,.293],[0,.1755,.603,.394,.065,.346],
      [0,.203,.807,.35,.046,.125],[0,.218,.886,.185,.036,.096],
      ...both.flatMap(s=>[[s*.206,0,.102,.182,.044,.204],[0,s*.206,.102,.044,.182,.204]])
    ],draw:spindleChair},
  {id:'tanker-desk',kind:'desk',size:[1.375,.728,.742],mass:72,com:[.008,.007,.49],
    colors:['#778379','#89918c','#998f81','#8a8b86','#b8ac94','#606d6b','#535e66'],
    cells:[
      [0,0,.7185,1.375,.728,.047],[0,.297,.478,.622,.038,.44],
      ...both.flatMap(s=>[
        [s*.474,.011,.42,.355,.643,.554],[s*.474,-.328,.395,.136,.036,.36],
        [s*.474,.276,.073,.288,.044,.146],[s*.474,-.23,.073,.288,.044,.146]
      ])
    ],draw:tankerDesk},
  {id:'writing-desk',kind:'desk',size:[1.212,.601,.742],mass:25,com:[0,.006,.56],
    colors:['#773c2a','#5c2c22','#82412d','#5f3b2e','#995c36','#78402c'],
    cells:[
      [0,0,.7145,1.212,.601,.055],[0,-.013,.632,1.103,.528,.116],
      ...both.flatMap(s=>both.map(t=>[.52*s,.213*t,.289,.075,.077,.578]))
    ],draw:writingDesk},
  {id:'card-file',kind:'cabinet',size:[.467,.659,1.388],mass:45,com:[0,-.012,.692],
    colors:['#888984','#a19e8e','#38413a','#bbb498','#495453','#47413e','#716b62'],
    cells:[
      [0,.0325,.733,.467,.594,1.31],[0,-.277,.732,.437,.026,1.26],
      [0,.034,.04,.434,.549,.08],
      ...ladder(4,i=>[0,-.31,.191+.316*i,.134,.039,.037])
    ],draw:fileCabinet},
]

export const lotProfiles={bridge,cap,sweep,skin,slab,post}
