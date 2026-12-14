// Public side of the teller's bay. All dimensions use the same local
// origin as the call and the back of the document exchange shelf.
import {spinning,fastener} from './queue-machine.js'
import {printUV} from './printing.js'

const {cos,sin,PI}=Math
const black=[.013,.014,.013],gasket=[.044,.034,.029],felt=[.024,.027,.023]
const nickel=[.579,.611,.603],silver=[.722,.717,.685],brushed=[.369,.402,.421],brass=[.517,.337,.157]
const bone=[.861,.833,.737],ink=[.037,.044,.041],ivory=[.68,.672,.611]
const teal=[.037,.202,.187],red=[.523,.084,.019],navy=[.071,.103,.119]
const pair=[-1,1],up=[0,0,1]

// A stainless tray follows the eased corners of one cutout. Row
// coordinates are full width, full depth, shoulder radius, height,
// inclination and light retained just below the folded lip.
const tray=[
  [.398,.119,.047,1.003,0,.702],
  [.421,.132,.047,1.003,0,.687],
  [.458,.166,.043,1.006,.478,.664],
  [.488,.201,.041,1.022,.991,.649],
  [.503,.218,.039,1.038,.998,.813],
  [.516,.231,.036,1.045,.52,.924],
  [.53,.246,.035,1.048,.13,.98],
  [.556,.26,.034,1.048,0,1.],
  [.577,.282,.021,1.048,.11,.828],
  [.585,.291,.018,1.048,-.473,.927],
  [.591,.298,.017,1.0494,-.14,.962],
  [.607,.318,.012,1.0493,-.17,.975],
  [.615,.326,.011,1.0478,-.645,1.],
  [.617,.328,.011,1.0456,-1.209,.683]
]

function pressing(g){
  const origin=[-.0555,-.177],m=882
  const mesh=([u,v,z],normal,loss)=>{
    const p=[origin[0]+u,origin[1]+v,z]
    return g.api.vert(g.p(...p),g.d(...normal),m,2.5+u/.623,.5+v/.334,g.lit(p,normal,brushed,loss))
  }
  let last
  for(const [w,h,r,z,t,a] of tray){
    const row=[]
    for(let i=0;i<4;i++){
      const left=i===1||i===2,low=i>1
      const x=(left?-1:1)*(w*.5-r),y=(low?-1:1)*(h*.5-r)
      for(let j=0;j<=4;j++){
        const angle=(i+j*.25)*PI*.5,X=cos(angle),Y=sin(angle)
        const n=[-X*sin(t),-Y*sin(t),cos(t)]
        row.push(mesh([x+r*X,y+r*Y,z],n,a))
      }
    }
    const mid=last?null:mesh([0,0,z],up,.86)
    for(let j=0;j<row.length;j++){
      const k=(j+1)%row.length
      if(last)g.api.quad(last[j],row[j],last[k],row[k])
      else if(!(j%2))g.api.quad(row[j],row[k],mid,row[(j+2)%row.length])
    }
    last=row
  }
  // Spot welds sit outside the central groove, on the four shoulders.
  for(const i of pair)for(const j of pair){
    const x=origin[0]+.284*i,y=origin[1]+.144*j
    g.rod([x,y,1.048],[x,y,1.05],.0042,nickel,43,9)
    g.rod([x-.0019,y-.0014,1.0504],[x+.0019,y+.0014,1.0504],.00049,felt,20,5)
  }
}

