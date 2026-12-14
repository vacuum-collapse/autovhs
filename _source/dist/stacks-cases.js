import {readingVolumes,readingCabinet,readingShelf} from './library-fittings.js'

const {PI,max,min,abs,sin,cos,floor}=Math
const TAU=2*PI,pair=[-1,1]
const front=[0,-1,0],up=[0,0,1]
const coal=[.024,.027,.026],rubber=[.042,.039,.037],iron=[.078,.077,.068]
const steel=[.234,.241,.237],zinc=[.598,.591,.573],brass=[.498,.307,.121]
const oxide=[.344,.031,.023],plastic=[.708,.623,.314],stock=[.397,.279,.178]
const blue=[.093,.138,.176],wheat=[.479,.343,.142],ivory=[.786,.752,.699]
const dark=[.143,.074,.036],wood=[.294,.158,.067],chalk=[.588,.576,.517]
const paint=[[.746,.529,.069],[.149,.233,.294],[.33,.342,.251],[.584,.562,.481]]

function wheel(g,q){
  const {rod,block,disc,screw}=g,R=.248,n=29,m=6
  // Shallow knurling on the rear quadrant of the bakelite grip.
  const phi=q.index*1.611+.361
  const L=g.lit([0,-.093,0],front,coal)
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    const a=TAU*i/n,b=TAU*j/m,r=.018+.0022*(i%2)*max(0,sin(b))
    const A=cos(a),B=sin(a),C=cos(b),D=sin(b)
    const v=[A*C,D,B*C]
    const p=[A*(R+r*C),-.091+D*r,B*(R+r*C)]
    const idx=g.vertex(p,v,771,i/n,j/m,coal,1,g.paint(L,[1,1,1],.914+.31*B*C))
    if(i&&j)g.api.quad(idx-m-2,idx-m-1,idx-1,idx)
  }
  rod([0,.021,0],[0,-.064,0],.061,zinc,43,13)
  rod([0,-.058,0],[0,-.119,0],.052,rubber,771,15)
  disc(0,-.121,0,.052,rubber,771,18)
  disc(0,-.122,0,.043,brass,31,16)
  disc(0,-.123,0,.036,chalk,772,17)
  g.label('RBC',0,-.124,0,.016,iron,.054,{tracking:.126})
  for(let j=0;j<3;j++){
    const a=phi+j*TAU/3,x=R*cos(a),z=R*sin(a)
    rod([0,-.089,0],[x,-.089,z],.016,coal,771,8)
    if(j)continue
    rod([x,-.117,z],[x,-.219,z],.017,coal,771,9)
    rod([x,-.104,z],[x,-.126,z],.027,steel,43,9)
    rod([x,-.15,z],[x,-.22,z],.026,rubber,771,12)
    disc(x,-.221,z,.026,coal,771,12)
    disc(x,-.223,z,.011,zinc,43,8)
  }
}

function archiveEnd(g,q){
  const {block,card}=g,w=q.width,L=q.length,h=2.134
  const side=q.endFace
  const usable=L-.286,n=max(2,floor(usable/.914)),bay=usable/n
  // The face next to a displaced carriage is a fully occupied depth.
  // Leave the opening between carriers empty all the way to the back.
  const f=g.rel(side*(w*.5-.321),L*.5,0,-side*PI*.5)
  f.block(0,.053,h*.493,usable,.046,h-.151,steel,772)
  for(let i=0;i<=n;i++){
    const u=bay*(i-.5*n)
    f.block(u,-.151,1.091,.028,.37,1.928,steel,772)
    if(i===n)break
    for(let j=0;j<5;j++){
      const z=.141+.372*j
      f.block(u+.5*bay,-.141,z,bay,.359,.027,steel,772)
      if(g.profile.clutter<.041&&j!==3)continue
      const count=bay>.901?3:2
      for(let k=0;k<count;k++){
        const v=u+.03+(k+.5)*(bay-.06)/count
        const l=(bay-.082)/count-.019,key=i*331+j*19+k+q.index
        const old=key%5?stock:chalk
        f.block(v,-.157,z+.164,l,.31,.294,old,20)
        f.card(v,-.316,z+.276,l+.012,.071,old,20)
        f.card(v,-.319,z+.211,.086,.026,coal)
        if(key%3)f.card(v,-.317,z+.102,l*.64,.103,ivory)
      }
    }
  }
}

