// The fittings at the old pool were retained when the lower room was
// glazed. The school case and the enamelwork reference that second date.
import {printUV} from './printing.js'
const {abs,min,max,sin,PI,floor}=Math
const H=2.76,W=12,deck=.205,down=[0,0,-1],front=[0,-1,0]
const both=[-1,1],white=[1,1,1],ivory=[.842,.814,.734],linen=[.493,.481,.437]
const black=[.013,.018,.02],steel=[.461,.478,.457],tin=[.77,.781,.733],brass=[.517,.329,.123]
const coral=[.886,.127,.057],lemon=[.887,.566,.069],blue=[.062,.193,.362],mint=[.434,.676,.548]
const maroon=[.258,.032,.029],oak=[.362,.194,.074],navy=[.024,.061,.092],bronze=[.174,.097,.024]
const scale=(a,k)=>a.map(v=>v*k)
const regular={font:'regular',tracking:.033},cut={font:'serif',tracking:.076}

// A three-wave device is repeated at the door, on the old coat of arms
// and on the Riverside Leisure tickets. It is drawn separately each time.
function waters(f,x,y,z,w,ink){
  const count=21
  for(let i=0;i<3;i++){
    let L,R
    for(let j=0;j<=count;j++){
      const t=j/count-.5,X=x+w*t,Z=z+.098*(1-i)*w-.031*w*sin(2*PI*t)
      const l=f.vertex([X,y,Z-.023*w],front,543,j/count,i,ink)
      const r=f.vertex([X,y,Z+.023*w],front,543,j/count,i,ink)
      if(j)f.api.quad(L,l,R,r)
      L=l;R=r
    }
  }
}
function poster(f,key,x,y,z,w){
  const h=w/.707
  const p=f.rel(x,y,z)
  p.card(0,.002,0,w+.022,h+.023,linen,791)
  p.surface([-w/2,0,-h/2],[w/2,0,-h/2],[-w/2,0,h/2],[w/2,0,h/2],front,600,white,.278,
    null,(_,u,v)=>printUV(key,u,1-v))
  for(const d of both)for(const e of both)
    p.card(d*(w*.5-.043),-.0014,e*h*.5,.047,.012,tin,43)
}
function plaque(f){
  f.block(0,.016,0,1.128,.074,.913,black,792,.009)
  f.card(0,-.022,0,1.109,.887,bronze,792)
  f.card(0,-.024,0,1.099,.878,brass,793)
  f.card(0,-.026,0,1.064,.839,bronze,792)
  f.card(0,-.028,0,1.05,.824,[.054,.031,.009],792)
  for(const d of both){
    f.block(.531*d,-.029,0,.009,.017,.842,brass,793)
    f.block(0,-.029,.418*d,1.062,.017,.009,brass,793)
    for(const i of both)f.screw(.492*d,-.042,.382*i,.011)
  }
  const gold=[.884,.623,.249]
  f.disc(0,-.03,.256,.119,gold,793,22)
  f.disc(0,-.032,.256,.109,bronze,792,22)
  waters(f,0,-.036,.259,.174,gold)
  const copy=[
    ['RIVERSIDE BATHS',.042,.083],[ 'ERECTED 1908',-.068,.041],
    ['THE SCHOOL GALLERY',-.193,.047],['REOPENED 4 JULY 1987',-.287,.038]
  ]
  for(const [text,z,h] of copy){
    f.label(text,0,-.03,z-.003,h,black,.923,cut)
    f.label(text,0,-.034,z,h,gold,.925,cut)
  }
  f.card(0,-.033,-.131,.486,.005,gold,793)
}
function programme(f,lesson){
  const paper=lesson?[.839,.77,.535]:[.915,.886,.768]
  f.card(.012,.002,-.009,1.159,.906,black)
  f.card(0,0,0,1.161,.904,paper,791)
  f.card(0,-.002,.331,1.161,.228,lesson?maroon:blue,543)
  waters(f,-.454,-.004,.331,.149,ivory)
  f.label(lesson?'School swimming':'Changing times',.061,-.005,.354,.076,ivory,.816)
  f.label('RIVERSIDE LEISURE',.063,-.005,.268,.026,ivory,.82,{tracking:.18})
  const slots=lesson?[
    ['09.00','Beginners','Pool 2'],['10.15','Juniors','Pool 2'],['11.30','Schools','Pool 1'],
    ['13.15','Improvers','Pool 1'],['14.30','Schools','Pool 2']
  ]:[
    ['06.30','Early Bird','Bay 1'],['08.00','Members','All bays'],['09.00','Schools','Bay 2'],
    ['15.45','Families','All bays'],['18.15','Swim club','Bay 1']
  ]
  for(const [j,row] of slots.entries()){
    const z=.134-.105*j
    if(j%2===0)f.card(0,-.002,z,1.105,.099,scale(paper,.891),791)
    for(const [i,t] of row.entries())f.label(t,[-.386,0,.383][i],-.005,z,.041,i?navy:maroon,.349,i?regular:{})
  }
  f.card(0,-.002,-.353,1.089,.007,navy)
  f.label('Autumn term   1996',.318,-.003,-.397,.027,navy,.39,regular)
  for(const i of both)for(const j of both)f.disc(.552*i,-.005,.425*j,.0074,tin,43,7)
}
// The return rail in a changing aisle has numbered pegs and a shallow
// steel tray. One bare hook interrupts the sequence. Its matching number
// is punched into the tag on the other side of the glass.
function keyRail(g,q){
  const f=g.frame(q.x,q.y,q.z,q.ny>0?PI:0)
  const {teal,ink}=f.palette
  f.block(0,.01,0,1.543,.048,.772,oak,544)
  f.card(0,-.015,.257,1.49,.18,ink,543)
  waters(f,-.616,-.016,.26,.162,ivory)
  f.label('Return keys here',-.051,-.017,.257,.069,ivory,.858)
  f.label('50p',.566,-.017,.285,.057,lemon,.196)
  f.label('DEPOSIT',.571,-.017,.213,.021,ivory,.206,regular)
  f.block(0,-.019,.131,1.483,.039,.037,bronze,544)
  f.block(0,-.071,-.33,1.51,.158,.019,steel,43)
  f.block(0,-.144,-.31,1.528,.014,.036,steel,794)
  f.card(0,-.152,-.306,1.492,.009,ink,543)
  for(const s of both){
    f.block(s*.751,-.043,-.004,.039,.107,.752,oak,544)
    f.block(0,-.046,s*.379,1.578,.111,.038,oak,544)
    f.block(s*.736,-.087,-.259,.019,.113,.138,steel,43)
    f.disc(s*.749,-.102,.268,.01,steel,794,7)
    f.disc(s*.749,-.102,-.207,.01,steel,794,7)
  }
  for(let i=0;i<7;i++){
    const number=q.key+i-q.missing
    const p=f.rel(.197*(i-3),0,0)
    p.card(0,-.017,.07,.131,.069,ivory,543)
    p.label(String(number),0,-.018,.07,.042,navy,.113)
    p.disc(0,-.018,-.014,.021,brass,793,8)
    p.rod([0,-.016,-.014],[0,-.09,-.014],.0061,brass,793,6)
    p.rod([0,-.09,-.014],[0,-.109,.007],.0061,brass,793,6)
    if(i===q.missing||g.profile.density<.35&&(i+q.key)%2)continue
    const plate=p.rel(0,-.069,-.101,.15*sin(number*4.716))
    const col=(number+g.c.trim)%3===1?teal:coral
    plate.block(0,0,0,.123,.014,.16,col,543)
    plate.card(0,-.008,.004,.119,.074,ivory,543)
    plate.label(String(number),0,-.009,.004,.046,navy,.108)
    plate.disc(0,-.008,.062,.009,brass,793,8)
    plate.disc(0,-.009,.062,.005,black,543,7)
    plate.disc(0,-.008,-.064,.009,brass,793,8)
    for(const z of [-.086,.077]){
      plate.rod([0,-.015,z-.023],[0,-.025,z],.0024,brass,793,6)
      plate.rod([0,-.025,z],[0,-.013,z+.023],.0024,brass,793,6)
      plate.rod([0,-.013,z+.023],[0,.016,z],.0024,brass,793,6)
    }
    plate.disc(0,-.016,-.114,.0162,brass,793,9)
    plate.block(0,-.015,-.151,.009,.006,.061,brass,793)
    plate.block(.003,-.015,-.169,.016,.006,.023,brass,793)
  }
}
function showCase(g,q){
  const f=g.frame(q.x,q.y,q.z,q.ny>0?PI:0)
  const {teal,ink}=g.palette
  const type=q.type
  const width=2.154
  f.block(0,.014,0,width,.06,1.203,ink,543)
  f.panel(0,-.02,0,width-.057,1.137,[.258,.207,.147],544,.289)
  for(const i of both){
    f.block(i*(width/2-.012),-.042,0,.059,.119,1.178,steel,794)
    f.block(i*(width/2-.014),-.106,0,.032,.009,1.178,ink,543)
    f.block(0,-.051,.586*i,width,.124,.047,steel,43)
    f.block(0,-.116,.587*i,width,.011,.032,teal,543)
    f.block(.325,-.062,.503*i,1.283,.017,.017,steel,43)
  }
  if(type==='history')plaque(f.rel(.331,-.049,0))
  else programme(f.rel(.336,-.031,0),type==='lesson')
  poster(f,type==='history'?'pool0':type==='lesson'?'pool2':'pool1',-.66,-.037,.012,.641)
  f.block(-.308,-.079,0,.029,.056,1.142,steel,43)
  f.disc(1.057,-.115,-.071,.0187,black)
  f.disc(1.057,-.116,-.071,.0146,tin,43)
  f.card(1.057,-.1168,-.071,.003,.017,black)
  f.glaze(0,-.096,0,width-.084,1.129)
}

