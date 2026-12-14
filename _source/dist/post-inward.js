import {postKit} from './post-kit.js'
import {mainFloor,postRoll} from './post-plan.js'
import {packet,mailSack,letterPile} from './post-stock.js'
import {postTub} from './post-assets.js'
const {unit,tint,front,up,down,ink,rubber,red,zinc,brass,silver,ceramic,gold,finishes,fixture,sides}=postKit
const guard=[.393,.414,.391],cast=[.159,.176,.162],foot=[.089,.091,.086]

// Receiving hoppers along the outside wall. All chutes are authored
// from the masonry outwards. No item projects into the crossing route.
function mouth(t,p,r){
  const {block,rod,label,quad,face,screw}=t
  const paint=finishes[p.paint],lining=[.021,.022,.021]
  const rise=p.long?.164:0
  block(0,-.076,1.982+rise,1.245,.149,1.189,paint,835,0,8|16)
  face([-.52,-.154,2.033+rise],[1.04,0,0],[0,0,.842],front,lining,846,.47)
  block(0,-.161,2.822+rise,1.269,.147,.283,ceramic)
  block(0,-.227,2.808+rise,1.237,.121,.046,ink)
  for(const s of sides){
    const x=s*.512
    block(x,-.183,2.042+rise,.041,.067,.77,zinc,836)
    block(x+s*.053,-.177,2.019+rise,.074,.054,.849,paint)
    for(const z of [2.209,2.64])screw(x+s*.058,-.208,z+rise,.013)
  }
  rod([-.544,-.23,2.742+rise],[.544,-.23,2.742+rise],.025,zinc,836,9)
  // Narrow hanging rubber leaves, with chips, lifting at different
  // heights over the goods entering the room.
  for(let i=0;i<8;i++){
    const x=(i-4)*.123,a=-.226,b=a-.023-r()*.086
    const z=2.124+rise+r()*.109,h=2.745+rise
    const roll=r()*.037
    const c=tint(rubber,.57+.719*r())
    quad([x,a,h],[x+.121,a,h],[x,b,z],[x+.119,b-roll,z+.016],unit([0,-1,.076]),c,846)
    block(x+.061,-.237,h-.026,.069,.023,.049,zinc,836,0,1|2|8|16|32)
    if(!p.bank)screw(x+.061,-.253,h,.007)
  }
  const i=(p.number-8+16)%16
  label('postSlot'+i,0,-.238,2.959+rise,.374,.207,601,1.064)
  label('postWarning',-.416,-.238,2.959+rise,.192,.14,600)
  label('postWalk'+(p.number%8),.412,-.238,2.959+rise,.287,.127)
  // Raised guide on a folded sheet. The lip rounds out at the point
  // where the load transfers to the bag hoop or the passive rollers.
  slipway(t,p,rise,paint)
}

function slipway(t,p,rise,paint){
  const {api,pt,dir,rod,block,quad,colour}=t
  const W=p.bag?.286:.404,steps=p.bank?7:13
  let prev
  // The receiving surface is continuous with a shallow trough across
  // its width. Carry the tangent and the brushed grain around the bend.
  for(let i=0;i<=steps;i++){
    const f=i/steps,k=1-f
    const cubic=(a,b,c,d)=>k*k*k*a+3*k*f*(k*b+f*c)+f*f*f*d
    const derivative=(a,b,c,d)=>3*((b-a)*k*k+2*(c-b)*f*k+(d-c)*f*f)
    const z0=2.079+rise,z1=1.727+rise*.84,z2=1.174+rise*.061
    const y=cubic(-.152,-.463,-.664,-1.149),z=cubic(z0,z1,z2,1.132)
    const dy=derivative(-.152,-.463,-.664,-1.149),dz=derivative(z0,z1,z2,1.132)
    const n=unit([0,dz,-dy]),w=.496+(W-.496)*f
    const a=colour(guard,front,[0,y,z]),b=colour(guard,up,[0,y,z])
    const v=n[2]*n[2],light=a.map((c,j)=>c*(1-v)+v*b[j])
    const edge=[0,.071,.5,.929,1],id=[]
    for(let j=0;j<edge.length;j++){
      const e=edge[j]*2-1,h=e*e
      const q=pt([w*e,y,z-.016*(1-h)])
      const N=dir(unit([-.032*e/w,n[1],n[2]]))
      const shade=(.941-.38*h*h*h)*(1-.312*k**5)
      const m=api.vert(q,N,853,edge[j],f,tint(light,shade))
      id.push(m)
      if(i&&j)api.quad(prev.id[j-1],prev.id[j],m-1,m)
    }
    if(prev){
      const {z:Z,y:Y,w:R}=prev
      quad([-R,Y,Z-.029],[R,Y,Z-.029],[-w,y,z-.029],[w,y,z-.029],tint(n,-1),cast,835)
      for(const s of sides){
        const x=s*R,X=s*w,N=unit([s,(W-.496)/(-dy),0])
        quad([x,Y,Z-.029],[X,y,z-.029],[x,Y,Z+.221],[X,y,z+.221],N,paint)
        const u=x-.014*s,U=X-.014*s
        quad([u,Y,Z-.006],[U,y,z-.006],[u,Y,Z+.221],[U,y,z+.221],tint(N,-1),zinc,836)
        const e=.006*s
        quad([x+e,Y,Z+.225],[X+e,y,z+.225],[u-e,Y,Z+.225],[U-e,y,z+.225],n,guard,836)
        quad([x+e,Y,Z+.19],[X+e,y,z+.19],[x+e,Y,Z+.225],[X+e,y,z+.225],N,guard,836)
        quad([u-e,Y,Z+.19],[U-e,y,z+.19],[u-e,Y,Z+.225],[U-e,y,z+.225],tint(N,-1),dull,836)
        if(!p.bank&&i%3===0){
          rod([X,y,z+.032],[X+.018*s,y,z+.032],.014,silver)
          t.cap([X+.019*s,y,z+.032],[s,0,0],.012,cast,836,6)
        }
      }
    }
    prev={z,y,w,id}
  }
  rod([-W,-1.147,1.119],[W,-1.147,1.119],.017,ink,840,9)
  for(const k of sides)block(k*(W-.007),-1.153,1.101,.022,.016,.261,zinc,836)
  // Across the outriggers, immediately below the curve.
  block(0,-.911,1.104,1.021,.067,.054,cast)
}
const dull=[.239,.249,.223]

