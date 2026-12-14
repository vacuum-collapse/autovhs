import {printUV} from './printing.js'
import {fitting,domesticSeed} from './domestic.js'
import {cinemas,cinemaColours} from './cinema-hall.js'
import {boothProjector,filmTin} from './cinema-projector.js'

const {PI,sin,cos,hypot,max,min,ceil}=Math
const black=[.023,.022,.021],metal=[.364,.363,.353],brass=[.646,.431,.198]
const ivory=[.821,.792,.653],gold=[1.239,.653,.238],white=[.768,.749,.713]
const feature='NIGHT CAR 17'
const jade=[.046,.137,.129],wine=[.313,.041,.034],blue=[.09,.165,.266]
const cream=[.711,.649,.547],beige=[.377,.331,.236]
const up=[0,0,1],toward=[0,1,0],pair=[-1,1]
const tint=(c,k)=>c.map(x=>x*k)
const mix=(a,b,t)=>a+(b-a)*t

function passages(room,api,tone){
  const c=room.custom
  const o=fitting(api,0,0)
  const office=[.496,.471,.384]
  const X=u=>c.x+u*c.sign
  for(const [x,y,X,Y,z,Z,m] of c.walls){
    const col=[tone.cream,tone.lining,office][m]
    const D=[0,Y-y,0],U=[X-x,0,0],L=[0,0,Z-z]
    if(z>0)o.plane([x,-Y,z],U,D,[0,0,-1],col,468,.826,.44)
    const mt=m===1?463:468
    for(const s of pair){
      o.plane([s>0?X:x,-Y,z],D,L,[s,0,0],col,mt,1,.48)
      o.plane([x,s>0?-y:-Y,z],U,L,[0,s,0],col,mt,1,.48)
    }
  }
  const cover=(a,b,za,zb,u,v,col,m=468,nz=1,step=.337)=>{
    const x=min(u,v)
    const n=[0,(za-zb)/(b-a),1],d=nz/hypot(...n)
    const normal=tint(n,d)
    o.plane([x,-a,za],[Math.abs(u-v),0,0],[0,a-b,zb-za],[normal[0],-normal[1],normal[2]],col,m,1,step)
  }
  const floor=(y,Y,z,x,X,col,m=467)=>cover(y,Y,z,z,x,X,col,m)
  const ceiling=(y,Y,z,Z,x,X,col=office)=>cover(y,Y,z,Z,x,X,col,468,-1,.49)
  const foyer=c.foyer,X0=c.x,W=c.stairX
  const t=room.profile.material
  floor(0,5.38,0,X0-foyer,X0+foyer,t==='yellow'?tone.cream:cream)
  floor(5.38,c.rear,0,min(X(-1.69),X(2.934)),max(X(-1.69),X(2.934)),tone.carpet,460)
  ceiling(0,5.38,3.291,3.291,X0-foyer,X0+foyer,tone.cream)
  ceiling(5.38,c.rear,2.619,2.619,X0-foyer,X0+foyer)
  const {up:f,down:d}=c
  const basalt=[.226,.218,.193]
  floor(c.front,f.y,-c.drop,W-1.118,W+1.118,basalt)
  floor(f.end,32.815,c.upper,W-1.118,W+1.118,basalt)
  floor(32.815,36.968,c.upper,X(c.wing-1.118),X(c.wing+2.964),basalt)
  floor(36.968,d.y,c.upper,W-1.118,W+1.118,basalt)
  floor(d.end,41.01,0,W-1.118,W+1.118,basalt)
  floor(41.01,c.depth,0,c.left,c.right,basalt)
  const U=c.upper+3.157
  ceiling(c.front,f.y,2.981-c.drop,2.981-c.drop,W-1.118,W+1.118)
  ceiling(f.y,f.end,2.981-c.drop,U,W-1.118,W+1.118)
  ceiling(f.end,32.815,U,U,W-1.118,W+1.118)
  ceiling(32.815,36.968,U,U,X(c.wing-1.118),X(c.wing+2.964))
  ceiling(36.968,d.y,U,U,W-1.118,W+1.118)
  ceiling(d.y,d.end,U,3.18,W-1.118,W+1.118)
  ceiling(d.end,41.01,3.18,3.18,W-1.118,W+1.118)
  ceiling(41.01,c.depth,3.18,3.18,c.left,c.right)
  for(const k of [f,d]){
    const len=k.end-k.y,rise=k.rise
    for(let i=0;i<k.n;i++){
      const y=k.y+i*k.run,z=k.z+rise*i
      const top=max(z,z+rise)
      o.box(W,-y-k.run*.5,top-Math.abs(rise),2.235,k.run,Math.abs(rise),basalt,467)
      const nosing=-y-(rise<0?k.run:0)
      o.box(W,nosing,top-.026,2.235,.035,.029,black,465)
      for(const gap of [.008,.024])o.box(W,nosing-Math.sign(rise)*gap,top+.001,2.217,.006,.003,metal,43)
    }
    for(const s of pair){
      const x=W+s*1.004
      const end=(t,h)=>[x,-k.y-t*len,k.z+h+t*k.n*rise]
      o.bar(end(-.046,.925),end(1.047,.925),.027,tone.rail,463,12)
      for(let j=0;j<=4;j++){
        const a=end(j/4,.925),b=end(j/4,.831)
        o.bar(a,b,.011,metal,43,7)
        o.bar(b,[W+s*1.118,b[1],b[2]],.012,metal,43,7)
      }
      o.plane([W+1.113*s,-k.y,k.z-.081],[0,-len,k.n*rise],[0,0,.307],[-s,0,0],basalt,465,1,.32)
    }
  }
  for(const s of pair){
    const x=X(s*foyer)-.051*s*c.sign
    o.box(x,-2.636,0,.102,5.272,.172,tone.rail,463)
    o.box(x,-2.636,.158,.121,5.272,.031,brass,474)
    o.box(x,-2.636,3.073,.148,5.272,.218,tone.cream,468)
    o.box(x,-2.636,3.047,.174,5.272,.047,brass,474)
  }
}

