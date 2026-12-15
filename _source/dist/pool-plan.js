// Keep a separate stream for the fittings. Moving a bench, changing the
// envelope or retuning a light must leave the approach through the gym
// and every point on the historic walk untouched.
import {learnerSoffit} from './learner-plan.js'
import {phoneReceiver} from './public-phone.js'
const {abs,min,max,sqrt,hypot,floor,ceil,PI}=Math
const H=2.76,deck=.205,surface=.042,wallHalf=1.862
function sample(key,i){
  let x=key^Math.imul(i+7,0x6da2a915)
  x=Math.imul(x^x>>>16,0x7feb352d)
  x=Math.imul(x^x>>>15,0x846ca68b)
  return ((x^x>>>16)>>>0)/4294967296
}

// Inner face of a roof. A very low cross vault, or a full-span shell
// on a tiled drum, or a deep folded timber ceiling with a ridge lantern.
// The two veranda thresholds keep their original height in all layouts.
export function poolSoffit(roof,x){
  const {kind,spring,rise,radius,ridge,half}=roof
  if(kind==='barrel')return spring+rise-radius+sqrt(max(0,radius*radius-x*x))
  if(kind==='lantern')return spring+rise*(1-min(1,abs((x-ridge)/(half-Math.sign(x-ridge)*ridge))))
  if(kind==='fold')return spring+rise*(abs(x-ridge)/(half+abs(ridge)))
  return H
}
export function poolCeiling(room,x,y){
  if(room.custom.learner){
    const lower=learnerSoffit(room.custom,x,y)
    if(lower!=null)return lower
  }
  const r=room.custom.roof
  return !r||y<=r.a||y>=r.b?H:poolSoffit(r,x)
}

// A strip beside each pool can contain a small gallery or a curving
// hydrotherapy return. Evaluate the free width against *all* the basins
// on this stretch, and split it again anywhere the masonry crosses it.
function courts(c,W,depth,profile,pick){
  const {A,B,bend,basins,sign,roof,piers}=c
  const bays=[]
  for(const first of [true,false]){
    const axis=first?A:B,dir=first?-sign:sign
    const base=basins[first?0:1],a=max(roof.a+.22,base.a+.035),b=min(roof.b-.26,base.b-.05)
    let inner=axis*dir+1.395
    for(const p of basins)if(p.a<b&&p.b>a)
      inner=max(inner,(dir===1?p.r:-p.l)+.65)
    const width=W-.19-inner
    if(width<1.46)continue
    let best=[a,a],from=a
    const rows=[...new Map(piers.filter(p=>p[1]<b&&p[3]>a).map(p=>[p[1],p[3]]))]
    for(const [low,high] of [...rows,[b,b]]){
      if(low-from>best[1]-best[0])best=[from,low]
      from=max(from,high)
    }
    const l=best[0]+.12,h=best[1]-.12
    if(h-l<3.41)continue
    bays.push({dir,first,a:l,b:h,width,inner})
  }
  bays.sort((a,b)=>b.width*(b.b-b.a)-a.width*(a.b-a.a))
  let gallery=null,island=null
  for(const [i,p] of bays.entries()){
    if(!island&&(!c.links||p.first)&&p.width>3.32&&p.b-p.a>4.31&&profile.complexity>.21&&(i===1||pick(32)<.51+.21*profile.weirdness)){
      const radius=min(2.16,(p.width-.69)*.5,(p.b-p.a-1.42)*.5)
      const x=p.dir*(p.inner+radius+.14)
      const a=p.a+.265,b=p.b-.231,d=[.69,.84,1][floor(pick(33)*3)]
      island={x,l:x-radius,r:x+radius,a,b,radius,d,dir:p.dir}
      continue
    }
    if(!gallery&&p.width>1.8&&profile.density>.055){
      // Keep the upper landing in front of the exposed hot pipes.
      // Under a folded roof the lowest beam may be over an inner row.
      const rear=.604,x=(W-rear)*p.dir,run=.744,rise=.303
      let count=min(7,floor((p.width-.13-(rear-.17))/run))
      const truss=roof.kind==='low'?0:.181
      while(count>=2){
        let clear=true
        for(let i=0;i<count;i++){
          const level=deck+rise*(count-i)
          for(const j of [0,.5,1]){
            const u=x-run*(i+j)*p.dir
            if(poolSoffit(roof,u)-truss-level<1.918)clear=false
          }
        }
        if(clear)break
        count--
      }
      if(count<2)continue
      gallery={a:p.a,b:p.b,x,dir:p.dir,count,width:count*run,rear}
    }
  }
  return {gallery,island}
}

