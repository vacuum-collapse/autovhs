// Wall-hung ceramic basins over a continuous return, from the 1987
// Neudorf wash room. Every bowl has a visible waste, trap and two taps.
import {schoolFitting,steel,tin,ink,seal,brass,tone,ash,ivory,cream,warm} from './class-fit.js'
import {random} from './plan.js'

function drops(f,x,stage){
  const {api}=f,n=7
  const path=[[.0001,-.008],[.005,-.004],[.0057,.001],[.001,.013]]
  for(let i=0;i<path.length;i++){
    const [r,h]=path[i]
    for(let j=0;j<n;j++){
      const a=j/n*Math.PI*2,u=Math.cos(a),v=Math.sin(a)
      const normal=f.axis([u,v,i===0?-.75:i===3?.65:0])
      const k=api.vert(f.to([x+u*r,.507+v*r,.956+h]),normal,653,stage,0,
        f.mix([.458,.617,.652],.738+.617*Number(j===1||j===4)))
      const q=k+(j===n-1?1-n:1)
      if(i)api.quad(k-n,q-n,k,q)
    }
  }
}

export function faucet(f,x,b,active){
  // Rising mixer with the bend described by a sequence of tangent
  // circles. Its tip and the clocked drop share the same centre.
  const path=[[.238,.833],[.238,.942],[.246,.994],[.269,1.035],[.317,1.064],
    [.375,1.073],[.428,1.064],[.47,1.039],[.494,1.008],[.507,.971]]
  const {api}=f,n=9
  for(let i=0;i<path.length;i++){
    const [v,z]=path[i]
    const [a,A]=path[Math.max(0,i-1)],[q,Q]=path[Math.min(path.length-1,i+1)]
    const d=Math.hypot(Q-A,q-a)
    for(let j=0;j<n;j++){
      const angle=Math.PI*2*j/n,s=Math.sin(angle),r=Math.cos(angle)
      const normal=[r,s*(Q-A)/d,s*(a-q)/d]
      const k=api.vert(f.to([x+.0113*r,v+.0113*normal[1],z+.0113*normal[2]]),f.axis(normal),646,i,j,f.mix(steel,.794+.241*s))
      if(i){
        const t=k+(j===n-1?1-n:1)
        api.quad(k-n,t-n,k,t)
      }
    }
  }
  f.rod([x,.238,.832],[x,.238,.882],.022,646,steel,9)
  f.rod([x,.238,.829],[x,.238,.848],.035,646,tin,10)
  f.rod([x,.507,.98],[x,.507,.958],.015,646,steel,9)
  for(const s of [-1,1]){
    const u=x+s*.093
    f.rod([u,.238,.829],[u,.238,.848],.033,646,steel,8)
    f.rod([u,.238,.847],[u,.238,.877],.017,646,tin,8)
    f.lathe(u,.238,[[.018,.018,.869],[.027,.027,.875],[.032,.032,.9],[.026,.026,.909],[0,0,.91]],644,ink,8)
    f.lathe(u,.238,[[.014,.014,.909],[.013,.013,.912],[0,0,.912]],656,s>0?[.037,.156,.341]:[.423,.05,.034],8)
  }
  if(active&&b.primary==='classWater')drops(f,x,b.cue*192)
}
function basin(f,x,b,active){
  const glaze=[.811,.832,.802],pipe=tone(cream,.83)
  f.shadow(x,.196,.0015,.7,.631,.164,.141)
  f.block(x,.169,.766,.531,.259,.07,656,glaze,.022)
  f.block(x,.052,.754,.557,.052,.137,656,glaze,.016)
  f.lathe(x,.487,[
    [.041,.042,.665,.42],[.112,.095,.674,.556],[.224,.168,.714,.705],
    [.291,.22,.756,.873],[.307,.233,.801,.947],[.303,.232,.827,1.013],
    [.286,.216,.837,1.119],[.26,.196,.836,.982],[.251,.182,.824,.951],
    [.216,.154,.781,.898],[.163,.111,.754,.763],[.105,.084,.741,.679],
    [.039,.038,.738,.633],[0,0,.737,.578]
  ],656,glaze,active?26:16)
  f.lathe(x,.487,[[.037,.037,.737],[.034,.034,.741],[.021,.021,.741],[.013,.013,.738]],646,tin,10)
  f.top(x,.487,.739,.03,.03,644,seal)
  // Two soap wells moulded into the tap ledge.
  for(const s of [-1,1]){
    const u=x+s*.189
    for(let i=-1;i<=1;i++)f.rod([u+.016*i,.173,.836],[u+.016*i,.214,.836],.003,656,glaze,5)
    f.rod([x+s*.203,.064,.743],[x+s*.203,.407,.721],.016,646,tin,6)
    f.rod([x+s*.203,.064,.569],[x+s*.203,.361,.724],.012,644,pipe,6)
    f.block(x+s*.203,.047,.551,.045,.051,.23,644,pipe)
    f.rod([x+s*.083,.196,.774],[x+s*.083,.196,.604],.009,646,steel,6)
    f.rod([x+s*.083,.196,.604],[x+s*.083,0,.604],.012,646,tin,6)
  }
  f.lathe(x,.487,[
    [.041,.041,.396,.61],[.043,.043,.402,.847],[.035,.035,.414,.79],
    [.044,.044,.427,.967],[.042,.042,.492,.848],[.048,.048,.5,.844],
    [.046,.046,.517,1],[.028,.028,.526,.826],[.026,.026,.649,.852],
    [.039,.039,.651,.752],[.039,.039,.677,.776]
  ],644,pipe,9)
  f.rod([x,.48,.455],[x,.137,.451],.026,644,pipe,8)
  f.rod([x,.137,.462],[x,.137,.211],.027,644,pipe,8)
  f.rod([x,.137,.442],[x,.137,.471],.033,646,tin,8)
  faucet(f,x,b,active)
}

