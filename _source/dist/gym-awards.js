// Objects from the schools' equipment ledger. The deep case takes three
// complete rows of cups. Each bowl returns over its rim onto the inside.
// The feet stand on the shelf, not on the sheet of glass in front.
const {PI,min,max,cos,sin,hypot,floor,abs}=Math
const pair=[-1,1]
const bronze=[.577,.34,.11],silver=[.501,.524,.489],walnut=[.113,.048,.021],ash=[.461,.278,.124]
const up=[0,0,1]
const tone=(a,b)=>a.map((v,i)=>v*(Array.isArray(b)?b[i]:b))
function localVector(f,u,v,z){
  return [u*f.along[0]+v*f.normal[0],u*f.along[1]+v*f.normal[1],z]
}
// The first UV word carries the viewing direction of the cabinet and
// the horizontal position of this point between the two side stiles.
// The second carries distance from the back or from the leather top.
// Keep the engraved plaque, solid handles and pendant on a matte finish.
function reflecting(f,display){
  const n=f.normal,id=n[0]===1?0:n[1]===1?1:n[0]===-1?2:3
  const side=display.width?2/display.width:1
  const mode=display.width?display.split-2:display.towel<0?2:3
  return {word:4*(1+4*mode+id),side,freestanding:mode>=2}
}
function baize(api,g,f,x,y,z,w,d,mode,L){
  const {tint}=g
  const ground=tint([.038,.171,.089],L)
  // Scissor-cut green wool liner. A slightly lighter selvedge shows the
  // thickness of the cloth in front of the foot sitting on it.
  api.face(f.at(x-w*.5-.026,y-d*.5-.018,z+.00084),localVector(f,w+.052,0,0),
    localVector(f,0,d+.039,0),up,15,2,[.159,.174,-.669])
  f.b(x,y,z+.0005,w,d,.003,tint(ground,.674),404)
  f.f(x,y+.5*d+.0005,z+.002,w,.002,tint(ground,1.321),404)
  for(const j of [0,1])for(const i of [0,1]){
    const p=f.at(x+(i-.5)*w,y+(j-.5)*d,z+.0041)
    const v=api.vert(p,up,139,2*mode+i,-6-j,ground)
    if(i&&j)api.quad(v-3,v-2,v-1,v)
  }
  return z+.0042
}
function metalCup(api,g,f,x,y,z,H,style,dye,L,detail,year,display){
  const {vert,quad,letter}=api
  const {b,at,t,normal}=f
  const {ink,tint}=g
  const step=detail?21:10
  const scale=H/.337,depth=min(.184,.143*scale),height=.058*scale
  const base=tint(walnut,L),coat=tint(dye,L)
  const {word,side,freestanding}=reflecting(f,display)
  if(!freestanding){
    z=baize(api,g,f,x,y,z,depth*1.48,min(.18,depth*1.294),0,L)
  }else{
    // An eccentric larger patch falls towards the wall. The smaller dark
    // shadow follows the square of the pressed heel touching the leather.
    for(const [w,d,u,v,a,h,p] of [[.368,.319,.026,-.036,.462,.0019,.44],[.235,.231,.002,-.004,.924,.0024,.207]]){
      api.face(at(x+u-.5*w,y+v-.5*d,z+h),localVector(f,w,0,0),localVector(f,0,d,0),up,15,2,[p,p,-a])
    }
  }
  b(x,y,z,depth+.008,depth+.008,.005,tint(ink,L),404)
  b(x,y,z+.004,depth,depth,height-.004,base,404)
  b(x,y,z+height-.009,depth+.005,depth+.005,.006,tint(ink,L),404)
  f.f(x,y+.5*depth+.0008,z+height-.012,depth,.0019,tint(ash,L),404)
  f.f(x,y+.5*depth+.001,z+.007,depth*.77,height*.557,tint(bronze,L),136)
  letter(String(year),at(x,y+depth*.5+.0024,z+.007+height*.278),normal,
    min(.013,height*.306),ink,depth*.532,{font:'serif',tracking:.133})
  // Lathe a stem, two small knuckles, a spun bowl and a rolled rim.
  const bowl=style===0?[[.208,.037],[.235,.068],[.289,.079],[.322,.081]]:
    style===1?[[.213,.024],[.269,.054],[.312,.067],[.322,.074]]:
    [[.195,.044],[.237,.061],[.291,.047],[.322,.058]]
  const lip=bowl.at(-1)[1]
  const profile=[[.058,.061],[.067,.06],[.073,.038],[.093,.019],[.108,.019],
    [.116,.027],[.128,.021],[.132,.012],[.165,.013],[.176,.027],...bowl,
    [.329,lip+.004],[.337,lip+.003],[.337,lip-.002],[.324,lip-.003],
    [.23,lip*.581],[.211,.002]]
  if(!detail)profile.splice(3,5,[.112,.018])
  for(let i=0;i<profile.length;i++){
    const [rise,r]=profile[i],previous=profile[max(0,i-1)],next=profile[min(profile.length-1,i+1)]
    const dr=next[1]-previous[1],dh=next[0]-previous[0],s=1/(hypot(dr,dh)||1)
    const inner=i>=profile.length-3,shade=tint(coat,inner?(i===profile.length-3?.68:.253):1)
    for(let k=0;k<=step;k++){
      const a=2*PI*k/step,c=cos(a),u=sin(a)
      const normal=localVector(f,c*dh*s,u*dh*s,-dr*s)
      const p=at(x+scale*r*c,y+scale*r*u,z+scale*rise)
      const U=word+(x+scale*r*c)*side,V=2+(freestanding?scale*rise:y+scale*r*u)
      const j=vert(p,normal,136,U,V,shade)
      if(i&&k)quad(j-step-2,j-step-1,j-1,j)
    }
  }
  if(detail||style===0){
    // Curled handles descend from the rim to a flattened leaf at the
    // shoulder. Leave the loop open to the glass on the other side.
    const wire=[[lip*.967,.309],[lip+.011,.326],[lip+.024,.334],[lip+.041,.333],
      [lip+.051,.324],[lip+.055,.309],[lip+.05,.286],[lip+.037,.263],[lip+.014,.239],[.035,.21]]
    for(const side of pair)for(let i=1;i<wire.length;i++){
      const p=([u,h])=>[x+side*u*scale,y,z+h*scale]
      t(p(wire[i-1]),p(wire[i]),scale*(i<3?.0068:.0054),coat,136,6)
    }
  }
}
function shield(api,g,f,x,y,z,H,L,year){
  const {vert,quad,letter}=api
  const {at,normal}=f
  const {tint,ink}=g
  const w=H*.819
  const shape=[[-.5,1.],[.5,1.],[.473,.457],[.281,.17],[0,0],[-.281,.17],[-.473,.457],[-.5,1.]]
  f.b(x,y-.022,z,w*.31,.044,H*.739+.027,tint(walnut,L),403)
  f.b(x,y-.019,z,w*.416,.062,.015,tint(walnut,L),404)
  const rings=[[1,0,walnut],[.94,.014,bronze],[.926,.016,walnut],[.006,.017,walnut]]
  for(const [j,[m,offset,colour]] of rings.entries())for(let i=0;i<shape.length;i++){
    const [u,h]=shape[i]
    const p=at(x+u*w*m,y+offset,z+(h*m+.5*(1-m))*H)
    const id=vert(p,normal,136,u+.5,h,tint(colour,L))
    if(i&&j)quad(id-9,id-8,id-1,id)
  }
  for(const a of [-1,0,1]){
    for(const s of pair)f.f(x+.312*w*a,y+.018,z+H*(.583+.194*s),w*.186,H*.1,tint(a?silver:bronze,L),136)
  }
  f.f(x,y+.018,z+H*.531,w*.732,H*.116,tint(bronze,L),136)
  letter(String(year),at(x,y+.019,z+H*.589),normal,H*.077,ink,w*.55,{font:'serif'})
}
export function schoolHonours(room,api,g,q,f){
  const {w,seed}=q
  const {tint,light,ink,white,steel}=g
  const {at,b,t,normal:n}=f
  const {vert,decal,letter}=api
  const back=light(...at(0,.156,1.478),n)
  const enamel=seed%2===1,wood=enamel?white:[.459,.249,.101]
  const trim=tint(wood,back),rim=tint(steel,back),black=tint(ink,back)
  const glow=tint(back.map((v,i)=>.792*v+[.934,.791,.576][i]),.961)
  glow.banks=back.banks
  const live=q.vacant||seed%11>room.profile.wear*5
  const radiant=live?glow:back
  // The head and plinth are solid, with a scarred toe kick and three
  // inset doors below the shelf. Hinges stay on the inside of the case.
  f.f(0,.003,0,w+.511,2.526,tint(ink,.55),15)
  b(0,.148,0,w-.048,.287,.104,black,404)
  b(0,.16,.098,w,.309,.553,tint(trim,.681),enamel?404:403)
  b(0,.17,.627,w+.026,.335,.04,trim,131)
  b(0,.17,2.034,w+.026,.336,.181,trim,enamel?404:403)
  b(0,.17,2.216,w+.062,.346,.023,tint(trim,1.17),131)
  const split=enamel&&w>2.058||!enamel&&w>2.421?3:2,span=w/split
  const lettering=['ATHLETIC HONOURS','DISTRICT FINALS','SWIMMING','AWAY TROPHIES'][seed>>>8&3]
  f.f(0,.339,2.063,w-.088,.115,tint(g.teal,back),404)
  letter(lettering,at(0,.341,2.121),n,.061,white,w-.223,{font:'serif',tracking:.229})
  b(0,.054,.649,w-.045,.044,1.399,tint([.52,.451,.322],radiant),404)
  b(0,.165,1.146,w-.036,.233,.021,tint(steel,radiant),131)
  b(0,.165,1.573,w-.036,.233,.019,tint(steel,radiant),131)
  for(const s of pair){
    b(s*(w-.041)*.5,.161,.633,.041,.311,1.402,trim,404)
    b(s*(w-.012)*.5,.317,.113,.029,.021,1.913,rim,131)
  }
  for(const z of [1.146,1.573]){
    // The clips return under each shelf. A small ridge on the front
    // preserves the highlight as the glass door slides over it.
    f.f(0,.283,z+.013,w-.053,.005,tint(white,radiant),136)
    f.f(0,.077,z-.107,w-.055,.184,[.028,.476,-.365],15)
    f.f(0,.0773,z-.023,w-.056,.059,[.021,.407,-.402],15)
    for(const s of pair){
      b(s*(w-.102)*.5,.161,z-.017,.038,.16,.022,rim,131)
      f.f(s*(w-.092)*.5,.246,z-.014,.01,.01,black,404)
    }
  }
  for(const s of pair){
    f.f(s*(w*.5-.076),.0776,.66,.097,1.382,[.449,.067,-.254],15)
    for(const z of [.77,1.235,1.64])f.f(s*(w*.5-.014),.3282,z,.012,.013,black,131)
  }
  if(live){
    b(0,.118,2.018,w-.177,.113,.016,rim,131)
    b(0,.118,2.01,w-.243,.072,.013,[2.93,2.641,2.116],135)
  }
  for(let j=0;j<split;j++){
    const x=(j+.5-.5*split)*span
    b(x,.316,.113,span-.011,.021,.506,trim,enamel?404:407)
    b(x,.328,.541,.102,.016,.024,rim,131)
    if(j){
      b(x-span*.5,.312,.652,.027,.037,1.384,rim,131)
      f.f(x-span*.5,.332,.672,.005,1.342,black,404)
      t([x-span*.5,.337,1.177],[x-span*.5,.337,1.204],.013,black,131,7)
    }
    if(enamel){
      // Three hinges on each hinged painted door. The alternative oak
      // casing retains its slim sliding aluminium sashes.
      for(const side of pair){
        const W=side*(span*.5-.026)
        b(x+W,.327,.664,.047,.021,1.367,trim,404)
        b(x,.327,1.321+side*.658,span-.071,.024,.064,trim,404)
      }
      for(const z of [.794,1.369,1.884]){
        const a=x-span*.5+.028
        f.f(a,.339,z,.043,.039,rim,131)
        t([a-.02,.34,z-.005],[a-.02,.34,z+.044],.006,rim,131,5)
      }
      const a=x+span*.5-.03
      f.f(a,.34,1.159,.022,.118,tint(bronze,radiant),136)
      t([a,.338,1.236],[a,.361,1.236],.014,rim,131,8)
      f.f(a,.342,1.179,.005,.014,black,404)
    }
    const width=span-(enamel?.081:.029)
    const front=.319+.003*(j%2)
    const t0=live?.96:.63
    for(const h of [0,1])for(const a of [0,1]){
      const p=at(x+width*(a-.5),front,.664+h*1.364)
      const i=vert(p,n,137,a,h,tint(back,t0))
      if(a&&h)decal(i-3,i-2,i-1,i)
    }
    for(const s of pair){
      f.f(x+(span*.5-.037)*s,.341,.181,.009,.009,black,404)
      if(!j&&s<0||j===split-1&&s>0)f.f(x+(span*.5-.037)*s,.342,2.114,.011,.011,rim,131)
    }
  }
  const years=room.custom.court.echoes?0:1
  const count=split===3||!enamel&&room.profile.density>.74&&w>2.161?6:4
  const total=count*3,display={width:w,split}
  for(let k=0;k<total;k++){
    const tier=floor(k/count),i=k%count
    const shelf=[.667,1.167,1.592][tier]
    const year=1996-Number(Boolean(q.vacant))-years*(total-1-k)
    const x=enamel?w*((i+.5)/count-.5):(w-.096)*((i+.5)/count-.5)
    const r=(Math.imul(seed+k,0x793fa11d)>>>0)/4294967296
    const style=(seed+k*17+tier*41)%3
    const H=min((w-.129)/count*1.085,(tier===1?.198:.243)+.137*((r*23.34)%1))
    const dye=(k+seed)%5>2?silver:bronze
    const empty=q.vacant&&tier===1&&i===Math.floor(count*.5)
    const high=empty?.106:H
    f.f(x,.078,shelf-.023,min(.523,w/count+.107),high+.088,[.46,.414,empty?-.173:-.284],15)
    if(empty){
      // The strips of baize stop just short of the escutcheon. There is
      // still an unfaded circle at the foot of the missing award.
      const crimson=tint([.287,.034,.017],radiant)
      baize(api,g,f,x,.183,shelf,.231,.177,3,radiant)
      b(x,.251,shelf+.004,.283,.017,.108,crimson,404)
      letter('WINTER GAMES',at(x,.261,shelf+.092),n,.019,white,.242,{font:'serif',tracking:.051})
      letter('1996',at(x,.261,shelf+.046),n,.038,white,.126,{font:'serif',tracking:.114})
    }else if((k+seed)%7===3){
      const base=baize(api,g,f,x,.169,shelf,.247,.179,2,radiant)
      platter(api,g,f,x,.169,base,min(.318,(w-.147)/count*.827),radiant,year,display)
    }else if((k+seed)%6===1){
      const base=baize(api,g,f,x,.166,shelf,.193,.162,1,radiant)
      shield(api,g,f,x,.161,base,min(.326,(w-.169)/count),radiant,year)
    }else metalCup(api,g,f,x,.187,shelf,H,style,dye,radiant,tier===1||(k+seed)%3===1,year,display)
  }
}

