// The return on an aperture is part of the fibreglass mould. The
// yellow inner tub goes into it after demoulding. All dimensions in m.
import {printUV} from './printing.js'
const {cos,sin,PI}=Math
const TAU=2*PI,sides=[-1,1],toward=[0,-1,0]
const cream=[.863,.779,.609],dark=[.027,.023,.02]
const tint=(c,k)=>c.map(x=>x*k)
const upright=new Set(['rideLogo','rideTour','rideMachine'])
function vinyl(f,key,x,y,z,w,h,moving=true){
  const turn=upright.has(key)
  const l=x-w*.5,r=l+w,b=z-h*.5,t=b+h
  f.surface([l,y,b],[r,y,b],[l,y,t],[r,y,t],toward,moving?699:601,[1,1,1],1.2,null,
    (_,u,v)=>turn?printUV(key,v,u):printUV(key,u,1-v))
}
export function ridePrice(f){
  vinyl(f,'rideFare',0,-.103,.622,.149,.065,false)
  const q=f.rel(.094,0,.525,-PI*.5)
  vinyl(q,'rideMachine',0,-.0006,0,.134,.059,false)
  for(const x of sides)for(const z of sides)q.screw(x*.060,-.0012,z*.0235,.0029)
}

// Round-rect coordinates run anticlockwise in the panel. Keep a
// separate tangent on each edge, including the small flats at the
// very top of the roof. Large specular lobes can then move smoothly.
function ring(w,h,r,res,fn){
  const x=w-r,z=h-r
  for(let i=0;i<4;i++){
    const u=i===0||i===3?x:-x,v=i<2?z:-z
    for(let j=0;j<=res;j++){
      const a=(i+j/res)*PI*.5,c=cos(a),s=sin(a)
      fn(u+r*c,v+r*s,c,s,i*(res+1)+j)
    }
  }
}
function connect(f,q,j,n){
  f.api.quad(q,q+(j===n-1?1-n:1),q+n,q+n+(j===n-1?1-n:1))
}

// A thin web, a round outer lip and an inserted liner. There is air
// inside the windows, including along every radiused corner.
function cutout(f,x,z,w,h,c,liner,thick=.027,r=.036,rib=.024){
  const a=w/2,b=h/2
  const lines=[
    [0,.0001,.001,0,1,c],
    [rib-.006,r+.006,0,0,1,c],
    [rib-.0015,r+.0015,.0018,.77,.94,c],
    [rib,r,.006,PI/2,.83,c],
    [rib,r,thick*.48,PI/2,.72,c],
    [rib+.001,r,thick*.5,PI/2,.8,liner],
    [rib+.001,r,thick-.005,PI/2,.92,liner],
    [rib-.001,r+.002,thick-.001,2.4,.95,liner],
    [rib-.005,r+.006,thick,PI,1,liner],
    [0,.0001,thick,PI,.81,liner]
  ]
  const res=4,n=4*(res+1)
  for(const [i,[d,r,y,angle,oc,col]] of lines.entries()){
    ring(a-d,b-d,r,res,(u,v,s,t,k)=>{
      const Q=[x+u,y,z+v],N=[-s*sin(angle),-cos(angle),-t*sin(angle)]
      const q=f.vertex(Q,N,683,0,0,col,oc)
      if(i)connect(f,q-n,k,n)
    })
  }
}

// Continuous rolled bands in plan. A shallow transverse crown catches
// a wide skylight first on one shoulder then on the opposite edge.
function band(f,levels,color,kind,res=6){
  const n=4*(res+1)
  for(const [i,[z,w,d,r,deg,oc=1]] of levels.entries()){
    const a=deg*PI/180
    ring(w,d,r,res,(x,y,u,v,j)=>{
      const q=f.vertex([x,y+.063,z],[u*cos(a),v*cos(a),sin(a)],kind,0,0,color,oc)
      if(i)connect(f,q-n,j,n)
    })
  }
}

