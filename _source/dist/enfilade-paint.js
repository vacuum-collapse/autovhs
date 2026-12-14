// The decorators keep returning with another part from one sample
// range. Textiles, floor covering, paint and woodwork arrive in a
// different order per tenancy. The lamps remain the original colour.
import {dyeBook} from './dyes.js'
import {fitting} from './domestic.js'

const tint=(a,k)=>a.map(v=>v*k)
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const ease=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t))
const paper=[.862,.827,.744]
const ranges=[
  // cloth, broadloom, walls, woodwork, ceiling
  [-.171,.051,.172,.377,.517],
  [.134,-.213,.254,.049,.454],
  [.089,.218,-.178,.137,.352],
  [.236,.392,.072,.118,-.225]
]

export function orderFinish(p,A,q,original){
  const palette=dyeBook[p.hue]
  if(!palette||!p.colour||p.classic||p.material==='yellow'||q.vestibule)return original
  // A sealed-off copy already has every alteration in place.
  const level=q.annex?1:q.id/(A.n-1)
  const [chroma,floor,rail]=palette
  const run=p.paintRun||0,dates=ranges[run]
  const at=i=>p.colour*ease((level-dates[i])/(.874-.277*dates[i]))
  const wall=mix(tint(chroma,.816),chroma,run===1?1:.567)
  const light=mix(chroma,paper,q.paris?.512:.368)
  const primer=mix(floor,chroma,.206)
  const wood=mix(rail,chroma,.093)
  const trim=q.paris&&run!==3?light:wood
  const cloth=mix(floor,rail,.293)
  const floorInk=q.floor==='oak'?mix(original.floor,primer,.808):q.floor==='tile'?wall:primer
  const c={
    cloth:mix(original.cloth,cloth,at(0)),
    floor:mix(original.floor,floorInk,at(1)),
    wall:mix(original.wall,wall,at(2)),
    trim:mix(original.trim,trim,at(3)),
    arch:mix(original.arch,trim,at(3)),
    wood:mix(original.wood,wood,.707*at(3)),
    plaster:mix(original.plaster,light,at(4)),
    stock:{level,palette,hue:p.hue,colour:p.colour,original}
  }
  return c
}



const navy=[.029,.073,.164],brass=[.507,.331,.089],umber=[.071,.035,.017]
const chipKeys=['plum','blue','aqua','green','gold','apricot','red']

// A dealer's fan deck. The white band below each sample is unprinted
// stock. The upper leaf has a separate title, the binding a brass rivet.
function sampleCard(o,surface){
  const outline=[[-.014,-.148],[-.012,-.151],[.025,-.151],[.028,-.149],
    [.029,-.146],[.029,.009],[.027,.012],[.024,.013],[-.011,.013],
    [-.014,.011],[-.015,.009],[-.015,-.146]]
  const back=tint(surface,.659)
  const k=o.put([.007,-.072,.00081],[0,0,1],surface,20)
  for(let i=0;i<=outline.length;i++){
    const [x,y]=outline[i%outline.length]
    const b=o.put([x,y,.00081],[0,0,1],surface,20)
    if(i)o.quad(k,k,b-1,b)
  }
  for(let i=0;i<=outline.length;i++){
    const [x,y]=outline[i%outline.length]
    const gx=Math.sign(x-.007),gy=Math.sign(y+.067)
    for(let j=0;j<=1;j++){
      const b=o.put([x,y,j*.00081],[gx*.707,gy*.707,0],back,20)
      if(i&&j)o.quad(b-3,b-2,b-1,b)
    }
  }
}

export function paintFan(api,point,heading,stock,home){
  const [x,y,z]=point
  const rotate=(a,h=0)=>fitting(api,x,y,Math.sin(heading+a),-Math.cos(heading+a),z+h)
  const opening=.41+.163*home.note,phase=.041*(home.pattern-.5)
  const spread=ease((stock.level-.137)/.781)*ease(stock.colour*1.578)
  const chips=chipKeys.map(key=>dyeBook[key][0])
  for(let i=0;i<=chips.length;i++){
    const lid=i===chips.length
    const a=phase+opening*(i/3.5-1)
    const o=rotate(a,i*.00081)
    if(i%2===0)rotate(a).contact(.007,-.069,-.00068,.041,.161,.008,.648)
    sampleCard(o,lid?paper:tint(paper,.963))
    if(lid){
      const red=[.676,.127,.089]
      o.shelf(.007,-.114,.00096,.044,.043,red,20)
      for(const j of [0,1,2,3])
        o.shelf(-.0095+j*.011,-.14,.001,.0107,.009,chips[(5+j)%chips.length],20)
      o.stamp('HARTWELL',.007,-.129,.0011,.005,paper,.04)
      o.stamp('1996',.007,-.107,.0011,.008,paper,.036)
      o.stamp('INTERIOR',.007,-.078,.0011,.005,navy,.037)
      o.shelf(.007,-.019,.00098,.031,.009,stock.palette[0],20)
      o.turn(0,0,.00081,[[.005,0],[.005,.0013],[.004,.002],[0,.0027]],brass,31,9)
      o.shelf(0,0,.0036,.007,.0007,umber,20)
    }else{
      const desired=stock.palette[0]
      const hue=mix(chips[i],desired,i===chips.length-1?1:spread)
      for(let j=0;j<4;j++){
        const color=j<2?mix(hue,paper,.602-.336*j):tint(hue,1-.411*(j-2))
        o.shelf(.007,-.125+j*.031,.00097,.0437,.025,color,20)
      }
    }
  }
}

