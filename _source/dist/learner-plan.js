// A municipal teaching pool cut down into the old school baths. Dimensions
// are resolved before the section is meshed so the lower route, two wet
// plans, door reveals, acoustics and story all share the same coordinates.
import {training,winch} from './learner-line.js'
import {washHouse,throughRinse} from './learner-rinse.js'
const {abs,min,max,floor,ceil,sqrt,PI}=Math
const H=2.76,deck=.205,surface=.042,W=12
const clamp=(v,l,h)=>min(h,max(l,v))
export function bathStream(seed){
  return i=>{
    let n=seed^Math.imul(i+31,0xb75cf297)
    n=Math.imul(n^n>>>16,0x21f0aaad);n=Math.imul(n^n>>>15,0x735a2d97)
    return ((n^n>>>15)>>>0)/4294967296
  }
}

// Standalone geometry and the historic exposed channels retain the original
// section. Linked visits can inherit an older, much larger chapter of baths.
function linked(seed,id,p){
  return !p.original&&!p.classic&&p.span>1&&!(id<=18&&[3,4,11,14,2578,2592].includes(seed))
}
function layout(seed,id,p){
  if(!linked(seed,id,p))return null
  const r=bathStream(p.seed),t=p.complexity
  if(r(0)>.31+.53*t)return null
  const count=3+floor(3*t+r(1)*(3.89+t*5.2))
  const run=.302+.032*r(2),steps=15+floor(1.2+3*r(3)),rise=.155+.009*r(4)
  const pitch=1.73+.644*r(5)
  const bands=[{type:'hall',length:6.82+2*steps*run+pitch*count}]
  const change=r(6)<.61+.28*t,infants=!change||r(7)<.517+.426*t
  if(change){
    const longer=(!infants||count<=10)&&r(604)<.338+.509*t
    const extra=longer?8.639+1.084*r(605):0
    bands.push({type:'change',length:10.94+r(8)*3.76+extra,extra,front:r(606)<.5})
  }
  if(infants)bands.push({type:'nursery',length:9.83+r(9)*(2.68+2.25*t)})
  bands.forEach((v,i)=>v.sort=r(12+i))
  bands.sort((a,b)=>a.sort-b.sort)
  let depth=0
  for(const band of bands){band.a=depth;band.b=depth+=band.length}
  return {depth,bands,count,pitch,run,rise,stairCount:steps}
}
function reserveHall(p,r){
  if(p.complexity<.292||r(496)>.46+.234*p.complexity+.253*p.weirdness)return
  return 46.74+3.238*p.scale+6.152*r(497)
}
export function bathBounds(seed,id,p){
  const q=layout(seed,id,p)
  if(q)return [W,q.depth]
  const depth=linked(seed,id,p)&&reserveHall(p,bathStream(p.seed))
  return depth?[W,depth]:null
}

export function learnerHeight(c,x,y){
  const g=c.tunnel
  if(x<=g.l||x>=g.r||y<=g.a||y>=g.b)return null
  const t=min(g.steps,min(y-g.a,g.b-y)/g.run),v=t-floor(t)
  // Two feet and the weight of the camera smooth the step discontinuities.
  return deck-(t+.413*v*(1-v)*(2*v-1))*g.rise
}
export function learnerSoffit(c,x,y){
  const g=c.tunnel
  if(x>=g.l&&x<=g.r&&y>=g.A&&y<=g.B)return g.zTop
  const h=c.ceiling
  if(h&&x>=h.x&&x<=h.X&&y>=h.y&&y<=h.Y)return deck+h.z
  return null
}

