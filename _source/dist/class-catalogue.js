import {random} from './plan.js'
import {schoolYards,encloseYard,lightYards,schoolFronts} from './class-yard.js'
import {outward} from './class-graph.js'

const rnd=x=>Math.round(x*1e4)/1e4
const halfSpan=(b,i)=>(i%2?(b.Y-b.y):(b.X-b.x))*.5
const linings=['lino','tile','parquet']
const departments=['lesson','music','cook','wash','assembly','high']
export const names={lesson:'FORM ROOM',music:'MUSIC',cook:'HOME ECONOMICS',
  wash:'WASH ROOM',assembly:'ASSEMBLY',high:'DRAWING'}
export function wallPoint(b,i,u=0,v=.176,z=0){
  const [nx,ny]=outward[i]
  return {x:rnd((b.x+b.X)*.5+(halfSpan(b,i+1)-v)*nx+ny*u),
    y:rnd((b.y+b.Y)*.5+(halfSpan(b,i+1)-v)*ny-nx*u),z,nx:-nx,ny:-ny}
}
export function localPoint(p,u,v,z=0){
  return {x:rnd(p.x-u*p.ny+v*p.nx),y:rnd(p.y+u*p.nx+v*p.ny),z}
}
export const footprint=(p,w,d)=>{
  const a=(p.nx?d:w)*.5,b=(p.nx?w:d)*.5
  return {x:p.x-a,y:p.y-b,X:p.x+a,Y:p.y+b}
}
const distance=(a,b)=>Math.hypot(Math.max(0,b.x-a.X,a.x-b.X),Math.max(0,b.y-a.Y,a.y-b.Y))

// Rooms are assigned after the traverse is known. A dry classroom can
// stand in for almost any room, but an assembly room wants an unusually
// wide frontage. A sink bay needs a long uninterrupted wall.
function teach(c,profile,r){
  const chosen=new Set()
  const fill={wood:'parquet',tile:'tile',paint:'lino'}[profile.material]
  const base=linings[r()<.79?0:1]
  c.floor=fill||base
  c.style=Math.floor(r()*4)
  c.house=String.fromCharCode(65+Math.floor(r()*5))
  const zero=Math.floor(r()*4+1)*10
  const sorted=c.blocks.slice().sort((a,b)=>a.cx/5+a.cy-(b.cx/5+b.cy))
  for(let i=0;i<sorted.length;i++)sorted[i].number=zero+i+1
  for(const id of c.visit){
    const b=c.blocks[id],w=b.X-b.x,d=b.Y-b.y
    const roominess=Math.max(.08,Math.min(1.7,(w*d-34)/51))
    const weights=[2.19,1.08,.96,1.38-.56*roominess,.93*roominess,.77*roominess]
    let best=-1
    for(let i=0;i<departments.length;i++){
      const type=departments[i]
      const score=Math.pow(r(),1/(weights[i]*(chosen.has(type)?.021:1)))
      if(score>best){b.use=type;best=score}
    }
    chosen.add(b.use)
    const assembly=b.use==='assembly',high=b.use==='high',wet=b.use==='wash'||b.use==='cook'
    b.floor=wet?'tile':assembly||high||b.use==='music'?'parquet':fill||c.floor
    b.height=high?4.08+.39*Math.floor(r()*4):assembly?3.39+.32*Math.floor(r()*4):2.76
    // Face an arriving pupil if the wall opposite the entrance is
    // available. Otherwise allow the exercise to be found on a turn.
    const options=[0,1,2,3].filter(i=>i!==b.enter&&i!==b.leave)
    const direct=(b.enter+2)%4
    if(options[1]===direct||(options[0]!==direct&&r()<.5))options.reverse()
    b.front=options[0];b.returnWall=options[1]
    b.w=halfSpan(b,b.front)*2;b.d=halfSpan(b,b.front+1)*2
    b.origin=wallPoint(b,b.front)
    const lesson=wet&&b.use==='wash'?1.76:Math.min(3.43,b.w*.568)
    const bias=b.use==='music'?Math.min(.213*b.w,1.53):0
    b.board={...wallPoint(b,b.front,bias,.284,1.526),width:b.use==='music'?2.17:lesson}
    // The proscenium returns and the high pantry doors project farther
    // than a wall clock. Carry its face on the end of a hardwood arm.
    b.clockReach=assembly?.554:b.use==='cook'&&b.w>9.2?.649:0
    b.clock=wallPoint(b,b.front,-b.w/2+.563,.277+b.clockReach,2.214)
    b.register=wallPoint(b,b.returnWall,0,.303,.454)
    b.piano=b.use==='music'?wallPoint(b,b.front,-1.176,.762,1.034):null
    b.sink=wet?wallPoint(b,b.front,b.use==='wash'?0:-1.323,.683,.958):null
    b.seed=Math.floor(r()*4294967296)>>>0
  }
  const first=c.blocks[c.visit[0]],last=c.blocks[c.visit.at(-1)]
  c.numberEcho=profile.weirdness>.21&&r()<.31+.53*profile.weirdness
  if(c.numberEcho)last.number=first.number
  // Leave the actual width of the chalkboard and both corner returns
  // free. A counting frame is optional, never squeezed to fit.
  for(const id of c.visit){
    const b=c.blocks[id]
    if(b.use!=='lesson'&&b.use!=='high')continue
    const u=b.board.width*.5+.732
    if(u+.521>b.w*.5-.451||((b.seed>>>8)&255)/255>.374+.49*profile.ornament)continue
    const frame=wallPoint(b,b.front,u,.269)
    const next=c.blocks[c.visit[(b.stage+1)%c.visit.length]]
    const value=profile.weirdness>.503?next.number:b.number
    const index=value-1,row=Math.floor(index/10),column=index%10
    const Z=1.874-row*.071,start=-.4475+column*.047,travel=.472
    const sag=x=>.014*(1-(x/.471)**2)
    const a=localPoint(frame,start,0,Z-sag(start))
    const v=localPoint(frame,start+travel,0,Z-sag(start+travel))
    // The operator watches a bead travel from the right group to the
    // left. Ten beads fit each guide and all have a 23.5 mm half-width.
    b.abacus={...a,x0:v.x,y0:v.y,z0:v.z,frame,index,value,nx:frame.nx,ny:frame.ny,travel}
  }
}

