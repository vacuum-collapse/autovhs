import {lightSwitch} from './enfilade-switch.js'
import {carvedField,header,fanlight,salonRails} from './enfilade-paris.js'
import {hardware,lockEdge,carvedOval} from './enfilade-joinery.js'
import {loss,peeled} from './enfilade-failure.js'
import {fitting} from './domestic.js'
import {onFace,thickness} from './enfilade.js'

const {min,max,abs,hypot,sin,cos}=Math
const sides=[-1,1]
export const tint=(a,k)=>a.map(v=>v*k)
const brass=[.573,.353,.128],chalk=[.589,.477,.316]
const skirting=[[.038,.001],[.039,.006],[.034,.014],[.022,.02],[.019,.029],
  [.019,.107],[.022,.112],[.019,.117],[.014,.119],[.006,.128],[0,.128]]
const crown=[[0,-.116],[.017,-.115],[.02,-.102],[.013,-.096],[.016,-.086],
  [.028,-.081],[.047,-.053],[.073,-.031],[.084,-.026],[.09,-.014],[.117,-.01],[.119,0]]
const rail=[[0,0],[.021,.003],[.027,.009],[.025,.018],[.012,.025],
  [.012,.053],[.016,.057],[.029,.065],[.026,.072],[.014,.079],[0,.079]]
const casing=[[0,.001],[.004,.014],[.012,.026],[.018,.027],[.021,.021],
  [.027,.019],[.028,.013],[.057,.013],[.059,.019],[.066,.022],[.072,.035],
  [.086,.035],[.089,.007],[.09,0]]
const panel=[[0,0],[.008,.009],[.014,.011],[.017,.006],[.022,.001],[.031,.001],
  [.038,.005],[.041,.005],[.056,.002]]

export function mould(o,a,b,z,profile,color,kind){
  if(b-a<.004)return
  const n=Math.ceil((b-a)/.614)
  for(let i=1;i<profile.length;i++){
    const [x,y]=profile[i-1],[X,Y]=profile[i]
    const l=hypot(X-x,Y-y),N=[0,(Y-y)/l,(x-X)/l]
    const gain=.878+.22*N[2]-.083*Math.sign(X-x)
    for(let j=0;j<=n;j++)for(let k=0;k<2;k++){
      const u=a+(b-a)*j/n
      const t=o.put([u,k?X:x,z+(k?Y:y)],N,color,kind,u,k,gain)
      if(j&&k)o.quad(t-3,t-2,t-1,t)
    }
  }
}

function panelRun(o,l,r,b,t,kind,col,scar){
  if(t-b<.001||r-l<.001)return
  const U=Math.ceil((r-l)/.241),V=Math.ceil((t-b)/.243)
  for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
    const x=l+(r-l)*i/U,z=b+(t-b)*j/V
    const id=o.put([x,0,z],[0,1,0],col,kind,x,scar)
    if(i&&j)o.quad(id-U-2,id-U-1,id-1,id)
  }
}

