import {fitting} from './domestic.js'
import {tint} from './enfilade-shell.js'
import {onFace} from './enfilade.js'
import {pleatedWing,sheers} from './window-dress.js'
import {printUV} from './printing.js'

const ivory=[.729,.677,.558],brass=[.483,.316,.134],sides=[-1,1]
const fillet=[[0,-.013],[0,.008],[.005,.014],[.014,.016],[.019,.008],[.024,.007],
  [.027,.009],[.031,.009],[.036,.003],[.042,.002],[.043,-.004]]
const card=[[0,0],[.042,0],[.047,-.002],[.051,0],[.059,-.003]]
const normal=[0,1,0]

export function lakePrint(api,q,colors){
  const a=q.print
  if(!a)return
  const {wood}=colors,f=q.faces[a.wall],W=a.width,H=(W-.205)/1.52+.205
  const T=.36*W,hinge=onFace(f,a.u-T,0,a.z+H*.5)
  const pin=hinge[0]*f.ux+hinge[1]*f.uy
  const o=fitting(api,a.x,a.y,a.nx,a.ny,a.z)
  if(a.gone){
    // Paper sheltered behind the old glazing has less sun and dirt.
    // Carry the actual pattern register across the mark. The top rail
    // left a narrow dusty line and there are two empty anchor holes.
    const m={paint:660,sprig:661,trellis:662,yellow:663,silk:677}[q.finish]
    const before=colors.stock?.original.wall||colors.wall
    const edge=[0,.011,.036,.246,.589,.858,.956,.993,1],n=edge.length
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const u=W*(edge[i]-.5),z=H*(edge[j]-.5)
      const k=Math.min(i,j,n-1-i,n-1-j)
      const clear=k===0?0:k===1?.731:1
      const old=colors.wall.map((v,l)=>v+clear*(before[l]-v))
      const weight=(1-.207*q.damage)*(1+.17*clear)*(j===n-2?.794:1)
      const id=o.put([u,-.0505,z],normal,old,m,a.u+u,q.damage*(1-.632*clear),weight)
      if(i&&j)o.quad(id-n-1,id-n,id-1,id)
    }
    for(const s of sides){
      const x=s*T,z=H*.376
      o.disc(x,-.049,z,.012,tint(wood,1.33),20,8)
      o.disc(x,-.048,z,.0067,tint(wood,.12),20,8)
      if(s>0)continue
      o.bar([x,-.049,z],[x+.003,-.029,z+.009],.0021,brass,31,7)
      o.disc(x+.003,-.028,z+.009,.0053,brass,31,8)
      o.panel(x+.003,-.027,z+.009,.008,.001,tint(wood,.154))
    }
    return
  }
  // Roll the frame, both layers of card and the print around one
  // surviving picture hook. The printed image keeps its exact UVs.
  const moving=a.slot!==undefined
  const mount=moving?{...api,vert:(q,n,m,u,v,l)=>{
    const image=m===601
    const code=a.slot+8*a.wall+(image&&u?32:0)
    const role=image?2+(v?4:0):m===20?1:0
    return api.vert(q,n,673,pin+64*code,hinge[2]+8*role,l)
  }}:api
  const frame=fitting(mount,hinge[0],hinge[1],a.nx,a.ny,hinge[2],a.lean)
  frame.box(T,.016,-H+.011,W-.021,.026,H-.021,tint(wood,.409),668)
  frame.frame(T,.039,-H,W,H,fillet,tint(wood,.841),668)
  frame.frame(T,.048,-H+.024,W-.048,H-.048,
    [[0,-.003],[.002,.002],[.004,.003],[.006,-.003]],brass,668)
  frame.frame(T,.039,-H+.043,W-.086,H-.086,card,ivory,20)
  for(let j=0;j<=1;j++)for(let i=0;i<=1;i++){
    const u=q.prog>.84&&q.id%2===0?1-i:i,v=1-j
    const uv=moving?[u,v]:printUV('lake',u,v)
    const k=frame.put([T+(i-.5)*(W-.203),.0344,-H+.1015+j*(H-.203)],normal,
      [1,1,1],601,...uv)
    if(i&&j)frame.quad(k-3,k-2,k-1,k)
  }
  if(!moving)frame.text('LAKEVIEW',T,.0399,-H+.072,.0119,[.144,.084,.031],.213,
    {font:'serif',tracking:.281})
  o.disc(-T,-.043,H*.5,.0067,brass,31,8)
}

