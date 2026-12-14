// Upholstered lots. Metres, facing -Y. All pieces close on the
// underside because the whole suite can stand on its head.
const sides=[-1,1]
const add=(a,b)=>a.map((v,i)=>v+b[i])
const sub=(a,b)=>a.map((v,i)=>v-b[i])
const mul=(a,k)=>a.map(v=>v*k)
const unit=a=>mul(a,1/(Math.hypot(...a)||1))
const cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X]
const tone=(coat,t)=>[...coat.slice(0,5),coat[5]*t]
const centre=ring=>mul(ring.reduce(add),1/ring.length)
const axisX=[1,0,0],axisY=[0,1,0],axisZ=[0,0,1]

// A ring is counterclockwise when looking from the far end of the
// object. The longer rails need angle-weighted normals to handle the
// change in scale between a piping bead and the cloth beside it.
function upholster(g,rings,coat,axis,ends,band){
  const n=rings[0].length,last=rings.length-1
  const normals=rings.map((row,i)=>row.map((p,j)=>{
    const a=unit(sub(row[(j+1)%n],p)),b=unit(sub(p,row[(j+n-1)%n]))
    const c=unit(sub(rings[Math.min(last,i+1)][j],p))
    const d=unit(sub(p,rings[Math.max(i-1,0)][j]))
    return unit(cross(add(a,b),add(c,d)))
  }))
  for(let i=1;i<=last;i++){
    const [a,b]=[rings[i-1],rings[i]],[A,B]=[normals[i-1],normals[i]]
    for(let j=0;j<n;j++){
      const k=(j+1)%n
      const C=band?band(i,j):coat
      g.quad(a[j],a[k],b[k],b[j],C,[A[j],A[k],B[k],B[j]])
    }
  }
  for(const s of sides){
    const i=s<0?0:last,p=rings[i],N=normals[i],normal=mul(axis,s)
    if(ends==='paired'){
      // Folded seat pads have a concave side profile. Join each
      // station on the back of the pad to the matching front edge.
      for(let j=0;j<n/2-1;j++){
        const a=[j,j+1,n-2-j,n-1-j]
        if(s<0)a.reverse()
        const normals=a.map(k=>unit(add(normal,mul(N[k],.38))))
        g.quad(...a.map(k=>p[k]),coat,normals)
      }
      continue
    }
    const end=ends?.[s<0?0:1]
    const point=end?.point||centre(p),r=end?.round??.287
    const adjusted=N.map(n=>unit(add(normal,mul(n,r))))
    for(let j=0;j<n;j++){
      const a=s<0?(j+1)%n:j,b=s<0?j:(j+1)%n
      g.tri(p[a],p[b],point,end?.coat||coat,[adjusted[a],adjusted[b],normal])
    }
  }
}

const outline=[
  [[-1,-1],[1,-1],[1,1],[-1,1]],
  [[-.89,-1],[.89,-1],[1,-.84],[1,.84],[.89,1],[-.89,1],[-1,.84],[-1,-.84]],
  [[-.871,-.938],[0,-1],[.871,-.938],[.957,-.84],[1,0],[.956,.827],
    [.873,.95],[0,1],[-.873,.95],[-.97,.827],[-1,0],[-.97,-.84]],
  [[-.93,-.9],[-.839,-.959],[-.334,-.994],[0,-1],[.417,-.991],[.863,-.96],
    [.938,-.893],[.982,-.749],[1,0],[.981,.799],[.94,.907],[.811,.964],
    [.446,.987],[0,1],[-.371,.98],[-.866,.949],[-.941,.897],
    [-.984,.765],[-1,0],[-.98,-.781]]
]
const shortCut=[[-.883,1],[.873,1]]
const deepCut=[[-.816,.851],[-.576,.983],[-.047,1],[.614,.982],[.874,.881]]
const boxed=[[-.932,.902],[-.796,.992],[-.622,1],[-.497,.99],
  [.412,.987],[.612,1],[.756,.998],[.907,.912]]

// Rotating the closing faces puts the same sewn cushion on a sofa
// back. The normal of a seat faces up, the normal of a back faces out.
function pad(g,C,centre,size,level,cuts,back=false,coords=null,band=null){
  const [x,y,z]=centre,[w,b,h]=size.map(v=>v*.5)
  const point=coords||((u,d,t)=>back?[x+u*w,y-t*b,z+d*h]:[x+u*w,y+d*b,z+t*h])
  const rings=cuts.map(([t,r])=>outline[level].map(([u,d])=>point(u*r,d*r,t)))
  const caps=sides.map(s=>({point:point(0,0,s),round:.394,coat:s<0?tone(C,.662):C}))
  upholster(g,rings,C,back?[0,-1,0]:axisZ,caps,band)
}