export function rideBody(f,t,red,yellow,line,destination){
  const p=f.palette,half=PI*.5,blue=[.023,.057,.168]
  const liner=tint(yellow,.876)
  // Box construction is only visible from underneath the deck.
  f.block(0,.063,1.187,.541,1.198,.099,liner,683,.023)
  band(f,[
    [1.139,.249,.586,.041,-90,.52],[1.139,.278,.613,.05,-88,.7],
    [1.142,.289,.626,.051,-54,.8],[1.15,.297,.633,.052,-19,.98],
    [1.161,.299,.634,.052,-2],[1.29,.299,.634,.052,0],
    [1.3,.296,.631,.052,28],[1.303,.29,.626,.052,84]
  ],red,683)
  band(f,[
    [1.287,.297,.633,.05,-80,.33],[1.29,.305,.641,.053,-43,.74],
    [1.297,.309,.645,.056,-11],[1.308,.308,.644,.055,12],
    [1.315,.305,.64,.053,52],[1.317,.295,.633,.049,88,.78]
  ],p.nickel,684)
  f.block(0,.063,1.316,.56,1.235,.028,liner,683,.012)
  for(const k of sides){
    // Leave the opening transparent on a small number of unrefitted
    // buses. Otherwise an entire row of silhouettes travels with it.
    const side=f.rel(k*.2985,.063,0,-k*half)
    const w=1.177/4
    for(let j=0;j<4;j++)cutout(side,w*(j-1.5),1.46,w+.0002,.298,red,liner,.029,.031,.019)
    if(t.mark!==0||t.north||(f.room.seed%6)!==2){
      const inlay=side.rel(0,.036,1.459)
      inlay.block(0,.005,0,1.136,.01,.283,liner,683)
      vinyl(inlay,k===1?'tripLeft':'tripRight',0,-.001,0,1.147,.253)
    }
    const end=f.rel(0,.063+k*.634,0,k>0?PI:0)
    for(const j of sides)cutout(end,j*.1265,1.46,.2532,.298,red,liner,.029,.032,.019)
    const y=.063+k*.588
    // Engage the corner columns in both edge radii.
    f.block(k*.272,y,1.46,.055,.094,.302,red,683,.024)
    f.block(-k*.272,y,1.46,.055,.094,.302,red,683,.024)
    side.block(0,-.001,1.222,1.045,.006,.097,p.ivory,683,.002)
    for(const z of [1.184,1.26])side.card(0,-.0046,z,1.023,.0037,blue,683)
    side.label('CITY OF WESTCROSS',0,-.0052,1.223,.046,blue,.891,{font:'serif',tracking:.177})
    for(const j of sides){
      side.screw(j*.501,-.006,1.222,.0041)
      side.disc(j*.462,-.006,1.222,.011,[.364,.152,.025],683,9)
    }
    if(k>0)vinyl(end,'rideTour',0,-.002,1.219,.343,.125)
    else{
      end.block(0,-.004,1.219,.471,.012,.118,cream,683,.005)
      end.card(0,-.011,1.219,.461,.107,blue)
      end.card(-.143,-.012,1.219,.005,.089,p.paper)
      end.label(line,-.187,-.014,1.219,.064,yellow,.07)
      end.label(destination,.041,-.014,1.239,.042,p.paper,.335)
      end.label('via HIGH STREET',.041,-.014,1.192,.022,p.paper,.321,{font:'regular'})
    }
  }
  band(f,[
    [1.594,.238,.568,.036,-90,.48],[1.594,.286,.619,.049,-90,.7],
    [1.597,.294,.629,.051,-56],[1.604,.299,.634,.052,-15],
    [1.623,.3,.635,.053,1],[1.638,.296,.631,.059,22],
    [1.656,.281,.62,.066,45],[1.673,.251,.59,.071,68],
    [1.691,.202,.542,.076,76],[1.704,.14,.479,.081,82],
    [1.709,.068,.406,.063,88],[1.711,.002,.341,.001,90]
  ],red,683,9)
  f.rect(0,.063,1.7111,.004,.682,red,683)
  f.rect(0,.063,1.596,.534,1.179,liner,683)
}