export function fitBaths(c,{profile:p,depth,W,wall},exit){
  const {A,B,bend,channel,night,sign,piers}=c
  const pick=i=>sample(p.seed,i)
  const kind=p.classic||p.complexity<.25||pick(1)>.55+.57*p.complexity?'low':
    pick(2)<.49?'barrel':pick(2)<.738?'lantern':'fold'
  const high=kind!=='low',rise=kind==='barrel'?2.74+1.54*pick(3):1.41+1.22*pick(3)
  const spring=high?3.15+.81*pick(4):H,ridge=(pick(5)-.5)*5.82
  const roof={kind,a:channel===1?3.153:5.173,b:depth-5.622,half:W,spring,rise,radius:(W*W+rise*rise)/(2*rise),ridge}
  c.roof=roof
  c.finish=floor(pick(6)*4)
  c.trim=p.material==='yellow'?3:floor(pick(8)*3)
  c.retiled=p.material==='tile'||p.ornament>.22&&pick(53)<.59
  const bare=p.classic||p.density<=.048
  const locker=!bare&&p.density>.105
  // Isolate both wet decks from the changing route. Stop the bath at
  // the last arcade, before the first locker, and shorten a cross wall
  // by exactly the width of the locker which takes over at that point.
  const gate=min(...piers.filter(q=>q[1]>depth-5.72).map(q=>q[1]))
  const begin=max(...piers.map(q=>q[3]))+.021,end=depth-2.313
  if(locker){
    for(const [i,q] of c.basins.entries())if(q.b>gate){
      q.b=gate-.456
      c.wet[i][3]=q.b
    }
    for(const d of [-1,1])wall(B+d*wallHalf,begin,B+d*(wallHalf+.124),end)
  }
  if(channel===2){
    const toward=Math.sign(exit-B)
    wall(B+toward*(locker?wallHalf+.124:.91),depth-3.65,exit-toward*.91,depth-3.13)
  }
  const side=pick(9)>.5?1:-1
  const collection=10+Math.floor(pick(10)*16)*5
  c.court=locker?{x:B,a:begin,b:end,y:(begin+end)*.5,half:wallHalf,side,collection}:null
  c.booth=null;c.receiver=null;c.board=null
  if(locker){
    const x=B+side*wallHalf,y=c.court.y-.048,z=deck,nx=-side,ny=0
    const type=p.age>.58&&pick(11)<.78?'dial':'shelf'
    c.booth={x,y,z,nx,ny,type}
    if(p.weirdness>.055&&pick(12)<.31+.93*p.weirdness){
      const w=c.waterCue
      c.board={x:w.x+sign*.316,y:w.y-.436,z:surface,number:collection+6}
      c.receiver={...phoneReceiver(x,y,z,nx,ny,type),stopX:B,stopY:c.court.y-.318}
    }
  }
  if(!bare)Object.assign(c,courts(c,W,depth,p,pick))
  if(locker){
    // Both feet of the display case stand on the level tile between
    // ramp and pool. The smaller safety case clamps to a real pier.
    c.notice={x:A-sign*1.37,y:2.527,z:deck,a:-sign*.374,live:night||pick(29)<.26}
    const desired=B-side*1.987
    let best=Infinity
    for(const [x,y,X] of piers){
      if(y!==gate||X-x<.616)continue
      const u=max(x+.289,min(X-.289,desired))
      if(abs(u-desired)<best){
        c.safety={x:u,y:y-.009,z:1.55}
        best=abs(u-desired)
      }
    }
    const width=end-begin-.168,step=width/6
    // Tangency against the rear slat and door, keeping the finger slots
    // to the left of the protruding lock on both handed layouts.
    if(c.receiver)c.duplicate={x:B-side*1.365,y:c.court.y-.5*step-side*.037,z:deck+.662}
    const wing=(end-begin)/2
    if(wing>1.029&&p.density>.316&&pick(21)<.637+.346*p.density){
      c.court.dryer=-side*(wing-.344)
    }
    const bays=c.openings.filter(o=>o.y===gate&&abs(o.x-B)>2.1&&
      (channel!==2||(o.x-B)*(exit-B)<0)).sort((a,b)=>abs(a.x-desired)-abs(b.x-desired))
    // Fit out the first disused bay behind the last arcade. The blind
    // return of plan 2 occupies the whole opposite aisle.
    if(bays.length&&p.density>.15){
      const o=bays[0]
      c.shower={x:o.x,y:end-.139,z:deck,width:min(2.84,2*o.radius-.117),
        full:pick(24)<.318+.482*p.density}
      const q=c.shower
      wall(q.x-q.width/2,q.y,q.x+q.width/2,q.y+.12)
    }
    c.clock={x:sign*(W-.077),y:bend-1.773-.759*pick(23),z:high?2.086:1.956,a:sign*PI/2}
  }
  // Flat standing space on the cross aisle lies outside the ring and
  // both pools, even on the shortest single-span layout.
  const space=W-B*sign
  if(!bare&&space>3.74&&p.density>.32&&pick(71)<.32+.76*p.density){
    c.cart={x:B+sign*min(space-.714,4.52),y:bend,z:deck,a:sign*(PI*.5-.24*p.disorder)}
  }
  c.vents=[]
  for(const d of [-1,1])for(const y of [6.9,bend+.18,depth-7.12]){
    if(c.piers.some(f=>y>f[1]-.98&&y<f[3]+.98))continue
    c.vents.push({x:d*(W-.09),y,z:high?2.945:2.396,nx:-d})
  }
  // Existing low wells remain real glass. Over the raised vault, let
  // long bars take over from individually mounted office fluorescents.
  const inside=y=>y>=roof.a&&y<=roof.b
  const practicals=[],bars=[]
  if(high){
    c.shafts=c.shafts.filter(q=>!inside(q.y))
    c.lights=c.lights.filter(q=>!inside(q[1]))
    const span=roof.b-roof.a,slices=c.links?ceil(span/5.24):4
    for(let i=0;i<slices;i++){
      const y=roof.a+span*(i+.58)/slices
      for(const d of [-1,1])for(const j of [0,1]){
        const x=d*(j?8.82:2.89)
        const z=min(poolSoffit(roof,x+.83),poolSoffit(roof,x-.83))-.36
        const failed=pick(101+i*6+j*2+(d>0?1:0))<p.wear*(night?.36:.16)
        const dark=night&&j>0&&i!==1
        const live=!failed&&!dark
        bars.push({x,y,z,live})
        if(live)practicals.push([x,y,z-.076,(night?.53:1.04)*(.34+.054*z*z),.967,1.044,1.019,.65,.133])
      }
    }
    for(const y of [roof.a+.41,roof.b-.41]){
      for(const x of [-9,-3,3,9])practicals.push([x,y,3.54,night?.14:1.72,.784,.97,1.12,2.411,.32])
    }
  }
  if(locker){
    const n=c.notice,ca=Math.cos(n.a),sa=Math.sin(n.a)
    // A slim opal light under the case's projecting top cap. Split the
    // continuous tube into two sources, one above each printed sheet.
    if(n.live)for(const d of [-1,1]){
      const x=n.x+ca*d*.32-sa*.207,y=n.y-sa*d*.32-ca*.207
      practicals.push([x,y,2.104,night?.186:.074,1.067,1.046,.947,.27,.046])
    }
    if(c.shower)practicals.push([c.shower.x,c.shower.y-.311,2.426,night?.218:.61,1.08,1.041,.926,.328,.12])
    c.lights=c.lights.filter(q=>q[1]<begin||abs(q[0]-B)>wallHalf+.89)
    practicals.push([B,c.court.y,2.626,night?.51:.963,1.111,1.027,.864,.693,.148])
    if(c.booth.type==='shelf')practicals.push([c.booth.x+.357*c.booth.nx,c.booth.y,2.116,.143,1.029,.941,.787,.218,.14])
  }
  // Light through a wired-glass well arrives over its whole aperture.
  // Place sources behind four pane groups instead of concentrating all
  // of the daylight directly over the lane markings and yellow float.
  const transmission=(night?.241:.435)*(1-.05*p.age-.064*p.wear)
  for(const s of c.shafts)if(s.lit){
    const u=s.width*.25,v=s.depth*.25
    for(const i of [-1,1])for(const j of [-1,1]){
      practicals.push([s.x+u*i,s.y+v*j,2.644,transmission,.71,1.04,1.19,u*.91,v*.89])
    }
  }
  c.bars=bars;c.practicals=practicals
}