function apron(g,C,x,y,z,w,b,h,lod){
  if(lod===2){g.box([x,y,z+h*.5],[w,b,h],C);return}
  const outline=lod===1?[[-1,.018],[1,.018],[1,h-.016],[-1,h-.016]]:
    [[-.942,0],[.939,0],[.998,.021],[1,h-.021],[.922,h],[-.927,h],[-1,h-.019],[-1,.026]]
  const rail=tone(C,.581)
  const rings=(lod===1?[-1,1]:[-1,-.972,.972,1]).map(u=>
    outline.map(([v,H])=>[x+.5*w*u,y+.5*b*v*(Math.abs(u)===1?.975:1),z+H]))
  upholster(g,rings,C,axisX,null,(i,j)=>j===0?rail:C)
}

// Covered dust cloth is stapled over the hardwood frame. The two
// platform rails are still visible between the four short feet.
function foundation(g,lod,width,depth,leg,rolled){
  const wood=g.paint(rolled?'#9a6541':'#5c3626','wood',0,.724)
  const X=width*.5-.089,Y=depth*.5-.091
  for(const s of sides)for(const e of sides){
    const p=[s*X,e*Y,0]
    if(lod===2)g.rod(p,[p[0],p[1],leg],.039,wood,3)
    else if(rolled&&!lod){
      g.lathe(p,[[0,0],[.031,0],[.041,.019],[.043,.034],[.035,.051],[.036,leg]],wood,6)
    }else g.box([p[0],p[1],leg*.5],[.064,.067,leg],wood)
  }
  if(lod)return
  const dust=g.paint('#2a2723','fabric',0,.581),tack=g.paint('#a39576','steel')
  g.box([0,0,leg+.002],[width-.151,depth-.107,.008],dust)
  // The maker's ticket is stapled seam-side out on the cambric.
  const label=g.paint('#d6d1bc','paper',0,.67),ink=g.paint('#625b52','paper',0,.731)
  const ticket=(x,y,w,b,z,paint)=>{
    const point=(u,d)=>[width*.13+u*.999-d*.044,-.241+d*.999+u*.044,leg-z]
    g.quad(point(x,y),point(x,y+b),point(x+w,y+b),point(x+w,y),paint)
  }
  ticket(-.066,-.036,.132,.072,.0026,label)
  ticket(-.057,-.028,.105,.008,.0031,ink)
  for(let i=0;i<3;i++)ticket(-.055,-.008+i*.011,.099-.013*(i%3),.0025,.0031,ink)
  for(const s of sides){
    const edge=s*(depth*.5-.069)
    g.box([0,edge,leg-.003],[width-.176,.026,.008],wood)
    for(const x of [-.366,-.171,.037,.239,.39]){
      const a=x*width
      g.quad([a-.007,edge-.002,leg-.0073],[a-.007,edge+.002,leg-.0073],
        [a+.006,edge+.002,leg-.0073],[a+.006,edge-.002,leg-.0073],tack)
    }
  }
}

function fourFeet(width,depth,h){
  const cells=[]
  for(const s of sides)for(const f of sides)
    cells.push([s*(width*.5-.089),f*(depth*.5-.091),h*.5,.076,.076,h])
  return cells
}

// The far silhouettes keep their four real feet and the overhanging
// seat fronts. A single closed shell replaces the apron and cushions.
function distantSeat(g,C,lower,upper){
  const ring=([x,a,b,h])=>[[-x,a,h],[x,a,h],[x,b,h],[-x,b,h]]
  const p=ring(lower),q=ring(upper)
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    g.quad(p[i],p[j],q[j],q[i],C)
  }
  g.quad(...p.reverse(),tone(C,.513))
  g.quad(...q,C)
}

