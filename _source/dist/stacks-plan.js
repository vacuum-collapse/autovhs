// Survey coordinates use u to the chosen side of the entrance, y into
// the building, z up. All published positions are in room coordinates.
// There is only one construction record for each wall or slab. The light
// field, sound field and mesh all read this same survey.
const {sin,cos,PI,min,max,hypot,abs,round,floor}=Math
const TAU=2*PI
const clip=x=>max(0,min(1,x))
const smooth=x=>(x=clip(x),x*x*(3-2*x))
const pulse=(t,a,b,d)=>smooth((t-a)/d)*smooth((b-t)/d)
const half=PI/2,both=[-1,1]
const opal=[1.046,1.016,.86],cold=[.75,.886,1.16],warm=[1.27,.964,.646]
const white=[.877,1.05,1.01],sodium=[1.43,.852,.47]
const names=['','vault','annex','link']
const labels=['','RESERVE STORE','NORTHGATE BRANCH LIBRARY','RIVERDALE CENTRAL LIBRARY']

// Read the same site key before the worker opens the building. Only
// these three branches need the library's printed sheet.
export function libraryWing(profile){
  return (profile.seed>>>15)&3
}

export function stacksPlan(ctx,id){
  const {entry:X,sign,profile,depth,wall,node:emit,r,ri}=ctx
  const {scale,seed,weirdness,ornament,density,complexity,wear,material}=profile
  const x=u=>X+sign*u
  const node=(u,y,radius=.83)=>emit(x(u),y,radius)
  const point=(u,y,z)=>({x:x(u),y,z})
  const span=(u,v)=>[min(x(u),x(v)),max(x(u),x(v))]
  const salt=n=>{
    let h=Math.imul(n+seed,0x7feb352d)
    h=Math.imul(h^h>>>16,0x846ca68b)
    return ((h^h>>>15)>>>0)/4294967296
  }
  const lobby=3.01+.79*r(),south=8.74+.82*r(),foyer=3.34+.523*r()
  const title=labels[id]
  const mode=ri(0,3)
  const sideA=ri(0,3)
  const c={type:'library',branch:names[id],mode,sideA,sign,centerX:X,centerY:depth*.5,
    lobby,foyer,south,exitStart:depth-4.1,roomName:title,styleIndex:(seed>>>9)%4,
    department:'LOCAL HISTORY',stamp:'912.'+ri(1,9)+ri(1,9),shelfSeed:seed^0x5ba41449,
    drop:point(-1.543,south-.992,1.074),turn:weirdness>.203&&salt(141)<.74+.47*weirdness,
    rooms:[],partitions:[],slabs:[],thresholds:[],stairs:[],flights:[],fixtures:[],practicals:[],
    shelves:[],seats:[],signs:[],cases:[],stops:[],looks:[],noAuto:true}
  function stop(type,u,y,q){
    node(u,y,.214)
    c.stops.push({type,x:x(u),y,atX:q.x,atY:q.y,z:q.z,sign})
  }
  function look(type,u,y,target,begin,end,weight=.82,zoom=.0){
    c.looks.push({type,x:x(u),y,target,begin,end,weight,zoom})
  }
  function choice(key){
    return material==='yellow'?'carpet':material==='paint'?'resin':
      material==='wood'?'oak':material==='tile'?'tile':key
  }
  function slab(u,U,y0,y1,z,kind,thickness=.186,underside=false){
    const [x0,x1]=span(u,U)
    const plate={x0,x1,y0,y1,z,depth:thickness,kind,underside}
    c.slabs.push(plate)
    return plate
  }
  function room(name,u,U,y0,y1,z,roof,finish,draw=true,ceiling=true){
    const [x0,x1]=span(u,U),material=choice(finish)
    const zone={name,x0,x1,y0,y1,z,roof,material,ceiling}
    c.rooms.push(zone)
    if(draw)slab(u,U,y0,y1,z,material)
    return zone
  }
  function panel(u,y,U,Y,z,top,kind='wall',finish='plaster'){
    const [x1,y1,x2,y2]=sign>0?[x(u),y,x(U),Y]:[x(U),Y,x(u),y]
    const length=hypot(U-u,Y-y)
    if(length<.012||top-z<.011)return
    const a=Math.atan2(y1-y2,x2-x1)
    const partition={x1,y1,x2,y2,z,top,kind,finish,a,length}
    c.partitions.push(partition)
    if(kind!=='glass')wall(min(x1,x2)-.026,min(y,Y)-.026,max(x1,x2)+.026,max(y,Y)+.026,z,top)
    return partition
  }
  function sides(u,U,y,Y,z,h,m){
    panel(u,y,u,Y,z,h,'wall',m)
    panel(U,Y,U,y,z,h,'wall',m)
  }
  function cap(u,U,y,z,top,dir,gap=0,hole=1.223,style='plaster',rise=2.317){
    const station=y-dir*.073
    const leaf=(a,b,h)=>dir>0?panel(a,station,b,station,h,top,'wall',style):
      panel(b,station,a,station,h,top,'wall',style)
    if(!hole)return leaf(u,U,z)
    leaf(u,gap-hole,z)
    leaf(gap+hole,U,z)
    leaf(gap-hole,gap+hole,z+rise)
  }
  function jamb(u,y,z,name='',width=1.223,rise=2.317){
    c.thresholds.push({x:x(u),y,z,name,width,rise})
  }
  function fixture(kind,u,y,z,power,color=white,w=.492,h=.142,a=0,roof=z+.122){
    const X=x(u)
    c.fixtures.push({kind,x:X,y,z,power,color,w,h,a:sign*a,roof})
    if(power>.001)c.practicals.push([X,y,z,power,...color,w,h])
  }
  function strip(u,y,roof,p=.448,col=white,dim=false,orientation=0,drop=.131){
    const cut=dim&&salt(round(1172*u+31*y))<.035+.421*wear
    fixture('strip',u,y,roof-drop,cut?0:p,col,.523,.122,orientation,roof)
  }
  function display(type,u,y,z,a,width,code=''){
    c.signs.push({type,x:x(u),y,z,a:a*sign,width,code})
  }
  function shelf(u,y,z,a,width,n,kind='oak',detail=1){
    const X=x(u),A=sign*a
    const l=width/n
    for(let i=0;i<n;i++){
      const tx=(i-(n-1)*.5)*l
      const x=X+cos(A)*tx,Y=y-sin(A)*tx
      const index=c.shelves.length
      const q=salt(941+13*index)
      const occupied=detail>=2||q<.31+.8*density
      c.shelves.push({i:index,slot:i,count:n,x,y:Y,z,a:A,width:l,kind,salt:q,occupied,detail,
        code:String.fromCharCode(65+(index%24)),open:false,angle:A,depth:.438})
    }
    const a1=X-.5*width*cos(A)-sin(A)*.327,b1=y+.5*width*sin(A)-cos(A)*.327
    const a2=a1+width*cos(A),b2=b1-width*sin(A)
    c.partitions.push({x1:a1,y1:b1,x2:a2,y2:b2,z,top:z+2.057,kind:'stacks',finish:kind,
      a:A,length:width})
  }
  function desk(kind,u,y,z){
    if(kind==='lamp'){
      c.lamp=point(u,y,z+1.096)
      fixture('reader',u+.76,y-.231,z+2.19,.084,warm,.231,.19)
    }else if(kind==='ledger'){
      c.ledger=point(u,y,z+.807)
      fixture('reader',u-.517*sign,y+.109,z+1.074,.12,warm,.131,.074)
    }
    c.seats.push({kind,x:x(u),y,z})
  }
  function stand(u,y,z){
    // The fold passes through this point. Page vertices are measured
    // from it along the inclined oak rest, including the moving edge.
    c.paper=point(u,y,z+1.011)
    fixture('desk',u,y-.227,z+2.284,.286,opal,.244,.092)
  }
  const rise=.159+.014*r(),run=.303+.023*r()
  function connection(name,u,start,dir,base,n,step,w,open,cover=2.942){
    const split=floor(n*.5)+ri(-1,1),landing=1.391+.234*r()
    const stair={name,x:x(u),start,dir,base,open,cover,w,flights:[]}
    let y=start,z=base
    for(const count of [split,n-split]){
      const end=y+dir*count*run
      const f={x:x(u),start:y,end,dir,count,run,rise:step,z,w,open}
      stair.flights.push(f)
      c.flights.push(f)
      if(!open)strip(u,(y+end)*.5,z+.5*count*step+cover,.451,step<0?white:opal,false,0,.282)
      z+=count*step
      if(stair.flights.length===1){
        if(!open)fixture('inset',u,end+dir*.53*landing,z+cover-.047,.23,warm,.149,.106)
        y=end+dir*landing
      }else y=end
    }
    stair.end=y;stair.final=z
    c.stairs.push(stair)
    return stair
  }

  // The receiving hatch and the solid wall behind it measure from the
  // same datum in every version. A separate relief panel labels the wing.
  room('passage',-1.47,1.47,0,lobby,0,2.76,'tile')
  sides(-1.47,1.47,0,lobby,0,2.76,'plaster')
  cap(-1.47,1.47,lobby,0,2.76,1)
  jamb(0,lobby,0)
  room('returns',-foyer,foyer,lobby,south,0,3.126,'tile')
  cap(-foyer,foyer,lobby,0,3.126,-1)
  sides(-foyer,foyer,lobby,south,0,3.126,id===1?'oak':'glazed')
  cap(-foyer,foyer,south,0,3.126,1)
  jamb(0,south,0)
  wall(c.drop.x-.487,c.drop.y,c.drop.x+.487,c.drop.y+.62,0,1.91)
  strip(0,lobby*.51,2.76,.432,opal)
  strip(.23,lobby+1.195,3.126,.429)
  strip(-1.56,south-1.574,3.126,.499,warm)
  fixture('desk',-1.52,south-1.106,1.341,.029,warm,.191,.047)
  display('poster',-foyer+.039,south-2.424,1.52,-half,.741,id===1?'history':'branch')
  display('direction',0,south-.112,2.725,0,3.726,title)
  display('poster',foyer-.051,south-2.453,1.557,half,.743,'rules')
  node(0,lobby-.46,.69)
  stop('bookDrop',-1.384,c.drop.y-1.326,c.drop)
  node(-.224,c.drop.y-1.13,.599)
  node(0,south+.183,.832)
  const route={ctx,c,id,south,depth,x,point,room,sides,cap,panel,jamb,slab,connection,strip,
    fixture,display,shelf,desk,stand,node,stop,look,salt,choice,r,ri,rise,run,mode,complexity,scale}
  if(id===1)vault(route)
  else if(id===2)annex(route)
  else link(route)
  // A little lateral room survives even on the service stairs. Put
  // furniture in the walking solver's floor-relative coordinates so
  // raised and sunken tables can keep a passing shoulder clear too.
  c.walkMargin=c.vault?.217:c.annex?.291:.329
  c.walkBlocks=[]
  const guard=(a,b,u,v,t)=>c.walkBlocks.push({x:a-u,X:a+u,y:b-v,Y:b+t,z:0,Z:1.9})
  for(const a of c.seats){
    guard(a.x,a.y,.879,.43,.407)
    if(a.kind!=='quiet'||density>.71){
      guard(a.x+(a.kind==='ledger'?.014:-.203),a.y+.706,.346,.32,.49)
      if(a.kind==='quiet'&&density>.92)guard(a.x+.161,a.y-.64,.333,.33,.32)
    }
  }
  guard(c.paper.x,c.paper.y,.512,.289,.312)
  for(const q of c.cases){
    guard(q.x+q.side*(q.length-.247)*.5,q.y,(q.length+.247)*.5,.51*q.width,.51*q.width)
  }
  for(const q of c.signs)if(q.type==='newsRail')guard(q.x,q.y,.386,.557,.557)
  c.bays=max(1,c.shelves.length*.5)
  c.top=max(...c.rooms.map(q=>q.roof))
  c.dome=c.top
  c.stair=c.flights[0]
  return {exit:X,door:2.38,custom:c}
}