// A half ticket standing in the small sloping brass return. Individual
// fields are set against the same code carried by the row and the seat.
function ticket(api,c,pos,nx,ny){
  const z0=pos.z,s=.327,h=Math.sqrt(1-s*s),w=.186,H=.091
  const f=(x,y,z=0)=>[pos.x-x*ny-y*nx*s+z*nx*h,pos.y+x*nx-y*ny*s+z*ny*h,z0+y*h+z*s]
  const U=[-ny,nx,0],D=[-s*nx,-s*ny,h],normal=[nx*h,ny*h,s]
  const rect=(x,y,w,b,col,z=.001,m=20)=>api.face(f(x-w/2,y-b/2,z),tint(U,w),tint(D,b),normal,m,.322,col)
  const ink=[.043,.038,.036],umber=[.316,.064,.045]
  const gloss=api.light(...f(0,0),normal)
  const stocks=[[.774,.496,.416],[.681,.527,.286],[.447,.73,.676],[.721,.617,.501]]
  const sheet=tint(stocks[c.design],.939*(.29+gloss[1]))
  rect(0,-.013,w+.034,H+.039,[.151,.103,.057],-.011,474)
  rect(0,-.011,w+.024,H+.029,[.063,.043,.039],-.009,463)
  // A thick brass return below two-ply ticket stock. The exposed edges
  // are serrated by the same die-cut on the stub in the operating box.
  for(const a of pair){
    const W=w+.034,B=H+.039
    api.face(f(.5*W*a,-.013-.5*B,-.028),tint(D,B),tint(normal,.017),tint(U,a),474,1,[.347,.227,.098])
    api.face(f(-.5*W,-.013+.5*B*a,-.028),tint(U,W),tint(normal,.017),tint(D,a),474,1,[.432,.291,.133])
  }
  for(const t of [0,1])for(const u of [0,1]){
    const id=api.vert(f((u-.5)*w,(t-.5)*H),normal,478,u+2,t,sheet)
    if(u&&t)api.quad(id-3,id-2,id-1,id)
  }
  rect(-.014,.028,.147,.0021,umber)
  rect(-.014,-.029,.146,.0017,umber)
  rect(-.085,-.002,.0042,.051,umber)
  rect(-.0814,-.002,.0012,.051,umber)
  const words=(str,x,y,height,col=ink,max=.137,font='bold')=>
    api.letter(str,f(x,y,.0019),normal,height,col,max,{up:D,font,tracking:font==='bold'?.034:.061,emissive:true})
  words(c.name+'   CINEMA',-.019,.036,.0089,umber,.13,'serif')
  words('THU   17 OCT 96',-.04,.018,.0064,ink,.069)
  words(c.showClock,.037,.018,.0074,ink,.034)
  words('STALLS',-.056,-.004,.0084,ink,.046)
  words(c.place,-.002,-.004,.0173,ink,.041)
  words('£'+c.price,.038,-.004,.008,ink,.034)
  words('SCREEN   '+c.house,-.051,-.021,.0067,ink,.054)
  words('ADMIT ONE',.031,-.021,.0063,ink,.044)
  words(c.serial,-.014,-.037,.0067,umber)
  for(let i=0;i<17;i++)rect(.061,.041-.0052*i,.00076,.00183,ink)
  words('ADMIT',.077,.032,.0054,umber,.024)
  words('ONE',.077,.023,.0054,umber,.024)
  words(c.place,.077,-.002,.0084,ink,.025)
  words('£'+c.price,.077,-.028,.0056,ink,.024)
  rect(0,-.048,w+.038,.006,[.42,.267,.099],.001,474)
  for(const x of [-.082,.041,.08]){
    const [X,Y,Z]=f(x,-.051,.002)
    api.tube([X,Y,Z],[X+nx*.003,Y+ny*.003,Z],.0032,474,[.624,.416,.132],9)
  }
}