function shutter(o,a,f,d,width){
  const span=a.head-a.sill-.093
  const count=Math.floor(span/.041)
  const pivot=onFace(f,a.u,d),axis=pivot[0]*f.nx+pivot[1]*f.ny
  const theta=-1.173,co=Math.cos(theta),sn=Math.sin(theta)
  const moving=a.slot!==undefined
  const code=moving?a.slot+8*a.wall:0
  o.box(0,d,a.head-.066,width+.011,.074,.061,ivory,442)
  for(let i=0;i<count;i++){
    const z=a.head-.079-(i+.5)*span/count
    const sag=(a.slot!=null?.00054:.0031)*Math.sin(i*.27)
    for(let j=0;j<5;j++)for(let k=0;k<3;k++){
      const u=(j-2)*.25*width,curl=k===1?.0032:0
      const t=(k-1)*.0251
      const p=[u,d+t*co-curl*sn,z+t*sn+curl*co+sag]
      const angle=theta+.19*(1-k)
      const n=[0,-Math.sin(angle),Math.cos(angle)]
      const key=o.put(p,n,ivory,moving?672:442,moving?axis+64*code:j*.25,moving?z:k*.5,
        .675+.164*(2-k)+.083*Math.sin(i*.97))
      if(j&&k)o.quad(key-4,key-3,key-1,key)
    }
  }
  o.box(0,d,a.sill+.012,width+.013,.044,.017,ivory,442)
  for(const s of sides){
    const u=s*(width*.5-.146)
    for(const t of sides)o.bar([u,d+.021*t,a.head-.039],[u,d+.022*t,a.sill+.016],.0011,ivory,265,5)
  }
  const u=width*.5-.087
  o.bar([u,d+.022,a.head-.037],[u+.036,d+.084,a.sill+.247],.0021,ivory,265,5)
  o.turn(u+.036,d+.084,a.sill+.214,[[.007,0],[.011,.008],[.005,.032],[0,.034]],brass,31,9)
}

export function flatWindow(api,q,A,profile,colors){
  const a=q.window
  if(!a)return
  const f=q.faces[a.wall],{wood,cloth}=colors
  const o=fitting(api,a.x,a.y,a.nx,a.ny),half=a.width*.5
  const h=a.head-a.sill,D=a.depth??0
  if(a.internal){
    const gate=A.links[f.gate]
    if(a.slot==null&&(gate.slot!=null||gate.a!==q.id))return
    shutter(o,a,f,.023,a.width-.122)
    return
  }
  const inner=half-.208,glass=[.546,.609,.657]
  o.box(0,-D*.5+.068,a.sill-.049,a.width+.118,D+.242,.057,wood,668)
  o.box(0,-D*.5,a.head-.043,a.width,D+.051,.043,tint(colors.plaster,.77),20)
  o.box(0,.154,a.sill-.071,a.width+.241,.071,.047,wood,668,.007)
  for(const s of sides){
    const n=[-s*D,.208,0],l=Math.hypot(...n)
    o.plane([s*half,0,a.sill],[-s*.208,-D,0],[0,0,h],n.map(v=>v/l),glass,675)
    o.panel(s*inner*.5,-D-.008,a.sill,inner,h,glass,675)
    for(const z of [a.sill+.037,a.sill+h*.433,a.head-.068]){
      o.bar([s*half,.015,z],[s*inner,-D,z],.0241,ivory,362,7)
      o.box(s*inner*.5,-D+.018,z-.023,inner,.053,.048,ivory,362)
    }
    o.box(s*inner,-D+.029,a.sill,.079,.084,h,ivory,362)
    o.box(s*half,0,a.sill,.046,.054,h,wood,668)
    o.box(s*inner*.5,-D+.017,a.sill,.021,.044,h,ivory,362)
  }
  o.box(0,-D+.032,a.sill,.092,.087,h,ivory,362)
  o.box(0,-D+.067,a.sill+h*.418,.112,.037,.048,brass,31,.005)
  shutter(o,a,f,-D+.128,2*inner-.106)
  const room={profile,custom:{home:A.home}}
  if(a.bay&&q.damage<.493)sheers(api,o,room,a)
  o.bar([-half-.231,.282,a.head+.053],[half+.231,.282,a.head+.053],.0145,wood,668,12)
  for(const s of sides){
    const x=s*(half+.146)
    o.box(x,.031,a.head+.019,.061,.041,.093,wood,668,.007)
    o.bar([x,.044,a.head+.076],[x,.283,a.head+.056],.0096,brass,31,9)
    o.turn(s*(half+.242),.282,a.head+.02,[[.011,0],[.026,.007],[.032,.024],[.032,.037],[0,.062]],wood,668,11)
    if(q.damage>.691&&s<0)continue
    const free=s<0&&q.damage>.184||s>0&&A.home.sill>.814
    const worn={...profile,ornament:free?.086:profile.ornament,
      disorder:Math.min(1,profile.disorder+.17+q.damage)}
    const home={...A.home,pattern:Math.max(.05,A.home.pattern*(1+s*.411))}
    pleatedWing(api,o,{profile:worn,custom:{home}},a,s,cloth)
  }
}

