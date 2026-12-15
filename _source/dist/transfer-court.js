import {airlineColors,frame,airportPrint,contactPatch} from './terminal-fit.js'
import {valise} from './baggage.js'
import {gateMarker} from './gate.js'
import {publicPhone} from './public-phone.js'

const sides=[-1,1]
const alloy=[.313,.349,.351],seal=[.018,.022,.023],trim=[.083,.088,.084]
const ivory=[.81,.793,.719],brass=[.527,.312,.101]
const claims=['Left Luggage','Oversize','Air Freight','Baggage']
const desks=['Lost Property','Rail Tickets','Post Office','Exchange']
const accent=[[.031,.104,.137],[.113,.035,.027],[.131,.079,.049],[.021,.096,.063]]

function motor(api,mode,draw){
  api.articulate(draw,(v,i)=>{
    const m=v[i+6]
    // The case emerges from under the hood into the belt's strip light.
    if(mode===1&&m===489){
      v[i+9]*=2.31
      v[i+10]*=1.81
      v[i+11]*=1.39
    }
    v[i+6]=m===129?1011:1010
    if(m!==129){v[i+7]=m;v[i+8]=mode}
  })
}

// A band of coin-operated left-luggage lockers lining the ticket subway.
// Numbering continues around the corner, including the jammed doors.
function store(api,x,y,yaw,edition,start){
  const f=frame(api,x,y,0,yaw)
  const {block,front,type}=f
  const blue=accent[edition]
  block(0,-.259,.006,1.917,.493,2.096,trim)
  block(0,-.487,1.949,1.932,.146,.149,blue)
  type('Luggage  '+start+' – '+(start+11),[0,-.562,2.022],.074,ivory,1.504,{tracking:.048})
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const a=-.7125+i*.475,h=.105+j*.611,key=start+3*i+2-j
    front(a,-.509,h,.463,.594,(key*17)%29<2?blue:[.468,.451,.392])
    front(a+.151,-.511,h+.18,.073,.203,alloy,480)
    front(a+.151,-.513,h+.213,.036,.103,seal)
    front(a+.151,-.515,h+.351,.038,.009,seal)
    front(a-.116,-.511,h+.461,.134,.071,seal)
    type(String(key),[a-.116,-.513,h+.496],.04,ivory,.118)
    if(key%16===2){
      block(a+.146,-.542,h+.26,.047,.061,.021,brass)
      block(a+.146,-.577,h+.179,.059,.013,.102,[.639,.119,.028])
    }
  }
}

// The machine has a real opening. Only the final suitcase is motorised,
// with its stamped label and shoe shadow attached on the same tape clock.
function reclaim(api,c){
  const {claim:x,edition}=c.journey
  const f=frame(api,x,8.116,0)
  const {block,front,top,type,tube}=f
  const {stripe,shell}=airlineColors[c.scheme],body=accent[edition]
  contactPatch(api,f.point,0,.034,.0018,3.816,1.687,.437,.21)
  block(0,.166,.027,3.273,1.185,.594,body)
  block(0,.196,.627,3.328,1.153,.071,alloy,480)
  block(0,.099,.699,3.247,.842,.034,seal,485)
  for(let i=0;i<11;i++){
    const a=(i-5)*.29
    top(a,.098,.734,.282,.812,i%2?trim:[.067,.073,.074],485)
    top(a-.129,.098,.735,.009,.812,seal)
  }
  for(const k of sides){
    block(0,.101+.433*k,.664,3.366,.056,.138,alloy,480)
    block(0,.101+.436*k,.802,3.372,.039,.016,seal)
    block(1.503*k,.093,.671,.059,.881,.122,alloy,480)
    tube([1.51*k,-.344,.762],[1.51*k,.561,.762],.043,trim,485)
    block(k*1.522,.669,.692,.122,.21,1.386,alloy,480)
    for(const u of [-.068,.068])front(k*1.462+u,-.43,.416,.047,.123,brass,480)
  }
  for(const z of [.105,.547])front(0,-.43,z,3.272,.026,stripe)
  for(let i=0;i<24;i++)front(1.217-i*.071,-.43,.211,.048,.174,trim)
  block(0,.692,.788,3.22,.053,1.263,trim)
  for(let i=-7;i<=7;i++)block(i*.206,.659,.804,.194,.031,1.224,i%2===0?body:seal,485)
  // The mouth faces along the belt. Leave a through slot on the right.
  block(-1.101,-.409,.697,1.031,.173,.977,shell)
  block(-1.101,.069,1.507,1.031,1.223,.182,alloy,480)
  front(-1.101,-.498,.747,.944,.879,body)
  front(-1.101,-.501,.819,.72,.194,[.413,.405,.356])
  type('KEEP CLEAR',[-1.101,-.505,.914],.067,seal,.652,{tracking:.033})
  for(let i=0;i<6;i++)front(-1.101,-.502,1.179+i*.062,.652,.032,seal)
  block(0,.297,1.991,3.247,1.075,.348,body)
  block(0,-.219,1.958,3.289,.078,.036,alloy,480)
  front(0,-.244,2.303,3.247,.027,stripe)
  type(claims[edition],[-.316,-.246,2.153],.191,ivory,2.229,{tracking:.039})
  type(String(c.gate),[1.14,-.246,2.154],.207,[1.74,.844,.151],.453)
  block(.41,-.133,1.938,1.918,.139,.046,[1.479,1.47,1.143],21)
  block(-.195,.597,1.64,.471,.113,.162,seal)
  const bag=()=>{
    valise(api,x-1.092,8.189,.735,-.128,c.scheme)
    const a=frame(api,x-1.092,8.189,.735,-.128)
    a.tube([.046,0,.521],[.142,-.155,.423],.006,brass,480,6)
    a.front(.142,-.156,.202,.097,.231,[.91,.438,.047])
    a.type('AMS',[.142,-.159,.372],.032,seal,.088)
    for(let i=0;i<5;i++)a.front(.142,-.159,.239+.016*i,.078,.008,trim)
  }
  const lamp=()=>block(-.195,.535,1.671,.433,.021,.089,[1.688,.357,.073],21)
  if(c.background?.kind==='wheelSkip'){
    motor(api,1,()=>{bag();lamp()})
  }else{
    valise(api,x+.414,8.189,.735,-.128,c.scheme)
    block(-.195,.535,1.671,.433,.021,.089,[.16,.031,.012],481)
  }
}

