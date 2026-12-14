// A loose floor is a miniature version of the sale hall's gravity
// problem. Each breach, shelf or failed household has its own random
// stream and allowed stock. Rooms choose where the material came from.
import {random} from './plan.js'
import {lotStream} from './lot-stream.js'
import {lotsByName,packLot,turnLot,lotBurial} from './lot-arrange.js'
import {debrisLots} from './debris-kit.js'
import {debrisSites} from './debris-site.js'
import {recordsPlan} from './records.js'
import {officeStations} from './office-zones.js'
import {stationLights,localPanels} from './zone-light.js'
import {screenBulletin} from './bulletin.js'
const {floor,round,abs,min,max,PI,sqrt,imul}=Math
const items=[...Object.values(lotsByName),...debrisLots]
const get=Object.fromEntries(items.map(o=>[o.id,[o]]))
for(const a of items){
  if(a.kind!==a.id)(get[a.kind]??(get[a.kind]=[])).push(a)
}
const choices={
  plaster:['plaster','plaster','plaster','plaster'],tile:['tile','tile','tile'],
  glass:['glass','glass'],wood:['wood','wood','wood'],
  paper:['paper-folder','paper-folder','broadsheet','magazine-bundle','book'],
  cloth:['cloth','cloth'],upholstery:['cushion','cushion','cloth'],
  boxes:['box','parcel','archive-box','shoe-box','crate'],
  books:['book','book','atlas','street-directory','magazine-bundle'],
  files:['ring-file','paper-folder','broadsheet','archive-box'],
  household:['clock','clock','tableLamp','paper','book','shoe-box'],
  classroom:['exercise','exercise','chalk','rubber','rule','square','satchel','book','exercise','pencil'],
  pens:['pencil','chalk','chalk','rubber','rule','square','exercise'],
  schoolbag:['satchel','exercise','pencil','exercise','book','rule'],chairs:['chair','chair','chair'],
  crockery:['crockery'],lamps:['lamp','tableLamp','tableLamp'],
  contents:['book','box','paper','clock','file']
}
const groups={
  living:['upholstery','cloth','household','paper','plaster','wood'],
  office:['paper','files','boxes','plaster','wood','glass'],
  hotel:['cloth','paper','plaster','wood','household'],
  kitchen:['tile','crockery','cloth','wood','household'],
  school:['classroom','paper','books','plaster','wood'],
  mall:['boxes','cloth','paper','glass','tile'],
  service:['wood','boxes','paper','glass'],
  pool:['cloth','tile','glass','plaster'],records:['files','boxes','paper','books','wood']
}
const movers={
  living:['chestnut-club','scroll-settee','futon-bench','bow-lounger','writing-desk','spindle-chair'],
  hotel:['chestnut-club','writing-desk','spindle-chair','bow-lounger'],
  records:['card-file','card-file','writing-desk','archive-box'],
  kitchen:['wire-shell','spindle-chair','tube-stack','writing-desk'],
  school:['tube-stack','wire-shell','tube-stack','writing-desk','tanker-desk'],
  service:['card-file','tanker-desk','tube-stack','box','crate'],
  mall:['card-file','wire-shell','tube-stack','crate','box'],
  office:['card-file','writing-desk','tube-stack','tanker-desk','wire-shell']
}
const broken=new Set(['plaster','wood','glass','tile','crockery'])
const usuallyFlat=new Set(['book','paper','tile','exercise','chalk','square','rule','pencil','satchel'])
const clamp=v=>min(1,max(0,v))
function settle(site,patch,profile,limit){
  const {bed,mid,width,depth,x,y}=site
  const {stack,drop}=bed
  const {seed,kind='office',pile=false,damage=.43,amount=.56}=patch
  const {density,disorder,clutter,wear,age,cleanliness}=profile
  const materials=patch.stocks||groups[kind]||groups.office
  const blocks=materials.filter(s=>broken.has(s)).flatMap(s=>choices[s])
  const loose=materials.filter(s=>!broken.has(s)).flatMap(s=>choices[s]||[])
  const contents=movers[kind]||movers.office
  const area=width*depth
  // Keep the intended chronology of an authored collapse, while a
  // maintenance override can clear the floor all the way to pristine.
  const exposed=clamp(.24*age+.56*wear+.48*(1-cleanliness))
  const rubble=profile.rubble??clamp(.19+exposed*.75)
  let r=random(seed^0x5483087d)
  const pick=a=>a[floor(r()*a.length)]
  const jitter=v=>v*(r()-.5)
  const find=name=>get[name]?pick(get[name]):null
  const angle=width<depth?PI/2:0
  const bad=clamp(.64*damage+.56*disorder)
  const scatter=.14+1.79*bad
  const target=round(clamp(amount)*density*(2.45+1.93*area))
  if(pile&&target>0){
    const series=pick(contents)
    const facing=patch.facing,flip=random(seed^0x270f1de5)
    const anchors=[mid,[x+.28*width,y+.69*depth],[x+.71*width,y+.311*depth]]
    for(let i=0;i<target*5+4&&stack.length<min(target,limit);i++){
      const item=find(r()<.363?series:pick(contents))
      if(!item)continue
      let a=angle+(r()<.253?PI*.5:0)+(r()<.464?PI:0)+jitter(scatter)
      // Seats carried into a room tend to face its centre. Reverse
      // some proposals before testing their real rotated footprints.
      if(facing&&(item.kind==='sofa'||item.kind==='armchair'||item.kind==='chair')&&
          facing[0]*Math.sin(a)-facing[1]*Math.cos(a)<-.11&&flip()<.746)a+=PI
      const base=i<3?anchors[i]:[mid[0]+jitter(.79*width),mid[1]+jitter(.79*depth)]
      const side=r()<bad*.472?floor(r()*6):undefined
      const levels=1+floor(3.43*r()*amount)
      packLot(bed,{item,x:base[0],y:base[1],a,side,r,levels,disorder:bad,limit})
    }
    // Narrow sites are often too small for a desk but quite large
    // enough for a leaning pair of chairs and a dislodged cushion.
    for(let i=0;i<target*3&&stack.length<min(target,limit);i++){
      const item=find(kind==='living'&&r()<.42?'cushion':'chair')
      drop(item,mid[0]+jitter(.79*width),mid[1]+jitter(.79*depth),turnLot(jitter(PI*2),
        r()<.462*bad?floor(r()*6):0),true)
    }
  }
  // Broken materials gather nearer their source. A few chips travel a
  // long way. Do not scatter shards among intact loose possessions if
  // the source is merely an open cupboard.
  function scatterSet(options,count,fractures){
    if(!options.length||!count)return
    const goal=min(limit,stack.length+count),limited=new Map()
    const caps={beaker:2,handle:2,'day-pack':2,'pencil-case':2,'board-rubber':1,square:1,rule:2}
    const centers=Array.from({length:1+floor(r()*2.2)},()=>[mid[0]+jitter(.57*width),mid[1]+jitter(.47*depth)])
    for(let i=0;i<count*3+2&&stack.length<goal;i++){
      const item=find(pick(options))
      if(!item)continue
      const tag=item.id.startsWith('beaker-')?'beaker':item.id
      if(limited.get(tag)>=caps[tag])continue
      const support=!fractures&&stack.length&&r()<.207?pick(stack):null
      const [a,b]=pick(centers)
      const spread=.131+r()*.987
      const X=support?support.com[0]+jitter(.107):a+width*jitter(spread)
      const Y=support?support.com[1]+jitter(.125):b+depth*jitter(spread)
      // Flat stock rarely comes to rest standing on its thin edge.
      const turn=fractures?0:r()<bad*(usuallyFlat.has(item.kind)?.052:.439)?floor(6*r()):0
      const yaw=angle+(r()<.36?PI*.5:0)+jitter(fractures?2*PI:2*scatter)
      const hit=drop(item,X,Y,turnLot(yaw,turn),i<12||turn!==0)
      if(hit&&caps[tag])limited.set(tag,1+(limited.get(tag)||0))
      if(hit&&item.kind==='book'&&r()<.468&&stack.length<goal){
        const n=1+floor(r()*5*amount)
        for(let j=0;j<n&&stack.length<goal;j++){
          if(!drop(find('book'),X+jitter(.051),Y+jitter(.043),turnLot(yaw+jitter(.478))))break
        }
      }
    }
  }
  r=random(seed^0xa728ec5b)
  const litter=round(amount*sqrt(clutter)*(3.48+4.937*sqrt(area))*(pile?1.57:1))
  scatterSet(loose,litter,false)
  r=random(seed^0xf73aa806)
  const fragments=round(damage*amount*rubble*(15.327+24.92*sqrt(area)))
  scatterSet(blocks,fragments,true)
  return lotBurial(stack)
}