// Enclosed stairs have two flights, one landing, and a light over each
// run. The two threshold slabs stop at the physical nosings.
function enclosed(p,u,y,base,count,step,name,isExit){
  const {c,connection,room,cap,slab,strip,jamb,node,depth}=p
  const w=isExit?1.376:1.324
  const f=connection(name,u,y+1.189,1,base,count,step,w,false)
  const Y=f.end+1.118,z=f.final,h=f.cover
  room(name,u-w,u+w,y,Y,min(z,base),max(z,base)+h,'stone',false,false)
  slab(u-w,u+w,y,f.start,base,'stone')
  slab(u-w,u+w,f.flights[0].end,f.flights[1].start,f.flights[1].z,'stone')
  slab(u-w,u+w,f.end,Y,z,'stone')
  cap(u-w,u+w,y,base,base+h,-1,u)
  cap(u-w,u+w,Y,z,z+h,1,u)
  if(isExit)jamb(u,y,base,'WAY OUT')
  jamb(u,Y,z,isExit?'':'RESERVE STORE')
  node(u,f.start-.465,.298)
  node(u,f.end+.541,.315)
  f.y0=y;f.y1=Y
  if(!isExit)return Y
  c.exitStart=Y
  const a=min(-1.476,u-1.476),b=max(1.476,u+1.476)
  room('out',a,b,Y,depth,0,2.76,'tile')
  sidesOut()
  function sidesOut(){
    p.sides(a,b,Y,depth,0,2.76,'plaster')
    cap(a,b,Y,0,2.76,-1,u)
    cap(a,b,depth,0,2.76,1,0,1.19,'plaster',2.241)
  }
  strip(0,(Y+depth)*.5,2.76,.432,opal)
  if(abs(u)>1.95){
    strip(u,Y+1.146,2.76,.386,white)
    node(u,Y+1.428,1.03)
    node(0,Y+1.754,1.14)
  }
  node(0,depth-.93,.583)
  return Y
}

