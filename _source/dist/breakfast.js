import {provisions} from './house-paper.js'
import {washup,dishStack,teaCup,dishShader} from './washup.js'
import {domesticSeed,fitting} from './domestic.js'
import {kitchenTube} from './cabinetry.js'
import {brewerShader,dripBrewer,popupToaster,applianceCord} from './brewing.js'

const ivory=[.821,.792,.668],cream=[.745,.632,.418],porcelain=[.863,.874,.832]
const chrome=[.851,.867,.862],steel=[.649,.682,.709],brass=[.529,.321,.091]
const fern=[.038,.246,.143],indigo=[.023,.085,.181],red=[.424,.063,.029]
const ink=[.017,.015,.013],honey=[.637,.31,.069],blue=[.057,.162,.232]
const buff=[.652,.418,.109],rust=[.233,.082,.021],wax=[.103,.114,.111]
const pi=Math.PI,tint=(a,k)=>a.map(v=>v*k)

export const breakfastShader=`
  ${dishShader}
  ${brewerShader}
  }else if(kind==375){
    // Offset transfer on a fired stoneware canister. Keep the fine
    // print away from the heavy rolled lip and foot.
    vec2 p=uv;
    vec3 kiln=tex(patina,plane*5.257);
    vec3 salt=tex(wear,plane*3.052);
    float r=fract(p.x*19.)-.5;
    float h=(p.y-.659)*15.;
    float wedge=line(length(vec2(1.33*r,h+.813*r))-.219,.061);
    float ink=.631*line(p.y-.611,.008)+.63*line(p.y-.706,.008);
    ink+=.72*line(p.y-.337,.009)+wedge*(1.-smoothstep(.007,.071,fwidth(p.y)));
    c=vec3(.864+.118*kiln.g+.157*salt.b-.231*muck);
    c*=1.-vec3(.687,.461,.376)*min(ink,1.)*(1.-.514*upkeep.z*kiln.b);
    vec3 R=reflect(-v,normalize(n+.027*(salt.gbr-.511)));
    highlight(R,.074+.116*upkeep.z,.302);
  }else if(kind==376){
    // The thermal paper has a sharp red stripe as the roll runs out.
    vec3 fibre=tex(carpet,plane*5.06);
    float edgeDark=1.-smoothstep(.0,.034,edge(min(uv,1.-uv)));
    float warning=line(uv.x-.891,.028)*(.37+.62*fibre.g);
    c=vec3(.872+.207*fibre.r-.153*edgeDark-.11*muck);
    c*=1.-warning*vec3(.0,.281,.297);
    c*=vec3(1.,.992,1.-.128*upkeep.y);
    c+=vec3(.113,.087,.042)*line(uv.y-.18,.013);
    highlight(reflect(-v,n),.219,.053);
  }else if(kind==377){
    // Mottled wax on the fruit, with a depression around the stalk.
    vec3 dots=tex(carpet,plane*6.413);
    vec3 pulp=tex(wear,plane*3.74);
    float fleck=smoothstep(.579,.811,dots.g+.153*pulp.r);
    float groove=sin(uv.x*31.416+.1)*.067;
    c=vec3(.547+.227*dots.b+.613*pulp.r+.233*fleck+groove);
    c+=vec3(.166,.044,.008)*smoothstep(.483,.742,pulp.g);
    c*=1.-.279*muck;
    vec3 R=reflect(-v,normalize(n+.048*(dots.gbr-.511)));
    highlight(R,.141+.173*upkeep.z,.262);
`

