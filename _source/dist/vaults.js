import {postKit} from './post-kit.js'
import {postRoll} from './post-plan.js'
import {activity,enamel,pallet,reserve,serviceOrder} from './service-kit.js'
import {staffHatch} from './service-landing.js'

const {fixture,ink,zinc,silver,ceramic,rubber,brass,tint,sides}=postKit

// The two portals are independent of the stacks and arcades between them.
// The first deciding aisle can change twice before the clock comes into
// view. Its whole axis remains clear, including the widest sprint line.
export function planVaults(ctx,c,route,{left,right}){
  const {entry,sign,profile:p,depth,wall,aim}=ctx
  const {aisle}=c
  const r=postRoll(p.seed^0xb253ee16),fit=postRoll(p.seed^0xe3a70a51)
  const pick=a=>a[Math.floor(r()*a.length)]
  const X=u=>entry+sign*u
  const go=(u,y,radius)=>route.via(X(u),y,radius)
  const cut=(a,b,x,y,z)=>wall(X(a),b,X(x),y,z)
  const light=(u,y,n)=>c.lights.push([X(u),y,n])
  const practical=(u,y,z,n)=>c.practicals.push([X(u),y,z,n,...order.tube,.32,.101])
  const order=serviceOrder(p)
  const pitch=3.123+.633*r()
  const U=k=>k<=0?pitch*k:aisle+pitch*(k-1)
  const valid=k=>U(k)-1.745>left&&U(k)+1.745<right
  const gallery=pick(['files','counter','freight','nave','stacks'])
  const hairpin=gallery==='files',direct=gallery==='nave',open=gallery==='stacks'
  const out=valid(-2)&&r()<.48?-1:1
  const lead=hairpin||direct||open?0:pick([-1,1,1,2].filter(valid))
  const choice=[-1,0,2].filter(k=>valid(k)&&Math.abs(lead-k)<=2)
  const focus=hairpin?2*out:direct?0:pick(choice.filter(k=>k!==lead||!open))
  const a=U(lead),end=U(focus)
  const start=4.127+.907*r()
  const back=start-1.534
  const count=1+Math.floor((1.381+1.611*p.complexity)*r())+(hairpin?2:open?1:0)
  const rear=start+count*1.51
  const turn=rear+1.346+.382*r(),first=turn+2.291
  const far=depth-1.923-.913*r(),top=far-3.553
  const rows=2+Math.floor((top-first)/3.348)
  const bays=Array.from({length:rows},(_,i)=>first+i*(top-first)/(rows-1))
  const repeat=[focus-1,focus+1].filter(k=>valid(k)&&k!==1)
  const loop=repeat.length&&r()<.116+.47*p.complexity?pick(repeat):null
  const extras=fit()<.201+p.density*.7
  const arches=[],shelves=[],loads=[],desks=[]
  Object.assign(c,{gallery,order,pitch,lead,loop,focus,first,far,bays,turn,start,back,end,
    bank:count,arches,shelves,loads,desks,walkMargin:.381})
  // Shelving has a physical back and a lip. Register the projecting
  // stock, even where an end is only seen on the return to the exit.
  function stock(u,s){
    shelves.push([u,s])
    reserve(c,X(u+s*.228),start+count*.755,.466,count*1.51,0,2.18)
  }
  function load(u,y){
    const x=X(u)
    reserve(c,x,y,1.214,.971,0,1.896)
    loads.push({x,y,key:Math.floor(fit()*0xffffffff)})
  }
  function desk(u,y,name){
    const x=X(u)
    reserve(c,x,y-.204,1.987,.411,.683,1.513,false)
    desks.push({x,y,name})
    practical(u,y-.691,1.452,.153)
  }
  function face(u,d,v,Y){
    cut(u,d,v,Y)
    if(v-u>2.101&&extras)desk((v+u)*.5,d,order.store)
  }
  light(0,1.874,.684)
  if(hairpin){
    const b=U(out),S=out
    const L=b*.5-.164*S,B=b*.5+.164*S
    const C=(b+end)*.5-.178*S,D=C+.356*S
    cut(-1.651*S,.233,-1.364*S,turn+1.625)
    cut(L,.233,B,rear)
    cut(C,start,D,turn+1.328)
    cut(-1.364*S,turn+1.328,D,turn+1.644)
    cut(B,back-1.579,end+1.561*S,back-1.226)
    cut(end+1.29*S,back-1.226,end+1.586*S,first-.577)
    stock(-1.352*S,S)
    stock(B+.021*S,S)
    if(extras)desk(b,turn+1.328,order.office)
    go(-.063*S,back+.178)
    go(0,turn,1.113)
    go(b,turn,1.146)
    go(b,back,1.193)
    go(end,back,1.269)
    light(0,(turn+back)*.5,.737)
    light(b,turn-.19,.526)
    light(b,(back+turn)*.5,.495)
    light(b,back,.51)
    light(end,back+.42,.711)
    light(end,(back+turn)*.5,.481)
  }else if(!direct){
    const L=Math.min(0,a)-1.464,R=Math.max(0,a)+1.464
    cut(L-.318,.269,L,rear)
    cut(R,.269,R+.318,rear)
    if(open){
      stock(-1.449,1)
      if(extras)stock(1.449,-1)
      go(0,back)
    }else{
      // The outside walls of the counter can end in their own blind aisle
      // or form an island with a second passage behind the receiving desk.
      if(gallery==='counter'){
        const u=Math.min(-1.431,a+1.39)
        const v=Math.max(1.431,a-1.39)
        cut(u,start,v,rear)
        desk(0,start,order.office)
        if(extras&&v-u>5.016)desk(Math.sign(a)*2.654,start,order.store)
      }else{
        const post=Math.sign(a)*1.346
        cut(post-.129,start,post+.129,rear)
        for(let i=0;i<count;i++)load(0,start+.631+1.51*i)
        if(lead===2&&extras)for(let i=0;i<count-1;i++)load(aisle,start+.631+1.51*i)
        practical(0,start-.039,2.051,.193)
      }
      stock(a+1.451*Math.sign(a),-Math.sign(a))
      go(0,back,1.134)
      go(a,back,1.336)
      light(a,back-.08,.565)
    }
    light(a,(back+turn)*.5,.673)
    go(a,turn,1.364)
    if(a!==end){
      go(end,turn,1.284)
      // One pier on the other side of the crossover interrupts the
      // initial line of sight to the clock.
      const u=Math.min(a-1.356,end+1.286),v=Math.max(a+1.356,end-1.286)
      face(u,turn+1.327,v,turn+1.655)
      light((a+end)*.5,turn,.628)
    }
  }else{
    // In a nave the first arch can already be visible through the portal.
    go(0,3.407)
    if(extras){
      const u=valid(-1)&&fit()<.477?-pitch:aisle
      load(u,3.951)
    }
  }
  go(end,first-.767,1.298)
  go(end,first+1.038)
  c.stops.push({type:'arch',x:X(end+.065),y:first-.906,atX:X(end),atY:far-.13,z:1.824})
  aim(X(end),far)
  const edge=far-1.511
  const wake=route.length(X(end),edge)
  go(end,edge,1.334)
  if(loop!==null){
    const j=rows-2-Math.floor((rows-2)*r())
    const b=.5*(bays[j+1]+bays[j]+.38)
    go(U(loop),edge,1.226)
    go(U(loop),b,1.207)
    go(aisle,b,1.28)
    light(U(loop),edge,.583)
    c.returnY=b
  }else go(aisle,edge,1.204)
  go(aisle,depth-1.426)
  light(end,first-.984,.436)
  light(end,far-1.53,.783)
  light(aisle,depth-1.366,.73)
  practical(end,far-.363,1.873,.253)
  if(r()<.302+.413*p.weirdness){
    c.background=activity('chainSet',X(end),far-.131,1.824,sign,wake-4.732-2.332*r(),1.42)
    c.rewind=r()<.392?-1:1
  }
  // Fill the arcade between the active lanes. Individual vaults can be
  // omitted or subdivided, and the spring line travels down each row.
  let lo=Math.min(0,focus,loop??0),hi=Math.max(1,focus,loop??1)
  if(valid(lo-1)&&hi-lo<4&&r()<.621)lo--
  if(valid(hi+1)&&hi-lo<4&&r()<.652)hi++
  const lanes=Array.from({length:hi-lo+1},(_,i)=>lo+i)
  const gap=r()<.241*p.weirdness+.716*p.decoherence
  const idle=lanes.filter(k=>k!==focus&&k!==1&&k!==loop)
  const split=gap&&idle.length?pick(idle):null
  const leftEdge=U(lo)-1.549,rightEdge=U(hi)+1.549
  const from=direct?2.287:first
  cut(leftEdge-.183,from,leftEdge,far)
  cut(rightEdge,from,rightEdge+.192,far)
  cut(leftEdge,far,aisle-1.263,far+.316)
  cut(aisle+1.263,far,rightEdge,far+.316)
  const all=direct?[...Array.from({length:Math.floor((first-from)/2.819)},(_,i)=>from+i*2.824),...bays]:bays
  const crown=2.311+.213*r(),slope=r()<.5?-1:1
  function arch(u,y,w,h,t,lean=0){
    cut(u-w,y,u+w,y+.38,h+t-.007)
    arches.push([u,y,w,h,t,lean])
  }
  for(const [j,y] of all.entries()){
    const f=j/(all.length-1)
    let side=leftEdge
    for(const lane of lanes){
      const u=U(lane),chosen=lane===focus||lane===loop||lane===1
      const w=1.029+.284*r()
      const top=Math.max(chosen?2.151:0,crown-.126*r()-(gap?.139*(1+Math.sin(j*1.313+lane)):0))
      const h=1.458+r()*.238
      cut(side,y,u-w,y+.38)
      if(lane===split&&j%3!==2){
        // The extra passages are too small for a standing adult. They
        // split the moulding cleanly and disappear into the next pier.
        const n=j%2?3:2,span=2*w/n
        for(let i=0;i<n;i++){
          const a=u-w+(i+.5)*span
          arch(a,y,span*.5-.063,1.13-.513*f,.342)
          if(i<n-1)cut(a+span*.5-.063,y,a+span*.5+.063,y+.38)
        }
        cut(u-w,y,u-w+.063,y+.38)
        cut(u+w-.063,y,u+w,y+.38)
      }else{
        const bend=gap?slope*Math.sin(j*1.486+.274*lane):0
        arch(u,y,w,h,top-h,bend*(chosen?.246:.446)*w)
      }
      side=u+w
      if(j){
        const power=chosen?.373+.586*fit():.193+.23*fit()
        light(u,(all[j-1]+y)*.5+.138,power)
      }
    }
    cut(side,y,rightEdge,y+.38)
  }
  c.split=split
  if(extras)for(const k of idle){
    if(k===split)continue
    desk(U(k),far,order.store)
  }
  return {exit:X(aisle),door:2.34,custom:c}
}

