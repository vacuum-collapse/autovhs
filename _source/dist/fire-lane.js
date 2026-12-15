import {postKit} from './post-kit.js'
import {postRoll} from './post-plan.js'
import {activity,blind,enamel,pallet,reserve,serviceOrder,tubeReceiver} from './service-kit.js'
import {staffHatch} from './service-landing.js'

const {fixture,ink,zinc,silver,rubber,ceramic,red,tint,sides}=postKit

// The barred door and the blue fitting must stay on the original sightlines.
// Grow a second way to the door on one side, then unfold a loading court on
// the other. The return through the first junction can use a separate lane.
export function fireLanes(ctx,c,route,{left,right,finish,lane}){
  const {entry,sign,profile:p,wall,depth}=ctx
  const {width,fork,dead,cross}=c
  const r=postRoll(p.seed^0x9dae84c6),fit=postRoll(p.seed^0x9a95ecab)
  const order=serviceOrder(p)
  const X=u=>entry+sign*u,go=(u,y,radius)=>route.via(X(u),y,radius)
  const cut=(a,b,x,y,z)=>wall(X(a),b,X(x),y,z)
  const light=(u,y,n)=>c.lights.push([X(u),y,n])
  const practical=(u,y,z,n)=>c.practicals.push([X(u),y,z,n,...order.tube,.428,.114])
  const shift=Math.min(-left-1.566,4.418+2.442*r())
  const other=shift>3.74&&r()<.542+.359*p.complexity
  const gallery=other?-shift:0
  const turn=c.turn+=.18+2.136*r()
  const first=fork+3.551+.96*r(),last=turn-3.362-.628*r()
  const delta=Math.min(right-cross-1.643,3.226+r()*(1.986+2.19*p.complexity))
  const outer=delta>2.867&&r()<.534+.426*p.complexity?cross+delta:cross
  const fold=outer!==cross&&last-first>4.272&&r()<.239+.574*p.complexity
  const end=fold?cross:outer
  const crooked=r()<.283*p.weirdness+.703*p.decoherence
  const portal=Math.max(finish+2.817,end),recess=crooked&&portal>end
  const roll=r(),collars=roll<.39?1:roll<.71?3:0
  c.lanes={order,gallery,collars,first,last,outer,end}
  const a=c.lanes
  // The gates and lintels follow the returning lane. Even with a separate
  // outward path, the padlock can be seen from this junction on a revisit.
  cut(width,.38,width+.38,fork-1.21)
  cut(width,fork+1.23,width+.38,dead+.47)
  cut(-width,dead,width,dead+.43)
  cut(width+.38,fork-1.63,cross+lane+.34,fork-1.21)
  cut(width+.38,fork+1.23,cross-lane,fork+1.6)
  cut(cross-lane-.41,fork+1.6,cross-lane,turn-1.35)
  cut(finish-1.57,dead+.47,finish-1.17,depth-.22)
  cut(finish+1.28,turn+1.67,finish+1.67,depth-2.27)
  if(other){
    const L=gallery-1.238,A=gallery+1.183,B=-width
    const front=4.547+.723*r(),rear=dead-5.283
    cut(L-.284,.236,L,dead-2.261)
    cut(A,front,B,rear)
    cut(L,dead-2.499,B,dead-2.206)
    cut(B-.326,dead-2.206,B,dead+.47)
    cut(L,.237,-1.254,.436)
    const x=X((A+B)*.5),service=B-A>1.993&&fit()<.62
    a.station={x,y:front,service}
    reserve(c,x,front-.292,service?1.939:.871,.588,.21,1.976,false)
    practical((A+B)*.5,front-.736,2.107,.194)
    light(gallery,2.517,.514)
    light(gallery,(front+rear)*.5,.722)
    light(gallery,dead-3.672,.551)
    if(fit()<p.density*.795){
      // A shuttered service counter terminates the otherwise open pass.
      a.counter={x:X(gallery),y:dead-2.499}
      reserve(c,X(gallery),dead-2.686,1.966,.377,.707,1.511,false)
    }
  }else cut(-width-.34,.38,-width,dead+.47)

  if(collars){
    a.gates=[]
    for(let i=0;i<collars;i++){
      const y=collars===1?(other?fork+2.42:2.743):fork+1.764+i*2.311
      const h=2.098+.271*r()
      cut(-width,y,width,y+.235,h)
      a.gates.push({y,h})
    }
  }
  if(outer!==cross){
    const b=first+1.383,Y=(fold?last:turn)-1.344
    cut(cross+lane,fork-1.21,cross+lane+.37,first-1.184)
    cut(cross+lane+.37,first-1.466,outer+lane+.321,first-1.184)
    cut(outer+lane,first-1.184,outer+lane+.321,(fold?last:turn)+1.431)
    if(fold){
      cut(cross+lane,last+1.165,outer+lane,last+1.431)
      cut(cross+lane,last+1.431,cross+lane+.341,recess?turn-1.269:turn+1.67)
      light(outer,last,.66)
    }
    const loading=Y-b>1.808&&fit()<.8
    if(loading){
      // This is a working pass, with a hood and a pallet in a real recess.
      // The service truck cannot run into the returning operator.
      cut(cross-lane,b,cross-.97,b+1.431)
      cut(cross+.97,b,outer-1.191,b+1.431)
      cut(cross-.97,b,cross+.97,b+1.431,2.038)
      cut(cross-lane,b+1.431,outer-1.191,Y)
      reserve(c,X(cross),b+.578,2.056,1.777,0,2.335)
      practical(cross,b+.661,1.511,.204)
    }else{
      cut(cross-lane,b,outer-1.191,Y)
      reserve(c,X(cross),b-.313,.959,.628,.226,1.891,false)
    }
    a.work={x:X(cross),y:b,loading,live:fit()<.39+.411*p.weirdness}
    practical(cross,b-.717,2.225,.266)
    light(outer,first+.491,.56)
    light(outer,(first+last)*.5,.395)
  }else{
    cut(cross+lane,fork-1.21,cross+lane+.39,recess?turn-1.269:turn+1.67)
    if(fit()<.297+.579*p.density){
      // Recessed hatch on the straight service passage.
      const y=(first+last)*.5,x=X(cross+lane)
      a.counter={x,y,side:-sign}
      reserve(c,x-sign*.188,y,.377,1.936,.714,1.493,false)
      practical(cross+lane-.58,y,1.711,.114)
    }
  }
  if(crooked){
    // A real transverse door, floor and suspended lighting behind the
    // opening. Align the last bay with the oncoming eye, never the exit.
    const u=portal,y=turn+1.269,Y=Math.min(depth-.834,y+5.413)
    if(recess){
      cut(end+lane,turn-1.453,u+1.544,turn-1.269)
      cut(u+1.224,turn-1.269,u+1.545,y)
    }
    cut(finish+1.28,y,u-1.224,turn+1.67)
    cut(u+1.224,y,u+1.545,Y)
    cut(u-1.505,turn+1.67,u-1.224,Y)
    cut(u-1.224,Y,u+1.536,Y+.231)
    cut(u-1.224,y,u+1.224,y+.242,2.477)
    for(const v of [.177,.873])practical(u+.944*sign,y+(Y-y)*v,1.188,.267)
    a.rotated={x:X(u),y,d:Y-y}
  }else{
    cut(finish+1.28,turn+1.26,end+lane,turn+1.67)
    if(end-finish>3.328&&fit()<.82){
      a.hatch={x:X(end),y:turn+1.26}
      reserve(c,X(end),turn+1.075,1.959,.373,.724,1.47,false)
      practical(end,turn+.651,1.22,.215)
    }
  }
  function enter(){
    a.separate=other&&!c.recognized&&r()<.741
    if(!a.separate)return false
    go(-.057,2.749,1.212)
    go(gallery,2.749,1.334)
    go(gallery,dead-3.8,1.256)
    return true
  }
  function leave(){
    const wake=route.length(X(cross),fork)
    go(cross,fork,1.39)
    if(outer===cross)go(cross+.04,(fork+turn)*.5)
    else{
      if(a.work.live){
        const {x,y,loading}=a.work
        c.background=activity(loading?'chainSet':'boltDrop',x,y-.163,1.224,sign,
          wake+(loading?-.667:.318)+fit()*1.173,1.694)
      }
      go(cross,first,1.293)
      go(outer,first,1.313)
      if(fold){
        go(outer,last,1.326)
        go(end,last,1.361)
      }
    }
    go(end-.063,turn,1.399)
    go(finish,turn,1.179)
    go(finish,depth-2.278)
    light(cross,first-.431,.61)
    light(end,turn-2.017,.788)
    light((end+finish)*.5,turn-.09,.52)
    light(finish,(turn+depth)*.5,.87)
  }
  return {enter,leave}
}

