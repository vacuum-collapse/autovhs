// The same finish is used on either side of each change in height.
// Flight nosings and the upper soffits stop at the survey boundaries.
const {PI,min,max,hypot,ceil,round,abs,exp}=Math
const pair=[-1,1]
const up=[0,0,1],down=[0,0,-1]
const white=[1,1,1],porcelain=[.752,.738,.684],soffit=[.504,.477,.432]
const raw=[.436,.412,.357],concrete=[.52,.507,.439],stock=[.379,.228,.147]
const fired=[.514,.421,.258],blue=[.064,.172,.208],oxide=[.282,.079,.04]
const grey=[.188,.192,.183],rust=[.119,.09,.078],coal=[.033,.036,.038]
const oak=[.249,.121,.046],dark=[.093,.049,.026]
const unit=([x,y,z])=>{const s=1/(hypot(x,y,z)||1);return [x*s,y*s,z*s]}
const oc=(p,u,v)=>(1-.243*exp(-19*min(u,1-u)))*(1-.226*exp(-18*min(v,1-v)))

// Half-inch rails share the same 24-inch module as the removable
// access tiles. The return-air grilles replace complete panels.
function ceilingGrid(g,x0,x1,y0,y1,H){
  const pitch=.6096,white=[.724,.742,.733],grille=[.563,.551,.504]
  g.surface([x0,y0,H],[x1,y0,H],[x0,y1,H],[x1,y1,H],
    down,773,white,.539,oc,q=>[q[0]/pitch,q[1]/pitch])
  const skip=(X,Y)=>g.c.fixtures.some(q=>abs(q.roof-H)<.562&&abs(q.x-X)<.969&&abs(q.y-Y)<.977)
  for(let i=ceil((x0+.714)/pitch)+2;i*pitch<x1-1.42;i+=7){
    const x=(i+.5)*pitch
    for(let j=ceil((y0+.491)/pitch)+1;j*pitch<y1-1.231;j+=8){
      if(skip(x,(j+.5)*pitch))continue
      const y=(j+.5)*pitch
      g.block(x,y,H-.012,.585,.585,.023,grille,772)
      g.slab(x,y,H-.025,.563,.563,white,774,.27,null,down)
      for(const s of pair){
        g.block(x+.286*s,y,H-.026,.006,.569,.021,white,772)
        g.block(x,y+.286*s,H-.026,.577,.006,.021,white,772)
      }
    }
  }
}

function walking(g,a){
  const {c,profile,palette:P}=g
  if(a.link||a.kind==='glass')return
  const w=a.x1-a.x0,t=a.y1-a.y0,x=(a.x1+a.x0)*.5,y=(a.y1+a.y0)*.5,z=a.z
  const carpet=profile.material==='yellow'?[.563,.428,.178]:c.mode%2?[.129,.176,.188]:[.216,.143,.126]
  const [m,dye]=a.kind==='oak'?[242,P.oak]:a.kind==='carpet'?[764,carpet]:
    a.kind==='paving'?[763,[.369,.333,.274]]:a.kind==='tile'?[761,c.annex?[.399,.377,.297]:[.373,.408,.368]]:
    a.kind==='resin'?[762,[.31,.323,.284]]:[240,P.stone]
  const shade=(q,u,v)=>{
    const edge=min(q[0]-a.x0,a.x1-q[0])
    const station=abs(q[0]-c.centerX)
    const port=(1-min(1,station*.573))*(1-min(1,min(v,1-v)*t*2.7))
    return 1-.413*exp(-edge*8.13)*(1-port)
  }
  g.slab(x,y,z,w,t,dye,m,.417,shade)
  if(a.underside){
    if(g.c.annex)ceilingGrid(g,a.x0,a.x1,a.y0,a.y1,z-a.depth)
    else g.slab(x,y,z-a.depth,w,t,concrete,765,.531,oc,down)
    for(const s of pair){
      const U=x+s*w*.5,Y=y+s*t*.5
      g.surface([U,a.y0,z-a.depth],[U,a.y1,z-a.depth],[U,a.y0,z],[U,a.y1,z],
        [s,0,0],765,concrete,1.072)
      g.surface([a.x0,Y,z-a.depth],[a.x1,Y,z-a.depth],[a.x0,Y,z],[a.x1,Y,z],
        [0,s,0],765,concrete,1.072)
    }
  }
}