function ticketWindow(room,api,tone){
  const c=room.custom,p=c.ticket,a=fitting(api,p.x,4.619)
  const {profile}=room,w=3.466
  const dark=tone.lining,sand=tone.cream
  const body=c.design===2?jade:wine
  // Bowed counter base, routed shadow gap and heavy timber capping.
  const bow=(s,z,k,col,m)=>{
    const u=(s-.5)*w,d=.082+.076*cos((s-.5)*PI)+k
    return a.put([u,d,z],[.074*sin((s-.5)*PI),1,0],col,m,s,z)
  }
  for(const [z,Z,d,color,m] of [[0,.143,.0,body,465],[.143,.902,0,sand,468],
    [.16,.177,.019,brass,474],[.843,.867,.021,brass,474],[.898,.961,.054,dark,463]]){
    const N=36
    for(const h of [z,Z])for(let i=0;i<=N;i++){
      const v=bow(i/N,h,d,color,m)
      if(i&&h===Z)a.quad(v-N-2,v-N-1,v-1,v)
    }
  }
  a.box(0,-.198,.914,w+.06,.831,.058,dark,463,.008)
  a.box(0,.176,.956,w+.04,.114,.021,brass,474,.004)
  for(let j=0;j<21;j++){
    const s=(j+.5)/21
    const u=(s-.5)*w,d=.082+.076*cos((s-.5)*PI)
    a.box(u,d,.178,.017,.024,.662,dark,463)
  }
  for(const s of pair){
    a.box(s*(w/2-.033),-.221,.005,.123,.786,2.911,body,465)
    a.box(s*(w/2-.033),.159,.032,.032,.016,2.841,brass,474)
    a.box(s*1.441,-.28,1.086,.034,.568,1.156,body,465)
  }
  a.box(0,-.193,1.009,w-.102,.041,1.183,black,465)
  a.panel(0,-.171,1.031,w-.161,1.109,tone.curtain,466)
  // Day book, wooden ticket drawers and lamp visible beyond the pane.
  a.box(-.987,-.093,1.002,.797,.171,.686,dark,463)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const x=-1.24+j*.251,z=1.023+.162*i
    a.box(x,.002,z,.231,.018,.143,tone.rail,463)
    a.panel(x,.013,z+.044,.116,.061,brass,474)
    a.panel(x,.015,z+.053,.101,.042,sand)
    a.bar([x-.054,.035,z+.031],[x+.054,.035,z+.031],.005,metal,43,6)
    a.text(String(i*3+j+1),x,.017,z+.074,.021,black,.069)
  }
  const rng=domesticSeed(c.seed^419317)
  for(let i=0;i<2+Math.floor(profile.clutter*5);i++){
    const h=.031+.042*rng(),x=.537+.123*i
    a.box(x,-.036,.976,.104,.227,.226+h,white,478)
    a.box(x,.075,.976,.107,.028,.226+h,[jade,blue,wine][i%3],463)
    a.panel(x,.09,1.096,.076,.073,ivory)
    a.text(String(90+i),x,.092,1.123,.028,black,.068)
  }
  a.box(.266,-.02,.985,.37,.198,.249,black,465,.013)
  a.box(.266,-.014,1.206,.33,.173,.147,metal,465,.014)
  a.panel(.275,.094,1.266,.202,.044,black)
  a.text(c.price,.274,.097,1.287,.033,[.583,.966,.572],.151,{emissive:true})
  a.panel(-.01,-.141,1.925,.971,.182,black)
  a.text('NO SMOKING',-.01,-.137,2.014,.078,white,.881)
  api.face(a.at(-w*.5+.083,.123,1.031),[w-.166,0,0],[0,0,1.163],[0,-1,0],71,5,white)
  for(const x of [-1.522,-.552,.552,1.522]){
    a.box(x,.123,.994,.031,.043,1.248,dark,463)
    a.box(x,.146,1.004,.021,.014,1.236,brass,474)
  }
  a.box(0,.123,2.179,w-.028,.067,.041,brass,474)
  a.box(0,.122,1.013,w-.023,.047,.021,brass,474)
  a.box(0,.132,.973,.711,.093,.044,black,465)
  // Perforated talk-through grille with a stepped chromium bezel.
  a.disc(0,.151,1.542,.139,metal,43,36)
  a.disc(0,.154,1.542,.129,brass,474,36)
  a.disc(0,.158,1.542,.115,black,465,36)
  for(let j=-9;j<=9;j++){
    const z=j*.0114,h=Math.sqrt(.112*.112-z*z)
    a.bar([-h,.163,1.542+z],[h,.163,1.542+z],.0023,metal,43,5)
  }
  for(const h of [-.022,.022])a.bar([h,.163,1.439],[h,.163,1.645],.0042,brass,474,6)
  // Printed marquee cassette with red individual capitals.
  a.box(0,-.118,2.189,w+.23,.865,.661,body,465,.034)
  a.panel(0,.319,2.268,w+.07,.482,[1.297,1.137,.826],21)
  for(const z of [2.335,2.671]){
    a.panel(0,.32,z,w+.074,.009,[.684,.612,.453],21)
    a.panel(0,.321,z+.006,w+.068,.003,[1.459,1.321,.977],21)
  }
  for(const s of pair)for(const z of [2.293,2.728]){
    a.disc(s*(w*.5-.007),.322,z,.01,metal,43,9)
    a.panel(s*(w*.5-.007),.323,z-.001,.014,.003,black)
  }
  a.text('BOX OFFICE',0,.324,2.523,.232,[.231,.023,.016],w-.39,{emissive:true,font:'serif',tracking:.148})
  for(const z of [2.209,2.774])a.box(0,.317,z,w+.181,.061,.041,brass,474)
  a.box(0,-.126,2.843,w-.128,.742,.453,dark,463)
  a.box(0,.198,.979,.291,.122,.075,brass,474,.007)
  a.box(0,.245,1.018,.233,.021,.024,black,465)
  ticket(api,c,p,0,-1)
}


