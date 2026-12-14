import {riverdaleMark} from './stacks-mark.js'
const {abs,min,max,cos,PI,round}=Math
const pair=[-1,1]
const blue=[.046,.147,.147],navy=[.039,.062,.083],slate=[.197,.253,.239],moss=[.179,.197,.137]
const red=[.387,.04,.019],brick=[.219,.082,.051],clay=[.438,.183,.053]
const brown=[.216,.153,.107],iron=[.137,.151,.148],pewter=[.398,.437,.456],zinc=[.538,.557,.551]
const black=[.018,.021,.022],smoke=[.041,.057,.063],ivory=[.762,.753,.661],bone=[.539,.52,.442]
const bronze=[.331,.186,.061],steel=[.331,.341,.323],glaze=[.098,.131,.126]
const paper=[.831,.789,.695]

function handle(f,x,y,z,width=.143,r=.007,metal=pewter){
  const half=width*.5,throat=3.1*r
  f.rod([x-half,y-throat,z],[x+half,y-throat,z],r,metal,43,7)
  for(const s of pair){
    const u=x+(half-r*.42)*s
    f.rod([u,y+.003,z],[u,y-throat-r*.68,z],r,metal,43,7)
  }
}

function callPlate(f,brass=false){
  const {block,disc,screw}=f
  const metal=brass?bronze:pewter,dye=brass?black:ivory
  block(0,-.013,0,.112,.031,.171,black,44)
  block(0,-.032,0,.105,.019,.164,metal,brass?31:43,.003)
  disc(0,-.043,.031,.027,black,44,13)
  disc(0,-.046,.031,.019,dye,brass?31:20,11)
  for(const s of pair)screw(s*.037,-.044,-.066,.0035)
  f.card(0,-.044,-.032,.073,.018,ivory)
  f.label('PRESS',0,-.045,-.032,.011,black,.058,{tracking:.132})
}

// The same A174 service door can be reached from both ends of a
// stair without traversing it. Only the public floor plate changes.
function serviceDoor(f,which,level,brass=false){
  const {block,card,label,disc,rod,palette:P}=f
  const w=.938,h=2.073
  const leaf=brass?moss:f.c.mode%2?blue:slate
  const jamb=brass?navy:smoke
  const trim=brass?bronze:zinc
  f.spot(0,-.064,.002,1.429,.374)
  block(0,-.028,h*.5,w+.171,.084,h,black,44)
  block(0,-.067,h*.5,w,.054,h-.044,leaf,772)
  f.panel(0,-.098,h*.5,w-.047,h-.086,leaf,772,.271,
    (q,u,v)=>.827+.166*min(1,min(min(u,1-u),v)*17))
  for(const s of pair){
    const u=s*(w*.5+.054)
    block(u,-.064,h*.5,.087,.134,h,jamb,772)
    block(u-.031*s,-.133,h*.5,.018,.021,h,trim,43)
    block(u+.056*s,-.033,h*.5,.019,.074,h,trim,43)
    block(u,-.138,.139,.084,.013,.278,trim,43)
  }
  block(0,-.066,h+.052,w+.198,.142,.118,jamb,772)
  block(0,-.141,h+.013,w+.177,.012,.018,trim,43)
  block(0,-.084,.008,w-.017,.206,.016,trim,43)
  card(0,-.102,.171,w-.051,.266,trim,43)
  block(0,-.103,.303,w-.059,.011,.014,steel,43)
  for(const z of [.284,1.061,1.857]){
    const x=-w*.5
    block(x,-.103,z,.034,.027,.114,trim,43)
    rod([x,-.124,z-.059],[x,-.124,z+.059],.011,steel,43,7)
  }
  // The door closer body, two arms and the strike escutcheon are all
  // separate. The lever projects clear of its own backing plate.
  block(-.268,-.149,h-.108,.226,.103,.071,iron,772)
  block(-.268,-.198,h-.108,.211,.024,.051,trim,43)
  rod([-.284,-.159,h-.101],[-.293,-.304,h-.031],.012,iron,771,7)
  rod([-.293,-.304,h-.031],[-.071,-.142,h+.026],.011,iron,771,7)
  block(-.072,-.146,h+.026,.091,.031,.038,steel,43)
  block(.381,-.109,.986,.062,.028,.219,trim,43)
  disc(.381,-.13,1.034,.024,iron,43,9)
  rod([.381,-.132,1.034],[.381,-.19,1.034],.014,trim,43,8)
  rod([.383,-.19,1.034],[.273,-.19,1.034],.013,trim,43,8)
  disc(.381,-.129,.934,.017,black,44,10)
  disc(.381,-.131,.934,.012,P.brass,31,9)
  // Recessed wired-glass inspection pane with a blackout screen.
  const X=-.192,Y=1.469
  block(X,-.102,Y,.271,.027,.709,black,44)
  card(X,-.118,Y,.237,.669,glaze,775)
  f.glaze(X,-.127,Y,.238,.681)
  for(const s of pair){
    block(X+s*.125,-.124,Y,.025,.023,.713,trim,43)
    block(X,-.124,Y+s*.345,.246,.024,.022,trim,43)
  }
  const u=.171
  block(u,-.112,1.568,.369,.027,.166,trim,43)
  card(u,-.128,1.568,.353,.152,brass?black:navy)
  label(which,u,-.13,1.591,.032,P.ivory,.326,{tracking:.11})
  label('STAFF ONLY',u,-.13,1.529,.022,P.ivory,.276,{tracking:.177})
  for(const s of pair)f.screw(u+s*.159,-.13,1.568,.0034)
  block(.183,-.112,1.811,.171,.029,.079,ivory,772)
  label('A 174',.183,-.129,1.811,.043,black,.141,{tracking:.111})
  if(brass){
    block(0,-.108,.494,.549,.021,.229,iron,771)
    card(0,-.121,.494,.523,.199,bone,775)
  }
  if(level){
    block(-.816,-.023,1.682,.337,.064,.412,navy,772)
    card(-.816,-.058,1.682,.314,.392,blue)
    label(level,-.816,-.06,1.73,.227,ivory,.227,{font:'regular'})
    label('FLOOR',-.816,-.06,1.548,.034,ivory,.258,{tracking:.138})
  }
  callPlate(f.rel(-.741,-.033,1.231),brass)
}

