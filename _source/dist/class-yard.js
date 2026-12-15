// Some classrooms have been knocked through to make a high covered
// playground. The two doorways, bridge and acoustic portals all refer to
// one survey. Coordinates across the bridge are u, along its length v.
import {random,at} from './plan.js'
import {outward} from './class-graph.js'

const {min,max,abs,ceil,floor,hypot}=Math
export const yardPoint=(q,u,v)=>[q.x-q.ny*u+q.nx*v,q.y+q.nx*u+q.ny*v]

export function schoolYards(c,p){
  const r=random(p.seed^0xff73a399)
  const {mode}=c.campus
  // A vacant block on a return walk sometimes affords an incidental
  // glimpse of another wing. Leave its path and both mouths open.
  if(!c.blocks.some(b=>b.court)&&(mode==='crank'||r()<.649)){
    const options=[]
    for(const b of c.blocks)if(b.use==='closed')for(const port of b.ports){
      if(c.nodes[port.node].links.some(i=>c.links[i].passed))options.push(port)
    }
    if(options.length){
      const port=options[floor(r()*options.length)],b=c.blocks[port.block]
      b.enter=port.face;b.leave=(port.face+2)%4
      b.court=true;b.sideYard=true
    }
  }
  const seen=new Set()
  for(const b of c.blocks)if(b.court){
    const {x,y}=b.ports[b.enter],[dx,dy]=outward[b.enter]
    const nx=-dx,ny=-dy
    const end=b.ports[b.leave],L=hypot(end.x-x,end.y-y)
    const a=-ny*(b.x-x)+nx*(b.y-y),d=-ny*(b.X-x)+nx*(b.Y-y)
    const lo=min(a,d),hi=max(a,d)
    const gap=min(-lo-.818,hi-.818,1.121+.768*r())
    const radius=gap+.216
    const odd=r()<.092+.281*p.weirdness+.294*p.decoherence
    let set=odd?['landing','scale']:['garden','pendulum','gallery']
    if(mode==='reverse')set=['landing','pendulum','scale']
    const fresh=set.filter(s=>!seen.has(s))
    if(fresh.length)set=fresh
    const exhibit=set[floor(r()*set.length)]
    seen.add(exhibit)
    const sign=abs(lo)>hi?-1:1
    const H=(exhibit==='landing'?6.79:5.384)+r()*1.337
    const z=exhibit==='landing'?-2.265:exhibit==='garden'?-.437:-.884
    const top=min(c.campus.publicHeight-.137,2.381+r()*.817)
    const centre=sign*(radius+min(1.219,(max(-lo,hi)-radius-.176)*.428))
    const pivot=exhibit==='pendulum'?min(.714*L,L-2.271):L*.5
    b.court={x,y,nx,ny,lo,hi,L,gap,radius,exhibit,sign,centre,pivot,z,top,seed:floor(r()*4294967296)}
    b.use='court';b.height=H;b.furniture=[];b.cases=[]
    b.floor=exhibit==='gallery'||r()<.35?'parquet':'tile'
  }
}

export function encloseYard(b,wall){
  const q=b.court,{lo,hi,gap,L,radius,z,top}=q
  const box=(a,v,d,w,h=z,H=b.height)=>wall(...yardPoint(q,a,v),...yardPoint(q,d,w),h,H)
  box(lo,0,lo+.176,L);box(hi-.176,0,hi,L)
  for(const v of [0,L-.176]){
    box(lo+.176,v,-gap,v+.176)
    box(gap,v,hi-.176,v+.176)
    box(-gap,v,gap,v+.176,top)
  }
  for(const side of [-1,1]){
    const u=side*radius
    box(u-.048,.176,u+.048,L-.176,z,1.051)
  }
}

export function lightYards(c){
  for(const b of c.blocks)if(b.court){
    const q=b.court,{L,radius,lo,hi,exhibit}=q
    const sky=exhibit==='landing'?[.749,.943,1.27]:exhibit==='gallery'?[1.248,1.029,.794]:[.902,1.087,1.154]
    const n=ceil(L/4.2)
    for(let i=0;i<n;i++){
      const v=(i+.5)*L/n
      c.practicals.push([...yardPoint(q,0,v),3.647,1.073,...sky,1.42,1.42])
      for(const a of [lo,hi]){
        const w=abs(a)-radius
        if(w<1.67)continue
        const u=a-Math.sign(a)*w*.53
        c.practicals.push([...yardPoint(q,u,v),4.103,1.137,...sky,1.423,1.423])
      }
    }
  }
}