function dryGallery(c,b,ctx,r){
  const p=ctx.profile,{a,b:end}=b,{pitch,count,run,stairCount:steps,rise}=c
  const s=c.sign,gw=2.137+r(30)*.852
  const gutter=.206+.116*r(31),width=6.74+r(32)*(3.54+.89*p.scale)
  // Three independent through ways. One can cross the pool twice, first
  // over the deep lane and then against the same lane from the dry side.
  const edge=(width*.52-1.703+(r(33)-.5)*2.09)*s
  const inner=edge+gutter*s,outer=inner+gw*s,x=(inner+outer)*.5
  const high=edge-(width+1.358)*s,back=outer+1.472*s
  const y=a+3.41,Y=end-3.41,A=y+steps*run,B=Y-steps*run
  const gz=deck-steps*rise,zTop=-.043-.031*r(34)
  const d=ceil((surface-gz+.158)*10)/10
  const near=width>8?.195:.147
  const basin={l:min(edge,edge-width*s),r:max(edge,edge-width*s),a:A-near,b:B+near,d,lanes:true}
  const deep=r(35)<.1+.63*p.weirdness
  const g={l:min(inner,outer),r:max(inner,outer),a:y,b:Y,x,edge,inner,outer,dir:s,gw,gutter,
    A,B,run,rise,steps,count,pitch,gz,zTop,deep,high,back}
  c.tunnel=g;c.basins.push(basin)
  const loop=count<=11&&r(36)<.094+.52*p.complexity*p.weirdness
  const upper=loop&&r(37)<.767
  const cross=loop&&!upper&&r(40)<.48
  b.route=!loop?[x]:upper?[high,x,back]:cross?[back,x,high]:[x,high,back]
  g.heading=b.route[1]===x?-1:1
  const slit=deep&&count>=5
  const lead=clamp(floor(.2*count+r(38)*(.282*count)),1,count-2)
  const target=g.heading===1?lead:count-1-lead
  for(let i=0;i<count;i++){
    const y=A+(i+.5)*pitch
    // Earlier Bays retain tall plate glass. Later repairs insert narrow
    // panels with solid masonry nibs, or two consecutive unbroken plates.
    const short=slit&&i!==target&&r(41+i)<.39
    const width=pitch*(short?.419:.642+.167*r(161+i))
    const z=gz+(short?.861:.486+.09*r(77)),Z=zTop-(short?.485:.177+.118*r(77))
    const q={x:edge+s*.037,y,z,Z,w:width,a:y-width*.5,b:y+width*.5,nx:s,ny:0,slot:i,short,featured:i===target}
    c.glass.push(q)
    if(i%2===0||count<5){
      const vx=outer-.077*s
      c.fluorescents.push({x:vx,y,z:zTop-.206,slot:i,base:gz,live:i===target||r(127+i)>p.wear*.442})
    }
  }
  c.slabs.push({x:g.l,y:A,X:g.r,Y:B,z:zTop,Z:deck})
  for(const i of [0,count-1])c.drains.push({x:outer-.021*s,y:A+(i+.5)*pitch,z:gz+.362,nx:-s,ny:0})
  const q=c.glass[target],offset=1.263+.243*r(78)
  // Clear of the painted lane and its rolling line of floats.
  const w=c.waterCue={x:edge-s*offset,y:q.y,z:surface,stopX:upper?high:x,
    stopY:upper?q.y-1.483:q.y-.131*g.heading}
  const key=c.key={x:w.x,y:w.y,z:surface-d+.249,d,number:c.number,nx:s,slot:target,upper,drift:r(237)<.5?-1:1}
  c.ball={x:d,y:pitch*(target%2?-1:1)}
  const down={x,y:w.y-g.heading*.131,atX:w.x,atY:w.y,z:gz+1.203,sign:-s}
  if(upper){
    b.cues.push({type:'water',x:high,y:w.stopY,atX:w.x,atY:w.y,z:surface,sign:s})
    b.cues.push({type:'poolReturn',...down})
  }else b.cues.push({type:'water',...down,submerged:true})
  const cx=edge-width*.53*s
  c.ladders.push({x:cx,y:basin.b,dir:-1,d})
  if(r(79)<p.density*.62)c.ladders.push({x:edge-width*.24*s,y:basin.a,dir:1,d})
  c.A=x;c.bend=q.y
  const h=3.146+1.02*r(83),kind=r(80)<.44?'barrel':r(80)<.731?'fold':'lantern'
  const hr=kind==='barrel'?2.536+1.713*r(81):1.57+1.11*r(81)
  c.roof={kind,a,b:end,spring:h,rise:hr,half:W,radius:(W*W+hr*hr)/(2*hr),ridge:(r(82)-.5)*6.37}
  if(p.density>.055){
    c.clock={x:s*(W-.077),y:(A+B)*.5,z:2.087,a:s*PI*.5}
    if(r(89)<p.density*.81)c.ring={x:high-1.355*s,y:A+.624,side:-s}
  }
  c.walkBlocks.push({x:basin.l,y:basin.a,X:basin.r,Y:basin.b})
  // These are also real push surfaces in the flight solver. End them at
  // the top of the stairs so neither gallery door is ever blocked.
  for(const x of [g.inner,g.outer]){
    const j=x===inner?-s:s
    ctx.wall(x,y,x+j*.163,Y,gz,deck+.862)
  }
  if(c.ring){
    const {x,y}=c.ring
    c.walkBlocks.push({x:x-.394,y:y-.424,X:x+.393,Y:y+.421})
  }
}

