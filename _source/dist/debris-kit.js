// Fragments have physical thickness even at a doorway. The full
// footprint is kept as a conservative solid, with a chipped silhouette
// and an uneven skin meeting it at the corners.
import {random} from './plan.js'
import {schoolBag} from './school-bag.js'
import {potSherds} from './pot-sherds.js'
const chalk=['#e3d8ba','#dedbd3','#c1b399','#cbbfa4','#ebdfce']
const stains=['#633926','#734629','#885b35','#90592f','#714638']
const frost=['#95ada5','#afc6c1','#a3b2a1','#b2b5ae']
const glaze=['#c5c7bd','#4e7778','#ddd4c6','#bcc5bc','#869a92']
const towel=['#274f59','#8e553b','#817761','#4a4250','#a4a19a']
function section(id,kind,size,mass,colors,draw,limit=.12){
  const [w,d,h]=size
  return {id,kind,size,mass,capacity:limit,colors,com:[0,0,h*.45],cells:[[0,0,h*.5,w,d,h]],
    focus:3.6,middle:8,far:23,draw}
}

function flake(i,kind,size){
  const [w,d,h]=size
  const glass=kind==='glass',tile=kind==='tile'
  const colors=glass?frost:tile?glaze:chalk
  const r=random(378231+2431*i+2731*kind.length)
  const n=glass?4+i%2:6+i%4
  const ring=Array.from({length:n},(_,j)=>{
    const theta=(j+r()*.277)*2*Math.PI/n,t=.682+.318*r()
    return [t*w*.5*Math.cos(theta),t*d*.5*Math.sin(theta)]
  })
  return section(kind+'-'+i,kind,size,w*d*h*(glass?2020:tile?1730:982),colors,(g,lod)=>{
    const face=g.paint('#ffffff',glass?'glass':tile?'ceramic':'plaster',1)
    const edge=g.paint(glass?'#3e665e':tile?'#ab8669':'#c6ad83',glass?'glass':'plaster',.19,.778)
    const white=g.paint(glass?'#e1f4ec':'#ede7d6',glass?'glass':'plaster',.07)
    const p=(j,z,t=1)=>[ring[j][0]*t,ring[j][1]*t,z]
    for(let j=0;j<n;j++){
      const k=(j+1)%n
      g.tri([0,0,h],p(j,h,.945),p(k,h,.945),face)
      if(lod===2)continue
      const rise=lod===0?.81:1
      g.quad(p(j,0),p(k,0),p(k,h*rise,.945),p(j,h*rise,.945),edge)
      if(!lod)g.quad(p(j,h*rise,.945),p(k,h*rise,.945),p(k,h,.945),p(j,h,.945),white)
      g.tri([0,0,0],p(k,0),p(j,0),edge)
    }
  })
}

function batten(i,size){
  const [w,d,h]=size
  return section('lath-'+i,'wood',size,w*d*h*576,stains,(g,lod)=>{
    const old=g.paint('#ffffff','wood',1)
    const fresh=g.paint('#c49c64','wood',.136),coat=g.paint('#ddd4be','plaster')
    if(lod===2){g.box([0,0,h*.5],size,old);return}
    const end=w*.5,cut=end-Math.min(w*.32,.043)
    g.box([-.5*(end-cut),0,h*.5],[end+cut,d,h],old,lod?0:Math.min(.0011,h*.14))
    for(let j=0;j<4;j++){
      const a=d*(j*.25-.5),b=a+d*.25
      const x=cut+(end-cut)*[1,.12,.622,.29][(j+i)%4]
      const tip=[x,(a+b)*.5,h*.471]
      g.tri([cut,a,h],[cut,b,h],tip,fresh)
      g.tri([cut,a,0],tip,[cut,b,0],fresh)
      if(!lod)for(const y of [a,b])g.tri([cut,y,0],[cut,y,h],tip,fresh)
    }
    if(i%2===1&&h>.01){
      g.box([-.116*w,-d*.122,h-.0009],[.739*w,.74*d,.002],coat)
      if(!lod)g.box([-.122*w,.277*d,h-.002],[.693*w,.089*d,.004],old)
    }
  },1.24)
}

function fabric(i){
  const w=[.421,.288,.354][i],d=[.246,.173,.314][i],h=[.092,.044,.058][i]
  return section('towelling-'+i,'cloth',[w,d,h],.238,towel,(g,lod)=>{
    const fabric=g.paint('#ffffff','cloth',1)
    const contrast=g.paint('#e6dcb1','cloth',.16)
    const dark=g.paint('#bebab2','cloth',1,.76)
    if(lod===2){g.box([0,0,h*.5],[w,d,h],fabric);return}
    const cols=lod?4:9,rows=lod?4:8
    function point(a,b){
      const s=a/cols,t=b/rows
      const p=1-.14*Math.cos(21.3*t-7.12*s+i)
      const z=h*(.341+.203*Math.cos(12.38*s+3.99*t)+.21*Math.sin(10.47*t-.96*s)+.224*Math.sin(12.1*t-24*s+i))
      const f=.5-.031*Math.cos(7.23*t+5*s)
      return [(s-.5)*w*2*f*.928,(t-.5)*d*(.74+.11*p),Math.max(.009,z)]
    }
    for(let j=0;j<rows;j++)for(let a=0;a<cols;a++){
      const A=point(a,j),B=point(a+1,j),C=point(a+1,j+1),D=point(a,j+1)
      g.quad(A,B,C,D,!lod&&i!==1&&a===1?contrast:fabric)
      function turn(U,V){g.quad(V,U,[U[0]*.91,U[1]*.92,0],[V[0]*.91,V[1]*.92,0],dark)}
      if(!a)turn(D,A)
      if(a===cols-1)turn(B,C)
      if(!j)turn(A,B)
      if(j===rows-1)turn(C,D)
    }
  },.234)
}

// Each stock is deliberately small. A single event chooses the colour
// of all its glass or laths so the damage has one plausible source.
export const debrisLots=[
  ...[[.044,.034,.013],[.122,.096,.018],[.194,.127,.016],[.028,.017,.007],
      [.077,.031,.011],[.301,.178,.017]].map((a,i)=>flake(i,'plaster',a)),
  ...[[.088,.059,.004],[.046,.043,.005],[.138,.061,.004]].map((a,i)=>flake(i,'glass',a)),
  ...[[.132,.112,.009],[.117,.067,.009],[.073,.043,.008]].map((a,i)=>flake(i,'tile',a)),
  ...[[.211,.045,.009],[.476,.043,.021],[.277,.026,.008],[.736,.066,.015],
      [.142,.016,.009]].map((a,i)=>batten(i,a)),
  ...[0,1,2].map(fabric),...schoolBag,...potSherds
]
