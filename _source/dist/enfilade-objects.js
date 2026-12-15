// The fittings are in local metres. The room builder has already moved
// the floor, shadows and light probes to the correct split level.
import {fitting,domesticSeed} from './domestic.js'
import {pottedPlant} from './plants.js'
import {printUV} from './printing.js'

const {min,max,abs,sin,cos,floor,PI:pi}=Math
const iron=[.061,.079,.077],brass=[.456,.274,.097],old=[.153,.076,.044]
const ivory=[.849,.813,.694],ink=[.023,.014,.013],zinc=[.213,.236,.214]
const blue=[.071,.127,.218],red=[.269,.056,.031],green=[.056,.138,.101]
const sides=[-1,1]
const tint=(c,k)=>c.map(x=>x*k)
const profile=[[0,0],[.008,.014,.63],[.018,.023,1.128],[.024,.019],[.026,.007],[.041,.007],[.047,.002]]

// The quilt is stitched to a padded roll at both long edges. The grid
// carries its own grain coordinates over the rounded sides of the bed.
function bedding(o,c,r){
  const tone=tint(c.cloth,1.281)
  const kind=444+floor(r()*3)
  const n=28,m=30,tau=2*pi
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    const u=i/n,v=j/m,x=-.391+1.328*u
    const a=pi*.5*min(1,max(0,(abs(v-.5)-.32)/.18)),s=v<.5?-1:1
    const d=s*(min(.353,abs(v-.5)*1.103)+.104*sin(a))
    const fold=sin(u*6*pi+v*1.186)*.012+.006*sin(u*16*pi-v*5.49)
    const stitch=(.5+.5*cos(u*6*tau))**6+(.5+.5*cos(v*5*tau))**6
    const z=.386+.193*cos(a)+fold-.011*stitch
    const color=tint(tone,1-.084*stitch+.155*fold)
    const normal=[.191*cos(u*6*pi),s*sin(a),cos(a)]
    const k=o.put([x,d,z],normal,color,kind,x,1.262*v)
    if(i&&j)o.quad(k-m-2,k-m-1,k-1,k)
  }
  for(const s of sides)for(let j=0;j<20;j++){
    const p=k=>[-.39+1.327*k/20,s*.458,.383+.013*sin(.94*k+s)]
    o.bar(p(j),p(j+1),.008,ivory,20,5)
  }
  o.box(-.421,0,.554,.123,.861,.042,ivory,448,.017)
  for(const u of [-.462,-.374])o.box(u,0,.593,.006,.819,.004,blue,20)
}

function dayBed(o,c,r){
  const colour=r()>.48?iron:tint(c.trim,.814)
  o.shade(0,0,.005,2.553,1.427)
  o.box(0,0,.228,1.973,.902,.074,c.wood,668)
  o.box(0,0,.292,1.946,.867,.222,tint(ivory,.872),448,.04)
  o.box(-.732,0,.496,.414,.787,.154,ivory,448,.072)
  o.box(-.709,0,.553,.413,.793,.048,tint(ivory,.947),448,.022)
  for(const s of sides){
    o.box(.02,s*.403,.381,1.876,.018,.021,ivory,20)
    o.bar([-.884,s*.432,.442],[.892,s*.432,.442],.009,c.cloth,446,7)
    const x=s*1.011,H=s<0?.984:.715
    for(const v of sides){
      const y=v*.454
      o.turn(x,y,0,[[.031,.003],[.034,.046],[.019,.091],[.022,.231],[.036,.244],
        [.018,.294],[.016,H-.097],[.031,H-.082],[.023,H+.093]],colour,442,10)
      o.turn(x,y,H+.079,[[.024,0],[.017,.017],[.038,.052],[.036,.077],[.004,.088]],brass,31,11)
      if(s>0)o.bar([x,y,.266],[-x,y,.266],.023,colour,442,7)
    }
    const crest=y=>H+.15*(1-(y/.432)**2)
    for(let i=-4;i<=4;i++){
      const y=i*.093,h=crest(y)
      o.bar([x,y,.273],[x,y,h],.009,colour,442,6)
      const z=H-.113
      o.turn(x,y,z,[[.012,-.052],[.015,-.041],[.006,-.022],[.021,0],[.006,.022],
        [.015,.041],[.012,.052]],i%2===0?brass:colour,31,8)
    }
    for(let i=0;i<24;i++){
      const y=i*.0378-.454
      o.bar([x,y,crest(y)],[x,y+.0378,crest(y+.0378)],.014,colour,442,7)
    }
    o.bar([x,-.441,.527],[x,.441,.527],.011,colour,442,7)
  }
  bedding(o,c,r)
}