function deckMarker(f,name,level){
  const {block,card,label}=f
  block(0,-.013,0,.893,.047,.266,black,772)
  card(0,-.039,0,.867,.249,navy)
  card(-.301,-.041,0,.241,.234,blue)
  label(level,-.305,-.043,0,.172,ivory,.19,{font:'regular'})
  label(name,.114,-.043,.047,.055,ivory,.527,{tracking:.112})
  label('LIBRARY',.12,-.043,-.043,.027,ivory,.418,{tracking:.163})
  for(const s of pair)f.screw(.407*s,-.044,0,.0041)
}


// Map folios lie flat. A single partially open drawer supports the plan
// below its front edge, with enough travel to stay inside the runners.
function mapChest(f){
  const {block,card,rect,label,profile,palette:P}=f
  const w=1.583,d=.874
  f.spot(0,-d*.49,.002,w+.421,d+.462)
  block(0,-d*.48,.074,w-.128,d-.112,.148,smoke,44)
  block(0,-d*.479,.561,w-.086,d-.081,.83,brown,242)
  block(0,-d*.5,.974,w+.021,d+.014,.049,P.oak,242)
  for(const s of pair){
    const u=s*(w*.5-.037)
    block(u,-d*.498,.557,.069,d-.01,.834,P.oak,242)
    block(u,-d-.009,.562,.058,.013,.841,P.walnut,242)
    block(u,-d+.023,.124,.088,.072,.089,bronze,31)
  }
  block(0,-d*.5,.143,w,d,.039,P.oak,242)
  for(let i=0;i<8;i++){
    const z=.207+i*.099
    const open=(i===5&&profile.disorder>.47)?.217*profile.disorder:0
    const front=-d-.021-open,W=w-.16
    if(open){
      block(0,-d-open*.47,z-.033,W-.061,open+.021,.012,P.walnut,242)
      rect(.045,-d-open*.478,z-.021,W-.217,open-.024,P.ivory)
      rect(.037,-d-open*.478,z-.019,W-.346,open-.036,P.paper)
      for(const s of pair)block((W-.03)*.5*s,-d-open*.47,z,.026,open,.083,P.oak,242)
    }
    block(0,front+.029,z,W,.067,.093,P.oak,242)
    card(0,front-.006,z,.179,.047,bronze,31)
    card(0,front-.0068,z,.141,.032,paper)
    label(String(i+3)+'   /   RIVERDALE',0,front-.0076,z,.011,P.ink,.136,{tracking:.067})
    for(const s of pair){
      const U=.452*s
      handle(f,U,front-.006,z,.127,.006,bronze)
      for(const a of pair)card(U+a*.063,front-.005,z,.031,.042,bronze,31)
    }
  }
  const stand=f.rel(0,-.238,.999,0)
  stand.block(0,.011,.083,.392,.054,.166,bronze,31)
  stand.card(0,-.017,.086,.371,.145,ivory)
  stand.label('M A P S',0,-.019,.087,.058,navy,.277,{font:'serif'})
  if(profile.clutter<.193)return
  const angle=.077-.153*profile.disorder
  const plan=f.rel(.14,-.502,.999,angle)
  plan.block(0,0,.012,.792,.539,.024,moss,30)
  plan.rect(0,.014,.025,.767,.508,P.paper)
  plan.block(-.364,.02,.031,.007,.465,.011,brown,242)
  for(let i=0;i<4;i++)plan.rect(.004,-.194+i*.106,.0258,.683,.0014,steel)
  plan.rect(.301,.002,.0258,.003,.409,steel)
  for(let k=0;k<3;k++){
    const r=.034+.006*k
    const y=-.322+.109*k
    f.rod([-.658,y,1+r],[-.377,y,1+r],r,k?ivory:bone,20,11)
    f.rod([-.46,y,1+r],[-.45,y,1+r],r+.003,brown,30,9)
  }
}

