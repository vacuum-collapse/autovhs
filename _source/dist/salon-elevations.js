// Survey both elevations from the same opening. Only one side builds the
// reveal, through-board and movable joinery. The outer rooms throw light
// through the apertures, including across two differently divided rows.
import {salonWindow} from './salon-window.js'
import {luminaire,fitSconce} from './opaline.js'
import {salonStock} from './salon-stock.js'
import {overheadSuite,breach} from './salon-rupture.js'

const {min,max,sin,cos,ceil,floor,PI:pi}=Math
const sides=[-1,1]
const bronze=[.254,.127,.039],gilt=[.524,.314,.111],walnut=[.232,.105,.052]
const ebony=[.036,.026,.021],ivory=[.762,.684,.554],iron=[.16,.193,.162]
const up=[0,0,1],down=[0,0,-1],front=[0,1,0]
const tint=(c,k)=>c.map(x=>x*k)

function deck(api,q,c){
  const grid=q.stone?.198:.177
  const n=2*ceil(q.w/(2*grid)),m=2*ceil(q.L/(2*grid))
  const tone=c.wood,patina=.98-.116*c.wear-.16*(1-c.cleanliness)
  const colour=q.stone?[1,1,1]:tint([.267-.125*tone,.158-.091*tone,.089-.053*tone],patina)
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const x=q.x+q.w*i/n,y=q.y+q.L*j/m
    const light=api.light(x,y,0,up,true)
    const dx=min(x-q.x,q.X-x),dy=min(y-q.y,q.Y-y)
    let k=.977-.263*Math.exp(-min(dx,dy)*11)
    for(const a of q.used){
      if(a.type==='opening'||a.type==='swing'||a.type==='sconce')continue
      const [l,b,r,t]=a.rect
      const d=max(0,l-x,x-r)**2+max(0,b-y,y-t)**2
      if(d<1)k*=1-.229*Math.exp(-6*d)
    }
    const rgb=colour.map((v,k0)=>v*k*(light[k0]+.024))
    const v=q.stone?api.vert([x,y,0],up,824,min(dx,dy),Number(q.marble),rgb):
      api.vert([x,y,0],up,988,dx,dy,rgb)
    if(i&&j)api.quad(v-n-2,v-n-1,v-1,v)
  }
}

// A glazed roof in two pitches. The feet sit in the cut-out rather
// than above an unbroken ceiling. Iron ties support the ridge on posts.
function roof(o,q,c,lime){
  const {h:H,w:W,L}=q,{w,d}=q.lantern
  const e=.413+.071*w
  const sky=c.day?[1.315,1.442,1.526]:[.441,.621,.896]
  const strip=(x,y,b,t)=>o.plane([x,y,H],[b,0,0],[0,t,0],down,lime,180,.368)
  strip(-W/2,-L/2,(W-w)*.5,L)
  strip(w/2,-L/2,(W-w)*.5,L)
  strip(-w/2,-L/2,w,(L-d)*.5)
  strip(-w/2,d/2,w,(L-d)*.5)
  const rafters=ceil(d/.727),purlins=ceil(w/.91)
  const at=(s,t,y)=>[s*w*.5*t,y,H+e*(1-t)]
  for(const s of sides){
    o.box(s*w*.5,0,H,.139,d+.137,.186,iron,820,.611)
    o.box(0,s*d*.5,H,w+.143,.127,.188,iron,820,.611)
    o.box(s*(w*.5+.114),0,H-.035,.095,d+.318,.076,lime,179,.643)
    o.box(0,s*(d*.5+.114),H-.035,w+.319,.092,.076,lime,179,.643)
    o.plane(at(s,0,-d*.5),[s*w*.5,0,-e],[0,d,0],[-s*e*.46,0,-.941],sky,181,1.137)
    const end=s*d*.5
    const v=o.put([-w/2,end,H],[0,-s,0],sky,181,1,0,0)
    o.put([0,end,H+e],[0,-s,0],sky,181,1,.5,1)
    o.put([w/2,end,H],[0,-s,0],sky,181,1,1,0)
    o.quad(v,v+1,v+2,v+2)
    for(let i=1;i<purlins;i++)o.bar(at(s,i/purlins,-d*.5),at(s,i/purlins,d*.5),.017,iron,820,5)
    for(let i=0;i<=rafters;i++){
      const y=d*(i/rafters-.5)
      o.bar(at(s,1,y),at(s,0,y),.039,iron,820,7)
      if(s>0)continue
      o.bar([-w*.5,y,H-.011],[w*.5,y,H-.011],.018,iron,820,7)
      o.bar([0,y,H-.061],[0,y,H+e],.021,iron,820,7)
      o.turn(0,y,H,[[0,.039],[-.077,.049],[-.113,.036],[-.163,.006]],bronze,182,8)
    }
  }
  o.box(0,0,H+e,.109,d+.084,.112,iron,820)
}

