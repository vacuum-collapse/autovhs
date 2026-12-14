// Shapes from the 1995 Argos schools and stationery page. Dimensions
// are in metres. The three exercise books share the same stitched quire.
const {sin,cos,abs,sign,PI}=Math
const dyes=['#28406e','#1c545c','#4f374c','#484393','#8d5050']
function supply(id,kind,size,mass,colors,draw,limit,cells){
  const [w,d,h]=size
  return {id,kind,size,mass,capacity:limit,colors,com:[0,0,h*.45],cells:cells||[[0,0,h*.5,w,d,h]],
    focus:3.26,middle:7.95,far:16,draw}
}
function lid(g,name,x,y,z,w,d){
  g.print(name,[[x-w,y+d,z],[x+w,y+d,z],[x+w,y-d,z],[x-w,y-d,z]])
}
function exercise(i){
  const open=i===3,w=open?.332:.166,d=.216,h=open?.004:.007
  const shade=['#85b9ac','#994130','#d4b853','#a1b6ab'][i]
  return supply('exercise-'+i,'exercise',[w,d,h],.112,[shade],(g,lod)=>{
    const cover=g.paint(shade,'paper'),pages=g.paint('#d6d3be','paper')
    const binding=g.paint('#d7bb8d','paper',.83,.612)
    g.box([0,0,h*.5],[w,d,h],cover)
    if(lod===2)return
    g.box([open?0:.00091,0,h*.5],[open?w+.0002:w-.0014,d+.00045,h*.71],pages)
    if(!open){
      lid(g,['exMaths','exScience','exEnglish'][i],.001,0,h+.00027,w*.5-.0013,d*.5-.0003)
      g.box([.004-w*.5,0,h],[.0014,d,.00072],binding)
    }else{
      const paper=g.paint('#eee9d9','paper')
      for(const s of [-1,1]){
        g.box([s*.083,0,h],[.1654,.215,.00041],paper)
        if(s<0)lid(g,'exOpen',s*.083,0,h+.00046,.082,.107)
        else if(!lod){
          const line=g.paint('#9eb2ca','paper')
          for(let j=0;j<24;j++)g.box([.083,.084-j*.008,h+.00036],[.164,.00035,.00027],line)
          g.box([.027,0,h+.00054],[.00061,.214,.00021],g.paint('#cf9988','paper'))
        }
      }
      g.box([0,0,h],[.00091,d,.00072],binding)
    }
    if(!lod)for(const y of [-.066,.066])g.box([open?0:-w*.5+.002,y,h+.00039],
      [.0015,.011,.00072],g.paint('#765d4a','steel'))
  },3.9)
}

