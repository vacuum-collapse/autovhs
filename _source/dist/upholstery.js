import {cover,mailPlan,tableMail} from './house-paper.js'
import {clothGrid,frameCut,coverArm,coverShader} from './seatwork.js'
import {nozzle} from './plumbing.js'
import {domesticSeed,fitting} from './domestic.js'
import {kitchenTube} from './cabinetry.js'
import {remoteControl} from './media-deck.js'

const pi=Math.PI,tau=2*pi,tint=(a,k)=>a.map(v=>v*k)
const ivory=[.802,.751,.611],unbleached=[.642,.543,.389],teak=[.292,.144,.063]
const blue=[.057,.154,.211],wine=[.328,.039,.037],gold=[.741,.457,.089],ink=[.023,.024,.021]
const cloths=['chintz','plaid','ticking','leather','velvet']

// Family, fabrics and dimensions belong to the tenant. Unpacking, the
// number of pieces and which seat has been used belong to this visit.
export function parlorPlan(room){
  const {c,side:s,w,home,seat,start,split,bays,sofa,pass,returning}=room.custom,p=room.profile
  const style=Math.min(4,Math.floor(home.cloth*5))
  const cut=frameCut(style,home)
  const material=444+style
  const yaw=.068+.135*home.sill
  const width=[0,1.043,1.712,2.184,2.628][sofa]
  const x=c+s*Math.max(1.622,(seat-c)*s+pass*.5+width*.5+.228)
  const main={x,y:start+1.079,nx:-s*Math.sin(yaw),ny:Math.cos(yaw),width,count:sofa}
  const bay=bays[0],receiving=room.custom.rental?.receiving
  const edge=Math.max(bay.y+bay.width*.5,receiving?receiving.y+.16:0)
  const pair=p.density>.571&&split-edge>2.632
  const reading=p.density>.203?{x:c+s*(w-.537),y:(edge+split)*.5,nx:-s,ny:0,
    width:pair?1.712:1.043,count:pair?2:1}:null
  const seating=room.custom.rental?.seating
  const table={x:c+s*1.711,y:start+2.487,z:.452,w:1.397,b:.733,...seating}
  if(seating){
    const {x,y,a}=seating
    main.x=x+1.408*Math.sin(a)
    main.y=y-1.408*Math.cos(a)
    main.nx=-Math.sin(a+s*yaw)
    main.ny=Math.cos(a+s*yaw)
  }
  const remote={x:table.x+.311,y:table.y,z:table.z,yaw:s*(.113+.564*p.disorder)}
  const issues=p.clutter>.071?1+Math.floor(p.clutter*5):0
  const rng=domesticSeed(p.family^0x18ebc)
  const stack=[]
  let top=table.z
  for(let i=0;i<issues;i++){
    const a=returning&&i===issues-1?-1:1
    const t=i===issues-1?.00431+.00227*rng():.0056+.0068*rng()
    stack.push({x:table.x-.293+.061*(rng()-.5)*a*p.disorder,
      y:table.y-.041+.088*(rng()-.5)*p.disorder,z:top,t,yaw:(returning&&i===issues-1?pi:0)+(rng()-.5)*.527*p.disorder*a})
    top+=t
  }
  const blanket=p.density>.134&&p.clutter>.188?(reading&&home.machine>.215?'reading':'main'):null
  const mail=mailPlan(room,table)
  if(table.a){
    // Rotate the loaded table about its centre. Handsets and the
    // offset upper letters keep their own small disorder angles.
    const u=Math.cos(table.a),v=Math.sin(table.a)
    for(const item of [remote,...stack,...mail]){
      const x=item.x-table.x,y=item.y-table.y
      item.x=table.x+x*u-y*v
      item.y=table.y+x*v+y*u
      item.yaw+=table.a
    }
  }
  return {style,material,fabric:cloths[style],...cut,blanket,main,reading,table,remote,stack,mail}
}

// The lamp bake sees through the open space below the table and
// sofa. The smaller second box is only the upholstered back.
export function parlorOccluders(room){
  const {main,reading,table}=parlorPlan(room)
  const center={x:table.x,y:table.y}
  if(table.a)center.a=-table.a
  const blocks=[[center,table.w-.071,table.b-.042,.117,.137],
    [center,table.w-.052,table.b-.046,.363,.451]]
  for(const piece of [main,reading]){
    if(!piece)continue
    const {x,y,nx,ny,width}=piece,a=Math.atan2(nx,ny)
    blocks.push([{x,y,a},width-.171,.739,.099,.411],
      [{x:x-nx*.293,y:y-ny*.293,a},width-.304,.193,.415,.818])
  }
  return blocks
}

