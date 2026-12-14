import {lockerTag} from './civic-service.js'

// A retained use occupies the bay facing the active station. It keeps
// the later suspended fascia and office ceiling but removes the 1980s
// sill, including its proxy in the diffuse light calculation.
const {sin,cos,hypot,round,min,max,PI}=Math
const both=[-1,1]
const old=[.787,.729,.598],paper=[.824,.801,.693],stone=[.631,.598,.552]
const ash=[.41,.386,.329],nickel=[.536,.548,.566],zinc=[.719,.733,.709]
const brass=[.524,.314,.121],patina=[.262,.172,.074],deep=[.091,.083,.061]
const black=[.023,.022,.018],maroon=[.264,.038,.023],dark=[.054,.05,.042]
const blue=[.116,.197,.241],navy=[.033,.096,.117],brown=[.332,.138,.04]
const oak=[.259,.101,.034],teak=[.158,.061,.024],rose=[.501,.311,.176]
const green=[.022,.19,.079],iron=[.018,.113,.053],moss=[.147,.242,.161]
const wood=29
const up=[0,0,1]
const oldType={font:'serif',tracking:.131}

function panels(g,X,y,z,W,H,n,dye=oak){
  const pitch=W/n
  g.block(X,y+.041,z,W,.084,H,teak,wood)
  for(let i=0;i<n;i++){
    const x=X+pitch*(i+.5-.5*n),w=pitch-.051
    g.card(x,y-.003,z,w,H-.061,black)
    g.block(x,y-.004,z,w-.016,.011,H-.083,dye,wood)
    g.block(x,y-.012,z,w-.074,.013,H-.132,dye,wood)
    g.block(x,y-.02,z-H*.5+.064,w-.033,.033,.024,brown,wood)
  }
  g.block(X,y-.022,z+.5*H,W+.027,.086,.05,dye,wood)
  g.block(X,y-.015,z-.5*H,W+.024,.092,.056,teak,wood)
}

// Posts assembled from stepped castings. The base, bearing collar and
// finial are separate pieces. Three arms turn on a vertical spindle.
// A section through a turned fitting, in height and radius. Running
// normals follow the profile between collars and preserve the sharp
// changes at the inset of each separate casting.
function spun(g,x,y,profile,dye,m=152,n=12){
  for(let i=0;i<profile.length;i++){
    const [z,r]=profile[i]
    const [a,b]=profile[max(i-1,0)],[q,f]=profile[min(i+1,profile.length-1)]
    const along=q-a,dr=f-b,L=hypot(along,dr)||1
    for(let j=0;j<=n;j++){
      const c=cos(2*PI*j/n),s=sin(2*PI*j/n)
      const normal=[c*along/L,s*along/L,-dr/L]
      const pos=[x+c*r,y+s*r,z]
      const idx=g.api.vert(g.p(...pos),g.d(...normal),m,j/n,i/(profile.length-1),g.lit(pos,normal,dye))
      if(i&&j)g.api.quad(idx-n-2,idx-n-1,idx-1,idx)
    }
  }
}

function pillar(g,x,y,h,main=false){
  const n=main?14:10
  g.block(x,y,.021,.153,.144,.042,iron,40)
  g.shadow(x,y,.366,.328)
  spun(g,x,y,[[.042,.067],[.067,.067],[.089,.061],[.105,.046],[.184,.04],[h-.111,.036],
    [h-.057,.051],[h-.031,.055]],iron,152,n)
  spun(g,x,y,[[h-.032,.058],[h-.026,.06],[h-.011,.059],[h-.009,.041],[h-.009,.017]],patina,31,n)
  spun(g,x,y,[[h-.011,.04],[h+.024,.022],[h+.034,.022],[h+.04,.031],[h+.057,.042],
    [h+.077,.044],[h+.094,.039],[h+.109,.027],[h+.117,.009],[h+.118,0]],green,152,n)
  spun(g,x,y,[[.081,.061],[.089,.068],[.123,.059],[.14,.043],[.146,.041]],green,152,n)
  if(main){
    for(const s of both)spun(g,x+.055*s,y-.041,[[.04,.011],[.05,.011],[.05,0]],nickel,43,6)
    spun(g,x,y,[[h-.123,.036],[h-.118,.045],[h-.106,.045],[h-.103,.037]],patina,31,n)
  }
}

