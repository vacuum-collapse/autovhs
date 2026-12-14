import {riverdaleMark} from './stacks-mark.js'
import {printUV} from './printing.js'

const {min,max,sin,cos,abs,PI}=Math
const pair=[-1,1]
const up=[0,0,1],down=[0,0,-1],front=[0,-1,0]
const oak=[.289,.147,.079],frame=[.128,.074,.042],bronze=[.233,.126,.048]
const paper=[.866,.824,.731],black=[.023,.024,.021],graphite=[.062,.081,.093],zinc=[.538,.561,.576]
const egg=[.742,.73,.676],cream=[.598,.575,.503],blue=[.043,.114,.141],ox=[.297,.036,.029]
const metal=[.361,.359,.326]
const aspect={history:512/563,branch:512/563,northgate:512/489,rules:512/489,thursday:512/484}
function frontPrint(f,key,y,w,h){
  const u=w*.5,v=h*.5
  f.surface([-u,y,-v],[u,y,-v],[-u,y,v],[u,y,v],front,600,paper,.173,null,(q,u,v)=>printUV(key,u,1-v))
}
function frameSign(g,q){
  const f=g.frame(q.x,q.y,q.z,q.a)
  const {block,spot,card,palette:P,label}=f
  const w=q.width
  if(q.type==='direction'){
    const wide=w>2,h=wide?.367:.193
    const ink=wide?(g.c.vault?[.108,.178,.161]:blue):P.rail
    block(0,.006,0,w,.079,h,graphite,772)
    block(0,-.033,0,w-.013,.012,h-.013,P.nickel,43)
    // The porcelain face is split from the metal rim so the letters
    // and enamel receive the same light even on a wide sign.
    f.panel(0,-.04,0,w-.035,h-.037,ink,20,.219)
    if(wide){
      riverdaleMark(f,-1.621,-.042,-.011,.301,P.ivory)
      f.card(-1.419,-.042,0,.006,.246,P.ivory)
      label(q.code,.178,-.042,.038,.127,P.ivory,2.911,{tracking:.111})
      label('RIVERDALE  BOROUGH  LIBRARIES',.178,-.042,-.08,.052,P.ivory,2.746,{tracking:.303,font:'regular'})
    }else{
      label(q.code,0,-.042,0,h*.437,P.ivory,w-.147,{tracking:.126})
      for(const s of pair)block((w*.5-.097)*s,.244,0,.056,.473,.051,graphite,771)
    }
    for(const s of pair)f.screw((w*.5-.041)*s,-.043,0,.0054)
    return
  }
  const h=w/aspect[q.code],gazette=q.code==='thursday'
  const mat=gazette?.058:.023
  const W=w+.052+2*mat,H=h+.049+2*mat
  if(q.type==='newsRail'){
    for(const s of pair){
      const U=.347*w*s
      spot(U,.054,.003-q.z,.452,.943)
      block(U,.068,-q.z+.033,.098,.728,.066,zinc,43)
      block(U,.086,-q.z*.5,.047,.061,q.z,graphite,772)
      block(U,.072,-q.z+.084,.066,.087,.168,black,44)
    }
    block(0,.068,-.32*q.z,.743*w,.063,.029,zinc,43)
  }
  block(0,.012,0,W,.046,H,frame,242)
  card(0,-.013,0,W-.032,H-.025,cream)
  frontPrint(f,q.code,-.015,w,h)
  const dye=gazette?bronze:P.rail
  for(const s of pair){
    block(0,-.017,.5*(H-.03)*s,W,.038,.03,dye,gazette?31:772)
    block(.5*(W-.03)*s,-.017,0,.029,.038,H-.053,dye,gazette?31:772)
    if(gazette)for(const d of pair)f.screw((W*.5-.016)*s,-.039,(H*.5-.028)*d,.0046)
  }
  if(!gazette||q.type==='newsRail')f.glaze(0,-.027,0,W-.059,H-.056)
  if(gazette){
    const L=.581
    block(0,-.031,H*.5+.064,L,.043,.125,graphite,771)
    label('TODAY’S PAPERS',0,-.056,H*.5+.064,.052,P.ivory,L-.041,{tracking:.053})
  }
}

