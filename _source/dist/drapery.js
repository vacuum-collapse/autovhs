// Model the curtains as one continuous cut of cloth between a row of
// clips, a sloping holdback and the weighted lower hem. The centre
// edge travels further round the tie and hangs shorter at the floor.
import {domesticSeed} from './domestic.js'
import {kitchenTube} from './cabinetry.js'

const {sin,cos,min,max,sqrt,exp,PI:pi}=Math
const tau=2*pi
const tint=(rgb,gain)=>rgb.map(k=>k*gain)
const ivory=[.752,.717,.62],linen=[.452,.326,.153],brass=[.478,.295,.088],bronze=[.233,.144,.052]
const mix=(a,b,x)=>a+(b-a)*x
const ease=x=>(x=max(0,min(1,x)),x*x*(3-2*x))
const rows=[0,.009,.019,.032,.054,.083,.118,.165,.224,.286,.351,.405,
  .449,.474,.49,.5,.511,.529,.553,.596,.647,.712,.778,.85,.912,.953,.978,1]
const waisted=(h,p)=>h.cloth<.239||p.ornament>.385
const patterned=h=>h.cloth<.387?0:h.cloth>.822?2:1

// Stations are in material space. The .5 row follows the cord down
// from its hook. Both halves meet with a common, rounded throat.
export function wingCut(profile,home,bay,side){
  const {head,width}=bay,{family,disorder}=profile,edge=width*.5+.171
  const rng=domesticSeed(family^(side<0?0x25a6c:0x97e7))
  const tied=waisted(home,profile)
  const style=patterned(home)
  const slack=.051+.143*disorder
  const loops=(home.note>.37?6:5)+(rng()>.816?1:0)
  const phase=tau*rng(),twist=tau*rng()
  const header=min(edge-.161,.664+width*.084+.196*home.pattern+slack*(rng()-.5))
  const waist=.581+.037*home.sill+(.037+.066*disorder)*(rng()-.5)
  const bias=.049+.064*rng()
  const throat=.219+.073*rng()+.039*home.china
  const swing=.029+.087*rng()+.04*disorder
  const hem=tied?throat+.126+.143*rng()+.067*home.pattern:
    min(edge-.158,header*(.877+.223*rng()))
  const pull=tied?.039+.058*rng()+.018*disorder:.008+.028*rng()
  const atFloor=.003+(.002+.006*disorder)*rng()
  const approach=.074+.094*rng()
  const tangle=.07+.171*disorder
  const cord=tied&&home.note>.373
  const clasp=.547+.268*rng()
  const jute=home.pattern>.741?[.251,.147,.079]:linen
  const peak=.048+.013*rng()
  const topReach=tied?min(header,edge-.129):header
  const outerFoot=tied?min(.037,swing*.39):.017+.043*rng()
  const tieLeft=edge-swing,tieRight=tieLeft-throat
  const belt=a=>{
    const cap=sqrt(max(0,4*a*(1-a)))
    return [side*(tieLeft-a*throat),.247+.079*cap,
      head*(1-waist)+.014+(.5-a)*bias-.025*cap]
  }
  function drape(a,t){
    const lower=t>.5
    const u=lower?(t-.5)*2:1-t*2
    const away=ease(u*5.58)
    const span=lower?hem:topReach
    const w=lower?.36*ease(u)+.64*(1-exp(-2.836*u))/.94134:
      1-(1-u)**1.374
    const broad=tied?w*(.285+.715*away):1
    const relaxed=lower?mix(.38,.76,u):mix(.257,.56,u)
    const edgeT=lower?outerFoot:0
    const [X,,Z]=belt(a)
    const crest=head+.023-.017*sin(pi*a*loops)**2
    const floor=atFloor+pull*(.247*a+.753*a**4)
    const time=lower?mix(Z,floor,u):mix(Z,crest,u)
    const offset=.031*sin(phase+a*6.67+t*4.43)+.026*sin(t*7.318+twist+a*2.849)
    const widthFactor=1+.22*sin(twist+3.26*a)+.19*cos(11.13*a+phase+t*2.814)
    const fan=sin(pi*u)*(tied?1:.521)*(.291+.773*a)
    const lift=sin(pi*min(t*2,1.))**2
    // More folds crowd beneath the leading edge. A fold forks into
    // smaller wrinkles above the waist, then opens again under gravity.
    const warp=.138*sin(phase+6.78*a)+.092*cos(twist+12.63*a)
    const diagonal=tangle*sin(phase+a*3.93+t*7.863)*fan+.31*offset
    const turn=.112*sin(t*5.79+a*3.884+twist)*t**3
    const angle=tau*(loops*a+warp+diagonal+turn+.016*sin(17.16*t+phase+5.31*a))
    const wrinkle=.221*sin(1.977*angle+twist+4.917*t)
    const pluck=.212*sin(3.043*angle+phase+18*t)*(1-ease(t/.17))
    const pinch=cos(angle+.276*sin(angle))+wrinkle+pluck
    const sway=.013*sin(phase+4.891*t)+.012*cos(8.06*a+3.112*t+phase)
    const amplitude=peak*widthFactor*(.897+.111*lower)
    const looseDepth=.277+sway+.009*lower+amplitude*pinch
      +.017*fan*cos(tau*a+phase)+.014*t**6
    const d0=.219+.078*sqrt(max(0,4*a*(1-a)))+.019*pinch
    const heading=1-ease(t/.054)
    const depth=mix(mix(d0,looseDepth,broad),.282,.352*heading)
    const d=depth<.219?.199+.02*exp((depth-.219)*50):
      depth>.351?.371-.02*exp((.351-depth)*50):depth
    // The width draw is strongest at the tie. The outer edge moves
    // gently toward the glass while the inner edge trails behind it.
    const drapeEdge=side*(edge-edgeT-a*span)
    let x=mix(X,drapeEdge,broad)
    if(!tied)x=side*(edge-mix(0,outerFoot,t)-a*mix(topReach,hem,t))
    x+=side*((.0084*sin(angle)+.013*sin(tau*a*1.17+twist+t*2.58))*(1-heading)
      +offset*fan+(.063+.037*a)*fan*(lower?1:-1)*cos(twist)*relaxed)
      *(tied?away:1)
    if(tied)x-=side*approach*a*fan*(lower?-.093:.469)*away
    const bunch=t**4*(.004*(1-cos(angle+.317))+.007*sin(phase+11.72*a)**2)
    const drapeZ=tied?time:mix(crest,floor,t)
    const z=drapeZ+bunch+(.032*offset+.016*sin(angle+4.918*t))*fan
      +.023*lift*sin(phase+10.98*a-7.82*t)+.017*fan*phase/tau
    const border=min(a,1-a)
    const under=tied?.39*(1-ease((u-.016)/.161)):0
    const shadow=.774+.242*pinch+.093*cos(.463*angle+twist)
    const gain=shadow*(1-under)*(1-.18*exp(-48*border)-.246*t**14-.173*heading)
    const sky=ease((width*.5-Math.abs(x)+.114)/.422)*ease((z-bay.sill+.132)/.379)
      *ease((head+.068-z)/.344)
    const through=sky*(.103+.423*(1-ease((pinch+.913)/1.978)))*(.33+.67*away)
    return [[x,d,z],gain,2*style+a,t,through]
  }
  return {drape,rows,loops,tied,cord,jute,style,clasp,belt,edge,tieLeft,tieRight,throat,side,phase}
}

