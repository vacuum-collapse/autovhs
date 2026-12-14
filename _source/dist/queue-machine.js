// The issuer, number case and tray belong to one queue. The earlier
// press uses a painted lid over a rolled red case. The later one has an
// interchangeable key strip and a light-grey front in a separate frame.
import {printUV} from './printing.js'

const {PI,sin,cos,min,hypot}=Math
const pair=[-1,1]
const white=[1,1,1]
const black=[.013,.014,.013],rubber=[.036,.033,.031],coal=[.061,.063,.062]
const zinc=[.538,.547,.529],silver=[.722,.717,.685],brass=[.546,.381,.174]
const burgundy=[.316,.019,.012],cherry=[.611,.046,.023]
const cream=[.721,.694,.583],bone=[.746,.731,.679],grey=[.418,.438,.427]
const green=[.061,.136,.112],blue=[.068,.127,.161],teal=[.058,.229,.204]
const old=[.851,.761,.583],off=[.076,.046,.013],amber=[.669,.272,.038]
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)

export function issuerPlan(history,seed){
  const revision=(seed>>>22)%6
  const late=history.family===2||history.family!==3&&revision<2
  // The number painted on the pedestal can predate the printer it
  // carries. Thermal ticket stock was in service here by the late 1980s.
  return {late,revision,year:late?1993+(seed>>>11)%4:1986+(seed>>>9)%5,
    wait:2+(seed>>>3)%5,key:late?.132:.161}
}

// Rounded rectangle in the XZ plane, drawn from the face back into
// the case. Each radius is independent of the roll on the front edge.
// Tangent normals continue smoothly through both sets of shoulders.
function formed(g,x,y,z,w,d,h,R,lip,color,m=881,segments=5,close=false,offset=0){
  const top=min(R,w*.487,h*.487),edge=min(lip,top*.928,d*.481)
  const {p,api,lit}=g
  const loop=[]
  for(let k=0;k<4;k++){
    const sx=k===1||k===2?-1:1,sz=k<2?1:-1
    for(let i=0;i<=segments;i++){
      const a=.5*PI*(k+i/segments)
      loop.push([sx*(w*.5-top),sz*(h*.5-top),cos(a),sin(a)])
    }
  }
  let last
  for(const s of [-1,1])for(let n=0;n<=3;n++){
    const phi=(s<0?n:3-n)*PI/6
    const a=sin(phi),b=cos(phi)
    const radius=top-edge*(1-a)
    const v=y+d*.5+s*(d*.5-edge*(1-b))
    const row=[]
    for(const [u,t,X,Z] of loop){
      const U=u+X*radius,T=t+Z*radius
      const N=[X*a,s*b,Z*a],P=[x+U,v,z+T]
      row.push(api.vert(p(...P),g.d(...N),m,offset+.5+U/w,.5+T/h,lit(P,N,color)))
    }
    const len=row.length
    if(last)for(let i=0;i<len;i++){
      const j=(i+1)%len
      api.quad(last[i],last[j],row[i],row[j])
    }
    if(!last||close&&s>0&&n===3){
      const P=[x,v,z],N=[0,s,0]
      const k=api.vert(p(...P),g.d(...N),m,offset+.5,.5,lit(P,N,color))
      for(let i=0;i<len;i+=2){
        const a=row[i],b=row[i+1],c=row[(i+2)%len]
        if(s<0)api.quad(a,b,k,c)
        else api.quad(a,k,b,c)
      }
    }
    last=row
  }
}

function print(g,key,x,y,z,w,h){
  const a=printUV(key,0,1),b=printUV(key,1,0)
  g.card(x,y,z,w,h,white,601,[...a,...b])
}
export function fastener(g,x,y,z,R){
  const {disc,rod}=g
  const phi=(87.11*x+196.3*y+145.7*z)
  const u=.766*R*cos(phi),v=.766*R*sin(phi)
  disc(x,y,z,R*1.225,coal,40,13)
  disc(x,y-.00038,z,R,zinc,43,12)
  disc(x,y-.00064,z,R*.764,silver,43,12)
  rod([x-u,y-.00081,z-v],[x+u,y-.00081,z+v],.119*R,black,20,5)
}

