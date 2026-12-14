import {kitchenTube} from './cabinetry.js'

const pi=Math.PI,sin=Math.sin,cos=Math.cos
const tint=(a,k)=>a.map(v=>v*k)
const sub=([x,y,z],[X,Y,Z])=>[x-X,y-Y,z-Z]
const cross=([x,y,z],[X,Y,Z])=>[y*Z-z*Y,z*X-x*Z,x*Y-y*X]
const unit=([x,y,z])=>{const k=Math.hypot(x,y,z)||1;return [x/k,y/k,z/k]}

// One indexed grid for a cut of cloth. Normal derivatives are taken
// after stuffing the cover, including the darts, seam rolls and dents.
// Circumferential pieces carry a repeated last sample to close the cut.
export function clothGrid(o,cols,rows,point,col,material,turn=1,wrapped=false,quad=o.quad,light){
  const pitch=cols+1,values=[]
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++)values.push(point(i,j))
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const k=j*pitch+i,[p,x,y,g=1]=values[k]
    const du=sub(values[k+(i<cols?1:wrapped?1-cols:0)][0],values[k-(i?1:wrapped?1-cols:0)][0])
    const dv=sub(values[k+(j<rows?pitch:0)][0],values[k-(j?pitch:0)][0])
    const dir=unit(turn>0?cross(du,dv):cross(dv,du))
    const key=o.put(p,dir,col,material,x,y,g,light?.(p,dir))
    if(i&&j)quad(key-pitch-1,key-pitch,key-1,key)
  }
}


// The first thirteen stations run from the inside rail, over the crown
// and back down the outside of an arm. They also support the throw.
// The remaining stations close the return and the timber below it.
const profiles={
  scroll:{arm:.214,setback:.064,rise:.063,pleats:true,shape:[
    [.016,.246],[.006,.359],[-.004,.488],[-.007,.566],
    [.001,.614],[.026,.65],[.067,.674],[.111,.681],[.153,.671],
    [.191,.64],[.214,.598],[.215,.562],[.199,.529],[.176,.515],
    [.147,.517],[.127,.534],[.118,.545],[.118,.518],[.126,.463],
    [.143,.347],[.143,.246],[.016,.246]]},
  fan:{arm:.189,setback:.037,rise:.109,pleats:true,shape:[
    [.016,.244],[.013,.366],[-.005,.484],[-.012,.536],[-.004,.592],
    [.013,.63],[.042,.658],[.084,.669],[.131,.661],[.164,.642],
    [.186,.617],[.188,.578],[.181,.548],[.171,.534],[.157,.531],
    [.151,.512],[.143,.461],[.146,.344],[.148,.244],[.016,.244]]},
  band:{arm:.202,setback:.087,rise:.017,pleats:false,shape:[
    [.001,.242],[.002,.316],[-.001,.469],[-.003,.57],[.005,.624],
    [.024,.658],[.059,.679],[.103,.683],[.151,.675],[.181,.65],
    [.2,.615],[.199,.581],[.191,.558],[.17,.541],[.148,.536],
    [.12,.538],[.117,.491],[.117,.387],[.116,.242],[.001,.242]]},
  club:{arm:.221,setback:.032,rise:.187,pleats:false,shape:[
    [.031,.229],[.019,.347],[-.012,.487],[-.021,.563],[-.015,.622],
    [.015,.664],[.059,.685],[.117,.691],[.168,.68],[.207,.653],
    [.221,.617],[.218,.582],[.196,.543],[.17,.537],[.147,.545],
    [.143,.513],[.169,.467],[.181,.362],[.187,.229],[.031,.229]]},
  track:{arm:.139,setback:.008,rise:.029,pleats:false,shape:[
    [.009,.237],[.004,.334],[-.002,.476],[-.003,.603],[.001,.626],
    [.009,.642],[.018,.648],[.068,.651],[.121,.648],[.133,.642],
    [.138,.631],[.14,.598],[.141,.544],[.141,.463],[.137,.342],
    [.128,.237],[.009,.237]]}
}
export function frameCut(style,home){
  const key=style===0?home.note<.283?'fan':'scroll':
    style===1?home.pattern>.61?'scroll':'fan':
    style===2?home.glass>.59?'track':'band':
    style===3||home.sill<.33?'club':'track'
  const {arm,setback,pleats}=profiles[key]
  return {frame:key,arm,setback,pleats}
}
const rings=[[-.417,.761,.53],[-.389,.934,.77],[-.283,1,1],[-.002,1.028,1],
  [.184,1,1],[.321,1.019,.972],[.369,.994,.88],[.396,.941,.847],[.405,.929,.67]]
const layers=[[.405,.929,.952],[.414,.922,1.216],[.419,.888,.582],[.43,.852,.91],
  [.442,.682,1.017],[.449,.191,1.04],[.449,.001,1.04]]

