import {washPrint} from './wash-print.js'
const metal=[.207,.229,.202],enamel=[.079,.187,.184],ink=[.024,.029,.028],paper=[.824,.741,.61]
const front=[0,-1,0],up=[0,0,1]
const tint=(l,c)=>{
  const rgb=l.map((v,i)=>c[i]*v);rgb.banks=l.banks
  return rgb
}
// Each sign is in its own pressed channel with a narrow shadow gap.
// Posters have two trims and an unglazed print. Locations are measured
// from wall surfaces, including those on the return behind the glazing.
export function display(api,key,x,y,z,n,w,h,poster=false){
  const [a,b]=n,ux=-b,uy=a
  const p=(u,v,t)=>[x+ux*u+v*a,y+uy*u+v*b,z+t]
  const light=api.light(...p(0,.068,0),n)
  const slab=(u,v,t,W,D,H,c,m=40)=>{
    const [X,Y,Z]=p(u,v,t)
    const A=(a?D:W)*.5,B=(b?D:W)*.5
    api.box(X-A,Y-B,Z-H*.5,X+A,Y+B,Z+H*.5,m,3,tint(light,c))
  }
  slab(0,.006,0,w-.017,.014,h-.024,ink,20)
  slab(0,.017,0,w+.011,.012,h+.009,poster?paper:enamel)
  for(const s of [-1,1]){
    slab(0,.023,s*(h*.5+.002),w+.025,.018,.012,metal,43)
    if(!poster)slab(s*(w*.5+.005),.023,0,.009,.018,h+.012,metal,43)
  }
  washPrint(api,key,p(-w*.5,.024,-h*.5),w,h,n,light,poster?600:601)
  if(!poster)for(const e of [-1,1])for(const s of [-1,1]){
    const center=e*(w*.5-.023),t=s*(h*.5-.024)
    api.tube(p(center,.023,t),p(center,.026,t),.006,43,tint(light,metal),8)
    slab(center,.026,t,.008,.003,.006,metal,43)
  }
}

export function servicePrint(room,api){
  const {sign,source:[c],bins}=room.custom,X=u=>c+u*sign
  const onWall=(x,b,z,key,w,h)=>display(api,key,x,b,z,front,w,h,h>.53)
  onWall(c,22.399,2.489,'washLinen',1.33,.3325)
  onWall(c,3.54,2.473,'washUsed',1.22,.305)
  onWall(c,13.89,2.459,'washMaker',1.32,.219)
  for(const s of [-1,1]){
    const dir=-s*sign
    onWall(X(s*5.49),22.399,1.79,dir<0?'washLeft':'washRight',.967,.242)
    onWall(X(3.256*s),22.399,1.782,s===1?'washHouse':'washSort',.67,1.006)
    // The safe-use notice faces the walk past the end washer. A soap
    // advertisement survives on the opposite side of the glass wall.
    const n=[-s*sign,0,0]
    display(api,s<0?'washSafe':'washTrade',X(s*6.94),s<0?12.17:9.11,1.781,n,.801,1.202,true)
    display(api,s<0?'washFold':'washClean',X(s*6.94),16.6,1.74,n,.98,.245)
  }
  for(const [a,b] of bins){
    // A stitched identification strip sits on the webbing, bridging
    // the two rails. The brass tabs pin the ends straight.
    const l=api.light(a,b-.48,.814,front)
    api.box(a-.214,b-.398,.775,a+.214,b-.383,.861,30,1,tint(l,enamel))
    washPrint(api,'washStripe',[a-.201,b-.399,.785],.402,.066,front,l)
    for(const s of [-1,1])api.box(a+.208*s-.006,b-.399,.772,a+.208*s+.006,b-.34,.863,43,2,tint(l,metal))
  }
}

// The carton net wraps all four faces. The heat-sealed top is folded
// over a flap. Stock may be turned on the shelf to show the dose table.
export function carton(api,key,x,y,z,w,h,turn,side=false){
  const cs=Math.cos(turn),sn=Math.sin(turn),d=.57*w
  const p=([u,v,t])=>[x+u*cs-v*sn,y+u*sn+v*cs,z+t]
  const n=([u,v,t])=>[u*cs-v*sn,u*sn+v*cs,t]
  const light=(v,q,c)=>tint(api.light(...p(q),n(v)),c)
  const l=light(up,[0,0,h],paper)
  const sheet=(a,b,t,W,D,color)=>{
    api.face(p([a,b,t]),n([W,0,0]),n([0,D,0]),up,20,1,tint(l,color))
  }
  api.face(p([-w*.83,-d*.89,.001]),n([w*1.66,0,0]),n([0,1.78*d,0]),up,15,2,ink)
  const dye=key==='rinzo'?[.86,.782,.617]:key==='lowFoam'?[.174,.29,.238]:[.822,.801,.726]
  api.rounded([0,0,h*.5],[w*.5,d*.5,h*.5],.004,p,n,20,(v,q)=>light(v,q,dye))
  const face=(u,v,K,N,W)=>{
    const a=n(N),q=p([u,v,.005])
    const l=api.light(...p([u*.35,v*.35,h*.63]),a)
    washPrint(api,K,q,W,h-.01,a,l,600)
  }
  for(const s of [-1,1]){
    face(-s*(w*.5-.004),-s*(d*.5+.0009),(s<0)!==side?'dosePanel':key,[0,-s,0],w-.008)
    face(s*(w*.5+.0008),-s*(d*.5-.005),s>0?'dosePanel':key,[s,0,0],d-.01)
  }
  sheet(-w*.49,-d*.47,h+.001,w*.98,d*.54,dye)
  sheet(-w*.49,d*.07,h+.001,w*.98,.002,metal)
  sheet(-w*.38,-d*.29,h+.0019,w*.22,.009,metal)
  sheet(-w*.38,-d*.19,h+.002,w*.35,.004,metal)
  sheet(-w*.42,.23*d,h+.0019,w*.84,.007,enamel)
}
export function washingStock(room,api){
  // Stock and clipboard are separate from the live machine and never
  // narrow the aisle. Preserve the same brand on later visits.
  const {tables,machines,source:[,y]}=room.custom
  const stock=['fresh5','rinzo','whitener','springSoft','lowFoam']
  const unit=Math.abs(room.seed%5)
  for(let i=0;i<tables.length;i++){
    const [a,b]=tables[i]
    carton(api,stock[(unit+i)%5],a+.237,b+.101,.880,.215,.298,i?.06:-.14)
    if(i===1)carton(api,stock[(unit+3)%5],a+.385,b+.29,.880,.132,.179,-.21,true)
  }
  // One old carton was left on an idle machine after the last shift.
  const x=machines[0]
  carton(api,'fresh5',x-.21,y+.245,1.718,.249,.318,-.11)
  carton(api,'lowFoam',x+.081,y+.308,1.718,.257,.316,.171,true)
}