function bureau(api,c){
  const {office:x,officeWidth:w,edition,back}=c.journey
  if(back==='straight')return
  const y=39.957
  const f=frame(api,x,y,0)
  const {skin,wood,shell}=airlineColors[c.scheme],paint=accent[edition]
  const depth=6.132
  contactPatch(api,f.point,0,0,.0019,w+1.146,depth+1.112,.39,.143)
  f.block(0,0,0,w,depth,.931,paint)
  f.block(0,0,.904,w-.432,depth-.278,1.36,seal)
  f.block(0,0,2.2,w+.071,depth+.089,.242,paint)
  f.block(0,0,2.438,w,depth,.132,alloy,480)
  for(const s of sides){
    const front=frame(api,x,y+s*depth*.5,0,s<0?0:Math.PI)
    front.block(0,.128,.924,w-.011,.243,1.283,shell)
    front.front(0,.003,1.104,w-.274,.942,paint)
    front.type(desks[edition],[0,0,1.761],.186,ivory,w-.735)
    front.type('C L O S E D',[0,-.001,1.331],.106,[1.19,.64,.183],w-.9)
    front.block(0,-.051,.873,w,.118,.077,alloy,480)
    const g=frame(api,x+s*w/2,y,0,-Math.PI*.5*s)
    const {block,type}=g
    block(0,-.048,.913,depth,.31,.047,wood,482)
    block(0,-.171,.956,depth,.049,.017,brass,480)
    for(let i=-2;i<=2;i++){
      const u=i*1.19
      for(const a of [-.581,.581])block(u+a,.023,.964,.039,.166,1.246,alloy,480)
      block(u,.099,.969,1.104,.136,1.243,i%2?trim:skin)
      for(let j=0;j<9;j++)g.front(u,.021,1.127+.104*j,1.079,.023,i%2?shell:alloy)
      if(i%2){
        g.front(u,-.021,1.383,.71,.39,[.322,.318,.264])
        type('Please use',[u,-.023,1.661],.061,seal,.553)
        type('next window',[u,-.023,1.531],.069,seal,.583)
      }else{
        block(u,-.084,1.045,.413,.147,.032,alloy,480)
        block(u,.013,1.029,.23,.041,.074,brass,480)
      }
      if(c.background?.kind==='counterShutter'&&s===c.dir&&(i===s||i===0)){
        block(u,-.016,2.148,1.162,.151,.092,trim)
        motor(api,i===s?2:3,()=>{
          for(let j=0;j<11;j++){
            const h=1.042+j*.101
            g.front(u,-.069,h,1.109,.098,alloy,480)
            g.front(u,-.067,h+.098,1.109,.004,seal)
          }
          block(u,-.071,.964,1.113,.054,.081,trim,480)
          block(u,-.106,.977,.247,.014,.049,brass,480)
        })
      }
      type('0'+(i+3),[u,-.049,2.312],.119,ivory,.279)
    }
    type(desks[edition],[0,-.004,.554],.242,ivory,3.263,{tracking:.076})
    g.front(0,-.004,.205,depth,.023,brass)
  }
  if(back==='exchange')backPassage(api,c)
}