function changingCourt(c,b,ctx,r){
  const p=ctx.profile,{a,b:end}=b
  const dir=r(97)<.5?-1:1,count=3+floor(r(98)+.944*p.complexity)
  const pitch=4.017+r(99)*.249,mid=(r(100)-.5)*3.223
  const start=a+3.044+(b.front?b.extra:0),stop=end-3.051-(b.front?0:b.extra)
  if(b.extra)washHouse(c,b,ctx,r)
  const axes=Array.from({length:count},(_,i)=>mid+dir*pitch*(i-.5*(count-1)))
  const loop=r(101)<p.complexity*.46
  const i=floor(r(102)*count)
  const left=loop?0:i,open=loop?1:left
  b.route=loop?axes.slice(0,3):[axes[left]]
  const rows=[]
  for(const [j,x] of axes.entries()){
    const item={x,y:(start+stop)*.5,a:start,b:stop,half:pitch*.5-.069,
        dir:dir*(j%2?-1:1),aisle:j,startNumber:c.number+12*(j-open)}
    rows.push(item)
    const X=x+dir*pitch*.5
    ctx.wall(X-.069,start,X+.069,stop,deck,H)
    if(j===0)ctx.wall(x-dir*pitch*.5-.069,start,x-dir*pitch*.5+.069,stop,deck,H)
    for(const s of [-1,1]){
      const u=x+s*(item.half-.968),v=x+s*item.half
      c.walkBlocks.push({x:min(u,v),X:max(u,v),y:start,Y:stop})
    }
  }
  b.rows=rows
  const active=rows[open],side=active.dir
  const half=min((stop-start-1.431)*.5,2.351)
  const n=2+floor(half/.707)
  const bank=c.doorBank={x:active.x+side*(active.half-.685),y:active.y,nx:-side,ny:0,
    z:deck+.273,Z:deck+1.638,count:n,step:.778,base:c.number,aisle:open,dir:loop?-1:1,
    moving:p.weirdness>.023&&r(103)<.38+.794*p.weirdness}
  b.active=open
  const receding=bank.dir
  if(bank.moving)b.cues.push({type:'poolLock',x:active.x,y:bank.y-receding*1.32,
      atX:bank.x,atY:bank.y-.36*receding,z:deck+1.09,sign:side})
  c.B=active.x
  if(loop&&p.density>.084){
    const first=rows[0],length=min(2.712,(stop-start)-.16)
    const side=first.dir
    c.B=first.x
    c.practicals.push([first.x,first.y,2.626,c.night?.46:.863,1.111,1.027,.864,.693,.148])
    c.court={x:first.x,y:first.y,a:first.y-length*.5,b:first.y+length*.5,half:first.half,side,
      collection:c.number-6,dryer:p.density>.486?-side*.96:0}
    c.booth={x:first.x+side*first.half,y:first.y-.048,z:deck,nx:-side,ny:0,
        type:p.age>.584?'dial':'shelf'}
  }
}

