import {chalk,slateSize} from './class-chalk.js'

const {min,max,sin,cos,hypot,exp,abs,PI}=Math
const unit=x=>max(0,min(1,x))
function floor(name){
  return name==='parquet'?'oak':name==='tile'?'tile':'linoleum'
}
function layout(c){
  const cells=[],doors=[]
  for(const b of c.blocks){
    if(b.use==='closed')continue
    const panels=[],wet=b.use==='cook'||b.use==='wash'
    const curtains=b.use==='assembly'
    let extra=curtains?min(5.32,b.w*.77)*min(3,b.height-.31)*.594:0
    // Furniture areas come from the solved layout. A sparse room and
    // one packed with benches can share the same width and height.
    for(const a of b.furniture){
      const {x,X,y,Y}=a.area
      extra+=(X-x)*(Y-y)*(a.kind==='chair'?.471:a.kind==='desk'?.383:.169)
      const z=a.z,Z=a.h,reflect=a.kind==='chair'?.49:.714
      for(const h of [x,X])panels.push({x:h,y,u:0,v:Y-y,z,Z,reflect})
      for(const k of [y,Y])panels.push({x,y:k,u:X-x,v:0,z,Z,reflect})
    }
    for(const a of b.cases||[]){
      const w=a.width,d=a.depth
      panels.push({x:a.x+d*a.nx+w*.5*a.ny,y:a.y+d*a.ny-w*.5*a.nx,
        u:-w*a.ny,v:w*a.nx,z:.041,Z:a.height,reflect:a.kind==='bins'?.87:.65})
      extra+=w*a.height*(a.kind==='bins'?.094:.31)
    }
    for(const p of c.debris||[]){
      const [[x,y],,[X,Y]]=p.polygon
      if(x<b.x||x>b.X||y<b.y||y>b.Y)continue
      extra+=(X-x)*(Y-y)*p.amount*(p.pile?.921:.218)
    }
    for(const p of [b.board,b.piano,b.register]){
      if(!p||p===b.board&&(b.use==='assembly'||b.use==='wash')&&b.primary!=='classChalk')continue
      const width=p===b.board?p.width:p===b.piano?1.449:1.99
      const h=p===b.board?slateSize(b)[2]*.5:p===b.piano?.421:.28
      panels.push({x:p.x+p.ny*width*.5,y:p.y-p.nx*width*.5,
        u:-p.ny*width,v:p.nx*width,z:p.z-h,Z:p.z+h,reflect:wet?.856:.736})
    }
    if(b.court){
      const q=b.court
      for(const side of [1,-1]){
        const {x,y,line}=b.ports[side===1?b.enter:b.leave]
        const nx=q.nx*side,ny=q.ny*side
        doors.push({x:x+.088*nx,y:y+.088*ny,nx,ny,a:b.id,h:q.top,
          width:2*q.gap,sill:0,aisle:c.halls[line].width+.088})
        panels.push({x:q.x-side*q.radius*q.ny,y:q.y+side*q.radius*q.nx,
          u:q.nx*q.L,v:q.ny*q.L,z:0,Z:1.051,reflect:.323})
      }
    }
    cells.push({id:b.id,x:b.x+.088,X:b.X-.088,y:b.y+.088,Y:b.Y-.088,roof:b.height,
      floor:floor(b.floor),panels,extra,plaster:wet?.045:.079,ceiling:wet?.113:.154})
  }
  const hall={floor:floor(c.floor),roof:c.campus?.publicHeight||2.76,tail:.069,space:.372,bright:.667,panels:[]}
  for(const p of c.doors)if(p.open){
    const {nx,ny,width}=p
    const q=cells.find(c=>c.id===p.block)
    // The pair of open leaves rest against the inside of the block.
    // The steel plates just inside the openings reflect a little more
    // strongly than the classroom paint around them.
    for(const side of [-1,1]){
      const h=width*.5-.006,w=h-.069
      const x=p.x-.303*nx-side*h*ny,y=p.y-.303*ny+side*h*nx
      q.panels.push({x,y,u:-side*w*ny,v:side*w*nx,z:.023,Z:2.096,reflect:.873})
    }
    doors.push({x:p.x-.088*nx,y:p.y-.088*ny,nx:-nx,ny:-ny,a:p.block,
      h:2.102,width:width-.094,sill:0,aisle:c.halls[p.line].width+.088})
  }
  // Thick wired glass admits the view. A passing voice or clock loses
  // its upper edge at the pane, without treating it as an open door.
  const glass=[]
  for(const p of c.panels||[])if(p.open&&(p.window||p.transom)){
    const {nx,ny}=p
    const register=(lo,hi,z,Z)=>{
      const x=p.x-.09*nx-lo*ny,y=p.y-.09*ny+lo*nx
      const pane={x,y,z,Z,nx,ny,w:hi-lo,u:-ny*(hi-lo),v:nx*(hi-lo),reflect:.908}
      glass.push(pane)
      hall.panels.push(pane)
      cells.find(b=>b.id===p.block).panels.push(pane)
    }
    if(p.transom)register(-p.width*.5,p.width*.5,2.273,2.593)
    if(p.window)register(p.window.lo,p.window.hi,p.window.z,p.window.Z)
  }
  for(const site of c.displays||[]){
    const cupboard=site.kind==='cabinets'
    if(!cupboard&&site.kind!=='board')continue
    const h=cupboard?.148:.078,w=cupboard?site.w:min(2.177,site.w)
    const {nx,ny}=site
    hall.panels.push({x:site.x+nx*h+ny*w*.5,y:site.y+ny*h-nx*w*.5,
      z:cupboard?.08:1.234,Z:cupboard?1.904:2.127,u:-ny*w,v:nx*w,
      reflect:cupboard?.88:.51})
  }
  // The repeated clock is behind the observation pane inside a single
  // block. Its lower rail and solid side are already survey slabs.
  const inside=glass.length
  for(const b of c.blocks)if(b.booth){
    const {x,y,nx,ny,w}=b.booth
    const width=w-.172
    const pane={x:x-.09*nx+.5*width*ny,y:y-.09*ny-.5*width*nx,z:1.089,Z:2.067,
      w:width,u:-ny*width,v:nx*width,nx,ny,reflect:.908}
    glass.push(pane)
    cells.find(q=>q.id===b.id).panels.push(pane)
  }
  function panes(x,y,z,dx,dy,dz,same){
    let loss=0
    for(let i=same?inside:0;i<glass.length;i++){
      const a=glass[i]
      if(max(z,z+dz)<a.z||min(z,z+dz)>a.Z)continue
      const den=dx*a.nx+dy*a.ny
      if(abs(den)<1e-6)continue
      const h=((a.x-x)*a.nx+(a.y-y)*a.ny)/den
      if(h<=0||h>=1||z+dz*h<a.z||z+dz*h>a.Z)continue
      const u=(y+dy*h-a.y)*a.nx-(x+dx*h-a.x)*a.ny
      if(u>=0&&u<=a.w)loss+=.786
    }
    return loss
  }
  return {hall,cells,doors,panes,interior:glass.length>inside}
}
function fixtures(r,air,lights){
  const c=r.custom
  for(const b of c.blocks){
    if(!b.register)continue
    const {x,y,z}=b.register
    const wear=((b.seed>>>6)&255)/255
    air(x,y,z,.514+.539*wear,278+162*wear,.196)
  }
  // Light-plan data are available once the mesh has been staged.
  // An immediate seek can reach the high classroom shortly before it.
  if(!r.emitters)for(const [x,y,z,energy] of c.practicals)
    lights.push({x,y,z,id:r.id,bank:-1,energy:Math.sqrt(energy)})
}

