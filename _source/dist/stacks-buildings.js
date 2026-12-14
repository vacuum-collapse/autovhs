import {riverdaleMark} from './stacks-mark.js'
import {foliage} from './plants.js'
import {linkRail} from './stacks-shell.js'
const {abs,min,max,sin,cos,hypot,PI,round,floor,ceil}=Math
const pair=[-1,1]
const down=[0,0,-1],up=[0,0,1]
const raw=[.436,.412,.357],concrete=[.556,.541,.498],chalk=[.774,.758,.721]
const brick=[.467,.323,.187],silt=[.254,.207,.173],stone=[.354,.332,.291]
const blue=[.071,.177,.198],grey=[.254,.247,.221],iron=[.076,.077,.062]
const black=[.018,.021,.022],smoke=[.036,.051,.056],metal=[.617,.643,.663]
const zinc=[.367,.397,.407],oak=[.261,.119,.057],bark=[.103,.057,.033]
const unit=([x,y,z])=>{const f=1/(hypot(x,y,z)||1);return [x*f,y*f,z*f]}
const lip=(q,u,v)=>.726+.274*min(1,min(min(u,1-u),min(v,1-v))/.137)

function bank(g,q){
  const w=q.length,h=q.top-q.z,full=q.finish==='balcony',door=q.finish==='entrance'
  const {block,glaze,rod,palette:P}=g
  const sill=full?.761:door?.087:.133
  const lintel=full?.264:.133
  const height=h-sill-lintel,z=sill+height*.5
  const count=door?1:max(2,round(w/(full?1.433:1.739)))
  const pitch=w/count
  const dye=door?zinc:smoke
  block(0,0,sill*.5,w,.176,sill,full?concrete:dye,full?765:771)
  block(0,0,h-lintel*.5,w,.164,lintel,full?raw:dye,full?765:771)
  block(0,0,sill-.009,w+.008,.221,.038,metal,43)
  for(let i=0;i<=count;i++){
    const x=-w*.5+i*pitch
    block(x,0,z,.061,.159,height+.027,dye,771)
    block(x,-.073,z,.039,.037,height-.03,black,771)
    block(x, .073,z,.039,.037,height-.03,black,771)
    if(i===count)continue
    const a=x+pitch*.5
    glaze(a,0,z,pitch-.043,height)
    block(a,0,h-lintel-.013,pitch-.03,.123,.026,black,771)
    if(full||q.finish==='storefront'){
      block(a,0,sill+.237,pitch-.011,.091,.028,dye,771)
      if((i+g.c.mode)%4===1&&full){
        block(a,.064,h-.685,pitch-.051,.047,.481,P.cream,40)
        block(a,.064,h-.939,pitch-.061,.036,.027,smoke,771)
      }
    }
  }
  if(full){
    rod([-w*.5,.135,.974],[w*.5,.135,.974],.036,oak,242,10)
    for(let i=1;i<count;i++){
      const x=-w*.5+i*pitch
      rod([x,.07,.927],[x,.13,.966],.013,zinc,43,6)
    }
  }else if(!door){
    block(0,0,sill+height*.789,w,.081,.038,dye,771)
    if(q.finish==='high')block(0,.109,sill+.023,w,.129,.054,P.oak,242)
  }
}

