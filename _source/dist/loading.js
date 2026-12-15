import {postKit} from './post-kit.js'
import {postRoll} from './post-plan.js'
import {activity,blind,enamel,pallet,reserve,serviceOrder,tubeReceiver} from './service-kit.js'

const {fixture,ink,front,zinc,silver,rubber,ceramic,gold,red,tint,sides}=postKit

// Recessed lanes occupy the middle of the half-turn only. At the ends the
// kerb, light and both decks meet the unchanged radii of the shaft.
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export const swell=t=>ease((t-.094)/.246)*ease((.906-t)/.246)
export function layOutRamp(custom,p){
  const r=postRoll(p.seed^0x73c52bf1)
  const order=serviceOrder(p)
  custom.order=order
  custom.band=order.paint
  for(const arc of custom.arcs){
    const bypass=r()<.572+.273*p.complexity
    const width=bypass?3.12+r()*.513:0
    const take=bypass&&r()<.743
    const offset=take?3.79+.41*r():-.58+.41*r()
    const screen=r()<.26+.2*p.weirdness
    const wall=screen?'screens':r()<.49?'ribs':'open'
    const booth=r()<.517?'office':'pier'
    const number=order.number+Math.floor(r()*6)
    const lamps=r()<.57?order.tube:[1.31,.816,.39]
    const inverted=r()<.17*p.weirdness+.68*p.decoherence
    arc.siding={width,offset,wall,take,booth,lamps,number,inverted}
  }
}

// Five genuine ways across the dock. Some unused bays house walled rooms,
// others are through aisles. On the outer returns the camera has to pass
// the shaft abutment before it can double back into the approach lane.
export function layOutDock(c,profile,route,wall,floor){
  const r=postRoll(profile.seed^0x442eb4a3),{sign,arcs,order}=c
  const channel=postRoll(profile.seed^0x176354c9)
  const [a,b]=arcs
  const u=x=>x*sign
  const slot=[-12.5,-7.18,0,7.18,12.5]
  const side=Math.floor(r()*slot.length),gate=slot[side]
  const roll=(r()-.5)*.51
  const lane=gate+roll
  const booths=[],loads=[]
  const wake=route.length(u(3.14),20.59)
  const go=(x,y,k)=>route.via(u(x),y,k)
  const length=r()*.59
  const before=22.36+length,after=29.64-length
  if(side<2){
    go(2.84,20.36,1.76)
    go(-.34,before,1.94)
    go(lane,before,2.1)
    go(lane,27.92,1.72)
    go(-2.87,27.92,1.51)
    go(-2.87,30.75,1.38)
  }else if(side>2){
    go(2.84,20.3,1.31)
    go(2.84,24.09,1.54)
    go(lane,24.09,1.62)
    go(lane,after,1.96)
    go(.51,after,1.92)
    go(-3.28,31.29,1.92)
  }else{
    go(2.89,20.64,1.41)
    const pickup=r()<.5?1:-1
    go(2.23*pickup+roll,23.91,1.74)
    go(2.23*pickup+roll,28.09,1.32)
    go(-2.91,31.29,2.26)
    slot[2]=-2.165*pickup
  }
  // The central concession faces the descending ramp. Either a service
  // counter or a live roller can be visible through its outer opening.
  const stations=side===2?[slot[2]]:side<2?[-2.165,2.165]:[2.165,-2.165]
  for(const i of [1,3,0,4])if(side!==i&&r()<.18+.56*profile.complexity)stations.push(slot[i])
  for(const [i,t] of stations.entries()){
    const x=u(t),w=Math.abs(t)<4?4.209:Math.abs(t)<9?3.914:4.811
    const key=Math.floor(r()*0xffffffff),f=postRoll(key)
    const office=i===0?r()<.451:f()<.296
    const active=i===0&&channel()<.46+.33*profile.weirdness
    const inward=i===0||f()<.49?1:-1
    const number=order.number+i
    const y=26-inward*.843
    // Walls affect light and sound. Only the walk survey reserves the
    // open loading aperture. The back is really 1.68 m behind the lip.
    for(const k of sides)wall(x+k*w*.5,y,x+k*(w*.5-.13),y+inward*1.686,floor,floor+2.828)
    wall(x-w/2,y+inward*1.58,x+w/2,y+inward*1.686,floor,floor+2.828)
    reserve(c,x,26,w,2.264,floor,2.828,false)
    const colour=office?[1.29,.938,.483]:order.tube
    c.practicals.push([x,y+.641*inward,floor+2.416,office?.276:.39,...colour,.61,.09,'enamel'])
    booths.push({x,y,inward,w,key,office,active,number})
    if(active){
      const offset=office?-1.136:0
      c.background=activity(office?'boltDrop':'chainSet',x+offset,y,floor+1.29,sign,wake+.33+channel()*.929,1.86)
    }
  }
  // Never occupy a bollard stripe. Keep the two nearest approaches and
  // the turning space in front of the second helical road unobstructed.
  for(const p of [a,b]){
    for(const i of [1,2]){
      const x=p.cx-p.dx*(7.58+4.76*i)
      for(const k of sides){
        if(r()>=profile.density*.84)continue
        const X=x+.81*k,Y=p.cy+p.dy*6.79
        loads.push([X,Y,Math.floor(r()*0xffffffff),-p.dy])
        reserve(c,X,Y,1.23,.99,floor,1.43)
      }
    }
  }
  c.walkMargin=.255
  c.dock={gate,booths,loads}
}

