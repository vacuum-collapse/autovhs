import {random} from './plan.js'
import {localPoint} from './class-catalogue.js'
import {schoolSeat} from './class-seat.js'
import {schoolFitting,steel,tin,ink,seal,ivory,tone,ash,cream,warm,paper,deep,up} from './class-fit.js'

// Translate in a fitting's frame, then yaw the item on its own plane.
// The slight skew of a paper pile does not move its neighbour.
export function placed(f,x,y,a=0){
  const [X,Y]=f.to([x,y,0]),[nx,ny]=f.axis([-Math.sin(a),Math.cos(a),0])
  return schoolFitting(f.api,{x:X,y:Y,nx,ny},f.L)
}
export function deskText(f,text,x,y,z,h,col,width){
  f.api.letter(text,f.to([x,y,z]),up,h,col,width,{up:f.axis([0,-1,0]),font:'regular'})
}
const covers=[[.107,.197,.173],[.247,.097,.046],[.097,.151,.208],[.456,.298,.113]]

// A settle pass with a known support height. Individual sheets inherit
// their supporting booklet's centre with a seeded angular tolerance.
export function exerciseBooks(f,x,y,base,r,p,max=3){
  let z=base+.0009
  const n=1+Math.floor(max*r()*p.clutter)
  const angle=(r()-.5)*.381*p.disorder
  const table=placed(f,x,y,angle)
  for(let i=0;i<n;i++){
    const g=placed(table,(r()-.5)*.031*p.disorder,(r()-.5)*.027*p.disorder,
      (r()-.5)*.192*p.disorder)
    const thick=.007+.012*r(),cover=covers[Math.floor(r()*4)]
    g.block(0,0,z,.188,.243,.002,657,cover)
    g.block(0,0,z+.002,.183,.239,thick,657,paper)
    z+=.002+thick
    g.block(0,0,z,.188,.243,.002,657,cover)
    g.block(-.093,0,z-thick-.002,.004,.243,thick+.004,651,tone(cover,.81))
    z+=.002
    if(i===n-1){
      g.top(.001,-.034,z+.0009,.121,.078,657,ivory)
      deskText(g,'EXERCISE BOOK',.001,-.054,z+.0017,.008,ink,.096)
      g.top(0,-.038,z+.0015,.102,.0009,657,tin)
      g.top(0,-.018,z+.0015,.102,.0008,657,tin)
    }
  }
  if(r()<.427+.322*p.clutter){
    const sheet=placed(table,.028*p.disorder,.026*p.disorder,(r()-.31)*.39*p.disorder)
    sheet.top(0,0,z+.0029,.195,.251,657,paper)
    for(let i=0;i<15;i++)sheet.top(0,-.085+i*.013,z+.0038,.181,.00064,657,[.213,.311,.342])
    sheet.top(-.068,0,z+.004,.0009,.24,657,[.39,.153,.127])
    if(r()<.43){
      for(let i=0;i<6;i++)deskText(sheet,(i+2)+' x 12 = '+12*(i+2),-.021,-.077+i*.013,z+.0048,.007,[.039,.061,.17],.073)
    }
    z+=.003
  }
  if(r()<.71){
    const pen=placed(table,.029,.026,(r()-.5)*1.59)
    pen.rod([0,-.072,z+.005],[0,.069,z+.005],.0042,644,[.066,.093,.233],6)
    pen.rod([0,-.076,z+.005],[0,-.028,z+.005],.005,644,ink,6)
    pen.rod([0,.058,z+.005],[0,.071,z+.005],.0039,646,steel,6)
  }
}

