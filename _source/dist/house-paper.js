import {printUV} from './printing.js'
import {domesticSeed,fitting} from './domestic.js'

// The sheet is laid out in reading order. Surfaces on the counter and
// their smaller reproductions use the same print, trim and paper age.
const white=[1,.994,.972],linen=[.827,.768,.621],ink=[.053,.031,.021]
const maize=[.915,.679,.332],ivy=[.048,.163,.069],blue=[.041,.121,.319]
const tint=(C,g)=>C.map(x=>x*g)

export function cover(o,name,w,b,h,gloss=true,cockle=0){
  // The gutter of a glued cover rises slightly above the first page.
  // A pair of narrow sections carries the rounded spine into the hinge.
  const cuts=cockle?[[0,0,-.47],[.014,.648,-.28],[.033,.897,.08],
    [.071,.203,.15],[.107,.419,-.027],[.48,.501,0],[.861,.162,-.018],[1,.711,-.1]]:
    [[0,0,0],[1,0,0]]
  for(const [i,[u,lift,s]] of cuts.entries())for(let j=0;j<=1;j++){
    const x=(u-.5)*w,d=(j-.5)*b
    const z=h+cockle*lift*(j?1:.689)
    const n=[s,0,Math.sqrt(1-s*s)]
    const k=o.put([x,d,z],n,gloss?white:linen,gloss?601:600,...printUV(name,u,j))
    if(i&&j)o.quad(k-3,k-2,k-1,k)
  }
}

export function mailPlan(room,table){
  const {clutter,disorder,family}=room.profile
  const rand=domesticSeed(family^0xeb310)
  const pile=[]
  let z=table.z
  const count=clutter<.217?0:1+Math.floor((clutter-.217)*4.41)
  for(let i=0;i<count;i++){
    const top=i===count-1
    const w=top?.171:.207,b=top?.114:.096
    const t=.0013+.0029*rand()
    const yaw=(.34*rand()-.17)*disorder+(room.custom.returning&&top?Math.PI:0)
    const x=table.x+.039+.049*(rand()-.5)*disorder
    const y=table.y+.189+.034*(rand()-.5)*disorder
    pile.push({x,y,z,t,yaw,w,b,top})
    z+=t
  }
  return pile
}

function gum(o,w,b,z){
  // A buff envelope face-down. Three sealed folds cast fine shadows
  // under the still visible edge of its triangular flap.
  for(const s of [-1,1]){
    o.bar([s*w*.49,b*.47,z],[0,-b*.127,z],.00052,tint(linen,.599),20,4)
  }
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const [u,v,h]=[[0,-.49,0],[s*.498,-.49,0],[0,.152,.00059],[s*.023,.151,.00057]][i]
    const k=o.put([u*w,v*b,z+.00013+h],[0,-.009,1],linen,20,i%2,i>>1)
    if(i===3)o.quad(k-3,k-2,k-1,k)
  }
  for(const s of [-1,1])o.bar([s*w*.494,-b*.49,z+.0001],[s*w*.023,b*.151,z+.00038],.00038,tint(linen,.61),20,4)
}

export function tableMail(api,pile){
  for(const [i,{x,y,z,t,yaw,w,b,top}] of pile.entries()){
    const o=fitting(api,x,y,Math.sin(yaw),-Math.cos(yaw),z)
    if(!i)o.contact(0,0,0,w,b,.008,.599)
    o.box(0,0,0,w,b,t,tint(linen,i%2?.948:1.038))
    o.panel(0,b*.5+.0001,t*.471,w-.001,.00044,tint(linen,.682))
    if(!top){
      if(i%2)gum(o,w,b,t)
      else{
        o.shelf(-.029,.006,t+.00018,.112,.037,tint(linen,.821))
        o.shelf(-.029,.006,t+.00027,.11,.035,white)
        for(let j=0;j<3;j++)
          o.shelf(-.047,.012-j*.005,t+.00032,.047+.011*j,.0012,ink)
        o.stamp('STATEMENT',.051,-.032,t+.00036,.00451,blue,.057)
      }
    }else{
      cover(o,'envelope',w,b,t+.00018,false)
    }
  }
}