// Springing, spandrels, soffit and the moulded archivolt are concentric.
// A glazed fan can be set on the same spring line as an empty arch.
function arcade(o,u,g,c,T,deep){
  const [lime,trim]=T.paints[c.palette]
  const w=g.w*.5,h=g.h,rise=min(.812,h-2.147),z=h-rise
  const shape=[[0,0],[.01,.023],[.026,.041],[.051,.023],[.112,.024],[.127,.051],[.168,.017],[.171,0]]
  const steps=36
  for(let i=0;i<=steps;i++){
    const theta=i*pi/steps,a=cos(theta),b=sin(theta)
    const x=u+w*a,y=z+rise*b
    for(let j=0;j<2;j++){
      const v=o.put([x,0,j?h:y],front,lime,180)
      if(i&&j)o.quad(v-3,v-2,v-1,v)
    }
  }
  if(deep){
    for(let i=0;i<=steps;i++){
      const a=i*pi/steps,x=cos(a),y=sin(a)
      for(let j=0;j<2;j++){
        const v=o.put([u+w*x,j?-.28:0,z+rise*y],[-x,0,-y],trim,179,.951)
        if(i&&j)o.quad(v-3,v-2,v-1,v)
      }
    }
    o.plane([u-w,-.28,.004],[2*w,0,0],[0,.28,0],up,walnut,821,.196)
    for(const d of [-.018,-.268])o.plane([u-w,d,.006],[2*w,0,0],[0,.009,0],up,bronze,182,.31)
    for(const s of sides)o.plane([u+s*w,-.28,0],[0,.28,0],[0,0,z],[-s,0,0],trim,179,.31)
    if(g.kind==='fan'){
      o.box(u,-.14,z,w*2,.087,.081,trim)
      for(let i=1;i<12;i++){
        const a=i*pi/12
        o.bar([u,-.14,z],[u+w*cos(a),-.14,z+rise*sin(a)],.014,i%3?bronze:trim,i%3?182:179,6)
      }
      for(const r of [.449,.916])for(let i=0;i<24;i++){
        const p=j=>[u+w*r*cos(j*pi/24),-.142,z+rise*r*sin(j*pi/24)]
        o.bar(p(i),p(i+1),.012,bronze,182,5)
      }
    }
  }
  for(let i=0;i<=steps;i++)for(let j=0;j<shape.length;j++){
    const a=cos(i*pi/steps),b=sin(i*pi/steps),[dh,d]=shape[j]
    const v=o.put([u+(w+dh)*a,d,z+(rise+dh)*b],[a*.418,1,b*.46],
      trim,c.ornament>.693&&j===5?182:179,(j%2?.87:1.088)+.116*b)
    if(i&&j)o.quad(v-shape.length-1,v-shape.length,v-1,v)
  }
  for(const s of sides){
    const x=u+s*(w+.085)
    o.box(x,.034,z*.5,.17,.068,z,trim,179,.417,false)
    o.box(x,.057,.127,.193,.116,.254,lime,179)
    o.box(x,.061,z-.063,.24,.125,.129,trim)
    o.box(x,.127,z-.026,.26,.022,.037,c.ornament>.565?bronze:lime,c.ornament>.565?182:179)
    o.frame(x,.069,.29,.12,z-.489,T.bead,lime)
  }
  o.box(u,.051,h+.052,.182,.123,.193,trim)
}

function colonnade(o,u,g,c,T){
  const [lime,trim]=T.paints[c.palette],h=g.h
  for(const s of sides){
    const x=u+s*(g.w*.5-.275)
    for(const z of [.089,h-.09])o.box(x,-.14,z,.453,.466,.18,trim,179,.27)
    for(const [z,d] of [[.18,1],[h-.18,-1]]){
      const shape=[[0,.219],[.033,.209],[.053,.168],[.069,.186],[.096,.18],[.137,.134]]
      o.turn(x,-.14,z,shape.map(([a,b])=>[d*a,b]),lime,179,18)
    }
    o.turn(x,-.14,0,[[.317,.136],[.343,.149],[.473,.151],[h-.42,.129],[h-.337,.139],[h-.314,.131]],
      lime,179,36,12,.052)
    if(c.ornament>.378)for(const z of [.263,h-.263])
      o.turn(x,-.14,z,[[-.013,.187],[.003,.19],[.012,.186]],bronze,182,18)
  }
}

