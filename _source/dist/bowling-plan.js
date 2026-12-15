// Each lease has a different pin room. Work in the surveyor's signed X
// until the last step. Pair number and physical lane order stay distinct
// when two runs face one another or a second run turns the corner.
import {random,roundPath} from './plan.js'
const {min,max,abs,hypot,floor,ceil}=Math
const pitch=3.3
const axes=[[1,0],[0,1],[-1,0],[0,-1]]
const roof=3.72
export const alleyPoint=(b,u,v)=>[b.x+u*b.dx-v*b.dy,b.y+u*b.dy+v*b.dx]
export const alleyPair=(b,j)=>b.dir*pitch*(j+.5-b.n*.5)

function contract(p){
  const r=random(p.seed^0x89ab7231),which=r()
  const style=which<.201?'facing':which<.39?'deep':which<.571?'row':
    which<.727?'through':which<.878?'elbow':'plant'
  const first=5.094+r()*5.02,last=5.187+r()*4.887
  const split=style==='facing'||style==='through',turn=style==='elbow'
  const cross=style==='plant'||style==='deep'
  const number=(a,n)=>a+floor((.48*p.scale+.52*r())*n)
  const n=split?number(2,3):turn?number(2,2):cross?number(4,5):number(4,6)
  const m=split?number(2,3):turn?number(3,3):0
  const gap=split?5.61+4.61*r():turn?3.638+r()*3.01:0
  const D=first+last+(cross?29.97:turn?9.92+max(19.95,gap+.72+m*pitch):
    (n+m)*pitch+(split?1.46:.73)+gap)
  return {r,style,first,last,n,m,gap,depth:1.2*ceil(D/1.2)}
}
export function alleyBounds(profile){
  return [21,profile.original?36:contract(profile).depth]
}