// Keep the plan and the settled state independently inspectable. The
// mesh carries just a few counts after its transfer to the renderer.
export function placeDebris(room,visitor=()=>{},stationVisitor=()=>{}){
  const patches=room.custom?.debris||room.spills||[]
  const p=room.profile
  const report={objects:0,patches:0,fragments:0,stories:0,stock:{}}
  report.furnishings=0
  if(!patches.length&&!room.lease?.grid||p.classic)return report
  const open=debrisSites(room)
  const reserve=room.spills||room.lease?recordsPlan(room).map(({area:b})=>[b.x-.048,b.y-.048,b.X+.048,b.Y+.048]):[]
  report.furnishings=officeStations(room,open,reserve,stationVisitor)
  for(let i=0;i<patches.length&&report.objects<516;i++){
    const q=patches[i],site=open(reserve.length?{...q,blocked:[...reserve,...(q.blocked||[])]}:q)
    if(!site)continue
    const seed=q.seed??(p.seed^imul(i+1,0x68bc21eb))
    const stack=settle(site,{...q,seed},p,min(q.pile?67:44,516-report.objects))
    if(!stack.length)continue
    report.patches++
    for(const b of stack){
      const k=b.item.kind
      report.objects++
      report.stock[k]=(report.stock[k]||0)+1
      if(broken.has(k))report.fragments++
      if(b.bearing.some(p=>p.other))report.stories++
    }
    visitor(stack,q,site,i,seed)
    site.done()
  }
  return report
}