// The striped roll folds back over a square upholstered board. Compress
// both ends independently so the turned front panel can carry a welt.
function scrollArm(g,lod,C,s){
  const section=lod===2?[
    [.844,.231],[.973,.255],[1.06,.573],[1.045,.651],[.841,.622]
  ]:lod===1?[
    [.838,.219],[.976,.219],[.982,.478],[1.06,.53],
    [1.052,.64],[.981,.661],[.879,.645],[.836,.599]
  ]:[
    [.847,.229],[.978,.226],[.975,.508],[1.037,.526],
    [1.06,.564],[1.057,.621],[1.04,.652],[.977,.663],[.923,.658],
    [.863,.628],[.838,.581],[.851,.411]
  ]
  if(s>0)section.reverse()
  const cuts=lod?[[-.418,1],[.398,1]]:
    [[-.423,.889],[-.417,.97],[-.411,1],[.283,.99],[.382,.903]]
  const rings=cuts.map(([y,k])=>section.map(([x,h])=>{
    const f=Math.max(0,h-.42)
    return [s*(.925+(x-.925)*k),y,.449+(h-.449)*k+f*(lod?.153:.20)*(y+.288)]
  }))
  const thread=tone(C,.627)
  const ends=lod?null:[{point:[s*.915,-.435,.554],round:.348},{point:[s*.913,.408,.52]}]
  upholster(g,rings,C,axisY,ends,(i,j)=>{
    if(lod)return C
    const k=s===1?(22-j)%12:j
    if(i===2||k===11||k===2)return thread
    return k===10?tone(C,.828):C
  })
}

function scroll(g,lod){
  const C=g.paint('#ffffff','ticking',1)
  const edge=tone(C,.743)
  foundation(g,lod,1.975,.858,.067,true)
  if(lod===2){
    distantSeat(g,edge,[.977,-.43,.44,.067],[.924,-.455,.427,.439])
    distantSeat(g,C,[.926,.157,.455,.293],[.884,.198,.414,.86])
    for(const s of sides)scrollArm(g,lod,C,s)
    return
  }
  apron(g,edge,0,.006,.067,1.968,.872,.226,lod)
  // The head rail carries a single bowed, tailored back. It meets
  // three loose seats with independent front edges and compressed tops.
  const stations=lod?shortCut:[[-.933,.851],[-.81,.983],[.49,1],[.831,.981],[.917,.911]]
  const n=lod?1:2
  pad(g,C,[0,.299,.579],[1.858,.312,.562],n,stations,true,(a,d,t)=>{
    const y=.299-t*.126+.03*d-.021*(1-a*a)*Math.max(0,t)-
      d*Math.max(0,t)*.026-d*Math.max(0,-t)*.009
    const rise=d>0?1-(1-d)**1.32:d
    const width=lod?.912:.929+.039*Math.max(0,d)*(1-Math.max(0,(Math.abs(a)-.87)/.13))
    return [a*width,y,.578+.282*rise+(lod?0:-.009*a*a+.004*a*d*(1-d*d))]
  })
  // The back's sloping corners alone need a fixed end point at the
  // nominal outside face for consistent placement at all three scales.
  if(lod)g.box([0,.432,.303],[1.846,.046,.428],edge)
  else g.box([0,.43,.327],[1.853,.05,.472],edge)
  for(const s of sides)scrollArm(g,lod,C,s)
  for(const s of [-1,0,1]){
    const x=s*.56
    const base=lod?[[-.818,.94],[-.026,1],[.716,.89]]:deepCut
    const col=tone(C,s===0?.957:1)
    pad(g,col,[x,-.125,.364],[.561,.66,.171],n,base,false,(a,d,t)=>{
      const lean=.0037*a*d*(.4-t*t)+.0041*s*d*d
      return [x+a*.28*(1-.025*d*s*s),-.124+d*.331+.006*s*s+.0041*a*s,
        .363+.085*t-.003*d-.002*(1.-s*s)+lean]
    },i=>i===1?tone(col,.876):col)
  }
}

// The solid boxes follow the seat crowns and leave a trough between
// the two arms. Legs remain individual supports when objects interlock.
const settee={
  id:'scroll-settee',kind:'sofa',size:[2.12,.91,.86],mass:61,com:[0,.061,.419],
  cells:[
    ...fourFeet(1.975,.858,.067),
    [0,.006,.2345,1.968,.872,.335],
    [0,-.125,.367,1.683,.66,.162],
    [0,.297,.471,1.866,.316,.55],
    [0,.3015,.746,1.78,.225,.228],
    [-.9505,-.02,.53,.219,.826,.272],
    [.9505,-.02,.53,.219,.826,.272]
  ],
  colors:['#667d76','#8b5639','#75919a','#6c758f','#9d8261','#838969'],
  draw:scroll
}