// The equipment store still holds rack and plinth sets from the older
// building. Repeating sections decrease in size up to the leather pad.
export function schoolPlinth(api,g,q,f){
  const {at,b,t,normal:n}=f
  const {quad,vert,letter,rounded}=api
  const {tint,steel,ink,light,shadow}=g
  const z=.042,d=.472
  const rings=3+(q.seed>>>3)%3
  const rise=.185,base=1.54
  const label=q.seed%2===0?'CROWN':'HAMPDEN'
  const L=light(...at(0,.471,.721),n)
  const stain=tint([.511,.261,.079],L),brown=tint(walnut,L),bolt=tint(steel,L)
  const dark=tint(ink,L)
  for(const sx of pair){
    b(sx*.678,d,.006,.136,.766,.046,brown,404)
    for(const sy of pair)b(sx*.678,d+sy*.33,.002,.147,.102,.021,dark,404)
  }
  for(let i=0;i<rings;i++){
    const a=base-.038*i,h=.759-.063*i,z0=z+i*rise
    const paint=tint(stain,.946+.063*(i%3))
    // Each end is a real trapezoid. A slot on either side is cut through
    // the stain on the short ends facing the end of the aisle.
    for(const sx of pair){
      const N=localVector(f,sx,0,.101)
      for(let j=0;j<2;j++)for(const sy of pair){
        const p=at(sx*(a*.5-.019*j),d+sy*(h*.5-.0315*j),z0+.004+(rise-.005)*j)
        const id=vert(p,N,138,sy*.5+.5,j,paint)
        if(j&&sy>0)quad(id-3,id-2,id-1,id)
      }
    }
    for(const sy of pair){
      const N=localVector(f,0,sy,.17)
      for(let j=0;j<2;j++)for(const sx of pair){
        const p=at(sx*(a*.5-.019*j),d+sy*(h*.5-.0315*j),z0+.004+(rise-.005)*j)
        const id=vert(p,N,138,2.5+.5*sx,j,paint)
        if(j&&sx>0)quad(id-3,id-2,id-1,id)
      }
    }
    b(0,d,z0-.003,a-.059,h-.033,.024,brown,404)
    for(const sx of pair)for(const dz of [.036,.151]){
      const y=d+h*.5-dz*.17
      f.f(sx*(a*.5-.031),y+.002,z0+dz,.012,.014,bolt,131)
    }
  }
  const w=base-.038*rings,depth=.759-.063*rings,z1=z+rise*rings
  rounded([0,d,z1+.066],[w*.5+.014,depth*.5+.018,.081],.028,
    p=>at(...p),a=>localVector(f,...a),406,N=>tint([.449,.23,.087],tint(L,.877+.17*N[2])))
  const dy=d+.5*depth+.031
  if(q.award){
    const claret=tint([.343,.029,.017],L)
    f.b(0,dy-.006,z1+.016,.319,.009,.104,claret,404)
    f.f(0,dy-.001,z1+.019,.309,.003,tint(g.white,L),136)
    letter('WINTER GAMES',at(0,dy,z1+.095),n,.021,g.white,.274,{font:'serif',tracking:.071})
    letter('1996',at(0,dy,z1+.049),n,.033,g.white,.151,{font:'serif',tracking:.168})
  }else{
    f.b(0,dy-.004,z1+.062,.237,.005,.054,tint(g.white,.811),404)
    letter(label,at(0,dy,z1+.087),n,.024,dark,.219,{font:'serif',tracking:.13})
  }
  if(q.award||q.seed%4===2)sportsTowel(api,g,q,f,d,depth,z1+.147,L)
  for(const s of pair)t([s*w*.49,d-.4*depth,z1+.09],[s*w*.49,d+.4*depth,z1+.09],.007,brown,404)
  if(q.award){
    const base=z1+.147
    const key=L.map((v,i)=>.843*v+[.386,.407,.409][i])
    key.banks=L.banks
    metalCup(api,g,f,0,d,base,.337,0,silver,key,true,1996,{towel:q.seed%2===0?-1:1})
    pendant(api,g,f,base,key)
  }
  const [x,y]=at(0,d,0)
  shadow(x,y,n[0]?1.426:2.368,n[0]?2.368:1.426)
  for(const s of pair){
    const u=s*.679
    api.face(at(u-.214,d-.576,.0033),localVector(f,.428,0,0),localVector(f,0,1.152,0),up,15,2,[.393,.231,-.64])
    f.f(u,.002,0,.623,.927,[.474,.416,-.287],15)
  }
}
export function schoolBars(api,g,q,f){
  const {b,t,at}=f
  const {tint,steel,ink,light,shadow}=g
  const L=light(...at(0,.183,1.25),f.normal)
  const columns=max(2,floor(q.w/.665)),w=q.w-.135
  const pale=tint(ash,L),brass=tint(bronze,L),fix=tint(steel,L),dark=tint(ink,L)
  f.f(0,.003,0,w+.477,2.689,ink,15)
  for(const z of [.277,1.662,2.243]){
    b(0,.057,z,w+.064,.082,.067,tint(walnut,L),403)
    b(0,.038,z-.028,w-.011,.044,.023,dark,404)
  }
  for(let i=0;i<=columns;i++){
    const u=w*(i/columns-.5)
    b(u,.13,.041,.049,.186,2.329,pale,403)
    b(u,.244,2.241,.045,.179,.127,pale,403)
    t([u,.015,2.366],[u,.301,2.275],.008,fix,131,6)
    for(const z of [.093,.324,1.689,2.274]){
      f.f(u,.224,z,.02,.02,dark,404)
      f.f(u,.226,z+.002,.014,.014,brass,131)
    }
    if(i===0)continue
    for(let j=0;j<12;j++){
      const v=j===11?.3:.174,z=.181+.187*j+(j===11?.067:0)
      t([u-w/columns+.019,v,z],[u-.019,v,z],.0175,tint(pale,.91+.11*(j%2)),403,7)
    }
  }
  const [x,y]=at(0,.139,.002)
  shadow(x,y,f.normal[0]?.491:w+.278,f.normal[0]?w+.278:.491)
}
export function schoolBench(api,g,q,f){
  const {b,t,at,normal:n}=f
  const {tint,steel,ink,light,shadow}=g
  const L=light(...at(0,.216,.48),n),w=q.w
  const timber=tint(ash,L),rail=tint(tint(steel,.63),L),end=tint(ink,L)
  for(const d of [.101,.229,.357]){
    b(0,d,.401,w,.119,.039,timber,403)
    b(0,d+.059,.411,w,.007,.022,tint(timber,.703),403)
  }
  b(0,.23,.21,w-.429,.052,.054,rail,404)
  for(const s of pair){
    const u=s*(w*.5-.17)
    b(u,.217,.364,.044,.388,.038,rail,404)
    for(const side of pair){
      const start=.23+side*.163
      t([u,start,.019],[u,.217+side*.114,.373],.017,rail,404,6)
      t([u,start-.044,.014],[u,start+.044,.014],.019,end,404,6)
    }
    const [x,y]=at(u,.222,0)
    shadow(x,y,n[0]?.957:.593,n[0]?.593:.957)
  }
  b(0,.053,1.494,w-.121,.057,.127,timber,403)
  const count=floor(w/.238)
  for(let i=0;i<count;i++){
    const u=(w-.318)*(i/(count-1)-.5)
    b(u,.086,1.52,.032,.016,.065,rail,404)
    t([u,.083,1.55],[u,.14,1.593],.008,rail,131,5)
    t([u,.138,1.59],[u,.141,1.613],.011,rail,131,6)
  }
}