function vault(p){
  const {c,ctx,south,room,sides,cap,panel,jamb,slab,strip,fixture,display,shelf,
    desk,stand,node,stop,look,salt,point,r,ri,rise,mode,complexity}=p
  const steps=ri(16,18),z=-rise*steps
  const start=enclosed(p,0,south,0,steps,-rise,'cellar',false)
  const change=start+3.459+.52*r(),end=26.231+.846*r()
  const offset=3.62+.963*r(),aisle=1.419+.248*r(),passage=1.39+.479*r()
  const centre=min(change+.853,end-3.619)
  const left=5.768+1.013*r(),right=offset+3.137+.719*r()
  const finish=30.11+.439*r(),exit=37.344+.313*r()
  const roof=z+2.912+.108*r(),readingRoof=z+3.23+.72*complexity
  const wing=5.438+.881*r()
  c.vault={start,end,centre,change,offset,aisle,passage,left,right,finish,wing,z,roof,readingRoof}
  c.vault.panes={rows:round((finish-end)/.546),columns:3,half:passage-.514,
    center:p.x(offset),thickness:.031,joint:.029}
  c.deck=z;c.upper=0;c.north=finish;c.readingEnd=exit
  c.centerY=(start+end)*.5
  c.depth=steps*rise
  room('roller',-left,right,start,end,z,roof,'resin')
  sides(-left,right,start,end,z,roof,'stock')
  cap(-left,right,start,z,roof,-1,0,1.223,'stock')
  cap(-left,right,end,z,roof,1,offset,passage-.23,'stock')
  jamb(offset,end,z,'BOUND VOLUMES',passage-.23)
  for(const s of both){
    const U=s<0?-left+.14:right-.14
    const a=aisle*s
    const merge=end-2.064
    // Mobile shelves run across the vault. On one side an entire
    // carriage was taken out, leaving an old catalogue desk in the gap.
    function bank(y,Y){
      const span=Y-y
      if(span<.627)return
      const n=max(1,floor(span/.692)),pitch=span/n
      const omit=n>4?1+floor(salt(n+34)*(n-2)):-1
      for(let j=0;j<n;j++){
        const f=y+(j+.5)*pitch
        if(omit===j)continue
        const hasEnds=j===omit-1||j===omit+1||j===n-1
        const iq=c.cases.length
        c.cases.push({...point(a,f,z),side:s*c.sign,length:abs(U-a),width:pitch-.022,
          index:iq,open:hasEnds,endFace:(j===omit+1&&j!==n-1?1:-1)*s*c.sign,
          stamp:143+iq*32,angle:s*half*c.sign})
        panel(a,y+j*pitch,a,y+(j+1)*pitch,z,z+2.134,'stacks','roller')
      }
    }
    const b=start+.379
    if(s<0){
      bank(b,centre-1.472)
      bank(centre+1.521,merge)
    }else bank(b,merge)
  }
  shelf(-left+.14,centre,z,-half,2.64,2,'oak',2)
  shelf(-left+.142,end-1.073,z,-half,1.873,2,'oak',0)
  shelf(-2.87,end-.131,z,0,3.951,3,'oak',0)
  const LX=-3.487
  desk('lamp',LX,centre+.159,z)
  fixture('spot',LX+.34,centre-.212,roof-.163,.179,sodium,.211,.152,0,roof)
  strip(.025,start+1.342,roof,.637,white,false,half,.188)
  const span=centre-start
  if(span>4.06)strip(.025,start+.5*(span+1.453),roof,.416,white,mode!==0,half,.191)
  strip(.025,centre+.111,roof,.396,opal,false,half,.188)
  strip(offset-.641,end-1.245,roof,.416,white,false,0,.248)
  for(let i=0;i<3;i++){
    const u=-.858+1.79*(i%2),y=start+1.847+i*2.114
    fixture('pavement',u,y,roof-.124,.203,cold,.343,.654,0,roof)
  }
  // Old iron stacks flank a light-transmitting floor. A second set
  // of vault lights can be seen two metres below through the floor.
  const length=finish-end
  room('glass walk',offset-passage,offset+passage,end,finish,z,z+2.86,'glass',false)
  slab(offset-passage,offset+passage,end,finish,z,'glass')
  sides(offset-passage,offset+passage,end,finish,z,z+2.86,'oak')
  cap(offset-passage,offset+passage,end,z,z+2.86,-1,offset,passage-.23)
  cap(offset-passage,offset+passage,finish,z,z+2.86,1,offset,passage-.23)
  jamb(offset,finish,z,'MAP ROOM',passage-.23)
  for(const s of both)shelf(offset+s*(passage-.114),(finish+end)*.5,z,s*half,
    length-.624,max(2,floor(length/1.056)),'iron',s<0?2:1)
  strip(offset,end+.576*length,z+2.86,.373,opal,false,half,.117)
  const B=offset+passage+.53
  room('maps',-wing,B,finish,exit,z,readingRoof,'oak')
  sides(-wing,B,finish,exit,z,readingRoof,'oak')
  cap(-wing,B,finish,z,readingRoof,-1,offset,passage-.23)
  cap(-wing,B,exit,z,readingRoof,1,0)
  shelf(-wing+.158,finish+2.728,z,-half,4.629,4,'oak',1)
  shelf(-3.428,exit-.131,z,0,2.847,2,'index',1)
  shelf((B+1.67)*.5,exit-.126,z,0,B-2.18,3,'oak',0)
  shelf(B-.131,finish+3.564,z,half,4.763,5,'index',1)
  const y=finish+2.754,Y=exit-1.381
  desk('ledger',1.688,y,z)
  if(ctx.profile.density>.53)desk('quiet',-2.83,finish+1.816,z)
  stand(-1.413,Y,z)
  strip(1.751,y-.32,readingRoof,.698,opal)
  strip(-2.637,finish+1.471,readingRoof,.562,white,true)
  strip(-1.394,Y-.31,readingRoof,.543,warm)
  for(let i=0;i<3;i++)fixture('pavement',B-1.233,finish+1.37+1.871*i,readingRoof-.103,.299,cold,.515,.571,0,readingRoof)
  display('poster',-1.156,finish+.112,z+1.473,PI,.921,'northgate')
  display('poster',2.424,start+.139,z+1.507,PI,.779,'history')
  display('news',right-.103,end-1.139,z+1.489,half,1.073,'thursday')
  const news=point(right-.193,end-1.139,z+1.55)
  look('street',0,start+1.375,point(.864,centre-.41,roof-.11),1.031,1.78,.642)
  look('iron',offset,end+.862,point(offset+.164,end+2.401,z+.012),1.746,1.016,.874)
  look('yesterday',offset-1.73,end-1.164,news,2.733,1.584,.967,.671)
  node(0,start+.938,.62)
  node(.16,centre-1.267,.941)
  stop('readingLight',-1.174,centre-.874,c.lamp)
  node(-.189,centre+.562,.554)
  node(.038,end-1.164,1.154)
  node(offset-1.517,end-1.164,.331)
  node(offset,end-1.171,.962)
  node(offset,end+.731,.934)
  node(offset,finish+1.421,.934)
  stop('dateDue',1.713,y-.975,c.ledger)
  node(.051,y-.874,.661)
  node(-.235,y+.615,.749)
  if(c.turn){
    stop('lateEdition',-1.377,Y-.981,c.paper)
    node(-.069,Y-.757,.391)
  }
  node(.221,Y+.143,.438)
  enclosed(p,0,exit,z,steps,rise,'basement return',true)
}