export function rideCab(f,red,yellow){
  const p=f.palette
  const q=f.rel(0,-.531,0)
  cutout(q,0,.992,.535,.309,red,yellow,.024,.021,.022)
  q.block(0,.013,.991,.024,.026,.29,red,683,.006)
  q.rod([0,.028,.853],[0,.028,1.138],.008,yellow,683,7)
  const back=f.rel(0,.593,0)
  const step=f.rel(0,.052,.553)
  step.block(0,0,0,.276,.021,.129,dark,683,.009)
  step.card(0,-.011,0,.259,.115,p.nickel,684)
  step.card(0,-.013,0,.249,.103,[.111,.031,.012],683)
  for(const s of sides)for(const d of sides)step.screw(s*.114,-.014,.042*d,.004)
  step.disc(.078,-.015,0,.012,p.nickel,684,12)
  // Small upholstered bead where the seat mould meets the cushion.
  const seam=[.068,.082,.177]
  f.pipe([[-.245,.288,.702],[-.245,.077,.702],[-.242,.062,.702],[-.223,.053,.702],
    [.223,.053,.702],[.242,.062,.702],[.245,.077,.702],[.245,.288,.702]],.0033,seam,683,7)
  back.block(0,.022,1.013,.544,.041,.273,yellow,683,.018)
  vinyl(back,'tripRight',0,-.001,1.024,.463,.208)
  for(const k of sides){
    const cabin=f.rel(k*.294,.515,.711,-k*PI*.5)
    vinyl(cabin,'rideLogo',0,-.0013,0,.25,.109)
    const w=f.rel(.284*k,-.421,.75,-k*PI*.5)
    w.disc(0,-.004,-.026,.03,p.nickel,684,18)
    w.disc(0,-.006,-.026,.025,cream,683,18)
    const a=f.rel(.295*k,-.421,.84,-k*PI*.5)
    for(const y of [.069,.261])a.screw(.017,-.0011,y,.0036)
    a.rod([0,0,.002],[0,0,.323],.009,red,683,9)
    a.rod([-.002,.008,.002],[-.002,.008,.326],.007,yellow,683,9)
  }
}
function headlamp(f){
  // Radiused reflector, ring and a fluted amber lens. The last three
  // ranks carry the lamp signal to the cam. A dim filament comes up
  // before the motor and fades a fraction of a second behind it.
  const p=f.palette,n=32
  const rings=[
    [.059,.002,-.16,p.ink],[.066,-.002,0,p.rubber],[.066,-.008,.43,p.iron],
    [.06,-.015,.973,p.nickel],[.056,-.016,1.63,p.stainless],[.052,-.014,2.1,dark],
    [.05,-.015,.871,[1.201,1.056,.697]],[.045,-.022,1.05,cream],
    [.037,-.026,1.292,[1.248,.947,.491]],[.02,-.029,1.48,[1.417,1.161,.763]],
    [.002,-.03,1.57,[1.396,1.126,.648]]
  ]
  for(const [i,[r,y,t,c]] of rings.entries())for(let j=0;j<=n;j++){
    const a=TAU*j/n,u=cos(a),v=sin(a),h=i>5?.067*(j%2?1:-1):0
    const normal=[u*cos(t+h),-sin(t+h),v*cos(t+h)]
    const k=f.vertex([u*r,y,v*r],normal,i>5?698:684,0,0,c,i>5?.89+.14*v+.09*(j%2):1)
    if(i&&j)f.api.quad(k-n-2,k-n-1,k-1,k)
  }
  f.disc(0,-.03,0,.002,cream,698,7)
}
export function rideGrille(f){
  const p=f.palette
  // Small louvres and a crimped top, sitting proud of the bonnet.
  const grill=f.rel(0,-.756,.558)
  grill.block(0,.01,0,.282,.043,.292,p.nickel,684,.021)
  for(const s of sides){
    const x=s*.064
    grill.block(x,-.01,-.001,.115,.013,.238,p.ink,683,.006)
    grill.block(x,-.016,-.001,.106,.005,.231,p.stainless,684,.002)
    for(let i=0;i<9;i++)grill.card(x+(i-4)*.0113,-.0193,.001,.0029,.218,dark,683)
    for(let i=0;i<18;i++)grill.card(x,-.0196,-.105+.0122*i,.103,.003,dark,683)
    const lamp=grill.rel(s*.225,.063,-.033)
    headlamp(lamp)
  }
  grill.disc(0,-.021,.061,.019,[.026,.091,.221],683,17)
  grill.label('T',0,-.022,.061,.022,cream,.028)
  grill.block(0,.021,-.177,.507,.064,.052,p.nickel,684,.013)
  grill.card(0,-.012,-.176,.214,.047,p.ink)
  grill.label('JNB 495L',0,-.013,-.176,.028,p.ivory,.196)
  f.lathe(0,-.663,.751,[[.031,0],[.032,.006],[.027,.011],[.024,.018],[.01,.026],[0,.026]],
    [.846,.272,.016],684,12)
}
