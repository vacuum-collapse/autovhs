// Alternate tenants. Keep the underlying renovation gradient independent
// of their appointments. A narrow service room can occupy the same bay as
// the former drawing room while carrying a very different light plan.
import {domesticSeed} from './domestic.js'

const {min,max,floor}=Math

export function divideLease(A,p){
  if(!A.mode)return
  const r=domesticSeed(A.seed^0x7f3531)
  const uses=['atelier','sleep','pantry','winter','family','parlour']
  let office=true,passages=0
  for(const q of A.rooms){
    if(q.narrow){
      q.use='passage'
      q.corridor=passages++
    }else if(q.office&&office){
      q.use='office'
      office=false
    }else{
      const k=floor(r()*uses.length)
      q.use=uses.splice(k,1)[0]||'family'
      q.office=false
    }
    const calm=q.use==='sleep'||q.use==='passage'||q.use==='pantry'
    const plain=!q.paris||calm&&r()<.714
    if(p.material==='auto'&&plain&&q.finish!=='yellow'&&r()<.457)
      q.finish=r()<.492?'paint':q.paris?'silk':r()>.521?'trellis':'sprig'
    if(q.use==='winter'&&p.material==='auto'&&!q.paris)q.finish='paint'
    // Mount a second fitting in long galleries. A hanging basket
    // always has the entire ceiling rose to itself.
    q.twin=(q.use==='passage'||q.use==='atelier'||q.use==='pantry')&&
      max(q.x1-q.x0,q.y1-q.y0)>6.391
    if(q.twin||q.use==='passage'||q.use==='pantry')
      q.lighting=r()<.257&&q.h>2.65?'enamel':'plafond'
    else if(q.use==='sleep'&&q.h>2.57)q.lighting='paper'
  }
}

// Draw from the same shelf, pier, armchair and pile reservations used by
// the ordinary occupant. The divider sits well forward of a wall. It can
// leave one usable aisle on each side, even when it carries a whole door.
export function fitLease(custom,q,p,tools){
  if(!q.use)return
  const {clear,fit,tilt,local,fits,place}=tools
  const r=domesticSeed(q.seed^0x9fe0d13)
  const {occluders,apartment:A}=custom
  const loose=q.density>.055
  const twist=.281*p.weirdness+.367*p.decoherence
  const divider=loose&&!q.narrow&&q.use!=='office'&&r()<twist+.193*p.complexity
  const type=q.use
  if(loose){
    let object,shape=type
    if(type==='passage')shape=['bins','radiator','china'][(q.corridor+A.home.day)%3]
    if(type==='pantry')shape='china'
    if(type==='atelier')object=fit(shape,clear,1.946,1.276,1.249)||fit(shape,clear,1.826,1.19,.695)
    if(type==='sleep')object=fit(shape,clear,2.273,1.166,.703)
    if(type==='winter')object=fit(shape,clear,2.191,1.171,1.176)||fit(shape,clear,2.191,1.171,.682)
    if(shape==='china')object=fit(shape,clear,1.671,.562,.364)
    if(shape==='bins')object=fit(shape,clear,1.356,.774,.493)
    if(shape==='radiator')object=fit(shape,clear,1.703,.371,.211)
    if(!object&&['atelier','sleep','winter','pantry','passage'].includes(type)){
      shape='bins'
      object=fit(shape,clear,1.356,.774,.493)
    }
    if(object){
      const a=object
      const height={atelier:1.931,winter:1.312,sleep:1.148,china:1.932,radiator:.919,bins:.673}[shape]
      q.stock={...a,type:shape,h:height}
      const f=q.faces[a.wall]
      const face=(w,b,d,z,Z)=>occluders.push([tilt(f,a.u,a.d+d),w,b,z,Z])
      if(shape==='atelier')face(.856,.078,-.196,.84,1.684)
      if(shape==='winter')face(1.758,.481,0,.607,.681)
      if(shape==='sleep')face(1.966,.909,0,.231,.586)
      if(shape==='china')face(1.512,.417,0,.047,1.918)
      if(shape==='bins')face(1.208,.521,0,.023,.379)
      if(shape==='radiator')face(1.416,.116,0,.192,.849)
    }
  }
  if(!divider)return
  const requested=r()<twist?'door':'screen'
  const moving=requested==='door'&&r()<.743
  const w=requested==='door'?1.738:2.566,b=moving?1.728:requested==='door'?.568:.827
  for(const f of clear){
    // No divider beneath a chandelier. From its lowest crystal leave
    // a head's breadth of air even in a short room with a high screen.
    const n=max(1,floor(f.w/1.696))
    const offset=r()<.5?1:-1
    for(const depth of [2.171,1.593,2.881])for(let i=0;i<n;i++){
      const u=offset*(i-n*.5+.5)*(f.w-.412)/n
      const box=local(f,u,depth,w,b)
      if(!fits(box,.126,.976))continue
      const [x,y,X,Y]=box
      if([q.fixture,q.second].some(a=>a&&a.x>x-.822&&a.x<X+.822&&a.y>y-.822&&a.y<Y+.822))continue
      const a=place('divider',f,u,depth,w,b)
      if(!a)continue
      const h=requested==='door'?min(2.42,q.h-.034):min(2.017,q.h-.23)
      q.divider={...a,type:requested,h,moving,view:!moving&&requested==='door'&&r()<.511}
      if(!moving&&!q.divider.view)occluders.push([a,w-.173,.081,.086,h-.092])
      return
    }
  }
}
