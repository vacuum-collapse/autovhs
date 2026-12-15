// The furnishings left between occupancies. All lengths are local to
// the measured pier, so a change of side carries the whole set with it.
import {random} from './plan.js'
import {salonChair} from './salon-furniture.js'
import {archiveTab} from './salon-registre.js'
import {pottedPlant} from './plants.js'
import {printUV} from './printing.js'

const {min,max,sin,cos,floor,PI:pi}=Math
const black=[.023,.019,.016],brass=[.512,.289,.083],old=[.269,.142,.054]
const cream=[.773,.713,.611],mahogany=[.121,.046,.026],walnut=[.231,.117,.063]
const bottle=[.03,.091,.073],claret=[.183,.029,.017],navy=[.044,.067,.093]
const up=[0,0,1],front=[0,1,0],sides=[-1,1]
const tint=(c,a)=>c.map(x=>x*a)
function chair(api,o,u,d,a,c,T){
  const [x,y]=o.at(u,d,0),[nx,ny]=o.rot([sin(a),cos(a),0])
  salonChair(T.shop(api,x,y,nx,ny),c,false)
}

// A two-part case. Changing the width changes the count of glazed
// bays, the length of the brass library rail and the number of books.
function bibliotheque(o,p,c,T,r){
  const n=max(1,floor(p.w/1.001)),w=p.w-.102,bay=(w-.08)/n
  const dark=c.wood>.5?mahogany:[.097,.071,.032]
  const panel=tint(dark,1.638)
  o.box(0,.044,1.328,w,.061,2.638,tint(dark,.543),821,.561)
  o.box(0,.241,.374,w,.449,.717,dark,821,.36)
  o.shade(0,.213,.003,w+.562,.966)
  for(const z of [.054,.722,2.622])o.box(0,.236,z,w+.071,.472,.087,panel,821,.37)
  o.mould(0,.459,2.632,w+.089,[[0,0],[.021,.028],[.047,.042],[.054,.031],[.069,.037],[.113,.053]],panel,821)
  for(let i=0;i<=n;i++){
    const x=(i-n*.5)*bay
    o.box(x,.237,1.628,.063,.382,1.891,panel,821,.471)
    o.box(x,.434,1.657,.074,.071,1.838,dark,821,.478)
    o.bar([x,.471,.857],[x,.471,2.514],.007,brass,182,6)
  }
  const covers=[claret,navy,bottle,mahogany,[.265,.168,.036]]
  const hue=covers[floor(5*r())]
  for(let i=0;i<n;i++){
    const mid=(i+.5-n*.5)*bay
    for(const s of sides){
      const x=mid+s*(bay-.013)*.25
      o.frame(x,.467,.116,bay*.5-.027,.541,T.sunk,panel,821)
      o.bar([mid+s*.057,.462,.482],[mid+s*.057,.518,.482],.016,brass,182,7)
    }
    for(let j=0;j<5;j++){
      const z=.739+.367*j
      o.box(mid,.242,z,bay-.044,.387,.032,panel,821,.551)
      o.box(mid,.437,z,bay-.044,.029,.018,walnut,821)
      if(!c.clutter||r()<.21*(1-c.clutter))continue
      const length=(bay-.083)*(.411+.589*c.clutter)
      const core=r()>.62?hue:covers[floor(r()*5)]
      let pos=mid-bay*.5+.042,ordinal=0
      while(pos<mid-bay*.5+.042+length-.115){
        const dx=.061+.048*r(),x=pos+.5*dx
        const base=z+(j===0?.026:.016),H=.237+.084*r(),d=.387+.033*r()*c.disorder
        const colour=tint(core,.811+.396*r())
        o.box(x,(d+.104)*.5,base+H*.5,dx-.003,d-.104,H,colour,821,2,false)
        for(const y of [.028,H-.033])o.panel(x,d+.001,base+y,dx-.003,.006,brass,182)
        if(ordinal%3===1)archiveTab(o,i+j+ordinal,x,d+.001,base+H*.614,dx*.81,.041)
        pos+=dx;ordinal++
      }
    }
  }
  if(p.d<.8)return
  const u=(r()-.5)*(w-1.071)
  o.bar([-w*.5,.539,2.493],[w*.5,.539,2.493],.015,brass,182,8)
  for(const s of sides){
    o.bar([s*(w*.5-.043),.419,2.493],[s*(w*.5-.043),.539,2.493],.013,brass,182,8)
    const x=u+s*.227
    o.bar([x,.937,.022],[x,.546,2.476],.023,walnut,821,8)
    o.bar([x,.937,.022],[x,.918,.144],.029,old,182,8)
    o.bar([x,.551,2.442],[x,.528,2.532],.029,old,182,8)
  }
  for(let i=0;i<8;i++){
    const z=.226+i*.288
    o.box(u,.937-.159*(z-.022),z,.46,.085,.029,walnut,821)
  }
}

