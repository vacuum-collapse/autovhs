// FILE=pool.svg node pool-floor.mjs 2 56 38 104
// Use the actual adjoining rooms to resolve the approach and final door.
import {location} from './test-opening.mjs'
import {walkingLine} from './dist/footpath.js'
import {decisions} from './dist/decisions.js'
import {at} from './dist/plan.js'
import {readControls} from './dist/profile.js'
import {writeFileSync} from 'node:fs'

const {min,max,ceil,round}=Math
const n=x=>round(x*100)/100
const p=readControls(new URLSearchParams(process.env.CONTROLS||'panic=0&drift=1'))
const seeds=process.argv.slice(2).map(Number)
if(!seeds.length)seeds.push(2,56,38,104)
if(!seeds.every(Number.isFinite))throw Error('Use numerical seeds')
const rooms=seeds.map(seed=>location('pool',seed,p).room)
const W=334,H=759,cols=min(4,seeds.length),width=cols*W+28,height=ceil(rooms.length/cols)*H+107
const scale=min(11.9,586/max(...rooms.map(q=>q.depth)))
const a='#19313c',f='#556c75',teal='#037982',fixture='#9db7b7',hot='#be4529'
const svg=[`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" font-family="DejaVu Sans,sans-serif">`]
function box(x,y,w,h,fill){
  svg.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`)
}
function text(x,y,value,size=14,color=a,weight=400,anchor='start'){
  svg.push(`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${value}</text>`)
}
box(0,0,width,height,'#f8f6f0')
text(26,35,'Riverside Leisure',22,a,700)
text(26,57,'Pool routes and water depths',15,f)
if(cols>2){
  for(const [i,[name,c]] of [['Deck','#e0e7e5'],['Shallow','#b8e4e6'],['Deep','#4da0b4'],['Fittings',fixture],['Path',hot]].entries()){
    box(width-549+i*106,39,19,9,c)
    text(width-523+i*106,49,name,13)
  }
}
for(const [i,r] of rooms.entries()){
  const c=r.custom,k=c.links
  const X=x=>n(W*.5+x*scale),Y=y=>n(674-y*scale)
  svg.push(`<g transform="translate(${14+i%cols*W} ${74+H*Math.floor(i/cols)})">`)
  box(6,0,W-12,H-17,'white')
  text(19,31,'Seed '+r.seed,18,a,700)
  text(W-19,31,n(r.length)+' m',16,f,600,'end')
  const description=k?k.paired?'Paired lanes':k.relay?'Staggered tanks':'Long return':
    c.learner?c.bands.map(b=>({hall:'Gallery',change:'Changing',nursery:'Lessons'})[b.type]).join(' · '):
      ['Arcades','Footbath','Blind return'][c.channel]
  text(19,55,description,14,teal,700)
  const area=(x,y,U,V,paint)=>box(X(min(x,U)),Y(max(y,V)),max(.79,n(Math.abs(U-x)*scale)),max(.79,n(Math.abs(y-V)*scale)),paint)
  const spot=(x,y,color,radius=3.24)=>svg.push(`<circle cx="${X(x)}" cy="${Y(y)}" r="${radius}" fill="${color}" stroke="white" stroke-width="1"/>`)
  area(-12,0,12,r.depth,'#e0e7e5')
  if(c.island){
    const t=c.island
    svg.push(`<rect x="${X(t.l)}" y="${Y(t.b)}" width="${n(scale*(t.r-t.l))}" height="${n(scale*(t.b-t.a))}" rx="${n(scale*t.radius)}" fill="#b8e4e6"/>`)
  }
  for(const q of c.basins){
    area(q.l,q.a,q.r,q.b,q.d>=1.5?'#4da0b4':q.d>=1?'#8bced8':'#b8e4e6')
    const count=q.lanes?3:1
    for(let i=0;i<count;i++){
      const x=q.l+(q.r-q.l)*(i+.5)/count
      area(x-.047,q.a+.8,x+.047,q.b-.8,teal)
      for(const y of [q.a+.8,q.b-.8])area(x-.51,y,x+.51,y+.071,teal)
    }
  }
  if(c.wash)area(c.wash.l,c.wash.a,c.wash.r,c.wash.b,'#b8e4e6')
  if(c.tunnel){
    const v=c.tunnel
    area(v.l,v.a,v.r,v.b,'#c7c1af')
    for(let step=0;step<v.steps;step++)for(const y of [v.a+step*v.run,v.b-step*v.run])area(v.l,y,v.r,y+.034,f)
    for(const t of c.glass)area(t.x-.04,t.a,t.x+.04,t.b,teal)
  }
  for(const t of c.gates||[])area(t.x-1.24,t.y-.041,t.x+1.24,t.y+.041,'#f3dbb7')
  for(const b of c.bands||[]){
    if(b.type!=='change')continue
    for(const q of b.rows)for(const d of [-1,1])area(q.x+d*q.half,q.a,q.x+d*(q.half-.72),q.b,fixture)
    for(const t of b.rinse?.rows||[])for(let i=0;i<t.n;i++){
      const x=t.x+(i/t.n-.5)*t.w
      area(x+.054,t.y,x+t.w/t.n-.054,t.y+t.ny*.944,t.wet?'#7eaeba':fixture)
    }
  }
  if(c.gallery){
    const t=c.gallery
    area(t.x,t.a,t.x-t.dir*t.width,t.b,fixture)
  }
  if(c.court){
    const t=c.court
    for(const s of [-1,1])area(t.x+s*t.half,t.a,t.x+s*(t.half-.63),t.b,fixture)
  }
  for(const t of r.walls){
    if(t.z>=1.5||t.Z<.412)continue
    area(t.x,t.y,t.X,t.Y,a)
  }
  for(const t of c.steps)area(t.x-.5*t.width,t.y,t.x+.5*t.width,t.y+(ceil((t.d+.163)/.18)-1)*.314,fixture)
  for(const t of c.ladders)area(t.x-.33,t.y-.157,t.x+.33,t.y+.157,f)
  const line=walkingLine(r,decisions(r,()=>{},false).marks)||at
  const points=r.path.map(q=>{const [x,y]=line(r,q.s);return X(x)+','+Y(y)})
  for(const [stroke,w] of [['white',4.211],[hot,2.288]])
    svg.push(`<polyline points="${points.join(' ')}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`)
  if(c.float)spot(c.float.x,c.float.y,'#d39b27',4.21)
  if(c.background)spot(c.background.x,c.background.y,'#73364a',4.21)
  text(19,701,`${c.basins.length} ${c.basins.length===1?'basin':'basins'} · ${n(r.depth)} m hall`,14,a,600)
  const events=[k?.cut&&'Sideways ladder',c.float&&(c.float.ring?'Floating ring':'Beach ball'),c.board&&'Board',
    c.background?.kind==='chainSet'&&'Return motor',c.background?.kind==='pipeKnock'&&'Live shower',c.learner&&'Key']
  text(19,724,events.filter(Boolean).join(' · ')||'Open deck',13,f)
  svg.push('</g>')
}
text(26,height-20,cols>1?'The route starts at the lower edge. Lengths follow the centreline.':'Enter from the lower edge.',13,f)
svg.push('</svg>')
writeFileSync(process.env.FILE||'pool.svg',svg.join('\n'))