// Gathered thread is dark at the neck of a tassel. Shorter filaments
// break the silhouette below the knot, instead of ending in a hard rim.
function tassel(o,[x,d,z],jute,phase,s){
  const u=x+.009*s,y=d+.007,a=z-.107
  kitchenTube(o,[[x,d,z],[x+.013*s,d+.007,z-.027],[u+.003*s,y,z-.063],
    [u,y,a]],.0057,tint(jute,.733),265,6)
  o.turn(u,y,a-.035,[[0,0],[.011,.002],[.018,.021],[.013,.029],[.004,.036]],jute,265,9)
  o.turn(u,y,a-.044,[[0,0],[.012,.003],[.013,.012],[.009,.015]],brass,31,9)
  const n=24
  for(let i=0;i<=n;i++){
    const t=i/n,b=t*tau,r=.039+.008*cos(phase+9*b),hang=.132+.006*cos(7*b)
    for(let j=0;j<=3;j++){
      const v=j/3
      const angle=b+.17*v
      const radius=.012+(r-.012)*v**1.381
      const xx=u+radius*cos(angle)+s*.014*v,yy=y+radius*sin(angle)
      const normal=[cos(angle),sin(angle),.19]
      const key=o.put([xx,yy,a-.042-hang*v],normal,jute,265,t,v,
        (.824+.204*sin(phase+11*b))*(.527+.627*ease(v*2)))
      if(i&&j)o.quad(key-5,key-4,key-1,key)
    }
  }
}

