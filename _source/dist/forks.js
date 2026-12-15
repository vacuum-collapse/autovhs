import {passages} from './passages.js'
import {buildPassages} from './passage-fit.js'

// A row of directories can be reached from either side. Each gallery joins
// two cross halls. Every way through is built, including the ones we pass.
const themes={
  office:  [0,1,'RECORDS','PAYROLL','TYPING','ACCOUNTS'],
  school:  [94,78,'SCIENCE','SPORTS','MUSIC','ART'],
  hotel:   [25,95,'ROOMS','ICE','DESK','LOUNGE'],
  house:   [25,1,'KITCHEN','BEDROOM','BATH','STUDY'],
  dispatch:[82,83,'INWARD','LETTERS','SORT','BULK'],
  service: [77,78,'PLANT','LINEN','FREIGHT','STORES']
}
const tones=[[.142,.337,.35],[.595,.208,.078],[.52,.371,.126],[.19,.247,.403],[.359,.098,.104]]
const pick=(arr,r)=>arr[Math.floor(arr.length*r())]
const up=[0,0,1],down=[0,0,-1],front=[0,-1,0]
export function planForks(context){
  const {entry,depth,W,H,wall,node,props,r,ri,profile={}}=context
  if(context.part?.seam||!profile.original&&profile.seed%9!==0)
    return passages(context,themes,tones)
  const {density=.5,consistency=.53,weirdness=.5,mixedness=.3,decoherence=0,family=0}=profile
  const theme=themes[profile.theme]?profile.theme:'office',base=themes[theme]
  const parts=[],lights=[],practicals=[],panes=[],banks=[],stops=[],benches=[]
  const cut=(x,y,X,Y,z=0,Z=H,m=base[0])=>{
    wall(x,y,X,Y,z,Z)
    parts.push([x,y,X,Y,z,Z,m])
  }
  const lamp=(x,y,e)=>lights.push([x,y,e,e?'light':r()<.72?'dead':'vent'])
  const exit=(r()-.5)*8.8
  function end(y,x){
    cut(-W,y,x-1.21,y+.19);cut(x+1.21,y,W,y+.19)
    cut(x-1.21,y,x+1.21,y+.19,2.25)
  }
  end(0,entry);end(depth-.19,exit)
  cut(-W,.19,-W+.22,depth-.19)
  cut(W-.22,.19,W,depth-.19)
  const levels=depth>=64&&r()<.56?3:2
  const gap=7.8+.91*r(),head=8.4+r(),tail=6.9+r()
  const run=(depth-head-tail-gap*(levels-1))/levels
  const ident=family%tones.length,way=ri(10,84)
  let x=entry
  const move=(u,v,R=1.16)=>node(u,v,R)
  function hall(a,b,endX){
    const y=a+(b-a)*.52
    for(let i=0;i<8;i++){
      const tx=(i-3.5)*3.76
      for(const row of [-1,1])lamp(tx,y+row*1.67,r()<.14?0:.62+.5*r())
    }
    // Benches on the end walls of the passage. Even a route that
    // doubles back through the widest pair of openings misses the seats.
    for(const dir of [-1,1])if(r()<density+.21){
      benches.push({x:dir*(W-.59),y,dir,n:ri(4,8),color:(ident+ri(0,2))%tones.length})
    }
    if(endX!=null){
      move(x,y);if(Math.abs(endX-x)>.06)move(endX,y)
    }
  }
  for(let k=0;k<levels;k++){
    const a=head+k*(gap+run),b=a+run
    hall(k?a-gap:0,a)
    const n=r()<.27+.65*density?3:2
    const width=2*(W-.22)/n,choice=ri(0,n-1)
    const alternate=choice===0?1:choice===n-1?n-2:r()<.5?0:2
    const same=r()<.43*weirdness+.46*decoherence
    const lanes=[]
    const bank={a,b,choice,alternate,lanes,same}
    banks.push(bank)
    const edge=i=>.22-W+i*width
    // Short bays with uncovered sightlines through wired glass. The
    // lower panels give each aisle a real supporting partition.
    for(let i=1;i<n;i++){
      const u=edge(i)
      const count=Math.floor(run/4.2),pitch=run/count
      for(let j=0;j<count;j++){
        const Y=a+j*pitch
        if(r()>.12+.64*density){cut(u-.12,Y,u+.12,Y+pitch);continue}
        cut(u-.12,Y,u+.12,Y+.59)
        cut(u-.12,Y+.59,u+.12,Y+pitch-.59,0,.91)
        cut(u-.12,Y+.59,u+.12,Y+pitch-.59,2.22)
        cut(u-.12,Y+pitch-.59,u+.12,Y+pitch)
        panes.push([u,Y+.59,Y+pitch-.59])
      }
    }
    for(let i=0;i<n;i++){
      const left=edge(i)+(i?.12:0),right=edge(i+1)-(i<n-1?.12:0)
      const center=(left+right)*.5
      const mouth=center+(r()-.5)*(width*.28)
      const port=1.12+.91*r(),style=ri(0,2)
      const stripe=(ident+i+k)%tones.length
      const other=r()<mixedness*.62?pick(Object.values(themes),r):base
      const m=other[0]
      const word=other[2+((family+i+k)%4)]+' '+(way+i+k*n)
      const lane={mouth,left,right,style,port,word,stripe,path:[],floor:other[1],mould:[]}
      lanes.push(lane)
      cut(left,a,mouth-port,a+.23,0,H,m)
      cut(mouth+port,a,right,a+.23,0,H,m)
      cut(mouth-port,a,mouth+port,a+.23,2.18,H,m)
      practicals.push([mouth,a-.29,2.31,.16,.74,.98,1.29,.55,.09])
      // A slalom of partial screens, a column arcade, or deep reading
      // bays around a single staggered chicane. Do not scatter props on
      // the camera line. Reserve a strip behind each screen for storage.
      const count=style===0?Math.max(1,Math.floor(run/6)):style===1?Math.floor(run/4.3):1
      const space=(run-1.15)/count
      const dir=r()<.5?-1:1
      lane.path.push([mouth,a+1.04,.91])
      for(let j=0;j<count;j++){
        const mid=a+.63+(j+.5)*space
        const s=j%2?-dir:dir
        const stop=center-s*(style===1?0:width*(.138+.032*r()))
        const full=style===0?.146:style===1?.37:.2
        if(style===1){
          for(const d of [-1,1]){
            const col=center+d*.284*width
            cut(col-full,mid-full,col+full,mid+full,0,H,m)
            lane.mould.push([col,mid,full])
          }
        }else{
          const lip=center+s*width*(.02+.08*r()),long=style===2
          const edge=s<0?left:right
          const height=long||r()<.48?H:1.04+r()*.36
          cut(Math.min(edge,lip),mid-full,Math.max(edge,lip),mid+full,0,height,m)
          if(long){
            const ext=Math.min(3.2,run*.17)
            cut(lip-.1,mid+full,lip+.1,mid+ext,0,height,m)
            lane.path.push([stop,mid-Math.min(1.7,run*.19),1.04])
            lane.path.push([stop,mid+ext+.9,1.13])
          }
        }
        if(style!==2)lane.path.push([stop,mid,1.2])
        if(i===choice&&r()<.24+.63*density){
          const group=theme==='dispatch'||theme==='service'?['boxes','cart','files']:['desk','files','cart','boxes']
          const type=pick(group,r)
          const u=style===1?center+s*.389*width:center+s*.336*width
          // Hold a full metre around a cabinet away from frames and
          // the cross hall. All legal types share that clearance bound.
          const y=mid-(style===1?1.26:1.4)
          if(y>a+1.43)props.push({type,x:u,y,a:s===1?Math.PI/2:-Math.PI/2})
        }
      }
      lane.path.push([style===1?center:center+(r()-.5)*1.6,b-.41,1.25])
      const rows=Math.max(2,Math.floor(run/3.6))
      for(let j=0;j<rows;j++){
        const y=a+(j+.5)*run/rows
        for(const d of [-1,1]){
          const tx=center+d*width*.164
          lamp(tx,y,r()<(i===choice?.09:.21)?.0:.71+.46*r())
        }
      }
    }
    const here=lanes[choice],there=lanes[alternate]
    if(same){there.word=here.word;there.stripe=here.stripe}
    const tx=(here.mouth+there.mouth)*.5
    // Walk into the decision point, leaving the jamb behind before
    // looking across the bank. Always change direction within the open hall.
    move(x,a-5.31,.86)
    if(Math.abs(x-tx)>.12)move(tx,a-4.62,.82)
    move(here.mouth,a-2.85,1.36)
    if(k<2)stops.push({type:'choosePath',x:tx,y:a-4.62,atX:here.mouth,otherX:there.mouth,atY:a-.171,z:2.402,sign:Math.sign(here.mouth-there.mouth)})
    for(const p of here.path)move(...p)
    x=here.path.at(-1)[0]
  }
  hall(depth-tail,depth,exit)
  move(exit,depth-1.5)
  const sign=stops[0].sign
  if(!profile.original)stops.splice(0,stops.length,...(r()<.65?[pick(stops,r)]:[]))
  return {exit,door:2.42,custom:{type:'forks',sign,parts,lights,practicals,panes,banks,benches,stops,noAuto:true,base:base[1]}}
}