// Northgate was extended over a service yard. Enter below the lending
// floor and come back over the glass doors on the way to the archives.
function annex(p){
  const {c,south,room,sides,cap,panel,jamb,slab,strip,fixture,display,shelf,
    desk,stand,node,stop,look,salt,point,r,ri,rise,mode,complexity,scale,connection}=p
  const steps=ri(20,22),deck=steps*rise
  const yard=south+4.937+.882*r(),door=yard+1.121+.451*r(),end=27.46+.796*r()
  const right=6.548+.971*r(),left=7.682+1.433*r(),stairX=right-1.446
  const open=connection('open flight',stairX,end-1.59,-1,0,steps,rise,1.346,true)
  const hole=stairX-1.367,stepFace=open.end
  const roof=deck+3.517+.747*scale,awning=roof+.871+1.533*complexity
  const recess=deck-.341,back=36.101+.319*r()
  const u=mode%2?-.834:-1.878
  c.annex={steps,deck,yard,door,end,right,left,stairX,hole,stepFace,roof,awning,recess,back,u}
  c.deck=deck;c.upper=deck;c.north=end;c.readingEnd=back
  c.centerY=(yard+end)*.5
  room('court',-left,right,south,yard,0,awning,'paving',true,false)
  cap(-left,right,south,0,awning,-1,0,1.223,'concrete')
  sides(-left,right,south,yard,0,awning,'brick')
  panel(-left,yard,right,yard,roof,awning,'wall','concrete')
  room('covered entrance',-left,right,yard,door,0,recess,'paving',true,false)
  room('periodicals',-left,right,door,end,0,recess,'tile',true,false)
  sides(-left,right,yard,end,0,deck,'brick')
  cap(-left,right,end,0,deck,1,0,0,'stock')
  panel(-left,door,-3.15,door,0,recess,'glass','storefront')
  panel(-3.15,door,-2.019,door,0,recess,'wall','plinth')
  panel(-2.019,door,-1.035,door,0,recess,'glass','entrance')
  panel(1.035,door,2.019,door,0,recess,'glass','entrance')
  panel(2.019,door,right,door,0,recess,'wall','delivery')
  const LX=-2.733,Y=door+3.014+.811*r()
  desk('lamp',LX,Y,0)
  shelf(-left+.116,door+3.881,0,-half,5.117,5,'metal',1)
  shelf(-left+.163,end-2.329,0,-half,3.546,3,'index',1)
  shelf(-left+3,end-.151,0,0,4.783,4,'metal',1)
  if(p.ctx.profile.density>.383)desk('quiet',-left+2.323,end-2.468,0)
  shelf(hole-.181,Y+1.962,0,half,4.367,4,'metal',1)
  shelf(.014,end-.124,0,0,3.429,3,'metal',0)
  panel(hole,stepFace,hole,end-3.414,0,deck-.337,'wall','plinth')
  const glass=deck+1.173
  room('lending',-left,right,yard,end,deck,roof,'carpet',false)
  const mat=p.choice('carpet')
  slab(-left,hole,yard,end,deck,mat,deck-recess,true)
  slab(hole,right,yard,stepFace,deck,mat,deck-recess,true)
  sides(-left,right,yard,end,deck,roof,'plaster')
  cap(-left,right,end,deck,roof,1,u)
  jamb(u,end,deck,'THE NORTHGATE COLLECTION')
  panel(right,yard,-left,yard,deck,glass,'wall','concrete')
  panel(right,yard,-left,yard,glass,roof-.433,'glass','high')
  panel(right,yard,-left,yard,roof-.433,roof,'wall','concrete')
  shelf(-left+.167,yard+4.633,deck,-half,6.901,6,'metal',2)
  shelf(-left*.776,end-.149,deck,0,2.793,3,'metal',1)
  shelf(hole-.116,end-3.051,deck,half,4.33,4,'metal',1)
  const ledgerY=yard+6.753
  desk('ledger',-2.34,ledgerY,deck)
  if(p.ctx.profile.density>.44)desk('quiet',-left+2.543,yard+3.115,deck)
  if(p.ctx.profile.density>.713)desk('quiet',hole-1.997,end-2.231,deck)
  // The upstairs interval beyond the exchange is deliberately narrow.
  // The public relation between this room and the loading yard remains
  // visible through interior windows on the collection wall.
  const A=4.692+1.612*r(),B=4.487+.601*r(),h=deck+3.04
  room('local history',-A,B,end,back,deck,h,'oak')
  sides(-A,B,end,back,deck,h,'oak')
  cap(-A,B,end,deck,h,-1,u)
  cap(-A,B,back,deck,h,1)
  shelf(-A+.134,end+4.221,deck,-half,6.437,5,'oak',2)
  shelf(B-.167,end+2.187,deck,half,2.888,3,'index',1)
  shelf(B-.169,back-2.016,deck,half,3.038,3,'oak',1)
  display('poster',-2.936,back-.126,deck+1.379,0,.901,'northgate')
  display('poster',2.773,back-.126,deck+1.527,0,.949,'history')
  const PY=back-1.901
  stand(1.433,PY,deck)
  if(p.ctx.profile.density>.177)desk('quiet',-A+1.69,end+2.49,deck)
  display('news',-left+2.462,south+.131,1.439,PI,1.344,'thursday')
  display('poster',-left+.139,south+1.933,1.433,-half,1.41,'branch')
  display('newsRail',hole-.579,Y-1.461,1.513,half,1.076,'thursday')
  display('direction',-left+.667,door+2.003,2.273,-half,1.554,'PERIODICALS')
  const light=awning-1.144
  for(const s of [-1,0,1]){
    const a=4.663*s
    fixture('monitor',a,(yard+south)*.5,light,.87,cold,1.263,.981,0,awning)
    fixture('inset',a,door-.644,recess-.089,.391,opal,.163,.163,0,recess)
    if(s<1){
      strip(a+1.121,door+1.67,recess,.442,white)
      strip(a+.217,door+4.273,recess,.481,s===-1?warm:white,s!==-1)
      strip(a+.364,end-2.424,recess,.478,white)
      strip(a+.295,ledgerY-.264,roof,.624,opal,false,0,.626)
    }
    strip(a,yard+2.793,roof,.612,white,s<0,0,.458)
    fixture('window',a,yard+.034,deck+2.236,.339,cold,.975,.334)
    strip(a+.911,end-2.057,roof,.509,white,true,0,.526)
  }
  strip(-1.715,end+1.986,h,.477)
  strip(1.297,PY-.13,h,.539,opal)
  strip(-2.447,back-1.39,h,.413,white,true)
  for(const f of open.flights)fixture('spot',stairX,(f.start+f.end)*.5,min(roof-.227,
    f.z+3.873),.551,opal,.326,.277,0,roof)
  look('canopy',0,south+1.823,point(-1.276,yard,deck+1.109),1.328,2.616,.627)
  look('delivery',.031,door-1.32,point(1.846,door,1.43),.946,.91,.622)
  look('yesterday',.319,Y+1.43,point(hole-.65,Y-1.461,1.512),1.457,2.141,.963,.582)
  look('court',stairX,stepFace+.187,point(-1.173,yard,deck+1.237),1.155,2.381,.847)
  look('district',u,end+.871,point(B-.316,end+2.96,deck+1.36),1.414,2.43,.763)
  node(.061,yard-.54,1.318)
  node(0,door+.672,.618)
  stop('readingLight',-1.138,Y-1.622,c.lamp)
  node(.115,Y+.23,.721)
  node(.713,end-2.125,1.011)
  node(3.043,end-.977,.821)
  node(stairX,end-.994,.547)
  node(stairX,open.start-.382,.312)
  node(stairX,stepFace+.482,.421)
  node(stairX,stepFace-1.14,.873)
  node(.469,yard+1.974,1.461)
  node(-1.263,yard+2.411,.781)
  stop('dateDue',-2.295,ledgerY-.924,c.ledger)
  node(-.511,ledgerY-.961,.571)
  node(-.714,ledgerY+1.826,1.237)
  node(u,end-.119,.594)
  node(u,end+1.49,.914)
  node(.249,PY-2.166,.958)
  if(c.turn){
    stop('lateEdition',1.375,PY-.98,c.paper)
    node(.082,PY-.746,.487)
  }
  node(-.16,PY+.844,.683)
  enclosed(p,0,back,deck,steps,-rise,'stock stair',true)
}


