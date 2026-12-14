const {PI,sin,cos,min,max,round}=Math
const TAU=2*PI,pair=[-1,1],up=[0,0,1],down=[0,0,-1]

// The aluminium dial uses the same quartz movement as the municipal
// counter clock. A narrow gasket and a raised bezel retain the glass.
export function libraryClock(p,r){
  const {palette:P,rod,disc,label}=p
  disc(.012,-.012,-.018,r*1.03,P.walnut,241,32)
  rod([0,0,0],[0,-.074,0],r,P.steel,43,32)
  disc(0,-.075,0,r,P.steel,43,32)
  rod([0,-.057,0],[0,-.087,0],r*1.012,P.nickel,43,36)
  disc(0,-.088,0,r*1.012,P.nickel,43,36)
  disc(0,-.089,0,r*.958,P.rubber,44,36)
  disc(0,-.09,0,r*.936,P.white,157,48)
  for(const [a,t] of [[0,'12'],[.5,'3'],[1,'6'],[1.5,'9']]){
    label(t,r*.583*sin(a*PI),-.092,r*.583*cos(a*PI),r*.133,P.ink,r*.203)
  }
  disc(0,-.093,0,r*.044,P.steel,43,12)
}

export function libraryFixtures(g){
  const {c,palette:P}=g
  for(const f of c.fixtures){
    const {x,y,z,kind,color,power,w,a}=f
    const l=g.frame(x,y,z,a)
    const light=power?color.map(v=>v*(1.12+power)):[.076,.071,.061]
    if(kind==='strip'){
      const ceiling=y<c.lobby||y>c.exitStart?2.76:y<c.south?3.13:y>c.readingEnd?z+.389:y>c.north?c.top:z+.081
      const length=w*2+.24
      l.block(0,0,.071,length,.279,.081,P.cream,40)
      l.slab(0,0,.008,length-.063,.246,P.white,255,1.81,null,down,light)
      for(const k of pair){
        l.block(k*(length*.5-.019),0,.047,.044,.282,.088,P.cream,40)
        l.block(0,k*.128,.027,length-.07,.011,.046,P.nickel,43)
        if(ceiling>z+.096)l.rod([k*w*.817,0,.086],[k*w*.817,0,ceiling-z],.008,P.steel,43,6)
      }
    }else if(kind==='globe'||kind==='ring'){
      const h=kind==='ring'?c.dome:c.top
      const q=kind==='ring'?.223:.132
      l.rod([0,0,.121],[0,0,h-z],.012,P.bronze,31,6)
      l.rod([0,0,.107],[0,0,.168],q*.47,P.brass,31,9)
      l.lathe(0,0,0,[[0,-.119,.61],[q*.81,-.117,.82],[q,-.091,.96],[q,.082,.66],[q*.79,.106,.47],[0,.112,.41]],P.white,255,14,light.map(x=>x*.816))
      l.lathe(0,0,0,[[q*.92,.082],[q*1.04,.086],[q, .109],[q*.674,.133],[q*.52,.138]],P.bronze,31,12)
      l.rod([0,0,-.104],[0,0,-.09],q*.971,P.brass,31,14)
      l.rod([0,0,-.128],[0,0,-.112],.027,P.bronze,31,8)
      if(kind==='globe')l.rod([0,0,h-z-.062],[0,0,h-z],.074,P.bronze,31,8)
    }else if(kind==='inset'){
      l.lathe(0,0,0,[[.076,.01],[.113,.016],[.114,.07],[.082,.071]],P.brass,31,10)
      l.slab(0,0,0,.153,.153,P.white,255,.25,null,down,light)
    }else if(kind==='sconce'){
      l.block(0,.15,0,.124,.296,.071,P.bronze,31)
      l.lathe(0,0,0,[[0,-.15],[.086,-.14],[.086,.16],[0,.168]],P.ivory,255,12,light)
    }
  }
}

function bankersLamp(f,type){
  const {palette:P,lathe,pipe,rod,block,spot,api}=f
  const on=type==='reader'||type==='ledger',main=type==='ledger',switchable=type==='lamp'
  const pressed=!!f.c.branch&&(main||switchable)
  const N=pressed?24:main?20:11
  spot(0,0,.751,.409,.362)
  lathe(0,0,.75,[[0,.003],[.094,.004],[.097,.013],[.087,.023],[.063,.027],[.058,.039],[.04,.047],[.034,.058],[.033,.065],[.018,.071]],P.bronze,31,N)
  lathe(0,0,.818,[[.018,0],[.019,.011],[.011,.023],[.011,.138],[.017,.142],[.016,.158],[.012,.17]],P.brass,31,N)
  for(const s of pair){
    const x=s*.175
    if(pressed){
      const bow=Array.from({length:13},(_,j)=>{
        const arc=j*PI/24
        return [x*sin(arc),0,.95+.076*(1-cos(arc))]
      })
      pipe([...bow,[x,0,1.089]],.0068,P.brass,31,9)
    }else pipe([[0,0,.95],[s*.078,0,.957],[s*.119,0,.968],[s*.151,0,.987],[x,0,1.016],[x,0,1.089]],.0068,P.brass,31,main?9:6)
    rod([s*.152,0,1.078],[s*.188,0,1.078],.014,P.bronze,31,8)
    rod([s*.177,0,1.078],[s*.194,0,1.078],.009,P.brass,31,7)
  }
  // Pressed-glass emerald shade. Each row follows a measured arc into
  // a narrow brass ferrule. The underside is a separate opaline lining.
  const shape=[[-.163,.031],[-.161,.59],[-.154,.863],[-.142,.972],[-.126,1],[0,1.02],[.126,1],[.142,.972],[.154,.863],[.161,.59],[.163,.031]]
  const steps=pressed?21:main?17:8
  const state=switchable?0:on?2:4
  const color=on?[.034,.174,.086]:[.021,.067,.039]
  for(let i=0;i<shape.length;i++){
    const [x,width]=shape[i]
    // The change in section width controls how quickly the glass
    // normal turns through each rounded shoulder into the bearing.
    const left=shape[Math.max(0,i-1)],right=shape[Math.min(i+1,shape.length-1)]
    const slope=pressed?-.083*(right[1]-left[1])/(right[0]-left[0]):0
    for(let j=0;j<=steps;j++){
      const a=PI*(j/steps-.037)
      const y=-.083*cos(a)*width,z=1.054+.098*sin(a)*width+.01*y
      const nx=Math.sign(x)*(1-width),ny=-cos(a)*width,nz=sin(a)*width
      const normal=pressed?[slope,-cos(a),.847*sin(a)]:[nx,ny,nz]
      const q=f.vertex([x,y,z],normal,246,state+.5+x/.326,j/steps,P.white,1,color)
      if(i&&j)api.quad(q-steps-2,q-steps-1,q-1,q)
    }
  }
  for(const s of pair){
    const lip=shape.map(([x,width])=>[x,s*.082*width,1.043])
    pipe(lip,.0029,P.green,40,5)
    rod([s*.159,0,1.078],[s*.166,0,1.078],.023,P.bronze,31,main?13:7)
    if(main)rod([s*.165,0,1.078],[s*.171,0,1.078],.017,P.brass,31,12)
  }
  f.surface([-.142,-.068,1.051],[.142,-.068,1.051],[-.142,.068,1.051],[.142,.068,1.051],
    down,246,P.ivory,.42,null,(q,u,v)=>[state+u,2+v],P.white)
  if(main){
    // Hollow turned foot with a fluted brass collar and a bead chain.
    for(let i=0;i<22;i++){
      const a=TAU*i/22,u=cos(a),v=sin(a)
      rod([.058*u,.058*v,.789],[.036*u,.036*v,.806],.0022,P.brass,31,5)
    }
    lathe(0,0,.755,[[.096,.001],[.098,.004],[.096,.008]],P.brass,31,24)
    const x=.117,y=-.055
    rod([x,y,1.053],[x,y,.923],.00092,P.brass,31,5)
    for(let j=0;j<13;j++){
      lathe(x,y,.931+.009*j,[[.001,0],[.0028,.0029],[.001,.005]],P.brass,31,5)
    }
    lathe(x,y,.911,[[0,0],[.01,.003],[.011,.012],[.007,.019],[.002,.021]],P.brass,31,10)
    // The braided lead rests along the edge before entering a grommet.
    pipe([[0,.067,.767],[0,.089,.76],[-.067,.152,.754],[-.113,.168,.754],[-.18,.164,.754],[-.222,.191,.754],[-.241,.236,.751]],.0033,P.rubber,44,6)
    lathe(-.241,.236,.749,[[.018,.001],[.016,.005],[.009,.006]],P.nickel,43,9)
  }
}
// The big quiet rear wheel is retained on a rigid fork. A small castor
// pivots under the other end of the chassis. Both tyres touch the floor.
function wheel(f,r,stem,offset,valance){
  const {palette:P,rod,disc,spot}=f
  const w=r>.071?.033:r>.034?.023:.033
  const shell=valance?P.cream:P.rubber
  rod([offset,-w*.5,r],[offset,w*.5,r],r,P.rubber,44,12)
  disc(offset,-w*.5-.0003,r,r,P.rubber,44,12)
  disc(offset,-w*.5-.0006,r,r*.747,shell,valance?40:44,10)
  disc(offset,-w*.5-.0009,r,r*.236,P.steel,43,9)
  spot(offset,0,.002,3.54*r,2.38*r)
  for(const s of pair){
    const y=s*(w*.5+.0024)
    rod([offset,y,r],[0,y,stem],r*.094+.0035,shell,valance?40:44,6)
  }
  rod([offset,-w*.5-.009,r],[offset,w*.5+.009,r],r*.162,P.steel,43,7)
  rod([0,-w*.5-.008,stem],[0,w*.5+.008,stem],.0093,shell,valance?40:44,7)
}