export function writingShelf(g,W,main,wood,rail,ledge){
  const {block}=g
  if(!main)block(0,-.031,.997,2*W,.77,.056,wood,29,.012)
  block(0,-.412,1.012,2*W,.029,.041,rail,31)
  for(const side of pair){
    const half=side<0?.35:.239
    const x=side*(W+half)/2
    if(main)block(x,-.031,.997,W-half,.77,.056,wood,29,.005)
    block(x,-.029,1.034,W-half,.75,.023,ledge,152,main?.005:0)
  }
  block(-.0555,.159,1.034,.589,.372,.023,ledge,152)
  block(-.0555,-.366,1.034,.589,.076,.023,ledge,152)
  if(main){
    block(-.0555,.159,.997,.589,.372,.056,wood,29)
    block(-.0555,-.372,.997,.589,.088,.056,wood,29)
    pressing(g)
    // A bronze nosing protects the edge from folders and loose change.
    block(0,-.415,1.036,2*W,.024,.012,brass,31,.004)
    block(0,-.427,1.027,2*W,.005,.006,black,152)
    block(0,-.418,.982,2*W,.011,.026,gasket,152)
    block(0,-.421,.99,2*W,.011,.007,brass,31,.002)
    for(const s of pair)for(const u of [.432,1.292])fastener(g,s*u,-.4269,1.006,.0051)
  }else{
    block(-.0555,-.177,1.032,.588,.301,.014,nickel,43)
    for(const y of [-.031,-.331])block(-.0555,y,1.042,.612,.018,.017,nickel,43)
    for(const x of [-.349,.239])block(x,-.181,1.042,.016,.294,.017,nickel,43)
  }
}

export function grille(g,c,main){
  const {rod,disc}=g,z=1.415
  if(!main){
    rod([0,.021,z],[0,-.096,z],.114,nickel,43,18)
    disc(0,-.095,z,.114,nickel,43,18)
    disc(0,-.097,z,.102,black,20,18)
    disc(0,-.098,z,.093,felt,156,18)
    return
  }
  const burnished=c.family===1||c.family===3
  const trim=burnished?brass:brushed,finish=burnished?31:881
  // A ferrule clamps the clear pane between two neoprene washers. The
  // dished grille seats in a narrow bead on the public side.
  rod([0,.028,z],[0,-.047,z],.104,nickel,43,32)
  rod([0,-.036,z],[0,-.057,z],.124,gasket,152,37)
  rod([0,-.046,z],[0,-.094,z],.117,nickel,43,38)
  disc(0,-.093,z,.116,felt,152,40)
  spinning(g,0,z,[
    [.079,-.098],[.084,-.103,black,152],[.086,-.108,trim,finish],
    [.088,-.109,trim,finish],[.09,-.107,nickel,43],[.092,-.102,felt,152],
    [.095,-.103,nickel,43],[.098,-.105,trim,finish],[.111,-.105,trim,finish],
    [.113,-.103,trim,finish],[.115,-.104,black,152],[.119,-.104,trim,finish],
    [.122,-.099,trim,finish],[.122,-.057,nickel,43],[.12,-.054,gasket,152]
  ],40)
  disc(0,-.102,z,.084,burnished?ivory:nickel,156,43,null,4)
  for(let i=0;i<4;i++){
    const a=PI*.25+i*PI*.5
    fastener(g,.1045*cos(a),-.1051,z+.1045*sin(a),.0042)
  }
  // Profiled feet bridge the open slot below the glass.
  for(const side of pair){
    const x=side*.779
    g.block(x,-.041,1.128,.058,.084,.162,nickel,43,.009)
    g.block(x,-.049,1.132,.047,.083,.15,trim,finish,.007)
    g.block(x,-.035,1.197,.052,.026,.032,gasket,152,.003)
    g.block(x,-.04,1.057,.068,.106,.019,nickel,43,.005)
    g.block(x,-.039,1.052,.091,.114,.012,trim,finish,.004)
    for(const h of [1.094,1.171])fastener(g,x,-.09075,h,.0062)
  }
}

// The paper is held by two clear tape strips. The lower edge curls
// towards the visitor, leaving only the top in contact with glass.
function appointment(g,c){
  const w=.319,h=.27,x=-.57,z=1.641
  const a=(c.disorder-.201)*.075*(c.sign||1)
  let last
  const position=(u,v)=>{
    const U=(u-.5)*w,V=(.5-v)*h
    const curl=v*v*v*(.013+.011*c.age)*(.374+u*u)
    return [x+U-a*V,-.0435-curl,z+V+a*U]
  }
  for(let j=0;j<=4;j++){
    const row=[]
    for(let i=0;i<=3;i++){
      const u=i/3,v=j/4,p=position(u,v)
      const n=[u*v*.041,-1,.152*v*v*(.42+.59*c.age)]
      row.push(g.api.vert(g.p(...p),g.d(...n),601,...printUV('civicHours',u,v),g.lit(p,n,bone)))
      if(i&&j)g.api.quad(last[i-1],last[i],row[i-1],row[i])
    }
    last=row
  }
  for(const s of pair){
    const u=s*.102+x
    g.glaze(u,-.0449,z+.139+(u-x)*a,.051,.056)
    g.card(u,-.0451,z+.154+(u-x)*a,.049,.0017,ivory)
  }
}