function doorLeaves(g,clear){
  const {block,glaze,palette:P}=g
  const h=2.23
  block(0,0,h+.053,2.104,.168,.126,iron,771)
  block(0,0,h+.303,2.109,.147,.374,blue,772)
  const h0=h+.49,gap=clear-h0
  block(0,0,h0+.011,2.104,.194,.038,metal,43)
  block(0,0,h+.136,2.104,.192,.025,zinc,43)
  g.card(0,-.075,h+.306,2.089,.31,blue,772)
  g.label('NORTHGATE',-.063,-.077,h+.362,.106,P.ivory,1.203,{tracking:.17})
  g.label('BRANCH LIBRARY',-.063,-.077,h+.237,.065,P.ivory,1.222,{tracking:.286,font:'regular'})
  riverdaleMark(g,-.846,-.077,h+.289,.248,P.ivory)
  g.card(-.703,-.077,h+.303,.006,.229,P.ivory)
  for(const s of pair)for(const d of pair)g.screw(s*.987,-.078,h+.302+d*.117,.0056)
  // Outer timber and aluminium frame and the old glazed transom above
  // the insert. The spring arms remain attached on open leaves.
  block(0,0,clear-.041,2.105,.171,.082,iron,771)
  if(gap>.099)for(const s of pair){
    const U=s*.524,m=h0+gap*.5
    g.glaze(U,0,m-.009,1.029,gap-.033)
    block(s*1.04,0,m,.084,.173,gap,zinc,43)
    block(s*.016,0,m,.031,.119,gap,zinc,43)
    block(U,0,h0+.026,1.073,.099,.037,black,44)
  }
  g.spot(0,-.042,.002,2.561,.419)
  for(const s of pair){
    const leaf=g.rel(1.047*s,0,0,-s*1.231)
    const x=-s*.493
    for(const j of pair)leaf.block(x+j*.474,0,h*.5,.047,.073,h,metal,43)
    leaf.block(x,0,.094,.938,.075,.187,zinc,43)
    leaf.block(x,0,h-.039,.938,.075,.079,zinc,43)
    leaf.glaze(x,.004,h*.5+.074,.947,h-.248)
    leaf.block(x,0,1.082,.933,.035,.046,smoke,771)
    for(const t of pair){
      const U=x-s*.368
      leaf.rod([U,.098*t,.901],[U,.098*t,1.263],.014,P.nickel,43,10)
      for(const z of [.918,1.247]){
        leaf.rod([U,.098*t,z],[U,.006*t,z],.013,P.nickel,43,8)
        leaf.block(U,.018*t,z,.081,.022,.051,zinc,43)
      }
    }
    leaf.block(x+s*.369,0,h-.067,.218,.113,.091,iron,771)
    leaf.block(x-s*.376,-.029,h*.5,.087,.013,.484,zinc,43)
    leaf.card(x-s*.376,-.037,1.105,.071,.194,blue,772)
    for(const [j,l] of ['P','U','L','L'].entries())leaf.label(l,x-s*.376,-.039,1.165-j*.042,.03,P.ivory,.047)
    const A=leaf.p(x+s*.312,-.04,h-.018)
    const B=[1.149*s,-.253,h+.014]
    g.rod([A[0]-g.X,A[1]-g.Y,h-.018],B,.012,iron,43,7)
    g.rod(B,[.912*s,-.093,h+.034],.013,zinc,43,7)
    g.rod(B,[B[0],B[1],h+.041],.022,black,43,8)
    block(.913*s,-.089,h+.036,.123,.066,.056,zinc,43)
    const C=.996*s
    g.spot(C,0,.002,.318,.437)
    g.block(C,0,.012,.162,.237,.024,iron,771)
    g.block(C,-.004,.022,.146,.204,.014,zinc,43)
    for(const z of [.181,.992,2.096])leaf.block(.008*s,0,z,.073,.092,.091,zinc,43)
    block(1.038*s,.049,1.18,.093,.132,2.36,zinc,43)
  }
  block(0,0,.008,2.102,.267,.016,metal,43)
  for(let i=0;i<5;i++)g.rect(0,.045*i-.09,.018,1.912,.017,smoke)
  g.rect(0,.831,.003,2.159,1.41,grey,776)
  for(const s of pair){
    block(1.071*s,.831,.009,.016,1.397,.017,zinc,43)
    block(0,.831+.702*s,.009,2.151,.017,.017,zinc,43)
  }
  // An enamel hours notice, mounted to the fixed glass beside the right door.
  const board=g.rel(1.548*g.c.sign,-.044,1.476)
  board.block(0,0,0,.548,.036,.568,metal,43)
  for(const s of pair)for(const d of pair){
    const U=.232*s,Z=.248*d
    board.rod([U,.013,Z],[U,.061,Z],.011,zinc,43,7)
    board.screw(U,-.024,Z,.0056)
    board.disc(U,.063,Z,.019,zinc,43,8)
  }
  board.card(0,-.021,0,.527,.544,P.ivory)
  board.card(0,-.022,.195,.526,.148,blue,772)
  riverdaleMark(board,-.179,-.024,.188,.133,P.ivory)
  board.label('RIVERDALE',.06,-.024,.216,.041,P.ivory,.339,{tracking:.15})
  board.label('BOROUGH LIBRARIES',.06,-.024,.165,.027,P.ivory,.337,{tracking:.08})
  board.label('Opening hours',0,-.024,.061,.041,blue,.427,{font:'serif',tracking:.067})
  const schedule=[['MONDAY','9.30 – 7.30'],['TUESDAY','9.30 – 5.30'],['WEDNESDAY','CLOSED'],
    ['THURSDAY','9.30 – 7.30'],['FRIDAY','9.30 – 5.30'],['SATURDAY','9.30 – 4.00']]
  for(const [i,row] of schedule.entries())for(const [j,t] of row.entries()){
    board.label(t,j?.126:-.123,-.024,-.016-i*.038,.018,P.ink,.203,{tracking:.084})
  }
}