// A ribbon caught on the lip unwinds and lets the medal brush the
// smaller knuckle twice. Store each vertex in its own material-space
// pivot frame so the ribbon, rolled edge and raised star agree in replay.
function pendant(api,g,f,base,L){
  const {at,t,normal:n}=f
  const {vert,quad,articulate}=api
  const {tint}=g
  const y=.562,z=base+.321,center=z-.209
  const m=n[0]===1?0:n[1]===1?1:n[0]===-1?2:3
  const brass=tint(bronze,L),dark=tint([.21,.089,.023],L),ink=tint(g.teal,L)
  t([-.046,.548,z],[.046,.548,z],.0058,brass,136,7)
  const pivot=at(0,y,z)
  articulate(()=>{
    const widths=[-.016,-.009,-.007,.008,.01,.016]
    for(const s of pair)for(let k=1;k<widths.length;k++){
      const colour=k===2||k===4?tint(g.white,L):ink
      for(let i=0;i<=11;i++)for(let j=0;j<2;j++){
        const a=widths[k-1+j],t=i/11
        const d=(1.-t)*.023*s+a*(1.-.32*t),u=y+.003*s
        const p=at(d,u,z-t*.187)
        const id=vert(p,n,404,j,t,colour)
        if(i&&j)quad(id-3,id-2,id-1,id)
      }
    }
    t([0,y,center+.02],[0,y,z-.178],.0042,brass,136,7)
    const turns=[[.001,-.003,dark],[.0231,-.002,brass],[.0245,0,brass],[.024,.0021,brass],
      [.022,.0031,dark],[.021,.0014,brass],[.018,.0014,dark],[.0178,.0016,brass],[.0001,.0013,brass]]
    for(const [j,[r,v,tone]] of turns.entries())for(let i=0;i<=17;i++){
      const a=i/17*PI*2
      const N=j===0||j===1?n.map(v=>-v):j===2?localVector(f,cos(a),0,sin(a)):n
      const id=vert(at(cos(a)*r,y+v,center+sin(a)*r),N,136,0,0,tone)
      if(i&&j)quad(id-19,id-18,id-1,id)
    }
    for(let i=0;i<=10;i++)for(const r of [.00012,i%2?.0067:.016]){
      const a=(i/5+.5)*PI
      const id=vert(at(r*cos(a),y+.0026,center+r*sin(a)),n,136,0,0,dark)
      if(i&&r>.001)quad(id-3,id-2,id-1,id)
    }
  },(v,k)=>{
    const u=n[0]*(v[k]-pivot[0])+n[1]*(v[k+1]-pivot[1])
    const cord=v[k+6]===404
    v[k+6]=136
    v[k+7]=2*m+u+(cord?8:0)
    v[k+8]=-2+(v[k+2]-z)
  })
}
// A doubled length of towelling over the front of a leather pad. Hold
// the weight on the top, then follow the rounded arris before letting it
// hang. Keep the hem clear of the outward slope of the lifts below it.
function sportsTowel(api,g,q,f,d,depth,z,L){
  const {vert,quad}=api,{tint}=g
  const side=q.seed%2===0?-1:1,center=.387*side
  const w=.301+.07*((q.seed>>>4)%11)/10
  const fold=.219+.071*((q.seed>>>6)%7)/6
  const edge=d+.5*depth+.018
  const top=z+.012
  const rows=[
    [-depth*.88,.001,0,1],[-depth*.85,.005,0,1],[-depth*.61,.001,0,1],
    [-depth*.39,.002,0,1],[-depth*.16,.001,0,1],[-.031,0,.137,.99],
    [-.014,-.003,.395,.92],[.002,-.012,.692,.68],[.013,-.024,.923,.37],
    [.019,-.044,.99,.094],[.031,-.135,1,.115],[.042,-.205,1,.101],
    [.057,-.184-fold*.494,1,.101],[.07,-.184-fold,1,.063],
    [.067,-.186-fold,0,-1]]
  const tone=q.award?(q.seed&8?[.089,.203,.258]:[.196,.036,.028]):g.teal
  const steps=21,selvage=[[],[]]
  for(const [j,[off,drop,front,rise]] of rows.entries()){
    const down=max(0,min(1,-drop/.371))
    for(let i=0;i<=steps;i++){
      const u=i/steps,t=u-.5
      const knot=Math.sin(6.11*u)+.529*Math.sin(16.862*u-.472*down)+.399*Math.sin(28.71*u+.698*down)
      const wave=(.0048+down*.0076)*knot
      const x=center+w*t*(1-.101*down)+.017*down*side
      const y=edge+off+front*wave-.026*t*side
      const h=top+drop+rise*wave+.013*down*t+.017*down*down*Math.sin(u*4.181)
      const p=f.at(x,y,h)
      const n=localVector(f,-.252*Math.cos(16.862*u-.472*down)-.182*Math.cos(28.71*u),front,rise)
      const ao=.931+.194*rise+.068*knot-.142*Math.cos(4.761*down)
      const c=tint(tint(tone,L),ao)
      const id=vert(p,n,139,u,-3-j/(rows.length-1),c)
      if(i===0||i===steps)selvage[i?1:0].push([x,y,h,rise,front,c])
      if(i&&j)quad(id-steps-2,id-steps-1,id-1,id)
    }
  }
  // A folded edge rests on the padded top. The cloth underneath stays
  // dark where the overhang turns down the sloping front.
  for(const [k,line] of selvage.entries()){
    const s=k?1:-1
    for(const [i,[x,y,h,rise,front,c]] of line.entries())for(const inner of [0,1]){
      const normal=localVector(f,s*.94,-inner*front*.38,-inner*rise*.38)
      const p=f.at(x-.002*s*inner,y-.0053*front*inner,h-.014*max(0,rise)*inner)
      const a=vert(p,normal,139,inner*.021,-3-i/(rows.length-1),inner?tint(c,.451):c)
      if(i&&inner)quad(a-3,a-2,a-1,a)
    }
  }
  const span=w+.183,H=.291,base=z-.147
  api.face(f.at(center-span*.5,d+.5*depth+.17*H+.003,base-H),
    localVector(f,span,0,0),localVector(f,0,-.17*H,H),localVector(f,0,1,.17),15,4,[.24,.283,-.394])
  f.f(center,d+.5*depth+.0187,base+.011,w+.117,.125,[.19,.25,-.467],15)
  const cover=f.at(center,edge-depth*.47,z+.002)
  api.face([cover[0]-(f.normal[0]?depth*.486:w*.618),cover[1]-(f.normal[0]?w*.618:depth*.486),z+.003],
    [f.normal[0]?depth*.971:w*1.236,0,0],[0,f.normal[0]?w*1.236:depth*.971,0],up,15,8,[.27,.21,-.57])
}