// A single tube follows each return bend. Ring normals are continuous
// around the small radius, even with the two branches viewed end-on.
function barrierArm(g,z){
  const n=10,r=.0174,points=[]
  points.push([-.091,z,-1,0])
  for(let i=0;i<=8;i++){
    const t=i*PI/8
    points.push([-.581-.072*sin(t),z+.072-.072*cos(t),-cos(t),sin(t)])
  }
  points.push([-.091,z+.144,1,0])
  for(let i=0;i<points.length;i++){
    const [u,h,a,d]=points[i]
    for(let j=0;j<=n;j++){
      const t=2*PI*j/n
      const N=[-d*sin(t),cos(t),a*sin(t)]
      const p=[u+r*N[0],r*N[1],h+r*N[2]]
      const idx=g.api.vert(g.p(...p),g.d(...N),43,j/n,i/(points.length-1),g.lit(p,N,zinc))
      if(i&&j)g.api.quad(idx-n-2,idx-n-1,idx-1,idx)
    }
  }
}
function turnstile(g,c){

  const {rod,block,disc}=g
  // The arms terminate inside the left rail so the widest part of the
  // casting cannot pass through an upright or into the swing door.
  const x=.038
  g.shadow(0,0,.998,.956)
  block(x,0,.026,.356,.343,.052,iron,152,.016)
  spun(g,x,0,[[.052,.143],[.083,.143],[.107,.127],[.119,.092],[.133,.075],[.183,.066],
    [.842,.066],[.861,.076],[.874,.128],[.884,.147],[.893,.148]],iron,152,18)
  spun(g,x,0,[[.879,.143],[.902,.163],[.957,.164],[.968,.169]],green,152,20)
  spun(g,x,0,[[.958,.157],[.969,.175],[.987,.176],[.997,.169],[1.003,.155]],teak,wood,24)
  spun(g,x,0,[[.995,.156],[1.003,.157],[1.01,.151],[1.011,.141],[1.01,.135]],brass,31,24)
  spun(g,x,0,[[1.008,.141],[1.011,.13],[1.013,0]],teak,wood,24)
  // Wide open steel loops with small bearings around the driving shaft.
  for(const z of [.331,.475,.67,.814]){
    spun(g,x,0,[[z-.061,.072],[z-.041,.099],[z-.027,.101],[z+.033,.101],[z+.047,.098],[z+.061,.067]],green,152,16)
    spun(g,x,0,[[z+.034,.101],[z+.035,.103],[z+.051,.098],[z+.052,.09]],patina,31,16)
  }

  for(let k=0;k<3;k++){
    const a=PI*.5+.227+2*PI*k/3
    const f=g.sub(x,0,a)
    for(const z of [.331,.67]){
      barrierArm(f,z)
      for(const h of [z,z+.144])f.rod([-.166,0,h],[-.089,0,h],.027,iron,152,11)
    }
  }
  for(const s of both){
    const u=s*.753
    const q=g.sub(u,0,PI*.5)
    for(const y of [-.611,.581])pillar(g,u,y,1.012,y<0)
    q.block(0,0,.177,1.125,.046,.057,green,40)
    q.block(0,0,.929,1.155,.044,.061,green,40)
    q.block(0,0,.977,1.205,.071,.047,teak,wood,.013)
    for(let i=-4;i<=4;i++){
      q.rod([i*.115,0,.199],[i*.115,0,.909],.012,green,40,7)
      q.rod([i*.115,0,.819],[i*.115,0,.856],.02,iron,40,7)
    }
  }
  block(x,-.128,.921,.211,.07,.092,iron,40,.012)
  block(x,-.164,.921,.187,.007,.075,brass,31,.002)
  g.label('RIVERSIDE',x,-.169,.937,.016,deep,.154,oldType)
  g.label(String(c.year),x,-.169,.903,.021,black,.098,oldType)
  for(const s of both)disc(x+.081*s,-.17,.918,.0038,deep,43,7)
}