// The covered link is a skew prism. Its two parapets follow parallel
// axes while each reveal ends square against an existing reading wing.
function link(p){
  const {c,south,room,sides,cap,panel,jamb,slab,strip,fixture,display,shelf,
    desk,stand,node,stop,look,salt,point,r,ri,rise,mode,complexity,scale,connection}=p
  const steps=ri(21,23),deck=steps*rise,roof=deck+3.173+.518*r()
  const top=roof+1.251+1.884*complexity
  const a=5.263+.861*r(),b=5.613+.71*r(),left=a+4.397+.566*r(),right=b+4.54+.674*r()
  const u=3.314+1.193*r(),rear=34.638+.341*r(),rearLine=28.312+.819*r()
  const stairX=b+2.691,halfWidth=1.327
  const open=connection('new stair',stairX,rearLine+2.317,-1,0,steps,rise,halfWidth,true)
  const Y1=open.end-1.947-.142*r(),Y0=Y1-3.13-1.886*r(),slope=(Y1-Y0)/(a+b)
  const h=1.368+.082*r(),mid=Y0+a*slope,topGlass=deck+2.476
  const out=stairX-halfWidth-.034
  c.link={deck,roof,top,a,b,left,right,u,rear,rearLine,stairX,halfWidth,Y1,Y0,slope,
    h,mid,topGlass,out,stepFace:open.end,start:open.start}
  c.deck=deck;c.upper=deck;c.north=rearLine;c.readingEnd=rear
  c.centerY=(rear+south)*.5
  c.monitor=top
  // The concrete frame encloses the void. The soffit belongs to the
  // overhanging galleries and differs from the pitched atrium roof.
  room('court',-left,right,south,rear,0,top,'tile',true,false)
  sides(-left,right,south,rear,0,roof,'concrete')
  cap(-left,right,south,0,roof,-1,0,1.223,'concrete')
  cap(-left,right,rear,0,deck,1,0,0,'brick')
  cap(-left,right,rear,deck,roof,1,u,1.223,'concrete')
  const srf=p.choice('carpet')
  room('lending',-left,-a,south,rearLine,deck,roof,'carpet',false)
  room('stair gallery',b,right,south,rearLine,deck,roof,'carpet',false)
  room('periodicals',-left,right,rearLine,rear,deck,roof,'carpet',false)
  slab(-left,-a,south,rearLine,deck,srf,.326,true)
  slab(b,out,south,rearLine,deck,srf,.326,true)
  slab(out,right,south,open.end,deck,srf,.326,true)
  slab(-left,out,rearLine,rear,deck,srf,.326,true)
  slab(out,right,open.start+.332,rear,deck,srf,.326,true)
  // Connect both sides of the well exactly at the gallery edges.
  const trail=slab(-a,b,min(Y0,Y1)-h,max(Y0,Y1)+h,deck,p.choice('resin'),.376,true)
  trail.slope=c.sign*slope;trail.intercept=mid;trail.h=h;trail.link=true
  const passage=room('link',-a,b,min(Y0,Y1)-h,max(Y0,Y1)+h,deck,topGlass,'resin',false,false)
  passage.link=true
  panel(-a,Y0-h,b,Y1-h,deck,topGlass,'glass','link')
  panel(b,Y1+h,-a,Y0+h,deck,topGlass,'glass','link')
  panel(-a,south,-a,Y0-h-.083,deck,roof,'glass','balcony')
  panel(-a,Y0+h+.083,-a,rearLine,deck,roof,'glass','balcony')
  panel(b,Y1-h-.083,b,south,deck,roof,'glass','balcony')
  panel(b,rearLine,b,Y1+h+.083,deck,roof,'glass','balcony')
  panel(-a,rearLine,b,rearLine,deck,roof,'glass','balcony')
  const near=mid+5.681+.26*r(),LX=-2.614
  desk('lamp',LX,near,0)
  if(p.ctx.profile.density>.178)desk('quiet',-a-2.761,mid-.923,0)
  if(p.ctx.profile.density>.481)desk('quiet',b+1.964,south+5.113,0)
  shelf(-left+.14,mid+.53,0,-half,10.117,7,'metal',0)
  shelf(-left+.14,Y0+2.79,deck,-half,8.94,7,'metal',1)
  shelf(a+.873,rear-.16,0,0,4.236,4,'metal',0)
  shelf(-3.618,rear-.14,0,0,7.982,6,'metal',0)
  shelf(b+.418,south+4.661,0,-half,5.641,5,'index',1)
  shelf(right-.127,south+5.629,deck,half,6.067,5,'metal',0)
  shelf(-left+.142,rear-4.349,deck,-half,4.51,4,'index',1)
  shelf(-left+3.589,rear-.131,deck,0,5.417,5,'metal',1)
  display('newsRail',-a-.223,near-.497,1.52,-.934,1.171,'thursday')
  display('poster',-3.207,south+.152,1.68,PI,1.133,'history')
  display('poster',3.76,south+.152,1.549,PI,1.138,'branch')
  display('poster',-2.554,rear-.116,deck+1.406,0,.931,'northgate')
  const ledgerU=-a-2.761,ledgerY=rearLine-3.51
  desk('ledger',ledgerU,ledgerY,deck)
  const paperY=rear-1.849
  stand(-1.436,paperY,deck)
  if(p.ctx.profile.density>.548)desk('quiet',-a-1.974,rearLine+1.823,deck)
  const sky=roof+1.14
  for(const s of [-1,0,1]){
    for(const k of both){
      const U=k<0?-left+2.257:b+.83
      const y=s===-1?south+3.499:s===0?mid+1.219:rearLine-2.35
      strip(U,y,deck-.326,.47,s<0?white:opal,s===0,half,.18)
      strip(U+.212,y,roof,.466,k>0?white:opal,s===0,half,.211)
      const laneU=k<0?-.538*a:.631*b
      fixture('monitor',laneU,y,sky,.96,cold,.973,1.251,0,top)
      fixture('pendant',laneU,y+(s===0?3.064:.133),deck+.672,
        s===0?.524:.44,opal,.291,.212,0,roof)
    }
    strip(4.943*s-.631,rear-2.763,roof,.557,white)
    strip(4.943*s-.133,rear-3.03,deck-.326,.384,opal,s<1)
    const X=-a+(.5+s*2/7)*(a+b),Y=mid+slope*X
    strip(X,Y,topGlass,.384,s<0?opal:white,false,0,.128)
    fixture('inset',X,Y,deck-.467,.34,opal,.176,.111,0,deck-.376)
  }
  strip(ledgerU,ledgerY-.084,roof,.571,opal)
  strip(stairX,Y1,roof,.431,white)
  for(const f of open.flights)fixture('spot',stairX,(f.start+f.end)*.5,f.z+3.923,.521,
    white,.232,.191,0,roof)
  look('bridge',0,south+3.517,point(-a+.188,Y0,deck+1.276),1.96,2.658,.813)
  look('yesterday',-1.752,near-3.79,point(-a-.15,near-.5,1.558),2.706,1.861,.947,.733)
  look('upper',3.662,near+1.49,point(b+.15,Y1+2.063,deck+1.236),1.829,2.217,.641)
  look('well',-.217,mid+.143,point(LX,near,1.157),2.912,2.263,.951,.186)
  look('reading',-a+2.276,Y0+.688,point(-a+.089,Y0,topGlass-.291),1.768,1.081,.964,.569)
  look('roof',-a-2.684,Y0+3.736,point(b-1.17,mid+4.469,top-.853),1.901,2.188,.692)
  node(.047,south+3.128,1.582)
  node(-1.759,mid-.795,1.347)
  node(-1.584,near-2.85,1.23)
  stop('readingLight',-1.326,near-1.342,c.lamp)
  node(.556,near+.539,1.03)
  node(4.013,near+1.393,1.364)
  node(5.284,open.start+.913,1.484)
  node(stairX,open.start+.938,.816)
  node(stairX,open.start-.421,.572)
  node(stairX,open.end+.587,.896)
  node(stairX,Y1+.126,1.021)
  node(b+.367,Y1+.081,.53)
  node(0,mid+.167,1.214)
  node(-a-.271,Y0+.145,.481)
  node(ledgerU-.108,Y0+.345,1.278)
  node(ledgerU-.062,ledgerY-2.68,.846)
  stop('dateDue',ledgerU+.023,ledgerY-.981,c.ledger)
  node(-a-.941,ledgerY-.934,.63)
  node(-a-.924,rearLine+.46,.969)
  node(-a+.728,rearLine+2.33,1.207)
  if(c.turn)stop('lateEdition',-1.494,paperY-1.039,c.paper)
  node(.635,paperY-1.109,.961)
  node(u,paperY-.157,1.214)
  enclosed(p,u,rear,deck,steps,-rise,'back stair',true)
}