// The pages sit on a sloped rack. Staves and notes are laid on the
// sheet in the same frame so the ink follows its angle to the light.
function score(o,r){
  const paper=[.763,.695,.521]
  for(const s of sides){
    const sheet=(x,z,w,h,col)=>{
      const d=.438-(z-.963)*.25
      o.plane([s*.102+x-w*.5,d,z],[w,0,0],[0,-.25*h,h],[0,.97,.243],col,20)
    }
    o.plane([s*.102-.099,.437,.963],[.198,0,0],[0,-.064,.256],[0,.97,.243],paper,20)
    for(let j=0;j<6;j++){
      const base=.981+.038*j
      for(let k=0;k<5;k++)sheet(0,base+k*.004,.164,.00065,black)
      for(let k=0;k<9;k++){
        if(r()<.181)continue
        const z=base+.002*floor(r()*9),x=-.073+.0174*k
        sheet(x,z,.005,.0033,black)
        sheet(x+.002,z,.001,.012,black)
      }
    }
  }
}

function piano(o,c,T,r){
  const wood=c.wood>.57?mahogany:[.023,.017,.016]
  const gold=c.age>.68?old:brass
  o.shade(0,.379,.002,2.138,1.232)
  o.box(0,.231,.616,1.613,.392,1.191,wood,821,.321)
  for(const s of sides){
    o.box(s*.743,.327,.669,.117,.516,.166,wood,821)
    o.box(s*.727,.351,.059,.128,.586,.084,wood,821)
    const x=s*.712
    o.turn(x,.526,0,[[.076,.042],[.121,.051],[.174,.038],[.211,.042],[.51,.03],
      [.547,.046],[.579,.052],[.609,.029],[.646,.061]],wood,821,10,5,.071)
    o.turn(x,.526,0,[[.117,.053],[.131,.053],[.139,.048]],gold,182,10)
    o.turn(x,.526,0,[[.536,.047],[.552,.052],[.565,.049]],gold,182,10)
    for(const z of [.185,.859]){
      const high=z<.5?.373:.31,w=z<.5?.63:.674
      o.frame(s*.36,.43,z,w,high,T.sunk,tint(wood,1.412),821)
      o.frame(s*.36,.435,z+.068,w-.144,high-.146,T.bead,gold,182)
    }
  }
  o.box(0,.269,1.222,1.68,.484,.049,wood,821,.411)
  o.box(0,.473,1.198,1.664,.016,.009,gold,182)
  o.box(0,.504,.667,1.506,.283,.061,wood,821,.263)
  o.box(0,.416,.785,1.398,.097,.123,wood,821,.316)
  o.box(0,.465,.76,1.406,.011,.008,claret,20)
  o.word('VVE  L.  DUPRÉ',0,.466,.812,.021,brass,.201)
  o.box(0,.469,.95,.601,.128,.022,wood,821)
  o.box(0,.524,.964,.61,.022,.021,gold,182)
  const dx=1.382/52
  for(let i=0;i<52;i++){
    const x=(i-25.5)*dx,k=(i+5)%7
    o.box(x,.542,.72,dx-.0016,.179,.043,tint(cream,.897+.11*r()),179)
    if(i===51||k===2||k===6)continue
    o.box(x+dx*.5,.493,.753,.013,.112,.028,black,821)
  }
  for(let i=-1;i<=1;i++){
    const x=i*.072
    o.bar([x,.417,.093],[x,.523,.056],.009,old,182,6)
    o.box(x,.541,.058,.031,.067,.009,gold,182)
  }
  if(c.clutter>.201)score(o,r)
  for(const x of sides)for(const y of sides){
    o.turn(x*.234,1.017+y*.112,0,[[0,.013],[.057,.022],[.366,.018],[.427,.024]],wood,821,8)
  }
  o.box(0,1.017,.412,.559,.329,.046,wood,821)
  o.box(0,1.017,.459,.571,.339,.067,claret,149)
  o.box(0,1.017,.434,.577,.345,.008,old,182)
  for(const s of sides)for(let k=-2;k<=2;k++)
    o.turn(k*.094,1.017+s*.072,.492,[[0,.006],[.003,.004],[.004,0]],claret,149,7)
  o.shade(0,1.017,.002,.844,.613)
}