function tieback(o,wing,cloth){
  const {cord,jute,clasp,belt,edge,tieLeft,tieRight,side,phase,style}=wing
  const X=side*(edge+.023),Z=belt(0)[2]+.086
  const hook=[X,.054,Z]
  o.disc(X,.007,Z,.021,bronze,31,9)
  o.bar([X,.003,Z],hook,.0074,brass,31,7)
  o.bar([X,.05,Z-.003],[X,.067,Z+.021],.006,brass,31,7)
  const path=[hook,[X,.104,Z-.018],[side*(tieLeft+.031),.177,Z-.046]]
  const n=24
  for(let i=0;i<=n;i++){
    const a=pi*i/n,t=.5-.5*cos(a)
    const [x,d,z]=belt(t)
    path.push([x+side*.014*cos(a),d+.004,z])
  }
  path.push([side*(tieRight-.019),.207,belt(1)[2]+.007],
    [side*(tieRight+.009),.181,belt(1)[2]+.024],
    [side*(tieLeft-.007),.172,Z-.019],hook)
  if(cord){
    const strand=tint(jute,.914)
    for(const f of [-1,1]){
      const lead=path.map(([x,d,z],i)=>[x,d+.0021*cos(i*1.571+f),
        z+f*(.0062+.002*cos(.442*i+phase))])
      kitchenTube(o,lead,.0066,strand,265,7)
    }
    const p=belt(clasp)
    p[1]+=.008
    o.bar([p[0]-.014,p[1],p[2]],[p[0]+.014,p[1],p[2]-.01],.017,
      tint(jute,.847),265,8)
    tassel(o,p,jute,phase,side)
  }else{
    // A three-inch doubled strip. Its upper welt bears the weight.
    const welt=[]
    for(let i=0;i<path.length;i++){
      const [x,d,z]=path[i]
      const [x0,d0,z0]=path[max(0,i-1)],[x1,d1,z1]=path[min(path.length-1,i+1)]
      const norm=Math.hypot(x1-x0,d1-d0)
      const normal=[side*(d1-d0)/norm,-side*(x1-x0)/norm,.112]
      const span=.043*(.521+.479*ease(min(i,path.length-1-i)/3))
      for(let j=0;j<=3;j++){
        const f=j/3-.5
        const rise=f*span*2
        const shift=side*rise*min(.534,max(-.534,(z1-z0)/norm))
        const b=d+.006*sin(pi*j/3)
        const key=o.put([x+shift,b,z+rise],normal,tint(cloth,.913),440,
          2*style+i/path.length,.468+f*.073,.779+.281*(1-Math.abs(f)))
        if(i&&j)o.quad(key-5,key-4,key-1,key)
        if(j===3)welt.push([x+shift,b+.002,z+rise-.004])
      }
    }
    kitchenTube(o,welt,.0025,tint(cloth,1.176),265,5)
  }
}