export const upholsteryShader=`
  ${coverShader}
  }
  if(kind>=444&&kind<=448){
    // Curved cloth has its own cutting layout. The repeat follows the
    // bolt around each roll, cushion and pleat instead of world planes.
    vec3 thread=tex(carpet,uv*2.35);
    vec3 nap=tex(patina,uv*vec2(1.357,.798));
    vec2 p=uv+.004*(nap.gb-.532)+.00085*(thread.rg-.5);
    float slub=.593+.385*thread.b+.227*thread.g+.113*nap.r+.121*nap.g;
    float worn=(nap.g-.412)*abrasion;
    c=vec3(slub)*(1.-muck*.261+.232*worn);
    float grazing=pow(1.-facing,2.4);
    if(kind==444){
      vec2 chintz=p/vec2(.352,.447);
      float print=tex(brocade,chintz).b;
      float sprig=smoothstep(.096,.328,print);
      float bloom=smoothstep(.634,.714,print);
      vec3 leaf=mix(vec3(.581,.871,.517),vec3(2.826,2.214,1.188),smoothstep(.349,.532,print));
      vec3 rose=mix(vec3(3.617,2.362,1.351),vec3(2.883,.667,.387),smoothstep(.711,.824,print));
      float tint=.496+.45*upkeep.w+.127*nap.r;
      c*=mix(vec3(1.),mix(leaf,rose,bloom),sprig*tint);
    }else if(kind==445){
      vec2 r=abs(fract(p/.134)-.5);
      vec2 tartan=1.-smoothstep(vec2(.135),vec2(.156),r);
      vec2 check=abs(r-.264);
      float stripe=line(check.x,.014)+line(check.y,.014);
      float warp=line(r.x-.476,.031)+line(r.y-.476,.031);
      c*=1.248-.362*(tartan.x+tartan.y);
      c+=vec3(.813,.649,.368)*stripe+vec3(.361,.412,.397)*warp;
    }else if(kind==446){
      float a=abs(fract(p.x/.049)-.5);
      float stripe=1.-smoothstep(.149,.176,a);
      float pin=line(a-.349,.042);
      c*=.77+.211*pin+stripe*vec3(1.927,1.746,1.321);
    }else if(kind==447){
      vec3 grain=tex(wear,p*vec2(6.08,4.19));
      vec3 R=reflect(-v,normalize(n+.124*(grain.bgr-.512)));
      c*=.897+.227*grain.r+.156*grazing;
      highlight(R,.168+.162*nap.r+.123*abrasion,.131+.143*grazing);
    }
    c+=grazing*(.281+.137*nap.g);
  }else if(kind==449){
    // Pile woven in a separate border and field. Runners are tied off
    // on the short ends. Warps overhang the bound edge independently.
    vec2 r=abs(uv);
    vec3 wool=tex(carpet,uv*vec2(1.52,1.137));
    vec3 tea=tex(patina,uv*vec2(.823,.741));
    vec2 p=r+.004*(wool.rb-.513);
    vec2 bound=vec2(1.406,1.243)-p;
    float border=min(bound.x,bound.y);
    float along=bound.x<bound.y?p.y:p.x;
    float key=line(border-.019,.005)+line(border-.046,.011)+line(border-.174,.012)+line(border-.198,.005);
    float band=smoothstep(.044,.067,border)*(1.-smoothstep(.149,.175,border));
    vec2 l=vec2(along/.202,(border-.056)/.107);
    float ivy=tex(brocade,l).g;
    float motif=tex(brocade,p/vec2(.386,.427)).b;
    vec2 q=p/vec2(1.206,1.038);
    float theta=atan(q.y,q.x+.0001);
    float radius=length(q)*(1.+.046*cos(theta*16.));
    float scroll=line(radius-.338,.019)+line(radius-.399,.009)+line(radius-1.024,.018);
    float fleck=.47*smoothstep(.334,.677,motif)+.417*line(motif-.591,.057)+.137*line(motif-.895,.054);
    float rosette=tex(brocade,.5+q*1.267).g;
    vec3 brick=vec3(.168,.024,.021),blue=vec3(.032,.068,.071),yarn=vec3(.427,.297,.151);
    vec3 field=mix(blue,brick,smoothstep(.35,.387,radius)*(1.-smoothstep(1.,1.02,radius)));
    field=mix(field,yarn,fleck*.757);
    field+=vec3(.088,.09,.047)*rosette;
    field=mix(field,yarn,.766*clamp(scroll+key,0.,1.));
    field=mix(field,mix(blue,yarn,.771*ivy),band);
    c=field*(.317+.417*wool.g+.218*tea.b+.289*wool.r-muck*.167);
    if(r.x>1.406){
      float strand=floor((r.y+.007*tea.g)*132.);
      float fray=abs(fract((r.y+.007*tea.g)*132.)-.5);
      c=vec3(.671,.563,.419)*(.646+.606*wool.b);
      coverage=(1.-smoothstep(.304,.501,fray))*(1.-smoothstep(1.439,1.458,r.x-.019*hash(vec2(strand,.51))));
    }
    c+=vec3(.039,.032,.024)*pow(1.-facing,2.1);
  }else if(kind==450){
    // Two satin inlay strings, a rubbed edge and hand-polished veneer.
    vec2 r=abs(uv);
    vec3 fleck=tex(patina,uv*vec2(.567,3.862));
    vec3 pore=tex(carpet,uv*vec2(.67,4.861));
    vec2 q=vec2(uv.x,uv.y+.011*(fleck.g-.516));
    float strip=floor((q.y+.074)/.139);
    float seed=hash(vec2(strip,8.2));
    vec3 curl=tex(patina,vec2(q.x*.47+seed,(q.y+.004*cos(q.x*13.+seed))*4.361));
    float border=min(.6985-r.x,.3665-r.y);
    float dark=line(border-.044,.008)+line(border-.062,.003);
    float crossband=1.-smoothstep(.039,.043,border);
    float knot=sin(q.y*284.+curl.g*10.31+sin(7.71*q.x+seed*3.94));
    float tone=.344+.392*curl.b+.326*curl.g+.191*fleck.g+.173*pore.g+.129*seed+.053*knot;
    c=vec3(tone)*(1.-dark*.313-.234*crossband-.158*muck);
    c+=vec3(.576,.37,.261)*line(border-.052,.002);
    float mark=abs(length(q-vec2(.072,.172))-.038);
    c+=vec3(.271,.307,.36)*line(mark,.004)*muck;
    vec3 R=reflect(-v,normalize(n+.021*(pore.rbg-.512)));
    highlight(R,.134+.117*fleck.g+.104*abrasion,.167);
  }else if(kind==451){
    vec3 ink=tex(carpet,uv*2.81);
    vec3 fold=tex(patina,uv*vec2(6.1,.7));
    c=vec3(.807+.201*ink.g+.241*fold.r-.158*muck);
    float edge=abs(uv.x-.042);
    c*=1.-line(edge,.003)*.16;
    highlight(reflect(-v,normalize(n+vec3((fold.g-.5)*.111,.0,.0))),.099+.108*fold.r,.191);
`