function doubleDesk(f,c,b,unit,p){
  const r=random(unit.seed)
  const stain=c.paint.desk
  const trim=tone(stain,.52),steelwork=c.style===1||c.style===3
  const frame=steelwork?tone(c.paint.band,.746):[.022,.025,.023]
  const x=.539,top=.724
  f.shadow(0,-.191,.001,1.55,.827,.214,.245)
  f.block(0,-.201,.689,1.237,.483,.033,645,trim,.006)
  f.top(0,-.201,top,1.228,.472,645,tone(stain,1.293))
  f.block(0,-.394,.564,1.093,.031,.13,645,trim)
  f.block(0,-.195,.546,1.094,.405,.018,645,stain)
  f.block(0,-.19,.564,.017,.383,.127,645,stain)
  // Tubular end frames with slightly splayed shoes and a welded stretcher.
  for(const s of [-1,1]){
    for(const dir of [-1,1]){
      const foot=-.193+dir*.193,upper=-.193+dir*.163
      f.rod([x*s,foot,.016],[x*s,upper,.687],.0165,644,frame,7)
      f.rod([x*s,foot,0],[x*s,foot,.039],.0197,644,seal,7)
      f.shadow(x*s,foot,.002,.131,.118,.577,.064)
    }
    f.rod([x*s,-.38,.651],[x*s,-.009,.651],.016,644,frame,7)
    f.rod([x*s,-.378,.169],[x*s,-.011,.169],.013,644,frame,6)
    f.block(x*s,-.19,.669,.052,.377,.021,644,frame)
    if(steelwork){
      f.block(x*s,-.374,.338,.036,.047,.314,644,frame)
      for(const z of [.363,.608])f.front(x*s,-.343,z,.011,.011,646,steel)
    }
  }
  if(steelwork)f.block(0,-.372,.338,1.079,.024,.293,644,c.paint.band)
  else f.rod([-x,-.371,.265],[x,-.371,.265],.0145,644,frame,7)
  const target=c.stops[b.cue]
  const q=localPoint(unit,.299*unit.hand,-.146)
  const focus=b.primary==='classTurn'&&Math.hypot(q.x-target.atX,q.y-target.atY)<.005
  for(const s of [-1,1]){
    const inv=unit.upside&&unit.hand===s
    if(inv){
      // Front or back: the rim takes the weight while the upper rail
      // clears the desk edge by 23 mm. The unattended chair rocks over
      // that line and resettles on all four contact points.
      const reverse=unit.hand<0
      schoolSeat(f,c,unit,s*.299,reverse?-.287:-.107,true,reverse,focus?192*b.cue:-1)
    }else{
      const u=s*.303+(r()-.5)*.064*p.disorder
      schoolSeat(f,c,unit,u,.194+.036*r()*p.disorder,false,false)
      if(r()<p.clutter*.843&&unit.kitSide!==s)exerciseBooks(f,s*.283,-.178,top,r,p,2)
    }
    if(r()<p.clutter*.667){
      const cover=covers[Math.floor(4*r())]
      f.block(s*.27,-.191,.565,.381,.237,.033,657,cover)
      f.front(s*.27,-.071,.569,.377,.023,657,paper)
    }
  }
}

function stool(f,v,frame){
  const z=.42
  f.shadow(0,v,.001,.561,.48,.246,.171)
  for(const s of [-1,1]){
    for(const a of [-1,1]){
      f.block(.123*s,v+a*.114,0,.033,.033,z,645,frame)
      f.shadow(.123*s,v+a*.114,.0022,.124,.119,.563,.064)
    }
    f.block(.123*s,v,.141,.029,.222,.022,645,frame)
    f.block(0,v+.114*s,.116,.22,.022,.021,645,frame)
  }
  f.block(0,v,z-.022,.319,.303,.028,645,tone(frame,1.17),.007)
}