function baths(c,b,g,W,poster){
  const {rod,block,label,card,panel,sub}=g
  const gap=.563
  g.block(0,.085,1.18,2*W,.133,2.38,teak,wood)
  block(0,.011,1.082,1.101,.054,2.164,brown,wood)
  panels(g,0,-.021,.441,1.026,.689,2,oak)
  block(0,-.023,1.525,1.02,.04,1.328,teak,wood)
  for(const s of both){
    const v=.244*s
    card(v,-.046,1.531,.444,1.226,old,710)
    rod([v,-.049,1.015],[v,-.049,2.148],.007,patina,31,6)
    block(v,-.054,1.704,.452,.019,.019,teak,wood)
  }
  block(0,-.034,.083,1.014,.024,.129,brass,31)
  block(-.467,-.062,1.031,.061,.038,.18,brass,31,.008)
  rod([-.468,-.082,1.077],[-.468,-.146,1.077],.022,nickel,43,12)
  rod([-.49,-.14,1.077],[-.309,-.14,1.077],.016,brass,31,11)
  for(const side of both){
    const width=W-gap,x=(W+gap)*side*.5
    const shelf=sub(x,-.053)
    const n=max(1,round(width/.694))
    panels(g,x,-.036,.49,width,.813,n)
    block(x,-.071,.956,width+.021,.213,.069,oak,wood)
    block(x,-.135,.986,width+.032,.125,.021,brown,wood)
    for(let i=0;i<n;i++){
      const u=x+width*((i+.5)/n-.5)
      const pane=width/n-.064
      card(u,-.033,1.586,pane,1.123,old,710)
      block(u,-.041,1.946,pane,.017,.024,teak,wood)
      block(u,-.027,2.271,pane,.023,.174,brown,wood)
      block(u,-.044,2.271,pane-.064,.016,.129,oak,wood)
      if(i)block(u-.5*width/n,-.017,1.623,.073,.104,1.258,brown,wood)
      if(c.ornament>.3){
        const N=4
        for(let j=0;j<N;j++){
          const a=j*PI/N,f=(j+1)*PI/N
          const at=t=>[u+pane*.5*cos(t),-.054,2.058+.086*sin(t)]
          rod(at(a),at(f),.02,oak,wood,7)
        }
      }
    }
    block(x,-.044,2.151,width,.103,.071,brown,wood)
    for(const u of [gap,W-.042]){
      block(u*side,-.07,1.196,.129,.179,2.392,oak,wood)
      block(u*side,-.114,.106,.166,.169,.212,teak,wood)
      block(u*side,-.123,.958,.164,.139,.129,brown,wood)
      block(u*side,-.127,2.199,.178,.146,.168,brown,wood)
    }
    if(side<0&&b.primary)poster(shelf.sub(0,-.028),3,1.563,.871,false)
    if(side>0&&b.primary){
      // A brass peg board over the old payment slot. The new key has
      // already been returned here. Other hooks have been left bare.
      const rail=sub(1.047,-.176)
      rail.block(0,0,1.342,.77,.053,.531,iron,40,.011)
      rail.block(0,-.027,1.34,.71,.011,.473,old,152)
      rail.label('LOCKERS',0,-.034,1.51,.06,iron,.523,oldType)
      rail.block(0,-.036,1.45,.64,.009,.007,patina,31)
      for(let j=-2;j<=2;j++){
        const a=j*.147
        rail.disc(a,-.037,1.32,.02,brass,31,10)
        rail.rod([a,-.034,1.318],[a,-.099,1.337],.006,nickel,43,7)
        rail.label(String(c.number+j),a,-.035,1.393,.038,black,.097)
      }
      lockerTag(rail.sub(-.018,-.054,-.074),c,1.232)
    }
  }
  g.block(0,-.019,2.253,1.052,.083,.156,old,152)
  label('STAFF ONLY',0,-.064,2.253,.069,teak,.864,oldType)
  if(b.primary)turnstile(g.sub(0,-.91),c)
  else{
    // A replacement steel barrier across the shuttered side entrance.
    for(const side of both)pillar(g,side*.723,-.651,.967)
    for(const z of [.438,.886])rod([-.722,-.651,z],[.722,-.651,z],.021,zinc,43,12)
    block(0,-.651,.802,.63,.057,.214,maroon,40)
    label('CLOSED',0,-.681,.803,.096,old,.514)
  }
}


export function retainedBay(c,b,g,W,poster,receipt){
  switch(b.feature){
    case 'turnstile':return baths(c,b,g,W,poster)
    case 'stacks':return stacks(c,b,g,W,poster)
    case 'wicket':return wicket(c,b,g,W,receipt)
    case 'ledger':return ledger(c,b,g,W,poster)
  }
}

