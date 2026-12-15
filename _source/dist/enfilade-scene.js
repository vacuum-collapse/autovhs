// The same tenant's sofa, tube and view keep appearing, even when the
// proportions of their room have changed and the neighbours are missing.
import {orderFinish,paintFan} from './enfilade-paint.js'
import {raised,threshold} from './enfilade-level.js'
import {fitting,domesticSeed} from './domestic.js'
import {ceilingLamp,standingLamp} from './lamps.js'
import {television} from './receiver.js'
import {pictureTube} from './picture-tube.js'
import {stackVHS,remoteControl} from './media-deck.js'
import {upholsteredPiece,carpetUnderlay,coffeeBody,listings} from './upholstery.js'
import {frameCut} from './seatwork.js'
import {duplex} from './window-dress.js'
import {printUV} from './printing.js'
import {kitchenTube} from './cabinetry.js'
import {lotModel} from './lot-kit.js'
import {loungeLots} from './lot-lounge.js'
import {lampLots} from './lot-lamps.js'
import {officeLots} from './lot-office.js'
import {parisPendant,bureau,mantel} from './enfilade-paris.js'
import {onFace} from './enfilade.js'
import {flatShell,flatDoor,tint} from './enfilade-shell.js'
import {flatWindow,lakePrint} from './enfilade-window.js'
import {household} from './enfilade-objects.js'
import {sealedStair} from './enfilade-flight.js'
import {flatDivider} from './enfilade-partition.js'

const ivory=[.738,.686,.565],brass=[.419,.28,.104],rubber=[.033,.029,.026]
const sides=[-1,1]
const front=[0,1,0],{floor,atan2}=Math
function dyes(A,q){
  const h=A.home
  const wood=[[.309,.157,.068],[.189,.071,.036],[.396,.192,.07],[.151,.083,.045]][floor(h.casework*4)]
  const cloth=[[.127,.211,.166],[.29,.129,.102],[.303,.215,.12],[.123,.174,.26]][floor(h.glass*4)]
  const panel=[[.421,.081,.062],[.257,.358,.353],[.193,.263,.173],[.537,.283,.102]][floor(h.china*4)]
  const wall=q.finish==='silk'?panel:q.finish==='yellow'?[.72,.54,.24]:
    [[.612,.536,.42],[.53,.466,.413],[.72,.646,.516],[.483,.546,.502]][floor(h.sill*4)]
  const plaster=[.794,.742,.654]
  const pale=h.pattern<.807?[.642,.621,.526]:h.sill<.55?[.511,.512,.435]:[.681,.611,.498]
  const trim=q.paris?pale:h.note<.419?ivory:tint(wood,1.31)
  const carpet=[[.313,.236,.154],[.263,.283,.217],[.246,.143,.111]][floor(h.pattern*3)]
  return {wood,cloth,wall,trim,plaster,arch:q.paris?tint(pale,1.043):wood,
    floor:q.floor==='oak'?q.paris?[.386,.194,.079]:[.315,.138,.049]:
    q.floor==='tile'?[.449,.387,.312]:carpet}
}

// The recorder's moving tray is closed here. Reorient its working
// surfaces, baked light and all the type on the fascia as a group.
function receiverLocal(api,f,tv){
  const point=([x,y,z])=>onFace(f,tv.u+x,-y,z)
  const vec=([x,y,z])=>[f.ux*x-f.nx*y,f.uy*x-f.ny*y,z]
  const code=tv.state==='snow'?2:tv.state==='off'?6:0
  return {...api,
    vert:(p,n,m,u,v,l)=>{
      if(m===116){
        u+=code-2
        if(tv.slot!=null){m=674;u+=tv.slot*8}
      }
      return api.vert(point(p),vec(n),m,u,v,l)
    },
    light:(x,y,z,n,floor)=>api.light(...point([x,y,z]),vec(n),floor),
    rounded:(c,h,r,pos,dir,m,paint)=>api.rounded(c,h,r,p=>point(pos(p)),n=>vec(dir(n)),m,paint),
    tube:(p,q,...rest)=>api.tube(point(p),point(q),...rest),
    face:(p,u,v,n,...rest)=>api.face(point(p),vec(u),vec(v),vec(n),...rest),
    letter:(s,p,n,h,c,w,opts)=>api.letter(s,point(p),vec(n),h,c,w,
      opts?.up?{...opts,up:vec(opts.up)}:opts)
  }
}

