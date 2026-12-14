// The Depository. The service passages, the long axes of the floor
// and the transfer aisles belong to the same 6 metre setting-out grid.
import {lotBasis} from './lot-basis.js'
import {lotStream} from './lot-stream.js'
import {settleBay,lotBurial} from './lot-arrange.js'
import {shedKit,lotProfile} from './lot-structure.js'
import {bayLight,bayTint} from './overflow.js'
import {random} from './plan.js'
import {printUV} from './printing.js'
const {spin,rotate,combine,plus}=lotBasis
const {abs,min,max,round,floor,imul,PI}=Math
const up=[0,0,1],down=[0,0,-1]
const paint=[[.087,.161,.129],[.21,.154,.086],[.115,.165,.19],[.24,.099,.063]]

function swatch(c,u,y,z){
  const U=6*round(u/6),Y=max(12,min(42,6*round(y/6)))
  const type=bayLight(c,U,Y)
  let a=.39+.193*(1-abs(u-U)/3)+.118*(1-abs(y-Y)/3)+.072*z
  const sun=c.skylights?c.daylight*(.143+.122*Math.cos(u*PI/6)):0
  if(!type)a*=.59
  return bayTint(type).map((v,i)=>a*(.389+.611*v)+sun*(.8+.164*i))
}

// Keep the poses for the two sightings identical, down to small
// printed matter and fabric dye. Only the paper on the cabinet changes.
export function lotField(room,visit){
  const {profile:p,custom:c}=room
  const {cx,sign,turn,half,batchSeed:key}=c
  const r=random(key+19),hero=lotBurial(settleBay(key,p,{hero:true}))
  const n=19+round(17*p.complexity)
  const stock=Array.from({length:p.density>0?n:0},(_,i)=>{
    const height=3.478+2.78*r()
    const stack=lotBurial(settleBay(key^imul(2203+i,1779033703),p,{height}))
    return {stack,skin:lotProfile(stack,i)}
  })
  const end=max(turn,...c.crossings)
  let near=0,distant=0,poses=0,repeated=0,total=0
  for(let u=-half+3;u<half;u+=6)for(let y=9;y<48;y+=6){
    const first=u===9&&y===15,back=u===15&&y===33
    const special=first||back
    const dist=max(0,-u,u-end)
    const h=(imul(15489+u,0x68bc21eb)^imul(32+y,0x2cab4675))^key
    const rng=random(special?key^381357:h)
    const aisle=y===9||y===15||y===33||y===39
    const leave=aisle?.119:.19
    // Occasional stretches of floor have been cleared. The line of a
    // former load can be followed for several consecutive bays.
    const local=random(key^imul(floor((u+y)/24),4458017)^imul(y,578791))()
    if(!special&&(!stock.length||rng()<leave*(1.06-p.density)+.012||
      local<.024+.18*(1-p.density)&&!aisle))continue
    const {stack,skin}=special?{stack:hero}:stock[floor(rng()*n)]
    if(!stack.length)continue
    const a=first?0:back?PI:((rng()<.5?0:1)*PI+.035*(rng()-.5))
    const R=spin([0,0,a])
    const pos=[cx+sign*u,y,0]
    const base=swatch(c,u,y,1)
    total+=stack.length
    if(dist>112&&skin){
      visit(skin,pos,R,'#ffffff',base,rng(),1,null,dist)
      distant++;poses++
      continue
    }
    if(dist>112)continue
    near++
    if(special)repeated++
    for(const b of stack){
      const {item,axes,origin,shade}=b
      const tint=item.colors[floor(rng()*item.colors.length)]
      const id=.01+.98*rng()
      if(dist>63&&max(...item.size)<.54)continue
      const at=plus(pos,rotate(R,origin))
      const light=swatch(c,sign*(at[0]-cx),at[1],b.com[2])
      if(special&&p.density>0){
        const d2=(b.com[0]-.463)**2+(b.com[1]+.363)**2+(b.com[2]-1.59)**2
        const shine=.489/(1+3.1*d2)
        light[0]+=shine;light[1]+=.664*shine;light[2]+=.284*shine
      }
      visit(item,at,combine(R,axes),tint,light,b.slip?-id:b.glow?id+1:id,shade,b,dist,R,pos)
      poses++
    }
  }
  return {near,distant,repeated,poses,total,n:stock.length}
}