const cupColour=[[.247,.392,.332],[.562,.333,.164],[.158,.257,.391],[.626,.511,.364]]
export function beaker(f,x,v,h,m,pigment,inverted=true){
  if(inverted){
    f.lathe(x,v,[[.041,.041,h],[.044,.044,h+.004],[.041,.041,h+.01],
      [.031,.031,h+.091],[.03,.03,h+.099],[.027,.027,h+.1],[0,0,h+.098]],m,pigment,9)
  }else{
    f.lathe(x,v,[[.027,.027,h],[.031,.031,h+.008],[.04,.04,h+.095],
      [.043,.043,h+.102],[.038,.038,h+.106],[.035,.035,h+.101,.739],
      [.029,.029,h+.016,.47],[0,0,h+.016,.39]],m,pigment,9)
  }
}

function cups(f,b,c,p,r,center,length,z){
  const paint=c.paint.band
  f.block(center,.121,z-.031,length,.234,.031,644,tone(paint,1.417))
  f.block(center,.237,z-.027,length,.018,.031,646,steel)
  const n=Math.max(2,Math.ceil(length/1.398))
  for(let i=0;i<n;i++){
    const x=center+(.5-n*.5+i)*(length-.156)/(n-1)
    f.block(x,.028,z-.206,.031,.048,.18,646,tin)
    f.rod([x,.041,z-.186],[x,.212,z-.031],.011,646,tin,6)
  }
  const count=Math.floor(length/.159)
  for(let i=0;i<count;i++){
    const x=center+(.5-count*.5+i)*.159
    if(r()>p.density*1.07)continue
    const metal=c.style%2===0
    const col=metal?tone(steel,1.04+r()*.376):cupColour[(i+b.number)%cupColour.length]
    beaker(f,x+(r()-.5)*.021*p.disorder,.133+(r()-.5)*.077*p.disorder,z,metal?646:656,col)
    if(i%4===0){
      f.front(x,.247,z-.019,.053,.015,657,cream)
      f.label(String(i+1),x,.248,z-.012,.0095,ink,.047)
    }
  }
}

export function washFront(api,b,c,p){
  const f=schoolFitting(api,b.origin)
  const r=random(b.seed^0x746e8f)
  const pitch=.781,half=Math.min(4,Math.floor((b.w-1.771)/(pitch*2)))
  const reach=half*pitch+.273,z=.211
  f.rod([-reach,.137,z],[reach,.137,z],.05,644,tone(cream,.687),10)
  for(const s of [-1,1]){
    const x=s*reach
    f.rod([x,.137,.001],[x,.137,z+.039],.051,644,tone(cream,.82),9)
    f.rod([x,.137,.001],[x,.137,.04],.071,644,tin,9)
    f.rod([x,.137,z-.062],[x,.137,z+.036],.058,644,tone(cream,.712),9)
    f.shadow(x,.137,.0014,.276,.25,.581,.114)
  }
  for(let i=-half;i<=half;i++){
    const x=i*pitch
    basin(f,x,b,i===0)
    if(i&&r()<p.clutter*.412){
      f.block(x+.174,.189,.836,.071,.047,.019,656,[.757,.641,.459],.009)
    }
    // A reducing branch moulded onto the horizontal waste. The
    // narrower neck must disappear into the barrel above its axis.
    f.rod([x-.087,.137,z],[x+.087,.137,z],.053,644,tone(cream,.716),10)
    f.rod([x,.137,z+.017],[x,.137,z+.089],.034,644,tone(cream,.833),9)
    f.rod([x,.137,z+.075],[x,.137,z+.094],.038,644,tone(cream,.787),10)
    for(const s of [-1,1]){
      f.rod([x+s*.065,.137,z],[x+s*.096,.137,z],.056,644,tone(cream,.831),10)
    }
  }
  if(b.primary==='classChalk'){
    const length=reach-1.083
    for(const s of [-1,1])cups(f,b,c,p,r,s*(1.08+length*.5),length,1.367)
  }else cups(f,b,c,p,r,0,2*reach,1.371)
}