function chalk(i){
  const w=[.073,.043,.027][i],r=.00492
  return supply('chalk-'+i,'chalk',[w,r*2,r*2],w*.069,
    ['#eee9df','#fffde8','#f4f3d9','#c9dece','#f4b599'],(g,lod)=>{
      const chalk=g.paint('#f9f9e7','plaster',1),pale=g.paint('#f9efe0','plaster',.42)
      if(lod===2)g.box([0,0,r],[w,.009,.009],chalk)
      else{
        const x=w*.5
        g.rod([-x,0,r],[x-.003,0,r],r,chalk,lod?6:11)
        g.rod([x-.003,0,r],[x,0,r],r*.891,pale,lod?6:11)
      }
    },.083)
}
const eraser=supply('board-rubber','rubber',[.152,.061,.041],.132,['#8d643d','#986640','#c2a277'],(g,lod)=>{
  const handle=g.paint('#ffffff','wood',1),dark=g.paint('#343538','cloth'),felt=g.paint('#7b8072','cloth')
  g.box([0,0,.0335],[.152,.061,.015],handle,lod?0:.0037)
  if(lod)g.box([0,0,.013],[.145,.056,.026],dark)
  else{
    for(let i=0;i<8;i++){
      const y=(i-3.5)*.0071
      g.box([0,y,.013],[.145,.0069,.026],i%3===0?felt:dark,.0014)
    }
    const brass=g.paint('#907347','steel')
    for(const x of [-.064,.064])g.rod([x,0,.041],[x,0,.04145],.0029,brass)
    for(const s of [-1,1])g.box([0,s*.0306,.034],[.126,.0004,.0025],dark)
    g.box([0,0,.041],[.051,.017,.00039],g.paint('#e3d1a7','paper'))
    for(let j=0;j<3;j++)g.box([0,(j-1)*.003,.04134],[j===0?.025:.039,.001,.00034],dark)
  }
},1.42)
const rule=supply('rule','rule',[.309,.031,.004],.021,['#c3a366','#ba8a53','#ccac7e'],(g,lod)=>{
  const box=g.paint('#ffffff','wood',1),ink=g.paint('#483325','paper')
  g.box([0,0,.002],[.309,.031,.004],box,lod?0:.00064)
  if(!lod){
    for(let i=0;i<=60;i++){
      const l=i%20===0?.013:i%2===0?.008:.0045
      g.box([(i-30)*.005,.0146-l*.5,.00414],[.0006,l,.00027],ink)
    }
    g.box([0,-.013,.00413],[.304,.001,.00026],g.paint('#98733f','steel'))
    g.rod([-.144,-.006,.00409],[-.144,-.006,.00423],.0032,ink)
  }
},.47)
const setSquare=supply('square','square',[.144,.184,.0025],.017,['#f2d89e','#c3c4b8','#a6c1be'],(g,lod)=>{
  const mould=g.paint('#fcfcdc','plastic',1),edge=g.paint('#99978c','glass',.69)
  const outer=[[-.072,-.092],[.072,-.092],[-.072,.092]]
  const inner=[[-.048,-.068],[.023,-.068],[-.048,.023]]
  const p=(a,z)=>[...a,z],h=.0025
  for(let i=0;i<3;i++){
    const j=(i+1)%3,a=outer[i],b=outer[j],c=inner[j],d=inner[i]
    g.quad(p(a,h),p(b,h),p(c,h),p(d,h),mould)
    g.quad(p(a,0),p(d,0),p(c,0),p(b,0),mould)
    if(lod===2)continue
    for(const [x,y] of [[a,b],[c,d]])g.quad(p(x,0),p(y,0),p(y,h),p(x,h),edge)
  }
  if(!lod)for(let i=0;i<=32;i++)g.box([-.069,i*.005-.082,h+.00011],[i%2?.003:.006,.00056,.00019],edge)
},.242)
// A zipped case with a picture insert, binding, teeth and a flat pull.
const caseSet=supply('pencil-case','pencil',[.226,.115,.035],.242,dyes,(g,lod)=>{
  const shell=g.paint('#ffffff','fabric',1),welt=g.paint('#241e29','rubber')
  for(const z of [.00875,.02625])g.box([0,0,z],[.225,.115,.0175],shell,lod===2?0:.0078)
  if(lod===2)return
  g.box([0,0,.0175],[.222,.114,.006],welt,.0025)
  g.print('exCycle',[[.096,.045,.0354],[.096,-.045,.0354],[-.096,-.045,.0354],[-.096,.045,.0354]])
  if(!lod){
    const metal=g.paint('#c7bc99','chrome')
    g.box([-.075,-.056,.0175],[.013,.0041,.0076],metal,.0016)
    g.rod([-.075,-.058,.0175],[-.061,-.058,.009],.00135,metal)
    for(let i=0;i<15;i++)g.box([-.098+i*.014,-.057,.0175],[.004,.00082,.0023],shell)
  }
},1.34)