export function tellerMark(g,c){
  const tag=c.service&&c.service.kind!=='shutter'?.273:.66
  g.block(tag,-.0453,1.222,.135,.007,.063,gasket,152,.004)
  g.card(tag,-.0496,1.222,.128,.057,bone,881)
  g.label(c.tag,tag,-.051,1.222,.023,ink,.088,{tracking:.16})
  for(const s of pair)fastener(g,tag+s*.057,-.0499,1.223,.0027)
  if(c.notice)appointment(g,c)
}

// The original service names have been kept. New strip lights were
// retrofitted below the painted lettering in the two busier offices.
// Leave a break between the lamps for the descending delivery tube.
export function stripLights(g,c,b,W){
  const rates=c.family===1,exchange=c.family===2
  if(!rates&&!exchange||b.feature)return
  const w=W-.154
  const z=2.429
  const gap=c.service?.kind==='tube'&&b.main
  const power=b.main?.719:b.open&&b.lit?.621:.072
  const colour=exchange?[.799,.925,1.14]:[1.21,.947,.733]
  const light=colour.map(t=>t*power)
  const ledges=[[-w,-.902],[.902,w]]
  if(!gap)ledges.push([-.837,.837])
  const dye=exchange?nickel:brass,m=exchange?881:31
  for(const [a,d] of ledges){
    const x=(a+d)*.5,width=d-a
    g.block(x,-.151,z,width,.103,.101,dye,m)
    g.card(x,-.203,z,width-.027,.091,black)
    g.card(x,-.204,z,width-.039,.074,ivory,158,[0,0,1,1],light)
    g.rect(x,-.156,z-.0512,width-.034,.071,ivory,158,[0,0,-1],light)
    if(b.main)for(const e of pair){
      const U=x+e*(width*.5-.027)
      g.block(U,-.2,z,.031,.023,.099,dye,m,.004)
      g.screw(U,-.212,z,.0054)
    }
  }
}

export function kickPanels(g,c,b,W,face,dye){
  const {block,panel}=g,Q=2*W
  const f=c.family,rates=f===1,baths=f===3,records=f===2
  const n=Math.round(Q/(baths?.6096:rates?.817:.581)),B=Q/n
  const first=b.main
  const trim=rates?brass:records?nickel:baths?teal:dye
  const m=rates?31:records?881:152
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*B
    if(rates){
      block(x,-.139,.548,B-.008,.061,.814,[.179,.136,.096],29)
      const tone=i%3===2?[.491,.462,.39]:[.546,.518,.449]
      block(x,-.168,.534,B-.061,.016,.742,tone,705)
      if(first){
        panel(x,-.178,.534,B-.103,.629,[.357,.316,.242],705,.34)
        for(const s of pair){
          block(x,-.181,.534+s*.317,B-.107,.017,.024,brass,31)
          block(x+s*(B-.088)*.5,-.181,.534,.019,.016,.655,brass,31)
        }
      }
    }else if(baths){
      block(x,-.139,.548,B-.006,.061,.814,dye,152)
      panel(x,-.171,.534,B-.014,.775,[.549,.668,.612],709,.327)
      block(x,-.175,.817,B-.014,.012,.086,teal,709)
      block(x,-.175,.748,B-.014,.012,.016,brass,31)
    }else{
      const stain=records?dye:face
      block(x,-.139,.548,B-.008,.061,.814,stain,first&&!records?29:40)
      block(x,-.168,.534,B-.061,.016,.742,records?[.121,.171,.172]:stain,first&&!records?29:40)
      if(first)for(const s of pair){
        const X=x+s*(B*.5-.023)
        block(X,-.172,.534,.012,.013,.748,trim,m)
        if(records)g.screw(X,-.181,.831,.0041)
      }
    }
  }
  block(0,-.183,.924,Q,.027,.032,trim,m)
  block(0,-.18,.144,Q,.031,.043,trim,m)
  if(first)block(0,-.189,.161,Q,.021,.011,silver,881)
}