// Rolled sheet steel, folded end stops and two load-bearing shelves.
// This finish is the same chalky ivory as the surviving steel cart
// fittings in the book trade. Closed bays keep an empty cart.
function trolley(f){
  const {c,profile,palette:P,rod,pipe,spot,block,surface}=f
  const r=sequence(c.shelfSeed^9891)
  const enamel=c.styleIndex===2?[.214,.314,.273]:P.cream
  const half=.476
  spot(0,0,.001,1.44,.732)
  for(const s of pair){
    const p=f.rel(0,s*.164)
    wheel(p.rel(.429,0),.119,.192,0,true)
    wheel(p.rel(-.42,0,0,s*.27-.109),.049,.135,-.025,true)
    p.rod([-.42,0,.128],[-.42,0,.192],.012,P.bronze,31,7)
    p.pipe([[-.476,0,.92],[-.476,0,.241],[-.465,0,.203],[-.438,0,.192],
      [.44,0,.192],[.465,0,.201],[.476,0,.232],[.476,0,.92]],.0125,enamel,40,7)
    const x=s*half,X=s*(s<0?.584:.496)
    pipe([[x,-.164,.91],[x,-.164,.954],[X,-.162,1.023],[X,-.134,1.041],
      [X,.129,1.041],[X,.164,1.022],[x,.164,.957],[x,.164,.91]],.0121,enamel,40,7)
  }
  for(const z of [.282,.682]){
    block(0,0,z,.934,.319,.021,enamel,40)
    block(0,.146,z+.115,.933,.013,.224,enamel,40)
    rod([-.462,-.158,z],[.462,-.158,z],.0079,enamel,40,7)
    rod([-.462,.146,z+.227],[.462,.146,z+.227],.0066,enamel,40,7)
    for(const s of pair){
      const x=s*.462
      surface([x,-.146,z],[x,.151,z],[x,-.146,z+.139],[x,.151,z+.225],
        [s,0,0],40,enamel,1)
      rod([x,-.146,z+.139],[x,.151,z+.225],.0043,enamel,40,5)
      f.screw(x*.934,-.169,z,.0054)
    }
    const contents=z>.51?r()*.486+.382:.25+.706*r()
    if(profile.clutter>(z>.51?.058:.361)){
      volumes(f,z>.5?1011:1012,z+.011,.913,-.096,.274,contents*(.582+.476*profile.clutter))
    }
  }
}

function cushion(f,y,z,W,H,thickness,color,vertical){
  const {api}=f,n=24
  const profile=[[0,-.96],[.847,-.96],[.982,-.529],[1,0],[.976,.653],[.866,.962],[.525,1],[0,.917]]
  const np=vertical?[0,-1,.19]:[0,0,1]
  const light=f.lit([0,y,z],np,color)
  const signed=x=>Math.sign(x)*Math.abs(x)**.632
  for(let j=0;j<profile.length;j++){
    const [radius,dz]=profile[j]
    const before=profile[Math.max(0,j-1)],after=profile[Math.min(profile.length-1,j+1)]
    const u=after[1]-before[1],v=(before[0]-after[0])*2.46
    const l=1/Math.hypot(u,v)
    for(let i=0;i<=n;i++){
      const a=i*TAU/n,b=cos(a),d=sin(a)
      const xn=b*u*l,yn=d*u*l,zn=v*l
      const x=W*signed(b)*radius,h=H*signed(d)*radius
      const point=vertical?[x,y+h*.147-dz*thickness-x*x*.65,z+h]:[x,y+h,z+dz*thickness+Math.abs(x*.026)]
      const normal=vertical?[xn,-zn,yn]:[xn,yn,zn]
      const k=.687+.227*zn-.061*yn
      const q=f.vertex(point,normal,30,i/n,j/(profile.length-1),color,1,light.map(c=>c*k))
      if(i&&j)api.quad(q-n-2,q-n-1,q-1,q)
    }
  }
}

// Five-spoke adjustable task chair. The stepped pneumatic support,
// metal back bracket and separate pads make the retrofit obvious.
function swivel(f){
  const {palette:P,rod,block,lathe}=f
  const color=[[.049,.082,.192],[.078,.104,.192],[.101,.061,.071],[.031,.057,.068]][f.c.styleIndex]
  const dark=[.028,.026,.023]
  f.spot(0,0,.001,.817,.777)
  for(let i=0;i<5;i++){
    const p=f.rel(0,0,0,TAU*i/5)
    wheel(p.rel(.271,0,0,.284-.134*i),.027,.058,-.014,false)
    p.rod([.271,0,.058],[.271,0,.099],.014,P.steel,43,7)
    p.rod([.027,0,.146],[.271,0,.094],.021,dark,44,6)
    p.rod([.263,0,.092],[.283,0,.087],.023,dark,44,6)
  }
  lathe(0,0,0,[[.048,.108],[.047,.17],[.038,.174],[.037,.237],[.031,.241],[.031,.294],[.024,.301]],dark,44,12)
  rod([0,0,.295],[0,0,.42],.022,P.nickel,43,9)
  block(0,0,.398,.224,.267,.049,dark,44,.017)
  rod([.069,0,.399],[.247,0,.376],.008,P.steel,43,7)
  rod([.201,0,.383],[.247,0,.376],.014,P.rubber,44,9)
  block(0,.211,.413,.094,.218,.048,dark,44,.013)
  block(0,.278,.537,.082,.039,.249,dark,44,.011)
  block(0,.276,.716,.063,.029,.193,P.steel,43,.009)
  block(0,.258,.737,.167,.041,.134,dark,44,.018)
  cushion(f,0,.447,.232,.218,.039,color,false)
  cushion(f,.207,.738,.216,.139,.032,color,true)
}

function chair(f,quiet=false){
  const {palette:P,rod,block,spot}=f
  block(0,0,.417,.444,.426,.053,P.walnut,242,quiet?0:.016)
  block(0,-.013,.448,.419,.406,.043,P.green,30,quiet?0:.016)
  for(const s of pair)for(const k of pair){
    const x=s*.201,y=k*.191
    spot(x,y,.002,.163,.147)
    rod([x,y,.013],[s*.178,k*.167,.41],.022,P.oak,242,7)
    rod([x,y,.006],[x,y,.034],.024,P.rubber,44,6)
    if(k>0)rod([s*.178,k*.167,.381],[s*.19,.224,.881],.022,P.oak,242,7)
  }
  for(const k of pair){
    rod([-.188,k*.182,.213],[.188,k*.182,.213],.014,P.walnut,242,6)
    rod([k*.187,-.179,.241],[k*.187,.179,.241],.013,P.walnut,242,6)
  }
  block(0,.224,.838,.427,.051,.151,P.oak,242,quiet?0:.019)
  for(let j=-2;j<=2;j++)rod([j*.057,.18,.449],[j*.057,.215,.799],.011,P.oak,242,5)
}