const AX=[-1,-.973,-.919,-.724,-.375,0,.375,.724,.919,.973,1]
const AY=[-1,-.971,-.912,-.547,-.197,.168,.534,.912,.971,1]
const TUFT=[-1,-.911,-.587,-.392,-.215,0,.215,.392,.587,.911,1]
const BOW=[-1,-.929,-.491,-.138,.009,.168,.314,.553,.93,1]
const loop=(x,y)=>[
  ...y.map(t=>[-1,t]), ...x.slice(1).map(t=>[t,1]),
  ...y.slice(0,-1).reverse().map(t=>[1,t]), ...x.slice(0,-1).reverse().map(t=>[t,-1])
]
function pad(o,center,width,col,m,shift,back,wear,age,ends,frame){
  const band=frame==='band'&&back,club=frame==='club',track=frame==='track'
  const tight=track||band
  const buttons=back&&(m===447||m===448)
  const T=back?club?.099:.088:.071,U=width*.5-.0009,V=back?(track?.234:.244):.344
  const X=buttons?TUFT:band?[-1,-.988,-.947,...Array.from({length:21},(_,i)=>(i-10)*.087),.947,.988,1]:AX
  const Y=buttons?BOW:AY
  const edge=loop(X,Y)
  const ripple=(x,y)=>Math.cos(14.634*x+23.31*y+shift)*.002+Math.sin(21.782*x-9.17*y+shift)*.003
  function map(x,y,inset,t){
    const norm=Math.pow(Math.abs(x*y),tight?16:9)*(track?.56:club?1.31:1)
    const u=center+x*(U-inset-.028*norm)+.0036*Math.sin(y*5.79+shift)-.0047*x*(1.-y*y)
    const w=y*(V-inset-.024*norm)+.0063*y*(1.-x*x)+.0037*Math.cos(x*7.04+shift)
    const dent=.0019*Math.cos(8.164*x+shift)+.0014*Math.cos(13.294*y+shift)
    if(back){
      const tilt=(.022*Math.sin(shift)+.011*x*Math.cos(shift))*(tight?.52:1)
      const sink=.016*age*Math.cos(shift*7.38)
      return [u-.013*y*Math.cos(shift),-.255-(.184+2.6*tilt)*w+t+dent-.011*x*x,
        .677+w+.142*t+sink+.011*x*Math.sin(shift)]
    }
    return [u,.109+w+dent,.382+t-.029*w]
  }
  // The sewn flange pinches the side boxing before it turns onto the
  // broad panel. The highlight is millimetres wide even on a large sofa.
  const shape=[[.027,-T-.008,.46],[.008,-T+.003,.67],[.003,-T+.01,1.08],
    [.006,-T+.018,.79],[-.005,-.006,1.01],[.004,T-.025,.949],
    [.007,T-.019,.67],[.002,T-.015,1.19],[.004,T-.01,1.13],
    [.012,T-.006,.731],[.019,T,1]]
  const turn=back?1:-1
  clothGrid(o,edge.length-1,shape.length-1,(i,j)=>{
    const [x,y]=edge[i],[inset,t,g]=shape[j]
    const noise=ripple(x,y)
    const p=map(x,y,inset,t+noise)
    const side=y===1?p[0]:y===-1?-p[0]:center+x*(U+(1-y)*V)
    const uv=back?[side,p[2]+t*(y===1?-.82:.02)]:[side,.451-t+.028*y]
    return [p,...uv,g*(1.-.104*Math.pow(Math.abs(x),6))]
  },col,m,turn,true)
  const W=(x,y)=>{
    const a=1.-x*x,b=1.-y*y
    const hold=Math.sqrt(a*b)
    // Wear compresses a seated centre but leaves the rounded leading
    // edge full. The back has a separate pull at each cloth button.
    let rise=(back?(tight?.037:club?.068:.061):club?.045:.034)*hold
    if(!back){
      const U=x+.038*Math.cos(shift),V=y+.18*Math.sin(shift)
      rise-=(.014+.052*wear)*Math.exp(-2.379*U*U-2.94*V*V)*hold
    }
    const tx=Math.abs(x)-.392,ty=y-.168
    const dent=buttons?Math.exp(-67.*tx*tx-81.*ty*ty):0
    const lines=buttons?Math.cos(24*tx-12*ty)*Math.exp(-13*tx*tx-13*ty*ty):0
    const tuck=Math.cos(shift+14.76*x-6.987*y)*Math.pow(Math.abs(x),3)
    const t=T+ripple(x,y)+rise-(.059*dent+.009*lines+.012*tuck)*hold
    return {p:map(x,y,.019,t),attenuation:1.-.32*dent-.133*lines-.082*age*a*b}
  }
  clothGrid(o,X.length-1,Y.length-1,(i,j)=>{
    const x=X[i],y=Y[j],{p,attenuation}=W(x,y)
    const g=back?(.771+.229*Math.min(1,(1+y)*1.346)):(.572+.428*Math.min(1,(1+y)*1.102))
    let overlap=1
    for(const u of ends){
      const d=(p[0]-u)/.221,dz=back?(p[2]-.646)/.215:(p[1]-.069)/.153
      overlap*=1.-.583*Math.exp(-d*d-dz*dz)
    }
    const edge=1.-.132*Math.pow(Math.abs(x),6)
    return [p,p[0],p[back?2:1],attenuation*g*edge*overlap]
  },col,m,-turn)
  if(buttons)for(const sign of [-1,1]){
    const [x,d,z]=W(sign*.392,.168).p
    nozzle(o,x,d,z,[[.008,-.007,.53],[.012,.003],[.01,.008],[.004,.011],[0,.011]],tint(col,.812),448,8,.121)
  }
}

