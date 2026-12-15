import {fitting} from './domestic.js'
import {serviceCounter} from './cabinetry.js'

// One renovation stopped halfway across a doorway. Both sides are
// attached to the available masonry. The previous finish continues
// through the reveal and meets the other wing at the head of the door.
const alloy=[.375,.386,.385],edge=[.151,.153,.143],ink=[.025,.03,.027]
const honey=[.52,.302,.13],walnut=[.257,.098,.043],linen=[.774,.718,.603]
const oil=[.104,.231,.201],ruby=[.431,.079,.049],milk=[1.221,1.173,.974]
const brass=[.572,.33,.109],both=[-1,1]
const colors={office:[.39,.31,.217],house:[.728,.659,.489],school:oil,hotel:walnut,dispatch:[.169,.239,.31],service:alloy}
const {floor,min,max}=Math

function school(o,w){
  const n=max(1,floor(w/.394)),d=w/n
  o.box(0,.162,.062,w,.324,1.92,edge,40)
  o.box(0,.167,.001,w-.053,.279,.073,ink,40)
  for(let i=0;i<n;i++){
    const u=(i-(n-1)*.5)*d
    o.box(u,.339,.086,d-.014,.043,1.873,i%5===3?alloy:oil,40)
    for(const z of [.19,1.645])for(let j=0;j<5;j++){
      o.box(u,.36,z+j*.034,d*.57,.012,.014,ink,40)
      o.box(u,.366,z+.012+j*.034,d*.61,.018,.009,alloy,42)
    }
    o.box(u-.309*d,.367,.97,.061,.031,.152,alloy,42)
    o.bar([u-.309*d,.401,1.093],[u-.309*d,.401,.997],.012,edge)
    o.box(u,.372,1.492,.156,.016,.072,linen,40)
    o.text(String(13+i),u,.383,1.525,.042,ink,.12)
  }
  o.box(0,.182,1.982,w+.026,.395,.035,alloy,42)
}

function hotel(o,w,n){
  w=min(w,1.13)
  o.box(0,.043,0,w,.094,2.218,walnut,40)
  o.frame(0,.066,.015,w-.023,2.196,[[0,.013],[.02,.054],[.053,.052],[.066,.026]],honey,40)
  for(const z of [.247,1.036]){
    o.frame(0,.091,z,w*.63,.632,[[0,.003],[.009,.017],[.02,.029],[.03,.026],[.036,.01]],walnut,40)
  }
  o.box(0,.109,1.774,.285,.019,.121,brass,43)
  o.text(String(n+200),0,.122,1.832,.074,ink,.229)
  o.disc(0,.105,1.483,.019,brass,43)
  const u=w*.332
  o.box(u,.117,.928,.087,.033,.19,brass,43)
  o.bar([u,.131,1.035],[u,.201,1.035],.021,brass)
  o.bar([u-.128,.201,1.035],[u,.201,1.035],.016,brass)
}

function dispatch(o,w,number){
  const cols=max(1,floor(w/.286)),pitch=w/cols
  o.box(0,.192,.047,w,.375,.778,colors.dispatch,40)
  o.box(0,.036,.824,w,.069,1.334,ink,40)
  for(let k=0;k<=cols;k++)o.box(k*pitch-w/2,.173,.832,.014,.327,1.34,alloy,42)
  for(let j=0;j<7;j++){
    const z=.822+j*.223
    o.box(0,.165,z,w,.348,.022,alloy,42)
    if(j===6)break
    for(let i=0;i<cols;i++){
      const u=(i-(cols-1)/2)*pitch
      o.box(u,.347,z,.116,.016,.046,linen,40)
      if((j+2*i+number)%4===1){
        const h=.025+((number+j*i)%8)*.007
        o.box(u,.241,z+.019,pitch-.049,.285,h,honey,40)
        o.box(u+.008,.254,z+.024+h,pitch-.054,.307,.022,linen,40)
      }
    }
  }
  o.box(0,.254,.793,w+.041,.524,.043,walnut,40)
  o.box(0,.186,.755,w,.317,.025,alloy,42)
}