// Soft leather covers a separate wing pad laid over each arm board.
// The narrow darker band is a turned welt, visible with the seat tipped.
function clubWing(g,lod,C,s){
  const leather=tone(C,.815),piping=tone(C,.549)
  const shape=lod===2?[[.328,.242],[.46,.242],[.495,.586],[.468,.65],[.315,.608]]:
    lod===1?[[.328,.242],[.46,.242],[.474,.528],[.495,.586],[.468,.65],[.315,.608],[.33,.463]]:
    [[.329,.243],[.455,.242],[.469,.31],[.473,.514],[.482,.564],
     [.491,.571],[.495,.582],[.487,.613],[.474,.647],[.403,.657],
     [.352,.639],[.317,.588],[.314,.537],[.335,.462]]
  if(s>0)shape.reverse()
  const profile=lod===2?[[-.421,1],[.384,1]]:
    lod===1?[[-.421,.958],[-.314,1],[.384,.89]]:
    [[-.434,.872],[-.417,.982],[-.348,1],[-.127,.992],[.133,.963],[.339,.913],[.408,.789]]
  const rings=profile.map(([d,q],i)=>shape.map(([x,z])=>{
    const f=Math.max(0,z-.341)
    const fold=lod?0:.014*Math.cos(23*d+66*x)*f
    const width=.406+(x-.406)*q
    return [s*width,d,.391+(z-.391)*q+f*Math.max(0,d+.271)*.225+fold]
  }))
  const ends=lod?null:[{point:[s*.401,-.44,.558],round:.527},{point:[s*.406,.416,.551]}]
  upholster(g,rings,C,axisY,ends,(i,j)=>{
    if(lod)return C
    const k=s===1?(26-j)%14:j
    if(k===4)return piping
    if(k===13)return tone(C,.79)
    if(k===12||k===11)return tone(C,.904)
    return k<4?leather:C
  })
}

function clubChair(g,lod){
  const C=g.paint('#ffffff','leather',1),leather=tone(C,.824)
  foundation(g,lod,.944,.85,.063,false)
  if(lod===2){
    distantSeat(g,leather,[.472,-.439,.417,.063],[.45,-.445,.397,.441])
    distantSeat(g,C,[.452,.138,.445,.311],[.428,.168,.406,.81])
    for(const s of sides)clubWing(g,lod,C,s)
    return
  }
  apron(g,leather,0,-.012,.063,.95,.856,.222,lod)
  const seat=lod?deepCut:[
    [-.932,.902],[-.796,.992],[-.711,1],[-.641,.997],[-.566,.981],
    [.412,.987],[.562,.993],[.621,1],[.696,.987],[.907,.912]
  ]
  pad(g,C,[0,-.119,.36],[.668,.652,.179],lod?1:2,seat,false,(u,d,t)=>{
    const pull=.0037*Math.cos(u*11.81+d*7.7+t*.96)*t*d*u
    return [u*(.334-.009*d),-.119+.326*d+(lod?0:.0021*u*d),
      .357+.09*t-.014*d+.003*u*d+pull]
  },i=>!lod&&(i===3||i===7)?tone(C,.53):C)
  pad(g,C,[0,.28,.571],[.887,.274,.478],lod?1:3,deepCut,true,
    (u,h,t)=>[u*(.441+.016*h),.281-.125*t+.048*h-.022*u*u,.569+.241*(h>0?1-(1-h)**1.24:h)-(lod?0:.006*u*u)])
  // A fixed back board meets the low rail, leaving the central upper
  // seam visible from behind. The flap is held by two corner tacks.
  g.box([0,lod?.381:.3802,.387],[.903,.128,.608],leather,lod?0:.019)
  if(!lod){
    g.box([0,.444,.251],[.789,.002,.006],tone(C,.462))
    for(const s of sides){
      const x=.389*s
      g.rod([x,.441,.246],[x,.445,.246],.007,g.paint('#867051','steel'),5)
    }
  }
  for(const s of sides)clubWing(g,lod,C,s)
}

const club={
  id:'chestnut-club',kind:'armchair',size:[.99,.89,.81],mass:39,com:[0,.042,.376],
  cells:[
    ...fourFeet(.944,.85,.063),
    [0,-.012,.2225,.95,.856,.319],
    [0,-.119,.36,.698,.652,.179],
    [0,.288,.389,.914,.314,.604],
    [0,.2855,.691,.87,.235,.238],
    [-.408,-.0145,.519,.174,.817,.282],
    [.408,-.0145,.519,.174,.817,.282]
  ],
  colors:['#86472e','#47272a','#90523c','#4b5553','#2e353c','#b36a4a'],
  draw:clubChair
}

