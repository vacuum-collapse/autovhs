// Occupied above the cornice. All fittings are built in a local room
// whose floor faces down. Mirror the normals and sample the light in
// the upper room, including the two practicals on its far wall.
import {random} from './plan.js'
import {fitSconce} from './opaline.js'
import {salonStock} from './salon-stock.js'

const {min,max,ceil,sin,cos,PI:pi}=Math
const sides=[-1,1]
const bronze=[.283,.152,.057],timber=[.237,.109,.046],dark=[.054,.031,.021]
const up=[0,0,1],front=[0,1,0]
const tint=(c,k)=>c.map(x=>x*k)
export function overheadSuite(api,q,c,T,deck){
  const {h,face,stock}=q.loft
  const H=q.h+h
  const point=([x,y,z])=>[x,y,H-z],normal=([x,y,z])=>[x,y,-z]
  const reversed={
    quad:api.quad,
    light:(x,y,z,n)=>api.light(x,y,H-z,normal(n)),
    vert:(p,n,...args)=>api.vert(point(p),normal(n),...args),
    face:(p,u,v,n,...args)=>api.face(point(p),normal(u),normal(v),normal(n),...args)
  }
  const ctx={...c,height:h,ornament:min(.53,c.ornament)}
  const [lime,trim,leaf]=T.paints[c.palette]
  deck(reversed,{...q,stone:false,used:[]},ctx)
  for(const f of q.faces){
    const o=T.shop(reversed,f.x,f.y,f.nx,f.ny)
    if(f.index===face){
      T.boiserie(o,-.5*f.w,.5*f.w,h,ctx,true)
      for(const s of sides)fitSconce(o,s*f.w*.282,h-.912,true,ctx)
      const [x,y]=o.at(0,.153,0)
      const base=T.shop(reversed,x,y,f.nx,f.ny)
      if(stock)salonStock(reversed,base,q,{type:stock,n:3,face},ctx,T)
    }else{
      const n=max(1,Math.floor(f.w/2.87))
      const pitch=f.w/n
      let last=-f.w*.5
      for(let i=0;i<n;i++){
        const x=(i-(n-1)*.5)*pitch
        T.boiserie(o,last,x-.627,h,ctx,true,true)
        o.panel(x,0,0,1.254,h,lime,180,.341)
        T.overDoor(o,x,.627,2.38,ctx,true)
        o.panel(x,.003,0,1.256,2.38,dark,820,.367)
        for(const s of sides){
          const a=x+s*.311
          o.panel(a,.011,.021,.61,2.341,leaf,179,.353)
          for(const [z,H] of [[.174,.663],[1.037,1.176]])
            o.frame(a,.014,z,.47,H,T.sunk,trim)
          o.bar([x+s*.083,.015,.983],[x+s*.083,.096,.983],.017,bronze,182,6)
          o.bar([x+s*.083,.096,.983],[x+s*.195,.096,.977],.021,bronze,182,7)
        }
        last=x+.627
      }
      T.boiserie(o,last,f.w*.5,h,ctx,true,true)
    }
    T.cornices(o,f.w,h,ctx,true)
  }
}

// A wall that never received a casing. Fractured plaster and exposed
// timber laths follow a ragged return around the cut. Leave only the
// surveyed margin for the protruding ends of the old nailers.
export function breach(o,u,g,c,T,deep){
  const r=random(c.key^Math.imul(7811137,g.id+23)^(deep?1233:572))
  const [lime]=T.paints[c.palette],w=.5*g.w
  const core=[.159,.117,.086],crumb=[.581,.469,.358]
  const h=g.h
  function torn(x,y,dx,dz,inward,upward){
    const n=ceil((dx+dz)/.073)
    const shape=[[.129,.036],[.049,.041],[.012,.025],[-.029,.013],[-.041,-.027],[-.049,-.139]]
    for(let i=0;i<=n;i++){
      const a=i/n
      const bite=(i===0||i===n)?.069:.097*r()+.042*sin(16*a)
      for(let j=0;j<shape.length;j++){
        const [p,d]=shape[j],spread=p*(.434+.566*r())-bite
        const colour=j===0?timber:j<3?core:j===3?crumb:lime
        const normal=j<2?[inward,.368,upward]:front
        const v=o.put([x+dx*a+spread*inward,d,y+dz*a+spread*upward],normal,tint(colour,.641+.53*r()),180)
        if(i&&j)o.quad(v-7,v-6,v-1,v)
      }
    }
  }
  for(const s of sides){
    const x=u+s*w
    torn(x,0,0,h,-s,0)
    const n=ceil(h/.093)
    for(let i=0;i<n;i++){
      const z=h*(i+.5)/n
      if(r()<.213)continue
      const l=.074+.225*r()
      o.box(x+s*(l*.5-.146*r()),-.061,z,l,.024,.035+.027*r(),
        tint(timber,.674+.652*r()),821)
      if(r()<.249)o.bar([x+s*.064,-.048,z],[x+s*.06,.014,z],.005,dark,820,5)
    }
  }
  torn(u-w,h,2*w,0,0,-1)
  if(!deep)return
  o.plane([u-w,-.28,.001],[2*w,0,0],[0,.28,0],up,core,180,.187)
  o.box(u,-.142,h-.028,2*w+.098,.243,.145,timber,821,.412)
  for(const s of sides){
    const x=u+s*(w+.027)
    o.box(x,-.14,h*.5,.135,.185,h,tint(timber,1.13),821,.352)
    for(const z of [.21,.78,1.266,2.044])
      o.bar([x-s*.061,-.14,z],[x-s*.107,-.149,z+.017],.005,dark,820,6)
  }
  // Old cable draped between two ceramic cleats by the lintel.
  for(const s of sides)o.turn(u+s*w*.73,-.112,h-.177,
    [[0,.019],[.017,.041],[.053,.033],[.078,.038]],lime,179,8)
  const p=t=>[u+w*.73*cos(t*pi),-.112,h-.148-min(.181,h-2.379)*sin(t*pi)]
  for(let i=0;i<32;i++)o.bar(p(i/32),p((i+1)/32),.008,dark,820,6)
}
