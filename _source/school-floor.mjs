// Survey the actual plans, with clear wall and case footprints. Use
// FILE=school.svg node school-floor.mjs 2592 0 7 48 for a vector sheet.
import {itinerary} from './dist/itinerary.js'
import {opening} from './dist/opening.js'
import {sectionSpec} from './dist/cue.js'
import {readControls} from './dist/profile.js'
import {lightPlan} from './dist/fittings.js'
import {walkingLine} from './dist/footpath.js'
import {decisions} from './dist/decisions.js'
import {at} from './dist/plan.js'
import {writeFileSync} from 'node:fs'
const {abs,min,max,round}=Math
function wing(seed){
  const u=new URLSearchParams(process.env.CONTROLS||'')
  u.set('start','school');u.set('seed',seed)
  const {first,choose}=opening(u,{})
  const controls=readControls(u),next=itinerary(+seed,first,choose,controls)
  const section=prev=>sectionSpec(prev,first,next,+seed,controls)
  const before=lightPlan(section(null)).room
  return lightPlan(section(before)).room
}
const seeds=process.argv.slice(2).map(Number)
if(!seeds.length)seeds.push(2592,0,7,48)
for(const seed of seeds)if(!Number.isFinite(seed))throw new Error('Expected numerical seeds')
const title=['Direct crossing','Near basket','Seating aisle','Partition opening','Gathered curtain','Near practice net','Far practice net']
const color={ink:'#192f37',tiles:'#e7eceb',floor:'#f1debb',paper:'#f8f6f0',metal:'#82a3aa',blue:'#355c74',
  amber:'#d88143',green:'#47786b',path:'#b63527',back:'#d9ddd9',case:'#7d3654',lines:'#c7a568'}