// Loose seats and scatter cushions have distinct centres of mass,
// closure seams and edge profiles. The welt is part of the shell,
// so a turned cushion keeps its trim on the underside.
function seatPad(g,lod){
  const C=g.paint('#ffffff','damask',1)
  const cuts=lod===0?boxed:lod===1?deepCut:[[-.861,.922],[.035,1],[.84,.889]]
  const n=lod===0?3:lod===1?2:1
  const bands=[1,.94,.71,.982,.764,.816,.692,.971]
  const point=(u,d,t)=>[u*.32,d*.29,.0695+.0695*t+.0031*Math.cos(17.4*u+1.53)*d*d*(1.-t*t)]
  pad(g,C,[0,0,.0695],[.64,.58,.139],n,cuts,false,point,(i,j)=>tone(C,lod?.94:bands[i]))
  if(lod)return
  const brass=g.paint('#ad885a','steel'),edge=g.paint('#222021','fabric')
  // Zipper follows the creased rear panel between the welts.
  const path=outline[n].slice(11,16)
  const seam=(k,t)=>{
    const [u,d]=path[Math.floor(k)],[v,e]=path[Math.ceil(k)]
    const a=point(u*.9887,d*.9887,t),b=point(v*.9887,e*.9887,t)
    return add([0,.0007,0],add(a,mul(sub(b,a),k%1)))
  }
  for(const t of [-.095,-.038])for(let i=0;i<4;i++){
    const a=i===0?.34:i,b=i===3?3.62:i+1
    g.quad(seam(b,t),seam(b,t+.042),seam(a,t+.042),seam(a,t),edge)
  }
  const [x,y,z]=seam(3.43,-.049)
  g.box([x,y+.001,z-.006],[.009,.003,.017],brass,.001)
  g.box([x,y,z],[.013,.0034,.006],brass)
}

function scatterPad(g,lod){
  const C=g.paint('#ffffff','tartan',1)
  const welt=g.paint('#ede0bf','fabric',.389)
  const cord=g.paint('#956243','leather',.46)
  const cuts=lod===2?[[-1,.31],[-.53,.843],[0,1],[.61,.801],[1,.31]]:
    lod===1?[[-1,.239],[-.609,.793],[0,1],[.644,.781],[1,.223]]:
    [[-1,.227],[-.764,.663],[-.419,.869],[-.074,.968],[-.012,1],
     [.042,.996],[.124,.964],[.393,.871],[.733,.666],[1,.211]]
  const n=lod===2?1:lod===1?2:3
  const rings=cuts.map(([t,r])=>outline[n].map(([u,d])=>{
    const f=u*d
    const stretch=lod===2?1:1.+.027*f*f
    const wrinkle=.013*(Math.cos(14.98*d+3.517*u)+.281*Math.cos(17.41*u))
    const z=.0785+.0785*t+(.018*u*d+wrinkle)*(1.-t*t)*f*f
    return [.215*u*r*(u*d===0?1:stretch),.215*d*r*(u*d===0?1:stretch),z]
  }))
  const ends=sides.map(s=>({point:[0,0,.0785+s*.062],round:.016}))
  upholster(g,rings,C,axisZ,ends,i=>!lod&&(i===4||i===5)?welt:C)
  if(lod)return
  for(const z of [.015,.137]){
    g.lathe([0,0,z],[[0,0],[.012,0],[.013,.002],[.011,.005],[0,.006]],cord,8)
  }
}

const boxPad={
  id:'cushion-box',kind:'cushion',size:[.64,.58,.139],mass:2.86,com:[0,0,.0695],
  cells:[
    [0,0,.0695,.58,.518,.139],
    [0,0,.0695,.64,.484,.104],
    [0,0,.0695,.552,.58,.098]
  ],
  colors:['#745651','#989570','#3c5a54','#9a7660','#455560','#765e73'],draw:seatPad
}
const scatter={
  id:'cushion-scatter',kind:'cushion',size:[.43,.43,.157],mass:.72,com:[0,0,.0785],
  cells:[
    [0,0,.0785,.242,.244,.157],
    [0,0,.0785,.338,.346,.099],
    [0,0,.0785,.43,.338,.058],
    [0,0,.0785,.366,.43,.056]
  ],
  colors:['#978d62','#8b3634','#263f4c','#795157','#3b5342','#8f775f'],draw:scatterPad
}

// Timber members laid along the Y/Z silhouette of the day bed, with
// full-width crosspieces and two independent runners on the ground.
function timber(g,x,a,b,w,t,C){
  const y=b[0]-a[0],z=b[1]-a[1]
  g.box([x,a[0]+y*.5,a[1]+z*.5],[w,t,Math.hypot(y,z)],C,0,[-Math.atan2(y,z),0,0])
}