const tau=2*PI
function ramp(x,l,h){
  const u=unit((x-l)/(h-l))
  return u*u*(3-2*u)
}
function pen(b,c){
  const lines=[]
  // Ask the chalk writer for the same generated points and lengths it
  // put on the slate. An answer can have two or three digits, an
  // underline, or a completely different set of marks in drawing class.
  chalk({},b,c,...slateSize(b),(points,len,start,duration,width)=>{
    lines.push({points,len,start,duration,width,distance:len.at(-1)})
  })
  return lines.sort((a,b)=>a.start-b.start)
}
function tip(b,lines,t){
  const l=lines.find(q=>q.start+q.duration>=t)??lines.at(-1)
  const d=unit((t-l.start)/l.duration)*l.distance
  let i=1
  while(i<l.len.length-1&&l.len[i]<d)i++
  const j=i*2,a=l.points
  const p=(d-l.len[i-1])/max(.00001,l.len[i]-l.len[i-1])
  const u=a[j-2]+p*(a[j]-a[j-2]),z=a[j-1]+p*(a[j+1]-a[j-1])
  const {x,y,nx,ny}=b.board
  return {x:x-ny*u+nx*.0038,y:y+nx*u+ny*.0038,z}
}
const travel=t=>.071*(ramp(t,1.08,1.73)-.47*ramp(t,1.787,2.14))
function motion(p,c,age){
  const b=c.blocks[p.block],t=age-p.mark
  if(p.kind==='slateTip')return tip(b,p.lines,age)
  if(p.kind==='brassRunner'){
    const {x,y,nx,ny}=b.origin
    const u=(b.seed%2===0?1:-1)*(.013+travel(t))
    return {x:x+.341*nx-u*ny,y:y+.341*ny+u*nx,z:b.height-.429}
  }
  if(p.kind==='countSlide'){
    const a=b.abacus,k=beadTravel(t)/a.travel
    // Parabolic sag below the chord between the bead's endpoints.
    const z=a.z0==null?a.z:a.z0+(a.z-a.z0)*k-.014*(a.travel/.471)**2*k*(1-k)
    return {x:a.x0+(a.x-a.x0)*k,y:a.y0+(a.y-a.y0)*k,z}
  }
  if(p.kind==='upright'){
    const {x,y,nx,ny}=b.piano
    const push=ramp(t,1.27,1.31)-ramp(t,3.128,3.221)
    const hammer=ramp(t,1.284,1.31)*(1-ramp(t,3.132,3.216))
    return {x:x-.328*nx*hammer,y:y-.328*ny*hammer,z:.801-.011*push+.164*hammer}
  }
}

