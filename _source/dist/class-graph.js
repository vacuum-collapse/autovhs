// The footprint is subdivided by cuts between existing passages. Every
// hall has two neighbours at its ends. Equal cuts in two different
// blocks make a four-way crossing. The others make offset T junctions.
// South is local y=0. Edges run S,E,N,W around each block.
import {schoolCampus,schoolRows,schoolCircuit} from './class-campus.js'

export const outward=[[0,-1],[1,0],[0,1],[-1,0]]
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const round=x=>Math.round(x*10000)/10000+0
const snap=x=>Math.round(x/.3)*.3
export function classBounds(p){
  const campus=schoolCampus(p)
  if(campus)return [campus.W,campus.depth]
  const k=p.complexity
  const w=12.3+.3*Math.floor(8*p.scale+10*k)
  const d=24.6+.6*Math.floor(9*p.style+13*k)
  return [round(w),round(d)]
}
export function schoolGraph({entry,sign,W,depth,profile},r){
  const campus=schoolCampus(profile)
  const pick=a=>a[Math.floor(r()*a.length)]
  const {complexity:depthBias,weirdness}=profile
  const hall=()=>pick([2.4,2.7,2.7,3,3.3])
  const halls=[],nodes=[],links=[],index=new Map()
  function line(axis,p,a,b,width){
    const l={id:halls.length,p:round(p),axis,a:round(a),b:round(b),width,nodes:[]}
    halls.push(l)
    return l
  }
  function dot(l,c){
    const x=round(l.axis?l.p:c),y=round(l.axis?c:l.p)
    const key=x+':'+y
    if(!index.has(key)){
      index.set(key,nodes.length)
      nodes.push({x,y,id:nodes.length,links:[]})
    }
    const i=index.get(key)
    if(!l.nodes.includes(i))l.nodes.push(i)
    return i
  }
  const exit=round(Math.max(-5.4,Math.min(5.4,snap((r()-.5)*12+entry*(r()-.7)))))
  const S=hall()+.3,N=hall()+.3,E=hall(),L=hall()
  const west=-W+L*.5,east=W-E*.5,south=S*.5,north=depth-N*.5
  const root={x:-W+L,y:S,X:W-E,Y:depth-N,edge:[
    line(0,south,west,east,S),line(1,east,south,north,E),
    line(0,north,west,east,N),line(1,west,south,north,L)]}
  for(const l of root.edge){
    l.lo=l.axis?S:-W
    l.hi=l.axis?depth-N:W
  }
  const head=dot(root.edge[0],entry),foot=dot(root.edge[2],exit)
  const pending=campus?schoolRows(campus,root,line,r):[root]
  const target=campus?pending.length:4+Math.floor(depthBias*5+r()*2.2)
  const minimum=5.94
  // Prefer splitting very elongated spaces but allow an imbalanced
  // split. A large room can become a hall or a clerestory.
  while(pending.length<target){
    let best=-1,cut
    for(const b of pending){
      for(const axis of [0,1]){
        const lo=axis?b.x:b.y,hi=axis?b.X:b.Y
        const w=Math.min(hall(),snap(hi-lo-2*minimum))
        if(w<2.39||hi-lo-w<minimum*2)continue
        const span=axis?b.Y-b.y:b.X-b.x
        const weight=(hi-lo)*(.31+r())*(1+.35*Math.min(2,(hi-lo)/span))
        if(weight>best){best=weight;cut={b,axis,lo,hi,w}}
      }
    }
    if(!cut)break
    const {b,axis,lo,hi,w}=cut
    const a=lo+minimum+w/2,z=hi-minimum-w/2
    const matches=halls.filter(l=>l.axis===axis&&l.p>a&&l.p<z)
    const p=round(matches.length&&r()<.21+.53*depthBias?pick(matches).p:
      Math.max(a,Math.min(z,snap(a+(z-a)*r()))))
    const [south,east,north,west]=b.edge
    const l=line(axis,p,axis?south.p:west.p,axis?north.p:east.p,w)
    l.lo=axis?b.y:b.x
    l.hi=axis?b.Y:b.X
    const halves=axis?
      [{...b,X:p-w/2,edge:[south,l,north,west]},{...b,x:p+w/2,edge:[south,east,north,l]}]:
      [{...b,Y:p-w/2,edge:[south,east,l,west]},{...b,y:p+w/2,edge:[l,east,north,west]}]
    pending.splice(pending.indexOf(b),1,...halves)
  }
  for(const a of halls)if(a.axis===0)for(const b of halls)if(b.axis===1){
    if(a.p<b.a||a.p>b.b||b.p<a.a||b.p>a.b)continue
    dot(a,b.p);dot(b,a.p)
  }
  // Opposite doors can share a datum without forcing them to be
  // anywhere near the centre of the wall. The other pair supplies
  // a second axis for a dog-leg or a branch into the side passage.
  const blocks=pending.map((p,id)=>{
    const x=round(p.x),y=round(p.y),X=round(p.X),Y=round(p.Y)
    const center=(a,b)=>round((a+b)*.5+(b-a-4.1)*.52*(r()-.5))
    const cx=center(x,X),cy=center(y,Y)
    const ports=p.edge.map((l,face)=>{
      const horiz=face%2===0
      return {x:horiz?cx:face===1?X:x,y:horiz?face===0?y:Y:cy,
        face,block:id,line:l.id,node:dot(l,horiz?cx:cy)}
    })
    return {id,x,y,X,Y,cx,cy,ports,use:'closed',height:2.76,
      ...(campus?{row:p.row,col:p.col}:{})}
  })
  for(const l of halls){
    const pos=l.axis?'y':'x'
    l.nodes.sort((a,b)=>nodes[a][pos]-nodes[b][pos])
    for(let i=1;i<l.nodes.length;i++){
      const a=l.nodes[i-1],b=l.nodes[i]
      const e={id:links.length,line:l.id,a,b,length:dist(nodes[a],nodes[b]),passed:0}
      links.push(e);nodes[a].links.push(e.id);nodes[b].links.push(e.id)
    }
  }
  const hubCount=nodes.filter(n=>n.links.length>=3).length
  const choices=nodes.filter(n=>n.links.length===4).length
  // Dijkstra on the measured centre lines. A mild preference for fresh
  // edges dissolves as the school becomes less coherent. Refuse an
  // instantaneous about-turn at the start of an optional excursion.
  function search(from,avoid=-1){
    const d=new Float64Array(nodes.length).fill(Infinity)
    const via=new Int16Array(nodes.length).fill(-1)
    const seen=new Uint8Array(nodes.length)
    d[from]=0
    for(;;){
      let a=-1
      for(let j=0;j<d.length;j++)
        if(!seen[j]&&Number.isFinite(d[j])&&(a<0||d[j]<d[a]))a=j
      if(a<0)break
      seen[a]=1
      for(const id of nodes[a].links){
        if(a===from&&id===avoid)continue
        const e=links[id],b=e.a===a?e.b:e.a
        const cost=d[a]+e.length*(1+e.passed*(1.71-weirdness*1.21))
        if(cost<d[b]){d[b]=cost;via[b]=id}
      }
    }
    const chain=to=>{
      const list=[]
      while(to!==from){
        const id=via[to],e=links[id]
        if(!e)throw new Error('Unconnected school passage')
        list.push({node:to,id})
        to=e.a===to?e.b:e.a
      }
      return list.reverse()
    }
    return {d,chain}
  }
  const departure=search(foot)
  const walks=[],raw=[],selected=new Set(),encounters=[],loops=[]
  const circuit=campus&&schoolCircuit(campus,blocks,r,sign)
  const visitCount=circuit?.length||Math.min(blocks.length,2+Math.min(2,Math.floor(r()*1.64+1.31*depthBias)))
  let here=head,back=-1
  const add=({x,y},radius=1.17)=>{
    const p=raw.at(-1),v=raw.at(-2)
    if(p&&dist({x,y},p)<.001)return
    if(v&&((v.x===p.x&&p.x===x&&(y-p.y)*(p.y-v.y)>0)||
           (v.y===p.y&&p.y===y&&(x-p.x)*(p.x-v.x)>0)))raw.pop()
    raw.push({x,y,radius})
  }
  add({x:entry,y:0})
  add(nodes[head])
  function follow(way,to){
    const chain=way.chain(to)
    for(const step of chain){
      const edge=links[step.id]
      edge.passed++
      walks.push({a:here,b:step.node,link:step.id})
      here=step.node;back=step.id
      add(nodes[here])
    }
  }
  for(let stage=0;stage<visitCount;stage++){
    const way=search(here,back)
    let best=Infinity,choice=circuit?.[stage]
    if(!choice)for(const b of blocks){
      if(selected.has(b.id))continue
      const value=r()*8
      for(const start of b.ports)for(const end of b.ports){
        if(start===end||!Number.isFinite(way.d[start.node]))continue
        const corner=(start.face+end.face)%2===1
        const force=stage/(visitCount-1)
        const cost=way.d[start.node]+departure.d[end.node]*(.12+.75*force*force)
          +value+r()*(7+11*depthBias+3*weirdness)
          +(corner?1.13-3*depthBias:0)
        if(cost<best){best=cost;choice={b,start,end}}
      }
    }
    const {b,start,end}=choice
    follow(way,start.node)
    selected.add(b.id)
    if(choice.court)b.court=true
    else{
      b.stage=encounters.length
      encounters.push(b.id)
    }
    b.enter=start.face;b.leave=end.face
    add({x:b.cx,y:b.cy},1.01)
    add(nodes[end.node])
    here=end.node;back=-1
    // A real loop around the return wall. The very same doorway is
    // reached from the other side of a junction, without teleporting.
    if(!choice.court&&!loops.length&&stage<visitCount-1&&r()<.035+.175*depthBias+.193*weirdness+(campus?.19:0)){
      const around=search(here)
      if(around.d[start.node]<21.1){
        follow(around,start.node)
        loops.push({block:b.id,from:end.node,to:start.node})
      }
    }
  }
  follow(search(here,back),foot)
  add({x:exit,y:depth})
  const points=raw.map(p=>[p.x,p.y,p.radius])
  const c={halls,nodes,links,walks,points,blocks,visit:encounters,loops,exit,hubCount,choices,sign}
  if(campus)c.campus=campus
  return c
}