function dinner(api,o,c,T,r){
  const mid=1.009
  const ditto=c.weirdness>.51&&r()<.746
  o.shade(0,mid,.002,1.941,1.619)
  o.turn(0,mid,0,[[.019,.067],[.052,.247],[.106,.198],[.142,.092],[.244,.061],
    [.293,.073],[.348,.137],[.386,.139],[.448,.064],[.614,.069],[.702,.221]],mahogany,821,17,5,.046)
  for(const x of sides)for(const y of sides){
    const X=x*.468,Y=mid+y*.261
    o.bar([x*.145,mid+y*.071,.099],[X,Y,.048],.043,mahogany,821,7)
    o.turn(X,Y,0,[[.011,.036],[.023,.047],[.071,.041]],old,182,9)
  }
  const edge=[[.698,.261],[.709,.777],[.724,.786],[.747,.794],[.757,.797],[.765,.793],[.765,.013],[.765,0]]
  for(let j=0;j<edge.length;j++){
    const [z,w]=edge[j]
    for(let i=0;i<=40;i++){
      const a=i*pi/20,x=cos(a),y=sin(a)
      const n=j>4?up:j<2?[0,0,-1]:[x,y,0]
      const v=o.put([w*x,mid+w*.589*y,z],n,j===3?brass:walnut,j===3?182:821)
      if(i&&j)o.quad(v-42,v-41,v-1,v)
    }
  }
  for(const s of sides){
    chair(api,o,s*1.127,mid+r()*.064,-s*pi*.5+(r()-.5)*c.disorder*.251,c,T)
    if(c.clutter<.164)continue
    const x=s*.52,d=mid+.036*c.disorder*(r()-.5)
    o.turn(x,d,.765,[[0,.081],[.009,.122],[.026,.144],[.032,.142],[.032,.129],
      [.027,.104],[.016,.087],[.016,0]],cream,179,21)
    o.turn(x,d,.765,[[.031,.137],[.033,.136],[.033,.133]],brass,182,21)
    for(const f of sides){
      const y=d+f*.174
      o.bar([x+s*.131,y,.773],[x-s*.044,y,.777],.005,old,182,6)
      o.box(x-s*.062,y,.778,.057,.024,.004,brass,182)
    }
    o.turn(x-s*.117,d+s*.213,.765,[[0,.04],[.009,.027],[.026,.006],[.087,.005],
      [.095,.023],[.148,.044],[.168,.041],[.168,.036],[.104,.017]],old,182,12)
    if(ditto){
      for(const j of [0,1])for(const i of [0,1]){
        const v=o.put([x+(i-.5)*.164,d+(j-.5)*.08,.786],up,[1,1,1],600,1,...printUV('lettre',i,j))
        if(i&&j)o.quad(v-3,v-2,v-1,v)
      }
    }
  }
  if(c.clutter>.095){
    o.turn(0,mid,.765,[[0,.077],[.016,.092],[.141,.089],[.183,.064],[.217,.025],
      [.273,.023],[.289,.037],[.311,.038],[.311,.024],[.288,.018],[.284,0]],bottle,821,18,6,.053)
    o.turn(0,mid,1.068,[[0,.018],[.028,.018],[.048,.042],[.06,.04],[.081,0]],brass,182,9)
    for(const z of [.792,.863,1.053])o.turn(0,mid,z,[[0,z>1?.039:.094],[.009,z>1?.039:.094]],brass,182,16)
  }
}