// The high wooden cash desk predates the wired screen opposite. The
// wicket and clamped brass bars were spared in the estate refurbishment.
function wicket(c,b,g,W,receipt){
  const {block,rod,disc,card,label}=g
  const gap=min(1.194,W*.531)
  const slot=b.primary?.424:.067
  panels(g,0,-.128,.492,2*W,.801,max(5,round(2*W/.47)))
  block(0,-.047,.062,2*W,.268,.124,teak,wood)
  block(0,-.02,.939,2*W,.478,.128,oak,wood)
  block(0,-.05,1.008,2*W,.713,.067,teak,wood)
  block(0,-.353,1.024,2*W,.12,.028,brown,wood)
  block(0,-.409,1.008,2*W,.021,.02,brass,31)
  block(0,-.039,1.042,2*W,.719,.007,patina,31)
  block(0,-.162,1.046,1.374,.456,.002,moss,152)
  for(const s of both){
    const u=(W+gap)*.5*s,w=W-gap
    block(u,0,1.703,w,.146,1.308,teak,wood)
    card(u,-.076,1.71,w-.14,1.159,stone,706)
    block(u,-.081,1.838,w,.079,.063,brown,wood)
    block(u,-.081,2.104,w,.064,.03,oak,wood)
    const n=max(1,round(w/.421))
    for(let i=1;i<n;i++)block(u+w*(i/n-.5),-.081,1.696,.044,.068,1.154,oak,wood)
    block(gap*s,-.052,1.693,.123,.163,1.291,brown,wood)
    block(gap*s,-.082,1.075,.184,.174,.059,teak,wood)
    block(gap*s,-.082,2.297,.194,.188,.107,oak,wood)
    const x=gap*s
    rod([x,-.151,1.102],[x,-.151,2.253],.048,teak,wood,12)
    for(const z of [1.137,1.283,2.113,2.19]){
      rod([x,-.151,z],[x,-.151,z+.046],.056,oak,wood,12)
      rod([x,-.151,z+.046],[x,-.151,z+.057],.058,brass,31,12)
    }
  }
  block(0,-.046,2.244,2*gap,.118,.217,oak,wood)
  block(0,-.062,2.316,2*gap,.159,.034,brown,wood)
  block(0,-.109,2.229,2*gap-.249,.019,.134,teak,wood)
  label(b.primary?'RECEIPTS':'CLOSED',0,-.123,2.228,.077,old,1.28,oldType)
  for(const z of [1.104,1.126,1.829,2.057,2.116]){
    if(z<1.6){
      for(const s of both){
        const x=(gap+slot)*.5*s
        block(x,-.071,z,gap-slot,.029,.021,brass,31)
      }
    }else block(0,-.071,z,2*gap,.029,.021,brass,31)
  }
  const pitch=.079,n=Math.floor((gap-.041)/pitch)
  for(let i=-n;i<=n;i++){
    const x=i*pitch
    const base=Math.abs(x)<=slot?1.463:1.052
    rod([x,-.072,base],[x,-.072,2.145],.011,brass,31,7)
    if(i%2===0&&c.ornament>.23){
      rod([x,-.073,1.923],[x,-.073,1.997],.023,brass,31,9)
      rod([x,-.073,1.938],[x,-.073,1.983],.029,patina,31,9)
    }
  }
  block(0,-.084,1.464,2*slot+.069,.041,.046,brass,31,b.primary?.006:0)
  if(b.primary)rod([-.45,-.099,1.457],[.45,-.099,1.457],.007,patina,31,9)
  for(const s of both){
    const x=s*slot
    rod([x,-.088,1.047],[x,-.088,1.484],.022,brass,31,11)
    spun(g,x,-.088,[[1.046,.044],[1.055,.046],[1.067,.037],[1.082,.031],[1.108,.031],[1.114,.024]],patina,31,12)
    if(b.primary){
      spun(g,x,-.088,[[1.412,.022],[1.433,.034],[1.474,.034],[1.484,.028],[1.486,.019]],brass,31,12)
      g.shadow(x,-.088,.167,.178,1.048)
    }
  }
  // An old transaction tray with a radius on the return lip.
  block(0,-.043,1.049,.596,.417,.004,deep,152)
  block(0,-.043,1.054,.583,.406,.009,brass,31)
  block(0,-.043,1.06,.542,.314,.004,teak,wood)
  for(const s of both)rod([.284*s,-.237,1.064],[.284*s,.159,1.064],.011,brass,31,9)
  block(0,-.238,1.063,.59,.017,.019,patina,31)
  // Withdrawn payments remain in the mahogany drawers behind the bars.
  block(0,2.163,1.134,2*W,.388,2.268,teak,wood)
  const count=round(2*W/.573),dx=2*W/count
  for(let i=0;i<count;i++){
    const u=dx*(i-(count-1)*.5)
    panels(g,u,1.963,.751,dx-.056,1.398,1,oak)
    for(let j=0;j<4;j++){
      const z=1.542+j*.19
      card(u,1.952,z,dx-.052,.169,brown,wood)
      block(u,1.921,z+.027,.124,.061,.027,brass,31)
      card(u,1.945,z-.042,.119,.052,old)
    }
  }
  block(0,1.978,2.271,2*W,.36,.076,oak,wood)
  if(!b.primary)return
  // The ticket already appears on the unstaffed second sill.
  receipt(g.sub(-.126,0,-.023),c.number,true)
  for(const s of both){
    g.screw(.269*s,-.247,1.062,.004)
    block(.584*s,-.279,1.048,.136,.011,.002,brass,31)
  }
  g.shadow(0,-.044,.844,.597,1.048)
  const f=g.sub(.643,-.261,.16)
  f.shadow(0,0,.423,.406,1.048)
  for(const s of both){
    f.rod([.06*s,-.049,1.218],[.06*s,-.049,1.353],.0023,patina,31,6)
    f.disc(.052*s,-.116,1.119,.0035,brass,31,8)
  }
  const can=(z,h,r,dye,m=31)=>f.rod([0,0,z],[0,0,z+h],r,dye,m,16)
  spun(f,0,0,[[1.046,.116],[1.061,.121],[1.078,.11],[1.18,.11],[1.19,.114],[1.212,.114],[1.214,.073]],patina,31,20)
  spun(f,0,0,[[1.05,.121],[1.056,.127],[1.069,.127],[1.077,.113]],brass,31,20)
  spun(f,0,0,[[1.184,.116],[1.192,.119],[1.207,.118],[1.215,.105],[1.215,.08]],brass,31,20)
  can(1.205,.151,.078,old,152)
  for(let n=-2;n<=2;n++)f.card(0,-.0788,1.281+.014*n,n%2?.048:.068,.0021,deep)
  f.card(0,-.079,1.328,.066,.007,maroon)
  can(1.356,.047,.085,maroon,152)
  can(1.366,.031,.087,black,152)
  can(1.376,.009,.088,maroon,152)
  spun(f,0,0,[[1.403,.085],[1.409,.079],[1.41,.039],[1.411,0]],maroon,152,16)
  f.card(0,-.111,1.119,.126,.055,old,152)
  f.label(c.tag,0,-.112,1.121,.036,deep,.114)
  f.rod([0,0,1.218],[0,0,1.224],.083,black,152,16)
  const q=g.sub(-.718,-.235,-.063)
  q.shadow(0,0,.557,.306,1.048)
  q.block(0,0,1.061,.391,.174,.029,teak,wood,.007)
  q.block(0,.012,1.166,.366,.052,.183,oak,wood,.012)
  q.block(0,-.017,1.166,.341,.016,.149,brass,31,.004)
  q.card(0,-.026,1.166,.321,.137,navy,152)
  q.label('CASH ONLY',0,-.027,1.165,.047,old,.285,oldType)
  g.shadow(0,-.137,2.91,.713)
}