function electricalRun(f,roof,brass=false){
  const {rod,block,label,disc}=f
  const m=brass?bronze:steel
  for(const s of pair){
    const u=s*.076
    rod([u,-.051,.042],[u,-.051,roof-.038],s<0?.028:.022,m,43,9)
    for(const t of [.294,1.869,roof-.231]){
      rod([u,-.051,t-.026],[u,-.051,t+.026],.032,iron,43,7)
      block(u,-.033,t,.073,.06,.037,pewter,43)
    }
  }
  block(.021,-.08,1.264,.406,.133,.576,iron,771)
  block(.021,-.148,1.264,.392,.027,.539,slate,772,.006)
  block(.011,-.169,1.372,.237,.019,.121,black,44)
  f.card(.011,-.181,1.373,.219,.098,ivory)
  label('PLANT    3',.01,-.182,1.382,.023,navy,.192,{tracking:.104})
  label('RESERVE STORE',.01,-.182,1.349,.014,navy,.182,{tracking:.063})
  for(const s of pair)disc(.011+.057*s,-.17,1.213,.024,s<0?red:ivory,772,10)
  f.card(.017,-.163,1.106,.227,.077,iron,775)
  block(.189,-.184,1.253,.023,.042,.127,zinc,43)
}

function fixtures(f,w){
  const {block,card,rod,palette:P}=f
  block(0,-.042,.089,w,.107,.177,iron,771)
  block(0,-.132,.107,w-.028,.098,.047,pewter,43)
  for(let i=0;i<5;i++){
    const u=w*(i-2)/5.5
    rod([u,-.126,.133],[u,-.211,.019],.011,zinc,43,8)
    rod([u,-.211,.019],[u,-.254,.096],.011,zinc,43,8)
    block(u,-.259,.107,.026,.046,.048,black,44)
  }
  card(0,-.099,.044,w*.371,.029,ivory)
  f.label('RETURN KEYS TO DESK',0,-.101,.043,.012,P.ink,w*.347)
}

// Records, repair slips and shift times held behind folded metal edges.
function board(f,type){
  const {block,card,label,profile}=f
  const W=1.186,H=.755
  block(0,-.031,0,W,.081,H,brown,242)
  f.panel(0,-.074,0,W-.043,H-.052,[.397,.297,.183],30,.117)
  for(const s of pair){
    block(0,-.079,(H-.032)*s*.5,W,.027,.034,zinc,43)
    block((W-.034)*s*.5,-.079,0,.033,.027,H-.063,zinc,43)
  }
  block(-.299,-.081,.264,.478,.022,.132,navy,772)
  riverdaleMark(f,-.461,-.093,.261,.113,paper)
  label('STAFF NOTICES',-.241,-.094,.265,.032,ivory,.329,{tracking:.087})
  const cards=[[-.424,.011,.183,.263],[-.203,-.03,.206,.287],[.018,.117,.164,.198],
    [.253,.164,.228,.203],[.428,-.139,.199,.292],[.125,-.193,.269,.191]]
  for(const [i,[x,z,w,h]] of cards.entries()){
    if(i>3&&profile.clutter<.31)continue
    const Y=-.076-i*.002
    card(x+.006,Y+.001,z-.006,w+.002,h+.002,iron)
    card(x,Y,z,w,h,i%2?paper:ivory,245)
    if(i%2===0){
      const edge=z+h*.388
      card(x,Y-.0008,edge,w*.953,.042,i===2?brick:blue)
      label(i===2?'URGENT':i===4?'CLOSURES':type,x,Y-.0016,edge,.015,ivory,w*.81,{tracking:.063})
    }
    f.disc(x,Y-.003,z+h*.477,.0062,i%2?red:steel,772,7)
  }
}