function cues(r){
  const c=r.custom,queue=[]
  for(const s of c.stops){
    const block=s.block,b=c.blocks[block],mark=s.stage*192
    function add(kind,at,span,level,point,details={}){
      const p={kind,mark,at:mark+at,span,level,block,id:r.id,variant:b.seed,
        x:point?.x??s.atX,y:point?.y??s.atY,z:point?.z??s.z,
        partition:r.kind,mechanical:true,...details}
      Object.assign(p,motion(p,c,p.at))
      queue.push(p)
    }
    if(s.type==='classChalk'||s.type==='classCopy'){
      const lines=pen(b,c)
      if(!lines.length)continue
      const start=lines[0].start,end=lines.at(-1)
      add('slateTip',start-mark,end.start+end.duration+.135-start,.94,b.board,{lines,
        variant:c.exercise.a*17773+c.exercise.b*61169+(r.profile?.seed??r.seed)})
    }else if(s.type==='classKey'){
      add('upright',1.27,2.397,.934,b.piano,{wear:r.profile?.wear??.43})
    }else if(s.type==='classWater'){
      for(const [i,t] of [1.28,2.94].entries()){
        const variant=b.seed^Math.imul(i+1,4308991)
        add('bead',t,.391,i?.629:.813,{...b.sink,z:.74},{variant,steel:b.use==='cook'})
      }
    }else if(s.type==='classAbacus'){
      const a=b.abacus
      add('countSlide',1.19,1.321,.964,a,{count:a.index%10,wear:r.profile?.wear??.43})
    }else if(s.type==='classTurn'){
      add('chairRim',1.17,.927,.941,{x:s.atX,y:s.atY,z:.724})
    }else if(s.type==='classStage'){
      add('brassRunner',1.08,1.474,.919,b.origin)
    }else if(s.type==='classClock'){
      for(let i=1;i<=3;i++){
        add('reversedTick',i+.089,0,.893,b.clock,{odd:i%2})
        if(b.booth){
          const {x,y,nx,ny,w,depth,seed}=b.booth
          const u=-w*.5+.391,v=.105-depth
          const place={x:x+v*nx-u*ny,y:y+v*ny+u*nx,z:1.734}
          add('reversedTick',i+.089,0,.691,place,{odd:i%2,variant:seed,booth:true})
        }
      }
    }else if(s.type==='classNumber'&&b.clock){
      // The repeated plate is still. The one tick comes through
      // its actual doorway from the clock inside the numbered room.
      add('reversedTick',.817,0,.641,b.clock,{odd:1})
    }
  }
  return queue
}