// Resolve each survey marker against the rounded route once. Progress,
// rather than XY, identifies which side of a slab the operator is on.
const stations=new WeakMap()
function traverse(room){
  if(stations.has(room))return stations.get(room)
  const c=room.custom,path=room.path
  function nearest(x,y,start=0){
    let delta=1e8,at=0
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i]
      if(b.s<start)continue
      const u=b.x-a.x,v=b.y-a.y
      const t=clip(((x-a.x)*u+(y-a.y)*v)/(u*u+v*v))
      const q=(a.x+t*u-x)**2+(a.y+t*v-y)**2
      if(q<delta){at=a.s+t*(b.s-a.s);delta=q}
    }
    return at
  }
  let s=0
  const flights=c.flights.map(f=>s=nearest(f.x,(f.start+f.end)*.5,s))
  // A passage can lie over an earlier crossing. A glance must be
  // taken from the right level even when the lower XY point is closer.
  const upper=['well','reading','roof','district']
  const shots=c.looks.map(q=>nearest(q.x,q.y,upper.includes(q.type)?flights[1]:0))
  const survey={flights,shots}
  stations.set(room,survey)
  return survey
}
function grade(f,y){
  const n=min(f.count,max(0,(y-f.start)*f.dir/f.run+.5)),w=n-floor(n)
  return f.z+(n+.343*w*(1-w)*(2*w-1))*f.rise
}
export function stacksHeight(room,x,y,s){
  const c=room.custom,stations=traverse(room).flights
  for(let i=0;i<stations.length;i++){
    const f=c.flights[i],d=s-stations[i],half=f.count*f.run*.5
    if(d<-half-.316)return f.z
    if(d<half+.316)return grade(f,y)
  }
  return 0
}