function feedFrame(t,p){
  const {block,shadow,label,rod,screw}=t
  const c=finishes[p.paint]
  shadow(0,-.991,0,1.214,2.35,.187,.412)
  for(const k of sides){
    const x=k*.493
    for(const y of [-.429,-1.763]){
      shadow(x,y,0,.241,.267,.518)
      block(x,y,0,.187,.184,.023,foot,840,0,16)
      block(x,y,.023,.112,.104,.082,zinc)
      block(x,y,.105,.07,.07,y> -1?1.09:.998,c)
    }
    block(x,-1.087,.264,.063,1.427,.053,c)
    block(x,-1.132,.963,.078,1.521,.084,c)
    rod([x,-.454,.967],[x,-.921,1.21],.036,c)
    block(x,-.911,1.037,.063,.071,.192,c)
    block(x,-1.763,.733,.079,.079,.129,gold,843)
    if(!p.bank){
      screw(x,-1.806,.983,.009)
      for(const q of sides)t.cap([x+q*.067,-1.763,.027],up,.013,zinc,836,6)
    }
  }
  block(0,-.431,.254,1.027,.073,.054,c)
  // Chain tension hatch, louvres and local lockout.
  block(0,-.186,.097,.993,.306,1.631,cast)
  block(0,-.349,.217,.85,.042,1.371,c)
  for(let n=0;n<6;n++)block(0,-.38,.404+n*.056,.594,.013,.024,ink,840,0,1|2|8|32)
  label('postWarning',.184,-.375,1.147,.32,.249)
  const x=.509
  block(x,-1.816,.792,.154,.1,.326,zinc,836)
  block(x,-1.886,.822,.148,.073,.263,gold)
  block(x,-1.926,.867,.105,.023,.163,ink,840)
  label('postSlot'+(p.number-8),x,-1.928,.841,.069,.032)
  const switchZ=.993
  const button=(z,a,b,r,c,m=840,n=12)=>{
    rod([x,-a,z],[x,-b,z],r,c,m,n)
    t.cap([x,-b-.0004,z],front,r,c,m,n)
  }
  button(switchZ,1.931,1.945,.061,gold,835)
  button(switchZ,1.944,1.968,.033,rubber)
  button(switchZ,1.966,1.994,.049,red)
  button(switchZ,1.993,1.998,.043,tint(red,1.197))
  button(.901,1.932,1.944,.029,dull,836)
  button(.901,1.943,1.956,.023,[.17,.392,.237])
  if(!p.bank){
    for(const q of sides)screw(x+q*.055,-1.924,.842,.004)
    rod([x,-1.786,.813],[x,-1.714,.762],.012,rubber,846)
    rod([x,-1.714,.762],[x,-1.644,.771],.012,rubber,846)
    rod([x,-1.644,.771],[x,-1.533,.966],.012,rubber,846)
    rod([x,-1.537,.953],[x,-1.537,.976],.021,zinc)
  }
}
function hopper(t,p,r,profile){
  const {block,rod,label}=t
  const y=-1.349,z=.128,h=.862,w=.368,d=.264
  const stock=profile.clutter>0&&r()<.21+.778*profile.clutter
  // The receiving sack hangs from a removable hoop, without resting on
  // the platform. Four webbing tabs meet the hoop at its rounded corners.
  const a=w*.921,b=d*.925,rail=z+h+.069
  for(const k of sides){
    rod([k*a,y-b,rail],[k*a,y+b,rail],.016,zinc,836)
    rod([-a,y+k*b,rail],[a,y+k*b,rail],.016,zinc,836)
    rod([k*a,y,rail],[k*.494,y,rail],.023,cast)
    block(k*.419,y-.017,1.033,.079,.055,.039,brass,836)
  }
  block(0,-.796,.976,.975,.054,.039,cast)
  const mailLine=mailSack(t,r,0,y,z,w,d,h,true,p.bank?1:0,!p.bank,stock)
  if(stock){
    const x=(r()-.5)*.028,limits=[.116,y-.085,y+.085]
    letterPile(t,r,x,y,mailLine,.202,.116,.008+.039*profile.clutter,
      profile.disorder,3,p.number,false,limits)
  }
  const pos=.189
  const index=[16,18,17,14].indexOf(p.number)
  const hole=[pos-.002,y-b-.047,rail-.071]
  rod([pos,y-b,rail],hole,.004,brass)
  rod([pos+.022,y-b,rail],hole,.003,brass)
  label('postTag'+Math.max(index,0),pos,y-b-.044,rail-.141,.111,.166,600,.932,.028)
  if(index<0)label('postSlot'+(p.number-8),pos,y-b-.046,rail-.139,.089,.056,600,.932,.028)
}
function table(t,p,r,profile){
  const {block,rod,label}=t,paint=finishes[p.paint]
  for(const s of sides){
    const x=s*.444
    block(x,-1.524,.964,.07,.956,.167,paint)
    block(x,-1.524,1.127,.074,.953,.039,zinc,836)
    block(x,-1.524,1.151,.022,.943,.098,paint)
    block(x,-1.524,1.244,.031,.951,.018,zinc)
    if(!p.bank)for(let i=0;i<7;i++){
      const y=-1.192-.11*i
      t.cap([x+s*.037,y,1.078],[s,0,0],.014,silver,836,8)
    }
  }
  block(0,-1.52,1.015,.863,.911,.024,ink)
  for(let i=0;i<15;i++){
    const y=-1.147-i*.055
    rod([-.419,y,1.078],[.419,y,1.078],.025,i%7?zinc:rubber,i%7?836:846,p.bank?6:9)
  }
  block(0,-1.988,1.021,.92,.061,.123,cast)
  block(0,-1.967,1.139,.894,.033,.053,rubber,840)
  label('postCase2',-.174,-2.021,1.079,.226,.081)
  label('postSlot'+((p.number-8+16)%16),.172,-2.021,1.079,.139,.079)
  if(profile.clutter<=0||r()>.258+.741*profile.clutter&&!(p.bank===0&&p.index===0&&profile.clutter>.095))return
  if(r()<.37){
    postTub(t,r,-.044,-1.589,1.103,.596,.417,.218,true,!p.bank)
  }else{
    const x=.112*(r()-.5),y=-1.719+.088*r()
    packet(t,r,x,y,1.103,.403+.123*r(),.348,.196,!p.bank,4)
    if(profile.clutter>.39)packet(t,r,x-.052,y+.013,1.303,.298,.257,.117,!p.bank)
    if(profile.clutter>.692)packet(t,r,x+.041,y+.271,1.103,.269,.171,.143,false)
  }
}
function bankLamp(t,h,flag){
  const {block,rod}=t
  for(const k of sides){
    block(k*.458,-.354,h,.029,.681,.042,cast)
    rod([k*.458,-.045,h+.298],[k*.458,-.593,h+.027],.014,zinc)
  }
  block(0,-.63,h-.092,1.302,.184,.104,ceramic)
  rod([-.587,-.648,h-.13],[.587,-.648,h-.13],.023,flag?[1.977,2.022,1.829]:zinc,flag?839:840,10)
  for(const k of sides)block(k*.601,-.648,h-.154,.031,.087,.076,ink,840)
}
export function inwardBank(room,api){
  const {sign,chutes}=room.custom
  for(const p of chutes){
    const t=fixture(api,p.x,p.y,mainFloor,0,-sign),r=postRoll(p.key)
    mouth(t,p,r)
    feedFrame(t,p)
    if(p.bag)hopper(t,p,r,room.profile)
    else table(t,p,r,room.profile)
    bankLamp(t,p.lampHeight,p.lit)
    // A chipped yellow clearance bracket projects around each run.
    if(!p.bank){
      t.face([-.676,-2.243,.002],[1.351,0,0],[0,.041,0],up,gold,84)
      if(!p.index)t.face([-.676,-2.239,.002],[.042,0,0],[0,2.107,0],up,gold,84)
      if(p.index===p.count-1)t.face([.634,-2.239,.002],[.042,0,0],[0,2.107,0],up,gold,84)
    }
    if(p.index===Math.floor(p.count/2)){
      const a=-(p.index-(p.count-1)*.5)*1.36
      const z=3.967
      t.noteShadow(a+.031,-.003,z-.044,2.317,.792)
      t.block(a,-.048,z-.352,2.228,.092,.744,cast)
      t.label(p.bank?'postPackets':'postChuteHeader',a,-.099,z+.014,2.196,.721,601,1.09)
      for(const k of sides)for(const e of sides)t.screw(a+.997*k,-.101,z+e*.271,.009)
    }
  }
}
