import {officeKinds,printUV} from './printing.js'
import {officeDyes} from './dyes.js'
import {random} from './plan.js'
const {cos,sin,PI,floor,min,max}=Math
const black=[.035,.035,.033],rubber=[.055,.046,.039],light=[.47,.411,.328]
const hide=[.318,.153,.065],chrome=[.268,.279,.271],gold=[.333,.231,.109]
const stock=[[.049,.082,.147],[.061,.124,.091],[.153,.076,.064],[.063,.054,.052],[.166,.152,.135],[.109,.121,.133]]
const tone=(c,k)=>c.map(v=>v*k)
const sides=[-1,1]
const deck=.228

// A matching set of hold luggage. The third, narrower case stands on
// end, beside the others. All four feet bear directly on the carpet.
// Width and depth include a few millimetres of allowance for piping.
export function luggageSchedule(prop,room){
  const v=prop.variant||{},seed=v.seed??room.profile?.seed??1
  const r=random(seed^0x9e21c564),size=v.width??.967,full=v.fullness??.67
  const D=.527*size,front=full>.255,third=full>.665
  const plated=r()>.24,coat=stock[floor(r()*stock.length)]
  const arch=1.563+.224*r(),roll=r()<.475
  const list=[]
  function add(x,y,w,d,h,colour,kind,label){
    list.push({x,y,w,d,h,colour:tone(colour,1.48),kind,label,angle:(r()-.5)*.064,
      trim:r()<.46?hide:rubber,mark:r(),flip:r()<.48?-1:1})
  }
  const rack=third?.119:0
  if(full>.052)add(-rack+(r()-.5)*.047,front?.142:(r()-.5)*.259,
    min(.714,1.681*D-2*rack),.231,.485+.071*r(),coat,roll?'abs':'cloth',floor(4*r()))
  if(front)add(-rack+(r()-.5)*.06,-.137,.451+.052*r(),.187,.334+.059*r(),r()<.72?coat:stock[floor(6*r())],roll?'cloth':'pilot',r()<.43?0:1+floor(3*r()))
  if(third)add(D-.156,.003,.195,.382,.567+.097*r(),stock[floor(6*r())],'end',4+floor(2*r()))
  return {D,arch,plated,list}
}

