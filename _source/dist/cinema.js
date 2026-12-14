// The circle. Two rooms are set out from the same cutting list.
// The projection room reached from the stage wing looks out on a
// second copy of the auditorium, at right angles to the first.
const {sin,cos,abs,round,exp,PI,max,min}=Math
const clip=t=>max(0,min(1,t))
const smooth=t=>(t=clip(t),t*t*(3-2*t))
const mix=(a,b,t)=>a+(b-a)*t
const ease=(t,a,b)=>smooth((t-a)/(b-a))
const pair=[-1,1]
const names=['CRESCENT','PARKSIDE','PARADE','ARCADIA']
export const cinemaTimes={
  boxOffice:[4.32,1.56,0],
  tipUp:[6.72,1.98,36],
  leader:[7.48,2.38,72],
  changeover:[8.36,1.19,120]
}
export const seatRest=1.214
export function tipAngle(age,rise){
  // Let the spring accelerate the pan, then arrest it on the rubber
  // stop. Each successive impact removes a little over half its energy.
  if(age<0)return 0
  if(age<rise)return seatRest*(1-cos(.5*PI*age/rise))
  const t=age-rise
  return seatRest-.104*exp(-8.14*t)*abs(sin(22.18*t))
}
export function housePoint(c,u,v,z=0,copy=false){
  return copy?[c.rearX+c.sign*(v-c.rear),c.rearY-c.sign*u,z]:[c.x+u,v,z]
}
export function stalls(c,v){
  return v<=c.start?0:-c.drop*clip((v-c.start)/(c.end-c.start))
}
function steps(y,flight){
  const u=max(0,min((y-flight.y)/flight.run+Math.sign(flight.rise)*.5,flight.n)),b=u-Math.floor(u)
  return flight.z+flight.rise*(u+.31*b*(1-b)*(2*b-1))
}
export function cinemaHeight(room,x,y){
  const c=room.custom
  if(y<c.up.y-.37)return stalls(c,y)
  return steps(y,y<c.down.y-.37?c.up:c.down)
}
export function cinemaCeiling(room,x,y){
  const c=room.custom
  if(y<c.rear)return y<5.24?3.29:2.61
  if(c.circle&&y<c.rear+3.01)return 3.676
  if(y<c.front)return c.H
  return cinemaHeight(room,x,y)+(y<32.77?2.77:3.16)
}
// The back of each seat lies on a circle. Pitch is measured at the
// centre of the pedestal and includes one arm shared by the next seat.
export function seatSite(c,row,side,i,copy=false){
  const a=side*(c.aisle+(i+.5)*c.pitch)/row.radius
  const u=sin(a)*row.radius,v=row.v+(1-cos(a))*row.radius
  const z=stalls(c,v)+.416
  const [x,y]=housePoint(c,u,v,z,copy)
  // Towards the screen, as seen by a person sitting in this seat.
  // Seen through the port, the called row is the only one facing back
  // towards the projectionist. The drilling pattern is unchanged.
  const phi=(copy?c.sign*PI*(row.i===c.focus?-.5:.5):0)-a
  return {x,y,z,u,v,a,phi,nx:sin(phi),ny:cos(phi),number:side>0?row.count+i+1:row.count-i}
}