export function buildDebris(room,api){
  if(!(room.custom?.debris?.length||room.spills?.length||room.lease?.grid&&room.profile.density>0)||room.profile.classic)return
  const stream=lotStream(!!room.lease?.grid),level=2**(2.6*(room.profile.lighting-.5))
  const up=[0,0,1],stations=[]
  room.salvage=placeDebris(room,(stack,q,site,index,seed)=>{
    const r=random(seed^0x36c10aef)
    const hue={}
    for(const b of stack){
      const {item,axes,shade,contacts}=b
      const t=r(),pigment=broken.has(item.kind)?(hue[item.kind]??(hue[item.kind]=t)):t
      const color=item.colors[floor(pigment*item.colors.length)]
      const o=b.origin.slice()
      o[2]+=site.z
      const z=site.z+min(2.31,max(.092,b.com[2]+.16))
      const sky=api.light(b.o[0],b.o[1],z,up)
      const illum=sky.map(v=>.22+.79*min(1.71,v/level))
      let panels
      if(room.lease?.grid){
        illum.banks=sky.banks
        panels=localPanels(room,b.o[0],b.o[1],z,level)
      }
      stream.place(item,o,axes,color,illum,.01+.98*r(),shade,contacts,panels)
      if(b.z>.051)continue
      // Plant the contact at the actual foot, even under a chair on
      // its side. A rotated chip never gets its axis-aligned envelope
      // printed on the floor. Porous and irregular edges taper inward.
      const soft=broken.has(item.kind)||['satchel','cloth','cushion','lamp','tableLamp'].includes(item.kind)
      for(const q of b.cells)if(q.z<.052){
        const [x,y]=q.o
        let c=1,s=0,w=q.X-q.x,d=q.Y-q.y
        if(q.level){
          const i=axes.findIndex(n=>abs(n[2])<.001)
          const j=axes.findIndex((n,k)=>i!==k&&abs(n[2])<.001)
          c=axes[i][0];s=axes[i][1]
          w=q.h[i]*2;d=q.h[j]*2
        }
        const spread=.009+.133*min(.371,b.Z)+.38*q.z
        const W=w+2*spread,D=d+2*spread
        const edge=soft||!q.level?.5:.127
        const strength=(soft?.273:.411)/(1+16*q.z)
        api.face([x-.5*c*W+.5*s*D,y-.5*s*W-.5*c*D,site.z+.00094],
          [c*W,s*W,0],[-s*D,c*D,0],up,15,4096,[max(edge,spread/W),max(edge,spread/D),-strength])
      }
    }
  },station=>stations.push(station))
  const recording=screenBulletin(room,stations)
  for(const station of stations)stationLights(room,api,stream,level,station)
  if(room.salvage.objects+room.salvage.furnishings){
    room.lots=stream.finish()
    if(recording)room.lots.recording=recording
  }
}
