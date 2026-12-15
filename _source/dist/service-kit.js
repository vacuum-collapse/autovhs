import {postKit} from './post-kit.js'
import {postRoll} from './post-plan.js'
import {roundPath} from './plan.js'

const {fixture,front,ink,red,ceramic,rubber,silver,zinc,paper,gold,brass,tint,sides}=postKit

// Departments keep their paint, under-counter fittings and transfer number
// through the wing. A borrowed fitting doesn't affect the floorplan dice.
const depots=[
  ['TRANSFERS','PARCELS',[.437,.067,.041],[1.41,.844,.42]],
  ['COLD STORE','CHILLERS',[.052,.246,.227],[.654,1.087,1.29]],
  ['LINEN','SOUTH WASH',[.161,.232,.364],[.844,1.014,1.272]],
  ['WORKS','PUMP ROOM',[.483,.271,.063],[1.29,1.038,.643]]
]
export function serviceOrder(p){
  const r=postRoll(p.seed^0x352e197c)
  const source=p.edition??(p.family%4)
  const edition=r()<p.mixedness*.52?(source+1+Math.floor(3*r()))%4:source
  const [office,store,paint,tube]=depots[edition]
  return {edition,office,store,paint,tube,number:17+(p.family>>>5)%28}
}

// Measure along the same rounded corners used by the walker. The wake is
// independent of zoom, heading and pace. A runner can miss the whole thing.
export function serviceRoute(entry,node){
  const points=[[entry,0]]
  function via(x,y,r){
    points.push([x,y,r])
    node(x,y,r)
  }
  function length(x,y){
    return roundPath([...points,[x,y]]).length
  }
  return {via,length}
}
export function activity(kind,x,y,z,sign,trigger,level=1.36){
  return {kind,x,y,z,sign,trigger:Math.max(.66,trigger),span:3.78,level}
}

// A local fixture faces -Y. Register the whole swept footprint, including
// any projecting nose or handle, for both normal and running lines.
export function reserve(c,x,y,w,d,z=0,h=1.98,solid=true){
  const blocks=c.walkBlocks??=[]
  blocks.push({x:x-.5*w,y:y-.5*d,X:x+.5*w,Y:y+.5*d,z,Z:z+h})
  if(solid)(c.occluders??=[]).push([{x,y,a:0},w,d,z,z+h])
}
export function enamel(t,x,y,z,w,h,body,text,letter=paper){
  const {block,api,pt,dir}=t
  block(x,y,z-h/2,w,.033,h,ink,840,0,8)
  block(x,y-.019,z-h/2+.011,w-.023,.016,h-.022,body,835,0,8)
  for(const s of sides)t.screw(x+s*(w/2-.039),y-.027,z,.01)
  api.letter(text,pt([x,y-.029,z]),dir(front),.534*h,letter,w-.147,{tracking:.084})
}

// Replace the two UV values of a moving assembly. Preserve the lighting,
// normals and indices. Vertex motion is evaluated on the tape clock.
export function moving(t,mode,draw,param=0){
  t.api.articulate(draw,(v,i)=>{
    const m=v[i+6]
    v[i+6]=m===21?854:851
    v[i+7]=mode
    v[i+8]=typeof param==='function'?param(v,i):param
  })
}

// A pneumatic tube receiver. The red capsule starts inside the opaque feed,
// falls through the window and comes to rest on a rubber-faced spring pad.
// The lamp belongs to the lower interlock. It can stay on after the stop.
export function tubeReceiver(t,order,live,top=2.74){
  const {block,rod,cylinder,face}=t,{paint,number}=order
  t.noteShadow(0,-.013,1.334,1.012,1.576)
  block(0,-.106,.598,.833,.209,1.415,paint,835,.037)
  block(0,-.213,.661,.721,.021,1.261,ceramic,835,0,8)
  block(-.153,-.235,.932,.353,.071,.891,ink,840)
  block(-.153,-.273,.957,.298,.012,.834,[.139,.224,.23],840,0,8)
  const X=-.153,Y=-.399
  for(const k of sides){
    rod([X+k*.134,Y-.071,.987],[X+k*.134,Y-.071,1.884],.012,silver)
    rod([k*.367,-.121,.588],[k*.367,-.121,.233],.027,zinc)
    rod([k*.367,-.121,.233],[k*.367,0,.233],.027,zinc)
    for(const z of [.697,1.881])t.screw(k*.321,-.225,z)
  }
  cylinder([X,Y,1.739],[X,Y,top],.15,tint(paint,.82),835,16)
  for(const z of [1.761,2.073,top-.073])
    cylinder([X,Y,z],[X,Y,z+.048],.162,zinc,836,16)
  for(const [z,r,h,c] of [[.881,.169,.049,paint],[.93,.137,.036,zinc],[.966,.124,.038,rubber]])
    cylinder([X,Y,z],[X,Y,z+h],r,c,835,16)
  block(X,Y+.112,.853,.323,.269,.063,paint)
  const sleeve=()=>{
    cylinder([X,Y,1.036],[X,Y,1.265],.093,[.81,.039,.018],835,16)
    for(const z of [1.004,1.266])cylinder([X,Y,z],[X,Y,z+.033],.111,rubber,840,16)
    for(const z of [1.042,1.219,1.243])rod([X,Y,z],[X,Y,z+.014],.095,brass,836,16)
    face([X-.047,Y-.095,1.107],[.094,0,0],[0,0,.062],front,paper,842)
  }
  // 1.004 + .902 clears the throat. The delivery cannot stick out above
  // a shallow ceiling even where the building loses a storey.
  if(live)moving(t,1,sleeve)
  else sleeve()
  block(.186,-.233,1.248,.229,.067,.245,paint,835,.012)
  for(const [z,r,c] of [[1.375,.071,ink],[1.375,.056,zinc],[1.375,.039,rubber]])
    cylinder([.188,-.263,z],[.188,-.295+r*.32,z],r,c,835,12)
  const lamp=()=>block(.187,-.247,1.61,.192,.044,.089,[.243,1.275,.326],21)
  if(live)moving(t,1,lamp)
  else lamp()
  enamel(t,.186,-.249,1.079,.287,.148,ink,number)
  for(let i=0;i<5;i++)block(.181,-.226,.831+.025*i,.207,.007,.012,ink,840)
  rod([.277,-.089,1.943],[.277,-.089,top],.019,brass)
  block(.277,-.061,top-.157,.126,.118,.123,zinc)
}