// Geometry drawing paper sits on the slope of a tilting desk, clamped to
// a pair of steel ears. The outline is a different elevation per pupil.
function drawingDesk(f,c,unit,p){
  const r=random(unit.seed)
  const stain=tone(c.paint.desk,.819)
  f.shadow(0,-.093,.001,1.304,.724,.218,.221)
  for(const s of [-1,1]){
    const x=s*.367
    f.block(x,-.097,.012,.097,.674,.063,645,stain)
    f.block(x,-.09,.075,.061,.069,.723,645,stain)
    f.rod([x,.137,.739],[x,-.091,.548],.014,646,tin,7)
    f.rod([x,-.398,.907],[x,-.089,.586],.013,646,steel,6)
    f.block(x,-.093,.749,.089,.129,.072,646,tin)
    for(const a of [-1,1])f.block(x,-.097+a*.274,0,.081,.075,.016,644,ink)
  }
  f.block(0,-.073,.251,.737,.049,.043,645,stain)
  const sx=.964,sy=.267
  const board=(u,v,d=0)=>[u,-.117+v*sx+d*sy,.841-v*sy+d*sx]
  const g=schoolFitting(f.api,f.p,f.L)
  const plane=(u,v,z,w,d,m,col)=>{
    g.face(board(u-w*.5,v-d*.5,z),[w,0,0],[0,d*sx,-d*sy],[0,sy,sx],m,col)
  }
  plane(0,0,0,1.063,.731,645,tone(stain,1.121))
  plane(0,0,-.031,1.063,.731,645,tone(stain,.556))
  for(const s of [-1,1]){
    f.face(board(s*.531,-.366,-.033),[0,.732*sx,-.732*sy],[0,.033*sy,.033*sx],[s,0,0],645,stain)
    f.face(board(-.531,s*.365,-.033),[1.062,0,0],[0,.033*sy,.033*sx],[0,s*sx,-s*sy],645,stain)
    plane(s*.281,-.31,.007,.063,.071,646,steel)
  }
  f.block(0,.239,.735,1.063,.014,.028,645,deep)
  if(unit.drop<.33+.67*p.clutter){
    const a=unit.tilt*.34
    plane(a,0,.0013,.872,.62,657,ivory)
    for(const s of [-1,1]){
      plane(a+s*.406,0,.002,.0016,.56,657,tin)
      plane(a,s*.28,.002,.813,.0016,657,tin)
    }
    const nx=Math.floor(2+r()*4),ny=Math.floor(2+r()*3)
    const w=.647/nx,h=.364/ny
    for(let i=0;i<=ny;i++)plane(a,-.187+i*h,.0024,.663,.002,657,ink)
    for(let i=0;i<=nx;i++)plane(a-.323+i*w,0,.0025,.0018,.384,657,ink)
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
      if(r()<.314)continue
      plane(a-.323+(i+.5)*w,-.187+(j+.53)*h,.003,w*.61,h*.624,657,[.307,.342,.351])
      plane(a-.323+(i+.55)*w,-.187+(j+.58)*h,.0036,w*.498,h*.51,657,paper)
    }
    plane(.19,.236,.004,.422,.046,657,[.759,.669,.401])
    plane(.156,.241,.005,.293,.002,657,tin)
  }
  stool(f,.409,tone(stain,.883))
}

function washBench(f,c,unit,p){
  const r=random(unit.seed),stain=tone(c.paint.desk,.848+.249*unit.drop)
  const frame=tone(c.paint.trim,.618)
  f.shadow(0,0,.001,1.797,.632,.247,.232)
  for(const s of [-1,1]){
    const x=s*.607
    for(const d of [-1,1]){
      f.rod([x,d*.176,.01],[x,d*.153,.422],.021,644,frame,7)
      f.rod([x,d*.178,0],[x,d*.176,.051],.025,644,ink,7)
      f.shadow(x,d*.178,.0018,.15,.13,.61,.082)
    }
    f.block(x,0,.384,.046,.404,.041,644,frame)
    f.rod([x,-.166,.152],[x,.166,.152],.017,644,frame,6)
  }
  f.rod([-.609,0,.152],[.609,0,.152],.019,644,frame,6)
  for(let i=-1;i<=1;i++){
    f.block(0,i*.142,.425,1.601,.124,.039,645,tone(stain,1+i*.047),.006)
    for(const x of [-.607,.607])f.top(x,i*.142,.4649,.013,.013,646,steel)
  }
  if(r()<p.clutter*.671){
    const g=placed(f,unit.hand*(.29+r()*.233),.013,unit.tilt)
    const dye=r()<.5?[.246,.371,.48]:cream
    g.block(0,0,.464,.351,.257,.034,651,dye,.015)
    g.block(.004,.006,.498,.343,.253,.023,651,dye,.009)
    for(const s of [-1,1])g.top(s*.135,0,.522,.012,.246,651,tone(dye,.565))
  }
}

export function teachingTables(api,b,c,p){
  for(const unit of b.furniture){
    if(unit.kind==='island')continue
    const f=schoolFitting(api,unit)
    if(unit.kind==='desk')doubleDesk(f,c,b,unit,p)
    else if(unit.kind==='easel')drawingDesk(f,c,unit,p)
    else if(unit.kind==='chair')schoolSeat(f,c,unit,0,0,false,false)
    else if(unit.kind==='bench')washBench(f,c,unit,p)
  }
}