function slipPile(f,base,count,seed,paper){
  const r=sequence(seed),jitter=f.profile.disorder
  let z=base
  for(let i=0;i<count;i++){
    const q=f.rel((r()-.5)*.021*jitter,(r()-.5)*.027*jitter,0,(r()-.5)*.33*jitter)
    const w=paper?.141:.159+.025*r(),l=paper?.198:.219+.043*r(),t=paper?.0019:.018+.036*r()
    const c=paper?f.palette.paper:cloths[Math.floor(r()*cloths.length)]
    q.block(0,0,z+t*.5,w,l,t,c,paper?20:30)
    if(!paper){
      q.card(.005,-l*.5-.00063,z+t*.5,w-.019,t*.787,f.palette.paper)
      if(i===count-1)q.rect(0,0,z+t+.00041,.064,.019,f.palette.ivory)
    }else if(i===count-1){
      q.rect(0,0,z+t+.0002,w-.002,l-.002,f.palette.paper,245)
    }
    z+=t
  }
  f.spot(0,0,base+.00048,.334,.416)
}
function inkStamp(p){
  const {block,lathe,palette:P}=p
  p.spot(0,0,.751,.214,.141)
  block(0,0,.759,.104,.061,.018,P.rubber,44,.004)
  block(0,0,.771,.106,.066,.013,P.bronze,31,.004)
  block(0,0,.785,.089,.052,.021,P.walnut,242,.005)
  lathe(0,0,.79,[[.034,0],[.034,.006],[.029,.011],[.021,.019],[.017,.031],[.017,.046]],P.brass,31,15)
  lathe(0,0,.834,[[.019,0],[.018,.017],[.026,.028],[.028,.051],[.023,.068],[.011,.077],[0,.079]],P.walnut,257,17)
  const pad=p.rel(-.116,-.098,0,.139)
  pad.spot(0,0,.751,.238,.16)
  pad.block(0,0,.761,.129,.091,.022,P.steel,43,.006)
  pad.block(0,0,.772,.116,.079,.008,[.112,.044,.036],30,.003)
  pad.block(0,.087,.758,.126,.086,.011,P.steel,43,.006)
  pad.rect(0,.087,.764,.111,.072,P.rubber)
  pad.rod([-.057,.043,.766],[.056,.043,.766],.0035,P.bronze,31,7)
}
function openIndex(g){
  const {block,rect,label,rod,palette:P,api,c}=g
  const width=.194,depth=.262
  const book=[.314,.038,.023],red=[.382,.063,.029],blue=[.079,.115,.196]
  const ink={normal:up,top:[0,1,0],font:'serif',tracking:.061}
  g.spot(0,0,.7531,.619,.438)
  for(const s of pair){
    block(s*width*.5,0,.759,width,.267,.011,book,30,.004)
    block(s*.095,.001,.773,.183,depth,.021,P.paper,20,.003)
    for(let k=0;k<4;k++){
      const z=.766+k*.0048
      g.card(s*.095,-depth*.5+.0001,z,.182,.00084,k%2?P.cream:P.trim)
    }
    block(s*.093,.001,.783,.183,.256,.004,P.paper,20,.0012)
  }
  rod([0,-.133,.77],[0,.133,.77],.012,book,30,11)
  rect(-.094,0,.7852,.179,.249,P.paper,258)
  label('STREET INDEX',-.094,.067,.7858,.013,P.ink,.142,{...ink,tracking:.081})
  rect(-.094,.049,.7858,.123,.0011,P.ink)
  label(c.roomName,-.094,.013,.7858,.0068,blue,.139,ink)
  label(c.stamp,-.094,-.063,.7858,.016,blue,.098,ink)
  for(const y of [-.099,.044])rod([-.002,y,.784],[.002,y,.784],.0014,P.cream,20,5)
  // A pasted return slip with a long borrowing history. The fine centre
  // rule and the inked-out dates are independent of the sewn page.
  rect(.091,0,.7855,.162,.237,[.584,.541,.422])
  rect(.091,0,.7859,.159,.234,P.paper,258)
  const faint=[.247,.233,.181],stamp=[.031,.057,.118],pencil=[.107,.099,.094]
  const aged=[.134,.171,.218],recent=[.049,.101,.224]
  const small={...ink,font:'regular',tracking:.047}
  label(c.roomName,.091,.106,.7864,.0051,blue,.129,small)
  label('DATE DUE',.091,.089,.7864,.0124,P.ink,.136,{...ink,font:'bold',tracking:.142})
  const gap=.0197
  for(let i=0;i<10;i++)rect(.091,.0777-i*gap,.7864,.149,i===0?.0012:.00056,pencil)
  rect(.091,.0759,.7864,.149,.00053,pencil)
  for(const x of [.054,.091,.128])rect(x,-.011,.7864,.00051,.178,x===.091?pencil:faint)
  const dates=[
    ['12 MAR 1988',.032,aged],['27 APR 1988',-.135,faint],['03 NOV 1989',.01,aged],
    ['19 NOV 1989',.061,aged],['01 DEC 1990',-.093,stamp],['14 DEC 1990',.122,aged],
    ['08 JUL 1993',-.067,stamp],['27 JAN 1994',-.126,recent],['10 FEB 1994',.057,aged],
    ['09 APR 1994',PI+.073,aged],['16 AUG 1995',-.096,stamp],['21 NOV 1995',.026,aged],
    ['19 SEP 1996',-.023,recent],['03 OCT 1996',.074,stamp],
    ['17 OCT 1996',-.071,recent],['18 OCT 1996',.022,red]
  ]
  const rand=sequence(c.shelfSeed^0x4217176)
  for(let i=0;i<dates.length;i++){
    const [text,a,color]=dates[i]
    const x=(i<9?.054:.128)+(rand()-.5)*.005
    const y=.0673-(i%9)*gap+(rand()-.5)*.0046
    const p=g.rel(x,y,0,a)
    const face=i<12&&i%3?'regular':'bold'
    p.label(text,0,0,.7869,i<12?.0086:.0106,color,.067,{...ink,font:face,tracking:.022,
      material:color===red&&g.profile.weirdness>.24?259:129})
    if(i>10||rand()<.219)continue
    // A pencil or biro strike on return, from a slightly hesitant hand.
    const tint=i===4?red:i%2?stamp:pencil
    const z=.78713
    p.pipe([[-.034,-.0017,z],[-.016,.002*rand(),z],[.002,.00065,z],
      [.017,.00075,z],[.033,.0015+.002*rand(),z]],.00039,tint,20,4)
  }
  label('LENDING  94',.045,-.108,.7864,.0042,blue,.064,small)
  label(c.stamp,.139,-.108,.7864,.0068,blue,.058,small)
  // A ruled leaf with a sewn hinge and explicit arc-length parameter.
  const columns=21,rows=7
  for(let j=0;j<=rows;j++)for(let i=0;i<=columns;i++){
    const u=i/columns,v=j/rows
    const p=[.003+.169*u,.247*(v-.5),.788+.00052*sin(v*PI*2.7)*u]
    const b=g.vertex(p,up,253,u,v,P.paper)
    if(i&&j)api.quad(b-columns-2,b-columns-1,b-1,b)
  }
  const tie=g.rel(-.039,0,0,-.108)
  tie.rect(0,-.142,.767,.008,.046,red)
}

