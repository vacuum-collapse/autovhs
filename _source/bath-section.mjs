// A measured plan and section, derived from the same itinerary and
// walking line as the player. The file is for inspection outside playback.
// FILE=/tmp/baths.svg CONTROLS='complexity=1' node bath-section.mjs 18 31 52
import {writeFileSync} from 'node:fs'
import {itinerary} from './dist/itinerary.js'
import {opening} from './dist/opening.js'
import {sectionSpec} from './dist/cue.js'
import {readControls} from './dist/profile.js'
import {lightPlan} from './dist/fittings.js'
import {walkingLine} from './dist/footpath.js'
import {decisions} from './dist/decisions.js'
const ids=process.argv.slice(2).map(Number)
const seeds=ids.length?ids:[18,31,52]
const controls=readControls(new URLSearchParams(process.env.CONTROLS||''))
const visits=seeds.map(seed=>{
  const {first,choose}=opening(new URLSearchParams({seed,start:'pool'}),{})
  const next=itinerary(seed,first,choose,controls)
  const spec=prev=>sectionSpec(prev,first,next,seed,controls)
  const base=lightPlan(spec(null)).room
  const room=lightPlan(first?spec(base):spec(null)).room
  if(!room.custom.learner)throw Error('Seed '+seed+' gives the original Riverside Baths on this profile.')
  return {seed,room}
})
const {min,max,abs,round}=Math
const n=x=>Math.round(x*100)/100
const w=428,W=w*visits.length+60,scale=12.4
const length=max(...visits.map(v=>v.room.depth)),floor=210+round(scale*length),H=floor+338
const line='#22373a',warm='#b64627',blue='#08748a',tile='#d0dbd9',sheet='#f7f5ef'
const out=[`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`]
function rect(x,y,w,h,fill,stroke='none',weight=1){
  out.push(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}" stroke="${stroke}" stroke-width="${weight}"/>`)
}
function path(points,color,width=1,fill='none'){
  const d=points.map(([x,y])=>n(x)+','+n(y)).join(' ')
  out.push(`<polyline points="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`)
}
function dot(x,y,r,color){
  out.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${color}"/>`)
}
function text(x,y,value,size=14,color=line,weight=400,anchor='start'){
  out.push(`<text x="${n(x)}" y="${n(y)}" text-anchor="${anchor}" font-family="DejaVu Sans" font-size="${size}" font-weight="${weight}" fill="${color}">${value}</text>`)
}
rect(0,0,W,H,sheet)
text(49,46,'Riverside Baths',33,line,700)
text(50,76,'School wing   /   Route plans and dry gallery elevations',16,blue)
path([[49,98],[W-49,98]],line,2)
if(visits.length>=2){
  const k=W-464
  path([[k,49],[k+37,49]],warm,4)
  text(k+46,54,'Walk',14)
  rect(k+118,40,25,17,'#82cbd6',blue)
  text(k+154,54,'Bath',14)
  rect(k+224,40,25,17,tile,line)
  text(k+259,54,'Dry gallery',14)
  dot(k+372,49,9,line)
  text(k+372,53,'1',12,sheet,700,'middle')
  text(k+387,54,'Stop',13)
  text(k,78,'Same plan scale throughout. Enter at the lower edge.',14,blue)
}
const names={poolTap:'Tap',poolLock:'Cubicles',poolReturn:'Return',water:'Key'}
for(const [j,{seed,room:r}] of visits.entries()){
  const x0=30+w*j,mid=x0+w*.5,X=x=>mid+x*scale,Y=y=>floor-y*scale
  const c=r.custom,g=c.tunnel
  const plan=([x,y])=>[X(x),Y(y)]
  const segment=(x,y,u,v,col,h)=>path([[X(x),Y(y)],[X(u),Y(v)]],col,h)
  const block=(x,y,u,v,col,ink='none',h=.8)=>rect(X(min(x,u)),Y(max(y,v)),abs(x-u)*scale,abs(y-v)*scale,col,ink,h)
  if(j)path([[x0,113],[x0,H-48]],'#c5cdc8',1)
  text(x0+21,134,'Seed '+seed,22,line,700)
  text(x0+21,157,r.length.toFixed(1)+' m walk   /   '+g.count+' panes   /   '+c.roof.kind+' roof',14,blue)
  text(x0+21,180,c.stops.map(q=>names[q.type]).join('   →   '),14,line)
  block(-12,0,12,r.depth,'#fffefa',line,1.3)
  for(const band of c.bands){
    if(band.type==='change'){
      block(-11.98,band.a,11.98,band.b,'#ede7d7')
      for(const row of band.rows){
        for(const i of [-1,1]){
          const x=row.x+row.half*i
          segment(x,row.a,x,row.b,line,2)
          const p=r.profile,index=row.aisle
          const booth=index===band.active&&i===row.dir,span=row.b-row.a
          const pressed=i!==row.dir&&(index===band.active||index%2===0)
          if(c.court&&abs(c.court.x-row.x)<.002){
            const q=c.court
            block(x,q.a,x-i*(i===q.side?.622:.417),q.b,'#b0c9cd',line)
          }else if(booth||pressed&&p.density>.055){
            const n=booth?c.doorBank.count:min(12,Math.floor((span-.61)/.384),4+Math.floor(10.731*p.density))
            const a=n*-.5*(booth?c.doorBank.step:.384),half=booth?.685:.398
            block(x,row.y+a,x-i*half,row.y-a,'#b4b8aa',line)
            for(let k=1;k<n;k++)segment(x,row.y+a-2*a*k/n,x-i*half,row.y+a-2*a*k/n,line,.5)
          }else if(p.density>.055&&(band.route.includes(row.x)||p.density>.516)){
            const a=.5*(min(3.876,span-.782)+.14)
            block(x-i*.27,row.y-a,x-i*.591,row.y+a,'#c7ab7d',line,.4)
          }
        }
      }
    }
    if(band.type==='nursery'){
      block(-11.98,band.a,11.98,band.b,'#e5e3d8')
      segment(band.sill,band.a+2.92,band.sill,band.b-2.92,line,3)
    }
  }
  for(const t of c.gates){
    segment(-12,t.y,t.x-t.half,t.y,line,3)
    segment(t.x+t.half,t.y,12,t.y,line,3)
  }
  for(const q of [...c.basins,...(c.wash?[c.wash]:[])]){
    block(q.l,q.a,q.r,q.b,'#9dd2d7',blue)
    if(q.lanes){
      const step=(q.r-q.l)/3
      for(let i=0;i<3;i++){
        const x=q.l+step*(i+.5)
        segment(x,q.a+.8,x,q.b-.8,blue,1.1)
        for(const y of [q.a+.8,q.b-.8])segment(x-.54,y,x+.54,y,blue,1.1)
      }
    }
  }
  if(c.tiers){
    const t=c.tiers
    for(let i=0;i<t.count;i++){
      const x=t.x+t.nx*t.pitch*i
      block(x,t.y-t.w*.5,x+t.nx*.62,t.y+t.w*.5,'#c7ab7d',line,.4)
    }
  }
  block(g.l,g.a,g.r,g.b,tile,line)
  for(let i=0;i<=g.steps;i++){
    segment(g.l,g.a+i*g.run,g.r,g.a+i*g.run,line,.67)
    segment(g.l,g.b-i*g.run,g.r,g.b-i*g.run,line,.67)
  }
  for(const q of c.glass)segment(g.inner,q.a,g.inner,q.b,blue,3.8)
  for(const q of c.showcases)segment(q.x-1.08,q.y,q.x+1.08,q.y,blue,2.4)
  if(c.returns){
    const q=c.returns
    segment(q.x-.772,q.y,q.x+.772,q.y,'#89643a',2.4)
  }
  if(c.trainingReel){
    const q=c.trainingReel
    dot(X(q.x),Y(q.y),.56*scale,'#ae493e')
  }
  for(const q of [c.tap,c.key].filter(Boolean)){
    dot(X(q.x),Y(q.y),5,sheet)
    dot(X(q.x),Y(q.y),3.7,warm)
  }
  const cue=decisions(r,()=>{},false),lineOfWalk=walkingLine(r,cue.marks)
  const points=[]
  for(let s=.006;s<r.length;s+=.064)points.push(plan(lineOfWalk(r,s)))
  path(points,sheet,5.3)
  path(points,warm,2.65)
  const span=max(...visits.map(v=>v.room.custom.tunnel.b-v.room.custom.tunnel.a)),ratio=369/span
  for(const [i,t] of c.stops.entries()){
    if(t.type==='water'||t.type==='poolReturn')segment(t.x,t.y,c.key.x,c.key.y,warm,1.4)
    dot(X(t.x),Y(t.y),9.2,line)
    text(X(t.x),Y(t.y)+4.1,String(i+1),12,sheet,700,'middle')
  }
  dot(X(r.entry),floor,4,warm)
  text(X(r.entry),floor+22,'IN',13,warm,700,'middle')
  text(X(r.exit),Y(r.depth)-9,'OUT',12,warm,700,'middle')
  path([[x0+22,floor+49],[x0+w-22,floor+49]],line,1)
  text(x0+22,floor+80,'Dry gallery',19,line,700)
  text(x0+22,floor+102,Math.abs(.205-g.gz).toFixed(2)+' m down   /   '+g.steps+' steps each end',14,blue)
  const base=floor+202,dx=mid-(g.b-g.a)*.5*ratio
  const U=y=>dx+(y-g.a)*ratio,V=z=>base-z*17.1
  const stairs=[]
  for(let i=0;i<g.steps;i++){
    const v=V(.205-(i+.5)*g.rise)
    stairs.push([U(g.a+g.run*i),v],[U(g.a+g.run*(i+1)),v])
  }
  path([...stairs,[U(g.A),V(g.gz)],[U(g.B),V(g.gz)],...stairs.slice().reverse().map(([x,y])=>[mid*2-x,y])],line,2)
  rect(U(g.A),V(.205),U(g.B)-U(g.A),V(g.zTop)-V(.205),line)
  for(const p of c.glass){
    rect(U(p.a),V(p.Z),U(p.b)-U(p.a),V(p.z)-V(p.Z),'#82cbd6',blue,.8)
    if(p.featured)dot(U(p.y),V(p.z*.5+p.Z*.5),2.6,warm)
  }
  const d=c.basins[0].d,labels=t=>t.toFixed(1)+' m'
  text(x0+22,floor+140,'Pool depth '+labels(d),14,line,700)
  text(x0+22,floor+162,'Plates read '+labels(d)+(g.deep?' to '+labels(d+.47*(g.count-1)):''),14,g.deep?warm:blue)
}
path([[49,H-45],[W-49,H-45]],line,1.5)
text(49,H-21,'No Through Way     /     ?start=pool',14,line,700)
if(visits.length>=2)text(W-49,H-21,'Gallery sections enlarged vertically',13,blue,400,'end')
out.push('</svg>')
writeFileSync(process.env.FILE||'baths.svg',out.join('\n'))

