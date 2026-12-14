import {cleanFold} from './terry.js'
// Dirty linen wagons and the clean side of the folding room. All lengths in metres.
const steel=[.68,.7,.71],duck=[.62,.527,.388],enamel=[.058,.214,.213],rubber=[.029,.025,.02]
const salt=[.8,.788,.739],up=[0,0,1],sides=[-1,1]
const tint=(c,a)=>c.map(v=>v*a)
const {sin,cos,PI}=Math
function station(api,x,y){
  const pt=([a,b,h])=>[a+x,b+y,h]
  // Keep the circuit weights of each light sample. Objects go dark with the room.
  const light=(q,n,c)=>{
    const l=api.light(...pt(q),n)
    const rgb=c.map((v,k)=>v*(.045+.89*l[k]))
    rgb.banks=l.banks
    return rgb
  }
  const block=(a,b,z,w,d,h,c,m=20,r=0)=>{
    const center=[a,b,z+h/2],half=[w/2,d/2,h/2]
    if(r)api.rounded(center,half,r,pt,n=>n,m,(n,q)=>light(q,n,c))
    else for(let k=0;k<3;k++)for(const s of sides){
      const o=[a-w/2,b-d/2,z],u=[0,0,0],v=[0,0,0],n=[0,0,0]
      const i=(k+1)%3,j=(k+2)%3
      if(s>0)o[k]+=2*half[k]
      n[k]=s;u[i]=2*half[i];v[j]=2*half[j]
      const q=center.slice();q[k]+=s*half[k]
      api.face(pt(o),u,v,n,m,4,light(q,n,c))
    }
  }
  const rod=(a,b,r,c,m=42,N=8)=>api.tube(pt(a),pt(b),r,m,light(a,[0,-.8,.6],c),N)
  const flat=(a,b,z,w,d,c,m=20)=>api.face(pt([a-w/2,b-d/2,z]),[w,0,0],[0,d,0],up,m,4,light([a,b,z],up,c))
  const shadow=(a,b,w,d,z=.003)=>flat(a,b,z,w,d,rubber,15)
  return {pt,light,rod,block,flat,shadow}
}

