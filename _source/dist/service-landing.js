import {postKit} from './post-kit.js'
import {postRoll} from './post-plan.js'
import {activity,enamel,reserve,serviceOrder,tubeReceiver} from './service-kit.js'

const {fixture,ink,ceramic,silver,zinc,rubber,red,tint,sides}=postKit

// The upper passage, the descending well and the lower walk are chosen
// separately. Keep the ports between wings in the same part of the building.
// This lets the well move several metres without moving a later encounter.
export function landingOrder(p,entry,sign,flight,span,W){
  const r=postRoll(p.seed^0x358e4bf1)
  const shift=Math.min(W+entry*sign-1.566,2.9+r()*(2.14+1.84*p.complexity))
  const roll=r(),open=shift>2.42&&roll<.742
  const side=open?shift:0,run=span+side
  const turn=Math.min(flight.top-.71,4.413+.97*r())
  const hall=open?(roll<.321?'transfer':roll<.556?'crossing':'office'):'straight'
  const other=1.673+.994*r()
  const lateral=r(),crossing=run>8.81&&lateral<.412?'returns':run>6.305&&lateral<.799?'island':'passage'
  return {x:entry-side*sign,span:run,turn,hall,crossing,other,side,
    inverted:r()<.25*p.weirdness+.68*p.decoherence,
    capsule:r()<.41+.36*p.weirdness,seed:p.seed,order:serviceOrder(p)}
}

export function approach(c,wall,entry,sign,route,flight){
  const {x,side,other,turn,hall}=c
  if(!side)return
  const edge=x-sign*(flight.width*.5+.274),end=entry+sign*other
  wall(edge,.11,edge-sign*.221,turn)
  wall(end,.11,end+sign*.21,turn)
  for(const [a,b] of [[edge,entry-sign*1.41],[entry+sign*1.41,end]])wall(a,.27,b,.457)
  wall(entry-1.41,.27,entry+1.41,.457,2.295,2.76)
  // The door opens onto a short side gallery. A tongue of wall on the
  // inside makes the second door invisible until the last turn.
  const y=turn-1.646
  if(hall==='crossing'&&side>3.64){
    const u=entry-sign*1.516
    wall(u,.457,u-sign*.255,y-.75)
  }
  route.via(entry,y,1.34)
  route.via(x,y,1.36)
}

export function lowerHall(c,custom,entry,exit,sign,route,cut,fixture,turn,rear,front,F){
  const {span,x,hall,side,crossing,order}=c
  const X=u=>x+u*sign
  const go=(u,y,r)=>route.via(X(u),y,r)
  const practical=(a,y,z,power,color)=>custom.practicals.push([a,y,z,power,...color,.389,.072])
  custom.walkMargin=.284
  if(side){
    fixture(entry,c.turn-1.904,.618)
    const transfer=hall==='transfer',middle=entry+sign*.106
    if(transfer){
      reserve(custom,middle,c.turn-.302,.88,.604,.202,1.846)
      practical(middle,c.turn-.804,2.285,.139,order.tube)
      if(c.capsule)custom.background=activity('boltDrop',middle,c.turn-.414,1.249,sign,.88,1.514)
    }else{
      practical(middle,c.turn-.614,2.058,.159,order.tube)
      reserve(custom,middle,c.turn-.188,1.94,.376,0,2.156)
    }
  }
  // The full-depth locker fronts are part of the walk survey.
  const width=custom.flights[0].width
  reserve(custom,(x+exit)*.5+sign*width*.5,rear+.242,span,.484,F,2.032)
  if(crossing==='returns'){
    const a=2.963,b=span-2.763,mid=(a+b)*.5
    // Opposed leaves leave real alternate circulation between them.
    cut(X(a-.108),turn-.823,X(a+.108),front-.152)
    cut(X(b-.108),rear+.518,X(b+.108),turn-.327)
    go(1.397,turn-.093,.964)
    go(1.716,turn-1.923,1.109)
    go(mid,turn-1.923,1.137)
    go(mid,front-.965,1.089)
    go(span-1.262,front-.965,1.13)
    go(span,front+.441,1.179)
    c.leaves=[{u:a,y:turn-.823,Y:front-.152},{u:b,y:rear+.518,Y:turn-.327}]
    fixture(X(a),turn-1.868,.684)
    fixture(X(b),front-.993,.734)
  }else if(crossing==='island'){
    const w=Math.min(3.887,span-4.491),x=X(span*.5)
    const y=turn+.226
    c.island={x,y,w}
    reserve(custom,x,y,w+.066,1.161,F,1.988)
    go(1.396,turn-.246,.981)
    go(1.738,turn-1.699,1.159)
    go(span-1.573,turn-1.699,1.184)
    go(span,turn+.07,1.207)
    fixture(X(span*.5),turn-1.705,.696)
    practical(x,y-.687,F+2.123,.081,order.tube)
  }else{
    go(span*.614,turn-.644,.913)
    go(span,turn,1.26)
    // An air line arrives on the far landing just as the walker turns
    // away from the indicator. A missed car has no effect on this clock.
    if(!side&&span>=5.381){
      const U=span-1.632
      const x=X(U),y=rear+.556
      c.line={x,y}
      reserve(custom,x,y+.287,.923,.749,F,2.19,false)
      practical(x,y+.706,F+2.217,.166,order.tube)
      if(c.capsule)custom.background=activity('boltDrop',x,y+.398,F+1.287,sign,turn+.54)
    }
  }
}