function shams(o,side,width,col,m,shift,disorder){
  const W=.206,H=.211,A=side*(.129+.141*disorder)
  const ca=Math.cos(A),sa=Math.sin(A),u=side*(width*.5-.383)
  const f=(x,y,t)=>{
    const a=1.-x*x,b=1.-y*y
    const pad=Math.pow(a*b,.539)
    const crease=Math.cos((x-y)*13+shift)*Math.sin((x+y)*7.41)
    const U=W*x*(1.-.127*b),V=H*y*(1.-.163*a)
    const edge=U*ca-V*sa
    const front=.026*Math.sin(x*3.13+y*2.624+shift)+(.097+.012*crease)*t*pad
    const z=U*sa+V*ca
    const a0=u+edge-.141*side*front
    const center=.613+.012*Math.sin(shift)
    const creaseSeat=1.-Math.exp(-25.*Math.max(0,.468-center-z-.25*front))
    return [side*Math.min(side*a0,width*.5-.201),.018+front-.436*z-.387*side*edge+.037*creaseSeat,
      Math.max(.447,center+z+.252*front)]
  }
  const N=10
  for(const s of [-1,1])clothGrid(o,N,N,(i,j)=>{
    const x=i*2/N-1,y=j*2/N-1
    const shade=.894+.171*y+.086*Math.cos(x*13.61+shift)*Math.sin(y*6.92)
    return [f(x,y,s),x*W,y*H,shade*(1.-.233*Math.pow(Math.max(Math.abs(x),Math.abs(y)),6))]
  },col,m,-s)
  const ring=loop(AX,AX)
  kitchenTube(o,ring.map(([x,y])=>f(x,y,1)),.0032,tint(col,.875),448,4)
}


