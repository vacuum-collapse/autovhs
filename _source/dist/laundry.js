import {finishingLine} from './linen-plan.js'
import {finishingShop} from './linen-shop.js'
import {pipework} from './service-fit.js'
import {cleanFold} from './terry.js'
import {servicePrint,washingStock} from './wash-room.js'
import {washer} from './washer.js'
import {linenBin,foldingTable} from './linen.js'

// A dirty side, a clean return corridor behind wire glass and a common
// folding room. Only the live walker knows which way it will go.
export function planLaundry(ctx){
  const {entry,sign,r,node,wall,depth,H}=ctx
  const c=Math.max(-4.75,Math.min(4.75,entry+sign*1.43))
  const X=u=>c+sign*u
  const annex=finishingLine(ctx,c)
  const exit=annex?.exit??c
  const neck=annex?.start??depth-.22
  const suffix=annex?annex.steps:[[c,24.38],[exit,depth]]
  const panel=(a,y,b,Y,z,Z)=>wall(X(a),y,X(b),Y,z,Z)
  const approach=[[entry,0],[entry,2.1,1.1],[c,2.1,1.05],[c,4.12]]
  const path=(side,bend)=>[...approach,[c,bend,1.13],[X(side*5.49),bend,1.42],
    [X(side*5.49),18.62,2.1],[c,18.62,2.12],...suffix]
  const close=path(-1,10.36),bypass=path(1,5.63),through=path(-1,6.09)
  for(const p of close.slice(1,-1))node(...p)
  for(const s of [-1,1]){
    wall(entry+s*1.35,0,entry+s*1.56,1.04)
    panel(1.34*s,3.54,6.94*s,3.76)
    panel(6.94*s,3.54,7.14*s,22.64)
    panel(1.34*s,22.4,6.94*s,22.64)
    panel(1.34*s,22.64,1.56*s,neck)
    if(annex)wall(exit+1.34*s,annex.end,exit+1.56*s,depth-.22)
  }
  wall(Math.min(c-7.14,entry-1.56),0,Math.min(c-7.14,entry-1.56)+.16,3.54)
  wall(Math.max(c+7.14,entry+1.56)-.16,0,Math.max(c+7.14,entry+1.56),3.54)
  if(entry+1.56>c+7.14)wall(c+7.14,3.54,entry+1.56,3.76)
  if(entry-1.56<c-7.14)wall(entry-1.56,3.54,c-7.14,3.76)
  panel(-1.34,3.54,1.34,3.76,2.23,H)
  panel(-1.34,22.4,1.34,22.64,2.23,H)
  panel(-3.78,13.89,3.78,14.18)
  panel(-3.78,12.58,-3.59,13.89)
  panel(3.78,6.99,3.99,7.38)
  panel(3.78,7.38,3.99,11.86,0,.68)
  panel(3.78,7.38,3.99,11.86,2.19,H)
  panel(3.78,11.86,3.99,15.89)
  wall(exit-1.34,depth-.22,exit+1.34,depth,2.27,H)
  const machines=[-2,-1,0,1,2].map(k=>X(k*1.475))
  const bins=[[X(-2.87),8.09,true],[X(2.84),10.18,false],[X(-2.74),15.44,r()<.54],
    [X(2.62),15.44,true],[X(5.96),21.69,r()<.62]]
  const tables=[-1,1].map(s=>[X(3.31*s),21.11])
  const blocks=annex?[...annex.bounds,{x:c-3.66,X:c+3.66,y:12.295,Y:13.9,z:0,Z:1.75},
    ...tables.map(([x,y])=>({x:x-1.21,X:x+1.21,y:y-.52,Y:y+.52,z:0,Z:1.6})),
    ...bins.map(([x,y])=>({x:x-.63,X:x+.63,y:y-.45,Y:y+.45,z:0,Z:1.3}))]:null
  const lights=[[entry,1.9,.51],[c,5.25,.84],[X(-2.4),7.4,0,'dead'],[X(1.82),8.2,.53],
    [c,11.1,1.32],[X(-3.2),11.15,.59],[X(2.57),11,0,'vent'],[X(5.67),7.68,.37],
    [X(5.54),12.97,.65],[X(-5.4),13.3,.51],[X(-5.4),17.81,.59],[X(4.99),17.9,.52],
    [c,16.3,0,'vent'],[c,18.9,.83],[X(-3.36),20.55,.97],[X(3.18),20.5,.92],
    [c,23.9,.43],[exit,depth-1.62,.72]]
  const source=[c,12.48]
  const stops=[{type:'spin',x:c,y:10.06,atX:c,atY:12.38,z:.823,sign}]
  return {exit,door:2.68,custom:{type:'laundry',sign,source,lights,noAuto:true,stops,
    machines,bins,tables,close,bypass,through,annex,
    walkMargin:annex?.213:0,walkBlocks:blocks,practicals:annex?.sources}}
}
export function laundryRoute(room,memory,roundPath){
  const c=room.custom,[x,y]=c.source
  c.visit=memory
  c.silent=memory>=2
  const far=memory===1
  const points=c.silent?c.through:far?c.bypass:c.close
  Object.assign(room,roundPath(points))
  // Choose a point with a real view past the lintel. An approach can
  // traverse six lanes at the same y. Time the glance along the walk.
  const bag=c.annex?.conveyor
  c.slingAt=null
  if(bag&&!c.silent){
    const bay=c.annex.bays[bag.bay]
    let best=-.242
    for(let i=1;i<room.path.length;i++){
      const p=room.path[i-1],q=room.path[i],d=q.s-p.s
      if(q.y<bay.A+.62||p.y>bag.y-.52)continue
      for(let v=0;v<d;v+=.143){
        const x=p.x+(q.x-p.x)*v/d,y=p.y+(q.y-p.y)*v/d
        if(y<bay.A+.62||y>bag.y-.52)continue
        const reach=Math.hypot(bag.x-x,bag.y-y)
        if(reach>6.36||reach<1.53)continue
        const aim=((q.x-p.x)*(bag.x-x)+(q.y-p.y)*(bag.y-y))/(reach*d)
        const grade=aim-.218*Math.abs(reach-3.13)
        if(grade>best){best=grade;c.slingAt=p.s+v}
      }
    }
  }
  c.stops=c.silent?[]:[{type:far?'recognise':'spin',x,y:far?4.7:10.06,atX:x,atY:y-.1,z:.823,sign:c.sign}]
}
const up=[0,0,1],down=[0,0,-1],front=[0,-1,0]
export function buildLaundry(room,api){
  const {face,box,light}=api
  const {machines,bins,tables,source:[c,y],sign,annex}=room.custom,X=u=>c+sign*u
  const steel=[.28,.306,.292],ink=[.032,.045,.041]
  const slab=(a,b,z,w,d,h,m=20,color=steel)=>{
    const l=light(a,b-d*.5-.017,z+h*.5,front)
    const rgb=color.map((k,i)=>k*(.07+l[i]));rgb.banks=l.banks
    box(a-w*.5,b-d*.5,z,a+w*.5,b+d*.5,z+h,m,5,rgb)
  }
  const left=Math.min(c-7.14,room.entry-1.56),right=Math.max(c+7.14,room.entry+1.56)
  for(const [a,b,Y,w] of [[(left+right)*.5,0,3.56,(right-left)*.5],[c,3.56,22.53,7],[c,22.53,annex?.start??room.depth,1.4],
    ...(annex?[[room.exit,annex.end,room.depth,1.4]]:[])]){
    face([a-w,b,0],[2*w,0,0],[0,Y-b,0],up,109,.124)
    face([a-w,b,2.76],[2*w,0,0],[0,Y-b,0],down,2,.22)
    for(let i=Math.ceil((a-w)/1.2);i*1.2<a+w;i++)
      face([i*1.2-.012,b,2.752],[.024,0,0],[0,Y-b,0],down,39,.32)
    for(let i=Math.ceil(b/.6);i*.6<Y;i++)
      face([a-w,i*.6-.012,2.751],[2*w,0,0],[0,.024,0],down,39,.32)
  }
  for(const {x,y,z,X,Y,Z} of room.walls)box(x,y,z,X,Y,Z,110,annex&&y>annex.start-.18?.353:.186)
  if(annex)finishingShop(room,api)
  for(const x of machines){
    const number=17+Math.round((x-c)/1.475)
    washer(api,x,y,number,number===19||(room.seed+number)%7===0)
  }
  for(const b of bins)linenBin(api,...b)
  for(const t of tables)foldingTable(api,...t,room.profile)
  servicePrint(room,api)
  washingStock(room,api)
  // Drain channel, steel grating on a recessed black gasket.
  slab(c,12.02,.0006,7.17,.155,.002,20,ink)
  for(const a of [-1,1])slab(c,12.02+a*.077,.002,7.2,.015,.003,43)
  for(let i=-85;i<=85;i++)slab(c+i*.042,12.02,.003,.022,.14,.003,42)
  pipework(room,api)
  const gx=X(3.885)
  for(let i=0;i<4;i++){
    const a=7.38+i*1.12
    face([gx,a,.68],[0,1.12,0],[0,0,1.51],[sign,0,0],68,2,steel)
    slab(gx,a+.019,.68,.18,.038,1.51,40)
  }
  slab(gx,11.84,.68,.18,.039,1.51,40)
  for(const h of [.672,2.15])slab(gx,9.62,h,.235,4.48,.055,42)
  // Towels stacked in open metal cubbies on the back of the pipe chase.
  for(const s of [-1,1]){
    const a=X(s*1.59)
    for(const x of [-1,0,1])slab(a+1.42*x,14.42,0,.039,.47,2.23,40)
    for(let j=0;j<5;j++){
      const z=.128+j*.51
      slab(a,14.42,z,2.88,.472,.044,40)
      if(j===4)continue
      for(const k of [-1,1])for(let i=0;i<3;i++){
        const count=Math.floor(api.rand()*5)
        for(let l=0;l<count;l++){
          const phase=api.rand()
          cleanFold(api,a+.71*k+.43*(i-1)+.022*phase,14.46,z+.044+.081*l,.391,.38,.081,
            .071*(phase-.5),l+17*phase,l%4===2?[.29,.418,.434]:[.63,.65,.59],false)
        }
      }
    }
  }
  slab(c,22.51,0,2.68,.11,.005,42)
}
export const laundryShader=`
  }else if(kind==109||kind==110){
    bool floorTile=kind==109;
    vec2 grid=plane*(floorTile?3.33333:5.);
    vec2 f=fract(grid)-.5;
    // Integrate across the nearest joint using the original continuous
    // coordinates. Derivatives of a sawtooth discarded every other
    // pixel exactly where the joint crossed a two by two fragment quad.
    vec2 g=grid-floor(grid+.5),foot=max(vec2(.0001),.573*fwidth(grid));
    vec2 lineWidth=vec2(floorTile?.0068:.0091);
    vec2 groutCover=clamp((min(g+foot,lineWidth)-max(g-foot,-lineWidth))/(2.*foot),0.,1.);
    float seam=max(groutCover.x,groutCover.y);
    float tint=hash(floor(grid));
    float warp=hash(floor(grid)+vec2(33.1,17.6));
    float green=1.-smoothstep(1.195,1.202,P.z);
    float belt=line(P.z-1.225,.023);
    vec3 base=mix(vec3(.659,.697,.648),vec3(.113,.256,.238),green);
    base=mix(base,vec3(.057,.118,.089),belt);
    if(floorTile)base=vec3(.312,.329,.291);
    if(!floorTile)base*=1.-.7*line(P.z-.025,.025);
    // The glaze rises out of the porous grout. Different pressing
    // depths shift the image of the strip light between neighbours.
    vec2 bevel=.128*sign(f)*smoothstep(vec2(.448),vec2(.49),abs(f))*(1.-groutCover);
    vec2 waviness=vec2(tint,warp)-.5;
    vec3 enamel=tex(plaster,plane*.68);
    vec2 roll=.044*waviness+.016*(finish.gb-.5)+.011*(enamel.gb-.5);
    float clip=1.-smoothstep(.037,.214,max(fwidth(grid.x),fwidth(grid.y)));
    vec2 bump=(bevel+roll+.023*f)*clip;
    vec3 inward=abs(n.x)>.7?vec3(0.,bump.x,bump.y):vec3(bump.x,0.,bump.y);
    vec3 normal=normalize(n+(floorTile?vec3(bump,0.):inward));
    float scour=.58*finish.g+.22*dirt.g+.29*enamel.g;
    float satin=.044+.11*finish.g+.047*upkeep.z;
    vec3 grout=vec3(.187,.194,.164)*(.92-.26*soil);
    float worn=1.-smoothstep(.0,.13,P.z);
    if(floorTile){
      float rinse=tex(patina,plane*.49+grid*.028).g+.163*tex(wear,plane*.727).b;
      float wet=smoothstep(.633,.812,rinse+.104*muck);
      polished=(.837+.417*wet)*(1.-.97*seam);
      satin=mix(.079+.127*finish.g+.034*upkeep.z,.031,wet);
      base*=1.-.093*wet-.073*muck;
      grout*=.711;
      worn=0.;
    }
    c=base*(.671+.484*scour+.128*tint-.13*muck-.14*lower);
    c*=1.-.351*worn+.147*dot(bump,vec2(-1.,1.));
    c=mix(c,min(c*.838,grout),clamp(seam,0.,1.));
    vec3 reflection=reflect(-v,normal);
    highlight(reflection,satin,(floorTile?.491:.282)*(1.-.92*seam)*smoothstep(.014,.126,L.g));
    spec+=vec3(.034,.033,.027)*pow(1.-facing,3.)*max(0.,reflection.z)*(1.-seam);
  }else if(kind==867){
    vec3 r=reflect(-v,n);
    float scale=tex(wear,plane*vec2(.63,1.96)).g;
    float chip=smoothstep(.46,.79,finish.r+.21*scale+.057*upkeep.z);
    c=vec3(.71+.34*scale)*(.69+.26*n.z+.34*max(0.,dot(n,normalize(vec3(.21,-1.,.51)))));
    c=mix(c,vec3(.28,.138,.059),chip);
    highlight(r,.131+.102*upkeep.z,.31*(1.-chip));
`