const cols=min(4,seeds.length),w=430*cols+32,h=816*Math.ceil(seeds.length/cols)+140
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="DejaVu Sans,sans-serif"><rect width="100%" height="100%" fill="${color.paper}"/>`
const tag=s=>svg+=s
const text=(x,y,msg,size=14,fill=color.ink,weight=400,anchor='start')=>tag(`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${msg}</text>`)
text(37,36,'School gym',22,color.ink,700)
text(37,60,'Surveyed walking routes',15,color.blue)
if(cols>1){
  const items=[['Path','path'],['Crossing','green'],['Fittings','metal'],['Trophy','case']]
  for(const [j,[label,k]] of items.entries()){
    const x=w-528+j*124
    tag(`<rect x="${x}" y="39" width="22" height="6" fill="${color[k]}"/>`)
    text(x+30,47,label,14)
  }
}
for(const [i,seed] of seeds.entries()){
  const room=wing(seed),c=room.custom,q=c.crossing,scale=10.4
  const k=n=>Math.round(n*100)/100
  const X=x=>k(215+x*scale),Y=y=>k(728-y*scale)
  const area=(x,y,X1,Y1,paint,stroke='none',weight=1)=>{
    if(X1<x)[X1,x]=[x,X1]
    if(Y1<y)[Y1,y]=[y,Y1]
    tag(`<rect x="${X(x)}" y="${Y(Y1)}" width="${k((X1-x)*scale)}" height="${k((Y1-y)*scale)}" fill="${paint}" stroke="${stroke}" stroke-width="${weight}"/>`)
  }
  const dot=(x,y,r,fill,stroke='none',width=1)=>tag(`<circle cx="${X(x)}" cy="${Y(y)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`)
  tag(`<g transform="translate(${16+i%cols*430},${74+816*Math.floor(i/cols)})">`)
  tag(`<rect x="10" y="7" width="410" height="797" rx="3" fill="#ffffff" stroke="#d7dddb"/>`)
  text(25,36,`Seed ${seed}`,19,color.ink,700)
  text(405,36,`${k(room.length)} m`,16,color.blue,700,'end')
  text(25,61,title[c.court.route],15,color.green,700)
  const inlet=q?.inlet,outlet=q?.outlet,far=c.sign*c.far
  area(inlet?.l??room.entry-1.83,0,inlet?.r??room.entry+1.83,11.44,color.tiles)
  area(-18.3,11.44,18.3,16,color.tiles)
  area(-18.3,16,18.3,42,color.floor)
  area(-18.3,49.54,18.3,53.93,color.tiles)
  area(far-1.83,42,far+1.83,49.74,color.tiles)
  if(outlet)area(outlet.l,42,outlet.r,49.74,color.tiles)
  area(room.exit-1.83,53.93,room.exit+1.83,room.depth,color.tiles)
  for(const cell of [...inlet?.cells||[],...outlet?.cells||[]])if(!cell.occupied)
    area(cell.l,0,cell.r,11.44,color.back)
  area(-14,21.5,14,36.5,'none',color.lines,.95)
  area(-.039,21.5,.039,36.5,color.lines)
  dot(0,29,1.8*scale,'none',color.lines,.95)
  for(const s of [-1,1]){
    area(s*14,26.55,s*8.2,31.45,'none',color.lines,.95)
    area(s*12.855,28.22,s*12.746,29.78,color.blue)
    dot(s*12.425,29,2.1,'none',color.amber)
    const center=c.sign*s*6.79,folded=s===1&&c.retracted
    const width=4.62+.51*c.court.density
    const rows=folded?c.court.rows:max(4,c.court.rows-(s===1?1:0))
    const depth=folded?.081:.562+.038*c.court.scale
    for(const half of [-1,1])for(let row=1;row<=rows;row++){
      const x=center+half*3.13,y=41.87-row*depth
      area(x-.5*width,y,x+.5*width,y+depth-.065,color.amber)
    }
  }
  for(const wall of room.walls){
    if(abs(wall.x)>19&&abs(wall.X)>19||wall.z>=1.5||wall.Z<1.46)continue
    area(max(-18.53,wall.x),wall.y,min(18.53,wall.X),wall.Y,color.ink)
  }
  for(const a of q?.projects||[]){
    const u=a.nx?0:.5*a.w,v=a.nx?.5*a.w:0,d=a.depth
    const pigment=a.type==='case'||a.award?color.case:a.type==='door'?color.blue:color.metal
    area(a.x-u,a.y-v,a.x+u+a.nx*d,a.y+v+a.ny*d,pigment)
  }
  for(const a of q?.screens||[]){
    if(a.kind==='net'){
      area(a.x-.105,a.y,a.x+.105,a.Y,color.green)
      for(const y of [a.y,a.Y])dot(a.x,y,2.5,color.green)
    }else for(const [low,high] of a.leaves)area(a.x-.191,low,a.x+.191,high,color.green)
  }
  const marks=decisions(room,()=>{},false).marks
  const line=walkingLine(room,marks)||at
  const points=[]
  for(let s=0;s<room.length;s+=.089){
    const [x,y]=line(room,s)
    points.push(`${X(x)},${Y(y)}`)
  }
  for(const [stroke,r] of [['white',4.1],[color.path,2.23]])
    tag(`<polyline points="${points.join(' ')}" fill="none" stroke="${stroke}" stroke-width="${r}" stroke-linejoin="round" stroke-linecap="round"/>`)
  for(const mark of marks)dot(...at(room,mark),3.29,color.path,'white',1.31)
  if(q?.away)dot(q.away.x,q.away.y,3.98,color.case,'white',1)
  text(25,756,inlet?`${inlet.cells.length} locker aisles · ${inlet.doors.length} ${inlet.doors.length===1?"opening":"openings"}`:'Original locker corridor',14,color.ink,700)
  text(25,780,(outlet?outlet.twist?'Offset stores':'Crossing stores':'Rear passage')+(q?.away?' · Missing cup':''),14,color.blue)
  tag('</g>')
}
text(37,h-24,'Walking distance follows the centreline. Each plan is drawn to the same scale.',13,color.blue)
if(cols>1){
  tag(`<path d="M ${w-145} ${h-35} v 8 h 104 v -8" stroke="${color.ink}" stroke-width="2" fill="none"/>`)
  text(w-93,h-37,'10 m',13,color.ink,700,'middle')
}
tag('</svg>')
writeFileSync(process.env.FILE||'school.svg',svg)