// At the end of one court the floor carries on up the left wall. Build
// the door, wired panes, kick plates, rail, skirting and ceiling troffers
// in the turned frame so the whole bay reads as one rotated passage.
function rotated(api,a){
  const {x,y,d}=a.rotated,t=fixture(api,x,y,0),{block,rod}=t
  const blue=[.181,.312,.362],smoke=[.033,.079,.084]
  api.face([x-1.218,y,.011],[0,d,0],[0,0,2.464],[1,0,0],1,.247)
  api.face([x+1.218,y,.011],[0,d,0],[0,0,2.464],[-1,0,0],2,.247)
  api.face([x-1.218,y,2.465],[2.436,0,0],[0,d,0],[0,0,-1],0,.25)
  api.face([x-1.218,y,.012],[2.436,0,0],[0,d,0],[0,0,1],0,.25)
  for(const z of [.018,2.361])block(-1.196,d*.5,z,.042,d,.099,ink)
  for(const k of sides){
    const z=1.233+.464*k
    block(-.19,d-.066,z-.462,2.046,.129,.923,ink)
    block(-.19,d-.124,z-.451,2.014,.077,.902,blue)
    block(-1.049,d-.172,z-.397,.231,.019,.794,zinc)
    block(.371,d-.163,z-.181,.551,.041,.362,rubber)
    block(.371,d-.193,z-.163,.512,.031,.326,smoke)
    for(let i=-6;i<=6;i++)rod([.13,d-.211,z+.024*i],[.616,d-.211,z+.024*i],.0036,silver)
    rod([-.284,d-.267,z-.336],[-.284,d-.267,z+.336],.034,silver)
    for(const j of sides)rod([-.284,d-.266,z+.313*j],[-.284,d-.142,z+.313*j],.028,zinc)
    block(-.19,d-.091,z+.456*k-.036,2.128,.168,.072,ink)
  }
  block(.883,d-.093,.24,.086,.165,1.989,ink)
  block(1.055,d-.149,.911,.207,.196,.633,ink)
  block(1.049,d-.259,.919,.171,.025,.621,tint(red,3.67),21)
  for(let i=0;i<3;i++){
    const v=d*(.177+i*.348)
    block(1.187,v,.692,.062,.61,1.066,rubber)
    for(const k of [-1,0,1])block(1.126,v+.155*k,.73,.027,.077,.99,tint(a.order.tube,i===1?.193:1.885),21)
    for(let j=0;j<7;j++)block(1.103,v,.709+j*.163,.021,.562,.02,ceramic)
  }
}

