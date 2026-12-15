// Some tenants took the walls away and left the door. Its separate
// reservation includes both return feet and the whole sector of travel.
// An occasional swing takes place on tape time, even out of shot.
import {fitting,domesticSeed} from './domestic.js'

const {sin,cos,PI:pi}=Math
const sides=[-1,1]
const brass=[.629,.316,.078],ebony=[.032,.024,.021],ivory=[.769,.723,.637]
const bead=[[0,0],[.008,.009,.664],[.017,.014],[.027,.007,1.087],[.033,.001]]
const sunk=[[0,0],[.004,.003],[.014,.016],[.029,.018],[.038,.014],[.049,.011],[.055,.005]]
const tint=(c,k)=>c.map(x=>x*k)
export const looseDoorVS=`
    if(slot>5.5){
      float phase=fract(seconds*.027+.137*pin.x-.081*pin.y);
      float drift=smoothstep(.096,.331,phase)*(1.-smoothstep(.493,.861,phase));
      a=-side*(.033+drift*(1.029+.034*sin(seconds*1.813+pin.x)));
      L*=.916+.179*drift;
    }
`

function detached(api,q,A,c){
  const a=q.divider,h=a.h,H=h-.256,d=a.moving?.522:0
  const side=A.home.day%2?1:-1
  const paint=q.paris?c.trim:c.wood
  const o=fitting(api,a.x,a.y,a.nx,a.ny)
  o.shade(0,d,.003,1.983,.941)
  for(const s of sides){
    const x=s*.669
    o.box(x,d,.031,.126,.127,h-.174,paint,668)
    o.box(x,d,.008,.204,.512,.077,paint,668)
    o.box(x,d,.084,.144,.158,.146,tint(paint,.818),668)
    o.box(x,d,H-.063,.166,.171,.136,c.wood,668)
    o.box(x,d,H+.073,.184,.174,.046,brass,31)
    for(const f of sides)o.bar([x,d+f*.217,.083],[x,d+f*.065,.363],.012,brass,31,7)
  }
  o.box(0,d,H,1.506,.142,.156,paint,668)
  o.box(0,d,H+.156,1.583,.188,.051,c.wood,668)
  o.box(0,d,H+.207,1.634,.213,.043,paint,668)
  o.box(0,d,.003,1.263,.132,.012,c.wood,668)
  for(const s of sides){
    const b=fitting(api,a.x+d*a.nx,a.y+d*a.ny,s*a.nx,s*a.ny)
    b.frame(0,.067,.028,1.456,H+.067,bead,c.wood,668)
    b.box(0,.073,H+.023,.291,.021,.109,ebony,20)
    b.text('N° '+A.home.day,0,.089,H+.079,.068,ivory,.227,{font:'serif'})
    for(const v of sides)b.disc(v*.127,.085,H+.081,.005,brass,31,7)
  }
  if(a.view)return
  const [x,y]=o.at(.577*side,d,0)
  const leaf=()=>{
    o.box(0,d,.026,1.156,.057,H-.056,paint,668)
    for(const s of sides){
      const f=fitting(api,a.x+d*a.nx,a.y+d*a.ny,s*a.nx,s*a.ny)
      const u=-side*s*.481
      for(const [z,L] of [[.153,.641],[.926,H-1.071]]){
        f.frame(0,.031,z,.916,L,sunk,tint(paint,.913),668)
        f.frame(0,.034,z+.088,.742,L-.177,bead,c.wood,668)
      }
      f.box(u,.034,.831,.051,.016,.208,brass,31)
      f.bar([u,.032,.981],[u,.097,.981],.014,brass,31,8)
      f.bar([u,.097,.981],[u+side*s*.149,.097,.953],.018,brass,31,8)
      f.disc(u,.044,.887,.011,ebony,20,7)
    }
  }
  if(a.moving){
    api.articulate(leaf,(v,k)=>{
      // Four encounter slots are available to walked doors. Six marks
      // the independent door and retains the normal hinge travel bounds.
      v[k+6]=v[k+6]===31?671:670
      v[k+7]=x+6*64;v[k+8]=y+(side>0?128:0)
    })
  }else leaf()
  for(const z of [.163,.958,H-.244])o.bar([.599*side,d,z],[.599*side,d,z+.154],.012,brass,31,8)
}

function hingedScreen(api,q,c){
  const a=q.divider
  const o=fitting(api,a.x,a.y,a.nx,a.ny),r=domesticSeed(q.seed^0x7d962af)
  const w=.779
  for(const s of [-1,0,1]){
    const angle=-s*(.314+.157*r()),h=a.h-(s?.159:0)
    const u=s*.5*(w+.016+w*cos(angle)),d=-.156-s*w*.5*sin(angle)
    const [x,y]=o.at(u,d,0),[nx,ny]=o.vec([sin(angle),cos(angle),0])
    const b=fitting(api,x,y,nx,ny)
    b.shade(0,0,.003,1.126,.648)
    for(const k of sides){
      const x=k*(w*.5-.026)
      b.box(x,0,.014,.052,.054,h-.176,c.wood,668)
      b.box(x,0,.008,.094,.241,.077,brass,31)
      b.turn(x,0,h-.182,[[.036,0],[.041,.03],[.031,.057],[.042,.077],[.004,.103]],brass,31,8)
      for(const z of [.338,h-.426])b.bar([k*w*.5,.014,z],[k*w*.5,.014,z+.083],.009,brass,31,7)
    }
    const crest=t=>h-.176+.151*sin(t*pi)
    for(let i=0;i<16;i++){
      const p=k=>[(k/16-.5)*(w-.067),0,crest(k/16)]
      b.bar(p(i),p(i+1),.024,c.wood,668,6)
      const t=(i+.5)/16,X=(t-.5)*(w-.076)
      b.bar([X,0,h-.276],[X,0,crest(t)],.006,brass,31,6)
    }
    const cloth=tint(c.cloth,r()*.31+.947)
    b.box(0,0,.139,w-.099,.014,h-.407,cloth,677)
    for(const z of [.093,h-.302])b.box(0,0,z,w-.063,.067,.067,c.wood,668)
    for(const side of sides){
      const f=fitting(api,x,y,side*nx,side*ny)
      f.frame(0,.008,.145,w-.087,h-.421,bead,tint(c.wood,1.39),668)
      for(const z of [.251,h-.398])f.bar([-.249,.011,z],[.249,.011,z],.005,brass,31,6)
    }
  }
}

export function flatDivider(api,q,A,c){
  if(q.divider.type==='door')detached(api,q,A,c)
  else hingedScreen(api,q,c)
}