// Three small banks of pressed louvers. The top leaf covers a black
// return under the painted lip, leaving each individual mouth open.
function louvers(g,x,y,z,count,w,dy,paint){
  for(let i=0;i<count;i++){
    const Y=y+i*dy
    g.rect(x,Y,z,w,.0056,black)
    g.patch([x-w*.5,Y-.003,z+.0003],[x+w*.5,Y-.003,z+.0003],
      [x-w*.5+.0027,Y+.002,z+.0034],[x+w*.5-.0027,Y+.002,z+.0034],
      [0,-.527,.849],881,paint)
    g.panel(x,Y+.002,z+.0017,w-.005,.0032,rubber,20,1,true)
  }
}

function rearService(g,width,paint){
  const p=g.sub(0,.33,PI)
  formed(p,0,-.0002,1.182,width-.067,.011,.291,.018,.004,rubber,152)
  formed(p,0,-.0031,1.182,width-.073,.007,.285,.015,.003,paint,881)
  // Clear inspection sleeve and the service number of the branch.
  const x=-.048
  p.block(x,-.0048,1.213,.186,.003,.151,zinc,43)
  print(p,'civicRepair',x,-.00683,1.213,.176,.143)
  p.glaze(x,-.0085,1.213,.18,.146)
  print(p,'civicPhone',-.048,-.006,1.107,.171,.039)
  for(const s of pair){
    const U=(width*.5-.059)*s
    for(const V of [1.052,1.309])fastener(p,U,-.0036,V,.0048)
    for(const V of [1.093,1.257]){
      p.block(s*(width*.5-.039),-.006,V,.019,.009,.046,rubber,152)
      p.rod([s*(width*.5-.039),-.011,V-.026],[s*(width*.5-.039),-.011,V+.026],.0057,zinc,43,9)
    }
  }
  p.block(.109,-.008,1.166,.047,.017,.089,coal,152,.0032)
  p.block(.109,-.014,1.18,.032,.011,.042,black,152)
  p.card(.109,-.0207,1.181,.025,.029,burgundy,882)
  p.label('I',.109,-.0217,1.183,.009,old,.013)
  p.disc(.109,-.0172,1.145,.0047,off,882)
  for(let i=0;i<7;i++){
    p.card(.098,-.0038,1.246+i*.0094,.066,.0047,black)
    p.block(.098,-.005,1.249+i*.0094,.066,.003,.0022,paint,881)
  }
}

function cabinet(g,c,q){
  const {late}=q
  const paint=late?[grey,blue,grey,coal,teal,green][q.revision]:mix(cherry,burgundy,c.age*.43)
  const w=late?.415:.462
  const h=late?.373:.354
  const z=late?1.187:1.181
  const r=late?.015:.032
  const face=late?bone:mix(cream,old,c.age*.34)
  formed(g,0,.159,z,w-.003,.168,h-.002,r,.009,paint,881,5,true)
  formed(g,0,.151,z,w-.006,.015,h-.007,r,.004,coal,152,4)
  formed(g,0,.029,z,w,.125,h,r,.0086,paint,881,7)
  const plateWidth=late?.393:.435
  formed(g,0,.024,z,plateWidth+.006,.009,h-.022,r*.53,.003,black,152,5)
  formed(g,0,.019,z,plateWidth,.008,h-.029,r*.44,.003,face,881,5,false,late?4:2)
  // Rolled rim locks onto the housing behind the legend.
  const side=w*.5-.005
  for(const s of pair){
    const f=g.sub(side*s,.155,-s*PI/2)
    f.block(0,-.003,1.11,.048,.009,.029,rubber,152,.004)
    f.block(0,-.009,1.11,.039,.005,.021,zinc,43,.002)
    f.block(0,-.005,1.261,.047,.012,.041,silver,43,.003)
    f.block(.012,-.011,1.262,.017,.007,.036,coal,152)
    f.block(.01,-.015,1.262,.022,.004,.03,silver,43)
    fastener(f,-.011,-.0116,1.264,.0036)
    // Raised horizontal fins leave the side ventilated near the reel.
    for(let i=0;i<8;i++){
      const H=1.173+i*.012
      const x=s*.089
      f.card(x,-.0062,H,.093,.0067,black)
      f.block(x,-.007,H+.0037,.091,.0052,.0041,paint,881)
    }
    for(const V of [z-.132,z+.132])fastener(g,s*(plateWidth*.5-.01),.0186,V,.00496)
  }
  const top=z+.5*h
  // Open the door along a plated steel pin on the top fold.
  g.rod([-.162,.156,top-.001],[.162,.156,top-.001],.0042,zinc,43,9)
  for(let i=-5;i<=5;i++){
    const x=i*.0286
    g.rod([x-.0132,.156,top],[x+.0132,.156,top],.0053,paint,881,9)
    g.block(x,.156+(i%2?.014:-.014),top+.0007,.026,.024,.0021,paint,881)
  }
  louvers(g,0,.208,top-.0004,7,.133,.012,paint)
  rearService(g,w,paint)
}