// The folding side rooms have a shallow wet vestibule. A dark panel
// with bright fanlights reads differently from an open crossing.
function serviceDoor(g,x,y,d,sign){
  const f=g.frame(x,y,deck,d*PI/2)
  const {ink,teal}=f.palette
  const w=2.267
  const bone=scale(ivory,.815)
  f.block(0,.027,1.091,w+.155,.126,2.184,ink,543)
  f.block(0,-.045,1.08,w,.043,2.137,black,792)
  for(const k of both){
    const p=f.rel(k*.564,-.071,0)
    p.block(0,0,1.07,1.113,.036,2.076,bone,791)
    p.card(0,-.021,.17,1.091,.223,steel,794)
    p.card(0,-.021,1.497,.924,.976,ink)
    const dusk=g.c.night||k===1&&g.c.finish===2
    p.panel(0,-.026,1.497,.873,.927,white,542,.531,null,dusk?[.093,.16,.17]:[.424,.56,.58])
    for(const s of both){
      p.block(s*.451,-.033,1.496,.023,.02,.953,teal,543)
      p.block(0,-.034,1.497+s*.464,.91,.022,.021,teal,543)
      p.block(.14*s,-.033,1.496,.016,.02,.934,steel,43)
      p.block(-.476*k,-.045,.893+.136*s,.038,.053,.041,tin,43)
    }
    p.block(-.476*k,-.071,.893,.027,.027,.305,tin,794)
    p.card(0,-.041,1.55,.719,.141,ink,543)
    p.label(k===1?'Staff':sign,0,-.043,1.551,.062,ivory,.661)
    for(const z of [.34,.966,1.868])p.block(.55*k,-.026,z,.032,.047,.091,steel,43)
    f.block(k*(w*.5+.026),-.046,1.086,.072,.062,2.17,teal,543)
  }
  f.block(0,-.043,2.148,w+.162,.066,.052,teal,543)
  f.block(0,-.027,0,w+.109,.236,.026,tin,43)
  f.spot(0,-.135,.002,w+.189,.319)
}
function steppedSeating(g,q){
  const f=g.frame(q.x,q.y,deck,-q.nx*PI/2),{ink,teal,oak}=g.palette
  const pitch=q.pitch,w=q.w,n=q.bays,span=w/n
  for(let i=0;i<q.count;i++){
    const y=-pitch*(i+.5),h=(q.count-1-i)*.211
    if(h>0){
      f.block(0,y,.5*h,w,pitch,h,ink,540)
      f.slab(0,y,h+.002,w,pitch,linen,807,.608)
      f.block(0,y-pitch*.5-.008,h-.023,w,.027,.043,teal,540)
    }
    for(let j=0;j<n;j++){
      const x=-w*.5+span*(j+.5)
      const shade=.91+.094*sin(j*77.47+i*3.23)
      for(let k=0;k<3;k++)f.block(x,y+.019+k*.098,h+.379,span-.009,.088,.036,scale(oak,shade),544)
      f.spot(x,y+.085,h+.006,span,.53)
    }
    for(let j=0;j<=n;j++){
      const x=-w*.5+.063+(w-.126)*j/n
      f.block(x,y+.115,h+.33,.037,.339,.051,teal,543)
      f.block(x,y+.063,h+.164,.048,.057,.313,ink,543)
      f.block(x,y+.069,h+.012,.082,.165,.023,steel,43)
      if(i===q.count-1)f.block(x,y+.253,h+.17,.041,.039,.327,ink,543)
    }
    for(const d of both){
      const U=d*(w*.5-.183)
      f.card(U,y-.029,h+.38,.083,.026,black)
      f.label(String(n*i+(d===-1?1:n)).padStart(2,'0'),U,y-.03,h+.38,.016,ivory,.071)
    }
  }
  const z=(q.count-1)*.211+.663
  f.panel(0,-.009,z,w,.17,oak,544,.46)
  f.block(0,-.027,z+.094,w,.057,.026,oak,544)
  f.spot(0,-.5*q.count*pitch,.001,w+.092,q.count*pitch+.064)
}
function hall(g,b){
  const c=g.c,p=c.tunnel
  for(const d of both){
    for(const [i,y] of [b.a+3.717,b.b-3.717].entries()){
      if(d!==p.dir&&i)continue
      serviceDoor(g,d*(W-.073),y,d,i?'Plant':'Stores')
    }
    const f=g.frame(d*(W-.067),.5*(p.A+p.B),0,d*PI/2)
    const length=p.B-p.A
    for(const i of both){
      const t=length*.336*i
      const x=clampMargin(t,length,.94)
      const z=1.327
      f.block(x,.039,z,1.371,.077,.323,navy,543)
      f.label(i<0?'Schools':'Training',x,-.003,z,.113,ivory,1.141)
      f.card(x-.627,-.004,z,.017,.291,lemon)
    }
  }
  if(c.tiers)steppedSeating(g,c.tiers)
}
function clampMargin(x,length,margin){
  return min(length*.5-margin,max(-length*.5+margin,x))
}