function futonBack(g,lod,C){
  if(lod===2){
    timber(g,0,[.141,.324],[.298,.737],1.392,.185,C)
    return
  }
  const shape=lod?[[.181,.305],[.241,.329],[.38,.714],[.362,.766],
    [.223,.75],[.061,.406],[.067,.35]]:
    [[.113,.302],[.206,.295],[.249,.348],[.38,.701],
     [.388,.759],[.362,.773],[.299,.773],[.234,.754],[.202,.697],
     [.191,.628],[.16,.551],[.137,.489],[.091,.397],[.082,.344]]
  const U=lod?[-.997,-.81,.81,.997]:
    [-1,-.972,-.86,-.691,-.654,-.603,-.219,-.047,0,.048,.224,.599,.654,.7,.881,.972,1]
  const rings=U.map(u=>{
    const f=Math.abs(u),outer=Math.min(1,Math.max(0,(f-.911)*11.24))
    const fold=Math.abs(f-.654)
    const tuck=lod?0:Math.exp(-Math.min(f*f,fold*fold)*1431.)
    return shape.map(([d,h],i)=>{
      const pinch=i>9&&i<13?Math.pow(1-Math.abs(11-i)/2,1.8)*tuck:0
      const round=.015*outer
      const q=1.-.129*outer
      const bob=.0038*Math.sin(u*11.463)*Math.min(1,Math.abs(h-.55)*4.1)
      return [u*(.686+.016*Math.abs(h-.548)*3.54),
        .257+(d-.257)*q-.016*(1.-f*f)+.043*pinch+round,
        .55+(h-.55)*q+bob-.021*pinch+.003]
    })
  })
  const pin=tone(C,.621)
  const ends=lod?null:[{point:[-.706,.258,.562]},{point:[.706,.258,.562]}]
  upholster(g,rings,C,axisX,ends,(i,j)=>!lod&&j===5?tone(C,.779):C)
  if(lod)return
  // Three dark tie cords hold the stitched tufts in the cotton roll.
  for(const u of [-.654,0,.654]){
    const x=u*.686,d=.16-.016*(1-u*u)
    const tie=g.paint('#695540','fabric')
    g.rod([x-.021,d,.549],[x+.018,d,.547],.0034,tie,4)
    g.rod([x,d,.55],[x+.004,d+.004,.487],.0024,tie,4)
    g.rod([x-.004,d-.001,.55],[x-.009,d-.002,.508],.0029,pin,4)
  }
}

function futonSeat(g,lod,C){
  if(lod===2){
    distantSeat(g,C,[.71,-.432,.16,.185],[.639,-.45,.146,.414])
    return
  }
  const shape=[[-.846,.937],[-.591,.986],[-.041,1],[.614,.982],[.874,.881]]
  pad(g,C,[0,-.137,.306],[1.42,.626,.241],lod?1:2,lod?shortCut:shape,false,
    (u,d,t)=>[.71*u,-.137+.313*d,t<0?.185+.121*Math.max(0,1.+1.224*t):
      .306+.121*t-.013*d-.015*u*u*(1.-d*d)-.011*t*d*d])
  if(lod)return
  const strap=g.paint('#876c55','fabric'),wrap=tone(C,.79)
  for(const s of sides){
    const x=.243*s
    timber(g,x,[-.437,.182],[-.447,.311],.016,.003,strap)
    g.box([x,-.436,.143],[.018,.003,.08],wrap)
    g.box([x,-.438,.122],[.019,.002,.025],strap)
    g.rod([x-.027,-.446,.313],[x+.021,-.446,.312],.0032,strap,5)
  }
}