// Pressed silver salvers sit almost upright on a pair of turned rests.
// Three shallow rings are returned over the rim. The engraved boss is
// cut just proud of the centre rather than printed on the glazing.
function platter(api,g,f,x,y,z,h,L,year,display){
  const {word,side}=reflecting(f,display)
  const {vert,quad,letter}=api
  const {b,t,at,normal:n}=f
  const {tint,ink}=g
  const R=.5*h,cz=z+R+.007
  const rings=[[.001,0],[.47,.001],[.51,.005],[.536,.003],[.712,.003],[.797,.016],
    [.86,.019],[.88,.013],[.906,.013],[.924,.019],[.971,.023],[1,.021],[.993,.014]]
  const steps=21
  for(const s of pair){
    const u=s*.181*h
    t([x+u,y-.062,z+.013],[x+u,y+.062,z+.013],.011,tint(walnut,L),404,6)
    b(x+u,y+.062,z,.021,.027,.049,tint(bronze,L),136)
  }
  for(const [j,[radius,relief]] of rings.entries()){
    const last=rings[max(0,j-1)],next=rings[min(j+1,rings.length-1)]
    const dr=R*(next[0]-last[0]),dy=next[1]-last[1],d=hypot(dr,dy)
    const plate=tint(j===9||j===3?bronze:silver,L)
    for(let i=0;i<=steps;i++){
      const a=i/steps*2*PI,s=sin(a),c=cos(a),r=R*radius
      const x0=x+c*r,z0=cz+s*r
      const p=at(x0,y+relief-.116*s*r,z0)
      const normal=localVector(f,-c*dy/d,dr/d,.116-s*dy/d)
      const id=vert(p,normal,136,word+side*x0,2+y+relief-.116*s*r,plate)
      if(i&&j)quad(id-steps-2,id-steps-1,id-1,id)
    }
  }
  b(x,y+.008,cz-.017,.114,.01,.038,tint(bronze,L),136)
  letter(String(year),at(x,y+.015,cz+.002),n,.023,ink,.097,{font:'serif',tracking:.077})
}