// Build the narrow portals from the same rectangles used by the sound
// and layout solvers. Only walls with openings need separate lintels.
function architecture(c,{wall,entry,W,depth},r){
  const thick=.176,doorHeight=2.158,H=c.campus?.publicHeight||2.76
  const doors=c.doors=[],panels=c.panels=[]
  function portal(x,y,Y){
    const l=x-1.215,h=x+1.215
    wall(-W,y,l,Y,0,H);wall(h,y,W,Y,0,H);wall(l,y,h,Y,2.27,H)
  }
  wall(-W-.193,0,-W,depth,0,H)
  wall(W,0,W+.193,depth,0,H)
  portal(entry,0,.194);portal(c.exit,depth-.194,depth)
  for(const b of c.blocks){
    if(b.court){encloseYard(b,wall);continue}
    const shut=b.use==='closed'
    if(shut)wall(b.x,b.y,b.X,b.Y,0,H)
    const label=b.number
    const a=Math.floor(r()*4),d=(a+1+Math.floor(r()*3))%4
    for(const port of b.ports){
      const {x,y,face}=port
      const open=!shut&&(face===b.enter||face===b.leave)
      const visible=open||shut&&(face===a||face===d&&r()<.37)
      const width=open?1.77+.09*Math.floor(r()*4):r()<.29?1.686:1.021
      const [nx,ny]=outward[face],dx=-ny,dy=nx
      const l=face%2?b.y:b.x,h=face%2?b.Y:b.X
      const base=face%2?y:x
      const at=(u,v)=>[x+dx*u-nx*v,y+dy*u-ny*v]
      const lo=Math.min((l-base)*(dx||dy),(h-base)*(dx||dy))
      const hi=Math.max((l-base)*(dx||dy),(h-base)*(dx||dy))
      const panel={x,y,nx,ny,lo,hi,open,width,face,block:b.id,visible}
      panels.push(panel)
      if(visible)doors.push({...port,nx,ny,width,open,number:label,use:b.use})
      if(shut)continue
      const strip=(a,z,b,h)=>wall(...at(a,0),...at(b,thick),z,h)
      if(!open){
        strip(lo,0,hi,b.height)
        continue
      }
      // A real glazed observation panel can open another sightline
      // between two junctions. Keep it clear of the folded door leaf.
      const transom=panel.transom=!!(b.seed>>>face&3)
      const left=-lo>hi,start=width+.264
      const end=Math.min(start+2.611,(left?-lo:hi)-.41)
      if(end>start+.839&&(b.seed>>>(face+5)&7)<5){
        panel.window={lo:left?-end:start,hi:left?-start:end,
          z:b.use==='wash'||b.use==='cook'?1.774:1.291,Z:2.109}
      }
      const pane=panel.window
      for(const [a,d] of [[lo,-width*.5],[width*.5,hi]]){
        if(!pane||pane.lo<a||pane.hi>d)strip(a,0,d,b.height)
        else{
          strip(a,0,pane.lo,b.height);strip(pane.hi,0,d,b.height)
          strip(pane.lo,0,pane.hi,pane.z);strip(pane.lo,pane.Z,pane.hi,b.height)
        }
      }
      if(transom){
        strip(-width/2,doorHeight,width/2,2.273)
        strip(-width/2,2.593,width/2,b.height)
      }else strip(-width/2,doorHeight,width/2,b.height)
    }
  }
}

