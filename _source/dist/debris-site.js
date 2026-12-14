// The same reserved floor can be dressed differently on each copy
// of a room. Last check the physical footprint against both the plan
// and the shoulder line used by the walker. All metres are room-local.
import {at} from './plan.js'
import {flightLine} from './flight-path.js'
import {walkingLine} from './footpath.js'
import {lotBed} from './lot-fit.js'
const {abs,min,max,ceil}=Math
const radii={chair:.431,files:.666,desk:.961,monitor:.592,cart:.619,dolly:.716,
  sideboard:.994,lockers:.872,boxes:.848,copier:.94,door:1.027,fan:.41}

export function debrisSites(room){
  const {walls,props,length}=room
  const path=[]
  const count=ceil(length/.14),shift=walkingLine(room)||at
  const run=flightLine(room)||at
  for(let i=0;i<=count;i++){
    const s=length*i/count
    const [x,y]=at(room,s),[a,b]=shift(room,s)
    const [u,v]=run(room,s)
    path.push([min(x,a,u)-.421,min(y,b,v)-.421,max(x,a,u)+.421,max(y,b,v)+.421])
  }
  const points=props.filter(p=>!p.upside).map(p=>[p.x,p.y,p.radius??radii[p.type]??.462])
  if(room.cable){
    const c=room.cable
    points.push([c.X,c.Y,.453])
    for(let d=-c.left;d<=c.right;d+=.215)points.push([c.x+d*c.u,c.y+d*c.v,.179])
  }
  const placed=[]
  return patch=>{
    const {polygon,z=0,height=.34}=patch
    if(!Array.isArray(polygon)||polygon.length<3||height<.004)return
    let x=Infinity,y=Infinity,X=-Infinity,Y=-Infinity
    for(const [a,b] of polygon){
      x=min(x,a);y=min(y,b);X=max(X,a);Y=max(Y,b)
    }
    const w=X-x,d=Y-y
    if(!(w>.02&&d>.02&&Number.isFinite(w+d)))return
    const near=([a,b,A,B])=>x<A&&X>a&&y<B&&Y>b
    const blocked=[...path.filter(near),...(patch.blocked||[]),...placed.filter(near)]
    for(const p of walls)if(p.z<z+height&&p.Z>z+.002){
      const box=[p.x-.006,p.y-.006,p.X+.006,p.Y+.006]
      if(near(box))blocked.push(box)
    }
    const caution=points.filter(([a,b,r])=>near([a-r,b-r,a+r,b+r]))
    const check=q=>{
      for(const [a,b,r] of caution){
        if(max(q.x-a,a-q.X,0)**2+max(q.y-b,b-q.Y,0)**2<(r+.033)**2)return false
      }
      return true
    }
    const bed=lotBed({polygon,height,blocked,check})
    const done=()=>{
      for(const q of bed.stack)placed.push([q.x-.005,q.y-.005,q.X+.005,q.Y+.005])
    }
    // Whole stations use rectangular reservations. Test the same
    // shoulders, props and existing debris as a falling rigid body.
    function vacant(q){
      if(q.x<x||q.y<y||q.X>X||q.Y>Y||q.x>=q.X||q.y>=q.Y)return false
      for(const b of blocked)if(b[0]<q.X&&b[2]>q.x&&b[1]<q.Y&&b[3]>q.y)return false
      return check(q)
    }
    function occupy(q){
      if(!vacant(q))return false
      const box=[q.x,q.y,q.X,q.Y]
      blocked.push(box);placed.push(box)
      return true
    }
    return {bed,done,vacant,occupy,width:w,depth:d,x,y,X,Y,z,mid:[.5*(x+X),.5*(y+Y)]}
  }
}