// The end of the service passage still has a zinc tray for wet
// umbrellas, a hat shelf and the porcelain-tipped double hooks.
function vestiaire(o,c,T,r){
  const zinc=[.167,.178,.168],oak=tint(walnut,1.24)
  for(const s of sides){
    o.box(s*.653,.08,1.057,.069,.089,2.109,oak,821,.417)
    o.box(s*.64,.308,.389,.063,.071,.716,oak,821,.431)
    o.bar([s*.651,.269,2.023],[s*.651,.075,1.851],.016,old,182)
    o.bar([s*.653,.076,.746],[s*.653,.362,.746],.018,brass,182)
    o.box(s*.64,.343,.066,.094,.344,.098,walnut,821)
  }
  for(const z of [.331,.836,1.849])o.box(0,.067,z,1.311,.071,.103,oak,821)
  for(let i=-3;i<=3;i++)o.box(i*.167,.042,1.362,.093,.027,.93,walnut,821)
  o.box(0,.192,2.013,1.446,.419,.049,walnut,821)
  o.mould(0,.391,2.006,1.465,T.bead,oak,821)
  o.box(0,.245,.068,1.347,.442,.071,zinc,820)
  o.box(0,.249,.102,1.284,.387,.01,black,820)
  o.bar([-.642,.345,.739],[.642,.345,.739],.017,brass,182,7)
  const n=c.clutter>.053?Math.ceil(4*c.clutter):0
  for(let i=-2;i<=2;i++){
    const x=i*.247
    for(const s of sides){
      const z=1.847+s*.057
      o.bar([x,.093,1.845],[x,.206,z],.011,old,182)
      o.bar([x,.206,z],[x,.219,z+.037],.009,brass,182)
      o.turn(x,.219,z+.042,[[0,.013],[.017,.021],[.033,.016],[.038,0]],cream,179,8)
    }
    if(i+2>=n)continue
    const Z=.809+.172*r()
    const silk=i===1?claret:i===0?navy:black
    o.turn(x,.229,0,[[.101,.006],[.163,.006],[.201,.018],[.642,.067],
      [.698,.061],[Z-.084,.079],[Z-.071,.016]],silk,149,10,5,.217)
    o.turn(x,.229,0,[[.541,.064],[.573,.064]],old,182,8)
    o.bar([x,.229,Z-.077],[x,.229,Z+.014],.014,walnut,821)
    for(let j=0;j<12;j++){
      const p=k=>[x-.044+.044*cos(k*pi/10),.229,Z+.014+.047*sin(k*pi/10)]
      o.bar(p(j),p(j+1),.012,walnut,821,6)
    }
  }
  o.shade(0,.191,.002,1.883,.976)
}

export function salonStock(api,o,q,a,c,T){
  const r=random(q.key^Math.imul(a.face+3,0x7155db))
  if(a.type==='score')pupitre(api,o,c,T,r)
  if(a.type==='luggage')valises(api,o,c,T,r)
  if(a.type==='files')trestle(o,c,r)
  if(a.type==='tea')gueridon(o,c)
  if(a.type==='fern')jardin(api,o,c,r)
  if(a.type==='stand')vestiaire(o,c,T,r)
  if(a.type==='shelves')bibliotheque(o,a,c,T,r)
  if(a.type==='piano')piano(o,c,T,r)
  if(a.type==='supper')dinner(api,o,c,T,r)
  if(a.type==='chairs'){
    for(let i=0;i<a.n;i++)chair(api,o,.815*(i-(a.n-1)*.5),.501,
      (r()-.5)*c.disorder*.394,c,T)
  }
  if(a.type==='plant'){
    const [x,y]=o.at(0,a.d*.5,0)
    const kind=a.tall?'palm':r()>.5?'cane':'calathea'
    pottedPlant(api,x,y,0,{kind,seed:floor(r()*4294967296),scale:.874+r()*.093,detail:0})
  }
}

