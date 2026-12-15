// The cars use the same wheelbase and cowl. The estates carry the roof
// farther back. The lower edge of the pressed wings follows the tyre,
// leaving a real opening over each wheel.
const seal=[.009,.013,.012],rim=[.22,.254,.241],glass=[.013,.028,.034],
  cloth=[.071,.079,.081],amber=[.659,.152,.014],ivory=[.533,.538,.474]
const front=[0,-1,0],back=[0,1,0]
const unit=([a,b,c])=>{const f=1/Math.hypot(a,b,c);return [a*f,b*f,c*f]}
const track=[-1.339,1.3]

export function motor(g,x,y,paint,estate,live,detail,van=false){
  const {p,skin,stock,rod,vertex,quad,disk,ring,block,factor}=g
  const here=(u,v,z)=>[x+u,y+v,z]
  const at=(u,v,z)=>p(here(u,v,z))
  const box=(u,v,h,w,d,a,c,m=20)=>stock(x+u,y+v,h,w,d,a,c,m)
  const rail=(a,b,r,c,m=40,k=7)=>rod(here(...a),here(...b),r,c,m,k)
  const tail=van?.449:estate?1.538:.806,post=van?.481:estate?1.864:1.591
  const h=van?1.636:estate?1.474:1.398
  const paintDark=factor(paint,.62),cap=factor(paint,1.171)
  // Follow the curvature of a panel with its vertex normals. The central
  // crown softens into a tight roll where it meets the rain gutter.
  function loft(rows,ink,m=932){
    const cuts=detail?[-1,-.925,-.733,-.36,0,.36,.733,.925,1]:[-1,-.882,0,.882,1]
    for(let i=0;i<rows.length;i++){
      const [v,z,r,curve]=rows[i],a=rows[Math.max(0,i-1)],b=rows[Math.min(rows.length-1,i+1)]
      const slope=(a[1]-b[1])/(b[0]-a[0])
      for(let j=0;j<cuts.length;j++){
        const s=cuts[j],u=s*r,t=s*s
        const n=unit([curve*s*(.63+5.643*t*t)/r,slope,1])
        const k=vertex(at(u,v,z-curve*t*(.316+.684*t*t)),p(n),m,.5+s*.5,i/(rows.length-1),ink)
        if(i&&j){
          const l=k-cuts.length
          if(m===933)g.decal(l-1,l,k-1,k)
          else quad(l-1,l,k-1,k)
        }
      }
    }
  }
  loft([[-2.114,.635,.743,.045],[-2.079,.701,.788,.056],[-1.954,.76,.841,.064],
    [-1.599,.819,.858,.051],[-1.109,.886,.853,.051]],paint)
  loft([[-1.087,.91,.816,.025],[-.422,h-.042,.717,.03]],glass,933)
  loft([[-.443,h-.059,.737,.036],[-.367,h-.013,.738,.044],[.093,h+.009,.735,.047],
    [tail-.133,h+.007,.73,.046],[tail,h-.011,.743,.051],[tail+.053,h-.051,.743,.061]],paint)
  if(van){
    // A small high-cube works van shares the stamped lower wings with
    // the saloon. The insulated cargo box projects over the cab roof.
    const livery=[.018,.107,.128]
    loft([[-.153,h-.042,.691,.024],[-.086,1.869,.732,.054],[.053,1.978,.808,.092],
      [.287,2.008,.851,.096],[1.86,2.001,.853,.098],[2.063,1.937,.826,.073]],paint)
    box(0,1.224,.816,1.68,1.652,1.082,paint,932)
    box(0,.141,1.659,1.426,.512,.227,paint,932)
    for(const s of [-1,1]){
      const normal=[s,0,0]
      box(s*.834,1.239,1.077,.026,1.517,.663,paintDark,932)
      block(x+s*.851,y+1.231,1.098,.041,1.478,.622,paint,932,.018)
      box(s*.857,1.231,.903,.041,1.666,.126,livery)
      box(s*.849,1.231,1.043,.047,1.663,.022,amber)
      box(s*.849,1.231,1.814,.046,1.67,.029,seal)
      box(s*.861,1.197,.649,.024,1.754,.061,livery)
      box(s*.856,-.281,.641,.026,1.219,.061,livery)
      rail([s*.827,.48,.834],[s*.823,.471,1.868],.019,rim)
      for(const v of [.727,.991,1.293,1.567,1.829])
        box(s*.854,v,.743,.018,.193,.041,seal)
      g.label('NORTH  PIER',x+s*.883,y+1.223,1.477,normal,.139,livery,1.364)
      g.label('ENGINEERING',x+s*.883,y+1.223,1.294,normal,.072,livery,1.296)
      box(s*.393,2.076,.759,.758,.051,1.114,paintDark,932)
      box(s*.393,2.113,.801,.721,.033,1.037,paint,932)
      box(s*.393,2.139,1.074,.607,.041,.613,seal)
      box(s*.393,2.169,1.108,.556,.034,.539,glass,933)
      box(s*.769,2.111,.773,.104,.09,.241,[.497,.024,.021],947)
      for(const z of [.872,1.627])box(s*.718,2.141,z,.159,.05,.058,rim,40)
      for(const v of [.327,1.739])box(s*.673,v,1.919,.108,.107,.194,seal)
    }
    for(const v of [.327,1.739]){
      box(0,v,2.074,1.802,.103,.057,rim,40)
      for(const s of [-1,1])box(s*.89,v,2.051,.051,.131,.086,seal)
    }
    box(.083,2.153,.901,.043,.039,.127,seal)
  }else{
    loft([[tail+.043,h-.052,.698,.021],[post,.923,.791,.021]],glass,933)
    loft([[post+.006,.918,.828,.025],[1.949,.884,.837,.038],[2.043,.862,.808,.059],
      [2.089,.779,.761,.053]],paint)
  }
  // Opaque headlining, scuttle and parcel shelf behind separate panes.
  box(0,.154,.247,1.438,3.682,.424,seal)
  box(0,-.856,.603,1.463,.493,.267,[.027,.034,.034])
  box(0,1.553,.724,1.481,.757,.136,cloth)
  box(0,(tail-.399)*.5,h-.112,1.38,tail+.339,.061,[.047,.049,.043])
  box(0,-1.099,.875,1.607,.088,.029,seal)
  box(0,post,.898,1.574,.049,.038,seal)
  box(0,1.007,.674,1.462,.183,.367,cloth)
  for(const s of [-1,1]){
    const side=[s,0,0]
    const profile=[[-2.103,.214],[-1.788,.211]]
    for(const a of track){
      if(a>0)profile.push([-.493,.187],[.828,.21])
      profile.push([a-.378,.194])
      const count=detail?12:6
      for(let j=0;j<=count;j++){
        const u=Math.PI*j/count
        profile.push([a-.371*Math.cos(u),.332+.368*Math.sin(u)])
      }
      profile.push([a+.378,.211])
    }
    profile.push([1.907,.213],[2.088,.239])
    const bodyWidth=v=>.848-.123*Math.max(0,Math.abs(v)-1.77)**1.39*3.82
    const belt=v=>v< -1.08?.864+.139*(v+1.08)-.082*Math.max(0,-1.91-v)*4:v>1.79?.891-.391*(v-1.79):.864+.009*(v+1.08)
    for(let i=0;i<profile.length;i++){
      const [v,l]=profile[i],top=belt(v),w=bodyWidth(v)
      const row=[[l,-.056,-.46],[l+.054,-.008,-.08],[Math.max(l+.063,.562),.005,.047],
        [top-.044,.0,.159],[top,-.034,.504]]
      for(let j=0;j<5;j++){
        const [z,d,nz]=row[j]
        const n=unit([s,.63*Math.sign(v)*Math.max(0,Math.abs(v)-1.79)*4,nz])
        const k=vertex(at(s*(w+d),v,z),p(n),932,i/(profile.length-1),j/4,j===0?paintDark:paint)
        if(i&&j)quad(k-6,k-5,k-1,k)
      }
    }
    // A, B and rear pillars, drip moulding and the door glass.
    const a=here(s*.817,-1.083,.873),b=here(s*.715,-.413,h-.074)
    const c=here(s*.716,tail,h-.079),d=here(s*.819,post,.896)
    skin(a,d,c,b,glass,933,unit([s,0,.233]))
    const gutter=[s*.733,-.404,h-.069],rear=[s*.729,tail+.014,h-.073]
    rail([s*.826,-1.102,.863],gutter,.043,seal)
    rail([s*.815,-1.126,.865],[s*.727,-.431,h-.054],.035,cap,932)
    rail(gutter,rear,.031,cap,932)
    rail([s*.818,-1.081,.872],[s*.824,post,.895],.026,seal)
    rail([s*.824,.357,.878],[s*.726,.347,h-.073],.054,seal,20)
    rail(rear,[s*.819,post,.884],.067,paint,932)
    skin(c,d,here(s*.817,post-.257,.892),here(s*.718,tail-.162,h-.077),paint,932,side)
    if(estate)rail([s*.814,1.109,.89],[s*.731,1.093,h-.066],.031,seal)
    box(s*.851,.022,.504,.023,1.864,.049,seal)
    box(s*.823,.019,.182,.081,1.846,.061,paintDark,932)
    for(const a of track)wheel(s,a)
    if(detail){
      for(const v of (van?[-.863,.376]:[-.863,.376,1.029])){
        const end=v===1.029?.597:.23
        rail([s*.856,v,.834],[s*.856,v,end],.006,seal,20,4)
        if(v>1)rail([s*.856,v,end],[s*.832,.872,.22],.005,seal,20,4)
      }
      for(const v of (van?[.214]:[.214,.939])){
        box(s*.844,v,.753,.043,.194,.051,seal)
        box(s*.865,v,.778,.024,.153,.022,rim,40)
      }
      rail([s*.838,-1.059,.837],[s*.842,post,.863],.009,rim)
      rail([s*.783,-.765,.928],[s*.921,-.727,.966],.034,seal)
      block(x+s*.929,y-.721,.918,.221,.143,.123,paintDark,932,.033)
      box(s*.94,-.648,.936,.147,.008,.078,rim,933)
      if(estate){
        rail([s*.568,-.247,h+.083],[s*.568,1.393,h+.083],.019,seal)
        for(const v of [-.247,.571,1.389])box(s*.568,v,h-.02,.063,.113,.108,seal)
      }
      for(const a of [-1.88,-1.645,-1.434,-1.228]){
        const y0=a+2
        if(a> -1.88)rail([s*.513,a-.186,.743+.154*(y0-.186)],[s*.513,a,.743+.154*y0],.006,cap,932,4)
      }
      rail([s*.681,-1.361,.138],[s*1.12,-1.823,.018],.013,[.412,.231,.041])
    }
    // Headrests on twin stalks remain visible in silhouette when the
    // image of a fluorescent tube slides off the windscreen.
    const seat=estate?[.076,.103,.119]:[.111,.087,.063]
    box(s*.387,.192,.579,.574,.226,.492,seat)
    box(s*.387,.255,1.096,.335,.167,.196,seat)
    if(detail){
      for(const e of [-1,1])rail([s*.387+e*.093,.241,.979],[s*.387+e*.093,.241,1.146],.012,rim)
      box(s*.394,1.021,1.04,.335,.153,.139,seat)
      box(s*.778,.181,.419,.068,1.937,.432,cloth)
    }
  }
  ring(x+.359,y-.512,.889,.196,.021,front,seal,20,18)
  box(.364,-.523,.847,.278,.047,.067,seal)
  box(0,-.295,1.251,.239,.047,.076,seal)
  box(0,-.295,1.304,.028,.037,.074,seal)
  // Painted nose, low wraparound fascia and pressed registration plates.
  box(0,-2.047,.272,1.532,.129,.367,paintDark,932)
  box(0,2.038,.249,1.539,.091,.54,paint,932)
  for(const t of [-1,1]){
    box(0,t*2.114,.212,1.535,.156,.159,seal)
    box(0,t*2.123,.362,1.526,.133,.049,paint,932)
    box(0,t*2.151,.411,.528,.038,.159,seal)
    box(0,t*2.175,.424,.486,.013,.123,t<0?ivory:amber)
    if(detail){
      const plate=live?'L 872  WHT':van?'J 713  PRT':estate?'K 441  FPL':x<0?'H 308  VGT':'F 152  AEO'
      g.label(plate,x,y+t*2.186,.486,t<0?front:back,.077,seal,.431,{emissive:true})
    }
    for(const s of [-1,1]){
      const normal=unit([s*.184,t,0])
      const a=(u,z)=>here(s*u,t*(2.168-.164*(u-.401)),z)
      const lens=t<0?(live?935:947):20
      skin(a(.344,.477),a(.726,.487),a(.718,.679),a(.366,.674),t<0?[.324,.367,.328]:[.416,.013,.006],lens,normal)
      skin(a(.727,.487),a(.808,.503),a(.785,.645),a(.719,.679),amber,947,normal)
      rail([s*.351,t*2.176,.471],[s*.818,t*2.107,.488],.018,seal,20)
      rail([s*.758,t*2.136,.302],[s*.838,t*1.819,.302],.084,seal,20)
    }
  }
  box(0,-2.139,.566,.716,.052,.109,seal)
  for(const z of [.576,.613,.65])box(0,-2.169,z,.691,.017,.007,rim,40)
  disk(x,y-2.179,.629,.039,front,ivory,40,9)
  if(detail){
    for(const u of [-.293,.421]){
      const m=live?934:20
      rail([u,-1.099,.897],[u-.285,-1.019,.961],.011,seal,m)
      rail([u-.517,-1.021,.966],[u-.037,-1.021,.966],.016,seal,m)
    }
  }
  function wheel(s,v){
    const n=[s,0,0],steps=detail?19:12,a=y+v
    const R=(u,r,c,m=20)=>disk(x+s*u,a,.326,r,n,c,m,steps)
    rail([s*.637,v,.326],[s*.857,v,.326],.322,seal,20,steps)
    R(.777,.36,seal)
    R(.864,.316,seal)
    R(.868,.221,rim,40)
    R(.87,.175,[.037,.04,.039])
    R(.877,.11,[.216,.223,.201],40)
    if(detail){
      ring(x+s*.877,a,.326,.219,.024,n,[.446,.429,.354],40,20)
      for(let j=0;j<7;j++){
        const q=j*2*Math.PI/7,b=Math.sin(q),c=Math.cos(q)
        rail([s*.878,v+.093*b,.326+.093*c],[s*.878,v+.183*b,.326+.183*c],.033,rim,40,4)
      }
    }
    R(.891,.051,seal)
    g.shadow(x+s*.752,a,.002,.301,.359,.127,.91)
  }
  g.shadow(x,y,.002,1.844,4.173,.37,.87)
}