function plant(c,p,r){
  const lights=c.lights=[],lightsHigh=c.practicals=[]
  for(const h of c.halls){
    const n=Math.max(1,Math.floor((h.hi-h.lo)/(3.04+.72*r())))
    for(let i=0;i<n;i++){
      const u=h.lo+(.5+i)*(h.hi-h.lo)/n
      const dim=i>0&&i<n-1&&r()<.15*p.wear
      // A broken starter changes illumination, leaving the same desk
      // and the same lesson in position when wear changes.
      const power=.54+.34*r()
      const x=h.axis?h.p:u,y=h.axis?u:h.p,H=c.campus?.publicHeight
      if(H>2.76)lightsHigh.push([x,y,H-.251,dim?0:power*1.413,.954,1.027,1.105,.641,.162])
      else lights.push([x,y,dim?0:power,dim?'dead':'light'])
    }
  }
  for(const id of c.visit){
    const b=c.blocks[id]
    if(b.use==='cook'){
      const right=Math.min(3.83,b.w*.5-.481)
      const outer=b.board.width*.5+.123
      const length=right-outer-.156
      for(const s of [-1,1]){
        const v=localPoint(b.origin,s*.5*(right+outer),.278)
        const long=length*.49
        lightsHigh.push([v.x,v.y,1.34,.057*length,1.136,1.039,.763,b.origin.nx?.048:long,b.origin.ny?.048:long])
      }
    }
    const nx=Math.max(2,Math.floor((b.X-b.x)/3)),ny=Math.max(2,Math.floor((b.Y-b.y)/2.86))
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const x=b.x+(i+.5)*(b.X-b.x)/nx,y=b.y+(j+.5)*(b.Y-b.y)/ny
      if(b.height===2.76)lights.push([x,y,.71+.37*r()])
      else lightsHigh.push([x,y,3.019+.106*r(),1.127+.289*r(),1.06,1.011,.867,.641,.162])
    }
  }
}