// A padded roll has a turned-under outside edge. Gather excess material
// round the end cap and pull the sewn piping into its own shallow groove.
export function coverArm(o,s,width,col,design,shift,throwOver,profile,home){
  const {material:m,frame}=design
  const {arm,shape,rise}=profiles[frame],inner=width*.5-arm
  const track=frame==='track',club=frame==='club'
  const arc=[0],centre=arm*.39
  for(let i=1;i<shape.length;i++){
    const [x,z]=shape[i],[x0,z0]=shape[i-1]
    arc.push(arc[i-1]+Math.hypot(x-x0,z-z0))
  }
  function at(i,d,k){
    const [x,z]=shape[i]
    const crown=Math.max(0,Math.min(1,(z-.432)*6))
    const h=.422-d
    const g=cos(shift+i*2.761+3.217*d)
    const u=inner+centre+(x-centre)*k+.0021*g*crown
    const lift=rise*h*h*crown+.0039*g*crown
    return [s*u,d,.479+(z-.479)*k+lift]
  }
  const pad=track?.37:1
  const ring=(i,j)=>{
    const [d,k]=rings[j]
    const gather=(j>=6?.006:0)*pad*sin(4.642*i+shift)
    return at(i,d+gather,k+gather*3.)
  }
  const fall=(i,j)=>{
    const [d,k]=layers[j]
    if(!j)return ring(i,rings.length-1)
    if(j===layers.length-1)return [s*(inner+centre),d+.001,.479]
    return at(i,track?.404+(d-.404)*.494:d,k)
  }
  clothGrid(o,shape.length-1,rings.length-1,(i,j)=>{
    const [d,,g]=rings[j],p=ring(i,j)
    const shade=(i<3?.619:i>=13&&i<=16&&!track?.542:1.)
    const shadow=throwOver&&d>=-.002&&d<.369&&i<14?.527:1
    return [p,arc[i],d,g*shade*shadow]
  },col,m,s,true)
  clothGrid(o,shape.length-1,layers.length-1,(i,j)=>{
    const g=layers[j][2],p=fall(i,j)
    return [p,p[0],p[2],g]
  },col,m,s,true)
  if(track||club||frame==='band'){
    const cord=shape.map((_,i)=>fall(i,2))
    kitchenTube(o,cord,club?.0028:.0034,tint(col,club?.692:.823),m===447?447:448,5)
  }
  if(throwOver)throwBlanket(o,s,inner,ring,profile,home,shift)
}

export const coverShader=`
  }
  if(kind==573){
    // Woven geometric throw. The coarse diamond is woven in the warp
    // direction, and a short plain band is turned under before the fringe.
    vec2 p=uv;
    float wool=step(1.,p.x);
    p.x-=2.*wool;
    vec3 thread=tex(carpet,p*4.82);
    vec3 yarn=tex(patina,p*vec2(2.891,5.712));
    vec2 r=p+.0021*(yarn.rb-.5)+.00127*(thread.gb-.5);
    float side=min(p.x,.429-p.x);
    float finishBand=line(side-.018,.004)+line(side-.027,.002);
    vec2 field=r/vec2(.208,.203);
    vec2 cell=abs(fract(field)-.5);
    vec2 loom=floor(cell*19.+.5)/19.;
    float kite=loom.x+loom.y;
    float pattern=step(.207,kite)*(1.-step(.358,kite))+.817*step(.642,kite);
    float pick=step(.346,abs(fract(r.y*157.)-.49))*(1.-smoothstep(.007,.037,fwidth(r.y)));
    float bars=line(abs(fract(field.y)-.5)-.428,.015);
    float braid=abs(fract((r.x+abs(fract(r.y*14.19)-.5)*.021)*81.)-.5);
    braid=(1.-smoothstep(.121,.327,braid))*(1.-smoothstep(.002,.021,fwidth(r.x)));
    float fine=1.-smoothstep(.011,.047,length(fwidth(r)));
    vec3 flax=vec3(.768,.627,.452);
    vec3 blue=vec3(.062,.117,.146);
    vec3 core=mix(vec3(.344,.067,.041),blue,wool);
    vec3 colour=mix(core,flax,(.271+.617*pattern)*mix(.792,1.,fine));
    colour=mix(colour,flax,.569*max(finishBand,bars));
    float border=1.-smoothstep(.027,.047,r.y);
    colour=mix(colour,core*.83+flax*.331,max(border,wool*.849));
    colour=mix(colour,flax,.714*(line(r.y-.036,.003)+line(r.y-.053,.0016)));
    c=colour*(.629+.331*thread.b+.161*yarn.g+.143*braid+.047*pick-.228*muck);
    c+=vec3(.041,.032,.021)*pow(1.-facing,2.);
`