// A support rectangle for every item on the worktop. Reserve the entire
// microwave footprint and its dropped cord on BOTH visits. An individual
// item can change yaw or fall back into its unrotated slot without moving
// any of the earlier accepted objects, including their cables.
export function counterPlan(room,g){
  const {profile:p,custom:{home}}=room
  const support=[[g.left+.013,g.cookLeft-.013]]
  if(g.cooker&&g.right-g.cookRight>.056)support.push([g.cookRight+.014,g.right-.014])
  const keep=[[-1.408,-.369,.074,.687],[-.361,.359,.081,.686],[.311,.502,.076,.609]]
  const items=[]
  const occupied=(l,h,a,b)=>keep.some(([L,H,A,B])=>l<H+.005&&h>L-.005&&a<B+.005&&b>A-.005)
  function place(type,x,y,w,d,yaw,index=0){
    const R=domesticSeed(p.seed^Math.imul(Math.floor(x*8192)+1,0x71b1a3))
    for(let i=0;i<5;i++){
      const n=(1-i*.25)*p.disorder
      const angle=(R()-.5)*yaw*n
      const q=x+(R()-.5)*.043*n,D=y+(R()-.5)*.028*n
      const c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle))
      const A=(w*c+d*s)*.5,B=(d*c+w*s)*.5
      const left=q-A,right=q+A,back=D-B,front=D+B
      if(back<.087||front>.671)continue
      if(!support.some(([L,H])=>left>=L&&right<=H))continue
      if(occupied(left,right,back,front))continue
      keep.push([left,right,back,front])
      const item={type,index,q,d:D,angle,left,right,back,front}
      items.push(item)
      return item
    }
    return null
  }
  if(p.density>.219)place('brewer',.649,.277,.222,.264,.14)
  if(p.density>.514)place('toaster',.903,.271,.186,.312,.163)
  if(p.clutter>.127)place('cup',.619,.544,.173,.096,1.56)
  if(p.clutter>.232)place('receipt',.851,.552,.131,.189,.571)
  const tail=g.cooker?g.cookRight:1.074,size=g.right-tail
  const n=Math.min(5,Math.floor(size/.143),Math.floor(p.clutter*6.53+.72))
  for(let i=0;i<n;i++)place('canister',tail+.093+.143*i,.219,.123,.123,.274,i)
  if(p.clutter>.428&&size>.301){
    const fruit=p.clutter>.623||home.note>.531
    place(fruit?'fruit':'cups',tail+.17,.493,.271,.254,.251)
  }
  if(p.clutter>.618&&size>.51)place('canister',tail+.411,.497,.123,.123,.57,5)
  return items
}

// The rounded, glazed vessel is pinched below a slip-fit beech lid.
// A brass card holder projects just far enough for the thick label.
function canister(o,x,d,z,index,home){
  const name=['TEA','COFFEE','SUGAR','FLOUR','RICE','SALT','COCOA','SPICE'][index]
  const h=[.153,.179,.146,.182,.16,.124,.159,.119][index],r=.057
  const body=home.china>.628?cream:ivory
  const tone=home.pattern<.511?[.324,.156,.061]:[.228,.114,.037]
  o.turn(x,d,z,[[.045,0],[.046,.003],[.051,.004],[.056,.009],
    [r,.018],[r,h-.031],[.055,h-.023],[.051,h-.017],[.053,h-.009],
    [.055,h-.004],[.053,h],[.047,h],[.046,h-.011]],body,375,20)
  o.turn(x,d,z+h,[[.054,-.002],[.058,.001],[.059,.008],[.057,.011],
    [.046,.015],[.023,.017],[.015,.021],[.013,.026],[.016,.031],
    [.015,.035],[.011,.037],[0,.038]],tone,361,18)
  o.turn(x,d,z+h,[[.059,.001],[.059,.004],[.058,.005]],brass,31,18)
  const y=d+r+.0023,H=z+.52*h
  for(const s of [-1,1]){
    o.box(x+s*.033,d+.052,H-.011,.007,.015,.022,brass,31)
    o.disc(x+s*.031,y+.003,H,.0028,steel,370,7)
  }
  o.frame(x,y,H-.016,.077,.032,[[0,-.002],[0,.001],[.002,.003],[.004,.003],
    [.005,.001]],brass,31)
  o.panel(x,y+.001,H-.012,.067,.024,tint(porcelain,.947),20)
  o.text(name,x,y+.002,H,.0087,ink,.059,{font:'serif',tracking:.114})
  o.shade(x,d,z+.001,.195,.184)
}

function utensilHolder(o,x,d,z,body,n,r){
  o.turn(x,d,z,[[.033,0],[.037,.005],[.038,.081],[.04,.086],
    [.039,.091],[.036,.093],[.034,.09],[.033,.013],[0,.012]],body,369,13)
  for(let i=0;i<n;i++){
    const a=pi*(2*i/n+.16),dx=Math.cos(a),dy=Math.sin(a)
    const h=.141+.043*r(),q=.02+.042*r()
    const X=x+q*dx,Y=d+q*dy,Z=z+h
    const handle=i%2?[.421,.238,.126]:steel
    o.bar([x-.02*dx,d-.02*dy,z+.017],[X,Y,Z],.0037,handle,i%2?361:370,6)
    if(i===1){
      o.box(X,Y,Z-.007,.038,.007,.047,handle,361,.0027)
      for(const s of [-1,0,1])o.panel(X+s*.008,Y+.004,Z+.002,.003,.026,rust,361)
    }else{
      const k=i%2?.02:.015
      o.turn(X,Y,Z-.012,[[.003,0],[.471*k,.009],[k,.026],[.912*k,.037],
        [.617*k,.042],[0,.048]],handle,i%2?361:370,9,.471)
    }
  }
}