// Pulp-board file cases on the transfer shelves. The slotted handle
// sits inside the folded face. The lid overlaps both edges and is
// fastened under the office's paper label on the trolley case.
function caseFile(g,c,z,index,detail=false,accession=''){
  const hue=index%4,plain=!detail&&index%7<3
  const dye=[brown,[.584,.364,.194],[.373,.285,.184],stone][hue]
  const {block,card,label}=g
  block(0,0,z+.151,.432,.472,.302,dye,20,detail?.003:0)
  if(!plain)for(const s of [-1,0,1]){
    const tape=index%3?paper:old
    card(.121*s,-.237,z+.133,.059,.257,tape,20)
  }
  if(!detail){
    // Worn kraft at the hand hole, dark recess and shadow beneath the lip.
    card(0,-.2375,z+.222,.126,.041,index%2?rose:ash)
    card(0,-.238,z+.223,.118,.034,black)
    card(0,-.238,z+.263,.431,.012,deep)
    card(0,-.246,z+.271,.444,.004,brown)
  }
  block(0,0,z+.304,.454,.491,.068,dye,20,detail?.004:0)
  if(!detail){
    if(accession||plain||index%5===1){
      card(-.011,-.238,z+.123,.183,.094,hue===3?ash:stone)
      card(-.011,-.24,z+.123,.169,.083,paper,159)
      const ink=index%3?navy:maroon
      if(accession){
        card(-.011,-.241,z+.15,.168,.009,ink)
        label(accession,-.012,-.241,z+.12,.033,ink,.153,{tracking:.045})
        card(-.039,-.241,z+.095,.093,.003,deep)
      }else{
        card(-.011,-.241,z+.149,.117,.012,ink)
        if(index%3)card(-.043,-.241,z+.122,.074,.007,deep)
      }
    }
    if(index%3===0)card(-.132,-.246,z+.308,.075,.022,old)
    return
  }
  g.shadow(0,0,.605,.593,z+.0002)
  block(0,0,z+.271,.445,.492,.007,deep,20)
  card(0,-.2464,z+.274,.441,.004,rose)
  for(const s of both){
    const x=.217*s
    block(x,-.001,z+.133,.008,.476,.263,dye,20)
    const f=g.sub(x,0,s*PI*.5)
    for(const n of [-1,0,1])f.card(.145*n,-.005,z+.133,.069,.254,paper,20)
    block(s*.172,-.001,z+.341,.016,.478,.006,navy,152)
    block(s*.172,-.241,z+.154,.016,.008,.309,navy,152)
    block(s*.172,-.247,z+.303,.016,.009,.071,navy,152)
    block(s*.172,-.242,z+.266,.016,.017,.007,navy,152)
    block(s*.172,-.104,z+.345,.024,.044,.008,nickel,43)
    block(s*.172,-.104,z+.349,.018,.036,.003,navy,152)
  }
  block(0,-.238,z+.221,.134,.003,.052,deep,20)
  block(0,-.24,z+.223,.125,.003,.044,black,20,.001)
  block(0,-.241,z+.124,.274,.006,.143,blue,152,.002)
  card(0,-.245,z+.124,.261,.136,paper,159)
  card(0,-.246,z+.128,.243,.124,paper,20)
  card(0,-.2467,z+.172,.239,.034,navy,152)
  label('TRANSFER  /  OCT 96',0,-.2475,z+.173,.018,old,.221,{tracking:.124})
  label(c.tag,-.042,-.2474,z+.115,.049,black,.139,{font:'serif',tracking:.051})
  card(.053,-.247,z+.111,.003,.081,blue,152)
  label('No.',.087,-.2474,z+.133,.014,navy,.043,{font:'serif'})
  label(String(c.number),.086,-.2474,z+.099,.031,maroon,.059)
  card(-.03,-.247,z+.083,.154,.002,blue,152)
  g.glaze(0,-.248,z+.126,.27,.14)
  g.rect(0,-.01,z+.339,.21,.268,old,159)
  g.api.letter?.('RBC / RECORDS',g.p(0,.086,z+.3395),up,.014,navy,.174,{up:g.d(0,1,0)})
  for(const v of [-.178,.16])g.rect(0,v,z+.339,.061,.092,stone,20)
}