// A work in progress. One canvas reverses the printed picture hung
// nearby, with a streak of clean ground still showing at its edge.
function easel(o,c,p,r){
  const x=-.232,oak=tint(c.wood,1.327)
  o.shade(x,0,.003,1.547,1.242)
  for(const s of sides){
    o.bar([x+s*.441,.382,.018],[x+s*.077,-.168,1.927],.036,oak,668,5)
    o.box(x+s*.427,.37,.017,.089,.073,.043,old,668)
    o.bar([x+s*.377,.31,.247],[x,-.453,.271],.012,old,668,6)
  }
  o.bar([x,-.519,.021],[x,-.097,1.784],.037,c.wood,668,6)
  o.box(x,-.119,1.598,.069,.056,.421,oak,668)
  o.box(x,.169,.724,1.047,.138,.065,oak,668)
  o.box(x,.231,.769,1.074,.042,.044,brass,31)
  const portrait=r()<.372
  const w=portrait?.587:.893,H=portrait?.818:.656
  const point=(u,v,d=0)=>[x+w*(u-.5),.173-.228*v+d,.796+v*H]
  const normal=[0,.948,.315]
  const bottom=point(0,0)
  o.plane(bottom,[w,0,0],[0,-.228,H],normal,ivory,20)
  for(const s of [0,1]){
    o.bar(point(s,0),point(s,1),.018,oak,668,5)
    o.bar(point(0,s),point(1,s),.018,oak,668,5)
  }
  o.box(x,-.081,.787+H,.291,.108,.053,c.wood,668)
  o.disc(x,-.014,.811+H,.016,brass,31,8)
  const swap=r()<.18+.63*p.weirdness
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const uv=printUV(portrait?'portrait':'lake',swap?1-j:j,1-i)
    const k=o.put(point(.039+.912*j,.062+.903*i,.003),normal,[1,1,1],601,...uv)
    if(i&&j)o.quad(k-3,k-2,k-1,k)
  }
  const X=.578
  o.turn(X,0,0,[[.222,.018],[.114,.061],[.057,.128],[.042,.617],[.136,.703],[.207,.706]],c.wood,668,13)
  o.box(X,0,.701,.492,.459,.048,oak,668,.013)
  o.shade(X,0,.003,.719,.636)
  if(p.clutter<.089)return
  o.turn(X,-.041,.749,[[.046,0],[.058,.01],[.061,.109],[.065,.128],
    [.061,.133],[.055,.128],[.056,.039]],zinc,442,12)
  const pigments=[green,red,blue,ivory,[.827,.561,.123]]
  for(let i=0;i<7;i++){
    const tip=[X+(r()-.5)*.136,-.041+(r()-.5)*.117,.962+.112*r()]
    o.bar([X,-.041,.811],tip,.006,c.wood,668,5)
    o.bar(tip,[tip[0],tip[1],tip[2]+.051],.009,pigments[i%5],20,6)
  }
  o.turn(X,.112,.749,[[.142,.001],[.138,.013],[.003,.014]],ivory,20,18,.487)
  for(const [i,tone] of pigments.entries())o.turn(X+(i-2)*.041,.117,.764,
    [[.019,.001],[.014,.007],[0,.011]],tone,20,7)
}

function pots(api,o,c,p,r){
  const frame=tint(iron,1.293)
  o.shade(0,0,.003,2.45,1.064)
  for(const s of sides)for(const t of sides){
    const x=.772*s,y=.204*t
    o.bar([x,y,.015],[x,y,.863],.019,frame,442,8)
    o.turn(x,y,.851,[[.02,0],[.028,.02],[.016,.053],[.004,.067]],brass,31,7)
    o.bar([x,y,.102],[x*.74,y,.661],.009,frame,442,6)
  }
  for(const h of [.142,.649]){
    o.box(0,0,h,1.745,.456,.034,frame,442)
    for(const s of sides){
      o.box(0,s*.227,h+.013,1.747,.018,.044,frame,442)
      o.bar([-.821,s*.229,h+.069],[.821,s*.229,h+.069],.008,brass,31,6)
    }
  }
  o.bar([.772,-.208,.772],[-.772,-.208,.772],.011,frame,442,7)
  for(const [i,kind] of ['cane','spider','calathea'].entries()){
    const [x,y]=o.at((i-1)*.551,.017,0)
    pottedPlant(api,x,y,.683,{kind,seed:floor(r()*4294967296),scale:.877+.149*r(),detail:0})
  }
  if(p.clutter>.116){
    for(let i=-2;i<=2;i++){
      const x=i*.282
      const color=i%2?tint(c.wood,1.431):[.37,.154,.073]
      o.turn(x,.026,.176,[[.087,0],[.115,.128],[.127,.128],[.127,.154],
        [.114,.154],[.097,.027],[.002,.027]],color,20,13)
    }
  }
}