export function libraryDesk(g,x,y,h,kind){
  const f=g.frame(x,y,h,0),P=g.palette
  const active=kind==='lamp',main=kind==='ledger',quiet=kind==='quiet'
  const {block,spot}=f
  const K=main?.014:0
  spot(0,0,.002,2.284,1.173)
  block(0,0,.709,1.768,.823,.067,P.walnut,242,K)
  block(0,0,.743,1.752,.807,.012,P.oak,242,main?.004:0)
  f.slab(0,0,.7501,1.734,.79,P.oak,active?247:242,.114)
  for(const s of pair){
    block(s*.787,0,.604,.044,.714,.179,P.walnut,242)
    for(const k of pair){
      const U=s*.799,V=k*.342
      spot(U,V,.003,.316,.291)
      block(U,V,.341,.074,.078,.68,P.oak,242)
      block(U,V,.5,.082,.084,.031,P.walnut,242)
      block(U,V,.042,.083,.086,.084,P.bronze,31)
      block(U,V,.018,.088,.091,.033,P.rubber,44)
    }
    block(0,s*.341,.618,1.574,.052,.117,P.walnut,242)
    if(!quiet){
      const X=.371*s
      block(X,-.366,.615,.732,.06,.128,P.oak,242,main?.003:0)
      block(X,-.398,.616,.664,.012,.097,P.walnut,242)
      f.rod([X-.07,-.423,.611],[X+.07,-.423,.611],.008,P.brass,31,7)
      for(const k of pair)f.rod([X+k*.071,-.424,.611],[X+k*.071,-.397,.611],.008,P.brass,31,7)
    }
  }
  const lamp=f.rel(main?-.517:0,main?.109:0)
  if(!quiet||g.profile.density>.74)bankersLamp(lamp,kind)
  if(main){
    // Worn green leather inset with a brass-tooled double rule.
    block(0,-.018,.751,.683,.481,.0029,P.green,30)
    for(const s of pair){
      f.rect(0,-.018+s*.222,.7529,.649,.0018,P.brass,31)
      f.rect(s*.323,-.018,.7529,.0019,.444,P.brass,31)
    }
    openIndex(f)
    inkStamp(f.rel(.51,.13,0,.218))
    const pencil=f.rel(-.258,-.052,0,.078)
    pencil.spot(.002,-.027,.7531,.029,.337)
    pencil.rod([0,-.105,.758],[0,.042,.758],.0042,[.467,.194,.028],40,6)
    pencil.rod([0,.042,.758],[0,.053,.758],.0045,P.nickel,43,7)
    pencil.rod([0,.052,.758],[0,.059,.758],.0045,[.492,.176,.116],30,7)
    pencil.rod([0,-.105,.758],[0,-.113,.758],.0024,P.trim,242,6)
    pencil.rod([0,-.113,.758],[0,-.118,.758],.0014,P.ink,20,5)
  }
  if(g.profile.clutter>.067){
    const salt=g.c.shelfSeed^Math.round((x+y)*1123)
    const n=1+round(g.profile.clutter*(main?9:5))
    const a=main?.694:.556
    if(main&&g.profile.clutter>.311)tray(f.rel(.702,-.094,0,.103*g.profile.disorder),.7506,72)
    else slipPile(f.rel(a,-.117,0,-.089*g.profile.disorder),.7506,n,salt,main||active)
    if(!main)slipPile(f.rel(-.493,.112,0,.156*g.profile.disorder),.7506,n,salt+2,!active)
    if(main&&g.profile.clutter>.36)slipPile(f.rel(-.651,-.187,0,.061),.7506,round(n*.47),salt-34,false)
  }
  if(!quiet||g.profile.density>.71){
    const angle=(kind==='lamp'?.234:-.351)*g.profile.disorder
    const seat=f.rel(main?.014:-.203,.614+.174*g.profile.disorder,0,angle)
    if(main&&g.c.styleIndex!==3)swivel(seat)
    else chair(seat,quiet)
    if(quiet&&g.profile.density>.92)chair(f.rel(.161,-.64,0,PI-angle),true)
  }
}

// A brass flap sits in a rebated opening in the front, not against a
// solid box. The two leaves of the sleeve sit clear of the book as it
// passes over the threshold and comes to rest on a lined steel tray.
export function libraryReturn(g){
  const c=g.c
  const p=g.frame(c.drop.x,c.drop.y,0,0)
  returnStation(p,true)
  if(g.profile.density>.178||g.profile.clutter>.471){
    const x=c.centerX+c.sign*(c.foyer-.782)
    trolley(g.frame(x,c.south-.823,0,-.283*c.sign))
  }
}

function returnStation(p,live){
  const {palette:P,c,block,panel,slab,card,rect,rod,disc,screw,label,spot}=p
  const casework=P.rail,m=40
  const bevel=live?.013:0
  spot(0,.348,.003,1.493,1.262)
  block(0,.337,.048,.951,.61,.094,P.rubber,44,bevel)
  block(0,.339,.109,.986,.643,.057,P.bronze,31)
  block(0,.56,.931,.991,.224,1.629,casework,m,bevel)
  block(0,.263,.531,.991,.419,.826,casework,m,bevel)
  block(0,.263,1.451,.991,.419,.588,casework,m,bevel)
  for(const s of pair){
    block(s*.413,.261,1.051,.174,.417,.312,casework,m)
    block(s*.466,.23,.932,.073,.458,1.638,P.walnut,242,bevel)
    block(s*.467,.005,.921,.059,.019,1.551,P.oak,242)
    block(s*.438,-.002,.918,.009,.009,1.529,P.brass,31)
    block(s*.324,.167,1.046,.026,.441,.197,P.rubber)
  }
  block(0,.336,1.751,1.033,.711,.086,P.walnut,242,bevel)
  block(0,.331,1.788,1.006,.679,.033,P.oak,242)
  block(0,-.013,1.729,.983,.022,.018,P.brass,31)
  // Access hatch, piano hinge and slotted cam lock.
  block(0,.03,.508,.854,.053,.69,P.rubber,44)
  block(0,.001,.506,.841,.021,.675,casework,m,live?.005:0)
  block(0,-.014,.487,.726,.021,.535,P.green,m,live?.006:0)
  block(0,-.028,.432,.643,.011,.335,P.oak,242)
  block(0,-.037,.429,.601,.009,.291,P.walnut,242)
  block(0,-.043,.429,.584,.01,.275,P.rail,40)
  rod([-.394,-.023,.201],[-.394,-.023,.813],.011,P.bronze,31,7)
  {
    for(let i=0;i<8;i++){
      const z=.224+i*.074
      rod([-.394,-.023,z],[-.394,-.023,z+.031],.0128,P.brass,31,7)
    }
    disc(.296,-.025,.681,.033,P.nickel,43,22)
    disc(.296,-.027,.681,.024,P.bronze,31,18)
    card(.296,-.028,.681,.004,.028,P.ink)
    const plate=p.rel(0,-.049,.433)
    plate.block(0,0,0,.387,.012,.107,P.brass,31,.004)
    plate.card(0,-.007,0,.375,.094,P.cream)
    plate.label('L I B R A R Y   S E R V I C E',0,-.009,.017,.016,P.ink,.317)
    plate.label('ASSET    '+c.stamp,0,-.009,-.018,.017,P.ink,.274,{font:'regular'})
    for(const s of pair)plate.screw(.178*s,-.008,0,.005)
  }
  // The slot casing has a rear cavity deep enough to hold a full local
  // survey. Rollers lie behind the brass sill and under the binding.
  block(0,.403,1.05,.764,.031,.253,P.ink)
  block(0,.188,1.161,.652,.421,.026,P.ink)
  block(0,.173,.934,.646,.485,.026,P.rubber,44)
  block(0,.021,.892,.797,.068,.086,P.walnut,242)
  block(0,.014,1.183,.799,.073,.094,P.walnut,242)
  block(0,-.029,1.169,.778,.024,.044,P.brass,31,live?.005:0)
  block(0,-.031,.936,.786,.032,.037,P.brass,31)
  for(const s of pair){
    block(s*.368,.014,1.052,.125,.076,.226,P.walnut,242)
    block(s*.351,-.025,1.052,.077,.022,.228,P.brass,31,live?.005:0)
    block(s*.31,-.034,1.052,.016,.027,.206,P.bronze,31)
    if(live){
      screw(s*.356,-.037,1.105,.007)
      screw(s*.356,-.037,.995,.007)
      screw(s*.366,-.043,1.172,.006)
    }
  }
  const hingeY=-.034,hingeZ=1.142,w=.303
  const leaf=(a,b,c,d,n,color)=>{
    const uv=q=>[q[1]-hingeY,q[2]-hingeZ]
    p.surface(a,b,c,d,n,live?248:31,color,.196,null,uv)
  }
  // Thin tapered edge and folded return of pressed brass.
  const sides=[[-.03,1.135],[-.038,1.135],[-.039,.986],[-.045,.977],[-.044,.969],[-.026,.969],[-.025,.978],[-.03,.984],[-.03,1.135]]
  for(let j=1;j<sides.length;j++){
    const [y,z]=sides[j-1],[u,v]=sides[j],L=Math.hypot(u-y,v-z)
    leaf([-w,y,z],[w,y,z],[-w,u,v],[w,u,v],[0,(v-z)/L,(y-u)/L],P.brass)
  }
  rod([-.308,hingeY,hingeZ],[.308,hingeY,hingeZ],.008,P.bronze,31,10)
  for(let j=0;j<9;j++){
    const x=-.296+j*.067
    rod([x,hingeY,hingeZ],[x+.041,hingeY,hingeZ],.0096,P.brass,31,9)
  }
  // Lettered transom and small enamel instruction under the hood.
  block(0,.011,1.454,.864,.079,.466,casework,m)
  block(0,-.034,1.532,.797,.024,.194,P.walnut,242,live?.006:0)
  block(0,-.045,1.532,.783,.018,.183,P.brass,31,live?.004:0)
  card(0,-.056,1.532,.762,.165,P.ivory)
  label('BOOK RETURN',0,-.058,1.533,.076,P.ink,.682,{tracking:.072})
  block(0,-.039,1.321,.626,.024,.09,P.bronze,31)
  card(0,-.053,1.321,.613,.081,P.green,40)
  label('ONE BOOK AT A TIME',0,-.055,1.323,.034,P.ivory,.551,{tracking:.116})
  if(live)for(const s of pair){
    screw(.365*s,-.057,1.533,.005)
    screw(.29*s,-.054,1.322,.0039)
  }
  block(0,-.079,1.68,.846,.19,.052,P.rail,40,bevel)
  block(0,-.169,1.656,.86,.021,.053,P.walnut,242)
  p.slab(0,-.114,1.651,.638,.059,P.white,255,.7,null,down,[.527,.412,.267])
  // Galvanised lip, thin rubber stop, folded cheeks and supporting arms.
  block(0,-.259,.901,.558,.478,.052,P.steel,43,live?.009:0)
  block(0,-.259,.932,.541,.478,.016,P.bronze,31)
  block(0,-.239,.943,.495,.474,.013,P.green,30)
  rect(0,-.239,.9503,.495,.474,P.green,live?256:30)
  block(0,-.475,.948,.533,.026,.039,P.oak,242,live?.006:0)
  block(0,-.457,.953,.497,.012,.026,P.rubber,44)
  for(const s of pair){
    block(s*.263,-.261,.948,.019,.458,.042,P.brass,31,live?.004:0)
    rod([s*.189,-.411,.884],[s*.189,-.039,.687],.019,P.steel,43,6)
  }
  if(live)for(const y of [.088,.166,.242,.318]){
    rod([-.193,y,.938],[.193,y,.938],.012,P.nickel,43,9)
  }
  const b=p.rel(.006,live?.159:-.285,0)
  boundBook(b,.952,live)
}