export function luggage(room,api,prop,body){
  const {D,arch:h,plated,list}=luggageSchedule(prop,room)
  const {frame,point,block,pipe,shadow,roll}=body
  const {vert,quad}=api
  const colour=officeDyes(room)
  const carpet=colour?colour.rail:[[.187,.039,.037],[.056,.059,.077],[.075,.094,.069]][floor(roll()*3)]
  const metal=plated?gold:chrome,alloy=plated?754:755
  const print=officeKinds.includes(room.kind)
  const rail=(a,b,r=.021)=>pipe(a,b,r,metal,alloy,12)
  shadow(0,0,2*D+.21,.863)
  // Two castors trail the plate. The forks and shallow octagonal hubs
  // are offset from the swivel and the outer rubber is a separate tyre.
  for(const s of sides)for(const t of sides){
    const u=s*(D-.033),v=t*.23
    const a=roll()>.5?.217:-.14
    const axis=j=>[u+j*cos(a),v+.021+j*sin(a),.061]
    shadow(u,v+.021,.148,.213)
    pipe(axis(-.022),axis(.022),.06,black,20,16)
    for(const k of sides){
      const U=u+k*.027
      block(U,v+.012,.05,.009,.054,.082,chrome,755)
      pipe(axis(k*.017),axis(k*.024),.042,rubber,20,12)
      pipe(axis(k*.023),axis(k*.035),.017,chrome,755,10)
      block(U+.004*k,v+.021,.053,.011,.014,.016,light,755)
    }
    block(u,v+.005,.128,.071,.064,.012,chrome,755)
    pipe([u,v,.14],[u,v,.158],.028,chrome,755,12)
    block(u,v,.155,.091,.087,.009,black)
  }
  const W=2*D+.155
  // A soft bumper, rolled metal valance and worn baize sewn over the deck.
  block(0,0,.162,W-.018,.632,.058,metal,alloy,.013)
  block(0,0,.167,W,.654,.032,rubber,20,.017)
  block(0,0,.204,W-.014,.638,.009,metal,alloy)
  block(0,0,.218,W-.027,.627,.01,carpet,30)
  for(const t of sides){
    pipe([-.47*W,t*.308,deck],[.47*W,t*.308,deck],.0026,tone(carpet,1.67),30,6)
    for(const j of [-3,-1,1,3]){
      const x=j*W*.139
      pipe([x,t*.316,.215],[x,t*.321,.215],.0043,chrome,755,6)
    }
  }
  const bow=.164
  for(const s of sides){
    const u=s*D
    // Polished socket, two pan head screws and the swaged collar.
    block(u,0,.228,.101,.142,.006,metal,alloy)
    for(const t of sides)pipe([u,t*.054,.232],[u,t*.054,.236],.005,chrome,755)
    const upright=(a,b,r)=>rail([u,0,a],[u,0,b],r)
    upright(.234,.298,.035)
    upright(.239,.246,.042)
    upright(.294,.312,.028)
    upright(.306,h-bow,.0215)
    if(!plated)pipe([u,0,.758],[u,0,1.09],.025,rubber,757,12)
    for(const z of [.316,h-bow-.035])upright(z,z+.011,.0243)
    let last=[u,0,h-bow]
    for(let i=1;i<=9;i++){
      const a=i*PI/18
      const next=[u-s*bow*(1-cos(a)),0,h-bow+bow*sin(a)]
      const radial=[s*cos(a),0,sin(a)]
      // A continuous bend. Shared longitudinal rings avoid the little
      // dark gaps left by a chain of independent open-ended cylinders.
      for(let j=0;j<=12;j++){
        const f=j*PI/6
        let k
        for(const z of [0,1]){
          const A=a-(1-z)*PI/18
          const N=z?radial:[s*cos(A),0,sin(A)]
          const m=[N[0]*cos(f),sin(f),N[2]*cos(f)]
          const o=point((z?next:last).map((v,n)=>v+m[n]*.0215))
          const dir=body.dir(m)
          const light=body.color(metal,o[2],m)
          k=vert(o,dir,alloy,j/12,(i-1+z)/9,light)
        }
        if(j)quad(k-3,k-2,k-1,k)
      }
      last=next
    }
    for(const z of [h-.168,h-.156])rail([u,0,z],[u,0,z+.0032],.023)
  }
  rail([bow-D,0,h],[D-bow,0,h],.0215)
  if(plated){
    rail([0,0,h],[0,0,h+.047],.021)
    block(0,0,h+.033,.077,.077,.079,metal,alloy,.038)
    rail([0,0,h+.015],[0,0,h+.022],.033)
  }else{
    pipe([-.174,0,h],[.174,0,h],.026,rubber,757)
  }

  for(const bag of list){
    const {w,d,h,colour:c,kind,trim,mark,flip}=bag
    const o=point([bag.x,bag.y,0])
    const f=frame(o[0],o[1],prop.a+bag.angle)
    const box=f.block,offset=f.point
    const z=deck+.012,top=z+h,abs=kind==='abs',end=kind==='end'
    const edge=tone(c,.56),tan=tone(trim,1.32)
    const patch=(key,x,y,H,X,W=.079,turn=0,side=1)=>{
      if(!print)return
      const n=f.dir([0,-side,0]),p=offset([x,y,H])
      const L=api.light(...p,n)
      const corner=(a,b,u,v)=>{
        const q=offset([x+(a*cos(turn)-b*sin(turn))*side,y,H+a*sin(turn)+b*cos(turn)])
        return vert(q,n,600,...printUV(key,u,v),L)
      }
      quad(corner(-W/2,X/2,0,0),corner(W/2,X/2,1,0),
        corner(-W/2,-X/2,0,1),corner(W/2,-X/2,1,1))
    }
    for(const i of sides)for(const j of sides)box(i*w*.37,j*d*.315,deck,.042,.044,.019,black,20)
    box(0,0,z,w,d,h,c,abs?756:30,min(.055,w*.134))
    // Perimeter zip facing or rolled aluminium closure. Run it around
    // the whole outline, hence it remains visible from the back too.
    const zipAt=end?-.031:.018
    box(0,zipAt,z-.001,w+.006,.021,h+.002,edge,20,.008)
    box(0,zipAt,z-.002,w+.007,.004,h+.004,abs?chrome:tan,abs?755:757)
    if(!end){
      const lock=kind==='pilot'||abs
      for(const i of sides){
        const x=i*(w*.319)
        if(lock){
          box(x,zipAt,top-.004,.068,.057,.015,chrome,755,.006)
          box(x,zipAt-.013,top+.011,.046,.026,.008,rubber)
          box(x,zipAt-.013,top+.017,.023,.013,.004,gold,754)
        }
        box(.076*i,zipAt,top,.048,.042,.018,chrome,755,.006)
        box(.076*i,zipAt,top+.011,.016,.026,.043,black,20,.005)
        box(.076*i,zipAt-.016,top+.032,.008,.006,.009,gold,754)
      }
      box(0,zipAt,top+.042,.173,.032,.024,trim,757,.011)
      if(kind==='cloth'){
        // Expandable exterior, taped edge, stitched webbing and pull tab.
        const Y=-d*.5
        box(0,Y-.006,z+.067,w*.858,.028,h*.641,edge,30,.013)
        box(0,Y-.02,z+.072,w*.829,.012,h*.614,tone(c,.91),30,.005)
        box(0,Y-.027,z+h*.63,w*.806,.004,.008,edge)
        box(w*.236,Y-.031,z+h*.63-.03,.011,.005,.033,metal,alloy)
        for(const i of sides){
          box(w*.301*i,Y-.029,z+.02,.029,.008,h-.047,trim,757)
          box(w*.301*i,Y-.033,z+.081,.037,.006,.024,tan,757)
        }
      }else if(kind==='pilot'){
        box(0,-d*.5-.007,z+h*.618,w*.926,.017,h*.246,trim,757,.008)
        box(0,-d*.5-.016,z+h*.523,.072,.013,.068,black,20,.006)
        box(0,-d*.5-.023,z+h*.539,.057,.004,.039,gold,754)
      }
    }else{
      box(0,0,top-.003,w*.76,d*.574,.011,edge,20)
      box(0,0,top+.006,.032,.156,.016,trim,757)
      for(const i of sides)box(w*.5*i,0,top-.093,.011,.167,.029,edge,20)
    }
    const Y=-d*.5-(kind==='cloth'?.032:kind==='pilot'?.017:.002)
    patch('baggage'+bag.label,end?0:flip*w*.123,Y-.003,top-.132,.122,.091,mark*.234-.1)
    if(!end)patch('baggage'+(mark>.41?6:7),-.29*w*flip,d*.5+.002,top-.104,.078,.073,.043,-1)
    if(!end&&mark>.63)patch('baggage'+(mark>.82?4:5),w*.126*flip,d*.5+.003,z+.154,.124,.096,-.13,-1)
  }
}