export function campusArrival(c,ctx,route){
  const {profile:p,entry,depth}=ctx
  const r=random(p.seed^0xee152db6)
  const first=c.blocks[c.visit[0]],limit=max(.47,c.stops[0].s-2.093)
  const yards=c.blocks.filter(b=>b.court)
  const layout={...route,entry,exit:c.exit,depth}
  const nearest=(x,y,end)=>{
    let best=Infinity,result
    for(let s=.324;s<end;s+=.265){
      const [a,b]=at(layout,s),d=hypot(x-a,y-b)
      if(d<best){best=d;result=s}
    }
    return result
  }
  const start=yards.find(b=>b.row===0&&!b.sideYard)
  const view=r()
  c.intro=min(limit,start&&view<.723?nearest(start.court.x,start.court.y,limit)+r()*2.18-1.017:
    view<.32?1.03+r()*2.779:view<.74?first.first-2.717+r()*2.18:first.first+r()*.83)
  c.intro=max(.461,c.intro)
  if(!yards.length||r()>.69)return
  const q=yards[floor(r()*yards.length)].court
  const [x,y]=yardPoint(q,q.centre,q.pivot)
  const closest=nearest(x,y,route.length)
  const kind={landing:'wheelSkip',pendulum:'chainSet',scale:'cableBrake',garden:'motorCut',gallery:'busyLine'}[q.exhibit]
  c.background={kind,x,y,z:1.146,sign:q.sign,span:4.22,level:.713+.341*r(),
    trigger:max(.07,closest-4.178-r()*8.96)}
}

// Only the street side can borrow light from outside the school. Lay
// out the repeated sashes along real runs between doors. A cut through
// the middle of a room never acquires an unmotivated exterior window.
export function schoolFronts(c,{W,depth,entry,profile:p}){
  const r=random(p.seed^0x162e6d65)
  const {mode,publicHeight}=c.campus
  const street=r()<.5?-1:1
  const fronts=c.campus.fronts=[]
  c.campus.dado=mode==='workshop'?1.194:mode==='gallery'?.776:.857+.282*r()
  const spacing=2.553+1.478*r()
  const curtain=mode==='workshop'||mode==='pavilion'
  const route=c.points.slice(1).map(([a,b],i)=>({l:min(a,c.points[i][0]),d:min(b,c.points[i][1]),
    h:max(a,c.points[i][0]),e:max(b,c.points[i][1])}))
  let lockers=0
  function run(l,h,side,y){
    const vertical=y===undefined
    if(h-l<1.684)return
    const n=max(1,ceil((h-l)/spacing)),step=(h-l)/n
    const bright=vertical?side===street||mode==='gallery':side!==street&&r()<.53
    for(let i=0;i<n;i++){
      const u=l+(i+.5)*step
      const a=vertical?{x:side*W,y:u,nx:-side,ny:0}:{x:u,y,nx:0,ny:-side}
      const w=step-.281
      const dx=abs(a.ny)*w*.5,dy=abs(a.nx)*w*.5
      const clear=min(...route.map(b=>hypot(max(0,b.l-a.x-dx,a.x-dx-b.h),max(0,b.d-a.y-dy,a.y-dy-b.e))))
      if(clear>8.7||clear<1.107)continue
      const type=bright&&(curtain||r()>.158)?'lights':
        lockers<4&&p.density>.22&&clear>1.378&&r()<.58?'lockers':
        clear>1.49&&p.density>.15&&r()<.57?'bench':r()<.437?'vent':null
      if(!type)continue
      if(type==='lockers')lockers++
      const tint=curtain?[.763,.902,1.13]:[.971,1.086,1.179]
      const level=.737+.726*r(),sill=curtain?1.427:.972
      if(type==='lights'){
        const along=w*.389
        c.practicals.push([a.x+.289*a.nx,a.y+.289*a.ny,
          min(2.523,(publicHeight-.316+sill)*.5),.384*level,...tint,a.ny?along:.061,a.nx?along:.061])
      }
      fronts.push({...a,w,type,sill,tint,level,seed:floor(4294967296*r())})
    }
  }
  for(const s of [-1,1]){
    run(1.041,depth-1.041,s)
    const x=s<0?entry:c.exit,y=s<0?.194:depth-.194
    run(-W+.739,x-1.676,s,y)
    run(x+1.676,W-.739,s,y)
  }
}