function foley(p,t,dest,{rush,ring}){
  const k=.837+.269*((p.variant>>>7)&127)/127
  const a=(p.variant>>>8)%3747/1000,b=(a+1.044)%4
  const tooth=p.odd?.914:1
  rush(t,3173*k,1061,1.68,.183,.002,.091,0,dest,a)
  ring(t+.002,1034*k*tooth,996*k*tooth,.023,.169,0,dest,.002)
  ring(t+.004,413*k,368*k,.018,.193,0,dest,.003)
  rush(t+.022,1748*k,817,1.59,.094,.001,.067,0,dest,b)
  return t+.238
}

function writing(p,n,rate,impulse,wave,rng){
  const modes=[[219,6,.232],[349,7,.318],[632,8,.27],[971,6,.257],
    [1396,9,.331],[2136,7,.244],[3288,13,.157]]
  const lines=p.lines.map(l=>{
    const start=Math.round((l.start-p.at)*rate)
    const count=Math.ceil(l.duration*rate)
    const hz=1210+1250*rng()
    const accent=rng()**4.63,rough=.471+.681*rng()
    const v=l.distance/l.duration
    const speed=.4+.876*unit(v*.531)
    const width=.631+.413*unit(l.width/.017)
    const dots=[]
    for(let i=1;i<l.len.length;i++){
      const a=i*2,t=l.points
      const x=t[a]-t[a-2],z=t[a+1]-t[a-1],s=hypot(x,z)||.01
      const drag=.448+.467*rng()+.19*(x-z)/s
      let catchAt=0
      if(a+3<t.length){
        const X=t[a+2]-t[a],Z=t[a+3]-t[a+1]
        catchAt=.531*unit(1-(x*X+z*Z)/(s*hypot(X,Z)||1))
      }
      const at=Math.round(count*l.len[i]/l.distance)
      dots.push({at,drag,catchAt})
    }
    const roll=.227+.46*rng()
    return {start,stop:start+count,count,hz,accent,roll,dots,
      volume:speed*width*rough,step:v/rate,
      rise:.018+.023*rng(),settle:.024+.052*rng()}
  })
  let index=0,corner=0,pressure=0,grain=0,last=0,air=0,grit=0,phase=0
  let slide=0,spacing=.001,soft=0,width=0,tap=0,softTap=0
  const emit=(first,end)=>{
    for(let i=first;i<end;i++){
      while(index<lines.length&&i>=lines[index].stop){index++;corner=0}
      const l=lines[index]
      const x=rng()-.5
      air+=.473*(x-air)
      grain+=.053*(x-grain)
      soft+=.013*(x-soft)
      let f=0,brush=0
      if(l&&i>=l.start){
        const age=i-l.start,u=age/l.count
        const rise=unit(age/(l.rise*rate))
        const fade=unit((l.stop-i)/(l.settle*rate))
        const shape=unit(1-abs(u-l.roll)/.473)
        const attack=rise*fade*(.318+.682*shape)
        if(!age){tap=.496+.671*rng();pressure=l.dots[0].drag;slide=0}
        if(corner<l.dots.length-1&&age>=l.dots[corner].at){
          tap+=l.dots[corner].catchAt
          pressure=l.dots[++corner].drag
        }
        // Grit under the tip catches at irregular travel distances.
        // Corners change the pressure and a rare polished patch sings.
        slide+=l.step
        if(slide>=spacing){
          slide-=spacing
          spacing=.00049+.0021*rng()**2
          grit+=.093+.831*rng()**2
        }
        width+=.014*(pressure-width)
        const load=attack*l.volume*(.178+1.11*width)
        const wobble=max(.19,1+7.13*soft)
        const squeak=unit(1-abs(u-l.roll)/.191)**2*l.accent
        phase+=tau/rate*l.hz*(1+.064*width+.231*soft)
        f=load*wobble*(.027*x+.059*grain+.082*air+.216*grit)
        brush=load*(.083*(x-last)+.37*air+.331*grain+.259*width*x+.611*squeak*sin(phase))
      }
      softTap+=.186*(tap-softTap)
      impulse[i]=f+tap*(.123+.328*x+.234*air)
      wave[i]=brush+softTap*(.571*grain+.411*air)
      grit*=.783
      tap*=.9941
      last=x
    }
  }
  return {modes,emit,target:.0103}
}