// A desk can be heard and seen through the counter. Each brass grille
// has a small pass-through with a finished marble ledge on both sides.
function wicket(o,u,g,c,T,deep){
  const [,trim]=T.paints[c.palette]
  const w=g.w,h=g.h,z=g.sill
  o.panel(u,.002,0,w,z,trim,179,.377)
  const count=max(1,floor(w/1.717)),size=w/count
  for(let i=0;i<count;i++){
    const x=u+(i-(count-1)*.5)*size
    o.frame(x,.011,.144,size-.146,.608,T.sunk,tint(trim,1.06))
    o.box(x,.037,h-.286,.451,.08,.223,walnut,821)
    o.panel(x,.078,h-.375,.391,.182,ebony,820)
    o.word('N° '+(12+g.id+i),x,.079,h-.284,.089,ivory,.329)
  }
  if(!deep)return
  o.box(u,-.14,z,w+.193,.744,.097,[.57,.49,.369],830,.272)
  for(const d of [-.508,.229])o.box(u,d,z-.017,w+.226,.031,.062,bronze,182,.45)
  for(let i=0;i<=count;i++)o.box(u+w*(i/count-.5),-.14,(h+z)*.5,.077,.156,h-z,walnut,821,.362)
  o.box(u,-.14,h-.23,w,.167,.456,walnut,821,.411)
  for(let i=0;i<count;i++){
    const x=u+(i-(count-1)*.5)*size
    const n=max(4,Math.round(size*4))
    const radius=.296
    for(let j=-n;j<=n;j++){
      const off=j*.5*size/(n+.5)
      const base=z+.044+Math.sqrt(max(0,radius*radius-off*off))
      o.bar([x+off,-.136,base],[x+off,-.136,h-.432],.012,bronze,182,6)
    }
    for(const side of sides)o.bar([x+side*.296,-.136,z+.052],[x+side*size*.5,-.136,z+.052],.017,bronze,182)
    for(let j=0;j<18;j++){
      const p=i=>[x+radius*cos(i*pi/18),-.136,z+.047+radius*sin(i*pi/18)]
      o.bar(p(j),p(j+1),.018,gilt,182,7)
    }
    for(const y of [z+.421,h-.614])o.bar([x-size*.5,-.137,y],[x+size*.5,-.137,y],.018,gilt,182,7)
  }
}

function shutters(api,o,u,g,c,T){
  const [,trim,leaf]=T.paints[c.palette]
  for(const s of sides){
    // Pivot just ahead of the opposite wall face. In either orientation
    // both leaves open into the same empty, surveyed part of the room.
    const [x,y]=o.at(u+s*(g.w*.5-.036),-.249,0)
    const a=-s*g.angle
    const [nx,ny]=o.rot([sin(a),cos(a),0])
    const q=T.shop(api,x,y,nx,ny)
    const w=g.w*.5-.05,h=g.h-.041,mid=-s*w*.5
    const draw=()=>{
      q.box(mid,0,.017+h*.5,w,.044,h,leaf,179,.429)
      for(const f of sides){
        for(const [z,H] of [[.164,.618],[1.016,h-1.144]]){
          q.frame(mid,f*.023,z,w-.185,H,T.sunk,leaf,179,f)
          if(c.ornament>.271)q.frame(mid,f*.026,z+.09,w-.377,H-.18,T.bead,trim,179,f)
        }
        const handle=-s*(w-.083)
        q.box(handle,f*.028,1.026,.057,.013,.237,bronze,182)
        q.bar([handle,f*.034,1.074],[handle,f*.096,1.074],.017,bronze,182,8)
        q.bar([handle,f*.096,1.074],[handle+s*.117,f*.096,1.062],.017,gilt,182,9)
      }
      for(const z of [.26,1.158,h-.32])q.bar([0,0,z],[0,0,z+.118],.011,bronze,182,8)
    }
    if(!g.moving)draw()
    else api.articulate(draw,(v,k)=>{
      v[k+6]=v[k+6]===182?990:989
      v[k+7]=x+64*s;v[k+8]=y
    })
  }
}