export function fillShelves(o,x,w,z,room,g,rack){
  const {profile:p,custom:{home}}=room
  const random=domesticSeed(p.family^(rack?0x2d04d:0x9fe5a))
  const color=home.china>.641?blue:home.china>.28?fern:red
  // Through a barely open door only the edges by the latch are visible.
  // Leave the opposite half dark, with its back and shelf still present.
  if(!rack){
    const u=x+g.s*(w*.5-.147)
    for(let i=0;i<3;i++){
      const tone=i===1?ivory:blue
      o.box(u,.171,z+.257*i,.184,.131,.157,tone,20)
      o.box(u,.171,z+.257*i+.157,.19,.139,.014,cream,260)
    }
    return
  }
  const span=w*.276
  const A=x-span,B=x+span
  const n=2+Math.floor(p.density*3+p.clutter*2)
  dishStack(o,A,.207,z,.095,n,porcelain,color,p.seed)
  if(p.density>.413){
    dishStack(o,B,.198,z,.083,1+Math.floor(p.clutter*3),ivory,color,p.seed+11,true)
    if(w>.54)teaCup(o,x,.232,z,color,1,false,true)
  }
  if(p.clutter<.134&&p.density<.54)return
  const Z=z+.257
  canister(o,A,.214,Z,6,home)
  if(p.clutter>.143)canister(o,x,.207,Z,7,home)
  if(p.density>.63)utensilHolder(o,B,.214,Z,porcelain,4,random)
  const top=z+.514
  if(p.clutter>.247){
    provisions(o,A,.143,top,.131,.092,.211,'oats')
    provisions(o,x,.174,top,.111,.094,.176,'mint')
    dishStack(o,B,.198,top,.09,n-1,ivory,blue,p.family,true)
  }else if(p.density>.663){
    dishStack(o,A,.201,top,.094,2,ivory,fern,p.family,true)
  }
}

function teaspoon(o){
  // The perceptible lip of the bowl is under a millimetre thick.
  // A stamped, flattened handle bends back onto the receipt.
  const x=.023,d=.041,z=.0021
  o.turn(x,d,z,[[.001,0],[.008,.0013],[.011,.0034],[.012,.0061],
    [.0118,.0068],[.01,.0054],[.008,.0029],[0,.001]],chrome,370,15,1.67)
  const shape=[[.011,.0061,.005],[.014,.0067,.0049],[.021,.008,.0031],
    [.031,.0078,.0027],[.057,.0056,.0024],[.086,.0027,.0033],
    [.108,.0016,.0048],[.116,.0012,.0057],[.121,.0012,.0049],[.123,.0012,.0027],[.124,.0012,0]]
  for(let i=0;i<shape.length;i++){
    const [u,h,w]=shape[i],v=x+.193*u
    for(const [j,l] of [-1,0,1].entries()){
      const k=o.put([v+l*w,d-u,z+h+(j===1?.0006:0)],[l*.29,.051,.953],steel,370)
      if(i&&j)o.quad(k-4,k-3,k-1,k)
    }
  }
}