function backPassage(api,c){
  const {siding:x,edition}=c.journey,v=c.dir
  const g=frame(api,x,35.442,0,-v*Math.PI/2)
  const {block,front,type}=g
  block(0,-.112,.023,2.618,.173,2.473,seal)
  for(const s of sides){
    block(s*1.176,-.178,.017,.253,.159,2.457,alloy,480)
    block(s*.482,-.214,.026,.954,.071,2.164,trim,480)
    front(s*.487,-.253,.091,.861,2.005,[.254,.248,.213],480)
    for(const z of [.224,.907,1.411])front(.482*s,-.259,z,.937,.028,seal)
    front(.482*s,-.257,.029,.919,.167,alloy,480)
  }
  front(1.179,-.261,.936,.133,.462,seal)
  for(const h of [1.053,1.231])front(1.181,-.264,h,.071,.073,brass,480)
  block(0,-.199,2.212,2.114,.147,.25,accent[edition])
  type('Staff only',[0,-.277,2.339],.118,ivory,1.426,{tracking:.04})
  // Only Amsterdam still has a gate at the head of the passage.
  const h=frame(api,c.B-v*6.68,33.889,.739,Math.PI)
  h.block(0,0,0,1.848,.152,1.483,alloy,480)
  h.front(0,-.079,.053,1.747,1.381,seal)
  h.type('Connections',[0,-.083,1.247],.147,ivory,1.381,{tracking:.038})
  for(const [i,name] of ['PARIS','BRUSSELS','AMSTERDAM','MADRID','LONDON'].entries()){
    const z=.968-i*.174
    h.front(0,-.084,z-.073,1.625,.151,i%2?trim:accent[edition])
    h.type(name,[-.262,-.087,z],.083,ivory,.861)
    h.type(i===2?String(c.gate):'-',[.489,-.088,z],.099,[1.57,.71,.084],.229)
  }
}

// A real return and two glazed sleeves, with the phone attached to the
// outer jamb. Its cord and the sill are outside the passenger line.
function bridgeLounge(api,c){
  const {sleeve:w}=c.journey
  if(!w)return
  const x=c.B-c.dir*(1.61+w/2)
  for(const s of sides){
    const y=s<0?23.49:29.69
    const f=frame(api,x,y,0,s<0?Math.PI:0)
    const {point,block,axis}=f
    block(0,0,0,w+.233,.123,2.76,trim)
    block(0,-.071,.091,w+.114,.032,2.561,[.392,.397,.376])
    block(0,-.095,.729,w+.124,.022,.073,alloy,480)
    block(0,-.091,2.513,w+.152,.112,.116,seal)
    for(let i=-2;i<=2;i++)block(i*w*.2,-.091,.096,.013,.018,2.411,seal)
    const size=Math.min(.966,.37*w),u=(s>0?-.218:0)*w
    block(u,-.113,.868,size+.081,.061,size/.687+.076,alloy,480)
    airportPrint(api,s>0?0:2,point([u-size/2,-.146,.902+size/.687]),axis([size,0,0]),[0,0,-size/.687],axis([0,-1,0]))
    if(s>0){
      const X=.226*w
      publicPhone(api,x+X,y-.117,0,0,-1,{type:'shelf',legend:'City line',detail:0})
      block(X,-.199,2.171,.356,.197,.143,trim)
      const lamp=()=>block(X,-.301,2.198,.284,.029,.076,[1.891,.347,.037],21)
      if(c.background?.kind==='busyLine')motor(api,4,lamp)
      else block(X,-.301,2.198,.284,.029,.076,[.182,.066,.037])
    }
  }
}

