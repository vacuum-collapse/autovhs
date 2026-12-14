
// The clerk's side of the glass is seen from behind. A four-cornered
// CRT shell tapers towards the ventilation slots. Leads actually leave
// their sockets before disappearing under the desktop.
const {hypot,PI}=Math
const both=[-1,1]
const old=[.713,.677,.558],ivory=[.841,.803,.697],cream=[.61,.585,.482]
const edge=[.392,.38,.311],charcoal=[.043,.046,.039],ink=[.023,.024,.021]
const cable=[.028,.031,.034],green=[.087,.14,.116],maroon=[.391,.059,.03]
const nickelColor=[.368,.381,.406],steel=[.356,.372,.398],zinc=[.698,.714,.704]
const vinyl=[.034,.037,.036]
const unit=v=>v.map(x=>x/hypot(...v))

function wire(g,path,r,dye=cable){
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    g.rod(a,b,r,dye,152,7)
  }
}

function terminal(g,c){
  const {rod,block,disc,card,patch,label}=g
  // The system unit supports a rotating monitor pedestal. A narrow
  // reveal separates the old monitor moulding from its newer base.
  block(0,.01,.876,.431,.421,.096,ivory,152,.008)
  block(0,-.201,.878,.416,.011,.079,edge,40)
  block(0,-.201,.897,.398,.014,.028,cream,40)
  block(0,.021,.937,.268,.268,.026,cream,152,.009)
  rod([0,.021,.95],[0,.021,.974],.105,edge,152,18)
  block(0,.021,.984,.239,.237,.024,old,152,.007)
  const Y=-.179,D=.063
  const rear=(s,z)=>[s*.137,Y,z],face=(s,z)=>[s*.18,D,z]
  const low=1.032,high=1.248,bottom=.992,top=1.292
  const lid=y=>high+(top-high)*(y-Y)/(D-Y)
  const side=y=>.137+.043*(y-Y)/(D-Y)
  patch(rear(-1,high),rear(1,high),face(-1,top),face(1,top),unit([0,-.1818,1]),152,old,.493)
  patch(rear(-1,low),rear(1,low),face(-1,bottom),face(1,bottom),unit([0,-.165,-1]),152,cream,.503)
  for(const s of both){
    patch(rear(s,low),rear(s,high),face(s,bottom),face(s,top),unit([s,-.178,0]),152,old,.425)
    for(let i=0;i<19;i++){
      const y=-.13+.0091*i,x=side(y)*s
      rod([x,y,1.099],[x,y,lid(y)-.013],.00193,ink,152,5)
      rod([x,y+.003,1.083],[x,y+.003,lid(y)-.019],.00179,cream,152,5)
    }
  }
  block(0,Y+.008,1.14,.28,.029,.221,old,152,.009)
  block(0,.083,1.144,.386,.061,.333,old,152,.016)
  block(0,.112,1.144,.38,.008,.328,edge,152,.004)
  block(0,.138,1.144,.387,.047,.334,cream,152,.014)
  block(0,.159,1.144,.379,.014,.321,old,152,.006)
  const screen=g.sub(0,.167,PI)
  screen.card(0,-.001,1.157,.32,.249,charcoal,152)
  screen.card(0,-.002,1.157,.314,.238,ink,43)
  screen.block(.144,-.001,1.008,.023,.011,.012,edge,152,.003)
  screen.card(.112,-.003,1.008,.009,.006,green)
  screen.label('FENWAY',-.114,-.003,1.008,.009,maroon,.066)
  // Louvres pass over the upper curve and turn down the back wall.
  const stripe=[.195,.191,.167],N=37
  card(0,-.186,1.224,.204,.039,stripe)
  const a=-.164,b=-.109
  patch([-.102,a,lid(a)+.001],[.102,a,lid(a)+.001],[-.102,b,lid(b)+.001],[.102,b,lid(b)+.001],
    unit([0,-.182,1]),20,stripe,1)
  for(let i=0;i<N;i++){
    const x=(i-(N-1)*.5)*.00559
    const f=i>=16&&i<=20
    const r=f?.003:.00173
    rod([x,-.187,1.204],[x,-.187,1.244],r,old,152,5)
    rod([x,-.187,1.243],[x,a,lid(a)+.001],r,old,152,5)
    rod([x,a,lid(a)+.001],[x,b,lid(b)+.001],r,old,152,5)
  }
  // Old mould-in cable, pressed plate for the video input and retained
  // owner's inventory label. A printed service notice has worn yellow.
  card(-.021,-.186,1.152,.206,.094,cream,152)
  for(const z of [1.104,1.142,1.199])block(-.021,-.186,z,.207,.003,.0019,edge,40)
  card(-.072,-.187,1.17,.094,.047,charcoal,152)
  label('FENWAY',-.073,-.188,1.179,.012,ivory,.082)
  label('C14    240V',-.073,-.188,1.16,.007,old,.078)
  card(.016,-.187,1.174,.054,.044,maroon,152)
  card(.016,-.188,1.174,.051,.041,ivory,152)
  label('CAUTION',.016,-.189,1.184,.007,maroon,.046)
  for(const z of [1.175,1.168,1.161])card(.016,-.189,z,.047,.003,maroon)
  card(-.074,-.187,1.123,.086,.016,ivory,152)
  label('RBC '+c.tag,-.074,-.188,1.123,.009,ink,.079)
  card(.094,-.186,1.117,.069,.061,edge)
  card(.094,-.187,1.119,.061,.054,charcoal)
  block(.094,-.197,1.114,.044,.026,.022,steel,40,.002)
  block(.094,-.212,1.114,.032,.016,.018,vinyl,152,.003)
  disc(.078,-.186,1.066,.017,ink,152,12)
  disc(.078,-.187,1.066,.013,charcoal,152,12)
  wire(g,[[.094,-.221,1.114],[.094,-.238,1.112],[.098,-.251,1.103],[.119,-.267,1.083],
    [.162,-.265,1.014],[.18,-.236,.936],[.167,-.188,.901]],.0048)
  wire(g,[[.078,-.188,1.066],[.078,-.219,1.063],[.071,-.242,1.048],[.018,-.267,.994],
    [-.078,-.283,.919],[-.123,-.252,.856],[-.176,-.167,.786]],.004)
  for(const s of both){
    disc(.119*s,-.186,1.055,.0051,charcoal,152,9)
    disc(.119*s,-.187,1.055,.0038,steel,43,9)
  }
  const keyboard=g.sub(.013,.335,PI)
  keyboard.block(0,0,.845,.444,.154,.034,cream,152,.009)
  for(let j=0;j<5;j++)keyboard.block(-.014,j*.023-.045,.864,.392,.018,.009,old,152)
  keyboard.block(-.03,-.065,.864,.14,.01,.009,ivory,152)
}