function partition(g,q){
  const {palette:P,profile}=g
  const w=q.length,h=q.top-q.z,style=q.finish
  const concreteWall=style==='concrete'||style==='plinth'
  const brick=style==='stock'||style==='brick'
  const glaze=style==='glazed'
  const mill=style==='oak'
  const mat=concreteWall?765:brick?766:glaze?767:241
  const colour=profile.material==='yellow'&&!brick?P.wall:
    concreteWall?concrete:brick?(style==='stock'?stock:fired):glaze?porcelain:P.wall
  const {panel,block}=g
  panel(0,0,h*.5,w,h,colour,mat,.489,oc)
  if(h<2.29)return
  const lower=profile.material==='wood'?P.oak:mill?P.walnut:glaze?blue:P.rail
  if(!brick&&!concreteWall){
    const l=glaze?.962:mill?1.122:.923
    const dye=profile.material==='yellow'?P.wall:lower
    panel(0,-.015,l*.5,w,l,dye,mill?768:glaze?767:241,.417,oc)
    block(0,-.027,l-.044,w,.049,.098,dye,mill?242:40)
    block(0,-.043,l+.013,w,.067,.029,mill?P.oak:P.nickel,mill?242:43)
    if(mill){
      block(0,-.067,l+.035,w,.093,.017,P.brass,31)
      const n=max(1,round(w/.93))
      for(let j=1;j<n;j++){
        const x=w*(j/n-.5)
        block(x,-.036,.582,.042,.053,.936,P.oak,242)
      }
    }
  }else if(!brick&&profile.ornament>.126){
    panel(0,-.017,1.196,w,.062,P.rail,772,1.22)
    panel(0,-.017,1.135,w,.021,P.rail,772,1.22)
  }
  block(0,-.027,.073,w,.068,.146,brick?rust:mill?dark:coal,44)
  block(0,-.042,.149,w,.043,.017,brick?grey:mill?P.brass:P.nickel,mill?31:43)
  block(0,-.037,h-.056,w,.081,.112,brick?raw:mill?P.oak:P.cream,mill?242:241)
  if(profile.ornament>.34&&style==='plaster'){
    block(0,-.063,h-.122,w,.113,.025,P.ivory,241)
    block(0,-.044,h-.147,w,.061,.019,P.rail,241)
  }
}

function doorTrim(g,j){
  const {palette:P,block,label}=g,w=j.width,H=j.rise
  const oak=g.c.branch==='vault'
  const dye=oak?P.oak:P.rail,m=oak?242:772
  block(0,0,H+.051,2*w+.104,.216,.118,dye,m)
  for(const s of pair){
    const x=(w-.029)*s
    block(x,0,H*.5,.076,.218,H,dye,m)
    block(x,-.119,H*.5,.111,.022,H,dye,m)
    block(x,.119,H*.5,.111,.022,H,dye,m)
    block(x,-.139,.153,.106,.017,.306,P.nickel,43)
    block(s*(w+.014),-.131,H-.142,.018,.014,.286,P.bronze,31)
  }
  g.rect(0,.01,.004,2*w-.141,.126,P.nickel,43)
  for(const y of pair)g.rect(0,.025*y,.005,2*w-.15,.019,P.rubber,44)
  if(j.name){
    const l=j.name.length>12?1.963:1.021
    block(0,-.107,H+.196,l,.067,.187,coal,772)
    g.card(0,-.143,H+.196,l-.023,.168,P.rail,772)
    label(j.name,0,-.146,H+.198,.091,P.ivory,l-.174,{tracking:.124})
    for(const a of pair)g.screw(a*(l*.5-.037),-.148,H+.194,.0054)
  }
}

export function linkRail(g,A,B,guard=false){
  const {rod,block,palette:P,c}=g
  const d=B.map((u,i)=>u-A[i])
  const p=(u,z=0)=>A.map((t,i)=>t+d[i]*u+(i===2?z:0))
  const n=max(1,ceil(hypot(...d)/1.179)),H=guard?1.081:.944
  const hand=c.vault?P.oak:P.rail
  const dye=c.vault?P.bronze:P.steel
  for(let i=0;i<=n;i++){
    const u=i/n,x=p(u)
    rod(p(u,-.184),p(u,H-.024),.023,dye,771,8)
    block(x[0],x[1],x[2]+.057,.089,.089,.083,dye,771)
    if(i===n)continue
    for(let j=1;j<=4;j++){
      const v=(i+j*.2)/n
      rod(p(v,.144),p(v,H-.121),.009,dye,771,5)
    }
  }
  rod(p(0,H),p(1,H),.036,hand,c.vault?242:772,12)
  rod(p(0,H-.127),p(1,H-.127),.016,P.nickel,43,9)
  rod(p(0,.147),p(1,.147),.017,dye,771,9)
}

