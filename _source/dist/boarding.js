import {airlineColors,airportPrint,frame,mould,contactPatch} from './terminal-fit.js'

const rubber=[.016,.018,.017],ivory=[.884,.84,.683],chrome=[.342,.359,.363]
const abs=[.145,.136,.11],screen=[.037,.044,.043]

// The clerk faces the passenger, so the public side sees the back of
// the CRT. Vent slots follow a taper between two halves of the cabinet.
function terminal(api,x,y,z,yaw,scheme,id){
  const level=api.light(x,y,z+.21,[0,0,1])
  const {point,axis,front,face,tint,block,tube,type}=frame(api,x,y,z,yaw,level)
  const ochre=airlineColors[scheme].shell
  const ivory=tint(ochre,.687),seam=tint(abs,1.08)
  block(0,0,.002,.274,.251,.012,rubber)
  block(0,0,.011,.282,.252,.038,ivory,481,.008)
  block(0,.026,.046,.169,.145,.05,seam,481,.011)
  block(0,.014,.078,.243,.208,.023,ivory,481,.008)
  const tray=([u,v,h])=>point([u,v,h+.246])
  mould(api,tray,axis,[
    [.105,.079,.014,-.184,-1,.88],
    [.114,.088,.022,-.181,-.44,.78],
    [.118,.091,.022,-.172,-.153],
    [.135,.104,.021,-.078,-.262],
    [.137,.105,.018,-.074,-.327,.73],
    [.171,.135,.021,.063,-.176],
    [.176,.138,.021,.069,-.331,.55],
    [.176,.138,.021,.073,.22,.35],
    [.183,.144,.022,.079,-.44],
    [.186,.146,.022,.086,-.08],
    [.186,.146,.022,.177,.09],
    [.183,.143,.019,.182,.64],
    [.179,.14,.017,.185,1]
  ],ivory)
  // Cast upper cooling grille, short slots along the sloped sides.
  for(let i=0;i<20;i++){
    const u=(i-9.5)*.0097
    front(u,-.185,.247,.0047,.059,seam,20)
    face([u-.0024,-.17,.339],[.0048,0,0],[0,.087,.013],[0,-.153,.988],seam,20)
  }
  for(const s of [-1,1]){
    for(let i=0;i<13;i++)face([s*(.139+i*.0022),-.068+.009*i,.226],
      [s*.0011,.004,0],[0,0,.1],[s*.967,-.251,0],seam,20)
    front(s*.091,-.185,.178,.009,.009,seam,20)
    front(s*.091,-.185,.307,.009,.009,seam,20)
  }
  front(.041,-.185,.187,.079,.041,tint([.52,.514,.439]),20)
  type('TERMINAL',[.041,-.186,.218],.007,rubber,.062)
  for(let i=0;i<18;i++)front(.011+.00325*i,-.186,.198,.001+.00046*(i%3),.011,rubber,20)
  type('Nº '+id,[.041,-.187,.192],.004,rubber,.054)
  block(-.059,-.19,.188,.064,.021,.035,seam)
  block(-.057,-.201,.19,.04,.021,.028,rubber)
  const route=[[-.057,-.208,.206],[-.057,-.239,.205],[-.061,-.262,.18],[-.071,-.272,.119],
    [-.091,-.266,.057],[-.125,-.234,.019],[-.172,-.189,.006],[-.191,-.156,-.009]]
  for(let i=1;i<route.length;i++)tube(route[i-1],route[i],.005,rubber,485,6)
  block(-.191,-.156,.001,.038,.033,.004,abs)
  // Recessed glass on the other side, shadow gap below the tube.
  face([-.162,.186,.149],[.324,0,0],[0,0,.223],[0,1,0],seam)
  face([-.154,.187,.157],[.308,0,0],[0,0,.207],[0,1,0],screen,483)
  block(0,.285,.001,.431,.147,.019,ivory)
  for(let j=0;j<5;j++){
    const w=j===4?.242:.379
    block(0,.234+.026*j,.019,w,.019,.007,seam)
    for(let k=0;k<15;k++)
      face([w*(k/15-.5),.225+.026*j,.027],[w/15-.003,0,0],[0,.017,0],[0,0,1],ivory)
  }
}

// Gate announcements go through one desk microphone per counter. It
// leans towards the clerk. The cable runs behind a low return moulding.
function microphone(api,x,y,z,yaw){
  const {tube,block,top}=frame(api,x,y,z,yaw)
  const dark=[.026,.028,.027]
  block(0,0,.001,.133,.16,.031,dark,485,.011)
  top(0,0,.033,.096,.073,abs)
  top(0,.019,.034,.07,.029,rubber)
  top(.037,-.031,.034,.01,.009,[.32,.064,.024],21)
  const stem=[[0,-.043,.031],[0,-.047,.082],[0,-.046,.164],[0,-.037,.207],[0,-.015,.242],[0,.016,.265],[0,.058,.277]]
  for(let i=1;i<stem.length;i++)tube(stem[i-1],stem[i],i===1?.01:.006,dark,480,7)
  const head=(a,b,r,c,m=485)=>tube([0,a,.277+(a-.058)*.29],[0,b,.277+(b-.058)*.29],r,c,m,10)
  head(.053,.081,.013,dark)
  head(.076,.083,.016,chrome,480)
  head(.081,.13,.021,rubber)
  head(.13,.135,.018,dark)
  block(0,.129,.288,.03,.008,.021,dark)
}

