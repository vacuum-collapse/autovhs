// Temporary fittings for the October 1996 opening hours. These use
// measured clear space after the permanent benches have been located.
// Local Y is the direction into an arm of the star, increasing outwards.
import {fastener} from './queue-machine.js'

const {sin,cos,hypot,sinh,cosh,asinh,round,PI,min,max}=Math
const pair=[-1,1],gilt=[.724,.509,.219]
const iron=[.061,.064,.062],rubber=[.03,.026,.023],black=[.009,.01,.01]
const steel=[.583,.614,.599],old=[.901,.853,.724],linen=[.778,.774,.712]
const teal=[.036,.173,.147],maroon=[.291,.025,.02],red=[.661,.024,.016]
const seam=[.189,.017,.009],wine=[.316,.023,.021],ash=[.419,.406,.362]
const span=(b,y)=>b.inner+(y-b.start)*(b.outer-b.inner)/(b.end-b.start)

export function queueFittings(h,bays,sign,x,y,density,finish,occluders){
  if(density<.19||finish==='yellow')return null
  const b=bays.find(q=>q.main)
  const allow=[.48,.93,.84,.44][h.family]
  const wide=b.inner+b.outer>5.33
  if(b.salt<allow*(.761+.456*density)){
    const near=max(7.34,b.start+.71),far=b.counter-1.26
    const n=min(2,max(1,round((far-near)/1.873)))
    const length=min(far-near,n*1.933)
    const start=far-length
    const w=min(span(b,start),span(b,far))
    const both=density>.62&&wide&&(h.family===1||h.family===2&&h.variant===0)
    if(length>1.174)for(const side of both?[sign,-sign]:[sign]){
      // The visitor leaves the desk along its opposite edge. Keep
      // some extra clearance for this turn and the lens drifting out.
      const outward=side===sign
      const u=outward?1.191+.107*h.complexity:1.734
      const seat=b.seats.find(q=>q.side===side)
      if(u+.56>w||seat&&Math.abs(seat.u)-u<.72)continue
      const kind=h.family===1?(h.variant%2?'rope':'chain'):h.family===2?'belt':h.family===3?'chain':'rope'
      if(!b.queue)b.queue=[]
      b.queue.push({x:side*u,start,far,n,kind})
    }
  }
  // Council payments can be left near the way out. Unlike the public
  // post, the last collection here is at two minutes past four.
  if(!(h.family===1||h.family===2&&h.variant%2||h.family===0&&h.follow))return null
  const p=bays[0],Y=.485*p.start+.515*p.end
  const u=min(1.91,span(p,Y)-.681)
  if(u<1.39)return null
  const pose={x:x+sign*u,y:y+Y,z:1.139,a:sign*.619}
  occluders.push([pose,.492,.492,.015,1.492])
  return pose
}

// A turned surface about the vertical. The first and last points can
// close the ends. Each interval has its own paint and bevel direction.
function turning(g,list,steps=14){
  const ring=[]
  for(let i=0;i<=steps;i++){
    const a=PI*2*i/steps
    ring.push([sin(a),-cos(a)])
  }
  for(let j=1;j<list.length;j++){
    const [r,h]=list[j-1],[R,H,dye,m=881]=list[j]
    const len=hypot(R-r,H-h)
    for(let i=0;i<ring.length;i++){
      const [x,y]=ring[i]
      const norm=[x*(H-h)/len,y*(H-h)/len,(r-R)/len]
      const N=g.d(...norm)
      for(const [w,z] of [[r,h],[R,H]]){
        const p=[w*x,w*y,z]
        const index=g.api.vert(g.p(...p),N,m,i/steps,z,g.lit(p,norm,dye))
        if(i&&z===H&&w===R)g.api.quad(index-3,index-2,index-1,index)
      }
    }
  }
}

function standard(g,kind){
  const a=kind==='chain'?linen:kind==='belt'?iron:gilt
  const m=kind==='rope'?31:881
  g.shadow(0,0,.608,.608)
  turning(g,[
    [.174,.003],[.178,.019,rubber,152],[.173,.029,a,m],[.166,.033,a,m],
    [.075,.052,a,m],[.056,.058,a,m],[.043,.061,a,m],
    [.042,.102,a,m],[.031,.109,a,m],[.029,.835,a,m],
    [.039,.841,a,m],[.041,.862,a,m],[.041,.904,a,m],
    [.038,.912,a,m],[.021,.917,a,m],[0,.917,a,m]
  ])
  if(kind==='belt'){
    turning(g,[
      [.053,.827],[.056,.841,iron,152],[.056,.929,iron,152],
      [.051,.936,teal],[.034,.938,iron],[0,.938,iron]
    ],10)
    for(const s of pair)g.block(0,.054*s,.876,.021,.013,.081,steel,43)
  }else{
    for(const s of pair){
      g.rod([0,.034*s,.884],[0,.061*s,.884],.009,a,m,7)
      g.rod([0,.061*s,.87],[0,.061*s,.901],.005,steel,43,6)
    }
  }
}

