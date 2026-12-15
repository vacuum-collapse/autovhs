import assert from 'node:assert/strict'
import {at,plan} from './dist/plan.js'
import {walker} from './dist/walker.js'
import {backgroundState} from './dist/background.js'
import {routeFoley} from './dist/incidents.js'
import {obstacles} from './mesh-clearance.mjs'
import {reach} from './dist/gaze.js'
import {build} from './dist/build.js'
import {rays} from './mesh-rays.mjs'

const families=['office','house','school','service','dispatch','hotel']
const plans=+process.argv[2]||640,surveys=Number(process.argv[3]??16)
const {min,max,abs,hypot}=Math
let directed=0,pass=0,returns=0,main=0,panels=0,probes=0,shutters=0,angles=0,started=0,frames=0
let clearance=10,closest=10,first=10,diagonal=0,largest=0,longest=0
const mix=new Set(),routes=new Set(),appearances=new Set(),types=new Set()
for(let seed=0;seed<plans;seed++){
  const entry=(seed%13-6)*1.13
  const theme=families[seed%6],to=families[(seed+1+Math.floor(seed/6)%5)%6]
  const seam=seed%3===0?null:{from:theme,to}
  const part={epoch:1,theme,seam}
  const controls={density:seed%7===0?1:seed%19===0?0:undefined,
    weirdness:seed%2===0?1:undefined,panic:0,zoom:1,drift:1}
  const spec={id:13,seed,entry,part,controls,choose:'forks'}
  const room=plan(spec),c=room.custom,g=c.circulation
  const label=JSON.stringify({seed,entry,theme,to})
  if(!g){assert(!seam);continue}
  main++
  const {n,m,route,joins}=g
  assert.equal(new Set(route).size,route.length)
  assert(route[0]<n&&route.at(-1)>=n*(m-1))
  assert.equal(joins.filter(q=>q.through).length,route.length-1)
  const connected=new Set([route[0]])
  for(let i=0;i<n*m;i++){
    const last=connected.size
    for(const j of joins)if(j.open&&(connected.has(j.from)||connected.has(j.to))){
      connected.add(j.to);connected.add(j.from)
    }
    if(last===connected.size)break
  }
  assert.equal(connected.size,n*m,label)
  if(g.wrongness)angles++
  if(route.some((v,i)=>i&&v===route[i-1]-n))returns++
  if(seam){
    const cuts=c.pays.filter(q=>q.splice)
    assert.equal(cuts.length,1,label)
    assert(cuts[0].through)
    assert.deepEqual(new Set(cuts[0].splice.themes),new Set([g.from,g.to]))
    mix.add(g.from+'/'+g.to)
  }
  if(controls.density===0)assert.equal(c.fittings.length+room.props.length,0)
  assert(c.stops.length<=1)
  if(c.stops.length)directed++
  else pass++
  // Compare the path and the alternative exits actually built beside it.
  routes.add([n,m,...route,joins.map(j=>Number(j.open)).join('')].join())
  appearances.add([c.yards[0][4],...room.props.map(p=>p.type),...c.fittings.map(q=>q.type)].join())
  for(const p of c.fittings)types.add(p.type)
  if(c.background?.kind==='counterShutter'){
    shutters++
    const door=c.pays.find(q=>q.shutter)
    assert(door&&!door.through)
    const scene={...c.background,local:true,t:12}
    assert.deepEqual(backgroundState(scene,16.3,-29),[door.x,door.y-29,door.shutter,16.3-12])
  }
  if(c.sills.length)panels++
  const s=c.intro,a=at(room,s-.34),b=at(room,s+1.53)
  const vista=reach(room,...at(room,s),Math.atan2(b[0]-a[0],b[1]-a[1]))
  first=min(first,vista)
  assert(vista>3,label+' opening '+vista)
  for(let d=.05;d<room.length;d+=.14){
    const [x,y]=at(room,d)
    assert(Number.isFinite(x+y))
    for(const w of room.walls){
      if(w.z>1.91)continue
      const gap=max(w.x-x,x-w.X,w.y-y,y-w.Y)
      if(gap>closest)continue
      const dist=hypot(max(0,w.x-x,x-w.X),max(0,w.y-y,y-w.Y))
      closest=min(closest,dist)
      if(dist<.68)assert.fail(label+' '+JSON.stringify({d,x,y,w,dist}))
    }
  }
  longest=max(longest,room.length)
  if(seed>=surveys)continue
  const mesh=build({...spec,trace:false,exportMesh:true})
  const vertices=mesh.v.length/12
  largest=max(largest,vertices)
  assert(mesh.v.every(Number.isFinite)&&vertices<320000,label+' '+vertices)
  assert.deepEqual(mesh.path,room.path)
  for(let j=0;j<mesh.opaque;j+=3){
    const mat=k=>mesh.v[mesh.i[k]*12+6]
    if(mat(j)!==mat(j+1)||mat(j)!==mat(j+2))assert.fail(label+' split triangle '+[mat(j),mat(j+1),mat(j+2)])
  }
  const probe=obstacles(mesh),ray=rays(mesh)
  for(let s=.2;s<room.length;s+=.53){
    const p=at(room,s),hit=ray([...p,1.93],[...p,-.13])
    assert(hit&&hit.t>.925,label+' bad floor '+[s,hit?.m])
    probes++
  }
  for(const panic of [0,1]){
    let left=false
    const here=plan({...spec,controls:{...controls,panic,runAt:0}})
    const rooms=[here,plan({id:14,seed,entry:here.exit,choose:'columns'})]
    const op=walker(seed,(key,d)=>{if(key==='route'&&d.kind==='counterShutter')started++},13)
    for(let i=0;i<36*200;i++){
      const f=op.advance(1/36,rooms)
      if(f.id!==13){left=true;break}
      if(i%3===0){
        const {gap}=probe(f.x,f.y,.68)
        clearance=min(clearance,gap)
        assert(gap>=.31,label+' sweep '+[f.progress,gap])
      }
      frames++
      const u=at(here,f.progress-.2),v=at(here,f.progress+.2)
      if(f.speed>1.94&&f.panicAge<0&&Math.cos(f.operatorYaw-Math.atan2(v[0]-u[0],v[1]-u[1]))<0)diagonal++
    }
    assert(left,label+' stalled')
  }
}
let sounds=0
const noise=(t,a,b,...args)=>{assert([t,a,b,...args].every(Number.isFinite)&&a>0&&b>0);sounds++}
routeFoley('counterShutter',2,0,{ring:noise,rush:noise,uni:(a,b)=>(a+b)*.5})
assert(sounds>20)
console.log({plans,main,routeCount:routes.size,compositions:appearances.size,pass,directed,returns,angles,panels,
  types:[...types],mix:mix.size,shutters,started,closest,first,clearance,largest,longest,frames,probes,diagonal})
if(plans>=640){
  assert(returns>40&&angles>44&&shutters>60&&types.size>=5&&panels>plans*.57)
  assert(main>plans*.85&&pass>main*.63&&directed>20&&routes.size>plans*.83&&appearances.size>plans*.53)
}
if(surveys>=16)assert(started&&diagonal===0)