function shutter(g,q){
  const {palette:P,block,rod}=g,w=q.length,H=q.top-q.z
  const h=min(2.396,H-.342),W=min(2.719,w-.918),u=.116*w*g.c.sign
  g.panel(0,0,H*.5,w,H,brick,766,.44,lip)
  g.panel(u,-.033,h*.5,W,h,iron,771,.29)
  const n=round(h/.076),pitch=h/n
  for(let i=0;i<n;i++){
    const z=(i+.5)*pitch
    g.panel(u,-.041,z,W-.03,pitch-.002,grey,772,.5)
    g.card(u,-.048,z+.031,W,.009,zinc,43)
  }
  for(const s of pair){
    const x=u+s*W*.5
    block(x,-.081,h*.5,.083,.162,h,smoke,771)
    block(x,-.173,h*.5,.053,.041,h,zinc,43)
    block(x,-.278,.244,.134,.093,.484,blue,772)
    rod([x,-.319,.423],[x,-.327,.537],.041,P.brass,31,9)
  }
  block(u,-.111,h+.127,W+.237,.293,.277,P.rail,772)
  g.label('SERVICE ENTRANCE',u,-.259,h+.118,.088,P.ivory,1.526,{tracking:.107})
  block(u,-.107,.046,W,.141,.083,black,771)
  const sign=g.rel(u,-.069,1.391)
  sign.block(0,0,0,.741,.037,.339,chalk,772)
  for(const [i,t] of ['KEEP','CLEAR'].entries())sign.label(t,0,-.022,.078-.153*i,.113,blue,.56)
  for(const s of pair)g.rect(u+s*(.5*W+.074),-1.42,.004,.052,2.711,P.trim,772)
  // The return casing is visible from the newspaper stand. The hood
  // projects above the internal stop and both runners meet the sill.
  const inside=g.rel(0,.106,0,PI)
  inside.panel(0,0,H*.5,w,H,brick,766,.373,lip)
  inside.panel(-u,-.044,h*.5,W-.052,h-.026,zinc,775,.443,lip)
  inside.block(-u,-.106,h+.117,W+.217,.224,.288,raw,772)
  inside.block(-u,-.228,h+.206,W+.234,.084,.032,grey,771)
  inside.block(-u,-.063,.043,W,.107,.086,black,44)
  for(const s of pair){
    inside.block(-u+s*W*.5,-.076,h*.5,.087,.164,h,grey,771)
    inside.block(-u+s*(W*.5-.036),-.161,h*.5,.027,.02,h,metal,43)
  }
  const plate=inside.rel(-u,-.059,1.46)
  plate.block(0,0,0,.639,.046,.183,smoke,772)
  plate.label('DELIVERIES',0,-.026,0,.058,P.ivory,.551,{tracking:.126})
}