// The lower sheet is supported on two rubber-back battens. The arched
// tongue stops short of the back rail. Give the varnished laminations
// their own section below the layer of red pile.
export function schoolSpring(api,g,q,f){
  const {quad,vert}=api
  const {tint,shadow,light,ink}=g
  const {at,t,b}=f
  const L=light(...at(0,.63,.183),up)
  const black=tint(ink,L),wood=tint(ash,L),red=tint(q.seed%3?[.487,.031,.011]:g.teal,L)
  const shape=[[.046,.151],[.122,.182],[.245,.205],[.386,.211],[.531,.199],
    [.704,.159],[.879,.112],[1.022,.076],[1.148,.057],[1.214,.051]]
  const W=.584
  for(const y of [.157,1.129])b(0,y,.003,.55,.084,.013,black,404)
  b(0,.639,.014,.565,1.183,.024,tint(wood,.79),403)
  b(0,.161,.037,.542,.084,.034,tint(wood,.56),403)
  for(const s of pair){
    const u=s*.237
    t([u,.163,.043],[u,.189,.169],.027,black,404,7)
    t([u,.285,.044],[u,.298,.098],.026,tint(wood,.614),403,7)
    b(u,.181,.147,.094,.084,.019,black,404)
    const cap=tint(g.steel,L)
    t([u,.161,.065],[u,.161,.078],.014,cap,131,7)
  }
  const strips=[[-.5,-.029,wood,403],[-.5,-.022,wood,403],[-.501,-.018,walnut,403],
    [-.501,-.015,wood,403],[-.5,-.009,red,406],[-.491,0,red,406],[.491,0,red,406],
    [.5,-.009,wood,403],[.501,-.015,walnut,403],[.501,-.018,wood,403],[.5,-.029,wood,403]]
  for(let k=1;k<strips.length;k++)for(const [i,[v,z]] of shape.entries()){
    const last=shape[max(0,i-1)],next=shape[min(i+1,shape.length-1)]
    const dy=next[0]-last[0],dh=next[1]-last[1],s=hypot(dy,dh)
    for(let j=k-1;j<=k;j++){
      const [x,t,colour,kind]=strips[j]
      const cap=j===5||j===6
      const n=cap?localVector(f,0,-dh/s,dy/s):localVector(f,x<0?-1:1,0,.191)
      const c=colour===walnut?tint(walnut,L):colour
      const id=vert(at(W*x,v,z+t),n,k===4?403:k===7?406:kind,j/(strips.length-1),i/9,c)
      if(i&&j===k)quad(id-3,id-2,id-1,id)
    }
  }
  for(const [v,z] of [shape[0],shape.at(-1)])b(0,v,z-.029,W,.009,.027,wood,403)
  const [x,y]=at(0,.611,0)
  shadow(x,y,f.normal[0]?1.932:1.045,f.normal[0]?1.045:1.932)
}
export function schoolMatCart(api,g,q,f){
  const {letter,rounded}=api
  const {at,t,b,normal:n}=f
  const {light,steel,teal,ink,tint,shadow}=g
  const d=.661,h=.227,{count}=q
  const L=light(...at(0,d,.637),n),zinc=tint(steel,L),black=tint(ink,L)
  const dye=(q.seed&8)?[.048,.119,.296]:teal
  const side=q.seed%2===0?1:-1
  for(const a of pair)for(const k of pair){
    const x=.941*a,y=d+.438*k
    t([x-.034,y,.069],[x+.034,y,.069],.063,black,404,9)
    t([x-.041,y,.069],[x+.041,y,.069],.03,zinc,131,8)
    for(const s of pair)b(x+s*.038,y,.064,.01,.044,.094,zinc,131)
    b(x,y,.147,.121,.133,.026,zinc,131)
    const p=at(x,y,0)
    shadow(p[0],p[1],.624,.601)
  }
  shadow(q.x,q.y+d,3.988,2.139)
  b(0,d,.171,2.203,1.081,h-.171,tint(ash,L),403)
  for(const s of pair){
    b(0,d+s*.544,.161,2.231,.036,.047,zinc,131)
    b(s*1.092,d,.153,.045,1.081,.059,tint(steel,.845),131)
    t([side*1.087,d+.479*s,.158],[side*1.116,d+.479*s,.966],.019,zinc,131,7)
    t([side*1.087,d+.479*s,.154],[side*1.091,d+.479*s,.297],.025,black,404,7)
  }
  t([side*1.116,d-.479,.966],[side*1.116,d+.479,.966],.019,zinc,131,7)
  t([side*1.116,d-.279,.966],[side*1.116,d+.279,.966],.023,black,404,8)
  for(let i=0;i<count;i++){
    const z=h+.136*i
    const phase=i*31.723+(q.seed%83)
    const u=.027*sin(phase),v=d+.038*cos(phase)
    const a=.034*sin(phase*3.614)*i/count,c=cos(a),s=sin(a)
    const point=([x,y,z])=>at(u+c*x-s*y,v+s*x+c*y,z)
    const norm=([x,y,z])=>localVector(f,c*x-s*y,s*x+c*y,z)
    const top=i===count-1
    const blue=tint(dye,.761+.256*cos(3.513*phase))
    const primary=i===2?tint([.525,.107,.041],L):tint(blue,L)
    rounded([0,0,z+.068],[1.016,.512,.068],.022,point,norm,406,
      v=>tint(primary,.838+v[2]*(top?.263:.121)))
    for(const k of pair){
      const x=.64*k
      const a=point([x-.116,.511,z+.056]),b=point([x-.087,.538,z+.032])
      const end=point([x+.081,.536,z+.029]),last=point([x+.114,.511,z+.056])
      g.rod(a,b,.011,black,404,5)
      g.rod(b,end,.01,black,404,5)
      g.rod(end,last,.011,black,404,5)
    }
    const p=point([.139,.515,z+.061])
    letter('P.E.  '+String((q.seed%23)+i+1).padStart(2,'0'),p,norm([0,1,0]),.038,g.white,.362,{tracking:.172})
  }
}