// The kick pleat doubles back twice. As its folds open at the hem,
// they expose the small dark panel behind the two outer returns.
function valance(o,width,col,m,shift,setback){
  const front=width*.5-setback
  const bottom=.028
  const cut=(h,flaps)=>{
    const entries=[[-h,0,1]]
    for(const a of flaps){
      const x=entries.at(-1)[0],y=a-.066
      if(y-x>.195){
        const N=Math.ceil((y-x)/.128)
        for(let i=1;i<N;i++)entries.push([x+(y-x)*i/N,0,1])
      }
      entries.push([a-.063,0,1],[a-.027,.004,1],[a-.003,.009,1.139,-1],
        [a-.017,-.015,.616,-1],[a-.023,-.018,.483],[a,-.017,.579],
        [a+.023,-.018,.483],[a+.017,-.015,.616,1],[a+.003,.009,1.139,1],[a+.027,.004,1],[a+.063,0,1])
    }
    const a=entries.at(-1)[0]
    for(let i=1,N=Math.max(1,Math.ceil((h-a)/.136));i<=N;i++)entries.push([a+(h-a)*i/N,0,1])
    return entries
  }
  const frontPleats=[-front+.086,...(width>1.515?[0]:[]),front-.086]
  const drape=(h,flaps,side)=>{
    const cutout=cut(h,flaps)
    const lift=[0,.043,.139,.41,.76,.941,.982,1]
    clothGrid(o,cutout.length-1,lift.length-1,(i,j)=>{
      const [x,t,g,s=0]=cutout[i]
      const a=lift[j],wind=Math.cos(shift+x*23.287+a*.651)
      const u=x+s*(1.-a)*.021
      const z=bottom+(.289-bottom)*a+.004*Math.sin(16.817*x+shift)*(1.-a)
      const d=.008*(1.-a)*wind+.0021*Math.sin(x*42.631+shift)+t
      const hem=(j===1?.738:j===0?.621:1.)*(.681+.319*Math.sqrt(a))
      const bow=.414+d+.011*(1.-a)
      const q=side?[side*(front+d+.012*(1.-a)),u,z]:[u,bow,z]
      return [q,u,z,g*hem]
    },col,m,side||-1)
  }
  drape(front,frontPleats,0)
  for(const s of [-1,1])drape(.417,[-.332,.332],s)
  kitchenTube(o,[[-front,-.393,.287],[-front,.394,.287],[-front+.021,.415,.287],[front-.021,.415,.287],
    [front,.394,.287],[front,-.393,.287]],.006,tint(col,.758),448,6)
}