// Folded programme case. The title strip sits under its own piece of
// glass, so that a new booking can be slipped in above a weekly bill.
function programme(api,c,tone){
  const l=fitting(api,c.x+c.sign*2.016,c.rear-.174)
  l.box(0,-.074,.003,1.839,.168,2.624,tone.lining,463)
  l.box(0,.026,.004,1.835,.042,.146,black,465)
  const jamb=fitting(api,c.x,c.rear-.174)
  jamb.box(-1.392*c.sign,-.074,.003,.608,.168,2.624,tone.lining,463)
  jamb.box(0,-.071,2.366,2.212,.177,.263,tone.lining,463)
  jamb.box(0,.026,2.311,2.398,.062,.083,tone.rail,463)
  jamb.box(0,.062,2.324,2.368,.014,.017,brass,474)
  jamb.box(0,-.047,.001,2.112,.084,.013,brass,474)
  for(const s of pair){
    jamb.box(s*1.117,-.064,.003,.132,.231,2.311,tone.rail,463)
    jamb.box(s*1.119,.061,.003,.019,.016,2.311,brass,474)
    jamb.box(s*1.126,.065,.037,.087,.014,.284,brass,474)
    const side=s<0?-1.69:2.934
    const a=fitting(api,c.x+side*c.sign,7.387,-Math.sign(side)*c.sign,0)
    a.box(0,.017,.002,2.125,.034,.137,tone.lining,463)
    a.box(0,.023,.139,2.125,.041,.013,brass,474)
  }
  for(const [index,[x,y,nx,ny,d,w]] of c.posters.entries()){
    const f=fitting(api,x,y,nx,ny),h=1.5*w,W=w+.116,z=1.497-.5*h-(index===0?.104:0)
    const post=d-.111
    if(post>.105){
      f.box(0,.5*post,0,W-.021,post,3.291,tone.lining,463)
      f.box(0,post+.007,.021,W,.021,.131,black,465)
      f.box(0,post+.016,.147,W,.013,.012,brass,474)
    }
    const a=post>.105?post:0
    f.box(0,.5*(a+d-.036),z-.068,W+.025,d-a-.036,h+.313,black,465)
    f.box(0,d-.031,z-.064,W,.056,h+.301,metal,465)
    f.frame(0,d-.011,z-.058,W,h+.116,
      [[0,0],[.008,.022],[.036,.025],[.039,.021],[.045,.021],[.055,.006]],brass,474)
    f.panel(0,d-.002,z-.005,w+.012,h+.009,black)
    // Artwork is photographed from the front. Keep left-to-right type
    // and a top-left origin even when the ticket hall mirrors its plan.
    const n=f.vec(toward),sheet='cinema'+index
    for(const t of [0,1])for(const s of [0,1]){
      const k=api.vert(f.at((s-.5)*w,d,z+(1-t)*h),n,602,...printUV(sheet,s,t),[1.01,1,.96])
      if(s&&t)api.quad(k-3,k-2,k-1,k)
    }
    const cap=z+h+.078
    f.frame(0,d-.012,cap,W,.149,[[0,0],[.009,.024],[.021,.024],[.028,.002]],brass,474)
    f.panel(0,d-.002,cap+.023,W-.042,.104,[1.212,1.107,.848],21)
    f.text(['FROM FRIDAY','PREVIEW','NOW SHOWING','COMING SOON'][index],0,d+.002,cap+.074,.061,
      index===2?[.294,.047,.034]:[.017,.044,.142],w-.014,{emissive:true,font:'bold',tracking:.141})
    api.face(f.at(-.5*w,d+.007,z),f.vec([w,0,0]),[0,0,h],n,71,4,white)
    for(const t of [.137,.798]){
      const u=-.5*W+.013,q=z+t*h
      f.bar([u,d+.021,q],[u,d+.021,q+.073],.01,brass,474,7)
      f.bar([u,d+.021,q+.021],[u,d+.021,q+.048],.011,black,465,7)
    }
    f.disc(.5*W-.015,d+.017,1.497,.013,metal,43,9)
    f.panel(.5*W-.015,d+.019,1.491,.003,.012,black)
  }
}