export function buildOverflow(room,api){
  const {face,box,tube,vert,quad,letter}=api
  const {custom:c,profile,depth}=room
  const {cx,sign,south,north,half,grid,turn,h,pa}=c
  const X=u=>cx+sign*u
  const k=2**(2.6*(profile.lighting-.5))
  const energize=(a,val=1)=>a.map(v=>v*val*k)
  const light=(v)=>energize([v*.962,v,v*.933])
  const frame=light(.211),iron=light(.068),zinc=light(.431)
  const span=paint[c.columnPaint]
  function shade(x,y,z,w,d){
    face([x-w*.5,y-d*.5,z],[w,0,0],[0,d,0],up,15,4096,[0,0,0])
  }
  function shadow(local,basis,b,blur,opacity,dx,dy,edge=.116){
    const [x,y]=plus(local,rotate(basis,b.o))
    const ax=b.axes.findIndex(a=>abs(a[2])<.001)
    if(ax<0)return
    const ay=b.axes.findIndex((a,k)=>k!==ax&&abs(a[2])<.001)
    let c=1,s=0,w=b.X-b.x,d=b.Y-b.y
    if(ay>=0){
      const direction=rotate(basis,b.axes[ax])
      c=direction[0];s=direction[1]
      w=b.h[ax]*2;d=b.h[ay]*2
    }
    const u=w+2*blur,v=d+2*blur
    face([x-.5*c*u+.5*s*v+dx,y-.5*s*u-.5*c*v+dy,.0016],[c*u,s*u,0],[-s*v,c*v,0],
      up,15,4096,[max(edge,blur/u),max(edge,blur/v),-opacity])
  }
  function sheet(key,x,y,z,w,height,dir,energy,m=600){
    const n=[0,dir,0]
    const at=(u,v)=>vert([x-dir*(u-.5)*w,y,z+(.5-v)*height],n,m,...printUV(key,u,v),energy)
    quad(at(0,0),at(1,0),at(0,1),at(1,1))
  }
  function panel(key,x,y,z,w,d,dir){
    const y0=y-dir*.043,y1=y-dir*.007
    box(x-w/2-.022,min(y0,y1),z-d/2-.022,x+w/2+.022,max(y0,y1),z+d/2+.022,623,4096,frame)
    sheet(key,x,y,z,w,d,dir,light(.941),601)
    for(const p of [-1,1])for(const q of [-1,1]){
      const t=x+p*(w/2-.028),Z=z+q*(d/2-.026)
      box(t-.007,y-.005,Z-.007,t+.007,y+.005,Z+.007,623,1,zinc)
    }
  }
  // The concrete slab, return at the dock and fire stopping above both
  // low connections. Short strips retain precision at the saw cuts.
  for(let x=cx-half;x<cx+half;x+=24){
    const w=min(24,cx+half-x)
    face([x,south,0],[w,0,0],[0,north-south,0],up,620,12,light(.862))
    face([x,south,h],[w,0,0],[0,north-south,0],down,622,12,light(.419))
  }
  for(const a of room.walls){
    const {x,y,z,X,Y,Z}=a
    const inner=Y<6.001&&Y-y>2||y>47.999&&Y-y>2
    box(x,y,z,X,Y,Z,621,inner?1:27,inner?light(.943):light(.614))
  }
  for(const dir of [-1,1]){
    const out=dir===1
    const y=out?south:north,t=out?0:north
    face([cx-1.287,t,0],[2.574,0,0],[0,6,0],up,625,.231)
    face([cx-1.295,t,2.76],[2.59,0,0],[0,6,0],down,2,.246)
    const map=(v)=>y+dir*v
    const beam=(x,a,z,X,b,Z,color)=>box(x,min(map(a),map(b)),z,X,max(map(a),map(b)),Z,623,4096,color)
    const enamel=energize(span,.827)
    for(const s of [-1,1]){
      const x=cx+1.273*s
      beam(x-.041,-.279,0,x+.041,.047,2.647,enamel)
      beam(x-.044,-.087,0,x+.044,.026,.357,iron)
      const x0=s===1?x:cx-half,x1=s===1?cx+half:x
      beam(x0,-.013,0,x1,.033,.162,iron)
      beam(x0,-.016,1.321,x1,.026,1.369,enamel)
      const q=cx+1.279*s
      beam(q-.022,-5.996,0,q+.022,-.288,.134,iron)
      beam(q-.032,-5.996,1.325,q+.032,-.288,1.359,enamel)
      beam(q-.046,-5.996,.858,q+.046,-.328,.977,energize(span,1.412))
      for(const depth of [.469,1.838,3.126,4.59,5.87]){
        beam(q-.049,-depth-.011,.852,q+.049,-depth+.011,.984,frame)
      }
      beam(q-.071,-1.62,1.113,q+.071,-1.469,1.249,zinc)
      beam(q-.094,-1.584,1.149,q+.094,-1.51,1.217,iron)
    }
    beam(cx-1.327,-.276,2.576,cx+1.327,.049,2.654,enamel)
    beam(cx-1.218,-.301,.0001,cx+1.218,-.212,.005,zinc)
    // Extruded rails behind the advertising panel leave a shadow line.
    for(const v of [3.062,3.612])beam(cx-2.125,-.023,v,cx+2.125,.063,v+.049,frame)
    panel(out?'borough':'collection',cx,map(.104),3.327,4.027,out?.962:.886,dir)
    beam(cx-1.336,-.209,2.682,cx+1.336,.125,2.744,frame)
    beam(cx-1.191,-.198,2.643,cx+1.191,.094,2.683,zinc)
    for(const s of [-1,1]){
      const x=cx+s*2.647
      beam(x-.072,-.021,0,x+.072,.061,4.638,frame)
      for(const z of [.382,1.801,3.827])beam(x-.087,.05,z,x+.087,.064,z+.037,iron)
      tube([x,map(.081),.042],[x,map(.081),4.744],.043,623,zinc,8)
      const w=cx+s*1.67
      beam(w-.095,.103,.015,w+.095,.292,.061,iron)
      tube([w,map(.197),.018],[w,map(.197),.956],.067,623,energize([.643,.367,.043]),10)
      for(const z of [.583,.775])tube([w,map(.197),z],[w,map(.197),z+.083],.068,623,iron,10)
      beam(w-.061,.141,.948,w+.061,.253,.973,frame)
      shade(w,map(.197),.001,.51,.51)
    }
    panel('lotDanger',cx+dir*.1+2.028,map(.047),1.713,.51,.34,dir)
  }
  const stream=lotStream()
  const {upright,truss,highBay}=shedKit(c)
  const steel=upright.colors[c.columnPaint]
  const short={...truss,id:'truss-end',size:[.223,6,1.079]}
  const Yend=[[1,0,0],[0,.5,0],[0,0,1]]
  for(let u=-half+6;u<half;u+=6){
    const x=X(u),edge=max(-u,u-turn-24)
    for(let y=12;y<=42;y+=6){
      const type=bayLight(c,u,y)
      stream.place(highBay,[x,y,grid[2]],undefined,type?bayTint(type):'#3a3b36',
        type?[.91,.934,.871]:[.229,.252,.214],type?.53:.01,1)
    }
    if(u%12)continue
    for(const y of [12,24,36,45]){
      const a=y===45
      stream.place(a?short:truss,[x,y,h-1.079],a?Yend:undefined,steel,[.606,.624,.556])
    }
    if(!u||c.crossings.includes(u))continue
    for(let y=9;y<48;y+=12){
      stream.place(upright,[x,y,0],undefined,steel,[.791,.807,.742])
      if(edge>50)continue
      shade(x,y,.001,.922,1.221)
      if(y===21||y===45)continue
      // Location identifiers attached to the flange for pickers.
      const dir=y===9?1:-1
      const n=[0,dir,0],Y=y+dir*.209
      box(x-.204,Y-.017,1.622,x+.204,Y+.017,1.919,623,1,frame)
      const white=Y+dir*.019
      face([x-.191,white,1.634],[.382,0,0],[0,0,.273],n,623,1,light(.712))
      letter(String(c.number+round(abs(u)/12)).padStart(2,'0'),[x,white+dir*.002,1.771],n,.183,
        [.012,.021,.013],.346,{emissive:true,tracking:.037})
    }
  }
  // Beam-to-beam services. Above the central aisles a few pipes drop
  // into an elbow with a separate inspection housing at column height.
  for(const y of [7.64,19.61,31.61,43.61]){
    for(const [d,z,r,tone] of [[.18,.988,.057,frame],[0,1.033,.036,energize([.213,.043,.028])],[-.256,.907,.027,zinc]]){
      tube([X(-174),y+d,h-z],[X(222),y+d,h-z],r,623,tone,7)
    }
    for(let u=-60;u<turn+78;u+=6){
      const x=X(u)
      for(const dy of [-.357,.37])tube([x,y+dy,h],[x,y+dy,h-1.111],.012,623,frame,5)
      box(x-.024,y-.383,h-1.132,x+.024,y+.383,h-1.092,623,2,zinc)
    }
  }
  // A pair of constant-voltage PA horns at the position of the call.
  tube([pa.x,pa.y+.514,h],[pa.x,pa.y+.514,pa.z-.24],.036,623,frame,8)
  for(const s of [-1,1]){
    const x=pa.x,y=pa.y+.514,z=pa.z-.146
    const ring=(x,w,j)=>[x,y+w*Math.cos(PI*j/6),z+w*.804*Math.sin(PI*j/6)]
    for(const [x0,x1,r,R,energy] of [[0,.171,.089,.092,frame],[.171,.424,.086,.238,zinc],[.424,.443,.241,.247,frame],[.437,.211,.226,.069,iron]]){
      for(let j=0;j<12;j++){
        const n=[s*.18,Math.cos(PI*(j+.5)/6),Math.sin(PI*(j+.5)/6)]
        const pt=(a,b,t)=>vert(ring(x+s*a,b,t),n,623,0,0,energy)
        quad(pt(x0,r,j),pt(x1,R,j),pt(x0,r,j+1),pt(x1,R,j+1))
      }
    }
  }
  c.stocktake=lotField(room,(item,o,axes,tint,light,id,shadeFactor,b,dist,R,pos)=>{
    stream.place(item,o,axes,tint,light,id,shadeFactor,b?.contacts)
    if(!b||dist>33||b.z>1.174)return
    const [x,y]=plus(pos,rotate(R,b.o))
    const vx=x-cx,dx=vx-round(vx/6)*6,dy=y-round(y/6)*6
    const soft=['lamp','tableLamp','chair','sofa','armchair','cushion'].includes(item.kind)
    if(max(...item.size)>.352){
      const h=min(1.47,b.Z)*.647
      shadow(pos,R,b,.239+.347*h,.265/(1+2*b.z),h*dx/grid[2],h*dy/grid[2],soft?.465:.243)
    }
    for(const a of b.cells)if(a.z<.166){
      shadow(pos,R,a,.044+.24*a.z,.556/(1+7*a.z),0,0,soft?.466:.164)
    }
  })
  room.lots=stream.finish()
  // A board of cream card projects from the handle. A stamped copy
  // replaces it in the return aisle.
  for(const s of [-1,1]){
    const x=X(s===1?9:15),y=s===1?15:33
    const a=y-s*1.406,z=1.124
    const b=a+s*.005
    box(x-.185,min(a,b),z-.123,x+.185,max(a,b),z+.123,623,1,light(.478))
    sheet((s===1?'lot':'sold')+c.lot,x,a-s*.0006,z,.368,.245,-s,light(.903))
    for(const d of [-1,1]){
      const w=x+d*.043
      const p=y-s*1.38
      tube([w,p,1.137],[w,a,1.246],.004,623,frame,6)
      box(w-.014,a-.006,1.238,w+.014,a+.006,1.255,623,1,iron)
      tube([w-.009,a-s*.007,1.251],[w+.009,a-s*.007,1.251],.003,623,zinc,6)
    }
  }
}