function compact(g,q){
  const {block,card,rod,disc,label}=g,w=q.width,L=q.length
  const dye=paint[g.c.mode]
  const plain=q.index%5===3
  const offset=q.open?-q.endFace*.182:0,m=(w-.049)*.5
  g.spot(0,-.072,.002,w+.121,.639)
  block(0,L*.5,.087,w-.016,L,.16,coal,44)
  block(offset,L*.5,1.098,w-.031-(q.open?.35:0),L-.173,1.891,steel,772)
  if(q.open)archiveEnd(g,q)
  block(0,.033,1.126,w,.072,2.053,dye,772,.007)
  const l=.5*w-.029
  g.surface([-l,-.006,.118],[l,-.006,.118],[-l,-.006,2.138],[l,-.006,2.138],
    front,784,dye,.242,(p,u,v)=>.729+.271*min(1,min(min(u,1-u)*7,v*11)),
    p=>[2*q.index+p[0],p[2]-.997])
  for(const s of pair){
    block(m*s,-.011,1.117,.03,.021,2.019,dye,772)
    block(m*s,-.018,.146,.039,.064,.053,zinc,43)
    block(s*w*.5,.141,.064,.021,.671,.112,coal,771)
  }
  block(0,.126,.112,w+.004,.379,.189,coal,772)
  block(0,-.051,.119,w+.007,.058,.176,rubber,772)
  const x=-w*.217,A=q.stamp
  block(x,-.018,1.701,.234,.021,.278,zinc,43)
  card(x,-.031,1.701,.221,.267,ivory)
  const dye2=plain?blue:oxide
  card(x,-.032,1.781,.212,.059,dye2)
  label('REFERENCE',x,-.033,1.782,.021,ivory,.192,{tracking:.143})
  label('R'+(q.index+1),x,-.033,1.701,.048,coal,.19)
  label(A+' – '+(A+31),x,-.033,1.625,.029,coal,.181)
  g.glaze(x,-.037,1.701,.227,.268)
  block(.21*w,-.016,1.947,.121,.019,.053,zinc,43)
  label('A 174',.21*w,-.029,1.947,.023,coal,.104)
  const Z=.997
  wheel(g.rel(0,-.012,Z),q)
  block(0,-.021,.651,.121,.061,.092,iron,772,.004)
  for(const side of pair)disc(side*.027,-.054,.653,.019,side===q.side?oxide:blue,772,9)
  if(plain){
    // A projecting bay letter above the wheel is readable along the run.
    block(-m,.003,1.927,.022,.349,.124,steel,772)
    for(const s of pair){
      const f=g.rel(-m+.0122*s,-.116,1.924,-s*PI*.5)
      f.card(0,0,0,.11,.103,chalk,20)
      f.label(String.fromCharCode(65+q.index),0,-.002,0,.063,coal,.082)
    }
  }
}


// Issued in the borough's local-history series. The case mark is
// mounted on the convex centre of the binding and follows a tipped book.
const titles=['BATHS','RIVERDALE','GAZETTEER','MILLS','THE BRIDGE','CIVIC YEAR','WARDS',
  'TRAMWAYS','WRITERS','MINUTES','PRESS','DIRECTORY','BOROUGH','NORTHGATE','TOWN PLAN',
  'ECHO','REGISTER','ALMANAC','RATES','RIVERSIDE','GASWORKS','CATALOGUE','WARD 6']
const labels=[[.073,.115,.084],[.168,.036,.027],[.038,.052,.086],[.118,.074,.033]]
function binder(f,id,l,y,z,dx,dz,tip,vertical,w,h){
  if(id%7>1)return
  const p=(u,v)=>[l+u*dx-tip*v,y-.00086,z+v*vertical+dz*u]
  const tag=labels[(id>>4)%4],foil=id%3?[.812,.624,.341]:ivory
  const a=.273,b=.837
  f.surface(p(.152,a),p(.848,a),p(.152,b),p(.848,b),front,30,tag,1)
  const [X,Y,Z]=p(.5,.554)
  const title=titles[id%titles.length]
  f.label(title,X,Y-.00077,Z,min(.016,.407*w),foil,.494*h,
    {font:id%2?'serif':'bold',tracking:.069,up:[dx/w,0,dz/w]})
}