// Cinema lobby. The names and all times are printed from the same
// programme number. The outer lobby is polished, the inner passage felt.
function lobby(room,api,tone){
  const c=room.custom,{sign,x}=c
  const body=c.design===2?jade:wine
  const X=u=>x+u*sign
  ticketWindow(room,api,tone)
  programme(api,c,tone)
  const f=fitting(api,X(1.534),5.201)
  const brown=tone.rail
  for(const s of pair){
    f.box(s*1.127,.059,0,.149,.158,2.452,brown,463,.008)
    f.box(s*1.058,.132,.013,.024,.021,2.293,brass,474)
    f.box(s*1.137,.134,.069,.086,.029,.497,brass,474)
  }
  f.box(0,.067,2.236,2.399,.153,.177,brown,463)
  f.box(0,.146,2.266,2.419,.027,.026,brass,474)
  f.box(0,.091,2.451,2.734,.221,.512,body,465,.009)
  f.box(0,.189,2.475,2.662,.046,.452,brass,474)
  f.panel(0,.214,2.511,2.561,.376,[1.229,1.076,.836],21)
  f.text('SCREEN   '+c.house,0,.218,2.709,.183,[.16,.037,.021],2.152,{emissive:true,font:'bold',tracking:.129})
  f.box(0,-.061,.001,2.269,.248,.009,brass,474)
  // Two held doors, tipped kick guards and vision panels. Each leaf
  // is supported by a closer and a floor stop on the corridor side.
  for(const s of pair){
    const o=fitting(api,X(1.534)+s*1.013,5.931,-s,0)
    o.box(0,0,.011,1.084,.055,2.197,brown,463,.008)
    o.box(0,.036,.057,1.023,.021,.236,brass,474)
    o.frame(0,.036,1.257,.462,.621,[[0,0],[.014,.016],[.034,.021],[.055,.019],[.066,-.002]],brass,474)
    o.panel(0,.038,1.315,.331,.503,[.19,.137,.083],465)
    o.box(.373*s,.031,.871,.091,.012,.531,brass,474)
    o.bar([.372*s,.103,.948],[.372*s,.103,1.327],.013,brass,474,10)
    for(const z of [.968,1.307])o.bar([.373*s,.034,z],[.373*s,.107,z],.011,brass,474,8)
    o.box(-.239*s,.048,2.036,.327,.072,.089,metal,465,.007)
    o.bar([-.137*s,.059,2.12],[.26*s,.091,2.203],.009,metal,43,7)
    o.turn(.366*s,0,0,[[.031,0],[.046,.012],[.042,.057],[.036,.065]],black,465,9)
  }
  const g=fitting(api,X(3.917),5.201)
  g.box(0,.034,.741,1.425,.096,1.673,body,463,.011)
  g.frame(0,.086,.741,1.424,1.672,[[0,0],[.017,.014],[.044,.021],[.062,.018]],brass,474)
  g.panel(0,.094,.801,1.303,1.552,jade,466)
  g.text('TODAY',0,.104,2.188,.139,ivory,1.151,{font:'serif',tracking:.133})
  g.text(feature,0,.104,2.052,.083,gold,1.174,{font:'bold',tracking:.112})
  for(const [j,label] of ['16.30','18.45','21.15',c.showClock].entries()){
    const z=1.881-.211*j
    g.panel(0,.104,z-.092,1.174,.184,j===3?ivory:black)
    g.text(label,-.318,.107,z,.112,j===3?wine:white,.514)
    g.text(j===3?'STALLS':'HOUSE FULL',.229,.107,z,j===3?.083:.064,j===3?wine:ivory,.544)
  }
  g.text(c.name,0,.104,.948,.081,gold,1.12,{tracking:.327})
  api.face(g.at(-.655,.114,.799),[1.31,0,0],[0,0,1.562],[0,-1,0],71,4,white)
  for(const s of pair){
    const wall=fitting(api,x+s*c.foyer,2.896,-s,0)
    for(const [u,label] of [[-.958,c.name],[.932,'MATINEE']]){
      wall.box(u,.051,.77,1.237,.103,1.8,brown,463,.011)
      wall.frame(u,.104,.776,1.231,1.794,[[0,0],[.021,.02],[.036,.025],[.048,.011]],brass,474)
      wall.panel(u,.116,.831,1.116,1.679,cream,478)
      wall.panel(u,.119,1.125,1.019,1.252,label==='MATINEE'?jade:body)
      wall.disc(u,.121,1.893,.386,ivory,478,38)
      wall.disc(u-.036,.123,1.916,.311,label==='MATINEE'?body:jade,478,38)
      for(let j=0;j<12;j++){
        const d=(j+.5)/12
        wall.panel(u-.418+.828*d,.127,1.233,.041,.201+.527*d,brass,474)
      }
      wall.text(label,u,.129,1.012,.108,black,1.003,{font:'serif'})
      wall.text('O C T O B E R   1 9 9 6',u,.129,.892,.031,black,.934)
    }
  }
  // Queue rails deliberately only on the unused side of the lobby.
  if(room.profile.density>.219){
    const count=3+Math.floor(1.912*room.profile.density)
    const poles=[]
    for(let i=0;i<count;i++){
      const y=1.041+i*2.67/(count-1),u=X(3.749),g=fitting(api,u,y)
      poles.push([u,y,.931])
      g.shade(0,0,.0013,.528,.532)
      g.turn(0,0,0,[[.123,0],[.149,.012],[.146,.025],[.063,.041],[.029,.073],
        [.018,.086],[.018,.906],[.032,.916],[.023,.936],[.043,.958],[.043,.991],[.004,1.014]],brass,474,13)
    }
    for(let j=1;j<count;j++){
      const p=poles[j-1],q=poles[j]
      let last=p
      for(let k=1;k<=12;k++){
        const t=k/12,r=[p[0],mix(p[1],q[1],t),.931-.21*4*t*(1-t)]
        api.tube(last,r,.019,461,[.223,.029,.016],7);last=r
      }
    }
  }
}