function keyStrip(g,q){
  const {card,disc}=g,x=q.key
  const w=q.late?.068:.059,h=q.late?.04:.048
  const place=q.late?1.171:1.16
  if(q.late){
    const rack=1.118
    formed(g,x-.003,.015,rack,.095,.008,.179,.0087,.003,grey,881,4)
    for(let i=1;i<=2;i++){
      const z=place-i*.052
      formed(g,x,.011,z,w+.004,.007,h+.003,.0056,.0023,coal,152,4)
      formed(g,x,.009,z,w-.003,.005,h-.002,.004,.0019,i===1?bone:rubber,881,4)
      if(i===1)card(x,.0083,z,.054,.003,grey)
    }
    for(let i=0;i<3;i++){
      const z=place-i*.052
      disc(x-.045,.011,z,.0054,coal,152,11)
      disc(x-.045,.0106,z,.0037,i===0?green:off,882,11)
    }
  }
  formed(g,x,.0114,place,w+.013,.009,h+.012,.0068,.0028,rubber,152,5)
  formed(g,x,.006,place,w+.008,.006,h+.008,.005,.0027,silver,43,5)
  formed(g,x,.0044,place,w+.0013,.005,h+.002,.004,.0021,black,152,4)
  // 6.8 mm of travel. At full stroke the lens meets its switch at
  // 0.55 s and clears the fixed bezel by just over a millimetre.
  formed(g,x,-.0046,place,w-.003,.017,h-.003,.004,.0027,amber,883,5)
}

function faceplate(g,c,q){
  const {card,block,disc,label}=g
  if(q.late){
    print(g,'civicPanelB',-.007,.0182,1.286,.331,.11775)
    print(g,'civicBadge',-.127,.0182,1.061,.099,.02219)
    const x=-.136
    disc(x,.018,1.159,.0262,black,152,23)
    disc(x,.017,1.159,.0244,silver,881,20)
    disc(x,.016,1.159,.0191,zinc,881,18)
    card(x,.0151,1.159,.0032,.025,coal)
    card(x-.0022,.0148,1.151,.0053,.0062,black)
  }else{
    print(g,'civicPanelA',0,.0182,1.272,.396,.11372)
    const x=-.15
    label('WAIT',x,.0179,1.190,.0117,coal,.079,{tracking:.138})
    const t=q.wait
    formed(g,x,.0127,1.159,.082,.009,.043,.005,.002,rubber,152,4)
    card(x,.0121,1.159,.077,.0375,white,884,[t,0,t+.9375,1],white)
    label('MINS',x,.0179,1.127,.0092,coal,.059,{tracking:.267})
    print(g,'civicBadge',-.131,.0182,1.062,.116,.026)
    const U=.177
    disc(U,.017,1.099,.0117,coal,152,18)
    disc(U,.0162,1.099,.0096,zinc,881,15)
    card(U,.0153,1.099,.0024,.014,coal)
  }
  const X=q.late?-.134:.119,Z=q.late?1.101:1.063
  const l=q.late?.094:.114
  block(X,.0169,Z,l,.003,.035,zinc,43)
  card(X,.0152,Z,l-.004,.031,silver,881)
  label(c.tag,X-.024,.0141,Z,.012,black,.029,{tracking:.036})
  label('RBC '+q.year,X+.015,.0141,Z+.0051,.0077,black,.045)
  for(const s of pair){
    const x=X+s*(l*.5-.005)
    fastener(g,x,.0149,Z,.0024)
  }
  for(const V of [-.008,-.0046])card(X+.015,.0144,Z+V,.043,.00147,black)
  // Twin pickup eyes sit below the paper path. A ticket remaining
  // over the dark windows prevents a further unattended advance.
  formed(g,0,.013,1.058,.121,.011,.035,.0052,.003,rubber,152,4)
  card(0,.0122,1.058,.115,.029,black,152)
  for(const s of pair){
    const x=s*.03
    disc(x,.0114,1.058,.009,steelRing,43,15)
    disc(x,.0111,1.058,.0065,burgundy,32,12)
    disc(x-.0016,.0105,1.061,.00178,silver,43,7)
  }
  keyStrip(g,q)
}
const steelRing=[.31,.327,.326]

