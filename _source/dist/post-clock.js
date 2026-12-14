import {postKit} from './post-kit.js'
import {postRoll} from './post-plan.js'
const {front,up,ink,brass,rubber,ceramic,silver,zinc,paper,tint,sides,fixture}=postKit

// The time recorder shares its datum with the fixed gallery sign. A
// spring-loaded card guide, not the clock case, is the lowest projection.
function recorder(t,p,wood){
  const {block,rod,label,cap,screw,noteShadow}=t
  const casework=wood?[.192,.076,.031]:[.166,.239,.201]
  const lip=wood?[.238,.119,.052]:[.282,.336,.318]
  const m=wood?837:835
  noteShadow(.021,-.003,1.229,.531,1.078,.352)
  rod([.081,-.019,1.756],[.081,-.019,2.758],.008,zinc,836)
  for(const z of [1.961,2.462])block(.081,-.018,z,.044,.036,.023,rubber,840)
  block(.081,-.027,2.676,.108,.053,.085,casework,m)
  screw(.081,-.056,2.722,.007)
  block(0,-.099,.832,.374,.192,.914,casework,m,0,8)
  for(const z of [.812,.844,1.723,1.757]){
    const crown=z===.812||z===1.757
    block(0,-.109,z,crown?.439:.408,crown?.213:.225,.033,crown?lip:casework,m)
  }
  block(0,-.171,.875,.392,.306,.236,casework,m)
  block(0,-.186,1.092,.408,.344,.031,rubber,840)
  block(0,-.331,.907,.318,.018,.166,lip,m)
  block(0,-.329,.926,.161,.032,.039,ink,840)
  t.api.letter('HARCROFT',t.pt([0,-.348,.945]),t.dir(front),.013,ceramic,.132,{font:'serif',tracking:.12})
  // Trigger on the right, two-tone lock barrel on the left.
  for(const [x,z,r,c] of [[-.101,1.025,.031,brass],[.112,1.026,.028,ink]]){
    rod([x,-.334,z],[x,-.362,z],r,c,836,12)
    cap([x,-.362,z],front,r,c,836,12)
    cap([x,-.364,z],front,r*.53,zinc)
  }
  block(-.101,-.366,1.015,.004,.004,.019,ink)
  rod([.112,-.363,1.027],[.12,-.422,.989],.011,zinc)
  t.cylinder([.088,-.429,.984],[.151,-.429,.984],.018,rubber,840,10)
  // Drive wheels and a docket behind the lower glazed inspection slit.
  block(0,-.197,1.126,.263,.015,.234,ink)
  for(const z of [1.157,1.315]){
    rod([-.117,-.219,z],[.117,-.219,z],.021,zinc,836,10)
    for(const k of sides)rod([.092*k,-.219,z],[.113*k,-.219,z],.026,brass,836,10)
  }
  label('postManifest',0,-.241,1.236,.099,.166,601,.751)
  for(const k of sides){
    block(k*.141,-.22,1.127,.027,.05,.233,lip,m)
    block(0,-.236,1.235+k*.109,.296,.026,.013,casework,m)
  }
  // Twin rails protect the slot. The half-present card is not enough
  // to trigger the register. A different card sits in its numbered rack.
  block(0,-.294,1.122,.158,.062,.007,ink,840)
  for(const k of sides){
    block(k*.071,-.293,1.127,.019,.058,.013,silver,836)
    block(0,-.293+.018*k,1.127,.137,.011,.008,zinc,836)
    screw(.168*k,-.198,1.354,.006)
  }
  if(p.clutter>0){
    const a=1.126
    block(0,-.295,a,.104,.003,.084,paper,842,0,4)
    label('postCard0',0,-.297,a+.045,.103,.071)
  }
  // Enamel dial under a rolled bezel. The hands are independent pieces
  // of stamped metal. Both mark the 04.02 transfer on the bag tags.
  const h=1.55
  block(0,-.213,h-.154,.33,.041,.311,tint(casework,.733),m)
  block(0,-.234,h-.149,.302,.027,.298,ink,840)
  label('postClock',0,-.249,h,.282,.282,601,1.06)
  for(const r of [.134,.141]){
    let prev=[r,-.257,h]
    for(let i=1;i<=28;i++){
      const a=i*Math.PI/14,b=[Math.cos(a)*r,-.257,h+r*Math.sin(a)]
      rod(prev,b,.0047,r<.14?brass:rubber,836,5)
      prev=b
    }
  }
  const blade=(angle,length,width,y)=>{
    const a=angle*Math.PI/180,u=Math.sin(a),v=Math.cos(a)
    const at=(d,k)=>[d*u+k*v,y,h+d*v-k*u]
    t.quad(at(-.017,-width),at(-.017,width),at(length,-.0017),at(length,.0017),front,ink,840)
  }
  blade(121,.078,.008,-.254)
  blade(12,.11,.005,-.257)
  cap([0,-.259,h],front,.013,brass,836,14)
  cap([0,-.26,h],front,.0065,ink)
}

export function dutyClock(room,api){
  const s=room.custom.sign,t=fixture(api,-17.5*s,10.204,0,0,s)
  const {block,face,label,noteShadow,screw}=t
  const p=room.profile,r=postRoll(p.seed^0x73875813)
  const wood=r()<.247+.714*p.age,c=wood?[.215,.103,.051]:[.149,.194,.17]
  recorder(t,p,wood)
  const x=-s*.642,m=wood?837:835
  noteShadow(x+.031,-.003,1.25,.476,.909,.294)
  block(x,-.027,.889,.375,.047,.785,c,m,0,8)
  for(const k of [-1,0,1])block(x+.169*k,-.063,.888,.011,.049,.79,tint(c,.78),m)
  for(const k of sides){
    const a=x+k*.086
    label(k<0?'postIn':'postOut',a,-.054,1.612,.131,.077,601)
    for(const y of [.93,1.653])screw(x+.169*k,-.09,y,.004)
  }
  for(let i=0;i<12;i++){
    const z=.897+i*.054
    const both=p.weirdness>.744&&i===4
    const side=r()<.632?-1:1,occupied=p.clutter>0&&r()<.411+.522*p.clutter
    for(const k of sides){
      const a=x+k*.086
      face([a-.08,-.082,z],[.159,0,0],[0,0,.017],front,tint(c,1.07),m)
      face([a-.08,-.082,z+.017],[.159,0,0],[0,.008,0],up,zinc,836)
      if(!occupied&&!both||k!==side&&!both||p.clutter<=0)continue
      const u=a+(r()-.5)*.021*p.disorder,h=.026+r()*.011*p.disorder
      if(i===4||i===8){
        label(i===4?'postCard0':'postCard1',u,-.069,z+.031,.093,.044)
      }else{
        const shade=r()<.237?[.792,.68,.402]:paper
        face([u-.053,-.067,z+.011],[.106,0,0],[0,0,h],front,shade,842)
        t.api.letter(String(398+i),t.pt([u,-.069,z+.009+h*.694]),t.dir(front),.012,ink,.073)
      }
    }
  }
}