// Lean steel casements in the service rooms have their own narrower
// profile. The drawing room keeps its radiator, espagnolette and cloth.
function lightWell(o,bay,q,c,T){
  const {u,w}=bay,[lime,trim]=T.paints[c.palette]
  const h=q.h-.673,z=q.role==='garden'?.238:.884
  const glass=c.day?[.967,1.216,1.475]:[.259,.397,.659]
  const frame=q.role==='garden'?iron:trim
  o.panel(u,0,0,w,z,lime,180,.327)
  o.panel(u,0,h,w,q.h-h,lime,180,.348)
  o.panel(u,-.138,z,w,h-z,glass,181,.667)
  o.frame(u,.006,z-.091,w+.187,h-z+.184,T.sunk,trim)
  for(const s of sides){
    o.plane([u+s*w*.5,-.14,z],[0,.14,0],[0,0,h-z],[-s,0,0],frame,179,.395)
    o.plane([u-w*.5,-.14,s<0?z:h],[w,0,0],[0,.14,0],[0,0,-s],lime,179,.435)
    o.box(u+s*(w*.5-.036),-.074,(h+z)*.5,.071,.128,h-z,frame,179,.531)
  }
  for(let j=0;j<5;j++)o.box(u,-.088,z+.021+(h-z-.042)*j/4,w,.086,j===3?.074:.039,frame,179,.429)
  o.box(u,-.035,(h+z)*.5,.077,.143,h-z,frame,179,.371)
  o.box(u,.016,(h+z)*.5,.024,.114,h-z,bronze,182)
  o.box(u,.033,z-.038,w+.227,.319,.071,trim,179,.291)
  o.bar([u,.063,1.423],[u,.123,1.394],.016,bronze,182)
  o.bar([u,.123,1.394],[u+.139,.123,1.441],.019,gilt,182)
  if(q.role==='garden')for(const s of sides){
    const v=u+s*w*.239
    for(const t of sides)o.bar([v+t*w*.21,-.117,h],[v-t*w*.21,-.117,z+(h-z)*.75],.009,iron,820,5)
  }
}

function elevation(api,q,f,c,T){
  const {shop,paints,boiserie,cornices,jamb,overDoor}=T
  const o=shop(api,f.x,f.y,f.nx,f.ny),[lime]=paints[c.palette]
  const plain=q.service||q.role==='library'&&f.openings.length===0
  let edge=-f.w*.5
  const breaks=[...(f.bays||[]),...f.openings].sort((a,b)=>a.u-b.u)
  for(const section of breaks){
    const {u,id}=section,g=c.suite.ports[id]
    const w=(g?.w??section.w)*.5
    boiserie(o,edge,u-w,q.h,c,plain)
    edge=u+w
    if(!g){
      if(!section.full)lightWell(o,section,q,c,T)
      else{
        const recess=shop(api,f.x,f.y,f.nx,f.ny,.219)
        api.articulate(()=>salonWindow(api,o,recess,u,w*2,{...c,L:section.pitch,bays:1},true,paints,T.casing),
          (v,k)=>{
            if(v[k+6]!==826||v[k+7]>5.5)return
            v[k+6]=991
            if(f.nx>0)v[k+7]+=16
          })
      }
      continue
    }
    const deep=q.id===g.a
    o.panel(u,0,g.h,g.w,q.h-g.h,lime,180,.299)
    if(g.kind==='breach')breach(o,u,g,c,T,deep)
    else if(g.kind==='arcade'||g.kind==='fan')arcade(o,u,g,c,T,deep)
    else{
      overDoor(o,u,w,g.h,c,false)
      if(g.kind==='guichet')wicket(o,u,g,c,T,deep)
      if(deep){
        jamb(o,u,w,g.h,c)
        if(g.kind==='columns')colonnade(o,u,g,c,T)
        if(g.kind==='leaves')shutters(api,o,u,g,c,T)
      }
    }
  }
  boiserie(o,edge,f.w*.5,q.h,c,plain)
  cornices(o,f.w,q.h,c,plain)
}

export function salonRooms(room,api,T){
  const ctx=room.custom
  for(const q of ctx.suite.rooms){
    const c={...ctx,palette:q.palette,height:q.h}
    const [lime]=T.paints[c.palette]
    const center=T.shop(api,q.mx,q.my)
    deck(api,q,c)
    for(const f of q.faces)elevation(api,q,f,c,T)
    if(q.loft)overheadSuite(api,q,c,T,deck)
    else if(q.lantern)roof(center,q,c,lime)
    else center.plane([-q.w*.5,-q.L*.5,q.h],[q.w,0,0],[0,q.L,0],down,tint(lime,1.208),180,.426)
    if(!q.loft)T.tray(center,q.w,q.L,q.h,.358,T.bead,lime)
    for(const a of q.lamps){
      const o=T.shop(api,a.x,a.y)
      if(!a.simple&&c.ornament>.316)T.rose(o,q.h,c)
      luminaire(o,q.h,c,a.simple,a.on)
    }
    for(const a of q.items){
      if(a.type==='press')continue
      const o=T.shop(api,a.x,a.y,a.nx,a.ny)
      if(a.type==='hearth')T.overmantel(api,o,q.h,c)
      else if(a.type==='sconce'){
        const f=q.faces[a.face]
        fitSconce(T.shop(api,f.x,f.y,f.nx,f.ny),a.u,a.z,true,c)
      }else salonStock(api,o,q,a,c,T)
    }
  }
  for(const p of ctx.desks)T.bureau(api,p,ctx)
  for(const p of ctx.presses)T.indexPress(api,p,ctx)
}