function flight(g,f,s){
  const {block,rect,slab,surface,palette:P}=g
  const {start:a,end:b,z,count,run,rise,dir,x:X,w,open}=f
  const h=z+count*rise,dy=b-a
  const upStep=rise>0?1:-1
  const metal=g.c.vault?P.brass:P.nickel
  for(let i=0;i<count;i++){
    const y=a+i*run*dir,Z=z+i*rise,t=Z+rise
    const section=(p,u,v)=>(1-.396*exp(-17*min(u,1-u)))*(1-.28*exp(-9*(upStep*dir>0?1-v:v)))
    const edge=upStep>0?y:y+run*dir
    surface([X-w,y,Z],[X+w,y,Z],[X-w,y,t],[X+w,y,t],[0,-upStep*dir,0],241,P.stone,.353,oc)
    slab(X,y+.5*run*dir,t,2*w,run,P.stone,240,.203,section)
    block(X,edge+.028*upStep*dir,t-.012,2*w,.083,.032,metal,43)
    rect(X,edge+.023*upStep*dir,t+.005,2*w-.093,.031,P.rubber,44)
    rect(X,edge+.056*upStep*dir,t+.005,2*w-.096,.014,coal,44)
  }
  const ceiling=s.cover
  const top=open?-.274:ceiling
  const N=unit([0,(h-z)/dy,-1])
  surface([X-w,a,z+top],[X+w,a,z+top],[X-w,b,h+top],[X+w,b,h+top],N,765,concrete,.421,oc)
  for(const k of pair){
    const U=X+k*w,M=X+k*(w-.094)
    if(open){
      surface([U,a,z-.301],[U,b,h-.301],[U,a,z+.216],[U,b,h+.216],[k,0,0],765,P.rail,.361)
      surface([U,a,z+.194],[U,b,h+.194],[U-.116*k,a,z+.194],[U-.116*k,b,h+.194],up,765,P.stone,.276)
      surface([U-.116*k,a,z-.011],[U-.116*k,b,h-.011],
        [U-.116*k,a,z+.195],[U-.116*k,b,h+.195],[-k,0,0],765,P.rail,.381)
      linkRail(g,[M,a,z+.068],[M,b,h+.068])
    }else{
      const H=s.cover
      surface([U,a,z-.211],[U,b,h-.211],[U,a,z+H],[U,b,h+H],[-k,0,0],241,P.wall,.397,oc)
      surface([U-k*.021,a,z-.222],[U-k*.021,b,h-.222],
        [U-k*.021,a,z+.712],[U-k*.021,b,h+.712],[-k,0,0],g.c.vault?767:772,P.rail,.381)
      const hand=X+k*(w-.147),dye=g.c.vault?P.brass:P.nickel
      g.rod([hand,a,z+.918],[hand,b,h+.918],.032,dye,43,11)
      for(let i=0;i<3;i++){
        const y=a+dy*(i+.5)/3,t=z+(h-z)*(i+.5)/3
        g.rod([hand,y,t+.918],[hand,y,t+.871],.017,grey,771,7)
        g.rod([hand,y,t+.871],[U,y,t+.871],.017,grey,771,7)
      }
      g.rod([M,a,z+.136],[M,b,h+.136],.067,grey,771,5)
    }
  }
}

function stairway(g,s){
  const {x:X,w,cover,open,base,final}=s
  for(const f of s.flights)flight(g,f,s)
  const segments=[[s.flights[0].end,s.flights[1].start,s.flights[1].z]]
  if(!open)segments.push([s.y0,s.start,base],[s.end,s.y1,final])
  for(const [a,b,z] of segments){
    const y=(a+b)*.5,l=abs(a-b)
    if(open){
      g.slab(X,y,z,2*w,l,g.palette.stone,240,.254,oc)
      g.slab(X,y,z-.274,2*w,l,concrete,765,.379,oc,down)
      for(const k of pair){
        const x=X+k*(w-.094)
        g.block(x,y,z-.057,.186,l,.502,blue,765)
        linkRail(g,[x,a,z+.068],[x,b,z+.068])
      }
    }else{
      g.slab(X,y,z+cover,2*w,l,soffit,765,.48,oc,down)
      for(const k of pair){
        const x=X+k*w
        const f=g.frame(x,y,z,k*PI*.5)
        f.panel(0,0,cover*.5,l,cover,g.palette.wall,241,.382,oc)
        f.panel(0,-.021,.356,l,.712,g.palette.rail,g.c.vault?767:772,.352)
        f.rod([-l*.5,-.147,.918],[l*.5,-.147,.918],.032,g.c.vault?g.palette.brass:g.palette.nickel,43,12)
      }
    }
  }
}

export function stacksShell(g){
  const {c}=g
  for(const q of c.slabs)walking(g,q)
  for(const q of c.rooms)if(q.ceiling){
    const {x0,x1,y0,y1,roof}=q
    if(q.name==='lending'||q.name==='periodicals'||q.name==='stair gallery'){
      ceilingGrid(g,x0,x1,y0,y1,roof)
      continue
    }
    const wood=q.name==='maps'||q.name==='local history'
    g.slab((x0+x1)*.5,(y0+y1)*.5,roof,x1-x0,y1-y0,
      wood?porcelain:soffit,wood?241:765,.52,oc,down)
  }
  for(const q of c.partitions){
    if(q.kind!=='wall'||q.finish==='delivery')continue
    partition(g.frame((q.x1+q.x2)*.5,(q.y1+q.y2)*.5,q.z,q.a),q)
  }
  for(const j of c.thresholds)doorTrim(g.frame(j.x,j.y,j.z,0),j)
  for(const s of c.stairs)stairway(g,s)
}