// Runs of parallel profile rings form the sag of a nylon day pack.
// Hard piping follows the same seams as the shell. The zip pocket and
// straps are separate pieces with independent thickness.
const pack=supply('day-pack','satchel',[.308,.406,.147],.986,dyes,(g,lod)=>{
  const nylon=g.paint('#ffffff','cloth',1)
  const seam=g.paint('#22243c','cloth',.23,.816),tape=g.paint('#e59942','fabric')
  const binding=g.paint('#132633','fabric',.61),pull=g.paint('#bab7aa','steel')
  const accent=g.paint('#307872','cloth'),badge=g.paint('#cc5342','fabric')
  const n=lod===0?32:lod===1?17:10
  function loop(y,w,d,z,rise,stock,base,centre,edge){
    const rings=[]
    for(const [f,h] of base){
      const ring=[]
      for(let i=0;i<n;i++){
        const a=i*PI*2/n
        const superquad=t=>sign(t)*abs(t)**.646
        const X=superquad(cos(a)),Y=superquad(sin(a))
        const x=w*X*(1-.058*Y-.069*Math.max(0,Y)**2)
        const warp=1+.031*sin(11*a+.2*h)+.019*sin(6*a+.94*h)
        ring.push([x*f*warp,y+d*Y*f,z+rise*h+.003*sin(5*a+.233*h)*Math.min(1,f*3)])
      }
      rings.push(ring)
    }
    for(let j=1;j<rings.length;j++){
      const A=rings[j-1],B=rings[j]
      for(let i=0;i<n;i++){
        const k=(i+1)%n
        const p=Array.isArray(stock[0])?stock[j-1]:stock
        g.quad(A[i],A[k],B[k],B[i],p)
        if(!lod&&j===edge)g.rod(B[i],B[k],.00171,tape,5,false)
      }
    }
    const A=rings[0],B=rings[rings.length-1]
    for(let i=0;i<n;i++){
      const k=(i+1)%n
      g.tri([0,y,z],A[k],A[i],binding)
      g.tri([0,y,z+rise],B[i],B[k],centre)
    }
  }
  loop(-.012,.141,.174,.011,.104,[binding,nylon,seam,nylon,nylon],
    [[.847,0],[.994,.21],[1,.497],[1,.556],[.943,.882],[.777,1]],nylon,3)
  if(lod===2)return
  loop(-.090,.112,.069,.096,.047,[accent,seam,accent],
    [[.822,0],[1,.556],[.984,.661],[.819,1]],accent,2)
  lid(g,'exOrbit',-.012,.067,.1187,.031,.043)
  for(const s of [-1,1]){
    g.box([s*.075,-.011,.006],[.046,.317,.012],binding,.00572,[0,0,-s*.116])
    g.box([s*.031,.166,.043],[.022,.066,.007],binding,.003,[.153,0,0])
  }
  g.box([0,.192,.047],[.069,.021,.011],seam,.00523)
  if(lod)return
  g.box([.017,-.091,.1442],[.065,.024,.0021],badge,.0009)
  for(let i=0;i<3;i++)g.box([.027-i*.006,-.092,.1459],[.0035,.016,.00067],tape,.0002,[0,0,-.33])
  g.box([-.028,-.091,.1442],[.018,.024,.0021],tape)
  const stitch=g.paint('#95817a','fabric')
  for(const s of [-1,1]){
    for(let i=0;i<12;i++)
      g.box([-.012+s*.031,.028+i*.007,.119],[.0008,.0038,.00086],stitch)
    for(let i=0;i<14;i++){
      const x=-.072+i*.011
      g.box([x,-.090+s*.039,.1436+.0011*sin(9*x)],[.005,.00091,.0006],stitch)
    }
  }
  for(const [x,y,z,s] of [[.102,-.043,.125,-1],[-.057,.140,.069,1],[.02,.16,.069,-1]]){
    g.box([x,y,z],[.011,.008,.006],pull,.001)
    g.rod([x,y,z],[x+s*.021,y-.006,z-.009],.002,pull)
  }
  for(const s of [-1,1]){
    g.box([s*.121,-.016,.031],[.043,.027,.014],seam,.005)
    for(const y of [-.129,.105])g.box([s*.074,y,.004],[.052,.027,.008],seam,.0027)
  }
},6.6,[[0,-.01,.058,.276,.355,.116],[0,-.091,.129,.21,.128,.03],[0,.177,.045,.081,.05,.01]])

export const schoolBag=[...Array.from({length:4},(_,i)=>exercise(i)),...[0,1,2].map(chalk),
  eraser,rule,setSquare,caseSet,pack]