function fixtures(api,c,tone){
  for(const {role,x,y,z,e,rgb,a,b} of c.fixtures){
    const f=fitting(api,x,y,0,-1,z)
    if(role==='globe'){
      f.bar([0,0,.206],[0,0,.539],.011,brass,474,9)
      f.turn(0,0,.181,[[.061,0],[.069,.016],[.037,.044],[.033,.084]],brass,474,13)
      const curve=[]
      for(let j=0;j<=16;j++)curve.push([.2*sin(PI*j/16),-.201*cos(PI*j/16),1.-.284*(j/16)**2])
      f.turn(0,0,0,curve,tint(rgb,2.47),21,24)
      f.turn(0,0,.532,[[.034,0],[.119,.009],[.143,.016]],brass,474,18)
    }else if(role==='wall'){
      const u=fitting(api,x,y,-c.sign,0,z)
      u.box(0,-.068,-.171,.338,.123,.343,black,465,.032)
      u.box(0,-.002,-.133,.282,.076,.266,tint(rgb,1.316),21,.024)
      for(const s of [-1,0,1]){
        u.bar([-.14,.043,.088*s],[.141,.043,.088*s],.007,metal,465)
        u.bar([.089*s,.041,-.137],[.089*s,.041,.137],.007,metal,465)
      }
    }else if(role==='strip'||role==='work'){
      const width=a*2.4
      f.box(0,0,.021,width,.234,.073,white,465,.011)
      for(const s of pair)f.box(.494*width*s,0,-.046,.026,.228,.122,white,465)
      for(const s of pair)f.bar([-.481*width,s*.051,0],[.481*width,s*.051,0],.021,tint(rgb,2.27),21,8)
      if(role==='work')for(const s of pair)f.bar([.31*width*s,0,.081],[.31*width*s,0,.291],.005,metal,43,6)
    }else if(role==='spot'){
      f.box(0,0,.187,.241,.179,.147,black,465,.019)
      f.bar([0,0,.118],[0,0,.208],.019,metal,43,7)
      f.turn(0,0,0,[[.071,.0],[.071,.098],[.041,.146],[.016,.161]],tone.rail,463,13)
      f.turn(0,0,0,[[.001,-.003],[.066,0],[.066,.007]],tint(rgb,1.917),21,13)
    }
  }
}

function operatingBox(room,api,tone){
  const c=room.custom,x=c.stairX,s=c.sign
  const f=fitting(api,c.port,c.rearY,-s,0,c.upper)
  for(const [u,w] of [[0,.588],[1.241,1.314]]){
    const d=-u*s
    f.frame(d,0,.823,w+.111,1.263,[[0,0],[.016,.031],[.043,.061],[.066,.023]],tone.lining,463)
    for(const k of pair){
      f.box(d+k*(w*.5-.013),-.06,.868,.031,.167,1.169,black,465)
    }
    f.box(d,.026,.839,w+.168,.279,.055,tone.lining,463)
    f.box(d,.148,.864,w+.175,.029,.029,brass,474)
    f.box(d,.079,2.038,w+.14,.237,.051,tone.lining,463)
    api.face(f.at(d-w*.5,-.091,.867),f.vec([w,0,0]),[0,0,1.172],f.vec(toward),71,4,white)
  }
  const face=fitting(api,x,32.989,0,1,c.upper)
  face.box(-2.024*s,-.031,.066,1.631,.068,2.841,tint(tone.cream,.661),468)
  face.box(-1.981*s,.05,2.611,.407,.013,.407,jade,465)
  face.text(String(c.house),-1.981*s,.061,2.81,.223,ivory,.327)
  boothProjector(api,c)
  // Arcaded way out of the auditorium. Corresponding labels on each
  // level avoid a newly rolled number after the climb.
  const wall=fitting(api,x+1.108*s,26.935,-s,0,-c.drop)
  wall.box(0,.027,1.26,.646,.042,.387,jade,465)
  wall.text('OPERATING',0,.049,1.526,.062,white,.588)
  wall.text('BOX   '+c.house,0,.049,1.377,.075,white,.58)
  const exit=fitting(api,c.exit,c.depth-.171)
  for(const k of pair)exit.box(k*1.138,.061,.001,.108,.166,2.252,beige,465)
  exit.box(0,.061,2.169,2.381,.172,.118,beige,465)
  exit.box(0,.066,2.43,.791,.141,.231,jade,465)
  exit.text('EXIT   ↑',0,.139,2.554,.121,[1.427,1.732,1.316],.651,{emissive:true})
}

export function buildCinema(room,api){
  const c=room.custom,tone=cinemaColours(c,room.profile)
  passages(room,api,tone)
  lobby(room,api,tone)
  fixtures(api,c,tone)
  cinemas(room,api,tone)
  operatingBox(room,api,tone)
  serviceTrim(room,api,tone)
  operatorsDesk(room,api,tone)
}