function trolley(c,g){
  const {rod,block,disc}=g
  g.shadow(0,0,1.431,1.028)
  for(const z of [.206,.901]){
    block(0,0,z+.019,1.034,.651,.044,blue,40,.008)
    block(0,0,z+.043,.993,.611,.005,stone,152)
    for(const s of both)block(0,s*.318,z+.039,1.032,.021,.051,navy,40)
  }
  for(const s of both){
    const x=s*.502
    rod([x,-.222,1.034],[x,.222,1.034],.022,nickel,43,9)
    rod([x,-.141,1.034],[x,.141,1.034],.029,deep,152,11)
    for(const t of both){
      const y=t*.256
      rod([x,y,.158],[x,y,1.012],.021,zinc,43,11)
      rod([x,y,1.008],[x,.216*t,1.034],.022,nickel,43,9)
      block(x,y,.151,.078,.073,.081,blue,40,.006)
      block(x,y,.19,.082,.071,.011,navy,40)
      const caster=g.sub(x,y,.468+.92*s*t)
      caster.rod([.032,-.023,.059],[.032,.023,.059],.059,dark,152,15)
      for(const q of both)caster.sub(0,0,q<0?0:PI).disc(q<0?.032:-.032,-.024,.059,.059,dark,152,14)
      caster.disc(.032,-.025,.059,.036,zinc,43,12)
      caster.block(.017,-.029,.105,.046,.006,.101,nickel,43)
      caster.disc(.033,-.033,.059,.011,navy,152,8)
      if(t<0)g.shadow(x,y,.326,.237)
    }
  }
  const n=c.clutter>.51?2:c.clutter>.07?1:0
  for(let i=0;i<n;i++)caseFile(g.sub(.236*(2*i-1),.012,.013),c,.252,2+i)
  // The destination is physically written on the only case on the upper tray.
  caseFile(g.sub(-.043,-.021,-.078*c.disorder),c,.947,1,true)
}