function nose(g,q){
  const {block,rod,card}=g
  const tone=q.late?burgundy:coal
  const z=1.163
  formed(g,0,.008,1.155,.162,.014,.088,.013,.0039,rubber,152,6)
  formed(g,0,-.0002,1.156,.151,.012,.077,.0095,.0044,tone,882,6)
  formed(g,0,-.004,1.156,.129,.007,.052,.0074,.0032,coal,152,4)
  card(0,-.00482,z,.117,.026,black)
  for(const s of pair){
    fastener(g,s*.069,-.00076,1.154,.0037)
    // Cheeks above and below the projecting slot keep loose fingers
    // clear of the two guide wheels behind the papers.
    block(s*.055,-.015,1.151,.012,.033,.039,tone,882,.0038)
    block(s*.051,-.028,1.145,.01,.023,.015,rubber,152,.0032)
    rod([s*.048,-.021,1.15],[s*.048,-.03,1.15],.0035,zinc,43,7)
  }
  block(0,-.011,z+.018,.112,.026,.008,tone,882,.0031)
  block(0,-.014,z-.021,.109,.032,.016,rubber,152,.0035)
  block(0,-.026,z-.0115,.094,.008,.0037,zinc,43,.0014)
  rod([-.049,-.003,1.155],[.049,-.003,1.155],.0053,rubber,152,13)
  rod([-.049,-.003,1.171],[.049,-.003,1.171],.0053,coal,152,13)
  block(0,-.0083,z+.012,.097,.003,.0058,silver,885)
  for(let i=-16;i<=16;i++)if(Math.abs(i)>1){
    const x=i*.00279
    rod([x,-.0093,z+.0117],[x+.0009,-.0095,z+.0071],.00067,zinc,885,5)
  }
}

function cable(g){
  const {rod,block}=g
  const p=[0,.261,.181],q=[.092,.609,.013]
  block(.095,.611,.005,.174,.159,.01,brass,31,.0021)
  block(.095,.611,.013,.112,.104,.013,brass,31,.0023)
  for(const s of pair){
    const u=.095+s*.064
    rod([u,.611,.009],[u,.611,.0118],.006,zinc,43,9)
    rod([u-.004,.611,.012],[u+.004,.611,.012],.00084,coal,152,4)
  }
  const A=[-.021,.466,.18],B=[.089,.595,.17]
  let prior=p
  for(let i=1;i<=19;i++){
    const t=i/19,u=1-t
    const next=p.map((v,k)=>v*u**3+3*u*u*t*A[k]+3*u*t*t*B[k]+t**3*q[k])
    rod(prior,next,.0085,black,152,9)
    prior=next
  }
  rod(p,[.001,.31,.181],.019,rubber,152,11)
  for(let i=0;i<6;i++)rod([.092,.609,.02+i*.005],[.092,.609,.023+i*.005],.017-i*.00093,rubber,152,13)
  rod([.092,.609,.018],[.092,.609,.031],.023,brass,31,9)
}

export function printHead(g,c){
  const q=c.issuer
  cable(g)
  cabinet(g,c,q)
  faceplate(g,c,q)
  nose(g,q)
}