function receipt(o,room){
  const {home}=room.custom,p=room.profile
  const w=.081,d=.179,x=-.009
  const paper=tint(porcelain,.947)
  const bands=[[-.5,.0084],[-.46,.003],[-.419,.0013],[.19,.0012],
    [.34,.0013],[.421,.0024],[.482,.0077],[.5,.0083]]
  for(let i=0;i<bands.length;i++){
    const [y,h]=bands[i],[Y,Z]=bands[Math.max(0,i-1)]
    const a=i?Math.atan2(h-Z,(y-Y)*d):-.431
    for(let j=0;j<=4;j++){
      const bend=p.disorder*.0043*Math.max(0,y-.346)*(4-j)
      const k=o.put([x+(j*.25-.5)*w,y*d,h+bend],[0,-Math.sin(a),Math.cos(a)],
        paper,376,j*.25,y+.5,.923+.059*Math.cos(h*231))
      if(i&&j)o.quad(k-6,k-5,k-1,k)
    }
  }
  o.stamp('CENTRAL',x,-.065,.0024,.0064,ink,.061,{font:'serif',tracking:.151})
  o.stamp('AUG '+home.day+'  1996',x,-.054,.0025,.0039,wax,.057,{font:'regular'})
  for(const a of [-.046,.029])o.shelf(x,a,.0021,.068,.001,ink,20)
  const rows=[['COFFEE','4.29'],['MILK','1.16'],['OATS','1.79'],['SOAP','2.15'],
    ['CELLS','3.29'],['TAX','.52'],['TOTAL','13.20']]
  for(let i=0;i<rows.length;i++){
    const [label,price]=rows[i],y=-.038+i*.0105+(i===6?.011:0)
    const col=i===6?ink:wax
    const h=i===6?.0054:.0043
    o.stamp(label,x-.017,y,.0024,h,col,.029,{font:'regular'})
    o.stamp(price,x+.019,y,.0024,h,col,.021,{font:'regular'})
  }
  o.stamp('THANK YOU',x,.052,.0028,.0039,wax,.058,{font:'regular',tracking:.183})
  o.shade(x-.006,.008,.00072,.122,.238)
  teaspoon(o)
  const r=domesticSeed(p.seed^0xb8c1317)
  const n=Math.floor(38*(1-p.cleanliness))
  for(let i=0;i<n;i++){
    const x=.039+.018*r(),y=-.038+.091*r()
    const size=.0012+.002*r()
    o.shelf(x,y,.0009,size,.78*size,i%3?cream:buff,20)
  }
}

function apple(o,x,d,z,body,k){
  o.turn(x,d,z,[[.012,0],[.023,.003],[.031,.011],[.036,.033],
    [.035,.047],[.032,.053],[.026,.061],[.017,.063],[.012,.061],
    [.006,.055],[0,.054]],body,377,12)
  o.bar([x,d,z+.054],[x+.009*k,d+.003,z+.073],.0013,rust,361,6)
}

function fruitBowl(o,room){
  // Settle fruit into a flared dish by solving for the floor or the
  // highest lower sphere in contact, with a final central apple above.
  const {profile:p}=room
  o.turn(0,0,0,[[.058,.0],[.062,.004],[.058,.008],[.081,.017],
    [.097,.025],[.112,.044],[.117,.067],[.119,.071],[.114,.073],
    [.109,.059],[.104,.044],[.087,.026],[.067,.019],[0,.015]],ivory,375,20)
  o.turn(0,0,.066,[[.116,0],[.119,.001],[.12,.004],[.119,.006],[.114,.007]],indigo,148,19)
  const n=p.clutter>.741?6:5,layers=[],r=domesticSeed(p.family^0xe2a51)
  for(let i=0;i<n;i++){
    const a=pi*.4*i+.27*r()*p.disorder,R=i<5?.065:0
    const x=R*Math.cos(a),d=R*Math.sin(a)
    let z=i<5?.026:.014
    for(const [u,y,h] of layers){
      const sq=.069*.069-(x-u)**2-(d-y)**2
      if(sq>0)z=Math.max(z,h+Math.sqrt(sq))
    }
    layers.push([x,d,z])
    const body=[red,buff,[.261,.318,.041]][Math.floor(3*r())]
    apple(o,x,d,z,body,r()*2-1)
  }
  o.shade(0,0,.001,.251,.235)
}


export function breakfast(api,o,room,g){
  const {home}=room.custom,{X,s}=g
  const items=counterPlan(room,g)
  washup(api,o,room,g)
  for(const slot of items){
    const {q,d,angle,index,type}=slot
    const [x,y]=o.at(X(q),d,.941)
    const a=fitting(api,x,y,-Math.sin(angle),-Math.cos(angle),.941)
    if(type==='brewer'){
      dripBrewer(api,a,room)
      applianceCord(o,g,slot,true)
    }else if(type==='toaster'){
      popupToaster(a,room)
      applianceCord(o,g,slot,false)
    }else if(type==='cup'){
      const glaze=home.casework>.653?ivory:blue
      teaCup(a,0,0,0,glaze,s,home.note>.386?2:false,false,true)
    }else if(type==='receipt')receipt(a,room)
    else if(type==='canister')canister(a,0,0,0,index,home)
    else if(type==='fruit')fruitBowl(a,room)
    else if(type==='cups'){
      for(const k of [-1,1])teaCup(a,k*.049,k*.035,0,k<0?ivory:blue,k)
    }
  }
}