// Three slightly detuned strings share one felt hammer. Stiffness moves
// the upper partials progressively sharp and the damper returns with
// the ivory. Run each damped mode as a short second-order recurrence.
function piano(p,n,rate,impulse,wave,rng){
  const modes=[[92,4,.295],[161,8,.348],[294,7,.246],[615,4,.207],[1182,8,.134]]
  const strings=[]
  const start=Math.round(.04*rate),release=Math.round((3.128-1.27)*rate)
  const rise=Math.ceil(.0041*rate)
  const pitch=246.942*(1+(.5-rng())*(.0011+.0073*p.wear))
  const stiff=.000137+.000254*rng(),spread=.074+.211*p.wear
  const point=1/(8.11+.912*rng())
  for(const group of [-1,0,1]){
    const f=pitch+group*spread*(.77+.262*rng())
    for(let k=1;k<=11;k++){
      const hz=f*k*Math.sqrt((1+stiff*k*k)/(1+stiff))
      const weight=sin(PI*k*point)*(.741+.514*rng())*(group?.684:1)
      const life=(group?1.461:.634)*(.863+.294*rng())/(1+.048*k*k)
      const w=tau*hz/rate,a=exp(-1/(life*rate))
      strings.push({x:0,y:a*sin(w)*weight*(k===1?1.107:k===2?1.21:k===3?1.081:1)/k**1.178,
        a:2*a*cos(w),b:a*a})
    }
  }
  let body=0,soft=0,skin=0,thump=0,damp=1
  const close=exp(-1/(.0481*rate))
  const emit=(first,end)=>{
    for(const mode of strings){
      let {x,y,a,b}=mode
      for(let j=max(first,start);j<end;j++){
        wave[j]+=y
        const z=a*y-b*x
        x=y;y=z
      }
      mode.x=x;mode.y=y
    }
    for(let i=first;i<end;i++){
      const x=rng()-.5
      soft+=.267*(x-soft)
      body+=.037*(x-body)
      if(i===2)skin=.073
      if(i===start){thump=1.673;skin=.816}
      if(i===start+Math.floor(rate*.025))skin=.093
      if(i===release){thump=.263;skin=.139}
      if(i===release+Math.floor(.087*rate)){skin=.166;thump=.207}
      if(i>=release)damp*=close
      const felt=unit((i-start)/rise)*damp
      impulse[i]=thump*(.31*soft+1.36*body)+skin*.137*x
      wave[i]=wave[i]*felt+skin*(.586*soft+.212*x)+thump*.847*body
      skin*=.993
      thump*=.9973
    }
  }
  return {emit,modes,target:.0193}
}
function water(p,n,rate,impulse,wave,rng){
  const modes=p.steel?
    [[274,15,.271],[648,17,.348],[1021,19,.342],[1552,21,.29],[2947,28,.26],[3621,17,.182]]:
    [[573,13,.259],[949,14,.32],[1736,23,.416],[2361,41,.291],[3790,29,.194]]
  const period=.0114/Math.sqrt(2*9.81*.216)
  const width=Math.ceil(period*rate)
  // An entrained air bead shrinks in the shallow water above the trap.
  // Minnaert frequency is about 3.26 / radius in metres at one atmosphere.
  const drops=[]
  for(let i=0;i<4;i++){
    const radius=(.00121+.00112*rng())*(i?.673+.394*rng():1)
    const omega=tau*3.26/(radius*rate)
    const at=Math.round((i===0?period:.009+.074*rng()**2)*rate)
    const gain=i?.053+.294*rng():.792
    drops.push({at,omega,gain,phase:0,loss:exp(-1/(rate*(.0028+2.23*radius)))})
  }
  let bed=0,edge=0,spray=0,skin=0
  const emit=(first,end)=>{
    for(let i=first;i<end;i++){
      const x=rng()-.5
      bed+=.153*(x-bed)
      const strike=i<width?sin(PI*i/width):0
      if(!i){skin=1;spray=.31}
      if(i===width+8)spray=.67
      if(i===width*3+9)spray=.239
      if(i===width*6-7)spray=.14
      if(i===width*9+17)spray=.071
      edge+=.027*(strike-edge)
      impulse[i]=strike*(.126+.436*x)+edge*(.317*x+.251*bed)+skin*.214*bed
      wave[i]=.413*edge*x+.187*bed*strike+spray*(.416*x+.231*bed)+skin*.239*bed
      spray*=.991
      skin*=.9973
    }
    for(const d of drops){
      let {at,gain,phase,omega,loss}=d
      const stop=min(end,at+Math.ceil(.117*rate))
      for(let i=max(at,first);i<stop;i++){
        const attack=unit((i-at)/(.0017*rate))
        phase+=omega*(1+.31*unit((i-at)/(.0118*rate)))
        wave[i]+=sin(phase)*attack*gain
        gain*=loss
      }
      d.gain=gain;d.phase=phase
    }
  }
  return {emit,modes,target:.0097}
}
function timber(p,n,rate,impulse,wave,rng){
  const chair=p.kind==='chairRim'
  const modes=chair?
    [[122,6,.551],[211,9,.518],[363,7,.375],[639,10,.26],[1127,14,.211],[2169,22,.174]]:
    [[316,5,.26],[549,8,.31],[1095,14,.421],[1427,17,.361],[2763,29,.194],[3861,21,.163]]
  const taps=chair?
    [[.051,.914],[.059,.548],[.078,.167],[.112,.313],[.217,.081],[.389,.629],[.412,.211]]:
    [[.003,.153],[.117,.23],[.598,.227],[.651,.348],[.734,.157],[1.042,.292],[1.094,.137]]
  let last=0,pressure=0,edge=0,low=0,high=0,grain=0,prev=0,motion=0,next=0
  const emit=(first,end)=>{
    for(let i=first;i<end;i++){
      const t=i/rate,x=rng()-.5
      low+=.077*(x-low)
      high+=.612*(x-high)
      grain+=.013*(x-grain)
      let strike=0
      if(next<taps.length&&t>=taps[next][0])strike=taps[next++][1]
      pressure+=.217*strike
      edge+=.371*strike
      let out=edge*(.119*x+.263*high+.317*low)
      let force=.143*strike+pressure*(.261+.562*x+.36*low)
      if(chair){
        // A narrow rim on the desktop, then a smaller rocking contact.
        const slide=1-ramp(t,.019,.053)
        out+=slide*(.049*low+.014*x)
        force+=.033*slide*high+.147*edge*grain
      }else{
        const u=travel(t+1.08),speed=unit(rate*abs(u-prev)*6.73)
        const tooth=Math.floor(u/.0051)
        if(tooth!==Math.floor(prev/.0051))motion=(.137+.91*rng())*speed
        force+=motion*(.049+.133*x)+.011*speed*high
        out+=speed*(.633*low+.117*high+.022*(x-last)+.817*grain)*max(.31,1+9.35*grain)
        motion*=.994
        prev=u
      }
      impulse[i]=force
      wave[i]=out
      edge*=chair?.9969:.9943
      pressure*=chair?.9969:.9944
      last=x
    }
  }
  return {emit,modes,target:chair?.0137:.0103}
}
// A beech ball initially sticks on a steel guide. On reaching the
// waiting row it springs 11.5 mm clear, then taps the row again.
function beadTravel(t){
  const u=unit((t-1.19)/.83),e=unit((t-2.02)/.17)
  return .472*u*u-.046*e*(1-e)
}
function counterRow(p,n,rate,impulse,wave,rng){
  const modes=[[176,5,.31],[376,5,.47],[642,8,.49],[1139,9,.39],
    [1742,12,.46],[2634,19,.376],[3613,19,.31],[5268,11,.17]]
  const contacts=[]
  for(const [t,level] of [[.83,1],[1,.371]]){
    // Beads touching at rest transmit a shorter series of quieter
    // shocks down the guide. The last one meets a wooden upright.
    let at=t
    for(let i=0;i<=p.count;i++){
      contacts.push({at:Math.round(at*rate),weight:level*.66**i,
        wood:i===p.count})
      at+=.00029+.00149*rng()
    }
  }
  let edge=0,pressure=0,body=0,index=0,drag=0,low=0,high=0,last=0,old=0
  let next=.0035+.007*rng(),tick=0
  const emit=(first,end)=>{
    for(let i=first;i<end;i++){
      const x=rng()-.5,d=beadTravel(1.19+i/rate),speed=unit(rate*abs(d-old)/1.17)
      if(d>next){
        next+=.00051+.0071*rng()**2
        drag+=(.139+.493*rng())*speed
      }
      while(index<contacts.length&&i===contacts[index].at){
        const {weight,wood}=contacts[index++]
        pressure+=weight*(wood?.813:.619)
        edge+=weight*(wood?.471:.917)
        body+=weight*(wood?.313:.113)
        tick+=weight
      }
      low+=.084*(x-low)
      high+=.616*(x-high)
      const scrape=speed*(.587+.459*p.wear)
      impulse[i]=(.27+.67*x)*pressure+.22*tick+body*low+.043*drag+
        scrape*(.031*high+.021*x)
      wave[i]=scrape*(.064*(x-last)+.37*low+.061*high)+drag*(.061*x+.103*high)+
        edge*(.413*high+.194*x)+body*.47*low
      drag*=.872
      pressure*=.989
      edge*=.9949
      body*=.9962
      tick*=.04
      old=d;last=x
    }
  }
  return {emit,modes,target:.0098}
}

function drive(p,n,rate,impulse,wave,rng){
  if(p.kind==='countSlide')return counterRow(p,n,rate,impulse,wave,rng)
  const run=p.kind==='slateTip'?writing:p.kind==='upright'?piano:p.kind==='bead'?water:timber
  return run(p,n,rate,impulse,wave,rng)
}

export const classAudio={cues,drive,motion,foley,layout,fixtures,buzz:.864,colour:.781}
