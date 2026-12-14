// Fold desks top to top, load cabinets or stand them on end, roll a
// settee onto its side, unbox a carton. These are proposed actions.
// The support solver decides if any of them can stay where they land.
import {lotBasis} from './lot-basis.js'
import {lotBed,lotRect} from './lot-fit.js'
import {officeLots} from './lot-office.js'
import {loungeLots} from './lot-lounge.js'
import {lampLots} from './lot-lamps.js'
import {smallLots} from './lot-small.js'
import {random} from './plan.js'
const {spin,identity}=lotBasis
const {PI,min,max,floor,round,sqrt}=Math
const all=[...officeLots,...loungeLots,...lampLots,...smallLots]
export const lotsByName=Object.fromEntries(all.map(o=>[o.id,o]))
const byKind={}
for(const m of all)(byKind[m.kind]??(byKind[m.kind]=[])).push(m)
const topics=[
  ['sofa','armchair','sofa','cabinet','chair','desk'],
  ['desk','cabinet','desk','cabinet','chair','chair'],
  ['chair','chair','chair','desk','armchair','cabinet'],
  ['sofa','chair','sofa','sofa','armchair','armchair'],
  ['desk','desk','desk','cabinet','chair','cabinet'],
  ['cabinet','chair','armchair','sofa','desk','sofa']
]
const large=['desk','cabinet','sofa','armchair','chair']
const sideways=[[0,0],[PI,0],[PI/2,0],[0,PI/2],[-PI/2,0],[0,-PI/2]]
export function turnLot(yaw,side=0){return spin([...sideways[side],yaw])}

// Removers put compatible surfaces together first. Two leaves of a
// desk face each other, seats are turned into pairs, the next chaise
// goes in end first. A failed support becomes the edge of the pile.
// The same actions work in the much smaller patches in other wings.
export function packLot(bed,config){
  const {x,y,a=0,item,r,levels,disorder=.5,limit=96,tumble=true}=config
  const jitter=v=>v*disorder*(r()-.5)
  let base=config.side,turns
  if(item.kind==='desk'){
    base??=0;turns=[1,0,1,1]
  }else if(item.kind==='cabinet'){
    base??=r()<.63?0:3;turns=[base,3,2,5]
  }else if(item.kind==='chair'){
    base??=0;turns=base?[base,base,0,1]:[1,2,1]
  }else if(item.kind==='armchair'||item.kind==='sofa'){
    base??=item.id==='scroll-settee'&&r()<.53?(r()<.5?3:2):0
    turns=base?[base,2,4,0]:[1,2,1]
  }else{
    base??=0;turns=[base]
  }
  const first=bed.drop(item,x,y,turnLot(a,base))
  if(!first)return
  let last=first
  const high=base===3||base===5
  for(let k=1;k<levels&&bed.stack.length<limit;k++){
    const side=turns[(k-1)%turns.length]
    const shift=item.kind==='chair'?.041:high?.182:.117
    let b
    for(let i=0;i<3;i++){
      const gap=i===1?.006:shift
      const angle=a+jitter(i===1?.056:.448)
      const face=i<2?side:turns[floor(r()*turns.length)]
      const flip=i===2&&r()<.53?PI:0
      b=bed.drop(item,x+jitter(gap),y+jitter(gap),turnLot(angle+flip,face),i===2&&tumble)
      if(b)break
    }
    if(!b)break
    last=b
  }
  return last
}