function boundBook(b,z,live){
  const {block,label,palette:P,c}=b
  const cloth=live?249:30,paper=live?250:20,gilt=live?251:31
  const ink={material:live?252:129,normal:up,top:[0,1,0],font:'serif',tracking:.11}
  const trim=[.754,.572,.251],W=.195,L=.257
  const H=.048
  const B=[.328,.037,.021]
  for(const edge of [z+.0025,z+H-.0025])block(0,0,edge,W,L,.005,B,cloth,live?.0018:0)
  block(0,.001,z+H*.5,W-.011,L-.01,H-.009,P.paper,paper,.0013)
  block(-.094,0,z+H*.5,.014,L+.001,H+.001,B,cloth,.004)
  block(-.081,0,z+H-.0003,.002,L-.008,.001,P.walnut,cloth)
  for(const s of pair){
    block(.003,s*.113,z+H+.0003,.154,.0016,.0006,trim,gilt)
    block(.003+.077*s,0,z+H+.0003,.0014,.226,.0006,trim,gilt)
  }
  label('STREET',.005,.047,z+H+.00093,.021,trim,.126,ink)
  label('INDEX',.005,.02,z+H+.00093,.021,trim,.122,ink)
  block(.006,-.066,z+H+.0007,.111,.044,.00138,P.paper,paper)
  label(c.stamp,.006,-.066,z+H+.0021,.018,P.ink,.094,{...ink,font:'bold'})
  if(live){
    for(const y of [-.092,-.088,.091,.095])block(-.094,y,z+H*.5,.0153,.0026,H+.002,trim,gilt)
  }
}

// Opaque cloth, gilt bands and paper labels are separate from the
// shelving. Each spine is rolled over its stitching and tangentially lit.
// Store a local book number in the whole part of U. The same number
// chooses the binder's pattern on every draw, including off-line.
const cloths=[
  [.153,.043,.027],[.067,.109,.114],[.133,.168,.127],[.207,.083,.061],
  [.313,.217,.117],[.092,.131,.178],[.401,.291,.124],[.136,.064,.043],
  [.078,.081,.065],[.253,.187,.134],[.328,.263,.173],[.193,.116,.039],
  [.544,.437,.243],[.064,.133,.096],[.184,.294,.307],[.414,.387,.302]
]
function sequence(key){
  return ()=>{
    key=(key+0x9e3779b9)|0
    let x=key
    x=Math.imul(x^x>>>16,0x21f0aaad)
    x=Math.imul(x^x>>>15,0x735a2d97)
    return ((x^x>>>15)>>>0)/4294967296
  }
}
function volumes(g,id,base,width,y,tall,fill,detail=1,imprint=null){
  const {c,profile,api,palette:P}=g
  const r=sequence(c.shelfSeed^Math.imul(id+31,0x2cab4675))
  const fade=profile.age,loose=profile.disorder
  const extent=width*(.883+.117*r())*fill
  const from=-width*.5+.013,to=Math.min(width*.5-.013,from+extent)
  let x=from,j=0
  const stack=Math.floor(r()*cloths.length)
  const L=g.lit([0,y,base+.126],[0,-1,0])
  const light=(color,k)=>g.paint(L,color,k)
  let edition=0,dye,height,thickness,previous=null
  const n=detail?3:2
  while(x<to-.026&&j<84){
    const first=!j
    if(edition<=0){
      const formal=r()>.694+.19*loose
      edition=formal?2+round(r()*11):0
      dye=cloths[formal?stack:Math.floor(r()*cloths.length)]
      thickness=formal?.046+.013*r():.023+.038*r()
      height=tall*(formal?.839+.078*r():.563+.386*r())
    }
    const w= Math.min(to-x,thickness*(.914+.093*r()))-.0018
    const h=height*(.98+.019*r())
    const left=to-x-w
    const terminal=left<.052
    const slack=terminal?Math.max(0,width*.5-.016-x-w):0
    // A tilted volume pivots about the lower left edge. If the preceding
    // book is shorter, its top edge is the actual bearing point and the
    // taller volume overhangs the binding without going through it.
    const tip=terminal&&previous&&r()<.253+.28*loose?
      Math.min(slack,.116*loose*(.3+.7*r()),h*.427):0
    const vertical=Math.sqrt(Math.max(.001,h*h-tip*tip))
    const dx=w*vertical/h,dz=w*tip/h
    const leftEdge=tip?x-.0016+Math.min(vertical,previous.h)*tip/vertical:x
    const rightEdge=leftEdge+dx,top=base+vertical
    const y0=y+.024*loose*r()-.012*loose*r()
    const inset=.003+.004*r()
    const volume=(id*137+j*97)%4096
    if(imprint&&w>.031)imprint(g,volume,leftEdge,y0,base,dx,dz,tip,vertical,w,h)
    const k=(.883+.162*r())*(1.-fade*.077)
    const factor=(color,l)=>light(color,l*k)
    for(let b=0;b<=1;b++)for(let i=0;i<n;i++){
      const u=i/(n-1),a=2*u-1
      const position=[leftEdge+u*dx-b*tip,y0+inset*a*a,base+b*vertical+u*dz]
      const normal=[.554*a,-.828,.051+.554*a*tip/h]
      const shade=(.793+.31*b)*(i&&i<n-1?1.12:.881)
      const idx=g.vertex(position,normal,244,volume+.9375*u,b,P.white,1,factor(dye,shade))
      if(i&&b)api.quad(idx-n-1,idx-n,idx-1,idx)
    }
    if(detail||terminal){
      const l=leftEdge-tip+.001,r=rightEdge-tip-.001,z=top-.0011
      const paper=factor(P.paper,.393+.27*fade)
      g.surface([l,y0+.003,z],[r,y0+.003,z+dz],[l,y0+.19,z],[r,y0+.19,z+dz],[-tip/h,0,vertical/h],20,P.paper,1,null,null,paper)
    }
    if(terminal||first&&detail||detail&&previous&&previous.h+.031<vertical){
      const side=terminal?rightEdge:leftEdge,z=base+(terminal?dz:0),s=terminal?1:-1
      g.surface([side,y0+inset,z],[side,y0+.189,z],[side-tip,y0+inset,z+vertical],[side-tip,y0+.189,z+vertical],
        [s*vertical/h,0,s*tip/h],30,dye,1,null,null,factor(dye,.543))
    }
    if(detail&&previous&&previous.h>vertical+.031){
      const side=x-.0018,a=previous.y,z=base+previous.h
      g.surface([side,a,top],[side,a+.183,top],[side,a,z],[side,a+.183,z],[1,0,0],30,dye,1,null,null,previous.shade)
    }
    previous={h:vertical+dz,y:y0+inset,shade:factor(dye,.536)}
    x+=w+.0018;j++;edition--
    if(terminal)break
  }
}
function shelf(p,w,b,detail=true){
  const {block,panel,profile,palette:P,c}=p
  const levels=detail?5:4,h=detail?.349:.347,W=w-.134
  const top=.24+levels*h,base=.19
  panel(0,-.021,top*.5,w-.037,top+.128,P.walnut,242,.465)
  block(0,-.214,.073,w-.043,.392,.274,P.green,40)
  block(0,-.416,.119,w-.048,.069,.154,P.walnut,242)
  for(const s of pair){
    const x=(W+.027)*.5*s
    block(x,-.211,top*.5,.045,.403,top+.129,P.oak,242)
    block(x,-.414,top*.5,.034,.024,top-.084,P.walnut,242)
  }
  block(0,-.203,top+.062,w-.016,.421,.123,P.oak,242)
  block(0,-.412,top+.112,w-.008,.089,.043,P.walnut,242)
  for(let i=0;i<=levels;i++){
    const z=base+i*h
    block(0,-.202,z,W+.011,.386,.033,P.oak,242)
    block(0,-.394,z-.004,W+.021,.019,.041,P.walnut,242)
    if(i===levels)continue
    const fill=.607+.341*profile.clutter+.161*b.salt+.137*sin((b.i*17+i)*3.414)
    volumes(p,b.i*9+i,z+.017,W-.029,-.363,.314,Math.min(1,fill),detail)
  }
  if(detail){
    const section=i=>Math.floor(i*500/c.bays)
    const group=String(section(b.i)).padStart(3,'0')
    const last=String(section(b.i+1)-1).padStart(3,'0')
    block(0,-.419,top+.032,.449,.039,.096,P.bronze,31)
    p.card(0,-.442,top+.032,.423,.076,P.cream)
    p.label(group+' - '+last,0,-.445,top+.032,.044,P.ink,.368,{tracking:.116})
    for(const s of pair){
      const x=s*(W*.5-.083)
      p.card(x,-.432,top+.032,.127,.106,P.green,40)
      p.label(b.code,x,-.437,top+.034,.061,P.ivory,.095,{font:'serif'})
    }
  }
}