// Loose oversize cushions rest on the deck, their compressed bottom
// edges hidden behind the seat piping. The upper corners splay apart
// from the centre of the frame. A second layer closes the back.
function looseBack(o,width,count,col,m,shift,disorder){
  const n=count>1?count+1:1
  const spacing=width/n
  const xs=[-1,-.967,-.884,-.71,-.418,-.179,0,.179,.418,.71,.884,.967,1]
  const ys=[-1,-.918,-.694,-.445,-.287,-.061,.311,.517,.746,.948,1]
  for(let i=0;i<n;i++){
    const seed=shift+i*2.176
    const centre=spacing*(i-(n-1)*.5)
    const lean=centre*.069/width+.027*disorder*Math.cos(seed)
    const height=.253-.018*disorder*Math.sin(seed)
    const dye=tint(col,.946+.114*Math.cos(3.14*i+shift))
    function at(x,y,front){
      const a=1.-x*x,b=1.-y*y
      const scale=Math.pow(a*b,.641)
      const crease=Math.cos(18.9*x+5.25*y+seed)*Math.sin(7.31*y-6.49*x+seed)
      const dent=Math.cos(11.9*x-9.17*y+seed)*Math.sin(7.74*x+5.31*y)
      const pinch=.023*Math.pow(Math.max(Math.abs(x),Math.abs(y)),3)
      const u=centre+y*lean+(.538-.047*b)*spacing*x+.013*crease*pinch
      const rise=.668+y*(height-.031*a)+.014*x*Math.sin(seed)
      const z=rise-.022*scale*(1.-y)+.023*lean*front
      const d=-.201-.097*y+.011*Math.sin(seed)+(.118+.027*crease)*scale*front
      const fold=pinch*dent
      const contact=Math.max(0,.531-z)
      return [u,d+fold+contact*.41,Math.max(.418,z)]
    }
    for(const f of [-1,1])clothGrid(o,xs.length-1,ys.length-1,(j,k)=>{
      const x=xs[j],y=ys[k],p=at(x,y,f)
      const shade=(.941+.187*y-.193*Math.pow(Math.abs(x),4))*(.963+.104*Math.cos(x*7.152+y*3.86+seed))
      return [p,centre+x*spacing*.51,y*height,shade]
    },dye,m,-f)
    const ring=loop(xs,ys)
    kitchenTube(o,ring.map(([x,y])=>at(x,y,1)),.00337,tint(col,.781),448,4)
  }
}

// On a leather club frame each section of the upholstered lower rail
// also carries a pulled seam. Ticking wraps a pair of softer bands and
// the later, straight-arm version is held in an ash plinth.
function lowerRail(o,design,width,length,count,col,wood,shift){
  const {frame,material:m,pleats}=design
  if(pleats){
    valance(o,width,col,m,shift,design.setback)
    return
  }
  const track=frame==='track',band=frame==='band',club=frame==='club'
  const front=length*.5+.003
  const end=track?.402:.417
  const height=track?.301:.297
  const leg=track?.148:club?.073:.087
  if(track)o.box(0,.001,.108,length-.096,.77,.048,tint(wood,1.441),361,.0056)
  else o.box(0,.021,.063,length-.142,.709,.057,tint(wood,.446),361,.012)
  const rail=[
    [leg,-.011,.516],[leg+.013,.002,.831],[leg+.024,.009,1.017],
    [leg+.034,.011,.97],[leg+.041,.004,.661],[leg+.046,.001,.731],
    [leg+.053,.007,.891],[leg+.106,.013,1.061],
    [height-.022,.009,1.096],[height-.013,.003,.713],
    [height-.007,.007,1.124],[height,-.001,.77]
  ]
  const sections=club?count:1
  const cut=(w,side,u=0)=>{
    const N=Math.max(3,Math.ceil(w/.118))
    const a=[-.5,-.5+.011/w,-.5+.031/w,...Array.from({length:N-1},(_,i)=>(i+1)/N-.5),.5-.031/w,.5-.011/w,.5]
    clothGrid(o,a.length-1,rail.length-1,(i,j)=>{
      const x=a[i]*w
      const [z,y,g]=rail[j]
      const angle=Math.cos(x*23.32+shift+j*.033)
      const edge=Math.pow(Math.abs(a[i])*2,52)
      const lift=.0027*angle+(band?.0018*Math.cos(42.4*x+j*.125):0)
      const relief=(track?.44:.97)*y-.017*edge+lift
      const point=side?[side*(front+relief),x,z+.0017*angle]:[x+u,end+relief,z+.0017*angle]
      return [point,x+u,z,g*(1.-.324*edge)]
    },col,m,side||-1)
  }
  for(const s of [-1,1])cut(end*2,s)
  for(let i=0;i<sections;i++)cut(2*front/sections,0,front*(2*i+1-sections)/sections)
}