// Keep the same set of foundation neighbours when adding loose contents.
// An increase in clutter therefore doesn't rebuild a corridor's walls.
export function settleBay(seed,profile,options={}){
  const {density,disorder,clutter}=profile
  const {w=4.52,d=3.63,height=4.32,hero=false,limit=77}=options
  const blocked=[]
  const row=lotBed({height,polygon:lotRect(0,0,w,d),blocked})
  const {stack,drop}=row
  let r=random(seed^0x7432aa9c)
  const pick=a=>a?.[floor(r()*a.length)]
  const named=s=>lotsByName[s]||pick(byKind[s])
  const scale=r(),type=options.type??floor(r()*topics.length)
  const topic=topics[type]
  const many=density>0?min(1,.272+.98*sqrt(density)):0
  const angle=(a=.84)=>(r()-.5)*a*(.092+.915*disorder)
  const choose=(f=.5)=>r()<f
  const side=()=>choose()?1:-1
  const point=()=>(r()-.5)*.842
  const heavy=()=>named(choose(.84)?pick(topic):pick(large))
  const offset=(v,s)=>v+(r()-.5)*s*disorder
  let tipBudget=options.tips??(3+round(8*disorder))
  const tip=()=>tipBudget-->0

  if(!hero&&many&&choose(.62+many*.363)){
    const aisle=choose(.5)?1:-1
    const count=Math.ceil(many*(1.71+3.81*r()))
    const tilt=angle(.392)
    const palettes=[
      ['scroll-settee','chestnut-club','bow-lounger','futon-bench'],
      ['tanker-desk','writing-desk','wire-shell','tube-stack'],
      ['tube-stack','spindle-chair','wire-shell','writing-desk'],
      ['scroll-settee','bow-lounger','futon-bench','scroll-settee'],
      ['writing-desk','card-file','tube-stack','writing-desk'],
      ['scroll-settee','card-file','wire-shell','chestnut-club']
    ]
    const cohort=palettes[type]
    const popular=pick(cohort)
    const rows=[[-.964,.76],[.998,-.749],[.89,.767],[-1.171,-.77],[0,0],[1.524,0]]
    for(let i=0;i<count&&stack.length<limit;i++){
      const [x0,y0]=rows[i]
      const x=x0*aisle+angle(.598),y=y0+angle(.59)
      const a=tilt+angle(.502)+(choose(.31)?PI/2:choose(.37)?PI:0)
      const item=named(choose(.58)?popular:pick(cohort))
      const levels=2+floor((2.3+2.25*scale)*many*r())
      const choice=item.id==='wire-shell'&&choose(.53)?3:undefined
      const support=packLot(row,{x,y,a,item,levels,disorder,r,limit,side:choice})
      if(!support||support.Z>height-.44||!choose(.86))continue
      // The final few things in the van go wherever they can catch.
      for(let j=0;j<4;j++){
        const loose=named(pick(['chair','cushion','armchair','sofa','box','chair','desk']))
        const turn=pick([0,2,3,4,5])
        const yaw=a+angle(1.11)
        const b=drop(loose,offset(support.com[0],.73),offset(support.com[1],.62),
          turnLot(yaw,turn),tip())
        if(b)break
      }
    }
  }

  if(hero){
    // The pair of cabinets is built from a single seed. One ticket is
    // changed on return. The small box above the card has just shifted.
    const file=drop(named('card-file'),0,-1.052,identity)
    if(file)file.ticket=true
    const parcel=drop(named('parcel'),.024,-1.097,turnLot(-.106))
    if(parcel)parcel.slip=true
    // Keep a free swept volume over the drawer fronts and the parcel
    // that will slide on top. No later body can use it for support.
    blocked.push([-.251,-d/2,.281,-.715])
    if(many){
      const lamp=drop(named('brass-uplighter'),.463,-.363,turnLot(.81))
      if(lamp)lamp.glow=true
      blocked.push([.29,-.536,.636,-.188])
      drop(named('writing-desk'),-1.026,-1.108,turnLot(.097))
      drop(named('ceramic-column'),-.841,-1.117,turnLot(.24))
      drop(named('archive-box'),-1.367,-1.189,turnLot(-.169))
      drop(named('tube-stack'),.753,-1.157,turnLot(-.312))
      drop(named('scroll-settee'),-.953,.267,turnLot(.013))
      drop(named('chestnut-club'),1.467,.794,turnLot(-.58,3),true)
    }
  }
  // Dense islands have one or more tall cores, each assembled from
  // supported items, never a single tall placeholder used up close.
  const cores=round(many*(1.71+3.18*r()))
  const levels=1+floor(3.21*scale)
  for(let k=0;k<cores;k++){
    const X=point()*w,Y=point()*d
    const yaw=floor(r()*4)*PI/2+angle(.624)
    const initial=heavy()
    let support
    for(let i=0;i<5;i++){
      const item=i===0?initial:heavy()
      const radio=choose(.274+.433*disorder)
      const pose=!radio?0:item.kind==='sofa'?pick([2,3,4,5]):item.kind==='desk'?pick([1,1,1,4]):floor(6*r())
      support=drop(item,offset(X,.73),offset(Y,.69),turnLot(yaw+angle(),pose),pose>0&&tip())
      if(support)break
    }
    if(!support)continue
    const special=support.item.kind
    const count=1+floor(levels*many*r())
    for(let n=0;n<count&&support.Z+.32<height;n++){
      let next
      for(let j=0;j<4;j++){
        const same=!j&&choose(.71)
        const item=same?support.item:choose(.49)?heavy():named(pick(['chair','cushion','box']))
        const turn=special==='desk'&&same?(n%2?0:1):choose(.5)?0:floor(6*r())
        const basis=turnLot(yaw+angle(.57)+(choose(.23)?PI:0),turn)
        const x=offset(support.com[0],.313),y=offset(support.com[1],.285)
        next=drop(item,x,y,basis,turn>0&&tip())
        if(next)break
      }
      if(!next)break
      support=next
    }
  }

  const target=min(limit,round(many*(18+17*scale+12*r())))
  for(let i=0;i<target*3&&stack.length<target;i++){
    const u=r(),kind=u<.49?pick(topic):u<.538?'lamp':u<.579?'tableLamp':u<.687?'cushion':u<.76?'box':u<.798?'cabinet':u<.91?'chair':'sofa'
    const item=named(kind)
    const a=round(r()*4)*PI/2+angle(1.59)
    const turn=kind==='lamp'||kind==='tableLamp'?0:choose(.13+.684*disorder)?floor(6*r()):0
    const scatter=choose(.124)&&stack.length?pick(stack):null
    const x=scatter?offset(scatter.com[0],.39):point()*w
    const y=scatter?offset(scatter.com[1],.39):point()*d
    drop(item,x,y,turnLot(a,turn),turn>0&&tip())
  }
  r=random(seed^0xb2379821)
  if(clutter>0){
    // Not every removal has been boxed. Repack a few small volumes
    // crookedly on the same seat, under a chair or on top of a file.
    const count=round((.24+.84*sqrt(clutter))*(7+11*r())*many)
    const goods=['book','file','paper','box','crate','clock','book','file','box','cushion']
    for(let j=0;j<count&&stack.length<limit;j++){
      const books=choose(.269+clutter*.21)
      const target=choose(.414)&&stack.length?pick(stack):null
      let x=target?offset(target.o[0],.36):point()*w
      let y=target?offset(target.o[1],.33):point()*d
      const yaw=floor(r()*4)*PI/2+angle(1.572)
      const count=books?1+floor(8*r()):1+floor(3*r())
      for(let k=0;k<count&&stack.length<limit;k++){
        const item=named(books?'book':pick(goods))
        if(!item)continue
        x=offset(x,.059);y=offset(y,.042)
        const orientation=turnLot(yaw+angle(.54),!books&&choose(.421*disorder)?floor(r()*6):0)
        const hit=drop(item,x,y,orientation,choose(.14)&&tip())
        if(!hit&&k)break
      }
    }
  }
  return stack
}