export function buildVaults(room,api){
  const c=room.custom,{order}=c
  for(const {x,y,name} of c.desks)staffHatch(fixture(api,x,y,0),order,name,y===c.start)
  for(const {x,y,key} of c.loads)pallet(api,room.profile,order,x,y,0,key)
  // Hinged enamel plates number the bays in the direction in which they
  // were built. Do not mirror lettering when the whole plan changes hand.
  const X=u=>room.entry+u*c.sign
  for(const [u,y,w,h,t] of c.arches){
    if(y!==c.first||w<.947||h+t>2.483)continue
    const f=fixture(api,X(u),y,0),z=(h+t+2.73)*.5
    enamel(f,0,-.041,z,1.009,.193,ink,order.number+Math.round(u/c.pitch))
    for(const k of sides)f.rod([k*.46,-.064,z],[k*.46,0,z],.013,brass)
  }
  if(c.gallery==='freight'){
    const t=fixture(api,room.entry,c.start-.093,0),{block,rod}=t
    for(const k of sides)rod([.627*k,0,2.22],[.627*k,0,2.753],.017,zinc)
    block(0,0,2.198,1.426,.137,.109,order.paint)
    rod([-.641,-.018,2.179],[.641,-.018,2.179],.028,tint(order.tube,1.381),21)
  }
  const clock=fixture(api,X(c.end),c.far,0)
  clock.noteShadow(0,-.004,1.814,1.019,1.004)
  for(const k of sides){
    const x=.551*k
    clock.block(x,-.027,1.387,.039,.043,.867,order.paint)
    clock.block(x,-.059,1.397,.025,.02,.854,silver)
    clock.block(x,-.047,2.255,.143,.111,.032,brass)
  }
  if(c.rewind){
    clock.block(0,-.041,1.113,.26,.076,.094,rubber)
    for(const k of sides)clock.block(.066*k,-.087,1.132,.073,.02,.039,ceramic)
  }
}