// The oversize local-history volumes are too deep to store upright.
// A 257 mm pocket can carry the largest, slightly skewed, lower volume.
// Smaller books lie on its boards, each centre well inside the one below.
function folios(f,id,key){
  const count=1+floor((.73+3.46*f.profile.clutter)*((key%827)/827))
  const slack=f.profile.disorder
  const W=.191+.024*((key>>9)%23)/23,T=.216+.038*(key%11)/11
  let z=0
  f.spot(0,0,.001,W+.049,T+.044)
  if(key%9===1){
    // Buckram document case. Its loose lid overhangs the tray by 3 mm.
    const h=.065+.018*count
    const dye=key%2?chalk:stock
    f.block(0,0,h*.5,W,T,h,dye,20)
    f.block(0,0,h-.006,W+.006,T+.006,.021,dye,20)
    f.card(0,-T*.5-.001,h*.46,W*.681,.039,ivory)
    f.label('R  /  '+String(id+416),0,-T*.5-.002,h*.46,.017,coal,W*.547)
    return
  }
  for(let i=0;i<count;i++){
    const seed=id*17.314+i*23.6
    const a=sin(seed)
    const w=W-i*.006,t=T-i*.008
    const dye=labels[(key+i)%4],h=.034+.012*a
    const q=f.rel(.004*slack*a,.005*slack*cos(seed),z,.073*slack*a)
    q.block(0,0,h*.5,w,t,h,dye,30)
    if((key+i*7)%11<6){
      const edge=key%3?ivory:chalk
      q.card(0,-t*.5-.001,h*.5,w-.019,h-.006,edge)
      q.block(-w*.5+.006,0,h*.5,.014,t+.006,h,dye,30)
    }else{
      const gold=[.772,.562,.224]
      for(const side of pair)q.card(side*w*.387,-t*.5-.001,.5*h,.003,.924*h,gold)
      q.label(titles[(id+7*i)%titles.length],0,-t*.5-.001,.51*h,.415*h,gold,w*.571,
        {font:'serif',tracking:.093})
    }
    if(i===count-1){
      q.rect(0,.026,h+.0003,w*.418,.033,ivory)
      q.label('R  /  '+String(id+416),0,.026,h+.001,.011,coal,w*.374,
        {normal:up,top:[0,1,0],font:'serif'})
    }
    z+=h
  }
}

// Pierced iron brackets. A flat leaf with a rolled central bead occurs
// at alternate shelf ends, opening space between the next two bays.
function scroll(f,w,z,slot,last){
  const y=-.381,h=z+.021
  for(const s of pair){
    if(s<0&&slot>0)continue
    const U=s*w*.5
    f.rod([U,y,h],[U,y+.345,h],.009,iron,771,6)
    const face=[-s,0,0]
    for(let j=0;j<3;j++){
      const W=j===1?.061:.043,H=j===1?.162:.104
      const Y=y+.063+.101*j
      const L=f.lit([U,Y,h+.045],face,iron)
      for(let i=0;i<=12;i++){
        const a=i*TAU/12
        const reach=.234+.766*abs(sin(a*.5))
        const b=W*sin(a)*reach,c=H*.5*(1-cos(a))
        f.vertex([U,Y+b,h+c],face,771,0,0,iron,1,L)
        const k=f.vertex([U,Y+b*.714,h+c*.927],face,771,0,0,iron,1,L)
        if(i)f.api.quad(k-3,k-2,k-1,k)
      }
    }
    f.rod([U,y+.166,h],[U,y+.166,h+.131],.0054,iron,771,5)
    if(slot===0||last){
      f.rod([U,y-.013,h-.029],[U,y-.013,h+.034],.021,iron,771,7)
      f.rod([U,y-.019,h+.032],[U,y-.019,h+.059],.012,brass,31,7)
    }
  }
}