// A folded zinc music rest. The two sheets lean into the rack at the
// same angle as the pages left on the piano.
function pupitre(api,o,c,T,r){
  chair(api,o,0,.401,pi+(r()-.5)*.251,c,T)
  const d=-.327
  for(let i=0;i<3;i++){
    const a=i*pi*2/3
    o.bar([0,d,.253],[.297*sin(a),d+.297*cos(a),.014],.014,black,820,7)
    o.bar([0,d,.128],[.157*sin(a),d+.157*cos(a),.136],.008,old,182,6)
  }
  o.turn(0,d,0,[[.104,.017],[.23,.019],[.261,.031],[.278,.018],[.697,.017],
    [.709,.029],[.733,.024],[.741,.016],[.971,.012]],black,820,8)
  for(const z of [.261,.711])o.turn(0,d,z,[[0,.03],[.01,.03]],brass,182,9)
  o.plane([-.249,d+.032,.951],[.498,0,0],[0,-.071,.281],[0,.97,.242],black,820)
  o.box(0,d+.059,.951,.505,.071,.011,black,820)
  for(const s of sides)o.bar([0,d,.831],[s*.219,d,.971],.009,black,820,6)
  if(c.clutter>.128){
    const [x,y]=o.at(0,d-.399,0),[nx,ny]=o.rot(front)
    score(T.shop(api,x,y,nx,ny),r)
  }
  o.shade(0,d,.002,.961,.889)
}

// Two of the cases still carry the same claim ticket.
function valises(api,o,c,T,r){
  const n=1+Math.round(2*c.density),tones=[claret,bottle,walnut,mahogany]
  let z=.011
  for(let i=0;i<n;i++){
    const w=.818-.123*i,d=.477-.051*i,h=.181+.063*r()
    const a=(r()-.5)*(.057+.366*c.disorder),u=(r()-.5)*.074
    const [x,y]=o.at(u,0,0),[nx,ny]=o.rot([sin(a),cos(a),0])
    const b=T.shop(api,x,y,nx,ny),hide=tones[(floor(4*r())+i)%4]
    const lock=z+h*.649
    b.box(0,0,z+h*.5,w,d,h,hide,149,.273)
    b.box(0,0,lock,w+.003,d+.003,.007,old,182)
    for(const s of sides){
      const t=s*w*.293
      b.box(t,0,z+h*.5,.037,d+.009,h+.008,mahogany,821)
      b.box(t,d*.5+.011,lock,.053,.017,.041,brass,182)
      b.bar([s*.086,d*.5+.012,lock-.031],[s*.086,d*.5+.052,lock-.033],.009,brass,182,7)
      for(const v of sides){
        const k=s*(w*.5-.029),p=v*(d*.5-.031)
        for(const Z of [z+.016,z+h-.016])b.box(k,p,Z,.061,.067,.036,old,182)
      }
    }
    b.bar([-.086,d*.5+.057,lock-.033],[.086,d*.5+.057,lock-.033],.014,walnut,821,8)
    if(c.clutter>.059)archiveTab(b,9,-.146,d*.5+.002,lock-.046,.089,.057)
    z+=h+.009
  }
  o.shade(0,0,.004,1.277,.891)
}