function basin(g,w){
  const {block,palette:P}=g
  g.spot(0,0,.003,w+.401,1.674)
  block(0,0,.326,w,.976,.652,brick,766)
  block(0,0,.651,w+.047,1.037,.091,concrete,765)
  g.rect(0,0,.698,w-.113,.899,bark,20)
  const n=max(1,floor(w/.395))
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    foliage(g.api,...g.p(u,.143*cos(i),.695),{kind:i%2?'calathea':'cane',
      seed:g.c.shelfSeed+i,height:.381+.1*cos(i*24.),spread:.593,detail:0,occlusion:.39})
  }

}

// Steel trusses run under separate panes of dirty Georgian wired glass.
// Build an actual gable over each end, including the returned fascia.
function monitor(g,x1,x2,y0,y1,z,top){
  const {profile,block,rod,palette:P}=g
  const width=x2-x1,depth=y1-y0,X=.5*(x1+x2),Y=.5*(y0+y1)
  const panels=max(4,round(depth/2.677)),sheets=max(4,round(width*.37))
  const brightness=.859+.338*profile.lighting
  const ambient=[brightness*.879,brightness*.963,brightness]
  for(const s of pair){
    const U=X+s*width*.5
    for(let j=0;j<panels;j++){
      const y=y0+depth*j/panels,Y=y0+depth*(j+1)/panels
      const N=unit([s*(z-top),0,-width*.5])
      g.surface([U,y,z],[U,Y,z],[X,y,top],[X,Y,top],N,770,chalk,2.11,null,null,ambient)
    }
    for(let j=0;j<=sheets;j++){
      const t=j/sheets,u=X+(U-X)*t,h=top+(z-top)*t
      block(u,Y,h-.061,.052,depth,.176,chalk,772)
    }
    for(const y of [y0,y1]){
      g.surface([X,y,z],[U,y,z],[X,y,top],[U,y,z],[0,y===y0?1:-1,0],765,concrete,.739,lip)
    }
    for(let i=0;i<=panels;i++){
      const y=y0+depth*i/panels
      rod([U,y,z-.132],[X,y,top-.153],.078,chalk,772,7)
      rod([U,y,z-.29],[X,y,z-.29],.063,chalk,772,7)
      for(let j=0;j<4;j++){
        const a=j/4,b=(j+1)/4,t=j%2?a:b
        const base=X+(U-X)*(j%2?b:a)
        const end=X+(U-X)*t,h=top+(z-top)*t
        rod([base,y,z-.29],[end,y,h-.131],.027,zinc,43,6)
      }
    }
  }
  block(X,Y,top+.035,.138,depth,.131,metal,43)
}

function annex(g,q){
  const {c}=g,X=c.centerX,s=c.sign,x=u=>X+s*u
  const {left,right,deck,yard,door,roof,awning,end,hole,stepFace,recess,stairX}=q
  const a=min(x(-left),x(right)),b=max(x(-left),x(right))
  monitor(g,a,b,c.south,yard-.243,roof,awning)
  doorLeaves(g.frame(X,door,0,0),recess)
  const W=left+right,A=.5*(a+b)
  g.block(A,yard-.141,deck-.383,W,.384,.198,chalk,765)
  g.block(A,yard-.131,deck+.264,W,.374,1.061,concrete,765)
  g.block(A,yard-.136,deck+.941,W,.342,.497,concrete,765)
  g.block(A,yard-.168,deck+1.169,W,.439,.093,chalk,765)
  g.block(A,yard-.213,roof-.19,W,.402,.431,concrete,765)
  g.block(A,yard-.412,roof-.481,W,.053,.041,iron,771)
  const n=round(W/1.76)
  for(let i=1;i<n;i++){
    const u=a+W*i/n
    g.block(u,yard-.333,deck+.437,.019,.019,1.376,iron,771)
    g.block(u+.012,yard-.339,deck+.437,.013,.012,1.369,raw,765)
    g.block(u,yard-.431,roof-.23,.014,.026,.354,grey,765)
  }
  for(const U of [-left+.41,-2.576,2.493,right-.391]){
    const f=g.frame(x(U),yard+.221,0,0)
    f.spot(0,0,.002,1.316,1.394)
    f.block(0,0,recess*.5,.401,.381,recess,concrete,765)
    f.block(0,0,.121,.46,.437,.242,raw,765)
    f.block(0,0,recess-.096,.57,.53,.192,concrete,765)
  }
  basin(g.frame(x(-left*.595),door-.711,0,0),left-4.483)
  // Returning above the doors is the first place the operator can
  // see the unweathered back of the old parapet.
  g.rod([a+.17,yard+.226,deck+1.303],[b-.17,yard+.226,deck+1.303],.031,oak,242,12)
  for(let i=0;i<n;i++){
    const k=a+W*(i+.5)/n
    g.rod([k,yard+.037,deck+1.259],[k,yard+.226,deck+1.303],.016,zinc,43,7)
  }
  linkRail(g,[x(hole-.071),stepFace,deck],[x(hole-.071),end,deck],true)
  g.block(x(hole-.071),(stepFace+end)*.5,deck+.086,.139,end-stepFace,.172,raw,765)
  g.block(x(stairX),end-.133,deck*.5,2.807,.213,deck,raw,765)
}