function serviceWing(f){
  const {c}=f
  const side=c.sign
  const at=(u,y,z,a=0)=>f.frame(c.centerX+side*u,y,z,side*a)
  const half=PI/2
  if(c.vault){
    const q=c.vault
    const base=q.z
    serviceDoor(at(.412,q.end-.089,base),'STRONG ROOM','B',true)
    electricalRun(at(1.427,q.end-.09,base),q.roof-base,true)
    if(f.profile.density>.178)mapChest(at(-3.369,q.finish+.109,base,PI))
    const y=c.readingEnd-.104
    const mark=at(-1.658,y,base+1.798)
    deckMarker(mark,'M A P S','B')
    const cabinet=at(q.offset+q.passage+.44,q.finish+1.864,base+2.532,half)
    cabinet.block(0,.026,0,1.173,.101,.368,steel,772)
    cabinet.card(0,-.029,0,1.129,.331,bone,775)
    const f0=c.stairs[0].flights[0],Y=f0.end
    deckMarker(at(-1.289,Y+.738,f0.z+f0.rise*f0.count+1.536,-half),'STORE','B')
  }
  if(c.annex){
    const q=c.annex,h=q.deck
    const y=q.end-.092
    serviceDoor(at(2.824,y,0),'LENDING','G')
    serviceDoor(at(2.824,y,h),'LENDING','1')
    board(at(q.right-.056,q.end-1.726,1.611,half),'RETURNS')
    board(at(-3.846,y,h+1.581),'ROTAS')
    deckMarker(at(q.hole+.049,q.end-4.314,2.351,-half),'LENDING','1')
    const u=q.u-1.8472
    if(f.profile.ornament>.21)fixtures(at(u,q.end+.119,h+1.412,PI),1.102)
    // The front window contains the only half-round oak sill bar.
    const S=at(q.right-.091,q.yard+.993,h+1.606,half)
    S.block(0,.046,0,1.156,.136,.303,bone,772)
    S.card(0,-.023,0,1.081,.251,steel,775)
  }
  if(c.link){
    const q=c.link,h=q.deck
    serviceDoor(at(1.408,q.rear-.091,0),'BOOK LIFT','G')
    serviceDoor(at(.929,q.rear-.091,h),'BOOK LIFT','G')
    board(at(3.128,q.rear-.109,1.561),'CATALOGUE')
    const u=-q.left+.073,y=q.Y0+3.411
    const grille=at(u,y,h+2.625,-half)
    grille.block(0,.03,0,1.32,.111,.392,steel,771)
    grille.card(0,-.028,0,1.256,.336,bone,775)
    deckMarker(at(q.right-.051,q.stepFace+.014,h+1.473,half),'BRIDGE','1')
    const L=at(q.right-.079,q.start+1.733,1.626,half)
    board(L,'SUPPLIES')
    deckMarker(at(-q.left+.03,q.rearLine-3.034,h+1.471,-half),'RECORDS',f.profile.weirdness>.203?'G':'1')
  }
}

// A heavy wayfinding plate is bolted to a landing wall. The two
// risers below it were fitted later and keep their own wall finish.
export function stacksService(g){
  serviceWing(g)
  const c=g.c
  const stair=c.stairs[c.stairs.length-1],run=stair.flights[0]
  const station=(run.end+stair.flights[1].start)*.5
  const Z=stair.flights[1].z+1.711
  const k=c.sign
  const face=g.frame(stair.x+k*(stair.w-.055),station,Z,k*PI*.5)
  const direction=run.rise>0?'UP':'DOWN'
  const other=g.frame(stair.x-k*(stair.w-.055),station,Z,-k*PI*.5)
  deckMarker(face,'WAY OUT',run.rise>0?'G':'1')
  other.block(0,.029,0,.812,.087,.164,bone,772)
  other.card(0,-.016,0,.783,.144,blue)
  other.label(direction+'  TO  EXIT',0,-.018,0,.067,ivory,.667,{tracking:.126})
}