function operatorChair(g,dye){
  const {rod,block}=g
  // Rectangular padded back, bent side supports and a lift column.
  block(0,0,.906,.473,.101,.443,dye,30,.046)
  block(0,.042,.909,.442,.052,.418,vinyl,152,.025)
  block(0,-.206,.481,.471,.42,.094,dye,30,.037)
  block(0,-.208,.425,.436,.393,.051,charcoal,152,.021)
  rod([0,-.195,.118],[0,-.195,.411],.042,steel,43,11)
  rod([0,-.195,.133],[0,-.195,.282],.057,charcoal,152,12)
  const frame=g.sub(0,-.195)
  for(let i=0;i<5;i++){
    const leg=frame.sub(0,0,i*PI*.4)
    leg.rod([0,0,.139],[.273,0,.088],.027,vinyl,152,8)
    leg.rod([.259,0,.091],[.259,0,.034],.013,steel,43,7)
    leg.block(.26,0,.032,.056,.043,.064,charcoal,152)
  }
  for(const s of both){
    const x=.201*s
    rod([x,-.017,.459],[x,.028,.747],.016,nickelColor,43,9)
    rod([x,-.018,.459],[x,-.218,.459],.016,nickelColor,43,9)
    rod([x,.028,.741],[x,.028,.949],.016,nickelColor,43,9)
    g.disc(x,-.052,.743,.011,zinc,43,12)
    g.disc(x,-.053,.743,.0053,ink,152,9)
  }
}

export function workstation(c,b,C,clothColor){
  if(b.main){
    terminal(C.sub(-.478,.488,-.271-.204*b.salt),c)
    operatorChair(C.sub(.364,1.315,.438*c.disorder+.087),clothColor)
    return
  }
  const screen=C.sub(-.544,.488,-.39)
  screen.block(0,.011,.89,.417,.397,.124,cream,152)
  screen.block(0,0,1.104,.346,.349,.304,cream,152)
  screen.block(0,.168,1.096,.38,.076,.333,ivory,152)
  screen.card(-.05,-.176,1.141,.089,.057,charcoal,152)
  for(let i=-6;i<=6;i++)screen.card(.017*i,-.176,1.209,.009,.071,edge)
  const seat=C.sub(.364,1.265,.547*c.disorder+.097)
  seat.block(0,0,.974,.504,.113,.493,clothColor,30)
  seat.rod([0,0,.21],[0,0,.826],.05,steel,43)
}