// Higher reference cases are seen obliquely from the bridge and the
// ascending walk. They still have separate bindings and real shelves.
// The narrow gallery is deliberately inaccessible from the landing.
export function libraryMezzanine(p,b,w,h){
  const {c,profile,palette:P,block,panel,rod,surface}=p
  const r=sequence(c.shelfSeed^Math.imul(447+b.i,0x128cc75d))
  const R=c.drum,D=.979,d=D*cos(b.width*.5),H=c.top
  const outer=w*.5,inner=outer*(R-D)/R
  surface([-outer,0,h],[outer,0,h],[-inner,-d,h],[inner,-d,h],up,242,P.oak,.43)
  surface([-outer,0,h-.151],[outer,0,h-.151],[-inner,-d,h-.151],[inner,-d,h-.151],down,241,P.cream,.41)
  panel(0,-d,h-.074,inner*2,.154,P.walnut,242,.416)
  block(0,-d-.014,h-.108,inner*2+.009,.032,.026,P.brass,31)
  block(0,-d-.019,h-.037,inner*2+.009,.037,.039,P.oak,242)
  const rail=-d+.011
  rod([-inner,rail,h+.966],[inner,rail,h+.966],.031,P.oak,242,8)
  rod([-inner,rail,h+.899],[inner,rail,h+.899],.014,P.bronze,31,6)
  rod([-inner,rail,h+.127],[inner,rail,h+.127],.017,P.bronze,31,6)
  const n=profile.ornament>.354?4:6
  for(let i=0;i<n;i++){
    const x=inner*(2*i/n-1),t=x+2*inner/n
    rod([x,rail,h],[x,rail,h+.968],i?.01:.018,P.rail,40,5)
    if(profile.ornament>.354){
      rod([x,rail,h+.139],[t,rail,h+.892],.008,P.rail,40,5)
      rod([t,rail-.011,h+.139],[x,rail-.011,h+.892],.008,P.rail,40,5)
    }
  }
  if((b.i+1)%c.bays===0||b.i%c.bays===0){
    const s=(b.i%c.bays===0?1:-1)*c.sign
    const a=inner*s,u=outer*s
    surface([a,rail,h],[u,0,h],[a,rail,h-.16],[u,0,h-.16],[s,0,0],241,P.cream,.4)
    rod([a,rail,h],[a,rail,h+.968],.021,P.bronze,31,7)
    for(const z of [.19,.928])rod([a,rail,h+z],[u,0,h+z],.02,P.oak,242,6)
  }
  const pitch=H-h-.317
  const copied=c.missing&&b.i===c.bays-3
  const lit=b.bright&&!copied&&b.i%4===0
  if(copied||lit||r()>.234+.987*profile.density){
    const film=lit?254:243
    panel(0,-.057,h+pitch*.5,w-.162,pitch,P.rail,film,.396)
    for(const s of [-1,0,1])block(s*(w-.2)*.311,-.094,h+pitch*.5,.039,.096,pitch,P.oak,242)
    for(const i of [1,2])block(0,-.108,h+i*pitch/3,w-.15,.098,.047,P.walnut,242)
    if(copied){
      block(0,-.184,h+1.373,w-.176,.089,.356,P.rail,242)
      p.label('GROUND FLOOR',0,-.231,h+1.375,.108,P.ivory,w-.27,{tracking:.123})
    }
  }else{
    block(0,-.041,h+pitch*.5,w-.181,.061,pitch,P.walnut,242)
    for(const s of pair)block((w-.21)*.5*s,-.193,h+pitch*.5,.041,.356,pitch,P.oak,242)
    const n=max(3,round(pitch/.352)),run=pitch/n
    for(let i=0;i<=n;i++){
      const z=h+run*i
      block(0,-.192,z+.016,w-.194,.362,.033,P.oak,242)
      if(i<n)volumes(p,1473+b.i*9+i,z+.033,w-.259,-.316,run-.051,.684+.249*r(),0)
    }
  }
  // Forged bracket under the corner of each case.
  if(h-b.z>3.417){
    rod([-inner,rail,h-.149],[-outer,-.081,h-.588],.029,P.bronze,31,6)
    rod([-inner,rail,h-.151],[-outer,-.081,h-.156],.025,P.rail,40,5)
  }
}