// The register has spread to a pair of rented trestles. Sealed packets
// can be piled up independently on all four strips of the counter.
function trestle(o,c,r){
  o.shade(0,0,.003,1.946,1.112)
  for(const s of sides){
    const x=s*.48
    for(const t of sides)o.bar([x,t*.298,.013],[x,t*.058,.736],.037,walnut,821,5)
    o.box(x,0,.308,.039,.423,.044,mahogany,821)
    o.box(x,0,.721,.086,.519,.058,walnut,821)
  }
  o.box(0,0,.768,1.356,.666,.057,bottle,149,.406)
  o.box(0,0,.749,1.371,.672,.041,walnut,821,.406)
  if(c.clutter<.064)return
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.314,n=1+floor(8*r()*c.clutter)
    let z=.797
    for(let j=0;j<n;j++){
      const u=x+(r()-.5)*.029,d=(r()-.5)*.133,h=.054+.047*r()
      const paper=tint(cream,.748+.241*r())
      o.box(u,d,z+.5*h,.277,.376,h-.003,paper,143)
      for(const f of [z,z+h])o.box(u,d,f,.284,.384,.003,i%2?claret:navy,144)
      o.box(u,d,z+h*.5,.029,.393,h+.005,cream,143)
      o.panel(u,d+.197,z+.023,.023,.017,old,182)
      z+=h+.005
    }
  }
}

function gueridon(o,c){
  const edge=[.526,.453,.357]
  o.shade(0,0,.003,.98,.897)
  for(let i=0;i<3;i++){
    const a=i*2*pi/3,x=.231*sin(a),y=.231*cos(a)
    o.bar([0,0,.113],[x,y,.036],.027,mahogany,821,8)
    o.turn(x,y,0,[[0,.036],[.032,.023],[.074,.039]],old,182,8)
  }
  o.turn(0,0,0,[[.038,.052],[.133,.096],[.166,.064],[.208,.037],[.379,.034],
    [.43,.079],[.504,.039],[.591,.131],[.616,.227]],walnut,821,14,7,.071)
  o.turn(0,0,.613,[[0,0],[0,.307],[.021,.324],[.046,.309],[.048,0]],edge,830,27)
  o.turn(0,0,.613,[[.02,.325],[.026,.325]],brass,182,27)
  if(c.clutter<.141)return
  for(const s of sides){
    const x=s*.139,y=s*.044
    o.turn(x,y,.661,[[0,.052],[.009,.091],[.018,.092],[.02,.083],[.012,0]],cream,179,14)
    o.turn(x,y,.674,[[0,.036],[.014,.028],[.049,.045],[.074,.047],[.074,.043],[.011,.023]],cream,179,14)
    o.turn(x,y,.739,[[0,.044],[.002,0]],black,821,14)
    for(let i=0;i<8;i++){
      const p=k=>[x+s*(.043+.023*sin(k*pi/8)),y,.711+.019*cos(k*pi/8)]
      o.bar(p(i),p(i+1),.004,cream,179,5)
    }
  }
}

function jardin(api,o,c,r){
  const iron=[.092,.131,.104]
  for(const s of sides)for(const t of sides){
    const x=s*.493,y=t*.176
    o.bar([x*1.1,y*1.238,.01],[x,y,.671],.014,iron,820,7)
    o.turn(x*1.1,y*1.238,0,[[0,.027],[.038,.016],[.055,.019]],old,182,7)
  }
  for(const s of sides)o.bar([s*.491,.182,.129],[-s*.496,-.18,.451],.011,iron,820,6)
  o.box(0,0,.657,1.276,.472,.034,iron,820)
  for(const s of sides){
    o.box(0,s*.227,.704,1.276,.019,.106,iron,820)
    o.box(s*.628,0,.704,.019,.454,.106,iron,820)
    o.bar([-.632,s*.227,.754],[.632,s*.227,.754],.012,brass,182,7)
  }
  for(const [i,kind] of ['spider','cane','calathea'].entries()){
    const [x,y]=o.at((i-1)*.421,0,0)
    pottedPlant(api,x,y,.674,{kind,seed:floor(r()*4294967296),scale:.667+.267*r(),detail:0})
  }
  o.shade(0,0,.002,1.896,1.061)
}