// Enamel wall clock. The hour and minute indicate the show time printed
// on the stub. An independent quartz step runs on the seconds hand.
function clock(api,c,o,u,d,z){
  const rad=.179
  for(const [delta,R,col,m] of [[-.016,.194,black,465],[-.009,.193,metal,43],
    [.006,.19,black,465],[.011,rad,white,478]]){
    o.disc(u,d+delta,z,R,col,m,36)
  }
  for(let i=0;i<60;i++){
    const t=i*PI/30,a=sin(t),b=cos(t),r=i%5?.15:.143
    const width=i%5?.0017:.0051
    o.plane([u+a*r-b*width,d+.013,z+b*r+a*width],[b*width*2,0,-a*width*2],
      [a*(.164-r),0,b*(.164-r)],toward,black)
    if(i%5===0)o.text(String(i===0?12:i/5),u+.116*a,d+.014,z+.116*b,.027,black,.046)
  }
  for(const [angle,r,w] of [[11.833*PI/6,.093,.0067],[5*PI/3,.137,.0047]]){
    const a=sin(angle),b=cos(angle)
    o.plane([u-b*w,d+.017,z+a*w],[b*w*2,0,-a*w*2],[a*r,0,b*r],toward,black)
  }
  let k
  for(const h of [-.041,.149])for(const x of [-.0018,.0018]){
    k=o.put([u+x,d+.022,z+h],toward,wine,475,-x*c.sign,h+4)
  }
  api.quad(k-3,k-2,k-1,k)
  o.disc(u,d+.024,z,.011,black,465,9)
  api.face(o.at(u-rad,d+.026,z-rad),o.vec([rad*2,0,0]),[0,0,rad*2],o.vec(toward),71,1,white)
}
function cans(o,u,d,z,r,n){
  let h=z
  for(let i=0;i<n;i++){
    const p=u+.011*sin(i*3.13),q=d+.011*cos(2*i)
    const col=[metal,beige,jade][i%3]
    filmTin(o,p,q,h,r,.058,col,i===n-1?'35 mm   /   '+n:'')
    h+=.058
  }
}
const paperStock=[.781,.756,.692]
function operatorsDesk(room,api,tone){
  const c=room.custom,s=c.sign
  const p=room.profile
  const o=fitting(api,c.port,36.071,-s,0,c.upper)
  const wood=tone.rail
  // A shallow work surface lives in the recess to the side of the
  // observation port. The lamp, labels and schedule are wired to the house.
  for(const k of pair){
    o.box(.559*k,.249,.006,.049,.427,.812,beige,465)
    o.box(.553*k,.441,.016,.063,.071,.833,metal,43)
    o.contact(.56*k,.239,0,.079,.419,.068)
  }
  o.box(0,.224,.128,1.091,.411,.044,beige,465)
  o.box(0,.274,.801,1.219,.519,.063,wood,463,.008)
  o.box(0,.537,.833,1.218,.014,.019,brass,474)
  o.box(0,.048,.854,1.21,.062,.141,wood,463)
  o.box(0,.042,1.14,1.18,.06,.724,tint(beige,.65),468)
  o.frame(0,.078,1.143,1.191,.729,[[0,0],[.008,.014],[.027,.023],[.043,.005]],metal,465)
  const sheet=-s*.293
  o.panel(sheet,.085,1.238,.372,.517,paperStock,478)
  o.text('SCREEN   '+c.house,sheet,.087,1.686,.051,black,.331)
  o.text('17 OCT 1996',sheet,.087,1.632,.027,black,.349)
  o.text(feature,sheet,.087,1.283,.028,wine,.316,{font:'bold'})
  for(const [i,t] of ['16.30','18.45','21.15',c.showClock].entries()){
    const z=1.558-.067*i
    o.text(t,sheet-.089,.087,z,.024,i===3?wine:black,.126)
    o.text(i===3?'REEL 1':'RETURN',sheet+.078,.087,z,.022,black,.131)
    o.panel(sheet,.087,z-.039,.334,.003,i===3?wine:metal)
  }
  const stub=s*.276
  o.panel(stub,.087,1.324,.341,.324,black)
  o.text('HELD',stub,.089,1.586,.039,ivory,.311,{tracking:.17})
  ticket(api,c,{x:c.port-.111*s,y:35.795,z:c.upper+1.462},-s,0)
  for(const u of [stub,sheet]){
    o.disc(u,.098,1.742,.011,redPin,465,7)
    o.disc(u,.099,1.746,.0047,metal,43,6)
  }
  clock(api,c,o,.239*s,.067,2.186)
  cans(o,.33*s,.269,.864,.177,1+Math.floor(p.clutter*3))
  if(p.density>.226)cans(o,.31*s,.228,.172,.158,2+Math.floor(p.clutter*4))
  for(let i=0;i<2+Math.floor(6*p.clutter);i++){
    const h=.865+i*.0022,u=(-.119+.009*cos(i))*s
    o.shelf(u,.291-.003*i,h,.222,.296,paperStock,478)
    for(let j=0;j<6;j++){
      o.shelf(u,.232+j*.022,h+.0009,.151-.011*((j+i)%3),.0025,beige)
    }
  }
  o.box(-.066*s,.348,.884,.164,.009,.009,wine,465,.003)
  // Small work lamp, sheet-metal shade and coiled hinge.
  const a=-.437*s
  o.turn(a,.274,.864,[[.073,0],[.088,.009],[.092,.017],[.081,.031],[.017,.041]],jade,465,13)
  o.bar([a,.274,.89],[a,.143,1.186],.012,metal,43,7)
  o.bar([a,.143,1.186],[a,.34,1.383],.012,metal,43,7)
  o.turn(a,.34,1.282,[[.113,0],[.111,.016],[.053,.091],[.029,.11],[.012,.12]],jade,465,14)
  o.turn(a,.34,1.278,[[.001,-.017],[.044,-.008],[.102,.003]],gold,21,14)
}
const redPin=[.396,.029,.015]