export function linenBin(api,x,y,full){
  const {pt,light,rod,block,flat,shadow}=station(api,x,y)
  shadow(0,0,1.71,1.181)
  block(0,0,.159,1.214,.81,.053,enamel,42,.014)
  block(0,0,.212,1.14,.74,.018,tint(duck,.39),30)
  flat(0,0,.232,1.11,.703,tint(duck,.34),30)
  for(const s of sides){
    rod([-.602,s*.398,1.011],[.602,s*.398,1.011],.018,enamel)
    rod([s*.602,-.398,1.011],[s*.602,.398,1.011],.018,enamel)
    for(const t of sides){
      const a=s*.518,b=t*.296
      // Swivel fork with inset hub and rubber tread.
      shadow(a,b,.292,.235)
      rod([a-.026,b,.058],[a+.026,b,.058],.058,rubber,20,12)
      for(const k of sides){
        const normal=[k,0,0]
        for(const [r,u,c,m] of [[.058,.026,rubber,20],[.035,.027,steel,43]]){
          const p=[a+k*u,b,.058],l=light(p,normal,c)
          const mid=api.vert(pt(p),normal,m,.5,.5,l)
          for(let j=0;j<=12;j++){
            const angle=j*PI/6
            const id=api.vert(pt([a+k*u,b+cos(angle)*r,.058+sin(angle)*r]),normal,m,0,0,l)
            if(j)api.quad(mid,id-1,mid,id)
          }
        }
        block(a+k*.033,b+.013,.044,.011,.04,.099,steel,43)
      }
      rod([a-.041,b,.058],[a+.041,b,.058],.009,steel,43)
      block(a,b+.013,.143,.1,.078,.016,steel,43)
      rod([s*.602,t*.398,.186],[s*.602,t*.398,1.019],.018,enamel)
      rod([s*.602,t*.398,.189],[s*.602,t*.398,.275],.022,steel,43)
      block(s*.602,t*.398,1.009,.044,.044,.021,rubber)
    }
  }
  // Canvas puckers between the webbing loops, with a bias tape band on the rim.
  const phase=x*.72+y*.45
  for(const end of [0,1])for(const s of sides){
    const span=end?.35:.555,axis=end?.555:.35
    const toSide=(a,b,z)=>end?[s*b,a,z]:[a,s*b,z]
    const N=end?18:30,rows=[0,.07,.29,.45,.65,.82,.92,.935,.957,.97,1]
    for(let j=0;j<rows.length;j++)for(let i=0;i<=N;i++){
      const t=rows[j],u=i/N,crest=sin(u*3*PI)**2
      const wave=sin(47*u+t*4+phase)*.011+.012*cos(u*34-2*t)
      const ripple=sin(u*PI)*sin(t*PI)
      const h=.216+.759*t-.046*crest*t**2
      const r=ripple*(wave+(full?.027:-.016))
      const q=toSide(span*(2*u-1),axis+r,h)
      const stain=Math.exp(-((u-.35)**2+(t-.31)**2)*44)
      const c=j===8||j===7?enamel:[.66,.567-stain*.098,.418-stain*.124]
      const n=toSide(0,1,0),m=tint(c,(.62+.37*t+ripple*4.5*wave)*(j===0?.34:1))
      const id=api.vert(pt(q),n,30,u,t,light(q,n,m))
      if(i&&j)api.quad(id-N-2,id-N-1,id-1,id)
    }
    for(const u of [-.95,-1/3,1/3,.95]){
      const a=span*u,b=axis+.048
      const pose=(r,z,w,h)=>block(...toSide(a,r,z),end?w:.048,end?.048:w,h,duck,30)
      pose(axis,.933,.012,.102);pose(b-.017,1.029,.077,.009)
      pose(b+.02,.982,.01,.056)
    }
  }
  if(!full)return
  // Three lengths gathered over the dark core of the bag. Each
  // presses into the same two troughs as the sheet beside it.
  block(0,0,.231,1.034,.627,.66,tint(salt,.47),30)
  const N=32,M=13
  const fold=(u,v,k)=>{
    const a=phase+1.94*k
    const x=.53*sin((u-.5)*PI)
    const s=.044*cos(7*x+phase)+.014*sin(22*x+phase)
    const cuts=[-.337,-.121+s,.139-.76*s,.337]
    const b=(.5-.5*cos(v*PI))
    const y=cuts[k]+(cuts[k+1]-cuts[k])*b
    const end=Math.pow(Math.max(.0,sin(u*PI)),.55)
    const crest=Math.pow(Math.max(0,sin(v*PI)),.67)
    const flap=.04*sin(9*x+2*v+phase)+.023*cos(24*x+4*v+a)
    const rib=.023*cos(v*14+3*x+.97*sin(x*24+a)+phase)
    const tuck=.025*sin(v*8+x*12+a)
    const z=.859+end*(.078+.037*sin(x*5+.41*a)+crest*(.116+flap+rib+tuck))
    return [x,y,z]
  }
  for(let k=0;k<3;k++){
    const dye=k===1?[.34,.468,.457]:k===2?[.739,.683,.558]:salt
    for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
      const u=i/N,v=j/M,q=fold(u,v,k)
      const lo=fold(Math.max(0,u-.014),v,k),hi=fold(Math.min(1,u+.014),v,k)
      const b=fold(u,Math.max(0,v-.033),k),t=fold(u,Math.min(1,v+.033),k)
      const dy=(t[2]-b[2])/(t[1]-b[1])
      const dx=(hi[2]-lo[2]-dy*(hi[1]-lo[1]))/(hi[0]-lo[0])
      const len=Math.hypot(dx,dy,1),n=[-dx/len,-dy/len,1/len]
      const c=tint(dye,Math.max(.163,Math.min(1,(q[2]-.819)*3.6)))
      const id=api.vert(pt(q),n,866,u,v,light(q,n,c))
      if(i&&j)api.quad(id-N-2,id-N-1,id-1,id)
    }
  }
  // One bath towel is pinched behind the retaining bar. Its sewn
  // selvedge hangs over the ledge, below the near rim of the canvas.
  const roll=[
    [.059,1.121,.91,-.41,.4],[.012,1.146,.52,-.85,.89],[-.046,1.159,.04,-1.,1],
    [-.117,1.15,-.06,-.998,1],[-.201,1.125,-.412,-.912,.94],
    [-.313,1.085,-.462,-.887,.84],[-.388,1.041,-.34,-.94,.91],
    [-.424,1.033,-.44,-.898,.94],[-.442,1.003,-.98,-.199,.94],
    [-.438,.942,-1.,0,.79],[-.423,.782,-1.,0,.69],[-.431,.727,-1.,0,.63],
    [-.432,.717,-.987,.161,.77],[-.43,.711,-.84,.542,.53],[-.414,.712,.06,.998,.39]]
  for(let j=0;j<roll.length;j++)for(let i=0;i<=20;i++){
    const [b,h,f,g,d]=roll[j],v=j/(roll.length-1),u=i/20
    const wave=sin(21*u+phase*.57+2.7*v)+.43*sin(35*u-2.6*v)
    const edge=.026*cos(u*4+phase)
    const q=[-.361+.264*(u-.5)+.013*sin(v*7+phase),
      b+.012*f*wave,h-.016*g*wave+edge*(.5+v)]
    const n=[.202*cos(21*u+phase*.57+2.7*v),f,-g],len=Math.hypot(...n)
    const col=tint(salt,d*(.86+.093*wave))
    const normal=n.map(c=>c/len)
    const id=api.vert(pt(q),normal,866,u,v,light(q,normal,col))
    if(i&&j)api.quad(id-22,id-21,id-1,id)
  }
}