export function cinemaPlan({entry,sign,r,wall,node,aim,depth,profile}){
  const {complexity:C,ornament,density,disorder,wear,scale,weirdness,seed}=profile
  const x=max(-6.17,min(6.17,entry+sign*(1.63+.8*r())))
  const X=u=>x+u*sign
  const rear=8.62,front=26.42,start=9.34,end=21.93
  const width=8.59+.62*scale+1.182*C,wing=width-1.302
  const H=6.639+1.11*scale+.32*r()+1.44*C
  const rise=.157+.014*r(),run=.266+.009*scale
  const sink=6+round(4*C),lift=7+round(2*scale)
  const drop=sink*rise,upper=lift*rise
  const up={y:27.43,run,rise,z:-drop,n:sink+lift}
  const down={y:37.64,run,rise:-rise,z:upper,n:lift}
  for(const f of [up,down])f.end=f.y+f.n*run
  const stage=front-1.571,apron=stage-.344,screenY=front-.852
  const screenW=8.25+.807*scale+.414*C,screenH=screenW/1.85
  const screenZ=.958-drop+screenH*.5
  const rearX=X(wing+3.16),rearY=33.419,port=X(wing+2.964),stairX=X(wing)
  const aisle=.861+.137*r(),pitch=.548+.029*r()
  const count=round(7.5+1.8*C+.666*r()),focus=Math.floor(.446*count)
  const span=round(6.246+2.47*density+.974*scale+.511*r())
  const curvature=22.39+76*(1-C)**1.92+2.141*r()
  // The cross gangway gives the projectionist a clear sightline to
  // the only reversed row. Both layouts keep this identical void.
  const rows=[],spacing=(20.48-10.247-1.642-1.211)/(count-1)
  const design=(seed>>>9)%4,name=names[(seed>>>5)%4],house=1+Math.floor(r()*6)
  const circle=C>.448,baize=r(),stripes=r()
  const wallType=C>.739?2:C>.312?1:0
  const exit=max(-6,min(6,X(wing-.86)))
  const price=['3.20','4.50','3.70','4.00'][Math.floor(4*r())]
  const serial='R '+String(100000+Math.floor(896242*r()))
  const ticket={x:X(-2.374),y:4.328,z:1.074}
  const gate={x:X(wing+2.369),y:rearY,z:upper+1.507}
  const projection={x,y:rear-.112,z:3.361}
  const view={x:X(wing+2.405),y:rearY+1.239,z:upper+1.46}
  const screen={x,y:screenY,z:screenZ,w:screenW,h:screenH}
  const copyScreen={x:rearX+sign*(screenY-rear),y:rearY,z:screenZ,w:screenW,h:screenH}
  const returns=[],repeats=[],stops=[],practicals=[],fixtures=[],walls=[]
  const c={type:'cinema',sign,x,seed,entry,depth,exit,width,H,wing,rear,front,start,end,up,down,upper,drop,
    stage,apron,screenY,screenW,screenH,screenZ,rearX,rearY,port,stairX,circle,name,house,price,serial,design,
    rows,spacing,focus,aisle,pitch,curvature,baize,stripes,wallType,ticket,view,gate,projection,screen,copyScreen,
    returns,repeats,stops,practicals,walls,fixtures,noAuto:true,ball:{x,y:rear}}
  for(let i=0;i<count;i++){
    const v=10.247+i*spacing+(i>=focus?1.642:0)+(i>focus?1.211:0)
    const n=span-(C>.571?Math.floor(Math.max(0,i-focus)/3):0)
    const letter='ABCDEFGHJKLMNPQ'[count-i-1]
    rows.push({i,v,radius:curvature+20.48-v,count:n,letter})
  }
  // With every plan, the farthest pan is the first to let go.
  const row=rows[focus]
  let time=1.176
  for(let i=4;i>=0;i--){
    const start=round(time*144)/144,rise=round((.452+.084*r()+.043*(i===0))*144)/144
    const a=seatSite(c,row,-sign,i),b=seatSite(c,row,-sign,i,true)
    returns.push({...a,i,start,rise})
    repeats.push({...b,i,start:start+1.6,rise})
    time+=.536+.135*r()+.032*disorder+(i===2?.342:0)+(i===1?.774:0)
  }
  c.row=row.letter
  c.place=c.row+String(returns.at(-1).number).padStart(2,'0')
  c.showClock='23.50'
  c.opening=weirdness>.668
  const go=(x,y,k=.79)=>node(x,y,k)
  const stop=(type,x,y,p,S=sign)=>stops.push({type,x,y,atX:p.x,atY:p.y,z:p.z,sign:S})
  go(entry,1.42,.51)
  go(X(-2.34),3.369,.24)
  stop('boxOffice',X(-2.34),3.369,ticket,-sign)
  go(X(-1.152),3.369,.879)
  go(X(1.534),4.661,.734)
  go(X(1.534),6.148,.514)
  go(x,7.689,.693)
  go(x,10.384,1.29)
  go(X(.077),row.v-.968)
  go(X(-.127),row.v+1.351,.18)
  stop('tipUp',X(-.127),row.v+1.351,returns[1],-sign)
  go(X(.047),18.713,.251)
  stop('leader',X(.047),18.713,screen,sign)
  go(x,22.968,1.323)
  go(stairX,22.968,1.465)
  go(stairX,up.y-.483)
  go(stairX,up.end+.108)
  go(X(wing+.049),rearY+1.287,.681)
  go(view.x,view.y,.19)
  stop('changeover',view.x,view.y,repeats.at(-1))
  go(X(wing+2.037),rearY+1.771,.45)
  go(stairX,36.686,.727)
  go(stairX,down.end+.49)
  go(stairX,41.897,.847)
  go(exit,41.897,.744)
  go(exit,depth-.91,.54)
  aim(X(-2.304),4.794)
  aim(x,front-1.12)
  aim(X(wing),front)
  aim(gate.x,gate.y)
  // Slab coordinates here are also the conservative masks for the
  // worker's direct-light pass. Furniture has its own local occlusion.
  const slab=(a,b,d,f,z,Z,material=0)=>{
    const A=min(a,d),B=min(b,f),D=max(a,d),F=max(b,f)
    wall(A,B,D,F,z,Z)
    walls.push([A,B,D,F,z,Z,material])
  }
  const spanWall=(u,v,U,V,z,Z,m=0)=>slab(X(u),v,X(U),V,z,Z,m)
  const bound=(u,v,U,V,z,Z)=>wall(X(u),v,X(U),V,z,Z)
  const foyer=max(5.43,abs(entry-x)+1.413)
  const frame=(u,y,W,gap,h,H,m=0)=>{
    spanWall(-W,y,u-gap,y+.18,0,H,m)
    spanWall(u+gap,y,W,y+.18,0,H,m)
    spanWall(u-gap,y,u+gap,y+.18,h,H,m)
  }
  c.foyer=foyer
  frame((entry-x)*sign,0,foyer+.186,1.21,2.231,3.291)
  frame(1.534,5.201,foyer,1.138,2.274,3.29,1)
  spanWall(-5.43,5.381,-1.69,rear-.16,0,2.62)
  spanWall(2.934,5.381,5.43,rear-.16,0,2.62)
  for(const s of pair){
    spanWall(s*foyer,0,s*(foyer+.18),rear,0,3.29)
    bound(s*width,rear,s*(width+.193),front,-drop,H)
    bound(s*1.094,rear-.174,s*width,rear,0,H)
    spanWall(wing+s*1.118,front+.18,wing+s*1.297,32.816,-drop,upper+3.38,2)
    spanWall(wing+s*1.118,36.968,wing+s*1.297,40.838,0,upper+3.38,2)
  }
  // No mask across a sightline through the projection port.
  bound(-width,front,wing-1.014,front+.18,-drop,H)
  bound(wing+1.014,front,width,front+.18,-drop,H)
  spanWall(wing-1.296,32.816,wing-1.118,36.968,0,upper+3.16,2)
  for(const y of [32.817,36.811]){
    spanWall(wing+1.118,y,wing+2.964,y+.157,upper,upper+3.16,2)
  }
  const high=41.01
  const a=min(exit,stairX)-1.231,b=max(exit,stairX)+1.231
  c.left=a;c.right=b
  slab(a,40.838,stairX-1.119,high,0,3.181,2)
  slab(stairX+1.119,40.838,b,high,0,3.181,2)
  slab(a-.176,40.838,a,depth,0,3.181,2)
  slab(b,40.838,b+.176,depth,0,3.181,2)
  for(const s of pair){
    const j=exit+s*1.138
    slab(j,depth-.17,s<0?a:b,depth,0,3.181,2)
  }
  slab(exit-1.138,depth-.17,exit+1.138,depth,2.225,3.181,2)
  // House, work lights and the projection spill have independent
  // dimensions, colours and sources. Share the same failure pattern.
  const cream=[1.297,.913,.576],rose=[1.317,.733,.421],cold=[.931,1.048,1.137]
  const lamp=(role,x,y,z,e,rgb,a,b)=>{
    fixtures.push({role,x,y,z,e,rgb,a,b})
    if(e>0)practicals.push([x,y,z,e,...rgb,a,b])
  }
  for(const s of pair){
    lamp('globe',X(s*2.569),2.167,2.744,.461,cream,.238,.238)
    lamp('spot',X(-2.36+s*.742),3.874,2.964,.237,cream,.156,.191)
  }
  lamp('strip',X(.661),6.886,2.504,.264,cold,.463,.108)
  lamp('ticket',ticket.x,ticket.y-.03,1.818,.096,cream,.327,.122)
  lamp('wall',stairX+.994*sign,26.984,2.279-drop,.163,cold,.163,.117)
  lamp('wall',stairX+.994*sign,30.426,2.681,.253,cold,.179,.137)
  lamp('wall',stairX+.994*sign,32.407,upper+2.379,.195,cold,.163,.117)
  lamp('work',X(wing+.357),34.668,upper+2.87,.312,cream,.466,.14)
  lamp('gate',gate.x-.261*sign,gate.y+.446,gate.z+.129,.163,rose,.122,.138)
  lamp('desk',port-.34*sign,36.608,upper+1.282,.097,cream,.119,.09)
  lamp('wall',stairX+.994*sign,38.586,upper+1.638,.259,cold,.177,.114)
  for(const [x,y] of [[stairX,41.513],[exit,42.864]])lamp('strip',x,y,3.086,.326,cold,.491,.146)
  const bays=c.bays=4+round(2*C)
  const failed=c.failed=[]
  for(let j=0;j<bays;j++)failed.push(r()<.248*wear)
  for(const copy of [false,true]){
    const source=(u,v,z,e,rgb,a,b)=>practicals.push([...housePoint(c,u,v,z,copy),e,...rgb,a,b])
    for(const s of pair){
      for(let j=0;j<bays;j++){
        const v=rear+(j+.53)*(front-rear)/bays,z=stalls(c,v)
        if(!failed[j])source(s*(width-.32),v,z+2.139,.316,rose,.128,.249)
        source(s*(width-.822),v,5.49,.222,rose,.342,.349)
      }
      for(let i=0;i<4;i++){
        const v=rear+2.211+3.655*i
        source(s*3.48,v,i===0&&circle?3.486:H-.691,i===0&&circle?.272:.62,cream,.373,.373)
      }
      source(s*3.238,screenY-.518,screenZ-.366,.242,cold,.35,.592)
      source(s*1.234,row.v+.344,stalls(c,row.v)+2.381,.172,cream,.247,.251)
      source(s*wing,front-.36,.946-drop,.103,[.433,1.311,.796],.296,.167)
    }
    source(0,row.v+.319,H-.71,.74,cream,.429,.227)
    source(0,screenY-.611,screenZ,.593,cold,1.154,.656)
  }
  // Widths refer to the visible print, before the edge rebate.
  c.posters=[
    [X(-4.758),5.201,0,-1,.654,.846],
    [X(-.125),5.201,0,-1,.421,.686],
    [X(1.954),rear-.184,0,-1,.111,1.016],
    [X(2.934),7.423,-sign,0,.108,1.004]
  ]
  for(const [a,b,nx,ny,d,w] of c.posters)
    lamp('poster',a+nx*(d+.099),b+ny*(d+.099),1.481,.091*w,[1.011,.974,.879],w*.4,w*.48)
  return {custom:c,exit,door:2.276}
}