function wallBooks(g,q){
  const {block,card,label,palette:P}=g
  const {i,width:w,occupied,detail,salt,kind}=q
  const ironCase=kind==='iron'
  const finish=ironCase?iron:chalk
  const W=w-.064,H=2.033
  block(0,-.19,.079,w-.018,.384,.157,ironCase?dark:steel,772)
  g.panel(0,-.014,H*.5,w,H,ironCase?wood:grey,ironCase?242:772,.53)
  block(0,-.189,H+.041,w-.009,.388,.092,finish,772)
  for(const s of pair){
    const x=(w-.028)*.5*s
    if(ironCase)block(x,-.041,H*.5,.026,.067,H,finish,771)
    else block(x,-.184,H*.5,.025,.365,H,finish,772)
    block(x,-.37,H*.5,.038,.038,H-.014,finish,ironCase?771:772)
    if(detail>1&&!ironCase){
      for(let j=0;j<39;j++)g.card(x,-.394,.173+j*.0462,.011,.022,iron,20)
    }
  }
  const pitch=.366
  for(let j=0;j<=5;j++){
    const z=.181+j*pitch
    block(0,-.207,z,W+.011,.374,.031,ironCase?wood:chalk,ironCase?242:772)
    if(!ironCase&&j<5&&detail){
      card(-.144*w,-.397,z,.274,.027,plastic)
      if(detail>1&&j%2){
        label(j%3?'LOCAL HISTORY':'GEOGRAPHY',-.144*w,-.398,z,.012,blackInk,.244)
      }
    }
    if(ironCase&&detail&&j<5)scroll(g,w,z,q.slot,q.slot===q.count-1)
    if(j===5||!occupied)continue
    const fill=min(.996,.54+.376*g.profile.clutter+.08*salt+.074*sin(21*i+j*4.3))
    const id=i*11+j
    const key=(Math.imul(id+1,0xc2831751)^floor(0x7fffffff*salt))>>>1
    const turn=(j+floor(salt*5))%5
    const reserved=g.profile.clutter>.234&&detail&&W>.754&&(turn===0||turn===2)?.257:0
    const end=key%2?1:-1
    const mark=ironCase||detail>1?binder:null
    const bay=reserved?g.rel(-end*.5*reserved,0):g
    readingVolumes(bay,id,z+.016,W-.019-reserved,-.322,.327,fill,detail>0,mark)
    if(reserved)folios(g.rel(end*(.5*(W-reserved)-.003),-.226,z+.016),id,key)
  }
  if(!occupied){
    for(const s of pair){
      const x=s*W*.27
      block(x,-.421,1.091,W*.524,.042,1.838,ironCase?P.oak:chalk,ironCase?242:772)
      card(x,-.444,1.714,.119,.047,metal)
      card(x,-.445,1.714,.094,.035,ivory)
      block(.038*s,-.45,1.042,.014,.025,.131,coal,771)
    }
  }
  if(detail){
    block(0,-.38,H+.054,.48,.042,.09,P.rail,772)
    label('R '+String(600+i*5),0,-.405,H+.052,.054,P.ivory,.416,{tracking:.159})
  }
}
const grey=[.217,.212,.194],blackInk=[.034,.03,.027],metal=[.373,.361,.316]

export function stacksCases(g){
  let indexSeen=false
  for(const q of g.c.cases)compact(g.frame(q.x,q.y,q.z,q.angle),q)
  for(const q of g.c.shelves){
    const f=g.frame(q.x,q.y,q.z,q.a)
    if(q.kind==='index'&&!indexSeen&&q.slot===0&&q.count>=2){
      indexSeen=true
      readingCabinet(f.rel(q.width*.5,0),q.width*2-.111,0)
      continue
    }
    if(q.kind==='index'&&q.slot===1&&g.c.shelves[q.i-1]===g.c.shelves.find(b=>b.kind==='index'))continue
    if(q.kind==='oak'&&q.occupied)readingShelf(f,q.width,q,q.detail>0)
    else wallBooks(f,q)
  }
}