function brokenSet(api,room,tv,f,wood,full){
  const local=receiverLocal(api,f,tv)
  const o=fitting(local,0,-.44)
  if(full&&!tv.low)television(local,room,wood)
  else{
    if(!tv.low){
      const shadow=tint(wood,.547)
      o.contact(0,0,.002,1.66,.661,.106,.723)
      o.box(0,0,.003,1.669,.672,.091,shadow,263)
      o.box(0,.021,.093,1.764,.747,.057,wood,263)
      o.box(0,-.301,.144,1.707,.038,.51,shadow,263)
      for(const s of [-1,1]){
        for(const x of [.85,.286])o.box(s*x,.033,.139,.043,.73,.507,wood,263)
        o.box(s*.563,.027,.395,.549,.717,.024,wood,263)
        if(room.profile.clutter>.19)stackVHS(o,s*.566,.193,.151,room,room.profile.seed, true)
      }
      o.box(0,.026,.368,.537,.717,.029,wood,263)
      o.box(0,.015,.643,1.793,.777,.045,wood,263,.008)
    }
    pictureTube(fitting(local,0,-.514,0,-1,tv.low?.003:.688),tv.style,'snow')
  }
  // The missing plinth exposes the supply cord and the loose end of a
  // second lead. Blackened rubber is pulled into a flatter curve below.
  const supply=fitting(local,0,0)
  const x=tv.low?-.403:-.811
  const jack=fitting(local,x,0)
  duplex(jack,wood)
  const z=tv.low?.003:.688
  kitchenTube(supply,[[x,.078,.348],[x,.114,.348],[x+.037,.15,.307],
    [x+.132,.16,.173],[x+.218,.138,.097],[x+.34,.139,.078],
    [-.064,.139,.083+z*.63],[.018,.181,.137+z],[.027,.294,.152+z]],.0041,rubber,265,6)
  kitchenTube(jack,[[0,.079,.273],[-.012,.104,.261],[-.024,.118,.217],
    [-.018,.171,.063],[0,.214,.006],[.057,.288,.004],[.133,.347,.004],
    [.293,.281,.005]],.0033,rubber,265,6)
}

function coffee(api,room,q,wood,stock){
  const {home}=room.custom,t=q.table
  const o=fitting(api,t.x,t.y,t.nx,t.ny,t.rug?0:-.009)
  if(t.rug)carpetUnderlay(api,o,room)
  coffeeBody(o,t,tint(wood,.887))
  const p=room.profile
  if(p.clutter>.047){
    const stack=[],r=domesticSeed(q.seed^0x5c4832)
    const angle=atan2(t.nx,-t.ny)
    let top=t.z
    for(let i=0;i<1+floor(3.96*p.clutter);i++){
      const [x,y,z]=o.at(-.287+.088*(r()-.5)*p.disorder,-.037+.083*(r()-.5)*p.disorder,top)
      const h=.0049+.0051*r()
      stack.push({x,y,z,t:h,yaw:angle+(r()-.5)*p.disorder*.741})
      top+=h
    }
    listings(api,stack,home)
    if(stock&&p.clutter>.181&&stock.colour>.212)
      paintFan(api,o.at(.532,.147,t.z),angle,stock,home)
    remoteControl(api,o.at(.284,-.039,t.z),angle+.83*(r()-.5)*p.disorder,home)
  }
}

const models=new Map()
function handMeDown(o,name,tone,lit=false){
  if(!models.has(name)){
    const item=loungeLots.find(q=>q.id===name)||officeLots.find(q=>q.id===name)||lampLots.find(q=>q.id===name)
    models.set(name,lotModel(item))
  }
  const {vertices:v,indices}=models.get(name)
  const map=[668,263,31,260,265,448,447,143,447,364,442,267,601,445,446,444]
  let base
  for(let i=0;i<v.length;i+=12){
    const color=[v[i+6],v[i+7],v[i+8]]
    const id=v[i+9]
    const material=lit&&(id===10||id===11)?21:map[id]||20
    const dye=v[i+10]
    if(dye)for(let k=0;k<3;k++)color[k]*=1+dye*(tone[k]-1)
    if(material===21){
      const shape=1.-Math.min(.92,Math.abs(v[i+2]-.295)*10.71)
      for(let k=0;k<3;k++)color[k]=dye?color[k]*(.51+2.96*shape):[1.65,1.35,.86][k]
    }
    const b=o.put([v[i],-v[i+1],v[i+2]],[v[i+3],-v[i+4],v[i+5]],
      color,material,v[i],v[i+2],v[i+11])
    if(!i)base=b
  }
  for(let i=0;i<indices.length;i+=3){
    const a=base+indices[i],b=base+indices[i+1],c=base+indices[i+2]
    o.quad(a,b,c,c)
  }
}
function readingSeat(api,a,cloth){
  const o=fitting(api,a.x,a.y,a.nx,a.ny)
  handMeDown(o,'chestnut-club',tint(cloth,1.33))
  o.shade(0,0,.0013,1.422,1.29)
}