// Integrate the hanging curve by distance along the material. The
// height and slope are evaluated at equal lengths, even close to the
// posts. This leaves an approximately constant pitch between links.
function drape(length,fall){
  let lo=.113,hi=14
  for(let i=0;i<18;i++){
    const a=(lo+hi)*.5
    if(a*(cosh(.5*length/a)-1)>fall)lo=a
    else hi=a
  }
  const a=.5*(lo+hi),arc=2*a*sinh(.5*length/a)
  const point=u=>{
    const v=(u-.5)*arc/a
    const h=hypot(1,v)
    return [.5*length+a*asinh(v),.884-fall+a*(h-1),1/h,v/h]
  }
  return {point,arc}
}

function links(g,length){
  const {arc,point}=drape(length,min(.211,length*.147))
  const n=2*round(arc/.077)+1,step=arc/n
  const rings=[]
  // Oval pressed links. The opening in every other link faces out.
  for(let i=0;i<8;i++){
    const a=i*PI/4
    rings.push([step*.632*cos(a),.0118*sin(a),.0118*cos(a),.632*step*sin(a)])
  }
  const skin=linen
  for(let j=0;j<n;j++){
    const [y,z,b,c]=point((j+.5)/n)
    const theta=(j%2+.214)*.5*PI,X=cos(theta),Y=-c*sin(theta),Z=b*sin(theta)
    const cross=[b*Z-c*Y,c*X,-b*X]
    let prev,start
    for(const [u,v,w,t] of rings){
      const U=u*b+v*Y,V=u*c+v*Z
      const p=[v*X,y+U,z+V],r=hypot(w,t)
      const normal=[t*X/r,(w*b+t*Y)/r,(w*c+t*Z)/r]
      const row=[]
      for(let k=0;k<3;k++){
        const angle=PI*2*k/3
        const local=normal.map((a,i)=>a*cos(angle)+cross[i]*sin(angle))
        const P=p.map((a,i)=>a+.00388*local[i])
        row.push(g.api.vert(g.p(...P),g.d(...local),881,k/3,j/n,g.lit(P,local,skin)))
      }
      if(prev)seamRows(g,prev,row)
      else start=row
      prev=row
    }
    seamRows(g,prev,start)
  }
}
function seamRows(g,a,b){
  for(let k=0;k<3;k++){
    const i=(k+1)%3
    g.api.quad(a[k],b[k],a[i],b[i])
  }
}

function fabric(g,length,kind){
  if(kind==='belt'){
    const mid=length*.5
    g.block(0,mid,.879,.006,length,.064,teal,30)
    g.block(0,mid,.907,.007,length,.004,old,30)
    g.block(0,mid,.855,.007,length,.003,old,30)
    return
  }
  const {point}=drape(length,min(.259,length*.182))
  let a=[0,0,.884]
  for(let i=1;i<=21;i++){
    const [y,z]=point(i/21),b=[0,y,z]
    const clasp=i<=2||i>19
    g.rod(a,b,clasp?.021:.016,clasp?gilt:wine,clasp?31:30,8)
    a=b
  }
}

export function queueLane(g,q){
  const length=(q.far-q.start)/q.n
  for(let i=0;i<=q.n;i++){
    const p=g.sub(q.x,q.start+i*length)
    standard(p,q.kind)
    if(i===q.n)break
    const line=p.sub(0,.061)
    if(q.kind==='chain')links(line,length-.122)
    else fabric(line,length-.122,q.kind)
  }
}