export function buildForks(room,api){
  if(room.custom.circulation)return buildPassages(room,api,tones)
  const {box,face,light}=api
  const {depth,width:W}=room,H=2.76
  const {parts,banks,panes,benches,base}=room.custom
  const dark=[.028,.03,.027],trim=[.233,.231,.193],glass=[.23,.29,.26]
  const shade=(lit,c,k=1)=>{
    const rgb=lit.map((l,i)=>l*c[i]*k)
    rgb.banks=lit.banks
    return rgb
  }
  const block=(x,y,z,X,Y,Z,m,c)=>box(x,y,z,X,Y,Z,m,9,c)
  function floor(x,y,X,Y,m){
    face([x,y,0],[X-x,0,0],[0,Y-y,0],up,m,.253)
  }
  face([-W,0,H],[W*2,0,0],[0,depth,0],down,2,.417)
  for(const [x,y,X,Y,z,Z,m] of parts){
    box(x,y,z,X,Y,Z,m,.39)
    if(!z)box(x-.009,Math.max(0,y-.009),0,X+.009,Math.min(depth,Y+.009),.135,3,.89)
    if(Z<H)block(x-.023,y-.023,Z,X+.023,Y+.023,Z+.046,42,trim)
  }
  let Y=0
  for(const bank of banks){
    const {a,b,lanes}=bank
    floor(-W,Y,W,a,base)
    // A real directory is visible even as both portals leave the field
    // of view on the approach. Its arrows repeat the jamb colours.
    const pair=[lanes[bank.choice],lanes[bank.alternate]].sort((u,v)=>u.mouth-v.mouth)
    const mid=(pair[0].mouth+pair[1].mouth)*.5
    block(mid-1.355,a-.07,1.013,mid+1.355,a,1.94,42,trim)
    for(let i=0;i<2;i++){
      const {word,stripe}=pair[i],d=i*2-1,z=1.684-.413*i
      const color=tones[stripe].map(c=>c*2.45)
      block(mid-1.319,a-.089,z-.196,mid+1.319,a-.07,z+.196,40,dark)
      for(let j=0;j<word.length;j++){
        const code=' 0123456789:ABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(word[j])
        face([mid+(j-word.length*.5)*.136,a-.093,z-.087],[.136,0,0],[0,0,.174],front,85,1,[code,code,0])
      }
      const x=mid+d*.851
      face([x,a-.094,z-.026],[d*.328,0,0],[0,0,.052],front,21,1,color)
      for(const h of [-1,1])face([x+d*.23,a-.095,z+h*.122],[d*.121,0,-h*.122],[-d*.065,0,0],front,21,1,color)
    }
    for(const lane of lanes){
      const {mouth:x,word,port,stripe}=lane
      const color=tones[stripe]
      floor(lane.left-.12,a,lane.right+.12,b,lane.floor)
      // Glazed opening, narrow aluminium sign tray, and colour-coded
      // threshold. The next bay carries the same colour on its columns.
      for(const d of [-1,1]){
        const u=x+d*port
        const hue=shade(light(u,a-.18,1.2,front),color)
        block(u-.066,a-.09,0,u+.066,a+.276,2.214,40,hue)
        block(u-.072,a-.099,0,u+.072,a+.278,.244,42,trim)
      }
      for(const [z,h,c] of [[2.158,.085,color],[2.242,.046,dark]])block(x-port-.08,a-.111,z,x+port+.08,a+.26,z+h,40,c)
      const w=word.length*.139
      block(x-w/2-.16,a-.141,2.236,x+w/2+.16,a+.014,2.574,42,trim)
      block(x-w/2-.14,a-.158,2.253,x+w/2+.14,a-.133,2.555,40,dark)
      for(let j=0;j<word.length;j++){
        const code=' 0123456789:ABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(word[j])
        face([x-w/2+j*.139,a-.16,2.31],[.139,0,0],[0,0,.186],front,85,1,[code,code,0])
      }
      for(const d of [-1,1]){
        const t=x+d*(w/2+.073)
        block(t-.019,a-.163,2.302,t+.019,a-.156,2.503,21,color.map(c=>c*2.7))
      }
      for(const y of [a-.19,a+.35]){
        face([x-port,y,.003],[2*port,0,0],[0,.077,0],up,20,2,color)
      }
      for(const [u,y,r] of lane.mould){
        for(const z of [.225,1.315]){
          block(u-r-.017,y-r-.017,z,u+r+.017,y+r+.017,z+.105,40,color)
        }
      }
    }
    Y=b
  }
  floor(-W,Y,W,depth,base)
  for(const [x,a,b] of panes){
    face([x,a,.91],[0,b-a,0],[0,0,1.31],[1,0,0],68,6,glass)
    for(const z of [.897,2.178])block(x-.17,a-.01,z,x+.17,b+.01,z+.059,42,trim)
    for(const y of [a,(a+b)*.5,b])block(x-.038,y-.022,.948,x+.038,y+.022,2.184,40,dark)
  }
  for(const {x,y,n,dir,color} of benches){
    const length=.53*n
    const lightLevel=light(x,y,.67,[-dir,0,0])
    block(x-.057,y-length/2,.295,x+.057,y+length/2,.356,42,trim)
    for(const s of [-1,1]){
      const t=y+s*(length*.5-.24)
      block(x-.034,t-.038,.02,x+.034,t+.038,.321,42,trim)
      block(x-.225,t-.044,0,x+.225,t+.044,.035,40,dark)
    }
    face([x-.71,y-length*.66,.003],[1.42,0,0],[0,length*1.32,0],up,15,12,dark)
    for(let i=0;i<n;i++){
      const t=y+(i-n*.5)*.53
      const cushion=shade(lightLevel,tones[color],.92+.19*Math.cos(t*7))
      block(x-.245,t,.354,x+.245,t+.504,.431,30,cushion)
      block(x+.217*dir-.043,t,.41,x+.217*dir+.043,t+.504,.897,30,cushion)
    }
  }
}