function stacks(c,b,g,W,poster){
  const {block,rod,card,panel,label}=g
  // Width can fall toward the back of a tapered wing. Reserve clearance
  // for both posts and the diagonal reach of a skewed box lid at each end.
  const inside=2*min(b.outer,W)-.137
  const bays=max(3,Math.floor(inside/1.065)),width=inside/bays
  const n=6
  block(0,2.218,1.237,inside+.116,.27,2.474,deep,40)
  const voidAt=Math.floor((bays-1)/2),indexSalt=b.salt*271.83
  for(let i=0;i<=bays;i++){
    const x=width*(i-bays*.5)
    block(x,1.736,1.177,.066,.671,2.354,blue,40)
    block(x,1.406,1.191,.096,.045,2.382,navy,40)
    if(i===bays)break
    const u=x+width*.5
    for(let j=0;j<=n;j++){
      const z=.101+.377*j
      block(u,1.739,z,width-.065,.602,.025,stone,40)
      block(u,1.42,z,width-.061,.036,.032,nickel,43)
      if(j===n)continue
      for(const s of both){
        const id=(i*n+j)*2+(s>0?1:0)
        if(i===voidAt&&j===3&&s===1){
          card(u+s*.231,1.39,z,.215,.062,old)
          label(c.tag,u+s*.231,1.387,z,.043,black,.166)
          continue
        }
        const drift=sin(id*25.191+b.salt*333)
        const present=c.clutter>.013&&(drift+.25)*(drift-.25)<c.clutter*1.6
        if(!present)continue
        const v=1.739+.046*c.disorder*drift
        const batch=round(2741*(1+sin(indexSalt+4.735*id)))
        // Fit the rotated lid, not just the smaller body. Even on the
        // narrowest shelf this leaves air beside the lip and the post.
        const yaw=.033*c.disorder*drift
        const reach=.227*cos(yaw)+.2455*Math.abs(sin(yaw))
        const near=b.primary&&j>=1&&j<=4&&Math.abs(i-voidAt)<=1
        const tag=near?((174+i-voidAt)+'/'+(2*j+(s>0?2:1))):''
        caseFile(g.sub(u+s*(reach+.003),v,yaw),c,z+.013,batch,false,tag)
      }
    }
    block(u,1.423,2.258,.379,.052,.171,navy,40)
    label('A'+String(170+i+4-voidAt),u,1.392,2.258,.081,paper,.312)
  }
  // An expandable grille runs in a rebated bottom rail. Each pair of
  // links terminates at the next upright rather than cutting through it.
  block(0,0,.026,2*W,.114,.052,nickel,43)
  block(0,0,2.299,2*W,.169,.117,blue,40)
  const gap=b.primary?.828:.043
  for(const s of both){
    const count=max(3,round((W-gap)/(.239+.094*b.salt))),pitch=(W-gap)/count
    for(let i=0;i<=count;i++){
      const x=(gap+i*pitch)*s
      block(x,-.074,1.148,i?.027:.089,.058,2.208,navy,40)
      if(i===count)break
      const u=x+pitch*s
      for(let j=0;j<4;j++){
        const z=.051+j*.544
        rod([x,-.092,z+.021],[u,-.092,z+.523],.013,nickel,43,5)
        rod([x,-.111,z+.523],[u,-.111,z+.021],.013,nickel,43,5)
        if(b.primary)g.disc((x+u)*.5,-.126,z+.272,.023,navy,152,7)
      }
    }
    block(gap*s,-.121,1.154,.093,.056,.38,blue,40)
    block(gap*s,-.177,1.164,.036,.064,.264,nickel,43)
    block(gap*s,-.181,1.164,.027,.077,.196,deep,152)
  }
  if(b.primary){
    poster(g.sub(-1.367,-.146),2,1.529,.846,false)
    if(c.trace?.visit||c.density>.055)trolley(c,g.sub(0,-.525))
    block(1.376,-.141,1.506,.745,.047,.246,navy,40,.006)
    label('IN TRANSIT',1.376,-.167,1.507,.081,paper,.681)
  }
}


// The two front boards are polished bent plywood. Both fasciae, the toe
// recess and the writing top follow the same quarter circle. The glass
// partition has narrow horizontal lights and a sliding central door.
function ledger(c,b,g,W,poster){
  const width=2*W,columns=2*round(W/1.071)+1
  const dx=width/columns,dy=2.22/7
  const {block,card}=g
  block(0,.15,1.171,width,.243,2.342,deep,40)
  for(let i=0;i<columns;i++){
    const x=dx*(i-(columns-1)*.5)
    for(let j=0;j<7;j++){
      card(x,-.001,.128+dy*(j+.5),dx-.037,dy-.019,old,706)
      block(x,.004,.127+dy*j,dx,.033,.021,patina,31)
    }
    block(x-dx/2,-.018,1.219,.044,.086,2.297,patina,31)
  }
  block(0,-.013,.064,width,.044,.128,nickel,43)
  block(0,-.03,2.343,width,.079,.077,brass,31)
  block(dx*.5-.098,-.071,1.191,.041,.039,.159,patina,31)
  block(dx*.5-.152,-.089,1.238,.134,.042,.022,zinc,43)
  g.label('PRIVATE',0,-.013,1.548,.067,navy,.629,oldType)
  for(const s of both){
    const from=.616,r=.374,Y=-.636
    const curve=[[s*from,-.062,-s,0]]
    for(let i=0;i<=10;i++){
      const a=i/20*PI
      curve.push([s*(from+r-r*cos(a)),Y-r*sin(a),-s*cos(a),-sin(a)])
    }
    curve.push([s*(W-.022),Y-r,0,-1])
    for(let i=1;i<curve.length;i++){
      const a=curve[i-1],q=curve[i]
      const pos=(p,z,offset=0)=>[p[0]+p[2]*offset,p[1]+p[3]*offset,z]
      const mid=[q[2]+a[2],q[3]+a[3]]
      const n=[mid[0]/hypot(...mid),mid[1]/hypot(...mid),0]
      for(const [z,t,p,color,m] of [[.016,.134,-.027,teak,wood],[.134,.157,0,brass,31],[.157,.946,0,teak,wood],
        [.946,.972,.023,brown,wood],[.972,1.011,.023,oak,wood]]){
        g.patch(pos(a,z,p),pos(q,z,p),pos(a,t,p),pos(q,t,p),n,m,color,.393)
      }
      for(const z of [.144,.94])g.rod(pos(a,z,.005),pos(q,z,.005),.007,brass,31,6)
      const l=pos(a,1.011,.023),edge=pos(q,1.011,.023)
      if(i>1)g.patch(l,edge,[l[0],-.064,1.011],[edge[0],-.064,1.011],up,wood,oak,.334)
    }
    const x=s*(W+1)*.5
    g.shadow(x,-.536,W-.979,1.204)
    block(x,-.606,1.012,.657,.498,.004,iron,152)
    if(s<0){
      register(g.sub(x,-.602,-.133),c)
    }else{
      const f=g.sub(x,-.583,.175)
      f.block(0,-.14,1.024,.59,.126,.019,patina,31)
      f.block(0,-.14,1.123,.54,.026,.188,teak,wood)
      f.card(0,-.154,1.122,.52,.159,old,152)
      f.label('REGISTER',0,-.157,1.152,.049,teak,.448,oldType)
      f.label('1938',0,-.157,1.088,.038,teak,.174,oldType)
    }
  }
  poster(g.sub(1.394,-.069),0,1.716,.952,false)
}

