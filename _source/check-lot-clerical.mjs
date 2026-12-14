import assert from 'node:assert/strict'
import {lotModel,lotColor} from './dist/lot-kit.js'
import {lotBasis} from './dist/lot-basis.js'
import {lotStream} from './dist/lot-stream.js'
import {clericalLots,clericalByName,clericalBounds,clericalStation} from './dist/lot-clerical.js'

const {plus,minus,rotate,scale,transposed,cross,dot}=lotBasis
const {abs,hypot,sin,cos,min,max}=Math
const ids=new Set(),triangles={},paints=new Set()
const position=(v,i,k=0)=>[v[12*i+k],v[12*i+k+1],v[12*i+k+2]]
const distance=(p,c)=>max(...p.map((x,j)=>abs(x-c[j])-.5*c[j+3]))
const near=(x,y,k=1e-6)=>abs(x-y)<k
let vertices=0,probes=0,maxMiss=0
for(const item of clericalLots){
  const {id,mass,colors,size,com,cells}=item
  assert(!ids.has(id)&&/^[a-z-]+$/.test(id)&&clericalByName[id]===item,id)
  ids.add(id)
  assert(mass>0&&mass<100&&colors.length>=4&&colors.every(x=>lotColor(x).length===3),id)
  assert(com[2]>0&&com[2]<size[2]&&cells.length>0&&cells.length<=10,id)
  assert(cells.every(c=>c.length===6&&c.every(Number.isFinite)&&c.slice(3).every(x=>x>0)),id)
  triangles[id]=[]
  const bounds=[0,0,size[2]/2,...size]
  for(let lod=0;lod<3;lod++){
    const tag=id+' level '+lod
    const model=lotModel(item,lod)
    assert.equal(model,lotModel(item,lod),tag+' mesh cache')
    const {vertices:v,indices:t}=model
    assert(v instanceof Float32Array&&t instanceof Uint16Array&&v.length%12===0)
    assert(t.length%3===0&&t.length/3<=[1100,320,96][lod],tag+' budget')
    triangles[id].push(t.length/3)
    const feet=[]
    let top=-Infinity
    for(let i=0;i<v.length;i+=12){
      const p=position(v,i/12),n=position(v,i/12,3)
      assert(p.every(Number.isFinite)&&near(hypot(...n),1,1e-5),tag+' vertex')
      assert(v.subarray(i+6,i+9).every(x=>x>=0&&x<=1),tag+' albedo or ink UV')
      assert(Number.isInteger(v[i+9])&&v[i+9]>=0,tag+' finish')
      assert(v[i+10]>=0&&v[i+10]<=1&&v[i+11]>0&&v[i+11]<=1,tag+' lighting')
      paints.add(v[i+9])
      const gap=min(...cells.map(c=>distance(p,c)))
      maxMiss=max(gap,maxMiss)
      assert(gap<.021&&distance(p,bounds)<.0006&&p[2]>-1e-6,tag+' envelope '+p)
      if(p[2]<.0001)feet.push(p)
      top=max(top,p[2])
      vertices++
    }
    for(let i=0;i<t.length;i+=3){
      const [a,b,c]=t.subarray(i,i+3)
      assert(max(a,b,c)<v.length/12)
      const p=position(v,a)
      const n=cross(minus(position(v,b),p),minus(position(v,c),p))
      const q=plus(position(v,a,3),plus(position(v,b,3),position(v,c,3)))
      const area=hypot(...n)
      assert(area>1e-10&&dot(n,q)>.08*area*hypot(...q),tag+' reversed face '+i/3)
    }
    // Neighbouring LODs must agree on floor and support planes. These
    // assemblies stand upright and are never thrown into the salvage pile.
    assert(feet.length>=3,tag+' contact')
    if(item.kind==='desk'||id==='av-cart')assert(near(top,size[2],.0005),tag+' work surface')
    for(let j=0;j<24;j++){
      const n=[cos(j*Math.PI/12),sin(j*Math.PI/12),0]
      const margin=max(...feet.map(p=>dot(p,n)))-dot(com,n)
      assert(margin>0,tag+' stability '+margin)
      probes++
    }
  }
}
assert.equal(ids.size,19)
for(const f of [16,22,23])assert(paints.has(f),'missing finish '+f)