function office(o,w){
  // A low fabric screen complete with pinboard, wall rail and
  // punched shelf brackets. It runs under a full-height glazed head.
  o.box(0,.064,.03,w,.131,1.534,colors.office,30)
  for(const side of both){
    const u=side*(w*.5-.017)
    o.box(u,.072,.012,.046,.16,2.401,edge,42)
    o.box(u,.207,1.04,.024,.202,.03,alloy,42)
    o.bar([u,.151,.93],[u,.271,1.04],.011,alloy)
  }
  for(const z of [.022,.67,1.55,2.37])o.box(0,.09,z,w,.14,.045,alloy,42)
  o.box(0,.242,1.063,w,.265,.023,honey,40)
  o.panel(0,.104,1.591,w-.052,.784,oil,40)
  const count=max(1,floor(w/.39))
  for(let i=0;i<count;i++){
    const u=w*((i+.5)/count-.5)
    o.panel(u,.138,1.179,.215,.281,linen,40)
    o.disc(u,.149,1.44,.01,ruby,40)
    for(let k=0;k<6;k++)o.panel(u-.013,.141,1.374-.027*k,.136,.004,edge,40)
  }
}
function service(o,w){
  const count=max(1,min(4,floor(w/.306))),spacing=w/count
  for(let k=0;k<count;k++){
    const u=(k-(count-1)*.5)*spacing,r=.061+.022*(k%2),c=k%2?edge:ruby
    o.bar([u,.132,0],[u,.132,2.647],r,c,42,12)
    for(const z of [.34,1.246,2.38]){
      o.bar([u,.132,z],[u,.132,z+.076],r+.025,alloy,42,12)
      o.box(u,.067,z+.014,.167,.108,.054,edge,42)
    }
    o.box(u,.22,.93,.039,.127,.067,brass,43)
    if(k%2===0){
      const R=.139
      for(let j=0;j<12;j++){
        const point=k=>[u+R*Math.cos(Math.PI*k/6),.278,.964+R*Math.sin(Math.PI*k/6)]
        o.bar(point(j),point(j+1),.012,ruby,40,6)
        if(j%3===0)o.bar([u,.278,.964],point(j),.009,ruby,40,6)
      }
    }
  }
}

export function borrowedThreshold(api,room,p){
  const {themes,sizes,fold,number}=p.splice
  const normal=[p.nx*p.dir,p.ny*p.dir]
  const front=fitting(api,p.x,p.y,...normal)
  for(const [k,s] of both.entries()){
    const theme=themes[k],width=min(2.139,sizes[k]-.247)
    const w=width-.048,u=s*(p.half+.146+w*.5)
    if(w<.25)continue
    const base=front.at(u,.126,0)
    // An upside-down fixture bolts to the concrete ceiling. Its depth
    // and footprint stay unchanged and it never covers the walked portal.
    const flip=fold&&k===(number&1)
    const o=fitting(api,base[0],base[1],...normal,flip?2.705:0,flip?Math.PI:0)
    if(theme==='house'&&w>1.15)serviceCounter(api,o,room,w,true)
    else if(theme==='school')school(o,w)
    else if(theme==='hotel'&&w>.43)hotel(o,w,number)
    else if(theme==='dispatch')dispatch(o,w,number)
    else if(theme==='service')service(o,w)
    else office(o,w)
    const c=colors[theme]
    const len=p.half+w+.166
    front.box(s*len*.5,.168,2.456,len,.142,.139,c,40)
    front.box(s*p.half*.5,.193,2.443,p.half,.124,.019,k?alloy:honey,42)
    front.box(s*p.half*.52,.184,2.405,p.half*.691,.084,.037,milk,21)
    front.box(s*(p.half-.044),0,.017,.041,.302,2.143,c,40)
  }
}