function futon(g,lod){
  const C=g.paint('#fffaf0','fabric',1)
  const birch=g.paint('#c39262','wood'),tack=g.paint('#7c7464','steel')
  for(const s of sides)g.box([s*.457,.006,.062],[.04,.762,.124],birch)
  g.box([0,-.406,.144],[1.417,.058,.081],birch)
  if(lod===2){
    g.box([0,-.116,.148],[1.393,.609,.067],birch)
    g.box([0,.418,.73],[.998,.064,.1],birch)
    for(const s of sides){
      const x=.454*s
      g.quad([x-.03,.21,.139],[x-.03,.441,.759],[x+.03,.441,.759],[x+.03,.21,.139],birch)
      const l=.48*s,p=[[l,.16,.139],[l,.21,.139],[l,.441,.759],[l,.391,.759]]
      g.quad(...(s>0?p:p.reverse()),birch)
    }
  }else{
    g.box([0,.161,.144],[1.405,.053,.079],birch)
    if(lod)g.box([0,-.113,.164],[1.382,.531,.036],birch)
    else for(let j=0;j<8;j++){
      const x=(j-3.5)*.177
      g.box([x,-.117,.174],[.139,.526,.023],tone(birch,.75+(j%3)*.07))
    }
    for(const s of sides){
      timber(g,s*.454,[.185,.137],[.421,.769],.059,.049,birch)
      if(!lod)for(const d of [-.401,.144]){
        const x=s*(d<0?.662:.705)
        if(d<0)g.rod([x,-.435,.141],[x,-.441,.141],.0067,tack,6)
        else g.rod([x-s*.003,d,.14],[x,d,.14],.006,tack,6)
      }
    }
    g.box([0,.428,.765],[.961,.044,.03],birch)
    g.box([0,.323,.528],[.854,.036,.078],birch,0,[-.357,0,0])
  }
  futonSeat(g,lod,C)
  futonBack(g,lod,C)
}

const foldout={
  id:'futon-bench',kind:'sofa',size:[1.42,.9,.78],mass:34,com:[0,.033,.357],
  cells:[
    [-.457,.006,.062,.04,.762,.124],
    [.457,.006,.062,.04,.762,.124],
    [0,-.123,.144,1.417,.624,.081],
    [0,-.1235,.29,1.376,.583,.212],
    [0,-.396,.295,1.26,.108,.202],
    [0,-.135,.3505,.97,.51,.153],
    [0,-.1175,.292,1.42,.339,.138],
    [0,.2025,.451,1.384,.219,.294],
    [0,.2875,.635,1.354,.185,.242],
    [0,.4105,.731,.998,.079,.098]
  ],
  colors:['#dacdb7','#a18e76','#9b6e4c','#5a7c7a','#7f6160','#a0a698'],
  draw:futon
}

// Steam-bent birch rails. Use the tangent of the bend, rather than a
// separate rotated box at every station. The outer and inner laminations
// stay continuous through the curve along the foot and wrist.
function lamination(g,x,path,w,t,C,lod){
  const sections=path.map(([d,h],i)=>{
    const [a,b]=path[Math.max(0,i-1)], [u,v]=path[Math.min(path.length-1,i+1)]
    const l=Math.hypot(u-a,v-b)
    const n=[0,(v-b)/l,(a-u)/l]
    const positions=outline[0].map(([q,r])=>[x+q*w*.5,d+n[1]*t*.5*r,h+n[2]*t*.5*r])
    return {positions,n}
  })
  const edge=tone(C,.804)
  for(let i=1;i<path.length;i++){
    const {positions:p,n}=sections[i-1],{positions:q,n:m}=sections[i]
    for(let j=0;j<4;j++){
      if(lod===2&&j!==2&&j!==(x>0?1:3))continue
      const k=(j+1)%4,s=j===0||j===3?-1:1
      const a=mul(j%2?axisX:n,s),b=mul(j%2?axisX:m,s)
      g.quad(p[j],p[k],q[k],q[j],j%2?edge:C,[a,a,b,b])
    }
  }
  if(lod===2)return
  g.quad(...sections[0].positions.slice().reverse(),edge)
  g.quad(...sections.at(-1).positions,edge)
}

function cantilever(g,lod,C,s){
  const path=lod===2?[[.435,.013],[-.356,.013],[-.397,.081],[-.394,.512],
    [-.321,.568],[.154,.611],[.28,.646]]:
    lod===1?[[.435,.013],[-.265,.013],[-.356,.037],[-.397,.112],[-.391,.506],
      [-.343,.566],[-.228,.581],[.167,.611],[.28,.646]]:
    [[.435,.013],[-.257,.013],[-.299,.014],[-.342,.021],[-.376,.043],
     [-.394,.081],[-.397,.126],[-.394,.467],[-.389,.506],[-.371,.543],
     [-.34,.565],[-.297,.575],[-.228,.581],[.106,.605],[.19,.616],[.248,.632],[.28,.646]]
  lamination(g,s*.3075,path,lod?.055:.053,.026,C,lod)
  if(lod===2)return
  // The thinner shell rail is fastened to each arm at two points.
  const inside=lod?[[ -.409,.331],[.12,.279],[.369,.911]]:
    [[-.407,.334],[-.241,.321],[.065,.283],[.107,.282],
      [.144,.297],[.172,.338],[.194,.431],[.366,.904]]
  lamination(g,s*.258,inside,.059,.02,C,lod)
  if(lod)return
  const steel=g.paint('#a69b88','steel')
  for(const [d,z] of [[-.395,.337],[.264,.639]]){
    g.rod([s*.328,d,z],[s*.335,d,z],.0078,steel,6)
  }
}

