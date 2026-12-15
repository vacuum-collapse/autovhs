import {airlineColors,frame} from './terminal-fit.js'

const alloy=[.285,.301,.302],seal=[.018,.021,.022],iron=[.073,.081,.079]
const milk=[1.028,.989,.861],ink=[.025,.027,.025],green=[.121,.619,.364]

// Co-ordinates on the doors and labels remain at the closed position.
// The frame, panes and printed lettering all travel the same distance.
export const stationVS=`
  if(kind==1010&&uv.y>1.5){
    // The number over the left window is still lit when the other
    // blind closes. Both counterweights travel on the same chain.
    float age=background.w;
    kind=int(uv.x+.1);
    if(uv.y<3.5){
      float run=.61*smoothstep(.13,2.39,age)+.39*smoothstep(3.42,4.76,age);
      P.z=min(2.159,P.z+1.196*(uv.y<2.5?run:1.-run));
    }else{
      float t=mod(max(0.,age),.62);
      L*=.031+.969*smoothstep(0.,.037,t)*(1.-smoothstep(.254,.302,t))*(1.-step(2.45,age));
    }
  }else if(kind==1010||kind==1011){
    // Each of the eight slats passes the idler at .141 i + .021 i².
    // Keep the strap, paper tag and contact travelling with the case.
    float t=max(0.,background.w);
    float link=clamp((sqrt(.019881+.084*t)-.141)/.042,0.,7.);
    kind=kind==1011?129:int(uv.x+.1);
    if(kind==21)L*=.039+.961*smoothstep(0.,.12,t)*(1.-smoothstep(2.24,2.38,t));
    else{
      P.x+=.29*link;
      P.z+=.0041*(1.-cos(6.2831853*link));
    }
  }
  if(kind==1000||kind==1001){
    // Roll the slats up inside the pelmet, including a brief stop
    // when the chain jumps on the sprocket. The opening stays put.
    float age=background.w;
    float run=.69*smoothstep(.15,2.39,age)+.31*smoothstep(3.43,4.76,age);
    float t=max(0.,age-2.39);
    run+=.012*sin(t*21.)*exp(-4.7*t);
    float dz=1.98*(kind==1000?1.-run:run);
    P.z=min(2.119,P.z+dz);
    kind=480;
  }
  if((kind>=89&&kind<=92)||kind==506||kind==507){
    bool right=kind==90||kind==92||kind==507;
    P.x+=(right?1.:-1.)*1.332*smoothstep(.45,2.45,contact.z);
    if(kind>=506)kind=129;
    else if(kind>=91)kind=490;
    else if(max(L.x,max(L.y,L.z))<.071)kind=485;
    else kind=(L.r>.49||L.b>L.r*1.29)?481:480;
  }
`

// A folded and seamed light box. The two retaining strips are
// independent of the translucent cover and of the hanging brackets.
export function gateMarker(api,x,y,{gate,scheme},back=false){
  const {block,front,face,type,tube,axis,point}=frame(api,x,y,0,back?Math.PI:0)
  const base=[[.017,.041,.086],[.081,.018,.036],[.025,.055,.042]][scheme]
  const number=scheme===2?[1.58,.806,.079]:milk
  const label=['Porte','Uscita','Flugsteig'][scheme]
  const z=2.211
  for(const s of [-1,1]){
    const u=s*.857
    tube([u,0,2.637],[u,0,2.758],.012,alloy)
    block(u,0,2.642,.094,.069,.024,iron)
    block(u,0,2.737,.094,.084,.023,alloy,480)
  }
  for(const h of [z,z+.415])block(0,0,h,2.674,.151,.033,alloy,480)
  block(0,0,z+.031,2.648,.128,.39,seal)
  for(const s of [-1,1])block(s*1.318,0,z+.032,.029,.149,.384,alloy,480)
  front(0,-.069,z+.036,2.597,.374,base)
  for(const h of [z+.042,z+.399])front(0,-.071,h,2.586,.004,iron)
  for(const u of [-.54,.875]){
    front(u,-.071,z+.043,.007,.356,[.61,.64,.59])
    front(u+.008,-.071,z+.043,.006,.356,seal)
  }
  type('Gate',[-1.147,-.072,z+.271],.073,milk,.24,{tracking:.005})
  type(label,[-1.147,-.072,z+.17],.049,milk,.226,{font:'regular'})
  type(String(gate),[-.779,-.072,z+.229],.26,number,.382,{tracking:.019})
  type('AMSTERDAM',[.168,-.072,z+.282],.123,milk,1.25,{tracking:.051})
  type('VS 447',[.165,-.072,z+.121],.071,number,.711)
  // A die-cut departure pictogram. The wings sweep back toward
  // the tail, and the ellipse at the front tapers into the fuselage.
  const a=.425,cos=Math.cos(a),sin=Math.sin(a)
  const vertex=(x,h)=>api.vert(point([1.077+x*cos-h*sin,-.073,z+.238+x*sin+h*cos]),
    axis([0,-1,0]),21,0,0,milk)
  let last
  for(const [x,r] of [[-.141,.004],[-.117,.009],[-.041,.014],[.091,.014],[.116,.013],[.129,.01],[.136,.003]]){
    const k=vertex(x,-r)
    vertex(x,r)
    if(last!=null)api.quad(last,last+1,k,k+1)
    last=k
  }
  for(const s of [-1,1]){
    api.quad(vertex(-.018,.011*s),vertex(.038,.011*s),vertex(-.081,.128*s),vertex(-.056,.128*s))
    api.quad(vertex(-.128,.006*s),vertex(-.099,.006*s),vertex(-.142,.052*s),vertex(-.128,.052*s))
  }
  for(const u of [-1.262,1.262])for(const h of [.066,.378])front(u,-.072,z+h,.009,.009,iron)
  for(let i=0;i<12;i++)
    face([-.363+i*.063,-.043,z-.001],[.009,0,0],[0,.076,0],[0,0,-1],seal,20)
}