function lessonBaths(c,b,ctx,r){
  const p=ctx.profile,s=r(191)<.5?-1:1
  const x=(r(192)-.5)*5.606,scale=.47+.515*r(193),n=1+(p.weirdness>.375&&r(194)<.98*p.weirdness?1:0)
  const breadth=3.69+scale*2.35
  b.route=[x];b.x=x;b.dir=s
  b.baths=[]
  let pos=x+1.612*s
  for(let i=0;i<n;i++){
    const wide=(i?.385:1)*breadth
    if((pos+wide*s)*s>11.228)break
    const deep=i?.2:(r(195)<.52?.4:.6)
    const cut=i?1.451:0
    const a=b.a+3.024+cut,e=b.b-3.124-cut
    if(e-a<1.53)break
    const q={l:min(pos,pos+wide*s),r:max(pos,pos+wide*s),a,b:e,d:deep,teaching:true}
    b.baths.push(q);c.basins.push(q);c.walkBlocks.push({x:q.l,y:q.a,X:q.r,Y:q.b})
    pos+=s*(wide+.864)
  }
  const main=b.baths[0]
  if(main.b-main.a>4.38)c.steps.push({x:x+s*(breadth-.131),y:main.a,d:main.d,width:1.324})
  // A low tiled screen once separated the quarantine foot wash. The
  // shallow ramp is damp right through the rising half.
  if(r(196)<.226+.75*p.complexity){
    const q=c.wash={l:x-.84,r:x+.84,a:b.a+2.694,b:b.b-2.694,slope:1.34}
    c.A=x
    for(const i of [-1,1])c.walkBlocks.push({x:x+i*.787-.03,y:q.a,X:x+i*.787+.03,Y:q.b})
    const h=c.ceiling={x:x-.978,X:x+.978,y:q.a+.674,Y:q.a+1.84,z:1.487+r(197)*.154}
    for(const i of [-1,1])ctx.wall(x+i*.979,h.y,x+i*1.125,h.Y,deck,H)
    ctx.wall(h.x,h.y,h.X,h.Y,deck+h.z,H)
  }
  const y=main.a+(main.b-main.a)*.597
  const tap=c.tap={x:x+s*2.014,y,z:.652,nx:-s,ny:0,live:r(198)<.344+.654*p.weirdness}
  c.centerX=tap.x;c.centerY=tap.y
  if(tap.live)b.cues.push({type:'poolTap',x,y:y-.761,atX:tap.x,atY:y,z:.582,sign:s})
  const k=x-1.563*s
  ctx.wall(k,b.a+2.92,k-.172*s,b.b-2.92,deck,deck+1.237)
  b.sill=k
  if(p.density>.132){
    const v=c.notice={x:k+.182*s,y:b.b-3.87,z:deck,a:-s*PI/2,live:c.night||r(201)<.37}
    c.walkBlocks.push({x:v.x-.223,y:v.y-.713,X:v.x+.223,Y:v.y+.713})
    if(v.live)c.practicals.push([v.x+s*.257,v.y,2.19,.162,1.08,1.03,.96,.1,.521])
  }
}

function lightBaths(c,p,r){
  const {roof:h,night}=c
  const ceiling=x=>h.kind==='barrel'?h.spring+h.rise-h.radius+sqrt(max(0,h.radius*h.radius-x*x)):
    h.kind==='lantern'?h.spring+h.rise*(1-min(1,abs((x-h.ridge)/(W-Math.sign(x-h.ridge)*h.ridge)))):
    h.spring+h.rise*(abs(x-h.ridge)/(W+abs(h.ridge)))
  const n=ceil((h.b-h.a)/6.64)
  for(let i=0;i<n;i++)for(const d of [-1,1])for(const j of [0,1]){
    const y=h.a+(h.b-h.a)*(i+.5)/n,x=d*(j?8.86:2.93)
    const z=min(ceiling(x+.83),ceiling(x-.83))-.36
    const live=r(220+i*6+j*2+(d>0?1:0))>p.wear*(night?.36:.145)&&(!night||!j||i%3===1)
    c.bars.push({x,y,z,live})
    if(live)c.practicals.push([x,y,z-.076,(night?.482:1.056)*(.33+.053*z*z),.967,1.044,1.019,.65,.133])
  }
  for(const y of [h.a+.427,h.b-.427])for(const x of [-9,-3,3,9])
    c.practicals.push([x,y,3.54,night?.126:1.563,.784,.97,1.12,2.41,.32])
  for(const s of [-1,1])for(const t of [.18,.47,.77])
    c.vents.push({x:s*(W-.09),y:h.a+(h.b-h.a)*t,z:2.387,nx:-s,ny:0})
  for(const b of c.bands)if(b.type!=='hall'){
    const rows=b.extra?5:3
    for(let i=0;i<rows;i++)for(let j=0;j<5;j++){
      // In each changing court one row is squarely over the open aisle.
      // The second row keeps the original measured four-bay spacing.
      const centre=b.type==='change'?b.rows[b.active].x:0
      const follow=b.type==='change'&&j===Math.round((centre+9.5)/4.75)
      const x=follow?centre:-9.5+4.75*j,y=b.a+b.length*(i+.54)/rows
      if(b.rinse&&abs(y-b.rinse.y)<.73&&abs(x-b.rinse.x)<6.13)continue
      if(c.ceiling&&abs(x-c.A)<1.717&&y>c.ceiling.y-.711&&y<c.ceiling.Y+.72)continue
      c.lights.push([x,y,(night?.249:.597)+r(271+i*5+j)*.235+(follow?.233:0),'light'])
    }
  }
}