export function upholsteredPiece(api,room,design,piece,wood,col,primary){
  const p=room.profile,{home}=room.custom,{x,y,nx,ny,width,count}=piece
  const {style,material:m,arm,setback,frame}=design
  const o=fitting(api,x,y,nx,ny)
  const roll=domesticSeed(p.family^(primary?0x6fe328:0x4017ac))
  const shift=roll()*tau
  const W=width-arm*2+.004,seat=W/count,length=width-setback*2-.016
  const track=frame==='track',fan=frame==='fan',band=frame==='band'
  const throwArm=design.blanket===(primary?'main':'reading')?room.custom.side:0
  const ends=[]
  if(p.density>.178&&p.clutter+home.pattern>.287&&(!fan||p.clutter>.254)){
    const s=throwArm?-throwArm:home.sill>.461?1:-1
    ends.push(s*(width*.5-.383))
    if(!throwArm&&primary&&count>=2&&p.clutter>.618)ends.push(-ends[0])
  }
  const carpet=primary?.01:.002
  // Leave the rear portions of the feet on the fitted carpet. The front
  // feet of the long sofa stand on the wool runner.
  for(const s of [-1,1])for(const a of [-1,1]){
    const d=a*.337,u=s*(length*.5-.085),floor=primary&&a===1?.009:0
    if(track)o.box(u,d,floor,.071,.074,.114,tint(wood,1.323),361,.004)
    else o.turn(u,d,floor,[[.031,0,.66],[.031,.016,.821],[.045,.021],[.055,.052],
      [.048,.079],[.036,.084,.783],[.044,.114]],wood,361,9)
    o.shade(u,d,floor+.0012,.289,.271)
  }
  o.shade(0,0,carpet+.0015,width*1.564,1.476)
  for(const s of [-1,1])o.shade(s*length*.305,.21,carpet+.0017,width*.944,.961)
  const inner=tint(col,.723)
  const base=track?.133:.097
  o.box(0,-.008,base,length,.786,.31-base,inner,448,.052)
  o.box(0,-.341,.203,length-.018,.208,.637,tint(col,.913),m,.055)
  o.box(0,.37,.277,length-.026,.086,.038,inner,448,.011)
  o.box(0,-.186,.321,length-.038,.143,.206,inner,448,.042)
  lowerRail(o,design,width,length,count,col,wood,shift)
  for(const s of [-1,1])coverArm(o,s,width,col,design,shift+s*4.19,s===throwArm,p,home)
  for(let i=0;i<count;i++){
    const u=(i+.5-count*.5)*seat
    const dye=.972+.062*roll()
    const c=tint(col,dye)
    const phase=shift+i*1.623
    const worn=p.wear*(i===Math.floor(count*.5)?1:.173+.471*roll())
    pad(o,u,seat,c,m,phase,false,worn,p.age,ends,frame)
    if(!fan&&!band)pad(o,u,seat,c,m,phase+.723,true,worn,p.age,ends,frame)
  }
  if(band)pad(o,0,W,col,m,shift+.413,true,p.wear,p.age,ends,frame)
  if(fan)looseBack(o,W,count,col,m,shift,p.disorder)
  if(ends.length){
    const warm=style===0?unbleached:style===2?col:[.427,.189,.096]
    const facing=style===4||style===2?444:style===3?445:448
    for(const [i,x] of ends.entries()){
      shams(o,Math.sign(x),width,tint(warm,1.-.196*i),facing,shift+1.872*i,p.disorder)
    }
  }
}

export function carpetUnderlay(api,o,room){
  const p=room.profile,{home}=room.custom
  const shade=tint(home.casework>.504?[.762,.957,.939]:[1.024,.921,.825],1.-p.wear*.187)
  const Y=.31,W=1.4058,H=1.243
  const heights=[-1,-.974,-.753,-.589,-.394,-.193,0,.193,.394,.589,.753,.974,1]
  function point(x,y,j){
    const d=.0022*Math.sin(y*18.813+home.pattern)
    const z=.009+.0013*d+.011*Math.pow(Math.max(0,-x*y),14)*p.disorder
    return [[x*W,Y+y*H+d,j?z-.003:z],x*W,y*H,j?.617:1.]
  }
  const light=(v,n)=>api.light(...o.pos(v),o.vec(n),true)
  clothGrid(o,22,heights.length-1,(i,j)=>point(i/11-1,heights[j],false),shade,449,1,false,o.quad,light)
  for(const s of [-1,1]){
    clothGrid(o,2,heights.length-1,(i,j)=>{
      const [pos,u,v,g]=point(s,heights[j],i===2)
      pos[0]+=s*i*.038
      return [pos,u+s*i*.038,v,g]
    },shade,449,s,false,api.decal)
    o.panel(0,Y+s*H,.001,W*2,.008,tint(shade,.121),448)
  }
}