// Painted cast iron on a black plinth. The removable collection card
// below the mouth records the time of the inward post. Each character
// of the raised legend has its own tangent to the circular flange.
export function collections(g,c){
  const tone=c.family===2&&c.variant===3?teal:red
  const {rod,block,label,disc}=g
  g.shadow(0,0,.922,.93)
  turning(g,[
    [.266,.004],[.267,.028,black,152],[.27,.039,iron],[.27,.127,iron],
    [.258,.144,iron],[.248,.15,iron],[.248,.168,iron],
    [.241,.177,rubber,152],[.239,.193,tone],[.231,.204,tone],
    [.231,1.187,tone],[.234,1.202,tone],[.237,1.214,seam,152],
    [.251,1.219,tone],[.252,1.237,tone],[.265,1.257,tone],
    [.265,1.269,seam,152],[.262,1.273,tone],[.262,1.36,tone],
    [.273,1.371,tone],[.279,1.39,tone],[.308,1.394,maroon],
    [.311,1.407,tone],[.312,1.433,tone],[.307,1.44,tone],
    [.277,1.455,tone],[.21,1.473,tone],[.079,1.491,tone],[0,1.494,tone]
  ],34)
  const word=c.family===1?'RATES OFFICE':'COUNCIL POST'
  for(let i=0;i<word.length;i++)if(word[i]!==' '){
    const t=(i-.5*(word.length-1))*.158
    const f=g.sub(.264*sin(t),-.264*cos(t),-t)
    f.label(word[i],.0012,0,1.315,.047,maroon,.046,{font:'serif'})
    f.label(word[i],0,-.0015,1.318,.047,old,.046,{font:'serif'})
  }
  for(const s of pair){
    const t=s*1.094,f=g.sub(.262*sin(t),-.262*cos(t),-t)
    f.disc(0,-.001,1.317,.0143,gilt,31,9)
    f.disc(0,-.003,1.317,.0076,seam,881,9)
    const U=s*.711
    const p=g.sub(.231*sin(U),-.231*cos(U),-U)
    p.block(0,.001,.665,.017,.007,.88,rubber,152)
    p.block(.006*s,-.002,.665,.014,.006,.875,tone,881,.0021)
    if(s<0)for(const z of [.348,.986]){
      p.block(.017,-.004,z,.064,.012,.097,seam,881,.004)
      p.rod([0,-.014,z-.062],[0,-.014,z+.062],.017,tone,881,10)
      p.rod([0,-.014,z-.006],[0,-.014,z+.006],.0178,iron,152,10)
    }else{
      p.disc(0,-.016,.581,.031,rubber,152,22)
      p.disc(0,-.0166,.581,.025,gilt,31,18)
      p.card(.001,-.0172,.581,.005,.028,iron)
    }
  }
  // An enamel flap sits below the projecting hood. The return rolls
  // under the opening and meets a reveal in the cylindrical casting.
  block(0,-.197,1.135,.293,.091,.119,tone,881,.016)
  block(0,-.247,1.174,.297,.046,.048,tone,881,.01)
  block(0,-.256,1.181,.277,.034,.027,red,881,.005)
  block(0,-.242,1.129,.25,.015,.05,black,152,.007)
  block(0,-.247,1.105,.271,.027,.014,seam,152,.004)
  block(0,-.256,1.104,.263,.014,.009,tone,881,.003)
  block(0,-.246,1.137,.231,.009,.023,maroon,152)
  label('ENVELOPES',0,-.2736,1.18,.018,old,.177,{tracking:.124})
  for(const s of pair)fastener(g,s*.123,-.2736,1.181,.0031)
  block(0,-.217,.886,.207,.041,.271,tone,881,.009)
  block(0,-.239,.887,.189,.011,.259,iron,152,.007)
  block(0,-.245,.887,.175,.006,.245,old,881,.003)
  for(const s of pair)block(.079*s,-.249,.887,.004,.002,.232,ash,43)
  for(const z of [1.002,.972,.923,.858,.804,.772])g.card(0,-.249,z,.159,.0021,iron)
  label('COLLECTIONS',0,-.2495,.986,.0147,black,.134)
  label('MONDAY',0,-.2495,.956,.0124,black,.129)
  label('TO FRIDAY',0,-.2495,.937,.0121,black,.13)
  label('4.02',-.014,-.2496,.892,.041,maroon,.118,{font:'serif'})
  label('pm',.056,-.2496,.881,.013,maroon,.027)
  label('LAST POST',0,-.2495,.845,.0098,iron,.132,{tracking:.17})
  label('NO CASH',0,-.2496,.825,.016,black,.126)
  label('RIVERDALE',0,-.2497,.789,.0114,iron,.131,{tracking:.121})
  block(0,-.214,.597,.193,.041,.105,tone,881,.006)
  disc(0,-.236,.598,.045,maroon,152,19)
  disc(0,-.237,.598,.041,tone,881,18)
  label('R B C',0,-.238,.599,.024,gilt,.077,{font:'serif'})
  for(const s of pair)fastener(g,s*.08,-.235,.598,.005)
  block(0,-.225,.339,.133,.023,.052,iron,152,.006)
  g.card(0,-.237,.339,.119,.039,old)
  label('P 4 0 2',0,-.2378,.34,.019,iron,.102)
}