// The scoreboard, low stools and tier ends occupy genuinely spare space.
// In a compact hall the same depth only admits a single stained timber
// bench. Neither rail can intrude into the operator's spare flight line.
const entering=b=>b.rinse?.front?b.rinse.enter:b.route[0]
const leaving=b=>b.rinse&&!b.rinse.front?b.rinse.leave:b.route.at(-1)

function fitCourts(c,p,r){
  const g=c.tunnel,s=g.dir
  const side=Math.abs(g.back)<Math.abs(g.high)?s:-s
  const clear=W-Math.abs(side===s?g.back:g.high)-1.351
  if(p.density>.134&&clear>.706){
    const l=g.A+(c.ring?.side===side?2.347:.884),h=g.B-.741
    if(h-l>3.317){
      const rows=min(3,floor(clear/.691))
      const q=c.tiers={x:side*(W-.039),nx:-side,ny:0,z:deck,y:(l+h)*.5,w:h-l,
        count:rows,bays:ceil((h-l)/2.293),pitch:.687}
      const edge=q.x+q.nx*(rows*q.pitch+.092)
      c.walkBlocks.push({x:min(q.x,edge),X:max(q.x,edge),y:l-.05,Y:h+.05})
    }
  }
  if(c.clock)c.clock.y=(g.A+g.B)*.5+.088*(c.roof.b-c.roof.a)
  // A reel is kept in the service recess opposite the store doors. It
  // is deliberately outside either possible continuation of the route.
  const hall=c.bands.find(b=>b.type==='hall')
  if(p.density>.47&&g.count<=8&&r(426)<.55+.53*p.density&&
       max(...[hall.exit,...hall.route].map(abs))<8.943){
    const x=-s*(W-1.304),y=hall.b-1.864
    c.trainingReel={x,y,z:deck,a:-s*(.821+.36*r(427))}
    c.walkBlocks.push({x:x-.868,y:y-.886,X:x+.868,Y:y+.886})
  }
  c.showcases=[]
  for(const [j,b] of c.bands.entries()){
    if(b.type==='nursery'){
      const d=(b.a+b.b)*.5
      for(const i of [-1,1]){
        for(const y of [d-.218*b.length,d+.218*b.length])
          c.vents.push({x:i*(W-.09),y,z:deck+.294,nx:-i,ny:0})
        if(p.density>.137)c.walkBlocks.push({x:i*11.487-.467,X:i*11.487+.467,y:d-1.09,Y:d+1.09})
      }
    }
    for(const i of [0,1]){
      const x=i===0?b.entry:b.exit,X=i===0?entering(b):leaving(b),delta=X-x
      const dir=abs(delta)>1.904?Math.sign(delta):x>0?-1:1
      const pos=clamp(x+dir*max(2.932,abs(delta)+.283),-W+1.611,W-1.611)
      if(abs(x-pos)<2.656)continue
      const lead=i===0?b.a:b.b,ny=i===0?1:-1
      const type=b.type==='hall'?'history':b.type==='change'?'timetable':'lesson'
      const live=abs(delta)>3.996
      if(i!==0&&!live&&(p.density<.24||r(417+j)>.651))continue
      const y=lead+.137*ny
      c.showcases.push({x:pos,y,nx:0,ny,dir,z:1.55,lead,type,i,j,live})
    }
  }
  // An old key check remains at the end of one changing aisle. Keep the
  // opening and every poster unobstructed, even in a three-way return.
  const b=c.bands.find(v=>v.type==='change')
  if(!b||p.density<=.163)return
  for(const [x,lead,ny,door] of [[b.route[0],b.b,-1,b.exit],
      [b.route[1],b.a,1,b.entry],[b.route[2],b.b,-1,b.exit]]){
    if(x==null||b.rinse&&b.front===(ny>0)||abs(x-door)<2.329||abs(x)>W-1.049)continue
    if(c.showcases.some(q=>abs(q.lead-lead)<.01&&q.ny===ny&&abs(q.x-x)<2.159))continue
    const y=lead+.138*ny
    c.returns={x,y,z:1.482,nx:0,ny,lead,key:c.number,missing:2+floor(3*r(428))}
    c.walkBlocks.push({x:x-.832,y:y-.176,X:x+.832,Y:y+.176})
    break
  }
}