// Intersect each marked screen rectangle with its actual local mesh,
// including the curved corners. An event quad must float just in front
// of the tube at every distance, with no piece of the lip across it.
let rays=0,deepest=0
function front(model,[x,y,z]){
  const {vertices:v,indices:t}=model
  let d=Infinity,finish=null
  for(let i=0;i<t.length;i+=3){
    const a=position(v,t[i]),b=minus(position(v,t[i+1]),a),c=minus(position(v,t[i+2]),a)
    const det=b[0]*c[2]-b[2]*c[0]
    if(det<1e-10)continue
    const u=((x-a[0])*c[2]-(z-a[2])*c[0])/det
    const w=(b[0]*(z-a[2])-b[2]*(x-a[0]))/det
    if(min(u,w,1-u-w)<-1e-6)continue
    const gap=a[1]+u*b[1]+w*c[1]-y
    if(gap<d){d=gap;finish=v[t[i]*12+9]}
  }
  return {d,finish}
}
for(const kind of ['typing','trolley']){
  const {items,screens:[screen]}=clericalStation(kind,2592,{disorder:1})
  const {center,right,normal,up,w,h,points,index}=screen
  const {item,origin,axes}=items[index]
  const at=(u,v)=>plus(center,plus(scale(right,w*u*.5),scale(up,h*v*.5)))
  assert.deepEqual(points,[at(-1,1),at(1,1),at(1,-1),at(-1,-1)])
  assert(near(dot(cross(right,up),normal),1))
  assert(w>.25&&h>.19)
  for(let lod=0;lod<3;lod++){
    const model=lotModel(item,lod)
    for(let i=-5;i<=5;i++)for(let j=-4;j<=4;j++){
      const target=transposed(axes,minus(at(i/5,j/4),origin))
      const {d,finish}=front(model,target)
      const tag=[kind,lod,i,j,d,finish].join(' ')
      assert.equal(finish,23,tag+' misses the tube')
      assert(d>.00179&&d<.0201,tag+' overlay clearance')
      if(!i&&!j)assert(near(d,.0018),tag+' apex')
      deepest=max(deepest,d)
      rays++
    }
  }
}