// Follow a return by a fraction of a second. Only the first clack is
// unanticipated. A hand on the zoom ring leads the last, nearest seat.
function track(pans,t){
  let x=pans[0].x,y=pans[0].y,z=pans[0].z
  for(let i=1;i<pans.length;i++){
    const a=pans[i-1],b=pans[i]
    const f=ease(t,a.start+a.rise+.019,b.start+b.rise-.076)
    x=mix(x,b.x,f);y=mix(y,b.y,f);z=mix(z,b.z,f)
  }
  return {x,y,z:z+.151}
}
export function cinemaCue(c,type,t,weight,arriving,leaving,hold,mild,d){
  const pulse=(a,b,f)=>ease(t,a,a+f)*(1-ease(t,b-f,b))
  const {sign,screen,ticket}=c
  const p={atX:ticket.x,atY:ticket.y,Z:ticket.z,lean:0,zoom:0,lower:0,kick:0,hush:0,weight}
  const look=({x,y,z},f=1)=>{
    p.atX=mix(p.atX,x,f);p.atY=mix(p.atY,y,f);p.Z=mix(p.Z,z,f)
  }
  if(type==='boxOffice'){
    look({x:ticket.x+.14*sign,y:4.586,z:1.817},arriving?ease(d,.18,2.38):ease(t,3.54,4.23))
    p.hush=.56*pulse(.17,4.14,.613)
    p.lean=.173*pulse(.29,3.99,.774)
    p.lower=.196*pulse(.026,4.31,.951)
    p.zoom=1.167*pulse(.21,3.96,.795)+1.437*pulse(1.122,3.891,.815)
    if(arriving){
      const glance=ease(d,1.02,2.139)
      look({x:c.x-3.667*sign,y:4.576,z:1.642},glance)
      p.weight+=glance*(.97-p.weight)
    }
    if(leaving)look({x:c.x-.107*sign,y:4.74,z:1.619},ease(-d,.026,1.28))
  }
  if(type==='tipUp'){
    look(track(c.returns,t))
    p.atY+=.111
    p.Z+=.054
    p.lean=.083*pulse(.145,6.311,1.33)
    p.lower=(mild?.173:.253)*pulse(.171,6.514,1.303)
    p.zoom=.767*pulse(.31,5.984,.998)+.183*pulse(3.078,6.424,1.131)
    p.hush=.84*pulse(.38,6.45,.816)
    p.kick=(mild?.004:.021)*pulse(c.returns[0].start+.43,c.returns[0].start+.979,.269)
    if(arriving)p.weight*=ease(d,3.35,.49)
    const returnLook=ease(t,5.919,6.785)
    look({x:c.x-sign*3.661,y:c.screenY,z:c.screenZ+.18},returnLook)
    if(leaving)p.weight*=1-ease(-d,.01,1.62)
  }
  if(type==='leader'){
    look(screen)
    p.Z+=.16*pulse(.1,2.19,.695)
    if(arriving)p.weight*=ease(d,2.21,1.135)
    p.zoom=.071*pulse(.34,3.688,1.47)+.56*pulse(3.242,7.144,1.573)
    p.hush=.642*pulse(.1,hold-.118,.971)
    p.kick=(mild?.002:.014)*pulse(2.422,3.034,.292)
    look({x:c.stairX,y:c.front,z:1.411-c.drop},ease(t,6.439,7.537))
  }
  if(type==='changeover'){
    look(c.gate)
    p.Z+=arriving?.613:.625*(1-ease(t,-.079,.514))
    if(arriving)p.weight*=ease(d,2.273,.831)
    look(c.copyScreen,ease(t,.542,1.796))
    const row=track(c.repeats,t)
    look(row,ease(t,1.923,2.794))
    p.lean=.143*pulse(.94,hold-.062,.84)
    p.lower=.075*pulse(1.22,hold-.14,.912)
    p.zoom=.24*pulse(.34,7.67,.991)+2.148*pulse(1.682,7.968,1.35)
    p.zoom+=1.363*pulse(4.527,7.894,1.361)
    p.hush=.914*pulse(1.047,hold-.06,.98)
    if(t>7.23){
      const f=ease(t,7.23,8.35)
      look(c.copyScreen,f)
    }
    if(leaving){
      const a=ease(-d,.022,.801)
      const box={x:c.port-.111*sign,y:35.803,z:c.upper+1.566}
      look(box,1-(1-a)**6)
    }
  }
  return p
}