function linenPress(o,c,p,r){
  const wood=c.wood,trim=tint(wood,1.216)
  o.shade(0,0,.003,2.033,.941)
  o.box(0,-.194,.021,1.497,.067,1.872,tint(wood,.547),668)
  o.box(0,0,.037,1.497,.398,.531,wood,668)
  for(const z of [.029,.577,1.872])o.box(0,0,z,1.586,.486,.048,trim,668)
  for(const s of sides){
    o.box(s*.731,0,.566,.044,.417,1.331,trim,668)
    o.frame(s*.36,.201,.106,.679,.397,profile,trim,668)
    o.disc(s*.071,.223,.412,.023,brass,31,9)
  }
  for(let j=0;j<4;j++){
    const z=.608+j*.312
    o.box(0,.026,z,1.428,.39,.024,wood,668)
    o.box(0,.211,z+.013,1.426,.023,.024,trim,668)
    if(!p.clutter)continue
    for(let i=-2;i<=2;i++){
      if(r()>p.clutter+.322)continue
      const x=i*.273,y=.027+(r()-.5)*.037
      if((j+2*i)%3===0){
        const paint=r()>.5?green:blue
        o.turn(x,y,z+.022,[[.072,0],[.083,.014],[.079,.157],[.068,.183],[.05,.191]],ivory,20,11)
        o.turn(x,y,z+.022,[[.082,.041],[.081,.052]],paint,20,11)
        o.turn(x,y,z+.022,[[.076,.183],[.076,.198],[.033,.213],[.013,.219],[.019,.229],[0,.233]],paint,20,11)
      }else{
        const n=1+floor(5*r())
        for(let l=0;l<n;l++)o.turn(x,y,z+.024+l*.029,
          [[.052,0],[.086,.008],[.113,.037],[.115,.046],[.107,.046],[.084,.019],[0,.014]],ivory,20,13)
      }
    }
  }
}

function travellingCases(o,c,p,r,home){
  const trims=[old,green,blue],n=1+Math.round(p.density)
  o.shade(0,0,.003,1.693,.984)
  for(let i=0;i<n;i++){
    const z=i*.302,w=1.167-.152*i,d=.538-.046*i,skin=trims[floor(3*r())]
    o.box(0,0,z+.016,w,d,.287,skin,447,.021)
    for(const s of sides){
      const x=s*w*.316
      o.box(x,0,z+.009,.067,d+.013,.302,tint(c.wood,.62),668)
      o.box(x,d*.5+.013,z+.139,.075,.014,.083,brass,31)
      o.box(s*.146,d*.5+.034,z+.133,.067,.068,.071,c.wood,668)
      for(const t of sides){
        o.box(s*(w*.5-.041),t*(d*.5-.043),z+.009,.086,.093,.038,brass,31)
        o.box(s*(w*.5-.041),t*(d*.5-.043),z+.269,.086,.093,.038,brass,31)
      }
    }
    o.bar([-.147,d*.5+.072,z+.173],[.147,d*.5+.072,z+.173],.016,old,668,7)
    o.box(0,0,z+.197,w+.007,d+.008,.013,brass,31)
    o.panel(-.201,d*.5+.006,z+.209,.157,.067,ivory,20)
    o.text('B. '+home.day,-.201,d*.5+.008,z+.242,.032,ink,.122)
  }
}

function radiator(o,c){
  const frame=tint(c.trim,.948)
  for(const s of sides){
    const x=s*.631
    o.bar([x,-.023,.023],[x,-.023,.271],.024,zinc,442,8)
    o.turn(x,-.023,0,[[.048,.001],[.051,.012],[.033,.029],[.03,.049]],zinc,442,8)
  }
  for(const z of [.216,.789])o.bar([-.693,0,z],[.783,0,z],.043,frame,442,9)
  for(let i=-8;i<=8;i++){
    const x=i*.074
    o.box(x,.021,.172,.051,.157,.657,frame,442,.021)
    o.box(x,.099,.206,.038,.009,.591,tint(frame,.673),442)
  }
  o.bar([.768,0,.014],[.768,0,.789],.017,iron,442,8)
  o.turn(.768,0,.738,[[.033,0],[.041,.041],[.021,.067],[.021,.122]],brass,31,11)
  o.turn(.768,0,.843,[[.046,0],[.047,.031],[.043,.044],[.01,.047]],old,668,13)
  o.shade(0,0,.003,1.987,.542)
}

export function household(api,q,c,p,home){
  const a=q.stock,r=domesticSeed(q.seed^0x6a8e8d2)
  const o=fitting(api,a.x,a.y,a.nx,a.ny)
  if(a.type==='atelier')easel(o,c,p,r)
  if(a.type==='sleep')dayBed(o,c,r)
  if(a.type==='winter')pots(api,o,c,p,r)
  if(a.type==='china')linenPress(o,c,p,r)
  if(a.type==='bins')travellingCases(o,c,p,r,home)
  if(a.type==='radiator')radiator(o,c)
}