// Occlusion of the upper hemisphere by neighbouring goods is baked
// once per prototype stack. Leave room for ambient bounce between them.
export function lotBurial(stack){
  // Where solids touch, preserve the support patch in *model* space.
  // This remains valid after rotating a whole bay or viewing it from
  // the other side. The two broadest contacts fit in eight floats.
  const {transposed,minus}=lotBasis
  for(const a of stack)a.contacts=[]
  for(const b of stack){
    const bearings=new Map()
    for(const p of b.bearing)if(p.other){
      let a=bearings.get(p.other)
      if(!a)bearings.set(p.other,a=[])
      a.push([p.x,p.y,p.z])
    }
    for(const [a,points] of bearings){
      const mean=[0,0,0]
      for(const q of points)for(let i=0;i<3;i++)mean[i]+=q[i]/points.length
      let r=.034
      for(const q of points)r+=Math.hypot(...minus(q,mean))/points.length
      r=min(.57,r)
      for(const body of [a,b]){
        const local=transposed(body.axes,minus(mean,body.origin))
        body.contacts.push([...local,r])
      }
    }
  }
  for(const a of stack){
    a.contacts.sort((p,q)=>q[3]-p[3])
    let cover=0,adjacent=0
    for(const b of stack){
      if(a===b||b.Z<a.com[2])continue
      const dx=max(a.x-b.X,b.x-a.X,0),dy=max(a.y-b.Y,b.y-a.Y,0)
      if(dx>.69||dy>.69)continue
      const contact=max(0,min(a.X,b.X)-max(a.x,b.x))*max(0,min(a.Y,b.Y)-max(a.y,b.y))
      const dz=max(0,b.z-a.Z)
      cover+=contact/(((a.X-a.x)*(a.Y-a.y))+.0001)/(.97+dz*dz*2.7)
      adjacent+=min(.64,(b.Z-b.z)*.74)/(1+14*(dx*dx+dy*dy)+2.7*dz*dz)
    }
    a.shade=.413+.587/(1+.657*cover+.122*adjacent)
  }
  return stack
}