// The link spans the void on twin box beams. Its ends are clipped on
// the gallery line, not perpendicular to their own skewed longitudinal
// axis, so the floor meets both landings with no triangular gaps.
function glassLink(g,q){
  const {c}=g,X=c.centerX,s=c.sign,x=u=>X+s*u
  const {deck:Z,a,b,h,Y0,Y1,topGlass:H,top,roof,mid,rearLine,out,start,stepFace,right}=q
  const A=x(-a),B=x(b),l=min(A,B),r=max(A,B)
  const {surface,block,rod,palette:P}=g
  monitor(g,l,r,c.south,rearLine,roof,top)
  const level=(z,m,dye,n)=>surface([A,Y0-h,z],[B,Y1-h,z],[A,Y0+h,z],[B,Y1+h,z],n,m,dye,.347,lip)
  const finish=g.profile.material
  level(Z,finish==='wood'?242:finish==='tile'?761:finish==='yellow'?764:762,
    finish==='wood'?P.oak:finish==='yellow'?[.472,.398,.156]:[.246,.292,.307],up)
  level(Z-.376,765,raw,down)
  level(H,765,concrete,down)
  level(H+.094,765,concrete,up)
  const angle=Math.atan2(Y0-Y1,B-A)
  for(const k of pair){
    const U=k<0?A:B,t=k<0?Y0:Y1,w=2*h-.264
    frame(U,t)
    for(const y of [c.south+1.336,t-h-.32,t+h+.32,rearLine-1.343]){
      const f=g.frame(U,y,0,0)
      f.spot(0,0,.002,1.121,1.129)
      f.block(0,0,roof*.5,.356,.371,roof,concrete,765)
      f.block(0,0,.117,.392,.412,.234,raw,765)
      f.block(0,0,Z-.42,.519,.621,.193,grey,765)
      f.block(0,0,roof-.211,.431,.563,.419,concrete,765)
    }
    function frame(X,y){
      block(X,y,H-.092,.201,2*h+.102,.227,iron,771)
      for(const j of pair){
        const T=y+j*h
        block(X,T,(H+Z)*.5,.201,.176,H-Z,smoke,771)
        block(X,T,Z+.041,.239,.21,.121,zinc,43)
      }
      block(X,y,Z+.012,.214,w,.024,zinc,43)
      block(X,y,H-.301,.143,.896,.194,blue,772)
      // The outer sign and its return face are two separate plaques.
      // Both are legible from the room each one hangs over.
      const wrong=k<0&&g.profile.weirdness>.203
      for(const side of pair){
        const face=g.frame(X+side*.074*s,y,H-.291,-side*s*PI*.5)
        const text=side>0&&wrong?'GROUND':'LEVEL 1'
        face.card(0,-.001,0,.864,.181,iron,772)
        face.card(0,-.002,0,.851,.167,blue,772)
        face.label(text,0,-.0031,0,.096,P.ivory,.651,{tracking:.118})
        for(const v of pair)face.screw(.391*v,-.004,0,.0056)
      }
    }
  }
  for(const wall of c.partitions){
    if(wall.finish!=='link')continue
    const W=wall.length
    const f=g.frame((wall.x1+wall.x2)*.5,(wall.y1+wall.y2)*.5,Z,wall.a)
    f.block(0,0,-.143,W,.228,.481,blue,772)
    f.block(0,0,.124,W,.131,.161,zinc,771)
    f.block(0,0,H-Z-.03,W,.192,.204,smoke,771)
    const n=max(5,round(W/1.53)),pitch=W/n
    for(let i=0;i<n;i++){
      const u=-W*.5+(i+.5)*pitch
      f.glaze(u,0,1.288,pitch-.027,H-Z-.291)
      f.block(u,0,.219,pitch,.071,.036,smoke,771)
      f.block(u,0,1.873,pitch,.063,.029,zinc,771)
      if(i){
        const v=u-pitch*.5
        f.block(v,0,(H-Z)*.5,.059,.127,H-Z,smoke,771)
        f.block(v,-.071,(H-Z)*.5,.037,.023,H-Z,iron,771)
        f.rod([v,.036,.929],[v,.139,.996],.013,zinc,43,7)
        f.rod([v,.054,.478],[v,.112,.478],.011,zinc,43,6)
      }
    }
    f.rod([-W*.5,.137,1.01],[W*.5,.137,1.01],.037,P.oak,242,14)
    f.rod([-W*.5,.106,.478],[W*.5,.106,.478],.019,metal,43,9)
  }
  for(let i=1;i<7;i++){
    const t=i/7,X=A+(B-A)*t,Y=Y0+(Y1-Y0)*t
    block(X,Y,H-.043,.079,2*h,.116,grey,771)
    block(X,Y,Z-.412,.071,2*h,.111,blue,771)
  }
  linkRail(g,[x(out-.061),stepFace,Z],[x(out-.061),start+.323,Z],true)
  linkRail(g,[x(out-.061),start+.441,Z],[x(right),start+.441,Z],true)
  for(let j=0;j<4;j++){
    const y=c.south+3.038+(rearLine-c.south-6.846)*j/3
    block(x(-a-2.147),y,Z-.452,4.573,.234,.254,concrete,765)
  }
  const corner=g.frame(x(a*.44),c.south+.147,2.093,PI)
  corner.block(0,0,0,1.681,.082,.281,P.rail,772)
  corner.label('LIBRARY  /  CITY LINK',0,-.045,0,.112,P.ivory,1.471,{tracking:.126})
}