export function stacksZone(room,x,y,s){
  const z=stacksHeight(room,x,y,s),c=room.custom
  let nearest=Infinity,zone=null
  for(const area of c.rooms){
    if(x<area.x0-.041||x>area.x1+.041||y<area.y0-.041||y>area.y1+.041)continue
    if(area.link&&abs(y-c.link.mid-c.sign*c.link.slope*(x-c.centerX))>c.link.h+.009)continue
    let d=abs(z-area.z)
    if(area.link)d-=.05
    if(d<nearest){nearest=d;zone=area}
  }
  return zone
}
export function stacksCeiling(room,x,y,s){
  const c=room.custom
  const z=stacksHeight(room,x,y,s)
  for(const stair of c.stairs){
    if(stair.open||y<stair.y0||y>stair.y1||abs(x-stair.x)>stair.w+.15)continue
    return z+stair.cover
  }
  if(c.annex){
    const q=c.annex
    const U=c.sign*(x-c.centerX)
    if(y>=q.stepFace&&y<q.end&&U>q.hole)return q.roof
  }
  if(c.link){
    const q=c.link
    if(y>=c.south&&y<=q.rear){
      const u=(x-c.centerX)*c.sign,l=abs(y-q.mid-u*q.slope)
      if(u<=-q.a||u>=q.b||y>=q.rearLine){
        if(z>.01||u>q.out&&y>=q.stepFace&&y<q.start+.332)return q.roof
        return q.deck-.326
      }
      if(l<=q.h)return z<q.deck*.5?q.deck-.376:q.topGlass
      return q.roof+(q.top-q.roof)*(1-abs((u+q.a)/(q.a+q.b)*2-1))
    }
  }
  return stacksZone(room,x,y,s)?.roof??c.top
}