export function buildFireLanes(room,api){
  const c=room.custom,a=c.lanes,{order}=a
  const {paint}=order
  if(a.station){
    const {x,y,service}=a.station,t=fixture(api,x,y,0)
    if(service)staffHatch(t,order,order.office)
    else tubeReceiver(t,order,false)
  }
  if(a.counter){
    const {x,y,side}=a.counter
    const t=side?fixture(api,x,y,0,0,side):fixture(api,x,y,0)
    staffHatch(t,order,order.store,false)
  }
  if(a.hatch)staffHatch(fixture(api,a.hatch.x,a.hatch.y,0),order,order.office)
  for(const {h,y} of a.gates||[]){
    const t=fixture(api,room.entry,y,0),w=c.width
    t.block(0,.122,h-.033,w*2,.257,.069,paint)
    for(const s of sides){
      t.block(s*(w-.036),.119,0,.074,.253,h,paint)
      t.block(s*(w-.049),.126,.04,.074,.292,.293,zinc)
      t.block(.32*s,-.054,h+.029,.127,.096,.061,zinc)
    }
    enamel(t,0,-.074,h+.178,1.047,.236,ink,order.number)
  }
  if(a.work){
    const {x,y,loading,live}=a.work,t=fixture(api,x,y,0)
    if(loading){
      blind(t,1.919,0,2.068,paint,live)
      pallet(api,room.profile,order,x,y+.743,0,room.profile.seed)
      t.rod([-.831,.684,1.999],[.831,.684,1.999],.028,tint(order.tube,1.317),21,12)
      enamel(t,0,-.039,2.487,1.844,.231,ink,order.store)
      t.shadow(0,0,0,2.311,.511)
    }else tubeReceiver(t,order,live)
  }
  if(a.rotated)rotated(api,a)
}