// The cloth-bound visitors' register has not been opened to a new
// page since October 1938. A single modern ticket lies flat inside it.
function register(f,c){
  const {block,rect,rod,api}=f
  const label=(q,text,x,y,z,h,ink,w,font='serif')=>
    api.letter?.(text,q.p(x,y,z),up,h,ink,w,{up:q.d(0,1,0),font,tracking:.044})
  block(0,0,1.022,.567,.414,.016,maroon,30,.005)
  for(const s of both){
    const x=.134*s
    // A sewn gathering rises from a dark rounded gutter, then lies
    // nearly flat beneath the ticket. Varying stock forms a cut edge.
    block(x,0,1.036,.257,.388,.013,stone,151,.003)
    for(let i=0;i<5;i++){
      const delta=.0018*sin(1.37*i+s)
      const tone=i%2?old:[.717,.665,.539]
      block(x+.013*s,delta,1.043+.00169*i,.231,.384,.00172,tone,151)
    }
    const cut=[.005,.014,.026,.037,.057,.246,.256,.262]
    const height=[1.043,1.046,1.05,1.0521,1.0529,1.0529,1.0522,1.051]
    const stock=[.828-.076*c.age,.814-.088*c.age,.744-.124*c.age]
    for(let i=1;i<cut.length;i++){
      const a=s*cut[i-1],b=s*cut[i],lo=height[i-1],hi=height[i]
      const slope=(lo-hi)/(b-a),length=hypot(slope,1)
      const normal=[slope/length,0,1/length]
      f.patch([a,-.192,lo],[b,-.192,hi],[a,.192,lo],[b,.192,hi],normal,159,stock,1,
        p=>1-.47*Math.exp(-Math.abs(p[0])*63),p=>[.5+(p[0]-x)/.257,.5+p[1]/.384])
    }

    rect(x,.136,1.053,.221,.044,paper,151)
    rect(x,.159,1.0532,.221,.002,teak,152)
    rect(x,.114,1.0532,.221,.002,teak,152)
    label(f,s<0?'RIVERDALE':'VISITORS',x,.138,1.0537,.019,teak,.198)
    if(s<0){
      const ribbon=f.sub(-.179,-.193,-.117)
      ribbon.block(0,0,1.038,.017,.101,.0019,maroon,30)
      ribbon.block(0,-.047,1.038,.017,.008,.0022,patina,31)
    }
  }
  block(.009,.001,1.054,.012,.384,.001,maroon,30)
  rod([0,-.191,1.044],[0,.191,1.044],.007,teak,30,8)
  const pad=f.sub(-.131,-.036,.068)
  pad.rect(0,0,1.0535,.193,.083,old,151)
  for(const s of both){
    pad.rect(0,.036*s,1.0539,.183,.003,maroon,152)
    pad.rect(s*.091,0,1.0539,.002,.074,maroon,152)
  }
  label(pad,'OCT 1938',0,.001,1.0544,.028,maroon,.169)
  const slip=f.sub(.109,-.061,.124)
  slip.shadow(.004,-.003,.139,.193,1.0534)
  const N=up
  for(const y of [-1,1])for(const x of [-1,1]){
    const p=[.05*x,.074*y,1.0548+.0007*x*y]
    const l=slip.lit(p,up,paper)
    const idx=api.vert(slip.p(...p),N,153,c.number+(x<0?0:.9375),y<0?3:2,l)
    if(x>0&&y>0)api.quad(idx-3,idx-2,idx-1,idx)
  }
  const pen=f.sub(.219,-.054,-.057)
  pen.shadow(.003,0,.033,.184,1.0536)
  pen.rod([0,-.082,1.059],[0,.063,1.059],.005,navy,152,8)
  pen.rod([0,.034,1.059],[0,.07,1.059],.006,black,152,8)
  pen.rod([.002,.058,1.065],[.004,.012,1.065],.0018,brass,31,6)
  pen.rod([0,.026,1.059],[0,.034,1.059],.0061,brass,31,9)
}