export function libraryStacks(p,b,w){
  const {palette:P,profile}=p
  const f=p.rel(0,0,b.z)
  if(b.occupied){
    shelf(f,w-.079,b)
    if(b.salt<.379)f.glaze(0,-.411,1.098,w-.146,1.812)
  }else{
    // An unfilled bay keeps its shutter, with removed nameplates
    // showing only as dark rectangles between the slotted corner posts.
    const panel=f.panel
    panel(0,-.071,1.049,w-.128,2.351,P.walnut,242,.295)
    for(const s of pair){
      const x=s*(w-.158)*.25
      f.block(x,-.123,1.073,.5*w-.089,.117,2.217,P.oak,242)
      panel(x,-.184,1.069,.5*w-.179,1.974,P.walnut,242,.271)
      panel(x,-.187,1.069,.5*w-.221,1.915,P.oak,242,.294)
      f.block(s*.048,-.199,1.033,.022,.054,.21,P.brass,31)
    }
    f.block(0,-.192,.042,w-.116,.142,.206,P.rubber,44)
    f.block(0,-.138,2.207,w-.064,.263,.094,P.walnut,242)
    if(b.salt<.48&&profile.ornament>.21){
      f.card(0,-.213,1.636,w*.492,.13,P.green)
      f.label('RESERVE',0,-.216,1.636,.061,P.ivory,w*.421,{tracking:.162})
    }
  }
}

export function libraryAnnexe(p,b,w){
  const {palette:P,c,panel,block}=p
  const inner=w-.176,depth=b.depth,z=b.z+.087,H=2.544
  panel(0,0,(z-.021)*.5,w,z-.021,P.wall,P.wallMat,.383)
  panel(0,0,(c.top+z+H)*.5,w,c.top-z-H,P.wall,P.wallMat,.35)
  const f=p.rel(0,0,z)
  f.slab(0,depth*.5,0,w,depth,P.floor,P.floorMat,.228)
  f.slab(0,depth*.5,H,w,depth,P.cream,2,.352,null,down)
  f.panel(0,depth,H*.5,w,H,P.wall,P.wallMat,.311)
  for(const s of pair){
    f.block(s*(inner+.066)*.5,0,H*.5,.112,.166,H+.23,P.walnut,242)
    f.rel(s*w*.5,depth*.5,0,s*PI*.5).panel(0,0,H*.5,depth,H,P.wall,P.wallMat,.276)
    f.block(s*(inner-.002)*.5,-.062,H*.5,.028,.051,H+.06,P.brass,31)
  }
  f.block(0,0,-.106,w-.03,.491,.275,P.walnut,242)
  f.block(0,0,.031,w-.13,.311,.037,P.brass,31)
  f.block(0,0,H,w-.014,.176,.153,P.oak,242)
  f.block(0,-.012,1.995,w-.087,.099,.063,P.walnut,242)
  f.glaze(0,.026,H*.5,inner,H)
  if(c.entranceCopy===b.i){
    // Between two consecutive stacks the exact machine can be seen
    // behind glazing. The weathered inspection number also agrees.
    returnStation(f.rel(0,Math.min(1.09,depth-.723)),false)
    f.block(0,-.078,2.246,w-.264,.034,.187,P.rail,40)
    f.label('BOOK RETURN',0,-.098,2.243,.083,P.ivory,w-.316)
  }else{
    const b2={...b,i:b.i+31,code:String.fromCharCode(65+(b.i+4)%26)}
    shelf(f.rel(0,depth),inner-.077,b2,false)
    f.block(0,-.059,1.089,inner,.091,.077,P.walnut,242)
    f.block(inner*.308,-.067,.989,.047,.104,1.886,P.oak,242)
    f.block(0,-.077,2.274,w-.343,.037,.178,P.green,40)
    f.label(b.salt>.574?'RESERVE STACK':'STAFF ONLY',0,-.101,2.271,.071,P.ivory,w-.429,{tracking:.116})
  }
}


// The return desk has an unfitted box of slips in addition to the
// permanent index. A half-height tray exposes the handwritten dividers.
// File it from back to front so a missing divider leaves the rest intact.
function tray(p,z,salt){
  const r=sequence(p.c.shelfSeed^salt)
  const {palette:P,profile,block,card}=p
  const wrap=[[.039,.176,.282],[.118,.218,.14],[.428,.338,.184]][Math.floor(3*r())]
  const worn=[.583,.492,.368]
  p.spot(0,0,z+.00028,.281,.457)
  block(0,0,z+.002,.151,.318,.004,wrap)
  for(const s of pair){
    block(s*.074,0,z+.039,.003,.318,.071,wrap)
    block(s*.073,0,z+.075,.004,.318,.002,worn)
    block(0,s*.157,z+.039,.148,.004,.072,wrap)
  }
  card(0,-.16,z+.047,.121,.035,P.ink)
  card(0,-.161,z+.047,.118,.032,P.cream)
  p.label('MAPS',-.021,-.162,z+.046,.015,P.ink,.064)
  p.label('912',.032,-.162,z+.046,.014,P.ink,.039)
  p.card(.009,-.162,z+.046,.001,.031,P.ink)
  const count=21+round(profile.clutter*37)
  for(let i=0;i<count;i++){
    const u=i/count,y=.147-u*.275
    const dye=r()<.17?P.cream:P.paper
    const h=.085+.003*r(),x=(r()-.5)*.006*profile.disorder
    block(x,y,z+h*.5+.004,.132,.224/count,h,dye)
    if(i%7===2){
      const offset=((i+salt)%3-1)*.039,ink=i%2?P.cream:worn
      card(x,y-.127/count,z+.094,.127,.014,ink)
      card(x+offset,y-.128/count,z+.106,.045,.013,ink)
      p.label(String.fromCharCode(65+Math.floor(u*23)),x+offset,y-.129/count-.0006,z+.106,.0064,P.ink,.031)
    }
  }
}