export function boardingDoors(room,api){
  const {B,A,scheme}=room.custom
  const {block,front,tube}=frame(api,B,0,0)
  const {skin}=airlineColors[scheme]
  const enamel=skin.map((v,i)=>v*(i===2?1.21:1))
  const n=[0,-1,0]
  // Deep, black weather seals behind satin aluminium framing.
  for(const s of [-1,1]){
    const x=s*.642,m=s<0?89:90,mat=s<0?506:507
    const piece=(u,z,w,h,c,v=18.713,t=.067)=>block(x+u,v,z,w,t,h,c,m)
    const decal=(u,z,w,h,c,v=18.67)=>front(x+u,v,z,w,h,c,m)
    const type=(text,u,z,size,c,maxWidth,y=18.665,font='bold')=>
      api.letter(text,[B+x+u,y,z],n,size,c,maxWidth,{emissive:true,font,material:mat,tracking:.044})
    piece(0,.026,1.271,.844,enamel,18.717,.039)
    piece(0,.028,1.268,.181,alloy,18.717,.084)
    piece(0,.209,1.279,.011,iron,18.717,.083)
    piece(0,.838,1.28,.083,alloy,18.711,.093)
    piece(0,2.126,1.281,.083,alloy,18.711,.093)
    for(const side of [-1,1]){
      const u=side*.603
      piece(u,.023,.071,2.185,alloy,18.716,.099)
      piece(side*.565,.218,.019,1.917,seal,18.716,.068)
      piece(side*.583,.232,.006,1.87,iron,18.665,.004)
      piece(side*.626,.03,.004,2.178,[.455,.46,.463],18.665,.005)
      for(const h of [.073,.173,.859,2.169])decal(side*.596,h,.008,.008,seal,18.664)
      for(const h of [.134,.846,2.157])decal(side*.521,h,.008,.008,seal,18.664)
    }
    for(const z of [.925,2.112])piece(0,z-.01,1.131,.02,seal,18.709,.059)
    piece(-s*.637,.031,.011,2.179,seal,18.682,.047)
    // The pane is alpha-composited with the actual bridge behind it.
    // The circumferential shadow is on the pane side of the gasket.
    let index
    for(const j of [0,1])for(const i of [0,1])
      index=api.vert([B+x+(i-.5)*1.13,18.708,.913+j*1.215],n,m+2,i,j,[.064,.093,.092])
    api.decal(index-3,index-2,index-1,index)
    // Screen-printed warning strip with two clear hairlines. The upper
    // bilingual labels are laminated to the glass, clear of the stiles.
    decal(0,1.255,1.11,.048,[.791,.522,.068],18.704)
    decal(0,1.313,1.11,.009,[.793,.777,.656],18.704)
    decal(0,1.235,1.11,.009,[.793,.777,.656],18.704)
    const u=-s*.241
    decal(u,1.405,.421,.139,[.513,.487,.38],18.702)
    decal(u,1.416,.397,.116,ink,18.701)
    decal(u,1.42,.389,.108,[.483,.431,.273],18.7)
    type('Automatic door',u,1.493,.034,ink,.348,18.698)
    type(['Porte automatique','Porta automatica','Automatische Tür'][scheme],u,1.449,.021,ink,.338,18.698,'regular')
    type(s<0?'←':'→',s*.194,1.474,.084,milk,.221,18.698)
  }

  // A removable cover over the trolley race, separate drive housing
  // and a narrow blade shadow against the terminal's wall panelling.
  block(0,18.8,2.203,5.55,.208,.18,iron,480)
  block(0,18.647,2.208,5.49,.114,.178,alloy,480)
  front(0,18.588,2.217,5.483,.009,seal)
  front(0,18.588,2.365,5.48,.006,seal)
  for(const s of [-1,1]){
    block(s*2.744,18.732,2.208,.051,.267,.18,iron)
    block(s*1.322,18.844,.003,.085,.137,2.202,alloy,480)
    for(const u of [1.435,2.102,2.635])for(const z of [2.251,2.341])front(s*u,18.586,z,.012,.012,iron)
  }
  block(0,18.546,2.149,.292,.126,.097,seal,485,.012)
  block(0,18.474,2.14,.186,.039,.077,iron,480,.011)
  front(0,18.453,2.153,.143,.049,rubberColor)
  front(0,18.452,2.157,.041,.009,green,21)

  // Ramped overlapping sill plates at both ends of each sleeve.
  for(const y of [18.71,19.34,33,33.78,47.79]){
    const x=y>40?A:B,w=y<20||y>40?2.54:3.17
    api.box(x-w/2,y-.085,.001,x+w/2,y+.085,.009,480,4,alloy)
    for(const t of [-.057,-.039,.039,.057])
      api.face([x-w/2,y+t,.0096],[w,0,0],[0,.0055,0],[0,0,1],485,4,iron)
  }
}
const rubberColor=[.013,.044,.038]