function serviceTrim(room,api,tone){
  const c=room.custom,x=c.stairX,W=1.118
  const f=fitting(api,0,0)
  const enamel=c.design===3?[.344,.271,.249]:[.186,.257,.206]
  const stone=[.156,.148,.136]
  const walls=[]
  for(const [k,start,end] of [[c.up,c.front+.181,32.816],[c.down,36.968,40.838]]){
    const v=k.z+k.n*k.rise
    walls.push([start,k.y,k.z,k.z],[k.y,k.end,k.z,v],[k.end,end,v,v])
    for(const s of pair){
      for(const h of [0,1]){
        const t=h?1.047:-.046
        const y=k.y+t*(k.end-k.y),z=k.z+.925+t*k.n*k.rise
        const a=[x+1.004*s,y,z],b=[x+1.102*s,y,z]
        api.tube(a,b,.025,463,tint(tone.rail,.672),11)
        api.tube(b,[x+1.118*s,y,z],.043,43,metal,11)
      }
    }
  }
  for(const s of pair){
    for(const [a,b,z,h] of walls){
      for(const [rise,height,depth,col,m] of [[0,1.143,.007,enamel,465],
        [0,.148,.019,stone,467],[1.121,.041,.013,stone,465],[1.131,.009,.015,beige,465]]){
        f.plane([x+s*(W-depth),-a,z+rise],[0,a-b,h-z],[0,0,height],[-s,0,0],col,m,1,.369)
      }
    }
  }
  // The return of the dado is scribed around the two openings. Keep
  // its terrazzo foot separate from the satin enamel and upper beading.
  const length=c.depth-.17-41.01
  for(const s of pair){
    const edge=s<0?c.left:c.right
    const flank=fitting(api,edge,41.01+.5*length,-s,0)
    const rear=fitting(api,0,c.depth-.17,0,-1)
    const front=fitting(api,0,41.01,0,1)
    for(const [z,h,d,col,m] of [[.001,1.142,.007,enamel,465],[.001,.147,.019,stone,467],
      [1.121,.041,.013,stone,465],[1.131,.009,.015,beige,465]]){
      flank.panel(0,d,z,length,h,col,m)
      const G=c.exit+s*1.138,J=c.stairX+s*1.119
      rear.panel(.5*(edge+G),d,z,Math.abs(edge-G),h,col,m)
      front.panel(-.5*(edge+J),d,z,Math.abs(edge-J),h,col,m)
    }
  }
  const cable=[.418,.388,.297]
  for(const j of c.fixtures){
    if(j.role!=='wall')continue
    const a=[x+1.094*c.sign,j.y,j.z+.139],z=j.y<30.7?2.846-c.drop+(j.y-27.43)*c.up.rise/c.up.run:c.upper+2.782
    if(z<j.z+.213)continue
    const b=[a[0],a[1],z]
    api.tube(a,b,.011,465,tint(cable,.531),7)
    const wall=fitting(api,b[0],b[1],-c.sign,0,z)
    wall.box(0,0,-.038,.082,.041,.078,metal,465,.007)
    for(const k of pair)wall.disc(k*.024,.022,.001,.005,black,43,7)
  }
  const front=fitting(api,0,c.depth-.169)
  const store=Math.abs(c.exit-x)
  const t=room.profile
  // Paired louvred doors and a stack of labelled film cans on a trolley.
  if(store>1.82&&t.density>.138){
    const u=c.exit+c.sign*(1.138+(store+.08)*.5)
    front.box(u,.239,.083,1.381,.471,1.662,enamel,465,.007)
    front.box(u,.24,.003,1.296,.446,.09,stone,465)
    front.contact(u,.237,.001,1.41,.481,.106,.939)
    for(const s of pair){
      const U=u+.344*s
      front.box(U,.483,.114,.663,.041,1.611,tint(enamel,1.176),465,.008)
      for(let j=0;j<7;j++){
        front.panel(U,.507,1.44+.023*j,.413,.013,black)
        front.box(U,.513,1.444+.023*j,.426,.022,.012,enamel,465)
      }
      front.panel(U,.506,1.147,.271,.122,metal,43)
      front.panel(U,.507,1.159,.251,.096,ivory,478)
      front.text(s<0?'SPLICING':'LEADERS',U,.51,1.208,.028,black,.231)
      front.box(u+s*.061,.513,.826,.072,.037,.216,metal,43,.003)
      front.disc(u+s*.061,.534,.994,.014,black,465,9)
      front.bar([u+s*.061,.564,.846],[u+s*.061,.564,.971],.009,black,465,7)
      for(const z of [.846,.971])front.bar([u+s*.061,.533,z],[u+s*.061,.569,z],.009,metal,43,6)
    }
    cans(front,u-.281,.241,1.745,.165,2+Math.floor(t.clutter*4))
    if(t.clutter>.42)cans(front,u+.249,.247,1.745,.172,3)
  }
}

