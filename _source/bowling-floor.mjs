// FILE=bowling.svg node bowling-floor.mjs 1 5 9 11
import {writeFileSync} from 'node:fs'
import {location} from './test-opening.mjs'
import {readControls} from './dist/profile.js'
import {alleyPoint,alleyPair} from './dist/bowling-plan.js'
import {decisions} from './dist/decisions.js'
import {walkingLine} from './dist/footpath.js'
import {at} from './dist/plan.js'
const {abs,min,max,ceil,floor}=Math
const k=v=>Math.round(v*100)/100
const seeds=process.argv.slice(2).map(Number)
if(!seeds.length)seeds.push(1,5,9,11)
const controls=readControls(new URLSearchParams(process.env.CONTROLS||''))
const rooms=seeds.map(seed=>location('bowling',seed,controls).room)
const scale=8.33,cols=min(4,seeds.length),card=98+ceil(scale*max(...rooms.map(r=>r.depth)))+74
const width=cols*402+34,height=card*ceil(rooms.length/cols)+117
const ink='#183039',carpet='#d9e4e4',wood='#f1d5a5',trim='#af7b36',pin='#456e77'
const chair='#718f95',path='#b23225',kiosk='#655273',lead='#366851'
let page=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="DejaVu Sans,sans-serif">
<rect width="100%" height="100%" fill="#f6f5f2"/>`
const tag=s=>page+=s
const text=(x,y,s,size=14,color=ink,weight=400,anchor='start')=>tag(`<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${anchor}">${s}</text>`)
const titles={row:'One room',facing:'Opposing banks',through:'League rooms',elbow:'Right-angle lanes',deep:'Side gallery',plant:'Service entrance'}
const opening={timber:'Maple approach',hire:'Shoe counter',concourse:'Concourse',box:'Members’ entrance'}
const exit={timber:'Foul line',hire:'Hire counter',concourse:'Concourse',box:'Club exit'}
text(31,35,'Tenpin',24,ink,700)
text(31,57,'Bowling club floor plans',14,pin)
if(cols>1)for(const [j,[name,col]] of [['Route',path],['Maple',wood],['Deck',pin],['Counter',kiosk]].entries()){
  const x=width-493+113*j
  tag(`<rect x="${x}" y="31" width="25" height="9" fill="${col}"/>`)
  text(x+31,41,name,14)
}
for(const [i,r] of rooms.entries()){
  const c=r.custom,q=c.club
  if(!q)throw Error('Choose a club floor from a non-original take')
  const X=x=>k(201+scale*x),Y=y=>k(card-77-scale*y)
  function rect(x,y,u,v,col){
    tag(`<rect x="${X(min(x,u))}" y="${Y(max(y,v))}" width="${k(abs(x-u)*scale)}" height="${k(abs(y-v)*scale)}" fill="${col}"/>`)
  }
  const dot=(x,y,r,col)=>tag(`<circle cx="${X(x)}" cy="${Y(y)}" r="${r}" stroke="white" stroke-width="1.12" fill="${col}"/>`)
  const U=u=>u*c.sign
  tag(`<g transform="translate(${17+i%cols*402},${74+card*floor(i/cols)})"><rect x="7" width="388" height="${card-15}" fill="white" stroke="#d0dcd9" rx="3"/>`)
  text(24,33,`Seed ${r.seed}`,18,ink,700)
  text(376,33,`${k(r.length)} m`,16,pin,700,'end')
  text(24,57,titles[q.style],15,lead,700)
  const N=q.banks.map(b=>2*b.n)
  text(24,78,N.join(' + ')+' lanes',13,pin)
  rect(U(q.left),0,U(q.right),r.depth,carpet)
  for(const b of q.banks){
    const pt=(u,v)=>{const [x,y]=alleyPoint(b,u,v);return [U(x),y]}
    const local=(a,b,c,d,color)=>rect(...pt(a,b),...pt(c,d),color)
    local(-5.46,-b.w,19.844,b.w,wood)
    for(let j=0;j<b.n;j++){
      const v=alleyPair(b,j)
      local(-5.314,v-.284,-3.007,v+.284,pin)
      for(const s of [-1,1]){
        const y=v+s*.825
        const change=b.trim.find(t=>t.y===y),u=change?.depth??18.29
        local(0,y-.801,u+.727,y+.801,'#fae6c3')
        local(0,y-.806,u+.727,y-.653,trim)
        local(-.06,y-.819,.066,y+.819,trim)
        local(u-.227,y-.761,u+.83,y+.761,change&&!change.short?ink:pin)
        if(change)local(u+.89,y-.811,19.831,y+.808,chair)
        if(b.live===y)dot(...pt(18.31,y),3.29,path)
      }
    }
    for(const seat of b.seats){
      const y=alleyPair(b,seat.j)
      local(-9.011,y-1.316,-8.231,y+1.316,chair)
      if(seat.booth)local(-10.626,y-1.144,-9.701,y+1.144,chair)
    }
  }
  for(const a of q.furniture)rect(U(a.x-a.w*.5),a.y-a.d*.5,U(a.x+a.w*.5),a.y+a.d*.5,a.type==='hire'?kiosk:chair)
  for(const v of r.walls)if(v.z<1.32&&v.Z>.391)rect(v.x,v.y,v.X,v.Y,ink)
  const marks=decisions(r,()=>{},false).marks,line=walkingLine(r,marks)||at,points=[]
  for(let s=0;s<r.length;s+=.093){const [x,y]=line(r,s);points.push(X(x)+','+Y(y))}
  for(const [color,w] of [['white',4.32],[path,2.2]])tag(`<polyline fill="none" stroke="${color}" stroke-width="${w}" points="${points.join(' ')}"/>`)
  for(const s of marks)dot(...at(r,s),3.842,path)
  dot(...line(r,c.intro),3.882,lead)
  text(24,card-46,opening[q.opening]+' · '+exit[q.departure],13,ink,700)
  text(24,card-25,`${k(r.depth)} m deep · ${marks.length} machine cue${marks.length===1?'':'s'}`,13,pin)
  tag('</g>')
}
text(31,height-22,'The green dot is the first view on the tape.',13,pin)
if(cols>1){
  tag(`<path d="M ${width-132} ${height-31} v 7 h ${scale*10} v -7" stroke="${ink}" fill="none" stroke-width="2"/>`)
  text(width-90,height-36,'10 m',13,ink,500,'middle')
}
writeFileSync(process.env.FILE||'bowling.svg',page+'</svg>')