function quilt(g,lod,C){
  if(lod===2){
    g.box([0,-.153,.366],[.557,.564,.106],C)
    timber(g,0,[.085,.367],[.313,.901],.557,.092,C)
    return
  }
  const profile=lod?[
    [-.435,.376],[.076,.295],[.153,.333],[.321,.823],[.36,.903],
    [.302,.918],[.244,.84],[.081,.422],[.025,.388],[-.427,.423]
  ]:[
    [-.435,.388],[-.424,.359],[-.394,.345],[.084,.294],[.134,.304],
    [.159,.338],[.181,.419],[.33,.827],[.347,.896],[.316,.926],
    [.269,.892],[.247,.829],[.087,.426],[.073,.407],[.023,.39],
    [-.244,.436],[-.388,.441],[-.427,.42]
  ]
  const width=lod?[-1,0,1]:[-1,-.974,-.788,-.603,-.4,-.199,0,.199,.4,.603,.788,.974,1]
  const rings=width.map(u=>profile.map(([d,h],i)=>{
    const seam=i>9&&!lod?Math.sin(7.854*u)**8:0
    const roll=Math.max(0,Math.abs(u)-.953)*.303
    const lift=i>9?.012*seam+roll:0
    const round=i<3?.377*roll:0
    const v=i>9&&i<14?lift:0
    return [.28*u,d+round+v,h-(i>13?lift:0)]
  }))
  const back=tone(C,.543)
  upholster(g,rings,C,axisX,'paired',(i,j)=>j<(lod?4:9)?back:C)
  if(lod)return
  // The quilting thread sits at the bottom of each depressed channel.
  const seam=tone(C,.487)
  for(const i of [3,5,7,9])for(let j=16;j>11;j--){
    const a=rings[i][j],b=rings[i][j-1]
    const n=mul(unit(cross(axisX,sub(b,a))),.0008)
    const p=(u,s)=>add(add(u,n),[.0015*s,0,0])
    g.quad(p(a,-1),p(a,1),p(b,1),p(b,-1),seam)
  }
}

function bowChair(g,lod){
  const birch=g.paint('#cd9e74','wood')
  const cover=g.paint('#ffffff','fabric',1)
  for(const s of sides)cantilever(g,lod,birch,s)
  g.box([0,.414,.015],[.603,.042,.022],birch)
  if(lod!==2)g.box([0,-.382,.322],[.611,.031,.023],birch)
  quilt(g,lod,cover)
  if(lod===2)g.box([0,.297,.899],[.553,.139,.162],cover)
  else{
    const C=tone(cover,.967)
    pad(g,C,[0,.297,.899],[.55,.137,.162],1,lod?shortCut:deepCut,true,
      (u,d,t)=>[.275*u,.292+.032*d-.068*t,.899+.081*d])
    if(!lod)for(const s of sides)
      timber(g,s*.178,[.311,.778],[.369,.94],.052,.005,tone(cover,.611))
  }
}

const lounger={
  id:'bow-lounger',kind:'armchair',size:[.67,.87,.98],mass:9.1,com:[0,.016,.43],
  cells:[
    [-.3075,.047,.013,.055,.776,.026],
    [.3075,.047,.013,.055,.776,.026],
    [0,.414,.015,.609,.042,.022],
    [-.3075,-.374,.3005,.055,.074,.513],
    [.3075,-.374,.3005,.055,.074,.513],
    [-.3075,-.0105,.59,.055,.585,.094],
    [.3075,-.0105,.59,.055,.585,.094],
    [0,-.134,.367,.56,.602,.16],
    // Follow the raked back up to the head roll. A deep step here
    // would leave an invisible shelf able to support small books.
    [0,.1525,.468,.56,.123,.108],
    [0,.199,.5845,.56,.136,.133],
    [0,.246,.705,.56,.134,.128],
    [0,.286,.822,.56,.15,.14],
    [0,.3045,.9335,.55,.151,.093]
  ],
  colors:['#d9cdb5','#2c444d','#904832','#3d5137','#95693e','#486388','#847167'],
  draw:bowChair
}

export const loungeLots=[settee,club,boxPad,scatter,foldout,lounger]