// Spin a section of folded stock about Y. Sloped and rolled edges of
// the dial and the speech ring reflect the fittings above differently.
export function spinning(g,x,z,profile,steps){
  for(let n=1;n<profile.length;n++){
    const [r,y]=profile[n-1],[R,Y,dye,m=881]=profile[n]
    const len=hypot(R-r,Y-y)
    for(let i=0;i<=steps;i++){
      const a=i/steps*2*PI,u=cos(a),v=sin(a)
      const normal=[u*(Y-y)/len,(r-R)/len,v*(Y-y)/len]
      const N=g.d(...normal)
      for(const [w,j] of [[r,y],[R,Y]]){
        const p=[x+w*u,j,z+w*v]
        const index=g.api.vert(g.p(...p),N,m,i/steps,w,g.lit(p,normal,dye))
        if(i&&j===Y&&w===R)g.api.quad(index-3,index-2,index-1,index)
      }
    }
  }
}

function timepiece(g,c,z,reverse){
  const rates=c.family===1,ledger=c.family===2
  const rim=ledger?zinc:brass,ink=rates?old:coal
  const dye=rates?[.153,.068,.025]:ledger?grey:[.052,.063,.052]
  const {rod,block,label,disc}=g
  // The bakelite or wooden back covers the motor. The polished front
  // ring is separate, inset around the same 81 cm opal disc.
  if(ledger){
    formed(g,0,-.116,z,.926,.121,.916,.086,.029,dye,881,5)
    formed(g,0,-.125,z,.881,.019,.871,.067,.007,blue,881,4)
  }else{
    rod([0,.001,z],[0,-.114,z],.449,dye,rates?29:881,45)
    rod([0,-.011,z],[0,-.037,z],.458,rim,31,45)
    rod([0,-.082,z],[0,-.092,z],.453,black,152,45)
    disc(0,-.113,z,.447,dye,881,46)
  }
  const m=ledger?881:31
  spinning(g,0,z,[
    [.394,-.142],[.397,-.154,coal,152],[.405,-.161,rim,m],
    [.413,-.16,rim,m],[.418,-.152,black,152],[.429,-.163,dye],
    [.444,-.165,dye],[.456,-.153,rim,m],[.456,-.114,dye],[.449,-.106,dye]
  ],44)
  const offset=4*(1+c.family)+(reverse&&c.reverseClock?2:0)
  disc(0,-.145,z,.403,rates?bone:white,157,48,null,offset)
  const labels=rates?['XII','III','VI','IX']:['12','3','6','9']
  for(let i=0;i<4;i++){
    const a=PI*.5*i
    label(labels[i],.308*sin(a),-.1465,z+.308*cos(a),rates?.062:.057,ink,.12,
      {tracking:.02,font:rates?'serif':'bold'})
  }
  if(!rates){
    label('RIVERDALE',0,-.1463,z-.117,.019,coal,.19,{tracking:.176})
    label('CIVIC',0,-.1463,z-.15,.012,coal,.098,{tracking:.218})
  }
  disc(0,-.148,z,.029,black,152,15)
  disc(0,-.15,z,.021,brass,31,15)
  disc(0,-.151,z,.01,burgundy,881,13)
  if(ledger)for(const side of pair)for(const v of pair)g.screw(.407*side,-.13,z+.399*v,.009)
}

