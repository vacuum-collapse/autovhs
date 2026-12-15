// A second school contract has the long direction of play running from
// one wing to the next. Work in signed floor coordinates while locating
// the passages. The same transform is used by the joiners and the paint.
import {goalSpacing} from './gym-survey.js'
import {passages} from './gym-corridors.js'
const {abs,min,max,hypot,floor}=Math
const H=2.76,roof=8.6
export const ballOffset=3.271

export function turnHall(crossing,p,coin){
  if(p.original||p.classic||p.span<=1)return false
  // The double-sided locker and vault route belongs to the older school.
  // Leave the district case and its missing piece together.
  if(crossing?.inlet&&crossing?.outlet)return false
  const bias=crossing?.inlet?.frontage?0:.099
  return coin<.369+.224*p.complexity+.155*p.weirdness+bias
}

export function campus(c,ctx,roll){
  const {density,complexity,weirdness,decoherence}=ctx.profile
  const {wall,node,aim,profile:p,entry,depth}=ctx
  const {sign,court}=c,X=x=>sign*x
  const pick=a=>a[floor(roll()*a.length)]
  const E=X(entry)
  let extent=18.3
  if(roll()<.315+.462*weirdness+.405*decoherence){
    const fault=weirdness>.21&&roll()<.056+.441*weirdness+.404*decoherence
    const type=fault?3:roll()<.487?2:1
    const skew=fault||weirdness>.155&&roll()<.126+.436*weirdness+.312*decoherence
    c.annex={...goalSpacing(type,court.scale),a:16,b:42,fault,skew:skew?pick([-1,1]):0,
      paired:skew&&roll()<.438,inset:false}
    extent=c.annex.x
  }
  // An immediate entrance has to fit the inherited doorway in a gap
  // between the old columns. The court shifts sideways with that gap.
  const pitches=[-10.36,-6.2,-2.04,2.12,6.28,10.44]
  const nearest=pitches.reduce((u,v)=>abs(v-E)<abs(u-E)?v:u)
  const direct=abs(E-nearest)<2.767&&roll()<.279+.185*(1-complexity)
  const O=direct?E-nearest:(roll()-.5)*5.226
  const x0=X(O)
  const A=direct?.2:5.713+roll()*min(10.211,29.609-extent)
  const C=A+18.3,B=C+extent
  const standIn=!direct&&roll()<.452+.147*complexity
  const standOut=!standIn&&roll()<.215+.086*complexity
  const sideOut=!standOut&&roll()<.283+.246*complexity
  const split=!standOut&&roll()<.176+.409*complexity+.154*weirdness
  const delta=(roll()-.5)*3.462,M=C+delta
  const sliver=roll()<.159+.342*(1-density)+.266*decoherence
  const single=split||sliver||extent<13.223+delta||roll()<.243
  const spec=court.stands={delta,single,sliver,rows:sliver?3+floor(3*roll()):court.rows,
    width:sliver?2.871+1.486*roll():4.523+.42*density}
  const type=direct?'open':standIn?'stands':'end'
  const out=standOut?'stands':sideOut?'side':'end'
  const q=c.campus={x0,A,B,C,type,out,frames:[],floors:[],wings:[],walls:[],cuts:[],
    projects:[],openings:0,path:[[entry,0]]}
  c.walkMargin=.492
  c.walkBlocks=[]
  function move(x,y,r=1.208){
    const [u,v]=q.path.at(-1),a=X(x)
    if(hypot(a-u,y-v)<.008)return
    q.path.push([a,y,r])
    node(a,y,r)
  }
  function keep(u,a,v,b){
    c.walkBlocks.push({x:min(X(u),X(v)),y:a,X:max(X(u),X(v)),Y:b})
  }
  const {slab,aisle,flank,mount}=passages(c,q,p,wall,move,roll)
  const gateWidth=1.07
  function side(s,y){
    const w=3.76+2.416*roll(),u=O+s*13.2,v=u+s*w
    return {s,y,lo:min(u,v),hi:max(u,v),axis:(u+v)*.5}
  }
  const front=standIn?side(-1,M):null
  const back=standOut?side(-1,M):sideOut?side(1,B-2.807-.759*roll()):null
  const join=direct?E:front?.axis??O+pick([-6.2,6.28,10.44])
  const leave=back?.axis??O+pick([-6.2,6.28,10.44])
  const centres=abs(leave)>9?[5.611,-2.124,.627,-6.25]:[leave*.844,-leave*.566,.387,-4.13]
  const G=pick(centres)+(roll()-.5)*1.21,exit=X(G)
  const cut=(y,...pts)=>q.cuts.push([y,pts.map(([a,b,h])=>[min(X(a),X(b)),max(X(a),X(b)),h])])
  function portal(x,y){
    slab(-24,y,x-1.2,y+.2)
    slab(x+1.2,y,24,y+.2)
    slab(x-1.2,y,x+1.2,y+.2,2.24)
    cut(y+.1,[x-1.2,x+1.2,2.24])
  }
  if(!direct)portal(E,0)
  else q.floors.push([entry-1.201,0,entry+1.201,A])
  portal(G,depth-.2)
  // High curtain walls between the trusses. The upper panes can sit
  // over a door but no wall pad or folding leaf may occupy its width.
  function end(y,d,hall,x,open){
    const u=min(O-13.2,hall?.l??-24),v=max(O+13.2,hall?.r??24)
    const w=open?1.2:gateWidth
    if(d){
      slab(u,y,d.lo,y+.2,0,roof)
      slab(d.hi,y,v,y+.2,0,roof)
      cut(y+.1,[d.lo,d.hi,H])
    }else{
      const h=open?2.24:2.31
      slab(u,y,x-w,y+.2,0,roof)
      slab(x+w,y,v,y+.2,0,roof)
      slab(x-w,y,x+w,y+.2,h,roof)
      cut(y+.1,[x-w,x+w,h])
    }
  }
  function shell(s){
    const d=[front,back].find(g=>g?.s===s)
    const u=O+13*s,v=O+13.2*s
    if(!d){slab(u,A,v,B,0,roof);return}
    const edge=d.y-gateWidth,tail=d.y+gateWidth
    slab(u,A,v,edge,0,roof)
    slab(u,edge,v,tail,2.31,roof)
    slab(u,tail,v,B,0,roof)
  }
  shell(-1);shell(1)
  function door(d,x,y,ny){
    if(d)return {x:X(O+13.2*d.s),y:d.y,nx:X(d.s),ny:0}
    return {x:X(x),y,nx:0,ny}
  }
  q.start=door(front,join,A-.2,-1)
  q.finish=door(back,leave,B+.2,1)
  q.startSide=front
  q.endSide=back
  const foyer=direct?null:aisle(.2,A-.2,E,join,front,true)
  end(A-.2,front,foyer,join,direct)
  const bell=(u,y,nx,ny,x,v,z=2.05)=>{
    c.bell={x:X(u+.096*nx),y:y+.096*ny,z,nx:X(nx),ny}
    c.stops.push({type:'schoolBell',x:X(x),y:v,atX:c.bell.x,atY:c.bell.y,z,sign})
  }
  let speaker
  if(front){
    // Put the first chime opposite the spectator entrance. Go back
    // through the gap in the seats before turning towards centre play.
    move(join,M-2.457,.113)
    const {b}=flank(front,true)
    bell(join-.698,b,0,-1,join,M-2.457)
    speaker={x:X(join+.765),y:b,z:2.393}
    move(O-11.457,M,.817)
    move(O-6.187,M,.699)
    // A long curve round the near key brings the clock and both
    // baskets into view ahead of the turn back across midcourt.
    move(O-5.321,C-6.184+delta*.683,2.327)
    move(O+1.816+delta,C-10.981,2.412)
    move(O+6.141+.747*court.scale,C-8.667,2.476)
  }else if(direct){
    move(E,A+1.85,.816)
    move(O+4.357,A+6.516,.082)
    bell(O+13,A+9.395,-1,0,O+4.357,A+6.516)
    move(O+5.876+roll()*.986,A+9.661,1.862)
  }else{
    // A broad open leaf hides the usual wall mounting. The later
    // school puts the alarm above the central meeting stile instead.
    move(join,A-2.156,.098)
    bell(join,A-.2,0,-1,join,A-2.156,2.534)
    move(join,A+1.917,.855)
    const vx=(join-O)<0?-1:1
    move(O+vx*(4.42+1.314*roll()),A+5.705+1.962*roll(),2.253)
    if(roll()<.274+.34*complexity)move(O-vx*2.311,A+7.867,2.04)
    move(O+6.083+.786*court.scale,C-8.647,2.224)
  }
  if(!speaker)speaker={x:X(O-4.984),y:B,z:3.794}
  c.pages=[speaker,{x:exit-sign*1.651,y:depth-.2,z:2.381}]
  const watch=O+1.179+roll()*.845,look=C-4.424-roll()*1.23
  c.ball={x:X(O+ballOffset),y:C}
  c.hoop={x:X(O),y:C+(c.annex?.rim??12.425),z:2.86}
  c.bleachers={x:X(O-12.87+spec.rows*(.562+.038*court.scale)),y:M-3.66,z:1.55}
  c.score={x:X(O-12.648),y:M-3.66,z:5.04}
  c.reply={x:X(O+12.416),y:C+1.874,z:1.61}
  move(watch,look,.108)
  c.stops.push({type:'gym',x:X(watch),y:look,atX:c.ball.x,atY:C,z:.12,sign:-sign})
  // These are independent of whether the ball rolls on this visit.
  for(const u of [O+ballOffset,O+ballOffset-4.8])keep(u-.177,C-.177,u+.177,C+.177)
  const echo=(x,y)=>{
    move(x,y,.111)
    c.stops.push({type:'echoBell',x:X(x),y,atX:c.ball.x-sign*4.8,atY:C,z:.12,sign})
  }
  if(split){
    // The paint is continuous. A wide central opening preserves the
    // sightline to the far ring. A second low doorway, if selected, is
    // the only way the operator goes into the other practice hall.
    const lane=roll()<.622?pick([-1,1]):0
    const shift=.411+.321*roll(),half=2.11+1.196*roll()
    const l=O+shift-half,r=O+shift+half
    const y=C+3.575+.198*floor(court.scale*8)
    // The fullest bank stands almost five metres proud of the wall.
    // Leave a metre beside its end rail when a side door lines up with it.
    const laneWidth=min(lane<0?11.636-.602*spec.rows:9,7.351+1.02*roll())
    const side=O+lane*laneWidth
    const slots=[[l,r,3.786+.873*roll()]]
    if(lane)slots.push([side-1.133,side+1.133,2.385])
    slots.sort((a,b)=>a[0]-b[0])
    let edge=O-13
    const runs=[]
    for(const [a,b,h] of slots){
      slab(edge,y-.124,a,y+.124,0,6.131)
      runs.push([min(X(edge),X(a)),max(X(edge),X(a))])
      slab(a,y-.124,b,y+.124,h,6.131)
      edge=b
    }
    slab(edge,y-.124,O+13,y+.124,0,6.131)
    runs.push([min(X(edge),X(O+13)),max(X(edge),X(O+13))])
    const moving=roll()<.317+.378*weirdness
    const h=slots.find(a=>a[0]===l)[2]
    q.split={y,runs,moving,x:X(O+shift),half,h,lane,side:X(side),board:X(O+(lane<0?7.51:-7.51))}
    // Give the folding screen its own projection. It only moves above
    // the high opening and can't make the waiting operator unsafe.
    if(moving)c.background={x:X(O+shift),y,z:h-.217,sign,kind:'chainSet',span:4.15,level:1.48}
    if(lane){
      move(O+lane*5.257,look+.699,1.694)
      echo(side,C+1.083)
      move(side,y+2.035,.992)
    }else{
      move(O+shift,C-1.894,1.046)
      echo(O+shift,C+1.426)
      move(O+shift,y+1.754,1.084)
    }
  }else if(standOut){
    move(O-4.235,look+.28,2.146)
    echo(O-6.139,M)
    move(O-11.042,M,.991)
  }else{
    const lane=pick([-1,1]),offset=3.957+2.12*roll()
    move(O+lane*offset,look+.72,1.947)
    const u=O+lane*(5.472+.826*roll())
    move(u,C+1.693,2.47)
    echo(u+(sideOut&&lane<0?2.825:0),C+min(extent-6.51,4.417+3.517*roll()))
  }
  if(back){
    if(sideOut)move(O+10.438,back.y,1.344)
    move(back.axis,back.y,1.17)
    flank(back,false)
  }else{
    // Two metres of straight approach are enough to pass either leaf,
    // even if the diagonal starts behind the other practice basket.
    move(leave,B-2.054,.973)
  }
  const rear=aisle(B+.2,depth-.2,leave,G,back,false)
  end(B,back,rear,leave,false)
  q.path.push([exit,depth])
  if(c.background){
    let d=0
    for(let i=1;i<q.path.length;i++){
      const [x,y]=q.path[i-1],[u,v]=q.path[i]
      d+=hypot(x-u,y-v)
      if(y===look)break
    }
    c.background.trigger=max(.52,d-10.168)
  }
  // The upper return handrail projects beyond each of the metal feet.
  for(const k of single?[-1]:[-1,1]){
    const center=M+k*6.79
    const end=sliver?center+3.13:center
    const w=spec.width*.5+(sliver?0:3.13)+.112
    const rows=k<0?spec.rows:c.retracted?1:spec.rows
    keep(O-13,end-w,O-12.642+rows*.602,end+w)
  }
  for(const k of [-1,1]){
    if(k>0&&(q.split||sideOut&&back.y-C<8.981))continue
    keep(O+10.971,C+k*5.31-2.089,O+11.59,C+k*5.31+2.089)
  }
  for(const v of [q.start,q.finish])if(!(v===q.start&&direct)){
    const {x,y,nx,ny}=v
    for(const s of [-1,1]){
      const u=x+nx*.528-ny*s,v=y+ny*.528+nx*s
      const w=nx?.581:.183,h=ny?.581:.183
      c.walkBlocks.push({x:u-w,y:v-h,X:u+w,Y:v+h})
    }
  }
  mount()
  // Keep the walk line in the plan, without duplicating it in the mesh.
  delete q.path
  aim(q.start.x,q.start.y)
  aim(c.ball.x,c.ball.y)
  aim(q.finish.x,q.finish.y)
  const dead=floor(roll()*5)
  for(let i=0;i<5;i++){
    const v=(i-2)*5.25
    for(let u=-15;u<=15;u+=5){
      const x=x0-sign*v,y=C+sign*u
      const hidden=y>B-.907||q.split&&abs(y-q.split.y)<.483
      const live=(i!==dead||abs(u)<4||roll()>.72)&&roll()>.085||abs(u)<6&&i===2
      const power=live&&!hidden?1.52+roll()*.45:0
      c.highBays.push({x,y,power,hidden:!!hidden})
      if(power)c.practicals.push([x,y,6.37,power,1.14,1.046,.81,court.pendants?.302:.39,court.pendants?.302:.82])
    }
  }
  return {exit,door:2.4,custom:c}
}