// Printed cartons use only their own front artwork. On the sides a
// narrow fold, stock panel and dark ingredients block follow the seam.
export const cartonShader=`
  }
  if(kind==577){
    vec2 p=uv;
    float mint=step(1.5,p.x);
    p.x-=2.*mint;
    vec3 sheet=tex(patina,plane*4.78);
    vec3 darkInk=vec3(.069,.052,.041);
    vec3 base=mix(vec3(.792,.503,.261),vec3(.027,.121,.049),mint);
    float stock=step(.16,p.x)*step(p.x,.84)*step(.071,p.y)*step(p.y,.228);
    float bars=hash(vec2(floor(p.x*119.),.58));
    float code=stock*step(.5,bars)*step(.099,p.y)*step(p.y,.201)*step(.19,p.x)*step(p.x,.81);
    code=mix(code,stock*.265,smoothstep(.011,.064,fwidth(p.x)));
    float left=step(.107,p.x);
    float inset=left*step(p.x,.894);
    float facts=inset*step(.298,p.y)*step(p.y,.641);
    float pitch=p.y*63.;
    float row=fract(pitch+.02)-.5;
    float width=fwidth(pitch);
    float rowMark=1.-smoothstep(.095,.167+.463*width,abs(row));
    float column=step(abs(p.x-.57),.028);
    float border=step(p.x,.142)+step(.853,p.x);
    float light=step(.541,p.y)+column+border;
    float glyph=hash(floor(vec2(p.x*52.,pitch)));
    float printed=rowMark*(1.-min(1.,light))*(.281+.596*glyph);
    printed+=.581*line(p.y-.608,.012)*step(.174,p.x)*step(p.x,.772);
    float rule=inset*(line(p.y-.644,.004)+line(p.y-.316,.003)+line(p.y-.572,.007));
    float block=mix(printed,.134,smoothstep(.324,.971,width));
    float dense=facts*block;
    float edgeRib=line(p.x-.979,.009)+line(p.x-.023,.004);
    c=base*(.896+.137*sheet.r-.184*muck-.218*edgeRib);
    c=mix(c,vec3(.791,.738,.651),stock*.921+facts*.893);
    c=mix(c,darkInk,min(1.,code+.93*dense+.94*rule));
`

export function provisions(o,u,d,z,w,b,h,name,display=true){
  const mint=name==='mint'
  const C=mint?ivy:maize
  const fp=d+b*.5
  const top=z+h
  o.box(u,d-.0014,z,w-.0015,b-.0036,h,tint(C,.817))
  const fold=display?.0028:.001
  const cuts=display?[[0,0,-.911],[.009,.692,-.723],[.024,1.01,0],
    [.539,1.091,0],[.976,1.01,0],[.991,.783,.721],[1,0,.933]]:
    [[0,0,0],[1,0,0]]
  for(const [i,[q,t,g]] of cuts.entries())for(let j=0;j<=1;j++){
    const c=display?fp+fold*(t-1)+.00031:fp
    const k=o.put([u+w*(q-.5),c,z+j*h],[g,Math.sqrt(1-g*g),0],
      white,600,...printUV(name,q,1-j))
    if(i&&j)o.quad(k-3,k-2,k-1,k)
  }
  for(const s of [-1,1]){
    const x=u+s*w*.5
    for(let i=0;i<4;i++){
      const U=i%2,V=i>>1
      const k=o.put([x,d+s*(b-.002)*(U-.5),z+h*V],[s,0,0],white,577,U+(mint?2:0),V)
      if(i===3)o.quad(k-3,k-2,k-1,k)
    }
  }
  if(!display)return
  // The tabs overlap on the glued lid. Their seam bends at one end.
  o.shelf(u,d+b*.247,top+.00038,w-.001,b*.487,C)
  o.shelf(u,d-b*.217,top+.00073,w-.001,b*.533,tint(C,1.021))
  o.shelf(u,d+b*.048,top+.00086,w-.001,.0012,tint(C,.457))
  const a=u+w*.132
  o.shelf(a,d-b*.144,top+.00092,w*.593,.017,tint(linen,1.186))
  o.stamp(mint?'40 TEA BAGS':'500 g',a,d-b*.144,top+.0011,.005,ink,w*.52)
  o.contact(u,d,z,w-.006,b-.004,.013,.412)
}