// A cord feeds the green glass lamp through a brass grommet and down
// the inside of a table leg. Only the terminal table has a staff chair.
function supply(f,ledger){
  const {pipe,block,lathe,palette:P}=f
  const side=ledger?-1:f.c.sign
  const X=ledger?-.758:.712*side,Y=ledger?.345:.322
  if(!ledger){
    // The braided lead leaves the base through a short strain relief
    // and curves into the grommet. The free length lies on the oak.
    const wire=[[0,.074,.766],[.018*side,.121,.757],[.11*side,.206,.75383],
      [.307*side,.296,.75348],[.481*side,.332,.75348],[.632*side,.303,.75348],[X,Y,.75573]]
    const curve=[wire[0]]
    for(let i=0;i<wire.length-1;i++){
      const A=wire[max(0,i-1)],B=wire[i],C=wire[i+1],D=wire[min(wire.length-1,i+2)]
      for(let j=1;j<=4;j++){
        const w=j*.25,E=curve[curve.length-1]
        const F=B.map((v,k)=>{
          const a=.5*(C[k]-A[k]),b=.5*(D[k]-v)
          return v+w*(a+w*(3*(C[k]-v)-2*a-b+w*(2*(v-C[k])+a+b)))
        })
        F[2]=max(.75348,F[2])
        const dx=F[0]-E[0],dy=F[1]-E[1]
        const shadow=f.rel(.5*(F[0]+E[0]),.5*(F[1]+E[1]),0,-Math.atan2(dy,dx))
        shadow.spot(0,0,.75047,Math.hypot(dx,dy)*1.76,.0136)
        curve.push(F)
      }
    }
    pipe(curve,.0033,P.rubber,44,7)
    lathe(X,Y,.749,[[.019,.001],[.016,.005],[.009,.006]],P.nickel,43,11)
  }
  pipe([[X,Y,.687],[.725*side,.281,.52],[.752*side,.277,.461],[.751*side,.281,.321],
    [.739*side,.261,.146],[.718*side,.254,.096],[.669*side,.251,.061],[.612*side,.249,.043]],
    .0042,P.rubber,44,6)
  block(.756*side,.281,.417,.027,.063,.017,steel,43)
  const plate=f.rel(.576*side,.25,0)
  plate.spot(0,0,.002,.249,.231)
  plate.block(0,0,.004,.161,.152,.009,steel,43)
  plate.block(0,0,.009,.118,.114,.006,black,44)
  plate.block(0,0,.019,.063,.068,.029,ivory,772,.003)
  plate.rod([0,0,.023],[side*.039,0,.044],.008,bone,772,7)
}

function pullChain(f){
  const {palette:P}=f
  // The die-cast switch projects under the opal lining. It sits on
  // the far shoulder of the shade, clear of the brass supporting arm.
  const s=f.c.sign,X=-.105*s,Y=-.057,Z=1.054
  const length=.161,tau=2*PI,n=7
  f.lathe(X,Y,Z-.013,[[.007,.001],[.011,.006],[.011,.014]],P.brass,31,9)
  const colour=f.lit([X,Y,.944],[0,-1,.3],P.brass)
  // Two fine lathed rings break the long turned stem.
  f.lathe(0,0,.901,[[.011,0],[.014,.002],[.014,.004],[.011,.005],
    [.011,.009],[.014,.01],[.014,.012],[.011,.014]],P.brass,31,16)
  for(const d of [-1,1]){
    f.rod([d*.194,0,1.078],[d*.199,0,1.078],.0174,P.brass,31,13)
    f.rod([d*.199,0,1.078],[d*.2,0,1.078],.0103,P.bronze,31,11)
  }
  const profile=[[0,.0013]]
  for(let i=0;i<14;i++){
    const d=.011+i*.0094
    profile.push([d-.0033,.00155],[d,.00367],[d+.0033,.00155])
  }
  profile.push([length-.019,.003],[length-.017,.006],[length-.009,.007],
    [length-.004,.011],[length-.002,.011],[length,0])
  for(let i=0;i<profile.length;i++){
    const [u,r]=profile[i],a=profile[max(0,i-1)],b=profile[min(profile.length-1,i+1)]
    const v=b[1]-a[1],t=b[0]-a[0],scale=1/Math.hypot(v,t)
    for(let j=0;j<=n;j++){
      const c=Math.cos(tau*j/n),d=Math.sin(tau*j/n)
      const normal=[c*t*scale,d*t*scale,v*scale]
      const k=f.vertex([X+c*r,Y+d*r,Z-u],normal,783,u,s,P.brass,1,colour)
      if(i&&j)f.api.quad(k-n-2,k-n-1,k-1,k)
    }
  }
}

export function stacksDesk(f,kind){
  if(kind==='lamp'){
    pullChain(f)
    if(f.profile.clutter>.067){
      f.spot(-.493,.112,.75047,.281,.34)
      f.spot(.556,-.117,.75047,.196,.269)
    }
  }
  if(kind!=='quiet')supply(f,kind==='ledger')
}