export function planLearner(ctx){
  const {seed,id,profile:p,entry,depth,node,wall}=ctx
  const dims=layout(seed,id,p)
  if(!dims)return null
  const {bands}=dims,r=bathStream(p.seed)
  const c={type:'pool',learner:true,...dims,sign:r(16)<.5?-1:1,night:r(17)<.263,channel:3,
    finish:floor(r(18)*4),trim:p.material==='yellow'?3:floor(r(19)*3),retiled:p.material==='tile'||r(20)<p.ornament,
    number:47+floor(143*r(21)),walkMargin:.457,walkBlocks:[],noAuto:true,wet:[],ladders:[],steps:[],
    shafts:[],openings:[],piers:[],lights:[],vents:[],drains:[],bars:[],practicals:[],fluorescents:[],
    basins:[],glass:[],slabs:[],stops:[],gates:[]}
  for(const b of bands)b.cues=[]
  dryGallery(c,bands.find(q=>q.type==='hall'),ctx,r)
  for(const b of bands){
    if(b.type==='change')changingCourt(c,b,ctx,r)
    if(b.type==='nursery')lessonBaths(c,b,ctx,r)
  }
  for(const b of bands)if(b.type==='nursery')training(c,b,p,r)
  for(const q of c.basins)c.wet.push([q.l,q.a,q.r,q.b])
  if(c.wash){
    const {l,r,a,b,slope}=c.wash,dry=slope*(deck-surface)/(deck+.018)
    c.wet.push([l,a+dry,r,b-dry])
  }
  // Alternate a direct doorway with one offset across the cross passage.
  // Align the door with one of its two destinations, never with a pier.
  const exit=clamp(leaving(bands.at(-1)),-8.72,8.72)
  function gate(x,y){
    const half=1.261,a=max(0,y-.109),b=min(depth,y+.109)
    const z=y===0||y===depth?2.283:2.392
    c.gates.push({x,y,a,b,z,half})
    wall(-W,a,x-half,b);wall(x+half,a,W,b);wall(x-half,a,x+half,b,z,H)
  }
  gate(entry,0);gate(exit,depth)
  wall(-W-.283,0,-W,depth);wall(W,0,W+.283,depth)
  let last=entry,ly=0,progress=0,previous=0,rad=0
  function move(x,y,k=.79){
    const d=Math.hypot(x-last,y-ly)
    if(d<=.008)return
    // Arc-length correction for a rounded right angle. Only the sound
    // lead uses this estimate. Feet and cues use the precise path below.
    progress+=d-.376775*min(previous*.435,d*.435,rad)
    node(x,y,k)
    last=x;ly=y;previous=d;rad=k
  }
  for(const [j,b] of bands.entries()){
    const y=b.a+1.529+(b.front?b.extra:0),Y=b.b-1.529-(b.extra&&!b.front?b.extra:0)
    const X=j+1<bands.length?(r(351+j)<.628?leaving(b):entering(bands[j+1])):exit
    b.entry=last;b.exit=X
    move(last,b.a+1.529);move(entering(b),b.a+1.529)
    if(b.rinse?.front){
      throughRinse(c,b,move,()=>progress)
      move(last,y);move(b.route[0],y)
    }
    for(const [i,ax] of b.route.entries()){
      if(i)move(ax,i%2?Y:y,.937)
      if(ax===b.lane?.outer)winch(c,b,progress)
      move(ax,i%2?y:Y,.899)
    }
    if(b.rinse&&!b.rinse.front){
      move(b.rinse.enter,Y)
      throughRinse(c,b,move,()=>progress)
      move(last,b.b-1.529)
    }
    move(X,b.b-1.529)
    c.stops.push(...b.cues)
    if(j+1<bands.length)gate(X,b.b)
  }
  fitCourts(c,p,r)
  lightBaths(c,p,r)
  return {exit,door:2.522,custom:c}
}
