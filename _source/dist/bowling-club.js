// Small fittings for the different fronts of the bowling club. Measure
// the hire counter against its lease. A two-pair room can only fit the
// ticket window and the small stack of junior shoes.
import {alleyPoint} from './bowling-plan.js'
import {random} from './plan.js'
const {min,max,ceil,floor}=Math
const navy=[.022,.049,.078],white=[.68,.645,.533],steel=[.271,.283,.256]
const deep=[.018,.024,.021],tan=[.381,.161,.048],gold=[.872,.434,.068]
const up=[0,0,1],down=[0,0,-1],front=[0,-1,0],both=[-1,1]

function clothedFloor(g,q,depth,edition){
  const {panel,block}=g
  const paint=[[.236,.175,.109],[.153,.193,.138],[.197,.112,.118],[.13,.124,.236]][edition]
  // Split the carpet at each run of maple, including perpendicular
  // approaches. Leave no coplanar faces or false join across the floor.
  const fields=q.banks.map(b=>{
    const [x,y]=alleyPoint(b,-5.46,-b.w),[u,v]=alleyPoint(b,19.844,b.w)
    return {l:min(x,u),r:max(x,u),a:min(y,v),b:max(y,v)}
  })
  const cuts=[q.left,q.right,...fields.flatMap(a=>[a.l,a.r])].sort((a,b)=>a-b)
  const carpet=(x,X,y,Y)=>{
    if(X-x>.001&&Y-y>.001)panel([x,y,0],[X-x,0,0],[0,Y-y,0],up,paint,908,.573)
  }
  for(let i=1;i<cuts.length;i++){
    const x=cuts[i-1],X=cuts[i]
    let y=0
    for(const a of fields.filter(r=>r.l<X&&r.r>x).sort((a,b)=>a.a-b.a)){
      carpet(x,X,y,a.a)
      y=a.b
    }
    carpet(x,X,y,depth)
  }
  panel([q.left,0,3.72],[q.right-q.left,0,0],[0,depth,0],down,[.517,.496,.461],20,.87)
  for(const [l,a,r,b] of q.lids){
    panel([l,a,2.76],[r-l,0,0],[0,b-a,0],down,[.636,.612,.546],20,.72)
    for(let x=ceil(l/1.2)*1.2;x<r;x+=1.2)block(x,(a+b)*.5,2.74,.017,b-a,.022,steel)
    for(let y=ceil(a/.6)*.6;y<b;y+=.6)block((l+r)*.5,y,2.746,r-l,.019,.016,steel)
    // Dropped fascia visible from a tall approach.
    const edge=(y,z)=>block((l+r)*.5,y,2.753,r-l,.038,z,steel)
    if(a>.3)edge(a+.017,.966)
    if(b<depth-.3)edge(b-.017,.966)
  }
}
function lobby(g,o,paint){
  const {block,label,rod}=g,{x,y,w,d}=o
  const s=o.angle?-1:1
  const b=(u,v,z,a,h,t,col,m=20,r=0)=>block(x+s*u,y+v,z,a,h,t,col,m,r)
  const write=(a,u,v,z,h,c,width)=>label(a,x+s*u,y+v,z,[s,0,0],h,c,width,{emissive:true})
  if(o.type==='lockers'){
    const n=floor(d/.38),step=d/n
    b(-.08,0,.076,.51,d,1.758,navy)
    for(let j=0;j<n;j++)for(const k of [0,1]){
      const y=(j+.5-.5*n)*step,z=.085+k*.862
      b(.191,y,z,.062,step-.012,.851,(j+3*k)%6?paint:steel)
      b(.238,y+.131,z+.347,.026,.025,.139,white)
      for(let i=0;i<3;i++)b(.223,y,z+.684+.027*i,.006,.181,.009,deep)
    }
    write('MEMBERS',.224,0,2.197,.211,white,1.638)
  }else if(o.type==='posters'){
    b(-.357,0,.056,.068,d,2.485,deep)
    const n=max(1,floor(d/1.831))
    for(let j=0;j<n;j++){
      const v=d*((j+.5)/n-.5)
      b(-.27,v,.751,.141,1.243,1.392,steel)
      b(-.188,v,.804,.051,1.143,1.282,white)
      b(-.154,v,.831,.036,1.07,1.027,paint)
      write(j%2?'WINTER':'FAMILY',-.121,v,1.953,.139,navy,.93)
      write(j%2?'LEAGUE':'BOWL',-.121,v,1.698,.112,white,.826)
      write(j%2?'96':'97',-.121,v,1.302,.401,gold,.78)
      write('SATURDAY',-.121,v,.952,.074,white,.933)
    }
  }else{
    b(-.092,0,.142,.367,d-.19,.241,navy)
    b(-.021,0,.372,.671,d-.11,.141,paint,20,.058)
    for(const a of both)b(.017,a*(d*.5-.082),.091,.619,.127,.548,steel,20,.033)
    const n=ceil(d/.693)
    for(let j=0;j<n;j++)
      b(-.291,(d-.331)*((j+.5)/n-.5),.468,.15,(d-.344)/n-.024,.521,paint,20,.067)
    for(const s of both)rod([x+.018,y+s*d*.419,0],[x+.018,y+s*d*.419,.232],.028,steel)
  }
}
function hire(g,o,color,second,p){
  const {block,label,rod}=g,{w,d,x,y}=o
  const s=o.angle?-1:1
  const b=(u,v,z,a,h,t,col,m=20,r=0)=>block(x+s*u,y+v,z,a,h,t,col,m,r)
  const inner=-w*.5+.052,edge=w*.5-.449
  const text=(title,u,v,z,size,ink,w)=>label(title,x+s*u,y+v,z,[s,0,0],size,ink,w,{emissive:true})
  b(inner,0,.004,.091,d,2.697,navy)
  b(edge,0,.046,.71,d-.169,.898,color)
  b(edge,0,.971,.871,d-.064,.082,white,20,.021)
  for(const z of [.072,.715,.907])b(edge+.361,0,z,.026,d-.213,.039,steel)
  const rand=random(o.seed)
  const width=min(d-.2,10.465),bays=max(1,floor(width/.493))
  for(const k of both){
    b(.01,k*(d-.088)*.5,.004,w-.043,.079,2.709,color)
    b(edge+.329,k*(d-.182)*.5,1.053,.078,.073,1.375,steel)
  }
  for(let row=0;row<7;row++)b(inner+.23,0,.29+row*.312,.421,width,.038,steel)
  for(let i=0;i<bays;i++){
    const v=width*((i+.5)/bays-.5)
    for(let j=0;j<6;j++){
      if(rand()>.214+.73*p.density)continue
      const z=.329+j*.312
      for(const k of both){
        if(rand()<.146*p.disorder)continue
        const a=inner+.259+(rand()-.5)*.067,Y=v+k*.094
        const coat=j<2?second:j<4?tan:color
        b(a,Y,z,.311,.143,.024,white)
        b(a-.053,Y,z+.021,.215,.137,.105,coat,20,.033)
        b(a+.072,Y,z+.021,.169,.137,.074,coat)
        b(a-.082,Y,z+.124,.091,.074,.009,deep)
      }
    }
  }
  for(const side of both){
    // A changeable board and stripes continue around the little end
    // panel. The counter can be the first thing seen through the arch.
    const t=y+side*d*.5
    for(const z of [.22,.344,2.171,2.282])block(x,t+side*.009,z,w-.216,.029,.052,white)
    block(x,t+.022*side,1.207,min(1.96,w-.254),.061,.784,navy)
    block(x,t+.057*side,1.256,min(1.83,w-.322),.017,.683,second)
    for(const [name,z,size] of [['SHOES',1.742,.163],['1.50',1.441,.215]])
      label(name,x,t+.07*side,z,[0,side,0],size,white,1.423,{emissive:true})
  }
  b(edge+.229,0,2.31,.255,d-.101,.39,color)
  b(edge+.367,0,2.36,.046,d-.126,.283,navy)
  text(d<4?'HIRE':'SHOE   HIRE',edge+.399,0,2.499,.214,white,min(3.728,d-.325))
  b(edge-.312,0,2.481,.814,d-.157,.181,navy)
  b(edge-.392,0,2.465,.211,d-.394,.016,[1.453,1.416,1.104])
  // Coin tray, a brown register and the rate card, with a narrow slot
  // for the roll of thermal paper.
  b(edge,-.522,1.056,.47,.527,.17,navy,20,.037)
  b(edge-.073,-.522,1.21,.283,.494,.249,tan,20,.036)
  b(edge-.058,-.477,1.451,.017,.234,.018,deep)
  b(edge+.121,-.522,1.219,.136,.356,.021,white)
  b(edge+.254,-.502,1.107,.014,.292,.026,steel)
  b(edge+.151,.306,1.053,.123,.44,.013,navy)
  b(edge+.143,.306,1.067,.034,.409,.279,second)
  text('PAIR',edge+.165,.306,1.294,.051,white,.288)
  text('1.50',edge+.165,.306,1.161,.092,white,.326)
  if(p.clutter>.34&&d>4){
    for(const t of both){
      b(edge+.079,1.304+t*.085,1.054,.29,.138,.028,white)
      b(edge+.067,1.304+t*.085,1.081,.282,.134,.116,second,20,.039)
      b(edge+.156,1.304+t*.085,1.19,.086,.078,.012,deep)
    }
    rod([x+s*(edge+.066),y+1.379,1.214],[x+s*(edge+.188),y+1.533,1.057],.006,white)
  }
}