function shortPress(api,room,a,wood){
  const o=fitting(api,a.x,a.y,a.nx,a.ny)
  const edge=tint(wood,1.146),shadow=tint(wood,.456)
  o.contact(0,0,.0013,1.219,.415,.053,.71)
  o.box(0,0,.002,1.146,.398,.088,shadow,668)
  o.box(0,0,.09,1.271,.429,.734,wood,668)
  o.box(0,0,.824,1.292,.441,.047,wood,668,.007)
  o.box(0,0,.871,1.303,.453,.019,edge,668,.004)
  const profile=[[0,0],[.012,.003],[.015,.009],[.023,.01],[.026,.004],[.038,.002]]
  o.panel(0,.215,.126,1.226,.651,shadow,668)
  const pull=(u,z)=>{
    for(const s of sides)o.disc(u+s*.066,.244,z,.0178,brass,31,9)
    kitchenTube(o,[[u-.066,.244,z],[u-.066,.262,z-.002],
      [u-.05,.27,z-.017],[u+.05,.27,z-.017],[u+.066,.262,z-.002],
      [u+.066,.244,z]],.0043,brass,31,7)
  }
  for(const s of sides){
    const c=s*.427
    o.box(c,.228,.13,.359,.024,.639,wood,668)
    o.frame(c,.24,.167,.303,.567,profile,edge,668)
    const u=s*.292
    o.disc(u,.242,.539,.0189,brass,31,9)
    o.bar([u,.236,.539],[u,.271,.539],.011,brass,31,9)
  }
  for(let i=0;i<4;i++){
    const z=.129+.161*i
    o.box(0,.228,z,.484,.024,.156,wood,668)
    o.frame(0,.241,z+.007,.469,.142,profile,edge,668)
    pull(0,z+.079)
  }
  const X=.292,Z=.89
  const portrait=[[0,0],[.004,.003],[.007,.002],[.011,.003],[.013,.002],[.015,0]]
  o.box(X,-.043,Z,.232,.023,.191,shadow,668,.005)
  o.frame(X,-.031,Z,.232,.191,portrait,brass,31)
  o.contact(X,-.042,Z,.231,.046,.017,.743)
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const v=o.put([X+(j-.5)*.202,-.029,Z+.015+.161*i],front,[1,1,1],
      601,...printUV('portrait',j,1-i))
    if(i&&j)o.quad(v-3,v-2,v-1,v)
  }
  o.bar([X,-.059,Z+.128],[X,-.161,Z],.009,shadow,668,6)
  if(room.profile.clutter>.216)stackVHS(o,-.279,.043,Z,room,room.profile.seed,true)
}

function inhabited(api,room,q,A,c){
  const p={...room.profile,density:q.density,
    wear:Math.min(1,room.profile.wear*.51+q.damage*.735),
    disorder:Math.min(1,room.profile.disorder*.79+.64*q.damage)}
  const {home}=A
  const copy={...room,profile:p,custom:{seat:0,split:0,side:1,home,returning:true}}
  const {wood,cloth}=c
  const style=floor(5*home.cloth)
  const design={style,material:444+style,...frameCut(style,home),
    blanket:p.clutter>.18&&q.id===0?(q.table?.rug?'main':'reading'):null}
  if(q.flight)sealedStair(api,q,c,home)
  if(q.divider)flatDivider(api,q,A,c)
  if(q.stock)household(api,q,c,p,home)
  if(q.desk)bureau(api,q,A,p,handMeDown)
  if(q.mantel)mantel(api,q,c,p,home)
  if(q.tv)brokenSet(api,copy,q.tv,q.faces[q.tv.wall],wood,q.id===0||q.tv.slot!=null)
  if(q.sofa)upholsteredPiece(api,copy,design,q.sofa,wood,cloth,!!q.table?.rug)
  if(q.table)coffee(api,copy,q,wood,c.stock)
  if(q.reading)readingSeat(api,q.reading,tint(cloth,.783))
  if(q.cabinet)shortPress(api,copy,q.cabinet,wood)
  if(q.lamp){
    const a=q.lamp
    standingLamp(api,a.x,a.y,a.style,home.glass)
    const o=fitting(api,a.x,a.y,a.nx,a.ny)
    kitchenTube(o,[[-.018,-.095,.019],[-.021,-.177,.011],[-.081,-.261,.004],
      [-.161,-.313,.004],[-.186,-.38,.004],[-.172,-.491,.004],
      [-.131,-.511,.023],[-.119,-.539,.105],[-.127,-.558,.209]],.0033,rubber,265,6)
    o.box(-.127,-.572,.154,.073,.018,.116,ivory,373,.004)
    o.disc(-.127,-.561,.209,.022,rubber,265,8)
  }
}
export function buildEnfilade(room,base){
  const p=room.profile,A=room.custom.apartment
  const finish=A.rooms.map(q=>orderFinish(p,A,q,dyes(A,q)))
  for(const q of [...A.vestibules,...A.rooms]){
    const api=raised(base,q.z),c=finish[q.id]||dyes(A,q)
    flatShell(api,q,A.links,p,c)
    if(q.fixture.style==='basket')parisPendant(api,q,A,p,c)
    else for(const a of [q.fixture,q.second])if(a)
      ceilingLamp(api,a.x,a.y,a.z,a.style,A.home.china,q.h,a.cold)
    if(q.vestibule)continue
    flatWindow(api,q,A,p,c)
    lakePrint(api,q,c)
    inhabited(api,room,q,A,c)
  }
  for(const g of A.links){
    const colors=finish[Math.max(g.a,g.b)]||finish[0]
    if(g.step!=null)threshold(base,g,room.custom.steps[g.step],colors)
    flatDoor(raised(base,g.z),g,colors)
  }
}