function faceWall(api,q,f,links,p,colors){
  const {wall,arch:wood,trim,plaster}=colors
  const m={paint:660,sprig:661,trellis:662,yellow:663,silk:677}[q.finish]
  const o=fitting(api,f.x,f.y,f.nx,f.ny)
  const l=f.min??-f.w*.5,r=f.max??f.w*.5,gate=links[f.gate]
  const bay=q.window?.wall===f.index&&!q.window.internal?q.window:null
  const trimCap=p.ornament>.126&&!q.vestibule
  const breaks=[]
  if(gate)breaks.push({u:f.u,w:gate.width,z:gate.sill,Z:gate.h+(f.rise||0),gate})
  if(bay)breaks.push({u:bay.u,w:bay.width,z:bay.sill,Z:bay.head,bay})
  lightSwitch(api,q,f,gate,p)
  const scar=q.rifts?.find(a=>a.wall===f.index)
  if(scar)breaks.push({u:scar.u,w:scar.w,z:scar.z-scar.h*.5,Z:scar.z+scar.h*.5,scar})
  breaks.sort((a,b)=>a.u-b.u)
  const panelled=q.paris&&p.ornament>.147&&!q.vestibule
  const wallColor=tint(wall,1-.207*q.damage)
  const cover=(a,b,z,Z)=>panelRun(o,a,b,z,Z,m,wallColor,q.damage)
  let at=l
  const sections=[l],railEnds=[l]
  for(const section of breaks){
    const {u,w,z,Z,gate,scar}=section,L=u-.5*w,R=u+.5*w
    cover(at,L,0,q.h)
    if(panelled){
      if(L-at>.009)o.panel((at+L)*.5,.0035,.116,L-at,.776,trim,362)
      carvedField(o,at+(at===l?0:.094),L-(scar?.023:.094),q.h,colors,p)
      const low=min(z-(scar?.024:.071),.892)-.116
      if(low>.011){
        o.panel(u,.0035,.116,w,low,trim,362)
        if(low>.265&&!scar)o.frame(u,.007,.176,w-.126,low-.103,panel,trim,362)
      }
    }
    cover(L,R,0,z)
    cover(L,R,Z,q.h)
    if(scar?.peel)peeled(o,scar,q.damage,wallColor,m)
    else if(scar)loss(api,o,f,scar,q.damage,wallColor,m)
    if(gate||section.bay){
      if(q.paris)header(o,u,w,Z,q.h,colors,p)
      o.frame(u,.002,z-.09,w+.18,Z-z+.18,casing,wood,668)
      for(const s of sides){
        const x=u+s*(.5*w+.043)
        if(z===0){
          o.box(x,.024,.002,.107,.049,.153,wood,668)
          o.box(x,.029,.127,.117,.052,.026,tint(wood,1.26),668)
        }
        o.box(x,.017,Z-.003,.094,.039,.096,wood,668)
        o.frame(x,.038,Z+.004,.076,.079,[[0,0],[.013,.009],[.017,.002]],trim,668)
      }
    }
    if(!z)sections.push(L-.098,R+.098)
    if(z<1.132&&Z>.957)railEnds.push(L-.104,R+.104)
    at=R
  }
  cover(at,r,0,q.h)
  if(panelled&&r-at>.009){
    o.panel((at+r)*.5,.0035,.116,r-at,.776,trim,362)
    carvedField(o,at+(at===l?0:.094),r,q.h,colors,p)
  }
  sections.push(r)
  for(let i=1;i<sections.length;i+=2){
    const a=sections[i-1],b=sections[i]
    if(q.damage>.617&&b-a>1.25&&scar&&scar.u>a&&scar.u<b){
      const cut=scar.u-.173
      mould(o,a,cut,0,skirting,wood,668)
      mould(o,cut+.422,b,0,skirting,wood,668)
      o.box(cut+.225,.003,.008,.441,.009,.114,tint(wood,.583),669)
    }else mould(o,a,b,0,skirting,wood,668)
  }
  if(trimCap){
    mould(o,l,r,q.h,q.paris?salonRails.cornice:crown,plaster,20)
    if(q.paris&&p.ornament>.237){
      mould(o,l,r,q.h,[[.018,-.224],[.021,-.222],[.021,-.214],[.018,-.212]],brass,31)
      mould(o,l,r,q.h,[[.141,-.053],[.147,-.046],[.148,-.042],[.139,-.04]],brass,31)
    }
  }
  if(p.ornament>(q.paris?.147:.558)&&!q.vestibule){
    railEnds.push(r)
    for(let i=1;i<railEnds.length;i+=2)mould(o,railEnds[i-1],railEnds[i],q.paris?.824:.983,q.paris?salonRails.dado:rail,trim,668)
  }
}

function sheet(api,q,color,kind,top){
  const width=q.x1-q.x0,depth=q.y1-q.y0
  const cell=top?.328:.211
  const U=Math.ceil(width/cell),V=Math.ceil(depth/cell)
  const normal=[0,0,top?-1:1],z=top?q.h:0
  for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){
    const x=q.x0+width*i/U,y=q.y0+depth*j/V
    const e=api.light(x,y,z,normal,!top)
    const contact=min(x-q.x0,q.x1-x,y-q.y0,q.y1-y)
    const gain=.764+.236*min(1,contact*5.7)
    const c=color.map((k,i)=>gain*k*(e[i]+.024))
    if(e.banks)c.banks=e.banks
    const id=api.vert([x,y,z],normal,kind,q.damage,contact,c)
    if(i&&j)api.quad(id-U-2,id-U-1,id-1,id)
  }
}

export function flatShell(api,q,links,p,colors){
  const m={carpet:664,oak:q.paris?678:665,tile:666}[q.floor]
  sheet(api,q,colors.floor,m,false)
  sheet(api,q,colors.plaster,667,true)
  for(const f of q.faces)faceWall(api,q,f,links,p,colors)
  for(const a of q.corners||[])roundCorner(api,q,a,p,colors)
}