export function foldingTable(api,x,y,p){
  const {block,rod,flat,shadow}=station(api,x,y)
  shadow(0,0,3.15,1.44)
  for(const s of sides){
    for(const t of sides){
      const a=1.069*s,b=.388*t
      shadow(a,b,.236,.227)
      block(a,b,0,.084,.084,.031,rubber)
      block(a,b,.031,.053,.053,.831,steel,43)
      block(a,b,.136,.064,.064,.06,steel,42)
    }
    block(s*1.069,0,.146,.039,.776,.041,steel,43)
    block(0,s*.389,.756,2.1,.04,.077,steel,43)
  }
  block(0,0,.146,2.126,.04,.041,steel,43)
  block(0,0,.824,2.392,.995,.056,steel,43,.012)
  block(0,-.489,.811,2.374,.012,.021,steel,42)
  // Soft rolled edges, slight stacking error, woven double selvage.
  for(const [a,b,base] of [[-.835,-.03,5],[-.227,.095,3],[.788,.013,6]]){
    const stock=((p.seed>>>4)+Math.floor(Math.abs(33*x+71*a)))%5
    const count=Math.max(1,Math.round((base+stock-2)*(.644+.71*p.density)))
    shadow(a,b,.846,.783,.882)
    for(let i=0;i<count;i++){
      const u=a+.021*sin(x+a*8+i*2.7),v=b+.022*cos(y+i*3+a),z=.88+i*.066
      const c=i===1||i===4?[.334,.521,.547]:tint(salt,.85+.135*cos(i*24+a*9))
      const q=9.21*i+u*18+p.seed%319
      cleanFold(api,x+u,y+v,z,.503+.007*cos(q),.42+.009*sin(q),.066,
        (.02+.143*p.disorder)*sin(q*.94),q,c)
    }
  }
  // Brown fibreboard clipboard. The pencil lies across an unfinished tally.
  const paper=[.79,.742,.613],ink=[.083,.116,.189]
  block(.239,-.232,.88,.257,.368,.011,[.27,.117,.037],29)
  block(.239,-.232,.891,.217,.315,.005,paper)
  block(.239,-.076,.896,.116,.037,.009,steel,43)
  flat(.19,-.122,.897,.096,.009,ink)
  for(let j=0;j<10;j++){
    const b=-.147-j*.023
    flat(.238,b,.897,.195,.002,ink)
    if(j<5)flat(.18,b-.009,.898,.048+.02*cos(j),.004,ink)
  }
  for(const a of [.243,.283])flat(a,-.25,.8973,.001,.207,ink)
  rod([.178,-.352,.9],[.312,-.286,.9],.004,[.82,.419,.015],20,6)
  rod([.312,-.286,.9],[.326,-.279,.9],.004,steel,43,6)
  rod([.326,-.279,.9],[.335,-.274,.9],.004,[.62,.23,.213],20,6)
  rod([.178,-.352,.9],[.168,-.357,.9],.0025,ink,20,6)
}