function cabinet(g,o,color){
  const {label,block,lathe,rod}=g
  const [dx,dy]=o.angle?[0,o.angle===1?-1:1]:[1,0]
  const pt=(d,u,z)=>[o.x+dx*d-dy*u,o.y+dy*d+dx*u,z]
  const bar=(d,u,z,w,depth,h,c)=>block(...pt(d,u,z),dx?depth:w,dx?w:depth,h,c)
  const text=(s,d,u,z,h,c,w)=>label(s,...pt(d,u,z),[dx,dy,0],h,c,w,{emissive:true})
  bar(-.461,0,.013,4.081,.128,2.564,navy)
  bar(-.391,0,.414,3.937,.068,1.892,color)
  for(const s of both)bar(.026,s*1.982,.033,.132,.983,2.541,tan)
  bar(0,0,.013,4.074,1.06,.374,navy)
  bar(0,0,2.292,4.081,1.06,.289,navy)
  bar(0,0,2.239,3.864,.291,.056,[1.628,1.328,.841])
  text('LEAGUE   CHAMPIONS',.541,0,2.446,.149,white,3.61)
  for(const z of [.396,1.231]){
    bar(.044,0,z,3.896,.948,.047,tan)
    bar(.51,0,z,3.887,.032,.049,gold)
  }
  const rand=random(o.seed)
  for(let k=0;k<9;k++){
    const big=k<4,i=big?k:k-4,w=big?.93:.742
    const u=(i-(big?1.5:2))*w,z=big?1.281:.446
    const h=(big?.722:.611)*(.86+.223*rand())
    const brass=rand()>.54?gold:[.802,.772,.614]
    const d=.09+.129*rand()
    bar(d,u,z-.004,.349,.362,.137,navy)
    bar(d+.186,u,z+.018,.218,.014,.088,brass)
    text(String(1988+k),d+.198,u,z+.058,.044,navy,.19)
    lathe(...pt(d,u,z+.132),[[.133,0],[.131,.027],[.054,.043],[.026,h*.236],
      [.119,h*.294],[.151,h*.413],[.167,h*.68],[.174,h*.722],[.163,h*.726],
      [.143,h*.626],[.119,h*.458],[.028,h*.344]],brass,40,14)
    for(const s of both){
      const a=pt(d,u+s*.159,z+.132+h*.606)
      const b=pt(d,u+s*.249,z+.132+h*.688)
      const c=pt(d,u+s*.236,z+.132+h*.488)
      const e=pt(d,u+s*.131,z+.132+h*.335)
      rod(a,b,.012,brass);rod(b,c,.013,brass);rod(c,e,.012,brass)
    }
  }
}