function stools(g,b){
  const n=1+floor(3.21*g.profile.density)
  const f=g.frame(b.dir*(W-.617),(b.a+b.b)*.5,deck,b.dir*PI/2)
  for(let i=0;i<n;i++){
    const c=f.rel((i-(n-1)*.5)*.51,.026*sin(i*7.68)*g.profile.disorder,0,.64*i+.471)
    const col=g.c.finish%2?coral:[.278,.473,.469]
    c.lathe(0,0,.431,[[0,0],[.151,0],[.163,.006],[.163,.019],[.153,.024],[.072,.022],[0,.02]],col,543,12)
    c.lathe(0,0,.421,[[.104,0],[.132,0],[.143,.012]],black,543,10)
    for(let k=0;k<4;k++){
      const leg=c.rel(0,0,0,k*PI*.5)
      leg.rod([0,.164,.015],[0,.111,.431],.0113,tin,794,9)
      leg.rod([0,.164,.001],[0,.16,.036],.014,black,20,7)
      leg.rod([0,.146,.155],[.146,0,.155],.0074,tin,794,7)
    }
    c.spot(0,0,.002,.463,.476)
  }
}
function foamRack(g,b){
  const {density,disorder,clutter}=g.profile
  const p=g.frame(b.sill-b.dir*.174,(b.a+b.b)*.5,deck,b.dir*PI/2)
  const n=3+floor(4.128*density)
  const w=n*.289+.172
  const {teal,ink}=g.palette
  p.panel(0,-.013,.884,w,.582,scale(teal,.617),543,.399)
  p.block(0,-.101,.996,w,.211,.039,tin,43)
  for(const d of both){
    p.block(d*(w*.5-.026),-.062,.823,.043,.124,.691,ink,543)
    p.block(d*(w*.5-.026),-.179,.384,.047,.052,.754,steel,43)
    p.block(d*(w*.5-.026),-.13,.216,.047,.265,.042,tin,43)
  }
  p.block(0,-.147,.253,w,.329,.046,teal,543)
  p.spot(0,-.179,.002,w+.133,.462)
  for(let i=0;i<n;i++){
    const r=.5+.5*sin(i*143.2+43*b.x)
    const f=p.rel(.289*(i-.5*(n-1)),-.144,.923,disorder*(r-.5)*.408)
    f.rod([0,0,.021],[0,0,.092],.009,steel,43,7)
    f.rod([0,0,.021],[0,-.104,.021],.009,tin,43,7)
    if(i>1&&r<1-clutter*.798)continue
    // A flat nylon tape passes through each sealed foam section.
    // The threads just below the moulding leave their own little shadow.
    f.block(0,-.084,-.266,.034,.012,.579,navy)
    f.block(.022,-.061,-.269,.027,.014,.581,black)
    f.block(0,-.084,-.547,.062,.025,.048,tin,43)
    f.block(0,-.097,-.547,.042,.006,.029,black)
    for(let j=0;j<4;j++){
      const z=-.053-.115*j
      const color=(i+j)%4===0?coral:i%3===0?mint:lemon
      f.block(0,-.093,z,.164,.084,.093,color,552)
      f.card(0,-.14,z,.031,.095,scale(color,.719),543)
      f.card(0,-.143,z,.022,.097,ivory,543)
    }
  }
  const count=1+floor(5.1*clutter)
  for(let i=0;i<count;i++){
    const q=.062*disorder*sin(i*32.17)
    const f=p.rel(w*.241+q,-.167,.285+i*.026,q)
    f.block(0,0,0,.386,.267,.026,i%3===0?coral:i%2?blue:lemon,552)
    f.card(.008,-.134,0,.372,.006,ivory)
  }
  p.block(-.211,-.157,1.014,.644,.116,.082,ink,543)
  p.label('RETURN FLOATS',-.211,-.217,1.015,.042,ivory,.607)
}