function leaflets(api,x,y,z,yaw,id,scheme,clutter){
  const {block,front,tint,type}=frame(api,x,y,z,yaw)
  const ink=tint(airlineColors[scheme].ink),paper=tint([.85,.813,.671],.85)
  block(0,0,0,.249,.133,.012,ink)
  for(let j=0;j<2;j++){
    const px=(j-.5)*.108,h=j?.142:.178
    const n=1+Math.floor(clutter*6)+j
    block(px,.024,.01,.098,.018,h-.014,abs)
    for(let k=0;k<n;k++){
      const d=(n-k)*.01/n
      front(px,-.028+d,.012,.097,h-.005*k,ivory,20)
    }
    block(px,-.03,.01,.098,.004,h,paper)
    const blue=(j+id)%2===0
    const col=blue?[.025,.165,.193]:[.344,.097,.033]
    front(px,-.033,.036,.095,h-.026,col)
    type(blue?'Summer':'Winter',[px,-.034,h-.012],.012,ivory,.082,{font:'serif'})
    type(blue?'1996':'1995',[px,-.034,h-.031],.011,ivory,.052)
    front(px,-.034,.058,.095,.006,ivory)
  }
  block(0,-.038,.011,.231,.01,.033,ink)
  type('TIMETABLES',[0,-.044,.027],.011,ivory,.176)
}

export function boardingCounter(api,A,dir,{scheme,gate},profile){
  const Y=17.709
  const {block,front,tube,tint,type,point}=frame(api,A,Y,0,0,api.light(A,Y,1.076,[0,0,1]))
  const {wood,skin,stripe,shell,ink}=airlineColors[scheme]
  const bay=tint(skin,.89),laminate=tint(wood),paint=tint(shell,.81),steel=tint(chrome,.97),trim=tint(ink,.77)
  const gold=tint(stripe)
  // Divided plinth, lower bag stop and a projecting stainless nosing.
  block(0,.02,.004,3.664,.549,.153,rubber)
  block(0,0,.107,3.82,.641,.927,trim)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.951
    block(x,-.328,.147,.944,.022,.82,scheme===1?laminate:bay,scheme===1?482:481)
    block(x,-.349,.15,.944,.012,.104,steel,480)
    for(const s of [-1,1])front(x+s*.424,-.356,.197,.009,.009,rubber,20)
  }
  block(0,-.369,.221,3.827,.061,.043,steel,480,.008)
  block(0,-.345,.854,3.827,.018,.069,gold)
  block(0,-.344,.932,3.827,.016,.009,steel,480)
  block(0,-.354,.96,3.83,.083,.087,laminate,482)
  block(0,.018,1.025,3.922,.784,.048,paint,481,.014)
  block(0,-.375,1.025,3.905,.011,.016,steel,480)
  // Raised document shelf. The two metal brackets leave space to slide
  // a ticket wallet underneath. The aisle-facing edge has a black reveal.
  for(const s of [-1,1]){
    block(s*1.76,-.312,1.073,.022,.141,.04,steel,480)
    block(s*.338,-.312,1.073,.022,.141,.04,steel,480)
  }
  block(0,-.322,1.113,3.683,.209,.029,laminate,482,.009)
  block(0,-.427,1.12,3.675,.008,.012,steel,480)
  // A passenger services enamel plate on each station, retained in a
  // channel. Matching desk numbers are the only visual difference.
  for(const s of [-1,1]){
    const x=s*.893
    block(x,-.351,.486,1.065,.017,.225,steel,480)
    front(x,-.362,.497,1.04,.204,trim)
    type('Passenger Services',[x,-.364,.615],.065,ivory,.856,{font:'regular'})
    type('GATE  '+gate+'     /     '+(s===dir?'A':'B'),[x,-.364,.537],.033,ivory,.515)
    terminal(api,A+x,Y+.066,1.073,-s*(.083+scheme*.044),scheme,gate*100+(s===dir?7:4))
  }
  block(0,-.351,.439,.628,.019,.355,steel,480)
  airportPrint(api,5,[A-.308,Y-.362,.785],[.616,0,0],[0,0,-.337],[0,-1,0],601,tint(ivory,.705))
  microphone(api,A+.346*dir,Y-.108,1.073,.177*dir)
  leaflets(api,A-1.553*dir,Y-.107,1.073,-.114*dir,0,scheme,profile.clutter)
  if(profile.density>.47)leaflets(api,A+1.553*dir,Y-.139,1.073,.139*dir,1,scheme,profile.clutter)
  // A wire document tray and carbon copies. Only the raised corners of
  // the top coupons can catch the light beyond the service ledge.
  const X=1.42*dir
  block(X,.133,1.073,.302,.277,.011,rubber)
  block(X,.133,1.084,.294,.265,.022,tint([.688,.629,.403]))
  for(const s of [-1,1]){
    const x=X+s*.152
    for(const h of [1.093,1.121])tube([x,-.005,h],[x,.271,h],.0035,steel)
    for(const v of [-.006,.27])tube([x,v,1.08],[x,v,1.124],.004,steel)
  }
  if(profile.clutter>.14){
    for(let i=0;i<2+Math.floor(profile.clutter*5);i++){
      const angle=Math.sin(i*7.53+gate)*.25*profile.disorder
      const paper=frame(api,A-dir*.164+angle*.09,Y-.337,1.143+.001*i,angle)
      paper.top(0,0,0,.22,.112,tint(i%2?[.85,.669,.543]:ivory,.88),20)
      for(let j=0;j<6;j++)paper.top(-.04,-.029+j*.011,.00045,.101,.002,abs,20)
      paper.top(.076,.004,.00045,.034,.077,bay,20)
    }
  }
  contactPatch(api,point,0,0,.0018,4.758,1.638,.391,.321)
}