function notice(g,f,index,color,second){
  const {x,y,w,l,h}=f,{label,block,rod}=g
  const side=x-w-l>1.965&&((index&1)||h-x-w<1.965)?-1:1
  if(side<0?x-w-l<1.965:h-x-w<1.965)return
  const centre=x+side*(w+1.072),z=1.636,t=y-.096
  const b=(u,d,v,W,D,H,c)=>block(centre+u,t-d,z+v,W,D,H,c)
  const write=(s,v,size,c,width)=>label(s,centre,t-.101,z+v,front,size,c,width,{emissive:true})
  b(0,.037,-.471,1.538,.081,.942,navy)
  b(0,.08,-.426,1.462,.018,.859,white)
  b(0,.09,.139,1.433,.013,.264,color)
  if(index%3===0){
    write('LEAGUES',.268,.125,white,1.31)
    for(let i=0;i<3;i++){
      b(0,.093,.061-i*.159,1.376,.007,.012,steel)
      write(['THU       18.30','FRI       19.15','SUN       15.00'][i],-.011-i*.159,.079,navy,1.094)
    }
  }else{
    write(index%3===1?'OPEN BOWL':'JUNIOR',.268,.118,white,1.214)
    b(0,.09,-.391,1.431,.013,.501,second)
    write(index%3===1?'2.50':'1.25',-.081,.214,white,1.076)
    write('PER GAME',-.291,.064,white,.911)
  }
  for(const u of both)for(const v of both)
    rod([centre+.743*u,t-.08,z+.441*v],[centre+.743*u,t-.089,z+.441*v],.011,steel,20,6)
}
export function clubFixtures(room,g,[color,second]){
  const c=room.custom,q=c.club
  const {block,label,walls}=g
  walls([.557,.512,.419])
  clothedFloor(g,q,room.depth,room.profile.edition)
  for(const w of room.walls){
    if(w.z>.002||w.Z<.74)continue
    const dx=w.X-w.x,dy=w.Y-w.y
    if(max(dx,dy)<.68)continue
    const x=c.sign*(w.x+w.X)*.5,y=.5*(w.y+w.Y)
    for(const s of both){
      const band=(z,h,paint)=>{
        if(dx>dy)block(x,y+s*(.5*dy+.014),z,dx,.024,h,paint)
        else block(x+s*(.5*dx+.014),y,z,.024,dy,h,paint)
      }
      band(.002,.128,navy)
      if(w.Z<1.86)continue
      band(.87,.148,color);band(1.033,.031,gold);band(1.097,.073,second)
    }
  }
  for(const [index,f] of q.frames.entries()){
    const {x,y,w,height}=f
    notice(g,f,index+c.theme,color,second)
    for(const s of both){
      block(x+s*w,y,0,.071,.249,height+.031,navy)
      block(x+s*(w+.054),y,0,.073,.247,height+.031,steel)
      block(x+s*(w-.018),y,.726,.03,.259,.561,white)
    }
    block(x,y,height-.022,2*w+.084,.282,.067,steel)
    block(x,y,.001,2*w-.026,.159,.012,steel)
    block(x,y-.131,height+.074,1.596,.082,.252,f.label==='EXIT'?[.012,.267,.143]:navy)
    label(f.label,x,y-.179,height+.204,front,.134,white,1.334,{emissive:true})
    block(x,y+.129,height+.074,1.596,.076,.252,navy)
    label(f.label==='TENPIN'?'EXIT':'TENPIN',x,y+.171,height+.204,[0,1,0],.132,white,1.299,{emissive:true})
  }
  if(q.spot){
    const {x,y}=q.spot
    block(x,y,3.292,1.601,.898,.11,steel)
    block(x,y,3.277,1.486,.806,.015,[1.892,1.782,1.552])
    for(const s of both)g.rod([x+s*.694,y,3.361],[x+s*.694,y,3.717],.014,steel)
  }
  for(const {edge,a,b,side} of q.ledges){
    block(edge,(a+b)*.5,1.056,.376,b-a,.053,steel)
    block(edge,(a+b)*.5,2.301,.352,b-a,.067,navy)
    block(edge+.15*side,(a+b)*.5,1.167,.082,b-a,.047,gold)
  }
  for(const o of q.furniture){
    if(o.type==='hire')hire(g,o,color,second,room.profile)
    else if(o.type==='cups')cabinet(g,o,color)
    else lobby(g,o,color)
  }
}