// A folded 1300 mm throw occupies 429 mm of the arm. For any width,
// follow the same section that formed the upholstery, including the
// small rise toward the back and the tighter pull at the leading edge.
// At the lip the last length hangs by gravity, retaining fewer wrinkles.
function throwBlanket(o,s,inner,ring,profile,home,phase){
  const wool=home.china>.471
  const crease=.487+.513*profile.disorder
  const base=[.987,1.016,1.039],fringe=[.619,.509,.342]
  const n=28,cols=[],start=6,end=start+10
  // Width sections are narrow at each doubled-over selvage.
  const X=[0,.006,.013,...Array.from({length:n-5},(_,i)=>(i+1)/(n-4)*.367+.026),.414,.423,.429]
  function support(i,d){
    let j=0
    while(j<rings.length-2&&d>rings[j+1][0])j++
    const a=ring(i,j),b=ring(i,j+1)
    const t=Math.max(0,Math.min(1,(d-a[1])/(b[1]-a[1])))
    return [s*(a[0]+t*(b[0]-a[0])),a[2]+t*(b[2]-a[2])]
  }
  for(const [i,t] of X.entries()){
    const x=t/.429-.5
    const turn=i===0||i===n
    const edge=i<2||i>n-2
    const d=.154+x*.403+.022*crease*sin(4.291*x+phase)
    const points=[]
    // Each column keeps its own arclength. The selvage and ties can
    // hang lower independently of the adjacent bunched material.
    const add=(u,y,h,g=1)=>points.push([[s*u,y,h],t+(wool?2:0),0,g])
    function ripple(j){
      const theta=x*22.114+phase+.141*j
      const kink=cos(theta)*.67+cos(1.957*theta+1.23)*.344
      const width=edge?.317:.937
      return (kink+.969)*width*crease
    }
    const tuck=turn?-.0065:i===1||i===n-1?.004:.0
    for(let j=0;j<start;j++){
      const v=j/(start-1),k=ripple(j)
      const u=inner-.183+.149*v+.032*x-.06*x*x
      const z=.466+.003*cos(21*x+phase)+.013*k+.007*(1.-v)+.007*v*v
      const gather=(j===0?.002:j===1?.021:.008)*crease
      add(u,d+.026*cos(.38*j+phase),z+tuck+gather,j===0?.749:1)
    }
    for(let j=start;j<=end;j++){
      const index=j-start+2
      const y=d+.009*cos(.38*j+phase)
      const [u,h]=support(index,y)
      const a=support(index-1,y),b=support(index+1,y)
      const A=b[0]-a[0],B=b[1]-a[1],r=Math.hypot(A,B)||1
      const k=ripple(j),lift=.0097+.0146*k+tuck
      add(u-B*lift/r,y,Math.max(.473,h+A*lift/r),.891+.128*k)
    }
    const [U,D,H]=points.at(-1)[0]
    const extra=.044*crease*sin(5.623*x+phase)
    const drop=.283+extra+.038*x-.007*cos(24.34*x)
    for(const f of [.104,.218,.36,.546,.773,.918,.964,.983,1]){
      const k=ripple(end+f*5.386)
      const fall=.012*sin(4*x+phase)+.016*f+.004*sin(11*f)
      const soften=f<.36?f/.36:1
      const u=U*s+(fall+tuck+.018*k)*soften
      const y=D+f*(.029*cos(phase)+.026*x)
      add(u,y,H-drop*f,(.894+.091*k)*(f>.97?.812:1))
    }
    let arc=0
    for(let j=points.length-2;j>=0;j--){
      arc+=Math.hypot(...sub(points[j][0],points[j+1][0]))
      points[j][2]=arc
    }
    cols.push(points)
  }
  const last=cols[0].length-1
  clothGrid(o,n,last,(i,j)=>cols[i][j],base,573,-s)
  const colour=wool?[.149,.243,.247]:fringe
  for(const i of [0,n]){
    const path=cols[i].map(([p])=>p)
    kitchenTube(o,path,.0031,tint(colour,.829),448,4)
  }
  kitchenTube(o,cols.map(column=>column[last][0]),.0047,colour,448,5)
  for(let i=1;i<n;i++){
    const [u,d,z]=cols[i][last][0]
    const l=.037+.012*cos(5.23*i+phase)
    const x=s*(.008*sin(3.77*i)+.004*crease)
    const y=.009*cos(4.779*i)
    const hue=tint(colour,.916+.193*cos(i*4.29))
    kitchenTube(o,[[u,d,z],[u+.41*x,d+.327*y,z-.011],[u+x,d+y,z-l]],.00293,hue,448,4)
    if(i>2&&i<n-2)kitchenTube(o,[
      [u+.002*s,d,z-.003],[u+.617*x,d-.006,z-.013],[u+.72*x,d+y-.006,z-l-.006]
    ],.00162,colour,448,3)
  }
}