// A tabletop photograph. The rear strut projects behind the frame
// along an actual hinge. The frame and the strut share the support.
export function familyPhoto(api,room,o,wood){
  const home=room.custom.home
  const side=room.custom.side
  const [x,y,Z]=o.at(.338,.239,.826)
  const yaw=.262+.179*room.profile.disorder
  const f=fitting(api,x,y,side*Math.cos(yaw),-Math.sin(yaw),Z)
  const tilt=.172+.104*home.machine,S=Math.sin(tilt),C=Math.cos(tilt)
  const point=([u,d,z])=>[u,d*C-z*S,d*S+z*C]
  const foot=.013*S
  const put=([u,d,z],n,col,m,a,b,g=1)=>f.put(point([u,d,z+foot]),point(n),col,m,a,b,g)
  const warm=home.casework<.371
  const brass=[.642,.417,.173],stain=tint(wood,1.293)
  const W=.219,H=.161,R=.0225
  const profile=[
    [0,-.013,.716],[0,.004,.831],[.0014,.006,.987],[.005,.0073,1.088],
    [.0067,.006,.917],[.009,.003,.679],[.01,.0036,1.089],
    [.0117,.003,.981],[.0128,.001,.739],[.0225,.001,.818],
    [.0225,-.001,.773]]
  const limits=[[-1,0],[1,0],[1,1],[-1,1]]
  for(let i=1;i<profile.length;i++){
    const [Q,P]=profile[i-1],[q,p,k]=profile[i]
    const len=Math.hypot(q-Q,p-P),h=(p-P)/len,b=(q-Q)/len
    const metal=i===6||i===7||warm&&i<6
    const color=i>8?linen:metal?brass:stain
    const m=i>8?20:metal?31:361
    for(let edge=0;edge<4;edge++){
      const n=[[0,b,-h],[h,b,0],[0,b,h],[-h,b,0]][edge]
      for(let j=0;j<=1;j++)for(let a=0;a<=1;a++){
        const [u,v]=limits[(edge+a)%4],t=j?q:Q
        const id=put([u*(W*.5-t),j?p:P,v?H-t:t],n,color,m,a,j,k)
        if(a&&j)f.quad(id-3,id-2,id-1,id)
      }
    }
  }
  for(let front=0;front<=1;front++)for(let j=0;j<=1;j++)for(let i=0;i<=1;i++){
    const w=front?W-2*R:W,d=front?-.0008:-.013
    const z=front?R+j*(H-2*R):j*H
    const k=put([w*(i-.5),d,z],[0,front?1:-1,0],front?white:ink,
      front?601:20,...printUV('portrait',i,1-j))
    if(i&&j)f.quad(k-3,k-2,k-1,k)
  }
  const [,dest,h]=point([0,-.013,.109+foot])
  f.bar([-.027,dest-.001,h],[.027,dest-.001,h],.0032,brass,31,9)
  const lean=.119+dest,len=Math.hypot(lean,h)
  f.plane([-.023,-.119,0],[.046,0,0],[0,lean,h],[0,-h/len,lean/len],ink)
  for(const s of [-1,1])f.bar([s*.023,-.119,.001],[s*.023,dest-.001,h],.0018,stain,361,6)
  f.contact(0,-.011,0,.212,.023,.014,.657)
  f.shade(0,-.077,.00081,.192,.128)
}