export function dressWing(o,bay,wing,cloth){
  const {rows,drape,tied,loops,side,phase}=wing
  const {head}=bay
  // Return the open selvedge round the back. A little of the lining
  // remains visible just inside each of the two standing edges.
  for(const a of [0,1]){
    for(let i=0;i<rows.length;i++){
      const [[x,d,z],g,u,v]=drape(a,rows[i])
      const s=(a?1:-1)*side
      for(let j=0;j<=2;j++){
        const x1=j===1?x-s*.004:x+j*s*.006
        const n=[-s*(j===1?.93:.61),j===2?-.72:.47,.031]
        const key=o.put([x1,d-j*.009,z],n,j===2?ivory:cloth,440,u,v,g*.719)
        if(i&&j)o.quad(key-4,key-3,key-1,key)
      }
    }
  }
  for(let i=0;i<=loops;i++){
    const [[x,d,z]]=drape(i/loops,0)
    const path=[],tip=.0047*sin(i*1.936+phase)
    for(let j=0;j<=9;j++){
      const a=tau*j/9
      path.push([x+tip*cos(a),.282+.021*cos(a),head+.053+.023*sin(a)])
    }
    kitchenTube(o,path,.0027,brass,31,5)
    o.bar([x,.282,head+.031],[x,d,z-.012],.0031,bronze,31,5)
    o.box(x,d+.002,z-.016,.014,.006,.02,brass,31)
  }
  for(let i=0;i<9;i++){
    const [[x,d,z]]=drape((i+.5)/9,1)
    if(z>.151)continue
    const radius=.067+.47*z
    o.contact(x,d-.009,.00038,.069,.061,radius,.434*(1-ease(z/.131)))
  }
  if(tied)tieback(o,wing,cloth)
}

// Two, occasionally three, separate swag panels. Each is pinned at the
// corners of the pole and sags further into the opening along its free edge.
export function gatheredHeading(o,room,bay,cloth){
  const h=room.custom.home
  if(room.profile.ornament<.492||h.note<.421||!waisted(h,room.profile))return
  const {head,width}=bay,n=width>2.95?3:2
  const behind=room.custom.bays&&h.pattern>.621
  const span=width+.314,panel=span/n,lip=head+(behind?-.032:.018)
  const tone=tint(cloth,.884)
  for(let k=0;k<n;k++){
    const sign=k%2?-1:1,depth=.217+.061*sin(k*2.824+h.note*6.28)
    const N=30,M=21
    for(let i=0;i<=N;i++){
      const a=i/N,x=panel*(k+a)-.5*span+(a-.5)*.117
      const centre=sin(pi*a)**.719
      for(let j=0;j<=M;j++){
        const v=j/M
        const turn=tau*(v*3.129+.183*sin(7.139*a+1.242*v+1.6*k)+.273*a)
        const curl=.017*sin(turn)
        const sag=.011+(depth+.036)*v**1.157
        const inset=(v-.5)*.048*cos(pi*a)+.027*sin(pi*(a+v))
        const z=lip-.047*v-centre*(sag+.013*cos(turn))+.014*sin(7.47*a+sign*1.63*v)
        const d=(behind?.348:.409)+curl+.013*sign+.012*centre+.004*sin(2.927*k+v)
        const normal=[cos(pi*a)*.28,1,.418*cos(turn)]
        const shade=(.542+.341*sin(turn+.21)+.132*centre+.134*v)*(1-.04*sign)
        const key=o.put([x+inset,d,z],normal,tone,440,2*patterned(h)+a,v*.223+.377,shade)
        if(i&&j)o.quad(key-M-2,key-M-1,key-1,key)
      }
    }
  }
  // Pole pocket above the swags. The narrow stitched channel between
  // the two rows of gathers takes a little depth out of the cloth.
  const N=n*52,folds=N/4.42
  for(let i=0;i<=N;i++){
    const a=i/N,x=(a-.5)*(span+.113)
    for(let j=0;j<=5;j++){
      const v=j/5
      const f=sin(tau*folds*a+.997*sin(16.781*a)+.739*sin(v*5.26+13*a))
      const neck=j===2||j===3
      const z=lip+.068-.118*v+.008*f+.007*cos(a*32.58)
      const d=(behind?.351:.431)+f*(neck?.006:.014)+(neck?0:.008)
      const key=o.put([x,d,z],[.472*f,1,.13],tone,440,2*patterned(h)+a,.372+v*.061,
        (.764+.197*f)*(neck?.697:.98))
      if(i&&j)o.quad(key-7,key-6,key-1,key)
    }
  }
}