// A raised timber case of standard five-by-three filing cards. Each
// drawer has a socket label, bail pull and the head of the retaining rod.
function catalogue(p,width,index){
  const {block,card,label,panel,palette:P,profile}=p
  const r=sequence(p.c.shelfSeed^Math.imul(index+121,0x1f22457d))
  const inner=width-.144,columns=max(7,round(inner/.183)),rows=6
  const d=.131,base=.536,h=base+d*rows,step=inner/columns
  p.spot(0,-.294,.003,width*1.387,1.157)
  block(0,-.314,base-.037,width+.031,.638,.071,P.walnut,242)
  block(0,-.313,base-.014,width+.051,.649,.022,P.oak,242)
  panel(0,-.574,(h+base)*.5,width-.062,h-base,P.rubber,242,.317)
  block(0,-.308,h+.031,width+.062,.647,.063,P.oak,242,.009)
  block(0,-.322,h+.065,width+.039,.629,.009,P.oak,242)
  for(const s of pair){
    const x=s*(width-.058)*.5
    block(x,-.299,(h+base)*.5,.075,.607,h-base,P.oak,242)
    block(x,-.617,(h+base)*.5,.036,.034,h-base,P.walnut,242)
    block(0,-.301+.249*s,.429,width-.138,.052,.107,P.oak,242)
  }
  // An extra pair of legs takes the weight under a wide run of drawers.
  for(const x of [-(width-.164)*.5,0,(width-.164)*.5]){
    for(const k of pair){
      const y=-.301+.249*k
      block(x,y,.237,.065,.067,.473,P.oak,242)
      block(x,y,.016,.072,.077,.032,P.bronze,31)
      p.spot(x,y,.003,.241,.205)
    }
    block(x,-.301,.409,.051,.502,.087,P.walnut,242)
  }
  const key=i=>{
    const f=Math.max(0,Math.min(675,Math.floor(676*i/(columns*rows))))
    return String.fromCharCode(65+Math.floor(f/26),65+f%26)
  }
  const open=(i,j)=>r()<.061*profile.disorder||index===0&&i===Math.floor(columns*.346)&&j===3&&profile.disorder>.136
  for(let i=0;i<columns;i++){
    const x=step*(i-(columns-1)*.5)
    for(let j=0;j<rows;j++){
      const z=base+(j+.5)*d,n=(rows-1-j)*columns+i
      const extended=open(i,j)
      const front=extended?-.62-.158*r()-.078:-.616-.008*profile.disorder*r()
      const color=r()<.2?P.trim:P.oak
      if(extended){
        const back=-.519,T=back-front
        block(x,(front+back)*.5,z-.054,step-.018,T,.014,P.walnut,242)
        for(const s of pair)block(x+s*(step-.023)*.5,(front+back)*.5,z,.013,T,.107,P.oak,242)
        const n=8+round(profile.clutter*13)
        for(let l=0;l<n;l++){
          const y=front+.034+(l/n)*(T-.052),divider=l%5===3
          card(x,y,z-.007,.132,divider?.091:.078,divider?P.cream:P.paper)
          if(divider)card(x+(l%3-1)*.034,y,z+.042,.043,.017,P.cream)
        }
        block(x,front+.014,z,step-.006,.028,d-.006,color,242,.003)
      }else card(x,front,z,step-.005,d-.005,color,242)
      const labelW=step*.539
      card(x,front-.0019,z+.031,labelW,.042,P.bronze,31)
      card(x,front-.0026,z+.031,labelW-.011,.032,P.ivory)
      label(key(n)+'-'+key(n+1),x,front-.0039,z+.031,.014,P.ink,labelW-.019,{tracking:.031})
      card(x,front-.0028,z-.014,.106,.019,P.bronze,31)
      card(x,front-.0032,z-.043,.014,.014,P.rubber,44)
      card(x,front-.009,z-.041,.012,.009,P.brass,31)
      // Only a thin extrusion sits between a brass grip and the front.
      const a=front-.003,y=front-.025
      const line=(u,v,t,w,normal)=>p.surface([x+u,v,z-.021],[x+t,w,z-.021],
        [x+u,v,z-.009],[x+t,w,z-.009],normal,31,P.bronze,1)
      line(-.046,a,-.032,y,[-.84,-.54,0])
      line(-.032,y,.032,y,[0,-1,0])
      line(.032,y,.046,a,[.84,-.54,0])
      p.rect(x,y,z-.008,.066,.007,P.brass,31)
    }
  }
  const plate=width*.797
  block(0,-.084,h+.401,plate,.128,.291,P.walnut,242,.008)
  card(0,-.153,h+.401,plate-.039,.251,P.rail,241)
  label(index?'AUTHOR AND TITLE':'SUBJECT INDEX',0,-.158,h+.425,.084,P.ivory,plate-.136,{tracking:.104})
  label('A  -  Z',0,-.158,h+.343,.042,P.cream,plate-.153,{tracking:.107})
  if(profile.clutter>.39){
    const stack=p.rel(-.317*width,-.351,0,.061*profile.disorder)
    slipPile(stack,h+.07,round(3+profile.clutter*4),p.c.shelfSeed+index*493,false)
    if(index)tray(p.rel(.201*width,-.261,0,-.112),h+.07,117)
  }
}
function door(p,w,kind){
  const {block,palette:P,panel}=p
  const h=2.381,leaf=w-.153
  p.spot(0,-.059,.003,w*1.361,.436)
  block(0,-.053,h*.5,w,.098,h,P.rubber,44)
  block(0,-.101,1.154,leaf,.063,2.303,P.oak,242)
  panel(0,-.138,.518,leaf-.211,.739,P.walnut,242,.281)
  panel(0,-.143,.514,leaf-.277,.661,P.oak,242,.283)
  panel(0,-.138,1.584,leaf-.218,1.057,P.walnut,242,.227)
  panel(0,-.142,1.587,leaf-.266,.991,P.rail,254,.233)
  p.glaze(0,-.145,1.587,leaf-.266,.991,68)
  p.card(0,-.136,.129,leaf-.036,.186,P.bronze,31)
  for(const s of pair){
    block(s*(w-.041)*.5,-.106,h*.5,.089,.148,h+.02,P.walnut,242)
    block(s*(w-.124)*.5,-.143,1.17,.029,.083,2.34,P.trim,242)
    block(s*(leaf*.5-.129),-.157,1.588,.027,.039,.991,P.oak,242)
  }
  block(0,-.099,h,w+.167,.211,.098,P.walnut,242)
  block(0,-.138,h+.077,w+.237,.18,.059,P.oak,242)
  block(0,-.171,1.531,leaf*.742,.046,.202,P.green,40)
  p.label(kind,0,-.197,1.53,.078,P.ivory,leaf*.641,{tracking:.107})
  const x=leaf*.5-.092
  block(x,-.142,1.041,.079,.027,.241,P.brass,31)
  p.rod([x,-.154,1.084],[x,-.216,1.084],.017,P.bronze,31,9)
  p.rod([x,-.216,1.084],[x-.134,-.216,1.084],.014,P.brass,31,9)
  p.disc(x,-.162,.983,.016,P.ink,20,10)
  p.card(x,-.163,.973,.008,.034,P.ink)
}

export function libraryReading(g){
  const {c,profile,palette:P}=g
  const {centerX:X,gallery:W,north:N,readingEnd:E,deck:H}=c
  const wide=W-1.583
  for(const s of pair){
    const rear=g.frame(X,E-.046,H,0)
    const cabinet=Math.min(2.813,wide*.562)
    const index=s===c.sign?0:1
    const casework=rear.rel(s*(1.548+cabinet*.5),0)
    catalogue(casework,cabinet,index)
    if(index===0)libraryClock(casework.rel(0,0,2.284),.196)
    const side=wide-cabinet
    const wing=rear.rel(s*(W-side*.5),0)
    if(index===0||profile.density<.54)door(wing,Math.min(side-.239,1.376),index?'REFERENCE':'STAFF ONLY')
    else shelf(wing,side-.118,{i:68,code:'R',salt:.46},false)
    // The closed tall bays across the wings are built against the end
    // walls. Their horizontal pitch is independent of the helical turn.
    const sidewall=g.frame(X+s*(W-.119),(N+E)*.5,H,s*PI*.5)
    const bays=3,width=(E-N-.783)/bays
    for(let i=0;i<bays;i++){
      const bookcase=sidewall.rel((i-1)*width,0)
      if(i===1&&index)door(bookcase,1.141,'MAP ROOM')
      else if(profile.density>.226||i===0)shelf(bookcase,width-.123,{i:53+i+7*index,code:'S',salt:.37},false)
      else{
        bookcase.block(0,-.072,1.237,width-.123,.171,2.379,P.rail,242)
        bookcase.panel(0,-.168,1.211,width-.284,2.054,P.oak,242)
      }
    }
    const front=g.frame(X+s*(W+c.portal)*.5,N+.254,H,PI)
    front.block(0,-.076,1.655,1.091,.134,1.29,P.walnut,242)
    front.card(0,-.149,1.655,.997,1.187,P.paper,245)
    front.label(c.roomName,0,-.155,2.069,.074,P.ink,.904,{font:'serif'})
    front.glaze(0,-.166,1.655,1.005,1.194)
    if(profile.density>.474)libraryDesk(g,X+s*(W-2.017),N+1.863,H,'quiet')
    if(profile.density>.819)libraryDesk(g,X+s*(W-2.021),E-2.87,H,'quiet')
  }
}

export function libraryLanding(f,index,k,t,h){
  const {block,panel,palette:P,c}=f
  const same=k===c.sign
  panel(0,0,h*.5,t,h,P.wall,P.wallMat,.294)
  panel(0,-.013,.475,t,.952,P.rail,241,.247)
  block(0,-.023,.073,t,.058,.146,P.walnut,242)
  block(0,-.042,.973,t,.067,.053,P.oak,242)
  if(same){
    block(0,-.038,1.704,1.254,.088,.927,P.walnut,242,.006)
    f.card(0,-.085,1.704,1.196,.869,P.cream,241)
    f.card(0,-.089,1.704,1.153,.829,P.rail)
    f.label('G',0,-.093,1.789,.396,P.ivory,.539,{font:'serif'})
    f.label('GROUND FLOOR',0,-.094,1.384,.081,P.ivory,1.028,{tracking:.117})
    for(const a of pair)for(const b of pair)f.screw(a*.591,-.09,1.707+b*.414,.007)
    f.glaze(0,-.102,1.704,1.203,.866)
  }else{
    block(0,-.064,1.765,1.099,.137,1.085,P.oak,242)
    f.card(0,-.137,1.765,1.024,.994,P.cream,245)
    f.label('EVACUATION',0,-.143,2.166,.066,P.ink,.878)
    f.glaze(0,-.147,1.765,1.032,1.006)
  }
}

export function readingVolumes(...args){return volumes(...args)}
export function readingCabinet(...args){return catalogue(...args)}
export function readingShelf(...args){return shelf(...args)}