// An investigation of the newsprint is separate from the page turning
// in the accession register. The eyes follow the edge only part-way,
// then settle on the new headline where the first one was.
export function stacksGlance(room,s,out,mild){
  const c=room.custom,marks=traverse(room).shots
  for(let i=0;i<c.looks.length;i++){
    const q=c.looks[i],p=q.target
    const a=marks[i]-q.begin,b=marks[i]+q.end
    if(s<=a||s>=b)continue
    const u=pulse(s,a,b,min((b-a)*.49,mild?1.546:1.209))
    return {...out,type:q.type,sign:c.sign,atX:p.x,atY:p.y,Z:p.z,weight:u*q.weight,
      lower:0,lean:0,kick:0,zoom:q.zoom*u,hush:.376*u}
  }
  return out
}
export function editionLook(room,s,out,q,active,t,mild){
  const ahead=q!==active&&q.t==null,back=active!==q&&!ahead,age=ahead?-1:t-q.t
  const weight=ahead?smooth((3.41-(q.s-s))/2.461):back?1-smooth((s-q.s)/q.back):1
  const study=pulse(age,.16,q.hold-.19,mild?1.46:1.036)
  const glance=pulse(age,1.103,3.519,1.006)
  const closer=pulse(age,3.079,q.hold-.146,1.051)
  return {...out,type:'lateEdition',sign:q.sign,atX:q.atX+.163-.209*glance,
    atY:q.atY+.024*closer,Z:q.z+.038+.17*glance+.037*closer,weight,lower:-.05*study,
    lean:.228*study,zoom:1.22*study+.63*closer-.439*glance,kick:.013*pulse(age,3.1,3.51,.151),hush:.897*study}
}


// The upper and lower walk can share an XY point. Use the same flight
// as the walker and fade the second pass before changing mirror planes.
// A carpeted landing borrows polish only near a different floor finish.
export function stacksReflection(room,frame,y,gloss){
  const c=room.custom,x=frame.x,station=frame.progress
  const z=stacksHeight(room,x,y,station)
  const portion=z/c.deck,deck=portion>.5?c.deck:0
  const fade=smooth((abs(portion-.5)-.08)/.312)
  if(fade===0||gloss<=0)return [0,0]
  let nearest=Infinity
  for(const a of c.slabs){
    if(abs(a.z-deck)>.011||a.kind==='carpet')continue
    const u=max(0,a.x0-x,x-a.x1)
    const v=a.link?max(0,abs(y-a.intercept-(x-c.centerX)*a.slope)-a.h):
      max(0,a.y0-y,y-a.y1)
    nearest=min(nearest,u*u+v*v)
  }
  const cover=gloss*fade*(1.-smooth((Math.sqrt(nearest)-1.438)/4.3))
  return cover>0?[2*deck,cover]:[0,0]
}

