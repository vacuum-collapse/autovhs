// node art/stills/lease-maps.mjs reception 4 2592 27 19 > reception.svg
// Use the same entrance, profile, secondary visits and drift as playback.
import {itinerary} from '../../dist/itinerary.js'
import {opening} from '../../dist/opening.js'
import {sectionSpec} from '../../dist/cue.js'
import {classicRooms} from '../../dist/plan.js'
import {lightPlan} from '../../dist/fittings.js'
import {decisions} from '../../dist/decisions.js'
import {walkingLine} from '../../dist/footpath.js'
import {recordsPlan} from '../../dist/records.js'
import {readControls} from '../../dist/profile.js'
const [name,...args]=process.argv.slice(2)
if(!classicRooms.includes(name))throw Error('Choose an office family')
const seeds=args.length?args.map(Number):[4,2592,27,19]
const controls={layout:'linked',...readControls(new URLSearchParams(process.env.CONTROLS||''))}
const n=Math.min(4,seeds.length)
const width=423*n,height=Math.ceil(seeds.length/n)*627+101
const paper='#f6f2e7',wall='#343b36',paint='#738679',red='#b34223'
let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'">'
function rect(x,y,w,h,ink){
  svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+ink+'"/>'
}
function text(x,y,value,size=14,color=wall,weight=500,extra=''){
  svg+='<text x="'+x+'" y="'+y+'" fill="'+color+'" font-size="'+size+'" font-family="DejaVu Sans" font-weight="'+weight+'" '+extra+'>'+value+'</text>'
}
function dot(cx,cy,r,ink){
  svg+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+ink+'"/>'
}
rect(0,0,width,height,paper)
rect(0,0,width,62,wall)
text(19,38,name.toUpperCase()+'     /     LINKED ROOMS',19,paper,700)
const fixed=seeds.map(seed=>{
  const {first,choose}=opening(new URLSearchParams({seed,start:name}),{})
  const story=itinerary(seed,first,choose,controls)
  const enter=sectionSpec(null,first,story,seed,controls)
  const a=lightPlan(enter).room
  return lightPlan(sectionSpec(a,first,story,seed,controls)).room
})
const scale=Math.min(14,480/Math.max(...fixed.map(r=>r.depth)))
for(const [index,room] of fixed.entries()){
  const {seed,lease:t,depth,entry,exit}=room
  const dx=23+423*(index%n),dy=74+Math.floor(index/n)*627
  const left=dx+187,Y=dy+564
  if(index%n)rect(dx-23,dy+12,1,578,'#bbb6aa')
  text(dx,dy+34,'SEED  '+seed,20,wall,700)
  text(dx,dy+60,room.length.toFixed(1)+' m walk     '+t.trims.filter(q=>q.hatch).length+' counters     '+
    (t.revisited?'return visit':t.cuts+' thresholds'),13,paint,600)
  const X=x=>left+scale*x,H=y=>Y-scale*y
  const run=(a,b,c,d,ink)=>rect(X(a),H(d),scale*(c-a),scale*(d-b),ink)
  run(-12,0,12,depth,'#fffdfa')
  run(-12,-.16,entry-1,0,wall);run(entry+1,-.16,12,0,wall)
  for(const a of room.walls){
    if(a.z>.162||a.Z<.71)continue
    if(a.drum)dot(X((a.x+a.X)*.5),H((a.y+a.Y)*.5),(a.X-a.x)*scale*.5,wall)
    else run(a.x,a.y,a.X,a.Y,wall)
  }
  for(const a of t.trims)if(a.hatch){
    if(a.vertical)run(a.at-.217,a.a,a.at+.217,a.b,'#b5924a')
    else run(a.a,a.at-.217,a.b,a.at+.217,'#b5924a')
  }
  for(const {area:a} of recordsPlan(room))run(a.x,a.y,a.X,a.Y,paint)
  for(const p of room.props)if(!p.upside){
    const w=({desk:.77,files:.5,chair:.24})[p.type]??.383
    svg+='<g transform="translate('+X(p.x)+' '+H(p.y)+') rotate('+(p.a||0)*180/Math.PI+')">'
    rect(-w*scale,-.312*scale,2*w*scale,.624*scale,paint)
    svg+='</g>'
  }
  const route=walkingLine(room,decisions(room,()=>{},false).marks)
  let d='M'+X(entry)+' '+H(-.68)
  for(let i=0;i<room.length;i+=.12){
    const [x,y]=route(room,i)
    d+=' L'+X(x).toFixed(2)+' '+H(y).toFixed(2)
  }
  d+=' L'+X(exit)+' '+H(depth+.62)
  svg+='<path d="'+d+'" stroke="#fff9ef" stroke-width="4.3" stroke-linejoin="round" fill="none"/>'
  svg+='<path d="'+d+'" stroke="'+red+'" stroke-width="2.15" stroke-linejoin="round" fill="none"/>'
  dot(X(entry),H(-.7),3.7,red)
  const x=X(exit),y=H(depth+.72)
  svg+='<path d="M'+x+' '+(y-3.1)+' l-4 5.7 h8z" fill="'+red+'"/>'
}
for(const [i,[word,hue]] of [['Camera path',red],['Partition',wall],['Counter','#b5924a'],['Furniture',paint]].entries()){
  const x=23+i*157
  rect(x,height-34,18,4,hue);text(x+26,height-28,word,13,wall)
}
console.log(svg+'</svg>')