function concession(t,p,order,bay){
  const {w,key,number,active,office}=bay
  const {block,rod,shadow}=t,r=postRoll(key),paint=order.paint
  const half=w*.5,opening=half-.267
  const colour=office?[1.63,1.23,.69]:tint(order.tube,1.48)
  shadow(0,0,0,w+.54,.783,.461)
  block(0,1.631,0,w,.109,2.828,tint(paint,.818))
  block(0,.84,2.673,w,1.68,.155,paint)
  block(0,.017,2.34,w,.141,.373,tint(paint,.61))
  for(const k of sides){
    const x=k*(half-.068)
    block(x,.81,0,.136,1.595,2.677,paint)
    block(k*(half-.138),-.001,0,.275,.154,2.443,paint)
    block(x,-.103,.079,.13,.086,.766,rubber,840)
    for(const j of [.253,.618])block(x,-.15,j,.13,.017,.101,gold)
    block(x,-.087,.847,.028,.026,1.562,tint(silver,.729),836)
    rod([k*(half-.197),1.689,.187],[0,1.689,1.36],.021,zinc)
    rod([k*(half-.197),1.689,2.491],[0,1.689,1.36],.021,zinc)
  }
  block(0,.69,2.51,1.39,.297,.145,zinc)
  for(const k of sides)rod([-.606,.69+k*.069,2.479],[.606,.69+k*.069,2.479],.027,colour,21,10)
  const name=number+'   '+(office?order.office:order.store)
  if(office){
    // Cashier's ledge, numbered key board, closed half of a sliding
    // window and an open hatch with a pneumatic receiver just behind.
    block(0,.061,0,w-.166,.168,.911,tint(paint,.894))
    block(0,.091,.907,w-.188,.617,.069,tint(ceramic,.731),837)
    for(let i=0;i<11;i++)block(-opening+(2*i+1)*opening/11,-.032,.073,.021,.027,.79,tint(paint,.636))
    for(const k of [-1,0,1]){
      const x=(k+.5)*opening*.632
      block(x,.119,.976,.037,.089,1.39,zinc,836)
    }
    block(0,.095,2.153,w-.327,.074,.047,tint(silver,.531))
    enamel(t,0,-.071,2.503,2.43,.327,ink,name)
    block(.398,1.512,1.016,1.749,.076,1.029,tint(paint,.698))
    for(let j=0;j<3;j++)for(let i=0;i<9;i++){
      const x=-.318+.18*i,z=1.881-.281*j
      rod([x,1.484,z],[x,1.407,z],.015,brassFinish)
      if(r()>.3+.67*p.clutter)continue
      block(x,1.412,z-.138,.018,.02,.146,zinc)
      block(x,1.388,z-.211,.091,.021,.109,i%4?ceramic:gold)
    }
    if(p.clutter>.127){
      block(.85,.082,.976,.391,.274,.106,paperFinish,841)
      rod([.77,.013,1.088],[.92,.109,1.088],.007,red,837)
      block(.84,.16,1.082,.141,.073,.017,ink,840)
    }
    // Wired fire glass is in the decal pass, in front of the lit bay.
    for(const k of [1,2]){
      const x=-.316*opening+(k-1)*.632*opening
      const put=(u,v)=>t.api.vert(t.pt([x+.632*opening*u,.128,.986+1.17*v]),t.dir(front),844,u,v,zinc)
      t.api.decal(put(0,0),put(1,0),put(0,1),put(1,1))
    }
    const [x,y,z]=t.pt([-1.132,1.542,0])
    tubeReceiver(fixture(t.api,x,y,z,t.dir([1,0,0])[0]),order,active,2.673)
  }else{
    const colour=tint(paint,1.29)
    blind(t,w-.614,0,2.375,colour,active)
    enamel(t,0,-.259,2.506,1.83,.24,ink,name)
    if(active){
      // A stopped flatbed in the next bay. The broad wheels and rubber
      // toe guard come into view before the upper part of its cargo.
      const tone=tint(gold,.673)
      block(-.449,.728,.272,1.511,.786,.091,tone)
      block(-.449,.326,.293,1.519,.027,.038,rubber,840)
      for(const i of [-1,1]){
        const x=-.452+.596*i
        for(const y of [.437,1.044]){
          rod([x,y,.226],[x,y,.289],.034,silver)
          t.cylinder([x,y-.052,.112],[x,y+.052,.112],.112,rubber,840,12)
          t.cylinder([x,y-.057,.112],[x,y+.057,.112],.053,zinc,836,10)
        }
        rod([x,1.083,.362],[x,1.083,1.27],.034,tone,835)
      }
      rod([-1.048,1.083,1.269],[.144,1.083,1.269],.034,tone,835)
      if(p.clutter>.081){
        block(-.614,.673,.363,.78,.599,.479,paperFinish,842)
        block(-.614,.673,.802,.793,.616,.059,tint(paperFinish,.81),842)
        for(const k of sides)block(-.614+.19*k,.673,.363,.036,.622,.503,rubber,840)
      }
    }
  }
}
const paperFinish=[.672,.489,.257],brassFinish=[.471,.34,.128]

export function loadingFloor(room,api,floor){
  const {order,dock}=room.custom
  for(const b of dock.booths)concession(fixture(api,b.x,b.y,floor,b.inward),room.profile,order,b)
  for(const [x,y,key,dir] of dock.loads)pallet(api,room.profile,order,x,y,floor,key,dir)
}
