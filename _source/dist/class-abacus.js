// Classroom counting frame, 10 steel guides set between two mortised
// rails. Each bead is a small turned piece of lacquered beech with a
// bore through its centre. It stays coaxial with the guide when moving.
import {schoolFitting,ash,brass,tin,steel,ink,ivory,tone} from './class-fit.js'
import {random} from './plan.js'

const disk=[[-.0235,.005,-1],[-.0181,.02,-.689],[0,.0265,0],[.0181,.02,.689],[.0235,.005,1]]
const lacquer=[[.483,.052,.021],[.029,.108,.146],[.718,.416,.078],[.101,.261,.142]]
function bead(f,x,z,c,mark,dir){
  const n=7,{api}=f
  const moving=mark>=0
  for(let i=0;i<disk.length;i++){
    const [u,r,nx]=disk[i],t=Math.sqrt(1-nx*nx)
    for(let j=0;j<n;j++){
      const a=j/n*Math.PI*2,v=Math.cos(a),h=Math.sin(a)
      const normal=f.axis([nx,t*v,t*h])
      const p=f.to([x+u,r*v,z+r*h])
      const k=.671+.322*h*t+.133*t*v-.147*nx
      const id=api.vert(p,normal,moving?652:656,moving?mark+x+.5:i,moving?dir:j,f.mix(c,k))
      if(i){
        const q=id+(j===n-1?1-n:1)
        api.quad(id-n,q-n,id,q)
      }
    }
  }
}

export function teachingAbacus(api,b,c){
  const a=b.abacus,f=schoolFitting(api,a.frame)
  const r=random(b.seed^0x7db391)
  const {ny,nx}=a.frame
  const angle=(Math.atan2(-nx,ny)+Math.PI*2)%(Math.PI*2)
  const easel=(b.seed&3)!==0
  const frame=tone(c.paint.desk,easel?.386:.714)
  const bare=tone(ash,1.219),active=b.primary==='classAbacus'
  const z=1.874,lo=z-.071*9-.06
  if(!easel){
    f.block(0,-.074,lo+.018,.982,.022,.719,645,tone(frame,.63))
    f.front(0,-.062,lo+.031,.951,.696,644,tone(ivory,.592))
  }
  for(const s of [-1,1]){
    const x=s*.495
    if(easel){
      f.block(x,-.018,.021,.048,.087,lo+.817,645,frame,.004)
      f.block(x,.034,.003,.069,.217,.044,645,frame,.003)
      f.shadow(x,.041,.002,.249,.416,.34,.15)
      const n=[0,1,0]
      f.face([x,.021,lo-.389],[.055*-s,0,0],[-.387*s,0,.389],n,645,tone(frame,1.08))
      f.face([x,.021,lo-.389],[0,-.056,0],[-.387*s,0,.389],[.701*s,0,.713],645,tone(frame,.89))
      f.face([x-s*.055,.021,lo-.389],[0,-.056,0],[-.387*s,0,.389],[-.701*s,0,-.713],645,tone(frame,.67))
      if(s>0)f.block(0,-.018,lo-.039,.949,.082,.041,645,frame,.004)
    }else f.block(x,-.018,lo,.048,.086,.76,645,frame,.003)
    f.block(0,-.018,s>0?z+.034:lo,.953,.082,.026,645,frame,.002)
    f.front(x,.026,lo+.014,.008,.728,645,tone(frame,1.21))
    for(const Z of [lo+.024,z+.04]){
      f.rod([x,.024,Z],[x,.028,Z],.008,646,brass,7)
      f.front(x,.029,Z,.011,.002,644,ink)
    }
  }
  const sag=x=>.014*(1-(x/.471)**2)
  const stroke=.942/8
  for(let j=0;j<10;j++){
    const Z=z-j*.071
    for(let k=0;k<8;k++){
      const x=-.471+stroke*k,X=x+stroke
      f.rod([x,0,Z-sag(x)],[X,0,Z-sag(X)],.0037,646,steel,5)
    }
    for(const s of [-1,1]){
      const x=s*.493
      f.rod([x,.024,Z],[x,.028,Z],.006,646,tin,6)
    }
    for(let i=0;i<10;i++){
      const index=j*10+i,moving=active&&index===a.index
      const x=-.4475+i*.047+(index>a.index||moving?a.travel:0)
      const col=easel?((i<5)===(j<5)?ivory:lacquer[0]):i<5?lacquer[(j+c.style)%4]:bare
      bead(f,x,Z-sag(x),tone(col,.913+.186*r()),moving?b.cue*192:-1,-angle-2)
    }
  }
}