// A raised roof with clerestory lights, steel trusses and pendants. In
// the displaced version the room above opens downward onto this one.
function clerestory(api,c,{x,d,width:w,roof:H,flip,side,pendants}){
  const f=frame(api,x,d,0)
  const {block,tube}=f
  const {skin,shell}=airlineColors[c.scheme]
  const lining=shell.map(k=>k*.54)
  const end=15.27,start=5.06,height=H-2.76,span=end-start,mid=(end+start)/2
  for(const s of sides){
    const u=s*w
    block(u+s*.059,mid,2.756,.127,span,height+.02,trim)
    block(u,mid,2.691,.203,span,.163,skin)
    block(0,s<0?start-.043:end+.043,2.751,w*2+.227,.097,height+.016,[.39,.421,.409])
    for(const z of [2.876,H-1.95,H-.163])block(u-s*.064,mid,z,.16,span,.124,alloy,480)
    for(let i=0;i<8;i++){
      const y=start+(i+.5)*span/8
      const light=(s===-c.dir&&i%4!==2)?[.733,.665,.41]:[.065,.123,.146]
      block(u-s*.033,y,H-1.834,.054,span/8-.048,1.624,light,21)
      block(u-s*.037,y,2.882,.083,span/8-.063,Math.max(.031,H-4.839),lining)
    }
  }
  if(!flip){
    // The clerks' gallery overlooks the banks. Blinds on adjoining
    // panes stop at different heights. One light has been left on.
    const top=Math.min(5.347,H-.11),sill=3.329
    const g=frame(api,x,d+end-.049,0)
    const count=Math.ceil(1.274*w),pitch=2*w/count
    g.block(0,0,sill,2*w,.053,top-sill,seal)
    for(let i=0;i<count;i++){
      const u=-w+pitch*(i+.5)
      const high=.48+.28*Math.sin(3*i+.19*c.gate)
      const light=(i*37+c.gate)%9<2
      g.front(u,-.034,sill+.073,pitch-.069,top-sill-.147,
        light?[.414,.402,.337]:[.051,.087,.094],21)
      g.block(u,-.043,top-high,pitch-.082,.029,high-.038,light?shell:trim)
      for(let j=0;j<4;j++)g.front(u,-.064,top-high+.091*j,pitch-.077,.013,seal)
      g.block(u,-.074,sill+.111,pitch-.082,.049,.154,trim)
    }
    g.block(0,-.047,sill-.073,2*w,.209,.126,alloy,480)
    g.block(0,-.019,2.786,2*w,.061,.48,accent[c.journey.edition])
    g.type('Gate  '+c.gate,[0,-.053,3.023],.267,ivory,2.873,{tracking:.064})
    for(const s of sides){
      const span=w-1.62
      g.front(s*(w-.5*span),-.055,2.951,span,.049,brass)
      g.front(s*(w-.5*span),-.055,3.041,span,.018,ivory)
    }
  }
  for(const y of [8.352,12.351]){
    const z=H-.686
    block(0,y,z,w*2,.101,.114,alloy,480)
    block(0,y,z+.47,w*2,.101,.133,trim)
    for(let i=0;i<8;i++){
      const u=-w+i*w*.25
      tube([u,y,z+.074+(i%2)*.437],[u+w*.25,y,z+.074+((i+1)%2)*.437],.037,alloy,480,5)
    }
  }
  for(const {u,y,size} of pendants){
    for(const s of sides){
      const a=u+s*size*.377
      tube([a,y,3.483],[a,y,H-.686],.014,seal,480,5)
    }
    block(u,y,3.417,size+.057,.258,.114,trim)
    block(u,y,3.391,size+.09,.287,.061,alloy,480)
    block(u,y,3.358,size,.239,.036,[1.391,1.563,1.492],21)
  }
  if(!flip)return
  // Rotate through the aisle as one rigid assembly, including normals.
  // In a wider void the seats can stand on the walls instead.
  api.articulate(()=>{
    const g=frame(api,x,d+end-.34,0)
    g.block(0,.113,0,2.867,.251,2.76,skin)
    g.block(0,-.023,.014,2.52,.047,2.239,seal)
    g.block(0,-.048,.028,.059,.067,2.166,alloy,480)
    for(const s of sides){
      g.block(s*.631,-.062,.749,1.141,.017,1.314,[.106,.184,.186])
      g.block(s*.633,-.073,1.137,1.144,.036,.046,shell)
      for(let n=0;n<(side?2:3);n++){
        const u=(.382+n*.653)*s
        g.block(u,-1.764,.435,.603,.576,.138,skin)
        g.block(u,-1.525,.558,.601,.116,.474,skin)
        g.block(u,-1.776,0,.087,.069,.434,alloy,480)
      }
    }
    gateMarker(api,x,d+end-.54,c)
  },(v,i)=>{
    if(side){
      const u=v[i]-x,n=v[i+3]
      v[i]=x+side*(w-v[i+2])
      v[i+2]=(H+2.76)/2+side*u
      v[i+3]=-side*v[i+5]
      v[i+5]=side*n
    }else{
      v[i]=2*x-v[i]
      v[i+2]=H-v[i+2]
      v[i+3]*=-1
      v[i+5]*=-1
    }
  })
}

export function transferCourt(room,api){
  const c=room.custom
  for(const [i,p] of c.journey.lockers.entries())store(api,p.x,p.y,0,c.journey.edition,1+i*12)
  for(const [i,x] of c.journey.posters.entries()){
    const f=frame(api,x,5.048,.628,Math.PI)
    f.block(0,0,0,1.061,.134,1.544,alloy,480)
    f.front(0,-.068,.026,1.01,1.492,seal)
    airportPrint(api,[0,2,1][i%3],f.point([-.487,-.07,1.482]),f.axis([.974,0,0]),[0,0,-1.418],[0,1,0])
  }
  reclaim(api,c)
  bureau(api,c)
  bridgeLounge(api,c)
  for(const loft of c.journey.lofts)clerestory(api,c,loft)
}