function face(g,c,z,reverse){
  const {label,card,block}=g
  const late=c.issuer.late
  const enamel=late?[.053,.066,.059]:c.family===3?[.061,.184,.174]:[.137,.034,.028]
  const stripe=late?teal:burgundy
  const edge=late?zinc:brass,M=late?881:31
  const row=late?2:0
  // The top strip is trapped between the folded front skin and a pair
  // of metal return lips. The window card can be slid out independently.
  formed(g,0,-.141,z,2.117,.035,.817,.065,.016,coal,152,6)
  formed(g,0,-.148,z,2.083,.022,.791,.058,.009,enamel,881,6)
  formed(g,0,-.155,z+.261,1.936,.011,.191,.021,.004,late?bone:cream,881,4)
  for(const s of pair){
    block(0,-.155,z+.261+s*.097,1.943,.015,.013,edge,M)
    block(s*.971,-.156,z+.261,.009,.014,.206,edge,M)
  }
  label('NOW SERVING',-.389,-.157,z+.264,.105,coal,1.071,{tracking:.093})
  label('WINDOW',.614,-.157,z+.264,.093,coal,.6,{tracking:.107})
  block(.211,-.157,z+.055,.014,.02,.608,edge,M)
  // Two removable lens inserts, including a dark service seam over
  // the centre division. The two films share one set of light drivers.
  formed(g,-.389,-.159,z-.08,1.132,.016,.48,.024,.007,edge,M,5)
  formed(g,-.389,-.165,z-.08,1.105,.013,.463,.019,.005,black,152,4)
  const x=-.389,y=-.166
  card(x,y,z-.08,1.046,.428,white,154,[c.number,row,c.number+.9375,row+1],white)
  block(x,y-.001,z-.08,.008,.006,.439,rubber,152)
  for(const s of pair){
    block(.614,-.159,z-.081+s*.225,.666,.036,.026,edge,M,.006)
    block(.614+s*.321,-.155,z-.081,.024,.027,.419,edge,M,.006)
    for(const v of pair)g.screw(.994*s,-.151,z+.314*v,.008)
    for(const v of pair)g.screw(x+.549*s,-.165,z-.08+.198*v,.006)
  }
  block(.614,-.157,z-.081,.625,.019,.44,late?cream:black,881,.012)
  const color=late?stripe:bone
  label(String(reverse?c.reverseStation:c.selected),.614,-.168,z-.078,.317,color,.494,{tracking:0})
  block(.612,-.169,z+.111,.583,.005,.009,stripe,881)
  block(.612,-.169,z-.272,.583,.005,.009,stripe,881)
  print(g,'civicBadge',-.389,-.1496,z-.355,.234,.054)
  for(const x of [-.657,-.124])block(x,-.151,z-.355,.219,.009,.005,edge,M)
}

export function queueBoard(g,c){
  const {z}=c.board
  const tone=c.issuer.late?zinc:coal
  const {block,rod}=g
  // A pair of threaded hangers beside the insulated supply. Broad
  // feet spread the load onto the steel top of the case.
  for(const s of pair){
    const x=s*.808
    const post=(a,b,r,dye,m=881,count=11)=>rod([x,0,a],[x,0,b],r,dye,m,count)
    post(z+.441,c.top,.0165,zinc,43)
    post(c.top-.028,c.top,.105,tone)
    post(c.top-.096,c.top-.028,.068,coal,152)
    post(c.top-.106,c.top-.079,.032,zinc)
    block(x,0,z+.444,.141,.172,.028,tone,881,.005)
    post(z+.449,z+.513,.043,brass,31,6)
    post(z+.513,z+.526,.048,tone)
    post(z+.526,z+.63,.026,zinc)
    post(z+.63,z+.652,.028,black,152)
  }
  rod([.868,.011,z+.418],[.868,.011,c.top],.011,black,152,8)
  for(let y=z+.694;y<c.top-.068;y+=.62)block(.835,.005,y,.102,.049,.016,coal,152)
  formed(g,0,-.128,z,2.176,.256,.876,.083,.018,tone,881,6,true)
  formed(g,0,-.017,z,2.188,.034,.89,.089,.009,c.issuer.late?grey:brass,c.issuer.late?881:31,6)
  for(const s of pair){
    const f=g.sub(1.088*s,0,-PI*.5*s)
    for(let i=0;i<8;i++){
      const h=z-.189+.018*i
      f.card(0,-.001,h,.152,.009,black)
      f.block(0,-.003,h+.005,.151,.008,.007,tone,881)
    }
  }
  for(const a of [0,PI]){
    const f=g.sub(0,0,a)
    face(f,c,z,!!a)
    if(c.clock)timepiece(f,c,z+.969,!!a)
  }
  if(c.clock){
    block(0,0,z+.448,.381,.186,.021,black,152)
    block(0,0,z+.505,.245,.178,.105,tone,881,.014)
    block(0,0,z+.538,.338,.191,.039,brass,31,.009)
  }
}