const TX=[-1,-.986,-.77,-.514,-.263,0,.263,.514,.77,.986,1]
const TY=[-1,-.979,-.56,0,.56,.979,1]
export function coffeeBody(o,table,wood){
  const {w,b,z}=table
  const foot=[[.034,0,.497],[.037,.018],[.032,.024,.72],[.043,.044],[.044,.059],[.031,.076],
    [.031,.116],[.043,.133],[.041,.149],[.031,.168],[.024,.237],[.026,.256],
    [.043,.285],[.043,.31],[.029,.327],[.042,.351],[.042,.39]]
  for(const s of [-1,1])for(const a of [-1,1]){
    const x=s*(w*.5-.103),d=a*(b*.5-.096)
    o.turn(x,d,.009,foot,wood,361,12)
    o.shade(x,d,.011,.217,.217)
    o.box(x,d,.351,.077,.081,.069,wood,361,.004)
  }
  for(const s of [-1,1]){
    o.box(0,s*(b*.5-.093),.338,w-.217,.047,.076,wood,361)
    o.box(s*(w*.5-.104),0,.338,.043,b-.211,.076,wood,361)
    o.box(0,s*(b*.5-.065),.345,w-.286,.012,.014,tint(wood,1.173),361,.003)
    o.box(s*(w*.5-.079),0,.345,.013,b-.269,.014,tint(wood,1.163),361,.003)
  }
  // The lower shelf is housed into the turned square tenons.
  o.box(0,0,.116,w-.178,b-.151,.021,tint(wood,.51),361,.0056)
  const edge=loop(TX,TY)
  const profile=[[.047,-.053,.662],[.031,-.052,.894],[.028,-.047,.852],[.027,-.039,.51],
    [.016,-.039,.81],[.017,-.034,.979],[.003,-.024,1.16],[0,-.013,1],[.002,-.006,1.092],[.012,0,1.13]]
  const surf=(x,y,j)=>{
    const [inset,t,g]=profile[j],r=.018*Math.pow(Math.abs(x*y),16)
    const a=x*(w*.5-inset-r),d=y*(b*.5-inset-r)
    return [[a,d,z+t],a,d,g]
  }
  clothGrid(o,edge.length-1,profile.length-1,(i,j)=>surf(...edge[i],j),wood,450,-1,true)
  clothGrid(o,TX.length-1,TY.length-1,(i,j)=>{
    const [q,u,v]=surf(TX[i],TY[j],profile.length-1)
    return [q,u,v]
  },wood,450)
  o.shelf(0,0,z-.053,w-.094,b-.094,tint(wood,.422),361)
  o.shade(0,0,.0113,w*1.551,b*1.94)
}

export function listings(api,stack,home){
  for(const [i,{x,y,z,t,yaw}] of stack.entries()){
    const o=fitting(api,x,y,Math.sin(yaw),-Math.cos(yaw),z)
    const color=[wine,blue,teak,gold,blue][(i+home.day)%5]
    const top=i===stack.length-1
    const paper=tint(ivory,.817+.039*((i+3)%4))
    const W=.187,H=.278
    o.box(0,0,0,W,H,t,top?wine:color,451)
    o.box(.001,.0001,.00052,W-.00096,H+.00032,t-.00112,paper,143)
    if(!i)o.contact(0,0,0,W,H,.016,.614)
    if(!top)continue
    cover(o,'tvweek',W,H,t+.00031,true,.00139)
    o.bar([-.093,-.139,t*.5],[-.093,.139,t*.5],t*.494,wine,451,8)
  }
}

export function suite(api,room,wood,cloth){
  const plan=parlorPlan(room),{main,reading,table,remote,stack}=plan
  const col=tint(cloth,plan.style===3?.713:plan.style===4?1.27:1.034)
  const o=fitting(api,table.x,table.y,Math.sin(table.a||0),-Math.cos(table.a||0))
  carpetUnderlay(api,o,room)
  upholsteredPiece(api,room,plan,main,wood,col,true)
  if(reading)upholsteredPiece(api,room,plan,reading,wood,col,false)
  coffeeBody(o,table,tint(wood,.79))
  listings(api,stack,room.custom.home)
  tableMail(api,plan.mail)
  remoteControl(api,[remote.x,remote.y,remote.z],remote.yaw,room.custom.home)
}