// Loading curtains roll up behind the hood. A coasting motor makes the
// intervals between the last links longer. Keep the final crack of light.
export function blind(t,w,z,h,paint,live=false){
  const {block,rod}=t
  for(const side of sides){
    block(side*(w*.5+.03),0,z,.113,.132,h+.087,zinc,836)
    block(side*(w*.5-.014),-.076,z,.016,.029,h,rubber,840)
  }
  const shade=()=>{
    const rows=Math.ceil((h-.078)/.118),pitch=(h-.078)/rows
    for(let i=0;i<rows;i++){
      const Z=z+.078+pitch*i
      t.face([-w/2,-.01,Z],[w,0,0],[0,.033,pitch-.021],front,tint(paint,.943+.097*Math.cos(i*3.86)))
      t.face([-w/2,.023,Z+pitch-.021],[w,0,0],[0,-.033,.021],[0,-.538,-.843],tint(paint,.543))
    }
    block(0,0,z+.009,w,.117,.072,ink,840)
    block(0,-.064,z+.018,w,.017,.041,zinc,836)
    for(const s of sides)block(s*w*.35,-.068,z+.012,.196,.019,.055,gold)
  }
  if(live)moving(t,2,shade,(v,i)=>t.pt([0,0,z+h])[2]-v[i+2])
  else shade()
  block(0,-.035,z+h-.03,w+.345,.398,.299,paint,835,.024)
  rod([-w*.5,-.206,z+h-.006],[w*.5,-.206,z+h-.006],.032,rubber,840)
  const lamp=()=>block(w*.378,-.238,z+h+.067,.199,.027,.077,[1.831,.414,.088],21)
  if(live)moving(t,2,lamp)
  else lamp()
}

// Wooden battens, fork openings, staggered layers and crimped plastic bands.
// No decals from another room's print sheet are required.
export function pallet(api,p,order,x,y,z,key,dx=1){
  const r=postRoll(key),t=fixture(api,x,y,z,dx)
  const {block,shadow}=t,timber=[.436,.283,.143]
  shadow(0,0,0,1.53,1.32,.481)
  for(const i of [-.54,0,.54]){
    block(i,0,.001,.12,.941,.026,timber,837)
    for(const j of [-.41,0,.41])block(i,j,.027,.116,.118,.082,timber,837)
  }
  for(let i=-2;i<=2;i++)block(0,i*.205,.109,1.19,.166,.026,timber,837)
  const count=1+Math.floor((1.37+r()*1.749)*p.clutter)
  let h=.135
  for(let j=0;j<count;j++){
    const height=.295+r()*.115
    for(const side of sides){
      const X=.283*side
      const color=order.edition===2?tint(ceramic,.79+r()*.29):tint([.593,.377,.188],.73+.54*r())
      block(X,0,h,.558,.819,height,color,842,0,16)
      block(X,0,h+height-.049,.566,.831,.05,tint(color,.856),842,0,16)
      block(X,-.414,h+.076,.211,.009,.097,paper,842)
      block(X+.012,-.42,h+.142,.14,.006,.008,ink,840)
      block(X-.038,-.42,h+.114,.043,.006,.012,red)
      for(const sign of sides)block(X+sign*.15,0,h,.018,.836,height+.002,tint(order.paint,.68))
    }
    h+=height+.003
  }
}