function fit(b,c,p,r){
  const placed=b.furniture=[]
  const aisle=[b.ports[b.enter],b.ports[b.leave]].map(q=>({
    x:Math.min(q.x,b.cx),y:Math.min(q.y,b.cy),X:Math.max(q.x,b.cx),Y:Math.max(q.y,b.cy)}))
  const {w,d,origin}=b
  function item(kind,u,v,width,depth,z,h,more={}){
    const p={...localPoint(origin,u,v),nx:origin.nx,ny:origin.ny}
    if(more.turn===2){p.nx=-p.nx;p.ny=-p.ny}
    else if(more.turn){p.nx=-origin.ny*more.turn;p.ny=origin.nx*more.turn}
    const area=footprint(p,width,depth)
    if(kind==='chair'&&b.use==='assembly'&&Math.abs(u)<.991&&v<2.513)return
    if(area.x<b.x+.399||area.y<b.y+.399||area.X>b.X-.399||area.Y>b.Y-.399)return
    if(aisle.some(a=>distance(a,area)<1.02))return
    if(placed.some(q=>distance(q.area,area)<.093))return
    const obj={...p,kind,u,v,width,depth,area,z,h,...more}
    placed.push(obj)
    c.occluders.push([{x:p.x,y:p.y},area.X-area.x,area.Y-area.y,z,h])
    return obj
  }
  // An island or a desk and both chairs move as one supported unit.
  // Leave the actual route clear while choosing the pitch and staggering.
  const lesson=b.use==='lesson',cook=b.use==='cook',art=b.use==='high',wash=b.use==='wash'
  const music=b.use==='music',assembly=b.use==='assembly'
  // Music can use a shallow horseshoe, a seminar can seat opposite
  // banks across a demonstration aisle. Rotate the entire supported
  // footprint before checking against the route or a cupboard.
  const scheme=(b.seed>>>8&255)/256
  const facing=c.campus&&lesson&&scheme<.329
  const turned=c.campus&&lesson&&scheme>.979-.093*p.decoherence
  const rake=c.campus&&(assembly||music)&&scheme<.443
  const drift=c.campus&&!facing&&!turned&&!rake&&scheme>.523
  if(c.campus)b.arrangement=facing?'banks':turned?'backwards':rake?'rehearsal':drift?'staggered':'ranks'
  const pitch=facing?1.337:lesson?1.514:cook?2.119:art?1.411:wash?1.89:.814
  const row=facing?1.546:lesson?1.407:cook?2.196:art?1.632:wash?1.428:1.14
  const start=music?2.345:assembly?2.174:cook?2.39:wash?1.856:1.76
  const cap=lesson?14:cook?6:art?11:wash?6:27
  const count=Math.floor((w-.813)/pitch)
  const n=Math.max(1,Math.floor((d-1.112-start)/row)+1)
  const sx=lesson?1.306:cook?1.677:art?1.228:wash?1.687:.619
  const sy=lesson?1.087:cook?.896:art?1.172:wash?.511:.849
  const offset=(r()-.5)*Math.max(0,w-.941-pitch*count)
  const candidates=[]
  for(let j=0;j<n;j++)for(let k=0;k<count;k++){
    const u=(k+.5-count/2)*pitch+offset+(drift?((j&1)-.5)*.43*pitch:0)
    const v=start+j*row-(rake?Math.min(.623,.167*Math.abs(u)):0)
    const order=r()+.18*j/n
    candidates.push({u,v,order,j,k})
  }
  candidates.sort((a,b)=>a.order-b.order)
  const max=Math.min(Math.ceil(cap*p.density*1.14),Math.ceil(candidates.length*(.18+p.density)))
  const yaw=(u,v,angle)=>rake?angle-.856*Math.atan2(u,v+.236):angle
  const kind=lesson?'desk':cook?'island':art?'easel':wash?'bench':'chair'
  for(const {u,v,j,k} of candidates){
    if(placed.length>=max)break
    const drop=r(),tilt=yaw(u,v,(r()-.5)*.216*p.disorder)
    const upside=lesson&&r()<.094+.456*p.weirdness
    const hand=r()<.5?-1:1
    const h=lesson?upside?1.223:.771:cook?.902:art?1.01:.476
    const lower=lesson?.681:cook?.076:art?.663:.392
    // The main aisle can bisect a shallow bay. Slide a whole desk
    // and both chairs to the first free row without pushing the legs
    // through the opposite skirting or the back of a neighbouring chair.
    const extra={j,k,drop,tilt,upside,hand,seed:Math.floor(4294967296*r())}
    if(facing||turned)extra.turn=turned?2:Math.sign(u)||1
    const extent=facing?sx:sy
    const near=Math.max(start-(cook?.47:.391),.44+extent/2)
    const far=b.d-.61-extent/2
    for(const trial of [v,v+.21,v-.21,v+.428,v-.428,far,near]){
      if(trial<near||trial>far)continue
      if(item(kind,u,trial,sx,sy,lower,h,extra))break
    }
  }
  // Recently used rows are likely to have more than one chair left.
  // Fill outward from real neighbours without rerolling another room.
  if((music||assembly)&&placed.length){
    const local=random(b.seed^0x9ac43e)
    const limit=Math.min(assembly?66:43,Math.round(candidates.length*p.density*(assembly?.841:.681)))
    const adjacent=({j,k})=>placed.some(q=>q.j===j&&Math.abs(q.k-k)===1)
    for(let pass=0;pass<3&&placed.length<limit;pass++){
      for(const {u,v,j,k} of candidates){
        if(placed.length>=limit)break
        if(placed.some(q=>q.j===j&&q.k===k)||pass<2&&!adjacent({j,k}))continue
        const tilt=yaw(u,v,(local()-.5)*.167*p.disorder),drop=local()
        const depth=v+.062*p.disorder*(local()-.5)
        item('chair',u,depth,sx,sy,.392,.476,{j,k,tilt,drop,seed:Math.floor(local()*4294967296),hand:1})
      }
    }
  }
}

export function assignClassrooms(c,ctx,r){
  const p=ctx.profile
  c.occluders=[]
  c.walkMargin=.414
  c.noAuto=true
  teach(c,p,r)
  if(c.campus)schoolYards(c,p)
  architecture(c,ctx,r)
  plant(c,p,r)
  if(c.campus){lightYards(c);schoolFronts(c,ctx)}
  for(const id of c.visit)fit(c.blocks[id],c,p,r)
}
