// Render a measured plan straight from the classroom solver. No browser
// or renderer is required. Set FILE=walk.svg and CONTROLS='complexity=1'
// as desired. Without arguments the examples use the normal profiles.
import {itinerary} from './dist/itinerary.js'
import {opening} from './dist/opening.js'
import {plan,at} from './dist/plan.js'
import {sectionSpec} from './dist/cue.js'
import {readControls} from './dist/profile.js'
import {writeFileSync} from 'node:fs'
import {walkingLine} from './dist/footpath.js'
import {localPoint} from './dist/class-catalogue.js'
function lesson(seed){
  const q=new URLSearchParams(process.env.CONTROLS||'')
  q.set('start','classrooms')
  q.set('seed',seed)
  const {first,choose}=opening(q,{})
  const controls=readControls(q)
  const next=itinerary(+seed,first,choose,controls)
  const spec=p=>sectionSpec(p,first,next,+seed,controls)
  return plan(spec(plan(spec(null))))
}
const seeds=process.argv.slice(2).map(Number)
if(!seeds.length)seeds.push(2592,12,0,15)
for(const seed of seeds)if(!Number.isFinite(seed))throw new Error('Expected numerical seeds')
const colors={court:'#c2d7d0',closed:'#e3e1da',wash:'#badce4',music:'#cfe0d3',lesson:'#f6dbac',cook:'#edc3af',assembly:'#cdcce1',high:'#efd4cd'}
const title={court:'Court',cook:'Cookery',lesson:'Class',high:'Drawing',wash:'Wash',assembly:'Assembly',music:'Music'}
const cue={classNumber:'Number',classChalk:'Chalk',classCopy:'Answer',classTurn:'Chair',classKey:'Piano',classWater:'Drip',classClock:'Clock',classStage:'Curtain',classAbacus:'Bead'}
const cols=Math.min(2,seeds.length),w=620*cols,h=678*Math.ceil(seeds.length/cols)
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="DejaVu Sans,sans-serif"><rect width="100%" height="100%" fill="#f3f1e9"/>`
for(let i=0;i<seeds.length;i++){
  const seed=seeds[i],room=lesson(seed)
  const {width:W,depth:H,custom:c}=room
  const k=Math.min(548/(2*W),490/H)
  const X=x=>310+k*x,Y=y=>329+k*(H/2-y)
  const tag=t=>svg+=t
  const text=(x,y,s,size=14,anchor='middle',fill='#203331',weight=400)=>tag(`<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-weight="${weight}" font-size="${size}">${s}</text>`)
  const rect=(x,y,A,B,color,line='none',t=.5)=>tag(`<rect x="${X(x)}" y="${Y(B)}" width="${(A-x)*k}" height="${(B-y)*k}" fill="${color}" stroke="${line}" stroke-width="${t}"/>`)
  const line=(x,y,a,b,color,t=1,dash='')=>tag(`<line x1="${X(x)}" x2="${X(a)}" y1="${Y(y)}" y2="${Y(b)}" stroke="${color}" stroke-width="${t}" stroke-dasharray="${dash||'none'}"/>`)
  const dot=(x,y,r,fill,edge='none',t=.8)=>tag(`<circle cx="${X(x)}" cy="${Y(y)}" r="${r}" fill="${fill}" stroke="${edge}" stroke-width="${t}"/>`)
  function bar(point,w,dye,t=2){
    const {x,y,nx,ny}=point
    line(x-ny*w/2,y+nx*w/2,x+ny*w/2,y-nx*w/2,dye,t)
  }
  tag(`<g transform="translate(${620*(i%cols)},${678*Math.floor(i/cols)})">`)
  tag('<rect x="7" y="7" width="606" height="664" fill="#fcfbf7" stroke="#d7d4ca"/>')
  text(28,37,(c.campus?'School '+c.campus.mode:'Teaching block')+'   /   '+seed,20,'start','#263d39',700)
  text(591,36,room.length.toFixed(1)+' m walk',15,'end')
  text(28,60,c.visit.map(id=>title[c.blocks[id].use]).join('   →   '),14,'start','#53655e')
  text(591,60,c.loops.length?'Return loop':'',13,'end','#9b4a32')
  rect(-W,0,W,H,'#fff')
  for(const b of c.blocks){
    rect(b.x,b.y,b.X,b.Y,colors[b.use])
    if(b.court){
      const {radius,L,centre,pivot,exhibit}=b.court
      const a=localPoint(b.court,-radius,0),d=localPoint(b.court,radius,L)
      rect(Math.min(a.x,d.x),Math.min(a.y,d.y),Math.max(a.x,d.x),Math.max(a.y,d.y),'#f9f1d7')
      const p=localPoint(b.court,centre,pivot)
      dot(p.x,p.y,3.4,'#1d6557')
      if(Math.abs(centre)>3.2)text(X(p.x),Y(p.y)-8,exhibit,10)
    }
    if(!b.origin)continue
    for(const q of b.furniture){
      const a=q.area
      rect(a.x,a.y,a.X,a.Y,'#ffffff','#758076',.6)
      if(q.upside){
        const p=localPoint(q,q.hand*.299,-.146)
        dot(p.x,p.y,2,'#674b31')
      }
    }
    for(const q of b.cases){
      const a=q.area
      rect(a.x,a.y,a.X,a.Y,'#b1aa8b','#625e52',.8)
    }
    if(b.booth){
      const q=b.booth.area
      rect(q.x,q.y,q.X,q.Y,'#abc8c0')
    }
    if(!['wash','assembly'].includes(b.use)||b.primary==='classChalk')bar(b.board,b.board.width,'#34534f',3)
    if(b.abacus)bar(b.abacus.frame,.98,'#a87531',2.4)
    if(b.piano)bar(b.piano,1.42,'#74502c',6)
    if(b.sink)bar(b.sink,.614,'#3986a0',4)
    if(b.use==='assembly')bar({...b.origin,...localPoint(b.origin,0,.487)},Math.min(9.27,b.w-1.837),'#7a4645',7)
  }
  for(const p of room.walls)if(p.z<=0){
    if(p.X-p.x>3&&p.Y-p.y>3)rect(p.x,p.y,p.X,p.Y,colors.closed,'#3b4544',2)
    else rect(p.x,p.y,p.X,p.Y,'#434d47')
  }
  for(const q of c.doors)if(!q.open)bar(q,q.width,'#9b7954',4)
  for(const p of c.panels)if(p.window){
    const {lo,hi}=p.window
    bar({...p,...localPoint(p,.5*(lo+hi),-.088)},hi-lo,'#3c9fbc',2.5)
  }
  for(const b of c.blocks)if(b.booth)bar(b.booth,b.booth.w,'#3c9fbc',2.7)
  for(const {x,y,atX,atY} of c.stops){
    line(x,y,atX,atY,'#8d584a',1.25,'3 2')
    dot(atX,atY,3.8,'#fff','#8d584a',1.3)
  }
  const pts=[],samples=[],walk=walkingLine(room,c.stops.map(q=>q.s))
  for(let s=0;s<room.length;s+=.07){
    const [x,y]=(walk||at)(room,s)
    pts.push(X(x).toFixed(2)+','+Y(y).toFixed(2))
    if(pts.length%3===0)samples.push([X(x),Y(y)])
  }
  const path=pts.join(' ')
  tag(`<polyline points="${path}" fill="none" stroke="#fff9ee" stroke-width="5.6"/><polyline points="${path}" fill="none" stroke="#bc422e" stroke-width="2.45"/>`)
  for(const b of c.blocks){
    const label=b.use==='closed'?String(b.number):c.house+b.number+'  '+title[b.use]
    const half=label.length*3.1
    let x=X((b.x+b.X)/2),y=Y((b.y+b.Y)/2)
    if(b.use!=='closed'){
      // Prefer a margin, stay clear of both the subject and the stop.
      const middle=x,spread=Math.max(0,(b.X-b.x)*k/2-half-7)
      let best=Infinity
      for(const row of [Y(b.y)-13,Y(b.Y)+21,y+4]){
        for(const col of [middle,middle-spread,middle+spread]){
          let loss=row===Y((b.y+b.Y)/2)+4?4:0
          for(const [a,d] of samples)if(Math.abs(col-a)<half+5&&Math.abs(row-d-4)<11)loss+=.86
          for(const q of c.stops)for(const [a,d] of [[q.x,q.y],[q.atX,q.atY]]){
            if(Math.abs(col-X(a))<half+11&&Math.abs(row-Y(d)-4)<21)loss+=1000
          }
          for(const q of [...b.cases,...b.furniture]){
            const a=q.area
            if(X(a.x)<col+half&&X(a.X)>col-half&&Y(a.Y)<row+5&&Y(a.y)>row-12)loss++
          }
          if(loss<best){best=loss;x=col;y=row}
        }
      }
      tag(`<rect x="${x-half}" y="${y-12}" width="${half*2}" height="17" rx="3" fill="#fdfcf8" opacity=".91"/>`)
    }
    text(x,y,label,b.use==='closed'?11:10,'middle',b.use==='closed'?'#81847d':'#223934',600)
  }
  for(const q of c.stops){
    dot(q.x,q.y,7,'#ad412e','#fff',1.1)
    text(X(q.x),Y(q.y)+3.6,String(1+q.stage),9,'middle','#fff',700)
  }
  text(X(room.entry),Y(0)+15,'IN',11)
  text(X(room.exit),Y(H)-7,'OUT',11)
  text(28,616,c.stops.map(q=>1+q.stage+' '+cue[q.type]).join('    ·    '),13,'start','#9b4a32',600)
  text(28,648,(W*2).toFixed(1)+' × '+H.toFixed(1)+' m     ·     '+c.hubCount+' junctions     ·     '+c.doors.length+' doors',13,'start','#53655e')
  line((498-310)/k,(329-645)/k+H/2,(498-310)/k+5,(329-645)/k+H/2,'#253c38',3.3)
  text(486,648,'5 m',12,'end')
  tag('</g>')
}
writeFileSync(process.env.FILE||'class-floor.svg',svg+'</svg>')