export function alleyBranch(ctx,c,chosen){
  const {entry,wall,node,depth,profile:p,sign,aim}=ctx
  const {r,style,first:A,n,m,gap}=contract(p)
  const {weirdness,density,complexity,clutter,disorder,decoherence}=p
  const pick=items=>items[floor(r()*items.length)]
  const X=u=>sign*u,E=X(entry)
  const {lights,practicals,walkBlocks,stops}=c
  const q=c.club={style,frames:[],lids:[],banks:[],furniture:[],vents:[],ledges:[]}
  q.carpet=(p.edition+floor(4*p.style)+c.theme)%4
  const path=[[E,0]]
  const distance=()=>roundPath(path).length
  function move(x,y,rad=1.18){
    const [u,v]=path.at(-1),d=hypot(x-u,y-v)
    if(d<.032)return
    path.push([x,y,rad]);node(X(x),y,rad)
  }
  function slab(u,a,v,b,z=0,Z=roof){
    if(abs(v-u)>.003&&abs(b-a)>.003)wall(X(u),a,X(v),b,z,Z)
  }
  function obstacle(u,a,v,b){
    walkBlocks.push({x:min(X(u),X(v)),y:min(a,b),X:max(X(u),X(v)),Y:max(a,b),z:0,Z:1.89})
  }
  // Reserve both sides of a service desk. The gap behind the worktop
  // is outside the public area even when the technician's stool is gone.
  function piece(type,x,y,w,d,angle=0){
    obstacle(x-w*.5,y-d*.5,x+w*.5,y+d*.5)
    q.furniture.push({type,x,y,w,d,angle,seed:floor(r()*4294967296)})
  }
  function low(l,a,h,b){
    if(h-l<.25||b-a<.25)return
    q.lids.push([l,a,h,b])
    const cols=ceil((h-l)/4.263),rows=ceil((b-a)/4.103)
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)
      lights.push([X(l+(i+.5)*(h-l)/cols),a+(j+.5)*(b-a)/rows,.743+.27*r()])
  }
  function gate(l,h,y,u,w=1.24,label=''){
    w=min(w,u-l-.096,h-u-.096)
    const height=label?2.213+.174*r():2.29
    slab(l,y,u-w,y+.188)
    slab(u+w,y,h,y+.188)
    slab(u-w,y,u+w,y+.188,height)
    if(label)q.frames.push({x:u,y:y+.094,w,height,label,l,h})
  }
  let l=-17.9,h=20.27
  const quiet=r()<.061+.181*(1-density)*(1-disorder)
  const ball=!quiet&&chosen.ball,pins=!quiet&&chosen.pins,score=!quiet&&chosen.score
  const cross=style==='deep'||style==='plant'
  const opposed=style==='facing',corner=style==='elbow'
  const G=(r()-.5)*12.33
  if(opposed)l=-20.27
  let total=0
  const crop=.02+.193*weirdness+.537*decoherence
  function bank(x,y,angle,dir,count){
    const [dx,dy]=axes[angle]
    const b={x,y,angle,dx,dy,dir,n:count,w:count*pitch*.5,first:c.start+2*total,seats:[],
      beam:pick([.482,.906,1.422]),fixture:pick([0,1,2]),trim:[]}
    total+=count
    q.banks.push(b)
    for(let j=0;j<count;j++){
      const cy=alleyPair(b,j)
      const keep=(u,v,w,d)=>{
        obstacle(...alleyPoint(b,u-w*.5,v-d*.5),...alleyPoint(b,u+w*.5,v+d*.5))
      }
      keep(-4.184,cy,2.459,.774)
      const empty=r()>.459+.55*density
      if(!empty){
        const booth=angle!==1&&angle!==3&&!corner&&r()<.348+.24*clutter
        b.seats.push({j,booth,slot:pick([2,3,4,5]),cup:r()<clutter})
      }
      if(!(j%2)){
        const [u,v]=alleyPoint(b,18.61,cy)
        q.vents.push([X(u),v])
      }
      const strength=.803+.326*r()
      for(const a of [-6.631,-2.492,2.915,8.11,14,18.41]){
        const [u,v]=alleyPoint(b,a,cy),z=a>0?2.826:3.26
        const power=(a>6?1.34:1.06)*strength
        practicals.push([X(u),v,z,power,1.08,1.04,.89,.97,.126])
      }
    }
    return b
  }
  const main=()=>{
    const x=(r()-.5)*3.415,w=n*1.65
    l=min(x-w-4.81,E-1.85,G-1.85);h=max(x+w+4.81,E+1.85,G+1.85)
    return style==='plant'?bank(x,A+19.896,3,-1,n):bank(x,A+9.91,1,1,n)
  }
  const old=m>0&&!corner
  const B=A+.73+n*pitch
  const next=old?B+gap:A+9.91+gap
  if(corner)l=-20.32
  const a=cross?main():corner?bank(-9.67-n*1.65,A+9.91,1,-1,n):bank(0,(A+B)*.5,0,1,n)
  const b=old||corner?bank(0,next+.365+1.65*m,opposed?2:0,opposed?-1:1,m):null
  const end=old||corner?next+.73+pitch*m:B
  const service=style==='plant'
  const near=cross?a.x+a.w+2.264:0,far=cross?a.x-a.w-2.264:0
  c.oiler=false
  // Keep the near-side ball and the pinsetter on independent channels.
  // An untouched lane can have a second occurrence behind a partition.
  a.house=ball
  const sweep=b&&m>=3&&r()<.53?b:a
  if(pins)sweep.pins=1+floor(max(1,sweep.n-(sweep===b||!b?2:1))*r())
  if(score)(b||a).display=true
  function point(o,u,v){
    const [x,y]=alleyPoint(o,u,v)
    return [X(x),y]
  }
  function stop(o,kind,u,v,target,j,z){
    const [x,y]=point(o,u,v),[atX,atY]=point(o,target,j)
    stops.push({type:kind,x,y,atX,atY,z,sign})
  }
  const rear=-6.493,front=-1.674
  const onLine=o=>!o.house&&r()<.379
  const arrive=!corner&&onLine(a),final=b||a
  const leave=!final.display&&r()<.424&&!service
  const exchange=!!b&&onLine(b)
  // Start at the shoe counter, the line of scoring hoods, or directly
  // in the clear cross aisle between the foul line and the returns.
  const seats=!arrive&&!cross&&!corner&&r()<.416+.18*complexity
  const behind=!leave&&!cross&&!corner&&r()<.296+.269*complexity
  if(seats)a.seats=a.seats.filter(v=>v.j!==0)
  if(behind)final.seats=final.seats.filter(v=>v.j!==final.n-1)
  const opening=seats?'hire':arrive?'timber':pick(['concourse','box'])
  q.opening=opening
  q.departure=behind?'hire':leave?'timber':pick(['concourse','box'])
  const startU=arrive?front:rear,finishU=leave?front:rear
  const start=cross?(service||arrive?near:a.x+a.w-1.65):corner?a.x-a.w+1.65:seats?-12.08:startU
  const dest=cross?(service?a.x-a.w+1.65:far):(behind?-12.08:finishU)*final.dx
  // The far end of a gallery can return to a third door off-axis. A
  // path through the gap in the checkroom takes its own hall and lintel.
  function concourse(from,to,u,v,kind,left=l,right=h){
    const d=to-from,dir=Math.sign(v-u)||1
    const middle=.5*(from+to)
    low(left,from,right,to)
    let y=middle
    if(kind==='box'&&d>6.717){
      const out=.5*(u+v),bias=r()<.5?1:-1
      const change=max(left+2.02,min(right-2.02,out+bias*(3.914+2.512*r())))
      gate(left,right,middle-.094,change,1.187,pick(['MEMBERS','ALLEY','CLUB']))
      move(u,from+.262*d,.966);move(change,from+.262*d,.966)
      move(change,from+.738*d,.966);move(v,from+.738*d,1.09)
    }else{
      y+=max(0,d-4.39)*(r()-.5)
      const w=abs(v-u)
      if(w>6.284&&r()<.395+.191*complexity){
        const splits=w>12.11?2:1
        for(let i=0;i<splits;i++){
          const x=u+dir*w*(i+.5)/splits
          slab(x-.092,from,x+.092,y-1.308);slab(x-.092,y+1.308,x+.092,to)
          slab(x-.092,y-1.308,x+.092,y+1.308,2.27)
        }
      }
      move(u,y);move(v,y)
    }
    const roomL=min(u,v)-left,roomR=right-max(u,v)
    for(const flank of [-1,1]){
      const space=flank<0?roomL:roomR
      if(space<(kind==='box'?9.8:3.76))continue
      const x=flank<0?left+.418:right-.418
      piece(pick(['lockers','settee','posters']),x,middle,.788,d-.62,flank>0?2:0)
    }
  }
  q.left=l;q.right=h
  const L=depth-.188
  gate(l,h,0,E)
  gate(l,h,L,G)
  slab(l-.186,0,l,depth);slab(h,0,h+.186,depth)
  const frontGap=!service&&!b&&opening==='timber'&&abs(E-start)<2.623
  const entryKind=frontGap?'direct':opening
  const frontDoor=opening==='box'?1.307:seats?2.083:2.265+r()*1.45
  if(!frontGap)gate(l,h,A-.188,start,frontDoor,'TENPIN')
  concourse(.188,A-.188,E,start,entryKind)
  if(cross||corner)a.seats=a.seats.filter(v=>service?v.j!==n-1:arrive||v.j!==0)
  const intro=distance()
  const portalWidth=1.452+r()*.843
  // The plant room follows the *backs* of the pin decks. Windows at
  // standing height look across a service aisle to the scoring machines.
  function walkPast(o,from,to,x){
    const side=Math.sign(x-o.x),edge=o.x+side*(o.w+.177)
    const out=side<0?l:h
    const a=min(from,to),b=max(from,to)
    low(min(edge,out),a,max(edge,out),b)
    q.ledges.push({edge,a,b,side})
    const count=3+floor(r()*3)
    for(let j=0;j<count;j++){
      const v=a+(b-a)*j/count,w=a+(b-a)*(j+1)/count
      slab(edge-.124,v,edge+.124,w,0,1.058)
      slab(edge-.124,v,edge+.124,w,2.315)
      slab(edge-.134,v,edge+.134,v+.214)
    }
    slab(edge-.134,b-.216,edge+.134,b)
    const split=r()<.437+.426*complexity
    for(let k=0;k<(split?2:1);k++){
      const y=a+(b-a)*(k?.667:.332)
      const ctr=x+side*(r()-.5)*1.188
      gate(min(edge,out),max(edge,out),y,ctr,1.184,'SERVICE')
    }
    if(to>from){ move(x,a+2.189);move(x,b-1.964) }
    else { move(x,b-2.189);move(x,a+1.964) }
  }
  if(service){
    walkPast(a,A,a.y-1.421,near)
    move(near,a.y-startU,1.541)
  }else if(cross&&arrive)move(near,a.y+startU,1.192)
  // Follow a bank from the first numbered pair to its last. Gaps between
  // racks are measured at the actual pair pitch in the new world axes.
  function play(o,inU,outU,first,last){
    const go=(u,v,radius=1.138)=>move(...alleyPoint(o,u,v),radius)
    const one=alleyPair(o,0),two=alleyPair(o,1),end=alleyPair(o,o.n-1)
    if(first&&seats)go(-12.08,one)
    const offset=first&&seats?0:.457*o.dir
    const at=one+offset
    go(inU,at,.117)
    o.enter=distance()
    o.front=inU===front
    if(o.house){
      stop(o,'houseBall',inU,at,-4.24,one,.502)
      const [x,y]=point(o,-3.612,one)
      c.rolling={x,y,dx:X(o.dx),dy:o.dy}
    }
    const active=o.pins!=null
    const pass=active||inU===front||outU===front||o.n>2&&r()<.597
    if(pass&&inU!==front){
      go(inU,.5*(one+two),.683)
      go(front,.5*(one+two),.764)
    }
    if(active){
      const cy=alleyPair(o,o.pins)
      const y=cy+(o.pins===o.n-1||r()<.517?-.825:.825)*o.dir
      o.live=y
      go(front,y,.097)
      stop(o,'pinsetter',front,y,18.46,y,.42)
    }
    if(pass&&outU!==front){
      // Two pairs can share one crossover. If the machine sits in the
      // second pair, leave around its outside instead of doubling back.
      const across=active&&o.pins===o.n-1?end+1.475*o.dir:end-1.65*o.dir
      go(front,across,.578)
      go(outU,across,.682)
    }
    const v=end+(last&&behind?0:-.413*o.dir)
    go(outU,v,.093)
    if(o.display){
      stop(o,'lastFrame',outU,v,-4.622,end,2.311)
      c.screenAxis={x:-X(o.dy)*sign,y:o.dx*sign}
    }
    o.leave=distance()
    if(last&&behind)go(-12.08,end,.981)
  }
  play(a,startU,b?front:finishU,true,!b)
  if(b){
    if(corner){
      move(-7.031,a.y+front,1.358)
      const other=exchange?front:rear
      gate(-9.526,h,next-.188,other,1.572,'LEAGUE')
      slab(-9.526,a.y+.17,-9.344,a.y+19.968)
      move(other,a.y+1.31,1.381)
      move(other,next-1.172,.612)
    }else{
      const other=(exchange?front:rear)*b.dx
      gate(l,h,B,front,1.323,'LEAGUE')
      gate(l,h,next-.188,other,portalWidth,'LANES')
      concourse(B+.188,next-.188,front,other,pick(['concourse','box']))
    }
    play(b,exchange?front:rear,finishU,false,true)
  }
  if(cross&&!service){
    move(far,a.y+finishU,1.242)
    walkPast(a,a.y+1.327,a.y+19.91,far)
  }
  const rearDoor=cross?a.y+(service?9.891:19.911):end
  const outL=corner?-9.34:l
  gate(outL,h,rearDoor,dest,portalWidth,'EXIT')
  concourse(rearDoor+.188,L,dest,G,q.departure,outL,h)
  if(cross){
    const v=service?A+19.695:a.y+.811
    const u=service?a.y+9.692:a.y+19.81
    const x=service?a.x-a.w-1.822:a.x+a.w+1.816
    piece('hire',x,.5*(v+u),2.986,min(13.6,u-v-.736),service?0:2)
  }else if(!corner){
    for(const k of q.banks){
      piece('hire',-15.73*k.dx,k.y,3.904,k.w*2-.81,k.dx>0?0:2)
      for(let j=0;j<ceil(k.w/2.4);j++)
        lights.push([X(-12.351*k.dx),k.y-k.w+2*k.w*(j+.5)/ceil(k.w/2.4),.763])
    }
  }
  if(corner){
    // The two wings share a shoe room in the crook of the L. Carpet
    // continues under the low ceiling all the way to the league door.
    slab(4.183,A,4.377,next-.188)
    piece('hire',1.861,a.y+.417,3.841,5.136,2)
  }
  q.gates=[start,dest]
  q.entryDistance=intro
  // When opening here, begin with a prospect into the club. An arrival
  // from another room must still traverse the complete entrance hall.
  const ready=r()
  const head=frontGap?intro+.627:service?intro+ready*5.21:
    seats?intro+.394-ready*2.075:opening==='box'?intro-.921-ready*3.375:
    opening==='timber'?intro+.57-ready*.896:intro-5.113*ready
  c.intro=max(.57,min(a.enter-3.327,head))
  // No replay cue is consumed. Its mechanism keeps running if a sprint,
  // another scene or a later visit means the camera never catches it.
  const o=q.banks.find(v=>!v.angle&&v.n>=2)
  if(o){
    const y=alleyPair(o,min(o.n-1,1+floor((o.n-2)*r())))+o.y-.825
    c.oiler={y,trigger:max(.55,o.enter+(o.front?-1.894:1.28))}
  }
  const job=pick(q.banks)
  if(!quiet&&(pins||!o||r()<.185)&&r()<.478+.318*weirdness){
    if(r()>.507||p.edition===1&&r()<.474){
      const centre=alleyPair(job,1),near=centre-.825*job.dir
      const cy=job.live===near?centre+.825*job.dir:near
      const [x,y]=point(job,17.362,cy)
      job.gutter=cy
      c.background={kind:'returnRoll',x,y,z:.119,dx:X(job.dx),dy:job.dy,
        sign:job.dx?X(job.dx):job.dy,trigger:max(.13,job.enter+(job.front?-3.896:1.136)),span:5.74,level:1.83}
    }else{
      const j=job.display?job.n-1:0
      const [x,y]=point(job,-5.173,alleyPair(job,j)+.423)
      job.paper=j
      c.background={kind:'paperFeed',x,y,z:.887,sign,trigger:max(.17,(j?job.leave:job.enter)-3.078),span:2.14,level:1.66}
    }
    c.oiler=false
  }
  if(quiet)c.oiler=false
  const alterations=random(p.seed^0x823710b9)
  for(const k of q.banks){
    // A lease can be cut up into private games while the waits still
    // share the front desk. All uprights are on seams between pairs.
    k.screens=[]
    const fence=(u,v,U,V,z,h)=>slab(...alleyPoint(k,u,v),...alleyPoint(k,U,V),z,h)
    if(k.n>=3&&alterations()<.198+.383*complexity+.189*decoherence){
      const every=alterations()<.118+.329*decoherence
      const gap=every?1:2+floor(2*alterations())
      for(let j=1+floor(alterations()*min(gap,k.n-1));j<k.n;j+=gap){
        const v=k.dir*(j*pitch-k.w)
        const solid=alterations()<.331+.184*weirdness
        const begin=k.beam+.214+alterations()*2.134
        const finish=16.904+1.663*alterations()
        const count=3+floor(alterations()*3)
        k.screens.push({v,solid,begin,finish,count})
        fence(begin,v-.084,finish,v+.084,0,solid?2.974:.818)
        if(!solid){
          fence(begin,v-.084,finish,v+.084,2.329,2.974)
          for(let i=0;i<=count;i++){
            const u=begin+(finish-begin-.195)*i/count
            fence(u,v-.084,u+.195,v+.084,.818,2.329)
          }
        }
      }
    }
    for(const seat of k.seats){
      const cy=alleyPair(k,seat.j)
      obstacle(...alleyPoint(k,-9.032,cy-1.39),...alleyPoint(k,-8.204,cy+1.39))
      if(seat.booth)obstacle(...alleyPoint(k,-10.696,cy-1.206),...alleyPoint(k,-9.616,cy+1.206))
    }
    for(let j=0;j<k.n;j++){
      if(r()<crop){
        const y=alleyPair(k,j)+pick([-.825,.825])
        if(y===k.live||y===k.gutter||c.oiler&&!k.angle&&abs(k.y+y-c.oiler.y)<.001)continue
        k.trim.push({y,short:r()<.527,depth:6.73+8.655*r()})
      }
    }
    aim(...point(k,17,k.live??0))
  }
  if(corner){
    low(-9.344,A,4.183,next-.188)
    piece('settee',3.686,A+3.931,.798,5.523,2)
    piece('cups',-3.96,A+.616,4.11,1.119,3)
  }
  if(cross){
    // The trophies are seen through the last service door. A club
    // approached from the other side keeps them by the front row.
    const u=service?near:far-1.853
    const v=service?a.y+9.26:a.y-4.903
    piece('cups',u,v,service?4.11:1.119,service?1.119:4.11,service?1:0)
    const x=service?near:far,y=service?a.y+7.714:v
    practicals.push([X(x),y,3.28,1.17,1.08,1,.858,.716,.407])
    q.spot={x,y}
  }
  return {exit:X(G),door:2.48,custom:c}
}