// For upright stations the separating axes of each pair of boxes are
// their two plan axes and common vertical. Include the chair under each
// desk, the corner of the recorder and the return on the modesty panel.
const cells=({item,axes,origin})=>item.cells.map(([x,y,z,w,d,h])=>({
  c:plus(origin,rotate(axes,[x,y,z])),X:axes[0],Y:axes[1],x:w/2,y:d/2,z:h/2
}))
const radius=(p,d)=>abs(dot(d,p.X))*p.x+abs(dot(d,p.Y))*p.y
let pairs=0,stations=0,instances=0
function separate(a,b){
  pairs++
  const d=minus(a.c,b.c)
  if(abs(d[2])>=a.z+b.z-.00015)return true
  return [a.X,a.Y,b.X,b.Y].some(n=>abs(dot(d,n))>=radius(a,n)+radius(b,n)-.00015)
}
const dense={disorder:1,clutter:1},clear={disorder:0,clutter:0}
const loose=new Set(['personal-effects','china-cup','multi-line','in-tray','loose-pen'])
const found=new Set()
function contactsMatch(kind,items,tag){
  const [a,b]=items[0].contacts
  const get=id=>items.find(p=>p.item.id===id)
  const sine=p=>p?.axes[0][1]??2
  if(kind==='typing'){
    const pc=get('pc-terminal'),type=get('electronic-typewriter')
    assert.deepEqual(a,[sine(pc??type),sine(get('multi-line')),sine(get('in-tray')),pc?-1:type?-2:-3],tag)
  }else if(kind==='hearing'){
    const pair=items.filter(p=>p.item.id==='dictation-unit')
    assert.deepEqual(a,[sine(pair[0]),sine(pair[1]),0,-4],tag)
  }else if(kind==='bank')assert.deepEqual(a,[0,0,0,-5],tag)
  else if(kind==='trolley')assert.deepEqual(a,[sine(items[1]),0,0,-6],tag)
  else assert.equal(a,undefined,tag)
  const group=get('china-cup')??get('personal-effects')
  if(group){
    const [x,y]=group.origin
    assert.deepEqual(b,[x,y,sine(group),group.item.id==='china-cup'?2:1],tag)
  }else assert.equal(b,undefined,tag)
}
function check(kind,seed,profile=dense,opts={}){
  const tag=kind+' '+seed+' '+JSON.stringify(opts)
  const station=clericalStation(kind,seed,profile,opts)
  const {items,bounds:[l,b,r,t],height,look,screens}=station
  if(seed<3)assert.deepEqual(station,clericalStation(kind,seed,profile,opts),tag+' repeatability')
  if(seed<256)contactsMatch(kind,items,tag)
  const [L,B,R,T]=clericalBounds[kind]
  assert(l>=L&&r<=R&&t<=T&&b>=B&&l<r&&b<t,tag+' reserve')
  assert(look.every(Number.isFinite)&&look[2]>0&&look[2]<=height,tag+' aim')
  const all=items.map(cells)
  const support=items[0].item.size
  if(kind==='meeting'){
    const front=opts.front==='empty'?0:1,back=opts.back==='empty'?0:1
    assert.equal(items.length,1+(front+back)*(opts.seats??6)/2)
    assert.equal(b,front?-1.26:-.51)
    assert.equal(t,back?1.26:.51)
  }
  if(kind==='typing'||kind==='trolley'){
    assert.equal(screens.length,Number(kind==='trolley'||(opts.machine??'crt')==='crt'))
  }
  for(const [i,p] of items.entries()){
    const {item,axes,origin,color,id,shade,contacts}=p
    const name=tag+' '+item.id
    found.add(item.id)
    if(profile.clutter===0)assert(!loose.has(item.id),name+' clear')
    if(opts.chair===false)assert(!item.id.endsWith('-chair'),name+' chair')
    assert(item.colors.includes(color)&&id>=0&&id<1&&shade>0&&shade<=1,name+' tint')
    assert(near(dot(cross(axes[0],axes[1]),axes[2]),1)&&near(axes[2][2],1),name+' rigid transform')
    assert(contacts.length<=2&&contacts.every(c=>c.length===4&&c.every(Number.isFinite)&&c[3]!==0))
    const [w,d,h]=item.size,[x,y,z]=origin
    const dx=.5*(abs(axes[0][0])*w+abs(axes[1][0])*d)
    const dy=.5*(abs(axes[0][1])*w+abs(axes[1][1])*d)
    assert(max(l-x+dx,b-y+dy,x+dx-r,y+dy-t,z+h-height)<1e-6,name+' aisle')
    if(z!==0){
      assert(near(z,support[2]),name+' height')
      assert(abs(x)+dx<=support[0]/2&&abs(y)+dy<=support[1]/2,name+' overhang')
    }
    for(let j=0;j<i;j++)for(const u of all[i])for(const v of all[j]){
      if(!separate(u,v))assert.fail(name+' intersects '+items[j].item.id)
    }
  }
  stations++
  instances+=items.length
}
const seeds=Number(process.argv[2]||512)
for(let seed=0;seed<seeds;seed++){
  const effects=seed%3===0?true:seed%3===1?'china-cup':undefined
  for(const machine of ['crt','typewriter','empty'])check('typing',seed,dense,{machine,effects})
  check('hearing',seed,dense,{effects})
  for(const k of ['bank','trolley','waiting','visitor','task','armchair'])check(k,seed)
  for(const seats of [4,6]){
    const sides=['task','visitor','empty']
    check('meeting',seed,dense,{seats,front:sides[seed%3],back:sides[Math.floor(seed/3)%3]})
  }
  if(seed<128){
    for(const k of Object.keys(clericalBounds))check(k,seed,clear)
    for(const k of ['typing','hearing'])check(k,seed,dense,{chair:false,effects})
    const suite=seed^227
    const chair=i=>clericalStation('task',i,{}, {suite}).items[0].color
    assert.equal(chair(seed),chair(seed+1))
  }
}
assert.deepEqual(found,ids)
assert.throws(()=>clericalStation('meeting',3,{}, {seats:8}))
assert.throws(()=>clericalStation('typing',42,{}, {machine:'other'}))
assert.throws(()=>clericalStation('other',0))

// Hundreds of objects share the same mesh storage. Increasing each count
// changes only per-instance data, regardless of optional lighting fields.
function hall(n,lit=false){
  const stream=lotStream(lit)
  for(let i=0;i<n;i++)for(const item of clericalLots){
    stream.place(item,[i*2,0,0],lotBasis.identity,item.colors[0],[1,1,1],.18,1,[])
  }
  const out=stream.finish()
  assert.equal(out.groups.length,ids.size)
  assert.equal(out.count,ids.size*n)
  assert(out.printed&&out.vertices.every(Number.isFinite))
  for(const g of out.groups){
    assert(g.layers.length===3&&g.poses.every(Number.isFinite))
    assert.equal(g.poses.byteLength/n,lit?176:112)
  }
  return out
}
const first=hall(1),many=hall(64)
if(first.stride){
  const lit=hall(4,true)
  assert.equal(first.vertices.length,lit.vertices.length)
}
assert.equal(first.vertices.length,many.vertices.length)
assert.equal(first.indices.length,many.indices.length)
const meshBytes=first.vertices.byteLength+first.indices.byteLength
const instanceBytes=many.groups.reduce((n,g)=>n+g.poses.byteLength,0)
console.log({triangles,vertices,maxMiss,probes,rays,deepest,stations,instances,pairs,
  meshBytes,copies:many.count,instanceBytes})