function prisms(g){
  const {block,slab}=g,w=.881,d=.51
  block(0,0,.031,w,d,.076,iron,771)
  for(const s of pair){
    block(0,s*(d*.5-.027),-.022,w,.054,.047,grey,771)
    block(s*(w*.5-.033),0,-.023,.067,d,.047,grey,771)
    for(let i=-1;i<=1;i++)block(i*.207,s*(d*.5-.03),-.049,.084,.013,.008,metal,43)
  }
  slab(0,0,-.019,w-.104,d-.09,whitePlate,769,1,null,down,[.94,1.053,1.274])
  for(let i=-1;i<=1;i++)block(i*.194,0,-.033,.013,.403,.029,iron,771)
  block(0,0,-.033,w-.11,.015,.029,iron,771)
}
const whitePlate=[1,1,1]

// A 31 mm opaline pavement is carried on actual cross-members. The
// lower lights and an iron flange are visible through each frosted bay.
function glassWalk(g,q){
  const {block,slab,rod}=g
  const {rows,columns,half,thickness,joint,center:X}=q.panes
  const {end:y,finish:Y,z,passage}=q
  const w=2*half/columns,t=(Y-y)/rows
  for(const s of pair){
    const U=X+s*(passage+half)*.5
    block(U,(y+Y)*.5,z-.127,passage-half,Y-y,.254,iron,771)
    block(X+half*s,(y+Y)*.5,z-.08,.067,Y-y,.16,black,771)
  }
  for(let j=0;j<=rows;j++){
    const R=y+j*t
    block(X,R,z-.056,half*2,joint,.112,iron,771)
    if(j===rows)break
    for(let i=0;i<columns;i++){
      const u=X+(i+.5-columns*.5)*w
      if(i)block(u-w*.5,R+t*.5,z-.044,joint,t,.088,grey,771)
      const l=u-.5*(w-joint),r=u+.5*(w-joint),a=R+joint*.5,b=R+t-joint*.5
      const cell=(p,U,V)=>[i*2+U,j*2+V]
      slab(u,R+t*.5,z-thickness,w-joint,t-joint,[.32,.42,.49],760,.527,null,down)
      g.surface([l,a,z],[r,a,z],[l,b,z],[r,b,z],up,760,[.641,.688,.633],.284,null,cell)
      if(i&&j){
        // A low diamond clamp and the top of a slotted brass screw.
        const f=g.frame(u-w*.5,R,z,.7854)
        f.block(0,0,.001,.04,.04,.003,iron,771)
        f.lathe(0,0,.002,[[.008,.001],[.006,.002],[0,.002]],zinc,43,6)
      }
    }
  }
  const roof=q.roof
  for(const s of pair){
    const x0=g.c.centerX+s*(q.aisle-.156)
    // Wheels run on a recessed iron track, with another rail under
    // the case bodies. Stop both rails before the transverse aisle.
    const S=q.start+.229,Y=q.end-1.947
    for(const a of [x0,x0+s*.836]){
      g.rect(a,(S+Y)*.5,z+.002,.112,Y-S,iron,771)
      for(const b of pair)block(a+.029*b,(S+Y)*.5,z+.004,.031,Y-S,.009,zinc,43)
      for(const y of [S,Y])block(a,y,z+.016,.149,.061,.031,grey,771)
    }
    const h=roof-(s>0?.159:.251),x=g.c.centerX+s*(q.aisle-.207)
    rod([x,q.start+.089,h],[x,q.end-.127,h],.043,s>0?grey:brick,772,10)
    const n=round((q.end-q.start)/1.663)
    const U=g.c.centerX+s*(q.aisle+.362),m=(q.start+q.end)*.5
    const ductZ=roof-.238
    block(U,m,ductZ,.497,q.end-q.start-.179,.249,zinc,771)
    block(U-.234*s,m,ductZ-.127,.023,q.end-q.start-.177,.019,metal,43)
    block(U+.232*s,m,ductZ+.122,.024,q.end-q.start-.164,.024,metal,43)
    for(let i=1;i<n;i++){
      const y=q.start+(q.end-q.start)*i/n
      block(U,y,ductZ,.527,.032,.279,metal,771)
      block(U,y,ductZ-.148,.619,.056,.029,grey,771)
      for(const j of pair)rod([U+j*.288,y,ductZ-.153],[U+j*.288,y,roof],.009,metal,43,6)
      if((i===1||i===n-2)&&g.profile.complexity>.21){
        const T=y+.547
        block(U,T,ductZ-.129,.421,.477,.047,iron,771)
        g.slab(U,T,ductZ-.156,.386,.421,metal,774,.267,null,down)
      }
    }
    for(let i=0;i<n;i++){
      const y=q.start+(i+.415)*(q.end-q.start)/n
      rod([x,y-.046,h],[x,y+.046,h],.062,zinc,43,8)
      rod([x,y,h],[x,y,roof],.014,zinc,43,7)
    }
  }
  for(const light of g.c.fixtures)if(light.kind==='pavement'){
    prisms(g.frame(light.x,light.y,light.roof-.077,PI*.5))
  }
}

export function stacksBuilding(g){
  for(const q of g.c.partitions){
    if(q.finish==='link')continue
    const {x1,x2,y1,y2,z,a}=q
    if(q.kind==='glass')bank(g.frame((x1+x2)*.5,(y1+y2)*.5,z,a),q)
    else if(q.finish==='delivery')shutter(g.frame((x1+x2)*.5,(y1+y2)*.5,z,a),q)
  }
  if(g.c.vault)glassWalk(g,g.c.vault)
  if(g.c.annex)annex(g,g.c.annex)
  if(g.c.link)glassLink(g,g.c.link)
}