function mural(f){
  // The ceramic tile shader stamps the swimmer in 22 mm glass tesserae.
  const w=3.311,h=.914
  f.block(0,.009,0,w+.079,.052,h+.083,navy,543)
  f.surface([-w/2,-.019,-h/2],[w/2,-.019,-h/2],[-w/2,-.019,h/2],[w/2,-.019,h/2],
    front,807,white,.232,null,(_,u,v)=>[u+2,v])
  for(const i of both){
    f.block(0,-.021,h*.512*i,w+.061,.024,.021,ivory,543)
    f.block((w*.5+.013)*i,-.021,0,.026,.024,h+.034,ivory,543)
  }
}
function thermal(f,span,dusk){
  const n=max(1,floor(span/1.031)),pitch=span/n
  const glow=dusk?[.11,.187,.241]:[.877,1.145,1.189]
  f.block(0,.014,0,span+.115,.111,1.268,black)
  f.panel(0,-.045,0,span,1.161,white,542,.531,null,glow)
  for(let i=0;i<=n;i++){
    const x=(i-n*.5)*pitch
    f.block(x,-.083,0,.059,.093,1.226,navy,543)
    f.card(x-.011,-.132,0,.021,1.181,steel,43)
  }
  for(const i of both)f.block(0,-.078,i*.601,span+.113,.164,.065,linen,791)
  f.block(0,-.076,.204,span+.047,.058,.031,navy,543)
}
function nurseryCourt(g,b){
  const {a,b:end,x,dir:s}=b,c=g.c
  const length=end-a,y=(a+end)*.5
  const ink=[navy,[.078,.143,.151],[.117,.089,.057],[.068,.121,.238]][c.finish]
  const panel=(f,w)=>{
    // Narrow hand-set skirting below the dark square tiles. Break the
    // grilles at every jamb and keep each jamb itself in white tile.
    f.panel(0,0,.878,w,1.963,ink,807,.473)
    f.panel(0,-.009,.095,w,.191,navy,540,.681)
    f.panel(0,-.007,1.816,w,.056,linen,791,.657)
    f.panel(0,.001,2.139,w,.599,linen,808,.583)
    for(const z of [1.856,2.436])f.block(0,-.013,z,w,.049,.048,steel,791)
  }
  for(const d of both){
    const f=g.frame(d*(W-.023),y,deck,d*PI/2)
    panel(f,length-.223)
    if(d===s)mural(f.rel(0,-.056,1.127))
    else thermal(f.rel(0,-.074,1.173),min(length-.633,8.52),c.night)
    const at=d===-1?b.a:b.b,gate=c.gates.find(q=>abs(q.y-at)<.004)
    const v=gate.x,axis=d===-1?PI:0
    for(const i of both){
      const U=v+i*(gate.half+.072),V=i*(W-.072)
      if(abs(U-V)>.147)panel(g.frame((U+V)*.5,at-d*.143,deck,axis),abs(U-V))
    }
  }
  for(const i of [1,2]){
    const f=g.frame(0,a+i*length/3,H,0)
    f.block(0,0,-.077,W*2,.193,.157,ivory,791)
    f.block(0,.011,-.158,W*2,.177,.019,linen,791)
    for(const d of both){
      f.panel(0,d*.104,-.091,W*2,.122,ivory,791,.557)
      f.slab(0,d*.276,-.015,W*2,.143,navy,808,.639,null,down)
      f.block(0,d*.344,-.018,W*2,.041,.046,linen,791)
    }
  }
  if(g.profile.density>.134){
    stools(g,b)
    foamRack(g,b)
  }
}


export function teachingCourts(g){
  for(const q of g.c.showcases)showCase(g,q)
  if(g.c.returns)keyRail(g,g.c.returns)
  for(const b of g.c.bands){
    if(b.type==='hall')hall(g,b)
    if(b.type==='nursery')nurseryCourt(g,b)
  }
}