function leaf(api,g,s,wood){
  const span=g.width*.5-.057,bottom=.021,H=g.h-.047
  const x=s*(g.width*.5-.038),u=x-s*.5*span
  const pin=[g.x-g.ny*x,g.y+g.nx*x]
  const moving={...api,vert:(q,n,m,a,b,c)=>api.vert(q,n,m===671?671:670,
    pin[0]+64*(g.slot+8*(g.sequence||0)),pin[1]+(s>0?128:0),c)}
  const o=fitting(moving,g.x,g.y,g.nx,g.ny)
  o.box(u,0,bottom,span,.043,H,wood,670)
  if(s>0)o.box(.009,.028,bottom+.004,.049,.016,H-.008,tint(wood,.948),670)
  const stile=tint(wood,1.034)
  const center=.492*H
  lockEdge(o,u-s*span*.5,center,s)
  for(const side of sides){
    const d=side*.0216
    const raised=side>0?panel:panel.map(([a,b])=>[a,-b])
    const outer=side>0?[[0,0],[.004,.003],[.012,.004],[.019,-.001]]:
      [[0,0],[.004,-.003],[.012,-.004],[.019,.001]]
    o.frame(u,d,.053,span-.056,H-.061,outer,stile,670)
    if(g.paris)carvedOval(o,u,side,span,H,stile)
    else{
      const wide=span-.196
      for(const [z,h] of [[.155,center-.248],[center+.031,H-center-.117]]){
        o.frame(u,d,z,wide,h,raised,tint(wood,.811),670)
        o.box(u,d+side*.002,z+.054,wide-.11,.006,h-.108,tint(wood,.886),670)
      }
    }
    const knob=u-s*(span*.5-.064)
    hardware(o,knob,center,s,side,g.paris)
  }
}

export function flatDoor(api,g,colors){
  const {arch:wood}=colors
  const f=fitting(api,g.x,g.y,g.nx,g.ny)
  const half=g.width*.5
  const Z=g.sill
  const height=g.h-Z
  if(g.arch)fanlight(f,g,colors)
  f.box(0,0,g.h,g.width,thickness+.004,.019,tint(wood,.83),668)
  if(Z)f.box(0,0,Z-.028,g.width+.089,.331,.049,wood,668)
  else{
    f.box(0,0,0,g.width+.038,thickness+.017,.0092,wood,668)
    for(const s of sides)f.box(0,s*.081,.008,g.width+.008,.011,.003,brass,31)
  }
  for(const s of sides){
    f.box(s*(half-.01),0,Z,.021,thickness+.003,height,wood,668)
    f.box(s*(half-.025),.029,Z,.012,.046,height,tint(wood,1.136),668)
    if(g.kind==='pair'){
      leaf(api,g,s,wood)
      for(const z of [.206,.952,g.h-.308]){
        const u=s*(half-.04)
        f.turn(u,0,z,[[.008,0],[.012,.004],[.012,.093],[.008,.097]],brass,31,8)
      }
    }
  }
}


// Follow the exact roll of the cornice and skirting through a radius.
// The end vertices continue the profiles on the two straight runs.
function roundCorner(api,q,a,p,colors){
  const {curve,i,x,y,R}=a,f=q.faces[i],g=q.faces[(i+1)%4]
  const {plaster,arch:wood,trim,wall}=colors
  const o=fitting(api,0,0)
  const n=curve?13:Math.ceil(R*5.6569),b=Math.SQRT1_2
  const m={paint:660,sprig:661,trellis:662,yellow:663,silk:677}[q.finish]
  const nodes=[]
  for(let j=0;j<=n;j++){
    const u=j/n,t=u*Math.PI*.5
    const l=curve?cos(t):1-u,h=curve?sin(t):u
    const X=f.nx*l+g.nx*h,Y=f.ny*l+g.ny*h
    const nx=curve?X:(f.nx+g.nx)*b,ny=curve?Y:(f.ny+g.ny)*b
    nodes.push([X,Y,nx,ny,f.min-u*R*(curve?Math.PI*.5:Math.SQRT2)])
  }
  function sweep(profile,z,c,kind,curved){
    for(let i=1;i<profile.length;i++){
      const [d,w]=profile[i-1],[D,W]=profile[i]
      const L=hypot(D-d,W-w),nz=(d-D)/L,nr=(W-w)/L
      const gain=curved?.878+.22*nz-.083*Math.sign(D-d):1
      for(let j=0;j<=n;j++){
        const [X,Y,nx,ny,u]=nodes[j]
        for(let k=0;k<2;k++){
          const r=R-(k?D:d)
          const b=o.put([x-X*r,-y+Y*r,z+(k?W:w)],
            [nx*nr,-ny*nr,nz],c,kind,u,curved?k:q.damage,gain)
          if(j&&k)o.quad(b-3,b-2,b-1,b)
        }
      }
    }
  }
  const cover=[],height=Math.ceil(q.h/.248)
  for(let i=0;i<=height;i++)cover.push([0,q.h*i/height])
  sweep(cover,0,tint(wall,1-.207*q.damage),m,false)
  sweep(skirting,0,wood,668,true)
  if(p.ornament>.126)sweep(q.paris?salonRails.cornice:crown,q.h,plaster,20,true)
  if(q.paris&&p.ornament>.147){
    sweep([[.0035,.116],[.0035,.824]],0,trim,362,true)
    sweep(salonRails.dado,.824,trim,668,true)
  }else if(p.ornament>.558)sweep(rail,.983,trim,668,true)
}