// The normal row labels run through the alphabet once. Each drawer has
// a pair of steel ears, a recessed folded pull and an inserted card.
// A wool buffer leaves a narrow dark gap between adjacent drawers.
export function cabinetPull(g,x,z,k,tone,b,c){
  const {block,card}=g
  const key=String.fromCharCode(65+k%26)
  const mark=key+'  '+String(c.year%100+17*k).padStart(3,'0')
  const slid=c.clutter>.27&&k===c.number%7&&b.salt<.76?.038:0
  if(slid){
    block(x,1.705,z,.57,.042,.246,ink,152)
    block(x,1.731-slid,z,.599,.027,.262,tone,881)
  }
  const f=g.sub(x,1.716-slid)
  const trim=c.family===1?brass:silver
  const m=c.family===1?31:881
  f.card(0,-.001,z+.054,.196,.059,gasket,152)
  for(const s of pair){
    f.block(.091*s,-.021,z+.058,.017,.048,.045,trim,m)
    f.disc(.091*s,-.048,z+.057,.0041,ink,20,7)
  }
  f.block(0,-.04,z+.058,.182,.024,.021,trim,m)
  f.block(0,-.052,z+.058,.141,.009,.014,ink,152)
  f.card(0,-.002,z-.032,.157,.075,trim,m)
  f.card(0,-.0031,z-.032,.143,.061,ink)
  f.card(0,-.004,z-.032,.135,.054,k%4===0?[.756,.658,.398]:bone)
  f.label(mark,0,-.006,z-.033,.024,ink,.12,{tracking:.119})
  if(k===0){
    card(x-.206,1.71-slid,z+.052,.066,.023,navy)
    g.label('FENWAY',x-.206,1.707-slid,z+.052,.009,ivory,.062)
  }
}

// Second-hand lever arches. Some are held open by their contents and
// carry wear marks where earlier years have been papered over.
export function binder(g,c,k,u,base,h,cloth){
  const shift=((17*k+9*c.number)%7)*c.disorder
  const f=g.sub(u,1.991+.009*shift,.004*(shift-3*c.disorder))
  const {block,card,label}=f
  const s=k%3
  const color=s===0?navy:s===1?cloth:teal
  // A nearly empty binder pinches shut at the back. The two boards
  // have a 3 mm turned edge. Paper is visible through the top opening.
  const load=(23*k+c.number)%7,end=.013+.0029*load
  const incline=(.031-end)/.286,scale=1/Math.hypot(1,incline)
  for(const sign of pair){
    const norm=[sign*scale,incline*scale,0]
    const leaf=(w,z)=>[sign*(.031-w),-.139,z],tip=(w,z)=>[sign*(end-w),.147,z]
    for(const t of [0,.003]){
      const normal=t?norm.map(v=>-v):norm
      f.patch(leaf(t,base),tip(t,base),leaf(t,base+h),tip(t,base+h),normal,30,color)
    }
    f.patch(leaf(0,base+h),tip(0,base+h),leaf(.003,base+h),tip(.003,base+h),up,30,color)
  }
  if(load)block(0,.002,base+h*.5,2*end-.007,.258,h-.027,bone,152)
  block(0,-.145,base+h*.5,.064,.017,h-.007,color,30)
  card(0,-.154,base+.126,.047,.11,k%5===1?[.811,.711,.523]:bone)
  card(0,-.155,base+.187,.052,.016,s===0?red:ivory)
  for(let i=0;i<3;i++)card(0,-.155,base+.083+i*.014,.041,.0021,ink)
  const year=String(1989+(c.number+3*k)%8)
  label(year,0,-.1555,base+.147,.012,ink,.039,{tracking:.06})
  f.disc(0,-.154,base+.042,.0118,nickel,881,10)
  f.disc(0,-.155,base+.042,.0085,black,20,9)
}