// A pass hatch, built in front of a solid return. The striped roller,
// card holder and tray are independent of the old landing and lift motor.
export function staffHatch(t,order,name,lit=true){
  const {block,rod}=t
  const c=order.paint
  t.noteShadow(0,-.013,1.469,2.033,1.624)
  block(0,-.126,.741,1.834,.229,1.424,c,835,0,8)
  block(0,-.246,.812,1.684,.031,1.074,ink,840)
  block(0,-.181,.857,1.927,.329,.074,ceramic,837)
  const h=lit?1.197:.931
  for(let i=0;i<10;i++){
    const z=h+(1.926-h)*i/10
    block(0,-.282,z,1.652,.031,(1.926-h)/10-.006,tint(c,.87+.076*Math.sin(i*3.271)))
  }
  for(const k of sides)block(.839*k,-.284,.929,.049,.097,1.027,silver,836)
  block(0,-.281,h-.039,1.681,.098,.039,zinc,836)
  if(lit){
    rod([-.738,-.288,h-.067],[.738,-.288,h-.067],.014,tint(order.tube,1.431),21)
    block(-.217,-.297,.931,.325,.073,.064,ceramic,841)
    block(-.217,-.343,.953,.181,.009,.011,red)
  }
  enamel(t,0,-.266,2.033,1.694,.226,ink,name)
}

function workIsland(t,c){
  const {block,rod,shadow}=t
  const {island:{w},order:{paint,tube}}=c
  shadow(0,0,0,w+.494,1.67,.506)
  block(0,0,.039,w-.113,.819,.088,ink)
  block(0,0,.127,w,.915,.731,paint)
  block(0,0,.858,w+.058,1.058,.071,tint(ceramic,.791),837)
  const n=Math.max(2,Math.floor(w/.582))
  for(let i=0;i<n;i++){
    const width=w/n,x=(i+.5)*width-w/2
    for(const z of [.161,.499]){
      block(x,-.47,z,width-.023,.033,.316,tint(paint,.771+.214*Math.cos(i)))
      rod([x-.132,-.52,z+.237],[x+.132,-.52,z+.237],.013,silver)
      for(const k of sides)rod([x+k*.131,-.52,z+.237],[x+k*.131,-.482,z+.237],.012,zinc)
    }
    block(x,-.193,.929,width-.021,.436,.267,ink,840)
    block(x,-.231,1.183,width-.036,.387,.096,tint(paint,1.517))
    block(x,-.427,1.201,.198,.016,.047,ceramic,842)
  }
  block(0,.153,.929,w,.167,.925,paint)
  block(0,-.02,1.842,w,.511,.086,ink)
  rod([-w*.416,-.211,1.797],[w*.416,-.211,1.797],.026,tint(tube,1.389),21,10)
  enamel(t,0,.042,1.552,w*.838,.256,ink,c.order.office)
}

function wrongStair(api,c,turn,sign,F){
  // A flight copied against the ceiling. The lower rail hangs freely
  // above the landing, ending blind over the tiled aisle.
  const y=turn-.576
  const count=Math.floor(Math.min(11,(c.span-1.32)/.31,(2.741-F-.708-2.18)/.142))
  const t=fixture(api,c.x+sign*.944,y,2.741,sign)
  const {block,rod}=t,paint=c.order.paint
  for(let i=0;i<count;i++){
    const h=(i+1)*.142,x=i*.31
    block(x,0,-h,.311,1.553,h,ceramic,837,0,32)
    block(x+.128,0,-h-.022,.061,1.562,.036,paint)
    if(i%3===0)for(const k of sides)rod([x,k*.625,-h],[x,k*.625,-h-.707],.023,paint,835)
  }
  for(const k of sides){
    const a=[0,k*.625,-.849],b=[(count-1)*.31,k*.625,-count*.142-.707]
    rod(a,b,.039,paint,835,12)
    rod(b,[b[0],b[1],b[2]+.711],.024,zinc)
    rod([0,k*.625,-.374],[b[0],b[1],b[2]+.475],.022,silver)
  }
}

export function dressServiceLanding(room,api){
  const {landing:c,sign,turn,focal}=room.custom
  const {hall,order,side}=c,F=focal.floorZ
  const {entry}=room
  if(side){
    const t=fixture(api,entry+sign*.106,c.turn,0)
    if(hall==='transfer'){
      tubeReceiver(t,order,c.capsule)
      enamel(t,-.823*sign,-.046,1.604,.627,.246,order.paint,order.office)
    }else staffHatch(t,order,hall==='crossing'?order.office:'NIGHT OFFICE',hall==='office')
    // Repeat the colour along the wall around the blind corner.
    const end=entry+sign*c.other
    const a=fixture(api,end,c.turn*.5,0,0,-sign)
    for(const z of [.153,.834])a.block(0,-.051,z,c.turn-.263,.073,.137,order.paint)
    enamel(a,0,-.029,1.649,1.578,.292,order.paint,'STAIRS  B1')
  }
  if(c.line){
    const {x,y}=c.line
    tubeReceiver(fixture(api,x,y,F,-1),order,c.capsule,2.75-F)
  }
  if(c.island)workIsland(fixture(api,c.island.x,c.island.y,F),c)
  for(const q of c.leaves||[]){
    const x=c.x+sign*q.u,y=(q.y+q.Y)*.5
    const t=fixture(api,x-sign*.11,y,F,0,sign*-1)
    const d=q.Y-q.y
    t.block(0,-.039,.051,d+.044,.071,.168,rubber)
    t.block(0,-.022,1.251,d+.017,.051,.591,order.paint)
    enamel(t,0,-.051,1.549,d*.828,.359,ink,q===c.leaves[0]?order.store:order.office)
    for(const k of sides)t.block((d/2-.022)*k,-.058,.05,.058,.072,2.311,zinc,836)
  }
  if(c.inverted)wrongStair(api,c,turn,sign,F)
}