function newsStand(g){
  const {c}=g
  const f=g.frame(c.paper.x,c.paper.y,c.paper.z,0)
  const {palette:P,surface,rod,block,label}=f
  const layer=(u,v,t)=>[u,.841901*v-.539632*t,.539632*v+.841901*t]
  const N=[0,-.539632,.841901]
  const width=.432,height=.408
  const at=(x,y,z)=>f.p(...layer(x,y,z))
  function sheet(a,b,v,V,t,dye,m=20,key='',detail=.079){
    const coords=key?(p,x,y)=>printUV(key,x,1-y):(p,x,y)=>[x,1-y]
    surface(layer(a,v,t),layer(b,v,t),layer(a,V,t),layer(b,V,t),N,m,dye,detail,null,coords)
  }
  const foot=-1.011
  f.spot(0,.031,foot+.002,1.371,.894)
  for(const s of pair){
    const x=.34*s
    block(x,.041,foot+.046,.113,.586,.089,frame,242,.008)
    for(const k of pair){
      block(x,.041+.23*k,foot+.018,.126,.097,.036,P.rubber,44)
      f.spot(x,.041+.23*k,foot+.002,.326,.319)
    }
    block(x,.013,foot+.51,.072,.118,.872,oak,242,.005)
    block(x,.016,foot+.124,.092,.129,.054,P.brass,31)
    block(x,.017,-.136,.09,.13,.117,frame,242)
    f.disc(x,-.057,-.159,.026,P.brass,31,16)
    f.screw(x,-.061,-.159,.008)
    const U=.499*s
    surface(layer(U,-.297,-.093),layer(U,.325,-.093),layer(U,-.297,-.031),layer(U,.325,-.031),
      [s,0,0],242,oak,.293)
  }
  block(0,.013,foot+.28,.648,.061,.092,frame,242)
  block(0,.02,-.159,.669,.068,.081,frame,242)
  // Sloped reading rest with a rubbed stop under the lower edge.
  sheet(-.499,.499,-.297,.325,-.031,oak,242)
  sheet(-.499,.499,-.297,.325,-.093,frame,242)
  for(const j of [-.297,.325]){
    surface(layer(-.499,j,-.093),layer(.499,j,-.093),layer(-.499,j,-.031),layer(.499,j,-.031),
      [0,-.842,-.54],242,oak,.237)
  }
  sheet(-.476,.476,-.277,.241,-.028,P.green,30)
  sheet(-.437,.437,-.212,.212,-.026,frame,30)
  sheet(-.437,.437,-.211,.211,-.014,paper)
  for(let i=0;i<5;i++){
    const t=-.018+.003*i
    sheet(-.436+.00056*i,.436-.00041*i,-.21+.00061*i,.21-.00046*i,t,i%2?P.cream:paper)
  }
  for(const s of pair){
    const a=layer(.437*s,-.203,-.018),b=layer(.437*s,.204,-.018)
    rod(a,b,.0067,bronze,31,8)
    const u=.104*s
    rod(layer(u,.207,-.011),layer(2*u,.207,-.011),.0056,metal,43,9)
  }
  sheet(-width,-.003,-height*.5,height*.5,-.0012,paper,781,'pressEvents')
  // The second issue is already on the right, underneath Thursday's
  // front page. The moving leaf carries the same UVs as the exhibit.
  if(c.turn){
    sheet(.002,width,-height*.5,height*.5,-.0017,paper,782,'friday',.067)
    sheet(0,width,-height*.5,height*.5,.0019,paper,780,'',.0149)
  }else sheet(.002,width,-height*.5,height*.5,-.0017,paper,600,'thursday',.067)
  rod(layer(0,-.221,-.002),layer(0,.224,-.002),.0071,bronze,31,10)
  rod(layer(-.472,-.235,-.019),layer(.472,-.235,-.019),.011,P.brass,31,10)
  for(const s of pair)rod(layer(0,s*.207,-.009),layer(0,s*.222,-.009),.012,P.brass,31,10)
  sheet(-.201,.201,-.287,-.246,-.018,graphite,772)
  g.api.letter('LOCAL PRESS   /   PLEASE LEAVE IN RACK',at(0,-.266,-.0174),N,.0112,P.ivory,.374,
    {tracking:.101,up:[0,.841901,.539632]})
  sheet(-.157,.157,.249,.306,-.026,P.ivory)
  g.api.letter('PERIODICALS',at(0,.277,-.0249),N,.026,blue,.259,
    {tracking:.19,font:'serif',up:[0,.841901,.539632]})
}

function fittings(g,L){
  const f=g.frame(L.x,L.y,L.z,L.a),P=f.palette
  const {block,slab,rod}=f
  const lit=L.power>0
  const output=lit?L.color.map(v=>v*(1.17+.811*L.power)):[.089,.091,.087]
  const gap=max(.041,L.roof-L.z)
  if(L.kind==='strip'){
    const w=2*L.w+.188
    block(0,0,.072,w,.279,.073,cream,772)
    block(0,0,.045,w-.042,.292,.039,zinc,43)
    slab(0,0,.009,w-.033,.253,paper,777,.461,null,down,output)
    for(const s of pair){
      block(0,.131*s,.026,w,.014,.042,egg,772)
      block(s*(w*.5-.016),0,.057,.032,.279,.103,egg,772)
      block(s*.443,-.141,.053,.041,.018,.042,metal,43)
      if(gap>.111)rod([.436*s,0,.108],[.436*s,0,gap],.009,zinc,43,6)
    }
  }else if(L.kind==='spot'||L.kind==='inset'){
    const r=L.kind==='spot'?.169:.1
    if(gap>.14)rod([0,0,.12],[0,0,gap],.019,metal,43,8)
    f.lathe(0,0,0,[[r,.008],[r,.024],[.93*r,.041],[.8*r,.129],[0,.134]],metal,771,15)
    f.lathe(0,0,0,[[r*.979,.008],[r*.824,.007],[r*.688,.027]],black,771,14)
    f.lathe(0,0,0,[[r*.793,.018],[r*.76,.003],[0,0]],paper,255,16,output)
  }else if(L.kind==='pendant'){
    const R=.277
    rod([0,0,.219],[0,0,gap],.018,iron,771,8)
    const shape=[[.117,.261],[.117,.211],[.142,.169],[.183,.147],[R,.042],[R,.017],[R-.017,.009]]
    f.lathe(0,0,0,shape,P.rail,772,19)
    f.lathe(0,0,0,[[R-.02,.009],[.22,.037],[.156,.113]],egg,772,17)
    f.lathe(0,0,0,[[.19,.049],[.176,-.007],[.12,-.054],[.062,-.064],[0,-.068]],paper,255,17,output)
  }
}
const iron=[.061,.071,.074]

export function stacksRecords(g){
  for(const q of g.c.signs)frameSign(g,q)
  for(const light of g.c.fixtures)fittings(g,light)
  newsStand(g)
}
